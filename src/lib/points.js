/* Points critiques : 34 points majeurs, puis les détroits et canaux, puis les autres (scripts/collect_points.py) */
import { COLORS, D, RISK_COLORS, net, slug } from "./donnees.js";
export const TYPES = [
  ["detroit", "Détroits et canaux", "#b8651f"], ["gazoduc", "Gazoducs", COLORS.gaz], ["oleoduc", "Oléoducs", COLORS.raffines],
  ["gnl", "Terminaux GNL", COLORS.gnl], ["nucleaire", "Nucléaire", COLORS.nucleaire], ["cable", "Câbles électriques et sous-marins", COLORS.elec], ["raffinerie", "Raffineries et traitement", "#7d5fd0"]
];
export const TYPE = Object.fromEntries(TYPES.map(([k, l, c]) => [k, { l, c }]));
export const MOTS = ["", "faible", "modéré", "notable", "élevé", "critique"];
export const parRisque = (a, b) => b.risque - a.risque || b.majeur - a.majeur || a.id - b.id;
/* Couleur d'un pays : risque moyen de tous ses points, arrondi, en version pastel */
export const PASTEL = RISK_COLORS.map(c => "#" + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * .5 + 255 * .5).toString(16).padStart(2, "0")).join(""));
let memo;
export function points() {
  if (memo) return memo;
  const PTS = [...D.pointsMajeurs, ...D.detroits, ...D.pointsAutres].map((p, i) => ({
    ...p, id: i, pays: p.pays || [], majeur: !p.calcul, slug: slug(p._nom || p.nom), cherche: net([p.nom, ...(p.pays || []), p.calcul ? "" : p.resume].join(" ")),
    lignes: !p.trace ? [] : Array.isArray(p.trace[0][0]) ? p.trace : [p.trace]
  }));
  const MOYENNE = new Map();
  for (const n of new Set(PTS.flatMap(p => p.pays))) { const l = PTS.filter(p => p.pays.includes(n)); MOYENNE.set(n, l.reduce((s, p) => s + p.risque, 0) / l.length); }
  return memo = { PTS, MOYENNE };
}
