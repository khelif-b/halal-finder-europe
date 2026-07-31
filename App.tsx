// App.tsx
import React, { useEffect } from "react";
import { Alert, Platform } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import * as Notifications from "expo-notifications";
import mobileAds, { MaxAdContentRating } from "react-native-google-mobile-ads";

import LoginScreen from "./app/LoginScreen";
import HomeScreen from "./app/HomeScreen";
import { AdsProvider } from "./context/AdsContext";

const Stack = createNativeStackNavigator();

// Force l’inclusion des sons dans le bundle Expo
// (évite qu’ils soient tree-shakés)
const adhanAsset = require("./assets/sounds/adhan.mp3");
const bipAsset = require("./assets/sounds/bip.mp3");

// Handler global des notifications
Notifications.setNotificationHandler({
  handleNotification: async (): Promise<Notifications.NotificationBehavior> => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export default function App() {
  // Init des canaux Android pour les notifs
  useEffect(() => {
    const setupAndroidChannels = async () => {
      if (Platform.OS !== "android") return;

      // Canal Adhan
      await Notifications.setNotificationChannelAsync("adhan-channel", {
        name: "Adhan",
        importance: Notifications.AndroidImportance.MAX,
        // Android attend le "basename" qui correspond au fichier déclaré
        // dans le plugin expo-notifications (app.config.js)
        sound: "adhan",
        audioAttributes: {
          usage: Notifications.AndroidAudioUsage.ALARM,
          contentType: Notifications.AndroidAudioContentType.SONIFICATION,
        },
        lockscreenVisibility:
          Notifications.AndroidNotificationVisibility.PUBLIC,
      });

      // Canal Bip
      await Notifications.setNotificationChannelAsync("bip-channel", {
        name: "Bip",
        importance: Notifications.AndroidImportance.HIGH,
        sound: "bip",
        audioAttributes: {
          usage: Notifications.AndroidAudioUsage.ALARM,
          contentType: Notifications.AndroidAudioContentType.SONIFICATION,
        },
        lockscreenVisibility:
          Notifications.AndroidNotificationVisibility.PUBLIC,
      });
    };

    setupAndroidChannels();
  }, []);

  // Test optionnel de notif locale (passe SHOULD_TEST à true ponctuellement)
  useEffect(() => {
    const testNotifIfNeeded = async () => {
      const SHOULD_TEST = false; // mettre true une fois pour tester

      if (!SHOULD_TEST) return;

      const { status } = await Notifications.getPermissionsAsync();
      let finalStatus = status;
      if (finalStatus !== "granted") {
        const req = await Notifications.requestPermissionsAsync({
          ios: {
            allowAlert: true,
            allowBadge: true,
            allowSound: true,
          },
        });
        finalStatus = req.status;
      }
      if (finalStatus !== "granted") {
        Alert.alert("Notifications", "Permission non accordée.");
        return;
      }

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Test Adhan",
          body: "Si tu vois ceci, les notifications locales fonctionnent.",
          // iOS : on peut garder le nom complet
          // Android : le son sera pris depuis le channel "adhan-channel"
          sound: Platform.OS === "ios" ? "adhan.mp3" : "adhan",
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 5,
          channelId: "adhan-channel",
        },
      });
    };

    testNotifIfNeeded();
  }, []);

  // Init du SDK Google Mobile Ads
  useEffect(() => {
    mobileAds()
      .setRequestConfiguration({
        maxAdContentRating: MaxAdContentRating.PG,
        tagForChildDirectedTreatment: false,
        tagForUnderAgeOfConsent: false,
      })
      .then(() => {
        mobileAds().initialize();
      });
  }, []);

  return (
    <AdsProvider initialAdsEnabled={true} initialTestMode={__DEV__}>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Login">
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Home" component={HomeScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </AdsProvider>
  );
}
