/* Scénarios, étape 2 : durée toujours visible ; chocs et rythme repliés. */
import { useState } from "react";
import { nomPays, srcLabel } from "../lib/donnees.js";
import { LG } from "../lib/langue.js";
import { PASSAGES, nomPassage, ressource } from "../lib/exposition.js";
import { complet, estVide } from "../lib/scenarios.js";
import { Croix, Puce } from "./base.jsx";
import { ChoixPays, ChoixRessource } from "./Outils.jsx";

const PRINCIPAUX = ["Détroit d’Ormuz", "Bab el-Mandeb", "Canal de Suez", "Détroit de Malacca", "Détroit de Taïwan", "Canal de Panama", "Bosphore et Dardanelles", "Cap de Bonne-Espérance"];
const J = LG === "en" ? "d" : LG === "es" ? "d" : "j";
export function Curseur({ valeur, onChoix, min = 0, max = 100, pas = 5, unite = "%", label, signe }) {
  return <div className="sc-curseur"><input type="range" min={min} max={max} step={pas} value={valeur} aria-label={label} aria-valuetext={`${valeur} ${unite}`} onChange={e => onChoix(+e.target.value)} />
    <output>{valeur > 0 && (signe || min < 0) ? "+" : ""}{valeur}{LG === "en" && unite === "%" ? "" : "\u00a0"}{unite}</output></div>;
}
export const Reglage = ({ titre, aide, ...p }) => <div className="sc-reglage"><p className="sc-nom">{titre}</p><Curseur label={titre} {...p} />{aide && <p className="sc-aide">{aide}</p>}</div>;
const Oter = ({ onClick, label }) => <button type="button" className="sc-oter" aria-label={label} onClick={onClick}><Croix /></button>;

