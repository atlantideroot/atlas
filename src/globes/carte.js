/* Habillage des deux globes à la manière des globes de la Renaissance : mer gravée (eaux ourlées le long des côtes,
   lignes de vent, roses, équateur gradué) et noms en caractères anciens (IM Fell) couchés sur la sphère. */
export const ENCRE = "#43230f", TERRE = "#fdf0cd", MER = "#74cfd8", ENCRE_MER = "#0d4a68";
export const POLICE_PAYS = "'IM Fell English SC', Georgia, serif", POLICE_MER = "italic 100px 'IM Fell English', Georgia, serif";
const RAD = Math.PI / 180;

/* nom, latitude, longitude, taille en degrés, interlettrage */
export const MERS = [
  ["Océan Atlantique", 35, -43, 4.6, .16], ["Océan Atlantique Sud", -22, -15, 3.7, .12], ["Océan Pacifique", 27, -162, 5.4, .2], ["Océan Pacifique Sud", -27, -118, 4.8, .16],
  ["Océan Indien", -20, 78, 5.2, .18], ["Océan Austral", -60, 60, 3.8, .3], ["Océan Austral", -60, -120, 3.8, .3], ["Océan Arctique", 80, -165, 3.4, .16],
  ["Mer Méditerranée", 34.5, 21.6, 1.25, .04], ["Mer Noire", 43.2, 34.5, 1.3, .02], ["Mer Caspienne", 41.6, 51, .72, 0], ["Mer Rouge", 20.4, 38.4, .7, 0], ["Golfe Persique", 26.9, 51.5, .68, 0],
  ["Mer d’Arabie", 14.5, 63.5, 2.2, .1], ["Golfe du Bengale", 13.5, 88.3, 1.75, .02], ["Mer de Chine", 14.5, 114, 1.65, .02], ["méridionale", 12.4, 114, 1.5, .02], ["Mer de Chine", 29.8, 125.5, 1.05, 0], ["orientale", 28.4, 125.5, 1, 0],
  ["Mer Jaune", 35.6, 123.2, .95, 0], ["Mer du Japon", 40, 134.6, 1.3, .02], ["Mer d’Okhotsk", 54, 149, 1.8, .06], ["Mer de Béring", 58.3, -179, 1.8, .06], ["Mer des Philippines", 18.5, 134, 1.7, .04],
  ["Mer de Norvège", 67.6, 1.5, 1.6, .04], ["Mer du Groenland", 76, -5, 1.4, .04], ["Mer du Nord", 56.6, 3.1, 1.15, 0], ["Mer Baltique", 57.4, 19.8, .66, 0], ["Mer de Barents", 74, 38, 1.7, .08], ["Mer de Kara", 75.6, 72, 1.3, .04], ["Mer de Laptev", 76, 126, 1.5, .06],
  ["Mer des Caraïbes", 14.8, -74.5, 1.75, .06], ["Golfe du Mexique", 25.2, -90.2, 1.5, .02], ["Mer du Labrador", 58, -52.5, 1.7, .06], ["Baie d’Hudson", 59.8, -85.5, 1.6, .02], ["Baie de Baffin", 73.3, -66.5, 1.2, 0], ["Golfe d’Alaska", 56.6, -146, 1.8, .06],
  ["Golfe de Guinée", 1.6, 1.5, 1.6, .04], ["Canal du Mozambique", -19, 41.3, .66, 0], ["Golfe de Gascogne", 45.4, -5.2, .75, 0], ["Mer de Tasman", -38, 160, 2.2, .1], ["Mer de Corail", -16.5, 155, 1.8, .06], ["Mer de Java", -5.1, 111.6, .95, .02],
  ["Mer de Weddell", -72, -42, 1.7, .06], ["Mer de Ross", -74, -172, 1.6, .06]
].map(([nom, lat, lng, t, l]) => ({ nom, lat, lng, t, l, mer: true }));

export const polices = () => Promise.race([Promise.all(["100px 'IM Fell English SC'", POLICE_MER].map(f => document.fonts.load(f, "Océan É’ï"))), new Promise(r => setTimeout(r, 2500))]).catch(() => {});

