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
  "COD|cobalt": [5, "Exportations congolaises suspendues depuis le 30 novembre 2026"], "IDN|nickel": [3, "Exportation de minerai brut interdite"], "ZWE|lithium": [3, "Exportation de minerai brut interdite"], "MMR|etain": [4, "Mines de l’État Wa rouvertes progressivement"], "MMR|terres-rares": [5, "Mines en zone de conflit"],
  "RUS|uranium": [4, "Exportations russes restreintes vers les États-Unis", ["USA"]], "RUS|aluminium": [4, "Métal russe exclu du LME et interdit dans l’UE"], "RUS|charbon": [5, "Charbon russe interdit dans l’UE", UE], "RUS|raffines": [5, "Produits raffinés russes interdits dans l’UE", UE], "RUS|gnl": [5, "Interdiction progressive du gaz russe dans l’UE", UE], "RUS|gaz": [5, "Interdiction progressive du gaz russe dans l’UE", UE], "RUS|brut": [5, "Producteurs russes sous sanctions"], "RUS|or": [5, "Or russe exclu du marché de Londres"]
};
/* risque d'un pays fournisseur pour une ressource : tension du pays, relevée par une restriction d'exportation */
export function risquePays(iso, k, acheteur) { const t = menacePays(nomFr(iso)), x = RESTRICTIONS[iso + "|" + k], r = x && (!x[2] || x[2].includes(acheteur)) ? x : null; return { n: Math.max(t, r?.[0] || 1), tension: t, restriction: r?.[1] || null }; }
export const fichePassage = nom => [...D.pointsMajeurs, ...D.detroits].find(p => (p._nom || p.nom) === nom);
export const nomPassage = nom => fichePassage(nom)?.nom || nom;

/* ---------- Dossier du client (navigateur seulement) ---------- */
const LS = "atlas-dossier", VIDE = { v: 1, nom: "", pays: "FRA", intrants: [], suivis: { pays: [], ressources: [], passages: [], prix: [] }, seuilPrix: 5, vu: null, exemple: false, activites: [] };
const id = () => Math.random().toString(36).slice(2, 9);
/* Entreprise fictive, pour essayer sans rien saisir */
export const EXEMPLE = { ...VIDE, nom: "Batteries du Rhin (exemple fictif)", pays: "FRA", exemple: true, suivis: { pays: ["CHN", "COD", "CHL"], ressources: ["lithium", "cobalt", "graphite", "nickel"], passages: ["Détroit de Malacca", "Canal de Suez", "Bab el-Mandeb"], prix: [] }, intrants: [
  { id: "e1", k: "lithium", depense: 42, vital: 3, stock: 45, fournisseurs: [["CHL", 55], ["CHN", 30], ["ARG", 15]] }, { id: "e2", k: "graphite", depense: 18, vital: 3, stock: 30, fournisseurs: [["CHN", 90], ["MOZ", 10]] },
  { id: "e3", k: "nickel", depense: 36, vital: 3, stock: 40, fournisseurs: [["IDN", 50], ["FIN", 25], ["AUS", 25]] }, { id: "e4", k: "cobalt", depense: 14, vital: 2, stock: 60, fournisseurs: [["COD", 40], ["CHN", 35], ["FIN", 25]] },
  { id: "e5", k: "cuivre", depense: 22, vital: 2, stock: 35, fournisseurs: [["CHL", 45], ["POL", 35], ["PER", 20]] }, { id: "e6", k: "gnl", depense: 9, vital: 2, stock: 20, fournisseurs: [["USA", 50], ["QAT", 30], ["NGA", 20]] }], activites: [
  { id: "a1", nom: "Batteries pour voitures", marge: 38, achats: ["e1", "e2", "e3", "e4", "e5", "e6"] }, { id: "a2", nom: "Batteries pour réseaux électriques", marge: 14, achats: ["e1", "e2", "e5", "e6"] }, { id: "a3", nom: "Barres de connexion en cuivre", marge: 5, achats: ["e5"] }] };
