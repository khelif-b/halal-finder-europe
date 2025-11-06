import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/firebaseConfig";

const RESTAURANT_TYPES = [
  "Restaurant",
  "Gastro",
  "Snack",
  "Point Chaud",
];

interface Restaurant {
  id: string;
  nom: string;
  type: string;
  adresse?: string;
  codepostal?: string;
  ville: string;
  pays?: string;
  certifiehalal: string;
  porc: string;
  alcool: string;
  sallepriere: string;
}

const getOuiNon = (val: string) => {
  if (!val) return "Non";
  const v = val.toLowerCase();
  if (["oui", "yes", "true", "ok"].includes(v)) return "Oui";
  return "Non";
};

const typeLabel = (type: string) => {
  if (!type) return "-";
  return type.charAt(0).toUpperCase() + type.slice(1);
};

export default function RestaurantsScreen() {
  const router = useRouter();

  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchText, setSearchText] = useState<string>("");
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [filterHalal, setFilterHalal] = useState<"tous" | "oui" | "non">("tous");
  const [filterCertifie, setFilterCertifie] = useState<"tous" | "oui" | "non">("tous");
  const [filterAlcool, setFilterAlcool] = useState<"tous" | "oui" | "non">("tous");
  const [filterPorc, setFilterPorc] = useState<"tous" | "oui" | "non">("tous");
  const [filterSalle, setFilterSalle] = useState<"tous" | "oui" | "non">("tous");

  const handleTypeToggle = (type: string) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  useEffect(() => {
    const fetchRestaurants = async () => {
      setLoading(true);
      const snapshot = await getDocs(collection(db, "restaurants"));
      setRestaurants(
        snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Restaurant))
      );
      setLoading(false);
    };
    fetchRestaurants();
  }, []);

  const filteredRestaurants = restaurants.filter((r) => {
    const searchLower = searchText.toLowerCase();
    const matchesSearch =
      r.nom.toLowerCase().includes(searchLower) ||
      r.ville.toLowerCase().includes(searchLower) ||
      (r.pays && r.pays.toLowerCase().includes(searchLower));

    const matchesType =
      selectedTypes.length === 0 || selectedTypes.includes(typeLabel(r.type));

    const matchesHalal =
      filterHalal === "tous" ||
      (filterHalal === "oui" && getOuiNon(r.certifiehalal) === "Oui") ||
      (filterHalal === "non" && getOuiNon(r.certifiehalal) === "Non");
    const matchesCertifie =
      filterCertifie === "tous" ||
      (filterCertifie === "oui" && getOuiNon(r.certifiehalal) === "Oui") ||
      (filterCertifie === "non" && getOuiNon(r.certifiehalal) === "Non");
    const matchesAlcool =
      filterAlcool === "tous" ||
      (filterAlcool === "oui" && getOuiNon(r.alcool) === "Oui") ||
      (filterAlcool === "non" && getOuiNon(r.alcool) === "Non");
    const matchesPorc =
      filterPorc === "tous" ||
      (filterPorc === "oui" && getOuiNon(r.porc) === "Oui") ||
      (filterPorc === "non" && getOuiNon(r.porc) === "Non");
    const matchesSalle =
      filterSalle === "tous" ||
      (filterSalle === "oui" && getOuiNon(r.sallepriere) === "Oui") ||
      (filterSalle === "non" && getOuiNon(r.sallepriere) === "Non");

    return (
      matchesSearch &&
      matchesType &&
      matchesHalal &&
      matchesCertifie &&
      matchesAlcool &&
      matchesPorc &&
      matchesSalle
    );
  });

  const renderBadge = (
    label: string,
    value: string,
    icon: string,
    color: string
  ) => (
    <View style={[styles.badge, { backgroundColor: color }]}>
      <Text style={{ color: "#fff", fontSize: 13, marginRight: 6 }}>{icon}</Text>
      <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 13 }}>{label} :</Text>
      <Text style={{ color: "#fff", marginLeft: 5 }}>{value}</Text>
    </View>
  );

  const renderItem = ({ item }: { item: Restaurant }) => {
    const adresseComplete = [item.adresse, item.codepostal, item.ville]
      .filter(Boolean)
      .join(" ");
    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.9}
        onPress={() => router.push(`/restaurants/${item.id}`)}
      >
        <Text style={styles.nom}>{item.nom}</Text>
        <Text style={styles.adresse}>{adresseComplete}</Text>
        <View style={styles.badgesDoubleRow}>
          {renderBadge("Type", typeLabel(item.type), "🍽️", "#29404e")}
          {renderBadge(
            "Halal",
            getOuiNon(item.certifiehalal),
            "🟢",
            getOuiNon(item.certifiehalal) === "Oui" ? "#388e3c" : "#ab1a1a"
          )}
        </View>
        <View style={styles.badgesDoubleRow}>
          {renderBadge(
            "Porc",
            getOuiNon(item.porc),
            "🐷",
            getOuiNon(item.porc) === "Non" ? "#388e3c" : "#995c3a"
          )}
          {renderBadge(
            "Alcool",
            getOuiNon(item.alcool),
            "🍷",
            getOuiNon(item.alcool) === "Non" ? "#388e3c" : "#995c3a"
          )}
        </View>
        <View style={styles.badgesSingleRow}>
          {renderBadge(
            "Salle prière",
            getOuiNon(item.sallepriere),
            "🕌",
            getOuiNon(item.sallepriere) === "Oui" ? "#4b7896" : "#555"
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.returnButtonCentered}
        onPress={() => router.replace("/accueil")}
      >
        <Text style={styles.returnButtonText}>Retour</Text>
      </TouchableOpacity>

      <View style={styles.searchRow}>
        <Text style={styles.searchLabel}>Nom, Ville</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="France"
          placeholderTextColor="#ccc"
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>
      <Text style={[styles.filterLabel, { marginBottom: 4 }]}>Type</Text>
      <View style={styles.typeButtonRow}>
        {RESTAURANT_TYPES.map((type) => {
          const active = selectedTypes.includes(type);
          return (
            <TouchableOpacity
              key={type}
              style={[styles.typeButton, active && styles.typeButtonActive]}
              onPress={() => handleTypeToggle(type)}
              activeOpacity={0.7}
            >
              {active && <Text style={styles.checkMark}>✔</Text>}
              <Text style={[styles.typeText, active && styles.typeTextActive]}>
                {type}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <View style={styles.filterRow}>
        <View style={styles.filterColumn}>
          <Text style={styles.filterLabel}>Halal</Text>
          <View style={styles.filterButtonRow}>
            {["oui", "non"].map((val) => (
              <TouchableOpacity
                key={"halal-" + val}
                style={[
                  styles.filterButton,
                  filterHalal === val && styles.filterButtonActive,
                ]}
                onPress={() => setFilterHalal(val as "oui" | "non")}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.filterText,
                    filterHalal === val && styles.filterTextActive,
                  ]}
                >
                  {val.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View style={styles.filterColumn}>
          <Text style={styles.filterLabel}>Certifié</Text>
          <View style={styles.filterButtonRow}>
            {["oui", "non"].map((val) => (
              <TouchableOpacity
                key={"certifie-" + val}
                style={[
                  styles.filterButton,
                  filterCertifie === val && styles.filterButtonActive,
                ]}
                onPress={() => setFilterCertifie(val as "oui" | "non")}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.filterText,
                    filterCertifie === val && styles.filterTextActive,
                  ]}
                >
                  {val.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
      <View style={styles.filterRow}>
        <View style={styles.filterColumn}>
          <Text style={styles.filterLabel}>Présence Alcool</Text>
          <View style={styles.filterButtonRow}>
            {["oui", "non"].map((val) => (
              <TouchableOpacity
                key={"alcool-" + val}
                style={[
                  styles.filterButton,
                  filterAlcool === val && styles.filterButtonActive,
                ]}
                onPress={() => setFilterAlcool(val as "oui" | "non")}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.filterText,
                    filterAlcool === val && styles.filterTextActive,
                  ]}
                >
                  {val.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View style={styles.filterColumn}>
          <Text style={styles.filterLabel}>Présence Porc</Text>
          <View style={styles.filterButtonRow}>
            {["oui", "non"].map((val) => (
              <TouchableOpacity
                key={"porc-" + val}
                style={[
                  styles.filterButton,
                  filterPorc === val && styles.filterButtonActive,
                ]}
                onPress={() => setFilterPorc(val as "oui" | "non")}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.filterText,
                    filterPorc === val && styles.filterTextActive,
                  ]}
                >
                  {val.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
      <View style={styles.filterRow}>
        <Text style={styles.filterLabel}>Présence Salle de prière</Text>
        <View style={styles.filterButtonRow}>
          {["oui", "non"].map((val) => (
            <TouchableOpacity
              key={"salle-" + val}
              style={[
                styles.filterButton,
                filterSalle === val && styles.filterButtonActive,
              ]}
              onPress={() => setFilterSalle(val as "oui" | "non")}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.filterText,
                  filterSalle === val && styles.filterTextActive,
                ]}
              >
                {val.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      {loading ? (
        <ActivityIndicator color="#FFD700" size="large" style={{ marginTop: 80 }} />
      ) : (
        <FlatList
          data={filteredRestaurants}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#181c24",
    paddingHorizontal: 11,
    paddingTop: 25,
  },
  returnButtonCentered: {
    backgroundColor: "#FFD700",
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: "center",
    marginTop: 40, // plus bas
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  returnButtonText: {
    color: "#181c24",
    fontWeight: "bold",
    fontSize: 16,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
    gap: 8,
  },
  searchLabel: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "bold",
    minWidth: 90,
  },
  searchInput: {
    flex: 1,
    backgroundColor: "#222944",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    color: "#fff",
    fontSize: 15,
  },
  filterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  filterColumn: {
    flexDirection: "column",
    width: "48%",
  },
  filterLabel: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "bold",
  },
  filterButtonRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  filterButton: {
    paddingVertical: 5,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: "#29404e",
  },
  filterButtonActive: {
    backgroundColor: "#FFD700",
  },
  filterText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 11,
  },
  filterTextActive: {
    color: "#29404e",
  },
  typeButtonRow: {
    flexDirection: "row",
    gap: 4,
    marginTop: 4,
    marginBottom: 10,
    flexWrap: "nowrap",
  },
  typeButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: "#FFD700",
    backgroundColor: "#29404e",
    marginRight: 1,
    minWidth: 70,
    justifyContent: "center",
  },
  typeButtonActive: {
    backgroundColor: "#FFD700",
    borderColor: "#29404e",
  },
  typeText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 10,
    marginLeft: 4,
  },
  typeTextActive: {
    color: "#29404e",
  },
  checkMark: {
    color: "#29404e",
    fontWeight: "bold",
    fontSize: 14,
    marginRight: 2,
  },
  card: {
    backgroundColor: "#222944",
    borderRadius: 19,
    padding: 14,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOpacity: 0.11,
    shadowRadius: 6,
    alignItems: "center",
    elevation: 3,
  },
  nom: {
    color: "#FFD700",
    fontSize: 21,
    fontWeight: "bold",
    marginBottom: 5,
    textAlign: "center",
  },
  adresse: {
    color: "#b7bdcd",
    fontSize: 15,
    marginTop: 2,
    textAlign: "center",
    fontWeight: "600",
  },
  badgesDoubleRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 8,
    gap: 12,
  },
  badgesSingleRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 8,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: 18,
    marginRight: 10,
    marginLeft: 0,
    marginBottom: 0,
    shadowColor: "#222",
    shadowOpacity: 0.12,
    shadowRadius: 2,
    minWidth: 140,
    justifyContent: "flex-start",
  },
});
