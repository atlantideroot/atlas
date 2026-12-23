/* Rapport : la mise en page des blocs composés par lib/redaction.js (titres, paragraphes, figures, tableaux, listes).
   Un bloc peut être rendu en entier (lecture en continu) ou par morceaux (pages A4, voir Pages.jsx). */
import { createContext, memo, useContext } from "react";
import { Lien } from "../base.jsx";
import { Niveau } from "../Outils.jsx";
import { Echelle } from "../Score.jsx";
import { Dessin } from "./Figures.jsx";

/* espaces insécables : ponctuation double, guillemets, nombre et unité */
export const fin = s => typeof s === "string" ? s.replace(/ (?=[:;?!»%])/g, "\u00a0").replace(/« /g, "«\u00a0").replace(/(\d) (?=M€|k€|Md|jours?|days?|días?|points?|puntos?)/g, "$1\u00a0") : s;

/* Deux rendus peuvent coexister (lecture en continu et pages hors écran) : un seul porte les identifiants */
export const Ancres = createContext(true);
/* numéro de page de chaque identifiant, connu une fois les pages composées */
export const Numeros = createContext(null);
const useAncre = () => { const oui = useContext(Ancres); return id => oui ? id : undefined; };

function Figure({ f, M }) {
  const id = useAncre();
  return <figure className={"rp-fig g-" + f.genre} id={id("fig-" + f.cle)}><figcaption><b>{`Figure ${f.n}.`}</b> {fin(f.titre)}</figcaption><p className="lec">{fin(f.lecture)}</p>
    <div className="des"><Dessin genre={f.genre} x={f.donnees} cle={id("") === undefined ? "x-" + f.cle : f.cle} M={M} /></div><p className="sou">{`Source : ${f.source}.`}</p></figure>;
}
function Cellule({ c }) {
  if (c == null || typeof c !== "object") return fin(c);
  if (c.niveau) return <Niveau n={c.niveau} score={c.score} />;
  if (c.fort) return <>{fin(c.fort)}{c.sous && <small>{c.sous}</small>}</>;
  return <>{fin(c.texte)} <Lien href={c.url}>{c.lien}</Lien></>;
}
/* m : morceau { a, b } de rangées ; cols : largeurs mesurées, pour que les colonnes ne bougent pas d'une page à l'autre */
function Tableau({ x, m, cols }) {
  const id = useAncre(), num = x.colonnes.map(Array.isArray), n = x.colonnes.length, a = m?.a || 0, b = m?.b ?? x.lignes.length, cap = "cap-" + x.cle + (a ? "-" + a : "");
  return <div className={"rp-tab" + (x.lignes.length <= 8 ? " court" : "")} id={a ? undefined : id("tab-" + x.cle)}><p className="cap" id={id(cap)}>{a ? <b>{`Tableau ${x.n} (suite)`}</b> : <><b>{`Tableau ${x.n}.`}</b> {fin(x.titre)}</>}</p>
    <div className="table-wrap" tabIndex={m ? undefined : 0} role="region" aria-labelledby={id(cap)}><table className={"data" + (n > 6 ? " dense" : "")} style={cols ? { tableLayout: "fixed" } : { "--min": `${n * 104}px` }}>
      {cols && <colgroup>{cols.map((l, i) => <col key={i} style={{ width: l }} />)}</colgroup>}
      <thead><tr>{x.colonnes.map((c, i) => <th key={i} scope="col" className={num[i] ? "num" : ""}>{num[i] ? c[0] : c}</th>)}</tr></thead>
      <tbody>{x.lignes.slice(a, b).map((l, i) => <tr key={i}>{l.map((c, j) => c?.fort ? <th key={j} scope="row"><Cellule c={c} /></th> : <td key={j} className={num[j] ? "num" : ""}><Cellule c={c} /></td>)}</tr>)}</tbody></table></div>
    {x.note && b === x.lignes.length && <p className="lec">{fin(x.note)}</p>}</div>;
}
const Presse = ({ x, a = 0, b = x.l.length }) => <div className="rp-pr"><ul className="rp-presse">{x.l.slice(a, b).map(e => <li key={e.url}><Lien href={e.url} lang={e.langue}>{e.titre}</Lien><small>{`${e.source}, ${e.date}. Concerne : ${e.sujets}.`}</small></li>)}</ul>{b === x.l.length && x.total > b && <p className="lec">{`Les ${x.l.length} titres les plus proches de vos achats, sur ${x.total} relevés.`}</p>}</div>;
const Carte = ({ x }) => <div className="rp-carte"><p className="no"><b>{x.score}</b><span>sur 100</span><Niveau n={x.niveau} /></p><dl>{x.l.map(([n, v]) => <div key={n}><dt>{n}</dt><dd>{v}</dd></div>)}</dl></div>;
/* un paragraphe coupé reprend au caractère près, à la fin d'une ligne */
function Para({ x, de = 0, a = Infinity }) {
  const f = x.fort ? fin(x.fort) + " " : "", t = fin(x.texte || "") || "", F = f.slice(de, a), T = t.slice(Math.max(0, de - f.length), Math.max(0, a - f.length));
  return <p className={"arg" + (a < Infinity ? " suite" : "")}>{F && <strong>{F.trimEnd()}</strong>}{F && T && " "}{T}</p>;
}
/* ---------- Sommaire et listes, avec les numéros de page quand ils existent ---------- */
export const Vers = ({ id, no, children }) => { const N = useContext(Numeros); return <a href={"#" + id}><i>{no}</i><span>{children}</span>{N && <b>{N[id] ?? ""}</b>}</a>; };
const LigneSommaire = ({ c, sous }) => <div className="rp-so"><Vers id={c.id} no={c.n || ""}>{c.titre}</Vers>{sous.length > 0 && <ul>{sous.map(x => <li key={x.id}><Vers id={x.id}>{fin(x.titre)}</Vers></li>)}</ul>}</div>;

