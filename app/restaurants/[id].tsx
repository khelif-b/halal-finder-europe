import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Platform,
  Alert,
  FlatList,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/firebaseConfig";

interface Restaurant {
  id: string;
  nom: string;
  adresse: string;
  codepostal: string;
  ville: string;
  type: string;
  tel: string;
  porc: string;
  alcool: string;
  certifiehalal: string;
  organismehalal: string;
  datevaliditehalal: string;
  sallepriere: string;
}

interface Avis {
  id: string;
  restaurant_id: string;
  nom_utilisateur?: string;
  date?: string;
  Note?: number;
  commentaire?: string;
  valide?: boolean;
}

function openAddressInMaps(adresse: string, codepostal: string, ville: string, nom: string) {
  const destination = encodeURIComponent(`${adresse}, ${codepostal} ${ville}`);
  let url = "";
  if (Platform.OS === "ios") {
    url = `maps://?q=${destination}`;
  } else {
    url = `geo:0,0?q=${destination} (${encodeURIComponent(nom)})`;
  }
  Linking.openURL(url).catch(() => {
    Alert.alert("Erreur", "Impossible d'ouvrir l'application de carte.");
  });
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

export default function RestaurantDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [avis, setAvis] = useState<Avis[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingAvis, setLoadingAvis] = useState(true);

  useEffect(() => {
    const fetchRestaurant = async () => {
      setLoading(true);
      if (!id) return;
      const docRef = doc(db, "restaurants", id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setRestaurant({ id, ...docSnap.data() } as Restaurant);
      } else {
        setRestaurant(null);
      }
      setLoading(false);
    };
    fetchRestaurant();
  }, [id]);

  useEffect(() => {
    const fetchAvis = async () => {
      setLoadingAvis(true);
      if (!id) return;
      const avisQuery = query(
        collection(db, "avis"),
        where("restaurant_id", "==", id)
      );
      const snapshot = await getDocs(avisQuery);
      setAvis(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Avis)));
      setLoadingAvis(false);
    };
    fetchAvis();
  }, [id]);

  const openDialer = (phone: string) => {
    const url = Platform.OS === "android" ? `tel:${phone}` : `telprompt:${phone}`;
    Linking.openURL(url).catch(() => {});
  };

  const renderStars = (count?: number) => (
    <View style={{ flexDirection: "row" }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Text key={i} style={{ color: i < (count || 0) ? "#FFD700" : "#555", fontSize: 17 }}>
          ★
        </Text>
      ))}
    </View>
  );

  const renderBadge = (label: string, value: string, icon: string, color: string) => (
    <View style={[styles.badge, { backgroundColor: color }]}>
      <Text style={{ color: "#fff", fontSize: 13, marginRight: 6 }}>{icon}</Text>
      <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 13 }}>{label} :</Text>
      <Text style={{ color: "#fff", marginLeft: 5 }}>{value}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.returnButtonCentered} onPress={() => router.back()}>
        <Text style={styles.returnButtonText}>Retour</Text>
      </TouchableOpacity>

      <View style={styles.headerInfo}>
        <Text style={styles.headerText}>{restaurant?.nom || "Fiche Restaurant"}</Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#FFD700" />
          <Text style={styles.loadingText}>Chargement de la fiche...</Text>
        </View>
      ) : !restaurant ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>Restaurant introuvable.</Text>
        </View>
      ) : (
        <>
          <View style={styles.section}>
            <Text style={styles.address}>{restaurant.adresse}, {restaurant.codepostal} {restaurant.ville}</Text>
          </View>

          <View style={styles.badgesDoubleRow}>
            {renderBadge("Type", typeLabel(restaurant.type), "🍽️", "#29404e")}
            {renderBadge("Halal", getOuiNon(restaurant.certifiehalal), "🟢", getOuiNon(restaurant.certifiehalal) === "Oui" ? "#388e3c" : "#ab1a1a")}
          </View>
          <View style={styles.badgesDoubleRow}>
            {renderBadge("Porc", getOuiNon(restaurant.porc), "🐷", getOuiNon(restaurant.porc) === "Non" ? "#388e3c" : "#995c3a")}
            {renderBadge("Alcool", getOuiNon(restaurant.alcool), "🍷", getOuiNon(restaurant.alcool) === "Non" ? "#388e3c" : "#995c3a")}
          </View>
          <View style={styles.badgesSingleRow}>
            {renderBadge("Salle prière", getOuiNon(restaurant.sallepriere), "🕌", getOuiNon(restaurant.sallepriere) === "Oui" ? "#4b7896" : "#555")}
          </View>
          {getOuiNon(restaurant.certifiehalal) === "Oui" && (
            <View style={styles.certBloc}>
              <Text style={styles.certText}>✔️ Certifié par {restaurant.organismehalal} (jusqu'au {restaurant.datevaliditehalal})</Text>
            </View>
          )}

          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.actionBtn} onPress={() => openDialer(restaurant.tel)}>
              <Text style={styles.actionBtnIcon}>📞</Text>
              <Text style={styles.actionBtnText}>Appeler</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={() => openAddressInMaps(restaurant.adresse, restaurant.codepostal, restaurant.ville, restaurant.nom)}>
              <Text style={styles.actionBtnIcon}>🗺️</Text>
              <Text style={styles.actionBtnText}>Itinéraire</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.avisBox} onPress={() => router.push(`/ajout-avis?restaurantId=${id}`)} activeOpacity={0.8}>
            <Text style={styles.avisBoxText}>Donner un avis</Text>
          </TouchableOpacity>

          <View style={styles.avisBloc}>
            <Text style={styles.avisTitle}>Avis clients ({avis.length})</Text>
            {loadingAvis ? (
              <ActivityIndicator color="#FFD700" size="small" />
            ) : avis.length === 0 ? (
              <Text style={styles.noAvisText}>Aucun avis pour ce restaurant.</Text>
            ) : (
              <FlatList
                data={avis}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <View style={styles.avisCard}>
                    <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
                      {renderStars(item.Note)}
                      <Text style={styles.avisUser}>{item.nom_utilisateur || "Utilisateur"}</Text>
                      <Text style={styles.avisDate}>{item.date || "N/A"}</Text>
                    </View>
                    <Text style={styles.avisComment}>{item.commentaire}</Text>
                  </View>
                )}
              />
            )}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#181c24",
    paddingTop: 0,
    paddingHorizontal: 0,
  },
  returnButtonCentered: {
    backgroundColor: "#FFD700",
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: "center",
    marginTop: 40,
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
  headerInfo: {
    backgroundColor: "#23293b",
    paddingVertical: 12,
    marginBottom: 20,
  },
  headerText: {
    fontSize: 27,
    color: "#FFD700",
    fontWeight: "bold",
    textAlign: "center",
    textShadowColor: "#000",
    textShadowRadius: 8,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  address: {
    color: "#b7bdcd",
    fontSize: 17,
    textAlign: "center",
    marginTop: 4,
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
  certBloc: {
    marginHorizontal: 20,
    marginVertical: 10,
    backgroundColor: "#222944",
    borderRadius: 12,
    padding: 10,
  },
  certText: {
    color: "#92cc8b",
    fontWeight: "bold",
    fontSize: 15,
    textAlign: "center",
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    marginVertical: 16,
  },
  actionBtn: {
    backgroundColor: "#23293b",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 18,
    elevation: 3,
    shadowColor: "#111",
    shadowOpacity: 0.14,
    marginHorizontal: 2,
  },
  actionBtnIcon: {
    fontSize: 21,
    color: "#FFD700",
    marginRight: 6,
  },
  actionBtnText: {
    color: "#FFD700",
    fontSize: 15,
    fontWeight: "600",
  },
  avisBox: {
    marginHorizontal: 36,
    marginBottom: 18,
    marginTop: 4,
    backgroundColor: "#FFD700",
    borderRadius: 20,
    paddingVertical: 18,
    alignItems: "center",
    shadowColor: "#222",
    shadowOpacity: 0.13,
    shadowRadius: 5,
    elevation: 2,
  },
  avisBoxText: {
    color: "#1a2132",
    fontWeight: "bold",
    fontSize: 20,
    letterSpacing: 0.5,
  },
  avisBloc: {
    flex: 1,
    backgroundColor: "#222944",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 13,
    paddingTop: 16,
    marginTop: 12,
    minHeight: 120,
  },
  avisTitle: {
    color: "#FFD700",
    fontWeight: "bold",
    fontSize: 17,
    marginBottom: 10,
    textAlign: "left",
  },
  avisCard: {
    backgroundColor: "#23293b",
    borderRadius: 14,
    padding: 12,
    marginBottom: 13,
    shadowColor: "#111",
    shadowOpacity: 0.12,
    shadowRadius: 3,
  },
  avisUser: {
    color: "#36e381",
    fontWeight: "bold",
    marginLeft: 10,
    fontSize: 15,
  },
  avisDate: {
    color: "#888",
    fontSize: 13,
    marginLeft: "auto",
  },
  avisComment: {
    color: "#FFD700",
    fontSize: 15,
    marginTop: 2,
    textAlign: "left",
  },
  noAvisText: {
    color: "#CCC",
    textAlign: "center",
    marginTop: 18,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    color: "#FFD700",
    fontSize: 16,
    marginTop: 10,
  },
  errorText: {
    color: "#ab2c2c",
    fontSize: 18,
    fontWeight: "bold",
  },
});
