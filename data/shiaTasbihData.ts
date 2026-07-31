// data/shiaTasbihData.ts

export type ShiaTasbihItem = {
  id: string;
  titleFr: string;
  arabic?: string;
  transliteration?: string;
  explanationFr: string;
};

export const shiaTasbihItems: ShiaTasbihItem[] = [
  {
    id: "tasbih-fatima",
    titleFr: "Tasbih de Sayyida Fâtima (34 / 33 / 33)",
    arabic: "ٱللّٰهُ أَكْبَرُ – ٱلْحَمْدُ لِلّٰهِ – سُبْحَانَ ٱللّٰهِ",
    transliteration: "Allâhu Akbar – Alhamdu lillâh – Subhâna Llâh",
    explanationFr:
      "Rappel après la prière ou avant de dormir : 34 fois Allâhu Akbar, 33 fois Alhamdu lillâh, 33 fois Subhâna Llâh. Un dhikr très recommandé dans la tradition ja‘farite.",
  },
  {
    id: "tahlil",
    titleFr: "Tahlîl : l’affirmation de l’unicité",
    arabic: "لَا إِلٰهَ إِلَّا ٱللّٰهُ",
    transliteration: "Lâ ilâha illâ Llâh",
    explanationFr:
      "Brève formule rappelant l’unicité d’Allah. Peut être répétée à tout moment, en marchant, en voiture ou entre deux activités.",
  },
  {
    id: "salawat",
    titleFr: "Salawât sur le Prophète et sa Famille",
    arabic: "ٱللّٰهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَآلِ مُحَمَّدٍ",
    transliteration: "Allâhumma salli ‘alâ Muhammad wa Âli Muhammad",
    explanationFr:
      "Envoyer des bénédictions sur le Prophète et sa Famille fait partie des meilleurs dhikrs, en particulier les vendredis et lors des invocations.",
  },
];
