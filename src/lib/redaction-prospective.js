/* Rapport : le texte des chapitres « Les dépendances cachées » et « L’impact financier des crises », et leurs liens avec la synthèse, le plan et la conclusion.
   Mêmes règles que lib/redaction.js. Calculs : lib/analyse.js (M.amont, M.euros). M.euros est null tant qu'aucune activité n'est décrite : aucun montant n'est alors écrit. */
import { fmt, nomPays } from "./donnees.js";
import { MOTS } from "./points.js";
import { POIDS, nomPassage, ressource } from "./exposition.js";
import { FACTEURS, enJours, me, pc } from "./constats.js";
import { court, jours, lejour, meur, pct } from "./scenarios.js";
import { absent, partsTriees } from "./amont.js";
import { DEFAUT, activites, chiffrable, nomCause } from "./impact.js";
import { DUREE_RUPTURE, ESSAI } from "./analyse.js";
import { NIV, cite, h, minuscule, motifDe, p, partDe, ph, somme, uniques } from "./blocs.js";
import { chemins, direMesure as direSeule, ecrireChemin, etapesChoc, etapesCrise, etapesMesure, etapesPlan, lignesCrises, meilleure, pourquoiBloque } from "./calculs.js";
import { CONFIANCE } from "../composants/DepCommun.jsx";
import { pourquoi, texte as demander } from "../composants/DepQuestions.jsx";
import { montant } from "../composants/ImCommun.jsx";
import { Lettres, compte, deAchat, dePays, enPays, lePassage, lePays, leAchat, lettres, liste, listeMax, maj } from "../i18n/accords.js";

const COMMERCE = "UN Comtrade", ESTIME = "estimation de L’Atlas d’après votre dossier, les parts mondiales de production et les échanges déclarés", CALCUL_M = "calcul de L’Atlas d’après votre dossier et les marges que vous avez saisies";
const zero = v => v < .05 ? "0\u00a0%" : pc(v), points = v => fmt(v, 0), ETAPE = { mine: "la mine ou le puits", usine: "l’usine de raffinage" };
const role = q => q.mine >= .1 && q.usine >= .1 ? "mine et usine" : q.mine >= .1 ? "mine ou puits" : q.usine >= .1 ? "usine" : "transit";
/* sans aucune dépense saisie, chaque achat compte autant : on parle alors d'achats, pas de dépenses */
const deTout = A => A.total ? "de vos dépenses" : "de vos achats";

/* un calcul pas à pas, en tableau : ce que l'on cherche, l'opération, le résultat */
const pas = (tab, id, titre, etapes, note) => tab(id, titre, ["Étape", "Calcul", ["Résultat"]], etapes.map(e => [{ fort: e.q }, e.op, e.r]), note || "Nombres arrondis à l’affichage ; le calcul garde les valeurs exactes.");

