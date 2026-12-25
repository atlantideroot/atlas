/* Habillage commun : barre de navigation pleine largeur avec panneaux, pied de page marine. */
import { useEffect, useRef, useState } from "react";
import { GROUPES, ORDRE, PAGES } from "../pages.mjs";
import LOGO from "../lib/logo.txt";
import { TEXTES_REDIGES, dateFr, fluxSet } from "../lib/donnees.js";
import { LANGUES_SITE, LG, versLangue } from "../lib/langue.js";
import { poserTheme, useSombre } from "../lib/theme.js";
import { Commande } from "./Commande.jsx";
import { Fleche } from "./base.jsx";

/* rubriques du menu : [clé, nom, pages], ou une page seule */
export const RUBRIQUES = ORDRE.map(k => GROUPES[k] ? [k, GROUPES[k], Object.entries(PAGES).filter(([, p]) => p.groupe === k)] : [k, PAGES[k].menu, null]);
const LEGAL = Object.entries(PAGES).filter(([, p]) => p.legal);
export const Logo = () => <svg className="brand-mark" viewBox="-.5 -.5 101 101" aria-hidden="true"><path fillRule="evenodd" d={LOGO.trim()} /></svg>;

/* le bouton du bandeau mène au début du produit de la page ; ailleurs, à « Ma chaîne » */
const DEBUTS = { chaine: ["dossier", "Évaluer mes achats", "Mesurez votre risque avant la prochaine crise"], fournisseurs: ["fournisseurs", "Contrôler mes fournisseurs", "Sachez avec qui vous travaillez"], obligations: ["obligations", "Vérifier mes obligations", "Sachez ce que la loi vous demande"] };
const debut = page => DEBUTS[PAGES[page].groupe] || DEBUTS.chaine;
const Agir = ({ page }) => <a className="btn" href={PAGES[debut(page)[0]].fichier}>{debut(page)[1]}</a>;
function Pied({ page, pret }) {
  const M = pret && fluxSet()?.meta || {};
  return <footer className="foot">
    <div className="foot-c no-print"><p>{debut(page)[2]}</p><Agir page={page} /></div>
    <nav className="foot-nav" aria-label="Pied de page">{RUBRIQUES.filter(r => r[2]).map(([k, nom, l]) => <div key={k}><p>{nom}</p>{l.map(([c, p]) => <a key={c} href={p.fichier}>{p.menu}</a>)}</div>)}
      <div><p>L’Atlas</p>{["accueil", "methode"].map(c => <a key={c} href={PAGES[c].fichier}>{PAGES[c].menu}</a>)}</div></nav>
    <div className="foot-in">
      <a className="brand" href="index.html" aria-label="L’Atlas, accueil"><Logo /><span>L’Atlas</span></a>
      <p>{M.statut === "extraction" && `Flux : UN Comtrade, extraction du ${dateFr(M.extraction)}. `}Chiffres mis à jour automatiquement chaque mois ; analyses rédigées en {TEXTES_REDIGES}.</p>
      <p>© 2026 L’Atlas. Tous droits réservés, hors <a href="LICENCES-TIERS.txt">données et contenus de tiers</a>.</p>
      <p className="foot-l">{LEGAL.map(([k, p]) => <a key={k} href={p.fichier}>{p.menu}</a>)}</p>
    </div>
  </footer>;
}
/* Même page dans une autre langue, avec la sélection en cours (adresse et ancre) */
const ChoixLangue = ({ page }) => <div className="langues" role="group" aria-label="Langue du site">{LANGUES_SITE.map(([k, l]) => <a key={k} href={versLangue(k, PAGES[page].fichier)} hrefLang={k} lang={k} title={l} aria-label={l} aria-current={k === LG ? "true" : undefined}
  onClick={e => { e.currentTarget.href = versLangue(k, PAGES[page].fichier) + location.search + location.hash; }}>{k.toUpperCase()}</a>)}</div>;
