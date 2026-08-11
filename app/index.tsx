// app/index.tsx
import React, { useEffect, useState } from "react";
import { ActivityIndicator, View, StyleSheet } from "react-native";
import { Redirect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { collection, query, where, getDocs, limit } from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { loadAllPois } from "../scripts/poisCache";

const USER_EMAIL_KEY = "user_email";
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
          const storedEmail = await AsyncStorage.getItem(USER_EMAIL_KEY);

          if (!storedEmail || !storedEmail.trim()) {
            setTarget("/accueil");
            return;
          }

          const emailNorm = storedEmail.trim().toLowerCase();

          try {
            const usersRef = collection(db, "users");
            const q = query(
              usersRef,
              where("email", "==", emailNorm),
              limit(1)
            );
            const snap = await getDocs(q);

            if (snap.empty) {
              await AsyncStorage.removeItem(USER_EMAIL_KEY);
              setTarget("/accueil");
              return;
            }

            const userDoc = snap.docs[0];
            const data = userDoc.data() as any;
            const status = data.status || "pending";

            if (status === "rejected") {
              await AsyncStorage.removeItem(USER_EMAIL_KEY);
              setTarget("/accueil");
            } else {
              setTarget("/accueil");
            }
          } catch (e: unknown) {
            console.log("Erreur checkUser Firestore (hasAccount=true):", e);
            setTarget("/accueil");
          }

          return;
        }

        // 2) Si pas de flag HAS_ACCOUNT_KEY => comportement "première fois"
        const storedEmail = await AsyncStorage.getItem(USER_EMAIL_KEY);
        if (!storedEmail || !storedEmail.trim()) {
          setTarget("/user-signup");
          return;
        }

        const emailNorm = storedEmail.trim().toLowerCase();

        const usersRef = collection(db, "users");
        const q = query(
          usersRef,
          where("email", "==", emailNorm),
          limit(1)
        );
        const snap = await getDocs(q);

        if (snap.empty) {
          await AsyncStorage.removeItem(USER_EMAIL_KEY);
          setTarget("/user-signup");
          return;
        }

        const userDoc = snap.docs[0];
        const data = userDoc.data() as any;
        const status = data.status || "pending";

        if (status === "rejected") {
          await AsyncStorage.removeItem(USER_EMAIL_KEY);
          setTarget("/user-signup");
        } else {
          await AsyncStorage.setItem(HAS_ACCOUNT_KEY, "true");
          setTarget("/accueil");
        }
      } catch (e: unknown) {
        console.log("Erreur checkUser index:", e);
        setTarget("/accueil");
      } finally {
        setInitializing(false);
      }
    };

    checkUser();

    // Préchargement des POIs en parallèle (ne bloque pas le redirect)
    loadAllPois().catch((e: unknown) => {
      console.log("Erreur préchargement POIs:", e);
    });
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