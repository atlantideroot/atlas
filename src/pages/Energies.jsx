import { Fragment, useEffect, useRef } from "react";
import { D, RISK_COLORS, RISK_LABELS, aProfil, classement, couleur, deux, fluxSet, fmt, fmtMd, hhi, nomPays, paysUrl, risqueHHI } from "../lib/donnees.js";
import { Barres, Kpi, Note, Risque, Section, Titre, useAncre, useIndex, useSectionActive } from "../composants/base.jsx";
import { Tete } from "../composants/Habillage.jsx";
import { Courants } from "../composants/Courants.jsx";
import { Analyse } from "../composants/Analyse.jsx";
import { ActusLiees } from "../composants/Actus.jsx";

/* Ordre de lecture : fossiles, bas-carbone, vecteurs, système électrique. Une clé inconnue s'ajoute à la fin. */
const ORDRE = ["petrole", "raffines", "gaz", "charbon", "nucleaire", "hydro", "eolien", "solaire", "geothermie", "bioenergie", "hydrogene", "ammoniac", "electricite", "stockage"];
const LIB = {
  stockage: { production: "Capacité installée mondiale", producteurs: "Principaux pays · capacité installée", top: "premier pays" },
  electricite: { production: "Production mondiale d’électricité", exportateurs: "Principaux exportateurs nets" },
  raffines: { producteurs: "Principaux raffineurs", top: "premier raffineur" }
};
const lib = (s, k, def) => s["libelle_" + k] || LIB[s.cle]?.[k] || def;
const NOMBRES = ["Zéro", "Une", "Deux", "Trois", "Quatre", "Cinq", "Six", "Sept", "Huit", "Neuf", "Dix", "Onze", "Douze", "Treize", "Quatorze", "Quinze", "Seize", "Dix-sept", "Dix-huit", "Dix-neuf", "Vingt"];
const lien = iso => aProfil(iso) ? paysUrl(iso) : null;
export const rangs = (l, c, unite, f) => (l || []).map(([iso, v], i) => ({ rang: deux(i + 1), label: nomPays(iso), value: v, color: c, href: lien(iso), display: f ? f(v) : `${fmt(v, v < 10 ? 1 : 0)}${unite ? " " + unite : ""}` }));
const LienPays = ({ iso }) => !iso ? "—" : lien(iso) ? <a href={lien(iso)}>{nomPays(iso)}</a> : nomPays(iso);
function stats(s) {
  const p = s.producteurs || [], part = r => s.production ? 100 * r[1] / s.production : 0, top3 = p.slice(0, 3).map(part), h = hhi(p.map(part));
  return { top: p[0]?.[0], top1: p[0] ? part(p[0]) : null, top3, somme: top3.reduce((a, b) => a + b, 0), hhi: h, risque: risqueHHI(h) };
}
export const Carte = ({ titre, unite, children }) => <div className="card"><h3 className="card-title"><span>{titre}</span>{unite && <b>{unite}</b>}</h3>{children}</div>;
export const Origine = ({ o, k }) => <p className="src-note">{o?.[k] ? `Source : ${o[k]} · mise à jour automatique` : "Estimation fixe, à vérifier"}</p>;
export const Indicateurs = ({ l }) => <Carte titre="Indicateurs"><ul className="indic">{l.map(([t, src], i) => <li key={i}>{t}{src && <span>Source : {src}</span>}</li>)}</ul></Carte>;
function Echanges({ titre, cles, sens, c }) {
  const l = classement(cles, "energie", sens).list; if (!l.length) return null;
  return <Carte titre={titre} unite={`Md$ · ${fluxSet()?.meta.annee ?? ""}`}><Barres rows={rangs(l.map(([i, v]) => [i, +v.toFixed(v < 10 ? 1 : 0)]), c, "", fmtMd)} /><p className="src-note">Source : UN Comtrade · somme des flux bilatéraux suivis</p></Carte>;
}
function Fiche({ s, commerce }) {
  const c = couleur(s.cle), st = stats(s), g = (l, k, titre, u) => l?.length ? <Carte titre={titre} unite={u}><Barres rows={rangs(l, c, k === "producteurs" ? s.unite : "")} /><Origine o={s.origine} k={k} /></Carte> : null;
  return <section className="src-sec" id={s.cle} style={{ "--c": c }} aria-labelledby={"h-" + s.cle}>
    <h2 className="sec" id={"h-" + s.cle}>{s.nom}</h2>
    {s.usage && <p className="usage"><b>Usages</b>{s.usage}</p>}
    <p className="resume">{s.resume}</p>
    <div className="kpis">
      <Kpi v={s.production} d={s.production < 100 ? 1 : 0} unite={s.unite}>{lib(s, "production", "Production mondiale")} {s.annee}</Kpi>
      <Kpi v={st.top1} d={0} unite="%">Part du {lib(s, "top", "premier producteur")} · <LienPays iso={st.top} /></Kpi>
      <Kpi v={st.somme} d={0} unite="%">Concentration du top 3 · {(s.producteurs || []).slice(0, 3).map(r => nomPays(r[0])).join(", ")}</Kpi>
      <Kpi v={<><Risque n={st.risque} /><em className="rn" style={{ color: `color-mix(in srgb, ${RISK_COLORS[st.risque - 1]} 60%, var(--ink))` }}>{st.risque}/5</em></>}>Risque de concentration · {RISK_LABELS[st.risque - 1]} · HHI ≈ {fmt(st.hhi, 0)}</Kpi>
    </div>
    <div className="grid c2">
      {g(s.producteurs, "producteurs", lib(s, "producteurs", "Principaux producteurs"), `${s.unite} · ${s.annee}`)}
      {s.exportateurs?.length ? g(s.exportateurs, "exportateurs", lib(s, "exportateurs", "Principaux exportateurs"), s.unite_export || s.unite) : commerce && <Echanges titre="Principaux exportateurs" cles={commerce} sens="exp" c={c} />}
      {g(s.reserves, "reserves", "Réserves prouvées", s.unite_reserves)}
      {commerce && <Echanges titre="Principaux importateurs" cles={commerce} sens="imp" c={c} />}
    </div>
    {s.indicateurs?.length > 0 && <Indicateurs l={s.indicateurs.map(x => String(x).split("|"))} />}
    {s.enjeux?.length > 0 && <><h3 className="sub-h">Enjeux</h3><div className="enjeux">{s.enjeux.map(e => <Note key={e} texte={e} c={c} />)}</div></>}
    <Analyse s={s} c={c} />
    <ActusLiees genre="energie" cle={s.cle} max={4} titre={`${s.nom} dans l’actualité`} />
  </section>;
}
function Raccourcis({ src }) {
  const actif = useSectionActive(src.map(s => s.cle)), b = useRef(null);
  useEffect(() => { const p = b.current, a = p.querySelector('[aria-current="true"]'); if (a) p.scrollTo({ left: a.offsetLeft - p.clientWidth / 2 + a.offsetWidth / 2 }); }, [actif]);
  return <nav className="jump" aria-label="Aller à une source d’énergie"><div className="chips" ref={b}>{src.map(s => <a key={s.cle} className="chip" href={"#" + s.cle} aria-current={s.cle === actif} style={{ "--c": couleur(s.cle) }}>{s.nom}</a>)}</div></nav>;
}
export default function Energies() {
  useAncre();
  const src = useIndex(() => [...ORDRE.map(k => D.energies.find(s => s.cle === k)).filter(Boolean), ...D.energies.filter(s => !ORDRE.includes(s.cle))]);
  if (!src.length) return <p className="empty">Les données des énergies n’ont pas pu être chargées. Rechargez la page.</p>;
  const raf = src.some(s => s.cle === "raffines"), nombre = NOMBRES[src.length] || String(src.length);
  const COMMERCE = { petrole: raf ? ["brut"] : ["brut", "raffines"], raffines: ["raffines"], gaz: ["gaz", "gnl"], charbon: ["charbon"], nucleaire: ["uranium"], electricite: ["elec"], ammoniac: ["ammoniac"] };
  const refs = [...new Set(src.flatMap(s => [...(s.indicateurs || []), ...(s.enjeux || [])]).flatMap(x => { const p = String(x).split("|"); return p.length > 1 && p.at(-1) ? p.at(-1).split(" / ").map(r => r.trim()) : []; }))].sort((a, b) => a.localeCompare(b, "fr"));
  return <>
    <Tete droite={<Courants n={6} choisir />}>
      <Titre>{`${nombre} sources, un seul système`}</Titre>
      <p className="lede">Du baril saoudien au panneau solaire chinois, chaque source d’énergie a sa géographie : qui produit, qui exporte, qui détient les réserves — et où se nouent les dépendances. Cette page compare {nombre.toLowerCase()} grandes filières et vecteurs, leur concentration et les enjeux qui les traversent.</p>
      <p className="caveat">Ordres de grandeur indicatifs : voir <a href="methode.html">Méthode</a></p>
    </Tete>
    <section aria-labelledby="ov-h">
      <Section id="ov-h" note={`Production mondiale · ${src[0].annee ?? ""}`}>Vue d’ensemble</Section>
      <div className="ov">{src.map(s => { const st = stats(s); return <a key={s.cle} className="src-card" href={"#" + s.cle} style={{ "--c": couleur(s.cle) }}>
        <span className="sc-name">{s.nom}</span>
        <span className="sc-val">{fmt(s.production, s.production < 100 ? 1 : 0)}<small>{s.unite}</small></span>
        <span className="conc" role="img" aria-label={`Part des trois premiers producteurs : ${fmt(st.somme, 0)} %`}>{st.top3.map((v, i) => <i key={i} style={{ width: `${v.toFixed(1)}%` }} />)}</span>
        <span className="sc-foot"><span>1er : {nomPays(st.top)}</span><b>{fmt(st.top1, 0)} %</b></span>
      </a>; })}</div>
      <p className="src-note">Barre : part cumulée des trois premiers producteurs dans la production mondiale.</p>
    </section>
    <div className="rapport">
      <Raccourcis src={src} />
      <div>{src.map(s => <Fragment key={s.cle}><Fiche s={s} commerce={fluxSet() && COMMERCE[s.cle]} /></Fragment>)}</div>
    </div>
    <section className="refs"><Section note={`${refs.length} références`}>Sources citées</Section>
      <div className="card"><ul className="sources-list">{refs.map(r => <li key={r}>{r}</li>)}</ul>
        <p className="trade-note">Valeurs arrondies, année de référence {src[0].annee ?? "2023"}. Les parts sont calculées à partir des producteurs listés et de la production mondiale indiquée. Détails dans la page <a href="methode.html">Méthode</a>.</p></div></section>
  </>;
}
