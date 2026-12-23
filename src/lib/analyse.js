/* Rapport : tout ce qui se calcule, une seule fois. Le texte (lib/redaction.js) et les figures (composants/rapport/) lisent ces mêmes résultats. */
import { D } from "./donnees.js";
import { risqueDe } from "./risque.js";
import { BIBLIOTHEQUE } from "./bibliotheque.js";
import { POIDS, alternatives, bilan, choc, repartir, route, simuler } from "./exposition.js";
import { composantes, pointsFaibles } from "./constats.js";
import { amont, cache, chocAmont, diversification, partsTriees, questions, sensible } from "./amont.js";
import { activites, autreRepartition, attendue, calculer, chiffrable, classerPertes, coude, coutPays, coutStock, crises, mesuresDe, pour, pretes, proteger, seules } from "./impact.js";
import { SANS, aReponse, classer, comparerReponses, depuisModele, impact, lire, modele, pointsDeRupture, signature, synthese, touche } from "./scenarios.js";

/* réponse d'essai : la même que l'exemple de la page Scénarios */
export const ESSAI = { stock: 30, max: 30, delai: 60, conso: 10 };
export const DUREE_RUPTURE = 90;
/* stock ajouté au plus dans la nouvelle configuration : au-delà, le stock ne fait que gagner du temps (voir « Stocker plus ») */
export const STOCK_AJOUT = 90;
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
/* Variation sur douze mois, la même période pour tous les indices : moyenne du dernier mois complet connu de tous, contre celle du même mois un an plus tôt.
   prix.js donne pour chaque indice `mois` : [dernier mois, moyennes mensuelles]. Un indice annuel n'en a pas : il est cité à part. */
const rang = m => 12 * m.slice(0, 4) + +m.slice(5, 7) - 1, moisDe = n => `${Math.floor(n / 12)}-${String(n % 12 + 1).padStart(2, "0")}`;
export function surUnAn(indices, mois) {
  const l = indices.filter(p => p.mois), haut = Math.min(rang(mois), Math.max(0, ...l.map(p => rang(p.mois[0])))), vifs = l.filter(p => haut - rang(p.mois[0]) <= 3), fin = Math.min(haut, ...vifs.map(p => rang(p.mois[0])));
  const en = (p, n) => p.mois[1][p.mois[1].length - 1 - rang(p.mois[0]) + n];
  const prix = vifs.map(p => ({ p, de: en(p, fin - 12), a: en(p, fin) })).filter(x => x.de > 0 && x.a != null).map(x => ({ ...x, pct: 100 * (x.a - x.de) / x.de })).sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct));
  return { prix, du: moisDe(fin - 12), au: moisDe(fin), annuels: indices.filter(p => p.freq === "an") };
}
export const jourDe = e => e.d.length >= 10 ? e.d : (e.v || e.d).slice(0, 10);
/* électricité : seulement les zones de prix du pays de livraison et des pays fournisseurs, hors d'Europe, aucun indice d'électricité n'est retenu */
const ZONES = { DEU: [4169], LUX: [4169], FRA: [254], BEL: [4996], CHE: [259], NLD: [256], AUT: [4170], ITA: [255], DNK: [252, 253], NOR: [4997], POL: [257], CZE: [261], HUN: [262], SVN: [260] };
export function duMois(mois, b, suivis, journal, pays) {
  const s = suivis || { ressources: [], pays: [], passages: [], prix: [] }, R = new Set([...b.lignes.map(x => x.k), ...s.ressources]), P = new Set([...b.pays.map(x => x.iso), ...s.pays]), Q = new Set([...b.passages.map(x => x.nom), ...s.passages]);
  const cles = new Set([...R].map(k => CLE_PRIX[k] || k)), l = (journal?.evenements || []).filter(e => jourDe(e).startsWith(mois)), zones = [...new Set([pays, ...(b.lignes.find(x => x.k === "elec")?.lignes || []).map(g => g.iso)])].flatMap(i => ZONES[i] || []).map(z => "smard-" + z), indices = D.prix.filter(p => s.prix.includes(p.id) || cles.has(p.cle) && (p.cle !== "electricite" || zones.includes(p.id)));
  const risques = l.filter(e => e.t === "risque" && Q.has(e.nom)).map(e => ({ ...e, de: note(e.de), a: note(e.a) })).filter(e => e.de && e.a && e.de !== e.a);
  const articles = l.filter(e => e.t === "article").map(e => { const r = (e.ressources || []).filter(k => R.has(k)), p = (e.pays || []).filter(k => P.has(k)), q = (e.passages || []).filter(k => Q.has(k)); return { ...e, r, p, q, pts: 2 * !!r.length + 2 * !!q.length + !!p.length }; }).filter(e => e.pts).sort((a, b) => b.pts - a.pts || b.d.localeCompare(a.d));
  const sansPrix = b.lignes.filter(x => !indices.some(p => p.cle === (CLE_PRIX[x.k] || x.k))).map(x => x.k), citees = new Map(); articles.forEach(e => e.r.forEach(k => citees.set(k, (citees.get(k) || 0) + 1)));
  return { mois, ...surUnAn(indices, mois), risques, articles, sansPrix, citees: [...citees].sort((a, b) => b[1] - a[1]), absent: !journal?.maj };
}

