// app/admin/mosquee-lives.tsx
import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import {
  collection,
  query,
  where,
  onSnapshot,
  updateDoc,
  doc,
} from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { isCurrentUserAdmin } from "@scripts/adminAccess";


import { useSafeAreaInsets } from "react-native-safe-area-context";

type MosqueDoc = {
  id: string;
  name: string;
  postcode?: string | null;
  city?: string | null;
  live_url?: string | null;
};

export default function AdminMosqueeLives() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loadingAdmin, setLoadingAdmin] = useState(true);

  const [filterPostcode, setFilterPostcode] = useState("");
  const [filterCity, setFilterCity] = useState("");

  const [mosquees, setMosquees] = useState<MosqueDoc[]>([]);
  const [loadingMosquees, setLoadingMosquees] = useState(false);

  const [savingId, setSavingId] = useState<string | null>(null);

  const checkAdmin = useCallback(async () => {
    const ok = await isCurrentUserAdmin();
    setIsAdmin(ok);
    setLoadingAdmin(false);
  }, []);

  useEffect(() => {
    checkAdmin();
  }, [checkAdmin]);

  const loadMosquees = useCallback(() => {
    setLoadingMosquees(true);

    const col = collection(db, "mosquees");
    const constraints: any[] = [];

    // IMPORTANT: utiliser exactement les noms de champs Firestore
    if (filterPostcode.trim().length > 0) {
      constraints.push(where("postcode", "==", filterPostcode.trim()));
    }
    if (filterCity.trim().length > 0) {
      constraints.push(where("city", "==", filterCity.trim()));
    }

    const q =
      constraints.length > 0 ? query(col, ...constraints) : query(col);

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: MosqueDoc[] = [];
        snap.forEach((d) => {
          const data = d.data() as any;
          list.push({
            id: d.id,
            name: data.name ?? "",
            postcode: data.postcode ?? null,
            city: data.city ?? null,
            live_url: data.live_url ?? null,
          });
        });

        // petit tri côté client pour le confort
        list.sort((a, b) => {
          const ac = (a.city || "").localeCompare(b.city || "", "fr", {
            sensitivity: "base",
          });
          if (ac !== 0) return ac;
          return (a.name || "").localeCompare(b.name || "", "fr", {
            sensitivity: "base",
          });
        });

        setMosquees(list);
        setLoadingMosquees(false);
      },
      (e) => {
        console.error("Erreur load mosques lives:", e);
        setMosquees([]);
        setLoadingMosquees(false);
        Alert.alert(
          "Erreur",
          "Impossible de charger les mosquées. Réessaie plus tard."
        );
      }
    );

    return unsub;
  }, [filterPostcode, filterCity]);

  useEffect(() => {
    if (isAdmin === false) return;
    if (isAdmin === null) return;

    const unsub = loadMosquees();
    return () => {
      if (unsub) unsub();
    };
  }, [isAdmin, loadMosquees]);

  const handleSaveLiveUrl = async (mosque: MosqueDoc, newUrl: string) => {
    try {
      setSavingId(mosque.id);
      const ref = doc(db, "mosquees", mosque.id);
      await updateDoc(ref, {
        live_url: newUrl.trim() || null,
      });
    } catch (e) {
      console.error("Erreur update live_url:", e);
      Alert.alert(
        "Erreur",
        "Impossible d'enregistrer le lien live pour cette mosquée."
      );
    } finally {
      setSavingId(null);
    }
  };

  if (loadingAdmin) {
    return (
      <View
        style={[
          styles.container,
          { paddingBottom: (insets.bottom || 16) + 8 },
        ]}
      >
        <ActivityIndicator size="large" color="#4E342E" />
      </View>
    );
  }

  if (!isAdmin) {
    return (
      <View
        style={[
          styles.container,
          { paddingBottom: (insets.bottom || 16) + 8 },
        ]}
      >
        <Text style={styles.errorText}>
          Accès refusé : administrateur requis.
        </Text>
        <TouchableOpacity
          style={[styles.button, styles.backButton]}
          onPress={() => router.back()}
        >
          <Text style={styles.buttonText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        { paddingBottom: (insets.bottom || 16) + 8 },
      ]}
    >
      <Text style={styles.title}>Gestion des lives (Mosquées)</Text>

      {/* Filtres */}
      <View style={styles.filtersRow}>
        <View style={styles.filterCol}>
          <Text style={styles.filterLabel}>Code postal</Text>
          <TextInput
            style={styles.input}
            value={filterPostcode}
            onChangeText={setFilterPostcode}
            keyboardType="numeric"
            placeholder="ex: 69100"
          />
        </View>
        <View style={styles.filterCol}>
          <Text style={styles.filterLabel}>Ville</Text>
          <TextInput
            style={styles.input}
            value={filterCity}
            onChangeText={setFilterCity}
            placeholder="ex: Villeurbanne"
          />
        </View>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={loadMosquees}
        disabled={loadingMosquees}
      >
        <Text style={styles.buttonText}>
          {loadingMosquees ? "Chargement..." : "Appliquer les filtres"}
        </Text>
      </TouchableOpacity>

      <ScrollView style={{ marginTop: 10 }}>
        {loadingMosquees && mosquees.length === 0 ? (
          <ActivityIndicator size="small" color="#4E342E" />
        ) : mosquees.length === 0 ? (
          <Text style={styles.noResult}>
            Aucune mosquée trouvée avec ces filtres.
          </Text>
        ) : (
          mosquees.map((m) => (
            <View key={m.id} style={styles.card}>
              <Text style={styles.cardTitle}>{m.name}</Text>
              <Text style={styles.cardSubtitle}>
                {(m.postcode || "-") + " " + (m.city || "")}
              </Text>

              <Text style={styles.filterLabel}>
                Lien du live (YouTube ou vidéo)
              </Text>
              <TextInput
                style={styles.input}
                defaultValue={m.live_url || ""}
                placeholder="https://..."
                autoCapitalize="none"
                autoCorrect={false}
                onEndEditing={(e) =>
                  handleSaveLiveUrl(m, e.nativeEvent.text)
                }
              />

              {savingId === m.id && (
                <Text style={styles.savingText}>Enregistrement...</Text>
              )}
            </View>
          ))
        )}
      </ScrollView>

      <TouchableOpacity
        style={[styles.button, styles.backButton]}
        onPress={() => router.back()}
      >
        <Text style={styles.buttonText}>Retour</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFDE7",
    paddingHorizontal: 12,
    paddingTop: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#4E342E",
    textAlign: "center",
    marginBottom: 10,
  },
  errorText: {
    color: "#b71c1c",
    textAlign: "center",
    marginBottom: 10,
  },
  filtersRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  filterCol: {
    flex: 1,
    marginHorizontal: 4,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#4E342E",
    marginBottom: 2,
  },
  input: {
    backgroundColor: "#ffffff",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#ccc",
    paddingHorizontal: 8,
    paddingVertical: 6,
    fontSize: 13,
  },
  button: {
    marginTop: 4,
    backgroundColor: "#FFEB3B",
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  backButton: {
    marginTop: 10,
    backgroundColor: "#FFE082",
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
  noResult: {
    marginTop: 10,
    textAlign: "center",
    color: "#555",
    fontSize: 13,
  },
  card: {
    marginBottom: 10,
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#FFF8E1",
    borderWidth: 1,
    borderColor: "#FFE082",
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#4E342E",
  },
  cardSubtitle: {
    fontSize: 12,
    color: "#6d4c41",
    marginBottom: 6,
  },
  savingText: {
    marginTop: 4,
    fontSize: 11,
    color: "#6d4c41",
  },
});