/* ================= Les dépendances cachées ================= */
export function dependances(M, { fig, tab, vf, vt }) {
  const { A, caches, un, div, choc, questions: Q, muet } = M.amont, B = [], vos = deTout(A);
  if (muet) return [p("Vos achats d’électricité ne se remontent pas.", "L’électricité est produite au moment où elle est consommée : chercher la mine ou le puits qui se trouve derrière n’aurait pas de sens. Ce chapitre deviendra utile dès que le dossier contiendra un matériau ou un combustible.")];
  /* les pays cachés */
  const inconnu = A.surete[0], neufs = caches.filter(absent);
  B.push(h("Derrière vos fournisseurs directs", "am-pays"));
  B.push(p("Le diagnostic s’arrête au pays qui vous livre ; ce chapitre remonte jusqu’à l’usine et à la mine.", "Un pays ne produit pas toujours ce qu’il vend : il peut raffiner ou revendre la matière d’un autre. Nous estimons ces origines avec les parts mondiales d’extraction et de raffinage, et avec les importations que chaque pays déclare."));
  if (un) {
    const touches = un.achats.filter(a => a.reel >= .5);
    B.push(p(caches.length > 1 ? `${maj(compte(caches.length, "pays"))} pèsent plus dans vos achats que vos contrats ne le montrent${vf("caches")}.` : `Un pays pèse plus dans vos achats que vos contrats ne le montrent${vf("caches")}.`,
      absent(un) ? `Le plus sensible est ${lePays(un.iso)} : vous n’y achetez rien, mais ${pc(un.reel)} ${vos} en dépendent${A.total ? `, soit ${me(A.total * un.reel / 100)} par an` : ""}.` : `Le plus sensible est ${lePays(un.iso)} : ${pc(un.direct)} ${vos} y vont directement et ${pc(un.reel)} en dépendent${A.total ? `, soit ${me(A.total * un.reel / 100)} par an` : ""}.`,
      touches.length > 1 ? `Les achats concernés sont ${listeMax(touches.map(a => leAchat(a.k)), 4)}.` : `Un seul achat est concerné : ${leAchat(un.achats[0].k)}.`,
      un.restriction ? `Une limite à l’exportation y est déjà signalée : ${motifDe(un.restriction[0])}.` : "", "S’il s’arrêtait, vos fournisseurs manqueraient de matière avant vous : il est à suivre au même titre qu’un fournisseur direct."));
    if (neufs.length > 1) B.push(p(neufs.length === caches.length ? `Aucun de ces pays ne figure dans vos contrats : ${listeMax(neufs.map(x => lePays(x.iso)), 5)}.` : `${Lettres(neufs.length)} de ces pays ne figurent dans aucun de vos contrats : ${listeMax(neufs.map(x => lePays(x.iso)), 5)}.`, "Une revue limitée à vos fournisseurs ne les aurait pas cités, et aucune alerte sur ces pays ne vous serait parvenue."));
  } else B.push(p("Aucun pays caché ne ressort de nos données.", "Vos fournisseurs directs produisent eux-mêmes l’essentiel de ce qu’ils vous vendent, ou leur origine reste inconnue.", inconnu >= 20 ? `Ce résultat n’est pas une garantie : ${pc(inconnu)} ${vos} n’ont pas d’origine connue.` : "La liste de vos pays fournisseurs donne donc une image fidèle de vos dépendances."));
  const autres = A.pays.filter(x => !caches.includes(x) && x.reel >= 1).sort((a, b) => b.reel - a.reel), vus = [...caches.slice(0, 8), ...autres.slice(0, Math.max(3, 10 - caches.length))];
  if (vus.length) B.push(fig("caches", "paires", un ? `${maj(lePays(un.iso))} : ${zero(un.direct)} en direct, ${pc(un.reel)} avec l’amont` : "Vos pays fournisseurs, en direct et avec l’amont", `Barre pleine : tout ce qui dépend du pays, à la mine, à l’usine ou en transit. Barre claire : ce que vous lui achetez directement. En part ${vos} ; les pays ne s’additionnent pas, car une livraison peut en traverser plusieurs.${caches.length && autres.length ? " Les pays cachés viennent en premier." : ""}`, ESTIME, vus.map(x => ({ nom: nomPays(x.iso), v: x.reel, w: x.direct, t: pc(x.reel), t2: `${zero(x.direct)} en direct, risque ${MOTS[x.n]}`, n: x.n }))));
  if (caches.length) B.push(tab("caches", caches.length > 1 ? "Les pays cachés, du plus sensible au moins sensible" : "Le pays caché", ["Pays", "Risque", ["En direct"], ["Avec l’amont"], "Place dans la chaîne", "Achats : en direct → avec l’amont", "Confiance"], caches.slice(0, 12).map(x => [{ fort: nomPays(x.iso) }, NIV(x.n), zero(x.direct), pc(x.reel), role(x), x.achats.filter(a => a.reel >= 1).slice(0, 3).map(a => `${court(a.k)} ${zero(a.direct)} → ${pc(a.reel)}`).join(", ") || "—", CONFIANCE[x.conf]]), "Un pays est caché s’il pèse au moins 1 % en amont sans être votre fournisseur, ou au moins un quart de plus que ce que vous lui achetez. Ordre : écart entre l’amont et l’achat direct, multiplié par le risque du pays."));

  /* la chaîne */
  const mine = [...A.pays].sort((a, b) => b.mine - a.mine)[0], usine = [...A.pays].sort((a, b) => b.usine - a.usine)[0];
  B.push(h("Le chemin de vos achats jusqu’à la mine", "am-chaine"));
  if (mine?.mine >= 1) B.push(p(`Au bout de la chaîne, le premier pays d’extraction est ${lePays(mine.iso)}, avec ${pc(mine.mine)} ${vos}${vf("remontee")}.`, usine?.usine >= 1 ? `Au raffinage, le premier est ${lePays(usine.iso)}, avec ${pc(usine.usine)}.` : "Aucune étape de raffinage n’est connue pour ces achats.",
    !(usine?.usine >= 1) ? "" : usine.iso === mine.iso ? "Le même pays tient les deux étapes : un incident y toucherait la matière et sa transformation en même temps." : "Deux pays différents tiennent donc les deux étapes. Une mine sans usine, ou une usine sans minerai, arrête la livraison de la même façon : les deux sont à surveiller."));
  else B.push(p(`La plupart des mines et des puits restent inconnus${vf("remontee")}.`, "Les échanges déclarés ne permettent pas de remonter plus loin que l’usine ou le négociant. Les questions à la fin de ce chapitre servent à combler ce vide."));
  B.push(fig("remontee", "remontee", "De vos achats à la mine : fournisseur, usine et origine estimée", `De gauche à droite : l’achat, le pays qui vous livre, l’usine, puis la mine ou le puits. La largeur d’un ruban suit ${A.total ? "la dépense annuelle" : "la part de chaque achat"}. Les hachures marquent une origine inconnue.`, ESTIME, { A, acheteur: M.d.pays }));

  /* fausse diversification */
  const F = div.filter(x => x.fausse), plusieurs = div.filter(x => x.plusieurs), f = F[0];
  B.push(h("Une diversification parfois apparente", "am-fausse"));
  if (f) B.push(p(F.length > 1 ? `${maj(compte(F.length, "achats"))} semblent diversifiés sans l’être : ${listeMax(F.map(x => leAchat(x.x.k)), 5)}${vt("fausse")}.` : `Un achat semble diversifié sans l’être : ${leAchat(f.x.k)}${vt("fausse")}.`,
    `Pour ${leAchat(f.x.k)}, ${compte(f.x.lignes.length, "pays")} vous fournissent et le premier ne dépasse pas ${pc(f.un.part)}. En amont, ${pc(f.origine.part)} des volumes reviennent pourtant à un seul pays, ${lePays(f.origine.iso)}, à cette étape : ${ETAPE[f.origine.etape]}.`,
    `Les livraisons de ces pays en dépendent : ${liste(f.avec.map(nomPays))}.`, "Ajouter un fournisseur ne suffit donc pas : il faut encore qu’il s’approvisionne ailleurs."));
  else if (plusieurs.length) B.push(p(`Aucun achat n’est diversifié seulement en apparence${vt("fausse")}.`, "Quand plusieurs pays vous fournissent, nous n’avons pas trouvé derrière eux un même pays qui tienne plus de la moitié des volumes.", inconnu >= 20 ? "Ce constat ne vaut que pour les origines connues." : "La répartition entre pays joue donc bien son rôle."));
  else B.push(p(`La question ne se pose pas encore : chaque achat vient d’un seul pays${vt("fausse")}.`, "Elle se posera au moment de choisir un second fournisseur, qui devra s’approvisionner ailleurs que le premier."));
  B.push(tab("fausse", "La concentration de chaque achat, au premier rang et en amont", ["Achat", "Premier fournisseur", "Premier pays en amont", ["Indice direct"], ["Indice en amont"], "Lecture", ["Origine inconnue"]], div.map(x => [{ fort: x.x.r.nom }, `${nomPays(x.un.iso)}, ${pc(x.un.part)}`, x.origine ? `${nomPays(x.origine.iso)}, ${pc(x.origine.part)} (${x.origine.etape === "mine" ? "mine ou puits" : "usine"})` : "inconnu", fmt(x.avant, 0), fmt(x.apres, 0),
    x.fausse ? "Diversifié en apparence" : !x.plusieurs ? "Un seul pays fournisseur" : x.apres > x.avant * 1.1 ? "Plus concentré en amont" : x.apres > x.avant + 1 ? "Un peu plus concentré" : "Pas plus concentré", zero(x.x.inconnu)]), "Indice : somme des carrés des parts, de 0 à 10 000. Au-dessus de 2 500, un achat est très concentré. Une part inconnue reste comptée au dernier pays connu."));

  /* le score */
  const e = A.amont.score - A.direct.score, pts = (k, i) => A.composantes[k][i] * POIDS[k], tri = Object.keys(POIDS).sort((a, b) => (pts(b, 1) - pts(b, 0)) - (pts(a, 1) - pts(a, 0))), k1 = tri[0], saut = [...A.achats].map(x => ({ x, v: x.amont.score - x.score })).sort((a, b) => b.v - a.v)[0];
  B.push(h("Le score, avec et sans l’amont", "am-score"));
  B.push(p(e > 0 ? `Le score passe de ${A.direct.score} au premier rang à ${A.amont.score} quand on compte toute la chaîne${vf("amont")}.` : `Le score reste à ${A.direct.score} quand on compte toute la chaîne${vf("amont")}.`,
    e > 0 ? `La hausse vient surtout de ce facteur : ${minuscule(FACTEURS[k1].nom)}, de ${fmt(pts(k1, 0), 0)} à ${fmt(pts(k1, 1), 0)} points sur ${fmt(100 * POIDS[k1], 0)}.` : "Les dépendances les plus lourdes étaient donc déjà visibles chez vos fournisseurs directs.",
    saut?.v >= 3 ? `L’écart le plus fort concerne ${leAchat(saut.x.k)}, de ${saut.x.score} à ${saut.x.amont.score}.` : "",
    A.amont.niveau > A.direct.niveau ? `Le niveau passe de « ${MOTS[A.direct.niveau]} » à « ${MOTS[A.amont.niveau]} » : le score habituel est donc trop rassurant.` : "", `Le score de référence de ce rapport reste celui du premier rang, ${M.b.score} : c’est lui qui se compare d’un mois à l’autre.`));
  B.push(fig("amont", "facteurs", e > 0 ? `L’amont ajoute ${e > 1 ? `${fmt(e, 0)} points` : "un point"} au score` : "L’amont n’ajoute rien au score", "Chaque barre donne les points du facteur avec toute la chaîne, sur le maximum possible. Le trait noir marque les points au premier rang.", ESTIME, Object.keys(POIDS).sort((a, b) => pts(b, 1) - pts(a, 1)).map(k => ({ nom: FACTEURS[k].nom, v: pts(k, 1), max: 100 * POIDS[k], trait: pts(k, 0), t: `${points(pts(k, 1))} sur ${points(100 * POIDS[k])}`, t2: `premier rang ${points(pts(k, 0))}` }))));

  /* les passages en amont */
  const N = A.passages.filter(x => x.nouveau), q = [...N].sort((a, b) => b.amont - a.amont)[0];
  B.push(h("Les passages franchis avant vos fournisseurs", "am-passages"));
  if (!A.passages.length) B.push(p("Aucun passage maritime suivi ne se trouve entre les mines et vos fournisseurs.", "Les étapes en amont se font par la terre, dans le même pays ou par des eaux ouvertes : elles n’ajoutent pas de détroit à surveiller."));
  else {
    B.push(p(N.length ? `${maj(compte(N.length, "passages"))} ${N.length > 1 ? "n’apparaissent" : "n’apparaît"} pas sur vos propres trajets${vt("passages-am")}.` : `Tous les passages franchis en amont sont déjà sur vos propres trajets${vt("passages-am")}.`,
      q ? `Le plus emprunté est ${lePassage(q.nom)}, noté « ${MOTS[q.risque]} », pour ${pc(q.amont)} ${vos}.` : "Une même fermeture gênerait donc deux fois la même matière : avant votre fournisseur, puis après lui.",
      "Une fermeture en amont ne retarde pas vos navires mais ceux de vos fournisseurs. L’effet arrive plus tard, et vos transporteurs ne vous en préviendront pas."));
    B.push(tab("passages-am", "Les passages, sur vos trajets et en amont", ["Passage", "Risque", ["Sur vos trajets"], ["En amont"], "Achats concernés en amont"], A.passages.slice(0, 10).map(x => [{ fort: nomPassage(x.nom) }, NIV(x.risque), zero(x.direct), pc(x.amont), listeMax(x.achats.map(court), 6)]), `En part ${vos}. Routes probables entre pays, pas des trajets observés.`));
  }

  /* l'arrêt du pays caché le plus sensible */
  if (choc?.lignes.length) {
    const plus = choc.ruptures - choc.rupturesDirect, tient = r => !r.manque ? "suffisant" : r.tient ? `${enJours(r.tient)}, puis ${enJours(r.manque)} de manque` : `${enJours(r.manque)} de manque`;
    B.push(h("Si ce pays s’arrêtait", "am-choc"));
    const z = choc.lignes[0], C = choc.lignes.slice(0, 6).flatMap(x => chemins(x.x, un.iso).slice(0, 2).map(q => [{ fort: x.x.r.nom }, ecrireChemin(q), pc(q.part)]));
    B.push(p("Un pays peut vous bloquer sans être votre fournisseur.", "Votre fournisseur vous vend une matière raffinée, mais il achète le minerai ou le brut ailleurs. Si la mine s’arrête, son usine n’a plus rien à transformer et votre commande n’arrive pas.", `Le test porte sur ce pays, ${lePays(un.iso)}, car c’est votre dépendance cachée la plus sensible : l’écart entre ce que vos contrats montrent et ce qui en dépend vraiment, multiplié par le risque du pays, y est le plus fort. Ce n’est pas une prévision.`));
    B.push(p(`Exemple : ${leAchat(z.x.k)}.`, pourquoiBloque(z, un.iso), `Le tableau suivant donne les chemins qui passent par ce pays, de la mine jusqu’à vous${vt("chemins")}.`));
    B.push(tab("chemins", "Par où passe le blocage", ["Achat", "Chemin", ["Part de l’achat"]], C, "Deux chemins au plus par achat, les plus lourds. Origines estimées d’après les moyennes de chaque pays."));
    B.push(p(`${nomPays(un.iso)} à l’arrêt : ${zero(choc.perduDirect)} ${vos} seraient touchées au premier rang, ${pc(choc.perdu)} en remontant la chaîne${vt("choc")}.`,
      plus > 0 ? plus > 1 ? `${maj(compte(plus, "achats"))} de plus viendraient à manquer quand on compte l’amont.` : "Un achat de plus viendrait à manquer quand on compte l’amont." : choc.ruptures ? "Le nombre d’achats qui viennent à manquer ne change pas, mais les volumes perdus augmentent." : `Vos stocks absorberaient cet arrêt pendant ${jours(DUREE_RUPTURE)}.`,
      "C’est une hypothèse haute : arrêt total, aucun remplacement, effet dès le premier jour. En réalité, les stocks de vos fournisseurs retardent la perte, ce qui laisse le temps de les interroger."));
    B.push(tab("choc", `${nomPays(un.iso)} à l’arrêt pendant ${jours(DUREE_RUPTURE)}`, ["Achat", ["Perte directe"], ["Perte par ricochet"], "Stock, vu du premier rang", "Stock, avec l’amont", "Touché à travers"], choc.lignes.slice(0, 12).map(x => [{ fort: x.x.r.nom }, zero(x.direct), zero(x.ricochet), x.direct >= .05 ? tient(x.premier) : "pas touché", tient(x.amont), x.par.length ? x.par.slice(0, 4).map(nomPays).join(", ") : "achat direct"]), "Perte directe : part de l’achat que ce pays vous livre lui-même. Par ricochet : part livrée par d’autres pays qui dépendent de lui."));
    B.push(pas(tab, "choc-calcul", `Le calcul, étape par étape : ${z.x.r.nom}`, etapesChoc(z, { perte: 100, duree: DUREE_RUPTURE }), "Le stock ne remplace que la part perdue : il dure donc plus longtemps que son nombre de jours. Les autres achats suivent le même calcul."));
  }

  /* la confiance */
  const lourd = A.achats.filter(x => !x.sansObjet).map(x => ({ x, v: A.poids(x) / A.T * x.inconnu })).sort((a, b) => b.v - a.v)[0], sur = A.surete[3] + A.surete[4], tous = A.achats.filter(x => !x.sansObjet);
  B.push(h("Ce que nous savons, et ce que nous ignorons", "am-confiance"));
  B.push(p(inconnu >= .5 ? `L’origine reste inconnue pour ${pc(inconnu)} ${vos}${vf("confiance")}.` : `Presque toute l’origine de vos achats peut être estimée${vf("confiance")}.`, lourd?.v >= 1 && tous.length > 1 ? `Achat qui pèse le plus dans cette part : ${leAchat(lourd.x.k)}, dont ${pc(lourd.x.inconnu)} des volumes ne se remontent pas.` : "",
    sur >= .5 ? `L’origine est sûre ou bien établie pour ${pc(sur)} ${vos}.` : `Aucune origine n’est encore sûre ou bien établie.`, A.surete[4] >= .05 ? `Vos fournisseurs ont déclaré eux-mêmes l’origine de ${pc(A.surete[4])} : ces réponses remplacent nos estimations.` : "", A.horsCalcul >= .05 ? `L’électricité, soit ${pc(A.horsCalcul)}, n’est pas remontée.` : "", "Une part inconnue n’est ni sûre ni dangereuse : c’est une question à poser."));
  B.push(p("Ces résultats sont des moyennes par pays, pas la traçabilité de vos livraisons.", "Votre fournisseur peut acheter ailleurs que la moyenne de son pays. Lui seul peut confirmer une origine, et sa réponse, enregistrée dans la page Dépendances cachées, corrige aussitôt ce chapitre."));
  const barre = (nom, s) => ({ nom, parts: [4, 3, 2, 1, 0].map(n => [n, s[n]]) }), deX = x => { const s = [0, 0, 0, 0, 0]; x.chaines.forEach(c => { s[c.conf] += c.part; }); return s; }, norme = somme(A.surete, v => v) || 1;
  B.push(fig("confiance", "confiance", inconnu >= .5 ? `${pc(inconnu)} ${vos} restent d’origine inconnue` : "La confiance dans l’origine de chaque achat", "Chaque barre fait 100 % d’un achat, réparti selon la confiance dans son origine. La première ligne réunit tout le dossier.", ESTIME, [...(tous.length > 1 ? [barre("Tout le dossier", A.surete.map(v => 100 * v / norme))] : []), ...tous.slice(0, 14).map(x => barre(x.r.nom, deX(x)))]));

  /* les questions */
  B.push(h("Les questions à poser à vos fournisseurs", "am-questions"));
  if (!Q.length) B.push(p("Aucune question n’est à poser aujourd’hui.", "Les origines de vos achats sont bien établies ou déjà déclarées. Il suffira de les revoir à chaque changement de fournisseur."));
  else {
    B.push(p(Q.length > 1 ? `${maj(lettres(Q.length))} fournisseurs sont à interroger en premier${vt("questions")}.` : `Un fournisseur est à interroger en premier${vt("questions")}.`, `Commencer par ${leAchat(Q[0].x.k)}, ${enPays(Q[0].g.iso)}. L’ordre tient compte de la part des dépenses, du doute sur l’origine et de l’importance de l’achat.`, "Les questions sont prêtes à être envoyées. Une réponse écrite vaut mieux qu’une estimation, même quand elle la confirme."));
    B.push(tab("questions", "Les questions, par ordre de priorité", ["Fournisseur", ["Part"], "Pourquoi", "À demander"], Q.map(x => [{ fort: `${court(x.x.k)}, ${nomPays(x.g.iso)}` }, pc(x.part), pourquoi(x), demander(x).join(" ")]), `Part ${vos} qui passe par ce fournisseur.`));
  }
  return B;
}

