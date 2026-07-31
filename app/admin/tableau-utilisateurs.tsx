// app/admin/liste-utilisateurs.tsx
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import {
  collection,
  getDocs,
  QueryDocumentSnapshot,
  DocumentData,
} from "firebase/firestore";
import { db } from "../../firebaseConfig";

const ADMIN_EMAIL = "kbeghri@gmail.com";

import { Auth, onAuthStateChanged } from "firebase/auth";
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { auth }: { auth: Auth } = require("../../firebaseConfig");

type UserRow = {
  id: string;
  pseudo: string;
  email: string;
  ville: string;
  createdAt: string;
};

export default function ListeUtilisateursScreen() {
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser || !firebaseUser.email) {
        setIsAdmin(false);
        setAuthChecked(true);
        return;
      }
      const emailNorm = firebaseUser.email.trim().toLowerCase();
      setIsAdmin(emailNorm === ADMIN_EMAIL.toLowerCase());
      setAuthChecked(true);
    });

    return () => {
      unsub();
    };
  }, []);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const snap = await getDocs(collection(db, "users"));
        const rows: UserRow[] = [];

        snap.forEach((docSnap: QueryDocumentSnapshot<DocumentData>) => {
          const d = docSnap.data() as any;

          const pseudo = d.pseudo || d.displayName || "";
          const email = d.email || "";
          const ville = d.ville || d.city || "";

          let createdAtStr = "";
          if (d.createdAt && d.createdAt.toDate) {
            const dt: Date = d.createdAt.toDate();
            // format JJ/MM/AAAA
            const jj = dt.getDate().toString().padStart(2, "0");
            const mm = (dt.getMonth() + 1).toString().padStart(2, "0");
            const yyyy = dt.getFullYear().toString();
            createdAtStr = `${jj}/${mm}/${yyyy}`;
          }

          rows.push({
            id: docSnap.id,
            pseudo,
            email,
            ville,
            createdAt: createdAtStr,
          });
        });

        // tri par date de création (facultatif : les plus récents en haut)
        rows.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
        setUsers(rows);
      } catch (e) {
        console.log("Erreur chargement utilisateurs:", e);
      } finally {
        setLoading(false);
      }
    };

    if (authChecked && isAdmin) {
      fetchUsers();
    }
  }, [authChecked, isAdmin]);

  if (!authChecked || loading) {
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

  const renderHeader = () => (
    <View style={[styles.row, styles.headerRow]}>
      <Text style={[styles.cell, styles.headerCell, { flex: 1.2 }]}>
        Pseudo
      </Text>
      <Text style={[styles.cell, styles.headerCell, { flex: 1.8 }]}>
        Email
      </Text>
      <Text style={[styles.cell, styles.headerCell, { flex: 1 }]}>
        Ville
      </Text>
      <Text style={[styles.cell, styles.headerCell, { flex: 1 }]}>
        Créé le
      </Text>
    </View>
  );

  return (
    <View style={styles.screen}>
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
        >
          <Text style={styles.backBtnText}>Retour</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Liste des utilisateurs</Text>
      </View>

      <View
        style={[
          styles.tableContainer,
          isTablet && { maxWidth: 900, alignSelf: "center", width: "100%" },
        ]}
      >
        {renderHeader()}
        <FlatList
          data={users}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Text style={[styles.cell, { flex: 1.2 }]}>
                {item.pseudo || "-"}
              </Text>
              <Text style={[styles.cell, { flex: 1.8 }]}>
                {item.email || "-"}
              </Text>
              <Text style={[styles.cell, { flex: 1 }]}>
                {item.ville || "-"}
              </Text>
              <Text style={[styles.cell, { flex: 1 }]}>
                {item.createdAt || "-"}
              </Text>
            </View>
          )}
          ListEmptyComponent={
            <View style={{ padding: 16 }}>
              <Text style={{ textAlign: "center", color: "#555" }}>
                Aucun utilisateur trouvé.
              </Text>
            </View>
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFDE7",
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
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#4E342E",
  },
  title: {
    flex: 1,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFDE7",
    marginRight: 40,
  },
  backBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: "#FFD700",
  },
  backBtnText: {
    fontWeight: "bold",
    fontSize: 14,
    color: "#181c24",
  },
  tableContainer: {
    flex: 1,
    padding: 12,
  },
  headerRow: {
    backgroundColor: "#FBC02D",
  },
  row: {
    flexDirection: "row",
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  cell: {
    fontSize: 13,
    color: "#333",
    paddingHorizontal: 4,
  },
  headerCell: {
    fontWeight: "700",
    color: "#3E2723",
  },
});