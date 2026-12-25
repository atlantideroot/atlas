/* « Mes achats » : première étape de « Ma chaîne ». Saisie, import, partage et effacement du dossier ; tout reste dans le navigateur. */
import { useEffect, useMemo, useRef, useState } from "react";
import { doux, nomPays } from "../lib/donnees.js";
import { EXEMPLE, bilan, depuisLien, ecrireDossier, effacerDossier, nouvelIntrant, ressource, useDossier, versLien } from "../lib/exposition.js";
import { me } from "../lib/constats.js";
import { MOTS } from "../lib/points.js";
import { csv, lignesCsv, lireCsv, lireJson, nomFichier, telecharger, trier } from "../lib/echange.js";
import { Fleche, Section, Titre } from "../composants/base.jsx";
import { Tete } from "../composants/Habillage.jsx";
import { BarreDossier, ChoixPays, ChoixRessource, Niveau, essayer } from "../composants/Outils.jsx";
import { Saisie, modifier } from "../composants/Saisie.jsx";
import { AvecGuide, Role } from "../composants/Guide.jsx";

const reel = d => d.intrants.length > 0 && !d.exemple;
const cleCommentaires = "atlas-rapport-commentaires";
const ETAPES = [
  { id: "achats", titre: "Décrire vos achats", texte: "Chaque achat est une énergie ou un matériau. Pour chacun, indiquez la dépense annuelle, le stock en jours, l’importance pour votre activité et la part de chaque pays fournisseur.",
    calcul: ["Quand vous ajoutez un achat, L’Atlas propose les trois premiers exportateurs mondiaux. Remplacez-les par vos vrais fournisseurs.", "Les parts sont ramenées à 100 % dans les calculs, même si votre total est différent.", "La dépense et l’importance décident du poids de chaque achat dans votre score global."],
    limite: "Le pays compte plus que l’entreprise : indiquez le pays d’où la marchandise part vraiment, pas celui du siège de votre fournisseur." },
  { id: "fichiers", titre: "Garder et partager le dossier", texte: "Le dossier est enregistré dans ce navigateur à chaque modification. Il n’est envoyé nulle part.",
    calcul: ["Le fichier de sauvegarde sert à changer d’ordinateur.", "Le tableau CSV s’ouvre dans Excel.", "Le lien de partage contient le dossier lui-même, écrit après le signe # de l’adresse, que le navigateur ne transmet à aucun serveur."],
    limite: "Vider les données du navigateur efface le dossier. Enregistrez une copie." }
];

/* ---------- Dossier reçu (lien ou fichier) : on demande avant de remplacer ---------- */
function Recu({ r, d, fermer }) {
  const e = useRef(null), b = useMemo(() => r.dossier ? bilan(r.dossier) : null, [r]);
  useEffect(() => { e.current?.focus({ preventScroll: true }); e.current?.scrollIntoView({ block: "center", behavior: doux }); }, [r]);
  if (!r.dossier) return <section className="card recu" ref={e} tabIndex={-1} role="alert"><div><h2>{r.lien ? "Ce lien ne contient pas de dossier lisible" : "Ce fichier n’est pas un dossier de l’Atlas"}</h2><p>{r.lien ? "Il a peut-être été coupé en route. Demandez à nouveau le lien complet : il est long, c’est normal." : "Choisissez un fichier .json enregistré depuis cette page. Pour un tableau, utilisez l’import CSV."}</p></div><div className="actions"><button type="button" className="btn" onClick={fermer}>Fermer</button></div></section>;
  const n = r.dossier.intrants.length, garde = reel(d);
  return <section className="card recu" ref={e} tabIndex={-1} aria-labelledby="t-recu"><div><h2 id="t-recu">{garde ? "Remplacer votre dossier par celui-ci ?" : r.lien ? "On vous a envoyé un dossier" : "Dossier prêt à ouvrir"}</h2>
    <p><b>{r.dossier.nom || "Dossier sans nom"}</b> {n > 1 ? `${n} achats, ${me(b.depense)} par an.` : `1 achat, ${me(b.depense)} par an.`} <Niveau n={b.niveau} score={b.score} /></p>
    {garde && <p>{`Votre dossier actuel sera effacé de ce navigateur : ${d.nom || "Dossier sans nom"}. Enregistrez-le d’abord si vous voulez le garder.`}</p>}</div>
    <div className="actions"><button type="button" className="btn" onClick={() => { effacerDossier(); ecrireDossier(r.dossier); fermer(); }}>{garde ? "Remplacer mon dossier" : "Ouvrir ce dossier"}</button>
      {garde && <button type="button" className="btn ghost" onClick={() => sauver(d)}>Enregistrer le mien d’abord</button>}<button type="button" className="btn ghost" onClick={fermer}>{garde ? "Garder le mien" : "Ignorer"}</button></div>
  </section>;
}
const sauver = d => telecharger(`atlas-${nomFichier(d.nom)}.json`, JSON.stringify({ ...d, vu: null }, null, 2), "application/json");
const lireFichier = (e, f) => { const x = e.target.files?.[0]; e.target.value = ""; if (x) x.text().then(f); };
const Fichier = ({ accept, onTexte, children }) => <label className="btn ghost fichier">{children}<input type="file" accept={accept} onChange={e => lireFichier(e, onTexte)} /></label>;

