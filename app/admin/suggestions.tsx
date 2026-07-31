// app/admin/suggestions.tsx
import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  query,
  where,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { useTranslation } from "react-i18next";
import type { Restaurant, HalalConfiance } from "../types/Restaurant";
import { isCurrentUserAdmin } from "@scripts/adminAccess";



type Suggestion = {
  id: string;
  restaurant_id: string;
  restaurant_nom?: string | null;
  typeRestaurant?: "restaurant" | "gastro" | "snack" | "point_chaud" | null;
  cuisine?: string | null;
  porcVu?: boolean | null;
  alcoolVu?: boolean | null;
  sallePriereVue?: boolean | null;
  certificatVu?: boolean | null;
  produitsColoniesVus?: boolean | null;

  organisme?: string | null;

  site_web?: string | null;
  tel?: string | null;
  adresse?: string | null;
  code_postal?: string | null;
  ville?: string | null;

  commentaire_libre?: string | null;
  confiance_halal?: HalalConfiance | null;

  userUid?: string | null;
  userEmail?: string | null;

  statut?: "en_attente" | "valide" | "refuse";
  traite?: boolean;
  createdAt?: Timestamp | null;
};

export default function AdminSuggestionsScreen() {
  const { t } = useTranslation();
  const router = useRouter();

  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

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

  const fetchSuggestions = useCallback(async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, "suggestions_modifications"),
        where("statut", "==", "en_attente")
      );
      const snap = await getDocs(q);
      const list: Suggestion[] = snap.docs.map((d) => {
        const data = d.data() as any;
        return {
          id: d.id,
          restaurant_id: data.restaurant_id,
          restaurant_nom: data.restaurant_nom ?? null,
          typeRestaurant: data.typeRestaurant ?? null,
          cuisine: data.cuisine ?? null,
          porcVu: data.porcVu ?? null,
          alcoolVu: data.alcoolVu ?? null,
          sallePriereVue: data.sallePriereVue ?? null,
          certificatVu: data.certificatVu ?? null,
          produitsColoniesVus: data.produitsColoniesVus ?? null,
          organisme: data.organisme ?? null,
          site_web: data.site_web ?? null,
          tel: data.tel ?? null,
          adresse: data.adresse ?? null,
          code_postal: data.code_postal ?? null,
          ville: data.ville ?? null,
          commentaire_libre: data.commentaire_libre ?? null,
          confiance_halal:
            (data.confiance_halal as HalalConfiance | null) ?? null,
          userUid: data.userUid ?? null,
          userEmail: data.userEmail ?? null,
          statut: data.statut ?? "en_attente",
          traite: data.traite ?? false,
          createdAt: (data.createdAt as Timestamp | null) ?? null,
        };
      });
      setSuggestions(list);
    } catch (e) {
      console.error("Erreur fetch suggestions:", e);
      Alert.alert("Erreur", "Impossible de charger les suggestions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const checkAdminAndFetch = async () => {
      const ok = await isCurrentUserAdmin();
      setIsAdmin(ok);
      if (ok) {
        await fetchSuggestions();
      } else {
        setLoading(false);
      }
    };
    checkAdminAndFetch();
  }, [fetchSuggestions]);

  const mapConfianceSuggestionToRestaurant = (
    c: Suggestion["confiance_halal"]
  ): HalalConfiance | undefined => {
    if (!c) return undefined;
    return c;
  };

  const applySuggestionOnRestaurant = async (s: Suggestion) => {
    setProcessingId(s.id);
    try {
      const restRef = doc(db, "restaurants", s.restaurant_id);
      const partialUpdate: Partial<Restaurant> = {};

      if (s.typeRestaurant) {
        (partialUpdate as any).type = s.typeRestaurant;
      }
      if (s.cuisine) {
        (partialUpdate as any).cuisines = [s.cuisine];
      }
      if (s.porcVu !== null && s.porcVu !== undefined) {
        (partialUpdate as any).porc_status = s.porcVu ? "oui" : "non";
      }
      if (s.alcoolVu !== null && s.alcoolVu !== undefined) {
        (partialUpdate as any).alcool_status = s.alcoolVu ? "oui" : "non";
      }
      if (s.sallePriereVue !== null && s.sallePriereVue !== undefined) {
        (partialUpdate as any).salle_priere = s.sallePriereVue ? "oui" : "non";
      }
      if (s.certificatVu !== null && s.certificatVu !== undefined) {
        (partialUpdate as any).halal_status = s.certificatVu ? "certifie" : "oui";
      }

      if (s.organisme && s.organisme.trim().length > 0) {
        (partialUpdate as any).organisme = s.organisme.trim();
      }

      if (s.confiance_halal) {
        const mapped = mapConfianceSuggestionToRestaurant(s.confiance_halal);
        if (mapped) {
          (partialUpdate as any).halal_confiance = mapped;
        }
      }

      if (s.site_web) {
        (partialUpdate as any).site_web = s.site_web;
      }
      if (s.tel) {
        (partialUpdate as any).tel = s.tel;
      }
      if (s.adresse) {
        (partialUpdate as any).adresse = s.adresse;
      }
      if (s.code_postal) {
        (partialUpdate as any).code_postal = s.code_postal;
      }
      if (s.ville) {
        (partialUpdate as any).ville = s.ville;
      }

      if (Object.keys(partialUpdate).length === 0) {
        Alert.alert(
          "Aucune donnée",
          "Cette suggestion ne contient aucun champ à appliquer."
        );
      } else {
        await updateDoc(restRef, {
          ...partialUpdate,
          updated_at: new Date().toISOString(),
        });
      }

      const suggRef = doc(db, "suggestions_modifications", s.id);
      await updateDoc(suggRef, {
        statut: "valide",
        traite: true,
      });

      Alert.alert("OK", "Suggestion appliquée et validée.");
      fetchSuggestions();
    } catch (e) {
      console.error("Erreur application suggestion:", e);
      Alert.alert("Erreur", "Impossible d'appliquer la suggestion.");
    } finally {
      setProcessingId(null);
    }
  };

  const rejectSuggestion = async (s: Suggestion) => {
    setProcessingId(s.id);
    try {
      const suggRef = doc(db, "suggestions_modifications", s.id);
      await updateDoc(suggRef, {
        statut: "refuse",
        traite: true,
      });
      Alert.alert("OK", "Suggestion refusée.");
      fetchSuggestions();
    } catch (e) {
      console.error("Erreur refus suggestion:", e);
      Alert.alert("Erreur", "Impossible de refuser la suggestion.");
    } finally {
      setProcessingId(null);
    }
  };

  const renderSuggestion = ({ item }: { item: Suggestion }) => {
    const dateLabel = formatDate(item.createdAt);

    return (
      <View style={styles.card}>
        <Text style={styles.title}>
          {item.restaurant_nom || `Restaurant ID: ${item.restaurant_id}`}
        </Text>
        <Text style={styles.subtitle}>Suggestion #{item.id}</Text>

        <Text style={styles.line}>
          • Contributeur : {item.userEmail || "(email inconnu)"}
        </Text>
        <Text style={styles.line}>• Proposée le : {dateLabel}</Text>

        <ScrollView style={{ maxHeight: 160 }} nestedScrollEnabled>
          {item.commentaire_libre && (
            <Text style={styles.line}>
              • Commentaire : {item.commentaire_libre}
            </Text>
          )}

          {item.organisme && (
            <Text style={styles.line}>• Organisme : {item.organisme}</Text>
          )}

          {item.site_web && (
            <Text style={styles.line}>• Site : {item.site_web}</Text>
          )}
          {item.tel && (
            <Text style={styles.line}>• Téléphone : {item.tel}</Text>
          )}
          {(item.adresse || item.code_postal || item.ville) && (
            <Text style={styles.line}>
              • Adresse : {item.adresse || ""} {item.code_postal || ""}{" "}
              {item.ville || ""}
            </Text>
          )}

          {item.typeRestaurant && (
            <Text style={styles.line}>• Type : {item.typeRestaurant}</Text>
          )}
          {item.cuisine && (
            <Text style={styles.line}>• Cuisine : {item.cuisine}</Text>
          )}
          {item.porcVu !== null && item.porcVu !== undefined && (
            <Text style={styles.line}>
              • Porc vu : {item.porcVu ? "Oui" : "Non"}
            </Text>
          )}
          {item.alcoolVu !== null && item.alcoolVu !== undefined && (
            <Text style={styles.line}>
              • Alcool vu : {item.alcoolVu ? "Oui" : "Non"}
            </Text>
          )}
          {item.sallePriereVue !== null &&
            item.sallePriereVue !== undefined && (
              <Text style={styles.line}>
                • Salle de prière : {item.sallePriereVue ? "Oui" : "Non"}
              </Text>
            )}
          {item.certificatVu !== null && item.certificatVu !== undefined && (
            <Text style={styles.line}>
              • Certificat halal vu : {item.certificatVu ? "Oui" : "Non"}
            </Text>
          )}
          {item.produitsColoniesVus !== null &&
            item.produitsColoniesVus !== undefined && (
              <Text style={styles.line}>
                • Produits colonies :{" "}
                {item.produitsColoniesVus ?
                  "Oui" :
                  "Non"}
              </Text>
            )}

          {item.confiance_halal && (
            <Text style={styles.line}>
              • Confiance halal : {item.confiance_halal}
            </Text>
          )}
        </ScrollView>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.btn, styles.btnReject]}
            onPress={() => rejectSuggestion(item)}
            disabled={processingId === item.id}
          >
            <Text style={styles.btnRejectText}>Refuser</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.btn, styles.btnValidate]}
            onPress={() => applySuggestionOnRestaurant(item)}
            disabled={processingId === item.id}
          >
            {processingId === item.id ? (
              <ActivityIndicator color="#1a2132" />
            ) : (
              <Text style={styles.btnValidateText}>
                Valider & appliquer
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (isAdmin === null) {
    return (
      <View style={styles.containerOuter}>
        <View
          style={[
            styles.inner,
            isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
          ]}
        >
          <TouchableOpacity
            style={styles.returnButtonCentered}
            onPress={() => router.back()}
          >
            <Text style={styles.returnButtonText}>Retour</Text>
          </TouchableOpacity>
          <ActivityIndicator
            color="#FFD700"
            size="large"
            style={{ marginTop: 40 }}
          />
        </View>
      </View>
    );
  }

  if (!isAdmin) {
    return (
      <View style={styles.containerOuter}>
        <View
          style={[
            styles.inner,
            isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
          ]}
        >
          <TouchableOpacity
            style={styles.returnButtonCentered}
            onPress={() => router.back()}
          >
            <Text style={styles.returnButtonText}>Retour</Text>
          </TouchableOpacity>
          <Text style={styles.emptyText}>
            Connexion requise pour accéder à l'administration.
          </Text>
        </View>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.containerOuter}>
        <View
          style={[
            styles.inner,
            isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
          ]}
        >
          <TouchableOpacity
            style={styles.returnButtonCentered}
            onPress={() => router.back()}
          >
            <Text style={styles.returnButtonText}>Retour</Text>
          </TouchableOpacity>
          <ActivityIndicator
            color="#FFD700"
            size="large"
            style={{ marginTop: 40 }}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.containerOuter}>
      <View
        style={[
          styles.inner,
          isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
        ]}
      >
        <TouchableOpacity
          style={styles.returnButtonCentered}
          onPress={() => router.back()}
        >
          <Text style={styles.returnButtonText}>Retour</Text>
        </TouchableOpacity>

        <Text style={styles.screenTitle}>Suggestions à valider</Text>

        {suggestions.length === 0 ? (
          <Text style={styles.emptyText}>Aucune suggestion en attente.</Text>
        ) : (
          <FlatList
            data={suggestions}
            keyExtractor={(item) => item.id}
            renderItem={renderSuggestion}
            contentContainerStyle={{ paddingBottom: 40 }}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  containerOuter: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
    paddingHorizontal: 10,
    paddingTop: 30,
  },
  inner: {
    flex: 1,
  },
  returnButtonCentered: {
    backgroundColor: "#FFD700",
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: "center",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  returnButtonText: {
    color: "#181c24",
    fontWeight: "bold",
    fontSize: 16,
  },
  screenTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#181c24",
    textAlign: "center",
    marginBottom: 10,
  },
  emptyText: {
    textAlign: "center",
    marginTop: 30,
    color: "#29404e",
  },
  card: {
    backgroundColor: "#222944",
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
  },
  title: {
    color: "#FFD700",
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 2,
  },
  subtitle: {
    color: "#b7bdcd",
    fontSize: 12,
    marginBottom: 8,
  },
  line: {
    color: "#e2e6f0",
    fontSize: 13,
    marginBottom: 2,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 10,
    gap: 8,
  },
  btn: {
    borderRadius: 18,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  btnReject: {
    backgroundColor: "#ab2c2c",
  },
  btnRejectText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 13,
  },
  btnValidate: {
    backgroundColor: "#FFD700",
  },
  btnValidateText: {
    color: "#1a2132",
    fontWeight: "bold",
    fontSize: 13,
  },
});
