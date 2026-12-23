/* Synthèse : une page pour un directeur pressé. Elle réunit le score, la crise la plus lourde, son coût, les pays cachés et le plan, avec les chiffres des autres outils. */
import { useEffect, useMemo, useState } from "react";
import { useDossier } from "../lib/exposition.js";
import { amont } from "../lib/amont.js";
import { LS, lireReglages } from "../lib/impact.js";
import { aDossier } from "../lib/scenarios.js";
import { entrees, lirePlan, manques, origines, risque, siConfirme } from "../lib/synthese.js";
import { Fleche, Titre, useAncre } from "../composants/base.jsx";
import { Tete } from "../composants/Habillage.jsx";
import { BarreDossier, DossierVide } from "../composants/Outils.jsx";
import { AvecGuide, Role } from "../composants/Guide.jsx";
import { usePlan } from "../composants/ImCommun.jsx";
import { plan as choisir } from "../composants/ImPlan.jsx";
import { Caches, Cout, Plan, Risque, Verdict, Verifier } from "../composants/SyBlocs.jsx";

const ETAPES = [
  { id: "verdict", titre: "Lire le verdict", texte: "Une ou deux phrases écrites par des règles fixes, à partir de votre dossier.",
    calcul: ["La crise citée est celle qui vous ferait perdre le plus de marge. Sans marge saisie : celle qui laisse le plus d’achats non couverts.", "La première action est la mesure du plan dont l’absence laisserait le plus de pertes."],
    limite: "Le verdict classe des risques. Il ne dit pas si la crise est probable." },
  { id: "risque", titre: "Mesurer le risque", texte: "La note et le classement viennent de « Mon exposition ». Le jour où un stock cède vient du calcul de « Scénarios ».",
    calcul: ["Les scénarios prêts sont essayés avec leur propre durée, sauf si vous avez choisi une durée commune dans « Impact financier ».", "Avec une marge saisie, l’arrêt complet de chaque pays fournisseur est aussi essayé."] },
  { id: "cout", titre: "Chiffrer la perte", texte: "Le montant est celui d’« Impact financier » : chaque jour, une activité perd sa marge du jour × la part manquante de son achat le plus rare.",
    limite: "Sans marge saisie, aucun montant n’est inventé : la page compte des jours de manque." },
  { id: "caches", titre: "Voir derrière les fournisseurs", texte: "La part directe est ce que vous achetez à ce pays. La part estimée ajoute tout ce qui passe par lui avant d’arriver chez vos fournisseurs.",
    calcul: ["Ordre : écart entre les deux parts × risque du pays.", "La confiance va de faible à bonne ; une réponse de votre fournisseur remplace l’estimation."],
    limite: "Un pays compte une fois par livraison : les parts ne s’additionnent pas." },
  { id: "plan", titre: "Choisir et contrôler le plan", texte: "Le plan est celui d’« Impact financier », avec vos réglages. Cette page y ajoute un contrôle : l’origine des nouveaux pays fournisseurs.",
    calcul: ["Origine commune : au moins 10 % de ce que vend un pays en hausse, et 10 % de ce que vendait un pays en baisse, passent par un même pays.", "Perte si l’origine se confirme : la part concernée est comptée chez le pays commun, puis la crise est recalculée.", "Ce second calcul est fait seulement si la crise vise ce pays et ne ferme aucun détroit."],
    limite: "L’origine est une moyenne par pays. Un fournisseur précis peut acheter ailleurs : demandez-lui." },
  { id: "verifier", titre: "Vérifier avant de décider", texte: "La liste est tirée de votre dossier : données absentes, origines peu sûres, taux restés aux valeurs de départ.", calcul: ["Sept points au plus, du plus important au moins important."] }
];

function Resultat({ d }) {
  const [reg, relire] = useState(lireReglages);
  /* les réglages d'Impact financier, même s'ils changent dans un autre onglet ou si la page revient de l'historique */
  useEffect(() => { const f = e => { if (e.type === "pageshow" ? e.persisted : e.key === LS) relire(lireReglages()); }; addEventListener("storage", f); addEventListener("pageshow", f); return () => { removeEventListener("storage", f); removeEventListener("pageshow", f); }; }, []);
  const E = useMemo(() => entrees(d, reg), [d, reg]), R = useMemo(() => risque(d, E, reg), [d, E, reg]), A = useMemo(() => amont(d), [d]), manque = useMemo(() => manques(d), [d]);
  const { res, attente } = usePlan(d, E.liste, E.poids, E.taux, R.argent), ici = attente ? null : res;
  const plan = useMemo(() => ici ? lirePlan(ici, choisir(ici, reg).point, reg) : null, [ici, reg]), or = useMemo(() => plan ? origines(d, plan.mesures) : [], [d, plan]), confirme = useMemo(() => plan ? siConfirme(plan, or, R.chere) : null, [plan, or, R]);
  return <div className="sy">
    <Verdict d={d} R={R} plan={plan} or={or} attente={attente} />
    <Risque R={R} /><Cout R={R} /><Caches A={A} />
    <Plan d={d} R={R} E={E} reg={reg} plan={plan} or={or} confirme={confirme} attente={attente} />
    <Verifier R={R} A={A} E={E} reg={reg} manque={manque} plan={plan} or={or} exact={ici?.F.exact} />
  </div>;
}
export default function Synthese() {
  const d = useDossier(), dossier = useMemo(() => aDossier(d), [d]);
  useAncre();
  return <>
    <BarreDossier page="synthese" />
    <AvecGuide page="synthese" etapes={ETAPES}>
      <Tete><Titre>Synthèse</Titre><p className="lede">L’essentiel de votre dossier en deux minutes : votre risque principal, ce qu’il coûterait et la première décision à étudier.</p>
        {dossier && <><p className="sy-qui">{d.nom || "Dossier sans nom"}</p><div className="actions no-print"><a className="btn" href="rapport.html">Ouvrir le rapport complet <Fleche /></a><button type="button" className="btn ghost" onClick={() => print()}>Imprimer cette page</button></div></>}</Tete><Role page="synthese" />
      {dossier ? <Resultat d={d} /> : <DossierVide>Indiquez vos achats, vos pays fournisseurs et vos stocks. Cette page en tirera votre risque principal et les premières décisions à étudier.</DossierVide>}
    </AvecGuide>
  </>;
}
