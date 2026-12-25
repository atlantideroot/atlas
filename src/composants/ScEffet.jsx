/* Scénarios, étape 3 : l'effet sur le dossier, jour par jour. */
import { useMemo, useState } from "react";
import { fmt, nomPays } from "../lib/donnees.js";
import { jours, lejour, meur, pct, synthese, verdict } from "../lib/scenarios.js";
import { Kpi } from "./base.jsx";

/* ---------- Échelle commune des jours : la crise, la reprise, puis un aperçu du retour à la normale ---------- */
export function horizon(...rs) { const f = Math.max(...rs.map(r => Math.max(r.fin, ...r.lignes.map(x => x.fin)))), v = Math.max(...rs.map(r => r.retour)); return Math.max(Math.ceil(f * 1.12), Math.min(Number.isFinite(v) ? v : Infinity, Math.ceil(f * 1.5))) || 1; }
const niveau = (x, t, g) => x.niveaux[t] ?? (x.fin ? Math.min(x.stockDepart, x.niveaux[x.fin - 1] + g / 100 * (t - x.fin + 1)) : x.stockDepart);
const etatDe = (x, t, r, g) => x.manques[t] > 1e-6 ? "manque" : niveau(x, t, g) >= x.stockDepart - 1e-6 ? "ok" : t < r.fin ? "stock" : "refait";
const ETATS = [["ok", "Livraisons et stock normaux"], ["stock", "Stock entamé, rien ne manque"], ["manque", "Il manque des livraisons"], ["refait", "Stock en cours de reconstitution"]];
export const Legende = () => <div className="sc-leg">{ETATS.map(([k, n]) => <span key={k} className={"e-" + k}>{n}</span>)}</div>;
export function Frise({ x, r, H, g }) {
  const l = []; for (let t = 0; t < H; t++) { const e = etatDe(x, t, r, g), p = l[l.length - 1]; if (p && p[0] === e) p[2] = t + 1; else l.push([e, t, t + 1]); }
  return <svg className="sc-frise" viewBox={`0 0 ${H} 14`} preserveAspectRatio="none" role="img" aria-label={`${x.r.nom} : ${etat(x)}`}>{l.map(([e, a, b]) => <rect key={a} className={"e-" + e} x={a} y="0" width={b - a} height="14" />)}<path className="fin" d={`M${r.duree} 0V14`} /></svg>;
}
export const Axe = ({ H, duree }) => <p className="sc-axe" aria-hidden="true"><span>Jour 1</span>{duree < H * .82 && duree > H * .18 && <span className={"ax-f" + (duree > H / 2 ? " d" : "")} style={{ left: `${100 * duree / H}%` }}>{`fin, jour ${duree}`}</span>}<span>Jour {H}</span></p>;
export function etat(x) {
  if (x.rupture) return `Manque dès le jour ${lejour(x.tient)}, pendant ${jours(x.manque)}`;
  if (x.perdu > .05) return "Coupé en partie, le stock suffit";
  if (x.retarde > .05) return `Retard de ${jours(x.jours)}, couvert par le stock`;
  return "Pas touché";
}
export const normal = x => x.retour === Infinity ? "stock jamais reconstitué" : x.retour ? `jour ${lejour(x.retour)}` : "dès le premier jour";

