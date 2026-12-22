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
  export: "#b8651f", import: "#3f63c9", accent: "#5b4bb0", danger: "#c8433a"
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
const flowTotal = (parts, sources = null) => Object.entries(parts).reduce((s, [k, v]) => s + (!sources || sources.includes(k) ? v : 0), 0);
const dominant = (parts, sources = null) => Object.entries(parts).filter(([k]) => !sources || sources.includes(k)).sort((x, y) => y[1] - x[1])[0]?.[0];
/* Libellé d'une clé de flux : sources d'énergie, puis matériaux (flux_materiaux.js, puis fiches MATERIAUX). */
const srcLabel = k => (typeof FLUX_SOURCES !== "undefined" && FLUX_SOURCES.find(s => s[0] === k)?.[1]) ||
  (typeof FLUX_MAT_SOURCES !== "undefined" && FLUX_MAT_SOURCES.find(s => s[0] === k)?.[1]) ||
  (typeof MATERIAUX !== "undefined" && MATERIAUX.find(m => m.cle === k)?.nom) || MIX_LABELS[k] || k;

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

/* mix : { cle: pourcentage } */
function stackHtml(mix, { tall = false, legend = true, trade = false } = {}) {
  const lab = k => trade ? srcLabel(k) : (MIX_LABELS[k] || srcLabel(k));
  const items = Object.entries(mix || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  if (!items.length) return `<p class="faint">Données non disponibles.</p>`;
  return `<div class="stack ${tall ? "tall" : ""}" role="img" aria-label="${items.map(([k, v]) => `${lab(k)} ${fmt(v)} %`).join(", ")}">
      ${items.map(([k, v]) => `<i style="flex:${v};--c:${COLORS[k] || "#666"}" title="${esc(lab(k))} : ${fmt(v)} %"></i>`).join("")}
    </div>` + (legend ? `<div class="legend">${items.map(([k, v]) => `<span style="--c:${COLORS[k] || "#666"}">${esc(lab(k))} <b>${fmt(v)} %</b></span>`).join("")}</div>` : "");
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
  ["pays.html", "Pays", "pays"],
  ["energies.html", "Énergies", "energies"],
  ["materiaux.html", "Matériaux", "materiaux"],
  ["actualites.html", "Actualités", "actualites"],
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
/* Logo : globe tracé de méridiens, traversé par un arc d'échange entre deux pays (origine → destination). */
const BRAND_MARK = `<rect width="36" height="36" rx="10" fill="#221f3a"/>
  <circle cx="18" cy="18" r="10.6" fill="none" stroke="#a99fe0" stroke-width="1.3"/>
  <ellipse cx="18" cy="18" rx="4.7" ry="10.6" fill="none" stroke="#a99fe0" stroke-width="1" opacity=".7"/>
  <path d="M8.2 13.8h19.6M8.2 22.2h19.6" stroke="#a99fe0" stroke-width="1" opacity=".5"/>
  <path d="M9.6 23.8C11.8 12.6 21.6 9 27.6 13" fill="none" stroke="#f0a876" stroke-width="2.3" stroke-linecap="round"/>
  <circle cx="9.6" cy="23.8" r="2.4" fill="#7fd1b9" stroke="#221f3a" stroke-width="1.1"/>
  <circle cx="27.6" cy="13" r="2.4" fill="#f0a876" stroke="#221f3a" stroke-width="1.1"/>`;
const BRAND_SVG = `<svg class="brand-mark" viewBox="0 0 36 36" aria-hidden="true">${BRAND_MARK}</svg>`;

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
    <nav class="nav" id="nav" aria-label="Navigation principale">
      ${MENU.map(([h, l, k]) => `<a href="${h}" ${k === active ? 'aria-current="page"' : ""}>${l}</a>`).join("")}
    </nav>`;
  document.body.prepend(head);
  if (!document.querySelector('link[rel="icon"]')) {   /* icône d'onglet : le logo */
    const ic = document.createElement("link"); ic.rel = "icon"; ic.type = "image/svg+xml";
    ic.href = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36">${BRAND_MARK}</svg>`);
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
