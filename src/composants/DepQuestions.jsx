/* « Dépendances cachées » : chaque lien fournisseur et sa confiance, questions à poser, réponses enregistrées dans le dossier (champ « origines »). */
import { useEffect, useRef, useState } from "react";
import { fmt, nomPays } from "../lib/donnees.js";
import { ecrireDossier, ressource } from "../lib/exposition.js";
import { lireNombre, ecrireNombre } from "../lib/echange.js";
import { pc } from "../lib/constats.js";
import { partsTriees, questions, raffineur, reponse } from "../lib/amont.js";
import { dePays, leAchat, lePays, liste } from "../i18n/accords.js";
import { Croix, Section } from "./base.jsx";
import { ChoixPays } from "./Outils.jsx";
import { Confiance, NOTES, RAISONS, Trajet, finDe, Suite } from "./DepCommun.jsx";

/* ---------- Réponse d'un fournisseur ---------- */
const meme = (o, k, iso) => o.k === k && o.iso === iso;
const effacer = (k, iso) => ecrireDossier(d => ({ ...d, origines: (d.origines || []).filter(o => !meme(o, k, iso)) }));
export function Formulaire({ d, k, iso, fermer }) {
  const o = reponse(d, k, iso), [usine, poserUsine] = useState(o?.raffinage || ""), [mines, poser] = useState(() => o?.mines.length ? o.mines.map(([a, v]) => [a, ecrireNombre(v)]) : [["", "100"]]), [faute, dire] = useState(""), titre = useRef(null), ferme = ["gaz", "gnl", "brut", "charbon", "ammoniac"].includes(k);
  useEffect(() => { titre.current?.focus(); }, []);
  const l = mines.filter(m => m[0]), t = l.reduce((s, m) => s + (lireNombre(m[1]) || 0), 0), changer = (i, j, v) => { dire(""); poser(mines.map((m, x) => x === i ? m.map((y, z) => z === j ? v : y) : m)); };
  const garder = e => {
    e.preventDefault(); if (!l.length && !usine) return dire("Choisissez au moins un pays : la mine ou l’usine.");
    if (l.some(m => { const v = lireNombre(m[1]); return v === null || v <= 0 || v > 100; })) return dire("Chaque part doit être un nombre entre 0 et 100.");
    if (new Set(l.map(m => m[0])).size < l.length) return dire("Un pays figure deux fois."); if (t > 100.01) return dire(`Le total dépasse 100 % : ${fmt(t, 1)} %.`);
    ecrireDossier(x => ({ ...x, origines: [...(x.origines || []).filter(y => !meme(y, k, iso)), { k, iso, raffinage: usine, mines: l.map(m => [m[0], lireNombre(m[1])]) }] })); fermer();
  };
  return <form className="dp-form" onSubmit={garder} noValidate>
    <h4 ref={titre} tabIndex={-1}>{`Réponse de votre fournisseur : ${ressource(k).nom}, ${nomPays(iso)}`}</h4>
    {!ferme && <label className="dp-champ"><span>Pays de l’usine de raffinage, si vous le connaissez</span><ChoixPays valeur={usine} onChoix={v => { dire(""); poserUsine(v); }} /></label>}
    <fieldset><legend>Pays de la mine ou du puits, et part de chacun</legend>
      {mines.map(([a, v], i) => <div className="dp-mine" key={i}><ChoixPays valeur={a} onChoix={x => changer(i, 0, x)} aria-label={`Pays d’origine ${i + 1}`} /><label><input className="field" inputMode="decimal" value={v} aria-label={`Part du pays ${i + 1}, en pourcentage`} onChange={e => changer(i, 1, e.target.value)} />%</label>
        {mines.length > 1 && <button type="button" className="dp-oter" aria-label={`Retirer le pays d’origine ${i + 1}`} onClick={() => { dire(""); poser(mines.filter((_, x) => x !== i)); }}><Croix /></button>}</div>)}
      {mines.length < 12 && <button type="button" className="linkish" onClick={() => poser([...mines, ["", ecrireNombre(Math.max(0, Math.round(100 - t)))]])}>Ajouter un pays</button>}</fieldset>
    <p className="dp-aide" role="status">{l.length > 0 && t < 99.99 ? `${fmt(100 - t, 1)} % resteront « origine inconnue ».` : !l.length && usine ? "Sans pays de mine, la suite sera estimée à partir de l’usine." : ""}</p>
    {faute && <p className="dp-faute" role="alert">{faute}</p>}
    <div className="actions"><button type="submit" className="btn">Enregistrer la réponse</button><button type="button" className="btn ghost" onClick={fermer}>Annuler</button>{o && <button type="button" className="btn ghost" onClick={() => { effacer(k, iso); fermer(); }}>Revenir à l’estimation</button>}</div>
  </form>;
}

