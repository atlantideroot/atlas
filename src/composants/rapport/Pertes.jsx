/* Rapport : les deux courbes du chapitre « L’impact financier des crises », fixes et sans survol. Mêmes données que la page Impact financier. */
import { jours, lejour, meur } from "../../lib/scenarios.js";
import { montant } from "../ImCommun.jsx";
import { AxeJours } from "./Jours.jsx";

/* haut de l'axe : 1, 2, 2,5 ou 5 fois une puissance de dix */
const rond = v => { const p = 10 ** Math.floor(Math.log10(v || 1)); return [1, 2, 2.5, 5, 10].map(x => x * p).find(x => x >= v * .999); };
export function Cumul({ c }) {
  const der = Math.max(c.s.duree, Array.from(c.jour).findLastIndex(v => v > 0) + 1), H = Math.max(30, Math.ceil(der * 1.08 / 10) * 10), haut = rond(c.total), y = v => (100 - 100 * v / haut).toFixed(2);
  let s = 0, d = "M0 100"; for (let t = 0; t < H; t++) { s += c.jour[t] || 0; d += `L${t + 1} ${y(s)}`; }
  return <div className="fg-courbe fg-cumul"><div className="fg-cadre"><div className="fg-y" aria-hidden="true"><span>{montant(haut, 0)}</span><span>{montant(haut / 2, haut >= 4 ? 0 : 1)}</span><span>0</span></div>
    <svg viewBox={`0 0 ${H} 100`} preserveAspectRatio="none" role="img" aria-label={`La perte commence au jour ${lejour(c.debut)} et atteint ${meur(c.total)}`}><rect x="0" y="0" width={c.s.duree} height="100" fill="var(--vide)" /><path d={`M0 50H${H}`} className="gr" /><path d={`${d}V100H0Z`} fill="var(--risque-4)" opacity=".45" /><path d={d} className="sans" /></svg></div>
    <div className="fg-sous"><AxeJours H={H} duree={c.s.duree} /></div>
    <p className="fg-leg"><span className="l-sans">{`Marge perdue : ${meur(c.total)} à la fin`}</span><span className="l-crise">Durée de la crise</span><span>{c.debut >= 1 ? `Les stocks tiennent ${jours(c.debut)}` : "Aucun jour de réserve"}</span></p></div>;
}
export function Budget({ F, budget, point, genou }) {
  const P = F.points, X = Math.max(P.at(-1).cout * 1.08, budget * 1.04, 1e-6), haut = rond(F.base), x = v => 100 * v / X, y = v => 100 - 100 * v / haut;
  let d = `M0 ${y(P[0].perte).toFixed(2)}`; for (const p of P.slice(1)) d += `H${x(p.cout).toFixed(2)}V${y(p.perte).toFixed(2)}`; d += "H100";
  const k = v => montant(v, v >= 1 || v * 1000 >= 10 ? v >= 1 ? 1 : 0 : 1);
  return <div className="fg-courbe fg-cumul"><div className="fg-cadre"><div className="fg-y" aria-hidden="true"><span>{montant(haut, 0)}</span><span>{montant(haut / 2, haut >= 4 ? 0 : 1)}</span><span>0</span></div>
    <div className="fg-pt"><svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={`Avec ${meur(budget)} par an, il reste ${meur(point.perte)} de pertes`}><path d="M0 50H100" className="gr" /><path d={`${d}V100H0Z`} fill="var(--serie)" opacity=".22" /><path d={d} className="ligne" />{Math.abs(genou.cout - budget) > 5e-4 && <path d={`M${x(genou.cout).toFixed(2)} 0V100`} className="avec" />}</svg>
      <i style={{ left: `${x(budget).toFixed(2)}%`, top: `${y(point.perte).toFixed(2)}%` }} /></div></div>
    <div className="fg-sous"><p className="fg-jours" aria-hidden="true"><span>0</span><span className="fin" style={{ left: "50%" }}>{`${k(X / 2)} par an`}</span><span>{`${k(X)} par an`}</span></p></div>
    <p className="fg-leg"><span className="l-niv">Perte restante</span><span className="l-pt">{`Budget retenu : ${meur(budget)}`}</span>{Math.abs(genou.cout - budget) > 5e-4 && <span className="l-avec">{`Seuil utile : ${meur(genou.cout)}`}</span>}</p></div>;
}
