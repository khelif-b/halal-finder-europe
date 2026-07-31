// shia-duas-zirates-latmia-audio.tsx
import { Audio } from "expo-av";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAds } from "../../context/AdsContext";

type AudioItem = {
  id: string;
  label: string;
  url: string;
};

const AUDIO_ITEMS: AudioItem[] = [
  {
    id: "kumayl",
    label: "Dua Kumayl",
    url: "https://www.halal-finder-europe.com/audios/Dua%20Kumayl%20-%20Mula%20Ali%20Bouhamad.mp3",
  },
  {
    id: "iftitah",
    label: "Dua Al Iftitah",
    url: "https://www.halal-finder-europe.com/audios/Dua%20Iftitah.mp3",
  },
  {
    id: "tawassul",
    label: "Dua Al Tawassul",
    url: "https://www.halal-finder-europe.com/audios/Dua%20Tawasul%20Abather.mp3",
  },
  {
    id: "makarim",
    label: "Dua Makarim Al Akhlak",
    url: "https://www.halal-finder-europe.com/audios/Dua%20Makarimul%20Akhlaq.mp3",
  },
  {
    id: "baha",
    label: "Dua Al Baha",
    url: "https://www.halal-finder-europe.com/audios/Dua%20Al%20Baha.mp3",
  },
  {
    id: "ashura",
    label: "Zirate Achoura",
    url: "https://www.halal-finder-europe.com/audios/Ziyarat%20Ashura%20-%20Abathar%20Al-Halawaji%20.mp3",
  },

  // --- Nouveaux audios ---

  {
    id: "salavat-kazem",
    label: "La prière spéciale de l'Imam al-Kazem (p)",
    url: "https://www.halal-finder-europe.com/audios/salavat-makhsos-ekazem-sedqi.mp3",
  },
  {
    id: "salavat-prophete",
    label: "La prière sur le prophète (pslf)",
    url: "https://www.halal-finder-europe.com/audios/salavat-bar-payambar.mp3",
  },
  {
    id: "salavat-zahra",
    label: "La prière de Hazrat Zahra (p)",
    url: "https://www.halal-finder-europe.com/audios/salavat-hzahra-sedqi.mp3",
  },
  {
    id: "jawshan-kabir",
    label: "L'invocation de \"al-Jawchan al-Kabir\"",
    url: "https://www.halal-finder-europe.com/audios/dua-joshan-kabir_abdulreza-maash.mp3",
  },
  {
    id: "ziyarat-zahra",
    label: "La Ziarah de Hazrat Fatemah al-Zahra (p)",
    url: "https://www.halal-finder-europe.com/audios/ziyarat-hz-zahra-abazar.mp3",
  },
  {
    id: "dua-ghadir",
    label: "L'invocation de \"Ghadeer\"",
    url: "https://www.halal-finder-europe.com/audios/alghadir-farahmand.mp3",
  },
  {
    id: "dua-faraj-mahdi",
    label: "L'invocation de faraj de l'Imam Mahdi (p)",
    url: "https://www.halal-finder-europe.com/audios/azomalbala-arab03.mp3",
  },
];

type PlayerState = "idle" | "playing" | "paused";

export default function ShiaDuasZiratesLatmiaAudioScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setAdsEnabled } = useAds();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const [currentId, setCurrentId] = useState<string | null>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [playerState, setPlayerState] = useState<PlayerState>("idle");

  useEffect(() => {
    setAdsEnabled(false);

    return () => {
      if (sound) {
        sound.unloadAsync().catch(() => {});
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setAdsEnabled]);

  const loadAndPlay = async (item: AudioItem) => {
    const { sound: newSound } = await Audio.Sound.createAsync(
      { uri: item.url },
      { shouldPlay: true }
    );
    setSound(newSound);
    setCurrentId(item.id);
    setPlayerState("playing");
  };

  const handlePress = async (item: AudioItem) => {
    try {
      if (!sound || currentId !== item.id) {
        if (sound) {
          await sound.unloadAsync();
        }
        await loadAndPlay(item);
        return;
      }

      const status = await sound.getStatusAsync();

      if (status.isLoaded && status.isPlaying) {
        await sound.pauseAsync();
        setPlayerState("paused");
      } else if (status.isLoaded && !status.isPlaying) {
        await sound.playAsync();
        setPlayerState("playing");
      }
    } catch (e) {
      console.log("Erreur lecture/pause audio", e);
    }
  };

  const stopAudio = async () => {
    try {
      if (sound) {
        await sound.unloadAsync();
      }
      setSound(null);
      setCurrentId(null);
      setPlayerState("idle");
    } catch (e) {
      console.log("Erreur arrêt audio", e);
    }
  };

  return (
    <View style={styles.page}>
      <View
        style={[
          styles.container,
          { paddingBottom: (insets.bottom || 16) + 16 },
          isTablet && { maxWidth: 700, alignSelf: "center", width: "100%" },
        ]}
      >
        <Text style={styles.title}>
          Prières - duas-zirates - latmia en audio
        </Text>

        <ScrollView contentContainerStyle={styles.listContent}>
          {AUDIO_ITEMS.map((item) => {
            const isCurrent = currentId === item.id;
            const isPlaying = isCurrent && playerState === "playing";
            const isPaused = isCurrent && playerState === "paused";

            let actionLabel = t("common.listen");
            if (isPlaying) actionLabel = t("common.pause");
            if (isPaused) actionLabel = t("common.resume");

            return (
              <TouchableOpacity
                key={item.id}
                style={styles.row}
                onPress={() => handlePress(item)}
              >
                <Text style={styles.rowLabel}>{item.label}</Text>
                <Text style={styles.rowAction}>{actionLabel}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {currentId && (
          <TouchableOpacity style={styles.stopBtn} onPress={stopAudio}>
            <Text style={styles.stopText}>{t("common.stop")}</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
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
  container: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 30,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: "#181c24",
    textAlign: "center",
    marginTop: 12,
    marginBottom: 16,
    textDecorationLine: "underline",
  },
  listContent: {
    paddingBottom: 16,
  },
  row: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#d0d7de",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1a2132",
    flex: 1,
    marginRight: 12,
  },
  rowAction: {
    fontSize: 14,
    fontWeight: "700",
    color: "#379e66",
  },
  stopBtn: {
    marginTop: 8,
    alignSelf: "center",
    backgroundColor: "#c62828",
    borderRadius: 22,
    paddingVertical: 8,
    paddingHorizontal: 32,
  },
  stopText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
  backBtn: {
    marginTop: 16,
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