/* ---------- Courbe des besoins couverts : une ou deux lignes, lecture jour par jour à la souris ou au clavier ---------- */
const chemin = (f, H) => { let d = "M0 " + f(0).toFixed(2), a = f(0); for (let t = 1; t < H; t++) { const v = f(t); if (Math.abs(v - a) > 1e-4) { d += `H${t}V${v.toFixed(2)}`; a = v; } } return d + "H" + H; };
export function Besoins({ r, avec, H, id }) {
  const [j, lire] = useState(null), t = Math.min(j ?? r.pire.jour, H - 1), y = q => k => 100 * (q.manqueJour[k] || 0), a = useMemo(() => chemin(y(r), H), [r, H]), b = useMemo(() => avec && chemin(y(avec), H), [avec, H]);
  const couvert = q => fmt(100 - 100 * (q.manqueJour[t] || 0), 0), absents = r.lignes.filter(x => x.manques[t] > 1e-6);
  const survol = e => { const c = e.currentTarget.getBoundingClientRect(); lire(Math.max(0, Math.min(H - 1, Math.floor((e.clientX - c.left) / c.width * H)))); };
  return <div className="sc-besoins">
    <div className="sb-g"><div className="sb-y" aria-hidden="true"><span>{pct(100)}</span><span>{pct(50)}</span><span>{pct(0)}</span></div>
      <div className="sb-t" onPointerMove={survol} onPointerDown={survol}>
        <svg viewBox={`0 0 ${H} 100`} preserveAspectRatio="none" aria-hidden="true">
          <rect className="crise" x="0" y="0" width={r.duree} height="100" /><path className="grille" d={`M0 50H${H}`} />
          <path className="vide" d={`${a}V0H0Z`} />{avec && <path className="gagne" d={`${b}V0H0Z`} />}
          <path className="sans" d={a} />{avec && <path className="avec" d={b} />}</svg>
        <i className="sb-j" style={{ left: `${100 * (t + .5) / H}%` }} /></div></div>
    <div className="sb-axe"><Axe H={H} duree={r.duree} /><input type="range" min={0} max={H - 1} value={t} onChange={e => lire(+e.target.value)} aria-label="Jour à lire sur la courbe" aria-valuetext={`jour ${lejour(t)}`} aria-describedby={id} /></div>
    <p className="sb-l" id={id} aria-live="polite"><b>{`Jour ${lejour(t)}`}</b>{avec ? <span>{`Besoins couverts : ${couvert(r)} % sans réponse, ${couvert(avec)} % avec.`}</span> : <span>{`${couvert(r)} % de vos besoins sont couverts.`}</span>}{" "}
      {absents.length > 0 && !avec && <span>{`Il manque : ${absents.slice(0, 4).map(x => `${x.r.nom} (${fmt(100 * x.manques[t], 0)} %)`).join(", ")}${absents.length > 4 ? "…" : ""}`}</span>}</p>
    <div className="sc-leg">{avec ? <><span className="l-sans">Sans réponse</span><span className="l-avec">Avec votre réponse</span></> : <span className="l-vide">Besoins non couverts</span>}<span className="l-crise">Durée de la crise</span></div>
  </div>;
}

