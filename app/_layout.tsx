import React, { useEffect, useState } from "react";
import { View, ActivityIndicator, StyleSheet, Text } from "react-native";
import { Slot, useRouter, usePathname } from "expo-router";
import { auth } from "../firebaseConfig";
import { onAuthStateChanged, User } from "firebase/auth";

export default function RootLayout() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    console.log("RootLayout mounted");
    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        console.log("Firebase auth state changed:", currentUser);
        setUser(currentUser);
        if (!currentUser && pathname !== "/login") {
          console.log("User not signed in, navigating to /login");
          router.replace("/login");
        }
      },
      (err) => {
        console.error("Error in onAuthStateChanged:", err);
        setError(err.message || "Unknown error");
      }
    );

    return () => {
      console.log("RootLayout unmounted");
      unsubscribe();
    };
  }, [router, pathname]); // dépendances correctes

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error: {error}</Text>
      </View>
    );
  }

  if (user === undefined) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFD700" />
        <Text>Chargement de l'état d'authentification...</Text>
      </View>
    );
  }

  return <Slot />;
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  errorContainer: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  errorText: { color: "red", fontWeight: "bold", fontSize: 16 },
});
