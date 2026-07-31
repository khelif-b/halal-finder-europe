// app/ramadan-dua-of-day.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import {
  getRamadanStartDateKhamenei,
  getRamadanStartDateSistani,
} from "../lib/ramadanStorage";
import { getRamadanDayForDate } from "../lib/ramadanDay";
import { getRamadanDuaForDay, RamadanDua } from "../lib/ramadanDuas";

export default function RamadanDuaOfDayScreen() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [startKhamenei, setStartKhamenei] = useState<string | null>(null);
  const [startSistani, setStartSistani] = useState<string | null>(null);

  const [dayKhamenei, setDayKhamenei] = useState<number | null>(null);
  const [daySistani, setDaySistani] = useState<number | null>(null);

  const [duaKhamenei, setDuaKhamenei] = useState<RamadanDua | null>(null);
  const [duaSistani, setDuaSistani] = useState<RamadanDua | null>(null);

  useEffect(() => {
    const load = async () => {
      const isoKhamenei = await getRamadanStartDateKhamenei();
      const isoSistani = await getRamadanStartDateSistani();

      setStartKhamenei(isoKhamenei);
      setStartSistani(isoSistani);

      // Si aucune date Khamenei → on renvoie l’utilisateur vers l’admin
      if (!isoKhamenei) {
        setLoading(false);
        return;
      }

      const today = new Date();

      // jour pour Khamenei
      const dayK = getRamadanDayForDate(isoKhamenei, today);
      setDayKhamenei(dayK);

      if (dayK !== null && dayK >= 1 && dayK <= 30) {
        setDuaKhamenei(getRamadanDuaForDay(dayK) ?? null);
      } else {
        setDuaKhamenei(null);
      }

      // jour pour Sistani (s'il y a une date de début)
      if (isoSistani) {
        const dayS = getRamadanDayForDate(isoSistani, today);
        setDaySistani(dayS);

        if (dayS !== null && dayS >= 1 && dayS <= 30) {
          setDuaSistani(getRamadanDuaForDay(dayS) ?? null);
        } else {
          setDuaSistani(null);
        }
      } else {
        setDaySistani(null);
        setDuaSistani(null);
      }

      setLoading(false);
    };

    load();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  if (!startKhamenei) {
    return (
      <View style={styles.center}>
        <Text style={styles.info}>
          La date de début de Ramadan (suivant Sayyid Ali Khamenei) n&apos;est
          pas encore configurée dans l&apos;admin.
        </Text>
        <Text
          style={styles.link}
          onPress={() => router.push("/admin/ramadan-start")}
        >
          Aller définir les dates de début
        </Text>
      </View>
    );
  }

  if (dayKhamenei === null || duaKhamenei == null) {
    return (
      <View style={styles.center}>
        <Text style={styles.info}>
          Nous ne sommes pas actuellement dans la période des 30 jours de
          Ramadan (suivant Sayyid Ali Khamenei) basée sur la date configurée.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      {/* Bloc Khamenei */}
      <Text style={styles.title}>
        Dua du Ramadan - Jour {dayKhamenei}
        {"\n"}
        <Text style={styles.subtitleInline}>Suivant Sayyid Ali Khamenei</Text>
      </Text>

      <Text style={styles.arabic}>{duaKhamenei.text.ar}</Text>

      <Text style={styles.subtitle}>Traduction française</Text>
      <Text style={styles.text}>{duaKhamenei.text.fr}</Text>

      {duaKhamenei.transliteration?.fr ? (
        <>
          <Text style={styles.subtitle}>Translittération</Text>
          <Text style={styles.text}>{duaKhamenei.transliteration.fr}</Text>
        </>
      ) : null}

      {duaKhamenei.reference ? (
        <Text style={styles.reference}>{duaKhamenei.reference}</Text>
      ) : null}

      {/* Séparateur */}
      <View style={styles.separator} />

      {/* Bloc Sistani */}
      {startSistani ? (
        <>
          {daySistani !== null && duaSistani ? (
            <>
              <Text style={styles.title}>
                Dua du Ramadan - Jour {daySistani}
                {"\n"}
                <Text style={styles.subtitleInline}>
                  Suivant Ayatollah Ali al‑Sistani
                </Text>
              </Text>

              <Text style={styles.arabic}>{duaSistani.text.ar}</Text>

              <Text style={styles.subtitle}>Traduction française</Text>
              <Text style={styles.text}>{duaSistani.text.fr}</Text>

              {duaSistani.transliteration?.fr ? (
                <>
                  <Text style={styles.subtitle}>Translittération</Text>
                  <Text style={styles.text}>{duaSistani.transliteration.fr}</Text>
                </>
              ) : null}

              {duaSistani.reference ? (
                <Text style={styles.reference}>{duaSistani.reference}</Text>
              ) : null}
            </>
          ) : (
            <Text style={styles.info}>
              Nous ne sommes pas actuellement dans la période des 30 jours de
              Ramadan suivant Ayatollah Ali al‑Sistani (ou aucune dou&apos;a
              définie pour ce jour).
            </Text>
          )}
        </>
      ) : (
        <Text style={styles.info}>
          Date du 1er Ramadan suivant Ayatollah Ali al‑Sistani non encore
          définie.
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#FFFDE7",
  },
  info: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 8,
  },
  link: {
    fontSize: 16,
    color: "#1565C0",
    textDecorationLine: "underline",
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 16,
    backgroundColor: "#FFFDE7",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
    color: "#4E342E",
  },
  subtitleInline: {
    fontSize: 14,
    fontWeight: "400",
    color: "#6D4C41",
  },
  arabic: {
    fontSize: 22,
    textAlign: "right",
    lineHeight: 32,
    marginVertical: 16,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 8,
    marginBottom: 4,
  },
  text: {
    fontSize: 16,
    lineHeight: 22,
  },
  reference: {
    fontSize: 14,
    marginTop: 16,
    fontStyle: "italic",
    textAlign: "center",
  },
  separator: {
    height: 1,
    backgroundColor: "#CCC",
    marginVertical: 24,
  },
});
