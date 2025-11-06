import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";

export default function MainMenu() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      {/* Bouton Accueil */}
      <TouchableOpacity
        style={styles.menuButton}
        onPress={() => router.push("/accueil")}
      >
        <Text style={styles.buttonText}>Accueil</Text>
      </TouchableOpacity>

      {/* Bouton Restaurants */}
      <TouchableOpacity
        style={styles.menuButton}
        onPress={() => router.push("/restaurants")}
      >
        <Text style={styles.buttonText}>Restaurants</Text>
      </TouchableOpacity>

      {/* Bouton Mosquées */}
      <TouchableOpacity
        style={styles.menuButton}
        onPress={() => router.push("/mosquees")}
      >
        <Text style={styles.buttonText}>Mosquées</Text>
      </TouchableOpacity>

      {/* Bouton Horaires des prières */}
      <TouchableOpacity
        style={styles.menuButton}
        onPress={() => router.push("/horaires-prieres")}
      >
        <Text style={styles.buttonText}>Horaires des prières</Text>
      </TouchableOpacity>

      {/* Bouton Espace Admin - Validation Avis */}
      <TouchableOpacity
        style={styles.menuButton}
        onPress={() => router.push("/admin/validation-avis")}
      >
        <Text style={styles.buttonText}>Espace Admin (Avis reçus)</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  menuButton: {
    backgroundColor: "#2196F3",
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 8,
    marginVertical: 10,
    elevation: 3,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
