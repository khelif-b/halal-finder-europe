// geocode-firestore.ts
import path from "path";
import { fileURLToPath } from "url";
import { readFileSync } from "fs";
import dotenv from "dotenv";
import fetch from "node-fetch";
import {
  initializeApp,
  cert,
  ServiceAccount,
} from "firebase-admin/app";
import {
  getFirestore,
} from "firebase-admin/firestore";

// 0) Équivalent de __dirname en ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 1) Charger le .env situé à la racine du projet (C:\Autoentrepreneur\halal_finder-eu\.env)
// On part de dist/, on remonte à C:\Autoentrepreneur\halal_finder-eu\
const projectRootEnvPath = path.resolve(__dirname, "..", "..", ".env");
dotenv.config({ path: projectRootEnvPath });

// 2) Types pour la réponse de l'API Google Geocoding
type GoogleLocation = {
  lat: number;
  lng: number;
};

type GoogleGeometry = {
  location: GoogleLocation;
};

type GoogleGeocodingResult = {
  formatted_address?: string;
  geometry?: GoogleGeometry;
};

type GoogleGeocodingResponse = {
  status: string;
  error_message?: string;
  results: GoogleGeocodingResult[];
};

// 3) Compte de service Firebase
// Le fichier JSON est dans C:\Autoentrepreneur\halal_finder-eu\scripts\service-account.json
// Quand le script compilé tourne depuis dist/, __dirname = ...\scripts\dist
// On remonte d'un dossier vers ...\scripts et on lit service-account.json
const serviceAccountPath = path.resolve(__dirname, "..", "service-account.json");
const serviceAccountRaw = readFileSync(serviceAccountPath, "utf-8");
const serviceAccount = JSON.parse(serviceAccountRaw) as ServiceAccount;

initializeApp({
  credential: cert(serviceAccount),
});

const db = getFirestore();

// 4) Clé Google Maps depuis .env (racine)
const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
if (!GOOGLE_API_KEY) {
  console.error(
    "EXPO_PUBLIC_GOOGLE_MAPS_API_KEY manquante dans .env (C:\\Autoentrepreneur\\halal_finder-eu\\.env)."
  );
  process.exit(1);
}

type PlaceKind = "mosquee" | "restaurant";

type MissingPlace = {
  id: string;
  kind: PlaceKind;
  nom: string;
  ville?: string | null;
  code_postal?: string | null;
  adresse?: string | null;
  pays?: string | null;
};

type GeocodeResult = {
  lat: number;
  lng: number;
  formattedAddress?: string | null;
};

const GOOGLE_GEOCODING_BASE =
  "https://maps.googleapis.com/maps/api/geocode/json";

function buildAddress(place: MissingPlace): string {
  const parts = [
    place.adresse?.trim(),
    place.code_postal?.trim(),
    place.ville?.trim(),
    place.pays?.trim() || "France",
  ].filter(Boolean);
  return parts.join(", ");
}

async function geocodeWithGoogle(address: string): Promise<GeocodeResult | null> {
  try {
    const url = `${GOOGLE_GEOCODING_BASE}?address=${encodeURIComponent(
      address
    )}&key=${encodeURIComponent(GOOGLE_API_KEY!)}`;

    const res = await fetch(url);
    const json = (await res.json()) as GoogleGeocodingResponse;

    if (!json || typeof json.status !== "string") {
      console.log("Réponse geocoding invalide:", json);
      return null;
    }

    if (json.status !== "OK" || !json.results || json.results.length === 0) {
      console.log(
        "Geocoding non OK:",
        json.status,
        json.error_message
      );
      return null;
    }

    const first = json.results[0];
    const loc = first?.geometry?.location;
    if (!loc || typeof loc.lat !== "number" || typeof loc.lng !== "number") {
      console.log("Location manquante dans geocoding:", first);
      return null;
    }

    return {
      lat: loc.lat,
      lng: loc.lng,
      formattedAddress: first.formatted_address ?? null,
    };
  } catch (e) {
    console.error("Erreur réseau/JSON geocoding:", e);
    return null;
  }
}

async function loadMissingPlaces(): Promise<MissingPlace[]> {
  const mosqSnap = await db.collection("mosquees").get();
  const restSnap = await db.collection("restaurants").get();

  const places: MissingPlace[] = [];

  mosqSnap.forEach((d) => {
    const data = d.data() as any;
    const lat = data?.latitude;
    const lng = data?.longitude;

    if (typeof lat === "number" && typeof lng === "number") {
      // déjà géocodé
      return;
    }

    places.push({
      id: d.id,
      kind: "mosquee",
      nom: data?.nom || data?.name || "Mosquée",
      ville: data?.ville ?? null,
      code_postal: data?.code_postal ?? null,
      adresse: data?.adresse ?? null,
      pays: data?.pays ?? "France",
    });
  });

  restSnap.forEach((d) => {
    const data = d.data() as any;
    const lat = data?.latitude;
    const lng = data?.longitude;

    if (typeof lat === "number" && typeof lng === "number") {
      return;
    }

    places.push({
      id: d.id,
      kind: "restaurant",
      nom: data?.nom || data?.name || "Restaurant",
      ville: data?.ville ?? null,
      code_postal: data?.code_postal ?? null,
      adresse: data?.adresse ?? null,
      pays: data?.pays ?? "France",
    });
  });

  return places;
}

async function main() {
  console.log("Chargement des lieux sans coordonnées...");
  const places = await loadMissingPlaces();
  console.log(`Lieux à géocoder: ${places.length}`);

  let updatedMosques = 0;
  let updatedRestaurants = 0;
  let failed = 0;

  for (const place of places) {
    try {
      const address = buildAddress(place);
      if (!address.trim()) {
        console.log(`Adresse vide pour ${place.kind} ${place.id}`);
        failed++;
        continue;
      }

      console.log(`Geocoding (${place.kind}) ${place.id}: ${address}`);
      const result = await geocodeWithGoogle(address);
      if (!result) {
        console.log(`Échec geocoding pour ${place.id}`);
        failed++;
        continue;
      }

      const ref = db
        .collection(place.kind === "mosquee" ? "mosquees" : "restaurants")
        .doc(place.id);

      await ref.update({
        latitude: result.lat,
        longitude: result.lng,
        geocodedAddress: result.formattedAddress ?? address,
        geocodedAt: new Date(),
      });

      if (place.kind === "mosquee") updatedMosques++;
      else updatedRestaurants++;

      // Petite pause pour ne pas spammer l'API
      await new Promise((r) => setTimeout(r, 200));
    } catch (e) {
      console.error("Erreur geocoding place:", place.id, e);
      failed++;
    }
  }

  console.log("=== Résumé ===");
  console.log(`Mosquées mises à jour: ${updatedMosques}`);
  console.log(`Restaurants mis à jour: ${updatedRestaurants}`);
  console.log(`Échecs: ${failed}`);

  process.exit(0);
}

main().catch((e) => {
  console.error("Erreur globale:", e);
  process.exit(1);
});