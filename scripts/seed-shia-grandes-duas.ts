// scripts/seed-shia-grandes-duas.ts
import 'dotenv/config';
import admin from 'firebase-admin';
import path from 'path';
import { fileURLToPath } from 'url';
import shiaGrandesDuas from '../data/shiaGrandesDuasData.js';

// ESM: recréer __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const serviceAccountPath = path.resolve(__dirname, '../serviceAccountKey.json');

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccountPath),
  });
}

const db = admin.firestore();

async function seed() {
  const batch = db.batch();
  const collectionRef = db.collection('shia_grandes_duas');

  (shiaGrandesDuas as any[]).forEach((dua) => {
    const docRef = collectionRef.doc(dua.id || undefined);
    batch.set(docRef, dua);
  });

  await batch.commit();
  console.log('Seed shia_grandes_duas terminé');
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
