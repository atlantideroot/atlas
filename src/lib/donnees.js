/* Accès aux données globales (assets/data/) et calculs partagés par toutes les pages. */
import NOMS_PAYS from "./noms_pays.json";
import { noteAuto, risqueDe } from "./risque.js";
import { traduit, tt } from "./langue.js";
export { NOMS_PAYS };
/* global IMAGES, FLUX, FLUX_META, FLUX_SOURCES, PAYS_GEO, FLUX_MAT, FLUX_MAT_META, FLUX_MAT_SOURCES, PAYS_GEO_MAT, PROFILS, SOURCES_ENERGIE, NOTES_ENERGIES, MATERIAUX, POINTS_CRITIQUES, DETROITS_AUTRES, POINTS_AUTRES, SOURCES_OSINT, ACTUS, ACTUS_META, ACTUS_LIEES, FLUX_STADES, FLUX_HISTO, PRIX, PRIX_META */
/* chaque fichier peut manquer : on lit au moment de l'usage, avec une valeur vide par défaut */
/* Points critiques : notes attribuées (assets/data/risques.js) ou automatiques (risque.js), à la place du champ « risque » d’origine */
const notees = new WeakMap();
function notes(l) {
  const ecrites = typeof RISQUES === "undefined" ? {} : RISQUES;
  if (!notees.has(l)) notees.set(l, l.map(p => { const n = ecrites[p.nom] || (p.calcul ? noteAuto(p) : null); return n ? { ...p, note: n, risque: risqueDe(n) } : p; }));
  return notees.get(l);
}

export const D = {
  get profils() { return typeof PROFILS !== "undefined" ? traduit(PROFILS) : {}; },
  get energies() { return typeof SOURCES_ENERGIE !== "undefined" ? traduit(SOURCES_ENERGIE) : []; },
  get notes() { return typeof NOTES_ENERGIES !== "undefined" ? traduit(NOTES_ENERGIES) : {}; },
  get materiaux() { return typeof MATERIAUX !== "undefined" ? traduit(MATERIAUX) : []; },
  get pointsMajeurs() { return typeof POINTS_CRITIQUES !== "undefined" ? traduit(notes(POINTS_CRITIQUES)) : []; },
  get detroits() { return typeof DETROITS_AUTRES !== "undefined" ? traduit(notes(DETROITS_AUTRES)) : []; },
  get pointsAutres() { return typeof POINTS_AUTRES !== "undefined" ? traduit(notes(POINTS_AUTRES)) : []; },
  get osint() { return typeof SOURCES_OSINT !== "undefined" ? traduit(SOURCES_OSINT) : []; },
  get stades() { return typeof FLUX_STADES !== "undefined" ? FLUX_STADES : {}; },
  get historique() { return typeof FLUX_HISTO !== "undefined" ? FLUX_HISTO : null; },
  get images() { return typeof IMAGES !== "undefined" ? IMAGES : {}; },
  get actus() { return typeof ACTUS !== "undefined" ? ACTUS : []; },
  get actusMeta() { return typeof ACTUS_META !== "undefined" ? ACTUS_META : {}; },
  get actusLiees() { return typeof ACTUS_LIEES !== "undefined" ? ACTUS_LIEES : { recents: 0, liens: {}, articles: [] }; },
  get prix() { return typeof PRIX !== "undefined" ? traduit(PRIX) : []; },
  get prixMeta() { return typeof PRIX_META !== "undefined" ? PRIX_META : null; }
};
/* Date de rédaction des textes d'analyse (résumés, enjeux, fiches) : à changer lors d'une réécriture. */
export const TEXTES_REDIGES = "décembre 2026";