/* ================= L'impact financier ================= */
const lesAns = v => v < 1.5 ? "un an" : `${fmt(Math.min(99, Math.floor(v + .5)), 0)} ans`;
const nomDe = c => c.genre === "pays" ? `${c.nom} à l’arrêt` : c.nom;
const rond = v => montant(v, v >= .9995 ? 1 : 0);
const nomA = (a, i) => a.nom || `Activité ${i + 1}`;
/* « graphite : 30 jours de stock en plus » ; « graphite : autres pays fournisseurs » */
const direMesure = m => m.jours && m.rep ? `${jours(m.jours)} de stock en plus et d’autres pays fournisseurs pour ${leAchat(m.i.k)}` : m.jours ? `${jours(m.jours)} de stock en plus pour ${leAchat(m.i.k)}` : `d’autres pays fournisseurs pour ${leAchat(m.i.k)}`;

/* sans activité : ce qui manque et comment l'obtenir, sans aucun montant supposé */
function aSaisir(M, { tab, vt }) {
  const l = activites(M.d).filter(a => !a.prete), B = [], K = uniques(M.manquent.flatMap(x => x.r.ruptures.map(y => y.k))), t = M.tauxDefaut || DEFAUT, tot = M.d.activites.length;
  B.push(h("Ce qu’il manque pour parler en euros", "fi-manque"));
  B.push(p(tot ? "Aucune perte n’est chiffrée : les activités saisies sont incomplètes." : "Aucune perte n’est chiffrée : le dossier ne décrit aucune activité.", "Les chapitres précédents disent quels achats manqueraient et pendant combien de jours. Pour passer de ces jours à des euros, il faut savoir quelle production s’arrête et ce qu’elle rapporte. L’Atlas ne suppose aucune marge : ce chiffre ne peut venir que de vous."));
  if (l.length) B.push({ t: "liste", l: l.map((a, i) => `${nomA(a, i)} : ${!a.marge ? "marge annuelle à saisir" : !a.achats.length && !a.sansPays.length ? "achats nécessaires à choisir" : "pays fournisseurs à saisir"}.`) });
  B.push(p(K.length ? `${M.manquent.length > 1 ? `Les ${lettres(M.manquent.length)} crises qui font` : "La crise qui fait"} manquer un achat ${M.manquent.length > 1 ? "seraient chiffrées" : "serait chiffrée"} en premier.` : "Aucune crise testée ne fait manquer un achat : la perte calculée serait sans doute faible.", K.length ? `Achats en cause : ${listeMax(K.map(leAchat), 6)}. La première question est donc simple : quelles productions s’arrêtent sans eux, et combien rapportent-elles ?` : `Il resterait à chiffrer l’arrêt isolé de chaque pays fournisseur pendant ${jours(DUREE_RUPTURE)}, qui est testé en plus.`));
  B.push(tab("a-saisir", "Les données à réunir", ["Donnée", "À qui la demander", "Comment l’établir"], [
    [{ fort: "Marge annuelle de chaque activité" }, "Contrôle de gestion", "Chiffre d’affaires moins les coûts qui s’arrêtent avec la production : matières, énergie, transport. Les salaires et les loyers continuent : ne pas les retirer."],
    [{ fort: "Achats sans lesquels l’activité s’arrête" }, "Production", "Pour chaque produit, atelier ou site : les matériaux et les énergies sans remplaçant immédiat."],
    ...(M.sansDepense.length ? [[{ fort: "Dépense annuelle manquante" }, "Achats", `À compléter pour ${listeMax(M.sansDepense.map(x => leAchat(x.k)), 4)} : sans elle, le coût d’une protection ne se calcule pas.`]] : []),
    [{ fort: "Coût de détention d’un stock" }, "Logistique et finance", `Argent immobilisé, entrepôt, assurance et pertes, en part de la valeur stockée. Sans réponse, le calcul part de ${t.portage} % par an.`],
    [{ fort: "Surcoût chez un nouveau fournisseur" }, "Achats", `Écart de prix sur la part déplacée vers un autre pays. Sans réponse, le calcul part de ${t.surcout} %.`]], "Les deux derniers taux sont des hypothèses de départ, réglables dans la page Impact financier."));
  B.push(p("Une seule activité suffit pour un premier résultat.", "Commencer par celle qui rapporte le plus, la décrire dans la page Impact financier, puis refaire ce rapport. Ce chapitre donnera alors le classement des crises en euros, l’origine des pertes et le plan de protection adapté à votre budget. Tous les autres chapitres sont complets sans ces données."));
  return B;
}

