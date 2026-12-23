/* « Rapport » : le document complet remis à la direction, de la saisie aux alertes, à enregistrer en PDF.
   Calculs : lib/analyse.js. Texte : lib/redaction.js. Mise en page : composants/rapport/. */
/* global CHANGEMENTS */
import { useEffect, useMemo, useState } from "react";
import { fluxSet, nomPays } from "../lib/donnees.js";
import { MOTS } from "../lib/points.js";
import { bilan, useDossier } from "../lib/exposition.js";
import { FACTEURS } from "../lib/constats.js";
import { garde } from "../lib/scenarios.js";
import { mesurer } from "../lib/analyse.js";
import { nomMois, rediger } from "../lib/redaction.js";
import { csv, ecrireNombre, nomFichier, telecharger } from "../lib/echange.js";
import { Titre } from "../composants/base.jsx";
import { Aller, Tete } from "../composants/Habillage.jsx";
import { BarreDossier, DossierVide } from "../composants/Outils.jsx";
import { AvecGuide } from "../composants/Guide.jsx";
import { Chapitre, Couverture, ListeFigures, Sommaire } from "../composants/rapport/Document.jsx";

const journal = () => typeof CHANGEMENTS !== "undefined" ? CHANGEMENTS : { maj: null, evenements: [] };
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

/* ce que l'utilisateur a gardé sur la page Scénarios */
const objet = v => v && typeof v === "object" && !Array.isArray(v);
const gardes = () => ({ gardes: garde("atlas-scenarios", v => Array.isArray(v) && v.every(x => typeof x === "string"), []), avis: garde("atlas-scenarios-avis", objet, {}), arret: garde("atlas-scenarios-arret", v => objet(v) && v.v > 0, null) });

