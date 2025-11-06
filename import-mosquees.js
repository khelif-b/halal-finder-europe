const admin = require("firebase-admin");
const fs = require("fs");

const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();
// Lecture du fichier JSON contenant la liste des mosquées
const mosqueesData = JSON.parse(fs.readFileSync("./mosquees.json", "utf8"));

async function importMosquees() {
  let batch = db.batch();
  let count = 0;

  // Attention : si mosqueesData est un tableau, il faut faire for..of avec index ou générer l'id
  // Si c'est un objet avec des ids en clé (comme dans ton code), garde Object.entries
  for (const [id, data] of Object.entries(mosqueesData)) {
    // Convertir string "oui"/"non" en booléen true/false
    if (typeof data.salleprierefemme === "string") {
      data.salleprierefemme = data.salleprierefemme.toLowerCase() === "oui";
    }

    // Le doc id doit être une chaîne, sinon génère une
    const docId = typeof id === "string" ? id : db.collection("mosquees").doc().id;

    const ref = db.collection("mosquees").doc(docId);
    batch.set(ref, data);
    count++;

    // Commit par paquets de 500 documents
    if (count % 500 === 0) {
      await batch.commit();
      console.log(`${count} documents importés...`);
      batch = db.batch();
    }
  }

  // Commit les documents restants
  await batch.commit();
  console.log(`Import terminé. Total documents importés: ${count}`);
}

importMosquees().catch((error) => {
  console.error("Erreur d'import :", error);
});
