// app/admin/stats-publicites.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { isCurrentUserAdmin } from "@scripts/adminAccess";



type AdItem = {
  id: string;
  title: string;
  active: boolean;
  priority?: number;
  vueCount?: number;
};

export default function StatsPublicitesScreen() {
  const router = useRouter();

  const [ads, setAds] = useState<AdItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  useEffect(() => {
    const fetchAds = async () => {
      try {
        const ok = await isCurrentUserAdmin();
        setIsAdmin(ok);
        if (!ok) {
          setLoading(false);
          return;
        }

        setLoading(true);
        setError(null);

        const adsRef = collection(db, "ads");
        const snapAll = await getDocs(adsRef);

        const items: AdItem[] = [];
        snapAll.forEach((docSnap) => {
          const data = docSnap.data();
          items.push({
            id: docSnap.id,
            title: (data.title as string) || "",
            active: Boolean(data.active),
            priority:
              typeof data.priority === "number"
                ? (data.priority as number)
                : undefined,
            vueCount:
              typeof data.vueCount === "number"
                ? (data.vueCount as number)
                : 0,
          });
        });

        setAds(items);
      } catch (e) {
        console.error("Erreur chargement stats pubs:", e);
        setError("Impossible de charger les statistiques de publicités.");
      } finally {
        setLoading(false);
      }
    };

    fetchAds();
  }, []);

  const totalAds = ads.length;
  const activeAds = ads.filter((a) => a.active).length;
  const totalViews = ads.reduce((sum, ad) => sum + (ad.vueCount || 0), 0);

  if (isAdmin === null) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4E342E" />
        <Text style={styles.loadingText}>Vérification des droits...</Text>
      </View>
    );
  }

  if (!isAdmin) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>
          Connexion requise pour accéder à l'administration
        </Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.back()}
        >
          <Text style={styles.buttonText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4E342E" />
        <Text style={styles.loadingText}>Chargement des statistiques...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.replace("/admin/stats-publicites")}
        >
          <Text style={styles.buttonText}>Réessayer</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, { marginTop: 8 }]}
          onPress={() => router.back()}
        >
          <Text style={styles.buttonText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.scrollOuter}>
      <View
        style={[
          styles.inner,
          isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
        ]}
      >
        <Text style={styles.title}>Statistiques Publicités / Coupons</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Nombre total de publicités</Text>
          <Text style={styles.value}>{totalAds}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Publicités actives</Text>
          <Text style={styles.value}>{activeAds}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Nombre total de vues</Text>
          <Text style={styles.value}>{totalViews}</Text>
        </View>

        <View style={styles.noteBox}>
          <Text style={styles.noteTitle}>Remarque</Text>
          <Text style={styles.noteText}>
            Le compteur de vues utilise le champ "vueCount" sur chaque document
            de la collection "ads". À chaque affichage d'une publicité dans
            l'app, ce champ est incrémenté de 1.
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.button, { marginTop: 16 }]}
          onPress={() => router.back()}
        >
          <Text style={styles.buttonText}>Retour à l'administration</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollOuter: {
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 24,
    backgroundColor: "#FFFDE7",
    flexGrow: 1,
  },
  inner: {
    flexGrow: 1,
  },
  center: {
    flex: 1,
    backgroundColor: "#FFFDE7",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#4E342E",
    textAlign: "center",
    marginBottom: 16,
  },
  loadingText: {
    marginTop: 12,
    color: "#4E342E",
    fontSize: 14,
  },
  errorText: {
    color: "#D32F2F",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 12,
  },
  card: {
    backgroundColor: "#FFE082",
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#4E342E",
  },
  value: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#4E342E",
  },
  noteBox: {
    backgroundColor: "#FFF3CD",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: 8,
  },
  noteTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#856404",
    marginBottom: 4,
  },
  noteText: {
    fontSize: 13,
    color: "#856404",
  },
  button: {
    backgroundColor: "#FFEB3B",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
    alignSelf: "center",
  },
  buttonText: {
    color: "#000",
    fontWeight: "600",
    fontSize: 14,
  },
});
