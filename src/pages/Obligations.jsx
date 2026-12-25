/* « Ce qui s'applique » : première étape de « Mes obligations ». Produit indépendant de « Ma chaîne » et de « Mes fournisseurs ». */
import { useMemo, useState } from "react";
import { fmt } from "../lib/donnees.js";
import { nomFichier, telecharger } from "../lib/echange.js";
import { aujourdhui, dateLongue, ecrire, effacer, evaluer, nettoyer, neuf, repondre, useObligations, vide } from "../lib/obligations.js";
import { PRODUITS, REGLES, STATUTS, UE, VOLUMES } from "../lib/regles-ue.js";
import { Fleche, Lien, Puce, Titre } from "../composants/base.jsx";
import { Tete } from "../composants/Habillage.jsx";
import { ChoixPays } from "../composants/Outils.jsx";
import { RoleDe } from "../composants/Guide.jsx";
import { Avis, Essai, Etat, Nombre, OuiNon, PageO } from "../composants/Obl.jsx";

const ETAPES = [
  { id: "questions", titre: "Décrire l’entreprise", texte: "Quelques réponses suffisent. Vous pouvez en laisser une vide : les règles concernées le diront.",
    calcul: ["Comptez les salariés et le chiffre d’affaires du groupe entier, filiales comprises.", "Prenez le dernier exercice clos.", "Un second clic sur « Oui » ou « Non » efface la réponse."],
    limite: "Le total du bilan n’est pas demandé. Il peut changer la taille officielle d’une entreprise proche d’un seuil." },
  { id: "regles", titre: "Lire le résultat", texte: "Dix règles sont comparées à vos réponses. Chaque résultat montre le critère qui a décidé.",
    calcul: ["« Vous concerne » : tous les critères sont remplis.", "« À surveiller » : vous êtes sous un seuil, la règle change bientôt, ou elle vous atteint par vos clients.", "« Ne vous concerne pas » : un critère au moins n’est pas rempli.", "« Réponse manquante » : une de vos réponses est nécessaire pour conclure."],
    limite: "Les lois nationales peuvent ajouter des obligations. Seules les lois française et allemande sont couvertes ici." },
  { id: "clients", titre: "Voir l’effet de vos clients", texte: "Une petite entreprise peut recevoir des demandes même si aucune règle ne la vise.",
    calcul: ["Si vous fournissez de grands groupes, quatre règles passent au moins en « À surveiller »."],
    limite: "L’Atlas ne connaît pas vos contrats : relisez les clauses signées avec vos clients." },
  { id: "garder", titre: "Garder ou effacer", texte: "Vos réponses restent dans ce navigateur. Rien n’est envoyé.",
    calcul: ["Ce dossier est séparé des autres outils de l’Atlas : l’effacer ne touche rien d’autre."], limite: "Vider les données du navigateur efface le dossier. Gardez une copie." }
];
const QUESTIONS = { siege: "pays du siège", salaries: "nombre de salariés", ca: "chiffre d’affaires", caUE: "chiffre d’affaires dans l’Union", salariesFR: "salariés en France", salariesDE: "salariés en Allemagne", tonnes: "tonnes de biens carbone", cotee: "cotation en Bourse", filialeUE: "filiale dans l’Union", succursaleDE: "succursale en Allemagne",
  vend: "vente dans l’Union", horsSeuil: "hydrogène ou électricité", batteries: "vente de batteries", strategique: "matières stratégiques", foret: "produits agricoles et bois", achatUE: "lieu d’achat de ces produits", metaux: "étain, tantale, tungstène et or" };
const METAUX = { aucun: "Non", sous: "Oui, sous les volumes du tableau", plus: "Oui, au-delà d’un volume du tableau", inconnu: "Oui, je ne connais pas les volumes" };

const Volumes = () => <details className="ob-det"><summary>Voir les volumes annuels</summary><div className="table-wrap"><table className="data"><thead><tr><th>Produit importé</th><th className="num">Volume par an</th></tr></thead><tbody>{VOLUMES.map(([n, k]) => <tr key={n}><td>{n}</td><td className="num">{`${fmt(k, 0)} kg`}</td></tr>)}</tbody></table></div>
  <p className="src-note">Principaux volumes de l’annexe I du règlement 2017/821. Certains produits plus rares ont un autre volume.</p></details>;

