/* Rapport : la mise en page des blocs composés par lib/redaction.js (titres, paragraphes, figures, tableaux, listes). */
import { nomPays } from "../../lib/donnees.js";
import { Lien } from "../base.jsx";
import { Niveau } from "../Outils.jsx";
import { Echelle } from "../Score.jsx";
import { Dessin } from "./Figures.jsx";

/* espaces insécables : ponctuation double, guillemets, nombre et unité */
const fin = s => typeof s === "string" ? s.replace(/ (?=[:;?!»%])/g, "\u00a0").replace(/« /g, "«\u00a0").replace(/(\d) (?=M€|k€|Md|jours?|days?|días?|points?|puntos?)/g, "$1\u00a0") : s;

const Figure = ({ f, M }) => <figure className={"rp-fig g-" + f.genre} id={"fig-" + f.cle}><figcaption><b>{`Figure ${f.n}.`}</b> {fin(f.titre)}</figcaption><p className="lec">{fin(f.lecture)}</p>
  <div className="des"><Dessin genre={f.genre} x={f.donnees} cle={f.cle} M={M} /></div><p className="sou">{`Source : ${f.source}.`}</p></figure>;
function Cellule({ c }) {
  if (c == null || typeof c !== "object") return fin(c);
  if (c.niveau) return <Niveau n={c.niveau} score={c.score} />;
  if (c.fort) return <>{fin(c.fort)}{c.sous && <small>{c.sous}</small>}</>;
  return <>{fin(c.texte)} <Lien href={c.url}>{c.lien}</Lien></>;
}
function Tableau({ x }) {
  const num = x.colonnes.map(Array.isArray), n = x.colonnes.length;
  return <div className={"rp-tab" + (x.lignes.length <= 8 ? " court" : "")} id={"tab-" + x.cle}><p className="cap" id={"cap-" + x.cle}><b>{`Tableau ${x.n}.`}</b> {fin(x.titre)}</p>
    <div className="table-wrap" tabIndex={0} role="region" aria-labelledby={"cap-" + x.cle}><table className={"data" + (n > 6 ? " dense" : "")} style={{ "--min": `${n * 104}px` }}><thead><tr>{x.colonnes.map((c, i) => <th key={i} scope="col" className={num[i] ? "num" : ""}>{num[i] ? c[0] : c}</th>)}</tr></thead>
      <tbody>{x.lignes.map((l, i) => <tr key={i}>{l.map((c, j) => c?.fort ? <th key={j} scope="row"><Cellule c={c} /></th> : <td key={j} className={num[j] ? "num" : ""}><Cellule c={c} /></td>)}</tr>)}</tbody></table></div>
    {x.note && <p className="lec">{fin(x.note)}</p>}</div>;
}
const Presse = ({ x }) => <><ul className="rp-presse">{x.l.map(e => <li key={e.url}><Lien href={e.url} lang={e.langue}>{e.titre}</Lien><small>{`${e.source}, ${e.date}. Concerne : ${e.sujets}.`}</small></li>)}</ul>{x.total > x.l.length && <p className="lec">{`Les ${x.l.length} titres les plus proches de vos achats, sur ${x.total} relevés.`}</p>}</>;
const Carte = ({ x }) => <div className="rp-carte"><p className="no"><b>{x.score}</b><span>sur 100</span><Niveau n={x.niveau} /></p><dl>{x.l.map(([n, v]) => <div key={n}><dt>{n}</dt><dd>{v}</dd></div>)}</dl></div>;
function Bloc({ x, M }) {
  switch (x.t) {
    case "h": return <h3 id={x.id}>{fin(x.titre)}</h3>;
    case "p": return <p className="arg"><strong>{fin(x.fort)}</strong> {fin(x.texte)}</p>;
    case "fig": return <Figure f={x} M={M} />;
    case "duo": return <div className="rp-duo">{x.l.map(f => <Figure key={f.cle} f={f} M={M} />)}</div>;
    case "tab": return <Tableau x={x} />;
    case "liste": { const L = x.num ? "ol" : "ul"; return <L className="rp-liste">{x.l.map((s, i) => <li key={i}>{fin(s)}</li>)}</L>; }
    case "carte": return <Carte x={x} />;
    case "avis": return <p className="rp-avis"><b>{x.titre}</b><span>{fin(x.texte)}</span></p>;
    case "presse": return <Presse x={x} />;
    default: return null;
  }
}
export const Chapitre = ({ c, M }) => <section id={c.id} className="rp-s"><h2>{c.n > 0 && <i>{c.n}</i>}{c.titre}</h2>{c.blocs.map((x, i) => <Bloc key={i} x={x} M={M} />)}</section>;

export const Sommaire = ({ l }) => <nav className="rp-som" id="rp-sommaire" aria-labelledby="t-som"><h2 id="t-som">Sommaire</h2><ol>{l.map(c => { const s = c.blocs.filter(x => x.t === "h"); return <li key={c.id}><a href={"#" + c.id}><i>{c.n || ""}</i>{c.titre}</a>{c.n > 0 && s.length > 0 && <ul>{s.map(x => <li key={x.id}><a href={"#" + x.id}>{x.titre}</a></li>)}</ul>}</li>; })}</ol></nav>;
export const ListeFigures = ({ l }) => <section className="rp-s rp-lf" id="rp-figures"><h2>Liste des figures</h2><ol>{l.map(f => <li key={f.cle}><a href={"#fig-" + f.cle}><i>{f.n}</i>{f.titre}</a></li>)}</ol></section>;

export function Couverture({ d, b, nom, titre, R, dates }) {
  const nP = b.lignes.length;
  return <header className="rp-t"><p className="ti">{titre}</p><h1>{nom}</h1>
    {d.exemple && <p className="rp-ex">Exemple : entreprise et achats inventés. Les données de marché sont réelles.</p>}
    <p className="con">{fin(R.conclusion)}</p>
    <div className="ec"><p><b>{b.score}</b><span>sur 100</span><Niveau n={b.niveau} /></p><Echelle score={b.score} /></div>
    <dl className="ch">{R.chiffres.map(([n, v]) => <div key={n}><dt>{n}</dt><dd>{v}</dd></div>)}</dl>
    <dl className="me"><div><dt>Périmètre</dt><dd>{nP > 1 ? `${nP} achats livrés dans ce pays : ${nomPays(d.pays)}` : `Un achat livré dans ce pays : ${nomPays(d.pays)}`}</dd></div>{dates.map(([n, v]) => <div key={n}><dt>{n}</dt><dd>{v}</dd></div>)}<div><dt>Destinataire</dt><dd>Comité de direction</dd></div></dl></header>;
}
