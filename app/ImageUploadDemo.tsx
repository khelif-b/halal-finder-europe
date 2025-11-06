import React, { useState } from "react";
import { View, Button, Image, ActivityIndicator, StyleSheet, Text } from "react-native";
import * as ImagePicker from "expo-image-picker";
// ✅ Correction de l'import : accès au bon fichier Firebase à la racine
import { uploadImage } from "../firebase";

export default function ImageUploadDemo() {
  const [selectedUri, setSelectedUri] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 📸 Choix de la photo depuis la galerie
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });

    if (!result.canceled && result.assets.length > 0) {
      setSelectedUri(result.assets[0].uri);
      setUploadedUrl(null);
    }
  };

  // ☁️ Upload de la photo vers Firebase Storage, dossier "demo/"
  const handleUpload = async () => {
    if (!selectedUri) return;
    setLoading(true);
    try {
      const storagePath = `demo/${Date.now()}-photo.jpg`;
      const url = await uploadImage(selectedUri, storagePath);
      setUploadedUrl(url);
    } catch (e: any) {
      alert("Erreur upload : " + e.message);
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Démo Upload Firebase Storage</Text>
      <Button title="Choisir une image" onPress={pickImage} />

      {selectedUri && (
        <>
          <Image source={{ uri: selectedUri }} style={styles.preview} />
          <Button title="Uploader l'image" onPress={handleUpload} disabled={loading} />
        </>
      )}

      {loading && <ActivityIndicator size="large" color="#176B87" style={{ margin: 16 }} />}

      {uploadedUrl && (
        <>
          <Text style={{ marginTop: 24 }}>Image uploadée depuis le bucket :</Text>
          <Image source={{ uri: uploadedUrl }} style={styles.uploaded} />
          <Text selectable style={styles.link}>{uploadedUrl}</Text>
        </>
      )}
    </View>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 16 },
  title: { fontSize: 22, marginBottom: 28, fontWeight: "bold", color: "#176B87" },
  preview: {
    width: 180,
    height: 180,
    margin: 16,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#176B87",
  },
  uploaded: {
    width: 180,
    height: 180,
    margin: 16,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#46D2B7",
  },
  link: { fontSize: 12, margin: 6, color: "#176B87" },
});
