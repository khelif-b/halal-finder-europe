// app/inscription-refusee.tsx
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

const USER_EMAIL_KEY = "user_email";

export default function InscriptionRefuseeScreen() {
  const router = useRouter();

  const handleNewRequest = async () => {
    try {
      // On efface l’email stocké pour permettre une nouvelle demande propre
      await AsyncStorage.removeItem(USER_EMAIL_KEY);
    } catch (e) {
      console.log("Erreur suppression user_email:", e);
    }
    router.replace("/user-signup");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Inscription refusée</Text>
      <Text style={styles.message}>
        Votre demande d’inscription n’a pas été acceptée par l’administrateur.
      </Text>
      <Text style={styles.message}>
        Si vous pensez qu’il s’agit d’une erreur, vous pouvez refaire une
        demande ou contacter l’administrateur.
      </Text>

      <TouchableOpacity style={styles.button} onPress={handleNewRequest}>
        <Text style={styles.buttonText}>Refaire une demande</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.secondaryButton]}
        onPress={() => router.replace("/")}
      >
        <Text style={styles.secondaryButtonText}>Revenir à l’accueil</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: "#b71c1c",
    marginBottom: 12,
    textAlign: "center",
  },
  message: {
    fontSize: 14,
    color: "#333",
    textAlign: "center",
    marginBottom: 8,
  },
  button: {
    marginTop: 16,
    backgroundColor: "#379e66",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 24,
  },
  buttonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  secondaryButton: {
    backgroundColor: "#FFEB3B",
  },
  secondaryButtonText: {
    color: "#000",
    fontSize: 14,
    fontWeight: "700",
  },
});
