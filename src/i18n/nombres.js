/* Phrases dont seuls les chiffres changent (mises à jour des robots) : on compare la phrase sans ses nombres,
   puis on remet les nombres du jour, au format de la langue. */
export const NUM = /\d{1,3}(?:[ \u00a0\u202f]\d{3}(?!\d))+(?:,\d+)?|\d+(?:,\d+)?/g;
export const squelette = s => s.replace(NUM, "#");
export const nombre = (n, lg) => lg === "en" ? n.replace(/[ \u00a0\u202f]/g, "\u0001").replace(",", ".").replace(/\u0001/g, ",") : n.replace(/[ \u00a0\u202f]/g, ".");
/* traduction d'une chaîne d'après un dictionnaire { phrase exacte ou squelette : traduction } ; null si inconnue */
export function chercher(dico, s, lg) {
  const v = dico[s]; if (v !== undefined && !/\{\d+\}/.test(v)) return v;
  const g = dico[squelette(s)]; if (g === undefined) return null;
  const n = s.match(NUM) || []; return g.replace(/\{(\d+)\}/g, (_, i) => nombre(n[i] ?? "", lg));
}
