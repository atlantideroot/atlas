/* Carte de l'accueil : le monde à plat, et des grains qui suivent les vraies routes maritimes (lib/routes.js).
   Un grain vaut toujours le même montant d'échanges déclarés. Fermer un passage déroute ou arrête les grains concernés.
   Canvas 2D seul, sans bibliothèque : le fond n'est redessiné que lorsque la vue ou les routes changent. */
/* global COTES_MONDE */
import { calme, couleur, fluxSet, geoDe } from "../lib/donnees.js";
import { detour, route } from "../lib/routes.js";

const MER = "#d9e8f4", TERRE = "#fff", COTE = "#b4c9da", VOIE = "#7ba3c4", NEUVE = "#5b4bb0", STOP = "#b93a32";
export const UNITE = 1;   // milliard de dollars par an et par grain
/* projection stéréographique de Gall : x = longitude, y en degrés équivalents */
const Y = lat => -138.33 * Math.tan(lat * Math.PI / 360);
/* Points de passage entre deux bassins, pour contourner les côtes : [départ, arrivée, …points], chacun [lat, lon] */
const VIA = [
  [[27, 51], [22, 61], [26.3, 54.6], [26.5, 56.5], [25, 57.6]], [[22, 61], [12.5, 47], [20.3, 60.2], [17, 57], [14.3, 52.5]], [[22, 61], [-7, 42], [12, 54.5], [3, 49.5]],
  [[12.5, 47], [20, 38.5], [11.9, 44.6], [12.6, 43.3], [15, 41.6]], [[12.5, 47], [-7, 42], [12.6, 51.5], [10, 52.2], [3, 49.5]], [[20, 38.5], [34, 29], [27, 34.6], [29.5, 32.6], [31.4, 32.3], [32.6, 31]],
  [[34, 29], [35.5, 18], [33.9, 24]], [[35.5, 18], [39, 5], [36.2, 14.4], [37.4, 11.4], [38, 8.6]], [[34, 29], [43, 34], [35.6, 27.4], [38.4, 25.6], [40.1, 26.2], [40.7, 28], [41.3, 29.2]],
  [[39, 5], [46, -8], [37.4, 0], [36, -3.5], [35.95, -5.7], [36.4, -8.6], [39, -10.3], [43.4, -10.4]], [[46, -8], [54, 4], [48.9, -5.8], [49.8, -2.6], [50.9, 1.3], [52.3, 2.9]], [[54, 4], [57, 19], [57.5, 7.6], [57.9, 10.4], [56, 11.4], [54.6, 11.2], [54.9, 13.6], [55.5, 16.6]],
  [[54, 4], [71, 35], [61, 2.6], [67, 8], [71.8, 21]], [[46, -8], [71, 35], [52, -13], [60, -7], [67, 6], [71.8, 21]], [[46, -8], [38, -70], [45.5, -30], [42, -52]], [[46, -8], [48, -64], [49.5, -30], [46.2, -53.5], [47.4, -60]],
  [[48, -64], [38, -70], [47, -60.2], [44, -60.5], [40.5, -66]], [[46, -8], [15, -73], [38, -27], [21, -61], [18.4, -67.7]], [[38, -70], [26, -91], [33, -75.6], [28, -79.6], [24.6, -80.6], [24.3, -83.6]], [[38, -70], [15, -73], [28, -72], [20.2, -73.9], [18, -75]],
  [[26, -91], [15, -73], [23.6, -87], [21.6, -85.5], [18, -82]], [[26, -91], [46, -8], [24.3, -83.6], [24.6, -80.6], [28, -79.4], [34, -70], [42, -40]], [[15, -73], [-14, -36], [12.8, -61], [8.5, -54.5], [2.5, -45], [-4.2, -34], [-9, -33.8]], [[15, -73], [6, -82], [11.2, -78.4], [9.35, -79.9], [8.8, -79.5], [7.2, -79.8]],
  [[38, -70], [-14, -36], [25, -57], [4, -38], [-5.5, -33.4]], [[46, -8], [-14, -36], [38, -14], [15, -27.5], [-5, -33]], [[46, -8], [3, 2], [38, -12.5], [20, -19.6], [9, -17], [3.6, -9]], [[-14, -36], [-37, -54], [-23.5, -39.5], [-30, -47.5]],
  [[-37, -54], [-22, -73], [-47, -63], [-52.5, -68.2], [-53.7, -71], [-52.6, -75.4], [-42, -76.5]], [[3, 2], [-30, 14], [-5, 6.5], [-18, 9.5]], [[-30, 14], [-31, 33], [-34.8, 17.4], [-35.8, 20.5], [-34.4, 28]], [[-31, 33], [-7, 42], [-25, 37.6], [-17, 41], [-11, 42]],
  [[-31, 33], [8, 83], [-28, 48], [-6, 72]], [[-31, 33], [2, 92], [-28.5, 47.5], [-12, 73]], [[-7, 42], [8, 83], [1, 60], [5.4, 79.4]], [[14, 71], [8, 83], [7.4, 76], [5.3, 80.4]], [[8, 83], [2, 92], [5.4, 86]],
  [[2, 92], [11, 111], [6.2, 94.6], [5.4, 98], [2.9, 101], [1.2, 103.8], [2.4, 105.4], [6.5, 108.6]], [[2, 92], [-5, 110], [-4.5, 99.6], [-6.7, 104], [-5.9, 105.8], [-5.2, 107.6]], [[-5, 110], [11, 111], [-2, 107.9], [3, 107.6]], [[-5, 110], [2, 121], [-4.6, 116.4], [0, 119], [1.8, 119.7]],
  [[-22, 112], [2, 121], [-12.5, 115.4], [-8.6, 115.8], [-4.4, 117.4], [0, 119]], [[-22, 112], [-5, 110], [-10.5, 105.6], [-6.7, 104.2], [-5.9, 105.8], [-5.2, 107.6]], [[-22, 112], [-10, 131], [-17, 117.6], [-11.6, 126]], [[-10, 131], [2, 121], [-7.6, 130.6], [-5, 127.2], [-2.2, 126.2], [1.3, 126], [2.6, 124]],
  [[-10, 131], [-28, 156], [-10.5, 141.4], [-10.1, 143.2], [-14.5, 146.6], [-20, 151.5]], [[11, 111], [30, 124], [17, 114.6], [22.3, 117.6], [24.5, 119.5], [27, 122]], [[11, 111], [36, 146], [17, 117.4], [20.4, 121.2], [27, 131]], [[11, 111], [2, 121], [7.6, 116.6], [5.4, 119.3], [4, 120.6]],
  [[2, 121], [30, 124], [3.6, 124.8], [8, 127.6], [17, 126]], [[2, 121], [36, 146], [3.6, 124.8], [8, 127.8], [24, 137]], [[30, 124], [36, 146], [30.2, 130.4], [32, 135.4], [34, 140.6]], [[30, 124], [40, 134], [32.4, 127], [34.4, 129.2], [36.5, 131]], [[40, 134], [36, 146], [41.3, 139.4], [41.5, 140.6], [41, 142.6], [38, 143.6]],
  [[44, -175], [35, -124], [44, -148]], [[35, -124], [6, -82], [30, -118.4], [21.5, -111], [14.6, -99], [8.5, -88]], [[6, -82], [-22, -73], [-2, -82.6], [-13, -79.4]], [[-28, 156], [36, 146], [-11.6, 160.4], [10, 156]], [[-28, 156], [2, 121], [-12.6, 154.4], [-4.4, 153.6], [0, 147], [2.4, 132], [3, 126.4]], [[-22, 112], [-28, 156], [-35.6, 114], [-40, 134], [-39.4, 146.4], [-37.4, 150.8]]
];
const cleL = (a, b) => a + ">" + b, DETOURS = {};
for (const [a, b, ...v] of VIA) { DETOURS[cleL(a, b)] = v; DETOURS[cleL(b, a)] = [...v].reverse(); }

