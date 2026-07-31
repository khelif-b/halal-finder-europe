// app/duas/shia-quotidiennes.tsx
import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
  ActivityIndicator,
  RefreshControl,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../../firebaseConfig";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type DuaFirestore = {
  id: string;
  title?: string;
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
};

type DuaBlockProps = {
  title?: string;
  fr?: string;
  ar?: string;
  reference?: string;
};

function DuaBlock({ title, fr, ar }: DuaBlockProps) {
  const copyFr = async () => {
    if (!fr) {
      Alert.alert("Info", "Texte FR indisponible.");
      return;
    }
    await Clipboard.setStringAsync(fr);
    Alert.alert("Copié", "Texte français copié dans le presse-papiers.");
  };

  const copyAr = async () => {
    if (!ar) {
      Alert.alert("Info", "Texte arabe indisponible.");
      return;
    }
    await Clipboard.setStringAsync(ar);
    Alert.alert("Copié", "Texte arabe copié dans le presse-papiers.");
  };

  const shareDua = async () => {
    const signature =
      "\n\nPartagé depuis l’application Halal Finder Europe disponible sur Android et Apple.";
    const message =
      [fr ?? "", ar ?? ""].filter(Boolean).join("\n\n") + signature;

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

  return (
    <View style={styles.duaBlock}>
      {title ? <Text style={styles.sectionTitle}>{title}</Text> : null}
      {fr ? <Text style={styles.paragraph}>{fr}</Text> : null}
      {ar ? <Text style={styles.arabicText}>{ar}</Text> : null}

      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.actionBtn} onPress={copyFr}>
          <Text style={styles.actionText}>Copier FR</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={copyAr}>
          <Text style={styles.actionText}>Copier AR</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={shareDua}>
          <Text style={styles.actionText}>Partager</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function ShiaQuotidiennes() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const [firestoreDuas, setFirestoreDuas] = useState<DuaFirestore[]>([]);
  const [loadingFirestore, setLoadingFirestore] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const fetchFirestoreDuas = useCallback(async () => {
    try {
      const colRef = collection(db, "duas");
      const qRef = query(
        colRef,
        where("category", "==", "jafarite"),
        where("subCategory", "==", "quotidien")
      );
      const snap = await getDocs(qRef);

      const items: DuaFirestore[] = [];
      snap.forEach((docSnap) => {
        const data = docSnap.data() as Omit<DuaFirestore, "id">;
        items.push({ id: docSnap.id, ...data });
      });

      items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      setFirestoreDuas(items);
    } catch (e) {
      console.error("Erreur chargement duas jafarites quotidiennes:", e);
      Alert.alert(
        "Erreur",
        "Impossible de charger les duas du quotidien (Ja‘farites)."
      );
      setFirestoreDuas([]);
    }
  }, []);

  const loadInitial = useCallback(async () => {
    setLoadingFirestore(true);
    await fetchFirestoreDuas();
    setLoadingFirestore(false);
  }, [fetchFirestoreDuas]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchFirestoreDuas();
    setRefreshing(false);
  }, [fetchFirestoreDuas]);

  React.useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const goBack = () => router.back();

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: (insets.bottom || 16) + 72 },
          isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
        ]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Text style={styles.title}>Duas du quotidien</Text>

        {loadingFirestore ? (
          <ActivityIndicator size="small" color="#FFD700" />
        ) : firestoreDuas.length > 0 ? (
          <>
            {firestoreDuas.map((dua) => (
              <DuaBlock
                key={dua.id}
                title={dua.title}
                fr={dua.text?.fr}
                ar={dua.text?.ar}
              />
            ))}
            <View style={{ height: 16 }} />
          </>
        ) : null}

        {/* === Contenu statique d'origine (anciennes duas) === */}

        <Text style={styles.sectionTitle}>Invocation pour le réveil</Text>
        <Text style={styles.paragraph}>
          Selon l&apos;Imam al-Sâdiq (p) le Prophète (P) dit que si, pour se
          réveiller à une heure précise, on récite l&apos;invocation suivante au
          moment où on se met au lit, Allah - le Très-Haut et le Sublime -
          charge un Ange de le réveiller à ladite heure :
        </Text>

        <DuaBlock
          fr={
            "Allâhumma lâ tu'amminî makraka wa lâ tunsînî thikraka wa lâ taj'alnî min-al-ghâfilîna. Aqûmu… (et on mentionne l'heure à laquelle on veut se réveiller)."
          }
          ar={
            "اَللّهُمَّ لاتُؤْمِنّي مَكْرَكَ وَلاتُنْسِني ذِكْرَكَ وَلا تَجْعَلْني مِنَ الْغافِلينَ (اَقُومُ ساعَةَ كَذا وَ كَذا)"
          }
        />

        <Text style={styles.paragraph}>
          (Ô Allah ! Ne me laisse pas être indifférent à Ta punition, ni
          oublieux de Tes invocations, ni au nombre des insouciants. Je me
          réveille à ... (et là on mentionne l&apos;heure à laquelle on veut se
          réveiller))
        </Text>

        <Text style={styles.paragraph}>
          Selon une autre version, il faut surtout réciter avant cette
          invocation le dernier verset de la sourate al-Kahf (chap. 18, verset
          110) :
        </Text>

        <DuaBlock
          fr={
            "Qul innamâ anâ bacharun mithlukum yûhâ ilayya innamâ Ilâhukum Ilâhun Wahidun faman kâna yarjû liqâ'a Rabbihi falya'mal 'amalan çâlihan wa lâ yuchrik bi-'ibâdati Rabbihi ahadâ."
          }
          ar={
            "قُلْ إِنَّمَا أَنَا بَشَرٌ مِثْلُكُمْ يُوحَى إِلَيَّ أَنَّ..."
          }
        />

        {/* ... ton autre contenu statique ici ... */}

        <View style={{ height: 40 }} />
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          { bottom: (insets.bottom || 0) + 12 },
        ]}
      >
        <TouchableOpacity style={styles.backBtn} onPress={goBack}>
          <Text style={styles.backText}>‹ Retour</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.refreshFooterBtn}
          onPress={onRefresh}
          disabled={refreshing || loadingFirestore}
        >
          <Text style={styles.refreshFooterText}>Mise à jour</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#181c24",
  },
  scrollContent: {
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFD700",
    marginBottom: 16,
    textAlign: "center",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFD700",
    marginTop: 24,
    marginBottom: 8,
  },
  paragraph: {
    fontSize: 15,
    color: "#f5f5f5",
    lineHeight: 22,
    marginBottom: 8,
  },
  arabicText: {
    fontSize: 18,
    color: "#f5f5f5",
    lineHeight: 32,
    marginBottom: 12,
    textAlign: "right",
  },
  duaBlock: {
    marginTop: 8,
    marginBottom: 8,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 6,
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
  bottomBar: {
    position: "absolute",
    left: 16,
    right: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  backBtn: {
    backgroundColor: "#FFD700",
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 28,
  },
  backText: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#181c24",
  },
  refreshFooterBtn: {
    backgroundColor: "#262b36",
    paddingVertical: 8,
    paddingHorizontal: 22,
    borderRadius: 22,
  },
  refreshFooterText: {
    color: "#FFD700",
    fontWeight: "bold",
    fontSize: 14,
  },
});
