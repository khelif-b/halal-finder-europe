"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var axios_1 = require("axios");
var cheerio = require("cheerio");
var fs = require("fs");
// Configuration
var BASE_URL = "https://top-halal.fr";
var OUTPUT_FILE = "restaurants-tophalal.json";
var DELAY_MS = 500; // délai entre les requêtes
// Fonction pour attendre
var wait = function (ms) {
    return new Promise(function (resolve) { return setTimeout(resolve, ms); });
};
// Fonction pour extraire les villes disponibles
function getAllCities() {
    return __awaiter(this, void 0, void 0, function () {
        var response, $_1, cities_1, cityArray, err_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log("📍 Récupération de la liste des villes...");
                    _a.label = 1;
                case 1:
                    _a.trys.push([1, 3, , 4]);
                    return [4 /*yield*/, axios_1.default.get(BASE_URL)];
                case 2:
                    response = _a.sent();
                    $_1 = cheerio.load(response.data);
                    cities_1 = new Set();
                    // Extraire les villes mentionnées dans les liens /restos/
                    $_1("a[href*='/restos/']").each(function (i, el) {
                        var href = $_1(el).attr("href");
                        if (href) {
                            var match = href.match(/\/restos\/([^/?]+)/);
                            if (match) {
                                var city = match[1].replace(/-/g, " ");
                                cities_1.add(city);
                            }
                        }
                    });
                    cityArray = Array.from(cities_1).sort();
                    console.log("\u2705 ".concat(cityArray.length, " villes trouv\u00E9es:"));
                    console.log(cityArray.join(", "));
                    return [2 /*return*/, cityArray];
                case 3:
                    err_1 = _a.sent();
                    console.error("❌ Erreur lors de la récupération des villes:", err_1 instanceof Error ? err_1.message : String(err_1));
                    return [2 /*return*/, []];
                case 4: return [2 /*return*/];
            }
        });
    });
}
// Fonction pour scraper les restaurants d'une ville à une page donnée
function scrapeCityPage(city_1) {
    return __awaiter(this, arguments, void 0, function (city, page) {
        var url, response, $_2, restaurants_1, err_2;
        if (page === void 0) { page = 1; }
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    url = "".concat(BASE_URL, "/?select=&lp_s_loc=").concat(encodeURIComponent(city), "&lp_s_tag=&lp_s_cat=&s=home&post_type=listing&paged=").concat(page);
                    _a.label = 1;
                case 1:
                    _a.trys.push([1, 3, , 4]);
                    return [4 /*yield*/, axios_1.default.get(url, {
                            headers: {
                                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                            },
                        })];
                case 2:
                    response = _a.sent();
                    $_2 = cheerio.load(response.data);
                    restaurants_1 = [];
                    // Extraire les restaurants de la page
                    $_2(".listing-item").each(function (i, el) {
                        var $el = $_2(el);
                        var nom = $el.find("h3 a, h2 a").first().text().trim();
                        var urlRestaurant = $el.find("h3 a, h2 a").first().attr("href");
                        var cuisine = $el.find('a[href*="/specialites/"]').first().text().trim();
                        var adresse = $el.find(".listing-address").text().trim();
                        if (nom && urlRestaurant) {
                            restaurants_1.push({
                                nom: nom,
                                url: urlRestaurant,
                                cuisine: cuisine,
                                adresse: adresse,
                                ville: city,
                                source: "top-halal.fr",
                            });
                        }
                    });
                    return [2 /*return*/, {
                            page: page,
                            city: city,
                            count: restaurants_1.length,
                            restaurants: restaurants_1,
                        }];
                case 3:
                    err_2 = _a.sent();
                    console.error("\u274C Erreur lors du scraping de ".concat(city, " page ").concat(page, ":"), err_2 instanceof Error ? err_2.message : String(err_2));
                    return [2 /*return*/, {
                            page: page,
                            city: city,
                            count: 0,
                            restaurants: [],
                        }];
                case 4: return [2 /*return*/];
            }
        });
    });
}
// Fonction pour scraper toutes les pages d'une ville
function scrapeAllPagesForCity(city_1) {
    return __awaiter(this, arguments, void 0, function (city, maxPages) {
        var allRestaurants, currentPage, hasMorePages, result;
        if (maxPages === void 0) { maxPages = 100; }
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log("\n\uD83C\uDFD9\uFE0F  Scraping ".concat(city, "..."));
                    allRestaurants = [];
                    currentPage = 1;
                    hasMorePages = true;
                    _a.label = 1;
                case 1:
                    if (!(hasMorePages && currentPage <= maxPages)) return [3 /*break*/, 6];
                    console.log("  \uD83D\uDCC4 Page ".concat(currentPage, "..."));
                    return [4 /*yield*/, scrapeCityPage(city, currentPage)];
                case 2:
                    result = _a.sent();
                    if (!(result.count === 0)) return [3 /*break*/, 3];
                    hasMorePages = false;
                    console.log("  \u2705 Fin : page ".concat(currentPage - 1, " \u00E9tait la derni\u00E8re"));
                    return [3 /*break*/, 5];
                case 3:
                    allRestaurants.push.apply(allRestaurants, result.restaurants);
                    console.log("    ".concat(result.count, " restaurants trouv\u00E9s (total: ").concat(allRestaurants.length, ")"));
                    currentPage++;
                    return [4 /*yield*/, wait(DELAY_MS)];
                case 4:
                    _a.sent(); // Respecter le site
                    _a.label = 5;
                case 5: return [3 /*break*/, 1];
                case 6:
                    console.log("\u2705 ".concat(city, " : ").concat(allRestaurants.length, " restaurants au total\n"));
                    return [2 /*return*/, allRestaurants];
            }
        });
    });
}
// Fonction principale
function main() {
    return __awaiter(this, void 0, void 0, function () {
        var cities, allData, _i, cities_2, city, restaurants;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log("🚀 Scraper Top Halal.fr (TypeScript)");
                    console.log("=====================================\n");
                    return [4 /*yield*/, getAllCities()];
                case 1:
                    cities = _a.sent();
                    if (cities.length === 0) {
                        console.log("⚠️  Aucune ville trouvée. Arrêt.");
                        process.exit(1);
                    }
                    allData = [];
                    _i = 0, cities_2 = cities;
                    _a.label = 2;
                case 2:
                    if (!(_i < cities_2.length)) return [3 /*break*/, 5];
                    city = cities_2[_i];
                    return [4 /*yield*/, scrapeAllPagesForCity(city, 100)];
                case 3:
                    restaurants = _a.sent();
                    allData.push.apply(allData, restaurants);
                    _a.label = 4;
                case 4:
                    _i++;
                    return [3 /*break*/, 2];
                case 5:
                    // Étape 3 : Sauvegarder
                    console.log("\n💾 Sauvegarde...");
                    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(allData, null, 2), "utf-8");
                    console.log("\u2705 ".concat(allData.length, " restaurants sauvegard\u00E9s dans ").concat(OUTPUT_FILE));
                    return [2 /*return*/];
            }
        });
    });
}
main().catch(function (err) {
    console.error("❌ Erreur fatale:", err instanceof Error ? err.message : String(err));
    process.exit(1);
});
