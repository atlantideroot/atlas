/* « Dépendances cachées » : d'où viennent vraiment les achats, au-delà des fournisseurs directs. Calcul : lib/amont.js. */
import { useEffect, useMemo, useState } from "react";
import { doux } from "../lib/donnees.js";
import { useDossier } from "../lib/exposition.js";
import { amont, cache, diversification, sensible } from "../lib/amont.js";
import { choixFaits, noterChoix } from "../lib/scenarios.js";
import { Titre, useAncre } from "../composants/base.jsx";
import { Aller, Tete } from "../composants/Habillage.jsx";
import { BarreDossier, DossierVide } from "../composants/Outils.jsx";
import { AvecGuide, Role } from "../composants/Guide.jsx";
import { Diversification, Essentiel, PaysCaches, Scores } from "../composants/DepSynthese.jsx";
import { Schema } from "../composants/DepSchema.jsx";
import { Choc } from "../composants/DepChoc.jsx";
import { Liens, Questions } from "../composants/DepQuestions.jsx";

const ETAPES = [
  { id: "essentiel", titre: "Remonter la chaîne", texte: "Vous connaissez le pays qui vous livre. Nous estimons d’où vient ce qu’il vend : l’usine qui a raffiné, puis la mine ou le puits.",
    calcul: ["Un pays qui raffine utilise d’abord sa propre mine. Sa part propre : sa part mondiale d’extraction ÷ sa part mondiale de raffinage, réduite s’il importe aussi beaucoup.", "Le reste vient des pays où il déclare acheter, selon la valeur de ces achats.", "Un pays sans mine ni usine est un négociant : nous remontons ses importations.", "Si ces achats n’expliquent pas ce qu’il raffine ou revend, l’écart reste inconnu.", "Nous nous arrêtons après cinq pays et nous ne repassons jamais par le même."],
    limite: "C’est une moyenne par pays. Votre fournisseur peut acheter ailleurs que la moyenne de son pays." },
  { id: "caches", titre: "Voir les pays cachés", texte: "La première barre montre ce que vous achetez directement à ce pays. La seconde montre tout ce qui en dépend, à la mine, à l’usine ou en transit.",
    calcul: ["Un pays est caché s’il pèse au moins 1 % de vos dépenses en amont et n’est pas votre fournisseur, ou s’il pèse au moins un quart de plus que déclaré.", "Le risque vient de la même règle que « Mon exposition » : tension du pays, relevée par une restriction d’exportation."],
    limite: "Un pays compte une fois par livraison, même s’il y joue plusieurs rôles. Les pourcentages ne s’additionnent pas." },
  { id: "schema", titre: "Suivre un chemin", texte: "Lisez de gauche à droite : ce que vous achetez, à qui, où c’est raffiné, où c’est extrait. Choisissez un achat ou un pays pour isoler son chemin.",
    limite: "Un ruban qui finit dans les hachures n’est pas une erreur : nos données ne disent pas d’où il vient." },
  { id: "liens", titre: "Juger la confiance", texte: "Ouvrez un fournisseur pour voir chaque origine et les raisons du résultat.",
    calcul: ["Bonne : le pays extrait lui-même presque tout ce qu’il vend.", "Moyenne : sa part propre est estimée, ou une seule étape repose sur des importations déclarées.", "Faible : plusieurs étapes estimées, ou importations trop faibles.", "Inconnue : les données ne permettent pas de conclure."],
    limite: "Pour quelques métaux, comme le cobalt et le lithium, la douane réunit sous un même code ce qui entre dans l’usine et ce qui en sort." },
  { id: "fausse", titre: "Repérer la fausse diversification", texte: "Plusieurs pays fournisseurs peuvent dépendre d’une même mine ou d’une même usine.",
    calcul: ["Fausse diversification : au moins deux de vos pays fournisseurs dépendent d’un même pays, qui pèse 50 % ou plus de l’achat et 15 points de plus que votre premier fournisseur."] },
  { id: "scores", titre: "Comparer les deux scores", texte: "Le premier score est celui de « Mon exposition ». Le second refait le même calcul avec toute la chaîne.",
    calcul: ["Concentration : la plus forte des trois étapes (fournisseurs, usines, mines).", "Pays et passages : chaque livraison prend le risque le plus élevé de son chemin.", "Marché mondial : inchangé.", "Poids : 30, 30, 15 et 25 %, comme dans « Mon exposition »."],
    limite: "Avec cette règle, l’amont ne peut qu’ajouter du risque. Une part inconnue garde le risque du dernier pays connu." },
  { id: "choc", titre: "Tester un arrêt", texte: "Choisissez un pays et une perte. Nous comparons ce que vous verriez chez vos fournisseurs directs et ce qui arrive en remontant la chaîne.",
    calcul: ["Part perdue : tout ce qui dépend de ce pays, en direct ou chez vos fournisseurs × la perte choisie.", "Jours tenus : jours de stock ÷ part perdue. Au-delà, il manque des livraisons jusqu’à la fin de l’arrêt.", "Les jours tenus par le stock suivent le même calcul que « Scénarios »."], limite: "Aucun remplacement et aucun délai ne sont comptés : c’est un ordre de grandeur haut." },
  { id: "questions", titre: "Demander et corriger", texte: "Posez ces questions, puis enregistrez les réponses. Elles remplacent l’estimation et portent la mention « Déclaré par vous ».",
    calcul: ["Ordre des questions : part des dépenses × doute sur l’origine, relevé pour vos achats importants."], limite: "L’Atlas ne vérifie pas les réponses de vos fournisseurs." }
];