/* Clair ou sombre : le bouton montre le mode vers lequel il mène */
function ChoixTheme() {
  const nuit = useSombre(), nom = nuit ? "Passer en mode clair" : "Passer en mode sombre";
  return <button type="button" className="theme-o" aria-label={nom} title={nom} onClick={() => poserTheme(nuit ? "clair" : "sombre")}>
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{nuit
      ? <><circle cx="8" cy="8" r="3" /><path d="M8 1v1.6M8 13.4V15M1 8h1.6M13.4 8H15M3 3l1.1 1.1M11.900 11.900 13 13M13 3l-1.100 1.100M4.100 11.900 3 13" /></>
      : <path d="M13.5 9.600A5.800 5.800 0 0 1 6.400 2.500a5.800 5.800 0 1 0 7.100 7.100Z" />}</svg></button>;
}
/* Une rubrique du menu : ouverte au clic ou au survol (souris), fermée par Échap, un clic ailleurs ou la sortie du focus */
function Rubrique({ nom, pages, page }) {
  const [on, poser] = useState(false), e = useRef(null), t = useRef(0), ici = pages.some(([k]) => k === page);
  useEffect(() => { if (!on) return; const f = x => { if (!e.current?.contains(x.target)) poser(false); }; addEventListener("pointerdown", f); return () => removeEventListener("pointerdown", f); }, [on]);
  const souris = v => x => { if (x.pointerType !== "mouse" || innerWidth <= 960) return; clearTimeout(t.current); t.current = setTimeout(poser, v ? 60 : 220, v); };
  return <div className={"rub" + (on ? " on" : "")} ref={e} onPointerEnter={souris(true)} onPointerLeave={souris(false)} onBlur={x => { if (x.relatedTarget && !e.current.contains(x.relatedTarget)) poser(false); }}
    onKeyDown={x => { if (x.key === "Escape" && on) { x.stopPropagation(); poser(false); e.current.querySelector("button").focus(); } }}>
    <button type="button" aria-expanded={on} data-ici={ici || undefined} onClick={() => { clearTimeout(t.current); poser(!on); }}>{nom}<svg width="9" height="9" viewBox="0 0 10 10" aria-hidden="true"><path d="m2 3.5 3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
    <div className="rub-l"><p className="rub-t">{nom}</p>{pages.map(([k, p]) => <a key={k} href={p.fichier} aria-current={k === page ? "page" : undefined}><b>{p.menu}</b><small>{p.resume}</small></a>)}</div>
  </div>;
}
export function Habillage({ page, pret, children }) {
  const [menu, ouvrirMenu] = useState(false), [cmd, ouvrirCmd] = useState(false);
  useEffect(() => { const f = () => document.documentElement.toggleAttribute("data-descendu", scrollY > 24); f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, []);
  useEffect(() => {
    const t = e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" || e.key === "/" && !e.ctrlKey && !e.target.closest?.("input,textarea,select,[contenteditable]")) { e.preventDefault(); ouvrirCmd(true); } };
    addEventListener("keydown", t); return () => removeEventListener("keydown", t);
  }, []);
  return <>
    <a className="evite" href="#contenu" onClick={e => { e.preventDefault(); document.getElementById("contenu")?.focus(); }}>Aller au contenu</a>
    <header className="haut">
      <div className="topbar">
        <a className="brand" href="index.html" aria-label="L’Atlas, accueil"><Logo /><span>L’Atlas</span></a>
        <nav className={"nav" + (menu ? " open" : "")} id="nav" aria-label="Navigation principale">{RUBRIQUES.map(([k, nom, l]) => l ? <Rubrique key={k} nom={nom} pages={l} page={page} /> : <a key={k} href={PAGES[k].fichier} aria-current={k === page ? "page" : undefined}>{nom}</a>)}</nav>
        <button type="button" className="cmd-o" aria-label="Rechercher (Ctrl K)" onClick={() => ouvrirCmd(true)}><svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.6" /><path d="m10.6 10.6 3.4 3.4" /></svg><span>Rechercher</span></button>
        <ChoixLangue page={page} />
        <ChoixTheme />
        {page !== debut(page)[0] && <Agir page={page} />}
        <button type="button" className="nav-toggle" aria-expanded={menu} aria-controls="nav" onClick={() => ouvrirMenu(!menu)}>{menu ? "Fermer" : "Menu"}</button>
      </div>
    </header>
    <main id="contenu" tabIndex={-1} className={"p-" + page + (["globe", "points"].includes(page) ? " globe-page" : page === "accueil" ? "" : " page")}>{children}</main>
    <Pied page={page} pret={pret} />
    <Commande ouverte={cmd} fermer={() => ouvrirCmd(false)} />
  </>;
}
/* En-tête de page : bandeau marine, titre à gauche, échanges animés à droite */
export const Tete = ({ children, droite }) => <header className={"page-head" + (droite ? " deux" : "")}><div>{children}</div>{droite}</header>;
export const Aller = ({ href, children }) => <a className="aller" href={href}>{children} <Fleche /></a>;
