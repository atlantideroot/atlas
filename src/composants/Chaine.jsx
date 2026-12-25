/* Schéma de la chaîne : pays fournisseurs, passage le plus risqué de la route, achats du client.
   Largeur d'un ruban = dépense. Sous 760 px, ou au choix, la même information en liste. */
import { useEffect, useMemo, useRef, useState } from "react";
import { couleur, couleurRisque, fmt, nomPays } from "../lib/donnees.js";
import { MOTS } from "../lib/points.js";
import { nomPassage } from "../lib/exposition.js";
import { enJours, me, pc, urlAlternatives, urlPassage, urlPays } from "../lib/constats.js";
import { Fleche, Segments } from "./base.jsx";

const TERRE = "@terre", LIBRE = "@libre", INCONNU = "@inconnu", AUTRES = "@autres", MAX = 14;
const nomMilieu = k => k === TERRE ? "Par la terre" : k === LIBRE ? "Mer, sans détroit" : k === INCONNU ? "Route inconnue" : nomPassage(k);
function trajets(b) {
  const F = [];
  for (const x of b.lignes) for (const g of x.lignes) { const v = x.depense * g.part / 100; if (v > 0) F.push({ id: x.k + g.iso, k: x.k, nomK: x.r.nom, iso: g.iso, v, part: g.part, n: g.pays.n, passages: g.passages, jours: g.route?.jours || 0, mode: g.route?.mode, milieu: g.passages[0]?.nom || (!g.route ? INCONNU : g.route.mode === "mer" ? LIBRE : TERRE) }); }
  return F.sort((a, b) => b.v - a.v);
}
const grouper = (F, cle) => { const t = {}; F.forEach(f => { t[f[cle]] = (t[f[cle]] || 0) + f.v; }); const l = Object.entries(t).sort((a, b) => b[1] - a[1]); return l.length <= MAX ? null : new Set(l.slice(0, MAX - 1).map(x => x[0])); };
const HB = 34, NOEUD = 9;   // hauteur réservée à un nom, largeur d'un nœud
function placer(F, W, marge) {
  const gp = grouper(F, "iso"), gk = grouper(F, "k"), V = F.reduce((s, f) => s + f.v, 0), ech = Math.min(320, 90 + 34 * F.length) / V;
  const L = F.map(f => ({ f, h: Math.max(1.4, f.v * ech), n: [gp && !gp.has(f.iso) ? AUTRES : f.iso, f.milieu, gk && !gk.has(f.k) ? AUTRES : f.k] }));
  const col = [0, 1, 2].map(c => { const m = new Map(); L.forEach(l => { const o = m.get(l.n[c]) || { k: l.n[c], h: 0, v: 0, l: [], risque: 1 }; o.h += l.h; o.v += l.f.v; o.l.push(l); o.risque = Math.max(o.risque, c === 0 ? l.f.n : l.f.passages[0]?.risque || 1); m.set(l.n[c], o); }); return [...m.values()].sort((a, b) => b.v - a.v); });
  const place = o => Math.max(o.h, HB), haut = c => c.reduce((s, o) => s + place(o) + 6, -6), H = Math.max(...col.map(haut));
  const poser = c => { const vide = (H - haut(c)) / c.length; let y = vide / 2; c.forEach(o => { o.y = y + (place(o) - o.h) / 2; o.c = o.y + o.h / 2; y += place(o) + 6 + vide; }); };
  col.forEach(poser); const N = col.map(c => new Map(c.map(o => [o.k, o])));
  const trier = (c, v) => { col[c].forEach(o => { o.b = o.l.reduce((s, l) => s + N[v].get(l.n[v]).c * l.h, 0) / o.h; }); col[c].sort((a, b) => a.b - b.b); poser(col[c]); };
  for (let i = 0; i < 4; i++) { trier(1, 2); trier(0, 1); trier(1, 0); trier(2, 1); }
  /* chaque ruban prend sa place le long du nœud, dans l'ordre de l'autre extrémité */
  const y = (c, v, cle) => col[c].forEach(o => { let q = o.y; [...o.l].sort((a, b) => N[v].get(a.n[v]).c - N[v].get(b.n[v]).c).forEach(l => { l[cle] = q + l.h / 2; q += l.h; }); });
  y(0, 1, "a"); y(1, 0, "b1"); y(1, 2, "b2"); y(2, 1, "c");
  const X = [marge, W / 2 - NOEUD / 2, W - marge - NOEUD], arc = (x0, y0, x1, y1) => { const m = (x0 + x1) / 2; return `M${x0},${y0.toFixed(1)}C${m},${y0.toFixed(1)} ${m},${y1.toFixed(1)} ${x1},${y1.toFixed(1)}`; };
  L.forEach(l => { l.p = [arc(X[0] + NOEUD, l.a, X[1], l.b1), arc(X[1] + NOEUD, l.b2, X[2], l.c)]; });
  return { L, col, H, X, V };
}
const touche = (s, l) => s.t === "trajet" ? l.f.id === s.k : s.t === "passage" ? l.n[1] === s.k || l.f.passages.some(p => p.nom === s.k) : l.n[s.t === "pays" ? 0 : 2] === s.k;
const couper = (s, n) => s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s;

