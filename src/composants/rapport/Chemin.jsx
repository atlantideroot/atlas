/* Rapport : le chemin des achats, en schéma fixe (pays fournisseur, passage le plus risqué, achat). Même lecture que la page « Mon exposition », sans survol.
   Largeur fixe de 680 unités : une page A4 à l'échelle 1. */
import { couleur, couleurRisque, nomPays } from "../../lib/donnees.js";
import { MOTS } from "../../lib/points.js";
import { nomPassage } from "../../lib/exposition.js";
import { me } from "../../lib/constats.js";

const TERRE = "@terre", LIBRE = "@libre", INCONNU = "@inconnu", AUTRES = "@autres", MAX = 14, W = 680, MARGE = 172, NOEUD = 9, HB = 33;
const nomMilieu = k => k === TERRE ? "Par la terre" : k === LIBRE ? "Mer, sans détroit" : k === INCONNU ? "Route inconnue" : nomPassage(k);
const couper = (s, n) => s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s;
const garder = (F, cle) => { const t = {}; F.forEach(f => { t[f[cle]] = (t[f[cle]] || 0) + f.v; }); const l = Object.entries(t).sort((a, b) => b[1] - a[1]); return l.length <= MAX ? null : new Set(l.slice(0, MAX - 1).map(x => x[0])); };
function placer(b) {
  const F = b.lignes.flatMap(x => x.lignes.map(g => ({ k: x.k, nom: x.r.nom, iso: g.iso, v: x.depense * g.part / 100, n: g.pays.n, risque: g.passages[0]?.risque || 1, milieu: g.passages[0]?.nom || (!g.route ? INCONNU : g.route.mode === "mer" ? LIBRE : TERRE) }))).filter(f => f.v > 0);
  const gp = garder(F, "iso"), gk = garder(F, "k"), V = F.reduce((s, f) => s + f.v, 0), ech = Math.min(300, 90 + 30 * F.length) / V;
  const L = F.map(f => ({ f, h: Math.max(1.4, f.v * ech), n: [gp && !gp.has(f.iso) ? AUTRES : f.iso, f.milieu, gk && !gk.has(f.k) ? AUTRES : f.k] }));
  const col = [0, 1, 2].map(c => { const m = new Map(); L.forEach(l => { const o = m.get(l.n[c]) || { k: l.n[c], h: 0, v: 0, l: [], n: 1 }; o.h += l.h; o.v += l.f.v; o.l.push(l); o.n = Math.max(o.n, c ? l.f.risque : l.f.n); m.set(l.n[c], o); }); return [...m.values()].sort((x, y) => y.v - x.v); });
  const place = o => Math.max(o.h, HB), haut = c => c.reduce((s, o) => s + place(o) + 5, -5), H = Math.max(...col.map(haut));
  const poser = c => { const vide = (H - haut(c)) / c.length; let y = vide / 2; c.forEach(o => { o.y = y + (place(o) - o.h) / 2; o.c = o.y + o.h / 2; y += place(o) + 5 + vide; }); };
  col.forEach(poser); const N = col.map(c => new Map(c.map(o => [o.k, o])));
  const trier = (c, v) => { col[c].forEach(o => { o.b = o.l.reduce((s, l) => s + N[v].get(l.n[v]).c * l.h, 0) / o.h; }); col[c].sort((x, y) => x.b - y.b); poser(col[c]); };
  for (let i = 0; i < 4; i++) { trier(1, 2); trier(0, 1); trier(1, 0); trier(2, 1); }
  const y = (c, v, cle) => col[c].forEach(o => { let q = o.y; [...o.l].sort((s, t) => N[v].get(s.n[v]).c - N[v].get(t.n[v]).c).forEach(l => { l[cle] = q + l.h / 2; q += l.h; }); });
  y(0, 1, "a"); y(1, 0, "b1"); y(1, 2, "b2"); y(2, 1, "c");
  return { L, col, H };
}
const X = [MARGE, W / 2 - NOEUD / 2, W - MARGE - NOEUD], arc = (x0, y0, x1, y1) => { const m = (x0 + x1) / 2; return `M${x0},${y0.toFixed(1)}C${m},${y0.toFixed(1)} ${m},${y1.toFixed(1)} ${x1},${y1.toFixed(1)}`; };
export function Chemin({ b }) {
  const G = placer(b), tete = ["Pays fournisseurs", "Passage le plus risqué", "Vos achats"], h = Math.ceil(G.H) + 34;
  return <div className="fg-large" tabIndex={0} role="region" aria-label="Schéma du chemin de vos achats"><svg className="fg-chemin" viewBox={`0 0 ${W} ${h}`} aria-hidden="true">
    {tete.map((t, c) => <text key={t} className="ti" x={[0, W / 2, W][c]} y="12" textAnchor={["start", "middle", "end"][c]}>{t}</text>)}
    <g transform="translate(0 28)">
      {G.L.map((l, i) => <g key={i} fill="none" stroke={couleur(l.f.k)} strokeWidth={l.h} opacity=".36"><path d={arc(X[0] + NOEUD, l.a, X[1], l.b1)} /><path d={arc(X[1] + NOEUD, l.b2, X[2], l.c)} /></g>)}
      {G.col.map((c, i) => c.map(o => {
        const autres = o.k === AUTRES, n = i === 2 || o.k[0] === "@" && !autres ? 0 : o.n, nom = autres ? i ? "Autres achats" : "Autres pays" : i === 0 ? nomPays(o.k) : i === 1 ? nomMilieu(o.k) : o.l[0].f.nom, x = [X[0] - 7, X[1] + NOEUD + 5, X[2] + NOEUD + 7][i];
        return <g key={o.k}><rect x={X[i]} y={o.y} width={NOEUD} height={o.h} fill={i === 2 ? couleur(autres ? "accent" : o.k) : n ? couleurRisque(n) : "var(--neutre)"} />
          <text x={x} y={o.c - 2} textAnchor={i ? "start" : "end"} className={i === 1 ? "mil" : ""}>{couper(nom, 25)}<tspan className="va" x={x} dy="13">{me(o.v) + (n > 1 ? `, risque ${MOTS[n]}` : "")}</tspan></text></g>;
      }))}
    </g></svg></div>;
}