const n = (x, a, b, d) => Number.isFinite(+x) && x !== "" && x !== null ? Math.max(a, Math.min(b, +x)) : d, txt = (x, m) => String(x ?? "").slice(0, m), code = x => /^[A-Z]{3}$/.test(x);
/* activites (facultatif, outil « Impact financier ») : { id, nom, marge en M€ par an, achats: [id d'intrant] }. Un achat retiré du dossier peut y rester cité : il est ignoré par le calcul, et retrouvé si le retrait est annulé. */
const activite = (vus => a => { let i = txt(a.id, 12) || id(); if (vus.has(i)) i = id(); vus.add(i); return { id: i, nom: txt(a.nom, 60), marge: n(a.marge, 0, 1e6, 0), achats: [...new Set(Array.isArray(a.achats) ? a.achats.filter(x => typeof x === "string" && x && x.length <= 12) : [])].slice(0, 40) }; });
/* tout dossier lu (navigateur, fichier, lien) passe par ici : formes et bornes vérifiées */
export function nettoyer(o) {
  if (!o || typeof o !== "object") return structuredClone(VIDE);
  const l = (x, f, m = 60) => Array.isArray(x) ? x.filter(f).slice(0, m) : [], s = o.suivis || {};
  return { v: 1, nom: txt(o.nom, 80), pays: code(o.pays) ? o.pays : "FRA", exemple: !!o.exemple, vu: typeof o.vu === "string" ? txt(o.vu, 30) : null, seuilPrix: n(o.seuilPrix, 1, 50, 5),
    suivis: { pays: l(s.pays, code), ressources: l(s.ressources, x => typeof x === "string" && x.length < 30), passages: l(s.passages, x => PASSAGES.includes(x)), prix: l(s.prix, x => typeof x === "string" && x.length < 90) },
    intrants: l(o.intrants, x => x && typeof x.k === "string" && x.k.length < 30, 40).map(x => ({ id: txt(x.id, 12) || id(), k: x.k, depense: n(x.depense, 0, 1e6, 0), vital: Math.round(n(x.vital, 1, 3, 2)), stock: n(x.stock, 0, 3650, 30), fournisseurs: l(x.fournisseurs, f => Array.isArray(f) && code(f[0]), 20).map(f => [f[0], n(f[1], 0, 100, 0)]), ...precisions(x) })),
    activites: l(o.activites, x => x && typeof x === "object", 12).map(activite(new Set())), ...origines(l(o.origines, x => x && typeof x.k === "string" && x.k.length < 30 && code(x.iso), 200)) };
}
/* Précisions facultatives d'un achat, absentes tant qu'elles sont vides : forme achetée (minerai ou fini), délai pour qualifier un nouveau fournisseur (jours),
   fin du contrat en cours (AAAA-MM), commandes déjà en route (jours de besoin), nom et site de chaque fournisseur { pays: texte }. */
