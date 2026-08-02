import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import MapView, { Marker, Region } from "react-native-maps";
import * as Location from "expo-location";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { useRouter, useLocalSearchParams } from "expo-router";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

type LatLng = { latitude: number; longitude: number };
type Poi = {
  id: string;
  name: string;
  type: "mosque" | "restaurant";
  latitude: number;
  longitude: number;
  distance?: number;
};

export default function CarteRestosMosqueesScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView | null>(null);

  const [userPos, setUserPos] = useState<LatLng | null>(null);
  const [initialRegion, setInitialRegion] = useState<Region>({
    latitude: 45.764,
    longitude: 4.8357,
    latitudeDelta: 0.015,
    longitudeDelta: 0.012,
  });

  const [currentRegion, setCurrentRegion] = useState<Region | null>(null);
  const [allPois, setAllPois] = useState<Poi[]>([]);
  const [nearbyPois, setNearbyPois] = useState<Poi[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasCenteredOnce, setHasCenteredOnce] = useState(false);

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

  const computeNearbyPois = useCallback(
    (center: LatLng, all: Poi[], maxPerType: number = 20) => {
      const restos = all
        .filter((p) => p.type === "restaurant")
        .map((p) => ({
          ...p,
          distance: calculateDistance(
            center.latitude,
            center.longitude,
            p.latitude,
            p.longitude
          ),
        }))
        .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0))
        .slice(0, maxPerType);

      const mosques = all
        .filter((p) => p.type === "mosque")
        .map((p) => ({
          ...p,
          distance: calculateDistance(
            center.latitude,
            center.longitude,
            p.latitude,
            p.longitude
          ),
        }))
        .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0))
        .slice(0, maxPerType);

      setNearbyPois([...restos, ...mosques].sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0)));
    },
    []
  );

  useEffect(() => {
    const restoreLat = Number(params.restoreLat);
    const restoreLng = Number(params.restoreLng);
    const restoreLatDelta = Number(params.restoreLatDelta);
    const restoreLngDelta = Number(params.restoreLngDelta);

    if (
      Number.isFinite(restoreLat) &&
      Number.isFinite(restoreLng) &&
      Number.isFinite(restoreLatDelta) &&
      Number.isFinite(restoreLngDelta)
    ) {
      const r: Region = {
        latitude: restoreLat,
        longitude: restoreLng,
        latitudeDelta: restoreLatDelta,
        longitudeDelta: restoreLngDelta,
      };
      setInitialRegion(r);
      setCurrentRegion(r);
      setHasCenteredOnce(true);

      setTimeout(() => {
        mapRef.current?.animateToRegion(r, 0);
      }, 100);
    }
  }, [params]);

  useEffect(() => {
    let mounted = true;

    const timeout = setTimeout(() => {
      if (!mounted) return;
      setLoading(false);
    }, 8000);

    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (!mounted) return;

        if (status !== "granted") {
          clearTimeout(timeout);
          setLoading(false);
          return;
        }

        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        if (!mounted) return;

        const p: LatLng = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        };
        setUserPos(p);

        const reg: Region = {
          latitude: p.latitude,
          longitude: p.longitude,
          latitudeDelta: 0.015,
          longitudeDelta: 0.012,
        };

        if (!hasCenteredOnce) {
          setInitialRegion(reg);
          setCurrentRegion(reg);
          setHasCenteredOnce(true);
          mapRef.current?.animateToRegion(reg, 800);
        }
      } catch (e) {
        console.log("Erreur localisation carte:", e);
      } finally {
        if (mounted) {
          clearTimeout(timeout);
          setLoading(false);
        }
      }
    })();

    return () => {
      mounted = false;
      clearTimeout(timeout);
    };
  }, [hasCenteredOnce]);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const snapMosques = await getDocs(collection(db, "mosquees"));
        const snapRestos = await getDocs(collection(db, "restaurants"));

        const mosques: Poi[] = snapMosques.docs
          .map((d) => {
            const x: any = d.data();
            if (
              typeof x.latitude !== "number" ||
              typeof x.longitude !== "number"
            )
              return null;
            return {
              id: d.id,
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
            if (
              typeof x.latitude !== "number" ||
              typeof x.longitude !== "number"
            )
              return null;
            return {
              id: d.id,
              name: x.name || x.nom || "Restaurant halal",
              type: "restaurant",
              latitude: x.latitude,
              longitude: x.longitude,
            } as Poi;
          })
          .filter(Boolean) as Poi[];

        if (!mounted) return;
        setAllPois([...mosques, ...restos]);
      } catch (e) {
        console.log("Erreur chargement POIs carte:", e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!userPos || allPois.length === 0) return;
    if (hasCenteredOnce) {
      computeNearbyPois(userPos, allPois, 20);
    }
  }, [userPos, allPois, hasCenteredOnce, computeNearbyPois]);

  const handleRegionChangeComplete = (newRegion: Region) => {
    setCurrentRegion(newRegion);

    if (allPois.length === 0) return;

    computeNearbyPois(
      {
        latitude: newRegion.latitude,
        longitude: newRegion.longitude,
      },
      allPois,
      20
    );
  };

  const topRestaurants = nearbyPois
    .filter((p) => p.type === "restaurant")
    .slice(0, 2);

  if (loading && !userPos && allPois.length === 0) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#379e66" />
        <Text style={styles.loadingText}>Chargement de la carte…</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <View style={styles.root}>
        <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 8) }]}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
            activeOpacity={0.8}
          >
            <Text style={styles.backText}>◀ Retour</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Carte halal</Text>

          <View style={{ flexDirection: "row", gap: 6 }}>
            <TouchableOpacity
              style={styles.recenterBtnTop}
              onPress={() => {
                if (userPos) {
                  const r: Region = {
                    latitude: userPos.latitude,
                    longitude: userPos.longitude,
                    latitudeDelta: 0.015,
                    longitudeDelta: 0.012,
                  };
                  setInitialRegion(r);
                  setCurrentRegion(r);
                  mapRef.current?.animateToRegion(r, 800);
                }
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.recenterText}>Ma position</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.mapWrap}>
          <MapView
            ref={mapRef}
            style={styles.map}
            initialRegion={initialRegion}
            onRegionChangeComplete={handleRegionChangeComplete}
            showsUserLocation={false}
            showsMyLocationButton={false}
          >
            {userPos && (
              <Marker coordinate={userPos} anchor={{ x: 0.5, y: 0.5 }}>
                <View style={styles.userMarkerContainer}>
                  <View style={styles.userMarkerDot} />
                </View>
              </Marker>
            )}

            {nearbyPois.map((poi: Poi) => (
              <Marker
                key={poi.id}
                coordinate={{
                  latitude: poi.latitude,
                  longitude: poi.longitude,
                }}
                onPress={() => {
                  const baseParams = {
                    fromLat: String(
                      currentRegion?.latitude ?? initialRegion.latitude
                    ),
                    fromLng: String(
                      currentRegion?.longitude ?? initialRegion.longitude
                    ),
                    fromLatDelta: String(
                      currentRegion?.latitudeDelta ?? initialRegion.latitudeDelta
                    ),
                    fromLngDelta: String(
                      currentRegion?.longitudeDelta ??
                        initialRegion.longitudeDelta
                    ),
                  };

                  if (poi.type === "restaurant") {
                    router.push({
                      pathname: `/restaurants/${poi.id}`,
                      params: baseParams,
                    } as any);
                  } else {
                    router.push({
                      pathname: `/mosquees/${poi.id}`,
                      params: baseParams,
                    } as any);
                  }
                }}
                tracksViewChanges={false}
              >
                <View
                  style={[
                    styles.simpleMarker,
                    poi.type === "restaurant"
                      ? styles.restaurantMarker
                      : styles.mosqueMarker,
                  ]}
                >
                  <Text style={styles.simpleMarkerText}>
                    {poi.type === "restaurant" ? "R" : "M"}
                  </Text>
                </View>
              </Marker>
            ))}
          </MapView>

          {topRestaurants.length > 0 && (
            <View
              style={[
                styles.proposalsPanel,
                { bottom: (insets.bottom || 10) + 10 },
              ]}
            >
              <Text style={styles.nearbyTitle}>Propositions restos</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {topRestaurants.map((poi) => (
                  <TouchableOpacity
                    key={`proposal-${poi.id}`}
                    style={styles.proposalCard}
                    onPress={() => {
                      const baseParams = {
                        fromLat: String(
                          currentRegion?.latitude ?? initialRegion.latitude
                        ),
                        fromLng: String(
                          currentRegion?.longitude ?? initialRegion.longitude
                        ),
                        fromLatDelta: String(
                          currentRegion?.latitudeDelta ??
                            initialRegion.latitudeDelta
                        ),
                        fromLngDelta: String(
                          currentRegion?.longitudeDelta ??
                            initialRegion.longitudeDelta
                        ),
                      };

                      router.push({
                        pathname: `/restaurants/${poi.id}`,
                        params: baseParams,
                      } as any);
                    }}
                    activeOpacity={0.85}
                  >
                    <View style={styles.proposalMiniIcon}>
                      <Text style={styles.proposalMiniIconText}>R</Text>
                    </View>
                    <View style={styles.proposalTextWrap}>
                      <Text style={styles.proposalName} numberOfLines={2}>
                        {poi.name}
                      </Text>
                      <Text style={styles.proposalLabel}>
                        {poi.distance
                          ? `${poi.distance.toFixed(1)} km`
                          : "Restaurant halal"}
                      </Text>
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
  safe: {
    flex: 1,
    backgroundColor: "#fff",
  },
  root: {
    flex: 1,
    backgroundColor: "#fff",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#00000022",
    backgroundColor: "#fff",
    zIndex: 20,
  },
  backBtn: {
    paddingVertical: 6,
    paddingHorizontal: 2,
    width: 80,
  },
  backText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#00796B",
  },
  title: {
    flex: 1,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "800",
    color: "#111827",
  },
  recenterBtnTop: {
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#379e66",
  },
  recenterText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#379e66",
  },
  mapWrap: {
    flex: 1,
    position: "relative",
  },
  map: {
    flex: 1,
  },
  userMarkerContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  userMarkerDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#10b981",
    borderWidth: 3,
    borderColor: "#fff",
  },
  simpleMarker: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  restaurantMarker: {
    backgroundColor: "#16a34a",
  },
  mosqueMarker: {
    backgroundColor: "#2563eb",
  },
  simpleMarkerText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "800",
  },
  proposalsPanel: {
    position: "absolute",
    left: 12,
    right: 12,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 10,
    borderWidth: 1,
    borderColor: "#00000018",
    zIndex: 35,
    elevation: 7,
  },
  proposalCard: {
    width: 180,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#86EFAC",
    borderRadius: 16,
    padding: 12,
    marginRight: 10,
    elevation: 3,
  },
  proposalMiniIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#16a34a",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  proposalMiniIconText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 13,
  },
  proposalTextWrap: {
    flex: 1,
  },
  proposalName: {
    fontSize: 13,
    fontWeight: "800",
    color: "#14532D",
  },
  proposalLabel: {
    fontSize: 11,
    color: "#166534",
    marginTop: 3,
  },
  nearbyTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 8,
  },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 15,
    color: "#374151",
  },
});