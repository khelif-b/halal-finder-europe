// app/duas/shia-jurisprudence.tsx
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAds } from "../../context/AdsContext";
import {
  ShiaFiqhTopic,
  shiaJurisprudenceTopics,
} from "../../data/shiaJurisprudenceData";

export default function ShiaJurisprudence() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setAdsEnabled } = useAds();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  useEffect(() => {
    // pas de pubs sur l'écran de jurisprudence chiite
    setAdsEnabled(false);
  }, [setAdsEnabled]);

  const renderItem = ({ item }: { item: ShiaFiqhTopic }) => {
    const handlePress = () => {
      if (item.id === "purification") {
        router.push("/duas/shia-purification");
        return;
      }
      if (item.id === "prayer-intro-foundations") {
        router.push("/duas/shia-priere-index");
        return;
      }
      if (item.id === "zakat-khoms") {
        router.push("/duas/shia-zakat-khoms");
        return;
      }
      if (item.id === "fasting-ramadan") {
        router.push("/duas/shia-fasting-ramadan");
        return;
      }
      if (item.id === "hajj-umrah") {
        router.push("/duas/shia-hajj-umrah");
        return;
      }
    };

    return (
      <TouchableOpacity style={styles.card} onPress={handlePress}>
        <Text style={styles.cardTitle}>{item.titleFr}</Text>
        <Text style={styles.cardSummary}>{item.summaryFr}</Text>
      </TouchableOpacity>
    );
  };

  const goBack = () => router.back();

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: (insets.bottom || 16) + 72 },
          isTablet && { maxWidth: 720, alignSelf: "center", width: "100%" },
        ]}
      >
        <Text style={styles.screenTitle}>Jurisprudence (fiqh chiite)</Text>

        <FlatList
          data={shiaJurisprudenceTopics}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          scrollEnabled={false}
        />
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          { bottom: (insets.bottom || 0) + 12 },
        ]}
      >
        <TouchableOpacity style={styles.backBtn} onPress={goBack}>
          <Text style={styles.backText}>‹ Retour</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.updateBtn} onPress={() => {}}>
          <Text style={styles.updateText}>Mise à jour</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#181c24",
  },
  scrollContent: {
    padding: 16,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFD700",
    marginTop: 40,
    marginBottom: 12,
    textAlign: "center",
  },
  card: {
    backgroundColor: "#262b36",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#FFD700",
    marginBottom: 6,
  },
  cardSummary: {
    fontSize: 14,
    color: "#f5f5f5",
    lineHeight: 20,
  },
  bottomBar: {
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
  updateBtn: {
    backgroundColor: "#23293b",
    paddingVertical: 8,
    paddingHorizontal: 22,
    borderRadius: 22,
  },
  updateText: {
    fontWeight: "bold",
    fontSize: 14,
    color: "#FFD700",
  },
});