/* position et place disponible d'un pays : centre de son plus grand morceau */
export function etiquette(geom, nom) {
  let G = null;
  for (const p of geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates) {
    let s = 0, sx = 0, sy = 0, d = 0; const a = p[0], r = a.map(([x, y], i) => { if (i) { const e = x - a[i - 1][0]; if (e > 180) d -= 360; else if (e < -180) d += 360; } return [x + d, y]; });
    for (let i = 1; i < r.length; i++) { const k = r[i - 1][0] * r[i][1] - r[i][0] * r[i - 1][1]; s += k; sx += (r[i - 1][0] + r[i][0]) * k; sy += (r[i - 1][1] + r[i][1]) * k; }
    if (!s || G && Math.abs(s) <= G.s) continue;
    const lat = sy / (3 * s); let o = 180, e = -180, b = 90, h = -90; for (const [x, y] of r) { if (Math.abs(y - lat) < 4) { o = Math.min(o, x); e = Math.max(e, x); } b = Math.min(b, y); h = Math.max(h, y); }
    G = { s: Math.abs(s), lat, lng: sx / (3 * s), w: (e - o) * Math.cos(lat * RAD), h: h - b };
  }
  if (!G) return null;
  const [lat, lng] = { USA: 0, "États-Unis": [39.5, -98.5], Canada: [57.5, -106], Russie: [62, 96], Norvège: [61.4, 9], Chili: [-27, -70], "Viêt Nam": [15.4, 107.9], Indonésie: [-1, 114] }[nom] || [G.lat, G.lng];
  return { nom, lat, lng, l: .05, aire: G.s * Math.cos(lat * RAD), t: Math.min(4, G.w * .86 / largeur(nom, .05, false), G.h * .4) };
}

/* avances de chaque lettre, en cadratins, mesurées une fois */
const encre = document.createElement("canvas").getContext("2d"), AV = new Map();
function avances(nom, l, mer) {
  const c = nom + l + mer; if (AV.has(c)) return AV.get(c);
  encre.font = mer ? POLICE_MER : "100px " + POLICE_PAYS; let x = 0; const o = [...nom].map(ch => { const w = encre.measureText(ch).width / 100 + l, u = x + w / 2; x += w; return [ch, u]; });
  const r = { L: x, o: o.map(([ch, u]) => [ch, u - x / 2]).filter(([ch]) => ch !== " ") }; AV.set(c, r); return r;
}
const largeur = (nom, l, mer) => avances(nom, l, mer).L;

/* choisit les noms lisibles à une échelle donnée (pixels par degré), sans chevauchement ; les plus grands d'abord */
export function placer(noms, k, min, max) {
  const pris = [], boite = (n, t) => { const c = Math.max(.12, Math.cos(n.lat * RAD)), w = largeur(n.nom, n.l, !!n.mer) * t / 2 / c; return [n.lng - w, n.lng + w, n.lat - t * .5, n.lat + t * .5]; };
  const libre = b => pris.every(p => { const d = (((b[0] + b[1] - p[0] - p[1]) / 2 + 540) % 360 + 360) % 360 - 180; return Math.abs(d) > (b[1] - b[0] + p[1] - p[0]) / 2 || b[2] > p[3] || b[3] < p[2]; });
  const o = [];
  for (const n of noms) {
    let t = n.t; if (t * k > max) t = max / k;
    if (t * k < min) { if (t * k < min * (n.mer ? .8 : .42)) continue; t = min / k; }   // un peu trop petit : on l'écrit à la taille minimale, quitte à déborder
    const b = boite(n, t); if (!libre(b)) continue; pris.push(b); o.push({ ...n, t });
  }
  return o;
}
/* pose les lettres une à une le long du parallèle ; repere(lat, lng, t) place la feuille et dit si la lettre est visible */
export function ecrire(g, n, repere, halo) {
  g.font = n.mer ? POLICE_MER : "100px " + POLICE_PAYS; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  const c = Math.max(.12, Math.cos(n.lat * RAD)), o = avances(n.nom, n.l, !!n.mer).o, tous = (f, coul) => { g[f + "Style"] = coul; for (const [ch, u] of o) if (repere(n.lat, n.lng + u * n.t / c, n.t / 100)) g[f + "Text"](ch, 0, 0); };
  if (halo) { g.lineWidth = 16; tous("stroke", halo); }
  tous("fill", n.mer ? ENCRE_MER : ENCRE);
}
/* écriture dans une carte plate (équirectangulaire) destinée à être plaquée sur la sphère */
export function ecrireCarte(g, noms, TW, halo) {
  const k = TW / 360;
  for (const n of noms) for (const d of [0, 360, -360]) if (Math.abs(n.lng + d) < 215) ecrire(g, n, (lat, lng, t) => { g.setTransform(t * k / Math.max(.12, Math.cos(lat * RAD)), 0, 0, t * k, (lng + d + 180) * k, (90 - lat) * k); return true; }, halo);
  g.setTransform(1, 0, 0, 1, 0, 0);
}

