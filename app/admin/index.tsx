// app/admin/index.tsx
import React, {
  useState,
  useCallback,
  useMemo,
  useEffect,
} from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
} from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { isCurrentUserAdmin } from "@scripts/adminAccess";



import {
  getTodayShiaGregorianEvent,
} from "../../data/getTodayShiaGregorianEvent";
import type {
  ShiaGregorianEvent,
  ShiaCalendarProfile,
} from "../../data/shiaEventsByGregorian";

type RestaurantDoc = {
  id: string;
  nom: string;
  code_postal?: string | null;
  ville?: string | null;
};

const COMMON_WORDS = [
  "restaurant",
  "resto",
  "chez",
  "snack",
  "le",
  "la",
  "les",
  "du",
  "de",
  "des",
  "au",
  "aux",
];

const normalizeString = (raw: string | null | undefined): string => {
  if (!raw) return "";
  let s = raw.trim().toLowerCase();

  s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  s = s.replace(/[-]+/g, " ");
  s = s.replace(/['.(),]/g, " ");

  const tokens = s
    .split(/\s+/)
    .filter(Boolean)
    .filter((w) => !COMMON_WORDS.includes(w));

  return tokens.join("");
};

const SHIA_PROFILE: ShiaCalendarProfile = "france-khamenei";

export default function AdminHome() {
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  const [userCount, setUserCount] = useState<number | null>(null);
  const [pendingUserCount, setPendingUserCount] =
    useState<number | null>(null);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingPending, setLoadingPending] = useState(true);

  const [deletionRequestsCount, setDeletionRequestsCount] =
    useState<number | null>(null);
  const [avisPendingCount, setAvisPendingCount] =
    useState<number | null>(null);

  const [restaurantPropositionsCount, setRestaurantPropositionsCount] =
    useState<number | null>(null);
  const [suggestionsRestaurantsCount, setSuggestionsRestaurantsCount] =
    useState<number | null>(null);
  const [suggestionsMosqueesCount, setSuggestionsMosqueesCount] =
    useState<number | null>(null);
  const [mosqueesPropositionsCount, setMosqueesPropositionsCount] =
    useState<number | null>(null);

  const [restaurantsForDup, setRestaurantsForDup] = useState<RestaurantDoc[]>(
    []
  );

  const [todayEvent, setTodayEvent] =
    useState<ShiaGregorianEvent | undefined>(undefined);
  const [loadingEvent, setLoadingEvent] = useState(true);

  const initListeners = useCallback(async () => {
    const ok = await isCurrentUserAdmin();
    setIsAdmin(ok);
    if (!ok) return;

    const usersCol = collection(db, "users");
    const unsubUsers = onSnapshot(
      usersCol,
      (snap) => {
        setUserCount(snap.size);
        setLoadingUsers(false);
      },
      (e) => {
        console.error("Erreur listener users:", e);
        setUserCount(null);
        setLoadingUsers(false);
      }
    );

    const qPending = query(usersCol, where("status", "==", "pending"));
    const unsubPending = onSnapshot(
      qPending,
      (snap) => {
        setPendingUserCount(snap.size);
        setLoadingPending(false);
      },
      (e) => {
        console.error("Erreur listener users pending:", e);
        setPendingUserCount(null);
        setLoadingPending(false);
      }
    );

    const delCol = collection(db, "deletion_requests");
    const qDel = query(delCol, orderBy("createdAt", "desc"));
    const unsubDel = onSnapshot(
      qDel,
      (snap) => {
        setDeletionRequestsCount(snap.size);
      },
      (e) => {
        console.error("Erreur listener deletion_requests:", e);
        setDeletionRequestsCount(null);
      }
    );

    const avisCol = collection(db, "avis");
    const qAvis = query(avisCol, where("valide", "==", false));
    const unsubAvis = onSnapshot(
      qAvis,
      (snap) => {
        setAvisPendingCount(snap.size);
      },
      (e) => {
        console.error("Erreur listener avis en attente:", e);
        setAvisPendingCount(null);
      }
    );

    const restPropCol = collection(db, "restaurantProposals");
    const unsubRestProp = onSnapshot(
      restPropCol,
      (snap) => {
        setRestaurantPropositionsCount(snap.size);
      },
      (e) => {
        console.error("Erreur listener restaurantProposals:", e);
        setRestaurantPropositionsCount(null);
      }
    );

    const suggRestCol = collection(db, "suggestions_modifications");
    const qSuggRest = query(
      suggRestCol,
      where("statut", "==", "en_attente")
    );
    const unsubSuggRest = onSnapshot(
      qSuggRest,
      (snap) => {
        setSuggestionsRestaurantsCount(snap.size);
      },
      (e) => {
        console.error("Erreur listener suggestions restaurants:", e);
        setSuggestionsRestaurantsCount(null);
      }
    );

    const suggMosqCol = collection(
      db,
      "suggestions_modifications_mosquees"
    );
    const qSuggMosq = query(
      suggMosqCol,
      where("statut", "==", "en_attente")
    );
    const unsubSuggMosq = onSnapshot(
      qSuggMosq,
      (snap) => {
        setSuggestionsMosqueesCount(snap.size);
      },
      (e) => {
        console.error("Erreur listener suggestions mosquées:", e);
        setSuggestionsMosqueesCount(null);
      }
    );

    const mosqPropCol = collection(db, "mosquees_propositions");
    const qMosqProp = query(
      mosqPropCol,
      where("statut", "==", "en_attente")
    );
    const unsubMosqProp = onSnapshot(
      qMosqProp,
      (snap) => {
        setMosqueesPropositionsCount(snap.size);
      },
      (e) => {
        console.error("Erreur listener mosquees_propositions:", e);
        setMosqueesPropositionsCount(null);
      }
    );

    const restCol = collection(db, "restaurants");
    const unsubRest = onSnapshot(
      restCol,
      (snap) => {
        const list: RestaurantDoc[] = [];
        snap.forEach((d) => {
          const data = d.data() as any;
          list.push({
            id: d.id,
            nom: data.nom ?? "",
            code_postal: data.code_postal ?? null,
            ville: data.ville ?? null,
          });
        });
        setRestaurantsForDup(list);
      },
      (e) => {
        console.error("Erreur listener restaurants (doublons):", e);
        setRestaurantsForDup([]);
      }
    );

    return () => {
      unsubUsers();
      unsubPending();
      unsubDel();
      unsubAvis();
      unsubRestProp();
      unsubSuggRest();
      unsubSuggMosq();
      unsubMosqProp();
      unsubRest();
    };
  }, []);

  useEffect(() => {
    let cleanup: (() => void) | undefined;

    initListeners().then((fn) => {
      if (typeof fn === "function") {
        cleanup = fn;
      }
    });

    return () => {
      if (cleanup) cleanup();
    };
  }, [initListeners]);

  useEffect(() => {
    const run = () => {
      try {
        const ev = getTodayShiaGregorianEvent(SHIA_PROFILE);
        setTodayEvent(ev);
      } finally {
        setLoadingEvent(false);
      }
    };
    run();
  }, []);

  const hasRestaurantDuplicates = useMemo(() => {
    if (!restaurantsForDup || restaurantsForDup.length === 0) return false;

    const map = new Map<string, number>();

    for (const r of restaurantsForDup) {
      const villeNorm = normalizeString(r.ville || "");
      const nomNorm = normalizeString(r.nom || "");
      const cp = r.code_postal || "";

      if (!villeNorm || !nomNorm) continue;

      const key = `${villeNorm}|${cp}|${nomNorm}`;
      const prev = map.get(key) ?? 0;
      map.set(key, prev + 1);
      if (prev + 1 >= 2) {
        return true;
      }
    }

    return false;
  }, [restaurantsForDup]);

  if (isAdmin === null) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <ActivityIndicator size="large" color="#4E342E" />
        </View>
      </SafeAreaView>
    );
  }

  if (!isAdmin) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <Text style={styles.title}>
            Connexion requise pour accéder à l&apos;administration
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const goBackToAccueil = () => {
    router.push("/accueil");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={[
          styles.container,
          isTablet && {
            maxWidth: 720,
            width: "100%",
            alignSelf: "center",
          },
        ]}
      >
        <Text style={styles.title}>Administration</Text>

        {loadingEvent ? (
          <View style={styles.eventBox}>
            <ActivityIndicator size="small" color="#4E342E" />
            <Text style={styles.eventText}>
              Chargement du calendrier...
            </Text>
          </View>
        ) : todayEvent ? (
          <View style={[styles.eventBox, styles.eventBoxHighlight]}>
            <Text style={styles.eventTitle}>
              Événement religieux aujourd&apos;hui
            </Text>
            <Text style={styles.eventText}>{todayEvent.title_fr}</Text>
          </View>
        ) : null}

        <View style={styles.counterBox}>
          <Text style={styles.counterLabel}>Utilisateurs inscrits</Text>
          {loadingUsers ? (
            <ActivityIndicator size="small" color="#4E342E" />
          ) : (
            <Text style={styles.counterValue}>
              {userCount !== null ? userCount + 4000 : "-"}
            </Text>
          )}
        </View>

        <View style={styles.counterBox}>
          <Text style={styles.counterLabel}>Utilisateurs en attente</Text>
          {loadingPending ? (
            <ActivityIndicator size="small" color="#4E342E" />
          ) : (
            <Text style={styles.counterValue}>
              {pendingUserCount !== null ? pendingUserCount : "-"}
            </Text>
          )}
        </View>

        <TouchableOpacity
          style={styles.adminButton}
          onPress={() => router.push("/admin/validation-users")}
        >
          <Text style={styles.adminButtonText}>
            Validation des utilisateurs
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.adminButton}
          onPress={() => router.push("/admin/liste-users")}
        >
          <Text style={styles.adminButtonText}>
            Liste des utilisateurs
          </Text>
        </TouchableOpacity>

        {/* Tableau utilisateurs */}
        <TouchableOpacity
          style={styles.adminButton}
          onPress={() => router.push("/admin/tableau-utilisateurs")}
        >
          <Text style={styles.adminButtonText}>
            Tableau utilisateurs
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.adminButton}
          onPress={() => router.push("/admin/creer-compte-pf")}
        >
          <Text style={styles.adminButtonText}>
            Créer un compte pompes funèbres
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.adminButton}
          onPress={() =>
            router.push("/admin/cartes-fetes-religieuses")
          }
        >
          <View style={styles.rowBetween}>
            <Text style={styles.adminButtonText}>
              Cartes fêtes religieuses
            </Text>
            {todayEvent ? (
              <Text style={styles.alertStar}>*</Text>
            ) : null}
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.adminButton}
          onPress={() =>
            router.push("/admin/validation-desinscriptions")
          }
        >
          <View style={styles.rowBetween}>
            <Text style={styles.adminButtonText}>
              Demandes de désinscription
            </Text>
            {deletionRequestsCount !== null &&
              deletionRequestsCount > 0 && (
                <Text style={styles.alertStar}>*</Text>
              )}
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.adminButton}
          onPress={() => router.push("/admin/delete-request")}
        >
          <Text style={styles.adminButtonText}>
            Formulaire de désinscription (test)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.adminButton}
          onPress={() => router.push("/admin/validation-avis")}
        >
          <View style={styles.rowBetween}>
            <Text style={styles.adminButtonText}>
              Validation des avis
            </Text>
            {avisPendingCount !== null && avisPendingCount > 0 && (
              <Text style={styles.alertStar}>*</Text>
            )}
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.adminButton}
          onPress={() =>
            router.push("/admin/restaurant-propositions")
          }
        >
          <View style={styles.rowBetween}>
            <Text style={styles.adminButtonText}>
              Propositions de restaurants
            </Text>
            {restaurantPropositionsCount !== null &&
              restaurantPropositionsCount > 0 && (
                <Text style={styles.alertStar}>*</Text>
              )}
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.adminButton}
          onPress={() =>
            router.push("/admin/gestion-restaurants")
          }
        >
          <Text style={styles.adminButtonText}>
            Gestion des restaurants
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.adminButton}
          onPress={() =>
            router.push("/admin/restaurants-doublons")
          }
        >
          <View style={styles.rowBetween}>
            <Text style={styles.adminButtonText}>
              Restaurants en doublon
            </Text>
            {hasRestaurantDuplicates && (
              <Text style={styles.alertStar}>*</Text>
            )}
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.adminButton}
          onPress={() => router.push("/admin/suggestions")}
        >
          <View style={styles.rowBetween}>
            <Text style={styles.adminButtonText}>
              Suggestions (Restaurants)
            </Text>
            {suggestionsRestaurantsCount !== null &&
              suggestionsRestaurantsCount > 0 && (
                <Text style={styles.alertStar}>*</Text>
              )}
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.adminButton}
          onPress={() =>
            router.push("/admin/suggestions-mosq")
          }
        >
          <View style={styles.rowBetween}>
            <Text style={styles.adminButtonText}>
              Suggestions (Mosquées)
            </Text>
            {suggestionsMosqueesCount !== null &&
              suggestionsMosqueesCount > 0 && (
                <Text style={styles.alertStar}>*</Text>
              )}
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.adminButton}
          onPress={() =>
            router.push("/admin/mosquee-propositions")
          }
        >
          <View style={styles.rowBetween}>
            <Text style={styles.adminButtonText}>
              Propositions de mosquées
            </Text>
            {mosqueesPropositionsCount !== null &&
              mosqueesPropositionsCount > 0 && (
                <Text style={styles.alertStar}>*</Text>
              )}
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.adminButton}
          onPress={() =>
            router.push("/admin/gestion-mosquees")
          }
        >
          <Text style={styles.adminButtonText}>
            Gestion des mosquées
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.adminButton}
          onPress={() => router.push("/admin/mosquee-lives")}
        >
          <Text style={styles.adminButtonText}>
            Gestion des lives (Mosquées)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.adminButton}
          onPress={() =>
            router.push("/admin/stats-publicites")
          }
        >
          <Text style={styles.adminButtonText}>
            Publicités / Coupons (vue app)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.adminButton}
          onPress={() =>
            router.push("/admin/gestion-publicites")
          }
        >
          <Text style={styles.adminButtonText}>
            Gestion des publicités
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.adminButton}
          onPress={() =>
            router.push("/admin/gestion-publicites-restaurants")
          }
        >
          <Text style={styles.adminButtonText}>
            Pubs mises en avant (Restaurants)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.adminButton}
          onPress={() =>
            router.push("/admin/seed-duas-menu")
          }
        >
          <Text style={styles.adminButtonText}>
            Ajouter des Duas ou autres
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.adminButton}
          onPress={() => router.push("/admin/calendars")}
        >
          <Text style={styles.adminButtonText}>
            Calendriers
          </Text>
        </TouchableOpacity>

        {/* NOUVELLE LIGNE : Geocoding lat/lng */}
        <TouchableOpacity
          style={styles.adminButton}
          onPress={() => router.push("/admin/geocode-latlng")}
        >
          <Text style={styles.adminButtonText}>
            Mettre latitude et longitude aux mosquées et restaurants
          </Text>
        </TouchableOpacity>
        {/* FIN nouvelle ligne */}

        <TouchableOpacity
          style={[styles.adminButton, styles.backButton]}
          onPress={goBackToAccueil}
        >
          <Text style={styles.adminButtonText}>Retour</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFDE7",
  },
  container: {
    paddingTop: 12,
    paddingHorizontal: 12,
    paddingBottom: 20,
    backgroundColor: "#FFFDE7",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    color: "#4E342E",
    marginBottom: 12,
  },
  eventBox: {
    backgroundColor: "#FFF3CD",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  eventBoxHighlight: {
    borderWidth: 1,
    borderColor: "#FFB300",
  },
  eventTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#795548",
    marginRight: 8,
  },
  eventText: {
    fontSize: 13,
    color: "#5d4037",
    flexShrink: 1,
  },
  counterBox: {
    backgroundColor: "#FFE082",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  counterLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#4E342E",
  },
  counterValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#4E342E",
  },
  adminButton: {
    backgroundColor: "#FFEB3B",
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignSelf: "stretch",
    borderRadius: 8,
    marginBottom: 6,
  },
  adminButtonText: {
    color: "#000",
    fontWeight: "600",
    fontSize: 14,
    textAlign: "left",
  },
  backButton: {
    backgroundColor: "#FFE082",
    marginTop: 8,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  alertStar: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#d32f2f",
  },
});