// app/admin/manage-shia-quotidiennes.tsx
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
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "../../firebaseConfig";
import { isCurrentUserAdmin } from "@scripts/adminAccess";



type ShiaQuotidienneDua = {
  id: string;
  titleFr?: string;
  order?: number;
  text?: {
    ar?: string | null;
    fr?: string | null;
  };
  reference?: string | null;
};

export default function AdminManageShiaQuotidiennesScreen() {
  const router = useRouter();

  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [duas, setDuas] = useState<ShiaQuotidienneDua[]>([]);

  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const loadDuas = async () => {
    try {
      setLoading(true);
      const colRef = collection(db, "shia_quotidiennes_duas");
      const snap = await getDocs(colRef);

      const items: ShiaQuotidienneDua[] = [];
      snap.forEach((docSnap) => {
        const data = docSnap.data() as any;
        items.push({
          id: docSnap.id,
          titleFr: data.text?.fr || data.title?.fr || data.title || "",
          order: data.order,
          text: data.text,
          reference: data.reference,
        });
      });

      items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      setDuas(items);
    } catch (e) {
      console.error(
        "Erreur chargement shia_quotidiennes_duas admin:",
        e
      );
      Alert.alert(
        "Erreur",
        "Impossible de charger les duas quotidiennes jafarites."
      );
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

  const confirmDelete = (dua: ShiaQuotidienneDua) => {
    Alert.alert(
      "Confirmation",
      `Supprimer la dua "${dua.titleFr || "(sans titre)"}" ?`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: () => deleteDua(dua),
        },
      ]
    );
  };

  const deleteDua = async (dua: ShiaQuotidienneDua) => {
    try {
      const ref = doc(db, "shia_quotidiennes_duas", dua.id);
      await deleteDoc(ref);
      setDuas((prev) => prev.filter((d) => d.id !== dua.id));
    } catch (e) {
      console.error("Erreur suppression shia_quotidienne dua:", e);
      Alert.alert(
        "Erreur",
        "Impossible de supprimer cette dou‘a quotidienne jafarite."
      );
    }
  };

  const goBack = () => router.back();

  const goToEdit = (dua: ShiaQuotidienneDua) => {
    Alert.alert(
      "À implémenter",
      "Édition des duas de shia_quotidiennes_duas à brancher plus tard."
    );
  };

  if (isAdmin === null) {
    return (
      <View style={styles.page}>
        <ActivityIndicator size="large" color="#1a2132" />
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
        <Text style={styles.title}>
          Gérer les Duas quotidiennes (Jafarites)
        </Text>

        <TouchableOpacity style={styles.reloadBtn} onPress={loadDuas}>
          <Text style={styles.reloadText}>Recharger</Text>
        </TouchableOpacity>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#1a2132" />
          </View>
        ) : (
          <FlatList
            data={duas}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>
                  {item.titleFr || "(sans titre)"}
                </Text>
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
            )}
            ListEmptyComponent={
              <View style={styles.center}>
                <Text>Aucune dua trouvée dans shia_quotidiennes_duas.</Text>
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
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    color: "#4E342E",
    marginBottom: 12,
  },
  reloadBtn: {
    alignSelf: "flex-start",
    backgroundColor: "#FFD700",
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 8,
  },
  reloadText: {
    fontWeight: "600",
    color: "#181c24",
    fontSize: 13,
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
