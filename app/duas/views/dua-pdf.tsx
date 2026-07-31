// app/duas/views/dua-pdf.tsx
import React, { useRef } from "react";
import { View, ActivityIndicator, Text, TouchableOpacity } from "react-native";
import { WebView } from "react-native-webview";
import { useLocalSearchParams, useRouter } from "expo-router";
import { duaPdfMap } from "../../../data/duaPdfMap";

export default function DuaPdfScreen() {
  const router = useRouter();
  const webViewRef = useRef<WebView | null>(null);

  const { duaId, title } = useLocalSearchParams<{
    duaId: string;
    title?: string;
  }>();

  const file = duaPdfMap[duaId ?? ""];

  if (!file) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 16,
        }}
      >
        <Text style={{ textAlign: "center" }}>
          PDF introuvable pour cette dua.
        </Text>
        <Text style={{ marginTop: 8, fontSize: 12, color: "#555" }}>
          ID reçu : {String(duaId ?? "undefined")}
        </Text>
      </View>
    );
  }

  const pdfUrl = `https://www.halal-finder-europe.com/view/${file}`;

  // zoom via injection JS dans la WebView
  const zoomIn = () => {
    webViewRef.current?.injectJavaScript(`
      (function() {
        const html = document.documentElement;
        const cur = parseFloat(html.style.zoom || '1');
        html.style.zoom = (cur + 0.1).toString();
      })();
      true;
    `);
  };

  const zoomOut = () => {
    webViewRef.current?.injectJavaScript(`
      (function() {
        const html = document.documentElement;
        const cur = parseFloat(html.style.zoom || '1');
        const next = Math.max(0.8, cur - 0.1);
        html.style.zoom = next.toString();
      })();
      true;
    `);
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      {/* Header fixe avec Retour + titre (en haut de l'écran, pas en bas) */}
      <View
        style={{
          paddingTop: 16,
          paddingBottom: 8,
          paddingHorizontal: 12,
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: "rgb(222,241,237)",
          borderBottomWidth: 1,
          borderBottomColor: "#d0d7de",
        }}
      >
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ fontSize: 16 }}>◀ {/** */}Retour</Text>
        </TouchableOpacity>

        <Text
          style={{
            marginLeft: 12,
            fontSize: 18,
            fontWeight: "700",
            flex: 1,
          }}
          numberOfLines={1}
        >
          {title || String(duaId || "Dua")}
        </Text>

        {/* Petite loupe + / - */}
        <View style={{ flexDirection: "row", marginLeft: 8 }}>
          <TouchableOpacity onPress={zoomOut}>
            <Text style={{ fontSize: 18, marginHorizontal: 4 }}>➖</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={zoomIn}>
            <Text style={{ fontSize: 18, marginHorizontal: 4 }}>➕</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* WebView occupe le reste de l'espace, bouton Retour reste toujours visible */}
      <View style={{ flex: 1 }}>
        <WebView
          ref={webViewRef}
          originWhitelist={["*"]}
          source={{ uri: pdfUrl }}
          style={{ flex: 1 }}
          startInLoadingState
          renderLoading={() => (
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <ActivityIndicator size="large" />
            </View>
          )}
        />
      </View>
    </View>
  );
}