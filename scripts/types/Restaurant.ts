// scripts/types/Restaurant.ts

export type TriState = "oui" | "non" | "inconnu";

export type HalalConfiance = "faible" | "moyen" | "fort";
export type HalalSource = "auto_declare" | "verifie_admin" | "organisme";

export interface Restaurant {
  // Identité
  id: string;
  nom: string;
  adresse: string | null;
  code_postal: string | null;
  ville: string | null;
  pays: string | null;
  latitude: number | null;
  longitude: number | null;

  // Contact
  tel: string | null;
  site_web: string | null;

  // Halal / fiqh
  halal_status: "oui" | "non" | "inconnu" | "certifie";
  halal_certificateur: string | null;
  alcool_status: TriState;
  porc_status: TriState;
  salle_priere: TriState;

  // Confiance halal
  halal_confiance?: HalalConfiance;
  halal_source?: HalalSource;
  halal_certifie_par?: string | null;
  halal_dernier_controle?: string | null; // ISO string
  halal_commentaire?: string | null;

  // Type / cuisine
  type: string;
  cuisines: string[];

  // Métadonnées
  source: string | null;
  created_at: string;
  updated_at: string;
}
