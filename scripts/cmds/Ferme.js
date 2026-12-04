"use strict";

const fonts = require('../../func/font.js');

// ═══════════════════════════════════════════════════════════════════
//  🌾 FERME ROYALE v1.0 — Tycoon agricole complet
//  Auteur : Christus (inspiré de empire.js)
//  Système : Cultures · Élevage · Météo · Marché · Recherche · Événements
// ═══════════════════════════════════════════════════════════════════

const COOLDOWNS = {
  RECOLTE:    1  * 60 * 60 * 1000,   // 1h
  ELEVAGE:    2  * 60 * 60 * 1000,   // 2h
  MARCHE:     30 * 60 * 1000,        // 30min
  DAILY:      24 * 60 * 60 * 1000,   // 24h
  METEO:      6  * 60 * 60 * 1000,   // 6h (météo change)
  EXPANSION:  0,
  PRET:       0,
};

// ─── Niveaux fermier ────────────────────────────────────────────────
const NIVEAUX = [
  { id: "PAYSAN",       nom: "Paysan Débutant",    min: 0,           emoji: "👨‍🌾", bonus: 0,    color: "🟤" },
  { id: "CULTIVATEUR",  nom: "Cultivateur",        min: 5_000,       emoji: "🌱", bonus: 0.05, color: "🟢" },
  { id: "FERMIER",      nom: "Fermier Confirmé",   min: 30_000,      emoji: "🚜", bonus: 0.10, color: "🟡" },
  { id: "AGRICULTEUR",  nom: "Agriculteur Expert", min: 150_000,     emoji: "🌾", bonus: 0.18, color: "🟠" },
  { id: "MAITRE",       nom: "Maître des Champs",  min: 800_000,     emoji: "🏆", bonus: 0.28, color: "🔵" },
  { id: "BARON",        nom: "Baron Agricole",     min: 5_000_000,   emoji: "👑", bonus: 0.40, color: "🟣" },
  { id: "MAGNAT",       nom: "Magnat de la Terre", min: 30_000_000,  emoji: "💎", bonus: 0.60, color: "⭐" },
];

// ─── Cultures ────────────────────────────────────────────────────────
const CULTURES = {
  BLE:        { id: "BLE",      nom: "Blé",           emoji: "🌾", prixGraine: 50,   temps: 60,  gain: [200,  450],  saison: ["PRINTEMPS","ETE"],    risque: 1 },
  MAIS:       { id: "MAIS",     nom: "Maïs",          emoji: "🌽", prixGraine: 80,   temps: 90,  gain: [350,  700],  saison: ["ETE"],                 risque: 1 },
  TOURNESOL:  { id: "TOURNESOL",nom: "Tournesol",     emoji: "🌻", prixGraine: 120,  temps: 120, gain: [500,  950],  saison: ["ETE","AUTOMNE"],       risque: 2 },
  TOMATE:     { id: "TOMATE",   nom: "Tomate",        emoji: "🍅", prixGraine: 200,  temps: 90,  gain: [700,  1400], saison: ["ETE"],                 risque: 2 },
  POMME:      { id: "POMME",    nom: "Pomme",         emoji: "🍎", prixGraine: 350,  temps: 150, gain: [1200, 2500], saison: ["AUTOMNE"],             risque: 3 },
  RAISIN:     { id: "RAISIN",   nom: "Raisin",        emoji: "🍇", prixGraine: 500,  temps: 180, gain: [2000, 4000], saison: ["AUTOMNE"],             risque: 3 },
  TRUFFE:     { id: "TRUFFE",   nom: "Truffe Noire",  emoji: "🍄", prixGraine: 2000, temps: 240, gain: [8000,18000], saison: ["HIVER"],               risque: 4 },
  SAFRAN:     { id: "SAFRAN",   nom: "Safran",        emoji: "🌸", prixGraine: 3000, temps: 300, gain:[12000,28000], saison: ["AUTOMNE","PRINTEMPS"], risque: 4 },
};

