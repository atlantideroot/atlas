/* « Mon exposition » : le dossier du client, son score et ce qui l'explique. Tout reste dans le navigateur. */
import { useEffect, useMemo, useRef, useState } from "react";
import { couleurRisque, doux, fmt, nomPays } from "../lib/donnees.js";
import { EXEMPLE, POIDS, bilan, depuisLien, ecrireDossier, effacerDossier, nomPassage, nouvelIntrant, ressource, useDossier, versLien } from "../lib/exposition.js";
import { FACTEURS, composantes, enJours, ficheUrl, me, mots, pc, pointsFaibles, premierFacteur, urlAlternatives, urlPassage, urlPays } from "../lib/constats.js";
import { MOTS } from "../lib/points.js";
import { csv, lignesCsv, lireCsv, lireJson, nomFichier, telecharger, trier } from "../lib/echange.js";
import { Fleche, Section, Titre, useAncre } from "../composants/base.jsx";
import { Aller, Tete } from "../composants/Habillage.jsx";
import { BarreDossier, ChoixPays, ChoixRessource, Niveau, essayer } from "../composants/Outils.jsx";
import { Echelle, Facteurs } from "../composants/Score.jsx";
import { Chaine } from "../composants/Chaine.jsx";
import { Saisie, modifier } from "../composants/Saisie.jsx";

const vers = id => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: doux, block: "start" }));
const reel = d => d.intrants.length > 0 && !d.exemple;
export const cleCommentaires = "atlas-rapport-commentaires";

