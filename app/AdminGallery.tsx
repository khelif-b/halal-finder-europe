import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";

// ✅ Corrigé : import depuis la racine du projet
import { firestore, storage } from "../firebase";

import {
  collection,
  getDocs,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { ref, deleteObject } from "firebase/storage";

export default function AdminGallery() {
  const [images, setImages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // 🔄 Chargement initial des images
  useEffect(() => {
    fetchImages();
  }, []);

  const fetchImages = async () => {
    setLoading(true);
    try {
      const snapshot = await getDocs(collection(firestore, "images"));
      const list: any[] = [];
      snapshot.forEach((docSnap) =>
        list.push({ id: docSnap.id, ...docSnap.data() })
      );
      setImages(list);
    } catch (e: any) {
      Alert.alert("Erreur", e.message);
    }
    setLoading(false);
  };

  // 🗑️ Suppression d'une image
  const handleDelete = async (item: any) => {
    Alert.alert(
      "Confirmer la suppression",
      "Voulez-vous supprimer cette image définitivement ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            try {
              const filePath =
                item.path ||
                item.url
                  .split("/o/")[1]
                  .split("?")[0]
                  .replaceAll("%2F", "/");

              const storageRef = ref(storage, filePath);
              await deleteObject(storageRef);
              await deleteDoc(doc(firestore, "images", item.id));

              setImages((prev) => prev.filter((i) => i.id !== item.id));
              Alert.alert("🗑️ Supprimé avec succès !");
            } catch (e: any) {
              Alert.alert("Erreur", e.message);
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.url }} style={styles.image} />
      <Text style={styles.path} numberOfLines={1}>
        {item.path || "Sans chemin"}
      </Text>
      <TouchableOpacity onPress={() => handleDelete(item)} style={styles.deleteBtn}>
        <Text style={styles.deleteText}>Supprimer</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Galerie Admin 📷</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#176B87" style={{ marginTop: 30 }} />
      ) : (
        <FlatList
          data={images}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>Aucune image trouvée</Text>}
          onRefresh={fetchImages}
          refreshing={loading}
        />
      )}
    </View>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF8E1", paddingTop: 40 },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 12,
    color: "#332B16",
  },
  list: { paddingHorizontal: 16, paddingBottom: 80 },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 10,
    marginVertical: 8,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 2, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  image: { width: 180, height: 180, borderRadius: 8, marginBottom: 8 },
  path: { fontSize: 12, color: "#555", marginBottom: 6 },
  deleteBtn: {
    backgroundColor: "#C0392B",
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 6,
  },
  deleteText: { color: "#fff", fontWeight: "600" },
  empty: { textAlign: "center", marginTop: 40, color: "#777" },
});
