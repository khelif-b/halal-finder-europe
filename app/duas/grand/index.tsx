// app/duas/grand/index.tsx
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAds } from "../../../context/AdsContext";

export default function ShiaGrandDuasScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { setAdsEnabled } = useAds();

  useEffect(() => {
    // Pas de pubs sur les grandes duas
    setAdsEnabled(false);
    return () => {
      setAdsEnabled(true);
    };
  }, [setAdsEnabled]);

  return (
    <View style={styles.pageContainer}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: (insets.bottom || 16) + 80 },
        ]}
      >
        <Text style={styles.title}>{t("shia_grand_duas.title")}</Text>
        <Text style={styles.subtitle}>{t("shia_grand_duas.subtitle")}</Text>

        <TouchableOpacity
          style={styles.duaItem}
          onPress={() => router.push("/duas/grand/duaa-kumayl")}
        >
          <Text style={styles.duaTitle}>{t("shia_grand_duas.kumayl_title")}</Text>
          <Text style={styles.duaDescription}>
            {t("shia_grand_duas.kumayl_description")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.duaItem}
          onPress={() => router.push("/duas/grand/duaa-tawassul")}
        >
          <Text style={styles.duaTitle}>{t("shia_grand_duas.tawassul_title")}</Text>
          <Text style={styles.duaDescription}>
            {t("shia_grand_duas.tawassul_description")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.duaItem}
          onPress={() => router.push("/duas/grand/duaa-nudba")}
        >
          <Text style={styles.duaTitle}>{t("shia_grand_duas.nudba_title")}</Text>
          <Text style={styles.duaDescription}>
            {t("shia_grand_duas.nudba_description")}
          </Text>
        </TouchableOpacity>

        {/* Ajoute ici d'autres grandes duas si besoin */}
      </ScrollView>

      <View
        style={[
          styles.footer,
          { bottom: (insets.bottom || 16) + 8 },
        ]}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>{t("common.back")}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pageContainer: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    textAlign: "center",
    color: "#2d3352",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
    color: "#555",
    marginBottom: 16,
  },
  duaItem: {
    backgroundColor: "#ffffff",
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#379e66",
  },
  duaTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2d3352",
    marginBottom: 4,
  },
  duaDescription: {
    fontSize: 14,
    color: "#555",
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  backButton: {
    backgroundColor: "#FFD700",
    paddingVertical: 10,
    paddingHorizontal: 40,
    borderRadius: 24,
  },
  backText: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#181c24",
  },
});
