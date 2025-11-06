const fs = require("fs");
const csv = require("csv-parser");
const { initializeApp, applicationDefault } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

// ===== CONFIGURATION FIREBASE =====
initializeApp({
  credential: applicationDefault(),
  projectId: "finder-halal-europe", // <-- ton projet Firebase
});

const db = getFirestore();

// ===== IMPORT DU FICHIER CSV =====
fs.createReadStream("restaurants.csv")
  .pipe(csv())
  .on("data", async (row) => {
    // --- Nettoyage du champ nom (cas BOM) ---
    if (row["�nom"]) {
      row.nom = row["�nom"];
      delete row["�nom"];
    }

    // --- Vérifie que le champ nom existe ---
    if (!row.nom) {
      console.log("Ignoré (champ nom absent) :", row);
      return;
    }

    try {
      // --- Cherche un restaurant existant par nom + ville ---
      const existing = await db
        .collection("restaurants")
        .where("nom", "==", row.nom)
        .where("ville", "==", row.ville)
        .get();

      if (!existing.empty) {
        // --- Mise à jour si trouvé ---
        const docRef = existing.docs[0].ref;
        await docRef.update({
          adresse: row.adresse,
          codepostal: row.codepostal,
          ville: row.ville,
          type: row.type,
          tel: row.tel,
          porc: row.porc,
          alcool: row.alcool,
          certifiehalal: row.certifiehalal,
          organismehalal: row.organismehalal,
          datevaliditehalal: row.datevaliditehalal,
          sallepriere: row.sallepriere,
        });
        console.log(`🔁 Mis à jour : ${row.nom} (${row.ville})`);
      } else {
        // --- Ajout s’il n’existe pas ---
        await db.collection("restaurants").add({
          nom: row.nom,
          adresse: row.adresse,
          codepostal: row.codepostal,
          ville: row.ville,
          type: row.type,
          tel: row.tel,
          porc: row.porc,
          alcool: row.alcool,
          certifiehalal: row.certifiehalal,
          organismehalal: row.organismehalal,
          datevaliditehalal: row.datevaliditehalal,
          sallepriere: row.sallepriere,
        });
        console.log(`✅ Ajouté : ${row.nom} (${row.ville})`);
      }
    } catch (err) {
      console.error("❌ Erreur :", err);
    }
  })
  .on("end", () => {
    console.log("🎉 Import terminé !");
  });