function rose(g, r) {
  g.lineJoin = "miter"; g.strokeStyle = ENCRE; g.lineWidth = r * .02;
  const rond = (q, f) => { g.beginPath(); g.arc(0, 0, q, 0, 7); if (f) { g.fillStyle = f; g.fill(); } g.stroke(); };
  rond(r * .8, "#fff3cf"); rond(r * .72, "#ffd45c"); rond(r * .42, "#fff3cf");
  const pointe = (a, l, w, c1, c2) => { g.save(); g.rotate(a); for (const [s, c] of [[1, c1], [-1, c2]]) { g.beginPath(); g.moveTo(0, -l); g.lineTo(s * w, -w); g.lineTo(0, 0); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); } g.restore(); };
  for (let i = 0; i < 8; i++) pointe((i + .5) * Math.PI / 4, r * .66, r * .09, "#1f8a83", "#fff8e2");
  for (let i = 0; i < 4; i++) pointe((i + .5) * Math.PI / 2, r * .82, r * .13, "#2b50c8", "#fff8e2");
  for (let i = 0; i < 4; i++) pointe(i * Math.PI / 2, r, r * .16, "#d8362a", "#fff8e2");
  rond(r * .07, "#ffd45c");
  /* fleur de lys stylisée au nord */
  g.fillStyle = "#d8362a"; g.beginPath(); g.moveTo(0, -r * 1.42); g.quadraticCurveTo(r * .13, -r * 1.2, 0, -r * 1.05); g.quadraticCurveTo(-r * .13, -r * 1.2, 0, -r * 1.42);
  for (const s of [1, -1]) { g.moveTo(0, -r * 1.06); g.bezierCurveTo(s * r * .06, -r * 1.22, s * r * .24, -r * 1.3, s * r * .22, -r * 1.12); g.quadraticCurveTo(s * r * .12, -r * 1.17, 0, -r * 1.06); } g.fill();
}
/* caraque : coque, trois mâts, voiles gonflées */
function navire(g, r) {
  g.strokeStyle = ENCRE; g.lineWidth = r * .035; g.lineJoin = "round";
  const forme = (f, c) => { g.beginPath(); f(); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); };
  for (const [x, h] of [[-.5, .85], [0, 1.15], [.48, .8]]) { g.beginPath(); g.moveTo(x * r, r * .3); g.lineTo(x * r, -h * r); g.stroke(); forme(() => { g.moveTo(x * r, -h * r); g.lineTo((x - .26) * r, (-h - .07) * r); g.lineTo(x * r, (-h - .15) * r); }, "#d8362a"); }
  const voile = (x, y, w, h) => forme(() => { g.moveTo((x - w) * r, y * r); g.lineTo((x + w) * r, y * r); g.quadraticCurveTo((x + w * 1.5) * r, (y + h * .55) * r, (x + w * 1.05) * r, (y + h) * r); g.quadraticCurveTo(x * r, (y + h * .8) * r, (x - w * 1.05) * r, (y + h) * r); g.quadraticCurveTo((x - w * .5) * r, (y + h * .5) * r, (x - w) * r, y * r); }, "#fff8e2");
  voile(-.5, -.68, .17, .6); voile(0, -1.02, .17, .4); voile(0, -.58, .25, .62); voile(.48, -.62, .16, .55);
  forme(() => { g.moveTo(-.95 * r, -.02 * r); g.lineTo(-.6 * r, .04 * r); g.lineTo(-.55 * r, .2 * r); g.lineTo(.5 * r, .2 * r); g.lineTo(.58 * r, 0); g.lineTo(1.05 * r, -.08 * r); g.quadraticCurveTo(.88 * r, .5 * r, .55 * r, .6 * r); g.lineTo(-.55 * r, .6 * r); g.quadraticCurveTo(-.86 * r, .45 * r, -.95 * r, -.02 * r); }, "#b5651d");
  g.strokeStyle = ENCRE_MER; for (const [y, a] of [[.66, 1.15], [.78, .8]]) { g.beginPath(); for (let i = 0; i <= 24; i++) { const x = -a + 2 * a * i / 24; g[i ? "lineTo" : "moveTo"](x * r, (y + .04 * Math.sin(i * 1.3)) * r); } g.stroke(); }
}
/* monstre marin : tête, trois boucles, queue */
function serpent(g, r) {
  const corps = () => { for (const [x, h] of [[-.45, .5], [.2, .42], [.8, .3]]) { g.moveTo((x - .24) * r, .3 * r); g.bezierCurveTo((x - .22) * r, -h * r, (x + .22) * r, -h * r, (x + .24) * r, .3 * r); }
    g.moveTo(-.98 * r, .3 * r); g.bezierCurveTo(-.92 * r, -.1 * r, -1.0 * r, -.5 * r, -1.28 * r, -.44 * r); g.moveTo(1.2 * r, .3 * r); g.quadraticCurveTo(1.24 * r, -.1 * r, 1.42 * r, -.24 * r); };
  g.lineCap = "round"; for (const [c, w] of [[ENCRE, .24], ["#2f9e6b", .17]]) { g.strokeStyle = c; g.lineWidth = w * r; g.beginPath(); corps(); g.stroke(); }
  g.fillStyle = "#fff8e2"; g.beginPath(); g.arc(-1.16 * r, -.47 * r, .045 * r, 0, 7); g.fill();
  g.strokeStyle = "#d8362a"; g.lineWidth = .04 * r; g.beginPath(); g.moveTo(-1.4 * r, -.42 * r); g.lineTo(-1.58 * r, -.36 * r); g.moveTo(-1.5 * r, -.39 * r); g.lineTo(-1.58 * r, -.46 * r); g.stroke();
  g.strokeStyle = ENCRE_MER; g.lineWidth = .035 * r; for (const [x, w] of [[-.98, .22], [-.45, .4], [.2, .4], [.8, .36], [1.2, .18]]) { g.beginPath(); g.moveTo((x - w) * r, .34 * r); g.lineTo((x + w) * r, .34 * r); g.stroke(); }
  g.lineCap = "butt";
}
/* La mer : dessinée une seule fois. cotes : Path2D de toutes les terres, sud : celui de l'Antarctique */
export function mer(TW, cotes, sud) {
  const c = document.createElement("canvas"), TH = TW / 2, k = TW / 360; c.width = TW; c.height = TH; const g = c.getContext("2d", { willReadFrequently: true });   // dessin par le processeur : la carte graphique n'a qu'une image finie à recevoir
  const f = g.createLinearGradient(0, 0, 0, TH); f.addColorStop(0, "#a9e2e2"); f.addColorStop(.3, "#6cccd8"); f.addColorStop(.5, "#5cc4d4"); f.addColorStop(.72, "#6cccd8"); f.addColorStop(1, "#a9e2e2"); g.fillStyle = f; g.fillRect(0, 0, TW, TH);
  const ici = (lat, lng, fn, r) => { for (const d of [0, 360, -360]) { const x = (lng + d + 180) * k; if (x < -40 * k || x > TW + 40 * k) continue; g.save(); g.translate(x, (90 - lat) * k); g.scale(1 / Math.cos(lat * RAD), 1); fn(g, r * k); g.restore(); } };
  /* méridiens, parallèles, lignes de vent */
  g.strokeStyle = "rgba(13,74,104,.2)"; g.lineWidth = TW / 4096; g.beginPath();
  for (let l = -180; l <= 180; l += 15) { g.moveTo((l + 180) * k, 0); g.lineTo((l + 180) * k, TH); } for (let l = -75; l < 90; l += 15) { g.moveTo(0, (90 - l) * k); g.lineTo(TW, (90 - l) * k); } g.stroke();
  const ROSES = [[-40, -27], [1, -142], [-42, 92]];
  g.strokeStyle = "rgba(150,70,20,.3)"; g.beginPath();
  for (const [lat, lng] of ROSES) for (const d of [0, 360, -360]) for (let i = 0; i < 32; i++) { const x = (lng + d + 180) * k, y = (90 - lat) * k, a = i * Math.PI / 16, R = 75 * k; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); } g.stroke();
  /* tropiques et cercles polaires tiretés, équateur gradué */
  g.strokeStyle = "rgba(190,45,35,.6)"; g.lineWidth = TW / 2600; g.setLineDash([k * 1.2, k * .8]); g.beginPath(); for (const l of [23.44, -23.44, 66.56, -66.56]) { g.moveTo(0, (90 - l) * k); g.lineTo(TW, (90 - l) * k); } g.stroke(); g.setLineDash([]);
  g.fillStyle = "#fff3cf"; g.fillRect(0, 89.7 * k, TW, .6 * k); g.fillStyle = "#c9372b"; for (let l = 0; l < 360; l += 5) g.fillRect(l * k, 89.7 * k, 2.5 * k, .6 * k); g.strokeStyle = ENCRE; g.lineWidth = TW / 5000; g.strokeRect(-2, 89.7 * k, TW + 4, .6 * k);
  /* eaux ourlées : lignes parallèles à la côte, de plus en plus légères */
  g.lineJoin = "round";
  for (const [w, s] of [[4.4, "rgba(13,96,128,.16)"], [4.1, "#6acbd7"], [3, "rgba(13,96,128,.26)"], [2.72, "#62c6d4"], [1.7, "rgba(13,96,128,.4)"], [1.42, "#4fb9cb"]]) { g.strokeStyle = s; g.lineWidth = w * k; g.stroke(cotes); g.stroke(sud); }
  for (const [lat, lng] of ROSES) ici(lat, lng, rose, 7.5);
  ici(17, -37, navire, 4); ici(-33, 60, navire, 4); ici(12, -178, navire, 4.4); ici(-46, -100, serpent, 5.2); ici(52, -36, serpent, 4); ici(-50, 20, serpent, 4.4);
  g.fillStyle = TERRE; g.fill(sud, "evenodd"); g.fillRect(0, 174 * k, TW, 6 * k); g.strokeStyle = "rgba(67,35,15,.8)"; g.lineWidth = TW / 2600; g.stroke(sud);
  ecrireCarte(g, [{ nom: "Antarctique", lat: -79, lng: 60, t: 2.8, l: .2 }, { nom: "Antarctique", lat: -79, lng: -100, t: 2.8, l: .2 }], TW);
  return c;
}
/* contour d'un pays dans la carte plate */
export function contour(geom, TW, p = new Path2D()) {
  const TH = TW / 2;
  for (const poly of geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates) for (const ring of poly) {
    let avant = null;
    ring.forEach(([lng, lat], i) => { const x = (lng + 180) / 360 * TW, y = (90 - lat) / 180 * TH; !i || Math.abs(lng - avant) > 180 ? p.moveTo(x, y) : p.lineTo(x, y); avant = lng; });
    p.closePath();
  }
  return p;
}
/* globe.gl crée la texture à partir d'une image minuscule ; on lui donne ensuite la toile. rendu(texture) : pour la rafraîchir */
export function plaquer(world, toile, aniso, rendu) {
  world.globeImageUrl("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=");
  const attendre = () => {
    const mat = world.globeMaterial(), m = mat.map; if (!m?.image?.width) return requestAnimationFrame(attendre);
    m.dispose(); m.image = toile; m.anisotropy = Math.min(aniso, world.renderer().capabilities.getMaxAnisotropy?.() || 1); m.needsUpdate = mat.needsUpdate = true; rendu?.(m);
  };
  attendre();
}
/* molette : hors de la sphère, elle fait défiler la page ; un défilement commencé ailleurs n'est pas happé par le globe qui passe dessous */
let dernier = 0; addEventListener("wheel", () => { dernier = performance.now(); }, { passive: true });
export function molette(el, rayon) {
  let page = 0;
  addEventListener("scroll", () => { page = performance.now(); }, { passive: true });
  el.addEventListener("wheel", e => {
    const b = el.getBoundingClientRect(), dehors = Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2) > rayon() + 4, t = performance.now();
    if (!e.ctrlKey && (dehors || t - dernier < 350 && t - page < 350)) { e.stopPropagation(); dernier = t; }
  }, { capture: true });
}
