// app/jeux/quiz-islam.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  useWindowDimensions,
  Share,
  Alert,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as Linking from "expo-linking";

type Difficulty = "facile" | "moyen" | "difficile";

type QuizCategoryId =
  | "pilliers-islam"
  | "pilliers-foi"
  | "coran"
  | "sira"
  | "noms-allah"
  | "anges"
  | "livres-reveles"
  | "prophetes"
  | "jour-dernier"
  | "destin"
  | "bonnes-manieres"
  | "priere-generale"
  | "jeune-ramadan"
  | "zakah-generale"
  | "hajj-generale"
  | "histoires-coran"
  | "sourates-connues"
  | "duaas-coran"
  | "famille-prophete"
  | "mosquees-sacrees";

type QuizCategory = {
  id: QuizCategoryId;
  title: string;
  description: string;
  questionCount: number;
};

type QuizQuestion = {
  id: string;
  categoryId: QuizCategoryId;
  question: string;
  choices: string[];
  correctIndex: number;
  difficulty: Difficulty;
  explanation?: string;
};

/**
 * 20 catégories
 */
const QUIZ_CATEGORIES: QuizCategory[] = [
  {
    id: "pilliers-islam",
    title: "Les 5 piliers de l'Islam",
    description: "Principes de base, reconnus par toutes les écoles.",
    questionCount: 15,
  },
  {
    id: "pilliers-foi",
    title: "Les 6 piliers de la foi",
    description: "Croyance en Allah, Ses anges, Ses Livres, Ses Messagers...",
    questionCount: 15,
  },
  {
    id: "coran",
    title: "Le Coran",
    description: "Questions générales sur le Coran.",
    questionCount: 15,
  },
  {
    id: "sira",
    title: "Vie du Prophète ﷺ",
    description: "Grandes lignes de la Sîra.",
    questionCount: 15,
  },
  {
    id: "noms-allah",
    title: "Noms et attributs d'Allah",
    description: "Noms les plus connus (sans entrer dans les divergences).",
    questionCount: 15,
  },
  {
    id: "anges",
    title: "Les anges",
    description: "Noms et rôles de certains anges.",
    questionCount: 15,
  },
  {
    id: "livres-reveles",
    title: "Les Livres révélés",
    description: "Coran, Tawrah, Injil, Zabur, etc.",
    questionCount: 15,
  },
  {
    id: "prophetes",
    title: "Les prophètes",
    description: "Prophètes mentionnés dans le Coran.",
    questionCount: 15,
  },
  {
    id: "jour-dernier",
    title: "Jour dernier",
    description: "Croyance au Jour de la Résurrection.",
    questionCount: 15,
  },
  {
    id: "destin",
    title: "Destin (Qadar)",
    description: "Notions générales sur le destin.",
    questionCount: 15,
  },
  {
    id: "bonnes-manieres",
    title: "Bonnes manières",
    description: "Comportement, respect, sincérité.",
    questionCount: 15,
  },
  {
    id: "priere-generale",
    title: "Prière (principes)",
    description: "Obligation de la prière, sans détails controversés.",
    questionCount: 15,
  },
  {
    id: "jeune-ramadan",
    title: "Jeûne de Ramadan",
    description: "Statut général et sagesse du jeûne.",
    questionCount: 15,
  },
  {
    id: "zakah-generale",
    title: "Zakat (principes)",
    description: "Principe de l'aumône légale (sans détails de calcul).",
    questionCount: 15,
  },
  {
    id: "hajj-generale",
    title: "Hajj (principes)",
    description: "Principe du pèlerinage.",
    questionCount: 15,
  },
  {
    id: "histoires-coran",
    title: "Histoires du Coran",
    description: "Histoires prophétiques citées dans le Coran.",
    questionCount: 15,
  },
  {
    id: "sourates-connues",
    title: "Sourates connues",
    description: "Informations sur des sourates très récitées.",
    questionCount: 15,
  },
  {
    id: "duaas-coran",
    title: "Dou'as du Coran",
    description: "Invocations présentes dans le Coran.",
    questionCount: 15,
  },
  {
    id: "famille-prophete",
    title: "Famille du Prophète ﷺ",
    description: "Certaines épouses et enfants du Prophète ﷺ.",
    questionCount: 15,
  },
  {
    id: "mosquees-sacrees",
    title: "Mosquées sacrées",
    description: "Al-Masjid al-Harâm, Al-Masjid an-Nabawî, Al-Aqsâ.",
    questionCount: 15,
  },
];

/**
 * Questions complètes pour les 20 catégories (15 questions chacune)
 */
