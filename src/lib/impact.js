/* « Impact financier » : ce que chaque crise coûterait en marge, et la protection qui évite le plus de pertes.
   Tout part de simuler() : une activité perd chaque jour sa marge quotidienne × le plus fort manque du jour parmi ses achats nécessaires.
   On prend le plus fort manque, jamais la somme : la même marge n'est jamais comptée deux fois. Aucune probabilité n'est supposée. */
import { bilan, detour, force, nomPassage, parts, repartir, ressource, route, simuler } from "./exposition.js";
import { nomPays } from "./donnees.js";
import { BIBLIOTHEQUE } from "./bibliotheque.js";
import { complet, garde } from "./scenarios.js";

const SEUIL = 1e-6, AN = 365;
/* hypothèses de départ, réglables dans la page : ce ne sont pas des faits */
export const DEFAUT = { duree: 90, commune: false, hausse: 0, portage: 15, surcout: 5, budget: null, sans: [], avec: [], freq: {}, but: "somme" };
export const STOCKS = [30, 60, 90];
const entre = (x, a, b, d) => typeof x === "number" && Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : d, ids = l => Array.isArray(l) ? l.filter(x => typeof x === "string" && x.length < 40).slice(0, 200) : [];
export const LS = "atlas-impact";
export function lireReglages() {
  const o = garde(LS, x => x && typeof x === "object" && !Array.isArray(x), {}), f = o.freq && typeof o.freq === "object" ? o.freq : {};
  return { duree: Math.round(entre(o.duree, 7, 365, 90)), commune: !!o.commune, hausse: entre(o.hausse, 0, 300, 0), portage: entre(o.portage, 0, 100, DEFAUT.portage), surcout: entre(o.surcout, 0, 100, DEFAUT.surcout), budget: o.budget === null ? null : entre(o.budget, 0, 1e6, null),
    sans: ids(o.sans), avec: ids(o.avec), freq: Object.fromEntries(Object.entries(f).filter(([k, v]) => k.length < 40 && typeof v === "number" && v >= 1 && v <= 1000).slice(0, 200)), but: o.but === "an" ? "an" : "somme" };
}

/* ---------- Activités que l'on peut calculer ---------- */
const suivi = i => ressource(i.k) && parts(i.fournisseurs).length > 0;
/* achats : nécessaires et calculables ; absents : cités mais retirés du dossier, sans fournisseur ou inconnus */
export function activites(d) {
  const par = new Map(d.intrants.map(i => [i.id, i]));
  return (d.activites || []).map(a => { const l = a.achats.map(x => par.get(x)).filter(Boolean), bons = l.filter(suivi); return { ...a, achats: bons.map(i => i.id), sansPays: l.filter(i => ressource(i.k) && !suivi(i)).map(i => i.k), prete: a.marge > 0 && bons.length > 0 }; });
}
export const pretes = d => activites(d).filter(a => a.prete);

/* ---------- Les crises comparées ---------- */
/* les scénarios prêts, puis l'arrêt complet et isolé de chaque pays fournisseur ; « commune » donne la même durée à tous */
export function crises(d, { duree = 90, commune = false } = {}) {
  const pays = [...new Set(bilan(d).lignes.flatMap(x => x.lignes.map(l => l.iso)))];
  return [...BIBLIOTHEQUE.map(m => ({ id: m.id, genre: "crise", nom: m.nom, s: { ...complet(m.s), ...(commune ? { duree } : {}) } })), ...pays.map(iso => ({ id: "pays-" + iso, genre: "pays", iso, nom: nomPays(iso), s: complet({ pays: [[iso, 100]], duree }) }))];
}

/* ---------- Qui manque, et à cause de quoi ----------
   Pour un achat et un jour : ce que chaque pays ne livre pas ce jour-là, rattaché à l'arrêt du pays, à une restriction ou aux passages fermés sur sa route. */
