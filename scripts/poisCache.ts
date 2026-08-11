// scripts/poisCache.ts
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/firebaseConfig";

export type Poi = {
  id: string;
  name: string;
  type: "mosque" | "restaurant";
  latitude: number;
  longitude: number;
};

let allPoisCache: Poi[] | null = null;
let loadingPromise: Promise<Poi[]> | null = null;

export async function loadAllPois(): Promise<Poi[]> {
  if (allPoisCache) return allPoisCache;
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    try {
      const snapMosques = await getDocs(collection(db, "mosquees"));
      const snapRestos = await getDocs(collection(db, "restaurants"));

      const mosques: Poi[] = snapMosques.docs
        .map((d) => {
          const x: any = d.data();
          if (typeof x.latitude !== "number" || typeof x.longitude !== "number") return null;
          return {
            id: d.id,
            name: x.name || x.nom || "Mosquée",
            type: "mosque",
            latitude: x.latitude,
            longitude: x.longitude,
          } as Poi;
        })
        .filter(Boolean) as Poi[];

      const restos: Poi[] = snapRestos.docs
        .map((d) => {
          const x: any = d.data();
          if (typeof x.latitude !== "number" || typeof x.longitude !== "number") return null;
          return {
            id: d.id,
            name: x.name || x.nom || "Restaurant halal",
            type: "restaurant",
            latitude: x.latitude,
            longitude: x.longitude,
          } as Poi;
        })
        .filter(Boolean) as Poi[];

      allPoisCache = [...mosques, ...restos];
      return allPoisCache;
    } catch (e: unknown) {
      console.log("Erreur chargement POIs cache:", e);
      throw e;
    } finally {
      // On garde la promesse pour éviter de relancer un nouveau chargement
    }
  })();

  return loadingPromise;
}

export function getAllPoisSync(): Poi[] | null {
  return allPoisCache;
}