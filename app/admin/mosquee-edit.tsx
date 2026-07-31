// app/admin/mosquee-edit.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  useWindowDimensions,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { isCurrentUserAdmin } from "@scripts/adminAccess";



const yesNoFromBool = (val: boolean | null | undefined): string => {
  if (val === true) return "oui";
  if (val === false) return "non";
  return "";
};

const parseYesNo = (value: string): boolean | null => {
  const v = value.trim().toLowerCase();
  if (v === "oui" || v === "yes" || v === "true" || v === "1") return true;
  if (v === "non" || v === "no" || v === "false" || v === "0") return false;
  return null;
};

const toNumberOrNull = (v: string): number | null => {
  const t = v.trim();
  if (!t) return null;
  const n = Number(t.replace(",", "."));
  return isNaN(n) ? null : n;
};

export default function MosqueeEditScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [nom, setNom] = useState("");
  const [adresse, setAdresse] = useState("");
  const [codepostal, setCodepostal] = useState("");
  const [ville, setVille] = useState("");
  const [tel, setTel] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [liveUrl, setLiveUrl] = useState("");

  const [capacity, setCapacity] = useState("");
  const [surfaceM2, setSurfaceM2] = useState("");

  const [menSpace, setMenSpace] = useState("");
  const [womenSpace, setWomenSpace] = useState("");
  const [ablutionsHommes, setAblutionsHommes] = useState("");
  const [ablutionsFemmes, setAblutionsFemmes] = useState("");

  const [coursArabe, setCoursArabe] = useState("");
  const [coursIslam, setCoursIslam] = useState("");
  const [joumoua, setJoumoua] = useState("");
  const [precheFrancais, setPrecheFrancais] = useState("");

  const [isShiaText, setIsShiaText] = useState("");

  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  useEffect(() => {
    const init = async () => {
      const ok = await isCurrentUserAdmin();
      setIsAdmin(ok);
      if (!ok) {
        setLoading(false);
        return;
      }

      if (!id) {
        setLoading(false);
        return;
      }

      try {
        const ref = doc(db, "mosquees", String(id));
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const data = snap.data() as any;

          setNom(data.nom || data.name || "");
          setAdresse(data.adresse || data.address || "");
          setCodepostal(
            data.codepostal || data.codePostal || data.postcode || ""
          );
          setVille(data.ville || data.city || "");
          setTel(data.tel || data.phone || "");
          setWebsiteUrl(data.website_url || data.websiteUrl || "");
          setLiveUrl(data.live_url || "");

          const cap = data.capacity ?? null;
          const surf = data.surface_m2 ?? null;
          setCapacity(
            cap !== null && cap !== undefined ? String(cap) : ""
          );
          setSurfaceM2(
            surf !== null && surf !== undefined ? String(surf) : ""
          );

          setMenSpace(yesNoFromBool(data.men_space ?? null));
          setWomenSpace(
            yesNoFromBool(
              data.salleprierefemme ??
                data.sallePriereFemme ??
                data.women_space ??
                null
            )
          );
          setAblutionsHommes(
            yesNoFromBool(data.ablutions_hommes ?? null)
          );
          setAblutionsFemmes(
            yesNoFromBool(data.ablutions_femmes ?? null)
          );
          setCoursArabe(yesNoFromBool(data.cours_arabe ?? null));
          setCoursIslam(yesNoFromBool(data.cours_islam ?? null));
          setJoumoua(yesNoFromBool(data.joumoua ?? null));
          setPrecheFrancais(
            yesNoFromBool(data.preche_francais ?? null)
          );

          setIsShiaText(yesNoFromBool(data.is_shia ?? null));
        } else {
          Alert.alert("Erreur", "Mosquée introuvable.");
          router.back();
        }
      } catch (e) {
        console.error("Erreur chargement mosquée:", e);
        Alert.alert("Erreur", "Impossible de charger cette mosquée.");
        router.back();
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [id, router]);

  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    try {
      const ref = doc(db, "mosquees", String(id));

      const menSpaceBool = parseYesNo(menSpace);
      const womenSpaceBool = parseYesNo(womenSpace);
      const ablHBool = parseYesNo(ablutionsHommes);
      const ablFBool = parseYesNo(ablutionsFemmes);
      const coursArabeBool = parseYesNo(coursArabe);
      const coursIslamBool = parseYesNo(coursIslam);
      const joumouaBool = parseYesNo(joumoua);
      const precheFrBool = parseYesNo(precheFrancais);
      const isShiaBool = parseYesNo(isShiaText);

      const capacityNum = toNumberOrNull(capacity);
      const surfaceNum = toNumberOrNull(surfaceM2);

      await updateDoc(ref, {
        nom: nom.trim(),
        adresse: adresse.trim(),
        codepostal: codepostal.trim(),
        ville: ville.trim(),
        tel: tel.trim(),
        salleprierefemme: womenSpaceBool,
        website_url: websiteUrl.trim(),

        name: nom.trim(),
        address: adresse.trim(),
        postcode: codepostal.trim(),
        city: ville.trim(),
        phone: tel.trim(),
        women_space: womenSpaceBool,
        men_space: menSpaceBool,
        ablutions_hommes: ablHBool,
        ablutions_femmes: ablFBool,
        capacity: capacityNum,
        surface_m2: surfaceNum,
        cours_arabe: coursArabeBool,
        cours_islam: coursIslamBool,
        joumoua: joumouaBool,
        preche_francais: precheFrBool,

        is_shia: isShiaBool,

        live_url: liveUrl.trim() || null,
      });

      Alert.alert(
        "Enregistré",
        "Les informations de la mosquée ont été mises à jour.",
        [{ text: "OK", onPress: () => router.back() }]
      );
    } catch (e) {
      console.error("Erreur mise à jour mosquée:", e);
      Alert.alert("Erreur", "Impossible de mettre à jour cette mosquée.");
    } finally {
      setSaving(false);
    }
  };

  if (isAdmin === null || loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#379e66" />
        <Text style={styles.loadingText}>Chargement de la mosquée...</Text>
      </View>
    );
  }

  if (!isAdmin) {
    return (
      <View style={styles.centered}>
        <Text style={styles.loadingText}>
          Connexion requise pour accéder à l'administration
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.pageContainer}>
      <ScrollView contentContainerStyle={styles.scrollOuter}>
        <View
          style={[
            styles.scrollContent,
            isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
          ]}
        >
          <Text style={styles.title}>Modifier la mosquée</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Nom</Text>
            <TextInput
              style={styles.input}
              value={nom}
              onChangeText={setNom}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Adresse</Text>
            <TextInput
              style={styles.input}
              value={adresse}
              onChangeText={setAdresse}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.field, styles.flexHalf]}>
              <Text style={styles.label}>Code postal</Text>
              <TextInput
                style={styles.input}
                value={codepostal}
                onChangeText={setCodepostal}
                keyboardType="number-pad"
              />
            </View>
            <View style={[styles.field, styles.flexHalf]}>
              <Text style={styles.label}>Ville</Text>
              <TextInput
                style={styles.input}
                value={ville}
                onChangeText={setVille}
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Téléphone</Text>
            <TextInput
              style={styles.input}
              value={tel}
              onChangeText={setTel}
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Site internet</Text>
            <TextInput
              style={styles.input}
              value={websiteUrl}
              onChangeText={setWebsiteUrl}
              autoCapitalize="none"
              keyboardType="url"
              placeholder="https://..."
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Lien live (YouTube, etc.)</Text>
            <TextInput
              style={styles.input}
              value={liveUrl}
              onChangeText={setLiveUrl}
              autoCapitalize="none"
              keyboardType="url"
              placeholder="https://youtube.com/..."
            />
          </View>

          <Text style={styles.sectionTitle}>Capacité / Surface</Text>
          <View style={styles.field}>
            <Text style={styles.label}>Capacité (nombre)</Text>
            <TextInput
              style={styles.input}
              value={capacity}
              onChangeText={setCapacity}
              keyboardType="numeric"
              placeholder="Ex : 300"
            />
          </View>
          <View style={styles.field}>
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
          <View style={styles.field}>
            <Text style={styles.label}>Salle de prière hommes (oui/non)</Text>
            <TextInput
              style={styles.input}
              value={menSpace}
              onChangeText={setMenSpace}
              autoCapitalize="none"
              placeholder="oui / non"
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Salle de prière femmes (oui/non)</Text>
            <TextInput
              style={styles.input}
              value={womenSpace}
              onChangeText={setWomenSpace}
              autoCapitalize="none"
              placeholder="oui / non"
            />
          </View>

          <Text style={styles.sectionTitle}>Ablutions</Text>
          <View style={styles.field}>
            <Text style={styles.label}>Ablutions hommes (oui/non)</Text>
            <TextInput
              style={styles.input}
              value={ablutionsHommes}
              onChangeText={setAblutionsHommes}
              autoCapitalize="none"
              placeholder="oui / non"
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Ablutions femmes (oui/non)</Text>
            <TextInput
              style={styles.input}
              value={ablutionsFemmes}
              onChangeText={setAblutionsFemmes}
              autoCapitalize="none"
              placeholder="oui / non"
            />
          </View>

          <Text style={styles.sectionTitle}>Activités</Text>
          <View style={styles.field}>
            <Text style={styles.label}>Cours d'arabe (oui/non)</Text>
            <TextInput
              style={styles.input}
              value={coursArabe}
              onChangeText={setCoursArabe}
              autoCapitalize="none"
              placeholder="oui / non"
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Cours d'Islam (oui/non)</Text>
            <TextInput
              style={styles.input}
              value={coursIslam}
              onChangeText={setCoursIslam}
              autoCapitalize="none"
              placeholder="oui / non"
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Joumoua (oui/non)</Text>
            <TextInput
              style={styles.input}
              value={joumoua}
              onChangeText={setJoumoua}
              autoCapitalize="none"
              placeholder="oui / non"
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Prêche en français (oui/non)</Text>
            <TextInput
              style={styles.input}
              value={precheFrancais}
              onChangeText={setPrecheFrancais}
              autoCapitalize="none"
              placeholder="oui / non"
            />
          </View>

          <Text style={styles.sectionTitle}>Type de mosquée</Text>
          <View style={styles.field}>
            <Text style={styles.label}>Mosquée chiite (oui/non)</Text>
            <TextInput
              style={styles.input}
              value={isShiaText}
              onChangeText={setIsShiaText}
              autoCapitalize="none"
              placeholder="oui / non"
            />
          </View>

          <View style={styles.buttonsRow}>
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
    </View>
  );
}

const styles = StyleSheet.create({
  pageContainer: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
  },
  scrollOuter: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 30,
  },
  scrollContent: {
    flexGrow: 1,
  },
  centered: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 15,
    color: "#555",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#2d3352",
    textAlign: "center",
    marginBottom: 16,
  },
  field: {
    marginBottom: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#3E2723",
    marginTop: 16,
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
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  flexHalf: {
    flex: 1,
    marginRight: 6,
  },
  buttonsRow: {
    flexDirection: "row",
    marginTop: 20,
    justifyContent: "space-between",
  },
  button: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 24,
    alignItems: "center",
    marginHorizontal: 4,
  },
  cancelButton: {
    backgroundColor: "#ccc",
  },
  saveButton: {
    backgroundColor: "#379e66",
  },
  buttonText: {
    color: "#181c24",
    fontWeight: "700",
  },
});
