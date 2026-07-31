// app/duas/sunnites/bukhari.tsx
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAds } from "../../../context/AdsContext";

export default function BukhariScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setAdsEnabled } = useAds();

  useEffect(() => {
    // pas de pubs sur l’écran de redirection vers le PDF de Sahih Al-Boukhari
    setAdsEnabled(false);
    return () => {
      setAdsEnabled(true);
    };
  }, [setAdsEnabled]);

  useEffect(() => {
    router.replace({
      pathname: "/duas/pdf-viewer",
      params: {
        file: "SAHIH-AL-BOUKHARI-1.pdf",
        title: "Sahih Al-Boukhari",
      },
    });
  }, [router]);

  return (
    <View
      style={[
        styles.container,
        { paddingBottom: Math.max(insets.bottom, 12) },
      ]}
    >
      <ActivityIndicator size="large" />
      <Text style={styles.text}>Ouverture du PDF…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  text: {
    marginTop: 12,
    color: "#181c24",
  },
});
