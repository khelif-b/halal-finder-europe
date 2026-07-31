// app/mosquees/proposer.tsx
import { db } from "@/firebaseConfig";
import { useRouter } from "expo-router";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import * as Location from "expo-location";
import {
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

type YesNo = "yes" | "no" | null;

export default function ProposerMosqueeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { setAdsEnabled } = useAds();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [postcode, setPostcode] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");

  const [capacity, setCapacity] = useState("");
  const [surfaceM2, setSurfaceM2] = useState("");

  const [menSpace, setMenSpace] = useState<YesNo>(null);
  const [womenSpace, setWomenSpace] = useState<YesNo>(null);
  const [ablutionsHommes, setAblutionsHommes] = useState<YesNo>(null);
  const [ablutionsFemmes, setAblutionsFemmes] = useState<YesNo>(null);

  const [coursArabe, setCoursArabe] = useState<YesNo>(null);
  const [coursIslam, setCoursIslam] = useState<YesNo>(null);
  const [joumoua, setJoumoua] = useState<YesNo>(null);
  const [precheFrancais, setPrecheFrancais] = useState<YesNo>(null);

  const [isShiaYesNo, setIsShiaYesNo] = useState<YesNo>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const yesLabel = t("mosquees.yes", "Oui");
  const noLabel = t("mosquees.no", "Non");

  useEffect(() => {
    setAdsEnabled(false);
  }, [setAdsEnabled]);

  const yesNoToBool = (v: YesNo): boolean | null =>
    v === "yes" ? true : v === "no" ? false : null;

  const toNumberOrNull = (v: string): number | null => {
    const tVal = v.trim();
    if (!tVal) return null;
    const n = Number(tVal.replace(",", "."));
    return isNaN(n) ? null : n;
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;

    if (!name || !address || !postcode || !city) {
      Alert.alert(
        "Formulaire incomplet",
        "Merci de renseigner au minimum le nom, l'adresse, le code postal et la ville."
      );
      return;
    }

    try {
      setIsSubmitting(true);

      const addressTrim = address.trim();
      const cpTrim = postcode.trim();
      const cityTrim = city.trim();

      const addressParts = [addressTrim, cpTrim, cityTrim, "France"].filter(
        Boolean
      );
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
          console.warn("Erreur geocoding proposition mosquée:", geoErr);
        }
      }

      await addDoc(collection(db, "mosquees_propositions"), {
        name,
        address,
        postcode,
        city,
        phone,
        website_url: websiteUrl,

        capacity: toNumberOrNull(capacity),
        surface_m2: toNumberOrNull(surfaceM2),

        men_space: yesNoToBool(menSpace),
        women_space: yesNoToBool(womenSpace),
        ablutions_hommes: yesNoToBool(ablutionsHommes),
        ablutions_femmes: yesNoToBool(ablutionsFemmes),

        cours_arabe: yesNoToBool(coursArabe),
        cours_islam: yesNoToBool(coursIslam),
        joumoua: yesNoToBool(joumoua),
        preche_francais: yesNoToBool(precheFrancais),

        is_shia: yesNoToBool(isShiaYesNo),

        statut: "en_attente",
        created_at: serverTimestamp(),

        latitude_proposal: geocodedLat,
        longitude_proposal: geocodedLng,
        geocodedAddress_proposal: fullAddress || null,
      });

      Alert.alert(
        "Merci",
        "Votre proposition de mosquée a été envoyée et sera vérifiée.",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (e) {
      console.error("Erreur enregistrement mosquée:", e);
      Alert.alert(
        "Erreur",
        "Erreur lors de l'enregistrement de la proposition."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderYesNo = (
    label: string,
    value: YesNo,
    setValue: (v: YesNo) => void
  ) => (
    <View style={styles.fieldContainer}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.radioRow}>
        <TouchableOpacity
          style={[
            styles.radioOption,
            value === "yes" && styles.radioOptionSelectedYes,
          ]}
          onPress={() => setValue("yes")}
        >
          <Text
            style={[
              styles.radioText,
              value === "yes" && styles.radioTextSelected,
            ]}
          >
            {yesLabel}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.radioOption,
            value === "no" && styles.radioOptionSelectedNo,
          ]}
          onPress={() => setValue("no")}
        >
          <Text
            style={[
              styles.radioText,
              value === "no" && styles.radioTextSelected,
            ]}
          >
            {noLabel}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.pageContainer}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: (insets.bottom || 16) + 24 },
          isTablet && {
            maxWidth: 720,
            alignSelf: "center",
            width: "100%",
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Proposer une mosquée</Text>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Nom de la mosquée</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Ex : Mosquée An-Nour"
          />
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Adresse</Text>
          <TextInput
            style={styles.input}
            value={address}
            onChangeText={setAddress}
            placeholder="Rue et numéro"
          />
        </View>

        <View style={styles.fieldRow}>
          <View style={[styles.fieldContainer, { flex: 1, marginRight: 8 }]}>
            <Text style={styles.label}>Code postal</Text>
            <TextInput
              style={styles.input}
              value={postcode}
              onChangeText={setPostcode}
              keyboardType="number-pad"
              placeholder="75001"
            />
          </View>
          <View style={[styles.fieldContainer, { flex: 1, marginLeft: 8 }]}>
            <Text style={styles.label}>Ville</Text>
            <TextInput
              style={styles.input}
              value={city}
              onChangeText={setCity}
              placeholder="Ex : Paris"
            />
          </View>
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Téléphone</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholder="Ex : 01 23 45 67 89"
          />
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Site internet</Text>
          <TextInput
            style={styles.input}
            value={websiteUrl}
            onChangeText={setWebsiteUrl}
            placeholder="https://..."
            autoCapitalize="none"
          />
        </View>

        <Text style={styles.sectionTitle}>Capacité / Surface</Text>
        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Capacité (nombre)</Text>
          <TextInput
            style={styles.input}
            value={capacity}
            onChangeText={setCapacity}
            keyboardType="numeric"
            placeholder="Ex : 300"
          />
        </View>
        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Surface (m²)</Text>
          <TextInput
            style={styles.input}
            value={surfaceM2}
            onChangeText={setSurfaceM2}
            keyboardType="numeric"
            placeholder="Ex : 250"
          />
        </View>

        <Text style={styles.sectionTitle}>Salles de prière</Text>
        {renderYesNo("Salle de prière pour hommes", menSpace, setMenSpace)}
        {renderYesNo(
          "Salle de prière pour femmes",
          womenSpace,
          setWomenSpace
        )}

        <Text style={styles.sectionTitle}>Ablutions</Text>
        {renderYesNo("Ablutions hommes", ablutionsHommes, setAblutionsHommes)}
        {renderYesNo(
          "Ablutions femmes",
          ablutionsFemmes,
          setAblutionsFemmes
        )}

        <Text style={styles.sectionTitle}>Activités</Text>
        {renderYesNo("Cours d'arabe", coursArabe, setCoursArabe)}
        {renderYesNo("Cours d'Islam", coursIslam, setCoursIslam)}
        {renderYesNo("Joumoua", joumoua, setJoumoua)}
        {renderYesNo(
          "Prêche en français",
          precheFrancais,
          setPrecheFrancais
        )}

        <Text style={styles.sectionTitle}>Type de mosquée</Text>
        {renderYesNo(
          "Mosquée chiite (méthode Téhéran)",
          isShiaYesNo,
          setIsShiaYesNo
        )}

        <View style={styles.buttonsRow}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => router.back()}
          >
            <Text style={styles.cancelButtonText}>Annuler</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.submitButton,
              isSubmitting && { opacity: 0.6 },
            ]}
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            <Text style={styles.submitButtonText}>
              {isSubmitting ? "Envoi..." : "Envoyer la proposition"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  pageContainer: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 40,
    paddingBottom: 40,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#2d3352",
    textAlign: "center",
    marginBottom: 14,
  },
  fieldContainer: {
    marginBottom: 10,
  },
  fieldRow: {
    flexDirection: "row",
    marginBottom: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#379e66",
    fontSize: 14,
  },
  sectionTitle: {
    marginTop: 16,
    marginBottom: 4,
    fontSize: 17,
    fontWeight: "700",
    color: "#3E2723",
  },
  radioRow: {
    flexDirection: "row",
    marginTop: 4,
  },
  radioOption: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#379e66",
    marginRight: 8,
    backgroundColor: "#ffffff",
  },
  radioOptionSelectedYes: {
    backgroundColor: "#379e66",
  },
  radioOptionSelectedNo: {
    backgroundColor: "#c62828",
    borderColor: "#c62828",
  },
  radioText: {
    fontSize: 13,
    color: "#379e66",
    fontWeight: "600",
  },
  radioTextSelected: {
    color: "#ffffff",
  },
  buttonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 18,
  },
  cancelButton: {
    flex: 1,
    marginRight: 8,
    backgroundColor: "#cccccc",
    paddingVertical: 10,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#333333",
    textAlign: "center",
  },
  submitButton: {
    flex: 1,
    marginLeft: 8,
    backgroundColor: "#379e66",
    paddingVertical: 10,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  submitButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#ffffff",
    textAlign: "center",
  },
});