function Questions({ d }) {
  const r = d.r, q = k => v => repondre({ [k]: v }), ue = r.siege ? UE.includes(r.siege) : null;
  const foret = id => repondre({ foret: (r.foret || []).includes(id) ? r.foret.filter(x => x !== id) : [...(r.foret || []), id] });
  return <>
    <h3>L’entreprise</h3>
    <div className="ob-q">
      <label className="champ"><span>Nom (facultatif)</span><input className="field" type="text" maxLength={80} autoComplete="organization" value={d.nom} onChange={e => { const v = e.target.value; ecrire(x => ({ ...x, nom: v })); }} /></label>
      <label className="champ"><span>Pays du siège</span><ChoixPays valeur={r.siege} onChoix={q("siege")} /></label>
      <Nombre titre="Salariés dans le monde" valeur={r.salaries} onChoix={q("salaries")} aide="Groupe entier" />
      <Nombre titre="Chiffre d’affaires mondial" unite="M€" valeur={r.ca} onChoix={q("ca")} aide="Groupe entier, sur un an" />
      {ue === false && <Nombre titre="Chiffre d’affaires dans l’Union" unite="M€" valeur={r.caUE} onChoix={q("caUE")} />}
      {r.siege === "FRA" && <Nombre titre="Dont salariés en France" valeur={r.salariesFR} onChoix={q("salariesFR")} />}
      {(r.siege === "DEU" || r.succursaleDE) && <Nombre titre="Dont salariés en Allemagne" valeur={r.salariesDE} onChoix={q("salariesDE")} />}
    </div>
    <div className="ob-qq">
      {ue && <OuiNon titre="Est-elle cotée en Bourse dans l’Union ?" valeur={r.cotee} onChoix={q("cotee")} />}
      {ue === false && <OuiNon titre="A-t-elle dans l’Union une filiale ou une succursale de plus de 200 M€ de chiffre d’affaires ?" valeur={r.filialeUE} onChoix={q("filialeUE")} />}
      {r.siege && r.siege !== "DEU" && <OuiNon titre="A-t-elle une succursale en Allemagne ?" aide="Une filiale allemande est une société à part : refaites le test pour elle." valeur={r.succursaleDE} onChoix={q("succursaleDE")} />}
      <OuiNon titre="Vend-elle des produits dans l’Union, ou en exporte-t-elle depuis l’Union ?" valeur={r.vend} onChoix={q("vend")} />
      <OuiNon titre="Fournit-elle de grands groupes ?" aide="Par exemple un client de plus de 1 000 salariés." valeur={r.clients} onChoix={q("clients")} />
    </div>
    <h3>Les produits importés</h3>
    <div className="ob-q">
      <Nombre titre="Acier, aluminium, ciment et engrais importés de pays hors de l’Union" unite="t" valeur={r.tonnes} onChoix={q("tonnes")} aide="Total des quatre familles ; 0 si aucun" />
      <label className="champ"><span>Étain, tantale, tungstène ou or importés bruts ou en minerai</span><select className="field" value={r.metaux || ""} onChange={e => q("metaux")(e.target.value || null)}><option value="">Choisir une réponse</option>{Object.entries(METAUX).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
    </div>
    <Volumes />
    <div className="ob-qq">
      <OuiNon titre="Importez-vous de l’hydrogène ou de l’électricité ?" valeur={r.horsSeuil} onChoix={q("horsSeuil")} />
      <OuiNon titre="Importez-vous des produits finis surtout faits d’acier ou d’aluminium ?" aide="Machines, pièces, appareils : une partie pourrait être ajoutée en 2028." valeur={r.aval} onChoix={q("aval")} />
    </div>
    <h3>Les produits achetés, fabriqués ou vendus</h3>
    <div className="ob-on ob-l"><p>Lesquels de ces produits, ou de leurs dérivés, achetez-vous, vendez-vous ou exportez-vous ?</p>
      <div className="ob-puces">{PRODUITS.filter(p => p.foret).map(p => <Puce key={p.id} on={!!r.foret?.includes(p.id)} onClick={() => foret(p.id)}>{p.nom}</Puce>)}<Puce on={r.foret?.length === 0} onClick={() => repondre({ foret: r.foret?.length === 0 ? null : [] })}>Aucun</Puce></div></div>
    <div className="ob-qq">
      {r.foret?.length > 0 && <OuiNon titre="Les achetez-vous seulement à des vendeurs qui les ont déjà mis en vente dans l’Union ?" aide="Répondez « Non » si vous importez, produisez ou exportez vous-même." valeur={r.achatUE} onChoix={q("achatUE")} />}
      <OuiNon titre="Mettez-vous des batteries en vente dans l’Union, sous votre marque ou en les important ?" aide="Y compris dans un appareil ou un véhicule." valeur={r.batteries} onChoix={q("batteries")} />
      <OuiNon titre="Fabriquez-vous, avec des matières stratégiques, une technologie visée par la règle ?" aide="Batteries, éoliennes, moteurs électriques, avions, puces avancées, robots, drones, satellites, équipement radio… Exemples de matières : lithium, cobalt, cuivre, aluminium, terres rares, titane." valeur={r.strategique} onChoix={q("strategique")} />
    </div></>;
}
const Regle = ({ x }) => { const { regle: g, etat } = x, utile = etat === "oui" || etat === "veille";
  return <article className={"ob-r r-" + etat} id={"r-" + g.id}><header><h3>{g.nom}</h3><Etat e={etat} /></header>
    <p className="ob-raison">{x.raison}{x.manque.length > 0 && <> {`À compléter : ${x.manque.map(m => QUESTIONS[m]).join(", ")}.`}</>}</p>
    <dl><div><dt>Ce que demande la règle</dt><dd>{g.sujet}</dd></div><div><dt>Critère</dt><dd>{g.critere}</dd></div><div><dt>Date</dt><dd>{g.dateTexte} <b>{STATUTS[x.statut]}.</b></dd></div>
      {utile && <div><dt>{x.indirect ? "Ce que vos clients devront faire" : "Ce qu’il faut faire"}</dt><dd><ol>{g.faire.map(f => <li key={f.t}>{f.t}{f.quand && !x.indirect && <small> {`Au plus tard le ${dateLongue(f.quand)}.`}</small>}</li>)}</ol></dd></div>}
      {utile && <div><dt>À savoir</dt><dd>{g.limite}</dd></div>}
      {g.incertain && etat !== "non" && <div className="ob-inc"><dt>Point incertain</dt><dd>{g.incertain}{g.plus && <> <Lien href={g.plus.src}>{g.plus.nom}</Lien></>}</dd></div>}
      <div><dt>Autorité</dt><dd>{g.autorite}</dd></div><div><dt>Textes officiels</dt><dd className="ob-src">{g.sources.map(s => <Lien key={s.src} href={s.src}>{s.nom}</Lien>)}</dd></div></dl></article>; };
const RANG = { oui: 0, veille: 1, manque: 2, non: 3 };
function Resultats({ d }) {
  const l = useMemo(() => evaluer(d.r).map((x, i) => [x, i]).sort((a, b) => RANG[a[0].etat] - RANG[b[0].etat] || (a[0].etat === "oui" ? a[0].date.localeCompare(b[0].date) : 0) || a[1] - b[1]).map(x => x[0]), [d]);
  return <><div className="ob-tab"><table className="data"><thead><tr><th>Règle</th><th>Résultat</th><th>Application</th></tr></thead><tbody>{l.map(x => <tr key={x.regle.id}><td><a href={"#r-" + x.regle.id}>{x.regle.nom}</a></td><td><Etat e={x.etat} /></td><td>{x.date <= aujourdhui() ? `Depuis le ${dateLongue(x.date)}` : `À partir du ${dateLongue(x.date)}`}</td></tr>)}</tbody></table></div>
    <div className="ob-rs">{l.map(x => <Regle key={x.regle.id} x={x} />)}</div></>;
}
function Garder({ d }) {
  const [msg, dire] = useState("");
  const ouvrir = e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) f.text().then(s => { try { const o = JSON.parse(s); if (!o || typeof o.r !== "object" || !Array.isArray(o.couples)) throw 0; if (neuf(d) || d.exemple || confirm("Remplacer votre dossier actuel par celui du fichier ?")) { ecrire(nettoyer(o)); dire("Dossier ouvert."); } } catch { dire("Ce fichier n’est pas un dossier enregistré depuis cette page."); } }); };
  return <><div className="actions"><button type="button" className="btn ghost" disabled={neuf(d)} onClick={() => telecharger(`atlas-obligations-${nomFichier(d.nom)}.json`, JSON.stringify(d, null, 2), "application/json")}>Enregistrer dans un fichier</button>
    <label className="btn ghost fichier">Ouvrir un fichier<input type="file" accept=".json,application/json" onChange={ouvrir} /></label>
    <button type="button" className="btn ghost" disabled={neuf(d)} onClick={() => { if (d.exemple || confirm("Effacer définitivement ce dossier : réponses, produits, importations et preuves ?")) { effacer(); dire("Dossier effacé."); } }}>Effacer ce dossier</button></div>{msg && <p className="ob-msg" role="status">{msg}</p>}</>;
}
export default function Obligations() {
  const d = useObligations();
  return <PageO page="obligations" etapes={ETAPES}>
    <Tete><Titre>Ce qui s’applique</Titre><p className="lede">{`${REGLES.length} règles encadrent les achats et les importations en Europe. Répondez à quelques questions pour savoir lesquelles vous concernent, à partir de quand et pourquoi.`}</p></Tete>
    <RoleDe de="La taille de votre entreprise, ce qu’elle importe et ce qu’elle vend." donne="Un résultat par règle, avec le critère, la date et le texte officiel." sert="Savoir quoi préparer d’abord, et ce que vous pouvez laisser de côté." />
    <section className="bande"><h2 className="sec" id="questions">Votre entreprise</h2><p className="aide-s">Donnez les chiffres du dernier exercice clos, pour le groupe entier. Rien n’est envoyé : vos réponses restent dans ce navigateur.</p><Essai d={d} />
      {d.exemple && <p className="ob-fictif" role="status">Exemple fictif : cette entreprise n’existe pas. Modifiez les réponses pour voir le résultat changer.</p>}<Questions d={d} /></section>
    <section className="bande"><h2 className="sec" id="regles">Les règles, une par une</h2>{vide(d) ? <p className="aide-s">Le résultat s’affichera ici dès votre première réponse.</p> : <><Avis /><Resultats d={d} /></>}</section>
    <section className="bande"><h2 className="sec" id="clients">Petite entreprise, grands clients</h2>
      <p className="aide-s">Les plus grandes règles visent les grandes entreprises, mais celles-ci s’informent auprès de leurs fournisseurs. Vous pouvez donc recevoir des questionnaires ou de nouvelles clauses sans être visé vous-même.</p>
      <ul className="ob-liste"><li><b>Rapport de durabilité.</b> Jusqu’à 1 000 salariés, vous pouvez refuser de donner plus que la norme volontaire européenne.</li><li><b>Devoir de vigilance européen.</b> Sous 5 000 salariés, un client soumis à la règle ne doit vous interroger que s’il ne peut pas trouver l’information autrement.</li><li><b>Taxe carbone.</b> Si vous vendez de l’acier, de l’aluminium, du ciment ou des engrais depuis un pays hors de l’Union, votre client a besoin de vos émissions réelles et vérifiées.</li><li><b>Déforestation et minerais.</b> L’importateur doit remonter à l’origine : gardez la preuve du lieu de récolte ou d’extraction.</li></ul></section>
    <section className="bande"><h2 className="sec" id="garder">Garder ou effacer ce dossier</h2><p className="aide-s">Le fichier contient vos réponses, vos produits, vos importations et vos preuves. Gardez-en une copie pour changer d’ordinateur.</p><Garder d={d} />
      {!vide(d) && <div className="actions ob-suite"><a className="btn" href="preuves.html">Préparer le dossier de preuves <Fleche /></a></div>}</section>
  </PageO>;
}
