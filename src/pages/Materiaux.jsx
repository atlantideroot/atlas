import { useEffect, useMemo, useRef, useState } from "react";
import { D, RISK_COLORS, RISK_LABELS, aProfil, classement, couleur, couleurRisque, deux, doux, fluxSet, fmt, fmtMd, hhi, net, nomPays, paysUrl, risqueHHI } from "../lib/donnees.js";
import { Barres, Fleche, Kpi, Note, Puce, Risque, Section, Titre } from "../composants/base.jsx";
import { Tete } from "../composants/Habillage.jsx";
import { Courants } from "../composants/Courants.jsx";
import { ActusLiees } from "../composants/Actus.jsx";
import { Carte, Indicateurs, Origine, rangs } from "./Energies.jsx";

/* ---------- Mots justes pour les phrases d'alerte ---------- */
const SUJETS = {
  CHN: "La Chine", ZAF: "L’Afrique du Sud", RUS: "La Russie", IDN: "L’Indonésie", COD: "La RD Congo", AUS: "L’Australie", KAZ: "Le Kazakhstan", CHL: "Le Chili", USA: "Les États-Unis", GAB: "Le Gabon", JPN: "Le Japon",
  BRA: "Le Brésil", GIN: "La Guinée", TUR: "La Turquie", MNG: "La Mongolie", MMR: "La Birmanie", RWA: "Le Rwanda", BOL: "La Bolivie", MOZ: "Le Mozambique", IND: "L’Inde", PER: "Le Pérou", CAN: "Le Canada", NOR: "La Norvège",
  MYS: "La Malaisie", KOR: "La Corée du Sud", PHL: "Les Philippines", ARE: "Les Émirats arabes unis", NLD: "Les Pays-Bas", TJK: "Le Tadjikistan", NGA: "Le Nigéria", MEX: "Le Mexique", FIN: "La Finlande", ZWE: "Le Zimbabwe"
};
const PLURIEL = new Set(["USA", "PHL", "ARE", "NLD"]), sujet = iso => SUJETS[iso] || nomPays(iso);
const DU = {
  lithium: "du lithium mondial", cobalt: "du cobalt mondial", nickel: "du nickel mondial", cuivre: "du cuivre mondial", graphite: "du graphite mondial", "terres-rares": "des terres rares mondiales", gallium: "du gallium mondial",
  germanium: "du germanium mondial", uranium: "de l’uranium mondial", manganese: "du manganèse mondial", silicium: "du polysilicium mondial", platine: "du platine mondial", vanadium: "du vanadium mondial", tungstene: "du tungstène mondial",
  antimoine: "de l’antimoine mondial", magnesium: "du magnésium mondial", aluminium: "de l’aluminium mondial", etain: "de l’étain mondial", fluorine: "de la fluorine mondiale", titane: "du titane mondial",
  niobium: "du niobium mondial", tantale: "du tantale mondial", chrome: "du chrome mondial", fer: "du minerai de fer mondial", or: "de l’or mondial"
};
const du = m => DU[m.cle] || "de l’offre mondiale de " + m.nom.toLowerCase();
const PRODUIT = ["produit", "produisent"], VERBE = { uranium: ["enrichit", "enrichissent"], silicium: PRODUIT, "terres-rares": ["sépare", "séparent"], magnesium: PRODUIT, aluminium: PRODUIT, titane: PRODUIT, chrome: PRODUIT, fer: PRODUIT, niobium: ["transforme", "transforment"], fluorine: ["transforme", "transforment"] };
const verbe = (m, iso) => (VERBE[m.cle] || ["raffine", "raffinent"])[+PLURIEL.has(iso)], extrait = iso => PLURIEL.has(iso) ? "extraient" : "extrait";
const ETAPE = {
  uranium: "Conversion / enrichissement", silicium: "Polysilicium", "terres-rares": "Séparation / raffinage", aluminium: "Aluminium primaire (fonderie)", titane: "Éponge de titane", chrome: "Ferrochrome",
  magnesium: "Magnésium métal", etain: "Étain affiné", niobium: "Ferroniobium et oxydes", antimoine: "Raffinage (métal, trioxyde)", fluorine: "Transformation (acide fluorhydrique)", tantale: "Raffinage (poudres, oxydes)", fer: "Acier brut"
};
const EXTRACTION = {
  aluminium: "Extraction de bauxite", chrome: "Extraction de chromite", titane: "Extraction (ilménite, rutile)", magnesium: "Extraction (magnésite)", niobium: "Extraction (pyrochlore)", tantale: "Extraction (coltan)", etain: "Extraction (cassitérite)", fer: "Extraction de minerai de fer"
};
const pct = v => `${fmt(v, 0)} %`, top3 = l => (l || []).slice(0, 3).reduce((s, r) => s + r[1], 0), hhiDe = l => hhi((l || []).map(r => r[1]));
const LienPays = ({ iso }) => aProfil(iso) ? <a href={paysUrl(iso)}>{nomPays(iso)}</a> : nomPays(iso);
/* flux_materiaux.js ; l'uranium est suivi avec l'énergie */
function commerce(m, sens) {
  const F = fluxSet("mat");
  if (m.cle === "uranium") return fluxSet() ? { ...classement(["uranium"], "energie", sens), annee: fluxSet().meta.annee } : null;
  return F?.sources.some(s => s[0] === m.cle) ? { ...classement([m.cle], "mat", sens), annee: F.meta.annee ?? "" } : null;
}

