import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { COLORS, D, RISK_COLORS, VIDE, aProfil, calme, couleur, dateFr, deux, dominant, doux, enParts, flowTotal, fluxSet, fmt, fmtMd, geoDe, net, nomPays, paysUrl, premiers, slug, srcLabel, tradeIndex } from "../lib/donnees.js";
import { chargerLib } from "../lib/charger.js";
import { useReleves } from "../lib/cours.js";
import { Barres, Croix, Fleche, Interrupteur, Lien, Mix, Photo, Puce, Risque, Segments, Titre, useIndex } from "../composants/base.jsx";
import { Aller } from "../composants/Habillage.jsx";
import { CarteActu, fil } from "../composants/Actus.jsx";
import { Courants } from "../composants/Courants.jsx";
import { Attente, Fond, PlusBas } from "../composants/Fond.jsx";
import { globeFlux } from "../globes/flux.js";
import { mobile } from "../globes/commun.js";
import { Solde } from "./Pays.jsx";

/* Deux modes, jamais additionnés : chacun a ses filtres, son seuil et son total. */
const MODES = {
  energie: { tag: "Énergie échangée", puces: "Sources d’énergie", rien: "Aucun flux recensé pour ces sources", note: "sources sélectionnées", max: 20, pas: .5, def: 2, balMax: 180, par: "source",
    lede: "Chaque arc relie un exportateur à un importateur. Son épaisseur suit la valeur échangée, sa couleur la source dominante. Toutes les sources sont additionnées." },
  mat: { tag: "Matériaux critiques échangés", puces: "Matériaux", rien: "Aucun flux recensé pour ces matériaux", note: "matériaux sélectionnés", max: 5, pas: .05, def: .5, balMax: 40, par: "matériau",
    lede: "Chaque arc relie un exportateur à un importateur de minerais, concentrés et métaux. Son épaisseur suit la valeur échangée, sa couleur le matériau dominant. Ces montants ne s’ajoutent pas à ceux de l’énergie." }
};
const clesDe = m => fluxSet(m)?.sources.map(s => s[0]) || [];
/* Rotation : active à l'arrivée ; si le lecteur la coupe, son choix est mémorisé. */
const rotationVoulue = () => { try { return localStorage.getItem("atlas-rotation") !== "0"; } catch { return true; } };
const detroits = () => [...D.pointsMajeurs, ...D.detroits].filter(p => p.type === "detroit");

