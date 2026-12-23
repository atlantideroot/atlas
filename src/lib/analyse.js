/* Rapport : tout ce qui se calcule, une seule fois. Le texte (lib/redaction.js) et les figures (composants/rapport/) lisent ces mêmes résultats. */
import { D } from "./donnees.js";
import { risqueDe } from "./risque.js";
import { BIBLIOTHEQUE } from "./bibliotheque.js";
import { POIDS, alternatives, bilan, choc, repartir, route, simuler } from "./exposition.js";
import { composantes, pointsFaibles } from "./constats.js";
import { SANS, aReponse, classer, comparerReponses, depuisModele, impact, lire, modele, pointsDeRupture, signature, synthese, touche } from "./scenarios.js";

/* réponse d'essai : la même que l'exemple de la page Scénarios */
export const ESSAI = { stock: 30, max: 30, delai: 60, conso: 10 };
export const DUREE_RUPTURE = 90;
const somme = (l, f) => l.reduce((s, x) => s + f(x), 0);

/* ---------- Un achat sous tous les angles ---------- */
function portrait(x, d, b, classement) {
  const pays = d.pays, un = x.lignes[0], interieur = somme(x.lignes.filter(g => g.iso === pays), g => g.part), par = new Map();
  for (const g of x.lignes) for (const q of g.passages) { const o = par.get(q.nom) || { nom: q.nom, risque: q.risque, part: 0, pays: [] }; o.part += g.part; o.pays.push(g.iso); par.set(q.nom, o); }
  const passages = [...par.values()].sort((a, b) => b.part - a.part || b.risque - a.risque);
  /* plusieurs pays, une seule route : la diversification n'est qu'apparente */
  const commun = x.lignes.length > 1 ? passages.filter(p => p.pays.length > 1 && p.part >= 50).sort((a, b) => b.part - a.part || b.risque - a.risque)[0] || null : null;
  const sansRoute = passages.map(p => { const l = x.lignes.filter(g => g.passages.some(q => q.nom === p.nom) && !route(g.iso, pays, [p.nom])); return l.length ? { nom: p.nom, part: somme(l, g => g.part), pays: l.map(g => g.iso) } : null; }).filter(Boolean).sort((a, b) => b.part - a.part)[0] || null;
  const mer = x.lignes.filter(g => g.route?.mode === "mer"), trajet = mer.length ? mer.reduce((a, g) => g.route.jours > a.route.jours ? g : a) : null;
  /* étape la plus concentrée du marché mondial ; à défaut de production connue, les exportations */
  const etapes = [...x.r.etapes, ...(x.r.export.length ? [["export", x.r.export]] : [])], h = l => somme(l, y => y[1] ** 2), monde = etapes.length ? etapes.reduce((a, e) => h(e[1]) > h(a[1]) ? e : a) : null;
  const siens = classement.map(c => ({ c, l: c.r.lignes.find(y => y.id === x.id) })).filter(y => y.l), crises = siens.filter(y => y.l.rupture).sort((a, b) => b.l.manque - a.l.manque), touchees = siens.filter(y => y.l.perdu > .05 || y.l.retarde > .05);
  const pireBesoin = siens.reduce((a, y) => y.l.besoin > (a?.l.besoin || 0) ? y : a, null), besoin = pireBesoin ? Math.ceil(pireBesoin.l.besoin - 1e-6) : 0;
  const prop = repartir(x, pays), gain = prop ? prop.avant.score - prop.apres.score : 0, deja = x.lignes.map(g => g.iso);
  const neufs = prop && gain >= 4 ? prop.apres.lignes.filter(g => !deja.includes(g.iso)) : [], rangs = alternatives(x.k, pays), autres = rangs.filter(a => !deja.includes(a.iso));
  const restrictions = x.lignes.filter(g => g.pays.restriction && g.part >= 5);
  const statut = crises.some(y => x.vital === 3 || y.l.manque > 30) || x.score >= 70 ? "agir" : crises.length || x.score >= 40 || restrictions.length ? "suivre" : "tenir";
  return { ...x, un, interieur, passages, commun, sansRoute, trajet, monde: monde && { etape: monde[0], parts: [...monde[1]].sort((a, b) => b[1] - a[1]) }, siens, crises, touchees, pireBesoin: besoin ? pireBesoin : null, besoin, ecart: Math.max(0, besoin - x.stock), prop, gain, neufs, rangs, autres, restrictions, statut };
}

