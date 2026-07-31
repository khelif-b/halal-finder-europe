// app/duas/hajj-pdf/[id].tsx
import React from "react";
import {
  View,
  ActivityIndicator,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { WebView } from "react-native-webview";
import { hajjPdfMap } from "../../../data/hajjPdfMap";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function HajjPdfScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const file = id ? hajjPdfMap[id] : null;

  if (!id || !file) {
    return (
      <>
        <Stack.Screen options={{ title: "Guide Hajj" }} />
        <View
          style={[
            styles.container,
            { paddingBottom: (insets.bottom || 16) + 16 },
          ]}
        >
          <Text style={styles.errorText}>
            PDF introuvable pour ce guide du Hajj.
          </Text>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backText}>Retour</Text>
          </TouchableOpacity>
        </View>
      </>
    );
  }

  const pdfUrl = `https://www.halal-finder-europe.com/view/${file}`;

  return (
    <>
      <Stack.Screen options={{ title: "Guide Hajj" }} />
      <View
        style={[
          styles.page,
          { paddingBottom: Math.max(insets.bottom, 12) },
        ]}
      >
        <View style={styles.pdfContainer}>
          <WebView
            originWhitelist={["*"]}
            source={{ uri: pdfUrl }}
            style={styles.webview}
            startInLoadingState
          />
        </View>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backText}>Retour</Text>
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#181c24",
  },
  pdfContainer: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: "#181c24",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  errorText: {
    color: "#f5f5f5",
    fontSize: 16,
    marginBottom: 20,
    textAlign: "center",
  },
  footer: {
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: "#181c24",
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
