/* Accueil : une carte des routes maritimes qui reste en place pendant trois temps (le monde, un passage fermé, une entreprise),
   puis le dossier d'exemple en cinq feuilles, le plan du site, les sources et l'actualité. Tous les chiffres sont calculés ici, sur les données du site. */
import { useEffect, useMemo, useRef, useState } from "react";
import { PAGES } from "../pages.mjs";
import { calme, couleur, dateFr, D, doux, fluxSet, fmt, fmtMd, nomPays, srcLabel } from "../lib/donnees.js";
import { EXEMPLE, POIDS, SCENARIOS, alternatives, bilan, choc, detour, ecrireDossier, fichePassage, nomPassage, nouvelIntrant, repartir, route, simuler, useDossier } from "../lib/exposition.js";
import { LG } from "../lib/langue.js";
import { MOTS } from "../lib/points.js";
import { creerMer } from "../globes/mer.js";
import { RUBRIQUES } from "../composants/Habillage.jsx";
import { fil } from "../composants/Actus.jsx";
import { ChoixPays, ChoixRessource, Niveau, essayer } from "../composants/Outils.jsx";
import { Fleche, Langue, Lien, Nombre, Puce, Segments, Titre } from "../composants/base.jsx";

const MOBILE = 900, scenario = k => SCENARIOS.find(x => x.id === k);
/* scénarios que l'on peut jouer sur la carte : ceux qui ferment un passage */
const CARTE = ["rouge", "ormuz", "malacca", "taiwan", "panama"];
const NOMS = { rouge: "Suez et mer Rouge", ormuz: "Détroit d’Ormuz", malacca: "Détroit de Malacca", taiwan: "Détroit de Taïwan", panama: "Canal de Panama" };
/* cadrage de la carte : centre et étendue en degrés */
const VUES = { monde: { lat: 18, lon: 62, l: 150, h: 112 }, aucun: { lat: 14, lon: 60, l: 250, h: 130 }, rouge: { lat: 12, lon: 42, l: 150, h: 122 }, ormuz: { lat: 17, lon: 78, l: 118, h: 78 }, malacca: { lat: 5, lon: 105, l: 88, h: 70 }, taiwan: { lat: 20, lon: 120, l: 84, h: 66 }, panama: { lat: 8, lon: -78, l: 150, h: 130 }, chaine: { lat: 8, lon: 20, l: 236, h: 128 } };
const J = LG === "fr" ? "j" : "d", meur = v => LG === "en" ? `€${fmt(v, 0)}m` : `${fmt(v, 0)} M€`, jours = v => `+${fmt(v, 0)} ${J}`;
/* le dossier du visiteur, s'il en a un vrai */
const useMien = () => { const d = useDossier(); return d.intrants.length > 0 && !d.exemple; };

/* ---------- Ce qui passe par un scénario, et ce que sa fermeture change ---------- */
const enMer = p => Object.entries(p).reduce((s, [k, v]) => k === "elec" || k === "gaz" ? s : s + v, 0);
function passages(jeu) {
  const r = Object.fromEntries(CARTE.map(k => [k, 0]));
  for (const [a, b, p] of fluxSet(jeu)?.flux || []) { const t = route(a, b); if (t?.mode === "mer") for (const k of CARTE) if (scenario(k).s.passages.some(x => t.passages.includes(x))) r[k] += enMer(p); }
  return r;
}
function effet(k, jeu) {
  const s = scenario(k).s, c = choc(s, jeu), par = {}; let j = 0;
  for (const x of c.arcs) { par[x.b] = (par[x.b] || 0) + x.perdu + x.retarde; if (x.retarde) j += x.retarde * (detour(x.a, x.b, s.passages)?.jours || 0); }
  return { perdu: c.perdu, retarde: c.retarde, jours: c.retarde ? j / c.retarde : 0, touches: Object.entries(par).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]) };
}

