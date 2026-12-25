/* Impact financier, étapes 4 et 5 : chaque mesure prise seule, puis la meilleure combinaison pour un budget. */
import { useMemo, useState } from "react";
import { contraintes } from "../lib/constats.js";
import { fmt, nomPays } from "../lib/donnees.js";
import { attendue, calculer, coude, mesuresDe, perte, pour, proteger, seules } from "../lib/impact.js";
import { ecrireNombre, lireNombre } from "../lib/echange.js";
import { court, jours, meur, pct } from "../lib/scenarios.js";
import { Segments } from "./base.jsx";
import { Aller } from "./Habillage.jsx";
import { ChampNombre } from "./Saisie.jsx";
import { Calcul } from "./Calcul.jsx";
import { direMesure, etapesMesure, etapesPlan, meilleure } from "../lib/calculs.js";
import { Curseur, montant, partDe } from "./ImCommun.jsx";
import { nomDe } from "./ImCrises.jsx";

function Frequence({ c, v, poser }) {
  const [t, taper] = useState(null), x = t === null ? v || null : t.trim() ? lireNombre(t) : null, faux = t !== null && t.trim() !== "" && (x === null || x < 1 || x > 1000);
  return <span className="im-freq"><input className="field" type="text" inputMode="decimal" autoComplete="off" aria-label={`Une fois tous les combien d’années : ${nomDe(c)}`} aria-invalid={faux || undefined} value={t ?? (v ? ecrireNombre(v) : "")} onBlur={() => taper(null)} onChange={e => { const s = e.target.value, n = s.trim() ? lireNombre(s) : null; taper(s); if (!s.trim()) poser(null); else if (n !== null && n >= 1 && n <= 1000) poser(n); }} /><span aria-hidden="true">ans</span>{faux && <small role="alert">De 1 à 1 000</small>}</span>;
}
function Retenues({ l, reg, changer, garde, ouvert, ouvrir }) {
  const n = l.filter(garde).length, inverse = c => { const k = c.genre === "crise" ? "sans" : "avec"; return { [k]: reg[k].includes(c.id) ? reg[k].filter(x => x !== c.id) : [...reg[k], c.id] }; }, basculer = c => changer(inverse(c));
  /* donner une fréquence à une crise, c'est la prendre en compte */
  const frequence = (c, v) => { const f = { ...reg.freq }; if (v) f[c.id] = v; else delete f[c.id]; changer({ freq: f, ...(v && !garde(c) ? inverse(c) : {}) }); };
  const lot = (sans, avec) => changer({ sans: sans ? l.filter(c => c.genre === "crise").map(c => c.id) : [], avec: avec ? l.filter(c => c.genre === "pays").map(c => c.id) : [] });
  return <details className="im-ret" id="im-retenues" open={ouvert} onToggle={e => ouvrir(e.currentTarget.open)}><summary>{`Crises prises en compte : ${n} sur ${l.length}`}</summary>
    <p className="im-aide">Gardez celles que vous jugez possibles. Deux crises proches comptent chacune une fois : décochez celles qui font double emploi. La fréquence est facultative : c’est votre jugement, L’Atlas n’en propose aucune.</p>
    <p className="im-lots"><button type="button" className="btn mini" onClick={() => lot(false, false)}>Les crises prêtes</button><button type="button" className="btn mini" onClick={() => lot(false, true)}>Tout</button><button type="button" className="btn mini" onClick={() => lot(true, false)}>Aucune</button></p>
    <div className="table-wrap im-haut" tabIndex={0} role="region" aria-label="Crises prises en compte"><table className="data"><thead><tr><th scope="col">Crise</th><th scope="col" className="num">Marge perdue</th><th scope="col">Une fois tous les</th></tr></thead>
      <tbody>{l.map(c => <tr key={c.id}><th scope="row"><label className="im-coche"><input type="checkbox" checked={garde(c)} onChange={() => basculer(c)} /><span>{nomDe(c)}</span></label></th><td className="num">{c.total ? meur(c.total) : "0"}</td><td><Frequence c={c} v={reg.freq[c.id]} poser={v => frequence(c, v)} /></td></tr>)}</tbody></table></div>
  </details>;
}
function Case({ m, base, dans }) {
  const l = m.rep ? "Autres pays fournisseurs" : `${jours(m.jours)} de stock en plus`;
  if (m.absente) return <td role="cell" className="im-case" data-l={l}>Pas de meilleure répartition trouvée</td>;
  const e = m.evite;
  return <td role="cell" className={"im-case" + (dans ? " dans" : "")} data-l={l}><b>{e > base * 1e-4 ? `${meur(e)} évités` : e < -base * 1e-4 ? `${meur(-e)} de pertes en plus` : "Aucun effet seule"}</b><small>{m.cout === null ? "coût inconnu : dépense à saisir" : `coûte ${meur(m.cout)} par an`}</small>{dans && <small className="im-dans">dans le plan</small>}</td>;
}
export function Mesures({ res, attente, l, reg, changer, garde, choix, ouvert, ouvrir, an }) {
  const s = useMemo(() => res && seules(res.P, res.poids, res.taux), [res]), rangDe = i => res.P.V.findIndex(v => v.i.id === i.id), pris = i => { const a = rangDe(i); return choix ? res.P.O[a][choix[a]] : null; };
  const pertes = useMemo(() => { if (!res) return []; const m = new Map(l.map(c => [c.id, c.total])); return res.liste.map((c, k) => (m.get(c.id) || 0) * (res.poids?.[k] ?? 1)); }, [res, l]), top = s && s.base > 1e-9 ? meilleure(s) : null;
  return <section id="mesures" className="bande im-etape" aria-labelledby="t-mesures">
    <h2 className="sec" id="t-mesures">Ce que chaque protection éviterait</h2>
    <p className="aide-s">Avant de composer un plan, comparez les mesures une par une : ce que chacune coûte par an et ce qu’elle évite de perdre.</p>
    <div className="card">
      <p className="im-intro">Chaque mesure est essayée seule, sur toutes les crises prises en compte. Les deux taux ci-dessous sont des hypothèses de départ, pas des faits : remplacez-les par vos chiffres.</p>
      <div className="im-regles deux"><Curseur titre="Coût de détention d’un stock, par an" valeur={reg.portage} max={50} onChoix={v => changer({ portage: v })} aide="En part de la valeur stockée : argent immobilisé, entrepôt, assurance, pertes." />
        <Curseur titre="Surcoût chez un nouveau fournisseur" valeur={reg.surcout} max={50} onChoix={v => changer({ surcout: v })} aide="Appliqué seulement à la part d’achat déplacée vers d’autres pays." /></div>
      <Retenues l={l} reg={reg} changer={changer} garde={garde} ouvert={ouvert} ouvrir={ouvrir} />
      {!s ? <p className="empty" role="status">Calcul en cours…</p> : s.base <= 1e-9 ? <p className="empty">{an ? "Aucune perte attendue avec les fréquences indiquées." : "Aucune perte à éviter dans les crises prises en compte."}</p> : <>
        <div className="table-wrap" tabIndex={0} role="region" aria-label="Effet de chaque mesure prise seule" aria-busy={attente}><table className="data im-mat" role="table"><thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">Achat</th><th role="columnheader" scope="col">30 jours de stock en plus</th><th role="columnheader" scope="col">60 jours</th><th role="columnheader" scope="col">90 jours</th><th role="columnheader" scope="col">Autres pays fournisseurs</th></tr></thead>
          <tbody role="rowgroup">{s.lignes.map(x => { const p = pris(x.i); return <tr key={x.i.id} role="row"><th scope="row" role="rowheader">{court(x.i.k)}<small>{`${meur(x.i.depense)} d’achats par an, ${jours(x.i.stock)} de stock`}</small></th>{x.mesures.map((m, k) => <Case key={k} m={m} base={s.base} dans={p && !m.absente && (m.rep ? p.rep : p.jours === m.jours)} />)}</tr>; })}</tbody></table></div>
        <details className="im-rep"><summary>Quels autres pays, et pour quelle part ?</summary><ul>{s.lignes.filter(x => x.rep).map(x => <li key={x.i.id}><b>{court(x.i.k)}</b> <span>{x.rep.fournisseurs.map(([a, v]) => `${nomPays(a)} ${pct(v)}`).join(", ")}</span> <small>{`${pct(x.rep.deplace)} des achats changent de pays`}</small> <Aller href={`alternatives.html?k=${encodeURIComponent(x.i.k)}`}>Comparer</Aller></li>)}</ul></details>
        <p className="src-note">{an ? "Montants évités par an, en moyenne, selon vos fréquences." : "Montants évités au total, si chacune des crises prises en compte arrivait une fois."} Une mesure sans effet seule peut devenir utile avec une autre, quand deux achats manquent en même temps. Les gains de deux mesures ne s’additionnent pas.</p>
        {top && !attente && <Calcul titre="Un exemple de calcul, de bout en bout" intro={`La mesure qui évite le plus de pertes à elle seule : ${direMesure(top)}. Chaque case du tableau suit les mêmes étapes.`} etapes={etapesMesure(s, res.taux, pertes, an)} />}</>}
    </div>
  </section>;
}

