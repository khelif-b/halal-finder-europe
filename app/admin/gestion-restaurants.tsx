// app/admin/gestion-restaurants.tsx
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



interface Restaurant {
  id: string;
  nom: string;
  adresse?: string;
  codePostal?: string;
  ville: string;
  pays?: string;
  type?: string;
  halal?: boolean;
  alcool?: boolean;
  porc?: boolean;
  sallePriere?: boolean | null;
  certifie?: boolean;
  certificateur?: string;
  dateValidite?: string;
  site_web?: string | null;
}

export default function GestionRestaurantsScreen() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [filteredRestaurants, setFilteredRestaurants] = useState<Restaurant[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const fetchRestaurants = useCallback(async () => {
    setLoading(true);
    try {
      console.log("Chargement des restaurants (collection 'restaurants')");
      const snap = await getDocs(collection(db, "restaurants"));
      const items: Restaurant[] = snap.docs.map((d) => {
        const data = d.data() as any;
        return {
          id: d.id,
          nom: data.nom || "",
          adresse: data.adresse || "",
          codePostal: data.code_postal || data.codepostal || "",
          ville: data.ville || "",
          pays: data.pays || "",
          type: data.type || "",
          halal: data.halal ?? undefined,
          alcool: data.alcool ?? undefined,
          porc: data.porc ?? undefined,
          sallePriere:
            typeof data.sallePriere === "boolean"
              ? data.sallePriere
              : data.salle_priere === "oui"
              ? true
              : data.salle_priere === "non"
              ? false
              : null,
          certifie: data.certifie ?? undefined,
          certificateur: data.certificateur || data.halal_certifie_par || "",
          dateValidite: data.dateValidite || data.halal_dernier_controle || "",
          site_web: data.site_web ?? null,
        };
      });
      console.log("Restaurants chargés :", items.length);
      setRestaurants(items);
      setFilteredRestaurants(items);
    } catch (e) {
      console.error("Erreur fetchRestaurants:", e);
      Alert.alert("Erreur", "Impossible de charger les restaurants.");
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
          await fetchRestaurants();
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
  }, [fetchRestaurants]);

  useEffect(() => {
    const text = search.trim().toLowerCase();
    const hasSearch = text.length > 0;

    const filtered = restaurants.filter((r) => {
      const nom = (r.nom || "").toLowerCase();
      const ville = (r.ville || "").toLowerCase();
      const pays = (r.pays || "").toLowerCase();

      if (!hasSearch && pays !== "france") {
        return false;
      }

      if (!hasSearch) {
        return true;
      }

      return nom.includes(text) || ville.includes(text) || pays.includes(text);
    });

    setFilteredRestaurants(filtered);
  }, [search, restaurants]);

  const confirmDeleteRestaurant = (id: string, nom: string) => {
    Alert.alert(
      "Supprimer le restaurant",
      `Voulez-vous vraiment supprimer "${nom}" ?`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: () => deleteRestaurant(id),
        },
      ]
    );
  };

  const deleteRestaurant = async (id: string) => {
    try {
      console.log("Suppression restaurant id =", id);
      await deleteDoc(doc(db, "restaurants", id));
      console.log("Suppression Firestore OK pour id =", id);
      setRestaurants((prev) => prev.filter((r) => r.id !== id));
      setFilteredRestaurants((prev) => prev.filter((r) => r.id !== id));
      Alert.alert("Supprimé", "Le restaurant a été supprimé.");
    } catch (e) {
      console.error("Erreur suppression restaurant:", e);
      Alert.alert("Erreur", "Impossible de supprimer ce restaurant.");
    }
  };

  const renderRestaurant = ({ item }: { item: Restaurant }) => {
    const adresseComplete = [item.adresse, item.codePostal, item.ville]
      .filter(Boolean)
      .join(" ");

    const siteLabel =
      item.site_web && item.site_web.trim().length > 0
        ? item.site_web.trim()
        : "-";

    const terrasseLabel =
      item.sallePriere === true
        ? "Oui"
        : item.sallePriere === false
        ? "Non"
        : "N/C";

    return (
      <View style={styles.card}>
        <Text style={styles.nom}>{item.nom}</Text>
        <Text style={styles.adresse}>{adresseComplete}</Text>
        <Text style={styles.idText}>ID: {item.id}</Text>

        {item.type !== undefined && item.type !== "" && (
          <Text style={styles.detail}>Type : {item.type}</Text>
        )}

        <Text style={styles.detail}>Terrasse : {terrasseLabel}</Text>

        {item.alcool !== undefined && (
          <Text style={styles.detail}>
            Présence alcool : {item.alcool ? "Oui" : "Non"}
          </Text>
        )}

        {item.porc !== undefined && (
          <Text style={styles.detail}>
            Présence porc : {item.porc ? "Oui" : "Non"}
          </Text>
        )}

        {siteLabel !== "-" && (
          <Text style={styles.detail}>Site : {siteLabel}</Text>
        )}

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: "#1976D2", marginRight: 8 }]}
            onPress={() =>
              router.push({
                pathname: "/admin/restaurant-edit",
                params: { id: item.id },
              })
            }
          >
            <Text style={styles.buttonText}>Modifier</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: "#E53935" }]}
            onPress={() => confirmDeleteRestaurant(item.id, item.nom)}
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
        <Text style={styles.title}>Gestion des restaurants</Text>

        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher par nom, ville ou pays"
          value={search}
          onChangeText={setSearch}
        />

        <View style={styles.counterRow}>
          <Text style={styles.counterText}>
            {filteredRestaurants.length} restaurants
          </Text>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#4CAF50"
            style={{ marginTop: 30 }}
          />
        ) : filteredRestaurants.length === 0 ? (
          <Text style={styles.noData}>Aucun restaurant trouvé.</Text>
        ) : (
          <FlatList
            data={filteredRestaurants}
            keyExtractor={(item) => item.id}
            renderItem={renderRestaurant}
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
  adresse: { fontSize: 14, color: "#555", marginTop: 4, marginBottom: 4 },
  idText: { fontSize: 10, color: "#999", marginBottom: 4 },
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
