// app/restaurants/index.tsx
import { db } from "@/firebaseConfig";
import * as Location from "expo-location";
import { useFocusEffect, useRouter } from "expo-router";
import { collection, getDocs, query, limit, orderBy } from "firebase/firestore";
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAds } from "../../context/AdsContext";
import type { HalalConfiance, Restaurant } from "../types/Restaurant";
import {
  getCityCache,
  getFiltersCache,
  getRestaurantsCache,
  setCityCache,
  setFiltersCache,
  setRestaurantsCache,
  type RestaurantTypeKey,
} from "./filtersStore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  FeaturedAdCard,
  RestaurantFeaturedAd,
} from "./featuredAds";

let lastRestaurantIdOpened: string | null = null;

const FEATURED_SEEN_KEY = "@hf_featured_restaurants_seen";
const LOCATION_CITY_KEY = "@hf_city";

const RESTAURANT_TYPES_KEYS = [
  "restaurant",
  "gastro",
  "snack",
  "point_chaud",
] as const;

// Pagination
const PAGE_SIZE = 50;

// ---------- Normalisation robuste ----------
const normalizeString = (input: any): string => {
  if (input == null) return "";
  const s0 = typeof input === "string" ? input : String(input);

  let s = s0
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  // espaces + / → tiret
  s = s.replace(/[\/\s]+/g, "-");

  // variantes de Saint
  s = s.replace(/\bst[.\s-]*/g, "saint-");
  s = s.replace(/\bsaint[.\s-]*/g, "saint-");

  // tirets multiples → un seul
  s = s.replace(/-+/g, "-");

  // trim tirets
  s = s.replace(/^-+|-+$/g, "");

  return s;
};

const normalizeCity = (raw: string | null | undefined): string => {
  if (!raw) return "";
  return normalizeString(raw.toString().trim());
};

type RestaurantWithSearch = Restaurant & {
  ville_normalisee?: string;
};

type ParsedSearch = {
  villePart: string;
  cpPrefix?: string;
};

// découpe recherche texte/CP
const parseSearch = (raw: string): ParsedSearch => {
  const trimmed = raw.trim();
  if (!trimmed) return { villePart: "" };

  // CP seul
  if (/^\d+$/.test(trimmed)) {
    return {
      villePart: "",
      cpPrefix: trimmed,
    };
  }

  // texte + chiffres en fin
  const match = trimmed.match(/^(.*?)(\d{2,})\s*$/);
  if (!match) {
    return {
      villePart: normalizeString(trimmed),
    };
  }

  const villeRaw = match[1].trim();
  const cpPrefix = match[2];

  if (!villeRaw) {
    return {
      villePart: "",
      cpPrefix,
    };
  }

  return {
    villePart: normalizeString(villeRaw),
    cpPrefix,
  };
};

const normalizeTypeKey = (type: unknown): RestaurantTypeKey | undefined => {
  if (typeof type !== "string") return undefined;
  const t = type.toLowerCase().trim();
  if (t.startsWith("rest")) return "restaurant";
  if (t.startsWith("gast")) return "gastro";
  if (t.startsWith("snack")) return "snack";
  if (t.startsWith("point")) return "point_chaud";
  return undefined;
};

const triStateToLabel = (
  rawValue:
    | "oui"
    | "non"
    | "inconnu"
    | "certifie"
    | string
    | null
    | undefined,
  yesLabel: string,
  noLabel: string,
  unknownLabel: string
) => {
  const value = (rawValue || "").toLowerCase().trim();
  if (value === "oui" || value === "certifie") return yesLabel;
  if (value === "non") return noLabel;
  return unknownLabel;
};

const getConfianceLabel = (c?: HalalConfiance, t?: any) => {
  if (!c) return "-";
  if (!t) {
    if (c === "faible") return "Faible";
    if (c === "moyen") return "Moyen";
    return "Forte";
  }
  if (c === "faible") return t("restaurants.confidence_low");
  if (c === "moyen") return t("restaurants.confidence_medium");
  return t("restaurants.confidence_high");
};

const getConfianceColor = (c?: HalalConfiance) => {
  if (!c) return "#555";
  if (c === "faible") return "#ab1a1a";
  if (c === "moyen") return "#f9a825";
  return "#388e3c";
};

