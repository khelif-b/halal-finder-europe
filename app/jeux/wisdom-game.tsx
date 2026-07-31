// app/jeux/wisdom-game.tsx
import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Animated,
  Modal,
  TextInput,
  Share,
  Platform,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ============================================================================
// TYPES
// ============================================================================
type Question = {
  id: string;
  type: "prophete" | "evenement" | "lecon" | "coran" | "vertu";
  question: string;
  options: string[];
  correctIndex: number;
  reference: string;
  explanation: string;
};

type Badge = {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition: (stats: GameStats) => boolean;
  unlocked: boolean;
  category: "progression" | "performance" | "exploration" | "special";
};

type GameStats = {
  totalCorrect: number;
  currentStreak: number;
  maxStreak: number;
  questionsAnswered: number;
  categoriesAnswered: Set<string>;
  sessionsCompleted: number;
  darkModeUsed: boolean;
  firstAnswerTime: number | null;
};

type Level = {
  level: number;
  name: string;
  minCorrect: number;
  maxCorrect: number;
  color: string;
};

type LeaderboardEntry = {
  id: string;
  pseudo: string;
  email: string;
  score: number;
  level: number;
  levelName: string;
  date: string;
  totalTime: number;
  badgesCount: number;
};

type UserProfile = {
  pseudo: string;
  email: string;
  userId: string;
};

// ============================================================================
// CONFIGURATION DES NIVEAUX
// ============================================================================
const LEVELS: Level[] = [
  { level: 1, name: "Débutant", minCorrect: 0, maxCorrect: 9, color: "#90A4AE" },
  { level: 2, name: "Apprenti", minCorrect: 10, maxCorrect: 24, color: "#4DB6AC" },
  { level: 3, name: "Érudit", minCorrect: 25, maxCorrect: 49, color: "#81C784" },
  { level: 4, name: "Savant", minCorrect: 50, maxCorrect: 74, color: "#FFB74D" },
  { level: 5, name: "Maître du Coran", minCorrect: 75, maxCorrect: Infinity, color: "#F06292" },
];

// ============================================================================
// CONFIGURATION DES BADGES
// ============================================================================
const BADGE_DEFINITIONS: Omit<Badge, "unlocked">[] = [
  {
    id: "first_correct",
    name: "🌟 Premier Pas",
    description: "Ta première bonne réponse !",
    icon: "🌟",
    condition: (stats) => stats.totalCorrect >= 1,
    category: "progression",
  },
  {
    id: "25_questions",
    name: "📚 Lecteur Assidu",
    description: "25 questions répondues",
    icon: "📚",
    condition: (stats) => stats.questionsAnswered >= 25,
    category: "progression",
  },
  {
    id: "50_questions",
    name: "📖 Expert du Coran",
    description: "50 questions répondues",
    icon: "📖",
    condition: (stats) => stats.questionsAnswered >= 50,
    category: "progression",
  },
  {
    id: "session_complete",
    name: "🏆 Session Complète",
    description: "Tu as terminé les 85 questions !",
    icon: "🏆",
    condition: (stats) => stats.sessionsCompleted >= 1,
    category: "progression",
  },
  {
    id: "streak_5",
    name: "🔥 Série de 5",
    description: "5 bonnes réponses d'affilée",
    icon: "🔥",
    condition: (stats) => stats.maxStreak >= 5,
    category: "performance",
  },
  {
    id: "streak_10",
    name: "⚡ Série de 10",
    description: "10 bonnes réponses d'affilée",
    icon: "⚡",
    condition: (stats) => stats.maxStreak >= 10,
    category: "performance",
  },
  {
    id: "perfect_start",
    name: "🎯 Départ Parfait",
    description: "Les 5 premières réponses correctes",
    icon: "🎯",
    condition: (stats) => stats.totalCorrect >= 5 && stats.questionsAnswered <= 5,
    category: "performance",
  },
  {
    id: "all_categories",
    name: "✨ Universaliste",
    description: "Questions de toutes les catégories",
    icon: "✨",
    condition: (stats) => stats.categoriesAnswered.size >= 5,
    category: "exploration",
  },
  {
    id: "prophete_master",
    name: "👤 Ami des Prophètes",
    description: "10 questions prophètes correctes",
    icon: "👤",
    condition: () => false, // Géré séparément
    category: "exploration",
  },
  {
    id: "dark_mode",
    name: "🌙 Nocturne",
    description: "Joue en mode sombre",
    icon: "🌙",
    condition: (stats) => stats.darkModeUsed,
    category: "special",
  },
  {
    id: "patience",
    name: "🧘 Maître de la Patience",
    description: "Prends le temps de bien réfléchir",
    icon: "🧘",
    condition: (stats) => stats.firstAnswerTime !== null && stats.firstAnswerTime > 15,
    category: "special",
  },
];

