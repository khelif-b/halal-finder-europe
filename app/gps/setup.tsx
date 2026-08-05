import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  TextInput,
  Keyboard,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import * as Location from "expo-location";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/firebaseConfig";

type TransportMode = "car" | "bike" | "walk";
type DestinationType = "mosque" | "restaurant" | "address";

type OptionItem = {
  id: string;
  name: string;
  type: DestinationType;
  latitude?: number;
  longitude?: number;
};

const DEST_CACHE_KEY = "@hf_destination_cache_v1";

export default function GpsSetupScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const bottomPad = Platform.OS === "ios" ? Math.max(insets.bottom, 12) + 10 : 16;

  const [mode, setMode] = useState<TransportMode>("car");
  const [avoidTolls, setAvoidTolls] = useState(false);
  const [avoidHighways, setAvoidHighways] = useState(false);
  const [preferFastest, setPreferFastest] = useState(true);
  const [destinationName, setDestinationName] = useState("");
  const [destinationLat, setDestinationLat] = useState("");
  const [destinationLng, setDestinationLng] = useState("");
  const [destinationType, setDestinationType] = useState<DestinationType>("address");
  const [isValidating, setIsValidating] = useState(false);
  const [validationMessage, setValidationMessage] = useState("");
  const [destinationStatus, setDestinationStatus] = useState<"idle" | "valid" | "invalid">("idle");
  const [firebaseOptions, setFirebaseOptions] = useState<OptionItem[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const cached = await AsyncStorage.getItem(DEST_CACHE_KEY);
        if (cached) setFirebaseOptions(JSON.parse(cached));
      } catch {}
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [mSnap, rSnap] = await Promise.all([
          getDocs(collection(db, "mosquees")),
          getDocs(collection(db, "restaurants")),
        ]);

        const mosques = mSnap.docs
          .map((d) => {
            const x: any = d.data();
            return {
              id: `mosque-${d.id}`,
              name: x.name || x.nom || "Mosquée",
              type: "mosque",
              latitude: typeof x.latitude === "number" ? x.latitude : undefined,
              longitude: typeof x.longitude === "number" ? x.longitude : undefined,
            } as OptionItem;
          })
          .filter(
            (x): x is OptionItem =>
              typeof x.latitude === "number" && typeof x.longitude === "number"
          );

        const restos = rSnap.docs
          .map((d) => {
            const x: any = d.data();
            return {
              id: `restaurant-${d.id}`,
              name: x.name || x.nom || "Restaurant halal",
              type: "restaurant",
              latitude: typeof x.latitude === "number" ? x.latitude : undefined,
              longitude: typeof x.longitude === "number" ? x.longitude : undefined,
            } as OptionItem;
          })
          .filter(
            (x): x is OptionItem =>
              typeof x.latitude === "number" && typeof x.longitude === "number"
          );

        const merged = [...mosques, ...restos];
        setFirebaseOptions(merged);
        await AsyncStorage.setItem(DEST_CACHE_KEY, JSON.stringify(merged));
      } catch (e) {
        console.log(e);
      }
    })();
  }, []);

  const suggestions = useMemo(() => {
    const q = destinationName.trim().toLowerCase();
    if (!q) return [];
    return firebaseOptions.filter((o) => o.name.toLowerCase().includes(q)).slice(0, 8);
  }, [destinationName, firebaseOptions]);

  const canContinue = useMemo(() => {
    return destinationName.trim().length > 0 && destinationStatus !== "invalid";
  }, [destinationName, destinationStatus]);

  const selectSuggestion = (item: OptionItem) => {
    setDestinationName(item.name);
    setDestinationType(item.type);
    if (typeof item.latitude === "number") setDestinationLat(String(item.latitude));
    if (typeof item.longitude === "number") setDestinationLng(String(item.longitude));
    setDestinationStatus("valid");
    setValidationMessage("Destination trouvée dans la base.");
    setShowSuggestions(false);
    Keyboard.dismiss();
  };

  const validateAddress = async () => {
    const name = destinationName.trim();
    if (!name) {
      setDestinationStatus("invalid");
      setValidationMessage("Saisis une destination.");
      return false;
    }

    const exact = firebaseOptions.find((o) => o.name.toLowerCase() === name.toLowerCase());
    if (exact) {
      selectSuggestion(exact);
      return true;
    }

    try {
      setIsValidating(true);
      const geo = await Location.geocodeAsync(name);
      if (geo?.length) {
        setDestinationLat(String(geo[0].latitude));
        setDestinationLng(String(geo[0].longitude));
        setDestinationType("address");
        setDestinationStatus("valid");
        setValidationMessage("Adresse validée.");
        return true;
      }

      setDestinationStatus("invalid");
      setValidationMessage("Adresse introuvable. Choisis une suggestion ou précise l’adresse.");
      return false;
    } catch {
      setDestinationStatus("invalid");
      setValidationMessage("Impossible de vérifier l’adresse pour le moment.");
      return false;
    } finally {
      setIsValidating(false);
    }
  };

  const goToMap = async () => {
    const ok = await validateAddress();
    if (!ok) return;

    router.push({
      pathname: "/gps/map",
      params: {
        mode,
        avoidTolls: String(avoidTolls),
        avoidHighways: String(avoidHighways),
        preferFastest: String(preferFastest),
        destinationName: destinationName.trim(),
        destinationType,
        destinationLat,
        destinationLng,
      },
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <View style={styles.root}>
        <View style={[styles.header, { paddingTop: Platform.OS === "ios" ? 8 : 12 }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.8}>
            <Text style={styles.backText}>◀ Retour</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Paramètres GPS</Text>
          <Text style={styles.subtitle}>Choisis la destination puis valide avant d’ouvrir la carte.</Text>
        </View>

        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottomPad + 110 }]} showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Mode de transport</Text>
            <View style={styles.chipsRow}>
              {(["car", "bike", "walk"] as TransportMode[]).map((m) => (
                <TouchableOpacity
                  key={m}
                  onPress={() => setMode(m)}
                  style={[styles.chip, mode === m && styles.chipActive]}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.chipText, mode === m && styles.chipTextActive]}>
                    {m === "car" ? "🚗 Voiture" : m === "bike" ? "🚲 Vélo" : "🚶‍♂️ À pied"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Options de trajet</Text>

            <View style={styles.toggleRow}>
              <Text style={styles.toggleLabel}>Éviter péages</Text>
              <TouchableOpacity
                onPress={() => setAvoidTolls((v) => !v)}
                style={[styles.toggle, avoidTolls && styles.toggleActive]}
              >
                <Text style={styles.toggleText}>{avoidTolls ? "Oui" : "Non"}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.toggleRow}>
              <Text style={styles.toggleLabel}>Éviter autoroutes</Text>
              <TouchableOpacity
                onPress={() => setAvoidHighways((v) => !v)}
                style={[styles.toggle, avoidHighways && styles.toggleActive]}
              >
                <Text style={styles.toggleText}>{avoidHighways ? "Oui" : "Non"}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.toggleRow}>
              <Text style={styles.toggleLabel}>Au plus rapide</Text>
              <TouchableOpacity
                onPress={() => setPreferFastest((v) => !v)}
                style={[styles.toggle, preferFastest && styles.toggleActive]}
              >
                <Text style={styles.toggleText}>{preferFastest ? "Oui" : "Non"}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Destination</Text>
            <Text style={styles.body}>
              Tape un nom de restaurant, mosquée ou une adresse. Une liste s’affiche à partir de la base actuelle.
            </Text>

            <TextInput
              value={destinationName}
              onChangeText={(t) => {
                setDestinationName(t);
                setDestinationStatus("idle");
                setValidationMessage("");
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              placeholder="Nom de la destination"
              placeholderTextColor="#9CA3AF"
              style={styles.input}
              autoCorrect={false}
              autoCapitalize="words"
            />

            {showSuggestions && suggestions.length > 0 && (
              <View style={styles.suggestionBox}>
                {suggestions.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.suggestionItem}
                    onPress={() => selectSuggestion(item)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.suggestionName}>{item.name}</Text>
                    <Text style={styles.suggestionMeta}>
                      {item.type === "restaurant" ? "Restaurant halal" : "Mosquée"}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <View style={styles.row2}>
              <TextInput
                value={destinationLat}
                onChangeText={setDestinationLat}
                placeholder="Latitude"
                placeholderTextColor="#9CA3AF"
                style={[styles.input, styles.half]}
                keyboardType="decimal-pad"
              />
              <TextInput
                value={destinationLng}
                onChangeText={setDestinationLng}
                placeholder="Longitude"
                placeholderTextColor="#9CA3AF"
                style={[styles.input, styles.half]}
                keyboardType="decimal-pad"
              />
            </View>

            <View style={styles.chipsRow}>
              {(["address", "mosque", "restaurant"] as const).map((t) => (
                <TouchableOpacity
                  key={t}
                  onPress={() => setDestinationType(t)}
                  style={[styles.chip, destinationType === t && styles.chipActive]}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.chipText, destinationType === t && styles.chipTextActive]}>
                    {t === "address" ? "Adresse" : t === "mosque" ? "Mosquée" : "Restaurant"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {!!validationMessage && (
              <Text
                style={[
                  styles.validationText,
                  destinationStatus === "valid" ? styles.validationOk : styles.validationBad,
                ]}
              >
                {validationMessage}
              </Text>
            )}
          </View>
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: bottomPad }]}>
          <TouchableOpacity
            style={[styles.primaryBtn, !canContinue && styles.primaryBtnDisabled]}
            onPress={goToMap}
            activeOpacity={0.85}
            disabled={!canContinue || isValidating}
          >
            <Text style={styles.primaryText}>
              {isValidating ? "Validation..." : "Calculer itinéraire"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  root: { flex: 1, backgroundColor: "#fff" },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#00000022",
  },
  backBtn: {
    alignSelf: "flex-start",
    paddingVertical: 6,
    paddingHorizontal: 2,
  },
  backText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#00796B",
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#111827",
    marginTop: 8,
  },
  subtitle: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 4,
  },
  content: {
    padding: 16,
    gap: 12,
  },
  card: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    padding: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 8,
  },
  body: {
    fontSize: 13,
    color: "#374151",
    lineHeight: 19,
    marginBottom: 10,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  chipActive: {
    backgroundColor: "#379e66",
    borderColor: "#379e66",
  },
  chipText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#111827",
  },
  chipTextActive: {
    color: "#fff",
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  toggleLabel: {
    fontSize: 13,
    color: "#374151",
    flex: 1,
    paddingRight: 12,
  },
  toggle: {
    minWidth: 72,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  toggleActive: {
    backgroundColor: "#379e66",
    borderColor: "#379e66",
  },
  toggleText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#111827",
  },
  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
    color: "#111827",
    marginTop: 10,
    fontSize: 14,
  },
  row2: {
    flexDirection: "row",
    gap: 10,
  },
  half: {
    flex: 1,
  },
  suggestionBox: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 12,
    backgroundColor: "#fff",
    overflow: "hidden",
  },
  suggestionItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E5E7EB",
  },
  suggestionName: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111827",
  },
  suggestionMeta: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 2,
  },
  validationText: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: "600",
  },
  validationOk: {
    color: "#047857",
  },
  validationBad: {
    color: "#B91C1C",
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 10,
    backgroundColor: "#fff",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#00000022",
  },
  primaryBtn: {
    backgroundColor: "#379e66",
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
  },
  primaryBtnDisabled: {
    opacity: 0.55,
  },
  primaryText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "800",
  },
});