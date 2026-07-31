// data/shiaImamsData.ts

export type ShiaImam = {
  id: string;
  order: number;
  nameFr: string;
  nameAr?: string;
  titleFr?: string;
  yearsFr?: string;
  summaryFr: string;
  detailFr?: string;
};

export const shiaImams: ShiaImam[] = [
  {
    id: "imam-1-ali",
    order: 1,
    nameFr: "Imam Ali ibn Abi Talib",
    nameAr: "الإمام علي بن أبي طالب",
    titleFr: "Amir al-Mu'minin",
    yearsFr: "600–661",
    summaryFr: "Cousin et gendre du Prophète, premier Imam dans la doctrine duodécimaine. Modèle de courage, de justice et de science, il a transmis une grande partie des enseignements spirituels et juridiques.",
    detailFr: "Père : Abû Tâlib ibn Abdul Muttalib ibn Hâshim.\n\nMère : Fatimah bint Asad ibn Hâshim ibn Abd Munâf.\n\nKunniyah : Abû-l-Hasan wa-l-Husayn, Abû Turâb.\n\nLaqab : Al-Waçy (l'Héritier présomptif), Amîr al-Mu'minîn (Emir des Gens de Foi, Commandeur des fidèles).\n\nNaissance : Il est né dans la Ka'bah de la Mecque, la Sacro-sainte Demeure de Dieu, en la trentième année après 'Âm Al-Fîl (l'année de l'Éléphant).\n\nMartyre : Il était tombé en Martyr sous le coup d'épée du Khârijite, Abd al-Rahman ibn Muljim dans la ville de Kûfa (en Irak) pendant le mois de Ramadhan en l'an 40 de l'hégire lunaire et est enterré à Najaf à la périphérie de Kûfa.",
    },
  {
    id: "imam-2-hasan",
    order: 2,
    nameFr: "Imam Hasan ibn Ali",
    nameAr: "الإمام الحسن بن علي",
    titleFr: "Al-Mujtaba",
    yearsFr: "625–670",
    summaryFr: "Petit-fils du Prophète, connu pour sa patience et sa sagesse. Son traité de paix visait à préserver le sang des musulmans et à protéger l'unité de la communauté.",
    detailFr: "Père : 'Alî Ibn Abî Tâlib (p), le premier Imam.\n\nMère : Fâtimah az-Zahrâ' (Que la Paix soit avec elle), la fille du Prophète (P).\n\nKunniyah : Abû Muhammad.\n\nLaqab : Al-Sibt al-Akbar (le petit-fils aîné), al-Mujtabâ (l'Elu).\n\nNaissance : Il est né à Médine au milieu du mois de Ramadhan l'an 3 de l'hégire.\n\nMartyre : Il est tombé en Martyr le 25 du mois de Rabi' al-awwal en l'an 50 de l'hégire. Il a été enterré dans le cimetière de Baqî' à Médine.",
  },
  {
    id: "imam-3-husayn",
    order: 3,
    nameFr: "Imam Husayn ibn Ali",
    nameAr: "الإمام الحسين بن علي",
    titleFr: "Sayyid al-Shuhadâ'",
    yearsFr: "626–680",
    summaryFr: "Petit-fils du Prophète, martyr de Karbala. Son soulèvement contre l'injustice est un symbole permanent de fidélité à la vérité et de refus de l'oppression.",
    detailFr: "Père : 'Alî Ibn Abî Tâlib (p), le premier Imam.\n\nMère : Fâtimah az-Zahrâ' (p), la fille du Prophète (P).\n\nKuniyah : Abu 'Abdillah.\n\nLaqab : al-Sibt, Shahid Karbalâ' (le Martyr de Karbalâ').\n\nNaissance : Il est né à Médine au mois de Sha'bân en l'an 4 de l'hégire.\n\nMartyre : Il est tombé en martyr avec sa famille et tous ses compagnons par l'armée de Yazid au mois de Muharram de l'an 61 de l'hégire. Son tombeau est à Karbalâ', une ville de l'Irak.",
  },
  {
    id: "imam-4-ali-zayn",
    order: 4,
    nameFr: "Imam Ali ibn Husayn (Zayn al-'Abidîn)",
    nameAr: "الإمام علي بن الحسين",
    yearsFr: "658–712",
    summaryFr: "Rescapé de Karbala, connu pour ses longues adorations. Ses invocations, notamment dans le Sahîfa Sajjadiyya, sont une source majeure de spiritualité.",
    detailFr: "Père : Al-Husayn ibn Ali (p), le troisième Imam.\n\nMère : Ghazâlah ou Shâhzanân.\n\nKuniyah : Abû-l-Hasan.\n\nLaqab : Zayn al-'Abidîn (L'ornement des adorateurs de Dieu), Al-Sajjâd (Celui qui est en constante prosternation).\n\nNaissance : Il est né en l'an 33 (ou 37 ou 38) de l'hégire à Médine.\n\nMartyre : Il tombé en martyr, empoisonné en l'année 94 de l'hégire à Médine et est enterré au cimetière de Baqî' près de son oncle paternel, l'Imam Hasan (p).",
  },
  {
    id: "imam-5-baqir",
    order: 5,
    nameFr: "Imam Muhammad al-Baqir",
    nameAr: "الإمام محمد الباقر",
    yearsFr: "677–732",
    summaryFr: "Surnommé celui qui ouvre la science. Il a posé les bases de la transmission systématique des enseignements de l'Ahl al-Bayt en fiqh et en théologie.",
    detailFr: "Père : Ali ibn Al-Husayn (p), le quatrième Imam.\n\nMère : 'Umm 'Abdullâh, la fille de l'Imam Hasan (p).\n\nKunniyah : Abû Ja'far.\n\nLaqab : Al-Bâqir (Celui qui ouvre ou fend la Science).\n\nNaissance : Il est né à Médine en l'an 57 de l'hégire.\n\nMartyre : Il était tombé en Martyr des suites d'un empoisonnement à Médine en l'an 117 de l'hégire et est également enterré au cimetière de Baqî' près de son père.",
  },
  {
    id: "imam-6-sadiq",
    order: 6,
    nameFr: "Imam Ja'far al-Sâdiq",
    nameAr: "الإمام جعفر الصادق",
    yearsFr: "702–765",
    summaryFr: "Imam central de l'école ja'farite. Il a formé de nombreux élèves et transmis un vaste patrimoine de jurisprudence, de croyance et de spiritualité.",
    detailFr: "Père : Muhammad ibn Ali (p), le cinquième Imam.\n\nMère : Umm Farwah, la fille de Qâsim ibn Muhammad ibn Abû Bakr.\n\nKunniyah : Abu 'Abdillâh.\n\nLaqab : Al-Sâdiq (Le Véridique).\n\nNaissance : Il est né en l'année 73 ou 83 de l'hégire à Médine.\n\nMartyre : Il était Martyr empoisonné en l'année 148 de l'hégire et est enterré au cimetière de Baqî' près de son père.",
  },
  {
    id: "imam-7-kazim",
    order: 7,
    nameFr: "Imam Musa al-Kâzim",
    nameAr: "الإمام موسى الكاظم",
    yearsFr: "745–799",
    summaryFr: "Connu pour sa patience et sa capacité à contenir la colère. Une grande partie de sa vie s'est déroulée dans les prisons des pouvoirs injustes.",
    detailFr: "Père : Ja'far ibn Muhammad (p), Le Véridique, le sixième Imam.\n\nMère : Hamîdah.\n\nKunniyah : Abû-l-Hasan.\n\nLaqab : Al-Kâdhim (Celui qui contient sa colère).\n\nNaissance : Il est né en l'an 128 de l'hégire à Médine.\n\nMartyre : Il a été empoisonné dans la prison de Hârûn al-Rashid à Bagdad en l'an 183 de l'hégire. Il est enterré au cimetière des Quraych à l'ouest de l'ancien Bagdad, appelée de nos jours la ville de Kâdhimiyyah en Irak.",
  },
  {
    id: "imam-8-rida",
    order: 8,
    nameFr: "Imam Ali al-Ridâ",
    nameAr: "الإمام علي الرضا",
    yearsFr: "765–818",
    summaryFr: "Imam associé à la ville de Mashhad. Ses débats avec les savants de différentes religions sont célèbres pour leur clarté et leur douceur.",
    detailFr: "Père : Musa ibn Ja'far (p), le septième Imam.\n\nMère : Al-Khayzarân.\n\nKunniyah : Abû-l-Hasan.\n\nLaqab : Al-Ridhâ (Celui en qui est la Complaisance divine).\n\nNaissance : Il est né en l'an 153 de l'hégire à Médine.\n\nMartyre : Il a été empoisonné en l'an 203 de l'hégire et est enterré à Tûs dans la province de Khurâsân en Iran.",
  },
  {
    id: "imam-9-jawad",
    order: 9,
    nameFr: "Imam Muhammad al-Jawâd",
    nameAr: "الإمام محمد الجواد",
    yearsFr: "810–835",
    summaryFr: "Imam nommé très jeune, symbole que la guidance divine ne dépend pas de l'âge. Connu pour sa générosité et sa science précoce.",
    detailFr: "Père : Ali ibn Musa (p), le huitième Imam.\n\nMère : Sakînah.\n\nKuniyah : Abû 'Abdillah.\n\nLaqab : Al-Jawâd (Le Magnanime).\n\nNaissance : Il est né en l'an 195 de l'hégire à Médine.\n\nMartyre : Il était tombé en Martyr, empoisonné à Bagdad en l'an 220 de l'hégire et est enterré près de son grand-père Imam al-Kâdhim au cimetière des Quraych à Kâdhimiyyah en Irak.",
  },
  {
    id: "imam-10-hadi",
    order: 10,
    nameFr: "Imam Ali al-Hâdî",
    nameAr: "الإمام علي الهادي",
    yearsFr: "827–868",
    summaryFr: "A vécu sous une forte surveillance politique. Il a maintenu le lien avec ses partisans à travers des représentants fiables.",
    detailFr: "Père : Muhammad ibn Ali (p), le neuvième Imam.\n\nMère : Samânah al-Maghribiyyah (la Marocaine).\n\nKuniyah : Abû-l-Hasan, al 'Askari.\n\nLaqab : Al-Hâdi (Le Guide).\n\nNaissance : Il est né en l'an 214 de l'hégire à Médine.\n\nMartyre : Il était tombé en martyr (empoisonné) en l'an 254 de l'hégire à Sâmarrâ' en Irak et est enterré là.",
  },
  {
    id: "imam-11-askari",
    order: 11,
    nameFr: "Imam Hasan al-'Askarî",
    nameAr: "الإمام الحسن العسكري",
    yearsFr: "846–874",
    summaryFr: "Père du douzième Imam, connu pour sa piété et sa discrétion. Ses lettres et conseils adressés aux chiites abordent la patience dans l'épreuve.",
    detailFr: "Père : Ali ibn Muhammad (p), le dixième Imam.\n\nMère : Umm-ul-Walad, dénommée Susan.\n\nKuniyah : Abû Muhammad.\n\nLaqab : Al-'Askarî (Celui qui est retenu dans le camp militaire).\n\nNaissance : Il est né en l'an 231 de l'hégire à Sâmarrâ'.\n\nMartyre : Il était tombé en martyr, empoisonné en l'an 260 de l'hégire à Sâmarrâ' et est enterré dans cette ville.\n\nNote : Actuellement tous les tombeaux des onze Imams précités (p) sont des lieux de visite pieuse de (Ziyârah) pour les musulmans et ont de hautes dômes à l'exception des quatre Imams enterrés au cimetière de Baqî' à Médine car, leurs tombeaux ont été démolis par les autorités wahhabites en même temps que les tombeaux des épouses du Prophète (Dieu le bénisse lui et les siens) et ceux de ses compagnons.",
  },
  {
    id: "imam-12-mahdi",
    order: 12,
    nameFr: "Imam Muhammad al-Mahdî",
    nameAr: "الإمام محمد المهدي",
    summaryFr: "Douzième Imam, vivant en occultation majeure selon la doctrine duodécimaine. Attendu comme le Mahdî qui rétablira la justice aux côtés de Jésus ('Issa).",
    detailFr: "Père : Al-Hasan ibn Ali (p), le onzième Imam.\n\nMère : Ummul-Walad appelée Narjis ; selon certains Sayqal.\n\nKuniyah : Abu 'Abdullâh, Abû-l-Qâsim.\n\nLaqab : Al-Qâ'im (Le Résurrecteur), Al-Muntadhar (L'Attendu), Al-Khalaf (Le Successeur), Al-Mahdi (Le guidé), Sâhib al-Zamân (le Seigneur du Temps).\n\nNaissance : Il est né en l'an 255 de l'hégire à Sâmarrâ'. Il est le dernier, des douze Imams (Que la Paix soit avec eux) et il est toujours vivant mais occulté.",
  },
];
