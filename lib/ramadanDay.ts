// lib/ramadanDay.ts

function normalizeLocalDate(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function differenceInDaysLocal(start: Date, end: Date): number {
  const startNorm = normalizeLocalDate(start);
  const endNorm = normalizeLocalDate(end);

  const diffMs = endNorm.getTime() - startNorm.getTime();
  const oneDayMs = 1000 * 60 * 60 * 24;
  const diff = Math.round(diffMs / oneDayMs);
  return diff;
}

// startIsoDate : "2026-01-01"
export function getRamadanDayForDate(
  startIsoDate: string,
  currentDate: Date
): number | null {
  if (!startIsoDate) return null;

  const [y, m, d] = startIsoDate.split("-");
  const startYear = parseInt(y, 10);
  const startMonth = parseInt(m, 10) - 1;
  const startDay = parseInt(d, 10);

  if (
    Number.isNaN(startYear) ||
    Number.isNaN(startMonth) ||
    Number.isNaN(startDay)
  ) {
    console.log("RAMADAN DAY PARSE ERROR", { startIsoDate });
    return null;
  }

  const start = new Date(startYear, startMonth, startDay); // local
  const diff = differenceInDaysLocal(start, currentDate);
  const dayNumber = diff + 1;

  console.log("RAMADAN DAY DEBUG", {
    startIsoDate,
    today: currentDate.toISOString(),
    diff,
    dayNumber,
  });

  if (dayNumber < 1 || dayNumber > 30) {
    return null;
  }

  return dayNumber;
}
