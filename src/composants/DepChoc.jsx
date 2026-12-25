/* « Dépendances cachées » : un pays s'arrête. Ce qui est touché directement, ce qui l'est par ricochet, et ce qu'une analyse au premier rang aurait montré. */
import { useMemo } from "react";
import { fmt, nomPays } from "../lib/donnees.js";
import { chocAmont } from "../lib/amont.js";
import { chemins, etapesChoc, pourquoiBloque } from "../lib/calculs.js";
import { motifDe } from "../lib/blocs.js";
import { MOTS } from "../lib/points.js";
import { enJours, pc } from "../lib/constats.js";
import { lePays, liste } from "../i18n/accords.js";
import { Section } from "./base.jsx";
import { Calcul } from "./Calcul.jsx";
import { Confiance } from "./DepCommun.jsx";

function phrase(c, pays) {
  const n = c.lignes.length, qui = lePays(pays);
  if (!n) return `Aucun de vos achats ne serait nettement touché (moins de 0,5 % de chacun) par l’arrêt de ce pays : ${nomPays(pays)}.`;
  if (!c.directs) return `Une analyse de vos seuls fournisseurs ne montrerait rien. En remontant la chaîne, ${n > 1 ? `${n} achats sont touchés` : "un achat est touché"} : ${liste(c.lignes.map(l => l.x.r.nom))}.`;
  if (!c.ricochets && c.perdu - c.perduDirect < .5) return `Tout était déjà visible chez vos fournisseurs directs (${qui}) : ${pc(c.perdu)} de vos dépenses.`;
  return `En ne comptant que ce que ce pays vous vend, vous perdriez ${pc(c.perduDirect)} de vos achats, en dépense. En ajoutant ce que vos autres fournisseurs fabriquent avec sa matière, c’est ${pc(c.perdu)}.`;
}
/* pourquoi ce pays est proposé, et ce qu'il fait dans la chaîne */
function Raison({ A, pays, propose }) {
  const q = A.pays.find(x => x.iso === pays); if (!q) return null;
  const vos = A.total ? "de vos dépenses" : "de vos achats", role = q.mine >= .1 && q.usine >= .1 ? "On y extrait et on y raffine la matière." : q.mine >= .1 ? "On y extrait la matière." : q.usine >= .1 ? "On y raffine la matière." : "La matière y transite.";
  return <div className="dp-rais"><h3>{`Pourquoi ce pays : ${nomPays(pays)} ?`}</h3>
    <p>{q.direct < .05 ? `Vous n’y achetez rien, et pourtant ${pc(q.reel)} ${vos} en dépendent. ${role}` : `Vous y achetez ${pc(q.direct)} ${vos}, mais ${pc(q.reel)} en dépendent au total. ${role}`}{` Risque du pays : ${MOTS[q.n].toLowerCase()}.`}{q.restriction && ` Limite à l’exportation déjà signalée : ${motifDe(q.restriction[0])}.`}</p>
    <p className="dp-aide">{propose ? "C’est votre dépendance cachée la plus sensible : celle où l’écart entre ce que vous voyez et la réalité est le plus lourd, compte tenu du risque du pays. L’Atlas la propose donc en premier. Ce n’est pas une prévision." : "Vous avez choisi ce pays. C’est un test, pas une prévision."}</p></div>;
}
const Etape = ({ q }) => <span className="dp-pas"><b>{nomPays(q.iso)}</b><small>{q.role}</small></span>;
/* un achat touché : le chemin, ce que l'on voit ou non, puis le calcul */
function Touche({ l, choc, premier }) {
  const C = chemins(l.x, choc.pays), vus = C.slice(0, 3), reste = C.slice(3).reduce((s, c) => s + c.part, 0), vue = (r, touche) => !touche ? "Rien à signaler" : r.manque ? r.tient ? `Le stock tient ${enJours(r.tient)}, puis il manque des livraisons pendant ${enJours(r.manque)}` : `Il manque des livraisons dès le premier jour, pendant ${enJours(r.manque)}` : `Le stock suffit pour ${enJours(choc.duree)}`;
  return <li className="dp-t"><div className="dp-t-h"><h4>{l.x.r.nom}</h4><p>{`${pc(l.total)} des livraisons perdues`}</p></div>
    <p className="dp-t-p">{pourquoiBloque(l, choc.pays)} <Confiance n={l.conf} /></p>
    <ul className="dp-ch" aria-label="Chemins qui passent par ce pays">{vus.map(c => <li key={c.cle}><span className="dp-pass">{c.pas.map((q, i) => <span key={q.iso} className={"dp-m" + (q.iso === choc.pays ? " ici" : "")}>{i > 0 && <i aria-hidden="true">→</i>}<Etape q={q} /></span>)}<span className="dp-m"><i aria-hidden="true">→</i><span className="dp-pas"><b>Vous</b><small>{`${pc(c.part)} de cet achat`}</small></span></span></span></li>)}{reste >= .1 && <li className="dp-aide">{`Autres chemins plus petits : ${pc(reste)} de cet achat.`}</li>}</ul>
    <dl className="dp-vues"><div><dt>Si vous ne regardez que vos fournisseurs</dt><dd>{vue(l.premier, l.direct >= .05)}</dd></div><div className={l.amont.manque ? "mal" : ""}><dt>En remontant toute la chaîne</dt><dd>{vue(l.amont, true)}</dd></div></dl>
    <details className="dp-det" open={premier}><summary>{`Voir le calcul : ${l.x.r.nom}`}</summary><Calcul tag="h5" titre="Le calcul, étape par étape" etapes={etapesChoc(l, choc)} /></details></li>;
}
export function Choc({ d, A, choc, regler, propose }) {
  const c = useMemo(() => chocAmont(d, A, choc), [d, A, choc]), l = A.pays.filter(p => p.reel >= .1 || p.iso === choc.pays).map(p => [p.iso, nomPays(p.iso)]).sort((a, b) => a[1].localeCompare(b[1], "fr"));
  if (!l.some(p => p[0] === choc.pays)) l.unshift([choc.pays, nomPays(choc.pays)]);
  return <section className="bande"><Section id="choc">Et si ce pays s’arrêtait ?</Section><p className="aide-s">Un pays peut vous bloquer sans être votre fournisseur. Votre fournisseur vous vend un métal raffiné, mais il achète le minerai ailleurs. Si la mine s’arrête, son usine n’a plus rien à raffiner, et votre commande n’arrive pas.</p><p className="aide-s">Choisissez un pays, ce qu’il cesse de livrer et pendant combien de temps. Pour chaque achat touché, vous voyez par où passe le blocage et quand votre stock ne suffit plus.</p>
    <div className="card dp-choc"><div className="dp-regl">
      <label><span>Pays touché</span><select className="field" value={choc.pays} onChange={e => regler({ ...choc, pays: e.target.value })}>{l.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
      <label><span>Livraisons perdues <output>{`${choc.perte} %`}</output></span><input type="range" min="10" max="100" step="5" value={choc.perte} aria-valuetext={`${choc.perte} %`} onChange={e => regler({ ...choc, perte: +e.target.value })} /></label>
      <label><span>Durée <output>{enJours(choc.duree)}</output></span><input type="range" min="15" max="365" step="5" value={choc.duree} aria-valuetext={enJours(choc.duree)} onChange={e => regler({ ...choc, duree: +e.target.value })} /></label></div>
      <p className="dp-phrase" aria-live="polite">{phrase(c, choc.pays)}{c.ruptures > c.rupturesDirect && ` ${c.ruptures - c.rupturesDirect > 1 ? `${c.ruptures - c.rupturesDirect} achats de plus viennent alors à manquer` : "Un achat de plus vient alors à manquer"}.`}</p>
      <Raison A={A} pays={choc.pays} propose={propose === choc.pays} />
      {c.lignes.length > 0 && <><h3>Vos achats touchés</h3><ul className="dp-ts">{c.lignes.map((x, i) => <Touche key={x.x.id} l={x} choc={choc} premier={i === 0} />)}</ul></>}
      {(c.possibles.length > 0 || c.lignes.some(x => x.possible >= 1)) && <p className="dp-aide">{`Ce pays produit aussi des ressources dont l’origine reste inconnue chez vous. La perte pourrait donc être plus forte pour : ${liste([...c.lignes.filter(x => x.possible >= 1), ...c.possibles].map(x => x.possible < 1.5 ? `${x.x.r.nom} (jusqu’à 1 point de plus)` : `${x.x.r.nom} (jusqu’à ${fmt(x.possible, 0)} points de plus)`))}.`}</p>}
      <p className="dp-aide">Hypothèses : chaque livraison qui dépend de ce pays perd la part choisie, sans remplacement. La perte en amont est comptée dès le premier jour ; en réalité, les stocks de vos fournisseurs la retardent. Pour fermer un détroit ou préparer une réponse, utilisez <a href="scenarios.html">Scénarios</a>.</p></div></section>;
}
