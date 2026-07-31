// app/admin/validation-avis.tsx
import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
  Platform,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { db } from "@/firebaseConfig";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  setDoc,
} from "firebase/firestore";

import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";
import { isCurrentUserAdmin } from "@scripts/adminAccess";
import { SafeAreaView } from "react-native-safe-area-context";

const ADMIN_EMAILS = ["kbeghri@gmail.com"];
const USER_EMAIL_KEY = "user_email";

interface CustomExpoConfig {
  extra?: {
    eas?: {
      projectId?: string;
    };
  };
}

async function registerForPushNotificationsAsync(userId: string) {
  if (!Device.isDevice) {
    return;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== "granted") {
    finalStatus = (await Notifications.requestPermissionsAsync()).status;
  }
  if (finalStatus !== "granted") {
    return;
  }

  const projectId = (Constants.expoConfig as CustomExpoConfig)?.extra?.eas
    ?.projectId;

  try {
    const token = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : {}
    );

    const tokensRef = doc(db, "admin_tokens", userId);
    await setDoc(tokensRef, { token }, { merge: true });

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#FF231F7C",
      });
    }

    return token;
  } catch (e) {
    console.log("[Notifications] Expo token error", e);
    return;
  }
}

export default function ValidationAvis() {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [avis, setAvis] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const fetchAvis = useCallback(async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "avis"), where("valide", "==", false));
      const qs = await getDocs(q);
      const data: any[] = [];
      qs.forEach((docSnap) =>
        data.push({ id: docSnap.id, ...docSnap.data() })
      );
      setAvis(data);
    } catch (error) {
      Alert.alert("Erreur", "Impossible de charger les avis non validés.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const checkAdminAndInit = async () => {
      try {
        const ok = await isCurrentUserAdmin();
        if (!ok) {
          setIsAdmin(false);
          setLoading(false);
          return;
        }

        setIsAdmin(true);

        const email = await AsyncStorage.getItem(USER_EMAIL_KEY);
        const emailNorm = email?.trim().toLowerCase() || null;
        const isAdminEmail = emailNorm && ADMIN_EMAILS.includes(emailNorm);

        if (isAdminEmail) {
          await registerForPushNotificationsAsync("admin-" + emailNorm);
        }

        await fetchAvis();
      } catch (e) {
        console.error("Erreur check admin/avis:", e);
        setIsAdmin(false);
        setLoading(false);
      }
    };

    checkAdminAndInit();
  }, [fetchAvis]);

  const handleValidate = async (id: string) => {
    try {
      await updateDoc(doc(db, "avis", id), { valide: true });
      Alert.alert("Validé ✅", "L'avis a été publié avec succès.");
      await fetchAvis();
    } catch (error) {
      console.error("Erreur validation :", error);
      Alert.alert("Erreur", "Impossible de valider cet avis.");
    }
  };

  const handleDelete = async (id: string) => {
    Alert.alert(
      "Confirmation",
      "Voulez-vous vraiment supprimer cet avis ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteDoc(doc(db, "avis", id));
              Alert.alert("Supprimé 🗑️", "L'avis a été supprimé.");
              await fetchAvis();
            } catch (error) {
              console.error("Erreur suppression :", error);
              Alert.alert("Erreur", "Impossible de supprimer cet avis.");
            }
          },
        },
      ]
    );
  };

  const renderAvis = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <Text style={styles.nom}>
        {item.nom_utilisateur || "Utilisateur inconnu"}
      </Text>
      <Text style={styles.note}>Note : {item.note}/10</Text>
      <Text style={styles.commentaire}>{item.commentaire}</Text>
      {item.facture_url && (
        <TouchableOpacity
          onPress={() =>
            router.push({
              pathname: "/ajout-avis",
              params: { image: item.facture_url },
            })
          }
        >
          <Text style={styles.link}>Voir la facture 🧾</Text>
        </TouchableOpacity>
      )}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#4CAF50" }]}
          onPress={() => handleValidate(item.id)}
        >
          <Text style={styles.buttonText}>Valider</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#E53935" }]}
          onPress={() => handleDelete(item.id)}
        >
          <Text style={styles.buttonText}>Supprimer</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (isAdmin === null) {
    return (
      <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
        <View
          style={[
            styles.inner,
            isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
          ]}
        >
          <View style={styles.loadingCenter}>
            <ActivityIndicator size="large" color="#4CAF50" />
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
          <View style={styles.loadingCenter}>
            <Text style={styles.title}>
              Connexion requise pour accéder à l'administration
            </Text>
            <TouchableOpacity
              style={styles.returnButton}
              onPress={() => router.back()}
            >
              <Text style={styles.returnText}>Retour</Text>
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
        <Text style={styles.title}>Validation des avis en attente 🕓</Text>

        {loading ? (
          <View style={styles.loadingCenter}>
            <ActivityIndicator size="large" color="#4CAF50" />
          </View>
        ) : avis.length === 0 ? (
          <Text style={styles.noAvis}>Aucun avis en attente 📭</Text>
        ) : (
          <FlatList
            data={avis}
            keyExtractor={(item) => item.id}
            renderItem={renderAvis}
            contentContainerStyle={styles.flatListContent}
          />
        )}

        <View style={styles.bottomContainer}>
          <TouchableOpacity
            style={styles.returnButton}
            onPress={() => router.back()}
          >
            <Text style={styles.returnText}>Retour</Text>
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
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    color: "#4E342E",
    marginBottom: 20,
  },
  loadingCenter: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    backgroundColor: "#FFF",
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
    borderColor: "#E0E0E0",
    borderWidth: 1,
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  nom: { fontSize: 17, fontWeight: "bold", color: "#3E2723" },
  note: { fontSize: 14, color: "#4E342E", marginTop: 4 },
  commentaire: { fontSize: 14, color: "#555", marginTop: 8 },
  link: { color: "#1E88E5", marginTop: 10, textDecorationLine: "underline" },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
  },
  button: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  noAvis: {
    textAlign: "center",
    color: "#666",
    fontStyle: "italic",
    marginTop: 50,
    fontSize: 16,
  },
  flatListContent: {
    paddingVertical: 15,
  },
  bottomContainer: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 10,
  },
  returnButton: {
    backgroundColor: "#FFEB3B",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignSelf: "center",
    minWidth: 80,
  },
  returnText: {
    color: "#000",
    fontWeight: "bold",
    fontSize: 15,
    textAlign: "center",
  },
});