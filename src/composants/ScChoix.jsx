/* Scénarios, étape 1 : la bibliothèque (filtre, recherche, effet sur le dossier) et la fiche du scénario choisi. */
import { useMemo, useState } from "react";
import { couleurRisque, net } from "../lib/donnees.js";
import { BIBLIOTHEQUE, FAMILLES } from "../lib/bibliotheque.js";
import { chocs, depuisModele, jours, modele, suppose, titreDe } from "../lib/scenarios.js";
import { Lien, Puce } from "./base.jsx";

/* l'effet en trois mots, avec sa couleur */
export function effet(r) {
  if (r.ruptures.length) return { n: 5, t: r.ruptures.length > 1 ? `${r.ruptures.length} achats manquent` : "1 achat manque" };
  if (r.lignes.some(x => x.perdu > .05)) return { n: 3, t: "Stocks suffisants" };
  return r.touchees.length ? { n: 2, t: "Retards couverts" } : { n: 1, t: "Pas touché" };
}
export const Effet = ({ r }) => { const e = effet(r); return <span className="niveau" style={{ "--rc": couleurRisque(e.n) }}>{e.t}</span>; };
const famille = k => FAMILLES.find(f => f[0] === k)?.[1];
const cherche = BIBLIOTHEQUE.map(m => [m.id, net([m.nom, m.histoire, m.suppose, m.precedent?.fait, famille(m.famille)].join(" "))]);

export function Choix({ s, classement, choisir, surMesure, children }) {
  const [f, filtrer] = useState(null), [q, chercher] = useState(""), m = modele(s);
  const mots = net(q).split(" ").filter(Boolean), gardes = new Set(cherche.filter(([, t]) => mots.every(x => t.includes(x))).map(x => x[0]));
  const l = (classement || BIBLIOTHEQUE.map(x => ({ m: x }))).filter(x => (!f || x.m.famille === f) && gardes.has(x.m.id));
  return <section id="choisir" className="bande sc-etape" aria-labelledby="t-choisir">
    <h2 className="sec" id="t-choisir">Choisir une crise</h2>
    <p className="aide-s">Prenez une crise prête ou composez la vôtre. Tout le reste de la page se recalcule pour elle. La liste commence par celles qui vous toucheraient le plus.</p>
    <div className="sc-filtres">
      <div className="chips" role="group" aria-label="Famille de scénarios"><Puce on={!f} onClick={() => filtrer(null)}>Tous</Puce>{FAMILLES.map(([k, n]) => <Puce key={k} on={f === k} onClick={() => filtrer(f === k ? null : k)}>{n}</Puce>)}</div>
    </div>
    <div className="card sc-biblio">
      <div className="sc-liste">
        <input type="search" className="field" value={q} onChange={e => chercher(e.target.value)} placeholder="Pays, détroit ou matériau" aria-label="Chercher un scénario" />
        <p className="sc-tri" role="status">{l.length > 1 ? `${l.length} scénarios` : `${l.length} scénario`}{classement && l.length > 1 && ", du plus lourd au plus léger pour vous"}</p>
        <ul>{l.map(x => <li key={x.m.id}><button type="button" aria-pressed={m?.id === x.m.id} onClick={() => choisir(depuisModele(x.m))}><b>{x.m.nom}</b>{x.r ? <Effet r={x.r} /> : <small>{jours(x.m.s.duree)}</small>}</button></li>)}
          {!l.length && <li className="sc-rien">Aucun scénario ne correspond. Essayez un autre mot, ou composez le vôtre.</li>}</ul>
        <button type="button" className="btn ghost sc-mien" aria-pressed={!m} onClick={surMesure}>Composer mon scénario</button>
      </div>
      <Fiche s={s} m={m}>{children}</Fiche>
    </div>
  </section>;
}
function Fiche({ s, m, children }) {
  const l = chocs(s), v = Math.max(0, ...s.passages.map(p => s.part[p] ?? 100), ...s.pays.map(x => x[1]), ...s.restrictions.map(x => x[2]));
  return <div className="sc-fiche">
    <h3>{titreDe(s)}</h3>
    <p className="sc-hist">{m ? m.histoire : l.length ? "Votre propre scénario. Changez ses réglages juste en dessous." : "Aucun choc n’est défini. Fermez un passage, arrêtez un pays, ajoutez une restriction ou un choc de prix dans les réglages."}</p>
    {l.length > 0 && <dl className="sc-dl">
      {m && <><dt>Ce qu’on suppose</dt><dd>{suppose(s, m)}</dd></>}
      <dt>Durée</dt><dd>{jours(s.duree)}{s.reprise > 0 && `, puis ${jours(s.reprise)} de reprise`}</dd>
      {v > 0 && <><dt>Sévérité</dt><dd>{v >= 100 ? "Arrêt total" : `Arrêt partiel : ${v} %`}</dd></>}
      {m && <><dt>Déjà arrivé ?</dt><dd>{m.precedent ? <><b>{m.precedent.date}.</b> {m.precedent.fait} <Lien href={m.precedent.url}>{m.precedent.source}</Lien></> : "Aucun cas comparable retenu : nous n’avons pas trouvé de précédent solide."}</dd></>}
    </dl>}
    {children}
  </div>;
}
