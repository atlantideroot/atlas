/* Moteur commun des outils « Ma chaîne » : dossier du client, scores, scénarios, alternatives.
   Tout se calcule dans le navigateur ; le dossier n'est jamais envoyé (voir Confidentialité).
   Les règles sont expliquées dans la page Méthode (ancre « exposition ») : à modifier ensemble. */
/* global PAYS_GEO, PAYS_GEO_MAT */
import { useSyncExternalStore } from "react";
import { D, NOMS_PAYS, fluxSet, hhi, nomPays, risqueHHI, srcLabel } from "./donnees.js";
import { menacePays } from "./risque.js";
import { PASSAGES, detour, route } from "./routes.js";
export { PASSAGES, detour, route };

/* ---------- Ressources que l'on peut suivre ---------- */
const ENERGIES = { brut: "petrole", raffines: "raffines", gaz: "gaz", gnl: "gaz", charbon: "charbon", ammoniac: "ammoniac", elec: "electricite" };
const memoR = new Map();
/* { k, nom, famille: "mat" | "energie", fiche (données de la page), etapes: [["extraction", [[iso, %]…]], …], export: [[iso, %]…], monde: 1–5 } */
export function ressource(k) {
  if (memoR.has(k)) return memoR.get(k);
  const m = D.materiaux.find(x => x.cle === k), set = m && k !== "uranium" ? "mat" : "energie", e = m ? null : D.energies.find(x => x.cle === ENERGIES[k]);
  if (!m && !e) return null;
  const t = {}; for (const [a, , p] of fluxSet(set)?.flux || []) if (p[k]) t[a] = (t[a] || 0) + p[k];
  const T = Object.values(t).reduce((a, b) => a + b, 0) || 1, exp = Object.entries(t).map(([a, v]) => [a, 100 * v / T]).sort((a, b) => b[1] - a[1]);
  const etapes = m ? [["extraction", m.extraction || []], ["raffinage", m.raffinage || []]].filter(x => x[1].length)
    : e.producteurs?.length && e.production ? [["production", e.producteurs.map(([a, v]) => [a, 100 * v / e.production])]] : [];
  const r = { k, nom: m ? m.nom : srcLabel(k), famille: m ? "mat" : "energie", set, fiche: m || e, etapes, export: exp, monde: m?.hhi_risque || risqueHHI(hhi(exp.map(x => x[1]))) };
  memoR.set(k, r); return r;
}
export const RESSOURCES = () => [...D.materiaux.map(m => m.cle), ...Object.keys(ENERGIES)].map(ressource).filter(Boolean);

