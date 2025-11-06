import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image, GestureResponderEvent } from "react-native";
import { useRouter } from "expo-router";

type MenuButtonProps = {
  label: string;
  icon?: any;
  onPress: (event: GestureResponderEvent) => void;
};

function MenuButton({ label, icon, onPress }: MenuButtonProps) {
  return (
    <TouchableOpacity
      style={styles.menuButton}
      onPress={onPress}
      activeOpacity={0.85}
    >
      {icon && (
        <Image source={icon} style={styles.menuIcon} />
      )}
      <Text style={styles.buttonText} numberOfLines={1} ellipsizeMode="tail">{label}</Text>
    </TouchableOpacity>
  );
}

export default function Accueil() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.bigTitle}>Bienvenue</Text>
      <Text style={styles.subTitle}>Halal Finder</Text>
      <Image
        source={require("../assets/halal_finder_logo.png")}
        style={styles.logo}
        resizeMode="contain"
      />

      <View style={styles.menuRow}>
        <MenuButton
          icon={require("../assets/food.png")}
          label="Restaurants"
          onPress={() => router.push("/restaurants")}
        />
        <MenuButton
          icon={require("../assets/mosque.png")}
          label="Mosquées"
          onPress={() => router.push("/mosquees")}
        />
      </View>

      <View style={styles.menuRow}>
        <MenuButton
          icon={require("../assets/prayer.png")}
          label="Horaires"
          onPress={() => router.push("/horaires")}
        />
        <MenuButton
          icon={require("../assets/lock.png")}
          label="Admin"
          onPress={() => router.push("/admin/validation-avis")}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#15151A",
    paddingTop: 60,
    alignItems: "center",
  },
  bigTitle: {
    fontSize: 44,
    fontWeight: "800",
    color: "#fff",
    textAlign: "center",
    marginBottom: 10,
  },
  subTitle: {
    fontSize: 28,
    fontWeight: "600",
    color: "#fff",
    textAlign: "center",
    marginBottom: 12,
    letterSpacing: 3,
  },
  logo: {
    width: 160,
    height: 80,
    marginBottom: 48,
  },
  menuRow: { flexDirection: "row", justifyContent: "center", marginBottom: 30 },
  menuButton: {
    width: 160,
    height: 130,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 14,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 12,
    padding: 8,
    borderWidth: 2,
    borderColor: "#252525",
  },
  menuIcon: { width: 56, height: 56, marginBottom: 8, resizeMode: "contain" },
  buttonText: {
    color: "#212121",
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 1,
    textAlign: "center",
    includeFontPadding: false,
  },
});
