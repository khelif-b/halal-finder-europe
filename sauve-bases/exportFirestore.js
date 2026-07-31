// exportFirestore.js
// Exporte toutes les collections importantes dans des JSON séparés
// dans le sous-dossier "bases".

const admin = require("firebase-admin");
const fs = require("fs");
const path = require("path");

const serviceAccountPath = path.join(__dirname, "serviceAccountKey.json");

if (!fs.existsSync(serviceAccountPath)) {
  console.error("❌ Fichier serviceAccountKey.json introuvable :", serviceAccountPath);
  process.exit(1);
}

const serviceAccount = require(serviceAccountPath);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: "finder-halal-europe",
});

const db = admin.firestore();

// Dossier local d'export
const BASES_DIR = path.join(__dirname, "bases");

// Liste des collections à sauvegarder
const collectionsToExport = [
  "Horaires_Prières",
  "admin_tokens",
  "admins",
  "avis",
  "duas",
  "mosquees",
  "restaurants",
  "shia_quotidiennes_duas",
  "suggestions_modifications",
  "suggestions_modifications_mosquees", // adapte ce nom exact si différent
  "users",
];

async function ensureDirExists(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

async function exportCollectionToJson(collectionName) {
  console.log(`Export de la collection "${collectionName}"...`);
  const snap = await db.collection(collectionName).get();
  const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

  await ensureDirExists(BASES_DIR);

  const filename = `${collectionName}.json`;
  const targetPath = path.join(BASES_DIR, filename);
  fs.writeFileSync(targetPath, JSON.stringify(docs, null, 2), "utf-8");

  console.log(
    `✅ Exporté ${docs.length} documents de "${collectionName}" vers ${targetPath}`
  );
}

async function main() {
  try {
    for (const col of collectionsToExport) {
      await exportCollectionToJson(col);
    }
    console.log("✅ Export complet terminé.");
    process.exit(0);
  } catch (e) {
    console.error("❌ Erreur pendant l'export :", e);
    console.error(e);
    process.exit(1);
  }
}

main();