function Verrou({ m }) {
  const [ex, exv] = m.ex, [rf, rfv] = m.rf, B = ({ t, calme, children }) => <div className={"callout" + (calme ? " calm" : "")}><p>{children}</p><small>{t}</small></div>, N = ({ v }) => <span className="num">{pct(v)}</span>;
  if (!rf) return exv >= 60 ? <B t="Goulet d’étranglement à l’extraction">{sujet(ex)} {extrait(ex)} <N v={exv} /> {du(m)}.</B> : <B calme t="Extraction plus répartie">Premier extracteur : {nomPays(ex)} ({pct(exv)}). Pas de données de transformation suivies pour ce matériau.</B>;
  if (ex && ex === rf) return <B t="Double verrou, extraction et transformation">{sujet(rf)} {extrait(rf)} <N v={exv} /> et {verbe(m, rf)} <N v={rfv} /> {du(m)}.</B>;
  if (rfv >= 60) return <B t="Goulet d’étranglement à la transformation">{sujet(rf)} {verbe(m, rf)} <N v={rfv} /> {du(m)}.</B>;
  return <B calme t="Chaîne plus répartie">Extraction : {nomPays(ex)} ({pct(exv)}) ; transformation : {nomPays(rf)} ({pct(rfv)}). Aucun pays ne contrôle seul les deux étapes.</B>;
}
/* calculés à partir de la fiche : ils suivent les mises à jour automatiques */
function indicateurs(m, exp) {
  const o = m.origine || {}, hx = hhiDe(m.extraction), out = [[`Les trois premiers pays assurent ${pct(top3(m.extraction))} de l’extraction mondiale ; indice de concentration HHI ≈ ${fmt(hx, 0)} (${RISK_LABELS[risqueHHI(hx) - 1].toLowerCase()}).`, o.extraction]];
  if (m.raffinage?.length) { const hr = hhiDe(m.raffinage); out.push([`La transformation est ${hr > hx * 1.1 ? "plus concentrée" : hr < hx * .9 ? "moins concentrée" : "aussi concentrée"} que l’extraction : ${nomPays(m.rf[0])} en assure ${pct(m.rf[1])}, les trois premiers ${pct(top3(m.raffinage))} (HHI ≈ ${fmt(hr, 0)}).`, o.raffinage]); }
  if (m.reserves?.length) { const [r, v] = m.reserves[0]; out.push([r === m.ex[0] ? `${nomPays(r)} détient aussi les premières réserves connues (${pct(v)}) : la position du premier extracteur est durable.` : `Premières réserves connues : ${nomPays(r)} (${pct(v)}), alors que le premier extracteur est ${nomPays(m.ex[0])} : l’offre pourrait se déplacer.`, o.reserves]); }
  if (exp?.list.length && exp.total) { const [e, v] = exp.list[0]; out.push([`Premier exportateur : ${nomPays(e)}, ${fmtMd(v)} sur ${fmtMd(exp.total)} d’échanges suivis (${pct(100 * v / exp.total)}).`, `UN Comtrade · ${exp.annee}`]); }
  return out;
}
function Fiche({ M, m, ouvrir }) {
  const i = M.indexOf(m), n = M.length, av = M[(i - 1 + n) % n], ap = M[(i + 1) % n], c = couleur(m.cle), exp = commerce(m, "exp"), imp = commerce(m, "imp");
  return <article className="src-sec fiche" key={m.cle} style={{ "--c": c }} aria-labelledby="ficheTitre">
    <div className="fiche-top"><h2 className="sec" id="ficheTitre"><span className="sym" aria-hidden="true">{m.symbole}</span>{m.nom}</h2>
      <div className="fiche-nav"><button type="button" onClick={() => ouvrir(av.cle)} aria-label={`Matériau précédent : ${av.nom}`}><Fleche d="gauche" /> {av.symbole}</button><button type="button" onClick={() => ouvrir(ap.cle)} aria-label={`Matériau suivant : ${ap.nom}`}>{ap.symbole} <Fleche /></button></div></div>
    <p className="usage"><b>Usages</b>{m.usage}</p>
    {m.resume && <p className="resume">{m.resume}</p>}
    <div className="kpis">
      <Kpi v={m.production} d={m.production < 10 ? 1 : 0} unite={m.unite}>Production mondiale {m.annee}</Kpi>
      <Kpi v={m.ex[1]} d={0} unite="%">Part du premier extracteur · <LienPays iso={m.ex[0]} /></Kpi>
      <Kpi v={top3(m.extraction)} d={0} unite="%">Concentration du top 3 · {(m.extraction || []).slice(0, 3).map(r => nomPays(r[0])).join(", ")}</Kpi>
      <Kpi v={m.rf[0] ? m.rf[1] : "—"} d={0} unite={m.rf[0] && "%"} cls={m.rf[1] >= 60 ? "hot" : ""}>{m.rf[0] ? <>Part du premier transformateur · <LienPays iso={m.rf[0]} /></> : "Transformation : données non suivies"}</Kpi>
      <Kpi v={<><Risque n={m.hhi_risque} /><em className="rn" style={{ color: `color-mix(in srgb, ${couleurRisque(m.hhi_risque)} 60%, var(--ink))` }}>{m.hhi_risque}/5</em></>}>Risque de concentration · {RISK_LABELS[m.hhi_risque - 1]}</Kpi>
    </div>
    <Verrou m={m} />
    <div className="grid c2">
      <Carte titre={EXTRACTION[m.cle] || "Extraction minière"} unite={`% offre mondiale · ${m.annee || ""}`}><Barres rows={rangs(m.extraction, c, "", pct)} /><Origine o={m.origine} k="extraction" /></Carte>
      <Carte titre={ETAPE[m.cle] || "Raffinage / transformation"} unite="% offre mondiale">{m.raffinage?.length ? <><Barres rows={rangs(m.raffinage, c, "", pct)} /><Origine o={m.origine} k="raffinage" /></> : <p className="faint">Pas de données de transformation suivies pour ce matériau.</p>}</Carte>
      {exp?.list.length > 0 && <Carte titre="Principaux exportateurs" unite={`Md$ · ${exp.annee}`}><Barres rows={rangs(exp.list, c, "", fmtMd)} /><p className="src-note">Source : UN Comtrade · somme des flux bilatéraux suivis</p></Carte>}
      {imp?.list.length > 0 && <Carte titre="Principaux importateurs" unite={`Md$ · ${imp.annee}`}><Barres rows={rangs(imp.list, c, "", fmtMd)} />
        <div className="trade-foot"><p className="trade-note">Source : UN Comtrade · somme des flux bilatéraux suivis. Ordres de grandeur : voir <a href="methode.html">Méthode</a>.</p><a href={m.cle === "uranium" ? "index.html?src=uranium" : `index.html?mode=mat&src=${encodeURIComponent(m.cle)}`}>Voir sur le globe <Fleche /></a></div></Carte>}
      {m.reserves?.length > 0 && <Carte titre="Réserves connues" unite="% réserves mondiales"><Barres rows={rangs(m.reserves, c, "", pct)} /><Origine o={m.origine} k="reserves" /><p className="sub-note">La géologie est plus diversifiée que la production : les réserves indiquent où l’offre pourrait se déplacer.</p></Carte>}
    </div>
    <Indicateurs l={indicateurs(m, exp)} />
    {m.enjeux?.length > 0 && <><h3 className="sub-h">Enjeux</h3><div className="enjeux">{m.enjeux.map(e => <Note key={e} texte={e} c={c} />)}</div></>}
    <ActusLiees genre="materiau" cle={m.cle} titre={`${m.nom} dans l’actualité`} />
  </article>;
}

