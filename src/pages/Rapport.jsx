/* « Rapport mensuel » : une feuille A4 à imprimer ou à enregistrer en PDF, établie dans le navigateur. */
/* global CHANGEMENTS */
import { useEffect, useMemo, useState } from "react";
import { D, dateFr, fluxSet, fmt, nomPays } from "../lib/donnees.js";
import { decimales, nb, quand, signe } from "../lib/cours.js";
import { LG } from "../lib/langue.js";
import { MOTS } from "../lib/points.js";
import { risqueDe } from "../lib/risque.js";
import { POIDS, bilan, nomPassage, ressource, useDossier } from "../lib/exposition.js";
import { FACTEURS, composantes, enJours, me, options, pc, pointsFaibles, premierFacteur, tester } from "../lib/constats.js";
import { csv, ecrireNombre, nomFichier, telecharger } from "../lib/echange.js";
import { Lien, Titre } from "../composants/base.jsx";
import { Aller, Tete } from "../composants/Habillage.jsx";
import { BarreDossier, DossierVide, Niveau } from "../composants/Outils.jsx";
import { Echelle, Facteurs } from "../composants/Score.jsx";
import { AvecGuide } from "../composants/Guide.jsx";

/* ---------- Changements du mois, limités au dossier ---------- */
const journal = () => typeof CHANGEMENTS !== "undefined" ? CHANGEMENTS : { maj: null, evenements: [] };
const CLE_PRIX = { brut: "petrole", gnl: "gaz", elec: "electricite" };   // clé du dossier vers celle de prix.js
const note = x => Array.isArray(x) ? risqueDe(x) : x;
function duMois(mois, b) {
  const R = new Set(b.lignes.map(x => x.k)), P = new Set(b.pays.map(x => x.iso)), Q = new Set(b.passages.map(x => x.nom)), fam = new Set([...R].map(k => CLE_PRIX[k] || k)), l = journal().evenements.filter(e => e.d.startsWith(mois));
  const ids = new Map(D.prix.filter(p => fam.has(p.cle)).map(p => [p.id, p])), par = new Map();
  for (const e of l) if (e.t === "prix" && ids.has(e.id)) { const o = par.get(e.id); if (!o) par.set(e.id, { p: ids.get(e.id), de: e.de, a: e.a, d0: e.d, d: e.d }); else { if (e.d < o.d0) { o.d0 = e.d; o.de = e.de; } if (e.d > o.d) { o.d = e.d; o.a = e.a; } } }
  const prix = [...par.values()].map(o => ({ ...o, pct: o.de ? 100 * (o.a - o.de) / Math.abs(o.de) : null })).sort((a, b) => Math.abs(b.pct ?? 0) - Math.abs(a.pct ?? 0));
  const risques = l.filter(e => e.t === "risque" && Q.has(e.nom)).map(e => ({ ...e, de: note(e.de), a: note(e.a) })).filter(e => e.de && e.a && e.de !== e.a);
  const articles = l.filter(e => e.t === "article").map(e => { const r = (e.ressources || []).filter(k => R.has(k)), p = (e.pays || []).filter(k => P.has(k)), q = (e.passages || []).filter(k => Q.has(k)); return { ...e, sujets: [...r.map(k => ressource(k).nom), ...q.map(nomPassage), ...p.map(nomPays)], pts: 2 * !!r.length + 2 * !!q.length + !!p.length }; })
    .filter(e => e.pts).sort((a, b) => b.pts - a.pts || b.d.localeCompare(a.d));
  return { prix, risques, articles };
}
const nomMois = m => new Date(+m.slice(0, 4), +m.slice(5, 7) - 1, 15).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
const moisConnus = () => { const J = journal(), c = (J.maj || new Date().toISOString()).slice(0, 7); return [...new Set([c, ...J.evenements.filter(e => e.d.length >= 7).map(e => e.d.slice(0, 7))])].filter(m => m <= c).sort().reverse(); };
const longue = d => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

