// mettreAJourJanazas.cjs
// Met à jour les janazas depuis le site public Janaza.
// - Lecture avec Puppeteer
// - Clic automatique sur bouton "Voir plus" / "Charger plus"
// - Scroll fenêtre + conteneurs internes
// - Dédoublonnage
// - Recherche / création mosquée (uniquement si vraiment une mosquée)
// - Création dans janazas_en_attente
//
// Simulation : node mettreAJourJanazas.cjs
// Application : node mettreAJourJanazas.cjs --apply

const puppeteer = require("puppeteer");
const admin = require("firebase-admin");
const fs = require("fs");
const path = require("path");

const PROJECT_ID = "finder-halal-europe";
const URL_PAGE = "https://www.janazaapp.fr/prayers/france";
const DOSSIER = path.join(__dirname, "janazas_recuperees");

const OWNER_UID = "Z4M2NF6azpRT68EshGIFjAJfRKw1";
const CREATED_BY = "kbeghri@gmail.com";

const APPLY = process.argv.includes("--apply");
const serviceAccountPath = path.join(__dirname, "serviceAccountKey.json");

const serviceAccount = JSON.parse(
  fs.readFileSync(serviceAccountPath, "utf8").replace(/^\uFEFF/, "")
);

if (serviceAccount.project_id !== PROJECT_ID) {
  throw new Error("Clé Firebase du mauvais projet. Aucune écriture.");
}

const app = admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: PROJECT_ID,
});

const db = admin.firestore(app);

function normaliser(texte) {
  return (texte || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "")
    .trim();
}

function convertirDateIso(dateFr) {
  const [jour, mois, annee] = dateFr.split("/");
  return `${annee}-${mois}-${jour}`;
}

function convertirHeure(heure) {
  return heure.replace(":", "h");
}

