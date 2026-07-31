// app/admin/gestion-publicites-restaurants.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { isCurrentUserAdmin } from "@scripts/adminAccess";



type MediaType = "none" | "image" | "video";

type RestaurantFeaturedAd = {
  id: string;
  active: boolean;
  priority: number;
  title: string;
  slogan: string;
  address: string;
  postalCode: string;
  city: string;
  phone: string;
  website: string;
  restaurantId: string | null;
  mediaType: MediaType;
  mediaUrl: string | null;
  cities: string[];
  departments: string[];
};

const normalizeString = (input: string): string => {
  if (!input) return "";
  let s = input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  s = s.replace(/[\/\s]+/g, "-");
  s = s.replace(/\bst[.\s-]*/g, "saint-");
  s = s.replace(/\bsaint[.\s-]*/g, "saint-");
  s = s.replace(/-+/g, "-");
  s = s.replace(/^-+|-+$/g, "");
  return s;
};

const parseListCities = (raw: string): string[] =>
  raw
    .split(/[;,]/)
    .map((s) => normalizeString(s.trim()))
    .filter((s) => s.length > 0);

const parseListDepartments = (raw: string): string[] =>
  raw
    .split(/[;,]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

export default function GestionPublicitesRestaurantsScreen() {
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  // Formulaire
  const [title, setTitle] = useState("");
  const [slogan, setSlogan] = useState("");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [restaurantId, setRestaurantId] = useState("");
  const [mediaType, setMediaType] = useState<MediaType>("none");
  const [mediaUrl, setMediaUrl] = useState("");
  const [citiesInput, setCitiesInput] = useState("");
  const [departmentsInput, setDepartmentsInput] = useState("");
  const [priority, setPriority] = useState("1");
  const [saving, setSaving] = useState(false);

  // Recherche de restaurant lié
  const [restaurantSearch, setRestaurantSearch] = useState("");
  const [restaurantResults, setRestaurantResults] = useState<any[]>([]);
  const [searchingRestaurants, setSearchingRestaurants] = useState(false);

  // Liste
  const [ads, setAds] = useState<RestaurantFeaturedAd[]>([]);
  const [loadingAds, setLoadingAds] = useState(false);

  // édition inline
  const [editedTitles, setEditedTitles] = useState<Record<string, string>>({});
  const [editedSlogans, setEditedSlogans] = useState<Record<string, string>>({});
  const [editedPriorities, setEditedPriorities] = useState<Record<string, string>>(
    {}
  );

  const loadAds = async () => {
    try {
      setLoadingAds(true);
      const snap = await getDocs(collection(db, "restaurantFeaturedAds"));
      const items: RestaurantFeaturedAd[] = [];
      snap.forEach((docSnap) => {
        const data = docSnap.data() as any;
        items.push({
          id: docSnap.id,
          active: Boolean(data.active ?? true),
          priority: typeof data.priority === "number" ? data.priority : 1,
          title: data.title ?? "",
          slogan: data.slogan ?? "",
          address: data.address ?? "",
          postalCode: data.postalCode ?? "",
          city: data.city ?? "",
          phone: data.phone ?? "",
          website: data.website ?? "",
          restaurantId: data.restaurantId ?? null,
          mediaType: (data.mediaType as MediaType) ?? "none",
          mediaUrl: data.mediaUrl ?? null,
          cities: Array.isArray(data.cities) ? data.cities : [],
          departments: Array.isArray(data.departments) ? data.departments : [],
        });
      });

      items.sort((a, b) => a.priority - b.priority);

      setAds(items);

      const titles: Record<string, string> = {};
      const slogans: Record<string, string> = {};
      const prios: Record<string, string> = {};
      items.forEach((ad) => {
        titles[ad.id] = ad.title;
        slogans[ad.id] = ad.slogan;
        prios[ad.id] = String(ad.priority);
      });
      setEditedTitles(titles);
      setEditedSlogans(slogans);
      setEditedPriorities(prios);
    } catch (e) {
      console.error("Erreur chargement restaurantFeaturedAds:", e);
      Alert.alert(
        "Erreur",
        "Impossible de charger la liste des publicités restaurants."
      );
    } finally {
      setLoadingAds(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      const ok = await isCurrentUserAdmin();
      setIsAdmin(ok);
      if (ok) {
        await loadAds();
      }
    };
    init();
  }, []);

  const handleSearchRestaurants = async () => {
    const q = restaurantSearch.trim();
    if (!q || q.length < 2) {
      setRestaurantResults([]);
      return;
    }

    try {
      setSearchingRestaurants(true);
      const snap = await getDocs(collection(db, "restaurants"));
      const lower = q.toLowerCase();

      const results: any[] = [];
      snap.forEach((d) => {
        const data = d.data() as any;
        const nom: string = data.nom || "";
        if (nom.toLowerCase().includes(lower)) {
          results.push({ id: d.id, ...data });
        }
      });

      setRestaurantResults(results.slice(0, 20));
    } catch (e) {
      console.error("Erreur recherche restaurants:", e);
      Alert.alert("Erreur", "Impossible de rechercher les restaurants.");
    } finally {
      setSearchingRestaurants(false);
    }
  };

  const handleSelectRestaurant = (r: any) => {
    setRestaurantId(r.id);
    setTitle(r.nom || "");
    setAddress(r.adresse || "");
    setPostalCode(r.code_postal || r.codepostal || "");
    setCity(r.ville || "");
    setPhone(r.tel || "");
    setWebsite(r.site_web || "");
    setRestaurantSearch(r.nom || "");
    setRestaurantResults([]);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("Erreur", "Le titre est obligatoire.");
      return;
    }

    const parsedCities = parseListCities(citiesInput);
    const parsedDeps = parseListDepartments(departmentsInput);

    if (parsedCities.length === 0 && parsedDeps.length === 0) {
      Alert.alert(
        "Erreur",
        "Veuillez renseigner au moins une ville ou un département."
      );
      return;
    }

    if (mediaType !== "none" && !mediaUrl.trim()) {
      Alert.alert("Erreur", "L'URL du média est obligatoire si un média est choisi.");
      return;
    }

    try {
      setSaving(true);

      await addDoc(collection(db, "restaurantFeaturedAds"), {
        active: true,
        priority: Number(priority) || 1,
        title: title.trim(),
        slogan: slogan.trim(),
        address: address.trim(),
        postalCode: postalCode.trim(),
        city: city.trim(),
        phone: phone.trim(),
        website: website.trim(),
        restaurantId: restaurantId.trim() || null,
        mediaType,
        mediaUrl: mediaType === "none" ? null : mediaUrl.trim(),
        cities: parsedCities,
        departments: parsedDeps,
        createdAt: serverTimestamp(),
      });

      Alert.alert("Succès", "La publicité restaurant a été ajoutée.");
      setTitle("");
      setSlogan("");
      setAddress("");
      setPostalCode("");
      setCity("");
      setPhone("");
      setWebsite("");
      setRestaurantId("");
      setRestaurantSearch("");
      setMediaType("none");
      setMediaUrl("");
      setCitiesInput("");
      setDepartmentsInput("");
      setPriority("1");
      setRestaurantResults([]);

      loadAds();
    } catch (e) {
      console.error("Erreur ajout restaurantFeaturedAd:", e);
      Alert.alert(
        "Erreur",
        "Impossible d’ajouter cette publicité. Réessayez plus tard."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateAd = async (ad: RestaurantFeaturedAd) => {
    const newTitle = editedTitles[ad.id]?.trim() ?? "";
    const newSlogan = editedSlogans[ad.id]?.trim() ?? "";
    const newPrioStr = editedPriorities[ad.id];
    const newPrio = newPrioStr ? Number(newPrioStr) : NaN;

    if (!newTitle) {
      Alert.alert("Erreur", "Le titre ne peut pas être vide.");
      return;
    }
    if (Number.isNaN(newPrio)) {
      Alert.alert("Erreur", "La priorité doit être un nombre.");
      return;
    }

    try {
      const ref = doc(db, "restaurantFeaturedAds", ad.id);
      await updateDoc(ref, {
        title: newTitle,
        slogan: newSlogan,
        priority: newPrio,
      });
      loadAds();
    } catch (e) {
      console.error("Erreur mise à jour restaurantFeaturedAd:", e);
      Alert.alert(
        "Erreur",
        "Impossible de mettre à jour cette publicité pour le moment."
      );
    }
  };

  const handleDeleteAd = async (adId: string) => {
    Alert.alert(
      "Confirmation",
      "Supprimer définitivement cette publicité restaurant ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            try {
              const ref = doc(db, "restaurantFeaturedAds", adId);
              await deleteDoc(ref);
              loadAds();
            } catch (e) {
              console.error("Erreur suppression restaurantFeaturedAd:", e);
              Alert.alert(
                "Erreur",
                "Impossible de supprimer cette publicité pour le moment."
              );
            }
          },
        },
      ]
    );
  };

  const renderMediaTypeSelector = () => (
    <View style={styles.selectorRow}>
      {(["none", "image", "video"] as MediaType[]).map((mt) => (
        <TouchableOpacity
          key={mt}
          style={[
            styles.selectorButton,
            mediaType === mt && styles.selectorButtonActive,
          ]}
          onPress={() => setMediaType(mt)}
        >
          <Text
            style={[
              styles.selectorButtonText,
              mediaType === mt && styles.selectorButtonTextActive,
            ]}
          >
            {mt === "none" ? "Aucun média" : mt === "image" ? "Image" : "Vidéo"}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const handleOpenRestaurant = (ad: RestaurantFeaturedAd) => {
    if (!ad.restaurantId) {
      Alert.alert(
        "Info",
        "Aucun restaurant lié (ID restaurant non renseigné pour cette pub)."
      );
      return;
    }
    router.push(`/restaurants/${ad.restaurantId}`);
  };

  if (isAdmin === null) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <ActivityIndicator size="large" color="#4E342E" />
        </View>
      </SafeAreaView>
    );
  }

  if (!isAdmin) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <Text style={styles.title}>
            Connexion requise pour accéder à l'administration
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.container,
            isTablet && {
              maxWidth: 720,
              width: "100%",
              alignSelf: "center",
            },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Pubs mises en avant (Restaurants)</Text>

          {/* Sélection du restaurant */}
          <Text style={styles.label}>Restaurant lié</Text>
          <TextInput
            style={styles.input}
            value={restaurantSearch}
            onChangeText={setRestaurantSearch}
            onBlur={handleSearchRestaurants}
            placeholder="Tapez le nom du restaurant..."
            placeholderTextColor="#888"
            autoCapitalize="none"
          />

          {searchingRestaurants && (
            <Text
              style={{
                fontSize: 12,
                color: "#4E342E",
                marginTop: 4,
              }}
            >
              Recherche en cours...
            </Text>
          )}

          {restaurantResults.length > 0 && (
            <View style={styles.resultsContainer}>
              <ScrollView>
                {restaurantResults.map((r) => (
                  <TouchableOpacity
                    key={r.id}
                    style={styles.resultRow}
                    onPress={() => handleSelectRestaurant(r)}
                  >
                    <Text style={styles.resultName}>
                      {r.nom || "(sans nom)"}
                    </Text>
                    <Text style={styles.resultMeta}>
                      {(r.code_postal || r.codepostal || "") +
                        " " +
                        (r.ville || "")}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          <Text style={styles.label}>ID Restaurant (lié)</Text>
          <TextInput
            style={[styles.input, { backgroundColor: "#EEE" }]}
            value={restaurantId}
            editable={false}
            placeholder="ID Firestore du restaurant sélectionné"
            placeholderTextColor="#888"
          />

          <Text style={styles.label}>Nom du restaurant / Pub *</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Ex : Isla Mondial, Burger Halal..."
            placeholderTextColor="#888"
          />

          <Text style={styles.label}>Slogan / phrase d’accroche</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={slogan}
            onChangeText={setSlogan}
            placeholder="Ex : Le meilleur halal de votre ville..."
            placeholderTextColor="#888"
            multiline
          />

          <Text style={styles.label}>Adresse</Text>
          <TextInput
            style={styles.input}
            value={address}
            onChangeText={setAddress}
            placeholder="Adresse"
            placeholderTextColor="#888"
          />

          <Text style={styles.label}>Code postal</Text>
          <TextInput
            style={styles.input}
            value={postalCode}
            onChangeText={setPostalCode}
            placeholder="Ex : 63000"
            placeholderTextColor="#888"
            keyboardType="numeric"
          />

          <Text style={styles.label}>Ville</Text>
          <TextInput
            style={styles.input}
            value={city}
            onChangeText={setCity}
            placeholder="Ex : Clermont-Ferrand"
            placeholderTextColor="#888"
          />

          <Text style={styles.label}>Téléphone</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="Ex : 04 73 ..."
            placeholderTextColor="#888"
          />

          <Text style={styles.label}>Site internet</Text>
          <TextInput
            style={styles.input}
            value={website}
            onChangeText={setWebsite}
            placeholder="https://..."
            placeholderTextColor="#888"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Média</Text>
          {renderMediaTypeSelector()}

          {mediaType !== "none" && (
            <>
              <Text style={styles.label}>
                URL du média ({mediaType === "image" ? "image JPG/PNG" : "vidéo"})
              </Text>
              <TextInput
                style={styles.input}
                value={mediaUrl}
                onChangeText={setMediaUrl}
                placeholder="https://..."
                placeholderTextColor="#888"
                autoCapitalize="none"
              />
            </>
          )}

          <Text style={styles.label}>
            Villes ciblées (séparées par virgule/point-virgule) *
          </Text>
          <TextInput
            style={styles.input}
            value={citiesInput}
            onChangeText={setCitiesInput}
            placeholder="Ex : Clermont-Ferrand; Lyon; Paris"
            placeholderTextColor="#888"
          />

          <Text style={styles.label}>
            Départements ciblés (séparés par virgule/point-virgule)
          </Text>
          <TextInput
            style={styles.input}
            value={departmentsInput}
            onChangeText={setDepartmentsInput}
            placeholder="Ex : 63; 69; 75"
            placeholderTextColor="#888"
          />

          <Text style={styles.label}>Priorité (1 = le plus haut)</Text>
          <TextInput
            style={styles.input}
            value={priority}
            onChangeText={setPriority}
            placeholder="1"
            placeholderTextColor="#888"
            keyboardType="numeric"
          />

          <TouchableOpacity
            style={[styles.button, saving && styles.buttonDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            <Text style={styles.buttonText}>
              {saving ? "Enregistrement..." : "Enregistrer la pub restaurant"}
            </Text>
          </TouchableOpacity>

          <Text style={[styles.title, { marginTop: 24 }]}>
            Pubs restaurants existantes
          </Text>

          {loadingAds ? (
            <ActivityIndicator size="small" color="#4E342E" />
          ) : ads.length === 0 ? (
            <Text style={styles.noAdsText}>
              Aucune pub restaurant enregistrée pour le moment.
            </Text>
          ) : (
            ads.map((ad) => (
              <View key={ad.id} style={styles.adRow}>
                <View style={{ flex: 1 }}>
                  <TextInput
                    style={styles.adTitleInput}
                    value={editedTitles[ad.id] ?? ""}
                    onChangeText={(text) =>
                      setEditedTitles((prev) => ({ ...prev, [ad.id]: text }))
                    }
                    placeholder="Titre"
                    placeholderTextColor="#888"
                  />
                  <TextInput
                    style={styles.adDescInput}
                    value={editedSlogans[ad.id] ?? ""}
                    onChangeText={(text) =>
                      setEditedSlogans((prev) => ({ ...prev, [ad.id]: text }))
                    }
                    placeholder="Slogan"
                    placeholderTextColor="#888"
                    multiline
                  />
                  <Text style={styles.adMeta}>
                    Prio {ad.priority} | Villes :{" "}
                    {ad.cities.join(", ") || "—"} | Dépts :{" "}
                    {ad.departments.join(", ") || "—"}
                  </Text>
                  <View style={styles.adFooterRow}>
                    <TouchableOpacity
                      style={styles.featuredBadge}
                      onPress={() => handleOpenRestaurant(ad)}
                    >
                      <Text style={styles.featuredBadgeText}>Mise en avant</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.adActions}>
                  <TextInput
                    style={styles.priorityInput}
                    value={editedPriorities[ad.id] ?? ""}
                    onChangeText={(text) =>
                      setEditedPriorities((prev) => ({
                        ...prev,
                        [ad.id]: text,
                      }))
                    }
                    keyboardType="numeric"
                    placeholder="Prio"
                    placeholderTextColor="#888"
                  />
                  <TouchableOpacity
                    style={styles.updateButton}
                    onPress={() => handleUpdateAd(ad)}
                  >
                    <Text style={styles.updateButtonText}>Maj</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDeleteAd(ad.id)}
                  >
                    <Text style={styles.deleteButtonText}>Suppr.</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}

          <TouchableOpacity
            style={[styles.button, styles.backButton]}
            onPress={() => router.back()}
          >
            <Text style={styles.buttonText}>Retour</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFDE7",
  },
  container: {
    paddingTop: 12,
    paddingHorizontal: 12,
    paddingBottom: 20,
    backgroundColor: "#FFFDE7",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    color: "#4E342E",
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#4E342E",
    marginBottom: 4,
    marginTop: 10,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#BCAAA4",
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    color: "#000",
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  selectorRow: {
    flexDirection: "row",
    marginTop: 6,
    gap: 8,
  },
  selectorButton: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#BCAAA4",
    paddingVertical: 8,
    paddingHorizontal: 10,
    alignItems: "center",
  },
  selectorButtonActive: {
    backgroundColor: "#FFEB3B",
    borderColor: "#F9A825",
  },
  selectorButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#4E342E",
  },
  selectorButtonTextActive: {
    color: "#000",
  },
  button: {
    marginTop: 16,
    backgroundColor: "#FFEB3B",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
  backButton: {
    marginTop: 16,
    backgroundColor: "#FFE082",
  },
  noAdsText: {
    fontSize: 14,
    color: "#4E342E",
    marginTop: 8,
  },
  adRow: {
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: "#FFF9C4",
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  adTitleInput: {
    backgroundColor: "#FFFFFF",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#BCAAA4",
    paddingHorizontal: 6,
    paddingVertical: 4,
    fontSize: 13,
    color: "#000",
    marginBottom: 4,
  },
  adDescInput: {
    backgroundColor: "#FFFFFF",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#BCAAA4",
    paddingHorizontal: 6,
    paddingVertical: 4,
    fontSize: 12,
    color: "#000",
    minHeight: 40,
    textAlignVertical: "top",
    marginBottom: 4,
  },
  adMeta: {
    fontSize: 11,
    color: "#6D4C41",
  },
  adFooterRow: {
    marginTop: 4,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  featuredBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: "#FBC02D",
  },
  featuredBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#4E342E",
  },
  adActions: {
    flexDirection: "column",
    alignItems: "flex-end",
    gap: 4,
  },
  priorityInput: {
    width: 54,
    backgroundColor: "#FFFFFF",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#BCAAA4",
    paddingHorizontal: 6,
    paddingVertical: 4,
    fontSize: 12,
    color: "#000",
    textAlign: "center",
  },
  updateButton: {
    backgroundColor: "#81C784",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  updateButtonText: {
    color: "#FFF",
    fontSize: 11,
    fontWeight: "700",
  },
  deleteButton: {
    backgroundColor: "#FF7043",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  deleteButtonText: {
    color: "#FFF",
    fontSize: 11,
    fontWeight: "700",
  },
  resultsContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#BCAAA4",
    marginTop: 4,
    maxHeight: 200,
  },
  resultRow: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#EEE",
  },
  resultName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#3E2723",
  },
  resultMeta: {
    fontSize: 11,
    color: "#555",
  },
});