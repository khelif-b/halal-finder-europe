// update_restaurants_flags.js
const { initializeApp, applicationDefault } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

// ===== CONFIGURATION FIREBASE ADMIN avec ADC =====
initializeApp({
  credential: applicationDefault(),
  projectId: "finder-halal-europe",
});

const db = getFirestore();

function computeFields(doc) {
  const data = doc.data();

  const diet = (data.diet_halal || "").toLowerCase();
  const amenity = (data.amenity || "").toLowerCase();
  const cuisine = data.cuisine || null;

  let halal;
  let alcool;
  let porc;

  if (diet === "only") {
    // Uniquement halal : pas d'alcool, pas de porc
    halal = true;
    alcool = "non";
    porc = "non";
  } else if (diet === "yes") {
    // Halal mais on ne sait pas pour alcool/porc
    halal = true;
    alcool = "ne sais pas";
    porc = "ne sais pas";
  } else {
    // Pas d'info ou autre valeur → non halal par défaut
    halal = false;
    alcool = "ne sais pas";
    porc = "ne sais pas";
  }

  let type = null;
  if (amenity === "restaurant") {
    type = "restaurant";
  } else if (amenity === "fast_food") {
    type = "snack";
  }

  const sallePriere = false;

  return {
    halal,
    alcool,
    porc,
    sallePriere,
    type,
    cuisine,
  };
}

async function main() {
  console.log("Mise à jour de tous les restaurants...");

  const snap = await db.collection("restaurants").get();

  if (snap.empty) {
    console.log("Aucun restaurant trouvé.");
    return;
  }

  console.log(`Documents trouvés: ${snap.size}`);

  let count = 0;
  let batch = db.batch();
  let opCount = 0;

  snap.docs.forEach((docSnap) => {
    const updateData = computeFields(docSnap);
    batch.update(docSnap.ref, updateData);
    opCount++;
    count++;

    if (opCount === 450) {
      batch.commit();
      batch = db.batch();
      opCount = 0;
    }
  });

  if (opCount > 0) {
    await batch.commit();
  }

  console.log(`Mise à jour terminée pour ${count} restaurants.`);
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
