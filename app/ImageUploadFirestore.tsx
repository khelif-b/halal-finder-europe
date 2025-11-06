import React, { useState } from "react";
import { View, Button, Image, ActivityIndicator, StyleSheet, Text, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
// ✅ Corrigé : import depuis la racine du projet, pas "./firebase"
import { uploadImage, deleteImage, firestore } from "../firebase";
import { collection, addDoc, deleteDoc, doc } from "firebase/firestore";

export default function ImageUploadFirestore() {
  const [selectedUri, setSelectedUri] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [docId, setDocId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // --- Sélection d’une image locale ---
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });
    if (!result.canceled && result.assets.length > 0) {
      setSelectedUri(result.assets[0].uri);
      setUploadedUrl(null);
      setDocId(null);
    }
  };

  // --- Upload vers Firebase Storage + enregistrement dans Firestore ---
  const handleUpload = async () => {
    if (!selectedUri) return;
    setLoading(true);
    try {
      const storagePath = `uploads/${Date.now()}-image.jpg`;
      const url = await uploadImage(selectedUri, storagePath);

      // Enregistrement de l’URL et du chemin dans Firestore
      const docRef = await addDoc(collection(firestore, "images"), {
        url,
        path: storagePath,
        createdAt: new Date(),
      });

      setUploadedUrl(url);
      setDocId(docRef.id);
      Alert.alert("🎉 Succès", "Image téléchargée et enregistrée !");
    } catch (e: any) {
      Alert.alert("Erreur", e.message);
    } finally {
      setLoading(false);
    }
  };

  // --- Suppression de l’image (Storage + Firestore) ---
  const handleDelete = async () => {
    if (!uploadedUrl || !docId) return;
    setLoading(true);
    try {
      const path = uploadedUrl.split("/o/")[1].split("?")[0].replaceAll("%2F", "/");
      await deleteImage(path);
      await deleteDoc(doc(firestore, "images", docId));

      setUploadedUrl(null);
      setSelectedUri(null);
      setDocId(null);
      Alert.alert("🗑️ Supprimé avec succès !");
    } catch (e: any) {
      Alert.alert("Erreur", e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Firebase Storage + Firestore</Text>
      <Button title="Choisir une image" onPress={pickImage} />

      {selectedUri && (
        <>
          <Image source={{ uri: selectedUri }} style={styles.preview} />
          <Button title="Uploader" onPress={handleUpload} disabled={loading} />
        </>
      )}

      {loading && <ActivityIndicator size="large" color="#176B87" style={{ margin: 16 }} />}

      {uploadedUrl && (
        <>
          <Text style={styles.subtitle}>Image stockée :</Text>
          <Image source={{ uri: uploadedUrl }} style={styles.uploaded} />
          <Text selectable style={styles.link}>{uploadedUrl}</Text>
          <Button title="🗑️ Supprimer l’image" color="#C0392B" onPress={handleDelete} />
        </>
      )}
    </View>
  );
}

// --- Styles propres ---
const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 18 },
  title: { fontSize: 22, marginBottom: 18, fontWeight: "bold", color: "#176B87" },
  subtitle: { fontSize: 16, marginTop: 18, fontWeight: "600", color: "#176B87" },
  preview: { width: 200, height: 200, margin: 16, borderRadius: 12, borderWidth: 2, borderColor: "#176B87" },
  uploaded: { width: 200, height: 200, margin: 16, borderRadius: 12, borderWidth: 2, borderColor: "#46D2B7" },
  link: { fontSize: 10, margin: 8, color: "#176B87" },
});