function Passage({ k, on, valeur, max, onChoix }) {
  return <label className="mp"><input type="radio" name="passage" value={k} checked={on} onChange={() => onChoix(k)} /><span className="mp-n">{NOMS[k]}</span><span className="mp-v">{fmtMd(valeur)}</span><i style={{ width: `${100 * valeur / max}%` }} /></label>;
}
function Fermer({ sc, choisir, jeu, changerJeu }) {
  const v = useMemo(() => passages(jeu), [jeu]), e = useMemo(() => sc && effet(sc, jeu), [sc, jeu]), max = Math.max(...Object.values(v)), liste = useRef(null);
  /* petit écran : la liste défile en ligne, le passage choisi reste visible */
  useEffect(() => { const f = liste.current, c = f.querySelector(":checked")?.parentElement; if (c && f.scrollWidth > f.clientWidth) f.scrollTo({ left: c.offsetLeft - f.offsetLeft - 18, behavior: doux }); }, [sc]);
  return <div className="mer-c">
    <h2 className="titre">Fermez un passage</h2>
    <p>Valeur des échanges annuels qui passent par chacun, selon la route la plus courte.</p>
    <Segments className="seg" radio label="Échanges affichés" valeur={jeu} onChoix={changerJeu} options={[["energie", "Énergie"], ["mat", "Matériaux"]]} />
    <fieldset ref={liste}><legend className="sr">Passage à fermer</legend>{CARTE.map(k => <Passage key={k} k={k} on={sc === k} valeur={v[k]} max={max} onChoix={choisir} />)}</fieldset>
    <div className="mer-e" aria-live="polite">{e ? <>
      <dl><div className="stop"><dt>bloqués, sans autre route par la mer</dt><dd>{fmtMd(e.perdu)}</dd></div><div className="neuf"><dt>déroutés chaque année</dt><dd>{fmtMd(e.retarde)}</dd></div><div className="neuf"><dt>de mer en plus, en moyenne</dt><dd>{jours(e.jours)}</dd></div></dl>
      <p className="mer-t">Acheteurs les plus touchés : <b>{e.touches.map(nomPays).join(", ")}</b></p>
      <div className="actions"><a className="btn" href={"scenarios.html?s=" + sc}>Ouvrir ce scénario <Fleche /></a><button type="button" className="linkish" onClick={() => choisir(null)}>Tout rouvrir</button></div>
    </> : <p className="mer-t">Tous les passages sont ouverts. Choisissez-en un pour voir ce qui se bloque et ce qui se détourne.</p>}</div>
  </div>;
}
function Chaine({ sc, vise, viser, mien }) {
  const b = useMemo(() => bilan(EXEMPLE), []), s = useMemo(() => sc && new Map(simuler(EXEMPLE, scenario(sc).s).lignes.map(l => [l.k, l])), [sc]);
  return <div className="mer-c">
    <h2 className="titre">Et vos achats, dans tout ça ?</h2>
    <p>Batteries du Rhin est une entreprise fictive, installée en France. Voici ses achats sur la même carte. Les outils font ce calcul avec les vôtres.</p>
    <p className="mer-s">{sc ? <>Passage fermé : <b>{NOMS[sc]}</b></> : "Tous les passages sont ouverts."}</p>
    <ul className="mc" onPointerLeave={() => viser(null)}>{b.lignes.map(l => { const x = s?.get(l.k); return <li key={l.k}><button type="button" aria-pressed={vise === l.k} style={{ "--c": couleur(l.k) }} onPointerEnter={() => viser(l.k)} onFocus={() => viser(l.k)} onBlur={() => viser(null)} onClick={() => viser(l.k)}>
      <i /><b>{l.r.nom}</b><span>{l.lignes.map(g => nomPays(g.iso)).join(", ")}</span><em className={x?.perdu > .05 ? "stop" : x?.retarde > .05 ? "neuf" : ""}>{!x ? meur(l.depense) : x.perdu > .05 ? `${fmt(x.perdu, 0)} % bloqués` : x.retarde > .05 ? jours(x.jours) : "sans effet"}</em></button></li>; })}</ul>
    <div className="actions"><Essai mien={mien} /></div>
  </div>;
}
/* L'exemple ne remplace jamais un vrai dossier déjà saisi */
const Essai = ({ mien }) => mien ? <a className="btn" href="exposition.html">Ouvrir mon dossier <Fleche /></a> : <a className="btn" href="exposition.html" onClick={essayer}>Essayer avec un exemple <Fleche /></a>;