/* ---------- Pays ---------- */
export const nomFr = iso => (typeof PAYS_GEO !== "undefined" && PAYS_GEO[iso]?.[0]) || (typeof PAYS_GEO_MAT !== "undefined" && PAYS_GEO_MAT[iso]?.[0]) || NOMS_PAYS[iso] || iso;
export const paysConnus = () => [...new Set([...Object.keys(fluxSet()?.geo || {}), ...Object.keys(fluxSet("mat")?.geo || {})])].map(k => [k, nomPays(k)]).sort((a, b) => a[1].localeCompare(b[1], "fr"));
/* Restrictions d'exportation connues en décembre 2026 : [niveau 1–5, motif]. Sources : enjeux des fiches Matériaux et Énergies. À revoir quand la situation change. */
const LICENCE = "Exportation chinoise soumise à licence";
const UE = "AUT BEL BGR CYP CZE DEU DNK ESP EST FIN FRA GRC HRV HUN IRL ITA LTU LUX LVA MLT NLD POL PRT ROU SVK SVN SWE".split(" ");
export const RESTRICTIONS = {   // troisième valeur : acheteurs concernés, si la mesure ne vise pas tout le monde
  "CHN|graphite": [4, LICENCE], "CHN|terres-rares": [4, "Exportation chinoise soumise à licence, extension de portée suspendue"], "CHN|gallium": [5, LICENCE], "CHN|germanium": [5, LICENCE], "CHN|tungstene": [4, LICENCE], "CHN|antimoine": [5, LICENCE],
  "COD|cobalt": [5, "Quotas d’exportation congolais"], "IDN|nickel": [3, "Exportation de minerai brut interdite"], "ZWE|lithium": [3, "Exportation de minerai brut interdite"], "MMR|etain": [4, "Mines de l’État Wa rouvertes progressivement"], "MMR|terres-rares": [5, "Mines en zone de conflit"],
  "RUS|uranium": [4, "Exportations russes restreintes vers les États-Unis", ["USA"]], "RUS|aluminium": [4, "Métal russe exclu du LME et interdit dans l’UE"], "RUS|charbon": [5, "Charbon russe interdit dans l’UE", UE], "RUS|raffines": [5, "Produits raffinés russes interdits dans l’UE", UE], "RUS|gnl": [5, "Interdiction progressive du gaz russe dans l’UE", UE], "RUS|gaz": [5, "Interdiction progressive du gaz russe dans l’UE", UE], "RUS|brut": [5, "Producteurs russes sous sanctions"], "RUS|or": [5, "Or russe exclu du marché de Londres"]
};
/* risque d'un pays fournisseur pour une ressource : tension du pays, relevée par une restriction d'exportation */
export function risquePays(iso, k, acheteur) { const t = menacePays(nomFr(iso)), x = RESTRICTIONS[iso + "|" + k], r = x && (!x[2] || x[2].includes(acheteur)) ? x : null; return { n: Math.max(t, r?.[0] || 1), tension: t, restriction: r?.[1] || null }; }
export const fichePassage = nom => [...D.pointsMajeurs, ...D.detroits].find(p => (p._nom || p.nom) === nom);
export const nomPassage = nom => fichePassage(nom)?.nom || nom;

/* ---------- Dossier du client (navigateur seulement) ---------- */
const LS = "atlas-dossier", VIDE = { v: 1, nom: "", pays: "FRA", intrants: [], suivis: { pays: [], ressources: [], passages: [], prix: [] }, seuilPrix: 5, vu: null, exemple: false };
const id = () => Math.random().toString(36).slice(2, 9);
/* Entreprise fictive, pour essayer sans rien saisir */
export const EXEMPLE = { ...VIDE, nom: "Batteries du Rhin (exemple fictif)", pays: "FRA", exemple: true, suivis: { pays: ["CHN", "COD", "CHL"], ressources: ["lithium", "cobalt", "graphite", "nickel"], passages: ["Détroit de Malacca", "Canal de Suez", "Bab el-Mandeb"], prix: [] }, intrants: [
  { id: "e1", k: "lithium", depense: 42, vital: 3, stock: 45, fournisseurs: [["CHL", 55], ["CHN", 30], ["ARG", 15]] }, { id: "e2", k: "graphite", depense: 18, vital: 3, stock: 30, fournisseurs: [["CHN", 90], ["MOZ", 10]] },
  { id: "e3", k: "nickel", depense: 36, vital: 3, stock: 40, fournisseurs: [["IDN", 50], ["FIN", 25], ["AUS", 25]] }, { id: "e4", k: "cobalt", depense: 14, vital: 2, stock: 60, fournisseurs: [["COD", 40], ["CHN", 35], ["FIN", 25]] },
  { id: "e5", k: "cuivre", depense: 22, vital: 2, stock: 35, fournisseurs: [["CHL", 45], ["POL", 35], ["PER", 20]] }, { id: "e6", k: "gnl", depense: 9, vital: 2, stock: 20, fournisseurs: [["USA", 50], ["QAT", 30], ["NGA", 20]] }] };
