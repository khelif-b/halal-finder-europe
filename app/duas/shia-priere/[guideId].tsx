// app/duas/shia-priere/[guideId].tsx

import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useAds } from "../../../context/AdsContext";
import {
  PrayerGuide,
  PrayerStep,
  shiaPrayerGuides,
} from "../../../data/shiaPrayerSteps";

export default function ShiaPriereDetailScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { setAdsEnabled } = useAds();

  useEffect(() => {
    // pas de pubs sur le guide détaillé de la prière
    setAdsEnabled(false);
    return () => {
      setAdsEnabled(true);
    };
  }, [setAdsEnabled]);

  const { guideId } = useLocalSearchParams<{ guideId?: PrayerGuide["id"] }>();
  const normalizedGuideId = Array.isArray(guideId) ? guideId[0] : guideId;

  const guide = shiaPrayerGuides.find((g) => g.id === normalizedGuideId);

  const goBack = () => router.back();

  const renderStep = ({ item }: { item: PrayerStep }) => (
    <View style={styles.card}>
      <Text style={styles.stepTitle}>{item.titleFr}</Text>
      <Image source={item.image} style={styles.stepImage} resizeMode="contain" />
      <Text style={styles.stepDescription}>{item.descriptionFr}</Text>
      <Text style={styles.stepCaption}>{item.captionFr}</Text>
    </View>
  );

  if (!guide) {
    return (
      <View style={styles.page}>
        <View style={styles.center}>
          <Text style={styles.errorText}>
            Aucune prière trouvée pour ce guide.
          </Text>
          <TouchableOpacity style={styles.backBtn} onPress={goBack}>
            <Text style={styles.backText}>
              {t("restaurants.back", "Retour")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>{guide.titleFr}</Text>

        <TouchableOpacity style={styles.guideBtn} activeOpacity={0.7}>
          <Text style={styles.guideBtnText}>Guide visuel</Text>
        </TouchableOpacity>

        <FlatList
          data={[...guide.steps].sort((a, b) => a.order - b.order)}
          keyExtractor={(item) => item.id}
          renderItem={renderStep}
          scrollEnabled={false}
          contentContainerStyle={styles.listContent}
        />

        <View style={{ height: 80 }} />
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.backBtn} onPress={goBack}>
          <Text style={styles.backText}>
            {t("restaurants.back", "Retour")}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "rgb(222,241,237)" },
  scrollContainer: { padding: 16, paddingBottom: 100 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  errorText: {
    fontSize: 16,
    color: "#b91c1c",
    marginBottom: 16,
    textAlign: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#181c24",
    textAlign: "center",
    marginTop: 24,
    marginBottom: 10,
  },
  guideBtn: {
    alignSelf: "center",
    backgroundColor: "#FFD700",
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginBottom: 12,
  },
  guideBtnText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#181c24",
  },
  listContent: { paddingBottom: 8 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#d0d7de",
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1a2132",
    marginBottom: 6,
  },
  stepImage: {
    width: "100%",
    height: 200,
    marginBottom: 8,
    borderRadius: 8,
    backgroundColor: "#f3f4f6",
  },
  stepDescription: {
    fontSize: 13,
    color: "#29404e",
    marginBottom: 6,
  },
  stepCaption: {
    fontSize: 13,
    color: "#111827",
    lineHeight: 20,
  },
  footer: {
    position: "absolute",
    bottom: 20,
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
