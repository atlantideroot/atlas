/* « Dépendances cachées » : mots, confiance et phrases communes aux sections. Calcul : lib/amont.js. */
import { fmt, nomPays } from "../lib/donnees.js";
import { me, pc, urlPays } from "../lib/constats.js";
import { raffineur } from "../lib/amont.js";
import { Fleche } from "./base.jsx";

/* 0 inconnue, 1 faible, 2 moyenne, 3 bonne, 4 déclarée ; toujours écrite, jamais la couleur seule */
export const CONFIANCE = ["Origine inconnue", "Confiance faible", "Confiance moyenne", "Confiance bonne", "Déclaré par vous"];
export const Confiance = ({ n, hyp }) => <span className={"dp-conf c" + n}><span aria-hidden="true">{[1, 2, 3].map(i => <i key={i} className={i <= n ? "on" : ""} />)}</span>{hyp ? "Hypothèse" : CONFIANCE[n]}</span>;
export const LienPays = ({ iso }) => { const u = urlPays(iso); return u ? <a href={u}>{nomPays(iso)}</a> : nomPays(iso); };
/* part des dépenses, et montant quand des dépenses sont saisies */
export const valeur = (A, v) => A.total ? `${pc(v)} (${me(A.total * v / 100)})` : pc(v);
export const finDe = c => c.mine ? nomPays(c.mine) : "Origine inconnue";
export const usineDe = c => raffineur(c) ? nomPays(raffineur(c)) : "Sans usine connue";
/* le trajet d'une chaîne, du fournisseur vers l'origine */
export const Trajet = ({ c }) => <span className="dp-traj">{c.suite.map((a, i) => <span key={a + i}>{i > 0 && <Fleche d="gauche" />}{nomPays(a)}</span>)}{!c.mine && <span><Fleche d="gauche" />origine inconnue</span>}</span>;
export const points = v => fmt(v, 0);

/* Pourquoi cette confiance : une phrase par règle appliquée dans lib/amont.js */
export const RAISONS = {
  mine: "Le pays d’origine extrait assez pour couvrir ce qu’il vend : sa propre production est retenue.",
  "mine-partie": "Un pays de la chaîne extrait moins qu’il n’utilise. Sa part propre est estimée avec ses parts mondiales d’extraction et de raffinage, et avec ses importations.",
  exporte: "Le pays d’origine exporte sans importer : il est compté comme producteur, sans part mondiale publiée ici.",
  usine: "L’alimentation de l’usine est estimée avec les importations déclarées du pays où elle se trouve, minerais et métaux mélangés.",
  "usine-minerai": "L’alimentation de l’usine est estimée avec les seules importations de minerai et de produits intermédiaires du pays où elle se trouve.",
  raffinerie: "Le brut de la raffinerie est estimé avec la production et les importations de brut du pays.",
  transit: "Un pays de la chaîne revend ce qu’il importe. Ses propres fournisseurs sont retenus selon la valeur déclarée.",
  incomplet: "Les importations déclarées sont trop faibles pour expliquer ce que le pays raffine ou revend. L’écart reste inconnu.",
  "sans-minerai": "Le commerce du minerai n’est pas visible dans nos données pour cette ressource. Ce que le reste n’explique pas reste inconnu.",
  "sans-flux": "Aucun commerce publié pour cette ressource : son code douanier est partagé avec d’autres métaux.",
  lingots: "Les échanges d’or suivent les coffres et les places financières, pas les mines. Nous ne les remontons pas.",
  "gaz-secret": "Ce pays ne publie pas ses achats de gaz par gazoduc.",
  rien: "Aucune importation déclarée ne permet de remonter plus loin.",
  profondeur: "Le calcul s’arrête après cinq pays.",
  declare: "Origine donnée par votre fournisseur.",
  "declare-reste": "Votre fournisseur n’a pas donné l’origine du reste.",
  "declare-usine": "L’usine est donnée par votre fournisseur ; la suite est estimée à partir de ce pays.",
  hypothese: "La part inconnue est répartie comme la production mondiale. C’est une hypothèse, pas un résultat.",
  "sans-objet": "L’électricité est produite au moment où elle est consommée. La remonter à une mine n’aurait pas de sens."
};
/* Particularités des données de chaque ressource */
export const NOTES = {
  lithium: "Le lithium extrait de la roche, surtout en Australie, n’apparaît pas dans le commerce déclaré.",
  graphite: "Une partie du graphite est synthétique : il vient du coke de pétrole, pas d’une mine.",
  "terres-rares": "Le commerce déclaré comprend aussi des aimants finis.",
  gallium: "Le gallium est un sous-produit de l’alumine, et une partie est recyclée.",
  germanium: "Le germanium est un sous-produit du zinc et du charbon, et une partie est recyclée.",
  platine: "Une partie du métal est recyclée. Le commerce déclaré réunit tous les platinoïdes.",
  uranium: "« Raffinage » désigne ici l’enrichissement. La conversion et la fabrication du combustible ne sont pas séparées.",
  silicium: "« Extraction » désigne ici le silicium métal, fondu à partir de quartz.",
  magnesium: "« Extraction » désigne ici la fabrication du métal.",
  aluminium: "La bauxite, l’alumine et le métal sont additionnés dans le commerce déclaré.",
  tantale: "Du minerai d’Afrique centrale peut changer de pays sans être déclaré.",
  brut: "Du pétrole sous sanctions peut être déclaré sous un autre pays, par exemple la Malaisie.",
  raffines: "Du pétrole sous sanctions peut être déclaré sous un autre pays, par exemple la Malaisie.",
  ammoniac: "Le gaz utilisé pour fabriquer l’ammoniac n’est pas remonté.",
  gaz: "Un réseau mélange le gaz de plusieurs pays. L’origine est une moyenne du réseau."
};

/* Au-delà de huit achats, la suite s'ouvre à la demande */
export function Suite({ n, tout, voir }) {
  return n > 8 ? <button type="button" className="btn ghost dp-suite" aria-expanded={tout} onClick={() => voir(!tout)}>{tout ? "Réduire la liste" : `Voir les ${n} achats`}</button> : null;
}
