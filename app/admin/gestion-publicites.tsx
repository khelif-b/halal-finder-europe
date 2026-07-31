// app/admin/gestion-publicites.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from "react-native";
import { useRouter } from "expo-router";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { isCurrentUserAdmin } from "@scripts/adminAccess";



type AdType = "image" | "video";
type ScopeType = "national" | "departement";

type AdItem = {
  id: string;
  title: string;
  description?: string | null;
  type: AdType;
  mediaUrl: string;
  active: boolean;
  priority?: number;
  externalLink?: string | null;
  scope?: ScopeType;
  departementCode?: string | null;
};

export default function GestionPublicitesScreen() {
  const router = useRouter();

  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  // Formulaire de création
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<AdType>("image");
  const [mediaUrl, setMediaUrl] = useState("");
  const [externalLink, setExternalLink] = useState("");
  const [scope, setScope] = useState<ScopeType>("national");
  const [departementCode, setDepartementCode] = useState("");
  const [priority, setPriority] = useState("1");
  const [saving, setSaving] = useState(false);

  // Liste des pubs
  const [ads, setAds] = useState<AdItem[]>([]);
  const [loadingAds, setLoadingAds] = useState(false);

  // Édition inline
  const [editedTitles, setEditedTitles] = useState<Record<string, string>>({});
  const [editedDescriptions, setEditedDescriptions] = useState<
    Record<string, string>
  >({});
  const [editedPriorities, setEditedPriorities] = useState<
    Record<string, string>
  >({});

  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const loadAds = async () => {
    try {
      setLoadingAds(true);
      const snap = await getDocs(collection(db, "ads"));
      const items: AdItem[] = [];
      snap.forEach((docSnap) => {
        const data = docSnap.data();
        items.push({
          id: docSnap.id,
          title: (data.title as string) || "",
          description: (data.description as string | null) ?? null,
          type: (data.type as AdType) || "image",
          mediaUrl: (data.mediaUrl as string) || "",
          active: Boolean(data.active),
          priority:
            typeof data.priority === "number"
              ? (data.priority as number)
              : undefined,
          externalLink: (data.externalLink as string | null) ?? null,
          scope: (data.scope as ScopeType | undefined) ?? "national",
          departementCode: (data.departementCode as string | null) ?? null,
        });
      });

      // Tri : images d'abord, puis vidéos, puis priorité
      items.sort((a, b) => {
        if (a.type !== b.type) {
          return a.type === "image" ? -1 : 1;
        }
        const pa = a.priority ?? 9999;
        const pb = b.priority ?? 9999;
        return pa - pb;
      });

      setAds(items);

      const titles: Record<string, string> = {};
      const descs: Record<string, string> = {};
      const prios: Record<string, string> = {};
      items.forEach((ad) => {
        titles[ad.id] = ad.title;
        descs[ad.id] = ad.description ?? "";
        prios[ad.id] = ad.priority !== undefined ? String(ad.priority) : "";
      });
      setEditedTitles(titles);
      setEditedDescriptions(descs);
      setEditedPriorities(prios);
    } catch (e: any) {
      console.error("Erreur chargement publicités admin:", e);
      Alert.alert("Erreur", "Impossible de charger la liste des publicités.");
    } finally {
      setLoadingAds(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      const ok = await isCurrentUserAdmin();
      setIsAdmin(ok);
      if (ok) {
        await loadAds();
      }
    };
    init();
  }, []);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("Erreur", "Le titre est obligatoire.");
      return;
    }
    if (!mediaUrl.trim()) {
      Alert.alert("Erreur", "L’URL du média est obligatoire.");
      return;
    }
    if (scope === "departement" && !departementCode.trim()) {
      Alert.alert(
        "Erreur",
        "Veuillez renseigner le code du département (ex : 75, 13, 59)."
      );
      return;
    }

    try {
      setSaving(true);

      await addDoc(collection(db, "ads"), {
        title: title.trim(),
        description: description.trim() || null,
        type,
        mediaUrl: mediaUrl.trim(),
        externalLink: externalLink.trim() || null,
        active: true,
        priority: Number(priority) || 1,
        scope,
        departementCode: scope === "departement" ? departementCode.trim() : null,
        createdAt: serverTimestamp(),
      });

      Alert.alert("Succès", "La publicité a été ajoutée avec succès.");
      setTitle("");
      setDescription("");
      setMediaUrl("");
      setExternalLink("");
      setDepartementCode("");
      setPriority("1");
      setType("image");
      setScope("national");

      loadAds();
    } catch (e: any) {
      console.error("Erreur ajout publicité:", e);
      Alert.alert(
        "Erreur",
        "Impossible d’ajouter la publicité. Réessayez plus tard."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateAd = async (ad: AdItem) => {
    const newTitle = editedTitles[ad.id]?.trim() ?? "";
    const newDesc = editedDescriptions[ad.id]?.trim() ?? "";
    const newPrioStr = editedPriorities[ad.id];
    const newPrio = newPrioStr ? Number(newPrioStr) : undefined;

    if (!newTitle) {
      Alert.alert("Erreur", "Le titre ne peut pas être vide.");
      return;
    }
    if (newPrioStr && Number.isNaN(newPrio)) {
      Alert.alert("Erreur", "La priorité doit être un nombre.");
      return;
    }

    try {
      const ref = doc(db, "ads", ad.id);
      await updateDoc(ref, {
        title: newTitle,
        description: newDesc || null,
        priority: newPrio ?? null,
      });
      loadAds();
    } catch (e: any) {
      console.error("Erreur mise à jour publicité:", e);
      Alert.alert(
        "Erreur",
        "Impossible de mettre à jour cette publicité pour le moment."
      );
    }
  };

  const handleDeleteAd = async (adId: string) => {
    Alert.alert(
      "Confirmation",
      "Supprimer définitivement cette publicité ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            try {
              const ref = doc(db, "ads", adId);
              await deleteDoc(ref);
              loadAds();
            } catch (e: any) {
              console.error("Erreur suppression publicité:", e);
              Alert.alert(
                "Erreur",
                "Impossible de supprimer cette publicité pour le moment."
              );
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  const renderTypeSelector = () => (
    <View style={styles.selectorRow}>
      <TouchableOpacity
        style={[
          styles.selectorButton,
          type === "image" && styles.selectorButtonActive,
        ]}
        onPress={() => setType("image")}
      >
        <Text
          style={[
            styles.selectorButtonText,
            type === "image" && styles.selectorButtonTextActive,
          ]}
        >
          Image
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.selectorButton,
          type === "video" && styles.selectorButtonActive,
        ]}
        onPress={() => setType("video")}
      >
        <Text
          style={[
            styles.selectorButtonText,
            type === "video" && styles.selectorButtonTextActive,
          ]}
        >
          Vidéo
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderScopeSelector = () => (
    <View style={styles.selectorRow}>
      <TouchableOpacity
        style={[
          styles.selectorButton,
          scope === "national" && styles.selectorButtonActive,
        ]}
        onPress={() => setScope("national")}
      >
        <Text
          style={[
            styles.selectorButtonText,
            scope === "national" && styles.selectorButtonTextActive,
          ]}
        >
          National
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.selectorButton,
          scope === "departement" && styles.selectorButtonActive,
        ]}
        onPress={() => setScope("departement")}
      >
        <Text
          style={[
            styles.selectorButtonText,
            scope === "departement" && styles.selectorButtonTextActive,
          ]}
        >
          Département
        </Text>
      </TouchableOpacity>
    </View>
  );

  if (isAdmin === null) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <ActivityIndicator size="large" color="#4E342E" />
        </View>
      </SafeAreaView>
    );
  }

  if (!isAdmin) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <Text style={styles.title}>
            Connexion requise pour accéder à l'administration
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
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
          <Text style={styles.title}>Gestion des publicités</Text>

          {/* Formulaire de création */}
          <Text style={styles.label}>Titre *</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Titre de la publicité"
            placeholderTextColor="#888"
            returnKeyType="next"
          />

          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder="Texte descriptif (optionnel)"
            placeholderTextColor="#888"
            multiline
          />

          <Text style={styles.label}>Type de contenu</Text>
          {renderTypeSelector()}

          <Text style={styles.label}>
            URL du média ({type === "image" ? "image JPG/PNG" : "vidéo / MP4"}) *
          </Text>
          <TextInput
            style={styles.input}
            value={mediaUrl}
            onChangeText={setMediaUrl}
            placeholder="https://..."
            placeholderTextColor="#888"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Lien externe (optionnel)</Text>
          <TextInput
            style={styles.input}
            value={externalLink}
            onChangeText={setExternalLink}
            placeholder="https://... (site, page promo, etc.)"
            placeholderTextColor="#888"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Ciblage géographique</Text>
          {renderScopeSelector()}

          {scope === "departement" && (
            <>
              <Text style={styles.label}>Code département *</Text>
              <TextInput
                style={styles.input}
                value={departementCode}
                onChangeText={setDepartementCode}
                placeholder="Ex : 75, 13, 59"
                placeholderTextColor="#888"
                keyboardType="numeric"
              />
            </>
          )}

          <Text style={styles.label}>Priorité (1 = le plus haut)</Text>
          <TextInput
            style={styles.input}
            value={priority}
            onChangeText={setPriority}
            placeholder="1"
            placeholderTextColor="#888"
            keyboardType="numeric"
          />

          <TouchableOpacity
            style={[styles.button, saving && styles.buttonDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            <Text style={styles.buttonText}>
              {saving ? "Enregistrement..." : "Enregistrer la publicité"}
            </Text>
          </TouchableOpacity>

          {/* Liste des publicités */}
          <Text style={[styles.title, { marginTop: 24 }]}>
            Publicités existantes
          </Text>

          {loadingAds ? (
            <ActivityIndicator size="small" color="#4E342E" />
          ) : ads.length === 0 ? (
            <Text style={styles.noAdsText}>
              Aucune publicité enregistrée pour le moment.
            </Text>
          ) : (
            ads.map((ad) => (
              <View key={ad.id} style={styles.adRow}>
                <View style={{ flex: 1 }}>
                  <TextInput
                    style={styles.adTitleInput}
                    value={editedTitles[ad.id] ?? ""}
                    onChangeText={(text) =>
                      setEditedTitles((prev) => ({ ...prev, [ad.id]: text }))
                    }
                    placeholder="Titre"
                    placeholderTextColor="#888"
                  />
                  <TextInput
                    style={styles.adDescInput}
                    value={editedDescriptions[ad.id] ?? ""}
                    onChangeText={(text) =>
                      setEditedDescriptions((prev) => ({
                        ...prev,
                        [ad.id]: text,
                      }))
                    }
                    placeholder="Description"
                    placeholderTextColor="#888"
                    multiline
                  />
                  <Text style={styles.adMeta}>
                    Type : {ad.type === "image" ? "Image" : "Vidéo"} | Scope :{" "}
                    {ad.scope === "departement"
                      ? `Département ${ad.departementCode ?? "?"}`
                      : "National"}
                  </Text>
                </View>

                <View style={styles.adActions}>
                  <TextInput
                    style={styles.priorityInput}
                    value={editedPriorities[ad.id] ?? ""}
                    onChangeText={(text) =>
                      setEditedPriorities((prev) => ({
                        ...prev,
                        [ad.id]: text,
                      }))
                    }
                    keyboardType="numeric"
                    placeholder="Prio"
                    placeholderTextColor="#888"
                  />
                  <TouchableOpacity
                    style={styles.updateButton}
                    onPress={() => handleUpdateAd(ad)}
                  >
                    <Text style={styles.updateButtonText}>Maj</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDeleteAd(ad.id)}
                  >
                    <Text style={styles.deleteButtonText}>Suppr.</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}

          <TouchableOpacity
            style={[styles.button, styles.backButton]}
            onPress={() => router.back()}
          >
            <Text style={styles.buttonText}>Retour</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFDE7",
  },
  container: {
    paddingTop: 12,
    paddingHorizontal: 12,
    paddingBottom: 20,
    backgroundColor: "#FFFDE7",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    color: "#4E342E",
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#4E342E",
    marginBottom: 4,
    marginTop: 10,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#BCAAA4",
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    color: "#000",
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  selectorRow: {
    flexDirection: "row",
    marginTop: 6,
    gap: 8,
  },
  selectorButton: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#BCAAA4",
    paddingVertical: 8,
    paddingHorizontal: 10,
    alignItems: "center",
  },
  selectorButtonActive: {
    backgroundColor: "#FFEB3B",
    borderColor: "#F9A825",
  },
  selectorButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#4E342E",
  },
  selectorButtonTextActive: {
    color: "#000",
  },
  button: {
    marginTop: 16,
    backgroundColor: "#FFEB3B",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
  backButton: {
    marginTop: 16,
    backgroundColor: "#FFE082",
  },
  noAdsText: {
    fontSize: 14,
    color: "#4E342E",
    marginTop: 8,
  },
  adRow: {
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: "#FFF9C4",
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  adTitleInput: {
    backgroundColor: "#FFFFFF",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#BCAAA4",
    paddingHorizontal: 6,
    paddingVertical: 4,
    fontSize: 13,
    color: "#000",
    marginBottom: 4,
  },
  adDescInput: {
    backgroundColor: "#FFFFFF",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#BCAAA4",
    paddingHorizontal: 6,
    paddingVertical: 4,
    fontSize: 12,
    color: "#000",
    minHeight: 40,
    textAlignVertical: "top",
    marginBottom: 4,
  },
  adMeta: {
    fontSize: 11,
    color: "#6D4C41",
  },
  adActions: {
    flexDirection: "column",
    alignItems: "flex-end",
    gap: 4,
  },
  priorityInput: {
    width: 54,
    backgroundColor: "#FFFFFF",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#BCAAA4",
    paddingHorizontal: 6,
    paddingVertical: 4,
    fontSize: 12,
    color: "#000",
    textAlign: "center",
  },
  updateButton: {
    backgroundColor: "#81C784",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  updateButtonText: {
    color: "#FFF",
    fontSize: 11,
    fontWeight: "700",
  },
  deleteButton: {
    backgroundColor: "#FF7043",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  deleteButtonText: {
    color: "#FFF",
    fontSize: 11,
    fontWeight: "700",
  },
});
