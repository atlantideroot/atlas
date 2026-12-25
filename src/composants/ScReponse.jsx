/* Scénarios, étape 4 : trois moyens de répondre, avant et après ; coût d'un jour d'arrêt saisi par le client. */
import { fmt, nomPays } from "../lib/donnees.js";
import { SANS, aReponse, jours, meur } from "../lib/scenarios.js";
import { lireNombre, ecrireNombre } from "../lib/echange.js";
import { LG } from "../lib/langue.js";
import { useState } from "react";
import { Segments } from "./base.jsx";
import { Reglage } from "./ScReglages.jsx";
import { Besoins, horizon } from "./ScEffet.jsx";
import { Aller } from "./Habillage.jsx";

const J = LG === "fr" ? "j" : "d", TYPE = { stock: 30, max: 30, delai: 60, conso: 10 };
const kilo = v => v >= 1000 ? meur(v / 1000) : LG === "en" ? `€${fmt(v, 0)}k` : `${fmt(v, 0)}\u00a0k€`;
export const joursPerdus = (r, arret) => arret.base === "vital" ? r.joursArretVital : r.joursArret;
export const perte = (r, arret) => arret.v ? kilo(arret.v * joursPerdus(r, arret)) : null;
/* gain par rapport à « sans réponse » : écrit en toutes lettres */
const Gain = ({ avant, apres, dire }) => avant - apres > 1e-9 ? <small className="gain">{dire(avant - apres)}</small> : null;

