// scripts/count-restaurants.cjs
// Script Node pour compter les restaurants dont le nom contient un terme donné (insensible à la casse)
// en utilisant le champ "name" OU "nom"

const { collection, getDocs } = require("firebase/firestore");
const { db } = require("./firebase-admin-config.cjs");

// Nom de la collection Firestore
const COLLECTION_NAME = "restaurants"; // adapte si besoin

async function countRestaurantsBySubstring(searchTerm) {
  if (!searchTerm) {
    console.error(
      'Merci de préciser un nom à rechercher, par ex :\n  node scripts/count-restaurants.cjs "Chamas"'
    );
    process.exit(1);
  }

  const normalizedSearch = searchTerm.toLowerCase().trim();

  try {
    const colRef = collection(db, COLLECTION_NAME);
    const snapshot = await getDocs(colRef);

    let count = 0;

    snapshot.forEach((docSnap) => {
      const data = docSnap.data();

      // On accepte soit data.name soit data.nom
      const rawName = data.name ?? data.nom ?? "";
      const restaurantName = rawName.toString();

      if (restaurantName.toLowerCase().includes(normalizedSearch)) {
        count++;
      }
    });

    console.log(`Nom recherché : "${searchTerm}"`);
    console.log(
      `Nombre de restaurants trouvés (champ "name" ou "nom" dans "${COLLECTION_NAME}") : ${count}`
    );
  } catch (err) {
    console.error("Erreur Firestore :", err);
    process.exit(1);
  }
}

const term = process.argv[2];
countRestaurantsBySubstring(term);