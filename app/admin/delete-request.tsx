// app/admin/delete-request.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/firebaseConfig";

export default function AdminDeleteRequestForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const handleSubmit = async () => {
    if (!email.trim()) {
      Alert.alert(
        "Information",
        "Veuillez renseigner votre adresse e‑mail."
      );
      return;
    }

    Alert.alert(
      "Confirmer la demande",
      `Confirmez-vous la demande de suppression pour ${email} ?`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Confirmer",
          style: "destructive",
          onPress: async () => {
            try {
              setLoading(true);
              await addDoc(collection(db, "deletion_requests"), {
                email: email.trim(),
                createdAt: serverTimestamp(),
                status: "pending",
              });
              Alert.alert(
                "Demande envoyée",
                "Votre demande de suppression a bien été enregistrée. Elle sera traitée dans les meilleurs délais."
              );
              router.back();
            } catch (e) {
              console.error("Erreur demande suppression:", e);
              Alert.alert(
                "Erreur",
                "Une erreur est survenue lors de l’enregistrement de votre demande. Veuillez réessayer plus tard."
              );
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.page}>
      <View
        style={[
          styles.inner,
          isTablet && { maxWidth: 720, width: "100%" },
        ]}
      >
        <Text style={styles.title}>Demande de suppression de compte</Text>
        <Text style={styles.text}>
          Indiquez l’adresse e‑mail utilisée dans l’application pour demander la
          suppression de vos données.
        </Text>

        <Text style={styles.label}>Votre adresse e‑mail</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="exemple@domaine.com"
        />

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Envoi en cours..." : "Envoyer la demande"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backText}>Retour</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
    padding: 16,
    alignItems: "center",
  },
  inner: {
    flexGrow: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#181c24",
    marginBottom: 10,
  },
  text: {
    fontSize: 14,
    color: "#333",
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: "#181c24",
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "#d0d7de",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 16,
    backgroundColor: "#fff",
  },
  button: {
    backgroundColor: "#d32f2f",
    paddingVertical: 10,
    borderRadius: 18,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  backBtn: {
    marginTop: 20,
    alignSelf: "center",
    backgroundColor: "#FFD700",
    borderRadius: 22,
    paddingVertical: 8,
    paddingHorizontal: 32,
  },
  backText: {
    fontWeight: "bold",
    fontSize: 14,
    color: "#181c24",
  },
});
