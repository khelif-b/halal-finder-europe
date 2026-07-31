// data/shiaEvents.ts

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

export interface ShiaEvent {
  id: string;
  hijriMonth: number;        // 1–12
  hijriDay: number;          // 1–30
  title_fr: string;
  type: ShiaEventType;
  person?: ShiaEventPerson;
  priority: 1 | 2 | 3;       // 1 = majeur, 2 = important, 3 = secondaire
}

export const shiaEvents: ShiaEvent[] = [
  // Prophète
  {
    id: "prophete-naissance",
    hijriMonth: 3,
    hijriDay: 17,
    title_fr: "Naissance du Prophète Muhammad",
    type: "naissance",
    person: "prophete",
    priority: 1,
  },
  {
    id: "prophete-deces",
    hijriMonth: 2,
    hijriDay: 28,
    title_fr: "Décès du Prophète Muhammad",
    type: "martyre",
    person: "prophete",
    priority: 1,
  },

  // Fatima az-Zahra
  {
    id: "fatima-naissance",
    hijriMonth: 6,
    hijriDay: 20,
    title_fr: "Naissance de Fatima az-Zahra",
    type: "naissance",
    person: "fatima",
    priority: 2,
  },
  {
    id: "fatima-deces",
    hijriMonth: 3,
    hijriDay: 3,
    title_fr: "Martyre de Fatima az-Zahra",
    type: "martyre",
    person: "fatima",
    priority: 1,
  },

  // Imam Ali
  {
    id: "imam-ali-naissance",
    hijriMonth: 7,
    hijriDay: 13,
    title_fr: "Naissance de l’Imam Ali",
    type: "naissance",
    person: "imam-ali",
    priority: 2,
  },
  {
    id: "imam-ali-deces",
    hijriMonth: 9,
    hijriDay: 21,
    title_fr: "Martyre de l’Imam Ali",
    type: "martyre",
    person: "imam-ali",
    priority: 1,
  },

  // Imam Hasan
  {
    id: "imam-hasan-naissance",
    hijriMonth: 9,
    hijriDay: 15,
    title_fr: "Naissance de l’Imam Hasan",
    type: "naissance",
    person: "imam-hasan",
    priority: 3,
  },
  {
    id: "imam-hasan-deces",
    hijriMonth: 2,
    hijriDay: 28,
    title_fr: "Martyre de l’Imam Hasan",
    type: "martyre",
    person: "imam-hasan",
    priority: 2,
  },

  // Imam Husayn
  {
    id: "imam-husayn-naissance",
    hijriMonth: 8,
    hijriDay: 3,
    title_fr: "Naissance de l’Imam Husayn",
    type: "naissance",
    person: "imam-husayn",
    priority: 2,
  },
  {
    id: "imam-husayn-deces",
    hijriMonth: 1,
    hijriDay: 10,
    title_fr: "Martyre de l’Imam Husayn (Achoura)",
    type: "martyre",
    person: "imam-husayn",
    priority: 1,
  },

  // Arbaïn
  {
    id: "arbaeen",
    hijriMonth: 2,
    hijriDay: 20,
    title_fr: "Arbaïn de l’Imam Husayn",
    type: "deuil",
    person: "imam-husayn",
    priority: 1,
  },

  // Imam Zayn al-Abidin (4e)
  {
    id: "imam-sajjad-naissance",
    hijriMonth: 8,
    hijriDay: 5,
    title_fr: "Naissance de l’Imam Zayn al-Abidin",
    type: "naissance",
    person: "imam-sajjad",
    priority: 3,
  },
  {
    id: "imam-sajjad-deces",
    hijriMonth: 1,
    hijriDay: 25,
    title_fr: "Martyre de l’Imam Zayn al-Abidin",
    type: "martyre",
    person: "imam-sajjad",
    priority: 2,
  },

  // Imam Muhammad al-Baqir (5e)
  {
    id: "imam-baqir-naissance",
    hijriMonth: 7,
    hijriDay: 1,
    title_fr: "Naissance de l’Imam Muhammad al-Baqir",
    type: "naissance",
    person: "imam-baqir",
    priority: 3,
  },
  {
    id: "imam-baqir-deces",
    hijriMonth: 1,
    hijriDay: 7,
    title_fr: "Martyre de l’Imam Muhammad al-Baqir",
    type: "martyre",
    person: "imam-baqir",
    priority: 2,
  },

  // Imam Ja‘far al-Sadiq (6e)
  {
    id: "imam-sadiq-naissance",
    hijriMonth: 3,
    hijriDay: 17,
    title_fr: "Naissance de l’Imam Ja‘far al-Sadiq",
    type: "naissance",
    person: "imam-sadiq",
    priority: 3,
  },
  {
    id: "imam-sadiq-deces",
    hijriMonth: 10,
    hijriDay: 25,
    title_fr: "Martyre de l’Imam Ja‘far al-Sadiq",
    type: "martyre",
    person: "imam-sadiq",
    priority: 2,
  },

  // Imam Musa al-Kadhim (7e)
  {
    id: "imam-kadhim-naissance",
    hijriMonth: 2,
    hijriDay: 7,
    title_fr: "Naissance de l’Imam Musa al-Kadhim",
    type: "naissance",
    person: "imam-kadhim",
    priority: 3,
  },
  {
    id: "imam-kadhim-deces",
    hijriMonth: 7,
    hijriDay: 25,
    title_fr: "Martyre de l’Imam Musa al-Kadhim",
    type: "martyre",
    person: "imam-kadhim",
    priority: 2,
  },

  // Imam Ali al-Ridha (8e)
  {
    id: "imam-ridha-naissance",
    hijriMonth: 11,
    hijriDay: 11,
    title_fr: "Naissance de l’Imam Ali al-Ridha",
    type: "naissance",
    person: "imam-ridha",
    priority: 3,
  },
  {
    id: "imam-ridha-deces",
    hijriMonth: 2,
    hijriDay: 29,
    title_fr: "Martyre de l’Imam Ali al-Ridha",
    type: "martyre",
    person: "imam-ridha",
    priority: 2,
  },

  // Imam Muhammad al-Taqi (9e)
  {
    id: "imam-taqi-naissance",
    hijriMonth: 7,
    hijriDay: 10,
    title_fr: "Naissance de l’Imam Muhammad al-Taqi (al-Jawad)",
    type: "naissance",
    person: "imam-taqi",
    priority: 3,
  },
  {
    id: "imam-taqi-deces",
    hijriMonth: 11,
    hijriDay: 29,
    title_fr: "Martyre de l’Imam Muhammad al-Taqi (al-Jawad)",
    type: "martyre",
    person: "imam-taqi",
    priority: 2,
  },

  // Imam Ali al-Naqi (10e)
  {
    id: "imam-naqi-naissance",
    hijriMonth: 7,
    hijriDay: 2,
    title_fr: "Naissance de l’Imam Ali al-Naqi",
    type: "naissance",
    person: "imam-naqi",
    priority: 3,
  },
  {
    id: "imam-naqi-deces",
    hijriMonth: 3,
    hijriDay: 3,
    title_fr: "Martyre de l’Imam Ali al-Naqi",
    type: "martyre",
    person: "imam-naqi",
    priority: 2,
  },

  // Imam Hasan al-Askari (11e)
  {
    id: "imam-askari-naissance",
    hijriMonth: 4,
    hijriDay: 8,
    title_fr: "Naissance de l’Imam Hasan al-Askari",
    type: "naissance",
    person: "imam-askari",
    priority: 3,
  },
  {
    id: "imam-askari-deces",
    hijriMonth: 3,
    hijriDay: 8,
    title_fr: "Martyre de l’Imam Hasan al-Askari",
    type: "martyre",
    person: "imam-askari",
    priority: 2,
  },

  // Imam al-Mahdi (12e)
  {
    id: "imam-mahdi-naissance",
    hijriMonth: 8,
    hijriDay: 15,
    title_fr: "Naissance de l’Imam al-Mahdi",
    type: "naissance",
    person: "imam-mahdi",
    priority: 1,
  },

  // Grandes dates (fêtes / deuils généraux)
  {
    id: "ghadir",
    hijriMonth: 12,
    hijriDay: 18,
    title_fr: "Eid al-Ghadir",
    type: "fête",
    person: "autre",
    priority: 1,
  },
  {
    id: "mubahala",
    hijriMonth: 12,
    hijriDay: 24,
    title_fr: "Jour de Mubahala",
    type: "fête",
    person: "autre",
    priority: 2,
  },
  {
    id: "demolition-baqi",
    hijriMonth: 10,
    hijriDay: 8,
    title_fr: "Démolition de Jannat al-Baqi",
    type: "deuil",
    person: "autre",
    priority: 2,
  },

  // Nuits de Qadr (chiites : 19, 21, 23 Ramadan)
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
    id: "laylat-al-qadr",
    hijriMonth: 9,
    hijriDay: 23,
    title_fr: "Nuit du Destin (Laylat al-Qadr – 3ᵉ nuit chiite)",
    type: "fête",
    person: "autre",
    priority: 1,
  },

  // Aïd al-Fitr
  {
    id: "eid-al-fitr",
    hijriMonth: 10,
    hijriDay: 1,
    title_fr: "Aïd al-Fitr",
    type: "fête",
    person: "autre",
    priority: 1,
  },

  // Jour de Arafat
  {
    id: "day-of-arafah",
    hijriMonth: 12,
    hijriDay: 9,
    title_fr: "Jour de Arafat",
    type: "fête",
    person: "autre",
    priority: 2,
  },

  // Aïd al-Adha
  {
    id: "eid-al-adha",
    hijriMonth: 12,
    hijriDay: 10,
    title_fr: "Aïd al-Adha",
    type: "fête",
    person: "autre",
    priority: 1,
  },

  // Début de la Grande Occultation (Ghaybat al-Kubra)
  {
    id: "ghaibat-kubra",
    hijriMonth: 10,
    hijriDay: 10,
    title_fr: "Début de la Grande Occultation",
    type: "deuil",
    person: "autre",
    priority: 2,
  },
];
