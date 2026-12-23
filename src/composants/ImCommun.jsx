/* Impact financier : curseur, montants, barres de répartition et calcul par tranches, communs aux sections de la page. */
import { useEffect, useState } from "react";
import { frontiere, preparer } from "../lib/impact.js";
import { fmt } from "../lib/donnees.js";
import { LG } from "../lib/langue.js";

export const espace = u => LG === "en" && u === "%" ? u : "\u00a0" + u;
/* montant avec décimales, là où le lecteur refait le calcul ; meur() arrondit davantage */
export const montant = (v, d = 2) => { const g = Math.abs(v) >= 1, t = fmt(g ? v : v * 1000, d), u = g ? "M" : "k"; return !v ? "0" : LG === "en" ? `€${t}${u}` : `${t}\u00a0${u}€`; };
export const J = LG === "fr" ? "j" : "d";
export function Curseur({ titre, aide, valeur, onChoix, min = 0, max, pas = 1, unite = "%", signe }) {
  return <div className="im-regle"><label><span className="im-nom">{titre}</span><span className="im-c"><input type="range" min={min} max={max} step={pas} value={valeur} aria-valuetext={valeur + espace(unite)} onChange={e => onChoix(+e.target.value)} />
    <output>{signe && valeur > 0 ? "+" : ""}{valeur}{espace(unite)}</output></span></label>{aide && <p className="im-aide">{aide}</p>}</div>;
}
/* part écrite sans jamais arrondir à « tout » quand il reste quelque chose */
export const partDe = (v, t) => !t ? 0 : v >= t - 1e-9 ? 100 : Math.min(99, 100 * v / t);
/* lignes : [{ cle, nom, sous, v }] ; les montants s'additionnent au total de la crise */
export const Parts = ({ titre, lignes, total, c }) => <div className="im-parts"><h4>{titre}</h4><ul>{lignes.map(x => <li key={x.cle}><span className="im-pn">{x.nom}{x.sous && <small>{x.sous}</small>}</span><b>{montant(x.v, 1)}</b><span className="track"><i style={{ width: `${(100 * x.v / (total || 1)).toFixed(1)}%`, "--c": c }} /></span></li>)}</ul></div>;

/* Calcul découpé en tranches de 10 ms : la page reste fluide, même avec beaucoup d'achats. L'ancien résultat reste affiché pendant ce temps. */
const parTranches = (g, fini) => { let id = 0; const pas = () => { const t = performance.now(); let x; do x = g.next(); while (!x.done && performance.now() - t < 10); if (x.done) fini(x.value); else id = setTimeout(pas, 0); }; id = setTimeout(pas, 0); return () => clearTimeout(id); };
export function usePlan(d, liste, poids, taux, actif) {
  const [prep, noter] = useState(null), [res, poser] = useState(null);
  useEffect(() => { if (!actif) { noter(null); poser(null); return; } return parTranches(preparer(d, liste), P => noter({ P, d, liste })); }, [d, liste, actif]);
  useEffect(() => { if (!prep || prep.liste !== liste || prep.d !== d) return; return parTranches(frontiere(prep.P, poids, taux), F => poser({ ...prep, F, poids, taux })); }, [prep, poids, taux, liste, d]);
  return { res, attente: !res || res.d !== d || res.liste !== liste || res.poids !== poids || res.taux !== taux };
}
