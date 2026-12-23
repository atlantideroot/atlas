/* Langue de la version du site : fixée à la fabrication (build.mjs). Les textes du code sont remplacés à ce moment-là ;
   ceux des données (assets/data/, en français) sont traduits ici, avec les dictionnaires assets/i18n/<langue>/. */
/* global __LG__, I18N */
import { chercher } from "../i18n/nombres.js";
import { phraseRepere } from "../i18n/reperes.js";
import COMMUNS from "langue:communs";
import { AVEC_TEXTES } from "../pages.mjs";
export { AVEC_TEXTES };
export const LG = __LG__, LOCALE = { fr: "fr-FR", en: "en-GB", es: "es-ES" }[LG];
const dico = () => typeof I18N !== "undefined" ? I18N : {};
/* un texte venu des données */
export const tt = s => LG === "fr" || typeof s !== "string" || !s ? s : chercher(COMMUNS, s, LG) ?? chercher(dico(), s, LG) ?? s;
/* un jeu de données entier ; les clés, codes et adresses restent tels quels, et le nom français reste dans _nom (ancres, recherches) */
const FIXES = new Set(["cle", "type", "url", "id", "d", "dp", "freq", "date", "majT", "symbole", "statut", "base", "acces", "trace", "note"]), vus = new WeakMap();
export function traduit(o) {
  if (LG === "fr" || o == null) return o;
  if (typeof o === "string") return tt(o);
  if (typeof o !== "object") return o;
  if (vus.has(o)) return vus.get(o);
  let r;
  if (Array.isArray(o)) r = o.map(traduit);
  else { r = {}; for (const k in o) r[k] = FIXES.has(k) ? o[k] : traduit(o[k]); if (typeof o.nom === "string") r._nom = o.nom; }
  vus.set(o, r); return r;
}
export const repere = s => LG === "fr" ? s : phraseRepere(s, tt, LG);
/* même page dans une autre langue */
export const LANGUES_SITE = [["fr", "Français"], ["en", "English"], ["es", "Español"]];
export const versLangue = (lg, fichier) => (LG === "fr" ? "" : "../") + (lg === "fr" ? "" : lg + "/") + fichier;
