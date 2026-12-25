/* Rapport : les figures fixes. Le texte garde sa taille réelle (HTML), les barres sont en CSS, les courbes et les cartes en SVG.
   Chaque valeur est écrite : la couleur n'est jamais seule à parler. */
import { Fragment, useMemo } from "react";
import { couleur, couleurRisque, fmt, fmtMd, nomPays } from "../../lib/donnees.js";
import { LG } from "../../lib/langue.js";
import { MOTS } from "../../lib/points.js";
import { niveau, route, simuler } from "../../lib/exposition.js";
import { FACTEURS, enJours, pc } from "../../lib/constats.js";
import { court, depuisModele, pct } from "../../lib/scenarios.js";
import { CarteChoc } from "../CarteChoc.jsx";
import { Echelle } from "../Score.jsx";
import { BesoinsFixes, FrisesFixes, NiveauxFixes } from "./Jours.jsx";
import { Chemin } from "./Chemin.jsx";
import { Remontee } from "./Remontee.jsx";
import { Budget, Cumul } from "./Pertes.jsx";
import { CONFIANCE } from "../DepCommun.jsx";

const large = v => ({ width: `${Math.max(0, Math.min(100, v)).toFixed(2)}%` });
/* rangées : nom, barre, valeur ; max commun, ou max propre à chaque ligne (le fond montre alors le maximum possible) */
function Barres({ l, max, cls = "", teinte }) {
  const m = max || Math.max(1e-9, ...l.map(x => Math.max(x.v, x.trait || 0)));
  return <div className={"fg-barres " + cls}>{l.map((x, i) => <div key={i}><b>{x.nom}</b><span className="ba"><i style={{ ...large(100 * x.v / (x.max || m)), background: teinte?.(x) }} />{x.trait > 0 && <em style={{ left: `${Math.min(99.4, 100 * x.trait / (x.max || m))}%` }} />}</span><span className="va"><strong>{x.t}</strong>{x.t2 && <small>{x.t2}</small>}</span></div>)}</div>;
}
const parRisque = x => couleurRisque(x.n), parAchat = x => couleur(x.k);

function EchelleTraits({ score, traits }) {
  return <div className="fg-echelle"><Echelle score={score} />{traits.length > 0 && <><svg width="100%" height="16" aria-hidden="true">{traits.map((t, i) => <line key={i} x1={`${t.s}%`} x2={`${t.s}%`} y1="0" y2="16" stroke="var(--ink)" strokeWidth="1.5" />)}</svg>
    <p className="fg-note">{traits.map(t => `${t.nom} ${t.s}`).join(", ")}</p></>}</div>;
}
/* quatre facteurs, quatre trames */
const TRAMES = { concentration: "t1", pays: "t2", passage: "t3", marche: "t4" };
const Classement = ({ l }) => <div className="fg-barres fg-cl">{l.map((x, i) => <div key={i}><b>{x.nom}</b><span className="ba">{x.parts.map(([k, v]) => v > .4 && <i key={k} className={TRAMES[k]} style={large(v)}>{v >= 6.5 ? <u>{fmt(v, 0)}</u> : null}</i>)}</span><span className="va"><strong>{x.score}</strong><small>{MOTS[x.niveau]}</small></span></div>)}
  <p className="fg-leg">{Object.entries(TRAMES).map(([k, t]) => <span key={k} className={t}>{FACTEURS[k].nom}</span>)}</p></div>;