/* ---------- Résultat ---------- */
function Resultat({ d, b }) {
  const c = useMemo(() => composantes(b), [b]), p = premierFacteur(c, POIDS), x = b.lignes[0];
  return <section className="card bilan" aria-labelledby="t-score">
    <div className="bi-s"><h2 id="t-score">Votre score d’exposition</h2>
      <p className="bi-n"><b>{b.score}</b><span>sur 100</span><Niveau n={b.niveau} /></p>
      <Echelle score={b.score} />
      <p className="bi-t">{`${me(b.depense)} d’achats par an, livrés dans ce pays : ${nomPays(d.pays)}. L’achat le plus exposé est noté ${x.score} : ${x.r.nom}.`}</p>
      <p className="faint bi-e">Score comparatif et estimé : il classe vos achats entre eux, il ne prédit pas une rupture.</p></div>
    <Facteurs c={c} premier={p} />
  </section>;
}
const ROUTES = { mer: "Par la mer", terre: "Par la terre", interieur: "Même pays" };
function Ligne({ x, rang, ouvert, basculer }) {
  const id = "li-" + x.k;
  return <li className={"rang" + (ouvert ? " ouvert" : "")}>
    <button type="button" className="ra-b" aria-expanded={ouvert} aria-controls={id} onClick={basculer}><span className="ra-r">{rang}</span><span className="ra-n"><b>{x.r.nom}</b><small>{`Surtout : ${FACTEURS[x.principal].court}`}</small></span>
      <span className="ra-p"><span className="track" style={{ "--c": couleurRisque(x.niveau) }}><i style={{ width: `${x.score}%` }} /></span></span><Niveau n={x.niveau} score={x.score} /><span className="ra-d">{me(x.depense)}</span><span className="ra-j">{enJours(x.stock)}</span>
      <svg width="12" height="12" viewBox="0 0 10 10" aria-hidden="true"><path d="m2 3.5 3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
    {ouvert && <div className="ra-c" id={id}>
      <ul className="ra-f">{Object.entries(FACTEURS).map(([k, f]) => <li key={k}><span>{f.nom}</span><b>{`${fmt(x.composantes[k], 0)} sur 100`}</b></li>)}</ul>
      <div className="table-wrap" tabIndex={0} role="region" aria-label={`Fournisseurs : ${x.r.nom}`}><table className="data"><thead><tr><th scope="col">Pays fournisseur</th><th scope="col" className="num">Part</th><th scope="col" className="num">Dépense</th><th scope="col">Risque du pays</th><th scope="col">Exportation</th><th scope="col">Route estimée</th><th scope="col">Détroits et canaux</th><th scope="col" className="num">Jours de mer</th></tr></thead>
        <tbody>{x.lignes.map(g => <tr key={g.iso}><th scope="row">{urlPays(g.iso) ? <a href={urlPays(g.iso)}>{nomPays(g.iso)}</a> : nomPays(g.iso)}</th><td className="num">{pc(g.part)}</td><td className="num">{me(x.depense * g.part / 100)}</td><td><Niveau n={g.pays.n} /></td><td className="lib">{g.pays.restriction || "Pas de restriction connue"}</td>
          <td>{g.route ? ROUTES[g.route.mode] : "Inconnue"}</td><td className="lib">{g.passages.length ? g.passages.map((q, i) => <span key={q.nom}>{i ? ", " : ""}<a href={urlPassage(q.nom)}>{nomPassage(q.nom)}</a> {`(${MOTS[q.risque]})`}</span>) : "Aucun"}</td><td className="num">{g.route?.mode === "mer" ? fmt(g.route.jours, 0) : "0"}</td></tr>)}</tbody></table></div>
      <p className="ra-l">{ficheUrl(x.k) && <Aller href={ficheUrl(x.k)}>Voir la fiche</Aller>}<Aller href={urlAlternatives(x.k)}>Comparer d’autres fournisseurs</Aller><Aller href="scenarios.html">Tester un scénario</Aller></p>
    </div>}
  </li>;
}
function Classement({ b }) {
  const [o, ouvrir] = useState(null);
  return <><Section note="du plus exposé au moins exposé">Vos achats, par risque</Section>
    <div className="card rangs"><p className="ra-h" aria-hidden="true"><span>Achat</span><span>Score</span><span>Dépense</span><span>Stock</span></p><ol>{b.lignes.map((x, i) => <Ligne key={x.id} x={x} rang={i + 1} ouvert={o === x.id} basculer={() => ouvrir(o === x.id ? null : x.id)} />)}</ol></div></>;
}
const LIENS = { alternatives: c => [urlAlternatives(c.k || ""), "Comparer d’autres fournisseurs"], scenarios: () => ["scenarios.html", "Tester un scénario"], saisie: () => ["#saisie", "Revoir le stock saisi"] };
function Faiblesses({ b, pays }) {
  const l = useMemo(() => pointsFaibles(b, pays), [b, pays]), [tout, voir] = useState(false), vus = tout ? l : l.slice(0, 6);
  return <><Section note={l.length > 1 ? `${l.length} points relevés` : null}>Vos points faibles</Section>
    {!l.length ? <p className="empty">Aucun point faible relevé par nos règles : pas de fournisseur dominant, pas de restriction connue, des stocks plus longs que les détours.</p> : <>
      <ul className="card faibles">{vus.map(c => { const [u, t] = LIENS[c.k || c.lien !== "alternatives" ? c.lien : "scenarios"](c); return <li key={c.cle}><span className="niveau" style={{ "--rc": couleurRisque(Math.floor(c.n)) }}>{mots(c.n)}</span><p><b>{c.sujet}.</b> {c.texte}</p><Aller href={u}>{t}</Aller></li>; })}</ul>
      {l.length > 6 && <button type="button" className="btn ghost suite" aria-expanded={tout} onClick={() => voir(!tout)}>{tout ? "Réduire la liste" : `Voir les ${l.length} points`}</button>}</>}</>;
}
function Dependance({ titre, note, l, total, vide }) {
  const [tout, voir] = useState(false), m = l[0]?.v || 1;
  return <div className="card dep"><h3>{titre}</h3><p>{note}</p>{!l.length ? <p className="faint">{vide}</p> : <ul>{(tout ? l : l.slice(0, 7)).map(x => <li key={x.k}><span className="de-n">{x.u ? <a href={x.u}>{x.nom}</a> : x.nom}<small>{`risque ${MOTS[x.n]}`}</small></span><span className="track" style={{ "--c": couleurRisque(x.n) }}><i style={{ width: `${(100 * x.v / m).toFixed(1)}%` }} /></span><span className="de-v"><b>{me(x.v)}</b><small>{pc(100 * x.v / (total || 1))}</small></span></li>)}</ul>}
    {l.length > 7 && <button type="button" className="btn mini" aria-expanded={tout} onClick={() => voir(!tout)}>{tout ? "Réduire la liste" : `Voir les ${l.length} lignes`}</button>}</div>;
}
/* ---------- Dossier reçu (lien ou fichier) : on demande avant de remplacer ---------- */
function Recu({ r, d, fermer }) {
  const e = useRef(null), b = useMemo(() => r.dossier ? bilan(r.dossier) : null, [r]);
  useEffect(() => { e.current?.focus({ preventScroll: true }); e.current?.scrollIntoView({ block: "center", behavior: doux }); }, [r]);
  if (!r.dossier) return <section className="card recu" ref={e} tabIndex={-1} role="alert"><div><h2>{r.lien ? "Ce lien ne contient pas de dossier lisible" : "Ce fichier n’est pas un dossier de l’Atlas"}</h2><p>{r.lien ? "Il a peut-être été coupé en route. Demandez à nouveau le lien complet : il est long, c’est normal." : "Choisissez un fichier .json enregistré depuis cette page. Pour un tableau, utilisez l’import CSV."}</p></div><div className="actions"><button type="button" className="btn" onClick={fermer}>Fermer</button></div></section>;
  const n = r.dossier.intrants.length, garde = reel(d);
  return <section className="card recu" ref={e} tabIndex={-1} aria-labelledby="t-recu"><div><h2 id="t-recu">{garde ? "Remplacer votre dossier par celui-ci ?" : r.lien ? "On vous a envoyé un dossier" : "Dossier prêt à ouvrir"}</h2>
    <p><b>{r.dossier.nom || "Dossier sans nom"}</b> {n > 1 ? `${n} achats, ${me(b.depense)} par an.` : `1 achat, ${me(b.depense)} par an.`} <Niveau n={b.niveau} score={b.score} /></p>
    {garde && <p>{`Votre dossier actuel sera effacé de ce navigateur : ${d.nom || "Dossier sans nom"}. Enregistrez-le d’abord si vous voulez le garder.`}</p>}</div>
    <div className="actions"><button type="button" className="btn" onClick={() => { ecrireDossier(r.dossier); fermer(); }}>{garde ? "Remplacer mon dossier" : "Ouvrir ce dossier"}</button>
      {garde && <button type="button" className="btn ghost" onClick={() => sauver(d)}>Enregistrer le mien d’abord</button>}<button type="button" className="btn ghost" onClick={fermer}>{garde ? "Garder le mien" : "Ignorer"}</button></div>
  </section>;
}
const sauver = d => telecharger(`atlas-${nomFichier(d.nom)}.json`, JSON.stringify({ ...d, vu: null }, null, 2), "application/json");
const lireFichier = (e, f) => { const x = e.target.files?.[0]; e.target.value = ""; if (x) x.text().then(f); };
const Fichier = ({ accept, onTexte, children }) => <label className="btn ghost fichier">{children}<input type="file" accept={accept} onChange={e => lireFichier(e, onTexte)} /></label>;

