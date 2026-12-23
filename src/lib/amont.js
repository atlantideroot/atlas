/* Moteur de « Dépendances cachées » : d'où viennent vraiment les achats, au-delà du fournisseur direct.
   Fonctions pures, règles fixes, aucune donnée envoyée. Estimation par pays : ce n'est jamais la traçabilité d'une entreprise.

   Principe : on part du pays fournisseur et on remonte vers la mine (ou le puits), étape par étape.
   1. Production propre. Un pays qui raffine utilise d'abord sa mine : min(E ÷ R, E ÷ (E + M)). Un pays qui extrait sans raffiner : E ÷ (E + M).
      E et R : parts mondiales d'extraction et de raffinage. M : importations déclarées, converties en part mondiale avec la valeur moyenne d'un point (u).
   2. Le reste vient de ses importations déclarées, au prorata de leur valeur. Une usine n'est pas alimentée par un pays qui raffine bien plus qu'il n'extrait : il lui vend du métal.
      Quand la douane sépare les stades (assets/data/flux_stades.js), une usine et tout ce qui la précède ne comptent que le minerai et les produits intermédiaires ; un négociant, que les intermédiaires et le métal.
      Un achat déclaré « minerai » ne passe par aucune usine.
   3. Si ces importations sont trop faibles pour expliquer ce que le pays raffine ou revend, la différence reste « origine inconnue ».
   4. On s'arrête après cinq pays ; un pays déjà rencontré est écarté, ce qui évite les boucles. */
import { D, fluxSet, hhi } from "./donnees.js";
import { MINES, USINES } from "./producteurs.js";
import { POIDS, analyser, bilan, fichePassage, niveau, parts, ressource, risquePays, route, simuler } from "./exposition.js";

export const INCONNU = "?";
const PROFONDEUR = 5, SEUIL = .002, GARDE = .99, LARGEUR = 40, AUTONOME = .97;
/* Cas particuliers des données de commerce (voir l'avertissement de flux_materiaux.js) */
const SANS_MINERAI = new Set(["lithium", "silicium"]);   // le minerai n'est pas dans le flux : le lithium de roche, le silicium métal
const RAFFINE_SEUL = new Set(["silicium"]);              // le flux ne contient que le produit fini : il ne dit rien de l'alimentation des usines
const LINGOTS = new Set(["or"]);                         // les échanges suivent les coffres, pas les mines
const RESEAU = new Set("AUT BEL BGR BIH CHE CZE DEU DNK ESP EST FIN FRA GBR GRC HRV HUN IRL ITA LTU LUX LVA MDA MKD NLD POL PRT ROU SRB SVK SVN SWE TUR".split(" "));   // pays européens qui achètent du gaz par gazoduc ; certains gardent ces achats secrets
const MELES = new Set(["cobalt", "lithium", "silicium", "or"]);   // un même code douanier réunit le produit qui alimente l'usine et celui qui en sort : stades inutilisables
const NET = new Set(["brut", "charbon", "gnl", "ammoniac"]);   // qui en exporte sans en importer en produit, même absent des listes de producteurs
export const SANS_OBJET = new Set(["elec"]);             // produit au moment où il est consommé
/* Ressource extraite au bout de la chaîne : le brut pour les produits raffinés */
export const aLaMine = k => k === "raffines" ? "brut" : k;
const FICHE = { brut: "petrole", gaz: "gaz", gnl: "gaz", charbon: "charbon", ammoniac: "ammoniac" };

