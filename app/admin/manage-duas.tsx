// app/admin/manage-duas.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  Alert,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../../firebaseConfig";
import { isCurrentUserAdmin } from "@scripts/adminAccess";



type Category = "general" | "sunnite" | "jafarite";
type School = "general" | "sunni" | "shia";

type Dua = {
  id: string;
  context?: string;
  category?: Category;
  order?: number;
  raw: any;
};

const CONTEXT_OPTIONS: { key: string; label: string }[] = [
  { key: "", label: "Tous les contextes" },
  { key: "duas_diverses", label: "Duas diverses" },
  { key: "programmes_autres", label: "Autres duas (grandes, jafarites)" },
  { key: "programmes", label: "Quelques programmes" },
  { key: "going_to_mosque", label: "Aller à la mosquée" },
  { key: "after_prayer", label: "Après la prière" },
  { key: "before_sleep", label: "Avant de dormir" },
  { key: "after_eating", label: "Après avoir mangé" },
];

export default function AdminManageDuasScreen() {
  const router = useRouter();

  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [school, setSchool] = useState<School | "all">("all");
  const [context, setContext] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [duas, setDuas] = useState<Dua[]>([]);

  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const loadDuas = async () => {
    try {
      setLoading(true);
      const colRef = collection(db, "duas");
      const filters: any[] = [];

      if (context) {
        filters.push(where("context", "==", context));
      }

      if (school === "general") {
        filters.push(where("category", "==", "general"));
      } else if (school === "sunni") {
        filters.push(where("category", "==", "sunnite"));
      } else if (school === "shia") {
        filters.push(where("category", "==", "jafarite"));
      }

      const q = filters.length ? query(colRef, ...filters) : query(colRef);
      const snap = await getDocs(q);

      const items: Dua[] = [];
      snap.forEach((docSnap) => {
        const data = docSnap.data() as any;
        items.push({
          id: docSnap.id,
          context: data.context,
          category: data.category,
          order: data.order,
          raw: data,
        });
      });

      items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      setDuas(items);
    } catch (e) {
      console.error("Erreur chargement duas admin:", e);
      Alert.alert("Erreur", "Impossible de charger les duas.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      const ok = await isCurrentUserAdmin();
      setIsAdmin(ok);
      if (ok) {
        await loadDuas();
      }
    };
    init();
  }, []);

  const getTitle = (dua: Dua): string => {
    const data: any = dua.raw;

    if (typeof data.title === "string") {
      return data.title;
    }
    if (data.title && typeof data.title === "object") {
      if (typeof data.title.fr === "string") return data.title.fr;
      if (typeof data.title.ar === "string") return data.title.ar;
    }
    if (typeof data.titleFr === "string") {
      return data.titleFr;
    }
    if (typeof data.text?.fr === "string") {
      return data.text.fr;
    }
    return "";
  };

  const confirmDelete = (dua: Dua) => {
    const title = getTitle(dua) || "(sans titre)";
    Alert.alert("Confirmation", `Supprimer la dua "${title}" ?`, [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer",
        style: "destructive",
        onPress: () => deleteDua(dua),
      },
    ]);
  };

  const deleteDua = async (dua: Dua) => {
    try {
      const ref = doc(db, "duas", dua.id);
      await deleteDoc(ref);
      setDuas((prev) => prev.filter((d) => d.id !== dua.id));
    } catch (e) {
      console.error("Erreur suppression dua:", e);
      Alert.alert("Erreur", "Impossible de supprimer cette dou‘a.");
    }
  };

  const goBack = () => router.back();

  const goToEdit = (dua: Dua) => {
    const data: any = dua.raw;
    const cat = data.category as Category | undefined;

    const categoryParam: Category =
      cat === "general" || cat === "sunnite" || cat === "jafarite"
        ? cat
        : "general";

    router.push({
      pathname: "/admin/edit-dua",
      params: {
        id: dua.id,
        category: categoryParam,
        subCategory: data.context || "duas_diverses",
      },
    });
  };

  const currentContextLabel =
    CONTEXT_OPTIONS.find((c) => c.key === context)?.label ||
    "Tous les contextes";

  if (isAdmin === null) {
    return (
      <View style={styles.page}>
        <ActivityIndicator size="large" color="#4E342E" />
      </View>
    );
  }

  if (!isAdmin) {
    return (
      <View style={styles.page}>
        <Text style={styles.title}>
          Connexion requise pour accéder à l'administration
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <View
        style={[
          styles.inner,
          isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
        ]}
      >
        <Text style={styles.title}>Gérer les Duas</Text>

        <Text style={styles.sectionTitle}>École</Text>
        <View style={styles.chipsRow}>
          <FilterChip
            label="Toutes"
            selected={school === "all"}
            onPress={() => setSchool("all")}
          />
          <FilterChip
            label="Général"
            selected={school === "general"}
            onPress={() => setSchool("general")}
          />
          <FilterChip
            label="Sunnites"
            selected={school === "sunni"}
            onPress={() => setSchool("sunni")}
          />
          <FilterChip
            label="Jafarites"
            selected={school === "shia"}
            onPress={() => setSchool("shia")}
          />
        </View>

        <Text style={styles.sectionTitle}>Menu / Contexte</Text>
        <View style={styles.chipsRow}>
          {CONTEXT_OPTIONS.map((opt) => (
            <FilterChip
              key={opt.key || "all"}
              label={opt.label}
              selected={context === opt.key}
              onPress={() => setContext(opt.key)}
            />
          ))}
        </View>

        <TouchableOpacity style={styles.reloadBtn} onPress={loadDuas}>
          <Text style={styles.reloadText}>Recharger</Text>
        </TouchableOpacity>

        <Text style={styles.currentFilter}>
          Filtre actuel :{" "}
          {school === "all"
            ? "Toutes les écoles"
            : school === "general"
            ? "Général"
            : school === "sunni"
            ? "Sunnites"
            : "Jafarites"}{" "}
          / {currentContextLabel}
        </Text>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#1a2132" />
          </View>
        ) : (
          <FlatList
            data={duas}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => {
              const data: any = item.raw;
              const title = getTitle(item);

              const schoolLabel =
                data.category === "general"
                  ? "Général"
                  : data.category === "sunnite"
                  ? "Sunnite"
                  : data.category === "jafarite"
                  ? "Jafarite"
                  : "-";

              const contextLabel =
                CONTEXT_OPTIONS.find((c) => c.key === item.context)?.label ||
                item.context ||
                "-";

              const isJafariteAutresGrandes =
                data.category === "jafarite" &&
                data.context === "programmes_autres";

              return (
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>
                    {title || "(sans titre)"}
                  </Text>

                  <View style={styles.badgesRow}>
                    <View style={[styles.badge, styles.badgeSchool]}>
                      <Text style={styles.badgeText}>{schoolLabel}</Text>
                    </View>

                    <View style={[styles.badge, styles.badgeContext]}>
                      <Text style={styles.badgeText}>{contextLabel}</Text>
                    </View>

                    {isJafariteAutresGrandes && (
                      <View style={[styles.badge, styles.badgeHighlight]}>
                        <Text style={styles.badgeText}>
                          Grandes duas → Autres duas
                        </Text>
                      </View>
                    )}
                  </View>

                  <Text style={styles.cardMeta}>
                    Ordre : {item.order ?? "-"}
                  </Text>

                  <View style={styles.actionsRow}>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => goToEdit(item)}
                    >
                      <Text style={styles.actionText}>Modifier</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.actionBtn, styles.deleteBtn]}
                      onPress={() => confirmDelete(item)}
                    >
                      <Text style={styles.actionText}>Supprimer</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            }}
            ListEmptyComponent={
              <View style={styles.center}>
                <Text>Aucune dua trouvée avec ces filtres.</Text>
              </View>
            }
          />
        )}

        <View style={styles.footer}>
          <TouchableOpacity style={styles.backBtn} onPress={goBack}>
            <Text style={styles.backText}>Retour</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

type FilterChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

function FilterChip({ label, selected, onPress }: FilterChipProps) {
  return (
    <TouchableOpacity
      style={[styles.chip, selected && styles.chipSelected]}
      onPress={onPress}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#FFFDE7",
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 16,
  },
  inner: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    color: "#4E342E",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#4E342E",
    marginBottom: 6,
    marginTop: 4,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 8,
  },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#4E342E",
    backgroundColor: "#FFFDE7",
  },
  chipSelected: {
    backgroundColor: "#4E342E",
  },
  chipText: {
    color: "#4E342E",
    fontSize: 13,
    fontWeight: "600",
  },
  chipTextSelected: {
    color: "#FFFDE7",
  },
  reloadBtn: {
    alignSelf: "flex-start",
    backgroundColor: "#FFD700",
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 4,
  },
  reloadText: {
    fontWeight: "600",
    color: "#181c24",
    fontSize: 13,
  },
  currentFilter: {
    fontSize: 12,
    color: "#5D4037",
    marginBottom: 8,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    paddingBottom: 80,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#d0d7de",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1a2132",
    marginBottom: 4,
  },
  badgesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 6,
    alignItems: "center",
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeSchool: {
    backgroundColor: "#E3F2FD",
  },
  badgeContext: {
    backgroundColor: "#FFF3E0",
  },
  badgeHighlight: {
    backgroundColor: "#C8E6C9",
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#3E2723",
  },
  cardMeta: {
    fontSize: 12,
    color: "#555",
    marginBottom: 8,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  actionBtn: {
    backgroundColor: "#FFE082",
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginLeft: 6,
  },
  deleteBtn: {
    backgroundColor: "#FF6B6B",
  },
  actionText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#181c24",
  },
  footer: {
    marginTop: 8,
    alignItems: "center",
  },
  backBtn: {
    backgroundColor: "#FFEB3B",
    paddingVertical: 10,
    paddingHorizontal: 40,
    borderRadius: 24,
  },
  backText: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#181c24",
  },
});
