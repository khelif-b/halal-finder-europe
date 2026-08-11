// app/gps/carte.tsx

import React, { useEffect, useRef, useState, useCallback, memo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Image,
  TouchableOpacity,
  ScrollView,
  Platform,
} from "react-native";
import MapView, { Marker, Region } from "react-native-maps";
import * as Location from "expo-location";
import { useRouter, useLocalSearchParams } from "expo-router";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { loadAllPois, getAllPoisSync, type Poi } from "../../scripts/poisCache";

type LatLng = { latitude: number; longitude: number };
type PoiWithDistance = Poi & { distance: number };

const mosqueIcon = require("../../assets/marker-mosquee.png");
const restaurantIcon = require("../../assets/marker-restaurant-halal.png");

const MAX_DISTANCE_KM = 50;

const MapMarker = memo(({ poi, onPress }: { poi: PoiWithDistance; onPress: (p: PoiWithDistance) => void }) => {
  return (
    <Marker
      key={poi.id}
      coordinate={{ latitude: poi.latitude, longitude: poi.longitude }}
      onPress={() => onPress(poi)}
    >
      <Image
        source={poi.type === "restaurant" ? restaurantIcon : mosqueIcon}
        style={styles.poiIcon}
        resizeMode="contain"
      />
    </Marker>
  );
});

MapMarker.displayName = "MapMarker";