/* ---------- Un achat ---------- */
function Niveaux({ x, H, g }) {
  const m = Math.max(1, x.stockDepart), d = useMemo(() => { let s = "M0 " + (100 - 100 * x.stockDepart / m).toFixed(2); for (let t = 0; t < H; t++) s += `L${t + 1} ${(100 - 100 * niveau(x, t, g) / m).toFixed(2)}`; return s; }, [x, H, g]);
  return <figure className="sc-niv"><figcaption>{`Jours de stock restants (départ : ${jours(x.stockDepart)})`}</figcaption><svg viewBox={`0 0 ${H} 100`} preserveAspectRatio="none" role="img" aria-label={`Le stock passe de ${fmt(x.stockDepart, 0)} à ${fmt(Math.min(x.stockDepart, ...x.niveaux), 0)} jours au plus bas`}><path className="aire" d={`${d}V100H0Z`} /><path className="ligne" d={d} /></svg></figure>;
}
function Achat({ x, r, H, g }) {
  const touche = x.perdu > .05 || x.retarde > .05;
  return <li className={x.rupture ? "alerte" : ""}><details>
    <summary><span className="sc-nom">{x.r.nom}</span><Frise x={x} r={r} H={H} g={g} /><span className="sc-etat">{etat(x)}</span></summary>
    {!touche ? <p className="sc-meta">Aucun de vos fournisseurs n’est concerné.</p> : <div className="sc-det">
      <dl className="sc-mini"><div><dt>Livraisons coupées</dt><dd>{pct(x.perdu)}</dd></div><div><dt>Livraisons retardées</dt><dd>{pct(x.retarde)}</dd></div><div><dt>Premier jour de manque</dt><dd>{x.rupture ? `jour ${lejour(x.tient)}` : "aucun"}</dd></div><div><dt>Pire jour</dt><dd>{x.rupture ? `jour ${lejour(x.pire.jour)}, ${pct(100 * x.pire.part)} manquent` : "aucun"}</dd></div><div><dt>Retour à la normale</dt><dd>{normal(x)}</dd></div><div><dt>Stock qu’il faudrait</dt><dd>{jours(Math.ceil(x.besoin - 1e-6))}</dd></div></dl>
      <Niveaux x={x} H={H} g={g} />
      <ul className="sc-four">{x.detail.map(f => <li key={f.iso}><b>{nomPays(f.iso)}</b> <span>{`${fmt(f.part, 0)} % de vos achats :`}</span>{" "}
        {f.coupe ? <span>{`${pct(f.perdu)} coupés, aucune autre route maritime`}</span> : <>{f.perdu > .05 && <span>{`${pct(f.perdu)} coupés`}</span>}{f.perdu > .05 && f.jours > 0 && ", "}{f.jours > 0 && <span>{`${pct(f.retarde)} retardés de ${jours(f.jours)}`}</span>}</>}</li>)}</ul>
    </div>}
  </details></li>;
}
export function EffetSurVous({ r, s, children }) {
  const t = synthese(r), v = verdict(r, t, s), H = horizon(r), [tous, voir] = useState(false), l = tous ? r.lignes : r.lignes.slice(0, 8);
  return <section id="effet" className="bande sc-etape sc-chaine" aria-labelledby="t-effet">
    <h2 className="sec" id="t-effet">Lire l’effet sur vos achats</h2>
    <p className="aide-s">Le résultat du test : ce qui manque, quand et combien de temps. Un achat touché n’est pas toujours en manque : votre stock peut couvrir toute la crise.</p>
    <p className={"sc-verdict n" + v.n} aria-live="polite">{v.phrase}</p>
    <div className="kpis">
      <Kpi v={fmt(r.joursArret, 0)} cls={r.joursArret ? "hot" : ""} unite={r.joursArret > 1 ? "jours" : "jour"}>où au moins un achat manque</Kpi>
      <Kpi v={pct(t.perdu)}>{t.retarde > .05 ? `de vos achats coupés, et ${pct(t.retarde)} retardés` : "de vos achats coupés"}</Kpi>
      <Kpi v={meur(r.arisque)}>de dépense exposée : livraisons perdues</Kpi>
      <Kpi v={r.retour === Infinity ? "Jamais" : r.retour ? `Jour ${lejour(r.retour)}` : "Immédiat"}>retour à la normale, stocks refaits</Kpi>
      {Object.values(s.prix).some(x => x) && <Kpi v={meur(Math.abs(r.surcout))}>{r.surcout < 0 ? "d’économie, selon votre hypothèse de prix" : "de surcoût, selon votre hypothèse de prix"}</Kpi>}
    </div>
    {r.joursArret > 0 && <div className="card sc-bloc"><h3>Vos besoins, jour par jour</h3><p className="aide-s">La part de tous vos besoins qui reste livrée ou couverte par le stock. La zone la plus marquée est ce qui manque. Déplacez le curseur pour lire un jour précis.</p><Besoins r={r} H={H} id="sb-effet" /></div>}
    <div className="card sc-bloc"><h3>Vos stocks, achat par achat</h3><p className="aide-s">Le même calendrier pour chaque achat : il montre lequel cède le premier, donc quel stock renforcer.</p>
      <ul className="sc-lignes">{l.map(x => <Achat key={x.id} x={x} r={r} H={H} g={s.recharge} />)}</ul>
      <div className="sc-axe-l"><Axe H={H} duree={r.duree} /></div>
      {r.lignes.length > 8 && <button type="button" className="btn mini" aria-expanded={tous} onClick={() => voir(!tous)}>{tous ? "Réduire la liste" : `Voir les ${r.lignes.length} achats`}</button>}
      <Legende />
      <p className="src-note">Estimation, sans achat de remplacement. Ouvrez une ligne pour voir ses fournisseurs et l’évolution du stock.</p>
    </div>
    {children}
  </section>;
}
