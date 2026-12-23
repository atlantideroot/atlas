/* Panneau de méthode, à côté de chaque outil « Ma chaîne ». Il suit la lecture : l'étape visible à l'écran s'ouvre seule.
   etapes : [{ id, titre, texte, calcul: ["…"], limite }] ; id = identifiant d'un élément de la page (une étape absente de la page est masquée).
   Les règles de calcul complètes restent dans la page Méthode (#exposition) : à modifier ensemble. */
import { useEffect, useRef, useState } from "react";
import { doux } from "../lib/donnees.js";
import { PAGES } from "../pages.mjs";
import { Croix, Fleche } from "./base.jsx";

const LS = "atlas-guide", voulu = () => { try { return localStorage.getItem(LS) !== "0"; } catch { return true; } };
export const PARCOURS = Object.entries(PAGES).filter(([, p]) => p.groupe === "chaine");

const Etape = ({ e, on, choisir }) => <li className={on ? "on" : ""}>
  <button type="button" aria-expanded={on} onClick={choisir}>{e.titre}</button>
  {on && <div><p>{e.texte}</p>
    {e.calcul?.length > 0 && <><h3>Le calcul</h3><ul>{e.calcul.map(c => <li key={c}>{c}</li>)}</ul></>}
    {e.limite && <><h3>La limite</h3><p>{e.limite}</p></>}</div>}
</li>;

export function AvecGuide({ page, etapes, children }) {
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
  const l = etapes.filter(e => presentes.includes(e.id)), i = PARCOURS.findIndex(([k]) => k === page), suite = PARCOURS[i + 1]?.[1];
  return <div className={"avec-guide" + (ouvert ? "" : " replie")}>
    <div className="guide-c" ref={contenu}>{children}
      {suite && <nav className="suite-p no-print" aria-label="Étape suivante"><a href={suite.fichier}><small>Étape suivante</small><b>{suite.menu}</b><span>{suite.resume}</span><Fleche /></a></nav>}</div>
    <aside className={"guide no-print" + (mobile ? " deplie" : "")} aria-label="Méthode de cette page">
      <button type="button" className="guide-m" aria-expanded={mobile} onClick={() => deplier(!mobile)}>Comprendre cette page <Fleche d={mobile ? "haut" : "bas"} /></button>
      <button type="button" className="guide-r" onClick={() => basculer(true)}>Méthode</button>
      <div className="guide-i"><div className="guide-t"><h2>Comment ça marche</h2><button type="button" onClick={() => basculer(false)} aria-label="Masquer la méthode"><Croix /></button></div>
        <ol>{l.map(e => <Etape key={e.id} e={e} on={e.id === actif} choisir={() => choisir(e.id)} />)}</ol>
        <a className="aller" href="methode.html#exposition">Toute la méthode <Fleche /></a></div>
    </aside>
  </div>;
}
