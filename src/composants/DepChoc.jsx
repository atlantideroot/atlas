/* « Dépendances cachées » : un pays s'arrête. Ce qui est touché directement, ce qui l'est par ricochet, et ce qu'une analyse au premier rang aurait montré. */
import { useMemo } from "react";
import { fmt, nomPays } from "../lib/donnees.js";
import { chocAmont } from "../lib/amont.js";
import { enJours, pc } from "../lib/constats.js";
import { lePays, liste } from "../i18n/accords.js";
import { Section } from "./base.jsx";
import { Confiance } from "./DepCommun.jsx";

/* mêmes mots en tête de colonne et, sur téléphone, devant chaque valeur */
const COLS = ["Part perdue", "Direct", "Par ricochet", "Stock, vu du premier rang", "Stock, avec l’amont"];
const Tient = ({ r, duree, touche }) => !touche ? <span className="faint">Pas touché</span> : r.manque ? <><b className="dp-mq">{r.tient ? enJours(r.tient) : "Manque dès le premier jour"}</b><small>{r.tient ? `puis il manque des livraisons pendant ${enJours(r.manque)}` : `pendant ${enJours(r.manque)}`}</small></> : <>{`Suffit pour ${enJours(duree)}`}</>;
function phrase(c, pays) {
  const n = c.lignes.length, qui = lePays(pays);
  if (!n) return `Aucun de vos achats identifiés ne dépend de ce pays : ${nomPays(pays)}.`;
  if (!c.directs) return `Une analyse de vos seuls fournisseurs ne montrerait rien. En remontant la chaîne, ${n > 1 ? `${n} achats sont touchés` : "un achat est touché"} : ${liste(c.lignes.map(l => l.x.r.nom))}.`;
  if (!c.ricochets && c.perdu - c.perduDirect < .5) return `Tout était déjà visible chez vos fournisseurs directs (${qui}) : ${pc(c.perdu)} de vos dépenses.`;
  return `Au premier rang, ${pc(c.perduDirect)} de vos dépenses sont perdues. En remontant la chaîne, c’est ${pc(c.perdu)}.`;
}
export function Choc({ d, A, choc, regler }) {
  const c = useMemo(() => chocAmont(d, A, choc), [d, A, choc]), l = A.pays.filter(p => p.reel >= .1 || p.iso === choc.pays).map(p => [p.iso, nomPays(p.iso)]).sort((a, b) => a[1].localeCompare(b[1], "fr")), m = Math.max(1, ...c.lignes.map(x => x.total));
  if (!l.some(p => p[0] === choc.pays)) l.unshift([choc.pays, nomPays(choc.pays)]);
  return <><Section id="choc">Et si ce pays s’arrêtait ?</Section><p className="aide-s">Testez l’arrêt d’un pays, même s’il n’est pas votre fournisseur. Le tableau sépare ce que vous auriez vu venir de ce qui vous toucherait par ricochet.</p>
    <div className="card dp-choc"><div className="dp-regl">
      <label><span>Pays touché</span><select className="field" value={choc.pays} onChange={e => regler({ ...choc, pays: e.target.value })}>{l.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
      <label><span>Livraisons perdues <output>{`${choc.perte} %`}</output></span><input type="range" min="10" max="100" step="5" value={choc.perte} aria-valuetext={`${choc.perte} %`} onChange={e => regler({ ...choc, perte: +e.target.value })} /></label>
      <label><span>Durée <output>{enJours(choc.duree)}</output></span><input type="range" min="15" max="365" step="5" value={choc.duree} aria-valuetext={enJours(choc.duree)} onChange={e => regler({ ...choc, duree: +e.target.value })} /></label></div>
      <p className="dp-phrase" aria-live="polite">{phrase(c, choc.pays)}{c.ruptures > c.rupturesDirect && ` ${c.ruptures - c.rupturesDirect > 1 ? `${c.ruptures - c.rupturesDirect} manques de plus apparaissent` : "Un manque de plus apparaît"} quand on compte l’amont.`}</p>
      {c.lignes.length > 0 && <div className="table-wrap" tabIndex={0} role="region" aria-label="Achats touchés par ce choc"><table className="data dp-ct"><thead><tr><th scope="col">Achat</th><th scope="col">{COLS[0]}</th><th scope="col" className="num">{COLS[1]}</th><th scope="col" className="num">{COLS[2]}</th><th scope="col">{COLS[3]}</th><th scope="col">{COLS[4]}</th></tr></thead>
        <tbody>{c.lignes.map(x => <tr key={x.x.id}><th scope="row">{x.x.r.nom}<small>{`stock de ${enJours(x.x.stock)}`}</small></th><td data-l={COLS[0]}><span className="dp-perte" role="img" aria-label={`${pc(x.total)} perdus`}><i className="dir" style={{ width: `${100 * x.direct / m}%` }} /><i className="ric" style={{ width: `${100 * x.ricochet / m}%` }} /></span></td><td className="num" data-l={COLS[1]}>{pc(x.direct)}</td><td className="num" data-l={COLS[2]}><b>{pc(x.ricochet)}</b></td>
          <td data-l={COLS[3]}><Tient r={x.premier} duree={choc.duree} touche={x.direct >= .05} /></td><td data-l={COLS[4]}><Tient r={x.amont} duree={choc.duree} touche /></td></tr>)}</tbody></table></div>}
      {c.lignes.some(x => x.ricochet >= .5) && <ul className="dp-par">{c.lignes.filter(x => x.ricochet >= .5).map(x => <li key={x.x.id}><b>{x.x.r.nom}</b> <span>{`touché à travers : ${liste(x.par.slice(0, 4).map(nomPays))}`}</span> <Confiance n={x.conf} /></li>)}</ul>}
      {(c.possibles.length > 0 || c.lignes.some(x => x.possible >= 1)) && <p className="dp-aide">{`Ce pays produit aussi des ressources dont l’origine reste inconnue chez vous. La perte pourrait donc être plus forte pour : ${liste([...c.lignes.filter(x => x.possible >= 1), ...c.possibles].map(x => x.possible < 1.5 ? `${x.x.r.nom} (jusqu’à 1 point de plus)` : `${x.x.r.nom} (jusqu’à ${fmt(x.possible, 0)} points de plus)`))}.`}</p>}
      <p className="dp-leg-c"><span className="dir">Perte directe</span><span className="ric">Perte par ricochet</span></p>
      <p className="dp-aide">Hypothèses : chaque livraison qui dépend de ce pays perd la part choisie, sans remplacement. La perte en amont est comptée dès le premier jour ; en réalité, les stocks de vos fournisseurs la retardent. Pour fermer un détroit ou préparer une réponse, utilisez <a href="scenarios.html">Scénarios</a>.</p></div></>;
}
