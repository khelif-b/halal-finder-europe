// app/qrcode.tsx
import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";

export default function QrcodeScreen() {
  const router = useRouter();

  return (
    <View style={styles.root}>
      {/* Bouton retour */}
      <TouchableOpacity
        style={styles.backBtn}
        onPress={() => router.back()}
        activeOpacity={0.7}
      >
        <Text style={styles.backText}>◀ Retour</Text>
      </TouchableOpacity>

      {/* Contenu centré : logo + QR code */}
      <View style={styles.center}>
        <Image
          source={require("../app/logo.jpg")} // adapte le chemin si besoin
          style={styles.logo}
        />
        <Image
          source={require("../assets/qrcode.png")}
          style={styles.qrImage}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  backBtn: {
    position: "absolute",
    top: 40,
    left: 16,
    backgroundColor: "#FFD700",
    borderRadius: 18,
    paddingHorizontal: 10,
    paddingVertical: 4,
    zIndex: 10,
  },
  backText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#181c24",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: 140,
    height: 140,
    resizeMode: "contain",
    marginBottom: 24,
  },
  qrImage: {
    width: 260,
    height: 260,
    resizeMode: "contain",
  },
});