function Resultat({ d }) {
  const avant = useMemo(() => choixFaits().dependances, []), [marche, supposer] = useState(!!avant?.marche), [choisi, choisir] = useState(null), [choc, regler] = useState(avant?.choc || null);
  const A = useMemo(() => amont(d, { marche }), [d, marche]), div = useMemo(() => diversification(A), [A]);
  /* au départ : le pays caché le plus sensible, sinon le premier de la chaîne */
  const premier = useMemo(() => [...A.pays].sort((a, b) => cache(b) - cache(a) || sensible(a, b) || b.reel - a.reel)[0]?.iso || d.pays, [A]), c = useMemo(() => choc || { pays: premier, perte: 100, duree: 90 }, [choc, premier]);
  useEffect(() => { const t = setTimeout(() => noterChoix("dependances", { marche, choc: c }), 150); return () => clearTimeout(t); }, [marche, c]);
  const montrer = iso => { choisir({ t: "pays", k: iso }); document.getElementById("schema")?.scrollIntoView({ behavior: doux }); };
  return <div className="dp"><Essentiel A={A} fausses={div} marche={marche} supposer={supposer} /><PaysCaches A={A} montrer={montrer} /><Schema A={A} acheteur={d.pays} s={choisi} choisir={choisir} /><Liens d={d} A={A} /><Diversification l={div} /><Scores A={A} /><Choc d={d} A={A} choc={c} regler={regler} propose={premier} /><Questions d={d} A={A} />
    <p className="src-note">Sources : parts mondiales d’extraction et de raffinage des fiches Matériaux et Énergies ; petits producteurs : British Geological Survey, World Mineral Statistics 2024, © UKRI, et USGS pour l’ammoniac ; échanges : UN Comtrade.</p></div>;
}
export default function Dependances() {
  const d = useDossier(), rempli = useMemo(() => d.intrants.some(i => i.fournisseurs.some(f => f[1] > 0)), [d]);
  useAncre();
  return <>
    <BarreDossier page="dependances" />
    <AvecGuide page="dependances" etapes={ETAPES}>
      <Tete><Titre>Dépendances cachées</Titre><p className="lede">Derrière vos fournisseurs directs, de quels pays dépendent vraiment vos achats ? Du cobalt raffiné en Chine, par exemple, vient surtout de mines congolaises.</p>
        {rempli && <div className="actions"><Aller href="dossier.html">Modifier mes achats</Aller></div>}</Tete><Role page="dependances" />
      {rempli ? <Resultat d={d} /> : d.intrants.length ? <p className="empty">Ajoutez au moins un pays fournisseur à vos achats pour remonter leur chaîne. <a href="dossier.html">Compléter mes achats</a></p> : <DossierVide>Indiquez ce que vous achetez et à quels pays. Nous estimerons ensuite l’usine et la mine qui se trouvent derrière chaque fournisseur.</DossierVide>}
    </AvecGuide>
  </>;
}
