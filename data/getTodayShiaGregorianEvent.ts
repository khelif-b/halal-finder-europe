// data/getTodayShiaGregorianEvent.ts
import {
  getGregorianEventsForDate,
  ShiaGregorianEvent,
  ShiaCalendarProfile,
} from "./shiaEventsByGregorian";

/**
 * Renvoie l'événement chiite du jour pour un profil donné
 * (ex : "france-khamenei" ou "france-sistani").
 */
export function getTodayShiaGregorianEvent(
  profile: ShiaCalendarProfile
): ShiaGregorianEvent | undefined {
  const now = new Date();
  const events = getGregorianEventsForDate(now, profile);

  if (!events || events.length === 0) {
    return undefined;
  }

  return events.sort((a, b) => a.priority - b.priority)[0];
}
