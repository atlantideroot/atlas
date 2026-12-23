/* Carte plane des effets d'un scénario : projection Equal Earth (surfaces respectées) écrite à la main, dessinée en SVG.
   Aucun nom de pays : survol ou focus d'un flux pour le détail. */
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { chargerLib } from "../lib/charger.js";
import { MONDE } from "../globes/commun.js";
import { fmt, fmtMd, geoDe, nomPays } from "../lib/donnees.js";
import { fichePassage, nomPassage } from "../lib/exposition.js";

const RAD = Math.PI / 180, MERIDIEN = 11, M = Math.sqrt(3) / 2, A = [1.340264, -0.081106, 0.000893, 0.003796];
function equalEarth(lon, lat) {
  const t = Math.asin(M * Math.sin(lat * RAD)), t2 = t * t, t6 = t2 * t2 * t2;
  return [lon * RAD * Math.cos(t) / (M * (A[0] + 3 * A[1] * t2 + t6 * (7 * A[2] + 9 * A[3] * t2))), t * (A[0] + A[1] * t2 + t6 * (A[2] + A[3] * t2))];
}
const LARG = 1000, ECH = LARG / (2 * equalEarth(180, 0)[0]), HAUT_Y = equalEarth(0, 82)[1], HAUT = Math.round((HAUT_Y - equalEarth(0, -57)[1]) * ECH);
const relatif = lon => ((lon - MERIDIEN + 540) % 360) - 180;
const point = (lon, lat) => { const [x, y] = equalEarth(relatif(lon), lat); return [LARG / 2 + x * ECH, (HAUT_Y - y) * ECH]; };
const f1 = v => Math.round(v * 10) / 10;

/* terres : points trop proches du précédent sautés, îlots ignorés */
let memoTerres;
function chargerTerres() {
  return memoTerres ||= Promise.all([chargerLib("topojson"), fetch(MONDE).then(r => { if (!r.ok) throw Error(r.status); return r.json(); })]).then(([, topo]) => {
    const g = window.topojson.feature(topo, topo.objects.land), polys = (g.features || [g]).flatMap(f => f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates);
    let d = "";
    for (const poly of polys) for (const anneau of poly) {
      if (Math.max(...anneau.map(c => c[1])) < -57) continue;
      let s = "", px, py, n = 0, avant;
      for (const [lon, lat] of anneau) {
        const [x, y] = point(lon, Math.max(-57, lat)), saut = avant !== undefined && Math.abs(relatif(lon) - avant) > 180; avant = relatif(lon);
        if (n && !saut && Math.abs(x - px) + Math.abs(y - py) < 1.4) continue;
        s += (n && !saut ? "L" : "M") + f1(x) + " " + f1(y); px = x; py = y; n++;
      }
      if (n > 3) d += s + "Z";
    }
    return d;
  }).catch(e => { memoTerres = null; throw e; });
}
/* Points ajoutés pour le dessin seulement, là où un segment droit entre deux bassins couperait les terres ([lat, lon]) */
const VIA = new Map();
for (const [a, b, ...p] of [
  [[46, -8], [3, 2], [30, -16], [15, -20], [4, -10]], [[46, -8], [39, 5], [37, -10], [36, -5.5]], [[39, 5], [35.5, 18], [37.6, 11]], [[20, 38.5], [34, 29], [28, 33.8], [31.5, 32.4]],
  [[12.5, 47], [20, 38.5], [12.6, 43.3]], [[12.5, 47], [-7, 42], [12.5, 52], [6, 50]], [[27, 51], [22, 61], [26.6, 56.5]], [[14, 71], [8, 83], [6, 77]], [[2, 92], [11, 111], [5.5, 98], [1.2, 104]], [[15, -73], [6, -82], [9.4, -80]]
]) { VIA.set(a + "|" + b, p); VIA.set(b + "|" + a, [...p].reverse()); }
/* route : segments droits entre points de passage, coupés au bord de la carte */
function trace(points) {
  const etapes = points.flatMap((p, i) => i ? [...VIA.get(points[i - 1] + "|" + p) || [], p] : [p]);
  let d = "", avant;
  for (let i = 0; i < etapes.length - 1; i++) {
    const [a, b] = [etapes[i], etapes[i + 1]], dl = ((b[1] - a[1] + 540) % 360) - 180, n = Math.max(1, Math.ceil(Math.max(Math.abs(dl), Math.abs(b[0] - a[0])) / 4));
    for (let j = i ? 1 : 0; j <= n; j++) {
      const lon = a[1] + dl * j / n, lat = a[0] + (b[0] - a[0]) * j / n, r = relatif(lon), [x, y] = point(lon, lat);
      d += (avant === undefined || Math.abs(r - avant) > 180 ? "M" : "L") + f1(x) + " " + f1(y); avant = r;
    }
  }
  return d;
}
function courbe(a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, s = dx >= 0 ? 1 : -1, k = .16;
  const c = [(a[0] + b[0]) / 2 + s * dy * k, (a[1] + b[1]) / 2 - s * dx * k];
  return { d: `M${f1(a[0])} ${f1(a[1])}Q${f1(c[0])} ${f1(c[1])} ${f1(b[0])} ${f1(b[1])}`, milieu: [(a[0] + 2 * c[0] + b[0]) / 4, (a[1] + 2 * c[1] + b[1]) / 4] };
}
const place = iso => { const g = geoDe(iso); return g && [g[1], g[2]]; };

