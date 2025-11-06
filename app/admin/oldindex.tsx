import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { ADMIN_PASSWORD } from "@env"; // Assure-toi que ton .env contient ADMIN_PASSWORD=tonmotdepasse

export default function AdminHome() {
  const router = useRouter();
  const [password, setPassword] = useState("");

  const handleLogin = () => {
    if (!password) {
      Alert.alert("Erreur", "Veuillez entrer le mot de passe administrateur.");
      return;
    }

    if (password === ADMIN_PASSWORD) {
      router.push("/admin/validation-avis");
    } else {
      Alert.alert("Accès refusé 🚫", "Mot de passe incorrect.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Espace Administrateur 🔐</Text>
      <Text style={styles.subtitle}>
        Entrez le mot de passe pour accéder à la gestion des avis.
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Mot de passe..."
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Se connecter ✅</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF8E1",
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#4E342E",
    marginBottom: 20,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#6D4C41",
    textAlign: "center",
    marginBottom: 30,
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 10,
    borderColor: "#ddd",
    borderWidth: 1,
    width: "100%",
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#4CAF50",
    paddingVertical: 14,
    paddingHorizontal: 25,
    borderRadius: 10,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 17,
  },
});
