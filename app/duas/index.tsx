// app/duas/index.tsx
import * as Clipboard from "expo-clipboard";
import { useLocalSearchParams, useRouter } from "expo-router";
import { collection, getDocs, query, where } from "firebase/firestore";
import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAds } from "../../context/AdsContext";
import { db } from "../../firebaseConfig";

type Dua = {
  id: string;
  context: string;
  active: boolean;
  order: number;
  text: {
    ar?: string;
    fr?: string;
  };
  transliteration?: {
    fr?: string;
  };
  reference?: string;
  source_book?: string;
  title?: any;
  titleFr?: string;
};

type School = "sunni" | "shia" | "general";

export default function DuasIndexScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { setAdsEnabled } = useAds();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const params = useLocalSearchParams<{ context?: string; school?: string }>();
  const rawContext = params.context;
  const context =
    rawContext && rawContext !== "undefined" ? String(rawContext) : undefined;

  const rawSchool = params.school;
  const school: School =
    rawSchool === "sunni" || rawSchool === "shia" || rawSchool === "general"
      ? (rawSchool as School)
      : "general";

  console.log("DEBUG DuasIndexScreen params:", {
    rawContext,
    context,
    rawSchool,
    school,
  });

  const [duas, setDuas] = useState<Dua[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    // pas de pubs sur l’écran des duas
    setAdsEnabled(false);
  }, [setAdsEnabled]);

  const fetchDuas = useCallback(async () => {
    try {
      if (!context) {
        setDuas([]);
        return;
      }

      const colRef = collection(db, "duas");
      const filters = [where("context", "==", context)];

      if (
        context === "duas_diverses" ||
        context === "duas_quotidiennes" ||
        context === "tasbih" ||
        context === "programmes" ||
        context === "programmes_autres"
      ) {
        if (school === "general") {
          filters.push(where("category", "==", "general"));
        } else if (school === "sunni") {
          filters.push(where("category", "==", "sunnite"));
        } else if (school === "shia") {
          filters.push(where("category", "==", "jafarite"));
        }
      }

      console.log("DEBUG DuasIndexScreen query filters:", {
        context,
        school,
        filtersCount: filters.length,
      });

      const qRef = query(colRef, ...filters);
      const snap = await getDocs(qRef);

      const items: Dua[] = [];
      snap.forEach((docSnap) => {
        const data = docSnap.data() as any;
        items.push({
          id: docSnap.id,
          context: data.context,
          active: data.active ?? true,
          order: data.order ?? 0,
          text: data.text ?? {},
          transliteration: data.transliteration,
          reference: data.reference,
          source_book: data.source_book,
          title: data.title,
          titleFr: data.titleFr,
        });
      });

      items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      setDuas(items);
      console.log("DEBUG DuasIndexScreen loaded duas:", items.length);
    } catch (e) {
      console.error("Erreur chargement duas:", e);
      Alert.alert(t("duas_common.error_title"), t("duas_common.error_body"));
      setDuas([]);
    }
  }, [context, school, t]);

  const loadInitial = useCallback(async () => {
    setLoading(true);
    await fetchDuas();
    setLoading(false);
  }, [fetchDuas]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchDuas();
    setRefreshing(false);
  }, [fetchDuas]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const copyFr = async (dua: Dua) => {
    const fr = dua.text?.fr;
    if (!fr) {
      Alert.alert(t("duas_common.info_title"), t("duas_common.no_text_fr"));
      return;
    }
    await Clipboard.setStringAsync(fr);
    Alert.alert(t("duas_common.copied_title"), t("duas_common.copied_fr"));
  };

  const copyAr = async (dua: Dua) => {
    const ar = dua.text?.ar;
    if (!ar) {
      Alert.alert(t("duas_common.info_title"), t("duas_common.no_text_ar"));
      return;
    }
    await Clipboard.setStringAsync(ar);
    Alert.alert(t("duas_common.copied_title"), t("duas_common.copied_ar"));
  };

  const shareDua = async (dua: Dua) => {
    const fr = dua.text?.fr ?? "";
    const ar = dua.text?.ar ?? "";
    const ref = dua.reference ? `\n\n${dua.reference}` : "";
    const signature = "\n\n" + t("duas_common.share_signature");
    const message = [fr, ar, ref].filter(Boolean).join("\n\n") + signature;

    if (!message.trim()) {
      Alert.alert(
        t("duas_common.info_title"),
        t("duas_common.nothing_to_share")
      );
      return;
    }

    try {
      await Share.share({ message });
    } catch (e) {
      console.error("Erreur partage:", e);
      Alert.alert(
        t("duas_common.error_title"),
        t("duas_common.share_error")
      );
    }
  };

  const goBack = () => router.back();

  const getTitle = (dua: Dua) => {
    const anyDua: any = dua;

    if (typeof anyDua.title === "string") {
      return anyDua.title;
    }

    if (anyDua.title && typeof anyDua.title === "object") {
      if (typeof anyDua.title.fr === "string") return anyDua.title.fr;
      if (typeof anyDua.title.ar === "string") return anyDua.title.ar;
    }

    if (typeof anyDua.titleFr === "string") {
      return anyDua.titleFr;
    }

    if (typeof dua.text?.fr === "string") {
      return dua.text.fr;
    }

    return "";
  };

  if (loading) {
    return (
      <View style={styles.page}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#1a2132" />
        </View>
        <View
          style={[
            styles.footer,
            { paddingBottom: (insets.bottom || 16) + 0 },
          ]}
        >
          <TouchableOpacity style={styles.backBtn} onPress={goBack}>
            <Text style={styles.backText}>{t("common.back")}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (!duas.length) {
    return (
      <View style={styles.page}>
        <View style={styles.center}>
          <Text style={styles.emptyText}>
            {t("duas_common.empty_for_context")}
          </Text>
          <Text style={styles.smallText}>
            {t("duas_common.context_received", { context: String(context) })}
          </Text>
        </View>
        <View
          style={[
            styles.footer,
            { paddingBottom: (insets.bottom || 16) + 0 },
          ]}
        >
          <TouchableOpacity style={styles.backBtn} onPress={goBack}>
            <Text style={styles.backText}>{t("common.back")}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <View style={{ alignItems: "center", marginTop: 8, marginBottom: 4 }}>
        <TouchableOpacity
          style={{
            backgroundColor: "#1a2132",
            paddingHorizontal: 16,
            paddingVertical: 6,
            borderRadius: 18,
          }}
          onPress={onRefresh}
          disabled={refreshing || loading}
        >
          <Text style={{ color: "#FFD700", fontWeight: "bold", fontSize: 13 }}>
            {t("duas_common.refresh")}
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={duas}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          isTablet && { maxWidth: 720, alignSelf: "center", width: "100%" },
        ]}
        refreshing={refreshing}
        onRefresh={onRefresh}
        renderItem={({ item }) => {
          const title = getTitle(item);
          return (
            <View style={styles.card}>
              {title ? (
                <Text style={styles.titleText}>{title}</Text>
              ) : null}

              {item.text?.ar ? (
                <Text style={styles.arText}>{item.text.ar}</Text>
              ) : null}

              {item.text?.fr ? (
                <Text style={styles.frText}>{item.text.fr}</Text>
              ) : null}

              {item.transliteration?.fr ? (
                <Text style={styles.trText}>{item.transliteration.fr}</Text>
              ) : null}

              {item.reference ? (
                <Text style={styles.refText}>{item.reference}</Text>
              ) : null}

              <View style={styles.actionsRow}>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => copyFr(item)}
                >
                  <Text style={styles.actionText}>
                    {t("duas_common.copy_fr")}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => copyAr(item)}
                >
                  <Text style={styles.actionText}>
                    {t("duas_common.copy_ar")}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => shareDua(item)}
                >
                  <Text style={styles.actionText}>
                    {t("duas_common.share")}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />

      <View
        style={[
          styles.footer,
          { paddingBottom: (insets.bottom || 16) + 0 },
        ]}
      >
        <TouchableOpacity style={styles.backBtn} onPress={goBack}>
          <Text style={styles.backText}>{t("common.back")}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#333",
    marginBottom: 8,
  },
  smallText: {
    fontSize: 12,
    color: "#666",
  },
  listContent: {
    padding: 16,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#d0d7de",
  },
  titleText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1a2132",
    marginBottom: 6,
  },
  arText: {
    fontSize: 18,
    textAlign: "right",
    color: "#111",
    marginBottom: 8,
  },
  frText: {
    fontSize: 15,
    color: "#222",
    marginBottom: 6,
  },
  trText: {
    fontSize: 14,
    color: "#555",
    fontStyle: "italic",
    marginBottom: 6,
  },
  refText: {
    fontSize: 12,
    color: "#666",
    marginBottom: 8,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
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
    paddingHorizontal: 16,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#d0d7de",
    backgroundColor: "rgb(222,241,237)",
  },
  backBtn: {
    alignSelf: "center",
    backgroundColor: "#FFD700",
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
