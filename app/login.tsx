// app/login.tsx
import React, { useState } from "react";
import { View, TextInput, Button, Alert, StyleSheet, Text } from "react-native";
import { useRouter } from "expo-router";
import {
  signInWithEmailAndPassword,
  Auth,
} from "firebase/auth";
// firebaseConfig est en JS, on tape auth ici
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { auth }: { auth: Auth } = require("../firebaseConfig");
import AsyncStorage from "@react-native-async-storage/async-storage";

const USER_EMAIL_KEY = "user_email";
const ADMIN_EMAIL = "kbeghri@gmail.com";
const ADMIN_FLAG_KEY = "@hf_is_admin"; // <-- nouveau flag

export default function Login() {
  // ⬇⬇⬇ ICI : champs vides par défaut
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const router = useRouter();

  const onLogin = async () => {
    try {
      const emailNormInput = email.trim().toLowerCase();

      if (!emailNormInput || !password.trim()) {
        Alert.alert(
          "Champs vides",
          "Veuillez saisir l'email et le mot de passe administrateur."
        );
        return;
      }

      const cred = await signInWithEmailAndPassword(
        auth,
        emailNormInput,
        password
      );

      const userEmail = (cred.user.email || emailNormInput)
        .trim()
        .toLowerCase();

      // LOG important pour vérifier le compte réellement connecté côté Firebase
      console.log("LOGIN AUTH EMAIL =", cred.user.email);

      // Vérification : uniquement le compte admin est autorisé
      if (userEmail !== ADMIN_EMAIL.toLowerCase()) {
        Alert.alert(
          "Accès refusé",
          "Ce compte n'est pas autorisé à accéder à l'administration."
        );
        return;
      }

      // On persiste l'email utilisé
      await AsyncStorage.setItem(USER_EMAIL_KEY, userEmail);

      // ⬇⬇⬇ NOUVEAU : on marque ce téléphone comme admin
      try {
        await AsyncStorage.setItem(ADMIN_FLAG_KEY, "true");
      } catch (e) {
        console.warn("Erreur sauvegarde flag admin", e);
      }

      router.replace("/accueil");
    } catch (error: any) {
      console.log("Login error:", error);
      Alert.alert("Erreur", error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Connexion admin</Text>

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
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 24,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 15,
    paddingHorizontal: 15,
    borderRadius: 8,
  },
});