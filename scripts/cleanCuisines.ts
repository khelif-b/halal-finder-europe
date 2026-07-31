// scripts/cleanCuisines.ts
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import serviceAccountJson from "../serviceAccountKey.json" with { type: "json" };

// Initialisation Firebase Admin
const app = initializeApp({
  // @ts-expect-error: le JSON correspond au format attendu par cert()
  credential: cert(serviceAccountJson),
});

const db = getFirestore(app);

// 1ère chaîne (celle qu'on a déjà nettoyée une première fois)
const FULL_CUISINE_STRING_1 =
  "Africaine;Algérienne;Chicken;Chinoise;Creperie;Fast-food;Française;Indienne;Italienne;Japonaise;Kebab Frites;Libanaise;Marocaine;Mauricienne;Mexicaine;Pizzeria;Salon de thé;Tacos;Spécialités variées;Thaïlandaise;Tunisienne;Africaine;Algérienne;Chicken;Chinoise;Creperie;Fast-food;Française;Indienne;Italienne;Japonaise;Kebab Frites;Libanaise;Marocaine;Mauricienne;Mexicaine;Pizzeria;Salon de thé;Tacos;Spécialités variées;Thaïlandaise;Tunisienne;Fast-food";

// 2ème chaîne (celle que tu vois encore avec Pizzeria à la fin)
const FULL_CUISINE_STRING_2 =
  'cuisine"Africaine;Algérienne;Chicken;Chinoise;Creperie;Fast-food;Française;Indienne;Italienne;Japonaise;Kebab Frites;Libanaise;Marocaine;Mauricienne;Mexicaine;Pizzeria;Salon de thé;Tacos;Spécialités variées;Thaïlandaise;Tunisienne;Africaine;Algérienne;Chicken;Chinoise;Creperie;Fast-food;Française;Indienne;Italienne;Japonaise;Kebab Frites;Libanaise;Marocaine;Mauricienne;Mexicaine;Pizzeria;Salon de thé;Tacos;Spécialités variées;Thaïlandaise;Tunisienne;Pizzeria"';

async function cleanCuisines() {
  const collectionName = "restaurants"; // adapte si besoin

  console.log(`Nettoyage du champ "cuisine" dans la collection "${collectionName}"...`);

  const snap = await db.collection(collectionName).get();
  console.log(`Documents trouvés: ${snap.size}`);

  const batchSize = 400;
  let batch = db.batch();
  let countInBatch = 0;
  let totalUpdated = 0;

  snap.forEach((doc) => {
    const data = doc.data();
    const cuisine = data.cuisine as string | undefined;

    if (!cuisine) return;

    if (cuisine === FULL_CUISINE_STRING_1 || cuisine === FULL_CUISINE_STRING_2) {
      batch.update(doc.ref, { cuisine: "" });
      countInBatch++;
      totalUpdated++;

      if (countInBatch >= batchSize) {
        batch.commit();
        batch = db.batch();
        countInBatch = 0;
      }
    }
  });

  if (countInBatch > 0) {
    await batch.commit();
  }

  console.log(`Cuisines nettoyées sur ${totalUpdated} documents.`);
}

cleanCuisines()
  .then(() => {
    console.log("Script terminé.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Erreur pendant le nettoyage:", err);
    process.exit(1);
  });
