// app/duas/bonnes-oeuvres.tsx
import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

export default function BonnesOeuvresScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === "ar";

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingBottom: (insets.bottom || 20) + 80 },
        ]}
      >
        <Text style={[styles.title, { textAlign: isRTL ? "right" : "center" }]}>
          {t("duas_good_deeds.title")}
        </Text>

        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.intro")}
        </Text>

        {/* Point 1 */}
        <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_1_title")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_1_content_1")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_1_content_2")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_1_content_3")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_1_content_4")}
        </Text>

        {/* Point 2 */}
        <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_2_title")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_2_content_1")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_2_content_2")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_2_content_3")}
        </Text>

        {/* Point 3 */}
        <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_3_title")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_3_content_1")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_3_content_2")}
        </Text>

        {/* Point 4 */}
        <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_4_title")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_4_content_1")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_4_content_2")}
        </Text>

        {/* Point 5 */}
        <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_5_title")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_5_content_1")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_5_content_2")}
        </Text>

        {/* Point 6 */}
        <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_6_title")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_6_content_1")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_6_content_2")}
        </Text>

        {/* Point 7 */}
        <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_7_title")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_7_content_1")}
        </Text>

        {/* Point 8 */}
        <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_8_title")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_8_content_1")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_8_content_2")}
        </Text>

        {/* Point 9 */}
        <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_9_title")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_9_content_1")}
        </Text>

        {/* Point 10 */}
        <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_10_title")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_10_content_1")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_10_content_2")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_10_content_3")}
        </Text>

        {/* Point 11 */}
        <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_11_title")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_11_content_1")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_11_content_2")}
        </Text>

        {/* Point 12 */}
        <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_12_title")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_12_content_1")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_12_content_2")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_12_content_3")}
        </Text>

        {/* Point 13 */}
        <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_13_title")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_13_content_1")}
        </Text>

        {/* Point 14 */}
        <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_14_title")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_14_content_1")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_14_content_2")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_14_content_3")}
        </Text>

        {/* Point 15 */}
        <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_15_title")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_15_content_1")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_15_content_2")}
        </Text>

        {/* Point 16 */}
        <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_16_title")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_16_content_1")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_16_content_2")}
        </Text>

        {/* Point 17 */}
        <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_17_title")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_17_content_1")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_17_content_2")}
        </Text>

        {/* Point 18 */}
        <Text style={[styles.sectionTitle, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_18_title")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_18_content_1")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.point_18_content_2")}
        </Text>

        {/* Notes de clôture */}
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.closing_note_1")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.closing_note_2")}
        </Text>
        <Text style={[styles.paragraph, { textAlign: isRTL ? "right" : "left" }]}>
          {t("duas_good_deeds.closing_note_3")}
        </Text>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { bottom: (insets.bottom || 20) + 0 },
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
  screen: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
  },
  container: {
    paddingHorizontal: 18,
    paddingTop: 30,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#181c24",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#181c24",
    marginTop: 16,
    marginBottom: 6,
  },
  paragraph: {
    fontSize: 14,
    color: "#111827",
    marginBottom: 6,
    lineHeight: 20,
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
  },
  backLink: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#181c24",
    paddingVertical: 10,
    paddingHorizontal: 40,
    backgroundColor: "#FFD700",
    borderRadius: 22,
  },
});