// app/duas/Qunuts.tsx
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

export default function QunutsScreen() {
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
          <Text style={styles.backText}>{t("qunuts.back")}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t("qunuts.title")}</Text>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          isTablet && { maxWidth: 700, alignSelf: "center", width: "100%" },
        ]}
      >
        <Text style={styles.titleUnderlined}>
          {t("qunuts.examples_title")}
        </Text>

        {/* 1️⃣ Kounoute simple et court */}
        <Text style={styles.sectionTitle}>
          {t("qunuts.section_1_title")}
        </Text>
        <Text style={styles.arabic}>
          {t("qunuts.section_1_arabic")}
        </Text>
        <Text style={styles.translation}>
          {t("qunuts.section_1_translation")}
        </Text>

        {/* 2️⃣ Invocation coranique */}
        <Text style={styles.sectionTitle}>
          {t("qunuts.section_2_title")}
        </Text>
        <Text style={styles.arabic}>
          {t("qunuts.section_2_arabic")}
        </Text>
        <Text style={styles.translation}>
          {t("qunuts.section_2_translation")}
        </Text>

        {/* 3️⃣ Kounoute plus développé */}
        <Text style={styles.sectionTitle}>
          {t("qunuts.section_3_title")}
        </Text>
        <Text style={styles.arabic}>
          {t("qunuts.section_3_arabic")}
        </Text>
        <Text style={styles.translation}>
          {t("qunuts.section_3_translation")}
        </Text>

        {/* 4️⃣ Kounoute du vendredi */}
        <Text style={styles.sectionTitle}>
          {t("qunuts.section_4_title")}
        </Text>
        <Text style={styles.paragraph}>
          {t("qunuts.section_4_paragraph")}
        </Text>
        <Text style={styles.arabic}>
          {t("qunuts.section_4_arabic")}
        </Text>
        <Text style={styles.translation}>
          {t("qunuts.section_4_translation")}
        </Text>

        {/* Points de jurisprudence */}
        <Text style={styles.sectionTitle}>
          {t("qunuts.jurisprudence_title")}
        </Text>
        <Text style={styles.paragraph}>
          {t("qunuts.jurisprudence_paragraph")}
        </Text>

        {/* Autres Qunuts */}
        <Text style={[styles.sectionTitle, { marginTop: 18 }]}>
          {t("qunuts.other_qunuts_title")}
        </Text>

        {/* 🔹 1️⃣ Kounoute spécial pour le mariage */}
        <Text style={styles.subSectionTitle}>
          {t("qunuts.marriage_qunut_title")}
        </Text>
        <Text style={styles.arabic}>
          {t("qunuts.marriage_qunut_arabic")}
        </Text>
        <Text style={styles.translation}>
          {t("qunuts.marriage_qunut_translation")}
        </Text>

        {/* 🔹 2️⃣ Kounoute pour demander un enfant */}
        <Text style={styles.subSectionTitle}>
          {t("qunuts.child_qunut_title")}
        </Text>
        <Text style={styles.arabic}>
          {t("qunuts.child_qunut_arabic")}
        </Text>
        <Text style={styles.translation}>
          {t("qunuts.child_qunut_translation")}
        </Text>

        {/* 🔹 3️⃣ Kounoute contre l’angoisse et la tristesse */}
        <Text style={styles.subSectionTitle}>
          {t("qunuts.anxiety_qunut_title")}
        </Text>
        <Text style={styles.arabic}>
          {t("qunuts.anxiety_qunut_arabic")}
        </Text>
        <Text style={styles.translation}>
          {t("qunuts.anxiety_qunut_translation")}
        </Text>

        {/* 🤲 Kounoute type complet (prière du vendredi) */}
        <Text style={styles.subSectionTitle}>
          {t("qunuts.complete_qunut_title")}
        </Text>
        <Text style={styles.arabic}>
          {t("qunuts.complete_qunut_arabic")}
        </Text>

        <Text style={styles.subSectionTitle}>
          {t("qunuts.transliteration_title")}
        </Text>
        <Text style={styles.arabic}>
          {t("qunuts.complete_qunut_transliteration")}
        </Text>

        <Text style={styles.subSectionTitle}>
          {t("qunuts.translation_title")}
        </Text>
        <Text style={styles.translation}>
          {t("qunuts.complete_qunut_translation")}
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
    marginTop: 10,
    marginBottom: 6,
  },
  subSectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1a2132",
    marginTop: 10,
    marginBottom: 4,
  },
  arabic: {
    fontSize: 15,
    color: "#222",
    marginBottom: 4,
  },
  translation: {
    fontSize: 14,
    color: "#444",
    marginBottom: 10,
  },
  paragraph: {
    fontSize: 14,
    color: "#444",
    marginBottom: 10,
  },
});
