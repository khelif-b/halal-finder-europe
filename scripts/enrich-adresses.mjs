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
const enrichSuccessCsvPath = path.join(outputDir, "enrich-success.csv");
const enrichErrorsCsvPath = path.join(outputDir, "enrich-errors.csv");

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

const API_ADRESSE_BASE = "https://api-adresse.data.gouv.fr/search";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function normalizeString(s) {
  if (!s) return "";
  return s
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[']/g, "'");
}

async function enrichirAdresseFrance(adresse, codePostal, ville) {
  // Cas 1: on a adresse + ville, pas de code_postal
  if (adresse && ville && !codePostal) {
    const q = `${adresse}, ${ville}`;
    const url = `${API_ADRESSE_BASE}?q=${encodeURIComponent(q)}&limit=1`;
    try {
      const res = await fetch(url);
      const json = await res.json();
      if (json.features && json.features.length > 0) {
        const props = json.features[0].properties;
        const cp = props.postcode ?? null;
        const city = props.city ?? null;
        
        // Vérifier que la ville retournée correspond à celle demandée
        if (cp && city && normalizeString(city) === normalizeString(ville)) {
          return {
            ok: true,
            code_postal: cp,
            ville: city,
            source: "API_ADRESSE_VILLE",
          };
        }
      }
    } catch {
      // ignore
    }
  }

  // Cas 2: on a adresse + code_postal, pas de ville
  if (adresse && codePostal && !ville) {
    const q = `${adresse}, ${codePostal}`;
    const url = `${API_ADRESSE_BASE}?q=${encodeURIComponent(q)}&limit=1`;
    try {
      const res = await fetch(url);
      const json = await res.json();
      if (json.features && json.features.length > 0) {
        const props = json.features[0].properties;
        const city = props.city ?? null;
        const cp = props.postcode ?? codePostal;
        
        // Vérifier que le code postal retourné correspond
        if (city && cp && cp === codePostal) {
          return {
            ok: true,
            code_postal: cp,
            ville: city,
            source: "API_ADRESSE_CP",
          };
        }
      }
    } catch {
      // ignore
    }
  }

  return { ok: false };
}

function escapeCsvField(value) {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

async function processCollectionForEnrich(collectionName, kindLabel) {
  const snap = await db.collection(collectionName).get();

  let total = 0;
  let updated = 0;
  let skippedNoAddress = 0;
  let skippedAlreadyComplete = 0;
  let failed = 0;

  const successRows = [];
  const errorRows = [];

  for (const d of snap.docs) {
    const data = d.data();
    total++;
    try {
      const adresse =
        data?.adresse ??
        data?.address ??
        data?.rue ??
        data?.street ??
        null;

      const code_postal =
        data?.code_postal ??
        data?.postalCode ??
        data?.cp ??
        data?.zip ??
        data?.postcode ??
        null;

      const ville =
        data?.ville ??
        data?.city ??
        data?.commune ??
        null;

      const place = {
        id: d.id,
        nom: data?.nom || data?.name || kindLabel,
        ville,
        code_postal,
        adresse,
        pays: data?.pays ?? data?.country ?? "France",
      };

      const adresseNorm = normalizeString(place.adresse);
      const villeNorm = normalizeString(place.ville);
      const cpNorm = normalizeString(place.code_postal);

      if (!adresseNorm) {
        skippedNoAddress++;
        errorRows.push({
          collection: collectionName,
          id: place.id,
          nom: place.nom,
          adresse: place.adresse ?? "",
          code_postal: place.code_postal ?? "",
          ville: place.ville ?? "",
          pays: place.pays,
          status: "NO_ADDRESS",
          error_message: "Pas d'adresse",
        });
        continue;
      }

      if (adresseNorm && cpNorm && villeNorm) {
        skippedAlreadyComplete++;
        continue;
      }

      const result = await enrichirAdresseFrance(adresseNorm, cpNorm, villeNorm);

      if (!result.ok) {
        failed++;
        errorRows.push({
          collection: collectionName,
          id: place.id,
          nom: place.nom,
          adresse: place.adresse ?? "",
          code_postal: place.code_postal ?? "",
          ville: place.ville ?? "",
          pays: place.pays,
          status: "ENRICH_FAILED",
          error_message: "Enrichissement impossible",
        });
        continue;
      }

      const updateData = {};
      if (result.code_postal && result.code_postal !== place.code_postal) {
        updateData.code_postal = result.code_postal;
      }
      if (result.ville && result.ville !== place.ville) {
        updateData.ville = result.ville;
      }

      if (Object.keys(updateData).length === 0) {
        skippedAlreadyComplete++;
        continue;
      }

      await d.ref.update(updateData);
      updated++;

      successRows.push({
        collection: collectionName,
        id: place.id,
        nom: place.nom,
        adresse: place.adresse ?? "",
        code_postal: place.code_postal ?? "",
        ville: place.ville ?? "",
        pays: place.pays,
        status: "ENRICHED",
        source: result.source,
      });

      await sleep(150);
    } catch (e) {
      failed++;
      errorRows.push({
        collection: collectionName,
        id: d.id,
        nom: data?.nom || data?.name || kindLabel,
        adresse: data?.adresse ?? "",
        code_postal: data?.code_postal ?? "",
        ville: data?.ville ?? "",
        pays: data?.pays ?? data?.country ?? "France",
        status: "RUNTIME_ERROR",
        error_message: e?.message || String(e),
      });
    }
  }

  return {
    total,
    updated,
    skippedNoAddress,
    skippedAlreadyComplete,
    failed,
    successRows,
    errorRows,
  };
}

function writeCsv(filePath, rows, extraColumns = []) {
  const baseColumns = [
    "collection",
    "id",
    "nom",
    "adresse",
    "code_postal",
    "ville",
    "pays",
    "status",
    "error_message",
  ];

  const allColumns = [...baseColumns, ...extraColumns];
  const header = allColumns.join(",");

  const lines = rows.map((r) =>
    allColumns
      .map((col) => escapeCsvField(r[col] ?? ""))
      .join(",")
  );

  const content = [header, ...lines].join("\n");
  fs.writeFileSync(filePath, content, "utf8");
}

async function main() {
  const mosques = await processCollectionForEnrich("mosquees", "Mosquée");
  const restaurants = await processCollectionForEnrich("restaurants", "Restaurant");

  const allSuccess = [...mosques.successRows, ...restaurants.successRows];
  const allErrors = [...mosques.errorRows, ...restaurants.errorRows];

  writeCsv(enrichSuccessCsvPath, allSuccess, ["source"]);
  writeCsv(enrichErrorsCsvPath, allErrors);

  console.log(`\nFichier succès généré: ${enrichSuccessCsvPath}`);
  console.log(`Fichier erreurs généré: ${enrichErrorsCsvPath}`);
  console.log("===== RÉSUMÉ =====");
  console.log(
    `Mosquées: total=${mosques.total}, mises à jour=${mosques.updated}, sans adresse=${mosques.skippedNoAddress}, déjà complètes=${mosques.skippedAlreadyComplete}, échecs=${mosques.failed}`
  );
  console.log(
    `Restaurants: total=${restaurants.total}, mises à jour=${restaurants.updated}, sans adresse=${restaurants.skippedNoAddress}, déjà complètes=${restaurants.skippedAlreadyComplete}, échecs=${restaurants.failed}`
  );
  console.log("Terminé.");
}

main().catch((err) => {
  console.error("Erreur fatale:", err);
  process.exit(1);
});