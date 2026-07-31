// scripts/Fort-otacosBurgersChamas.cjs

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

async function setFortForOtacosAndBurgers() {
  console.log("🔎 Récupération de tous les documents de 'restaurants'...");

  const snap = await db.collection("restaurants").get();
  console.log(`Total documents trouvés : ${snap.size}`);

  const batch = db.batch();

  let totalTraites = 0;
  let totalModifies = 0;
  let modifOtacos = 0;
  let modifBurgers = 0;
  let modifChamas = 0;
  let modifPepeChicken = 0;
  let modifGLaDalle = 0;

  snap.docs.forEach((docSnap) => {
    totalTraites++;

    const data = docSnap.data();
    const nomRaw = data.nom || "";
    const nom = String(nomRaw).toLowerCase().trim();

    const isOtacos = nom.startsWith("o'tacos");
    const isBurgers = nom.startsWith("burger's");
    const isChamas = nom.startsWith("chamas");
    const isPepeChicken = nom.startsWith("pepe chicken");
    // G la dalle : on cherche la sous-chaîne en minuscule, donc insensible à la casse,
    // et includes accepte tout texte avant/après.
    const isGLaDalle = nom.includes("g la dalle");

    if (isOtacos || isBurgers || isChamas || isPepeChicken || isGLaDalle) {
      batch.update(docSnap.ref, {
        halal_confiance: "fort",
        diet_halal: "oui",
        halal: true,
        halal_status: "oui",
      });

      totalModifies++;

      if (isOtacos) modifOtacos++;
      if (isBurgers) modifBurgers++;
      if (isChamas) modifChamas++;
      if (isPepeChicken) modifPepeChicken++;
      if (isGLaDalle) modifGLaDalle++;

      console.log(
        `→ ${docSnap.id} | ${data.nom} | halal_confiance="fort", diet_halal="oui", halal=true, halal_status="oui"`
      );
    }
  });

  if (totalModifies === 0) {
    console.log(
      "Aucun O'Tacos, Burger's, Chamas*, Pepe Chicken* ou G La Dalle* détecté parmi les documents."
    );
    console.log(`Restaurants traités (total): ${totalTraites}`);
    return;
  }

  await batch.commit();

  console.log("\n✅ Mise à jour terminée.");
  console.log(`Restaurants traités (total): ${totalTraites}`);
  console.log(`Restaurants modifiés (total): ${totalModifies}`);
  console.log(`  - O'Tacos*: ${modifOtacos}`);
  console.log(`  - Burger's*: ${modifBurgers}`);
  console.log(`  - Chamas*: ${modifChamas}`);
  console.log(`  - Pepe Chicken*: ${modifPepeChicken}`);
  console.log(`  - G La Dalle*: ${modifGLaDalle}`);
}

setFortForOtacosAndBurgers().catch((e) => {
  console.error("Erreur dans le script:", e);
  process.exit(1);
});