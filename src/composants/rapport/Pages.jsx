/* Rapport : le document en pages A4 de 794 × 1123 px (96 points par pouce), les mêmes à l'écran, à l'impression et dans le PDF (lib/pdf.js).
   1. chaque chapitre est rendu une fois, invisible, à la largeur utile, et ses blocs sont mesurés ;
   2. lib/paginer.js les répartit ; 3. les pages affichent les blocs ou leurs morceaux.
   Un chapitre inchangé garde ses pages : modifier le commentaire ne recompose que lui. */
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { paginer } from "../../lib/paginer.js";
import { Bloc, Bref, Numeros, commentaire, listes, sommaire } from "./Document.jsx";
import { Couverture, Dos, INTERCALAIRES, Intercalaire } from "./Photos.jsx";

const HAUTEUR = 978;   /* hauteur utile : .pg moins les marges de .pgc (styles/rapport-pages.css) */

/* ---------- Mesurer ---------- */
/* nu : le titre est sur l'intercalaire */
const blocsDe = c => c.nu ? c.blocs : [{ t: "h2", id: c.id, n: c.n, titre: c.titre }, ...c.blocs];
/* position, dans le texte d'un paragraphe, du premier caractère de sa ligne n° l */
function debutLigne(el, l, lh) {
  const N = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange(); let L = 0;
  while (w.nextNode()) { N.push([w.currentNode, L]); L += w.currentNode.length; }
  const haut = p => { for (; p < L; p++) { const [n, d] = N.findLast(x => x[1] <= p); r.setStart(n, p - d); r.setEnd(n, p - d + 1); const q = r.getClientRects(); if (q.length) return q[q.length - 1].top; } return Infinity; };
  const seuil = haut(0) + (l - .5) * lh; let a = 0, b = L; while (a < b) { const m = a + b >> 1; if (haut(m) >= seuil) b = m; else a = m + 1; } return a;
}
function mesurer(el, x, suivant) {
  const r = el.getBoundingClientRect(), cs = getComputedStyle(el), titre = x.t === "h" || x.t === "h2", deuxPoints = x.t === "p" && /:\s*$/.test(x.texte || x.fort);
  const o = { genre: titre ? "titre" : x.t === "fig" || x.t === "duo" ? "figure" : "texte", mt: parseFloat(cs.marginTop), mb: parseFloat(cs.marginBottom), n: 1, min: 1, part: () => r.height, colle: titre || x.t === "carte" || deuxPoints, lie: deuxPoints || titre && suivant?.t === "carte", fin: x.t === "avis" };
  if (x.t === "p") { const lh = parseFloat(cs.lineHeight), n = Math.round(r.height / lh); if (n >= 4) Object.assign(o, { n, min: 2, part: (a, b) => (b - a) * lh, lh }); }
  const U = x.t === "tab" && x.lignes.length > 6 ? el.querySelectorAll("tbody > tr") : x.t === "liste" ? el.children : x.t === "presse" ? el.querySelectorAll("li") : [];
  if (U.length > 1) {
    const R = [...U].map(u => u.getBoundingClientRect()), z = R.length, tete = R[0].top - r.top, queue = r.bottom - R[z - 1].bottom;
    Object.assign(o, { n: z, min: x.t === "tab" ? 3 : 1, part: (a, b) => tete + R[b - 1].bottom - R[a].top + (b === z ? queue : 2) });
    if (x.t === "tab") o.cols = [...el.querySelectorAll("thead th")].map(h => h.getBoundingClientRect().width);
  }
  return o;
}
function composer(boite, c) {
  const X = blocsDe(c), E = [...boite.children].map(w => w.firstElementChild), m = E.map((e, i) => mesurer(e, X[i], X[i + 1]));
  return paginer(m, HAUTEUR).map(p => p.map(({ i, a, b }) => {
    const x = X[i], o = m[i]; if (o.n < 2 || !a && b === o.n) return { x, cle: i, serre: o.part(0, o.n) > HAUTEUR };
    return x.t === "p" ? { x, cle: i, coupe: [a ? debutLigne(E[i], a, o.lh) : 0, b < o.n ? debutLigne(E[i], b, o.lh) : Infinity] } : { x, cle: i, m: { a, b }, cols: o.cols };
  }));
}

/* ---------- Pages ---------- */
const Corps = ({ l, M }) => l.map(f => <div className={"bl b-" + f.x.t} key={f.cle}><Bloc x={f.x} M={M} m={f.m} coupe={f.coupe} cols={f.cols} /></div>);
const Texte = memo(({ no, l, M, nom, partie, c }) => <section className="pg" data-page={no}><div className={"pgc c-" + c + (l[0].serre ? " serre" : "")}><Corps l={l} M={M} /></div><Pied {...{ no, nom, partie }} /></section>);
const Pied = ({ no, nom, partie }) => <p className="pg-p"><span><b>{nom}</b>{partie && <span>{partie}</span>}</span><span>{no}</span></p>;
const Photo = ({ no, children }) => <section className="pg pg-ph" data-page={no}>{children}</section>;

