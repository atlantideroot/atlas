/* Évolution d'une dépendance : importations déclarées du pays de livraison, année par année (assets/data/flux_histo.js, UN Comtrade).
   Ce sont les achats du pays entier, pas ceux de l'entreprise : une tendance de marché, pas un historique de commandes. */
import { D } from "./donnees.js";

const ECART = 300;   // variation de l'indice de concentration (0 à 10 000) en dessous de laquelle on parle de stabilité
export function evolution(k, pays) {
  const H = D.historique, x = H?.pays[k]?.[pays]; if (!x) return null;
  const ans = H.annees.map((a, i) => ({ a, i })).filter(o => x.t[o.i] != null); if (ans.length < 2) return null;
  const de = ans[0], fin = ans.at(-1), delta = x.h[fin.i] - x.h[de.i], [iso, parts] = Object.entries(x.f).sort((m, n) => (n[1][fin.i] || 0) - (m[1][fin.i] || 0))[0] || [];
  if (!iso) return null;
  return { k, iso, serie: ans.map(o => ({ an: o.a, part: parts[o.i] || 0 })), de: de.a, a: fin.a, avant: parts[de.i] || 0, apres: parts[fin.i] || 0, delta, indice: [x.h[de.i], x.h[fin.i]], sens: delta > ECART ? 1 : delta < -ECART ? -1 : 0 };
}
