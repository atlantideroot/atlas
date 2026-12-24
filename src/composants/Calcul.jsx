/* Un calcul montré pas à pas : ce que l'on cherche, l'opération avec les nombres du dossier, le résultat. Étapes : lib/calculs.js. */
export const Calcul = ({ titre, intro, etapes, fin, tag: T = "h3" }) => !etapes.length ? null : <div className="calc">
  <T className="calc-h">{titre}</T>{intro && <p className="calc-i">{intro}</p>}
  <ol>{etapes.map((e, i) => <li key={i} className={e.fort ? "fort" : ""}><div><b>{e.q}</b>{e.note && <small>{e.note}</small>}</div><p className="calc-o">{e.op}</p><p className="calc-r"><span aria-hidden="true">=</span>{e.r}</p></li>)}</ol>
  {fin && <p className="calc-f">{fin}</p>}
</div>;
