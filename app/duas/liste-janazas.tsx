// app/duas/liste-janazas.tsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import {
  collection,
  deleteDoc,
  DocumentData,
  doc,
  getDocs,
  QueryDocumentSnapshot,
} from "firebase/firestore";
import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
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
import { db } from "../../firebaseConfig";

import { Auth, onAuthStateChanged } from "firebase/auth";
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { auth }: { auth: Auth } = require("../../firebaseConfig");

const USER_EMAIL_KEY = "user_email";
const ADMIN_EMAIL = "kbeghri@gmail.com";
const PF_DOMAIN = "halal-finder-europe.com";

function isPfEmail(emailRaw: string | null | undefined): boolean {
  if (!emailRaw) return false;
  const email = emailRaw.trim().toLowerCase();
  if (!email.endsWith(`@${PF_DOMAIN}`)) return false;

  const localPart = email.split("@")[0];
  if (!localPart.startsWith("pf")) return false;

  const numStr = localPart.slice(2);
  const num = Number(numStr);
  if (!Number.isInteger(num)) return false;

  return num >= 1 && num <= 50;
}

type MosqueOption = {
  id: string;
  name: string;
  city?: string;
  postcode?: string;
};

type JanazaItem = {
  id: string;
  nom: string;
  prenom: string;
  date_deces?: string | null;
  date_lavage?: string | null;
  date_janaza?: string | null;
  heure_janaza?: string | null;
  mosquee_nom?: string | null;
  lieu_lavage?: string | null;
  createdBy?: string | null;
  mosquee_codepostal?: string | null;
  mosquee_ville?: string | null;

  pf_nom?: string | null;
  pf_telephone?: string | null;

  date_janaza_iso?: string | null;
  autoDeleteAt?: any | null;

  mosquee_janaza_id?: string | null; // ID de la mosquée
  ownerUid?: string | null; // PROPRIÉTAIRE (uid PF)
};