// ─── Élevage ─────────────────────────────────────────────────────────
const ANIMAUX = {
  POULE:      { id: "POULE",    nom: "Poule",          emoji: "🐔", cout: 500,    production: 150,  produit: "Œufs",       temps: 120, risque: 1 },
  VACHE:      { id: "VACHE",    nom: "Vache Laitière", emoji: "🐄", cout: 3000,   production: 800,  produit: "Lait",       temps: 120, risque: 1 },
  MOUTON:     { id: "MOUTON",   nom: "Mouton",         emoji: "🐑", cout: 2000,   production: 600,  produit: "Laine",      temps: 120, risque: 2 },
  COCHON:     { id: "COCHON",   nom: "Cochon",         emoji: "🐷", cout: 4000,   production: 1200, produit: "Viande",     temps: 120, risque: 2 },
  ABEILLE:    { id: "ABEILLE",  nom: "Ruche d'Abeilles",emoji:"🐝",cout: 8000,   production: 2500, produit: "Miel",       temps: 120, risque: 2 },
  CHEVAL:     { id: "CHEVAL",   nom: "Cheval de Trait",emoji: "🐎", cout: 20000,  production: 5000, produit: "Services",   temps: 120, risque: 3 },
  AUTRUCHE:   { id: "AUTRUCHE", nom: "Autruche",       emoji: "🐦", cout: 15000,  production: 4000, produit: "Plumes/Œufs",temps:120,  risque: 3 },
};

// ─── Bâtiments ───────────────────────────────────────────────────────
const BATIMENTS = {
  GRANGE:     { id: "GRANGE",    nom: "Grange",           cout: 5_000,    bonus: "stockage",  val: 100,   emoji: "🏚️" },
  SERRE:      { id: "SERRE",     nom: "Serre Chauffée",   cout: 25_000,   bonus: "saison",    val: 1,     emoji: "🏠" },
  SILO:       { id: "SILO",      nom: "Silo à Grain",     cout: 50_000,   bonus: "stockage",  val: 300,   emoji: "🏛️" },
  LABO_AGRI:  { id: "LABO_AGRI", nom: "Labo Agricole",   cout: 120_000,  bonus: "recherche", val: 0.20,  emoji: "🔬" },
  MOULIN:     { id: "MOULIN",    nom: "Moulin à Vent",    cout: 80_000,   bonus: "revenu",    val: 0.15,  emoji: "💨" },
  FROMAGERIE: { id: "FROMAGERIE",nom: "Fromagerie",       cout: 200_000,  bonus: "revenu",    val: 0.25,  emoji: "🧀" },
  COOPERATIVE:{ id: "COOPERATIVE",nom:"Coopérative",      cout: 500_000,  bonus: "marche",    val: 0.30,  emoji: "🤝" },
  CHATEAU_EAU:{ id: "CHATEAU_EAU",nom:"Château d'Eau",   cout: 350_000,  bonus: "irrigation",val: 0.20,  emoji: "🏗️" },
};

// ─── Terrains ────────────────────────────────────────────────────────
const TERRAINS = {
  JARDIN:   { id: "JARDIN",  nom: "Jardin Potager", cout: 0,         parcelles: 2,  emoji: "🌿" },
  CHAMP:    { id: "CHAMP",   nom: "Champ Familial", cout: 15_000,    parcelles: 5,  emoji: "🌱" },
  PRAIRIE:  { id: "PRAIRIE", nom: "Prairie",        cout: 60_000,    parcelles: 10, emoji: "🌄" },
  DOMAINE:  { id: "DOMAINE", nom: "Grand Domaine",  cout: 250_000,   parcelles: 20, emoji: "🏞️" },
  VALLEE:   { id: "VALLEE",  nom: "Vallée Fertile", cout: 1_200_000, parcelles: 40, emoji: "🗻" },
  PLAINE:   { id: "PLAINE",  nom: "Grande Plaine",  cout: 6_000_000, parcelles: 80, emoji: "🌍" },
};

// ─── Recherches ──────────────────────────────────────────────────────
const RECHERCHES = {
  ENGRAIS:    { id: "ENGRAIS",   nom: "Engrais Amélioré",    cout: 10_000,  effet: "+20% récoltes",          bonus: { recolte: 0.20 } },
  PESTICIDE:  { id: "PESTICIDE", nom: "Pesticide Bio",       cout: 25_000,  effet: "-50% risque maladie",    bonus: { risque: -0.50 } },
  SEMENCES:   { id: "SEMENCES",  nom: "Semences OGM",        cout: 80_000,  effet: "-25% temps de pousse",   bonus: { temps: -0.25 } },
  IRRIGATION: { id: "IRRIGATION",nom: "Système d'Irrigation",cout: 50_000,  effet: "+15% récolte en sécheresse", bonus: { sécheresse: 0.15 } },
  VETERINAIRE:{ id: "VETERINAIRE",nom:"Vétérinaire Attitré",  cout: 40_000,  effet: "+25% production animale", bonus: { animal: 0.25 } },
  MARCHE_PRO: { id: "MARCHE_PRO",nom: "Accès Marché Pro",    cout: 150_000, effet: "+30% prix de vente",     bonus: { prix: 0.30 } },
  DRONES:     { id: "DRONES",    nom: "Drones Agricoles",    cout: 300_000, effet: "+40% efficacité globale", bonus: { global: 0.40 } },
};

