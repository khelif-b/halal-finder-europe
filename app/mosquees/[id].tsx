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
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebaseConfig";

const getOuiNon = (val: any): string => {
  if (typeof val === "boolean") {
    return val ? "Oui" : "Non";
  }
  if (typeof val !== "string") return "Non";
  const v = val.toLowerCase();
  if (["oui", "yes", "true", "ok"].includes(v)) return "Oui";
  return "Non";
};

function openAddressInMaps(adresse: string, codepostal: string, ville: string, nom: string) {
  const destination = encodeURIComponent(`${adresse}, ${codepostal} ${ville}`);
  let url = "";
  if (Platform.OS === "ios") {
    url = `maps://?q=${destination}`;
  } else {
    url = `geo:0,0?q=${destination} (${encodeURIComponent(nom)})`;
  }
  Linking.openURL(url).catch(() => {
    Alert.alert("Erreur", "Impossible d'ouvrir la carte");
  });
}

interface Mosque {
  id: string;
  nom: string;
  adresse: string;
  codepostal: string;
  ville: string;
  tel: string;
  salleprierefemme: boolean | string;
}

export default function MosqueDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [mosque, setMosque] = useState<Mosque | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMosque = async () => {
      setLoading(true);
      if (!id) {
        setLoading(false);
        return;
      }
      try {
        const ref = doc(db, "mosquees", id);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          setMosque({ id: snap.id, ...snap.data() } as Mosque);
        } else {
          setMosque(null);
        }
      } catch {
        setMosque(null);
      } finally {
        setLoading(false);
      }
    };
    fetchMosque();
  }, [id]);

  const openDialer = (phone: string) => {
    const url = Platform.OS === "android" ? `tel:${phone}` : `telprompt:${phone}`;
    Linking.openURL(url).catch(() => {});
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#FFD700" />
        <Text>Chargement...</Text>
      </View>
    );
  }

  if (!mosque) {
    return (
      <View style={styles.container}>
        <Text>Mosquée introuvable</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.nom}>{mosque.nom}</Text>
        <Text style={styles.adresse}>{mosque.adresse}</Text>
        <Text style={styles.adresse}>{mosque.codepostal} {mosque.ville}</Text>
        <Text style={styles.salle}>Salle prière femme : {getOuiNon(mosque.salleprierefemme)}</Text>

        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => openDialer(mosque.tel)}>
            <Text style={styles.actionBtnIcon}>📞</Text>
            <Text style={styles.actionBtnText}>Appeler</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() =>
              openAddressInMaps(mosque.adresse, mosque.codepostal, mosque.ville, mosque.nom)
            }
          >
            <Text style={styles.actionBtnIcon}>🗺️</Text>
            <Text style={styles.actionBtnText}>Itinéraire</Text>
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.footer}>
        <TouchableOpacity style={styles.returnBtn} onPress={() => router.replace("/accueil")}>
          <Text style={styles.returnText}>Retour</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#181c24",
    paddingHorizontal: 11,
    paddingTop: 25,
    justifyContent: "space-between",
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  footer: {
    paddingBottom: 20,
    alignItems: "center",
  },
  returnBtn: {
    backgroundColor: "#FFD700",
    paddingVertical: 12,
    paddingHorizontal: 120,
    borderRadius: 30,
  },
  returnText: {
    fontWeight: "bold",
    fontSize: 18,
    color: "#181c24",
  },
  nom: {
    fontSize: 27,
    fontWeight: "bold",
    color: "#FFD700",
    marginBottom: 10,
    textAlign: "center",
  },
  adresse: {
    fontSize: 16,
    color: "#b7bdcd",
    marginBottom: 4,
    textAlign: "center",
  },
  salle: {
    fontSize: 16,
    color: "#4b7896",
    marginBottom: 20,
    textAlign: "center",
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-evenly",
  },
  actionBtn: {
    backgroundColor: "#23293b",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 18,
  },
  actionBtnIcon: {
    fontSize: 21,
    color: "#FFD700",
    marginRight: 6,
  },
  actionBtnText: {
    color: "#FFD700",
    fontSize: 16,
    fontWeight: "600",
  },
});
