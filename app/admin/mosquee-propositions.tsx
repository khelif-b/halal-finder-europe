import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { db } from "@/firebaseConfig";
import {
  collection,
  getDocs,
  deleteDoc,
  doc,
  addDoc,
} from "firebase/firestore";
import { isCurrentUserAdmin } from "@scripts/adminAccess";



type YesNo = "yes" | "no" | null;

interface MosqueeProposal {
  id: string;
  name: string;
  address: string;
  postcode: string;
  city: string;
  phone?: string;
  women_space: boolean | null;
  is_shia: boolean | null;
  live_url?: string | null;
}

export default function MosqueeProposalsScreen() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [proposals, setProposals] = useState<MosqueeProposal[]>([]);
  const [loading, setLoading] = useState(true);

  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const loadProposals = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "mosquees_propositions"));
      const items: MosqueeProposal[] = snap.docs.map((d) => {
        const data = d.data() as any;
        return {
          id: d.id,
          name: data.name || "",
          address: data.address || "",
          postcode: data.postcode || "",
          city: data.city || "",
          phone: data.phone || "",
          women_space:
            typeof data.women_space === "boolean" ? data.women_space : null,
          is_shia: typeof data.is_shia === "boolean" ? data.is_shia : null,
          live_url: typeof data.live_url === "string" ? data.live_url : null,
        };
      });
      setProposals(items);
    } catch (e) {
      console.error("Erreur chargement propositions mosquées:", e);
      Alert.alert(
        "Erreur",
        "Impossible de charger les propositions de mosquées."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const ok = await isCurrentUserAdmin();
        setIsAdmin(ok);
        if (ok) {
          await loadProposals();
        } else {
          setLoading(false);
        }
      } catch (e) {
        console.error("Erreur vérification admin:", e);
        setIsAdmin(false);
        setLoading(false);
      }
    };

    init();
  }, []);

  const renderBool = (v: boolean | null | undefined) => {
    if (v === true) return "Oui";
    if (v === false) return "Non";
    return "-";
  };

  const confirmDelete = (id: string, nom: string) => {
    Alert.alert(
      "Supprimer la proposition",
      `Voulez-vous vraiment supprimer la mosquée "${nom}" ?`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: () => deleteProposal(id),
        },
      ]
    );
  };

  const deleteProposal = async (id: string) => {
    try {
      await deleteDoc(doc(db, "mosquees_propositions", id));
      setProposals((prev) => prev.filter((p) => p.id !== id));
      Alert.alert("Supprimé", "La proposition de mosquée a été supprimée.");
    } catch (e) {
      console.error("Erreur suppression proposition mosquée:", e);
      Alert.alert("Erreur", "Impossible de supprimer cette proposition.");
    }
  };

  const handleValidate = async (item: MosqueeProposal) => {
    try {
      const isShiaBool = item.is_shia === true;

      await addDoc(collection(db, "mosquees"), {
        name: item.name,
        address: item.address,
        postcode: item.postcode,
        city: item.city,
        phone: item.phone || "",
        women_space: item.women_space,

        is_shia: isShiaBool,
        chiite: isShiaBool,

        live_url: item.live_url ? item.live_url.trim() : null,

        source: "mosquees_propositions",
        created_at: new Date().toISOString(),
      });

      await deleteDoc(doc(db, "mosquees_propositions", item.id));
      setProposals((prev) => prev.filter((p) => p.id !== item.id));

      Alert.alert("Validé", "La mosquée a été ajoutée à la liste.");
    } catch (e) {
      console.error("Erreur validation mosquée:", e);
      Alert.alert("Erreur", "Impossible de valider cette mosquée.");
    }
  };

  const renderItem = ({ item }: { item: MosqueeProposal }) => {
    const adresseComplete = [item.address, item.postcode, item.city]
      .filter(Boolean)
      .join(" ");

    return (
      <View style={styles.card}>
        <Text style={styles.nom}>{item.name}</Text>
        <Text style={styles.adresse}>{adresseComplete}</Text>
        {item.phone ? (
          <Text style={styles.detail}>Téléphone : {item.phone}</Text>
        ) : null}
        <Text style={styles.detail}>
          Salle de prière femmes : {renderBool(item.women_space)}
        </Text>
        <Text style={styles.detail}>
          Mosquée chiite : {renderBool(item.is_shia)}
        </Text>
        {item.live_url ? (
          <Text style={styles.detail}>Lien live : {item.live_url}</Text>
        ) : null}

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: "#4CAF50" }]}
            onPress={() => handleValidate(item)}
          >
            <Text style={styles.buttonText}>Valider</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: "#E53935" }]}
            onPress={() => confirmDelete(item.id, item.name)}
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
        <Text style={styles.title}>Propositions de mosquées</Text>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#4CAF50"
            style={{ marginTop: 30 }}
          />
        ) : proposals.length === 0 ? (
          <Text style={styles.noData}>Aucune proposition pour le moment.</Text>
        ) : (
          <FlatList
            data={proposals}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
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
  actions: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "space-between",
  },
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
