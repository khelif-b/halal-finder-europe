// app/publicites/index.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Image,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  updateDoc,
  increment,
} from "firebase/firestore";
import { db } from "../../firebaseConfig";
import { Video, ResizeMode } from "expo-av";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTranslation } from "react-i18next";

type AdItem = {
  id: string;
  title: string;
  description?: string;
  type: "image" | "video";
  mediaUrl: string;
  active: boolean;
  priority?: number;
  externalLink?: string;
  scope?: "national" | "departement";
  departementCode?: string | null;
  vueCount?: number;
};

const STORAGE_KEY_LAST_INDEX = "ads:lastIndex";
const INITIAL_COUNTDOWN = 15;

export default function PublicitesScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const [ads, setAds] = useState<AdItem[]>([]);
  const [currentAd, setCurrentAd] = useState<AdItem | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [backEnabled, setBackEnabled] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number>(INITIAL_COUNTDOWN);

  const fetchAndSelectAd = async () => {
    try {
      setLoading(true);
      setError(null);

      const adsRef = collection(db, "ads");
      const qAds = query(adsRef, where("active", "==", true));
      const snap = await getDocs(qAds);

      const items: AdItem[] = [];
      snap.forEach((docSnap) => {
        const data = docSnap.data();

        const item: AdItem = {
          id: docSnap.id,
          title: (data.title as string) || "",
          description: data.description as string | undefined,
          type: (data.type as "image" | "video") || "image",
          mediaUrl: (data.mediaUrl as string) || "",
          active: Boolean(data.active),
          priority:
            typeof data.priority === "number"
              ? (data.priority as number)
              : undefined,
          externalLink: data.externalLink as string | undefined,
          scope: data.scope as "national" | "departement" | undefined,
          departementCode: data.departementCode as string | null | undefined,
          vueCount:
            typeof data.vueCount === "number" ? (data.vueCount as number) : 0,
        };

        items.push(item);
      });

      if (items.length === 0) {
        setAds([]);
        setCurrentAd(null);
        return;
      }

      items.sort((a, b) => {
        const pa = a.priority ?? 9999;
        const pb = b.priority ?? 9999;
        return pa - pb;
      });

      setAds(items);

      const storedIndexStr = await AsyncStorage.getItem(
        STORAGE_KEY_LAST_INDEX
      );
      let lastIndex = 0;
      if (storedIndexStr !== null) {
        const parsed = Number(storedIndexStr);
        if (!Number.isNaN(parsed) && parsed >= 0) {
          lastIndex = parsed;
        }
      }

      const nextIndex = (lastIndex + 1) % items.length;
      const ad = items[nextIndex];

      setCurrentAd(ad);

      await AsyncStorage.setItem(STORAGE_KEY_LAST_INDEX, String(nextIndex));

      try {
        const adRef = doc(db, "ads", ad.id);
        await updateDoc(adRef, {
          vueCount: increment(1),
        });
      } catch (incErr) {
        console.warn("Impossible d'incrémenter vueCount:", incErr);
      }
    } catch (e: any) {
      console.error("Erreur chargement pubs:", e);
      setError(t("ads.error_loading"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAndSelectAd();
  }, []);

  useEffect(() => {
    if (!currentAd) {
      setBackEnabled(true);
      setCountdown(0);
      return;
    }

    setBackEnabled(false);
    setCountdown(INITIAL_COUNTDOWN);

    const intervalId = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setBackEnabled(true);
          clearInterval(intervalId);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(intervalId);
    };
  }, [currentAd?.id]);

  const handleBack = () => {
    if (!backEnabled) return;
    router.back();
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#32A852" />
        <Text style={styles.loadingText}>{t("ads.loading")}</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchAndSelectAd}>
          <Text style={styles.retryButtonText}>{t("ads.retry")}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.retryButton, { marginTop: 8 }]}
          onPress={handleBack}
        >
          <Text style={styles.retryButtonText}>{t("common.back")}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!currentAd) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>{t("ads.empty")}</Text>
        <TouchableOpacity
          style={[styles.retryButton, { marginTop: 8 }]}
          onPress={handleBack}
        >
          <Text style={styles.retryButtonText}>{t("common.back")}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isVideo = currentAd.type === "video";
  const hasDescription =
    !!currentAd.description && currentAd.description.trim().length > 0;

  return (
    <View style={styles.fullscreenContainer}>
      <View
        style={[
          styles.topBar,
          isTablet && { maxWidth: 720, alignSelf: "center", width: "100%" },
        ]}
      >
        <Text style={styles.topTitle} numberOfLines={2}>
          {currentAd.title}
        </Text>

        {hasDescription && (
          <Text style={styles.topDescription} numberOfLines={2}>
            {currentAd.description}
          </Text>
        )}
      </View>

      <View style={styles.mediaContainer}>
        {isVideo ? (
          <Video
            source={{ uri: currentAd.mediaUrl }}
            style={styles.media}
            resizeMode={ResizeMode.CONTAIN}
            useNativeControls
            shouldPlay
            isLooping
          />
        ) : (
          <Image
            source={{ uri: currentAd.mediaUrl }}
            style={styles.media}
            resizeMode="contain"
          />
        )}
      </View>

      <View
        style={[
          styles.overlayBottom,
          isTablet && { maxWidth: 720, alignSelf: "center", width: "100%" },
        ]}
      >
        <View style={styles.thanksContainer}>
          <Text style={styles.thanksText}>{t("ads.thanksText")}</Text>
          {!backEnabled && (
            <Text style={styles.countdownText}>
              {t("ads.countdown", { seconds: countdown })}
            </Text>
          )}
        </View>

        <TouchableOpacity
          onPress={handleBack}
          disabled={!backEnabled}
          style={[
            styles.backButton,
            !backEnabled && styles.backButtonDisabled,
          ]}
        >
          <Text style={styles.backButtonText}>
            {backEnabled ? t("common.back") : t("ads.backBlocked")}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fullscreenContainer: {
    flex: 1,
    backgroundColor: "#000",
  },
  topBar: {
    minHeight: 80,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    justifyContent: "flex-start",
    backgroundColor: "rgba(0,0,0,0.8)",
  },
  topTitle: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 8,
  },
  topDescription: {
    color: "#DDD",
    fontSize: 13,
    marginTop: 4,
  },
  mediaContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  media: {
    width: "100%",
    height: "100%",
  },
  overlayBottom: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "rgba(0,0,0,0.8)",
  },
  thanksContainer: {
    flex: 1,
    marginRight: 8,
  },
  thanksText: {
    color: "#FFF",
    fontSize: 11,
    textAlign: "left",
  },
  countdownText: {
    color: "#FFF",
    fontSize: 11,
    marginTop: 2,
  },
  backButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#FFD700",
  },
  backButtonDisabled: {
    backgroundColor: "#777",
  },
  backButtonText: {
    color: "#000",
    fontWeight: "600",
    fontSize: 14,
  },
  center: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  loadingText: {
    marginTop: 12,
    color: "#f5f5f5",
    fontSize: 14,
  },
  errorText: {
    color: "#FF6B6B",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 12,
  },
  retryButton: {
    backgroundColor: "#FFD700",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  retryButtonText: {
    fontWeight: "bold",
    color: "#181c24",
  },
  emptyText: {
    color: "#f5f5f5",
    fontSize: 14,
    textAlign: "center",
  },
});
