/* « Suivi et actions » : presse, plan d'action et bilan imprimable de « Mes fournisseurs ». */
/* global ACTUS, CHANGEMENTS */
import { useMemo, useState } from "react";
import { aujourdhui, conseils, ecrire, etatCtrl, evaluerTout, nomPays, nomQuadrant, nouvelId, useFournisseurs } from "../lib/fournisseurs.js";
import { mots, normal } from "../lib/noms.js";
import { quand } from "../lib/cours.js";
import { csv, nomFichier, telecharger } from "../lib/echange.js";
import { me } from "../lib/constats.js";
import { Croix, Langue, Lien, Titre } from "../composants/base.jsx";
import { Tete } from "../composants/Habillage.jsx";
import { RoleDe } from "../composants/Guide.jsx";
import { ETATS, NiveauF, PageF, VideF } from "../composants/Fourn.jsx";

const ETAPES = [
  { id: "presse", titre: "Suivre la presse", texte: "Les articles récents du site sur vos fournisseurs et leurs pays.",
    calcul: ["Un article est rattaché à une entreprise si tous les mots importants de son nom sont dans le titre.", "Il est rattaché à un pays si ce pays est cité."],
    limite: "Le site suit la presse de l’énergie et des matériaux, pas toute la presse. Le lien « Chercher dans la presse » ouvre Google Actualités avec le nom du fournisseur : ce nom est alors transmis à Google." },
  { id: "actions", titre: "Décider des actions", texte: "L’Atlas propose des actions à partir de vos réponses. Vous gardez celles qui vous conviennent, avec un responsable et une date.",
    calcul: ["Ordre : sanctions, défauts graves, seule source, points faibles, puis réponses manquantes."], limite: "Aucune alerte n’est envoyée par courriel : revenez sur cette page pour suivre les dates." },
  { id: "bilan", titre: "Imprimer le bilan", texte: "Une page qui résume la situation, à joindre à un dossier d’audit ou à présenter en réunion.",
    limite: "Le bilan date du jour où vous l’imprimez. Les listes de sanctions, elles, changent souvent." }
];
const articles = d => {
  const A = typeof ACTUS !== "undefined" ? ACTUS : [], C = typeof CHANGEMENTS !== "undefined" ? CHANGEMENTS.evenements.filter(e => e.t === "article" && e.pays) : [], noms = [], pays = [], vus = new Set();
  const cles = d.l.map(f => [f, mots(f.nom).filter(m => m.length > 2)]).filter(x => x[1].length), P = new Set(d.l.map(f => f.pays));
  for (const a of A) { const t = " " + normal(a.titre) + " "; const f = cles.filter(([, m]) => (m.length > 1 || m[0].length > 4) && m.every(x => t.includes(" " + x + " "))).map(x => x[0].nom); if (f.length && !vus.has(a.url)) { vus.add(a.url); noms.push({ ...a, qui: f }); } }
  for (const e of [...C].sort((a, b) => b.d.localeCompare(a.d))) { const p = e.pays.filter(x => P.has(x)); if (p.length && !vus.has(e.url)) { vus.add(e.url); pays.push({ ...e, date: e.d, qui: p.map(nomPays) }); } }
  return { noms, pays };
};
const Articles = ({ l }) => <ul className="su-a">{l.map(a => <li key={a.url}><small>{quand(a.date)} · {a.source} · <b>{a.qui.join(", ")}</b></small><Lien href={a.url}>{a.titre}</Lien> <Langue l={a.langue} /></li>)}</ul>;
function Presse({ d }) {
  const { noms, pays } = useMemo(() => articles(d), [d.l]), [n, plus] = useState(8);
  return <><h3>Vos entreprises</h3>{noms.length ? <Articles l={noms.slice(0, 20)} /> : <p>Aucun titre récent du site ne cite vos fournisseurs.</p>}
    <p className="aide-s">Pour une recherche plus large, ouvrez la presse sur un fournisseur. Son nom sera transmis à Google, dans un nouvel onglet.</p>
    <ul className="su-g">{d.l.map(f => <li key={f.id}><Lien href={`https://news.google.com/search?q=${encodeURIComponent(`"${f.nom}"`)}`} aria-label={`Chercher ${f.nom} dans la presse`}>{f.nom}</Lien></li>)}</ul>
    <h3>Leurs pays</h3>{pays.length ? <><Articles l={pays.slice(0, n)} />{pays.length > n && <button type="button" className="btn ghost" onClick={() => plus(n + 12)}>Voir plus d’articles</button>}</> : <p>Aucun article récent sur ces pays.</p>}</>;
}
const modifier = (id, x) => ecrire(d => ({ ...d, actions: d.actions.map(a => a.id === id ? { ...a, ...x } : a) }));
const garder = c => ecrire(d => ({ ...d, actions: [...d.actions, { id: nouvelId(), f: c.f, cle: c.cle, t: c.t }] }));
function Actions({ d }) {
  const c = useMemo(() => conseils(d), [d]), [n, plus] = useState(6), [t, saisir] = useState(""), [f, viser] = useState(""), nom = id => d.l.find(x => x.id === id)?.nom || "Tous", jour = aujourdhui();
  const l = [...d.actions].sort((a, b) => a.fait - b.fait || (a.quand || "9").localeCompare(b.quand || "9"));
  return <><h3>Actions conseillées</h3>{c.length ? <><ul className="su-c">{c.slice(0, n).map(x => <li key={x.f + x.cle}><div><b>{x.t}</b><small>{x.nom} · {x.pourquoi}</small></div><button type="button" className="btn ghost" onClick={() => garder(x)} aria-label={`Ajouter au plan : ${x.t}, ${x.nom}`}>Ajouter au plan</button></li>)}</ul>{c.length > n && <button type="button" className="linkish" onClick={() => plus(n + 10)}>{`Voir les ${c.length - n} autres`}</button>}</> : <p>Rien de plus à conseiller pour l’instant.</p>}
    <h3>Votre plan</h3>{l.length ? <div className="fo-defile"><table className="data su-p"><thead><tr><th>Fait</th><th>Action</th><th>Responsable</th><th>Pour le</th><th><span className="sr">Retirer</span></th></tr></thead><tbody>{l.map(a => <tr key={a.id} className={a.fait ? "fait" : ""}><td><input type="checkbox" checked={a.fait} onChange={e => modifier(a.id, { fait: e.target.checked })} aria-label={`Fait : ${a.t}`} /></td><td><b>{a.t}</b><small>{nom(a.f)}{!a.fait && a.quand && a.quand < jour && <span className="alerte"> En retard</span>}</small></td>
        <td><input className="field" type="text" maxLength={80} value={a.qui} onChange={e => modifier(a.id, { qui: e.target.value })} aria-label="Responsable" /></td><td><input className="field" type="date" value={a.quand} onChange={e => modifier(a.id, { quand: e.target.value })} aria-label="Date limite" /></td><td><button type="button" className="fo-x" onClick={() => ecrire(x => ({ ...x, actions: x.actions.filter(y => y.id !== a.id) }))} aria-label={`Retirer : ${a.t}`}><Croix /></button></td></tr>)}</tbody></table></div> : <p>Aucune action pour l’instant. Ajoutez une action conseillée, ou écrivez la vôtre.</p>}
    <form className="su-f" onSubmit={e => { e.preventDefault(); if (t.trim()) { ecrire(x => ({ ...x, actions: [...x.actions, { id: nouvelId(), f, cle: "", t: t.trim() }] })); saisir(""); } }}><label className="champ"><span>Votre action</span><input className="field" type="text" maxLength={300} value={t} onChange={e => saisir(e.target.value)} /></label><label className="champ"><span>Fournisseur</span><select className="field" value={f} onChange={e => viser(e.target.value)}><option value="">Tous</option>{d.l.map(x => <option key={x.id} value={x.id}>{x.nom}</option>)}</select></label><button type="submit" className="btn ghost" disabled={!t.trim()}>Ajouter</button></form></>;
}
function Bilan({ d }) {
  const l = evaluerTout(d), c = d.l.map(etatCtrl), n = s => c.filter(x => x === s).length, avis = d.l.flatMap(f => Object.values(f.avis).map(a => ({ ...a, f: f.nom }))), actions = d.actions.filter(a => !a.fait);
  return <div className="bilan-f"><header><b>{d.nom || "Bilan des fournisseurs"}</b><span>{`Bilan des fournisseurs au ${quand(aujourdhui())}`}</span></header>
    <p>{`${d.l.length} fournisseurs suivis, pour ${me(d.l.reduce((s, f) => s + f.depense, 0))} par an. ${d.l.length - n("jamais")} contrôlés face aux listes de sanctions : à vérifier : ${n("attente")}, confirmés : ${n("confirme")}. Fournisseurs à traiter d’abord : ${l.filter(e => e.quadrant === "a").length}.`}</p>
    <div className="fo-defile"><table className="data"><thead><tr><th>Fournisseur</th><th>Pays</th><th>Sanctions</th><th>Risque</th><th>Priorité</th></tr></thead><tbody>{l.map(e => <tr key={e.f.id}><td>{e.f.nom}</td><td>{nomPays(e.f.pays)}</td><td>{ETATS[etatCtrl(e.f)]}{e.f.ctrl && etatCtrl(e.f) !== "jamais" && <small>{quand(e.f.ctrl.le)}</small>}</td><td><NiveauF e={e} /></td><td>{nomQuadrant(e.quadrant)}</td></tr>)}</tbody></table></div>
    {avis.length > 0 && <><h4>Décisions sur les noms ressemblants</h4><ul>{avis.map((a, i) => <li key={i}>{`${a.f} et ${a.n} : ${a.d === "oui" ? "confirmé" : "écarté"}`}{a.le && `, le ${quand(a.le)}`}{a.c && `. ${a.c}`}</li>)}</ul></>}
    {actions.length > 0 && <><h4>Actions en cours</h4><ul>{actions.map(a => <li key={a.id}>{a.t} ({d.l.find(f => f.id === a.f)?.nom || "tous"}){a.qui && `, ${a.qui}`}{a.quand && `, pour le ${quand(a.quand)}`}</li>)}</ul></>}
    <p className="src-note">Listes de sanctions : UE et États-Unis (OFAC). Pays : indicateurs de gouvernance de la Banque mondiale. Autres critères : réponses de l’entreprise. Aide à la décision, sans valeur de conseil juridique.</p></div>;
}
const exporter = d => { const l = evaluerTout(d); telecharger(`atlas-bilan-${nomFichier(d.nom)}.csv`, csv([["fournisseur", "pays", "sanctions", "risque (0 à 100)", "importance (0 à 100)", "priorité", "renseigné (%)"], ...l.map(e => [e.f.nom, nomPays(e.f.pays), ETATS[etatCtrl(e.f)], e.risque ?? "", e.importance, nomQuadrant(e.quadrant), e.complet])]), "text/csv"); };
export default function Suivi() {
  const d = useFournisseurs();
  return <PageF page="suivi" etapes={ETAPES}>
    <Tete><Titre>Suivi et actions</Titre><p className="lede">Un contrôle ne sert que s’il est suivi d’effets. Lisez ce qui bouge, décidez qui fait quoi, et gardez une trace.</p></Tete>
    <RoleDe de="Votre liste, vos décisions, vos notes et la presse suivie par le site." donne="Un plan d’action daté et un bilan prêt à imprimer." sert="Corriger les points faibles et prouver votre sérieux lors d’un audit." />
    {!d.l.length ? <VideF /> : <>
      <section className="bande no-print"><h2 className="sec" id="presse">La presse récente</h2><p className="aide-s">Les titres sont relevés deux fois par jour. Un article sur un pays ne dit rien de votre fournisseur : c’est un signal pour prendre des nouvelles.</p><Presse d={d} /></section>
      <section className="bande no-print"><h2 className="sec" id="actions">Le plan d’action</h2><p className="aide-s">Les actions conseillées viennent de vos réponses, de la plus urgente à la moins urgente. Gardez-en peu, mais avec un nom et une date.</p><Actions d={d} /></section>
      <section className="bande"><h2 className="sec no-print" id="bilan">Le bilan</h2><p className="aide-s">Le document reprend les contrôles, les notes, vos décisions et les actions en cours. Dans la fenêtre d’impression, choisissez « Enregistrer au format PDF » pour garder un fichier.</p><div className="actions no-print"><button type="button" className="btn" onClick={() => print()}>Imprimer ou enregistrer en PDF</button><button type="button" className="btn ghost" onClick={() => exporter(d)}>Exporter en CSV</button></div><Bilan d={d} /></section></>}
  </PageF>;
}
