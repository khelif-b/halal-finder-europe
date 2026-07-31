// app/duas/shia-grandes-duas.tsx
import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { shiaGrandesDuas } from "../../data/shiaGrandesDuasData";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../../firebaseConfig";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAds } from "../../context/AdsContext";

type Dua = {
  id: string;
  context: string;
  active: boolean;
  order: number;
  text: {
    ar?: string;
    fr?: string;
  };
};

export default function ShiaGrandesDuasScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setAdsEnabled } = useAds();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const [autresDuas, setAutresDuas] = useState<Dua[]>([]);
  const [loadingAutres, setLoadingAutres] = useState(false);
  const [refreshingAutres, setRefreshingAutres] = useState(false);

  useEffect(() => {
    setAdsEnabled(false);
  }, [setAdsEnabled]);

  const goBack = () => router.back();

  const openAutresDuas = () => {
    router.push({
      pathname: "/duas",
      params: {
        context: "programmes_autres",
        school: "shia",
      },
    });
  };

  const fetchAutresDuas = useCallback(async () => {
    try {
      const colRef = collection(db, "duas");
      const qRef = query(
        colRef,
        where("context", "==", "programmes_autres"),
        where("category", "==", "jafarite")
      );
      const snap = await getDocs(qRef);
      const items: Dua[] = [];
      snap.forEach((docSnap) => {
        const data = docSnap.data() as Omit<Dua, "id">;
        items.push({ id: docSnap.id, ...data });
      });
      items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      setAutresDuas(items);
    } catch (e) {
      console.error("Erreur chargement Autres duas jafarites:", e);
      setAutresDuas([]);
    }
  }, []);

  const loadInitialAutres = useCallback(async () => {
    setLoadingAutres(true);
    await fetchAutresDuas();
    setLoadingAutres(false);
  }, [fetchAutresDuas]);

  const onRefreshAutres = useCallback(async () => {
    setRefreshingAutres(true);
    await fetchAutresDuas();
    setRefreshingAutres(false);
  }, [fetchAutresDuas]);

  useEffect(() => {
    loadInitialAutres();
  }, [loadInitialAutres]);

  return (
    <View
      style={[
        styles.page,
        { paddingBottom: (insets.bottom || 16) + 16 },
      ]}
    >
      <View
        style={[
          { flex: 1 },
          isTablet && { maxWidth: 720, alignSelf: "center", width: "100%" },
        ]}
      >
        <Text style={styles.title}>Les Grandes Duas</Text>

        <View style={styles.listContainer}>
          {shiaGrandesDuas.map((dua: any) => (
            <TouchableOpacity
              key={dua.id}
              style={styles.item}
              onPress={() =>
                router.push({
                  // on va directement vers l'écran PDF
                  pathname: "/duas/views/dua-pdf",
                  params: {
                    duaId: dua.id,          // ex: "ziyarat-achoura"
                    title: dua.title.fr,    // utilisé pour le header du PDF
                  },
                })
              }
            >
              <Text style={styles.itemText}>{dua.title.fr}</Text>
            </TouchableOpacity>
          ))}

          <View style={styles.autresHeader}>
            <Text style={styles.autresTitle}>Autres duas (Jafarites)</Text>
            <TouchableOpacity
              style={styles.refreshBtn}
              onPress={onRefreshAutres}
              disabled={refreshingAutres || loadingAutres}
            >
              <Text style={styles.refreshText}>Mise à jour</Text>
            </TouchableOpacity>
          </View>

          {loadingAutres ? (
            <ActivityIndicator
              size="small"
              color="#1a2132"
              style={{ marginVertical: 8 }}
            />
          ) : autresDuas.length === 0 ? (
            <Text style={styles.autresEmpty}>
              Aucune autre dua jafarite trouvée.
            </Text>
          ) : (
            <FlatList
              data={autresDuas}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              refreshing={refreshingAutres}
              onRefresh={onRefreshAutres}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.item}
                  onPress={() =>
                    router.push({
                      pathname: "/duas",
                      params: {
                        context: "programmes_autres",
                        school: "shia",
                      },
                    })
                  }
                >
                  <Text style={styles.itemText}>
                    {item.text?.fr ?? "Dua sans titre"}
                  </Text>
                </TouchableOpacity>
              )}
            />
          )}

          <TouchableOpacity style={styles.item} onPress={openAutresDuas}>
            <Text style={styles.itemText}>
              Voir la liste complète des autres duas
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.backBtn} onPress={goBack}>
            <Text style={styles.backText}>Retour</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
    paddingHorizontal: 16,
    paddingTop: 40,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    color: "#181c24",
    marginBottom: 24,
  },
  listContainer: {
    flex: 1,
  },
  item: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#d0d7de",
  },
  itemText: {
    fontSize: 17,
    fontWeight: "600",
    color: "#1a2132",
  },
  footer: {
    alignItems: "center",
    marginTop: 8,
  },
  backBtn: {
    backgroundColor: "#FFD700",
    paddingVertical: 10,
    paddingHorizontal: 40,
    borderRadius: 24,
  },
  backText: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#181c24",
  },
  autresHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    marginBottom: 6,
  },
  autresTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#181c24",
  },
  refreshBtn: {
    backgroundColor: "#1a2132",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
  },
  refreshText: {
    color: "#FFD700",
    fontWeight: "bold",
    fontSize: 12,
  },
  autresEmpty: {
    fontSize: 13,
    color: "#555",
    marginBottom: 8,
  },
});