const PAS = .8, chemins = new Map();
/* courbe douce (Catmull-Rom centripète) passant par tous les points, puis points espacés régulièrement */
function lisser(P) {
  const fin = [P[0]], n = P.length, d = (a, b) => Math.max(1e-4, Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1]))), mel = (a, b, t, u, v) => { const k = (t - u) / (v - u); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  for (let i = 0; i < n - 1; i++) {
    const p1 = P[i], p2 = P[i + 1], p0 = P[i - 1] || [2 * p1[0] - p2[0], 2 * p1[1] - p2[1]], p3 = P[i + 2] || [2 * p2[0] - p1[0], 2 * p2[1] - p1[1]], t1 = d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3), m = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / .5));
    for (let j = 1; j <= m; j++) { const t = t1 + (t2 - t1) * j / m, a = mel(p0, p1, t, 0, t1), b = mel(p1, p2, t, t1, t2), c = mel(p2, p3, t, t2, t3); fin.push(mel(mel(a, b, t, 0, t2), mel(b, c, t, t1, t3), t, t1, t2)); }
  }
  const r = [fin[0]]; let reste = PAS;
  for (let i = 1; i < fin.length; i++) { let [x0, y0] = fin[i - 1]; const [x1, y1] = fin[i]; let L = Math.hypot(x1 - x0, y1 - y0); while (L >= reste) { const k = reste / L; x0 += (x1 - x0) * k; y0 += (y1 - y0) * k; r.push([x0, y0]); L -= reste; reste = PAS; } reste -= L; }
  return r.length > 1 ? r : [P[0], P.at(-1)];
}
/* étapes [[lat, lon]…] → { x, y, n, trace, large } en unités de carte ; portes : passages traversés, où le flot se resserre */
function chemin(etapes, portes = []) {
  const cle = etapes.join("|"); if (chemins.has(cle)) return chemins.get(cle);
  /* en route, on longe le sud de Ceylan et l'ouest de Java au lieu de passer par le centre du bassin */
  const milieu = i => String(etapes[i]) === "8,83" ? [5.4, 82.6] : String(etapes[i]) === "2,92" && [i - 1, i + 1].some(j => String(etapes[j]) === "11,111") ? [5.4, 91] : String(etapes[i]) === "-5,110" && String(etapes[i - 1]) === "2,92" !== (String(etapes[i + 1]) === "2,92") ? [-4.2, 107.9] : etapes[i];
  const suite = [etapes[0]]; for (let i = 1; i < etapes.length; i++) suite.push(...(DETOURS[cleL(etapes[i - 1], etapes[i])] || []), i < etapes.length - 1 ? milieu(i) : etapes[i]);
  let av = null; const p = lisser(suite.map(([la, lo]) => { let x = lo; if (av !== null) { while (x - av > 180) x -= 360; while (x - av < -180) x += 360; } av = x; return [x, Y(la)]; }));
  const n = p.length, x = Float32Array.from(p, q => q[0]), y = Float32Array.from(p, q => q[1]), large = new Float32Array(n).fill(1), trace = new Path2D();
  p.forEach((q, i) => i ? trace.lineTo(q[0], q[1]) : trace.moveTo(q[0], q[1]));
  const c = { x, y, n, trace, large, porte: {}, min: Math.min(...x), max: Math.max(...x) };
  for (const [nom, la, lo] of portes) { const i = proche(c, lo, Y(la))[0]; c.porte[nom] = i; for (let j = 0; j < n; j++) large[j] = Math.min(large[j], .14 + Math.abs(j - i) * PAS / 6); }
  chemins.set(cle, c); return c;
}
const tour = d => d - 360 * Math.round(d / 360);
function proche(c, x, y) { let m = 1e9, k = 0; for (let i = 0; i < c.n; i++) { const a = tour(c.x[i] - x), b = c.y[i] - y, q = a * a + b * b; if (q < m) { m = q; k = i; } } return [k, Math.sqrt(m)]; }
const hasard = g => () => { g |= 0; g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const doux = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);

