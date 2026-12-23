/* Impact financier : décrire ses activités, chiffrer chaque crise en marge perdue, choisir la protection qui évite le plus de pertes. Le calcul est dans lib/impact.js. */
import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { doux } from "../lib/donnees.js";
import { useDossier } from "../lib/exposition.js";
import { LS, calculer, classerPertes, crises, lireReglages, mesuresDe, pretes, seules } from "../lib/impact.js";
import { aDossier, court, garder, jours, meur, pct } from "../lib/scenarios.js";
import { csv, ecrireNombre, nomFichier, telecharger } from "../lib/echange.js";
import { Titre, useAncre } from "../composants/base.jsx";
import { Tete } from "../composants/Habillage.jsx";
import { BarreDossier, DossierVide } from "../composants/Outils.jsx";
import { AvecGuide, Role } from "../composants/Guide.jsx";
import { partDe, usePlan } from "../composants/ImCommun.jsx";
import { Activites } from "../composants/ImActivites.jsx";
import { Classement, Detail, nomDe } from "../composants/ImCrises.jsx";
import { Mesures, Plan, plan } from "../composants/ImPlan.jsx";

const ETAPES = [
  { id: "activites", titre: "Décrire vos activités", texte: "Une activité est un produit, un atelier ou un site qui rapporte une marge. Indiquez cette marge et les achats sans lesquels l’activité s’arrête.",
    calcul: ["Marge par jour : marge annuelle ÷ 365.", "Un achat peut servir à plusieurs activités.", "Les activités sont gardées dans votre dossier : elles suivent la sauvegarde et le lien de partage."],
    limite: "La marge est votre chiffre. Sans lui, rien n’est calculé." },
  { id: "classement", titre: "Classer les crises", texte: "Chaque crise prête et l’arrêt de chacun de vos pays fournisseurs sont essayés sur votre dossier, jour par jour. Les plus chers sont en tête.",
    calcul: ["Chaque jour, une activité perd sa marge du jour × la part manquante de son achat le plus rare.", "On prend le plus fort manque, jamais la somme : la même marge n’est pas comptée deux fois.", "Un jour couvert par le stock ne coûte rien.", "Le surcoût d’achat vient de votre hypothèse de prix. Il est affiché à part, jamais ajouté à la marge perdue."],
    limite: "C’est la perte si la crise arrive. L’Atlas ne donne aucune probabilité." },
  { id: "detail", titre: "Comprendre une crise", texte: "La courbe additionne les pertes jour après jour. Les colonnes disent quelle activité s’arrête, quel achat la bloque et d’où vient le manque.",
    calcul: ["La perte d’un jour va à l’achat qui manque le plus ce jour-là. À égalité, elle est partagée également.", "Elle est ensuite partagée entre les pays selon ce que chacun ne livre pas ce jour-là, puis rattachée à l’arrêt du pays ou au passage fermé.", "Chaque partage s’additionne au total."],
    limite: "Pas de rattrapage des ventes après la crise, pas de pénalités ni de clients perdus : la perte réelle peut être plus faible ou plus forte." },
  { id: "mesures", titre: "Comparer les protections", texte: "Pour chaque achat, quatre mesures sont essayées seules : 30, 60 ou 90 jours de stock en plus, ou d’autres pays fournisseurs.",
    calcul: ["Coût d’un stock par an : dépense annuelle × jours ÷ 365 × coût de détention.", "Coût d’autres pays : dépense annuelle × part déplacée × surcoût d’achat.", "Les autres pays sont ceux que propose l’outil « Fournisseurs alternatifs »."],
    limite: "15 % et 5 % sont des hypothèses de départ. Les frais uniques, comme l’homologation d’un fournisseur, ne sont pas comptés." },
  { id: "plan", titre: "Choisir un plan", texte: "Déplacez le budget sous la courbe. L’outil donne la combinaison qui laisse le moins de pertes sans le dépasser.",
    calcul: ["Deux mesures peuvent couvrir le même manque : chaque combinaison est recalculée, les gains ne sont jamais additionnés.", "Une seule mesure par type et par achat : un stock, d’autres pays, ou les deux.", "Seuil utile : premier budget qui obtient 95 % de ce que ces mesures peuvent éviter.", "Perte annuelle attendue, si vous donnez une fréquence : perte ÷ nombre d’années entre deux crises."],
    limite: "Les mesures sont supposées prêtes avant la crise. L’arrêt des nouveaux pays fournisseurs n’est pas testé." }
];
const n2 = v => ecrireNombre(Math.round(v * 1000) / 1000);
function exporter(d, l, res, p) {
  const m = seules(res.P, res.poids, res.taux), t = res.taux;
  telecharger(`atlas-impact-${nomFichier(d.nom)}.csv`, csv([["Crise", "Durée (jours)", "Marge perdue (M€)", "Premier jour de perte", "Surcoût d’achat (M€)", "Prise en compte dans le plan"], ...l.map(c => [nomDe(c), c.s.duree, n2(c.total), c.debut === null ? "" : c.debut + 1, n2(c.surcout), res.liste.some(x => x.id === c.id) ? "oui" : "non"]), [],
    ["Coût de détention (%)", n2(t.portage)], ["Surcoût d’achat chez un nouveau fournisseur (%)", n2(t.surcout)], [], ["Achat", "Mesure prise seule", "Coût par an (M€)", "Perte évitée (M€)"], ...m.lignes.flatMap(x => x.mesures.filter(y => !y.absente).map(y => [court(x.i.k), y.rep ? "Autres pays fournisseurs" : `${jours(y.jours)} de stock en plus`, y.cout === null ? "" : n2(y.cout), n2(y.evite)])), [],
    ["Plan pour un budget de (M€ par an)", n2(p.budget)], ["Coût du plan (M€ par an)", n2(p.point.cout)], ["Achat", "Stock en plus (jours)", "Autres pays fournisseurs", "Coût par an (M€)"], ...mesuresDe(res.P, p.point.choix, t).map(x => [court(x.i.k), x.jours, x.rep ? "oui" : "non", n2(x.stock + x.pays)])]), "text/csv;charset=utf-8");
}
/* les deux réponses, avant tout le reste */
function Reponses({ l, res, p }) {
  const a = l[0], base = res?.F.base || 0;
  return <><p className="aide-s">Les deux réponses à retenir. Les parties suivantes montrent comment elles sont obtenues et vous laissent changer les hypothèses.</p><section className="im-reponses" aria-label="Les deux réponses">
    <div><h2>Que me coûterait une crise ?</h2><p>{a.total > 0 ? <><b>{`Jusqu’à ${meur(a.total)} de marge.`}</b> <span>{`La plus chère : ${nomDe(a)}. Vos stocks tiennent ${jours(a.debut)}.`}</span></> : <><b>Rien, avec vos stocks actuels.</b> <span>Aucune des crises testées n’arrête vos activités.</span></>}</p><a href="#classement">Voir toutes les crises</a></div>
    <div><h2>Où mettre mon budget ?</h2><p aria-live="polite">{!p ? <span>Calcul en cours…</span> : p.point.cout > 0 ? <><b>{`Sur ${mesuresDe(res.P, p.point.choix, res.taux).map(m => court(m.i.k)).slice(0, 4).join(", ")}${mesuresDe(res.P, p.point.choix, res.taux).length > 4 ? "…" : "."}`}</b> <span>{`Pour ${meur(p.point.cout)} par an, le plan évite ${pct(partDe(base - p.point.perte, base))} des pertes calculées.`}</span></> : <span>Aucun plan à proposer avec ces réglages.</span>}</p><a href="#plan">Voir le plan</a></div>
  </section></>;
}
const idUrl = () => new URLSearchParams(location.search).get("c");
export default function Impact() {
  const d = useDossier(), dossier = useMemo(() => aDossier(d), [d]), pret = useMemo(() => pretes(d).length > 0, [d]), [reg, regler] = useState(lireReglages), [actif, activer] = useState(idUrl), [ouvert, ouvrir] = useState(false);
  useAncre();
  const changer = useCallback(o => regler(r => { const x = { ...r, ...o }; garder(LS, x); return x; }), []);
  /* les curseurs restent vifs : les calculs suivent dès que possible */
  const { duree, commune, hausse, portage, surcout, sans, avec, freq, but } = useDeferredValue(reg), dd = useDeferredValue(d);
  const L = useMemo(() => dossier ? crises(dd, { duree, commune }) : [], [dd, dossier, duree, commune]), l = useMemo(() => pret ? classerPertes(L.map(c => calculer(dd, c, { hausse }))) : [], [L, hausse, pret]);
  const garde = useCallback(c => c.genre === "crise" ? !sans.includes(c.id) : avec.includes(c.id), [sans, avec]), liste = useMemo(() => L.filter(garde), [L, garde]);
  const frequences = useMemo(() => liste.filter(c => freq[c.id]).length, [liste, freq]), an = but === "an" && frequences > 0;
  const poids = useMemo(() => an ? liste.map(c => freq[c.id] ? 1 / freq[c.id] : 0) : null, [an, an && freq, liste]), taux = useMemo(() => ({ portage, surcout }), [portage, surcout]);
  const { res, attente } = usePlan(dd, liste, poids, taux, pret), p = useMemo(() => plan(res, reg), [res, reg.budget]), c = l.find(x => x.id === actif) || l[0];
  useEffect(() => { if (actif && l.length) history.replaceState(null, "", "?c=" + encodeURIComponent(c.id) + location.hash); }, [actif, c?.id]);
  const choisir = (id, reste) => { activer(id); if (!reste) requestAnimationFrame(() => document.getElementById("detail")?.scrollIntoView({ behavior: doux })); };
  return <>
    <BarreDossier page="impact" />
    <AvecGuide page="impact" etapes={ETAPES}>
      <Tete><Titre>Impact financier</Titre><p className="lede">Ce que chaque crise vous ferait perdre, et la protection qui éviterait le plus de pertes pour votre budget. Ce sont des estimations à partir de vos chiffres, pas des prévisions.</p></Tete><Role page="impact" />
      {!dossier ? <DossierVide>Indiquez vos achats, vos pays fournisseurs et vos stocks. Vous décrirez ensuite les activités qui en dépendent et leur marge.</DossierVide> : <>
        {c && <Reponses l={l} res={res} p={p} />}
        <Activites d={d} />
        {!pret && <p className="empty im-attend">{d.activites.length ? "Le calcul commence dès qu’une activité a une marge et au moins un achat nécessaire." : "Le coût des crises et le plan de protection s’afficheront ici."}</p>}
        {c && <>
          <Classement l={l} reg={reg} changer={changer} actif={c.id} choisir={choisir} attente={reg.duree !== duree} />
          <Detail c={c} l={l} choisir={choisir} />
          <Mesures res={res} attente={attente} l={l} reg={reg} changer={changer} garde={garde} choix={p?.point.choix} ouvert={ouvert} ouvrir={ouvrir} an={an} />
          <Plan d={d} res={res} attente={attente} reg={reg} changer={changer} l={l} garde={garde} an={an} frequences={frequences} />
          {res && <p className="actions"><button type="button" className="btn ghost" onClick={() => exporter(d, l, res, p)}>Exporter les résultats en CSV</button></p>}
        </>}
      </>}
    </AvecGuide>
  </>;
}