// ─── Météo ───────────────────────────────────────────────────────────
const METEO_TYPES = [
  { id: "SOLEIL",    nom: "Ensoleillé",    emoji: "☀️",  bonus: 1.20, texte: "Excellentes conditions de croissance !" },
  { id: "NUAGE",     nom: "Nuageux",       emoji: "⛅",  bonus: 1.00, texte: "Conditions normales." },
  { id: "PLUIE",     nom: "Pluie douce",   emoji: "🌧️", bonus: 1.15, texte: "La pluie arrose vos champs naturellement." },
  { id: "ORAGE",     nom: "Orage",         emoji: "⛈️", bonus: 0.70, texte: "L'orage menace vos cultures !" },
  { id: "SECHERESSE",nom: "Sécheresse",    emoji: "🌵", bonus: 0.60, texte: "La sécheresse brûle vos champs..." },
  { id: "GEL",       nom: "Gel",           emoji: "❄️", bonus: 0.50, texte: "Le gel endommage les cultures sensibles !" },
  { id: "VENT",      nom: "Vent fort",     emoji: "💨", bonus: 0.85, texte: "Le vent perturbe la récolte." },
  { id: "PARFAIT",   nom: "Météo Parfaite",emoji: "🌈", bonus: 1.40, texte: "Météo idéale ! Tout pousse à merveille !" },
];

// ─── Saisons ─────────────────────────────────────────────────────────
const SAISONS = ["PRINTEMPS", "ETE", "AUTOMNE", "HIVER"];
const SAISON_EMOJI = { PRINTEMPS: "🌸", ETE: "☀️", AUTOMNE: "🍂", HIVER: "❄️" };

// ─── Événements aléatoires ───────────────────────────────────────────
const EVENEMENTS = [
  { id: "LOCUSTES",  texte: "🦗 Invasion de criquets ! Vous perdez 10% de votre stock.",      effet: "stock_perte",  val: -0.10 },
  { id: "FESTIVAL",  texte: "🎪 Festival agricole ! Prix du marché +40% pendant 2h.",          effet: "prix_bonus",   val: 1.40 },
  { id: "SUBVENTION",texte: "🏛️ Subvention gouvernementale ! +$5 000 de prime immédiate.",     effet: "bonus_cash",   val: 5_000 },
  { id: "MALADIE",   texte: "🦠 Maladie animale ! Vos animaux produisent -30% pendant 2h.",   effet: "animal_malus", val: -0.30 },
  { id: "EXPERT",    texte: "👨‍🔬 Un expert visite votre ferme ! Bonus de recherche gratuit.",  effet: "recherche_bonus",val: 1 },
  { id: "MAUVAISE_HERBE",texte:"🌿 Mauvaises herbes invasives ! Prochaine récolte -15%.",     effet: "recolte_malus",val: -0.15 },
  { id: "RECORD",    texte: "📈 Prix record du blé ! Ventes à +60% ce soir.",                  effet: "prix_bonus",   val: 1.60 },
  { id: "DROUGHT",   texte: "☀️ Sécheresse annoncée. Activez l'irrigation maintenant !",      effet: "alerte",       val: 0 },
];