/* ---------- La carte et ses trois temps ---------- */
function Mer({ pret, mien }) {
  const [pas, poserPas] = useState(0), [sc, poserSc] = useState(null), [jeu, changerJeu] = useState("energie"), [marche, poserMarche] = useState(true), [vise, viser] = useState(null);
  const toile = useRef(null), carte = useRef(null), boutons = useRef({}), touche = useRef(false), temps = useRef([]), vue = useRef(null), libre = useRef([0, 0, 0, 0]);
  const portes = useMemo(() => pret ? CARTE.flatMap(k => scenario(k).s.passages.map(n => [n, k])).map(([n, k]) => { const p = fichePassage(n); return p && [n, p.lat, p.lon, k]; }).filter(Boolean) : [], [pret]);
  const choisir = k => { touche.current = true; poserSc(k); };

  useEffect(() => {
    if (!pret) return;
    const surVue = projeter => { for (const [n, la, lo] of portes) { const [x, y] = projeter(la, lo), e = boutons.current[n]; if (e) { e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; const [x0, y0, x1, y1] = libre.current; e.style.visibility = x < x0 + 8 || x > x1 || y < y0 || y > y1 ? "hidden" : ""; } } };
    const c = creerMer(toile.current, { portes, surVue }); carte.current = c; c.mesurer();
    c.chaine(EXEMPLE.intrants.flatMap(i => i.fournisseurs.map(([iso, p]) => ({ k: i.k, iso, dest: EXEMPLE.pays, depense: i.depense * p / 100, couleur: couleur(i.k) }))));
    let l = 0; const o = new ResizeObserver(() => { const [W] = c.mesurer(); if (l) vue.current?.(true); l = W; }); o.observe(toile.current);
    toile.current.dataset.pret = "";
    return () => { o.disconnect(); c.detruire(); carte.current = null; };
  }, [pret]);
  /* cadrage : la partie de l'écran laissée libre par le texte */
  useEffect(() => {
    vue.current = saut => {
      const W = toile.current.clientWidth, H = toile.current.clientHeight, m = W < MOBILE, haut = 104;
      const place = m ? [0, pas ? haut : H * .55, W, pas ? H * .46 : H - 40] : pas === 0 ? [W * .4, haut, W, H - 40] : pas === 1 ? [500, haut, W - 20, H - 60] : [20, haut, W - 540, H - 60];
      libre.current = place; const v = VUES[pas === 0 ? "monde" : pas === 2 ? "chaine" : sc || "aucun"]; carte.current?.viser(m ? { ...v, l: v.l * .72, h: v.h * .72 } : v, place, saut);
    };
    if (pret) vue.current(!toile.current.dataset.vu); toile.current.dataset.vu = "";
  }, [pret, pas, sc]);
  useEffect(() => { if (pret) carte.current?.charger(jeu); }, [jeu, pret]);
  useEffect(() => { if (pret) carte.current?.fermer(sc ? scenario(sc).s.passages : [], sc ? coupes(sc) : []); }, [sc, pret]);
  useEffect(() => { carte.current?.montrer(pas === 2, vise); }, [pas, vise, pret]);
  useEffect(() => { carte.current?.marche(marche); }, [marche, pret]);
  /* le temps en cours est celui qui passe au milieu de l'écran */
  useEffect(() => {
    if (!pret) return;
    const o = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { const n = +e.target.dataset.pas; poserPas(n); if (!touche.current) poserSc(n ? "rouge" : null); } }), { rootMargin: "-50% 0px -50% 0px" });
    temps.current.forEach(e => e && o.observe(e)); return () => o.disconnect();
  }, [pret]);
  const aller = k => { choisir(sc === k ? null : k); if (!pas) temps.current[1].scrollIntoView({ behavior: doux }); };
  const M = pret ? fluxSet(jeu)?.meta : null;
  /* couleurs des grains : les quatre ressources les plus échangées par la mer */
  const teintes = useMemo(() => { if (!pret) return []; const t = {}; for (const [a, b, p] of fluxSet(jeu)?.flux || []) if (route(a, b)?.mode === "mer") for (const [k, v] of Object.entries(p)) if (k !== "elec" && k !== "gaz") t[k] = (t[k] || 0) + v; return Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k]) => [k, srcLabel(k).replace(/ \(.*/, "")]); }, [pret, jeu]);

  return <section className="mer" data-pas={pas}>
    <div className="mer-scene">
      <canvas ref={toile} aria-hidden="true" />
      <div className="portes">{portes.map(([n, , , k]) => <button key={n} ref={e => { boutons.current[n] = e; }} type="button" className="porte" aria-pressed={sc === k} aria-label={sc === k ? `Rouvrir : ${nomPassage(n)}` : `Fermer : ${nomPassage(n)}`} onClick={() => aller(k)}><i /><span>{nomPassage(n)}</span></button>)}</div>
      {pret && <div className="mer-l"><p>{teintes.map(([k, n]) => <span key={k}><i style={{ background: couleur(k) }} />{n}</span>)}</p><p>Un grain vaut environ un milliard de dollars d’échanges par an. UN Comtrade, {M?.annee}, routes estimées.</p>{!calme && <button type="button" onClick={() => poserMarche(!marche)}><svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d={marche ? "M1.5 1h2.4v8H1.5zM6.1 1h2.4v8H6.1z" : "M2 .8 9 5 2 9.2z"} fill="currentColor" /></svg>{marche ? "Mettre en pause" : "Reprendre"}</button>}</div>}
    </div>
    <div className="mer-pas">
      <div className="pas p0" data-pas="0" ref={e => { temps.current[0] = e; }}><div className="pas-f"><div className="mer-h">
        <Titre>Vos achats passent par un détroit. Et s’il ferme ?</Titre>
        <p>L’Atlas montre d’où viennent l’énergie et les matériaux critiques, par où ils passent, et ce qui vous manque quand une route se ferme.</p>
        <div className="actions"><Essai mien={mien} /><a className="btn ghost" href="globe.html">Ouvrir le globe</a></div>
      </div></div></div>
      {pret && <><div className="pas p1" data-pas="1" ref={e => { temps.current[1] = e; }}><div className="pas-f"><Fermer sc={sc} choisir={choisir} jeu={jeu} changerJeu={changerJeu} /></div></div>
        <div className="pas p2" data-pas="2" ref={e => { temps.current[2] = e; }}><div className="pas-f"><Chaine sc={sc} vise={vise} viser={viser} mien={mien} /></div></div></>}
    </div>
  </section>;
}
/* pays dont le scénario arrête toutes les exportations */
const coupes = k => (scenario(k).s.pays || []).filter(x => x[1] >= 100).map(x => x[0]);