export const FORMES = { minerai: "Minerai ou concentré", fini: "Métal ou produit transformé" };
function precisions(x) {
  const o = {}, noms = Object.fromEntries(Object.entries(x.noms && typeof x.noms === "object" ? x.noms : {}).filter(([k, v]) => code(k) && typeof v === "string" && v.trim()).slice(0, 20).map(([k, v]) => [k, txt(v, 80)]));
  if (Object.hasOwn(FORMES, x.forme)) o.forme = x.forme; if (x.delai !== undefined && n(x.delai, 0, 1825, null) !== null) o.delai = Math.round(n(x.delai, 0, 1825, 0));
  if (/^20\d\d-(0[1-9]|1[0-2])$/.test(x.contrat)) o.contrat = x.contrat; if (n(x.enRoute, 0, 365, 0) > 0) o.enRoute = Math.round(n(x.enRoute, 0, 365, 0)); if (Object.keys(noms).length) o.noms = noms; return o;
}
/* Facultatif, « Dépendances cachées » : origine donnée par un fournisseur, { k, iso, raffinage: pays ou "", mines: [[pays, %]] } ; absent du dossier tant qu'il est vide */
function origines(l) {
  const m = new Map();
  for (const x of l) { const mines = new Map(); for (const f of Array.isArray(x.mines) ? x.mines.slice(0, 12) : []) if (Array.isArray(f) && code(f[0]) && n(f[1], 0, 100, 0) > 0) mines.set(f[0], n(f[1], 0, 100, 0)); const o = { k: x.k, iso: x.iso, raffinage: code(x.raffinage) ? x.raffinage : "", mines: [...mines] }; if (o.raffinage || o.mines.length) m.set(x.k + x.iso, o); }
  return m.size ? { origines: [...m.values()] } : {};
}
let dossier; const abonnes = new Set();
export function lireDossier() { if (!dossier) { try { dossier = nettoyer(JSON.parse(localStorage.getItem(LS))); } catch { dossier = nettoyer(null); } } return dossier; }
export function ecrireDossier(f) { dossier = nettoyer(typeof f === "function" ? f(lireDossier()) : f); try { localStorage.setItem(LS, JSON.stringify(dossier)); } catch { /* navigation privée */ } abonnes.forEach(a => a()); }
export function effacerDossier() { dossier = nettoyer(null); try { localStorage.removeItem(LS); localStorage.removeItem("atlas-parcours"); } catch { /* navigation privée */ } abonnes.forEach(a => a()); }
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
   s : { passages: [noms], pays: [[iso, % d'exportations perdues]], restrictions: [[iso, ressource, %]], duree: jours, prix: { ressource: % } }
   Facultatif : part { passage: % de capacité perdue, 100 par défaut }, montee et reprise (jours pour atteindre le choc, puis pour en sortir),
   recharge (% de besoins commandés en plus après la crise pour refaire le stock), reponse { stock: jours en plus, max: % confié à d'autres pays, delai: jours, conso: % }.
   Sans ces options, le calcul revient à : perte constante du premier au dernier jour. */
/* Part des livraisons d'un pays perdue (p) ou retardée (r), entre 0 et 1, au plus fort de la crise */
function atteinte(iso, vers, k, s) {
  const a = Math.max((s.pays || []).find(x => x[0] === iso)?.[1] || 0, (s.restrictions || []).find(x => x[0] === iso && x[1] === k)?.[2] || 0) / 100, t = s.passages?.length ? detour(iso, vers, s.passages) : null;
  if (!t) return { p: a, r: 0, jours: 0, coupe: false, route: null };
  const f = fermeture(iso, vers, s);
  return t.coupe ? { p: a + (1 - a) * f, r: 0, jours: 0, coupe: true, route: null } : { p: a, r: t.jours > .3 ? (1 - a) * f : 0, jours: t.jours, coupe: false, route: t.route };
}
/* un trajet qui franchit plusieurs passages est limité par le plus fermé */
const fermeture = (a, b, s) => { if (!s.part) return 1; let m = 0; for (const q of route(a, b).passages) if (s.passages.includes(q)) m = Math.max(m, s.part[q] ?? 100); return m / 100; };
/* Force de la crise jour par jour, de 0 à 1 : montée, plateau, reprise */
export function force(s) {
  const D = Math.max(0, Math.round(s.duree || 0)), m = Math.max(0, Math.round(s.montee || 0)), v = D ? Math.max(0, Math.round(s.reprise || 0)) : 0, e = new Float64Array(D + v);
  for (let t = 0; t < D; t++) e[t] = Math.min(1, (t + 1) / (m + 1));
  for (let t = D; t < D + v; t++) e[t] = e[D - 1] * (1 - (t - D + 1) / (v + 1));
  return e;
}
/* Autres pays capables de livrer pendant cette crise : ni déjà fournisseurs, ni touchés par une perte ; même plafond par nouveau pays que « repartir » */
const memoRelais = new Map();
export function relais(i, pays, s) {
  const deja = parts(i.fournisseurs).map(x => x[0]), cle = [i.k, pays, ...[...deja].sort()].join("|");
  if (!memoRelais.has(cle)) { if (memoRelais.size > 300) memoRelais.clear(); memoRelais.set(cle, alternatives(i.k, pays, deja).filter(a => !a.negoce && a.capacite >= 2)); }
  return memoRelais.get(cle).map(a => ({ a, t: atteinte(a.iso, pays, i.k, s) })).filter(x => x.t.p < .0005).slice(0, 3).map(({ a, t }) => ({ iso: a.iso, plafond: Math.min(40, Math.max(10, 5 * Math.round(a.capacite))), jours: (a.route?.jours || 0) + (t.r ? t.jours : 0) }));
}
const SEUIL = 1e-6;
/* series : garde aussi le détail de chaque jour, pour les graphiques */
export function simuler(d, s, { series = false } = {}) {
  const E = force(s), T = E.length, D = Math.round(s.duree || 0), somme = E.reduce((a, b) => a + b, 0), rep = s.reponse || {}, conso = Math.min(100, rep.conso || 0) / 100, recharge = (s.recharge ?? 20) / 100;
  const poidsTotal = d.intrants.reduce((a, i) => a + i.depense, 0), manqueG = [], arret = [], arretVital = [];
  const lignes = d.intrants.map(i => {
    const r = ressource(i.k), f = parts(i.fournisseurs); if (!r || !f.length) return null;
    let perdu = 0, retarde = 0, jours = 0; const detail = [], retards = [];
    for (const [iso, p] of f) {
      const t = atteinte(iso, d.pays, i.k, s), q = p * t.p, ret = p * t.r;
      perdu += q; retarde += ret; if (ret) jours = Math.max(jours, t.jours); if (ret > .05) retards.push([ret / 100, Math.floor(t.jours), t.jours % 1]);
      if (q > .05 || ret > .05) detail.push({ iso, part: p, perdu: q, retarde: ret, jours: ret ? t.jours : 0, coupe: t.coupe, route: t.route });
    }
    const plein = i.stock + (i.enRoute || 0) + (rep.stock || 0), p = perdu > .05 ? perdu / 100 : 0, touche = p > 0 || retards.length > 0, autres = p && rep.max ? relais(i, d.pays, s) : [], A = Math.min(rep.max || 0, autres.reduce((a, x) => a + x.plafond, 0)) / 100, delai = i.delai ?? (rep.delai || 0);   /* le délai saisi pour l'achat passe avant le réglage commun ; les commandes en route comptent comme du stock */
    /* Bilan de chaque jour, en part du besoin quotidien : arrivages − besoin, le stock fait la différence */
    let stock = plein, manque = 0, premier = null, vide = 0, pire = { jour: 0, part: 0 }, creux = 0, besoin = 0, expose = perdu / 100 * somme, retour = 0, F = 0; const niveaux = [], manques = [];
    if (touche) {
      F = retards.reduce((a, x) => Math.max(a, T + x[1] + 2), T); if (conso || A) expose = 0;
      for (let t = 0; t < F; t++) {
        const e = t < T ? E[t] : 0, perte = p * e, rempl = t >= delai ? Math.min(A, perte) : 0, sobre = t < T ? conso : 0; let solde = sobre - perte + rempl;
        for (const [q, j, x] of retards) solde += q * ((t >= j && t - j < T ? (1 - x) * E[t - j] : 0) + (t > j && t - j - 1 < T ? x * E[t - j - 1] : 0) - e);
        if (conso || A) expose += Math.max(0, perte - rempl - sobre);
        if (t >= T) solde += recharge;
        creux = Math.max(0, creux - solde); if (creux > besoin) besoin = creux;
        stock += solde; let m = 0;
        if (stock < -SEUIL) { m = -stock; manque++; vide += m; if (premier === null) premier = t; if (m > pire.part + SEUIL) pire = { jour: t, part: m }; manqueG[t] = (manqueG[t] || 0) + m * (poidsTotal ? i.depense : 1); arret[t] = 1; if (i.vital === 3) arretVital[t] = 1; }
        stock = Math.max(0, Math.min(plein, stock));
        if (m || stock < plein - SEUIL) retour = t + 1;
        if (series) { niveaux.push(stock); manques.push(m); }
      }
      if (stock < plein - SEUIL) retour = recharge > 0 ? F + Math.ceil((plein - stock) / recharge - SEUIL) : Infinity;
    }
    const tient = premier ?? (p ? Math.floor(plein / p + SEUIL) : Infinity), prix = s.prix?.[i.k] || 0;
    return { ...i, r, perdu, retarde, jours, detail, tient, manque, rupture: manque > 0, surcout: i.depense * prix / 100 * somme / 365, arisque: i.depense * expose / 365,
      retardCouvert: !(retards.length && manque && (!p || premier < Math.floor(plein / p + SEUIL))), stockDepart: plein, besoin, pire, nonCouvert: i.depense * vide / 365, retour, autres, remplace: A * 100, fin: F, niveaux, manques };
  }).filter(Boolean).sort((a, b) => b.manque - a.manque || b.perdu - a.perdu || b.retarde - a.retarde);
  const poids = poidsTotal || lignes.length || 1, jourPire = manqueG.reduce((a, x, t) => x > (manqueG[a] || 0) + SEUIL ? t : a, 0), total = f => lignes.reduce((a, x) => a + f(x), 0);
  return { lignes, touchees: lignes.filter(x => x.perdu > .05 || x.retarde > .05), ruptures: lignes.filter(x => x.rupture), arisque: total(x => x.arisque), surcout: total(x => x.surcout), nonCouvert: total(x => x.nonCouvert), duree: D, fin: T,
    joursArret: arret.reduce(a => a + 1, 0), joursArretVital: arretVital.reduce(a => a + 1, 0), pire: { jour: jourPire, part: (manqueG[jourPire] || 0) / poids }, retour: Math.max(0, ...lignes.map(x => x.retour)), manqueJour: series ? Array.from(manqueG, x => (x || 0) / poids) : null };
}
/* Effet du même scénario sur les échanges mondiaux déclarés (jeu « energie » ou « mat »), en milliards de dollars par an, au plus fort de la crise */
export function choc(s, set = "energie") {
  const S = fluxSet(set), parK = {}, totalK = {}, parPays = {}, arcs = []; let perdu = 0, retarde = 0, total = 0;
  const pays = new Map(s.pays || []), rest = new Map((s.restrictions || []).map(x => [x[0] + "|" + x[1], x[2]]));
  for (const [a, b, p] of S?.flux || []) {
    const t = s.passages?.length ? detour(a, b, s.passages) : null, x = pays.get(a) || 0, f = t ? fermeture(a, b, s) : 0; let q = 0, ret = 0;
    for (const [k, v] of Object.entries(p)) {
      total += v; totalK[k] = (totalK[k] || 0) + v;
      const l = v * Math.max(x, rest.get(a + "|" + k) || 0) / 100, mer = t && k !== "elec" && k !== "gaz";   // réseau ou gazoduc : pas de navire
      const y = mer && t.coupe ? l + (v - l) * f : l; q += y; if (y) parK[k] = (parK[k] || 0) + y; if (mer && !t.coupe) ret += (v - l) * f;
    }
    perdu += q; retarde += ret; if (q || ret) { parPays[b] = (parPays[b] || 0) + q; arcs.push({ a, b, perdu: q, retarde: ret }); }
  }
  return { total, perdu, retarde, totalK, parK: Object.entries(parK).sort((a, b) => b[1] - a[1]), parPays: Object.entries(parPays).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]), arcs: arcs.sort((x, y) => y.perdu + y.retarde - x.perdu - x.retarde) };
}
/* Scénarios de référence : ceux du rapport mensuel et de l'accueil. La bibliothèque complète est dans lib/bibliotheque.js. */
export const SCENARIOS = [
  { id: "ormuz", nom: "Fermeture du détroit d’Ormuz", s: { passages: ["Détroit d’Ormuz"], duree: 90 } },
  { id: "rouge", nom: "Mer Rouge impraticable (Suez et Bab el-Mandeb)", s: { passages: ["Bab el-Mandeb", "Canal de Suez"], duree: 180 } },
  { id: "chine", nom: "La Chine coupe ses matériaux sous licence", s: { restrictions: ["graphite", "terres-rares", "gallium", "germanium", "tungstene", "antimoine"].map(k => ["CHN", k, 100]), duree: 180 } },
  { id: "taiwan", nom: "Blocus du détroit de Taïwan", s: { passages: ["Détroit de Taïwan"], pays: [["TWN", 100]], duree: 120 } },
  { id: "congo", nom: "Arrêt des exportations congolaises", s: { pays: [["COD", 100]], duree: 120 } },
  { id: "malacca", nom: "Fermeture du détroit de Malacca", s: { passages: ["Détroit de Malacca"], duree: 60 } },
  { id: "panama", nom: "Sécheresse au canal de Panama", s: { passages: ["Canal de Panama"], part: { "Canal de Panama": 50 }, duree: 120 } },
  { id: "indonesie", nom: "Quotas indonésiens sur le nickel", s: { restrictions: [["IDN", "nickel", 50]], duree: 180 } }
];

/* ---------- Alternatives ----------
   Pays capables de fournir la ressource, notés de 0 à 100 : capacité 40 %, sûreté du pays 30 %, route 20 %, lien commercial déjà établi 10 % ; 15 points de moins pour un réexportateur probable. */
const EXCLUS = ["PRK"], RESEAU = ["gaz", "elec"];   // pays sous sanctions générales de l’ONU ; ressources livrées par un réseau, jamais par navire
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
  }).filter(x => x.capacite > 0 && !EXCLUS.includes(x.iso) && (!RESEAU.includes(k) || x.deja > 0 || x.route?.mode === "terre")).sort((a, b) => b.score - a.score);
}
/* Répartition proposée : on déplace par pas de 5 points vers le mélange au plus faible score, sans dépasser « max » % par pays ni confier à un nouveau pays plus de 40 %, ni plus de cinq fois sa part mondiale. */
export function repartir(i, pays, { max = 50, nouveaux = 3 } = {}) {
  const avant = analyser(i, pays); if (!avant?.lignes.length) return null;
  const actuels = avant.lignes.map(l => l.iso), neufs = alternatives(i.k, pays, actuels).filter(a => !a.negoce && a.capacite >= 2).slice(0, nouveaux), cap = Object.fromEntries(neufs.map(a => [a.iso, Math.max(10, 5 * Math.round(a.capacite))])), cand = [...actuels, ...neufs.map(a => a.iso)], m = Object.fromEntries(cand.map(c => [c, 0]));
  avant.lignes.forEach(l => { m[l.iso] = Math.round(l.part / 5) * 5; }); const ecart = 100 - Object.values(m).reduce((a, b) => a + b, 0); m[actuels[0]] += ecart;
  const plafond = c => EXCLUS.includes(c) ? 0 : actuels.includes(c) ? max : Math.min(40, max, cap[c]), brut = x => { const a = analyser({ ...i, fournisseurs: Object.entries(x) }, pays), c = a.composantes; return Object.entries(POIDS).reduce((s, [q, w]) => s + w * c[q], 0) + Object.entries(x).reduce((s, [q, v]) => s + Math.max(0, v - plafond(q)) * 3, 0); };
  let s = brut(m);
  for (let t = 0; t < 60; t++) { let best = null; for (const a of cand) if (m[a] >= 5) for (const b of cand) if (a !== b && m[b] + 5 <= plafond(b)) { const x = { ...m, [a]: m[a] - 5, [b]: m[b] + 5 }, y = brut(x); if (y < s - .05 && (!best || y < best[1])) best = [x, y]; } if (!best) break; Object.assign(m, best[0]); s = best[1]; }
  const fournisseurs = Object.entries(m).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]); return { avant, apres: analyser({ ...i, fournisseurs }, pays), fournisseurs };
}
