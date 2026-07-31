// data/shiaJurisprudenceData.ts

export type ShiaFiqhTopic = {
  id: string;
  category: string;
  titleFr: string;
  summaryFr: string;
};

export const shiaJurisprudenceTopics: ShiaFiqhTopic[] = [
  {
    id: "prayer-intro-foundations",
    category: "prayer",
    titleFr: "La prière en Islam : guide pratique, fondements et sources",
    summaryFr:
      "Place centrale de la salât, ses conditions de validité, ses horaires et ses sources dans le Coran et la sunna.",
  },
  {
    id: "purification",
    category: "purification",
    titleFr: "Purification : wudû’, ghusl et tayammum",
    summaryFr:
      "Notions de pureté rituelle et matérielle, ablutions mineures et majeures, et purification symbolique en cas d’absence d’eau.",
  },
  {
    id: "zakat-khoms",
    category: "financial",
    titleFr: "Zakat et Khoms",
    summaryFr:
      "Obligation de l’aumône légale et du cinquième, biens concernés, bénéficiaires et rôle dans la justice sociale.",
  },
  {
    id: "fasting-ramadan",
    category: "fasting",
    titleFr: "Jeûne de Ramadan et autres jeûnes",
    summaryFr:
      "Règles du jeûne obligatoire, cas de dispense, rattrapage, kaffâra et quelques jeûnes recommandés.",
  },
  {
    id: "hajj-umrah",
    category: "pilgrimage",
    titleFr: "Pèlerinage : Hajj et ‘Umra",
    summaryFr:
      "Conditions d’obligation, principaux rites du Hajj et de la ‘Umra, et cas de ceux qui n’en ont pas la capacité.",
  },
];