/* ---------- Ce que l'on sait d'une ressource ---------- */
const memo = new Map(), table = l => Object.fromEntries(l || []);
export function contexte(k) {
  if (memo.has(k)) return memo.get(k);
  const r = ressource(k), f = FICHE[k] || k, X = {}, imp = {};
  const etape = n => table(r.etapes.find(x => x[0] === n)?.[1]), E = { ...MINES[f], ...(r.famille === "mat" ? etape("extraction") : k === "raffines" ? {} : etape("production")) }, R = k === "raffines" ? {} : { ...USINES[k], ...etape("raffinage") };
  const cles = k === "gaz" ? ["gaz", "gnl"] : [k];   // un réseau de gaz mélange le gazoduc et le GNL regazéifié
  for (const [a, b, p] of fluxSet(r.set)?.flux || []) for (const c of cles) if (p[c]) { (imp[b] ||= []).push([a, p[c], c]); if (c === k) X[a] = (X[a] || 0) + p[c]; }
  /* le gaz extrait part par gazoduc ou en GNL : la valeur d'un point réunit les deux */
  const st = MELES.has(k) ? null : D.stades[k], amontX = {}, amontI = {}, avalX = {}, avalI = {};
  for (const [a, b, m, i, t] of st || []) { if (m + i) { (amontI[b] ||= []).push([a, (m + i) / 1000, k]); amontX[a] = (amontX[a] || 0) + (m + i) / 1000; } if (i + t) { (avalI[b] ||= []).push([a, (i + t) / 1000, k]); avalX[a] = (avalX[a] || 0) + (i + t) / 1000; } }
  const V = k === "gaz" || k === "gnl" ? {} : X; if (V !== X) for (const [a, , p] of fluxSet(r.set)?.flux || []) if (p.gaz || p.gnl) V[a] = (V[a] || 0) + (p.gaz || 0) + (p.gnl || 0);
  const M = Object.fromEntries(Object.entries(imp).map(([b, l]) => [b, l.reduce((s, x) => s + x[1], 0)]));
  /* u : valeur échangée pour un point de production mondiale, chez les pays qui extraient et importent peu. Énergies et lithium : médiane des trois plus fortes, car le reste est consommé sur place ou absent du flux. */
  const nets = Object.entries(E).filter(([a, v]) => v >= 1 && V[a] && (M[a] || 0) < .1 * V[a]).map(([a, v]) => [V[a], v]), q = nets.map(([x, v]) => x / v).sort((a, b) => b - a).slice(0, 3);
  const u = !nets.length ? 0 : r.famille === "energie" || SANS_MINERAI.has(k) ? q[Math.floor((q.length - 1) / 2)] : nets.reduce((s, x) => s + x[0], 0) / nets.reduce((s, x) => s + x[1], 0);
  /* valeur d'un point de minerai : pays qui extraient et vendent surtout du minerai */
  const total = l => Object.fromEntries(Object.entries(l).map(([b, x]) => [b, x.reduce((s, y) => s + y[1], 0)])), amontM = total(amontI), purs = Object.entries(E).filter(([a, v]) => v >= 1 && (amontX[a] || 0) > (avalX[a] || 0) && (amontM[a] || 0) < .1 * amontX[a]);
  const amontU = purs.length > 1 ? purs.reduce((s, [a]) => s + amontX[a], 0) / purs.reduce((s, x) => s + x[1], 0) : 0;
  const o = { k, r, E, R, X, M, imp, u, flux: Object.keys(X).length > 0, stades: amontU ? { amont: { imp: amontI, X: amontX, M: amontM, u: amontU }, aval: { imp: avalI, X: avalX, M: total(avalI), u } } : null }; memo.set(k, o); return o;
}

/* ---------- Remontée ----------
   Chaîne : { suite: [fournisseur, …, mine], cles: ressource de chaque trajet, r: place du raffineur (ou -1), mine: iso ou null, p, conf, codes }.
   conf : 3 bonne, 2 moyenne, 1 faible, 0 inconnue ou hypothèse, 4 déclarée. */
