// app/admin/restaurant-propositions.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import {
  collection,
  getDocs,
  deleteDoc,
  doc,
  addDoc,
  query,
  where,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { isCurrentUserAdmin } from "@scripts/adminAccess";



type YesNo = "yes" | "no" | null;
type ConfianceHalal = "faible" | "moyen" | "fort" | null;

interface RestaurantProposal {
  id: string;
  nom: string;
  adresse?: string;
  codePostal?: string;
  ville: string;
  pays?: string;
  type?: string;
  halal: YesNo;
  alcool: YesNo;
  certifie: YesNo;
  certificateur?: string;
  dateValidite?: string;
  porc: YesNo;
  sallePriere: YesNo;
  createdAt?: Timestamp | null;
  tel?: string;
  cuisine?: string;
  site_web?: string;
  userUid?: string | null;
  userEmail?: string | null;
  halal_confiance?: ConfianceHalal | null;
}

export default function RestaurantProposalsScreen() {
  const router = useRouter();
  const { t } = useTranslation();

  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [proposals, setProposals] = useState<RestaurantProposal[]>([]);
  const [loading, setLoading] = useState(true);

  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const formatDate = (ts?: Timestamp | null) => {
    if (!ts) return "-";
    const d = ts.toDate();
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  const loadProposals = async () => {
    try {
      setLoading(true);
      const snap = await getDocs(collection(db, "restaurantProposals"));
      const items: RestaurantProposal[] = snap.docs.map((d) => {
        const data = d.data() as any;
        return {
          id: d.id,
          nom: data.nom || "",
          adresse: data.adresse || "",
          codePostal: data.codePostal || data.codepostal || "",
          ville: data.ville || "",
          pays: data.pays || "",
          type: data.type || "",
          halal: (data.halal as YesNo) ?? null,
          alcool: (data.alcool as YesNo) ?? null,
          certifie: (data.certifie as YesNo) ?? null,
          certificateur: data.certificateur || "",
          dateValidite: data.dateValidite || "",
          porc: (data.porc as YesNo) ?? null,
          sallePriere: (data.sallePriere as YesNo) ?? null,
          createdAt: data.createdAt ?? null,
          tel: data.tel || "",
          cuisine: data.cuisine || "",
          site_web: data.site_web || "",
          userUid: data.userUid ?? null,
          userEmail: data.userEmail ?? null,
          halal_confiance: (data.halal_confiance as ConfianceHalal) ?? null,
        };
      });
      setProposals(items);
    } catch (e) {
      Alert.alert("Erreur", "Impossible de charger les propositions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      const ok = await isCurrentUserAdmin();
      setIsAdmin(ok);
      if (!ok) {
        setLoading(false);
        return;
      }
      await loadProposals();
    };
    init();
  }, []);

  const confirmDelete = (id: string) => {
    Alert.alert(
      t("admin.proposals_delete_title"),
      t("admin.proposals_delete_message"),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("admin.proposals_delete_confirm"),
          style: "destructive",
          onPress: () => deleteProposal(id),
        },
      ]
    );
  };

  const deleteProposal = async (id: string) => {
    try {
      await deleteDoc(doc(db, "restaurantProposals", id));
      setProposals((prev) => prev.filter((p) => p.id !== id));
    } catch (e) {
      Alert.alert("Erreur", t("admin.proposals_delete_error"));
    }
  };

  const yesNoToTriState = (value: YesNo): "oui" | "non" | "inconnu" => {
    if (value === "yes") return "oui";
    if (value === "no") return "non";
    return "inconnu";
  };

  const handleAccept = async (item: RestaurantProposal) => {
    try {
      const nomTrim = item.nom.trim();
      const cpTrim = (item.codePostal || "").trim();
      const villeNorm = item.ville.trim().toLowerCase();

      const qRestos = query(
        collection(db, "restaurants"),
        where("nom", "==", nomTrim),
        where("code_postal", "==", cpTrim),
        where("ville", "==", villeNorm)
      );
      const existingSnap = await getDocs(qRestos);

      if (!existingSnap.empty) {
        Alert.alert(
          t("admin.proposals_accept_error_title"),
          t(
            "admin.proposals_accept_already_exists",
            "Un restaurant identique existe déjà."
          )
        );
        return;
      }

      await addDoc(collection(db, "restaurants"), {
        nom: nomTrim,
        adresse: item.adresse || "",
        code_postal: cpTrim,
        ville: villeNorm,
        pays: item.pays || "France",

        type: item.type || "",
        cuisines: item.cuisine ? [item.cuisine] : [],

        tel: item.tel || null,
        site_web: item.site_web || null,

        halal_status: yesNoToTriState(item.halal),
        alcool_status: yesNoToTriState(item.alcool),
        porc_status: yesNoToTriState(item.porc),
        salle_priere: yesNoToTriState(item.sallePriere),

        halal_source: "auto_declare",
        halal_certifie_par: item.certificateur || null,
        halal_dernier_controle: item.dateValidite || null,

        // >>> ajout : recopier la confiance vers la fiche restaurant <<<
        halal_confiance: item.halal_confiance ?? null,

        source: "proposition_admin",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });

      await deleteDoc(doc(db, "restaurantProposals", item.id));
      setProposals((prev) => prev.filter((p) => p.id !== item.id));

      Alert.alert(
        t("admin.proposals_accept_title"),
        t("admin.proposals_accept_message")
      );
    } catch (e) {
      console.error("Erreur handleAccept:", e);
      Alert.alert(
        t("admin.proposals_accept_error_title"),
        t("admin.proposals_accept_error_message")
      );
    }
  };

  const renderYesNo = (value: YesNo) => {
    if (value === "yes") return t("restaurants.yes");
    if (value === "no") return t("restaurants.no");
    return "-";
  };

  const renderConfiance = (value?: ConfianceHalal | null) => {
    if (!value) return "-";
    if (value === "faible") return "Faible";
    if (value === "moyen") return "Moyen";
    if (value === "fort") return "Fort";
    return "-";
  };

  const renderItem = ({ item }: { item: RestaurantProposal }) => {
    const adresseComplete = [item.adresse, item.codePostal, item.ville]
      .filter(Boolean)
      .join(" ");

    const dateLabel = formatDate(item.createdAt);

    return (
      <View style={styles.card}>
        <Text style={styles.nom}>{item.nom}</Text>
        <Text style={styles.adresse}>{adresseComplete}</Text>

        <View style={styles.row}>
          <Text style={styles.label}>Contributeur : </Text>
          <Text style={styles.value}>
            {item.userEmail || "(email inconnu)"}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Proposé le : </Text>
          <Text style={styles.value}>{dateLabel}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>{t("restaurants.type")}: </Text>
          <Text style={styles.value}>{item.type || "-"}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>{t("restaurants.cuisine_label")}: </Text>
          <Text style={styles.value}>{item.cuisine || "-"}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>{t("restaurants.filter_halal")}: </Text>
          <Text style={styles.value}>{renderYesNo(item.halal)}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>{t("restaurants.filter_alcohol")}: </Text>
          <Text style={styles.value}>{renderYesNo(item.alcool)}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>{t("restaurants.filter_pork")}: </Text>
          <Text style={styles.value}>{renderYesNo(item.porc)}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>
            {t("restaurants.terrace_filter_label")}:{" "}
          </Text>
          <Text style={styles.value}>{renderYesNo(item.sallePriere)}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Confiance halal : </Text>
          <Text style={styles.value}>{renderConfiance(item.halal_confiance)}</Text>
        </View>

        {item.certificateur ? (
          <View style={styles.row}>
            <Text style={styles.label}>
              {t("restaurants.certifier")}:{" "}
            </Text>
            <Text style={styles.value}>{item.certificateur}</Text>
          </View>
        ) : null}

        {item.dateValidite ? (
          <View style={styles.row}>
            <Text style={styles.label}>
              {t("restaurants.certification_valid_until")}:{" "}
            </Text>
            <Text style={styles.value}>{item.dateValidite}</Text>
          </View>
        ) : null}

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: "#4CAF50" }]}
            onPress={() => handleAccept(item)}
          >
            <Text style={styles.buttonText}>
              {t("admin.proposals_accept")}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: "#E53935" }]}
            onPress={() => confirmDelete(item.id)}
          >
            <Text style={styles.buttonText}>
              {t("admin.proposals_reject")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (isAdmin === null) {
    return (
      <View style={styles.pageContainer}>
        <ActivityIndicator
          size="large"
          color="#379e66"
          style={{ marginTop: 40 }}
        />
      </View>
    );
  }

  if (!isAdmin) {
    return (
      <View style={styles.pageContainer}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>
            Connexion requise pour accéder à l'administration
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.pageContainer}>
      <View
        style={[
          styles.inner,
          isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
        ]}
      >
        <View style={styles.headerRow}>
          <Text style={styles.title}>{t("admin.proposals_title")}</Text>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#379e66"
            style={{ marginTop: 40 }}
          />
        ) : proposals.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>{t("admin.proposals_empty")}</Text>
          </View>
        ) : (
          <FlatList
            data={proposals}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
          />
        )}

        <View style={styles.bottomContainer}>
          <TouchableOpacity
            style={styles.returnButton}
            onPress={() => router.back()}
          >
            <Text style={styles.returnText}>{t("common.back")}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pageContainer: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
  },
  inner: {
    flex: 1,
  },
  headerRow: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: "#2d3352",
    textAlign: "center",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 30,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
    borderColor: "#E0E0E0",
    borderWidth: 1,
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  nom: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#3E2723",
  },
  adresse: {
    fontSize: 14,
    color: "#555",
    marginTop: 4,
    marginBottom: 6,
  },
  row: {
    flexDirection: "row",
    marginBottom: 2,
    flexWrap: "wrap",
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#333",
  },
  value: {
    fontSize: 13,
    color: "#333",
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  emptyText: {
    fontSize: 15,
    color: "#555",
    textAlign: "center",
  },
  bottomContainer: {
    alignItems: "center",
    marginTop: 10,
    marginBottom: 30,
  },
  returnButton: {
    backgroundColor: "#FFEB3B",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignSelf: "center",
    minWidth: 80,
  },
  returnText: {
    color: "#000",
    fontWeight: "bold",
    fontSize: 15,
    textAlign: "center",
  },
});