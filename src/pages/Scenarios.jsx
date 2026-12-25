/* Scénarios : choisir une crise, la régler, lire son effet sur le dossier, préparer une réponse, voir le monde, comparer. */
import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { doux } from "../lib/donnees.js";
import { choc, useDossier } from "../lib/exposition.js";
import { aDossier, choixFaits, classer, comparerReponses, complet, depuisModele, ecrire, estVide, garde, garder, lire, modele, noterChoix, pointsDeRupture, signature, synthese, verdict } from "../lib/scenarios.js";
import { BIBLIOTHEQUE } from "../lib/bibliotheque.js";
import { Titre, useAncre } from "../composants/base.jsx";
import { Tete } from "../composants/Habillage.jsx";
import { BarreDossier, DossierVide } from "../composants/Outils.jsx";
import { AvecGuide, Role } from "../composants/Guide.jsx";
import { Choix } from "../composants/ScChoix.jsx";
import { Reglages } from "../composants/ScReglages.jsx";
import { EffetSurVous } from "../composants/ScEffet.jsx";
import { Reponse } from "../composants/ScReponse.jsx";
import { Ruptures } from "../composants/ScRuptures.jsx";
import { Monde } from "../composants/ScMonde.jsx";
import { Comparer, MAX } from "../composants/ScComparer.jsx";
import { Resume, exporterJours, exporterResultats } from "../composants/ScResume.jsx";

