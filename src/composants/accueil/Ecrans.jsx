/* Écrans du produit, recomposés avec le vrai moteur de calcul et l'entreprise fictive d'exemple. Rien n'est saisi ni enregistré ici. */
import { useMemo } from "react";
import { D, couleurRisque, fluxSet, fmt, fmtMd, nomPays, premiers, srcLabel, tradeIndex } from "../../lib/donnees.js";
import { LG } from "../../lib/langue.js";
import { useReleves } from "../../lib/cours.js";
import { EXEMPLE, POIDS, RESTRICTIONS, alternatives, bilan, choc, nettoyer, niveau, nomPassage, repartir, simuler } from "../../lib/exposition.js";
import { complet, lejour, meur } from "../../lib/scenarios.js";
import { BIBLIOTHEQUE } from "../../lib/bibliotheque.js";
import { FACTEURS, composantes } from "../../lib/constats.js";
import { Nombre } from "../base.jsx";
import { Niveau } from "../Outils.jsx";
import { Echelle } from "../Score.jsx";

/* tous les calculs de l'exemple, une seule fois */
export function useExemple(pret) {
  return useMemo(() => {
    if (!pret || !D.materiaux.length) return null;
    const d = nettoyer(EXEMPLE), b = bilan(d), m = BIBLIOTHEQUE.find(x => x.id === "chine"), r = simuler(d, complet(m.s), { series: true });
    return { d, b, c: composantes(b), pire: b.lignes[0], m, r, manque: r.lignes[0], rep: repartir(b.lignes[0], d.pays), autres: alternatives(b.lignes[0].k, d.pays, b.lignes[0].lignes.map(l => l.iso)).filter(a => !a.negoce).slice(0, 4) };
  }, [pret]);
}
const Ecran = ({ titre, children, className = "" }) => <div className={"ec " + className}><p className="ec-h"><b>{titre}</b><span>Entreprise fictive</span></p><div className="ec-c">{children}</div></div>;
const Barre = ({ v, max = 100, c }) => <span className="ba"><i style={{ width: `${Math.min(100, 100 * v / max).toFixed(1)}%`, background: c }} /></span>;
/* parts des pays fournisseurs, écrites en clair */
const Parts = ({ l }) => { const o = i => Math.max(.24, 1 - i * .19); return <div className="ep"><div className="ep-b" aria-hidden="true">{l.map(([iso, p], i) => <i key={iso} style={{ flexGrow: p, "--o": o(i) }} />)}</div><ul>{l.map(([iso, p], i) => <li key={iso} style={{ "--o": o(i) }}><span>{nomPays(iso)}</span><b>{`${fmt(p, 0)} %`}</b></li>)}</ul></div>; };

export const EcranScore = ({ x }) => <Ecran titre="Mon exposition">
  <div className="ec-s"><p className="ec-g"><b><Nombre v={x.b.score} /></b><span>sur 100</span><Niveau n={x.b.niveau} /></p><Echelle score={x.b.score} /></div>
  <dl className="ec-f">{Object.entries(FACTEURS).map(([k, f]) => <div key={k}><dt>{f.nom}</dt><dd>{`${fmt(x.c[k] * POIDS[k], 0)} sur ${fmt(100 * POIDS[k], 0)}`}</dd><Barre v={x.c[k]} c={couleurRisque(niveau(x.c[k]))} /></div>)}</dl>
</Ecran>;