// ============================================================================
// BANQUE DE QUESTIONS (85 questions universelles)
// ============================================================================
const QUESTION_BANK: Question[] = [
  // === PROPHÈTES (25) ===
  {
    id: "p1", type: "prophete",
    question: "Quel prophète a été jeté dans un puits par ses frères jaloux ?",
    options: ["Moussa", "Youssouf", "Ibrahim", "Ayoub"],
    correctIndex: 1,
    reference: "Sourate 12 (Youssouf)",
    explanation: "Youssouf a été jeté dans un puits par jalousie, puis élevé par Allah en Égypte.",
  },
  {
    id: "p2", type: "prophete",
    question: "Quel prophète a construit l'Arche pour sauver les croyants du déluge ?",
    options: ["Nouh", "Ibrahim", "Moussa", "Salih"],
    correctIndex: 0,
    reference: "Sourate 11, versets 37-49",
    explanation: "Nouh a construit l'Arche sur ordre d'Allah pour sauver sa famille et les croyants.",
  },
  {
    id: "p3", type: "prophete",
    question: "Quel prophète a reçu les Tables de la Loi sur le Mont Sinaï ?",
    options: ["Issa", "Moussa", "Soulaymane", "Dawoud"],
    correctIndex: 1,
    reference: "Sourate 7, verset 145",
    explanation: "Allah a parlé à Moussa et lui a donné les Tables contenant guidance et lumière.",
  },
  {
    id: "p4", type: "prophete",
    question: "Quel prophète a été avalé par un grand poisson ?",
    options: ["Younous", "Youssouf", "Ayoub", "Chouaïb"],
    correctIndex: 0,
    reference: "Sourate 37, versets 139-148",
    explanation: "Younous a invoqué Allah dans le ventre du poisson et a été sauvé.",
  },
  {
    id: "p5", type: "prophete",
    question: "Quel prophète a été éprouvé par la perte de ses biens et de sa santé, puis guéri ?",
    options: ["Ayoub", "Ibrahim", "Ismaïl", "Yaqoub"],
    correctIndex: 0,
    reference: "Sourate 21, versets 83-84",
    explanation: "Ayoub est un modèle de patience : Allah l'a guéri et lui a rendu sa famille.",
  },
  {
    id: "p6", type: "prophete",
    question: "Quel prophète a été sauvé du feu par un miracle d'Allah ?",
    options: ["Ibrahim", "Moussa", "Nouh", "Youssouf"],
    correctIndex: 0,
    reference: "Sourate 21, verset 69",
    explanation: "Allah a ordonné au feu : 'Sois fraîcheur et paix pour Ibrahim'.",
  },
  {
    id: "p7", type: "prophete",
    question: "Quel prophète a été envoyé au peuple de 'Ad ?",
    options: ["Houd", "Salih", "Chouaïb", "Lout"],
    correctIndex: 0,
    reference: "Sourate 11, versets 50-60",
    explanation: "Houd a appelé son peuple à l'unicité d'Allah, mais ils ont été détruits par un vent violent.",
  },
  {
    id: "p8", type: "prophete",
    question: "Quel prophète a été envoyé au peuple de Thamoud avec le miracle de la chamelle ?",
    options: ["Salih", "Houd", "Chouaïb", "Ibrahim"],
    correctIndex: 0,
    reference: "Sourate 7, versets 73-79",
    explanation: "Salih a apporté la chamelle comme signe, mais son peuple l'a entravée et a été détruit.",
  },
  {
    id: "p9", type: "prophete",
    question: "Quel prophète a été envoyé au peuple de Madyan ?",
    options: ["Chouaïb", "Lout", "Houd", "Salih"],
    correctIndex: 0,
    reference: "Sourate 11, versets 84-95",
    explanation: "Chouaïb a appelé son peuple à la justice dans le commerce et à l'adoration d'Allah.",
  },
  {
    id: "p10", type: "prophete",
    question: "Quel prophète a été sauvé avec sa famille d'une cité punie, sauf son épouse ?",
    options: ["Lout", "Nouh", "Ibrahim", "Youssouf"],
    correctIndex: 0,
    reference: "Sourate 11, versets 77-83",
    explanation: "Lout a été sauvé du châtiment de son peuple, mais son épouse est restée avec les mécréants.",
  },
  {
    id: "p11", type: "prophete",
    question: "Quel prophète a reçu le don de comprendre le langage des oiseaux ?",
    options: ["Soulaymane", "Dawoud", "Youssouf", "Issa"],
    correctIndex: 0,
    reference: "Sourate 27, verset 16",
    explanation: "Allah a accordé à Soulaymane la connaissance du langage des oiseaux et des armées de djinns.",
  },
  {
    id: "p12", type: "prophete",
    question: "Quel prophète a fait fondre le fer par un miracle d'Allah ?",
    options: ["Dawoud", "Soulaymane", "Moussa", "Ibrahim"],
    correctIndex: 0,
    reference: "Sourate 34, verset 10",
    explanation: "Allah a enseigné à Dawoud à travailler le fer et à en faire des armures.",
  },
  {
    id: "p13", type: "prophete",
    question: "Quel prophète est né sans père, par un miracle d'Allah ?",
    options: ["Issa", "Yahya", "Youssouf", "Ismail"],
    correctIndex: 0,
    reference: "Sourate 3, versets 45-47",
    explanation: "Issa est né de Maryam par la parole d'Allah : 'Sois !' et il fut.",
  },
  {
    id: "p14", type: "prophete",
    question: "Quel prophète a été annoncé à son père âgé par des anges ?",
    options: ["Ishaq", "Ismail", "Yahya", "Youssouf"],
    correctIndex: 0,
    reference: "Sourate 11, versets 69-73",
    explanation: "Les anges ont annoncé à Ibrahim la naissance d'Ishaq, malgré son grand âge.",
  },
  {
    id: "p15", type: "prophete",
    question: "Quel prophète a été laissé dans le désert avec sa mère par ordre d'Allah ?",
    options: ["Ismail", "Ishaq", "Youssouf", "Yahya"],
    correctIndex: 0,
    reference: "Sourate 14, verset 37",
    explanation: "Ibrahim a laissé Ismail et sa mère à La Mecque ; Allah a fait jaillir la source de Zamzam.",
  },
  {
    id: "p16", type: "prophete",
    question: "Quel prophète a vu en rêve qu'il sacrifiait son fils, puis a été épargné ?",
    options: ["Ibrahim", "Nouh", "Moussa", "Ayoub"],
    correctIndex: 0,
    reference: "Sourate 37, versets 102-107",
    explanation: "Allah a remplacé le fils d'Ibrahim par un bélier, en récompense de sa soumission.",
  },
  {
    id: "p17", type: "prophete",
    question: "Quel prophète a interprété le rêve du roi d'Égypte ?",
    options: ["Youssouf", "Soulaymane", "Dawoud", "Moussa"],
    correctIndex: 0,
    reference: "Sourate 12, versets 43-49",
    explanation: "Youssouf a interprété le rêve des sept vaches et a sauvé l'Égypte de la famine.",
  },
  {
    id: "p18", type: "prophete",
    question: "Quel prophète a parlé à Allah directement ?",
    options: ["Moussa", "Ibrahim", "Issa", "Nouh"],
    correctIndex: 0,
    reference: "Sourate 4, verset 164",
    explanation: "Allah a parlé à Moussa directement, ce qui lui vaut le titre de 'Kalim Allah'.",
  },
  {
    id: "p19", type: "prophete",
    question: "Quel prophète a été élevé à un haut rang par Allah, sans être tué ni crucifié ?",
    options: ["Issa", "Yahya", "Youssouf", "Ismail"],
    correctIndex: 0,
    reference: "Sourate 4, verset 157-158",
    explanation: "Allah a élevé Issa vers Lui et l'a protégé de ceux qui voulaient lui nuire.",
  },
  {
    id: "p20", type: "prophete",
    question: "Quel prophète a reçu la bonne annonce de la naissance de Yahya ?",
    options: ["Zakariya", "Ibrahim", "Ayoub", "Chouaïb"],
    correctIndex: 0,
    reference: "Sourate 19, versets 2-11",
    explanation: "Zakariya a invoqué Allah pour avoir un héritier, et Allah lui a annoncé Yahya.",
  },
  {
    id: "p21", type: "prophete",
    question: "Quel prophète est mentionné comme étant 'véridique' dans le Coran ?",
    options: ["Ibrahim", "Youssouf", "Ismail", "Tous les précédents"],
    correctIndex: 3,
    reference: "Sourate 19, versets 41, 54, 56",
    explanation: "Ibrahim, Ismail et Idriss sont tous qualifiés de 'véridiques' dans le Coran.",
  },
  {
    id: "p22", type: "prophete",
    question: "Quel prophète a été envoyé avec son frère pour affronter Pharaon ?",
    options: ["Moussa et Haroun", "Issa et Yahya", "Youssouf et Benjamin", "Ismail et Ishaq"],
    correctIndex: 0,
    reference: "Sourate 20, versets 29-32",
    explanation: "Moussa a demandé à Allah d'envoyer Haroun avec lui pour le soutenir face à Pharaon.",
  },
  {
    id: "p23", type: "prophete",
    question: "Quel prophète a reçu le Psautier (Zabour) ?",
    options: ["Dawoud", "Moussa", "Issa", "Ibrahim"],
    correctIndex: 0,
    reference: "Sourate 17, verset 55",
    explanation: "Allah a donné le Zabour à Dawoud comme guidance et sagesse.",
  },
  {
    id: "p24", type: "prophete",
    question: "Quel prophète a reçu l'Évangile (Injil) ?",
    options: ["Issa", "Moussa", "Dawoud", "Ibrahim"],
    correctIndex: 0,
    reference: "Sourate 5, verset 46",
    explanation: "Allah a donné l'Injil à Issa, contenant guidance, lumière et confirmation de la Torah.",
  },
  {
    id: "p25", type: "prophete",
    question: "Quel prophète est le dernier envoyé par Allah selon le Coran ?",
    options: ["Mouhammad", "Issa", "Moussa", "Ibrahim"],
    correctIndex: 0,
    reference: "Sourate 33, verset 40",
    explanation: "Mouhammad est le Messager d'Allah et le Sceau des Prophètes.",
  },

  // === ÉVÉNEMENTS CORANIQUES (10) ===
  {
    id: "e1", type: "evenement",
    question: "Comment s'appelle la nuit où le Coran a commencé à être révélé ?",
    options: ["Laylat al-Qadr", "Laylat al-Isra", "Laylat al-Miraj", "Laylat al-Bara'ah"],
    correctIndex: 0,
    reference: "Sourate 97, verset 1",
    explanation: "Le Coran a été révélé pendant Laylat al-Qadr, meilleure que mille mois.",
  },
  {
    id: "e2", type: "evenement",
    question: "Quel peuple a été détruit par un cri terrible après avoir rejeté son prophète ?",
    options: ["Le peuple de Thamoud", "Le peuple de 'Ad", "Le peuple de Nouh", "Le peuple de Lout"],
    correctIndex: 0,
    reference: "Sourate 7, verset 78",
    explanation: "Un cri terrible a saisi le peuple de Thamoud au matin, après qu'ils eurent entravé la chamelle.",
  },
  {
    id: "e3", type: "evenement",
    question: "Quel peuple a été sauvé en traversant la mer à pied sec ?",
    options: ["Les Enfants d'Israël", "Le peuple de Nouh", "Le peuple de 'Ad", "Le peuple de Madyan"],
    correctIndex: 0,
    reference: "Sourate 26, versets 63-66",
    explanation: "Allah a fendu la mer pour Moussa et son peuple, puis l'a refermée sur Pharaon.",
  },
  {
    id: "e4", type: "evenement",
    question: "Quelle cité a été renversée à cause de ses pratiques immorales ?",
    options: ["Les cités de Lout", "La cité de Thamoud", "La cité de 'Ad", "La cité de Madyan"],
    correctIndex: 0,
    reference: "Sourate 11, versets 82-83",
    explanation: "Allah a renversé les cités du peuple de Lout et fait pleuvoir sur elles des pierres.",
  },
  {
    id: "e5", type: "evenement",
    question: "Quel événement marque la fin du monde selon le Coran ?",
    options: ["Le Souffle dans la Trompe", "L'Éclipse du Soleil", "La Chute des Étoiles", "Toutes ces réponses"],
    correctIndex: 3,
    reference: "Sourate 39, verset 68 ; 75, versets 8-9 ; 81, versets 1-2",
    explanation: "Le Coran décrit plusieurs signes de l'Heure : la Trompe, l'obscurcissement des astres, etc.",
  },
  {
    id: "e6", type: "evenement",
    question: "Quel miracle Allah a-t-il accordé à Moussa face aux magiciens de Pharaon ?",
    options: ["Son bâton est devenu un serpent", "Sa main est devenue blanche", "Les deux précédents", "Aucun des deux"],
    correctIndex: 2,
    reference: "Sourate 7, versets 107-108",
    explanation: "Moussa a jeté son bâton qui devint un serpent, et a sorti sa main blanche comme signe.",
  },
  {
    id: "e7", type: "evenement",
    question: "Comment Allah a-t-il sauvé Youssouf de la tentation de la femme du ministre ?",
    options: ["Il l'a inspiré à fuir", "Il a rendu la femme impuissante", "Il a fait témoigner un enfant", "Il l'a fait emprisonner"],
    correctIndex: 0,
    reference: "Sourate 12, versets 23-24",
    explanation: "Youssouf a cherché refuge auprès d'Allah et a fui ; Allah l'a protégé du péché.",
  },
  {
    id: "e8", type: "evenement",
    question: "Quel peuple a été puni par un nuage d'ombres et de chaleur étouffante ?",
    options: ["Le peuple de 'Ad", "Le peuple de Thamoud", "Le peuple de Madyan", "Le peuple de Lout"],
    correctIndex: 0,
    reference: "Sourate 26, versets 189-190",
    explanation: "Le peuple de 'Ad a été puni par un vent hurlant après avoir rejeté Houd.",
  },
  {
    id: "e9", type: "evenement",
    question: "Quel événement a eu lieu lors du voyage nocturne du Prophète Mouhammad ?",
    options: ["Isra : de La Mecque à Al-Aqsa", "Miraj : ascension aux cieux", "Les deux", "Aucun des deux"],
    correctIndex: 2,
    reference: "Sourate 17, verset 1",
    explanation: "Le Coran mentionne le voyage nocturne (Isra) de la Mosquée Sacrée à Al-Aqsa.",
  },
  {
    id: "e10", type: "evenement",
    question: "Quel signe Allah a-t-il donné à Zakariya pour confirmer la naissance de Yahya ?",
    options: ["Il ne parlera pas pendant 3 jours", "Il verra un ange en rêve", "Il recevra un livre", "Il jeûnera 3 jours"],
    correctIndex: 0,
    reference: "Sourate 19, verset 10",
    explanation: "Allah a donné à Zakariya le signe de ne pas parler aux gens pendant trois nuits.",
  },

  // === FAITS SUR LE CORAN (10) ===
  {
    id: "c1", type: "coran",
    question: "Combien de sourates contient le Coran ?",
    options: ["114", "110", "120", "100"],
    correctIndex: 0,
    reference: "Consensus universel",
    explanation: "Le Coran contient 114 sourates, acceptées par toutes les écoles musulmanes.",
  },
  {
    id: "c2", type: "coran",
    question: "Quelle est la première sourate du Coran ?",
    options: ["Al-Fatiha", "Al-Baqara", "Al-Ikhlas", "An-Nas"],
    correctIndex: 0,
    reference: "Ordre du Mushaf",
    explanation: "Al-Fatiha est la première sourate du Coran dans l'ordre du livre.",
  },
  {
    id: "c3", type: "coran",
    question: "Quelle est la plus longue sourate du Coran ?",
    options: ["Al-Baqara", "Al-Imran", "An-Nisa", "Al-Ma'ida"],
    correctIndex: 0,
    reference: "Structure du Coran",
    explanation: "Al-Baqara est la plus longue sourate avec 286 versets.",
  },
  {
    id: "c4", type: "coran",
    question: "Quelle sourate est appelée 'le cœur du Coran' ?",
    options: ["Ya-Sin", "Al-Ikhlas", "Al-Fatiha", "Ar-Rahman"],
    correctIndex: 0,
    reference: "Hadith authentique rapporté par plusieurs écoles",
    explanation: "Ya-Sin est appelée 'cœur du Coran' dans des récits acceptés largement.",
  },
  {
    id: "c5", type: "coran",
    question: "Combien de fois le nom 'Allah' apparaît-il approximativement dans le Coran ?",
    options: ["~2700 fois", "~1500 fois", "~3500 fois", "~1000 fois"],
    correctIndex: 0,
    reference: "Comptage universel",
    explanation: "Le nom 'Allah' apparaît environ 2700 fois dans le Coran.",
  },
  {
    id: "c6", type: "coran",
    question: "Quelle sourate ne commence pas par 'Bismillah' ?",
    options: ["At-Tawba", "Al-Fatiha", "Al-Baqara", "An-Nas"],
    correctIndex: 0,
    reference: "Structure du Mushaf",
    explanation: "At-Tawba (sourate 9) est la seule à ne pas commencer par la Basmala.",
  },
  {
    id: "c7", type: "coran",
    question: "Dans quelle ville le Coran a-t-il commencé à être révélé ?",
    options: ["La Mecque", "Médine", "Jérusalem", "Taïf"],
    correctIndex: 0,
    reference: "Sourate 96, versets 1-5",
    explanation: "Les premiers versets révélés l'ont été à La Mecque, dans la grotte de Hira.",
  },
  {
    id: "c8", type: "coran",
    question: "Quel ange a apporté la révélation au Prophète Mouhammad ?",
    options: ["Jibril (Gabriel)", "Mika'il", "Israfil", "Izra'il"],
    correctIndex: 0,
    reference: "Sourate 2, verset 97",
    explanation: "Jibril est l'ange de la révélation, chargé de transmettre la Parole d'Allah.",
  },
  {
    id: "c9", type: "coran",
    question: "Quelle est la dernière sourate révélée selon la majorité des savants ?",
    options: ["An-Nasr", "Al-Ma'ida (verset 3)", "Al-Baqara (verset 281)", "Les trois sont citées"],
    correctIndex: 3,
    reference: "Divergence respectée - toutes les réponses sont acceptables",
    explanation: "Plusieurs versets sont cités comme derniers révélés ; toutes les opinions sont respectées.",
  },
  {
    id: "c10", type: "coran",
    question: "Comment appelle-t-on les versets révélés à La Mecque ?",
    options: ["Makki", "Madani", "Qurashi", "Arabi"],
    correctIndex: 0,
    reference: "Sciences du Coran",
    explanation: "Les versets révélés avant l'Hégire sont dits 'Makki', ceux après 'Madani'.",
  },

  // === LEÇONS ET VERTUS (10) ===
  {
    id: "l1", type: "lecon",
    question: "Quelle vertu est répétée le plus souvent dans le Coran pour les croyants ?",
    options: ["La patience (Sabr)", "La richesse", "La force physique", "La beauté"],
    correctIndex: 0,
    reference: "Multiples versets (2:153, 3:200, etc.)",
    explanation: "La patience est une vertu centrale : 'Ô vous qui croyez, cherchez secours dans la patience et la prière'.",
  },
  {
    id: "l2", type: "lecon",
    question: "Quel acte est décrit comme 'meilleur que mille mois' dans le Coran ?",
    options: ["Prier pendant Laylat al-Qadr", "Jeûner un mois", "Donner l'aumône", "Lire le Coran"],
    correctIndex: 0,
    reference: "Sourate 97, verset 3",
    explanation: "Agir pendant Laylat al-Qadr équivaut à plus de 83 ans d'adoration.",
  },
  {
    id: "l3", type: "lecon",
    question: "Quelle est la première chose pour laquelle l'homme sera interrogé au Jour du Jugement ?",
    options: ["La prière", "L'aumône", "Le jeûne", "Le pèlerinage"],
    correctIndex: 0,
    reference: "Hadith authentique rapporté dans les deux écoles",
    explanation: "La prière est le premier pilier évalué ; sa bonne exécution entraîne celle des autres actes.",
  },
  {
    id: "l4", type: "lecon",
    question: "Quel comportement le Coran interdit-il formellement entre croyants ?",
    options: ["La médisance et l'espionnage", "Le commerce", "Le mariage", "Le voyage"],
    correctIndex: 0,
    reference: "Sourate 49, verset 12",
    explanation: "Allah interdit la médisance, le soupçon et l'espionnage entre croyants.",
  },
  {
    id: "l5", type: "lecon",
    question: "Quelle est la meilleure parole selon le Coran ?",
    options: ["L'appel à Allah et les bonnes œuvres", "Les poèmes", "Les discours éloquents", "Les serments"],
    correctIndex: 0,
    reference: "Sourate 41, verset 33",
    explanation: "La meilleure parole est celle de celui qui appelle à Allah et accomplit de bonnes œuvres.",
  },
  {
    id: "l6", type: "lecon",
    question: "Que promet Allah à ceux qui font le bien, hommes ou femmes croyants ?",
    options: ["Une bonne vie et une grande récompense", "La richesse immédiate", "La victoire sur les ennemis", "La longévité"],
    correctIndex: 0,
    reference: "Sourate 16, verset 97",
    explanation: "Allah promet une vie bonne et une récompense supérieure à ceux qui œuvrent en bien.",
  },
  {
    id: "l7", type: "lecon",
    question: "Quelle attitude le Coran recommande-t-il face à l'ignorance ?",
    options: ["Dire 'Paix' et s'éloigner", "Argumenter violemment", "Ignorer totalement", "Se venger"],
    correctIndex: 0,
    reference: "Sourate 25, verset 63",
    explanation: "Les serviteurs du Tout-Miséricordieux marchent avec humilité et répondent 'Paix' aux ignorants.",
  },
  {
    id: "l8", type: "lecon",
    question: "Quel est le meilleur moyen de remercier Allah selon le Coran ?",
    options: ["L'adorer et Lui obéir", "Parler de Lui sans agir", "Jeûner sans prier", "Donner sans sincérité"],
    correctIndex: 0,
    reference: "Sourate 2, verset 152",
    explanation: "Souvenez-vous de Moi, Je Me souviendrai de vous ; remerciez-Moi et ne soyez pas ingrats.",
  },
  {
    id: "l9", type: "lecon",
    question: "Que doit-on faire si on oublie une prière ou qu'on s'endort ?",
    options: ["La rattraper dès qu'on s'en souvient", "L'ignorer", "La doubler le lendemain", "Demander à quelqu'un de prier à sa place"],
    correctIndex: 0,
    reference: "Hadith authentique accepté par toutes les écoles",
    explanation: "Celui qui oublie une prière ou s'endort doit l'accomplir dès qu'il s'en souvient.",
  },
  {
    id: "l10", type: "lecon",
    question: "Quelle est la clé du Paradis selon le Coran ?",
    options: ["L'unicité d'Allah (Tawhid)", "La richesse", "La connaissance", "La beauté"],
    correctIndex: 0,
    reference: "Sourate 39, verset 65",
    explanation: "Il t'a été révélé, ainsi qu'à ceux qui t'ont précédé : si tu donnes des associés à Allah, ton œuvre sera vaine.",
  },

  // === QUESTIONS SUPPLÉMENTAIRES (30) ===
  {
    id: "u1", type: "coran",
    question: "Quelle sourate est entièrement consacrée à la pureté de la foi en un seul Dieu ?",
    options: ["Al-Ikhlas", "Al-Fatiha", "An-Nas", "Al-Falaq"],
    correctIndex: 0,
    reference: "Sourate 112",
    explanation: "Al-Ikhlas équivaut au tiers du Coran par son message central sur l'Unicité d'Allah.",
  },
  {
    id: "u2", type: "prophete",
    question: "Quel prophète a été sauvé du feu de Nimrod ?",
    options: ["Ibrahim", "Moussa", "Nouh", "Youssouf"],
    correctIndex: 0,
    reference: "Sourate 21, verset 69",
    explanation: "Allah a ordonné au feu de devenir fraîcheur et paix pour Ibrahim.",
  },
  {
    id: "u3", type: "evenement",
    question: "Quel peuple a été puni par un tremblement de terre ?",
    options: ["Le peuple de Madyan", "Le peuple de 'Ad", "Le peuple de Thamoud", "Le peuple de Lout"],
    correctIndex: 0,
    reference: "Sourate 7, verset 91",
    explanation: "Un tremblement de terre a saisi le peuple de Madyan au matin après leur rejet de Chouaïb.",
  },
  {
    id: "u4", type: "coran",
    question: "Combien de prosternations (sajda) contient le Coran ?",
    options: ["15", "10", "20", "5"],
    correctIndex: 0,
    reference: "Consensus sur les 15 sajda dans la majorité des mushaf",
    explanation: "Il y a 15 versets de prosternation dans le Coran selon la majorité des écoles.",
  },
  {
    id: "u5", type: "lecon",
    question: "Que recommande le Coran face à une injustice subie ?",
    options: ["Être patient et pardonner, ou se défendre avec mesure", "Se venger sans limite", "Ignorer totalement", "Haïr éternellement"],
    correctIndex: 0,
    reference: "Sourate 42, verset 40",
    explanation: "La récompense d'une mauvaise action est une mauvaise action semblable ; mais celui qui pardonne, sa récompense est auprès d'Allah.",
  },
  {
    id: "u6", type: "prophete",
    question: "Quel prophète a été envoyé avec un miracle de résurrection d'oiseaux ?",
    options: ["Issa", "Moussa", "Ibrahim", "Soulaymane"],
    correctIndex: 0,
    reference: "Sourate 3, verset 49 ; 5, verset 110",
    explanation: "Issa a ressuscité des oiseaux par la permission d'Allah comme signe pour son peuple.",
  },
  {
    id: "u7", type: "evenement",
    question: "Quel événement a eu lieu lors de la bataille de Badr selon le Coran ?",
    options: ["Allah a envoyé des anges en renfort", "La mer s'est ouverte", "Le soleil s'est arrêté", "La terre a tremblé"],
    correctIndex: 0,
    reference: "Sourate 3, verset 123-125",
    explanation: "Allah a secouru les croyants à Badr avec des anges pour affermir leurs pas.",
  },
  {
    id: "u8", type: "coran",
    question: "Quelle sourate est appelée 'la mère du Livre' ?",
    options: ["Al-Fatiha", "Al-Baqara", "Al-Ikhlas", "Ya-Sin"],
    correctIndex: 0,
    reference: "Hadith authentique",
    explanation: "Al-Fatiha est appelée 'Umm al-Kitab' (Mère du Livre) car elle résume l'essentiel du message.",
  },
  {
    id: "u9", type: "lecon",
    question: "Quelle est la meilleure aumône selon le Coran ?",
    options: ["Celle donnée discrètement dans le besoin", "Celle donnée avec ostentation", "Celle donnée en public", "Celle donnée avec regret"],
    correctIndex: 0,
    reference: "Sourate 2, verset 271",
    explanation: "Si vous divulguez les aumônes, c'est bien ; mais si vous les cachez aux pauvres, c'est meilleur pour vous.",
  },
  {
    id: "u10", type: "prophete",
    question: "Quel prophète a construit la Kaaba avec son fils ?",
    options: ["Ibrahim et Ismail", "Moussa et Haroun", "Issa et Yahya", "Nouh et son fils"],
    correctIndex: 0,
    reference: "Sourate 2, verset 127",
    explanation: "Ibrahim et Ismail ont élevé les fondations de la Maison (Kaaba) en invoquant Allah.",
  },
  {
    id: "u11", type: "coran",
    question: "Quelle est la sourate la plus courte du Coran ?",
    options: ["Al-Kawthar", "Al-Ikhlas", "An-Nas", "Al-Falaq"],
    correctIndex: 0,
    reference: "Structure du Coran",
    explanation: "Al-Kawthar ne contient que 3 versets, c'est la plus courte sourate.",
  },
  {
    id: "u12", type: "evenement",
    question: "Quel miracle Allah a-t-il accordé à Issa pour prouver sa mission ?",
    options: ["Guérir les malades et ressusciter les morts", "Fendre la mer", "Parler dans le berceau", "Les deux premières"],
    correctIndex: 3,
    reference: "Sourate 3, versets 49 ; 5, verset 110",
    explanation: "Issa guérissait l'aveugle-né et le lépreux, et ressuscitait les morts par la permission d'Allah.",
  },
  {
    id: "u13", type: "lecon",
    question: "Que dit le Coran de ceux qui croient et font de bonnes œuvres ?",
    options: ["Ils auront les Jardins du Paradis", "Ils seront riches ici-bas", "Ils n'auront jamais d'épreuves", "Ils vivront éternellement sur Terre"],
    correctIndex: 0,
    reference: "Sourate 2, verset 25",
    explanation: "Allah annonce la bonne nouvelle aux croyants qui font le bien : ils auront des jardins sous lesquels coulent les ruisseaux.",
  },
  {
    id: "u14", type: "prophete",
    question: "Quel prophète a été testé par le sacrifice de son fils unique ?",
    options: ["Ibrahim", "Nouh", "Moussa", "Ayoub"],
    correctIndex: 0,
    reference: "Sourate 37, versets 102-107",
    explanation: "Ibrahim a accepté l'ordre de sacrifier son fils ; Allah l'a remplacé par un bélier.",
  },
  {
    id: "u15", type: "coran",
    question: "Dans combien de langues le Coran peut-il être récité selon les règles ?",
    options: ["1 (l'arabe)", "7", "Toutes les langues", "3"],
    correctIndex: 0,
    reference: "Consensus sur la révélation en arabe",
    explanation: "Le Coran a été révélé en arabe ; sa récitation rituelle (salat) doit être en arabe.",
  },
  {
    id: "u16", type: "evenement",
    question: "Quel peuple a été sauvé dans l'Arche pendant le déluge ?",
    options: ["Ceux qui ont cru avec Nouh", "Tous les habitants de la Terre", "Seulement la famille de Nouh", "Les anges"],
    correctIndex: 0,
    reference: "Sourate 11, verset 40",
    explanation: "Ceux qui ont cru avec Nouh sont montés dans l'Arche et ont été sauvés du déluge.",
  },
  {
    id: "u17", type: "lecon",
    question: "Quelle est la meilleure manière d'inviter à Allah selon le Coran ?",
    options: ["Avec sagesse et belle exhortation", "Avec colère et menace", "Avec indifférence", "Avec moquerie"],
    correctIndex: 0,
    reference: "Sourate 16, verset 125",
    explanation: "Appelle au sentier de ton Seigneur avec sagesse et belle exhortation, et discute avec eux de la meilleure façon.",
  },
  {
    id: "u18", type: "prophete",
    question: "Quel prophète a reçu la visite d'anges sous forme d'hommes ?",
    options: ["Ibrahim", "Lout", "Les deux", "Aucun des deux"],
    correctIndex: 2,
    reference: "Sourate 11, versets 69-81",
    explanation: "Des anges sont venus chez Ibrahim puis chez Lout sous forme d'hommes pour annoncer des nouvelles.",
  },
  {
    id: "u19", type: "coran",
    question: "Quelle sourate commence par des lettres mystérieuses 'Alif Lam Mim' ?",
    options: ["Al-Baqara", "Al-Fatiha", "Al-Ikhlas", "An-Nas"],
    correctIndex: 0,
    reference: "Début de la Sourate 2",
    explanation: "Al-Baqara commence par les lettres 'Alif Lam Mim', dont Allah seul connaît le sens complet.",
  },
  {
    id: "u20", type: "lecon",
    question: "Que promet Allah à ceux qui invoquent Son nom avec sincérité ?",
    options: ["Il leur répondra", "Il les ignorera", "Il les testera sans fin", "Il les punira"],
    correctIndex: 0,
    reference: "Sourate 2, verset 186",
    explanation: "Quand Mes serviteurs t'interrogent sur Moi, Je suis proche : Je réponds à l'appel de celui qui M'invoque.",
  },
  {
    id: "u21", type: "prophete",
    question: "Quel prophète a été élevé au ciel sans mourir selon le Coran ?",
    options: ["Issa", "Idriss", "Les deux sont mentionnés", "Aucun"],
    correctIndex: 2,
    reference: "Sourate 4:158 (Issa) ; 19:57 (Idriss)",
    explanation: "Le Coran mentionne qu'Allah a élevé Issa et Idriss vers Lui ; les détails sont laissés à Allah.",
  },
  {
    id: "u22", type: "evenement",
    question: "Quel signe Allah a-t-il donné au peuple de Thamoud ?",
    options: ["La chamelle miraculeuse", "Le bâton de Salih", "L'eau jaillissante", "Le feu sacré"],
    correctIndex: 0,
    reference: "Sourate 7, versets 73-77",
    explanation: "La chamelle était un signe clair pour Thamoud ; ils l'ont entravée et ont été punis.",
  },
  {
    id: "u23", type: "coran",
    question: "Combien de fois le mot 'Coran' apparaît-il dans le Coran ?",
    options: ["~70 fois", "~30 fois", "~100 fois", "~10 fois"],
    correctIndex: 0,
    reference: "Comptage linguistique",
    explanation: "Le mot 'Coran' apparaît environ 70 fois dans le texte coranique.",
  },
  {
    id: "u24", type: "lecon",
    question: "Quelle attitude le Coran recommande-t-il envers les parents âgés ?",
    options: ["Leur dire un mot respectueux et les servir avec bonté", "Les ignorer s'ils sont difficiles", "Les confier à d'autres", "Leur obéir même dans le péché"],
    correctIndex: 0,
    reference: "Sourate 17, versets 23-24",
    explanation: "Ton Seigneur a décrété : n'adorez que Lui, et faites du bien envers les père et mère ; ne leur dis pas 'Fi !'",
  },
  {
    id: "u25", type: "prophete",
    question: "Quel prophète a été envoyé avec le miracle de la main blanche ?",
    options: ["Moussa", "Issa", "Ibrahim", "Youssouf"],
    correctIndex: 0,
    reference: "Sourate 7, verset 108",
    explanation: "Moussa a sorti sa main de sa poche, et elle était blanche pour les observateurs, comme signe.",
  },
  {
    id: "u26", type: "evenement",
    question: "Quel événement a eu lieu lors de la révélation des premiers versets ?",
    options: ["L'ange Jibril a ordonné 'Lis !'", "Le soleil s'est levé à l'ouest", "La Kaaba a tremblé", "La mer s'est fendue"],
    correctIndex: 0,
    reference: "Sourate 96, versets 1-5",
    explanation: "Jibril est apparu à Mouhammad dans la grotte de Hira et lui a ordonné de lire au nom de son Seigneur.",
  },
  {
    id: "u27", type: "coran",
    question: "Quelle sourate est récitée pour se protéger du mal ?",
    options: ["Al-Falaq et An-Nas", "Al-Baqara", "Al-Fatiha", "Ya-Sin"],
    correctIndex: 0,
    reference: "Sourates 113 et 114",
    explanation: "Al-Falaq et An-Nas sont appelées 'Al-Mu'awwidhatayn', les deux protectrices contre le mal.",
  },
  {
    id: "u28", type: "lecon",
    question: "Que dit le Coran de l'orgueil ?",
    options: ["Allah n'aime pas les orgueilleux", "L'orgueil est une force", "L'orgueil est nécessaire", "L'orgueil est neutre"],
    correctIndex: 0,
    reference: "Sourate 16, verset 23",
    explanation: "Allah n'aime pas ceux qui sont arrogants et vantards ; l'humilité est une vertu coranique.",
  },
  {
    id: "u29", type: "prophete",
    question: "Quel prophète a été sauvé de la noyade dans un coffre sur l'eau ?",
    options: ["Moussa", "Youssouf", "Nouh", "Ismail"],
    correctIndex: 0,
    reference: "Sourate 20, versets 39-40",
    explanation: "La mère de Moussa l'a placé dans un coffre sur le Nil ; Allah l'a ramené à sa mère.",
  },
  {
    id: "u30", type: "evenement",
    question: "Quel peuple a été puni par un cri unique ?",
    options: ["Le peuple de Thamoud", "Le peuple de 'Ad", "Le peuple de Madyan", "Le peuple de Lout"],
    correctIndex: 0,
    reference: "Sourate 54, verset 31",
    explanation: "Un seul cri terrible a saisi le peuple de Thamoud, et ils furent comme des débris desséchés.",
  },
];