const n = (x, a, b, d) => Number.isFinite(+x) && x !== "" && x !== null ? Math.max(a, Math.min(b, +x)) : d, txt = (x, m) => String(x ?? "").slice(0, m), code = x => /^[A-Z]{3}$/.test(x);
/* tout dossier lu (navigateur, fichier, lien) passe par ici : formes et bornes vérifiées */
export function nettoyer(o) {
  if (!o || typeof o !== "object") return structuredClone(VIDE);
  const l = (x, f, m = 60) => Array.isArray(x) ? x.filter(f).slice(0, m) : [], s = o.suivis || {};
  return { v: 1, nom: txt(o.nom, 80), pays: code(o.pays) ? o.pays : "FRA", exemple: !!o.exemple, vu: typeof o.vu === "string" ? txt(o.vu, 30) : null, seuilPrix: n(o.seuilPrix, 1, 50, 5),
    suivis: { pays: l(s.pays, code), ressources: l(s.ressources, x => typeof x === "string" && x.length < 30), passages: l(s.passages, x => PASSAGES.includes(x)), prix: l(s.prix, x => typeof x === "string" && x.length < 90) },
    intrants: l(o.intrants, x => x && typeof x.k === "string" && x.k.length < 30, 40).map(x => ({ id: txt(x.id, 12) || id(), k: x.k, depense: n(x.depense, 0, 1e6, 0), vital: Math.round(n(x.vital, 1, 3, 2)), stock: n(x.stock, 0, 3650, 30), fournisseurs: l(x.fournisseurs, f => Array.isArray(f) && code(f[0]), 20).map(f => [f[0], n(f[1], 0, 100, 0)]) })) };
}
let dossier; const abonnes = new Set();
export function lireDossier() { if (!dossier) { try { dossier = nettoyer(JSON.parse(localStorage.getItem(LS))); } catch { dossier = nettoyer(null); } } return dossier; }
export function ecrireDossier(f) { dossier = nettoyer(typeof f === "function" ? f(lireDossier()) : f); try { localStorage.setItem(LS, JSON.stringify(dossier)); } catch { /* navigation privée */ } abonnes.forEach(a => a()); }
export function effacerDossier() { dossier = nettoyer(null); try { localStorage.removeItem(LS); } catch { /* navigation privée */ } abonnes.forEach(a => a()); }
if (typeof addEventListener !== "undefined") addEventListener("storage", e => { if (e.key === LS) { dossier = null; abonnes.forEach(a => a()); } });
export const useDossier = () => useSyncExternalStore(f => { abonnes.add(f); return () => abonnes.delete(f); }, lireDossier);
export const nouvelIntrant = k => { const r = ressource(k); return { id: id(), k, depense: 1, vital: 2, stock: 30, fournisseurs: (r?.export || []).slice(0, 3).map(([a, v], i, l) => [a, Math.round(100 * v / l.reduce((s, x) => s + x[1], 0))]) }; };
/* Lien de partage : le dossier est écrit après « # », partie de l'adresse que le navigateur n'envoie à aucun serveur */
export const versLien = d => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify({ ...d, vu: null })))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const depuisLien = t => { try { return nettoyer(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0))))); } catch { return null; } };

/* ---------- Score d'exposition, 0 (faible) à 100 (critique) ----------
   Fournisseurs concentrés 30 %, pays fournisseurs 30 %, passages 15 %, marché mondial 25 %. Les parts sont ramenées à 100 %. */