const Fond = memo(({ d }) => <path className="cc-terre" d={d} />);

/* arcs : flux mondiaux touchés ; routes : [{ iso, vers, avant, apres, jours, coupe }] pour les fournisseurs du client */
export function CarteChoc({ arcs, fermes, part, routes }) {
  const [terres, poser] = useState(null), [erreur, rater] = useState(false), [bulle, montrer] = useState(null), boite = useRef(null);
  useEffect(() => { let la = true; chargerTerres().then(d => la && poser(d), () => la && rater(true)); return () => { la = false; }; }, []);
  useEffect(() => montrer(null), [arcs, routes]);
  const dessins = useMemo(() => {
    const max = Math.max(1e-9, ...arcs.map(x => x.perdu + x.retarde));
    return arcs.map((x, i) => {
      const pa = place(x.a), pb = place(x.b); if (!pa || !pb) return null;
      const a = point(pa[1], pa[0]), b = point(pb[1], pb[0]), coupe = x.perdu >= x.retarde;
      return { ...x, ...courbe(a, b), bout: b, rang: i, coupe, ep: 1 + 4.5 * Math.sqrt((x.perdu + x.retarde) / max) };
    }).filter(Boolean);
  }, [arcs]);
  const traces = useMemo(() => routes.map(r => {
    const bouts = e => { const a = place(r.iso), b = place(r.vers); return a && b && e?.length ? trace([a, ...e, b]) : ""; };
    const a = place(r.iso);
    return { ...r, dAvant: bouts(r.avant), dApres: bouts(r.apres), depart: a && point(a[1], a[0]) };
  }), [routes]);
  const bloques = fermes.map(n => ({ n, f: fichePassage(n) })).filter(x => x.f?.lat != null);
  const ouvrir = (contenu, p) => montrer({ contenu, x: p[0] / LARG * 100, y: p[1] / HAUT * 100 });
  const survol = contenu => e => { const r = boite.current.getBoundingClientRect(); ouvrir(contenu, [(e.clientX - r.left) / r.width * LARG, (e.clientY - r.top) / r.height * HAUT]); };
  const cacher = () => montrer(null), dire = n => (part?.[n] ?? 100) < 100 ? `Capacité réduite de ${part[n]} % dans ce scénario` : "Fermé dans ce scénario";
  const lireArc = x => <><b>{nomPays(x.a)} vers {nomPays(x.b)}</b>{x.perdu > 0 && <span>Coupé : {fmtMd(x.perdu)} par an</span>}{x.retarde > 0 && <span>Retardé : {fmtMd(x.retarde)} par an</span>}</>;
  const lireRoute = r => <><b>{nomPays(r.iso)} vers {nomPays(r.vers)}</b><span>{r.coupe ? "Aucune autre route : livraisons coupées" : `Détour : ${fmt(r.jours, 0)} jours de plus en mer`}</span></>;
  if (erreur) return <p className="empty" role="alert">La carte n’a pas pu être chargée. Les chiffres ci-dessus restent valables.</p>;
  return <div className="cc" ref={boite} onKeyDown={e => e.key === "Escape" && cacher()}>
    <svg viewBox={`0 0 ${LARG} ${HAUT}`} role="group" aria-label="Carte des flux touchés par le scénario">
      {terres ? <Fond d={terres} /> : <text x={LARG / 2} y={HAUT / 2} textAnchor="middle" className="cc-att">Chargement de la carte…</text>}
      {dessins.map(x => <g key={x.a + x.b} className={"cc-arc" + (x.coupe ? " coupe" : "")} {...(x.rang < 15 ? { tabIndex: 0, role: "img", "aria-label": `${nomPays(x.a)} vers ${nomPays(x.b)} : ${fmtMd(x.perdu + x.retarde)} touchés par an` } : {})}
        onPointerMove={survol(lireArc(x))} onPointerLeave={cacher} onFocus={() => ouvrir(lireArc(x), x.milieu)} onBlur={cacher}>
        <path className="cc-cible" d={x.d} /><path className="cc-trait" d={x.d} style={{ strokeWidth: x.ep }} /><circle cx={x.bout[0]} cy={x.bout[1]} r={1.4 + x.ep / 2.5} />
      </g>)}
      {traces.map(r => <g key={r.iso + r.vers} className={"cc-route" + (r.coupe ? " coupee" : "")} tabIndex={0} role="img" aria-label={`Route de ${nomPays(r.iso)} vers ${nomPays(r.vers)} : ${r.coupe ? "coupée" : `${fmt(r.jours, 0)} jours de plus`}`}
        onPointerMove={survol(lireRoute(r))} onPointerLeave={cacher} onFocus={() => r.depart && ouvrir(lireRoute(r), r.depart)} onBlur={cacher}>
        <path className="cc-cible" d={r.dAvant} /><path className="cc-avant" d={r.dAvant} />{r.dApres && <><path className="cc-cible" d={r.dApres} /><path className="cc-halo" d={r.dApres} /><path className="cc-apres" d={r.dApres} /></>}
        {r.depart && <circle cx={r.depart[0]} cy={r.depart[1]} r="4.5" />}
      </g>)}
      {bloques.map(({ n, f }) => { const [x, y] = point(f.lon, f.lat); return <g key={n} className="cc-ferme" transform={`translate(${f1(x)} ${f1(y)})`} tabIndex={0} role="img" aria-label={`${nomPassage(n)} : ${dire(n)}`}
        onPointerMove={survol(<><b>{nomPassage(n)}</b><span>{dire(n)}</span></>)} onPointerLeave={cacher} onFocus={() => ouvrir(<><b>{nomPassage(n)}</b><span>{dire(n)}</span></>, [x, y])} onBlur={cacher}>
        <circle r="10" /><path d="M-4-4 4 4M4-4-4 4" /></g>; })}
    </svg>
    {bulle && <div className="tip cc-bulle" role="status" style={{ left: `${bulle.x}%`, top: `${bulle.y}%`, translate: `${bulle.x > 60 ? "-100%" : bulle.x < 40 ? "0" : "-50%"} ${bulle.y < 30 ? "14px" : "calc(-100% - 12px)"}` }}>{bulle.contenu}</div>}
  </div>;
}
