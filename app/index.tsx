// app/index.tsx
import React, { useEffect, useState } from "react";
import { ActivityIndicator, View, StyleSheet } from "react-native";
import { Redirect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { collection, query, where, getDocs, limit } from "firebase/firestore";
import { db } from "@/firebaseConfig";

const USER_EMAIL_KEY = "user_email";
// Nouveau flag central
const HAS_ACCOUNT_KEY = "@hf_has_account";

export default function IndexRedirect() {
  const [initializing, setInitializing] = useState(true);
  const [target, setTarget] = useState<"/user-signup" | "/accueil">(
    "/user-signup"
  );

  useEffect(() => {
    const checkUser = async () => {
      try {
        // 1) On regarde d'abord le flag local : a-t-il déjà un compte / profil ?
        const hasAccount = await AsyncStorage.getItem(HAS_ACCOUNT_KEY);

        if (hasAccount === "true") {
          // L'app sait qu'un compte ou un profil existe sur ce téléphone
          // On laisse l'utilisateur aller à /accueil, mais on peut raffiner avec Firestore ensuite
          const storedEmail = await AsyncStorage.getItem(USER_EMAIL_KEY);

          if (!storedEmail || !storedEmail.trim()) {
            // Il a peut-être choisi "Continuer sans compte" ou compte sans email
            setTarget("/accueil");
            return;
          }

          const emailNorm = storedEmail.trim().toLowerCase();

          // Vérification Firestore uniquement pour les comptes avec email
          try {
            const usersRef = collection(db, "users");
            const q = query(
              usersRef,
              where("email", "==", emailNorm),
              limit(1)
            );
            const snap = await getDocs(q);

            if (snap.empty) {
              // L'utilisateur a été supprimé côté admin : on efface l'email,
              // mais on laisse quand même accéder à l'app
              await AsyncStorage.removeItem(USER_EMAIL_KEY);
              setTarget("/accueil");
              return;
            }

            const userDoc = snap.docs[0];
            const data = userDoc.data() as any;
            const status = data.status || "pending"; // "pending" | "approved" | "rejected"

            if (status === "rejected") {
              // Refusé → on efface l'email local, mais on ne renvoie pas vers l'inscription
              await AsyncStorage.removeItem(USER_EMAIL_KEY);
              setTarget("/accueil");
            } else {
              // pending ou approved → accès autorisé à l'app
              setTarget("/accueil");
            }
          } catch (e) {
            console.log("Erreur checkUser Firestore (hasAccount=true):", e);
            // En cas d'erreur réseau, on laisse l'utilisateur accéder à l'app
            setTarget("/accueil");
          }

          return;
        }

        // 2) Si pas de flag HAS_ACCOUNT_KEY => comportement "première fois"
        const storedEmail = await AsyncStorage.getItem(USER_EMAIL_KEY);
        if (!storedEmail || !storedEmail.trim()) {
          // Jamais inscrit sur cet appareil
          setTarget("/user-signup");
          return;
        }

        const emailNorm = storedEmail.trim().toLowerCase();

        // On vérifie le statut de l'utilisateur dans Firestore
        const usersRef = collection(db, "users");
        const q = query(
          usersRef,
          where("email", "==", emailNorm),
          limit(1)
        );
        const snap = await getDocs(q);

        if (snap.empty) {
          // Utilisateur supprimé côté admin → on efface aussi côté app
          await AsyncStorage.removeItem(USER_EMAIL_KEY);
          setTarget("/user-signup");
          return;
        }

        const userDoc = snap.docs[0];
        const data = userDoc.data() as any;
        const status = data.status || "pending";

        if (status === "rejected") {
          // Refusé → on efface l'email local et on renvoie vers inscription
          await AsyncStorage.removeItem(USER_EMAIL_KEY);
          setTarget("/user-signup");
        } else {
          // pending ou approved → accès autorisé à l'app
          // On pose aussi le flag HAS_ACCOUNT_KEY pour les prochaines fois
          await AsyncStorage.setItem(HAS_ACCOUNT_KEY, "true");
          setTarget("/accueil");
        }
      } catch (e) {
        console.log("Erreur checkUser index:", e);
        // En cas d'erreur, on laisse l'utilisateur aller à l'accueil pour ne pas le bloquer
        setTarget("/accueil");
      } finally {
        setInitializing(false);
      }
    };

    checkUser();
  }, []);

  if (initializing) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#32A852" />
      </View>
    );
  }

  return <Redirect href={target} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgb(222,241,237)",
  },
});