export const POIDS = { concentration: .3, pays: .3, passage: .15, marche: .25 };
export const niveau = s => s < 20 ? 1 : s < 40 ? 2 : s < 55 ? 3 : s < 70 ? 4 : 5;
const cent = x => (x - 1) * 25;   // 1–5 vers 0–100
export const parts = f => { const l = f.filter(x => x[1] > 0), t = l.reduce((s, x) => s + x[1], 0); return t ? l.map(([a, v]) => [a, 100 * v / t]).sort((a, b) => b[1] - a[1]) : []; };
export function analyser(i, pays) {
  const r = ressource(i.k), f = parts(i.fournisseurs); if (!r) return null;
  const lignes = f.map(([iso, p]) => { const rt = route(iso, pays), rp = risquePays(iso, i.k, pays), pas = (rt?.passages || []).map(x => ({ nom: x, risque: fichePassage(x)?.risque || 1 })).sort((a, b) => b.risque - a.risque); return { iso, part: p, pays: rp, route: rt, passages: pas, passage: pas[0]?.risque || 1 }; });
  const moy = g => lignes.reduce((s, l) => s + l.part * g(l), 0) / 100;
  const c = { concentration: f.length ? Math.min(100, Math.max(0, (hhi(f.map(x => x[1])) - 1000) / 65)) : 0, pays: cent(moy(l => l.pays.n) || 1), passage: cent(moy(l => l.passage) || 1), marche: cent(r.monde) };
  const score = f.length ? Math.round(Object.entries(POIDS).reduce((s, [k, w]) => s + w * c[k], 0)) : 0;
  return { ...i, r, lignes, composantes: c, score, niveau: niveau(score), principal: Object.entries(c).sort((a, b) => b[1] * POIDS[b[0]] - a[1] * POIDS[a[0]])[0][0] };
}
/* tout le dossier : moyenne pondérée par la dépense et l'importance de chaque ressource */
export function bilan(d) {
  const l = d.intrants.map(i => analyser(i, d.pays)).filter(x => x && x.lignes.length), w = x => Math.max(.1, x.depense) * x.vital, W = l.reduce((s, x) => s + w(x), 0) || 1;
  const depense = l.reduce((s, x) => s + x.depense, 0), pays = {}, passages = {};
  for (const x of l) for (const g of x.lignes) {
    const v = x.depense * g.part / 100, p = pays[g.iso] ||= { iso: g.iso, depense: 0, ressources: [], n: 1 }; p.depense += v; p.ressources.push(x.k); p.n = Math.max(p.n, g.pays.n);
    for (const q of g.passages) { const o = passages[q.nom] ||= { nom: q.nom, risque: q.risque, depense: 0, ressources: [] }; o.depense += v; if (!o.ressources.includes(x.k)) o.ressources.push(x.k); }
  }
  const score = l.length ? Math.round(l.reduce((s, x) => s + w(x) * x.score, 0) / W) : 0;
  return { lignes: l.sort((a, b) => b.score - a.score), score, niveau: niveau(score), depense, pays: Object.values(pays).sort((a, b) => b.depense - a.depense), passages: Object.values(passages).sort((a, b) => b.depense - a.depense) };
}

/* ---------- Scénarios ----------
   s : { passages: [noms], pays: [[iso, % d'exportations perdues]], restrictions: [[iso, ressource, %]], duree: jours, prix: { ressource: % } } */
