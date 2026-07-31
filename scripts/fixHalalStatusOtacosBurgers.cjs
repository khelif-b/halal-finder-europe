// scripts/fixHalalStatusOtacosBurgers.cjs

const admin = require("firebase-admin");
const path = require("path");
const fs = require("fs");

// Chemin vers le service account JSON à la racine du projet
const serviceAccountPath = path.resolve(__dirname, "../serviceAccountKey.json");
const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

async function fixHalalStatusOtacosBurgers() {
  console.log("🔎 Récupération de tous les documents de 'restaurants'...");

  const snap = await db.collection("restaurants").get();
  console.log(`Total documents trouvés : ${snap.size}`);

  const batch = db.batch();
  let count = 0;

  snap.docs.forEach((doc) => {
    const data = doc.data();
    const nomRaw = data.nom || "";
    const nom = String(nomRaw).toLowerCase().trim();

    const isOtacos = nom.startsWith("o'tacos");
    const isBurgers = nom.startsWith("burger's");

    if (isOtacos || isBurgers) {
      batch.update(doc.ref, {
        halal_status: "oui",
      });
      count++;
      console.log(`→ ${doc.id} | ${data.nom} | halal_status="oui"`);
    }
  });

  if (count === 0) {
    console.log("Aucun O'Tacos ou Burger's détecté parmi les documents.");
    return;
  }

  await batch.commit();

  console.log(`\n✅ Mise à jour halal_status="oui" sur ${count} documents.`);
}

fixHalalStatusOtacosBurgers().catch((e) => {
  console.error("Erreur dans le script:", e);
  process.exit(1);
});