export function remonter(k, iso, forme = "") {
  const out = [];
  const poser = (s, p, mine, pen, codes) => p > 1e-9 && out.push({ suite: s.suite, cles: s.cles, r: s.r, mine, p, conf: mine ? Math.max(1, 3 - pen) : 0, codes: [...new Set(codes)] });
  const vers = (s, a, c) => ({ ...s, suite: [...s.suite, a], cles: [...s.cles, c] });
  function sources(s, l, p, pen, codes, suivre) {
    const t = l.reduce((x, y) => x + y[1], 0); let vu = 0;
    [...l].sort((a, b) => b[1] - a[1]).some(([a, v, c], i) => { if (i >= LARGEUR || vu >= GARDE * t) return true; vu += v; suivre(vers(s, a, c), p * v / t, pen, codes, c); return false; });
    poser(s, p * (1 - vu / t), null, pen, [...codes, "petit"]);
  }
  function voir(c, s, p, pen, codes) {
    const a = s.suite.at(-1), G = contexte(c), brute = forme === "minerai" && c === k, usine = !brute && s.r < 0 && G.R[a];
    /* le stade regardé : minerai pour une usine et ses fournisseurs (ou un pays qui en importe plus que de métal), métal pour un négociant */
    const C = G.stades ? { ...G, ...G.stades[brute || usine || s.r >= 0 || G.E[a] || (G.stades.amont.M[a] || 0) > (G.stades.aval.M[a] || 0) ? "amont" : "aval"] } : G, e = C.E[a] || 0, x = C.X[a] || 0, dehors = (C.imp[a] || []).filter(y => !s.suite.includes(y[0]));
    if (p < SEUIL) return poser(s, p, null, pen, [...codes, "petit"]);
    if (c === "raffines") return raffinerie(s, p, pen, codes);
    const z = usine ? { ...s, r: s.suite.length - 1 } : s;
    /* une usine s'alimente chez les pays qui extraient ou font transiter, pas chez un pays surtout raffineur */
    const l = z.r >= 0 && !C.stades ? dehors.filter(y => !C.R[y[0]] || (C.E[y[0]] || 0) >= .5 * C.R[y[0]]) : dehors, M = l.reduce((t, y) => t + y[1], 0), m = C.u ? M / C.u : 0;
    if (c === "gaz" && RESEAU.has(a) && e < 1 && !l.some(y => y[2] === "gaz")) return poser(z, p, null, pen, [...codes, "gaz-secret"]);
    let propre = !e ? 0 : RAFFINE_SEUL.has(c) || !C.u ? Math.min(1, e / (C.R[a] || e)) : Math.min(brute ? 1 : e / (C.R[a] || e), e / (e + m));
    const net = !propre && NET.has(c) && x && (C.M[a] || 0) < .05 * x; if (net || propre >= AUTONOME) propre = 1;
    poser(z, p * propre, a, pen + (net || propre < .9 ? 1 : 0), [...codes, net ? "exporte" : propre < .9 ? "mine-partie" : "mine"]);
    const q = p * (1 - propre); if (q < 1e-9) return;
    const perdu = (part, code) => poser(z, part, null, pen, [...codes, code]);
    if (!C.flux) return perdu(q, "sans-flux"); if (LINGOTS.has(c)) return perdu(q, "lingots");
    if (RAFFINE_SEUL.has(c) && usine) return perdu(q, "sans-minerai"); if (!M) return perdu(q, "rien");
    if (z.suite.length >= PROFONDEUR) return perdu(q, "profondeur");
    /* part que les importations déclarées peuvent expliquer ; tolérance de 2 car le minerai vaut moins que le métal */
    const couvert = usine ? Math.min(1, C.u ? (SANS_MINERAI.has(c) ? 1 : 2) * m / (C.R[a] * (1 - propre)) : 1) : e ? 1 : x ? Math.min(1, 1.5 * M / x) : 1;
    perdu(q * (1 - couvert), SANS_MINERAI.has(c) && usine ? "sans-minerai" : "incomplet");
    sources(z, l, q * couvert, pen + 1 + (couvert < .5 ? 1 : 0), [...codes, usine ? C.stades ? "usine-minerai" : "usine" : "transit", ...(couvert < .5 ? ["incomplet"] : [])], (s2, p2, pen2, cod2, c2) => voir(c2, s2, p2, pen2, cod2));
  }
  /* Produits raffinés : la part sortie des raffineries du pays (son brut, ses importations de brut) et la part achetée déjà raffinée */
  function raffinerie(s, p, pen, codes) {
    const a = s.suite.at(-1), B = contexte("brut"), C = contexte("raffines"), brut = Math.max(0, (B.E[a] || 0) * B.u + (B.M[a] || 0) - (B.X[a] || 0)), l = (C.imp[a] || []).filter(y => !s.suite.includes(y[0])), M = l.reduce((t, y) => t + y[1], 0), h = brut + M ? brut / (brut + M) : 0;
    if (!brut && !M) return poser(s, p, null, pen, [...codes, "rien"]);
    if (h) voir("brut", { ...s, r: s.suite.length - 1 }, p * h, pen, [...codes, "raffinerie"]);
    if (h < 1) { if (s.suite.length >= PROFONDEUR) poser(s, p * (1 - h), null, pen, [...codes, "profondeur"]); else sources(s, l, p * (1 - h), pen + 1, [...codes, "transit"], (s2, p2, pen2, cod2) => voir("raffines", s2, p2, pen2, cod2)); }
  }
  const depart = { suite: [iso], cles: [], r: -1 };
  if (SANS_OBJET.has(k)) poser(depart, 1, null, 0, ["sans-objet"]); else voir(k, depart, 1, 0, []);
  return reunir(out);
}
/* chaînes de même raffineur et de même mine : une seule ligne, le trajet le plus lourd sert d'exemple */
function reunir(l) {
  const m = new Map();
  for (const c of [...l].sort((a, b) => b.p - a.p)) {
    const cle = [c.r < 0 ? "" : c.suite[c.r], c.mine || INCONNU, c.mine ? "" : c.suite.at(-1), c.hyp ? "h" : ""].join("|"), o = m.get(cle);
    if (!o) m.set(cle, { ...c, trajets: [c], poids: c.conf * c.p }); else { o.p += c.p; o.poids += c.conf * c.p; o.trajets.push(c); o.codes = [...new Set([...o.codes, ...c.codes])]; }
  }
  return [...m.values()].map(({ poids, ...c }) => ({ ...c, conf: c.mine && !c.hyp ? Math.max(1, Math.round(poids / c.p)) : c.conf })).sort((a, b) => b.p - a.p);
}

