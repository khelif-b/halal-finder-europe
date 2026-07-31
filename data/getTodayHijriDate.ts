// data/getTodayHijriDate.ts
import uq from "@umalqura/core";

// Représente une date hijri simplifiée (jour + mois)
export interface HijriDateLike {
  day: number;   // jour hijri (1 à 30)
  month: number; // mois hijri (1 à 12)
}

/**
 * Retourne la date hijri du jour selon le calendrier Umm al‑Qura
 * et affiche un log détaillé dans la console pour vérifier.
 */
export async function getTodayHijriDate(): Promise<HijriDateLike | null> {
  try {
    // Récupère la date actuelle au format Umm al‑Qura
    const d = uq(); // d.hd = jour, d.hm = mois (0 à 11)

    const day = d.hd;        // jour hijri
    const month = d.hm + 1;  // passage de 0–11 à 1–12

    const now = new Date();

    // LOG DE DEBUG : vérifie ici ce que voit réellement l’application
    console.log("HIJRI TODAY DEBUG", {
      date_gregorienne_actuelle: now.toISOString(),
      jour_hijri: day,
      mois_hijri: month,
    });

    // On renvoie la date hijri du jour au reste de l’app
    return { day, month };
  } catch (e) {
    console.log("Erreur getTodayHijriDate:", e);
    return null;
  }
}
