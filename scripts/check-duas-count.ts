// scripts/check-duas-count.ts
import 'dotenv/config';
import admin from 'firebase-admin';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serviceAccountPath = path.resolve(__dirname, '../serviceAccountKey.json');

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccountPath),
  });
}

const db = admin.firestore();

async function run() {
  const grandesSnap = await db.collection('shia_grandes_duas').get();
  const quotidiennesSnap = await db.collection('shia_quotidiennes_duas').get();

  console.log('grandes:', grandesSnap.size);
  console.log('quotidiennes:', quotidiennesSnap.size);
}

run().then(() => process.exit(0));