export function impactFinancier(M, o) {
  const { fig, tab, vf, vt } = o, X = M.euros; if (!X) return aSaisir(M, o);
  const B = [], P = X.activites, n = P.length, tri = [...P].sort((a, b) => b.marge - a.marge), id = new Map(M.d.intrants.map(i => [i.id, i])), nom = a => nomA(a, M.d.activites.findIndex(x => x.id === a.id));
  /* les activités */
  const usage = uniques(P.flatMap(a => a.achats)).map(i => ({ i: id.get(i), n: P.filter(a => a.achats.includes(i)).length })).sort((a, b) => b.n - a.n), communs = usage.filter(u => u.n === n);
  B.push(h("Ce que vos activités rapportent", "fi-activites"));
  B.push(p(n > 1 ? `${maj(compte(n, "activites"))} rapportent ensemble ${meur(X.marge)} de marge par an${vt("activites")}.` : `L’activité chiffrée, ${cite(nom(tri[0]))}, rapporte ${meur(X.marge)} de marge par an${vt("activites")}.`, n > 1 ? `La première, ${cite(nom(tri[0]))}, en fait ${pct(partDe(tri[0].marge, X.marge))}.` : "",
    `Un jour d’arrêt complet coûterait ${n > 1 ? "à l’ensemble " : ""}${meur(X.marge / 365)}.`, n > 1 && communs.length ? communs.length > 1 ? `${maj(compte(communs.length, "achats"))} servent à toutes : ${listeMax(communs.map(u => leAchat(u.i.k)), 5)}. Un manque sur l’un d’eux les arrêterait en même temps.` : `Un achat sert à toutes : ${leAchat(communs[0].i.k)}. S’il manque, elles s’arrêtent en même temps.` : "",
    X.ecartees ? X.ecartees > 1 ? `${Lettres(X.ecartees, true)} autres activités ne sont pas comptées, faute de marge ou d’achat relié.` : "Une autre activité n’est pas comptée, faute de marge ou d’achat relié." : ""));
  B.push(tab("activites", "Les activités, leur marge et les achats dont elles dépendent", ["Activité", ["Marge par an"], ["Marge par jour"], "S’arrête sans l’un de ces achats", ["Stock le plus court"]], tri.map(a => { const l = a.achats.map(i => id.get(i)); return [{ fort: nom(a) }, rond(a.marge), montant(a.marge / 365, 0), l.map(i => court(i.k)).join(", "), enJours(Math.min(...l.map(i => i.stock)))]; }), "Marge : ce que vous avez saisi, soit le chiffre d’affaires moins les coûts qui s’arrêtent avec la production."));

  /* les crises en euros */
  const l = X.l, a = l[0], K = l.filter(c => c.total > 0), H = M.H;
  B.push(h("Ce que chaque crise coûterait", "fi-crises"));
  if (!K.length) {
    B.push(p("Aucune des crises testées n’arrêterait vos activités.", `Vos stocks couvrent tout ce qui manquerait, dans les ${M.nScenarios} crises prêtes comme dans l’arrêt isolé de chaque pays fournisseur pendant ${jours(X.reg.duree)}.`, "Aucun plan de protection n’est donc à financer aujourd’hui. Ce résultat tient aux stocks déclarés : les réduire obligerait à refaire le calcul."));
    B.push(...hypotheses(M, o)); return B;
  }
  const meme = H?.base.joursArret && a.genre === "crise" && a.id === H.m.id, sur = K.filter(c => c.genre === "pays").length;
  B.push(p(`La crise la plus chère, ${cite(nomDe(a))}, ferait perdre ${meur(a.total)} de marge${vf("pertes")}.`, `C’est ${pct(partDe(a.total, X.marge))} de la marge annuelle de vos activités, pour une crise de ${jours(a.s.duree)}.`,
    meme ? "C’est aussi celle qui laisse le plus de besoins non couverts au chapitre des crises : les deux façons de compter désignent la même priorité." : H?.base.joursArret ? `Ce n’est pas celle qui laisse le plus de besoins non couverts, ${cite(H.m.nom)} : une matière peu chère peut arrêter une production très rentable, et l’inverse est vrai aussi.` : ""));
  B.push(p(K.length > 1 ? `${maj(K.length > 10 ? `${K.length} événements` : compte(K.length, "evenements"))} sur les ${X.toutes} testés coûteraient de la marge.` : `C’est le seul des ${X.toutes} événements testés qui coûterait de la marge.`,
    K[1] ? K[1].total <= .6 * a.total ? `Le deuxième, ${cite(nomDe(K[1]))}, coûterait ${meur(K[1].total)} : l’écart est net, et la première crise mérite l’essentiel de l’effort.` : `Le deuxième, ${cite(nomDe(K[1]))}, coûterait ${meur(K[1].total)}, un montant proche : un plan utile doit couvrir les deux.` : "",
    sur ? sur > 1 ? `Parmi eux, ${lettres(sur)} sont l’arrêt isolé d’un pays fournisseur.` : "Parmi eux, un seul est l’arrêt isolé d’un pays fournisseur." : "", "Ces montants sont la perte si l’événement arrive. Ils ne disent rien de sa probabilité, que L’Atlas ne chiffre pas."));
  B.push(fig("pertes", "pertes", `${cite(nomDe(a))} : ${meur(a.total)} de marge perdue`, `Marge perdue si l’événement arrive, pour les activités du tableau précédent.${K.length > 14 ? ` Les 14 plus chers, sur ${K.length}.` : ""}`, CALCUL_M, K.slice(0, 14).map(c => ({ nom: nomDe(c), v: c.total, t: meur(c.total), t2: c.surcout > 0 ? `dès le jour ${lejour(c.debut)}, plus ${meur(c.surcout)} de surcoût d’achat` : `${jours(c.s.duree)}, perte dès le jour ${lejour(c.debut)}` }))));

  const Z = lignesCrises(K, 8);
  B.push(p(`Chaque montant suit la même opération${vt("compte")}.`, "La crise est jouée jour par jour. Tant que le stock tient, rien n’est perdu. Ensuite, chaque jour coûte la marge du jour multipliée par la part qui manque : un jour où il manque 40 % compte pour 0,4 jour d’arrêt.", `Pour ${cite(nomDe(a))}, ${jours(Z[0].touches)} sont touchés et valent ${fmt(Z[0].pleins, 1)} jours d’arrêt complet pour l’ensemble de vos activités. À ${montant(Z[0].parJour, 1)} de marge par jour, cela fait ${montant(Z[0].total, 1)}.`));
  B.push(tab("compte", "Des jours de manque à la marge perdue", ["Crise", ["Première perte"], ["Jours touchés"], ["Jours d’arrêt complet"], ["Marge par jour"], ["Marge perdue"]], Z.map(q => [{ fort: q.nom }, `jour ${lejour(q.debut)}`, fmt(q.touches, 0), fmt(q.pleins, 1), montant(q.parJour, 1), montant(q.total, 1)]), "Marge perdue = jours d’arrêt complet × marge par jour de toutes vos activités. Une activité qui n’utilise pas l’achat manquant continue de tourner."));

  /* la plus chère, jour par jour */
  const J = Array.from(a.jour).filter(v => v > 0).length, fin = Array.from(a.jour).findLastIndex(v => v > 0);
  B.push(h("La crise la plus chère, jour par jour", "fi-courbe"));
  B.push(p(a.debut >= 1 ? `Vos stocks laissent ${jours(a.debut)} pour réagir${vf("cumul")}.` : `La perte commence dès le premier jour${vf("cumul")}.`, `Ensuite, chaque jour de manque coûte en moyenne ${meur(a.total / J)}, jusqu’au jour ${lejour(fin)}.`,
    a.debut < ESSAI.delai ? `Trouver, qualifier et faire livrer un autre fournisseur demande souvent plus de temps : ce rapport retient ${jours(ESSAI.delai)}. Une réponse décidée pendant la crise arriverait donc après les premières pertes.` : `Ce délai couvre les ${jours(ESSAI.delai)} que ce rapport retient pour trouver un autre fournisseur, à condition de décider dès les premiers jours.`));
  B.push(fig("cumul", "cumul", `${cite(nomDe(a))} : la perte commence au jour ${lejour(a.debut)}`, "Marge perdue depuis le début de la crise. La courbe reste à zéro tant que les stocks tiennent, puis monte à chaque jour de manque. Le fond clair marque la durée de la crise.", CALCUL_M, { c: a }));

  B.push(p(`Le tableau suivant refait ce calcul étape par étape, de la livraison perdue à la marge perdue${vt("etapes-crise")}.`, "Chaque ligne se sert du résultat de la précédente. Vous pouvez la vérifier avec une calculatrice, à l’arrondi près."));
  B.push(pas(tab, "etapes-crise", `${cite(nomDe(a))} : le calcul complet`, etapesCrise(a), "Si plusieurs achats manquent le même jour, seul le plus fort manque compte. Nombres arrondis à l’affichage."));

  /* l'origine */
  const bl = a.achats.filter(x => x.perte > 0), z = bl[0], ac = a.activites.filter(x => x.perte > 0), ca = a.causes.filter(x => x.perte > 0), dz = z.x.depense;
  B.push(h("D’où vient la perte", "fi-origine"));
  B.push(p(bl.length > 1 ? `L’achat qui bloque le plus est ${leAchat(z.x.k)}, avec ${pct(partDe(z.perte, a.total))} de la perte${vf("origine")}.` : `Un seul achat explique toute la perte : ${leAchat(z.x.k)}${vf("origine")}.`,
    dz > 0 && z.perte > dz ? `Il coûte ${meur(dz)} par an, et son absence en ferait perdre ${meur(z.perte)} : le protéger se juge à ce qu’il fait tourner, pas à son prix.` : dz > 0 ? `Il coûte ${meur(dz)} par an, et son absence ferait perdre ${meur(z.perte)}.` : "",
    ac.length > 1 ? `L’activité la plus touchée est ${cite(nom(ac[0]))}, avec ${meur(ac[0].perte)}.` : `Une seule activité est touchée : ${cite(nom(ac[0]))}.`, ca.length ? ca.length > 1 ? `Le manque vient d’abord de cet arrêt : ${nomCause(ca[0])}.` : `Tout le manque vient du même arrêt : ${nomCause(ca[0])}.` : "",
    "Quand deux achats manquent le même jour, la perte n’est comptée qu’une fois : protéger un seul des deux ne suffirait pas."));
  B.push(fig("origine", "groupes", "Trois lectures du même montant", `Les ${meur(a.total)} perdus, partagés par activité, par achat et par cause. Dans chaque groupe, les barres s’additionnent au total.`, CALCUL_M, [["Activité arrêtée", ac.map(x => ({ nom: nom(x), v: x.perte }))], ["Achat qui bloque", bl.map(x => ({ nom: x.x.r.nom, v: x.perte }))], ["Pays ou passage en cause", ca.map(x => ({ nom: nomCause(x), v: x.perte }))]].filter(g => g[1].length).map(([titre, g]) => ({ titre, l: g.slice(0, 6).map(x => ({ ...x, t: rond(x.v), t2: pct(partDe(x.v, a.total)) })) }))));

  /* les mesures une par une */
  B.push(h("Ce que chaque protection éviterait", "fi-mesures"));
  if (!X.seules) B.push(p(X.an ? "Avec les fréquences que vous avez indiquées, aucune perte n’est attendue dans les crises prises en compte." : "Les crises prises en compte pour le plan ne coûtent aucune marge.", "Il n’y a donc rien à éviter, et aucun plan n’est proposé. Pour tester l’arrêt d’un pays, il faut le cocher dans la page Impact financier."));
  else B.push(...mesures(M, X, o), ...plan(M, X, o));
  B.push(...hypotheses(M, o));
  return B;
}