/* ---------- Au-delà du premier rang : même calcul et mêmes réglages de départ que la page « Dépendances cachées » ---------- */
const CHER = 5;   // en dessous de cinq ans, le rapport dit que le plan coûte cher
const RETOUR = .1, OBSCUR = .5;   // part en amont à partir de laquelle un nouveau fournisseur ramène à l'ancien ; part inconnue à partir de laquelle on le dit
function remonter(d, portraits, changes, Z) {
  const A = amont(d), caches = A.pays.filter(cache).sort(sensible), un = caches[0] || null, Z2 = Z && changes.length ? amont(Z.d) : null;
  /* les nouveaux fournisseurs étudiés s'approvisionnent-ils dans le pays dont on veut réduire la part ? */
  const neufs = !Z2 ? [] : changes.flatMap(c => { const x = portraits.find(y => y.id === c.id), apres = new Map(x.prop.apres.lignes.map(g => [g.iso, g.part])), quittes = x.lignes.filter(g => g.iso !== d.pays && (apres.get(g.iso) || 0) < g.part - .5).map(g => g.iso), l = Z2.achats.find(y => y.id === x.id)?.lignes || [];
    return x.neufs.flatMap(g => { const f = l.find(y => y.iso === g.iso); if (!f || f.sansObjet) return []; const de = partsTriees(Object.fromEntries(quittes.map(a => [a, somme(f.chaines.filter(y => y.suite.includes(a)), y => y.p)])))[0], ch = de ? f.chaines.filter(y => y.suite.includes(de[0])) : [];
      return [{ x, iso: g.iso, part: g.part, de: de?.[0] || null, v: de?.[1] || 0, conf: ch.length ? Math.round(somme(ch, y => y.conf * y.p) / somme(ch, y => y.p)) : 0, inconnu: f.inconnu, retour: !!de && de[1] >= RETOUR, obscur: f.inconnu > OBSCUR }]; }); });
  return { A, caches, un, div: diversification(A), choc: un && chocAmont(d, A, { pays: un.iso, perte: 100, duree: DUREE_RUPTURE }), questions: questions(A), apres: Z2, neufs, muet: A.achats.every(x => x.sansObjet) };
}

/* ---------- En euros : mêmes fonctions, mêmes réglages et même recherche que la page « Impact financier » ----------
   preparerChiffrage : ce que la recherche du plan attend (elle se fait par tranches, voir composants/ImCommun.jsx) ; chiffrer : ce que le rapport en dit. */
