// app/duas/menu.tsx
import { getTodayHijriDate, HijriDateLike } from "@utils/getTodayHijri";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAds } from "../../context/AdsContext";
import { getTodayShiaEventForPostIt } from "../../data/getTodayShiaEvent";

type School = "sunni" | "shia" | "general";

export default function DuasMenuScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { school } = useLocalSearchParams<{ school?: School }>();
  const insets = useSafeAreaInsets();
  const { setAdsEnabled } = useAds();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;
  const isRTL = i18n.language === "ar";

  const currentSchool: School = (school as School) ?? "general";

  const [hijriToday, setHijriToday] = useState<HijriDateLike | null>(null);

  useEffect(() => {
    // pas de pubs sur ce menu duas
    setAdsEnabled(false);
  }, [setAdsEnabled]);

  useEffect(() => {
    (async () => {
      const h = await getTodayHijriDate();
      setHijriToday(h);
    })();
  }, []);

  const goBack = () => router.back();

  const schoolLabel = () => {
    if (currentSchool === "sunni") return t("duas_menu.school_sunni");
    if (currentSchool === "shia") return t("duas_menu.school_shia");
    return t("duas_menu.school_general");
  };

  const goToIndex = (context: string) => {
    router.push({
      pathname: "/duas",
      params: { context, school: currentSchool },
    });
  };

  const todayShiaEvent =
    currentSchool === "shia" && hijriToday
      ? getTodayShiaEventForPostIt(hijriToday)
      : undefined;

  return (
    <View style={styles.page}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.container,
          {
            paddingBottom: (insets.bottom || 16) + 24,
          },
          isTablet && { maxWidth: 700, alignSelf: "center", width: "100%" },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Titre principal */}
        <Text style={[styles.title, { textAlign: isRTL ? "right" : "center" }]}>
          {t("duas_menu.title")}
        </Text>

        {/* Sous-titre : école sélectionnée */}
        <Text
          style={[
            styles.subtitle,
            { textAlign: isRTL ? "right" : "center" },
          ]}
        >
          {t("duas_menu.school_selected")} {schoolLabel()}
        </Text>

        {/* Bouton retour en haut */}
        <TouchableOpacity style={styles.backBtn} onPress={goBack}>
          <Text style={styles.backText}>{t("common.back")}</Text>
        </TouchableOpacity>

        {/* Post-it événement du jour (mode shia uniquement) */}
        {currentSchool === "shia" && todayShiaEvent && (
          <View style={styles.postIt}>
            <Text
              style={[
                styles.postItTitle,
                { textAlign: isRTL ? "right" : "left" },
              ]}
            >
              {t("duas_menu.postit_title")}
            </Text>
            <Text
              style={[
                styles.postItText,
                { textAlign: isRTL ? "right" : "left" },
              ]}
            >
              {todayShiaEvent.title_fr}
            </Text>
          </View>
        )}

        {/* ==================== MODE SHIA ==================== */}
        {currentSchool === "shia" && (
          <>
            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => router.push("/duas/shia-quotidiennes")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("duas_menu.daily")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => router.push("/duas/ramadan-shia")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("duas_menu.ramadan")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => router.push("/duas/shia-grandes-duas")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("duas_menu.great_duas")}
              </Text>
            </TouchableOpacity>

            {/* BOUTON AUDIO AVEC TEXTE FRANÇAIS EN DUR */}
            <TouchableOpacity
              style={styles.menuButton}
              onPress={() =>
                router.push("/duas/shia-duas-zirates-latmia-audio")
              }
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                Prières - Duas - Zirates - Latmia en audio
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => router.push("/duas/shia-jurisprudence")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("duas_menu.jurisprudence")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => router.push("/duas/shia-tasbih")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("duas_menu.tasbih")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => router.push("/duas/Qunuts")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("duas_menu.qunuts_examples")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => router.push("/duas/prieredudoute")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("duas_menu.doubt_prayer")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => router.push("/duas/shia-imams")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("duas_menu.imams")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => router.push("/duas/shia-rattrapage")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("duas_menu.qada")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => goToIndex("programmes")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("duas_menu.shia_programs")}
              </Text>
            </TouchableOpacity>
          </>
        )}

        {/* ==================== MODE SUNNI ==================== */}
        {currentSchool === "sunni" && (
          <>
            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => router.push("/duas/sunnites/bukhari")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("duas_menu.sunni_bukhari")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => router.push("/duas/sunnites/muslim")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("duas_menu.sunni_muslim")}
              </Text>
            </TouchableOpacity>

            {/* Nouveau : Apprendre à prier */}
            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => router.push("/duas/sunnites/priere")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("duas_menu.sunni_learn_prayer")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => goToIndex("duas_diverses")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("duas_menu.sunni_various")}
              </Text>
            </TouchableOpacity>

            {/* Zakat */}
            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => router.push("/duas/zakat")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("menu.zakat")}
              </Text>
            </TouchableOpacity>

            {/* Bonnes œuvres */}
            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => router.push("/duas/bonnes-oeuvres")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("menu.good_deeds")}
              </Text>
            </TouchableOpacity>

            {/* Les règles du voyage */}
            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => router.push("/duas/regles-voyage")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("travel_rules.title")}
              </Text>
            </TouchableOpacity>

            {/* NOUVEAU : Audios – Croyance, Sagesse et Hadith */}
            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => router.push("/duas/sunnites/audios")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                Audios - Croyance, Sagesse et Hadith
              </Text>
            </TouchableOpacity>
          </>
        )}

        {/* ==================== MODE GENERAL ==================== */}
        {currentSchool === "general" && (
          <>
            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => goToIndex("going_to_mosque")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("duas_menu.general_going_mosque")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => goToIndex("after_prayer")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("duas_menu.general_after_prayer")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => goToIndex("before_sleep")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("duas_menu.general_before_sleep")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => goToIndex("before_eating")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("duas_menu.general_before_eating")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => goToIndex("after_eating")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("duas_menu.general_after_eating")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => goToIndex("duas_diverses")}
            >
              <Text
                style={[
                  styles.menuTitle,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {t("duas_menu.general_various")}
              </Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
  },
  scroll: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 18,
    paddingTop: 30,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#181c24",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: "#29404e",
    marginBottom: 16,
  },
  postIt: {
    backgroundColor: "#FFF9C4",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#FBC02D",
  },
  postItTitle: {
    fontWeight: "700",
    marginBottom: 4,
    color: "#4b3f10",
  },
  postItText: {
    fontSize: 14,
    color: "#4b3f10",
  },
  menuButton: {
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#d0d7de",
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1a2132",
  },
  backBtn: {
    marginTop: 12,
    marginBottom: 18,
    alignSelf: "center",
    backgroundColor: "#FFD700",
    borderRadius: 22,
    paddingVertical: 10,
    paddingHorizontal: 40,
  },
  backText: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#181c24",
  },
});