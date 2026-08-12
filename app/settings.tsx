// app/settings.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Switch,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { Auth, signOut } from "firebase/auth";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { auth }: { auth: Auth } = require("@/firebaseConfig");

const STORAGE_KEY = "@hf_menu_prefs";
const USER_EMAIL_KEY = "user_email";
const ADMIN_FLAG_KEY = "@hf_is_admin";
const USER_ID_KEY = "@hf_user_id";

type MenuPrefs = {
  showReligion: boolean;
  showQuran: boolean;
  showAds: boolean;
  showJeux: boolean;
  enableSunni: boolean;
  enableShia: boolean;
};

const DEFAULT_PREFS: MenuPrefs = {
  showReligion: true,
  showQuran: true,
  showAds: true,
  showJeux: true,
  enableSunni: true,
  enableShia: true,
};

export default function SettingsScreen() {
  const [prefs, setPrefs] = useState<MenuPrefs>(DEFAULT_PREFS);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  const router = useRouter();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const loadPrefs = async () => {
      try {
        const json = await AsyncStorage.getItem(STORAGE_KEY);
        if (json) {
          const parsed = JSON.parse(json);
          setPrefs({
            showReligion:
              typeof parsed.showReligion === "boolean"
                ? parsed.showReligion
                : DEFAULT_PREFS.showReligion,
            showQuran:
              typeof parsed.showQuran === "boolean"
                ? parsed.showQuran
                : DEFAULT_PREFS.showQuran,
            showAds:
              typeof parsed.showAds === "boolean"
                ? parsed.showAds
                : DEFAULT_PREFS.showAds,
            showJeux:
              typeof parsed.showJeux === "boolean"
                ? parsed.showJeux
                : DEFAULT_PREFS.showJeux,
            enableSunni:
              typeof parsed.enableSunni === "boolean"
                ? parsed.enableSunni
                : DEFAULT_PREFS.enableSunni,
            enableShia:
              typeof parsed.enableShia === "boolean"
                ? parsed.enableShia
                : DEFAULT_PREFS.enableShia,
          });
        } else {
          setPrefs(DEFAULT_PREFS);
        }
      } catch (e) {
        console.log("Erreur chargement prefs menus:", e);
        setPrefs(DEFAULT_PREFS);
      } finally {
        setLoading(false);
      }
    };

    const loadAuthState = async () => {
      try {
        const storedEmail = await AsyncStorage.getItem(USER_EMAIL_KEY);
        const storedAdmin = await AsyncStorage.getItem(ADMIN_FLAG_KEY);
        setUserEmail(storedEmail);
        setIsAdmin(storedAdmin === "true");
      } catch (e) {
        console.log("Erreur chargement état connexion:", e);
        setUserEmail(null);
        setIsAdmin(false);
      }
    };

    loadPrefs();
    loadAuthState();
  }, []);

  const updatePrefs = async (newPrefs: Partial<MenuPrefs>) => {
    try {
      const merged = { ...prefs, ...newPrefs };
      setPrefs(merged);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    } catch (e) {
      console.log("Erreur sauvegarde prefs menus:", e);
    }
  };

  const handleOk = () => {
    router.replace("/accueil");
  };

  const handleLogout = async () => {
    const isConnected = !!userEmail || isAdmin;

    if (!isConnected) {
      router.replace("/user-signup");
      return;
    }

    try {
      try {
        await signOut(auth);
      } catch (e) {
        console.log("Erreur signOut Firebase (ignorée):", e);
      }

      await AsyncStorage.removeItem(USER_EMAIL_KEY);
      await AsyncStorage.removeItem(USER_ID_KEY);
      await AsyncStorage.removeItem(ADMIN_FLAG_KEY);

      setUserEmail(null);
      setIsAdmin(false);

      Alert.alert("Déconnexion", "Vous avez été déconnecté.");
      router.replace("/user-signup");
    } catch (e) {
      console.log("Erreur logout:", e);
      Alert.alert("Erreur", "Impossible de se déconnecter.");
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.title}>Paramètres</Text>
        <Text>Chargement des préférences...</Text>
      </View>
    );
  }

  const isConnected = !!userEmail || isAdmin;
  const logoutLabel = isConnected ? "Se déconnecter" : "Se connecter";

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Paramètres d’affichage</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Menus toujours visibles</Text>
          <Text style={styles.infoText}>
            Restaurants, Mosquées et Horaires des prières ne peuvent pas être
            désactivés.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Menus optionnels</Text>

          <View style={styles.row}>
            <Text style={styles.label}>Religion / Duas</Text>
            <Switch
              value={prefs.showReligion}
              onValueChange={(v) => updatePrefs({ showReligion: v })}
            />
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Coran</Text>
            <Switch
              value={prefs.showQuran}
              onValueChange={(v) => updatePrefs({ showQuran: v })}
            />
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Pubs/PF</Text>
            <Switch
              value={prefs.showAds}
              onValueChange={(v) => updatePrefs({ showAds: v })}
            />
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Jeux</Text>
            <Switch
              value={prefs.showJeux}
              onValueChange={(v) => updatePrefs({ showJeux: v })}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Options Religion / Duas</Text>
          <Text style={styles.infoText}>
            Choisissez quelles sensibilités afficher dans le menu Religion et
            Duas.
          </Text>

          <View style={styles.row}>
            <Text style={styles.label}>Afficher Tradition sunnite</Text>
            <Switch
              value={prefs.enableSunni}
              onValueChange={(v) => updatePrefs({ enableSunni: v })}
            />
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Afficher Ja‘farites</Text>
            <Switch
              value={prefs.enableShia}
              onValueChange={(v) => updatePrefs({ enableShia: v })}
            />
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: (insets.bottom || 0) + 8 },
        ]}
      >
        <TouchableOpacity style={styles.okBtn} onPress={handleOk}>
          <Text style={styles.okText}>OK</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>{logoutLabel}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
  },
  container: {
    flexGrow: 1,
    paddingTop: 40,
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    paddingTop: 40,
    paddingHorizontal: 16,
    paddingBottom: 20,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgb(222,241,237)",
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: "#2d3352",
    marginBottom: 20,
    textAlign: "center",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#333",
    marginBottom: 8,
  },
  infoText: {
    fontSize: 13,
    color: "#555",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#ccc",
  },
  label: {
    fontSize: 15,
    color: "#222",
  },
  footer: {
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: "rgb(222,241,237)",
  },
  okBtn: {
    backgroundColor: "#FFD700",
    paddingVertical: 12,
    paddingHorizontal: 46,
    borderRadius: 28,
    marginBottom: 8,
  },
  okText: {
    fontWeight: "bold",
    fontSize: 18,
    color: "#181c24",
  },
  logoutBtn: {
    backgroundColor: "#d32f2f",
    paddingVertical: 10,
    paddingHorizontal: 32,
    borderRadius: 24,
  },
  logoutText: {
    fontWeight: "bold",
    fontSize: 14,
    color: "#ffffff",
  },
});