/* Schéma « achats → fournisseurs → usine → mine » : largeur d'un ruban = dépense. Même information en tableau, et en liste sur petit écran. */
import { useEffect, useMemo, useRef, useState } from "react";
import { couleur, couleurRisque, nomPays } from "../lib/donnees.js";
import { risquePays } from "../lib/exposition.js";
import { me, pc } from "../lib/constats.js";
import { aLaMine, raffineur } from "../lib/amont.js";
import { MOTS } from "../lib/points.js";
import { Segments } from "./base.jsx";
import { Confiance, Trajet, finDe, usineDe, valeur } from "./DepCommun.jsx";

export const SANS = "@sans", INCONNU = "@inconnu", HORS = "@hors", AUTRES = "@autres", MAX = 11, HB = 35, LARG = 9;
/* v : part des dépenses du dossier, en % */
export function brins(A) {
  return A.achats.flatMap(x => x.chaines.map((c, i) => ({ id: x.id + c.iso + i, k: x.k, nom: x.r.nom, c, v: 100 * A.poids(x) / A.T * c.part / 100, col: [x.k, c.iso, raffineur(c) || (x.sansObjet ? HORS : SANS), c.mine || (x.sansObjet ? HORS : INCONNU)] }))).filter(b => b.v > 0).sort((a, b) => b.v - a.v);
}
export const nomNoeud = (i, k, noms) => k === AUTRES ? i ? "Autres pays" : "Autres achats" : k === SANS ? "Sans usine connue" : k === INCONNU ? "Origine inconnue" : k === HORS ? "Non remonté" : i ? nomPays(k) : noms[k];
const touche = (s, b) => s.t === "achat" ? b.k === s.k : s.t === "pays" ? b.c.suite.includes(s.k) : b.col[s.i] === s.k;
const couper = (s, n) => s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s;

export function placer(B, W, marge) {
  const somme = l => l.reduce((s, b) => s + b.v, 0), V = somme(B) || 1;
  const grands = [0, 1, 2, 3].map(i => { const t = {}; B.forEach(b => { t[b.col[i]] = (t[b.col[i]] || 0) + b.v; }); const l = Object.entries(t).sort((a, b) => b[1] - a[1]); return l.length <= MAX + 1 ? null : new Set([...l.slice(0, MAX).map(x => x[0]), INCONNU, SANS, HORS]); });
  /* rubans regroupés par quatre étapes affichées */
  const m = new Map(); for (const b of B) { const n = b.col.map((k, i) => grands[i] && !grands[i].has(k) ? AUTRES : k), cle = n.join(); const o = m.get(cle) || { cle, n, v: 0, k: b.k, brins: [] }; o.v += b.v; o.brins.push(b); m.set(cle, o); }
  const ech = 330 / V, L = [...m.values()].map(l => ({ ...l, h: Math.max(.8, l.v * ech) }));
  const col = [0, 1, 2, 3].map(i => { const t = new Map(); L.forEach(l => { const o = t.get(l.n[i]) || { k: l.n[i], i, h: 0, v: 0, l: [] }; o.h += l.h; o.v += l.v; o.l.push(l); t.set(l.n[i], o); }); return [...t.values()].sort((a, b) => b.v - a.v); });
  const place = o => Math.max(o.h, HB), haut = c => c.reduce((s, o) => s + place(o) + 6, -6), H = Math.max(...col.map(haut));
  const poser = c => { const vide = (H - haut(c)) / c.length; let y = vide / 2; c.forEach(o => { o.y = y + (place(o) - o.h) / 2; o.c = o.y + o.h / 2; y += place(o) + 6 + vide; }); };
  col.forEach(poser); const N = col.map(c => new Map(c.map(o => [o.k, o]))), bas = o => o.k[0] === "@" ? 1e5 : 0;
  const trier = (i, j) => { col[i].forEach(o => { o.b = bas(o) + o.l.reduce((s, l) => s + N[j].get(l.n[j]).c * l.h, 0) / o.h; }); col[i].sort((a, b) => a.b - b.b); poser(col[i]); };
  for (let t = 0; t < 4; t++) { trier(1, 0); trier(2, 1); trier(3, 2); trier(2, 3); trier(1, 2); trier(0, 1); }
  /* place de chaque ruban le long du nœud : à gauche selon l'étape d'avant, à droite selon celle d'après */
  const cale = (i, j, cle) => col[i].forEach(o => { let q = o.y; [...o.l].sort((a, b) => N[j].get(a.n[j]).c - N[j].get(b.n[j]).c || a.cle.localeCompare(b.cle)).forEach(l => { l[cle] = q + l.h / 2; q += l.h; }); });
  cale(0, 1, "s0"); cale(1, 0, "e1"); cale(1, 2, "s1"); cale(2, 1, "e2"); cale(2, 3, "s2"); cale(3, 2, "e3");
  const X = [0, 1, 2, 3].map(i => marge + i * (W - 2 * marge - LARG) / 3), arc = (x0, y0, x1, y1) => { const x = (x0 + x1) / 2; return `M${x0},${y0.toFixed(1)}C${x},${y0.toFixed(1)} ${x},${y1.toFixed(1)} ${x1},${y1.toFixed(1)}`; };
  L.forEach(l => { l.p = [0, 1, 2].map(i => arc(X[i] + LARG, l["s" + i], X[i + 1], l["e" + (i + 1)])); });
  return { L: L.sort((a, b) => b.h - a.h), col, H, X, V };
}
export const TETES = ["Vos achats", "Pays fournisseurs", "Usine de raffinage", "Mine ou puits"];

