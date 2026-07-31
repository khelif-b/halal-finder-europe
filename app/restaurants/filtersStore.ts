// app/restaurants/filtersStore.ts
import type { Restaurant } from "@models/Restaurant";

// mêmes clés que dans index.tsx
export type RestaurantTypeKey = "restaurant" | "gastro" | "snack" | "point_chaud";

export type FiltersState = {
  searchText: string;
  selectedTypes: RestaurantTypeKey[];
  filterCertifie: "tous" | "oui" | "non";
  filterAlcool: "tous" | "oui" | "non";
  filterPorc: "tous" | "oui" | "non";
  filterSalle: "tous" | "oui" | "non"; // utilisé pour terrasse
};

export const defaultFiltersState: FiltersState = {
  searchText: "",
  selectedTypes: [],
  filterCertifie: "tous",
  filterAlcool: "tous",
  filterPorc: "tous",
  filterSalle: "tous",
};

// caches en mémoire
let filtersCache: FiltersState = { ...defaultFiltersState };
let restaurantsCache: Restaurant[] | null = null;
let cityCache: string | null = null;

// --- Filtres
export const getFiltersCache = (): FiltersState => filtersCache;

export const setFiltersCache = (partial: Partial<FiltersState>): void => {
  filtersCache = { ...filtersCache, ...partial };
};

// --- Restaurants
export const getRestaurantsCache = (): Restaurant[] | null => restaurantsCache;

export const setRestaurantsCache = (items: Restaurant[]): void => {
  restaurantsCache = items;
};

// --- Ville
export const getCityCache = (): string | null => cityCache;

export const setCityCache = (city: string | null): void => {
  cityCache = city;
};
