// app/mosquees/janazas-mosquee.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Share,
  useWindowDimensions,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  collection,
  getDocs,
  query,
  where,
  DocumentData,
} from "firebase/firestore";
import * as Clipboard from "expo-clipboard";
import { db } from "../../firebaseConfig";
import { useAds } from "../../context/AdsContext";

type JanazaItem = {
  id: string;
  nom: string;
  prenom: string;
  date_janaza?: string | null;
  lieu_enterrement?: string | null;
  mosquee_nom?: string | null;
  mosquee_adresse?: string | null;
};

export default function JanazasMosqueeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { mosqueId, mosqueName } = useLocalSearchParams<{
    mosqueId?: string;
    mosqueName?: string;
  }>();

  const { setAdsEnabled } = useAds();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<JanazaItem[]>([]);

  useEffect(() => {
    setAdsEnabled(false);
  }, [setAdsEnabled]);

  useEffect(() => {
    const load = async () => {
      if (!mosqueId) {
        setLoading(false);
        return;
      }
      try {
        const qJanaza = query(
          collection(db, "janazas"),
          where("mosquee_janaza_id", "==", mosqueId as string)
        );
        const snap = await getDocs(qJanaza);
        const list: JanazaItem[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data() as DocumentData;
          list.push({
            id: docSnap.id,
            nom: d.nom || "",
            prenom: d.prenom || "",
            date_janaza: d.date_janaza || null,
            lieu_enterrement: d.lieu_enterrement || null,
            mosquee_nom: d.mosquee_nom || null,
            mosquee_adresse: d.mosquee_adresse || null,
          });
        });
        setItems(list);
      } catch (e) {
        console.log("Erreur chargement Janazas mosquée:", e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [mosqueId]);

  const openFiche = (item: JanazaItem) => {
    router.push({
      pathname: "/duas/pompes-funebres",
      params: { janazaId: item.id },
    });
  };

  const buildFrenchMessage = (item: JanazaItem) => {
    const mosquee = item.mosquee_nom || (mosqueName as string) || "la mosquée";
    const dateJanaza = item.date_janaza || "à une date qui sera précisée";
    const lieuEnterrement = item.lieu_enterrement
      ? ` L’enterrement aura lieu à ${item.lieu_enterrement}.`
      : "";

    return (
      `Condoléances\n\n` +
      `À la famille de ${item.prenom} ${item.nom.toUpperCase()}.\n\n` +
      `La prière funéraire (Janaza) aura lieu le ${dateJanaza} à ${mosquee}.${lieuEnterrement}\n\n` +
      `Inna lillahi wa inna ilayhi raji'un.\n` +
      `« Nous appartenons à Dieu et c’est vers Lui que nous retournons. »\n` +
      `(Sourate 2 Al-Baqara, verset 156)\n\n` +
      `Envoyé depuis l'application Halal Vibe Europe.`
    );
  };

  const handleCopyFr = async (item: JanazaItem) => {
    try {
      const msg = buildFrenchMessage(item);
      await Clipboard.setStringAsync(msg);
    } catch (e) {
      console.log("Erreur copie FR:", e);
    }
  };

  const handleShare = async (item: JanazaItem) => {
    try {
      const msg = buildFrenchMessage(item);
      await Share.share({ message: msg });
    } catch (e) {
      console.log("Erreur partage:", e);
    }
  };

  if (loading) {
    return (
      <View style={styles.screen}>
        <ActivityIndicator size="large" color="#4E342E" />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.headerTitle}>
        Janazas dans {mosqueName || "la mosquée"}
      </Text>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: (insets.bottom || 20) + 80 },
          isTablet && {
            maxWidth: 720,
            alignSelf: "center",
            width: "100%",
          },
        ]}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => openFiche(item)}
            >
              <View style={styles.mosqueHeader}>
                <Text style={styles.mosqueName}>
                  {item.mosquee_nom || mosqueName || "Mosquée"}
                </Text>
                {item.mosquee_adresse ? (
                  <Text style={styles.mosqueAddress}>
                    {item.mosquee_adresse}
                  </Text>
                ) : null}
              </View>

              <View style={styles.condolenceBlock}>
                <Text style={styles.condolenceTitle}>Condoléances</Text>
                <Text style={styles.condolenceTitleAr}>
                  تعازينا الحارة
                </Text>
              </View>

              <View style={styles.bodyBlock}>
                <Text style={styles.bodyText}>
                  À la famille de{" "}
                  <Text style={styles.bold}>
                    {item.prenom} {item.nom.toUpperCase()}
                  </Text>
                </Text>

                <Text style={styles.bodyText}>
                  La prière funéraire (Janaza) aura lieu le{" "}
                  {item.date_janaza || "date à préciser"}
                </Text>

                {item.lieu_enterrement ? (
                  <Text style={styles.bodyText}>
                    L’enterrement aura lieu à {item.lieu_enterrement}
                  </Text>
                ) : null}

                <Text style={styles.bodyText}>
                  {`Inna lillahi wa inna ilayhi raji'un`}
                </Text>

                <Text style={styles.bodyTextAr}>
                  إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ
                </Text>

                <Text style={styles.bodyTextAr}>
                  ﴿ الَّذِينَ إِذَا أَصَابَتْهُمْ مُصِيبَةٌ قَالُوا إِنَّا
                  لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ ﴾
                </Text>
                <Text style={styles.referenceText}>
                  (Sourate 2 Al-Baqara, verset 156)
                </Text>
              </View>
            </TouchableOpacity>

            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={styles.smallBtn}
                onPress={() => handleCopyFr(item)}
              >
                <Text style={styles.smallBtnText}>Copier FR</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.smallBtn}
                onPress={() => handleShare(item)}
              >
                <Text style={styles.smallBtnText}>Partager</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <View
        style={[
          styles.returnBar,
          { bottom: (insets.bottom || 20) + 0 },
        ]}
      >
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>Retour</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFDE7",
    paddingTop: 20,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 10,
    color: "#4E342E",
  },
  listContent: {
    paddingHorizontal: 12,
    paddingTop: 4,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#eee",
    elevation: 2,
  },
  mosqueHeader: {
    marginBottom: 8,
  },
  mosqueName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#4E342E",
  },
  mosqueAddress: {
    fontSize: 12,
    color: "#555",
    marginTop: 2,
  },
  condolenceBlock: {
    alignItems: "center",
    marginVertical: 6,
  },
  condolenceTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000",
  },
  condolenceTitleAr: {
    fontSize: 18,
    color: "#000",
    marginTop: 2,
  },
  bodyBlock: {
    marginTop: 6,
  },
  bodyText: {
    fontSize: 13,
    color: "#333",
    marginBottom: 4,
  },
  bold: {
    fontWeight: "700",
  },
  bodyTextAr: {
    fontSize: 16,
    color: "#111",
    textAlign: "center",
    marginTop: 4,
  },
  referenceText: {
    fontSize: 12,
    color: "#555",
    textAlign: "center",
    marginTop: 4,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 10,
    gap: 8,
  },
  smallBtn: {
    backgroundColor: "#4E342E",
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  smallBtnText: {
    color: "#FFFDE7",
    fontSize: 12,
    fontWeight: "600",
  },
  returnBar: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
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
