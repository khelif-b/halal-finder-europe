// app/ramadan-calendar.tsx
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  Button,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import {
  getRamadanStartDateKhamenei,
  getRamadanStartDateSistani,
  getRamadanCity,
  getRamadanCountry,
} from "../lib/ramadanStorage";

const LOGO = require("../assets/halal_finder_logo.png");

// parse "YYYY-MM-DD" en Date locale (sans fuseau UTC)
function parseYmdToLocalDate(ymd: string): Date | null {
  const m = ymd.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const [, yearStr, monthStr, dayStr] = m;
  const year = Number(yearStr);
  const month = Number(monthStr) - 1;
  const day = Number(dayStr);
  return new Date(year, month, day);
}

// ajoute n jours à une date (en local)
function addDaysLocal(date: Date, days: number): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() + days);
  return d;
}

function formatDateFr(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

// approx : année hijri ≈ (grégorien − 622) × 33 / 32
function approximateHijriYear(gregYear: number): number {
  return Math.round(((gregYear - 622) * 33) / 32);
}

// enlève " (CET)" etc.
function cleanTimeLabel(t?: string): string {
  if (!t) return "—";
  const withoutParen = t.split("(")[0].trim();
  return withoutParen || "—";
}

// conversion "HH:MM (CET)" -> minutes
function parseTimeToMinutes(t?: string): number | null {
  if (!t) return null;
  const clean = t.split(" ")[0];
  const [hh, mm] = clean.split(":");
  const h = Number(hh);
  const m = Number(mm);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

function minutesToTimeString(mins: number): string {
  if (!Number.isFinite(mins)) return "—";
  let m = Math.round(mins);
  while (m < 0) m += 24 * 60;
  m = m % (24 * 60);
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

type Row = {
  ramadanDay: number;
  dateK: string | null;
  dateS: string | null;
  sobh: string; // Fajr
  maghrib: string;
  limiteMax: string; // minuit juridique
};

type CalendarDay = {
  date: string;
  timings: {
    Fajr?: string;
    Maghrib?: string;
    Isha?: string;
    Sunset?: string;
  };
};

type CalendarResponse = {
  code?: number;
  data?: Array<{
    date?: { readable?: string; gregorian?: { date?: string } };
    timings?: { Fajr?: string; Maghrib?: string; Isha?: string; Sunset?: string };
  }>;
};

const TEHRAN_METHOD_ID = 7; // Ja'farite / Université de Téhéran

function dateToYmd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

async function fetchCalendarMonth(
  year: number,
  month: number,
  city: string,
  country?: string | null
): Promise<CalendarDay[]> {
  const cityParam = encodeURIComponent(city);
  const countryParam = country ? encodeURIComponent(country) : "";
  const url =
    countryParam.length > 0
      ? `https://api.aladhan.com/v1/calendarByCity/${year}/${month}?city=${cityParam}&country=${countryParam}&method=${TEHRAN_METHOD_ID}`
      : `https://api.aladhan.com/v1/calendarByCity/${year}/${month}?city=${cityParam}&method=${TEHRAN_METHOD_ID}`;

  const resp = await fetch(url);
  const json = (await resp.json()) as CalendarResponse;

  if (json.code !== 200 || !json.data) {
    return [];
  }

  return json.data.map((d) => {
    const gregDate =
      d.date?.gregorian?.date || d.date?.readable || "";
    let iso = "";

    if (gregDate.includes("-")) {
      const parts = gregDate.split("-");
      if (parts[0].length === 2) {
        const [dd, mm, yyyy] = parts;
        iso = `${yyyy}-${mm}-${dd}`;
      } else {
        const [yyyy, mm, dd] = parts;
        iso = `${yyyy}-${mm}-${dd}`;
      }
    }

    return {
      date: iso,
      timings: {
        Fajr: d.timings?.Fajr,
        Maghrib: d.timings?.Maghrib,
        Isha: d.timings?.Isha,
        Sunset: d.timings?.Sunset,
      },
    };
  });
}

export default function RamadanCalendarScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [loadingParams, setLoadingParams] = useState(true);
  const [loadingTimes, setLoadingTimes] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [startKhamenei, setStartKhamenei] = useState<Date | null>(null);
  const [startSistani, setStartSistani] = useState<Date | null>(null);
  const [city, setCity] = useState<string | null>(null);
  const [country, setCountry] = useState<string | null>(null);

  const [rows, setRows] = useState<Row[]>([]);

  const calendarRef = useRef<View | null>(null);
  const [sharing, setSharing] = useState(false);

  const goBackToAdminCalendars = () => {
    router.replace("/admin/calendars");
  };

  useEffect(() => {
    const load = async () => {
      try {
        const [isoK, isoS, storedCity, storedCountry] = await Promise.all([
          getRamadanStartDateKhamenei(),
          getRamadanStartDateSistani(),
          getRamadanCity(),
          getRamadanCountry(),
        ]);

        setStartKhamenei(isoK ? parseYmdToLocalDate(isoK) : null);
        setStartSistani(isoS ? parseYmdToLocalDate(isoS) : null);
        setCity(storedCity);
        setCountry(storedCountry);
      } catch (e) {
        console.log("ERROR LOADING RAMADAN CALENDAR PARAMS", e);
        setError("Erreur lors du chargement des paramètres de Ramadan.");
      } finally {
        setLoadingParams(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    const fetchTimes = async () => {
      if (loadingParams) return;
      if (!startKhamenei && !startSistani) {
        setError(
          "Configure d’abord les dates de début de Ramadan dans le menu admin."
        );
        return;
      }
      if (!city) {
        setError("Configure d’abord la ville dans le menu admin Ramadan.");
        return;
      }

      const base = startKhamenei ?? startSistani!;
      const rowsTemp: Row[] = [];

      try {
        setLoadingTimes(true);

        const firstDate = base;
        const lastDate = addDaysLocal(base, 29);

        const months: Array<{ year: number; month: number }> = [];
        let cursor = new Date(firstDate.getFullYear(), firstDate.getMonth(), 1);
        while (
          cursor.getFullYear() < lastDate.getFullYear() ||
          (cursor.getFullYear() === lastDate.getFullYear() &&
            cursor.getMonth() <= lastDate.getMonth())
        ) {
          months.push({
            year: cursor.getFullYear(),
            month: cursor.getMonth() + 1,
          });
          cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1);
        }

        const calendars: CalendarDay[] = [];
        for (const m of months) {
          const monthDays = await fetchCalendarMonth(
            m.year,
            m.month,
            city,
            country || undefined
          );
          calendars.push(...monthDays);
        }

        const map = new Map<
          string,
          { Fajr?: string; Maghrib?: string; Isha?: string; Sunset?: string }
        >();
        calendars.forEach((d) => {
          if (d.date) {
            map.set(d.date, d.timings);
          }
        });

        for (let i = 0; i < 30; i++) {
          const ramadanDay = i + 1;

          let dateK: string | null = null;
          let dateS: string | null = null;

          if (startKhamenei) {
            const d = addDaysLocal(startKhamenei, i);
            dateK = formatDateFr(d);
          }
          if (startSistani) {
            const d = addDaysLocal(startSistani, i);
            dateS = formatDateFr(d);
          }

          const currentDate = addDaysLocal(base, i);
          const iso = dateToYmd(currentDate);

          const t = map.get(iso);
          const sobh = cleanTimeLabel(t?.Fajr);
          const maghrib = cleanTimeLabel(t?.Maghrib);

          const nextDate = addDaysLocal(base, i + 1);
          const isoNext = dateToYmd(nextDate);
          const tNext = map.get(isoNext);

          const fajrNextMinsRaw = parseTimeToMinutes(tNext?.Fajr);
          const maghribMins = parseTimeToMinutes(t?.Maghrib);

          let limiteMax = "—";
          if (fajrNextMinsRaw != null && maghribMins != null) {
            const fajrNextMins =
              fajrNextMinsRaw <= maghribMins
                ? fajrNextMinsRaw + 24 * 60
                : fajrNextMinsRaw;

            const diff = fajrNextMins - maghribMins;
            const midMins = maghribMins + diff / 2;

            const midWrapped =
              ((midMins % (24 * 60)) + 24 * 60) % (24 * 60);
            limiteMax = minutesToTimeString(midWrapped);
          }

          rowsTemp.push({
            ramadanDay,
            dateK,
            dateS,
            sobh,
            maghrib,
            limiteMax,
          });
        }

        setRows(rowsTemp);
      } catch (e) {
        console.log("ERROR FETCHING RAMADAN TIMES", e);
        setError(
          "Erreur lors de la récupération des horaires pour le calendrier."
        );
      } finally {
        setLoadingTimes(false);
      }
    };

    fetchTimes();
  }, [loadingParams, startKhamenei, startSistani, city, country]);

  const handleShareImage = async () => {
    try {
      if (!calendarRef.current) {
        Alert.alert(
          "Erreur",
          "Impossible de capturer le calendrier pour le moment."
        );
        return;
      }
      setSharing(true);
      const uri = await captureRef(calendarRef, {
        format: "png",
        quality: 1,
      });

      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert(
          "Partage indisponible",
          "Le partage d'image n'est pas disponible sur cet appareil."
        );
        return;
      }

      await Sharing.shareAsync(uri, {
        dialogTitle: "Partager le calendrier de Ramadan Halal Vibe",
      });
    } catch (e) {
      console.log("Erreur partage calendrier:", e);
      Alert.alert(
        "Erreur",
        "Impossible de partager l'image du calendrier pour le moment."
      );
    } finally {
      setSharing(false);
    }
  };

  if (loadingParams) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <ActivityIndicator />
        <Text>Chargement du calendrier de Ramadan…</Text>
        <View style={styles.centerBackButton}>
          <Button title="Retour" onPress={goBackToAdminCalendars} />
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <Text style={styles.error}>{error}</Text>
        <View style={styles.centerBackButton}>
          <Button title="Retour" onPress={goBackToAdminCalendars} />
        </View>
      </View>
    );
  }

  if ((!startKhamenei && !startSistani) || !city) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <Text>
          Configure d’abord les dates de début de Ramadan et la ville/pays dans
          le menu admin.
        </Text>
        <View style={styles.centerBackButton}>
          <Button title="Retour" onPress={goBackToAdminCalendars} />
        </View>
      </View>
    );
  }

  const baseDate = startKhamenei ?? startSistani!;
  const gregYear = baseDate.getFullYear();
  const hijriYear = approximateHijriYear(gregYear);

  return (
    <View
      style={[
        styles.root,
        { paddingTop: insets.top, paddingBottom: insets.bottom || 8 },
      ]}
    >
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerBackBtn}
          onPress={goBackToAdminCalendars}
        >
          <Text style={styles.headerBackText}>Retour</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          Calendrier du Ramadan (Chiite – Téhéran)
        </Text>
      </View>

      <ScrollView style={styles.container}>
        <View ref={calendarRef} collapsable={false} style={styles.card}>
          <View style={styles.topRow}>
            <View style={styles.logoWrapper}>
              <Image source={LOGO} style={styles.logo} />
            </View>
            <View style={styles.introWrapper}>
              <Text style={styles.introTitle}>Halal Vibe</Text>
              <Text style={styles.introText}>
                Halal Vibe vous propose ce calendrier chiite (Université de
                Téhéran) pour vous accompagner durant votre Ramadan. Qu’Allah
                accepte vos jeûnes, prières et dou‘as.
              </Text>
            </View>
          </View>

          <Text style={styles.mainTitle}>
            Calendrier du Ramadan {gregYear} ({hijriYear} AH)
          </Text>
          <Text style={styles.cityTitle}>
            Ville de {city}
            {country ? ` (${country})` : ""} – Méthode : Université de Téhéran
          </Text>

          {loadingTimes && (
            <View style={{ alignItems: "center", marginBottom: 8 }}>
              <ActivityIndicator />
              <Text style={{ fontSize: 12, marginTop: 4 }}>
                Récupération des horaires pour {city}…
              </Text>
            </View>
          )}

          <View style={styles.headerRow}>
            <View style={styles.headerCellDay}>
              <Text style={styles.headerTextDay}>J</Text>
            </View>
            <View style={styles.headerCellDate}>
              <Text style={styles.headerText}>Date (Khamenei)</Text>
            </View>
            <View style={styles.headerCellDate}>
              <Text style={styles.headerText}>Date (Sistani)</Text>
            </View>
            <View style={styles.headerCellSmall}>
              <Text style={styles.headerText}>Sobh</Text>
              <Text style={styles.subHeaderSmall}>{city}</Text>
            </View>
            <View style={styles.headerCellSmall}>
              <Text style={styles.headerText}>Maghrib</Text>
              <Text style={styles.subHeaderSmall}>{city}</Text>
            </View>
            <View style={styles.headerCellSmall}>
              <Text style={styles.headerText}>Minuit jur.</Text>
            </View>
          </View>

          {rows.map((row) => (
            <View key={row.ramadanDay} style={styles.row}>
              <View style={styles.dayCell}>
                <Text style={styles.dayText}>{row.ramadanDay}</Text>
              </View>
              <View style={styles.cellDate}>
                <Text style={styles.cellText}>{row.dateK ?? "—"}</Text>
              </View>
              <View style={styles.cellDate}>
                <Text style={styles.cellText}>{row.dateS ?? "—"}</Text>
              </View>
              <View style={styles.cellSmall}>
                <Text style={styles.cellText}>{row.sobh}</Text>
              </View>
              <View style={styles.cellSmall}>
                <Text style={styles.cellText}>{row.maghrib}</Text>
              </View>
              <View style={styles.cellSmall}>
                <Text style={styles.cellText}>{row.limiteMax}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.shareRow}>
          <TouchableOpacity
            style={styles.shareButton}
            onPress={handleShareImage}
            disabled={sharing}
          >
            <Text style={styles.shareButtonText}>
              {sharing ? "Génération en cours…" : "Partager le calendrier"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomBack}>
          <Button title="Retour" onPress={goBackToAdminCalendars} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#000",
  },
  container: { flex: 1, paddingHorizontal: 12, paddingVertical: 8 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFDE7",
  },
  centerBackButton: {
    marginTop: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingBottom: 8,
    backgroundColor: "#4E342E",
  },
  headerBackBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    backgroundColor: "#FFD700",
    borderRadius: 18,
    marginRight: 8,
  },
  headerBackText: {
    fontWeight: "bold",
    fontSize: 14,
    color: "#181c24",
  },
  headerTitle: {
    color: "#FFFDE7",
    fontSize: 16,
    fontWeight: "bold",
    flex: 1,
  },
  card: {
    backgroundColor: "#FFFDE7",
    borderRadius: 16,
    padding: 12,
    marginTop: 12,
  },
  topRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  logoWrapper: {
    paddingRight: 8,
    justifyContent: "flex-start",
  },
  logo: {
    width: 52,
    height: 52,
    resizeMode: "contain",
  },
  introWrapper: {
    flex: 1,
  },
  introTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#4E342E",
    marginBottom: 3,
  },
  introText: {
    fontSize: 11,
    color: "#333",
  },
  mainTitle: {
    fontSize: 17,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 4,
  },
  cityTitle: {
    fontSize: 11,
    textAlign: "center",
    marginTop: 2,
    marginBottom: 8,
    color: "#555",
  },
  headerRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#ccc",
    paddingBottom: 4,
    marginBottom: 4,
  },
  headerCellDay: {
    width: 26,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 4,
  },
  headerCellDate: {
    flex: 1.2,
    paddingHorizontal: 3,
  },
  headerCellSmall: {
    width: 74,
    paddingHorizontal: 2,
  },
  headerTextDay: {
    fontSize: 11,
    fontWeight: "bold",
  },
  headerText: {
    fontSize: 11,
    fontWeight: "bold",
  },
  subHeaderSmall: {
    fontSize: 8,
    color: "#555",
  },
  row: {
    flexDirection: "row",
    paddingVertical: 3,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  dayCell: {
    width: 26,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 4,
  },
  dayText: { fontSize: 11, fontWeight: "bold" },
  cellDate: {
    flex: 1.2,
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  cellSmall: {
    width: 74,
    justifyContent: "center",
    paddingHorizontal: 2,
  },
  cellText: { fontSize: 10 },
  shareRow: {
    marginTop: 12,
    marginBottom: 8,
    alignItems: "center",
  },
  shareButton: {
    backgroundColor: "#4E342E",
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 22,
  },
  shareButtonText: {
    color: "#FFFDE7",
    fontWeight: "600",
    fontSize: 14,
  },
  bottomBack: {
    marginTop: 8,
    marginBottom: 16,
  },
  error: {
    color: "red",
    fontSize: 16,
    textAlign: "center",
    paddingHorizontal: 20,
  },
});