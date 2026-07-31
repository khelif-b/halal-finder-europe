// scripts/deleteRestaurants.cjs
// Script Node pour supprimer tous les restaurants de Firestore

const { initializeApp } = require("firebase/app");
const {
  getFirestore,
  collection,
  getDocs,
  writeBatch,
} = require("firebase/firestore");

// Configuration Firebase (même que dans ton firebaseConfig.ts)
const firebaseConfig = {
  apiKey: "AIzaSyCyF-9ZEh1HvZiMPdgvA0f1gNJdndFZahE",
  authDomain: "finder-halal-europe.firebaseapp.com",
  projectId: "finder-halal-europe",
  storageBucket: "halalfinder",
  messagingSenderId: "1043193191537",
  appId: "1:1043193191537:web:59768599d04cdd7c5c4fd0",
};

async function main() {
  console.log("Initialisation Firebase...");
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);

  console.log("Lecture de la collection 'restaurants'...");
  const snap = await getDocs(collection(db, "restaurants"));

  if (snap.empty) {
    console.log("Aucun restaurant à supprimer.");
    return;
  }

  console.log(`Suppression de ${snap.size} restaurants...`);
  const batch = writeBatch(db);
  snap.docs.forEach((docSnap) => {
    batch.delete(docSnap.ref);
  });

  await batch.commit();
  console.log("Suppression terminée.");
}

main()
  .then(() => {
    console.log("OK.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Erreur:", err);
    process.exit(1);
  });
