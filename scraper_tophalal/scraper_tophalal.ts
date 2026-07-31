import axios from "axios";
import * as cheerio from "cheerio";
import * as fs from "fs";

interface Restaurant {
  nom: string;
  adresse: string;
  codePostal: string;
  ville: string;
  tel: string;
  cuisine: string;
  type: string;
  halal: boolean;
  diet_halal: string;
  sallePriere: boolean;
  certificateur: string;
  certifie: string;
  pays: string;
}

const BASE_URL = "https://top-halal.fr";
const OUTPUT_FILE = "../restaurants-tophalal.json";
const DELAY_MS = 500;

const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

const MANUAL_CITIES = [
  "paris", "lyon", "marseille", "toulouse", "nice", "nantes", "strasbourg", "bordeaux", "lille", "rennes",
  "reims", "le-havre", "saint-etienne", "toulon", "grenoble", "dijon", "angers", "clermont-ferrand", "aix-en-provence", "brest",
  "villeurbanne", "amiens", "limoges", "nancy", "dunkerque", "montpellier", "mulhouse", "rouen", "caen", "saint-denis",
  "saint-paul", "orleans", "argenteuil", "aulnay-sous-bois", "montreuil", "ivry-sur-seine", "vitry-sur-seine", "creteil", "versailles", "saint-quentin",
  "givors", "vaulx-en-velin", "saint-fons", "venissieux", "oullins", "saint-genis-laval", "brignais", "grigny-sur-rhone", "rive-de-gier", "saint-chamond",
  "meyzieu", "decine", "tourcoing", "roubaix", "lens", "saint-martin-d-heres", "bron", "ecully", "valence", "avignon",
  "besancon", "sochaux", "le-grau-du-roi", "la-grande-motte", "agde", "le-cap-d-agde", "sete", "palavas-les-flots", "cannes", "carcassonne",
  "pau", "arcachon", "cognac", "brive", "aurillac", "niort", "vannes", "dinard", "laval", "meaux",
  "melun", "senlis", "arras", "bethune", "valenciennes", "charleville-mezieres", "thionville", "metz", "colmar", "belfort",
  "chalon-sur-saone", "macon", "bourg-en-bresse", "annecy", "annemasse", "thonon-les-bains", "gap", "menton", "le-puy-en-velay", "montlucon",
  "blois", "ales", "arles", "narbonne", "dax", "frejus", "saint-raphael", "lons-le-saunier", "grasse", "bourges",
  "beaune", "nevers", "moulins", "vichy", "montbeliard-sochaux", "selestat", "verdun", "sens", "chalon-en-champagne", "evreux",
  "roanne", "poitiers", "cholet", "hyeres", "lourdes", "saintes", "calais", "grande-synthe"
];

function extractPostalAndCity(
  adresseComplete: string
): { codePostal: string; ville: string } {
  const codePostalRegex = /\b(\d{5})\b/;
  const match = adresseComplete.match(codePostalRegex);

  if (match) {
    const codePostal = match[1];
    const indexAfter = adresseComplete.indexOf(codePostal) + codePostal.length;
    const reste = adresseComplete.substring(indexAfter).trim();
    const ville = reste.split(/\s*,\s*/)[0] || reste;
    return { codePostal, ville };
  }

  return { codePostal: "", ville: "" };
}

// Charger la page 1 d'une ville
async function getCityListingUrls(city: string): Promise<string[]> {
  const url = `${BASE_URL}/?select=&lp_s_loc=${encodeURIComponent(
    city
  )}&lp_s_tag=&lp_s_cat=&s=home&post_type=listing`;

  try {
    const response = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36",
      },
      timeout: 15000,
    });

    const $ = cheerio.load(response.data);
    const urls = new Set<string>();

    $("a[href*='/resto/']").each((_, el) => {
      const href = $(el).attr("href") || "";
      if (href.includes("/resto/")) {
        const fullUrl = href.startsWith("http")
          ? href
          : `${BASE_URL}${href.startsWith("/") ? "" : "/"}${href}`;
        urls.add(fullUrl.split("#")[0]);
      }
    });

    return Array.from(urls);
  } catch (err) {
    return [];
  }
}

