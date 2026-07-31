// app/duas/regles-voyage.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Clipboard,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useWindowDimensions } from "react-native";
import { useTranslation } from "react-i18next";
import { useColorScheme } from "react-native";

type ThemeMode = "light" | "dark";

interface InvocationProps {
  textKey: string;
  referenceKey?: string;
  theme: ThemeMode;
  t: (key: string) => string;
}

interface SectionProps {
  titleKey: string;
  theme: ThemeMode;
  t: (key: string) => string;
}

// Composant Invocation avec bouton copier
const InvocationBlock: React.FC<InvocationProps> = ({ textKey, referenceKey, theme, t }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    Clipboard.setString(t(textKey));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <View style={[styles.invocationContainer, theme === "dark" && styles.invocationContainerDark]}>
      <View style={styles.invocationHeader}>
        <Text style={[styles.invocationLabel, theme === "dark" && styles.invocationLabelDark]}>
          📿 {t("travel_rules.invocation_label")}
        </Text>
        <TouchableOpacity
          style={[
            styles.copyBtn,
            copied && styles.copyBtnSuccess,
            theme === "dark" && styles.copyBtnDark,
          ]}
          onPress={handleCopy}
          activeOpacity={0.7}
        >
          <Text style={[styles.copyBtnText, copied && styles.copyBtnTextSuccess]}>
            {copied ? `✓ ${t("travel_rules.copied")}` : `📋 ${t("travel_rules.copy")}`}
          </Text>
        </TouchableOpacity>
      </View>
      <Text style={[styles.invocationText, theme === "dark" && styles.invocationTextDark]}>
        {t(textKey)}
      </Text>
      {referenceKey && (
        <Text style={[styles.invocationRef, theme === "dark" && styles.invocationRefDark]}>
          {t("travel_rules.reference")}: {t(referenceKey)}
        </Text>
      )}
    </View>
  );
};

// Composant Section Header
const SectionHeader: React.FC<SectionProps> = ({ titleKey, theme, t }) => (
  <>
    <View style={[styles.sectionDivider, theme === "dark" && styles.sectionDividerDark]} />
    <Text style={[styles.sectionTitle, theme === "dark" && styles.sectionTitleDark]}>
      {t(titleKey)}
    </Text>
  </>
);

// Toggle thème
const ThemeToggle: React.FC<{ theme: ThemeMode; onToggle: () => void; t: (key: string) => string }> = ({ theme, onToggle, t }) => (
  <TouchableOpacity
    style={[styles.themeToggle, theme === "dark" && styles.themeToggleDark]}
    onPress={onToggle}
    activeOpacity={0.7}
  >
    <Text style={styles.themeToggleIcon}>{theme === "dark" ? "☀️" : "🌙"}</Text>
    <Text style={[styles.themeToggleText, theme === "dark" && styles.themeToggleTextDark]}>
      {theme === "dark" ? "Mode Clair" : "Mode Sombre"}
    </Text>
  </TouchableOpacity>
);

