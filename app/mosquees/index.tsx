import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebaseConfig";

const getOuiNon = (val: any): string => {
  if (typeof val === "boolean") {
    return val ? "Oui" : "Non";
  }
  if (typeof val !== "string") return "Non";
  const v = val.toLowerCase();
  if (["oui", "yes", "true", "ok"].includes(v)) return "Oui";
  return "Non";
};

export default function MosqueesScreen() {
  const router = useRouter();
  const [mosquees, setMosquees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMosquees = async () => {
      setLoading(true);
      try {
        const snapshot = await getDocs(collection(db, "mosquees"));
        setMosquees(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error("Erreur récupération mosquées:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMosquees();
  }, []);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#379e66" />
        <Text>Chargement des mosquées...</Text>
      </View>
    );
  }

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <Text style={styles.nom}>{item.nom}</Text>
      <Text style={styles.adresse}>{item.adresse}</Text>
      <Text style={styles.adresse}>{item.codepostal} {item.ville}</Text>
      <Text style={styles.sallePrayer}>Salle prière femme : {getOuiNon(item.salleprierefemme)}</Text>
      <TouchableOpacity
        style={styles.detailsButton}
        onPress={() => router.push(`/mosquees/${item.id}`)}
      >
        <Text style={styles.detailsButtonText}>Fiche complète</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={mosquees}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
      />
      <View style={styles.footer}>
        <TouchableOpacity style={styles.returnBtn} onPress={() => router.replace("/accueil")}>
          <Text style={styles.returnText}>Retour</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#181c24",
  },
  card: {
    backgroundColor: "#222944",
    borderRadius: 15,
    padding: 16,
    marginBottom: 15,
    alignItems: "center",
  },
  nom: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFD700",
    marginBottom: 6,
    textAlign: "center",
  },
  adresse: {
    fontSize: 16,
    color: "#b7bdcd",
    marginBottom: 4,
    textAlign: "center",
  },
  sallePrayer: {
    fontSize: 16,
    color: "#4b7896",
    marginBottom: 10,
  },
  detailsButton: {
    backgroundColor: "#379e66",
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 20,
  },
  detailsButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  returnBtn: {
    backgroundColor: "#FFD700",
    paddingVertical: 12,
    paddingHorizontal: 60,
    borderRadius: 30,
  },
  returnText: {
    fontWeight: "bold",
    fontSize: 18,
    color: "#181c24",
  },
});
