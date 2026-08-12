// app/pf/index.tsx
import { useRouter } from "expo-router";
import React from "react";
import { useTranslation } from "react-i18next";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function PfIndexScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  return (
    <View style={styles.screen}>
      {/* Barre du haut avec bouton Retour */}
      <View
        style={[
          styles.topBar,
          { paddingTop: insets.top || 0 },
        ]}
      >
        <View style={styles.backButtonWrapper}>
          <TouchableOpacity
            style={styles.backBtnTop}
            onPress={() => router.back()}
          >
            <Text style={styles.backTextTop}>{t("common.back")}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.container,
          isTablet && { maxWidth: 700, alignSelf: "center", width: "100%" },
        ]}
      >
        <Text style={styles.title}>Pompes Funèbres</Text>

        <TouchableOpacity
          style={styles.optionButton}
          onPress={() => router.push("/duas/pompes-funebres")}
        >
          <Text style={styles.optionTitle}>Pompes Funèbres</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionButton}
          onPress={() => router.push("/duas/liste-janazas")}
        >
          <Text style={styles.optionTitle}>Liste des Janazas</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
  },
  topBar: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    backgroundColor: "rgb(222,241,237)",
  },
  backButtonWrapper: {
    marginTop: 10,
  },
  backBtnTop: {
    backgroundColor: "#FFD700",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  backTextTop: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#181c24",
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 40,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: "#2d3352",
    marginBottom: 24,
    textAlign: "center",
  },
  optionButton: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#d1d5db",
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    textAlign: "center",
  },
});