export default function ReglesVoyageScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const systemColorScheme = useColorScheme();
  const [theme, setTheme] = useState<ThemeMode>(systemColorScheme === "dark" ? "dark" : "light");
  const isRTL = i18n.language === "ar";
  const isTablet = width >= 768;

  const toggleTheme = () => setTheme((prev) => (prev === "light" ? "dark" : "light"));

  const colors = {
    background: theme === "dark" ? "#1a1a2e" : "rgb(222,241,237)",
    text: theme === "dark" ? "#e0e0e0" : "#333",
    textSecondary: theme === "dark" ? "#a0a0a0" : "#666",
    title: theme === "dark" ? "#ffffff" : "#181c24",
    cardBg: theme === "dark" ? "#16213e" : "#ffffff",
    cardBorder: theme === "dark" ? "#0f3460" : "#e0e0e0",
    accent: "#FFD700",
    accentText: theme === "dark" ? "#1a1a2e" : "#181c24",
  };

  return (
    <SafeAreaView style={[styles.page, { backgroundColor: colors.background }]} edges={["top", "bottom", "left", "right"]}>
      <View style={[styles.inner, isTablet && { maxWidth: 700, alignSelf: "center", width: "100%" }, { paddingBottom: (insets.bottom || 16) + 16 }]}>
        <ScrollView contentContainerStyle={styles.container}>
          
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.title }]}>{t("travel_rules.title")}</Text>
            <ThemeToggle theme={theme} onToggle={toggleTheme} t={t} />
          </View>

          {/* ========== AVANT LE DÉPART ========== */}
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_1")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_1_note")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_2")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_3")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_4")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_5")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_6")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_7")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_8")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_8_note")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_8_hadith")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_9")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_9_note_1")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_9_note_2")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_10")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_11")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_11_note_1")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_11_note_2")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_12")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_12_hadith")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_13")}</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}><Text style={styles.footnote}>{t("travel_rules.point_13_footnote")}</Text></Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_14")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_14_hadith_1")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_14_note")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_14_dua")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_15")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_16")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_17")}</Text>

          {/* Invocation : Départ */}
          <InvocationBlock
            theme={theme}
            t={t}
            textKey="travel_rules.invocation_departure"
            referenceKey="travel_rules.invocation_departure_ref"
          />

          {/* ========== PENDANT LE VOYAGE ========== */}
          <SectionHeader titleKey="travel_rules.section_during" theme={theme} t={t} />

          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_18")}</Text>

          <InvocationBlock theme={theme} t={t} textKey="travel_rules.invocation_bismillah" referenceKey="travel_rules.invocation_bismillah_ref" />
          <InvocationBlock theme={theme} t={t} textKey="travel_rules.invocation_hamdulillah" referenceKey="travel_rules.invocation_hamdulillah_ref" />

          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_19")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_19_hadith")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_19_note")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_20")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_20_hadith")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_21")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_21_hadith")}</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}><Text style={styles.footnote}>{t("travel_rules.point_21_footnote")}</Text></Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_22")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_22_hadith")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_23")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_23_hadith_1")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_23_hadith_2")}</Text>

          {/* ========== RETOUR DE VOYAGE ========== */}
          <SectionHeader titleKey="travel_rules.section_return" theme={theme} t={t} />

          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_37")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_37_hadith")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_38")}</Text>

          <InvocationBlock
            theme={theme}
            t={t}
            textKey="travel_rules.invocation_return"
            referenceKey="travel_rules.invocation_return_ref"
          />

          <Text style={[styles.paragraph, { color: colors.textSecondary }]}><Text style={styles.footnote}>{t("travel_rules.point_38_footnote")}</Text></Text>

          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_39")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_40")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_41")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_41_hadith")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_42")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_42_hadith_1")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_42_hadith_2")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_43")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_43_hadith")}</Text>

          <InvocationBlock
            theme={theme}
            t={t}
            textKey="travel_rules.invocation_city"
            referenceKey="travel_rules.invocation_city_ref"
          />

          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_50")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_50_hadith")}</Text>
          <Text style={[styles.paragraph, { color: colors.text }]}>{t("travel_rules.point_51")}</Text>

          <View style={[styles.listContainer, { backgroundColor: colors.cardBg, borderColor: colors.cardBorder }]}>
            <Text style={[styles.listItem, { color: colors.text }]}>
              <Text style={[styles.listBullet, { color: colors.accent }]}>•</Text>{' '}
              {t("travel_rules.point_51_opinion_1")}
            </Text>
            <Text style={[styles.listItem, { color: colors.text }]}>
              <Text style={[styles.listBullet, { color: colors.accent }]}>•</Text>{' '}
              {t("travel_rules.point_51_opinion_2")}
            </Text>
          </View>

          <Text style={[styles.paragraph, { color: colors.textSecondary }]}><Text style={styles.footnote}>{t("travel_rules.point_51_footnote")}</Text></Text>

          {/* Bouton retour */}
          <TouchableOpacity style={[styles.backBtn, { backgroundColor: colors.accent }]} onPress={() => router.back()} activeOpacity={0.7}>
            <Text style={[styles.backText, { color: colors.accentText }]}>{t("common.back")}</Text>
          </TouchableOpacity>

        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  inner: { flex: 1 },
  container: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 24 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 10 },
  title: { fontSize: 22, fontWeight: "bold" },
  themeToggle: { flexDirection: "row", alignItems: "center", backgroundColor: "#f0f0f0", borderRadius: 20, paddingVertical: 6, paddingHorizontal: 12, gap: 6 },
  themeToggleDark: { backgroundColor: "#0f3460" },
  themeToggleIcon: { fontSize: 16 },
  themeToggleText: { fontSize: 12, fontWeight: "600", color: "#181c24" },
  themeToggleTextDark: { color: "#e0e0e0" },
  sectionTitle: { fontSize: 18, fontWeight: "700", marginBottom: 12, textAlign: "center", textTransform: "uppercase", letterSpacing: 1 },
  sectionTitleDark: { color: "#ffffff" },
  sectionDivider: { height: 2, backgroundColor: "#FFD700", marginVertical: 20, borderRadius: 1 },
  sectionDividerDark: { backgroundColor: "#0f3460" },
  paragraph: { fontSize: 14, lineHeight: 20, marginBottom: 12 },
  footnote: { fontSize: 12, lineHeight: 18, fontStyle: "italic" },
  listContainer: { borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1 },
  listItem: { fontSize: 14, lineHeight: 22, marginBottom: 10 },
  listBullet: { fontWeight: "bold", fontSize: 16 },
  backBtn: { marginTop: 20, alignSelf: "center", borderRadius: 20, paddingVertical: 8, paddingHorizontal: 40 },
  backText: { fontWeight: "bold", fontSize: 16 },
  invocationContainer: { backgroundColor: "#ffffff", borderRadius: 12, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: "#e0e0e0", borderLeftWidth: 4, borderLeftColor: "#FFD700" },
  invocationContainerDark: { backgroundColor: "#16213e", borderColor: "#0f3460" },
  invocationHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  invocationLabel: { fontSize: 12, fontWeight: "600", color: "#666", textTransform: "uppercase", letterSpacing: 0.5 },
  invocationLabelDark: { color: "#a0a0a0" },
  copyBtn: { backgroundColor: "#f0f0f0", borderRadius: 8, paddingVertical: 4, paddingHorizontal: 10 },
  copyBtnDark: { backgroundColor: "#0f3460" },
  copyBtnSuccess: { backgroundColor: "#4CAF50" },
  copyBtnText: { fontSize: 12, fontWeight: "600", color: "#333" },
  copyBtnTextSuccess: { color: "#ffffff" },
  invocationText: { fontSize: 15, lineHeight: 22, fontStyle: "italic", marginBottom: 8 },
  invocationTextDark: { color: "#e0e0e0" },
  invocationRef: { fontSize: 11, color: "#999", textAlign: "right" },
  invocationRefDark: { color: "#666" },
});