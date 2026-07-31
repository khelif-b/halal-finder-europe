// importFirestore.js
// Restaure les collections Firestore à partir des JSON du dossier "bases".

const admin = require("firebase-admin");
const fs = require("fs");
const path = require("path");

const serviceAccountPath = path.join(__dirname, "serviceAccountKey.json");

if (!fs.existsSync(serviceAccountPath)) {
  console.error("❌ Fichier serviceAccountKey.json introuvable :", serviceAccountPath);
  process.exit(1);
}

const serviceAccount = require(serviceAccountPath);

// IMPORTANT : si tu testes sur un nouveau projet Firebase,
// change "finder-halal-europe" par le projectId de test.
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: "finder-halal-europe",
});

const db = admin.firestore();

// Dossier où sont les fichiers JSON exportés
const BASES_DIR = path.join(__dirname, "bases");

// Liste des collections à restaurer (mêmes noms que pour l'export)
const collectionsToImport = [
  "Horaires_Prières",
  "admin_tokens",
  "admins",
  "avis",
  "duas",
  "mosquees",
  "restaurants",
  "shia_quotidiennes_duas",
  "suggestions_modifications",
  "suggestions_modifications_mosquees",
  "users",
];

// Option : vider la collection avant import (true = on vide, false = on garde)
const CLEAR_BEFORE_IMPORT = true;

async function clearCollection(collectionName) {
  console.log(`🧹 Suppression des documents existants dans "${collectionName}"...`);
  const snap = await db.collection(collectionName).get();
  const batchSize = snap.size;
  if (batchSize === 0) {
    console.log(`   Aucun document à supprimer dans "${collectionName}".`);
    return;
  }

  const batch = db.batch();
  snap.docs.forEach((doc) => batch.delete(doc.ref));
  await batch.commit();
  console.log(`   ${batchSize} documents supprimés dans "${collectionName}".`);
}

async function importCollectionFromJson(collectionName) {
  const filePath = path.join(BASES_DIR, `${collectionName}.json`);

  if (!fs.existsSync(filePath)) {
    console.warn(`⚠️ Fichier non trouvé pour "${collectionName}" : ${filePath}`);
    return;
  }

  console.log(`📥 Import de "${collectionName}" depuis ${filePath}...`);

  const raw = fs.readFileSync(filePath, "utf-8");
  const docs = JSON.parse(raw);

  if (!Array.isArray(docs)) {
    console.error(`❌ Format invalide dans ${filePath} (attendu: tableau d'objets).`);
    return;
  }

  if (CLEAR_BEFORE_IMPORT) {
    await clearCollection(collectionName);
  }

  const batchSize = 400; // Firestore limite à 500 opérations/batch
  let count = 0;

  while (count < docs.length) {
    const batch = db.batch();
    const slice = docs.slice(count, count + batchSize);

    for (const doc of slice) {
      const { id, ...data } = doc;
      if (!id) {
        console.warn(`   Doc sans id dans "${collectionName}", ignoré:`, doc);
        continue;
      }
      const ref = db.collection(collectionName).doc(id);
      batch.set(ref, data, { merge: false });
    }

    await batch.commit();
    count += slice.length;
    console.log(`   ${count}/${docs.length} documents importés dans "${collectionName}"...`);
  }

  console.log(`✅ Import terminé pour "${collectionName}" (${docs.length} docs).`);
}

async function main() {
  try {
    for (const col of collectionsToImport) {
      await importCollectionFromJson(col);
    }
    console.log("✅ Import complet terminé.");
    process.exit(0);
  } catch (e) {
    console.error("❌ Erreur pendant l'import :", e);
    process.exit(1);
  }
}

main();