// Scraper une fiche resto
async function scrapeRestaurantPage(
  url: string,
  city: string
): Promise<Restaurant | null> {
  try {
    const response = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36",
      },
      timeout: 15000,
    });

    const $ = cheerio.load(response.data);

    const nom =
      $("h1").first().text().trim() ||
      $(".lp-title, .listing-title, .entry-title").first().text().trim();

    const adresseComplete =
      $(".listing-address, .address, .lp-listing-address, .lp-address")
        .first()
        .text()
        .trim() ||
      $("address").first().text().trim();

    const { codePostal, ville: villeParsed } =
      extractPostalAndCity(adresseComplete);

    let tel = "";
    const telLink = $("a[href^='tel:']").first();
    if (telLink.length > 0) {
      const href = telLink.attr("href") || "";
      tel = href.replace("tel:", "").trim();
    }

    const cuisine =
      $("a[href*='/specialites/']")
        .map((_, el) => $(el).text().trim())
        .get()
        .filter((t) => t.length > 0)
        .join(";") ||
      $(".lp-tags, .listing-cat, .lp-listing-cat").first().text().trim();

    if (!nom) return null;

    return {
      nom,
      adresse: adresseComplete || "",
      codePostal: codePostal || "",
      ville: villeParsed || city,
      tel: tel || "",
      cuisine: cuisine || "",
      type: "restaurant",
      halal: true,
      diet_halal: "yes",
      sallePriere: false,
      certificateur: "",
      certifie: "ne sais pas",
      pays: "France",
    };
  } catch (err) {
    return null;
  }
}

// Scraper tous les restos d'une ville
async function scrapeCity(city: string): Promise<Restaurant[]> {
  console.log(`🏙️  ${city.toUpperCase()}`);

  const listingUrls = await getCityListingUrls(city);

  if (listingUrls.length === 0) {
    console.log(`   ⚠️  Aucun lien trouvé`);
    return [];
  }

  console.log(`   🔗 ${listingUrls.length} lien(s) détecté(s)`);

  const results: Restaurant[] = [];

  let index = 0;
  for (const url of listingUrls) {
    index++;
    process.stdout.write(`\r   📄 Scrape [${index}/${listingUrls.length}]...`);
    const resto = await scrapeRestaurantPage(url, city);
    if (resto) {
      results.push(resto);
    }
    await wait(DELAY_MS);
  }

  console.log(`\n   ✅ ${results.length} restaurant(s) scrapé(s)\n`);
  return results;
}

// Déduplication
function deduplicateRestaurants(restaurants: Restaurant[]): Restaurant[] {
  const seen = new Set<string>();
  const unique: Restaurant[] = [];

  for (const resto of restaurants) {
    const key = `${resto.nom}|${resto.adresse}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(resto);
    }
  }

  return unique;
}

// Main
async function main(): Promise<void> {
  console.log("🚀 Scraper Top Halal.fr - PAGE 1 SIMPLE\n");
  console.log(`📍 ${MANUAL_CITIES.length} villes à scraper\n`);

  const allData: Restaurant[] = [];
  let successCount = 0;

  for (const city of MANUAL_CITIES) {
    try {
      const restaurants = await scrapeCity(city);
      if (restaurants.length > 0) {
        allData.push(...restaurants);
        successCount++;
      }
    } catch (err) {
      console.error(`❌ Erreur ${city}`);
    }
  }

  const uniqueData = deduplicateRestaurants(allData);

  console.log(`\n📊 RÉSUMÉ FINAL`);
  console.log(`   Villes avec restos: ${successCount}/${MANUAL_CITIES.length}`);
  console.log(`   Restaurants trouvés: ${allData.length}`);
  console.log(`   Après déduplication: ${uniqueData.length}`);

  console.log(`\n💾 Sauvegarde en cours...`);
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(uniqueData, null, 2), "utf-8");
  console.log(`✅ Fichier généré: ${OUTPUT_FILE}`);
}

main().catch((err) => {
  console.error("❌ Erreur fatale:", err);
  process.exit(1);
});