const ETAPES = [
  { id: "choisir", titre: "Choisir une crise", texte: "Partez d’un scénario prêt. Chacun dit ce qu’il suppose et, quand il existe, rappelle un cas réel avec sa source. Si votre dossier est rempli, les plus lourds pour vous sont en tête.",
    calcul: ["Chaque scénario est essayé sur votre dossier avec sa propre durée.", "Ils sont classés selon la valeur des besoins qui ne seraient pas couverts, puis selon le nombre de jours de manque."],
    limite: "Un scénario est une hypothèse. Le cas réel sert de repère : la durée et les pourcentages sont nos choix, que vous pouvez changer." },
  { id: "regler", titre: "Régler les hypothèses", texte: "Changez la durée d’abord. Ouvrez le reste seulement si vous voulez fermer un autre passage, arrêter un pays ou changer la vitesse de la crise.",
    calcul: ["Un passage fermé à 40 % touche 40 % des livraisons qui l’empruntent.", "Les livraisons touchées prennent la route la plus courte qui évite tous les passages du scénario. S’il n’y en a pas, elles sont perdues.", "Avec une montée ou une reprise, les pertes augmentent ou diminuent un peu chaque jour."],
    limite: "Les oléoducs de contournement, les réserves publiques et les achats de panique ne sont pas comptés." },
  { id: "effet", titre: "Lire l’effet sur vous", texte: "Pour chaque achat et chaque jour, nous comparons ce qui arrive à ce dont vous avez besoin. Le stock fait la différence. Quand il est vide, il manque des livraisons.",
    calcul: ["Un stock de 30 jours tient 60 jours si la moitié des livraisons manque.", "Un détour crée un trou de quelques jours au début, puis les livraisons reprennent. Si le stock est plus court que ce trou, un manque est compté.", "Dépense exposée : dépense annuelle × part coupée × durée ÷ 365.", "Retour à la normale : jour où le stock a retrouvé son niveau de départ, avec 20 % d’achats en plus après la crise, sauf réglage contraire."],
    limite: "Nous supposons que vous consommez la même quantité chaque jour et que vous n’achetez rien ailleurs." },
  { id: "reponse", titre: "Préparer une réponse", texte: "Essayez trois moyens : plus de stock, d’autres pays, moins de consommation. Le tableau montre ce que chacun change seul, puis tous ensemble.",
    calcul: ["Le stock en plus est supposé acheté avant la crise. Il réduit les jours de manque, pas la dépense exposée.", "Les autres pays remplacent seulement ce qui est coupé, après le délai choisi. Trois pays au plus par achat, chacun plafonné selon son poids mondial, 40 % au plus.", "La baisse de consommation s’applique aux achats touchés, du premier jour à la fin de la reprise.", "Perte estimée : votre coût d’un jour d’arrêt × jours de manque."],
    limite: "Le coût de ces moyens n’est pas calculé. Vérifiez avec les fournisseurs les volumes réellement disponibles." },
  { id: "ruptures", titre: "Trouver vos points de rupture", texte: "Le même calcul, répété pour chaque détroit et chaque pays fournisseur, un par un. En tête : l’événement qui, seul, vous ferait le plus de mal.",
    calcul: ["Chaque passage et chaque pays est arrêté à 100 %, d’un coup, pendant la durée choisie plus haut.", "Le classement suit la valeur des besoins non couverts, ou celle des livraisons coupées ou retardées."],
    limite: "Le classement mesure l’effet, pas la probabilité. Les crises qui se combinent ne sont pas testées ici." },
  { id: "monde", titre: "Voir l’effet dans le monde", texte: "Le même scénario, appliqué aux échanges déclarés entre pays. Plus une ressource perd une grande part de son commerce, plus il sera difficile d’en trouver ailleurs.",
    calcul: ["Part perdue : valeur des échanges coupés ÷ valeur de tous les échanges de cette ressource.", "Les montants sont ceux d’une année entière, au plus fort de la crise.", "Le gaz par gazoduc et l’électricité ne passent par aucun détroit."],
    limite: "Aucun prix n’est prévu. Si vous ajoutez une variation de prix, c’est votre hypothèse." },
  { id: "comparer", titre: "Comparer et classer", texte: "Gardez jusqu’à six scénarios, avec ou sans réponse. Dites ensuite s’ils vous semblent peu ou très probables : la matrice montre lesquels préparer d’abord.",
    calcul: ["L’effet a trois niveaux : vos stocks suffisent ; un achat manque ; un achat indispensable manque, ou un manque dure plus de 30 jours.", "La priorité additionne l’effet et la probabilité, chacun de 1 à 3."],
    limite: "La probabilité est votre jugement. L’Atlas n’en propose aucune." }
];
const LS = "atlas-scenarios", LS_AVIS = LS + "-avis", LS_ARRET = LS + "-arret", objet = x => x && typeof x === "object" && !Array.isArray(x);
const listeGardee = () => garde(LS, Array.isArray, []).filter(q => typeof q === "string" && q.length < 1500 && lire(q)).slice(0, MAX);
const arretGarde = () => { const a = garde(LS_ARRET, objet, {}); return { v: Number.isFinite(a.v) && a.v > 0 && a.v <= 1e7 ? a.v : 0, base: a.base === "vital" ? "vital" : "tous" }; };

