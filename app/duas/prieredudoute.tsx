// app/duas/prieredudoute.tsx
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

export default function PriereDuDouteScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const handleBack = () => {
    router.back();
  };

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: insets.top || 20,
          paddingBottom: insets.bottom || 12,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
          <Text style={styles.backText}>{t("prieredudoute.back")}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t("prieredudoute.title")}</Text>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          isTablet && { maxWidth: 700, alignSelf: "center", width: "100%" },
        ]}
      >
        <Text style={styles.titleUnderlined}>
          {t("prieredudoute.main_title")}
        </Text>

        <Text style={styles.paragraph}>
          {t("prieredudoute.intro_paragraph")}
        </Text>

        <Text style={styles.sectionTitle}>
          {t("prieredudoute.when_title")}
        </Text>
        <Text style={styles.paragraph}>
          {t("prieredudoute.when_paragraph_1")}
        </Text>
        <Text style={styles.paragraph}>
          {t("prieredudoute.when_example")}
        </Text>
        <Text style={styles.paragraph}>
          {t("prieredudoute.when_principle")}
        </Text>

        <Text style={styles.sectionTitle}>
          {t("prieredudoute.how_title")}
        </Text>

        <Text style={styles.subSectionTitle}>
          {t("prieredudoute.step_1_title")}
        </Text>
        <Text style={styles.paragraph}>
          {t("prieredudoute.step_1_paragraph")}
        </Text>

        <Text style={styles.subSectionTitle}>
          {t("prieredudoute.step_2_title")}
        </Text>
        <Text style={styles.paragraph}>
          {t("prieredudoute.step_2_paragraph")}
        </Text>

        <Text style={styles.subSectionTitle}>
          {t("prieredudoute.example_title")}
        </Text>
        <Text style={styles.paragraph}>
          {t("prieredudoute.example_paragraph")}
        </Text>

        <Text style={styles.sectionTitle}>
          {t("prieredudoute.important_points_title")}
        </Text>
        <Text style={styles.paragraph}>
          {t("prieredudoute.important_points_paragraph")}
        </Text>

        <Text style={styles.sectionTitle}>
          {t("prieredudoute.key_rule_title")}
        </Text>
        <Text style={styles.paragraph}>
          {t("prieredudoute.key_rule_paragraph")}
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFDE7",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingBottom: 8,
    backgroundColor: "#4E342E",
  },
  headerTitle: {
    color: "#FFFDE7",
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 10,
  },
  backBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: "#FFD700",
  },
  backText: {
    fontWeight: "bold",
    fontSize: 14,
    color: "#181c24",
  },
  content: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  titleUnderlined: {
    fontSize: 20,
    fontWeight: "bold",
    textDecorationLine: "underline",
    color: "#1a2132",
    marginBottom: 16,
    textAlign: "center",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1a2132",
    marginTop: 12,
    marginBottom: 6,
  },
  subSectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1a2132",
    marginTop: 8,
    marginBottom: 4,
  },
  paragraph: {
    fontSize: 14,
    color: "#444",
    marginBottom: 8,
  },
});
