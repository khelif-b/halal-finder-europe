// context/GpsContext.tsx
import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
} from "react";
import { Region } from "react-native-maps";

export type MosqueMarker = {
  id: string;
  latitude: number;
  longitude: number;
  name: string;
  distanceKm: number;
};

export type RestaurantMarker = {
  id: string;
  latitude: number;
  longitude: number;
  name: string;
  distanceKm: number;
};

type GpsContextValue = {
  initialRegion: Region | null;
  setInitialRegion: (region: Region | null) => void;
  nearMosques: MosqueMarker[];
  setNearMosques: (mosques: MosqueMarker[]) => void;
  nearRestaurants: RestaurantMarker[];
  setNearRestaurants: (restaurants: RestaurantMarker[]) => void;
};

const GpsContext = createContext<GpsContextValue | undefined>(undefined);

type GpsProviderProps = {
  children: ReactNode;
};

export const GpsProvider = ({ children }: GpsProviderProps) => {
  const [initialRegion, setInitialRegion] = useState<Region | null>(null);
  const [nearMosques, setNearMosques] = useState<MosqueMarker[]>([]);
  const [nearRestaurants, setNearRestaurants] = useState<RestaurantMarker[]>(
    []
  );

  const value: GpsContextValue = {
    initialRegion,
    setInitialRegion,
    nearMosques,
    setNearMosques,
    nearRestaurants,
    setNearRestaurants,
  };

  return (
    <GpsContext.Provider value={value}>
      {children}
    </GpsContext.Provider>
  );
};

export const useGps = (): GpsContextValue => {
  const ctx = useContext(GpsContext);
  if (!ctx) {
    throw new Error("useGps must be used within a GpsProvider");
  }
  return ctx;
};