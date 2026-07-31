/**
 * Cloud Functions v2 pour Halal Finder Europe
 * - sendVerificationEmail : fonction callable (v2 onCall)
 * - geocodeAll : fonction planifiée (v2 onSchedule)
 */

const { setGlobalOptions } = require("firebase-functions/v2");
const { onCall } = require("firebase-functions/v2/https");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const logger = require("firebase-functions/logger");
const admin = require("firebase-admin");
const nodemailer = require("nodemailer");

admin.initializeApp();

setGlobalOptions({
  maxInstances: 10,
  region: "europe-west1",
});

// ---------- Config SMTP via variables d'environnement ----------

const smtpConfig = {
  email: process.env.SMTP_EMAIL || "",
  password: process.env.SMTP_PASSWORD || "",
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: Number(process.env.SMTP_PORT || 587),
};

const smtpEmail = smtpConfig.email;
const smtpPassword = smtpConfig.password;
const smtpHost = smtpConfig.host;
const smtpPort = smtpConfig.port;

let transporter = null;

if (!smtpEmail || !smtpPassword) {
  logger.warn(
    "SMTP config is incomplete. SMTP_EMAIL or SMTP_PASSWORD env var is missing. Email sending will fail until configured."
  );
} else {
  transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpEmail,
      pass: smtpPassword,
    },
  });
}

// ---------- sendVerificationEmail (CALLABLE v2) ----------

exports.sendVerificationEmail = onCall(
  {
    region: "europe-west1",
    cors: true,
  },
  async (request) => {
    if (!transporter || !smtpEmail) {
      logger.error("SMTP not configured correctly. Cannot send email.");
      throw new Error("SMTP_NOT_CONFIGURED");
    }

    try {
      const data = request.data || {};
      const email = data.email;
      const userId = data.userId || request.auth?.uid || null;

      if (!email) {
        throw new Error("Missing email");
      }

      const emailNorm = String(email).trim().toLowerCase();
      const token = userId
        ? `${userId}-${Date.now()}`
        : `${emailNorm}-${Date.now()}`;

      const db = admin.firestore();

      await db.collection("emailVerifications").doc(token).set({
        email: emailNorm,
        userId: userId,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        used: false,
      });

      const verificationUrl = `https://www.halal-finder-europe.com/verify-email?token=${encodeURIComponent(
        token
      )}`;

      const subject =
        "Inscription Halal Vibe – Vérification de votre e‑mail";

      const textContent = `
Bonjour,

Merci pour votre inscription à l'application Halal Vibe.

Pour vérifier que cette adresse e-mail est bien valide et finaliser votre demande, merci de cliquer sur le lien suivant :

${verificationUrl}

Si vous n'êtes pas à l'origine de cette inscription, vous pouvez ignorer ce message. Aucune action ne sera effectuée sur votre adresse.

Cordialement,
L'équipe Halal Vibe
`.trim();

      const htmlContent = `
<p>Bonjour,</p>

<p>Merci pour votre inscription à l'application <strong>Halal Vibe</strong>.</p>

<p>
Pour vérifier que cette adresse e-mail est bien valide et finaliser votre demande,
merci de cliquer sur le lien suivant :
</p>

<p>
  <a href="${verificationUrl}" target="_blank" style="background-color:#379e66;color:#ffffff;padding:10px 20px;border-radius:4px;text-decoration:none;font-weight:bold;">
    Confirmer mon adresse e-mail
  </a>
</p>

<p>Si vous n'êtes pas à l'origine de cette inscription, vous pouvez ignorer ce message. Aucune action ne sera effectuée sur votre adresse.</p>

<p>Cordialement,<br/>
<strong>L'équipe Halal Vibe</strong></p>
`.trim();

      const mailOptions = {
        from: `"Halal Vibe" <${smtpEmail}>`,
        to: emailNorm,
        subject,
        text: textContent,
        html: htmlContent,
      };

      const info = await transporter.sendMail(mailOptions);
      logger.info("Verification email sent:", info.messageId, "to", emailNorm);

      return { success: true };
    } catch (err) {
      logger.error("Error in sendVerificationEmail:", err);
      throw new Error(err.message || "INTERNAL");
    }
  }
);

// ---------- geocodeAll (PLANIFIÉE v2 onSchedule) ----------

