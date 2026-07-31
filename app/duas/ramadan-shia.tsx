// app/duas/ramadan-shia.tsx
import * as Clipboard from "expo-clipboard";
import { useRouter } from "expo-router";
import { collection, getDocs, query, where } from "firebase/firestore";
import React, { useEffect, useState } from "react";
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

type TextField = string | { ar?: string; fr?: string } | undefined;

type Dua = {
  id: string;
  school?: string;
  context?: string;
  active?: boolean;
  order?: number;
  ramadan_day?: number;
  title?: string | { ar?: string; fr?: string };
  text?:
    | {
        ar?: TextField;
        fr?: TextField;
      }
    | TextField;
  transliteration?:
    | {
        fr?: TextField;
      }
    | TextField;
  reference?: TextField;
  source_book?: TextField;
};

const asString = (
  val: TextField | { [key: string]: any } | null
): string | undefined => {
  if (val == null) return undefined;
  if (typeof val === "string") return val;
  if (typeof val === "object") {
    if ("fr" in val && typeof (val as any).fr === "string") return (val as any).fr;
    if ("ar" in val && typeof (val as any).ar === "string") return (val as any).ar;
    return JSON.stringify(val);
  }
  return String(val);
};

export default function ShiaRamadanDuasScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setAdsEnabled } = useAds();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const [duas, setDuas] = useState<Dua[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setAdsEnabled(false);
  }, [setAdsEnabled]);

  useEffect(() => {
    const load = async () => {
      try {
        const colRef = collection(db, "duas");

        const q = query(
          colRef,
          where("school", "==", "shia"),
          where("context", "==", "ramadan_daily")
        );

        const snap = await getDocs(q);
        const items: Dua[] = [];
        snap.forEach((docSnap) => {
          const data = docSnap.data() as Omit<Dua, "id">;
          items.push({ id: docSnap.id, ...data });
        });

        items.sort((a, b) => (a.ramadan_day ?? 0) - (b.ramadan_day ?? 0));
        setDuas(items);
      } catch (e) {
        console.error("Erreur chargement duas Ramadan shia:", e);
        Alert.alert(
          "Erreur",
          "Impossible de charger les duas de Ramadan ja‘farites."
        );
        setDuas([]);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const copyFr = async (dua: Dua) => {
    let fr: string | undefined;

    if (dua.text && typeof dua.text === "object" && "fr" in dua.text) {
      fr = asString((dua.text as any).fr as TextField);
    } else {
      fr = asString(dua.text as TextField);
    }

    if (!fr) {
      Alert.alert("Info", "Texte FR indisponible.");
      return;
    }
    await Clipboard.setStringAsync(fr);
    Alert.alert("Copié", "Texte français copié dans le presse-papiers.");
  };

  const copyAr = async (dua: Dua) => {
    let ar: string | undefined;

    if (dua.text && typeof dua.text === "object" && "ar" in dua.text) {
      ar = asString((dua.text as any).ar as TextField);
    } else {
      ar = undefined;
    }

    if (!ar) {
      Alert.alert("Info", "Texte arabe indisponible.");
      return;
    }
    await Clipboard.setStringAsync(ar);
    Alert.alert("Copié", "Texte arabe copié dans le presse-papiers.");
  };

  const shareDua = async (dua: Dua) => {
    const title = asString(dua.title as TextField);
    let fr: string | undefined;
    let ar: string | undefined;
    let ref: string | undefined;

    if (dua.text && typeof dua.text === "object" && "fr" in dua.text) {
      fr = asString((dua.text as any).fr as TextField);
      ar = asString((dua.text as any).ar as TextField);
    } else {
      fr = asString(dua.text as TextField);
    }

    ref = asString(dua.reference as TextField);

    const parts: string[] = [];
    if (title) parts.push(title);
    if (fr) parts.push(fr);
    if (ar) parts.push(ar);
    if (ref) parts.push(ref);

    const signature =
      "\n\nPartagé depuis l’application Halal Vibe Europe disponible sur Android et Apple.";
    const message = parts.join("\n\n") + signature;

    if (!message.trim()) {
      Alert.alert("Info", "Rien à partager pour cette dou‘a.");
      return;
    }

    try {
      await Share.share({ message });
    } catch (e) {
      console.error("Erreur partage:", e);
      Alert.alert("Erreur", "Impossible de partager cette dou‘a.");
    }
  };

  const goBack = () => router.back();

  if (loading) {
    return (
      <View style={styles.page}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#1a2132" />
        </View>
        <View
          style={[
            styles.footer,
            { paddingBottom: insets.bottom || 16 },
          ]}
        >
          <TouchableOpacity style={styles.backBtn} onPress={goBack}>
            <Text style={styles.backText}>Retour</Text>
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
            Aucune dou‘a de Ramadan ja‘farite trouvée.
          </Text>
        </View>
        <View
          style={[
            styles.footer,
            { paddingBottom: insets.bottom || 16 },
          ]}
        >
          <TouchableOpacity style={styles.backBtn} onPress={goBack}>
            <Text style={styles.backText}>Retour</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <FlatList
        data={duas}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: (insets.bottom || 16) + 16 },
          isTablet && { maxWidth: 720, alignSelf: "center", width: "100%" },
        ]}
        renderItem={({ item }) => {
          const titleStr = asString(item.title as TextField);
          const contextStr = item.context ? String(item.context) : undefined;

          let arStr: string | undefined;
          let frStr: string | undefined;
          let trStr: string | undefined;
          let refStr: string | undefined;

          if (item.text && typeof item.text === "object" && "fr" in item.text) {
            frStr = asString((item.text as any).fr as TextField);
            arStr = asString((item.text as any).ar as TextField);
          } else {
            frStr = asString(item.text as TextField);
          }

          if (
            item.transliteration &&
            typeof item.transliteration === "object"
          ) {
            trStr = asString(
              (item.transliteration as any).fr as TextField
            );
          } else {
            trStr = asString(item.transliteration as TextField);
          }

          refStr = asString(item.reference as TextField);

          return (
            <View style={styles.card}>
              {titleStr ? (
                <Text style={styles.titleText}>{titleStr}</Text>
              ) : null}

              {contextStr ? (
                <Text style={styles.contextText}>
                  Contexte : {contextStr}
                </Text>
              ) : null}

              {item.ramadan_day != null ? (
                <Text style={styles.dayText}>Jour {item.ramadan_day}</Text>
              ) : null}

              {arStr ? <Text style={styles.arText}>{arStr}</Text> : null}

              {frStr ? <Text style={styles.frText}>{frStr}</Text> : null}

              {trStr ? <Text style={styles.trText}>{trStr}</Text> : null}

              {refStr ? <Text style={styles.refText}>{refStr}</Text> : null}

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
                  onPress={() => shareDua(item)}
                >
                  <Text style={styles.actionText}>Partager</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />

      <View
        style={[
          styles.footer,
          { paddingBottom: insets.bottom || 16 },
        ]}
      >
        <TouchableOpacity style={styles.backBtn} onPress={goBack}>
          <Text style={styles.backText}>Retour</Text>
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
    textAlign: "center",
    paddingHorizontal: 16,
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
    marginBottom: 4,
  },
  contextText: {
    fontSize: 12,
    color: "#555",
    marginBottom: 4,
  },
  dayText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1f2933",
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
    padding: 16,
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
