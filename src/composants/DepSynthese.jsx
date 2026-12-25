/* « Dépendances cachées » : l'essentiel, les pays cachés, la fausse diversification, les deux scores et les passages. */
import { useState } from "react";
import { couleurRisque, fmt, nomPays } from "../lib/donnees.js";
import { POIDS, nomPassage } from "../lib/exposition.js";
import { FACTEURS, pc, urlPassage } from "../lib/constats.js";
import { absent, cache, sensible } from "../lib/amont.js";
import { lePays, liste } from "../i18n/accords.js";
import { Interrupteur, Section } from "./base.jsx";
import { Niveau } from "./Outils.jsx";
import { CONFIANCE, Confiance, LienPays, points, valeur, Suite } from "./DepCommun.jsx";

/* ---------- L'essentiel ---------- */
export function Essentiel({ A, fausses, marche, supposer }) {
  const l = A.pays.filter(cache).sort(sensible), p = l[0], inconnu = A.surete[0], f = fausses.filter(x => x.fausse);
  const parts = [4, 3, 2, 1, 0].map(n => [n, A.surete[n]]).filter(x => x[1] >= .05);
  return <section className="bande"><div className="card dp-ess" id="essentiel">
    <div><h2 id="t-ess">{!l.length ? "Aucun pays caché ne ressort de nos données" : l.length === 1 ? "Un pays pèse plus que vos fournisseurs ne le montrent" : `${l.length} pays pèsent plus que vos fournisseurs ne le montrent`}</h2>
      {p ? <p className="dp-phrase">{absent(p) ? `Le plus sensible : ${lePays(p.iso)}. Vous n’y achetez rien, mais ${pc(p.reel)} de vos dépenses en dépendent.` : `Le plus sensible : ${lePays(p.iso)}. ${pc(p.direct)} de vos dépenses y vont directement, ${pc(p.reel)} en dépendent.`}</p>
        : <p className="dp-phrase">Vos fournisseurs directs produisent eux-mêmes l’essentiel de ce qu’ils vous vendent, ou leur origine reste inconnue.</p>}
      {f.length > 0 && <p>{f.length === 1 ? `Un achat semble diversifié sans l’être : ${f[0].x.r.nom}.` : `${f.length} achats semblent diversifiés sans l’être : ${liste(f.map(x => x.x.r.nom))}.`} <a href="#fausse">Voir pourquoi</a></p>}
      <p className="dp-avis">Estimation par pays, à partir de statistiques publiques. Ce n’est pas la traçabilité de vos fournisseurs : eux seuls peuvent confirmer une origine.</p></div>
    <div><h3>Ce que nous savons de l’origine</h3><p className="aide-s">La part de vos dépenses dont nous pouvons estimer l’origine, et avec quelle confiance. Plus la part inconnue est grande, plus il faut interroger vos fournisseurs.</p>
      <div className="dp-pile" role="img" aria-label={parts.map(([n, v]) => `${CONFIANCE[n]} : ${pc(v)}`).join(", ")}>{parts.map(([n, v]) => <i key={n} className={"c" + n} style={{ flex: v }} />)}</div>
      <ul className="dp-leg">{parts.map(([n, v]) => <li key={n}><i className={"c" + n} aria-hidden="true" /><span>{n === 0 && marche ? "Part inconnue, répartie par hypothèse" : CONFIANCE[n]}</span><b>{pc(v)}</b></li>)}</ul>
      {A.horsCalcul > 0 && <p className="dp-aide">{`${pc(A.horsCalcul)} de vos dépenses ne sont pas remontées : pour l’électricité, le calcul n’a pas de sens.`}</p>}
      {(inconnu >= .05 || marche) && <div className="dp-hyp"><Interrupteur on={marche} onChange={supposer}>Répartir la part inconnue comme la production mondiale</Interrupteur>
        <p className="dp-aide">{marche ? "Hypothèse active : les résultats de toute la page en tiennent compte." : "Réglage prudent : ce que les données ne disent pas reste inconnu."}</p></div>}</div>
  </div></section>;
}

