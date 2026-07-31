// scripts/seed-shia-quotidiennes-duas.ts

import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

// Nécessite TS >= 5.3 + "module": "NodeNext" + "resolveJsonModule": true
import serviceAccount from "../serviceAccountKey.json" with { type: "json" };

const app = initializeApp({
  // firebase-admin accepte l'objet brut du JSON
  credential: cert(serviceAccount as any),
});

const db = getFirestore(app);

type ShiaQuotidienneDua = {
  id: string;                 // slug unique du document
  title_fr: string;
  title_ar: string;
  arabic: string;
  transliteration_fr: string;
  translation_fr: string;
  source_fr?: string;
  order: number;
  tags?: string[];
};

const COLLECTION_NAME = "shia_quotidiennes_duas";

// À adapter avec tes vraies données
const DUAS: ShiaQuotidienneDua[] = [
  {
    id: "dua-sabah",
    title_fr: "Dou‘â du matin",
    title_ar: "دعاء الصباح",
    arabic: "…",
    transliteration_fr: "…",
    translation_fr: "…",
    source_fr: "Mafâtîh al-Jinân",
    order: 1,
    tags: ["matin"],
  },
  {
    id: "dua-masa",
    title_fr: "Dou‘â du soir",
    title_ar: "دعاء المساء",
    arabic: "…",
    transliteration_fr: "…",
    translation_fr: "…",
    source_fr: "Mafâtîh al-Jinân",
    order: 2,
    tags: ["soir"],
  },
  // Ajoute ici toutes les autres duas…
];

async function seed() {
  console.log(`Seeding collection "${COLLECTION_NAME}"…`);

  const batch = db.batch();
  const colRef = db.collection(COLLECTION_NAME);

  for (const dua of DUAS) {
    const docRef = colRef.doc(dua.id);
    batch.set(docRef, dua, { merge: true });
  }

  await batch.commit();

  console.log(
    `Terminé : ${DUAS.length} documents écrits dans "${COLLECTION_NAME}".`
  );
  process.exit(0);
}

seed().catch((err) => {
  console.error("Erreur pendant le seed :", err);
  process.exit(1);
});
