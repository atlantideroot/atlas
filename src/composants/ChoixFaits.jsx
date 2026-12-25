/* Colonne de gauche des outils « Ma chaîne » : les choix et les réglages déjà faits, étape par étape, puis ceux de la page en cours, partie par partie.
   Rien n'est recalculé ni modifié ici : on relit le dossier et ce que chaque outil garde dans le navigateur (clé "atlas-parcours", lib/scenarios.js). */
import { useEffect, useMemo, useReducer, useState } from "react";
import { nomPays } from "../lib/donnees.js";
import { bilan, nomPassage, ressource, useDossier } from "../lib/exposition.js";
import { me } from "../lib/constats.js";
import { lireReglages } from "../lib/impact.js";
import { MOTS } from "../lib/points.js";
import { choixFaits, jours, lire, meur, titreDe } from "../lib/scenarios.js";
import { Fleche } from "./base.jsx";

const nom = k => ressource(k)?.nom || k;
/* par étape : [partie de la page, libellé, valeur] ; une valeur vide n'est pas affichée */
const LIGNES = {
  dossier: ({ d, b }) => { const s = d.intrants.map(i => i.stock), a = Math.min(...s), z = Math.max(...s); return !s.length ? [] : [["achats", "Entreprise", d.nom], ["achats", "Livraison", nomPays(d.pays)],
    ["achats", "Achats", d.intrants.map(i => nom(i.k)).join(", ")], ["achats", "Dépense par an", b.depense > 0 && me(b.depense)], ["achats", "Stocks", a === z ? jours(a) : `de ${a} à ${z} jours`]]; },
  exposition: ({ b }) => !b.lignes.length ? [] : [["score", "Score", `${b.score} sur 100, ${MOTS[b.niveau]}`], ["classement", "Achat le plus exposé", `${b.lignes[0].r.nom} (${b.lignes[0].score})`]],
  scenarios: ({ p }) => { const s = p.scenarios && lire(p.scenarios); if (!s) return []; const r = s.reponse, l = [r.stock > 0 && `${jours(r.stock)} de stock en plus`, r.max > 0 && `${r.max} % achetés ailleurs`, r.conso > 0 && `${r.conso} % de consommation en moins`].filter(Boolean);
    return [["choisir", "Crise testée", titreDe(s)], ["regler", "Durée", jours(s.duree)], ["reponse", "Réponse", l.length ? l.join(", ") : "Aucune pour l’instant"]]; },
  impact: ({ d, r }) => !d.intrants.length ? [] : [["activites", "Activités", d.activites.map(a => a.nom).filter(Boolean).join(", ") || "Aucune pour l’instant"], ["classement", "Arrêt d’un pays", jours(r.duree)], ["classement", "Hausse de prix", r.hausse > 0 && `${r.hausse} %`],
    ["mesures", "Coût du stock", `${r.portage} % par an`], ["mesures", "Surcoût ailleurs", `${r.surcout} %`], ["plan", "Budget de protection", r.budget === null ? "Proposé par l’Atlas" : `${meur(r.budget)} par an`]],
  dependances: ({ d, p }) => { const c = p.dependances; return !c ? [] : [["essentiel", "Part inconnue", c.marche ? "Répartie comme la production mondiale" : "Laissée inconnue"], ["liens", "Origines confirmées", d.origines?.length], ["choc", "Pays arrêté", nomPays(c.choc.pays)], ["choc", "Livraisons perdues", `${c.choc.perte} % pendant ${jours(c.choc.duree)}`]]; },
  alternatives: ({ d, p }) => { const c = p.alternatives; return !c ? [] : [["choix", "Ressource étudiée", nom(c.k)], ["choix", "Livraison", c.pays && c.pays !== d.pays && nomPays(c.pays)],
    ["classement", "Filtres", [c.sansR && "sans restriction", c.deja && "déjà fournisseurs", c.eviter && `sans ${nomPassage(c.eviter)}`, c.mini > 0 && `capacité de ${c.mini} % au moins`].filter(Boolean).join(", ")],
    ["comparer", "Pays comparés", c.choisis.map(nomPays).join(", ")], ["repartir", "Part maximale par pays", `${c.max} %`]]; },
  alertes: ({ d }) => { const s = d.suivis; return !d.intrants.length ? [] : [["suivis", "Ressources suivies", s.ressources.map(nom).join(", ")], ["suivis", "Pays suivis", s.pays.map(nomPays).join(", ")], ["suivis", "Passages suivis", s.passages.map(nomPassage).join(", ")], ["suivis", "Seuil d’alerte", `${d.seuilPrix} %`]]; }
};
const Bloc = ({ no, titre, href, lignes, vide }) => <li><p className="cf-t">{href ? <a href={href}><i>{no}</i>{titre}</a> : <span><i>{no}</i>{titre}</span>}</p>
  {lignes.length > 0 ? <dl>{lignes.map(([, l, v]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl> : <p className="cf-v">{vide}</p>}</li>;

/* même colonne pour un autre produit : blocs [{ no, titre, href, lignes: [[ , libellé, valeur]], vide }] */
export function ColonneChoix({ titre, blocs }) {
  const [ouvert, ouvrir] = useState(false);
  return <aside className={"choix-f no-print" + (ouvert ? " deplie" : "")} aria-label={titre}>
    <button type="button" className="guide-m" aria-expanded={ouvert} onClick={() => ouvrir(!ouvert)}>{titre} <Fleche d={ouvert ? "haut" : "bas"} /></button>
    <div className="cf-i"><h2>{titre}</h2><ol>{blocs.map(b => <Bloc key={b.titre} {...b} />)}</ol></div></aside>;
}

export function ChoixFaits({ page, parcours, presentes, actif }) {
  const d = useDossier(), b = useMemo(() => bilan(d), [d]), [tour, relire] = useReducer(x => x + 1, 0), [ouvert, ouvrir] = useState(false);
  useEffect(() => { const l = ["atlas-choix", "storage", "pageshow"]; l.forEach(e => addEventListener(e, relire)); relire(); return () => l.forEach(e => removeEventListener(e, relire)); }, []);
  const o = useMemo(() => ({ d, b, p: choixFaits(), r: lireReglages() }), [d, b, tour]), de = k => (LIGNES[k]?.(o) || []).filter(x => x[2]);
  const i = parcours.findIndex(([k]) => k === page), rang = presentes.indexOf(actif), ici = de(page).filter(([id]) => presentes.includes(id) && presentes.indexOf(id) < rang);
  return <aside className={"choix-f no-print" + (ouvert ? " deplie" : "")} aria-label="Vos choix jusqu’ici">
    <button type="button" className="guide-m" aria-expanded={ouvert} onClick={() => ouvrir(!ouvert)}>Vos choix jusqu’ici <Fleche d={ouvert ? "haut" : "bas"} /></button>
    <div className="cf-i"><h2>Vos choix jusqu’ici</h2><ol>
      {LIGNES[page] && <Bloc no={i + 1} titre="Sur cette page" lignes={ici} vide="Vos choix s’ajoutent ici à mesure que vous descendez." />}
      {parcours.slice(0, i).map(([k, p], n) => LIGNES[k] && <Bloc key={k} no={n + 1} titre={p.menu} href={p.fichier} lignes={de(k)} vide="Rien de réglé pour l’instant." />)}</ol></div>
  </aside>;
}
