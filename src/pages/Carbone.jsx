/* « Taxe carbone » : troisième étape de « Mes obligations ». Coût du mécanisme carbone aux frontières (CBAM), de 2026 à 2034. */
import { useMemo } from "react";
import { fmt, nomPays } from "../lib/donnees.js";
import { aujourdhui, carbone, coutLigne, dateLongue, ecrire, nouvelId, useObligations, valeurDefaut } from "../lib/obligations.js";
import { ANNEES, BIENS, EXEMPTES, prixCbam, SOURCES_CARBONE } from "../lib/regles-ue.js";
import { Barres, Croix, Lien, Segments, Titre } from "../composants/base.jsx";
import { Tete } from "../composants/Habillage.jsx";
import { ChoixPays } from "../composants/Outils.jsx";
import { RoleDe } from "../composants/Guide.jsx";
import { Essai, Nombre, PageO, euros } from "../composants/Obl.jsx";

const ETAPES = [
  { id: "lignes", titre: "Saisir les importations", texte: "Une ligne par bien et par pays d’origine, avec les tonnes achetées en un an.",
    calcul: ["Sans émissions réelles, l’outil prend la valeur officielle du pays, puis la majore : 10 % en 2026, 20 % en 2027, 30 % ensuite, et 1 % pour les engrais.", "Un pays sans valeur propre reçoit celle des « autres pays », plus élevée."],
    limite: "Les biens sont regroupés : deux codes douaniers proches peuvent avoir des valeurs différentes. Vérifiez le code exact avant de déclarer." },
  { id: "hypotheses", titre: "Régler les hypothèses", texte: "Le prix du certificat suit le marché européen du carbone. Personne ne connaît celui de 2034.",
    calcul: ["Le prix de départ est le dernier publié par la Commission.", "La hausse annuelle s’applique chaque année après 2026."], limite: "Ce prix change chaque trimestre en 2026, puis chaque semaine à partir de 2027." },
  { id: "cout", titre: "Lire le coût", texte: "Le coût monte surtout parce que la part gratuite baisse chaque année, jusqu’à zéro.",
    calcul: ["Jusqu’à 50 tonnes par an au total, rien n’est dû.", "Au-delà, toutes les tonnes de l’année comptent, dès la première.", "L’hydrogène et l’électricité n’ont pas de seuil."], limite: "Les tonnes restent les mêmes chaque année dans ce calcul." },
  { id: "economie", titre: "Mesurer l’économie", texte: "Des émissions prouvées par le fournisseur remplacent la valeur officielle, souvent plus élevée.",
    calcul: ["Avec des émissions réelles : écart entre le coût officiel et le coût réel.", "Sans elles : écart obtenu si le fournisseur prouve seulement la moyenne de son pays, sans la majoration."], limite: "Un fournisseur très polluant peut, au contraire, coûter plus cher avec ses émissions réelles." },
  { id: "formule", titre: "Vérifier la formule", texte: "Tout le calcul est affiché, avec ses sources et ses simplifications.", calcul: [], limite: "C’est une estimation pour décider, pas une déclaration." }
];
const FAMILLES = [...new Set(BIENS.map(b => b.famille))], bien = id => BIENS.find(b => b.id === id);
const noter = o => ecrire(d => ({ ...d, carbone: { ...d.carbone, ...o } })), changer = (id, o) => ecrire(d => ({ ...d, carbone: { ...d.carbone, l: d.carbone.l.map(x => x.id === id ? { ...x, ...o } : x) } }));
const ajouter = () => lignes(l => [...l, { id: nouvelId(), b: "chaud", iso: "", t: 0, reel: null, paye: 0 }]);
function lignes(f) { ecrire(d => ({ ...d, carbone: { ...d.carbone, l: f(d.carbone.l) } })); }

