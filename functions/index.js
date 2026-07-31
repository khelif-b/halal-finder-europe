const { setGlobalOptions } = require("firebase-functions");
const functions = require("firebase-functions");
const admin = require("firebase-admin");
const nodemailer = require("nodemailer");

// Limite globale d'instances (optionnel)
setGlobalOptions({ maxInstances: 10 });

// Initialisation Firebase Admin
admin.initializeApp();

// Récupération des paramètres SMTP depuis la config Firebase
const smtpConfig = functions.config().smtp || {};

const smtpEmail = smtpConfig.email || "";
const smtpPassword = smtpConfig.password || "";
const smtpHost = smtpConfig.host || "smtp.gmail.com";
const smtpPort = Number(smtpConfig.port || 587);

let transporter = null;

if (!smtpEmail || !smtpPassword) {
  console.warn(
    "SMTP config is incomplete. smtp.email or smtp.password is missing. Email sending will fail until configured."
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

exports.sendVerificationEmail = functions.https.onRequest(async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).send("Method Not Allowed");
  }

  if (!transporter || !smtpEmail) {
    console.error("SMTP not configured correctly. Cannot send email.");
    return res
      .status(500)
      .json({ error: "SMTP not configured on server. Contact admin." });
  }

  try {
    const { email, userId } = req.body;

    if (!email) {
      return res.status(400).json({ error: "Missing email" });
    }

    const emailNorm = String(email).trim().toLowerCase();
    const token = userId
      ? `${userId}-${Date.now()}`
      : `${emailNorm}-${Date.now()}`;

    await admin.firestore().collection("emailVerifications").doc(token).set({
      email: emailNorm,
      userId: userId || null,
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
    console.log("Verification email sent:", info.messageId, "to", emailNorm);

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error("Error in sendVerificationEmail:", err);
    return res.status(500).json({ error: err.message || "Internal error" });
  }
});

exports.geocodeAll = functions.https.onRequest(async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).send("Method Not Allowed");
  }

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
    console.log("geocodeAll: mosquees docs =", mosqueesSnap.size);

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
        console.warn(`Doc mosquees/${docSnap.id}: adresse vide, skip`);
        results.errors++;
        results.details.push({
          id: docSnap.id,
          collection: "mosquees",
          error: "Adresse vide",
        });
        continue;
      }

      console.log(`Geocoding mosquees/${docSnap.id}: "${fullAddress}"`);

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
        console.error(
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
    console.log("geocodeAll: restaurants docs =", restaurantsSnap.size);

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
        console.warn(`Doc restaurants/${docSnap.id}: adresse vide, skip`);
        results.errors++;
        results.details.push({
          id: docSnap.id,
          collection: "restaurants",
          error: "Adresse vide",
        });
        continue;
      }

      console.log(`Geocoding restaurants/${docSnap.id}: "${fullAddress}"`);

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
        console.error(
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

    console.log("geocodeAll terminé:", results);

    return res.status(200).json({
      success: true,
      ...results,
    });
  } catch (err) {
    console.error("Erreur globale geocodeAll:", err);
    return res
      .status(500)
      .json({ success: false, error: err.message || "Internal error" });
  }
});