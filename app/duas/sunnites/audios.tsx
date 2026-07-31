// app/duas/sunnites/audios.tsx
import React, { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  useWindowDimensions,
  View,
} from "react-native";
import { Audio } from "expo-av";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAds } from "../../../context/AdsContext";

type AudioItem = {
  id: string;
  label: string;
  url: string;
};

const AUDIO_ITEMS: AudioItem[] = [
  {
    id: "aqida-sunna",
    label: "La croyance des gens de la Sunna et du consensus",
    url: "https://www.halal-finder-europe.com/audios/hadith-imam-Nawawi.mp3",
  },
  {
    id: "100-sagesses-prophete",
    label: "100 SAGESSES DU PROPHÈTE DE L'ISLAM",
    url: "https://www.halal-finder-europe.com/audios/100-SAGESSES-DU-PROPHETE-DE-LISLAM.mp3",
  },
  {
    id: "100-faits-coran",
    label: "100 faits rares sur le Coran qui approfondiront votre foi",
    url: "https://www.halal-finder-europe.com/audios/100-faits-Coran-approfondi-foi.mp3",
  },
];

type PlayerState = "idle" | "playing" | "paused";

export default function SunniAudiosScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const systemScheme = useColorScheme();
  const { setAdsEnabled } = useAds();

  const [forceDark, setForceDark] = useState<boolean | null>(null);
  const effectiveDark =
    forceDark === null ? systemScheme === "dark" : forceDark;
  const isDark = effectiveDark;

  const bgColor = isDark ? "#020617" : "rgb(222,241,237)";
  const cardColor = isDark ? "#0b1220" : "#ffffff";
  const textColor = isDark ? "#e5e7eb" : "#111827";
  const subTextColor = isDark ? "#9ca3af" : "#374151";
  const borderColor = isDark ? "#4b5563" : "#d1d5db";
  const buttonBg = isDark ? "#facc15" : "#FFD700";
  const buttonTextColor = "#181c24";

  const [currentId, setCurrentId] = useState<string | null>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [playerState, setPlayerState] = useState<PlayerState>("idle");

  useEffect(() => {
    setAdsEnabled(false);
  }, [setAdsEnabled]);

  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync().catch(() => {});
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleTheme = () => {
    setForceDark((prev) => {
      if (prev === null) {
        return !(systemScheme === "dark");
      }
      return !prev;
    });
  };

  const loadAndPlay = async (item: AudioItem) => {
    const { sound: newSound } = await Audio.Sound.createAsync(
      { uri: item.url },
      { shouldPlay: true }
    );
    setSound(newSound);
    setCurrentId(item.id);
    setPlayerState("playing");
  };

  const handlePressAudio = async (item: AudioItem) => {
    try {
      // Si aucun son ou changement d'item : on charge et joue le nouveau
      if (!sound || currentId !== item.id) {
        if (sound) {
          await sound.unloadAsync();
        }
        await loadAndPlay(item);
        return;
      }

      // Sinon, on alterne pause / reprise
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

  // Pour faire remonter en haut du ScrollView si un jour la liste est longue
  const scrollRef = React.useRef<ScrollView | null>(null);
  const scrollToTop = () => {
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  return (
    <View
      style={[
        styles.page,
        {
          backgroundColor: bgColor,
          paddingTop: insets.top + 8,
          paddingBottom: Math.max(insets.bottom, 12),
        },
      ]}
    >
      {/* Barre supérieure : Retour (gauche) | Titre (centre) | Mode (droite) */}
      <View
        style={[
          styles.topBar,
          isTablet && {
            maxWidth: 800,
            alignSelf: "center",
            width: "100%",
          },
        ]}
      >
        {/* Retour gauche */}
        <View style={styles.topBarSide}>
          <TouchableOpacity
            style={[styles.chipBtn, { backgroundColor: buttonBg }]}
            onPress={() => router.back()}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={[styles.chipText, { color: buttonTextColor }]}>
              Retour
            </Text>
          </TouchableOpacity>
        </View>

        {/* Titre au centre */}
        <View style={styles.topBarCenter}>
          <Text style={[styles.topBarTitle, { color: textColor }]}>
            Audios – croyance & sagesses
          </Text>
        </View>

        {/* Mode sombre/clair à droite */}
        <View style={styles.topBarSideRight}>
          <TouchableOpacity
            style={[styles.chipBtn, { backgroundColor: buttonBg }]}
            onPress={toggleTheme}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={[styles.chipText, { color: buttonTextColor }]}>
              {isDark ? "Mode clair" : "Mode sombre"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Titre sous la barre */}
      <View
        style={[
          styles.titleRow,
          isTablet && {
            maxWidth: 800,
            alignSelf: "center",
            width: "100%",
          },
        ]}
      >
        <Text style={[styles.mainTitle, { color: textColor }]}>
          La croyance, les sagesses et le Coran en audio
        </Text>
        <Text style={[styles.subtitle, { color: subTextColor }]}>
          Touchez une ligne pour lancer, mettre en pause ou reprendre l&apos;audio.
        </Text>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={[
          styles.container,
          {
            paddingBottom: Math.max(insets.bottom + 24, 40),
          },
          isTablet && {
            maxWidth: 800,
            alignSelf: "center",
            width: "100%",
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[
            styles.card,
            {
              backgroundColor: cardColor,
              borderColor,
            },
          ]}
        >
          {AUDIO_ITEMS.map((item) => {
            const isCurrent = currentId === item.id;
            const isPlaying = isCurrent && playerState === "playing";
            const isPaused = isCurrent && playerState === "paused";

            let actionLabel = "Écouter";
            if (isPlaying) actionLabel = "Pause";
            if (isPaused) actionLabel = "Reprendre";

            return (
              <TouchableOpacity
                key={item.id}
                style={styles.row}
                onPress={() => handlePressAudio(item)}
              >
                <Text style={[styles.rowLabel, { color: textColor }]}>
                  {item.label}
                </Text>
                <Text style={[styles.rowAction, { color: "#379e66" }]}>
                  {actionLabel}
                </Text>
              </TouchableOpacity>
            );
          })}

          {currentId && (
            <TouchableOpacity style={styles.stopBtn} onPress={stopAudio}>
              <Text style={styles.stopText}>Arrêter l&apos;audio</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      {/* Bouton remonter en haut (si liste longue, pratique sur Samsung/iOS) */}
      <TouchableOpacity
        style={[styles.scrollTopBtn, { backgroundColor: buttonBg }]}
        onPress={scrollToTop}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={[styles.scrollTopText, { color: buttonTextColor }]}>
          ↑ Haut
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  topBarSide: {
    flex: 1,
    alignItems: "flex-start",
  },
  topBarCenter: {
    flex: 1,
    alignItems: "center",
  },
  topBarSideRight: {
    flex: 1,
    alignItems: "flex-end",
  },
  chipBtn: {
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "700",
  },
  topBarTitle: {
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
  },
  titleRow: {
    paddingHorizontal: 16,
    marginBottom: 4,
  },
  mainTitle: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13,
    textAlign: "center",
  },
  scroll: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 16,
  },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  row: {
    backgroundColor: "transparent",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#d0d7de",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rowLabel: {
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
    marginRight: 12,
  },
  rowAction: {
    fontSize: 13,
    fontWeight: "700",
  },
  stopBtn: {
    marginTop: 12,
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
  scrollTopBtn: {
    position: "absolute",
    right: 16,
    bottom: 16,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
    elevation: 3,
  },
  scrollTopText: {
    fontSize: 13,
    fontWeight: "700",
  },
});