/* Reclassement sur place : chaque pays glisse vers son nouveau rang, un montant changé reste marqué un instant. */
function Classement({ T, cle, onChoix }) {
  const e = useRef(null), avant = useRef(null);
  const l = Object.values(T.idx).filter(r => r[cle] > 0).sort((a, b) => b[cle] - a[cle]).slice(0, 15), max = l[0]?.[cle] || 1;
  useLayoutEffect(() => {
    const pos = {};
    e.current.querySelectorAll("[data-iso]").forEach(b => {
      const { iso, v } = b.dataset, o = avant.current?.[iso], y = b.offsetTop; pos[iso] = { y, v };
      if (!avant.current) return;
      if (o && o.v !== v) { b.classList.add("chg"); setTimeout(() => b.classList.remove("chg"), 1400); }
      const dy = o ? o.y - y : 14;
      if (!calme && dy) b.animate([{ transform: `translateY(${dy}px)`, opacity: o ? 1 : 0 }, { transform: "none", opacity: 1 }], { duration: 480, easing: "cubic-bezier(.16,1,.3,1)" });
    });
    avant.current = pos;
  }, [T, cle]);
  return <ol className="rank" ref={e}>{l.map((r, i) => <li key={r.iso}><button type="button" data-iso={r.iso} data-v={r[cle].toFixed(3)} onClick={() => onChoix(r.iso)}>
    <span className="i">{deux(i + 1)}</span><span className="n">{nomPays(r.iso)}</span><span className="v">{fmtMd(r[cle])}</span>
    <span className="track"><i style={{ width: `${(100 * r[cle] / max).toFixed(1)}%`, "--c": cle === "exp" ? COLORS.export : COLORS.import }} /></span></button></li>)}</ol>;
}
const Tetiere = ({ children, fermer }) => <div className="detail-head"><h2>{children}</h2><button type="button" className="close" onClick={fermer} aria-label="Fermer"><Croix /></button></div>;
function FichePays({ iso, T, M, choisir, fermer }) {
  const r = T.idx[iso] || VIDE, p = D.profils[iso];
  const part = (o, c) => <Barres onChoix={choisir} rows={premiers(o, 6).map(([k, v]) => ({ iso: k, label: nomPays(k), value: v, color: c, display: fmtMd(v) }))} />;
  return <div className="detail"><Tetiere fermer={fermer}>{nomPays(iso)}</Tetiere>
    <p className="detail-sub">{geoDe(iso)?.[3]} {r.exp + r.imp > 0 && <Solde v={r.exp - r.imp} />}</p>
    <div className="mini-kpis"><div className="e"><b>{fmtMd(r.exp)}</b><span>Exportations</span></div><div className="m"><b>{fmtMd(r.imp)}</b><span>Importations</span></div></div>
    {r.exp > 0 && <><div className="sub-title">Exportations par {M.par}</div><Mix mix={enParts(r.expBy)} commerce /></>}
    {r.imp > 0 && <><div className="sub-title">Importations par {M.par}</div><Mix mix={enParts(r.impBy)} commerce /></>}
    {!r.exp && !r.imp && <p className="faint small">{M.rien}.</p>}
    {r.exp > 0 && <><div className="sub-title">Principales destinations</div>{part(r.toP, COLORS.export)}</>}
    {r.imp > 0 && <><div className="sub-title">Principaux fournisseurs</div>{part(r.fromP, COLORS.import)}</>}
    {p && <p className="desc">{p.resume}</p>}
    {(p || r.exp + r.imp > 0) && <a className="btn" href={paysUrl(iso)}>{p ? "Profil énergétique complet" : "Fiche pays"} <Fleche /></a>}</div>;
}
const FicheDetroit = ({ d, fermer }) => <div className="detail"><Tetiere fermer={fermer}>{d.nom}</Tetiere>
  <p className="detail-sub"><span className="tag">Détroit ou canal</span> Risque <Risque n={d.risque || 3} /></p>
  {d.flux && <p className="flux">{d.flux}</p>}<p className="desc">{d.resume}</p>
  {d.sources?.length > 0 && <><div className="sub-title">Sources</div><ul className="sources-list">{d.sources.map(s => <li key={s}>{s}</li>)}</ul></>}
  <a className="btn ghost" href={"points-critiques.html#" + slug(d._nom || d.nom)}>Voir dans Points critiques <Fleche /></a></div>;

function Recherche({ mode, choisir }) {
  const noms = useMemo(() => Object.keys(fluxSet(mode)?.geo || {}).map(k => [nomPays(k), k]).sort((a, b) => a[0].localeCompare(b[0], "fr")), [mode]), [q, poser] = useState("");
  const aller = v => { const t = net(v.trim()); if (!t) return; const k = (noms.find(([n]) => net(n) === t) || noms.find(([n]) => net(n).startsWith(t)) || noms.find(([, i]) => i.toLowerCase() === t))?.[1]; if (k) { choisir(k); poser(""); document.activeElement?.blur(); } };
  return <div className="search-wrap"><label className="search-label" htmlFor="search">Trouver un pays</label>
    <input className="field" id="search" type="search" placeholder="France, Chili, Qatar…" autoComplete="off" list="paysList" value={q} onKeyDown={e => { if (e.key === "Enter") aller(q); }}
      onChange={e => { const v = e.target.value; poser(v); if (noms.some(([n]) => n === v)) aller(v); }} />
    <datalist id="paysList">{noms.map(([n, k]) => <option key={k} value={n} />)}</datalist></div>;
}
function Partage({ meta }) {
  const [msg, poser] = useState(""), copier = async () => { try { await navigator.clipboard.writeText(location.href); poser("Lien de la vue copié"); } catch { poser("Copiez l’adresse de la page"); } setTimeout(poser, 1800, ""); };
  return <button type="button" className="linkish partage" onClick={copier} title="Copier le lien de cette vue">{msg || `Copier le lien de cette vue${meta?.extraction ? ` (données au ${dateFr(meta.extraction)})` : ""}`}</button>;
}