function terres() {
  const plein = new Path2D(), bord = new Path2D(); if (typeof COTES_MONDE === "undefined") return { plein, bord };
  for (const l of COTES_MONDE.split("|")) {
    const v = l.split(" "); let X = 0, Z = 0, leve = true;
    for (let i = 0; i < v.length; i += 2) { const ax = X; X += +v[i]; Z += +v[i + 1]; const x = X / 20, y = Y(Z / 20), couture = i && Math.abs(X) % 7200 === 3600 && X === ax; if (i) plein.lineTo(x, y); else plein.moveTo(x, y); if (leve || couture) bord.moveTo(x, y); else bord.lineTo(x, y); leve = false; }
    plein.closePath();
  }
  return { plein, bord };
}

/* portes : [[nom, lat, lon]…] ; surVue(projeter) est appelé à chaque changement de vue */
export function creerMer(toile, { portes, surVue }) {
  const g = toile.getContext("2d"), fond = document.createElement("canvas"), f = fond.getContext("2d", { alpha: false }), sol = terres(), rnd = hasard(7);
  let W = 1, H = 1, px = 1, vue = null, depart = null, but = null, t0 = 0, sale = true, marche = true, visible = true, image = 0, avant = 0, tm = -1e9;
  let flux = [], grains = [], groupes = [], fermes = [], coupes = [], voies = [], anciennes = [], chaine = [], vise = null, voile = 0, voileBut = 0;
  const pts = noms => noms.map(n => portes.find(p => p[0] === n)).filter(Boolean);
  const grain = (o, i, n) => { const u = rnd(), v = rnd(); return { ...o, s: o.c.n * (i + rnd()) / n, e: Math.sqrt(-2 * Math.log(u + 1e-9)) * Math.cos(6.283 * v) * .8, q: rnd(), r: rnd() * .9, d: null, ds: 0, stop: null }; };

  function charger(jeu) {
    flux = []; grains = grains.filter(x => x.f.ch);
    for (const [a, b, p] of fluxSet(jeu)?.flux || []) {
      const r = route(a, b); if (r?.mode !== "mer") continue;
      const l = Object.entries(p).filter(([k, v]) => k !== "elec" && k !== "gaz" && v > 0), v = l.reduce((s, x) => s + x[1], 0); if (!v) continue;
      const o = { a, b, v, base: chemin(r.etapes, pts(r.passages)), c: null, stop: null }; o.c = o.base; flux.push(o);
      for (const [k, w] of l) { const n = Math.floor(w / UNITE + rnd()); for (let i = 0; i < n; i++) grains.push(Object.assign(grain(o, i, n), { f: o, k: couleur(k) })); }
    }
    appliquer(false);
  }
  /* chaque flux reçoit sa route selon les passages fermés ; les grains glissent de l'ancienne à la nouvelle */
  function appliquer(anime) {
    for (const o of [...flux, ...chaine]) {
      o.avant = o.c; o.stop = null; o.devie = false;
      const t = fermes.length && o.c && o.a ? detour(o.a, o.b, fermes) : null;
      if (coupes.includes(o.a)) o.stop = 2; else if (t?.coupe) o.stop = Math.max(1, Math.min(...fermes.map(p => o.base?.porte[p]).filter(x => x !== undefined)));
      o.c = t && !t.coupe ? chemin(t.route.etapes, pts(t.route.passages)) : o.base; o.devie = o.c !== o.base;
    }
    for (const x of grains) {
      const o = x.f, P = x.c; if (o.stop !== null) { x.stop = Math.max(0, o.stop - 1 - x.q * x.q * Math.min(16, o.stop)); if (!anime || calme) x.s = Math.min(x.s, x.stop); } else x.stop = null;
      if (P !== o.c) {
        const i = Math.min(P.n - 1, x.s | 0), [j, loin] = proche(o.c, P.x[i], P.y[i]);
        if (loin > 1.5) { x.d = P; x.ds = x.s; } else x.d = null;
        x.s = loin < 7 ? j : o.c.n * Math.min(.98, x.s / P.n); x.c = o.c;
      }
    }
    anciennes = anime && !calme ? voies : []; voies = tracer(); tm = anime && !calme ? performance.now() : -1e9;
    const m = new Map(); for (const x of grains) { const k = (x.f.ch || "") + x.k; if (!m.has(k)) m.set(k, { k: x.k, ch: x.f.ch, l: [] }); m.get(k).l.push(x); } groupes = [...m.values()];
    sale = true; relancer();
  }
  /* une voie par tracé : l'opacité croît avec la valeur totale qui y passe */
  function tracer() {
    const m = new Map(); for (const o of flux) { const k = o.stop !== null ? 2 : o.devie ? 1 : 0, l = m.get(o.c) || [0, 0, 0]; l[k] += o.v; m.set(o.c, l); }
    return [...m].flatMap(([c, l]) => l.map((v, k) => ({ c, v, k })).filter(x => x.v));
  }
  function poserChaine(l) {   // l : [{ k, iso, dest, depense, couleur }]
    chaine = []; grains = grains.filter(x => !x.f.ch);
    for (const x of l) {
      const r = route(x.iso, x.dest), g0 = geoDe(x.iso), g1 = geoDe(x.dest); if (!r || !g0 || !g1) continue;
      const o = { ch: x.k, a: x.iso, b: x.dest, v: 0, k: x.couleur, ici: [g0[2], Y(g0[1])], la: [g1[2], Y(g1[1])], base: r.mode === "mer" ? chemin(r.etapes, pts(r.passages)) : null, c: null, stop: null }; o.c = o.base; chaine.push(o);
      if (o.base) { const n = Math.max(6, Math.round(x.depense * 2.2)); for (let i = 0; i < n; i++) grains.push(Object.assign(grain(o, i, n), { f: o, k: x.couleur })); }
    }
    appliquer(false);
  }

  function position(x, s, P) { const i = Math.max(0, Math.min(P.n - 1.001, s)), a = i | 0, k = i - a, b = Math.min(P.n - 1, a + 1), c = Math.max(0, a - 1), dx = P.x[b] - P.x[c], dy = P.y[b] - P.y[c], L = Math.hypot(dx, dy) || 1, e = x.e * (x.f.ch ? .35 : 1) * (P.large[a] + (P.large[b] - P.large[a]) * k); return [P.x[a] + (P.x[b] - P.x[a]) * k - dy / L * e, P.y[a] + (P.y[b] - P.y[a]) * k + dx / L * e, dx / L, dy / L]; }
  function voies_(l, a) {
    const z = vue.z, x0 = vue.x - W / 2 / z, x1 = vue.x + W / 2 / z;
    for (const k of [2, 0, 1]) for (const v of l) {
      if (v.k !== k) continue;
      f.strokeStyle = [VOIE, NEUVE, STOP][k]; f.globalAlpha = a * (1 - .8 * voile) * (k === 2 ? .3 * (1 - .3 ** (v.v / 12)) : 1 - (k ? .2 : .42) ** (v.v / (k ? 60 : 110))); f.lineWidth = (k === 1 ? 2.2 : k === 2 ? 1.4 : 3) / z;
      for (const d of [-360, 0, 360]) if (v.c.max + d > x0 && v.c.min + d < x1) { f.translate(d, 0); f.stroke(v.c.trace); f.translate(-d, 0); }
    }
    f.globalAlpha = 1;
  }
  function peindreFond(t) {
    const z = vue.z, mel = doux((t - tm) / 1100); f.setTransform(1, 0, 0, 1, 0, 0); f.fillStyle = MER; f.fillRect(0, 0, fond.width, fond.height);
    f.setTransform(z * px, 0, 0, z * px, (W / 2 - vue.x * z) * px, (H / 2 - vue.y * z) * px); f.lineJoin = f.lineCap = "round";
    const x0 = vue.x - W / 2 / z, x1 = vue.x + W / 2 / z;
    for (const d of [-360, 0, 360]) if (230 + d > x0 && d - 230 < x1) { f.translate(d, 0); f.fillStyle = TERRE; f.fill(sol.plein); f.strokeStyle = COTE; f.lineWidth = .9 / z; f.stroke(sol.bord); f.translate(-d, 0); }
    if (mel < 1) voies_(anciennes, 1 - mel); voies_(voies, mel);
    if (voile > .01) for (const o of chaine) {
      const fort = !vise || vise === o.ch; f.globalAlpha = voile * (fort ? .42 : .1); f.strokeStyle = o.k; f.lineWidth = 1.6 / z;
      for (const d of [-360, 0, 360]) {
        f.translate(d, 0);
        if (o.c) { f.stroke(o.c.trace); const n = o.c.n - 1, u = 360 * Math.round((o.c.x[0] - o.ici[0]) / 360), w = 360 * Math.round((o.c.x[n] - o.la[0]) / 360); f.setLineDash([3 / z, 4 / z]); f.beginPath(); f.moveTo(o.ici[0] + u, o.ici[1]); f.lineTo(o.c.x[0], o.c.y[0]); f.moveTo(o.c.x[n], o.c.y[n]); f.lineTo(o.la[0] + w, o.la[1]); f.stroke(); }
        else { f.setLineDash([3 / z, 4 / z]); f.beginPath(); f.moveTo(...o.ici); f.lineTo(...o.la); f.stroke(); }
        f.setLineDash([]); f.fillStyle = o.k; f.beginPath(); f.arc(o.ici[0], o.ici[1], 4.5 / z, 0, 7); f.fill(); f.translate(-d, 0);
      }
    }
    f.globalAlpha = 1; sale = mel < 1;
  }
  function peindre(t) {
    if (sale) peindreFond(t);
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(fond, 0, 0); g.setTransform(px, 0, 0, px, 0, 0); g.lineCap = "round";
    const z = vue.z, cx = vue.x, oy = H / 2 - vue.y * z, bloques = [];
    for (const q of groupes) {
      const a = q.ch ? voile * (!vise || vise === q.ch ? 1 : .15) : 1 - .85 * voile; if (a < .02) continue;
      const long = q.ch ? 5 : 3.4 + z * .22; g.globalAlpha = a; g.strokeStyle = q.k; g.lineWidth = q.ch ? 3.4 : Math.min(2.3, 1.2 + z * .09); g.beginPath();
      for (const x of q.l) {
        let [X, Z, ux, uy] = position(x, x.s, x.c);
        if (x.d) { const m = doux((t - tm - x.r * 700) / 1500); if (m >= 1) x.d = null; else { const [A, B, va, vb] = position(x, x.ds, x.d); X = A + tour(X - A) * m; Z = B + (Z - B) * m; ux = va + (ux - va) * m; uy = vb + (uy - vb) * m; } }
        const sx = W / 2 + tour(X - cx) * z, sy = oy + Z * z; if (sx < -9 || sx > W + 9 || sy < -9 || sy > H + 9) continue;
        if (x.stop !== null && x.s >= x.stop && x.s <= x.f.stop) { bloques.push(sx, sy, a); continue; }
        g.moveTo(sx - ux * long, sy - uy * long); g.lineTo(sx, sy);
      }
      g.stroke();
    }
    g.fillStyle = STOP; for (let i = 0; i < bloques.length; i += 3) { g.globalAlpha = bloques[i + 2]; g.beginPath(); g.arc(bloques[i], bloques[i + 1], 2, 0, 7); g.fill(); }
    g.globalAlpha = 1;
  }
  function avancer(dt) {
    const v = 5.4 * dt / PAS; for (const x of grains) { if (x.d) { x.ds = Math.min(x.d.n - 1, x.ds + v); } if (x.stop !== null) { if (x.s < x.stop) x.s = Math.min(x.stop, x.s + v); else if (x.s > x.f.stop) { x.s += v; if (x.s >= x.c.n - 1) x.s = 0; } continue; } x.s += v; if (x.s >= x.c.n - 1) x.s = 0; }
  }
  function bouger(t) {
    let b = false; if (depart) { const k = calme ? 1 : Math.min(1, (t - t0) / 1700), m = k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2; vue = { x: depart.x + tour(but.x - depart.x) * m, y: depart.y + (but.y - depart.y) * m, z: depart.z * (but.z / depart.z) ** m }; if (k >= 1) depart = null; b = true; }
    if (Math.abs(voileBut - voile) > .004) { voile = calme ? voileBut : voile + (voileBut - voile) * .09; b = true; } else voile = voileBut;
    if (b) { sale = true; surVue(projeter); }
  }
  const projeter = (la, lo) => [W / 2 + tour(lo - vue.x) * vue.z, H / 2 + (Y(la) - vue.y) * vue.z];
  function boucle(t) {
    image = 0; if (!vue || !visible) return; const dt = Math.min(.05, (t - (avant || t)) / 1000); avant = t; bouger(t); if (marche && !calme) avancer(dt); peindre(t);
    if (marche && !calme || depart || sale || voile !== voileBut) relancer();
  }
  function relancer() { if (!image && visible) image = requestAnimationFrame(boucle); }
  /* c : { lat, lon, l, h } étendue voulue en degrés ; libre : [x0, y0, x1, y1] partie de l'écran sans texte */
  function viser(c, libre, saut) {
    const fw = libre[2] - libre[0], fh = libre[3] - libre[1], z = Math.max(W / 359, Math.min(fw / c.l, fh / c.h)), n = { x: c.lon - ((libre[0] + libre[2]) / 2 - W / 2) / z, y: Y(c.lat) - ((libre[1] + libre[3]) / 2 - H / 2) / z, z };
    but = n; if (saut || !vue || calme) { vue = n; depart = null; sale = true; surVue(projeter); } else { depart = { ...vue }; t0 = performance.now(); } relancer();
  }
  function mesurer() { const r = toile.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); px = Math.min(2, devicePixelRatio || 1); toile.width = fond.width = Math.round(W * px); toile.height = fond.height = Math.round(H * px); sale = true; if (vue) peindre(performance.now()); return [W, H]; }
  const o = new IntersectionObserver(([e]) => { visible = e.isIntersecting; avant = 0; if (visible) relancer(); }); o.observe(toile);
  return {
    mesurer, viser, charger, chaine: poserChaine,
    fermer(p, c = [], anime = true) { fermes = p; coupes = c; appliquer(anime); },
    montrer(v, k = null) { voileBut = v ? 1 : 0; if (vise !== k) { vise = k; sale = true; } relancer(); },
    marche(v) { marche = v; avant = 0; relancer(); },
    detruire() { o.disconnect(); cancelAnimationFrame(image); image = -1; }
  };
}
