// app/admin/choose-jafarite-context.tsx
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";

export default function ChooseJafariteContextScreen() {
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const goBack = () => router.back();

  const goTo = (subCategory: string) => {
    router.push({
      pathname: "/admin/edit-dua",
      params: {
        category: "jafarite",
        subCategory,
      },
    });
  };

  return (
    <View style={styles.page}>
      <View
        style={[
          styles.inner,
          isTablet && { maxWidth: 720, width: "100%" },
        ]}
      >
        <Text style={styles.title}>Nouvelle dua (Jafarites)</Text>
        <Text style={styles.subtitle}>Choisissez le type de dua :</Text>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => goTo("programmes_autres")}
        >
          <Text style={styles.menuButtonText}>
            Grandes duas → Autres duas
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => goTo("tasbih")}
        >
          <Text style={styles.menuButtonText}>Tasbih</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => goTo("programmes")}
        >
          <Text style={styles.menuButtonText}>Quelques programmes</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.backBtn} onPress={goBack}>
          <Text style={styles.backText}>Annuler</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#FFFDE7",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 32,
    paddingBottom: 16,
  },
  inner: {
    flexGrow: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#4E342E",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#5D4037",
    textAlign: "center",
    marginBottom: 16,
  },
  menuButton: {
    backgroundColor: "#FFE082",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    marginBottom: 10,
  },
  menuButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#181c24",
  },
  backBtn: {
    marginTop: 24,
    alignSelf: "center",
    backgroundColor: "#FFEB3B",
    borderRadius: 22,
    paddingVertical: 10,
    paddingHorizontal: 40,
  },
  backText: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#181c24",
  },
});