function Tableur({ d, fini }) {
  const [t, poser] = useState(""), r = useMemo(() => t.trim() ? lireCsv(t, nomPays) : null, [t]), n = r?.intrants.length || 0, garde = d.intrants.length > 0;
  const importer = ajouter => { modifier(x => { const k = new Set(r.intrants.map(i => i.k)); const neufs = r.intrants.map(i => ({ ...i, id: x.intrants.find(y => y.k === i.k)?.id || i.id }));   // même achat, même identifiant : les activités le retrouvent
    return { ...x, ...(x.exemple && !ajouter ? { nom: "", activites: [] } : {}), intrants: ajouter ? [...x.intrants.filter(i => !k.has(i.k)), ...neufs].slice(0, 40) : neufs }; }); poser(""); fini(n); };
  return <div className="tableur"><p id="aide-csv">Une ligne par pays fournisseur : ressource, pays, part en %, dépense annuelle en M€, stock en jours. La dépense et le stock se mettent une fois par ressource. Colonnes facultatives ensuite, dans cet ordre : importance de 1 à 3, forme achetée, délai de qualification, fin de contrat, commandes en route, nom du fournisseur.</p>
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
  const tout = () => { effacerDossier(); try { [cleCommentaires, "atlas-scenarios", "atlas-scenarios-avis", "atlas-scenarios-arret", "atlas-impact"].forEach(k => localStorage.removeItem(k)); } catch { /* navigation privée */ } scrollTo({ top: 0, behavior: doux }); };
  return sur ? <div className="sur" role="group" aria-label="Confirmer l’effacement"><p>Effacer l’entreprise, les achats, les activités, les suivis d’alertes, les scénarios gardés et les commentaires du rapport ? C’est définitif.</p><button type="button" className="btn danger" onClick={tout}>Oui, tout effacer</button><button type="button" className="btn ghost" ref={e} onClick={() => demander(false)}>Annuler</button></div>
    : <button type="button" className="btn ghost" onClick={() => demander(true)}>Effacer mon dossier</button>;
}
function Fichiers({ d, recevoir }) {
  const [csvO, ouvrirCsv] = useState(false), [msg, dire] = useState("");
  return <section className="bande"><Section id="fichiers">Enregistrer, importer, partager</Section><p className="aide-s">Votre dossier n’est enregistré que dans ce navigateur. Gardez-en une copie pour ne rien perdre, ou envoyez-le à un collègue pour qu’il retrouve la même analyse.</p><div className="card fichiers">
    <div><h3>Sauvegarde</h3><p>Le dossier vit dans ce navigateur seulement. Gardez-en une copie, ou reprenez-le sur un autre poste.</p><div className="actions"><button type="button" className="btn ghost" onClick={() => sauver(d)}>Enregistrer dans un fichier</button><Fichier accept=".json,application/json" onTexte={t => recevoir({ dossier: lireJson(t) })}>Ouvrir un fichier</Fichier></div></div>
    <div><h3>Tableur</h3><p>Importez vos achats depuis Excel, ou exportez-les en CSV.</p><div className="actions"><button type="button" className="btn ghost" aria-expanded={csvO} onClick={() => { ouvrirCsv(!csvO); dire(""); }}>Importer un tableau</button><button type="button" className="btn ghost" onClick={() => telecharger(`atlas-${nomFichier(d.nom)}.csv`, csv(lignesCsv(d, nomPays)), "text/csv")}>Exporter en CSV</button></div>{msg && <p className="fi-m" role="status">{msg}</p>}</div>
    {csvO && <div className="large"><Tableur d={d} fini={n => { ouvrirCsv(false); dire(n > 1 ? `${n} achats importés.` : "1 achat importé."); }} /></div>}
    <div><h3>Partage</h3><p>Le lien contient tout le dossier : toute personne qui le reçoit peut le lire. Il n’est enregistré sur aucun serveur de L’Atlas.</p><div className="actions"><Partage d={d} /></div></div>
    <div><h3>Effacement</h3><p>Retire le dossier de ce navigateur. Les fichiers et liens déjà envoyés restent valables.</p><div className="actions"><Effacer /></div></div>
  </div></section>;
}
/* ---------- Première visite : un vrai formulaire, et l'exemple calculé juste en dessous ---------- */
function Depart({ d, recevoir, commencer }) {
  const [k, choisir] = useState(""), [csvO, ouvrirCsv] = useState(false);
  return <section className="bande">
    <section className="card premier" id="achats" aria-labelledby="t-dep"><div className="dp-f"><h2 className="titre" id="t-dep">Commencez par un seul achat</h2><p>Vous compléterez ensuite, achat par achat.</p>
      <form onSubmit={e => { e.preventDefault(); if (k) commencer(k); }}>
        <label className="champ"><span>Entreprise (facultatif)</span><input className="field" type="text" maxLength={80} autoComplete="organization" placeholder="Nom de l’entreprise" value={d.nom} onChange={e => { const v = e.target.value; modifier(x => ({ ...x, nom: v })); }} /></label>
        <label className="champ"><span>Pays de livraison</span><ChoixPays valeur={d.pays} onChoix={v => modifier(x => ({ ...x, pays: v }))} /></label>
        <label className="champ"><span>Votre premier achat</span><ChoixRessource valeur={k} onChoix={choisir} required /></label>
        <button type="submit" className="btn">Ajouter cet achat <Fleche /></button></form></div>
      <div className="dp-a"><h3>Vous avez déjà vos données</h3><p>Reprenez un dossier enregistré, ou importez vos achats depuis Excel.</p><div className="actions"><button type="button" className="btn ghost" aria-expanded={csvO} onClick={() => ouvrirCsv(!csvO)}>Importer un tableau</button><Fichier accept=".json,application/json" onTexte={t => recevoir({ dossier: lireJson(t) })}>Ouvrir un dossier</Fichier></div>
        <h3>Vous voulez d’abord voir</h3><p>Chargez les achats d’une entreprise inventée et parcourez les étapes avec elle.</p><div className="actions"><button type="button" className="btn ghost" onClick={essayer}>Essayer avec un exemple</button></div>
        <h3>Confidentialité</h3><p>Rien n’est envoyé : le calcul se fait sur votre ordinateur et le dossier reste dans ce navigateur. <a href="confidentialite.html">En savoir plus</a></p></div>
      {csvO && <div className="large"><Tableur d={d} fini={() => scrollTo({ top: 0, behavior: doux })} /></div>}
    </section>
  </section>;
}
/* annonce vocale, une fois la frappe terminée */
function Annonce({ b }) {
  const [t, dire] = useState(""), deja = useRef(false);
  useEffect(() => { if (!deja.current) { deja.current = true; return; } const x = setTimeout(() => dire(b.lignes.length ? `Score recalculé : ${b.score} sur 100, niveau ${MOTS[b.niveau]}.` : ""), 900); return () => clearTimeout(x); }, [b]);
  return <p className="sr" role="status">{t}</p>;
}
const lienRecu = () => { const h = location.hash; if (!h.startsWith("#d=")) return null; const x = depuisLien(h.slice(3)), t = x && trier(x); history.replaceState(null, "", location.pathname + location.search); return { lien: true, dossier: t?.intrants.length ? { ...t, exemple: x.exemple } : null }; };
export default function Dossier() {
  const d = useDossier(), b = useMemo(() => bilan(d), [d]), [recu, recevoir] = useState(null), [neuf, commence] = useState(null), plein = d.intrants.length > 0;
  useEffect(() => { const f = () => { const r = lienRecu(); if (r) recevoir(r); }; f(); addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  const commencer = k => { const i = nouvelIntrant(k); commence(i.id); modifier(x => ({ ...x, intrants: [i] })); };
  return <>
    <BarreDossier page="dossier" />
    <AvecGuide page="dossier" etapes={ETAPES}>
      <Tete><Titre>Mes achats</Titre><p className="lede">Tout part d’ici : ce que vous achetez, à quels pays et pour combien. Les étapes suivantes se calculent avec ces lignes.</p></Tete><Role page="dossier" />
      <Annonce b={b} />
      {recu && <Recu r={recu} d={d} fermer={() => recevoir(null)} />}
      {!plein ? <Depart d={d} recevoir={recevoir} commencer={commencer} /> : <>
        <section className="bande"><div className="card sai-carte" id="achats"><Saisie key={neuf} d={d} b={b} ouvrir={neuf} /></div>
        {b.lignes.length > 0 && <div className="actions sai-suite"><a className="btn" href="exposition.html">Voir mon exposition <Fleche /></a></div>}</section>
        <Fichiers d={d} recevoir={recevoir} /></>}
    </AvecGuide>
  </>;
}