/* ---------- Chaque lien, avec ses raisons ---------- */
function Lien({ d, x, g }) {
  const [form, ouvrir] = useState(false), l = g.chaines.filter(c => c.p >= .02), vus = l.slice(0, 8), reste = 1 - vus.reduce((s, c) => s + c.p, 0), codes = [...new Set(g.chaines.filter(c => c.p >= .03).flatMap(c => c.codes))].filter(c => RAISONS[c]);
  const fins = {}; for (const c of g.chaines) fins[c.mine || ""] = (fins[c.mine || ""] || 0) + c.p;
  const resume = partsTriees(fins).filter(f => f[1] >= .02).slice(0, 3).map(([mine, p]) => `${finDe({ mine })} ${pc(100 * p)}`).join(", ");
  return <details className="dp-lien"><summary><span className="dp-ln"><b>{nomPays(g.iso)}</b><small>{`${pc(g.part)} de cet achat`}</small></span><span className="dp-lo">{g.sansObjet ? "Non remonté : le calcul n’a pas de sens pour l’électricité" : resume}</span>{!g.sansObjet && <Confiance n={g.conf} />}</summary>
    <div className="dp-ld">
      {!g.sansObjet && <ul className="dp-or">{vus.map((c, i) => <li key={i}><b>{pc(100 * c.p)}</b><Trajet c={c} />{raffineur(c) && <small>{`usine : ${nomPays(raffineur(c))}`}</small>}<Confiance n={c.conf} hyp={c.hyp} /></li>)}{reste >= .005 && <li><b>{pc(100 * reste)}</b><span>Autres origines, chacune trop petite pour être détaillée</span></li>}</ul>}
      <h4>Pourquoi ce résultat</h4><ul className="dp-rai">{codes.map(c => <li key={c}>{RAISONS[c]}</li>)}{NOTES[x.k] && <li>{NOTES[x.k]}</li>}</ul>
      {!g.sansObjet && (form ? <Formulaire d={d} k={x.k} iso={g.iso} fermer={() => ouvrir(false)} /> : <button type="button" className="btn ghost mini" onClick={() => ouvrir(true)}>{g.declare ? "Modifier la réponse" : "Corriger cette origine"}</button>)}</div></details>;
}
export function Liens({ d, A }) {
  const [tout, voir] = useState(false);
  return <section className="bande"><Section id="liens" note="et pourquoi nous le pensons">Chaque fournisseur, et son origine estimée</Section><p className="aide-s">Le détail derrière le schéma. Ouvrez une ligne pour comprendre une estimation, ou la corriger si vous connaissez la vraie origine.</p>
    <div className="card dp-liens">{(tout ? A.achats : A.achats.slice(0, 8)).map(x => <section key={x.id}><h3>{x.r.nom}</h3>{x.lignes.map(g => <Lien key={g.iso} d={d} x={x} g={g} />)}</section>)}</div><Suite n={A.achats.length} tout={tout} voir={voir} /></section>;
}

