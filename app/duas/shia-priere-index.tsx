// app/duas/shia-priere-index.tsx
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { shiaPrayerIntroTextFr } from "../../data/shiaPrayerSteps";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ShiaPriereIndexScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContainer,
          { paddingBottom: (insets.bottom || 20) + 80 },
          isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>La prière en Islam : guide visuel</Text>

        <View style={styles.prefaceBox}>
          <Text style={styles.prefaceText}>{shiaPrayerIntroTextFr}</Text>
        </View>

        <Text style={styles.menuTitle}>Choisissez une prière :</Text>

        <TouchableOpacity
          style={styles.menuCard}
          activeOpacity={0.7}
          onPress={() => router.push("/duas/shia-priere-fajr")}
        >
          <Text style={styles.menuTitleText}>Prière du Fajr (Sobh)</Text>
          <Text style={styles.menuSubtitleText}>
            Prière de l'aube – 2 rakaʿât
          </Text>
          <Text style={styles.menuLinkText}>Guide visuel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuCard}
          activeOpacity={0.7}
          onPress={() => router.push("/duas/shia-priere-dhuhr")}
        >
          <Text style={styles.menuTitleText}>Prière du Dhuhr</Text>
          <Text style={styles.menuSubtitleText}>
            Prière du midi – 4 rakaʿât
          </Text>
          <Text style={styles.menuLinkText}>Guide visuel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuCard}
          activeOpacity={0.7}
          onPress={() => router.push("/duas/shia-priere-asr")}
        >
          <Text style={styles.menuTitleText}>Prière de l'Asr</Text>
          <Text style={styles.menuSubtitleText}>
            Prière de l'après‑midi – 4 rakaʿât
          </Text>
          <Text style={styles.menuLinkText}>Guide visuel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuCard}
          activeOpacity={0.7}
          onPress={() => router.push("/duas/shia-priere-maghrib")}
        >
          <Text style={styles.menuTitleText}>Prière de Maghrib</Text>
          <Text style={styles.menuSubtitleText}>
            Prière du coucher du soleil – 3 rakaʿât
          </Text>
          <Text style={styles.menuLinkText}>Guide visuel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuCard}
          activeOpacity={0.7}
          onPress={() => router.push("/duas/shia-priere-isha")}
        >
          <Text style={styles.menuTitleText}>Prière de l'Isha</Text>
          <Text style={styles.menuSubtitleText}>
            Prière de la nuit – 4 rakaʿât
          </Text>
          <Text style={styles.menuLinkText}>Guide visuel</Text>
        </TouchableOpacity>

        <Text style={styles.subSectionTitle}>Autres prières</Text>

        <TouchableOpacity
          style={styles.menuCard}
          activeOpacity={0.7}
          onPress={() => router.push("/duas/ShiaPrayerSigns")}
        >
          <Text style={styles.menuTitleText}>
            Prière des Signes (Salât al‑Âyât)
          </Text>
          <Text style={styles.menuSubtitleText}>
            Prière spéciale lors des éclipses et autres signes
          </Text>
          <Text style={styles.menuLinkText}>Détails et règles</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuCard}
          activeOpacity={0.7}
          onPress={() => router.push("/duas/ShiaPrayerJanaza")}
        >
          <Text style={styles.menuTitleText}>
            Prière du mort (Salât al‑Mayyit)
          </Text>
          <Text style={styles.menuSubtitleText}>
            Prière pour le défunt avant l'enterrement
          </Text>
          <Text style={styles.menuLinkText}>Détails et règles</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuCard}
          activeOpacity={0.7}
          onPress={() => router.push("/duas/ShiaPrayerNightBurial")}
        >
          <Text style={styles.menuTitleText}>
            Prière la nuit de l'enterrement
          </Text>
          <Text style={styles.menuSubtitleText}>
            Prière recommandée pour la nuit suivant l'inhumation
          </Text>
          <Text style={styles.menuLinkText}>Détails et règles</Text>
        </TouchableOpacity>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { bottom: (insets.bottom || 20) + 8 },
        ]}
      >
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>
            {t("restaurants.back", "Retour")}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#181c24",
  },
  scrollContainer: {
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFD700",
    textAlign: "center",
    marginTop: 40,
    marginBottom: 16,
  },
  prefaceBox: {
    backgroundColor: "#262b36",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#3a3f4b",
    marginBottom: 16,
  },
  prefaceText: {
    fontSize: 14,
    color: "#f5f5f5",
    lineHeight: 20,
  },
  menuTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFD700",
    marginBottom: 8,
    marginTop: 8,
  },
  subSectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#FFD700",
    marginTop: 16,
    marginBottom: 8,
    textDecorationLine: "underline",
  },
  menuCard: {
    backgroundColor: "#262b36",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#3a3f4b",
  },
  menuTitleText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFD700",
    marginBottom: 4,
  },
  menuSubtitleText: {
    fontSize: 13,
    color: "#f5f5f5",
    marginBottom: 6,
  },
  menuLinkText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#f5f5f5",
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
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