const descr = (m, i) => m.rep ? `d’autres pays fournisseurs pour ${leAchat(i.k)}` : `${jours(m.jours)} de stock en plus pour ${leAchat(i.k)}`;
function mesures(M, X, { tab, vt }) {
  const S = X.seules, eps = S.base * 1e-4, T = S.lignes.flatMap(x => x.mesures.filter(m => !m.absente && m.cout !== null).map(m => ({ i: x.i, m }))).filter(x => x.m.evite > eps), B = [], fort = [...T].sort((a, b) => b.m.evite - a.m.evite || a.m.cout - b.m.cout)[0], rent = [...T].sort((a, b) => b.m.evite / b.m.cout - a.m.evite / a.m.cout)[0], utiles = S.lignes.filter(x => x.mesures.some(m => Math.abs(m.evite || 0) > eps)), nuls = S.lignes.filter(x => !utiles.includes(x));
  const pris = i => X.mesures.find(m => m.i.id === i.id);
  B.push(p(fort ? `Prise seule, la mesure qui évite le plus de pertes est la suivante : ${descr(fort.m, fort.i)}${vt("mesures")}.` : utiles.some(x => x.mesures.some(m => m.cout === null && m.evite > eps)) ? `Des mesures réduiraient la perte, mais leur coût reste inconnu${vt("mesures")}.` : `Aucune mesure prise seule n’a d’effet${vt("mesures")}.`, fort ? `Elle éviterait ${meur(fort.m.evite)} sur ${meur(S.base)}, pour ${meur(fort.m.cout)} par an.` : "",
    fort && rent !== fort && rent.m.evite / rent.m.cout > 1.15 * fort.m.evite / fort.m.cout ? `Rapportée à son coût, une autre fait mieux : ${descr(rent.m, rent.i)}, avec ${meur(rent.m.evite)} évités pour ${meur(rent.m.cout)} par an.` : fort ? "C’est aussi la plus rentable, ou presque, rapportée à son coût." : "",
    X.an ? "Ces montants sont des moyennes par an, selon vos fréquences." : "Ces montants supposent que chacune des crises prises en compte arrive une fois."));
  if (nuls.length) B.push(p(nuls.length > 1 ? `Pour ${listeMax(nuls.map(x => leAchat(x.i.k)), 5)}, aucune mesure prise seule n’a d’effet.` : `Pour ${leAchat(nuls[0].i.k)}, aucune mesure prise seule n’a d’effet.`, "Soit le stock actuel suffit déjà, soit un autre achat manque le même jour et arrête l’activité de toute façon. Payer une protection sur ces lignes n’éviterait donc aucune perte à elle seule."));
  const cell = m => m.absente ? "—" : m.evite > eps ? `${meur(m.evite)} évités, ${m.cout === null ? "coût inconnu" : `${meur(m.cout)} par an`}` : m.evite < -eps ? `${meur(-m.evite)} de pertes en plus` : "aucun effet seule";
  if (utiles.length) B.push(tab("mesures", "Ce que chaque mesure évite et ce qu’elle coûte, prise seule", ["Achat", "30 jours de stock en plus", "60 jours", "90 jours", "Autres pays fournisseurs", "Dans le plan"], utiles.map(x => { const m = pris(x.i); return [{ fort: court(x.i.k) }, ...x.mesures.map(cell), !m ? "non" : m.jours && m.rep ? `${jours(m.jours)} et autres pays` : m.jours ? jours(m.jours) : "autres pays"]; }), "Les gains de deux mesures ne s’additionnent pas : elles peuvent couvrir le même manque. Tiret : pas de meilleure répartition trouvée."));
  const top = meilleure(S);
  if (top) {
    B.push(p(`Voici le calcul complet pour une mesure : ${direSeule(top)}${vt("mesure-calcul")}.`, "Le coût vient de votre dépense annuelle et des hypothèses de ce chapitre. La perte évitée vient d’une nouvelle simulation de toutes les crises, avec la mesure en place. Chaque case du tableau précédent est obtenue de la même façon."));
    B.push(pas(tab, "mesure-calcul", "Coût et perte évitée : un exemple de bout en bout", etapesMesure(S, X.reg, X.parCrise.map(x => x.avant * (X.an ? X.reg.freq[x.c.id] ? 1 / X.reg.freq[x.c.id] : 0 : 1)), X.an)));
  }
  return B;
}
function plan(M, X, { fig, tab, vf, vt }) {
  const { F, mesures: L, point, genou, reg } = X, B = [h("Le plan conseillé pour votre budget", "fi-plan")];
  if (!X.liste.some(c => c.id === X.l[0].id && c.genre === X.l[0].genre)) B.push(p(`La crise la plus chère n’entre pas dans ce calcul : ${cite(nomDe(X.l[0]))}.`, "Le plan compte les crises prêtes, et non l’arrêt isolé d’un pays, sauf si vous l’avez coché dans la page Impact financier. L’ajouter peut changer le plan conseillé."));
  if (!X.avec) { B.push(p(X.inconnus.length ? "Aucun plan ne peut être chiffré : il manque des dépenses." : "Aucune des mesures testées ne réduit la perte.", X.inconnus.length ? `Le coût d’une protection dépend de la dépense annuelle, qui n’est pas saisie pour ${listeMax(X.inconnus.map(leAchat), 6)}. Les pertes ci-dessus restent valables ; seul l’arbitrage doit attendre.` : "Le stock et les autres pays étudiés ne suffisent pas. La baisse de consommation et la substitution, vues plus loin, sont alors les leviers à étudier.")); return B; }
  if (!L.length) B.push(p(`Avec le budget choisi, ${meur(X.budget)} par an, aucune mesure n’est possible${vf("budget")}.`, `La moins chère coûte ${meur(F.points[1].cout)} par an. Le seuil utile, celui qui obtient 95 % de ce que ces mesures peuvent éviter, est de ${meur(genou.cout)}.`));
  else {
    B.push(p(`Pour ${meur(X.cout)} par an, le plan évite ${pct(partDe(X.avant - X.reste, X.avant))} des pertes calculées${vf("budget")}.`, `Il resterait ${meur(X.reste)} de pertes sur ${meur(X.avant)}, si chacune des ${X.liste.length} crises prises en compte arrivait une fois.`,
      reg.budget === null ? "Ce budget est le seuil utile : le premier qui obtient 95 % de tout ce que ces mesures peuvent éviter. Au-delà, dépenser plus n’apporte presque rien." : X.budget > genou.cout + 5e-4 ? `Le budget choisi, ${meur(X.budget)} par an, dépasse le seuil utile de ${meur(genou.cout)} : les derniers euros évitent peu de pertes.` : X.budget < genou.cout - 5e-4 ? `Le budget choisi, ${meur(X.budget)} par an, reste sous le seuil utile de ${meur(genou.cout)}, à partir duquel presque toute la perte évitable disparaît.` : "Le budget choisi correspond au seuil utile : dépenser plus n’apporterait presque rien."));
    B.push(p(L.length > 1 ? `Il réunit ${compte(L.length, "mesures")} : ${listeMax(L.map(direMesure), 6)}${vt("plan-mesures")}.` : `Il tient en une mesure : ${direMesure(L[0])}${vt("plan-mesures")}.`, "Toutes les combinaisons sont comparées entre elles, et non mesure par mesure : une protection ne sert à rien si un autre achat arrête la même activité le même jour.", X.immobilise > 0 ? `Constituer le stock demande aussi d’avancer ${meur(X.immobilise)}, une seule fois.` : "", X.inconnus.length ? `Faute de dépense saisie, rien n’est proposé pour ${listeMax(X.inconnus.map(leAchat), 4)}.` : ""));
  }
  B.push(fig("budget", "budget", L.length ? `${meur(X.cout)} par an suffisent pour ramener la perte de ${meur(F.base)} à ${meur(point.perte)}` : `La perte reste de ${meur(F.base)} avec ce budget`, X.an ? "Perte attendue par an selon le budget de protection. Chaque marche est la meilleure combinaison possible pour cette somme." : "Perte restante selon le budget de protection par an. Chaque marche est la meilleure combinaison possible pour cette somme.", CALCUL_M, { F, budget: X.budget, point, genou }));
  if (!L.length) return B;
  B.push(tab("plan-mesures", `Le plan : ${meur(X.cout)} par an`, ["Achat", "Mesure", ["Stock aujourd’hui"], ["Stock avec le plan"], ["Coût par an"], ["À avancer une fois"]], [...L].sort((a, b) => b.stock + b.pays - a.stock - a.pays).map(m => [{ fort: court(m.i.k) }, [...(m.jours ? [`${jours(m.jours)} de stock en plus`] : []), ...(m.rep ? [`part en hausse : ${m.rep.gagnent.map(([i, v]) => `${nomPays(i)} (+${fmt(v, 0)} points)`).join(", ")}`] : [])].join(" ; "), enJours(m.i.stock), m.jours ? enJours(m.i.stock + m.jours) : "inchangé", rond(m.stock + m.pays), m.immobilise ? rond(m.immobilise) : "0"]), "Coût d’un stock : dépense × jours ÷ 365 × coût de détention. Coût d’autres pays : dépense × part déplacée × surcoût d’achat."));
  B.push(p(`Le coût du plan et la part évitée se recalculent ligne par ligne${vt("plan-calcul")}.`, "Le seuil utile part de ce que toutes les mesures réunies pourraient éviter : c’est le premier budget qui en obtient 95 %."));
  B.push(pas(tab, "plan-calcul", "Le calcul du plan, étape par étape", etapesPlan({ mesures: L, taux: X.reg, avant: X.avant, reste: X.reste, F, genou })));
  const C = X.parCrise.filter(x => x.avant > 1e-9 || x.apres > 1e-9).sort((a, b) => b.avant - a.avant || b.apres - a.apres);
  const durs = C.filter(x => x.apres > .05 * X.avant || x.apres > .5 * x.avant && x.apres > 1e-9);
  B.push(p(durs.length ? `Une perte notable subsisterait dans ${durs.length > 1 ? compte(durs.length, "crises") : "une crise"} : ${listeMax(durs.map(x => cite(nomDe(x.c))), 4, true)}${vt("plan-crises")}.` : `Plus aucune crise prise en compte ne laisserait de perte importante${vt("plan-crises")}.`, X.plan.crises ? `${maj(compte(X.plan.crises, "crises"))} ${X.plan.crises > 1 ? "feraient" : "ferait"} encore manquer un achat, contre ${lettres(M.manquent.length, true)} aujourd’hui. Un manque n’arrête pas toujours une activité.` : `Plus aucune des ${M.nScenarios} crises testées ne ferait manquer un achat.`,
    X.attendu ? `Avec les fréquences que vous avez données, le plan éviterait en moyenne ${meur(X.attendu[0] - X.attendu[1])} par an, pour un coût de ${meur(X.cout)}.` : `Le coût se paie chaque année, alors que la perte n’arrive que si une crise arrive. Le plan est remboursé si toutes ces crises arrivent au moins une fois en ${lesAns(X.annees)}. La fréquence que vous jugez réaliste, à saisir dans la page Impact financier, affine cette comparaison.`));
  B.push(tab("plan-crises", "La perte de chaque crise, avant et après le plan", ["Crise", ["Aujourd’hui"], ["Avec le plan"], ["Évité"]], C.slice(0, 15).map(x => [{ fort: nomDe(x.c) }, rond(x.avant), x.apres > 1e-9 ? rond(x.apres) : "0", x.avant - x.apres > 1e-9 ? rond(x.avant - x.apres) : x.apres - x.avant > 1e-9 ? `${rond(x.apres - x.avant)} de plus` : "0"]), "Chaque montant vient d’une nouvelle simulation jour par jour du dossier protégé."));
  if (X.cher) B.push(p("Ce plan coûte cher par rapport à ce qu’il protège.", `Avant de l’engager en entier, regarder un budget plus petit : ${meur(F.points[1].cout)} par an, première marche de la figure, évite déjà ${meur(F.base - F.points[1].perte)}. La page Impact financier refait le calcul pour le budget de votre choix.`));
  const reps = L.filter(m => m.rep);
  if (reps.length) B.push(p("Le plan suppose ces nouveaux fournisseurs déjà en place.", `Tant qu’ils ne sont pas qualifiés, le stock actuel reste la seule protection pour ${listeMax(reps.map(m => leAchat(m.i.k)), 4)}. Un stock de transition est donc à étudier en plus ; il n’est pas compté dans ce coût.`));
  const am = X.amontPlan[0];
  if (am) B.push(p(`Ce plan a une fragilité en amont : ${leAchat(am.k)}.`, `Les achats directs ${dePays(am.iso)} passeraient de ${pc(am.avant)} à ${zero(am.apres)} des volumes. Mais ${pc(am.reel)} en dépendraient encore, car les nouveaux fournisseurs s’y approvisionnent en partie, d’après les échanges déclarés. La perte évitée est donc un maximum, valable seulement si l’origine de la matière est confirmée.`, vt("retours") && `Le tableau des nouvelles sources, en conclusion, dit lesquelles interroger${vt("retours")}.`,
    X.amontPlan.length > 1 ? `La même réserve vaut pour ${listeMax(X.amontPlan.slice(1).map(x => leAchat(x.k)), 4)}.` : ""));
  if (M.apres) B.push(p("Ce plan est la première étape, pas la configuration finale.", `Il cherche le meilleur usage d’un budget contre des pertes de marge. La conclusion décrit la cible complète, qui vise aussi le score d’exposition, et relie les deux chiffre par chiffre${vt("cible")}.`));
  return B;
}
function hypotheses(M, { tab, vt }) {
  const X = M.euros, r = X.reg, B = [], origine = k => r[k] === DEFAUT[k] ? ["portage", "surcout"].includes(k) ? "Point de départ de L’Atlas, à remplacer" : "Réglage de départ, modifiable" : "Votre réglage";
  B.push(h("Hypothèses et limites du chiffrage", "fi-hypotheses"));
  B.push(p(`Le résultat dépend de quelques réglages, tous visibles et modifiables${vt("hypotheses")}.`, r.portage === DEFAUT.portage && r.surcout === DEFAUT.surcout ? "Le coût de détention et le surcoût d’achat sont des points de départ, pas des faits. Les remplacer par vos chiffres est la première vérification à faire avant de présenter ce plan." : "Vous avez déjà remplacé au moins un des deux taux par votre propre chiffre, ce qui rend l’arbitrage plus solide."));
  B.push(tab("hypotheses", "Les réglages utilisés dans ce chapitre", ["Hypothèse", ["Valeur"], "Origine"], [
    [{ fort: "Coût de détention d’un stock, par an" }, `${fmt(r.portage, r.portage % 1 ? 1 : 0)} %`, origine("portage")], [{ fort: "Surcoût chez un nouveau fournisseur" }, `${fmt(r.surcout, r.surcout % 1 ? 1 : 0)} %`, origine("surcout")], [{ fort: "Durée de l’arrêt d’un pays" }, jours(r.duree), origine("duree")],
    [{ fort: "Durée des crises prêtes" }, r.commune ? jours(r.duree) : "propre à chacune", origine("commune")], [{ fort: "Hausse de prix pendant une crise" }, r.hausse ? `+${fmt(r.hausse, 0)} %` : "aucune", origine("hausse")], [{ fort: "Événements pris en compte dans le plan" }, `${X.liste.length} sur ${X.toutes}`, r.sans.length || r.avec.length ? "Votre choix" : "Toutes les crises prêtes, sans les arrêts isolés"]], "À modifier dans la page Impact financier ; le rapport reprend les mêmes valeurs."));
  const L = ["La perte ne compte ni le rattrapage des ventes après la crise, ni les pénalités, ni les clients perdus : elle peut être plus faible ou plus forte en réalité.", "Les mesures sont supposées en place avant la crise. Les frais uniques, comme l’homologation d’un fournisseur, ne sont pas comptés."];
  if (X.mesures.some(m => m.rep)) L.push("L’arrêt des nouveaux pays fournisseurs n’est pas testé : le changement réduit un risque et en crée un autre, plus petit.");
  if (M.arret) L.push("Le coût d’un jour d’arrêt saisi dans la page Scénarios, utilisé au chapitre des crises, est une autre façon de compter. Les deux montants ne s’additionnent pas et peuvent différer.");
  if (!X.F.exact) L.push("Avec autant d’achats, toutes les combinaisons n’ont pas pu être comparées : le plan est la meilleure trouvée.");
  B.push({ t: "liste", l: L }); return B;
}

