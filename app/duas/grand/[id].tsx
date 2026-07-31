// app/duas/grand/[id].tsx
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAds } from "../../../context/AdsContext";

const GRAND_DUAS_CONTENT: Record<string, { titleKey: string; bodyKey: string }> = {
  kumayl: {
    titleKey: "shia_grand_duas.kumayl_title",
    bodyKey: "shia_grand_duas.kumayl_body",
  },
  tawassul: {
    titleKey: "shia_grand_duas.tawassul_title",
    bodyKey: "shia_grand_duas.tawassul_body",
  },
  nudba: {
    titleKey: "shia_grand_duas.nudba_title",
    bodyKey: "shia_grand_duas.nudba_body",
  },
};

export default function ShiaGrandDuaDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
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

  const duaKey = typeof id === "string" ? id : "";
  const duaContent = GRAND_DUAS_CONTENT[duaKey];

  if (!duaContent) {
    return (
      <View style={styles.pageContainer}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{t("common.not_found")}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.pageContainer}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: (insets.bottom || 16) + 80 },
        ]}
      >
        <Text style={styles.title}>{t(duaContent.titleKey)}</Text>

        <Text style={styles.body}>{t(duaContent.bodyKey)}</Text>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { bottom: (insets.bottom || 16) + 8 },
        ]}
      >
        <Text style={styles.backLink} onPress={() => router.back()}>
          {t("common.back")}
        </Text>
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
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
    color: "#2d3352",
    marginBottom: 16,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    color: "#222",
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  backLink: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#181c24",
    backgroundColor: "#FFD700",
    paddingVertical: 8,
    paddingHorizontal: 32,
    borderRadius: 20,
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  errorText: {
    fontSize: 16,
    color: "#b71c1c",
    textAlign: "center",
  },
});
