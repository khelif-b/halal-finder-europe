// app/admin/_adminAccess.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { db } from "@/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";

export const USER_EMAIL_KEY = "user_email";

export async function isCurrentUserAdmin(): Promise<boolean> {
  try {
    const email = await AsyncStorage.getItem(USER_EMAIL_KEY);
    const emailNorm = email?.trim().toLowerCase();
    if (!emailNorm) return false;

    const ref = doc(db, "admins", emailNorm);
    const snap = await getDoc(ref);
    if (!snap.exists()) return false;

    const data = snap.data() as any;
    return data.role === "admin";
  } catch (e) {
    console.log("Erreur isCurrentUserAdmin:", e);
    return false;
  }
}
