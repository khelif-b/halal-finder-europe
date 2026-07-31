// scripts/utils/getTodayHijri.ts

export interface HijriDateLike {
  day: number;   // 1–30
  month: number; // 1–12
}

/**
 * Récupère la date hijri du jour via l'API Aladhan
 * (en utilisant la date système locale).
 */
export async function getTodayHijriDate(): Promise<HijriDateLike | null> {
  try {
    const today = new Date();
    const day = today.getDate();
    const month = today.getMonth() + 1;
    const year = today.getFullYear();

    const url = `https://api.aladhan.com/v1/gToH/${day}-${month}-${year}`;
    const res = await fetch(url);
    const json = await res.json();

    if (json.code !== 200 || !json.data?.hijri) {
      return null;
    }

    const hijriDay = parseInt(json.data.hijri.day, 10);
    const hijriMonth = parseInt(json.data.hijri.month.number, 10);

    return { day: hijriDay, month: hijriMonth };
  } catch (e) {
    console.log("Erreur getTodayHijriDate:", e);
    return null;
  }
}
