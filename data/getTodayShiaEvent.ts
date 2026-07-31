// data/getTodayShiaEvent.ts
import { shiaEvents, ShiaEvent } from "./shiaEvents";

export interface HijriDateLike {
  day: number;   // 1–30
  month: number; // 1–12
}

export function getTodayShiaEventForPostIt(
  todayHijri: HijriDateLike
): ShiaEvent | undefined {
  const eventsToday = shiaEvents.filter(
    (e: ShiaEvent) =>
      e.hijriDay === todayHijri.day && e.hijriMonth === todayHijri.month
  );

  if (eventsToday.length === 0) return undefined;

  // S'il y a plusieurs événements le même jour, on garde le plus prioritaire
  return eventsToday.sort(
    (a: ShiaEvent, b: ShiaEvent) => a.priority - b.priority
  )[0];
}