function Ligne({ l }) {
  const b = bien(l.b), v = l.iso ? valeurDefaut(l.b, l.iso) : null, u = b.mwh ? "MWh" : "t", exempt = EXEMPTES.includes(l.iso);
  return <li><div className="ob-ca">
    <label className="champ large"><span>Bien importé</span><select className="field" value={l.b} onChange={e => changer(l.id, { b: e.target.value, reel: null })}>{FAMILLES.map(f => <optgroup key={f} label={f}>{BIENS.filter(x => x.famille === f).map(x => <option key={x.id} value={x.id}>{x.nom}</option>)}</optgroup>)}</select></label>
    <label className="champ"><span>Pays d’origine</span><ChoixPays valeur={l.iso} onChoix={v => changer(l.id, { iso: v })} /></label>
    <Nombre titre="Quantité par an" unite={u} valeur={l.t} videA={0} onChoix={v => changer(l.id, { t: v })} />
    <Nombre titre="Émissions réelles vérifiées (facultatif)" unite={b.mwh ? "t CO₂/MWh" : "t CO₂/t"} valeur={l.reel} onChoix={v => changer(l.id, { reel: v })} />
    <Nombre titre="Prix du carbone déjà payé à l’origine" unite="€/t CO₂" valeur={l.paye} videA={0} onChoix={v => changer(l.id, { paye: v })} disabled={l.reel === null} />
    <button type="button" className="ob-x" onClick={() => lignes(x => x.filter(y => y.id !== l.id))} aria-label={`Retirer ${b.nom}`}><Croix /></button></div>
    <p>{`Code douanier : ${b.nc}.`} {exempt ? "Ce pays n’est pas soumis à la taxe carbone aux frontières." : b.mwh ? "Aucune valeur par défaut n’est fournie ici pour l’électricité : la donnée officielle interdit la réutilisation commerciale. Indiquez les émissions."
      : v ? v.autre ? `Valeur officielle utilisée : ${fmt(v.v, 2)} t de CO₂ par tonne, celle des « autres pays ».` : `Valeur officielle du pays : ${fmt(v.v, 2)} t de CO₂ par tonne, avant majoration.` : l.iso ? "Aucune valeur officielle pour ce bien : indiquez les émissions réelles." : "Choisissez un pays."}
      {l.reel === null && !exempt && l.iso && " Le prix payé à l’origine n’est déduit que si les émissions réelles sont connues."}</p></li>;
}
function Cout({ d, c }) {
  const A = c.annees, h = d.carbone;
  if (!c.payees.length) return <p className="ob-phrase"><b>Rien à payer.</b> {c.tonnes > 0 ? `Vous importez ${fmt(c.tonnes, 1)} tonnes par an, sans dépasser le seuil de 50 tonnes. Surveillez le total : au-delà, toute l’année est due.` : "Aucune de vos lignes n’est soumise à la taxe, ou les quantités sont vides."}</p>;
  return <>{c.inconnues.length > 0 && <p className="ob-phrase"><b>Coût incomplet.</b> {`Il manque le pays ou les émissions pour : ${c.inconnues.map(l => bien(l.b).nom).join(", ")}.`}</p>}
    <div className="ob-kpis">{[0, 4, 8].map(i => <div key={i}><b>{euros(A[i].cout)}</b><span>{`Importations de ${A[i].a}`}</span></div>)}</div>
    <h3>Année par année</h3><Barres rows={A.map(x => ({ label: String(x.a), value: x.cout, display: euros(x.cout) }))} />
    <details className="ob-det"><summary>Voir le détail du calcul par année</summary><div className="ob-tab"><table className="data"><thead><tr><th>Année</th><th className="num">Part gratuite</th><th className="num">Majoration</th><th className="num">Prix du certificat</th><th className="num">Coût</th></tr></thead><tbody>{A.map(x => <tr key={x.a}><td>{x.a}</td><td className="num">{`${fmt(100 * x.gratuit, 1)} %`}</td><td className="num">{`${x.majoration} %`}</td><td className="num">{`${fmt(x.prix, 2)} €`}</td><td className="num">{euros(x.cout)}</td></tr>)}</tbody></table></div><p className="src-note">Majoration de 1 % pour les engrais.</p></details>
    <h3>Ligne par ligne</h3><div className="ob-tab"><table className="data"><thead><tr><th>Bien</th><th>Origine</th><th className="num">Émissions prises en compte en 2026</th><th className="num">Référence gratuite</th><th className="num">Coût 2026</th><th className="num">Coût 2034</th></tr></thead><tbody>{c.payees.map(l => { const a = coutLigne(l, ANNEES[0], h), z = coutLigne(l, ANNEES.at(-1), h); return <tr key={l.id}><td>{bien(l.b).nom}</td><td>{l.iso ? nomPays(l.iso) : "À préciser"}</td><td className="num">{a.inconnu ? "Inconnues" : <>{fmt(a.emissions, 2)} <small>{a.reel ? "réelles" : "officielles majorées"}</small></>}</td><td className="num">{a.inconnu ? "" : fmt(a.ref, 3)}</td><td className="num">{euros(a.cout)}</td><td className="num">{euros(z.cout)}</td></tr>; })}</tbody></table></div>
    <p className="aide-s ob-avant">Les certificats des importations de 2026 s’achètent à partir du 1er février 2027. La déclaration est due le 30 septembre 2027. Dès 2027, il faut détenir à chaque fin de trimestre au moins la moitié des certificats correspondant aux importations de l’année.</p></>;
}
function Economie({ d, c }) {
  const total = f => c.annees.reduce((s, x) => s + f(x), 0), reelles = c.payees.filter(l => l.reel !== null).length, eco = total(x => x.defaut - x.cout), reste = total(x => x.cout - x.preuve), h = d.carbone;
  const par = c.payees.map(l => ({ l, gain: ANNEES.reduce((s, a) => s + (l.reel !== null ? coutLigne(l, a, h, "defaut").cout - coutLigne(l, a, h).cout : coutLigne(l, a, h).cout - coutLigne(l, a, h, "preuve").cout), 0) })).sort((a, b) => b.gain - a.gain);
  return <><div className="ob-kpis deux"><div><b>{euros(eco)}</b><span>{eco < 0 ? "Surcoût des émissions réelles déjà indiquées, de 2026 à 2034" : "Économie des émissions réelles déjà indiquées, de 2026 à 2034"}</span><small>{`Lignes concernées : ${reelles} sur ${c.payees.length}`}</small></div><div><b>{euros(reste)}</b><span>Économie possible au minimum sur les autres lignes, de 2026 à 2034</span><small>Si le fournisseur prouve la moyenne de son pays</small></div></div>
    <h3>Les fournisseurs à interroger d’abord</h3><div className="ob-tab"><table className="data"><thead><tr><th>Bien</th><th>Origine</th><th>Émissions</th><th className="num">Économie, 2026 à 2034</th></tr></thead><tbody>{par.map(({ l, gain }) => <tr key={l.id}><td>{bien(l.b).nom}</td><td>{l.iso ? nomPays(l.iso) : "À préciser"}</td><td>{l.reel !== null ? "Réelles, déjà indiquées" : "À demander au fournisseur"}</td><td className="num">{euros(gain)}</td></tr>)}</tbody></table></div></>;
}
const TRIMESTRES = ["premier trimestre", "deuxième trimestre", "troisième trimestre", "quatrième trimestre"];
export default function Carbone() {
  const d = useObligations(), h = d.carbone, p = prixCbam(), c = useMemo(() => carbone(h), [h]);
  return <PageO page="carbone" etapes={ETAPES}>
    <Tete><Titre>Taxe carbone aux frontières</Titre><p className="lede">Depuis 2026, l’importateur d’acier, d’aluminium, de ciment, d’engrais, d’hydrogène ou d’électricité paie le CO₂ émis pour les produire hors de l’Union. Estimez votre facture jusqu’en 2034.</p></Tete>
    <RoleDe de="Vos importations par bien et par pays, et le prix du certificat." donne="Un coût par an, et ce que vaut une preuve d’émissions." sert="Prévoir un budget, négocier avec vos fournisseurs, comparer les origines." />
    <section className="bande"><h2 className="sec" id="lignes">Vos importations {h.l.length > 0 && <small>{h.l.length}</small>}</h2><p className="aide-s">Les émissions réelles sont celles de l’usine de votre fournisseur, vérifiées par un organisme accrédité. Si vous ne les avez pas, laissez la case vide : la valeur officielle s’applique.</p><Essai d={d} />
      {h.l.length > 0 && <ul className="ob-cl">{h.l.map(l => <Ligne key={l.id} l={l} />)}</ul>}<div className="actions ob-suite"><button type="button" className="btn" onClick={ajouter}>Ajouter une importation</button></div></section>
    <section className="bande"><h2 className="sec" id="hypotheses">Les hypothèses</h2><p className="aide-s">{`Prix officiel du ${TRIMESTRES[p.t - 1]} ${p.a} : ${fmt(p.v, 2)} € par tonne de CO₂, publié le ${dateLongue(p.publie)}.`}{p.hebdo && ` Dernier prix hebdomadaire, pour les importations suivantes : ${fmt(p.hebdo.v, 2)} €, publié le ${dateLongue(p.hebdo.publie)}.`}{p.attendu >= aujourdhui() && ` Prochain prix attendu le ${dateLongue(p.attendu)}.`} <Lien href={p.src}>Prix publiés par la Commission</Lien></p>
      <div className="ob-q"><Nombre titre="Prix du certificat en 2026" unite="€/t CO₂" valeur={h.prix ?? p.v} onChoix={v => noter({ prix: v })} /><Nombre titre="Hausse du prix par an" unite="%" valeur={h.hausse} videA={0} onChoix={v => noter({ hausse: v })} aide="0 par défaut : l’Atlas ne prévoit pas les prix" /></div>
      <div className="ob-on ob-l"><p>Baisse de la part gratuite</p><em>La Commission a proposé en juillet 2026 une baisse plus lente, jusqu’en 2038. Elle n’est pas adoptée.</em><Segments label="Baisse de la part gratuite" options={[["vigueur", "Loi en vigueur"], ["proposition", "Proposition de 2026"]]} valeur={h.calendrier} onChoix={v => noter({ calendrier: v })} /></div></section>
    <section className="bande"><h2 className="sec" id="cout">Ce que vous paieriez</h2><p className="aide-s">{h.l.length ? "Chaque montant correspond aux importations de l’année indiquée. Le paiement se fait l’année suivante." : "Ajoutez une importation pour voir le coût."}</p>{h.l.length > 0 && <Cout d={d} c={c} />}</section>
    {c.payees.length > 0 && <section className="bande"><h2 className="sec" id="economie">Ce que vaut une preuve d’émissions</h2><p className="aide-s">La valeur officielle est majorée exprès, pour pousser les fournisseurs à mesurer leurs émissions. Un rapport vérifié évite cette majoration.</p><Economie d={d} c={c} /></section>}
    <section className="bande"><h2 className="sec" id="formule">Le calcul</h2><p className="ob-formule">Coût = tonnes × [(émissions − référence × part gratuite) × prix du certificat − émissions × prix du carbone payé à l’origine]</p>
      <p className="aide-s">Le résultat n’est jamais négatif. La référence est la quantité de CO₂ encore gratuite pour une usine européenne : elle dépend du bien et du procédé, haut-fourneau ou recyclage par exemple. La part gratuite passe de 97,5 % en 2026 à 0 % en 2034.</p>
      <h3>Ce qui est simplifié</h3><ul className="ob-liste"><li>Les valeurs par défaut et les références viennent de textes officiels. Le regroupement en familles de biens est celui de l’Atlas, avec un code douanier courant par famille.</li><li>Avec des émissions réelles, la référence exacte dépend du procédé de l’usine. L’outil garde celle du procédé habituel du pays : le résultat est donc approché.</li><li>Les valeurs par défaut doivent être revues au plus tard fin 2027. Celles d’aujourd’hui sont gardées jusqu’en 2034.</li><li>À partir de 2027, la Commission peut publier un prix du carbone par défaut pour certains pays, déductible même sans émissions réelles. Il n’est pas pris en compte.</li></ul>
      <h3>Sources</h3><ul className="ob-liste">{SOURCES_CARBONE.map(s => <li key={s.src}><Lien href={s.src}>{s.nom}</Lien></li>)}</ul></section>
  </PageO>;
}
