/* Fournisseurs alternatifs : pays classés pour une ressource, comparaison, et répartition des achats d'un intrant du dossier. */
import { useEffect, useMemo, useRef, useState } from "react";
import { contraintes } from "../lib/constats.js";
import { RISK_LABELS, aProfil, couleurRisque, fmt, fmtMd, nomPays, paysUrl, slug } from "../lib/donnees.js";
import { PASSAGES, POIDS, alternatives, analyser, bilan, ecrireDossier, fichePassage, niveau, nomPassage, parts, paysConnus, repartir, ressource, useDossier } from "../lib/exposition.js";
import { choixFaits, noterChoix } from "../lib/scenarios.js";
import { Croix, Interrupteur, Titre } from "../composants/base.jsx";
import { Tete } from "../composants/Habillage.jsx";
import { BarreDossier, ChoixPays, ChoixRessource, DossierVide, Niveau } from "../composants/Outils.jsx";
import { AvecGuide, Role } from "../composants/Guide.jsx";

const LienPays = ({ iso }) => aProfil(iso) ? <a href={paysUrl(iso)}>{nomPays(iso)}</a> : nomPays(iso);
const ETAPES = { extraction: "Mines", raffinage: "Raffinage", production: "Production" };
const tension = n => n >= 5 ? "Cible d’attaques" : n >= 4 ? "Guerre ou conflit proche" : n >= 3 ? "Tensions politiques" : "Aucune tension signalée";
const capacites = x => [["Exportations", x.export], ...Object.entries(x.etapes).map(([e, v]) => [ETAPES[e] || e, v])].filter(c => c[1] > 0);
const pc = v => v > 0 && v < 1 ? "moins de 1 %" : `${fmt(v, 0)} %`;

function Capacite({ x }) {
  return <ul className="al-cap">{capacites(x).map(([nom, v]) => <li key={nom}><span>{nom}</span> <b>{pc(v)}</b></li>)}</ul>;
}
function Trajet({ x }) {
  const r = x.route;
  if (!r) return <span>Aucune route connue</span>;
  if (r.mode === "terre") return <span>Par voie terrestre</span>;
  return <><span className="al-j">{fmt(r.jours, 0)} jours en mer</span>
    <span className="al-pas">{x.passages.length ? x.passages.map((p, i) => <span key={p.nom}>{i > 0 && ", "}{fichePassage(p.nom) ? <a href={"points-critiques.html#" + slug(p.nom)}>{nomPassage(p.nom)}</a> : nomPassage(p.nom)}</span>) : "sans passage obligé"}</span></>;
}
const Danger = ({ x }) => <><Niveau n={x.pays.n} /><small>{x.pays.restriction || tension(x.pays.tension)}</small></>;
const Note = ({ v }) => <div className="al-note"><b>{v}</b><i><em style={{ width: v + "%" }} /></i></div>;

/* clé, titre, valeur de tri, sens au premier clic */
const COLONNES = [
  ["nom", "Pays", x => nomPays(x.iso), 1], ["score", "Note sur 100", x => x.score, -1], ["capacite", "Parts mondiales", x => x.capacite, -1], ["reserves", "Réserves", x => x.reserves, -1],
  ["risque", "Risque pays", x => x.pays.n, 1], ["route", "Route", x => x.route ? x.route.jours : 1e9, 1], ["deja", "Achats actuels", x => x.deja, -1]
];
function Tableau({ liste, mes, choisis, choisir, client }) {
  const [tri, trier] = useState(["score", -1]);
  const col = COLONNES.find(c => c[0] === tri[0]), l = [...liste].sort((a, b) => { const u = col[2](a), v = col[2](b); return tri[1] * (typeof u === "string" ? u.localeCompare(v) : u - v) || b.score - a.score; });
  return <div className="table-wrap al-tab"><table className="data">
    <thead><tr><th scope="col"><span className="sr">Comparer</span></th>{COLONNES.map(([k, t, , s]) => <th scope="col" key={k} data-sort="" aria-sort={tri[0] === k ? tri[1] > 0 ? "ascending" : "descending" : undefined}>
      <button type="button" onClick={() => trier([k, tri[0] === k ? -tri[1] : s])}>{t}</button></th>)}</tr></thead>
    <tbody>{l.map(x => { const on = choisis.includes(x.iso), part = mes[x.iso]; return <tr key={x.iso} className={on ? "actif" : ""}>
      <td><label className="al-coche"><input type="checkbox" checked={on} disabled={!on && choisis.length >= 4} onChange={() => choisir(x.iso)} /><span className="sr">Comparer {nomPays(x.iso)}</span></label></td>
      <th scope="row"><LienPays iso={x.iso} />
        {part !== undefined && <span className="tag accent">Votre fournisseur : {fmt(part, 0)} %</span>}
        {x.negoce && <span className="tag al-negoce">Réexportation probable</span>}</th>
      <td><Note v={x.score} /></td>
      <td><Capacite x={x} /></td>
      <td className="num">{x.reserves ? pc(x.reserves) : <span className="faint">non connues</span>}</td>
      <td className="al-risque"><Danger x={x} /></td>
      <td className="al-route"><Trajet x={x} /></td>
      <td>{x.deja > 0 ? <><b>{fmtMd(x.deja)}</b><small>par an vers {client}</small></> : <span className="faint">aucun échange déclaré</span>}</td>
    </tr>; })}</tbody>
  </table></div>;
}

