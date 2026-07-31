// app/duas/pdf-viewer.tsx
import React, { useState } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Alert,
  Platform,
  ActivityIndicator,
  Linking,
  useWindowDimensions,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { WebView } from "react-native-webview";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function PdfViewer() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const isTablet = screenWidth >= 768;

  const file = params.file as string; // ex: "SAHIH-AL-BOUKHARI-1.pdf"
  const title = (params.title as string) || "Guide PDF";

  const pdfUrl = `https://www.halal-finder-europe.com/view/${file}`;

  const isIOS = Platform.OS === "ios";
  const [opening, setOpening] = useState(false);

  const openPdfAndroid = async () => {
    try {
      setOpening(true);
      const supported = await Linking.canOpenURL(pdfUrl);
      if (!supported) {
        Alert.alert(
          "Erreur",
          "Impossible d’ouvrir ce PDF sur cet appareil."
        );
        return;
      }
      await Linking.openURL(pdfUrl);
    } catch (e: any) {
      console.error("Erreur ouverture PDF Android:", e);
      Alert.alert(
        "Erreur",
        "Une erreur est survenue lors de l’ouverture du PDF."
      );
    } finally {
      setOpening(false);
    }
  };

  const handleOpenPdf = () => {
    if (isIOS) {
      // iOS : déjà affiché dans le WebView
      return;
    }
    openPdfAndroid();
  };

  return (
    <View
      style={[
        styles.container,
        { paddingBottom: Math.max(insets.bottom, 12) },
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{title}</Text>
      </View>

      <View
        style={[
          styles.body,
          isTablet && { maxWidth: 800, alignSelf: "center", width: "100%" },
        ]}
      >
        {isIOS ? (
          <WebView
            originWhitelist={["*"]}
            source={{ uri: pdfUrl }}
            style={styles.webview}
            startInLoadingState
          />
        ) : (
          <>
            <Text style={styles.infoText}>
              Sur Android, le PDF s’ouvre dans votre navigateur ou lecteur PDF.
              Le cache du navigateur évite en général les téléchargements
              répétés.
            </Text>
            <TouchableOpacity
              style={styles.openBtn}
              onPress={handleOpenPdf}
              disabled={opening}
            >
              {opening ? (
                <ActivityIndicator color="#181c24" />
              ) : (
                <Text style={styles.openText}>Ouvrir le PDF</Text>
              )}
            </TouchableOpacity>
          </>
        )}
      </View>

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backText}>‹ Retour</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#181c24",
  },
  header: {
    backgroundColor: "#262b36",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#3a3f4b",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFD700",
    textAlign: "center",
  },
  body: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
  infoText: {
    color: "#f5f5f5",
    fontSize: 14,
    textAlign: "center",
    marginTop: 40,
    marginHorizontal: 20,
    marginBottom: 16,
  },
  openBtn: {
    alignSelf: "center",
    backgroundColor: "#FFD700",
    paddingVertical: 10,
    paddingHorizontal: 40,
    borderRadius: 24,
  },
  openText: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#181c24",
  },
  bottomBar: {
    alignItems: "center",
    paddingTop: 8,
  },
  backBtn: {
    backgroundColor: "#FFD700",
    paddingVertical: 10,
    paddingHorizontal: 40,
    borderRadius: 24,
  },
  backText: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#181c24",
  },
});
