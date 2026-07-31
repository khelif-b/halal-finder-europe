// lib/ramadanStorage.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

const RAMADAN_KHAMENEI_KEY = "ramadan_start_khamenei";
const RAMADAN_SISTANI_KEY = "ramadan_start_sistani";
// Nouveau : clé pour le début de Ramadan sunnite (MWL)
const RAMADAN_SUNNI_MWL_KEY = "ramadan_start_sunni_mwl";

// CLEFS POUR VILLE / PAYS DU CALENDRIER RAMADAN
const RAMADAN_CITY_KEY = "ramadan_city";
const RAMADAN_COUNTRY_KEY = "ramadan_country";

// 🔽 NOUVELLE CLEF POUR LE MOIS DU CALENDRIER
const RAMADAN_MONTH_KEY = "ramadan_month";

// Date début Ramadan - Sayyid Ali Khamenei (format ISO "YYYY-MM-DD")
export async function setRamadanStartDateKhamenei(
  isoDate: string
): Promise<void> {
  await AsyncStorage.setItem(RAMADAN_KHAMENEI_KEY, isoDate);
}

export async function getRamadanStartDateKhamenei(): Promise<string | null> {
  return AsyncStorage.getItem(RAMADAN_KHAMENEI_KEY);
}

// Date début Ramadan - Ayatollah Ali al-Sistani (format ISO "YYYY-MM-DD")
export async function setRamadanStartDateSistani(
  isoDate: string
): Promise<void> {
  await AsyncStorage.setItem(RAMADAN_SISTANI_KEY, isoDate);
}

export async function getRamadanStartDateSistani(): Promise<string | null> {
  return AsyncStorage.getItem(RAMADAN_SISTANI_KEY);
}

// Date début Ramadan - Sunnite (Muslim World League, format ISO "YYYY-MM-DD")
export async function setRamadanStartDateSunniMwl(
  isoDate: string
): Promise<void> {
  await AsyncStorage.setItem(RAMADAN_SUNNI_MWL_KEY, isoDate);
}

export async function getRamadanStartDateSunniMwl(): Promise<string | null> {
  return AsyncStorage.getItem(RAMADAN_SUNNI_MWL_KEY);
}

// -------- Ville / Pays utilisés pour le calendrier Ramadan ----------

export async function setRamadanCity(city: string): Promise<void> {
  await AsyncStorage.setItem(RAMADAN_CITY_KEY, city);
}

export async function getRamadanCity(): Promise<string | null> {
  return AsyncStorage.getItem(RAMADAN_CITY_KEY);
}

export async function setRamadanCountry(country: string): Promise<void> {
  await AsyncStorage.setItem(RAMADAN_COUNTRY_KEY, country);
}

export async function getRamadanCountry(): Promise<string | null> {
  return AsyncStorage.getItem(RAMADAN_COUNTRY_KEY);
}

// -------- Nouveau : Mois utilisé pour les calendriers (mensuels, etc.) ----------

export async function setRamadanMonth(month: string): Promise<void> {
  await AsyncStorage.setItem(RAMADAN_MONTH_KEY, month);
}

export async function getRamadanMonth(): Promise<string | null> {
  return AsyncStorage.getItem(RAMADAN_MONTH_KEY);
}