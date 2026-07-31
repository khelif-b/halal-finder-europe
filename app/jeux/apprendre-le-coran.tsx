// app/jeux/apprendre-le-coran.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

type SurahItem = {
  id: number;
  name: string;
  arabic: string;
  french: string;
  phonetic: string;
};

const SURAS: SurahItem[] = [
  // 1. AL-FATIHA
  {
    id: 1,
    name: "Al-Fatiha",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
      "الرَّحْمَٰنِ الرَّحِيمِ",
      "مَالِكِ يَوْمِ الدِّينِ",
      "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ",
      "اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ",
      "صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ",
    ].join("\n"),
    phonetic: [
      "Bismillāhi r-Raḥmāni r-Raḥīm",
      "Al-ḥamdu lillāhi rabbi l-'ālamīn",
      "Ar-Raḥmāni r-Raḥīm",
      "Māliki yawmi d-dīn",
      "Iyyāka na'budu wa iyyāka nasta'īn",
      "Ihdinā ṣ-ṣirāṭa l-mustaqīm",
      "Ṣirāṭa lladhīna an'amta 'alayhim, ghayri l-maghḍūbi 'alayhim wa lā ḍ-ḍāllīn",
    ].join("\n"),
    french: [
      "Au nom d’Allah, le Tout Miséricordieux, le Très Miséricordieux.",
      "Louange à Allah, Seigneur des mondes,",
      "Le Tout Miséricordieux, le Très Miséricordieux,",
      "Maître du Jour de la rétribution.",
      "C’est Toi seul que nous adorons et c’est Toi seul dont nous implorons secours.",
      "Guide-nous vers le droit chemin,",
      "Le chemin de ceux que Tu as comblés de faveurs, et non de ceux qui ont encouru Ta colère ni des égarés.",
    ].join("\n"),
  },

  // 90. AL-BALAD
  {
    id: 90,
    name: "Al-Balad",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "لَآ أُقۡسِمُ بِهَٰذَا ٱلۡبَلَدِ",
      "وَأَنتَ حِلُّۢ بِهَٰذَا ٱلۡبَلَدِ",
      "وَوَالِدٖ وَمَا وَلَدَ",
      "لَقَدۡ خَلَقۡنَا ٱلۡإِنسَٰنَ فِى كَبَدٍ",
      "أَيَحۡسَبُ أَن لَّن يَقۡدِرَ عَلَيۡهِ أَحَدٌ",
      "يَقُولُ أَهۡلَكۡتُ مَالٗا لُّبَدًا",
      "أَيَحۡسَبُ أَن لَّمۡ يَرَهُۥٓ أَحَدٌ",
      "أَلَمۡ نَجۡعَل لَّهُۥ عَيۡنَيۡنِ",
      "وَلِسَانٗا وَشَفَتَيۡنِ",
      "وَهَدَيۡنَٰهُ ٱلنَّجۡدَيۡنِ",
      "فَلَا ٱقۡتَحَمَ ٱلۡعَقَبَةَ",
      "وَمَآ أَدۡرَىٰكَ مَا ٱلۡعَقَبَةُ",
      "فَكُّ رَقَبَةٍ",
      "أَوۡ إِطۡعَٰمٞ فِى يَوۡمٖ ذِى مَسۡغَبَةٍ",
      "يَتِيمٗا ذَا مَقۡرَبَةٍ",
      "أَوۡ مِسۡكِينٗا ذَا مَتۡرَبَةٍ",
      "ثُمَّ كَانَ مِنَ ٱلَّذِينَ ءَامَنُوا۟ وَتَوَاصَوۡا۟ بِٱلصَّبۡرِ وَتَوَاصَوۡا۟ بِٱلۡمَرۡحَمَةِ",
      "أُو۟لَٰٓئِكَ أَصۡحَٰبُ ٱلۡمَيۡمَنَةِ",
      "وَٱلَّذِينَ كَفَرُوا۟ بِـَٔايَٰتِنَا هُمۡ أَصۡحَٰبُ ٱلۡمَشۡـَٔمَةِ",
      "عَلَيۡهِمۡ نَارٞ مُّؤۡصَدَةُۢ",
    ].join("\n"),
    phonetic: [
      "Lā ʾuqsimu bi-hādhā l-balad",
      "Wa-ʾanta ḥillun bi-hādhā l-balad",
      "Wa-wālidin wa-mā walad",
      "La-qad khalaqnā l-ʾinsāna fī kabad",
      "ʾA-yaḥsabu ʾan lan yaqdira ʿalayhi ʾaḥad",
      "Yaqūlu ʾahlaktu mālan lubadā",
      "ʾA-yaḥsabu ʾan lam yarahū ʾaḥad",
      "ʾA-lam najʿal lahū ʿaynayn",
      "Wa-lisānan wa-shafatayn",
      "Wa-hadaynāhu n-najdayn",
      "Fa-lā qtaḥama l-ʿaqabah",
      "Wa-mā ʾadrāka mā l-ʿaqabah",
      "Fakku raqabah",
      "ʾAw ʾiṭʿāmun fī yawmin dhī masghabah",
      "Yatīman dhā maqrabah",
      "ʾAw miskīnan dhā matrabah",
      "Thumma kāna mina lladhīna ʾāmanū wa-tawāṣaw bi-ṣ-ṣabri wa-tawāṣaw bi-l-marḥamah",
      "ʾUlāʾika ʾaṣḥābu l-maymanah",
      "Wa-lladhīna kafarū bi-ʾāyātinā hum ʾaṣḥābu l-mashʾamah",
      "ʿAlayhim nārun muʾṣadah",
    ].join("\n"),
    french: [
      "Par cette cité sacrée,",
      "où tu séjournes,",
      "et par l’ancêtre et sa descendance.",
      "Nous avons créé l’homme dans la peine.",
      "Il pense que nul ne peut rien contre lui,",
      "il dit : « J’ai dépensé beaucoup de biens ». ",
      "Pense-t-il que personne ne l’a vu ?",
      "Ne lui avons-Nous pas donné deux yeux,",
      "une langue et deux lèvres,",
      "et montré les deux voies ?",
      "Mais il ne franchit pas le passage abrupt :",
      "affranchir un captif,",
      "ou nourrir un orphelin proche,",
      "ou un pauvre très démuni,",
      "puis être parmi ceux qui croient, se recommandent patience",
      "et miséricorde.",
      "Ceux-là sont les gens de la droite.",
      "Quant à ceux qui démentent Nos signes, ils sont les gens de la gauche,",
      "sur eux un Feu se refermera.",
    ].join("\n"),
  },

  // 91. ASH-SHAMS
  {
    id: 91,
    name: "Ash-Shams",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "وَٱلشَّمۡسِ وَضُحَىٰهَا",
      "وَٱلۡقَمَرِ إِذَا تَلَىٰهَا",
      "وَٱلنَّهَارِ إِذَا جَلَّىٰهَا",
      "وَٱلَّيۡلِ إِذَا يَغۡشَىٰهَا",
      "وَٱلسَّمَآءِ وَمَا بَنَىٰهَا",
      "وَٱلۡأَرۡضِ وَمَا طَحَىٰهَآ",
      "وَنَفۡسٖ وَمَا سَوَّىٰهَا",
      "فَأَلۡهَمَهَا فُجُورَهَا وَتَقۡوَىٰهَا",
      "قَدۡ أَفۡلَحَ مَن زَكَّىٰهَا",
      "وَقَدۡ خَابَ مَن دَسَّىٰهَا",
      "كَذَّبَتۡ ثَمُودُ بِطَغۡوَىٰهَآ",
      "إِذِ ٱنۢبَعَثَ أَشۡقَىٰهَا",
      "فَقَالَ لَهُمۡ رَسُولُ ٱللَّهِ نَاقَةَ ٱللَّهِ وَسُقۡيَٰهَا",
      "فَكَذَّبُوهُ فَعَقَرُوهَا فَدَمۡدَمَ عَلَيۡهِمۡ رَبُّهُم بِذَنۢبِهِمۡ فَسَوَّىٰهَا",
      "وَلَا يَخَافُ عُقۡبَىٰهَا",
    ].join("\n"),
    phonetic: [
      "Wa-sh-shamsi wa ḍuḥāhā",
      "Wa-l-qamari idhā talāhā",
      "Wa-n-nahāri idhā jallāhā",
      "Wa-l-layli idhā yaghshāhā",
      "Wa-s-samāʾi wa mā banāhā",
      "Wa-l-arḍi wa mā ṭaḥāhā",
      "Wa-nafsin wa mā sawwāhā",
      "Fa-alhamahā fujūrahā wa taqwāhā",
      "Qad ʾaflaḥa man zakkāhā",
      "Wa qad khāba man dassāhā",
      "Kadhdhabat Thamūdu bi-ṭaghwāhā",
      "Idhi nbaʿatha ʾashqāhā",
      "Fa-qāla lahum rasūlu llāhi nāqata llāhi wa suqyāhā",
      "Fa-kadhdhabūhu fa-ʿaqarūhā fa-damdamā ʿalayhim rabbuhum bi-dhanbihim fa-sawwāhā",
      "Wa lā yakhāfu ʿuqbāhā",
    ].join("\n"),
    french: [
      "Par le soleil et sa lumière,",
      "par la lune qui le suit,",
      "par le jour qui le met en évidence,",
      "par la nuit qui le recouvre,",
      "par le ciel et Celui qui l’a construit,",
      "par la terre et Celui qui l’a étendue,",
      "par l’âme et Celui qui l’a équilibrée,",
      "et lui a inspiré son mal et sa piété.",
      "Réussit celui qui la purifie,",
      "et perd celui qui la corrompt.",
      "Thamud a démenti par excès de rébellion,",
      "quand le plus misérable d’entre eux se leva.",
      "Le Messager d’Allah leur dit : « La chamelle d’Allah et son droit à la boisson ». ",
      "Ils le démentirent et égorgèrent la chamelle ;",
      "leur Seigneur les anéantit pour leur péché et égalisa tout,",
      "sans craindre aucune suite.",
    ].join("\n"),
  },

  // 92. AL-LAYL
  {
    id: 92,
    name: "Al-Layl",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "وَٱلَّيۡلِ إِذَا يَغۡشَىٰ",
      "وَٱلنَّهَارِ إِذَا تَجَلَّىٰ",
      "وَمَا خَلَقَ ٱلذَّكَرَ وَٱلۡأُنثَىٰٓ",
      "إِنَّ سَعۡيَكُمۡ لَشَتَّىٰ",
      "فَأَمَّا مَنۡ أَعۡطَىٰ وَٱتَّقَىٰ",
      "وَصَدَّقَ بِٱلۡحُسۡنَىٰ",
      "فَسَنُيَسِّرُهُۥ لِلۡيُسۡرَىٰ",
      "وَأَمَّا مَنۢ بَخِلَ وَٱسۡتَغۡنَىٰ",
      "وَكَذَّبَ بِٱلۡحُسۡنَىٰ",
      "فَسَنُيَسِّرُهُۥ لِلۡعُسۡرَىٰ",
      "وَمَا يُغۡنِي عَنۡهُ مَالُهُۥٓ إِذَا تَرَدَّىٰ",
      "إِنَّ عَلَيۡنَا لَلۡهُدَىٰ",
      "وَإِنَّ لَنَا لَلۡأٓخِرَةَ وَٱلۡأُولَىٰ",
      "فَأَنذَرۡتُكُمۡ نَارٗا تَلَظَّىٰ",
      "لَا يَصۡلَىٰهَآ إِلَّا ٱلۡأَشۡقَى",
      "ٱلَّذِى كَذَّبَ وَتَوَلَّىٰ",
      "وَسَيُجَنَّبُهَا ٱلۡأَتۡقَى",
      "ٱلَّذِى يُؤۡتِي مَالَهُۥ يَتَزَكَّىٰ",
      "وَمَا لِأَحَدٍ عِندَهُۥ مِن نِّعۡمَةٖ تُجۡزَىٰٓ",
      "إِلَّا ٱبۡتِغَآءَ وَجۡهِ رَبِّهِ ٱلۡأَعۡلَىٰ",
      "وَلَسَوۡفَ يَرۡضَىٰ",
    ].join("\n"),
    phonetic: [
      "Wa-l-layli idhā yaghshā",
      "Wa-n-nahāri idhā tajallā",
      "Wa mā khalaqa dh-dhakara wa l-ʾunthā",
      "Inna saʿyakum la-shattā",
      "Fa-ammā man ʾaʿṭā wa-ttaqā",
      "Wa ṣaddaqa bi-l-ḥusnā",
      "Fa-sa-nuyassiruhu li-l-yusrā",
      "Wa ammā man bakhila wa-staghnā",
      "Wa kadhdhaba bi-l-ḥusnā",
      "Fa-sa-nuyassiruhu li-l-ʿusrā",
      "Wa mā yughnī ʿanhu māluhū idhā taraddā",
      "Inna ʿalaynā la-l-hudā",
      "Wa inna lanā la-l-ʾākhira wa l-ʾūlā",
      "Fa-andhartukum nāran talaẓẓā",
      "Lā yaṣlāhā ʾillā l-ʾashqā",
      "Alladhī kadhdhaba wa tawallā",
      "Wa sa-yujannabuhā l-ʾatqā",
      "Alladhī yuʾtī mālahū yatazakkā",
      "Wa mā li-ʾaḥadin ʿindahu min niʿmatin tujzā",
      "Illā btighāʾa wajhi rabbihi l-ʾaʿlā",
      "Wa la-sawfa yarḍā",
    ].join("\n"),
    french: [
      "Par la nuit quand elle enveloppe,",
      "par le jour quand il se manifeste,",
      "par Celui qui a créé le mâle et la femelle.",
      "Vos efforts sont certes divergents.",
      "Celui qui donne, craint Allah,",
      "et croit à la plus belle récompense,",
      "Nous lui faciliterons la voie de la facilité.",
      "Mais celui qui est avare, se croit autosuffisant",
      "et dément la plus belle récompense,",
      "Nous lui faciliterons la voie de la difficulté.",
      "Sa richesse ne lui servira à rien lorsqu’il tombera.",
      "À Nous revient la guidée,",
      "et à Nous appartiennent l’au-delà et l’ici-bas.",
      "Je vous avertis donc d’un feu ardent,",
      "où n’entrera que le plus malheureux,",
      "celui qui dément et tourne le dos,",
      "alors que le plus pieux en sera écarté,",
      "celui qui donne ses biens pour se purifier,",
      "sans rechercher une faveur en retour,",
      "mais seulement la Face de son Seigneur le Très-Haut,",
      "et il sera bientôt pleinement satisfait.",
    ].join("\n"),
  },

  // 93. AD-DUHA
  {
    id: 93,
    name: "Ad-Duha",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "وَٱلضُّحَىٰ",
      "وَٱلَّيۡلِ إِذَا سَجَىٰ",
      "مَا وَدَّعَكَ رَبُّكَ وَمَا قَلَىٰ",
      "وَلَلۡأٓخِرَةُ خَيۡرٞ لَّكَ مِنَ ٱلۡأُولَىٰ",
      "وَلَسَوۡفَ يُعۡطِيكَ رَبُّكَ فَتَرۡضَىٰٓ",
      "أَلَمۡ يَجِدۡكَ يَتِيمٗا فَـَٔاوَىٰ",
      "وَوَجَدَكَ ضَآلّٗا فَهَدَىٰ",
      "وَوَجَدَكَ عَآئِلٗا فَأَغۡنَىٰ",
      "فَأَمَّا ٱلۡيَتِيمَ فَلَا تَقۡهَرۡ",
      "وَأَمَّا ٱلسَّآئِلَ فَلَا تَنۡهَرۡ",
      "وَأَمَّا بِنِعۡمَةِ رَبِّكَ فَحَدِّثۡ",
    ].join("\n"),
    phonetic: [
      "Wa-ḍ-ḍuḥā",
      "Wa-l-layli idhā sajā",
      "Mā waddaʿaka rabbuka wa mā qalā",
      "Wa la-l-ʾākhiratu khayrun laka mina l-ʾūlā",
      "Wa la-sawfa yuʿṭīka rabbuka fa-tarḍā",
      "ʾA-lam yajidka yatīman fa-ʾāwā",
      "Wa wajadaka ḍāllan fa-hadā",
      "Wa wajadaka ʿāʾilan fa-aghnā",
      "Fa-ammā l-yatīma fa-lā taqhar",
      "Wa ammā s-sāʾila fa-lā tanhar",
      "Wa ammā bi-niʿmati rabbika fa-ḥaddith",
    ].join("\n"),
    french: [
      "Par le jour montant,",
      "et par la nuit lorsqu’elle s’apaise.",
      "Ton Seigneur ne t’a ni délaissé ni détesté.",
      "L’au-delà est meilleur pour toi que la première vie.",
      "Ton Seigneur te donnera bientôt, et tu seras satisfait.",
      "Ne t’a-t-Il pas trouvé orphelin ? Alors Il t’a recueilli.",
      "Ne t’a-t-Il pas trouvé égaré ? Alors Il t’a guidé.",
      "Ne t’a-t-Il pas trouvé dans le besoin ? Alors Il t’a enrichi.",
      "Quant à l’orphelin, ne le maltraite pas.",
      "Quant au demandeur, ne le repousse pas.",
      "Et parle des bienfaits de ton Seigneur.",
    ].join("\n"),
  },

  // 94. ASH-SHARH
  {
    id: 94,
    name: "Ash-Sharh",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ",
      "وَوَضَعْنَا عَنكَ وِزْرَكَ",
      "ٱلَّذِىٓ أَنقَضَ ظَهْرَكَ",
      "وَرَفَعْنَا لَكَ ذِكْرَكَ",
      "فَإِنَّ مَعَ ٱلۡعُسۡرِ يُسۡرًا",
      "إِنَّ مَعَ ٱلۡعُسۡرِ يُسۡرًا",
      "فَإِذَا فَرَغۡتَ فَٱنصَبۡ",
      "وَإِلَىٰ رَبِّكَ فَٱرۡغَب",
    ].join("\n"),
    phonetic: [
      "ʾA-lam nashraḥ laka ṣadrak",
      "Wa waḍaʿnā ʿanka wizrak",
      "Alladhī ʾanqaḍa ẓahrak",
      "Wa rafaʿnā laka dhikrak",
      "Fa-inna maʿa l-ʿusri yusrā",
      "Inna maʿa l-ʿusri yusrā",
      "Fa-idhā faraghta fa-nṣab",
      "Wa ʾilā rabbika fa-rghab",
    ].join("\n"),
    french: [
      "N’avons-Nous pas ouvert ta poitrine ?",
      "Et allégé le fardeau qui pesait sur ton dos,",
      "et élevé pour toi ta mention ?",
      "Certes, avec la difficulté est une facilité,",
      "avec la difficulté est bien une facilité.",
      "Quand tu te libères, consacre-toi avec ardeur,",
      "et tourne ton désir vers ton Seigneur.",
    ].join("\n"),
  },

  // 95. AT-TIN
  {
    id: 95,
    name: "At-Tin",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "وَٱلتِّينِ وَٱلزَّيۡتُونِ",
      "وَطُورِ سِينِينَ",
      "وَهَٰذَا ٱلۡبَلَدِ ٱلۡأَمِينِ",
      "لَقَدۡ خَلَقۡنَا ٱلۡإِنسَٰنَ فِىٓ أَحۡسَنِ تَقۡوِيمٍ",
      "ثُمَّ رَدَدۡنَٰهُ أَسۡفَلَ سَٰفِلِينَ",
      "إِلَّا ٱلَّذِينَ ءَامَنُوا۟ وَعَمِلُوا۟ ٱلصَّٰلِحَٰتِ فَلَهُمۡ أَجۡرٌ غَيۡرُ مَمۡنُونٍ",
      "فَمَا يُكَذِّبُكَ بَعۡدُ بِٱلدِّينِ",
      "أَلَيۡسَ ٱللَّهُ بِأَحۡكَمِ ٱلۡحَٰكِمِينَ",
    ].join("\n"),
    phonetic: [
      "Wa-t-tīni wa-z-zaytūn",
      "Wa ṭūri sīnīn",
      "Wa hādhā l-baladi l-ʾamīn",
      "La-qad khalaqnā l-ʾinsāna fī ʾaḥsani taqwīm",
      "Thumma radadnāhu ʾasfala sāfilīn",
      "ʾIllā lladhīna ʾāmanū wa ʿamilū ṣ-ṣāliḥāti fa-lahum ʾajrun ghayru mamnūn",
      "Fa-mā yukadhibuka baʿdu bi-d-dīn",
      "ʾA-laysa llāhu bi-ʾaḥkami l-ḥākimīn",
    ].join("\n"),
    french: [
      "Par le figuier et l’olivier,",
      "par le mont Sinaï,",
      "et par cette cité sûre.",
      "Nous avons créé l’homme dans la plus belle stature,",
      "puis Nous le ramenons au plus bas rang,",
      "sauf ceux qui croient et font de bonnes œuvres : pour eux, une récompense ininterrompue.",
      "Qu’est-ce qui te pousse encore à nier la rétribution ?",
      "Allah n’est-Il pas le plus sage des juges ?",
    ].join("\n"),
  },

  // 96. AL-ALAQ (résumé)
  {
    id: 96,
    name: "Al-Alaq",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "ٱقۡرَأۡ بِٱسۡمِ رَبِّكَ ٱلَّذِى خَلَقَ",
      "خَلَقَ ٱلۡإِنسَٰنَ مِنۡ عَلَقٍ",
      "ٱقۡرَأۡ وَرَبُّكَ ٱلۡأَكۡرَمُ",
      "ٱلَّذِى عَلَّمَ بِٱلۡقَلَمِ",
      "عَلَّمَ ٱلۡإِنسَٰنَ مَا لَمۡ يَعۡلَمۡ",
      "…",
      "كَلَّا لَا تُطِعۡهُ وَٱسۡجُدۡ وَٱقۡتَرِب۩",
    ].join("\n"),
    phonetic: [
      "Iqraʾ bi-smi rabbika lladhī khalaq",
      "Khalaqa l-ʾinsāna min ʿalaq",
      "Iqraʾ wa rabbuka l-ʾakram",
      "Alladhī ʿallama bi-l-qalam",
      "ʿAllama l-ʾinsāna mā lam yaʿlam",
      "…",
      "Kallā lā tuṭiʿhu wa-sjud wa-qtarib",
    ].join("\n"),
    french: [
      "Lis, au nom de ton Seigneur qui a créé,",
      "qui a créé l’homme d’une adhérence.",
      "Lis ! Ton Seigneur est le Très Noble,",
      "qui a enseigné par la plume,",
      "et a appris à l’homme ce qu’il ne savait pas.",
      "…",
      "Ne lui obéis pas ; prosterne-toi et rapproche-toi de ton Seigneur.",
    ].join("\n"),
  },

  // 97. AL-QADR
  {
    id: 97,
    name: "Al-Qadr",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "إِنَّآ أَنزَلۡنَٰهُ فِى لَيۡلَةِ ٱلۡقَدۡرِ",
      "وَمَآ أَدۡرَىٰكَ مَا لَيۡلَةُ ٱلۡقَدۡرِ",
      "لَيۡلَةُ ٱلۡقَدۡرِ خَيۡرٞ مِّنۡ أَلۡفِ شَهۡرٍ",
      "تَنَزَّلُ ٱلۡمَلَٰٓئِكَةُ وَٱلرُّوحُ فِيهَا بِإِذۡنِ رَبِّهِم مِّن كُلِّ أَمۡرٍ",
      "سَلَٰمٌ هِىَ حَتَّىٰ مَطۡلَعِ ٱلۡفَجۡرِ",
    ].join("\n"),
    phonetic: [
      "ʾInnā ʾanzalnāhu fī laylati l-qadr",
      "Wa mā ʾadrāka mā laylatu l-qadr",
      "Laylatu l-qadri khayrun min ʾalfi shahr",
      "Tanazzalu l-malāʾikatu wa-r-rūḥu fīhā bi-idhni rabbihim min kulli ʾamr",
      "Salāmun hiya ḥattā maṭlaʿi l-fajr",
    ].join("\n"),
    french: [
      "Nous avons fait descendre le Coran durant la Nuit de la Destinée.",
      "Et qui te fera comprendre ce qu’est la Nuit de la Destinée ?",
      "Elle est meilleure que mille mois.",
      "Les anges et l’Esprit y descendent, avec la permission de leur Seigneur, pour tout ordre.",
      "Elle est paix jusqu’à l’apparition de l’aube.",
    ].join("\n"),
  },

  // 98. AL-BAYYINA (résumé)
  {
    id: 98,
    name: "Al-Bayyina",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "لَمۡ يَكُنِ ٱلَّذِينَ كَفَرُوا۟ مِنۡ أَهۡلِ ٱلۡكِتَٰبِ وَٱلۡمُشۡرِكِينَ مُنفَكِّينَ حَتَّىٰ تَأۡتِيَهُمُ ٱلۡبَيِّنَةُ",
      "…",
      "جَزَآؤُهُمۡ عِندَ رَبِّهِمۡ جَنَّٰتُ عَدۡنٖ تَجۡرِى مِن تَحۡتِهَا ٱلۡأَنۡهَٰرُ خَٰلِدِينَ فِيهَآ أَبَدٗاۖ رَّضِىَ ٱللَّهُ عَنۡهُمۡ وَرَضُوا۟ عَنۡهُۚ ذَٰلِكَ لِمَنۡ خَشِىَ رَبَّهُۥ",
    ].join("\n"),
    phonetic: [
      "Lam yakuni lladhīna kafarū min ʾahli l-kitābi wa-l-mushrikīna munfakkīna ḥattā taʾtiyahumu l-bayyinah",
      "…",
      "Jazāʾuhum ʿinda rabbihim jannātu ʿadnin tajrī min taḥtihā l-ʾanhāru khālidīna fīhā ʾabadā, raḍiya llāhu ʿanhum wa raḍū ʿanhu, dhālika li-man khashiya rabbah",
    ].join("\n"),
    french: [
      "Les mécréants parmi les gens du Livre et les associateurs ne cessaient de diverger jusqu’à ce que leur parvienne la Preuve claire.",
      "…",
      "Leur récompense auprès de leur Seigneur sera des jardins d’Éden, sous lesquels coulent des ruisseaux, où ils demeureront pour toujours. Allah les agréera et ils L’agréeront : cela est pour celui qui craint son Seigneur.",
    ].join("\n"),
  },

  // 99. AZ-ZALZALA
  {
    id: 99,
    name: "Az-Zalzala",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "إِذَا زُلۡزِلَتِ ٱلۡأَرۡضُ زِلۡزَالَهَا",
      "وَأَخۡرَجَتِ ٱلۡأَرۡضُ أَثۡقَالَهَا",
      "وَقَالَ ٱلۡإِنسَٰنُ مَا لَهَا",
      "يَوۡمَئِذٖ تُحَدِّثُ أَخۡبَارَهَا",
      "بِأَنَّ رَبَّكَ أَوۡحَىٰ لَهَا",
      "يَوۡمَئِذٖ يَصۡدُرُ ٱلنَّاسُ أَشۡتَاتٗا لِّيُرَوۡا۟ أَعۡمَٰلَهُمۡ",
      "فَمَن يَعۡمَلۡ مِثۡقَالَ ذَرَّةٍ خَيۡرٗا يَرَهُۥ",
      "وَمَن يَعۡمَلۡ مِثۡقَالَ ذَرَّةٍ شَرّٗا يَرَهُۥ",
    ].join("\n"),
    phonetic: [
      "Idhā zulzilati l-ʾarḍu zilzālahā",
      "Wa ʾakhrajati l-ʾarḍu ʾathqālahā",
      "Wa qāla l-ʾinsānu mā lahā",
      "Yawmaʾidhin tuḥaddithu ʾakhbārahā",
      "Bi-ʾanna rabbaka ʾawḥā lahā",
      "Yawmaʾidhin yaṣduru n-nāsu ʾashtātan li-yuraw ʾaʿmālahum",
      "Fa-man yaʿmal mithqāla dharratin khayran yarah",
      "Wa man yaʿmal mithqāla dharratin sharran yarah",
    ].join("\n"),
    french: [
      "Quand la terre sera ébranlée de son tremblement,",
      "qu’elle aura fait sortir ses fardeaux,",
      "et que l’homme dira : « Qu’a-t-elle ? ».",
      "Ce jour-là, elle racontera ses informations,",
      "car ton Seigneur lui aura donné révélation.",
      "Ce jour-là, les gens sortiront par groupes pour voir leurs œuvres.",
      "Quiconque aura fait le poids d’un atome de bien le verra,",
      "et quiconque aura fait le poids d’un atome de mal le verra.",
    ].join("\n"),
  },

  // 100. AL-ADIYAT (résumé)
  {
    id: 100,
    name: "Al-Adiyat",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "وَٱلۡعَٰدِيَٰتِ ضَبۡحٗا",
      "فَٱلۡمُورِيَٰتِ قَدۡحٗا",
      "فَٱلۡمُغِيرَٰتِ صُبۡحٗا",
      "…",
      "إِنَّ رَبَّهُم بِهِمۡ يَوۡمَئِذٖ لَّخَبِيرُۢ",
    ].join("\n"),
    phonetic: [
      "Wa l-ʿādiyāti ḍabḥā",
      "Fa-l-mūriyāti qadḥā",
      "Fa-l-mughīrāti ṣubḥā",
      "…",
      "ʾInna rabbahum bihim yawmaʾidhin la-khabīr",
    ].join("\n"),
    french: [
      "Par les coursiers qui galopent en haletant,",
      "qui font jaillir des étincelles,",
      "et attaquent à l’aube,",
      "…",
      "En ce jour-là, leur Seigneur sera parfaitement informé de ce qu’ils auront fait.",
    ].join("\n"),
  },

  // 101. AL-QARIA
  {
    id: 101,
    name: "Al-Qari'a",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "ٱلۡقَارِعَةُ",
      "مَا ٱلۡقَارِعَةُ",
      "وَمَآ أَدۡرَىٰكَ مَا ٱلۡقَارِعَةُ",
      "يَوۡمَ يَكُونُ ٱلنَّاسُ كَٱلۡفَرَاشِ ٱلۡمَبۡثُوثِ",
      "وَتَكُونُ ٱلۡجِبَالُ كَٱلۡعِهۡنِ ٱلۡمَنفُوشِ",
      "فَأَمَّا مَن ثَقُلَتۡ مَوَٰزِينُهُۥ",
      "فَهُوَ فِى عِيشَةٖ رَّاضِيَةٖ",
      "وَأَمَّا مَنۡ خَفَّتۡ مَوَٰزِينُهُۥ",
      "فَأُمُّهُۥ هَاوِيَةٞ",
      "وَمَآ أَدۡرَىٰكَ مَا هِيَهۡ",
      "نَارٌ حَامِيَةُۢ",
    ].join("\n"),
    phonetic: [
      "Al-qāriʿah",
      "Mā l-qāriʿah",
      "Wa mā ʾadrāka mā l-qāriʿah",
      "Yawma yakūnu n-nāsu ka-l-farāshi l-mabthūth",
      "Wa takūnu l-jibālu ka-l-ʿihni l-manfūsh",
      "Fa-ammā man thaqulat mawāzīnuh",
      "Fa-huwa fī ʿīshatin rāḍiyah",
      "Wa ammā man khaffat mawāzīnuh",
      "Fa-ummuhu hāwiyah",
      "Wa mā ʾadrāka mā hiyah",
      "Nārun ḥāmiyah",
    ].join("\n"),
    french: [
      "Le Fracas !",
      "Qu’est-ce que le Fracas ?",
      "Le jour où les gens seront comme des papillons éparpillés,",
      "et les montagnes comme de la laine cardée.",
      "Celui dont la balance sera lourde vivra une vie agréable,",
      "et celui dont la balance sera légère aura pour refuge un gouffre ardent :",
      "un feu brûlant.",
    ].join("\n"),
  },

  // 102. AT-TAKATHUR
  {
    id: 102,
    name: "At-Takathur",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "أَلۡهَىٰكُمُ ٱلتَّكَاثُرُ",
      "حَتَّىٰ زُرۡتُمُ ٱلۡمَقَابِرَ",
      "كَلَّا سَوۡفَ تَعۡلَمُونَ",
      "ثُمَّ كَلَّا سَوۡفَ تَعۡلَمُونَ",
      "كَلَّا لَوۡ تَعۡلَمُونَ عِلۡمَ ٱلۡيَقِينِ",
      "لَتَرَوُنَّ ٱلۡجَحِيمَ",
      "ثُمَّ لَتَرَوُنَّهَا عَيۡنَ ٱلۡيَقِينِ",
      "ثُمَّ لَتُسۡـَٔلُنَّ يَوۡمَئِذٍ عَنِ ٱلنَّعِيمِ",
    ].join("\n"),
    phonetic: [
      "ʾAlhākumu t-takāthur",
      "Ḥattā zurtumu l-maqābir",
      "Kallā sawfa taʿlamūn",
      "Thumma kallā sawfa taʿlamūn",
      "Kallā law taʿlamūna ʿilma l-yaqīn",
      "La-tarawunna l-jaḥīm",
      "Thumma la-tarawunnahā ʿayna l-yaqīn",
      "Thumma la-tusʾalunna yawmaʾidhin ʿani n-naʿīm",
    ].join("\n"),
    french: [
      "La course aux richesses vous distrait,",
      "jusqu’à ce que vous visitiez les tombes.",
      "Non ! Vous saurez bientôt.",
      "Si vous saviez avec certitude,",
      "vous verriez assurément la Fournaise ;",
      "vous la verrez de l’œil de la certitude,",
      "puis, ce jour-là, vous serez interrogés sur les bienfaits.",
    ].join("\n"),
  },

  // 103. AL-ASR
  {
    id: 103,
    name: "Al-Asr",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "وَٱلۡعَصۡرِ",
      "إِنَّ ٱلۡإِنسَٰنَ لَفِى خُسۡرٍ",
      "إِلَّا ٱلَّذِينَ ءَامَنُوا۟ وَعَمِلُوا۟ ٱلصَّٰلِحَٰتِ وَتَوَاصَوۡا۟ بِٱلۡحَقِّ وَتَوَاصَوۡا۟ بِٱلصَّبۡرِ",
    ].join("\n"),
    phonetic: [
      "Wa l-ʿaṣr",
      "Inna l-ʾinsāna la-fī khusr",
      "ʾIllā lladhīna ʾāmanū wa ʿamilū ṣ-ṣāliḥāti wa tawāṣaw bi-l-ḥaqqi wa tawāṣaw bi-ṣ-ṣabr",
    ].join("\n"),
    french: [
      "Par le Temps,",
      "l’homme est certes en perdition,",
      "sauf ceux qui croient, accomplissent de bonnes œuvres,",
      "se recommandent mutuellement la vérité et se recommandent la patience.",
    ].join("\n"),
  },

  // 104. AL-HUMAZA
  {
    id: 104,
    name: "Al-Humaza",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "وَيْلٌ لِّكُلِّ هُمَزَةٍ لُّمَزَةٍ",
      "ٱلَّذِى جَمَعَ مَالٗا وَعَدَّدَهُۥ",
      "يَحۡسَبُ أَنَّ مَالَهُۥٓ أَخۡلَدَهُۥ",
      "كَلَّاۖ لَيُنبَذَنَّ فِى ٱلۡحُطَمَةِ",
      "وَمَآ أَدۡرَىٰكَ مَا ٱلۡحُطَمَةُ",
      "نَارُ ٱللَّهِ ٱلۡمُوقَدَةُ",
      "ٱلَّتِى تَطَّلِعُ عَلَى ٱلۡأَفۡـِٔدَةِ",
      "إِنَّهَا عَلَيۡهِم مُّؤۡصَدَةٞ",
      "فِى عَمَدٍ مُّمَدَّدَةِۭ",
    ].join("\n"),
    phonetic: [
      "Waylun li-kulli humazatin lumazah",
      "Alladhī jamaʿa mālan wa ʿaddadah",
      "Yaḥsabu ʾanna mālahū ʾakhladah",
      "Kallā la-yunbadhanna fī l-ḥuṭamah",
      "Wa mā ʾadrāka mā l-ḥuṭamah",
      "Nāru llāhi l-mūqadah",
      "Allatī taṭṭaliʿu ʿalā l-ʾafʾidah",
      "ʾInnahā ʿalayhim muʾṣadah",
      "Fī ʿamadin mumaddadah",
    ].join("\n"),
    french: [
      "Malheur à tout calomniateur diffamateur,",
      "qui amasse une richesse et la compte,",
      "pensant que sa fortune le rendra immortel.",
      "Non ! Il sera jeté dans la Broyeuse :",
      "le Feu d’Allah, attisé,",
      "qui atteint les cœurs,",
      "se refermant sur eux,",
      "dans des colonnes dressées.",
    ].join("\n"),
  },

  // 105. AL-FIL
  {
    id: 105,
    name: "Al-Fil",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "أَلَمۡ تَرَ كَيۡفَ فَعَلَ رَبُّكَ بِأَصۡحَٰبِ ٱلۡفِيلِ",
      "أَلَمۡ يَجۡعَلۡ كَيۡدَهُمۡ فِى تَضۡلِيلٍ",
      "وَأَرۡسَلَ عَلَيۡهِمۡ طَيۡرًا أَبَابِيلَ",
      "تَرۡمِيهِم بِحِجَارَةٖ مِّن سِجِّيلٍ",
      "فَجَعَلَهُمۡ كَعَصۡفٍ مَّأۡكُولِۭ",
    ].join("\n"),
    phonetic: [
      "ʾA-lam tara kayfa faʿala rabbuka bi-ʾaṣḥābi l-fīl",
      "ʾA-lam yajʿal kaydahum fī taḍlīl",
      "Wa ʾarsala ʿalayhim ṭayran ʾabābīl",
      "Tarmīhim bi-ḥijāratin min sijjīl",
      "Fa-jaʿalahum ka-ʿaṣfin maʾkūl",
    ].join("\n"),
    french: [
      "N’as-tu pas vu comment ton Seigneur a agi envers les gens de l’Éléphant ?",
      "Il a rendu leur complot vain,",
      "envoyant contre eux des oiseaux par volées,",
      "qui lançaient sur eux des pierres d’argile dure,",
      "et Il les a rendus semblables à de la paille mangée.",
    ].join("\n"),
  },

  // 106. QURAYSH
  {
    id: 106,
    name: "Quraysh",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "لِإِيلَٰفِ قُرَيۡشٍ",
      "إِۦلَٰفِهِمۡ رِحۡلَةَ ٱلشِّتَآءِ وَٱلصَّيۡفِ",
      "فَلۡيَعۡبُدُوا۟ رَبَّ هَٰذَا ٱلۡبَيۡتِ",
      "ٱلَّذِىٓ أَطۡعَمَهُم مِّن جُوعٍ وَءَامَنَهُم مِّنۡ خَوۡفِۭ",
    ].join("\n"),
    phonetic: [
      "Li-ʾīlāfi quraysh",
      "ʾĪlāfihim riḥlata sh-shitāʾi wa ṣ-ṣayf",
      "Fa-l-yaʿbudū rabba hādhā l-bayt",
      "Alladhī ʾaṭʿamahum min jūʿin wa ʾāmanahum min khawf",
    ].join("\n"),
    french: [
      "En raison des alliances de Quraysh,",
      "leurs voyages d’hiver et d’été,",
      "qu’ils adorent donc le Seigneur de cette Maison,",
      "qui les a nourris contre la faim et rassurés contre la peur.",
    ].join("\n"),
  },

  // 107. AL-MA'UN
  {
    id: 107,
    name: "Al-Ma'un",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "أَرَءَيۡتَ ٱلَّذِى يُكَذِّبُ بِٱلدِّينِ",
      "فَذَٰلِكَ ٱلَّذِى يَدُعُّ ٱلۡيَتِيمَ",
      "وَلَا يَحُضُّ عَلَىٰ طَعَامِ ٱلۡمِسۡكِينِ",
      "فَوَيۡلٞ لِّلۡمُصَلِّينَ",
      "ٱلَّذِينَ هُمۡ عَن صَلَاتِهِمۡ سَاهُونَ",
      "ٱلَّذِينَ هُمۡ يُرَآءُونَ",
      "وَيَمۡنَعُونَ ٱلۡمَاعُونَ",
    ].join("\n"),
    phonetic: [
      "ʾA-raʾayta lladhī yukadhibu bi-d-dīn",
      "Fa-dhālika lladhī yaduʿʿu l-yatīm",
      "Wa lā yaḥuḍḍu ʿalā ṭaʿāmi l-miskīn",
      "Fa-waylun li-l-muṣallīn",
      "Alladhīna hum ʿan ṣalātihim sāhūn",
      "Alladhīna hum yurāʾūn",
      "Wa yamnaʿūna l-māʿūn",
    ].join("\n"),
    french: [
      "As-tu vu celui qui traite de mensonge la rétribution ?",
      "C’est celui qui repousse l’orphelin,",
      "et n’encourage pas à nourrir le pauvre.",
      "Malheur donc à ceux qui prient,",
      "tout en étant négligents à l’égard de leur prière,",
      "qui ne prient que pour être vus,",
      "et refusent la moindre aide.",
    ].join("\n"),
  },

  // 108. AL-KAWTHAR
  {
    id: 108,
    name: "Al-Kawthar",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "إِنَّآ أَعۡطَيۡنَٰكَ ٱلۡكَوۡثَرَ",
      "فَصَلِّ لِرَبِّكَ وَٱنۡحَرۡ",
      "إِنَّ شَانِئَكَ هُوَ ٱلۡأَبۡتَرُ",
    ].join("\n"),
    phonetic: [
      "ʾInnā ʾaʿṭaynāka l-kawthar",
      "Fa-ṣalli li-rabbika wa-nḥar",
      "ʾInna shāniʾaka huwa l-ʾabtar",
    ].join("\n"),
    french: [
      "Nous t’avons certes accordé l’Abondance.",
      "Accomplis donc la prière pour ton Seigneur et sacrifie.",
      "Celui qui te hait sera, lui, sans postérité.",
    ].join("\n"),
  },

  // 109. AL-KAFIRUN
  {
    id: 109,
    name: "Al-Kafirun",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "قُلۡ يَٰٓأَيُّهَا ٱلۡكَٰفِرُونَ",
      "لَآ أَعۡبُدُ مَا تَعۡبُدُونَ",
      "وَلَآ أَنتُمۡ عَٰبِدُونَ مَآ أَعۡبُدُ",
      "وَلَآ أَنَا۠ عَابِدٞ مَّا عَبَدتُّمۡ",
      "وَلَآ أَنتُمۡ عَٰبِدُونَ مَآ أَعۡبُدُ",
      "لَكُمۡ دِينُكُمۡ وَلِىَ دِينِ",
    ].join("\n"),
    phonetic: [
      "Qul yā ʾayyuhā l-kāfirūn",
      "Lā ʾaʿbudu mā taʿbudūn",
      "Wa lā ʾantum ʿābidūna mā ʾaʿbud",
      "Wa lā ʾanā ʿābidun mā ʿabattum",
      "Wa lā ʾantum ʿābidūna mā ʾaʿbud",
      "Lakum dīnukum wa liya dīn",
    ].join("\n"),
    french: [
      "Dis : « Ô vous les mécréants !",
      "Je n’adore pas ce que vous adorez,",
      "et vous n’êtes pas adorateurs de ce que j’adore.",
      "Je ne suis pas adorateur de ce que vous avez adoré,",
      "et vous n’êtes pas adorateurs de ce que j’adore.",
      "À vous votre religion, et à moi ma religion. »",
    ].join("\n"),
  },

  // 110. AN-NASR
  {
    id: 110,
    name: "An-Nasr",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "إِذَا جَآءَ نَصۡرُ ٱللَّهِ وَٱلۡفَتۡحُ",
      "وَرَأَيۡتَ ٱلنَّاسَ يَدۡخُلُونَ فِى دِينِ ٱللَّهِ أَفۡوَاجٗا",
      "فَسَبِّحۡ بِحَمۡدِ رَبِّكَ وَٱسۡتَغۡفِرۡهُۚ إِنَّهُۥ كَانَ تَوَّابَۢا",
    ].join("\n"),
    phonetic: [
      "Idhā jāʾa naṣru llāhi wa l-fatḥ",
      "Wa raʾayta n-nāsa yadkhulūna fī dīni llāhi ʾafwājā",
      "Fa-sabbiḥ bi-ḥamdi rabbika wa-staghfirh, ʾinnahū kāna tawwābā",
    ].join("\n"),
    french: [
      "Lorsque vient le secours d’Allah et la victoire,",
      "et que tu vois les gens entrer en foule dans la religion d’Allah,",
      "glorifie ton Seigneur par Sa louange et implore Son pardon. Il est Grand Accueillant au repentir.",
    ].join("\n"),
  },

  // 111. AL-MASAD
  {
    id: 111,
    name: "Al-Masad",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "تَبَّتۡ يَدَآ أَبِى لَهَبٖ وَتَبَّ",
      "مَآ أَغۡنَىٰ عَنۡهُ مَالُهُۥ وَمَا كَسَبَ",
      "سَيَصۡلَىٰ نَارٗا ذَاتَ لَهَبٍ",
      "وَٱمۡرَأَتُهُۥ حَمَّالَةَ ٱلۡحَطَبِ",
      "فِى جِيدِهَا حَبۡلٞ مِّن مَّسَدِۭ",
    ].join("\n"),
    phonetic: [
      "Tabbat yadā ʾabī lahabin wa tabb",
      "Mā ʾaghnā ʿanhu māluhū wa mā kasab",
      "Sa-yaṣlā nāran dhāta lahab",
      "Wa mraʾatuhu ḥammālata l-ḥaṭab",
      "Fī jīdihā ḥablun min masad",
    ].join("\n"),
    french: [
      "Que périssent les deux mains d’Abū Lahab et que lui-même périsse.",
      "Sa richesse et tout ce qu’il a acquis ne lui servent de rien.",
      "Il brûlera dans un feu plein de flammes,",
      "ainsi que sa femme, la porteuse de bois,",
      "ayant à son cou une corde de fibres.",
    ].join("\n"),
  },

  // 112. AL-IKHLAS
  {
    id: 112,
    name: "Al-Ikhlas",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "قُلۡ هُوَ ٱللَّهُ أَحَدٌ",
      "ٱللَّهُ ٱلصَّمَدُ",
      "لَمۡ يَلِدۡ وَلَمۡ يُولَدۡ",
      "وَلَمۡ يَكُن لَّهُۥ كُفُوًا أَحَدُۢ",
    ].join("\n"),
    phonetic: [
      "Qul huwa llāhu ʾaḥad",
      "Allāhu ṣ-ṣamad",
      "Lam yalid wa lam yūlad",
      "Wa lam yakun lahū kufuwan ʾaḥad",
    ].join("\n"),
    french: [
      "Dis : « Il est Allah, Unique,",
      "Allah, Le Parfait vers qui tout se tourne.",
      "Il n’a pas engendré et n’a pas été engendré,",
      "et nul n’est égal à Lui. »",
    ].join("\n"),
  },

  // 113. AL-FALAQ
  {
    id: 113,
    name: "Al-Falaq",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "قُلۡ أَعُوذُ بِرَبِّ ٱلۡفَلَقِ",
      "مِن شَرِّ مَا خَلَقَ",
      "وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ",
      "وَمِن شَرِّ ٱلنَّفَّٰثَٰتِ فِى ٱلۡعُقَدِ",
      "وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ",
    ].join("\n"),
    phonetic: [
      "Qul ʾaʿūdhu bi-rabbi l-falaq",
      "Min sharri mā khalaq",
      "Wa min sharri ghāsiqin idhā waqab",
      "Wa min sharri n-naffāthāti fī l-ʿuqad",
      "Wa min sharri ḥāsidin idhā ḥasad",
    ].join("\n"),
    french: [
      "Dis : « Je cherche protection auprès du Seigneur de l’aube naissante,",
      "contre le mal de ce qu’Il a créé,",
      "contre le mal de l’obscurité quand elle s’épaissit,",
      "contre le mal de celles qui soufflent sur les nœuds,",
      "et contre le mal de l’envieux lorsqu’il envie. »",
    ].join("\n"),
  },

  // 114. AN-NAS
  {
    id: 114,
    name: "An-Nas",
    arabic: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "قُلۡ أَعُوذُ بِرَبِّ ٱلنَّاسِ",
      "مَلِكِ ٱلنَّاسِ",
      "إِلَٰهِ ٱلنَّاسِ",
      "مِن شَرِّ ٱلۡوَسۡوَاسِ ٱلۡخَنَّاسِ",
      "ٱلَّذِى يُوَسۡوِسُ فِى صُدُورِ ٱلنَّاسِ",
      "مِنَ ٱلۡجِنَّةِ وَٱلنَّاسِ",
    ].join("\n"),
    phonetic: [
      "Qul ʾaʿūdhu bi-rabbi n-nās",
      "Maliki n-nās",
      "ʾIlāhi n-nās",
      "Min sharri l-waswāsi l-khannās",
      "Alladhī yuwaswisu fī ṣudūri n-nās",
      "Mina l-jinnati wa n-nās",
    ].join("\n"),
    french: [
      "Dis : « Je cherche protection auprès du Seigneur des hommes,",
      "le Souverain des hommes,",
      "le Dieu des hommes,",
      "contre le mal du tentateur furtif,",
      "qui insuffle le mal dans les poitrines des hommes,",
      "qu’il soit d’entre les djinns ou les humains. »",
    ].join("\n"),
  },
];

