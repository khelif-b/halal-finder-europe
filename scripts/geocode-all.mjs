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
const successCsvPath = path.join(outputDir, "geocode-success.csv");
const errorsCsvPath = path.join(outputDir, "geocode-errors.csv");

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

const GOOGLE_GEOCODING_BASE = "https://maps.googleapis.com/maps/api/geocode/json";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// === CONFIGURATION ===
// Mettre à true UNE SEULE FOIS pour tout recalculer.
// Puis repasser à false pour ne traiter que les nouveaux / sans coordonnées.
const FORCE_RECALC = false;
// =====================

function buildAddress(place) {
  const parts = [
    place.adresse?.trim(),
    place.code_postal?.trim(),
    place.ville?.trim(),
    place.pays?.trim() || "France",
  ].filter(Boolean);
  return parts.join(", ");
}

function missingFields(place) {
  const missing = [];
  if (!place.adresse?.trim()) missing.push("adresse");
  if (!place.code_postal?.trim()) missing.push("code_postal");
  if (!place.ville?.trim()) missing.push("ville");
  if (!place.pays?.trim()) missing.push("pays");
  return missing;
}

// Adresse "suffisante" pour Google : adresse + code_postal + ville
function isAddressComplete(place) {
  return (
    place.adresse?.trim() &&
    place.code_postal?.trim() &&
    place.ville?.trim()
  );
}