/* ce que montre la sélection, en toutes lettres */
function Detail({ A, B, s, noms }) {
  if (s?.t === "rien") return null;
  if (!s) return <p className="dp-detail faint">Choisissez un achat ou un pays pour suivre tout son chemin. Au clavier : flèches pour parcourir le schéma, Entrée pour garder, Échap pour effacer.</p>;
  const l = B.filter(b => touche(s, b)), v = l.reduce((t, b) => t + b.v, 0), direct = l.filter(b => b.c.iso === s.k).reduce((t, b) => t + b.v, 0), g = (f, n) => { const t = {}; l.forEach(b => { const c = f(b); if (c) t[c] = (t[c] || 0) + b.v; }); return Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, n).map(([c, x]) => `${c} ${pc(100 * x / (v || 1))}`).join(", "); };
  if (s.t === "achat") return <p className="dp-detail"><b>{noms[s.k]}</b><span>{valeur(A, v)}</span><span>{`Origines estimées : ${g(b => finDe(b.c), 5)}`}</span></p>;
  if (s.t === "pays") return <p className="dp-detail"><b>{nomPays(s.k)}</b><span>{`${valeur(A, v)} de vos dépenses passent par ce pays, dont ${direct >= .05 ? pc(direct) : "0\u00a0%"} en achat direct.`}</span><span>{`Par : ${g(b => `${b.nom} (${nomPays(b.c.iso)})`, 4)}`}</span></p>;
  return <p className="dp-detail"><b>{nomNoeud(s.i, s.k, noms)}</b><span>{valeur(A, v)}</span><span>{g(b => `${b.nom} (${nomPays(b.c.iso)})`, 5)}</span></p>;
}
function Dessin({ A, B, W, s, choisir, acheteur, noms }) {
  const marge = W > 900 ? 172 : 132, G = useMemo(() => placer(B, W, marge), [B, W, marge]), [vol, survoler] = useState(null), [ici, aller] = useState(null), vu = vol || s, hy = 30, boite = useRef(null);
  const selDe = o => o.k === AUTRES || o.k[0] === "@" ? { t: "noeud", i: o.i, k: o.k } : o.i ? { t: "pays", k: o.k } : { t: "achat", k: o.k }, meme = (a, b) => a && b && a.t === b.t && a.k === b.k && a.i === b.i;
  /* part d’un ruban qui suit la sélection : seule cette part est mise en évidence */
  const suit = l => !vu ? 0 : vu.t === "noeud" ? +(l.n[vu.i] === vu.k) : l.brins.reduce((t, b) => t + (touche(vu, b) ? b.v : 0), 0) / (l.v || 1), allume = l => suit(l) > 0;
  const garder = x => choisir(meme(s, x) ? null : x), ev = x => ({ onPointerEnter: e => e.pointerType === "mouse" && !s && survoler(x), onPointerLeave: () => !ici && survoler(null), onClick: () => garder(x) });
  const clavier = e => {
    if (e.key === "Escape") { choisir(null); survoler(null); aller(null); return; }
    if (["Enter", " "].includes(e.key) && ici) { e.preventDefault(); garder(selDe(G.col[ici[0]][ici[1]])); return; }
    if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault(); let [i, j] = ici || [0, -1];
    if (e.key === "ArrowDown" || !ici) j = (j + 1) % G.col[i].length; else if (e.key === "ArrowUp") j = (j - 1 + G.col[i].length) % G.col[i].length;
    else { const c = G.col[i][j].c; i = Math.max(0, Math.min(3, i + (e.key === "ArrowRight" ? 1 : -1))); j = G.col[i].reduce((m, o, n) => Math.abs(o.c - c) < Math.abs(G.col[i][m].c - c) ? n : m, 0); }
    aller([i, j]); survoler(selDe(G.col[i][j]));
  };
  useEffect(() => { aller(null); survoler(null); }, [G]);
  const nx = i => i === 1 || i === 2 ? W > 900 ? 24 : 17 : W > 900 ? 20 : 15;
  return <><div className="dp-svg" ref={boite} tabIndex={0} role="group" aria-label="Schéma de vos achats jusqu’à la mine. Flèches pour parcourir les étapes ; le détail est écrit sous le schéma. Le tableau contient la même information." onKeyDown={clavier} onBlur={() => { survoler(null); aller(null); }}>
    <svg width={W} height={G.H + hy + 6} viewBox={`0 0 ${W} ${G.H + hy + 6}`} className={vu ? "actif" : ""}>
      <defs><pattern id="dp-hach" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="var(--surface)" /><path d="M0 0V6" stroke="var(--neutre)" strokeWidth="3" /></pattern></defs>
      {TETES.map((t, i) => <text key={t} className="dp-t" x={i === 0 ? 0 : i === 3 ? W : G.X[i]} y="12" textAnchor={i === 3 ? "end" : "start"}>{t}</text>)}
      <g transform={`translate(0 ${hy})`}>
        {G.L.map(l => { const q = suit(l); return <g key={l.cle} className="rb" style={{ "--c": couleur(l.k) }} {...ev(l.n[0] === AUTRES ? { t: "noeud", i: 0, k: AUTRES } : { t: "achat", k: l.k })}>{l.p.map((p, i) => <path key={i} d={p} strokeWidth={l.h} className={i === 2 && l.n[3] === INCONNU ? "inc" : ""} />)}{q > 0 && l.p.map((p, i) => <path key={"v" + i} d={p} strokeWidth={Math.max(.8, l.h * q)} className={i === 2 && l.n[3] === INCONNU ? "vif inc" : "vif"} />)}</g>; })}
        {G.col.map((c, i) => c.map((o, j) => {
          const x = G.X[i], sel = selDe(o), spec = o.k[0] === "@", n = i && !spec ? Math.max(...o.l.map(l => risquePays(o.k, i === 3 ? aLaMine(l.k) : l.k, acheteur).n)) : 0, on = vu && o.l.some(allume), g = i === 0, nom = nomNoeud(i, o.k, noms), tx = g ? x - 9 : x + LARG + 8;
          return <g key={o.k} className={"nd" + (on ? " on" : "") + (ici?.[0] === i && ici[1] === j ? " ici" : "")} {...ev(sel)}>
            <rect x={x} y={o.y} width={LARG} height={Math.max(2, o.h)} rx={Math.min(3, o.h / 2)} fill={o.k === INCONNU ? "url(#dp-hach)" : spec ? "var(--neutre)" : i ? couleurRisque(n) : couleur(o.k)} stroke={o.k === INCONNU ? "var(--neutre)" : "none"} />
            <rect className="cible" x={g ? 0 : x - 4} y={o.c - HB / 2} width={marge} height={HB} rx="6" />
            <text x={tx} y={o.c - 2} textAnchor={g ? "end" : "start"} className={i === 1 || i === 2 ? "mil" : ""}><title>{nom}</title>{couper(nom, nx(i))}<tspan className="dp-v" x={tx} dy="15">{(A.total ? me(A.total * o.v / 100) : pc(o.v)) + (n > 1 ? `, risque ${MOTS[n]}` : "")}</tspan></text>
          </g>; }))}
      </g>
    </svg></div>
    <div aria-live="polite"><Detail A={A} B={B} s={vu} noms={noms} /></div></>;
}
function Tableau({ A, B }) {
  const [tout, voir] = useState(false), l = tout ? B : B.slice(0, 15), reste = B.slice(15).reduce((s, b) => s + b.v, 0);
  return <><div className="table-wrap" tabIndex={0} role="region" aria-label="Chemins estimés, de vos achats à la mine"><table className="data dp-tab"><thead><tr><th scope="col">Achat</th><th scope="col">Fournisseur</th><th scope="col">Usine</th><th scope="col">Mine ou puits</th><th scope="col" className="num">{A.total ? "Dépense par an" : "Part"}</th><th scope="col" className="num">Part de l’achat</th><th scope="col">Confiance</th></tr></thead>
    <tbody>{l.map(b => <tr key={b.id}><th scope="row">{b.nom}</th><td>{nomPays(b.c.iso)}</td><td>{b.col[2] === HORS ? "Non remonté" : usineDe(b.c)}</td><td>{b.col[3] === HORS ? "Non remonté" : finDe(b.c)}</td><td className="num">{A.total ? me(A.total * b.v / 100) : pc(b.v)}</td><td className="num">{pc(b.c.part)}</td><td>{b.col[3] === HORS ? "Sans objet" : <Confiance n={b.c.conf} hyp={b.c.hyp} />}</td></tr>)}</tbody></table></div>
    {B.length > 15 && <p className="dp-plus"><button type="button" className="btn mini" aria-expanded={tout} onClick={() => voir(!tout)}>{tout ? "Réduire le tableau" : `Voir les ${B.length} chemins`}</button>{!tout && <span>{`Les lignes masquées pèsent ${pc(reste)} de vos dépenses.`}</span>}</p>}</>;
}
function Liste({ A, B }) {
  const [tout, voir] = useState(false), l = tout ? B : B.slice(0, 8), m = B[0]?.v || 1;
  return <><ol className="dp-liste">{l.map(b => <li key={b.id}><p><b>{b.nom}</b><b>{A.total ? me(A.total * b.v / 100) : pc(b.v)}</b></p>{b.col[3] === HORS ? <span className="dp-traj">{`${nomPays(b.c.iso)}, non remonté`}</span> : <Trajet c={b.c} />}<span className="track" style={{ "--c": couleur(b.k) }}><i style={{ width: `${(100 * b.v / m).toFixed(1)}%` }} /></span>{b.col[3] !== HORS && <Confiance n={b.c.conf} hyp={b.c.hyp} />}</li>)}</ol>
    {B.length > 8 && <button type="button" className="btn mini" aria-expanded={tout} onClick={() => voir(!tout)}>{tout ? "Réduire la liste" : `Voir les ${B.length} chemins`}</button>}</>;
}
export function Schema({ A, acheteur, s, choisir }) {
  const B = useMemo(() => brins(A), [A]), noms = Object.fromEntries(A.achats.map(x => [x.k, x.r.nom])), e = useRef(null), [W, mesurer] = useState(0), [vue, voir] = useState("schema"), etroit = W < 760, filtre = s && s.t !== "noeud" ? B.filter(b => touche(s, b)) : B;
  useEffect(() => { const o = new ResizeObserver(([x]) => mesurer(Math.floor(x.contentRect.width))); o.observe(e.current); return () => o.disconnect(); }, []);
  /* un achat ou un pays retiré du dossier ne reste pas choisi */
  useEffect(() => { if (s && !B.some(b => touche(s, b))) choisir(null); }, [B]);
  const pays = A.pays.filter(p => p.reel >= .1).map(p => [p.iso, nomPays(p.iso)]).sort((a, b) => a[1].localeCompare(b[1], "fr"));
  return <section className="bande"><div className="card dp-carte" id="schema">
    <div className="dp-h"><h2 id="t-sch">De vos achats jusqu’à la mine</h2>
      <Segments label="Présentation" options={etroit ? [["schema", "Liste"], ["tableau", "Tableau"]] : [["schema", "Schéma"], ["tableau", "Tableau"]]} valeur={vue} onChoix={voir} /></div>
    <p className="aide-s">La chaîne entière en un coup d’œil : votre achat, le pays qui vous vend, l’usine, puis la mine ou le puits. Quand plusieurs rubans se rejoignent à droite, des fournisseurs différents dépendent du même pays.</p>
    <p className="dp-choix"><label><span>Suivre un achat ou un pays</span><select className="field" value={s && s.t !== "noeud" ? s.t + ":" + s.k : ""} onChange={x => { const [t, k] = x.target.value.split(":"); choisir(k ? { t, k } : null); }}><option value="">Tout le dossier</option>
      <optgroup label="Achats">{A.achats.map(x => <option key={x.id} value={"achat:" + x.k}>{x.r.nom}</option>)}</optgroup><optgroup label="Pays">{pays.map(([k, n]) => <option key={k} value={"pays:" + k}>{n}</option>)}</optgroup></select></label>{s && <button type="button" className="linkish" onClick={() => choisir(null)}>Tout montrer</button>}</p>
    <div ref={e}>{W > 0 && (vue === "tableau" ? <Tableau A={A} B={filtre} /> : etroit ? <><Detail A={A} B={B} s={s || { t: "rien" }} noms={noms} /><Liste A={A} B={filtre} /></> : <Dessin A={A} B={B} W={W} s={s} choisir={choisir} acheteur={acheteur} noms={noms} />)}</div>
    <p className="src-note">{etroit || vue === "tableau" ? "" : "Largeur d’un ruban : dépense par an. Couleur d’un ruban : l’achat. Couleur d’une étape : risque du pays. Hachures : origine inconnue. "}Moyennes par pays estimées à partir de statistiques mondiales. Votre fournisseur peut s’approvisionner autrement que la moyenne de son pays.</p>
  </div></section>;
}