/* ---------- Formats français ---------- */
export const fmt = (n, d = 1) => n == null || isNaN(n) ? "—" : Number(n).toLocaleString("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: d });
/* Milliards de dollars ; en dessous de 0,1 Md$ (flux de matériaux), affichage en millions. */
export const fmtMd = n => n >= 1000 ? `${fmt(n / 1000, 2)} T$` : n > 0 && n < 0.1 ? `${fmt(n * 1000, 0)} M$` : `${fmt(n, n < 10 ? 1 : 0)} Md$`;
export const dateFr = d => new Date(d).toLocaleDateString("fr-FR");
export const deux = i => String(i).padStart(2, "0");
export const net = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’']/g, " ");
export const slug = s => net(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const doux = calme ? "auto" : "smooth";

/* ---------- Couleurs : une par ressource, la même partout ---------- */
export const COLORS = {
  brut: "#2f6bea", raffines: "#5f92f0", gaz: "#1a9bbd", gnl: "#0f8791", charbon: "#6b7d9e", elec: "#8a63e8", uranium: "#6a5be0",
  petrole: "#2f6bea", nucleaire: "#6a5be0", hydro: "#2b8be6", eolien: "#36a0c4", solaire: "#9180ea", bio_autres: "#2f9a94", bioenergie: "#2f9a94",
  hydrogene: "#a873e0", electricite: "#8a63e8", geothermie: "#8f5fd0", stockage: "#b57ae0", ammoniac: "#4e7fa8", export: "#2f6bea", accent: "#1257e0",
  danger: "#c2334d", import: "#1a9bbd", lithium: "#26c5c0", cobalt: "#4d79cb", nickel: "#875ae2", cuivre: "#26adc5", graphite: "#6f7e9b",
  "terres-rares": "#a05ae2", manganese: "#2690c5", vanadium: "#4f4dcb", tungstene: "#b95ae2", platine: "#2673c5", silicium: "#664dcb", antimoine: "#5ae0e2",
  magnesium: "#2655c5", aluminium: "#7e4dcb", etain: "#5ac7e2", fluorine: "#2638c5", titane: "#954dcb", niobium: "#5aaee2", tantale: "#3026c5",
  chrome: "#9a5ddb", gallium: "#5a95e2", germanium: "#4d26c5", fer: "#4dc3cb", or: "#5a7ce2"
};
export const couleur = k => k !== "accent" && COLORS[k] || "var(--accent)";
/* à l'écran : variables du thème (base.css) ; sur les deux globes, du vert au rouge : RISQUE_FIXE */
export const RISQUE_FIXE = ["#1a9641", "#8cbf26", "#f2c40f", "#f0781e", "#d7191c"];
export const RISK_COLORS = [1, 2, 3, 4, 5].map(n => `var(--risque-${n})`);
export const RISK_LABELS = ["Faible", "Limité", "Modéré", "Élevé", "Critique"];
export const couleurRisque = n => RISK_COLORS[Math.max(0, Math.min(4, n - 1))];
export const MIX_LABELS = { petrole: "Pétrole", gaz: "Gaz", charbon: "Charbon", nucleaire: "Nucléaire", hydro: "Hydraulique", eolien: "Éolien", solaire: "Solaire", bio_autres: "Bioénergie & autres" };

/* ---------- Jeux de flux ----------
   Énergie (flux.js) et matériaux (flux_materiaux.js, facultatif) : les deux ne s'additionnent jamais. */
export function fluxSet(set = "energie") {
  if (set === "mat") return typeof FLUX_MAT !== "undefined" && Array.isArray(FLUX_MAT) ? {
    key: "mat", flux: FLUX_MAT, meta: typeof FLUX_MAT_META !== "undefined" ? traduit(FLUX_MAT_META) : {},
    sources: typeof FLUX_MAT_SOURCES !== "undefined" ? traduit(FLUX_MAT_SOURCES) : [], geo: typeof PAYS_GEO_MAT !== "undefined" ? traduit(PAYS_GEO_MAT) : {}
  } : null;
  return typeof FLUX !== "undefined" ? {
    key: "energie", flux: FLUX, meta: typeof FLUX_META !== "undefined" ? traduit(FLUX_META) : {},
    sources: typeof FLUX_SOURCES !== "undefined" ? traduit(FLUX_SOURCES) : [], geo: typeof PAYS_GEO !== "undefined" ? traduit(PAYS_GEO) : {}
  } : null;
}
export const geoDe = iso => fluxSet("energie")?.geo[iso] || fluxSet("mat")?.geo[iso];
export const nomPays = iso => D.profils[iso]?.nom || geoDe(iso)?.[0] || tt(NOMS_PAYS[iso]) || iso;
export const aProfil = iso => !!D.profils[iso];
export const paysUrl = iso => `pays.html?c=${iso}`;

/* Échanges agrégés par pays ; sources : clés à retenir (null = toutes) */
export function tradeIndex(sources = null, set = "energie") {
  const idx = {}, S = fluxSet(set); let total = 0, n = 0;
  const get = iso => idx[iso] ||= { iso, exp: 0, imp: 0, expBy: {}, impBy: {}, toP: {}, fromP: {} };
  if (S) for (const [a, b, parts] of S.flux) {
    let v = 0;
    for (const [k, x] of Object.entries(parts)) {
      if (sources && !sources.includes(k)) continue;
      v += x; get(a).expBy[k] = (get(a).expBy[k] || 0) + x; get(b).impBy[k] = (get(b).impBy[k] || 0) + x;
    }
    if (!v) continue;
    get(a).exp += v; get(b).imp += v; total += v; n++;
    get(a).toP[b] = (get(a).toP[b] || 0) + v; get(b).fromP[a] = (get(b).fromP[a] || 0) + v;
  }
  return { idx, total, n };
}
export const VIDE = { exp: 0, imp: 0, expBy: {}, impBy: {}, toP: {}, fromP: {} };
export const enParts = o => { const s = Object.values(o).reduce((a, b) => a + b, 0) || 1; return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, 100 * v / s])); };
export const premiers = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);
export function classement(cles, set = "energie", sens = "exp", max = 6) {
  const { idx, total } = tradeIndex(cles, set);
  return { total, list: Object.values(idx).filter(x => x[sens] > 0).sort((a, b) => b[sens] - a[sens]).slice(0, max).map(x => [x.iso, x[sens]]) };
}
/* Concentration HHI (somme des carrés des parts en %) et risque 1–5 (seuils proches de ceux du DOJ américain, resserrés au-dessus de 2 500) */
export const hhi = parts => Math.round(parts.reduce((s, v) => s + v * v, 0));
export const risqueHHI = h => h < 1000 ? 1 : h < 1500 ? 2 : h < 2500 ? 3 : h < 4000 ? 4 : 5;
export const flowTotal = (parts, sources = null) => Object.entries(parts).reduce((s, [k, v]) => s + (!sources || sources.includes(k) ? v : 0), 0);
export const dominant = (parts, sources = null) => Object.entries(parts).filter(([k]) => !sources || sources.includes(k)).sort((x, y) => y[1] - x[1])[0]?.[0];
export const srcLabel = k => fluxSet("energie")?.sources.find(s => s[0] === k)?.[1] || fluxSet("mat")?.sources.find(s => s[0] === k)?.[1] || D.materiaux.find(m => m.cle === k)?.nom || MIX_LABELS[k] || k;

/* Fiche d'une énergie ou d'un matériau (null si aucune) ; certaines clés partagent la fiche d'une autre source */
const ALIAS = { brut: "petrole", gnl: "gaz", elec: "electricite", bio_autres: "bioenergie" };
export const ficheUrl = k => {
  const c = ALIAS[k] || k;
  return D.energies.some(s => s.cle === c) ? `energies.html#${encodeURIComponent(c)}` : D.materiaux.some(m => m.cle === c) ? `materiaux.html#${encodeURIComponent(c)}` : null;
};