const CRITERES = [["capacite", "Capacité (40 %)"], ["surete", "Sûreté du pays (30 %)"], ["route", "Route (20 %)"], ["lien", "Commerce déjà établi (10 %)"]];
function Comparaison({ liste, retirer }) {
  if (liste.length < 2) return <p className="sc-meta" role="status">{liste.length ? "Cochez au moins un second pays pour les comparer." : "Cochez de 2 à 4 pays dans le tableau pour les comparer côte à côte."}</p>;
  const lignes = [
    ["Note sur 100", x => <Note v={x.score} />], ...CRITERES.map(([k, n]) => [n, x => `${fmt(x.composantes[k], 0)} sur 100`]),
    ["Parts mondiales", x => <Capacite x={x} />], ["Réserves", x => x.reserves ? pc(x.reserves) : "non connues"], ["Risque pays", x => <Danger x={x} />], ["Route", x => <Trajet x={x} />], ["Achats actuels, par an", x => x.deja > 0 ? fmtMd(x.deja) : "aucun"]
  ];
  return <div className="table-wrap" aria-live="polite"><table className="data al-comp">
    <thead><tr><td />{liste.map(x => <th scope="col" key={x.iso}><LienPays iso={x.iso} /><button type="button" className="sc-oter" aria-label={`Retirer ${nomPays(x.iso)} de la comparaison`} onClick={() => retirer(x.iso)}><Croix /></button></th>)}</tr></thead>
    <tbody>{lignes.map(([nom, f]) => <tr key={nom}><th scope="row">{nom}</th>{liste.map(x => <td key={x.iso}>{f(x)}</td>)}</tr>)}</tbody>
  </table></div>;
}

/* ---------- Répartition d'un intrant du dossier ---------- */
const COMPOSANTES = { concentration: "Concentration des fournisseurs", pays: "Risque des pays", passage: "Passages maritimes", marche: "Marché mondial" };
const arrondir = l => { const p = parts(l).map(([a, v]) => [a, Math.round(v)]); if (p.length) p[0][1] += 100 - p.reduce((s, x) => s + x[1], 0); return p; };
const Barre = ({ titre, liste, ordre }) => { const p = arrondir(liste); return <div className="al-barre"><span>{titre}</span>
  <div className="al-pile" role="img" aria-label={`${titre} : ${p.map(([a, v]) => `${nomPays(a)} ${v} %`).join(", ")}`}>{p.map(([a, v]) => <i key={a} className={"m" + ordre.indexOf(a) % 6} style={{ flex: v }} />)}</div></div>; };