export default function Scenarios() {
  const d = useDossier(), dossier = useMemo(() => aDossier(d), [d]), classement = useMemo(() => dossier ? classer(d) : null, [d, dossier]);
  const [s, poser] = useState(() => lire(location.search) || lire(choixFaits().scenarios || "") || depuisModele(classement?.[0].m || BIBLIOTHEQUE[0])), [copie, dire] = useState(""), [reglages, ouvrirReglages] = useState(false);
  const [liste, poserListe] = useState(listeGardee), [avis, poserAvis] = useState(() => garde(LS_AVIS, objet, {})), [arret, poserArret] = useState(arretGarde);
  useAncre();
  useEffect(() => { const t = setTimeout(() => history.replaceState(null, "", "?" + ecrire(s) + location.hash) || noterChoix("scenarios", ecrire(s)), 150); dire(""); return () => clearTimeout(t); }, [s]);
  const c = useMemo(() => comparerReponses(d, s), [d, s]), vide = estVide(s), m = modele(s);
  /* la durée ne change pas le commerce mondial touché ; les calculs lourds attendent que le curseur se pose */
  const cle = useDeferredValue(vide ? "" : signature(s)), monde = useMemo(() => ({ s, energie: choc(s), mat: choc(s, "mat") }), [cle]);
  const duree = useDeferredValue(s.duree), points = useMemo(() => dossier ? pointsDeRupture(d, duree) : null, [d, dossier, duree]);
  const v = useMemo(() => !vide && dossier ? verdict(c.base, synthese(c.base), s) : null, [c, vide, dossier]);
  const monter = id => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: doux }));
  /* une nouvelle crise garde la réponse en cours d'essai */
  const choisir = useCallback(x => poser(a => ({ ...x, reponse: a.reponse })), []), ouvrir = x => { poser(x); monter("choisir"); };
  const copier = () => { const u = location.origin + location.pathname + "?" + ecrire(s); (navigator.clipboard?.writeText(u) || Promise.reject()).then(() => dire("Lien copié"), () => dire("Copiez l’adresse de la page")); };
  /* le scénario affiché est-il l'un des événements du classement ? */
  const seul = s.restrictions.length || s.passages.length + s.pays.length !== 1 ? null : s.passages.length ? (s.part[s.passages[0]] ?? 100) < 100 ? null : "passage" + s.passages[0] : s.pays[0][1] < 100 ? null : "pays" + s.pays[0][0];
  return <>
    <BarreDossier page="scenarios" />
    <AvecGuide page="scenarios" etapes={ETAPES}>
      <Tete><Titre>Scénarios</Titre><p className="lede">Choisissez une crise et voyez ce qui manquerait, à partir de quel jour, et ce qui vous protégerait. Ce sont des hypothèses, pas des prévisions.</p></Tete><Role page="scenarios" />
      <Choix s={s} classement={classement} choisir={choisir} surMesure={() => { if (m || vide) poser({ ...complet({}), duree: s.duree, reponse: s.reponse }); ouvrirReglages(true); monter("regler"); }}>
        {v && <p className={"sc-chez n" + v.n}><b>Pour vous</b> <span aria-live="polite">{v.phrase}</span> <a href="#effet">Voir le détail</a></p>}
        {!vide && <p className="actions sc-actions"><button type="button" className="btn ghost mini" onClick={copier}>Copier le lien</button><button type="button" className="btn ghost mini" onClick={() => window.print()}>Imprimer le résumé</button><span role="status">{copie}</span></p>}
      </Choix>
      <Reglages s={s} changer={poser} ouvert={reglages} ouvrir={ouvrirReglages} />
      {!vide && (dossier ? <>
        <EffetSurVous r={c.base} s={s}><p className="actions sc-actions"><button type="button" className="btn ghost mini" onClick={() => exporterResultats(d, s, c)}>Résultats en CSV</button><button type="button" className="btn ghost mini" onClick={() => exporterJours(s, c)}>Jour par jour en CSV</button></p></EffetSurVous>
        <Reponse d={d} s={s} changer={poser} c={c} arret={arret} poserArret={a => { poserArret(a); garder(LS_ARRET, a); }} />
      </> : <div className="sc-etape"><DossierVide>Indiquez vos achats et vos stocks pour voir ce que ce scénario changerait chez vous. Les effets sur le commerce mondial sont calculés plus bas, sans dossier.</DossierVide></div>)}
      {points && <Ruptures p={points} duree={duree} actif={seul} choisir={x => ouvrir({ ...complet(x), duree: s.duree, reponse: s.reponse })} />}
      {!vide && <Monde monde={monde} s={{ ...monde.s, duree: s.duree }} r={c.base} vers={d.pays} />}
      <Comparer d={d} s={s} ouvrir={ouvrir} dossier={dossier} liste={liste} poser={l => { poserListe(l); garder(LS, l); }} avis={avis} juger={a => { poserAvis(a); garder(LS_AVIS, a); }} />
      {!vide && <Resume d={d} s={s} c={c} monde={monde} arret={arret} dossier={dossier} />}
    </AvecGuide>
  </>;
}