/* ---------- Questions ---------- */
export function texte(q) {
  const k = q.x.k, usine = q.x.r.etapes.some(e => e[0] === "raffinage") || k === "raffines";
  const l = [usine ? `Quels sont les pays d’extraction et de raffinage pour ${leAchat(k)} que vous nous livrez depuis ${lePays(q.g.iso)}, et quelle est la part de chacun ?` : `Quels sont les pays de production pour ${leAchat(k)} que vous nous livrez depuis ${lePays(q.g.iso)}, et quelle est la part de chacun ?`];
  if (q.genre === "confirmer") l.push(`D’après les statistiques publiques, une partie viendrait ${liste(q.mines.map(dePays))}. Est-ce votre cas ?`);
  if (q.g.inconnu > .2 && q.pistes.length) l.push(`Achetez-vous une partie de cette matière dans l’un de ces pays : ${q.pistes.map(nomPays).join(", ")} ?`);
  l.push(q.mines.length ? `Si les livraisons ${dePays(q.mines[0])} s’arrêtaient, combien de temps pourriez-vous nous livrer, et avec quelle autre source ?` : "Pouvez-vous le confirmer par un certificat d’origine ou un document équivalent ?");
  return l;
}
export const pourquoi = q => q.genre === "inconnu" ? "L’origine est surtout inconnue." : q.g.inconnu > .2 ? `${pc(100 * q.g.inconnu)} de ce lien restent d’origine inconnue.` : q.mines.length ? "L’origine est estimée à partir du commerce déclaré, sans certitude." : "Le lien est probable, mais il pèse lourd dans vos dépenses.";
export function Questions({ d, A }) {
  const l = questions(A), [ouvert, ouvrir] = useState(null), [copie, dire] = useState(null);
  const tout = l.map((q, i) => `${i + 1}. ${q.x.r.nom}, ${nomPays(q.g.iso)}${q.x.noms?.[q.g.iso] ? ` (${q.x.noms[q.g.iso]})` : ""}\n${texte(q).map(t => "- " + t).join("\n")}`).join("\n\n");
  const copier = () => (navigator.clipboard?.writeText(tout) || Promise.reject()).then(() => dire(true), () => dire(false));
  const orphelines = (d.origines || []).filter(o => !A.achats.some(x => x.k === o.k && x.lignes.some(g => g.iso === o.iso))), actives = (d.origines || []).filter(o => !orphelines.includes(o) && ressource(o.k));
  return <section className="bande"><Section id="questions">Les questions à poser à vos fournisseurs</Section>
    <p className="dp-intro">D’abord les liens qui pèsent le plus et dont nous sommes le moins sûrs. Quand un fournisseur répond, enregistrez sa réponse : elle remplace l’estimation dans toute la page.</p>
    {!l.length ? <p className="empty">Aucune question à poser : les origines de vos achats sont connues ou déclarées.</p> : <>
      <div className="actions dp-cop"><button type="button" className="btn" onClick={copier}>Copier les questions</button><span role="status">{copie === true ? "Questions copiées." : copie === false ? "La copie est bloquée par le navigateur : sélectionnez le texte ci-dessous." : ""}</span></div>
      {copie === false && <textarea className="dp-zone" readOnly rows={8} value={tout} aria-label="Questions à copier" onFocus={e => e.target.select()} />}
      <ol className="card dp-q">{l.map(q => <li key={q.cle}><div><h3>{`${q.x.r.nom}, ${nomPays(q.g.iso)}`}</h3>{q.x.noms?.[q.g.iso] && <p className="dp-nom">{q.x.noms[q.g.iso]}</p>}<p className="dp-aide">{A.total ? `${pc(q.part)} de vos dépenses. ${pourquoi(q)}` : pourquoi(q)}</p></div>
        <div><ul>{texte(q).map(t => <li key={t}>{t}</li>)}</ul>{ouvert === q.cle ? <Formulaire d={d} k={q.x.k} iso={q.g.iso} fermer={() => ouvrir(null)} /> : <button type="button" className="btn ghost mini" onClick={() => ouvrir(q.cle)}>Enregistrer la réponse</button>}</div></li>)}</ol></>}
    {(actives.length > 0 || orphelines.length > 0) && <div className="card dp-rep"><h3>Réponses enregistrées dans votre dossier</h3>
      <ul>{actives.map(o => <li key={o.k + o.iso}><span><b>{`${ressource(o.k).nom}, ${nomPays(o.iso)}`}</b> {[o.raffinage && `usine : ${nomPays(o.raffinage)}`, ...o.mines.map(([a, v]) => `${nomPays(a)} ${fmt(v, 1)} %`)].filter(Boolean).join(", ")}</span><button type="button" className="linkish" aria-label={`Effacer la réponse : ${ressource(o.k).nom}, ${nomPays(o.iso)}`} onClick={() => effacer(o.k, o.iso)}>Effacer</button></li>)}</ul>
      {orphelines.length > 0 && <p className="dp-aide">{orphelines.length > 1 ? `${orphelines.length} réponses ne correspondent plus à vos fournisseurs.` : "Une réponse ne correspond plus à vos fournisseurs."} <button type="button" className="linkish" onClick={() => orphelines.forEach(o => effacer(o.k, o.iso))}>Les effacer</button></p>}
      <p className="dp-aide">Elles suivent votre dossier quand vous l’enregistrez ou le partagez par lien. Le tableau CSV ne les contient pas.</p></div>}</section>;
}