/* ---------- Le dossier : cinq feuilles à onglet qui s'empilent ---------- */
const FACTEURS = [["concentration", "Fournisseurs concentrés", "#43379a"], ["pays", "Risque des pays", "#8172d6"], ["passage", "Passages maritimes", "#c98a3f"], ["marche", "Marché mondial", "#b9b2dc"]];
const NOM_F = Object.fromEntries(FACTEURS.map(f => [f[0], f[1]]));
function FeuilleScore({ b }) {
  return <div className="f-score">
    <div className="f-n"><b><Nombre v={b.score} /></b><p>sur 100. Risque <Niveau n={b.niveau} /></p></div>
    <div><ul className="f-l">{b.lignes.map(l => <li key={l.k}><span>{l.r.nom}<small>{NOM_F[l.principal]}</small></span><div className="f-b" aria-hidden="true">{FACTEURS.map(([k, , c]) => <i key={k} style={{ width: `${POIDS[k] * l.composantes[k]}%`, background: c }} />)}</div><b>{l.score}</b></li>)}</ul>
      <p className="f-leg">{FACTEURS.map(([k, n, c]) => <span key={k}><i style={{ background: c }} />{n}</span>)}</p></div>
  </div>;
}
function Case({ l }) {
  if (!l || l.perdu <= .05 && l.retarde <= .05) return <td><span className="sr">aucun effet</span><i className="nul" /></td>;
  if (l.rupture) return <td className="c-r"><b>{`${fmt(l.manque, 0)} ${J}`}</b> sans stock</td>;
  return l.perdu > .05 ? <td className="c-c"><b>{fmt(l.perdu, 0)} %</b> en moins</td> : <td className="c-d"><b>{jours(l.jours)}</b> de mer</td>;
}
function FeuilleScenarios({ b }) {
  const l = useMemo(() => SCENARIOS.map(x => [x, new Map(simuler(EXEMPLE, x.s).lignes.map(q => [q.k, q]))]), []);
  return <div className="table-wrap f-m"><table><caption className="sr">Effet de chaque crise sur chaque achat</caption><thead><tr><th scope="col">Crise</th>{b.lignes.map(x => <th key={x.k} scope="col">{x.r.nom}</th>)}</tr></thead>
    <tbody>{l.map(([x, m]) => <tr key={x.id}><th scope="row"><a href={"scenarios.html?s=" + x.id}>{x.nom}</a><small>{x.s.duree} jours</small></th>{b.lignes.map(q => <Case key={q.k} l={m.get(q.k)} />)}</tr>)}</tbody></table></div>;
}
function FeuilleAlternatives({ b }) {
  const [k, choisir] = useState("graphite"), [vue, voir] = useState("avant"), i = EXEMPLE.intrants.find(x => x.k === k), r = useMemo(() => repartir(i, EXEMPLE.pays), [k]);
  const a = Object.fromEntries(r.avant.lignes.map(l => [l.iso, l.part])), z = Object.fromEntries(r.apres.lignes.map(l => [l.iso, l.part])), pays = [...new Set([...Object.keys(a), ...Object.keys(z)])], p = vue === "avant" ? a : z;
  return <div className="f-alt">
    <div className="chips" role="group" aria-label="Achat à comparer">{b.lignes.map(l => <Puce key={l.k} on={k === l.k} c={couleur(l.k)} onClick={() => choisir(l.k)}>{l.r.nom}</Puce>)}</div>
    <div className="f-alt-g"><div className="f-alt-s" role="group" aria-label="Répartition affichée">{[["avant", "Aujourd’hui", r.avant], ["apres", "Proposition", r.apres]].map(([c, n, q]) => <button key={c} type="button" aria-pressed={vue === c} onClick={() => voir(c)}><b>{q.score}</b><span>{n}</span><Niveau n={q.niveau} /></button>)}</div>
      <ul className="f-p" key={k}>{pays.map(q => <li key={q} data-nul={!p[q] || undefined}><span>{nomPays(q)}</span><div><i style={{ width: `${p[q] || 0}%`, "--c": couleur(k) }} /></div><b>{fmt(p[q] || 0, 0)} %</b></li>)}</ul></div>
  </div>;
}
/* articles réels liés aux ressources et aux pays suivis par l'exemple : le plus récent de chaque sujet, tour à tour, d'abord dans une langue que le lecteur comprend */
const lisible = a => a.langue === LG || a.langue === "en";
function alertes(max) {
  const { tous, liens } = fil(), s = EXEMPLE.suivis, vus = new Set(), l = [];
  const sujets = [...s.ressources.map(k => [D.materiaux.find(x => x.cle === k)?.nom || k, liens.materiau?.[k]]), ...s.pays.map(k => [nomPays(k), liens.pays?.[k]])];
  for (let t = 0; t < 4; t++) for (const [nom, i] of sujets) { const p = i?.filter(x => tous[x] && !vus.has(x)) || [], n = p.find(x => lisible(tous[x])) ?? p[0]; if (n !== undefined && l.length < max) { vus.add(n); l.push({ a: tous[n], nom }); } }
  return l.sort((x, y) => y.a.ts - x.a.ts);
}
const quand = ts => new Date(ts).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
function FeuilleAlertes() {
  const l = useMemo(() => alertes(6), []);
  return l.length ? <ul className="f-a">{l.map(({ a, nom }) => <li key={a.url}><time>{quand(a.ts)}</time><b>{nom}</b><span><Lien href={a.url} lang={a.langue}>{a.titre}</Lien><Langue l={a.langue} /><small>{a.source}</small></span></li>)}</ul> : <p className="empty">Rien de nouveau sur ces sujets.</p>;
}
function FeuilleRapport({ b }) {
  const g = b.lignes[0], alt = useMemo(() => alternatives(g.k, EXEMPLE.pays, g.lignes.map(l => l.iso)).filter(x => !x.negoce).slice(0, 3), []);
  return <div className="f-rap"><div className="f-rap-t"><p>Le score, les achats à surveiller, les passages empruntés et les pistes de remplacement, réunis dans un document à imprimer ou à enregistrer en PDF.</p><p>Aucune mise en page à faire : il reprend votre dossier et les données du jour.</p></div>
    <div className="a4-c"><article className="a4" aria-label="Aperçu du rapport, entreprise fictive"><p className="a4-h"><span>L’Atlas</span><span>{new Date().toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}</span></p><h4>{EXEMPLE.nom}</h4>
      <p className="a4-s"><b>{b.score}</b><span>Exposition sur 100, risque {MOTS[b.niveau]}. Achats suivis : {meur(b.depense)} par an.</span></p>
      <h5>À surveiller</h5><ul>{b.lignes.slice(0, 3).map(l => <li key={l.k}><span>{l.r.nom}</span><i><u style={{ width: `${l.score}%` }} /></i><b>{l.score}</b></li>)}</ul>
      <h5>Passages empruntés</h5><ul>{b.passages.slice(0, 3).map(p => <li key={p.nom}><span>{nomPassage(p.nom)}</span><b>{meur(p.depense)}</b></li>)}</ul>
      <h5>Autres pays possibles, {g.r.nom}</h5><p>{alt.map(x => nomPays(x.iso)).join(", ")}</p></article></div></div>;
}
const FEUILLES = [["exposition", "Un score, et ce qui le fait monter", FeuilleScore], ["scenarios", "Chaque crise, chaque achat, l’effet en jours", FeuilleScenarios], ["alternatives", "D’autres pays, et ce que vous y gagnez", FeuilleAlternatives], ["alertes", "Ce qui a changé sur ce que vous suivez", FeuilleAlertes], ["rapport", "Un rapport prêt pour la direction", FeuilleRapport]];
function Dossier({ mien }) {
  const b = useMemo(() => bilan(EXEMPLE), []), ancres = useRef([]);
  return <section className="dos" aria-labelledby="dos-t">
    <div className="dos-h"><h2 className="titre" id="dos-t">Un dossier, cinq outils</h2><p>Vous décrivez vos achats une seule fois, les cinq outils s’en servent. Ces feuilles montrent leurs vrais résultats pour Batteries du Rhin, notre entreprise fictive.</p></div>
    <div className="dos-p">{FEUILLES.map(([k, titre, Vue], i) => [<span key={k + "a"} className="dos-a" ref={e => { ancres.current[i] = e; }} />,
      <article key={k} className="feuille" style={{ "--i": i }} aria-labelledby={"f-" + k}>
        <button type="button" className="onglet" onClick={() => ancres.current[i].scrollIntoView({ behavior: doux })}>{PAGES[k].menu}</button>
        <div className="feuille-c"><header><h3 id={"f-" + k}>{titre}</h3><span className="tag">Exemple fictif</span></header><Vue b={b} />
          <footer><a className="aller" href={PAGES[k].fichier} onClick={mien ? undefined : essayer}>{mien ? "Ouvrir avec mon dossier" : "Ouvrir avec l’exemple"} <Fleche /></a></footer></div>
      </article>])}</div>
  </section>;
}

