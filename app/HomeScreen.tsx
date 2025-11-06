// app/HomeScreen.tsx
import React from "react";
import { View, Text, Button, StyleSheet } from "react-native";
import { signOut } from "firebase/auth";
import { auth } from "../firebaseConfig";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

// Types de navigation
type RootStackParamList = {
  Home: undefined;
  Login: undefined;
};

type HomeScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "Home"
>;

export default function HomeScreen({
  navigation,
}: {
  navigation: HomeScreenNavigationProp;
}) {
  const handleLogout = async () => {
    await signOut(auth);
    navigation.replace("Login"); // redirige vers l’écran de connexion après déconnexion
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bienvenue sur Finder Halal Europe !</Text>
      <Button title="Se déconnecter" onPress={handleLogout} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
});
