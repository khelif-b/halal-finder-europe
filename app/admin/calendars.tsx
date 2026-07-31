// app/admin/calendars.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { isCurrentUserAdmin } from "@scripts/adminAccess";

export default function AdminCalendarsScreen() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    const run = async () => {
      const ok = await isCurrentUserAdmin();
      setIsAdmin(ok);
    };
    run();
  }, []);

  if (isAdmin === null) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4E342E" />
      </View>
    );
  }

  if (!isAdmin) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>
          Connexion requise pour accéder à l'administration
        </Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Calendriers</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/admin/ramadan-start")}
      >
        <Text style={styles.buttonText}>Début de Ramadan</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/ramadan-calendar")}
      >
        <Text style={styles.buttonText}>
          Calendrier de Ramadan (Chiite)
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/ramadan-calendar-sunnite")}
      >
        <Text style={styles.buttonText}>
          Calendrier de Ramadan (Sunnite – MWL)
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/month-calendar-shia")}
      >
        <Text style={styles.buttonText}>
          Calendrier Mois (Chiite)
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/month-calendar-sunni")}
      >
        <Text style={styles.buttonText}>
          Calendrier Mois (Sunnite – MWL)
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.backButton]}
        onPress={() => router.push("/admin")}
      >
        <Text style={styles.buttonText}>Retour</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: "#FFFDE7",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  container: {
    paddingTop: 12,
    paddingHorizontal: 12,
    paddingBottom: 20,
    backgroundColor: "#FFFDE7",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    color: "#4E342E",
    marginBottom: 16,
  },
  button: {
    backgroundColor: "#FFEB3B",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  buttonText: {
    color: "#000",
    fontWeight: "600",
    fontSize: 14,
  },
  backButton: {
    backgroundColor: "#FFE082",
    marginTop: 8,
  },
});