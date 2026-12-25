/* « Ma liste » : première étape de « Mes fournisseurs ». Produit indépendant de « Ma chaîne ». */
import { useMemo, useState } from "react";
import { EXEMPLE, VITAL, ajouter, changer, depuisCsv, ecrire, effacer, essayer, nettoyer, nomPays, retirer, useFournisseurs, versCsv } from "../lib/fournisseurs.js";
import { ecrireNombre, lireNombre, nomFichier, telecharger } from "../lib/echange.js";
import { me } from "../lib/constats.js";
import { Croix, Fleche, Interrupteur, Titre } from "../composants/base.jsx";
import { Tete } from "../composants/Habillage.jsx";
import { ChoixPays } from "../composants/Outils.jsx";
import { RoleDe } from "../composants/Guide.jsx";
import { PageF } from "../composants/Fourn.jsx";

const ETAPES = [
  { id: "liste", titre: "Dresser la liste", texte: "Une ligne par entreprise. Commencez par celles dont l’arrêt bloquerait votre activité.",
    calcul: ["Écrivez le nom légal, celui de la facture : c’est lui qui sera comparé aux listes de sanctions.", "Le pays est celui où l’entreprise travaille pour vous, pas forcément celui de son siège.", "L’importance, la seule source et la dépense servent à classer les priorités à l’étape 3."],
    limite: "L’Atlas ne vérifie pas que l’entreprise existe et ne connaît pas ses propres fournisseurs." },
  { id: "fichiers", titre: "Importer et sauvegarder", texte: "Un tableau Excel enregistré en CSV suffit pour importer jusqu’à 300 fournisseurs.",
    calcul: ["La liste est enregistrée dans ce navigateur, et nulle part ailleurs.", "Elle est séparée de « Ma chaîne » et de « Mes obligations » : effacer l’une ne touche pas les autres."],
    limite: "Vider les données du navigateur efface la liste. Gardez une copie." }
];
const NEUF = { nom: "", pays: "", activite: "", depense: "", vital: 2, seul: false };
function Champs({ x, poser }) {
  const p = c => v => poser({ ...x, [c]: v }), faux = x.depense !== "" && lireNombre(x.depense) === null;
  return <div className="fo-champs">
    <label className="champ large"><span>Nom légal</span><input className="field" type="text" maxLength={120} required value={x.nom} onChange={e => p("nom")(e.target.value)} placeholder="Tel qu’écrit sur la facture" /></label>
    <label className="champ"><span>Pays</span><ChoixPays valeur={x.pays} onChoix={p("pays")} required /></label>
    <label className="champ"><span>Ce qu’il vous fournit</span><input className="field" type="text" maxLength={80} value={x.activite} onChange={e => p("activite")(e.target.value)} /></label>
    <label className={"champ" + (faux ? " faux" : "")}><span>Dépense par an (M€)</span><input className="field" type="text" inputMode="decimal" value={x.depense} onChange={e => p("depense")(e.target.value)} aria-invalid={faux} />{faux && <small>Écrivez un nombre, par exemple 1,5.</small>}</label>
    <label className="champ"><span>Importance</span><select className="field" value={x.vital} onChange={e => p("vital")(+e.target.value)}>{[1, 2, 3].map(v => <option key={v} value={v}>{VITAL[v]}</option>)}</select></label>
    <div className="fo-seul"><Interrupteur on={x.seul} onChange={p("seul")}>Seule source pour cet achat</Interrupteur></div>
  </div>;
}
const pret = x => ({ ...x, nom: x.nom.trim(), depense: x.depense === "" ? 0 : lireNombre(x.depense) });
const valide = x => x.nom.trim() && x.pays && (x.depense === "" || lireNombre(x.depense) !== null);
function Ajout() {
  const [x, poser] = useState(NEUF);
  return <form className="card fo-ajout" onSubmit={e => { e.preventDefault(); if (valide(x)) { ajouter(pret(x)); poser(NEUF); e.currentTarget.querySelector("input").focus(); } }}><Champs x={x} poser={poser} /><button type="submit" className="btn" disabled={!valide(x)}>Ajouter ce fournisseur</button></form>;
}
function Ligne({ f }) {
  const [x, poser] = useState(null);
  if (x) return <tr><td colSpan={6} className="fo-edit"><form onSubmit={e => { e.preventDefault(); if (valide(x)) { changer(f.id, pret(x)); poser(null); } }}><Champs x={x} poser={poser} /><div className="actions"><button type="submit" className="btn" disabled={!valide(x)}>Enregistrer</button><button type="button" className="btn ghost" onClick={() => poser(null)}>Annuler</button></div></form></td></tr>;
  return <tr><td><b>{f.nom}</b>{f.activite && <small>{f.activite}</small>}</td><td>{f.pays ? nomPays(f.pays) : "À préciser"}</td><td className="num">{f.depense ? me(f.depense) : "Non indiquée"}</td><td>{VITAL[f.vital]}</td><td>{f.seul ? "Oui" : "Non"}</td>
    <td className="fo-cmd"><button type="button" className="linkish" onClick={() => poser({ nom: f.nom, pays: f.pays, activite: f.activite, depense: f.depense ? ecrireNombre(f.depense) : "", vital: f.vital, seul: f.seul })} aria-label={`Modifier ${f.nom}`}>Modifier</button><button type="button" className="fo-x" onClick={() => retirer(f.id)} aria-label={`Retirer ${f.nom}`}><Croix /></button></td></tr>;
}
function Import({ d }) {
  const [t, poser] = useState(""), [msg, dire] = useState(""), r = useMemo(() => t.trim() ? depuisCsv(t) : null, [t]);
  const importer = plus => { const n = r.l.length; ecrire(x => plus ? { ...x, l: [...x.l, ...r.l] } : { ...x, exemple: false, nom: x.exemple ? "" : x.nom, l: r.l, actions: [] }); poser(""); dire(n > 1 ? `${n} fournisseurs importés.` : "1 fournisseur importé."); };
  const lire = (e, f) => { const x = e.target.files?.[0]; e.target.value = ""; if (x) x.text().then(f); };
  const ouvrir = s => { try { const o = JSON.parse(s); if (!Array.isArray(o.l)) throw 0; const n = nettoyer(o); if (!d.l.length || d.exemple || confirm("Remplacer votre liste actuelle par celle du fichier ?")) { ecrire(n); dire("Liste ouverte."); } } catch { dire("Ce fichier n’est pas une liste enregistrée depuis cette page."); } };
  return <div className="card fichiers"><div className="large"><h3>Importer un tableau</h3><p>Une ligne par fournisseur : nom, pays, activité, dépense annuelle en M€, importance de 1 à 3, seule source (oui ou non). Seuls le nom et le pays sont nécessaires.</p>
    <div className="actions"><button type="button" className="btn ghost" onClick={() => telecharger("atlas-modele-fournisseurs.csv", versCsv(nettoyer(EXEMPLE)), "text/csv")}>Télécharger le modèle</button><label className="btn ghost fichier">Ouvrir un fichier CSV<input type="file" accept=".csv,.txt,.tsv,text/csv" onChange={e => lire(e, poser)} /></label></div>
    <label className="champ"><span>Ou collez vos lignes ici, depuis Excel ou un autre tableur</span><textarea className="zone" rows={4} spellCheck={false} placeholder={"Dupont Industrie SAS;France;Usinage;1,2;3;oui"} value={t} onChange={e => poser(e.target.value)} /></label>
    {r && <div className="csv-r" role="status"><p>{`Fournisseurs reconnus : ${r.l.length}.`}</p>{r.erreurs.length > 0 && <><p className="alerte">Ces lignes ne seront pas importées :</p><ul>{r.erreurs.slice(0, 12).map(x => <li key={x.l}><b>{`Ligne ${x.l}`}</b> {x.t}</li>)}</ul></>}
      {r.l.length > 0 && <div className="actions"><button type="button" className="btn" onClick={() => importer(false)}>{d.l.length ? "Remplacer ma liste" : "Importer"}</button>{d.l.length > 0 && !d.exemple && <button type="button" className="btn ghost" onClick={() => importer(true)}>Ajouter à ma liste</button>}</div>}</div>}
    {msg && <p className="fi-m" role="status">{msg}</p>}</div>
    <div><h3>Sauvegarder</h3><p>Le fichier contient la liste, vos décisions, vos notes et vos actions.</p><div className="actions">{d.l.length > 0 && <button type="button" className="btn ghost" onClick={() => telecharger(`atlas-fournisseurs-${nomFichier(d.nom)}.json`, JSON.stringify(d, null, 2), "application/json")}>Enregistrer dans un fichier</button>}<label className="btn ghost fichier">Ouvrir un fichier<input type="file" accept=".json,application/json" onChange={e => lire(e, ouvrir)} /></label></div></div>
    <div><h3>Effacer</h3><p>Retire la liste, les décisions et les actions de ce navigateur. C’est définitif.</p><div className="actions"><button type="button" className="btn ghost" disabled={!d.l.length} onClick={() => { if (d.exemple || confirm("Effacer définitivement votre liste de fournisseurs ?")) effacer(); }}>Effacer ma liste</button></div></div></div>;
}
export default function Fournisseurs() {
  const d = useFournisseurs();
  return <PageF page="fournisseurs" etapes={ETAPES}>
    <Tete><Titre>Mes fournisseurs</Titre><p className="lede">Sont-ils sous sanctions, solides, fiables ? Dressez votre liste une fois, puis contrôlez, notez et suivez chaque entreprise.</p></Tete>
    <RoleDe de="Le nom et le pays de vos fournisseurs. Le reste est facultatif." donne="Une liste propre, prête à être contrôlée et notée." sert="Savoir avec qui vous travaillez vraiment, et de qui vous dépendez." />
    <section className="bande"><h2 className="sec" id="liste">Vos fournisseurs {d.l.length > 0 && <small>{d.l.length}</small>}</h2><p className="aide-s">Écrivez le nom légal de chaque entreprise : une marque ou un surnom ne serait pas reconnu dans les listes officielles. Rien n’est envoyé, la liste reste dans ce navigateur.</p>
      {!d.l.length && <div className="actions fo-essai"><button type="button" className="btn ghost" onClick={essayer}>Essayer avec un exemple</button></div>}
      {d.l.length > 0 && <><label className="champ fo-nom"><span>Votre entreprise (facultatif)</span><input className="field" type="text" maxLength={80} autoComplete="organization" value={d.nom} onChange={e => { const v = e.target.value; ecrire(x => ({ ...x, nom: v })); }} /></label>
        <div className="fo-defile"><table className="data"><thead><tr><th>Fournisseur</th><th>Pays</th><th className="num">Dépense</th><th>Importance</th><th>Seule source</th><th><span className="sr">Commandes</span></th></tr></thead><tbody>{d.l.map(f => <Ligne key={f.id} f={f} />)}</tbody></table></div></>}
      <h3>Ajouter un fournisseur</h3><Ajout />
      {d.l.length > 0 && <div className="actions sai-suite"><a className="btn" href="controle.html">Contrôler les sanctions <Fleche /></a></div>}</section>
    <section className="bande"><h2 className="sec" id="fichiers">Importer, sauvegarder, effacer</h2><p className="aide-s">Reprenez votre fichier d’achats, ou gardez une copie pour changer d’ordinateur.</p><Import d={d} /></section>
  </PageF>;
}