const QUIZ_QUESTIONS: QuizQuestion[] = [
  // ============================================================================
  // === LES 5 PILIERS DE L'ISLAM (15 questions) ===
  // ============================================================================
  // --- Facile (5) ---
  {
    id: "pi-f-1",
    categoryId: "pilliers-islam",
    difficulty: "facile",
    question: "Combien de piliers comporte l'Islam ?",
    choices: ["3", "4", "5", "6"],
    correctIndex: 2,
    explanation: "Les 5 piliers : attestation, prière, zakat, jeûne de Ramadan, pèlerinage pour qui en a les moyens.",
  },
  {
    id: "pi-f-2",
    categoryId: "pilliers-islam",
    difficulty: "facile",
    question: "Le jeûne de Ramadan est :",
    choices: ["Recommandé mais pas obligatoire", "Un pilier de l'Islam", "Interdit", "Seulement pour les savants"],
    correctIndex: 1,
  },
  {
    id: "pi-f-3",
    categoryId: "pilliers-islam",
    difficulty: "facile",
    question: "La prière obligatoire (salat) doit être accomplie :",
    choices: ["Une fois par semaine", "Une fois par jour", "Cinq fois par jour", "Seulement pendant Ramadan"],
    correctIndex: 2,
  },
  {
    id: "pi-f-4",
    categoryId: "pilliers-islam",
    difficulty: "facile",
    question: "Quel pilier concerne l'aumône légale ?",
    choices: ["Zakat", "Sawm", "Hajj", "Shahada"],
    correctIndex: 0,
  },
  {
    id: "pi-f-5",
    categoryId: "pilliers-islam",
    difficulty: "facile",
    question: "La phrase « lâ ilâha illa Allah, Mouhammad rasûl Allah » est :",
    choices: ["Une poésie", "La shahada (attestation de foi)", "Une sourate", "Une invocation facultative"],
    correctIndex: 1,
  },
  // --- Moyen (5) ---
  {
    id: "pi-m-1",
    categoryId: "pilliers-islam",
    difficulty: "moyen",
    question: "Parmi ces actes, lequel n'est pas un des cinq piliers de l'Islam ?",
    choices: ["Accomplir les cinq prières quotidiennes", "Jeûner le mois de Ramadan", "Faire le pèlerinage à La Mecque si on en a les moyens", "Lire le Coran en entier chaque mois"],
    correctIndex: 3,
  },
  {
    id: "pi-m-2",
    categoryId: "pilliers-islam",
    difficulty: "moyen",
    question: "Le Hajj devient obligatoire pour un musulman lorsqu'il est :",
    choices: ["Mineur mais accompagné de ses parents", "Pubère et possède les moyens physiques et financiers", "En bonne santé uniquement", "Invité par une agence de voyage"],
    correctIndex: 1,
  },
  {
    id: "pi-m-3",
    categoryId: "pilliers-islam",
    difficulty: "moyen",
    question: "La zakat est un pilier de l'Islam qui consiste à :",
    choices: ["Donner une aumône obligatoire sur certaines richesses", "Jeûner trois jours par mois", "Faire des invocations après la prière", "Lire le Coran la nuit"],
    correctIndex: 0,
  },
  {
    id: "pi-m-4",
    categoryId: "pilliers-islam",
    difficulty: "moyen",
    question: "La prière (salat) a été rendue obligatoire au moment :",
    choices: ["De la Hijra à Médine", "Du voyage nocturne (Isra' et Mi'râj)", "De la bataille de Badr", "Du dernier sermon"],
    correctIndex: 1,
  },
  {
    id: "pi-m-5",
    categoryId: "pilliers-islam",
    difficulty: "moyen",
    question: "Le jeûne de Ramadan est obligatoire pour :",
    choices: ["Tout musulman pubère, sain d'esprit et résident, sauf excuse valable", "Uniquement les hommes", "Uniquement les personnes âgées", "Uniquement les étudiants en religion"],
    correctIndex: 0,
  },
  // --- Difficile (5) ---
  {
    id: "pi-d-1",
    categoryId: "pilliers-islam",
    difficulty: "difficile",
    question: "Parmi ces affirmations, laquelle décrit le mieux la place des 5 piliers dans la religion ?",
    choices: ["Ce sont des recommandations surérogatoires", "Ce sont les fondations apparentes de l'Islam", "Ce sont des actes uniquement culturels", "Ils ne concernent que les savants"],
    correctIndex: 1,
  },
  {
    id: "pi-d-2",
    categoryId: "pilliers-islam",
    difficulty: "difficile",
    question: "La zakat purifie :",
    choices: ["Uniquement le corps", "Uniquement la langue", "Le patrimoine et le cœur du croyant", "Uniquement le jeûne"],
    correctIndex: 2,
  },
  {
    id: "pi-d-3",
    categoryId: "pilliers-islam",
    difficulty: "difficile",
    question: "Le pilier de la shahada implique notamment :",
    choices: ["Reconnaître la seigneurie (rubûbiyya) et adorer Allah seul", "Simplement prononcer la phrase en arabe une fois", "Choisir une direction de prière", "Avoir un nom musulman"],
    correctIndex: 0,
  },
  {
    id: "pi-d-4",
    categoryId: "pilliers-islam",
    difficulty: "difficile",
    question: "Parmi ces cinq éléments, lequel n'est pas une condition pour l'obligation du Hajj ?",
    choices: ["Liberté (ne pas être esclave)", "Avoir un véhicule moderne", "Posséder les moyens financiers", "Posséder les moyens physiques"],
    correctIndex: 1,
  },
  {
    id: "pi-d-5",
    categoryId: "pilliers-islam",
    difficulty: "difficile",
    question: "Le pilier du jeûne (sawm) enseigne notamment :",
    choices: ["La patience et la crainte d'Allah", "L'abandon définitif de la nourriture", "La rupture des liens de parenté", "La négligence des prières"],
    correctIndex: 0,
  },

  // ============================================================================
  // === LES 6 PILIERS DE LA FOI (15 questions) ===
  // ============================================================================
  // --- Facile (5) ---
  {
    id: "pf-f-1",
    categoryId: "pilliers-foi",
    difficulty: "facile",
    question: "Combien de piliers comporte la foi (imân) ?",
    choices: ["3", "4", "5", "6"],
    correctIndex: 3,
  },
  {
    id: "pf-f-2",
    categoryId: "pilliers-foi",
    difficulty: "facile",
    question: "Croire en les anges fait partie :",
    choices: ["Du fiqh uniquement", "De la foi (imân)", "Des bonnes manières seulement", "D'aucune obligation"],
    correctIndex: 1,
  },
  {
    id: "pf-f-3",
    categoryId: "pilliers-foi",
    difficulty: "facile",
    question: "Parmi ces éléments, lequel fait partie des 6 piliers de la foi ?",
    choices: ["Croire en la réincarnation", "Croire au Jour dernier", "Croire au hasard", "Croire en plusieurs dieux"],
    correctIndex: 1,
  },
  {
    id: "pf-f-4",
    categoryId: "pilliers-foi",
    difficulty: "facile",
    question: "Croire aux Livres révélés signifie :",
    choices: ["Croire seulement aux livres d'histoire", "Croire aux Livres révélés par Allah (Tawrah, Injil, Coran, etc.)", "Rejeter tous les livres", "Croire uniquement aux livres modernes"],
    correctIndex: 1,
  },
  {
    id: "pf-f-5",
    categoryId: "pilliers-foi",
    difficulty: "facile",
    question: "Le premier pilier de la foi est :",
    choices: ["Croire aux anges", "Croire en Allah", "Croire au destin", "Croire aux Livres"],
    correctIndex: 1,
  },
  // --- Moyen (5) ---
  {
    id: "pf-m-1",
    categoryId: "pilliers-foi",
    difficulty: "moyen",
    question: "Croire en les prophètes implique notamment :",
    choices: ["Croire que certains prophètes ont menti", "Croire que tous les prophètes ont transmis le message d'Allah", "Ne croire qu'au dernier prophète", "Rejeter les prophètes précédents"],
    correctIndex: 1,
  },
  {
    id: "pf-m-2",
    categoryId: "pilliers-foi",
    difficulty: "moyen",
    question: "Croire au destin (qadar) signifie :",
    choices: ["Que tout arrive sans que Dieu le sache", "Que tout se produit par la science et la volonté d'Allah", "Que l'homme crée lui-même ses actes sans Allah", "Qu'il n'y a pas de destin"],
    correctIndex: 1,
  },
  {
    id: "pf-m-3",
    categoryId: "pilliers-foi",
    difficulty: "moyen",
    question: "Croire aux anges comprend le fait de croire :",
    choices: ["Qu'ils mangent et boivent comme les humains", "Qu'ils sont créés de lumière et obéissent à Allah", "Qu'ils sont visibles tout le temps", "Qu'ils dorment comme les humains"],
    correctIndex: 1,
  },
  {
    id: "pf-m-4",
    categoryId: "pilliers-foi",
    difficulty: "moyen",
    question: "Le pilier « croire au Jour dernier » inclut :",
    choices: ["La croyance à la résurrection et au jugement", "La croyance à la réincarnation sur terre", "La négation de tout au-delà", "La croyance à plusieurs dieux"],
    correctIndex: 0,
  },
  {
    id: "pf-m-5",
    categoryId: "pilliers-foi",
    difficulty: "moyen",
    question: "Parmi ces propositions, laquelle correspond à une bonne compréhension de la foi (imân) ?",
    choices: ["La foi n'a aucun lien avec les actes", "La foi est un discours seulement", "La foi est parole, croyance au cœur et actes", "La foi est uniquement dans le cœur, sans conséquence"],
    correctIndex: 2,
  },
  // --- Difficile (5) ---
  {
    id: "pf-d-1",
    categoryId: "pilliers-foi",
    difficulty: "difficile",
    question: "Dans la définition globale de la foi, on dit que la foi :",
    choices: ["Reste toujours au même niveau", "Augmente par l'obéissance et diminue par la désobéissance", "Ne dépend que des sentiments", "N'a aucun lien avec la crainte d'Allah"],
    correctIndex: 1,
  },
  {
    id: "pf-d-2",
    categoryId: "pilliers-foi",
    difficulty: "difficile",
    question: "Croire aux Livres d'Allah signifie :",
    choices: ["Croire qu'ils ont été révélés, même si certains ont été altérés par les hommes", "Croire qu'ils sont tous identiques au Coran dans leur version actuelle", "Rejeter tous les livres sauf le Coran", "Croire qu'ils sont des œuvres humaines"],
    correctIndex: 0,
  },
  {
    id: "pf-d-3",
    categoryId: "pilliers-foi",
    difficulty: "difficile",
    question: "La croyance en Allah inclut notamment :",
    choices: ["Croire en Son existence uniquement", "Croire en Son unicité dans la seigneurie, la divinité et Ses noms et attributs", "Croire seulement qu'Il a créé le monde puis l'a abandonné", "Croire qu'Il dort comme la créature"],
    correctIndex: 1,
  },
  {
    id: "pf-d-4",
    categoryId: "pilliers-foi",
    difficulty: "difficile",
    question: "Croire au destin (qadar) comprend deux grandes choses :",
    choices: ["La science et l'écriture d'Allah des choses", "La fatigue et le repos d'Allah", "L'ignorance et l'oubli", "L'injustice et l'oppression"],
    correctIndex: 0,
  },
  {
    id: "pf-d-5",
    categoryId: "pilliers-foi",
    difficulty: "difficile",
    question: "La croyance en les anges inclut :",
    choices: ["Le fait qu'ils désobéissent parfois volontairement", "Qu'ils ne désobéissent jamais à Allah et font ce qu'Il leur ordonne", "Qu'ils mangent et boivent comme les humains", "Qu'ils ont des passions comme les humains"],
    correctIndex: 1,
  },

  // ============================================================================
  // === LE CORAN (15 questions) ===
  // ============================================================================
  // --- Facile (5) ---
  {
    id: "co-f-1",
    categoryId: "coran",
    difficulty: "facile",
    question: "Combien de sourates comporte le Coran ?",
    choices: ["100", "110", "114", "120"],
    correctIndex: 2,
  },
  {
    id: "co-f-2",
    categoryId: "coran",
    difficulty: "facile",
    question: "En quelle langue le Coran a-t-il été révélé ?",
    choices: ["En arabe", "En persan", "En latin", "En grec"],
    correctIndex: 0,
  },
  {
    id: "co-f-3",
    categoryId: "coran",
    difficulty: "facile",
    question: "La première révélation a eu lieu :",
    choices: ["À Médine", "À La Mecque, dans la grotte de Hira", "À Jérusalem", "À Taïf"],
    correctIndex: 1,
  },
  {
    id: "co-f-4",
    categoryId: "coran",
    difficulty: "facile",
    question: "Quel ange a transmis le Coran au Prophète ﷺ ?",
    choices: ["Mikâïl", "Isrâfîl", "Jibrîl (Gabriel)", "Malik"],
    correctIndex: 2,
  },
  {
    id: "co-f-5",
    categoryId: "coran",
    difficulty: "facile",
    question: "Le Coran est pour les musulmans :",
    choices: ["Une simple histoire", "La Parole d'Allah révélée au Prophète ﷺ", "Un livre de poésie", "Une lettre d'un roi"],
    correctIndex: 1,
  },
  // --- Moyen (5) ---
  {
    id: "co-m-1",
    categoryId: "coran",
    difficulty: "moyen",
    question: "Combien de juz' (parties) comporte le Coran ?",
    choices: ["10", "20", "30", "40"],
    correctIndex: 2,
  },
  {
    id: "co-m-2",
    categoryId: "coran",
    difficulty: "moyen",
    question: "La sourate Al-Fâtiha est :",
    choices: ["La première sourate du Coran", "La dernière sourate du Coran", "Une sourate médinoise longue", "Une sourate seulement recommandée"],
    correctIndex: 0,
  },
  {
    id: "co-m-3",
    categoryId: "coran",
    difficulty: "moyen",
    question: "Quelle sourate est la plus longue du Coran ?",
    choices: ["Al-Baqara", "Âl 'Imrân", "An-Nisâ'", "Yûsuf"],
    correctIndex: 0,
  },
  {
    id: "co-m-4",
    categoryId: "coran",
    difficulty: "moyen",
    question: "Quelle sourate est parfois appelée « le cœur du Coran » dans des hadiths ?",
    choices: ["Yâ-Sîn", "Al-Kahf", "Al-Mulk", "Al-Ikhlâs"],
    correctIndex: 0,
  },
  {
    id: "co-m-5",
    categoryId: "coran",
    difficulty: "moyen",
    question: "Parmi ces sourates, laquelle fait partie des « trois dernières sourates protectrices » souvent récitées ?",
    choices: ["Al-Falaq", "Al-Baqara", "Al-An'âm", "At-Tawba"],
    correctIndex: 0,
  },
  // --- Difficile (5) ---
  {
    id: "co-d-1",
    categoryId: "coran",
    difficulty: "difficile",
    question: "Le Coran a été révélé sur une période d'environ :",
    choices: ["5 ans", "10 ans", "23 ans", "40 ans"],
    correctIndex: 2,
  },
  {
    id: "co-d-2",
    categoryId: "coran",
    difficulty: "difficile",
    question: "La compilation finale du Coran dans un seul mushaf a été achevée sous le califat de :",
    choices: ["Abû Bakr", "'Umar", "'Uthmân", "'Alî"],
    correctIndex: 2,
  },
  {
    id: "co-d-3",
    categoryId: "coran",
    difficulty: "difficile",
    question: "Le Coran se distingue des autres Livres révélés notamment par :",
    choices: ["Le fait qu'il soit la dernière révélation et préservé de l'altération", "Le fait qu'il soit seulement en prose poétique", "Le fait qu'il ne parle pas des prophètes", "Le fait qu'il ne soit pas récité en prière"],
    correctIndex: 0,
  },
  {
    id: "co-d-4",
    categoryId: "coran",
    difficulty: "difficile",
    question: "Le Coran a été révélé :",
    choices: ["En une seule fois seulement", "En une fois au ciel le plus bas puis progressivement au Prophète ﷺ", "Uniquement pendant le voyage nocturne", "Uniquement à Médine"],
    correctIndex: 1,
  },
  {
    id: "co-d-5",
    categoryId: "coran",
    difficulty: "difficile",
    question: "Parmi ces affirmations, laquelle est correcte concernant la récitation du Coran ?",
    choices: ["Il est préférable de réciter sans comprendre", "La récitation avec tadabbur (méditation) est encouragée", "La récitation est réservée aux savants", "On ne doit lire le Coran qu'en Ramadan"],
    correctIndex: 1,
  },

  // ============================================================================
  // === SÎRA DU PROPHÈTE ﷺ (15 questions) ===
  // ============================================================================
  // --- Facile (5) ---
  {
    id: "si-f-1",
    categoryId: "sira",
    difficulty: "facile",
    question: "Où est né le Prophète Mouhammad ﷺ ?",
    choices: ["Médine", "La Mecque", "Jérusalem", "Damas"],
    correctIndex: 1,
  },
  {
    id: "si-f-2",
    categoryId: "sira",
    difficulty: "facile",
    question: "Comment s'appelait le père du Prophète ﷺ ?",
    choices: ["Abû Tâlib", "'Abd Allah", "'Abd al-Muttalib", "Hâmza"],
    correctIndex: 1,
  },
  {
    id: "si-f-3",
    categoryId: "sira",
    difficulty: "facile",
    question: "Comment s'appelle la ville vers laquelle le Prophète ﷺ a émigré (Hijra) ?",
    choices: ["La Mecque", "Médine", "Taïf", "Bagdad"],
    correctIndex: 1,
  },
  {
    id: "si-f-4",
    categoryId: "sira",
    difficulty: "facile",
    question: "Quel était le surnom du Prophète ﷺ avant la révélation ?",
    choices: ["As-Sâdiq Al-Amîn (le véridique, le digne de confiance)", "Al-Qawî", "Al-Malik", "Al-Mujâhid"],
    correctIndex: 0,
  },
  {
    id: "si-f-5",
    categoryId: "sira",
    difficulty: "facile",
    question: "La Hijra (émigration) marque :",
    choices: ["Le début du mois de Ramadan", "Le début du calendrier hégirien", "La fin du Coran", "La naissance du Prophète ﷺ"],
    correctIndex: 1,
  },
  // --- Moyen (5) ---
  {
    id: "si-m-1",
    categoryId: "sira",
    difficulty: "moyen",
    question: "Le Prophète ﷺ a reçu la première révélation à l'âge d'environ :",
    choices: ["25 ans", "30 ans", "40 ans", "50 ans"],
    correctIndex: 2,
  },
  {
    id: "si-m-2",
    categoryId: "sira",
    difficulty: "moyen",
    question: "Quelle était la première épouse du Prophète ﷺ ?",
    choices: ["'Âïsha", "Hafsah", "Khadîja", "Umm Salama"],
    correctIndex: 2,
  },
  {
    id: "si-m-3",
    categoryId: "sira",
    difficulty: "moyen",
    question: "La première révélation s'est produite dans :",
    choices: ["La grotte de Hira", "La mosquée de Médine", "La Kaaba", "La mosquée Al-Aqsâ"],
    correctIndex: 0,
  },
  {
    id: "si-m-4",
    categoryId: "sira",
    difficulty: "moyen",
    question: "Quel ange est venu au Prophète ﷺ lors de la première révélation ?",
    choices: ["Mikâïl", "Isrâfîl", "Jibrîl", "Malik"],
    correctIndex: 2,
  },
  {
    id: "si-m-5",
    categoryId: "sira",
    difficulty: "moyen",
    question: "Quel grand événement a eu lieu l'année de la naissance du Prophète ﷺ selon la tradition ?",
    choices: ["L'année de l'éléphant (tentative d'attaque de la Kaaba)", "La bataille de Badr", "La bataille d'Uhud", "La conquête de La Mecque"],
    correctIndex: 0,
  },
  // --- Difficile (5) ---
  {
    id: "si-d-1",
    categoryId: "sira",
    difficulty: "difficile",
    question: "Le voyage nocturne (al-Isrâ' wa-l-Mi'râj) a eu lieu :",
    choices: ["Avant l'Hégire, depuis La Mecque", "Après l'Hégire, depuis Médine", "Pendant la bataille de Badr", "Après la conquête de La Mecque"],
    correctIndex: 0,
  },
  {
    id: "si-d-2",
    categoryId: "sira",
    difficulty: "difficile",
    question: "Quelle bataille est la première grande bataille de l'Islam ?",
    choices: ["Uhud", "Khandaq", "Badr", "Hunayn"],
    correctIndex: 2,
  },
  {
    id: "si-d-3",
    categoryId: "sira",
    difficulty: "difficile",
    question: "La conquête de La Mecque a eu lieu environ en l'an :",
    choices: ["1 H", "2 H", "8 H", "10 H"],
    correctIndex: 2,
  },
  {
    id: "si-d-4",
    categoryId: "sira",
    difficulty: "difficile",
    question: "Le dernier pèlerinage du Prophète ﷺ est souvent appelé :",
    choices: ["Le pèlerinage de Badr", "Le pèlerinage d'adieu (Hajj al-Wadâ')", "Le pèlerinage de Médine", "Le petit pèlerinage"],
    correctIndex: 1,
  },
  {
    id: "si-d-5",
    categoryId: "sira",
    difficulty: "difficile",
    question: "Le Prophète ﷺ est décédé à :",
    choices: ["La Mecque", "Médine", "Taïf", "Jérusalem"],
    correctIndex: 1,
  },

  // ============================================================================
  // === NOMS ET ATTRIBUTS D'ALLAH (15 questions) ===
  // ============================================================================
  // --- Facile (5) ---
  {
    id: "na-f-1",
    categoryId: "noms-allah",
    difficulty: "facile",
    question: "Que signifie grossièrement le nom « Ar-Rahmân » ?",
    choices: ["Le Très Miséricordieux", "Le Très Riche", "Le Très Fort", "Le Très Juste"],
    correctIndex: 0,
  },
  {
    id: "na-f-2",
    categoryId: "noms-allah",
    difficulty: "facile",
    question: "Que signifie grossièrement le nom « Ar-Rahîm » ?",
    choices: ["Le Justicier", "Le Miséricordieux envers les croyants", "Le Créateur", "Le Roi"],
    correctIndex: 1,
  },
  {
    id: "na-f-3",
    categoryId: "noms-allah",
    difficulty: "facile",
    question: "Que signifie grossièrement le nom « Al-Malik » ?",
    choices: ["Le Roi et Maître de toute chose", "Le Pauvre", "L'Endormi", "Le Nécessiteux"],
    correctIndex: 0,
  },
  {
    id: "na-f-4",
    categoryId: "noms-allah",
    difficulty: "facile",
    question: "Que signifie « Al-Khâliq » ?",
    choices: ["Celui qui pardonne", "Celui qui crée", "Celui qui dort", "Celui qui oublie"],
    correctIndex: 1,
  },
  {
    id: "na-f-5",
    categoryId: "noms-allah",
    difficulty: "facile",
    question: "Parmi ces affirmations, laquelle est correcte concernant les noms d'Allah ?",
    choices: ["Ils sont parfaits et sans défaut", "Ils peuvent contenir des défauts", "Ils sont inconnus", "Ils changent selon le temps"],
    correctIndex: 0,
  },
  // --- Moyen (5) ---
  {
    id: "na-m-1",
    categoryId: "noms-allah",
    difficulty: "moyen",
    question: "Le Prophète ﷺ a mentionné qu'Allah a :",
    choices: ["99 noms, celui qui les énumère entre au Paradis (selon un hadith)", "1000 noms et aucun n'est connu", "Un seul nom", "Des noms qui changent selon les saisons"],
    correctIndex: 0,
  },
  {
    id: "na-m-2",
    categoryId: "noms-allah",
    difficulty: "moyen",
    question: "Que signifie grossièrement le nom « As-Salâm » ?",
    choices: ["La Paix, Celui qui donne la paix et la sécurité", "Celui qui dort paisiblement", "Celui qui est silencieux", "Celui qui ne parle pas"],
    correctIndex: 0,
  },
  {
    id: "na-m-3",
    categoryId: "noms-allah",
    difficulty: "moyen",
    question: "Le nom « Al-'Alîm » signifie :",
    choices: ["Le Tout-Puissant", "Le Savant, Celui qui sait toute chose", "Le Créateur", "Le Généreux"],
    correctIndex: 1,
  },
  {
    id: "na-m-4",
    categoryId: "noms-allah",
    difficulty: "moyen",
    question: "Le nom « Al-Ghafûr » signifie :",
    choices: ["Celui qui pardonne beaucoup", "Celui qui oublie", "Celui qui ne pardonne jamais", "Celui qui dort"],
    correctIndex: 0,
  },
  {
    id: "na-m-5",
    categoryId: "noms-allah",
    difficulty: "moyen",
    question: "Parmi ces noms, lequel est un nom d'Allah ?",
    choices: ["Ar-Rahmân", "Al-Lat", "Al-'Uzzâ", "Manât"],
    correctIndex: 0,
  },
  // --- Difficile (5) ---
  {
    id: "na-d-1",
    categoryId: "noms-allah",
    difficulty: "difficile",
    question: "La croyance correcte concernant les noms et attributs d'Allah est :",
    choices: ["Les affirmer sans chercher à les connaître", "Les affirmer comme ils sont venus, sans déformer ni nier, sans chercher le comment", "Les interpréter librement comme on veut", "Les rejeter car on ne peut rien en dire"],
    correctIndex: 1,
  },
  {
    id: "na-d-2",
    categoryId: "noms-allah",
    difficulty: "difficile",
    question: "Le nom « As-Samî' » signifie :",
    choices: ["Le Voyant", "L'Audient, Celui qui entend toute chose", "Le Sage", "Le Patient"],
    correctIndex: 1,
  },
  {
    id: "na-d-3",
    categoryId: "noms-allah",
    difficulty: "difficile",
    question: "Le nom « Al-Basîr » signifie :",
    choices: ["Le Pardonneur", "Le Très-Voyant, Celui qui voit toute chose", "Le Très-Riche", "Le Très-Fort"],
    correctIndex: 1,
  },
  {
    id: "na-d-4",
    categoryId: "noms-allah",
    difficulty: "difficile",
    question: "Pourquoi les musulmans méditent-ils sur les noms d'Allah ?",
    choices: ["Pour les utiliser comme des mots magiques", "Pour mieux connaître Allah et L'adorer correctement", "Pour discuter sans agir", "Pour leur donner un sens contraire"],
    correctIndex: 1,
  },
  {
    id: "na-d-5",
    categoryId: "noms-allah",
    difficulty: "difficile",
    question: "Parmi ces affirmations, laquelle est correcte ?",
    choices: ["Les attributs d'Allah ressemblent à ceux de la création", "Aucun des attributs d'Allah ne ressemble à ceux de la création", "Allah a besoin de la création", "Allah oublie comme les humains"],
    correctIndex: 1,
  },

  // ============================================================================
  // === LES ANGES (15 questions) ===
  // ============================================================================
  // --- Facile (5) ---
  {
    id: "an-f-1",
    categoryId: "anges",
    difficulty: "facile",
    question: "Les anges, selon la croyance musulmane, sont créés :",
    choices: ["De feu", "De lumière", "De terre", "D'eau"],
    correctIndex: 1,
  },
  {
    id: "an-f-2",
    categoryId: "anges",
    difficulty: "facile",
    question: "Quel ange est chargé de transmettre la révélation aux prophètes ?",
    choices: ["Mikâïl", "Isrâfîl", "Jibrîl", "Mâlik"],
    correctIndex: 2,
  },
  {
    id: "an-f-3",
    categoryId: "anges",
    difficulty: "facile",
    question: "Les anges :",
    choices: ["Désobéissent parfois à Allah", "Ne désobéissent pas à Allah et accomplissent Ses ordres", "Sont moitié humains, moitié djinns", "N'existent pas"],
    correctIndex: 1,
  },
  {
    id: "an-f-4",
    categoryId: "anges",
    difficulty: "facile",
    question: "Que font les deux anges Raqîb et 'Atîd (ou les anges scribes) ?",
    choices: ["Ils gouvernent la pluie", "Ils écrivent les bonnes et mauvaises actions", "Ils donnent la nourriture", "Ils annoncent la naissance"],
    correctIndex: 1,
  },
  {
    id: "an-f-5",
    categoryId: "anges",
    difficulty: "facile",
    question: "Quel ange est connu pour être chargé de la pluie selon certains textes ?",
    choices: ["Jibrîl", "Mikâïl", "Isrâfîl", "Mâlik"],
    correctIndex: 1,
  },
  // --- Moyen (5) ---
  {
    id: "an-m-1",
    categoryId: "anges",
    difficulty: "moyen",
    question: "Quel ange soufflera dans la Trompe le Jour de la Résurrection ?",
    choices: ["Jibrîl", "Mikâïl", "Isrâfîl", "Mâlik"],
    correctIndex: 2,
  },
  {
    id: "an-m-2",
    categoryId: "anges",
    difficulty: "moyen",
    question: "L'ange de la mort est souvent appelé :",
    choices: ["Mâlik", "Azrâ'îl (nom largement répandu dans la tradition)", "Ridwân", "Israël"],
    correctIndex: 1,
  },
  {
    id: "an-m-3",
    categoryId: "anges",
    difficulty: "moyen",
    question: "Les anges :",
    choices: ["Ont des besoins comme manger et boire", "N'ont pas de besoins comme les humains et obéissent à Allah", "Se marient entre eux", "Doutent parfois d'Allah"],
    correctIndex: 1,
  },
  {
    id: "an-m-4",
    categoryId: "anges",
    difficulty: "moyen",
    question: "Parmi ces rôles, lequel est attribué à certains anges ?",
    choices: ["Gouverner l'univers de manière indépendante", "Protéger certains croyants, par la permission d'Allah", "Créer la vie à partir de rien", "Décider du destin d'Allah"],
    correctIndex: 1,
  },
  {
    id: "an-m-5",
    categoryId: "anges",
    difficulty: "moyen",
    question: "Les anges présents lors de l'interrogatoire dans la tombe sont connus sous les noms de :",
    choices: ["Munkar et Nakîr", "Hârût et Mârût", "Raqîb et 'Atîd", "Ridwân et Mâlik"],
    correctIndex: 0,
  },
  // --- Difficile (5) ---
  {
    id: "an-d-1",
    categoryId: "anges",
    difficulty: "difficile",
    question: "La croyance correcte au sujet des anges inclut :",
    choices: ["Qu'ils ont le libre arbitre comme les humains", "Qu'ils n'ont pas de libre arbitre et obéissent à Allah", "Qu'ils peuvent se rebeller contre Allah", "Qu'ils créent leurs propres lois"],
    correctIndex: 1,
  },
  {
    id: "an-d-2",
    categoryId: "anges",
    difficulty: "difficile",
    question: "Parmi ces affirmations, laquelle est correcte concernant la nature des anges ?",
    choices: ["Ils sont créés de lumière", "Ils sont créés de feu", "Ils sont créés d'argile", "Ils sont créés d'eau"],
    correctIndex: 0,
  },
  {
    id: "an-d-3",
    categoryId: "anges",
    difficulty: "difficile",
    question: "Pourquoi est-il important de croire au rôle de Jibrîl, Mikâïl, Isrâfîl et d'autres anges ?",
    choices: ["Parce que cela fait partie de la croyance en les anges mentionnés par les textes", "Parce que cela remplace la croyance en Allah", "Parce que cela n'a aucun impact sur la foi", "Parce qu'ils sont des dieux secondaires"],
    correctIndex: 0,
  },
  {
    id: "an-d-4",
    categoryId: "anges",
    difficulty: "difficile",
    question: "Parmi ces rôles, lequel n'est pas attribué aux anges selon la croyance musulmane ?",
    choices: ["Transmettre la révélation", "Protéger certains croyants", "Créer l'univers sans Allah", "Souffler dans la Trompe"],
    correctIndex: 2,
  },
  {
    id: "an-d-5",
    categoryId: "anges",
    difficulty: "difficile",
    question: "L'amour des anges découle principalement :",
    choices: ["De leur obéissance totale à Allah", "De leur indépendance vis-à-vis d'Allah", "Du fait qu'ils sont visibles comme les humains", "De leur désobéissance parfois"],
    correctIndex: 0,
  },

  // ============================================================================
  // === LES LIVRES RÉVÉLÉS (15 questions) ===
  // ============================================================================
  // --- Facile (5) ---
  {
    id: "lr-f-1",
    categoryId: "livres-reveles",
    difficulty: "facile",
    question: "Combien de grands Livres révélés sont mentionnés dans le Coran ?",
    choices: ["3", "4", "5", "6"],
    correctIndex: 1,
  },
  {
    id: "lr-f-2",
    categoryId: "livres-reveles",
    difficulty: "facile",
    question: "Le Coran a été révélé à quel prophète ?",
    choices: ["Moussa", "Issa", "Mouhammad ﷺ", "Ibrahim"],
    correctIndex: 2,
  },
  {
    id: "lr-f-3",
    categoryId: "livres-reveles",
    difficulty: "facile",
    question: "La Tawrah a été révélée à :",
    choices: ["Issa", "Moussa", "Dawud", "Ibrahim"],
    correctIndex: 1,
  },
  {
    id: "lr-f-4",
    categoryId: "livres-reveles",
    difficulty: "facile",
    question: "Le Zabur a été révélé à :",
    choices: ["Moussa", "Issa", "Dawud", "Mouhammad ﷺ"],
    correctIndex: 2,
  },
  {
    id: "lr-f-5",
    categoryId: "livres-reveles",
    difficulty: "facile",
    question: "L'Injil a été révélé à :",
    choices: ["Moussa", "Issa", "Dawud", "Ibrahim"],
    correctIndex: 1,
  },
  // --- Moyen (5) ---
  {
    id: "lr-m-1",
    categoryId: "livres-reveles",
    difficulty: "moyen",
    question: "Le dernier Livre révélé est :",
    choices: ["La Tawrah", "Le Zabur", "L'Injil", "Le Coran"],
    correctIndex: 3,
  },
  {
    id: "lr-m-2",
    categoryId: "livres-reveles",
    difficulty: "moyen",
    question: "Parmi ces Livres, lequel est préservé de toute altération selon la croyance musulmane ?",
    choices: ["La Tawrah", "L'Injil", "Le Coran", "Le Zabur"],
    correctIndex: 2,
  },
  {
    id: "lr-m-3",
    categoryId: "livres-reveles",
    difficulty: "moyen",
    question: "Croire aux Livres révélés fait partie :",
    choices: ["Des 5 piliers de l'Islam", "Des 6 piliers de la foi", "Des bonnes manières", "Des obligations secondaires"],
    correctIndex: 1,
  },
  {
    id: "lr-m-4",
    categoryId: "livres-reveles",
    difficulty: "moyen",
    question: "Les Livres révélés avant le Coran :",
    choices: ["Sont tous perdus", "Ont été révélés par Allah mais certains ont été altérés par les hommes", "Sont identiques au Coran", "N'ont jamais existé"],
    correctIndex: 1,
  },
  {
    id: "lr-m-5",
    categoryId: "livres-reveles",
    difficulty: "moyen",
    question: "Le Coran a été révélé en langue :",
    choices: ["Hébraïque", "Grecque", "Arabe", "Latine"],
    correctIndex: 2,
  },
  // --- Difficile (5) ---
  {
    id: "lr-d-1",
    categoryId: "livres-reveles",
    difficulty: "difficile",
    question: "La révélation du Coran s'est étalée sur environ :",
    choices: ["5 ans", "10 ans", "23 ans", "40 ans"],
    correctIndex: 2,
  },
  {
    id: "lr-d-2",
    categoryId: "livres-reveles",
    difficulty: "difficile",
    question: "Le premier Livre révélé dans l'histoire de l'humanité selon la tradition islamique est :",
    choices: ["Le Coran", "La Tawrah", "Les Feuillets d'Ibrahim", "Le Zabur"],
    correctIndex: 2,
  },
  {
    id: "lr-d-3",
    categoryId: "livres-reveles",
    difficulty: "difficile",
    question: "Le Coran se distingue des autres Livres par :",
    choices: ["Sa longueur uniquement", "Sa préservation et son caractère universel", "Son langage poétique seulement", "Son absence de lois"],
    correctIndex: 1,
  },
  {
    id: "lr-d-4",
    categoryId: "livres-reveles",
    difficulty: "difficile",
    question: "Parmi ces affirmations, laquelle est correcte concernant les Livres révélés ?",
    choices: ["Tous les Livres sont égaux dans leur statut actuel", "Le Coran abroge les lois des Livres précédents", "Les Livres précédents sont plus importants que le Coran", "Les Livres précédents n'ont jamais été révélés"],
    correctIndex: 1,
  },
  {
    id: "lr-d-5",
    categoryId: "livres-reveles",
    difficulty: "difficile",
    question: "La croyance aux Livres révélés implique :",
    choices: ["De suivre uniquement le Coran et de croire que les autres ont été révélés par Allah", "De rejeter tous les Livres sauf le Coran", "De suivre tous les Livres dans leur version actuelle", "De ne croire à aucun Livre"],
    correctIndex: 0,
  },

  // ============================================================================
  // === LES PROPHÈTES (15 questions) ===
  // ============================================================================
  // --- Facile (5) ---
  {
    id: "pr-f-1",
    categoryId: "prophetes",
    difficulty: "facile",
    question: "Quel est le premier prophète selon l'Islam ?",
    choices: ["Mouhammad ﷺ", "Adam", "Moussa", "Issa"],
    correctIndex: 1,
  },
  {
    id: "pr-f-2",
    categoryId: "prophetes",
    difficulty: "facile",
    question: "Quel prophète est appelé « Khalil Allah » (l'ami d'Allah) ?",
    choices: ["Moussa", "Ibrahim", "Issa", "Nouh"],
    correctIndex: 1,
  },
  {
    id: "pr-f-3",
    categoryId: "prophetes",
    difficulty: "facile",
    question: "Quel prophète a construit la Kaaba avec son fils ?",
    choices: ["Ibrahim et Ismaïl", "Moussa et Haroun", "Issa et Yahya", "Adam et Seth"],
    correctIndex: 0,
  },
  {
    id: "pr-f-4",
    categoryId: "prophetes",
    difficulty: "facile",
    question: "Quel prophète a été avalé par un poisson ?",
    choices: ["Younès", "Yousouf", "Moussa", "Ibrahim"],
    correctIndex: 0,
  },
  {
    id: "pr-f-5",
    categoryId: "prophetes",
    difficulty: "facile",
    question: "Le dernier prophète envoyé par Allah est :",
    choices: ["Issa", "Mouhammad ﷺ", "Moussa", "Ibrahim"],
    correctIndex: 1,
  },
  // --- Moyen (5) ---
  {
    id: "pr-m-1",
    categoryId: "prophetes",
    difficulty: "moyen",
    question: "Quel prophète a reçu le titre de « Kalîm Allah » (celui à qui Allah a parlé) ?",
    choices: ["Ibrahim", "Moussa", "Issa", "Mouhammad ﷺ"],
    correctIndex: 1,
  },
  {
    id: "pr-m-2",
    categoryId: "prophetes",
    difficulty: "moyen",
    question: "Quel prophète est connu pour sa patience face aux épreuves ?",
    choices: ["Yousouf", "Ayoub", "Younès", "Ibrahim"],
    correctIndex: 1,
  },
  {
    id: "pr-m-3",
    categoryId: "prophetes",
    difficulty: "moyen",
    question: "Quel prophète a été jeté dans le feu qui est devenu frais pour lui ?",
    choices: ["Ibrahim", "Moussa", "Issa", "Nouh"],
    correctIndex: 0,
  },
  {
    id: "pr-m-4",
    categoryId: "prophetes",
    difficulty: "moyen",
    question: "Quel prophète a interprété les rêves du roi ?",
    choices: ["Yousouf", "Younès", "Ayoub", "Souleymane"],
    correctIndex: 0,
  },
  {
    id: "pr-m-5",
    categoryId: "prophetes",
    difficulty: "moyen",
    question: "Quel prophète a divisé la mer avec son bâton ?",
    choices: ["Moussa", "Ibrahim", "Issa", "Nouh"],
    correctIndex: 0,
  },
  // --- Difficile (5) ---
  {
    id: "pr-d-1",
    categoryId: "prophetes",
    difficulty: "difficile",
    question: "Combien de prophètes Allah a-t-il envoyés selon un hadith ?",
    choices: ["124 000", "10 000", "1 000", "313"],
    correctIndex: 0,
  },
  {
    id: "pr-d-2",
    categoryId: "prophetes",
    difficulty: "difficile",
    question: "Quel prophète est mentionné le plus de fois dans le Coran ?",
    choices: ["Mouhammad ﷺ", "Moussa", "Ibrahim", "Issa"],
    correctIndex: 1,
  },
  {
    id: "pr-d-3",
    categoryId: "prophetes",
    difficulty: "difficile",
    question: "Quel prophète a eu le pouvoir de parler aux animaux et aux djinns ?",
    choices: ["Souleymane", "Dawud", "Yousouf", "Yahya"],
    correctIndex: 0,
  },
  {
    id: "pr-d-4",
    categoryId: "prophetes",
    difficulty: "difficile",
    question: "Quel prophète est le père des prophètes selon la tradition ?",
    choices: ["Adam", "Ibrahim", "Nouh", "Moussa"],
    correctIndex: 1,
  },
  {
    id: "pr-d-5",
    categoryId: "prophetes",
    difficulty: "difficile",
    question: "La croyance en tous les prophètes sans distinction fait partie :",
    choices: ["Des bonnes manières", "Des piliers de la foi", "Des obligations secondaires", "Des recommandations"],
    correctIndex: 1,
  },

  // ============================================================================
  // === JOUR DERNIER (15 questions) ===
  // ============================================================================
  // --- Facile (5) ---
  {
    id: "jd-f-1",
    categoryId: "jour-dernier",
    difficulty: "facile",
    question: "Le Jour dernier est aussi appelé :",
    choices: ["Jour de la fête", "Jour de la Résurrection", "Jour du marché", "Jour du voyage"],
    correctIndex: 1,
  },
  {
    id: "jd-f-2",
    categoryId: "jour-dernier",
    difficulty: "facile",
    question: "Croire au Jour dernier fait partie :",
    choices: ["Des 5 piliers de l'Islam", "Des 6 piliers de la foi", "Des bonnes manières", "Des recommandations"],
    correctIndex: 1,
  },
  {
    id: "jd-f-3",
    categoryId: "jour-dernier",
    difficulty: "facile",
    question: "Qui ressuscitera les morts au Jour dernier ?",
    choices: ["Les anges", "Allah", "Les prophètes", "Personne"],
    correctIndex: 1,
  },
  {
    id: "jd-f-4",
    categoryId: "jour-dernier",
    difficulty: "facile",
    question: "Au Jour dernier, chaque personne sera jugée selon :",
    choices: ["Sa richesse", "Ses actions", "Sa beauté", "Son âge"],
    correctIndex: 1,
  },
  {
    id: "jd-f-5",
    categoryId: "jour-dernier",
    difficulty: "facile",
    question: "Le Paradis est la récompense pour :",
    choices: ["Les riches uniquement", "Les croyants qui ont fait de bonnes actions", "Les savants uniquement", "Tout le monde"],
    correctIndex: 1,
  },
  // --- Moyen (5) ---
  {
    id: "jd-m-1",
    categoryId: "jour-dernier",
    difficulty: "moyen",
    question: "L'ange qui soufflera dans la Trompe est :",
    choices: ["Jibrîl", "Mikâïl", "Isrâfîl", "Mâlik"],
    correctIndex: 2,
  },
  {
    id: "jd-m-2",
    categoryId: "jour-dernier",
    difficulty: "moyen",
    question: "Le Jour dernier durera selon le Coran :",
    choices: ["1 jour", "50 000 ans", "100 ans", "1000 ans"],
    correctIndex: 1,
  },
  {
    id: "jd-m-3",
    categoryId: "jour-dernier",
    difficulty: "moyen",
    question: "Au Jour dernier, les gens seront rassemblés :",
    choices: ["Dans des bâtiments", "Dans une plaine (Ard al-Mahshar)", "Dans la mer", "Dans le ciel"],
    correctIndex: 1,
  },
  {
    id: "jd-m-4",
    categoryId: "jour-dernier",
    difficulty: "moyen",
    question: "La balance (Mîzân) au Jour dernier servira à :",
    choices: ["Peser l'or", "Peser les actions", "Peser la nourriture", "Peser l'eau"],
    correctIndex: 1,
  },
  {
    id: "jd-m-5",
    categoryId: "jour-dernier",
    difficulty: "moyen",
    question: "Le Pont (Sirât) au Jour dernier est :",
    choices: ["Un pont sur terre", "Un pont au-dessus de l'Enfer que tous devront traverser", "Un pont dans le Paradis", "Un pont imaginaire"],
    correctIndex: 1,
  },
  // --- Difficile (5) ---
  {
    id: "jd-d-1",
    categoryId: "jour-dernier",
    difficulty: "difficile",
    question: "Les premiers signes du Jour dernier incluent :",
    choices: ["La venue du Mahdi et de Jésus (Issa)", "La fin du monde immédiatement", "La disparition de tous les livres", "L'arrêt de toutes les prières"],
    correctIndex: 0,
  },
  {
    id: "jd-d-2",
    categoryId: "jour-dernier",
    difficulty: "difficile",
    question: "L'intercession (Shafâ'a) au Jour dernier appartient en premier à :",
    choices: ["Aux anges", "Au Prophète Mouhammad ﷺ", "Aux savants", "Aux rois"],
    correctIndex: 1,
  },
  {
    id: "jd-d-3",
    categoryId: "jour-dernier",
    difficulty: "difficile",
    question: "Le Livre des actions sera donné :",
    choices: ["À tout le monde en même temps", "À droite pour les croyants et à gauche pour les mécréants", "Uniquement aux prophètes", "Uniquement aux anges"],
    correctIndex: 1,
  },
  {
    id: "jd-d-4",
    categoryId: "jour-dernier",
    difficulty: "difficile",
    question: "Parmi ces affirmations, laquelle est correcte concernant le Jour dernier ?",
    choices: ["Seul Allah connaît son heure exacte", "Les prophètes connaissent son heure", "Les anges connaissent son heure", "Les savants connaissent son heure"],
    correctIndex: 0,
  },
  {
    id: "jd-d-5",
    categoryId: "jour-dernier",
    difficulty: "difficile",
    question: "La vision d'Allah au Paradis est :",
    choices: ["Impossible", "La plus grande récompense pour les croyants", "Réservée aux anges uniquement", "Interdite en Islam"],
    correctIndex: 1,
  },

  // ============================================================================
  // === DESTIN (QADAR) (15 questions) ===
  // ============================================================================
  // --- Facile (5) ---
  {
    id: "ds-f-1",
    categoryId: "destin",
    difficulty: "facile",
    question: "Croire au destin (Qadar) fait partie :",
    choices: ["Des 5 piliers de l'Islam", "Des 6 piliers de la foi", "Des bonnes manières", "Des recommandations"],
    correctIndex: 1,
  },
  {
    id: "ds-f-2",
    categoryId: "destin",
    difficulty: "facile",
    question: "Le destin signifie que :",
    choices: ["Tout arrive par hasard", "Tout se produit par la science et la volonté d'Allah", "L'homme crée tout seul ses actes", "Allah ne sait pas ce qui va arriver"],
    correctIndex: 1,
  },
  {
    id: "ds-f-3",
    categoryId: "destin",
    difficulty: "facile",
    question: "Allah a écrit le destin dans :",
    choices: ["La Table Gardée (Al-Lawh Al-Mahfûz)", "Un livre sur terre", "Le cœur des anges", "Le Coran uniquement"],
    correctIndex: 0,
  },
  {
    id: "ds-f-4",
    categoryId: "destin",
    difficulty: "facile",
    question: "Le croyant face au destin doit :",
    choices: ["Se révolter", "Accepter avec patience et agir", "Ne rien faire", "Blâmer les autres"],
    correctIndex: 1,
  },
  {
    id: "ds-f-5",
    categoryId: "destin",
    difficulty: "facile",
    question: "Le destin inclut :",
    choices: ["Uniquement les bonnes choses", "Le bien et le mal selon la volonté d'Allah", "Uniquement les mauvaises choses", "Rien du tout"],
    correctIndex: 1,
  },
  // --- Moyen (5) ---
  {
    id: "ds-m-1",
    categoryId: "destin",
    difficulty: "moyen",
    question: "Le libre arbitre de l'homme en Islam :",
    choices: ["N'existe pas du tout", "Existe dans le cadre de la volonté d'Allah", "Est total et indépendant d'Allah", "Est réservé aux prophètes"],
    correctIndex: 1,
  },
  {
    id: "ds-m-2",
    categoryId: "destin",
    difficulty: "moyen",
    question: "La prière de consultation (Istikhara) sert à :",
    choices: ["Changer le destin", "Demander à Allah de guider vers le meilleur choix", "Prédire l'avenir", "Éviter toute décision"],
    correctIndex: 1,
  },
  {
    id: "ds-m-3",
    categoryId: "destin",
    difficulty: "moyen",
    question: "Quand un malheur arrive, le croyant doit dire :",
    choices: ["« Pourquoi moi ? »", "« Inna lillahi wa inna ilayhi raji'ûn »", "« C'est injuste »", "« Je ne crois plus »"],
    correctIndex: 1,
  },
  {
    id: "ds-m-4",
    categoryId: "destin",
    difficulty: "moyen",
    question: "Le destin a été écrit :",
    choices: ["Hier", "Il y a 50 000 ans avant la création des cieux et de la terre", "Au moment de la naissance de chacun", "Au moment de la révélation du Coran"],
    correctIndex: 1,
  },
  {
    id: "ds-m-5",
    categoryId: "destin",
    difficulty: "moyen",
    question: "Parmi ces affirmations, laquelle est correcte ?",
    choices: ["Le destin annule la responsabilité humaine", "Le destin et la responsabilité humaine coexistent", "Le destin n'existe pas", "L'homme n'a aucune responsabilité"],
    correctIndex: 1,
  },
  // --- Difficile (5) ---
  {
    id: "ds-d-1",
    categoryId: "destin",
    difficulty: "difficile",
    question: "Les quatre niveaux de la croyance au destin sont :",
    choices: ["Science, Écriture, Volonté, Création", "Naissance, Vie, Mort, Résurrection", "Prière, Jeûne, Zakat, Hajj", "Passé, Présent, Futur, Éternité"],
    correctIndex: 0,
  },
  {
    id: "ds-d-2",
    categoryId: "destin",
    difficulty: "difficile",
    question: "Le fait de croire au destin implique :",
    choices: ["De ne plus faire d'efforts", "De faire les causes (asbâb) et de s'en remettre à Allah", "De tout blâmer sur le destin", "De ne plus prier"],
    correctIndex: 1,
  },
  {
    id: "ds-d-3",
    categoryId: "destin",
    difficulty: "difficile",
    question: "La science d'Allah concernant le destin est :",
    choices: ["Limitée", "Complète et éternelle", "Acquise au fil du temps", "Réservée aux anges"],
    correctIndex: 1,
  },
  {
    id: "ds-d-4",
    categoryId: "destin",
    difficulty: "difficile",
    question: "Parmi ces affirmations, laquelle est une erreur concernant le destin ?",
    choices: ["Allah sait tout avant que cela n'arrive", "Le destin excuse tous les péchés", "L'homme a un choix dans ses actions", "Allah crée les actions de l'homme"],
    correctIndex: 1,
  },
  {
    id: "ds-d-5",
    categoryId: "destin",
    difficulty: "difficile",
    question: "La croyance correcte au destin est :",
    choices: ["Un pilier de la foi reconnu par toutes les écoles", "Une opinion secondaire", "Une croyance controversée", "Une invention récente"],
    correctIndex: 0,
  },

  // ============================================================================
  // === BONNES MANIÈRES (15 questions) ===
  // ============================================================================
  // --- Facile (5) ---
  {
    id: "bm-f-1",
    categoryId: "bonnes-manieres",
    difficulty: "facile",
    question: "Dire « as-salâm 'alaykoum » est :",
    choices: ["Une mauvaise habitude", "Une salutation recommandée entre musulmans", "Interdit", "Seulement pour la prière"],
    correctIndex: 1,
  },
  {
    id: "bm-f-2",
    categoryId: "bonnes-manieres",
    difficulty: "facile",
    question: "Le sourire envers son frère est :",
    choices: ["Une perte de temps", "Une aumône (sadaqa)", "Obligatoire uniquement", "Interdit en prière"],
    correctIndex: 1,
  },
  {
    id: "bm-f-3",
    categoryId: "bonnes-manieres",
    difficulty: "facile",
    question: "La sincérité (sidq) est :",
    choices: ["Recommandée seulement", "Une obligation morale et religieuse", "Facultative", "Réservée aux savants"],
    correctIndex: 1,
  },
  {
    id: "bm-f-4",
    categoryId: "bonnes-manieres",
    difficulty: "facile",
    question: "Quand un musulman éternue et dit « Al-hamdulillah », que doit-on répondre ?",
    choices: ["« Rien »", "« Yarhamuk Allah »", "« InshaAllah »", "« Ma sha Allah »"],
    correctIndex: 1,
  },
  {
    id: "bm-f-5",
    categoryId: "bonnes-manieres",
    difficulty: "facile",
    question: "Parmi ces comportements, lequel est recommandé lors d'une dispute ?",
    choices: ["Élever la voix", "Garder son calme et être juste", "Insulter l'autre", "Rompre les liens définitivement"],
    correctIndex: 1,
  },
  // --- Moyen (5) ---
  {
    id: "bm-m-1",
    categoryId: "bonnes-manieres",
    difficulty: "moyen",
    question: "Le Prophète ﷺ a dit : « La meilleure des créatures auprès d'Allah est... »",
    choices: ["La plus riche", "La plus utile aux autres", "La plus savante", "La plus âgée"],
    correctIndex: 1,
  },
  {
    id: "bm-m-2",
    categoryId: "bonnes-manieres",
    difficulty: "moyen",
    question: "La médisance (ghiba) consiste à :",
    choices: ["Parler de quelqu'un en son absence d'une manière qu'il n'aimerait pas", "Faire des compliments", "Parler de soi", "Se taire"],
    correctIndex: 0,
  },
  {
    id: "bm-m-3",
    categoryId: "bonnes-manieres",
    difficulty: "moyen",
    question: "Le meilleur des croyants selon un hadith est :",
    choices: ["Celui qui jeûne le plus", "Celui dont les autres sont en sécurité par sa langue et sa main", "Celui qui prie toute la nuit", "Celui qui donne le plus d'argent"],
    correctIndex: 1,
  },
  {
    id: "bm-m-4",
    categoryId: "bonnes-manieres",
    difficulty: "moyen",
    question: "Parmi ces droits, lequel n'est PAS un droit du voisin en Islam ?",
    choices: ["Ne pas lui nuire", "L'aider s'il est dans le besoin", "Le convertir de force", "Respecter sa vie privée"],
    correctIndex: 2,
  },
  {
    id: "bm-m-5",
    categoryId: "bonnes-manieres",
    difficulty: "moyen",
    question: "Parmi ces qualités, laquelle le Prophète ﷺ a-t-il le plus recommandée ?",
    choices: ["La richesse", "La patience (sabr)", "La force physique", "La beauté"],
    correctIndex: 1,
  },
  // --- Difficile (5) ---
  {
    id: "bm-d-1",
    categoryId: "bonnes-manieres",
    difficulty: "difficile",
    question: "Le Prophète ﷺ a été envoyé pour :",
    choices: ["Établir un empire", "Parfaire les bonnes mœurs", "Interdire tout plaisir", "Remplacer les anciennes religions"],
    correctIndex: 1,
  },
  {
    id: "bm-d-2",
    categoryId: "bonnes-manieres",
    difficulty: "difficile",
    question: "La croyance au destin excuse-t-elle les péchés ?",
    choices: ["Oui, toujours", "Non, l'homme reste responsable de ses choix", "Seulement pour les grands péchés", "Seulement pour les petits péchés"],
    correctIndex: 1,
  },
  {
    id: "bm-d-3",
    categoryId: "bonnes-manieres",
    difficulty: "difficile",
    question: "Le silence face à une injustice est :",
    choices: ["Toujours recommandé", "Parfois complice du mal", "Toujours obligatoire", "Sans importance"],
    correctIndex: 1,
  },
  {
    id: "bm-d-4",
    categoryId: "bonnes-manieres",
    difficulty: "difficile",
    question: "La meilleure façon de conseiller quelqu'un est :",
    choices: ["En public pour humilier", "En privé avec douceur et sagesse", "En criant fort", "En ignorant la personne"],
    correctIndex: 1,
  },
  {
    id: "bm-d-5",
    categoryId: "bonnes-manieres",
    difficulty: "difficile",
    question: "L'humilité en Islam signifie :",
    choices: ["Se rabaisser excessivement", "Reconnaître ses défauts et remercier Allah", "Être faible et soumis", "Ne jamais exprimer son opinion"],
    correctIndex: 1,
  },

  // ============================================================================
  // === PRIÈRE (PRINCIPES) (15 questions) ===
  // ============================================================================
  // --- Facile (5) ---
  {
    id: "pg-f-1",
    categoryId: "priere-generale",
    difficulty: "facile",
    question: "Combien de prières obligatoires y a-t-il par jour ?",
    choices: ["3", "4", "5", "6"],
    correctIndex: 2,
  },
  {
    id: "pg-f-2",
    categoryId: "priere-generale",
    difficulty: "facile",
    question: "La prière est un pilier de :",
    choices: ["La foi uniquement", "L'Islam", "La culture", "L'histoire"],
    correctIndex: 1,
  },
  {
    id: "pg-f-3",
    categoryId: "priere-generale",
    difficulty: "facile",
    question: "La direction de la prière (Qibla) est vers :",
    choices: ["Jérusalem", "La Kaaba à La Mecque", "Médine", "Le ciel"],
    correctIndex: 1,
  },
  {
    id: "pg-f-4",
    categoryId: "priere-generale",
    difficulty: "facile",
    question: "Avant la prière, il faut faire :",
    choices: ["Rien", "Les ablutions (wudu)", "Un jeûne", "Un sacrifice"],
    correctIndex: 1,
  },
  {
    id: "pg-f-5",
    categoryId: "priere-generale",
    difficulty: "facile",
    question: "La prière du vendredi (Jumu'a) est :",
    choices: ["Facultative", "Obligatoire pour les hommes musulmans", "Interdite", "Pour les femmes uniquement"],
    correctIndex: 1,
  },
  // --- Moyen (5) ---
  {
    id: "pg-m-1",
    categoryId: "priere-generale",
    difficulty: "moyen",
    question: "La prière a été rendue obligatoire lors de :",
    choices: ["La Hijra", "L'Isra' et Mi'râj", "La bataille de Badr", "La conquête de La Mecque"],
    correctIndex: 1,
  },
  {
    id: "pg-m-2",
    categoryId: "priere-generale",
    difficulty: "moyen",
    question: "Parmi ces conditions de la prière, laquelle est correcte ?",
    choices: ["Avoir de l'argent", "Être en état de pureté", "Être savant", "Être marié"],
    correctIndex: 1,
  },
  {
    id: "pg-m-3",
    categoryId: "priere-generale",
    difficulty: "moyen",
    question: "Si on rate une prière obligatoire, on doit :",
    choices: ["Ne plus jamais prier", "La rattraper dès que possible", "Attendre la prochaine prière", "Faire un sacrifice"],
    correctIndex: 1,
  },
  {
    id: "pg-m-4",
    categoryId: "priere-generale",
    difficulty: "moyen",
    question: "La prière en congregation (jamâ'a) est :",
    choices: ["Interdite", "Recommandée et plus méritoire", "Obligatoire pour tous", "Réservée aux femmes"],
    correctIndex: 1,
  },
  {
    id: "pg-m-5",
    categoryId: "priere-generale",
    difficulty: "moyen",
    question: "Le premier acte de la prière est :",
    choices: ["La récitation", "Le Takbir (Allahu Akbar)", "La prosternation", "Le salut final"],
    correctIndex: 1,
  },
  // --- Difficile (5) ---
  {
    id: "pg-d-1",
    categoryId: "priere-generale",
    difficulty: "difficile",
    question: "La prière est décrite dans le Coran comme :",
    choices: ["Une charge lourde", "Une obligation à des heures déterminées", "Une option", "Un acte culturel"],
    correctIndex: 1,
  },
  {
    id: "pg-d-2",
    categoryId: "priere-generale",
    difficulty: "difficile",
    question: "Parmi ces annulations des ablutions, laquelle est reconnue par toutes les écoles ?",
    choices: ["Dormir debout", "Les besoins naturels (urine, selles, gaz)", "Manger de la viande", "Boire de l'eau"],
    correctIndex: 1,
  },
  {
    id: "pg-d-3",
    categoryId: "priere-generale",
    difficulty: "difficile",
    question: "La prière de l'éclipse (Kusûf) est :",
    choices: ["Obligatoire", "Recommandée (Sunnah)", "Interdite", "Inexistante"],
    correctIndex: 1,
  },
  {
    id: "pg-d-4",
    categoryId: "priere-generale",
    difficulty: "difficile",
    question: "Le voyageur peut :",
    choices: ["Ne jamais prier", "Raccourcir certaines prières selon des conditions", "Prier 10 fois par jour", "Changer la direction de la Qibla"],
    correctIndex: 1,
  },
  {
    id: "pg-d-5",
    categoryId: "priere-generale",
    difficulty: "difficile",
    question: "La prière est le premier acte sur lequel on sera interrogé au Jour dernier selon un hadith :",
    choices: ["Vrai", "Faux", "Seulement pour les femmes", "Seulement pour les hommes"],
    correctIndex: 0,
  },

  // ============================================================================
  // === JEÛNE DE RAMADAN (15 questions) ===
  // ============================================================================
  // --- Facile (5) ---
  {
    id: "jr-f-1",
    categoryId: "jeune-ramadan",
    difficulty: "facile",
    question: "Le jeûne de Ramadan est un pilier de :",
    choices: ["La foi", "L'Islam", "La culture", "L'histoire"],
    correctIndex: 1,
  },
  {
    id: "jr-f-2",
    categoryId: "jeune-ramadan",
    difficulty: "facile",
    question: "Le jeûne consiste à s'abstenir de :",
    choices: ["Parler", "Manger, boire et relations intimes de l'aube au coucher du soleil", "Dormir", "Travailler"],
    correctIndex: 1,
  },
  {
    id: "jr-f-3",
    categoryId: "jeune-ramadan",
    difficulty: "facile",
    question: "Le mois de Ramadan est le :",
    choices: ["1er mois", "5e mois", "9e mois", "12e mois"],
    correctIndex: 2,
  },
  {
    id: "jr-f-4",
    categoryId: "jeune-ramadan",
    difficulty: "facile",
    question: "La nuit du Destin (Laylat al-Qadr) se trouve dans :",
    choices: ["La 1ère semaine", "Les 10 dernières nuits", "La 2e semaine", "La 3e semaine"],
    correctIndex: 1,
  },
  {
    id: "jr-f-5",
    categoryId: "jeune-ramadan",
    difficulty: "facile",
    question: "À la fin du Ramadan, on célèbre :",
    choices: ["L'Aïd al-Adha", "L'Aïd al-Fitr", "Le vendredi", "Le jour de l'an"],
    correctIndex: 1,
  },
  // --- Moyen (5) ---
  {
    id: "jr-m-1",
    categoryId: "jeune-ramadan",
    difficulty: "moyen",
    question: "Qui est dispensé du jeûne selon le consensus ?",
    choices: ["Les riches", "Les malades, voyageurs, femmes enceintes selon des conditions", "Les enfants uniquement", "Personne"],
    correctIndex: 1,
  },
  {
    id: "jr-m-2",
    categoryId: "jeune-ramadan",
    difficulty: "moyen",
    question: "Celui qui ne peut pas jeûner doit :",
    choices: ["Ne rien faire", "Rattraper les jours ou nourrir un pauvre selon les cas", "Payer une amende", "Jeûner le double"],
    correctIndex: 1,
  },
  {
    id: "jr-m-3",
    categoryId: "jeune-ramadan",
    difficulty: "moyen",
    question: "Le repas de l'aube s'appelle :",
    choices: ["Iftar", "Suhoor", "Ghada", "Asha"],
    correctIndex: 1,
  },
  {
    id: "jr-m-4",
    categoryId: "jeune-ramadan",
    difficulty: "moyen",
    question: "Le repas de rupture du jeûne s'appelle :",
    choices: ["Suhoor", "Iftar", "Ghada", "Fajr"],
    correctIndex: 1,
  },
  {
    id: "jr-m-5",
    categoryId: "jeune-ramadan",
    difficulty: "moyen",
    question: "La prière spéciale de Tarawih se fait :",
    choices: ["Le matin", "La nuit pendant Ramadan", "Le vendredi", "Le jour de l'Aïd"],
    correctIndex: 1,
  },
  // --- Difficile (5) ---
  {
    id: "jr-d-1",
    categoryId: "jeune-ramadan",
    difficulty: "difficile",
    question: "Le jeûne de Ramadan a été rendu obligatoire en l'an :",
    choices: ["1 H", "2 H", "5 H", "10 H"],
    correctIndex: 1,
  },
  {
    id: "jr-d-2",
    categoryId: "jeune-ramadan",
    difficulty: "difficile",
    question: "La nuit du Destin est meilleure que :",
    choices: ["100 jours", "1000 mois", "10 ans", "50 ans"],
    correctIndex: 1,
  },
  {
    id: "jr-d-3",
    categoryId: "jeune-ramadan",
    difficulty: "difficile",
    question: "Parmi ces actes, lequel annule le jeûne selon le consensus ?",
    choices: ["Se baigner", "Manger ou boire intentionnellement", "Se brosser les dents", "Dormir"],
    correctIndex: 1,
  },
  {
    id: "jr-d-4",
    categoryId: "jeune-ramadan",
    difficulty: "difficile",
    question: "Le jeûne vise principalement à développer :",
    choices: ["La faim", "La piété (Taqwa)", "La richesse", "La force"],
    correctIndex: 1,
  },
  {
    id: "jr-d-5",
    categoryId: "jeune-ramadan",
    difficulty: "difficile",
    question: "Le jeûne des 6 jours de Shawwal après Ramadan est :",
    choices: ["Obligatoire", "Recommandé (Sunnah)", "Interdit", "Inexistant"],
    correctIndex: 1,
  },

  // ============================================================================
  // === ZAKAT (PRINCIPES) (15 questions) ===
  // ============================================================================
  // --- Facile (5) ---
  {
    id: "zk-f-1",
    categoryId: "zakah-generale",
    difficulty: "facile",
    question: "La Zakat est un pilier de :",
    choices: ["La foi", "L'Islam", "La culture", "L'histoire"],
    correctIndex: 1,
  },
  {
    id: "zk-f-2",
    categoryId: "zakah-generale",
    difficulty: "facile",
    question: "La Zakat signifie linguistiquement :",
    choices: ["Diminution", "Purification et croissance", "Perte", "Donation"],
    correctIndex: 1,
  },
  {
    id: "zk-f-3",
    categoryId: "zakah-generale",
    difficulty: "facile",
    question: "La Zakat est obligatoire sur :",
    choices: ["Tout le monde", "Ceux qui atteignent le seuil minimum (Nisab)", "Les pauvres uniquement", "Les enfants uniquement"],
    correctIndex: 1,
  },
  {
    id: "zk-f-4",
    categoryId: "zakah-generale",
    difficulty: "facile",
    question: "La Zakat se donne principalement à :",
    choices: ["Aux riches", "Aux pauvres et nécessiteux", "Aux animaux", "Aux temples"],
    correctIndex: 1,
  },
  {
    id: "zk-f-5",
    categoryId: "zakah-generale",
    difficulty: "facile",
    question: "Le taux de Zakat sur l'or et l'argent est de :",
    choices: ["1%", "2,5%", "5%", "10%"],
    correctIndex: 1,
  },
  // --- Moyen (5) ---
  {
    id: "zk-m-1",
    categoryId: "zakah-generale",
    difficulty: "moyen",
    question: "La Zakat doit être payée :",
    choices: ["Une fois par mois", "Une fois par an lunaire", "Une fois par semaine", "Jamais"],
    correctIndex: 1,
  },
  {
    id: "zk-m-2",
    categoryId: "zakah-generale",
    difficulty: "moyen",
    question: "Parmi ces catégories, laquelle peut recevoir la Zakat ?",
    choices: ["Les riches", "Les pauvres, les nécessiteux, les voyageurs en difficulté", "Les prophètes", "Les anges"],
    correctIndex: 1,
  },
  {
    id: "zk-m-3",
    categoryId: "zakah-generale",
    difficulty: "moyen",
    question: "La Zakat al-Fitr se donne :",
    choices: ["À n'importe quel moment", "Avant la prière de l'Aïd al-Fitr", "Après l'Aïd", "Pendant le Hajj"],
    correctIndex: 1,
  },
  {
    id: "zk-m-4",
    categoryId: "zakah-generale",
    difficulty: "moyen",
    question: "La Zakat purifie :",
    choices: ["Uniquement l'argent", "Le patrimoine et le cœur du croyant", "Uniquement le corps", "Uniquement la langue"],
    correctIndex: 1,
  },
  {
    id: "zk-m-5",
    categoryId: "zakah-generale",
    difficulty: "moyen",
    question: "Celui qui refuse de payer la Zakat tout en la reconnaissant obligatoire :",
    choices: ["N'a aucun problème", "Commet un péché majeur", "Est récompensé", "Doit payer le double"],
    correctIndex: 1,
  },
  // --- Difficile (5) ---
  {
    id: "zk-d-1",
    categoryId: "zakah-generale",
    difficulty: "difficile",
    question: "Les 8 catégories de bénéficiaires de la Zakat sont mentionnées dans :",
    choices: ["La sourate Al-Baqara", "La sourate At-Tawba", "La sourate Al-Fatiha", "La sourate Al-Ikhlas"],
    correctIndex: 1,
  },
  {
    id: "zk-d-2",
    categoryId: "zakah-generale",
    difficulty: "difficile",
    question: "Le Nisab pour l'or est d'environ :",
    choices: ["50 grammes", "85 grammes", "100 grammes", "200 grammes"],
    correctIndex: 1,
  },
  {
    id: "zk-d-3",
    categoryId: "zakah-generale",
    difficulty: "difficile",
    question: "La Zakat sur les produits agricoles varie selon :",
    choices: ["La couleur des plantes", "Le mode d'irrigation (5% ou 10%)", "La saison", "Le type de sol"],
    correctIndex: 1,
  },
  {
    id: "zk-d-4",
    categoryId: "zakah-generale",
    difficulty: "difficile",
    question: "On ne peut pas donner la Zakat à :",
    choices: ["Un pauvre", "Un membre direct de sa famille à charge (parents, enfants, conjoint)", "Un voyageur", "Un endetté"],
    correctIndex: 1,
  },
  {
    id: "zk-d-5",
    categoryId: "zakah-generale",
    difficulty: "difficile",
    question: "La Zakat est un droit des pauvres sur la richesse des riches :",
    choices: ["Vrai", "Faux", "Seulement en théorie", "Seulement pour les savants"],
    correctIndex: 0,
  },

  // ============================================================================
  // === HAJJ (PRINCIPES) (15 questions) ===
  // ============================================================================
  // --- Facile (5) ---
  {
    id: "hj-f-1",
    categoryId: "hajj-generale",
    difficulty: "facile",
    question: "Le Hajj est un pilier de :",
    choices: ["La foi", "L'Islam", "La culture", "L'histoire"],
    correctIndex: 1,
  },
  {
    id: "hj-f-2",
    categoryId: "hajj-generale",
    difficulty: "facile",
    question: "Le Hajj se déroule dans la ville de :",
    choices: ["Médine", "La Mecque", "Jérusalem", "Damas"],
    correctIndex: 1,
  },
  {
    id: "hj-f-3",
    categoryId: "hajj-generale",
    difficulty: "facile",
    question: "Le Hajj est obligatoire :",
    choices: ["Tous les ans", "Une fois dans la vie si on en a les moyens", "Tous les 5 ans", "Jamais"],
    correctIndex: 1,
  },
  {
    id: "hj-f-4",
    categoryId: "hajj-generale",
    difficulty: "facile",
    question: "Le mois du Hajj est :",
    choices: ["Ramadan", "Dhou al-Hijja", "Chawwal", "Mouharram"],
    correctIndex: 1,
  },
  {
    id: "hj-f-5",
    categoryId: "hajj-generale",
    difficulty: "facile",
    question: "La Kaaba se trouve dans la mosquée :",
    choices: ["Al-Aqsa", "Al-Haram", "Du Prophète", "De Quba"],
    correctIndex: 1,
  },
  // --- Moyen (5) ---
  {
    id: "hj-m-1",
    categoryId: "hajj-generale",
    difficulty: "moyen",
    question: "Le jour de Arafat est le :",
    choices: ["8 Dhou al-Hijja", "9 Dhou al-Hijja", "10 Dhou al-Hijja", "11 Dhou al-Hijja"],
    correctIndex: 1,
  },
  {
    id: "hj-m-2",
    categoryId: "hajj-generale",
    difficulty: "moyen",
    question: "Le sacrifice (Qurbani) se fait le :",
    choices: ["8 Dhou al-Hijja", "9 Dhou al-Hijja", "10 Dhou al-Hijja", "12 Dhou al-Hijja"],
    correctIndex: 2,
  },
  {
    id: "hj-m-3",
    categoryId: "hajj-generale",
    difficulty: "moyen",
    question: "Les tours autour de la Kaaba s'appellent :",
    choices: ["Sa'i", "Tawaf", "Wuquf", "Rami"],
    correctIndex: 1,
  },
  {
    id: "hj-m-4",
    categoryId: "hajj-generale",
    difficulty: "moyen",
    question: "La marche entre Safa et Marwa s'appelle :",
    choices: ["Tawaf", "Sa'i", "Wuquf", "Ihram"],
    correctIndex: 1,
  },
  {
    id: "hj-m-5",
    categoryId: "hajj-generale",
    difficulty: "moyen",
    question: "L'état de consécration pour le Hajj s'appelle :",
    choices: ["Halal", "Ihram", "Haram", "Tahara"],
    correctIndex: 1,
  },
  // --- Difficile (5) ---
  {
    id: "hj-d-1",
    categoryId: "hajj-generale",
    difficulty: "difficile",
    question: "Le Hajj d'adieu du Prophète ﷺ a eu lieu en l'an :",
    choices: ["8 H", "9 H", "10 H", "11 H"],
    correctIndex: 2,
  },
  {
    id: "hj-d-2",
    categoryId: "hajj-generale",
    difficulty: "difficile",
    question: "Les conditions du Hajj incluent :",
    choices: ["Être musulman, majeur, sain d'esprit, libre et avoir les moyens", "Être riche uniquement", "Être savant", "Être marié"],
    correctIndex: 0,
  },
  {
    id: "hj-d-3",
    categoryId: "hajj-generale",
    difficulty: "difficile",
    question: "Le jet des pierres symbolise :",
    choices: ["La lapidation de Satan", "Un jeu", "Une tradition culturelle", "Un sacrifice"],
    correctIndex: 0,
  },
  {
    id: "hj-d-4",
    categoryId: "hajj-generale",
    difficulty: "difficile",
    question: "Le Hajj efface :",
    choices: ["Rien", "Les péchés antérieurs selon des conditions", "Tous les péchés sans exception", "Uniquement les petits péchés"],
    correctIndex: 1,
  },
  {
    id: "hj-d-5",
    categoryId: "hajj-generale",
    difficulty: "difficile",
    question: "La Omra est :",
    choices: ["Obligatoire comme le Hajj", "Recommandée et peut se faire toute l'année", "Interdite", "Identique au Hajj"],
    correctIndex: 1,
  },

  // ============================================================================
  // === HISTOIRES DU CORAN (15 questions) ===
  // ============================================================================
  // --- Facile (5) ---
  {
    id: "hc-f-1",
    categoryId: "histoires-coran",
    difficulty: "facile",
    question: "Quelle histoire est racontée dans la sourate Yousouf ?",
    choices: ["L'histoire de Moïse", "L'histoire de Joseph", "L'histoire de Jésus", "L'histoire de Noé"],
    correctIndex: 1,
  },
  {
    id: "hc-f-2",
    categoryId: "histoires-coran",
    difficulty: "facile",
    question: "Quel prophète a été jeté dans le feu ?",
    choices: ["Moussa", "Ibrahim", "Issa", "Nouh"],
    correctIndex: 1,
  },
  {
    id: "hc-f-3",
    categoryId: "histoires-coran",
    difficulty: "facile",
    question: "Quel prophète a construit l'arche ?",
    choices: ["Nouh", "Moussa", "Ibrahim", "Issa"],
    correctIndex: 0,
  },
  {
    id: "hc-f-4",
    categoryId: "histoires-coran",
    difficulty: "facile",
    question: "Quel prophète a été avalé par un poisson ?",
    choices: ["Younès", "Yousouf", "Moussa", "Ibrahim"],
    correctIndex: 0,
  },
  {
    id: "hc-f-5",
    categoryId: "histoires-coran",
    difficulty: "facile",
    question: "Quelle reine est mentionnée dans le Coran ?",
    choices: ["La reine de Saba", "La reine d'Égypte", "La reine de Perse", "La reine de Rome"],
    correctIndex: 0,
  },
  // --- Moyen (5) ---
  {
    id: "hc-m-1",
    categoryId: "histoires-coran",
    difficulty: "moyen",
    question: "Dans quelle sourate trouve-t-on l'histoire des gens de la caverne ?",
    choices: ["Al-Kahf", "Yousouf", "Maryam", "Al-Anbiya"],
    correctIndex: 0,
  },
  {
    id: "hc-m-2",
    categoryId: "histoires-coran",
    difficulty: "moyen",
    question: "L'histoire de Moïse et Khidr se trouve dans la sourate :",
    choices: ["Al-Kahf", "Yousouf", "Taha", "Al-Qasas"],
    correctIndex: 0,
  },
  {
    id: "hc-m-3",
    categoryId: "histoires-coran",
    difficulty: "moyen",
    question: "Quel prophète a parlé dans son berceau ?",
    choices: ["Yahya", "Issa", "Moussa", "Yousouf"],
    correctIndex: 1,
  },
  {
    id: "hc-m-4",
    categoryId: "histoires-coran",
    difficulty: "moyen",
    question: "L'histoire de la vache des Enfants d'Israël se trouve dans la sourate :",
    choices: ["Al-Baqara", "Al-Imran", "An-Nisa", "Al-Ma'ida"],
    correctIndex: 0,
  },
  {
    id: "hc-m-5",
    categoryId: "histoires-coran",
    difficulty: "moyen",
    question: "Quel peuple a été détruit par un cri ?",
    choices: ["Les gens de Thamud", "Les gens de Noé", "Les Égyptiens", "Les Romains"],
    correctIndex: 0,
  },
  // --- Difficile (5) ---
  {
    id: "hc-d-1",
    categoryId: "histoires-coran",
    difficulty: "difficile",
    question: "L'histoire de Goliath (Jalut) et David (Dawud) se trouve dans :",
    choices: ["Al-Baqara", "Yousouf", "Maryam", "Al-Kahf"],
    correctIndex: 0,
  },
  {
    id: "hc-d-2",
    categoryId: "histoires-coran",
    difficulty: "difficile",
    question: "Quel prophète a demandé à voir Allah ?",
    choices: ["Moussa", "Ibrahim", "Issa", "Nouh"],
    correctIndex: 0,
  },
  {
    id: "hc-d-3",
    categoryId: "histoires-coran",
    difficulty: "difficile",
    question: "L'histoire des compagnons de l'éléphant se trouve dans la sourate :",
    choices: ["Al-Fil", "Al-Quraish", "Al-Ma'un", "Al-Kawthar"],
    correctIndex: 0,
  },
  {
    id: "hc-d-4",
    categoryId: "histoires-coran",
    difficulty: "difficile",
    question: "Quel roi a rencontré le prophète Souleymane ?",
    choices: ["La reine de Saba", "Pharaon", "Nemrod", "Cyrus"],
    correctIndex: 0,
  },
  {
    id: "hc-d-5",
    categoryId: "histoires-coran",
    difficulty: "difficile",
    question: "Les histoires du Coran visent principalement à :",
    choices: ["Divertir", "Instruire et tirer des leçons", "Effrayer", "Remplacer l'histoire"],
    correctIndex: 1,
  },

  // ============================================================================
  // === SOURATES CONNUES (15 questions) ===
  // ============================================================================
  // --- Facile (5) ---
  {
    id: "sk-f-1",
    categoryId: "sourates-connues",
    difficulty: "facile",
    question: "Quelle est la première sourate du Coran ?",
    choices: ["Al-Baqara", "Al-Fatiha", "Al-Ikhlas", "An-Nas"],
    correctIndex: 1,
  },
  {
    id: "sk-f-2",
    categoryId: "sourates-connues",
    difficulty: "facile",
    question: "Quelle sourate est appelée « le cœur du Coran » ?",
    choices: ["Yâ-Sîn", "Al-Fatiha", "Al-Baqara", "Al-Mulk"],
    correctIndex: 0,
  },
  {
    id: "sk-f-3",
    categoryId: "sourates-connues",
    difficulty: "facile",
    question: "Quelle est la plus longue sourate du Coran ?",
    choices: ["Al-Fatiha", "Al-Baqara", "Al-Imran", "An-Nisa"],
    correctIndex: 1,
  },
  {
    id: "sk-f-4",
    categoryId: "sourates-connues",
    difficulty: "facile",
    question: "Quelle sourate équivaut à un tiers du Coran ?",
    choices: ["Al-Ikhlas", "Al-Fatiha", "Al-Kawthar", "An-Nas"],
    correctIndex: 0,
  },
  {
    id: "sk-f-5",
    categoryId: "sourates-connues",
    difficulty: "facile",
    question: "Les sourates Al-Falaq et An-Nas sont appelées :",
    choices: ["Les protectrices", "Les longues", "Les médinoises", "Les historiques"],
    correctIndex: 0,
  },
  // --- Moyen (5) ---
  {
    id: "sk-m-1",
    categoryId: "sourates-connues",
    difficulty: "moyen",
    question: "La sourate Al-Kahf est recommandée le :",
    choices: ["Lundi", "Vendredi", "Mercredi", "Dimanche"],
    correctIndex: 1,
  },
  {
    id: "sk-m-2",
    categoryId: "sourates-connues",
    difficulty: "moyen",
    question: "La sourate Al-Mulk protège selon un hadith de :",
    choices: ["La pauvreté", "Le châtiment de la tombe", "La maladie", "La guerre"],
    correctIndex: 1,
  },
  {
    id: "sk-m-3",
    categoryId: "sourates-connues",
    difficulty: "moyen",
    question: "La sourate Ar-Rahman est connue comme :",
    choices: ["La fiancée du Coran", "Le cœur du Coran", "La protectrice", "La dernière"],
    correctIndex: 0,
  },
  {
    id: "sk-m-4",
    categoryId: "sourates-connues",
    difficulty: "moyen",
    question: "La sourate Al-Fatiha est obligatoire dans :",
    choices: ["Toutes les unités de prière", "La prière du vendredi uniquement", "La prière de nuit uniquement", "Jamais"],
    correctIndex: 0,
  },
  {
    id: "sk-m-5",
    categoryId: "sourates-connues",
    difficulty: "moyen",
    question: "La dernière sourate révélée est :",
    choices: ["An-Nas", "An-Nasr", "Al-Fatiha", "Al-Baqara"],
    correctIndex: 1,
  },
  // --- Difficile (5) ---
  {
    id: "sk-d-1",
    categoryId: "sourates-connues",
    difficulty: "difficile",
    question: "La sourate At-Tawba est la seule sans :",
    choices: ["Basmala au début", "Versets", "Prosternation", "Récitation"],
    correctIndex: 0,
  },
  {
    id: "sk-d-2",
    categoryId: "sourates-connues",
    difficulty: "difficile",
    question: "La sourate Al-Isra contient le verset sur :",
    choices: ["Le voyage nocturne", "La création", "Le jugement", "Le paradis"],
    correctIndex: 0,
  },
  {
    id: "sk-d-3",
    categoryId: "sourates-connues",
    difficulty: "difficile",
    question: "La sourate Maryam parle principalement de :",
    choices: ["Marie et Jésus", "Moïse", "Abraham", "Noé"],
    correctIndex: 0,
  },
  {
    id: "sk-d-4",
    categoryId: "sourates-connues",
    difficulty: "difficile",
    question: "La sourate Al-Hujurat contient des règles sur :",
    choices: ["Les bonnes manières et l'éthique sociale", "Le commerce", "La guerre", "Le mariage"],
    correctIndex: 0,
  },
  {
    id: "sk-d-5",
    categoryId: "sourates-connues",
    difficulty: "difficile",
    question: "Les sourates commençant par des lettres isolées sont appelées :",
    choices: ["Al-Muqatta'at", "Al-Makkiyat", "Al-Madaniyat", "Al-Mathani"],
    correctIndex: 0,
  },

  // ============================================================================
  // === DOU'AS DU CORAN (15 questions) ===
  // ============================================================================
  // --- Facile (5) ---
  {
    id: "dc-f-1",
    categoryId: "duaas-coran",
    difficulty: "facile",
    question: "« Rabbana atina fid-dunya hasanatan... » demande :",
    choices: ["La richesse uniquement", "Le bien dans ce monde et l'au-delà", "La vengeance", "La guerre"],
    correctIndex: 1,
  },
  {
    id: "dc-f-2",
    categoryId: "duaas-coran",
    difficulty: "facile",
    question: "« Rabbij'alni muqîmas-salât » est une demande de :",
    choices: ["Richesse", "Établir la prière", "Voyage", "Mariage"],
    correctIndex: 1,
  },
  {
    id: "dc-f-3",
    categoryId: "duaas-coran",
    difficulty: "facile",
    question: "« Rabbanaghfir li wa li-walidayya » demande le pardon pour :",
    choices: ["Soi uniquement", "Soi et ses parents", "Ses ennemis", "Les animaux"],
    correctIndex: 1,
  },
  {
    id: "dc-f-4",
    categoryId: "duaas-coran",
    difficulty: "facile",
    question: "« Hasbunallahu wa ni'mal wakil » signifie :",
    choices: ["Allah nous suffit", "Nous sommes riches", "Nous voyageons", "Nous jeûnons"],
    correctIndex: 0,
  },
  {
    id: "dc-f-5",
    categoryId: "duaas-coran",
    difficulty: "facile",
    question: "« Rabbanâ la tu'âkhidhnâ... » demande à Allah de ne pas :",
    choices: ["Nous punir pour nos oublis et erreurs", "Nous donner de l'argent", "Nous faire voyager", "Nous marier"],
    correctIndex: 0,
  },
  // --- Moyen (5) ---
  {
    id: "dc-m-1",
    categoryId: "duaas-coran",
    difficulty: "moyen",
    question: "La dou'a « Rabbana âtinâ... » se trouve dans la sourate :",
    choices: ["Al-Baqara", "Al-Fatiha", "Al-Ikhlas", "An-Nas"],
    correctIndex: 0,
  },
  {
    id: "dc-m-2",
    categoryId: "duaas-coran",
    difficulty: "moyen",
    question: "« Rabbî zidnî 'ilman » est une demande d'augmentation de :",
    choices: ["Richesse", "Savoir", "Enfants", "Temps"],
    correctIndex: 1,
  },
  {
    id: "dc-m-3",
    categoryId: "duaas-coran",
    difficulty: "moyen",
    question: "« Rabbî innî limâ anzalta ilayya min khairin faqîr » a été dite par :",
    choices: ["Moussa", "Ibrahim", "Issa", "Nouh"],
    correctIndex: 0,
  },
  {
    id: "dc-m-4",
    categoryId: "duaas-coran",
    difficulty: "moyen",
    question: "« Rabbana afrigh 'alayna sabran » demande :",
    choices: ["De la patience", "De la richesse", "Du pouvoir", "De la beauté"],
    correctIndex: 0,
  },
  {
    id: "dc-m-5",
    categoryId: "duaas-coran",
    difficulty: "moyen",
    question: "La dou'a des croyants dans la sourate Al-Furqan est :",
    choices: ["« Rabbana hab lana min azwajina... »", "« Rabbana atina... »", "« Hasbunallah... »", "« La ilaha illa Allah »"],
    correctIndex: 0,
  },
  // --- Difficile (5) ---
  {
    id: "dc-d-1",
    categoryId: "duaas-coran",
    difficulty: "difficile",
    question: "« Rabbî audhu bika min hamazâtish-shayâtîn » se trouve dans la sourate :",
    choices: ["Al-Mu'minun", "Al-Fatiha", "Al-Baqara", "Al-Ikhlas"],
    correctIndex: 0,
  },
  {
    id: "dc-d-2",
    categoryId: "duaas-coran",
    difficulty: "difficile",
    question: "La dou'a « Rabbana wa la tuhammilna... » demande de ne pas porter :",
    choices: ["Un fardeau au-delà de nos capacités", "De l'argent", "Des enfants", "Des responsabilités"],
    correctIndex: 0,
  },
  {
    id: "dc-d-3",
    categoryId: "duaas-coran",
    difficulty: "difficile",
    question: "« Rabbî ij'al hada al-balada amînan » est une dou'a de :",
    choices: ["Ibrahim pour La Mecque", "Moussa pour l'Égypte", "Issa pour Jérusalem", "Nouh pour l'arche"],
    correctIndex: 0,
  },
  {
    id: "dc-d-4",
    categoryId: "duaas-coran",
    difficulty: "difficile",
    question: "La dou'a « Rabbana wa adkhilhum... » demande l'entrée dans :",
    choices: ["Les jardins d'Éden (Paradis)", "La Mecque", "Médine", "Jérusalem"],
    correctIndex: 0,
  },
  {
    id: "dc-d-5",
    categoryId: "duaas-coran",
    difficulty: "difficile",
    question: "Les dou'as du Coran sont :",
    choices: ["Des modèles d'invocations pour les croyants", "Des histoires uniquement", "Des lois uniquement", "Des interdictions"],
    correctIndex: 0,
  },

  // ============================================================================
  // === FAMILLE DU PROPHÈTE ﷺ (15 questions) ===
  // ============================================================================
  // --- Facile (5) ---
  {
    id: "fp-f-1",
    categoryId: "famille-prophete",
    difficulty: "facile",
    question: "La première épouse du Prophète ﷺ était :",
    choices: ["'Âïsha", "Khadîja", "Hafsah", "Zaynab"],
    correctIndex: 1,
  },
  {
    id: "fp-f-2",
    categoryId: "famille-prophete",
    difficulty: "facile",
    question: "Le père du Prophète ﷺ s'appelait :",
    choices: ["Abû Tâlib", "'Abd Allah", "'Abd al-Muttalib", "Hâmza"],
    correctIndex: 1,
  },
  {
    id: "fp-f-3",
    categoryId: "famille-prophete",
    difficulty: "facile",
    question: "La mère du Prophète ﷺ s'appelait :",
    choices: ["Khadîja", "Âmina", "Fatima", "Zaynab"],
    correctIndex: 1,
  },
  {
    id: "fp-f-4",
    categoryId: "famille-prophete",
    difficulty: "facile",
    question: "La fille du Prophète ﷺ qui a épousé Ali est :",
    choices: ["Ruqayya", "Fatima", "Umm Kulthum", "Zaynab"],
    correctIndex: 1,
  },
  {
    id: "fp-f-5",
    categoryId: "famille-prophete",
    difficulty: "facile",
    question: "L'oncle du Prophète ﷺ qui l'a protégé était :",
    choices: ["Abû Lahab", "Abû Tâlib", "Hamza", "Abbas"],
    correctIndex: 1,
  },
  // --- Moyen (5) ---
  {
    id: "fp-m-1",
    categoryId: "famille-prophete",
    difficulty: "moyen",
    question: "Combien d'enfants le Prophète ﷺ a-t-il eu avec Khadîja ?",
    choices: ["2", "4", "6", "8"],
    correctIndex: 2,
  },
  {
    id: "fp-m-2",
    categoryId: "famille-prophete",
    difficulty: "moyen",
    question: "La mère des croyants la plus jeune était :",
    choices: ["Khadîja", "'Âïsha", "Hafsah", "Sawda"],
    correctIndex: 1,
  },
  {
    id: "fp-m-3",
    categoryId: "famille-prophete",
    difficulty: "moyen",
    question: "Le grand-père du Prophète ﷺ qui l'a élevé était :",
    choices: ["Abû Tâlib", "'Abd al-Muttalib", "Abû Lahab", "Hamza"],
    correctIndex: 1,
  },
  {
    id: "fp-m-4",
    categoryId: "famille-prophete",
    difficulty: "moyen",
    question: "L'épouse du Prophète ﷺ qui était fille d'Abû Bakr est :",
    choices: ["Hafsah", "'Âïsha", "Umm Salama", "Zaynab"],
    correctIndex: 1,
  },
  {
    id: "fp-m-5",
    categoryId: "famille-prophete",
    difficulty: "moyen",
    question: "Le cousin et gendre du Prophète ﷺ était :",
    choices: ["Abû Bakr", "Umar", "Ali", "Uthman"],
    correctIndex: 2,
  },
  // --- Difficile (5) ---
  {
    id: "fp-d-1",
    categoryId: "famille-prophete",
    difficulty: "difficile",
    question: "La première personne à avoir cru au Prophète ﷺ parmi les femmes était :",
    choices: ["'Âïsha", "Khadîja", "Fatima", "Zaynab"],
    correctIndex: 1,
  },
  {
    id: "fp-d-2",
    categoryId: "famille-prophete",
    difficulty: "difficile",
    question: "Le fils du Prophète ﷺ qui est décédé en bas âge était :",
    choices: ["Al-Qasim et Abdullah", "Ibrahim uniquement", "Al-Qasim uniquement", "Aucun"],
    correctIndex: 0,
  },
  {
    id: "fp-d-3",
    categoryId: "famille-prophete",
    difficulty: "difficile",
    question: "L'épouse du Prophète ﷺ qui était veuve avant lui était :",
    choices: ["'Âïsha", "Sawda", "Khadîja", "Fatima"],
    correctIndex: 1,
  },
  {
    id: "fp-d-4",
    categoryId: "famille-prophete",
    difficulty: "difficile",
    question: "La nourrice du Prophète ﷺ s'appelait :",
    choices: ["Halima", "Khadîja", "Âmina", "Zaynab"],
    correctIndex: 0,
  },
  {
    id: "fp-d-5",
    categoryId: "famille-prophete",
    difficulty: "difficile",
    question: "Respecter la famille du Prophète ﷺ est :",
    choices: ["Une obligation pour les croyants", "Optionnel", "Interdit", "Réservé aux savants"],
    correctIndex: 0,
  },

  // ============================================================================
  // === MOSQUÉES SACRÉES (15 questions) ===
  // ============================================================================
  // --- Facile (5) ---
  {
    id: "ms-f-1",
    categoryId: "mosquees-sacrees",
    difficulty: "facile",
    question: "Combien de mosquées sacrées y a-t-il en Islam ?",
    choices: ["2", "3", "4", "5"],
    correctIndex: 1,
  },
  {
    id: "ms-f-2",
    categoryId: "mosquees-sacrees",
    difficulty: "facile",
    question: "La mosquée Al-Haram se trouve à :",
    choices: ["Médine", "La Mecque", "Jérusalem", "Damas"],
    correctIndex: 1,
  },
  {
    id: "ms-f-3",
    categoryId: "mosquees-sacrees",
    difficulty: "facile",
    question: "La mosquée du Prophète se trouve à :",
    choices: ["La Mecque", "Médine", "Jérusalem", "Bagdad"],
    correctIndex: 1,
  },
  {
    id: "ms-f-4",
    categoryId: "mosquees-sacrees",
    difficulty: "facile",
    question: "La mosquée Al-Aqsa se trouve à :",
    choices: ["La Mecque", "Médine", "Jérusalem", "Le Caire"],
    correctIndex: 2,
  },
  {
    id: "ms-f-5",
    categoryId: "mosquees-sacrees",
    difficulty: "facile",
    question: "La Kaaba se trouve dans la mosquée :",
    choices: ["Al-Aqsa", "Al-Haram", "Du Prophète", "De Quba"],
    correctIndex: 1,
  },
  // --- Moyen (5) ---
  {
    id: "ms-m-1",
    categoryId: "mosquees-sacrees",
    difficulty: "moyen",
    question: "Une prière dans la mosquée Al-Haram équivaut à :",
    choices: ["10 prières", "100 000 prières", "1 000 prières", "500 prières"],
    correctIndex: 1,
  },
  {
    id: "ms-m-2",
    categoryId: "mosquees-sacrees",
    difficulty: "moyen",
    question: "Une prière dans la mosquée du Prophète équivaut à :",
    choices: ["10 prières", "1 000 prières", "100 prières", "50 prières"],
    correctIndex: 1,
  },
  {
    id: "ms-m-3",
    categoryId: "mosquees-sacrees",
    difficulty: "moyen",
    question: "Une prière dans la mosquée Al-Aqsa équivaut à :",
    choices: ["10 prières", "500 prières", "100 prières", "50 prières"],
    correctIndex: 1,
  },
  {
    id: "ms-m-4",
    categoryId: "mosquees-sacrees",
    difficulty: "moyen",
    question: "Le voyage nocturne (Isra) a emmené le Prophète ﷺ de :",
    choices: ["La Mecque à Jérusalem", "Médine à La Mecque", "Jérusalem au ciel", "La Mecque à Médine"],
    correctIndex: 0,
  },
  {
    id: "ms-m-5",
    categoryId: "mosquees-sacrees",
    difficulty: "moyen",
    question: "La première mosquée construite en Islam est :",
    choices: ["Al-Haram", "Quba", "Al-Aqsa", "Du Prophète"],
    correctIndex: 1,
  },
  // --- Difficile (5) ---
  {
    id: "ms-d-1",
    categoryId: "mosquees-sacrees",
    difficulty: "difficile",
    question: "Le Dôme du Rocher se trouve dans l'enceinte de :",
    choices: ["Al-Haram", "Al-Aqsa", "Du Prophète", "De Quba"],
    correctIndex: 1,
  },
  {
    id: "ms-d-2",
    categoryId: "mosquees-sacrees",
    difficulty: "difficile",
    question: "La mosquée Al-Aqsa a été la première Qibla des musulmans pendant :",
    choices: ["6 mois", "16-18 mois", "5 ans", "10 ans"],
    correctIndex: 1,
  },
  {
    id: "ms-d-3",
    categoryId: "mosquees-sacrees",
    difficulty: "difficile",
    question: "Le tombeau du Prophète ﷺ se trouve dans :",
    choices: ["La mosquée Al-Haram", "La mosquée du Prophète à Médine", "Al-Aqsa", "La mosquée de Quba"],
    correctIndex: 1,
  },
  {
    id: "ms-d-4",
    categoryId: "mosquees-sacrees",
    difficulty: "difficile",
    question: "Visiter les trois mosquées sacrées est :",
    choices: ["Un acte recommandé avec de grandes récompenses", "Obligatoire comme le Hajj", "Interdit", "Sans importance"],
    correctIndex: 0,
  },
  {
    id: "ms-d-5",
    categoryId: "mosquees-sacrees",
    difficulty: "difficile",
    question: "Les trois mosquées sacrées sont les seules vers lesquelles :",
    choices: ["On peut voyager spécifiquement pour adorer Allah", "On ne peut pas voyager", "On doit voyager obligatoirement", "On voyage pour le commerce"],
    correctIndex: 0,
  },
];