/* ---------- Pays cachés ---------- */
const Paire = ({ a, b, max, n }) => <span className="dp-paire" aria-hidden="true"><span><i className="dir" style={{ width: `${100 * a / max}%` }} /></span><span><i style={{ width: `${100 * b / max}%`, "--rc": couleurRisque(n) }} /></span></span>;
const role = p => p.mine >= .1 && p.usine >= .1 ? "à la mine et à l’usine" : p.mine >= .1 ? "à la mine ou au puits" : p.usine >= .1 ? "à l’usine" : "en transit";
export function PaysCaches({ A, montrer }) {
  const [tout, voir] = useState(false), caches = A.pays.filter(cache).sort(sensible), autres = A.pays.filter(p => !cache(p) && p.reel >= 1).sort((a, b) => b.reel - a.reel), l = tout ? [...caches, ...autres] : caches, max = Math.max(1, ...l.map(p => p.reel));
  return <section className="bande"><Section id="caches" note="part de vos dépenses">Vos pays cachés</Section><p className="aide-s">Les pays dont vous dépendez sans leur acheter directement. S’ils s’arrêtent, vos fournisseurs s’arrêtent aussi : ajoutez-les à ceux que vous surveillez.</p>
    <p className="dp-intro">Un pays est caché quand au moins 1 % de vos dépenses en dépend sans que vos fournisseurs le montrent. Les pays ne s’additionnent pas : une même livraison peut en traverser plusieurs.</p>
    {!l.length ? <p className="empty">Aucun pays caché au-dessus de 1 % de vos dépenses.</p> : <ol className="card dp-pays">{l.map(p => <li key={p.iso}>
      <div className="dp-qui"><h3><LienPays iso={p.iso} /></h3><Niveau n={p.n} /><p>{absent(p) ? "Absent de vos fournisseurs" : cache(p) ? "Plus présent que déclaré" : "Déjà visible chez vos fournisseurs"}</p></div>
      <div className="dp-mes"><Paire a={p.direct} b={p.reel} max={max} n={p.n} /><p><span>Premier rang</span><b>{absent(p) ? "0\u00a0%" : valeur(A, p.direct)}</b></p><p><span>Dépendance estimée</span><b>{valeur(A, p.reel)}</b></p></div>
      <div className="dp-dou"><p>{`Présent ${role(p)}.`} {p.achats.filter(a => a.reel >= 1).slice(0, 4).map((a, i) => <span key={a.k}>{i > 0 && ", "}<b>{a.nom}</b> {`${pc(a.direct)} → ${pc(a.reel)}`}</span>)}</p>
        {p.restriction && <p className="dp-restr">{p.restriction.join(". ")}.</p>}
        <p className="dp-pied">{p.conf < 4 && <Confiance n={p.conf} />}<button type="button" className="linkish" onClick={() => montrer(p.iso)}>Suivre dans le schéma</button></p></div>
    </li>)}</ol>}
    {autres.length > 0 && <button type="button" className="btn ghost dp-suite" aria-expanded={tout} onClick={() => voir(!tout)}>{tout ? "Montrer seulement les pays cachés" : "Montrer aussi les pays déjà visibles"}</button>}</section>;
}

