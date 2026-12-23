/* Rapport : briques communes à lib/redaction.js et lib/redaction-prospective.js (blocs, listes, guillemets). */
import { LG } from "./langue.js";
export const ph = (...l) => l.filter(Boolean).join(" "), somme = (l, f) => l.reduce((s, x) => s + f(x), 0), uniques = l => [...new Set(l)];
export const p = (fort, ...reste) => ({ t: "p", fort, texte: ph(...reste) }), h = (titre, id) => ({ t: "h", titre, id });
export const NIV = n => ({ niveau: n }), NOTE = (n, score) => ({ niveau: n, score });
export const minuscule = s => s.charAt(0).toLowerCase() + s.slice(1);
/* motif d’une restriction, dans le fil d’une phrase : les adjectifs de pays gardent leur majuscule en anglais */
export const motifDe = s => LG === "en" && /^\S+(ese|ian|ish|ean|ani|can)\b/.test(s) ? s : minuscule(s);
/* un titre cité, avec les guillemets de la langue */
export const cite = s => LG === "fr" ? `« ${s} »` : LG === "en" ? `“${s}”` : `«${s}»`;
/* part écrite sans jamais arrondir à « tout » quand il reste quelque chose ; même règle que la page Impact financier */
export const partDe = (v, t) => !t ? 0 : v >= t - 1e-9 ? 100 : Math.min(99, 100 * v / t);
