// import_duas_after_prayer.ts
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, doc, setDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCyF-9ZEh1HvZiMPdgvA0f1gNJdndFZahE",
  authDomain: "finder-halal-europe.firebaseapp.com",
  projectId: "finder-halal-europe",
  storageBucket: "finder-halal-europe.appspot.com",
  messagingSenderId: "1043193191537",
  appId: "1:1043193191537:web:59768599d04cdd7c5c4fd0"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

const duasAfterPrayer = [
  {
    id: "after_prayer_1",
    order: 1,
    text: {
      ar: "أَسْتَغْفِرُ اللهَ (ثَلاثًا). اللَّهُمَّ أَنْتَ السَّلاَمُ، وَمِنْكَ السَّلاَمُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالإِكْرَامِ.",
      fr: "Je demande pardon à Allah (trois fois). Ô Allah ! Tu es la Paix et la paix vient de Toi. Béni sois-Tu, ô Digne de glorification et de munificence."
    },
    transliteration: {
      fr: "Astaghfiru l‑lâha (3 fois). Allâhumma anta s‑salâmu wa minka s‑salâmu, tabârakta yâ dhâ l‑jalâli wa l‑ikrâm."
    },
    reference: "Invocation à dire après la prière (1)"
  },
  {
    id: "after_prayer_2",
    order: 2,
    text: {
      ar: "لا إِلَهَ إِلَّا اللهُ وَحْدَهُ لا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. اللَّهُمَّ لا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ.",
      fr: "Il n’y a d’autre divinité qu’Allah, Unique, sans associé. A Lui la royauté, à Lui la louange et Il est capable de toute chose. Ô Allah ! Nul ne peut retenir ce que Tu as donné et nul ne peut donner ce que Tu as retenu. Le fortuné ne trouve dans sa fortune aucune protection efficace contre Toi."
    },
    transliteration: {
      fr: "Lâ ilâha illâ l‑lâhu, waḥdahu lâ sharîka lahu, lahu l‑mulku wa lahu l‑ḥamdu wa huwa ʿalâ kulli shay’in qadîr. Allâhumma lâ mâniʿa limâ aʿtayta wa lâ muʿṭiya limâ manaʿta wa lâ yanfaʿu dhâ l‑jaddi minka l‑jaddu."
    },
    reference: "Invocation à dire après la prière (2)"
  },
  {
    id: "after_prayer_3",
    order: 3,
    text: {
      ar: "لا إِلَهَ إِلَّا اللهُ وَحْدَهُ لا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ. لَا إِلَهَ إِلَّا اللَّهُ، وَلَا نَعْبُدُ إِلَّا إِيَّاهُ، لَهُ النِّعْمَةُ وَلَهُ الْفَضْلُ وَلَهُ الثَّنَاءُ الْحَسَنُ. لَا إِلَهَ إِلَّا اللَّهُ مُخْلِصِينَ لَهُ الدِّينَ وَلَوْ كَرِهَ الْكَافِرُونَ.",
      fr: "Il n’y a d’autre divinité qu’Allah Unique, sans associé. A Lui la royauté, à Lui la louange et Il est capable de toute chose. Il n’y a de puissance ni de force qu’en Allah. Nulle divinité sauf Allah et nous n’adorons que Lui, la grâce et la générosité sont à Lui. C’est à Lui que vont les belles formules de louange. Nulle divinité sauf Allah. Nous Lui vouons un culte exclusif en dépit de la haine des incrédules."
    },
    transliteration: {
      fr: "Lâ ilâha illâ l‑lâhu, waḥdahu lâ sharîka lahu, lahu l‑mulku wa lahu l‑ḥamdu wa huwa ʿalâ kulli shay’in qadîrun. Lâ ḥawla wa lâ quwwata illâ bi‑l‑lâhi. Lâ ilâha illâ l‑lâhu, wa lâ naʿbudu illâ iyyâhu, lahu n‑niʿmatu wa lahu‑l‑faḍlu wa lahu th‑thanâ’u‑l‑ḥasan. Lâ ilâha illâ l‑lâhu, mukhliṣîna lahu d‑dîna wa law kariha‑l‑kâfirûn."
    },
    reference: "Invocation à dire après la prière (3)"
  },
  {
    id: "after_prayer_4",
    order: 4,
    text: {
      ar: "سُبْحَانَ اللهِ، وَالْحَمْدُ لِلَّهِ، وَاللهُ أَكْبَرُ (ثلاثًا وثلاثين). لا إِلَهَ إِلَّا اللهُ وَحْدَهُ لا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.",
      fr: "Gloire à Allah, la louange est à Allah et Allah est le Plus Grand (trente-trois fois). Il n’y a d’autre divinité qu’Allah l’Unique, sans associé. A Lui la royauté, à Lui la louange et Il est capable de toute chose."
    },
    transliteration: {
      fr: "Subḥâna l‑lâhi, wa l‑ḥamdu li‑l‑lâhi, wa l‑lâhu akbar (33 fois). Lâ ilâha illâ l‑lâhu, waḥdahu lâ sharîka lahu, lahu l‑mulku wa lahu l‑ḥamdu wa huwa ʿalâ kulli shay’in qadîr."
    },
    reference: "Invocation à dire après la prière (4)"
  },
  {
    id: "after_prayer_5",
    order: 5,
    text: {
      ar: "سورة الإخلاص، وسورة الفلق، وسورة الناس تُقرأ ثلاث مرات بعد كل صلاة.",
      fr: "Réciter Sourate Al-Ikhlâs, Al-Falaq et An-Nâss, trois fois chacune, après chaque prière obligatoire."
    },
    transliteration: {
      fr: "Qul huwa l‑lâhu aḥad, Qul aʿûdhu bi‑rabbi l‑falaq, Qul aʿûdhu bi‑rabbi n‑nâs (3 fois chacune)."
    },
    reference: "Invocation à dire après la prière (5)"
  },
  {
    id: "after_prayer_6",
    order: 6,
    text: {
      ar: "اللَّهُ لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ... (آية الكرسي).",
      fr: "Le Verset du Trône (Âyat al-Kursî) à réciter après chaque prière : « Allah ! Nulle divinité autre que Lui, le Vivant qui veille éternellement à la bonne marche de toute chose… »."
    },
    transliteration: {
      fr: "Allâhu lâ ilâha illâ huwa l‑ḥayyu l‑qayyûm… (Âyat al‑Kursî complète)."
    },
    reference: "Invocation à dire après la prière (6)"
  },
  {
    id: "after_prayer_7",
    order: 7,
    text: {
      ar: "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا.",
      fr: "Ô Allah ! Je Te demande un savoir utile, une bonne subsistance et des œuvres agréées."
    },
    transliteration: {
      fr: "Allâhumma innî as’aluka ʿilman nâfiʿan, wa rizqan ṭayyiban, wa ʿamalan mutaqabbalan."
    },
    reference: "Invocation après la prière du Fajr (7)"
  }
];

async function run() {
  for (const dua of duasAfterPrayer) {
    const ref = doc(db, "duas", dua.id);
    await setDoc(ref, {
      context: "after_prayer",
      order: dua.order,
      active: true,
      text: dua.text,
      transliteration: dua.transliteration,
      reference: dua.reference,
      source_book: "Invocations après la prière"
    });
    console.log("Importé :", dua.id);
  }
  console.log("Terminé.");
}

run().catch((err) => {
  console.error("Erreur import duas_after_prayer:", err);
  process.exit(1);
});
