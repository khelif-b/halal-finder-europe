import React, { useEffect, useState } from "react";
import { View, Text, ActivityIndicator, TouchableOpacity, StyleSheet, Linking, Platform } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebaseConfig";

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
  latitude?: number;
  longitude?: number;
}

export default function RestaurantDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRestaurant = async () => {
      setLoading(true);
      if (!id) return;
      const docRef = doc(db, "restaurants", id as string);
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

  const openDialer = (phone: string) => {
    const url = Platform.OS === "android" ? `tel:${phone}` : `telprompt:${phone}`;
    Linking.openURL(url).catch(() => {});
  };

  const openMaps = (latitude: number, longitude: number, label?: string) => {
    const scheme = Platform.select({ ios: "maps:0,0?q=", android: "geo:0,0?q=" });
    const latLng = `${latitude},${longitude}`;
    const labelText = label || "Destination";
    const url = Platform.select({
      ios: `${scheme}${labelText}@${latLng}`,
      android: `${scheme}${latLng}(${labelText})`,
    });
    Linking.openURL(url as string).catch(() => {});
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#f4511e" />
        <Text>Chargement de la fiche...</Text>
      </View>
    );
  }

  if (!restaurant) {
    return (
      <View style={styles.center}>
        <Text>Restaurant introuvable.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{restaurant.nom}</Text>
      <Text style={styles.address}>{restaurant.adresse}, {restaurant.codepostal} {restaurant.ville}</Text>
      <Text style={styles.info}>Type : {restaurant.type}</Text>
      <Text style={styles.info}>Halal : {restaurant.certifiehalal}</Text>
      <Text style={styles.info}>Salle de prière : {restaurant.sallepriere}</Text>
      <TouchableOpacity
        style={styles.button}
        onPress={() => openDialer(restaurant.tel)}
      >
        <Text style={styles.buttonText}>Appeler</Text>
      </TouchableOpacity>
      {(restaurant.latitude && restaurant.longitude) && (
        <TouchableOpacity
          style={styles.button}
          onPress={() => openMaps(restaurant.latitude!, restaurant.longitude!, restaurant.nom)}
        >
          <Text style={styles.buttonText}>Itinéraire</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    flex: 1,
    backgroundColor: "#fff",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 8,
  },
  address: {
    fontSize: 16,
    color: "#666",
    marginBottom: 10,
  },
  info: {
    fontSize: 15,
    marginBottom: 6,
    color: "#222",
  },
  button: {
    backgroundColor: "#379e66",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: "center",
    marginTop: 6,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600"
  },
});
