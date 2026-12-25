import { useEffect, useMemo, useRef, useState } from "react";
import { COLORS, D, doux, net } from "../lib/donnees.js";
import { LG, repere, traduit, tt } from "../lib/langue.js";
import { aVote, basculer, charger, palmares, partage, total, useVotes } from "../lib/votes.js";
import { Fleche, Langue, Lien, nomLangue, Photo, Puce, Segments, useIndex, useSectionActive } from "../composants/base.jsx";

const INK = { petrole: COLORS.brut, gaz: COLORS.gaz, electricite: COLORS.elec, renouvelables: COLORS.solaire, nucleaire: COLORS.nucleaire, charbon: COLORS.charbon, hydrogene: COLORS.hydrogene, mines: COLORS.cuivre, politiques: COLORS.accent, maritime: COLORS.gnl, autres: "#536a7a" };
const ORDRE = ["petrole", "gaz", "electricite", "renouvelables", "nucleaire", "mines", "politiques", "maritime", "hydrogene", "charbon"];
const COURT = { electricite: "Électricité", renouvelables: "Renouvelables", mines: "Matériaux", politiques: "Politiques", maritime: "Maritime", hydrogene: "Hydrogène" };
const NOW = Date.now(), JOUR = 864e5;
const prep = a => ({ ...a, ts: Date.parse((a.t || a.date + "T12:00") + "Z") });
const dom0 = a => a.domaines?.[0] || "autres", zoneDe = a => a.zones?.find(z => z !== "Monde");
const heure = ts => new Date(ts).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }), jour = ts => new Date(ts).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
const quand = a => { const h = (NOW - a.ts) / 36e5; return h < 1 ? `il y a ${Math.max(1, Math.round(h * 60))} min` : h < 24 ? `il y a ${Math.round(h)} h` : jour(a.ts); };
const bref = a => NOW - a.ts < JOUR ? heure(a.ts) : jour(a.ts);
let META, RECENTS, DOM, BYID; const mois = {};
function preparer() { META = D.actusMeta; DOM = new Map(traduit(META.domaines || [])); RECENTS = D.actus.filter(a => a.id).map(prep); BYID = new Map(RECENTS.map(a => [a.id, a])); }
const chargerMois = m => mois[m] ||= fetch(`assets/data/actus/${m}.json`).then(r => r.json()).then(l => l.filter(a => a.id).map(prep), () => []).then(l => { l.forEach(a => BYID.has(a.id) || BYID.set(a.id, a)); return l; });

const Tri = () => <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1.5 11 10H1Z" /></svg>;
function Vote({ a, grand }) {
  useVotes(); const e = useRef(null);
  return <button ref={e} type="button" className="vote" aria-pressed={aVote(a.id)} aria-label={`Intéressant : ${a.titre}`} title="Je trouve cet article intéressant" onClick={() => { basculer(a.id); const c = e.current.classList; c.remove("pop"); void e.current.offsetWidth; c.add("pop"); }}><Tri /><span className="n">{total(a.id)}</span>{grand && <span className="l">Intéressant</span>}</button>;
}
const Hl = ({ a, as: B = "h3" }) => <B className="hl"><Lien href={a.url} lang={a.langue}>{a.titre}</Lien><Langue l={a.langue} /></B>;
const Meta = ({ a, grand }) => <p className="meta"><span className="src">{a.source}</span><span>{quand(a)}</span><Vote a={a} grand={grand} /></p>;
const Kick = ({ a }) => <p className="kick">{DOM.get(dom0(a)) || "Énergie"}{zoneDe(a) && <span> · {tt(zoneDe(a))}</span>}</p>;
const Repere = ({ a }) => a.repere ? <p className="chapo"><b>Repère</b> {repere(a.repere)}</p> : null;
function Carte({ a, cls = "", img = true, tag, chapo, grand, eager }) {
  return <article className={`art ${cls}${img ? "" : " sans-img"}`} style={{ "--k": INK[dom0(a)] }}>{img && <Photo img={a.img} eager={eager} petite={cls === "breve"} />}<div className="bd"><Kick a={a} /><Hl a={a} as={tag} />{chapo && <Repere a={a} />}<Meta a={a} grand={grand} /></div></article>;
}
const Depeche = ({ a }) => <li className="dp art" style={{ "--k": INK[dom0(a)] }}><time dateTime={a.t || a.date}>{jour(a.ts)}<span>{heure(a.ts)}</span></time><div className="bd"><Kick a={a} /><Hl a={a} /><Repere a={a} /><Meta a={a} /></div><Photo img={a.img} petite /></li>;