function origines(x, vers, s) {
  const l = [];
  for (const f of x.detail) {
    const p = (s.pays || []).find(y => y[0] === f.iso)?.[1] || 0, r = (s.restrictions || []).find(y => y[0] === f.iso && y[1] === x.k)?.[2] || 0, arret = f.part * Math.max(p, r) / 100;
    if (arret > 0) l.push({ cle: "pays|" + f.iso, genre: "pays", iso: f.iso, q: arret, jours: null });
    const mer = f.coupe ? f.perdu - arret : f.retarde; if (mer <= .05) continue;
    /* un trajet qui franchit plusieurs passages fermés est arrêté par le plus fermé ; à égalité, on cite celui qui suffit à tout couper, sinon tous ensemble */
    const q = route(f.iso, vers).passages.filter(y => s.passages.includes(y)), v = y => s.part?.[y] ?? 100, m = Math.max(...q.map(v)), egaux = q.filter(y => v(y) === m), seuls = f.coupe ? egaux.filter(y => detour(f.iso, vers, [y])?.coupe) : [], noms = seuls.length ? seuls : egaux;
    l.push({ cle: "passage|" + [...noms].sort().join("|"), genre: "passage", passages: noms, q: mer, jours: f.coupe ? null : f.jours });
  }
  return l;
}
/* part non livrée au jour t ; une livraison retardée arrive après le détour */
function absent(o, t, E) {
  const e = E[t] || 0; if (o.jours === null) return o.q * e;
  const j = Math.floor(o.jours), x = o.jours % 1; return o.q * Math.max(0, e - (t >= j ? (1 - x) * (E[t - j] || 0) : 0) - (t > j ? x * (E[t - j - 1] || 0) : 0));
}

/* ---------- Le coût d'une crise ---------- */
export function calculer(d, c, { hausse = 0 } = {}) {
  const s = c.s, r = simuler(d, s, { series: true }), E = force(s), par = new Map(r.lignes.map(x => [x.id, x])), F = r.fin, cumul = new Float64Array(F), jour = new Float64Array(F), A = pretes(d), achats = new Map(), causes = new Map(), O = new Map();
  const la = A.map(a => {
    const m = a.marge / AN, l = a.achats.map(i => par.get(i)).filter(Boolean), z = { id: a.id, nom: a.nom, marge: a.marge, parJour: m, pleins: 0, jours: 0, debut: null, perte: 0, limitants: new Map() };
    for (let t = 0; t < F; t++) {
      let pire = 0; for (const x of l) if ((x.manques[t] || 0) > pire) pire = x.manques[t];
      if (pire <= SEUIL) continue; pire = Math.min(1, pire);
      const v = m * pire, lim = l.filter(x => x.manques[t] >= pire - SEUIL), q = v / lim.length;
      z.pleins += pire; z.jours++; z.perte += v; jour[t] += v; if (z.debut === null) z.debut = t;
      /* à égalité, la perte du jour est partagée également entre les achats qui bloquent */
      for (const x of lim) {
        z.limitants.set(x.id, (z.limitants.get(x.id) || 0) + q);
        const g = achats.get(x.id) || { perte: 0, jours: new Set() }; g.perte += q; g.jours.add(t); achats.set(x.id, g);
        if (!O.has(x.id)) O.set(x.id, origines(x, d.pays, s));
        const o = O.get(x.id), w = o.map(y => absent(y, t, E)), W = w.reduce((a, b) => a + b, 0) || 1;
        o.forEach((y, i) => { if (!w[i]) return; const k = causes.get(y.cle) || { ...y, perte: 0 }; k.perte += q * w[i] / W; causes.set(y.cle, k); });
      }
    }
    return { ...z, limitants: [...z.limitants].map(([i, perte]) => ({ x: par.get(i), perte })).sort((a, b) => b.perte - a.perte) };
  });
  let S = 0; for (let t = 0; t < F; t++) cumul[t] = S += jour[t];
  const debuts = la.filter(a => a.debut !== null).map(a => a.debut), utiles = new Set(A.flatMap(a => a.achats));
  /* hausse de prix : hypothèse de l'utilisateur, appliquée aux achats touchés ; le calcul du surcoût reste celui de simuler() */
  const touches = r.touchees.map(x => x.k), surcout = hausse && touches.length ? simuler(d, { ...s, prix: { ...s.prix, ...Object.fromEntries(touches.map(k => [k, hausse])) } }).surcout : r.surcout;
  return { ...c, r, total: S, surcout, debut: debuts.length ? Math.min(...debuts) : null, cumul, jour, activites: la.sort((a, b) => b.perte - a.perte),
    achats: r.lignes.filter(x => utiles.has(x.id)).map(x => ({ x, perte: achats.get(x.id)?.perte || 0, bloque: achats.get(x.id)?.jours.size || 0, pleins: x.manques.reduce((a, b) => a + b, 0) })).sort((a, b) => b.perte - a.perte || b.pleins - a.pleins),
    causes: [...causes.values()].sort((a, b) => b.perte - a.perte) };
}
export const nomCause = c => c.genre === "pays" ? nomPays(c.iso) : c.passages.map(nomPassage).join(" + ");
export const classerPertes = l => [...l].sort((a, b) => b.total - a.total || b.surcout - a.surcout || b.r.joursArret - a.r.joursArret);

