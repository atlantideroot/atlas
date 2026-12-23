/* Saisie du dossier : entreprise, achats, fournisseurs. Chaque valeur juste est enregistrée aussitôt dans le navigateur. */
import { useEffect, useRef, useState } from "react";
import { fmt, nomPays } from "../lib/donnees.js";
import { analyser, ecrireDossier, nouvelIntrant, ressource } from "../lib/exposition.js";
import { enJours, me, pc } from "../lib/constats.js";
import { centPourCent, ecrireNombre, lireNombre } from "../lib/echange.js";
import { Croix, Segments } from "./base.jsx";
import { ChoixPays, ChoixRessource, Niveau } from "./Outils.jsx";

/* une modification fait de l'exemple un dossier ordinaire */
export const modifier = f => ecrireDossier(d => ({ ...f(d), exemple: false }));
const majIntrant = (id, f) => modifier(d => ({ ...d, intrants: d.intrants.map(i => i.id === id ? { ...i, ...f(i) } : i) }));
const total = i => Math.round(10 * i.fournisseurs.reduce((s, x) => s + x[1], 0)) / 10;

export function ChampNombre({ valeur, max, onValeur, label, unite, cache, id }) {
  const [t, poser] = useState(null), v = t === null ? valeur : lireNombre(t), faux = v === null || v > max;
  return <label className={"champ nb" + (faux ? " faux" : "")}><span className={cache ? "sr" : ""}>{label}</span>
    <span className="champ-n"><input id={id} className="field" type="text" inputMode="decimal" autoComplete="off" value={t ?? ecrireNombre(valeur)} aria-invalid={faux || undefined} onFocus={e => e.target.select()} onBlur={() => poser(null)}
      onChange={e => { const x = e.target.value, n = lireNombre(x); poser(x); if (n !== null && n <= max) onValeur(n); }} /><span aria-hidden="true">{unite}</span></span>
    {faux && <small role="alert">{`Un nombre de 0 à ${fmt(max, 0)}`}</small>}</label>;
}
function Fournisseurs({ i }) {
  const [msg, dire] = useState(""), t = total(i), poser = f => { dire(""); majIntrant(i.id, x => ({ fournisseurs: f(x.fournisseurs) })); }, a = iso => i.fournisseurs.some(f => f[0] === iso), doublon = iso => dire(`Ce pays est déjà dans la liste : ${nomPays(iso)}.`);
  return <fieldset className="fours"><legend>Pays fournisseurs et part de vos achats</legend>
    {i.fournisseurs.length > 0 && <ul>{i.fournisseurs.map(([iso, p], j) => <li key={iso}>
      <ChoixPays valeur={iso} aria-label="Pays fournisseur" onChoix={n => n !== iso && (a(n) ? doublon(n) : poser(f => f.map((x, q) => q === j ? [n, x[1]] : x)))} />
      <ChampNombre valeur={p} max={100} unite="%" cache label={`Part du fournisseur, en % : ${nomPays(iso)}`} onValeur={v => poser(f => f.map((x, q) => q === j ? [x[0], v] : x))} />
      <button type="button" className="rond" aria-label={`Retirer ce pays : ${nomPays(iso)}`} onClick={() => poser(f => f.filter((_, q) => q !== j))}><Croix /></button></li>)}</ul>}
    <div className="fo-bas">
      {i.fournisseurs.length < 20 && <ChoixPays valeur="" aria-label="Ajouter un pays fournisseur" onChoix={n => a(n) ? doublon(n) : poser(f => [...f, [n, Math.max(0, Math.round(10 * (100 - t)) / 10)]])} />}
      <p className="fo-t" data-etat={t === 100 ? "juste" : "ecart"} role="status">{!i.fournisseurs.length ? "Ajoutez au moins un pays pour noter cet achat." : <>
        <b>{`Total ${ecrireNombre(t)} %`}</b>{t === 100 ? "" : t < 100 ? `Il manque ${ecrireNombre(Math.round(10 * (100 - t)) / 10)} %.` : `${ecrireNombre(Math.round(10 * (t - 100)) / 10)} % de trop.`}</>}</p>
      {i.fournisseurs.length > 0 && t !== 100 && <button type="button" className="btn mini" onClick={() => poser(centPourCent)}>Ramener à 100 %</button>}
    </div>
    {msg && <p className="alerte" role="alert">{msg}</p>}
  </fieldset>;
}
function Achat({ i, pays, ouvert, basculer, retirer }) {
  const r = ressource(i.k), x = analyser(i, pays), t = total(i);
  if (!r) return <li className="achat"><div className="ac-t"><span className="ac-n">{`Ressource inconnue : ${i.k}`}</span><button type="button" className="btn mini" onClick={retirer}>Retirer</button></div></li>;
  return <li className={"achat" + (ouvert ? " ouvert" : "")}>
    <div className="ac-t"><button type="button" className="ac-b" aria-expanded={ouvert} aria-controls={"ac-" + i.id} onClick={basculer}>
      <svg width="12" height="12" viewBox="0 0 10 10" aria-hidden="true"><path d="m3.5 2 3 3-3 3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <span className="ac-n">{r.nom}</span><span className="ac-s">{`${me(i.depense)} par an, ${enJours(i.stock)} de stock`}{i.fournisseurs.length > 0 && ` ; ${i.fournisseurs.slice(0, 3).map(([a, v]) => `${nomPays(a)} ${pc(v)}`).join(", ")}`}{i.fournisseurs.length > 3 && ` et ${i.fournisseurs.length - 3} de plus`}</span></button>
      {t !== 100 && <span className="ac-e">{i.fournisseurs.length ? `Total ${ecrireNombre(t)} %` : "Sans fournisseur"}</span>}{x?.lignes.length > 0 && <Niveau n={x.niveau} score={x.score} />}
      <button type="button" className="rond" aria-label={`Retirer cet achat : ${r.nom}`} onClick={retirer}><Croix /></button></div>
    {ouvert && <div className="ac-d" id={"ac-" + i.id}><div className="ac-c">
      <ChampNombre id={"dep-" + i.id} label="Dépense par an" unite="M€" max={1e6} valeur={i.depense} onValeur={v => majIntrant(i.id, () => ({ depense: v }))} />
      <ChampNombre label="Stock" unite="jours" max={3650} valeur={i.stock} onValeur={v => majIntrant(i.id, () => ({ stock: v }))} />
      <div className="champ"><span>Importance pour votre activité</span><Segments radio label="Importance pour votre activité" options={[[1, "Utile"], [2, "Importante"], [3, "Vitale"]]} valeur={i.vital} onChoix={v => majIntrant(i.id, () => ({ vital: v }))} /></div>
    </div><Fournisseurs i={i} /></div>}
  </li>;
}
export function Saisie({ d, b, ouvrir }) {
  const [ouvert, poser] = useState(ouvrir ?? null), [msg, dire] = useState(null), viser = useRef(ouvrir ?? null), ajout = useRef(null);
  useEffect(() => { if (viser.current) { document.getElementById("dep-" + viser.current)?.focus({ preventScroll: viser.current === ouvrir }); viser.current = null; } });
  const ajouter = k => { const deja = d.intrants.find(i => i.k === k); if (deja) { poser(deja.id); viser.current = deja.id; dire({ t: `Déjà dans votre liste : ${ressource(k).nom}.` }); return; }
    const i = nouvelIntrant(k); modifier(x => ({ ...x, intrants: [...x.intrants, i] })); poser(i.id); viser.current = i.id; dire({ t: `Achat ajouté : ${ressource(k).nom}. Fournisseurs pré-remplis avec les premiers exportateurs mondiaux : remplacez-les par les vôtres.` }); };
  const retirer = i => { const j = d.intrants.indexOf(i); modifier(x => ({ ...x, intrants: x.intrants.filter(y => y.id !== i.id) })); dire({ t: `Achat retiré : ${ressource(i.k)?.nom || i.k}.`, annuler: () => { modifier(x => ({ ...x, intrants: [...x.intrants.slice(0, j), i, ...x.intrants.slice(j)] })); dire(null); } }); ajout.current?.querySelector("select")?.focus({ preventScroll: true }); };
  return <div className="saisie">
    <div className="sai-h"><h2 className="titre">Votre saisie</h2>{b.lignes.length > 0 && <p className="sai-s">Score actuel <Niveau n={b.niveau} score={b.score} /></p>}</div>
    <p className="aide-s">Une ligne par ressource achetée. La dépense mesure ce qui est en jeu, le stock dit combien de temps vous tenez, et les pays fournisseurs font le risque. Une estimation suffit pour commencer.</p>
    <div className="sai-e"><label className="champ"><span>Entreprise</span><input className="field" type="text" maxLength={80} autoComplete="organization" placeholder="Nom de l’entreprise" value={d.nom} onChange={e => { const v = e.target.value; modifier(x => ({ ...x, nom: v })); }} /></label>
      <label className="champ"><span>Pays de livraison</span><ChoixPays valeur={d.pays} onChoix={v => modifier(x => ({ ...x, pays: v }))} /></label></div>
    <ul className="achats">{d.intrants.map(i => <Achat key={i.id} i={i} pays={d.pays} ouvert={ouvert === i.id} basculer={() => poser(ouvert === i.id ? null : i.id)} retirer={() => retirer(i)} />)}</ul>
    {msg && <p className="sai-m" role="status">{msg.t}{msg.annuler && <button type="button" className="linkish" onClick={msg.annuler}>Annuler</button>}</p>}
    <div className="sai-a" ref={ajout}>{d.intrants.length < 40 ? <label className="champ"><span>Ajouter un achat</span><ChoixRessource valeur="" onChoix={ajouter} /></label> : <p className="faint">40 achats au plus par dossier.</p>}</div>
  </div>;
}