/* Budget en abscisse, perte restante en ordonnée ; le curseur sous la courbe est le budget lui-même */
function Courbe({ F, max, budget, point, genou, poser, an }) {
  const x = v => 100 * Math.min(1, v / max), y = v => 100 - 100 * v / F.base, d = F.points.map((p, i) => i ? `H${x(p.cout).toFixed(2)}V${y(p.perte).toFixed(2)}` : `M0 ${y(p.perte).toFixed(2)}`).join("") + "H100", xg = x(genou.cout);
  return <div className="im-graphe im-budget">
    <p className="im-yt">{an ? "Perte attendue par an" : "Perte restante"}</p>
    <div className="im-g"><div className="im-y" aria-hidden="true"><span>{meur(F.base)}</span><span>{meur(F.base / 2)}</span><span>0</span></div>
      <div className="im-t"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path className="grille" d="M0 50H100" /><path className="aire" d={`${d}V100H0Z`} /><path className="perte" d={d} /></svg>
        <i className="im-genou" style={{ left: `${xg}%` }} /><span className={"im-genou-t" + (xg > 55 ? " g" : "")} style={{ left: `${xg}%` }}>{`${meur(genou.cout)} : au-delà, presque plus de gain`}</span>
        <i className="im-curs" style={{ left: `${x(budget)}%` }} /><i className="im-pt" style={{ left: `${x(budget)}%`, top: `${y(point.perte)}%` }} /></div></div>
    <div className="im-axe"><input type="range" min={0} max={200} value={Math.round(200 * Math.min(1, budget / max))} onChange={e => poser(Math.round(+e.target.value / 200 * max * 1000) / 1000)} aria-label="Budget de protection par an" aria-valuetext={`${meur(budget)} par an`} /><p aria-hidden="true"><span>0</span><span>Budget de protection par an</span><span>{meur(max)}</span></p></div>
  </div>;
}
const dire = m => [...(m.jours ? [`${jours(m.jours)} de stock en plus`] : []), ...(m.rep ? [`part en hausse : ${m.rep.gagnent.map(([a, v]) => `${nomPays(a)} (+${fmt(v, 0)} points)`).join(", ")}`] : [])];
export function plan(res, reg) { if (!res) return null; const F = res.F, genou = coude(F), budget = reg.budget ?? genou.cout, point = pour(F, budget); return { genou, budget, point }; }
export function Plan({ d, res, attente, reg, changer, l, garde, an, frequences }) {
  const p = plan(res, reg), F = res?.F, choix = p?.point.choix;
  const mesures = useMemo(() => res ? mesuresDe(res.P, choix, res.taux) : [], [res, choix]);
  /* les montants affichés viennent d'une nouvelle simulation complète du dossier protégé, pas d'une addition de gains */
  const apres = useMemo(() => { if (!res) return []; const e = proteger(res.d, res.P, choix); return res.liste.map(c => ({ c, avant: calculer(res.d, c).total, apres: calculer(e, c).total })); }, [res, choix]);
  const S = k => apres.reduce((s, x) => s + x[k], 0), avant = S("avant"), reste = S("apres"), T = k => attendue(apres.map(x => ({ id: x.c.id, v: x[k] })), reg.freq, c => c.v), suivies = apres.filter(x => reg.freq[x.c.id]).length;
  const cout = p?.point.cout || 0, immo = mesures.reduce((s, m) => s + m.immobilise, 0), inconnus = res ? res.P.V.filter(v => !(v.i.depense > 0)).map(v => court(v.i.k)) : [], max = F ? Math.max(F.points[F.points.length - 1].cout * 1.08, 1e-6) : 1, utiles = apres.filter(x => x.avant > 1e-9 || x.apres > 1e-9).sort((a, b) => b.avant - a.avant || b.apres - a.apres);
  return <section id="plan" className="bande im-etape" aria-labelledby="t-plan">
    <h2 className="sec" id="t-plan">Le meilleur plan pour votre budget</h2>
    <p className="aide-s">L’outil cherche la combinaison de mesures qui évite le plus de pertes pour la somme choisie. La courbe montre aussi à partir de quel budget dépenser plus n’apporte presque plus rien.</p>
    <div className="card">{!F ? <p className="empty" role="status">Calcul en cours…</p> : F.points.length < 2 ? <p className="empty">{F.base <= 1e-9 ? "Il n’y a pas de perte à éviter : aucun plan n’est nécessaire pour ces crises." : inconnus.length ? `Saisissez la dépense annuelle de ces achats pour chiffrer un plan : ${inconnus.join(", ")}.` : "Aucune de ces mesures ne réduit la perte."}</p> : <div aria-busy={attente}>
      {frequences > 0 && <div className="im-but"><span className="im-nom">Que faut-il réduire ?</span><Segments radio label="Que faut-il réduire ?" valeur={reg.but} onChoix={v => changer({ but: v })} options={[["somme", "La somme des pertes"], ["an", "La perte annuelle attendue"]]} /></div>}
      <p className="im-phrase" aria-live="polite">{mesures.length ? `Avec ${meur(cout)} par an, vous évitez ${pct(partDe(avant - reste, avant))} des pertes : il en reste ${meur(reste)} sur ${meur(avant)}, si chaque crise prise en compte arrivait une fois.` : `Avec ce budget, aucune mesure n’est possible. La moins chère coûte ${meur(F.points[1].cout)} par an.`}</p>
      <div className="im-plan"><div><Courbe an={an} F={F} max={max} budget={p.budget} point={p.point} genou={p.genou} poser={v => changer({ budget: v })} />
          <div className="im-saisie"><ChampNombre label="Votre budget par an" unite="M€" max={1e6} valeur={Math.ceil(p.budget * 1000 - 1e-6) / 1000} onValeur={v => changer({ budget: v })} />{reg.budget !== null && Math.abs(reg.budget - p.genou.cout) > 5e-4 && <button type="button" className="btn ghost" onClick={() => changer({ budget: null })}>{`Revenir au seuil utile : ${meur(p.genou.cout)}`}</button>}</div>
          <p className="im-aide">Seuil utile : premier budget qui obtient au moins 95 % de tout ce que ces mesures peuvent éviter.</p></div>
        <div className="im-liste"><h3>Les mesures retenues</h3>{!mesures.length ? <p>Aucune.</p> : <ul>{mesures.map(m => <li key={m.i.id}><span><b>{m.i.k && court(m.i.k)}</b>{dire(m).map(x => <small key={x}>{x}</small>)}{m.rep && contraintes(m.i).length > 0 && <small>{`À prévoir : ${contraintes(m.i).join(" ; ")}.`}</small>}</span><span className="im-m"><b>{meur(m.stock + m.pays)}</b><small>par an</small></span></li>)}<li className="im-total"><span><b>Total</b>{immo > 0 && <small>{`Le stock en plus demande aussi d’avancer ${meur(immo)}, une seule fois.`}</small>}</span><span className="im-m"><b>{meur(cout)}</b><small>par an</small></span></li></ul>}
          {inconnus.length > 0 && <p className="im-aide">{`Non proposés, faute de dépense saisie : ${inconnus.join(", ")}.`}</p>}</div></div>
      {frequences > 0 ? <div className="im-att"><h3>Perte annuelle attendue, selon vos fréquences</h3><dl><div><dt>Aujourd’hui</dt><dd>{meur(T("avant"))}</dd></div><div><dt>Avec le plan</dt><dd>{meur(T("apres"))}</dd></div><div><dt>Évité par an, en moyenne</dt><dd>{meur(T("avant") - T("apres"))}</dd></div><div><dt>Coût du plan par an</dt><dd>{meur(cout)}</dd></div></dl>
          <p className="im-aide">{T("avant") - T("apres") >= cout ? "Avec vos fréquences, le plan évite en moyenne plus qu’il ne coûte." : "Avec vos fréquences, le plan coûte en moyenne plus qu’il n’évite. Il peut rester utile pour éviter une perte trop lourde en une fois."}{" "}{suivies < apres.length && `Calcul sur ${suivies > 1 ? `les ${suivies} crises` : "la seule crise"} dont vous avez donné la fréquence. Les autres ne sont pas comptées.`}</p></div>
        : <p className="im-aide im-note">Le coût se paie chaque année ; la perte n’arrive que si la crise arrive. Pour les comparer, indiquez la fréquence des crises dans la liste « Crises prises en compte », plus haut.</p>}
      {!attente && <Calcul titre="Comment ce plan est calculé" intro="Le coût de chaque mesure, puis ce que le plan évite, puis le budget à ne pas dépasser." etapes={etapesPlan({ mesures, taux: res.taux, avant, reste, F, genou: p.genou })} fin={an ? "La part évitée compare la somme des pertes. Le seuil utile, lui, porte sur la perte annuelle attendue." : null} />}
      <h3>Crise par crise, avant et après</h3><p className="aide-s">La preuve du plan : ce qu’il reste à perdre dans chaque crise une fois les mesures en place.</p>
      <div className="table-wrap im-haut" tabIndex={0} role="region" aria-label="Pertes avant et après le plan"><table className="data im-avap"><thead><tr><th scope="col">Crise</th><th scope="col" className="num">Aujourd’hui</th><th scope="col" className="num">Avec le plan</th><th scope="col" className="num">Évité</th></tr></thead>
        <tbody>{utiles.map(x => <tr key={x.c.id}><th scope="row">{nomDe(x.c)}</th><td className="num">{montant(x.avant, 1)}</td><td className="num">{x.apres > 1e-9 ? montant(x.apres, 1) : "0"}</td><td className="num">{x.avant - x.apres > 1e-9 ? <span className="gain">{montant(x.avant - x.apres, 1)}</span> : x.apres - x.avant > 1e-9 ? <span className="perd">{`${montant(x.apres - x.avant, 1)} de plus`}</span> : "0"}</td></tr>)}</tbody></table></div>
      <details className="im-rep"><summary>{`Voir les ${F.points.length} paliers de la courbe`}</summary><div className="table-wrap im-haut" tabIndex={0} role="region" aria-label="Paliers de la courbe"><table className="data"><thead><tr><th scope="col" className="num">Coût par an</th><th scope="col" className="num">{an ? "Perte attendue par an" : "Perte restante"}</th><th scope="col">Mesures</th></tr></thead>
        <tbody>{F.points.map(q => <tr key={q.cout} className={q === p.point ? "actif" : ""}><td className="num">{montant(q.cout)}</td><td className="num">{q.perte > 1e-9 ? montant(q.perte) : "0"}</td><td>{mesuresDe(res.P, q.choix, res.taux).map(m => `${court(m.i.k)} : ${[...(m.jours ? [`+ ${jours(m.jours)}`] : []), ...(m.rep ? ["autres pays"] : [])].join(", ")}`).join(" ; ") || "aucune"}</td></tr>)}</tbody></table></div></details>
      <p className="src-note">{F.exact ? "Toutes les combinaisons utiles ont été comparées, puis le plan choisi a été recalculé jour par jour." : "Avec autant d’achats, la recherche s’arrête avant d’avoir tout comparé : c’est la meilleure combinaison trouvée, recalculée jour par jour."} Les mesures sont supposées en place avant la crise. Ce plan compare des ordres de grandeur ; vérifiez les prix et les volumes avec vos fournisseurs.</p></div>}
    </div>
  </section>;
}