function calculerAutoDeleteAt(dateIso) {
  const date = new Date(`${dateIso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  date.setUTCHours(0, 0, 0, 0);
  return admin.firestore.Timestamp.fromDate(date);
}

function extraireJanazas(texte) {
  const lignes = texte
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const regexDate =
    /^(\d{2}\/\d{2}\/\d{4})\s*·\s*(\d{1,2}:\d{2})(?:\s*·\s*(.+))?$/;

  const resultats = [];
  let courante = null;

  for (let i = 0; i < lignes.length; i++) {
    const match = lignes[i].match(regexDate);

    if (match) {
      if (courante) resultats.push(courante);

      courante = {
        date_janaza: match[1],
        heure_janaza: match[2],
        priere: match[3] || "",
        nom: "",
        lieu: "",
        mosquee: "",
        adresse: "",
        ville: "",
      };

      if (lignes[i + 1] && !/^\d+$/.test(lignes[i + 1])) {
        courante.nom = lignes[i + 1];
        i++;
      }

      if (lignes[i + 1] && !/^\d+$/.test(lignes[i + 1])) {
        courante.lieu = lignes[i + 1];
        i++;
      }
    }
  }

  if (courante) resultats.push(courante);

  for (const j of resultats) {
    const lieu = j.lieu || "";

    const mosqueeMatch = lieu.match(
      /^(.*?(?:Mosquée|Grande Mosquée|Association)[^,]*)/i
    );

    if (mosqueeMatch) {
      j.mosquee = mosqueeMatch[1].trim();
    }

    const parties = lieu.split(",").map((p) => p.trim());

    if (parties.length >= 2) {
      j.ville = parties[parties.length - 2] || "";
      j.adresse = parties.slice(0, -2).join(", ");
    }
  }

  return resultats;
}

function cleJanaza(j) {
  return [
    normaliser(j.nom),
    j.date_janaza,
    j.heure_janaza,
    normaliser(j.mosquee || j.lieu),
  ].join("|");
}

async function janazaExiste(cle) {
  const snapshot = await db
    .collection("janazas")
    .where("cle_dedoublonnage", "==", cle)
    .limit(1)
    .get();

  if (!snapshot.empty) return true;

  const snapshotAttente = await db
    .collection("janazas_en_attente")
    .where("cle_dedoublonnage", "==", cle)
    .limit(1)
    .get();

  return !snapshotAttente.empty;
}

async function chercherMosquee(nom, ville) {
  const nomNorm = normaliser(nom);
  const villeNorm = normaliser(ville);

  const snapshot = await db.collection("mosquees").get();

  for (const doc of snapshot.docs) {
    const data = doc.data();
    const nomDoc = normaliser(data.name);
    const villeDoc = normaliser(data.city);

    if (nomDoc && nomNorm && nomDoc.includes(nomNorm)) {
      if (!villeNorm || !villeDoc || villeDoc.includes(villeNorm)) {
        return doc.id;
      }
    }
  }

  return null;
}

async function creerMosquee(j) {
  const data = {
    name: j.mosquee || "Mosquée à vérifier",
    address: j.adresse || "",
    city: (j.ville || "").toUpperCase(),
    postcode: "",
    geocodedAddress: [j.adresse, j.ville, "France"]
      .filter(Boolean)
      .join(", "),
    geocodedAt: null,
    latitude: null,
    longitude: null,
    phone: "",
    website_url: "",
    mosque_url: "",
    src_page: "",
    departement: "",
    capacity: 0,
    surface_m2: 0,
    ablutions_femmes: false,
    ablutions_hommes: true,
    cours_arabe: false,
    cours_islam: false,
    joumoua: null,
    men_space: true,
    women_space: false,
    preche_francais: false,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    createdBy: CREATED_BY,
    source: "janaza",
  };

  const ref = await db.collection("mosquees").add(data);
  return ref.id;
}

function compterJanazas(texte) {
  const regex = /(\d{2}\/\d{2}\/\d{4})\s*·\s*(\d{1,2}:\d{2})/g;
  return (texte.match(regex) || []).length;
}

async function chargerToutesLesJanazas(page) {
  let dernierNombre = 0;
  let tentativesSansChangement = 0;

  console.log("Chargement de toutes les janazas...");

  for (let i = 0; i < 150; i++) {
    const texte = await page.evaluate(() => document.body.innerText);
    const nombreActuel = compterJanazas(texte);

    console.log(`Janazas détectées : ${nombreActuel}`);

    if (nombreActuel === dernierNombre) {
      tentativesSansChangement++;
    } else {
      tentativesSansChangement = 0;
    }

    if (tentativesSansChangement >= 8) {
      console.log("Plus de nouvelles janazas détectées.");
      break;
    }

    dernierNombre = nombreActuel;

    // 1. Clic sur un éventuel bouton "Voir plus"
    const boutonClique = await page.evaluate(() => {
      const mots = [
        "voir plus",
        "charger plus",
        "afficher plus",
        "load more",
        "more",
        "plus",
      ];

      const elements = Array.from(
        document.querySelectorAll("button, a, div, span")
      );

      for (const el of elements) {
        const texteEl = (el.innerText || "").trim().toLowerCase();

        if (!texteEl || texteEl.length > 40) continue;

        if (mots.some((mot) => texteEl === mot || texteEl.includes(mot))) {
          const rect = el.getBoundingClientRect();

          if (rect.width > 0 && rect.height > 0) {
            el.scrollIntoView({ block: "center" });
            el.click();
            return texteEl;
          }
        }
      }

      return null;
    });

    if (boutonClique) {
      console.log(`Bouton cliqué : "${boutonClique}"`);
      await new Promise((r) => setTimeout(r, 2500));
      continue;
    }

    // 2. Scroll de la fenêtre
    await page.evaluate(() => {
      window.scrollTo(0, document.body.scrollHeight);
    });

    await new Promise((r) => setTimeout(r, 1000));

    // 3. Scroll des conteneurs internes
    await page.evaluate(() => {
      const conteneurs = Array.from(
        document.querySelectorAll("div, section, main, ul")
      );

      for (const c of conteneurs) {
        if (c.scrollHeight > c.clientHeight + 50) {
          c.scrollTop = c.scrollHeight;
        }
      }
    });

    await new Promise((r) => setTimeout(r, 1500));
  }

  const texteFinal = await page.evaluate(() => document.body.innerText);

  fs.writeFileSync(
    path.join(DOSSIER, "page_rendue.txt"),
    texteFinal,
    "utf8"
  );

  return texteFinal;
}

(async () => {
  if (!fs.existsSync(DOSSIER)) {
    fs.mkdirSync(DOSSIER, { recursive: true });
  }

  console.log("Ouverture de la page :", URL_PAGE);

  const navigateur = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox"],
  });

  const page = await navigateur.newPage();

  await page.setViewport({ width: 1366, height: 900 });

  await page.setUserAgent(
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36"
  );

  await page.goto(URL_PAGE, {
    waitUntil: "networkidle2",
    timeout: 60000,
  });

  await page.waitForFunction(
    () => document.body.innerText.includes("2026"),
    { timeout: 30000 }
  );

  await new Promise((r) => setTimeout(r, 3000));

  const texteVisible = await chargerToutesLesJanazas(page);

  await navigateur.close();

  const janazas = extraireJanazas(texteVisible);

  console.log("============================================");
  console.log(`JANAZAS LUES : ${janazas.length}`);
  console.log(`Mode : ${APPLY ? "APPLICATION REELLE" : "SIMULATION"}`);
  console.log("============================================");

  let nouvelles = 0;
  let doublons = 0;
  let mosqueesCreees = 0;
  let lieuxNonMosquees = 0;

  for (const [index, j] of janazas.entries()) {
    const cle = cleJanaza(j);

    console.log(`--- Janaza ${index + 1} ---`);
    console.log(`Nom     : ${j.nom}`);
    console.log(`Date    : ${j.date_janaza} ${j.heure_janaza}`);
    console.log(`Lieu    : ${j.lieu}`);

    if (!j.nom || !j.date_janaza) {
      console.log(">> Ignorée : informations incomplètes");
      continue;
    }

    const existe = await janazaExiste(cle);

    if (existe) {
      doublons++;
      console.log(">> Déjà enregistrée : ignorée");
      continue;
    }

    const estMosquee =
      /mosquée|grande mosquée|association/i.test(j.lieu || "");

    let mosqueeId = null;

    if (estMosquee) {
      mosqueeId = await chercherMosquee(j.mosquee, j.ville);

      if (mosqueeId) {
        console.log(`>> Mosquée trouvée : ${mosqueeId}`);
      } else if (APPLY) {
        mosqueeId = await creerMosquee(j);
        mosqueesCreees++;
        console.log(`>> Mosquée créée : ${mosqueeId}`);
      } else {
        console.log(">> Mosquée à créer (simulation)");
      }
    } else {
      lieuxNonMosquees++;
      console.log(">> Lieu non mosquée : aucune création");
    }

    const dateIso = convertirDateIso(j.date_janaza);

    if (APPLY) {
      await db.collection("janazas_en_attente").add({
        nom: j.nom,
        prenom: "",
        age: "",
        date_deces: "",
        date_janaza: j.date_janaza,
        date_janaza_iso: dateIso,
        heure_janaza: convertirHeure(j.heure_janaza),
        lieu_deces: "",
        lieu_enterrement: estMosquee ? (j.ville || "") : "",
        lieu_inhumation: estMosquee ? "" : (j.lieu || ""),
        lieu_lavage: "",
        lieu_taharat: "",
        mosquee_janaza_id: mosqueeId || "",
        funerarium_nom: "",
        funerarium_adresse: "",
        pf_nom: "",
        pf_adresse: "",
        pf_code_postal: "",
        pf_ville: "",
        pf_contact_nom: "",
        pf_telephone: "",
        cle_dedoublonnage: cle,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        createdBy: CREATED_BY,
        ownerUid: OWNER_UID,
        autoDeleteAt: calculerAutoDeleteAt(dateIso),
        source: "janaza",
        statut: "en_attente",
      });

      nouvelles++;
      console.log(">> Fiche créée dans janazas_en_attente");
    }

    console.log("");
  }

  console.log("============================================");
  console.log(`Nouvelles fiches   : ${APPLY ? nouvelles : "à créer en mode réel"}`);
  console.log(`Doublons ignorés   : ${doublons}`);
  console.log(`Mosquées créées    : ${APPLY ? mosqueesCreees : "à créer en mode réel"}`);
  console.log(`Lieux non mosquées : ${lieuxNonMosquees}`);
  console.log("============================================");

  await app.delete();
})().catch((error) => {
  console.error("ERREUR :", error.message);
  process.exitCode = 1;
});