const CLES = { nom: m => m.nom, prod: m => m.production, ex: m => m.ex[1], rf: m => m.rf[1], risk: m => m.hhi_risque * 1000 + m.rf[1] };
function Comparatif({ l, choisi, ouvrir, unites }) {
  const [[k, s], trier] = useState(["rf", -1]);
  const tri = [...l].sort((a, b) => { const x = CLES[k](a), y = CLES[k](b); return (typeof x === "string" ? x.localeCompare(y, "fr") : x - y) * s; });
  const th = (c, l, p) => <th key={c} scope="col" aria-sort={k === c ? s > 0 ? "ascending" : "descending" : "none"} {...p}><button type="button" onClick={() => trier([c, k === c ? -s : c === "nom" ? 1 : -1])}>{l}</button></th>;
  const Part = ({ p: [c, v] }) => c ? <td className={"part" + (v > 50 ? " hot" : "")}><span className="pays">{nomPays(c)}</span>{pct(v)}</td> : <td className="faint">—</td>;
  return <><div className="table-wrap"><table className="data"><thead><tr>{th("nom", "Matériau")}<th scope="col" className="usage">Usage</th>{th("prod", "Production", { className: "num" })}{th("ex", "1er extracteur")}{th("rf", "1er raffineur")}{th("risk", "Risque")}</tr></thead>
    <tbody>{tri.map(m => <tr key={m.cle} aria-current={m.cle === choisi || undefined} style={{ "--rc": couleurRisque(m.hhi_risque) }} onClick={e => { e.preventDefault(); ouvrir(m.cle); }}>
      <td><a href={"#" + m.cle} className="matname"><span className="sym">{m.symbole}</span>{m.nom}</a></td><td className="usage">{m.usage}</td>
      <td className="num">{fmt(m.production, m.production < 10 ? 1 : 0)}<span className="unit">{m.unite}</span></td><Part p={m.ex} /><Part p={m.rf} />
      <td className="ris"><Risque n={m.hhi_risque} /> <span className="faint">{m.hhi_risque}/5</span></td></tr>)}
      {!tri.length && <tr><td colSpan={6} className="vide">Aucun matériau ne correspond. Effacez la recherche ou le filtre de risque.</td></tr>}</tbody></table></div>
    <p className="tbl-foot">Cellule rouge : part supérieure à 50 % de l’offre mondiale. Les productions sont exprimées dans des unités différentes ({unites}) et ne sont comparables qu’à unité égale.</p></>;
}
export default function Materiaux() {
  const M = useMemo(() => D.materiaux.map(m => { const ex = m.extraction?.[0] || [null, 0], rf = m.raffinage?.[0] || [null, 0]; return { ...m, ex, rf, cherche: net([m.nom, m.symbole, m.usage, m.cle, ...(m.extraction || []).concat(m.raffinage || []).map(([c]) => nomPays(c))].join(" ")) }; }), []);
  const n = M.length, depart = decodeURIComponent(location.hash.slice(1)), fiche = useRef(null);
  const [cle, poserCle] = useState(() => M.some(m => m.cle === depart) ? depart : [...M].sort((a, b) => b.rf[1] - a.rf[1])[0]?.cle), [risque, poserR] = useState(0), [q, poserQ] = useState("");
  const vers = b => requestAnimationFrame(() => fiche.current?.scrollIntoView({ behavior: b, block: "start" }));
  const ouvrir = k => { poserCle(k); history.replaceState(null, "", "#" + k); vers(doux); };
  useEffect(() => {
    if (depart && cle === depart) vers("auto");
    const h = () => { const k = decodeURIComponent(location.hash.slice(1)); if (M.some(m => m.cle === k)) { poserCle(k); vers(doux); } };
    addEventListener("hashchange", h); return () => removeEventListener("hashchange", h);
  }, []);
  if (!n) return <p className="empty">Les données des matériaux n’ont pas pu être chargées. Rechargez la page.</p>;
  const raff = M.filter(m => m.rf[0]), chn = M.filter(m => m.rf[0] === "CHN").length, moy = raff.reduce((s, m) => s + m.rf[1], 0) / (raff.length || 1), t = net(q.trim());
  const vus = M.filter(m => (!risque || m.hhi_risque === risque) && (!t || m.cherche.includes(t))), tete = m => m.rf[0] ? m.rf : m.ex;
  return <>
    <Tete droite={<Courants jeu="mat" n={6} choisir />}>
      <Titre>Sous la transition, la mine</Titre>
      <p className="lede">Batteries, aimants, réseaux, panneaux solaires : la décarbonation repose sur une poignée de métaux dont l’extraction — et plus encore la transformation — se concentre dans quelques pays. {n} matériaux critiques, leur géographie et leurs points de rupture.</p>
      <p className="caveat">Parts de marché indicatives ({Math.max(...M.map(m => m.annee || 0))}) : voir <a href="methode.html">Méthode</a></p>
    </Tete>
    <section className="insight" aria-label="Synthèse">
      <p className="insight-line">La Chine arrive en tête du raffinage pour <b>{chn} matériaux sur {raff.length}</b>{"\u00a0"}; en moyenne, le premier pays transformateur détient <b>{pct(moy)}</b> du marché mondial.</p>
      <div className="kpis">
        <Kpi v={chn} unite={`/ ${raff.length}`} cls="hot">matériaux raffinés d’abord en Chine</Kpi>
        <Kpi v={moy} d={0} unite="%">part moyenne du 1er raffineur</Kpi>
        <Kpi v={M.filter(m => m.rf[1] > 50 || m.ex[1] > 50).length} unite={`/ ${n}`}>avec un pays au-delà de 50 %</Kpi>
        <Kpi v={M.filter(m => m.ex[0] && m.ex[0] === m.rf[0]).length} unite={`/ ${n}`}>même pays en tête de l’extraction et du raffinage</Kpi>
        <Kpi v={M.filter(m => m.hhi_risque >= 5).length} unite={`/ ${n}`} cls="hot">au niveau de risque critique (5/5)</Kpi>
      </div>
    </section>
    <Section note="Cliquer une case pour ouvrir la fiche">Tableau de concentration</Section>
    <div className="toolbar">
      <div className="chips" role="group" aria-label="Filtrer par niveau de risque"><Puce on={!risque} onClick={() => poserR(0)}>Tous</Puce>{[...new Set(M.map(m => m.hhi_risque))].sort((a, b) => b - a).map(l => <Puce key={l} on={risque === l} c={RISK_COLORS[l - 1]} onClick={() => poserR(l)}>{RISK_LABELS[l - 1]} · {l}/5</Puce>)}</div>
      <input className="field search" type="search" placeholder="Matériau, symbole, pays…" autoComplete="off" aria-label="Rechercher un matériau ou un pays" value={q} onChange={e => poserQ(e.target.value)} />
    </div>
    <div className="ptable">{vus.map(m => { const [p, v] = tete(m); return <button type="button" key={m.cle} className="el" style={{ "--rc": couleurRisque(m.hhi_risque) }} aria-current={m.cle === cle || undefined} onClick={() => ouvrir(m.cle)}
      aria-label={`${m.nom}, risque ${m.hhi_risque} sur 5, ${m.rf[0] ? "premier raffineur" : "premier extracteur"} ${nomPays(p)} ${pct(v)}`}>
      <span className="el-top"><Risque n={m.hhi_risque} /><span className="rk">{RISK_LABELS[m.hhi_risque - 1]}</span></span>
      <span className={"el-sym" + (m.symbole.length > 2 ? " long" : "")}>{m.symbole}</span><span className="el-nom" title={m.nom}>{m.nom}</span>
      <span className="el-ref"><span><em>{nomPays(p)}</em><b>{pct(v)}</b></span><span className="track"><i style={{ width: v + "%", "--c": "var(--rc)" }} /></span></span></button>; })}
      {!vus.length && <div className="empty">Aucun matériau ne correspond. Effacez la recherche ou le filtre de risque.</div>}</div>
    <p className="rlegend" role="status">{vus.length} matériaux sur {n}. Teinte : risque de concentration. Barre : part du premier raffineur, ou du premier extracteur à défaut.</p>
    <section id="fiche" ref={fiche} aria-live="polite"><Fiche M={M} m={M.find(m => m.cle === cle)} ouvrir={ouvrir} /></section>
    <Section note="Trier en cliquant un titre de colonne">Comparatif</Section>
    <Comparatif l={vus} choisi={cle} ouvrir={ouvrir} unites={[...new Set(M.map(m => m.unite).filter(Boolean))].join(", ")} />
  </>;
}
