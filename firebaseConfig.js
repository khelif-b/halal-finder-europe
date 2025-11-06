import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCyF-9ZEh1HvZiMPdgvA0f1gNJdndFZahE",
  authDomain: "finder-halal-europe.firebaseapp.com",
  projectId: "finder-halal-europe",
  storageBucket: "finder-halal-europe.appspot.com",
  messagingSenderId: "1043193191537",
  appId: "1:1043193191537:web:59768599d04cdd7c5c4fd0",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export async function uploadImage(fileUri, path) {
  try {
    const response = await fetch(fileUri);
    const blob = await response.blob();
    const storageRef = ref(storage, path);
    const snapshot = await uploadBytes(storageRef, blob);
    const url = await getDownloadURL(snapshot.ref);
    return url;
  } catch (error) {
    console.error("Erreur upload Firebase :", error.message);
    throw error;
  }
}

export async function deleteImage(path) {
  try {
    const storageRef = ref(storage, path);
    await deleteObject(storageRef);
    console.log("🗑️ Image supprimée :", path);
    return true;
  } catch (error) {
    console.error("Erreur suppression Storage :", error.message);
    throw error;
  }
}
