// app/admin/restaurant-edit.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { db } from "@/firebaseConfig";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { isCurrentUserAdmin } from "@scripts/adminAccess";



type ConfianceHalal = "auto-declare" | "verifie-admin" | "organisme" | "";

interface Restaurant {
  id: string;
  nom: string;
  adresse?: string;
  codePostal?: string;
  ville: string;
  pays?: string;
  type?: string;
  typeCuisine?: string;
  tel?: string | null;
  site_web?: string | null;
  halal?: boolean;
  alcool?: boolean;
  porc?: boolean;
  sallePriere?: boolean | null;
  certifie?: boolean;
  certificateur?: string;
  dateValidite?: string;
  confianceHalal?: ConfianceHalal;
}

export default function RestaurantEditScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const id = params.id as string | undefined;

  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);

  const [nom, setNom] = useState("");
  const [adresse, setAdresse] = useState("");
  const [codePostal, setCodePostal] = useState("");
  const [ville, setVille] = useState("");
  const [pays, setPays] = useState("");
  const [type, setType] = useState("");
  const [typeCuisine, setTypeCuisine] = useState("");
  const [tel, setTel] = useState("");
  const [siteWeb, setSiteWeb] = useState("");

  const [alcool, setAlcool] = useState<boolean | null>(null);
  const [porc, setPorc] = useState<boolean | null>(null);
  const [terrasse, setTerrasse] = useState<boolean | null>(null);

  const [confianceHalal, setConfianceHalal] = useState<ConfianceHalal>("");
  const [organisme, setOrganisme] = useState("");
  const [dateValidite, setDateValidite] = useState("");

  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  useEffect(() => {
    const init = async () => {
      try {
        const ok = await isCurrentUserAdmin();
        setIsAdmin(ok);
        if (!ok) {
          setLoading(false);
          return;
        }

        if (!id) {
          Alert.alert("Erreur", "Identifiant de restaurant manquant.");
          setLoading(false);
          return;
        }

        const ref = doc(db, "restaurants", id);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          Alert.alert("Erreur", "Restaurant introuvable.");
          setLoading(false);
          return;
        }

        const data = snap.data() as any;

        const alcoolVal: boolean | null =
          typeof data.alcool === "boolean" ? data.alcool : null;
        const porcVal: boolean | null =
          typeof data.porc === "boolean" ? data.porc : null;

        const terrasseVal: boolean | null =
          typeof data.sallePriere === "boolean"
            ? data.sallePriere
            : data.salle_priere === "oui"
            ? true
            : data.salle_priere === "non"
            ? false
            : null;

        const confiance: ConfianceHalal =
          (data.confianceHalal as ConfianceHalal) ||
          (data.certifie ? "organisme" : "") ||
          "";

        const rest: Restaurant = {
          id: snap.id,
          nom: data.nom || "",
          adresse: data.adresse || "",
          codePostal: data.code_postal || data.codepostal || "",
          ville: data.ville || "",
          pays: data.pays || "",
          type: data.type || "",
          typeCuisine: data.typeCuisine || "",
          tel: data.tel || data.telephone || null,
          site_web: data.site_web ?? null,
          halal: data.halal ?? undefined,
          alcool: alcoolVal ?? undefined,
          porc: porcVal ?? undefined,
          sallePriere: terrasseVal,
          certifie: data.certifie ?? undefined,
          certificateur: data.certificateur || data.halal_certifie_par || "",
          dateValidite: data.dateValidite || data.halal_dernier_controle || "",
          confianceHalal: confiance,
        };

        setRestaurant(rest);

        setNom(rest.nom);
        setAdresse(rest.adresse || "");
        setCodePostal(rest.codePostal || "");
        setVille(rest.ville);
        setPays(rest.pays || "");
        setType(rest.type || "");
        setTypeCuisine(rest.typeCuisine || "");
        setTel(rest.tel || "");
        setSiteWeb(rest.site_web || "");

        setAlcool(rest.alcool ?? null);
        setPorc(rest.porc ?? null);
        setTerrasse(rest.sallePriere ?? null);

        setConfianceHalal(rest.confianceHalal || "");
        setOrganisme(rest.certificateur || "");
        setDateValidite(rest.dateValidite || "");
      } catch (e) {
        console.error("Erreur chargement restaurant:", e);
        Alert.alert("Erreur", "Impossible de charger ce restaurant.");
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [id]);

  const handleSave = async () => {
    if (!restaurant) return;
    setSaving(true);
    try {
      const ref = doc(db, "restaurants", restaurant.id);

      let sallePriereValue: boolean | null = terrasse;
      let sallePriereString: string | null = null;
      if (terrasse === true) sallePriereString = "oui";
      else if (terrasse === false) sallePriereString = "non";

      await updateDoc(ref, {
        nom,
        adresse,
        code_postal: codePostal,
        ville,
        pays,
        type,
        typeCuisine,
        tel,
        site_web: siteWeb || null,
        alcool: alcool,
        porc: porc,
        sallePriere: sallePriereValue,
        salle_priere: sallePriereString,
        confianceHalal: confianceHalal || null,
        certifie: confianceHalal === "organisme" ? true : false,
        certificateur: organisme,
        halal_certifie_par: organisme,
        dateValidite,
        halal_dernier_controle: dateValidite,
      });

      Alert.alert("Succès", "Restaurant mis à jour.", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (e) {
      console.error("Erreur update restaurant:", e);
      Alert.alert("Erreur", "Impossible de mettre à jour ce restaurant.");
    } finally {
      setSaving(false);
    }
  };

  const renderYesNoButtons = (
    label: string,
    value: boolean | null,
    setValue: (v: boolean | null) => void
  ) => {
    return (
      <View style={{ marginTop: 12 }}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.yesNoRow}>
          <TouchableOpacity
            style={[
              styles.yesNoButton,
              value === true && styles.yesNoButtonActive,
            ]}
            onPress={() => setValue(true)}
          >
            <Text
              style={[
                styles.yesNoText,
                value === true && styles.yesNoTextActive,
              ]}
            >
              Oui
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.yesNoButton,
              value === false && styles.yesNoButtonActive,
            ]}
            onPress={() => setValue(false)}
          >
            <Text
              style={[
                styles.yesNoText,
                value === false && styles.yesNoTextActive,
              ]}
            >
              Non
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.yesNoButton,
              value === null && styles.yesNoButtonActive,
            ]}
            onPress={() => setValue(null)}
          >
            <Text
              style={[
                styles.yesNoText,
                value === null && styles.yesNoTextActive,
              ]}
            >
              N/C
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (isAdmin === null || loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4CAF50" />
      </View>
    );
  }

  if (!isAdmin) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>
          Connexion requise pour accéder à l'administration
        </Text>
      </View>
    );
  }

  if (!restaurant) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Restaurant introuvable.</Text>
        <TouchableOpacity style={styles.button} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.outerContent}>
      <View
        style={[
          styles.container,
          isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
        ]}
      >
        <Text style={styles.title}>Édition du restaurant</Text>
        <Text style={styles.idText}>ID: {restaurant.id}</Text>

        <Text style={styles.label}>Nom</Text>
        <TextInput
          style={styles.input}
          value={nom}
          onChangeText={setNom}
          placeholder="Nom du restaurant"
        />

        <Text style={styles.label}>Adresse</Text>
        <TextInput
          style={styles.input}
          value={adresse}
          onChangeText={setAdresse}
          placeholder="Adresse"
        />

        <Text style={styles.label}>Code postal</Text>
        <TextInput
          style={styles.input}
          value={codePostal}
          onChangeText={setCodePostal}
          placeholder="Code postal"
        />

        <Text style={styles.label}>Ville</Text>
        <TextInput
          style={styles.input}
          value={ville}
          onChangeText={setVille}
          placeholder="Ville"
        />

        <Text style={styles.label}>Pays</Text>
        <TextInput
          style={styles.input}
          value={pays}
          onChangeText={setPays}
          placeholder="Pays"
        />

        <Text style={styles.label}>Type de restaurant</Text>
        <TextInput
          style={styles.input}
          value={type}
          onChangeText={setType}
          placeholder="Ex : Rapide, Traditionnel…"
        />

        <Text style={styles.label}>Type de cuisine</Text>
        <TextInput
          style={styles.input}
          value={typeCuisine}
          onChangeText={setTypeCuisine}
          placeholder="Ex : Turc, Indo‑Pak, Marocain…"
        />

        <Text style={styles.label}>Téléphone</Text>
        <TextInput
          style={styles.input}
          value={tel}
          onChangeText={setTel}
          placeholder="Téléphone"
          keyboardType="phone-pad"
        />

        <Text style={styles.label}>Site internet</Text>
        <TextInput
          style={styles.input}
          value={siteWeb}
          onChangeText={setSiteWeb}
          placeholder="https://..."
          autoCapitalize="none"
        />

        {renderYesNoButtons("Présence de porc", porc, setPorc)}
        {renderYesNoButtons("Présence d'alcool", alcool, setAlcool)}
        {renderYesNoButtons("Présence d'une terrasse", terrasse, setTerrasse)}

        <Text style={[styles.label, { marginTop: 16 }]}>Confiance halal</Text>
        <View style={styles.confianceRow}>
          <TouchableOpacity
            style={[
              styles.confianceButton,
              confianceHalal === "auto-declare" && styles.confianceButtonActive,
            ]}
            onPress={() => setConfianceHalal("auto-declare")}
          >
            <Text
              style={[
                styles.confianceText,
                confianceHalal === "auto-declare" && styles.confianceTextActive,
              ]}
            >
              Auto‑déclaré
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.confianceButton,
              confianceHalal === "verifie-admin" &&
                styles.confianceButtonActive,
            ]}
            onPress={() => setConfianceHalal("verifie-admin")}
          >
            <Text
              style={[
                styles.confianceText,
                confianceHalal === "verifie-admin" &&
                  styles.confianceTextActive,
              ]}
            >
              Vérifié admin
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.confianceButton,
              confianceHalal === "organisme" && styles.confianceButtonActive,
            ]}
            onPress={() => setConfianceHalal("organisme")}
          >
            <Text
              style={[
                styles.confianceText,
                confianceHalal === "organisme" && styles.confianceTextActive,
              ]}
            >
              Organisme
            </Text>
          </TouchableOpacity>
        </View>

        {confianceHalal === "organisme" && (
          <>
            <Text style={styles.label}>Organisme</Text>
            <TextInput
              style={styles.input}
              value={organisme}
              onChangeText={setOrganisme}
              placeholder="Nom de l'organisme"
            />

            <Text style={styles.label}>Date de validité</Text>
            <TextInput
              style={styles.input}
              value={dateValidite}
              onChangeText={setDateValidite}
              placeholder="Ex : 2025-12-31"
            />
          </>
        )}

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={() => router.back()}
            disabled={saving}
          >
            <Text style={styles.buttonText}>Annuler</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.saveButton]}
            onPress={handleSave}
            disabled={saving}
          >
            <Text style={styles.buttonText}>
              {saving ? "Enregistrement..." : "Enregistrer"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  outerContent: {
    backgroundColor: "rgb(222,241,237)",
    padding: 16,
    paddingBottom: 40,
  },
  container: {
    backgroundColor: "rgb(222,241,237)",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    color: "#2d3352",
    marginBottom: 12,
  },
  idText: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginTop: 10,
    marginBottom: 4,
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#379e66",
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
  },
  yesNoRow: {
    flexDirection: "row",
    gap: 8,
  },
  yesNoButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#379e66",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  yesNoButtonActive: {
    backgroundColor: "#379e66",
  },
  yesNoText: {
    color: "#379e66",
    fontWeight: "600",
  },
  yesNoTextActive: {
    color: "#fff",
  },
  confianceRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  confianceButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#379e66",
    backgroundColor: "#fff",
  },
  confianceButtonActive: {
    backgroundColor: "#379e66",
  },
  confianceText: {
    color: "#379e66",
    fontSize: 12,
    fontWeight: "600",
  },
  confianceTextActive: {
    color: "#fff",
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 24,
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    minWidth: 120,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#B0BEC5",
  },
  saveButton: {
    backgroundColor: "#4CAF50",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
});