/* ================= Liens avec le reste du rapport ================= */
const mesuresCourtes = X => listeMax(X.mesures.map(direMesure), 4);
/* « En bref » : une phrase et des chiffres de plus */
export function enBref(M) {
  const { A, caches } = M.amont, X = M.euros, a = X?.l[0], c = [["Pays cachés en amont", M.amont.muet ? "sans objet" : fmt(caches.length, 0)], ["Score avec toute la chaîne", `${A.amont.score} sur 100`]];
  if (X) c.push(["Marge perdue dans la crise la plus chère", a.total > 0 ? meur(a.total) : "nulle"], ["Plan conseillé, par an", X.mesures.length ? meur(X.cout) : X.avant > 1e-9 ? "à chiffrer" : "inutile"]);
  return { chiffres: c, phrase: X && a.total > 0 ? X.mesures.length ? `La crise la plus chère coûterait ${meur(a.total)} de marge ; un plan de ${meur(X.cout)} par an éviterait ${pct(partDe(X.avant - X.reste, X.avant))} des pertes calculées.` : `La crise la plus chère coûterait ${meur(a.total)} de marge.` : "" };
}
export function syntheseProbleme(M, { vt }) {
  const { A, caches, un, div } = M.amont, X = M.euros, B = [], f = div.filter(x => x.fausse), a = X?.l[0], vos = deTout(A);
  if (un) B.push(p(caches.length > 1 ? `Derrière vos fournisseurs, ${compte(caches.length, "pays")} pèsent plus que vos contrats ne le montrent.` : "Derrière vos fournisseurs, un pays pèse plus que vos contrats ne le montrent.", absent(un) ? `Le plus sensible, ${lePays(un.iso)}, n’est pas votre fournisseur, mais ${pc(un.reel)} ${vos} en dépendent.` : `Le plus sensible, ${lePays(un.iso)}, reçoit ${pc(un.direct)} ${vos} et pèse en réalité ${pc(un.reel)}.`, f.length ? `Un achat au moins, ${leAchat(f[0].x.k)}, est diversifié en apparence seulement.` : "", A.surete[0] >= 5 ? `L’origine reste inconnue pour ${pc(A.surete[0])}.` : ""));
  if (a?.total > 0) B.push(p(`En euros, la crise la plus chère coûterait ${meur(a.total)} de marge.`, `Il s’agit de ${cite(nomDe(a))} : ${a.debut >= 1 ? `vos stocks tiennent ${jours(a.debut)}, puis` : "dès le premier jour,"} les pertes s’accumulent jusqu’à ${pct(partDe(a.total, X.marge))} de la marge annuelle de vos activités.`));
  return B;
}
export function synthesePlan(M, { vt }) {
  const X = M.euros; if (!X?.mesures.length) return [];
  const Z = X.cible, reps = X.mesures.filter(m => m.rep);
  return [p(X.cher ? `Étudier un plan de ${meur(X.cout)} par an, ou une partie de ce plan : il évite ${pct(partDe(X.avant - X.reste, X.avant))} des pertes calculées, mais coûte cher par rapport à elles.` : `Commencer par un plan de ${meur(X.cout)} par an, qui évite ${pct(partDe(X.avant - X.reste, X.avant))} des pertes calculées.`, X.mesures.length > 1 ? `Il réunit ${compte(X.mesures.length, "mesures")} : ${mesuresCourtes(X)}.` : `Il tient en une mesure : ${mesuresCourtes(X)}.`, reps.length ? "Il suppose les nouveaux fournisseurs en place avant la crise ; le stock de transition vient en plus." : "", X.amontPlan.length ? `Réserve importante : pour ${leAchat(X.amontPlan[0].k)}, ${pc(X.amontPlan[0].reel)} des volumes dépendraient encore ${dePays(X.amontPlan[0].iso)} en amont. L’origine doit être confirmée avant de signer.` : "",
    Z ? `La cible complète, présentée en conclusion, va plus loin et ramènerait le score de ${M.b.score} à ${Z.score}${vt("cible")}.` : "")];
}

