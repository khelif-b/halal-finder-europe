// app/mosquees/[id].tsx
import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAds } from "../../context/AdsContext";
import { db } from "../../firebaseConfig";

interface Mosque {
  id: string;
  name: string;
  address: string;
  postcode: string;
  city: string;
  phone: string;
  website_url: string;
  men_space: boolean | null;
  women_space: boolean | null;
  ablutions_hommes: boolean | null;
  ablutions_femmes: boolean | null;
  capacity: number | null;
  surface_m2: number | null;
  cours_arabe: boolean | null;
  cours_islam: boolean | null;
  joumoua: boolean | null;
  preche_francais: boolean | null;
  mosque_url?: string;
  src_page?: string;
  is_shia?: boolean;
  live_url?: string | null;
}

interface AladhanResponse {
  code: number;
  status: string;
  data?: {
    timings: {
      Fajr: string;
      Dhuhr: string;
      Asr: string;
      Maghrib: string;
      Isha: string;
      [key: string]: string;
    };
  };
}

interface ProposedJumuahTimes {
  khutba: string;
  salat: string;
}

const yesNoFromBool = (
  val: boolean | null | undefined,
  yesLabel: string,
  noLabel: string
): string => {
  if (val === true) return yesLabel;
  if (val === false) return noLabel;
  return "-";
};

function openAddressInMaps(
  address: string,
  postcode: string,
  city: string,
  name: string,
  t: any
) {
  const destination = encodeURIComponent(`${address}, ${postcode} ${city}`);
  let url = "";
  if (Platform.OS === "ios") {
    url = `maps://?q=${destination}`;
  } else {
    url = `geo:0,0?q=${destination} (${encodeURIComponent(name)})`;
  }
  Linking.openURL(url).catch(() => {
    Alert.alert(t("mosquees.error"), t("mosquees.map_error"));
  });
}

function openWebsite(url: string, t: any) {
  if (!url) return;
  let finalUrl = url.trim();
  if (!/^https?:\/\//i.test(finalUrl)) {
    finalUrl = `https://${finalUrl}`;
  }
  Linking.openURL(finalUrl).catch(() => {
    Alert.alert(t("mosquees.error"), t("mosquees.website_error"));
  });
}

function addMinutesToTimeStr(timeStr: string, minutesToAdd: number): string {
  const [h, m] = timeStr.split(":").map((p) => parseInt(p, 10));
  if (isNaN(h) || isNaN(m)) return timeStr;
  const base = new Date();
  base.setHours(h, m, 0, 0);
  base.setMinutes(base.getMinutes() + minutesToAdd);
  const hh = base.getHours().toString().padStart(2, "0");
  const mm = base.getMinutes().toString().padStart(2, "0");
  return `${hh}:${mm}`;
}