/* ---------- Un scénario en détail ---------- */
function detail(d, s, m) {
  const c = comparerReponses(d, s), base = c.base;
  return { s, m, base, avec: aReponse(s) ? c.avec : null, t: synthese(base), touche: touche(base), impact: impact(base), monde: { energie: choc(s), mat: choc(s, "mat") } };
}

/* ---------- Le mois ---------- */
const CLE_PRIX = { brut: "petrole", gnl: "gaz", elec: "electricite" };   // clé du dossier vers celle de prix.js
const note = x => Array.isArray(x) ? risqueDe(x) : x;
/* un relevé mensuel ou annuel compte dans le mois où il a été publié, pas dans celui qu'il décrit */
export const jourDe = e => e.d.length >= 10 ? e.d : (e.v || e.d).slice(0, 10);
export function duMois(mois, b, suivis, journal) {
  const s = suivis || { ressources: [], pays: [], passages: [], prix: [] }, R = new Set([...b.lignes.map(x => x.k), ...s.ressources]), P = new Set([...b.pays.map(x => x.iso), ...s.pays]), Q = new Set([...b.passages.map(x => x.nom), ...s.passages]);
  const cles = new Set([...R].map(k => CLE_PRIX[k] || k)), l = (journal?.evenements || []).filter(e => jourDe(e).startsWith(mois)), ids = new Map(D.prix.filter(p => cles.has(p.cle) || s.prix.includes(p.id)).map(p => [p.id, p])), par = new Map();
  for (const e of l) if (e.t === "prix" && ids.has(e.id)) { const o = par.get(e.id); if (!o) par.set(e.id, { p: ids.get(e.id), de: e.de, a: e.a, d0: e.d, d: e.d, jour: jourDe(e) }); else { if (e.d < o.d0) { o.d0 = e.d; o.de = e.de; } if (e.d > o.d) { o.d = e.d; o.a = e.a; o.jour = jourDe(e); } } }
  const prix = [...par.values()].map(o => ({ ...o, pct: o.de ? 100 * (o.a - o.de) / Math.abs(o.de) : null })).sort((a, b) => Math.abs(b.pct ?? 0) - Math.abs(a.pct ?? 0));
  const risques = l.filter(e => e.t === "risque" && Q.has(e.nom)).map(e => ({ ...e, de: note(e.de), a: note(e.a) })).filter(e => e.de && e.a && e.de !== e.a);
  const articles = l.filter(e => e.t === "article").map(e => { const r = (e.ressources || []).filter(k => R.has(k)), p = (e.pays || []).filter(k => P.has(k)), q = (e.passages || []).filter(k => Q.has(k)); return { ...e, r, p, q, pts: 2 * !!r.length + 2 * !!q.length + !!p.length }; }).filter(e => e.pts).sort((a, b) => b.pts - a.pts || b.d.localeCompare(a.d));
  /* nombre de changements par jour du mois, jusqu'au dernier relevé */
  const maj = (journal?.maj || "").slice(0, 10), fin = maj.startsWith(mois) ? +maj.slice(8) : new Date(+mois.slice(0, 4), +mois.slice(5, 7), 0).getDate(), premier = (journal?.evenements || []).filter(e => e.d.length >= 10).reduce((a, e) => e.d < a ? e.d : a, "9999");
  const parJour = Array.from({ length: fin }, () => ({ article: 0, prix: 0, risque: 0 })), poser = (j, t) => { const o = parJour[+j.slice(8, 10) - 1]; if (o) o[t]++; };
  articles.forEach(e => poser(e.d, "article")); risques.forEach(e => poser(e.d, "risque")); prix.forEach(o => poser(o.jour, "prix"));
  const sansPrix = b.lignes.filter(x => !D.prix.some(p => p.cle === (CLE_PRIX[x.k] || x.k))).map(x => x.k), citees = new Map(); articles.forEach(e => e.r.forEach(k => citees.set(k, (citees.get(k) || 0) + 1)));
  return { mois, prix, risques, articles, parJour, sansPrix, citees: [...citees].sort((a, b) => b[1] - a[1]), debut: premier.startsWith(mois) && +premier.slice(8) > 1 ? premier : null, absent: !journal?.maj };
}

