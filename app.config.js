export default {
  expo: {
    name: "Halal Vibe",
    slug: "halal-finder-eu",
    scheme: "halalvibe",

    // Version marketing (visible sur les stores)
    // ↑ à mettre à la nouvelle version visible sur App Store / Play Store
    version: "1.2.9",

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
      // Numéro de build iOS incrémenté (string, doit augmenter)
      buildNumber: "31",
      sound: true,
      infoPlist: {
        NSLocationWhenInUseUsageDescription:
          "Cette application a besoin de votre position pour calculer la direction de La Mecque (Qibla) et localiser les restaurants/mosquées autour de vous.",
        ITSAppUsesNonExemptEncryption: false,
      },
    },

    android: {
      package: "com.kbeghri.halalfinder.android",
      // versionCode incrémenté (entier, doit toujours augmenter)
      versionCode: 48,
      adaptiveIcon: {
        foregroundImage: "./app/logo.jpg",
        backgroundColor: "#FFE082",
      },
      permissions: ["ACCESS_FINE_LOCATION", "ACCESS_COARSE_LOCATION"],
      softwareKeyboardLayoutMode: "pan",
    },

    web: {
      favicon: "./app/logo.jpg",
      firebase: {
        vapidKey: "brUytN3NYf-fGeuwqzSkJOIzRar8rrDE3EWcp53Ms2E",
      },
    },

    extra: {
      eas: {
        projectId: "dad7eb5a-194c-4707-8a1c-a65b67a27a75",
      },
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
          sounds: [
            "./assets/sounds/adhan.mp3",
            "./assets/sounds/bip.mp3",
          ],
        },
      ],
    ],
  },
};