import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const serviceAccountPath = path.resolve(process.cwd(), "scripts", "service-account.json");
const outputDir = path.resolve(process.cwd(), "output");
const fixLogPath = path.join(outputDir, "fix-codes-postaux.csv");

if (!fs.existsSync(serviceAccountPath)) {
  throw new Error(`service-account.json introuvable: ${serviceAccountPath}`);
}

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));

if (!getApps().length) {
  initializeApp({
    credential: cert(serviceAccount),
  });
}

const db = getFirestore();

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function escapeCsvField(value) {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

async function processCollection(collectionName, kindLabel) {
  const snap = await db.collection(collectionName).get();

  let total = 0;
  let updated = 0;
  let skipped = 0;
  let failed = 0;

  const csvRows = [];

  for (const d of snap.docs) {
    const data = d.data();
    total++;

    try {
      // Lecture des champs avec les deux conventions possibles :
      // - restaurants : adresse, code_postal, ville
      // - mosquées : address, postcode, city
      const code_postal =
        data?.code_postal ??
        data?.postalCode ??
        data?.cp ??
        data?.zip ??
        data?.postcode ??
        null;

      const adresse =
        data?.adresse ??
        data?.address ??
        data?.rue ??
        data?.street ??
        null;

      const ville =
        data?.ville ??
        data?.city ??
        data?.commune ??
        null;

      // Si pas de code postal, on ignore
      if (!code_postal) {
        skipped++;
        continue;
      }

      // Convertir en string et supprimer les espaces
      const cpStr = String(code_postal).trim();

      // Si le code postal a déjà 5 chiffres, on ignore
      if (cpStr.length === 5) {
        skipped++;
        continue;
      }

      // Si le code postal a 4 chiffres, on ajoute un 0 devant
      if (cpStr.length === 4 && /^\d{4}$/.test(cpStr)) {
        const newCp = "0" + cpStr;

        // Déterminer le nom du champ à mettre à jour
        let fieldName = "code_postal";
        if (data?.postcode !== undefined && data?.code_postal === undefined) {
          fieldName = "postcode";
        } else if (data?.postalCode !== undefined) {
          fieldName = "postalCode";
        } else if (data?.cp !== undefined) {
          fieldName = "cp";
        } else if (data?.zip !== undefined) {
          fieldName = "zip";
        }

        await d.ref.update({
          [fieldName]: newCp,
        });

        updated++;

        csvRows.push({
          collection: collectionName,
          id: d.id,
          nom: data?.nom || data?.name || kindLabel,
          adresse: adresse ?? "",
          code_postal_old: cpStr,
          code_postal_new: newCp,
          ville: ville ?? "",
          champ_utilise: fieldName,
          status: "FIXED",
        });

        console.log(`- ${d.id}: ${cpStr} → ${newCp} (${fieldName})`);
        await sleep(100);
      } else {
        // Code postal avec une longueur différente (pas 4 ou 5 chiffres)
        skipped++;
      }
    } catch (e) {
      failed++;
      csvRows.push({
        collection: collectionName,
        id: d.id,
        nom: data?.nom || data?.name || kindLabel,
        adresse: data?.adresse ?? data?.address ?? "",
        code_postal_old: data?.code_postal ?? data?.postcode ?? "",
        code_postal_new: "",
        ville: data?.ville ?? data?.city ?? "",
        champ_utilise: "",
        status: "ERROR",
        error_message: e?.message || String(e),
      });
      console.error(`- ${d.id}: erreur`, e?.message || e);
    }
  }

  return {
    total,
    updated,
    skipped,
    failed,
    csvRows,
  };
}

function writeCsv(filePath, rows) {
  const columns = [
    "collection",
    "id",
    "nom",
    "adresse",
    "code_postal_old",
    "code_postal_new",
    "ville",
    "champ_utilise",
    "status",
    "error_message",
  ];

  const header = columns.join(",");

  const lines = rows.map((r) =>
    columns
      .map((col) => escapeCsvField(r[col] ?? ""))
      .join(",")
  );

  const content = [header, ...lines].join("\n");
  fs.writeFileSync(filePath, content, "utf8");
}

async function main() {
  console.log("=== CORRECTION DES CODES POSTAUX À 4 CHIFFRES ===\n");

  const mosques = await processCollection("mosquees", "Mosquée");
  const restaurants = await processCollection("restaurants", "Restaurant");

  const allRows = [...mosques.csvRows, ...restaurants.csvRows];

  writeCsv(fixLogPath, allRows);

  console.log(`\nFichier log généré: ${fixLogPath}`);
  console.log("\n===== RÉSUMÉ =====");
  console.log(
    `Mosquées: total=${mosques.total}, mis à jour=${mosques.updated}, ignorés=${mosques.skipped}, erreurs=${mosques.failed}`
  );
  console.log(
    `Restaurants: total=${restaurants.total}, mis à jour=${restaurants.updated}, ignorés=${restaurants.skipped}, erreurs=${restaurants.failed}`
  );
  console.log(
    `\nTotal corrigé: ${mosques.updated + restaurants.updated} codes postaux`
  );
  console.log("Terminé.");
}

main().catch((err) => {
  console.error("Erreur fatale:", err);
  process.exit(1);
});