export default function MosqueDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { setAdsEnabled } = useAds();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const [mosque, setMosque] = useState<Mosque | null>(null);
  const [loading, setLoading] = useState(true);
  const [proposedJumuah, setProposedJumuah] =
    useState<ProposedJumuahTimes | null>(null);

  const [prayerTimes, setPrayerTimes] = useState<{
    Fajr: string;
    Dhuhr: string;
    Asr: string;
    Maghrib: string;
    Isha: string;
  } | null>(null);
  const [loadingPrayerTimes, setLoadingPrayerTimes] = useState(false);
  const [errorPrayerTimes, setErrorPrayerTimes] = useState<string | null>(null);

  const yesLabel = t("mosquees.yes");
  const noLabel = t("mosquees.no");

  useEffect(() => {
    setAdsEnabled(false);
  }, [setAdsEnabled]);

  useEffect(() => {
    const fetchMosque = async () => {
      setLoading(true);
      if (!id) {
        setLoading(false);
        return;
      }
      try {
        const ref = doc(db, "mosquees", String(id));
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const d = snap.data() as any;
          setMosque({
            id: snap.id,
            name: d.name || "",
            address: d.address || "",
            postcode: d.postcode || "",
            city: d.city || "",
            phone: d.phone || "",
            website_url: d.website_url || d.websiteUrl || "",
            men_space: d.men_space ?? null,
            women_space: d.women_space ?? null,
            ablutions_hommes: d.ablutions_hommes ?? null,
            ablutions_femmes: d.ablutions_femmes ?? null,
            capacity: d.capacity ?? null,
            surface_m2: d.surface_m2 ?? null,
            cours_arabe: d.cours_arabe ?? null,
            cours_islam: d.cours_islam ?? null,
            joumoua: d.joumoua ?? null,
            preche_francais: d.preche_francais ?? null,
            mosque_url: d.mosque_url,
            src_page: d.src_page,
            is_shia: d.is_shia ?? false,
            live_url: d.live_url ?? null,
          });
        } else {
          setMosque(null);
        }
      } catch (e) {
        console.error(t("mosquees.load_error_console"), e);
        setMosque(null);
      } finally {
        setLoading(false);
      }
    };
    fetchMosque();
  }, [id, t]);

  useEffect(() => {
    const fetchPrayerTimes = async () => {
      setPrayerTimes(null);
      setErrorPrayerTimes(null);

      if (!mosque) return;

      const address = `${mosque.address}, ${mosque.postcode} ${mosque.city}, France`;
      const methodId = mosque.is_shia ? 7 : 2;

      try {
        setLoadingPrayerTimes(true);

        const url = `https://api.aladhan.com/v1/timingsByAddress?address=${encodeURIComponent(
          address
        )}&method=${methodId}`;

        const res = await fetch(url);
        const json: AladhanResponse = await res.json();

        if (json.code !== 200 || !json.data?.timings) {
          setErrorPrayerTimes(t("mosquees.prayer_times_error"));
          return;
        }

        const tms = json.data.timings;
        setPrayerTimes({
          Fajr: tms.Fajr,
          Dhuhr: tms.Dhuhr,
          Asr: tms.Asr,
          Maghrib: tms.Maghrib,
          Isha: tms.Isha,
        });
      } catch (e) {
        console.error(t("mosquees.prayer_times_error_console"), e);
        setErrorPrayerTimes(t("mosquees.prayer_times_error"));
      } finally {
        setLoadingPrayerTimes(false);
      }
    };

    fetchPrayerTimes();
  }, [mosque, t]);

  useEffect(() => {
    const fetchProposedJumuah = async () => {
      if (!mosque) {
        setProposedJumuah(null);
        return;
      }

      const city = mosque.city?.trim();
      const country = "France";

      if (!city) {
        setProposedJumuah(null);
        return;
      }

      try {
        const methodId = mosque.is_shia ? 7 : 2;
        const url = `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(
          city
        )}&country=${encodeURIComponent(country)}&method=${methodId}`;

        const res = await fetch(url);
        const json: AladhanResponse = await res.json();

        if (json.code !== 200 || !json.data?.timings) {
          setProposedJumuah(null);
          return;
        }

        const dhuhr = json.data.timings.Dhuhr;
        const asr = json.data.timings.Asr;

        if (!dhuhr || !asr) {
          setProposedJumuah(null);
          return;
        }

        const proposedKhutba = addMinutesToTimeStr(dhuhr, 15);
        const proposedSalat = addMinutesToTimeStr(proposedKhutba, 20);

        setProposedJumuah({
          khutba: proposedKhutba,
          salat: proposedSalat,
        });
      } catch (e) {
        console.error(t("mosquees.jumuah_calc_error_console"), e);
        setProposedJumuah(null);
      }
    };

    fetchProposedJumuah();
  }, [mosque, t]);

  const openDialer = (phone: string) => {
    if (!phone) return;
    const url =
      Platform.OS === "android" ? `tel:${phone}` : `telprompt:${phone}`;
    Linking.openURL(url).catch(() => {});
  };

  const openLive = () => {
    if (!mosque?.live_url) return;
    let url = mosque.live_url.trim();
    if (!/^https?:\/\//i.test(url)) {
      url = "https://" + url;
    }
    Linking.openURL(url).catch(() => {
      Alert.alert(t("mosquees.error"), t("mosquees.website_error"));
    });
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#FFD700" />
        <Text>{t("mosquees.loading")}</Text>
      </View>
    );
  }

  if (!mosque) {
    return (
      <View style={styles.container}>
        <Text>{t("mosquees.not_found")}</Text>
      </View>
    );
  }

  const capacityText =
    mosque.capacity !== null && mosque.capacity !== undefined
      ? String(mosque.capacity)
      : "-";
  const surfaceText =
    mosque.surface_m2 !== null && mosque.surface_m2 !== undefined
      ? `${mosque.surface_m2} m²`
      : "-";
  const phoneText = mosque.phone || "-";
  const websiteText = mosque.website_url || "-";

  const fullAddress = `${mosque.address}, ${mosque.postcode} ${mosque.city}`;

  const prayerTitleText = mosque.is_shia
    ? t("mosquees.prayer_times_title_shia")
    : t("mosquees.prayer_times_title");

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: (insets.bottom || 16) + 16 },
          isTablet && {
            maxWidth: 720,
            alignSelf: "center",
            width: "100%",
          },
        ]}
      >
        <View style={styles.content}>
          <Text style={styles.nom}>{mosque.name}</Text>

          <Text style={styles.adresse}>{fullAddress}</Text>

          <View style={styles.prayerBlock}>
            <Text style={styles.prayerTitle}>{prayerTitleText}</Text>
            {loadingPrayerTimes ? (
              <ActivityIndicator color="#FFD700" />
            ) : errorPrayerTimes ? (
              <Text style={styles.prayerError}>{errorPrayerTimes}</Text>
            ) : prayerTimes ? (
              <>
                <Text style={styles.prayerLine}>
                  {t("prayer.fajr")} : {prayerTimes.Fajr}
                </Text>
                <Text style={styles.prayerLine}>
                  {t("prayer.dhuhr")} : {prayerTimes.Dhuhr}
                </Text>
                <Text style={styles.prayerLine}>
                  {t("prayer.asr")} : {prayerTimes.Asr}
                </Text>
                <Text style={styles.prayerLine}>
                  {t("prayer.maghrib")} : {prayerTimes.Maghrib}
                </Text>
                <Text style={styles.prayerLine}>
                  {t("prayer.isha")} : {prayerTimes.Isha}
                </Text>
              </>
            ) : (
              <Text style={styles.prayerError}>
                {t("mosquees.prayer_times_no_data")}
              </Text>
            )}
          </View>

          <View style={styles.rowInfoTop}>
            <Text style={styles.infoRowItemTop}>
              {t("mosquees.phone_label")} : {phoneText}
            </Text>
            <Text style={styles.infoRowItemTop}>
              {t("mosquees.website_label")} :{" "}
              {mosque.website_url ? (
                <Text
                  style={styles.website}
                  onPress={() => openWebsite(mosque.website_url, t)}
                >
                  {websiteText}
                </Text>
              ) : (
                websiteText
              )}
            </Text>
          </View>

          <View style={styles.rowInfo}>
            <Text style={styles.infoRowItem}>
              {t("mosquees.capacity_label")} : {capacityText}
            </Text>
            <Text style={styles.infoRowItem}>
              {t("mosquees.surface_label")} : {surfaceText}
            </Text>
          </View>

          <Text style={styles.sectionTitle}>
            {t("mosquees.prayer_rooms_title")}
          </Text>
          <Text style={styles.info}>
            {t("mosquees.men_prayer_room")} :{" "}
            {yesNoFromBool(mosque.men_space, yesLabel, noLabel)}
          </Text>
          <Text style={styles.info}>
            {t("mosquees.women_prayer_room")} :{" "}
            {yesNoFromBool(mosque.women_space, yesLabel, noLabel)}
          </Text>

          <Text style={styles.sectionTitle}>
            {t("mosquees.ablutions_title")}
          </Text>
          <Text style={styles.info}>
            {t("mosquees.men_ablutions")} :{" "}
            {yesNoFromBool(mosque.ablutions_hommes, yesLabel, noLabel)}
          </Text>
          <Text style={styles.info}>
            {t("mosquees.women_ablutions")} :{" "}
            {yesNoFromBool(mosque.ablutions_femmes, yesLabel, noLabel)}
          </Text>

                    <Text style={styles.sectionTitle}>
            {t("mosquees.activities_title")}
          </Text>
          <View style={styles.rowInfo}>
            <Text style={styles.infoRowItem}>
              {t("mosquees.arabic_courses")} :{" "}
              {yesNoFromBool(mosque.cours_arabe, yesLabel, noLabel)}
            </Text>
            <Text style={styles.infoRowItem}>
              {t("mosquees.islam_courses")} :{" "}
              {yesNoFromBool(mosque.cours_islam, yesLabel, noLabel)}
            </Text>
          </View>
          <View style={styles.rowInfo}>
            <Text style={styles.infoRowItem}>
              {t("mosquees.jumuah")} :{" "}
              {yesNoFromBool(mosque.joumoua, yesLabel, noLabel)}
            </Text>
            <Text style={styles.infoRowItem}>
              {t("mosquees.french_sermon")} :{" "}
              {yesNoFromBool(mosque.preche_francais, yesLabel, noLabel)}
            </Text>
          </View>

          <View style={styles.duaBtnRow}>
            <TouchableOpacity
              style={[
                styles.duaBtn,
                !mosque.live_url && { opacity: 0.6 },
              ]}
              onPress={openLive}
              disabled={!mosque.live_url}
            >
              <Text style={styles.duaBtnText}>
                {t("mosquees.janazas_in_mosque_live") ||
                  "Les lives de la mosquée"}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.duaBtnRow}>
            <TouchableOpacity
              style={styles.duaBtn}
              onPress={() =>
                router.push({
                  pathname: "/mosquees/janazas-mosquee",
                  params: { mosqueId: mosque.id, mosqueName: mosque.name },
                })
              }
            >
              <Text style={styles.duaBtnText}>
                {t("mosquees.janazas_in_mosque")}
              </Text>
            </TouchableOpacity>
          </View>

          {proposedJumuah && (
            <View style={styles.jumuahBloc}>
              <Text style={styles.sectionTitle}>
                {t("mosquees.jumuah_proposal_title")}
              </Text>
              <Text style={styles.info}>
                {t("mosquees.khutba_label")} : {proposedJumuah.khutba}
              </Text>
              <Text style={styles.info}>
                {t("mosquees.salat_label")} : {proposedJumuah.salat}
              </Text>
              <Text style={styles.jumuahWarning}>
                {t("mosquees.jumuah_warning")}
              </Text>
            </View>
          )}

          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => openDialer(mosque.phone)}
            >
              <Text style={styles.actionBtnIcon}>📞</Text>
              <Text style={styles.actionBtnText}>
                {t("restaurants.call")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() =>
                openAddressInMaps(
                  mosque.address,
                  mosque.postcode,
                  mosque.city,
                  mosque.name,
                  t
                )
              }
            >
              <Text style={styles.actionBtnIcon}>🗺️</Text>
              <Text style={styles.actionBtnText}>
                {t("restaurants.directions")}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.bottomButtonsRow}>
            <TouchableOpacity
              style={styles.bottomActionBox}
              onPress={() =>
                router.push(`/mosquees/suggestion?mosqueeId=${mosque.id}`)
              }
              activeOpacity={0.8}
            >
              <Text style={styles.bottomActionText}>
                {t("mosquees.suggest_edit")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.bottomActionBox}
              onPress={() => router.back()}
              activeOpacity={0.8}
            >
              <Text style={styles.bottomActionText}>
                {t("restaurants.back")}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.modifHelperText}>
            {t("mosquees.modif_helper")}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
    paddingHorizontal: 11,
    paddingTop: 25,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  content: {
    alignItems: "center",
  },
  nom: {
    fontSize: 27,
    fontWeight: "bold",
    color: "#388e3c",
    marginBottom: 10,
    marginTop: 8,
    textAlign: "center",
  },
  adresse: {
    fontSize: 16,
    color: "#29404e",
    marginBottom: 6,
    textAlign: "center",
    fontWeight: "600",
  },
  prayerBlock: {
    marginTop: 8,
    marginBottom: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "#2d3352",
    borderRadius: 10,
    width: "100%",
  },
  prayerTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 4,
    textAlign: "center",
  },
  prayerLine: {
    fontSize: 14,
    color: "#FFD700",
    textAlign: "center",
    marginVertical: 2,
  },
  prayerError: {
    fontSize: 12,
    color: "#FFD700",
    textAlign: "center",
  },
  info: {
    fontSize: 13,
    color: "#29404e",
    marginTop: 4,
    textAlign: "left",
  },
  website: {
    textDecorationLine: "underline",
    color: "#1e88e5",
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#3E2723",
    marginTop: 10,
    marginBottom: 3,
    textAlign: "center",
  },
  rowInfoTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    paddingHorizontal: 16,
    marginTop: 2,
    marginBottom: 4,
  },
  infoRowItemTop: {
    flex: 1,
    fontSize: 13,
    color: "#29404e",
    textAlign: "left",
  },
  rowInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    paddingHorizontal: 16,
    marginTop: 4,
  },
  infoRowItem: {
    flex: 1,
    fontSize: 13,
    color: "#29404e",
    textAlign: "left",
  },
  duaBtnRow: {
    marginTop: 10,
    alignItems: "center",
  },
  duaBtn: {
    backgroundColor: "#23293b",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  duaBtnText: {
    color: "#FFD700",
    fontWeight: "700",
    fontSize: 14,
  },
  jumuahBloc: {
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#fff3cd",
    borderRadius: 10,
    width: "100%",
  },
  jumuahWarning: {
    marginTop: 6,
    fontSize: 11,
    color: "#7c4a03",
    textAlign: "center",
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 14,
    width: "100%",
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#23293b",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  actionBtnIcon: {
    marginRight: 6,
    fontSize: 16,
  },
  actionBtnText: {
    color: "#FFD700",
    fontWeight: "700",
    fontSize: 14,
  },
  bottomButtonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
    width: "100%",
    paddingHorizontal: 8,
  },
  bottomActionBox: {
    flex: 1,
    marginHorizontal: 6,
    paddingVertical: 10,
    borderRadius: 18,
    backgroundColor: "#23293b",
    alignItems: "center",
    justifyContent: "center",
  },
  bottomActionText: {
    color: "#FFD700",
    fontWeight: "700",
    fontSize: 14,
    textAlign: "center",
  },
  modifHelperText: {
    marginTop: 8,
    fontSize: 12,
    color: "#555",
    textAlign: "center",
    paddingHorizontal: 12,
  },
});