export function simuler(d, s) {
  const lignes = d.intrants.map(i => {
    const r = ressource(i.k), f = parts(i.fournisseurs); if (!r || !f.length) return null;
    let perdu = 0, retarde = 0, jours = 0; const detail = [];
    for (const [iso, p] of f) {
      const a = Math.max((s.pays || []).find(x => x[0] === iso)?.[1] || 0, (s.restrictions || []).find(x => x[0] === iso && x[1] === i.k)?.[2] || 0) / 100, t = s.passages?.length ? detour(iso, d.pays, s.passages) : null;
      const q = t?.coupe ? p : p * a, ret = t && !t.coupe && t.jours > .3 ? p - q : 0;
      perdu += q; retarde += ret; if (ret) jours = Math.max(jours, t.jours); if (q > .05 || ret > .05) detail.push({ iso, part: p, perdu: q, jours: ret ? t.jours : 0, coupe: !!t?.coupe, route: t?.route || null });
    }
    /* autonomie : le stock compense la part perdue ; un stock de 30 jours tient 60 jours si la moitié manque */
    const tient = perdu > .05 ? Math.floor(i.stock / (perdu / 100) + 1e-6) : Infinity, manque = perdu > .05 ? Math.max(0, (s.duree || 0) - tient) : 0;
    const prix = s.prix?.[i.k] || 0;
    return { ...i, r, perdu, retarde, jours, detail, tient, manque, rupture: manque > 0, surcout: i.depense * prix / 100 * (s.duree || 0) / 365, arisque: i.depense * perdu / 100 * (s.duree || 0) / 365, retardCouvert: jours <= i.stock };
  }).filter(Boolean).sort((a, b) => b.manque - a.manque || b.perdu - a.perdu || b.retarde - a.retarde);
  return { lignes, touchees: lignes.filter(x => x.perdu > .05 || x.retarde > .05), ruptures: lignes.filter(x => x.rupture), arisque: lignes.reduce((a, x) => a + x.arisque, 0), surcout: lignes.reduce((a, x) => a + x.surcout, 0) };
}
/* Effet du même scénario sur les échanges mondiaux déclarés (jeu « energie » ou « mat »), en milliards de dollars par an */
export function choc(s, set = "energie") {
  const coupe = (a, k) => (s.restrictions || []).find(z => z[0] === a && z[1] === k)?.[2] || 0;
  const S = fluxSet(set), parK = {}, parPays = {}, arcs = []; let perdu = 0, retarde = 0, total = 0;
  for (const [a, b, p] of S?.flux || []) {
    const t = s.passages?.length ? detour(a, b, s.passages) : null, x = (s.pays || []).find(y => y[0] === a)?.[1] || 0; let q = 0, ret = 0;
    for (const [k, v] of Object.entries(p)) {
      total += v; if (k === "elec" || k === "gaz") { const y = v * Math.max(x, coupe(a, k)) / 100; q += y; if (y) parK[k] = (parK[k] || 0) + y; continue; }   // réseau ou gazoduc : pas de navire
      const y = t?.coupe ? v : v * Math.max(x, coupe(a, k)) / 100; q += y; if (y) parK[k] = (parK[k] || 0) + y; if (t && !t.coupe) ret += v - y;
    }
    perdu += q; retarde += ret; if (q || ret) { parPays[b] = (parPays[b] || 0) + q; arcs.push({ a, b, perdu: q, retarde: ret }); }
  }
  return { total, perdu, retarde, parK: Object.entries(parK).sort((a, b) => b[1] - a[1]), parPays: Object.entries(parPays).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]), arcs: arcs.sort((x, y) => y.perdu + y.retarde - x.perdu - x.retarde) };
}
export const SCENARIOS = [
  { id: "ormuz", nom: "Fermeture du détroit d’Ormuz", s: { passages: ["Détroit d’Ormuz"], duree: 90 } },
  { id: "rouge", nom: "Mer Rouge impraticable (Suez et Bab el-Mandeb)", s: { passages: ["Bab el-Mandeb", "Canal de Suez"], duree: 180 } },
  { id: "chine", nom: "La Chine coupe ses matériaux sous licence", s: { restrictions: ["graphite", "terres-rares", "gallium", "germanium", "tungstene", "antimoine"].map(k => ["CHN", k, 100]), duree: 180 } },
  { id: "taiwan", nom: "Blocus du détroit de Taïwan", s: { passages: ["Détroit de Taïwan"], pays: [["TWN", 100]], duree: 120 } },
  { id: "congo", nom: "Arrêt des exportations congolaises", s: { pays: [["COD", 100]], duree: 120 } },
  { id: "malacca", nom: "Fermeture du détroit de Malacca", s: { passages: ["Détroit de Malacca"], duree: 60 } },
  { id: "panama", nom: "Sécheresse au canal de Panama", s: { passages: ["Canal de Panama"], duree: 120 } },
  { id: "indonesie", nom: "Quotas indonésiens sur le nickel", s: { restrictions: [["IDN", "nickel", 50]], duree: 180 } }
];

/* ---------- Alternatives ----------
   Pays capables de fournir la ressource, notés de 0 à 100 : capacité 40 %, sûreté du pays 30 %, route 20 %, lien commercial déjà établi 10 % ; 15 points de moins pour un réexportateur probable. */
