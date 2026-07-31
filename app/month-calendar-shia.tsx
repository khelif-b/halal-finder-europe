// app/month-calendar-shia.tsx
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
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import {
  getRamadanCity,
  getRamadanCountry,
} from "../lib/ramadanStorage";

const LOGO = require("../assets/halal_finder_logo.png");

// ========= Types & constantes API ==========

type CalendarDay = {
  date: string;
  timings: {
    Fajr?: string;
    Sunrise?: string;
    Dhuhr?: string;
    Asr?: string;
    Maghrib?: string;
    Isha?: string;
  };
};

type CalendarResponse = {
  code?: number;
  data?: Array<{
    date?: { readable?: string; gregorian?: { date?: string } };
    timings?: {
      Fajr?: string;
      Sunrise?: string;
      Dhuhr?: string;
      Asr?: string;
      Maghrib?: string;
      Isha?: string;
    };
  }>;
};

const TEHRAN_METHOD_ID = 7;

// ========= Utilitaires dates & heures ==========

function dateToYmd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDateFr(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

function addDaysLocal(date: Date, days: number): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() + days);
  return d;
}

function cleanTimeLabel(t?: string): string {
  if (!t) return "—";
  const withoutParen = t.split("(")[0].trim();
  return withoutParen || "—";
}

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

function computeLimiteMax(
  maghrib: string | undefined,
  fajrNext: string | undefined
): string {
  const maghribMins = parseTimeToMinutes(maghrib);
  const fajrNextMinsRaw = parseTimeToMinutes(fajrNext);
  if (maghribMins == null || fajrNextMinsRaw == null) return "—";

  const fajrNextMins =
    fajrNextMinsRaw <= maghribMins
      ? fajrNextMinsRaw + 24 * 60
      : fajrNextMinsRaw;

  const diff = fajrNextMins - maghribMins;
  const midMins = maghribMins + diff / 2;

  const wrapped = ((midMins % (24 * 60)) + 24 * 60) % (24 * 60);
  return minutesToTimeString(wrapped);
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
    const gregDate = d.date?.gregorian?.date || d.date?.readable || "";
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
        Sunrise: d.timings?.Sunrise,
        Dhuhr: d.timings?.Dhuhr,
        Asr: d.timings?.Asr,
        Maghrib: d.timings?.Maghrib,
        Isha: d.timings?.Isha,
      },
    };
  });
}

// ========= Types lignes tableau ==========

type ShiaMonthRow = {
  day: number;
  date: string;
  sobh: string;
  chourouk: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  limiteMax: string;
};

// ========= Composant principal ==========