/* ---------- Commentaires, un par mois, gardés dans ce navigateur ---------- */
const LS = "atlas-rapport-commentaires";
const lireCom = () => { try { const o = JSON.parse(localStorage.getItem(LS)); return o && typeof o === "object" ? o : {}; } catch { return {}; } };
function useCommentaire(mois) {
  const [tous, poser] = useState(lireCom);
  return [typeof tous[mois] === "string" ? tous[mois] : "", t => { const o = { ...lireCom(), [mois]: t.slice(0, 4000) }; if (!t) delete o[mois]; poser(o); try { localStorage.setItem(LS, JSON.stringify(o)); } catch { /* navigation privée */ } }];
}
/* Pied et en-tête de chaque page imprimée ; un texte CSS ne doit contenir ni guillemet ni retour à la ligne bruts */
const texteCss = s => `"${String(s).replace(/["\\\n\r<>]/g, c => "\\" + c.charCodeAt(0).toString(16) + " ")}"`;
const pageCss = (gauche, droite, page) => `@page{size:A4;margin:18mm 15mm 18mm;@bottom-left{content:${texteCss(gauche)};font:8pt Geist,Arial,sans-serif;color:#4a4666}@bottom-right{content:${texteCss(page)} counter(page) " / " counter(pages);font:8pt Geist,Arial,sans-serif;color:#4a4666}@top-right{content:${texteCss(droite)};font:8pt Geist,Arial,sans-serif;color:#4a4666}}@page:first{@top-right{content:none}}`;

