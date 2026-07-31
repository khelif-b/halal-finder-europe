// hooks/presence.js
import { useEffect } from "react";
import {
  getDatabase,
  ref,
  onDisconnect,
  onValue,
  set,
} from "firebase/database";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { initializeApp, getApps, getApp } from "firebase/app";

const firebaseConfig = {
  apiKey: "AIzaSyCyF-9ZEh1HvZiMPdgvA0f1gNJdndFZahE",
  authDomain: "finder-halal-europe.firebaseapp.com",
  projectId: "finder-halal-europe",
  storageBucket: "finder-halal-europe.appspot.com",
  messagingSenderId: "1043193191537",
  appId: "1:1043193191537:web:59768599d04cdd7c5c4fd0",
  databaseURL:
    "https://finder-halal-europe-default-rtdb.europe-west1.firebasedatabase.app",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const rtdb = getDatabase(app);

const USER_EMAIL_KEY = "user_email";

function emailToUid(email) {
  const emailNorm = email.trim().toLowerCase();
  return (
    "email_" +
    emailNorm
      .replace(/\./g, "_")
      .replace(/#/g, "_")
      .replace(/\$/g, "_")
      .replace(/\[/g, "_")
      .replace(/\]/g, "_")
      .replace(/\//g, "_")
  );
}

export const useUserPresence = () => {
  useEffect(() => {
    let isCancelled = false;

    const setupPresence = async () => {
      const email = await AsyncStorage.getItem(USER_EMAIL_KEY);
      if (!email || isCancelled) return;

      const uid = emailToUid(email);

      const statusRef = ref(rtdb, `/status/${uid}`);
      const connectedRef = ref(rtdb, ".info/connected");

      const connectedCallback = (snap) => {
        if (snap.val() === false) return;

        onDisconnect(statusRef).set({
          state: "offline",
          last_changed: Date.now(),
        });

        set(statusRef, {
          state: "online",
          last_changed: Date.now(),
        });
      };

      onValue(connectedRef, connectedCallback);
    };

    setupPresence();

    return () => {
      isCancelled = true;
    };
  }, []);
};