function Melange({ intrant, pays, max, appliquer }) {
  const prop = useMemo(() => repartir(intrant, pays, { max }), [intrant, pays, max]);
  const depart = () => { const m = Object.fromEntries(prop.avant.lignes.map(l => [l.iso, 0])); for (const [a, v] of prop.fournisseurs) m[a] = Math.round(v); return m; };
  const [mix, poser] = useState(depart), [confirme, demander] = useState(false);
  const candidats = useMemo(() => alternatives(intrant.k, pays), [intrant.k, pays]);
  const liste = Object.entries(mix), total = liste.reduce((s, x) => s + x[1], 0), apres = total ? analyser({ ...intrant, fournisseurs: liste }, pays) : null, avant = prop.avant;
  const ordre = liste.map(x => x[0]), actuel = Object.fromEntries(avant.lignes.map(l => [l.iso, l.part])), ecart = apres ? apres.score - avant.score : 0;
  const identique = apres && arrondir(liste).join() === arrondir(intrant.fournisseurs).join();
  const regler = (a, v) => { poser({ ...mix, [a]: Math.max(0, Math.min(100, Math.round(v) || 0)) }); demander(false); };
  return <div className="al-mix">
    <div className="al-scores" aria-live="polite">
      <p><span>Score actuel</span><Niveau n={avant.niveau} score={avant.score} /></p>
      <p><span>Avec cette répartition</span>{apres ? <Niveau n={apres.niveau} score={apres.score} /> : <b>aucun fournisseur</b>}</p>
      <p className="al-ecart">{!apres ? "Donnez une part à au moins un pays." : ecart < 0 ? `${-ecart} points de moins : l’exposition baisse.` : ecart > 0 ? `${ecart} points de plus : l’exposition monte.` : "Le score ne change pas."}</p>
    </div>
    <Barre titre="Aujourd’hui" liste={intrant.fournisseurs} ordre={ordre} />
    <Barre titre="Nouvelle" liste={liste} ordre={ordre} />
    <ul className="al-regl">{liste.map(([a, v], i) => <li key={a}>
      <span className="al-nom"><i className={"m" + i % 6} aria-hidden="true" /><LienPays iso={a} /><small>{actuel[a] ? `aujourd’hui ${fmt(actuel[a], 0)} %` : "nouveau fournisseur"}</small></span>
      <input type="range" min="0" max="100" step="1" value={v} aria-label={`Part de ${nomPays(a)}`} aria-valuetext={`${v} %`} onChange={e => regler(a, e.target.value)} />
      <label className="al-num"><input type="number" min="0" max="100" value={v} aria-label={`Part de ${nomPays(a)} en pourcentage`} onChange={e => regler(a, e.target.value)} />%</label>
    </li>)}</ul>
    <div className="al-total">
      <select className="field" value="" aria-label="Ajouter un pays à la répartition" onChange={e => e.target.value && regler(e.target.value, 10)}>
        <option value="">Ajouter un pays</option>{candidats.filter(c => mix[c.iso] === undefined).map(c => <option key={c.iso} value={c.iso}>{`${nomPays(c.iso)} (note ${c.score})`}</option>)}
      </select>
      <span role="status">Total : {total} %{total !== 100 && total > 0 ? ", ramené à 100 % pour le calcul" : ""}</span>
      <button type="button" className="btn ghost mini" onClick={() => { poser(depart()); demander(false); }}>Revenir à la proposition</button>
    </div>
    {apres && <div className="table-wrap"><table className="data al-compo"><thead><tr><th scope="col">Composante du score</th><th scope="col" className="num">Aujourd’hui</th><th scope="col" className="num">Nouvelle</th><th scope="col" className="num">Poids</th></tr></thead>
      <tbody>{Object.entries(COMPOSANTES).map(([k, n]) => <tr key={k}><th scope="row">{n}</th><td className="num">{fmt(avant.composantes[k], 0)}</td><td className="num">{fmt(apres.composantes[k], 0)}</td><td className="num">{fmt(POIDS[k] * 100, 0)} %</td></tr>)}</tbody></table></div>}
    <div className="al-appl">
      {confirme ? <><p>Remplacer la répartition de {ressource(intrant.k).nom} dans votre dossier ?</p>
        <button type="button" className="btn" autoFocus onClick={() => appliquer(arrondir(liste).filter(x => x[1] > 0))}>Confirmer</button>
        <button type="button" className="btn ghost" onClick={() => demander(false)}>Annuler</button></>
        : <button type="button" className="btn" disabled={!apres || identique} onClick={() => demander(true)}>Appliquer à mon dossier</button>}
    </div>
  </div>;
}
function Repartition({ d, k, max, plafonner }) {
  const possibles = d.intrants.filter(i => ressource(i.k) && parts(i.fournisseurs).length);
  const [choix, choisir] = useState(null), [avant, retenir] = useState(null);
  useEffect(() => choisir(null), [k]);
  if (!possibles.length) return <DossierVide>Ajoutez un intrant et ses fournisseurs actuels pour obtenir une répartition moins exposée. Le classement ci-dessus fonctionne sans dossier.</DossierVide>;
  const i = possibles.find(x => x.id === choix) || possibles.find(x => x.k === k) || possibles[0];
  const poser = (idI, f) => ecrireDossier(x => ({ ...x, intrants: x.intrants.map(y => y.id === idI ? { ...y, fournisseurs: f } : y) }));
  const appliquer = f => { retenir({ id: i.id, f: i.fournisseurs, nom: ressource(i.k).nom }); poser(i.id, f); };
  return <div className="card al-rep">
    <div className="al-ctrl">
      <label>Intrant de votre dossier<select className="field" value={i.id} onChange={e => choisir(e.target.value)}>{possibles.map(x => <option key={x.id} value={x.id}>{ressource(x.k).nom}</option>)}</select></label>
      <label>Part maximale par pays : {max} %<input type="range" min="20" max="100" step="5" value={max} onChange={e => plafonner(+e.target.value)} /></label>
    </div>
    <p className="sc-meta">La proposition déplace les achats vers le mélange au score le plus bas, sans dépasser ce plafond quand c’est possible et sans confier plus de 40 % à un nouveau fournisseur. Ajustez-la ensuite à la main. Calculée pour {nomPays(d.pays)}, le pays de votre dossier.</p>
    {contraintes(i).length > 0 && <p className="sc-meta"><b>{`Avant de changer : ${contraintes(i).join(" ; ")}.`}</b></p>}
    {avant && <p className="al-fait" role="status">Répartition de {avant.nom} appliquée à votre dossier. <button type="button" className="linkish" onClick={() => { poser(avant.id, avant.f); retenir(null); }}>Annuler le changement</button></p>}
    <Melange key={i.id + "|" + max + "|" + d.pays + "|" + JSON.stringify(i.fournisseurs)} intrant={i} pays={d.pays} max={max} appliquer={appliquer} />
  </div>;
}