/* Choix éditorial automatique (sans IA) : votes, fraîcheur, repère */
const note = a => total(a.id) * 4 + (a.repere ? 1.5 : 0) + Math.max(0, 3 - (NOW - a.ts) / 36e5 / 16) + ({ en: 0, [LG]: 1 }[a.langue] ?? -2);   // la une privilégie le français, puis l'anglais
const coeur = a => !["maritime", "autres"].includes(dom0(a));   // la une parle d'abord d'énergie et de matériaux
/* du plus récent au plus ancien, un seul article par média, français et anglais d'abord */
const varies = (l, deja = []) => { const s = new Set(deja.filter(Boolean).map(a => a.source)), lu = a => a.langue === LG || a.langue === "en"; return [...l].sort((a, b) => lu(b) - lu(a) || b.ts - a.ts).filter(a => !s.has(a.source) && s.add(a.source)); };
function composer() {
  const pris = new Set(), vues = new Set(), prendre = a => (pris.add(a.id), a.img && vues.add(a.img), a), neuve = a => !vues.has(a.img),   // une image ne sert qu'une fois à la une et dans les rubriques
     frais = RECENTS.filter(a => NOW - a.ts < 72 * 36e5), pool = [...(frais.length >= 14 ? frais : RECENTS)].sort((a, b) => note(b) - note(a));
  const lead = prendre(pool.find(a => a.repere && coeur(a)) || pool.find(coeur) || pool[0]), S = { [lead.source]: 1 }, Do = { [dom0(lead)]: 1 };
  const choisir = (n, ok) => { const o = []; for (const a of pool) { if (o.length >= n) break; const d = dom0(a); if (pris.has(a.id) || !ok(a) || S[a.source] >= 2 || Do[d] >= 2) continue; o.push(prendre(a)); S[a.source] = (S[a.source] || 0) + 1; Do[d] = (Do[d] || 0) + 1; } return o; };
  const plus = choisir(3, a => neuve(a) && coeur(a)), breves = choisir(4, neuve);
  const rubs = ORDRE.map(k => {
    const l = RECENTS.filter(a => a.domaines?.includes(k) && !pris.has(a.id)).sort((a, b) => note(b) - note(a)); if (l.length < 2) return null;
    const big = l.find(neuve) || l[0]; vues.add(big.img); const img = l.find(a => a !== big && neuve(a)); if (img) vues.add(img.img);
    return { k, big, img, reste: varies(l.filter(a => a !== big && a !== img), [big, img]).slice(0, img ? 3 : 4), n: RECENTS.filter(a => a.domaines?.includes(k)).length };
  }).filter(Boolean);
  return { lead, plus, breves, rubs };
}
function Continu({ l }) {
  const [fige, poser] = useState(false);
  const items = double => l.map(a => <li key={(double ? "b" : "") + a.id} aria-hidden={double || undefined}><time>{bref(a)}</time><Lien href={a.url} tabIndex={double ? -1 : undefined}>{a.titre}</Lien></li>);
  return <div className={"continu" + (fige ? " fige" : "")}><b><i className="voyant" />En continu</b><div className="defile" tabIndex={0} aria-label="Dernières dépêches"><ul>{items(false)}{items(true)}</ul></div>
    <button type="button" className="btn mini" id="defilePause" aria-label={fige ? "Reprendre le défilement" : "Mettre le défilement en pause"} onClick={() => poser(!fige)}>{fige ? "Reprendre" : "Pause"}</button></div>;
}
function Palmares() {
  const v = useVotes(), [p, poserP] = useState("jour"), [l, poserL] = useState([]);
  useEffect(() => {
    let la = true; const t = setTimeout(async () => {
      const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - { jour: 0, semaine: 6, mois: 29 }[p]);
      const r = await palmares(d); if (r.some(x => !BYID.has(x.article))) await Promise.all((META.mois || []).slice(0, 2).map(m => chargerMois(m[0])));
      if (la) poserL(r.map(x => BYID.get(x.article)).filter(Boolean).slice(0, 8));
    }, v ? 600 : 0);
    return () => { la = false; clearTimeout(t); };
  }, [v, p]);
  return <aside className="rail" id="palmares" aria-labelledby="palTitre"><div className="rail-in"><h2 id="palTitre">Les plus intéressants</h2><p className="sub">Classés par les votes des lecteurs.</p>
    <Segments label="Période du classement" options={[["jour", "Aujourd’hui"], ["semaine", "7 jours"], ["mois", "30 jours"]]} valeur={p} onChoix={poserP} />
    <ol className="pal" aria-live="polite">{l.length ? l.map(a => <li className="art" key={a.id} style={{ "--k": INK[dom0(a)] }}><Hl a={a} /><p className="meta"><span className="src">{a.source}</span><Vote a={a} /></p></li>)
      : <li className="pal-vide">Aucun vote {{ jour: "aujourd’hui", semaine: "ces 7 derniers jours", mois: "ces 30 derniers jours" }[p]} pour l’instant. Un article vous a été utile ? Cliquez sur <Tri /> pour le faire remonter ici.</li>}</ol>
    <p className="pal-note">{partage ? "Un vote par article et par navigateur, sans compte ni connexion." : "Pour l’instant, ce classement reflète vos propres votes."}</p></div></aside>;
}
/* visible sur écran étroit tant que le classement n'est pas à l'écran */
function BoutonPalmares() {
  const [vu, poser] = useState(false);
  useEffect(() => { const f = () => { const r = document.getElementById("palmares").getBoundingClientRect(); poser(scrollY > 400 && (r.bottom < 0 || r.top > innerHeight)); }; addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, []);
  return <a className={"pal-fab" + (vu ? " show" : "")} href="#palmares"><Tri />Les plus intéressants</a>;
}
function Depeches({ dom, poserDom, zone, poserZone }) {
  const [per, poserPer] = useState("recents"), [liste, poserListe] = useState(RECENTS), [nb, poserNb] = useState(20), [lg, poserLg] = useState("");
  useEffect(() => { poserNb(20); }, [dom, zone, per, lg]);
  const periode = async m => { poserPer(m); if (m === "recents") return poserListe(RECENTS); poserListe(null); const l = await chargerMois(m); poserListe(l); charger(l.map(a => a.id)); };
  const garde = (a, d, z, g = lg) => (!d || a.domaines?.includes(d)) && (!z || a.zones?.includes(z)) && (!g || a.langue === g), L = liste || [], sel = useMemo(() => L.filter(a => garde(a, dom, zone)).sort((a, b) => b.ts - a.ts), [liste, dom, zone, lg]);
  const puce = (k, l, n, on, f) => <Puce key={k} on={on} disabled={!n} onClick={() => f(k)}>{l} <span className="faint num">{n}</span></Puce>, nD = k => L.filter(a => garde(a, k, zone)).length, nZ = k => L.filter(a => garde(a, dom, k)).length, nL = k => L.filter(a => garde(a, dom, zone, k)).length;
  const nomMois = m => new Date(m + "-15T12:00:00Z").toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  return <section className="depeches" id="depeches"><div className="sec-h"><h2 className="titre">Toutes les dépêches</h2><p>Titres et liens d’origine · classement automatique par mots-clés</p></div>
    <div className="filters" role="group" aria-label="Filtres des dépêches">
      <div className="filter-row"><span className="lbl">Période</span><Segments label="Période" options={[["recents", `${META.jours || 30} derniers jours`], ...(META.mois || []).map(([m]) => [m, nomMois(m)])]} valeur={per} onChoix={periode} /></div>
      <div className="filter-row"><span className="lbl">Rubrique</span><div className="chips defilant">{puce("", "Toutes", nD(""), !dom, poserDom)}{[...DOM].map(([k, l]) => puce(k, l, nD(k), dom === k, poserDom))}</div></div>
      <div className="filter-row"><span className="lbl">Région</span><div className="chips defilant">{puce("", "Toutes", nZ(""), !zone, poserZone)}{(META.zones || []).map(k => puce(k, k === "Monde" ? "Monde / non précisée" : tt(k), nZ(k), zone === k, poserZone))}</div></div>
      <div className="filter-row"><span className="lbl">Langue</span><div className="chips defilant">{puce("", "Toutes", nL(""), !lg, poserLg)}{[LG, "fr", "en", "es", "pt", "de", "it"].filter((k, i, l) => l.indexOf(k) === i).filter(k => L.some(a => a.langue === k)).map(k => puce(k, nomLangue(k), nL(k), lg === k, poserLg))}</div></div></div>
    <p className="count" aria-live="polite">{liste && `${sel.length} dépêche${sel.length > 1 ? "s" : ""}`}</p>
    <ol className="dp-list">{!liste ? <li className="faint">Chargement…</li> : sel.length ? sel.slice(0, nb).map(a => <Depeche key={a.id} a={a} />) : <li className="faint">Aucune dépêche pour ces filtres.</li>}</ol>
    {sel.length > nb && <button type="button" className="btn ghost news-more" onClick={() => poserNb(nb + 30)}>Afficher plus ({sel.length - nb} restantes)</button>}</section>;
}

/* ---------- Boîte à outils OSINT ---------- */
const domaine = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
const Surligne = ({ t, q }) => { const i = q ? net(t).indexOf(q) : -1; return i < 0 ? t : <>{t.slice(0, i)}<mark>{t.slice(i, i + q.length)}</mark>{t.slice(i + q.length)}</>; };
const ETAPES = [
  ["Poser la question et les indicateurs", "Partir d’un point critique (ex. Ormuz, TurkStream) et définir ce qui signalerait une rupture : baisse des transits, hausse des primes d’assurance, arrêt d’un terminal, nouvelle sanction.", ["EIA — International", "Statistical Review"]],
  ["Suivre les navires (AIS)", "Compter les pétroliers et méthaniers qui franchissent le goulet, repérer les coupures d’AIS, les transbordements en mer et les navires « sombres ». Comparer à la moyenne des semaines précédentes.", ["MarineTraffic", "Global Fishing Watch", "VesselFinder"]],
  ["Observer les sites par satellite", "Imagerie Sentinel-2 (optique) et Sentinel-1 (radar, à travers les nuages) des terminaux, réservoirs et raffineries : méthaniers à quai, hauteur des toits flottants, nappes d’hydrocarbures.", ["Copernicus Browser"]],
  ["Mesurer l’activité par la chaleur", "Les détections VIIRS de torchage et d’incendies révèlent une production qui reprend, une installation à l’arrêt ou une frappe sur un site, souvent avant les communiqués.", ["NASA FIRMS", "Global Gas Flaring"]],
  ["Confronter aux douanes et aux flux déclarés", "Vérifier dans les statistiques douanières (codes SH 2709, 2710, 2711) et les plateformes de transparence que les volumes physiques observés se retrouvent dans les échanges déclarés.", ["UN Comtrade", "ENTSOG", "Russia Fossil"]],
  ["Recouper avec la presse et les sanctions", "Croiser avec les dépêches spécialisées, les avis de navigation et les listes de sanctions (navires, armateurs) pour attribuer, dater et qualifier l’événement.", ["OFAC", "OpenSanctions", "Argus"]]
];
function Outils() {
  const S = D.osint, cats = useIndex(() => [...new Set(S.map(s => s.categorie))]), [cat, poserCat] = useState(""), [acces, poserAcces] = useState(""), [q, poserQ] = useState(""), t = net(q.trim());
  const l = S.filter(s => (!cat || s.categorie === cat) && (!acces || s.acces === acces) && (!t || net(`${s.nom} ${s.description} ${s.categorie} ${domaine(s.url)}`).includes(t)));
  return <section className="outils"><h2 className="sec" id="outils">Boîte à outils OSINT <small>{S.length} sources · {cats.length} catégories</small></h2>
    <div className="tools-bar"><div><input className="field" type="search" placeholder="Rechercher un outil, un usage…" autoComplete="off" aria-label="Rechercher une source OSINT" value={q} onChange={e => poserQ(e.target.value)} />
      <Segments label="Filtrer par accès" options={[["", "Tout accès"], ["Gratuit", tt("Gratuit")], ["Freemium", tt("Freemium")], ["Payant", tt("Payant")]]} valeur={acces} onChoix={poserAcces} /></div>
      <div className="chips defilant" role="group" aria-label="Catégories"><Puce on={!cat} onClick={() => poserCat("")}>Toutes</Puce>{cats.map(c => <Puce key={c} on={cat === c} onClick={() => poserCat(c)}>{c} <span className="faint num">{S.filter(s => s.categorie === c).length}</span></Puce>)}</div></div>
    {!l.length && <div className="empty">Aucune source ne correspond{q && ` : ${q}`}.</div>}
    {cats.map(c => { const x = l.filter(s => s.categorie === c); return x.length > 0 && <section className="cat" key={c}><div className="cat-head"><h3>{c}</h3><span>{x.length} source{x.length > 1 ? "s" : ""}</span></div>
      <div className="grid c3">{x.map(s => <Lien key={s.url + s.nom} className="card tool" href={s.url}><span className="row"><b><Surligne t={s.nom} q={t} /></b><span className={"tag " + ({ Gratuit: "free", Payant: "paid" }[s.acces] || "fm")}>{tt(s.acces)}</span></span><p><Surligne t={s.description} q={t} /></p><span className="dom"><span>{domaine(s.url)}</span><Fleche d="coin" /></span></Lien>)}</div></section>; })}
    <h2 className="sec" id="methode">Méthode de veille <small>Flux de travail de l’analyste</small></h2>
    <ol className="steps">{ETAPES.map(([ti, d, o], i) => <li className="step" key={ti}><span className="n" aria-hidden="true">{i + 1}</span><h3>{ti}</h3><p>{d}</p><span className="tools">{o.map(x => S.find(s => net(s._nom || s.nom).includes(net(x)))).filter(Boolean).map(s => <Lien key={s.nom} className="tag" href={s.url}>{s.nom.split(" — ")[0]}</Lien>)}</span></li>)}</ol>
    <article className="note warn" style={{ "--nc": "var(--danger)" }}><h3>Recouper avant de conclure</h3><p>Un signal AIS peut être falsifié, une image satellite mal datée, une dépêche reprise sans vérification. Une information n’est retenue que si au moins deux sources indépendantes, de nature différente, la confirment.</p></article></section>;
}
export default function Actualites() {
  useIndex(preparer);
  const [votes, poserVotes] = useState(0), [dom, poserDom] = useState(""), [zone, poserZone] = useState("");
  /* les votes peuvent modifier la une : on la recompose une fois les totaux connus */
  useEffect(() => { if (partage) charger(RECENTS.map(a => a.id)).then(() => poserVotes(1)); }, []);
  const C = useMemo(() => RECENTS.length ? composer() : null, [votes]), dern = useIndex(() => [...RECENTS].sort((a, b) => b.ts - a.ts).slice(0, 12));
  const nav = [["une", "À la une"], ...(C?.rubs || []).map(({ k }) => ["r-" + k, COURT[k] || DOM.get(k)]), ["monde", "Monde"], ["depeches", "Dépêches"], ["outils", "Outils OSINT"]], actif = useSectionActive(nav.map(x => x[0]), "-130px 0px -55% 0px");
  useEffect(() => { if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView(); }, []);
  const maj = new Date(META.majT || META.maj);
  return <><div className="journal">
    <header className="mast"><div className="mast-line"><b>{new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).replace(/^./, c => c.toUpperCase())}</b><span className="hide-s">{RECENTS.length} articles · {new Set(RECENTS.map(a => a.source)).size} sources · {META.jours || 30} derniers jours</span><span>{maj.getUTCHours() < 12 ? "Édition du matin" : "Édition du soir"}{META.majT && ` · mise à jour à ${heure(maj)}`}</span></div>
      <h1>Le Fil de l’Atlas</h1><p className="tagline">Énergie, matériaux critiques et routes d’approvisionnement : les titres de {META.sources.length} organismes publics et médias spécialisés du monde entier, relevés deux fois par jour et classés par rubrique et par région.</p></header>
    {C ? <><nav className="rubriques" aria-label="Rubriques"><ul>{nav.map(([k, l]) => <li key={k}><a href={"#" + k} aria-current={k === actif}>{l}</a></li>)}</ul></nav>
      <Continu l={dern} />
      <div className="front">
        <section className="une" id="une" aria-label="À la une"><div className="une-main"><Carte key={C.lead.id} a={C.lead} cls="lead" tag="h2" chapo grand eager /><div className="lead-plus">{C.plus.map(a => <Carte key={a.id} a={a} />)}</div><div className="breves">{C.breves.map(a => <Carte key={a.id} a={a} cls="breve" />)}</div></div>
          <aside className="fil" aria-label="Le fil"><div className="fil-h"><h2>Le fil</h2><a href="#depeches">Tout le fil</a></div><ol>{dern.slice(0, 10).map(a => <li key={a.id}><time dateTime={a.t || a.date}>{bref(a)}</time><Hl a={a} /><span className="src">{a.source}</span></li>)}</ol></aside></section>
        <Palmares />
        <section className="rubs" aria-label="Rubriques">{C.rubs.map(r => <section className="rub" id={"r-" + r.k} key={r.k} style={{ "--k": INK[r.k] }}><div className="rub-head"><h2>{DOM.get(r.k)}</h2><button type="button" onClick={() => { poserDom(r.k); poserZone(""); document.getElementById("depeches").scrollIntoView({ behavior: doux }); }}>Toutes ({r.n})</button></div>
          <div className="rub-grid"><Carte key={r.big.id} a={r.big} cls="big" chapo />{r.img && <Carte key={r.img.id} a={r.img} />}{r.reste.map(a => <Carte key={a.id} a={a} cls="txt" img={false} />)}</div></section>)}</section>
        <section className="bref" id="monde"><div className="sec-h"><h2 className="titre">Le monde en bref</h2><p>Les dernières dépêches par région</p></div><div className="zones">{(META.zones || []).filter(z => z !== "Monde").map(z => { const l = varies(RECENTS.filter(a => a.zones?.includes(z))).slice(0, 4); return l.length > 0 && <div className="zone" key={z}><h3>{tt(z)}</h3><ul>{l.map(a => <li key={a.id}><Lien href={a.url} lang={a.langue}>{a.titre}</Lien><Langue l={a.langue} /><span>{a.source} · {quand(a)}</span></li>)}</ul></div>; })}</div></section>
      </div>
      <Depeches {...{ dom, poserDom, zone, poserZone }} /></> : <p className="empty">Le fil d’actualités est momentanément indisponible.</p>}
    <Outils />
    <p className="next-link"><a className="btn ghost" href="points-critiques.html">Voir les points critiques sur la carte <Fleche /></a></p>
  </div>{C && <BoutonPalmares />}</>;
}
