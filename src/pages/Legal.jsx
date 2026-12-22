/* Pages légales : textes dans mentions-legales.html, confidentialite.html et conditions.html. */
import MENTIONS from "./mentions-legales.html";
import CONFIDENTIALITE from "./confidentialite.html";
import CONDITIONS from "./conditions.html";
import { PAGES } from "../pages.mjs";
import { Titre, useAncre } from "../composants/base.jsx";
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
  return <><Tete><Titre>{PAGES[page].menu}</Titre></Tete>
    <article className="prose legal" dangerouslySetInnerHTML={{ __html: T[page].replace(/\{\{(\w+)\}\}/g, (_, k) => V[k]) }} /></>;
}
