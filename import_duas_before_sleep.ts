// import_duas_before_sleep.ts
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

const duasBeforeSleep = [
  {
    id: "before_sleep_1",
    order: 1,
    text: {
      ar: "قِرَاءَةُ آيَةِ الكُرْسِيِّ: {اللهُ لاَ إِلَهَ إِلاَّ هُوَ الحَيُّ القَيُّومُ لاَ تَأْخُذُهُ سِنَةٌ وَ لاَ نَوْمٌ لَهُ مَا فِي السَّمَاوَاتِ وَ مَا فِي الأَرْضِ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلاَّ بِإِذْنِهِ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَ مَا خَلْفَهُمْ وَ لاَ يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلاَّ بِمَا شَاءَ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَ الأَرْضَ وَ لاَ يَئُودُهُ حِفْظُهُمَا وَ هُوَ العَلَيُّ العَظِيمُ}. سُورَةُ البَقَرَةِ آيَةٌ ٢٥٥",
      fr: "Réciter Âyatu-l-Kursî : « Allah ! Point de divinité à part Lui, le Vivant, Celui qui n’a besoin de rien et dont toute chose dépend… » (Sourate Al-Baqarah, verset 255)."
    },
    transliteration: {
      fr: "Qirâ’atu Âyat al-Kursî (Coran 2:255)."
    },
    reference: "Invocation avant de dormir (1)"
  },
  {
    id: "before_sleep_2",
    order: 2,
    text: {
      ar: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَ أَحْيَا",
      fr: "« C’est en Ton nom, Ô Allah, que je meurs et que je vis. »"
    },
    transliteration: {
      fr: "Bi-smika-llâhumma amûtu wa aḥyâ."
    },
    reference: "Invocation avant de dormir (2)"
  },
  {
    id: "before_sleep_3",
    order: 3,
    text: {
      ar: "بِاسْمِكَ رَبِّي وَضَعْتُ جَنْبِي، وَ بِكَ أَرْفَعُهُ، فَإِنْ أَمْسَكْتَ نَفْسِي فَارْحَمْهَا، وَ إِنْ أَرْسَلْتَهَا فَاحْفَظْهَا بِمَا تَحْفَظُ بِهِ عِبَادَكَ الصَّالِحِينَ",
      fr: "« C’est en Ton nom, Seigneur, que je me couche, et en Ton nom que je me lève. Si Tu retiens mon âme, alors fais-lui miséricorde ; et si Tu la renvoies, protège-la comme Tu protèges Tes pieux serviteurs. »"
    },
    transliteration: {
      fr: "Bi-smika Rabbî waḍaʿtu janbî wa bika arfaʿuh. Fa-in amsakta nafsî fa-rḥamhâ, wa in arsaltahâ fa-ḥfaẓhâ bimâ taḥfaẓu bihî ʿibâdaka-s-sâliḥîn."
    },
    reference: "Invocation avant de dormir (3)"
  },
  {
    id: "before_sleep_4",
    order: 4,
    text: {
      ar: "اللَّهُمَّ عَالِمَ الغَيْبِ وَ الشَّهَادَةِ فَاطِرَ السَّمَاوَاتِ وَ الأَرْضِ رَبَّ كُلِّ شَيْءٍ وَ مَلِيكَهُ، أَشْهَدُ أَنْ لاَ إِلَهَ إِلاَّ أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي، وَ مِنْ شَرِّ الشَّيْطَانِ وَ شِرْكِهِ، وَ أَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءًا أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ",
      fr: "« Ô Allah ! Connaisseur de l’invisible et de l’apparent, Créateur des cieux et de la Terre, Seigneur et Possesseur de toute chose, j’atteste qu’il n’y a aucune divinité en dehors de Toi. Je cherche refuge auprès de Toi contre le mal de mon âme, contre le mal de Satan et de son polythéisme, et contre le fait de me faire du mal à moi-même ou d’en faire à un musulman. »"
    },
    transliteration: {
      fr: "Allâhumma ʿÂlima-l-ghaybi wa-sh-shahâdah, Fâṭira-s-samâwâti wa-l-arḍ, Rabba kulli shay’in wa Malîkah. Ash-hadu an lâ ilâha illâ ant. Aʿûdhu bika min sharri nafsî, wa min sharri-sh-shayṭâni wa shirkih, wa an aqtarifa ʿalâ nafsî sû’an aw ajurrahu ilâ muslim."
    },
    reference: "Invocation avant de dormir (4)"
  },
  {
    id: "before_sleep_5",
    order: 5,
    text: {
      ar: "اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ",
      fr: "« Ô Allah ! Épargne-moi Ton châtiment le jour où Tu ressusciteras Tes serviteurs. »"
    },
    transliteration: {
      fr: "Allâhumma qinî ʿadhâbaka yawma tabʿathu ʿibâdak."
    },
    reference: "Invocation avant de dormir (5)"
  },
  {
    id: "before_sleep_6",
    order: 6,
    text: {
      ar: "الحَمْدُ للهِ الَّذِي أَطْعَمَنَا وَ سَقَانَا، وَ كَفَانَا، وَ آوَانَا، فَكَمْ مِمَّنْ لاَ كَافِيَ لَهُ وَ لاَ مُؤْوِيَ",
      fr: "« Louange à Allah qui nous a nourris, abreuvés, a suffi à tous nos besoins et nous a abrités ; alors que nombreux sont ceux qui n’ont personne pour les suffire et les abriter. »"
    },
    transliteration: {
      fr: "Al-ḥamdu li-llâhi-lladhî aṭʿamanâ wa saqânâ, wa kafânâ wa âwânâ, fa-kam mimman lâ kâfiya lahu wa lâ muwî."
    },
    reference: "Invocation avant de dormir (6)"
  },
  {
    id: "before_sleep_7",
    order: 7,
    text: {
      ar: "اللَّهُمَّ أَنْتَ خَلَقْتَ نَفْسِي وَ أَنْتَ تَوَفَّاهَا لَكَ مَمَاتُهَا وَ مَحْيَاهَا، إِنْ أَحْيَيْتَهَا فاحْفَظْهَا ، وَ إِنْ أَمَتَّهَا فَاغْفِرْ لَهَا. اللَّهُمَّ إِنَّي أَسْأَلُكَ العَافِيَةَ",
      fr: "« Ô Allah ! C’est Toi qui as créé mon âme et c’est Toi qui la reprend, à Toi appartiennent sa mort et sa vie. Si Tu la laisses vivre, protège-la ; et si Tu la fais mourir, pardonne-lui. Ô Allah ! Je Te demande de m’accorder la bonne santé. »"
    },
    transliteration: {
      fr: "Allâhumma anta khalaqta nafsî wa anta tawaffâhâ. Laka mamâtuhâ wa maḥyâhâ. In aḥyaytahâ fa-ḥfaẓhâ, wa in amattahâ fa-ghfir lahâ. Allâhumma innî as’aluka-l-ʿâfiyah."
    },
    reference: "Invocation avant de dormir (7)"
  },
  {
    id: "before_sleep_8",
    order: 8,
    text: {
      ar: "اللَّهُمَّ رَبَّ السَّمَاوَاتِ وَ رَبَّ الأَرَضِينَ، وَ رَبَّنَا وَ رَبَّ كُلِّ شَيْءٍ، فَالِقَ الحَبِّ وَ النَّوَى، وَ مُنْزِلَ التَّوْرَاةِ وَ الإِنْجِيلِ و القُرْآنِ، أَعُوذُ بِكَ مِنْ شَرِّ كُلِّ ذِي شَرٍّ أَنْتَ آخِذٌ بِنَاصِيَتِهِ. أَنْتَ الأَوَّلُ فَلَيْسَ قَبْلَكَ شَيْءٌ، وَ أَنْتَ الآخِرُ فَلَيْسَ بَعْدَكَ شَيْءٌ، وَ الظَّاهِرُ فَلَيْسَ فَوْقَكَ شَيْءٌ، وَ البَاطِنُ فَلَيْسَ دُونَكَ شَيْءٌ، اقْضِ عَنِّي الدَّيْنَ وَ أَغْنِنِي مِنَ الفَقْرِ",
      fr: "« Ô Allah ! Seigneur des cieux et Seigneur des terres, notre Seigneur et le Seigneur de toute chose, Toi qui fends la graine et le noyau, qui as fait descendre la Torah, l’Évangile et le Coran, je cherche refuge auprès de Toi contre le mal de toute créature mauvaise dont Tu tiens le contrôle. Tu es le Premier, rien ne Te précède ; Tu es le Dernier, rien ne Te succède ; Tu es l’Apparent, rien n’est au-dessus de Toi ; Tu es le Caché, rien n’est au-dessous de Toi. Acquitte ma dette et mets-moi à l’abri de la pauvreté. »"
    },
    transliteration: {
      fr: "Allâhumma Rabba-s-samâwâti wa Rabba-l-aradîn, Rabbanâ wa Rabba kulli shay’, Fâliqa-l-ḥabbi wa-n-nawâ, wa Munzila-t-tawrâti wa-l-injîli wa-l-qur’ân. Aʿûdhu bika min sharri kulli dhî sharrin anta âkhidhun bi-nâṣiyatih. Anta-l-awwalu fa-laysa qablaka shay’, wa anta-l-âkhiru fa-laysa baʿdaka shay’, wa-dh-dhâhiru fa-laysa fawqaka shay’, wa-l-bâṭinu fa-laysa dûnaka shay’. Iqḍi ʿannî d-dayna wa aghninî min al-faqr."
    },
    reference: "Invocation avant de dormir (8)"
  },
  {
    id: "before_sleep_9",
    order: 9,
    text: {
      ar: "اللَّهُمَّ أَسْلَمْتُ نَفْسِي إِلَيْكَ، وَ وَجَّهْتُ وَجْهِي إِلَيْكَ، وَ فَوَّضْتُ أَمْرِي إِلَيْكَ، وَ أَلْجَأْتُ ظَهْرِي إِلَيْكَ، رَغْبَةً وَ رَهْبَةً إِلَيْكَ، لاَ مَلْجَأَ وَ لاَ مَنْجَا مِنْكَ إِلاَّ إِلَيْكَ، آمَنْتُ بِكِتَابِكَ الَّذِي أَنْزَلْتَ وَ بِنَبِيِّكَ الَّذِي أَرْسَلْتَ",
      fr: "« Ô Allah ! Je me suis soumis à Toi, j’ai tourné mon visage vers Toi, je T’ai confié toutes mes affaires et je me suis réfugié auprès de Toi, par désir et par crainte de Toi. Il n’existe aucun refuge ni salut contre Toi si ce n’est auprès de Toi. J’ai cru en Ton Livre que Tu as descendu et en Ton Prophète que Tu as envoyé. »"
    },
    transliteration: {
      fr: "Allâhumma aslamtu nafsî ilayk, wa wajjaḥtu wajhî ilayk, wa fawwaḍtu amrî ilayk, wa alja’tu ẓahrî ilayk, raghbatan wa rahbatan ilayk. Lâ malja’a wa lâ manjâ minka illâ ilayk. Âmantu bi-kitâbika-lladhî anzalt, wa bi-nabiyyika-lladhî arsalt."
    },
    reference: "Invocation avant de dormir (9)"
  },
  {
    id: "before_sleep_10",
    order: 10,
    text: {
      ar: "لاَ إِلَهَ إِلاَّ اللهُ وَحْدَهُ لاَشَرِيكَ لَهُ، لَهُ المُلْكُ وَ لَهُ الحَمْدُ، وَ هُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، وَ لاَ حَوْلَ وَ لاَ قُوَّةَ إِلاَّ بِاللهِ. سُبْحَانَ اللهِ، وَ الحَمْدُ للهِ، وَ لاَ إِلَهَ إِلاَّ اللهُ، وَ اللهُ أَكْبَرُ",
      fr: "« Il n’y a aucune divinité en dehors d’Allah, Seul sans associé. À Lui la royauté et la louange, et Il est capable de toute chose. Il n’y a de force ni de puissance qu’en Allah. Gloire à Allah, louange à Allah, il n’y a aucune divinité en dehors d’Allah et Allah est le Plus Grand. »"
    },
    transliteration: {
      fr: "Lâ ilâha illa-llâhu waḥdahu lâ sharîka lah, lahu-l-mulku wa lahu-l-ḥamdu wa huwa ʿalâ kulli shay’in qadîr, wa lâ ḥawla wa lâ quwwata illâ bi-llâh. Subḥâna-llâh, wa-l-ḥamdu li-llâh, wa lâ ilâha illa-llâh, wa-llâhu akbar."
    },
    reference: "Invocation avant de dormir (10)"
  },
  {
    id: "before_sleep_11",
    order: 11,
    text: {
      ar: "الحَمْدُ للهِ الَّذِي كَفَانِي وَ آوَانِي، الحَمْدُ للهِ الَّذِي أَطْعَمَنِي وَ سَقَانِي، الحَمْدُ للهِ الَّذِي مَنَّ عَلَيَّ وَ أَفْضَلَ، اللَّهُمَّ إِنِّي أَسْأَلُكَ بِعِزَّتِكَ أَنْ تُنَجِّيَنِي مِنَ النَّارِ",
      fr: "« Louange à Allah, qui a suffi à tous mes besoins et m’a abrité. Louange à Allah, qui m’a nourri et abreuvé. Louange à Allah, qui m’a comblé de Ses bienfaits et m’a honoré. Ô Allah ! Je Te demande, par Ta puissance, de me sauver du feu. »"
    },
    transliteration: {
      fr: "Al-ḥamdu li-llâhi-lladhî kafânî wa âwânî, al-ḥamdu li-llâhi-lladhî aṭʿamanî wa saqânî, al-ḥamdu li-llâhi-lladhî manna ʿalayya wa afḍal. Allâhumma innî as’aluka bi-ʿizzatika an tunajjiyanî mina-n-nâr."
    },
    reference: "Invocation avant de dormir (11)"
  },
  {
    id: "before_sleep_12",
    order: 12,
    text: {
      ar: "بِسْمِ اللهِ وَضَعْتُ جَنْبِي، اللَّهُمَّ اغْفِرْ لِي ذَنْبِي، وَ اخْسَأْ شَيْطَانِي، وَ فُكَّ رِهَانِي، وَ ثَقِّلْ مِيزَانِي، وَ اجْعَلْنِي فِي النَّدِيِّ الأَعْلَى",
      fr: "« Au nom d’Allah je me couche. Ô Allah ! Pardonne-moi mes péchés, humilie le démon, libère-moi de mes liens, alourdis ma balance et place-moi au royaume élevé. »"
    },
    transliteration: {
      fr: "Bi-smi-llâhi waḍaʿtu janbî. Allâhumma-ghfir lî dhanbî, wa akhsa’ shayṭânî, wa fukka rihânî, wa thaqqil mîzânî, wa-jʿalnî fi-n-nadiyyi-l-aʿlâ."
    },
    reference: "Invocation avant de dormir (12)"
  },
  {
    id: "before_sleep_13",
    order: 13,
    text: {
      ar: "قِرَاءَةُ قُلْ هُوَ اللهُ أَحَدٌ، وَ قُلْ أَعُوذُ بِرَبِّ الفَلَقِ، وَ قُلْ أَعُوذُ بِرَبِّ النَّاسِ ثَلاَثَ مَرَّاتٍ مَعَ النَّفْثِ فِي الكَفَّيْنِ وَ مَسْحِ الجَسَدِ",
      fr: "Tous les soirs en allant se coucher, joindre ses mains, y crachoter légèrement et y réciter les trois dernières sourates du Coran (Al-Ikhlâs, Al-Falaq et An-Nâs), puis passer les mains sur tout le corps, en commençant par la tête, puis le visage et le devant du corps, et répéter cela trois fois."
    },
    transliteration: {
      fr: "Qirâ’atu Qul huwa-llâhu aḥad, wa Qul aʿûdhu bi-Rabbi-l-falaq, wa Qul aʿûdhu bi-Rabbi-n-nâs, trois fois, en soufflant légèrement dans les mains puis en les passant sur le corps."
    },
    reference: "Invocation avant de dormir (13)"
  }
];

async function run() {
  for (const dua of duasBeforeSleep) {
    const ref = doc(db, "duas", dua.id);
    await setDoc(ref, {
      context: "before_sleep",
      order: dua.order,
      active: true,
      text: dua.text,
      transliteration: dua.transliteration,
      reference: dua.reference,
      source_book: "Invocations avant de dormir"
    });
    console.log("Importé :", dua.id);
  }
  console.log("Terminé.");
}

run().catch((err) => {
  console.error("Erreur import duas_before_sleep:", err);
  process.exit(1);
});