const RIEN = [];
function Carte({ z, set, vers }) {
  const c = z.monde[set], s = z.s, arcs = useMemo(() => c.arcs.slice(0, 60), [c]), tete = arcs.slice(0, 5);
  const routes = useMemo(() => { if (!s.passages.length) return RIEN; const vus = new Map(); for (const x of z.base.lignes) for (const f of x.detail) if (f.coupe || f.jours > 0) vus.set(f.iso, { iso: f.iso, vers, avant: route(f.iso, vers)?.etapes, apres: f.coupe ? null : f.route?.etapes, jours: f.jours, coupe: f.coupe }); return [...vus.values()]; }, [z, vers]);
  return <><div className="fg-carte" inert><CarteChoc arcs={arcs} fermes={s.passages} part={s.part} routes={routes} /></div>
    <p className="fg-leg"><span className="a-coupe">Flux coupé</span><span className="a-retard">Flux retardé</span>{s.passages.length > 0 && <span className="a-ferme">Passage fermé ou réduit</span>}{routes.length > 0 && <><span className="a-avant">Route habituelle de vos fournisseurs</span>{routes.some(r => !r.coupe) && <span className="a-apres">Leur détour</span>}</>}</p>
    <p className="fg-note"><b>Les plus gros flux touchés, par an :</b> {tete.map(x => `${nomPays(x.a)} – ${nomPays(x.b)} ${fmtMd(x.perdu + x.retarde)}`).join(LG === "fr" ? " ; " : "; ")}.</p></>;
}
function Monde({ z, set }) {
  const c = z.monde[set], parts = c.parK.map(([k, v]) => ({ nom: court(k), v: 100 * v / c.totalK[k], t: pct(100 * v / c.totalK[k]), k })).sort((a, b) => b.v - a.v).slice(0, 8);
  return <><div className="fg-deux">{parts.length > 0 && <div><h5>Part du commerce mondial perdue</h5><Barres l={parts} max={100} cls="serre" /></div>}
    {c.parPays.length > 0 && <div><h5>Importateurs les plus touchés</h5><Barres l={c.parPays.slice(0, 8).map(([iso, v]) => ({ nom: nomPays(iso), v, t: fmtMd(v) }))} cls="serre" /></div>}</div>
    <p className="fg-note">{`En rythme annuel : ${fmtMd(c.perdu)} coupés et ${fmtMd(c.retarde)} retardés, sur ${fmtMd(c.total)} suivis.`}</p></>;
}
const PROBA = [[3, "Forte"], [2, "Moyenne"], [1, "Faible"]], IMPACT = [[1, "Vos stocks suffisent"], [2, "Un achat manque"], [3, "Manque grave"]], PRIORITE = n => n >= 5 ? ["p3", "À préparer d’abord"] : n === 4 ? ["p2", "À surveiller"] : ["p1", "À garder en tête"];
function Matrice({ notes, effets }) {
  if (notes) return <table className="fg-matrice"><thead><tr><th scope="col">Probabilité, selon vous</th>{IMPACT.map(([k, n]) => <th scope="col" key={k}>{n}</th>)}</tr></thead><tbody>{PROBA.map(([p, n]) => <tr key={p}><th scope="row">{n}</th>{IMPACT.map(([k]) => { const [cl, mot] = PRIORITE(p + k); return <td key={k} className={cl}><small>{mot}</small>{notes.filter(x => x.avis === p && x.impact === k).map((x, i) => <span key={i}>{x.nom}</span>)}</td>; })}</tr>)}</tbody></table>;
  const G = [["Manque grave", x => x.impact === 3, "p3"], ["Un achat manque", x => x.impact === 2, "p2"], ["Vos stocks suffisent", x => x.impact === 1 && x.touche, "p1"], ["Aucun effet direct", x => !x.touche, "p1"]].map(([n, f, c]) => [n, effets.filter(f), c]).filter(x => x[1].length);
  return <table className="fg-matrice ef"><tbody>{G.map(([n, l, c]) => <tr key={n}><th scope="row">{n}<small>{l.length > 1 ? `${l.length} crises` : "1 crise"}</small></th><td className={c}>{l.map(x => <span key={x.nom}>{x.nom}</span>)}</td></tr>)}</tbody></table>;
}
const Ruptures = ({ l }) => { const m = Math.max(1e-9, ...l.map(x => x.w)); return <div className="fg-barres fg-ru">{l.map((x, i) => <div key={i}><b>{x.nom}<small>{x.genre}</small></b><span className="ba deux"><i style={large(100 * x.v / m)} /><i className="clair" style={large(100 * x.w / m)} /></span><span className="va"><strong>{x.t}</strong><small>{x.t2}</small></span></div>)}</div>; };
const Ecarts = ({ l }) => { const m = Math.max(1, ...l.map(x => x.stock + x.ecart)); return <div className="fg-barres">{l.map((x, i) => <div key={i}><b>{x.nom}</b><span className="ba nu"><i style={large(100 * x.stock / m)} /><i className="hach" style={large(100 * x.ecart / m)} /></span><span className="va"><strong>{x.t}</strong></span></div>)}</div>; };
const AvantApres = ({ l }) => <div className="fg-barres">{l.map((x, i) => <div key={i}><b>{x.nom}</b><span className="ba deux"><i style={large(x.a)} /><i className="clair" style={large(x.z)} /></span><span className="va"><strong>{x.t}</strong></span></div>)}</div>;
function Mix({ avant, apres, rangs, entete }) {
  const A = new Map(avant), Z = new Map(apres || []), pays = [...new Set([...A.keys(), ...Z.keys()])].sort((x, y) => (Z.get(y) || 0) - (Z.get(x) || 0) || (A.get(y) || 0) - (A.get(x) || 0));
  const cell = (v, c) => <span className="ce"><span className="ba"><i className={c} style={large(v || 0)} /></span><strong>{v ? pc(v) : "0"}</strong></span>;
  return <>{apres && <div className="fg-mix"><p><b>{entete || "Part des volumes"}</b><span>Aujourd’hui</span><span>À étudier</span></p>{pays.map(i => <p key={i}><b>{nomPays(i)}</b>{cell(A.get(i))}{cell(Z.get(i), "clair")}</p>)}</div>}
    {rangs.length > 0 && <h5>Pays capables de fournir, notés sur 100</h5>}
    {rangs.length > 0 && <Barres max={100} l={rangs.map(x => ({ nom: x.nom + (x.mien ? " *" : ""), v: x.v, t: fmt(x.v, 0), t2: x.mode === "mer" ? `${pc(x.cap)} du marché, risque ${MOTS[x.n]}, ${enJours(x.jours)} de mer` : `${pc(x.cap)} du marché, risque ${MOTS[x.n]}` }))} cls="longue" />}
    {rangs.some(x => x.mien) && <p className="fg-note">* Déjà votre fournisseur.</p>}</>;
}
/* avec l'amont (plein) et en direct (clair) */
const Paires = ({ l }) => { const m = Math.max(1e-9, ...l.map(x => Math.max(x.v, x.w))); return <div className="fg-barres">{l.map((x, i) => <div key={i}><b>{x.nom}</b><span className="ba deux"><i style={large(100 * x.v / m)} /><i className="clair" style={large(100 * x.w / m)} /></span><span className="va"><strong>{x.t}</strong><small>{x.t2}</small></span></div>)}
  <p className="fg-leg"><span className="c-plein">Avec l’amont</span><span className="c-clair">En direct</span></p></div>; };