/* ---------- Fausse diversification ---------- */
/* mêmes mots en tête de colonne et, sur téléphone, devant chaque valeur */
const COLS = ["Premier fournisseur", "Premier pays en amont", "Indice direct", "Indice en amont", "Lecture"];
export function Diversification({ l }) {
  const [tout, voir] = useState(false);
  return <section className="bande"><Section id="fausse" note="indice de 0 à 10 000">Diversifiés en apparence</Section>
    <p className="dp-intro">Acheter dans plusieurs pays protège peu si tous s’approvisionnent au même endroit. L’indice de concentration monte quand un petit nombre de pays domine ; au-dessus de 2 500, un achat est très concentré.</p>
    <div className="table-wrap" tabIndex={0} role="region" aria-label="Concentration avant et après remontée"><table className="data dp-div"><thead><tr><th scope="col">Achat</th><th scope="col">{COLS[0]}</th><th scope="col">{COLS[1]}</th><th scope="col" className="num">{COLS[2]}</th><th scope="col" className="num">{COLS[3]}</th><th scope="col">{COLS[4]}</th></tr></thead>
      <tbody>{(tout ? l : l.slice(0, 8)).map(x => <tr key={x.x.id} className={x.fausse ? "actif" : ""}><th scope="row">{x.x.r.nom}</th><td data-l={COLS[0]}>{`${nomPays(x.un.iso)}, ${pc(x.un.part)}`}</td><td data-l={COLS[1]}>{x.origine ? <>{`${nomPays(x.origine.iso)}, ${pc(x.origine.part)}`}<small>{x.origine.etape === "mine" ? "mine ou puits" : "usine"}</small></> : "Origine inconnue"}</td><td className="num" data-l={COLS[2]}>{fmt(x.avant, 0)}</td><td className="num" data-l={COLS[3]}><b>{fmt(x.apres, 0)}</b></td>
        <td className="lib" data-l={COLS[4]}>{x.fausse ? <><b>Fausse diversification.</b> {`${x.avec.length} de vos ${x.x.lignes.length} pays fournisseurs dépendent du même pays : ${nomPays(x.origine.iso)}.`}</> : !x.plusieurs ? "Un seul pays fournisseur." : x.apres > x.avant * 1.1 ? "Plus concentré en amont." : x.apres > x.avant + 1 ? "Un peu plus concentré en amont." : "Pas plus concentré en amont."}{x.x.inconnu >= 5 && <small>{`Origine inconnue pour ${pc(x.x.inconnu)} de cet achat.`}</small>}</td></tr>)}</tbody></table></div><Suite n={l.length} tout={tout} voir={voir} />
    <p className="src-note">Indice de Herfindahl-Hirschman : somme des carrés des parts. En amont, nous gardons le plus élevé entre l’étape de l’usine et celle de la mine. Une part inconnue reste comptée au dernier pays connu.</p></section>;
}

/* ---------- Deux scores et passages ---------- */
export function Scores({ A }) {
  const e = A.amont.score - A.direct.score, l = Object.keys(POIDS), n = A.passages.filter(p => p.nouveau).length;
  return <section className="bande"><Section id="scores">Votre exposition, avec et sans l’amont</Section><p className="aide-s">Votre score change-t-il quand on regarde derrière vos fournisseurs ? Un grand écart signifie que votre note habituelle vous rassure à tort.</p>
    <div className="dp-deux"><div className="card dp-sc"><h3>Le score, étage par étage</h3>
      <p className="dp-notes"><span>Premier rang<Niveau n={A.direct.niveau} score={A.direct.score} /></span><span>Avec l’amont<Niveau n={A.amont.niveau} score={A.amont.score} /></span></p>
      <p>{e > 0 ? `L’amont ajoute ${e > 1 ? `${e} points` : "1 point"} à votre exposition.` : "L’amont ne change pas votre score : vos dépendances étaient déjà visibles."}</p>
      <table className="dp-comp"><thead><tr><th scope="col">Composante, sur 100</th><th scope="col">Direct</th><th scope="col">Amont</th></tr></thead><tbody>{l.map(k => <tr key={k}><th scope="row">{FACTEURS[k].nom}</th><td>{points(A.composantes[k][0])}</td><td><b>{points(A.composantes[k][1])}</b></td></tr>)}</tbody></table>
      <p className="dp-aide">Mêmes composantes et mêmes poids que « Mon exposition », dont le score officiel ne change pas. En amont, chaque livraison compte avec son pays et son passage les plus risqués.</p></div>
    <div className="card dp-sc"><h3>Passages maritimes en amont</h3>
      <p>{!A.passages.length ? "Aucun passage suivi entre les mines et vos fournisseurs." : n > 1 ? `${n} passages n’apparaissent pas sur vos trajets directs.` : n === 1 ? "Un passage n’apparaît pas sur vos trajets directs." : "Tous ces passages sont déjà sur vos trajets directs."}</p>
      {A.passages.length > 0 && <table className="dp-comp"><thead><tr><th scope="col">Passage</th><th scope="col">Direct</th><th scope="col">Amont</th></tr></thead><tbody>{A.passages.slice(0, 9).map(p => <tr key={p.nom}><th scope="row"><a href={urlPassage(p.nom)}>{nomPassage(p.nom)}</a> {p.nouveau && <span className="dp-neuf">nouveau</span>}</th><td>{p.nouveau ? "0\u00a0%" : pc(p.direct)}</td><td><b>{pc(p.amont)}</b></td></tr>)}</tbody></table>}
      <p className="dp-aide">Part de vos dépenses qui emprunte chaque passage, avant votre fournisseur (amont) ou après (direct). Routes probables, pas des trajets observés.</p></div></div></section>;
}
