// app/duas/carte-condoleances.tsx
import * as Clipboard from "expo-clipboard";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import { doc, getDoc } from "firebase/firestore";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ImageBackground,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { captureRef } from "react-native-view-shot";
import { useAds } from "../../context/AdsContext";
import { db } from "../../firebaseConfig";

const CARD_IMAGE = require("../../assets/Condoleances-Islam.png");

type JanazaData = {
  nom?: string;
  prenom?: string;
  date_janaza?: string;
  heure_janaza?: string;
  mosquee_janaza_id?: string;
};

type MosqueData = {
  name?: string;
  address?: string;
  postcode?: string;
  city?: string;
};

export default function CarteCondoleancesScreen() {
  const { janazaId } = useLocalSearchParams<{ janazaId?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setAdsEnabled } = useAds();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const [janaza, setJanaza] = useState<JanazaData | null>(null);
  const [mosque, setMosque] = useState<MosqueData | null>(null);
  const [loading, setLoading] = useState(true);

  const cardRef = useRef<View | null>(null);

  useEffect(() => {
    // pas de pubs sur la carte de condoléances
    setAdsEnabled(false);
  }, [setAdsEnabled]);

  useEffect(() => {
    const load = async () => {
      if (!janazaId) {
        setLoading(false);
        return;
      }
      try {
        const janRef = doc(db, "janazas", String(janazaId));
        const janSnap = await getDoc(janRef);
        if (!janSnap.exists()) {
          Alert.alert("Erreur", "Fiche Janaza introuvable.");
          setLoading(false);
          return;
        }
        const d = janSnap.data() as any;
        const j: JanazaData = {
          nom: d.nom || "",
          prenom: d.prenom || "",
          date_janaza: d.date_janaza || "",
          heure_janaza: d.heure_janaza || "",
          mosquee_janaza_id: d.mosquee_janaza_id || "",
        };
        setJanaza(j);

        if (j.mosquee_janaza_id) {
          const mosRef = doc(db, "mosquees", j.mosquee_janaza_id);
          const mosSnap = await getDoc(mosRef);
          if (mosSnap.exists()) {
            const m = mosSnap.data() as any;
            setMosque({
              name: m.name || "",
              address: m.address || "",
              postcode: m.postcode || "",
              city: m.city || "",
            });
          } else {
            setMosque(null);
          }
        } else {
          setMosque(null);
        }
      } catch (e) {
        console.log("Erreur chargement carte condoléances:", e);
        Alert.alert("Erreur", "Impossible de charger la fiche.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [janazaId]);

  const buildMessage = () => {
    if (!janaza) return "";

    const fullName = `${janaza.prenom || ""} ${janaza.nom || ""}`.trim();
    const mosqueeLine1 = mosque?.name || "";
    const mosqueeLineAdresse = mosque?.address || "";
    const mosqueeLineCpVille = [mosque?.postcode, mosque?.city]
      .filter(Boolean)
      .join(" ");

    const dateLine = janaza.date_janaza
      ? `La prière funéraire (janaza) aura lieu le ${janaza.date_janaza}${
          janaza.heure_janaza ? ` à ${janaza.heure_janaza}` : ""
        }.`
      : "La prière funéraire (janaza) aura lieu prochainement Incha'Allah.";

    const lignes = [
      mosqueeLine1,
      mosqueeLineAdresse,
      mosqueeLineCpVille,
      "",
      "Condoléances",
      "التعازي",
      "",
      `À la famille de ${fullName}`,
      "",
      dateLine,
      "",
      "Inna lillahi wa inna ilayhi raji'un.",
      "إِنَّا لِلّٰهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ",
      "",
      "الَّذِينَ إِذَا أَصَابَتْهُمْ مُّصِيبَةٌ قَالُوا إِنَّا لِلّٰهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ",
      "(Sourate 2 Al-Baqara, verset 156)",
      "",
      "Envoyé à partir de l'application Halal Vibe Europe",
    ].filter(Boolean);

    return lignes.join("\n");
  };

  const handleCopy = async () => {
    const msg = buildMessage();
    if (!msg) return;
    try {
      await Clipboard.setStringAsync(msg);
      Alert.alert("Copié", "Le message a été copié dans le presse-papiers.");
    } catch {
      Alert.alert("Erreur", "Impossible de copier le message.");
    }
  };

  const handleShareText = async () => {
    const msg = buildMessage();
    if (!msg) return;
    try {
      await Share.share({ message: msg });
    } catch {
      Alert.alert("Erreur", "Impossible de partager le message.");
    }
  };

  const handleShareImage = async () => {
    try {
      if (!cardRef.current) {
        Alert.alert(
          "Erreur",
          "Impossible de capturer la carte pour le moment."
        );
        return;
      }

      const uri = await captureRef(cardRef, {
        format: "png",
        quality: 1,
      });

      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert(
          "Partage indisponible",
          "Le partage d'image n'est pas disponible sur cet appareil."
        );
        return;
      }

      await Sharing.shareAsync(uri);
    } catch (e) {
      console.log("Erreur partage image carte condoléances:", e);
      Alert.alert(
        "Erreur",
        "Impossible de partager l'image de la carte pour le moment."
      );
    }
  };

  if (loading || !janaza) {
    return (
      <View style={styles.screen}>
        <ActivityIndicator size="large" color="#4E342E" />
      </View>
    );
  }

  const fullName = `${janaza.prenom || ""} ${janaza.nom || ""}`.trim();
  const mosqueeLine1 = mosque?.name || "";
  const mosqueeLineAdresse = mosque?.address || "";
  const mosqueeLineCpVille = [mosque?.postcode, mosque?.city]
    .filter(Boolean)
    .join(" ");

  return (
    <View
      style={[
        styles.screen,
        { paddingBottom: insets.bottom || 8 },
      ]}
    >
      <View
        style={[
          styles.header,
          { paddingTop: (insets.top || 20) + 8, paddingBottom: 8 },
        ]}
      >
        <TouchableOpacity
          style={styles.headerBackBtn}
          onPress={() => router.back()}
        >
          <Text style={styles.headerBackText}>Retour</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Carte de condoléances</Text>
      </View>

      <View
        style={[
          styles.content,
          isTablet && { maxWidth: 700, alignSelf: "center", width: "100%" },
        ]}
      >
        <View ref={cardRef} collapsable={false}>
          <ImageBackground
            source={CARD_IMAGE}
            style={styles.cardImage}
            imageStyle={styles.cardImageInner}
          >
            <View style={styles.cardOverlay}>
              <Text style={styles.condTitle}>Condoléances</Text>
              <Text style={styles.condTitleAr}>التعازي</Text>

              <Text style={styles.nameText}>
                {fullName || "Nom du défunt(e)"}
              </Text>

              <Text style={styles.textLine}>
                La prière funéraire (janaza) aura lieu le{" "}
                {janaza.date_janaza || "________"}
                {janaza.heure_janaza ? ` à ${janaza.heure_janaza}` : ""}.
              </Text>

              {mosqueeLine1 ? (
                <View>
                  <Text style={styles.mosqueLine}>{mosqueeLine1}</Text>
                  {mosqueeLineAdresse ? (
                    <Text style={styles.mosqueLine}>{mosqueeLineAdresse}</Text>
                  ) : null}
                  {mosqueeLineCpVille ? (
                    <Text style={styles.mosqueLine}>{mosqueeLineCpVille}</Text>
                  ) : null}
                </View>
              ) : null}

              <Text style={styles.textLine}>
                Inna lillahi wa inna ilayhi raji'un.
              </Text>
              <Text style={styles.textLineAr}>
                إِنَّا لِلّٰهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ
              </Text>

              <Text style={styles.textLineAr}>
                الَّذِينَ إِذَا أَصَابَتْهُمْ مُّصِيبَةٌ قَالُوا إِنَّا لِلّٰهِ
                وَإِنَّا إِلَيْهِ رَاجِعُونَ
              </Text>
              <Text style={styles.textLineSmall}>
                (Sourate 2 Al-Baqara, verset 156)
              </Text>
            </View>
          </ImageBackground>
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionBtn} onPress={handleCopy}>
            <Text style={styles.actionText}>Copier texte</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={handleShareText}>
            <Text style={styles.actionText}>Partager texte</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionBtn} onPress={handleShareImage}>
            <Text style={styles.actionText}>Partager l'image</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#000",
  },
  header: {
    backgroundColor: "#4E342E",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  headerBackBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    backgroundColor: "#FFD700",
    borderRadius: 18,
    marginRight: 8,
  },
  headerBackText: {
    fontWeight: "bold",
    fontSize: 14,
    color: "#181c24",
  },
  headerTitle: {
    color: "#FFFDE7",
    fontSize: 18,
    fontWeight: "bold",
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  cardImage: {
    width: "100%",
    aspectRatio: 3 / 4,
    justifyContent: "center",
    alignItems: "center",
  },
  cardImageInner: {
    resizeMode: "contain",
  },
  cardOverlay: {
    width: "94%",
    paddingHorizontal: 4,
    paddingVertical: 0,
    alignItems: "center",
    marginLeft: 4,
  },
  condTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#222",
    textAlign: "center",
    marginBottom: 0,
  },
  condTitleAr: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#222",
    textAlign: "center",
    marginBottom: 0,
  },
  nameText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#222",
    textAlign: "center",
    marginTop: 0,
    marginBottom: 0,
  },
  mosqueLine: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#222",
    textAlign: "center",
  },
  textLine: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#222",
    textAlign: "center",
    marginTop: 0,
  },
  textLineAr: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#222",
    textAlign: "center",
    marginTop: 0,
  },
  textLineSmall: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#222",
    textAlign: "center",
    marginTop: 0,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 10,
  },
  actionBtn: {
    backgroundColor: "#4E342E",
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 22,
    marginHorizontal: 8,
  },
  actionText: {
    color: "#FFFDE7",
    fontWeight: "600",
    fontSize: 14,
  },
});
