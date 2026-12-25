/* Rapport : le schéma « achat, fournisseur, usine, mine » de la page Dépendances cachées, fixe et sans survol. Mêmes calculs (DepSchema.jsx), largeur d'une page A4 à l'échelle 1. */
import { couleur, couleurRisque } from "../../lib/donnees.js";
import { risquePays } from "../../lib/exposition.js";
import { MOTS } from "../../lib/points.js";
import { pc } from "../../lib/constats.js";
import { aLaMine } from "../../lib/amont.js";
import { INCONNU, LARG, TETES, brins, nomNoeud, placer } from "../DepSchema.jsx";

const W = 680, MARGE = 128, couper = (s, n) => s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s;
export function Remontee({ A, acheteur, id }) {
  const B = brins(A), G = placer(B, W, MARGE), noms = Object.fromEntries(A.achats.map(x => [x.k, x.r.nom])), h = Math.ceil(G.H) + 34;
  return <div className="fg-large" tabIndex={0} role="region" aria-label="Schéma de vos achats jusqu’à la mine"><svg className="fg-chemin" viewBox={`0 0 ${W} ${h}`} aria-hidden="true">
    <defs><pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="var(--surface)" /><rect width="2.6" height="6" fill="var(--neutre)" /></pattern></defs>
    {TETES.map((t, i) => <text key={t} className="ti" x={i === 0 ? 0 : i === 3 ? W : G.X[i]} y="12" textAnchor={i === 3 ? "end" : "start"}>{t}</text>)}
    <g transform="translate(0 28)">
      {G.L.map(l => <g key={l.cle} fill="none" stroke={couleur(l.k)} strokeWidth={l.h}>{l.p.map((d, i) => <path key={i} d={d} opacity={i === 2 && l.n[3] === INCONNU ? .16 : .36} />)}</g>)}
      {G.col.map((c, i) => c.map(o => {
        const spec = o.k[0] === "@", n = i && !spec ? Math.max(...o.l.map(l => risquePays(o.k, i === 3 ? aLaMine(l.k) : l.k, acheteur).n)) : 0, x = i ? G.X[i] + LARG + 6 : G.X[0] - 7;
        return <g key={o.k}><rect x={G.X[i]} y={o.y} width={LARG} height={o.h} fill={spec && o.k === INCONNU ? `url(#${id})` : i === 0 && !spec ? couleur(o.k) : n ? couleurRisque(n) : "var(--neutre)"} stroke={o.k === INCONNU ? "var(--neutre)" : "none"} strokeWidth=".8" />
          <text x={x} y={o.c - 2} textAnchor={i ? "start" : "end"} className={i === 1 || i === 2 ? "mil" : ""}>{couper(i && o.k === "COD" ? "RD Congo" : nomNoeud(i, o.k, noms), 20)}<tspan className="va" x={x} dy="13">{pc(100 * o.v / G.V) + (n > 1 ? `, ${MOTS[n]}` : "")}</tspan></text></g>;
      }))}
    </g></svg><p className="fg-note">Le mot après le pourcentage est le risque du pays.</p></div>;
}