function Tableur({ d, fini }) {
  const [t, poser] = useState(""), r = useMemo(() => t.trim() ? lireCsv(t, nomPays) : null, [t]), n = r?.intrants.length || 0, garde = d.intrants.length > 0;
  const importer = ajouter => { modifier(x => { const k = new Set(r.intrants.map(i => i.k)); return { ...x, ...(x.exemple && !ajouter ? { nom: "" } : {}), intrants: ajouter ? [...x.intrants.filter(i => !k.has(i.k)), ...r.intrants].slice(0, 40) : r.intrants }; }); poser(""); fini(n); };
  return <div className="tableur"><p id="aide-csv">Une ligne par pays fournisseur : ressource, pays, part en %, dépense annuelle en M€, stock en jours. La dépense et le stock se mettent une fois par ressource. Une sixième colonne, l’importance de 1 à 3, est facultative.</p>
    <div className="actions"><button type="button" className="btn ghost" onClick={() => telecharger("atlas-modele.csv", csv(lignesCsv(EXEMPLE, nomPays)), "text/csv")}>Télécharger le modèle</button><Fichier accept=".csv,.txt,.tsv,text/csv" onTexte={poser}>Ouvrir un fichier CSV</Fichier></div>
    <label className="champ"><span>Ou collez vos lignes ici, depuis Excel ou un autre tableur</span><textarea className="zone" rows={6} spellCheck={false} aria-describedby="aide-csv" placeholder={"Lithium;Chili;60;12;45\nLithium;Australie;40"} value={t} onChange={e => poser(e.target.value)} /></label>
    {r && <div className="csv-r" role="status">
      <p>{n ? `Lignes lues : ${r.lignes}. Achats reconnus : ${r.intrants.map(i => ressource(i.k).nom).join(", ")}.` : "Aucune ligne utilisable pour le moment."}{r.sansDepense.length > 0 && ` Dépense absente, comptée à 0 : ${r.sansDepense.join(", ")}.`}</p>
      {r.erreurs.length > 0 && <><p className="alerte">{r.erreurs.length > 1 ? `${r.erreurs.length} lignes à corriger, elles ne seront pas importées :` : "1 ligne à corriger, elle ne sera pas importée :"}</p><ul>{r.erreurs.slice(0, 12).map(x => <li key={x.l + x.t}><b>{`Ligne ${x.l}`}</b> {x.t}</li>)}{r.erreurs.length > 12 && <li>{`Et ${r.erreurs.length - 12} de plus.`}</li>}</ul></>}
      {n > 0 && <div className="actions"><button type="button" className="btn" onClick={() => importer(false)}>{garde ? "Remplacer mes achats" : "Importer"}</button>{garde && <button type="button" className="btn ghost" onClick={() => importer(true)}>Ajouter à mes achats</button>}</div>}
    </div>}</div>;
}
function Partage({ d }) {
  const [etat, poser] = useState(""), e = useRef(null), url = () => location.href.split("#")[0] + "#d=" + versLien(d);
  const copier = async () => { try { await navigator.clipboard.writeText(url()); poser("copie"); } catch { poser("main"); requestAnimationFrame(() => e.current?.select()); } };
  useEffect(() => poser(""), [d]);
  return <><button type="button" className="btn ghost" onClick={copier}>Copier le lien</button>{etat && <p className="fi-m" role="status">{etat === "copie" ? "Lien copié. Collez-le dans un message." : "La copie est bloquée par le navigateur. Copiez ce lien à la main :"}</p>}{etat === "main" && <input ref={e} className="field lien" readOnly value={url()} aria-label="Lien de partage" onFocus={x => x.target.select()} />}</>;
}
function Effacer() {
  const [sur, demander] = useState(false), e = useRef(null);
  useEffect(() => { if (sur) e.current?.focus(); }, [sur]);
  const tout = () => { effacerDossier(); try { localStorage.removeItem(cleCommentaires); } catch { /* navigation privée */ } scrollTo({ top: 0, behavior: doux }); };
  return sur ? <div className="sur" role="group" aria-label="Confirmer l’effacement"><p>Effacer l’entreprise, les achats, les suivis d’alertes et les commentaires du rapport ? C’est définitif.</p><button type="button" className="btn danger" onClick={tout}>Oui, tout effacer</button><button type="button" className="btn ghost" ref={e} onClick={() => demander(false)}>Annuler</button></div>
    : <button type="button" className="btn ghost" onClick={() => demander(true)}>Effacer mon dossier</button>;
}
function Fichiers({ d, recevoir }) {
  const [csvO, ouvrirCsv] = useState(false), [msg, dire] = useState("");
  return <><Section>Enregistrer, importer, partager</Section><div className="card fichiers">
    <div><h3>Sauvegarde</h3><p>Le dossier vit dans ce navigateur seulement. Gardez-en une copie, ou reprenez-le sur un autre poste.</p><div className="actions"><button type="button" className="btn ghost" onClick={() => sauver(d)}>Enregistrer dans un fichier</button><Fichier accept=".json,application/json" onTexte={t => recevoir({ dossier: lireJson(t) })}>Ouvrir un fichier</Fichier></div></div>
    <div><h3>Tableur</h3><p>Importez vos achats depuis Excel, ou exportez-les en CSV.</p><div className="actions"><button type="button" className="btn ghost" aria-expanded={csvO} onClick={() => { ouvrirCsv(!csvO); dire(""); }}>Importer un tableau</button><button type="button" className="btn ghost" onClick={() => telecharger(`atlas-${nomFichier(d.nom)}.csv`, csv(lignesCsv(d, nomPays)), "text/csv")}>Exporter en CSV</button></div>{msg && <p className="fi-m" role="status">{msg}</p>}</div>
    {csvO && <div className="large"><Tableur d={d} fini={n => { ouvrirCsv(false); dire(n > 1 ? `${n} achats importés.` : "1 achat importé."); }} /></div>}
    <div><h3>Partage</h3><p>Le lien contient tout le dossier : toute personne qui le reçoit peut le lire. Il n’est enregistré sur aucun serveur de L’Atlas.</p><div className="actions"><Partage d={d} /></div></div>
    <div><h3>Effacement</h3><p>Retire le dossier de ce navigateur. Les fichiers et liens déjà envoyés restent valables.</p><div className="actions"><Effacer /></div></div>
  </div></>;
}
/* ---------- Première visite : un vrai formulaire, et l'exemple calculé juste en dessous ---------- */
function Depart({ d, recevoir, commencer }) {
  const [k, choisir] = useState(""), [csvO, ouvrirCsv] = useState(false), b = useMemo(() => bilan(EXEMPLE), []);
  return <>
    <section className="card depart" id="saisie" aria-labelledby="t-dep"><div className="dp-f"><h2 className="titre" id="t-dep">Commencez par un seul achat</h2><p>Le score apparaît tout de suite. Vous compléterez ensuite, achat par achat.</p>
      <form onSubmit={e => { e.preventDefault(); if (k) commencer(k); }}>
        <label className="champ"><span>Entreprise (facultatif)</span><input className="field" type="text" maxLength={80} autoComplete="organization" placeholder="Nom de l’entreprise" value={d.nom} onChange={e => { const v = e.target.value; modifier(x => ({ ...x, nom: v })); }} /></label>
        <label className="champ"><span>Pays de livraison</span><ChoixPays valeur={d.pays} onChoix={v => modifier(x => ({ ...x, pays: v }))} /></label>
        <label className="champ"><span>Votre premier achat</span><ChoixRessource valeur={k} onChoix={choisir} required /></label>
        <button type="submit" className="btn">Calculer mon exposition <Fleche /></button></form></div>
      <div className="dp-a"><h3>Vous avez déjà vos données</h3><p>Reprenez un dossier enregistré, ou importez vos achats depuis Excel.</p><div className="actions"><button type="button" className="btn ghost" aria-expanded={csvO} onClick={() => ouvrirCsv(!csvO)}>Importer un tableau</button><Fichier accept=".json,application/json" onTexte={t => recevoir({ dossier: lireJson(t) })}>Ouvrir un dossier</Fichier></div>
        <h3>Confidentialité</h3><p>Rien n’est envoyé : le calcul se fait sur votre ordinateur et le dossier reste dans ce navigateur. <a href="confidentialite.html">En savoir plus</a></p></div>
      {csvO && <div className="large"><Tableur d={d} fini={() => vers("resultat")} /></div>}
    </section>
    <section className="apercu" aria-labelledby="t-ex"><div className="ap-h"><div><h2 className="titre" id="t-ex">Ce que vous obtiendrez</h2><p>{`Calcul réel sur une entreprise inventée : ${EXEMPLE.nom}, ${b.lignes.length} achats, ${me(b.depense)} par an.`}</p></div><button type="button" className="btn" onClick={() => { essayer(); scrollTo({ top: 0, behavior: doux }); }}>Ouvrir cet exemple</button></div>
      <Resultat d={EXEMPLE} b={b} /><div className="card"><Chaine b={b} titre={<h3>De vos fournisseurs à vos achats</h3>} /></div></section>
  </>;
}
/* annonce vocale, une fois la frappe terminée */
function Annonce({ b }) {
  const [t, dire] = useState(""), deja = useRef(false);
  useEffect(() => { if (!deja.current) { deja.current = true; return; } const x = setTimeout(() => dire(b.lignes.length ? `Score recalculé : ${b.score} sur 100, niveau ${MOTS[b.niveau]}.` : ""), 900); return () => clearTimeout(x); }, [b]);
  return <p className="sr" role="status">{t}</p>;
}
const lienRecu = () => { const h = location.hash; if (!h.startsWith("#d=")) return null; const x = depuisLien(h.slice(3)), t = x && trier(x); history.replaceState(null, "", location.pathname + location.search); return { lien: true, dossier: t?.intrants.length ? { ...t, exemple: x.exemple } : null }; };
export default function Exposition() {
  const d = useDossier(), b = useMemo(() => bilan(d), [d]), [recu, recevoir] = useState(null), [neuf, commence] = useState(null);
  useAncre();
  useEffect(() => { const f = () => { const r = lienRecu(); if (r) recevoir(r); }; f(); addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  const commencer = k => { const i = nouvelIntrant(k); commence(i.id); modifier(x => ({ ...x, intrants: [i] })); vers("saisie"); }, plein = d.intrants.length > 0;
  return <>
    <BarreDossier page="exposition" />
    <Tete><Titre>Mon exposition</Titre><p className="lede">{plein ? "Ce que vos achats risquent, pourquoi, et par où ils passent. Le score se met à jour à chaque modification." : "Dites ce que vous achetez et à quels pays. L’Atlas note le risque de 0 à 100 et montre d’où il vient."}</p>
      {plein && <div className="actions"><a className="btn" href="#saisie">Modifier ma saisie</a><Aller href="rapport.html">Préparer le rapport mensuel</Aller></div>}</Tete>
    <Annonce b={b} />
    {recu && <Recu r={recu} d={d} fermer={() => recevoir(null)} />}
    {!plein ? <Depart d={d} recevoir={recevoir} commencer={commencer} /> : <>
      <div id="resultat">{b.lignes.length ? <><Resultat d={d} b={b} />
        <div className="card ch-carte"><Chaine b={b} titre={<h2 className="titre">De vos fournisseurs à vos achats</h2>} /></div>
        <Classement b={b} /><Faiblesses b={b} pays={d.pays} />
        <Section>De qui et de quoi vous dépendez</Section><div className="deps">
          <Dependance titre="Par pays" note="Dépense annuelle confiée à chaque pays fournisseur." total={b.depense} l={b.pays.map(p => ({ k: p.iso, nom: nomPays(p.iso), n: p.n, v: p.depense, u: urlPays(p.iso) }))} />
          <Dependance titre="Par détroit ou canal" note="Dépense qui emprunte chaque passage. Une livraison peut en franchir plusieurs : ne pas additionner." total={b.depense} vide="Aucun détroit suivi sur vos routes estimées." l={b.passages.map(p => ({ k: p.nom, nom: nomPassage(p.nom), n: p.risque, v: p.depense, u: urlPassage(p.nom) }))} /></div></>
        : <p className="empty">Ajoutez au moins un pays fournisseur à vos achats pour obtenir un score.</p>}</div>
      <section className="card sai-carte" id="saisie"><Saisie key={neuf} d={d} b={b} ouvrir={neuf} /></section>
      <Fichiers d={d} recevoir={recevoir} />
      <p className="src-note ex-note">Tout se calcule et reste dans votre navigateur : rien n’est envoyé. Les scores sont des estimations comparatives, établies à partir de données publiques et de routes probables ; ils aident à classer des risques, pas à prévoir un événement. <a href="methode.html#exposition">Comment le score est calculé</a></p></>}
  </>;
}
