/* Vos points de rupture : chaque passage et chaque pays fournisseur testés seuls, classés par effet. */
import { useState } from "react";
import { jours, meur, pct } from "../lib/scenarios.js";
import { Segments } from "./base.jsx";

export function Ruptures({ p, duree, actif, choisir }) {
  const manque = p.liste.some(x => x.r.nonCouvert > 0 || x.r.joursArret), [vue, voir] = useState(null), [tout, etendre] = useState(false), v = vue || (manque ? "manque" : "touche");
  const f = x => v === "manque" ? x.r.nonCouvert : x.touche, l = p.liste.filter(x => v !== "manque" || x.r.joursArret).sort((a, b) => f(b) - f(a) || b.r.joursArret - a.r.joursArret), m = Math.max(1e-9, ...l.map(f));
  return <section id="ruptures" className="bande sc-etape" aria-labelledby="t-ruptures">
    <h2 className="sec" id="t-ruptures">Vos points de rupture</h2>
    <p className="aide-s">La question inverse : au lieu de choisir une crise, cherchez le blocage qui vous ferait le plus mal. Utile pour découvrir un risque auquel vous n’aviez pas pensé.</p>
    <div className="card sc-bloc">
      <div className="sc-tete"><p>{`Quel événement, à lui seul, vous ferait le plus de mal ? Nous avons arrêté totalement, un par un, ${p.passages} passages et ${p.pays > 1 ? `vos ${p.pays} pays fournisseurs` : "votre pays fournisseur"}, pendant ${jours(duree)}.`}</p>
        <Segments label="Mesure du classement" radio valeur={v} onChoix={voir} options={[["manque", "Ce qui manquerait"], ["touche", "Ce qui serait coupé ou retardé"]]} /></div>
      {!l.length ? <p className="empty">{v === "manque" ? "Aucun de ces événements, pris seul, n’épuise vos stocks sur cette durée. Regardez l’autre mesure pour voir lesquels vous touchent." : "Aucun de ces événements ne touche vos achats."}</p> : <ol className="sc-rupt">{(tout ? l : l.slice(0, 8)).map((x, i) => <li key={x.genre + x.nom}>
        <button type="button" aria-pressed={actif === x.genre + (x.s.passages?.[0] || x.s.pays[0][0])} onClick={() => choisir(x.s)}><span className="ru-r">{i + 1}</span><span className="ru-n"><b>{x.nom}</b><small>{x.genre === "passage" ? "passage fermé" : "pays à l’arrêt"}</small></span>
          <span className="track"><i style={{ width: `${(100 * f(x) / m).toFixed(1)}%`, "--c": v === "manque" ? "var(--danger)" : "var(--serie)" }} /></span><span className="ru-v"><b>{meur(f(x))}</b><small>{x.r.joursArret ? `${jours(x.r.joursArret)} de manque` : x.t.perdu > .05 ? `${pct(x.t.perdu)} coupés, stocks suffisants` : `retard de ${jours(x.t.jours)}, stocks suffisants`}</small></span></button></li>)}</ol>}
      {l.length > 8 && <button type="button" className="btn mini" aria-expanded={tout} onClick={() => etendre(!tout)}>{tout ? "Réduire la liste" : `Voir les ${l.length} événements`}</button>}
      <p className="src-note">{v === "manque" ? "Valeur des besoins que ni les livraisons ni le stock ne couvrent." : "Valeur des livraisons perdues ou retardées pendant la crise, même si le stock suffit."}{" "}{p.sans > 1 ? `${p.sans} événements testés ne touchent pas vos achats.` : ""} Cliquez sur une ligne pour ouvrir le scénario. Ce classement ne dit pas ce qui est probable.</p>
    </div>
  </section>;
}
