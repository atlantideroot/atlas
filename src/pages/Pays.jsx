/* global ISO_NUM */
import { useEffect, useRef, useState } from "react";
import { COLORS, D, TEXTES_REDIGES, VIDE, couleur, enParts, ficheUrl, fluxSet, fmt, fmtMd, net, nomPays, paysUrl, premiers, srcLabel, tradeIndex } from "../lib/donnees.js";
import { chargerLib } from "../lib/charger.js";
import { Barres, Courbe, Fleche, Kpi, Mix, Note, Puce, Section, Titre, useIndex } from "../composants/base.jsx";
import { Tete } from "../composants/Habillage.jsx";
import { Courants } from "../composants/Courants.jsx";
import { ActusLiees } from "../composants/Actus.jsx";
import { suivreTheme, teinte } from "../lib/theme.js";

const region = k => fluxSet()?.geo[k]?.[3] || fluxSet("mat")?.geo[k]?.[3] || "";
const VEDETTES = ["USA", "CHN", "RUS", "SAU", "FRA", "DEU", "IND", "JPN", "NOR", "QAT", "AUS", "BRA"];
export const Solde = ({ v, sep = " " }) => <span className={"net " + (v >= 0 ? "exp" : "imp")}>{v >= 0 ? "Exportateur net" : "Importateur net"}{sep}{fmtMd(Math.abs(v))}</span>;

