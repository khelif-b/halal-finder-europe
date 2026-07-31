// data/shiaHijriEvents.ts

export type ShiaEventType = "naissance" | "martyre" | "fête" | "deuil";

export type ShiaEventPerson =
  | "prophete"
  | "fatima"
  | "imam-ali"
  | "imam-hasan"
  | "imam-husayn"
  | "imam-sajjad"
  | "imam-baqir"
  | "imam-sadiq"
  | "imam-kadhim"
  | "imam-ridha"
  | "imam-taqi"
  | "imam-naqi"
  | "imam-askari"
  | "imam-mahdi"
  | "autre";

/**
 * Événement défini en Hijri, commun à tous les marja.
 */
export interface ShiaHijriEvent {
  id: string;
  hijriMonth: number;   // 1–12
  hijriDay: number;     // 1–30
  title_fr: string;
  type: ShiaEventType;
  person?: ShiaEventPerson;
  priority: 1 | 2 | 3;  // 1 = majeur
}

/**
 * Liste de référence des événements chiites importants
 * (fêtes, naissances, martyres, jours de deuil).
 *
 * C'est une BASE HIJRI. L’alerte au bon jour grégorien se fera
 * via un autre fichier, par profil et par année.
 */
export const shiaHijriEvents: ShiaHijriEvent[] = [
  // Fêtes générales
  {
    id: "eid-al-fitr",
    hijriMonth: 10,
    hijriDay: 1,
    title_fr: "Aïd al-Fitr",
    type: "fête",
    person: "autre",
    priority: 1,
  },
  {
    id: "eid-al-adha",
    hijriMonth: 12,
    hijriDay: 10,
    title_fr: "Aïd al-Adha",
    type: "fête",
    person: "autre",
    priority: 1,
  },
  {
    id: "day-of-arafah",
    hijriMonth: 12,
    hijriDay: 9,
    title_fr: "Jour de Arafat",
    type: "fête",
    person: "autre",
    priority: 2,
  },

  // Prophète Muhammad (s)
  {
    id: "prophete-naissance",
    hijriMonth: 3, // 17 Rabi' al‑Awwal (version chiite)
    hijriDay: 17,
    title_fr: "Naissance du Prophète Muhammad",
    type: "naissance",
    person: "prophete",
    priority: 1,
  },
  {
    id: "prophete-martyre",
    hijriMonth: 2, // 28 Safar
    hijriDay: 28,
    title_fr: "Martyre du Prophète Muhammad",
    type: "martyre",
    person: "prophete",
    priority: 1,
  },

  // Fatima az‑Zahra (as)
  {
    id: "fatima-naissance",
    hijriMonth: 6, // 20 Jumada al‑Thani
    hijriDay: 20,
    title_fr: "Naissance de Fatima az-Zahra",
    type: "naissance",
    person: "fatima",
    priority: 2,
  },
  {
    id: "fatima-martyre",
    hijriMonth: 3, // 3 Jumada al‑Thani (une des versions chiites)
    hijriDay: 3,
    title_fr: "Martyre de Fatima az-Zahra",
    type: "martyre",
    person: "fatima",
    priority: 1,
  },

  // Imam Ali (as)
  {
    id: "imam-ali-naissance",
    hijriMonth: 7, // 13 Rajab
    hijriDay: 13,
    title_fr: "Naissance de l’Imam Ali",
    type: "naissance",
    person: "imam-ali",
    priority: 2,
  },
  {
    id: "imam-ali-martyre",
    hijriMonth: 9, // 21 Ramadan
    hijriDay: 21,
    title_fr: "Martyre de l’Imam Ali",
    type: "martyre",
    person: "imam-ali",
    priority: 1,
  },

  // Imam Hasan (as)
  {
    id: "imam-hasan-naissance",
    hijriMonth: 9, // 15 Ramadan
    hijriDay: 15,
    title_fr: "Naissance de l’Imam Hasan",
    type: "naissance",
    person: "imam-hasan",
    priority: 3,
  },
  {
    id: "imam-hasan-martyre",
    hijriMonth: 2, // 28 Safar
    hijriDay: 28,
    title_fr: "Martyre de l’Imam Hasan",
    type: "martyre",
    person: "imam-hasan",
    priority: 2,
  },

  // Imam Husayn (as)
  {
    id: "imam-husayn-naissance",
    hijriMonth: 8, // 3 Sha'ban
    hijriDay: 3,
    title_fr: "Naissance de l’Imam Husayn",
    type: "naissance",
    person: "imam-husayn",
    priority: 2,
  },
  {
    id: "imam-husayn-ashura",
    hijriMonth: 1, // 10 Muharram
    hijriDay: 10,
    title_fr: "Martyre de l’Imam Husayn (Achoura)",
    type: "martyre",
    person: "imam-husayn",
    priority: 1,
  },
  {
    id: "arbaeen",
    hijriMonth: 2, // 20 Safar
    hijriDay: 20,
    title_fr: "Arbaïn de l’Imam Husayn",
    type: "deuil",
    person: "imam-husayn",
    priority: 1,
  },

  // Imam Zayn al‑Abidin (4e Imam)
  {
    id: "imam-sajjad-naissance",
    hijriMonth: 8, // 5 Sha'ban
    hijriDay: 5,
    title_fr: "Naissance de l’Imam Zayn al-Abidin",
    type: "naissance",
    person: "imam-sajjad",
    priority: 3,
  },
  {
    id: "imam-sajjad-martyre",
    hijriMonth: 1, // 25 Muharram
    hijriDay: 25,
    title_fr: "Martyre de l’Imam Zayn al-Abidin",
    type: "martyre",
    person: "imam-sajjad",
    priority: 2,
  },

  // Imam al‑Baqir (5e)
  {
    id: "imam-baqir-naissance",
    hijriMonth: 7, // 1 Rajab
    hijriDay: 1,
    title_fr: "Naissance de l’Imam Muhammad al-Baqir",
    type: "naissance",
    person: "imam-baqir",
    priority: 3,
  },
  {
    id: "imam-baqir-martyre",
    hijriMonth: 1, // 7 Dhu al‑Hijjah
    hijriDay: 7,
    title_fr: "Martyre de l’Imam Muhammad al-Baqir",
    type: "martyre",
    person: "imam-baqir",
    priority: 2,
  },

  // Imam Ja‘far al‑Sadiq (6e)
  {
    id: "imam-sadiq-naissance",
    hijriMonth: 3, // 17 Rabi' al‑Awwal
    hijriDay: 17,
    title_fr: "Naissance de l’Imam Ja‘far al-Sadiq",
    type: "naissance",
    person: "imam-sadiq",
    priority: 3,
  },
  {
    id: "imam-sadiq-martyre",
    hijriMonth: 10, // 25 Shawwal
    hijriDay: 25,
    title_fr: "Martyre de l’Imam Ja‘far al-Sadiq",
    type: "martyre",
    person: "imam-sadiq",
    priority: 2,
  },

  // Imam Musa al‑Kadhim (7e)
  {
    id: "imam-kadhim-naissance",
    hijriMonth: 2, // 7 Safar
    hijriDay: 7,
    title_fr: "Naissance de l’Imam Musa al-Kadhim",
    type: "naissance",
    person: "imam-kadhim",
    priority: 3,
  },
  {
    id: "imam-kadhim-martyre",
    hijriMonth: 7, // 25 Rajab
    hijriDay: 25,
    title_fr: "Martyre de l’Imam Musa al-Kadhim",
    type: "martyre",
    person: "imam-kadhim",
    priority: 2,
  },

  // Imam Ali al‑Ridha (8e)
  {
    id: "imam-ridha-naissance",
    hijriMonth: 11, // 11 Dhu al‑Qa'da
    hijriDay: 11,
    title_fr: "Naissance de l’Imam Ali al-Ridha",
    type: "naissance",
    person: "imam-ridha",
    priority: 3,
  },
  {
    id: "imam-ridha-martyre",
    hijriMonth: 2, // 17 Safar selon certaines sources
    hijriDay: 17,
    title_fr: "Martyre de l’Imam Ali al-Ridha",
    type: "martyre",
    person: "imam-ridha",
    priority: 2,
  },

  // Imam Muhammad al‑Taqi (al‑Jawad) (9e)
  {
    id: "imam-taqi-naissance",
    hijriMonth: 7, // 10 Rajab
    hijriDay: 10,
    title_fr: "Naissance de l’Imam Muhammad al-Taqi (al-Jawad)",
    type: "naissance",
    person: "imam-taqi",
    priority: 3,
  },
  {
    id: "imam-taqi-martyre",
    hijriMonth: 11, // 29 Dhu al‑Qa'da
    hijriDay: 29,
    title_fr: "Martyre de l’Imam Muhammad al-Taqi (al-Jawad)",
    type: "martyre",
    person: "imam-taqi",
    priority: 2,
  },

  // Imam Ali al‑Naqi (al‑Hadi) (10e)
  {
    id: "imam-naqi-naissance",
    hijriMonth: 7, // 2 Rajab
    hijriDay: 2,
    title_fr: "Naissance de l’Imam Ali al-Naqi",
    type: "naissance",
    person: "imam-naqi",
    priority: 3,
  },
  {
    id: "imam-naqi-martyre",
    hijriMonth: 3, // 3 Rajab
    hijriDay: 3,
    title_fr: "Martyre de l’Imam Ali al-Naqi",
    type: "martyre",
    person: "imam-naqi",
    priority: 2,
  },

  // Imam Hasan al‑Askari (11e)
  {
    id: "imam-askari-naissance",
    hijriMonth: 4, // 8 Rabi' al‑Thani
    hijriDay: 8,
    title_fr: "Naissance de l’Imam Hasan al-Askari",
    type: "naissance",
    person: "imam-askari",
    priority: 3,
  },
  {
    id: "imam-askari-martyre",
    hijriMonth: 3, // 8 Rabi' al‑Awwal
    hijriDay: 8,
    title_fr: "Martyre de l’Imam Hasan al-Askari",
    type: "martyre",
    person: "imam-askari",
    priority: 2,
  },

  // Imam al‑Mahdi (aj) – naissance
  {
    id: "imam-mahdi-naissance",
    hijriMonth: 8, // 15 Sha'ban
    hijriDay: 15,
    title_fr: "Naissance de l’Imam al-Mahdi",
    type: "naissance",
    person: "imam-mahdi",
    priority: 1,
  },

  // Nuits de Qadr (version chiite)
  {
    id: "laylat-al-qadr-19",
    hijriMonth: 9,
    hijriDay: 19,
    title_fr: "Nuit de Qadr (1ʳᵉ nuit chiite – 19 Ramadan)",
    type: "fête",
    person: "autre",
    priority: 1,
  },
  {
    id: "laylat-al-qadr-21",
    hijriMonth: 9,
    hijriDay: 21,
    title_fr: "Nuit de Qadr (2ᵉ nuit chiite – 21 Ramadan)",
    type: "fête",
    person: "autre",
    priority: 1,
  },
  {
    id: "laylat-al-qadr-23",
    hijriMonth: 9,
    hijriDay: 23,
    title_fr: "Nuit du Destin (3ᵉ nuit chiite – 23 Ramadan)",
    type: "fête",
    person: "autre",
    priority: 1,
  },

  // Ghadir, Mubahala, Baqi'
  {
    id: "ghadir",
    hijriMonth: 12, // 18 Dhu al‑Hijjah
    hijriDay: 18,
    title_fr: "Eid al-Ghadir",
    type: "fête",
    person: "autre",
    priority: 1,
  },
  {
    id: "mubahala",
    hijriMonth: 12, // 24 Dhu al‑Hijjah
    hijriDay: 24,
    title_fr: "Jour de Mubahala",
    type: "fête",
    person: "autre",
    priority: 2,
  },
  {
    id: "demolition-baqi",
    hijriMonth: 10, // 8 Shawwal
    hijriDay: 8,
    title_fr: "Démolition de Jannat al-Baqi",
    type: "deuil",
    person: "autre",
    priority: 2,
  },
];