// ============================================================================
// FONCTIONS UTILITAIRES
// ============================================================================
const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const getCurrentLevel = (correctCount: number): Level => {
  return LEVELS.find((lvl) => correctCount >= lvl.minCorrect && correctCount <= lvl.maxCorrect) || LEVELS[0];
};

const generateUserId = (): string => {
  return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

const isValidEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const isValidPseudo = (pseudo: string): boolean => {
  return pseudo.trim().length >= 3 && pseudo.trim().length <= 20;
};

// ============================================================================
// COMPOSANT PRINCIPAL
// ============================================================================
const WisdomGameScreen: React.FC = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { sessionId } = useLocalSearchParams();

  // États du jeu
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [shuffledQuestions, setShuffledQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answerRevealed, setAnswerRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);

  // États utilisateur & leaderboard
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authPseudo, setAuthPseudo] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authError, setAuthError] = useState("");
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardEntry[]>([]);
  const [leaderboardFilter, setLeaderboardFilter] = useState<"global" | "weekly" | "friends">("global");

  // États progression & badges
  const [gameStats, setGameStats] = useState<GameStats>({
    totalCorrect: 0,
    currentStreak: 0,
    maxStreak: 0,
    questionsAnswered: 0,
    categoriesAnswered: new Set(),
    sessionsCompleted: 0,
    darkModeUsed: false,
    firstAnswerTime: null,
  });
  const [unlockedBadges, setUnlockedBadges] = useState<Badge[]>([]);
  const [newlyUnlockedBadge, setNewlyUnlockedBadge] = useState<Badge | null>(null);
  const [showBadgeModal, setShowBadgeModal] = useState(false);
  const [showBadgesGallery, setShowBadgesGallery] = useState(false);
  const [categoryCorrectCounts, setCategoryCorrectCounts] = useState<Record<string, number>>({
    prophete: 0, evenement: 0, lecon: 0, coran: 0, vertu: 0,
  });

  // Animation pour le badge
  const badgeScale = useRef(new Animated.Value(0)).current;

  // Charger le profil utilisateur au montage
  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        const saved = await AsyncStorage.getItem('halal_vibe_user');
        if (saved) {
          setUserProfile(JSON.parse(saved));
        }
      } catch (e) {
        console.error('Erreur chargement profil:', e);
      }
    };
    loadUserProfile();
  }, []);

  // Charger les badges sauvegardés
  useEffect(() => {
    const loadBadges = async () => {
      try {
        const saved = await AsyncStorage.getItem('halal_vibe_badges');
        if (saved) {
          const parsed = JSON.parse(saved);
          const badges = BADGE_DEFINITIONS.map((def) => ({
            ...def,
            unlocked: parsed[def.id] || false,
          }));
          setUnlockedBadges(badges);
        } else {
          setUnlockedBadges(BADGE_DEFINITIONS.map((def) => ({ ...def, unlocked: false })));
        }
      } catch (e) {
        console.error('Erreur chargement badges:', e);
        setUnlockedBadges(BADGE_DEFINITIONS.map((def) => ({ ...def, unlocked: false })));
      }
    };
    loadBadges();
  }, []);

  // Sauvegarder les badges
  const saveBadges = async (badges: Badge[]) => {
    try {
      const toSave = badges.reduce((acc, badge) => {
        acc[badge.id] = badge.unlocked;
        return acc;
      }, {} as Record<string, boolean>);
      await AsyncStorage.setItem('halal_vibe_badges', JSON.stringify(toSave));
    } catch (e) {
      console.error('Erreur sauvegarde badges:', e);
    }
  };

  // Charger/générer le leaderboard
  const loadLeaderboard = async () => {
    try {
      const saved = await AsyncStorage.getItem('halal_vibe_leaderboard');
      if (saved) {
        const data: LeaderboardEntry[] = JSON.parse(saved);
        // Filtrer selon l'onglet
        let filtered = data;
        if (leaderboardFilter === "weekly") {
          const oneWeekAgo = new Date();
          oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
          filtered = data.filter((entry) => new Date(entry.date) >= oneWeekAgo);
        }
        // Trier par score décroissant
        filtered.sort((a, b) => b.score - a.score);
        setLeaderboardData(filtered.slice(0, 50)); // Top 50
      } else {
        // Données de démo si vide
        setLeaderboardData(generateDemoLeaderboard());
      }
    } catch (e) {
      console.error('Erreur chargement leaderboard:', e);
      setLeaderboardData(generateDemoLeaderboard());
    }
  };

  // Générer des données de démo pour le leaderboard
  const generateDemoLeaderboard = (): LeaderboardEntry[] => {
    const demos: LeaderboardEntry[] = [];
    const pseudos = ["Ahmad_92", "Fatima_Z", "Youssef_K", "Amina_M", "Karim_B", "Leila_H", "Omar_S", "Zaynab_A"];
    for (let i = 0; i < 15; i++) {
      const score = Math.floor(Math.random() * 86);
      const level = getCurrentLevel(score);
      demos.push({
        id: `demo_${i}`,
        pseudo: pseudos[i % pseudos.length],
        email: `user${i}@demo.com`,
        score,
        level: level.level,
        levelName: level.name,
        date: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
        totalTime: Math.floor(Math.random() * 3600) + 1800,
        badgesCount: Math.floor(Math.random() * 10),
      });
    }
    demos.sort((a, b) => b.score - a.score);
    return demos;
  };

  // Sauvegarder un score dans le leaderboard
  const saveScoreToLeaderboard = async (finalScore: number, totalTime: number) => {
    if (!userProfile) return;
    
    try {
      const saved = await AsyncStorage.getItem('halal_vibe_leaderboard');
      let entries: LeaderboardEntry[] = saved ? JSON.parse(saved) : [];
      
      // Ajouter ou mettre à jour l'entrée de l'utilisateur
      const newEntry: LeaderboardEntry = {
        id: userProfile.userId,
        pseudo: userProfile.pseudo,
        email: userProfile.email,
        score: finalScore,
        level: getCurrentLevel(gameStats.totalCorrect).level,
        levelName: getCurrentLevel(gameStats.totalCorrect).name,
        date: new Date().toISOString(),
        totalTime,
        badgesCount: unlockedBadges.filter((b) => b.unlocked).length,
      };
      
      // Remplacer l'ancienne entrée si elle existe
      const existingIndex = entries.findIndex((e) => e.id === userProfile.userId);
      if (existingIndex !== -1) {
        // Garder le meilleur score
        if (finalScore > entries[existingIndex].score) {
          entries[existingIndex] = newEntry;
        }
      } else {
        entries.push(newEntry);
      }
      
      // Trier et limiter à 100 entrées
      entries.sort((a, b) => b.score - a.score);
      entries = entries.slice(0, 100);
      
      await AsyncStorage.setItem('halal_vibe_leaderboard', JSON.stringify(entries));
    } catch (e) {
      console.error('Erreur sauvegarde leaderboard:', e);
    }
  };

  // Initialiser la session de jeu
  useEffect(() => {
    const initSession = async () => {
      const shuffled = shuffleArray(QUESTION_BANK);
      setShuffledQuestions(shuffled);
      setSessionStartTime(new Date());

      const timer = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);

      return () => clearInterval(timer);
    };
    initSession();
  }, [sessionId]);

  // Mettre à jour darkModeUsed
  useEffect(() => {
    if (isDarkMode) {
      setGameStats((prev) => ({ ...prev, darkModeUsed: true }));
    }
  }, [isDarkMode]);

  const colors = isDarkMode
    ? {
        background: "#121212", surface: "#1E1E1E", text: "#FFFFFF",
        textMuted: "#BBBBBB", border: "#333333", primary: "#81C784",
        primaryText: "#000000", danger: "#ef9a9a", badgeBg: "#2C3E50",
      }
    : {
        background: "#f5f5f5", surface: "#ffffff", text: "#000000",
        textMuted: "#555555", border: "#dddddd", primary: "#2e7d32",
        primaryText: "#ffffff", danger: "#b71c1c", badgeBg: "#ECF0F1",
      };

  const currentQuestion = shuffledQuestions[currentIndex];
  const totalQuestions = shuffledQuestions.length;
  const currentLevel = getCurrentLevel(gameStats.totalCorrect);
  const nextLevel = LEVELS.find((l) => l.level === currentLevel.level + 1);
  const progressToNext = nextLevel 
    ? Math.min(100, ((gameStats.totalCorrect - currentLevel.minCorrect) / (nextLevel.minCorrect - currentLevel.minCorrect)) * 100)
    : 100;

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Vérifier et débloquer les badges
  const checkAndUnlockBadges = (updatedStats: GameStats, questionType?: string) => {
    let newBadges = [...unlockedBadges];
    let unlockedThisTime: Badge[] = [];

    if (questionType === "prophete") {
      setCategoryCorrectCounts((prev) => {
        const newCounts = { ...prev, [questionType]: prev[questionType] + 1 };
        if (newCounts.prophete >= 10) {
          const badgeIndex = newBadges.findIndex((b) => b.id === "prophete_master");
          if (badgeIndex !== -1 && !newBadges[badgeIndex].unlocked) {
            newBadges[badgeIndex] = { ...newBadges[badgeIndex], unlocked: true };
            unlockedThisTime.push(newBadges[badgeIndex]);
          }
        }
        return newCounts;
      });
    }

    BADGE_DEFINITIONS.forEach((def) => {
      if (def.id === "prophete_master") return;
      const badgeIndex = newBadges.findIndex((b) => b.id === def.id);
      if (badgeIndex !== -1 && !newBadges[badgeIndex].unlocked && def.condition(updatedStats)) {
        newBadges[badgeIndex] = { ...newBadges[badgeIndex], unlocked: true };
        unlockedThisTime.push(newBadges[badgeIndex]);
      }
    });

    if (unlockedThisTime.length > 0) {
      setUnlockedBadges(newBadges);
      saveBadges(newBadges);
      showBadgeUnlock(unlockedThisTime[0]);
    }
  };

  const showBadgeUnlock = (badge: Badge) => {
    setNewlyUnlockedBadge(badge);
    setShowBadgeModal(true);
    badgeScale.setValue(0);
    Animated.spring(badgeScale, {
      toValue: 1, useNativeDriver: true, tension: 50, friction: 7,
    }).start();
  };

  // Gestion de l'authentification
  const handleAuthSubmit = async () => {
    setAuthError("");
    
    if (!isValidPseudo(authPseudo)) {
      setAuthError("Le pseudo doit contenir entre 3 et 20 caractères.");
      return;
    }
    if (!isValidEmail(authEmail)) {
      setAuthError("Veuillez entrer une adresse email valide.");
      return;
    }

    const newUser: UserProfile = {
      pseudo: authPseudo.trim(),
      email: authEmail.trim().toLowerCase(),
      userId: generateUserId(),
    };

    try {
      await AsyncStorage.setItem('halal_vibe_user', JSON.stringify(newUser));
      setUserProfile(newUser);
      setShowAuthModal(false);
      setAuthPseudo("");
      setAuthEmail("");
      Alert.alert("✅ Bienvenue !", `Ton pseudo "${newUser.pseudo}" est enregistré. Tes scores seront sauvegardés !`);
    } catch (e) {
      setAuthError("Erreur lors de l'enregistrement. Réessaie.");
      console.error('Erreur auth:', e);
    }
  };

  // Valider une réponse
  const handleValidate = () => {
    if (selectedOption === null || answerRevealed) return;

    const isCorrect = selectedOption === currentQuestion.correctIndex;
    const answerTime = sessionStartTime ? Math.floor((Date.now() - sessionStartTime.getTime()) / 1000) : null;

    setGameStats((prev) => {
      const newStats: GameStats = {
        ...prev,
        totalCorrect: isCorrect ? prev.totalCorrect + 1 : prev.totalCorrect,
        currentStreak: isCorrect ? prev.currentStreak + 1 : 0,
        maxStreak: isCorrect ? Math.max(prev.maxStreak, prev.currentStreak + 1) : prev.maxStreak,
        questionsAnswered: prev.questionsAnswered + 1,
        categoriesAnswered: new Set(prev.categoriesAnswered).add(currentQuestion.type),
        firstAnswerTime: prev.firstAnswerTime ?? answerTime,
      };
      checkAndUnlockBadges(newStats, currentQuestion.type);
      return newStats;
    });

    if (isCorrect) setScore((prev) => prev + 1);
    setAnswerRevealed(true);
  };

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setAnswerRevealed(false);
    }
  };

  // Fin de session : sauvegarder le score si connecté
  const handleRestart = async () => {
    if (currentIndex === totalQuestions - 1 && answerRevealed && userProfile) {
      await saveScoreToLeaderboard(score, elapsedTime);
    }
    
    const newShuffled = shuffleArray(QUESTION_BANK);
    setShuffledQuestions(newShuffled);
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswerRevealed(false);
    setScore(0);
    setSessionStartTime(new Date());
    setElapsedTime(0);
    setCategoryCorrectCounts({ prophete: 0, evenement: 0, lecon: 0, coran: 0, vertu: 0 });
  };

  const handleExit = () => {
    Alert.alert(
      "Quitter la session ?",
      userProfile 
        ? "Ton score sera sauvegardé dans le classement si tu as terminé." 
        : "Connecte-toi avec un pseudo pour sauvegarder tes scores !",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Quitter",
          style: "destructive",
          onPress: () => {
            if (currentIndex === totalQuestions - 1 && answerRevealed && userProfile) {
              saveScoreToLeaderboard(score, elapsedTime);
            }
            router.back();
          },
        },
      ]
    );
  };

  // Partager son score
  const handleShareScore = async () => {
    if (!userProfile) {
      setShowAuthModal(true);
      return;
    }
    
    const message = `🎮 J'ai obtenu ${score}/85 au quiz Coran de Halal Vibe !\n📊 Niveau ${currentLevel.name}\n🏅 ${unlockedBadges.filter(b => b.unlocked).length} badges débloqués\n\n#HalalVibe #QuizCoran`;
    
    try {
      await Share.share({ message, title: "Mon score Halal Vibe 🌙" });
    } catch (e) {
      console.error('Erreur partage:', e);
    }
  };

  const isLastQuestion = currentIndex === totalQuestions - 1;
  const progressPercent = Math.round(((currentIndex + 1) / totalQuestions) * 100);
  const badgesByCategory = useMemo(() => {
    return unlockedBadges.reduce((acc, badge) => {
      if (!acc[badge.category]) acc[badge.category] = [];
      acc[badge.category].push(badge);
      return acc;
    }, {} as Record<string, Badge[]>);
  }, [unlockedBadges]);

  if (!currentQuestion) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={[styles.container, { backgroundColor: colors.background }]}>
          <Text style={{ color: colors.text, textAlign: "center", marginTop: 50 }}>
            Chargement...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { paddingBottom: insets.bottom || 8, backgroundColor: colors.background },
      ]}
      edges={["top", "left", "right", "bottom"]}
    >
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={handleExit} style={styles.headerLeft}>
            <Text style={[styles.backText, { color: colors.text }]}>Quitter</Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>📖 Histoires du Coran</Text>
          <View style={styles.headerRight}>
            <TouchableOpacity onPress={() => { setShowLeaderboard(true); loadLeaderboard(); }} style={styles.headerIcon}>
              <Text style={{ fontSize: 18 }}>🏆</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowBadgesGallery(true)} style={styles.headerIcon}>
              <Text style={{ fontSize: 18 }}>🏅</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setIsDarkMode((prev) => !prev)} style={styles.headerIcon}>
              <Text style={{ fontSize: 18 }}>{isDarkMode ? "☀️" : "🌙"}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Barre de niveau */}
        <View style={[styles.levelBar, { backgroundColor: colors.surface }]}>
          <View style={styles.levelInfo}>
            <Text style={[styles.levelName, { color: currentLevel.color }]}>
              Niveau {currentLevel.level} • {currentLevel.name}
            </Text>
            <Text style={[styles.levelProgress, { color: colors.textMuted }]}>
              {gameStats.totalCorrect} bonnes réponses
            </Text>
          </View>
          <View style={styles.progressBarBackground}>
            <View style={[styles.progressBarFill, { width: `${progressToNext}%`, backgroundColor: currentLevel.color }]} />
          </View>
          {nextLevel && (
            <Text style={[styles.nextLevelText, { color: colors.textMuted }]}>
              Prochain niveau : {nextLevel.minCorrect - gameStats.totalCorrect} à gagner
            </Text>
          )}
        </View>

        {/* Stats */}
        <View style={[styles.statsBar, { backgroundColor: colors.surface }]}>
          <Text style={[styles.statText, { color: colors.textMuted }]}>⏱️ {formatTime(elapsedTime)}</Text>
          <Text style={[styles.statText, { color: colors.textMuted }]}>🎯 Score : {score}/{currentIndex + (answerRevealed ? 1 : 0)}</Text>
          {gameStats.currentStreak >= 3 && (
            <Text style={[styles.streakBadge, { backgroundColor: "#FF9800" }]}>🔥 {gameStats.currentStreak}</Text>
          )}
        </View>

        {/* Contenu */}
        <ScrollView style={{ flex: 1 }} contentContainerStyle={[styles.content, { backgroundColor: colors.background }]}>
          <View style={[styles.infoBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.infoText, { color: colors.textMuted }]}>
              🎯 Questions 100% coraniques • Toutes écoles • Gagne des badges & monte dans le classement !
            </Text>
          </View>

          {/* Question Card */}
          <View style={[styles.questionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.questionType, { color: colors.textMuted }]}>
              {currentQuestion.type === "prophete" ? "👤 Prophète" :
               currentQuestion.type === "evenement" ? "⚡ Événement" :
               currentQuestion.type === "lecon" ? "💡 Leçon" :
               currentQuestion.type === "coran" ? "📜 Coran" : "🌟 Vertu"}
            </Text>
            <Text style={[styles.questionText, { color: colors.text }]}>{currentQuestion.question}</Text>

            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrect = idx === currentQuestion.correctIndex;
              const showState = answerRevealed;
              let borderColor = colors.border, backgroundColor = colors.surface, textColor = colors.text;
              
              if (showState && isCorrect) {
                borderColor = "#22c55e"; backgroundColor = isDarkMode ? "#1b3520" : "#e8f5e9"; textColor = isDarkMode ? "#81C784" : "#2e7d32";
              } else if (showState && isSelected && !isCorrect) {
                borderColor = colors.danger; backgroundColor = isDarkMode ? "#3b1a1a" : "#fde2e2"; textColor = colors.danger;
              } else if (isSelected && !showState) {
                borderColor = colors.primary; backgroundColor = isDarkMode ? "#1b3520" : "#e8f5e9";
              }

              return (
                <TouchableOpacity key={idx} style={[styles.optionButton, { borderColor, backgroundColor }]}
                  onPress={() => !answerRevealed && setSelectedOption(idx)} disabled={answerRevealed}>
                  <Text style={[styles.optionText, { color: textColor, fontWeight: isSelected ? "600" : "400" }]}>
                    {String.fromCharCode(65 + idx)}. {option}
                  </Text>
                </TouchableOpacity>
              );
            })}

            {!answerRevealed ? (
              <TouchableOpacity style={[styles.primaryButton, { backgroundColor: colors.primary, opacity: selectedOption === null ? 0.5 : 1 }]}
                onPress={handleValidate} disabled={selectedOption === null}>
                <Text style={[styles.primaryButtonText, { color: colors.primaryText }]}>✅ Valider</Text>
              </TouchableOpacity>
            ) : (
              <View style={[styles.resultBox, { backgroundColor: isDarkMode ? "#1b3520" : "#e8f5e9", borderColor: isDarkMode ? "#22c55e" : "#2e7d32" }]}>
                <Text style={[styles.resultTitle, { color: colors.text }]}>{selectedOption === currentQuestion.correctIndex ? "🎉 Excellente !" : "💡 Réponse :"}</Text>
                <Text style={[styles.resultText, { color: colors.text, fontWeight: "600" }]}>{currentQuestion.options[currentQuestion.correctIndex]}</Text>
                <Text style={[styles.resultRef, { color: colors.textMuted, fontStyle: "italic" }]}>📍 {currentQuestion.reference}</Text>
                <Text style={[styles.resultExplain, { color: colors.text, marginTop: 6 }]}>{currentQuestion.explanation}</Text>
              </View>
            )}
          </View>

          {/* Navigation */}
          <View style={styles.navRow}>
            {!isLastQuestion ? (
              <TouchableOpacity style={[styles.secondaryButton, { borderColor: colors.border, backgroundColor: colors.surface, opacity: !answerRevealed ? 0.4 : 1 }]}
                onPress={handleNext} disabled={!answerRevealed}>
                <Text style={[styles.secondaryButtonText, { color: colors.text }]}>➡️ Suivant</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={[styles.primaryButton, { backgroundColor: colors.primary }]} onPress={handleRestart}>
                <Text style={[styles.primaryButtonText, { color: colors.primaryText }]}>🔄 Nouvelle session</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Footer */}
          <View style={[styles.footerNote, { borderColor: colors.border }]}>
            <Text style={[styles.footerText, { color: colors.textMuted }]}>
              ℹ️ Questions basées sur le Coran • Réponses acceptées par toutes les écoles
            </Text>
          </View>
        </ScrollView>

        {/* MODAL AUTHENTIFICATION */}
        <Modal visible={showAuthModal} transparent animationType="fade" onRequestClose={() => setShowAuthModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={[styles.authModal, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.authTitle, { color: colors.text }]}>🔐 Connexion requise</Text>
              <Text style={[styles.authSubtitle, { color: colors.textMuted }]}>
                Pour enregistrer ton score dans le classement, connecte-toi avec un pseudo et un email.
              </Text>
              
              <TextInput style={[styles.authInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                placeholder="Ton pseudo (3-20 caractères)" placeholderTextColor={colors.textMuted}
                value={authPseudo} onChangeText={setAuthPseudo} maxLength={20} autoCapitalize="none" />
              
              <TextInput style={[styles.authInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                placeholder="Ton email" placeholderTextColor={colors.textMuted}
                value={authEmail} onChangeText={setAuthEmail} autoCapitalize="none" keyboardType="email-address" />
              
              {authError ? <Text style={[styles.authError, { color: colors.danger }]}>{authError}</Text> : null}
              
              <View style={styles.authButtons}>
                <TouchableOpacity style={[styles.authButton, { backgroundColor: colors.border }]} onPress={() => setShowAuthModal(false)}>
                  <Text style={{ color: colors.text }}>Annuler</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.authButton, { backgroundColor: colors.primary }]} onPress={handleAuthSubmit}>
                  <Text style={[styles.authButtonText, { color: colors.primaryText }]}>Se connecter</Text>
                </TouchableOpacity>
              </View>
              
              <Text style={[styles.authPrivacy, { color: colors.textMuted }]}>
                🔒 Tes données sont stockées localement sur ton appareil.
              </Text>
            </View>
          </View>
        </Modal>

        {/* MODAL LEADERBOARD */}
        <Modal visible={showLeaderboard} transparent animationType="slide" onRequestClose={() => setShowLeaderboard(false)}>
          <View style={[styles.leaderboardModal, { backgroundColor: colors.background }]}>
            <View style={[styles.leaderboardHeader, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
              <Text style={[styles.leaderboardTitle, { color: colors.text }]}>🏆 Classement</Text>
              <TouchableOpacity onPress={() => setShowLeaderboard(false)} style={styles.closeButton}>
                <Text style={{ fontSize: 24, color: colors.text }}>×</Text>
              </TouchableOpacity>
            </View>
            
            {/* Filtres */}
            <View style={[styles.filterRow, { backgroundColor: colors.surface }]}>
              {(["global", "weekly", "friends"] as const).map((filter) => (
                <TouchableOpacity key={filter}
                  style={[styles.filterButton, { backgroundColor: leaderboardFilter === filter ? colors.primary : colors.background }]}
                  onPress={() => { setLeaderboardFilter(filter); loadLeaderboard(); }}>
                  <Text style={{ color: leaderboardFilter === filter ? colors.primaryText : colors.text, fontSize: 12 }}>
                    {filter === "global" ? "🌍 Global" : filter === "weekly" ? "📅 Semaine" : "👥 Amis"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.leaderboardContent}>
              {leaderboardData.length === 0 ? (
                <Text style={{ color: colors.textMuted, textAlign: "center", marginTop: 40 }}>Aucun score enregistré.</Text>
              ) : (
                leaderboardData.map((entry, index) => {
                  const isCurrentUser = userProfile && entry.id === userProfile.userId;
                  const medal = index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : `#${index + 1}`;
                  return (
                    <View key={entry.id} style={[styles.leaderboardItem, { backgroundColor: colors.surface, borderColor: isCurrentUser ? colors.primary : colors.border, borderWidth: isCurrentUser ? 2 : StyleSheet.hairlineWidth }]}>
                      <Text style={[styles.rankText, { color: colors.textMuted }]}>{medal}</Text>
                      <View style={styles.playerInfo}>
                        <Text style={[styles.playerPseudo, { color: isCurrentUser ? colors.primary : colors.text, fontWeight: isCurrentUser ? "700" : "500" }]}>
                          {entry.pseudo} {isCurrentUser && " (Toi)"}
                        </Text>
                        <Text style={[styles.playerLevel, { color: colors.textMuted }]}>Niv.{entry.level} • {entry.levelName}</Text>
                      </View>
                      <View style={styles.playerStats}>
                        <Text style={[styles.playerScore, { color: colors.primary, fontWeight: "700" }]}>{entry.score}/85</Text>
                        <Text style={[styles.playerTime, { color: colors.textMuted }]}>{formatTime(entry.totalTime)}</Text>
                      </View>
                    </View>
                  );
                })
              )}
            </ScrollView>
            
            {/* Bouton partager */}
            <View style={[styles.leaderboardFooter, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
              <TouchableOpacity style={[styles.shareButton, { backgroundColor: colors.primary }]} onPress={handleShareScore}>
                <Text style={[styles.shareButtonText, { color: colors.primaryText }]}>📤 Partager mon score</Text>
              </TouchableOpacity>
              {!userProfile && (
                <TouchableOpacity style={[styles.authPromptButton, { borderColor: colors.border }]} onPress={() => { setShowLeaderboard(false); setShowAuthModal(true); }}>
                  <Text style={{ color: colors.text }}>🔐 Se connecter pour enregistrer</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </Modal>

        {/* BADGE UNLOCK MODAL */}
        <Modal visible={showBadgeModal && newlyUnlockedBadge !== null} transparent animationType="fade" onRequestClose={() => setShowBadgeModal(false)}>
          <View style={styles.modalOverlay}>
            <Animated.View style={[styles.badgeModal, { backgroundColor: colors.surface, borderColor: colors.border, transform: [{ scale: badgeScale }] }]}>
              <Text style={[styles.badgeModalIcon, { fontSize: 48 }]}>{newlyUnlockedBadge?.icon}</Text>
              <Text style={[styles.badgeModalTitle, { color: colors.text }]}>🎉 Badge débloqué !</Text>
              <Text style={[styles.badgeModalName, { color: colors.primary }]}>{newlyUnlockedBadge?.name}</Text>
              <Text style={[styles.badgeModalDesc, { color: colors.textMuted }]}>{newlyUnlockedBadge?.description}</Text>
              <TouchableOpacity style={[styles.badgeModalButton, { backgroundColor: colors.primary }]}
                onPress={() => { setShowBadgeModal(false); setNewlyUnlockedBadge(null); }}>
                <Text style={[styles.badgeModalButtonText, { color: colors.primaryText }]}>Continuer ✨</Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </Modal>

        {/* BADGES GALLERY MODAL */}
        <Modal visible={showBadgesGallery} transparent animationType="slide" onRequestClose={() => setShowBadgesGallery(false)}>
          <View style={[styles.galleryModal, { backgroundColor: colors.background }]}>
            <View style={[styles.galleryHeader, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
              <Text style={[styles.galleryTitle, { color: colors.text }]}>🏅 Tes Badges</Text>
              <TouchableOpacity onPress={() => setShowBadgesGallery(false)} style={styles.closeButton}>
                <Text style={{ fontSize: 24, color: colors.text }}>×</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.galleryContent}>
              {Object.entries(badgesByCategory).map(([category, badges]) => (
                <View key={category} style={styles.categorySection}>
                  <Text style={[styles.categoryTitle, { color: colors.textMuted }]}>
                    {category === "progression" ? "📈 Progression" : category === "performance" ? "⚡ Performance" : category === "exploration" ? "🔍 Exploration" : "✨ Spécial"}
                  </Text>
                  <View style={styles.badgeGrid}>
                    {badges.map((badge) => (
                      <View key={badge.id} style={[styles.badgeItem, { backgroundColor: badge.unlocked ? colors.primary : colors.badgeBg, opacity: badge.unlocked ? 1 : 0.5 }]}>
                        <Text style={{ fontSize: 24 }}>{badge.icon}</Text>
                        <Text style={[styles.badgeItemName, { color: badge.unlocked ? colors.primaryText : colors.textMuted }]}>{badge.name}</Text>
                        {!badge.unlocked && <Text style={[styles.badgeLocked, { color: colors.textMuted }]}>🔒</Text>}
                      </View>
                    ))}
                  </View>
                </View>
              ))}
              <View style={[styles.galleryFooter, { borderColor: colors.border }]}>
                <Text style={[styles.footerText, { color: colors.textMuted }]}>Continue à jouer pour débloquer tous les badges ! 🌙</Text>
              </View>
            </ScrollView>
          </View>
        </Modal>

      </View>
    </SafeAreaView>
  );
};

export default WisdomGameScreen;

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1 },
  
  // Header
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  headerLeft: { paddingRight: 8, paddingVertical: 4 },
  backText: { fontSize: 14, fontWeight: "600" },
  headerTitle: { flex: 1, textAlign: "center", fontSize: 16, fontWeight: "700" },
  headerRight: { flexDirection: "row", gap: 12 },
  headerIcon: { padding: 4 },
  
  // Level bar
  levelBar: { paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  levelInfo: { marginBottom: 6 },
  levelName: { fontSize: 14, fontWeight: "700" },
  levelProgress: { fontSize: 12 },
  progressBarBackground: { height: 8, backgroundColor: "#e0e0e0", borderRadius: 4, overflow: "hidden", marginVertical: 4 },
  progressBarFill: { height: "100%", borderRadius: 4 },
  nextLevelText: { fontSize: 11, textAlign: "center", marginTop: 4 },
  
  // Stats bar
  statsBar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth },
  statText: { fontSize: 13 },
  streakBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, fontSize: 12, fontWeight: "600", color: "#fff" },
  
  // Content
  content: { flexGrow: 1, padding: 16 },
  infoBox: { padding: 12, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, marginBottom: 12 },
  infoText: { fontSize: 13, lineHeight: 18 },
  
  // Question card
  questionCard: { borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, padding: 16, marginBottom: 16 },
  questionType: { fontSize: 13, fontWeight: "600", marginBottom: 6, textTransform: "uppercase" },
  questionText: { fontSize: 16, fontWeight: "600", marginBottom: 14, lineHeight: 22 },
  optionButton: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, paddingVertical: 12, paddingHorizontal: 14, marginBottom: 10 },
  optionText: { fontSize: 15 },
  
  // Buttons
  primaryButton: { marginTop: 14, paddingVertical: 14, borderRadius: 10, alignItems: "center" },
  primaryButtonText: { fontWeight: "700", fontSize: 15 },
  secondaryButton: { marginTop: 4, paddingVertical: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, alignItems: "center" },
  secondaryButtonText: { fontSize: 15, fontWeight: "600" },
  
  // Result box
  resultBox: { marginTop: 16, padding: 14, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
  resultTitle: { fontSize: 15, fontWeight: "700", marginBottom: 6 },
  resultText: { fontSize: 15, marginBottom: 6 },
  resultRef: { fontSize: 13, marginBottom: 8, fontStyle: "italic" },
  resultExplain: { fontSize: 14, lineHeight: 20 },
  
  // Navigation & footer
  navRow: { marginTop: 8, marginBottom: 12 },
  footerNote: { marginTop: 8, padding: 12, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, borderStyle: "dashed" },
  footerText: { fontSize: 12, lineHeight: 17, textAlign: "center" },
  
  // Auth modal
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "center", alignItems: "center", padding: 20 },
  authModal: { width: "90%", maxWidth: 400, padding: 20, borderRadius: 16, borderWidth: 2 },
  authTitle: { fontSize: 18, fontWeight: "700", marginBottom: 8, textAlign: "center" },
  authSubtitle: { fontSize: 13, textAlign: "center", marginBottom: 16, lineHeight: 18 },
  authInput: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 8, padding: 12, marginBottom: 12, fontSize: 14 },
  authError: { fontSize: 12, marginBottom: 8, textAlign: "center" },
  authButtons: { flexDirection: "row", gap: 10, marginTop: 8 },
  authButton: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: "center" },
  authButtonText: { fontWeight: "600", fontSize: 14 },
  authPrivacy: { fontSize: 11, textAlign: "center", marginTop: 12 },
  
  // Leaderboard modal
  leaderboardModal: { flex: 1 },
  leaderboardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  leaderboardTitle: { fontSize: 18, fontWeight: "700" },
  closeButton: { padding: 4 },
  filterRow: { flexDirection: "row", paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
  filterButton: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  leaderboardContent: { padding: 16, gap: 8 },
  leaderboardItem: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
  rankText: { fontSize: 18, fontWeight: "700", width: 40 },
  playerInfo: { flex: 1 },
  playerPseudo: { fontSize: 15 },
  playerLevel: { fontSize: 12 },
  playerStats: { alignItems: "flex-end" },
  playerScore: { fontSize: 16 },
  playerTime: { fontSize: 11 },
  leaderboardFooter: { padding: 16, gap: 10, borderTopWidth: StyleSheet.hairlineWidth },
  shareButton: { paddingVertical: 12, borderRadius: 10, alignItems: "center" },
  shareButtonText: { fontWeight: "600", fontSize: 14 },
  authPromptButton: { paddingVertical: 10, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, alignItems: "center" },
  
  // Badge modal
  badgeModal: { width: "90%", maxWidth: 400, padding: 24, borderRadius: 16, borderWidth: 2, alignItems: "center" },
  badgeModalIcon: { marginBottom: 8 },
  badgeModalTitle: { fontSize: 18, fontWeight: "700", marginBottom: 4 },
  badgeModalName: { fontSize: 20, fontWeight: "800", marginBottom: 8 },
  badgeModalDesc: { fontSize: 14, textAlign: "center", marginBottom: 20, lineHeight: 20 },
  badgeModalButton: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  badgeModalButtonText: { fontWeight: "600", fontSize: 14 },
  
  // Badges gallery
  galleryModal: { flex: 1 },
  galleryHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  galleryTitle: { fontSize: 18, fontWeight: "700" },
  galleryContent: { padding: 16 },
  categorySection: { marginBottom: 20 },
  categoryTitle: { fontSize: 14, fontWeight: "600", marginBottom: 10 },
  badgeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  badgeItem: { width: 100, padding: 12, borderRadius: 10, alignItems: "center", position: "relative" },
  badgeItemName: { fontSize: 11, textAlign: "center", marginTop: 4, fontWeight: "500" },
  badgeLocked: { position: "absolute", top: 4, right: 4, fontSize: 14 },
  galleryFooter: { marginTop: 20, padding: 12, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, borderStyle: "dashed" },
});