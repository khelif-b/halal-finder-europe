// lib/ramadanDuas.ts
import { ramadanDailyShiaDuas } from "../data/ramadanDailyShiaDuas"; // [web:1076][web:1080]

export type RamadanDua = {
  ramadan_day: number; // 1..30 (depuis ton fichier data) [file:21]
  text: {
    ar: string;
    fr: string;
  };
  transliteration?: {
    fr: string;
  };
  reference?: string;
};

export function getRamadanDuaForDay(day: number): RamadanDua | null {
  const dua = ramadanDailyShiaDuas.find(
    (d) => d.ramadan_day === day
  ); // recherche par propriété [web:1084][web:1081]

  return dua ?? null;
}