export const Bloc = memo(function Bloc({ x, M, m, coupe, cols }) {
  const id = useAncre();
  switch (x.t) {
    case "h2": return <h2 id={id(x.id)} data-signet="1">{x.n > 0 && <i>{x.n}</i>}{fin(x.titre)}</h2>;
    case "h": return <h3 id={id(x.id)} data-signet="2">{fin(x.titre)}</h3>;
    case "p": return <Para x={x} de={coupe?.[0]} a={coupe?.[1]} />;
    case "fig": return <Figure f={x} M={M} />;
    case "duo": return <div className="rp-duo">{x.l.map(f => <Figure key={f.cle} f={f} M={M} />)}</div>;
    case "tab": return <Tableau x={x} m={m} cols={cols} />;
    case "liste": { const L = x.num ? "ol" : "ul", a = m?.a || 0; return <L className="rp-liste" start={x.num && a ? a + 1 : undefined}>{x.l.slice(a, m?.b).map((s, i) => <li key={i}>{fin(s)}</li>)}</L>; }
    case "carte": return <Carte x={x} />;
    case "avis": return <p className="rp-avis"><b>{x.titre}</b><span>{fin(x.texte)}</span></p>;
    case "presse": return <Presse x={x} a={m?.a} b={m?.b} />;
    case "som": return <LigneSommaire c={x.c} sous={x.sous} />;
    case "ligne": return <p className="rp-li"><Vers id={x.id} no={x.n}>{fin(x.titre)}</Vers></p>;
    default: return null;
  }
});
/* pages liminaires, écrites comme des chapitres ; entrees : chapitres annoncés dans le sommaire */
export const sommaire = entrees => ({ id: "rp-sommaire", titre: "Sommaire", blocs: entrees.map(c => ({ t: "som", c, sous: c.n > 0 ? c.blocs.filter(x => x.t === "h") : [] })) });
export const listes = R => { const F = R.figures.map(f => ({ t: "ligne", id: "fig-" + f.cle, n: f.n, titre: f.titre })), T = R.tableaux.map(x => ({ t: "ligne", id: "tab-" + x.cle, n: x.n, titre: x.titre }));
  return { id: "rp-figures", titre: "Liste des figures", pied: "Liste des figures et des tableaux", blocs: T.length ? [...F, { t: "h2", id: "rp-tableaux", titre: "Liste des tableaux" }, ...T] : F }; };
/* le commentaire de l'entreprise : un paragraphe par ligne */
export const commentaire = com => com.trim() ? { id: "rp-commentaire", titre: "Commentaire de l’entreprise", blocs: com.split(/\n+/).filter(l => l.trim()).map(l => ({ t: "p", texte: l.trim() })) } : null;

/* « En bref » : la conclusion, le score, les chiffres clés et le périmètre sur une page */
export function Bref({ R, b, infos }) {
  const id = useAncre();
  return <div className="rp-bref" id={id("rp-bref")}><h2 data-signet="1">En bref</h2><p className="con">{fin(R.conclusion)}</p>
    <div className="ec"><p><b>{b.score}</b><span>sur 100</span><Niveau n={b.niveau} /></p><Echelle score={b.score} /></div>
    <dl className="ch">{R.chiffres.map(([n, v]) => <div key={n}><dt>{n}</dt><dd>{v}</dd></div>)}</dl>
    <dl className="me">{infos.map(([n, v]) => <div key={n}><dt>{n}</dt><dd>{v}</dd></div>)}</dl></div>;
}
