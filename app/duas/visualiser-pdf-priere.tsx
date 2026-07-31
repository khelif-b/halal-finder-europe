// app/duas/visualiser-pdf-priere.tsx
import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

const DEFAULT_URL =
  "https://www.halal-finder-europe.com/view/priere-sunnite.pdf";

export default function VisualiserPdfPriereScreen() {
  const router = useRouter();
  const { url, title } = useLocalSearchParams<{
    url?: string;
    title?: string;
  }>();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();

  const isDark = colorScheme === "dark";
  const bgColor = isDark ? "#020617" : "#ffffff";
  const textColor = isDark ? "#e5e7eb" : "#111827";
  const buttonBg = isDark ? "#facc15" : "#FFD700";
  const buttonTextColor = "#181c24";

  const pdfUrl = typeof url === "string" && url.length > 0 ? url : DEFAULT_URL;

  return (
    <View
      style={[
        styles.page,
        {
          backgroundColor: bgColor,
          paddingTop: insets.top + 8,
          paddingBottom: Math.max(insets.bottom, 4),
        },
      ]}
    >
      <View style={styles.topBar}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: buttonBg }]}
          onPress={() => router.back()}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={[styles.backText, { color: buttonTextColor }]}>
            Retour
          </Text>
        </TouchableOpacity>

        <Text style={[styles.title, { color: textColor }]}>
          {typeof title === "string" && title.length > 0
            ? title
            : "Visuel prière"}
        </Text>
      </View>

      <WebView
        source={{ uri: pdfUrl }}
        style={styles.webview}
        startInLoadingState
        renderLoading={() => (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={buttonBg} />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    marginBottom: 4,
  },
  backBtn: {
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 20,
    marginRight: 8,
  },
  backText: {
    fontSize: 14,
    fontWeight: "700",
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  webview: {
    flex: 1,
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});