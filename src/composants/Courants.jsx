/* Échanges réels entre les principaux pays, en rubans animés (d'après Animated Beam, Magic UI).
   Largeur = valeur déclarée ; couleur = énergie ou matériau. Les grains indiquent le sens, pas une vitesse mesurée. */
import { useEffect, useMemo, useRef, useState } from "react";
import { Puce } from "./base.jsx";
import { calme, couleur, fluxSet, fmtMd, nomPays, srcLabel } from "../lib/donnees.js";
import { suivreTheme, teinte } from "../lib/theme.js";

const COURT = { ARE: "Émirats", COD: "RD Congo" };
/* toujours de pays à pays ; choix : ressources à montrer (toutes si vide) */
function liens({ jeu, pays, n, choix }) {
  const S = fluxSet(jeu); if (!S?.flux?.length) return null;
  const garde = p => choix.length ? Object.fromEntries(Object.entries(p).filter(([k]) => choix.includes(k))) : p;
  const detail = new Map(S.flux.map(f => [f[0] + f[1], garde(f[2])]));
  const tous = S.flux.map(([a, b]) => ({ a, b, v: Object.values(detail.get(a + b)).reduce((s, x) => s + x, 0) })).filter(f => f.v > 0);
  const tete = (l, c) => { const s = {}; for (const f of l) s[f[c]] = (s[f[c]] || 0) + f.v; return Object.entries(s).sort((x, y) => y[1] - x[1]).slice(0, n).map(x => x[0]); };
  /* un ruban par source, les plus minces écartés */
  const partager = l => { const T = l.reduce((s, f) => s + f.v, 0); return l.flatMap(f => Object.entries(detail.get(f.a + f.b)).sort((x, y) => y[1] - x[1]).filter(([, v], i) => !i || v > T * .004).map(([k, v]) => ({ ...f, k, v }))); };
  const an = S.meta.annee;
  if (pays) {
    const e = tous.filter(f => f.b === pays).sort((x, y) => y.v - x.v).slice(0, n), s = tous.filter(f => f.a === pays).sort((x, y) => y.v - x.v).slice(0, n);
    return e.length + s.length ? { colonnes: [e.map(f => f.a), [pays], s.map(f => f.b)], l: [...partager(e).map(f => ({ ...f, c: 0 })), ...partager(s).map(f => ({ ...f, c: 1 }))], an } : null;
  }
  const A = tete(tous, "a"), dA = tous.filter(f => A.includes(f.a)), B = tete(dA, "b"), sel = dA.filter(f => B.includes(f.b));
  return { colonnes: [A, B], l: partager(sel).map(f => ({ ...f, c: 0 })), an };
}
const pt = (r, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t, m = (r.x0 + r.x1) / 2; return [a * r.x0 + (b + c) * m + e * r.x1, (a + b) * r.y0 + (c + e) * r.y1]; };