/* ---------- Réponses des fournisseurs : { k, iso, raffinage: iso ou "", mines: [[iso, %]] } ---------- */
export const reponse = (d, k, iso) => (d.origines || []).find(o => o.k === k && o.iso === iso);
export function chainesDeclarees(o) {
  const t = o.mines.reduce((s, x) => s + x[1], 0), f = t > 100 ? 1 / t : .01, r = o.raffinage || "", c = [o.k, aLaMine(o.k)];
  const suite = m => { const s = [o.iso]; let i = -1; if (r) { if (r !== o.iso) s.push(r); i = s.length - 1; } if (m && m !== s.at(-1)) s.push(m); return { suite: s, cles: s.slice(1).map((_, j) => j < i ? c[0] : c[1]), r: i }; };
  /* seule l'usine est connue : on garde sa réponse et on estime la suite à partir de ce pays */
  if (r && !t) return reunir(remonter(o.k, r).flatMap(c => c.trajets).map(c => { const av = r === o.iso ? [] : [o.iso]; return { ...c, suite: [...av, ...c.suite], cles: [...av.map(() => o.k), ...c.cles], r: av.length, codes: ["declare-usine", ...c.codes] }; }));
  const l = o.mines.filter(x => x[1] > 0).map(([m, v]) => ({ ...suite(m), mine: m, p: v * f, conf: 4, codes: ["declare"] })), reste = 1 - l.reduce((s, x) => s + x.p, 0);
  if (reste > 1e-9) l.push({ ...suite(null), mine: null, p: reste, conf: 0, codes: ["declare-reste"] });
  return reunir(l);
}
/* Hypothèse facultative : la part inconnue est répartie comme l'extraction mondiale, hors du pays où la trace s'arrête */
function supposer(k, l) {
  if (SANS_OBJET.has(k)) return l;
  const E = contexte(aLaMine(k)).E;
  return reunir(l.flatMap(c => c.trajets.flatMap(t => {
    if (t.mine) return [t];
    const x = Object.entries(E).filter(([a]) => !t.suite.includes(a) && a !== "PRK"), T = x.reduce((s, y) => s + y[1], 0); if (!T) return [t];
    return x.map(([a, v]) => ({ ...t, suite: [...t.suite, a], cles: [...t.cles, aLaMine(k)], mine: a, p: t.p * v / T, hyp: true, codes: [...t.codes, "hypothese"] }));
  })));
}
/* Premiers pays qui extraient (matériaux) ou qui exportent (énergies), à citer quand l'origine est inconnue : des pistes, jamais une répartition */
export const pistes = (k, sauf = [], n = 3) => SANS_OBJET.has(k) ? [] : (ressource(k).famille === "energie" ? ressource(aLaMine(k)).export : Object.entries(contexte(k).E)).filter(([a]) => !sauf.includes(a)).sort((a, b) => b[1] - a[1]).slice(0, n);