exports.geocodeAll = onSchedule(
  {
    schedule: "every 6 hours",
    timeZone: "Europe/Paris",
    region: "europe-west1",
  },
  async () => {
    logger.info("geocodeAll scheduled job started");
    const db = admin.firestore();

    const NOMINATIM_BASE_URL = "https://nominatim.openstreetmap.org/search";
    const NOMINATIM_DELAY_MS = 1000;
    const USER_AGENT =
      "HalalVibeGeocoder/1.0 (contact@halal-finder-europe.com)";

    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    const results = {
      totalChecked: 0,
      updated: 0,
      skippedAlreadyGeocoded: 0,
      errors: 0,
      details: [],
    };

    try {
      const mosqueesSnap = await db.collection("mosquees").get();
      logger.info("geocodeAll: mosquees docs =", mosqueesSnap.size);

      for (const docSnap of mosqueesSnap.docs) {
        results.totalChecked++;

        const data = docSnap.data() || {};

        if (
          typeof data.latitude === "number" &&
          typeof data.longitude === "number"
        ) {
          results.skippedAlreadyGeocoded++;
          continue;
        }

        const address = data.address || "";
        const city = data.city || "";
        const postcode = data.postcode || "";
        const country = "France";

        const fullAddress = `${address}, ${postcode} ${city}, ${country}`.trim();

        if (!address && !city && !postcode) {
          logger.warn(`Doc mosquees/${docSnap.id}: adresse vide, skip`);
          results.errors++;
          results.details.push({
            id: docSnap.id,
            collection: "mosquees",
            error: "Adresse vide",
          });
          continue;
        }

        logger.info(`Geocoding mosquees/${docSnap.id}: "${fullAddress}"`);

        await sleep(NOMINATIM_DELAY_MS);

        try {
          const url =
            NOMINATIM_BASE_URL +
            `?format=json&q=${encodeURIComponent(
              fullAddress
            )}&addressdetails=0&limit=1`;

          const response = await fetch(url, {
            headers: {
              "User-Agent": USER_AGENT,
            },
          });

          if (!response.ok) {
            throw new Error("HTTP " + response.status);
          }

          const json = await response.json();

          if (Array.isArray(json) && json.length > 0 && json[0].lat && json[0].lon) {
            const lat = parseFloat(json[0].lat);
            const lon = parseFloat(json[0].lon);

            if (Number.isFinite(lat) && Number.isFinite(lon)) {
              await docSnap.ref.update({
                latitude: lat,
                longitude: lon,
              });

              results.updated++;
              results.details.push({
                id: docSnap.id,
                collection: "mosquees",
                latitude: lat,
                longitude: lon,
              });
            } else {
              throw new Error("Lat/Lon non numériques");
            }
          } else {
            throw new Error("Aucun résultat Nominatim");
          }
        } catch (err) {
          logger.error(
            `Erreur geocoding mosquees/${docSnap.id}:`,
            err.message || err
          );
          results.errors++;
          results.details.push({
            id: docSnap.id,
            collection: "mosquees",
            error: err.message || String(err),
          });
        }
      }

      const restaurantsSnap = await db.collection("restaurants").get();
      logger.info("geocodeAll: restaurants docs =", restaurantsSnap.size);

      for (const docSnap of restaurantsSnap.docs) {
        results.totalChecked++;

        const data = docSnap.data() || {};

        if (
          typeof data.latitude === "number" &&
          typeof data.longitude === "number"
        ) {
          results.skippedAlreadyGeocoded++;
          continue;
        }

        const adresse = data.adresse || "";
        const ville = data.ville || "";
        const code_postal = data.code_postal || "";
        const pays = data.pays || "France";

        const fullAddress = `${adresse}, ${code_postal} ${ville}, ${pays}`.trim();

        if (!adresse && !ville && !code_postal) {
          logger.warn(`Doc restaurants/${docSnap.id}: adresse vide, skip`);
          results.errors++;
          results.details.push({
            id: docSnap.id,
            collection: "restaurants",
            error: "Adresse vide",
          });
          continue;
        }

        logger.info(`Geocoding restaurants/${docSnap.id}: "${fullAddress}"`);

        await sleep(NOMINATIM_DELAY_MS);

        try {
          const url =
            NOMINATIM_BASE_URL +
            `?format=json&q=${encodeURIComponent(
              fullAddress
            )}&addressdetails=0&limit=1`;

          const response = await fetch(url, {
            headers: {
              "User-Agent": USER_AGENT,
            },
          });

          if (!response.ok) {
            throw new Error("HTTP " + response.status);
          }

          const json = await response.json();

          if (Array.isArray(json) && json.length > 0 && json[0].lat && json[0].lon) {
            const lat = parseFloat(json[0].lat);
            const lon = parseFloat(json[0].lon);

            if (Number.isFinite(lat) && Number.isFinite(lon)) {
              await docSnap.ref.update({
                latitude: lat,
                longitude: lon,
              });

              results.updated++;
              results.details.push({
                id: docSnap.id,
                collection: "restaurants",
                latitude: lat,
                longitude: lon,
              });
            } else {
              throw new Error("Lat/Lon non numériques");
            }
          } else {
            throw new Error("Aucun résultat Nominatim");
          }
        } catch (err) {
          logger.error(
            `Erreur geocoding restaurants/${docSnap.id}:`,
            err.message || err
          );
          results.errors++;
          results.details.push({
            id: docSnap.id,
            collection: "restaurants",
            error: err.message || String(err),
          });
        }
      }

      logger.info("geocodeAll terminé:", results);
    } catch (err) {
      logger.error("Erreur globale geocodeAll:", err);
      throw err;
    }
  }
);