const court = k => srcLabel(k).replace(/ \(.*/, ""), nomDe = p => COURT[p] || nomPays(p), VU = 9;

/* choisir : ajoute les pastilles qui sélectionnent les ressources affichées */
export function Courants({ jeu = "energie", pays = null, n = 5, choisir = false }) {
  const [choix, poserChoix] = useState([]), [tout, deplier] = useState(false), [vise, viser] = useState(null), toile = useRef(null), bulle = useRef(null);
  const d = useMemo(() => liens({ jeu, pays, n, choix }), [jeu, pays, n, choix]);
  const sources = useMemo(() => { const t = {}; for (const f of fluxSet(jeu)?.flux || []) for (const [k, v] of Object.entries(f[2])) t[k] = (t[k] || 0) + v; return Object.entries(t).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).map(x => x[0]); }, [jeu]);
  const basculer = k => poserChoix(choix.includes(k) ? choix.filter(x => x !== k) : [...choix, k].length === sources.length ? [] : [...choix, k]);
  const quoi = choix.length ? choix.map(court).join(", ") : jeu === "mat" ? "Matériaux critiques" : "Énergie";
  const repos = d && (pays ? `Principaux fournisseurs et clients : ${nomPays(pays)}, ${quoi.toLowerCase()}` : `${quoi} : des premiers exportateurs à leurs premiers clients`) + (d.an ? `, ${d.an}` : "");
  useEffect(() => {
    if (!d?.l.length) return;
    const C = toile.current, g = C.getContext("2d"), boite = C.parentElement;
    let W, H, noeuds, rubans, grains, choisi = null, anime = false, vu = false, t0 = 0;
    function placer() {
      W = boite.clientWidth; H = C.clientHeight; const px = Math.min(2, devicePixelRatio || 1); C.width = W * px; C.height = H * px; g.setTransform(px, 0, 0, px, 0, 0);
      const large = W > 520 ? 108 : 86, nc = d.colonnes.length, trou = 9; noeuds = []; rubans = [];
      const somme = (c, cote, p) => d.l.filter(f => f.c === c && f[cote] === p).reduce((s, f) => s + f.v, 0);
      const poids = d.colonnes.map((col, i) => col.map(p => Math.max(somme(i, "a", p), somme(i - 1, "b", p))));
      const ech = Math.min(...poids.filter(q => q.length).map(q => (H - 16 - trou * (q.length - 1)) / q.reduce((s, v) => s + v, 0)));
      d.colonnes.forEach((col, i) => { const h = poids[i].map(v => Math.max(3, v * ech)); let y = (H - h.reduce((s, v) => s + v, 0) - trou * (col.length - 1)) / 2; col.forEach((p, j) => { noeuds.push({ p, i, x: large + (W - 2 * large) * i / (nc - 1), y, h: h[j], e: 0, s: 0 }); y += h[j] + trou; }); });
      for (let i = 0; i < nc; i++) {   // étiquettes d'une même colonne : jamais l'une sur l'autre
        const l = noeuds.filter(q => q.i === i); if (!l.length) continue;
        l.forEach(q => { q.ty = q.y + q.h / 2; }); for (let k = 1; k < l.length; k++) l[k].ty = Math.max(l[k].ty, l[k - 1].ty + 15);
        const x = l.at(-1).ty - (H - 7); if (x > 0) { l.at(-1).ty -= x; for (let k = l.length - 2; k >= 0; k--) l[k].ty = Math.min(l[k].ty, l[k + 1].ty - 15); }
      }
      const de = (p, c) => noeuds.find(q => q.p === p && q.i === c);
      for (const f of [...d.l].sort((x, y) => de(x.a, x.c).y - de(y.a, y.c).y || de(x.b, x.c + 1).y - de(y.b, y.c + 1).y || y.v - x.v)) {
        const A = de(f.a, f.c), B = de(f.b, f.c + 1), e = Math.max(.7, f.v * ech);
        rubans.push({ f, e, x0: A.x + 4, y0: A.y + A.s + e / 2, x1: B.x - 4, y1: B.y + B.e + e / 2, col: couleur(f.k) }); A.s += e; B.e += e;
      }
      const tot = d.l.reduce((s, f) => s + f.v, 0), N = Math.min(240, W / 3); grains = [];
      for (const r of rubans) for (let k = 0, m = Math.max(1, Math.round(N * r.f.v / tot)); k < m; k++) grains.push({ r, t: Math.random(), v: .07 + Math.random() * .07, o: (Math.random() - .5) * Math.max(0, r.e - 1.5) });
      dessiner(0);
    }
    function dessiner(dt) {
      g.clearRect(0, 0, W, H);
      for (const r of rubans) { const m = (r.x0 + r.x1) / 2; g.beginPath(); g.moveTo(r.x0, r.y0); g.bezierCurveTo(m, r.y0, m, r.y1, r.x1, r.y1); g.strokeStyle = r.col; g.lineWidth = r.e; g.globalAlpha = choisi ? choisi === r ? .62 : .07 : .27; g.stroke(); }
      g.lineCap = "round"; g.lineWidth = 1.6;
      for (const q of grains) { q.t += q.v * dt; if (q.t > 1) q.t -= 1; if (choisi && choisi !== q.r) continue; const [x, y] = pt(q.r, q.t), [x2, y2] = pt(q.r, Math.max(0, q.t - .024)); g.globalAlpha = Math.min(.95, Math.min(q.t, 1 - q.t) * 9); g.strokeStyle = q.r.col; g.beginPath(); g.moveTo(x2, y2 + q.o); g.lineTo(x, y + q.o); g.stroke(); }
      g.lineCap = "butt"; g.globalAlpha = 1; g.font = `500 ${W > 520 ? 12.5 : 11.5}px Atlas Texte, sans-serif`; g.textBaseline = "middle";
      const nc = d.colonnes.length, encre = teinte("--ink"), halo = teinte("--surface");
      for (const q of noeuds) {
        const bord = q.i === 0 ? -1 : q.i === nc - 1 ? 1 : 0; g.fillStyle = encre; g.fillRect(q.x - 1.5, q.y, 3, q.h);
        let t = nomDe(q.p); const place = W > 520 ? 98 : 76; if (bord) while (g.measureText(t).width > place) t = t.replace(/.…?$/, "…");
        g.textAlign = bord < 0 ? "right" : bord > 0 ? "left" : "center";
        if (bord) g.fillText(t, q.x + bord * 9, q.ty); else { const y = Math.max(8, q.y - 9); g.lineWidth = 4; g.strokeStyle = halo; g.strokeText(t, q.x, y); g.fillText(t, q.x, y); }
      }
    }
    const boucle = t => { if (!anime) return; dessiner(Math.min(.05, (t - t0) / 1000)); t0 = t; requestAnimationFrame(boucle); };
    const etat = () => { const v = vu && !document.hidden && !calme; if (v && !anime) { anime = true; t0 = performance.now(); requestAnimationFrame(boucle); } else if (!v) anime = false; };
    const bouger = e => {
      const b = C.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let m = null, md = 1e9;
      for (const r of rubans) { if (x < r.x0 || x > r.x1) continue; const q = pt(r, (x - r.x0) / (r.x1 - r.x0)), k = Math.abs(q[1] - y) - r.e / 2; if (k < 7 && k < md) { md = k; m = r; } }
      if (m !== choisi) { choisi = m; viser(m?.f || null); if (!anime) dessiner(0); }
      const t = bulle.current; if (m && t) { const l = t.offsetWidth || 200; t.style.left = Math.max(0, Math.min(W - l, x - l / 2)) + "px"; t.style.top = Math.max(0, y - 62) + "px"; }
    };
    const quitter = () => { choisi = null; viser(null); if (!anime) dessiner(0); };
    placer(); document.fonts?.ready.then(() => dessiner(0));
    const ro = new ResizeObserver(() => { if (boite.clientWidth !== W) placer(); }); ro.observe(boite);
    const io = new IntersectionObserver(([x]) => { vu = x.isIntersecting; etat(); }); io.observe(C);
    document.addEventListener("visibilitychange", etat); C.addEventListener("pointermove", bouger); C.addEventListener("pointerleave", quitter);
    const redessiner = suivreTheme(() => dessiner(0));
    return () => { redessiner(); anime = false; vu = false; ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", etat); C.removeEventListener("pointermove", bouger); C.removeEventListener("pointerleave", quitter); };
  }, [d]);
  if (!sources.length || !d?.l.length && !choix.length) return null;
  const resume = [...d.l].sort((x, y) => y.v - x.v).slice(0, 6).map(f => `${nomDe(f.a)} vers ${nomDe(f.b)}, ${court(f.k)} : ${fmtMd(f.v)}`).join(" ; ");
  const puces = tout ? sources : sources.filter((k, i) => i < VU || choix.includes(k));
  return <div className="courants">
    {choisir && <div className="chips compact" role="group" aria-label="Ressources affichées dans le graphique"><Puce on={!choix.length} onClick={() => poserChoix([])}>Tout</Puce>
      {puces.map(k => <Puce key={k} on={choix.includes(k)} c={couleur(k)} onClick={() => basculer(k)}><i className="pastille" />{court(k)}</Puce>)}
      {sources.length > VU + 1 && <button type="button" className="chip plus" aria-expanded={tout} onClick={() => deplier(!tout)}>{tout ? "Réduire" : `${sources.length - puces.length} autres`}</button>}</div>}
    <div className="courants-c">{!pays && <p className="sens" aria-hidden="true"><span>Origine</span><span>Destination</span></p>}<canvas ref={toile} role="img" aria-label={`${repos}. ${resume}`} />
      <div className="courants-b" ref={bulle} hidden={!vise}>{vise && <><b>{nomPays(vise.a)} → {nomPays(vise.b)}</b><span>{court(vise.k)} : {fmtMd(vise.v)}</span></>}</div></div>
    <p className="courants-l">{repos}</p></div>;
}