// Liens de téléchargement pour le partage
const PLAY_STORE_LINK =
  "https://play.google.com/store/apps/details?id=com.kbeghri.halalfinder.android";
const APP_STORE_LINK =
  "https://apps.apple.com/fr/app/halal-vibe/id6758450862";

type ScreenMode = "menu" | "difficulty" | "quiz" | "result";

const QuizIslamScreen: React.FC = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [isDark, setIsDark] = useState(false);
  const [screenMode, setScreenMode] = useState<ScreenMode>("menu");
  const [selectedCategory, setSelectedCategory] = useState<QuizCategory | null>(
    null
  );
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<Difficulty>("facile");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedChoiceIndex, setSelectedChoiceIndex] = useState<number | null>(
    null
  );
  const [score, setScore] = useState(0);
  const [answersCorrect, setAnswersCorrect] = useState<boolean[]>([]);

  const bgColor = isDark ? "#121212" : "#f5f5f5";
  const cardColor = isDark ? "#1f1f1f" : "#ffffff";
  const borderColor = isDark ? "#333333" : "#dddddd";
  const textColor = isDark ? "#f5f5f5" : "#111111";
  const subTextColor = isDark ? "#cccccc" : "#555555";
  const accentColor = isDark ? "#81C784" : "#2e7d32";

  const toggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  const isTwoColumns = width >= 700;

  const getQuestionsForCategoryAndDifficulty = (
    categoryId: QuizCategoryId,
    difficulty: Difficulty
  ) => {
    return QUIZ_QUESTIONS.filter(
      (q) => q.categoryId === categoryId && q.difficulty === difficulty
    );
  };

  const startDifficultySelection = (category: QuizCategory) => {
    const hasAnyQuestions = QUIZ_QUESTIONS.some(
      (q) => q.categoryId === category.id
    );
    if (!hasAnyQuestions) {
      Alert.alert(
        "Questions à venir",
        "Les questions pour ce sujet ne sont pas encore prêtes. Reviens bientôt inchaAllah."
      );
      return;
    }
    setSelectedCategory(category);
    setScreenMode("difficulty");
    setSelectedDifficulty("facile");
  };

  const startQuiz = (difficulty: Difficulty) => {
    if (!selectedCategory) return;
    const questions = getQuestionsForCategoryAndDifficulty(
      selectedCategory.id,
      difficulty
    );
    if (questions.length === 0) {
      Alert.alert(
        "Questions à venir",
        "Aucune question pour ce niveau de difficulté pour le moment."
      );
      return;
    }
    setSelectedDifficulty(difficulty);
    setScreenMode("quiz");
    setCurrentQuestionIndex(0);
    setSelectedChoiceIndex(null);
    setScore(0);
    setAnswersCorrect([]);
  };

  const handleSelectChoice = (index: number) => {
    setSelectedChoiceIndex(index);
  };

  const handleSubmitQuestion = () => {
    if (!selectedCategory) return;
    const questions = getQuestionsForCategoryAndDifficulty(
      selectedCategory.id,
      selectedDifficulty
    );
    const currentQuestion = questions[currentQuestionIndex];
    if (!currentQuestion || selectedChoiceIndex === null) return;
    const isCorrect = selectedChoiceIndex === currentQuestion.correctIndex;
    setAnswersCorrect((prev) => [...prev, isCorrect]);
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedChoiceIndex(null);
    } else {
      setScreenMode("result");
    }
  };

  const handleRestartQuiz = () => {
    if (!selectedCategory) return;
    startQuiz(selectedDifficulty);
  };

  const handleBackToMenu = () => {
    setScreenMode("menu");
    setSelectedCategory(null);
    setCurrentQuestionIndex(0);
    setSelectedChoiceIndex(null);
    setScore(0);
    setAnswersCorrect([]);
  };

  const handleShareResult = async () => {
    if (!selectedCategory) return;
    const questions = getQuestionsForCategoryAndDifficulty(
      selectedCategory.id,
      selectedDifficulty
    );
    const total = questions.length || 1;
    const percentage = Math.round((score / total) * 100);
    const message =
      `J'ai fait le quiz "${selectedCategory.title}" (niveau ${selectedDifficulty}) sur Halal Vibe.\n` +
      `Score : ${score} / ${total} (${percentage}%).\n` +
      `Télécharge l'application Halal Vibe :\n` +
      `Android : ${PLAY_STORE_LINK}\n` +
      `iOS : ${APP_STORE_LINK}`;
    try {
      await Share.share({ message });
    } catch (e) {
      console.log("Erreur partage:", e);
      Alert.alert("Erreur", "Impossible de partager le résultat pour le moment.");
    }
  };

  const handleSendSMS = async () => {
    if (!selectedCategory) return;
    const questions = getQuestionsForCategoryAndDifficulty(
      selectedCategory.id,
      selectedDifficulty
    );
    const total = questions.length || 1;
    const percentage = Math.round((score / total) * 100);
    const message =
      `J'ai fait le quiz "${selectedCategory.title}" (niveau ${selectedDifficulty}) sur Halal Vibe.\n` +
      `Score : ${score} / ${total} (${percentage}%).\n` +
      `Télécharge l'application :\n` +
      `Android : ${PLAY_STORE_LINK}\n` +
      `iOS : ${APP_STORE_LINK}`;
    const separator = "&";
    const url = `sms:${separator}body=${encodeURIComponent(message)}`;
    try {
      await Linking.openURL(url);
    } catch (e) {
      console.log("Erreur SMS:", e);
      Alert.alert("Erreur", "Impossible d'ouvrir l'application SMS.");
    }
  };

  const renderCategory = ({ item }: { item: QuizCategory }) => (
    <TouchableOpacity
      style={[
        styles.categoryCard,
        { backgroundColor: cardColor, borderColor },
      ]}
      onPress={() => startDifficultySelection(item)}
    >
      <Text
        style={[styles.categoryTitle, { color: textColor }]}
        numberOfLines={2}
      >
        {item.title}
      </Text>
      <Text
        style={[styles.categoryDescription, { color: subTextColor }]}
        numberOfLines={3}
      >
        {item.description}
      </Text>
      <View style={styles.categoryFooterRow}>
        <Text style={[styles.categoryFooterText, { color: subTextColor }]}>
          {item.questionCount} questions
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderMenu = () => (
    <View style={styles.content}>
      <Text style={[styles.introText, { color: subTextColor }]}>
        Choisis un thème pour tester tes connaissances (questions basées sur le Coran et les points de consensus entre les écoles).
      </Text>
      <FlatList
        data={QUIZ_CATEGORIES}
        keyExtractor={(item) => item.id}
        renderItem={renderCategory}
        numColumns={isTwoColumns ? 2 : 1}
        columnWrapperStyle={
          isTwoColumns ? { justifyContent: "space-between" } : undefined
        }
        contentContainerStyle={styles.listContent}
      />
    </View>
  );

  const renderDifficultySelection = () => {
    if (!selectedCategory) return null;
    const difficulties: Difficulty[] = ["facile", "moyen", "difficile"];
    return (
      <View style={styles.content}>
        <Text style={[styles.quizCategoryTitle, { color: textColor }]}>
          {selectedCategory.title}
        </Text>
        <Text style={[styles.quizProgressText, { color: subTextColor }]}>
          Choisis un niveau de difficulté.
        </Text>
        {difficulties.map((d) => (
          <TouchableOpacity
            key={d}
            style={[
              styles.choiceButton,
              {
                backgroundColor:
                  selectedDifficulty === d ? accentColor : cardColor,
                borderColor,
              },
            ]}
            onPress={() => startQuiz(d)}
          >
            <Text
              style={[
                styles.choiceText,
                { color: selectedDifficulty === d ? "#fff" : textColor },
              ]}
            >
              {d === "facile" ? "Facile" : d === "moyen" ? "Moyen" : "Difficile"}
            </Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          style={styles.smallBackButton}
          onPress={handleBackToMenu}
        >
          <Text style={[styles.smallBackButtonText, { color: subTextColor }]}>
            Retour au menu des quiz
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderQuiz = () => {
    if (!selectedCategory) return null;
    const questions = getQuestionsForCategoryAndDifficulty(
      selectedCategory.id,
      selectedDifficulty
    );
    const currentQuestion = questions[currentQuestionIndex];
    const total = questions.length || 1;
    const progressPercent = Math.round(
      ((currentQuestionIndex + 1) / total) * 100
    );
    return (
      <View style={styles.content}>
        <Text style={[styles.quizCategoryTitle, { color: textColor }]}>
          {selectedCategory.title} — {selectedDifficulty.toUpperCase()}
        </Text>
        <Text style={[styles.quizProgressText, { color: subTextColor }]}>
          Question {currentQuestionIndex + 1} / {total} ({progressPercent}%)
        </Text>
        <View
          style={[
            styles.progressBarBackground,
            { backgroundColor: isDark ? "#333" : "#ddd" },
          ]}
        >
          <View
            style={[
              styles.progressBarFill,
              { width: `${progressPercent}%`, backgroundColor: accentColor },
            ]}
          />
        </View>
        <Text style={[styles.quizQuestionText, { color: textColor }]}>
          {currentQuestion.question}
        </Text>
        {currentQuestion.choices.map((choice, index) => {
          const isSelected = selectedChoiceIndex === index;
          return (
            <TouchableOpacity
              key={index}
              style={[
                styles.choiceButton,
                {
                  borderColor: borderColor,
                  backgroundColor: isSelected ? accentColor : cardColor,
                },
              ]}
              onPress={() => handleSelectChoice(index)}
            >
              <Text
                style={[
                  styles.choiceText,
                  { color: isSelected ? "#ffffff" : textColor },
                ]}
              >
                {choice}
              </Text>
            </TouchableOpacity>
          );
        })}
        <TouchableOpacity
          style={[
            styles.submitButton,
            {
              backgroundColor: accentColor,
              opacity: selectedChoiceIndex === null ? 0.4 : 1,
            },
          ]}
          disabled={selectedChoiceIndex === null}
          onPress={handleSubmitQuestion}
        >
          <Text style={styles.submitButtonText}>
            {currentQuestionIndex < total - 1
              ? "Valider et passer à la suite"
              : "Valider et voir le résultat"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.smallBackButton}
          onPress={handleBackToMenu}
        >
          <Text style={[styles.smallBackButtonText, { color: subTextColor }]}>
            Quitter le quiz et revenir au menu
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderResult = () => {
    if (!selectedCategory) return null;
    const questions = getQuestionsForCategoryAndDifficulty(
      selectedCategory.id,
      selectedDifficulty
    );
    const total = questions.length || 1;
    const percentage = Math.round((score / total) * 100);
    let message: string;
    if (percentage >= 80) message = "Mashallah, excellent niveau !";
    else if (percentage >= 60)
      message = "Bon résultat, continue à apprendre.";
    else if (percentage >= 40)
      message = "Pas mal, mais tu peux progresser inchaAllah.";
    else message = "Courage, chaque effort compte !";
    return (
      <View style={styles.content}>
        <Text style={[styles.resultTitle, { color: textColor }]}>
          Résultat du quiz
        </Text>
        <Text style={[styles.resultCategory, { color: subTextColor }]}>
          Quiz : {selectedCategory.title} — niveau {selectedDifficulty}
        </Text>
        <Text style={[styles.resultScore, { color: accentColor }]}>
          {score} / {total} ({percentage}%)
        </Text>
        <Text style={[styles.resultMessage, { color: subTextColor }]}>
          {message}
        </Text>
        <View
          style={[
            styles.progressBarBackground,
            { backgroundColor: isDark ? "#333" : "#ddd", marginTop: 12 },
          ]}
        >
          <View
            style={[
              styles.progressBarFill,
              { width: `${percentage}%`, backgroundColor: accentColor },
            ]}
          />
        </View>
        <Text style={[styles.resultSubTitle, { color: textColor }]}>
          Détail des réponses :
        </Text>
        {questions.map((q, index) => {
          const ok = answersCorrect[index];
          return (
            <View
              key={q.id}
              style={[
                styles.answerItem,
                {
                  borderColor: borderColor,
                  backgroundColor: ok
                    ? isDark
                      ? "#1b3520"
                      : "#e8f5e9"
                    : isDark
                    ? "#3b1b1b"
                    : "#ffebee",
                },
              ]}
            >
              <Text style={[styles.answerQuestion, { color: textColor }]}>
                Q{index + 1}. {q.question}
              </Text>
              <Text
                style={[
                  styles.answerStatus,
                  { color: ok ? accentColor : "#c62828" },
                ]}
              >
                {ok ? "Correct" : "Incorrect"}
              </Text>
              {q.explanation && (
                <Text
                  style={[
                    styles.answerExplanation,
                    { color: subTextColor },
                  ]}
                >
                  {q.explanation}
                </Text>
              )}
            </View>
          );
        })}
        <TouchableOpacity
          style={[
            styles.submitButton,
            { backgroundColor: accentColor, marginTop: 16 },
          ]}
          onPress={handleShareResult}
        >
          <Text style={styles.submitButtonText}>Partager le résultat</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.submitButton,
            {
              backgroundColor: cardColor,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor,
              marginTop: 8,
            },
          ]}
          onPress={handleSendSMS}
        >
          <Text
            style={[styles.submitButtonText, { color: textColor }]}
          >
            Envoyer le résultat par SMS
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.smallBackButton}
          onPress={handleRestartQuiz}
        >
          <Text style={[styles.smallBackButtonText, { color: subTextColor }]}>
            Refaire ce quiz (même niveau)
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.smallBackButton}
          onPress={() => setScreenMode("difficulty")}
        >
          <Text style={[styles.smallBackButtonText, { color: subTextColor }]}>
            Choisir un autre niveau
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.smallBackButton}
          onPress={handleBackToMenu}
        >
          <Text style={[styles.smallBackButtonText, { color: subTextColor }]}>
            Retour au menu des quiz
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: bgColor, paddingBottom: insets.bottom || 8 },
      ]}
      edges={["top", "left", "right", "bottom"]}
    >
      <View style={[styles.container, { backgroundColor: bgColor }]}>
        <View
          style={[
            styles.header,
            { backgroundColor: cardColor, borderBottomColor: borderColor },
          ]}
        >
          <TouchableOpacity
            onPress={() =>
              screenMode === "menu" ? router.back() : handleBackToMenu()
            }
            style={styles.headerLeft}
          >
            <Text style={[styles.backText, { color: textColor }]}>
              {screenMode === "menu" ? "Retour" : "Menu"}
            </Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: textColor }]}>
            Quiz Islam
          </Text>
          <TouchableOpacity
            onPress={toggleTheme}
            style={styles.headerRight}
          >
            <Text style={[styles.darkModeText, { color: textColor }]}>
              {isDark ? "Mode clair" : "Mode sombre"}
            </Text>
          </TouchableOpacity>
        </View>
        {screenMode === "menu" && renderMenu()}
        {screenMode === "difficulty" && renderDifficultySelection()}
        {screenMode === "quiz" && renderQuiz()}
        {screenMode === "result" && renderResult()}
      </View>
    </SafeAreaView>
  );
};

