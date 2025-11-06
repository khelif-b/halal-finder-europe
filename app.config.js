export default {
  expo: {
    name: "Halal Finder",
    slug: "halal-finder-eu",
    scheme: "halalfinder",
    version: "1.0.0",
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
      infoPlist: {
        NSLocationWhenInUseUsageDescription:
          "Cette application a besoin de votre position pour calculer la direction de La Mecque (Qibla) et localiser les restaurants/mosquées autour de vous.",
      },
    },
    android: {
      package: "com.kbeghri.halalfinder.android",
      adaptiveIcon: {
        foregroundImage: "./app/logo.jpg",
        backgroundColor: "#FFE082",
      },
      permissions: ["ACCESS_FINE_LOCATION", "ACCESS_COARSE_LOCATION"],
      // googleServicesFile supprimé ici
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
  },
};