export function preparerChiffrage(d, reg) {
  const L = crises(d, reg), liste = L.filter(c => c.genre === "crise" ? !reg.sans.includes(c.id) : reg.avec.includes(c.id)), an = reg.but === "an" && liste.some(c => reg.freq[c.id]);
  return { reg, L, liste, an, poids: an ? liste.map(c => reg.freq[c.id] ? 1 / reg.freq[c.id] : 0) : null, taux: { portage: reg.portage, surcout: reg.surcout }, pret: pretes(d).length > 0 };
}
/* ce que coûte une configuration par an, avec les deux taux du plan ; inconnus : achats sans dépense saisie */
function coutDe(d, cible, taux) {
  let pays = 0, stock = 0, immobilise = 0; const inconnus = [];
  for (const i of d.intrants) {
    const z = cible.intrants.find(y => y.id === i.id), rep = JSON.stringify(z.fournisseurs) !== JSON.stringify(i.fournisseurs) ? autreRepartition(i, d.pays) : null, j = z.stock - i.stock; if (!rep && j <= 0) continue;
    if (!chiffrable(i)) { inconnus.push(i.k); continue; }
    if (rep) pays += coutPays(i, rep, taux); if (j > 0) { stock += coutStock(i, j, taux); immobilise += i.depense * j / 365; }
  }
  return { cout: pays + stock, immobilise, inconnus };
}
const etatDe = d => ({ score: bilan(d).score, crises: classer(d).filter(x => x.r.joursArret).length });
function chiffrer(d, { reg, L, liste, an, taux }, res, Z) {
  const l = classerPertes(L.map(c => calculer(d, c, reg))), A = activites(d), pret = A.filter(a => a.prete), F = res.F, P = res.P, avec = F.points.length > 1, genou = avec ? coude(F) : null, budget = avec ? reg.budget ?? genou.cout : 0, point = avec ? pour(F, budget) : F.points[0];
  const mesures = avec ? mesuresDe(P, point.choix, taux) : [], dp = proteger(d, P, point.choix);
  /* chaque montant vient d'une simulation complète du dossier modifié, jamais d'une addition de gains */
  const parCrise = liste.map(c => ({ c, avant: calculer(d, c).total, apres: mesures.length ? calculer(dp, c).total : calculer(d, c).total, cible: Z ? calculer(Z.d, c).total : null }));
  /* une répartition du plan peut garder en amont le pays qu'elle quitte : part directe et part réelle de ce pays, avant et après */
  const Ap = mesures.some(m => m.rep) ? amont(dp) : null, partDirecte = (i, iso) => { const t = somme(i.fournisseurs, f => f[1]) || 1; return 100 * somme(i.fournisseurs.filter(f => f[0] === iso), f => f[1]) / t; };
  const amontPlan = !Ap ? [] : mesures.filter(m => m.rep).flatMap(m => { const z = dp.intrants.find(i => i.id === m.i.id), y = Ap.achats.find(x => x.id === m.i.id); if (!y || y.sansObjet) return [];
    const [de] = m.i.fournisseurs.map(f => ({ k: m.i.k, iso: f[0], avant: partDirecte(m.i, f[0]), apres: partDirecte(z, f[0]), reel: Math.min(100, y.croise[f[0]] || 0) })).filter(x => x.iso !== d.pays && x.avant - x.apres > .5 && x.reel >= x.apres + 100 * RETOUR).sort((a, b) => (b.reel - b.apres) - (a.reel - a.apres)); return de ? [de] : []; }).sort((a, b) => b.reel - a.reel);
  /* nombre d'années en lesquelles toutes les crises comptées devraient arriver une fois pour rembourser le plan ; avec vos fréquences, comparaison directe des moyennes par an */
  const avant = somme(parCrise, x => x.avant), reste = somme(parCrise, x => x.apres), annees = point.cout ? (avant - reste) / point.cout : Infinity;
  const attendu = Object.keys(reg.freq).some(id => liste.some(c => c.id === id)) ? [x => x.avant, x => x.apres].map(f => attendue(parCrise.map(x => ({ id: x.c.id, v: f(x) })), reg.freq, c => c.v)) : null;
  return { reg, liste, an, taux, l, amontPlan, annees, cher: mesures.length > 0 && (attendu ? attendu[0] - attendu[1] < point.cout : annees < CHER), toutes: L.length, activites: pret, ecartees: A.length - pret.length, marge: somme(pret, a => a.marge), F, avec, genou, budget, point, mesures, parCrise, d: dp, seules: F.base > 1e-9 ? seules(P, an ? liste.map(c => reg.freq[c.id] ? 1 / reg.freq[c.id] : 0) : null, taux) : null,
    inconnus: P.V.filter(v => !chiffrable(v.i)).map(v => v.i.k), avant, reste, attendu,
    cout: point.cout, immobilise: somme(mesures, m => m.immobilise), plan: mesures.length ? { ...etatDe(dp), amont: (Ap || amont(dp)).amont.score } : null, cible: Z ? { ...coutDe(d, Z.d, taux), reste: somme(parCrise, x => x.cible), score: Z.b.score, crises: Z.manquent.length, amont: amont(Z.d).amont.score } : null };
}