export default QuizIslamScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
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
  backText: {
    fontSize: 14,
    fontWeight: "600",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "700",
  },
  headerRight: {
    paddingLeft: 8,
    paddingVertical: 4,
  },
  darkModeText: {
    fontSize: 12,
    fontWeight: "500",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  introText: {
    fontSize: 14,
    marginBottom: 16,
  },
  listContent: {
    paddingBottom: 12,
  },
  categoryCard: {
    flex: 1,
    marginBottom: 12,
    padding: 14,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    marginHorizontal: 4,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  categoryDescription: {
    fontSize: 13,
    marginBottom: 10,
  },
  categoryFooterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoryFooterText: {
    fontSize: 12,
  },
  quizCategoryTitle: {
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 4,
  },
  quizProgressText: {
    fontSize: 13,
    marginBottom: 8,
  },
  progressBarBackground: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 12,
  },
  progressBarFill: {
    height: 6,
    borderRadius: 3,
  },
  quizQuestionText: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  choiceButton: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 8,
  },
  choiceText: {
    fontSize: 14,
  },
  submitButton: {
    marginTop: 12,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#ffffff",
  },
  smallBackButton: {
    marginTop: 10,
    alignItems: "center",
  },
  smallBackButtonText: {
    fontSize: 12,
    textDecorationLine: "underline",
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  resultCategory: {
    fontSize: 13,
    marginBottom: 8,
  },
  resultScore: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 4,
  },
  resultMessage: {
    fontSize: 14,
    marginBottom: 8,
  },
  resultSubTitle: {
    fontSize: 15,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 8,
  },
  answerItem: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  answerQuestion: {
    fontSize: 13,
    marginBottom: 4,
  },
  answerStatus: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 4,
  },
  answerExplanation: {
    fontSize: 12,
  },
});