function Fil() {
  const rail = useRef(null), [b, poser] = useState([true, false]);
  const l = useIndex(() => { return fil().liste.slice(0, 16); });
  const bornes = () => { const r = rail.current; poser([r.scrollLeft < 8, r.scrollLeft + r.clientWidth > r.scrollWidth - 8]); };
  useEffect(() => { if (l.length) bornes(); }, []);
  if (!l.length) return null;
  const quand = a => { const h = (Date.now() - a.ts) / 36e5; return h < 24 ? `il y a ${Math.max(1, Math.round(h))} h` : new Date(a.ts).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }); };
  const pas = d => rail.current.scrollBy({ left: d * rail.current.clientWidth * .85, behavior: doux });
  return <div className="thread" role="region" aria-label="Le Fil de l’Atlas : derniers articles">
    <a className="thread-tag" href="actualites.html"><b>Le Fil</b><span>de l’Atlas</span></a>
    <div className="thread-rail" ref={rail} tabIndex={0} onScroll={bornes}>{l.map(a => <article className="tcard" key={a.url}><Photo img={a.img} className="tcard-ph" petite /><div><p className="tcard-src">{a.source} · {quand(a)}</p><h2><Lien href={a.url} lang={a.langue || "fr"}>{a.titre}</Lien></h2></div></article>)}</div>
    <div className="thread-ctrl"><button type="button" className="fh-btn" disabled={b[0]} onClick={() => pas(-1)} aria-label="Articles précédents"><Fleche d="gauche" /></button><button type="button" className="fh-btn" disabled={b[1]} onClick={() => pas(1)} aria-label="Articles suivants"><Fleche /></button>
      <a className="thread-more" href="actualites.html">Toute l’actualité</a></div>
  </div>;
}