const Partie = ({ id, titre, children, cls = "" }) => <section id={id} className={"rp-s " + cls}><h2>{titre}</h2>{children}</section>;
function Achats({ b }) {
  return <div className="table-wrap" tabIndex={0} role="region" aria-label="Tableau des achats"><table className="data rp-a"><thead><tr><th scope="col">Achat</th><th scope="col">Score</th><th scope="col" className="num">Dépense par an</th><th scope="col">Premier fournisseur</th><th scope="col" className="num">Stock</th><th scope="col">Ce qui pèse le plus</th></tr></thead>
    <tbody>{b.lignes.map(x => <tr key={x.id}><th scope="row">{x.r.nom}</th><td><Niveau n={x.niveau} score={x.score} /></td><td className="num">{me(x.depense)}</td><td>{`${nomPays(x.lignes[0].iso)}, ${pc(x.lignes[0].part)}`}</td><td className="num">{enJours(x.stock)}</td><td>{FACTEURS[x.principal].court}</td></tr>)}</tbody>
    <tfoot><tr><th scope="row">Ensemble</th><td><Niveau n={b.niveau} score={b.score} /></td><td className="num">{me(b.depense)}</td><td /><td /><td /></tr></tfoot></table></div>;
}
const unite = (v, u) => LG === "en" && /^[$€]/.test(u) ? u[0] + v + u.slice(1) : `${v} ${u}`;
function Mois({ c, mois }) {
  const p = c.prix.slice(0, 10), a = c.articles.slice(0, 8);
  return <>
    <h3>Prix de référence</h3>
    {p.length ? <><div className="table-wrap" tabIndex={0} role="region" aria-label="Prix du mois"><table className="data rp-p"><thead><tr><th scope="col">Indice</th><th scope="col" className="num">Avant</th><th scope="col" className="num">Dernier relevé</th><th scope="col" className="num">Variation</th><th scope="col">Date</th><th scope="col">Source</th></tr></thead>
      <tbody>{p.map(x => { const d = Math.max(decimales(x.a), decimales(x.de)); return <tr key={x.p.id}><th scope="row">{x.p.nom}<small>{x.p.detail}</small></th><td className="num">{nb(x.de, Math.min(2, d))}</td><td className="num">{unite(nb(x.a, Math.min(2, d)), x.p.unite)}</td><td className={"num " + (x.pct > 0 ? "up" : x.pct < 0 ? "down" : "")}>{x.pct === null ? "Non calculée" : signe(x.pct, 1, " %")}</td><td>{quand(x.d)}</td><td>{x.p.source}</td></tr>; })}</tbody></table></div>
      {c.prix.length > p.length && <p className="rp-n">{`Les ${p.length} plus fortes variations sur ${c.prix.length} indices liés à vos achats.`}</p>}</> : <p>Aucun changement de prix relevé ce mois-ci pour vos achats.</p>}
    <h3>Notes de risque des détroits et canaux</h3>
    {c.risques.length ? <ul className="rp-l">{c.risques.map(e => <li key={e.nom + e.d}><b>{nomPassage(e.nom)}.</b> {`Note passée de « ${MOTS[e.de]} » à « ${MOTS[e.a]} » le ${quand(e.d)}.`}</li>)}</ul> : <p>Aucune note modifiée ce mois-ci sur vos routes.</p>}
    <h3>Dans la presse</h3>
    {a.length ? <><ul className="rp-l rp-art">{a.map(e => <li key={e.url}><Lien href={e.url} lang={e.langue}>{e.titre}</Lien><small>{`${e.source}, ${quand(e.d)}. Concerne : ${e.sujets.slice(0, 4).join(", ")}.`}</small></li>)}</ul>
      <p className="rp-n">{c.articles.length > a.length ? `${a.length} articles sur ${c.articles.length} repérés par mots-clés dans les titres, sans lecture du contenu.` : "Articles repérés par mots-clés dans les titres, sans lecture du contenu."}</p></> : <p>{`Aucun article repéré sur vos achats pour ce mois : ${nomMois(mois)}.`}</p>}
  </>;
}
const abrege = (l, n = 6) => l.length > n + 1 ? `${l.slice(0, n).join(", ")} et ${l.length - n} de plus` : l.join(", ");
function Essais({ essais }) {
  return <><div className="table-wrap" tabIndex={0} role="region" aria-label="Résultat des scénarios"><table className="data rp-e"><thead><tr><th scope="col">Scénario</th><th scope="col" className="num">Durée</th><th scope="col">Achats touchés</th><th scope="col">Stock épuisé avant la fin</th><th scope="col" className="num">Dépense bloquée</th><th scope="col" className="num">Retard maximal</th></tr></thead>
    <tbody>{essais.map(s => <tr key={s.id}><th scope="row">{s.nom}</th><td className="num">{enJours(s.s.duree)}</td><td>{s.touchees.length ? abrege(s.touchees.map(x => x.r.nom)) : "Aucun effet direct"}</td><td>{s.ruptures.length ? <strong>{abrege(s.ruptures.map(x => `${x.r.nom} (${enJours(x.tient)})`))}</strong> : "Non"}</td><td className="num">{s.arisque > 0 ? me(s.arisque) : "0"}</td><td className="num">{s.ret > .5 ? enJours(s.ret) : "0"}</td></tr>)}</tbody></table></div>
    <p className="rp-n">Entre parenthèses : nombre de jours avant l’épuisement du stock. La dépense bloquée est la part de vos achats qui n’arriverait pas pendant la crise. Effets directs seulement, sans hausse de prix. Les scénarios qui épuisent le plus de stocks viennent en premier.</p></>;
}
function Feuille({ d, b, mois, com, ecrire }) {
  const c = useMemo(() => composantes(b), [b]), essais = useMemo(() => tester(d), [d]), opt = useMemo(() => options(d, b, essais), [d, b, essais]), faibles = useMemo(() => pointsFaibles(b, d.pays), [b, d.pays]), ch = useMemo(() => duMois(mois, b), [mois, b]);
  const premier = premierFacteur(c, POIDS), pire = essais[0], maj = journal().maj, F = fluxSet()?.meta || {}, nom = d.nom || "Dossier sans nom", titre = `Rapport d’exposition, ${nomMois(mois)}`, x = b.lignes[0];
  const phrases = [
    `Le score d’exposition est de ${b.score} sur 100, niveau ${MOTS[b.niveau]}, pour ${me(b.depense)} d’achats par an.`,
    `L’achat le plus exposé est noté ${x.score} sur 100 : ${x.r.nom}. Ce qui pèse le plus sur l’ensemble : ${FACTEURS[premier].court}.`,
    faibles.length ? `Premier point à traiter, ${faibles[0].sujet} : ${faibles[0].texte}` : null,
    !pire.touchees.length ? `Aucun des ${essais.length} scénarios de crise testés ne touche directement vos achats.` : pire.ruptures.length ? `Sur ${essais.length} scénarios de crise testés, le plus lourd est le suivant : ${pire.nom}. Le stock s’épuiserait avant la fin pour ${abrege(pire.ruptures.map(y => y.r.nom), 4)}.` : `Sur ${essais.length} scénarios de crise testés, vos stocks suffisent à chaque fois. Le plus lourd reste : ${pire.nom}.`,
    `Relevé du mois, pour vos achats, vos pays et vos détroits : ${ch.prix.length > 1 ? `${fmt(ch.prix.length)} indices de prix modifiés` : ch.prix.length ? "1 indice de prix modifié" : "aucun prix modifié"}, ${ch.articles.length > 1 ? `${fmt(ch.articles.length)} articles de presse` : ch.articles.length ? "1 article de presse" : "aucun article de presse"}.`
  ].filter(Boolean);
  useEffect(() => { const t = document.title, a = () => { document.title = `Atlas-${nomFichier(nom)}-${mois}`; }, z = () => { document.title = t; }; addEventListener("beforeprint", a); addEventListener("afterprint", z); return () => { z(); removeEventListener("beforeprint", a); removeEventListener("afterprint", z); }; }, [nom, mois]);
  return <article className="feuille" aria-label={titre}>
    <style>{pageCss(`${nom} · ${longue(new Date())}`, `${titre} · L’Atlas`, "Page ")}</style>
    <header className="rp-t"><div><h1>{nom}</h1><p>{titre}</p></div><dl><div><dt>Établi le</dt><dd>{longue(new Date())}</dd></div><div><dt>Livraison</dt><dd>{nomPays(d.pays)}</dd></div><div><dt>Données</dt><dd>{maj ? longue(maj) : "Date inconnue"}</dd></div></dl></header>
    {d.exemple && <p className="rp-ex">Exemple : entreprise et achats inventés. Les données de marché sont réelles.</p>}
    <Partie id="rp-synthese" titre="Synthèse"><ul className="rp-sy">{phrases.map(p => <li key={p}>{p}</li>)}</ul></Partie>
    <section className={"rp-s rp-com" + (com.trim() ? "" : " no-print")}><h2 id="t-com">Commentaire</h2>
      <textarea className="zone no-print" aria-labelledby="t-com" maxLength={4000} rows={4} placeholder="Décisions prises, points à discuter, contexte de l’entreprise. Ce texte figurera dans le PDF." value={com} onChange={e => ecrire(e.target.value)} />
      <p className="rp-ct">{com}</p></section>
    <Partie id="rp-score" titre="Score et composantes" cls="bloc"><div className="rp-sc"><div><p className="bi-n"><b>{b.score}</b><span>sur 100</span><Niveau n={b.niveau} /></p><Echelle score={b.score} /></div><Facteurs c={c} premier={premier} /></div>
      <p className="rp-n">Le score reflète votre dossier et les données du jour. Seuls les changements ci-dessous dépendent du mois choisi.</p></Partie>
    <Partie titre="Vos achats"><Achats b={b} /></Partie>
    <Partie id="rp-mois" titre={`Changements du mois : ${nomMois(mois)}`}><Mois c={ch} mois={mois} /></Partie>
    <Partie id="rp-crises" titre="Vos achats face aux crises"><Essais essais={essais} /></Partie>
    <Partie id="rp-options" titre="Options à étudier">{opt.length ? <ul className="rp-o">{opt.map(o => <li key={o.cle}><span className="tag">{o.genre}</span><p><b>{o.sujet}.</b> {o.texte}</p></li>)}</ul> : <p>Nos règles ne relèvent pas d’option nette : fournisseurs répartis, stocks suffisants dans les scénarios testés.</p>}
      <p className="rp-n">Pistes calculées à partir de votre dossier, à vérifier avec vos fournisseurs. Ce ne sont ni des recommandations d’achat ni des conseils en investissement.</p></Partie>
    <Partie titre="Sources et méthode" cls="bloc"><p>{`Échanges : UN Comtrade, extraction du ${F.extraction ? dateFr(F.extraction) : "—"}. Production et réserves : organismes cités dans chaque fiche de L’Atlas. Prix : organismes indiqués dans le tableau. Presse : titres relevés automatiquement.`}</p>
      <p>Le score réunit quatre mesures : concentration de vos fournisseurs (30 %), risque des pays fournisseurs (30 %), concentration du marché mondial (25 %), détroits et canaux sur la route (15 %). Les achats sont pondérés par la dépense et l’importance. Routes, retards et effets des crises sont des estimations comparatives, pas des prévisions.</p>
      <p>Rapport établi dans votre navigateur, sans envoi de vos données. Méthode complète : <a href="methode.html#exposition">atlantideroot.github.io/atlas/methode.html</a></p></Partie>
  </article>;
}
const ETAPES = [
  { id: "rp-reglages", titre: "Préparer le rapport", texte: "Choisissez le mois, ajoutez un commentaire si besoin, puis enregistrez le document en PDF depuis la fenêtre d’impression.", limite: "Seuls les changements dépendent du mois choisi. Le score utilise toujours votre dossier actuel et les données du jour." },
  { id: "rp-synthese", titre: "La synthèse", texte: "Quelques phrases pour un lecteur pressé : le score, l’achat le plus exposé, le premier point à traiter, la crise la plus lourde et ce qui a bougé.", calcul: ["Ces phrases sont composées par des règles fixes à partir de vos chiffres. Aucune intelligence artificielle n’intervient."] },
  { id: "rp-score", titre: "Le score et vos achats", texte: "Les mêmes résultats que dans « Mon exposition », sous une forme à imprimer." },
  { id: "rp-mois", titre: "Les changements du mois", texte: "Les prix, les notes de risque et les articles liés à vos achats, vos pays fournisseurs et vos détroits.", calcul: ["Les articles qui touchent à la fois une ressource et un pays de votre dossier passent en premier."] },
  { id: "rp-crises", titre: "Les crises testées", texte: "Une série de scénarios fixes, toujours les mêmes, pour comparer un mois avec l’autre.", calcul: ["Le tableau montre l’achat touché, le jour où le stock s’épuise et la dépense bloquée."] },
  { id: "rp-options", titre: "Les options à étudier", texte: "Des pistes tirées de votre dossier : autre répartition des achats, stock plus long, autorisations à vérifier.", limite: "Ce ne sont ni des recommandations d’achat ni des conseils en investissement." }
];
export default function Rapport() {
  const d = useDossier(), b = useMemo(() => bilan(d), [d]), M = useMemo(moisConnus, []), [mois, choisir] = useState(M[0]), [com, ecrire] = useCommentaire(mois), plein = b.lignes.length > 0;
  const table = () => telecharger(`atlas-${nomFichier(d.nom)}-${mois}.csv`, csv([["Achat", "Score sur 100", "Niveau", "Dépense (M€ par an)", "Stock (jours)", "Importance (1 à 3)", "Premier fournisseur", "Part du premier fournisseur (%)", ...Object.values(FACTEURS).map(f => f.nom)],
    ...b.lignes.map(x => [x.r.nom, x.score, MOTS[x.niveau], ecrireNombre(x.depense), ecrireNombre(x.stock), x.vital, nomPays(x.lignes[0].iso), ecrireNombre(Math.round(10 * x.lignes[0].part) / 10), ...Object.keys(FACTEURS).map(k => ecrireNombre(Math.round(x.composantes[k])))])]), "text/csv");
  return <>
    <BarreDossier page="rapport" />
    <AvecGuide page="rapport" etapes={ETAPES}>
    <div className="no-print"><Tete><Titre>Rapport mensuel</Titre><p className="lede">Votre exposition et ce qui a changé dans le mois, en quelques pages prêtes pour la direction.</p></Tete></div>
    {!plein ? <DossierVide>Le rapport se remplit à partir de vos achats. Indiquez-les une fois ; tout reste dans votre navigateur.</DossierVide> : <>
      <div className="rp-outils no-print" id="rp-reglages"><label className="champ"><span>Mois des changements</span><select className="field" value={mois} onChange={e => choisir(e.target.value)}>{M.map((m, i) => <option key={m} value={m}>{i ? nomMois(m) : `${nomMois(m)} (en cours)`}</option>)}</select></label>
        <button type="button" className="btn" onClick={() => window.print()}>Enregistrer en PDF</button><button type="button" className="btn ghost" onClick={table}>Exporter les achats en CSV</button><Aller href="dossier.html">Modifier le dossier</Aller>
        <p className="faint">Dans la fenêtre d’impression, choisissez « Enregistrer au format PDF ». Le journal des changements couvre les 90 derniers jours.</p></div>
      <Feuille d={d} b={b} mois={mois} com={com} ecrire={ecrire} /></>}
    </AvecGuide>
  </>;
}
