// components/AppBannerAd.tsx
import React from "react";
import { View, StyleSheet, Text } from "react-native";
import Constants from "expo-constants"; // pour savoir si on est dans Expo Go [web:1075]
import { useAds } from "../context/AdsContext";

export const AppBannerAd: React.FC = () => {
  const { bannerAdUnitId, registerAdError } = useAds();

  const isExpoGo = Constants.appOwnership === "expo";

  if (!bannerAdUnitId) {
    // pubs désactivées → ne rien afficher
    return null;
  }

  if (isExpoGo) {
    // En Expo Go, on NE charge PAS react-native-google-mobile-ads
    // pour éviter l'erreur RNGoogleMobileAdsModule. [web:1075]
    return (
      <View style={styles.container}>
        <Text style={styles.placeholderText}>
          Bannière pub désactivée dans Expo Go (module natif non disponible)
        </Text>
      </View>
    );
  }

  // En dev build / prod, on garde ta logique AdMob telle quelle
  try {
    const { BannerAd, BannerAdSize } = require("react-native-google-mobile-ads"); // chargement dynamique [web:1075]

    return (
      <View style={styles.container}>
        <BannerAd
          unitId={bannerAdUnitId}
          size={BannerAdSize.BANNER}
          requestOptions={{
            requestNonPersonalizedAdsOnly: true,
          }}
          onAdFailedToLoad={(error: unknown) =>
            registerAdError("AppBannerAd", error)
          }
        />
      </View>
    );
  } catch (err) {
    // Si jamais le module n'est pas dispo (par exemple mauvaise config dans un build),
    // on log l'erreur et on évite de faire planter l'app. [web:1075]
    console.log(
      "[AppBannerAd] Erreur lors du chargement de react-native-google-mobile-ads:",
      err
    );
    return null;
  }
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: {
    fontSize: 11,
    color: "#666",
  },
});

export default AppBannerAd;