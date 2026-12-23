/* =====================================================================
   Côtes simplifiées de la carte d'accueil : lit assets/geo/pays-50m.json (world-atlas, Natural Earth, domaine public)
   et écrit assets/geo/cotes.js, léger. À relancer à la main seulement si les frontières changent : node scripts/geo_cotes.js
   Format : un anneau par ligne, « x y » du premier point puis écarts successifs, en vingtièmes de degré.
   ===================================================================== */
const fs = require("fs"), path = require("path"), R = path.join(__dirname, "..");
const T = JSON.parse(fs.readFileSync(path.join(R, "assets/geo/pays-50m.json"), "utf8")), { scale: [kx, ky], translate: [tx, ty] } = T.transform;
const TOL = .1, AIRE = .3, PAS = 20;
const arcs = T.arcs.map(a => { let x = 0, y = 0; return a.map(([dx, dy]) => [(x += dx) * kx + tx, (y += dy) * ky + ty]); });
const anneau = l => l.flatMap((i, n) => { const a = i < 0 ? [...arcs[~i]].reverse() : arcs[i]; return n ? a.slice(1) : a; });
const aire = p => Math.abs(p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0) / 2);
function simplifier(p) {   // Douglas-Peucker
  const garde = new Uint8Array(p.length), pile = [[0, p.length - 1]]; garde[0] = garde[p.length - 1] = 1;
  while (pile.length) {
    const [a, b] = pile.pop(), [x0, y0] = p[a], dx = p[b][0] - x0, dy = p[b][1] - y0, L = Math.hypot(dx, dy); let m = 0, k = 0;
    for (let i = a + 1; i < b; i++) { const d = L ? Math.abs(dy * (p[i][0] - x0) - dx * (p[i][1] - y0)) / L : Math.hypot(p[i][0] - x0, p[i][1] - y0); if (d > m) { m = d; k = i; } }
    if (m > TOL) { garde[k] = 1; pile.push([a, k], [k, b]); }
  }
  return p.filter((_, i) => garde[i]);
}
const geos = T.objects.land.geometries || [T.objects.land], polys = geos.flatMap(g => g.type === "Polygon" ? [g.arcs] : g.arcs);
/* un anneau qui franchit le 180e méridien continue au-delà, sans saut */
const lignes = polys.flatMap(p => p.map(a => { let av = null; return anneau(a).map(([x, y]) => { if (av !== null) x += 360 * Math.round((av - x) / 360); av = x; return [x, y]; }); })).filter(p => aire(p) > AIRE && Math.max(...p.map(q => q[1])) > -60).map(p => {
  let x = 0, y = 0; const s = []; for (const q of simplifier(p)) { const X = Math.round(q[0] * PAS), Y = Math.round(q[1] * PAS); if (s.length && X === x && Y === y) continue; s.push(X - x, Y - y); x = X; y = Y; } return s;
}).filter(s => s.length > 6);
fs.writeFileSync(path.join(R, "assets/geo/cotes.js"), `/* Généré par scripts/geo_cotes.js, ne pas modifier à la main. Source : world-atlas (Natural Earth, domaine public). */\nconst COTES_MONDE = ${JSON.stringify(lignes.map(s => s.join(" ")).join("|"))};\n`);
console.log(`${lignes.length} anneaux, ${lignes.reduce((s, l) => s + l.length / 2, 0)} points`);
