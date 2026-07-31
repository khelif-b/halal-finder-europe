import { collection, addDoc } from "firebase/firestore";
import { db } from "../firebaseConfig.js";
import {
  ramadanDailyShiaDuas,
  ramadanCommonShiaDuas,
} from "../data/ramadanDailyShiaDuas.js";

async function seedRamadanShiaDuas() {
  const duasCol = collection(db, "duas");

  for (const item of ramadanCommonShiaDuas) {
    await addDoc(duasCol, {
      context: "ramadan_common",
      school: "shia",
      source_book: "Anthologie des Clés du Paradis (Mafatih al-Jinan)",
      order: item.order ?? 0,
      text: item.text,
      transliteration: item.transliteration ?? {},
      reference: item.reference ?? "",
      active: true,
    });
  }

  for (const item of ramadanDailyShiaDuas) {
    await addDoc(duasCol, {
      context: "ramadan_daily",
      school: "shia",
      ramadan_day: item.ramadan_day,
      source_book: "Anthologie des Clés du Paradis (Mafatih al-Jinan)",
      order: 1,
      text: item.text,
      transliteration: item.transliteration ?? {},
      reference: item.reference ?? "",
      active: true,
    });
  }
}

seedRamadanShiaDuas()
  .then(() => {
    console.log("Duas shia Ramadan seedées avec succès.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Erreur pendant le seeding:", err);
    process.exit(1);
  });
