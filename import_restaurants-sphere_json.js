const fs = require("fs");
const { initializeApp, applicationDefault } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

// ===== CONFIG FIREBASE ADMIN =====
initializeApp({
  credential: applicationDefault(),
  projectId: "finder-halal-europe",
});

const db = getFirestore();

// ===== LECTURE DU FICHIER JSON ARGUMENT =====
// node import_restaurants-sphere_json.js restaurants-halal-sphere-paris-50km.json

const inputFile = process.argv[2];

if (!inputFile) {
  console.error("❌ Merci de fournir un fichier JSON en argument.");
  console.error(
    "   Exemple : node import_restaurants-sphere_json.js restaurants-halal-sphere-paris-50km.json"
  );
  process.exit(1);
}

let restaurants;
try {
  const raw = fs.readFileSync(inputFile, "utf-8");
  restaurants = JSON.parse(raw);
  if (!Array.isArray(restaurants)) {
    throw new Error("Le JSON doit être un tableau de restaurants");
  }
} catch (err) {
  console.error("❌ Erreur de lecture ou de parsing JSON :", err);
  process.exit(1);
}

(async () => {
  let added = 0;
  let updated = 0;

  for (const r of restaurants) {
    try {
      const nom = r.name || r.nom || "";
      const ville = r.city || r.ville || "";
      const adresse = r.address || r.adresse || "";
      const codepostal = r.postalCode || r.codepostal || "";
      const pays = r.country || r.pays || "";
      const tel = r.phone || r.tel || "";

      if (!nom) {
        console.log("Ignoré (champ nom absent) :", r);
        continue;
      }

      const existing = await db
        .collection("restaurants")
        .where("nom", "==", nom)
        .where("ville", "==", ville)
        .get();

      const baseData = {
        nom,
        adresse,
        codepostal,
        ville,
        pays,
        tel,

        // ===== valeurs FORCÉES pour les imports Halal Sphere =====
        amenity: "restaurant",
        type: "restaurant",

        // important : même format que ce que ton app attend
        diet_halal: "oui",

        // géolocalisation
        lat: r.latitude ?? r.lat ?? null,
        lon: r.longitude ?? r.lon ?? null,

        // flags applicatifs : inconnus sauf salle de prière
        alcool: null,
        porc: null,
        sallePriere: false,
      };

      if (!existing.empty) {
        const docRef = existing.docs[0].ref;
        await docRef.update(baseData);
        updated++;
        console.log(`🔁 Mis à jour : ${nom} (${ville})`);
      } else {
        await db.collection("restaurants").add(baseData);
        added++;
        console.log(`✅ Ajouté : ${nom} (${ville})`);
      }
    } catch (err) {
      console.error("❌ Erreur sur un restaurant :", err);
    }
  }

  console.log("🎉 Import JSON (Halal Sphere) terminé !");
  console.log(`✅ Ajoutés : ${added}`);
  console.log(`🔁 Mis à jour : ${updated}`);
})();
