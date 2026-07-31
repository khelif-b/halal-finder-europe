// app/admin/edit-shia-tasbih.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import {
  collection,
  addDoc,
  doc,
  getDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../../firebaseConfig";
import { isCurrentUserAdmin } from "@scripts/adminAccess";



type ShiaTasbihDoc = {
  titleFr?: string;
  order?: number;
  text?: {
    ar?: string | null;
    fr?: string | null;
  };
  transliteration?: {
    fr?: string | null;
  };
  reference?: string | null;
};

export default function EditShiaTasbihScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();

  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const editingId =
    typeof params.id === "string" && params.id.trim().length > 0
      ? params.id
      : undefined;
  const isEditing = !!editingId;

  const [titleFr, setTitleFr] = useState<string>("");
  const [order, setOrder] = useState<string>("1");
  const [textAr, setTextAr] = useState<string>("");
  const [textFr, setTextFr] = useState<string>("");
  const [translitFr, setTranslitFr] = useState<string>("");
  const [reference, setReference] = useState<string>("");

  const [loading, setLoading] = useState<boolean>(false);
  const [initialLoading, setInitialLoading] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    const init = async () => {
      setInitialLoading(true);
      const ok = await isCurrentUserAdmin();
      setIsAdmin(ok);

      if (!ok) {
        setInitialLoading(false);
        return;
      }

      if (!isEditing || !editingId) {
        setInitialLoading(false);
        return;
      }

      try {
        const ref = doc(db, "shia_tasbih_duas", editingId);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          Alert.alert(
            "Erreur",
            "Le dhikr à modifier n’existe pas (id introuvable)."
          );
          router.back();
          return;
        }
        const data = snap.data() as ShiaTasbihDoc;

        setTitleFr(data.titleFr || "");
        setOrder(
          data.order !== undefined && data.order !== null
            ? String(data.order)
            : "1"
        );
        setTextAr(data.text?.ar || "");
        setTextFr(data.text?.fr || "");
        setTranslitFr(data.transliteration?.fr || "");
        setReference(data.reference || "");
      } catch (e: any) {
        console.error("Erreur chargement tasbih pour édition:", e);
        Alert.alert(
          "Erreur",
          "Impossible de charger ce dhikr pour édition."
        );
        router.back();
      } finally {
        setInitialLoading(false);
      }
    };

    init();
  }, [isEditing, editingId, router]);

  const onSave = async () => {
    if (!titleFr.trim()) {
      Alert.alert("Erreur", "Merci de renseigner un titre pour le dhikr.");
      return;
    }

    if (!textAr.trim() && !textFr.trim()) {
      Alert.alert(
        "Erreur",
        "Merci de remplir au moins le texte arabe ou français."
      );
      return;
    }

    const parsedOrder = Number(order);
    if (Number.isNaN(parsedOrder) || parsedOrder < 1) {
      Alert.alert("Erreur", "L'ordre doit être un nombre positif.");
      return;
    }

    try {
      setLoading(true);

      if (isEditing && editingId) {
        const ref = doc(db, "shia_tasbih_duas", editingId);
        await updateDoc(ref, {
          titleFr: titleFr.trim(),
          order: parsedOrder,
          text: {
            ar: textAr.trim() || null,
            fr: textFr.trim() || null,
          },
          transliteration: {
            fr: translitFr.trim() || null,
          },
          reference: reference.trim() || null,
        });
        Alert.alert("Succès", "Le dhikr a été mis à jour.", [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]);
      } else {
        const colRef = collection(db, "shia_tasbih_duas");
        await addDoc(colRef, {
          titleFr: titleFr.trim(),
          order: parsedOrder,
          text: {
            ar: textAr.trim() || null,
            fr: textFr.trim() || null,
          },
          transliteration: {
            fr: translitFr.trim() || null,
          },
          reference: reference.trim() || null,
        });
        Alert.alert("Succès", "Le dhikr a été ajouté.", [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]);
      }
    } catch (e: any) {
      console.error("Erreur sauvegarde tasbih:", e);
      Alert.alert("Erreur", String(e?.message || e));
    } finally {
      setLoading(false);
    }
  };

  const titleScreen = isEditing
    ? "Modifier un Tasbih (Jafarite)"
    : "Ajouter un Tasbih (Jafarite)";

  if (isAdmin === null || initialLoading) {
    return (
      <View style={styles.loadingPage}>
        <ActivityIndicator size="large" color="#181c24" />
        <Text style={styles.loadingText}>Chargement…</Text>
      </View>
    );
  }

  if (!isAdmin) {
    return (
      <View style={styles.loadingPage}>
        <Text style={styles.loadingText}>
          Connexion requise pour accéder à l'administration
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 0}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          isTablet && {
            maxWidth: 720,
            width: "100%",
            alignSelf: "center",
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>{titleScreen}</Text>

        <Text style={styles.info}>
          Ces dhikr sont affichés dans le module Tasbih jafarite.
        </Text>

        <Text style={styles.label}>Titre (français)</Text>
        <TextInput
          style={styles.input}
          value={titleFr}
          onChangeText={setTitleFr}
          placeholder="ex : Tasbih Fatima az-Zahra"
        />

        <Text style={styles.label}>Ordre d'affichage</Text>
        <TextInput
          style={styles.input}
          value={order}
          onChangeText={setOrder}
          keyboardType="numeric"
          placeholder="1"
        />

        <Text style={styles.label}>Texte (arabe)</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={textAr}
          onChangeText={setTextAr}
          placeholder="Texte en arabe"
          multiline
        />

        <Text style={styles.label}>Texte (français)</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={textFr}
          onChangeText={setTextFr}
          placeholder="Traduction française"
          multiline
        />

        <Text style={styles.label}>Translittération (fr)</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={translitFr}
          onChangeText={setTranslitFr}
          placeholder="Translittération"
          multiline
        />

        <Text style={styles.label}>Référence</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={reference}
          onChangeText={setReference}
          placeholder="Hadith, livre, etc."
          multiline
        />

        <TouchableOpacity
          style={[styles.btn, loading && styles.btnDisabled]}
          onPress={onSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#181c24" />
          ) : (
            <Text style={styles.btnText}>
              {isEditing ? "Mettre à jour le dhikr" : "Enregistrer le dhikr"}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, styles.backBtn]}
          onPress={() => router.back()}
          disabled={loading}
        >
          <Text style={styles.btnText}>Retour</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
  },
  loadingPage: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 8,
    color: "#181c24",
  },
  container: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 40,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#181c24",
    textAlign: "center",
    marginBottom: 12,
  },
  info: {
    fontSize: 13,
    color: "#29404e",
    marginBottom: 16,
    textAlign: "center",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1a2132",
    marginBottom: 4,
    marginTop: 10,
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#d0d7de",
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
  },
  multiline: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  btn: {
    marginTop: 18,
    backgroundColor: "#FFD700",
    paddingVertical: 12,
    borderRadius: 24,
    alignItems: "center",
  },
  btnDisabled: {
    opacity: 0.6,
  },
  backBtn: {
    backgroundColor: "#FFE082",
  },
  btnText: {
    fontWeight: "bold",
    fontSize: 15,
    color: "#181c24",
  },
});
