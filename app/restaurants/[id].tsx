// app/restaurants/[id].tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Platform,
  Alert,
  FlatList,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { useTranslation } from "react-i18next";
import type { Restaurant, HalalConfiance } from "../types/Restaurant";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface Avis {
  id: string;
  restaurant_id: string;
  nom_utilisateur?: string;
  date?: string;
  Note?: number;
  commentaire?: string;
  valide?: boolean;
}

function openAddressInMaps(
  adresse: string | null,
  code_postal: string | null,
  ville: string | null,
  nom: string,
  t: any
) {
  const adr = adresse?.trim() || "";
  const cp = code_postal?.trim() || "";
  const v = ville?.trim() || "";
  const destination = encodeURIComponent(`${adr}, ${cp} ${v}`.trim());
  if (!destination) {
    Alert.alert(t("restaurants.error"), t("restaurants.address_missing"));
    return;
  }
  let url = "";
  if (Platform.OS === "ios") {
    url = `maps://?q=${destination}`;
  } else {
    url = `geo:0,0?q=${destination} (${encodeURIComponent(nom)})`;
  }
  Linking.openURL(url).catch(() => {
    Alert.alert(t("restaurants.error"), t("restaurants.maps_error"));
  });
}

const boolToYesNo = (
  val: boolean | undefined | null,
  yesLabel: string,
  noLabel: string
) => {
  if (!val) return noLabel;
  return val ? yesLabel : noLabel;
};

const normalizeTypeKey = (
  type: string
): "restaurant" | "gastro" | "snack" | "point_chaud" | undefined => {
  if (!type) return undefined;
  const t = type.toLowerCase();
  if (t.startsWith("restaurant")) return "restaurant";
  if (t.startsWith("gastro")) return "gastro";
  if (t.startsWith("snack") || t.startsWith("fast")) return "snack";
  if (t.startsWith("point")) return "point_chaud";
  return undefined;
};

const isNo = (value: "oui" | "non" | "inconnu" | "certifie") => value === "non";

const capitalizeFirst = (str?: string | null) => {
  if (!str) return "";
  const trimmed = str.trim();
  if (trimmed.length === 0) return "";
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
};

const truncate = (value: string | undefined | null, max: number): string => {
  if (!value) return "";
  const v = value.trim();
  if (v.length <= max) return v;
  return v.slice(0, max);
};

const triStateToLabel = (
  value: "oui" | "non" | "inconnu" | "certifie",
  yesLabel: string,
  noLabel: string,
  unknownLabel: string
) => {
  if (value === "oui" || value === "certifie") return yesLabel;
  if (value === "non") return noLabel;
  return unknownLabel;
};

const getConfianceLabel = (c?: HalalConfiance, t?: any) => {
  if (!c) return t("restaurants.confidence_level_none");
  if (c === "faible") return t("restaurants.confidence_level_low");
  if (c === "moyen") return t("restaurants.confidence_level_medium");
  return t("restaurants.confidence_level_high");
};

const getConfianceColor = (c?: HalalConfiance) => {
  if (!c) return "#555";
  if (c === "faible") return "#ab1a1a";
  if (c === "moyen") return "#f9a825";
  return "#388e3c";
};

const getConfianceSourceLabel = (r: Restaurant, t: any): string | null => {
  if (!r.halal_source) return null;
  if (r.halal_source === "auto_declare") {
    return t("restaurants.source_auto_declared");
  }
  if (r.halal_source === "verifie_admin") {
    return t("restaurants.source_admin_verified");
  }
  if (r.halal_source === "organisme") {
    const org =
      r.organisme && r.organisme.trim().length > 0
        ? r.organisme.trim()
        : r.halal_certifie_par && r.halal_certifie_par.trim().length > 0
        ? r.halal_certifie_par.trim()
        : null;
    if (org) {
      return t("restaurants.source_organization_with_name", {
        org,
      });
    }
    return t("restaurants.source_organization");
  }
  return null;
};