/* ---------- Plan du site, sources, actualité, départ ---------- */
function Plan() {
  const F = fluxSet(), pays = Object.keys(F?.geo || {}).length;
  const plus = { globe: `${fmt(F?.flux.length, 0)} liaisons`, pays: `${pays} pays`, energies: `${D.energies.length} fiches`, materiaux: `${D.materiaux.length} fiches`, points: `${D.pointsMajeurs.length + D.detroits.length} fiches rédigées` };
  return <section className="plan" aria-labelledby="plan-t"><h2 className="titre" id="plan-t">Tout ce que vous pouvez ouvrir</h2>
    {RUBRIQUES.filter(r => r[2]).map(([k, nom, l]) => <div className="plan-r" key={k}><h3>{nom}</h3><ul>{l.map(([c, p]) => <li key={c}><a href={p.fichier}><b>{p.menu}</b><span>{p.resume}</span>{plus[c] && <em>{plus[c]}</em>}<Fleche /></a></li>)}</ul></div>)}
    <div className="plan-r"><h3>Et aussi</h3><ul><li><a href="actualites.html"><b>{PAGES.actualites.menu}</b><span>La presse spécialisée en six langues, triée par sujet</span><Fleche /></a></li><li><a href="methode.html"><b>{PAGES.methode.menu}</b><span>Les sources, les calculs et leurs limites</span><Fleche /></a></li></ul></div>
  </section>;
}
function Sources() {
  const E = fluxSet(), M = fluxSet("mat");
  return <section className="srcs" aria-labelledby="srcs-t"><div><h2 className="titre" id="srcs-t">Des chiffres que vous pouvez vérifier</h2><p>Les valeurs viennent de sources publiques, nommées sur chaque page. Ce que L’Atlas estime est signalé : les routes, les scores et les effets d’une crise.</p><a className="aller" href="methode.html">Lire la méthode <Fleche /></a></div>
    <dl>
      <div><dt>Échanges entre pays</dt><dd>UN Comtrade : {fmt(E?.flux.length, 0)} liaisons pour l’énergie, {fmt(M?.flux.length, 0)} pour les matériaux. Relevé du {dateFr(E?.meta.extraction)}.</dd></div>
      <div><dt>Mise à jour</dt><dd>Automatique : l’actualité et les prix plusieurs fois par jour, les échanges chaque mois.</dd></div>
      <div><dt>Vos données</dt><dd>Votre dossier reste dans votre navigateur. Rien n’est envoyé.</dd></div>
      <div><dt>Accès</dt><dd>Gratuit aujourd’hui, sans compte à créer.</dd></div>
    </dl></section>;
}
function Nouvelles() {
  const l = [...fil().liste].sort((a, b) => (b.langue === LG) - (a.langue === LG)).slice(0, 4); if (!l.length) return null;
  return <section className="nouv" aria-labelledby="nouv-t"><div className="nouv-h"><h2 className="titre" id="nouv-t">Dernières nouvelles</h2><a className="aller" href="actualites.html">Tout le fil d’actualités <Fleche /></a></div>
    <ul>{l.map(a => <li key={a.url}><h3><Lien href={a.url} lang={a.langue}>{a.titre}</Lien></h3><p>{a.source}, {quand(a.ts)}<Langue l={a.langue} /></p></li>)}</ul></section>;
}
function Depart({ mien }) {
  const [k, poserK] = useState("lithium"), [pays, poserPays] = useState("FRA");
  const partir = e => { e.preventDefault(); ecrireDossier(d => { const n = nouvelIntrant(k); return mien ? { ...d, intrants: [...d.intrants, n] } : { v: 1, nom: "", pays, intrants: [n] }; }); location.href = "exposition.html#saisie"; };
  return <section className="depart" aria-labelledby="dep-t"><h2 className="titre" id="dep-t">Commencez par une ligne</h2>
    <form onSubmit={partir}><label><span>J’achète</span><ChoixRessource valeur={k} onChoix={poserK} /></label>{!mien && <label><span>pour une entreprise installée ici</span><ChoixPays valeur={pays} onChoix={poserPays} /></label>}<button className="btn">{mien ? "Ajouter à mon dossier" : "Voir mon exposition"} <Fleche /></button></form>
    <p>Les fournisseurs sont remplis d’avance avec les premiers exportateurs mondiaux. Vous les corrigez ensuite.</p></section>;
}

export default function Accueil({ pret = true }) {
  const mien = useMien();
  return <><Mer pret={pret} mien={mien} />{pret && <><Dossier mien={mien} /><Plan /><Sources /><Nouvelles /><Depart mien={mien} /></>}</>;
}
