import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { couleurRisque as rc, doux, fmt, net } from "../lib/donnees.js";
import { MOTS, PASTEL, TYPE, TYPES, parRisque, points } from "../lib/points.js";
import { chargerCdn } from "../lib/charger.js";
import { Croix, Fleche, Interrupteur, Lien, Risque, Segments, Titre } from "../composants/base.jsx";
import { Attente, Fond, PlusBas } from "../composants/Fond.jsx";
import { globePoints } from "../globes/points.js";
import { mobile } from "../globes/commun.js";

const CLES = TYPES.map(t => t[0]), PAR_PAGE = 24, CONFIANCE = { A: "donnée vérifiée et relue", B: "donnée publique non recoupée", C: "poids estimé" }, VIERGE = { q: "", types: CLES, risque: 1, pays: "" };
const Type = ({ p }) => <span className="type-l" style={{ "--c": TYPE[p.type].c }}>{TYPE[p.type].l}</span>;
const km = (p, o) => { const r = Math.PI / 180; return 6371 * Math.acos(Math.min(1, Math.sin(p.lat * r) * Math.sin(o.lat * r) + Math.cos(p.lat * r) * Math.cos(o.lat * r) * Math.cos((p.lon - o.lon) * r))); };
const Barre = ({ l, max }) => <span className="b" style={{ width: `${(100 * l.length / max).toFixed(1)}%` }}>{[5, 4, 3, 2, 1].map(r => { const n = l.filter(p => p.risque === r).length; return n > 0 && <i key={r} style={{ "--c": rc(r), flex: n }} />; })}</span>;

