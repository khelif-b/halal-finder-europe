// app/admin/restaurants-doublons.tsx
import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  Alert,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import {
  collection,
  getDocs,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { isCurrentUserAdmin } from "@scripts/adminAccess";


import { SafeAreaView } from "react-native-safe-area-context";

type RestaurantDoc = {
  id: string;
  nom: string;
  adresse?: string | null;
  code_postal?: string | null;
  ville?: string | null;
  pays?: string | null;
  created_at?: any | null;
};

type DuplicateGroup = {
  key: string;
  ville: string;
  code_postal: string;
  restaurants: RestaurantDoc[];
};

const COMMON_WORDS = [
  "restaurant",
  "resto",
  "chez",
  "snack",
  "le",
  "la",
  "les",
  "du",
  "de",
  "des",
  "au",
  "aux",
];

const normalizeString = (raw: string | null | undefined): string => {
  if (!raw) return "";
  let s = raw.trim().toLowerCase();

  s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  s = s.replace(/[-]+/g, " ");
  s = s.replace(/['.(),]/g, " ");

  const tokens = s
    .split(/\s+/)
    .filter(Boolean)
    .filter((w) => !COMMON_WORDS.includes(w));

  return tokens.join("");
};

const formatDate = (created_at: any | null | undefined): string => {
  if (!created_at) return "-";
  if (created_at.toDate) {
    const d = created_at.toDate() as Date;
    return d.toLocaleString("fr-FR");
  }
  if (typeof created_at === "string") {
    const d = new Date(created_at);
    if (!isNaN(d.getTime())) {
      return d.toLocaleString("fr-FR");
    }
    return created_at;
  }
  return "-";
};

export default function RestaurantsDoublonsScreen() {
  const router = useRouter();

  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [restaurants, setRestaurants] = useState<RestaurantDoc[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  useEffect(() => {
    const init = async () => {
      const ok = await isCurrentUserAdmin();
      setIsAdmin(ok);
      if (!ok) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const snap = await getDocs(collection(db, "restaurants"));
        const list: RestaurantDoc[] = [];
        snap.forEach((d) => {
          const data = d.data() as any;
          list.push({
            id: d.id,
            nom: data.nom ?? "",
            adresse: data.adresse ?? null,
            code_postal: data.code_postal ?? null,
            ville: data.ville ?? null,
            pays: data.pays ?? null,
            created_at: data.created_at ?? data.createdAt ?? null,
          });
        });
        setRestaurants(list);
      } catch (e) {
        console.error("Erreur chargement restaurants (doublons):", e);
        Alert.alert(
          "Erreur",
          "Impossible de charger la liste des restaurants."
        );
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  const groups: DuplicateGroup[] = useMemo(() => {
    if (!restaurants || restaurants.length === 0) return [];

    const map = new Map<string, DuplicateGroup>();

    for (const r of restaurants) {
      const villeRaw = r.ville || "";
      const codePostalRaw = r.code_postal || "";
      const nomRaw = r.nom || "";

      const villeNorm = normalizeString(villeRaw);
      const nomNorm = normalizeString(nomRaw);

      if (!villeNorm || !nomNorm) continue;

      const key = `${villeNorm}|${codePostalRaw}|${nomNorm}`;

      if (!map.has(key)) {
        map.set(key, {
          key,
          ville: villeRaw,
          code_postal: codePostalRaw,
          restaurants: [],
        });
      }
      map.get(key)!.restaurants.push(r);
    }

    const result = Array.from(map.values()).filter(
      (g) => g.restaurants.length >= 2
    );

    result.sort((a, b) => {
      const vA = (a.ville || "").toLowerCase();
      const vB = (b.ville || "").toLowerCase();
      if (vA !== vB) return vA.localeCompare(vB);
      const cpA = a.code_postal || "";
      const cpB = b.code_postal || "";
      if (cpA !== cpB) return cpA.localeCompare(cpB);
      return a.key.localeCompare(b.key);
    });

    return result;
  }, [restaurants]);

  const handleBack = () => {
    router.back();
  };

  const handleVoirDetail = (id: string) => {
    router.push({
      pathname: "/restaurants/[id]",
      params: { id, fromDuplicates: "1" },
    });
  };

  const confirmDeleteRestaurant = (r: RestaurantDoc) => {
    Alert.alert(
      "Supprimer ce restaurant",
      `Voulez-vous vraiment supprimer:\n\n${r.nom}\n${r.adresse || ""}\n${
        r.code_postal || ""
      } ${r.ville || ""}`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: () => handleDeleteRestaurant(r),
        },
      ]
    );
  };

  const handleDeleteRestaurant = async (r: RestaurantDoc) => {
    try {
      setDeletingId(r.id);
      await deleteDoc(doc(db, "restaurants", r.id));
      setRestaurants((prev) => prev.filter((x) => x.id !== r.id));
      Alert.alert("Succès", "Le restaurant a été supprimé.");
    } catch (e) {
      console.error("Erreur suppression restaurant (doublons):", e);
      Alert.alert(
        "Erreur",
        "Impossible de supprimer ce restaurant pour le moment."
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (isAdmin === null) {
    return (
      <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
        <ActivityIndicator size="large" color="#4E342E" />
      </SafeAreaView>
    );
  }

  if (!isAdmin) {
    return (
      <SafeAreaView
        style={styles.container}
        edges={["top", "bottom", "left", "right"]}
      >
        <View style={styles.center}>
          <Text style={styles.title}>
            Connexion requise pour accéder à l'administration
          </Text>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Text style={styles.backText}>◀ Retour</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView
        style={styles.container}
        edges={["top", "bottom", "left", "right"]}
      >
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#4E342E" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "bottom", "left", "right"]}
    >
      <View
        style={[
          styles.inner,
          isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
        ]}
      >
        <View style={styles.headerRow}>
          <Text style={styles.title}>Restaurants potentiellement en doublon</Text>
          <Text style={styles.subtitle}>
            Groupés par ville, code postal et nom normalisé (accents, tirets,
            mots génériques ignorés).
          </Text>
        </View>

        {groups.length === 0 ? (
          <View style={styles.center}>
            <Text style={styles.emptyText}>
              Aucun groupe de doublons détecté.
            </Text>
          </View>
        ) : (
          <FlatList
            data={groups}
            keyExtractor={(item) => item.key}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <View style={styles.groupCard}>
                <View style={styles.groupHeader}>
                  <Text style={styles.groupTitle}>
                    {item.ville || "-"} ({item.code_postal || "CP ?"})
                  </Text>
                  <Text style={styles.groupBadge}>
                    {item.restaurants.length} restos
                  </Text>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.groupScroll}
                >
                  {item.restaurants.map((r) => (
                    <View key={r.id} style={styles.restaurantCard}>
                      <Text style={styles.restName}>{r.nom || "-"}</Text>
                      <Text style={styles.restAddress}>
                        {r.adresse || "-"}
                      </Text>
                      <Text style={styles.restAddress}>
                        {(r.code_postal || "") + " " + (r.ville || "")}
                      </Text>
                      <Text style={styles.restMeta}>
                        Créé : {formatDate(r.created_at)}
                      </Text>

                      <View style={styles.restButtonsRow}>
                        <TouchableOpacity
                          style={styles.detailBtn}
                          onPress={() => handleVoirDetail(r.id)}
                        >
                          <Text style={styles.detailText}>Voir détail</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.deleteBtn}
                          onPress={() => confirmDeleteRestaurant(r)}
                          disabled={deletingId === r.id}
                        >
                          <Text style={styles.deleteText}>
                            {deletingId === r.id ? "..." : "Supprimer"}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </ScrollView>
              </View>
            )}
          />
        )}

        <View style={styles.footer}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Text style={styles.backText}>◀ Retour</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFDE7",
  },
  inner: {
    flex: 1,
  },
  headerRow: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: "#4E342E",
    textAlign: "center",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 12,
    color: "#6D4C41",
    textAlign: "center",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  emptyText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
  listContent: {
    paddingHorizontal: 12,
    paddingBottom: 20,
  },
  groupCard: {
    backgroundColor: "#FFE082",
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
  },
  groupHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  groupTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#4E342E",
    flex: 1,
  },
  groupBadge: {
    fontSize: 12,
    fontWeight: "700",
    color: "#4E342E",
    backgroundColor: "#FFCA28",
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 14,
  },
  groupScroll: {
    paddingVertical: 4,
  },
  restaurantCard: {
    width: 220,
    backgroundColor: "#FFF8E1",
    borderRadius: 10,
    padding: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#FFECB3",
  },
  restName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#3E2723",
    marginBottom: 2,
  },
  restAddress: {
    fontSize: 12,
    color: "#5D4037",
  },
  restMeta: {
    fontSize: 11,
    color: "#795548",
    marginTop: 4,
  },
  restButtonsRow: {
    flexDirection: "row",
    marginTop: 8,
    justifyContent: "space-between",
  },
  detailBtn: {
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 16,
    backgroundColor: "#4E342E",
  },
  detailText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#fff",
  },
  deleteBtn: {
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 16,
    backgroundColor: "#E53935",
  },
  deleteText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#fff",
  },
  footer: {
    paddingHorizontal: 12,
    paddingBottom: 12,
    paddingTop: 4,
    alignItems: "center",
  },
  backButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: "#E0F2F1",
  },
  backText: {
    fontSize: 14,
    color: "#379e66",
    fontWeight: "700",
  },
});
