import { db } from "../firebaseConfig.js"; // Import avec extension .js obligatoire
import { collection, getDocs } from "firebase/firestore";

async function testFirestoreRead() {
  try {
    const colRef = collection(db, "avis");
    const querySnapshot = await getDocs(colRef);

    if (querySnapshot.empty) {
      console.log("Collection 'avis' vide ou aucun document accessible.");
    } else {
      console.log("Documents dans 'avis' :");
      querySnapshot.forEach(doc => {
        console.log(`- ${doc.id}:`, doc.data());
      });
    }
  } catch (e) {
    console.error("Erreur lors de la lecture Firestore :", e);
  }
}

testFirestoreRead();
