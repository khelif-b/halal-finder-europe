// app/admin/user-detail.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  useWindowDimensions,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { isCurrentUserAdmin } from "@scripts/adminAccess";


import { SafeAreaView } from "react-native-safe-area-context";

type UserDetail = {
  id: string;
  email?: string | null;
  pseudo?: string | null;
  ville?: string | null;
};

export default function UserDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserDetail | null>(null);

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

      if (!id) {
        Alert.alert("Erreur", "Identifiant utilisateur manquant.");
        setLoading(false);
        return;
      }

      try {
        const ref = doc(db, "users", String(id));
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          Alert.alert("Info", "Utilisateur introuvable.");
          setUser(null);
        } else {
          const data = snap.data() as any;
          setUser({
            id: snap.id,
            email: data.email ?? null,
            pseudo: data.pseudo ?? null,
            ville: data.ville ?? null,
          });
        }
      } catch (e) {
        console.error("Erreur chargement fiche utilisateur:", e);
        Alert.alert("Erreur", "Impossible de charger la fiche utilisateur.");
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [id]);

  const handleBack = () => router.back();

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
            <ActivityIndicator size="large" color="#4E342E" />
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
            <TouchableOpacity onPress={handleBack} style={styles.backButton}>
              <Text style={styles.backText}>◀ Retour</Text>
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
            <ActivityIndicator size="large" color="#4E342E" />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (!user) {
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
            <Text style={styles.emptyText}>Utilisateur introuvable.</Text>
            <TouchableOpacity onPress={handleBack} style={styles.backButton}>
              <Text style={styles.backText}>◀ Retour</Text>
            </TouchableOpacity>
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
        <View style={styles.content}>
          <Text style={styles.title}>Fiche utilisateur</Text>

          <View style={styles.card}>
            <Text style={styles.label}>Pseudo</Text>
            <Text style={styles.value}>{user.pseudo || "-"}</Text>

            <Text style={styles.label}>Email</Text>
            <Text style={styles.value}>
              {user.email || "(aucun email)"}
            </Text>

            <Text style={styles.label}>Ville</Text>
            <Text style={styles.value}>{user.ville || "-"}</Text>
          </View>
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
  container: {
    flex: 1,
    backgroundColor: "#FFFDE7",
  },
  inner: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingTop: 16,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: "#4E342E",
    textAlign: "center",
    marginBottom: 12,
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
    marginBottom: 12,
  },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#4E342E",
    marginTop: 6,
  },
  value: {
    fontSize: 13,
    color: "#424242",
  },
  footer: {
    paddingHorizontal: 16,
    paddingBottom: 8,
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
