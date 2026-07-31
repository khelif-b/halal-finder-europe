// lib/dateFormat.ts

// "JJ/MM/AAAA" -> "YYYY-MM-DD" ; si invalide, renvoie null
export function frToIso(value: string): string | null {
  const trimmed = value.trim();
  const m = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return null;

  const [, dayStr, monthStr, yearStr] = m;
  const day = Number(dayStr);
  const month = Number(monthStr);
  const year = Number(yearStr);

  if (!day || !month || !year) return null;
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const dd = dayStr.padStart(2, "0");
  const mm = monthStr.padStart(2, "0");
  return `${yearStr}-${mm}-${dd}`;
}

// "YYYY-MM-DD" -> "JJ/MM/AAAA"
export function isoToFr(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return iso;
  const [, yyyy, mm, dd] = m;
  return `${dd}/${mm}/${yyyy}`;
}