function Passages({ f }) { return f.passages.length ? f.passages.map((p, i) => <span key={p.nom}>{i ? ", " : ""}<a href={urlPassage(p.nom)}>{nomPassage(p.nom)}</a></span>) : nomMilieu(f.milieu); }
function Trajet({ f }) { const u = urlPays(f.iso); return <span className="traj">{u ? <a href={u}>{nomPays(f.iso)}</a> : nomPays(f.iso)}<Fleche /><span><Passages f={f} /></span><Fleche /><a href={urlAlternatives(f.k)}>{f.nomK}</a></span>; }
/* Ce que montre la sélection, en toutes lettres */
function Detail({ s, G }) {
  if (!s) return <p className="ch-detail faint">Survolez un ruban ou un nom pour suivre un trajet ; cliquez pour le garder. Au clavier : flèches haut et bas.</p>;
  const l = G.L.filter(x => touche(s, x)), v = l.reduce((a, x) => a + x.f.v, 0), f = l[0]?.f; if (!f) return null;
  if (s.t === "trajet") return <p className="ch-detail"><Trajet f={f} /><span>{`${me(f.v)} par an, ${pc(100 * f.v / G.V)} de vos dépenses`}{f.jours > 0 && ` ; environ ${enJours(f.jours)} de mer`}</span></p>;
  const u = s.t === "pays" ? urlPays(s.k) : s.t === "passage" ? s.k[0] !== "@" && urlPassage(s.k) : s.k !== AUTRES && urlAlternatives(s.k), nom = s.k === AUTRES ? s.t === "pays" ? "Autres pays" : "Autres achats" : s.t === "pays" ? nomPays(s.k) : s.t === "passage" ? nomMilieu(s.k) : f.nomK;
  const avec = [...new Set(l.map(x => s.t === "achat" ? nomPays(x.f.iso) : x.f.nomK))];
  return <p className="ch-detail"><b>{u ? <a href={u}>{nom}</a> : nom}</b><span>{`${me(v)} par an, ${pc(100 * v / G.V)} de vos dépenses`}</span><span>{avec.slice(0, 6).join(", ")}{avec.length > 6 && ` et ${avec.length - 6} de plus`}</span></p>;
}
function Schema({ F, W }) {
  const marge = W > 1000 ? 178 : 142, G = useMemo(() => placer(F, W, marge), [F, W, marge]), [vol, survoler] = useState(null), [fixe, fixer] = useState(null), s = vol || fixe, hy = 30;
  const boite = useRef(null), garder = x => fixer(fixe && fixe.t === x.t && fixe.k === x.k ? null : x), ev = x => ({ onPointerEnter: e => e.pointerType === "mouse" && survoler(x), onPointerLeave: () => survoler(null), onClick: () => garder(x) });
  const clavier = e => {
    if (e.key === "Escape") { fixer(null); return; } if (!["ArrowDown", "ArrowUp"].includes(e.key) || e.target !== boite.current) return;
    e.preventDefault(); const l = [...G.L].sort((a, b) => a.a - b.a), i = l.findIndex(x => fixe?.t === "trajet" && x.f.id === fixe.k), n = (i + (e.key === "ArrowDown" ? 1 : i < 0 ? 0 : -1) + l.length) % l.length; survoler(null); fixer({ t: "trajet", k: l[n].f.id });
  };
  useEffect(() => { if (fixe && !G.L.some(l => touche(fixe, l))) fixer(null); }, [G]);
  const nx = W > 1000 ? 22 : 17, T = ["pays", "passage", "achat"], tete = ["Pays fournisseurs", "Passage le plus risqué", "Vos achats"];
  return <>
    <div className="ch-svg" ref={boite} tabIndex={0} role="group" aria-label="Schéma de votre chaîne d’approvisionnement. Flèches haut et bas pour parcourir les trajets, décrits sous le schéma." onKeyDown={clavier}>
      <svg width={W} height={G.H + hy + 8} viewBox={`0 0 ${W} ${G.H + hy + 8}`} className={s ? "actif" : ""}>
        {tete.map((t, c) => <text key={t} className="ch-t" x={[0, W / 2, W][c]} y="12" textAnchor={["start", "middle", "end"][c]}>{t}</text>)}
        <g transform={`translate(0 ${hy})`}>
          {G.L.map(l => <g key={l.f.id} className={"rb" + (s && touche(s, l) ? " on" : "")} style={{ "--c": couleur(l.f.k) }} {...ev({ t: "trajet", k: l.f.id })}>{l.p.map((p, i) => <path key={i} d={p} strokeWidth={l.h} />)}</g>)}
          {G.col.map((c, i) => c.map(o => { const x = G.X[i], sel = { t: T[i], k: o.k }, on = s && o.l.some(l => touche(s, l)), special = o.k[0] === "@", n = i === 2 ? null : special && o.k !== AUTRES ? null : o.risque;
            const nom = o.k === AUTRES ? i ? "Autres achats" : "Autres pays" : i === 0 ? nomPays(o.k) : i === 1 ? nomMilieu(o.k) : o.l[0].f.nomK, dessous = me(o.v) + (n && n > 1 ? `, risque ${MOTS[n]}` : "");
            return <g key={o.k} className={"nd" + (on ? " on" : "")} {...ev(sel)}>
              <rect x={x} y={o.y} width={NOEUD} height={o.h} rx={Math.min(3, o.h / 2)} fill={i === 2 ? couleur(o.k === AUTRES ? "accent" : o.k) : n ? couleurRisque(n) : "var(--neutre)"} />
              <rect className="cible" x={i === 0 ? 0 : i === 1 ? x - 6 : x} y={o.c - HB / 2} width={i === 1 ? 170 : marge} height={HB} />
              <text x={[x - 10, x + NOEUD + 8, x + NOEUD + 10][i]} y={o.c - 2} textAnchor={i ? "start" : "end"} className={i === 1 ? "mil" : ""}><title>{nom}</title>{couper(nom, i === 1 ? 26 : nx)}<tspan className="ch-v" x={[x - 10, x + NOEUD + 8, x + NOEUD + 10][i]} dy="15">{dessous}</tspan></text>
            </g>; }))}
        </g>
      </svg>
    </div>
    <div aria-live="polite"><Detail s={s} G={G} /></div>
  </>;
}
function Liste({ F }) {
  const [tout, voir] = useState(false), l = tout ? F : F.slice(0, 8), m = F[0].v;
  return <><ol className="ch-liste">{l.map(f => <li key={f.id}><Trajet f={f} /><b>{me(f.v)}</b><span className="track" style={{ "--c": couleur(f.k) }}><i style={{ width: `${(100 * f.v / m).toFixed(1)}%` }} /></span></li>)}</ol>
    {F.length > 8 && <button type="button" className="btn mini" aria-expanded={tout} onClick={() => voir(!tout)}>{tout ? "Réduire la liste" : `Voir les ${F.length} trajets`}</button>}</>;
}
export function Chaine({ b, titre, aide }) {
  const F = useMemo(() => trajets(b), [b]), e = useRef(null), [W, mesurer] = useState(0), [vue, voir] = useState("schema"), etroit = W < 700;
  useEffect(() => { const o = new ResizeObserver(([x]) => mesurer(Math.floor(x.contentRect.width))); o.observe(e.current); return () => o.disconnect(); }, []);
  return <div className="chaine">
    <div className="ch-h">{titre}{!etroit && F.length > 0 && <Segments label="Présentation" options={[["schema", "Schéma"], ["liste", "Liste"]]} valeur={vue} onChoix={voir} />}</div>
    {aide && <p className="aide-s">{aide}</p>}
    <div ref={e}>{!F.length ? <p className="empty">Indiquez une dépense pour vos achats : le schéma apparaîtra ici.</p> : W > 0 && (etroit || vue === "liste" ? <Liste F={F} /> : <Schema F={F} W={W} />)}</div>
    {F.length > 0 && <p className="src-note">{etroit || vue === "liste" ? "Barre : dépense par an. " : "Largeur d’un ruban : dépense par an. Chaque ruban passe par le point le plus risqué de sa route ; choisir un détroit montre tous les trajets qui l’empruntent. "}Routes maritimes estimées par le plus court chemin, pas le trajet réel de vos navires.</p>}
  </div>;
}
