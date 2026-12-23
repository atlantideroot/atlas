/* Scénarios : résumé d'une page, imprimé à la place de la page ; exports CSV. */
import { dateFr, fmt, fmtMd } from "../lib/donnees.js";
import { csv, ecrireNombre, nomFichier, telecharger } from "../lib/echange.js";
import { aReponse, chocs, jours, lejour, meur, modele, pct, suppose, synthese, titreDe, verdict } from "../lib/scenarios.js";
import { Axe, Frise, Legende, etat, horizon } from "./ScEffet.jsx";
import { perte } from "./ScReponse.jsx";

const a1 = v => ecrireNombre(Math.round(v * 100) / 100), rythme = s => [`Durée : ${jours(s.duree)}`, ...(s.montee ? [`Montée : ${jours(s.montee)}`] : []), ...(s.reprise ? [`Reprise : ${jours(s.reprise)}`] : [])];
const reponses = s => [...(s.reponse.stock ? [`${jours(s.reponse.stock)} de stock en plus`] : []), ...(s.reponse.max ? [`${s.reponse.max} % au plus achetés à d’autres pays après ${jours(s.reponse.delai)}`] : []), ...(s.reponse.conso ? [`${s.reponse.conso} % de consommation en moins`] : [])];
export function exporterResultats(d, s, c) {
  const nb = x => x.rupture ? x.tient + 1 : "", l = x => { const y = c.avec.lignes.find(z => z.id === x.id); return [x.r.nom, a1(x.depense), a1(x.stock), a1(x.perdu), a1(x.retarde), a1(x.jours), nb(x), x.manque, a1(100 * x.pire.part), Number.isFinite(x.retour) ? x.retour + 1 : "", a1(x.arisque), a1(x.nonCouvert), Math.ceil(x.besoin - 1e-6), ...(aReponse(s) ? [nb(y), y.manque, a1(y.arisque), a1(y.nonCouvert)] : [])]; };
  telecharger(`atlas-scenario-${nomFichier(titreDe(s))}.csv`, csv([["Scénario", titreDe(s)], ["Hypothèses", [...chocs(s), ...rythme(s)].join(" ; ")], ["Réponse", reponses(s).join(" ; ") || "aucune"], [],
    ["Achat", "Dépense (M€ par an)", "Stock (jours)", "Livraisons coupées (%)", "Livraisons retardées (%)", "Retard (jours)", "Premier jour de manque", "Jours de manque", "Manque du pire jour (%)", "Retour à la normale (jour)", "Dépense exposée (M€)", "Besoins non couverts (M€)", "Stock qu’il faudrait (jours)", ...(aReponse(s) ? ["Avec réponse : premier jour de manque", "Avec réponse : jours de manque", "Avec réponse : dépense exposée (M€)", "Avec réponse : besoins non couverts (M€)"] : [])], ...c.base.lignes.map(l)]), "text/csv;charset=utf-8");
}
export function exporterJours(s, c) {
  const n = Math.max(c.base.fin, ...c.base.lignes.map(x => x.fin)), rep = aReponse(s), v = (r, t) => a1(100 - 100 * (r.manqueJour[t] || 0));
  telecharger(`atlas-jours-${nomFichier(titreDe(s))}.csv`, csv([["Jour", "Besoins couverts (%)", ...(rep ? ["Besoins couverts avec réponse (%)"] : []), ...c.base.lignes.map(x => `Stock en jours : ${x.r.nom}`)], ...Array.from({ length: n }, (_, t) => [t + 1, v(c.base, t), ...(rep ? [v(c.avec, t)] : []), ...c.base.lignes.map(x => a1(x.niveaux[t] ?? x.stockDepart))])]), "text/csv;charset=utf-8");
}
export function Resume({ d, s, c, monde, arret, dossier }) {
  const m = modele(s), { base, avec } = c, t = synthese(base), H = horizon(base), rep = aReponse(s), l = base.lignes.slice(0, 12);
  const lignes = [["Jours où un achat manque", r => fmt(r.joursArret, 0)], ["Premier manque", r => r.ruptures.length ? `jour ${lejour(Math.min(...r.ruptures.map(x => x.tient)))}` : "aucun"], ["Dépense exposée", r => meur(r.arisque)], ["Besoins non couverts", r => meur(r.nonCouvert)], ["Retour à la normale", r => r.retour === Infinity ? "jamais" : r.retour ? `jour ${lejour(r.retour)}` : "immédiat"], ...(arret.v ? [["Perte, selon votre coût d’un jour d’arrêt", r => perte(r, arret)]] : [])];
  return <div className="sc-resume">
    <p className="re-h"><b>L’Atlas</b><span>{`Résumé de scénario, ${dateFr(new Date())}`}</span></p>
    <h1>{titreDe(s)}</h1>
    <p className="re-hyp"><b>Hypothèses.</b> {suppose(s, m)} {rythme(s).join(" ; ")}.</p>
    {dossier && <>
      <p className="re-v">{verdict(base, t, s).phrase}</p>
      <div className="re-2"><div><h2>Les chiffres</h2><table><thead><tr><td /><th scope="col">Sans réponse</th>{rep && <th scope="col">Avec réponse</th>}</tr></thead><tbody>{lignes.map(([n, f]) => <tr key={n}><th scope="row">{n}</th><td>{f(base)}</td>{rep && <td>{f(avec)}</td>}</tr>)}</tbody></table></div>
        <div><h2>La réponse testée</h2><p>{rep ? reponses(s).join(" ; ") + "." : "Aucune réponse n’a été testée."}</p><h2>Dans le monde</h2><p>{`Énergie : ${fmtMd(monde.energie.perdu)} coupés et ${fmtMd(monde.energie.retarde)} retardés, en rythme annuel. Matériaux : ${fmtMd(monde.mat.perdu)} coupés et ${fmtMd(monde.mat.retarde)} retardés.`}</p></div></div>
      <h2>Achat par achat{d.nom ? `, ${d.nom}` : ""}</h2>
      <ul className="sc-lignes">{l.map(x => <li key={x.id}><span className="sc-nom">{x.r.nom}<small>{`${pct(x.perdu)} coupés, stock ${jours(x.stock)}`}</small></span><Frise x={x} r={base} H={H} g={s.recharge} /><span className="sc-etat">{etat(x)}</span></li>)}</ul>
      <div className="sc-axe-l"><Axe H={H} duree={base.duree} /></div><Legende />
      {base.lignes.length > l.length && <p>{`Les ${l.length} achats les plus touchés sur ${base.lignes.length}.`}</p>}</>}
    {!dossier && <p>{`Dans le monde. Énergie : ${fmtMd(monde.energie.perdu)} coupés et ${fmtMd(monde.energie.retarde)} retardés, en rythme annuel. Matériaux : ${fmtMd(monde.mat.perdu)} coupés et ${fmtMd(monde.mat.retarde)} retardés.`}</p>}
    <p className="re-n">Estimations faites pour comparer, à partir de vos chiffres et d’hypothèses : ce ne sont pas des prévisions. Routes maritimes probables. Échanges déclarés à UN Comtrade.{arret.v ? " Le coût d’un jour d’arrêt est votre propre chiffre." : ""}</p>
  </div>;
}