/* polices : la mesure attend les deux familles, et recommence si une variante arrive plus tard */
function usePolices() {
  const [n, poser] = useState(0);
  useEffect(() => {
    let la = true; const F = document.fonts, plus = () => la && poser(v => v + 1);
    Promise.race([Promise.all(['400 16px "Atlas Texte"', '600 16px "Atlas Texte"', '500 20px "Atlas Texte"'].flatMap(p => [F.load(p, "Aé"), F.load(p, "ł₂")])), new Promise(r => setTimeout(r, 1500))]).catch(() => 0).then(() => { plus(); F.addEventListener("loadingdone", plus); });
    return () => { la = false; F.removeEventListener("loadingdone", plus); };
  }, []);
  return n;
}
export const Pages = memo(function Pages({ R, M, b, com, nom, mois, exemple, infos, visible }) {
  const polices = usePolices(), cache = useRef(new Map()), mesure = useRef(null), [, refaire] = useState(0), avant = useRef(null);
  const C = useMemo(() => R.chapitres.map(c => ({ ...c, nu: !!INTERCALAIRES[c.id] })), [R]);
  const k = useMemo(() => commentaire(com), [com]);
  const devant = useMemo(() => { const [s, ...suite] = C; return { som: sommaire([{ id: "rp-figures", titre: "Liste des figures et des tableaux", blocs: [] }, { id: "rp-bref", titre: "En bref", blocs: [] }, s, ...(k ? [k] : []), ...suite]), lis: listes(R) }; }, [C, R, !!k]);
  const T = [devant.som, devant.lis, C[0], ...(k ? [k] : []), ...C.slice(1)], vu = useRef(polices);
  if (vu.current !== polices) { vu.current = polices; cache.current.clear(); }
  const reste = polices ? T.filter(c => !cache.current.has(c)) : [];
  useLayoutEffect(() => {
    if (!reste.length) return;
    reste.forEach((c, i) => cache.current.set(c, composer(mesure.current.children[i], c)));
    for (const c of cache.current.keys()) if (!T.includes(c)) cache.current.delete(c);
    refaire(v => v + 1);
  });
  const doc = useMemo(() => {
    if (!polices || reste.length) return avant.current;
    const P = [], N = {}, ajouter = p => { P.push(p); return P.length; };
    const chapitre = c => cache.current.get(c).forEach((l, i) => { const no = ajouter({ genre: "texte", c, l, i }); l.forEach(({ x, m }) => { if (x.t === "h" || x.t === "h2") N[x.id] = no; else if (x.t === "fig") N["fig-" + x.cle] = no; else if (x.t === "duo") x.l.forEach(f => { N["fig-" + f.cle] = no; }); else if (x.t === "tab" && !m?.a) N["tab-" + x.cle] = no; }); });
    ajouter({ genre: "couverture" }); chapitre(devant.som); chapitre(devant.lis); N["rp-bref"] = ajouter({ genre: "bref" }); chapitre(C[0]); if (k) chapitre(k);
    C.slice(1).forEach(c => { const i = INTERCALAIRES[c.id]; if (i) N[c.id] = ajouter({ genre: "inter", c, i, compagnon: C.find(y => y.id === i.avec) }); chapitre(c); });
    ajouter({ genre: "dos" }); return avant.current = { P, N, M, b, R };
  }, [polices, reste.length, C, k, devant]);
  return <>
    {reste.length > 0 && <div className="pg-mesure" ref={mesure} aria-hidden="true" inert>{reste.map(c => <div className={"pgc c-" + c.id} key={c.id}><Corps l={blocsDe(c).map((x, cle) => ({ x, cle }))} M={M} /></div>)}</div>}
    {!doc && visible && <p className="attente" role="status"><i className="voyant" />Composition des pages…</p>}
    {doc && <Numeros value={doc.N}><div className="rp-doc" data-pret={reste.length ? undefined : ""}>{doc.P.map((p, i) => { const no = i + 1, cle = p.c ? `${p.genre}-${p.c.id}-${p.i?.phrase ? "" : p.i}` : p.genre;
      return p.genre === "texte" ? <Texte key={cle} no={no} l={p.l} M={doc.M} nom={nom} partie={(p.c.n > 0 ? `${p.c.n}. ` : "") + (p.c.pied || p.c.titre)} c={p.c.id} />
        : p.genre === "bref" ? <section key={cle} className="pg" data-page={no}><Bref R={doc.R} b={doc.b} infos={infos} /><Pied no={no} nom={nom} partie="En bref" /></section>
        : <Photo key={cle} no={no}>{p.genre === "inter" ? <Intercalaire c={p.c} i={p.i} compagnon={p.compagnon} /> : p.genre === "dos" ? <Dos /> : <Couverture {...{ nom, mois, exemple }} />}</Photo>; })}</div></Numeros>}
  </>;
});
