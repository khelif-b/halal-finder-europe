// rollback_countries_to_france.js
// Remet "pays" à "France" pour les restaurants dont le code postal ressemble clairement à un CP français,
// même si "pays" a été changé par erreur en "Allemagne", "Belgique", etc.

const { initializeApp, applicationDefault } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

initializeApp({
  credential: applicationDefault(),
  projectId: "finder-halal-europe", // adapte si besoin
});

const db = getFirestore();

/**
 * Détermine si un code postal ressemble à un code postal français métropolitain.
 * - 5 chiffres
 * - département entre 01 et 95 (on ignore DOM-TOM pour le rollback). [web:1286][web:1283]
 */
function looksLikeFrenchPostcode(cp) {
  const s = (cp || "").toString().trim();
  if (!/^[0-9]{5}$/.test(s)) return false;
  const dept = parseInt(s.substring(0, 2), 10);
  return dept >= 1 && dept <= 95;
}

async function rollbackCountriesToFrance() {
  console.log("Chargement des restaurants...");
  const snap = await db.collection("restaurants").get();
  console.log(`Total documents lus : ${snap.size}`);

  let updated = 0;

  for (const doc of snap.docs) {
    const data = doc.data();
    const currentCountry = (data.pays || "").trim();

    // On ne touche pas aux docs déjà France ou sans pays
    if (!currentCountry || currentCountry === "France") continue;

    const codepostal = data.codepostal || data.codePostal || "";
    const isFrenchCp = looksLikeFrenchPostcode(codepostal);

    // Règle : si le code postal ressemble à un CP français métropolitain,
    // on considère que ce resto doit être en France.
    if (isFrenchCp) {
      console.log(
        `ROLLBACK -> France: ${doc.id} "${data.nom}" cp="${codepostal}" pays="${currentCountry}" -> "France"`
      );
      await doc.ref.update({ pays: "France" });
      updated++;
    }
  }

  console.log(`Terminé. ${updated} documents remis à "France".`);
}

rollbackCountriesToFrance()
  .then(() => {
    console.log("Script terminé sans erreur.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Erreur dans rollback_countries_to_france.js :", err);
    process.exit(1);
  });
