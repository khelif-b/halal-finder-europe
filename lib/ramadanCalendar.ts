// lib/ramadanCalendar.ts

export type RamadanDay = {
  day: number;          // 1..30
  date: string;         // "2026-03-10" (ISO yyyy-mm-dd)
};

function toLocalDateFromIso(iso: string): Date | null {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const [, yStr, mStr, dStr] = m;
  const y = Number(yStr);
  const mo = Number(mStr) - 1;
  const d = Number(dStr);
  return new Date(y, mo, d); // date locale à minuit
}

function addDaysLocal(base: Date, days: number): Date {
  const result = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  result.setDate(result.getDate() + days);
  return result;
}

function localDateToIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function buildRamadanCalendar(startIsoDate: string): RamadanDay[] {
  if (!startIsoDate) return [];

  const start = toLocalDateFromIso(startIsoDate);
  if (!start) return [];

  const days: RamadanDay[] = [];

  for (let i = 0; i < 30; i++) {
    const current = addDaysLocal(start, i);
    const iso = localDateToIso(current);
    days.push({
      day: i + 1,
      date: iso,
    });
  }

  return days;
}
