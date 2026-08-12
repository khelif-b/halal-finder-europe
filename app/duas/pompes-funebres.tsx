// app/duas/pompes-funebres.tsx
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from "firebase/firestore";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { db } from "../../firebaseConfig";

import { Auth, onAuthStateChanged } from "firebase/auth";
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { auth }: { auth: Auth } = require("../../firebaseConfig");
import { useTranslation } from "react-i18next";
import { useAds } from "../../context/AdsContext";

type MosqueRaw = {
  name?: string;
  city?: string;
  postcode?: string;
  address?: string;
  [key: string]: any;
};

type MosqueOption = {
  id: string;
  name: string;
  city?: string;
  postcode?: string;
  address?: string;
};

const ADMIN_EMAIL = "kbeghri@gmail.com";

const parseFrDateToIso = (raw: string): string | null => {
  if (!raw) return null;
  const parts = raw.trim().split("/");
  if (parts.length !== 3) return null;
  const [jj, mm, aaaa] = parts;
  if (!jj || !mm || !aaaa) return null;
  const day = jj.padStart(2, "0");
  const month = mm.padStart(2, "0");
  const year = aaaa;
  if (year.length !== 4) return null;
  return `${year}-${month}-${day}`;
};

const computeAutoDeleteAtFromIso = (iso: string | null): Timestamp | null => {
  if (!iso) return null;
  const [yearStr, monthStr, dayStr] = iso.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  if (!year || !month || !day) return null;

  const date = new Date(Date.UTC(year, month - 1, day + 1, 0, 0, 0));
  return Timestamp.fromDate(date);
};

type UserDoc = {
  role?: string;
  email?: string;
  displayName?: string;
};

