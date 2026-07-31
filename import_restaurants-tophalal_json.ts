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
// node import_restaurants-tophalal_json.js restaurants-tophalal.json

const inputFile = process.argv[2];

if (!inputFile) {
  console.error("❌ Merci de fournir un fichier JSON en argument.");
  console.error(
    "   Exemple : node import_restaurants-tophalal_json.js restaurants-tophalal.json"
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
      const nom = r.nom || "";
      const ville = r.ville || "";
      const adresse = r.adresse || "";
      const codepostal = r.codePostal || r.codepostal || "";
      const pays = r.pays || "France";
      const tel = r.tel || "";
      const cuisine = r.cuisine || "";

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
        codePostal: codepostal, // pour compatibilité
        ville,
        pays,
        tel,
        cuisine,

        // ===== valeurs FORCÉES pour les imports Top Halal =====
        amenity: "restaurant",
        type: "restaurant",
        source: "top-halal.fr",
        diet_halal: "oui",
        halal: true,

        // flags applicatifs
        sallePriere: false,
        certificateur: "",
        certifie: "ne sais pas",
        alcool: null,
        porc: null,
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

  console.log("🎉 Import JSON (Top Halal) terminé !");
  console.log(`✅ Ajoutés : ${added}`);
  console.log(`🔁 Mis à jour : ${updated}`);
})();
