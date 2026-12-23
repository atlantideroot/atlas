/* « Rapport » : le document complet remis à la direction, de la saisie aux alertes.
   Calculs : lib/analyse.js. Texte : lib/redaction.js. Pages A4 : composants/rapport/Pages.jsx (Flux.jsx sur petit écran). PDF : lib/pdf.js. */
/* global CHANGEMENTS */
import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { LG } from "../lib/langue.js";
import { fabriquerPdf } from "../lib/pdf.js";
import { fluxSet, nomPays } from "../lib/donnees.js";
import { MOTS } from "../lib/points.js";
import { bilan, useDossier } from "../lib/exposition.js";
import { FACTEURS } from "../lib/constats.js";
import { garde } from "../lib/scenarios.js";
import { mesurer, preparerChiffrage } from "../lib/analyse.js";
import { lireReglages } from "../lib/impact.js";
import { nomMois, rediger } from "../lib/redaction.js";
import { csv, ecrireNombre, nomFichier, telecharger } from "../lib/echange.js";
import { Titre } from "../composants/base.jsx";
import { usePlan } from "../composants/ImCommun.jsx";
import { Aller, Tete } from "../composants/Habillage.jsx";
import { BarreDossier, DossierVide } from "../composants/Outils.jsx";
import { AvecGuide, Role } from "../composants/Guide.jsx";
import { Ancres } from "../composants/rapport/Document.jsx";
import { Flux } from "../composants/rapport/Flux.jsx";
import { Pages } from "../composants/rapport/Pages.jsx";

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
/* ce que l'utilisateur a gardé sur la page Scénarios */
const objet = v => v && typeof v === "object" && !Array.isArray(v);
const gardes = () => ({ gardes: garde("atlas-scenarios", v => Array.isArray(v) && v.every(x => typeof x === "string"), []), avis: garde("atlas-scenarios-avis", objet, {}), arret: garde("atlas-scenarios-arret", v => objet(v) && v.v > 0, null) });

/* une valeur qui suit la saisie avec un léger retard */
const useRetard = (v, ms) => { const [r, poser] = useState(v); useEffect(() => { const t = setTimeout(() => poser(v), ms); return () => clearTimeout(t); }, [v, ms]); return r; };
const image = () => new Promise(r => requestAnimationFrame(() => setTimeout(r)));
/* attend la fin de la composition, puis rend toutes les pages mesurables (hors écran, le navigateur les laisse en sommeil) */
async function pagesPretes() {
  for (let i = 0; i < 1200; i++) { const d = document.querySelector(".rp-doc[data-pret]"); if (d) { d.classList.add("rp-tout"); await image(); return [d, [...d.querySelectorAll(".pg")]]; } await image(); }
  throw Error("composition");
}
const PAGE_A4 = "@page{size:A4;margin:0}";

