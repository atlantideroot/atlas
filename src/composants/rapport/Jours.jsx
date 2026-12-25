/* Rapport : les figures jour par jour d'une crise, sans curseur ni survol. Lisibles en noir et blanc : chaque état a sa trame. */
import { fmt } from "../../lib/donnees.js";
import { jours, lejour, pct } from "../../lib/scenarios.js";
import { etat, horizon, normal } from "../ScEffet.jsx";

export const niveauAu = (x, t, g) => x.niveaux[t] ?? (x.fin ? Math.min(x.stockDepart, x.niveaux[x.fin - 1] + g / 100 * (t - x.fin + 1)) : x.stockDepart);
const etatAu = (x, t, r, g) => x.manques[t] > 1e-6 ? "manque" : niveauAu(x, t, g) >= x.stockDepart - 1e-6 ? "ok" : t < r.fin ? "stock" : "refait";
/* trames : une définition par figure, l'impression ne garde que les siennes */
const Trames = ({ id }) => <svg className="fg-defs" aria-hidden="true"><defs>
  <pattern id={id + "-m"} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="var(--tint-lilac)" /><rect width="2" height="5" fill="var(--risque-4)" /></pattern></defs></svg>;
export function AxeJours({ H, duree, etroit }) {
  const p = 100 * duree / H, m = etroit ? 27 : 17;
  return <p className="fg-jours" aria-hidden="true"><span>Jour 1</span>{p > m && p < 100 - m && <span className="fin" style={{ left: `${p}%` }}>{etroit ? `fin, jour ${duree}` : `fin de la crise, jour ${duree}`}</span>}<span>{`Jour ${H}`}</span></p>;
}
const marches = (f, H) => { let d = "M0 " + f(0).toFixed(2), a = f(0); for (let t = 1; t < H; t++) { const v = f(t); if (Math.abs(v - a) > 1e-4) { d += `H${t}V${v.toFixed(2)}`; a = v; } } return d + "H" + H; };
export function BesoinsFixes({ r, avec }) {
  const H = horizon(...(avec ? [r, avec] : [r])), y = q => t => 100 * (q.manqueJour[t] || 0), a = marches(y(r), H), b = avec && marches(y(avec), H), bas = q => fmt(100 - 100 * q.pire.part, 0), haut = Math.max(...[r, avec].filter(Boolean).map(q => 100 * q.pire.part)), fond = haut > 38 ? 100 : haut > 18 ? 40 : 20;
  /* une perte de quelques pour cent serait invisible sur l'échelle entière : l'axe est alors coupé, et il le dit */
  return <div className="fg-courbe" role="img" aria-label={`Au plus bas, ${bas(r)} % des besoins sont couverts, au jour ${lejour(r.pire.jour)}`}>
    <div className="fg-cadre"><div className="fg-y" aria-hidden="true"><span>{pct(100)}</span><span>{pct(100 - fond / 2)}</span><span>{pct(100 - fond)}</span></div>
      <svg viewBox={`0 0 ${H} ${fond}`} preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="0" width={r.duree} height={fond} fill="var(--vide)" /><path d={`M0 ${fond / 2}H${H}`} className="gr" /><path d={`${a}V0H0Z`} fill="var(--risque-4)" opacity=".55" /><path d={a} className="sans" />{avec && <path d={b} className="avec" />}</svg></div>
    <div className="fg-sous"><AxeJours H={H} duree={r.duree} /></div>
    <p className="fg-leg"><span className="l-sans">{avec ? `Sans réponse : ${bas(r)} % au plus bas` : `Besoins couverts : ${bas(r)} % au plus bas`}</span>{avec && <span className="l-avec">{`Avec : ${bas(avec)} % au plus bas`}</span>}<span className="l-crise">Durée de la crise</span>{fond < 100 && <span>{`L’axe commence à ${pct(100 - fond)}`}</span>}</p></div>;
}
const ETATS = [["ok", "Stock plein"], ["stock", "Stock entamé, rien ne manque"], ["manque", "Il manque des livraisons"], ["refait", "Stock en reconstitution"]];
export function FrisesFixes({ r, g, id }) {
  const H = horizon(r), T = r.lignes.filter(x => x.perdu > .05 || x.retarde > .05), reste = r.lignes.length - T.length;
  return <div className="fg-frises"><Trames id={id} />{T.map(x => {
    const l = []; for (let t = 0; t < H; t++) { const e = etatAu(x, t, r, g), p = l[l.length - 1]; if (p && p[0] === e) p[2] = t + 1; else l.push([e, t, t + 1]); }
    return <div key={x.id} className="fg-fr"><b>{x.r.nom}</b><svg width="100%" height="15" aria-hidden="true">{l.map(([e, a, z]) => <rect key={a} className={"e-" + e} x={`${100 * a / H}%`} width={`${100 * (z - a) / H}%`} y="0" height="15" style={e === "manque" ? { fill: `url(#${id}-m)` } : undefined} />)}<line x1={`${100 * r.duree / H}%`} x2={`${100 * r.duree / H}%`} y1="0" y2="15" stroke="var(--ink)" strokeWidth="2" /></svg><span>{x.retour ? `${etat(x)}. Retour à la normale : ${normal(x)}.` : `${etat(x)}.`}</span></div>;
  })}<div className="fg-fr axe"><b /><AxeJours H={H} duree={r.duree} etroit /><span /></div>
    <p className="fg-leg">{ETATS.map(([k, n]) => <span key={k} className={"e-" + k}>{n}</span>)}</p>
    {reste > 0 && <p className="fg-note">{reste > 1 ? `${reste} autres achats ne sont pas touchés.` : "Un autre achat n’est pas touché."}</p>}</div>;
}
export function NiveauxFixes({ r, g, l, seul }) {
  const H = horizon(r);
  return <div className={"fg-niveaux" + (l.length < 2 ? " un" : "")}>{l.map(x => {
    const m = Math.max(1, x.stockDepart), bas = Math.min(x.stockDepart, ...x.niveaux); let d = `M0 ${(100 - 100 * x.stockDepart / m).toFixed(2)}`; for (let t = 0; t < H; t++) d += `L${t + 1} ${(100 - 100 * niveauAu(x, t, g) / m).toFixed(2)}`;
    return <div key={x.id} className="fg-courbe basse">{!seul && <b>{x.r.nom}</b>}<div className="fg-cadre"><div className="fg-y" aria-hidden="true"><span>{fmt(x.stockDepart, 0)}</span><span>0</span></div><svg viewBox={`0 0 ${H} 100`} preserveAspectRatio="none" role="img" aria-label={`Le stock passe de ${fmt(x.stockDepart, 0)} à ${fmt(bas, 0)} jours au plus bas`}><rect x="0" y="0" width={r.duree} height="100" fill="var(--vide)" /><path d={`${d}V100H0Z`} fill="var(--serie)" opacity=".28" /><path d={d} className="ligne" /></svg></div>
      <div className="fg-sous"><AxeJours H={H} duree={r.duree} etroit={seul || l.length > 1} /></div><p className="fg-note">{x.rupture ? `De ${jours(x.stockDepart)} à zéro, au jour ${lejour(x.tient)}. ${etat(x)}.` : `De ${jours(x.stockDepart)} à ${fmt(bas, 0)} au plus bas. ${etat(x)}.`}</p></div>;
  })}</div>;
}
