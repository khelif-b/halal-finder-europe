// scripts/setConfianceFortForBrands.ts
import admin from "firebase-admin";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

// --- reconstruire __dirname en ESM ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 1) Charger le service account JSON via fs
// Assure-toi que serviceAccountKey.json est à la racine du projet
const serviceAccountPath = path.resolve(__dirname, "../serviceAccountKey.json");
const serviceAccountRaw = fs.readFileSync(serviceAccountPath, "utf8");
const serviceAccountJson = JSON.parse(serviceAccountRaw);

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(
      serviceAccountJson as admin.ServiceAccount
    ),
  });
}

const db = admin.firestore();

// 2) Config à adapter à ton schéma Firestore
const COLLECTION_NAME = "restaurants";   // <-- mets ici ta collection exacte
const NAME_FIELD = "nom";                // champ du nom (d'après ton exemple)
const CONFIANCE_FIELD = "halal_status";  // champ à mettre à "fort"

// 3) Helper de détection (O'Tacos / O Tacos / Burger's, etc.)
function isTargetBrand(rawName: unknown): boolean {
  if (!rawName || typeof rawName !== "string") return false;

  // Normalisation forte
  let nameNorm = rawName.toLowerCase();

  // Remplacer toutes les variantes d'apostrophes et guillemets par '
  nameNorm = nameNorm.replace(/[`´’‘‛ʻ˝"“”]/g, "'");

  // Remplacer les espaces multiples par un seul espace
  nameNorm = nameNorm.replace(/\s+/g, " ").trim();

  // Version sans espaces pour gérer "o' tacos", "o ' tacos", etc.
  const nameNoSpaces = nameNorm.replace(/\s+/g, "");

  // O'Tacos : on regarde dans la version sans espaces
  // couvre "o'tacos", "o' tacos", "o ' tacos ", "  o ' tacos le havre"
  const hasOTacos = nameNoSpaces.includes("o'tacos");

  // Burger's : on regarde dans la version avec espaces normalisés
  // couvre "burger's", "burger' s", "burger ' s", "burger's paris", etc.
  const hasBurgers = nameNorm.includes("burger's");

  return hasOTacos || hasBurgers;
}

async function run() {
  console.log(
    "Mise à jour des restaurants (O'Tacos / O Tacos / Burger's) -> halal_status = fort..."
  );

  const snapshot = await db.collection(COLLECTION_NAME).get();

  const batch = db.batch();
  let count = 0;

  snapshot.forEach((doc) => {
    const data = doc.data();
    const rawName = data[NAME_FIELD];

    // DEBUG : tu peux décommenter ces lignes pour vérifier ce que voit le script
    // if (typeof rawName === "string" && rawName.toLowerCase().includes("burger")) {
    //   console.log("Candidat:", rawName, "=> target?", isTargetBrand(rawName));
    // }

    if (isTargetBrand(rawName)) {
      batch.update(doc.ref, { [CONFIANCE_FIELD]: "fort" });
      count++;
    }
  });

  if (count === 0) {
    console.log("Aucun restaurant correspondant trouvé.");
    return;
  }

  console.log(`Documents à mettre à jour : ${count}`);
  await batch.commit();
  console.log("Mise à jour terminée.");
}

run()
  .then(() => {
    console.log("Script terminé avec succès.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Erreur pendant l'exécution du script:", err);
    process.exit(1);
  });