const fs = require("fs");
const csv = require("csv-parser");
const { initializeApp, applicationDefault } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

// ===== CONFIGURATION FIREBASE ADMIN avec ADC =====
initializeApp({
  credential: applicationDefault(),
  projectId: "finder-halal-europe",
});

const db = getFirestore();

// ===== FONCTIONS DE NORMALISATION =====

// Normalise les champs oui/non/ne sais pas → bool ou null
function normalizeOuiNon(value) {
  if (!value) return null;
  const v = String(value).toLowerCase().trim();

  if (["oui", "yes", "true", "1"].includes(v)) return true;
  if (["non", "no", "false", "0"].includes(v)) return false;
  if (["ne sais pas", "don't know", "dont know"].includes(v)) return null;

  // toute autre valeur inconnue → null, gérée par restaurants.unknown côté app
  return null;
}

// Normalise un booléen simple (ex: salle de prière)
function normalizeBool(value) {
  if (!value) return false;
  const v = String(value).toLowerCase().trim();
  return ["oui", "yes", "true", "1"].includes(v);
}

// ===== IMPORT DU FICHIER CSV OSM =====
// Format attendu de restaurants.csv :
// osm_id;name;address;postcode;city;country;phone;amenity;cuisine;diet_halal;lat;lon
// (éventuellement plus tard: ;alcool;porc;salle_priere)

fs.createReadStream("restaurants.csv")
  .pipe(
    csv({
      separator: ";",
      headers: [
        "osm_id",
        "name",
        "address",
        "postcode",
        "city",
        "country",
        "phone",
        "amenity",
        "cuisine",
        "diet_halal",
        "lat",
        "lon",
        // si tu ajoutes plus tard des colonnes, tu les mets ici:
        // "alcool",
        // "porc",
        // "salle_priere",
      ],
      skipLines: 1,
    })
  )
  .on("data", async (row) => {
    try {
      const nom = row.name || "";
      const adresse = row.address || "";
      const codepostal = row.postcode || "";
      const ville = row.city || "";
      const pays = row.country || "";
      const tel = row.phone || "";

      if (!nom) {
        console.log("Ignoré (champ nom absent) :", row);
        return;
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
        osm_id: row.osm_id || null,
        amenity: row.amenity || null,
        cuisine: row.cuisine || null,
        diet_halal: row.diet_halal || null,
        lat: row.lat ? parseFloat(row.lat) : null,
        lon: row.lon ? parseFloat(row.lon) : null,

        // ===== NOUVEAU : champs normalisés pour l'app =====
        // si tes colonnes n'existent pas encore dans le CSV, ces lignes restent sans effet
        alcool: normalizeOuiNon(row.alcool),
        porc: normalizeOuiNon(row.porc),
        sallePriere: normalizeBool(row.salle_priere),
      };

      if (!existing.empty) {
        const docRef = existing.docs[0].ref;
        await docRef.update(baseData);
        console.log(`🔁 Mis à jour : ${nom} (${ville})`);
      } else {
        await db.collection("restaurants").add(baseData);
        console.log(`✅ Ajouté : ${nom} (${ville})`);
      }
    } catch (err) {
      console.error("❌ Erreur :", err);
    }
  })
  .on("end", () => {
    console.log("🎉 Import terminé !");
  });
