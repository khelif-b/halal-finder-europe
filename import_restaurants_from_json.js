// import_restaurants_from_json.js
// Importe les restaurants depuis restaurants-france.json dans Firestore
// en excluant certains champs et en convertissant "FR" -> "France".

const fs = require("fs");
const path = require("path");
const { initializeApp, applicationDefault } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

initializeApp({
  credential: applicationDefault(),
  projectId: "finder-halal-europe", // adapte si besoin
});

const db = getFirestore();
const JSON_PATH = path.join(__dirname, "restaurants-france.json");

// transforme un item JSON en document Firestore
function mapJsonToRestaurantDoc(item) {
  if (!item || typeof item !== "object") return null;

  const countryRaw = item.country || item.countryCode || item.pays;
  const pays =
    countryRaw === "FR" || countryRaw === "fr" ? "France" : countryRaw || "";

  return {
    // Nom
    nom: item.name || "",

    // Adresse & localisation
    adresse: item.address || "",
    ville: item.city || "",
    codepostal: item.postalCode || "",
    pays,

    // Champs supplémentaires si présents (slug / region / tags / phone, etc.)
    slug: item.slug || null,
    region: item.region || null,
    tel: item.phone || item.tel || null,
    tags: Array.isArray(item.tags) ? item.tags : null,

    // Ne PAS inclure: url, priceRange, rating, ratingCount, latitude, longitude
    // Tu peux ajouter d'autres champs si tu en as besoin
    source: "restaurants-france.json",
    createdAt: new Date(),
  };
}

async function importRestaurants() {
  console.log("Lecture du fichier JSON :", JSON_PATH);
  const raw = fs.readFileSync(JSON_PATH, "utf8");
  const data = JSON.parse(raw);

  if (!Array.isArray(data)) {
    throw new Error("Le JSON racine doit être un tableau.");
  }

  let count = 0;

  for (const item of data) {
    const docData = mapJsonToRestaurantDoc(item);
    if (!docData) continue;
    if (!docData.nom) continue; // ignorer si pas de nom

    // Si ton JSON contient déjà un id unique, tu peux l’utiliser
    // sinon on laisse Firestore générer un id aléatoire
    const id = item.id;
    const colRef = db.collection("restaurants");

    const docRef = id ? colRef.doc(String(id)) : colRef.doc();

    await docRef.set(docData, { merge: true });
    count++;
    if (count % 100 === 0) {
      console.log(`${count} restaurants importés...`);
    }
  }

  console.log(`Terminé. ${count} restaurants importés.`);
}

importRestaurants()
  .then(() => {
    console.log("Script terminé sans erreur.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Erreur dans import_restaurants_from_json.js :", err);
    process.exit(1);
  });
