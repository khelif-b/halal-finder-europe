// app/admin/gestion-mosquees.tsx
import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  TextInput,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { db } from "@/firebaseConfig";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";

import { isCurrentUserAdmin } from "@scripts/adminAccess";



interface Mosquee {
  id: string;
  nom: string;
  adresse?: string;
  codepostal?: string;
  ville: string;
  tel?: string;
}

export default function GestionMosqueesScreen() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [mosquees, setMosquees] = useState<Mosquee[]>([]);
  const [filteredMosquees, setFilteredMosquees] = useState<Mosquee[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const fetchMosquees = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "mosquees"));
      const items: Mosquee[] = snap.docs
        .map((d) => {
          const data = d.data() as any;
          return {
            id: d.id,
            nom: data.nom || data.name || "",
            adresse: data.adresse || data.address || "",
            codepostal:
              data.codepostal || data.codePostal || data.postcode || "",
            ville: data.ville || data.city || "",
            tel: data.tel || data.phone || "",
          };
        })
        .filter((m) => m.nom.trim().length > 0);

      setMosquees(items);
      setFilteredMosquees(items);
    } catch (e) {
      Alert.alert("Erreur", "Impossible de charger les mosquées.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const ok = await isCurrentUserAdmin();
        setIsAdmin(ok);
        if (ok) {
          await fetchMosquees();
        } else {
          setLoading(false);
        }
      } catch (e) {
        console.error("Erreur vérification admin:", e);
        setIsAdmin(false);
        setLoading(false);
      }
    };

    checkAdmin();
  }, [fetchMosquees]);

  useEffect(() => {
    const text = search.trim().toLowerCase();
    if (!text) {
      setFilteredMosquees(mosquees);
    } else {
      const filtered = mosquees.filter((m) => {
        const nom = (m.nom || "").toLowerCase();
        const ville = (m.ville || "").toLowerCase();
        return nom.includes(text) || ville.includes(text);
      });
      setFilteredMosquees(filtered);
    }
  }, [search, mosquees]);

  const confirmDeleteMosquee = (id: string, nom: string) => {
    Alert.alert(
      "Supprimer la mosquée",
      `Voulez-vous vraiment supprimer "${nom}" ?`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: () => deleteMosquee(id),
        },
      ]
    );
  };

  const deleteMosquee = async (id: string) => {
    try {
      await deleteDoc(doc(db, "mosquees", id));
      setMosquees((prev) => prev.filter((m) => m.id !== id));
      setFilteredMosquees((prev) => prev.filter((m) => m.id !== id));
      Alert.alert("Supprimée", "La mosquée a été supprimée.");
    } catch (e) {
      console.error("Erreur suppression mosquée:", e);
      Alert.alert("Erreur", "Impossible de supprimer cette mosquée.");
    }
  };

  const renderMosquee = ({ item }: { item: Mosquee }) => {
    const adresseComplete = [item.adresse, item.codepostal, item.ville]
      .filter(Boolean)
      .join(" ");

    return (
      <View style={styles.card}>
        <Text style={styles.nom}>{item.nom}</Text>
        <Text style={styles.adresse}>{adresseComplete}</Text>
        {item.tel ? (
          <Text style={styles.detail}>Téléphone : {item.tel}</Text>
        ) : null}

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: "#1976D2", marginRight: 8 }]}
            onPress={() =>
              router.push({
                pathname: "/admin/mosquee-edit",
                params: { id: item.id },
              })
            }
          >
            <Text style={styles.buttonText}>Modifier</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: "#E53935" }]}
            onPress={() => confirmDeleteMosquee(item.id, item.nom)}
          >
            <Text style={styles.buttonText}>Supprimer</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (isAdmin === null) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#4CAF50" />
      </View>
    );
  }

  if (!isAdmin) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>
          Connexion requise pour accéder à l'administration
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.inner,
          isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
        ]}
      >
        <Text style={styles.title}>Gestion des mosquées</Text>

        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher par nom ou ville"
          value={search}
          onChangeText={setSearch}
        />

        <View style={styles.counterRow}>
          <Text style={styles.counterText}>
            {filteredMosquees.length} mosquées
          </Text>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#4CAF50"
            style={{ marginTop: 30 }}
          />
        ) : filteredMosquees.length === 0 ? (
          <Text style={styles.noData}>Aucune mosquée trouvée.</Text>
        ) : (
          <FlatList
            data={filteredMosquees}
            keyExtractor={(item) => item.id}
            renderItem={renderMosquee}
            contentContainerStyle={styles.listContent}
          />
        )}

        <View style={styles.bottomContainer}>
          <TouchableOpacity
            style={styles.returnButton}
            onPress={() => router.back()}
          >
            <Text style={styles.returnText}>Retour</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "rgb(222,241,237)", padding: 16 },
  inner: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    color: "#2d3352",
    marginBottom: 12,
  },
  searchInput: {
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#379e66",
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    marginBottom: 6,
  },
  counterRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 8,
  },
  counterText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
  },
  listContent: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "#FFF",
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
    borderColor: "#E0E0E0",
    borderWidth: 1,
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  nom: { fontSize: 17, fontWeight: "bold", color: "#3E2723" },
  adresse: { fontSize: 14, color: "#555", marginTop: 4, marginBottom: 6 },
  detail: { fontSize: 13, color: "#444" },
  actions: { marginTop: 12, flexDirection: "row", justifyContent: "flex-end" },
  button: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8 },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
  noData: {
    textAlign: "center",
    color: "#666",
    marginTop: 40,
    fontSize: 16,
  },
  bottomContainer: {
    alignItems: "center",
    marginTop: 10,
    marginBottom: 10,
  },
  returnButton: {
    backgroundColor: "#FFEB3B",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignSelf: "center",
    minWidth: 80,
  },
  returnText: {
    color: "#000",
    fontWeight: "bold",
    fontSize: 15,
    textAlign: "center",
  },
});
