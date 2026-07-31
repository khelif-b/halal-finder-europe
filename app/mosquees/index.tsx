// app/mosquees/index.tsx
import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { collection, getDocs, query, limit, orderBy } from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { useTranslation } from "react-i18next";
import * as Location from "expo-location";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAds } from "../../context/AdsContext";
import AsyncStorage from "@react-native-async-storage/async-storage";

// clé ville globale commune avec le reste de l'app
const LOCATION_CITY_KEY = "@hf_city";
const LOCATION_COORDS_KEY = "@hf_coords";

// --- Normalisation robuste comme restaurants ---
const normalizeString = (input: any): string => {
  if (input == null) return "";
  const s0 = typeof input === "string" ? input : String(input);

  let s = s0
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  // espaces et "/" deviennent des tirets
  s = s.replace(/[\/\s]+/g, "-");
  // st / saint uniformisé
  s = s.replace(/\bst[.\s-]*/g, "saint-");
  s = s.replace(/\bsaint[.\s-]*/g, "saint-");
  // multi-tirets compactés
  s = s.replace(/-+/g, "-");
  // trim des tirets
  s = s.replace(/^-+|-+$/g, "");

  return s;
};

const normalizeCity = (raw: string | null | undefined): string => {
  if (!raw) return "";
  return normalizeString(raw.toString().trim());
};

type ParsedSearch = {
  villePart: string;
  cpPrefix?: string;
};

const parseSearch = (raw: string): ParsedSearch => {
  const trimmed = raw.trim();
  if (!trimmed) return { villePart: "" };

  const match = trimmed.match(/(.*?)(\d{2})\s*$/);
  if (!match) {
    return {
      villePart: normalizeString(trimmed),
    };
  }

  const villeRaw = match[1].trim();
  const cpPrefix = match[2];

  return {
    villePart: normalizeString(villeRaw),
    cpPrefix,
  };
};

let lastCityCache: string | null = null;
let lastMosquesCache: Mosque[] | null = null;

interface Mosque {
  id: string;
  name: string;
  address: string;
  postcode: string;
  city: string;
  joumoua?: boolean | null;
  women_space?: boolean | null;
  ablutions_femmes?: boolean | null;
  preche_francais?: boolean | null;
}

type MosqueFilter =
  | "all"
  | "joumoua"
  | "women_space"
  | "ablutions_femmes"
  | "preche_francais";

const PAGE_SIZE = 50;

