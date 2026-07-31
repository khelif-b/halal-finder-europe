// app/duas/shia-rattrapage.tsx
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import {
  shiaRattrapageTopics,
  ShiaRattrapageTopic,
} from "../../data/shiaRattrapageData";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ShiaRattrapage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const renderItem = ({ item }: { item: ShiaRattrapageTopic }) => {
    const handlePress = () => {
      if (item.id === "principe-general-qada") {
        router.push("/duas/shia-rattrapage-principe");
        return;
      }
      if (item.id === "rattrapage-ramadans") {
        router.push("/duas/shia-rattrapage-ramadans");
        return;
      }
      if (item.id === "compteur-rattrapage") {
        router.push("/duas/shia-rattrapage-compteur");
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

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: (insets.bottom || 20) + 80 },
          isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
        ]}
      >
        <Text style={styles.screenTitle}>Rattrapage (Qadâ')</Text>

        <FlatList
          data={shiaRattrapageTopics}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          scrollEnabled={false}
        />
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          { bottom: (insets.bottom || 20) + 8 },
        ]}
      >
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backText}>‹ Retour</Text>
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
