// app/_layout.tsx
import React, { useEffect } from "react";
import { Slot } from "expo-router";
import { I18nManager, View, StyleSheet } from "react-native";
import Constants from "expo-constants"; // pour savoir si on est dans Expo Go [web:1075]

// ⚠️ On NE fait plus d'import direct de react-native-google-mobile-ads ici
// import mobileAds, { MaxAdContentRating } from "react-native-google-mobile-ads";

import "./i18n/i18n";
import { useUserPresence } from "@/hooks/presence";
import { AdsProvider } from "../context/AdsContext";
import { AppBannerAd } from "../components/AppBannerAd";

I18nManager.allowRTL(false);
I18nManager.forceRTL(false);

export default function RootLayout() {
  useUserPresence();

  useEffect(() => {
    const isExpoGo = Constants.appOwnership === "expo";

    if (isExpoGo) {
      console.log(
        "[Ads] Expo Go détecté, AdMob (react-native-google-mobile-ads) n'est pas initialisé dans ce contexte."
      );
      return;
    }

    // On est dans un dev build / prod : on peut charger dynamiquement le module ads
    try {
      // require dynamique pour éviter le crash au bundling dans Expo Go [web:1075]
      const adsModule = require("react-native-google-mobile-ads");
      const mobileAds = adsModule.default;
      const MaxAdContentRating = adsModule.MaxAdContentRating;

      mobileAds()
        .setRequestConfiguration({
          maxAdContentRating: MaxAdContentRating.PG,
          tagForChildDirectedTreatment: false,
          tagForUnderAgeOfConsent: false,
        })
        .then(() => {
          mobileAds()
            .initialize()
            .then(() => {
              console.log("[Ads] AdMob initialisé avec configuration (dev build / prod).");
            })
            .catch((err: unknown) => {
              console.log("[Ads] Erreur lors de l'initialisation AdMob:", err);
            });
        })
        .catch((err: unknown) => {
          console.log("[Ads] Erreur lors de la configuration AdMob:", err);
        });
    } catch (err) {
      console.log(
        "[Ads] Erreur lors du chargement dynamique de react-native-google-mobile-ads:",
        err
      );
    }
  }, []);

  return (
    <AdsProvider
      initialAdsEnabled={true}   // pubs activées
      initialTestMode={__DEV__}  // dev = test ads, prod = vraies ads
    >
      <View style={styles.container}>
        <View style={styles.content}>
          <Slot />
        </View>
        <View style={styles.bannerContainer}>
          <AppBannerAd />
        </View>
      </View>
    </AdsProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "rgb(222,241,237)",
  },
  content: {
    flex: 1,
  },
  bannerContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 4,
  },
});