// scripts/check-restaurants-coords.mjs
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const firebaseConfig = {
  apiKey: "AIzaSyCyF-9ZEh1HvZiMPdgvA0f1gNJdndFZahE",
  authDomain: "finder-halal-europe.firebaseapp.com",
  projectId: "finder-halal-europe",
  storageBucket: "finder-halal-europe.appspot.com",
  messagingSenderId: "1043193191537",
  appId: "1:1043193191537:web:59768599d04cdd7c5c4fd0",
  databaseURL:
    "https://finder-halal-europe-default-rtdb.europe-west1.firebasedatabase.app",
};

// Initialiser Firebase (comme dans firebaseConfig.js)
let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

const db = getFirestore(app);

async function checkRestaurantsCoords() {
  const snap = await getDocs(collection(db, "restaurants"));

  const rows = [];
  rows.push("id,name,latitude,longitude,hasValidCoords");

  const invalid = [];

  for (const doc of snap.docs) {
    const data = doc.data();
    const id = doc.id;

    const name = (data.name ?? data.nom ?? "").toString().replace(/"/g, '""');
    const lat = data.latitude;
    const lng = data.longitude;

    const latValid = typeof lat === "number" && Number.isFinite(lat);
    const lngValid = typeof lng === "number" && Number.isFinite(lng);
    const hasValidCoords = latValid && lngValid;

    rows.push(
      `${id},"${name}",${latValid ? lat : ""},${lngValid ? lng : ""},${hasValidCoords}`
    );

    if (!hasValidCoords) {
      invalid.push({ id, data });
    }
  }

  const csvContent = rows.join("\n");

  const outDir = path.join(__dirname, "..", "output");
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const allPath = path.join(outDir, "restaurants_all.csv");
  const invalidPath = path.join(outDir, "restaurants_invalid_coords.csv");

  fs.writeFileSync(allPath, csvContent, "utf8");
  console.log("✅ CSV complet généré :", allPath);

  // CSV uniquement avec les restos sans coords valides
  const invalidRows = ["id,name,latitude,longitude,hasValidCoords"];
  for (const r of invalid) {
    const data = r.data;
    const name = (data.name ?? data.nom ?? "").toString().replace(/"/g, '""');
    const lat = data.latitude;
    const lng = data.longitude;
    const latValid = typeof lat === "number" && Number.isFinite(lat);
    const lngValid = typeof lng === "number" && Number.isFinite(lng);
    const hasValidCoords = latValid && lngValid;

    invalidRows.push(
      `${r.id},"${name}",${latValid ? lat : ""},${lngValid ? lng : ""},${hasValidCoords}`
    );
  }

  fs.writeFileSync(invalidPath, invalidRows.join("\n"), "utf8");
  console.log("✅ CSV des restos avec coords invalides/manquantes :", invalidPath);
  console.log("Nombre de restos sans coords valides :", invalid.length);
}

checkRestaurantsCoords().catch((e) => {
  console.error("Erreur:", e);
  process.exit(1);
});