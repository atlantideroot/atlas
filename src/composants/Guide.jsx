/* Panneau de méthode, à côté de chaque outil « Ma chaîne ». Il suit la lecture : l'étape visible à l'écran s'ouvre seule.
   etapes : [{ id, titre, texte, calcul: ["…"], limite }] ; id = identifiant d'un élément de la page (une étape absente de la page est masquée).
   Les règles de calcul complètes restent dans la page Méthode (#exposition) : à modifier ensemble. */
import { useEffect, useRef, useState } from "react";
import { doux } from "../lib/donnees.js";
import { PAGES } from "../pages.mjs";
import { Croix, Fleche } from "./base.jsx";
import { ChoixFaits } from "./ChoixFaits.jsx";

const LS = "atlas-guide", /* sans choix du visiteur, la méthode est repliée quand l’écran n’a pas la place pour trois colonnes */
  voulu = () => { let v = null; try { v = localStorage.getItem(LS); } catch { /* navigation privée */ } return v ? v !== "0" : innerWidth >= 1600; };
export const PARCOURS = Object.entries(PAGES).filter(([, p]) => p.groupe === "chaine");

const Etape = ({ e, on, choisir }) => <li className={on ? "on" : ""}>
  <button type="button" aria-expanded={on} onClick={choisir}>{e.titre}</button>
  {on && <div><p>{e.texte}</p>
    {e.calcul?.length > 0 && <><h3>Le calcul</h3><ul>{e.calcul.map(c => <li key={c}>{c}</li>)}</ul></>}
    {e.limite && <><h3>La limite</h3><p>{e.limite}</p></>}</div>}
</li>;

/* Le rôle de chaque étape dans l'ensemble : ce qu'elle utilise, ce qu'elle donne, à quoi cela sert ensuite */
const ROLES = {
  dossier: ["Vos achats, tirés de vos factures ou estimés.", "Un dossier unique, gardé dans votre navigateur.", "Toutes les étapes suivantes : elles se calculent à partir de ces lignes."],
  exposition: ["Vos achats et vos pays fournisseurs.", "Un score de 0 à 100 par achat, et vos points faibles.", "Savoir quels achats traiter en premier dans les étapes suivantes."],
  scenarios: ["Vos achats, vos stocks et une crise à tester.", "Ce qui manquerait, à partir de quel jour, et pendant combien de temps.", "Préparer une réponse. L’étape suivante traduit ces manques en argent."],
  impact: ["Les crises de l’étape « Scénarios » et la marge de vos activités.", "Une perte en euros par crise, et un plan de protection chiffré.", "Décider combien dépenser pour vous protéger, et sur quels achats."],
  dependances: ["Vos pays fournisseurs directs.", "Les pays probables de l’usine et de la mine qui se trouvent derrière eux.", "Éviter de choisir un nouveau fournisseur qui dépend du même pays que l’ancien."],
  alternatives: ["Un achat à risque, repéré aux étapes précédentes.", "Les autres pays producteurs, notés, et une nouvelle répartition.", "Lancer vos consultations de fournisseurs avec une liste courte."],
  alertes: ["Les ressources, pays, détroits et prix que vous suivez.", "Ce qui a changé sur 90 jours : prix, notes de risque, presse.", "Savoir quand revoir votre dossier et refaire les calculs."],
  synthese: ["Les résultats de toutes les étapes précédentes.", "Une seule page : le risque principal, son coût, les pays cachés et le plan.", "Prendre une première décision en deux minutes, puis ouvrir le rapport pour les preuves."],
  rapport: ["Votre dossier et les scénarios que vous avez gardés.", "Un PDF argumenté : diagnostic, crises, options et plan d’action.", "Convaincre votre direction et garder une trace de la décision."]
};
export const Role = ({ page }) => { const [de, donne, sert] = ROLES[page]; return <RoleDe de={de} donne={donne} sert={sert} />; };