/* ---------- Tout le dossier ---------- */
const memoC = new Map(), chaines = (k, iso, forme = "") => { const c = [k, iso, forme].join("|"); if (!memoC.has(c)) memoC.set(c, remonter(k, iso, forme)); return memoC.get(c); };
const cent = x => (x - 1) * 25, risqueDuPassage = q => fichePassage(q)?.risque || 1;
export const raffineur = c => c.r < 0 ? null : c.suite[c.r];
/* dernier pays connu de la chaîne : une origine inconnue lui reste attribuée dans la concentration et le score */
export const connu = c => c.mine || c.suite.at(-1);
/* passages maritimes entre la mine et le fournisseur ; ni gazoduc ni réseau électrique */
export function passagesAmont(c) {
  const s = new Set(); c.suite.slice(1).forEach((a, i) => { if (c.cles[i] === "gaz" || c.cles[i] === "elec") return; const t = route(a, c.suite[i]); if (t?.mode === "mer") t.passages.forEach(q => s.add(q)); }); return [...s];
}
const somme = (l, f) => l.reduce((s, x) => s + f(x), 0), cumuler = (l, cle, f) => { const t = {}; for (const x of l) { const c = cle(x); t[c] = (t[c] || 0) + f(x); } return t; };
export const partsTriees = o => Object.entries(o).sort((a, b) => b[1] - a[1]);

/* options : { marche: true } répartit la part inconnue comme l'extraction mondiale */
export function amont(d, { marche = false } = {}) {
  const b = bilan(d), total = b.depense, achats = b.lignes.map(x => {
    const lignes = x.lignes.map(g => {
      const o = reponse(d, x.k, g.iso), brut = o ? chainesDeclarees(o) : chaines(x.k, g.iso, x.forme), l = marche ? supposer(x.k, brut) : brut;
      const ch = l.map(c => ({ ...c, part: g.part * c.p, iso: g.iso })), inconnu = somme(ch.filter(c => !c.mine), c => c.p);
      return { ...g, chaines: ch, inconnu, declare: !!o, sansObjet: SANS_OBJET.has(x.k), conf: o && o.mines.length ? 4 : inconnu > .5 ? 0 : Math.max(1, Math.round(somme(ch.filter(c => c.mine && !c.hyp), c => c.conf * c.p) / (somme(ch.filter(c => c.mine && !c.hyp), c => c.p) || 1))) };
    });
    const C = lignes.flatMap(g => g.chaines), direct = Object.fromEntries(x.lignes.map(g => [g.iso, g.part])), usines = cumuler(C, c => raffineur(c) || connu(c), c => c.part), mines = cumuler(C, connu, c => c.part), croise = {};
    for (const c of C) for (const a of new Set(c.suite)) croise[a] = (croise[a] || 0) + c.part;
    const H = { direct: hhi(Object.values(direct)), usines: hhi(Object.values(usines)), mines: hhi(Object.values(mines)) };
    /* mêmes quatre composantes et mêmes poids que le score officiel ; chaque chaîne compte avec son maillon le plus risqué */
    const k0 = aLaMine(x.k), pireRisque = c => Math.max(...c.suite.map((a, i) => risquePays(a, i ? c.cles[i - 1] : x.k, d.pays).n), c.mine ? risquePays(c.mine, k0, d.pays).n : 1);
    C.forEach(c => { c.passages = passagesAmont(c); c.risque = pireRisque(c); });
    const premier = Object.fromEntries(x.lignes.map(g => [g.iso, g.passage]));
    const c = { concentration: Math.max(x.composantes.concentration, Math.min(100, Math.max(0, (Math.max(H.usines, H.mines) - 1000) / 65))), pays: cent(somme(C, y => y.part * y.risque) / 100), passage: cent(somme(C, y => y.part * Math.max(premier[y.iso], ...y.passages.map(risqueDuPassage))) / 100), marche: x.composantes.marche };
    const score = Math.round(Object.entries(POIDS).reduce((s, [q, w]) => s + w * c[q], 0));
    return { ...x, lignes, chaines: C, direct, usines, mines, croise, H, amont: { composantes: c, score, niveau: niveau(score) }, inconnu: somme(C.filter(y => !y.mine), y => y.part), sansObjet: SANS_OBJET.has(x.k) };
  });
  /* sans aucune dépense saisie, chaque achat compte autant */
  const poids = x => total ? x.depense : 1, T = somme(achats, poids) || 1, w = x => Math.max(.1, x.depense) * x.vital, W = somme(achats, w) || 1;
  const composantes = Object.fromEntries(Object.keys(POIDS).map(q => [q, [somme(achats, x => w(x) * x.composantes[q]) / W, somme(achats, x => w(x) * x.amont.composantes[q]) / W]]));
  const score = achats.length ? Math.round(somme(achats, x => w(x) * x.amont.score) / W) : 0;
  const surete = [0, 0, 0, 0, 0]; let horsCalcul = 0;
  for (const x of achats) for (const c of x.chaines) { const v = 100 * poids(x) / T * c.part / 100; if (x.sansObjet) horsCalcul += v; else surete[c.conf] += v; }
  return { b, achats, total, poids, T, direct: { score: b.score, niveau: b.niveau }, amont: { score, niveau: niveau(score) }, composantes, surete, horsCalcul, pays: paysCaches(achats, poids, T, d.pays), passages: passagesCaches(achats, poids, T) };
}
/* part : % des dépenses du dossier. Un pays compte une fois par chaîne, même s'il y joue plusieurs rôles ; les pays ne s'additionnent pas. */
export const absent = p => p.direct < .05, cache = p => p.reel >= 1 && (absent(p) || p.reel - p.direct >= 1 && p.reel >= 1.25 * p.direct);
/* du plus sensible au moins sensible : écart entre l'amont et le premier rang × risque du pays (1 à 5) */
export const sensible = (a, b) => (b.reel - b.direct) * b.n - (a.reel - a.direct) * a.n;
function paysCaches(achats, poids, T, chez) {
  const m = new Map();
  for (const x of achats) {
    const f = poids(x) / T;
    for (const c of x.chaines) for (const a of new Set(c.suite)) {
      const o = m.get(a) || { iso: a, direct: 0, reel: 0, mine: 0, usine: 0, sur: 0, dont: 0, n: 1, restriction: null, achats: new Map() }, v = f * c.part, r = risquePays(a, a === c.mine ? aLaMine(x.k) : x.k, chez);
      o.reel += v; if (c.iso === a) o.direct += v; if (c.mine === a) o.mine += v; if (raffineur(c) === a) o.usine += v; if (c.iso !== a) { o.sur += c.part * c.conf; o.dont += c.part; }
      if (r.n > o.n) o.n = r.n; if (r.restriction && !o.restriction?.includes(r.restriction)) (o.restriction ||= []).push(r.restriction);
      const y = o.achats.get(x.k) || { k: x.k, nom: x.r.nom, direct: 0, reel: 0, depense: x.depense }; y.reel += c.part; if (c.iso === a) y.direct += c.part; o.achats.set(x.k, y); m.set(a, o);
    }
  }
  return [...m.values()].filter(o => o.iso !== chez).map(o => ({ ...o, conf: o.dont ? Math.round(o.sur / o.dont) : 4, achats: [...o.achats.values()].sort((a, b) => b.reel * b.depense - a.reel * a.depense || b.reel - a.reel) })).sort((a, b) => (b.reel - b.direct) - (a.reel - a.direct) || b.reel - a.reel);
}
/* passages franchis avant le fournisseur ; nouveau : aucun trajet direct du dossier ne l'emprunte */
function passagesCaches(achats, poids, T) {
  const m = new Map(), o = q => { if (!m.has(q)) m.set(q, { nom: q, risque: risqueDuPassage(q), direct: 0, amont: 0, achats: new Set() }); return m.get(q); };
  for (const x of achats) { const f = poids(x) / T; for (const g of x.lignes) g.passages.forEach(q => { o(q.nom).direct += f * g.part; }); for (const c of x.chaines) for (const q of c.passages) { const y = o(q); y.amont += f * c.part; y.achats.add(x.k); } }
  return [...m.values()].filter(x => x.amont >= .2).map(x => ({ ...x, achats: [...x.achats], nouveau: x.direct < .05 })).sort((a, b) => b.nouveau - a.nouveau || b.amont - a.amont);
}