export default function PompesFunebresScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ janazaId?: string; mode?: string }>();
  const { t } = useTranslation();
  const { setAdsEnabled } = useAds();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const rawMode = params.mode;
  const editMosqueOnly = rawMode === "editMosque";

  const [janazaId, setJanazaId] = useState<string | null>(
    params.janazaId ? String(params.janazaId) : null
  );

  const [lastName, setLastName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [age, setAge] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [deathPlace, setDeathPlace] = useState("");
  const [deathDate, setDeathDate] = useState("");

  // Pompe Funèbre (nouveaux champs, tous optionnels)
  const [pfName, setPfName] = useState("");
  const [pfAddress, setPfAddress] = useState("");
  const [pfPostcode, setPfPostcode] = useState("");
  const [pfCity, setPfCity] = useState("");
  const [pfPhone, setPfPhone] = useState("");
  const [pfContactName, setPfContactName] = useState("");

  const [funerariumName, setFunerariumName] = useState("");
  const [funerariumAddress, setFunerariumAddress] = useState("");
  const [washingPlace, setWashingPlace] = useState("");
  const [washingDate, setWashingDate] = useState("");
  const [janazaMosqueId, setJanazaMosqueId] = useState<string | null>(null);
  const [janazaDate, setJanazaDate] = useState("");
  const [janazaTime, setJanazaTime] = useState("");
  const [burialPlace, setBurialPlace] = useState("");

  const [filterPostcode, setFilterPostcode] = useState("");
  const [filterCity, setFilterCity] = useState("");
  const [mosqueOptions, setMosqueOptions] = useState<MosqueOption[]>([]);
  const [loadingMosques, setLoadingMosques] = useState(true);

  const [saving, setSaving] = useState(false);
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);
  const [currentUserUid, setCurrentUserUid] = useState<string | null>(null);

  const [mosqueModalVisible, setMosqueModalVisible] = useState(false);

  useEffect(() => {
    // pas de pubs sur l'écran PF
    setAdsEnabled(false);
  }, [setAdsEnabled]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log("PF onAuthStateChanged user:", firebaseUser?.email);

      if (!firebaseUser || !firebaseUser.email) {
        console.log("PF not logged -> redirect login");
        setAllowed(false);
        router.replace("/duas/pf-login");
        return;
      }

      const emailNorm = firebaseUser.email.trim().toLowerCase();
      const isAdmin = emailNorm === ADMIN_EMAIL.toLowerCase();

      // On va chercher le rôle dans users/{uid}
      try {
        const ref = doc(db, "users", firebaseUser.uid);
        const snap = await getDoc(ref);

        if (!snap.exists()) {
          if (!isAdmin) {
            console.log("PF user doc not found -> not allowed");
            setAllowed(false);
            router.replace("/duas/pf-login");
            return;
          }
          // admin sans doc user -> autorisé
          console.log("PF admin without user doc -> allowed");
          setCurrentUserEmail(emailNorm);
          setCurrentUserUid(firebaseUser.uid);
          setAllowed(true);
          return;
        }

        const data = snap.data() as UserDoc;
        const role = (data.role || "").toLowerCase();
        const isPf = role === "pompes_funebres";

        console.log(
          "PF emailNorm:",
          emailNorm,
          "isAdmin:",
          isAdmin,
          "role:",
          role,
          "isPf:",
          isPf
        );

        if (!isAdmin && !isPf) {
          console.log("PF not allowed (no role) -> redirect login");
          setAllowed(false);
          router.replace("/duas/pf-login");
          return;
        }

        setCurrentUserEmail(emailNorm);
        setCurrentUserUid(firebaseUser.uid);
        console.log("PF allowed OK");
        setAllowed(true);
      } catch (e) {
        console.log("Erreur lecture user doc PF:", e);
        setAllowed(false);
        router.replace("/duas/pf-login");
      }
    });

    return () => {
      unsubscribe();
    };
  }, [router]);

  useEffect(() => {
    const loadMosques = async () => {
      try {
        const snap = await getDocs(collection(db, "mosquees"));
        const list: MosqueOption[] = [];
        snap.forEach((d) => {
          const data = d.data() as MosqueRaw;
          list.push({
            id: d.id,
            name: data.name || "Mosquée",
            city: data.city,
            postcode: data.postcode,
            address: data.address,
          });
        });
        setMosqueOptions(list);
      } catch (e) {
        console.log("Erreur chargement mosquées PF:", e);
        Alert.alert(
          t("pompes_funebres.error_title"),
          t("pompes_funebres.error_load_mosques_message")
        );
      } finally {
        setLoadingMosques(false);
      }
    };
    loadMosques();
  }, [t]);

  useEffect(() => {
    const loadJanaza = async () => {
      if (!janazaId) return;
      try {
        const refJanaza = doc(db, "janazas", janazaId);
        const snap = await getDoc(refJanaza);
        if (!snap.exists()) {
          return;
        }
        const data = snap.data() as any;

        setLastName(data.nom || "");
        setFirstName(data.prenom || "");
        setAge(data.age || "");
        setFatherName(data.nom_pere || "");
        setDeathPlace(data.lieu_deces || "");
        setDeathDate(data.date_deces || "");

        // Pompe Funèbre (lecture)
        setPfName(data.pf_nom || "");
        setPfAddress(data.pf_adresse || "");
        setPfPostcode(data.pf_code_postal || "");
        setPfCity(data.pf_ville || "");
        setPfPhone(data.pf_telephone || "");
        setPfContactName(data.pf_contact_nom || "");

        setFunerariumName(data.funerarium_nom || "");
        setFunerariumAddress(data.funerarium_adresse || "");
        setWashingPlace(data.lieu_lavage || data.lieu_taharat || "");
        setWashingDate(data.date_lavage || data.date_taharat || "");
        setJanazaMosqueId(data.mosquee_janaza_id || null);
        setJanazaDate(data.date_janaza || "");
        setJanazaTime(data.heure_janaza || "");
        setBurialPlace(data.lieu_enterrement || data.lieu_inhumation || "");
      } catch (e) {
        console.log("Erreur chargement Janaza PF:", e);
      }
    };
    loadJanaza();
  }, [janazaId]);

  const filteredMosques = useMemo(() => {
    return mosqueOptions.filter((m) => {
      const matchesPostcode = filterPostcode
        ? (m.postcode || "").startsWith(filterPostcode)
        : true;
      const matchesCity = filterCity
        ? (m.city || "").toLowerCase().includes(filterCity.toLowerCase())
        : true;
      return matchesPostcode && matchesCity;
    });
  }, [mosqueOptions, filterPostcode, filterCity]);

  const selectedMosque = useMemo(
    () => mosqueOptions.find((m) => m.id === janazaMosqueId) || null,
    [mosqueOptions, janazaMosqueId]
  );

  const handleSave = async () => {
    if (!allowed) {
      Alert.alert(
        t("pompes_funebres.error_title"),
        t("pompes_funebres.error_unauthorized")
      );
      return;
    }

    if (!lastName || !firstName || !janazaMosqueId) {
      Alert.alert(
        t("pompes_funebres.error_title"),
        t("pompes_funebres.error_missing_fields")
      );
      return;
    }

    if (!currentUserUid) {
      Alert.alert(
        t("pompes_funebres.error_title"),
        "Utilisateur non identifié."
      );
      return;
    }

    setSaving(true);
    try {
      const janazaDateIso = parseFrDateToIso(janazaDate);
      const autoDeleteAt = computeAutoDeleteAtFromIso(janazaDateIso);

      const pfData: any = {
        nom: lastName,
        prenom: firstName,
        age: age,
        nom_pere: fatherName,
        lieu_deces: deathPlace,
        date_deces: deathDate,

        pf_nom: pfName,
        pf_adresse: pfAddress,
        pf_code_postal: pfPostcode,
        pf_ville: pfCity,
        pf_telephone: pfPhone,
        pf_contact_nom: pfContactName,

        funerarium_nom: funerariumName,
        funerarium_adresse: funerariumAddress,
        lieu_lavage: washingPlace,
        date_lavage: washingDate,
        lieu_taharat: washingPlace,
        date_taharat: washingDate,
        mosquee_janaza_id: janazaMosqueId,
        date_janaza: janazaDate,
        heure_janaza: janazaTime,
        lieu_enterrement: burialPlace,
        lieu_inhumation: burialPlace,
      };

      if (janazaDateIso) {
        pfData.date_janaza_iso = janazaDateIso;
      } else {
        pfData.date_janaza_iso = null;
      }
      if (autoDeleteAt) {
        pfData.autoDeleteAt = autoDeleteAt;
      } else {
        pfData.autoDeleteAt = null;
      }

      console.log("PF pfData to save:", pfData);

      if (!janazaId) {
        const createdBy = currentUserEmail || "pf";
        const createdAt = serverTimestamp();

        const docRef = await addDoc(collection(db, "janazas"), {
          ...pfData,
          createdBy,
          createdAt,
          ownerUid: currentUserUid, // propriétaire pour les règles
        });

        const newId = docRef.id;
        setJanazaId(newId);

        Alert.alert(
          t("pompes_funebres.success_title"),
          t("pompes_funebres.success_message")
        );
      } else {
        const refJanaza = doc(db, "janazas", janazaId);
        await updateDoc(refJanaza, {
          ...pfData,
          ownerUid: currentUserUid, // on garde le propriétaire (ou on le remet)
        });

        Alert.alert(
          t("pompes_funebres.success_title"),
          t("pompes_funebres.success_update_message")
        );
      }
    } catch (e: any) {
      console.log("Erreur sauvegarde PF:", e);
      Alert.alert(
        t("pompes_funebres.error_title"),
        t("pompes_funebres.error_save_message")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSaveMosqueOnly = async () => {
    if (!allowed || !janazaId || !janazaMosqueId || !currentUserUid) {
      Alert.alert(
        t("pompes_funebres.error_title"),
        "Mosquée invalide ou utilisateur non identifié."
      );
      return;
    }

    setSaving(true);
    try {
      const refJanaza = doc(db, "janazas", janazaId);
      await updateDoc(refJanaza, {
        mosquee_janaza_id: janazaMosqueId,
        ownerUid: currentUserUid,
      });

      Alert.alert(
        t("pompes_funebres.success_title"),
        "Mosquée mise à jour.",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (e) {
      console.log("Erreur mise à jour mosquée:", e);
      Alert.alert(
        t("pompes_funebres.error_title"),
        "Erreur lors de la mise à jour de la mosquée."
      );
    } finally {
      setSaving(false);
    }
  };

  if (allowed === null) {
    return (
      <View style={styles.screen}>
        <ActivityIndicator size="large" color="#4E342E" />
      </View>
    );
  }

  if (!allowed) {
    return null;
  }

  const isEditMode = !!janazaId;
  const showOnlyMosque = editMosqueOnly && isEditMode;

  return (
    <View
      style={[
        styles.screen,
        { paddingBottom: insets.bottom || 8 },
      ]}
    >
      <View
        style={[
          styles.header,
          { paddingTop: (insets.top || 20) + 8, paddingBottom: 8 },
        ]}
      >
        <TouchableOpacity
          style={styles.headerBackBtn}
          onPress={() => router.back()}
        >
          <Text style={styles.headerBackText}>{t("common.back")}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {showOnlyMosque
            ? "Modifier la mosquée"
            : isEditMode
            ? t("pompes_funebres.edit_mode")
            : t("pompes_funebres.create_mode")}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          isTablet && { maxWidth: 720, alignSelf: "center", width: "100%" },
        ]}
      >
        {!showOnlyMosque && (
          <>
            <Text style={styles.sectionTitle}>
              {t("pompes_funebres.deceased_info")}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Nom du défunt"
              value={lastName}
              onChangeText={setLastName}
            />
            <TextInput
              style={styles.input}
              placeholder="Prénom du défunt"
              value={firstName}
              onChangeText={setFirstName}
            />
            <TextInput
              style={styles.input}
              placeholder="Âge"
              value={age}
              onChangeText={setAge}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.input}
              placeholder="Nom du père"
              value={fatherName}
              onChangeText={setFatherName}
            />
            <TextInput
              style={styles.input}
              placeholder="Lieu du décès"
              value={deathPlace}
              onChangeText={setDeathPlace}
            />
            <TextInput
              style={styles.input}
              placeholder="Date du décès (JJ/MM/AAAA)"
              value={deathDate}
              onChangeText={setDeathDate}
            />

            {/* Pompe Funèbre */}
            <Text style={styles.sectionTitle}>Pompe Funèbre</Text>
            <TextInput
              style={styles.input}
              placeholder="Nom des Pompes Funèbres"
              value={pfName}
              onChangeText={setPfName}
            />
            <TextInput
              style={styles.input}
              placeholder="Adresse des Pompes Funèbres"
              value={pfAddress}
              onChangeText={setPfAddress}
            />
            <TextInput
              style={styles.input}
              placeholder="Code postal des Pompes Funèbres"
              value={pfPostcode}
              onChangeText={setPfPostcode}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.input}
              placeholder="Ville des Pompes Funèbres"
              value={pfCity}
              onChangeText={setPfCity}
            />
            <TextInput
              style={styles.input}
              placeholder="Téléphone des Pompes Funèbres"
              value={pfPhone}
              onChangeText={setPfPhone}
              keyboardType="phone-pad"
            />
            <TextInput
              style={styles.input}
              placeholder="Nom du contact"
              value={pfContactName}
              onChangeText={setPfContactName}
            />

            <Text style={styles.sectionTitle}>
              {t("pompes_funebres.funeral_home_title")}
            </Text>
            <TextInput
              style={styles.input}
              placeholder={t("pompes_funebres.funeral_home_name")}
              value={funerariumName}
              onChangeText={setFunerariumName}
            />
            <TextInput
              style={styles.input}
              placeholder={t("pompes_funebres.funeral_home_address")}
              value={funerariumAddress}
              onChangeText={setFunerariumAddress}
            />

            <Text style={styles.sectionTitle}>
              {t("pompes_funebres.washing_info")}
            </Text>
            <TextInput
              style={styles.input}
              placeholder={t("pompes_funebres.washing_location_placeholder")}
              value={washingPlace}
              onChangeText={setWashingPlace}
            />
            <TextInput
              style={styles.input}
              placeholder={t("pompes_funebres.washing_date_placeholder")}
              value={washingDate}
              onChangeText={setWashingDate}
            />

            <Text style={styles.sectionTitle}>
              {t("pompes_funebres.janaza_info")}
            </Text>
          </>
        )}

        {/* Affichage mosquée sélectionnée + bouton modifier */}
        <Text style={styles.label}>
          Mosquée sélectionnée :
        </Text>
        <View style={styles.selectedMosqueRow}>
          <Text style={styles.selectedMosqueText}>
            {selectedMosque
              ? `${selectedMosque.name} - ${selectedMosque.city || ""} (${selectedMosque.postcode || ""})`
              : "Aucune mosquée sélectionnée"}
          </Text>
          <TouchableOpacity
            style={styles.changeMosqueBtn}
            onPress={() => setMosqueModalVisible(true)}
          >
            <Text style={styles.changeMosqueText}>
              {selectedMosque ? "Modifier" : "Choisir"}
            </Text>
          </TouchableOpacity>
        </View>

        {!showOnlyMosque && (
          <>
            <TextInput
              style={styles.input}
              placeholder={t("pompes_funebres.janaza_date_placeholder")}
              value={janazaDate}
              onChangeText={setJanazaDate}
            />
            <TextInput
              style={styles.input}
              placeholder={t("pompes_funebres.janaza_time_placeholder")}
              value={janazaTime}
              onChangeText={setJanazaTime}
            />

            <Text style={styles.sectionTitle}>
              {t("pompes_funebres.burial_info")}
            </Text>
            <TextInput
              style={styles.input}
              placeholder={t("pompes_funebres.burial_place")}
              value={burialPlace}
              onChangeText={setBurialPlace}
            />
          </>
        )}

        {showOnlyMosque ? (
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSaveMosqueOnly}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#FFFDE7" />
            ) : (
              <Text style={styles.saveButtonText}>Enregistrer la mosquée</Text>
            )}
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#FFFDE7" />
            ) : (
              <Text style={styles.saveButtonText}>
                {isEditMode
                  ? t("pompes_funebres.update")
                  : t("pompes_funebres.submit")}
              </Text>
            )}
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* MODAL DE CHOIX DE MOSQUÉE */}
      <Modal
        visible={mosqueModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setMosqueModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Choisir la mosquée</Text>

            <View style={styles.filterRow}>
              <TextInput
                style={[styles.input, styles.filterInput]}
                placeholder={t("pompes_funebres.mosque_postal_code")}
                value={filterPostcode}
                onChangeText={setFilterPostcode}
                keyboardType="numeric"
              />
              <TextInput
                style={[styles.input, styles.filterInput]}
                placeholder={t("pompes_funebres.mosque_city")}
                value={filterCity}
                onChangeText={setFilterCity}
              />
            </View>

            {loadingMosques ? (
              <ActivityIndicator size="small" color="#4E342E" />
            ) : (
              <ScrollView style={{ maxHeight: 350 }}>
                {filteredMosques.map((m) => {
                  const isSelected = m.id === janazaMosqueId;
                  return (
                    <TouchableOpacity
                      key={m.id}
                      style={[
                        styles.mosqueOption,
                        isSelected && styles.mosqueOptionSelected,
                      ]}
                      onPress={() => {
                        setJanazaMosqueId(m.id);
                        setMosqueModalVisible(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.mosqueOptionText,
                          isSelected && styles.mosqueOptionTextSelected,
                        ]}
                      >
                        {m.name} - {m.city || ""} ({m.postcode || ""})
                      </Text>
                      {isSelected && (
                        <Text style={styles.mosqueCheck}>✓</Text>
                      )}
                    </TouchableOpacity>
                  );
                })}

                {filteredMosques.length === 0 && !loadingMosques && (
                  <Text style={{ textAlign: "center", color: "#333", marginTop: 8 }}>
                    Aucune mosquée trouvée avec ces filtres.
                  </Text>
                )}
              </ScrollView>
            )}

            <TouchableOpacity
              style={[styles.saveButton, { marginTop: 12 }]}
              onPress={() => setMosqueModalVisible(false)}
            >
              <Text style={styles.saveButtonText}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#000",
  },
  header: {
    backgroundColor: "#4E342E",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  headerBackBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    backgroundColor: "#FFD700",
    borderRadius: 18,
    marginRight: 8,
  },
  headerBackText: {
    fontWeight: "bold",
    fontSize: 14,
    color: "#181c24",
  },
  headerTitle: {
    color: "#FFFDE7",
    fontSize: 18,
    fontWeight: "bold",
    flex: 1,
  },
  content: {
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFFDE7",
    marginTop: 10,
    marginBottom: 6,
  },
  label: {
    fontSize: 13,
    color: "#FFFDE7",
    marginBottom: 4,
  },
  input: {
    backgroundColor: "#FFFDE7",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 8,
    fontSize: 14,
  },
  filterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  filterInput: {
    flex: 1,
    marginRight: 6,
  },
  saveButton: {
    marginTop: 16,
    marginBottom: 24,
    backgroundColor: "#4E342E",
    paddingVertical: 12,
    borderRadius: 24,
    alignItems: "center",
  },
  saveButtonText: {
    color: "#FFFDE7",
    fontSize: 16,
    fontWeight: "bold",
  },
  selectedMosqueRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  selectedMosqueText: {
    flex: 1,
    color: "#FFFDE7",
    fontSize: 14,
  },
  changeMosqueBtn: {
    marginLeft: 8,
    backgroundColor: "#FFD700",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  changeMosqueText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#181c24",
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  modalContainer: {
    backgroundColor: "#FFFDE7",
    borderRadius: 16,
    padding: 12,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#4E342E",
    marginBottom: 8,
    textAlign: "center",
  },
  mosqueOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  mosqueOptionSelected: {
    backgroundColor: "#C8E6C9",
  },
  mosqueOptionText: {
    flex: 1,
    fontSize: 14,
    color: "#333",
  },
  mosqueOptionTextSelected: {
    fontWeight: "700",
    color: "#1B5E20",
  },
  mosqueCheck: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1B5E20",
    marginLeft: 6,
  },
});