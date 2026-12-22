/* =====================================================================
   L’Atlas — fonctions communes à toutes les pages
   ===================================================================== */

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const param = k => new URLSearchParams(location.search).get(k);

/* Nombres au format français */
const fmt = (n, d = 1) => n == null || isNaN(n) ? "—" : Number(n).toLocaleString("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: d });
/* Montants en milliards de dollars ; en dessous de 0,1 Md$ (flux de matériaux), affichage en millions. */
const fmtMd = n => n >= 1000 ? `${fmt(n / 1000, 2)} T$` : n > 0 && n < 0.1 ? `${fmt(n * 1000, 0)} M$` : `${fmt(n, n < 10 ? 1 : 0)} Md$`;

/* ---------- Couleurs (miroir de atlas.css) ---------- */
const COLORS = {
  brut: "#c47f1d", raffines: "#d0603a", gaz: "#3a7fc9", gnl: "#1f9aa0", charbon: "#6f6b78", elec: "#a8890c", uranium: "#5f9a2e",
  petrole: "#c47f1d", nucleaire: "#5f9a2e", hydro: "#3557c0", eolien: "#3f97c4", solaire: "#b98f0a", bio_autres: "#3f8f64",
  bioenergie: "#3f8f64", hydrogene: "#7d5fd0",
  /* Sources d'énergie sans flux propre sur le globe (raffines et elec sont déjà des clés de flux) */
  electricite: "#a8890c", geothermie: "#c4566e", stockage: "#a64fb4", ammoniac: "#5e6fd6",
  export: "#b8651f", import: "#3f63c9", accent: "#0b6f5c", danger: "#c8433a"
};
/* Matériaux critiques (flux_materiaux.js, fiches matériaux) : palette distincte, encres lisibles sur papier clair.
   Ajoutée à COLORS sans écraser les clés existantes (uranium reste celle de l'énergie). */
const COLORS_MAT = {
  lithium: "#1f9e8f", cobalt: "#3b5fd9", nickel: "#6f9a1f", cuivre: "#d0661f", graphite: "#6b7280",
  "terres-rares": "#b84fc4", manganese: "#d4506a", vanadium: "#7a52d6", tungstene: "#b08a0c", platine: "#7f8aa0",
  silicium: "#2489c2", antimoine: "#a8703c", magnesium: "#3e9e64", aluminium: "#2f95ad", etain: "#a08a22",
  fluorine: "#c45c95", titane: "#4f7fc4", niobium: "#c45a5a", tantale: "#86862f", chrome: "#0f8a62",
  gallium: "#c4457f", germanium: "#5a63cc", fer: "#b23a3a", or: "#c48a00"
};
for (const [k, v] of Object.entries(COLORS_MAT)) if (!(k in COLORS)) COLORS[k] = v;
const MIX_LABELS = {
  petrole: "Pétrole", gaz: "Gaz", charbon: "Charbon", nucleaire: "Nucléaire", hydro: "Hydraulique",
  eolien: "Éolien", solaire: "Solaire", bio_autres: "Bioénergie & autres"
};
const RISK_COLORS = ["#3f9e5a", "#7d9a1f", "#b08a0c", "#d0702a", "#c8433a"];

/* ---------- Pays ---------- */
/* Repli pour les codes ISO absents des profils et de PAYS_GEO (régénéré chaque mois à partir des flux :
   un pays producteur de minerai sans échange d'énergie recensé peut en disparaître). */
const NOMS_PAYS = {
  AFG: "Afghanistan", ALB: "Albanie", ARG: "Argentine", ARM: "Arménie", AUS: "Australie", AUT: "Autriche",
  BDI: "Burundi", BEL: "Belgique", BOL: "Bolivie", BRA: "Brésil", CAN: "Canada", CHE: "Suisse", CHL: "Chili",
  CHN: "Chine", CIV: "Côte d’Ivoire", COD: "RD Congo", COG: "Congo", COL: "Colombie", CUB: "Cuba",
  DEU: "Allemagne", DNK: "Danemark", ECU: "Équateur", EGY: "Égypte", ERI: "Érythrée", ESP: "Espagne", EST: "Estonie", ETH: "Éthiopie",
  FIN: "Finlande", FRA: "France", GAB: "Gabon", GBR: "Royaume-Uni", GEO: "Géorgie", GHA: "Ghana", GIN: "Guinée",
  GNB: "Guinée-Bissau", GRC: "Grèce", GUY: "Guyana", IDN: "Indonésie", IND: "Inde", IRN: "Iran", ISL: "Islande",
  ITA: "Italie", JAM: "Jamaïque", JPN: "Japon", KAZ: "Kazakhstan", KEN: "Kenya", KGZ: "Kirghizistan",
  KOR: "Corée du Sud", LAO: "Laos", MAR: "Maroc", MDG: "Madagascar", MEX: "Mexique", MMR: "Birmanie",
  MNG: "Mongolie", MOZ: "Mozambique", MYS: "Malaisie", NAM: "Namibie", NCL: "Nouvelle-Calédonie",
  NER: "Niger", NGA: "Nigéria", NLD: "Pays-Bas", NOR: "Norvège", NZL: "Nouvelle-Zélande", OMN: "Oman",
  PAK: "Pakistan", PER: "Pérou", PHL: "Philippines", PNG: "Papouasie-Nouvelle-Guinée", POL: "Pologne",
  PRK: "Corée du Nord", PRT: "Portugal", PRY: "Paraguay", RUS: "Russie", RWA: "Rwanda", SAU: "Arabie saoudite",
  SLE: "Sierra Leone", SRB: "Serbie", SUR: "Suriname", SVK: "Slovaquie", SWE: "Suède", THA: "Thaïlande",
  TJK: "Tadjikistan", TUR: "Turquie", TWN: "Taïwan", TZA: "Tanzanie", UGA: "Ouganda", UKR: "Ukraine",
  USA: "États-Unis", UZB: "Ouzbékistan", VEN: "Venezuela", VNM: "Viêt Nam", ZAF: "Afrique du Sud",
  ZMB: "Zambie", ZWE: "Zimbabwe"
};
const nomPays = iso =>
  (typeof PROFILS !== "undefined" && PROFILS[iso]?.nom) ||
  (typeof PAYS_GEO !== "undefined" && PAYS_GEO[iso]?.[0]) ||
  (typeof PAYS_GEO_MAT !== "undefined" && PAYS_GEO_MAT[iso]?.[0]) || NOMS_PAYS[iso] || iso;
const hasProfil = iso => typeof PROFILS !== "undefined" && !!PROFILS[iso];
/* Date de rédaction des textes d'analyse (résumés, enjeux, fiches) : à changer lors d'une réécriture. */
const TEXTES_REDIGES = "décembre 2026";
const paysUrl = iso => `pays.html?c=${iso}`;
const paysLink = (iso, cls = "") => `<a class="${cls}" href="${paysUrl(iso)}">${esc(nomPays(iso))}</a>`;

/* ---------- Jeux de flux ----------
   "energie" : flux.js (FLUX, FLUX_META, FLUX_SOURCES, PAYS_GEO)
   "mat"     : flux_materiaux.js (FLUX_MAT, FLUX_MAT_META, FLUX_MAT_SOURCES, PAYS_GEO_MAT), fichier facultatif.
   Les deux jeux ne s'additionnent jamais. fluxSet renvoie null si le jeu n'est pas chargé. */
function fluxSet(set = "energie") {
  if (set === "mat") return typeof FLUX_MAT !== "undefined" && Array.isArray(FLUX_MAT) ? {
    key: "mat", flux: FLUX_MAT,
    meta: typeof FLUX_MAT_META !== "undefined" ? FLUX_MAT_META : {},
    sources: typeof FLUX_MAT_SOURCES !== "undefined" ? FLUX_MAT_SOURCES : [],
    geo: typeof PAYS_GEO_MAT !== "undefined" ? PAYS_GEO_MAT : {}
  } : null;
  return typeof FLUX !== "undefined" ? {
    key: "energie", flux: FLUX,
    meta: typeof FLUX_META !== "undefined" ? FLUX_META : {},
    sources: typeof FLUX_SOURCES !== "undefined" ? FLUX_SOURCES : [],
    geo: typeof PAYS_GEO !== "undefined" ? PAYS_GEO : {}
  } : null;
}

/* ---------- Agrégation des flux ----------
   sources : tableau de clés à retenir (null = toutes) ; set : jeu de flux (énergie par défaut) */
function tradeIndex(sources = null, set = "energie") {
  const idx = {};
  let total = 0, n = 0;
  const get = iso => idx[iso] ||= { iso, exp: 0, imp: 0, expBy: {}, impBy: {}, toP: {}, fromP: {} };
  const D = fluxSet(set);
  if (!D) return { idx, total, n };
  for (const [a, b, parts] of D.flux) {
    let v = 0;
    for (const [k, x] of Object.entries(parts)) {
      if (sources && !sources.includes(k)) continue;
      v += x;
      get(a).expBy[k] = (get(a).expBy[k] || 0) + x;
      get(b).impBy[k] = (get(b).impBy[k] || 0) + x;
    }
    if (!v) continue;
    get(a).exp += v; get(b).imp += v;
    get(a).toP[b] = (get(a).toP[b] || 0) + v;
    get(b).fromP[a] = (get(b).fromP[a] || 0) + v;
    total += v; n++;
  }
  return { idx, total, n };
}
/* ---------- Fiches détaillées : calculs partagés (énergies et matériaux) ----------
   Exportateurs d'après les flux bilatéraux (Md$), indice de concentration HHI (somme des carrés des parts en %)
   et niveau de risque 1–5 qui en découle (seuils proches de ceux du DOJ américain, resserrés au-dessus de 2 500). */
const RISK_LABELS = ["Faible", "Limité", "Modéré", "Élevé", "Critique"];
function exportateursFlux(keys, set = "energie", max = 6, sens = "exp") {
  const { idx, total } = tradeIndex(keys, set);
  const list = Object.values(idx).filter(x => x[sens] > 0).sort((a, b) => b[sens] - a[sens]);
  return { total, list: list.slice(0, max).map(x => [x.iso, x[sens]]) };
}
const importateursFlux = (keys, set = "energie", max = 6) => exportateursFlux(keys, set, max, "imp");
const hhi = parts => Math.round(parts.reduce((s, v) => s + v * v, 0));
const risqueHHI = h => h < 1000 ? 1 : h < 1500 ? 2 : h < 2500 ? 3 : h < 4000 ? 4 : 5;
const flowTotal = (parts, sources = null) => Object.entries(parts).reduce((s, [k, v]) => s + (!sources || sources.includes(k) ? v : 0), 0);
const dominant = (parts, sources = null) => Object.entries(parts).filter(([k]) => !sources || sources.includes(k)).sort((x, y) => y[1] - x[1])[0]?.[0];
/* Libellé d'une clé de flux : sources d'énergie, puis matériaux (flux_materiaux.js, puis fiches MATERIAUX). */
const srcLabel = k => (typeof FLUX_SOURCES !== "undefined" && FLUX_SOURCES.find(s => s[0] === k)?.[1]) ||
  (typeof FLUX_MAT_SOURCES !== "undefined" && FLUX_MAT_SOURCES.find(s => s[0] === k)?.[1]) ||
  (typeof MATERIAUX !== "undefined" && MATERIAUX.find(m => m.cle === k)?.nom) || MIX_LABELS[k] || k;

/* Adresse de la fiche d'une énergie ou d'un matériau (null si aucune fiche) ; certaines clés de flux
   ou de mix partagent la fiche d'une autre source. Nécessite ressources.js. */
const FICHE_ALIAS = { brut: "petrole", gnl: "gaz", elec: "electricite", bio_autres: "bioenergie" };
const ficheUrl = k => {
  const c = FICHE_ALIAS[k] || k;
  if (typeof SOURCES_ENERGIE !== "undefined" && SOURCES_ENERGIE.some(s => s.cle === c)) return `energies.html#${encodeURIComponent(c)}`;
  if (typeof MATERIAUX !== "undefined" && MATERIAUX.some(m => m.cle === c)) return `materiaux.html#${encodeURIComponent(c)}`;
  return null;
};

/* ---------- Petits composants HTML ---------- */
/* rows : [{ label, value, href, color, display }] */
function barsHtml(rows, { unit = "", max = null, digits = 1 } = {}) {
  const m = (max ?? Math.max(...rows.map(r => r.value), 0)) || 1;
  return `<div class="bars">${rows.map(r => `
    <div class="bar-row">
      ${r.href ? `<a class="lbl" href="${r.href}" title="${esc(r.label)}">${esc(r.label)}</a>` : `<span class="lbl" title="${esc(r.label)}">${esc(r.label)}</span>`}
      <div class="track"><i style="width:${(100 * r.value / m).toFixed(1)}%;--c:${r.color || COLORS.accent}"></i></div>
      <span class="val">${r.display ?? fmt(r.value, digits) + (unit ? " " + unit : "")}</span>
    </div>`).join("")}</div>`;
}

/* mix : { cle: pourcentage } ; links : la légende renvoie aux fiches énergies et matériaux */
function stackHtml(mix, { tall = false, legend = true, trade = false, links = false } = {}) {
  const lab = k => trade ? srcLabel(k) : (MIX_LABELS[k] || srcLabel(k));
  const items = Object.entries(mix || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  if (!items.length) return `<p class="faint">Données non disponibles.</p>`;
  return `<div class="stack ${tall ? "tall" : ""}" role="img" aria-label="${items.map(([k, v]) => `${lab(k)} ${fmt(v)} %`).join(", ")}">
      ${items.map(([k, v]) => `<i style="flex:${v};--c:${COLORS[k] || "#666"}" title="${esc(lab(k))} : ${fmt(v)} %"></i>`).join("")}
    </div>` + (legend ? `<div class="legend">${items.map(([k, v]) => {
      const url = links && ficheUrl(k), nom = esc(lab(k));
      return `<span style="--c:${COLORS[k] || "#666"}">${url ? `<a href="${url}">${nom}</a>` : nom} <b>${fmt(v)} %</b></span>`;
    }).join("")}</div>` : "");
}

const riskHtml = n => `<span class="risk" role="img" aria-label="Risque ${n} sur 5" style="--rc:${RISK_COLORS[Math.max(0, Math.min(4, n - 1))]}">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span>`;

/* "Titre|Texte|Source" → note */
function noteHtml(s, color) {
  const [t, p, src] = String(s).split("|");
  return `<article class="note" ${color ? `style="--nc:${color}"` : ""}>
    <h3>${esc(t)}</h3>${p ? `<p>${esc(p)}</p>` : ""}${src ? `<span class="src">Source : ${esc(src)}</span>` : ""}
  </article>`;
}

/* Courbe simple (SVG) : points [[x, y], ...] */
function sparkHtml(points, { w = 280, h = 70, color = COLORS.accent } = {}) {
  if (!points || points.length < 2) return "";
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys) * 0.95, y1 = Math.max(...ys) * 1.02;
  const X = x => 4 + (w - 8) * (x - x0) / (x1 - x0 || 1), Y = y => h - 16 - (h - 26) * (y - y0) / (y1 - y0 || 1);
  const d = points.map((p, i) => `${i ? "L" : "M"}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join("");
  const id = "g" + Math.random().toString(36).slice(2, 8);
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="Évolution ${points.map(p => p[0] + " : " + fmt(p[1])).join(", ")}">
    <defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".35"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
    <path d="${d}L${X(x1)},${h - 16}L${X(x0)},${h - 16}Z" fill="url(#${id})"/>
    <path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    ${points.map(p => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="2.5" fill="${color}"/>`).join("")}
    <text x="4" y="${h - 2}" fill="#5f5a7d" font-size="11" font-family="Archivo, sans-serif">${x0}</text>
    <text x="${w - 4}" y="${h - 2}" fill="#5f5a7d" font-size="11" font-family="Archivo, sans-serif" text-anchor="end">${x1}</text>
  </svg>`;
}

/* ---------- Habillage : barre de navigation + pied de page ---------- */
const MENU = [
  ["index.html", "Globe", "home"],
  ["actualites.html", "Actualités", "actualites"],
  ["prix.html", "Prix", "prix"],
  ["pays.html", "Pays", "pays"],
  ["energies.html", "Énergies", "energies"],
  ["materiaux.html", "Matériaux", "materiaux"],
  ["points-critiques.html", "Points critiques", "points"],
  ["methode.html", "Méthode", "methode"]
];
/* Rosace gravée (guilloche) : r = R + a·sin(nθ), tracée une fois. */
function rosette(cx, cy, R, a, n, k = 1, steps = 360) {
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2 * k, r = R + a * Math.sin(n * t / k);
    d += (i ? "L" : "M") + (cx + r * Math.cos(t)).toFixed(2) + "," + (cy + r * Math.sin(t)).toFixed(2);
  }
  return d + "Z";
}
/* Logo : panthère allongée sur un globe (dessin vectorisé, viewBox 100×100). */
const BRAND_MARK = `<path fill="#111" fill-rule="evenodd" stroke="#111" stroke-width=".45" stroke-linejoin="round" d="M51.08 99.48C45.62 98.91 40.9 97.39 36.47 94.79C32.28 92.32 27.72 87.99 25.13 84C24.62 83.22 24.48 83.12 23.24 82.55C20.35 81.24 17.64 79.37 15.12 76.94C12.14 74.07 10.26 71.5 8.35 67.67C4.47 59.88 3.48 50.63 5.55 41.39C7.56 32.41 11.95 24.48 18.41 18.16C24.68 12.04 31.93 8.04 40.89 5.77C43.88 5.02 44.79 4.84 48.99 4.24C53.46 3.6 54.89 3.25 58.04 2.01C61.84 0.52 63.02 0.32 65.3 0.8C66.6 1.06 67.32 1.33 71.19 2.98C72.85 3.69 76.05 4.97 78.3 5.82C80.56 6.67 83.11 7.68 83.97 8.06C84.83 8.45 85.58 8.76 85.62 8.76C85.67 8.76 85.86 8.53 86.06 8.24C86.5 7.59 87.14 7.19 87.73 7.18C88.08 7.18 88.31 7.32 88.69 7.75C89.15 8.25 90.23 10.24 90.23 10.58C90.23 10.66 90.69 11.26 91.26 11.93C92.88 13.84 93.9 15.28 94.53 16.54L95.12 17.71L95.09 19.6C95.08 20.96 95.15 21.95 95.38 23.2C95.54 24.15 95.72 25.37 95.78 25.9L95.87 26.87L95.28 27.44C94.91 27.79 93.81 28.44 92.36 29.16C90.32 30.17 89.94 30.32 89.27 30.32C87.87 30.32 87.24 29.81 86.14 27.8C85.12 25.94 83.87 24.62 81.97 23.39C77.9 20.74 73.52 20.36 69.07 22.27C67.76 22.84 64.8 24.43 64.8 24.57C64.8 24.62 65.59 25.23 66.56 25.93C70.65 28.9 73.27 30.92 74.32 31.89C76.82 34.23 78.45 37.1 78.45 39.18C78.45 39.62 78.54 39.84 78.88 40.16C79.11 40.38 79.35 40.53 79.4 40.48C79.45 40.43 79.49 39.87 79.49 39.25C79.49 37.95 79.24 37.06 78.43 35.49C77.11 32.93 75.26 31.08 70.34 27.38C66.46 24.47 66.65 24.81 68.46 23.89C69.81 23.2 71.1 22.73 72.3 22.48C73.33 22.26 75.86 22.19 75.86 22.38C75.86 22.44 75.79 22.93 75.71 23.47C75.52 24.79 75.74 25.99 76.42 27.33C76.71 27.91 78.18 30.35 79.69 32.76C81.2 35.17 82.73 37.69 83.09 38.36C84.01 40.08 86.34 45.84 86.52 46.85C86.7 47.88 86.5 48.97 85.98 49.76L85.62 50.3L86.04 51.41C87.75 55.87 88.43 59.61 88.42 64.51C88.41 70.29 87.32 75.02 84.84 80.1C82.1 85.71 77.88 90.52 72.76 93.87C68.4 96.71 63.8 98.49 58.88 99.22C57.46 99.43 52.27 99.6 51.08 99.48ZM56.52 97.98C62.31 95.82 66.55 86.8 67.69 74.25C67.79 73.16 67.84 72.25 67.81 72.22C67.77 72.19 66.91 72.25 65.9 72.35C61.81 72.76 58.01 72.88 51.9 72.8C44.51 72.71 41.22 72.46 35.49 71.54C29.18 70.53 24.7 69.13 21.88 67.3L20.69 66.53L20.69 67.12C20.69 69.28 21.81 74.12 23.07 77.36C23.2 77.67 25.56 78.83 27.21 79.38C30.82 80.59 35.34 80.78 38.69 79.87C39.26 79.71 40.42 79.26 41.27 78.86C43.14 77.98 43.69 77.88 44.58 78.28C45.66 78.75 46.13 80.06 45.64 81.22C45.09 82.54 42.06 84.04 38.58 84.73C37.59 84.92 36.58 84.98 34.34 84.98C31.35 84.98 30.01 84.81 27.48 84.14C27.06 84.02 26.72 83.97 26.72 84.02C26.72 84.06 27.09 84.59 27.54 85.18C28.6 86.6 31.51 89.58 32.97 90.76C37.19 94.16 42.22 96.57 47.29 97.62C49.59 98.09 51.01 98.23 53.62 98.26C55.43 98.27 55.85 98.23 56.52 97.98ZM61.28 97.45C69.49 95.56 76.99 90.3 81.64 83.19C82.88 81.31 84.59 77.85 85.27 75.86C86.19 73.19 86.82 70.25 87.13 67.13L87.2 66.37L86.31 67.01C83.33 69.12 77.06 71.02 70.3 71.86L68.82 72.04L68.76 72.48C68.72 72.72 68.65 73.53 68.61 74.28C68.24 80.18 66.42 87.21 64.15 91.49C62.86 93.92 61.12 96.07 59.27 97.53L58.69 97.98L59.2 97.9C59.47 97.85 60.41 97.65 61.28 97.45ZM21.26 76.17C21.26 76.11 21.1 75.59 20.91 75.01C20.53 73.89 19.96 71.42 19.68 69.68C19.54 68.85 19.41 68.5 19.09 68.13C18.64 67.62 17.85 66.11 16.95 64.07C16.64 63.37 15.57 61.12 14.58 59.06C12.2 54.17 12.23 54.42 13.68 51.58C14.94 49.11 15.28 47.84 15.27 45.62C15.26 43.83 14.92 42.18 13.81 38.51L12.97 35.71L12.61 36.43C11.02 39.58 9.61 44.6 9.2 48.54C8.44 56.05 10.52 64.08 14.76 70.01C15.81 71.48 18.39 74.17 19.89 75.37C21.01 76.27 21.26 76.42 21.26 76.17ZM59.91 71.84C63.13 71.67 67.66 71.29 67.86 71.16C68.06 71.04 67.88 63.78 67.61 61.28C66.5 50.68 63.47 41.48 59.12 35.46C58.04 33.97 55.94 31.82 54.85 31.1L54.02 30.56L52.17 30.65C41.73 31.18 32.07 36.78 26.09 45.76C24.23 48.56 22.31 53.01 21.54 56.31C20.87 59.18 20.39 63.41 20.6 64.55C20.74 65.31 21.9 66.38 23.44 67.17C28.26 69.66 37.51 71.4 48.56 71.89C50.98 71.99 57.4 71.97 59.91 71.84ZM72.57 70.55C78.57 69.57 83.17 68.09 85.63 66.37C87.01 65.4 87.21 65.05 87.21 63.62C87.21 58.21 85.19 51.38 82.11 46.42C76.84 37.91 67.78 32.05 58.12 30.9C57.41 30.81 56.61 30.71 56.34 30.68C55.86 30.62 55.87 30.63 56.95 31.63C64.02 38.15 68.81 52.82 68.82 68.01L68.82 71.15L69.36 71.07C69.66 71.02 71.1 70.79 72.57 70.55ZM21.46 52.16C21.74 51.42 21.95 50.78 21.92 50.75C21.83 50.66 20.52 52.6 20.01 53.57C19.52 54.51 19.51 54.55 19.57 55.97C19.61 56.77 19.69 57.5 19.75 57.6C19.81 57.71 20.08 56.93 20.4 55.65C20.7 54.48 21.18 52.91 21.46 52.16ZM33.19 36.33C37.12 33.39 41 31.52 45.5 30.39C48.58 29.62 50.38 29.4 53.67 29.39L56.54 29.38L54.86 28.55C52.08 27.18 51.1 26 51.45 24.45C51.8 22.87 53.62 18.71 54.95 16.42C55.24 15.92 55.44 15.52 55.4 15.52C55.2 15.52 52.93 18.56 52.17 19.84C50.37 22.88 49.79 25.09 50.41 26.5C50.58 26.88 50.72 27.22 50.72 27.25C50.72 27.27 49.96 27.3 49.03 27.3C46.81 27.3 43.12 27.54 41.28 27.81C35.67 28.63 31.95 30.77 30.27 34.14C30.06 34.55 29.53 36.13 29.09 37.65C28.65 39.18 28.22 40.56 28.13 40.72C28.05 40.89 28.78 40.24 29.76 39.29C30.74 38.34 32.28 37.01 33.19 36.33Z"/>`;
const BRAND_SVG = `<svg class="brand-mark" viewBox="0 0 100 100" aria-hidden="true">${BRAND_MARK}</svg>`;

/* Numéro de série : date d'extraction des flux (la page d'accueil y ajoute le code de la vue). */
function serialHtml() {
  const M = typeof FLUX_META !== "undefined" ? FLUX_META : null;
  if (!M?.extraction) return "";
  const d = new Date(M.extraction).toLocaleDateString("fr-FR");
  return `<span class="serial" id="serial" title="Date d’extraction des données douanières (UN Comtrade)"><span class="serial-date">données au ${d}</span></span>`;
}
function chrome(active, { footer = true } = {}) {
  const head = document.createElement("header");
  head.className = "topbar";
  head.innerHTML = `
    <a class="brand" href="index.html" aria-label="L’Atlas, énergie et matériaux — accueil">${BRAND_SVG}<span class="brand-txt"><span class="brand-name">L’Atlas</span><span class="brand-tag">Énergie &amp; matériaux</span></span></a>
    ${serialHtml()}
    <button class="nav-toggle" aria-expanded="false" aria-controls="nav">Menu</button>
    <button type="button" class="cmd-o" id="cmdO" aria-label="Rechercher (Ctrl K)"><svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.6"/><path d="m10.6 10.6 3.4 3.4"/></svg><span>Rechercher</span><kbd>Ctrl K</kbd></button>
    <nav class="nav" id="nav" aria-label="Navigation principale">
      ${MENU.map(([h, l, k]) => `<a href="${h}" ${k === active ? 'aria-current="page"' : ""}>${l}</a>`).join("")}
    </nav>
    ${document.documentElement.classList.contains("sans-cotes") ? "" : '<div class="cotes" id="cotes" role="region" aria-label="Cotations en direct" tabindex="0"><span class="etat-c">Chargement des cotations…</span></div>'}`;
  document.body.prepend(head);
  const main = document.querySelector("main");
  if (main) {   /* lien d'évitement, premier arrêt au clavier */
    main.id ||= "contenu"; main.tabIndex = -1; main.style.outline = "none";
    const ev = document.createElement("a"); ev.className = "evite"; ev.href = "#" + main.id; ev.textContent = "Aller au contenu";
    ev.addEventListener("click", e => { e.preventDefault(); main.focus(); }); document.body.prepend(ev);
  }
  /* composants, puis cotations : exécutés dans cet ordre, après le contenu de la page */
  const mettre = () => ["vivant", ...(head.querySelector(".cotes") ? ["cotes"] : [])].forEach(n => { const s = document.createElement("script"); s.async = false; s.src = `assets/js/${n}.js`; document.body.append(s); });
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", mettre) : mettre();
  if (!document.querySelector('link[rel="icon"]')) {   /* icône d'onglet : le logo */
    const ic = document.createElement("link"); ic.rel = "icon"; ic.type = "image/svg+xml";
    ic.href = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${BRAND_MARK}</svg>`);
    document.head.appendChild(ic);
  }
  const tg = head.querySelector(".nav-toggle"), nav = head.querySelector(".nav");
  tg.addEventListener("click", () => { const o = nav.classList.toggle("open"); tg.setAttribute("aria-expanded", o); });

  if (footer) {
    const f = document.createElement("footer");
    f.className = "foot";
    const M = typeof FLUX_META !== "undefined" ? FLUX_META : {};
    const statut = M.statut === "extraction"
      ? `Flux : UN Comtrade, extraction du ${new Date(M.extraction).toLocaleDateString("fr-FR")}.`
      : `Données de référence ${M.annee || ""}, estimations indicatives.`;
    const texte = `Chiffres mis à jour automatiquement chaque mois ; analyses rédigées en ${TEXTES_REDIGES}.`;
    f.innerHTML = `<div class="foot-in">
      <span>L’Atlas — renseignement en sources ouvertes sur l’énergie et les matériaux. ${statut} ${texte}</span>
      <span><a href="methode.html">Méthode et sources</a></span></div>`;
    document.body.append(f);
  }
  const t = document.title;
  document.title = t ? `${t} · L’Atlas` : "L’Atlas — Renseignement énergétique";
}

/* Affiche les erreurs de script à l'écran plutôt qu'une page vide. */
window.addEventListener("error", e => {
  if (!e.message) return;
  const box = document.createElement("pre");
  box.style.cssText = "position:fixed;bottom:12px;left:12px;right:12px;z-index:999;margin:0;padding:10px 12px;background:#2a0f12;border:1px solid #ff6b5b;color:#ffd6d1;border-radius:10px;white-space:pre-wrap;font:12px/1.4 monospace";
  box.textContent = "Erreur : " + e.message + (e.filename ? ` (${e.filename.split("/").pop()}:${e.lineno})` : "");
  document.body.append(box);
});