/* Le plan de protection se cherche par tranches, comme sur la page Impact financier et avec les mêmes réglages ; le rapport attend son résultat. */
function Rendu(props) {
  const { d } = props, [reg] = useState(lireReglages), chiffrage = useMemo(() => preparerChiffrage(d, reg), [d, reg]), { res, attente } = usePlan(d, chiffrage.liste, chiffrage.poids, chiffrage.taux, chiffrage.pret);
  if (chiffrage.pret && attente) return <p className="attente" role="status"><i className="voyant" />Calcul des pertes et du plan…</p>;
  return <Composer {...props} chiffrage={chiffrage} res={chiffrage.pret ? res : null} />;
}
function Composer({ d, b, mois, com, ecrire, table, chiffrage, res }) {
  const M = useMemo(() => mesurer(d, { mois, journal: journal(), ...gardes(), chiffrage, res }), [d, mois, chiffrage, res]), F = fluxSet()?.meta || {}, R = useMemo(() => rediger(M, { extraction: F.extraction ? longue(F.extraction) : null }), [M]);
  const nom = d.nom || "Dossier sans nom", jour = longue(new Date()), nP = b.lignes.length, titre = `Rapport d’exposition, ${nomMois(mois)}`, fichier = `Atlas-${nomFichier(nom)}-${mois}`, texte = useRetard(com, 700);
  const infos = useMemo(() => [["Périmètre", nP > 1 ? `${nP} achats livrés dans ce pays : ${nomPays(d.pays)}` : `Un achat livré dans ce pays : ${nomPays(d.pays)}`], ["Établi le", jour], ["Données du", M.maj ? longue(M.maj) : "Date inconnue"], ["Destinataire", "Comité de direction"]], [M, jour]);
  /* des feuilles A4 si la place le permet, sinon une lecture en continu ; les feuilles sont alors composées hors écran, à la demande */
  const boite = useRef(null), [large, poserLarge] = useState(null), [demande, demander] = useState(false), [etat, dire] = useState(null);
  useEffect(() => { const o = new ResizeObserver(([e]) => { if (!matchMedia("print").matches) poserLarge(e.contentRect.width >= 794); }); o.observe(boite.current); return () => o.disconnect(); }, []);
  useEffect(() => {
    let t; const a = () => { t = document.title; document.title = fichier; flushSync(() => demander(true)); document.querySelector(".rp-doc")?.classList.add("rp-tout"); }, z = () => { document.title = t; demander(false); };
    addEventListener("beforeprint", a); addEventListener("afterprint", z); return () => { removeEventListener("beforeprint", a); removeEventListener("afterprint", z); };
  }, [fichier]);
  const occupe = etat?.genre === "cours";
  const travail = async f => { if (occupe) return; dire({ genre: "cours" }); demander(true); try { await new Promise(r => setTimeout(r, com === texte ? 0 : 750)); await f(await pagesPretes()); } catch (e) { console.error(e); demander(false); dire({ genre: "echec" }); } finally { document.querySelector(".rp-doc")?.classList.remove("rp-tout"); } };
  const pdf = () => travail(async ([, pages]) => { telecharger(`${fichier}.pdf`, await fabriquerPdf(pages, { titre: `${nom}, ${titre}`, auteur: "L’Atlas", langue: LG, progres: (fait, total) => dire({ genre: "cours", fait, total }) }), "application/pdf"); demander(false); dire({ genre: "fini" }); });
  /* l'impression prend les photos en 300 points par pouce */
  const imprimer = () => travail(async ([doc]) => { await Promise.all([...doc.querySelectorAll("img[data-impression]")].map(i => { i.loading = "eager"; i.src = i.dataset.impression; return i.decode().catch(() => 0); })); dire(null); window.print(); });
  const commun = { R, M, b, com: texte, nom, mois: nomMois(mois), exemple: !!d.exemple, infos };
  return <>
    <div className="rp-outils-2 no-print"><div className="rp-act"><button type="button" className="btn" onClick={pdf} disabled={occupe}>{occupe ? "PDF en préparation…" : "Télécharger le PDF"}</button><button type="button" className="btn ghost" onClick={imprimer} disabled={occupe}>Imprimer</button><button type="button" className="btn ghost" onClick={table}>Exporter les achats en CSV</button><Aller href="dossier.html">Modifier le dossier</Aller></div>
      <div className="rp-etat" role="status" aria-live="polite">{occupe && (etat.total ? <><progress max={etat.total} value={etat.fait} aria-label="Avancement" />{`Page ${etat.fait} sur ${etat.total}`}</> : "Composition des pages…")}{etat?.genre === "fini" && "Le PDF est dans vos téléchargements."}{etat?.genre === "echec" && <span className="echec">Le PDF n’a pas pu être fabriqué. Réessayez, ou choisissez « Imprimer » puis « Enregistrer au format PDF ».</span>}</div>
      <label className="rp-note"><span>Commentaire de l’entreprise</span><textarea className="zone" maxLength={4000} rows={3} placeholder="Décisions prises, points à discuter, contexte de l’entreprise. Ce texte figurera dans le rapport, après la synthèse." value={com} onChange={e => ecrire(e.target.value)} /></label></div>
    <article className="rp-lecture" ref={boite} aria-label={titre}><style>{PAGE_A4}</style>
      {large === false && <Ancres value={!demande}><Flux {...commun} /></Ancres>}
      {(large || demande) && <div className={large ? "" : "rp-hors"} aria-hidden={large ? undefined : true}><Pages {...commun} visible={large} /></div>}</article>
  </>;
}
const ETAPES = [
  { id: "rp-reglages", titre: "Préparer le rapport", texte: "Choisissez le mois, ajoutez un commentaire si besoin, puis téléchargez le PDF. Il reprend exactement les pages affichées.", limite: "Seul le chapitre sur les changements dépend du mois choisi. Le reste utilise votre dossier actuel et les données du jour." },
  { id: "rp-bref", titre: "En bref", texte: "La conclusion, le score, les chiffres clés et le périmètre du rapport, sur une seule page." },
  { id: "rp-synthese", titre: "La synthèse", texte: "Pour un lecteur pressé : la situation, ce qui pose problème, ce que nous proposons d’étudier et les décisions à prendre.", calcul: ["Le texte est composé par des règles fixes à partir de vos chiffres. Aucune intelligence artificielle n’intervient."] },
  { id: "rp-achats", titre: "Vos achats", texte: "Ce que vous dépensez, dans quels pays, et combien de jours vous tenez sans livraison." },
  { id: "rp-exposition", titre: "Le diagnostic", texte: "Pourquoi le score est à ce niveau, ce qui pèse le plus, et ce qui n’est pas un problème." },
  { id: "rp-amont", titre: "Les dépendances cachées", texte: "Les pays qui se trouvent derrière vos fournisseurs, le score avec toute la chaîne et les questions à leur poser.", limite: "Ce sont des estimations par pays, pas la traçabilité de vos livraisons." },
  { id: "rp-crises", titre: "Les crises", texte: "La crise la plus lourde pour vous, jour par jour, puis jusqu’à trois scénarios que vous avez gardés.", limite: "La durée et l’ampleur de chaque crise sont des hypothèses. L’Atlas ne donne aucune probabilité." },
  { id: "rp-ruptures", titre: "Les points de rupture", texte: "Chaque pays et chaque passage est arrêté seul pendant 90 jours, pour voir lequel vide un stock." },
  { id: "rp-impact", titre: "L’impact financier", texte: "La marge perdue dans chaque crise, puis le plan de protection adapté à votre budget.", calcul: ["Les activités et les réglages viennent de la page Impact financier : les chiffres sont les mêmes."], limite: "Sans activité décrite, ce chapitre explique seulement quelles données réunir." },
  { id: "rp-options", titre: "Les options", texte: "Stocker plus, acheter ailleurs, consommer moins : ce que chaque levier change, et ce qu’il demande.", limite: "Les coûts sont au chapitre précédent. Les pistes sont à vérifier avec vos fournisseurs." },
  { id: "rp-fiches", titre: "Achat par achat", texte: "Pour chaque achat : fournisseurs, routes, marché mondial, stock, crises, autres pays et conclusion." },
  { id: "rp-mois", titre: "Les changements du mois", texte: "Les prix, les notes de risque et les articles liés à vos achats, vos pays fournisseurs et vos détroits.", calcul: ["Les articles qui citent une ressource et un passage de votre dossier viennent en premier."] },
  { id: "rp-plan", titre: "Le plan d’action", texte: "Des actions datées, avec leur raison, une fonction suggérée et un indicateur à suivre.", limite: "Ce ne sont ni des recommandations d’achat ni des conseils en investissement." },
  { id: "rp-conclusion", titre: "La conclusion", texte: "Ce qu’il faut retenir du rapport, les nouveaux fournisseurs à étudier, et le passage du plan chiffré à la cible complète." },
  { id: "rp-annexes", titre: "Les annexes", texte: "Les tableaux complets : achats, 21 crises, arrêts isolés, pays et cas réels." }
];
export default function Rapport() {
  const d = useDossier(), b = useMemo(() => bilan(d), [d]), M = useMemo(moisConnus, []), [mois, choisir] = useState(M[0]), [com, ecrire] = useCommentaire(mois), plein = b.lignes.length > 0;
  const table = () => telecharger(`atlas-${nomFichier(d.nom)}-${mois}.csv`, csv([["Achat", "Score sur 100", "Niveau", "Dépense (M€ par an)", "Stock (jours)", "Importance (1 à 3)", "Premier fournisseur", "Part du premier fournisseur (%)", ...Object.values(FACTEURS).map(f => f.nom)],
    ...b.lignes.map(x => [x.r.nom, x.score, MOTS[x.niveau], ecrireNombre(x.depense), ecrireNombre(x.stock), x.vital, nomPays(x.lignes[0].iso), ecrireNombre(Math.round(10 * x.lignes[0].part) / 10), ...Object.keys(FACTEURS).map(k => ecrireNombre(Math.round(x.composantes[k])))])]), "text/csv");
  return <>
    <BarreDossier page="rapport" />
    <AvecGuide page="rapport" etapes={ETAPES}>
    <div className="no-print"><Tete><Titre>Rapport complet</Titre><p className="lede">De vos achats aux alertes du mois : un document argumenté, avec toutes les figures, prêt pour la direction.</p></Tete><Role page="rapport" /></div>
    {!plein ? <DossierVide>Le rapport se remplit à partir de vos achats. Indiquez-les une fois ; tout reste dans votre navigateur.</DossierVide> : <>
      <p className="aide-s no-print">Choisissez le mois, ajoutez vos remarques, puis téléchargez. Les pages affichées plus bas sont celles du PDF : relisez-les avant de les envoyer.</p>
      <div className="rp-outils no-print" id="rp-reglages"><label className="champ"><span>Mois des changements</span><select className="field" value={mois} onChange={e => choisir(e.target.value)}>{M.map((m, i) => <option key={m} value={m}>{i ? nomMois(m) : `${nomMois(m)} (en cours)`}</option>)}</select></label>
        <p className="faint">Le journal des changements couvre les 90 derniers jours.</p></div>
      <Rendu d={d} b={b} mois={mois} com={com} ecrire={ecrire} table={table} /></>}
    </AvecGuide>
  </>;
}
