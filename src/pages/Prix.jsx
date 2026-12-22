import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { D, couleur, ficheUrl, net } from "../lib/donnees.js";
import { DIRECT, useDirect, useLigne } from "../lib/direct.js";
import { EDITEURS, LICENCE } from "../lib/licences.js";
import { Lien, Roule, Segments, Titre, useAncre, useIndex } from "../composants/base.jsx";
import { Tete } from "../composants/Habillage.jsx";

const FREQ = { direct: "En direct", jour: "Quotidien", semaine: "Hebdomadaire", mois: "Mensuel", an: "Annuel" };
const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const nb = (n, d) => n.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
const signe = (n, d, suf = "") => { const r = Number(n.toFixed(d)); return (r > 0 ? "+" : r < 0 ? "−" : "") + nb(Math.abs(n), d) + suf; };
const quand = d => { const [a, m, j] = d.split("-"); return j ? `${+j} ${MOIS[m - 1]} ${a}` : m ? `${MOIS[m - 1]} ${a}` : a; };
/* « 15 déc. contre 14 déc. 2026 » : l'année n'est répétée que si elle change */
const comparaison = x => { const a = quand(x.d), an = x.d.slice(0, 4); return `${x.d.length > 4 && x.dp.startsWith(an) ? a.replace(" " + an, "") : a} contre ${quand(x.dp)}`; };
function cellules(x) {
  if (!Number.isFinite(x.v)) return { v: "…", abs: "…", pct: "…", s: "flat" };
  const d = x.dec ?? (Math.abs(x.v) >= 1000 ? 0 : Math.abs(x.v) >= 10 ? 2 : 3), e = x.v - x.p, ok = Number.isFinite(x.p) && x.p !== 0, r = Number(e.toFixed(d));
  return { v: nb(x.v, d), abs: ok ? signe(e, d) : "—", pct: ok ? signe(100 * e / Math.abs(x.p), 2, " %") : "—", s: ok ? r > 0 ? "up" : r < 0 ? "down" : "flat" : "flat" };
}
function Tendance({ h, W = 84, H = 24 }) {
  if (h.length < 2) return null;
  const a = Math.min(...h), b = Math.max(...h);
  return <svg className="cv" viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true"><polyline points={h.map((v, i) => `${(1 + i * (W - 2) / (h.length - 1)).toFixed(1)},${(b === a ? H / 2 : H - 2 - (H - 4) * (v - a) / (b - a)).toFixed(1)}`).join(" ")} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>;
}
/* surligne brièvement une valeur qui vient de changer */
function useEclat(x, n) { const e = useRef(null); useLayoutEffect(() => { const c = e.current; if (!c || !n || !x.bouge) return; c.classList.remove("f-up", "f-down"); void c.offsetWidth; c.classList.add(x.bouge); }, [n]); return e; }
function Cote({ x }) {
  const n = useLigne(x), e = useEclat(x, n), c = cellules(x);
  return <a className="tk" ref={e} href={"#" + x.cle}><span className="nm">{x.nom}</span><b><Roule texte={c.v} /></b><span className={"ch " + c.s}>{c.pct}</span><span className="un">{x.unite}</span><Tendance h={x.h} W={120} H={30} /></a>;
}
function Rangee({ x, n = 0 }) {
  const c = cellules(x), e = useEclat(x, n), dir = x.freq === "direct";
  return <tr className={dir ? "dir" : ""}><th scope="row"><span className="nm">{x.nom}</span><span className="dt">{x.detail}</span></th>
    <td className="n v" ref={e}><b>{c.v}</b><span className="un">{x.unite}</span></td><td className={"n abs " + c.s}>{c.abs}</td><td className={"n pct " + c.s}>{c.pct}</td><td className="tend"><Tendance h={x.h} /></td>
    <td className="maj"><span className={"fq " + x.freq}>{FREQ[x.freq]}</span><span className="dt">{dir ? "sur 24 heures" : comparaison(x)}</span></td><td className="src">{x.url ? <Lien href={x.url}>{x.source}</Lien> : x.source}</td></tr>;
}
const Vivante = ({ x }) => <Rangee x={x} n={useLigne(x)} />;
function Statut() {
  const { ok, dernier } = useDirect(), h = new Date(dernier).toLocaleTimeString("fr-FR");
  return <p className={"statut " + (ok ? "ok" : "ko")}><i className="voyant" />{ok ? `En direct, ${h}` : dernier ? `Direct interrompu depuis ${h}` : "Connexion au direct…"}</p>;
}
function Bandeau() { const { ok } = useDirect(); return <div className={"bandeau" + (ok ? "" : " vieux")}>{DIRECT.map(x => <Cote key={x.id} x={x} />)}</div>; }
function Groupe({ g, l, lic, ouvert }) {
  return <section className="grp" id={g.cle} style={{ "--c": couleur(g.cle) }}><h2><a href={ficheUrl(g.cle)}>{g.nom}</a></h2>
    {l.length ? <div className="tw"><table className="px"><thead><tr><th scope="col">Indice</th><th scope="col" className="n">Dernier</th><th scope="col" className="n">Variation</th><th scope="col" className="n">%</th><th scope="col" className="tend">Tendance</th><th scope="col" className="maj">Mise à jour</th><th scope="col" className="src">Source</th></tr></thead>
      <tbody>{l.map(x => x.freq === "direct" ? <Vivante key={x.id} x={x} /> : <Rangee key={x.id} x={x} />)}</tbody></table></div> : <p className="rien">Aucun prix en accès libre pour cette ressource.</p>}
    {lic.length > 0 && <details className="lic" open={ouvert}><summary>{lic.length} {lic.length > 1 ? "autres indices" : "autre indice"} sous licence</summary><ul>{lic.map(([a, b]) => <li key={a + b}>{a} <Lien href={EDITEURS[b]}>{b}</Lien></li>)}</ul></details>}</section>;
}
export default function Prix() {
  const [q, poserQ] = useState(""), [fam, poserFam] = useState(""), [freq, poserFreq] = useState(""), M = D.prixMeta;
  const G = useIndex(() => { const T = [...DIRECT, ...D.prix]; return [...D.energies.map(s => [s, "energie"]), ...D.materiaux.map(s => [s, "materiau"])].map(([g, f]) => ({ cle: g.cle, nom: g.nom, fam: f, lignes: T.filter(x => x.cle === g.cle), licence: LICENCE[g.cle] || [] })); });
  const vus = useMemo(() => { const t = net(q.trim()); return G.filter(g => !fam || g.fam === fam).map(g => { const tout = !t || net(g.nom).includes(t);
    return { g, l: g.lignes.filter(x => (!freq || x.freq === freq) && (tout || net(`${x.nom} ${x.detail} ${x.source}`).includes(t))), lic: freq ? [] : g.licence.filter(([a, b]) => tout || net(a + " " + b).includes(t)) }; }).filter(x => x.l.length || x.lic.length); }, [q, fam, freq]);
  const n = vus.reduce((s, x) => s + x.l.length, 0); useAncre();
  return <>
    <Tete><Titre>Prix</Titre><p className="lede">{DIRECT.length} cotations en direct, {D.prix.length} indices relevés automatiquement, {G.reduce((s, g) => s + g.licence.length, 0)} indices sous licence signalés.</p></Tete>
    <Statut /><Bandeau />
    <p className="avis">Le direct suit des <strong>contrats perpétuels</strong> échangés jour et nuit sur des plateformes en ligne. Ils restent proches du marché officiel, sans être son cours : un écart est possible, surtout la nuit et le week-end. Variation sur 24 heures. Pour les autres indices, la variation compare les deux dernières valeurs publiées. <strong>Vérifiez tout prix auprès d’une source officielle avant d’investir</strong> ; cette page n’est pas un conseil en investissement.{M && ` Dernier changement relevé le ${new Date(M.majT).toLocaleString("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}.`}</p>
    <div className="outils"><input className="field" type="search" placeholder="Brent, lithium, France…" autoComplete="off" aria-label="Rechercher un indice" value={q} onChange={e => poserQ(e.target.value)} />
      <Segments label="Famille" options={[["", "Tout"], ["energie", "Énergies"], ["materiau", "Matériaux"]]} valeur={fam} onChoix={poserFam} />
      <Segments label="Fréquence de mise à jour" options={[["", "Toutes"], ["direct", "Direct"], ["jour", "Jour"], ["semaine", "Semaine"], ["mois", "Mois"], ["an", "An"]]} valeur={freq} onChoix={poserFreq} />
      <span id="compte" role="status">{n} indice{n > 1 ? "s" : ""}</span></div>
    {vus.length ? vus.map(x => <Groupe key={x.g.cle} {...x} ouvert={!x.l.length || !!q.trim()} />) : <p className="empty">Aucun indice ne correspond à cette recherche.</p>}
  </>;
}
