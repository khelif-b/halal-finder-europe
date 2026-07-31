// app/restaurants/proposer.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Alert,
  useWindowDimensions,
} from "react-native";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";

const USER_EMAIL_KEY = "user_email";

type YesNo = "yes" | "no" | null;
type TypeRestaurant = "restaurant" | "gastro" | "snack" | "point_chaud" | null;
type DuplicateStatus = "unknown" | "checking" | "duplicate" | "ok";
type ConfianceHalal = "faible" | "moyen" | "fort" | null;

export default function ProposerRestaurantScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();

  const isTablet = screenWidth >= 768;

  const [nom, setNom] = useState("");
  const [adresse, setAdresse] = useState("");
  const [codePostal, setCodePostal] = useState("");
  const [ville, setVille] = useState("");
  const [type, setType] = useState<TypeRestaurant>(null);
  const [halal, setHalal] = useState<YesNo>(null);
  const [alcool, setAlcool] = useState<YesNo>(null);
  const [certifie, setCertifie] = useState<YesNo>(null);
  const [certificateur, setCertificateur] = useState("");
  const [dateValidite, setDateValidite] = useState("");
  const [porc, setPorc] = useState<YesNo>(null);
  const [sallePriere, setSallePriere] = useState<YesNo>(null);

  const [tel, setTel] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [siteWeb, setSiteWeb] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [duplicateStatus, setDuplicateStatus] =
    useState<DuplicateStatus>("unknown");

  const [confianceHalal, setConfianceHalal] = useState<ConfianceHalal>(null);

  const SUCCESS_ROUTE = "/restaurants";

  useEffect(() => {
    const nomTrim = nom.trim();
    const villeNorm = ville.trim().toLowerCase();

    if (nomTrim.length < 2 || villeNorm.length < 2) {
      setDuplicateStatus("unknown");
      return;
    }

    let cancelled = false;

    const checkDuplicate = async () => {
      try {
        setDuplicateStatus("checking");

        const qRestos = query(
          collection(db, "restaurants"),
          where("nom", "==", nomTrim),
          where("ville", "==", villeNorm)
        );

        const qProps = query(
          collection(db, "restaurantProposals"),
          where("nom", "==", nomTrim),
          where("ville", "==", villeNorm)
        );

        const [snapR, snapP] = await Promise.all([
          getDocs(qRestos),
          getDocs(qProps),
        ]);

        if (cancelled) return;

        if (!snapR.empty || !snapP.empty) {
          setDuplicateStatus("duplicate");
        } else {
          setDuplicateStatus("ok");
        }
      } catch (e) {
        if (!cancelled) {
          setDuplicateStatus("unknown");
        }
      }
    };

    checkDuplicate();

    return () => {
      cancelled = true;
    };
  }, [nom, ville]);

  const handleSubmit = async () => {
    if (isSubmitting) return;

    if (!nom || !adresse || !codePostal || !ville || !type) {
      Alert.alert(
        t("restaurants.propose_error_title"),
        t("restaurants.propose_error_missing")
      );
      return;
    }

    if (halal !== "yes") {
      Alert.alert(
        t("restaurants.propose_error_title"),
        t(
          "restaurants.propose_error_not_halal",
          "Application uniquement pour les restaurants halal."
        )
      );
      return;
    }

    if (duplicateStatus === "duplicate") {
      Alert.alert(
        t("restaurants.propose_error_title"),
        t(
          "restaurants.propose_error_already_exists",
          "Un restaurant avec le même nom et la même ville existe déjà ou est en attente de validation."
        )
      );
      return;
    }

    try {
      setIsSubmitting(true);

      const nomTrim = nom.trim();
      const adresseTrim = adresse.trim();
      const cpTrim = codePostal.trim();
      const villeNorm = ville.trim().toLowerCase();

      const q = query(
        collection(db, "restaurantProposals"),
        where("nom", "==", nomTrim),
        where("codePostal", "==", cpTrim),
        where("ville", "==", villeNorm)
      );
      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        Alert.alert(
          t("restaurants.propose_error_title"),
          t(
            "restaurants.propose_error_already_exists",
            "Un restaurant avec le même nom, code postal et ville existe déjà dans les propositions."
          )
        );
        return;
      }

      const storedEmail = await AsyncStorage.getItem(USER_EMAIL_KEY);
      const userEmail = storedEmail ?? null;

      // Construire l'adresse complète pour géocoding
      const addressParts = [
        adresseTrim,
        cpTrim,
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
          console.warn("Erreur geocoding nouvelle proposition:", geoErr);
        }
      }

      await addDoc(collection(db, "restaurantProposals"), {
        nom: nomTrim,
        adresse: adresseTrim,
        codePostal: cpTrim,
        ville: villeNorm,
        type,
        halal,
        alcool,
        certifie,
        certificateur: certificateur || "",
        dateValidite: dateValidite || "",
        porc,
        sallePriere,
        tel: tel || "",
        cuisine: cuisine || "",
        site_web: siteWeb || "",
        userUid: null,
        userEmail,
        createdAt: serverTimestamp(),

        halal_status:
          halal === "yes" ? "oui" : halal === "no" ? "non" : "inconnu",
        alcool_status:
          alcool === "yes" ? "oui" : alcool === "no" ? "non" : "inconnu",
        porc_status:
          porc === "yes" ? "oui" : porc === "no" ? "non" : "inconnu",
        salle_priere:
          sallePriere === "yes"
            ? "oui"
            : sallePriere === "no"
            ? "non"
            : "inconnu",
        certifie_status:
          certifie === "yes"
            ? "certifie"
            : certifie === "no"
            ? "non"
            : "inconnu",

        organisme: certificateur || null,
        halal_confiance: confianceHalal,

        // Coordonnées géocodées pour la proposition
        latitude_proposal: geocodedLat,
        longitude_proposal: geocodedLng,
        geocodedAddress_proposal: fullAddress || null,
      });

      Alert.alert(
        t("restaurants.propose_success_title"),
        t("restaurants.propose_success_message"),
        [
          {
            text: t("common.confirm", "OK"),
            onPress: () => router.replace(SUCCESS_ROUTE),
          },
        ]
      );
    } catch (e) {
      Alert.alert(
        t("restaurants.propose_error_title"),
        t(
          "restaurants.propose_error_generic",
          "Erreur lors de l'enregistrement de la proposition."
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChangeHalal = (value: YesNo) => {
    if (value === "no") {
      Alert.alert(
        t("restaurants.propose_error_title"),
        t(
          "restaurants.propose_error_not_halal",
          "Application uniquement pour les restaurants halal."
        )
      );
      return;
    }
    setHalal(value);
  };

  const renderYesNo = (
    label: string,
    value: YesNo,
    setValue: (v: YesNo) => void,
    required?: boolean
  ) => {
    return (
      <View style={styles.fieldContainer}>
        <View style={styles.yesNoRow}>
          <Text style={styles.label}>
            {label}
            {required && <Text style={styles.required}> *</Text>}
          </Text>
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
                {t("restaurants.yes")}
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
                {t("restaurants.no")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.radioOption,
                value === null && styles.radioOptionSelectedNC,
              ]}
              onPress={() => setValue(null)}
            >
              <Text
                style={[
                  styles.radioText,
                  value === null && styles.radioTextSelected,
                ]}
              >
                N/C
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const renderConfianceChip = (value: ConfianceHalal, label: string) => (
    <TouchableOpacity
      key={label}
      style={[
        styles.typeOption,
        confianceHalal === value && styles.typeOptionSelected,
      ]}
      onPress={() => setConfianceHalal(value)}
    >
      <Text
        style={[
          styles.typeText,
          confianceHalal === value && styles.typeTextSelected,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  const renderTypeButton = (id: TypeRestaurant, label: string) => {
    return (
      <TouchableOpacity
        style={[
          styles.typeOption,
          type === id && styles.typeOptionSelected,
        ]}
        onPress={() => setType(id)}
      >
        <Text
          style={[
            styles.typeText,
            type === id && styles.typeTextSelected,
          ]}
        >
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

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
        <Text style={styles.title}>{t("restaurants.propose_title")}</Text>

        {duplicateStatus === "duplicate" && (
          <View style={styles.duplicateBanner}>
            <Text style={styles.duplicateTitle}>
              Ce restaurant existe déjà
            </Text>
            <Text style={styles.duplicateText}>
              Un restaurant avec le même nom et la même ville est déjà
              présent dans la base ou en attente de validation.
            </Text>
          </View>
        )}

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>
            {t("restaurants.name")}
            <Text style={styles.required}> *</Text>
          </Text>
          <TextInput
            style={styles.input}
            value={nom}
            onChangeText={setNom}
            placeholder={t("restaurants.name_placeholder")}
          />
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>
            {t("restaurants.suggest_form_cuisine_label")}
          </Text>
          <TextInput
            style={styles.input}
            value={cuisine}
            onChangeText={setCuisine}
            placeholder={t(
              "restaurants.suggest_form_cuisine_placeholder",
              "Burger, Pizza, Indien..."
            )}
          />
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>
            {t("restaurants.address")}
            <Text style={styles.required}> *</Text>
          </Text>
          <TextInput
            style={styles.input}
            value={adresse}
            onChangeText={setAdresse}
            placeholder={t("restaurants.address_placeholder")}
          />
        </View>

        <View style={styles.fieldRow}>
          <View style={[styles.fieldContainer, { flex: 1, marginRight: 8 }]}>
            <Text style={styles.label}>
              {t("restaurants.postal_code")}
              <Text style={styles.required}> *</Text>
            </Text>
            <TextInput
              style={styles.input}
              value={codePostal}
              onChangeText={setCodePostal}
              keyboardType="number-pad"
              placeholder={t(
                "restaurants.postal_code_placeholder",
                "75001"
              )}
            />
          </View>
          <View style={[styles.fieldContainer, { flex: 1, marginLeft: 8 }]}>
            <Text style={styles.label}>
              {t("restaurants.city")}
              <Text style={styles.required}> *</Text>
            </Text>
            <TextInput
              style={styles.input}
              value={ville}
              onChangeText={setVille}
              placeholder={t("restaurants.city_placeholder")}
            />
          </View>
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>
            {t("restaurants.suggest_form_phone_label")}
          </Text>
          <TextInput
            style={styles.input}
            value={tel}
            onChangeText={setTel}
            placeholder={t(
              "restaurants.suggest_form_phone_placeholder",
              "01 23 45 67 89"
            )}
            keyboardType="phone-pad"
          />
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>
            {t("restaurants.suggest_form_website_label")}
          </Text>
          <TextInput
            style={styles.input}
            value={siteWeb}
            onChangeText={setSiteWeb}
            placeholder={t(
              "restaurants.suggest_form_website_placeholder",
              "https://exemple.com"
            )}
            autoCapitalize="none"
          />
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>
            {t("restaurants.type")}
            <Text style={styles.required}> *</Text>
          </Text>
          <View style={styles.typeRow}>
            {renderTypeButton("gastro", t("restaurants.types.gastro"))}
            {renderTypeButton(
              "restaurant",
              t("restaurants.types.restaurant")
            )}
          </View>
          <View style={styles.typeRow}>
            {renderTypeButton("snack", t("restaurants.types.snack"))}
            {renderTypeButton(
              "point_chaud",
              t("restaurants.types.point_chaud")
            )}
          </View>
        </View>

        {renderYesNo(
          t("restaurants.filter_halal"),
          halal,
          handleChangeHalal,
          true
        )}
        {renderYesNo(t("restaurants.filter_alcohol"), alcool, setAlcool)}
        {renderYesNo(t("restaurants.filter_pork"), porc, setPorc)}
        {renderYesNo(
          t("restaurants.suggest_form_terrace_label"),
          sallePriere,
          setSallePriere
        )}
        {renderYesNo(
          t("restaurants.filter_certified"),
          certifie,
          setCertifie
        )}

        {certifie === "yes" && (
          <>
            <View style={styles.fieldContainer}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text style={[styles.label, { marginBottom: 0 }]}>
                  Organisme
                </Text>
                <TextInput
                  style={[styles.input, { flex: 1, marginLeft: 8 }]}
                  value={certificateur}
                  onChangeText={setCertificateur}
                  placeholder="AVS, ARGML..."
                />
              </View>
            </View>

            <View style={styles.fieldContainer}>
              <Text style={styles.label}>
                {t("restaurants.certification_valid_until")}
              </Text>
              <TextInput
                style={styles.input}
                value={dateValidite}
                onChangeText={setDateValidite}
                placeholder={t(
                  "restaurants.certification_valid_until_placeholder",
                  "2025-12-31"
                )}
              />
            </View>
          </>
        )}

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Confiance</Text>
          <View style={styles.typeRow}>
            {renderConfianceChip("faible", "Faible")}
            {renderConfianceChip("moyen", "Moyen")}
          </View>
          <View style={styles.typeRow}>
            {renderConfianceChip("fort", "Fort")}
            {renderConfianceChip(null, "N/C")}
          </View>
        </View>

        <View style={styles.buttonsRow}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => router.replace(SUCCESS_ROUTE)}
          >
            <Text style={styles.cancelButtonText}>
              {t("common.cancel")}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.submitButton,
              (isSubmitting ||
                duplicateStatus === "duplicate" ||
                duplicateStatus === "checking") && { opacity: 0.6 },
            ]}
            onPress={handleSubmit}
            disabled={
              isSubmitting ||
              duplicateStatus === "duplicate" ||
              duplicateStatus === "checking"
            }
          >
            <Text style={styles.submitButtonText}>
              {isSubmitting
                ? t("restaurants.propose_submitting", "Envoi...")
                : t("restaurants.propose_submit")}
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
  duplicateBanner: {
    backgroundColor: "#FFEB3B",
    borderLeftWidth: 4,
    borderLeftColor: "#D32F2F",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  duplicateTitle: {
    color: "#D32F2F",
    fontWeight: "bold",
    marginBottom: 2,
  },
  duplicateText: {
    color: "#5D4037",
    fontSize: 13,
  },
  fieldContainer: {
    marginBottom: 8,
  },
  fieldRow: {
    flexDirection: "row",
    marginBottom: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  required: {
    color: "#d32f2f",
    fontWeight: "800",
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
  typeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  typeOption: {
    flex: 1,
    marginHorizontal: 3,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#379e66",
    alignItems: "center",
    backgroundColor: "#ffffff",
  },
  typeOptionSelected: {
    backgroundColor: "#379e66",
  },
  typeText: {
    fontSize: 13,
    color: "#379e66",
    fontWeight: "600",
  },
  typeTextSelected: {
    color: "#ffffff",
  },
  yesNoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  radioRow: {
    flexDirection: "row",
  },
  radioOption: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#379e66",
    marginLeft: 8,
    backgroundColor: "#ffffff",
  },
  radioOptionSelectedYes: {
    backgroundColor: "#16a34a",
    borderColor: "#16a34a",
  },
  radioOptionSelectedNo: {
    backgroundColor: "#b91c1c",
    borderColor: "#b91c1c",
  },
  radioOptionSelectedNC: {
    backgroundColor: "#6b7280",
    borderColor: "#6b7280",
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
    marginTop: 12,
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