/* conclusion : les nouveaux fournisseurs, vus de l'amont */
export function retours(M, { tab, vt }) {
  const { A, apres, neufs } = M.amont, R = neufs.filter(x => x.retour).sort((a, b) => b.v - a.v), I = neufs.filter(x => !x.retour && x.obscur), B = []; if (!apres || !neufs.length) return B;
  const r = R[0];
  B.push(p(R.length ? R.length > 1 ? `Attention : ${lettres(R.length)} des nouvelles sources proposées ramèneraient en partie au pays que vous cherchez à réduire${vt("retours")}.` : `Attention : une des nouvelles sources proposées ramènerait en partie au pays que vous cherchez à réduire${vt("retours")}.` : `Aucune des nouvelles sources proposées ne dépend nettement, en amont, du pays que vous cherchez à réduire${I.length ? vt("retours") : ""}.`,
    r ? `Pour ${leAchat(r.x.k)}, ${lePays(r.iso)} tirerait environ ${pc(100 * r.v)} de sa matière ${dePays(r.de)}, d’après les échanges déclarés. Changer de vendeur sans changer d’origine ne protège de rien : l’origine est à faire confirmer avant de signer.` : "",
    I.length ? I.length > 1 ? `Pour ${lettres(I.length)} autres, l’origine est surtout inconnue : la question est à poser dès le premier contact.` : `Pour une autre, l’origine est surtout inconnue : la question est à poser dès le premier contact.` : "",
    apres.amont.score === A.amont.score ? `Avec toute la chaîne, le score resterait à ${A.amont.score}.` : `Avec toute la chaîne, le score passerait de ${A.amont.score} à ${apres.amont.score}.`));
  const l = [...R, ...I].slice(0, 14);
  if (l.length) B.push(tab("retours", "Les nouvelles sources dont l’origine est à vérifier", ["Achat", "Nouvelle source", "Dépend en amont de", ["Part estimée"], ["Origine inconnue"], "Confiance"], l.map(x => [{ fort: x.x.r.nom }, nomPays(x.iso), x.retour ? nomPays(x.de) : "inconnu", x.retour ? pc(100 * x.v) : "—", zero(100 * x.inconnu), x.retour ? CONFIANCE[x.conf] : CONFIANCE[0]]), "Part estimée : part de ce que ce pays vend qui viendrait du pays à réduire. Moyenne nationale, à confirmer par chaque fournisseur."));
  return B;
}
/* conclusion : le plan chiffré et la nouvelle configuration, reliés chiffre par chiffre */
export function articuler(M, { tab, vt }) {
  const X = M.euros, Z = M.apres, B = [];
  if (!X?.mesures.length) {
    if (!Z) return B;
    return [h("Un budget, puis une cible", "n-etapes"), p("La configuration qui suit est une cible, sans budget associé.", !X ? "Sans la marge de vos activités, son coût ne peut pas être comparé aux pertes qu’elle éviterait. Le chapitre sur l’impact financier dit quelles données réunir pour choisir par où commencer." : X.avant <= 1e-9 ? "Les crises prises en compte ne coûtent aucune marge : elle vise donc le score d’exposition, et rien n’oblige à la mettre en place vite." : "Aucun plan n’a pu être chiffré : elle donne la direction, et le budget reste à établir.")];
  }
  const T = X.cible, x = X.plan;
  B.push(h(Z ? "Du plan chiffré à la cible complète" : "Le plan chiffré suffit", "n-etapes"));
  if (!Z) return [...B, p(`Le plan à ${meur(X.cout)} par an est la recommandation complète.`, `Il évite ${pct(partDe(X.avant - X.reste, X.avant))} des pertes calculées : ${mesuresCourtes(X)}. Aucune autre répartition ne réduit nettement le score, et les stocks actuels suffisent dans les autres crises : il n’y a pas de cible plus large à viser.`)];
  const dc = T.cout - X.cout, dr = X.reste - T.reste, incomplet = T.inconnus.length;
  B.push(p("Ce rapport ne propose qu’une direction, en deux étapes.", `La première est le plan chiffré : ${meur(X.cout)} par an, le meilleur usage de ce budget contre les pertes de marge. La seconde est la cible complète, décrite juste après : elle étend les changements de fournisseurs et les stocks à tous les achats où ils réduisent nettement l’exposition${vt("cible")}.`));
  B.push(p(dc > 5e-4 ? `Passer du plan à la cible coûterait environ ${meur(dc)} de plus par an.` : "Passer du plan à la cible ne coûterait pas plus cher par an.",
    dr > .05 * X.avant ? `Les pertes calculées baisseraient encore de ${meur(dr)} : la seconde étape protège donc aussi la marge.` : dr > 5e-4 ? `Les pertes calculées ne baisseraient que de ${meur(dr)} de plus : la seconde étape ne se justifie pas par la marge, mais par le score, qui passerait de ${x.score} avec le plan à ${T.score}.` : dr < -5e-4 ? `Les pertes calculées seraient en revanche plus fortes de ${meur(-dr)}, car certaines protections du plan n’y figurent pas : elles sont à garder.` : `Les pertes calculées ne baisseraient pas davantage : la seconde étape ne se justifie que par le score, qui passerait de ${x.score} avec le plan à ${T.score}.`,
    X.cher ? "Le plan étant déjà coûteux, commencer par ses premières mesures, puis décider la suite quand les volumes et les prix des nouveaux fournisseurs seront connus." : "Il est donc raisonnable d’engager la première sans attendre la seconde, et de décider la seconde quand les volumes et les prix des nouveaux fournisseurs seront connus.", incomplet ? `Le coût de la cible est un minimum : la dépense manque pour ${listeMax(T.inconnus.map(leAchat), 4)}.` : ""));
  B.push(tab("cible", "Aujourd’hui, avec le plan, avec la cible", ["Mesure", ["Aujourd’hui"], ["Plan chiffré"], ["Cible complète"]], [[{ fort: "Coût par an" }, "0", meur(X.cout), meur(T.cout)], [{ fort: "Stock à avancer une fois" }, "0", X.immobilise ? meur(X.immobilise) : "0", T.immobilise ? meur(T.immobilise) : "0"], [{ fort: "Pertes si chaque crise prise en compte arrivait une fois" }, meur(X.avant), X.reste > 1e-9 ? meur(X.reste) : "0", T.reste > 1e-9 ? meur(T.reste) : "0"],
    [{ fort: `Crises qui font manquer un achat, sur ${M.nScenarios}` }, fmt(M.manquent.length, 0), fmt(x.crises, 0), fmt(T.crises, 0)], [{ fort: "Score d’exposition" }, fmt(M.b.score, 0), fmt(x.score, 0), fmt(T.score, 0)], [{ fort: "Score avec toute la chaîne" }, fmt(M.amont.A.amont.score, 0), fmt(x.amont, 0), fmt(T.amont, 0)]], "Mêmes taux et mêmes simulations pour les trois colonnes. Le coût suppose le coût de détention et le surcoût d’achat du chapitre sur l’impact financier."));
  const lignes = M.portraits.map(a => ({ a, m: X.mesures.find(y => y.i.id === a.id), c: M.changes.some(y => y.id === a.id), s: Z.stocks.get(a.id) })).filter(y => y.m || y.c || y.s);
  const relais = lignes.filter(y => y.m?.jours && !y.m.rep && y.c && !y.s);
  if (relais.length) B.push(p("Le stock du plan sert de relais.", `Pour ${listeMax(relais.map(y => leAchat(y.a.k)), 4)}, le plan ajoute du stock parce que c’est la protection la moins chère et la plus rapide. La cible le remplace par de nouveaux fournisseurs : une fois ceux-ci éprouvés, le stock ajouté pourra être réduit${vt("etapes-crise")}.`));
  B.push(tab("etapes", "Achat par achat : ce qui se fait d’abord, ce qui vient ensuite", ["Achat", "Première étape : le plan", "Seconde étape : la cible", "Lien entre les deux"], lignes.map(({ a, m, c, s }) => [{ fort: a.r.nom }, !m ? "rien" : m.jours && m.rep ? `${jours(m.jours)} de stock en plus, autres pays` : m.jours ? `${jours(m.jours)} de stock en plus` : "autres pays fournisseurs", [...(c ? ["autres pays fournisseurs"] : []), ...(s ? [`stock porté à ${enJours(s.vise)}`] : [])].join(", ") || "inchangé",
    !m ? "À lancer une fois le plan en place" : m.rep && c ? m.jours && !s ? "Même répartition ; le stock couvre la transition" : "Même mesure, à lancer en premier" : m.rep ? "Mesure du plan seulement : elle réduit les pertes, peu le score" : c ? "Le stock protège tout de suite, les nouveaux fournisseurs prennent le relais" : s ? "Même direction, en deux temps" : "Mesure du plan seulement : elle réduit les pertes, pas le score"]), "Les répartitions entre pays sont les mêmes dans le plan et dans la cible."));
  return B;
}