function Annuaire() {
  const T = useIndex(() => tradeIndex()), P = D.profils;
  const tous = useIndex(() => [...new Set([...Object.keys(fluxSet()?.geo || {}), ...Object.keys(P), ...Object.keys(fluxSet("mat")?.geo || {})])].map(k => { const r = T.idx[k] || VIDE; return { iso: k, nom: nomPays(k), region: region(k), exp: r.exp, imp: r.imp, net: r.exp - r.imp, prof: !!P[k] }; }));
  const [q, poserQ] = useState(""), [reg, poserReg] = useState(""), [prof, poserProf] = useState(false), [[k, s], trier] = useState(["exp", -1]);
  const maxAbs = Math.max(...tous.map(r => Math.abs(r.net)), 1), t = net(q.trim());
  const l = tous.filter(r => (!t || net(r.nom).includes(t) || r.iso.toLowerCase() === t) && (!reg || r.region === reg) && (!prof || r.prof)).sort((a, b) => typeof a[k] === "string" ? s * a[k].localeCompare(b[k], "fr") : s * (a[k] - b[k]));
  const th = (c, l, p) => <th key={c} scope="col" aria-sort={k === c ? s > 0 ? "ascending" : "descending" : "none"} {...p}><button type="button" onClick={() => trier([c, k === c ? -s : c === "nom" || c === "region" ? 1 : -1])}>{l}</button></th>;
  return <>
    <Tete droite={<Courants />}><Titre>Chaque pays, son bilan</Titre><p className="lede">Production, consommation, mix, dépendances et partenaires commerciaux de {tous.length} pays. Ceux qui ont un profil détaillé sont signalés ; les autres affichent leurs échanges.</p></Tete>
    <Section note={`${Object.keys(P).length} pays`}>Profils détaillés</Section>
    <div className="vedettes">{VEDETTES.filter(x => P[x]).map(x => { const d = P[x].chiffres?.dependance_pct; return <a key={x} className="fcard" href={paysUrl(x)}><h3>{P[x].nom}</h3><p>{P[x].resume}</p><Mix mix={P[x].mix_primaire} legende={false} />{d != null && <span className="dep">{d < 0 ? `Exportateur net, ${fmt(-d, 0)} %` : `Dépendance ${fmt(d, 0)} %`}</span>}</a>; })}</div>
    <Section note={`Échanges d’énergie ${fluxSet()?.meta.annee ?? ""}`}>Tous les pays</Section>
    <div className="toolbar"><input className="field" type="search" placeholder="Filtrer par nom ou code…" aria-label="Filtrer les pays" value={q} onChange={e => poserQ(e.target.value)} />
      <div className="chips"><Puce on={!reg} onClick={() => poserReg("")}>Toutes régions</Puce>{[...new Set(tous.map(r => r.region).filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr")).map(r => <Puce key={r} on={reg === r} onClick={() => poserReg(r)}>{r}</Puce>)}<Puce on={prof} onClick={() => poserProf(!prof)}>Profil détaillé</Puce></div></div>
    <div className="table-wrap"><table className="data"><thead><tr>{th("nom", "Pays")}{th("region", "Région")}{th("exp", "Exportations", { className: "num" })}{th("imp", "Importations", { className: "num" })}{th("net", "Solde", { className: "num" })}<th scope="col">Balance</th></tr></thead>
      <tbody>{l.map(r => <tr key={r.iso}><td><a href={paysUrl(r.iso)}>{r.nom}</a> <span className="sub">{r.iso}</span>{r.prof && <span className="tag accent">profil</span>}</td><td className="muted">{r.region}</td><td className="num">{r.exp ? fmtMd(r.exp) : "—"}</td><td className="num">{r.imp ? fmtMd(r.imp) : "—"}</td>
        <td className={"num " + (r.net >= 0 ? "pos" : "neg")}>{r.net >= 0 ? "+" : "−"}{fmtMd(Math.abs(r.net))}</td><td><div className="balance" aria-hidden="true"><i className="l" style={{ width: `${r.net < 0 ? 100 * -r.net / maxAbs : 0}%` }} /><i className="r" style={{ width: `${r.net > 0 ? 100 * r.net / maxAbs : 0}%` }} /></div></td></tr>)}
        {!l.length && <tr><td colSpan={6} className="vide">Aucun pays ne correspond. Essayez un autre nom ou une autre région.</td></tr>}</tbody></table></div>
  </>;
}

const partenaires = (o, c) => { const l = premiers(o, 8); return l.length ? <Barres rows={l.map(([x, v]) => ({ label: nomPays(x), value: v, href: paysUrl(x), color: c, display: fmtMd(v) }))} /> : <p className="faint">Aucun flux recensé.</p>; };
const Echange = ({ titre, quoi, partenaires: t, o, c, matiere }) => <div className="card"><p className="card-title">{titre}</p>
  {matiere ? <Barres rows={premiers(quoi, 8).map(([x, v]) => ({ label: srcLabel(x), value: v, href: ficheUrl(x), color: couleur(x), display: fmtMd(v) }))} /> : <Mix mix={enParts(quoi)} commerce liens />}
  <p className="card-title suite-t">{t}</p>{partenaires(o, c)}</div>;
function Commerce({ r, mat }) {
  const u = mat ? "matériau" : "source", nm = new Set([...Object.keys(r.expBy), ...Object.keys(r.impBy)]).size;
  return <><div className="kpis"><Kpi v={r.exp} f={fmtMd} cls="up">Exportations</Kpi><Kpi v={r.imp} f={fmtMd} cls="down">Importations</Kpi>{mat && <Kpi v={nm} d={0}>{nm > 1 ? "Matériaux échangés" : "Matériau échangé"}</Kpi>}<Kpi v={Object.keys(r.toP).length + Object.keys(r.fromP).length} d={0}>Partenaires recensés</Kpi></div>
    <div className="grid c2">{r.exp > 0 && <Echange titre={`Exportations par ${u}`} quoi={r.expBy} partenaires="Principales destinations" o={r.toP} c={COLORS.export} matiere={mat} />}{r.imp > 0 && <Echange titre={`Importations par ${u}`} quoi={r.impBy} partenaires="Principaux fournisseurs" o={r.fromP} c={COLORS.import} matiere={mat} />}</div></>;
}

const SITES = { nucleaire: ["Nucléaire", COLORS.nucleaire], gnl: ["GNL", COLORS.gnl], raffinerie: ["Raffinerie", COLORS.raffines], gisement: ["Gisement", COLORS.brut], gazoduc: ["Gazoduc", COLORS.gaz], oleoduc: ["Oléoduc", "var(--serie-fort)"], port: ["Port", "var(--neutre)"], mine: ["Mine", COLORS.charbon], hydro: ["Hydraulique", COLORS.hydro], centrale: ["Centrale", COLORS.elec] };
const typeSite = t => SITES[t] || [t, "var(--neutre)"];
/* Fond de carte : contours Natural Earth (domaine public), dessinés ici sans service extérieur */
let contours;
/* un contour qui franchit le 180e méridien (Russie, Fidji) est continué au-delà au lieu de traverser toute la carte */
const derouler = g => (g?.type === "Polygon" ? [g.coordinates] : g?.coordinates || []).forEach(p => p.forEach(a => { for (let i = 1; i < a.length; i++) { const d = a[i][0] - a[i - 1][0]; if (Math.abs(d) > 180) a[i] = [a[i][0] - 360 * Math.round(d / 360), a[i][1]]; }
  const tour = 360 * Math.round(a.reduce((n, x) => n + x[0], 0) / a.length / 360); if (tour) a.forEach((x, i) => { a[i] = [x[0] - tour, x[1]]; }); }));
const fondDeCarte = () => contours ||= fetch("assets/geo/pays-10m.json").then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(t => { const m = window.topojson.feature(t, t.objects.countries); m.features.forEach(f => derouler(f.geometry)); return m; }).catch(e => { contours = null; throw e; });
function CarteSites({ sites, nom, iso }) {
  const e = useRef(null), [echec, poser] = useState(false);
  useEffect(() => {
    let oublier;
    let m, mort = false;
    const dessiner = () => Promise.all([chargerLib("leaflet"), chargerLib("topojson")]).then(fondDeCarte).then(monde => {
      if (mort) return;
      const L = window.L, code = {}; for (const [k, v] of Object.entries(ISO_NUM)) code[v] = k;
      m = L.map(e.current, { scrollWheelZoom: false, minZoom: 2, maxZoom: 9 });
      m.fitBounds(sites.map(s => [s[2], s[3]]), { padding: [40, 40], maxZoom: 7 });
      m.attributionControl.setPrefix(false).addAttribution("Contours : Natural Earth");
      const style = f => ({ color: teinte("--rule-2"), weight: 1, fillColor: teinte(code[f.id] === iso ? "--terre" : "--surface-2"), fillOpacity: 1 });
      const fond = L.geoJSON(monde, { renderer: L.canvas({ padding: .5 }), smoothFactor: 1.2, style })
        .bindTooltip(l => { const k = code[l.feature.id]; return k ? nomPays(k) : l.feature.properties.name; }, { sticky: true, className: "nom-pays" }).addTo(m);
      oublier = suivreTheme(() => fond.setStyle(style));
      sites.forEach(([n, type, lat, lon]) => {
        const [lib, c] = typeSite(type), bulle = document.createElement("div"), b = document.createElement("b"); b.textContent = n; bulle.append(b, document.createElement("br"), lib);
        L.marker([lat, lon], { icon: L.divIcon({ className: "", html: `<div class="site-dot" style="--c:${c}"></div>`, iconSize: [12, 12], iconAnchor: [6, 6] }), title: n, alt: `${n}, ${lib}` }).addTo(m).bindPopup(bulle);
      });
    }).catch(() => mort || poser(true));
    /* les contours (1 Mo) ne sont demandés qu'à l'approche de la carte */
    const o = new IntersectionObserver(([x]) => { if (x.isIntersecting) { o.disconnect(); dessiner(); } }, { rootMargin: "400px" }); o.observe(e.current);
    return () => { mort = true; oublier?.(); o.disconnect(); m?.remove(); };
  }, []);
  return <div className="card">{echec ? <p className="empty">La carte n’a pas pu être chargée. Vérifiez votre connexion et rechargez la page.</p> : <div className="sitemap" ref={e} role="group" aria-label={`Carte des sites stratégiques de ${nom}`} />}
    <div className="site-legend">{[...new Set(sites.map(s => s[1]))].map(t => <span key={t} style={{ "--c": typeSite(t)[1] }}>{typeSite(t)[0]}</span>)}</div></div>;
}

function Profil({ k }) {
  const p = D.profils[k], c = p?.chiffres || {}, an = p?.annees || {}, nom = nomPays(k), r = useIndex(() => tradeIndex().idx[k] || VIDE), rm = useIndex(() => tradeIndex(null, "mat").idx[k] || VIDE);
  const E = r.exp + r.imp > 0, Mt = rm.exp + rm.imp > 0, dep = c.dependance_pct, FM = fluxSet("mat");
  useEffect(() => { document.title = `${nom} · L’Atlas`; }, []);
  const kpi = (v, u, l, d, a) => v != null && <Kpi v={v} unite={u} d={d}>{l}{a ? ` · ${a}` : ""}</Kpi>;
  const hc = (v, d, children) => v != null && <div className="hc"><b>{fmt(v, d)}</b><span>{children}</span></div>, F = ({ k, children }) => <a href={ficheUrl(k)}>{children}</a>, fin = an.reserves ? ` · fin ${an.reserves}` : "";
  return <>
    <Tete droite={<Courants pays={k} jeu={E ? "energie" : "mat"} />}>
      <nav className="crumbs" aria-label="Fil d’Ariane"><a href="pays.html">Pays</a> / {region(k) || nom}</nav>
      <Titre>{nom}</Titre>
      <p className="lede">{p ? p.resume : `Profil détaillé non encore rédigé. Les échanges ${E ? "d’énergie" : "de matériaux critiques"} recensés sont présentés ci-dessous.`}</p>
      <div className="actions"><a className="btn" href={`globe.html${!E && Mt ? "?mode=mat" : ""}#${k}`}>Voir sur le globe</a>{E && <Solde v={r.exp - r.imp} />}</div>
      {p && <p className="caveat">Analyse rédigée en {TEXTES_REDIGES}{p.annee && `, bilan ${an.bilan || p.annee}`}{an.production && an.production !== (an.bilan || p.annee) && `, production ${an.production}`}.</p>}
    </Tete>
    {p && <>
      <div className="kpis">
        {kpi(c.prod_ej, "EJ", "Production primaire", 1, an.bilan)}{kpi(c.conso_ej, "EJ", "Consommation primaire", 1, an.bilan)}
        {dep != null && <Kpi v={dep < 0 ? "+" + fmt(-dep, 0) : fmt(dep, 0)} unite="%" cls={dep < 0 ? "up" : "down"}>{dep < 0 ? "Excédent exporté" : "Dépendance aux importations"}{an.bilan && ` · ${an.bilan}`}</Kpi>}
        {kpi(c.elec_twh, "TWh", "Production d’électricité", 0, an.electricite)}{kpi(c.conso_gj_hab, "GJ", "Consommation par habitant", 0, an.bilan)}{kpi(c.co2_mt, "Mt", "Émissions de CO₂ (énergie)", 0, an.co2)}
      </div>
      <Section>Mix énergétique</Section>
      <div className="grid c2">
        <div className="card"><p className="card-title"><span>Énergie primaire</span><span>{an.bilan || p.annee}</span></p><Mix mix={p.mix_primaire} haut liens /><p className="card-title suite-t"><span>Production d’électricité</span><span>{an.electricite || p.annee}</span></p><Mix mix={p.mix_elec} haut liens /></div>
        <div className="card"><p className="card-title"><span>Consommation primaire</span><span>EJ</span></p><Courbe points={p.tendance} />
          <p className="card-title suite-t"><span>Hydrocarbures et charbon</span><span>{an.production && `production ${an.production}`}</span></p>
          <div className="hc-grid">{hc(c.petrole_prod_kbj, 0, <>kb/j de <F k="petrole">pétrole</F> produits</>)}{hc(c.gaz_prod_gm3, 1, <>Gm³ de <F k="gaz">gaz</F> produits</>)}{hc(c.charbon_prod_mt, 0, <>Mt de <F k="charbon">charbon</F> produites</>)}{hc(c.reserves_petrole_gb, 1, <>Gb de réserves de <F k="petrole">pétrole</F>{fin}</>)}{hc(c.reserves_gaz_tm3, 2, <>Tm³ de réserves de <F k="gaz">gaz</F>{fin}</>)}{hc(c.population_m, 1, "millions d’habitants")}</div></div>
      </div></>}
    {E && <><Section note={`${fluxSet().meta.annee} · estimations`}>Commerce d’énergie</Section><Commerce r={r} /></>}
    {Mt && <><Section note={`${FM.meta.annee ? FM.meta.annee + " · " : ""}UN Comtrade`}>Commerce de matériaux critiques</Section><Commerce r={rm} mat />
      <p className="src-note">Minerais, concentrés et métaux ; montants distincts du commerce d’énergie, jamais additionnés. {FM.meta.avertissement} <a href={`globe.html?mode=mat#${k}`}>Voir sur le globe <Fleche /></a></p></>}
    {p?.sites?.length > 0 && <><Section>Sites stratégiques</Section><CarteSites sites={p.sites} nom={nom} iso={k} /></>}
    <ActusLiees genre="pays" cle={k} titre={`${nom} dans l’actualité`} />
    {p && <div className="grid c2 textes">{p.infrastructures?.length > 0 && <section><Section>Infrastructures</Section><div className="notes">{p.infrastructures.map(s => <Note key={s} texte={s} c={COLORS.gaz} />)}</div></section>}{p.enjeux?.length > 0 && <section><Section>Enjeux et risques</Section><div className="notes">{p.enjeux.map(s => <Note key={s} texte={s} c={COLORS.danger} />)}</div></section>}</div>}
    {p?.sources?.length > 0 && <><Section>Sources</Section><ul className="sources-list">{p.sources.map(s => <li key={s}>{s}</li>)}</ul></>}
  </>;
}
export default function Pays() {
  const k = (new URLSearchParams(location.search).get("c") || "").toUpperCase();
  return k && (D.profils[k] || fluxSet()?.geo[k] || fluxSet("mat")?.geo[k]) ? <Profil k={k} /> : <Annuaire />;
}