/* ---------- Mesures de protection ----------
   Pour chaque achat : 0, 30, 60 ou 90 jours de stock en plus, avec les pays actuels ou avec la répartition proposée par « Fournisseurs alternatifs ». */
const memoRep = new Map();
export function autreRepartition(i, pays) {
  const cle = JSON.stringify([i.k, pays, i.fournisseurs]);
  if (!memoRep.has(cle)) {
    if (memoRep.size > 200) memoRep.clear();
    const r = repartir(i, pays), avant = new Map(parts(i.fournisseurs)); let x = null;
    if (r) { const deltas = r.fournisseurs.map(([a, v]) => [a, v - (avant.get(a) || 0)]), deplace = deltas.reduce((s, y) => s + Math.max(0, y[1]), 0); if (deplace >= 2.5) x = { fournisseurs: r.fournisseurs, deplace, gagnent: deltas.filter(y => y[1] >= 2.5).sort((a, b) => b[1] - a[1]) }; }
    memoRep.set(cle, x);
  }
  return memoRep.get(cle);
}
/* { cle, jours, rep } ; cle 0 = ne rien changer */
const VARIANTES = [0, ...STOCKS].flatMap(j => [{ jours: j, rep: false }, { jours: j, rep: true }]);
/* coûts annuels, en M€ : stock = dépense × jours ÷ 365 × taux de portage ; autres pays = dépense × part déplacée × surcoût d'achat */
export const coutStock = (i, jours, t) => i.depense * jours / AN * t.portage / 100;
export const coutPays = (i, rep, t) => i.depense * rep.deplace / 100 * t.surcout / 100;
export const immobilise = (i, jours) => i.depense * jours / AN;

/* Le manque de chaque achat, pour chaque variante et chaque jour des crises retenues. Les achats sont indépendants dans simuler() :
   une seule simulation par crise suffit pour toutes les variantes. Les jours identiques sont regroupés, avec leur poids. */
