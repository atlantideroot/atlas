/* Pages légales : textes dans mentions-legales.html, confidentialite.html et conditions.html. */
import MENTIONS from "./mentions-legales.html";
import CONFIDENTIALITE from "./confidentialite.html";
import CONDITIONS from "./conditions.html";
import { PAGES } from "../pages.mjs";
import { Titre, useAncre, useSectionActive } from "../composants/base.jsx";
import { Tete } from "../composants/Habillage.jsx";

const MAIL = "baptlaupro@gmail.com";
/* Effacement automatique en place depuis le 22 décembre 2026 (scripts/supabase_confidentialite.sql) */
const EFFACEMENT = true;
const V = {
  mail: `<a href="mailto:${MAIL}">${MAIL}</a>`,
  dureeVotes: EFFACEMENT ? "24 mois" : "Tant que le service de vote existe, sauf demande d’effacement",
  dureeIp: EFFACEMENT ? "7 jours environ" : "Comme le vote auquel elle est liée",
  identifiant: " (dans les données du site de votre navigateur, sous le nom <code>atlas-votant</code>)"
};
const T = { mentions: MENTIONS, confidentialite: CONFIDENTIALITE, conditions: CONDITIONS };
export default function Legal() {
  const page = document.documentElement.dataset.page; useAncre();
  /* le sommaire reprend les titres du texte ; un titre sans ancre en reçoit une */
  const toc = [], html = T[page].replace(/\{\{(\w+)\}\}/g, (_, k) => V[k]).replace(/<h2(?: id="([^"]+)")?>(.*?)<\/h2>/g, (_, id, t) => { const k = id || "s" + (toc.length + 1); toc.push([k, t]); return `<h2 id="${k}">${t}</h2>`; });
  const actif = useSectionActive(toc.map(t => t[0]), "-15% 0px -70% 0px");
  return <><Tete><Titre>{PAGES[page].menu}</Titre></Tete>
    <div className="doc"><nav className="toc" aria-label="Sommaire"><ol>{toc.map(([k, t]) => <li key={k}><a href={"#" + k} aria-current={k === actif || undefined} dangerouslySetInnerHTML={{ __html: t }} /></li>)}</ol></nav>
      <article className="prose legal" dangerouslySetInnerHTML={{ __html: html }} /></div></>;
}
