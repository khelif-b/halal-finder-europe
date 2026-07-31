// app/duas/pf-login.tsx
import React, { useState } from "react";
import {
  View,
  TextInput,
  Button,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { signInWithEmailAndPassword, Auth } from "firebase/auth";
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { auth }: { auth: Auth } = require("../../firebaseConfig");
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebaseConfig";

const USER_EMAIL_KEY = "user_email";
const ADMIN_EMAIL = "kbeghri@gmail.com";

type UserDoc = {
  role?: string;
  displayName?: string;
  email?: string;
};

export default function PfLoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  const onLogin = async () => {
    try {
      const emailNormInput = email.trim().toLowerCase();

      const cred = await signInWithEmailAndPassword(
        auth,
        emailNormInput,
        password
      );

      const userEmail = (cred.user.email || emailNormInput)
        .trim()
        .toLowerCase();

      const isAdmin =
        userEmail === ADMIN_EMAIL.toLowerCase();

      // Récupération du doc users/{uid}
      const ref = doc(db, "users", cred.user.uid);
      const snap = await getDoc(ref);

      if (!snap.exists()) {
        if (!isAdmin) {
          // compte normal sans doc user -> refusé
          Alert.alert(
            "Compte non configuré",
            "Votre compte n'est pas configuré comme pompes funèbres. Contactez l'administrateur."
          );
          return;
        }
        // admin sans doc user -> autorisé
      }

      let role = "";
      if (snap.exists()) {
        const data = snap.data() as UserDoc;
        role = (data.role || "").toLowerCase();
      }

      if (role !== "pompes_funebres" && !isAdmin) {
        Alert.alert(
          "Accès refusé",
          "Accès réservé aux comptes pompes funèbres."
        );
        return;
      }

      await AsyncStorage.setItem(USER_EMAIL_KEY, userEmail);

      router.replace("/duas/pompes-funebres");
    } catch (error: any) {
      console.log("PF Login error:", error);
      Alert.alert("Erreur", error.message);
    }
  };

  return (
    <View style={styles.screen}>
      <View
        style={[
          styles.container,
          { paddingBottom: (insets.bottom || 16) + 80 },
          isTablet && { maxWidth: 600, alignSelf: "center", width: "100%" },
        ]}
      >
        <Text style={styles.title}>Connexion Pompes Funèbres</Text>

        <TextInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          style={styles.input}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          placeholder="Mot de passe"
          value={password}
          onChangeText={setPassword}
          style={styles.input}
          secureTextEntry
        />

        <Button title="Se connecter" onPress={onLogin} />
      </View>

      <View
        style={[
          styles.footer,
          { bottom: (insets.bottom || 20) + 0 },
        ]}
      >
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>Retour</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFDE7",
  },
  container: {
    flex: 1,
    padding: 16,
    paddingTop: 40,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 24,
    textAlign: "center",
    color: "#4E342E",
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 15,
    paddingHorizontal: 15,
    borderRadius: 8,
    backgroundColor: "#fff",
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
  },
  backBtn: {
    backgroundColor: "#FFD700",
    paddingVertical: 12,
    paddingHorizontal: 46,
    borderRadius: 28,
  },
  backText: {
    fontWeight: "bold",
    fontSize: 18,
    color: "#181c24",
  },
});