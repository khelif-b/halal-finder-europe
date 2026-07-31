// app/duas/shia-tasbih.tsx
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Alert,
  Share,
  RefreshControl,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import {
  shiaTasbihItems,
  ShiaTasbihItem,
} from "../../data/shiaTasbihData";
import * as Clipboard from "expo-clipboard";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ShiaTasbihScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const [refreshing, setRefreshing] = useState(false);

  const goBack = () => router.back();

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 600);
  }, []);

  const copyFr = async (item: ShiaTasbihItem) => {
    const fr = item.explanationFr;
    if (!fr) {
      Alert.alert("Info", "Texte FR indisponible.");
      return;
    }
    await Clipboard.setStringAsync(fr);
    Alert.alert("Copié", "Texte français copié dans le presse-papiers.");
  };

  const copyAr = async (item: ShiaTasbihItem) => {
    const ar = item.arabic;
    if (!ar) {
      Alert.alert("Info", "Texte arabe indisponible.");
      return;
    }
    await Clipboard.setStringAsync(ar);
    Alert.alert("Copié", "Texte arabe copié dans le presse-papiers.");
  };

  const shareDua = async (item: ShiaTasbihItem) => {
    const title = item.titleFr ?? "";
    const fr = item.explanationFr ?? "";
    const ar = item.arabic ?? "";
    const parts = [title, fr, ar].filter(Boolean);
    const signature =
      "\n\nPartagé depuis l’application Halal Finder Europe disponible sur Android et Apple.";
    const message = parts.join("\n\n") + signature;

    if (!message.trim()) {
      Alert.alert("Info", "Rien à partager pour ce dhikr.");
      return;
    }

    try {
      await Share.share({ message });
    } catch (e) {
      console.error("Erreur partage:", e);
      Alert.alert("Erreur", "Impossible de partager ce dhikr.");
    }
  };

  const renderItem = ({ item }: { item: ShiaTasbihItem }) => (
    <View style={styles.card}>
      <Text style={styles.topicTitle}>{item.titleFr}</Text>
      {item.arabic ? (
        <Text style={styles.arabic}>{item.arabic}</Text>
      ) : null}
      {item.transliteration ? (
        <Text style={styles.translit}>{item.transliteration}</Text>
      ) : null}
      <Text style={styles.topicSummary}>{item.explanationFr}</Text>

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => copyFr(item)}
        >
          <Text style={styles.actionText}>Copier FR</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => copyAr(item)}
        >
          <Text style={styles.actionText}>Copier AR</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => shareDua(item)}
        >
          <Text style={styles.actionText}>Partager</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.page}>
      <View style={{ alignItems: "center", marginTop: 8, marginBottom: 4 }}>
        <TouchableOpacity
          style={styles.refreshBtn}
          onPress={onRefresh}
          disabled={refreshing}
        >
          <Text style={styles.refreshText}>Mise à jour</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContainer,
          { paddingBottom: (insets.bottom || 16) + 72 },
          isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
        ]}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Text style={styles.title}>Tasbih et dhikr</Text>

        <View style={styles.prefaceBox}>
          <Text style={styles.prefaceText}>
            Quelques formules simples de rappel (dhikr) issues de la tradition
            ja‘farite, à répéter au quotidien avec présence du cœur.
          </Text>
        </View>

        <FlatList
          data={shiaTasbihItems}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          scrollEnabled={false}
          contentContainerStyle={styles.listContent}
        />

        <View style={{ height: 40 }} />
      </ScrollView>

      <View
        style={[
          styles.footer,
          { bottom: (insets.bottom || 0) + 12 },
        ]}
      >
        <TouchableOpacity style={styles.backBtn} onPress={goBack}>
          <Text style={styles.backText}>
            {t("restaurants.back", "Retour")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.refreshFooterBtn}
          onPress={onRefresh}
          disabled={refreshing}
        >
          <Text style={styles.refreshFooterText}>Mise à jour</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "rgb(222,241,237)" },
  scrollContainer: { padding: 16 },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#181c24",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 10,
  },
  prefaceBox: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#d0d7de",
    marginBottom: 16,
  },
  prefaceText: { fontSize: 14, color: "#29404e" },
  listContent: { paddingBottom: 20 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#d0d7de",
  },
  topicTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1a2132",
    marginBottom: 4,
  },
  arabic: {
    fontSize: 18,
    textAlign: "right",
    color: "#111",
    marginBottom: 4,
  },
  translit: {
    fontSize: 14,
    fontStyle: "italic",
    color: "#555",
    marginBottom: 4,
  },
  topicSummary: { fontSize: 13, color: "#29404e" },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 8,
  },
  actionBtn: {
    backgroundColor: "#FFD700",
    borderRadius: 18,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginLeft: 6,
  },
  actionText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#181c24",
  },
  refreshBtn: {
    backgroundColor: "#23293b",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  refreshText: {
    color: "#FFD700",
    fontWeight: "bold",
    fontSize: 13,
  },
  footer: {
    position: "absolute",
    left: 16,
    right: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  backBtn: {
    backgroundColor: "#FFD700",
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 28,
  },
  backText: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#181c24",
  },
  refreshFooterBtn: {
    backgroundColor: "#23293b",
    paddingVertical: 8,
    paddingHorizontal: 22,
    borderRadius: 22,
  },
  refreshFooterText: {
    color: "#FFD700",
    fontWeight: "bold",
    fontSize: 14,
  },
});