export function EcranCrise({ x }) {
  const l = x.manque, n = l.niveaux, F = n.length, max = l.stockDepart || 1, W = 560, H = 210, X = t => W * t / (F - 1), Y = v => 8 + (H - 16) * (1 - v / max), vide = n.map((v, t) => [X(t).toFixed(1), Y(v).toFixed(1)]);
  return <Ecran titre={x.m.nom}>
    <p className="ec-q"><b>{`Jour ${lejour(l.tient)}`}</b><span>{`Le stock de ${l.r.nom.toLowerCase()} ne suffit plus.`}</span></p>
    <svg className="ec-v" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Le stock de ${l.r.nom.toLowerCase()} passe de ${fmt(max, 0)} jours à zéro au jour ${lejour(l.tient)}.`}>
      {[0, .5, 1].map(k => <line key={k} x1="0" x2={W} y1={Y(k * max)} y2={Y(k * max)} stroke="var(--rule)" />)}
      <rect x={X(l.tient)} y="8" width={W - X(l.tient)} height={H - 16} fill="var(--danger)" opacity=".09" />
      <path d={`M${vide.map(p => p.join()).join("L")}L${W},${Y(0)}L0,${Y(0)}Z`} fill="var(--accent)" opacity=".13" /><path className="ec-l" pathLength="100" d={`M${vide.map(p => p.join()).join("L")}`} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinejoin="round" />
      <line x1={X(l.tient)} x2={X(l.tient)} y1="8" y2={H - 8} stroke="var(--danger)" strokeWidth="2" strokeDasharray="5 5" />
    </svg>
    <p className="ec-x"><span>Jour 1</span><span>{`Jour ${fmt(F, 0)}`}</span></p>
    <dl className="ec-d"><div><dt>Stock au départ</dt><dd>{`${fmt(max, 0)} jours`}</dd></div><div><dt>Livraisons manquantes</dt><dd>{`${fmt(l.manque, 0)} jours`}</dd></div><div><dt>Part des livraisons perdue</dt><dd>{`${fmt(l.perdu, 0)} %`}</dd></div></dl>
  </Ecran>;
}
export const EcranAutres = ({ x }) => <Ecran titre={`${x.pire.r.nom} : d’autres pays producteurs`}>
  <table className="ec-t"><thead><tr><th scope="col">Pays</th><th scope="col">Note sur 100</th><th scope="col">Part mondiale</th></tr></thead><tbody>{x.autres.map(a => <tr key={a.iso}><th scope="row">{nomPays(a.iso)}</th><td><b>{a.score}</b><Barre v={a.score} c="var(--accent)" /></td><td>{`${fmt(a.capacite, 0)} %`}</td></tr>)}</tbody></table>
  {x.rep && <div className="ec-r"><div><p>Aujourd’hui <Niveau n={x.rep.avant.niveau} score={x.rep.avant.score} /></p><Parts l={x.rep.avant.lignes.map(l => [l.iso, l.part])} /></div><div><p>Répartition à étudier <Niveau n={x.rep.apres.niveau} score={x.rep.apres.score} /></p><Parts l={x.rep.fournisseurs} /></div></div>}
</Ecran>;
export function EcranAlertes({ x }) {
  const prix = useReleves(), mesures = x.d.intrants.flatMap(i => i.fournisseurs.map(([iso]) => [iso, i.k, RESTRICTIONS[`${iso}|${i.k}`]])).filter(m => m[2] && !m[2][2]).slice(0, 3);
  return <Ecran titre="Alertes">
    <p className="ec-st">Prix publiés</p><ul className="ec-p">{(prix || []).slice(0, 4).map(p => <li key={p.nom}><b>{p.nom}</b><span>{p.prix}</span><em className={p.sens}>{p.var}</em></li>)}</ul>
    <p className="ec-st">Restrictions d’exportation connues</p><ul className="ec-m">{mesures.map(([iso, k, r]) => <li key={iso + k}><Niveau n={r[0]} /><div><b>{`${nomPays(iso)}, ${srcLabel(k).toLowerCase()}`}</b><span>{r[1]}</span></div></li>)}</ul>
  </Ecran>;
}
export const PageRapport = ({ sizes }) => <img src={`assets/img/accueil/rapport-${LG}.webp`} sizes={sizes} width="1240" height="1754" loading="lazy" decoding="async" alt="Première page du rapport d’une entreprise fictive : synthèse, score de 0 à 100 et tableau des achats." />;

/* ---------- Étapes ---------- */
export const TableAchats = ({ x }) => <table className="ec-t et-t"><thead><tr><th scope="col">Achat</th><th scope="col">Dépense par an</th><th scope="col">Stock</th><th scope="col">Pays fournisseurs</th></tr></thead><tbody>{x.d.intrants.slice(0, 5).map(i => { const l = x.b.lignes.find(y => y.id === i.id); return <tr key={i.id}><th scope="row">{l.r.nom}</th><td>{meur(i.depense)}</td><td>{`${i.stock} jours`}</td><td>{i.fournisseurs.map(f => nomPays(f[0])).join(", ")}</td></tr>; })}</tbody></table>;
export const Dependances = ({ x }) => <div className="et-d">{[["Pays", x.b.pays.map(p => [p.iso, nomPays(p.iso), p.depense])], ["Détroits et canaux", x.b.passages.map(p => [p.nom, nomPassage(p.nom), p.depense])]].map(([t, l]) => <div key={t}><p>{t}</p><ul>{l.slice(0, 4).map(([k, n, v]) => <li key={k}><span>{n}</span><b>{meur(v)}</b><Barre v={v} max={Math.max(x.b.pays[0].depense, x.b.passages[0].depense)} c="var(--accent)" /></li>)}</ul></div>)}</div>;
export const Decision = ({ x }) => x.rep && <div className="et-c"><p><b>{x.pire.r.nom}</b>{` : la note passerait de ${x.rep.avant.score} à ${x.rep.apres.score} sur 100.`}</p><div><span>Aujourd’hui</span><Parts l={x.rep.avant.lignes.map(l => [l.iso, l.part])} /></div><div><span>Répartition à étudier</span><Parts l={x.rep.fournisseurs} /></div></div>;

/* ---------- Données du marché ---------- */
const GRANDS = ["Détroit d’Ormuz", "Détroit de Malacca", "Canal de Suez", "Bab el-Mandeb", "Canal de Panama", "Bosphore et Dardanelles"];
export function useMarche(pret) {
  return useMemo(() => {
    const F = pret && fluxSet(); if (!F) return null;
    const t = tradeIndex(), parSource = {}; F.flux.forEach(([, , p]) => Object.entries(p).forEach(([k, v]) => { parSource[k] = (parSource[k] || 0) + v; }));
    const passages = GRANDS.map(p => { const c = choc({ passages: [p] }); return [p, c.perdu + c.retarde]; }).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
    return { total: t.total, passages, sources: premiers(parSource, 5), exportateurs: Object.values(t.idx).sort((a, b) => b.exp - a.exp).slice(0, 5) };
  }, [pret]);
}
export const Lignes = ({ l, max, c = "var(--accent)" }) => <ul className="li">{l.map(([k, n, v, coul]) => <li key={k}><span>{n}</span><b>{fmtMd(v)}</b><Barre v={v} max={max ?? l[0][2]} c={coul || c} /></li>)}</ul>;
export function Cours() { const l = useReleves(); return <ul className="co">{(l || []).slice(0, 5).map(p => <li key={p.nom}><span>{p.nom}</span><b>{p.prix}</b><em className={p.sens}>{p.var}</em></li>)}</ul>; }
