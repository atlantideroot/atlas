/* Scénarios, étape 6 : jusqu'à six scénarios côte à côte, puis la matrice effet × probabilité (jugement de l'utilisateur). */
import { useMemo } from "react";
import { fmt, fmtMd } from "../lib/donnees.js";
import { aReponse, ecrire, estVide, impact, jours, lejour, lire, mesurer, meur, pct, titreDe } from "../lib/scenarios.js";
import { Segments } from "./base.jsx";

export const MAX = 6;
const CHAINE = [
  ["Jours où un achat manque", x => fmt(x.r.joursArret, 0)], ["Achats qui manquent", x => `${x.r.ruptures.length} sur ${x.r.lignes.length}`], ["Premier manque", x => x.t.premier ? `jour ${lejour(x.t.premier.tient)} (${x.t.premier.r.nom})` : "aucun"],
  ["Livraisons coupées", x => pct(x.t.perdu)], ["Livraisons retardées", x => pct(x.t.retarde)], ["Dépense exposée", x => meur(x.r.arisque)], ["Besoins non couverts", x => meur(x.r.nonCouvert)], ["Retour à la normale", x => x.r.retour === Infinity ? "jamais" : x.r.retour ? `jour ${lejour(x.r.retour)}` : "immédiat"]
];
const MONDE = [["Énergie coupée dans le monde", x => fmtMd(x.e.perdu)], ["Énergie retardée", x => fmtMd(x.e.retarde)], ["Matériaux coupés dans le monde", x => fmtMd(x.m.perdu)], ["Matériaux retardés", x => fmtMd(x.m.retarde)]];
const PROBA = [[1, "Faible"], [2, "Moyenne"], [3, "Forte"]], IMPACT = [[1, "Vos stocks suffisent"], [2, "Un achat manque"], [3, "Manque grave"]];
const PRIORITE = n => n >= 5 ? ["p3", "À préparer d’abord"] : n === 4 ? ["p2", "À surveiller"] : ["p1", "À garder en tête"];
const lettre = i => String.fromCharCode(65 + i);

export function Comparer({ d, s, ouvrir, dossier, liste, poser, avis, juger }) {
  const ici = ecrire(s), present = liste.includes(ici), cols = useMemo(() => liste.map(q => ({ q, ...mesurer(d, lire(q)) })), [d, liste]);
  const nom = c => titreDe(c.s) + (aReponse(c.s) ? ", avec réponse" : ""), sans = cols.filter(c => !avis[c.q]).length;
  return <section id="comparer" className="bande sc-etape" aria-labelledby="t-comparer">
    <h2 className="sec" id="t-comparer">Comparer et classer</h2>
    <p className="aide-s">Gardez jusqu’à six crises pour les voir côte à côte, puis donnez votre avis sur leur probabilité. Vous obtenez vos priorités, et les scénarios gardés peuvent figurer dans le rapport.</p>
    <div className="actions sc-actions">
      <button type="button" className="btn" disabled={present || liste.length >= MAX || estVide(s)} onClick={() => poser([...liste, ici])}>Ajouter le scénario affiché</button>
      <span className="sc-meta" role="status">{present ? "Le scénario affiché est dans la comparaison." : liste.length >= MAX ? `${MAX} scénarios au maximum : retirez-en un.` : `${liste.length} sur ${MAX}`}</span>
    </div>
    {!cols.length ? <p className="empty">Ajoutez le scénario affiché, choisissez-en un autre plus haut, puis ajoutez-le aussi. Vous pouvez comparer la même crise avec et sans réponse.</p> : <>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Scénarios comparés"><table className="data sc-comp">
        <thead><tr><td />{cols.map((c, i) => <th scope="col" key={c.q}><span className="sc-th"><i className="sc-lettre">{lettre(i)}</i> {nom(c)}</span><span className="sc-th-a"><button type="button" className="linkish" onClick={() => ouvrir(c.s)}>Ouvrir</button><button type="button" className="linkish" onClick={() => poser(liste.filter(q => q !== c.q))} aria-label={`Retirer de la comparaison : ${nom(c)}`}>Retirer</button></span></th>)}</tr></thead>
        <tbody>
          <tr><th scope="row">Durée</th>{cols.map(c => <td key={c.q}>{jours(c.s.duree)}</td>)}</tr>
          {[...(dossier ? CHAINE : []), ...MONDE].map(([n, f]) => <tr key={n}><th scope="row">{n}</th>{cols.map(c => <td key={c.q}>{f(c)}</td>)}</tr>)}
          {dossier && <tr className="sc-avis"><th scope="row">Probabilité selon vous</th>{cols.map(c => <td key={c.q}><Segments label={`Probabilité selon vous : ${nom(c)}`} valeur={avis[c.q]} onChoix={v => juger({ ...avis, [c.q]: avis[c.q] === v ? undefined : v })} options={PROBA} /></td>)}</tr>}
        </tbody></table></div>
      {dossier && <div className="card sc-bloc"><h3>Effet et probabilité</h3>
        <p className="sc-meta">{sans ? "Donnez votre avis sur la probabilité dans la dernière ligne du tableau : le scénario se place ici." : "L’effet vient du calcul. La probabilité est votre jugement."}</p>
        <table className="sc-matrice"><thead><tr><th scope="col">Probabilité</th>{IMPACT.map(([k, n]) => <th scope="col" key={k}>{n}</th>)}</tr></thead>
          <tbody>{[...PROBA].reverse().map(([p, n]) => <tr key={p}><th scope="row">{n}</th>{IMPACT.map(([k]) => { const [cl, mot] = PRIORITE(p + k); return <td key={k} className={cl}><small>{mot}</small>{cols.map((c, i) => avis[c.q] === p && impact(c.r) === k && <button type="button" key={c.q} onClick={() => ouvrir(c.s)} title={nom(c)}><i className="sc-lettre">{lettre(i)}</i><span>{nom(c)}</span></button>)}</td>; })}</tr>)}</tbody></table>
        <p className="src-note">Manque grave : un achat indispensable manque, ou un achat manque plus de 30 jours. L’Atlas ne donne aucune probabilité.</p></div>}
    </>}
  </section>;
}
