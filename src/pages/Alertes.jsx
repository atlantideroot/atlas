/* Alertes : ce qui a changé sur les pays, ressources, passages et prix suivis. Les changements viennent de
   assets/data/changements.js (scripts/journal_changements.js) ; la liste de suivi reste dans le navigateur. */
/* global CHANGEMENTS */
import { useMemo, useState } from "react";
import { D, net, nomPays, slug } from "../lib/donnees.js";
import { decimales, nb, quand, signe } from "../lib/cours.js";
import { LG } from "../lib/langue.js";
import { RESSOURCES, ecrireDossier, nomPassage, PASSAGES, paysConnus, ressource, useDossier, bilan } from "../lib/exposition.js";
import { Croix, Langue, Lien, Risque, Segments, Titre, useIndex } from "../composants/base.jsx";
import { Tete } from "../composants/Habillage.jsx";
import { BarreDossier, essayer } from "../composants/Outils.jsx";
import { AvecGuide, Role } from "../composants/Guide.jsx";

const DE = { brut: "petrole", gnl: "gaz", elec: "electricite" };   // clé d'une ressource dans la page Prix
const TYPES = [["tout", "Tout"], ["prix", "Prix"], ["risque", "Risques"], ["article", "Articles"]];
const PAS = 25;
/* flux RSS écrits par le robot : une ressource, un passage ou un pays à fiche */
const FLUX = { ressources: k => "ressource-" + k, passages: k => "passage-" + net(k).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), pays: k => "pays-" + k };
const nomDe = { ressources: k => ressource(k)?.nom || k, passages: nomPassage, pays: nomPays };

/* Ajoute ou retire un élément suivi */
const basculer = (g, k) => ecrireDossier(d => ({ ...d, suivis: { ...d.suivis, [g]: d.suivis[g].includes(k) ? d.suivis[g].filter(x => x !== k) : [...d.suivis[g], k] } }));