/* ---------- Le dossier entier ----------
   gardes : adresses des scénarios gardés (page Scénarios) ; avis : { adresse: 1–3 } ; arret : { v: k€ par jour, base } */
const pointsDe = c => Object.fromEntries(Object.keys(POIDS).map(k => [k, c[k] * POIDS[k]])), ordreDe = c => Object.keys(POIDS).sort((a, z) => c[z] * POIDS[z] - c[a] * POIDS[a]);
const interieurDe = (b, pays) => b.depense ? somme(b.pays.filter(p => p.iso === pays), p => 100 * p.depense / b.depense) : 0;
/* la configuration visée : répartitions étudiées (d2) en place, puis stocks complétés selon ce que les crises demandent encore. null si rien ne change */
function viser(d2, change, H) {
  const c2 = classer(d2), stocks = new Map();
  for (const i of d2.intrants) { const besoin = Math.max(0, ...c2.map(c => c.r.lignes.find(y => y.id === i.id)?.besoin || 0)), a = i.stock || 0, vise = Math.min(Math.ceil(besoin - 1e-6), a + STOCK_AJOUT); if (vise > a) stocks.set(i.id, { avant: a, vise, besoin: Math.ceil(besoin - 1e-6) }); }
  if (!change && !stocks.size) return null;
  const d = { ...d2, intrants: d2.intrants.map(i => stocks.has(i.id) ? { ...i, stock: stocks.get(i.id).vise } : i) }, b = bilan(d), c = composantes(b), classement = classer(d);
  return { d, b, c, stocks, total: b.depense, classement, portraits: b.lignes.map(x => portrait(x, d, b, classement)), manquent: classement.filter(x => x.r.joursArret), epargnent: classement.filter(x => !x.r.touchees.length), nScenarios: BIBLIOTHEQUE.length,
    pire: H ? simuler(d, H.s, { series: true }) : null, ruptures: pointsDeRupture(d, DUREE_RUPTURE), points: pointsDe(c), ordre: ordreDe(c), interieur: interieurDe(b, d.pays) };
}

export function mesurer(d, { mois, journal, gardes = [], avis = {}, arret = null, chiffrage = null, res = null }) {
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
  const Z = viser(d2, changes.length > 0, H);
  return { amont: remonter(d, portraits, changes, Z), euros: chiffrage?.pret && res ? chiffrer(d, chiffrage, res, Z) : null, tauxDefaut: chiffrage?.taux || null,
    d, b, c, total, portraits, classement, manquent, tiennent, epargnent, nScenarios: BIBLIOTHEQUE.length, H, suivis, gardes: siens, sansAvis: siens.filter(x => !x.avis).length, leviers, changes, b2, classement2, mieux, pires, apres: Z, ruptures: pointsDeRupture(d, DUREE_RUPTURE),
    faibles: pointsFaibles(b, d.pays), points: pointsDe(c), ordre: ordreDe(c), mois: duMois(mois, b, d.suivis, journal, d.pays),
    ecartes: d.intrants.length - b.lignes.length, sansDepense: b.lignes.filter(x => !x.depense), interieur: interieurDe(b, d.pays), arret: arret?.v ? arret : null, maj: journal?.maj || null };
}