export default function Points() {
  const { PTS, MOYENNE } = points(), depart = useMemo(() => PTS.find(p => p.slug === decodeURIComponent(location.hash.slice(1)))?.id ?? null, []);
  const [f, poserF] = useState(VIERGE), [choisi, poserChoisi] = useState(depart), [vise, viser] = useState(null), [feuille, poserFeuille] = useState(false), [opt, poserOpt] = useState({ traces: true, rotation: true });
  const [onglet, poserOnglet] = useState("vue"), [tri, poserTri] = useState("risque"), [limite, poserLimite] = useState(PAR_PAGE), [ouvert, ouvrir] = useState(!mobile), [etat, poserEtat] = useState("attente"), [bornes, limites] = useState([false, false]);
  /* un seul jeu de filtres, partagé par le globe et la liste */
  const mots = net(f.q.trim()).split(/\s+/);
  const garde = (p, sauf) => (sauf === "type" || f.types.includes(p.type)) && p.risque >= f.risque && (sauf === "pays" || !f.pays || p.pays.includes(f.pays)) && mots.every(m => p.cherche.includes(m));
  const A = useMemo(() => PTS.filter(p => garde(p, "pays")), [f.q, f.types, f.risque]);   // sur le globe : tous les pays
  const V = useMemo(() => A.filter(p => garde(p)).sort(parRisque), [A, f.pays]);
  const tousTypes = f.types.length === CLES.length, vierge = tousTypes && f.risque === 1 && !f.pays && !f.q.trim(), p = PTS[choisi];
  const el = useRef(null), bulle = useRef(null), fiche = useRef(null), scene = useRef(null), globe = useRef(null), apres = useRef(null), vif = useRef({}), defile = useRef(0);

  const filtrer = n => { const g = { ...f, ...n }; poserF(g); poserLimite(PAR_PAGE); if (choisi != null) { const m = net(g.q.trim()).split(/\s+/), x = PTS[choisi]; if (!g.types.includes(x.type) || x.risque < g.risque || !m.every(y => x.cherche.includes(y))) choisir(null); } };
  const effacer = garderPays => { const pays = garderPays ? f.pays : ""; poserF({ ...VIERGE, pays }); poserLimite(PAR_PAGE); if (f.pays && !pays) apres.current = () => globe.current?.pays(""); };
  /* feuille : sur téléphone, la liste du pays s'ouvre par-dessus le globe (pas depuis les filtres du bas de page) */
  const choisirPays = (n, enFeuille = true) => {
    poserF({ ...f, pays: n }); poserLimite(PAR_PAGE); poserFeuille(!!n && enFeuille); poserChoisi(null); history.replaceState(null, "", location.pathname);
    apres.current = () => { globe.current?.pays(n); if (n && mobile && enFeuille) el.current.scrollIntoView({ behavior: doux }); };
  };
  const choisir = (id, bouger = true) => {
    if (choisi == null) defile.current = fiche.current.scrollTop;
    if (id != null && !A.some(x => x.id === id)) effacer();
    poserChoisi(id); viser(null); history.replaceState(null, "", id == null ? location.pathname : "#" + PTS[id].slug);
    const pays = f.pays;
    apres.current = () => { if (id == null) { if (pays) globe.current?.pays(pays); } else if (bouger || mobile) { globe.current?.centrer([PTS[id]]); (mobile ? el : scene).current.scrollIntoView({ behavior: doux }); } };
  };
  const reculer = () => { if (choisi != null) choisir(null); else if (f.pays) choisirPays(""); };   // ferme la fiche, puis désélectionne le pays
  vif.current = { choisir, choisirPays, reculer };

  useEffect(() => {
    Promise.all([chargerCdn("topojson"), chargerCdn("globe")]).then(() => {
      const v = vif; globe.current = globePoints(el.current, bulle.current, { limites, pret: () => poserEtat("pret"), choisir: (...a) => v.current.choisir(...a), choisirPays: (...a) => v.current.choisirPays(...a), reculer: () => v.current.reculer() });
      if (/[?&]test/.test(location.search)) window.__pc = { globe: globe.current, PTS };
      poserEtat(e => e === "attente" ? "monte" : e); if (depart != null) globe.current.centrer([PTS[depart]]);
    }).catch(e => { console.warn("Globe indisponible", e); poserEtat("echec"); });
    const echap = e => { if (e.key === "Escape" && !document.querySelector("dialog[open]")) vif.current.reculer(); };
    addEventListener("keydown", echap); return () => removeEventListener("keydown", echap);
  }, []);
  useLayoutEffect(() => { fiche.current.scrollTop = choisi == null && f.pays ? defile.current : 0; }, [choisi, f.pays, onglet]);
  useEffect(() => { globe.current?.regler({ A, choisi, pays: f.pays, feuille, ...opt }); }, [A, choisi, f.pays, feuille, opt, etat]);
  useEffect(() => { globe.current?.regler({ vise }); }, [vise]);
  useEffect(() => { const a = apres.current; apres.current = null; a?.(); });

  const ligne = (o, detail) => <li key={o.id}><button type="button" onClick={() => choisir(o.id)} onMouseEnter={() => viser(o.id)} onMouseLeave={() => viser(null)} onFocus={() => viser(o.id)} onBlur={() => viser(null)}><span>{o.nom}</span><Risque n={o.risque} />
    <small>{detail ? <><Type p={o} />{o.flux && ` · ${o.flux}`}</> : o.pays.slice(0, 3).join(", ") || TYPE[o.type].l}</small></button></li>;
  const fermer = l => <button type="button" className="close" onClick={reculer} aria-label={l}><Croix /></button>;
  function vues() {
    const G = PTS.filter(x => garde(x, "type")), t = TYPES.map(([k, l]) => [k, l, G.filter(x => x.type === k)]), mt = Math.max(1, ...t.map(x => x[2].length)), m = new Map();
    for (const x of A) for (const c of x.pays) m.has(c) ? m.get(c).push(x) : m.set(c, [x]);
    const c = [...m].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], "fr")).slice(0, 8), mc = Math.max(1, c[0]?.[1].length || 1);
    return <><h2 className="vue-t">Par type</h2>{t.map(([k, l, x]) => { const on = f.types.length === 1 && f.types[0] === k; return <button type="button" key={k} className="rang" aria-pressed={on} onClick={() => filtrer({ types: on ? CLES : [k] })}><span>{l}</span><Barre l={x} max={mt} /><b>{x.length}</b></button>; })}
      <h2 className="vue-t">Pays les plus concernés</h2>{c.length ? c.map(([n, x]) => <button type="button" key={n} className="rang" aria-pressed={f.pays === n} onClick={() => choisirPays(f.pays === n ? "" : n)}><span>{n}</span><Barre l={x} max={mc} /><b>{x.length}</b></button>) : <p className="meta">Aucun pays pour ces filtres.</p>}
      <p className="cles">{[5, 4, 3, 2, 1].map(r => <span key={r} style={{ "--c": rc(r) }}>{r} {MOTS[r]}</span>)}</p></>;
  }
  function panneau() {
    if (p) {
      const pres = A.filter(o => o !== p).map(o => [km(p, o), o]).sort((a, b) => a[0] - b[0]).slice(0, 4).filter(x => x[0] < 1500);
      return <>{f.pays && <button type="button" className="linkish retour" onClick={reculer}><Fleche d="gauche" /> {f.pays} : tous les points</button>}
        <div className="detail-head"><h2>{p.nom}</h2>{fermer("Fermer la fiche")}</div><Type p={p} />
        <div className="ligne-r" style={{ "--rc": rc(p.risque) }}><Risque n={p.risque} /> <b>{p.risque}/5, {MOTS[p.risque]}</b></div>
        {p.note && <><dl className="criteres">{["Menace", "Poids", "Irremplaçable"].map((l, i) => <div key={l}><dt>{l}</dt><dd><i aria-hidden="true"><b style={{ width: p.note[i] * 20 + "%" }} /></i>{p.note[i]}/5</dd></div>)}</dl><p className="meta sous-note">Risque pour l’approvisionnement, pas pour la sûreté du site. Confiance {p.note[3]} : {CONFIANCE[p.note[3]]}. <a href="methode.html#risque">Voir la méthode</a>.</p></>}
        {p.flux && <div className="flux">{p.flux}</div>}<p className="desc">{p.resume}</p>
        {p.pays.length > 0 && <p className="meta"><b>Pays :</b> {p.pays.map((n, i) => <span key={n}>{i > 0 && ", "}{n === f.pays ? n : <button type="button" className="linkish" onClick={() => choisirPays(n)}>{n}</button>}</span>)}</p>}
        <p className="meta"><b>Sources :</b> {p.sources.map((s, i) => <span key={s}>{i > 0 && ", "}{p.url && s.startsWith("Global Energy Monitor") ? <Lien href={p.url}>{s}</Lien> : s}</span>)}</p>
        {p.calcul && <p className="meta">Note de risque provisoire, calculée selon le pays et la taille, <a href="methode.html#points">voir la méthode</a>.</p>}{p.lignes.length > 0 && <p className="meta">Tracé indicatif.</p>}
        {pres.length > 0 && <><div className="sub-title">À proximité</div><ol className="top">{pres.map(x => ligne(x[1]))}</ol></>}</>;
    }
    if (f.pays) {
      const total = PTS.filter(x => x.pays.includes(f.pays)).length, moy = MOYENNE.get(f.pays), r = Math.round(moy);
      return <><div className="detail-head"><h2>{f.pays}</h2>{fermer(`Désélectionner ${f.pays}`)}</div>
        {total > 0 && <><div className="ligne-r" style={{ "--rc": rc(r) }}><Risque n={r} /> <b>Risque moyen {fmt(moy, 1)}/5</b></div><div className="sub-title">{V.length === total ? `${total} point${total > 1 ? "s" : ""} critique${total > 1 ? "s" : ""}` : `${V.length} sur ${total} points, selon vos filtres`}</div></>}
        {V.length ? <ol className="top">{V.map(o => ligne(o, true))}</ol> : <><p className="meta">{total ? "Aucun point de ce pays ne correspond à vos filtres." : "Aucun point critique recensé dans ce pays."}</p>{total > 0 && <button type="button" className="btn ghost" onClick={() => effacer(true)}>Effacer les autres filtres</button>}</>}</>;
    }
    if (!V.length) return <><h2 className="panneau-t">Aucun point</h2><p className="meta">Aucun point ne correspond à ces filtres.</p><button type="button" className="btn ghost" onClick={() => effacer()}>Effacer les filtres</button></>;
    return <><Segments className="tabs2" label="Affichage du panneau" options={[["vue", "Vue d’ensemble"], ["top", "Les plus exposés"]]} valeur={onglet} onChoix={poserOnglet} />{onglet === "vue" ? vues() : <ol className="top">{V.slice(0, 10).map(o => ligne(o))}</ol>}</>;
  }
  const parType = PTS.filter(x => garde(x, "type")), nb = r => V.filter(x => x.risque >= r).length;
  const typeClic = k => { const n = tousTypes ? [k] : f.types.includes(k) ? f.types.filter(x => x !== k) : [...f.types, k]; filtrer({ types: n.length ? n : CLES }); };
  const ordre = [...V].sort({ risque: parRisque, nom: (a, b) => a.nom.localeCompare(b.nom, "fr"), pays: (a, b) => (a.pays[0] || "~").localeCompare(b.pays[0] || "~", "fr") || parRisque(a, b) }[tri]);
  const kr = (r, l) => <button type="button" className="k" aria-pressed={f.risque === r} onClick={() => filtrer({ risque: f.risque === r ? 1 : r })}><b style={{ "--c": rc(r) }}>{fmt(nb(r), 0)}</b><span>{l}</span></button>;
  return <>
    <section className={"stage" + (f.pays || choisi != null ? " pres" : "")} ref={scene} aria-label="Globe des points critiques">
      <Fond centre={(w, h) => [w / 2, (96 + h - 86) / 2, Math.min(h * .37, w * .27)]} />
      <div id="globe" ref={el} role="application" aria-label="Globe interactif des points critiques. Les mêmes points sont listés plus bas dans la page." />
      <Attente etat={etat === "monte" ? "attente" : etat} />
      <aside className="hud hud-left" aria-label="Présentation et filtres">
        <Titre className="hook">Là où tout peut casser</Titre>
        <p className="pitch">Les passages et les sites dont dépend l’énergie mondiale, notés selon leur exposition au risque.</p>
        <div className="panneau">
          <label className="search-label" htmlFor="q">Chercher un lieu ou un pays</label>
          <input className="field" id="q" type="search" placeholder="Rotterdam, Japon…" autoComplete="off" value={f.q} onChange={e => filtrer({ q: e.target.value })} />
          <button type="button" className="hud-collapse" aria-expanded={ouvert} aria-controls="leftBody" onClick={() => ouvrir(!ouvert)}><span>Filtres</span><Fleche d="bas" /></button>
          <div id="leftBody" hidden={!ouvert}>
            <div className="hud-block"><div className="hud-label"><span>Type</span><button type="button" className="linkish" onClick={() => filtrer({ types: CLES })}>Tout afficher</button></div>
              <div className="types">{TYPES.map(([k, l, c]) => <button type="button" key={k} style={{ "--c": c }} aria-pressed={f.types.includes(k)} onClick={() => typeClic(k)}><i />{l}<b>{parType.filter(x => x.type === k).length}</b></button>)}</div></div>
            <div className="hud-block"><div className="hud-label"><span>Risque minimal</span></div><div className="risques" role="group" aria-label="Risque minimal">{[1, 2, 3, 4, 5].map(n => <button type="button" key={n} style={{ "--c": rc(n) }} aria-label={n > 1 ? `Risque ${n} et plus` : "Tous les risques"} aria-pressed={f.risque === n} onClick={() => filtrer({ risque: n })}>{n === 1 ? "Tous" : n === 5 ? "5" : n + "+"}</button>)}</div></div>
            <div className="hud-block toggles"><Interrupteur on={opt.traces} onChange={traces => poserOpt({ ...opt, traces })}>Tracés</Interrupteur><Interrupteur on={opt.rotation} onChange={rotation => poserOpt({ ...opt, rotation })}>Rotation</Interrupteur></div>
            <p className="legende"><span className="los" aria-hidden="true" />Losange : risque du point. Trait : type.<br /><span className="teintes" aria-hidden="true">{PASTEL.map(c => <i key={c} style={{ background: c }} />)}</span>Pays : risque moyen de tous ses points, de 1 à 5. En blanc, aucun point. Cliquez sur un pays pour voir les siens.</p>
          </div>
        </div>
      </aside>
      <aside className={"hud hud-right" + (p || feuille ? " ouverte" : "")} id="fiche" ref={fiche} aria-label="Vue d’ensemble, liste d’un pays ou fiche">{panneau()}</aside>
      <p className="sr" role="status">{p ? `Fiche ouverte : ${p.nom}, risque ${p.risque} sur 5` : f.pays ? `${f.pays} : ${V.length} points critiques listés` : ""}</p>
      <div className="zoom" role="group" aria-label="Zoom du globe"><button type="button" aria-label="Zoomer" disabled={bornes[0]} onClick={() => globe.current?.zoomer(.6)}>+</button><button type="button" aria-label="Dézoomer" disabled={bornes[1]} onClick={() => globe.current?.zoomer(1.6)}>−</button>
        <button type="button" aria-label="Revoir la Terre entière" title="Revoir la Terre entière" onClick={() => { if (f.pays) choisirPays(""); else { if (choisi != null) choisir(null); globe.current?.entier(); } }}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="8" cy="8" r="6.2" /><path d="M1.8 8h12.4M8 1.8c3.4 3.6 3.4 8.8 0 12.4M8 1.8c-3.4 3.6-3.4 8.8 0 12.4" /></svg></button></div>
      <div className="bandeau" role="group" aria-label="Chiffres clés de la sélection"><div className="k"><b>{fmt(V.length, 0)}</b><span>{V.length === PTS.length ? "points suivis" : `points sur ${PTS.length}`}</span></div>{kr(4, "à risque élevé ou critique")}{kr(5, "au risque critique")}
        <div className="k"><b>{fmt(new Set(V.flatMap(x => x.pays)).size, 0)}</b><span>pays concernés</span></div><a className="vers" href="#liste">Voir les fiches</a></div>
      <PlusBas>Faire défiler : toutes les fiches</PlusBas>
      <div className="tip globe-tip" ref={bulle} hidden />
    </section>
    <section className="suite" aria-labelledby="liste"><h2 id="liste" className="titre">Toutes les fiches</h2>
      <div className="barre" role="group" aria-label="Filtrer les fiches">
        <label className="large">Recherche<input type="search" placeholder="Un nom, un pays…" autoComplete="off" value={f.q} onChange={e => filtrer({ q: e.target.value })} /></label>
        <label>Type<select value={tousTypes ? "" : f.types.length === 1 ? f.types[0] : "*"} onChange={e => filtrer({ types: e.target.value ? [e.target.value] : CLES })}><option value="">Tous les types</option>{TYPES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}<option value="*" hidden>Plusieurs types</option></select></label>
        <label>Risque<select value={f.risque} onChange={e => filtrer({ risque: +e.target.value })}>{[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n === 1 ? "Tous les risques" : n === 5 ? "5 seulement" : `${n} et plus`}</option>)}</select></label>
        <label>Pays<select value={f.pays} onChange={e => choisirPays(e.target.value, false)}><option value="">Tous les pays</option>{[...MOYENNE.keys()].sort((a, b) => a.localeCompare(b, "fr")).map(n => <option key={n}>{n}</option>)}</select></label>
        <label>Trier par<select value={tri} onChange={e => { poserTri(e.target.value); poserLimite(PAR_PAGE); }}><option value="risque">Risque</option><option value="nom">Nom</option><option value="pays">Pays</option></select></label>
      </div>
      <p className="etat"><span role="status">{V.length === 1 ? "1 fiche" : `${fmt(V.length, 0)} fiches`}</span> {!vierge && <button type="button" className="linkish" onClick={() => effacer()}>Effacer les filtres</button>}</p>
      <div className="grid c3" id="ptList">{ordre.length ? ordre.slice(0, limite).map(x => <button type="button" key={x.id} className="card pt-card" onClick={() => choisir(x.id)}><span className="haut-c"><Type p={x} /><Risque n={x.risque} /></span><h3>{x.nom}</h3>{x.pays.length > 0 && <span className="meta">{x.pays.slice(0, 4).join(", ")}{x.pays.length > 4 && "…"}</span>}<p>{x.flux && x.flux + ". "}{x.resume}</p></button>) : <div className="empty">Aucune fiche ne correspond à ces filtres.</div>}</div>
      {ordre.length > limite && <p className="plus"><button type="button" className="btn ghost" onClick={() => poserLimite(limite + PAR_PAGE)}>Afficher {Math.min(PAR_PAGE, ordre.length - limite)} fiches de plus</button></p>}
      <p className="note-bas">Sources publiques uniquement. 123 fiches sont notées sur trois critères ; les autres gardent une note provisoire, calculée selon le pays et la taille : <a href="methode.html#risque">voir la méthode</a>.</p>
    </section>
  </>;
}
