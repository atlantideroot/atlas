/* « Sanctions » : comparaison des noms aux listes UE et OFAC, dans le navigateur (lib/noms.js). */
/* global SANCTIONS */
import { useEffect, useMemo, useState } from "react";
import { aujourdhui, changer, ecrire, etatCtrl, nomPays, useFournisseurs } from "../lib/fournisseurs.js";
import { chercher, preparer } from "../lib/noms.js";
import { quand } from "../lib/cours.js";
import { Fleche, Lien, Segments, Titre } from "../composants/base.jsx";
import { Tete } from "../composants/Habillage.jsx";
import { RoleDe } from "../composants/Guide.jsx";
import { ETATS, PageF, VideF } from "../composants/Fourn.jsx";

const LISTES = [["UE", "Union européenne"], ["OFAC", "États-Unis (OFAC)"]], TYPES = { e: "Organisation", p: "Personne", n: "Navire" };
const ETAPES = [
  { id: "listes", titre: "Les listes utilisées", texte: "Deux listes officielles, reprises chaque semaine. Elles sont téléchargées vers vous : vos noms, eux, ne partent jamais.",
    limite: "La liste propre de l’ONU ne peut pas être copiée ici ; l’UE reprend ses sanctions dans la sienne. D’autres listes existent (Royaume-Uni, Suisse, listes nationales, contrôle des exportations). Elles ne sont pas incluses." },
  { id: "resultats", titre: "Contrôler vos fournisseurs", texte: "Chaque nom est comparé à tous les noms et alias des listes.",
    calcul: ["Les accents, la ponctuation et les formes comme SA, Ltd ou GmbH sont ignorés.", "Une faute de frappe est tolérée dans chaque mot.", "Un mot rare compte plus qu’un mot courant : « trading » seul ne suffit pas.", "100 veut dire même nom ; sous votre seuil, rien n’est affiché."],
    limite: "Une ressemblance n’est pas une preuve. Comparez l’adresse, le numéro d’immatriculation et l’activité avec la fiche officielle avant de décider." },
  { id: "libre", titre: "Chercher un autre nom", texte: "Cherchez aussi les propriétaires, les dirigeants et les navires.",
    limite: "Dans l’UE et aux États-Unis, une entreprise détenue à 50 % ou plus par une personne sanctionnée est en général visée, même si son nom n’est sur aucune liste. L’Atlas ne connaît pas les propriétaires." }
];
/* au moins une liste chargée */
const dispo = () => typeof SANCTIONS !== "undefined";
const cleDe = f => f[0] + ":" + f[6];
function Trouve({ r, iso, avis, decider }) {
  const f = r.fiche, L = LISTES[f[0]], [c, ecrireC] = useState(avis?.c || "");
  return <li className={"ct-r" + (avis ? " " + avis.d : "")}><div className="ct-n"><b>{r.nom}</b><span className="ct-s">{`Ressemblance ${r.score} sur 100`}</span></div>
    <p>{r.nom !== f[2] && <>{`Autre nom de ${f[2]}.`} </>}{TYPES[f[1]]}{f[4] ? `, ${nomPays(f[4])}` : ""}{iso && f[4] === iso ? " (même pays que votre fournisseur)" : ""}. {`Liste : ${L[1]}`}{f[5] ? `, programme ${f[5]}` : ""}, {`référence ${f[6]}`}. <Lien href={SANCTIONS.listes[L[0]].url}>Voir la liste officielle</Lien></p>
    {decider && (avis ? <p className="ct-d"><b>{avis.d === "oui" ? "Confirmé : c’est bien lui." : "Écarté : ce n’est pas lui."}</b> {avis.c} {avis.le && <small>{quand(avis.le)}</small>} <button type="button" className="linkish" onClick={() => decider(null)}>Changer</button></p>
      : <div className="ct-c"><label className="champ"><span>Pourquoi ? (gardé comme preuve)</span><input className="field" type="text" maxLength={300} value={c} onChange={e => ecrireC(e.target.value)} placeholder="Par exemple : adresse et numéro différents" /></label><div className="actions"><button type="button" className="btn ghost" onClick={() => decider("non", c)}>Ce n’est pas lui</button><button type="button" className="btn ghost" onClick={() => decider("oui", c)}>C’est bien lui</button></div></div>)}
  </li>;
}
export default function Controle() {
  const d = useFournisseurs(), [ix, indexer] = useState(null), [res, poser] = useState({}), [q, demander] = useState(""), [types, choisir] = useState("epn"), [tout, voirTout] = useState(false);
  useEffect(() => { if (dispo()) { const t = setTimeout(() => indexer(preparer(SANCTIONS)), 30); return () => clearTimeout(t); } }, []);
  const noms = d.l.map(f => f.id + f.nom).join("|");
  /* un fournisseur à la fois, pour que la page reste vive */
  useEffect(() => {
    if (!ix) return; let la = true, i = 0; const l = d.l;
    const pas = () => { if (!la || i >= l.length) return; const f = l[i++], r = chercher(ix, f.nom, { seuil: d.seuil }); poser(x => ({ ...x, [f.id]: { nom: f.nom, seuil: d.seuil, r } }));
      const n = r.filter(x => !f.avis[cleDe(x.fiche)]).length; if (!f.ctrl || f.ctrl.nom !== f.nom || f.ctrl.n !== n || f.ctrl.seuil !== d.seuil || f.ctrl.le !== aujourdhui()) changer(f.id, { ctrl: { le: aujourdhui(), n, nom: f.nom, seuil: d.seuil } }); setTimeout(pas, 0); };
    const t = setTimeout(pas, 120); return () => { la = false; clearTimeout(t); };
  }, [ix, noms, d.seuil]);
  const decider = (f, x) => (v, c = "") => changer(f.id, y => { const avis = { ...y.avis }, k = cleDe(x.fiche); if (v) avis[k] = { d: v, c, n: x.nom, le: aujourdhui() }; else delete avis[k]; return { avis, ctrl: { ...y.ctrl, n: (res[f.id]?.r || []).filter(z => !avis[cleDe(z.fiche)]).length } }; });
  const libre = useMemo(() => ix && q.trim().length > 2 ? chercher(ix, q, { seuil: 80, types, max: 20, partiel: true }) : null, [ix, q, types]);
  const faits = d.l.filter(f => res[f.id]?.nom === f.nom && res[f.id].seuil === d.seuil), ordre = { confirme: 0, attente: 1, jamais: 2, rien: 3 }, l = [...d.l].sort((a, b) => ordre[etatCtrl(a)] - ordre[etatCtrl(b)]), calmes = l.filter(f => etatCtrl(f) === "rien" && !res[f.id]?.r.length), actifs = l.filter(f => !calmes.includes(f));
  return <PageF page="controle" etapes={ETAPES}>
    <Tete><Titre>Contrôle des sanctions</Titre><p className="lede">Payer une entreprise sanctionnée est interdit et peut coûter très cher. Comparez vos fournisseurs aux listes de l’Union européenne et des États-Unis.</p></Tete>
    <RoleDe de="Le nom légal de vos fournisseurs et deux listes officielles." donne="Les noms qui se ressemblent, et une trace datée de vos décisions." sert="Éviter une relation interdite et pouvoir montrer que vous avez vérifié." />
    {!dispo() ? <p className="empty">Les listes de sanctions n’ont pas pu être chargées. Rechargez la page.</p> : <>
      <section className="bande"><h2 className="sec" id="listes">Les listes utilisées</h2><p className="aide-s">Ces listes sont publiées par les autorités elles-mêmes. L’Atlas les reprend chaque semaine ; pour une décision importante, ouvrez toujours la source officielle le jour même. La liste de l’ONU, que l’UE reprend dans la sienne, se consulte <Lien href="https://main.un.org/securitycouncil/en/content/un-sc-consolidated-list">sur son site</Lien>.</p>
        <div className="fo-kpis">{LISTES.map(([k, n]) => { const x = SANCTIONS.listes[k]; return <div key={k}><b>{x.nb.toLocaleString("fr-FR")}</b><span>{n}</span><small>{`Liste du ${quand(x.date)}`} · <Lien href={x.url}>Source</Lien></small></div>; })}</div></section>
      {!d.l.length ? <VideF /> : <section className="bande"><h2 className="sec" id="resultats">Vos fournisseurs <small aria-live="polite">{ix ? `${faits.length} sur ${d.l.length} contrôlés` : "Préparation des listes…"}</small></h2><p className="aide-s">Pour chaque ressemblance, comparez la fiche officielle avec ce que vous savez de l’entreprise, puis décidez. Votre décision et sa date sont gardées dans le dossier.</p>
        <label className="fo-seuil"><span>{`Seuil de ressemblance : ${d.seuil} sur 100`}</span><input type="range" min="75" max="95" step="5" value={d.seuil} onChange={e => { const v = +e.target.value; ecrire(x => ({ ...x, seuil: v })); }} /><small>Plus bas, vous voyez plus de noms, dont beaucoup de fausses pistes. 85 convient dans la plupart des cas.</small></label>
        {actifs.length > 0 && <ul className="ct-l">{actifs.map(f => { const r = res[f.id]?.nom === f.nom ? res[f.id].r : null, vus = r && new Set(r.map(x => cleDe(x.fiche))), anciens = Object.entries(f.avis).filter(([k, a]) => a.d === "oui" && vus && !vus.has(k)); return <li key={f.id}><div className="ct-t"><h4>{f.nom}</h4><span className={"ct-e " + etatCtrl(f)}>{r ? ETATS[etatCtrl(f)] : "Contrôle en cours"}</span></div>
          {r?.length > 0 && <ul>{r.map(x => <Trouve key={cleDe(x.fiche)} r={x} iso={f.pays} avis={f.avis[cleDe(x.fiche)]} decider={decider(f, x)} />)}</ul>}{anciens.length > 0 && <p>{`Confirmé lors d’un contrôle précédent : ${anciens.map(([, a]) => a.n).join(", ")}.`}</p>}</li>; })}</ul>}
        {calmes.length > 0 && <div className="ct-ok"><p><b>{calmes.length > 1 ? `${calmes.length} fournisseurs sans ressemblance` : "1 fournisseur sans ressemblance"}</b> au seuil choisi, à la date des listes. Cela ne garantit pas l’absence de sanction, par exemple si leur propriétaire est visé.</p>{(tout || calmes.length <= 12) && <p>{calmes.map(f => f.nom).join(" · ")}</p>}{calmes.length > 12 && <button type="button" className="linkish" onClick={() => voirTout(!tout)}>{tout ? "Masquer les noms" : "Voir les noms"}</button>}</div>}
      </section>}
      <section className="bande"><h2 className="sec" id="libre">Chercher un autre nom</h2><p className="aide-s">Un propriétaire, un dirigeant, une banque, un navire : ils peuvent être visés alors que l’entreprise elle-même ne l’est pas. Cette recherche n’est pas gardée.</p>
        <div className="ct-q"><label className="champ"><span>Nom à chercher</span><input className="field" type="search" value={q} onChange={e => demander(e.target.value)} placeholder="Nom d’une personne, d’une entreprise ou d’un navire" /></label><Segments label="Type de nom" options={[["epn", "Tout"], ["e", "Organisations"], ["p", "Personnes"], ["n", "Navires"]]} valeur={types} onChoix={choisir} /></div>
        <div aria-live="polite">{libre && (libre.length ? <ul className="ct-l simple">{libre.map(x => <Trouve key={cleDe(x.fiche)} r={x} />)}</ul> : <p className="ct-ok">Aucun nom ressemblant dans ces deux listes.</p>)}</div>
        {d.l.length > 0 && <div className="actions sai-suite"><a className="btn" href="evaluation.html">Évaluer mes fournisseurs <Fleche /></a></div>}</section></>}
  </PageF>;
}
