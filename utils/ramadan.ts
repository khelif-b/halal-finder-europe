// utils/ramadan.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

const RAMADAN_START_KEY = "ramadanStartDate"; // valeur: "YYYY-MM-DD"

/**
 * Sauvegarde la date de début de Ramadan (format "YYYY-MM-DD").
 */
export async function setRamadanStartDate(dateIso: string): Promise<void> {
  await AsyncStorage.setItem(RAMADAN_START_KEY, dateIso);
}

/**
 * Récupère la date de début de Ramadan (format "YYYY-MM-DD") ou null si non définie.
 */
export async function getRamadanStartDate(): Promise<string | null> {
  const value = await AsyncStorage.getItem(RAMADAN_START_KEY);
  return value || null;
}

/**
 * Retourne le numéro de jour de Ramadan pour une date donnée (1–30) ou null si hors Ramadan
 * (Ramadan est pris comme 30 jours à partir de la date de début).
 */
export async function getRamadanDay(
  date: Date = new Date()
): Promise<number | null> {
  const startIso = await getRamadanStartDate();
  if (!startIso) return null;

  const [year, month, day] = startIso.split("-").map(Number);
  const start = new Date(year, month - 1, day);
  const diffMs = date.setHours(0, 0, 0, 0) - start.setHours(0, 0, 0, 0);
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  const dayNumber = diffDays + 1; // jour 1 = date de début
  if (dayNumber < 1 || dayNumber > 30) return null;

  return dayNumber;
}
