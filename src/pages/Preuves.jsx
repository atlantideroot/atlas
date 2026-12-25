/* « Dossier de preuves » : quatrième étape de « Mes obligations ». Aucune pièce n'est envoyée : seulement son nom ou son lien. */
import { useMemo, useState } from "react";
import { csv, nomFichier, telecharger } from "../lib/echange.js";
import { nomPays } from "../lib/donnees.js";
import { ETATS_ACTION, actions, aujourdhui, avancement, dateLongue, ecrire, enRetard, evaluer, essayer, neuf, noterAction, nouvelId, useObligations, vide } from "../lib/obligations.js";
import { REGLES } from "../lib/regles-ue.js";
import { Croix, Fleche, Interrupteur, Lien, Titre } from "../composants/base.jsx";
import { Tete } from "../composants/Habillage.jsx";
import { RoleDe } from "../composants/Guide.jsx";
import { Avis, Etat, PageO } from "../composants/Obl.jsx";

const ETAPES = [
  { id: "avancement", titre: "Voir l’avancement", texte: "La part des actions terminées, et celles qui ont une preuve.",
    calcul: ["Avancement : actions faites, divisées par toutes les actions, sauf celles marquées « Sans objet ».", "Une action en retard a une échéance passée et n’est pas terminée."], limite: "100 % veut dire que votre liste est terminée, pas que l’entreprise est en règle." },
  { id: "actions", titre: "Suivre les actions", texte: "Trois actions par règle qui vous concerne. Donnez à chacune un responsable et une date.",
    calcul: ["L’échéance proposée est celle du texte officiel, quand il en fixe une. Vous pouvez la changer.", "La preuve est un nom de document ou un lien vers votre propre espace."], limite: "Ces actions résument la règle. Le texte officiel contient plus de détails." },
  { id: "calendrier", titre: "Lire le calendrier", texte: "Les échéances à venir, de la plus proche à la plus lointaine.", calcul: ["Les actions faites ou sans objet ne sont plus affichées."], limite: "Les dates peuvent encore changer : plusieurs règles ont été reportées en 2025 et 2026." },
  { id: "imprimer", titre: "Imprimer ou exporter", texte: "Le dossier s’imprime en A4 ou s’ouvre dans un tableur.", calcul: ["Dans la fenêtre d’impression, « Enregistrer en PDF » crée un fichier à envoyer."], limite: "Les documents eux-mêmes ne sont pas joints : gardez-les à l’endroit indiqué." }
];
const estLien = s => /^https?:\/\/\S+$/i.test(s.trim());
function Action({ a }) {
  const n = o => noterAction(a.cle, o), retard = enRetard(a);
  return <li className={"ob-a a-" + a.etat}><div className="ob-at"><p>{a.t}</p>{(a.modele || a.legale) && <small>{a.modele && `Preuve attendue : ${a.modele}.`}{a.legale && ` Échéance du texte : ${dateLongue(a.legale)}.`}</small>}{retard && <small className="ob-retard">En retard</small>}{estLien(a.preuve) && <small><Lien href={a.preuve.trim()}>Ouvrir la preuve</Lien></small>}</div>
    <div className="ob-ac"><label className="champ"><span>Responsable</span><input className="field" type="text" maxLength={80} value={a.qui} onChange={e => n({ qui: e.target.value })} /></label>
      <label className="champ"><span>Échéance</span><input className="field" type="date" min="2020-01-01" max="2099-12-31" value={a.quand} onChange={e => n({ quand: e.target.value })} /></label>
      <label className="champ"><span>Statut</span><select className="field" value={a.etat} onChange={e => n({ etat: e.target.value })}>{Object.entries(ETATS_ACTION).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
      <label className="champ large"><span>Preuve : nom du document ou lien</span><input className="field" type="text" maxLength={400} value={a.preuve} onChange={e => n({ preuve: e.target.value })} /></label>
      {a.libre && <button type="button" className="ob-x" onClick={() => ecrire(d => { const l = { ...d.actions }; delete l[a.cle]; return { ...d, actions: l, libres: d.libres.filter(x => x.id !== a.cle) }; })} aria-label={`Retirer ${a.t}`}><Croix /></button>}</div></li>;
}
function Ajout() {
  const [t, poser] = useState(""), [g, choisir] = useState("");
  return <form className="ob-aj" onSubmit={e => { e.preventDefault(); if (!t.trim()) return; ecrire(d => ({ ...d, libres: [...d.libres, { id: nouvelId(), t: t.trim(), regle: g }] })); poser(""); choisir(""); }}>
    <label className="champ large"><span>Action</span><input className="field" type="text" maxLength={200} value={t} onChange={e => poser(e.target.value)} /></label><label className="champ"><span>Règle (facultatif)</span><select className="field" value={g} onChange={e => choisir(e.target.value)}><option value="">Aucune en particulier</option>{REGLES.map(r => <option key={r.id} value={r.id}>{r.nom}</option>)}</select></label><button type="submit" className="btn" disabled={!t.trim()}>Ajouter</button></form>;
}
/* version imprimée : seule visible sur papier (styles/obligations.css) */
const Feuille = ({ d, groupes, av }) => <article className="ob-feuille"><header><b>{d.nom || "Dossier sans nom"}</b><span>{`Dossier de preuves, ${dateLongue(aujourdhui())}`}</span></header>
  {d.exemple && <p><b>Exemple fictif : cette entreprise n’existe pas.</b></p>}
  <p>{`Actions faites : ${av.fait} sur ${av.total}, dont ${av.prouve} avec une preuve.`}{d.r.siege && <> {`Siège : ${nomPays(d.r.siege)}.`}</>}</p>
  {groupes.map(g => <section key={g.cle}><h2>{g.nom}</h2>{g.raison && <p>{g.raison}</p>}<table><thead><tr><th>Action</th><th>Responsable</th><th>Échéance</th><th>Statut</th><th>Preuve</th></tr></thead><tbody>{g.l.map(a => <tr key={a.cle}><td>{a.t}</td><td>{a.qui || "À nommer"}</td><td>{a.quand ? dateLongue(a.quand) : "À fixer"}</td><td>{ETATS_ACTION[a.etat]}</td><td>{a.preuve || "Manquante"}</td></tr>)}</tbody></table>{g.sources && <p className="ob-fs">{g.sources.map(s => `${s.nom} : ${s.src}`).join(" ; ")}</p>}</section>)}
  <footer>Information, pas un conseil juridique. Ce dossier a été rempli par l’entreprise ; L’Atlas n’a vérifié aucune preuve.</footer></article>;

export default function Preuves() {
  const d = useObligations(), l = useMemo(() => actions(d), [d]), regles = useMemo(() => evaluer(d.r), [d]), av = avancement(l), veilles = regles.filter(x => x.etat === "veille").length, manques = regles.filter(x => x.etat === "manque").length;
  const groupes = useMemo(() => [...regles.filter(x => l.some(a => !a.libre && a.regle.id === x.regle.id)).map(x => ({ cle: x.regle.id, nom: x.regle.nom, etat: x.etat, raison: x.raison, sources: x.regle.sources, l: l.filter(a => !a.libre && a.regle.id === x.regle.id) })),
    ...(d.libres.length ? [{ cle: "libres", nom: "Actions ajoutées par vous", l: l.filter(a => a.libre) }] : [])], [d, l, regles]);
  const aVenir = l.filter(a => a.quand && a.etat !== "fait" && a.etat !== "sans").sort((a, b) => a.quand.localeCompare(b.quand)), retards = l.filter(a => enRetard(a)).length;
  const exporter = () => telecharger(`atlas-preuves-${nomFichier(d.nom)}.csv`, csv([["Règle", "Action", "Responsable", "Échéance", "Statut", "Preuve"], ...l.map(a => [a.regle?.nom || "", a.t, a.qui, a.quand, ETATS_ACTION[a.etat], a.preuve])]), "text/csv");
  const rien = vide(d) && !d.libres.length;
  return <PageO page="preuves" etapes={ETAPES}>
    <Tete><Titre>Dossier de preuves</Titre><p className="lede">En cas de contrôle, il faut montrer ce qui a été fait, par qui et quand. Suivez ici les actions de chaque règle et l’endroit où se trouve chaque preuve.</p></Tete>
    <RoleDe de="Les règles qui vous concernent, trouvées à l’étape 1." donne="Une liste d’actions avec responsable, date et preuve." sert="Répondre vite à une autorité ou à un client, et ne manquer aucune date." />
    {rien ? <section className="card dossier-vide"><h2 className="titre">Il faut d’abord quelques réponses</h2><p>La liste d’actions dépend des règles qui concernent votre entreprise.</p><div className="actions"><a className="btn" href="obligations.html">Répondre aux questions <Fleche /></a>{neuf(d) && <button type="button" className="btn ghost" onClick={essayer}>Essayer avec une entreprise fictive</button>}</div></section> : <>
      <section className="bande"><h2 className="sec" id="avancement">Où vous en êtes</h2><Avis />
        {l.length ? <><div className="ob-kpis"><div><b>{`${av.part} %`}</b><span>Actions terminées</span><small>{`${av.fait} sur ${av.total}`}</small></div><div><b>{av.prouve}</b><span>Terminées avec une preuve</span></div><div><b>{retards}</b><span>En retard</span></div></div><div className="track ob-track" aria-hidden="true"><i style={{ width: `${av.part}%` }} /></div></> : <p className="aide-s">Aucune règle ne vous concerne directement pour l’instant. Vous pouvez afficher celles à surveiller ou ajouter vos propres actions.</p>}
        {manques > 0 && <p className="ob-phrase"><b>Résultat incomplet.</b> {`Règles sans conclusion, faute de réponse : ${manques}.`} <a href="obligations.html">Compléter les réponses</a></p>}
        {veilles > 0 && <div className="ob-choix"><Interrupteur on={d.surveiller} onChange={v => ecrire(x => ({ ...x, surveiller: v }))}>{`Ajouter les règles à surveiller (${veilles})`}</Interrupteur></div>}</section>
      <section className="bande"><h2 className="sec" id="actions">Les actions</h2><p className="aide-s">Écrivez le nom du document et l’endroit où il est rangé, ou collez un lien. Aucun fichier n’est envoyé.</p>
        {groupes.map(g => <div className="ob-g" key={g.cle}><header><h3>{g.nom}</h3>{g.etat && <Etat e={g.etat} />}</header>{g.raison && <p className="ob-raison">{g.raison}</p>}<ul>{g.l.map(a => <Action key={a.cle} a={a} />)}</ul></div>)}
        <h3>Ajouter une action</h3><Ajout /></section>
      {aVenir.length > 0 && <section className="bande"><h2 className="sec" id="calendrier">Calendrier</h2><p className="aide-s">Les échéances des actions encore ouvertes, dans l’ordre.</p><ol className="ob-cal">{aVenir.map(a => <li key={a.cle} className={enRetard(a) ? "ob-tard" : undefined}><time dateTime={a.quand}>{dateLongue(a.quand)}</time><div><p>{a.t}</p><small>{[a.regle?.nom, a.qui, enRetard(a) && "En retard"].filter(Boolean).join(" · ")}</small></div></li>)}</ol></section>}
      {l.length > 0 && <section className="bande"><h2 className="sec" id="imprimer">Imprimer ou exporter</h2><p className="aide-s">Le document imprimé contient les règles, les actions, les preuves et les textes officiels. Il porte la date du jour.</p><div className="actions"><button type="button" className="btn" onClick={() => print()}>Imprimer ou enregistrer en PDF</button><button type="button" className="btn ghost" onClick={exporter}>Exporter en CSV</button></div></section>}
      <Feuille d={d} groupes={groupes} av={av} /></>}
  </PageO>;
}
