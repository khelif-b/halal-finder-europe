import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from "react-native";
import * as Location from "expo-location";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { db } from "@/firebaseConfig";
import {
  addDoc,
  collection,
  serverTimestamp,
  doc,
  getDoc,
} from "firebase/firestore";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";

const USER_EMAIL_KEY = "user_email";

type TypeRestaurant = "restaurant" | "gastro" | "snack" | "point_chaud" | null;
type ConfianceHalal = "faible" | "moyen" | "fort" | null;

type RestaurantDoc = {
  nom?: string;
  adresse?: string;
  code_postal?: string;
  ville?: string;
  cuisines?: string[];
  site_web?: string;
  tel?: string;
  type?: TypeRestaurant;
  halal_status?: "oui" | "certifie" | "non" | null;
  halal_confiance?: ConfianceHalal;
  salle_priere?: "oui" | "non" | null;
  porc_status?: "oui" | "non" | null;
  alcool_status?: "oui" | "non" | null;
  halal_certifie_par?: string;
  organisme?: string;
};

export default function RestaurantSuggestionScreen() {
  const { restaurantId, restaurantNom } = useLocalSearchParams<{
    restaurantId?: string;
    restaurantNom?: string;
  }>();
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();

  const isTablet = screenWidth >= 768;

  const [nom, setNom] = useState(restaurantNom || "");
  const [adresse, setAdresse] = useState("");
  const [codePostal, setCodePostal] = useState("");
  const [ville, setVille] = useState("");
  const [typeCuisine, setTypeCuisine] = useState("");
  const [siteWeb, setSiteWeb] = useState("");
  const [tel, setTel] = useState("");

  const [typeRestaurant, setTypeRestaurant] = useState<TypeRestaurant>(null);
  const [halalCertifie, setHalalCertifie] = useState<boolean | null>(null);
  const [confianceHalal, setConfianceHalal] = useState<ConfianceHalal>(null);
  const [sallePriere, setSallePriere] = useState<boolean | null>(null);
  const [porcVu, setPorcVu] = useState<boolean | null>(null);
  const [alcoolVu, setAlcoolVu] = useState<boolean | null>(null);
  const [commentaire, setCommentaire] = useState("");
  const [organisme, setOrganisme] = useState<string>("");

  const [submitting, setSubmitting] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const loadRestaurant = async () => {
      if (!restaurantId) {
        setInitialLoading(false);
        return;
      }

      try {
        const ref = doc(db, "restaurants", String(restaurantId));
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          setInitialLoading(false);
          return;
        }

        const data = snap.data() as RestaurantDoc;

        if (data.nom) setNom(data.nom);
        if (data.adresse) setAdresse(data.adresse);
        if (data.code_postal) setCodePostal(data.code_postal);
        if (data.ville) setVille(data.ville);
        if (data.cuisines && data.cuisines.length > 0)
          setTypeCuisine(data.cuisines[0]);
        if (data.site_web) setSiteWeb(data.site_web);
        if (data.tel) setTel(data.tel);
        if (data.type) setTypeRestaurant(data.type);

        if (data.halal_status === "certifie") {
          setHalalCertifie(true);
        } else if (data.halal_status === "oui") {
          setHalalCertifie(false);
        }

        if (data.halal_confiance) setConfianceHalal(data.halal_confiance);

        if (data.salle_priere === "oui") setSallePriere(true);
        else if (data.salle_priere === "non") setSallePriere(false);

        if (data.porc_status === "oui") setPorcVu(true);
        else if (data.porc_status === "non") setPorcVu(false);

        if (data.alcool_status === "oui") setAlcoolVu(true);
        else if (data.alcool_status === "non") setAlcoolVu(false);

        if (data.organisme) setOrganisme(data.organisme);
        else if (data.halal_certifie_par)
          setOrganisme(data.halal_certifie_par);
      } catch (e) {
        console.error("Erreur chargement restaurant:", e);
      } finally {
        setInitialLoading(false);
      }
    };

    loadRestaurant();
  }, [restaurantId]);

  const hasAtLeastOneField = () =>
    nom.trim() ||
    adresse.trim() ||
    codePostal.trim() ||
    ville.trim() ||
    typeCuisine.trim() ||
    siteWeb.trim() ||
    tel.trim() ||
    typeRestaurant ||
    halalCertifie !== null ||
    confianceHalal ||
    sallePriere !== null ||
    porcVu !== null ||
    alcoolVu !== null ||
    organisme.trim() ||
    commentaire.trim();

  const handleSubmit = async () => {
    if (!restaurantId) {
      Alert.alert(
        t("restaurants.edit_error_title", "Erreur"),
        t(
          "restaurants.edit_no_id",
          "Restaurant non spécifié, impossible d'envoyer la modification."
        )
      );
      return;
    }

    if (!hasAtLeastOneField()) {
      Alert.alert(
        t("restaurants.edit_error_title", "Informations manquantes"),
        t(
          "restaurants.edit_error_body",
          "Merci de renseigner au moins un champ avant d'envoyer."
        )
      );
      return;
    }

    try {
      setSubmitting(true);

      const storedEmail = await AsyncStorage.getItem(USER_EMAIL_KEY);
      const userEmail = storedEmail ?? null;

      const addressParts = [
        adresse.trim(),
        codePostal.trim(),
        ville.trim(),
        "France",
      ].filter(Boolean);
      const fullAddress = addressParts.join(", ");

      let geocodedLat: number | null = null;
      let geocodedLng: number | null = null;

      if (fullAddress.length > 0) {
        try {
          const results = await Location.geocodeAsync(fullAddress);
          if (results && results.length > 0) {
            const first = results[0];
            if (
              typeof first.latitude === "number" &&
              typeof first.longitude === "number"
            ) {
              geocodedLat = first.latitude;
              geocodedLng = first.longitude;
            }
          }
        } catch (geoErr) {
          console.warn("Erreur geocoding adresse suggestion:", geoErr);
        }
      }

      await addDoc(collection(db, "suggestions_modifications"), {
        restaurant_id: restaurantId,
        restaurant_nom: nom.trim() || restaurantNom || null,
        adresse: adresse.trim() || null,
        code_postal: codePostal.trim() || null,
        ville: ville.trim() || null,
        site_web: siteWeb.trim() || null,
        tel: tel.trim() || null,
        typeRestaurant: typeRestaurant,
        cuisine: typeCuisine.trim() || null,
        sallePriereVue: sallePriere,
        porcVu: porcVu,
        alcoolVu: alcoolVu,
        certificatVu: halalCertifie,
        organisme: organisme.trim() || null,
        produitsColoniesVus: null,
        confiance_halal: confianceHalal,
        commentaire_libre: commentaire.trim() || null,
        userUid: null,
        userEmail,
        statut: "en_attente",
        traite: false,
        createdAt: serverTimestamp(),
        latitude_suggestion: geocodedLat,
        longitude_suggestion: geocodedLng,
        geocodedAddress_suggestion: fullAddress || null,
      });

      Alert.alert(
        t("restaurants.edit_thanks_title", "Merci !"),
        t(
          "restaurants.edit_thanks_body",
          "Tes propositions ont été enregistrées et seront vérifiées par un administrateur inchaAllah."
        ),
        [
          {
            text: t("common.ok", "OK"),
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      console.error("Erreur enregistrement suggestion:", error);
      Alert.alert(
        t("restaurants.edit_error_title", "Erreur"),
        t(
          "restaurants.edit_save_failed",
          "Une erreur est survenue lors de l'enregistrement. Réessaie plus tard."
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  const renderBooleanRow = (
    label: string,
    value: boolean | null,
    setter: (v: boolean | null) => void
  ) => (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.booleanButtons}>
        <TouchableOpacity
          style={[
            styles.booleanChip,
            value === true && styles.booleanChipActiveYes,
          ]}
          onPress={() => setter(true)}
        >
          <Text
            style={[
              styles.booleanChipText,
              value === true && styles.booleanChipTextActive,
            ]}
          >
            Oui
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.booleanChip,
            value === false && styles.booleanChipActiveNo,
          ]}
          onPress={() => setter(false)}
        >
          <Text
            style={[
              styles.booleanChipText,
              value === false && styles.booleanChipTextActive,
            ]}
          >
            Non
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.booleanChip,
            value === null && styles.booleanChipNeutral,
          ]}
          onPress={() => setter(null)}
        >
          <Text
            style={[
              styles.booleanChipText,
              value === null && styles.booleanChipTextActive,
            ]}
          >
            N/C
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderTypeChip = (value: TypeRestaurant, label: string) => (
    <TouchableOpacity
      key={value || label}
      style={[
        styles.typeChip,
        typeRestaurant === value && styles.typeChipActive,
      ]}
      onPress={() => setTypeRestaurant(value)}
    >
      <Text
        style={[
          styles.typeChipText,
          typeRestaurant === value && styles.typeChipTextActive,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  const renderConfianceChip = (value: ConfianceHalal, label: string) => (
    <TouchableOpacity
      key={value || label}
      style={[
        styles.typeChip,
        confianceHalal === value && styles.typeChipActive,
      ]}
      onPress={() => setConfianceHalal(value)}
    >
      <Text
        style={[
          styles.typeChipText,
          confianceHalal === value && styles.typeChipTextActive,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "rgb(222,241,237)" }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <View
        style={[
          styles.container,
          { paddingBottom: (insets.bottom || 0) + 4 },
        ]}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.returnButton}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <Text style={styles.returnButtonText}>
              {t("restaurants.back", "Retour")}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>
          {t("restaurants.suggest_edit", "Proposer des modifications")}
        </Text>

        <Text style={styles.subtitle}>
          {restaurantId
            ? restaurantNom
              ? t("restaurants.edit_for_name", {
                  defaultValue: "Fiche à modifier : {{name}}",
                  name: restaurantNom,
                })
              : t("restaurants.edit_for", {
                  defaultValue: "Fiche à modifier : {{id}}",
                  id: restaurantId,
                })
            : t("restaurants.edit_no_id", "Restaurant non spécifié.")}
        </Text>

        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: 4 },
            isTablet && {
              maxWidth: 720,
              alignSelf: "center",
              width: "100%",
            },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.label}>Nom</Text>
          <TextInput
            style={styles.input}
            value={nom}
            onChangeText={setNom}
            placeholder="Nom du restaurant"
            placeholderTextColor="#9ca3af"
          />

          <Text style={styles.label}>Adresse</Text>
          <TextInput
            style={styles.input}
            value={adresse}
            onChangeText={setAdresse}
            placeholder="Rue, etc."
            placeholderTextColor="#9ca3af"
          />

          <View style={styles.row}>
            <View style={[styles.flex1, { marginRight: 6 }]}>
              <Text style={styles.label}>Code postal</Text>
              <TextInput
                style={styles.input}
                value={codePostal}
                onChangeText={setCodePostal}
                placeholder="75000"
                placeholderTextColor="#9ca3af"
                keyboardType="numeric"
              />
            </View>
            <View style={[styles.flex1, { marginLeft: 6 }]}>
              <Text style={styles.label}>Ville</Text>
              <TextInput
                style={styles.input}
                value={ville}
                onChangeText={setVille}
                placeholder="Paris"
                placeholderTextColor="#9ca3af"
              />
            </View>
          </View>

          <Text style={styles.label}>Type de cuisine</Text>
          <TextInput
            style={styles.input}
            value={typeCuisine}
            onChangeText={setTypeCuisine}
            placeholder="Ex : Indien, Turc, Marocain…"
            placeholderTextColor="#9ca3af"
          />

          <Text style={styles.label}>Site web</Text>
          <TextInput
            style={styles.input}
            value={siteWeb}
            onChangeText={setSiteWeb}
            placeholder="https://..."
            placeholderTextColor="#9ca3af"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Téléphone</Text>
          <TextInput
            style={styles.input}
            value={tel}
            onChangeText={setTel}
            placeholder="01 23 45 67 89"
            placeholderTextColor="#9ca3af"
            keyboardType="phone-pad"
          />

          <Text style={styles.sectionTitle}>Type</Text>
          <View style={styles.chipsRow}>
            {renderTypeChip("restaurant", "Restaurant")}
            {renderTypeChip("gastro", "Gastro")}
            {renderTypeChip("snack", "Snack")}
            {renderTypeChip("point_chaud", "Point chaud")}
          </View>

          {renderBooleanRow(
            "Certificat halal vu",
            halalCertifie,
            setHalalCertifie
          )}

          <Text style={styles.label}>Organisme</Text>
          <TextInput
            style={styles.input}
            value={organisme}
            onChangeText={setOrganisme}
            placeholder="Ex : ARGML, AVS..."
            placeholderTextColor="#9ca3af"
          />

          <Text style={styles.sectionTitle}>Confiance halal</Text>
          <View style={styles.chipsRow}>
            {renderConfianceChip("faible", "Faible")}
            {renderConfianceChip("moyen", "Moyen")}
            {renderConfianceChip("fort", "Fort")}
            {renderConfianceChip(null, "N/C")}
          </View>

          {renderBooleanRow("Terrasse", sallePriere, setSallePriere)}
          {renderBooleanRow("Porc vu", porcVu, setPorcVu)}
          {renderBooleanRow("Alcool vu", alcoolVu, setAlcoolVu)}

          <Text style={styles.sectionTitle}>Commentaire</Text>
          <TextInput
            style={styles.textArea}
            value={commentaire}
            onChangeText={setCommentaire}
            placeholder="Ajoute des précisions si nécessaire…"
            placeholderTextColor="#9ca3af"
            multiline
            textAlignVertical="top"
          />

          <TouchableOpacity
            style={[
              styles.submitButton,
              (submitting || initialLoading) && { opacity: 0.6 },
            ]}
            onPress={handleSubmit}
            activeOpacity={0.85}
            disabled={submitting || initialLoading}
          >
            <Text style={styles.submitButtonText}>
              {submitting
                ? t("restaurants.sending", "Envoi en cours...")
                : t(
                    "restaurants.send_modifications",
                    "Envoyer les modifications"
                  )}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
    paddingTop: 20,
    paddingHorizontal: 16,
  },
  headerRow: {
    alignItems: "center",
    marginTop: 12,
    marginBottom: 12,
  },
  returnButton: {
    backgroundColor: "#FFD700",
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 18,
  },
  returnButtonText: {
    color: "#181c24",
    fontWeight: "bold",
    fontSize: 14,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#181c24",
    textAlign: "center",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: "#29404e",
    textAlign: "center",
    marginBottom: 12,
  },
  content: {
    paddingBottom: 24,
  },
  label: {
    marginTop: 8,
    marginBottom: 4,
    fontSize: 13,
    color: "#1f2933",
    fontWeight: "600",
  },
  sectionTitle: {
    marginTop: 14,
    marginBottom: 6,
    fontSize: 14,
    color: "#111827",
    fontWeight: "700",
  },
  input: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#b0c4c0",
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#f5faf8",
    color: "#111827",
    fontSize: 14,
  },
  textArea: {
    minHeight: 120,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#b0c4c0",
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#f5faf8",
    color: "#111827",
    fontSize: 14,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  flex1: {
    flex: 1,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  typeChip: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#b0c4c0",
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#f5faf8",
  },
  typeChipActive: {
    backgroundColor: "#23293b",
    borderColor: "#23293b",
  },
  typeChipText: {
    color: "#1f2933",
    fontSize: 13,
  },
  typeChipTextActive: {
    color: "#FFD700",
    fontWeight: "700",
  },
  booleanButtons: {
    flexDirection: "row",
    marginLeft: "auto",
    gap: 6,
  },
  booleanChip: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#b0c4c0",
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: "#f5faf8",
  },
  booleanChipActiveYes: {
    backgroundColor: "#16a34a",
    borderColor: "#16a34a",
  },
  booleanChipActiveNo: {
    backgroundColor: "#b91c1c",
    borderColor: "#b91c1c",
  },
  booleanChipNeutral: {
    backgroundColor: "#6b7280",
    borderColor: "#6b7280",
  },
  booleanChipText: {
    color: "#1f2933",
    fontSize: 12,
  },
  booleanChipTextActive: {
    color: "#f9fafb",
    fontWeight: "700",
  },
  submitButton: {
    marginTop: 10,
    backgroundColor: "#23293b",
    borderRadius: 20,
    paddingVertical: 12,
    alignItems: "center",
  },
  submitButtonText: {
    color: "#FFD700",
    fontWeight: "bold",
    fontSize: 15,
  },
});