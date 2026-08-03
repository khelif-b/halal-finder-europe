import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { collection, getDocs, doc, updateDoc } from "firebase/firestore";
import { db } from "@/firebaseConfig";

type PlaceKind = "mosquee" | "restaurant";

type MissingPlace = {
  id: string;
  kind: PlaceKind;
  nom: string;
  ville?: string | null;
  code_postal?: string | null;
  adresse?: string | null;
  pays?: string | null;
  latitude?: number | null;
  longitude?: number | null;
};

type GeocodeResult = {
  lat: number;
  lng: number;
  formattedAddress?: string | null;
};

const GOOGLE_GEOCODING_BASE = "https://maps.googleapis.com/maps/api/geocode/json";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function cleanPart(value?: string | null): string {
  return (value ?? "").trim();
}

function isValidNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function buildAddress(place: MissingPlace): string {
  const parts = [
    cleanPart(place.adresse),
    cleanPart(place.code_postal),
    cleanPart(place.ville),
    cleanPart(place.pays) || "France",
  ].filter((p) => p.length > 0);

  return parts.join(", ");
}

async function geocodeWithGoogle(address: string): Promise<GeocodeResult | null> {
  const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    Alert.alert(
      "Erreur clé API",
      "Clé Google Maps manquante. Ajoutez EXPO_PUBLIC_GOOGLE_MAPS_API_KEY dans .env puis redémarrez Expo."
    );
    return null;
  }

  if (!address.trim()) {
    return null;
  }

  try {
    const url = `${GOOGLE_GEOCODING_BASE}?address=${encodeURIComponent(
      address
    )}&key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(url);
    const json = await res.json();

    if (!json || typeof json.status !== "string") {
      console.log("Réponse geocoding invalide:", json);
      return null;
    }

    if (json.status !== "OK" || !Array.isArray(json.results) || json.results.length === 0) {
      console.log("Geocoding non OK:", json.status, json.error_message, address);
      return null;
    }

    const first = json.results[0];
    const loc = first?.geometry?.location;

    if (!loc || !isValidNumber(loc.lat) || !isValidNumber(loc.lng)) {
      console.log("Location manquante dans geocoding:", first, address);
      return null;
    }

    return {
      lat: loc.lat,
      lng: loc.lng,
      formattedAddress: first.formatted_address ?? null,
    };
  } catch (e) {
    console.error("Erreur réseau/JSON geocoding:", e);
    return null;
  }
}

export default function AdminGeocodeLatLng() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [report, setReport] = useState<string>("");
  const [mosquesMissing, setMosquesMissing] = useState<MissingPlace[]>([]);
  const [restaurantsMissing, setRestaurantsMissing] = useState<MissingPlace[]>([]);

  const totalMissing = useMemo(
    () => mosquesMissing.length + restaurantsMissing.length,
    [mosquesMissing, restaurantsMissing]
  );

  const loadMissingPlaces = async () => {
    try {
      setLoading(true);
      setReport("");

      const [mosqSnap, restSnap] = await Promise.all([
        getDocs(collection(db, "mosquees")),
        getDocs(collection(db, "restaurants")),
      ]);

      const mosques: MissingPlace[] = [];
      mosqSnap.forEach((d) => {
        try {
          const data = d.data() as any;
          const lat = data?.latitude;
          const lng = data?.longitude;

          if (isValidNumber(lat) && isValidNumber(lng)) {
            return;
          }

          mosques.push({
            id: d.id,
            kind: "mosquee",
            nom: cleanPart(data?.nom) || cleanPart(data?.name) || "Mosquée",
            ville: cleanPart(data?.ville) || null,
            code_postal: cleanPart(data?.code_postal) || null,
            adresse: cleanPart(data?.adresse) || null,
            pays: cleanPart(data?.pays) || "France",
            latitude: isValidNumber(lat) ? lat : null,
            longitude: isValidNumber(lng) ? lng : null,
          });
        } catch (e) {
          console.error("Erreur parsing mosquee:", d.id, e);
        }
      });

      const restaurants: MissingPlace[] = [];
      restSnap.forEach((d) => {
        try {
          const data = d.data() as any;
          const lat = data?.latitude;
          const lng = data?.longitude;

          if (isValidNumber(lat) && isValidNumber(lng)) {
            return;
          }

          restaurants.push({
            id: d.id,
            kind: "restaurant",
            nom: cleanPart(data?.nom) || cleanPart(data?.name) || "Restaurant",
            ville: cleanPart(data?.ville) || null,
            code_postal: cleanPart(data?.code_postal) || null,
            adresse: cleanPart(data?.adresse) || null,
            pays: cleanPart(data?.pays) || "France",
            latitude: isValidNumber(lat) ? lat : null,
            longitude: isValidNumber(lng) ? lng : null,
          });
        } catch (e) {
          console.error("Erreur parsing restaurant:", d.id, e);
        }
      });

      setMosquesMissing(mosques);
      setRestaurantsMissing(restaurants);
    } catch (e) {
      console.error("Erreur chargement geocode:", e);
      setReport("Erreur lors du chargement des lieux à géocoder.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMissingPlaces();
  }, []);

  const runGeocoding = async () => {
    if (running) return;

    try {
      setRunning(true);
      setReport("Géocodage en cours...");

      let updatedMosques = 0;
      let updatedRestaurants = 0;
      let failed = 0;
      let skipped = 0;

      const processList = async (items: MissingPlace[], kindLabel: string) => {
        for (const place of items) {
          try {
            const address = buildAddress(place);

            if (!address.trim()) {
              skipped++;
              continue;
            }

            const result = await geocodeWithGoogle(address);

            if (!result) {
              failed++;
              continue;
            }

            const ref = doc(
              db,
              place.kind === "mosquee" ? "mosquees" : "restaurants",
              place.id
            );

            await updateDoc(ref, {
              latitude: result.lat,
              longitude: result.lng,
              geocodedAddress: result.formattedAddress ?? address,
              geocodedAt: new Date(),
            });

            if (place.kind === "mosquee") updatedMosques++;
            else updatedRestaurants++;

            await sleep(250);
          } catch (e) {
            console.error(`Erreur géocodage lieu (${kindLabel}):`, e);
            failed++;
          }
        }
      };

      await processList(mosquesMissing, "mosquee");
      await processList(restaurantsMissing, "restaurant");

      setReport(
        `Terminé. Mosquées mises à jour: ${updatedMosques}. Restaurants mis à jour: ${updatedRestaurants}. Ignorés: ${skipped}. Échecs: ${failed}.`
      );

      Alert.alert(
        "Géocodage terminé",
        `Mosquées: ${updatedMosques}\nRestaurants: ${updatedRestaurants}\nIgnorés: ${skipped}\nÉchecs: ${failed}`
      );

      await loadMissingPlaces();
    } catch (e) {
      console.error("Erreur run geocoding:", e);
      setReport("Erreur durant le géocodage.");
    } finally {
      setRunning(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.topRow}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backText}>Retour</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>
          Mettre latitude et longitude aux mosquées et restaurants
        </Text>

        <View style={styles.summaryBox}>
          {loading ? (
            <ActivityIndicator size="large" color="#4E342E" />
          ) : (
            <>
              <Text style={styles.summaryText}>
                Lieux sans coordonnées trouvés : {totalMissing}
              </Text>
              <Text style={styles.summarySubText}>
                Mosquées : {mosquesMissing.length} — Restaurants : {restaurantsMissing.length}
              </Text>
            </>
          )}
        </View>

        <TouchableOpacity
          style={[styles.runButton, (running || loading || totalMissing === 0) && styles.runButtonDisabled]}
          disabled={running || loading || totalMissing === 0}
          onPress={runGeocoding}
        >
          <Text style={styles.runButtonText}>
            {running ? "Géocodage en cours..." : "Lancer le géocodage"}
          </Text>
        </TouchableOpacity>

        {report ? <Text style={styles.reportText}>{report}</Text> : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Mosquées à compléter ({mosquesMissing.length})
          </Text>
          {mosquesMissing.map((item) => (
            <View key={`m-${item.id}`} style={styles.itemCard}>
              <Text style={styles.itemName}>{item.nom}</Text>
              <Text style={styles.itemMeta}>{buildAddress(item) || "Adresse introuvable"}</Text>
              <Text style={styles.itemMeta}>ID : {item.id}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Restaurants à compléter ({restaurantsMissing.length})
          </Text>
          {restaurantsMissing.map((item) => (
            <View key={`r-${item.id}`} style={styles.itemCard}>
              <Text style={styles.itemName}>{item.nom}</Text>
              <Text style={styles.itemMeta}>{buildAddress(item) || "Adresse introuvable"}</Text>
              <Text style={styles.itemMeta}>ID : {item.id}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFDE7",
  },
  container: {
    padding: 12,
    paddingBottom: 30,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "flex-start",
    marginBottom: 12,
  },
  backButton: {
    backgroundColor: "#FFE082",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  backText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#4E342E",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#4E342E",
    textAlign: "center",
    marginBottom: 14,
  },
  summaryBox: {
    backgroundColor: "#FFF3CD",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    alignItems: "center",
  },
  summaryText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#4E342E",
  },
  summarySubText: {
    fontSize: 13,
    color: "#6d4c41",
    marginTop: 4,
  },
  runButton: {
    backgroundColor: "#379e66",
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: "center",
    marginBottom: 12,
  },
  runButtonDisabled: {
    opacity: 0.6,
  },
  runButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  reportText: {
    fontSize: 13,
    color: "#4E342E",
    marginBottom: 12,
    textAlign: "center",
  },
  section: {
    marginTop: 8,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#4E342E",
    marginBottom: 8,
  },
  itemCard: {
    backgroundColor: "#ffffff",
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#f0e0a0",
  },
  itemName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#23293b",
    marginBottom: 4,
  },
  itemMeta: {
    fontSize: 12,
    color: "#5d4037",
  },
});