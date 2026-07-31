// fix-city-countries.js
// Script de correction automatique du champ "pays" dans la collection "restaurants"

const { initializeApp, applicationDefault } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

// Initialisation Firebase Admin (ADC)
initializeApp({
  credential: applicationDefault(),
  projectId: "finder-halal-europe", // adapte si besoin
});

const db = getFirestore();

/**
 * Détection simple du pays à partir de l'indicatif téléphonique.
 * Noms de pays en FR pour coller à ta recherche.
 */
function detectCountryFromPhone(rawTel) {
  if (!rawTel) return null;
  const t = String(rawTel).replace(/\s+/g, "");

  if (t.startsWith("+33")) return "France";
  if (t.startsWith("+44")) return "Royaume-Uni";
  if (t.startsWith("+49")) return "Allemagne";
  if (t.startsWith("+41")) return "Suisse";
  if (t.startsWith("+32")) return "Belgique";
  if (t.startsWith("+39")) return "Italie";
  if (t.startsWith("+34")) return "Espagne";
  if (t.startsWith("+31")) return "Pays-Bas";

  return null;
}

/**
 * Détection à partir de la ville et du code postal.
 * Noms de pays en FR.
 */
function detectCountryFromCityAndPostcode(rawCity, rawPostcode) {
  const city = (rawCity || "").toLowerCase();
  const cp = (rawPostcode || "").toString().trim();

  // --- Allemagne (exemples explicites uniquement) ---
  if (city.includes("frankfurt")) return "Allemagne";
  if (city.includes("berlin")) return "Allemagne";
  if (city.includes("munich") || city.includes("münchen")) return "Allemagne";
  if (city.includes("hamburg")) return "Allemagne";
  if (city.includes("köln") || city.includes("cologne")) return "Allemagne";
  if (city.includes("kassel")) return "Allemagne"; // ton cas d'exemple

  // --- Belgique ---
  // Codes postaux belges à 4 chiffres (1000–9999) ne se confondent pas avec les CP FR. [web:1287]
  if (/^[1-9][0-9]{3}$/.test(cp)) {
    return "Belgique";
  }

  // --- Royaume-Uni (villes courantes) ---
  if (city.includes("aldershot")) return "Royaume-Uni";
  if (city.includes("london")) return "Royaume-Uni";
  if (city.includes("manchester")) return "Royaume-Uni";
  if (city.includes("birmingham")) return "Royaume-Uni";

  return null;
}

/**
 * Vérifie si un point (lat, lon) est dans un rectangle couvrant la France métropolitaine.
 * Bornes approximatives (France métropolitaine). [web:1266][web:1282]
 */
function isInFranceMetropole(rawLat, rawLon) {
  if (rawLat == null || rawLon == null) return false;

  const lat = Number(rawLat);
  const lon = Number(rawLon);
  if (Number.isNaN(lat) || Number.isNaN(lon)) return false;

  const minLat = 41.15;
  const maxLat = 51.56;
  const minLon = -9.86;
  const maxLon = 10.38;

  return lat >= minLat && lat <= maxLat && lon >= minLon && lon <= maxLon;
}

async function fixCityCountries() {
  console.log("Chargement des restaurants...");
  const snap = await db.collection("restaurants").get();
  console.log(`Total documents lus : ${snap.size}`);

  let updated = 0;

  for (const doc of snap.docs) {
    const data = doc.data();
    const currentCountry = (data.pays || "").trim();

    // On ne traite que les docs marqués France
    if (currentCountry !== "France") {
      continue;
    }

    const tel =
      data.tel || data.telephone || data.phone || data.phoneNumber || "";
    const ville = data.ville || "";
    const codepostal = data.codepostal || data.codePostal || "";
    const lat = data.lat || data.latitude;
    const lon = data.lon || data.longitude;

    const guessedFromPhone = detectCountryFromPhone(tel);
    const guessedFromCityCp = detectCountryFromCityAndPostcode(
      ville,
      codepostal
    );

    let guessed = guessedFromPhone || guessedFromCityCp;

    // Si on est marqué France mais hors France métropolitaine,
    // et qu'on n'a pas deviné un autre pays, marquer "À vérifier".
    if (!isInFranceMetropole(lat, lon)) {
      if (!guessed || guessed === "France") {
        guessed = "À vérifier";
      }
    }

    // On corrige seulement si on a une détection ≠ France
    if (guessed && guessed !== "France") {
      console.log(
        `Doc ${doc.id}: "${data.nom}" – ville="${ville}", cp="${codepostal}", lat="${lat}", lon="${lon}", tel="${tel}" | ` +
          `pays: "${currentCountry}" -> "${guessed}"`
      );

      await doc.ref.update({ pays: guessed });
      updated++;
    }
  }

  console.log(`Terminé. ${updated} documents mis à jour.`);
}

// Exécution du script
fixCityCountries()
  .then(() => {
    console.log("Script terminé sans erreur.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Erreur dans fix-city-countries.js :", err);
    process.exit(1);
  });
