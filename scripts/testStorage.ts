/**
 * 🔧 Script de test Firebase Storage (Node.js + ESM + TypeScript)
 * ---------------------------------------------------------------
 * Vérifie la bonne configuration de ton bucket Firebase.
 * Étapes :
 *   1️⃣  Upload d’un fichier test
 *   2️⃣  Vérification de sa présence
 *   3️⃣  Téléchargement local
 *   4️⃣  Suppression sur le bucket
 *   5️⃣  Nettoyage du fichier temporaire
 */

import { initializeApp, cert } from "firebase-admin/app";
import { getStorage } from "firebase-admin/storage";
import { readFileSync, writeFileSync, unlinkSync, existsSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";

// ✅ Corrige l’erreur "require is not defined"
const require = createRequire(import.meta.url);

// ----------------------------------------------------------
// 🔹 Configuration
// ----------------------------------------------------------
const __dirname = resolve(fileURLToPath(import.meta.url), "..");

// Chemin vers ta clé de service Firebase
const SERVICE_ACCOUNT_PATH = resolve("serviceAccountKey.json");

// Nom du bucket Firebase (sans gs://)
const BUCKET_NAME = "halalfinder";

// Chemin local vers le fichier de test
const LOCAL_FILE = resolve("scripts", "test-upload.txt");
const DOWNLOAD_FILE = resolve("scripts", "downloaded-test.txt");
const REMOTE_FILE = "test-upload.txt";

// ----------------------------------------------------------
// 🔹 Initialisation Firebase Admin (modulaire depuis Admin v10)
// ----------------------------------------------------------
const serviceAccount = JSON.parse(readFileSync(SERVICE_ACCOUNT_PATH, "utf8"));

initializeApp({
  credential: cert(serviceAccount),
  storageBucket: BUCKET_NAME,
});

const bucket = getStorage().bucket();

(async () => {
  try {
    console.log("📤 Upload du fichier test vers le bucket...");

    // 1️⃣ Crée un fichier test
    if (!existsSync(LOCAL_FILE)) {
      writeFileSync(LOCAL_FILE, "Test Firebase Storage OK ✅", "utf8");
    }

    // 2️⃣ Upload vers Firebase Storage
    await bucket.upload(LOCAL_FILE, {
      destination: REMOTE_FILE,
      metadata: { contentType: "text/plain" },
    });
    console.log(`✅ Upload réussi : ${REMOTE_FILE}`);

    // 3️⃣ Vérifie s’il existe
    const [exists] = await bucket.file(REMOTE_FILE).exists();
    console.log(`📦 Présence confirmée sur le bucket : ${exists}`);

    // 4️⃣ Télécharge le fichier
    await bucket.file(REMOTE_FILE).download({ destination: DOWNLOAD_FILE });
    console.log(`⬇️  Téléchargement effectué : ${DOWNLOAD_FILE}`);

    // 5️⃣ Supprime le fichier sur le bucket
    await bucket.file(REMOTE_FILE).delete();
    console.log("🗑️  Fichier supprimé avec succès du bucket.");

    // 6️⃣ Supprime les fichiers locaux
    unlinkSync(LOCAL_FILE);
    unlinkSync(DOWNLOAD_FILE);

    console.log("✨ Test complet terminé avec succès !");
  } catch (error) {
    console.error("❌ Erreur pendant le test Firebase Storage :", error);
  }
})();