export default function CarteRestosMosqueesScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView | null>(null);

  const [userPos, setUserPos] = useState<LatLng | null>(null);
  const [initialRegion, setInitialRegion] = useState<Region>({
    latitude: 45.764,
    longitude: 4.8357,
    latitudeDelta: Platform.OS === "android" ? 0.05 : 0.015,
    longitudeDelta: Platform.OS === "android" ? 0.04 : 0.012,
  });

  const [currentRegion, setCurrentRegion] = useState<Region | null>(null);
  const [displayedPois, setDisplayedPois] = useState<PoiWithDistance[]>([]);
  const [loadingPois, setLoadingPois] = useState(true);
  const [loadingLoc, setLoadingLoc] = useState(true);
  const [hasCenteredOnce, setHasCenteredOnce] = useState(false);
  const [hasLoadedPois, setHasLoadedPois] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number => {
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

  const processPois = useCallback((allPois: Poi[], center: LatLng) => {
    const restos = allPois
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
      .filter((p) => p.distance <= MAX_DISTANCE_KM)
      .sort((a, b) => a.distance - b.distance);

    const mosques = allPois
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
      .filter((p) => p.distance <= MAX_DISTANCE_KM)
      .sort((a, b) => a.distance - b.distance);

    setDisplayedPois([...restos, ...mosques].sort((a, b) => a.distance - b.distance));
  }, []);

  // 1) Région de retour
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
        latitudeDelta: Platform.OS === "android" ? 0.05 : 0.015,
        longitudeDelta: Platform.OS === "android" ? 0.04 : 0.012,
      };
      setInitialRegion(r);
      setCurrentRegion(r);
      setHasCenteredOnce(true);
    }
  }, [params]);

  // 2) Localisation
  useEffect(() => {
    let mounted = true;
    const timeout = setTimeout(() => {
      if (!mounted) return;
      setLoadingLoc(false);
    }, 10000);

    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (!mounted) return;
        if (status !== "granted") {
          clearTimeout(timeout);
          setLoadingLoc(false);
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
          latitudeDelta: Platform.OS === "android" ? 0.05 : 0.015,
          longitudeDelta: Platform.OS === "android" ? 0.04 : 0.012,
        };
        if (!hasCenteredOnce) {
          setInitialRegion(reg);
          setCurrentRegion(reg);
          setHasCenteredOnce(true);
        }
      } catch (err) {
        console.log("Erreur localisation:", err);
      } finally {
        if (mounted) {
          clearTimeout(timeout);
          setLoadingLoc(false);
        }
      }
    })();

    return () => {
      mounted = false;
      clearTimeout(timeout);
    };
  }, [hasCenteredOnce]);

  // 3) Chargement POIs
  useEffect(() => {
    if (hasLoadedPois || !userPos) return;
    let mounted = true;

    const loadAndProcess = async () => {
      const cached = getAllPoisSync();
      if (cached && cached.length > 0) {
        if (mounted) {
          processPois(cached, userPos);
          setLoadingPois(false);
          setHasLoadedPois(true);
        }
        return;
      }

      try {
        const pois = await loadAllPois();
        if (!mounted) return;
        if (pois && pois.length > 0) {
          processPois(pois, userPos);
          setHasLoadedPois(true);
        }
      } catch (err) {
        console.log("Erreur chargement POIs:", err);
        setDisplayedPois([]);
        setHasLoadedPois(true);
      } finally {
        if (mounted) setLoadingPois(false);
      }
    };

    loadAndProcess();

    return () => {
      mounted = false;
    };
  }, [userPos, hasLoadedPois]);

  // 4) Rafraîchir
  const handleRefresh = async () => {
    if (!userPos) return;
    setRefreshing(true);
    try {
      const allPois = getAllPoisSync() || await loadAllPois();
      if (allPois && allPois.length > 0) {
        processPois(allPois, userPos);
      }
    } catch (err) {
      console.log("Erreur refresh:", err);
    } finally {
      setRefreshing(false);
    }
  };

  const handleRegionChangeComplete = (newRegion: Region) => {
    setCurrentRegion(newRegion);
  };

  const handleMarkerPress = (poi: PoiWithDistance) => {
    const regionToRestore = currentRegion ?? initialRegion;
    if (!regionToRestore) return;
    const baseParams = {
      fromLat: String(regionToRestore.latitude),
      fromLng: String(regionToRestore.longitude),
      fromLatDelta: String(regionToRestore.latitudeDelta),
      fromLngDelta: String(regionToRestore.longitudeDelta),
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
  };

  const centerForProps = currentRegion || initialRegion;
  const centerLatLng: LatLng = {
    latitude: centerForProps.latitude,
    longitude: centerForProps.longitude,
  };

  const topRestaurants = displayedPois
    .filter((p) => p.type === "restaurant")
    .map((p) => ({
      ...p,
      distance: calculateDistance(
        centerLatLng.latitude,
        centerLatLng.longitude,
        p.latitude,
        p.longitude
      ),
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 2);

  const topMosques = displayedPois
    .filter((p) => p.type === "mosque")
    .map((p) => ({
      ...p,
      distance: calculateDistance(
        centerLatLng.latitude,
        centerLatLng.longitude,
        p.latitude,
        p.longitude
      ),
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 2);

  const isLoading = loadingLoc || loadingPois;

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#379e66" />
        <Text style={styles.loadingText}>Chargement…</Text>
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
          <View style={{ flex: 1 }} />
          <View style={{ flexDirection: "row", gap: 6 }}>
            <TouchableOpacity
              style={styles.recenterBtnTop}
              onPress={() => {
                if (userPos) {
                  const r: Region = {
                    latitude: userPos.latitude,
                    longitude: userPos.longitude,
                    latitudeDelta: Platform.OS === "android" ? 0.05 : 0.015,
                    longitudeDelta: Platform.OS === "android" ? 0.04 : 0.012,
                  };
                  setInitialRegion(r);
                  setCurrentRegion(r);
                  if (mapRef.current) {
                    mapRef.current.animateToRegion(r, 700);
                  }
                }
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.recenterText}>Ma position</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.recenterBtnTop, refreshing && { opacity: 0.6 }]}
              onPress={handleRefresh}
              disabled={refreshing}
              activeOpacity={0.85}
            >
              <Text style={styles.recenterText}>
                {refreshing ? "…" : "⟳ Rafraîchir"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.mapWrap}>
          <MapView
            ref={mapRef}
            style={styles.map}
            initialRegion={initialRegion}
            onRegionChangeComplete={handleRegionChangeComplete}
            showsUserLocation={true}
            showsMyLocationButton={false}
          >
            {displayedPois.map((poi) => (
              <MapMarker key={poi.id} poi={poi} onPress={handleMarkerPress} />
            ))}
          </MapView>

          {topRestaurants.length > 0 && (
            <View
              style={[
                styles.proposalsPanel,
                { bottom: (insets.bottom || 10) + 10 },
              ]}
            >
              <Text style={styles.nearbyTitle}>Restaurants proches</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {topRestaurants.map((poi) => (
                  <TouchableOpacity
                    key={`resto-${poi.id}`}
                    style={styles.proposalCard}
                    onPress={() => {
                      const regionToRestore = currentRegion ?? initialRegion;
                      if (!regionToRestore) return;
                      const baseParams = {
                        fromLat: String(regionToRestore.latitude),
                        fromLng: String(regionToRestore.longitude),
                        fromLatDelta: String(regionToRestore.latitudeDelta),
                        fromLngDelta: String(regionToRestore.longitudeDelta),
                      };
                      router.push({
                        pathname: `/restaurants/${poi.id}`,
                        params: baseParams,
                      } as any);
                    }}
                    activeOpacity={0.85}
                  >
                    <Image source={restaurantIcon} style={styles.proposalIcon} />
                    <View style={styles.proposalTextWrap}>
                      <Text style={styles.proposalName} numberOfLines={2}>
                        {poi.name ?? "Restaurant halal"}
                      </Text>
                      <Text style={styles.proposalLabel}>
                        {poi.distance ? `${poi.distance.toFixed(1)} km` : ""}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {topMosques.length > 0 && (
                <>
                  <Text style={[styles.nearbyTitle, { marginTop: 10 }]}>Mosquées proches</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {topMosques.map((poi) => (
                      <TouchableOpacity
                        key={`mosque-${poi.id}`}
                        style={styles.proposalCard}
                        onPress={() => {
                          const regionToRestore = currentRegion ?? initialRegion;
                          if (!regionToRestore) return;
                          const baseParams = {
                            fromLat: String(regionToRestore.latitude),
                            fromLng: String(regionToRestore.longitude),
                            fromLatDelta: String(regionToRestore.latitudeDelta),
                            fromLngDelta: String(regionToRestore.longitudeDelta),
                          };
                          router.push({
                            pathname: `/mosquees/${poi.id}`,
                            params: baseParams,
                          } as any);
                        }}
                        activeOpacity={0.85}
                      >
                        <Image source={mosqueIcon} style={styles.proposalIcon} />
                        <View style={styles.proposalTextWrap}>
                          <Text style={styles.proposalName} numberOfLines={2}>
                            {poi.name ?? "Mosquée"}
                          </Text>
                          <Text style={styles.proposalLabel}>
                            {poi.distance ? `${poi.distance.toFixed(1)} km` : ""}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </>
              )}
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
    paddingHorizontal: 12,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#00000022",
    backgroundColor: "#fff",
    zIndex: 20,
  },
  backBtn: { paddingVertical: 6, paddingHorizontal: 2, width: 80 },
  backText: { fontSize: 13, fontWeight: "600", color: "#00796B" },
  recenterBtnTop: {
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#379e66",
    marginLeft: 6,
  },
  recenterText: { fontSize: 12, fontWeight: "700", color: "#379e66" },
  mapWrap: { flex: 1, position: "relative" },
  map: { flex: 1 },
  poiIcon: { width: 28, height: 28, resizeMode: "contain" },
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
    marginTop: 6,
  },
  proposalIcon: { width: 28, height: 28, resizeMode: "contain", marginRight: 10 },
  proposalTextWrap: { flex: 1 },
  proposalName: { fontSize: 13, fontWeight: "800", color: "#14532D" },
  proposalLabel: { fontSize: 11, color: "#166534", marginTop: 3 },
  nearbyTitle: { fontSize: 13, fontWeight: "800", color: "#111827", marginBottom: 6 },
  loading: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#FFFFFF" },
  loadingText: { marginTop: 10, fontSize: 15, color: "#374151" },
});