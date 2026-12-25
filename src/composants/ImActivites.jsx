/* Impact financier, étape 1 : les activités, leur marge et les achats sans lesquels elles s'arrêtent. Tout est gardé dans le dossier. */
import { useEffect, useRef, useState } from "react";
import { activites } from "../lib/impact.js";
import { ressource } from "../lib/exposition.js";
import { court, meur } from "../lib/scenarios.js";
import { Croix, Puce } from "./base.jsx";
import { ChampNombre, modifier } from "./Saisie.jsx";
import { Calcul } from "./Calcul.jsx";
import { montant } from "./ImCommun.jsx";

const MAX = 12, maj = (id, f) => modifier(d => ({ ...d, activites: d.activites.map(a => a.id === id ? { ...a, ...f(a) } : a) }));
const nouvelle = d => ({ id: Math.random().toString(36).slice(2, 9), nom: "", marge: 0, achats: d.intrants.filter(i => i.vital === 3).map(i => i.id) });
const titre = (a, i) => a.nom || `Activité ${i + 1}`;

function Activite({ a, i, d, ouvert, basculer, retirer }) {
  const l = d.intrants.filter(x => ressource(x.k)), pris = l.filter(x => a.achats.includes(x.id)), etat = !a.marge ? "Marge à saisir" : !pris.length ? "Aucun achat choisi" : !a.prete ? "Pays fournisseurs à saisir" : null;
  const changer = id => maj(a.id, x => ({ achats: (x.achats.includes(id) ? x.achats.filter(y => y !== id) : [...x.achats, id]).filter(y => d.intrants.some(z => z.id === y)) }));
  return <li className={"im-act" + (ouvert ? " ouvert" : "")}>
    <div className="im-at"><button type="button" className="im-ab" aria-expanded={ouvert} aria-controls={"im-" + a.id} onClick={basculer}>
      <svg width="12" height="12" viewBox="0 0 10 10" aria-hidden="true"><path d="m3.5 2 3 3-3 3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <b>{titre(a, i)}</b><span className="im-as">{a.marge > 0 && `${meur(a.marge)} de marge par an`}{a.marge > 0 && pris.length > 0 && " ; "}{pris.length > 0 && (pris.length === l.length && l.length > 1 ? `s’arrête sans l’un de ses ${l.length} achats` : `s’arrête sans : ${pris.map(x => court(x.k)).join(", ")}`)}</span></button>
      {etat && <span className="im-manque">{etat}</span>}<button type="button" className="rond" aria-label={`Retirer cette activité : ${titre(a, i)}`} onClick={retirer}><Croix /></button></div>
    {ouvert && <div className="im-ad" id={"im-" + a.id}>
      <label className="champ"><span>Nom de l’activité ou du produit</span><input id={"imn-" + a.id} className="field" type="text" maxLength={60} value={a.nom} placeholder="Par exemple : moteurs électriques" onChange={e => { const v = e.target.value; maj(a.id, () => ({ nom: v })); }} /></label>
      <ChampNombre label="Marge par an" unite="M€" max={1e6} valeur={a.marge} onValeur={v => maj(a.id, () => ({ marge: v }))} />
      <fieldset><legend>Sans quels achats cette activité s’arrête-t-elle ?</legend><div className="chips">{l.map(x => <Puce key={x.id} on={a.achats.includes(x.id)} onClick={() => changer(x.id)}>{court(x.k)}</Puce>)}</div>
        {a.sansPays.length > 0 && <p className="im-aide">{`Sans pays fournisseur, donc non compté : ${a.sansPays.map(court).join(", ")}.`}</p>}</fieldset>
    </div>}
  </li>;
}
export function Activites({ d }) {
  const l = activites(d), prets = l.filter(a => a.prete), [ouvert, ouvrir] = useState(null), [msg, dire] = useState(null), viser = useRef(null);
  useEffect(() => { if (viser.current) { document.getElementById("imn-" + viser.current)?.focus(); viser.current = null; } });
  const ajouter = () => { const a = nouvelle(d); modifier(x => ({ ...x, activites: [...x.activites, a] })); ouvrir(a.id); viser.current = a.id; dire(null); };
  const retirer = (a, i) => { const brut = d.activites[i]; modifier(x => ({ ...x, activites: x.activites.filter(y => y.id !== a.id) })); dire({ t: `Activité retirée : ${titre(a, i)}.`, annuler: () => { modifier(x => ({ ...x, activites: [...x.activites.slice(0, i), brut, ...x.activites.slice(i)] })); dire(null); } }); };
  return <section id="activites" className="bande im-etape" aria-labelledby="t-activites">
    <h2 className="sec" id="t-activites">Vos activités</h2>
    <p className="aide-s">Un matériau manquant coûte cher seulement s’il arrête une production. Reliez ici vos achats à ce qu’ils font tourner : c’est ce lien qui permet de passer de jours de manque à des euros.</p>
    <div className="card im-acts">
      {!l.length && <div className="im-vide"><h3>Dites ce que vos achats font tourner</h3>
        <p>Pour chiffrer une crise, il faut savoir quelle activité s’arrête et combien elle vous rapporte. L’Atlas ne suppose aucune marge : ce chiffre doit venir de vous.</p>
        <p>Une activité peut être un produit, un atelier ou un site. Une seule suffit pour commencer.</p></div>}
      {l.length > 0 && <ul>{l.map((a, i) => <Activite key={a.id} a={a} i={i} d={d} ouvert={ouvert === a.id} basculer={() => ouvrir(ouvert === a.id ? null : a.id)} retirer={() => retirer(a, i)} />)}</ul>}
      {msg && <p className="im-msg" role="status">{msg.t} <button type="button" className="linkish" onClick={msg.annuler}>Annuler</button></p>}
      <div className="im-pied">{l.length < MAX ? <button type="button" className={"btn" + (l.length ? " ghost" : "")} onClick={ajouter}>{l.length ? "Ajouter une activité" : "Décrire une activité"}</button> : <p className="im-aide">12 activités au plus par dossier.</p>}
        <p className="im-aide">Marge : chiffre d’affaires moins les coûts qui s’arrêtent avec la production (matières, énergie, transport). Les salaires et les loyers continuent : ne les retirez pas.</p></div>
    </div>
    {prets.length > 0 && <Calcul titre="Comment ces marges deviennent un coût par jour" intro="C’est le premier nombre du calcul : tous les montants de cette page en partent." etapes={[
      ...prets.map(a => ({ q: `Un jour d’arrêt complet : ${titre(a, l.indexOf(a))}`, op: `${montant(a.marge, 1)} de marge par an ÷ 365 jours`, r: `${montant(a.marge / 365, 1)} par jour` })),
      { q: "Un jour où il manque une partie d’un achat", note: "Exemple avec 40 % de manque. L’activité tourne au ralenti : elle perd la même part de sa marge du jour.", op: `${montant(prets[0].marge / 365, 1)} × 40 %`, r: `${montant(prets[0].marge / 365 * .4, 1)} ce jour-là` }]} />}
  </section>;
}
