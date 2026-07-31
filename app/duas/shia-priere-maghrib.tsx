import React from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { shiaPrayerGuides, shiaPrayerIntroTextFr } from "../../data/shiaPrayerSteps";

const maghribGuide = shiaPrayerGuides.find((g) => g.id === "maghrib");

export default function ShiaPriereMaghribScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  if (!maghribGuide) {
    return (
      <View style={styles.page}>
        <View style={styles.center}>
          <Text style={styles.errorText}>
            Données de la prière de Maghrib introuvables.
          </Text>
        </View>
        <View
          style={[
            styles.footer,
            { bottom: (insets.bottom || 20) + 8 },
          ]}
        >
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backText}>‹ Retour</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingBottom: (insets.bottom || 20) + 80 },
          isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
        ]}
      >
        <Text style={styles.title}>{maghribGuide.titleFr}</Text>

        <Text style={styles.intro}>{shiaPrayerIntroTextFr}</Text>

        {maghribGuide.steps
          .sort((a, b) => a.order - b.order)
          .map((step) => (
            <View key={step.id} style={styles.stepCard}>
              <Text style={styles.stepTitle}>{step.titleFr}</Text>

              <Image
                source={step.image}
                style={styles.stepImage}
                resizeMode="contain"
              />

              <Text style={styles.stepDescription}>
                {step.descriptionFr}
              </Text>

              {step.captionFr ? (
                <Text style={styles.stepCaption}>{step.captionFr}</Text>
              ) : null}
            </View>
          ))}
      </ScrollView>

      <View
        style={[
          styles.footer,
          { bottom: (insets.bottom || 20) + 8 },
        ]}
      >
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backText}>‹ Retour</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 12,
  },
  intro: {
    fontSize: 14,
    marginBottom: 16,
  },
  stepCard: {
    marginBottom: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    backgroundColor: "#fafafa",
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },
  stepImage: {
    width: "100%",
    height: 200,
    marginBottom: 8,
  },
  stepDescription: {
    fontSize: 14,
    marginBottom: 6,
  },
  stepCaption: {
    fontSize: 13,
    color: "#555",
  },
  errorText: {
    padding: 16,
    fontSize: 16,
    color: "red",
    textAlign: "center",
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
