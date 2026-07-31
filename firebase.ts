// firebase.ts
// Ce fichier réutilise l'initialisation centralisée dans firebaseConfig.js

import { db, storage, auth, uploadImage, deleteImage } from "./firebaseConfig";

// On ré-exporte tout pour compatibilité avec l'ancien code
export { db, storage, auth, uploadImage, deleteImage };
