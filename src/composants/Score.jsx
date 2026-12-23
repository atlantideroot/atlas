/* Le score de 0 à 100 sur son échelle, et ce qui le compose : page « Mon exposition » et rapport. */
import { couleurRisque, fmt } from "../lib/donnees.js";
import { MOTS } from "../lib/points.js";
import { POIDS, niveau } from "../lib/exposition.js";
import { FACTEURS } from "../lib/constats.js";

const ZONES = [[0, 20], [20, 40], [40, 55], [55, 70], [70, 100]];
export const Echelle = ({ score }) => { const n = niveau(score); return <div className="echelle" role="img" aria-label={`Score ${score} sur 100, niveau ${MOTS[n]}`}>
  <div className="ech-z">{ZONES.map(([a, b], i) => <span key={a} style={{ flexGrow: b - a, "--rc": couleurRisque(i + 1) }} data-ici={i + 1 === n || undefined}><i />{MOTS[i + 1]}</span>)}</div>
  <svg className="ech-m" style={{ left: `${score}%` }} width="14" height="10" viewBox="0 0 14 10" aria-hidden="true"><path d="M1 1h12L7 9z" fill="currentColor" /></svg>
</div>; };
/* c : { concentration, pays, passage, marche } de 0 à 100 ; chaque ligne montre les points apportés au score */
export const Facteurs = ({ c, premier }) => <dl className="facteurs">{Object.entries(FACTEURS).map(([k, f]) => { const n = niveau(c[k]), max = 100 * POIDS[k];
  return <div key={k} data-premier={k === premier || undefined}><dt>{f.nom}</dt><dd className="fa-v"><b>{fmt(c[k] * POIDS[k], 0)}</b> {`points sur ${fmt(max, 0)}`}</dd>
    <dd className="fa-b"><span className="track" style={{ "--c": couleurRisque(n) }}><i style={{ width: `${c[k].toFixed(1)}%` }} /></span></dd><dd className="fa-t">{f.texte}{k === premier && <strong> C’est ce qui pèse le plus chez vous.</strong>}</dd></div>; })}</dl>;