async function geocodeWithGoogle(address) {
  const apiKey =
    process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
    process.env.GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return {
      ok: false,
      status: "NO_API_KEY",
      error_message: "Clé Google Maps manquante dans les variables d'environnement.",
    };
  }

  try {
    const url = `${GOOGLE_GEOCODING_BASE}?address=${encodeURIComponent(address)}&key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(url);
    const json = await res.json();

    if (!json || typeof json.status !== "string") {
      return {
        ok: false,
        status: "INVALID_RESPONSE",
        error_message: "Réponse JSON invalide de Google.",
        raw: json,
      };
    }

    if (json.status !== "OK" || !json.results || !json.results.length) {
      return {
        ok: false,
        status: json.status,
        error_message: json.error_message || "Aucun résultat ou statut non OK.",
        raw: json,
      };
    }

    const first = json.results[0];
    const loc = first?.geometry?.location;
    const locationType = first?.geometry?.location_type;

    if (!loc || typeof loc.lat !== "number" || typeof loc.lng !== "number") {
      return {
        ok: false,
        status: "MISSING_LOCATION",
        error_message: "Coordonnées manquantes dans la réponse Google.",
        raw: json,
      };
    }

    // Rejeter les résultats trop imprécis (ville, région, etc.)
    const preciseTypes = ["ROOFTOP", "RANGE_INTERPOLATED"];
    if (!preciseTypes.includes(locationType)) {
      return {
        ok: false,
        status: "IMPRECISE_LOCATION",
        error_message: `location_type=${locationType} trop imprécis`,
        raw: json,
      };
    }

    return {
      ok: true,
      lat: loc.lat,
      lng: loc.lng,
      formattedAddress: first.formatted_address ?? null,
      raw: json,
    };
  } catch (e) {
    return {
      ok: false,
      status: "NETWORK_ERROR",
      error_message: e?.message || String(e),
    };
  }
}

function hasLatLng(data) {
  const lat = data?.latitude;
  const lng = data?.longitude;
  return typeof lat === "number" && typeof lng === "number";
}

function escapeCsvField(value) {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

async function processCollection(collectionName, kindLabel, forceRecalc) {
  const snap = await db.collection(collectionName).get();

  let total = 0;
  let alreadyGeocoded = 0;
  let emptyAddress = 0;
  let skippedIncomplete = 0;
  let updated = 0;
  let failed = 0;

  const successRows = [];
  const errorRows = [];

  for (const d of snap.docs) {
    const data = d.data();
    total++;
    try {
      if (!forceRecalc && hasLatLng(data)) {
        alreadyGeocoded++;
        continue;
      }

      // Si on force le recalcul, on supprime les anciennes coordonnées
      if (forceRecalc && hasLatLng(data)) {
        await d.ref.update({
          latitude: null,
          longitude: null,
          geocodedAddress: null,
          geocodedAt: null,
        });
      }

      // Lecture des champs avec les deux conventions possibles :
      // - restaurants : adresse, code_postal, ville
      // - mosquées : address, postcode, city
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

      const pays = data?.pays ?? data?.country ?? "France";

      const place = {
        id: d.id,
        nom: data?.nom || data?.name || kindLabel,
        ville,
        code_postal,
        adresse,
        pays,
      };

      const address = buildAddress(place);
      const missing = missingFields(place);

      if (!address.trim()) {
        emptyAddress++;
        errorRows.push({
          collection: collectionName,
          id: place.id,
          nom: place.nom,
          adresse: place.adresse ?? "",
          code_postal: place.code_postal ?? "",
          ville: place.ville ?? "",
          pays: place.pays,
          status: "EMPTY_ADDRESS",
          error_message: "Adresse vide",
        });
        console.log(`- ${d.id}: adresse vide, ignoré`);
        continue;
      }

      // Si l'adresse est incomplète (manque adresse/code_postal/ville), on ne fait PAS d'appel Google
      if (!isAddressComplete(place)) {
        skippedIncomplete++;
        errorRows.push({
          collection: collectionName,
          id: place.id,
          nom: place.nom,
          adresse: place.adresse ?? "",
          code_postal: place.code_postal ?? "",
          ville: place.ville ?? "",
          pays: place.pays,
          status: "INCOMPLETE_ADDRESS",
          error_message: `Champs manquants: ${missing.join(", ")}`,
        });

        console.log(`- ${d.id}: adresse incomplète, pas d'appel Google`);
        continue;
      }

      const result = await geocodeWithGoogle(address);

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
          status: result.status,
          error_message: result.error_message ?? "",
        });

        console.log(`- ${d.id}: échec geocoding -> ${result.status} | ${result.error_message || ""}`);
        continue;
      }

      await d.ref.update({
        latitude: result.lat,
        longitude: result.lng,
        geocodedAddress: result.formattedAddress ?? address,
        geocodedAt: new Date(),
      });

      updated++;
      successRows.push({
        collection: collectionName,
        id: place.id,
        nom: place.nom,
        adresse: place.adresse ?? "",
        code_postal: place.code_postal ?? "",
        ville: place.ville ?? "",
        pays: place.pays,
        status: "OK",
        latitude: result.lat,
        longitude: result.lng,
        formattedAddress: result.formattedAddress ?? address,
      });

      console.log(`- ${d.id}: OK -> ${result.lat}, ${result.lng}`);
      await sleep(200);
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
      console.error(`- ${d.id}: erreur`, e?.message || e);
    }
  }

  return {
    total,
    alreadyGeocoded,
    emptyAddress,
    skippedIncomplete,
    updated,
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
  const forceRecalc = FORCE_RECALC;

  const mosques = await processCollection("mosquees", "Mosquée", forceRecalc);
  const restaurants = await processCollection("restaurants", "Restaurant", forceRecalc);

  const allSuccess = [...mosques.successRows, ...restaurants.successRows];
  const allErrors = [...mosques.errorRows, ...restaurants.errorRows];

  writeCsv(successCsvPath, allSuccess, [
    "latitude",
    "longitude",
    "formattedAddress",
  ]);
  writeCsv(errorsCsvPath, allErrors);

  console.log(`\nFichier succès généré: ${successCsvPath}`);
  console.log(`Fichier erreurs généré: ${errorsCsvPath}`);
  console.log("===== RÉSUMÉ =====");
  console.log(
    `Mosquées: total=${mosques.total}, déjà géocodées=${mosques.alreadyGeocoded}, adresse vide=${mosques.emptyAddress}, incomplètes(sans appel Google)=${mosques.skippedIncomplete}, mises à jour=${mosques.updated}, échecs=${mosques.failed}`
  );
  console.log(
    `Restaurants: total=${restaurants.total}, déjà géocodés=${restaurants.alreadyGeocoded}, adresse vide=${restaurants.emptyAddress}, incomplètes(sans appel Google)=${restaurants.skippedIncomplete}, mises à jour=${restaurants.updated}, échecs=${restaurants.failed}`
  );
  console.log("Terminé.");
}

main().catch((err) => {
  console.error("Erreur fatale:", err);
  process.exit(1);
});