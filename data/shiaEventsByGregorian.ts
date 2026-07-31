// data/shiaEventsByGregorian.ts

import type { ShiaEventType, ShiaEventPerson } from "./shiaHijriEvents";

/**
 * Profils de calendrier utilisés pour tes alertes.
 * Tu peux en ajouter d'autres (ex: "maghreb-majority").
 */
export type ShiaCalendarProfile =
  | "france-khamenei"
  | "france-sistani";

/**
 * Un événement chiite fixé à une date grégorienne précise,
 * pour un profil donné (marja + zone).
 */
export interface ShiaGregorianEvent {
  id: string;              // doit correspondre à un id hijri logique (ex: "eid-al-fitr")
  year: number;            // année grégorienne
  month: number;           // 1–12
  day: number;             // 1–31
  title_fr: string;
  type: ShiaEventType;
  person?: ShiaEventPerson;
  priority: 1 | 2 | 3;
  profile: ShiaCalendarProfile;
}

/**
 * BASE : quelques années pour les grandes fêtes.
 * Tu pourras compléter jusqu’en 2050 en suivant les annonces
 * (Conseil européen de la fatwa, bureaux des marja, etc.). [web:487][web:489]
 *
 * IMPORTANT : si tu veux les mêmes dates pour Khamenei et Sistani
 * une année donnée, tu dupliques la ligne en changeant seulement `profile`.
 */
export const shiaGregorianEvents: ShiaGregorianEvent[] = [
  // ====== AÏD AL-FITR (France / Europe, profil Khamenei) ======
  {
    id: "eid-al-fitr",
    year: 2024,
    month: 4,
    day: 10,
    title_fr: "Aïd al-Fitr",
    type: "fête",
    profile: "france-khamenei",
    priority: 1,
  },
  {
    id: "eid-al-fitr",
    year: 2025,
    month: 3,
    day: 30, // Dimanche 30 mars 2025, 1 Shawwal 1446 en France [web:495]
    title_fr: "Aïd al-Fitr",
    type: "fête",
    profile: "france-khamenei",
    priority: 1,
  },
  {
    id: "eid-al-fitr",
    year: 2026,
    month: 3,
    day: 20, // Vendredi 20 mars 2026 (Conseil européen de la fatwa) [web:487][web:489]
    title_fr: "Aïd al-Fitr",
    type: "fête",
    profile: "france-khamenei",
    priority: 1,
  },
  {
    id: "eid-al-fitr",
    year: 2027,
    month: 3,
    day: 10, // Prévision France 2027 (à confirmer) [web:489]
    title_fr: "Aïd al-Fitr",
    type: "fête",
    profile: "france-khamenei",
    priority: 1,
  },

  // Même dates pour "france-sistani" (si tu le veux comme ça) :
  {
    id: "eid-al-fitr",
    year: 2024,
    month: 4,
    day: 10,
    title_fr: "Aïd al-Fitr",
    type: "fête",
    profile: "france-sistani",
    priority: 1,
  },
  {
    id: "eid-al-fitr",
    year: 2025,
    month: 3,
    day: 30,
    title_fr: "Aïd al-Fitr",
    type: "fête",
    profile: "france-sistani",
    priority: 1,
  },
  {
    id: "eid-al-fitr",
    year: 2026,
    month: 3,
    day: 20,
    title_fr: "Aïd al-Fitr",
    type: "fête",
    profile: "france-sistani",
    priority: 1,
  },
  {
    id: "eid-al-fitr",
    year: 2027,
    month: 3,
    day: 10,
    title_fr: "Aïd al-Fitr",
    type: "fête",
    profile: "france-sistani",
    priority: 1,
  },

  // ====== AÏD AL-ADHA (exemples, à ajuster) ======
  {
    id: "eid-al-adha",
    year: 2026,
    month: 6,
    day: 28,
    title_fr: "Aïd al-Adha",
    type: "fête",
    profile: "france-khamenei",
    priority: 1,
  },
  {
    id: "eid-al-adha",
    year: 2026,
    month: 6,
    day: 28,
    title_fr: "Aïd al-Adha",
    type: "fête",
    profile: "france-sistani",
    priority: 1,
  },

  // ====== ARBAÏN 2026 (exemple) ======
  {
    id: "arbaeen",
    year: 2026,
    month: 9,
    day: 9,
    title_fr: "Arbaïn de l’Imam Husayn",
    type: "deuil",
    profile: "france-khamenei",
    priority: 1,
  },
  {
    id: "arbaeen",
    year: 2026,
    month: 9,
    day: 9,
    title_fr: "Arbaïn de l’Imam Husayn",
    type: "deuil",
    profile: "france-sistani",
    priority: 1,
  },

  // ====== GHADIR 2026 (exemple) ======
  {
    id: "ghadir",
    year: 2026,
    month: 6,
    day: 27,
    title_fr: "Eid al-Ghadir",
    type: "fête",
    profile: "france-khamenei",
    priority: 1,
  },
  {
    id: "ghadir",
    year: 2026,
    month: 6,
    day: 27,
    title_fr: "Eid al-Ghadir",
    type: "fête",
    profile: "france-sistani",
    priority: 1,
  },

  // Ici tu peux ajouter, année par année,
  // naissances/martyres des Imams, Prophète, Fatima, etc.,
  // pour les années où tu veux une notification grégorienne précise.
];

/**
 * Récupère tous les événements pour une date grégorienne donnée et un profil.
 */
export function getGregorianEventsForDate(
  date: Date,
  profile: ShiaCalendarProfile
): ShiaGregorianEvent[] {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  return shiaGregorianEvents.filter(
    (e) =>
      e.year === year &&
      e.month === month &&
      e.day === day &&
      e.profile === profile
  );
}
