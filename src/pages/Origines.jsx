/* « Produits à risque » : deuxième étape de « Mes obligations ». Croise chaque couple produit × pays avec des listes publiques. */
import { useMemo, useState } from "react";
import { fmt, nomPays } from "../lib/donnees.js";
import { ETATS_CROISES, SEUIL_GOUV, autresBiens, croiser, ecrire, nomProduit, nouvelId, sourceTravail, useObligations } from "../lib/obligations.js";
import { CONFLIT, PRODUITS } from "../lib/regles-ue.js";
import { Croix, Lien, Titre } from "../composants/base.jsx";
import { Tete } from "../composants/Habillage.jsx";
import { ChoixPays } from "../composants/Outils.jsx";
import { RoleDe } from "../composants/Guide.jsx";
import { Essai, EtatCroise, PageO } from "../composants/Obl.jsx";

const ETAPES = [
  { id: "produits", titre: "Choisir produits et pays", texte: "Ajoutez un produit et son pays d’origine : celui de la récolte, de la mine ou de la fabrication, pas celui du vendeur.",
    calcul: ["Un même produit venu de deux pays demande deux lignes.", "Un produit absent de la liste peut être écrit à la main : seul le pays est alors examiné."],
    limite: "Si vous ne connaissez pas l’origine, demandez-la d’abord : le pays de votre fournisseur peut cacher celui de la matière." },
  { id: "signaux", titre: "Lire les signalements", texte: "Chaque ligne est comparée à quatre sources publiques.",
    calcul: ["« Signalé » : le couple figure sur une liste de travail forcé ou de travail des enfants, le pays est à risque élevé de déforestation, ou il est cité pour les minerais de conflit.", "« À vérifier » : seul le pays appelle une vérification.", `Le contrôle public est jugé faible sous ${fmt(SEUIL_GOUV, 1)} : moyenne de trois notes de la Banque mondiale, sur l’État de droit, la corruption et la voix des citoyens.`],
    limite: "« Non signalé » veut dire absent de ces listes. Cela ne veut pas dire sans risque." },
  { id: "sources", titre: "Connaître les sources", texte: "Ce que chaque liste contient, et ce qu’elle laisse de côté.", calcul: [], limite: "Ces listes sont mises à jour une fois par an ou moins. Un problème récent peut ne pas y figurer." }
];
/* valeur de la liste pour un produit écrit à la main */
const LIBRE = "*";
function Ajout() {
  const [p, choisir] = useState(""), [libre, ecrireLibre] = useState(""), [pays, situer] = useState(""), autres = useMemo(autresBiens, []), pret = pays && (p === LIBRE ? libre.trim() : p);
  return <form className="ob-aj" onSubmit={e => { e.preventDefault(); if (!pret) return; const c = { id: nouvelId(), p: p === LIBRE ? libre.trim() : p, iso: pays, libre: p === LIBRE }; ecrire(d => d.couples.some(x => x.p === c.p && x.iso === c.iso) ? d : { ...d, couples: [...d.couples, c] }); choisir(""); ecrireLibre(""); situer(""); }}>
    <label className="champ"><span>Produit</span><select className="field" value={p} onChange={e => choisir(e.target.value)}><option value="">Choisir un produit</option><optgroup label="Produits visés par une règle européenne">{PRODUITS.map(x => <option key={x.id} value={x.id}>{x.nom}</option>)}</optgroup>
      {autres.length > 0 && <optgroup label="Autres produits des listes sur le travail">{autres.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</optgroup>}<option value={LIBRE}>Autre produit, à écrire</option></select></label>
    {p === LIBRE && <label className="champ"><span>Nom du produit</span><input className="field" type="text" maxLength={80} value={libre} onChange={e => ecrireLibre(e.target.value)} /></label>}
    <label className="champ"><span>Pays d’origine</span><ChoixPays valeur={pays} onChoix={situer} /></label><button type="submit" className="btn" disabled={!pret}>Ajouter</button></form>;
}
const NON_LUS = { travail: "Liste du travail forcé indisponible.", foret: "Classement déforestation indisponible pour ce pays.", gouvernance: "Notes de la Banque mondiale indisponibles." };
const Ligne = ({ c, r }) => <tr><td><b>{nomProduit(c)}</b><small>{nomPays(c.iso)}</small></td><td><EtatCroise e={r.etat} /></td>
  <td>{r.signaux.length ? <ul>{r.signaux.map(s => <li key={s.cle}><b>{s.titre}.</b> {s.texte}</li>)}</ul> : "Absent des listes consultées."}{c.libre && <p>Produit écrit à la main : seul le pays a été examiné.</p>}{r.nonLus.map(k => <p key={k}>{NON_LUS[k]}</p>)}</td>
  <td>{r.signaux.length ? <ul>{[...new Set(r.signaux.map(s => s.demander))].map(t => <li key={t}>{t}</li>)}</ul> : "Le pays d’origine réel de la matière, et le nom du producteur."}</td>
  <td><button type="button" className="ob-x" onClick={() => ecrire(d => ({ ...d, couples: d.couples.filter(x => x.id !== c.id) }))} aria-label={`Retirer ${nomProduit(c)}, ${nomPays(c.iso)}`}><Croix /></button></td></tr>;
const POIDS = { signale: 0, verifier: 1, rien: 2 };
export default function Origines() {
  const d = useObligations(), l = useMemo(() => d.couples.map(c => ({ c, r: croiser(c) })).sort((a, b) => POIDS[a.r.etat] - POIDS[b.r.etat]), [d]), t = sourceTravail();
  return <PageO page="origines" etapes={ETAPES}>
    <Tete><Titre>Produits à risque</Titre><p className="lede">Certains produits, venus de certains pays, sont connus pour le travail forcé, la déforestation ou le financement de conflits. Repérez les vôtres avant qu’un client ou un contrôleur ne le fasse.</p></Tete>
    <RoleDe de="Vos produits et leur pays d’origine." donne="Les signalements publics, leur raison et les questions à poser." sert="Choisir les fournisseurs à interroger en premier." />
    <section className="bande"><h2 className="sec" id="produits">Vos produits et leur origine</h2><p className="aide-s">Indiquez l’endroit où la matière est récoltée, extraite ou fabriquée. Le pays de facturation ne suffit pas.</p><Essai d={d} /><Ajout /></section>
    <section className="bande"><h2 className="sec" id="signaux">Ce que disent les listes publiques</h2>
      {l.length ? <><p className="aide-s">{`Produits examinés : ${l.length}. ${ETATS_CROISES.signale} : ${l.filter(x => x.r.etat === "signale").length}. ${ETATS_CROISES.verifier} : ${l.filter(x => x.r.etat === "verifier").length}. ${ETATS_CROISES.rien} : ${l.filter(x => x.r.etat === "rien").length}. Un signalement vise un produit et un pays, jamais une entreprise précise. « Non signalé » ne veut pas dire sans risque.`}</p>
        <div className="ob-tab ob-large"><table className="data"><thead><tr><th>Produit et origine</th><th>Résultat</th><th>Pourquoi</th><th>À demander au fournisseur</th><th><span className="sr">Commandes</span></th></tr></thead><tbody>{l.map(x => <Ligne key={x.c.id} {...x} />)}</tbody></table></div></>
        : <p className="aide-s">Ajoutez un premier produit pour voir le résultat.</p>}</section>
    <section className="bande"><h2 className="sec" id="sources">Les quatre sources</h2><p className="aide-s">Aucune liste publique n’est complète. Voici ce que contient chacune.</p>
      <dl className="ob-dl"><div><dt>Travail des enfants et travail forcé</dt><dd>Listes du ministère américain du travail : des produits et des pays où des cas sont documentés. Ce n’est pas une liste de l’Union, mais elle est publique et couvre le monde entier. {t && <Lien href={t.src}>{`${t.nom}, ${t.annee}`}</Lien>}</dd></div>
        <div><dt>Déforestation</dt><dd>Classement officiel des pays par la Commission, en trois niveaux : faible, standard, élevé. Il ne concerne que les sept matières du règlement. <Lien href="https://eur-lex.europa.eu/eli/reg_impl/2025/1093/oj">Règlement 2025/1093</Lien></dd></div>
        <div><dt>Minerais de conflit</dt><dd>{`Pays cités dans le rapport ${CONFLIT.annee} de la Commission, pour l’étain, le tantale, le tungstène et l’or. Liste partielle : la liste complète n’a pas pu être lue automatiquement. Vérifiez-la avant de conclure.`} <Lien href={CONFLIT.source.src}>{CONFLIT.source.nom}</Lien> <Lien href={CONFLIT.liste.src}>{CONFLIT.liste.nom}</Lien></dd></div>
        <div><dt>Qualité du contrôle public</dt><dd>Notes de la Banque mondiale, de -2,5 à 2,5. Elles jugent un pays entier, pas un produit : elles n’entraînent jamais un signalement à elles seules. <Lien href="https://www.worldbank.org/en/publication/worldwide-governance-indicators">Banque mondiale</Lien></dd></div></dl></section>
  </PageO>;
}
