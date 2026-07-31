// app/duas/shia-imams.tsx
import * as Clipboard from "expo-clipboard";
import { useRouter } from "expo-router";
import React from "react";
import { useTranslation } from "react-i18next";
import {
  Alert,
  FlatList,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAds } from "../../context/AdsContext";
import { ShiaImam, shiaImams } from "../../data/shiaImamsData";

export default function ShiaImamsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { setAdsEnabled } = useAds();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  React.useEffect(() => {
    setAdsEnabled(false);
  }, [setAdsEnabled]);

  const goBack = () => router.back();

  const copyFr = async (item: ShiaImam) => {
    const frParts = [
      item.nameFr,
      item.titleFr,
      item.yearsFr,
      item.summaryFr,
      item.detailFr,
    ].filter(Boolean);
    const fr = frParts.join("\n\n");

    if (!fr.trim()) {
      Alert.alert("Info", "Texte FR indisponible.");
      return;
    }
    await Clipboard.setStringAsync(fr);
    Alert.alert(
      "Copié",
      "Texte français de cet Imam copié dans le presse-papiers."
    );
  };

  const copyAr = async (item: ShiaImam) => {
    const ar = item.nameAr ?? "";
    if (!ar.trim()) {
      Alert.alert("Info", "Texte arabe indisponible.");
      return;
    }
    await Clipboard.setStringAsync(ar);
    Alert.alert(
      "Copié",
      "Nom arabe de cet Imam copié dans le presse-papiers."
    );
  };

  const shareImam = async (item: ShiaImam) => {
    const title = `Imam ${item.order} - ${item.nameFr ?? ""}`.trim();
    const meta = [item.titleFr, item.yearsFr].filter(Boolean).join(" – ");
    const frText = [item.summaryFr, item.detailFr]
      .filter(Boolean)
      .join("\n\n");
    const ar = item.nameAr ?? "";

    const parts = [title, meta, ar, frText].filter(
      (p) => p && p.toString().trim().length > 0
    );

    const signature =
      "\n\nPartagé depuis l’application Halal Vibe Europe disponible sur Android et Apple.";
    const message = parts.join("\n\n") + signature;

    if (!message.trim()) {
      Alert.alert("Info", "Rien à partager pour cet Imam.");
      return;
    }

    try {
      await Share.share({ message });
    } catch (e) {
      console.error("Erreur partage:", e);
      Alert.alert("Erreur", "Impossible de partager ces informations.");
    }
  };

  const renderItem = ({ item }: { item: ShiaImam }) => (
    <View style={styles.card}>
      <Text style={styles.imamOrder}>Imam {item.order}</Text>
      <Text style={styles.imamName}>{item.nameFr}</Text>
      {item.nameAr ? (
        <Text style={styles.imamNameAr}>{item.nameAr}</Text>
      ) : null}
      {item.titleFr || item.yearsFr ? (
        <Text style={styles.imamMeta}>
          {[item.titleFr, item.yearsFr].filter(Boolean).join(" – ")}
        </Text>
      ) : null}
      <Text style={styles.imamSummary}>{item.summaryFr}</Text>
      {item.detailFr ? (
        <Text style={styles.imamDetail}>{item.detailFr}</Text>
      ) : null}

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
          onPress={() => shareImam(item)}
        >
          <Text style={styles.actionText}>Partager</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContainer,
          { paddingBottom: (insets.bottom || 20) + 80 },
          isTablet && { maxWidth: 720, alignSelf: "center", width: "100%" },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Les 12 Imams</Text>

        <View style={styles.prefaceBox}>
          <Text style={styles.prefaceText}>
            Brève présentation des douze Imams selon la tradition ja&apos;farite
            : des guides spirituels et juridiques, héritiers de la science du
            Prophète et de sa Famille.
          </Text>
        </View>

        <FlatList
          data={[...shiaImams].sort((a, b) => a.order - b.order)}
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
          { bottom: (insets.bottom || 20) + 8 },
        ]}
      >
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
  page: {
    flex: 1,
    backgroundColor: "#181c24",
  },
  scrollContainer: {
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFD700",
    textAlign: "center",
    marginTop: 40,
    marginBottom: 16,
  },
  prefaceBox: {
    backgroundColor: "#262b36",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#3a3f4b",
    marginBottom: 16,
  },
  prefaceText: {
    fontSize: 14,
    color: "#f5f5f5",
  },
  listContent: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "#262b36",
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#3a3f4b",
  },
  imamOrder: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFD700",
    marginBottom: 2,
  },
  imamName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFD700",
  },
  imamNameAr: {
    fontSize: 18,
    textAlign: "right",
    color: "#f5f5f5",
    marginBottom: 2,
  },
  imamMeta: {
    fontSize: 12,
    color: "#FFD700",
    marginBottom: 4,
  },
  imamSummary: {
    fontSize: 13,
    color: "#f5f5f5",
    marginBottom: 8,
  },
  imamDetail: {
    fontSize: 12,
    color: "#f5f5f5",
    lineHeight: 18,
    marginTop: 4,
  },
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
