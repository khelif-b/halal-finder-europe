// app/types/Restaurant.ts

import type {
  TriState,
  HalalConfiance,
  HalalSource,
  Restaurant as BaseRestaurant,
} from "../../scripts/types/Restaurant";

// On ré-exporte les autres types tels quels
export type { TriState, HalalConfiance, HalalSource };

// On étend Restaurant avec les champs bruts présents dans Firestore
export interface Restaurant extends BaseRestaurant {
  diet_halal?: string | null; // ex: "oui"
  halal?: boolean | null;     // ex: true/false

  // champ unifié pour l'organisme de certification
  organisme?: string | null;
}