export default function MonthCalendarShiaScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [city, setCity] = useState<string | null>(null);
  const [country, setCountry] = useState<string | null>(null);
  const [rows, setRows] = useState<ShiaMonthRow[]>([]);
  const [loadingParams, setLoadingParams] = useState(true);
  const [loadingTimes, setLoadingTimes] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);

  const [currentMonthDate] = useState(() => new Date());
  const calendarRef = useRef<View | null>(null);

  const goBackToAdminCalendars = () => {
    router.replace("/admin/calendars");
  };

  useEffect(() => {
    const loadParams = async () => {
      try {
        const [c, co] = await Promise.all([
          getRamadanCity(),
          getRamadanCountry(),
        ]);
        setCity(c);
        setCountry(co);
      } catch (e) {
        console.log("ERROR LOADING CITY/COUNTRY FOR MONTH CALENDAR (SHIA)", e);
        setError("Erreur lors du chargement des paramètres de ville/pays.");
      } finally {
        setLoadingParams(false);
      }
    };
    loadParams();
  }, []);

  useEffect(() => {
    const run = async () => {
      if (loadingParams) return;
      if (!city) {
        setError("Configure d’abord la ville dans le menu admin Ramadan.");
        return;
      }

      try {
        setLoadingTimes(true);

        const year = currentMonthDate.getFullYear();
        const month = currentMonthDate.getMonth() + 1;

        const data = await fetchCalendarMonth(year, month, city, country);
        if (!data.length) {
          setError("Impossible de récupérer le calendrier pour ce mois.");
          return;
        }

        const map = new Map<
          string,
          {
            Fajr?: string;
            Sunrise?: string;
            Dhuhr?: string;
            Asr?: string;
            Maghrib?: string;
            Isha?: string;
          }
        >();
        data.forEach((d) => {
          if (d.date) {
            map.set(d.date, d.timings);
          }
        });

        const firstDayDate = new Date(year, month - 1, 1);
        const lastDayDate = new Date(year, month, 0);

        const temp: ShiaMonthRow[] = [];

        const allDates: Date[] = [];
        for (
          let d = new Date(firstDayDate);
          d <= lastDayDate;
          d.setDate(d.getDate() + 1)
        ) {
          allDates.push(new Date(d.getFullYear(), d.getMonth(), d.getDate()));
        }

        for (let i = 0; i < allDates.length; i++) {
          const copy = allDates[i];
          const iso = dateToYmd(copy);
          const timings = map.get(iso);

          const sobh = cleanTimeLabel(timings?.Fajr);
          const chourouk = cleanTimeLabel(timings?.Sunrise);
          const dhuhr = cleanTimeLabel(timings?.Dhuhr);
          const asr = cleanTimeLabel(timings?.Asr);
          const maghrib = cleanTimeLabel(timings?.Maghrib);
          const isha = cleanTimeLabel(timings?.Isha);

          let limiteMax = "—";
          const nextDate = addDaysLocal(copy, 1);
          const isoNext = dateToYmd(nextDate);
          const timingsNext = map.get(isoNext);
          if (timings?.Maghrib && timingsNext?.Fajr) {
            limiteMax = computeLimiteMax(timings.Maghrib, timingsNext.Fajr);
          }

          temp.push({
            day: copy.getDate(),
            date: formatDateFr(copy),
            sobh,
            chourouk,
            dhuhr,
            asr,
            maghrib,
            isha,
            limiteMax,
          });
        }

        setRows(temp);
      } catch (e) {
        console.log("ERROR FETCHING SHIA MONTH CALENDAR", e);
        setError("Erreur lors de la récupération des horaires.");
      } finally {
        setLoadingTimes(false);
      }
    };

    run();
  }, [loadingParams, city, country, currentMonthDate]);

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
        dialogTitle: "Partager le calendrier mensuel Halal Vibe",
      });
    } catch (e) {
      console.log("Erreur partage calendrier mois :", e);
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
        <ActivityIndicator size="large" color="#4E342E" />
        <Text>Chargement du calendrier mensuel…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  if (!city) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <Text>
          Configure d’abord la ville/pays dans l’admin (écran Début de Ramadan).
        </Text>
      </View>
    );
  }

  const monthLabel = currentMonthDate.toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric",
  });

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
        <Text style={styles.headerTitle}>Calendrier mensuel</Text>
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
                Halal Vibe vous propose ce calendrier mensuel pour vous aider à
                organiser vos journées autour de la prière. Qu’Allah illumine
                vos foyers, facilite vos adorations et accepte chacune de vos
                invocations.
              </Text>
            </View>
          </View>

          <Text style={styles.mainTitle}>
            Calendrier mensuel des prières
          </Text>
          <Text style={styles.cityTitle}>
            <Text style={styles.monthYear}>
              {monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1)}
            </Text>
            {" – Ville de "}
            {city}
            {country ? ` (${country})` : ""} – Méthode : Université de Téhéran
            (Ja’farite)
          </Text>

          {loadingTimes && (
            <View style={{ alignItems: "center", marginBottom: 8 }}>
              <ActivityIndicator />
              <Text style={{ fontSize: 12, marginTop: 4 }}>
                Récupération des horaires…
              </Text>
            </View>
          )}

          {/* HEADER TABLEAU */}
          <View style={styles.headerRow}>
            <View style={styles.colDay}>
              <Text style={styles.headerText}>J</Text>
            </View>
            <View style={styles.colDate}>
              <Text style={styles.headerText}>Date</Text>
            </View>
            <View style={styles.colSmall}>
              <Text style={styles.headerText}>Sobh</Text>
            </View>
            <View style={styles.colSmall}>
              <Text style={styles.headerText}>Limite</Text>
            </View>
            <View style={styles.colSmall}>
              <Text style={styles.headerText}>Dhuhr</Text>
            </View>
            <View style={styles.colSmallTight}>
              <Text style={styles.headerText}>Asr</Text>
            </View>
            <View style={styles.colSmallMaghrib}>
              <Text style={styles.headerText} numberOfLines={1}>
                Maghreb
              </Text>
            </View>
            <View style={styles.colSmall}>
              <Text style={styles.headerText}>Isha</Text>
            </View>
            <View style={styles.colSmallLimiteMax}>
              <Text style={styles.headerText}>Limite max</Text>
            </View>
          </View>

          {/* LIGNES TABLEAU */}
          {rows.map((r) => (
            <View key={r.day} style={styles.row}>
              <View style={styles.colDay}>
                <Text style={styles.cellText}>{r.day}</Text>
              </View>
              <View style={styles.colDate}>
                <Text style={styles.cellText}>{r.date}</Text>
              </View>
              <View style={styles.colSmall}>
                <Text style={styles.cellText}>{r.sobh}</Text>
              </View>
              <View style={styles.colSmall}>
                <Text style={styles.cellText}>{r.chourouk}</Text>
              </View>
              <View style={styles.colSmall}>
                <Text style={styles.cellText}>{r.dhuhr}</Text>
              </View>
              <View style={styles.colSmallTight}>
                <Text style={styles.cellText}>{r.asr}</Text>
              </View>
              <View style={styles.colSmallMaghrib}>
                <Text style={styles.cellTextMaghrib} numberOfLines={1}>
                  {r.maghrib}
                </Text>
              </View>
              <View style={styles.colSmall}>
                <Text style={styles.cellText}>{r.isha}</Text>
              </View>
              <View style={styles.colSmallLimiteMax}>
                <Text style={styles.cellText}>{r.limiteMax}</Text>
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
              {sharing
                ? "Génération en cours…"
                : "Partager le calendrier mensuel"}
            </Text>
          </TouchableOpacity>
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
  container: { flex: 1, paddingHorizontal: 8, paddingVertical: 8 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFDE7",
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
    fontSize: 18,
    fontWeight: "bold",
    flex: 1,
  },

  card: {
    backgroundColor: "#FFFDE7",
    borderRadius: 16,
    paddingHorizontal: 8,
    paddingVertical: 10,
    marginTop: 8,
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
  monthYear: {
    fontSize: 13,
    fontWeight: "bold",
  },

  headerRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#ccc",
    paddingBottom: 2,
    marginBottom: 2,
  },
  colDay: {
    width: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  colDate: {
    flex: 1.1,
    justifyContent: "center",
    paddingHorizontal: 1,
  },
  colSmall: {
    width: 56,
    justifyContent: "center",
    paddingHorizontal: 1,
  },
  colSmallTight: {
    width: 48,
    justifyContent: "center",
    paddingHorizontal: 0,
  },
  colSmallMaghrib: {
    width: 60,
    justifyContent: "center",
    paddingHorizontal: 1,
  },
  colSmallLimiteMax: {
    width: 60,
    justifyContent: "center",
    paddingHorizontal: 1,
  },
  headerText: {
    fontSize: 11,
    fontWeight: "bold",
  },

  row: {
    flexDirection: "row",
    paddingVertical: 1,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  cellText: {
    fontSize: 10,
    lineHeight: 12,
  },
  cellTextMaghrib: {
    fontSize: 10,
    lineHeight: 12,
    marginLeft: 4,
  },

  shareRow: {
    marginTop: 12,
    marginBottom: 16,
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

  error: {
    color: "red",
    fontSize: 16,
    textAlign: "center",
    paddingHorizontal: 20,
  },
});