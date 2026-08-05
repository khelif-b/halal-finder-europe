import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Alert,
  Animated,
  Easing,
  Image,
  ScrollView,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import MapView, { Marker, Polyline, Region, PROVIDER_GOOGLE } from "react-native-maps";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/firebaseConfig";
import * as Location from "expo-location";

const GOOGLE_MAPS_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

type LatLng = { latitude: number; longitude: number };
type Poi = {
  id: string;
  name: string;
  type: "mosque" | "restaurant";
  latitude: number;
  longitude: number;
  distance?: number;
};

const mosqueIcon = require("../../assets/marker-mosquee.png");
const restaurantIcon = require("../../assets/marker-restaurant-halal.png");

export default function GpsMapScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView | null>(null);
  const carAnim = useRef(new Animated.Value(0)).current;
  const locationSubscriptionRef = useRef<Location.LocationSubscription | null>(null);

  const [showRefreshPanel, setShowRefreshPanel] = useState(false);
  const [routeCoords, setRouteCoords] = useState<LatLng[]>([]);
  const [userPos, setUserPos] = useState<LatLng | null>(null);
  const [heading, setHeading] = useState<number>(0);
  const [pois, setPois] = useState<Poi[]>([]);
  const [nearbyPois, setNearbyPois] = useState<Poi[]>([]);
  const [selectedDestinationName, setSelectedDestinationName] = useState<string>(
    String(params.destinationName ?? "Destination")
  );
  const [selectedDestinationType, setSelectedDestinationType] = useState<string>(
    String(params.destinationType ?? "address")
  );
  const [destination, setDestination] = useState<LatLng | null>(
    Number.isFinite(Number(params.destinationLat)) && Number.isFinite(Number(params.destinationLng))
      ? { latitude: Number(params.destinationLat), longitude: Number(params.destinationLng) }
      : null
  );

  const bottomPad = Platform.OS === "ios" ? Math.max(insets.bottom, 12) + 10 : 16;
  const mode = String(params.mode ?? "car");
  const avoidTolls = String(params.avoidTolls) === "true";
  const avoidHighways = String(params.avoidHighways) === "true";
  const preferFastest = String(params.preferFastest) !== "false";

  const [region, setRegion] = useState<Region>({
    latitude: userPos?.latitude ?? 45.764,
    longitude: userPos?.longitude ?? 4.8357,
    latitudeDelta: 0.0045,
    longitudeDelta: 0.0045,
  });

  const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  };

  const computeNearbyPois = useCallback((position: LatLng, allPois: Poi[]) => {
    const nearby = allPois
      .map((poi) => ({
        ...poi,
        distance: calculateDistance(
          position.latitude,
          position.longitude,
          poi.latitude,
          poi.longitude
        ),
      }))
      .filter((poi) => typeof poi.distance === "number" && poi.distance < 5)
      .sort((a, b) => (a.distance || 0) - (b.distance || 0));
    setNearbyPois(nearby);
  }, []);

  const decodePolyline = (encoded: string): LatLng[] => {
    const coords: LatLng[] = [];
    let index = 0;
    let lat = 0;
    let lng = 0;
    while (index < encoded.length) {
      let b: number;
      let shift = 0;
      let result = 0;
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      lat += (result & 1) ? ~(result >> 1) : result >> 1;
      shift = 0;
      result = 0;
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      lng += (result & 1) ? ~(result >> 1) : result >> 1;
      coords.push({ latitude: lat / 1e5, longitude: lng / 1e5 });
    }
    return coords;
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          Alert.alert("Permission refusée", "L'application a besoin de la localisation.");
          return;
        }
        const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
        if (!mounted) return;
        const p = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
        setUserPos(p);
        setHeading(typeof pos.coords.heading === "number" && pos.coords.heading >= 0 ? pos.coords.heading : 0);
        const reg: Region = {
          latitude: p.latitude,
          longitude: p.longitude,
          latitudeDelta: 0.0045,
          longitudeDelta: 0.0045,
        };
        setRegion(reg);
        mapRef.current?.animateToRegion(reg, 500);
        locationSubscriptionRef.current = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.High, distanceInterval: 5, timeInterval: 2000 },
          (pos2) => {
            const np = { latitude: pos2.coords.latitude, longitude: pos2.coords.longitude };
            setUserPos(np);
            setHeading(
              typeof pos2.coords.heading === "number" && pos2.coords.heading >= 0
                ? pos2.coords.heading
                : 0
            );
            const reg2: Region = {
              latitude: np.latitude,
              longitude: np.longitude,
              latitudeDelta: 0.0045,
              longitudeDelta: 0.0045,
            };
            setRegion(reg2);
            mapRef.current?.animateToRegion(reg2, 250);
            computeNearbyPois(np, pois);
          }
        );
      } catch (e) {
        console.log(e);
        Alert.alert("Erreur", "Impossible de récupérer votre position.");
      }
    })();
    return () => {
      mounted = false;
      locationSubscriptionRef.current?.remove();
    };
  }, [computeNearbyPois, pois]);

  useEffect(() => {
    (async () => {
      try {
        const snapMosques = await getDocs(collection(db, "mosquees"));
        const snapRestos = await getDocs(collection(db, "restaurants"));
        const mosques: Poi[] = snapMosques.docs
          .map((d) => {
            const x: any = d.data();
            if (typeof x.latitude !== "number" || typeof x.longitude !== "number") return null;
            return {
              id: `mosque-${d.id}`,
              name: x.name || x.nom || "Mosquée",
              type: "mosque",
              latitude: x.latitude,
              longitude: x.longitude,
            } as Poi;
          })
          .filter(Boolean) as Poi[];
        const restos: Poi[] = snapRestos.docs
          .map((d) => {
            const x: any = d.data();
            if (typeof x.latitude !== "number" || typeof x.longitude !== "number") return null;
            return {
              id: `restaurant-${d.id}`,
              name: x.name || x.nom || "Restaurant halal",
              type: "restaurant",
              latitude: x.latitude,
              longitude: x.longitude,
            } as Poi;
          })
          .filter(Boolean) as Poi[];
        const all = [...mosques, ...restos];
        setPois(all);
        if (userPos) computeNearbyPois(userPos, all);
      } catch (e) {
        console.log(e);
        Alert.alert("Erreur", "Impossible de charger les points d'intérêt.");
      }
    })();
  }, [computeNearbyPois, userPos]);

  const fetchRoute = async (target?: LatLng, targetName?: string, targetType?: string) => {
    const finalTarget = target ?? destination;
    const finalName = targetName ?? selectedDestinationName;
    const finalType = targetType ?? selectedDestinationType;
    if (!GOOGLE_MAPS_API_KEY) {
      Alert.alert("Clé Google Maps manquante", "EXPO_PUBLIC_GOOGLE_MAPS_API_KEY est absente.");
      return;
    }
    if (!finalTarget) {
      Alert.alert("Coordonnées manquantes", "Renseignez latitude et longitude dans l’écran paramètres.");
      return;
    }
    if (!userPos) {
      Alert.alert("Position inconnue", "Votre position n'est pas encore disponible.");
      return;
    }
    try {
      const body = {
        origin: { location: { latLng: { latitude: userPos.latitude, longitude: userPos.longitude } } },
        destination: { location: { latLng: { latitude: finalTarget.latitude, longitude: finalTarget.longitude } } },
        travelMode: mode === "bike" ? "BICYCLE" : mode === "walk" ? "WALK" : "DRIVE",
        routingPreference: preferFastest ? "TRAFFIC_AWARE_OPTIMAL" : "TRAFFIC_AWARE",
        routeModifiers: { avoidTolls, avoidHighways },
        polylineQuality: "OVERVIEW",
      };
      const res = await fetch("https://routes.googleapis.com/directions/v2:computeRoutes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "X-Goog-Api-Key": GOOGLE_MAPS_API_KEY,
          "X-Goog-FieldMask": "routes.polyline.encodedPolyline",
        },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      const encoded = json?.routes?.[0]?.polyline?.encodedPolyline;
      if (!encoded) {
        Alert.alert("Route introuvable", "Aucune route n’a été renvoyée.");
        return;
      }
      const coords = decodePolyline(encoded);
      setRouteCoords(coords);
      if (coords.length > 0) {
        mapRef.current?.fitToCoordinates(coords, {
          edgePadding: { top: 220, right: 80, bottom: 320, left: 80 },
          animated: true,
        });
      }
      setSelectedDestinationName(finalName);
      setSelectedDestinationType(finalType);
      carAnim.setValue(0);
      Animated.timing(carAnim, {
        toValue: 1,
        duration: 20000,
        easing: Easing.linear,
        useNativeDriver: false,
      }).start();
    } catch (e) {
      console.log(e);
      Alert.alert("Erreur", "Impossible de calculer la route.");
    }
  };

  const askSwitchDestination = (poi: Poi) => {
    Alert.alert(
      "Changer la destination ?",
      `Voulez-vous vraiment changer l’itinéraire et aller à ${poi.name} ?`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Oui",
          onPress: () => {
            setDestination({ latitude: poi.latitude, longitude: poi.longitude });
            fetchRoute({ latitude: poi.latitude, longitude: poi.longitude }, poi.name, poi.type);
          },
        },
      ]
    );
  };

  const arrowRotation = `${heading}deg`;

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <View style={styles.root}>
        <View style={[styles.topBar, { paddingTop: Platform.OS === "ios" ? 8 : 12 }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.8}>
            <Text style={styles.backText}>◀ Retour</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Navigation GPS</Text>
          <TouchableOpacity onPress={() => setShowRefreshPanel((v) => !v)} style={styles.topRight} activeOpacity={0.8}>
            <Text style={styles.topRightText}>↺</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.mapWrap}>
          <MapView
            ref={mapRef}
            style={styles.map}
            provider={Platform.OS === "android" ? PROVIDER_GOOGLE : undefined}
            region={region}
            onRegionChangeComplete={setRegion}
            showsUserLocation={false}
            followsUserLocation
            rotateEnabled
            pitchEnabled={false}
            showsCompass={false}
            toolbarEnabled={false}
            showsMyLocationButton={false}
          >
            {userPos && (
              <Marker coordinate={userPos} anchor={{ x: 0.5, y: 0.5 }}>
                <Animated.View style={[styles.arrowWrap, { transform: [{ rotate: arrowRotation }] }]}>
                  <Text style={styles.arrowIcon}>➤</Text>
                </Animated.View>
              </Marker>
            )}

            {pois.map((poi) => (
              <Marker
                key={poi.id}
                coordinate={{ latitude: poi.latitude, longitude: poi.longitude }}
                onPress={() => askSwitchDestination(poi)}
                tracksViewChanges={false}
              >
                <Image
                  source={poi.type === "restaurant" ? restaurantIcon : mosqueIcon}
                  style={poi.type === "restaurant" ? styles.restaurantImg : styles.mosqueImg}
                />
              </Marker>
            ))}

            {destination && (
              <Marker
                coordinate={{ latitude: destination.latitude, longitude: destination.longitude }}
                title={selectedDestinationName}
                description={selectedDestinationType}
              />
            )}

            {routeCoords.length > 0 && (
              <Polyline coordinates={routeCoords} strokeColor="#379e66" strokeWidth={4} />
            )}
          </MapView>

          <TouchableOpacity
            style={styles.recenterBtn}
            onPress={() => {
              if (userPos) {
                const r: Region = {
                  latitude: userPos.latitude,
                  longitude: userPos.longitude,
                  latitudeDelta: 0.0045,
                  longitudeDelta: 0.0045,
                };
                setRegion(r);
                mapRef.current?.animateToRegion(r, 300);
              }
            }}
            activeOpacity={0.85}
          >
            <Text style={styles.recenterText}>Recentrer</Text>
          </TouchableOpacity>

          <View style={[styles.refreshWrap, { bottom: bottomPad }]}>
            <TouchableOpacity style={styles.refreshBtn} onPress={() => fetchRoute()} activeOpacity={0.85}>
              <Text style={styles.refreshIcon}>{showRefreshPanel ? "✖" : "↺"}</Text>
            </TouchableOpacity>
          </View>

          {showRefreshPanel && (
            <View style={styles.refreshPanel}>
              <Text style={styles.refreshPanelText}>Rafraîchir la route</Text>
            </View>
          )}

          {nearbyPois.length > 0 && (
            <View style={[styles.nearbyPanel, { bottom: bottomPad + 54 }]}>
              <Text style={styles.nearbyTitle}>À proximité</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {nearbyPois.slice(0, 10).map((poi) => (
                  <TouchableOpacity
                    key={`nearby-${poi.id}`}
                    style={styles.nearbyItem}
                    onPress={() => askSwitchDestination(poi)}
                    activeOpacity={0.85}
                  >
                    <Image source={poi.type === "restaurant" ? restaurantIcon : mosqueIcon} style={styles.nearbyIcon} />
                    <View style={styles.nearbyTextContainer}>
                      <Text style={styles.nearbyName} numberOfLines={1}>
                        {poi.name}
                      </Text>
                      <Text style={styles.nearbyDistance}>{poi.distance?.toFixed(1)} km</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  root: { flex: 1, backgroundColor: "#fff" },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#00000022",
  },
  backBtn: { paddingVertical: 6, paddingHorizontal: 2 },
  backText: { fontSize: 13, fontWeight: "600", color: "#00796B" },
  title: {
    flex: 1,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "800",
    color: "#111827",
  },
  topRight: { width: 34, alignItems: "flex-end" },
  topRightText: { fontSize: 18, fontWeight: "800", color: "#00796B" },
  mapWrap: { flex: 1, position: "relative" },
  map: { flex: 1 },
  arrowWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(55,158,102,0.16)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#379e66",
  },
  arrowIcon: {
    fontSize: 22,
    color: "#379e66",
    fontWeight: "900",
    transform: [{ translateY: -1 }],
  },
  mosqueImg: { width: 34, height: 34, resizeMode: "contain" },
  restaurantImg: { width: 34, height: 34, resizeMode: "contain" },
  recenterBtn: {
    position: "absolute",
    top: 14,
    right: 14,
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#379e66",
    zIndex: 10,
  },
  recenterText: { fontSize: 12, fontWeight: "700", color: "#379e66" },
  refreshWrap: { position: "absolute", right: 16, zIndex: 15 },
  refreshBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgb(222,241,237)",
    elevation: 4,
  },
  refreshIcon: { fontSize: 18, fontWeight: "800", color: "#00796B" },
  refreshPanel: {
    position: "absolute",
    right: 16,
    bottom: 60,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#00000022",
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 8,
    zIndex: 14,
  },
  refreshPanelText: { fontSize: 10, fontWeight: "600", color: "#00796B" },
  nearbyPanel: {
    position: "absolute",
    left: 12,
    right: 12,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 10,
    borderWidth: 1,
    borderColor: "#00000018",
    zIndex: 20,
  },
  nearbyTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 8,
  },
  nearbyItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 14,
    padding: 8,
    marginRight: 8,
    minWidth: 150,
  },
  nearbyIcon: {
    width: 26,
    height: 26,
    resizeMode: "contain",
    marginRight: 8,
  },
  nearbyTextContainer: {
    flex: 1,
  },
  nearbyName: {
    fontSize: 12,
    fontWeight: "700",
    color: "#111827",
  },
  nearbyDistance: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 2,
  },
});