export function* preparer(d, liste) {
  const A = pretes(d), I = d.intrants.filter(i => A.some(a => a.achats.includes(i.id))), V = [];
  for (const i of I) { V.push({ i, rep: autreRepartition(i, d.pays) }); yield; }
  const O = V.map(v => VARIANTES.filter(o => !o.rep || v.rep)), faux = V.flatMap((v, a) => O[a].map((o, b) => ({ ...v.i, id: a + "|" + b, stock: v.i.stock + o.jours, fournisseurs: o.rep ? v.rep.fournisseurs : v.i.fournisseurs })));
  const pos = []; let n = 0; O.forEach((o, a) => { pos[a] = n; n += o.length; });
  const colonnes = [];   // { c: rang de la crise, jours, m: manque par variante }
  for (const [c, x] of liste.entries()) {
    const r = simuler({ ...d, intrants: faux }, x.s, { series: true }), S = new Array(n); for (const y of r.lignes) { const [a, b] = y.id.split("|"); S[pos[a] + +b] = y.manques; }
    const D = r.fin; let p = null;
    for (let t = 0; t < D; t++) { let vide = true, pareil = !!p; const m = new Float64Array(n); for (let k = 0; k < n; k++) { const v = Math.min(1, S[k]?.[t] || 0); m[k] = v > SEUIL ? v : 0; if (m[k]) vide = false; if (pareil && Math.abs(m[k] - p.m[k]) > 1e-9) pareil = false; } if (vide) p = null; else if (pareil) p.jours++; else colonnes.push(p = { c, jours: 1, m }); }
    yield;
  }
  return { A, V, O, pos, n, colonnes };
}
/* Perte de chaque choix de variantes : choix[a] = rang de la variante de l'achat a ; poids[c] = poids de la crise c */
export function perte(P, choix, poids) {
  const g = P.A.map(a => [a.marge / AN, P.V.flatMap((v, k) => a.achats.includes(v.i.id) ? [P.pos[k] + choix[k]] : [])]); let S = 0;
  for (const c of P.colonnes) { const w = c.jours * (poids?.[c.c] ?? 1); if (!w) continue; for (const [m, l] of g) { let x = 0; for (const k of l) if (c.m[k] > x) x = c.m[k]; S += w * m * x; } }
  return S;
}
export const cout = (P, choix, t) => P.V.reduce((s, v, a) => { const o = P.O[a][choix[a]]; return s + (o.jours ? coutStock(v.i, o.jours, t) : 0) + (o.rep ? coutPays(v.i, v.rep, t) : 0); }, 0);
/* sans dépense saisie, le coût d'une mesure est inconnu : elle n'est ni chiffrée ni proposée */
export const chiffrable = i => i.depense > 0;

/* ---------- La meilleure combinaison pour chaque budget ----------
   Deux mesures se recouvrent, et protéger un achat ne sert à rien si un autre manque le même jour : on n'additionne donc jamais les gains.
   Recherche complète par séparation et évaluation : une branche n'est écartée que si, même parfaitement protégée ensuite, elle ferait moins bien
   qu'une combinaison déjà trouvée et pas plus chère. Au-delà de « limite » essais, le résultat est la meilleure combinaison trouvée (exact : false). */
