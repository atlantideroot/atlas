/* « Mon exposition » : le score du dossier et ce qui l'explique. La saisie est dans « Mes achats » (dossier.html). */
import { useMemo, useState } from "react";
import { couleurRisque, fmt, nomPays } from "../lib/donnees.js";
import { POIDS, bilan, nomPassage, useDossier } from "../lib/exposition.js";
import { FACTEURS, composantes, enJours, ficheUrl, me, mots, pc, pointsFaibles, premierFacteur, urlAlternatives, urlPassage, urlPays } from "../lib/constats.js";
import { evolution } from "../lib/evolution.js";
import { MOTS } from "../lib/points.js";
import { Section, Titre, useAncre } from "../composants/base.jsx";
import { Aller, Tete } from "../composants/Habillage.jsx";
import { BarreDossier, DossierVide, Niveau } from "../composants/Outils.jsx";
import { Echelle, Facteurs } from "../composants/Score.jsx";
import { Chaine } from "../composants/Chaine.jsx";
import { AvecGuide, Role } from "../composants/Guide.jsx";

const ETAPES = [
  { id: "score", titre: "Lire le score", texte: "Le score résume le risque de vos approvisionnements, de 0 (faible) à 100 (critique). Il additionne quatre questions simples.",
    calcul: ["Avez-vous peu de pays fournisseurs ? 30 points au plus.", "Ces pays sont-ils en conflit, sous tension, ou limitent-ils leurs exportations ? 30 points au plus.", "Le marché mondial est-il tenu par quelques pays ? 25 points au plus.", "Vos routes passent-elles par un détroit risqué ? 15 points au plus."],
    limite: "Le score compare des risques entre eux. Il ne donne pas la probabilité d’une rupture." },
  { id: "chaine", titre: "Suivre la chaîne", texte: "Le schéma relie chaque pays fournisseur à vos achats, en passant par le détroit ou le canal le plus risqué de la route. Plus le ruban est large, plus vous dépensez.",
    calcul: ["La route est la plus courte entre de grands bassins maritimes.", "Deux pays reliés par la terre sont supposés livrer sans passer par un détroit."], limite: "Ce sont des routes probables, pas le trajet réel de vos livraisons." },
  { id: "classement", titre: "Comparer vos achats", texte: "Chaque achat a son propre score, calculé avec les mêmes quatre questions. Ouvrez une ligne pour voir ses fournisseurs un par un.",
    calcul: ["Votre score global est la moyenne de ces scores.", "Un achat pèse plus lourd s’il coûte cher et si vous l’avez jugé important."] },
  { id: "faiblesses", titre: "Repérer les points faibles", texte: "L’Atlas relit votre dossier avec une liste de règles fixes et signale chaque cas qui mérite une action.",
    calcul: ["Un seul pays fournit une trop grande part.", "Le pays limite ses exportations.", "Le stock est plus court que le trajet ou que le détour.", "Aucune autre route n’existe si un passage ferme."] },
  { id: "dependances", titre: "Voir de qui vous dépendez", texte: "Les mêmes dépenses, regroupées par pays puis par passage maritime.", limite: "Une livraison peut franchir plusieurs passages : les montants par détroit ne s’additionnent pas." },
  { id: "evolution", titre: "Regarder la tendance", texte: "Une dépendance qui grandit d’année en année mérite plus d’attention qu’une dépendance stable.",
    calcul: ["Les chiffres sont les importations déclarées de votre pays de livraison, toutes entreprises réunies.", "La tendance compare la concentration des fournisseurs entre la première et la dernière année connues.", "L’indice de concentration va de 0 (très nombreux fournisseurs) à 10 000 (un seul). Il tient compte de tous les fournisseurs, pas seulement du premier."], limite: "C’est la tendance du marché de votre pays, pas l’historique de vos commandes. Elle ne change pas votre score." }
];