export default function MosqueesListScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { setAdsEnabled } = useAds();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const [mosques, setMosques] = useState<Mosque[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");

  const [currentCity, setCurrentCity] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);

  const [filter, setFilter] = useState<MosqueFilter>("all");

  // Pagination
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setAdsEnabled(false);
  }, [setAdsEnabled]);

  // Chargement des mosquées : limité (affichage initial) ou complet (recherche)
  const fetchMosques = useCallback(
    async (options?: { full?: boolean }) => {
      try {
        const baseCollection = collection(db, "mosquees");

        const q = options?.full
          ? query(baseCollection, orderBy("name"))
          : query(baseCollection, orderBy("name"), limit(1000)); // limité pour afficher vite

        const snap = await getDocs(q);
        const items: Mosque[] = snap.docs
          .map((d) => {
            const data = d.data() as any;
            return {
              id: d.id,
              name: data.name || data.nom || "",
              address: data.address || data.adresse || "",
              postcode:
                data.postcode || data.codepostal || data.codePostal || "",
              city: data.city || data.ville || "",
              joumoua: data.joumoua ?? null,
              women_space: data.women_space ?? null,
              ablutions_femmes: data.ablutions_femmes ?? null,
              preche_francais: data.preche_francais ?? null,
            };
          })
          .filter((m) => m.name.trim().length > 0);

        items.sort((a, b) =>
          a.name.localeCompare(b.name, "fr", { sensitivity: "base" })
        );

        setMosques(items);
        lastMosquesCache = items;
      } catch (e) {
        console.error(t("mosquees.error_loading"), e);
      }
    },
    [t]
  );

  const loadInitial = useCallback(async () => {
    setLoading(true);

    // lire la ville globale si pas déjà en mémoire
    if (!lastCityCache) {
      try {
        const storedCity = await AsyncStorage.getItem(LOCATION_CITY_KEY);
        if (storedCity && storedCity.trim().length > 0) {
          lastCityCache = storedCity;
        }
      } catch (e) {
        console.warn("Erreur lecture ville globale mosquées", e);
      }
    }

    if (lastCityCache && lastCityCache.trim().length > 0) {
      setCurrentCity(lastCityCache);
    }

    if (lastMosquesCache && lastMosquesCache.length > 0) {
      setMosques(lastMosquesCache);
      setLoading(false);
      return;
    }

    await fetchMosques({ full: false });
    setLoading(false);
  }, [fetchMosques]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchMosques({ full: false });
    setRefreshing(false);
    setVisibleCount(PAGE_SIZE);
  }, [fetchMosques]);

  const hasSearch = search.trim().length > 0;

  // Charger full base si recherche textuelle
  useEffect(() => {
    const run = async () => {
      if (!hasSearch) return;
      if (lastMosquesCache && lastMosquesCache.length >= 2500) return;

      try {
        await fetchMosques({ full: true });
      } catch (e) {
        console.error("Erreur fetch full mosquées pour recherche:", e);
      }
    };

    run();
  }, [hasSearch, fetchMosques]);

  // Recherche texte plein texte normalisée (nom / ville / adresse / CP)
  const textFilteredMosques = mosques.filter((m) => {
    const rawSearch = search.trim();
    if (!rawSearch) return true;

    const { villePart, cpPrefix } = parseSearch(rawSearch);

    const nameNorm = normalizeString(m.name);
    const cityNorm = normalizeCity(m.city);
    const addressNorm = normalizeString(m.address);
    const postcode = m.postcode || "";

    const matchesCp = cpPrefix ? postcode.startsWith(cpPrefix) : true;

    if (!villePart) {
      return matchesCp;
    }

    const matchesText =
      nameNorm.includes(villePart) ||
      cityNorm.includes(villePart) ||
      addressNorm.includes(villePart);

    return matchesText && matchesCp;
  });

  const filterAppliedMosques = textFilteredMosques.filter((m) => {
    if (filter === "joumoua") return m.joumoua === true;
    if (filter === "women_space") return m.women_space === true;
    if (filter === "ablutions_femmes") return m.ablutions_femmes === true;
    if (filter === "preche_francais") return m.preche_francais === true;
    return true;
  });

  // Ville courante normalisée
  const hasCurrentCity =
    typeof currentCity === "string" && currentCity.trim().length > 0;
  const currentCityNorm = hasCurrentCity
    ? normalizeCity(currentCity as string)
    : "";

  // --- Filtrage "autour de moi" : même ville ---
  let cityFilteredMosques: Mosque[] = [];

  if (!hasSearch && hasCurrentCity) {
    cityFilteredMosques = filterAppliedMosques.filter((m) => {
      const mCityNorm = normalizeCity(m.city || "");
      if (!mCityNorm || !currentCityNorm) return false;
      return mCityNorm === currentCityNorm;
    });
  } else {
    cityFilteredMosques = filterAppliedMosques;
  }

  // Pagination: 50 premières, puis bouton "Afficher plus"
  const paginatedMosques = cityFilteredMosques.slice(0, visibleCount);
  const hasMore = cityFilteredMosques.length > paginatedMosques.length;

  const renderItem = ({ item }: { item: Mosque }) => {
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push(`/mosquees/${item.id}`)}
      >
        <Text style={styles.nom}>{item.name}</Text>
        <Text style={styles.adresse}>{item.address}</Text>
        <Text style={styles.adresse}>
          {item.postcode} {item.city}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View
      style={[
        styles.container,
        {
          paddingBottom: (insets.bottom || 0) + 8,
        },
      ]}
    >
      <View style={styles.topRow}>
        <TouchableOpacity
          style={styles.returnButton}
          onPress={() => router.back()}
        >
          <Text style={styles.returnText}>{t("mosquees.back")}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.refreshTopBtn}
          onPress={onRefresh}
          disabled={refreshing || loading}
        >
          <Text style={styles.refreshTopText}>
            {t("mosquees.update_button")}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>{t("mosquees.title")}</Text>

      {/* Bouton Activer la localisation */}
      <View style={styles.locationActivatorBlock}>
        <TouchableOpacity
          style={[
            styles.locationActivatorButton,
            locationLoading && styles.locationActivatorButtonDisabled,
          ]}
          onPress={async () => {
            try {
              setLocationLoading(true);
              setLocationError(null);

              const { status } =
                await Location.requestForegroundPermissionsAsync();
              if (status !== "granted") {
                setLocationError(t("mosquees.location_permission_denied"));
                setLocationLoading(false);
                return;
              }

              const loc = await Location.getCurrentPositionAsync({});
              const geocode = await Location.reverseGeocodeAsync({
                latitude: loc.coords.latitude,
                longitude: loc.coords.longitude,
              });

              if (geocode.length > 0) {
                // On privilégie la vraie ville (city), puis subregion en fallback léger.
                const cityName =
                  geocode[0].city || geocode[0].subregion || null;

                if (cityName) {
                  setCurrentCity(cityName);
                  lastCityCache = cityName;
                  await AsyncStorage.setItem(LOCATION_CITY_KEY, cityName);
                } else {
                  setLocationError(t("mosquees.location_city_not_found"));
                }

                await AsyncStorage.setItem(
                  LOCATION_COORDS_KEY,
                  JSON.stringify({
                    lat: loc.coords.latitude,
                    lng: loc.coords.longitude,
                  })
                );
              } else {
                setLocationError(t("mosquees.location_city_not_found"));
              }
            } catch (e) {
              console.error(t("mosquees.location_error_prefix"), e);
              setLocationError(t("mosquees.location_error"));
            } finally {
              setLocationLoading(false);
            }
          }}
          disabled={locationLoading}
        >
          <Text style={styles.locationActivatorButtonText}>
            {locationLoading
              ? "Détection en cours..."
              : "📍 Activer la localisation"}
          </Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder={t("mosquees.search_placeholder")}
        value={search}
        onChangeText={(txt) => {
          setSearch(txt);
          setVisibleCount(PAGE_SIZE);
        }}
      />

      <View style={styles.filtersRow}>
        <FilterChip
          label={t("mosquees.filter_all")}
          active={filter === "all"}
          onPress={() => {
            setFilter("all");
            setVisibleCount(PAGE_SIZE);
          }}
        />
        <FilterChip
          label={t("mosquees.filter_joumoua")}
          active={filter === "joumoua"}
          onPress={() => {
            setFilter("joumoua");
            setVisibleCount(PAGE_SIZE);
          }}
        />
        <FilterChip
          label={t("mosquees.filter_women_space")}
          active={filter === "women_space"}
          onPress={() => {
            setFilter("women_space");
            setVisibleCount(PAGE_SIZE);
          }}
        />
        <FilterChip
          label={t("mosquees.filter_ablutions_femmes")}
          active={filter === "ablutions_femmes"}
          onPress={() => {
            setFilter("ablutions_femmes");
            setVisibleCount(PAGE_SIZE);
          }}
        />
        <FilterChip
          label={t("mosquees.filter_preche_francais")}
          active={filter === "preche_francais"}
          onPress={() => {
            setFilter("preche_francais");
            setVisibleCount(PAGE_SIZE);
          }}
        />
      </View>

      {currentCity && !hasSearch && (
        <Text style={styles.cityInfo}>
          {t("mosquees.mosques_around")} : {currentCity}
        </Text>
      )}
      {locationError && (
        <Text style={styles.locationError}>{locationError}</Text>
      )}
      {locationLoading && (
        <Text style={styles.cityInfo}>{t("mosquees.detecting_city")}</Text>
      )}

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#4CAF50"
          style={{ marginTop: 30 }}
        />
      ) : paginatedMosques.length === 0 ? (
        <Text style={styles.noData}>{t("mosquees.no_mosques_found")}</Text>
      ) : (
        <FlatList
          data={paginatedMosques}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: (insets.bottom || 0) + 120 },
            isTablet && {
              maxWidth: 720,
              alignSelf: "center",
              width: "100%",
            },
          ]}
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      )}

      <View
        style={[
          styles.bottomContainer,
          { bottom: (insets.bottom || 0) + 32 },
        ]}
      >
        {hasMore && (
          <TouchableOpacity
            style={styles.loadMoreButton}
            onPress={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            activeOpacity={0.85}
          >
            <Text style={styles.loadMoreText}>
              Afficher plus de mosquées
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.proposeButton}
          onPress={() => router.push("/mosquees/proposer")}
        >
          <Text style={styles.proposeButtonText}>
            {t("mosquees.propose_mosque")}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function FilterChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
    paddingHorizontal: 16,
    paddingTop: 40,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  returnButton: {
    backgroundColor: "#FFEB3B",
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 20,
  },
  returnText: {
    color: "#000",
    fontWeight: "700",
    fontSize: 14,
  },
  refreshTopBtn: {
    backgroundColor: "#23293b",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 18,
  },
  refreshTopText: {
    color: "#FFD700",
    fontWeight: "bold",
    fontSize: 13,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    color: "#2d3352",
    marginBottom: 12,
  },
  locationActivatorBlock: {
    marginVertical: 8,
    alignItems: "center",
  },
  locationActivatorButton: {
    backgroundColor: "#32A852",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  locationActivatorButtonDisabled: {
    opacity: 0.6,
  },
  locationActivatorButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
  },
  searchInput: {
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#379e66",
    backgroundColor: "#fff",
    fontSize: 14,
  },
  filtersRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 6,
    gap: 8,
    justifyContent: "center",
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#23293b",
    backgroundColor: "white",
  },
  chipActive: {
    backgroundColor: "#23293b",
  },
  chipText: {
    fontSize: 12,
    color: "#23293b",
    fontWeight: "600",
  },
  chipTextActive: {
    color: "#FFD700",
  },
  cityInfo: {
    textAlign: "center",
    fontSize: 13,
    color: "#29404e",
    marginBottom: 6,
  },
  locationError: {
    textAlign: "center",
    fontSize: 13,
    color: "red",
    marginBottom: 6,
  },
  listContent: {
    paddingBottom: 80,
  },
  card: {
    backgroundColor: "#FFF",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    borderColor: "#E0E0E0",
    borderWidth: 1,
  },
  nom: { fontSize: 16, fontWeight: "bold", color: "#3E2723" },
  adresse: { fontSize: 14, color: "#555", marginTop: 2 },
  noData: {
    textAlign: "center",
    color: "#666",
    marginTop: 40,
    fontSize: 16,
  },
  bottomContainer: {
    position: "absolute",
    left: 16,
    right: 16,
    alignItems: "center",
    gap: 8,
  },
  loadMoreButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#23293b",
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  loadMoreText: {
    fontWeight: "600",
    fontSize: 14,
    color: "#23293b",
  },
  proposeButton: {
    backgroundColor: "#379e66",
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 24,
    minWidth: 200,
    alignItems: "center",
  },
  proposeButtonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
  },
});