export function* frontiere(P, poids, taux, { limite = 60000 } = {}) {
  const N = P.V.length, cols = P.colonnes.map(c => ({ m: c.m, w: c.jours * (poids?.[c.c] ?? 1) })).filter(c => c.w > 0), C = cols.length, zero = new Array(N).fill(0);
  const w = Float64Array.from(cols, c => c.w), M = Array.from({ length: P.n }, (_, k) => Float64Array.from(cols, c => c.m[k])), base = perte(P, zero, poids), prec = Math.max(1e-9, base * 1e-5);
  /* activités aux mêmes achats réunies */
  const G = [...P.A.reduce((m, a) => { const l = P.V.flatMap((v, k) => a.achats.includes(v.i.id) ? [k] : []), c = l.join(); const x = m.get(c) || { l: new Set(l), m: 0 }; x.m += a.marge / AN; return m.set(c, x); }, new Map()).values()];
  /* variantes utiles : on écarte celles qu'une autre, pas plus chère, égale ou dépasse chaque jour */
  const vus = P.V.map((v, a) => {
    const l = (chiffrable(v.i) ? P.O[a] : P.O[a].slice(0, 1)).map((o, b) => ({ b, m: M[P.pos[a] + b], prix: (o.jours ? coutStock(v.i, o.jours, taux) : 0) + (o.rep ? coutPays(v.i, v.rep, taux) : 0) })).sort((x, y) => x.prix - y.prix || x.b - y.b);
    return l.filter((x, i) => !l.some((y, j) => j !== i && (y.prix < x.prix - 1e-12 || Math.abs(y.prix - x.prix) <= 1e-12 && j < i) && y.m.every((q, t) => q <= x.m[t] + 1e-9)));
  });
  const eval1 = L => { let S = 0; for (let g = 0; g < G.length; g++) { const v = L[g]; let s = 0; for (let t = 0; t < C; t++) s += w[t] * v[t]; S += G[g].m * s; } return S; };
  const joindre = (L, a, m) => L.map((v, g) => { if (!G[g].l.has(a)) return v; const x = new Float64Array(C); for (let t = 0; t < C; t++) x[t] = v[t] > m[t] ? v[t] : m[t]; return x; }), rien = G.map(() => new Float64Array(C));
  const de = ch => { let L = rien; ch.forEach((q, a) => { L = joindre(L, a, vus[a][q].m); }); return eval1(L); }, prixDe = ch => ch.reduce((s, q, a) => s + vus[a][q].prix, 0);
  /* points non dominés, du moins cher au plus cher */
  const F = []; const bat = (p, v) => { for (const f of F) { if (f.cout > p + 1e-12) return false; if (f.perte <= v + prec) return true; } return false; };
  const noter = (p, v, ch) => { if (bat(p, v)) return; for (let i = F.length - 1; i >= 0; i--) if (F[i].cout >= p - 1e-12 && F[i].perte >= v) F.splice(i, 1); let i = 0; while (i < F.length && F[i].cout < p) i++; F.splice(i, 0, { cout: p, perte: v, ch: [...ch] }); };
  const depart = vus.map(l => Math.max(0, l.findIndex(x => x.b === 0))); noter(prixDe(depart), de(depart), depart);
  /* premier jet : la mesure, ou la paire de mesures, au meilleur gain par euro */
  let ch = depart, v = de(ch);
  const pas = N <= 12;
  for (let tour = 0; tour < 4 * N; tour++) {
    let best = null; const p0 = prixDe(ch), essai = z => { const p = prixDe(z) - p0, y = de(z), g = v - y; noter(p0 + p, y, z); if (g > prec && (!best || g / Math.max(p, 1e-9) > best.r)) best = { z, y, r: g / Math.max(p, 1e-9) }; };
    for (let a = 0; a < N; a++) for (let q = 0; q < vus[a].length; q++) if (q !== ch[a]) essai(ch.map((x, i) => i === a ? q : x));
    if (!best || pas) for (let a = 0; a < N; a++) { for (let b = a + 1; b < N; b++) for (let q = ch[a] + 1; q < vus[a].length; q++) for (let r = ch[b] + 1; r < vus[b].length; r++) essai(ch.map((x, i) => i === a ? q : i === b ? r : x)); yield; }
    if (!best) break; ch = best.z; v = best.y; yield;
  }
  noter(prixDe(vus.map(l => l.length - 1)), de(vus.map(l => l.length - 1)), vus.map(l => l.length - 1));
  /* recherche complète */
  const poidsA = P.V.map((_, a) => { const m = vus[a][depart[a]].m; let s = 0; G.forEach(g => { if (g.l.has(a)) for (let t = 0; t < C; t++) s += g.m * w[t] * m[t]; }); return s; });
  const ordre = P.V.map((_, a) => a).sort((a, b) => poidsA[b] - poidsA[a]), mini = vus.map(l => { const x = new Float64Array(C).fill(1); for (const o of l) for (let t = 0; t < C; t++) if (o.m[t] < x[t]) x[t] = o.m[t]; return x; });
  const reste = []; reste[N] = rien; for (let k = N - 1; k >= 0; k--) reste[k] = joindre(reste[k + 1], ordre[k], mini[ordre[k]]);
  let essais = 0, exact = true; const cur = new Array(N).fill(0);
  const borne = (L, R) => { let S = 0; for (let g = 0; g < G.length; g++) { const a = L[g], b = R[g]; let s = 0; for (let t = 0; t < C; t++) s += w[t] * (a[t] > b[t] ? a[t] : b[t]); S += G[g].m * s; } return S; };
  function* voir(k, L, p) {
    if (k === N) return noter(p, eval1(L), cur);
    const a = ordre[k];
    for (let q = 0; q < vus[a].length; q++) {
      if (essais >= limite) { exact = false; return; } if (++essais % 200 === 0) yield;
      const x = joindre(L, a, vus[a][q].m), p2 = p + vus[a][q].prix; if (bat(p2, borne(x, reste[k + 1]))) continue;
      cur[a] = q; yield* voir(k + 1, x, p2);
    }
  }
  yield* voir(0, rien, 0);
  return { base, exact, essais, points: F.map(f => ({ cout: f.cout, perte: f.perte, choix: f.ch.map((q, a) => vus[a][q].b) })) };
}
/* le plan au plus grand effet dans le budget ; le coude : premier plan qui obtient 95 % de tout ce que ces mesures peuvent éviter */
export const pour = (F, budget) => F.points.findLast(p => p.cout <= budget + 1e-9) || F.points[0];
export function coude(F) { const mini = F.points[F.points.length - 1].perte, vise = mini + .05 * (F.points[0].perte - mini); return F.points.find(p => p.perte <= vise + 1e-9); }
/* le dossier une fois les mesures prises, pour refaire la simulation complète */
export function proteger(d, P, choix) { const m = new Map(P.V.map((v, a) => [v.i.id, [v, P.O[a][choix[a]]]])); return { ...d, intrants: d.intrants.map(i => { const x = m.get(i.id); return !x ? i : { ...i, stock: i.stock + x[1].jours, fournisseurs: x[1].rep ? x[0].rep.fournisseurs : i.fournisseurs }; }) }; }
export const mesuresDe = (P, choix, t) => P.V.flatMap((v, a) => { const o = P.O[a][choix[a]]; return !o.jours && !o.rep ? [] : [{ i: v.i, jours: o.jours, rep: o.rep ? v.rep : null, stock: o.jours ? coutStock(v.i, o.jours, t) : 0, pays: o.rep ? coutPays(v.i, v.rep, t) : 0, immobilise: immobilise(v.i, o.jours) }]; });
/* chaque mesure prise seule : 30, 60, 90 jours, puis autres pays */
export function seules(P, poids, t) {
  const zero = P.V.map(() => 0), base = perte(P, zero, poids);
  return { base, lignes: P.V.map((v, a) => ({ i: v.i, rep: v.rep, mesures: [...STOCKS.map(j => ({ jours: j, rep: false })), { jours: 0, rep: true }].map(o => {
    const b = P.O[a].findIndex(x => x.jours === o.jours && x.rep === o.rep); if (b < 0) return { ...o, absente: true };
    return { ...o, b, cout: chiffrable(v.i) ? o.rep ? coutPays(v.i, v.rep, t) : coutStock(v.i, o.jours, t) : null, evite: base - perte(P, zero.map((z, k) => k === a ? b : 0), poids) };
  }) })).sort((x, y) => Math.max(...y.mesures.map(m => m.evite || 0)) - Math.max(...x.mesures.map(m => m.evite || 0))) };
}
/* perte annuelle attendue : seulement pour les crises dont l'utilisateur a donné la fréquence, « une fois tous les N ans » */
export const attendue = (l, freq, total) => l.reduce((s, c) => s + (freq[c.id] ? total(c) / freq[c.id] : 0), 0);
export const finir = g => { let x; do x = g.next(); while (!x.done); return x.value; };
