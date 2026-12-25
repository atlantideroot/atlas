/* « Évaluation » : note de risque par fournisseur, et carte importance × risque. Calculs dans lib/fournisseurs.js. */
import { useMemo, useState } from "react";
import { couleurRisque } from "../lib/donnees.js";
import { CRITERES, GOUV, NOM_POIDS, POIDS, VITAL, changer, ecrire, evaluer, evaluerTout, gouvernance, niveauDe, nomPays, nomQuadrant, risquePays, useFournisseurs } from "../lib/fournisseurs.js";
import { MOTS } from "../lib/points.js";
import { fmt } from "../lib/donnees.js";
import { Fleche, Titre } from "../composants/base.jsx";
import { Tete } from "../composants/Habillage.jsx";
import { RoleDe } from "../composants/Guide.jsx";
import { NiveauF, PageF, VideF } from "../composants/Fourn.jsx";

const ETAPES = [
  { id: "questions", titre: "Répondre aux questions", texte: "Six questions par fournisseur, avec des réponses que l’on peut vérifier. La note du pays est calculée toute seule.",
    calcul: ["Chaque réponse vaut 0, 33, 67 ou 100 points de risque.", "Le pays vient des six indicateurs de gouvernance de la Banque mondiale, ramenés de 0 à 100.", "La note est la moyenne des critères renseignés, selon leur poids.", "Une réponse de la pire catégorie empêche la note de descendre sous 55 : une bonne moyenne ne doit pas cacher un défaut grave.", "Une sanction confirmée donne 100."],
    limite: "Une question sans réponse n’est ni bonne ni mauvaise : elle est laissée de côté, et la part renseignée est affichée." },
  { id: "carte", titre: "Voir les priorités", texte: "La carte croise le risque et l’importance du fournisseur pour vous.",
    calcul: ["Importance : 50 points pour le caractère indispensable, 30 si c’est votre seule source, 20 selon la dépense.", "À traiter d’abord : risque de 40 ou plus et importance de 50 ou plus."],
    limite: "Les limites entre les quatre zones sont un choix de L’Atlas. Un fournisseur juste à côté de la ligne mérite aussi un regard." },
  { id: "poids", titre: "Régler les poids", texte: "Ce qui compte pour vous dépend de votre métier. Changez les poids : les notes et la carte suivent aussitôt.",
    limite: "Gardez les mêmes poids d’une année à l’autre, sinon les notes ne se comparent plus." }
];
function Questions({ d, e }) {
  const f = e.f, g = gouvernance(f.pays);
  return <><div className="ev-res"><NiveauF e={e} /><span>{`${e.complet} % des critères renseignés`}</span>{e.grave.length > 0 && <span className="alerte">{`Défaut grave : ${CRITERES.filter(c => e.grave.includes(c.k)).map(c => c.nom.toLowerCase()).join(", ")}`}</span>}</div>
    <div className="ev-pays"><b>Pays : {nomPays(f.pays)}</b><span>{risquePays(f.pays) === null ? "Pas de données de gouvernance pour ce pays." : `Risque ${risquePays(f.pays)} sur 100, ${MOTS[niveauDe(risquePays(f.pays))]}`}</span>{g && <dl>{GOUV.filter(([k]) => typeof g[k] === "number").map(([k, n]) => <div key={k}><dt>{n}</dt><dd>{fmt(g[k], 1)}</dd></div>)}</dl>}{g && <small>Indicateurs de la Banque mondiale, de −2,5 (très faible) à 2,5 (très bon).</small>}</div>
    <div className="ev-q">{CRITERES.map(c => <label className="champ" key={c.k}><span><b>{c.nom}</b> {c.question}{!d.poids[c.k] && " (ignoré par vos poids)"}</span><select className="field" value={f.rep[c.k] ?? ""} onChange={x => { const v = x.target.value; changer(f.id, y => { const rep = { ...y.rep }; if (v === "") delete rep[c.k]; else rep[c.k] = +v; return { rep }; }); }}><option value="">Je ne sais pas encore</option>{c.r.map((t, i) => <option key={i} value={i}>{t}</option>)}</select></label>)}</div></>;
}
/* carte importance (horizontal) × risque (vertical) ; les noms sont dans le tableau dessous, les numéros font le lien */
function Carte({ l, choisi, choisir }) {
  const X = v => 46 + v * 5.4, Y = v => 356 - v * 3.4, pris = [], points = l.filter(e => e.risque !== null).map((e, i) => { let x = X(e.importance), y = Y(e.risque), n = 0; while (pris.some(p => Math.hypot(p[0] - x, p[1] - y) < 23) && n++ < 40) { x = X(e.importance) + 24 * Math.ceil(n / 4) * [1, 0, -1, 0][n % 4]; y = Y(e.risque) + 24 * Math.ceil(n / 4) * [0, 1, 0, -1][n % 4]; } x = Math.max(58, Math.min(574, x)); y = Math.max(28, Math.min(344, y)); pris.push([x, y]); return { e, i, x, y }; });
  return <div className="fo-defile"><svg className="ev-carte" viewBox="0 0 600 400" role="img" aria-label="Carte des fournisseurs selon leur importance et leur risque ; le détail est dans le tableau">
    <rect x={X(50)} y={Y(100)} width={X(100) - X(50)} height={Y(40) - Y(100)} className="chaud" /><rect x="46" y="16" width="540" height="340" className="cadre" />
    <path d={`M${X(50)},16V356M46,${Y(40)}H586`} className="axe" />
    <text x="56" y="34">{nomQuadrant("s")}</text><text x="576" y="34" textAnchor="end">{nomQuadrant("a")}</text><text x="56" y="346">{nomQuadrant("n")}</text><text x="576" y="346" textAnchor="end">{nomQuadrant("p")}</text>
    <text x="316" y="386" textAnchor="middle" className="t">Importance pour vous →</text><text transform="translate(24 186) rotate(-90)" textAnchor="middle" className="t">Risque →</text>
    {points.map(p => <g key={p.e.f.id} className={p.e.f.id === choisi ? "on" : ""} onClick={() => choisir(p.e.f.id)}><title>{p.e.f.nom}</title><circle cx={p.x} cy={p.y} r="11" style={{ fill: couleurRisque(p.e.niveau) }} /><text x={p.x} y={p.y + 4} textAnchor="middle" className={"n" + (p.e.niveau > 2 ? " cl" : "")}>{p.i + 1}</text></g>)}</svg></div>;
}
export default function Evaluation() {
  const d = useFournisseurs(), l = useMemo(() => evaluerTout(d), [d]), [k, choisir] = useState(null), f = d.l.find(x => x.id === k) || d.l[0], notes = l.filter(e => e.risque !== null);
  const aller = id => { choisir(id); document.getElementById("questions")?.scrollIntoView({ block: "start" }); };
  return <PageF page="evaluation" etapes={ETAPES}>
    <Tete><Titre>Évaluation des fournisseurs</Titre><p className="lede">Une note par entreprise, fondée sur des faits que vous pouvez vérifier. Vous voyez aussitôt lesquelles méritent votre temps en premier.</p></Tete>
    <RoleDe de="Votre liste, vos réponses et les indicateurs de pays de la Banque mondiale." donne="Une note de risque de 0 à 100 et une carte des priorités." sert="Savoir quel fournisseur auditer, aider ou remplacer d’abord." />
    {!f ? <VideF /> : <>
      <section className="bande"><h2 className="sec" id="questions">Répondre aux questions</h2><p className="aide-s">Choisissez un fournisseur, puis la réponse qui correspond à ce que vous pouvez prouver aujourd’hui. Si vous n’avez pas de preuve, dites-le : c’est aussi une information.</p>
        <label className="champ fo-nom"><span>Fournisseur</span><select className="field" value={f.id} onChange={e => choisir(e.target.value)}>{d.l.map(x => <option key={x.id} value={x.id}>{x.nom}</option>)}</select></label>
        <Questions key={f.id} d={d} e={evaluer(f, d)} />
        {d.l.length > 1 && <div className="actions"><button type="button" className="btn ghost" onClick={() => aller(d.l[(d.l.indexOf(f) + 1) % d.l.length].id)}>Fournisseur suivant</button></div>}</section>
      <section className="bande"><h2 className="sec" id="carte">Vos priorités</h2><p className="aide-s">En haut à droite, les fournisseurs à la fois risqués et importants : c’est là qu’il faut agir. Cliquez sur un point ou un nom pour revoir ses réponses.</p>
        <Carte l={notes} choisi={f.id} choisir={aller} />
        <div className="fo-defile"><table className="data"><thead><tr><th>N°</th><th>Fournisseur</th><th>Risque</th><th className="num">Importance</th><th>Priorité</th><th className="num">Renseigné</th></tr></thead><tbody>{l.map(e => <tr key={e.f.id}><td>{e.risque === null ? "" : notes.indexOf(e) + 1}</td><td><button type="button" className="linkish" onClick={() => aller(e.f.id)}>{e.f.nom}</button><small>{VITAL[e.f.vital]}{e.f.seul ? ", seule source" : ""}</small></td><td><NiveauF e={e} /></td><td className="num">{e.importance}</td><td>{nomQuadrant(e.quadrant)}</td><td className="num">{e.complet} %</td></tr>)}</tbody></table></div></section>
      <section className="bande"><h2 className="sec" id="poids">Régler les poids</h2><p className="aide-s">Donnez plus de poids à ce qui compte dans votre métier : la sécurité informatique pour un logiciel, les conditions de travail pour du textile. Un critère ignoré ne change plus la note.</p>
        <div className="ev-poids">{[["pays", "Pays"], ...CRITERES.map(c => [c.k, c.nom])].map(([c, n]) => <label key={c}><span>{n}</span><input type="range" min="0" max="3" value={d.poids[c]} aria-valuetext={NOM_POIDS[d.poids[c]]} onChange={e => { const v = +e.target.value; ecrire(x => ({ ...x, poids: { ...x.poids, [c]: v } })); }} /><b>{NOM_POIDS[d.poids[c]]}</b></label>)}</div>
        <div className="actions"><button type="button" className="btn ghost" onClick={() => ecrire(x => ({ ...x, poids: POIDS }))}>Revenir aux poids de départ</button><a className="btn" href="suivi.html">Décider des actions <Fleche /></a></div></section></>}
  </PageF>;
}
