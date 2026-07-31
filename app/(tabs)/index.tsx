import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

export default function MainTabs() {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      {/* Bouton Restaurants */}
      <TouchableOpacity
        style={styles.menuButton}
        onPress={() => router.push("/restaurants")}
      >
        <Text style={styles.buttonText}>{t("menu.restaurants")}</Text>
      </TouchableOpacity>

      {/* Bouton Mosquées */}
      <TouchableOpacity
        style={styles.menuButton}
        onPress={() => router.push("/mosquees")}
      >
        <Text style={styles.buttonText}>{t("menu.mosques")}</Text>
      </TouchableOpacity>

      {/* Bouton Horaires des prières */}
      <TouchableOpacity
        style={styles.menuButton}
        onPress={() => router.push("/horaires-prieres")}
      >
        <Text style={styles.buttonText}>{t("menu.prayerTimes")}</Text>
      </TouchableOpacity>

      {/* Bouton Espace Admin - Validation Avis */}
      <TouchableOpacity
        style={styles.menuButton}
        onPress={() => router.push("/admin/validation-avis")}
      >
        <Text style={styles.buttonText}>{t("menu.adminReviews")}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  menuButton: {
    backgroundColor: "#2196F3",
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 8,
    marginVertical: 10,
    elevation: 3,
    minWidth: 260,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },
});