function Suivis({ g, titre, options, valeurs, nom, invite }) {
  const id = "suivi-" + g, reste = options.filter(([k]) => !valeurs.includes(k));
  return <div className="suivi"><label htmlFor={id}>{titre}</label>
    {valeurs.length > 0 && <ul>{valeurs.map(k => <li key={k}><span>{nom(k)}</span><button type="button" onClick={() => basculer(g, k)} aria-label={`Ne plus suivre : ${nom(k)}`}><Croix /></button></li>)}</ul>}
    <select className="field" id={id} value="" onChange={e => basculer(g, e.target.value)}><option value="">{invite}</option>{reste.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></div>;
}
function Evenement({ e, prix, points, neuf }) {
  let corps;
  if (e.t === "prix") {
    const p = prix.get(e.id), d = decimales(e.a), s = e.a > e.de ? "up" : "down";
    corps = <><h3><a href={"prix.html#" + p.cle}>{p.nom}</a> <em className={s}>{e.pct === null ? signe(e.a - e.de, d) : signe(e.pct, 1, " %")}</em></h3><p>{p.detail} : {nb(e.a, d)} {p.unite}, contre {nb(e.de, d)} au relevé précédent.</p></>;
  } else if (e.t === "risque") {
    const p = points.get(e.nom);
    corps = <><h3><a href={"points-critiques.html#" + slug(e.nom)}>{p?.nom || e.nom}</a></h3><p>La note de risque de ce point a été revue. {p?.risque && <>Note actuelle : <Risque n={p.risque} /> {p.risque} sur 5.</>}</p></>;
  } else corps = <><h3><Lien href={e.url} lang={e.langue}>{e.titre}</Lien> <Langue l={e.langue} /></h3><p>{e.source}. {e.motifs.length > 0 && <span className="motifs">Suivi : {e.motifs.join(", ")}</span>}</p></>;
  return <li className={"evt" + (neuf ? " neuf" : "")}><p className="evt-d">{quand(e.d)}{neuf && <b>Nouveau</b>}</p><div>{corps}</div></li>;
}

const ETAPES = [
  { id: "suivis", titre: "Choisir ce que vous suivez", texte: "Suivez des ressources, des pays, des détroits ou des prix précis. Un bouton ajoute d’un coup tout ce que contient votre dossier.",
    calcul: ["Un prix lié à une ressource suivie apparaît s’il a varié d’au moins le seuil choisi depuis le relevé précédent.", "Un prix que vous suivez précisément apparaît à chaque changement."] },
  { id: "journal", titre: "Lire ce qui a changé", texte: "Un programme compare les données du jour à celles du passage précédent et note chaque différence pendant 90 jours.",
    calcul: ["Prix : vérifiés toutes les trois heures auprès des organismes qui les publient.", "Risques : signalés quand la note d’un détroit ou d’un canal est revue.", "Articles : relevés deux fois par jour et reconnus par les mots de leur titre."],
    limite: "Le programme ne lit pas les articles. Il peut en manquer, ou en retenir un hors sujet." },
  { id: "recevoir", titre: "Être prévenu ailleurs", texte: "Chaque élément suivi peut avoir une adresse RSS, à ajouter dans un lecteur de flux ou certains logiciels de courrier. L’Atlas n’envoie pas encore de courriels." }
];
export default function Alertes() {
  const d = useDossier(), s = d.suivis, [type, poserType] = useState("tout"), [n, poserN] = useState(PAS), [copie, poserCopie] = useState("");
  const J = typeof CHANGEMENTS !== "undefined" ? CHANGEMENTS : null, prix = useIndex(() => new Map(D.prix.map(p => [p.id, p]))), points = useIndex(() => new Map([...D.pointsMajeurs, ...D.detroits].map(p => [p._nom || p.nom, p])));
  const listes = useIndex(() => ({ ressources: RESSOURCES().map(r => [r.k, r.nom]).sort((a, b) => a[1].localeCompare(b[1], LG)), pays: paysConnus(), passages: PASSAGES.map(p => [p, nomPassage(p)]).sort((a, b) => a[1].localeCompare(b[1], LG)), prix: D.prix.map(p => [p.id, `${p.nom} (${p.detail})`]).sort((a, b) => a[1].localeCompare(b[1], LG)) }));
  /* le dossier, prêt à être suivi d'un clic */
  const manque = useMemo(() => {
    const b = bilan(d), v = { ressources: b.lignes.map(l => l.k), pays: b.pays.map(p => p.iso), passages: b.passages.map(p => p.nom) };
    return Object.entries(v).flatMap(([g, l]) => l.filter(k => !s[g].includes(k)).map(k => [g, k]));
  }, [d]);
  const l = useMemo(() => {
    const clesPrix = new Set(s.ressources.map(k => DE[k] || k)), siens = e => ["ressources", "passages", "pays"].flatMap(g => (e[g] || []).filter(k => s[g].includes(k)).map(nomDe[g]));
    return (J?.evenements || []).map(e => {
      if (e.t === "prix") { const p = prix.get(e.id); return p && (s.prix.includes(e.id) || clesPrix.has(p.cle) && Math.abs(e.pct ?? 100) >= d.seuilPrix) ? e : null; }
      if (e.t === "risque") return s.passages.includes(e.nom) ? e : null;
      const motifs = [...new Set(siens(e))]; return motifs.length ? { ...e, motifs } : null;
    }).filter(Boolean);
  }, [s, d.seuilPrix]);
  const neuf = e => !!d.vu && e.v > d.vu, neufs = l.filter(neuf).length, vus = type === "tout" ? l : l.filter(e => e.t === type), total = s.ressources.length + s.pays.length + s.passages.length + s.prix.length;
  const lu = () => ecrireDossier(x => ({ ...x, vu: J.maj }));
  const flux = ["ressources", "passages", "pays"].flatMap(g => s[g].filter(k => g === "pays" ? D.profils[k] : (J?.evenements || []).some(e => e[g]?.includes(k))).map(k => [nomDe[g](k), new URL((LG === "fr" ? "" : "../") + "rss/" + FLUX[g](k) + ".xml", location.href).href]));
  /* le résumé part du logiciel de courrier du visiteur : rien ne passe par le site */
  const resume = () => vus.slice(0, 15).map(e => e.t === "prix" ? `${quand(e.d)} : ${prix.get(e.id).nom}, ${e.pct === null ? nb(e.a, decimales(e.a)) : signe(e.pct, 1, " %")}` : e.t === "risque" ? `${quand(e.d)} : ${nomPassage(e.nom)}` : `${quand(e.d)} : ${e.titre}\n${e.url}`).join("\n\n");
  const copier = async u => { try { await navigator.clipboard.writeText(u); poserCopie(u); } catch { poserCopie(""); prompt("Adresse du flux :", u); } setTimeout(poserCopie, 1800, ""); };
  return <>
    <BarreDossier page="alertes" />
    <AvecGuide page="alertes" etapes={ETAPES}>
    <Tete><Titre>Alertes</Titre><p className="lede">Choisissez ce que vous suivez. L’Atlas rassemble ici ce qui a bougé depuis votre dernière visite : prix publiés, notes de risque et articles de presse.</p></Tete><Role page="alertes" />
    <div className="alertes">
      <section className="bande suivis" id="suivis" aria-labelledby="t-suivis">
        <h2 id="t-suivis">Ce que je suis</h2>
        <p className="aide-s">Votre liste de surveillance. Seuls ces éléments apparaissent dans le journal.</p>
        {manque.length > 0 && <button type="button" className="btn ghost" onClick={() => ecrireDossier(x => { const t = structuredClone(x.suivis); manque.forEach(([g, k]) => t[g].push(k)); return { ...x, suivis: t }; })}>Suivre tout mon dossier</button>}
        <Suivis g="ressources" titre="Énergies et matériaux" options={listes.ressources} valeurs={s.ressources} nom={nomDe.ressources} invite="Ajouter une ressource" />
        <Suivis g="pays" titre="Pays" options={listes.pays} valeurs={s.pays} nom={nomPays} invite="Ajouter un pays" />
        <Suivis g="passages" titre="Détroits et canaux" options={listes.passages} valeurs={s.passages} nom={nomPassage} invite="Ajouter un passage" />
        <Suivis g="prix" titre="Prix précis" options={listes.prix} valeurs={s.prix} nom={k => prix.get(k)?.nom || k} invite="Ajouter un prix" />
        <div className="suivi"><label htmlFor="seuil">Signaler un prix s’il varie d’au moins <output htmlFor="seuil">{d.seuilPrix} %</output></label><input type="range" id="seuil" min="1" max="30" value={d.seuilPrix} onChange={e => ecrireDossier(x => ({ ...x, seuilPrix: +e.target.value }))} /><p className="aide">Ce seuil vaut pour les prix des ressources suivies. Un prix précis est toujours signalé.</p></div>
      </section>
      <section className="bande" id="journal" aria-labelledby="evts">
        <div className="alertes-t"><h2 id="evts" aria-live="polite">{!total ? "Rien n’est encore suivi" : neufs > 1 ? `${neufs} nouveautés depuis votre dernière visite` : neufs ? "Une nouveauté depuis votre dernière visite" : l.length ? "Les changements des 90 derniers jours" : "Aucun changement relevé"}</h2>
          {total > 0 && <Segments options={TYPES} valeur={type} onChoix={t => { poserType(t); poserN(PAS); }} label="Type de changement" />}</div>
        <p className="aide-s">Lisez ce journal pour savoir si vos hypothèses tiennent encore. Si un changement compte pour vous, relancez un scénario ou revoyez vos fournisseurs.</p>
        {!J ? <p className="empty">Le journal des changements est indisponible pour le moment. Réessayez dans quelques minutes.</p>
          : !total ? <div className="card dossier-vide"><p>Ajoutez une ressource, un pays ou un détroit dans la liste. Vous pouvez aussi voir le résultat avec une entreprise fictive.</p><div className="actions"><button type="button" className="btn" onClick={essayer}>Essayer avec un exemple</button></div></div>
          : <>{vus.length > 0 ? <ol className="evts">{vus.slice(0, n).map((e, i) => <Evenement key={e.t + (e.url || e.id || e.nom) + e.d + i} e={e} prix={prix} points={points} neuf={neuf(e)} />)}</ol> : <p className="empty">Rien de ce type pour les éléments que vous suivez. Le journal couvre les 90 derniers jours.</p>}
            <div className="actions">{vus.length > n && <button type="button" className="btn ghost" onClick={() => poserN(n + PAS)}>Afficher la suite</button>}
              {vus.length > 0 && <button type="button" className="btn ghost" onClick={lu}>{d.vu === J.maj ? "Tout est marqué comme lu" : "Tout marquer comme lu"}</button>}
              {vus.length > 0 && <a className="btn ghost" href={`mailto:?subject=${encodeURIComponent("L’Atlas : ce qui a changé")}&body=${encodeURIComponent(resume()).slice(0, 7000).replace(/%[0-9A-F]?$/, "").replace(/(%[89A-F][0-9A-F])+$/, "")}`}>Préparer un courriel</a>}</div></>}
        {J && <p className="src-note">Journal du {quand(J.maj.slice(0, 10))}, tenu par un programme : articles relevés deux fois par jour, prix vérifiés toutes les trois heures. Les articles sont reconnus par des mots de leur titre ; certains peuvent manquer ou être hors sujet.</p>}
      </section>
      {J && total > 0 && <section className="bande recevoir" id="recevoir"><h2 className="titre">Recevoir ces changements sans revenir ici</h2>
          <p>L’Atlas n’envoie pas encore de courriels : il faudrait pour cela conserver votre adresse. En attendant, chaque élément suivi a son flux RSS. Copiez son adresse, puis ajoutez-la dans un lecteur de flux ou dans un logiciel de courrier qui les accepte, comme Thunderbird ou certaines versions d’Outlook.</p>
          {flux.length > 0 ? <ul>{flux.map(([nom, u]) => <li key={u}><a href={u}>{nom}</a><button type="button" className="linkish" onClick={() => copier(u)}>{copie === u ? "Adresse copiée" : "Copier l’adresse"}</button></li>)}</ul> : <p className="faint">Aucun article récent sur ces éléments : leur flux sera créé au premier article.</p>}</section>}
    </div>
    </AvecGuide>
  </>;
}