export default function ListeJanazasScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { setAdsEnabled } = useAds();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const [items, setItems] = useState<JanazaItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [currentUid, setCurrentUid] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [filterCp, setFilterCp] = useState("");
  const [filterVille, setFilterVille] = useState("");

  const [mosqueMap, setMosqueMap] = useState<Record<string, MosqueOption>>({});

  const isAdmin =
    (userEmail || "").trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();

  useEffect(() => {
    // pas de pubs sur la liste des janazas
    setAdsEnabled(false);
  }, [setAdsEnabled]);

  // Auth: on récupère email + uid via Firebase Auth
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (!firebaseUser || !firebaseUser.email) {
          setUserEmail(null);
          setCurrentUid(null);
          setAuthLoading(false);
          return;
        }

        const emailNorm = firebaseUser.email.trim().toLowerCase();
        setUserEmail(emailNorm);
        setCurrentUid(firebaseUser.uid);

        // compatibilité avec AsyncStorage si utilisé ailleurs
        await AsyncStorage.setItem(USER_EMAIL_KEY, emailNorm);
      } finally {
        setAuthLoading(false);
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Charger les mosquées
  useEffect(() => {
    const loadMosques = async () => {
      try {
        const snap = await getDocs(collection(db, "mosquees"));
        const map: Record<string, MosqueOption> = {};
        snap.forEach((d) => {
          const data = d.data() as any;
          map[d.id] = {
            id: d.id,
            name: data.name || "Mosquée",
            city: data.city,
            postcode: data.postcode,
          };
        });
        setMosqueMap(map);
      } catch (e) {
        console.log("Erreur chargement mosquées (liste janazas):", e);
      }
    };
    loadMosques();
  }, []);

  useEffect(() => {
    const fetchJanazas = async () => {
      try {
        const snap = await getDocs(collection(db, "janazas"));
        const list: JanazaItem[] = [];

        snap.forEach((docSnap: QueryDocumentSnapshot<DocumentData>) => {
          const d = docSnap.data() as any;
          list.push({
            id: docSnap.id,
            nom: d.nom || "",
            prenom: d.prenom || "",
            date_deces: d.date_deces || null,
            date_lavage: d.date_lavage || null,
            date_janaza: d.date_janaza || null,
            heure_janaza: d.heure_janaza || null,
            mosquee_nom: d.mosquee_nom || null,
            lieu_lavage: d.lieu_lavage || null,
            createdBy: d.createdBy || null,
            mosquee_codepostal: d.mosquee_codepostal || null,
            mosquee_ville: d.mosquee_ville || null,
            pf_nom: d.pf_nom || null,
            pf_telephone: d.pf_telephone || null,
            date_janaza_iso: d.date_janaza_iso || null,
            autoDeleteAt: d.autoDeleteAt || null,
            mosquee_janaza_id: d.mosquee_janaza_id || null,
            ownerUid: d.ownerUid || null, // propriétaire
          });
        });

        // tri par date_janaza (string FR)
        list.sort((a, b) => {
          const ad = (a.date_janaza || "").toString();
          const bd = (b.date_janaza || "").toString();
          return ad.localeCompare(bd);
        });

        setItems(list);
      } catch (e) {
        console.log("Erreur chargement janazas:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchJanazas();
  }, []);

  const canEditItem = (item: JanazaItem): boolean => {
    if (!currentUid) return false;
    if (isAdmin) return true;
    return item.ownerUid === currentUid;
  };

  const canDeleteItem = (item: JanazaItem): boolean => {
    if (!currentUid) return false;
    if (isAdmin) return true;
    return item.ownerUid === currentUid;
  };

  const handleEdit = (item: JanazaItem) => {
    router.push({
      pathname: "/duas/pompes-funebres",
      params: { janazaId: item.id },
    });
  };

  const handleEditMosque = (item: JanazaItem) => {
    router.push({
      pathname: "/duas/pompes-funebres",
      params: { janazaId: item.id, mode: "editMosque" },
    });
  };

  const handleCarte = (item: JanazaItem) => {
    router.push({
      pathname: "/duas/carte-condoleances",
      params: { janazaId: item.id },
    });
  };

  const handleBack = () => {
    router.back();
  };

  const handleDelete = (item: JanazaItem) => {
    if (!canDeleteItem(item)) return;

    Alert.alert(
      "Supprimer la Janaza",
      `Voulez-vous vraiment supprimer la fiche de ${item.prenom} ${item.nom} ?`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteDoc(doc(db, "janazas", item.id));
              setItems((prev) => prev.filter((j) => j.id !== item.id));
            } catch (e) {
              console.log("Erreur suppression janaza:", e);
            }
          },
        },
      ]
    );
  };

  const filteredItems = useMemo(() => {
    const cp = filterCp.trim();
    const ville = filterVille.trim().toLowerCase();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return items.filter((item) => {
      if (item.date_janaza_iso) {
        const [y, m, d] = item.date_janaza_iso.split("-");
        const janazaDate = new Date(Number(y), Number(m) - 1, Number(d));
        janazaDate.setHours(0, 0, 0, 0);

        if (janazaDate < today) {
          return false;
        }
      }

      const itemCp = (item.mosquee_codepostal || "").toString();
      const itemVille = (item.mosquee_ville || "").toLowerCase();

      if (cp.length >= 1 && !itemCp.startsWith(cp)) {
        return false;
      }

      if (ville.length >= 1 && !itemVille.startsWith(ville)) {
        return false;
      }

      return true;
    });
  }, [items, filterCp, filterVille]);

  if (loading || authLoading) {
    return (
      <View style={styles.screen}>
        <ActivityIndicator size="large" color="#4E342E" />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: insets.top || 20,
          paddingBottom: insets.bottom || 12,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
          <Text style={styles.backText}>{t("liste_janazas.back")}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t("liste_janazas.title")}</Text>
      </View>

      <View style={styles.filtersRow}>
        <View style={styles.filterCol}>
          <Text style={styles.filterLabel}>
            {t("liste_janazas.filter_postal_code")}
          </Text>
          <TextInput
            style={styles.filterInput}
            placeholder={t(
              "liste_janazas.filter_postal_code_placeholder"
            )}
            keyboardType="number-pad"
            value={filterCp}
            onChangeText={setFilterCp}
          />
        </View>
        <View style={styles.filterCol}>
          <Text style={styles.filterLabel}>
            {t("liste_janazas.filter_city")}
          </Text>
          <TextInput
            style={styles.filterInput}
            placeholder={t("liste_janazas.filter_city_placeholder")}
            value={filterVille}
            onChangeText={(txt) => setFilterVille(txt)}
          />
        </View>
      </View>

      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          {
            paddingHorizontal: 16,
            paddingBottom: 16,
          },
          isTablet && { maxWidth: 720, alignSelf: "center", width: "100%" },
        ]}
        renderItem={({ item }) => {
          const editable = canEditItem(item);
          const deletable = canDeleteItem(item);

          // Nom de la mosquée : priorité à mosquee_janaza_id + mosqueMap
          const mosqueFromId =
            item.mosquee_janaza_id && mosqueMap[item.mosquee_janaza_id]
              ? mosqueMap[item.mosquee_janaza_id].name
              : null;

          const mosqueName = mosqueFromId || item.mosquee_nom || "";

          return (
            <View style={styles.card}>
              <Text style={styles.name}>
                {t("liste_janazas.person_name", {
                  prenom: item.prenom,
                  nom: item.nom,
                })}
              </Text>

              <Text style={styles.line}>
                {item.date_deces
                  ? t("liste_janazas.death_date", {
                      date: item.date_deces,
                    })
                  : t("liste_janazas.death_date_missing")}
              </Text>

              <Text style={styles.line}>
                {item.date_lavage
                  ? t("liste_janazas.washing_date", {
                      date: item.date_lavage,
                    })
                  : t("liste_janazas.washing_date_missing")}
              </Text>

              <Text style={styles.line}>
                {item.lieu_lavage
                  ? t("liste_janazas.washing_location", {
                      location: item.lieu_lavage,
                    })
                  : t("liste_janazas.washing_location_missing")}
              </Text>

              <Text style={styles.line}>
                {item.date_janaza
                  ? t("liste_janazas.janaza_date", {
                      date: item.date_janaza,
                    })
                  : t("liste_janazas.janaza_date_missing")}
              </Text>

              <Text style={styles.line}>
                {item.heure_janaza
                  ? t("liste_janazas.janaza_time", {
                      time: item.heure_janaza,
                    })
                  : t("liste_janazas.janaza_time_missing")}
              </Text>

              <Text style={styles.line}>
                {mosqueName
                  ? t("liste_janazas.janaza_location", {
                      mosque: mosqueName,
                    })
                  : t("liste_janazas.janaza_location_missing")}
              </Text>

              {(item.mosquee_codepostal || item.mosquee_ville) && (
                <Text style={styles.line}>
                  {t("liste_janazas.postal_code_city", {
                    postalCode: item.mosquee_codepostal || "",
                    city: item.mosquee_ville || "",
                  })}
                </Text>
              )}

              {(item.pf_nom || item.pf_telephone) && (
                <View style={{ marginTop: 6 }}>
                  {item.pf_nom ? (
                    <Text style={styles.line}>
                      Pompes Funèbres : {item.pf_nom}
                    </Text>
                  ) : null}
                  {item.pf_telephone ? (
                    <Text style={styles.line}>
                      Tél. Pompes Funèbres : {item.pf_telephone}
                    </Text>
                  ) : null}
                </View>
              )}

              {editable && (
                <TouchableOpacity
                  style={styles.editMosqueBtn}
                  onPress={() => handleEditMosque(item)}
                >
                  <Text style={styles.editMosqueText}>Modifier mosquée</Text>
                </TouchableOpacity>
              )}

              <View style={styles.buttonsRow}>
                <TouchableOpacity
                  style={styles.carteBtn}
                  onPress={() => handleCarte(item)}
                >
                  <Text style={styles.carteText}>
                    {t("liste_janazas.condolence_card")}
                  </Text>
                </TouchableOpacity>

                {editable && (
                  <TouchableOpacity
                    style={styles.editBtn}
                    onPress={() => handleEdit(item)}
                  >
                    <Text style={styles.editText}>
                      {t("liste_janazas.edit")}
                    </Text>
                  </TouchableOpacity>
                )}

                {deletable && (
                  <TouchableOpacity
                    style={[styles.editBtn, { backgroundColor: "#B71C1C" }]}
                    onPress={() => handleDelete(item)}
                  >
                    <Text style={styles.editText}>Supprimer</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={{ padding: 24 }}>
            <Text style={{ textAlign: "center", color: "#555" }}>
              {t("liste_janazas.empty_list")}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFDE7",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingBottom: 8,
    backgroundColor: "#4E342E",
  },
  headerTitle: {
    color: "#FFFDE7",
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 10,
  },
  filtersRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#FFFDE7",
  },
  filterCol: {
    flex: 1,
    marginRight: 6,
  },
  filterLabel: {
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 2,
    color: "#555",
  },
  filterInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    backgroundColor: "#fff",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#eee",
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
    color: "#333",
  },
  line: {
    fontSize: 13,
    color: "#555",
  },
  buttonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  carteBtn: {
    flex: 1,
    backgroundColor: "#00695C",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 18,
    marginRight: 6,
    alignItems: "center",
  },
  carteText: {
    color: "#FFFDE7",
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  editBtn: {
    flex: 0.7,
    backgroundColor: "#4E342E",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 18,
    marginLeft: 6,
    alignItems: "center",
  },
  editText: {
    color: "#FFFDE7",
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  backBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: "#FFD700",
  },
  backText: {
    fontWeight: "bold",
    fontSize: 14,
    color: "#181c24",
  },
  editMosqueBtn: {
    marginTop: 6,
    backgroundColor: "#00796B",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 14,
    alignSelf: "flex-start",
  },
  editMosqueText: {
    color: "#FFFDE7",
    fontSize: 12,
    fontWeight: "600",
  },
});