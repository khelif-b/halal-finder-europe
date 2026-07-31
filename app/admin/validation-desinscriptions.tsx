// app/admin/validation-desinscriptions.tsx
import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  Alert,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import {
  collection,
  getDocs,
  deleteDoc,
  doc,
  orderBy,
  query,
} from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { isCurrentUserAdmin } from "@scripts/adminAccess";


import { SafeAreaView } from "react-native-safe-area-context";

type DeletionRequest = {
  id: string;
  email?: string | null;
  createdAt?: Date | null;
  status?: string;
};

export default function AdminValidationDesinscriptionsScreen() {
  const router = useRouter();
  const [items, setItems] = useState<DeletionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const loadRequests = useCallback(async () => {
    try {
      setLoading(true);
      const colRef = collection(db, "deletion_requests");
      const q = query(colRef, orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      const results: DeletionRequest[] = [];
      snap.forEach((d) => {
        const data = d.data() as any;
        results.push({
          id: d.id,
          email: data.email ?? null,
          createdAt: data.createdAt?.toDate?.() ?? null,
          status: data.status ?? "pending",
        });
      });
      setItems(results);
    } catch (e) {
      console.error("Erreur chargement demandes suppression:", e);
      Alert.alert("Erreur", "Impossible de charger les demandes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const checkAdminAndLoad = async () => {
      const ok = await isCurrentUserAdmin();
      setIsAdmin(ok);
      if (ok) {
        await loadRequests();
      } else {
        setLoading(false);
      }
    };
    checkAdminAndLoad();
  }, [loadRequests]);

  const handleDelete = (req: DeletionRequest) => {
    Alert.alert(
      "Supprimer la demande",
      `Supprimer la demande de suppression pour ${
        req.email || "(email inconnu)"
      } ?\n\nAttention : pense à supprimer ses données dans les collections concernées avant de valider.`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteDoc(doc(db, "deletion_requests", req.id));
              setItems((prev) => prev.filter((i) => i.id !== req.id));
            } catch (e) {
              console.error("Erreur suppression demande:", e);
              Alert.alert("Erreur", "Impossible de supprimer cette demande.");
            }
          },
        },
      ]
    );
  };

  const goBack = () => router.back();

  if (isAdmin === null) {
    return (
      <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
        <View
          style={[
            styles.inner,
            isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
          ]}
        >
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#1a2132" />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (!isAdmin) {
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
          <View style={styles.center}>
            <Text style={styles.title}>
              Connexion requise pour accéder à l'administration
            </Text>
            <TouchableOpacity style={styles.backBtn} onPress={goBack}>
              <Text style={styles.backText}>Retour</Text>
            </TouchableOpacity>
          </View>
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
        <View
          style={[
            styles.inner,
            isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
          ]}
        >
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#1a2132" />
          </View>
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
        <Text style={styles.title}>Demandes de désinscription</Text>

        <TouchableOpacity style={styles.reloadBtn} onPress={loadRequests}>
          <Text style={styles.reloadText}>Recharger</Text>
        </TouchableOpacity>

        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text>Aucune demande de suppression.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.email}>
                {item.email || "(aucun email renseigné)"}
              </Text>
              <Text style={styles.meta}>
                Statut : {item.status ?? "pending"}
              </Text>
              {item.createdAt && (
                <Text style={styles.meta}>
                  Créée le : {item.createdAt.toLocaleString()}
                </Text>
              )}

              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => handleDelete(item)}
              >
                <Text style={styles.deleteText}>Supprimer la demande</Text>
              </TouchableOpacity>
            </View>
          )}
        />

        <View style={styles.footer}>
          <TouchableOpacity style={styles.backBtn} onPress={goBack}>
            <Text style={styles.backText}>Retour</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
  },
  inner: {
    flex: 1,
    paddingTop: 24,
    paddingHorizontal: 16,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#181c24",
    textAlign: "center",
    marginBottom: 12,
  },
  reloadBtn: {
    alignSelf: "center",
    backgroundColor: "#1a2132",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 18,
    marginBottom: 8,
  },
  reloadText: {
    color: "#FFD700",
    fontWeight: "bold",
    fontSize: 13,
  },
  listContent: {
    paddingBottom: 80,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#d0d7de",
  },
  email: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1a2132",
    marginBottom: 4,
  },
  meta: {
    fontSize: 13,
    color: "#555",
  },
  deleteBtn: {
    marginTop: 10,
    backgroundColor: "#d32f2f",
    borderRadius: 18,
    paddingVertical: 6,
    paddingHorizontal: 12,
    alignSelf: "flex-start",
  },
  deleteText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 13,
  },
  footer: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#d0d7de",
    backgroundColor: "rgb(222,241,237)",
  },
  backBtn: {
    alignSelf: "center",
    backgroundColor: "#FFD700",
    borderRadius: 22,
    paddingVertical: 8,
    paddingHorizontal: 40,
  },
  backText: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#181c24",
  },
});
