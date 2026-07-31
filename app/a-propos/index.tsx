// app/a-propos/index.tsx
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function AProposScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const handleOpenDonationPage = () => {
    const urlFr = "https://www.halal-finder-europe.com/Faireundon.html";
    Linking.openURL(urlFr);
  };

  const handleEmailContact = () => {
    Linking.openURL("mailto:contact@halal-finder-europe.com");
  };

  const handleOpenOVH = () => {
    Linking.openURL("https://www.ovhcloud.com");
  };

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingBottom: (insets.bottom || 16) + 80 },
          isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
        ]}
      >
        {/* Titre principal */}
        <Text style={styles.title}>{t("about.title")}</Text>

        {/* Financement */}
        <Text style={styles.sectionTitle}>{t("about.funding_title")}</Text>
        <Text style={styles.paragraph}>{t("about.funding_intro")}</Text>
        <Text style={styles.bullet}>• {t("about.funding_ads")}</Text>
        <Text style={styles.bullet}>• {t("about.funding_donations")}</Text>
        <Text style={styles.paragraph}>{t("about.funding_body_1")}</Text>
        <Text style={styles.paragraph}>{t("about.funding_body_2")}</Text>
        <Text style={styles.paragraph}>{t("about.funding_body_3")}</Text>

        {/* Bouton don */}
        <TouchableOpacity
          style={styles.donateButton}
          onPress={handleOpenDonationPage}
        >
          <Text style={styles.donateButtonText}>
            {t("about.donate_button")}
          </Text>
        </TouchableOpacity>

        {/* À propos de l'application */}
        <Text style={styles.sectionTitle}>{t("about.app_title")}</Text>
        <Text style={styles.paragraph}>{t("about.app_body_1")}</Text>

        {/* Transparence */}
        <Text style={styles.sectionTitle}>{t("about.transparency_title")}</Text>
        <Text style={styles.paragraph}>{t("about.transparency_intro")}</Text>
        <Text style={styles.bullet}>• {t("about.transparency_point_1")}</Text>
        <Text style={styles.bullet}>• {t("about.transparency_point_2")}</Text>
        <Text style={styles.bullet}>• {t("about.transparency_point_3")}</Text>
        <Text style={styles.paragraph}>{t("about.transparency_body")}</Text>

        {/* Contact */}
        <Text style={styles.sectionTitle}>Contact</Text>
        <Text style={styles.paragraph}>
          <Text style={styles.link} onPress={handleEmailContact}>
            contact@halal-finder-europe.com
          </Text>
        </Text>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Bouton Retour en bas à droite */}
      <View
        style={[
          styles.bottomRightContainer,
          { bottom: (insets.bottom || 16) + 8 },
        ]}
      >
        <TouchableOpacity
          style={styles.returnButton}
          onPress={() => router.back()}
        >
          <Text style={styles.returnButtonText}>{t("common.back")}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
  },
  container: {
    padding: 16,
    paddingTop: 30,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#2d3352",
    textAlign: "center",
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#1f2937",
    marginTop: 16,
    marginBottom: 6,
  },
  paragraph: {
    fontSize: 14,
    color: "#111827",
    marginBottom: 8,
    lineHeight: 20,
  },
  bullet: {
    fontSize: 14,
    color: "#111827",
    marginLeft: 10,
    marginBottom: 4,
    lineHeight: 20,
  },
  link: {
    color: "#2563eb",
    textDecorationLine: "underline",
  },
  donateButton: {
    marginTop: 16,
    marginBottom: 20,
    alignSelf: "center",
    backgroundColor: "#32A852",
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 24,
  },
  donateButtonText: {
    color: "#ffffff",
    fontWeight: "bold",
    fontSize: 16,
  },
  bottomRightContainer: {
    position: "absolute",
    right: 16,
  },
  returnButton: {
    backgroundColor: "#FFD700",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  returnButtonText: {
    color: "#181c24",
    fontWeight: "bold",
    fontSize: 15,
  },
});
