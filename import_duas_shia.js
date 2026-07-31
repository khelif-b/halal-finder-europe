// import_duas_shia.js
const admin = require("firebase-admin");
const path = require("path");
const fs = require("fs");

// 1) Charger la clé de service Firebase Admin
// Télécharge le JSON de compte de service depuis la console Firebase
// et mets-le à la racine du projet sous le nom serviceAccountKey.json
const serviceAccount = require("./serviceAccountKey.json");

// 2) Initialiser l'app Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

// 3) Charger le fichier JSON avec les duas chiites
const dataPath = path.join(__dirname, "duas_shia.json");
const raw = fs.readFileSync(dataPath, "utf8");
const duas = JSON.parse(raw); // tableau de 13 objets

async function importDuas() {
  console.log(`Import de ${duas.length} duas dans la collection "duas"...`);

  const batch = db.batch();
  const collectionRef = db.collection("duas");

  duas.forEach((dua, index) => {
    // Option 1 : laisser Firestore générer un ID aléatoire
    // const docRef = collectionRef.doc();

    // Option 2 : ID lisible basé sur order
    const docId = `shia-going_to_mosque_${dua.order}`;
    const docRef = collectionRef.doc(docId);

    batch.set(docRef, dua);
  });

  try {
    await batch.commit();
    console.log("Import terminé avec succès.");
  } catch (err) {
    console.error("Erreur lors de l'import :", err);
  } finally {
    process.exit(0);
  }
}

importDuas();
