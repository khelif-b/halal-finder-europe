// app/admin/liste-users.tsx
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
  orderBy,
  query,
  doc,
  deleteDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { isCurrentUserAdmin } from "@scripts/adminAccess";


import { getDatabase, ref, onValue, off } from "firebase/database";

type UserListItem = {
  id: string;
  email?: string | null;
  pseudo?: string | null;
  ville?: string | null;
  created_at?: any | null;
  online?: boolean;
  uid?: string | null;
};

export default function UsersListScreen() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  const [onlineMap, setOnlineMap] = useState<Record<string, boolean>>({});
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const applyOnlineAndSort = useCallback(
    (base: UserListItem[], online: Record<string, boolean>): UserListItem[] => {
      const withOnline = base.map((u) => ({
        ...u,
        online: u.uid ? online[u.uid] ?? false : false,
      }));

      return withOnline.sort((a, b) => {
        if (a.online === b.online) {
          const ta = a.created_at?.seconds ?? 0;
          const tb = b.created_at?.seconds ?? 0;
          return tb - ta;
        }
        return a.online ? -1 : 1;
      });
    },
    []
  );

  const loadUsers = useCallback(async () => {
    try {
      const qUsers = query(collection(db, "users"), orderBy("createdAt", "desc"));
      const snap = await getDocs(qUsers);

      const list: UserListItem[] = [];
      snap.forEach((docSnap) => {
        const data = docSnap.data() as any;
        list.push({
          id: docSnap.id,
          email: data.email ?? null,
          pseudo: data.pseudo ?? null,
          ville: data.ville ?? null,
          created_at: data.created_at ?? data.createdAt ?? null,
          uid: data.uid ?? null,
        });
      });

      setUsers((_) => applyOnlineAndSort(list, onlineMap));
      setLoading(false);
    } catch (e) {
      console.error("Erreur chargement liste users:", e);
      Alert.alert("Erreur", "Impossible de charger la liste des utilisateurs.");
      setLoading(false);
    }
  }, [onlineMap, applyOnlineAndSort]);

  useEffect(() => {
    let unsubscribePresence: (() => void) | null = null;

    const init = async () => {
      const ok = await isCurrentUserAdmin();
      setIsAdmin(ok);

      if (!ok) {
        setLoading(false);
        return;
      }

      await loadUsers();

      const rtdb = getDatabase();
      const statusRef = ref(rtdb, "status");
      const callback = (snapshot: any) => {
        const val = snapshot.val() || {};
        const map: Record<string, boolean> = {};
        Object.keys(val).forEach((k) => {
          map[k] = val[k]?.state === "online";
        });
        setOnlineMap((old) => {
          const merged = { ...map };
          setUsers((prev) => applyOnlineAndSort(prev, merged));
          return merged;
        });
      };
      onValue(statusRef, callback);
      unsubscribePresence = () => off(statusRef, "value", callback);
    };

    init();

    return () => {
      if (unsubscribePresence) unsubscribePresence();
    };
  }, [loadUsers, applyOnlineAndSort]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const clearSelection = () => {
    setSelectedIds(new Set());
  };

  const handleDeleteOne = (id: string) => {
    Alert.alert(
      "Supprimer l'utilisateur",
      "Confirmez-vous la suppression de cet utilisateur ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteDoc(doc(db, "users", id));
              setUsers((prev) => prev.filter((u) => u.id !== id));
              setSelectedIds((prev) => {
                const next = new Set(prev);
                next.delete(id);
                return next;
              });
            } catch (e) {
              console.error("Erreur suppression utilisateur:", e);
              Alert.alert(
                "Erreur",
                "Impossible de supprimer cet utilisateur."
              );
            }
          },
        },
      ]
    );
  };

  const handleDeleteSelected = () => {
    if (selectedIds.size === 0) return;

    Alert.alert(
      "Supprimer la sélection",
      `Supprimer ${selectedIds.size} utilisateur(s) sélectionné(s) ?`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            try {
              const batch = writeBatch(db);
              selectedIds.forEach((id) => {
                batch.delete(doc(db, "users", id));
              });
              await batch.commit();

              setUsers((prev) =>
                prev.filter((u) => !selectedIds.has(u.id))
              );
              clearSelection();
            } catch (e) {
              console.error("Erreur suppression multiple:", e);
              Alert.alert(
                "Erreur",
                "Impossible de supprimer les utilisateurs sélectionnés."
              );
            }
          },
        },
      ]
    );
  };

  const handleBack = () => {
    router.back();
  };

  const renderItem = ({ item }: { item: UserListItem }) => {
    const selected = selectedIds.has(item.id);
    return (
      <TouchableOpacity
        onPress={() => toggleSelect(item.id)}
        onLongPress={() => handleDeleteOne(item.id)}
        style={[
          styles.card,
          selected && styles.cardSelected,
        ]}
      >
        <View style={styles.rowTop}>
          <Text style={styles.email}>
            {item.pseudo || "(sans pseudo)"}{" "}
            {item.email ? `- ${item.email}` : "- (aucun email)"}
          </Text>
          <View style={styles.rowRight}>
            <View
              style={[
                styles.statusDot,
                item.online ? styles.statusOnline : styles.statusOffline,
              ]}
            />
            {selected && <Text style={styles.selectedMark}>✓</Text>}
          </View>
        </View>
        <Text style={styles.infoLine}>
          Ville : {item.ville || "-"}
        </Text>
        <Text style={styles.infoLineSmall}>
          id: {item.id}
          {item.uid ? ` | uid: ${item.uid}` : ""}
        </Text>
      </TouchableOpacity>
    );
  };

  if (isAdmin === null) {
    return (
      <View style={styles.safe}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#379e66" />
        </View>
      </View>
    );
  }

  if (!isAdmin) {
    return (
      <View style={styles.safe}>
        <View style={styles.center}>
          <Text style={styles.title}>
            Connexion requise pour accéder à l'administration
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.safe}>
      <View
        style={[
          styles.inner,
          isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
        ]}
      >
        <View style={styles.headerRow}>
          <Text style={styles.title}>Liste des utilisateurs</Text>
        </View>

        <View style={styles.content}>
          {loading ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" color="#379e66" />
            </View>
          ) : users.length === 0 ? (
            <View style={styles.center}>
              <Text style={styles.emptyText}>Aucun utilisateur.</Text>
            </View>
          ) : (
            <FlatList
              data={users}
              keyExtractor={(item) => item.id}
              renderItem={renderItem}
              contentContainerStyle={styles.listContent}
            />
          )}
        </View>

        <View style={styles.footer}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Text style={styles.backText}>◀ Retour</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.deleteSelectedButton,
              selectedIds.size === 0 && styles.deleteSelectedDisabled,
            ]}
            disabled={selectedIds.size === 0}
            onPress={handleDeleteSelected}
          >
            <Text style={styles.deleteSelectedText}>
              Supprimer la sélection ({selectedIds.size})
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFDE7",
    paddingTop: 40,
    paddingHorizontal: 12,
    paddingBottom: 16,
  },
  inner: {
    flex: 1,
  },
  headerRow: {
    marginBottom: 8,
    alignItems: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: "#4E342E",
  },
  content: {
    flex: 1,
  },
  footer: {
    paddingTop: 8,
    alignItems: "center",
    gap: 8,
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
  deleteSelectedButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: "#d32f2f",
  },
  deleteSelectedDisabled: {
    opacity: 0.4,
  },
  deleteSelectedText: {
    fontSize: 14,
    color: "#fff",
    fontWeight: "700",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: 14,
    color: "#666",
  },
  listContent: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "#FFE082",
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
  },
  cardSelected: {
    borderWidth: 2,
    borderColor: "#d32f2f",
  },
  rowTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  email: {
    fontSize: 14,
    fontWeight: "700",
    color: "#4E342E",
  },
  infoLine: {
    fontSize: 13,
    color: "#4E342E",
    marginTop: 4,
  },
  infoLineSmall: {
    fontSize: 11,
    color: "#555",
    marginTop: 2,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  statusOnline: {
    backgroundColor: "#43A047",
  },
  statusOffline: {
    backgroundColor: "#BDBDBD",
  },
  selectedMark: {
    fontSize: 14,
    color: "#d32f2f",
    fontWeight: "700",
  },
});
