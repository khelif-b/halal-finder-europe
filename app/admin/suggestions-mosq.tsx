// app/admin/suggestions-mosq.tsx
import React, { useCallback, useEffect, useState } from "react";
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
  doc,
  getDocs,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../../firebaseConfig";
import { useTranslation } from "react-i18next";
import { isCurrentUserAdmin } from "@scripts/adminAccess";



type SuggestionMosquee = {
  id: string;
  mosquee_id: string;
  nom?: string | null;
  address?: string | null;
  postcode?: string | null;
  city?: string | null;
  phone?: string | null;
  website_url?: string | null;
  live_url?: string | null;
  capacity?: number | null;
  surface_m2?: number | null;
  men_space?: boolean | null;
  women_space?: boolean | null;
  ablutions_hommes?: boolean | null;
  ablutions_femmes?: boolean | null;
  cours_arabe?: boolean | null;
  cours_islam?: boolean | null;
  joumoua?: boolean | null;
  preche_francais?: boolean | null;
  is_shia?: boolean | null;
  commentaire_libre?: string | null;
  statut?: "en_attente" | "valide" | "refuse";
  traite?: boolean;
  createdAt?: any;
};

export default function SuggestionsMosqAdminScreen() {
  const router = useRouter();
  const { t } = useTranslation();

  const [suggestions, setSuggestions] = useState<SuggestionMosquee[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const fetchSuggestions = useCallback(async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, "suggestions_modifications_mosquees"),
        where("statut", "==", "en_attente")
      );
      const snap = await getDocs(q);
      const list: SuggestionMosquee[] = snap.docs.map((d) => {
        const data = d.data() as any;
        return {
          id: d.id,
          mosquee_id: data.mosquee_id,
          nom: data.nom ?? null,
          address: data.address ?? null,
          postcode: data.postcode ?? null,
          city: data.city ?? null,
          phone: data.phone ?? null,
          website_url: data.website_url ?? null,
          live_url: data.live_url ?? null,
          capacity: data.capacity ?? null,
          surface_m2: data.surface_m2 ?? null,
          men_space: data.men_space ?? null,
          women_space: data.women_space ?? null,
          ablutions_hommes: data.ablutions_hommes ?? null,
          ablutions_femmes: data.ablutions_femmes ?? null,
          cours_arabe: data.cours_arabe ?? null,
          cours_islam: data.cours_islam ?? null,
          joumoua: data.joumoua ?? null,
          preche_francais: data.preche_francais ?? null,
          is_shia: data.is_shia ?? null,
          commentaire_libre: data.commentaire_libre ?? null,
          statut: data.statut ?? "en_attente",
          traite: data.traite ?? false,
          createdAt: data.createdAt ?? null,
        };
      });
      setSuggestions(list);
    } catch (e) {
      console.error("Erreur chargement suggestions mosquées:", e);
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

  const applySuggestionOnMosquee = async (s: SuggestionMosquee) => {
    setProcessingId(s.id);
    try {
      const mosqRef = doc(db, "mosquees", s.mosquee_id);
      const fieldsToUpdate: any = {};

      if (s.nom) fieldsToUpdate.name = s.nom;
      if (s.address) fieldsToUpdate.address = s.address;
      if (s.postcode) fieldsToUpdate.postcode = s.postcode;
      if (s.city) fieldsToUpdate.city = s.city;
      if (s.phone) fieldsToUpdate.phone = s.phone;
      if (s.website_url) fieldsToUpdate.website_url = s.website_url;

      if (s.live_url !== null && s.live_url !== undefined) {
        fieldsToUpdate.live_url = s.live_url.trim();
      }

      if (typeof s.capacity === "number") {
        fieldsToUpdate.capacity = s.capacity;
      }
      if (typeof s.surface_m2 === "number") {
        fieldsToUpdate.surface_m2 = s.surface_m2;
      }

      if (s.men_space !== null && s.men_space !== undefined) {
        fieldsToUpdate.men_space = s.men_space;
      }
      if (s.women_space !== null && s.women_space !== undefined) {
        fieldsToUpdate.women_space = s.women_space;
      }
      if (
        s.ablutions_hommes !== null &&
        s.ablutions_hommes !== undefined
      ) {
        fieldsToUpdate.ablutions_hommes = s.ablutions_hommes;
      }
      if (
        s.ablutions_femmes !== null &&
        s.ablutions_femmes !== undefined
      ) {
        fieldsToUpdate.ablutions_femmes = s.ablutions_femmes;
      }

      if (s.cours_arabe !== null && s.cours_arabe !== undefined) {
        fieldsToUpdate.cours_arabe = s.cours_arabe;
      }
      if (s.cours_islam !== null && s.cours_islam !== undefined) {
        fieldsToUpdate.cours_islam = s.cours_islam;
      }
      if (s.joumoua !== null && s.joumoua !== undefined) {
        fieldsToUpdate.joumoua = s.joumoua;
      }
      if (
        s.preche_francais !== null &&
        s.preche_francais !== undefined
      ) {
        fieldsToUpdate.preche_francais = s.preche_francais;
      }

      if (s.is_shia !== null && s.is_shia !== undefined) {
        const isShiaBool = s.is_shia === true;
        fieldsToUpdate.is_shia = isShiaBool;
        fieldsToUpdate.chiite = isShiaBool;
      }

      if (Object.keys(fieldsToUpdate).length === 0) {
        Alert.alert(
          "Aucune donnée",
          "Cette suggestion ne contient aucun champ à appliquer."
        );
      } else {
        await updateDoc(mosqRef, {
          ...fieldsToUpdate,
          updated_at: new Date().toISOString(),
        });
      }

      const suggRef = doc(
        db,
        "suggestions_modifications_mosquees",
        s.id
      );
      await updateDoc(suggRef, {
        statut: "valide",
        traite: true,
      });

      Alert.alert("OK", "Suggestion appliquée et validée.");
      fetchSuggestions();
    } catch (e) {
      console.error("Erreur application suggestion mosquée:", e);
      Alert.alert("Erreur", "Impossible d'appliquer la suggestion.");
    } finally {
      setProcessingId(null);
    }
  };

  const rejectSuggestion = async (s: SuggestionMosquee) => {
    setProcessingId(s.id);
    try {
      const suggRef = doc(
        db,
        "suggestions_modifications_mosquees",
        s.id
      );
      await updateDoc(suggRef, {
        statut: "refuse",
        traite: true,
      });
      Alert.alert("OK", "Suggestion refusée.");
      fetchSuggestions();
    } catch (e) {
      console.error("Erreur refus suggestion mosquée:", e);
      Alert.alert("Erreur", "Impossible de refuser la suggestion.");
    } finally {
      setProcessingId(null);
    }
  };

  const renderSuggestion = ({ item }: { item: SuggestionMosquee }) => {
    return (
      <View style={styles.card}>
        <Text style={styles.title}>
          {item.nom || `Mosquée ID: ${item.mosquee_id}`}
        </Text>
        <Text style={styles.subtitle}>Suggestion #{item.id}</Text>

        <ScrollView style={{ maxHeight: 170 }} nestedScrollEnabled>
          {(item.address || item.postcode || item.city) && (
            <Text style={styles.line}>
              • Adresse : {item.address || ""} {item.postcode || ""}{" "}
              {item.city || ""}
            </Text>
          )}
          {item.phone && (
            <Text style={styles.line}>• Téléphone : {item.phone}</Text>
          )}
          {item.website_url && (
            <Text style={styles.line}>• Site : {item.website_url}</Text>
          )}
          {item.live_url && (
            <Text style={styles.line}>• Lien live : {item.live_url}</Text>
          )}
          {typeof item.capacity === "number" && (
            <Text style={styles.line}>• Capacité : {item.capacity}</Text>
          )}
          {typeof item.surface_m2 === "number" && (
            <Text style={styles.line}>• Surface : {item.surface_m2} m²</Text>
          )}

          {item.men_space !== null && item.men_space !== undefined && (
            <Text style={styles.line}>
              • Salle hommes : {item.men_space ? "Oui" : "Non"}
            </Text>
          )}
          {item.women_space !== null &&
            item.women_space !== undefined && (
              <Text style={styles.line}>
                • Salle femmes : {item.women_space ? "Oui" : "Non"}
              </Text>
            )}
          {item.ablutions_hommes !== null &&
            item.ablutions_hommes !== undefined && (
              <Text style={styles.line}>
                • Ablutions hommes :{" "}
                {item.ablutions_hommes ? "Oui" : "Non"}
              </Text>
            )}
          {item.ablutions_femmes !== null &&
            item.ablutions_femmes !== undefined && (
              <Text style={styles.line}>
                • Ablutions femmes :{" "}
                {item.ablutions_femmes ? "Oui" : "Non"}
              </Text>
            )}

          {item.cours_arabe !== null &&
            item.cours_arabe !== undefined && (
              <Text style={styles.line}>
                • Cours d'arabe : {item.cours_arabe ? "Oui" : "Non"}
              </Text>
            )}
          {item.cours_islam !== null &&
            item.cours_islam !== undefined && (
              <Text style={styles.line}>
                • Cours d'Islam : {item.cours_islam ? "Oui" : "Non"}
              </Text>
            )}
          {item.joumoua !== null && item.joumoua !== undefined && (
            <Text style={styles.line}>
              • Joumoua : {item.joumoua ? "Oui" : "Non"}
            </Text>
          )}
          {item.preche_francais !== null &&
            item.preche_francais !== undefined && (
              <Text style={styles.line}>
                • Prêche en français :{" "}
                {item.preche_francais ? "Oui" : "Non"}
              </Text>
            )}

          {item.is_shia !== null && item.is_shia !== undefined && (
            <Text style={styles.line}>
              • Mosquée chiite : {item.is_shia ? "Oui" : "Non"}
            </Text>
          )}

          {item.commentaire_libre && (
            <Text style={styles.line}>
              • Commentaire : {item.commentaire_libre}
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
            onPress={() => applySuggestionOnMosquee(item)}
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

        <Text style={styles.screenTitle}>
          Suggestions de modifications (Mosquées)
        </Text>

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