/* Texte dont les mots s'encrent au fil du défilement (d'après Lumen Index) ; les chiffres viennent des données */
function Manifeste() {
  const e = useRef(null);
  const mots = useIndex(() => {
    const S = fluxSet(), T = tradeIndex(), r = Object.values(T.idx), t = k => [...r].sort((a, b) => b[k] - a[k]), x = t("exp");
    return [["En"], [S.meta.annee + ","], [`${fmt(r.length, 0)} pays`, 1], ["se sont échangé"], [fmtMd(T.total), 1], ["d’énergie. Cinq d’entre eux"], [`(${x.slice(0, 5).map(p => nomPays(p.iso)).join(", ")})`], ["en ont fourni"], [`${fmt(100 * x.slice(0, 5).reduce((s, p) => s + p.exp, 0) / T.total, 0)} %.`, 1], ["Premier acheteur :"], [nomPays(t("imp")[0].iso) + ".", 1]]
      .flatMap(([m, f]) => f ? [[m, 1]] : m.split(" ").map(y => [y, 0]));
  });
  useEffect(() => {
    const l = [...e.current.children]; if (calme) { l.forEach(m => m.classList.add("on")); return; }
    let r = 0; const f = () => { r = 0; const b = e.current.getBoundingClientRect(), k = (innerHeight * .88 - b.top) / (innerHeight * .5) * l.length; l.forEach((m, i) => m.classList.toggle("on", i < k)); };
    const d = () => { r ||= requestAnimationFrame(f); }; f(); addEventListener("scroll", d, { passive: true }); return () => removeEventListener("scroll", d);
  }, []);
  return <section className="manifeste" aria-label="Les échanges en une phrase"><p ref={e}>{mots.map(([m, f], i) => <span key={i} className={f ? "chiffre" : ""}>{m} </span>)}</p></section>;
}
/* les n premiers articles dont les images diffèrent */
const distinctes = (l, n) => l.filter((a, i) => l.findIndex(b => b.img === a.img) === i).slice(0, n);
function Tuiles({ CH }) {
  const releves = useReleves(), [vise, viser] = useState(null), unes = useIndex(() => distinctes(fil().liste, 3));
  const l = useIndex(() => [...CH].sort((a, b) => b.risque - a.risque || a.nom.localeCompare(b.nom, "fr"))), lib = p => `${p.nom}, risque ${p.risque} sur 5`;
  return <section className="entrees" aria-labelledby="entreesT"><h2 id="entreesT" className="titre">Tout ce qui circule, au même endroit</h2><div className="tuiles">
    <article className="tuile t4"><h3><a href="energies.html">L’énergie, de pays à pays</a></h3><p>Des premiers exportateurs à leurs premiers clients, énergie par énergie. La largeur suit la valeur échangée.</p><Courants n={6} choisir /><Aller href="energies.html">Explorer les énergies</Aller></article>
    <article className="tuile t2"><h3><a href="prix.html">Les prix de référence</a></h3><p>Dernières valeurs publiées, quotidiennes ou mensuelles, avec leur variation depuis le relevé précédent.</p><ul className="cours">{releves?.length ? releves.map(c => <li key={c.nom} title={c.titre}><span>{c.nom}<small>{c.date}</small></span><b>{c.prix}</b><em className={c.sens}>{c.var}</em></li>) : <li>{releves ? "Prix indisponibles pour le moment." : "Chargement des prix…"}</li>}</ul><Aller href="prix.html">Voir tous les prix</Aller></article>
    <article className="tuile t2"><h3><a href="points-critiques.html">Les passages qui peuvent casser</a></h3><p>Du vert au rouge, l’exposition au risque de chaque passage maritime.</p>
      <div className="passages" onMouseLeave={() => viser(null)}>{l.map(p => <a key={p.nom} href={"points-critiques.html#" + slug(p._nom || p.nom)} aria-label={lib(p)} onMouseEnter={() => viser(p)} onFocus={() => viser(p)} onBlur={() => viser(null)}><i style={{ "--rc": RISK_COLORS[p.risque - 1] }} /></a>)}</div>
      <p className="passe-l">{vise ? lib(vise) : `${l.length} détroits et canaux, du plus au moins risqué`}</p><Aller href="points-critiques.html">Ouvrir la carte des risques</Aller></article>
    <article className="tuile t4"><h3><a href="materiaux.html">Les matériaux critiques</a></h3><p>Lithium, cuivre, terres rares : qui fournit les métaux de la transition, et à qui.</p><Courants jeu="mat" n={6} choisir /><Aller href="materiaux.html">Explorer les matériaux</Aller></article>
    {unes.length > 0 && <article className="tuile t6"><h3><a href="actualites.html">Dernières dépêches</a></h3><p>Organismes publics et médias spécialisés, relevés deux fois par jour.</p><div className="acards">{unes.map(a => <CarteActu key={a.url} a={a} />)}</div><Aller href="actualites.html">Lire toute l’actualité</Aller></article>}
  </div></section>;
}
function Feuille({ set, ouvrir }) {
  const S = fluxSet(set); if (!S?.flux.length) return null;
  const T = tradeIndex(null, set), l = Object.values(T.idx), mat = set === "mat", mix = {};
  for (const [, , p] of S.flux) for (const [k, v] of Object.entries(p)) mix[k] = (mix[k] || 0) + v;
  const pct = Object.fromEntries(Object.entries(enParts(mix)).filter(([, v]) => v >= 1)), corr = S.flux.map(([a, b, p]) => ({ a, b, v: flowTotal(p), k: dominant(p) })).sort((x, y) => y.v - x.v).slice(0, 6);
  const bars = (k, c) => <Barres onChoix={i => ouvrir(set, i)} rows={l.filter(r => r[k] > 0).sort((a, b) => b[k] - a[k]).slice(0, 5).map(r => ({ iso: r.iso, label: nomPays(r.iso), value: r[k], color: c, display: fmtMd(r[k]) }))} />;
  return <article className={"leaf " + set}><div className="leaf-top"><h3>{mat ? "Matériaux critiques" : "Énergie"}</h3><button type="button" className="linkish" onClick={() => ouvrir(set)}>Voir sur le globe</button></div>
    <p className="leaf-value">{fmtMd(T.total)}</p><p className="leaf-meta">échangés en {S.meta.annee} · {fmt(S.flux.length, 0)} flux bilatéraux · {fmt(l.length, 0)} pays{S.meta.extraction && ` · données au ${dateFr(S.meta.extraction)}`}</p>
    <div className="leaf-grid"><div><h4>Premiers exportateurs</h4>{bars("exp", COLORS.export)}</div><div><h4>Premiers importateurs</h4>{bars("imp", COLORS.import)}</div>
      <div><h4>Plus gros corridors</h4><ol className="corridors">{corr.map(c => <li key={c.a + c.b}><button type="button" title={srcLabel(c.k)} onClick={() => ouvrir(set, c.b)}>{nomPays(c.a)} → {nomPays(c.b)}</button><b>{fmtMd(c.v)}</b></li>)}</ol></div>
      <div><h4>{mat ? "Matériaux dominants" : "Sources dominantes"}</h4><Mix mix={pct} commerce /></div></div></article>;
}