/* les deux autres produits passent leur rôle (<RoleDe>) et leur colonne de gauche (« colonne »), et l’ancre de leur méthode */
export const parcoursDe = page => Object.entries(PAGES).filter(([, p]) => p.groupe === PAGES[page].groupe);
export const RoleDe = ({ de, donne, sert }) => <dl className="role no-print"><div><dt>Ce que l’étape utilise</dt><dd>{de}</dd></div><div><dt>Ce qu’elle vous donne</dt><dd>{donne}</dd></div><div><dt>À quoi cela vous sert</dt><dd>{sert}</dd></div></dl>;

export function AvecGuide({ page, etapes, colonne, methode = "exposition", children }) {
  const [ouvert, ouvrir] = useState(voulu), [mobile, deplier] = useState(false), [presentes, noter] = useState([]), [actif, activer] = useState(null), contenu = useRef(null), choisi = useRef(0);
  /* les sections apparaissent et disparaissent avec le dossier : on relève celles qui existent */
  useEffect(() => {
    const lire = () => noter(l => { const n = etapes.filter(e => document.getElementById(e.id)).map(e => e.id); return n.join() === l.join() ? l : n; });
    lire(); const o = new MutationObserver(lire); o.observe(contenu.current, { childList: true, subtree: true }); return () => o.disconnect();
  }, [etapes]);
  useEffect(() => {
    let r = 0;
    const suivre = () => { r = 0; if (Date.now() < choisi.current) return; const y = innerHeight * .4; let a = presentes[0]; for (const id of presentes) { const e = document.getElementById(id); if (e && e.getBoundingClientRect().top < y) a = id; } if (a) activer(a); };
    const d = () => { r ||= requestAnimationFrame(suivre); };
    suivre(); addEventListener("scroll", d, { passive: true }); return () => { removeEventListener("scroll", d); cancelAnimationFrame(r); };
  }, [presentes]);
  const basculer = v => { ouvrir(v); try { localStorage.setItem(LS, v ? "1" : "0"); } catch { /* navigation privée */ } };
  const choisir = id => { choisi.current = Date.now() + 1200; activer(id); const e = document.getElementById(id); if (e && innerWidth > 1180) scrollTo({ top: e.getBoundingClientRect().top + scrollY - 130, behavior: doux }); };
  const l = etapes.filter(e => presentes.includes(e.id)), P = parcoursDe(page), i = P.findIndex(([k]) => k === page), suite = P[i + 1]?.[1];
  return <div className={"avec-guide" + (ouvert ? "" : " replie")} style={{ "--no": `"${i + 1}."` }}>
    {colonne || <ChoixFaits page={page} parcours={PARCOURS} presentes={presentes} actif={actif} />}
    <div className="guide-c" ref={contenu}>{children}
      {suite && <nav className="suite-p no-print" aria-label="Étape suivante"><a href={suite.fichier}><small>Étape suivante</small><b>{suite.menu}</b><span>{suite.resume}</span><Fleche /></a></nav>}</div>
    <aside className={"guide no-print" + (mobile ? " deplie" : "")} aria-label="Méthode de cette page">
      <button type="button" className="guide-m" aria-expanded={mobile} onClick={() => deplier(!mobile)}>Comprendre cette page <Fleche d={mobile ? "haut" : "bas"} /></button>
      <button type="button" className="guide-r" onClick={() => basculer(true)}>Méthode</button>
      <div className="guide-i"><div className="guide-t"><h2>Comment ça marche</h2><button type="button" onClick={() => basculer(false)} aria-label="Masquer la méthode"><Croix /></button></div>
        <ol>{l.map(e => <Etape key={e.id} e={e} on={e.id === actif} choisir={() => choisir(e.id)} />)}</ol>
        <a className="aller" href={"methode.html#" + methode}>Toute la méthode <Fleche /></a></div>
    </aside>
  </div>;
}
