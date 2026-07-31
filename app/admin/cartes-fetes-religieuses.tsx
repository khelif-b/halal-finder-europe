// app/admin/cartes-fetes-religieuses.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { isCurrentUserAdmin } from "@scripts/adminAccess";

type FeteItem = {
  id: string;
  label: string;
  description?: string;
};

const FETES: FeteItem[] = [
  {
    id: "aid-fitr",
    label: "Aïd al-Fitr",
    description: "Fin du Ramadan",
  },
  {
    id: "aid-adha",
    label: "Aïd al-Adha",
    description: "Fête du sacrifice",
  },
  {
    id: "mawlid-nabi",
    label: "Naissance du Prophète (Mawlid)",
    description: "Anniversaire de la naissance du Prophète de l'islam",
  },
  {
    id: "fatima-zahra",
    label: "Fête de Fatima az-Zahra",
    description: "Anniversaire de Sayyida Fatima az-Zahra",
  },
  {
    id: "imam-ali",
    label: "Fête de l'Imam Ali",
    description: "Anniversaire de l'Imam Ali",
  },
  {
    id: "imam-hassan",
    label: "Fête de l'Imam Hassan",
    description: "Anniversaire de l'Imam Hassan",
  },
  {
    id: "imam-hussein",
    label: "Fête de l'Imam Hussein",
    description: "Anniversaire de l'Imam Hussein",
  },
  {
    id: "imam-sajjid",
    label: "Fête de l'Imam Ali Zayn al-Abidin",
    description: "Anniversaire de l'Imam Ali Zayn al-Abidin",
  },
  {
    id: "imam-baqir",
    label: "Fête de l'Imam Muhammad al-Baqir",
    description: "Anniversaire de l'Imam Muhammad al-Baqir",
  },
  {
    id: "imam-sadiq",
    label: "Fête de l'Imam Ja'far as-Sadiq",
    description: "Anniversaire de l'Imam Ja'far as-Sadiq",
  },
  {
    id: "imam-kadhim",
    label: "Fête de l'Imam Musa al-Kadhim",
    description: "Anniversaire de l'Imam Musa al-Kadhim",
  },
  {
    id: "imam-rida",
    label: "Fête de l'Imam Ali ar-Rida",
    description: "Anniversaire de l'Imam Ali ar-Rida",
  },
  {
    id: "imam-jawad",
    label: "Fête de l'Imam Muhammad al-Jawad",
    description: "Anniversaire de l'Imam Muhammad al-Jawad",
  },
  {
    id: "imam-hadi",
    label: "Fête de l'Imam Ali al-Hadi",
    description: "Anniversaire de l'Imam Ali al-Hadi",
  },
  {
    id: "imam-askari",
    label: "Fête de l'Imam Hassan al-Askari",
    description: "Anniversaire de l'Imam Hassan al-Askari",
  },
  {
    id: "imam-mahdi",
    label: "Fête de l'Imam al-Mahdi",
    description: "Anniversaire de l'Imam al-Mahdi",
  },
];

export default function CartesFetesReligieusesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const [checkingAdmin, setCheckingAdmin] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const check = async () => {
      try {
        const ok = await isCurrentUserAdmin();
        setIsAdmin(ok);
      } finally {
        setCheckingAdmin(false);
      }
    };
    check();
  }, []);

  const handleOpenCard = (feteId: string) => {
    router.push(`/duas/carte-fete/${feteId}`);
  };

  if (checkingAdmin) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#4E342E" />
      </View>
    );
  }

  if (!isAdmin) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>
          Accès réservé à l'administrateur.
        </Text>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
        >
          <Text style={styles.backBtnText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.screen,
        { paddingTop: (insets.top || 20) + 8 },
      ]}
    >
      <View style={[styles.headerOuter, isTablet && { alignItems: "center" }]}>
        <View
          style={[
            styles.header,
            isTablet && { maxWidth: 720, width: "100%" },
          ]}
        >
          <TouchableOpacity
            style={styles.headerBackBtn}
            onPress={() => router.back()}
          >
            <Text style={styles.headerBackText}>Retour</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Cartes fêtes religieuses</Text>
        </View>
      </View>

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
        {FETES.map((fete) => (
          <TouchableOpacity
            key={fete.id}
            style={styles.feteItem}
            onPress={() => handleOpenCard(fete.id)}
          >
            <View style={styles.feteTextCol}>
              <Text style={styles.feteLabel}>{fete.label}</Text>
              {fete.description ? (
                <Text style={styles.feteDescription}>
                  {fete.description}
                </Text>
              ) : null}
            </View>
            <Text style={styles.feteAction}>Ouvrir la carte</Text>
          </TouchableOpacity>
        ))}
        <View style={{ height: (insets.bottom || 16) + 16 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFDE7",
  },
  headerOuter: {
    backgroundColor: "#4E342E",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingBottom: 8,
    backgroundColor: "#4E342E",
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
  container: {
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  feteItem: {
    backgroundColor: "#FFEB3B",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  feteTextCol: {
    flex: 1,
    paddingRight: 8,
  },
  feteLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: "#4E342E",
  },
  feteDescription: {
    fontSize: 12,
    color: "#5d4037",
    marginTop: 2,
  },
  feteAction: {
    fontSize: 12,
    fontWeight: "700",
    color: "#4E342E",
  },
  centered: {
    flex: 1,
    backgroundColor: "#FFFDE7",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  errorText: {
    fontSize: 16,
    color: "#b71c1c",
    textAlign: "center",
    marginBottom: 16,
    fontWeight: "600",
  },
  backBtn: {
    backgroundColor: "#FFEB3B",
    paddingVertical: 10,
    paddingHorizontal: 32,
    borderRadius: 20,
  },
  backBtnText: {
    color: "#000",
    fontWeight: "700",
    fontSize: 14,
  },
});