import React, { useState } from "react";
import { View, Button, Image, ActivityIndicator, StyleSheet, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { storage } from "../firebaseConfig";
import { ref, uploadBytesResumable } from "firebase/storage";

// Conversion URI -> Blob compatible Expo
async function uriToBlob(uri: string): Promise<Blob> {
  return await new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.onload = function () {
      resolve(xhr.response);
    };
    xhr.onerror = function () {
      reject(new TypeError("Network request failed"));
    };
    xhr.responseType = "blob";
    xhr.open("GET", uri, true);
    xhr.send(null);
  });
}

export default function TestUpload() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });
    if (!result.canceled && result.assets && result.assets[0].uri) {
      setImageUri(result.assets[0].uri);
    }
  };

  const uploadImage = async () => {
    if (!imageUri) return;
    setLoading(true);
    try {
      const blob = await uriToBlob(imageUri);
      const imgName = "image_" + Date.now() + ".jpg";
      const storageRef = ref(storage, "images/" + imgName);

      await uploadBytesResumable(storageRef, blob, {
        contentType: "image/jpeg",
      });

      Alert.alert("Succès", "Image uploadée avec succès sur Firebase Storage.");
      setImageUri(null);
    } catch (e: any) {
      const errorMsg = typeof e === "object" ? JSON.stringify(e) : String(e);
      Alert.alert("Erreur upload Firebase", errorMsg);
      console.log("Erreur complète Firebase upload :", errorMsg);
      if (e?.customData)
        console.log("Payload complet :", JSON.stringify(e.customData));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Button title="Choisir une image" onPress={pickImage} />
      {imageUri && <Image source={{ uri: imageUri }} style={styles.image} />}
      {imageUri && (
        <Button
          title={loading ? "Upload..." : "Uploader sur Firebase"}
          onPress={uploadImage}
          disabled={loading}
        />
      )}
      {loading && <ActivityIndicator size="large" color="#000" />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  image: { width: 200, height: 200, marginVertical: 24 },
});
