// app/duas/choix-ecole.tsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const STORAGE_KEY = "@hf_menu_prefs";

type MenuPrefs = {
  enableSunni?: boolean;
  enableShia?: boolean;
};

export default function DuasSchoolChoiceScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const [enableSunni, setEnableSunni] = useState<boolean>(true);
  const [enableShia, setEnableShia] = useState<boolean>(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPrefs = async () => {
      try {
        const json = await AsyncStorage.getItem(STORAGE_KEY);
        if (json) {
          const parsed: MenuPrefs = JSON.parse(json);
          setEnableSunni(
            typeof parsed.enableSunni === "boolean" ? parsed.enableSunni : true
          );
          setEnableShia(
            typeof parsed.enableShia === "boolean" ? parsed.enableShia : true
          );
        } else {
          setEnableSunni(true);
          setEnableShia(true);
        }
      } catch (e) {
        console.log("Erreur chargement prefs enableSunni/enableShia:", e);
        setEnableSunni(true);
        setEnableShia(true);
      } finally {
        setLoading(false);
      }
    };

    loadPrefs();
  }, []);

  const goToMenu = (school: "general" | "sunni" | "shia") => {
    router.push({
      pathname: "/duas/menu",
      params: { school },
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>{t("common.loading")}</Text>
      </View>
    );
  }

  if (!enableSunni && !enableShia) {
    return (
      <View style={styles.screen}>
        {/* Barre du haut avec bouton Retour */}
        <View
          style={[
            styles.topBar,
            { paddingTop: insets.top || 0 },
          ]}
        >
          <View style={styles.backButtonWrapper}>
            <TouchableOpacity
              style={styles.backBtnTop}
              onPress={() => router.back()}
            >
              <Text style={styles.backTextTop}>{t("common.back")}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.container,
            isTablet && { maxWidth: 700, alignSelf: "center", width: "100%" },
          ]}
        >
          <Text style={styles.title}>{t("duas_school.title")}</Text>
          <Text style={styles.paragraph}>
            {t("duas_school.paragraph2")}
          </Text>

          {/* Pompes funèbres / Liste des janazas supprimés ici */}

          <TouchableOpacity
            style={styles.schoolButton}
            onPress={() => goToMenu("general")}
          >
            <Text style={styles.schoolTitle}>
              {t("duas_school.school_general")}
            </Text>
            <Text style={styles.schoolDesc}>
              {t("duas_school.school_general_desc")}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {/* Barre du haut avec bouton Retour */}
      <View
        style={[
          styles.topBar,
          { paddingTop: insets.top || 0 },
        ]}
      >
        <View style={styles.backButtonWrapper}>
          <TouchableOpacity
            style={styles.backBtnTop}
            onPress={() => router.back()}
          >
            <Text style={styles.backTextTop}>{t("common.back")}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingBottom: (insets.bottom || 20) + 80 },
          isTablet && { maxWidth: 700, alignSelf: "center", width: "100%" },
        ]}
      >
        <Text style={styles.title}>{t("duas_school.title")}</Text>

        <Text style={styles.paragraph}>
          {t("duas_school.paragraph1_start")}
          <Text style={styles.highlight}>
            {t("duas_school.paragraph1_highlight")}
          </Text>
          {t("duas_school.paragraph1_end")}
        </Text>

        <Text style={styles.paragraph}>{t("duas_school.paragraph2")}</Text>

        {/* Pompes funèbres / Liste des janazas supprimés ici */}

        <TouchableOpacity
          style={styles.schoolButton}
          onPress={() => goToMenu("general")}
        >
          <Text style={styles.schoolTitle}>
            {t("duas_school.school_general")}
          </Text>
          <Text style={styles.schoolDesc}>
            {t("duas_school.school_general_desc")}
          </Text>
        </TouchableOpacity>

        {enableSunni && (
          <TouchableOpacity
            style={styles.schoolButton}
            onPress={() => goToMenu("sunni")}
          >
            <Text style={styles.schoolTitle}>
              {t("duas_school.school_sunni")}
            </Text>
            <Text style={styles.schoolDesc}>
              {t("duas_school.school_sunni_desc")}
            </Text>
          </TouchableOpacity>
        )}

        {enableShia && (
          <TouchableOpacity
            style={styles.schoolButton}
            onPress={() => goToMenu("shia")}
          >
            <Text style={styles.schoolTitle}>
              {t("duas_school.school_shia")}
            </Text>
            <Text style={styles.schoolDesc}>
              {t("duas_school.school_shia_desc")}
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
  },
  topBar: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    backgroundColor: "rgb(222,241,237)",
  },
  backButtonWrapper: {
    marginTop: 20, // bouton retour descendu
  },
  backBtnTop: {
    backgroundColor: "#FFD700",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  backTextTop: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#181c24",
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 40, // titre descendu
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgb(222,241,237)",
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: "#2d3352",
    marginBottom: 16,
    textAlign: "center",
  },
  paragraph: {
    fontSize: 14,
    color: "#111827",
    marginBottom: 10,
    lineHeight: 20,
  },
  highlight: {
    fontWeight: "700",
    color: "#073763",
  },
  schoolButton: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#d1d5db",
  },
  schoolTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  schoolDesc: {
    fontSize: 13,
    color: "#4b5563",
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
  },
  backBtn: {
    backgroundColor: "#FFD700",
    paddingVertical: 12,
    paddingHorizontal: 46,
    borderRadius: 28,
  },
  backText: {
    fontWeight: "bold",
    fontSize: 18,
    color: "#181c24",
  },
});