// ─── Helper functions ─────────────────────────────────────────────────
function L(c = "─", n = 44) { return c.repeat(n); }
function FM(n) { return `$${Math.floor(n).toLocaleString("fr-FR")}`; }
function pct(n) { return `${Math.round(n * 100)}%`; }
function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function timeLeft(ts, cd) {
  const diff = cd - (Date.now() - (ts || 0));
  if (diff <= 0) return null;
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function getSaison() {
  const mois = new Date().getMonth(); // 0-11
  if (mois <= 1 || mois === 11) return "HIVER";
  if (mois <= 4) return "PRINTEMPS";
  if (mois <= 7) return "ETE";
  return "AUTOMNE";
}

function getNiveau(ferme) {
  let nv = NIVEAUX[0];
  for (const n of NIVEAUX) {
    if (ferme.totalRecolte >= n.min) nv = n;
    else break;
  }
  return nv;
}

function getMeteo(ferme) {
  const now = Date.now();
  if (!ferme.meteoActuelle || now - (ferme.meteoTimestamp || 0) > COOLDOWNS.METEO) {
    const m = pick(METEO_TYPES);
    ferme.meteoActuelle = m.id;
    ferme.meteoTimestamp = now;
  }
  return METEO_TYPES.find(m => m.id === ferme.meteoActuelle) || METEO_TYPES[0];
}

function getStockageMax(ferme) {
  let base = 200;
  for (const b of ferme.batiments) {
    const bat = BATIMENTS[b.type];
    if (bat && bat.bonus === "stockage") base += bat.val;
  }
  return base;
}

function getStockActuel(ferme) {
  return Object.values(ferme.stock).reduce((a, b) => a + b, 0);
}

function getRevenuAnimaux(ferme) {
  let total = 0;
  for (const [id, qte] of Object.entries(ferme.animaux)) {
    const a = ANIMAUX[id];
    if (a) {
      let prod = a.production * qte;
      if (ferme.recherches.includes("VETERINAIRE")) prod = Math.floor(prod * 1.25);
      if (ferme.evenementActif === "MALADIE" && Date.now() < ferme.evenementExpire) prod = Math.floor(prod * 0.70);
      total += prod;
    }
  }
  return total;
}

function getParcellesTotales(ferme) {
  let total = 0;
  for (const tId of ferme.terrains) {
    const t = TERRAINS[tId];
    if (t) total += t.parcelles;
  }
  return total;
}

function getParcellesTotalesOccupees(ferme) {
  return ferme.cultures.length;
}

function checkAchievements(ferme) {
  const ACHIEV = {
    PREMIER_LABOUR:   { cond: () => ferme.totalRecolte >= 1,          emoji: "🌱" },
    PREMIERE_VENTE:   { cond: () => ferme.totalVendu >= 1,            emoji: "💰" },
    PAYSAN_HEUREUX:   { cond: () => ferme.cultures.length >= 5,       emoji: "👨‍🌾" },
    ELEVEUR:          { cond: () => Object.keys(ferme.animaux).length >= 2, emoji: "🐄" },
    MILLE_DOLLARS:    { cond: () => ferme.totalRecolte >= 1000,       emoji: "💵" },
    MILLION_CLUB:     { cond: () => ferme.totalRecolte >= 1_000_000,  emoji: "💎" },
    CONSTRUCTEUR:     { cond: () => ferme.batiments.length >= 3,      emoji: "🏗️" },
    CHERCHEUR:        { cond: () => ferme.recherches.length >= 3,     emoji: "🔬" },
    PROPRIETAIRE:     { cond: () => ferme.terrains.length >= 3,       emoji: "🗺️" },
    MILLIARDAIRE:     { cond: () => ferme.totalRecolte >= 1_000_000_000, emoji: "👑" },
  };
  const nouveaux = [];
  for (const [id, a] of Object.entries(ACHIEV)) {
    if (!ferme.achievements.includes(id) && a.cond()) {
      ferme.achievements.push(id);
      nouveaux.push(`${a.emoji} ${id.replace(/_/g, " ")}`);
    }
  }
  return nouveaux;
}

function addTransaction(ferme, type, montant, desc) {
  ferme.transactions.push({ type, montant, desc, date: Date.now() });
  if (ferme.transactions.length > 30) ferme.transactions = ferme.transactions.slice(-30);
}

// ─── Init ────────────────────────────────────────────────────────────
function initFerme() {
  return {
    // Finances
    caisseGraisse: 0,        // argent "dans la ferme"
    totalRecolte: 0,
    totalVendu: 0,
    // Terrain & Cultures
    terrains: ["JARDIN"],
    cultures: [],            // { cultureId, planteA, recoltableA, parcelle }
    // Animaux
    animaux: {},             // { POULE: 3, VACHE: 1, ... }
    // Bâtiments
    batiments: [],           // [{ type, id }]
    // Stock de produits récoltés
    stock: {},               // { BLE: 200, MAIS: 150 ... }
    // Recherches
    recherches: [],
    // Niveau & progression
    niveau: "PAYSAN",
    xp: 0,
    streak: 0,
    achievements: [],
    // Finances avancées
    pret: 0,
    pretDate: null,
    creditScore: 600,
    // Météo
    meteoActuelle: "SOLEIL",
    meteoTimestamp: 0,
    // Événement
    evenementActif: null,
    evenementExpire: null,
    // Cooldowns
    lastRecolte: null,
    lastElevage: null,
    lastMarche: null,
    lastDaily: null,
    // Historique
    transactions: [],
    // Saison
    saisonManuelle: null,
  };
}

// ─── Tableau de bord ─────────────────────────────────────────────────
function renderDashboard(ferme, wallet) {
  const nv = getNiveau(ferme);
  const meteo = getMeteo(ferme);
  const saison = ferme.saisonManuelle || getSaison();
  const stock = getStockActuel(ferme);
  const stockMax = getStockageMax(ferme);
  const parcTot = getParcellesTotales(ferme);
  const parcOcc = getParcellesTotalesOccupees(ferme);
  const revAnim = getRevenuAnimaux(ferme);
  const total = wallet + ferme.caisseGraisse;

  const nextNv = NIVEAUX[NIVEAUX.findIndex(n => n.id === nv.id) + 1] || null;
  const progressStr = nextNv
    ? `${FM(ferme.totalRecolte)} / ${FM(nextNv.min)}`
    : "NIVEAU MAX ✅";

  return `
${fonts.bold("🌾 FERME ROYALE")} ${meteo.emoji}
${L("━", 44)}
${fonts.bold(nv.emoji + " " + nv.nom)} ${ferme.streak > 0 ? `• 🔥 ${ferme.streak} jours` : ""}

${fonts.bold("💰 FINANCES")} ${L("─", 24)}
💵 Portefeuille     : ${fonts.bold(FM(wallet))}
🏦 Caisse Ferme     : ${fonts.bold(FM(ferme.caisseGraisse))}
📊 Total Disponible : ${fonts.bold(FM(total))}
${ferme.pret > 0 ? `💳 Prêt en cours   : ${fonts.bold(FM(ferme.pret))}` : "✅ Aucune dette"}

${fonts.bold("🌱 TERRAIN & CULTURES")} ${L("─", 18)}
🗺️ Terrains          : ${fonts.bold(ferme.terrains.length + " zone(s)")}
🌿 Parcelles          : ${fonts.bold(parcOcc + "/" + parcTot + " occupées")}
🌾 Cultures actives   : ${fonts.bold(ferme.cultures.length)}
📦 Stock              : ${fonts.bold(stock + "/" + stockMax + " unités")}

${fonts.bold("🐄 ÉLEVAGE")} ${L("─", 31)}
🐾 Espèces           : ${fonts.bold(Object.keys(ferme.animaux).length)}
🥛 Revenu/collecte   : ${fonts.bold(FM(revAnim))}

${fonts.bold("🏗️ DÉVELOPPEMENT")} ${L("─", 25)}
🏚️ Bâtiments        : ${fonts.bold(ferme.batiments.length)}
🔬 Recherches        : ${fonts.bold(ferme.recherches.length)}
🏆 Succès            : ${fonts.bold(ferme.achievements.length)}

${fonts.bold("📈 PROGRESSION")} ${L("─", 26)}
⭐ Total Récolté     : ${fonts.bold(FM(ferme.totalRecolte))}
${nextNv ? `⬆️ Prochain niveau   : ${progressStr}` : "👑 Vous êtes au sommet !"}
🎯 Score de crédit   : ${fonts.bold(ferme.creditScore + "/850")}

${fonts.bold("⏳ COOLDOWNS")} ${L("─", 28)}
🌾 Récolte   : ${timeLeft(ferme.lastRecolte, COOLDOWNS.RECOLTE) || "✅ Prêt"}
🐄 Élevage   : ${timeLeft(ferme.lastElevage, COOLDOWNS.ELEVAGE) || "✅ Prêt"}
🎁 Daily     : ${timeLeft(ferme.lastDaily, COOLDOWNS.DAILY) || "✅ Prêt"}

${fonts.bold("🌤️ MÉTÉO & SAISON")} ${L("─", 22)}
${meteo.emoji} ${fonts.bold(meteo.nom)} — ${meteo.texte}
${SAISON_EMOJI[saison]} Saison : ${fonts.bold(saison)}
${ferme.evenementActif ? `\n⚡ ÉVÉNEMENT ACTIF : ${EVENEMENTS.find(e=>e.id===ferme.evenementActif)?.texte || ""}` : ""}
`.trim();
}

// ─── Aide ────────────────────────────────────────────────────────────
function renderHelp() {
  return `
${fonts.bold("🌾 FERME ROYALE — GUIDE COMPLET")}
${L("━", 44)}

${fonts.bold("🌱 CULTURES")} ${L("─", 32)}
📋 ferme culture list            — Voir toutes les cultures
🌱 ferme planter <ID> <nb>       — Planter une culture
✅ ferme recolter                — Récolter les cultures mûres
📦 ferme stock                   — Voir votre stock

${fonts.bold("🐄 ÉLEVAGE")} ${L("─", 31)}
📋 ferme animal list             — Voir les animaux
🐾 ferme acheter animal <ID> <nb>— Acheter un animal
🥛 ferme collecter               — Collecter la production animale

${fonts.bold("🏗️ BÂTIMENTS")} ${L("─", 29)}
📋 ferme batiment list           — Voir les bâtiments
🔨 ferme construire <TYPE>       — Construire un bâtiment

${fonts.bold("🗺️ TERRAINS")} ${L("─", 31)}
📋 ferme terrain list            — Voir les terrains disponibles
💰 ferme agrandir <ID>           — Acheter un nouveau terrain

${fonts.bold("🔬 RECHERCHES")} ${L("─", 28)}
📋 ferme recherche list          — Technologies disponibles
🔬 ferme rechercher <ID>         — Lancer une recherche

${fonts.bold("💰 MARCHÉ")} ${L("─", 32)}
📊 ferme marche                  — Prix du marché actuel
💸 ferme vendre <ID> <qte>       — Vendre votre stock

${fonts.bold("🏦 FINANCES")} ${L("─", 30)}
💵 ferme depot <montant>         — Déposer dans la caisse
💸 ferme retirer <montant>       — Retirer de la caisse
🏦 ferme pret <montant>          — Emprunter de l'argent
💳 ferme rembourser <montant>    — Rembourser votre prêt

${fonts.bold("📊 STATS")} ${L("─", 33)}
🌾 ferme                         — Tableau de bord
🎁 ferme daily                   — Récompense quotidienne
🏆 ferme succes                  — Vos succès
👑 ferme classement              — Top joueurs
🌤️ ferme meteo                   — Météo actuelle
📋 ferme historique              — 15 dernières transactions
`.trim();
}

// ─── COMMANDES ────────────────────────────────────────────────────────

async function cmdPlanter(message, args, ferme, user, save, wallet) {
  const cId = (args[1] || "").toUpperCase();
  const nb = parseInt(args[2]) || 1;
  const culture = CULTURES[cId];
  if (!culture) {
    return message.reply(fonts.bold(`❌ Culture inconnue. Tapez 'ferme culture list' pour voir la liste.`));
  }
  const parcTot = getParcellesTotales(ferme);
  const parcOcc = getParcellesTotalesOccupees(ferme);
  if (parcOcc + nb > parcTot) {
    return message.reply(fonts.bold(`
🌱 PLACE INSUFFISANTE
${L("─", 44)}

Parcelles occupées : ${parcOcc}/${parcTot}
Demandé            : ${nb} parcelle(s)
Place restante     : ${parcTot - parcOcc}

💡 Achetez un nouveau terrain avec 'ferme agrandir <ID>'.
    `.trim()));
  }
  const coutTotal = culture.prixGraine * nb;
  const totalDispo = wallet + ferme.caisseGraisse;
  if (totalDispo < coutTotal) {
    return message.reply(fonts.bold(`
❌ FONDS INSUFFISANTS
${L("─", 44)}

Coût des graines : ${FM(coutTotal)}
Disponible       : ${FM(totalDispo)}
Manque           : ${FM(coutTotal - totalDispo)}
    `.trim()));
  }
  // Déduire de la caisse puis du wallet
  let reste = coutTotal;
  if (f
