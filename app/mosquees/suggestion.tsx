// app/mosquees/suggestion.tsx
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import * as Location from "expo-location";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAds } from "../../context/AdsContext";
import { db } from "../../firebaseConfig";

type NullableBool = boolean | null;

interface MosqueDoc {
  name?: string;
  address?: string;
  postcode?: string;
  city?: string;
  phone?: string;
  website_url?: string;
  websiteUrl?: string;
  men_space?: boolean | null;
  women_space?: boolean | null;
  ablutions_hommes?: boolean | null;
  ablutions_femmes?: boolean | null;
  capacity?: number | null;
  surface_m2?: number | null;
  cours_arabe?: boolean | null;
  cours_islam?: boolean | null;
  joumoua?: boolean | null;
  preche_francais?: boolean | null;
  is_shia?: boolean | null;
}

export default function MosqueSuggestionScreen() {
  const { mosqueeId } = useLocalSearchParams<{ mosqueeId?: string }>();
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setAdsEnabled } = useAds();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const [loadingInitial, setLoadingInitial] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [postcode, setPostcode] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");

  const [menSpace, setMenSpace] = useState<NullableBool>(null);
  const [womenSpace, setWomenSpace] = useState<NullableBool>(null);
  const [ablutionsHommes, setAblutionsHommes] = useState<NullableBool>(null);
  const [ablutionsFemmes, setAblutionsFemmes] = useState<NullableBool>(null);

  const [capacity, setCapacity] = useState<string>("");
  const [surface, setSurface] = useState<string>("");

  const [coursArabe, setCoursArabe] = useState<NullableBool>(null);
  const [coursIslam, setCoursIslam] = useState<NullableBool>(null);
  const [joumoua, setJoumoua] = useState<NullableBool>(null);
  const [precheFrancais, setPrecheFrancais] = useState<NullableBool>(null);

  const [isShia, setIsShia] = useState<NullableBool>(null);

  const [commentaire, setCommentaire] = useState("");

  useEffect(() => {
    setAdsEnabled(false);
  }, [setAdsEnabled]);

  useEffect(() => {
    const loadMosque = async () => {
      if (!mosqueeId) {
        setLoadingInitial(false);
        return;
      }
      try {
        const ref = doc(db, "mosquees", String(mosqueeId));
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          setLoadingInitial(false);
          return;
        }
        const d = snap.data() as MosqueDoc;

        if (d.name) setName(d.name);
        if (d.address) setAddress(d.address);
        if (d.postcode) setPostcode(d.postcode);
        if (d.city) setCity(d.city);
        if (d.phone) setPhone(d.phone);
        if (d.website_url || d.websiteUrl)
          setWebsiteUrl(d.website_url || d.websiteUrl || "");

        if (d.men_space === true) setMenSpace(true);
        else if (d.men_space === false) setMenSpace(false);

        if (d.women_space === true) setWomenSpace(true);
        else if (d.women_space === false) setWomenSpace(false);

        if (d.ablutions_hommes === true) setAblutionsHommes(true);
        else if (d.ablutions_hommes === false) setAblutionsHommes(false);

        if (d.ablutions_femmes === true) setAblutionsFemmes(true);
        else if (d.ablutions_femmes === false) setAblutionsFemmes(false);

        if (typeof d.capacity === "number") setCapacity(String(d.capacity));
        if (typeof d.surface_m2 === "number") setSurface(String(d.surface_m2));

        if (d.cours_arabe === true) setCoursArabe(true);
        else if (d.cours_arabe === false) setCoursArabe(false);

        if (d.cours_islam === true) setCoursIslam(true);
        else if (d.cours_islam === false) setCoursIslam(false);

        if (d.joumoua === true) setJoumoua(true);
        else if (d.joumoua === false) setJoumoua(false);

        if (d.preche_francais === true) setPrecheFrancais(true);
        else if (d.preche_francais === false) setPrecheFrancais(false);

        if (d.is_shia === true) setIsShia(true);
        else if (d.is_shia === false) setIsShia(false);
      } catch (e) {
        console.error("Erreur chargement mosquée pour suggestion:", e);
      } finally {
        setLoadingInitial(false);
      }
    };

    loadMosque();
  }, [mosqueeId]);

  const hasSomethingToSend = () => {
    return (
      name.trim() ||
      address.trim() ||
      postcode.trim() ||
      city.trim() ||
      phone.trim() ||
      websiteUrl.trim() ||
      capacity.trim() ||
      surface.trim() ||
      menSpace !== null ||
      womenSpace !== null ||
      ablutionsHommes !== null ||
      ablutionsFemmes !== null ||
      coursArabe !== null ||
      coursIslam !== null ||
      joumoua !== null ||
      precheFrancais !== null ||
      isShia !== null ||
      commentaire.trim()
    );
  };

  const handleSubmit = async () => {
    if (!mosqueeId) {
      Alert.alert(
        t("mosquees.edit_error_title", "Erreur"),
        t(
          "mosquees.edit_no_id",
          "Mosquée non spécifiée, impossible d'envoyer la modification."
        )
      );
      return;
    }

    if (!hasSomethingToSend()) {
      Alert.alert(
        t("mosquees.edit_error_title", "Informations manquantes"),
        t(
          "mosquees.edit_error_body",
          "Merci de renseigner au moins un champ avant d'envoyer."
        )
      );
      return;
    }

    try {
      setSubmitting(true);

      const addressParts = [
        address.trim(),
        postcode.trim(),
        city.trim(),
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
          console.warn("Erreur geocoding suggestion mosquée:", geoErr);
        }
      }

      await addDoc(collection(db, "suggestions_modifications_mosquees"), {
        mosquee_id: mosqueeId,
        nom: name.trim() || null,
        address: address.trim() || null,
        postcode: postcode.trim() || null,
        city: city.trim() || null,
        phone: phone.trim() || null,
        website_url: websiteUrl.trim() || null,
        capacity: capacity.trim() ? Number(capacity.trim()) : null,
        surface_m2: surface.trim() ? Number(surface.trim()) : null,
        men_space: menSpace,
        women_space: womenSpace,
        ablutions_hommes: ablutionsHommes,
        ablutions_femmes: ablutionsFemmes,
        cours_arabe: coursArabe,
        cours_islam: coursIslam,
        joumoua: joumoua,
        preche_francais: precheFrancais,
        is_shia: isShia,
        commentaire_libre: commentaire.trim() || null,
        statut: "en_attente",
        traite: false,
        createdAt: serverTimestamp(),
        latitude_suggestion: geocodedLat,
        longitude_suggestion: geocodedLng,
        geocodedAddress_suggestion: fullAddress || null,
      });

      Alert.alert(
        t("mosquees.edit_thanks_title", "Merci !"),
        t(
          "mosquees.edit_thanks_body",
          "Tes propositions ont été enregistrées et seront vérifiées par un administrateur inchaAllah."
        ),
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (e) {
      console.error("Erreur envoi suggestion mosquée:", e);
      Alert.alert(
        t("mosquees.edit_error_title", "Erreur"),
        t(
          "mosquees.edit_save_failed",
          "Une erreur est survenue lors de l'enregistrement. Réessaie plus tard."
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  const renderBooleanRow = (
    label: string,
    value: NullableBool,
    setter: (v: NullableBool) => void
  ) => (
    <View style={styles.booleanRow}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.booleanButtons}>
        <TouchableOpacity
          style={[
            styles.booleanChip,
            value === true && styles.booleanChipYes,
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
            value === false && styles.booleanChipNo,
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

  if (loadingInitial) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFD700" />
        <Text style={{ marginTop: 8 }}>
          {t(
            "mosquees.loading",
            "Chargement des données de la mosquée..."
          )}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.returnButton}
        onPress={() => router.back()}
        activeOpacity={0.8}
      >
        <Text style={styles.returnButtonText}>
          {t("mosquees.back", "Retour")}
        </Text>
      </TouchableOpacity>

      <Text style={styles.title}>
        {t("mosquees.suggest_edit", "Proposer des modifications")}
      </Text>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: (insets.bottom || 16) + 24 },
          isTablet && {
            maxWidth: 720,
            alignSelf: "center",
            width: "100%",
          },
        ]}
      >
        <Text style={styles.infoText}>
          {t(
            "mosquees.edit_instructions",
            "Corrige les informations de la mosquée (nom, adresse, salles, activités, etc.)."
          )}
        </Text>

        <Text style={styles.label}>Nom</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Nom de la mosquée"
          placeholderTextColor="#9ca3af"
        />

        <Text style={styles.label}>Adresse</Text>
        <TextInput
          style={styles.input}
          value={address}
          onChangeText={setAddress}
          placeholder="Rue, etc."
          placeholderTextColor="#9ca3af"
        />

        <View style={styles.row}>
          <View style={[styles.flex1, { marginRight: 6 }]}>
            <Text style={styles.label}>Code postal</Text>
            <TextInput
              style={styles.input}
              value={postcode}
              onChangeText={setPostcode}
              placeholder="13000"
              placeholderTextColor="#9ca3af"
              keyboardType="numeric"
            />
          </View>
          <View style={[styles.flex1, { marginLeft: 6 }]}>
            <Text style={styles.label}>Ville</Text>
            <TextInput
              style={styles.input}
              value={city}
              onChangeText={setCity}
              placeholder="Marseille"
              placeholderTextColor="#9ca3af"
            />
          </View>
        </View>

        <Text style={styles.label}>Téléphone</Text>
        <TextInput
          style={styles.input}
          value={phone}
          onChangeText={setPhone}
          placeholder="04 91 ..."
          placeholderTextColor="#9ca3af"
          keyboardType="phone-pad"
        />

        <Text style={styles.label}>Site internet</Text>
        <TextInput
          style={styles.input}
          value={websiteUrl}
          onChangeText={setWebsiteUrl}
          placeholder="https://..."
          placeholderTextColor="#9ca3af"
          autoCapitalize="none"
        />

        <View style={styles.row}>
          <View style={[styles.flex1, { marginRight: 6 }]}>
            <Text style={styles.label}>Capacité (approx.)</Text>
            <TextInput
              style={styles.input}
              value={capacity}
              onChangeText={setCapacity}
              placeholder="Ex : 200"
              placeholderTextColor="#9ca3af"
              keyboardType="numeric"
            />
          </View>
          <View style={[styles.flex1, { marginLeft: 6 }]}>
            <Text style={styles.label}>Surface (m²)</Text>
            <TextInput
              style={styles.input}
              value={surface}
              onChangeText={setSurface}
              placeholder="Ex : 120"
              placeholderTextColor="#9ca3af"
              keyboardType="numeric"
            />
          </View>
        </View>

        {renderBooleanRow("Salle de prière hommes", menSpace, setMenSpace)}
        {renderBooleanRow(
          "Salle de prière femmes",
          womenSpace,
          setWomenSpace
        )}

        {renderBooleanRow(
          "Ablutions hommes",
          ablutionsHommes,
          setAblutionsHommes
        )}
        {renderBooleanRow(
          "Ablutions femmes",
          ablutionsFemmes,
          setAblutionsFemmes
        )}

        {renderBooleanRow("Cours d'arabe", coursArabe, setCoursArabe)}
        {renderBooleanRow("Cours d'Islam", coursIslam, setCoursIslam)}
        {renderBooleanRow("Joumoua", joumoua, setJoumoua)}
        {renderBooleanRow(
          "Prêche en français",
          precheFrancais,
          setPrecheFrancais
        )}

        {renderBooleanRow(
          "Mosquée chiite (méthode Téhéran)",
          isShia,
          setIsShia
        )}

        <Text style={styles.label}>Commentaire</Text>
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
            (submitting || loadingInitial) && { opacity: 0.6 },
          ]}
          onPress={handleSubmit}
          activeOpacity={0.85}
          disabled={submitting || loadingInitial}
        >
          {submitting ? (
            <ActivityIndicator color="#1a2132" />
          ) : (
            <Text style={styles.submitButtonText}>
              {t(
                "mosquees.send_modifications",
                "Envoyer les modifications"
              )}
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
    paddingTop: 50,
    paddingHorizontal: 16,
  },
  returnButton: {
    alignSelf: "flex-start",
    backgroundColor: "#FFD700",
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 18,
    marginBottom: 12,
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
    marginBottom: 12,
  },
  content: {
    paddingBottom: 40,
  },
  infoText: {
    fontSize: 14,
    color: "#29404e",
    marginBottom: 12,
  },
  label: {
    marginTop: 8,
    marginBottom: 4,
    fontSize: 13,
    color: "#1f2933",
    fontWeight: "600",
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
    minHeight: 100,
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
  booleanRow: {
    marginTop: 10,
  },
  booleanButtons: {
    flexDirection: "row",
    marginTop: 4,
    gap: 6,
  },
  booleanChip: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#b0c4c0",
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: "#f5faf8",
  },
  booleanChipYes: {
    backgroundColor: "#16a34a",
    borderColor: "#16a34a",
  },
  booleanChipNo: {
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
    marginTop: 24,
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