/* ---------- Fausse diversification ----------
   Au moins deux pays fournisseurs, mais un même pays derrière : il pèse au moins 50 % et 15 points de plus que le premier fournisseur. */
export function diversification(A) {
  return A.achats.filter(x => !x.sansObjet).map(x => {
    const un = partsTriees(x.direct)[0], tri = e => { const s = cumuler(x.chaines.filter(c => e === "mine" ? c.mine : c.r >= 0), c => e === "mine" ? c.mine : raffineur(c), c => c.part), l = partsTriees(s)[0]; return l ? { etape: e, iso: l[0], part: l[1] } : null; };
    const o = [tri("mine"), tri("usine")].filter(Boolean).sort((a, b) => b.part - a.part)[0] || null, plusieurs = x.lignes.length > 1;
    const avec = o ? x.lignes.filter(g => g.chaines.some(c => (o.etape === "mine" ? c.mine : raffineur(c)) === o.iso && c.p >= .1)).map(g => g.iso) : [];
    const apres = Math.max(x.H.usines, x.H.mines);
    return { x, un: { iso: un[0], part: un[1] }, origine: o, avec, plusieurs, avant: x.H.direct, apres, fausse: plusieurs && !!o && avec.length > 1 && o.part >= 50 && o.part >= un[1] + 15 };
  }).sort((a, b) => b.fausse - a.fausse || (b.apres - b.avant) - (a.apres - a.avant));
}

