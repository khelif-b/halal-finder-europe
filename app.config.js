import "dotenv/config";

export default {
  expo: {
    name: "Halal Vibe",
    slug: "halal-finder-eu",
    scheme: "halalvibe",

    version: "1.3.4",

    orientation: "portrait",
    platforms: ["ios", "android", "web"],
    icon: "./app/logo.jpg",
    userInterfaceStyle: "light",
    splash: {
      image: "./app/logo.jpg",
      resizeMode: "contain",
      backgroundColor: "#FFF8E1",
    },
    assetBundlePatterns: ["**/*"],
    jsEngine: "hermes",

    ios: {
      supportsTablet: true,
      googleServicesFile: "./GoogleService-Info.plist",
      bundleIdentifier: "com.kbeghri.halalfinder",
      buildNumber: "36", // incrémenté (35 → 36)
      sound: true,
      infoPlist: {
        NSLocationWhenInUseUsageDescription:
          "Cette application a besoin de votre position pour calculer la direction de La Mecque (Qibla) et localiser les restaurants/mosquées autour de vous.",
        ITSAppUsesNonExemptEncryption: false,
      },
    },

    android: {
      package: "com.kbeghri.halalfinder.android",
      versionCode: 53, // incrémenté (52 → 53)
      adaptiveIcon: {
        foregroundImage: "./app/logo.jpg",
        backgroundColor: "#FFE082",
      },
      permissions: ["ACCESS_FINE_LOCATION", "ACCESS_COARSE_LOCATION"],
      softwareKeyboardLayoutMode: "pan",
      config: {
        googleMaps: {
          apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_ANDROID,
        },
      },
    },

    web: {
      favicon: "./app/logo.jpg",
    },

    extra: {
      eas: {
        projectId: "dad7eb5a-194c-4707-8a1c-a65b67a27a75",
      },
      googleMapsApiKeyIos: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
      googleMapsApiKeyAndroid:
        process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_ANDROID,
    },

    owner: "khelif",
    updates: {
      url: "https://u.expo.dev/dad7eb5a-194c-4707-8a1c-a65b67a27a75",
    },
    runtimeVersion: {
      policy: "appVersion",
    },

    plugins: [
      "expo-router",
      "expo-localization",
      "expo-asset",
      "@react-native-community/datetimepicker",
      "expo-web-browser",
      [
        "react-native-google-mobile-ads",
        {
          androidAppId: "ca-app-pub-3770827382234019~6250660026",
          iosAppId: "ca-app-pub-3770827382234019~1122262908",
        },
      ],
      [
        "expo-notifications",
        {
          sounds: ["./assets/sounds/adhan.mp3", "./assets/sounds/bip.mp3"],
        },
      ],
    ],
  },
};