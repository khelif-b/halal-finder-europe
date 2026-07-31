// app/admin/validation-users.tsx
import React, { useEffect, useState } from "react";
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
  query,
  where,
  onSnapshot,
  updateDoc,
  doc,
} from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { Auth } from "firebase/auth";
import { SafeAreaView } from "react-native-safe-area-context";

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { auth }: { auth: Auth } = require("@/firebaseConfig");

type UserItem = {
  id: string;
  email?: string | null;
  pseudo?: string | null;
  ville?: string | null;
  status?: string;
  uid?: string | null;
};

export default function ValidationUsersScreen() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<UserItem[]>([]);

  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  useEffect(() => {
    let unsubscribe: (() => void) | null = null;

    const init = async () => {
      const qUsers = query(
        collection(db, "users"),
        where("status", "==", "pending")
      );

      unsubscribe = onSnapshot(
        qUsers,
        (snapshot) => {
          const list: UserItem[] = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data() as any;
            list.push({
              id: docSnap.id,
              email: data.email ?? null,
              pseudo: data.pseudo ?? null,
              ville: data.ville ?? null,
              status: data.status,
              uid: data.uid ?? null,
            });
          });
          console.log("Users pending snapshot:", list.length);
          setUsers(list);
          setLoading(false);
        },
        (error) => {
          console.error("Erreur chargement users pending:", error);
          Alert.alert(
            "Erreur",
            "Impossible de charger les utilisateurs en attente."
          );
          setLoading(false);
        }
      );
    };

    init();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const updateStatus = async (
    userId: string,
    newStatus: "accepted" | "refused"
  ) => {
    console.log("DEBUG AUTH EMAIL =", auth.currentUser?.email);
    console.log("Updating user", userId, "to", newStatus);
    try {
      const ref = doc(db, "users", userId);
      await updateDoc(ref, { status: newStatus });
      console.log("Update done");
    } catch (e) {
      console.error("Erreur mise à jour statut utilisateur:", e);
      Alert.alert("Erreur", "Impossible de mettre à jour le statut.");
    }
  };

  const handleApprove = (userId: string) => {
    Alert.alert(
      "Valider l'utilisateur",
      "Confirmez-vous la validation de cet utilisateur ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Valider",
          style: "default",
          onPress: () => updateStatus(userId, "accepted"),
        },
      ]
    );
  };

  const handleReject = (userId: string) => {
    Alert.alert(
      "Refuser l'utilisateur",
      "Confirmez-vous le refus de cet utilisateur ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Refuser",
          style: "destructive",
          onPress: () => updateStatus(userId, "refused"),
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: UserItem }) => (
    <View style={styles.card}>
      <Text style={styles.email}>
        {item.pseudo || "(sans pseudo)"}{" "}
        {item.email ? `- ${item.email}` : "- (aucun email)"}
      </Text>
      <Text style={styles.infoLine}>
        Ville : {item.ville || "-"}
      </Text>
      <Text style={styles.infoLineSmall}>
        id: {item.id} | status: {item.status}
      </Text>
      {item.uid && <Text style={styles.infoLineSmall}>uid: {item.uid}</Text>}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={[styles.button, styles.approveButton]}
          onPress={() => handleApprove(item.id)}
        >
          <Text style={styles.buttonText}>Valider</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.rejectButton]}
          onPress={() => handleReject(item.id)}
        >
          <Text style={styles.buttonText}>Refuser</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const handleBack = () => {
    router.back();
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
        <View
          style={[
            styles.inner,
            isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
          ]}
        >
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#379e66" />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={styles.safe}
      edges={["top", "bottom", "left", "right"]}
    >
      <View
        style={[
          styles.inner,
          isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
        ]}
      >
        <View style={styles.headerRow}>
          <Text style={styles.title}>Validation des utilisateurs</Text>
        </View>

        <View style={styles.content}>
          {users.length === 0 ? (
            <View style={styles.center}>
              <Text style={styles.emptyText}>Aucun utilisateur en attente.</Text>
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
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFDE7",
  },
  inner: {
    flex: 1,
    paddingTop: 40,
    paddingHorizontal: 12,
    paddingBottom: 16,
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
  email: {
    fontSize: 14,
    fontWeight: "700",
    color: "#4E342E",
    marginBottom: 4,
  },
  infoLine: {
    fontSize: 13,
    color: "#4E342E",
  },
  infoLineSmall: {
    fontSize: 11,
    color: "#555",
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: "row",
    marginTop: 8,
    justifyContent: "flex-end",
    gap: 8,
  },
  button: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  approveButton: {
    backgroundColor: "#379e66",
  },
  rejectButton: {
    backgroundColor: "#d32f2f",
  },
  buttonText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#fff",
  },
});