export default function RestaurantsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const { setAdsEnabled } = useAds();

  const isTablet = screenWidth >= 768;

  const [isDark, setIsDark] = useState(false);

  const bgColor = isDark ? "#020617" : "#f5f5f5";
  const cardColor = isDark ? "#0b1220" : "#ffffff";
  const borderColor = isDark ? "#ffffff" : "#000000";
  const textColor = isDark ? "#f9fafb" : "#111111";
  const subTextColor = isDark ? "#9ca3af" : "#555555";

  const toggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  const [restaurants, setRestaurants] = useState<RestaurantWithSearch[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const filtersInitial = getFiltersCache();

  const [searchText, setSearchText] = useState<string>(
    filtersInitial.searchText
  );
  const [selectedTypes, setSelectedTypes] =
    useState<RestaurantTypeKey[]>(filtersInitial.selectedTypes);
  const [filterCertifie, setFilterCertifie] = useState<"tous" | "oui" | "non">(
    filtersInitial.filterCertifie
  );
  const [filterAlcool, setFilterAlcool] = useState<"tous" | "oui" | "non">(
    filtersInitial.filterAlcool
  );
  const [filterPorc, setFilterPorc] = useState<"tous" | "oui" | "non">(
    filtersInitial.filterPorc
  );
  const [filterSalle, setFilterSalle] = useState<"tous" | "oui" | "non">(
    filtersInitial.filterSalle
  );

  const [showFilters, setShowFilters] = useState<boolean>(false);

  const [currentCity, setCurrentCity] = useState<string | null>(
    getCityCache()
  );
  const [currentDept, setCurrentDept] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);

  const yesLabel = t("restaurants.yes");
  const noLabel = t("restaurants.no");
  const unknownLabel = t("restaurants.unknown");

  const listRef = useRef<FlatList<RestaurantWithSearch> | null>(null);
  const hasRestoredRef = useRef(false);

  const [featuredAds, setFeaturedAds] = useState<RestaurantFeaturedAd[]>([]);
  const [selectedFeatured, setSelectedFeatured] =
    useState<RestaurantFeaturedAd | null>(null);

  // Pagination state
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setAdsEnabled(true);
  }, [setAdsEnabled]);

  const handleTypeToggle = useCallback((typeKey: RestaurantTypeKey) => {
    setSelectedTypes((prev) => {
      const next = prev.includes(typeKey)
        ? prev.filter((t) => t !== typeKey)
        : [...prev, typeKey];
      setFiltersCache({ selectedTypes: next });
      return next;
    });
  }, []);

  const fetchRestaurants = useCallback(
    async (options?: { full?: boolean }) => {
      try {
        const baseCollection = collection(db, "restaurants");

        const q = options?.full
          ? query(baseCollection, orderBy("nom"))
          : query(baseCollection, orderBy("nom"), limit(1000));

        const snapshot = await getDocs(q);
        const items: RestaurantWithSearch[] = snapshot.docs.map(
          (docSnap) => {
            const data = docSnap.data() as Restaurant;
            const ville = (data.ville || "") as string;
            return {
              ...data,
              id: docSnap.id as any,
              ville_normalisee: normalizeCity(ville),
            };
          }
        );

        setRestaurants(items);
        setRestaurantsCache(items as Restaurant[]);
      } catch (e) {
        console.error("Erreur chargement restaurants:", e);
      }
    },
    []
  );

  const loadInitial = useCallback(async () => {
    setLoading(true);

    if (!getCityCache()) {
      try {
        const globalCity = await AsyncStorage.getItem(LOCATION_CITY_KEY);
        if (globalCity && globalCity.trim().length > 0) {
          setCityCache(globalCity);
          setCurrentCity(globalCity);
        }
      } catch (e) {
        console.warn("Erreur lecture ville globale restaurants", e);
      }
    } else {
      const cachedCity = getCityCache();
      if (cachedCity && cachedCity.trim().length > 0) {
        setCurrentCity(cachedCity);
      }
    }

    const cachedRestaurants = getRestaurantsCache();
    if (cachedRestaurants && cachedRestaurants.length > 0) {
      const withSearch: RestaurantWithSearch[] =
        cachedRestaurants.map((r: any) => ({
          ...r,
          id: r.id as any,
          ville_normalisee: normalizeCity(r.ville || ""),
        }));
      setRestaurants(withSearch);
      setLoading(false);
      return;
    }

    await fetchRestaurants({ full: false });
    setLoading(false);
  }, [fetchRestaurants]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchRestaurants({ full: false });
    setRefreshing(false);
    setVisibleCount(PAGE_SIZE);
  }, [fetchRestaurants]);

  const detectCity = useCallback(async () => {
    const cachedCity = getCityCache();
    if (cachedCity && cachedCity.trim().length > 0) {
      setCurrentCity(cachedCity);
      return;
    }

    setLocationLoading(true);
    setLocationError(null);
    try {
      const { status } =
        await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setLocationError(t("restaurants.location_permission_denied"));
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      const geocode = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });

      if (geocode.length > 0) {
        const g0 = geocode[0];

        const cityName =
          g0.city || g0.subregion || g0.region || null;

        const postalCode = g0.postalCode ?? null;
        let dept: string | null = null;
        if (postalCode && postalCode.length >= 2) {
          dept = postalCode.substring(0, 2);
        }

        setCurrentCity(cityName);
        setCurrentDept(dept);
        setCityCache(cityName);

        if (cityName) {
          try {
            await AsyncStorage.setItem(LOCATION_CITY_KEY, cityName);
          } catch (e) {
            console.warn("Erreur sauvegarde ville globale restos", e);
          }
        }
      } else {
        setLocationError(t("restaurants.location_city_not_found"));
      }
    } catch (e) {
      console.error("Erreur localisation:", e);
      setLocationError(t("restaurants.location_error"));
    } finally {
      setLocationLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  useEffect(() => {
    setFiltersCache({
      searchText,
      filterCertifie,
      filterAlcool,
      filterPorc,
      filterSalle,
    });
  }, [searchText, filterCertifie, filterAlcool, filterPorc, filterSalle]);

  useEffect(() => {
    const loadFeaturedAdsForArea = async () => {
      if (!currentCity || !currentCity.trim()) {
        setFeaturedAds([]);
        setSelectedFeatured(null);
        return;
      }

      const cityCode = normalizeCity(currentCity);
      if (!cityCode) {
        setFeaturedAds([]);
        setSelectedFeatured(null);
        return;
      }

      try {
        const snap = await getDocs(
          collection(db, "restaurantFeaturedAds")
        );
        const now = Date.now();
        const all: RestaurantFeaturedAd[] = [];

        snap.forEach((docSnap) => {
          const data = docSnap.data() as any;
          if (data.active === false) return;

          const cities: string[] = Array.isArray(data.cities)
            ? data.cities
            : [];
          const departments: string[] = Array.isArray(data.departments)
            ? data.departments
            : [];

          const matchesCity = cities.includes(cityCode);
          const matches = matchesCity;

          if (!matches) return;

          const startAtMs =
            data.startAt?.toMillis && data.startAt.toMillis();
          const endAtMs =
            data.endAt?.toMillis && data.endAt.toMillis();
          if (startAtMs && startAtMs > now) return;
          if (endAtMs && endAtMs < now) return;

          all.push({
            id: docSnap.id,
            active: true,
            priority:
              typeof data.priority === "number" ? data.priority : 1,
            title: data.title ?? "",
            slogan: data.slogan ?? "",
            address: data.address ?? "",
            postalCode: data.postalCode ?? "",
            city: data.city ?? "",
            phone: data.phone ?? "",
            website: data.website ?? "",
            restaurantId: data.restaurantId ?? null,
            mediaType: data.mediaType ?? "none",
            mediaUrl: data.mediaUrl ?? null,
            cities,
            departments,
          });
        });

        setFeaturedAds(all);

        if (all.length === 0) {
          setSelectedFeatured(null);
          return;
        }

        const chooseFeaturedForUser = async (
          allAds: RestaurantFeaturedAd[]
        ) => {
          if (!allAds || allAds.length === 0) {
            setSelectedFeatured(null);
            return;
          }

          try {
            const raw = await AsyncStorage.getItem(FEATURED_SEEN_KEY);
            const seenIds: string[] = raw ? JSON.parse(raw) : [];

            const sorted = [...allAds].sort((a, b) => {
              if (a.priority !== b.priority) {
                return a.priority - b.priority;
              }
              return 0;
            });

            let candidate = sorted.find(
              (ad) => !seenIds.includes(ad.id)
            );

            let newSeen = [...seenIds];
            if (!candidate) {
              candidate = sorted[0];
              newSeen = [];
            }

            setSelectedFeatured(candidate);

            if (candidate) {
              const updatedSeen = [...newSeen, candidate.id];
              await AsyncStorage.setItem(
                FEATURED_SEEN_KEY,
                JSON.stringify(updatedSeen)
              );
            }
          } catch (e) {
            console.error("Erreur rotation pubs restaurants:", e);
            setSelectedFeatured(allAds[0]);
          }
        };

        await chooseFeaturedForUser(all);
      } catch (e) {
        console.error("Erreur chargement pubs restaurants:", e);
        setFeaturedAds([]);
        setSelectedFeatured(null);
      }
    };

    loadFeaturedAdsForArea();
  }, [currentCity]);

  // --------- ZONE 2 : filtre restaurants ----------
  const filteredRestaurants = restaurants.filter((r) => {
    const rawSearch = searchText.trim();
    const hasSearch = rawSearch.length > 0;

    const pays = (r.pays || "").toLowerCase();
    if (!hasSearch && pays && pays !== "france") {
      return false;
    }

    if (hasSearch) {
      const { villePart, cpPrefix } = parseSearch(rawSearch);

      const nomNorm = normalizeString(r.nom || "");
      const villeNorm =
        r.ville_normalisee || normalizeCity(r.ville || "");
      const adresseNorm = normalizeString(r.adresse || "");
      const cp = (r.code_postal as string) || "";

      const matchesCp = cpPrefix ? cp.startsWith(cpPrefix) : true;

      if (!villePart && !cpPrefix) {
        const fullText = normalizeString(rawSearch);
        const matchesText =
          nomNorm.includes(fullText) ||
          villeNorm.includes(fullText) ||
          adresseNorm.includes(fullText);
        if (!matchesText) return false;
      } else if (!villePart && cpPrefix) {
        if (!matchesCp) return false;
      } else if (villePart && !cpPrefix) {
        const matchesText =
          nomNorm.includes(villePart) ||
          villeNorm.includes(villePart) ||
          adresseNorm.includes(villePart);
        if (!matchesText) return false;
      } else {
        const matchesText =
          nomNorm.includes(villePart) ||
          villeNorm.includes(villePart) ||
          adresseNorm.includes(villePart);

        if (!(matchesText && matchesCp)) return false;
      }
    }

    const typeKey = normalizeTypeKey(r.type);
    const matchesType =
      selectedTypes.length === 0 ||
      (typeKey !== undefined && selectedTypes.includes(typeKey));

    const matchesCertifie =
      filterCertifie === "tous"
        ? true
        : filterCertifie === "oui"
        ? r.halal_status === "certifie" || r.halal_status === "oui"
        : r.halal_status !== "certifie" && r.halal_status !== "oui";

    const matchesAlcool =
      filterAlcool === "tous"
        ? true
        : filterAlcool === "oui"
        ? r.alcool_status === "oui"
        : r.alcool_status !== "oui";

    const matchesPorc =
      filterPorc === "tous"
        ? true
        : filterPorc === "oui"
        ? r.porc_status === "oui"
        : r.porc_status !== "oui";

    const matchesSalle =
      filterSalle === "tous"
        ? true
        : filterSalle === "oui"
        ? r.salle_priere === "oui"
        : r.salle_priere !== "oui";

    return (
      matchesType &&
      matchesCertifie &&
      matchesAlcool &&
      matchesPorc &&
      matchesSalle
    );
  });
  // --------- FIN ZONE 2 ----------

  const hasSearch = searchText.trim().length > 0;

  // Chargement full quand recherche texte
  useEffect(() => {
    const run = async () => {
      if (!hasSearch) return;
      if (restaurants.length >= 2500) return;
      try {
        await fetchRestaurants({ full: true });
      } catch (e) {
        console.error("Erreur fetch full pour recherche:", e);
      }
    };
    run();
  }, [hasSearch, fetchRestaurants, restaurants.length]);

  // Filtrage "autour de moi" : même ville OU même département (si localisation connue)
  const hasCurrentCity =
    typeof currentCity === "string" && currentCity.trim().length > 0;
  const hasCurrentDept =
    typeof currentDept === "string" && currentDept.trim().length > 0;

  const cityFilteredRestaurants =
    !hasSearch && (hasCurrentCity || hasCurrentDept)
      ? filteredRestaurants.filter((r) => {
          const restoCityNorm = normalizeCity(r.ville || "");
          const currentCityNorm = hasCurrentCity
            ? normalizeCity(currentCity as string)
            : "";

          const cp = ((r.code_postal as string) || "").toString().trim();
          const restoDept =
            cp && cp.length >= 2 ? cp.substring(0, 2) : null;

          const sameCity =
            restoCityNorm &&
            currentCityNorm &&
            restoCityNorm === currentCityNorm;

          const sameDept =
            hasCurrentDept &&
            currentDept &&
            restoDept &&
            restoDept === currentDept;

          // Autour de moi = même ville OU même département
          return sameCity || sameDept;
        })
      : filteredRestaurants;

  // Pagination sur les restos filtrés (et autour de moi si applicable)
  const paginatedRestaurants = cityFilteredRestaurants.slice(
    0,
    visibleCount
  );
  const hasMore =
    cityFilteredRestaurants.length > paginatedRestaurants.length;

  // Restauration du scroll quand on revient d'une fiche resto
  useFocusEffect(
    useCallback(() => {
      if (
        !listRef.current ||
        !lastRestaurantIdOpened ||
        hasRestoredRef.current
      ) {
        return;
      }

      const index = paginatedRestaurants.findIndex(
        (r: any) => String(r.id) === lastRestaurantIdOpened
      );
      if (index < 0 || index >= paginatedRestaurants.length) return;

      setTimeout(() => {
        if (!listRef.current) return;
        try {
          listRef.current.scrollToIndex({ index, animated: false });
          hasRestoredRef.current = true;
        } catch {}
      }, 50);
    }, [paginatedRestaurants])
  );

  const renderItem = ({
    item,
  }: {
    item: RestaurantWithSearch;
    index: number;
  }) => {
    const typeKey = normalizeTypeKey(item.type);
    const typeLabel =
      typeKey !== undefined
        ? t(`restaurants.types.${typeKey}`)
        : item.type || "-";

    const effectiveHalalStatus =
      item.halal_status && item.halal_status !== "inconnu"
        ? item.halal_status
        : item.source === "proposition_admin"
        ? "oui"
        : item.diet_halal === "oui" || item.halal === true
        ? "oui"
        : item.halal_status || "inconnu";

    const halalLabel = triStateToLabel(
      effectiveHalalStatus,
      yesLabel,
      noLabel,
      unknownLabel
    );
    const alcoolLabel = triStateToLabel(
      item.alcool_status,
      yesLabel,
      noLabel,
      unknownLabel
    );
    const porcLabel = triStateToLabel(
      item.porc_status,
      yesLabel,
      noLabel,
      unknownLabel
    );
    const terrasseLabel = triStateToLabel(
      item.salle_priere,
      t("restaurants.terrace_yes"),
      t("restaurants.terrace_no"),
      t("restaurants.terrace_unknown_short")
    );

    const confianceLabel = getConfianceLabel(item.halal_confiance, t);
    const confianceColor = getConfianceColor(item.halal_confiance);

    const handlePress = () => {
      const rawId = (item as any)?.id;
      if (!rawId) {
        console.warn("Restaurant sans id, impossible d'ouvrir la fiche");
        return;
      }
      const id: string = String(rawId);

      lastRestaurantIdOpened = id;
      hasRestoredRef.current = false;
      router.push(`/restaurants/${id}`);
    };

    const certifieLabel = triStateToLabel(
      item.halal_status,
      yesLabel,
      noLabel,
      unknownLabel
    );

    const organismRaw =
      (item as any).organisme ??
      (item as any).certificateur ??
      item.halal_certificateur ??
      item.halal_certifie_par ??
      "";
    const organismShort =
      typeof organismRaw === "string"
        ? organismRaw.substring(0, 8)
        : "";

    const valueColor = subTextColor;
    const valueFontWeight: "400" | "700" = "700";

    return (
      <TouchableOpacity
        style={[
          styles.card,
          {
            backgroundColor: cardColor,
            borderColor: borderColor,
          },
        ]}
        activeOpacity={0.9}
        onPress={handlePress}
      >
        <View style={styles.topInfoRow}>
          <Text
            style={[styles.nom, { color: textColor }]}
            numberOfLines={2}
          >
            {item.nom}
          </Text>
          <View style={styles.rightColumnTop}>
            <Text
              style={[styles.rightLine, { color: subTextColor }]}
              numberOfLines={1}
            >
              <Text style={styles.rightLabel}>Halal</Text>
              <Text style={styles.rightColon}> : </Text>
              <Text
                style={[
                  styles.rightValue,
                  { color: valueColor, fontWeight: valueFontWeight },
                ]}
              >
                {halalLabel}
              </Text>
            </Text>
            <Text
              style={[styles.rightLine, { color: subTextColor }]}
              numberOfLines={1}
            >
              <Text style={styles.rightLabel}>Porc</Text>
              <Text style={styles.rightColon}> : </Text>
              <Text
                style={[
                  styles.rightValue,
                  { color: valueColor, fontWeight: valueFontWeight },
                ]}
              >
                {porcLabel}
              </Text>
            </Text>
          </View>
        </View>

        <View style={styles.addressRow}>
          <Text
            style={[styles.adresse, { color: subTextColor }]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {item.adresse}
          </Text>
        </View>

        <Text style={[styles.cpVille, { color: subTextColor }]}>
          {item.code_postal ? `${item.code_postal} ` : ""}
          {item.ville}
        </Text>

        <View style={styles.typeCertBlock}>
          <View style={styles.typeCertRow}>
            <View style={styles.leftCol}>
              <Text
                style={[styles.infoLabel, { color: subTextColor }]}
                numberOfLines={1}
              >
                {t("restaurants.label_type")}
              </Text>
              <Text
                style={[
                  styles.infoValue,
                  { color: valueColor, fontWeight: valueFontWeight },
                ]}
              >
                {typeLabel}
              </Text>
            </View>

            <View style={styles.rightCol}>
              <Text
                style={[styles.infoLabel, { color: subTextColor }]}
                numberOfLines={1}
              >
                Certifié
              </Text>
              <Text
                style={[
                  styles.infoValue,
                  { color: valueColor, fontWeight: valueFontWeight },
                ]}
              >
                {certifieLabel}
              </Text>
            </View>
          </View>

          <View style={styles.typeCertRow}>
            <View style={styles.leftCol}>
              <Text
                style={[styles.infoLabel, { color: subTextColor }]}
                numberOfLines={1}
              >
                {t("restaurants.label_confidence")}
              </Text>
              <Text
                style={[
                  styles.infoValue,
                  {
                    color: isDark ? confianceColor : valueColor,
                    fontWeight: valueFontWeight,
                  },
                ]}
              >
                {confianceLabel}
              </Text>
            </View>

            <View style={styles.rightCol}>
              <Text
                style={[styles.infoLabel, { color: subTextColor }]}
                numberOfLines={1}
              >
                Organisme
              </Text>
              <Text
                style={[
                  styles.infoValue,
                  { color: valueColor, fontWeight: valueFontWeight },
                ]}
              >
                {organismShort || "-"}
              </Text>
            </View>
          </View>

          <View style={styles.typeCertRow}>
            <View style={styles.leftCol}>
              <Text
                style={[styles.infoLabel, { color: subTextColor }]}
                numberOfLines={1}
              >
                {t("restaurants.terrace_filter_label")}
              </Text>
              <Text
                style={[
                  styles.infoValue,
                  { color: valueColor, fontWeight: valueFontWeight },
                ]}
              >
                {terrasseLabel}
              </Text>
            </View>

            <View style={styles.rightCol}>
              <Text
                style={[styles.infoLabel, { color: subTextColor }]}
                numberOfLines={1}
              >
                {t("restaurants.label_alcohol")}
              </Text>
              <Text
                style={[
                  styles.infoValue,
                  { color: valueColor, fontWeight: valueFontWeight },
                ]}
              >
                {alcoolLabel}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const activeFiltersCount =
    (selectedTypes.length > 0 ? 1 : 0) +
    (filterCertifie !== "tous" ? 1 : 0) +
    (filterAlcool !== "tous" ? 1 : 0) +
    (filterPorc !== "tous" ? 1 : 0) +
    (filterSalle !== "tous" ? 1 : 0);

  const renderHeaderInsideList = () => {
    return (
      <View>
        {selectedFeatured && (
          <FeaturedAdCard
            ad={selectedFeatured}
            onPressDetails={() => {
              if (selectedFeatured.restaurantId) {
                lastRestaurantIdOpened = selectedFeatured.restaurantId;
                hasRestoredRef.current = false;
                router.push(
                  `/restaurants/${selectedFeatured.restaurantId}`
                );
              }
            }}
          />
        )}

        <View style={styles.locationActivatorBlock}>
          <TouchableOpacity
            style={[
              styles.locationActivatorButton,
              locationLoading && styles.locationActivatorButtonDisabled,
            ]}
            onPress={async () => {
              setLocationLoading(true);
              setLocationError(null);
              try {
                const { status } =
                  await Location.requestForegroundPermissionsAsync();
                if (status !== "granted") {
                  setLocationError(
                    t("restaurants.location_permission_denied")
                  );
                  setLocationLoading(false);
                  return;
                }

                const loc = await Location.getCurrentPositionAsync({});
                const geocode = await Location.reverseGeocodeAsync({
                  latitude: loc.coords.latitude,
                  longitude: loc.coords.longitude,
                });

                if (geocode.length > 0) {
                  const g0 = geocode[0];

                  const cityName =
                    g0.city || g0.subregion || g0.region || null;

                  const postalCode = g0.postalCode ?? null;
                  let dept: string | null = null;
                  if (postalCode && postalCode.length >= 2) {
                    dept = postalCode.substring(0, 2);
                  }

                  if (cityName) {
                    setCurrentCity(cityName);
                    setCurrentDept(dept);
                    setCityCache(cityName);
                    try {
                      await AsyncStorage.setItem(
                        LOCATION_CITY_KEY,
                        cityName
                      );
                    } catch (e) {
                      console.warn(
                        "Erreur sauvegarde ville globale restos",
                        e
                      );
                    }
                  } else {
                    setLocationError(
                      t("restaurants.location_city_not_found")
                    );
                  }
                } else {
                  setLocationError(
                    t("restaurants.location_city_not_found")
                  );
                }
              } catch (e) {
                console.error("Erreur localisation:", e);
                setLocationError(t("restaurants.location_error"));
              } finally {
                setLocationLoading(false);
              }
            }}
            disabled={locationLoading}
          >
            <Text style={styles.locationActivatorButtonText}>
              {locationLoading
                ? t("restaurants.detecting_city")
                : "📍 Activer / modifier la localisation"}
            </Text>
          </TouchableOpacity>
        </View>

        {currentCity && !hasSearch && (
          <Text style={[styles.cityInfo, { color: textColor }]}>
            {t("restaurants.restaurants_around")} {currentCity}
          </Text>
        )}

        {locationError && (
          <Text style={styles.locationError}>{locationError}</Text>
        )}

        {locationLoading && (
          <Text style={[styles.cityInfo, { color: textColor }]}>
            {t("restaurants.detecting_city")}
          </Text>
        )}

        <View style={styles.filtersToggleRow}>
          <TouchableOpacity
            style={[
              styles.filtersToggleButton,
              { backgroundColor: cardColor, borderColor: borderColor },
            ]}
            onPress={() => setShowFilters((prev) => !prev)}
          >
            <View style={styles.filtersToggleLeft}>
              <Text
                style={[
                  styles.filtersToggleText,
                  { color: textColor },
                ]}
              >
                {t("restaurants.filters_label")}
              </Text>
              <Text
                style={[
                  styles.filtersToggleTextSecondary,
                  { color: subTextColor },
                ]}
              >
                {activeFiltersCount > 0
                  ? t("restaurants.filters_active", {
                      count: activeFiltersCount,
                    })
                  : t("restaurants.filters_none")}
              </Text>
            </View>
            <Text
              style={[
                styles.filtersToggleText,
                { color: textColor },
              ]}
            >
              {showFilters ? "▲" : "▼"}
            </Text>
          </TouchableOpacity>
        </View>

        {showFilters && (
          <View
            style={[
              styles.filtersPanel,
              { backgroundColor: bgColor, borderColor: borderColor },
            ]}
          >
            <Text
              style={[
                styles.filterSectionTitle,
                { color: textColor },
              ]}
            >
              {t("restaurants.types_title")}
            </Text>
            <View style={styles.filterChipsRow}>
              {RESTAURANT_TYPES_KEYS.map((key) => {
                const selected = selectedTypes.includes(key);
                return (
                  <TouchableOpacity
                    key={key}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: selected ? "#fbbf24" : cardColor,
                        borderColor: borderColor,
                      },
                    ]}
                    onPress={() => handleTypeToggle(key)}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        {
                          color: selected ? "#111827" : textColor,
                        },
                      ]}
                    >
                      {t(`restaurants.types.${key}`)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text
              style={[
                styles.filterSectionTitle,
                { color: textColor },
              ]}
            >
              Certifié
            </Text>
            <View style={styles.filterChipsRow}>
              {(["tous", "oui", "non"] as const).map((val) => {
                const selected = filterCertifie === val;
                return (
                  <TouchableOpacity
                    key={val}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: selected ? "#fbbf24" : cardColor,
                        borderColor: borderColor,
                      },
                    ]}
                    onPress={() => setFilterCertifie(val)}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        {
                          color: selected ? "#111827" : textColor,
                        },
                      ]}
                    >
                      {val === "tous"
                        ? "Tout"
                        : val === "oui"
                        ? yesLabel
                        : noLabel}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text
              style={[
                styles.filterSectionTitle,
                { color: textColor },
              ]}
            >
              {t("restaurants.label_alcohol")}
            </Text>
            <View style={styles.filterChipsRow}>
              {(["tous", "oui", "non"] as const).map((val) => {
                const selected = filterAlcool === val;
                return (
                  <TouchableOpacity
                    key={val}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: selected ? "#fbbf24" : cardColor,
                        borderColor: borderColor,
                      },
                    ]}
                    onPress={() => setFilterAlcool(val)}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        {
                          color: selected ? "#111827" : textColor,
                        },
                      ]}
                    >
                      {val === "tous"
                        ? "Tout"
                        : val === "oui"
                        ? yesLabel
                        : noLabel}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text
              style={[
                styles.filterSectionTitle,
                { color: textColor },
              ]}
            >
              Porc
            </Text>
            <View style={styles.filterChipsRow}>
              {(["tous", "oui", "non"] as const).map((val) => {
                const selected = filterPorc === val;
                return (
                  <TouchableOpacity
                    key={val}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: selected ? "#fbbf24" : cardColor,
                        borderColor: borderColor,
                      },
                    ]}
                    onPress={() => setFilterPorc(val)}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        {
                          color: selected ? "#111827" : textColor,
                        },
                      ]}
                    >
                      {val === "tous"
                        ? "Tout"
                        : val === "oui"
                        ? yesLabel
                        : noLabel}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text
              style={[
                styles.filterSectionTitle,
                { color: textColor },
              ]}
            >
              {t("restaurants.terrace_filter_label")}
            </Text>
            <View style={styles.filterChipsRow}>
              {(["tous", "oui", "non"] as const).map((val) => {
                const selected = filterSalle === val;
                return (
                  <TouchableOpacity
                    key={val}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: selected ? "#fbbf24" : cardColor,
                        borderColor: borderColor,
                      },
                    ]}
                    onPress={() => setFilterSalle(val)}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        {
                          color: selected ? "#111827" : textColor,
                        },
                      ]}
                    >
                      {val === "tous"
                        ? "Tout"
                        : val === "oui"
                        ? yesLabel
                        : noLabel}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
      </View>
    );
  };

  return (
    <View
      style={[
        styles.page,
        { backgroundColor: bgColor },
        isTablet && { alignItems: "center" },
      ]}
    >
      <View
        style={[
          styles.innerContainer,
          {
            paddingTop: (insets.top || 0) + 8,
            backgroundColor: bgColor,
          },
          isTablet && { maxWidth: 720, width: "100%" },
        ]}
      >
        <View style={styles.topRow}>
          <TouchableOpacity
            style={[
              styles.returnButton,
              { backgroundColor: cardColor, borderColor: borderColor },
            ]}
            onPress={() => router.replace("/accueil")}
          >
            <Text
              style={[styles.returnButtonText, { color: textColor }]}
            >
              {t("restaurants.back")}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.refreshTopBtn}
            onPress={onRefresh}
            disabled={refreshing || loading}
          >
            <Text style={styles.refreshTopText}>
              {t("restaurants.update_button")}
            </Text>
          </TouchableOpacity>

          <View style={styles.themeToggleRow}>
            <TouchableOpacity onPress={toggleTheme}>
              <Text
                style={[
                  styles.themeToggleText,
                  { color: textColor },
                ]}
              >
                {isDark ? "Mode clair" : "Mode sombre"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.searchRow}>
          <Text style={[styles.searchLabel, { color: subTextColor }]}>
            {t("restaurants.search_label")}
          </Text>
          <TextInput
            style={[
              styles.searchInput,
              {
                backgroundColor: isDark ? "#020617" : "#ffffff",
                borderColor: borderColor,
                color: textColor,
              },
            ]}
            placeholder="Ville et/ou Nom et/ou Code postal"
            placeholderTextColor={isDark ? "#6b7280" : "#9ca3af"}
            value={searchText}
            onChangeText={(txt) => {
              setSearchText(txt);
              lastRestaurantIdOpened = null;
              hasRestoredRef.current = false;
              setVisibleCount(PAGE_SIZE);
            }}
          />
        </View>

        {loading ? (
          <ActivityIndicator
            color="#FFD700"
            size="large"
            style={{ marginTop: 40 }}
          />
        ) : (
          <FlatList
            ref={listRef}
            data={paginatedRestaurants}
            keyExtractor={(item: any) => String(item.id)}
            renderItem={renderItem}
            ListHeaderComponent={renderHeaderInsideList}
            contentContainerStyle={{ paddingBottom: 140 }}
            onEndReachedThreshold={0.2}
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        )}

        <View
          style={[
            styles.bottomButtonsContainer,
            { paddingBottom: Math.max(insets.bottom, 8) },
          ]}
        >
          {!hasSearch && hasMore && (
            <TouchableOpacity
              style={[
                styles.loadMoreButton,
                { borderColor, backgroundColor: cardColor },
              ]}
              onPress={() =>
                setVisibleCount((prev) => prev + PAGE_SIZE)
              }
              activeOpacity={0.85}
            >
              <Text
                style={[
                  styles.loadMoreText,
                  { color: textColor },
                ]}
              >
                Afficher plus de restaurants
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.proposeButton}
            activeOpacity={0.85}
            onPress={() => router.push("/restaurants/proposer")}
          >
            <Text style={styles.proposeButtonText}>
              {t("restaurants.propose_title", "Proposer un restaurant")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  innerContainer: {
    flex: 1,
    paddingHorizontal: 12,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
    alignItems: "center",
  },
  returnButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  returnButtonText: {
    fontWeight: "600",
    fontSize: 14,
  },
  refreshTopBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: "#FFD700",
  },
  refreshTopText: {
    fontWeight: "700",
    fontSize: 14,
    color: "#111827",
  },
  themeToggleRow: {
    alignItems: "flex-end",
  },
  themeToggleText: {
    fontSize: 12,
    fontWeight: "600",
  },
  searchRow: {
    marginBottom: 8,
  },
  searchLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  searchInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
  },
  cityInfo: {
    fontSize: 13,
    marginBottom: 4,
  },
  locationError: {
    color: "#b91c1c",
    fontSize: 12,
    marginBottom: 4,
  },
  filtersToggleRow: {
    marginTop: 8,
    marginBottom: 8,
  },
  filtersToggleButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  filtersToggleLeft: {
    flexDirection: "column",
  },
  filtersToggleText: {
    fontSize: 13,
    fontWeight: "600",
  },
  filtersToggleTextSecondary: {
    fontSize: 11,
  },
  filtersPanel: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
  },
  filterSectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    marginTop: 4,
    marginBottom: 2,
  },
  filterChipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 6,
  },
  filterChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    marginRight: 6,
    marginBottom: 4,
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: "600",
  },
  card: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 10,
    marginBottom: 10,
  },
  topInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  nom: {
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
    marginRight: 8,
  },
  rightColumnTop: {
    width: 120,
  },
  rightLine: {
    fontSize: 12,
  },
  rightLabel: {
    fontWeight: "600",
  },
  rightColon: {},
  rightValue: {},
  addressRow: {
    marginBottom: 2,
  },
  adresse: {
    fontSize: 12,
  },
  cpVille: {
    fontSize: 12,
    marginBottom: 6,
  },
  typeCertBlock: {
    marginTop: 4,
  },
  typeCertRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  leftCol: {
    flex: 1,
    paddingRight: 4,
  },
  rightCol: {
    flex: 1,
    paddingLeft: 4,
  },
  infoLabel: {
    fontSize: 11,
  },
  infoValue: {
    fontSize: 11,
  },
  locationActivatorBlock: {
    marginBottom: 8,
    marginTop: 4,
  },
  locationActivatorButton: {
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#2563eb",
  },
  locationActivatorButtonDisabled: {
    opacity: 0.6,
  },
  locationActivatorButtonText: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 13,
    textAlign: "center",
  },
  bottomButtonsContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    backgroundColor: "transparent",
    gap: 8,
  },
  loadMoreButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadMoreText: {
    fontWeight: "600",
    fontSize: 14,
  },
  proposeButton: {
    backgroundColor: "#379e66",
    borderRadius: 24,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },
  proposeButtonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
  },
});