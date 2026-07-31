// app/jeux/index.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

const GamesHomeScreen: React.FC = () => {
  const router = useRouter();
  const [isDark, setIsDark] = useState(false);

  const bgColor = isDark ? "#121212" : "#f5f5f5";
  const cardColor = isDark ? "#1f1f1f" : "#ffffff";
  const borderColor = isDark ? "#333333" : "#dddddd";
  const textColor = isDark ? "#f5f5f5" : "#111111";
  const subTextColor = isDark ? "#cccccc" : "#555555";

  const toggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: bgColor }]}
      edges={["top", "left", "right", "bottom"]}
    >
      <View style={[styles.container, { backgroundColor: bgColor }]}>
        <View
          style={[
            styles.header,
            { backgroundColor: cardColor, borderBottomColor: borderColor },
          ]}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.headerLeft}
          >
            <Text style={[styles.backText, { color: textColor }]}>Retour</Text>
          </TouchableOpacity>

          <Text style={[styles.headerTitle, { color: textColor }]}>
            Jeux et Apprendre le Coran
          </Text>

          <TouchableOpacity onPress={toggleTheme} style={styles.headerRight}>
            <Text style={[styles.darkModeText, { color: textColor }]}>
              {isDark ? "Mode clair" : "Mode sombre"}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          style={{ backgroundColor: bgColor }}
        >
          <Text style={[styles.introText, { color: subTextColor }]}>
            Choisis un jeu pour apprendre et t’amuser.
          </Text>

          {/* Nouveau libellé : énigmes autour des histoires du Coran */}
          <TouchableOpacity
            style={[
              styles.gameItem,
              { backgroundColor: cardColor, borderColor: borderColor },
            ]}
            onPress={() => router.push("/jeux/wisdom-game")}
          >
            <Text style={[styles.gameTitle, { color: textColor }]}>
              Histoires du Coran – Énigmes
            </Text>
            <Text style={[styles.gameSubtitle, { color: subTextColor }]}>
              Devine les prophètes, les événements et les sagesses à partir
              d’indices tirés du Coran.
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.gameItem,
              { backgroundColor: cardColor, borderColor: borderColor },
            ]}
            onPress={() => router.push("/jeux/quiz-islam")}
          >
            <Text style={[styles.gameTitle, { color: textColor }]}>
              Quiz Islam
            </Text>
            <Text style={[styles.gameSubtitle, { color: subTextColor }]}>
              Questions simples sur la foi, le Coran et l’histoire.
            </Text>
          </TouchableOpacity>

          {/* Jeu : Apprendre le Coran */}
          <TouchableOpacity
            style={[
              styles.gameItem,
              { backgroundColor: cardColor, borderColor: borderColor },
            ]}
            onPress={() => router.push("/jeux/apprendre-le-coran")}
          >
            <Text style={[styles.gameTitle, { color: textColor }]}>
              Apprendre le Coran
            </Text>
            <Text style={[styles.gameSubtitle, { color: subTextColor }]}>
              Sourate 1 et sourates 90 à 114.
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default GamesHomeScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    alignItems: "center",
  },
  headerLeft: {
    paddingRight: 8,
    paddingVertical: 4,
  },
  backText: {
    fontSize: 14,
    fontWeight: "600",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "700",
  },
  headerRight: {
    paddingLeft: 8,
    paddingVertical: 4,
  },
  darkModeText: {
    fontSize: 12,
    fontWeight: "500",
  },
  content: {
    padding: 16,
  },
  introText: {
    fontSize: 14,
    marginBottom: 16,
  },
  gameItem: {
    marginBottom: 12,
    padding: 14,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
  gameTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  gameSubtitle: {
    fontSize: 13,
  },
});