export default function ApprendreLeCoranScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const [isDark, setIsDark] = useState(false);

  const bgColor = isDark ? "#020617" : "rgb(222,241,237)";
  const cardColor = isDark ? "#020617" : "#ffffff";
  const borderColor = isDark ? "#1f2937" : "#d1d5db";
  const titleColor = isDark ? "#facc15" : "#111827";
  const textColor = isDark ? "#e5e7eb" : "#111827";
  const subTextColor = isDark ? "#9ca3af" : "#4b5563";

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: bgColor }]}
      edges={["top", "left", "right"]}
    >
      <View style={[styles.page, { backgroundColor: bgColor }]}>
        {/* Header */}
        <View
          style={[
            styles.header,
            {
              backgroundColor: cardColor,
              borderBottomColor: borderColor,
              paddingTop: (insets.top || 0) + 8, // espace supplémentaire vers le bas
            },
          ]}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.headerLeft}
          >
            <Text style={[styles.backText, { color: textColor }]}>◀ Retour</Text>
          </TouchableOpacity>

          <Text style={[styles.headerTitle, { color: titleColor }]}>
            Apprendre le Coran
          </Text>

          <TouchableOpacity
            onPress={() => setIsDark((prev) => !prev)}
            style={styles.headerRight}
          >
            <Text style={[styles.modeText, { color: textColor }]}>
              {isDark ? "Mode clair" : "Mode sombre"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Contenu */}
        <View
          style={[
            styles.contentWrapper,
            isTablet && { maxWidth: 720, alignSelf: "center", width: "100%" },
          ]}
        >
          <ScrollView
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: (insets.bottom || 16) + 24 },
            ]}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={[styles.introText, { color: subTextColor }]}>
              Fatiha et sourates 90 à 114 en arabe, français et phonétique pour
              réviser et mémoriser.
            </Text>

            {SURAS.map((sura) => (
              <View
                key={sura.id}
                style={[
                  styles.surahCard,
                  { backgroundColor: cardColor, borderColor },
                ]}
              >
                <Text style={[styles.surahTitle, { color: titleColor }]}>
                  {sura.id}. {sura.name}
                </Text>

                <Text style={[styles.sectionLabel, { color: subTextColor }]}>
                  Arabe
                </Text>
                <Text style={[styles.arabicText, { color: textColor }]}>
                  {sura.arabic}
                </Text>

                <Text style={[styles.sectionLabel, { color: subTextColor }]}>
                  Français
                </Text>
                <Text style={[styles.frenchText, { color: textColor }]}>
                  {sura.french}
                </Text>

                <Text style={[styles.sectionLabel, { color: subTextColor }]}>
                  Phonétique
                </Text>
                <Text style={[styles.phoneticText, { color: textColor }]}>
                  {sura.phonetic}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    alignItems: "center",
  },
  headerLeft: {
    paddingRight: 8,
    paddingVertical: 4,
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "800",
  },
  headerRight: {
    paddingLeft: 8,
    paddingVertical: 4,
  },
  backText: {
    fontSize: 14,
    fontWeight: "600",
  },
  modeText: {
    fontSize: 12,
    fontWeight: "500",
  },
  contentWrapper: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  introText: {
    fontSize: 14,
    marginBottom: 16,
    textAlign: "center",
  },
  surahCard: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 12,
    marginBottom: 12,
  },
  surahTitle: {
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 8,
    textAlign: "center",
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 4,
    marginBottom: 2,
    textDecorationLine: "underline",
  },
  arabicText: {
    fontSize: 18,
    textAlign: "right",
    lineHeight: 28,
  },
  frenchText: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 2,
  },
  phoneticText: {
    fontSize: 13,
    fontStyle: "italic",
    lineHeight: 19,
    marginTop: 2,
  },
});