function Feuille({ d, b, mois, com, ecrire }) {
  const M = useMemo(() => mesurer(d, { mois, journal: journal(), ...gardes() }), [d, mois]), F = fluxSet()?.meta || {}, R = useMemo(() => rediger(M, { extraction: F.extraction ? longue(F.extraction) : null }), [M]);
  const nom = d.nom || "Dossier sans nom", titre = `Rapport d’exposition, ${nomMois(mois)}`, jour = longue(new Date()), [tete, ...suite] = R.chapitres;
  useEffect(() => { const t = document.title, a = () => { document.title = `Atlas-${nomFichier(nom)}-${mois}`; }, z = () => { document.title = t; }; addEventListener("beforeprint", a); addEventListener("afterprint", z); return () => { z(); removeEventListener("beforeprint", a); removeEventListener("afterprint", z); }; }, [nom, mois]);
  return <article className="feuille" aria-label={titre}>
    <style>{pageCss(`${nom} · ${jour}`, `${titre} · L’Atlas`, "Page ")}</style>
    <Couverture d={d} b={b} nom={nom} titre={titre} R={R} dates={[["Établi le", jour], ["Données du", M.maj ? longue(M.maj) : "Date inconnue"]]} />
    <Sommaire l={R.chapitres} />
    <Chapitre c={tete} M={M} />
    <section id="rp-commentaire" className={"rp-s rp-com" + (com.trim() ? "" : " no-print")}><h2 id="t-com">Commentaire de l’entreprise</h2>
      <textarea className="zone no-print" aria-labelledby="t-com" maxLength={4000} rows={4} placeholder="Décisions prises, points à discuter, contexte de l’entreprise. Ce texte figurera dans le PDF." value={com} onChange={e => ecrire(e.target.value)} />
      <p className="rp-ct">{com}</p></section>
    {suite.map(c => <Chapitre key={c.id} c={c} M={M} />)}
    <ListeFigures l={R.figures} />
  </article>;
}
const ETAPES = [
  { id: "rp-reglages", titre: "Préparer le rapport", texte: "Choisissez le mois, ajoutez un commentaire si besoin, puis enregistrez le document en PDF depuis la fenêtre d’impression.", limite: "Seul le chapitre sur les changements dépend du mois choisi. Le reste utilise votre dossier actuel et les données du jour." },
  { id: "rp-synthese", titre: "La synthèse", texte: "Pour un lecteur pressé : la situation, ce qui pose problème, ce que nous proposons d’étudier et les décisions à prendre.", calcul: ["Le texte est composé par des règles fixes à partir de vos chiffres. Aucune intelligence artificielle n’intervient."] },
  { id: "rp-achats", titre: "Vos achats", texte: "Ce que vous dépensez, dans quels pays, et combien de jours vous tenez sans livraison." },
  { id: "rp-exposition", titre: "Le diagnostic", texte: "Pourquoi le score est à ce niveau, ce qui pèse le plus, et ce qui n’est pas un problème." },
  { id: "rp-crises", titre: "Les crises", texte: "La crise la plus lourde pour vous, jour par jour, puis jusqu’à trois scénarios que vous avez gardés.", limite: "La durée et l’ampleur de chaque crise sont des hypothèses. L’Atlas ne donne aucune probabilité." },
  { id: "rp-ruptures", titre: "Les points de rupture", texte: "Chaque pays et chaque passage est arrêté seul pendant 90 jours, pour voir lequel vide un stock." },
  { id: "rp-options", titre: "Les options", texte: "Stocker plus, acheter ailleurs, consommer moins : ce que chaque levier change, et ce qu’il demande.", limite: "Aucun coût n’est estimé. Les pistes sont à vérifier avec vos fournisseurs." },
  { id: "rp-fiches", titre: "Achat par achat", texte: "Pour chaque achat : fournisseurs, routes, marché mondial, stock, crises, autres pays et conclusion." },
  { id: "rp-mois", titre: "Les changements du mois", texte: "Les prix, les notes de risque et les articles liés à vos achats, vos pays fournisseurs et vos détroits.", calcul: ["Les articles qui citent une ressource et un passage de votre dossier viennent en premier."] },
  { id: "rp-plan", titre: "Le plan d’action", texte: "Des actions datées, avec leur raison, une fonction suggérée et un indicateur à suivre.", limite: "Ce ne sont ni des recommandations d’achat ni des conseils en investissement." },
  { id: "rp-annexes", titre: "Les annexes", texte: "Les tableaux complets : achats, 21 crises, arrêts isolés, pays et cas réels." }
];
export default function Rapport() {
  const d = useDossier(), b = useMemo(() => bilan(d), [d]), M = useMemo(moisConnus, []), [mois, choisir] = useState(M[0]), [com, ecrire] = useCommentaire(mois), plein = b.lignes.length > 0;
  const table = () => telecharger(`atlas-${nomFichier(d.nom)}-${mois}.csv`, csv([["Achat", "Score sur 100", "Niveau", "Dépense (M€ par an)", "Stock (jours)", "Importance (1 à 3)", "Premier fournisseur", "Part du premier fournisseur (%)", ...Object.values(FACTEURS).map(f => f.nom)],
    ...b.lignes.map(x => [x.r.nom, x.score, MOTS[x.niveau], ecrireNombre(x.depense), ecrireNombre(x.stock), x.vital, nomPays(x.lignes[0].iso), ecrireNombre(Math.round(10 * x.lignes[0].part) / 10), ...Object.keys(FACTEURS).map(k => ecrireNombre(Math.round(x.composantes[k])))])]), "text/csv");
  return <>
    <BarreDossier page="rapport" />
    <AvecGuide page="rapport" etapes={ETAPES}>
    <div className="no-print"><Tete><Titre>Rapport complet</Titre><p className="lede">De vos achats aux alertes du mois : un document argumenté, avec toutes les figures, prêt pour la direction.</p></Tete></div>
    {!plein ? <DossierVide>Le rapport se remplit à partir de vos achats. Indiquez-les une fois ; tout reste dans votre navigateur.</DossierVide> : <>
      <div className="rp-outils no-print" id="rp-reglages"><label className="champ"><span>Mois des changements</span><select className="field" value={mois} onChange={e => choisir(e.target.value)}>{M.map((m, i) => <option key={m} value={m}>{i ? nomMois(m) : `${nomMois(m)} (en cours)`}</option>)}</select></label>
        <button type="button" className="btn" onClick={() => window.print()}>Enregistrer en PDF</button><button type="button" className="btn ghost" onClick={table}>Exporter les achats en CSV</button><Aller href="dossier.html">Modifier le dossier</Aller>
        <p className="faint">Dans la fenêtre d’impression, choisissez « Enregistrer au format PDF ». Le journal des changements couvre les 90 derniers jours.</p></div>
      <Feuille d={d} b={b} mois={mois} com={com} ecrire={ecrire} /></>}
    </AvecGuide>
  </>;
}
