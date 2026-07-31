// app/admin/seed-duas-menu.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { isCurrentUserAdmin } from "@scripts/adminAccess";



export default function SeedDuasMenuScreen() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  useEffect(() => {
    const check = async () => {
      const ok = await isCurrentUserAdmin();
      setIsAdmin(ok);
    };
    check();
  }, []);

  const goBack = () => router.back();

  const goToManageDuas = () => {
    router.push("/admin/manage-duas");
  };

  const goToManageShiaQuotidiennes = () => {
    router.push("/admin/manage-shia-quotidiennes");
  };

  const goToManageShiaTasbih = () => {
    router.push("/admin/manage-shia-tasbih");
  };

  const goToAddDuaGeneral = () => {
    router.push({
      pathname: "/admin/edit-dua",
      params: {
        category: "general",
        subCategory: "duas_diverses",
      },
    });
  };

  const goToAddDuaSunnite = () => {
    router.push({
      pathname: "/admin/edit-dua",
      params: {
        category: "sunnite",
        subCategory: "duas_diverses",
      },
    });
  };

  const goToAddDuaJafarite = () => {
    router.push("/admin/choose-jafarite-context");
  };

  if (isAdmin === null) {
    return (
      <View style={styles.page}>
        <View style={[styles.inner, { justifyContent: "center" }]}>
          <ActivityIndicator size="large" color="#4E342E" />
        </View>
      </View>
    );
  }

  if (!isAdmin) {
    return (
      <View style={styles.page}>
        <View style={[styles.inner, { justifyContent: "center" }]}>
          <Text style={styles.title}>
            Connexion requise pour accéder à l'administration
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.scrollOuter}>
        <View
          style={[
            styles.inner,
            isTablet && { maxWidth: 720, width: "100%", alignSelf: "center" },
          ]}
        >
          <Text style={styles.title}>Administration des Duas</Text>

          <Text style={styles.sectionTitle}>Création rapide</Text>
          <TouchableOpacity
            style={styles.menuButton}
            onPress={goToAddDuaGeneral}
          >
            <Text style={styles.menuButtonText}>
              Ajouter une dua (Général / neutre)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuButton}
            onPress={goToAddDuaSunnite}
          >
            <Text style={styles.menuButtonText}>
              Ajouter une dua (Tradition sunnite)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuButton}
            onPress={goToAddDuaJafarite}
          >
            <Text style={styles.menuButtonText}>
              Ajouter une dua (Jafarites)
            </Text>
          </TouchableOpacity>

          <Text style={styles.sectionTitle}>Gestion</Text>

          <TouchableOpacity
            style={[styles.menuButton, styles.manageButton]}
            onPress={goToManageDuas}
          >
            <Text style={styles.menuButtonText}>Gérer les duas</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuButton, styles.manageButton]}
            onPress={goToManageShiaQuotidiennes}
          >
            <Text style={styles.menuButtonText}>
              Gérer duas quotidiennes (Jafarites)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuButton, styles.manageButton]}
            onPress={goToManageShiaTasbih}
          >
            <Text style={styles.menuButtonText}>
              Gérer Tasbih (Jafarites)
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.backBtn} onPress={goBack}>
          <Text style={styles.backText}>Retour</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#FFFDE7",
  },
  scrollOuter: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 16,
  },
  inner: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    color: "#4E342E",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#4E342E",
    marginTop: 12,
    marginBottom: 8,
  },
  menuButton: {
    backgroundColor: "#FFE082",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    marginBottom: 10,
  },
  manageButton: {
    backgroundColor: "#FFECB3",
  },
  menuButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#181c24",
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#d0d7de",
    backgroundColor: "#FFFDE7",
  },
  backBtn: {
    alignSelf: "center",
    backgroundColor: "#FFD700",
    borderRadius: 22,
    paddingVertical: 10,
    paddingHorizontal: 40,
  },
  backText: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#181c24",
  },
});
