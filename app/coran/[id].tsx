// app/coran/[id].tsx
import { Audio } from "expo-av";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useMemo,
} from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  FlatList,
  I18nManager,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
  Share,
} from "react-native";
import { useAds } from "../../context/AdsContext";

type QuranApiVerse = {
  id: number;
  verseNumber: number;
  text: string;
};

type QuranApiSurahResponse = {
  id: number;
  name: string;
  transliteration?: string;
  translation?: string;
  totalVerses: number;
  revelationType?: string;
  verses: QuranApiVerse[];
};

const buildSurahUrl = (id: string) => {
  if (Platform.OS === "web") {
    return `https://api.alquran.cloud/v1/surah/${id}/ar.alafasy`;
  }
  return `https://alquran-api.pages.dev/api/quran/surah/${id}?lang=ar`;
};

export default function SurahDetailScreen() {
  const router = useRouter();
  const { id, reciter } =
    useLocalSearchParams<{ id: string; reciter?: string }>();
  const { t } = useTranslation();
  const { setAdsEnabled } = useAds();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const [data, setData] = useState<QuranApiSurahResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const soundRef = useRef<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  const surahId = id ? Number(id) : null;

  // Récitateur sélectionné (valeur par défaut si le paramètre n'est pas présent)
  const reciterId =
    reciter && typeof reciter === "string" && reciter.length > 0
      ? reciter
      : "ar.alafasy";

  // Label lisible du réciteur
  const reciterLabel = useMemo(() => {
    if (reciterId === "ar.alafasy") return "Mishary Alafasy";
    if (reciterId === "ar.abdulbasitmujawwad") return "Abdulbasit (Mujawwad)";
    if (reciterId === "ar.abdullahbasfar") return "Abdullah Basfar";
    return reciterId;
  }, [reciterId]);

  useEffect(() => {
    setAdsEnabled(false);
  }, [setAdsEnabled]);

  useEffect(() => {
    I18nManager.allowRTL(true);
    I18nManager.forceRTL(true);
  }, []);

  useEffect(() => {
    async function fetchSurah() {
      try {
        if (!id) return;
        setLoading(true);
        setError(null);

        const url = buildSurahUrl(id);
        const response = await fetch(url);

        if (!response.ok) {
          throw new Error(`Failed to fetch surah (status ${response.status})`);
        }

        if (Platform.OS === "web") {
          const json = await response.json();
          const raw = json.data;

          const mapped: QuranApiSurahResponse = {
            id: raw.number,
            name: raw.name,
            transliteration: raw.englishName,
            totalVerses: raw.numberOfAyahs,
            verses: raw.ayahs.map((a: any, idx: number) => ({
              id: a.number,
              verseNumber: a.numberInSurah ?? idx + 1,
              text: a.text,
            })),
          };
          setData(mapped);
        } else {
          const json = (await response.json()) as QuranApiSurahResponse;
          setData(json);
        }
      } catch (err: any) {
        setError(err?.message || "Unknown error");
      } finally {
        setLoading(false);
      }
    }

    fetchSurah();
  }, [id]);

  useEffect(() => {
    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync();
        soundRef.current = null;
      }
    };
  }, []);

  const renderVerse = ({ item }: { item: QuranApiVerse }) => (
    <View style={styles.verseContainer}>
      <Text style={styles.verseNumber}>{item.verseNumber}</Text>
      <Text style={styles.verseText}>{item.text}</Text>
    </View>
  );

  const renderBasmala = () => {
    if (!surahId || surahId === 9) return null;

    return (
      <View
        style={[
          styles.basmalaOuter,
          isTablet && { alignItems: "center" },
        ]}
      >
        <View
          style={[
            styles.basmalaContainer,
            isTablet && { maxWidth: 720, width: "100%" },
          ]}
        >
          <Text style={styles.basmalaText}>
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </Text>
        </View>
      </View>
    );
  };

  // URL audio dépend du réciteur (CDN islamic.network)
  const getSurahAudioUrl = useCallback(() => {
    if (!surahId) return null;
    return `https://cdn.islamic.network/quran/audio-surah/128/${reciterId}/${surahId}.mp3`;
  }, [surahId, reciterId]);

  const toggleAudio = useCallback(async () => {
    try {
      setAudioError(null);

      if (soundRef.current) {
        const status = await soundRef.current.getStatusAsync();

        if (status.isLoaded && status.isPlaying) {
          await soundRef.current.pauseAsync();
          setIsPlaying(false);
          return;
        }

        if (status.isLoaded && !status.isPlaying) {
          await soundRef.current.playAsync();
          setIsPlaying(true);
          return;
        }
      }

      if (soundRef.current) {
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }

      const url = getSurahAudioUrl();
      if (!url) {
        setAudioError("URL audio indisponible pour cette sourate.");
        return;
      }

      const { sound } = await Audio.Sound.createAsync(
        { uri: url },
        { shouldPlay: true }
      );

      soundRef.current = sound;
      setIsPlaying(true);

      sound.setOnPlaybackStatusUpdate((status) => {
        if (!status.isLoaded) return;
        if (status.didJustFinish) {
          setIsPlaying(false);
        }
      });
    } catch (err: any) {
      setAudioError("Erreur lors de la lecture audio.");
      setIsPlaying(false);
    }
  }, [getSurahAudioUrl]);

  // ------- PARTAGE DE LA SOURATE -------
  const handleShare = useCallback(async () => {
    if (!data || !surahId) return;

    // Texte arabe de toutes les ayat
    const arabicVerses = data.verses
      .map((v) => `${v.verseNumber}. ${v.text}`)
      .join("\n");

    // URL audio directe: écoutable dans un navigateur même sans l'app [web:136]
    const audioUrl = getSurahAudioUrl();

    // Lien profond vers l’app (ouvrira directement la sourate si l’app est installée) [web:164]
    const deepLink = `halalvibe://coran/${surahId}?reciter=${encodeURIComponent(
      reciterId
    )}`;

    // Liens stores
    const androidStoreUrl =
      "https://play.google.com/store/apps/details?id=com.kbeghri.halalfinder.android";
    const iosStoreUrl =
      "https://apps.apple.com/fr/app/halal-vibe/id6758450862";

    const messageLines = [
      `${data.name} (${data.transliteration || ""})`,
      "",
      arabicVerses,
    ];

    if (audioUrl) {
      messageLines.push(
        "",
        "Écouter cette sourate (sans installer l'application) :",
        audioUrl
      );
    }

    messageLines.push(
      "",
      "Ouvrir cette sourate dans l'application Halal Vibe (si installée) :",
      deepLink,
      "",
      "Télécharger l'application Halal Vibe :",
      `• Android : ${androidStoreUrl}`,
      `• iOS : ${iosStoreUrl}`,
      "",
      "Envoyé depuis l'application Halal Vibe"
    );

    const message = messageLines.join("\n");

    try {
      await Share.share({ message });
    } catch {
      // on ignore les erreurs utilisateur (annulation, etc.)
    }
  }, [data, surahId, reciterId, getSurahAudioUrl]);
  // -------------------------------------

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#379e66" />
        <Text style={styles.loadingText}>{t("auth.loading_auth_state")}</Text>
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{t("quran.error_loading")}</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>{t("common.back")}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.pageContainer}>
      <View style={styles.headerOuter}>
        <View
          style={[
            styles.header,
            isTablet && { maxWidth: 720, width: "100%" },
          ]}
        >
          <Text style={styles.surahName}>{data.name}</Text>
          {data.transliteration ? (
            <Text style={styles.surahSubName}>{data.transliteration}</Text>
          ) : null}
          <Text style={styles.surahMeta}>{data.totalVerses} ayat</Text>

          {/* Boutons audio + partage */}
          <View style={styles.headerButtonsRow}>
            <TouchableOpacity style={styles.audioButton} onPress={toggleAudio}>
              <Text style={styles.audioButtonText}>
                {isPlaying ? "⏸ Pause" : "▶ Lecture"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
              <Text style={styles.shareButtonText}>Partager</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.reciterInfo}>
            Récitateur : {reciterLabel}
          </Text>
          {audioError && (
            <Text style={styles.audioErrorText}>{audioError}</Text>
          )}
        </View>
      </View>

      {renderBasmala()}

      <FlatList
        data={data.verses}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderVerse}
        contentContainerStyle={[
          styles.listContent,
          isTablet && {
            maxWidth: 720,
            width: "100%",
            alignSelf: "center",
          },
        ]}
      />

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>{t("common.back")}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pageContainer: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
  },
  headerOuter: {
    alignItems: "center",
  },
  header: {
    paddingTop: 18,
    paddingBottom: 10,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  surahName: {
    fontSize: 24,
    fontWeight: "800",
    color: "#2d3352",
    marginBottom: 4,
  },
  surahSubName: {
    fontSize: 16,
    color: "#555",
    marginBottom: 4,
  },
  surahMeta: {
    fontSize: 14,
    color: "#379e66",
    marginBottom: 6,
  },
  headerButtonsRow: {
    flexDirection: "row",
    marginTop: 4,
    gap: 8,
  },
  audioButton: {
    backgroundColor: "#379e66",
    paddingHorizontal: 24,
    paddingVertical: 8,
    borderRadius: 20,
  },
  audioButtonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
  shareButton: {
    backgroundColor: "#FFD700",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  shareButtonText: {
    color: "#181c24",
    fontSize: 14,
    fontWeight: "700",
  },
  reciterInfo: {
    marginTop: 4,
    fontSize: 13,
    color: "#555",
    textAlign: "center",
  },
  audioErrorText: {
    marginTop: 4,
    fontSize: 12,
    color: "#b71c1c",
    textAlign: "center",
  },
  basmalaOuter: {
    alignItems: "flex-start",
  },
  basmalaContainer: {
    paddingHorizontal: 16,
    paddingBottom: 4,
    alignItems: "center",
    alignSelf: "stretch",
  },
  basmalaText: {
    fontSize: 22,
    color: "#111",
    textAlign: "center",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 80,
    paddingTop: 8,
  },
  verseContainer: {
    marginBottom: 14,
    backgroundColor: "#ffffff",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#379e66",
  },
  verseNumber: {
    fontSize: 14,
    color: "#379e66",
    fontWeight: "700",
    marginBottom: 4,
    textAlign: "left",
  },
  verseText: {
    fontSize: 24,
    lineHeight: 38,
    color: "#111",
    textAlign: "right",
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    backgroundColor: "rgb(222,241,237)",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 15,
    color: "#555",
  },
  errorText: {
    fontSize: 16,
    color: "#b71c1c",
    textAlign: "center",
    marginBottom: 12,
  },
  footer: {
    position: "absolute",
    bottom: 18,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  backButton: {
    backgroundColor: "#FFD700",
    paddingVertical: 10,
    paddingHorizontal: 40,
    borderRadius: 24,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#181c24",
  },
});