export function alternatives(k, pays, exclus = []) {
  const r = ressource(k); if (!r) return [];
  const S = fluxSet(r.set), l = new Map(), o = iso => { if (!l.has(iso)) l.set(iso, { iso, export: 0, etapes: {}, reserves: 0, deja: 0 }); return l.get(iso); };
  r.export.forEach(([a, v]) => { if (v >= .2) o(a).export = v; }); r.etapes.forEach(([e, x]) => x.forEach(([a, v]) => { o(a).etapes[e] = v; }));
  if (r.famille === "mat") (r.fiche.reserves || []).forEach(([a, v]) => { o(a).reserves = v; });
  for (const [a, b, p] of S?.flux || []) if (b === pays && p[k]) o(a).deja += p[k];
  return [...l.values()].filter(x => x.iso !== pays && !exclus.includes(x.iso)).map(x => {
    const rp = risquePays(x.iso, k, pays), rt = route(x.iso, pays), pas = (rt?.passages || []).map(q => ({ nom: q, risque: fichePassage(q)?.risque || 1 })), negoce = r.famille === "mat" && !Object.keys(x.etapes).length, cap = Math.max(x.export, ...Object.values(x.etapes)) * (negoce ? .3 : 1);   // sans mine ni usine connue : sans doute une réexportation
    const c = { capacite: Math.min(100, 100 * Math.sqrt(cap / 40)), surete: 100 - cent(rp.n), route: !rt ? 0 : 100 - cent(Math.max(1, ...pas.map(q => q.risque))) * .7 - Math.min(30, rt.jours), lien: x.deja > 0 ? 100 : 0 };
    return { ...x, negoce, capacite: cap, pays: rp, route: rt, passages: pas, composantes: c, score: Math.max(0, Math.round(.4 * c.capacite + .3 * c.surete + .2 * c.route + .1 * c.lien) - (negoce ? 15 : 0)) };
  }).filter(x => x.capacite > 0).sort((a, b) => b.score - a.score);
}
/* Répartition proposée : on déplace par pas de 5 points vers le mélange au plus faible score, sans dépasser « max » % par pays ni confier à un nouveau pays plus de 40 %, ni plus de cinq fois sa part mondiale. */
export function repartir(i, pays, { max = 50, nouveaux = 3 } = {}) {
  const avant = analyser(i, pays); if (!avant?.lignes.length) return null;
  const actuels = avant.lignes.map(l => l.iso), neufs = alternatives(i.k, pays, actuels).filter(a => !a.negoce && a.capacite >= 2).slice(0, nouveaux), cap = Object.fromEntries(neufs.map(a => [a.iso, Math.max(10, 5 * Math.round(a.capacite))])), cand = [...actuels, ...neufs.map(a => a.iso)], m = Object.fromEntries(cand.map(c => [c, 0]));
  avant.lignes.forEach(l => { m[l.iso] = Math.round(l.part / 5) * 5; }); const ecart = 100 - Object.values(m).reduce((a, b) => a + b, 0); m[actuels[0]] += ecart;
  const plafond = c => actuels.includes(c) ? max : Math.min(40, max, cap[c]), brut = x => { const a = analyser({ ...i, fournisseurs: Object.entries(x) }, pays), c = a.composantes; return Object.entries(POIDS).reduce((s, [q, w]) => s + w * c[q], 0) + Object.entries(x).reduce((s, [q, v]) => s + Math.max(0, v - plafond(q)) * 3, 0); };
  let s = brut(m);
  for (let t = 0; t < 60; t++) { let best = null; for (const a of cand) if (m[a] >= 5) for (const b of cand) if (a !== b && m[b] + 5 <= plafond(b)) { const x = { ...m, [a]: m[a] - 5, [b]: m[b] + 5 }, y = brut(x); if (y < s - .05 && (!best || y < best[1])) best = [x, y]; } if (!best) break; Object.assign(m, best[0]); s = best[1]; }
  const fournisseurs = Object.entries(m).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]); return { avant, apres: analyser({ ...i, fournisseurs }, pays), fournisseurs };
}