/* cinq niveaux de confiance, cinq trames */
const Confiances = ({ l }) => { const vus = [4, 3, 2, 1, 0].filter(n => l.some(x => x.parts.some(([k, v]) => k === n && v > .4))); return <div className="fg-barres fg-cl fg-co">{l.map((x, i) => <div key={i}><b>{x.nom}</b><span className="ba">{x.parts.map(([n, v]) => v > .4 && <i key={n} className={"q" + n} style={large(v)} />)}</span><span className="va"><small>{x.parts.at(-1)[1] >= .5 ? `${pc(x.parts.at(-1)[1])} inconnus` : "origine estimée"}</small></span></div>)}
  <p className="fg-leg">{vus.map(n => <span key={n} className={"q" + n}>{CONFIANCE[n]}</span>)}</p></div>; };
const Groupes = ({ g }) => { const m = Math.max(1e-9, ...g.flatMap(x => x.l.map(y => y.v))); return <div className="fg-barres fg-gr">{g.map(x => <Fragment key={x.titre}><h5>{x.titre}</h5>{x.l.map((y, i) => <div key={i}><b>{y.nom}</b><span className="ba"><i style={large(100 * y.v / m)} /></span><span className="va"><strong>{y.t}</strong><small>{y.t2}</small></span></div>)}</Fragment>)}</div>; };
const Prix = ({ l }) => { const m = Math.max(1e-9, ...l.map(x => Math.abs(x.v))); return <div className="fg-barres fg-prix">{l.map((x, i) => <div key={i}><b>{x.nom}</b><span className="ba nu"><i className={x.v < 0 ? "bas" : ""} style={{ ...large(50 * Math.abs(x.v) / m), [x.v < 0 ? "right" : "left"]: "50%" }} /></span><span className="va"><strong>{x.t}</strong></span></div>)}</div>; };
const Notes = ({ l }) => <div className="fg-barres fg-notes">{l.map((x, i) => <div key={i}><b>{x.nom}</b><span className="ca">{[1, 2, 3, 4, 5].map(n => <i key={n} style={n <= x.n ? { background: couleurRisque(x.n), borderColor: "var(--ink)" } : undefined} />)}</span><span className="va"><strong>{`${x.n} sur 5, ${x.t}`}</strong><small>{x.t2}</small></span></div>)}</div>;
function StockFiche({ M, fiche, m }) { const s = useMemo(() => depuisModele(m), [m]), r = useMemo(() => simuler(M.d, s, { series: true }), [M.d, s]); return <NiveauxFixes r={r} g={s.recharge} l={r.lignes.filter(x => x.id === fiche)} seul />; }

