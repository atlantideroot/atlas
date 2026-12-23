/* Habillage commun : derniers prix publiés, menu en capsule (d'après Geoframe), 
   pied de page au nom géant (d'après Loopstack). */
import { useEffect, useRef, useState } from "react";
import { PAGES } from "../pages.mjs";
import LOGO from "../lib/logo.txt";
import { TEXTES_REDIGES, dateFr, fluxSet } from "../lib/donnees.js";
import { useReleves } from "../lib/cours.js";
import { LANGUES_SITE, LG, versLangue } from "../lib/langue.js";
import { Commande } from "./Commande.jsx";
import { Fleche } from "./base.jsx";

const MENU = Object.entries(PAGES).filter(([, p]) => !p.legal), LEGAL = Object.entries(PAGES).filter(([, p]) => p.legal);
export const Logo = () => <svg className="brand-mark" viewBox="0 0 100 100" aria-hidden="true"><path fillRule="evenodd" d={LOGO.trim()} /></svg>;

function Cotes() {
  const l = useReleves();
  return <div className="cotes" role="region" aria-label="Derniers prix publiés" tabIndex={0}>
    <a className="etat-c" href="prix.html">{l && !l.length ? "Prix indisponibles pour le moment" : "Derniers prix publiés"}</a>
    {l?.map(c => <a key={c.nom} href="prix.html" title={c.titre}><span>{c.nom} <b>{c.prix}</b> <em className={c.sens}>{c.var}</em></span><small>{c.date}</small></a>)}
  </div>;
}
function Pied({ pret }) {
  const M = pret && fluxSet()?.meta || {}, nom = useRef(null);
  useEffect(() => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { nom.current.classList.add("vu"); o.disconnect(); } }, { threshold: .15 }); o.observe(nom.current); return () => o.disconnect(); }, []);
  return <footer className="foot">
    <div className="foot-in">
      <p className="foot-t">Renseignement en sources ouvertes sur l’énergie et les matériaux.</p>
      <p>{M.statut === "extraction" && `Flux : UN Comtrade, extraction du ${dateFr(M.extraction)}. `}Chiffres mis à jour automatiquement chaque mois ; analyses rédigées en {TEXTES_REDIGES}.</p>
      <p>© 2026 L’Atlas. Tous droits réservés, hors <a href="LICENCES-TIERS.txt">données et contenus de tiers</a>.</p>
      <p className="foot-l">{LEGAL.map(([k, p]) => <a key={k} href={p.fichier}>{p.menu}</a>)}</p>
    </div>
    <nav className="foot-nav" aria-label="Pied de page">{MENU.map(([k, p]) => <a key={k} href={p.fichier}>{p.menu}</a>)}</nav>
    <p className="geant" ref={nom} aria-hidden="true">{[..."L’Atlas"].map((c, i) => <span key={i} style={{ "--i": i }}>{c}</span>)}</p>
  </footer>;
}
/* Même page dans une autre langue, avec la sélection en cours (adresse et ancre) */
const ChoixLangue = ({ page }) => <div className="langues" role="group" aria-label="Langue du site">{LANGUES_SITE.map(([k, l]) => <a key={k} href={versLangue(k, PAGES[page].fichier)} hrefLang={k} lang={k} title={l} aria-label={l} aria-current={k === LG ? "true" : undefined}
  onClick={e => { e.currentTarget.href = versLangue(k, PAGES[page].fichier) + location.search + location.hash; }}>{k.toUpperCase()}</a>)}</div>;
export function Habillage({ page, pret, children }) {
  const [menu, ouvrirMenu] = useState(false), [cmd, ouvrirCmd] = useState(false);
  useEffect(() => {
    const t = e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" || e.key === "/" && !e.ctrlKey && !e.target.closest?.("input,textarea,select,[contenteditable]")) { e.preventDefault(); ouvrirCmd(true); } };
    addEventListener("keydown", t); return () => removeEventListener("keydown", t);
  }, []);
  return <>
    <a className="evite" href="#contenu" onClick={e => { e.preventDefault(); document.getElementById("contenu")?.focus(); }}>Aller au contenu</a>
    <header className="haut">
      <Cotes />
      <div className="topbar">
        <a className="brand" href="index.html" aria-label="L’Atlas, accueil"><Logo /><span>L’Atlas</span></a>
        <nav className={"nav" + (menu ? " open" : "")} id="nav" aria-label="Navigation principale">{MENU.map(([k, p]) => <a key={k} href={p.fichier} aria-current={k === page ? "page" : undefined}>{p.menu}</a>)}</nav>
        <button type="button" className="cmd-o" aria-label="Rechercher (Ctrl K)" onClick={() => ouvrirCmd(true)}><svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.6" /><path d="m10.6 10.6 3.4 3.4" /></svg><span>Rechercher</span></button>
        <ChoixLangue page={page} />
        <button type="button" className="nav-toggle" aria-expanded={menu} aria-controls="nav" onClick={() => ouvrirMenu(!menu)}>{menu ? "Fermer" : "Menu"}</button>
      </div>
    </header>
    <main id="contenu" tabIndex={-1} className={"p-" + page + (["accueil", "points"].includes(page) ? " globe-page" : " page")}>{children}</main>
    <Pied pret={pret} />
    <Commande ouverte={cmd} fermer={() => ouvrirCmd(false)} />
  </>;
}
/* En-tête de page : titre à empattements à gauche, échanges animés à droite */
export const Tete = ({ children, droite }) => <header className={"page-head" + (droite ? " deux" : "")}><div>{children}</div>{droite}</header>;
export const Aller = ({ href, children }) => <a className="aller" href={href}>{children} <Fleche /></a>;