function CoutArret({ arret, poser }) {
  const [t, taper] = useState(arret.v ? ecrireNombre(arret.v) : ""), v = t.trim() ? lireNombre(t) : 0, faux = v === null || v > 1e7;
  const ecrire = x => { taper(x); const n = x.trim() ? lireNombre(x) : 0; if (n !== null && n <= 1e7) poser({ ...arret, v: n }); };
  return <div className="sc-cout">
    <label><span>Ce que vous coûte un jour d’arrêt, en milliers d’euros (facultatif)</span><input className="field" inputMode="decimal" value={t} onChange={e => ecrire(e.target.value)} placeholder="Votre chiffre" aria-invalid={faux || undefined} /></label>
    <Segments label="Jours à compter" radio valeur={arret.base} onChoix={b => poser({ ...arret, base: b })} options={[["tous", "Dès qu’un achat manque"], ["vital", "Seulement un achat indispensable"]]} />
    <p className="sc-aide" role={faux ? "alert" : undefined}>{faux ? "Entrez un nombre, par exemple 250." : "C’est votre chiffre. Il reste dans ce navigateur et n’est pas écrit dans le lien de partage."}</p>
  </div>;
}
export function Reponse({ d, s, changer, c, arret, poserArret }) {
  const { base, avec } = c, p = s.reponse, on = aReponse(s), maj = o => changer({ ...s, reponse: { ...p, ...o } }), H = horizon(base, avec);
  const l = [[on ? "Sans réponse" : "Aujourd’hui", base, "base"], ...(c.stock ? [[`Stock seul, ${jours(p.stock)} de plus`, c.stock]] : []), ...(c.max ? [[`Autres pays seuls, ${p.max} % au plus, après ${jours(p.delai)}`, c.max]] : []), ...(c.conso ? [[`Consommation seule, ${p.conso} % de moins`, c.conso]] : []), ...(on ? [["Toute votre réponse", avec, "total"]] : [])];
  const relais = avec.lignes.filter(x => x.perdu > .05);
  return <section id="reponse" className="bande sc-etape" aria-labelledby="t-reponse">
    <h2 className="sec" id="t-reponse">Préparer une réponse</h2>
    <p className="aide-s">Trois leviers : stocker plus, acheter ailleurs, consommer moins. Réglez-les et comparez le tableau : vous voyez lequel supprime le plus de jours de manque.</p>
    <div className="card sc-bloc">
      <div className="sc-champs trois">
        <div><Reglage titre="Stock en plus, constitué avant la crise" valeur={p.stock} max={365} signe unite={J} onChoix={v => maj({ stock: v })} aide="Ajouté au stock de chaque achat." />
          {c.ilFaut > 0 && <p className="sc-aide">{`Pour que rien ne manque avec le stock seul, il faudrait ${jours(c.ilFaut)} de plus sur l’achat le plus fragile.`}{" "}{c.ilFaut <= 365 && p.stock !== c.ilFaut && <button type="button" className="linkish" onClick={() => maj({ stock: c.ilFaut })}>Essayer</button>}</p>}</div>
        <div><Reglage titre="Part achetée à d’autres pays" valeur={p.max} max={100} onChoix={v => maj({ max: v })} aide="Part maximale de vos besoins, achetée seulement pour remplacer ce qui est coupé." />
          <Reglage titre="Délai avant la première livraison" valeur={p.delai} max={365} unite={J} onChoix={v => maj({ delai: v })} aide="Trouver, qualifier, signer et transporter." />{d.intrants.some(i => i.delai !== undefined) && <p className="faint">Les achats dont vous avez saisi le délai gardent le leur.</p>}</div>
        <div><Reglage titre="Consommation en moins pendant la crise" valeur={p.conso} max={60} onChoix={v => maj({ conso: v })} aide="Pour les achats touchés : priorités de production, substitution, recyclage." /></div>
      </div>
      <p className="actions sc-actions">{!on ? <button type="button" className="btn ghost mini" onClick={() => maj(TYPE)}>Essayer un exemple de réponse</button> : <button type="button" className="btn ghost mini" onClick={() => maj(SANS)}>Retirer la réponse</button>}</p>
      {on && base.joursArret > 0 && <><h3>Avant et après</h3><Besoins r={base} avec={avec} H={H} id="sb-reponse" /></>}
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Effet de chaque moyen"><table className="data sc-avant"><thead><tr><th scope="col">Moyen</th><th scope="col" className="num">Jours de manque</th><th scope="col" className="num">Premier manque</th><th scope="col" className="num">Dépense exposée</th><th scope="col" className="num">Besoins non couverts</th>{arret.v > 0 && <th scope="col" className="num">Perte, selon votre chiffre</th>}</tr></thead>
        <tbody aria-live="polite">{l.map(([n, r, k]) => { const f = r.ruptures.length ? Math.min(...r.ruptures.map(x => x.tient)) : null; return <tr key={n} className={k === "total" ? "actif" : ""}><th scope="row">{n}</th>
          <td className="num">{fmt(r.joursArret, 0)}{k !== "base" && <Gain avant={base.joursArret} apres={r.joursArret} dire={v => `${jours(v)} de moins`} />}</td><td className="num">{f === null ? "aucun" : `jour ${fmt(f + 1, 0)}`}</td>
          <td className="num">{meur(r.arisque)}{k !== "base" && <Gain avant={base.arisque} apres={r.arisque} dire={v => `${meur(v)} de moins`} />}</td><td className="num">{meur(r.nonCouvert)}{k !== "base" && <Gain avant={base.nonCouvert} apres={r.nonCouvert} dire={v => `${meur(v)} de moins`} />}</td>
          {arret.v > 0 && <td className="num">{perte(r, arret)}{k !== "base" && <Gain avant={arret.v * joursPerdus(base, arret)} apres={arret.v * joursPerdus(r, arret)} dire={v => `${kilo(v)} de moins`} />}</td>}</tr>; })}</tbody></table></div>
      {on && <p className="src-note">Les gains de chaque moyen ne s’additionnent pas : deux moyens peuvent couvrir le même manque.</p>}
      {p.max > 0 && relais.length > 0 && <details className="sc-plus"><summary>Quels autres pays pourraient livrer ?</summary><ul className="sc-relais">{relais.map(x => <li key={x.id}><b>{x.r.nom}</b> <span>{x.autres.length ? x.autres.map(a => `${nomPays(a.iso)} (${fmt(a.plafond, 0)} % au plus${a.jours > .5 ? `, ${jours(a.jours)} de mer` : ""})`).join(", ") : "Aucun autre pays exportateur n’échappe à cette crise dans nos données."}</span>{" "}<Aller href={`alternatives.html?k=${encodeURIComponent(x.k)}`}>Comparer</Aller></li>)}</ul></details>}
      <CoutArret arret={arret} poser={poserArret} />
    </div>
  </section>;
}