/* ---------- Résultat ---------- */
function Resultat({ d, b }) {
  const c = useMemo(() => composantes(b), [b]), p = premierFacteur(c, POIDS), x = b.lignes[0];
  return <section className="card bilan" id="score" aria-labelledby="t-score">
    <div className="bi-s"><h2 id="t-score">Votre score d’exposition</h2><p className="aide-s">Une note pour l’ensemble de vos achats : plus elle est haute, plus vous dépendez de peu de pays, de pays tendus ou de passages fragiles. Les barres montrent d’où vient la note, donc sur quoi agir.</p>
      <p className="bi-n"><b>{b.score}</b><span>sur 100</span><Niveau n={b.niveau} /></p>
      <Echelle score={b.score} />
      <p className="bi-t">{`${me(b.depense)} d’achats par an, livrés dans ce pays : ${nomPays(d.pays)}. L’achat le plus exposé est noté ${x.score} : ${x.r.nom}.`}</p>
      <p className="faint bi-e">Score comparatif et estimé : il classe vos achats entre eux, il ne prédit pas une rupture.</p></div>
    <Facteurs c={c} premier={p} />
  </section>;
}
const ROUTES = { mer: "Par la mer", terre: "Par la terre", interieur: "Même pays" };
function Ligne({ x, rang, ouvert, basculer }) {
  const id = "li-" + x.k;
  return <li className={"rang" + (ouvert ? " ouvert" : "")}>
    <button type="button" className="ra-b" aria-expanded={ouvert} aria-controls={id} onClick={basculer}><span className="ra-r">{rang}</span><span className="ra-n"><b>{x.r.nom}</b><small>{`Surtout : ${FACTEURS[x.principal].court}`}</small></span>
      <span className="ra-p"><span className="track" style={{ "--c": couleurRisque(x.niveau) }}><i style={{ width: `${x.score}%` }} /></span></span><Niveau n={x.niveau} score={x.score} /><span className="ra-d">{me(x.depense)}</span><span className="ra-j">{enJours(x.stock)}</span>
      <svg width="12" height="12" viewBox="0 0 10 10" aria-hidden="true"><path d="m2 3.5 3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
    {ouvert && <div className="ra-c" id={id}>
      <ul className="ra-f">{Object.entries(FACTEURS).map(([k, f]) => <li key={k}><span>{f.nom}</span><b>{`${fmt(x.composantes[k], 0)} sur 100`}</b></li>)}</ul>
      <div className="table-wrap" tabIndex={0} role="region" aria-label={`Fournisseurs : ${x.r.nom}`}><table className="data"><thead><tr><th scope="col">Pays fournisseur</th><th scope="col" className="num">Part</th><th scope="col" className="num">Dépense</th><th scope="col">Risque du pays</th><th scope="col">Exportation</th><th scope="col">Route estimée</th><th scope="col">Détroits et canaux</th><th scope="col" className="num">Jours de mer</th></tr></thead>
        <tbody>{x.lignes.map(g => <tr key={g.iso}><th scope="row">{urlPays(g.iso) ? <a href={urlPays(g.iso)}>{nomPays(g.iso)}</a> : nomPays(g.iso)}</th><td className="num">{pc(g.part)}</td><td className="num">{me(x.depense * g.part / 100)}</td><td><Niveau n={g.pays.n} /></td><td className="lib">{g.pays.restriction || "Pas de restriction connue"}</td>
          <td>{g.route ? ROUTES[g.route.mode] : "Inconnue"}</td><td className="lib">{g.passages.length ? g.passages.map((q, i) => <span key={q.nom}>{i ? ", " : ""}<a href={urlPassage(q.nom)}>{nomPassage(q.nom)}</a> {`(${MOTS[q.risque]})`}</span>) : "Aucun"}</td><td className="num">{g.route?.mode === "mer" ? fmt(g.route.jours, 0) : "0"}</td></tr>)}</tbody></table></div>
      <p className="ra-l">{ficheUrl(x.k) && <Aller href={ficheUrl(x.k)}>Voir la fiche</Aller>}<Aller href={urlAlternatives(x.k)}>Comparer d’autres fournisseurs</Aller><Aller href="scenarios.html">Tester un scénario</Aller></p>
    </div>}
  </li>;
}
function Classement({ b }) {
  const [o, ouvrir] = useState(null);
  return <section className="bande"><Section id="classement" note="du plus exposé au moins exposé">Vos achats, par risque</Section><p className="aide-s">Le même score, achat par achat. Commencez par le haut de la liste : ce sont les achats à traiter en premier. Ouvrez une ligne pour voir ses pays et ses routes.</p>
    <div className="card rangs"><p className="ra-h" aria-hidden="true"><span>Achat</span><span>Score</span><span>Dépense</span><span>Stock</span></p><ol>{b.lignes.map((x, i) => <Ligne key={x.id} x={x} rang={i + 1} ouvert={o === x.id} basculer={() => ouvrir(o === x.id ? null : x.id)} />)}</ol></div></section>;
}
const LIENS = { alternatives: c => [urlAlternatives(c.k || ""), "Comparer d’autres fournisseurs"], scenarios: () => ["scenarios.html", "Tester un scénario"], saisie: () => ["dossier.html", "Revoir le stock saisi"] };
function Faiblesses({ b, pays }) {
  const l = useMemo(() => pointsFaibles(b, pays), [b, pays]), [tout, voir] = useState(false), vus = tout ? l : l.slice(0, 6);
  return <section className="bande"><Section id="faiblesses" note={l.length > 1 ? `${l.length} points relevés` : null}>Vos points faibles</Section><p className="aide-s">Les problèmes concrets que nous repérons dans votre dossier. Chacun renvoie vers l’outil qui aide à le corriger.</p>
    {!l.length ? <p className="empty">Aucun point faible relevé par nos règles : pas de fournisseur dominant, pas de restriction connue, des stocks plus longs que les détours.</p> : <>
      <ul className="card faibles">{vus.map(c => { const [u, t] = LIENS[c.k || c.lien !== "alternatives" ? c.lien : "scenarios"](c); return <li key={c.cle}><span className="niveau" style={{ "--rc": couleurRisque(Math.floor(c.n)) }}>{mots(c.n)}</span><p><b>{c.sujet}.</b> {c.texte}</p><Aller href={u}>{t}</Aller></li>; })}</ul>
      {l.length > 6 && <button type="button" className="btn ghost suite" aria-expanded={tout} onClick={() => voir(!tout)}>{tout ? "Réduire la liste" : `Voir les ${l.length} points`}</button>}</>}</section>;
}
function Dependance({ titre, note, l, total, vide }) {
  const [tout, voir] = useState(false), m = l[0]?.v || 1;
  return <div className="card dep"><h3>{titre}</h3><p>{note}</p>{!l.length ? <p className="faint">{vide}</p> : <ul>{(tout ? l : l.slice(0, 7)).map(x => <li key={x.k}><span className="de-n">{x.u ? <a href={x.u}>{x.nom}</a> : x.nom}<small>{`risque ${MOTS[x.n]}`}</small></span><span className="track" style={{ "--c": couleurRisque(x.n) }}><i style={{ width: `${(100 * x.v / m).toFixed(1)}%` }} /></span><span className="de-v"><b>{me(x.v)}</b><small>{pc(100 * x.v / (total || 1))}</small></span></li>)}</ul>}
    {l.length > 7 && <button type="button" className="btn mini" aria-expanded={tout} onClick={() => voir(!tout)}>{tout ? "Réduire la liste" : `Voir les ${l.length} lignes`}</button>}</div>;
}
const SENS = { 1: ["De plus en plus concentré", 5], 0: ["Stable", 3], "-1": ["De plus en plus varié", 1] };
function Evolution({ b, pays }) {
  const l = useMemo(() => b.lignes.map(x => ({ x, e: evolution(x.k, pays) })), [b, pays]), vus = l.filter(o => o.e).sort((m, n) => n.e.delta - m.e.delta), sans = l.filter(o => !o.e).map(o => o.x.r.nom);
  return <section className="bande"><Section id="evolution">La dépendance de votre pays grandit-elle ?</Section><p className="aide-s">{`Vos achats suivent souvent le marché du pays où vous êtes livré : ${nomPays(pays)}. Si ce pays dépend de plus en plus d’un seul fournisseur, vos solutions de rechange se réduisent aussi. Ce sont les importations du pays entier, pas les vôtres.`}</p>
    {!vus.length ? <p className="empty">Aucune série d’importations assez complète pour vos achats dans ce pays.</p> : <div className="card evo"><ul>{vus.map(({ x, e }) => <li key={x.id}>
      <p className="ev-n"><b>{x.r.nom}</b><small>{`Premier fournisseur en ${e.a} : ${nomPays(e.iso)}`}</small></p>
      <ol className="ev-b" aria-label="Part de ce fournisseur, par année">{e.serie.map(s => <li key={s.an}><span className="ev-v">{pc(s.part)}</span><span className="ev-c" aria-hidden="true"><i style={{ height: `${Math.max(2, s.part)}%` }} /></span><span className="ev-a">{s.an}</span></li>)}</ol>
      <p className="ev-s"><span className="niveau" style={{ "--rc": couleurRisque(SENS[e.sens][1]) }}>{SENS[e.sens][0]}</span><small>{`Indice de concentration : ${fmt(e.indice[0], 0)} en ${e.de}, ${fmt(e.indice[1], 0)} en ${e.a}`}</small></p></li>)}</ul></div>}
    {vus.length > 0 && sans.length > 0 && <p className="faint ev-x">{`Pas de série assez complète pour : ${sans.join(", ")}.`}</p>}</section>;
}
export default function Exposition() {
  const d = useDossier(), b = useMemo(() => bilan(d), [d]);
  useAncre();
  return <>
    <BarreDossier page="exposition" />
    <AvecGuide page="exposition" etapes={ETAPES}>
      <Tete><Titre>Mon exposition</Titre><p className="lede">Ce que vos achats risquent, pourquoi, et par où ils passent.</p>
        {b.lignes.length > 0 && <div className="actions"><Aller href="dossier.html">Modifier mes achats</Aller></div>}</Tete><Role page="exposition" />
      {!b.lignes.length ? (d.intrants.length ? <p className="empty">Ajoutez au moins un pays fournisseur à vos achats pour obtenir un score. <a href="dossier.html">Compléter mes achats</a></p> : <DossierVide />) : <div id="resultat">
        <section className="bande"><Resultat d={d} b={b} /></section>
        <section className="bande"><div className="card ch-carte" id="chaine"><Chaine b={b} titre={<h2 className="titre">De vos fournisseurs à vos achats</h2>} aide="Le trajet de votre argent : du pays qui vend, par le détroit le plus risqué de la route, jusqu’à votre achat. Un ruban large vers un pays ou un passage risqué est une dépendance à réduire." /></div></section>
        <Classement b={b} /><Faiblesses b={b} pays={d.pays} />
        <section className="bande"><Section id="dependances">De qui et de quoi vous dépendez</Section><p className="aide-s">Ici, vos achats sont additionnés par pays, puis par passage. Vous voyez ce qu’un seul blocage toucherait d’un coup, même sur des achats sans rapport entre eux.</p><div className="deps">
          <Dependance titre="Par pays" note="Dépense annuelle confiée à chaque pays fournisseur." total={b.depense} l={b.pays.map(p => ({ k: p.iso, nom: nomPays(p.iso), n: p.n, v: p.depense, u: urlPays(p.iso) }))} />
          <Dependance titre="Par détroit ou canal" note="Dépense qui emprunte chaque passage. Une livraison peut en franchir plusieurs : ne pas additionner." total={b.depense} vide="Aucun détroit suivi sur vos routes estimées." l={b.passages.map(p => ({ k: p.nom, nom: nomPassage(p.nom), n: p.risque, v: p.depense, u: urlPassage(p.nom) }))} /></div></section>
        <Evolution b={b} pays={d.pays} /></div>}
    </AvecGuide>
  </>;
}