/* ---------- Le dossier entier ----------
   gardes : adresses des scénarios gardés (page Scénarios) ; avis : { adresse: 1–3 } ; arret : { v: k€ par jour, base } */
export function mesurer(d, { mois, journal, gardes = [], avis = {}, arret = null }) {
  const b = bilan(d), c = composantes(b), total = b.depense, classement = classer(d), portraits = b.lignes.map(x => portrait(x, d, b, classement));
  const part = x => total ? 100 * x.depense / total : 100 / b.lignes.length;
  portraits.forEach(x => { x.pd = part(x); });
  const tete = classement.find(x => x.r.touchees.length) || null, H = tete && detail(d, depuisModele(tete.m), tete.m);
  const lus = gardes.map(q => ({ q, s: lire(q) })).filter(x => x.s), siens = lus.map(({ q, s }) => ({ q, avis: [1, 2, 3].includes(avis[q]) ? avis[q] : null, ...detail(d, s, modele(s)) }));
  const memes = (s, z) => signature(s) === signature(z) && s.duree === z.duree && s.montee === z.montee && s.reprise === z.reprise && !aReponse(s);
  const suivis = siens.filter(x => !(H && memes(x.s, H.s))).filter((x, i, l) => l.findIndex(y => memes(y.s, x.s) && aReponse(y.s) === aReponse(x.s)) === i).slice(0, 3);
  /* leviers essayés sur la crise la plus lourde, et répartitions proposées supposées en place avant elle */
  const leviers = H ? comparerReponses(d, { ...H.s, reponse: { ...SANS, ...ESSAI } }) : null, changes = portraits.filter(x => x.gain >= 4);
  const d2 = { ...d, intrants: d.intrants.map(i => { const x = changes.find(y => y.id === i.id); return x ? { ...i, fournisseurs: x.prop.fournisseurs } : i; }) }, b2 = changes.length ? bilan(d2) : null, classement2 = changes.length ? classer(d2) : null;
  const mieux = classement2 && H ? simuler(d2, H.s, { series: true }) : null;
  const pires = classement2 ? classement2.map(z => ({ z, a: classement.find(y => y.m.id === z.m.id) })).filter(({ z, a }) => z.r.nonCouvert > a.r.nonCouvert + .005 || z.r.joursArret > a.r.joursArret) : [];
  const manquent = classement.filter(x => x.r.joursArret), tiennent = classement.filter(x => !x.r.joursArret && x.r.touchees.length), epargnent = classement.filter(x => !x.r.touchees.length);
  return { d, b, c, total, portraits, classement, manquent, tiennent, epargnent, nScenarios: BIBLIOTHEQUE.length, H, suivis, gardes: siens, sansAvis: siens.filter(x => !x.avis).length, leviers, changes, b2, classement2, mieux, pires, ruptures: pointsDeRupture(d, DUREE_RUPTURE),
    faibles: pointsFaibles(b, d.pays), points: Object.fromEntries(Object.keys(POIDS).map(k => [k, c[k] * POIDS[k]])), ordre: Object.keys(POIDS).sort((a, z) => c[z] * POIDS[z] - c[a] * POIDS[a]), mois: duMois(mois, b, d.suivis, journal),
    ecartes: d.intrants.length - b.lignes.length, sansDepense: b.lignes.filter(x => !x.depense), interieur: total ? somme(b.pays.filter(p => p.iso === d.pays), p => 100 * p.depense / total) : 0, arret: arret?.v ? arret : null, maj: journal?.maj || null };
}

