// app/admin/creer-compte-pf.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import {
  Auth,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
} from "firebase/auth";
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { auth }: { auth: Auth } = require("../../firebaseConfig");
import { doc, setDoc, serverTimestamp, getDoc } from "firebase/firestore";
import { db } from "../../firebaseConfig";
import { isCurrentUserAdmin } from "@scripts/adminAccess";

type AdminUserDoc = {
  role?: string;
  email?: string;
};

export default function CreerComptePfScreen() {
  const router = useRouter();

  const [checkingAdmin, setCheckingAdmin] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [pfName, setPfName] = useState("");
  const [pfEmail, setPfEmail] = useState("");
  const [pfPassword, setPfPassword] = useState("");
  const [pfPasswordConfirm, setPfPasswordConfirm] = useState("");

  const [loading, setLoading] = useState(false);

  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  useEffect(() => {
    const check = async () => {
      try {
        const ok = await isCurrentUserAdmin();
        setIsAdmin(ok);
      } finally {
        setCheckingAdmin(false);
      }
    };
    check();
  }, []);

  const handleCreatePf = async () => {
    if (!pfName.trim() || !pfEmail.trim() || !pfPassword || !pfPasswordConfirm) {
      Alert.alert(
        "Champs manquants",
        "Merci de renseigner le nom, l'email et le mot de passe."
      );
      return;
    }

    if (pfPassword !== pfPasswordConfirm) {
      Alert.alert("Mot de passe", "Les mots de passe ne correspondent pas.");
      return;
    }

    if (pfPassword.length < 6) {
      Alert.alert(
        "Mot de passe",
        "Le mot de passe doit contenir au moins 6 caractères."
      );
      return;
    }

    const emailNorm = pfEmail.trim().toLowerCase();

    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        emailNorm,
        pfPassword
      );

      const uid = cred.user.uid;

      await setDoc(doc(db, "users", uid), {
        email: emailNorm,
        displayName: pfName.trim(),
        role: "pompes_funebres",
        createdAt: serverTimestamp(),
      });

      Alert.alert(
        "Compte créé",
        "Le compte pompes funèbres a bien été créé.",
        [
          {
            text: "OK",
            onPress: () => {
              setPfName("");
              setPfEmail("");
              setPfPassword("");
              setPfPasswordConfirm("");
            },
          },
        ]
      );
    } catch (e: any) {
      console.log("Erreur création compte PF:", e);
      let msg = "Une erreur est survenue.";
      if (e.code === "auth/email-already-in-use") {
        msg = "Cet email est déjà utilisé par un autre compte.";
      } else if (e.code === "auth/invalid-email") {
        msg = "Adresse email invalide.";
      }
      Alert.alert("Erreur", msg);
    } finally {
      setLoading(false);
    }
  };

  if (checkingAdmin) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#4E342E" />
      </View>
    );
  }

  if (!isAdmin) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>
          Accès réservé à l'administrateur.
        </Text>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
        >
          <Text style={styles.backBtnText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={[
        styles.container,
        { paddingBottom: 32 },
        isTablet && {
          maxWidth: 720,
          width: "100%",
          alignSelf: "center",
        },
      ]}
    >
      <Text style={styles.title}>Créer un compte pompes funèbres</Text>

      <Text style={styles.label}>Nom de la société</Text>
      <TextInput
        style={styles.input}
        value={pfName}
        onChangeText={setPfName}
        placeholder="Ex : Pompes funèbres musulmanes de Lyon"
      />

      <Text style={styles.label}>Email de connexion</Text>
      <TextInput
        style={styles.input}
        value={pfEmail}
        onChangeText={setPfEmail}
        placeholder="Ex : pf-lyon@example.com"
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <Text style={styles.label}>Mot de passe</Text>
      <TextInput
        style={styles.input}
        value={pfPassword}
        onChangeText={setPfPassword}
        placeholder="Mot de passe"
        secureTextEntry
      />

      <Text style={styles.label}>Confirmer le mot de passe</Text>
      <TextInput
        style={styles.input}
        value={pfPasswordConfirm}
        onChangeText={setPfPasswordConfirm}
        placeholder="Confirmez le mot de passe"
        secureTextEntry
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleCreatePf}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? "Création en cours..." : "Créer le compte"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.backButton]}
        onPress={() => router.back()}
      >
        <Text style={styles.buttonText}>Retour</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    backgroundColor: "#FFFDE7",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  errorText: {
    fontSize: 16,
    color: "#b71c1c",
    textAlign: "center",
    marginBottom: 16,
    fontWeight: "600",
  },
  backBtn: {
    backgroundColor: "#FFEB3B",
    paddingVertical: 10,
    paddingHorizontal: 32,
    borderRadius: 20,
  },
  backBtnText: {
    color: "#000",
    fontWeight: "700",
    fontSize: 14,
  },
  container: {
    flexGrow: 1,
    backgroundColor: "#FFFDE7",
    padding: 16,
    paddingTop: 40,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#4E342E",
    textAlign: "center",
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#444",
    marginBottom: 4,
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#fff",
  },
  button: {
    marginTop: 24,
    backgroundColor: "#4E342E",
    borderRadius: 22,
    paddingVertical: 10,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#FFFDE7",
    fontWeight: "700",
    fontSize: 15,
  },
  backButton: {
    marginTop: 12,
    backgroundColor: "#FFEB3B",
  },
});