export function Reglages({ s, changer, ouvert, ouvrir }) {
  const [tous, voir] = useState(false), l = tous ? PASSAGES : PASSAGES.filter(p => PRINCIPAUX.includes(p) || s.passages.includes(p));
  const sansPart = p => { const x = { ...s.part }; delete x[p]; return x; };
  const bascule = p => changer(s.passages.includes(p) ? { ...s, passages: s.passages.filter(x => x !== p), part: sansPart(p) } : { ...s, passages: [...s.passages, p] });
  const maj = (c, i, v) => changer({ ...s, [c]: s[c].map((x, j) => j === i ? v : x) }), oter = (c, i) => changer({ ...s, [c]: s[c].filter((x, j) => j !== i) });
  const prix = (k, v) => { const p = { ...s.prix }; if (v === null) delete p[k]; else p[k] = v; changer({ ...s, prix: p }); };
  return <section id="regler" className="bande sc-etape" aria-labelledby="t-regler">
    <h2 className="sec" id="t-regler">Régler les hypothèses</h2>
    <p className="aide-s">Personne ne connaît la durée d’une crise à l’avance. Changez-la pour voir à partir de quand vos stocks ne suffisent plus.</p>
    <form className="card sc-saisie" onSubmit={e => e.preventDefault()} aria-label="Réglages du scénario">
      <Reglage titre="Durée de la crise" valeur={s.duree} min={7} max={365} pas={1} unite={J} onChoix={v => changer({ ...s, duree: v })} />
      <details className="sc-plus" open={ouvert} onToggle={e => ouvrir(e.currentTarget.open)}><summary>Changer les passages, les pays, les restrictions ou les prix</summary>
        <div className="sc-champs">
          <fieldset><legend>Détroits et canaux</legend>
            <div className="chips">{l.map(p => <Puce key={p} on={s.passages.includes(p)} c="var(--danger)" onClick={() => bascule(p)}>{nomPassage(p)}</Puce>)}</div>
            <button type="button" className="linkish" aria-expanded={tous} onClick={() => voir(!tous)}>{tous ? "Voir moins" : `Voir les ${PASSAGES.length} passages`}</button>
            {s.passages.length > 0 && <p className="sc-aide">Capacité perdue : 100 % ferme le passage, 40 % laisse encore passer six navires sur dix.</p>}
            {s.passages.map(p => <div className="sc-ligne" key={p}><span className="sc-nom">{nomPassage(p)}</span><Oter label={`Retirer ${nomPassage(p)}`} onClick={() => bascule(p)} />
              <Curseur label={`Capacité perdue : ${nomPassage(p)}`} valeur={s.part[p] ?? 100} onChoix={v => changer({ ...s, part: v < 100 ? { ...s.part, [p]: v } : sansPart(p) })} /></div>)}
          </fieldset>
          <fieldset><legend>Pays à l’arrêt</legend>
            {s.pays.map(([iso, v], i) => <div className="sc-ligne" key={iso}><span className="sc-nom">{nomPays(iso)}</span><Oter label={`Retirer ${nomPays(iso)}`} onClick={() => oter("pays", i)} />
              <Curseur label={`Exportations perdues : ${nomPays(iso)}`} valeur={v} onChoix={x => maj("pays", i, [iso, x])} /></div>)}
            <ChoixPays valeur="" aria-label="Ajouter un pays à l’arrêt" onChoix={iso => iso && !s.pays.some(x => x[0] === iso) && changer({ ...s, pays: [...s.pays, [iso, 100]] })} />
            <p className="sc-aide">Le pourcentage est la part de ses exportations qui n’arrive plus.</p>
          </fieldset>
          <fieldset><legend>Restriction d’exportation</legend>
            {s.restrictions.map(([iso, k, v], i) => <div className="sc-ligne" key={i}><span className="sc-nom">{srcLabel(k)}</span><Oter label={`Retirer la restriction sur ${srcLabel(k)}`} onClick={() => oter("restrictions", i)} />
              <ChoixPays valeur={iso} aria-label={`Pays qui restreint : ${srcLabel(k)}`} onChoix={a => !s.restrictions.some((x, j) => j !== i && x[0] === a && x[1] === k) && maj("restrictions", i, [a, k, v])} />
              <Curseur label={`Part bloquée : ${srcLabel(k)}`} valeur={v} onChoix={x => maj("restrictions", i, [iso, k, x])} /></div>)}
            <ChoixRessource valeur="" aria-label="Ajouter une restriction sur une ressource" onChoix={k => { const a = ressource(k)?.export.find(([iso]) => !s.restrictions.some(x => x[0] === iso && x[1] === k))?.[0]; if (a) changer({ ...s, restrictions: [...s.restrictions, [a, k, 100]] }); }} />
            <p className="sc-aide">Choisissez la ressource, puis le pays qui la retient.</p>
          </fieldset>
          <fieldset><legend>Choc de prix</legend>
            {Object.entries(s.prix).map(([k, v]) => <div className="sc-ligne" key={k}><span className="sc-nom">{srcLabel(k)}</span><Oter label={`Retirer le choc sur ${srcLabel(k)}`} onClick={() => prix(k, null)} />
              <Curseur label={`Variation du prix : ${srcLabel(k)}`} valeur={v} min={-50} max={300} onChoix={x => prix(k, x)} /></div>)}
            <ChoixRessource valeur="" aria-label="Ajouter un choc de prix sur une ressource" onChoix={k => k && s.prix[k] === undefined && prix(k, 30)} />
            <p className="sc-aide">C’est votre hypothèse : L’Atlas ne prévoit pas les prix.</p>
          </fieldset>
        </div>
        <button type="button" className="btn ghost mini" disabled={estVide(s)} onClick={() => changer({ ...complet({}), duree: s.duree, reponse: s.reponse })}>Effacer tous les chocs</button>
      </details>
      <details className="sc-plus"><summary>Réglages avancés : vitesse de la crise et de la reprise</summary>
        <div className="sc-champs">
          <Reglage titre="Montée de la crise" valeur={s.montee} max={180} unite={J} onChoix={v => changer({ ...s, montee: v })} aide="0 : tout s’arrête le premier jour. Sinon, les pertes augmentent un peu chaque jour." />
          <Reglage titre="Reprise progressive" valeur={s.reprise} max={365} unite={J} onChoix={v => changer({ ...s, reprise: v })} aide="Jours qui s’ajoutent après la crise, pendant lesquels les pertes diminuent jusqu’à zéro." />
          <Reglage titre="Rythme pour refaire le stock" valeur={s.recharge} min={5} max={100} signe onChoix={v => changer({ ...s, recharge: v })} aide="Ce que vous achetez en plus de vos besoins, une fois la crise finie, pour retrouver votre stock de départ." />
        </div>
      </details>
    </form>
  </section>;
}
