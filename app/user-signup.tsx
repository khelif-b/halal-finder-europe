// app/user-signup.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  collection,
  addDoc,
  serverTimestamp,
  doc,
  setDoc,
} from "firebase/firestore";
import { db } from "../firebaseConfig";
import * as Location from "expo-location";

const USER_EMAIL_KEY = "user_email";
const USER_ID_KEY = "@hf_user_id";
const ADMIN_EMAIL = "kbeghri@gmail.com";

const LOCATION_CITY_KEY = "@hf_city";
const LOCATION_COORDS_KEY = "@hf_coords";

// Nouveau flag local pour savoir si ce téléphone a déjà un compte/profil
const HAS_ACCOUNT_KEY = "@hf_has_account";

export default function UserSignup() {
  const router = useRouter();

  const [pseudo, setPseudo] = useState("");
  const [ville, setVille] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationSummary, setLocationSummary] = useState<string | null>(null);

  const emailToUid = (email: string) => {
    const emailNorm = email.trim().toLowerCase();
    return (
      "email_" +
      emailNorm
        .replace(/\./g, "_")
        .replace(/#/g, "_")
        .replace(/\$/g, "_")
        .replace(/\[/g, "_")
        .replace(/\]/g, "_")
        .replace(/\//g, "_")
    );
  };

  const handleAskLocation = async () => {
    try {
      setLocationLoading(true);
      setLocationSummary(null);

      const { status } =
        await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Localisation refusée",
          "Vous pourrez toujours saisir une ville manuellement et modifier ce choix plus tard dans les réglages."
        );
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      const geocode = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });

      const cityName =
        geocode[0]?.city ||
        geocode[0]?.subregion ||
        geocode[0]?.region ||
        null;

      if (cityName) {
        await AsyncStorage.setItem(LOCATION_CITY_KEY, cityName);
        setLocationSummary(`Localisation détectée : ${cityName}`);
      } else {
        setLocationSummary("Localisation détectée, ville introuvable.");
      }

      await AsyncStorage.setItem(
        LOCATION_COORDS_KEY,
        JSON.stringify({
          lat: loc.coords.latitude,
          lng: loc.coords.longitude,
        })
      );
    } catch (e) {
      console.log("Erreur localisation signup:", e);
      Alert.alert(
        "Erreur",
        "Un problème est survenu lors de la détection de votre localisation."
      );
    } finally {
      setLocationLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!pseudo.trim()) {
      Alert.alert(
        "Informations manquantes",
        "Merci de renseigner au minimum un pseudo."
      );
      return;
    }

    const emailNorm = email.trim().toLowerCase();
    const hasEmail = !!emailNorm;
    const uid = hasEmail ? emailToUid(emailNorm) : null;
    const isAdminEmail =
      emailNorm && emailNorm === ADMIN_EMAIL.toLowerCase();
    const initialStatus = isAdminEmail ? "accepted" : "pending";

    setLoading(true);
    try {
      let userId: string;

      if (hasEmail && uid) {
        // Avec email -> id stable basé sur l'email
        const userRef = doc(db, "users", uid);
        await setDoc(
          userRef,
          {
            pseudo: pseudo.trim(),
            ville: ville.trim() || null,
            email: emailNorm,
            uid,
            status: initialStatus,
            createdAt: serverTimestamp(),
            lastLoginAt: serverTimestamp(),
          },
          { merge: true }
        );
        userId = uid;
      } else {
        // Sans email -> id auto
        const docRef = await addDoc(collection(db, "users"), {
          pseudo: pseudo.trim(),
          ville: ville.trim() || null,
          email: null,
          uid: null,
          status: initialStatus,
          createdAt: serverTimestamp(),
          lastLoginAt: serverTimestamp(),
        });
        userId = docRef.id;
      }

      console.log(
        "UserSignup created/updated userId:",
        userId,
        "status:",
        initialStatus
      );

      // Persistance locale seulement si email renseigné
      if (hasEmail) {
        await AsyncStorage.setItem(USER_EMAIL_KEY, emailNorm);
        await AsyncStorage.setItem(USER_ID_KEY, userId);
      }

      // Flag : ce téléphone a désormais un compte/profil enregistré
      await AsyncStorage.setItem(HAS_ACCOUNT_KEY, "true");

      setPseudo("");
      setVille("");
      setEmail("");

      // Après création du compte, on arrive sur /accueil
      router.replace("/accueil");
    } catch (e) {
      console.log("Erreur lors de l'inscription utilisateur:", e);
      Alert.alert(
        "Erreur",
        "Une erreur est survenue lors de l’enregistrement. Veuillez réessayer."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleContinueWithoutAccount = async () => {
    // Si tu veux que "Continuer sans compte" ne renvoie plus vers cette page
    await AsyncStorage.setItem(HAS_ACCOUNT_KEY, "true");

    // Même comportement : on arrive sur /accueil
    router.replace("/accueil");
  };

  const handleGoToAdminLogin = () => {
    router.push("/login");
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Créer un compte</Text>

        <Text style={styles.infoText}>
          Vous pouvez utiliser l’application sans compte. Créer un compte vous
          permet simplement de sauvegarder vos favoris et de les retrouver sur
          tous vos appareils.
        </Text>

        <Text style={styles.label}>Pseudo (obligatoire)</Text>
        <TextInput
          style={styles.input}
          value={pseudo}
          onChangeText={setPseudo}
        />

        <Text style={styles.label}>Ville (optionnel)</Text>
        <TextInput
          style={styles.input}
          value={ville}
          onChangeText={setVille}
        />

        <Text style={styles.label}>Email (optionnel)</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="Votre email (optionnel)"
        />

        {/* Bloc explication localisation */}
        <View style={styles.locationBlock}>
          <Text style={styles.locationTitle}>Localisation (recommandé)</Text>
          <Text style={styles.locationText}>
            Nous utilisons votre position pour afficher en priorité les
            restaurants, mosquées et horaires de prière autour de vous. Vous
            pouvez refuser et saisir une ville manuellement.
          </Text>

          <TouchableOpacity
            style={[
              styles.locationButton,
              (locationLoading || loading) && styles.locationButtonDisabled,
            ]}
            onPress={handleAskLocation}
            disabled={locationLoading || loading}
          >
            <Text style={styles.locationButtonText}>
              {locationLoading
                ? "Détection en cours..."
                : "Activer la localisation"}
            </Text>
          </TouchableOpacity>

          {locationSummary && (
            <Text style={styles.locationSummary}>{locationSummary}</Text>
          )}
        </View>

        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.submitText}>
            {loading ? "Envoi..." : "Créer mon compte"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleContinueWithoutAccount}
        >
          <Text style={styles.secondaryText}>Continuer sans compte</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleGoToAdminLogin}
          style={styles.adminLinkContainer}
        >
          <Text style={styles.adminLinkText}>Connexion admin</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 60,
    backgroundColor: "#ffffff",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 12,
    textAlign: "center",
  },
  infoText: {
    fontSize: 13,
    color: "#444",
    textAlign: "center",
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginTop: 12,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "#cccccc",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
  },
  locationBlock: {
    marginTop: 16,
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#E8F5E9",
    borderWidth: 1,
    borderColor: "#A5D6A7",
  },
  locationTitle: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 4,
    color: "#1B5E20",
  },
  locationText: {
    fontSize: 12,
    color: "#2E7D32",
    marginBottom: 8,
  },
  locationButton: {
    alignSelf: "flex-start",
    backgroundColor: "#32A852",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  locationButtonDisabled: {
    opacity: 0.6,
  },
  locationButtonText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "700",
  },
  locationSummary: {
    marginTop: 6,
    fontSize: 12,
    color: "#1B5E20",
  },
  submitButton: {
    marginTop: 26,
    backgroundColor: "#32A852",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
  secondaryButton: {
    marginTop: 12,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#32A852",
  },
  secondaryText: {
    color: "#32A852",
    fontSize: 15,
    fontWeight: "600",
  },
  adminLinkContainer: {
    marginTop: 16,
    alignItems: "center",
  },
  adminLinkText: {
    fontSize: 12,
    color: "#555",
    textDecorationLine: "underline",
  },
});