/* genre de figure → dessin ; x : données préparées par lib/redaction.js */
export function Dessin({ genre, x, cle, M }) {
  switch (genre) {
    case "depense": return <Barres l={x} teinte={parAchat} />;
    case "pays": case "passages": return <Barres l={x} teinte={parRisque} />;
    case "stock": return <Barres l={x} teinte={parAchat} />;
    case "echelle": return <EchelleTraits {...x} />;
    case "facteurs": return <Barres l={x} teinte={y => couleurRisque(niveau(100 * y.v / y.max))} />;
    case "chaine": return <Chemin b={x} />;
    case "classement": return <Classement l={x} />;
    case "crises": return <Barres l={x} cls="liste" />;
    case "besoins": return <BesoinsFixes {...x} />;
    case "frises": return <FrisesFixes {...x} id={"tr-" + cle} />;
    case "niveaux": return x.fiche ? <StockFiche M={M} {...x} /> : <NiveauxFixes {...x} />;
    case "carte": return <Carte {...x} />;
    case "monde": return <Monde {...x} />;
    case "matrice": return <Matrice {...x} />;
    case "ruptures": return <Ruptures l={x} />;
    case "ecarts": return <Ecarts l={x} />;
    case "avantapres": return <AvantApres l={x} />;
    case "marche": return <Barres l={x} max={100} cls="serre" teinte={y => y.mien ? "var(--accent)" : "var(--rule-2)"} />;
    case "mix": return <Mix {...x} />;
    case "prix": return <Prix l={x} />;
    case "paires": return <Paires l={x} />;
    case "remontee": return <Remontee {...x} id={"hr-" + cle} />;
    case "confiance": return <Confiances l={x} />;
    case "pertes": return <Barres l={x} cls="liste" />;
    case "cumul": return <Cumul {...x} />;
    case "groupes": return <Groupes g={x} />;
    case "budget": return <Budget {...x} />;
    case "notes": return <Notes l={x} />;
    default: return null;
  }
}
