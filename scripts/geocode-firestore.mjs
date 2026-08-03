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
const missingTxtPath = path.join(outputDir, "missing-addresses.txt");
const errorsTxtPath = path.join(outputDir, "geocode-errors.txt");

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

const GOOGLE_GEOCODING_BASE =
  "https://maps.googleapis.com/maps/api/geocode/json";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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

async function geocodeWithGoogle(address) {
  const apiKey =
    process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
    process.env.GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return {
      ok: false,
      status: "NO_API_KEY",
      error_message:
        "Clé Google Maps manquante dans les variables d'environnement.",
    };
  }

  try {
    const url = `${GOOGLE_GEOCODING_BASE}?address=${encodeURIComponent(
      address
    )}&key=${encodeURIComponent(apiKey)}`;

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
    if (!loc || typeof loc.lat !== "number" || typeof loc.lng !== "number") {
      return {
        ok: false,
        status: "MISSING_LOCATION",
        error_message: "Coordonnées manquantes dans la réponse Google.",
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

async function processCollection(collectionName, kindLabel) {
  const snap = await db.collection(collectionName).get();

  let total = 0;
  let alreadyGeocoded = 0;
  let emptyAddress = 0;
  let updated = 0;
  let failed = 0;
  const missingAddressLines = [];
  const errorLines = [];

  for (const d of snap.docs) {
    total++;
    try {
      const data = d.data();

      if (hasLatLng(data)) {
        alreadyGeocoded++;
        continue;
      }

      const place = {
        id: d.id,
        nom: data?.nom || data?.name || kindLabel,
        ville: data?.ville ?? null,
        code_postal: data?.code_postal ?? null,
        adresse: data?.adresse ?? null,
        pays: data?.pays ?? "France",
        latitude: data?.latitude ?? null,
        longitude: data?.longitude ?? null,
      };

      const address = buildAddress(place);
      const missing = missingFields(place);

      if (!address.trim()) {
        emptyAddress++;
        missingAddressLines.push(
          `[${kindLabel}] ${place.nom} | ID=${place.id} | adresse vide | champs manquants: ${missing.join(", ")}`
        );
        console.log(`- ${d.id}: adresse vide, ignoré`);
        continue;
      }

      if (missing.length > 0) {
        missingAddressLines.push(
          `[${kindLabel}] ${place.nom} | ID=${place.id} | adresse="${address}" | champs manquants: ${missing.join(", ")}`
        );
      }

      const result = await geocodeWithGoogle(address);

      if (!result.ok) {
        failed++;
        errorLines.push(
          `[${kindLabel}] ${place.nom} | ID=${place.id} | adresse="${address}" | status=${result.status} | error=${result.error_message || "unknown"}`
        );
        console.log(
          `- ${d.id}: échec geocoding -> ${result.status} | ${result.error_message || ""}`
        );
        continue;
      }

      await d.ref.update({
        latitude: result.lat,
        longitude: result.lng,
        geocodedAddress: result.formattedAddress ?? address,
        geocodedAt: new Date(),
      });

      updated++;
      console.log(`- ${d.id}: OK -> ${result.lat}, ${result.lng}`);
      await sleep(200);
    } catch (e) {
      failed++;
      errorLines.push(
        `[${kindLabel}] ${d.id} | erreur runtime: ${e?.message || String(e)}`
      );
      console.error(`- ${d.id}: erreur`, e?.message || e);
    }
  }

  return {
    total,
    alreadyGeocoded,
    emptyAddress,
    updated,
    failed,
    missingAddressLines,
    errorLines,
  };
}

async function main() {
  const mosques = await processCollection("mosquees", "Mosquée");
  const restaurants = await processCollection("restaurants", "Restaurant");

  const missingTxt = [
    "=== LIEUX AVEC ADRESSE INCOMPLETE ===",
    "",
    "MOSQUÉES",
    ...(mosques.missingAddressLines.length
      ? mosques.missingAddressLines
      : ["Aucune mosquée avec adresse incomplète."]),
    "",
    "RESTAURANTS",
    ...(restaurants.missingAddressLines.length
      ? restaurants.missingAddressLines
      : ["Aucun restaurant avec adresse incomplète."]),
    "",
    "=== RÉSUMÉ ===",
    `Mosquées: total=${mosques.total}, déjà géocodées=${mosques.alreadyGeocoded}, adresse vide=${mosques.emptyAddress}, mises à jour=${mosques.updated}, échecs=${mosques.failed}`,
    `Restaurants: total=${restaurants.total}, déjà géocodés=${restaurants.alreadyGeocoded}, adresse vide=${restaurants.emptyAddress}, mises à jour=${restaurants.updated}, échecs=${restaurants.failed}`,
    "",
  ].join("\n");

  const errorsTxt = [
    "=== ERREURS DE GEOCODAGE ===",
    "",
    "MOSQUÉES",
    ...(mosques.errorLines.length ? mosques.errorLines : ["Aucune erreur."]),
    "",
    "RESTAURANTS",
    ...(restaurants.errorLines.length ? restaurants.errorLines : ["Aucune erreur."]),
    "",
  ].join("\n");

  fs.writeFileSync(missingTxtPath, missingTxt, "utf8");
  fs.writeFileSync(errorsTxtPath, errorsTxt, "utf8");

  console.log(`\nFichier TXT généré: ${missingTxtPath}`);
  console.log(`Fichier erreurs généré: ${errorsTxtPath}`);
  console.log("===== RÉSUMÉ =====");
  console.log(
    `Mosquées: total=${mosques.total}, déjà géocodées=${mosques.alreadyGeocoded}, adresse vide=${mosques.emptyAddress}, mises à jour=${mosques.updated}, échecs=${mosques.failed}`
  );
  console.log(
    `Restaurants: total=${restaurants.total}, déjà géocodés=${restaurants.alreadyGeocoded}, adresse vide=${restaurants.emptyAddress}, mises à jour=${restaurants.updated}, échecs=${restaurants.failed}`
  );
  console.log("Terminé.");
}

main().catch((err) => {
  console.error("Erreur fatale:", err);
  process.exit(1);
});