export default function RestaurantDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();

  const isTablet = screenWidth >= 768;

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [avis, setAvis] = useState<Avis[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingAvis, setLoadingAvis] = useState(true);

  const yesLabel = t("restaurants.yes");
  const noLabel = t("restaurants.no");
  const unknownLabel = t("restaurants.unknown");

  useEffect(() => {
    const fetchRestaurant = async () => {
      if (!id) return;
      setLoading(true);
      const docRef = doc(db, "restaurants", id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const raw = docSnap.data() as any;

        const restaurantFromDb: Restaurant = {
          id,

          nom: raw.nom ?? "",
          adresse: raw.adresse ?? null,
          code_postal: raw.code_postal ?? null,
          ville: raw.ville ?? null,
          pays: raw.pays ?? null,
          latitude: raw.latitude ?? null,
          longitude: raw.longitude ?? null,

          tel: raw.tel ?? null,
          site_web: raw.site_web ?? null,

          halal_status: raw.halal_status ?? "inconnu",
          halal_certificateur: raw.halal_certificateur ?? null,
          alcool_status: raw.alcool_status ?? "inconnu",
          porc_status: raw.porc_status ?? "inconnu",
          salle_priere: raw.salle_priere ?? "inconnu",

          halal_confiance: raw.halal_confiance ?? undefined,
          halal_source: raw.halal_source ?? undefined,
          halal_certifie_par: raw.halal_certifie_par ?? null,
          halal_dernier_controle: raw.halal_dernier_controle ?? null,

          type: raw.type ?? "",
          cuisines: Array.isArray(raw.cuisines) ? raw.cuisines : [],

          source: raw.source ?? null,
          created_at: raw.created_at ?? new Date().toISOString(),
          updated_at: raw.updated_at ?? new Date().toISOString(),

          diet_halal: raw.diet_halal ?? null,
          halal: raw.halal ?? null,

          organisme: raw.organisme ?? null,
        };

        setRestaurant(restaurantFromDb);
      } else {
        setRestaurant(null);
      }
      setLoading(false);
    };
    fetchRestaurant();
  }, [id]);

  useEffect(() => {
    const fetchAvis = async () => {
      if (!id) return;
      setLoadingAvis(true);
      const avisQuery = query(
        collection(db, "avis"),
        where("restaurant_id", "==", id)
      );
      const snapshot = await getDocs(avisQuery);

      setAvis(
        snapshot.docs.map((d) => {
          const raw = d.data() as any;
          const { id: _ignored, ...rest } = raw;
          const avisItem: Avis = {
            id: d.id,
            ...(rest as Omit<Avis, "id">),
          };
          return avisItem;
        })
      );

      setLoadingAvis(false);
    };
    fetchAvis();
  }, [id]);

  const openDialer = (phone: string | null) => {
    if (!phone) return;
    const url =
      Platform.OS === "android" ? `tel:${phone}` : `telprompt:${phone}`;
    Linking.openURL(url).catch(() => {});
  };

  const renderStars = (count?: number) => (
    <View style={{ flexDirection: "row" }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Text
          key={i}
          style={{ color: i < (count || 0) ? "#FFD700" : "#555", fontSize: 17 }}
        >
          ★
        </Text>
      ))}
    </View>
  );

  const renderBadge = (
    label: string,
    value: string,
    icon: string,
    color: string,
    onPress?: () => void
  ) => {
    const content = (
      <>
        <Text style={{ color: "#fff", fontSize: 12, marginRight: 4 }}>
          {icon}
        </Text>
        <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 12 }}>
          {label} :
        </Text>
        <Text
          style={{ color: "#fff", marginLeft: 4, fontSize: 12 }}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {value}
        </Text>
      </>
    );

    if (onPress) {
      return (
        <TouchableOpacity
          style={[styles.badge, { backgroundColor: color }]}
          onPress={onPress}
          activeOpacity={0.8}
        >
          {content}
        </TouchableOpacity>
      );
    }

    return (
      <View style={[styles.badge, { backgroundColor: color }]}>
        {content}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <TouchableOpacity
          style={styles.returnButtonCentered}
          onPress={() => router.back()}
        >
          <Text style={styles.returnButtonText}>{t("restaurants.back")}</Text>
        </TouchableOpacity>
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#FFD700" />
          <Text style={styles.loadingText}>
            {t("auth.loading_auth_state")}
          </Text>
        </View>
      </View>
    );
  }

  if (!restaurant) {
    return (
      <View style={styles.container}>
        <TouchableOpacity
          style={styles.returnButtonCentered}
          onPress={() => router.back()}
        >
          <Text style={styles.returnButtonText}>{t("restaurants.back")}</Text>
        </TouchableOpacity>
        <View style={styles.center}>
          <Text style={styles.errorText}>{t("restaurants.not_found")}</Text>
        </View>
      </View>
    );
  }

  const effectiveHalalStatus =
    restaurant.halal_status && restaurant.halal_status !== "inconnu"
      ? restaurant.halal_status
      : restaurant.source === "proposition_admin"
      ? "oui"
      : restaurant.diet_halal === "oui" || restaurant.halal === true
      ? "oui"
      : restaurant.halal_status || "inconnu";

  const halalLabel = triStateToLabel(
    effectiveHalalStatus,
    yesLabel,
    noLabel,
    unknownLabel
  );
  const halalBoolForColor =
    effectiveHalalStatus === "oui" || effectiveHalalStatus === "certifie";

  const alcoolLabel = triStateToLabel(
    restaurant.alcool_status,
    yesLabel,
    noLabel,
    unknownLabel
  );
  const porcLabel = triStateToLabel(
    restaurant.porc_status,
    yesLabel,
    noLabel,
    unknownLabel
  );

  const terrasseLabel = triStateToLabel(
    restaurant.salle_priere,
    t("restaurants.terrace_yes"),
    t("restaurants.terrace_no"),
    t("restaurants.terrace_unknown")
  );

  const alcoolIsNo = isNo(restaurant.alcool_status);
  const porcIsNo = isNo(restaurant.porc_status);

  const typeKey = normalizeTypeKey(restaurant.type);
  const typeLabel =
    typeKey !== undefined
      ? t(`restaurants.types.${typeKey}`)
      : restaurant.type || "-";

  const cuisineLabel =
    restaurant.cuisines && restaurant.cuisines.length > 0
      ? restaurant.cuisines.join(", ")
      : t("restaurants.cuisine_unknown");

  const addressParts: string[] = [];

  if (restaurant.adresse && restaurant.adresse.trim().length > 0) {
    addressParts.push(restaurant.adresse.trim());
  }

  const cpVille = [
    restaurant.code_postal?.trim(),
    capitalizeFirst(restaurant.ville),
  ]
    .filter((part) => part && part.toString().trim().length > 0)
    .join(" ");

  if (cpVille.length > 0) {
    addressParts.push(cpVille);
  }

  const fullAddress = addressParts.join(", ");

  const siteLabel =
    restaurant.site_web && restaurant.site_web.trim().length > 0
      ? restaurant.site_web.trim()
      : "-";

  const handleOpenSite = () => {
    if (!restaurant.site_web || restaurant.site_web.trim().length === 0) {
      return;
    }
    let url = restaurant.site_web.trim();
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      url = "https://" + url;
    }
    Linking.openURL(url).catch(() => {});
  };

  const confianceSourceText = getConfianceSourceLabel(restaurant, t);

  const certifieLabel = triStateToLabel(
    restaurant.halal_status,
    yesLabel,
    noLabel,
    unknownLabel
  );

  const organismeRaw =
    restaurant.organisme && restaurant.organisme.trim().length > 0
      ? restaurant.organisme.trim()
      : restaurant.halal_certifie_par &&
        restaurant.halal_certifie_par.trim().length > 0
      ? restaurant.halal_certifie_par.trim()
      : restaurant.halal_certificateur &&
        restaurant.halal_certificateur.trim().length > 0
      ? restaurant.halal_certificateur.trim()
      : "";

  const organismeShort =
    organismeRaw && organismeRaw.length > 0
      ? organismeRaw.substring(0, 8)
      : "-";

  const confianceExplainText = `${t(
    "restaurants.confidence_explain_intro",
    "L’indice de confiance indique sur quoi repose l’information halal que vous voyez."
  )} ${t(
    "restaurants.confidence_explain_high",
    "Fort : vous avez vu un certificat en cours de validité."
  )} ${t(
    "restaurants.confidence_explain_medium",
    "Moyen : le restaurateur vous a dit qu’il achetait sa viande dans une boucherie certifiée."
  )} ${t(
    "restaurants.confidence_explain_low",
    "Faible : on vous a indiqué qu’il était certifié, vous n’avez pas vu le certificat mais vous faites confiance à la source."
  )}`;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.returnButtonCentered}
        onPress={() => router.back()}
      >
        <Text style={styles.returnButtonText}>{t("restaurants.back")}</Text>
      </TouchableOpacity>

      <ScrollView
        contentContainerStyle={[
          {
            paddingBottom: (insets.bottom || 16) + 24,
          },
          isTablet && { maxWidth: 700, alignSelf: "center" },
        ]}
        showsVerticalScrollIndicator={true}
      >
        <View style={styles.headerInfo}>
          <Text style={styles.headerText}>
            {restaurant.nom || t("restaurants.title")}
          </Text>
        </View>

               <View style={styles.section}>
          <Text style={styles.address}>{fullAddress}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.cuisineText}>
            <Text style={{ textDecorationLine: "underline" }}>
              {t("restaurants.cuisine_label")}
            </Text>
            {` : ${truncate(cuisineLabel, 37)}`}
          </Text>
        </View>

        <View style={styles.badgesRow}>
          {renderBadge(
            t("restaurants.badge_type"),
            typeLabel,
            "🍽️",
            "#29404e"
          )}
          {renderBadge(
            t("restaurants.badge_certified") || "Certifié",
            certifieLabel,
            "✅",
            restaurant.halal_status === "certifie" ? "#388e3c" : "#555"
          )}
        </View>

        <View style={styles.badgesRow}>
          {renderBadge(
            t("restaurants.badge_halal"),
            halalLabel,
            "🟢",
            halalBoolForColor ? "#388e3c" : "#ab1a1a"
          )}
          {renderBadge(
            t("restaurants.badge_organism") || "Organisme",
            organismeShort,
            "🏢",
            "#29404e"
          )}
        </View>

        <View style={styles.badgesRow}>
          {renderBadge(
            t("restaurants.label_confidence"),
            getConfianceLabel(restaurant.halal_confiance, t),
            "⭐",
            getConfianceColor(restaurant.halal_confiance)
          )}
          {renderBadge(
            t("restaurants.badge_pork"),
            porcLabel,
            "🐷",
            porcIsNo ? "#388e3c" : "#995c3a"
          )}
        </View>

        <View style={styles.badgesRow}>
          {renderBadge(
            t("restaurants.terrace_filter_label"),
            terrasseLabel,
            "☀️",
            restaurant.salle_priere === "oui" ? "#4b7896" : "#555"
          )}
          {renderBadge(
            t("restaurants.badge_alcohol"),
            alcoolLabel,
            "🍷",
            alcoolIsNo ? "#388e3c" : "#995c3a"
          )}
        </View>

        <View style={styles.badgesRow}>
          {renderBadge(
            t("restaurants.website_label"),
            siteLabel,
            "🌐",
            "#29404e",
            handleOpenSite
          )}
        </View>

        {confianceSourceText && (
          <View style={styles.confianceSourceBloc}>
            <Text style={styles.confianceSourceText}>
              {confianceSourceText}
            </Text>
          </View>
        )}

        <View style={styles.halalSummaryBloc}>
          <Text style={styles.halalSummaryText}>{confianceExplainText}</Text>
        </View>

        {effectiveHalalStatus === "certifie" && organismeRaw && (
          <View style={styles.certBloc}>
            <Text style={styles.certText}>
              ✔️{" "}
              {t("restaurants.certified_by", {
                org: organismeRaw,
              })}
            </Text>
          </View>
        )}

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => openDialer(restaurant.tel)}
            disabled={!restaurant.tel}
          >
            <Text style={styles.actionBtnIcon}>📞</Text>
            <Text style={styles.actionBtnText}>{t("restaurants.call")}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() =>
              openAddressInMaps(
                restaurant.adresse,
                restaurant.code_postal,
                restaurant.ville,
                restaurant.nom,
                t
              )
            }
          >
            <Text style={styles.actionBtnIcon}>🗺️</Text>
            <Text style={styles.actionBtnText}>
              {t("restaurants.directions")}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.rowActionsBottom}>
          <TouchableOpacity
            style={styles.bottomActionBox}
            onPress={() => router.push(`/ajout-avis?restaurantId=${id}`)}
            activeOpacity={0.8}
          >
            <Text style={styles.bottomActionText}>
              {t("restaurants.give_review")}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.bottomActionBox}
            onPress={() =>
              router.push(`/restaurants/suggestion?restaurantId=${id}`)
            }
            activeOpacity={0.8}
          >
            <Text style={styles.bottomActionText}>
              {t("restaurants.suggest_edit")}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.modifHelperText}>
          {t("restaurants.modif_helper")}
        </Text>

        <View style={styles.avisBloc}>
          <Text style={styles.avisTitle}>
            {t("restaurants.customer_reviews")} ({avis.length})
          </Text>
          {loadingAvis ? (
            <ActivityIndicator color="#FFD700" size="small" />
          ) : avis.length === 0 ? (
            <Text style={styles.noAvisText}>
              {t("restaurants.no_reviews")}
            </Text>
          ) : (
            <FlatList
              data={avis}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <View style={styles.avisCard}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      marginBottom: 4,
                    }}
                  >
                    {renderStars(item.Note)}
                    <Text style={styles.avisUser}>
                      {item.nom_utilisateur || t("restaurants.user")}
                    </Text>
                    <Text style={styles.avisDate}>
                      {item.date || "N/A"}
                    </Text>
                  </View>
                  <Text style={styles.avisComment}>{item.commentaire}</Text>
                </View>
              )}
              scrollEnabled={false}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
  },
  returnButtonCentered: {
    backgroundColor: "#FFD700",
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: "center",
    marginTop: 40,
    marginBottom: 20,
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
  headerInfo: {
    paddingVertical: 12,
    marginBottom: 10,
    alignItems: "center",
  },
  headerText: {
    fontSize: 28,
    color: "#181c24",
    fontWeight: "bold",
    textAlign: "center",
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  address: {
    color: "#29404e",
    fontSize: 17,
    textAlign: "center",
    marginTop: 4,
    fontWeight: "bold",
  },
  cuisineText: {
    fontSize: 15,
    color: "#29404e",
    fontWeight: "600",
    textAlign: "center",
  },
  badgesRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 8,
    gap: 8,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 18,
    marginRight: 0,
    shadowColor: "#222",
    shadowOpacity: 0.12,
    shadowRadius: 2,
    minWidth: 140,
  },
  confianceSourceBloc: {
    marginHorizontal: 20,
    marginTop: -2,
    marginBottom: 6,
  },
  confianceSourceText: {
    fontSize: 12,
    color: "#555",
    textAlign: "center",
    fontStyle: "italic",
  },
  halalSummaryBloc: {
    marginHorizontal: 10,
    marginTop: 4,
    marginBottom: 10,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: "#e6f0ea",
  },
  halalSummaryText: {
    color: "#29404e",
    fontSize: 10,
    textAlign: "left",
    fontStyle: "italic",
  },
  certBloc: {
    marginHorizontal: 20,
    marginVertical: 10,
    backgroundColor: "#222944",
    borderRadius: 12,
    padding: 10,
  },
  certText: {
    color: "#92cc8b",
    fontWeight: "bold",
    fontSize: 15,
    textAlign: "center",
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    marginVertical: 8,
  },
  actionBtn: {
    backgroundColor: "#23293b",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 18,
  },
  actionBtnIcon: {
    fontSize: 21,
    color: "#FFD700",
    marginRight: 6,
  },
  actionBtnText: {
    color: "#FFD700",
    fontSize: 15,
    fontWeight: "600",
  },
  rowActionsBottom: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 4,
    marginTop: 0,
  },
  bottomActionBox: {
    width: 160,
    backgroundColor: "#FFD700",
    borderRadius: 22,
    paddingVertical: 10,
    alignItems: "center",
    marginHorizontal: 6,
  },
  bottomActionText: {
    color: "#1a2132",
    fontWeight: "bold",
    fontSize: 14,
    letterSpacing: 0.3,
    textAlign: "center",
  },
  modifHelperText: {
    textAlign: "center",
    fontSize: 11,
    color: "#29404e",
    marginBottom: 8,
    paddingHorizontal: 16,
  },
  avisBloc: {
    backgroundColor: "#222944",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 13,
    paddingTop: 16,
    marginTop: 8,
  },
  avisTitle: {
    color: "#FFD700",
    fontWeight: "bold",
    fontSize: 17,
    marginBottom: 10,
    textAlign: "left",
  },
  avisCard: {
    backgroundColor: "#23293b",
    borderRadius: 14,
    padding: 12,
    marginBottom: 13,
  },
  avisUser: {
    color: "#36e381",
    fontWeight: "bold",
    marginLeft: 10,
    fontSize: 15,
  },
  avisDate: {
    color: "#888",
    fontSize: 13,
    marginLeft: "auto",
  },
  avisComment: {
    color: "#FFD700",
    fontSize: 15,
    marginTop: 2,
    textAlign: "left",
  },
  noAvisText: {
    color: "#CCC",
    textAlign: "center",
    marginTop: 18,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    color: "#FFD700",
    fontSize: 16,
    marginTop: 10,
  },
  errorText: {
    color: "#ab2c2c",
    fontSize: 18,
    fontWeight: "bold",
  },
});