/* ---------- Choc en amont ----------
   Un pays perd q % de ses livraisons. Chaque chaîne qui le traverse perd q %, une seule fois. Aucun remplacement, aucun délai de transmission.
   Le stock est calculé par « simuler », comme dans Scénarios : le pays touché y reçoit toute la part qui dépend de lui. */
export function chocAmont(d, A, { pays, perte = 100, duree = 90 }) {
  const s = { pays: [[pays, perte]], duree }, q = perte / 100, reste = "@reste";
  const essai = f => simuler({ ...d, intrants: A.achats.map(x => { const v = f(x); return { ...x, fournisseurs: [[pays, v], [reste, 100 - v]] }; }) }, s);
  const un = essai(x => x.direct[pays] || 0), tout = essai(x => Math.min(100, x.croise[pays] || 0)), de = (r, x) => r.lignes.find(y => y.id === x.id);
  const lignes = A.achats.map(x => {
    const direct = x.direct[pays] || 0, total = Math.min(100, x.croise[pays] || 0), a = de(un, x), z = de(tout, x), ch = x.chaines.filter(c => c.iso !== pays && c.suite.includes(pays));
    return { x, direct: direct * q, ricochet: Math.max(0, total - direct) * q, total: total * q, premier: { tient: a?.tient ?? Infinity, manque: a?.manque || 0 }, amont: { tient: z?.tient ?? Infinity, manque: z?.manque || 0 }, conf: ch.length ? Math.max(0, Math.round(somme(ch, c => c.conf * c.part) / somme(ch, c => c.part))) : 4,
      par: [...new Set(ch.sort((m, n) => n.part - m.part).map(c => c.iso))], possible: !x.sansObjet && contexte(aLaMine(x.k)).E[pays] ? somme(x.chaines.filter(c => !c.mine && !c.suite.includes(pays)), c => c.part) * q : 0 };
  }).sort((m, n) => n.total * n.x.depense - m.total * m.x.depense || n.total - m.total);
  const f = x => A.poids(x) / A.T;
  return { lignes: lignes.filter(l => l.total >= .5), possibles: lignes.filter(l => l.total < .5 && l.possible >= 1), directs: lignes.filter(l => l.direct >= .5).length, ricochets: lignes.filter(l => l.ricochet >= .5 && l.direct < .5).length, perduDirect: somme(lignes, l => f(l.x) * l.direct), perdu: somme(lignes, l => f(l.x) * l.total), rupturesDirect: un.ruptures.length, ruptures: tout.ruptures.length, duree };
}

/* ---------- Questions aux fournisseurs ----------
   Les liens les plus lourds et les moins sûrs d'abord : part des dépenses × doute × importance de l'achat. Un lien déjà répondu n'est plus demandé. */
const DOUTE = [1, .8, .5, .15, 0];
export function questions(A, n = 6) {
  const l = [];
  for (const x of A.achats) if (!x.sansObjet) for (const g of x.lignes) {
    if (g.declare) continue;
    const part = A.poids(x) / A.T * g.part, doute = somme(g.chaines, c => c.p * DOUTE[c.conf]), v = part * doute * (1 + x.vital / 3); if (v < .1 || doute < .2) continue;
    const mines = partsTriees(cumuler(g.chaines.filter(c => c.mine && c.mine !== g.iso && !c.hyp), c => c.mine, c => c.p)).filter(m => m[1] >= .1).slice(0, 3), usine = partsTriees(cumuler(g.chaines.filter(c => c.r >= 0), raffineur, c => c.p)).find(u => u[0] !== g.iso && u[1] >= .2)?.[0] || null;
    l.push({ cle: x.k + g.iso, x, g, v, part, genre: g.inconnu > .5 ? "inconnu" : mines.length ? "confirmer" : "preciser", mines: mines.map(m => m[0]), usine, pistes: pistes(x.k, [g.iso, ...mines.map(m => m[0])]).map(m => m[0]) });
  }
  return l.sort((a, b) => b.v - a.v).slice(0, n);
}