/* disparaît au premier geste sur le globe, sans redessiner la page */
function Indice({ globe }) {
  const e = useRef(null);
  useEffect(() => { globe.current.addEventListener("pointerdown", () => e.current?.classList.add("gone"), { once: true }); }, []);
  return <div className="hint" ref={e} aria-hidden="true">Glisser pour tourner · molette pour zoomer · cliquer un pays ou un arc</div>;
}
/* le bas de page ne dépend pas des réglages du globe : il n'est dessiné qu'une fois */
const BasDePage = memo(({ CH, ouvrir }) => <>
  {fluxSet() && <Manifeste />}
  <Tuiles CH={CH} />
  <section className="bulletin" id="bulletin" aria-labelledby="bulletinT"><header className="bulletin-head"><h2 id="bulletinT" className="titre">Bulletin des échanges</h2><p>Énergie et matériaux critiques{fluxSet()?.meta.annee && ` en ${fluxSet().meta.annee}`}, d’après les déclarations douanières (UN Comtrade). Les deux totaux ne s’additionnent jamais.</p></header>
    <div className="ledger"><Feuille set="energie" ouvrir={ouvrir} /><Feuille set="mat" ouvrir={ouvrir} /></div></section>
</>);

export default function Accueil() {
  const CH = useIndex(detroits), qs = useIndex(() => new URLSearchParams(location.search)), aMat = !!fluxSet("mat")?.flux.length;
  const [mode, poserMode] = useState(() => aMat && (qs.get("mode") === "mat" || location.hash === "#mat") ? "mat" : "energie");
  const [srcs, poserSrcs] = useState(() => { const o = { energie: clesDe("energie"), mat: clesDe("mat") }, l = (qs.get("src") || "").split(",").filter(k => o[mode].includes(k)); return l.length ? { ...o, [mode]: l } : o; });
  const [seuils, poserSeuils] = useState({ energie: MODES.energie.def, mat: MODES.mat.def });
  const [iso, poserIso] = useState(() => { const h = location.hash.slice(1); return h !== "mat" && geoDe(h) ? h : null; }), [choke, poserChoke] = useState(null), [onglet, poserOnglet] = useState("exp");
  const [opt, poserOpt] = useState(() => ({ showChokes: true, balance: true, rotate: !iso && rotationVoulue() })), [ouvert, ouvrir] = useState(!mobile), [etat, poserEtat] = useState("attente");
  const M = MODES[mode], S = fluxSet(mode), cles = clesDe(mode), sel = srcs[mode], seuil = seuils[mode], tout = sel.length === cles.length;
  const T = useMemo(() => tradeIndex(sel, mode), [sel, mode]);
  const arcs = useMemo(() => (S?.flux || []).map(([a, b, parts, info]) => {
    const v = flowTotal(parts, sel), A = geoDe(a), B = geoDe(b); if (!v || v < seuil || !A || !B) return null;
    return { a, b, v, info, parts, dom: dominant(parts, sel), startLat: A[1], startLng: A[2], endLat: B[1], endLng: B[2], gap: Math.random() };
  }).filter(Boolean).sort((x, y) => x.v - y.v), [sel, mode, seuil]);
  const el = useRef(null), tip = useRef(null), globe = useRef(null), vif = useRef({});

  const tourner = r => poserOpt(o => ({ ...o, rotate: r }));
  const choisir = k => { poserIso(k); poserChoke(null); tourner(false); const g = geoDe(k); if (g) globe.current?.viser(g[1], g[2], 1.9, 2.8); };
  const choisirDetroit = d => { poserChoke(d); poserIso(null); tourner(false); globe.current?.viser(d.lat, d.lon, 1.6, 2.6); };
  /* on quitte une sélection : zoom d'origine et reprise de la rotation, sauf si le lecteur l'a coupée lui-même */
  const vider = () => { const { iso, choke } = vif.current; if (iso || choke) { globe.current?.depart(); tourner(rotationVoulue()); } poserIso(null); poserChoke(null); };
  vif.current = { iso, choke, choisir, choisirDetroit, vider, bulletin: (m, k) => { poserMode(m); scrollTo({ top: 0, behavior: doux }); k && geoDe(k) ? choisir(k) : vider(); } };
  const ouvrirBulletin = useCallback((...a) => vif.current.bulletin(...a), []);

  useEffect(() => {
    Promise.all([chargerLib("topojson"), chargerLib("globe")]).then(() => {
      const v = vif, g = globeFlux(el.current, tip.current, { CHOKES: CH, pret: poserEtat, choisir: k => v.current.choisir(k), choisirDetroit: d => v.current.choisirDetroit(d), vider: () => v.current.vider() });
      globe.current = g; if (qs.has("test")) window.__g = g;
      poserEtat(e => e === "attente" ? "monte" : e); if (vif.current.iso) vif.current.choisir(vif.current.iso);
    }).catch(e => { console.warn("Globe indisponible", e); poserEtat("echec"); });
    const echap = e => { if (e.key === "Escape" && !document.querySelector("dialog[open]")) vif.current.vider(); };
    /* un clic n'importe où désélectionne, sauf sur une commande, un lien ou le panneau de droite */
    let appui = [0, 0]; const bas = e => { appui = [e.clientX, e.clientY]; };
    const clic = e => {
      const { iso, choke } = vif.current;
      if (!iso && !choke || Math.hypot(e.clientX - appui[0], e.clientY - appui[1]) > 6 || e.composedPath().some(n => n.matches?.("a, button, input, select, label, dialog, [role=button], .hud-right"))) return;
      if (el.current.contains(e.target) && globe.current?.touche(e)) return;   // sur la sphère, le globe s'en charge
      setTimeout(() => { if (vif.current.iso === iso && vif.current.choke === choke) vif.current.vider(); }, 60);
    };
    addEventListener("keydown", echap); addEventListener("pointerdown", bas, true); addEventListener("click", clic);
    return () => { removeEventListener("keydown", echap); removeEventListener("pointerdown", bas, true); removeEventListener("click", clic); };
  }, []);
  useEffect(() => { globe.current?.regler({ arcs, T, sources: new Set(sel), balMax: M.balMax, rien: M.rien, selected: iso, choke, ...opt }); }, [arcs, T, iso, choke, opt, etat]);
  useEffect(() => {
    const p = new URLSearchParams(); if (mode === "mat") p.set("mode", "mat"); if (!tout) p.set("src", sel.join(",")); if (qs.has("test")) p.set("test", "1");
    const q = p.toString().replace(/%2C/g, ","); history.replaceState(null, "", location.pathname + (q ? "?" + q : "") + (iso ? "#" + iso : ""));
  }, [mode, sel, iso]);

  const basculer = k => { const n = tout ? [k] : sel.includes(k) ? sel.filter(x => x !== k) : [...sel, k]; poserSrcs({ ...srcs, [mode]: n.length ? n : cles }); };
  const recherche = <Recherche mode={mode} choisir={choisir} />;
  const regler = k => v => poserOpt({ ...opt, [k]: v });
  return <>
    <section className={"stage mode-" + mode} aria-label="Globe des échanges">
      <Fond micro />
      <div id="globe" ref={el} role="application" aria-label={mode === "mat" ? "Globe interactif des flux de matériaux critiques entre pays" : "Globe interactif des flux d’énergie entre pays"} onMouseLeave={() => { tip.current.hidden = true; }} />
      <Attente etat={etat === "monte" ? "attente" : etat} />
      <aside className="hud hud-left" aria-label="Présentation et filtres">
        <Titre className="hook">Qui dépend de qui, et où ça casse.</Titre>
        <p className="pitch">Renseignement en sources ouvertes sur les flux mondiaux d’énergie et de matériaux critiques. Données douanières mises à jour automatiquement, chaque chiffre sourcé.</p>
        {mobile && recherche}
        <div className="panneau">
          {aMat && <Segments radio className="mode-switch" label="Jeu de données affiché" options={[["energie", "Énergie"], ["mat", "Matériaux"]]} valeur={mode} onChoix={poserMode} />}
          <div className="value" aria-live="polite"><b className="num">{fmtMd(T.total)}</b><span>{M.tag}{S?.meta.annee && ` en ${S.meta.annee}`}</span><span className="value-sub"><b className="num">{fmt(arcs.length, 0)}</b> flux affichés · <b className="num">{fmt(new Set(arcs.flatMap(d => [d.a, d.b])).size, 0)}</b> pays</span></div>
          <button type="button" className="hud-collapse" aria-expanded={ouvert} aria-controls="leftBody" onClick={() => ouvrir(!ouvert)}><span>Filtres et lecture</span><Fleche d="bas" /></button>
          <div id="leftBody" hidden={!ouvert}>
            <div className="hud-block"><div className="hud-label"><span>{M.puces}</span><button type="button" className="linkish" onClick={() => poserSrcs({ ...srcs, [mode]: cles })}>Tout afficher</button></div>
              <div className={"chips" + (mode === "mat" ? " compact" : "")}>{cles.map(k => <Puce key={k} on={sel.includes(k)} c={couleur(k)} onClick={() => basculer(k)}>{srcLabel(k)}</Puce>)}</div></div>
            <div className="hud-block"><div className="hud-label"><label htmlFor="threshold">Seuil minimal par flux</label><b className="num" id="thVal">{seuil ? `${fmt(seuil, seuil < 1 ? 2 : 1)} Md$` : "Aucun"}</b></div>
              <input type="range" id="threshold" min="0" max={M.max} step={M.pas} value={seuil} onChange={e => poserSeuils({ ...seuils, [mode]: +e.target.value })} /></div>
            <div className="hud-block toggles"><Interrupteur on={opt.showChokes} onChange={regler("showChokes")}>Détroits et canaux</Interrupteur><Interrupteur on={opt.balance} onChange={regler("balance")}>Balance par pays</Interrupteur>
              <Interrupteur on={opt.rotate} onChange={v => { tourner(v); try { localStorage.setItem("atlas-rotation", v ? "1" : "0"); } catch { /* navigation privée */ } }}>Rotation</Interrupteur></div>
            <div className="hud-legend"><p className="hud-lede">{M.lede}</p><div className="grad"><span>Importateur net</span><i /><span>Exportateur net</span></div><div className="small"><span className="diamond" /> Détroit ou canal stratégique</div><Partage meta={S?.meta} /></div>
          </div>
        </div>
      </aside>
      <aside className="hud hud-right" aria-label="Classements et détail">
        {!mobile && recherche}
        {choke ? <FicheDetroit d={choke} fermer={vider} /> : iso ? <FichePays iso={iso} T={T} M={M} choisir={choisir} fermer={vider} />
          : S ? <><Segments className="tabs2" label="Classement" options={[["exp", "Exportateurs"], ["imp", "Importateurs"]]} valeur={onglet} onChoix={poserOnglet} /><Classement T={T} cle={onglet} onChoix={choisir} />
            <p className="faint small">Valeur {S.meta.annee}, {M.note}. <a href="pays.html">Tous les pays</a></p></> : <p className="empty">Données de flux indisponibles.</p>}
      </aside>
      <Fil />
      <Indice globe={el} />
      <PlusBas>Faire défiler : échanges, prix et actualités</PlusBas>
      <div className="tip globe-tip" ref={tip} hidden />
    </section>
    <BasDePage CH={CH} ouvrir={ouvrirBulletin} />
  </>;
}
