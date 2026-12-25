/* Éléments communs aux outils « Ma chaîne » : barre du dossier, état vide, niveau de risque, choix d'un pays ou d'une ressource. */
import { useEffect, useMemo, useRef } from "react";
import { couleurRisque, nomPays } from "../lib/donnees.js";
import { MOTS } from "../lib/points.js";
import { EXEMPLE, RESSOURCES, bilan, ecrireDossier, effacerDossier, paysConnus, useDossier } from "../lib/exposition.js";
import { PAGES } from "../pages.mjs";
import { Fleche } from "./base.jsx";

const TOUS = Object.entries(PAGES).filter(([, p]) => p.groupe === "chaine");
/* score 0–100 et son niveau, jamais la couleur seule */
export const Niveau = ({ n, score }) => <span className="niveau" style={{ "--rc": couleurRisque(n) }}>{score !== undefined && <b>{score}</b>}{MOTS[n]}</span>;
export const essayer = () => ecrireDossier(EXEMPLE);

export function BarreDossier({ page }) {
  const d = useDossier(), b = useMemo(() => bilan(d), [d]), nav = useRef(null);
  /* petit écran : l'étape en cours est amenée dans la partie visible de la barre */
  useEffect(() => { const n = nav.current, a = n.querySelector("[aria-current]"); if (a) n.scrollLeft = a.offsetLeft - n.offsetLeft - 16; }, []);
  return <div className="dossier no-print">
    <nav ref={nav} aria-label="Outils Ma chaîne">{TOUS.map(([k, p], i) => <a key={k} href={p.fichier} aria-current={k === page ? "page" : undefined}><i>{i + 1}</i>{p.menu}</a>)}</nav>
    <div className="dossier-e">{b.lignes.length ? <><span className="dossier-n">{d.nom || "Dossier sans nom"}</span><Niveau n={b.niveau} score={b.score} />{d.exemple && <button type="button" className="linkish" onClick={effacerDossier}>Quitter l’exemple</button>}</> : <span className="dossier-n">Aucun dossier</span>}</div>
  </div>;
}
/* même barre pour les autres produits : étapes du groupe de la page, et un état à droite */
export function BarreProduit({ page, nom, children }) {
  const nav = useRef(null), l = Object.entries(PAGES).filter(([, p]) => p.groupe === PAGES[page].groupe);
  useEffect(() => { const n = nav.current, a = n.querySelector("[aria-current]"); if (a) n.scrollLeft = a.offsetLeft - n.offsetLeft - 16; }, []);
  return <div className="dossier no-print"><nav ref={nav} aria-label={nom}>{l.map(([k, p], i) => <a key={k} href={p.fichier} aria-current={k === page ? "page" : undefined}><i>{i + 1}</i>{p.menu}</a>)}</nav><div className="dossier-e">{children}</div></div>;
}
/* sans dossier : deux façons de commencer */
export const DossierVide = ({ children }) => <section className="card dossier-vide">
  <h2 className="titre">Il faut d’abord un dossier</h2><p>{children || "Indiquez ce que vous achetez, à quels pays et pour combien. Tout reste dans votre navigateur : rien n’est envoyé."}</p>
  <div className="actions"><a className="btn" href="dossier.html">Créer mon dossier <Fleche /></a><button type="button" className="btn ghost" onClick={essayer}>Essayer avec un exemple</button></div>
</section>;

export const ChoixPays = ({ valeur, onChoix, ...p }) => { const l = useMemo(paysConnus, []); return <select className="field" value={valeur} onChange={e => onChoix(e.target.value)} {...p}>{!valeur && <option value="">Choisir un pays</option>}{l.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>; };
export const ChoixRessource = ({ valeur, onChoix, ...p }) => { const l = useMemo(RESSOURCES, []), g = f => l.filter(r => r.famille === f).sort((a, b) => a.nom.localeCompare(b.nom, "fr")).map(r => <option key={r.k} value={r.k}>{r.nom}</option>);
  return <select className="field" value={valeur} onChange={e => onChoix(e.target.value)} {...p}>{!valeur && <option value="">Choisir une ressource</option>}<optgroup label="Matériaux">{g("mat")}</optgroup><optgroup label="Énergies">{g("energie")}</optgroup></select>; };
export { nomPays };
