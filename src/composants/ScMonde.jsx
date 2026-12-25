/* Scénarios, étape 5 : le commerce mondial déclaré. Les deux jeux d'échanges ne s'additionnent jamais. */
import { useMemo, useState } from "react";
import { aProfil, couleur, fluxSet, fmtMd, nomPays, paysUrl, slug } from "../lib/donnees.js";
import { fichePassage, nomPassage, ressource, route } from "../lib/exposition.js";
import { court, pct } from "../lib/scenarios.js";
import { Barres, Interrupteur, Segments } from "./base.jsx";
import { CarteChoc } from "./CarteChoc.jsx";

const JEUX = [["energie", "Énergie"], ["mat", "Matériaux critiques"]], RIEN = [];
function Jeu({ set, nom, c, duree, sans }) {
  const an = fluxSet(set)?.meta.annee;
  if (!c?.total) return <section className="card"><h3>{nom}</h3><p className="faint">Données non disponibles.</p></section>;
  const parts = c.parK.map(([k, v]) => [k, 100 * v / c.totalK[k]]).sort((a, b) => b[1] - a[1]);
  return <section className="card">
    <h3>{nom}</h3>
    {!c.perdu && !c.retarde ? <p className="faint">Aucun échange déclaré n’est touché.</p> : <>
      <div className="sc-paire">
        <p><b>{fmtMd(c.perdu)}</b><span>{`coupés, en rythme annuel : ${pct(100 * c.perdu / c.total)} du total`}</span></p>
        <p><b>{fmtMd(c.retarde)}</b><span>{`retardés, en rythme annuel : ${pct(100 * c.retarde / c.total)} du total`}</span></p>
      </div>
      {c.perdu > 0 && <p className="sc-meta">{`Sur les ${duree} jours de crise, la part coupée vaut environ ${fmtMd(c.perdu * duree / 365)}.`}</p>}
      {parts.length > 0 && <><h4>Part du commerce mondial perdue, par ressource</h4><Barres max={100} rows={parts.slice(0, 7).map(([k, v]) => ({ label: court(k), value: v, color: couleur(k), display: pct(v) }))} /></>}
      {c.parPays.length > 0 && <><h4>Pays importateurs les plus touchés</h4><Barres rows={c.parPays.slice(0, 6).map(([iso, v]) => ({ label: nomPays(iso), value: v, href: aProfil(iso) ? paysUrl(iso) : undefined, display: fmtMd(v) }))} /></>}
      {!c.parK.length && <p className="sc-meta">Rien n’est coupé : les navires font le tour.</p>}
    </>}
    {sans.length > 0 && <p className="sc-meta">{`Aucun échange suivi dans nos données pour : ${sans.join(", ")}.`}</p>}
    <p className="src-note">{`Commerce déclaré à UN Comtrade, année ${an}, total suivi : ${fmtMd(c.total)}.`}</p>
  </section>;
}
const passageUrl = p => "points-critiques.html#" + slug(p);
export function Monde({ monde, s, r, vers }) {
  const [set, choisir] = useState(null), [mes, montrer] = useState(true), vu = set || (monde.energie.perdu + monde.energie.retarde > 0 || !monde.mat.arcs.length ? "energie" : "mat");
  const c = monde[vu], arcs = useMemo(() => c.arcs.slice(0, 60), [c]);
  const routes = useMemo(() => {
    const vus = new Map();
    for (const x of r.lignes) for (const f of x.detail) if (s.passages.length && (f.coupe || f.jours > 0)) vus.set(f.iso, { iso: f.iso, vers, avant: route(f.iso, vers)?.etapes, apres: f.coupe ? null : f.route?.etapes, jours: f.jours, coupe: f.coupe });
    return [...vus.values()];
  }, [r, s.passages, vers]);
  return <section id="monde" className="bande sc-etape" aria-labelledby="t-monde">
    <h2 className="sec" id="t-monde">Voir l’effet dans le monde</h2>
    <p className="aide-s">Vous ne serez pas seul à chercher une solution. Cette partie montre quels pays et quels marchés sont touchés en même temps que vous, donc où la concurrence entre acheteurs sera la plus forte.</p>
    <div className="card sc-carte">
      <div className="sc-carte-h">
        <h3>Carte des flux touchés</h3>
        <Segments label="Échanges affichés" radio valeur={vu} onChoix={choisir} options={JEUX} />
        {routes.length > 0 && <Interrupteur on={mes} onChange={montrer}>Détours de vos fournisseurs</Interrupteur>}
      </div>
      <CarteChoc arcs={arcs} fermes={s.passages} part={s.part} routes={mes ? routes : RIEN} />
      <div className="sc-leg"><span className="arc-c">Flux coupé (trait plein)</span><span className="arc-r">Flux retardé (tirets)</span>{s.passages.length > 0 && <span className="ferme">Passage fermé ou réduit</span>}{mes && routes.length > 0 && <><span className="r-avant">Route habituelle</span><span className="r-apres">Détour</span></>}{mes && routes.some(x => x.coupe) && <span className="r-coupe">Route sans alternative</span>}</div>
      {s.passages.length > 0 && <p className="sc-meta">Fiches des passages : {s.passages.map((p, i) => <span key={p}>{i > 0 && ", "}{fichePassage(p) ? <a href={passageUrl(p)}>{nomPassage(p)}</a> : nomPassage(p)}</span>)}</p>}
      <p className="src-note">{c.arcs.length > arcs.length ? `Les ${arcs.length} flux les plus importants sur ${c.arcs.length} sont dessinés.` : ""} Tracés schématiques : routes maritimes probables, pas des trajets de navires observés.</p>
      {arcs.length > 0 && <details className="sc-plus"><summary>Lire les principaux flux en tableau</summary>
        <div className="table-wrap"><table className="data"><thead><tr><th scope="col">De</th><th scope="col">Vers</th><th scope="col" className="num">Coupé par an</th><th scope="col" className="num">Retardé par an</th></tr></thead>
          <tbody>{arcs.slice(0, 15).map(x => <tr key={x.a + x.b}><td>{nomPays(x.a)}</td><td>{nomPays(x.b)}</td><td className="num">{x.perdu ? fmtMd(x.perdu) : "0"}</td><td className="num">{x.retarde ? fmtMd(x.retarde) : "0"}</td></tr>)}</tbody></table></div>
      </details>}
    </div>
    <div className="sc-monde">{JEUX.map(([k, nom]) => <Jeu key={k} set={k} nom={nom} c={monde[k]} duree={s.duree} sans={s.restrictions.filter(x => x[2] && (ressource(x[1])?.set || "mat") === k && !monde[k].totalK[x[1]]).map(x => court(x[1]))} />)}</div>
    <p className="src-note">L’énergie et les matériaux viennent de deux relevés différents : ne les additionnez pas. L’Atlas ne prévoit pas les prix ; une variation de prix est toujours votre hypothèse.</p>
  </section>;
}