const GUIDE = [
  { id: "choix", titre: "Choisir la ressource", texte: "L’Atlas part de votre achat le plus exposé. Vous pouvez en choisir un autre, ou une ressource que vous n’achetez pas encore." },
  { id: "classement", titre: "Lire le classement", texte: "Chaque pays capable de fournir la ressource reçoit une note sur 100. Plus elle est haute, plus le pays mérite d’être étudié.",
    calcul: ["Capacité, 40 points : sa part dans le monde pour les exportations, les mines, le raffinage ou la production.", "Sûreté du pays, 30 points : conflits, tensions et restrictions d’exportation.", "Route, 20 points : passages risqués et jours de mer jusqu’à votre pays.", "Commerce déjà établi, 10 points : votre pays lui achète déjà cette ressource."],
    limite: "Un pays sans mine ni usine connue revend sans doute la production d’un autre. Il est signalé et perd 15 points." },
  { id: "comparer", titre: "Comparer quelques pays", texte: "Cochez deux à quatre pays dans le tableau pour les lire côte à côte, critère par critère." },
  { id: "repartir", titre: "Répartir vos achats", texte: "L’Atlas cherche une répartition entre vos fournisseurs actuels et trois nouveaux pays au plus, qui donne le score le plus bas.",
    calcul: ["Il déplace vos achats par pas de 5 % et garde chaque déplacement qui fait baisser le score.", "Un nouveau pays ne dépasse jamais 40 % de vos achats, ni cinq fois sa part du marché mondial (10 % au moins).", "Vous pouvez tout ajuster : le score suit vos curseurs."],
    limite: "Le calcul ignore les prix, la qualité, les contrats et les volumes réellement disponibles. C’est une piste à vérifier avec vos fournisseurs." }
];
export default function Alternatives() {
  const d = useDossier();
  const q = useMemo(() => new URLSearchParams(location.search), []), garde = useMemo(choixFaits, []).alternatives, avant = !q.has("k") || q.get("k") === garde?.k ? garde : null, [max, plafonner] = useState(avant?.max || 50);
  const [k, choisirK] = useState(() => ressource(q.get("k")) ? q.get("k") : avant?.k || bilan(d).lignes[0]?.k || "lithium");
  const [libre, choisirPays] = useState(() => paysConnus().some(p => p[0] === q.get("pays")) ? q.get("pays") : avant?.pays || null), pays = libre || d.pays;
  const [sansR, restreindre] = useState(!!avant?.sansR), [eviter, contourner] = useState(avant?.eviter || ""), [mini, minimum] = useState(avant?.mini || 0), [deja, limiter] = useState(!!avant?.deja), [choisis, poser] = useState(avant?.choisis || []);
  useEffect(() => { history.replaceState(null, "", `?k=${encodeURIComponent(k)}${libre ? "&pays=" + libre : ""}${location.hash}`); }, [k, libre]);
  const vu = useRef(k + pays);
  useEffect(() => { if (vu.current !== k + pays) { vu.current = k + pays; poser([]); } }, [k, pays]);
  useEffect(() => { const t = setTimeout(() => noterChoix("alternatives", { k, pays: libre, sansR, eviter, mini, deja, choisis, max }), 150); return () => clearTimeout(t); }, [k, libre, sansR, eviter, mini, deja, choisis, max]);
  const r = ressource(k), tous = useMemo(() => alternatives(k, pays), [k, pays]);
  const mes = useMemo(() => Object.fromEntries(pays === d.pays ? d.intrants.filter(i => i.k === k).flatMap(i => parts(i.fournisseurs)) : []), [d, k, pays]);
  const liste = tous.filter(x => (!sansR || !x.pays.restriction) && (!eviter || !x.passages.some(p => p.nom === eviter)) && x.capacite >= mini && (!deja || x.deja > 0 || mes[x.iso] !== undefined));
  const compares = choisis.map(iso => tous.find(x => x.iso === iso)).filter(Boolean);
  const choisir = iso => poser(choisis.includes(iso) ? choisis.filter(x => x !== iso) : [...choisis, iso].slice(0, 4));
  const effacer = () => { restreindre(false); contourner(""); minimum(0); limiter(false); };
  return <>
    <BarreDossier page="alternatives" />
    <AvecGuide page="alternatives" etapes={GUIDE}>
    <Tete><Titre>Fournisseurs alternatifs</Titre><p className="lede">Qui d’autre produit ce que vous achetez, avec quel risque et par quelle route ? Ce sont des estimations par pays, pas des offres d’entreprises ni des volumes disponibles.</p></Tete><Role page="alternatives" />
    <section className="bande"><h2 className="sec" id="choix">Choisir la ressource</h2>
    <div className="card al-ctrl">
      <label>Énergie ou matériau<ChoixRessource valeur={k} onChoix={choisirK} /></label>
      <label>Votre pays<ChoixPays valeur={pays} onChoix={v => choisirPays(v === d.pays ? null : v)} /></label>
    </div></section>
    <section className="bande"><h2 className="sec" id="classement">{r.nom} : pays classés <small aria-live="polite">{liste.length} sur {tous.length} affichés</small></h2>
    <p className="aide-s">Qui d’autre pourrait vous fournir ? Les pays sont classés du plus au moins intéressant à étudier. La liste sert à choisir où chercher, pas à choisir une entreprise.</p>
    <div className="al-filtres" role="group" aria-label="Filtres">
      <Interrupteur on={sansR} onChange={restreindre}>Sans restriction d’exportation</Interrupteur>
      <Interrupteur on={deja} onChange={limiter}>Déjà fournisseurs</Interrupteur>
      <label>Route évitant <select className="field" value={eviter} onChange={e => contourner(e.target.value)}><option value="">aucun passage en particulier</option>{PASSAGES.map(p => <option key={p} value={p}>{nomPassage(p)}</option>)}</select></label>
      <label>Capacité minimale <select className="field" value={mini} onChange={e => minimum(+e.target.value)}>{[0, 1, 5, 10, 20].map(v => <option key={v} value={v}>{v ? `${v} % du monde` : "toutes"}</option>)}</select></label>
    </div>
    {liste.length ? <Tableau liste={liste} mes={mes} choisis={choisis} choisir={choisir} client={nomPays(pays)} />
      : <div className="empty">{tous.length ? <>Aucun pays ne passe ces filtres. <button type="button" className="linkish" onClick={effacer}>Retirer les filtres</button></> : "Aucun autre pays ne ressort des données pour cette ressource et ce pays de livraison."}</div>}
    <p className="src-note">Note : capacité 40 %, sûreté du pays 30 %, route 20 %, commerce déjà établi 10 %. La capacité est la part la plus forte du pays dans le monde (exportations, mines, raffinage ou production) ; elle est réduite pour les réexportateurs probables, sans mine ni usine connue. Plus la note est haute, plus le pays est intéressant à étudier. Pour le gaz par gazoduc et l’électricité, seuls les pays de la même zone terrestre, ou qui livrent déjà votre pays, sont proposés. <a href="methode.html#exposition">Lire la méthode</a></p></section>
    <section className="bande"><h2 className="sec" id="comparer">Comparer</h2>
    <p className="aide-s">Mettez vos favoris côte à côte pour voir ce que vous gagnez et ce que vous perdez avec chacun : capacité, sûreté, route.</p>
    <Comparaison liste={compares} retirer={choisir} /></section>
    <section className="bande"><h2 className="sec" id="repartir">Répartir vos achats</h2>
    <p className="aide-s">Le passage à l’action : essayez un nouveau partage entre pays et voyez aussitôt si votre score baisse. Vous pouvez ensuite l’enregistrer dans votre dossier.</p>
    <Repartition d={d} k={k} max={max} plafonner={plafonner} /></section>
    </AvecGuide>
  </>;
}
