/* Note d'analyse d'une énergie (assets/data/notes_energies.js) : l'essentiel est visible, le détail se déplie. */
import { useState } from "react";
import { D } from "../lib/donnees.js";
import { Fleche, Lien } from "./base.jsx";

const mots = n => [...n.essentiel, ...n.sections.flatMap(s => s.paras.map(p => p.t)), ...n.scenarios.flatMap(s => [s.declencheur, s.effet]), ...n.surveiller.flatMap(s => [s.signal, s.pourquoi])].join(" ").split(/\s+/).length;
const jour = d => new Date(d + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

/* date de source : année, année-mois ou date complète */
const quand = d => { const [a, m, j] = String(d).split("-"); return m ? new Date(+a, m - 1, +(j || 1)).toLocaleDateString("fr-FR", { day: j && "numeric", month: "long", year: "numeric" }) : a; };

export function Analyse({ s, c }) {
  const n = D.notes[s.cle], [ouvert, ouvrir] = useState(false); if (!n) return null;
  const id = "note-" + s.cle, src = k => n.sources.find(x => x.n === k);
  /* impression : seule la note sort sur le papier (ou en PDF) */
  const imprimer = () => { const e = document.getElementById(id); document.body.classList.add("imprime-note"); e.classList.add("a-imprimer"); const fin = () => { document.body.classList.remove("imprime-note"); e.classList.remove("a-imprimer"); }; addEventListener("afterprint", fin, { once: true }); print(); };
  return <section className="analyse" id={id} style={{ "--c": c }} aria-labelledby={id + "-t"}>
    <header><h3 id={id + "-t"}>{s.nom} : note de risque d’approvisionnement</h3><p>Rédigée le {jour(n.date)} · {Math.max(1, Math.round(mots(n) / 220))} min de lecture · {n.sources.length} sources</p></header>
    <ul className="ess">{n.essentiel.map(t => <li key={t}>{t}</li>)}</ul>
    {ouvert && <div className="an-corps" id={id + "-c"}>
      {n.sections.map(x => <div key={x.titre} className="an-sec"><h4>{x.titre}</h4>{x.paras.map(p => <p key={p.t}>{p.t}{p.s.map(k => src(k) && <sup key={k}><a href={src(k).url} target="_blank" rel="noopener" title={src(k).nom} aria-label={`Source ${k} : ${src(k).nom}`}>{k}</a></sup>)}</p>)}</div>)}
      <div className="an-sec"><h4>Scénarios à envisager</h4><p className="an-av">Hypothèses de travail, pas des prévisions.</p><div className="an-g">{n.scenarios.map(x => <article key={x.titre}><h5>{x.titre}</h5><p><b>Déclencheur</b>{x.declencheur}</p><p><b>Effet possible</b>{x.effet}</p><p><b>Horizon</b>{x.horizon}</p></article>)}</div></div>
      <div className="an-sec"><h4>À surveiller</h4><dl className="an-s">{n.surveiller.map(x => <div key={x.signal}><dt>{x.signal}</dt><dd>{x.pourquoi}</dd></div>)}</dl></div>
      <div className="an-sec an-src"><h4>Limites et sources</h4><p>{n.limites} Cette note informe : ce n’est pas un conseil en investissement.</p><ol>{n.sources.map(x => <li key={x.n} value={x.n}><Lien href={x.url}>{x.nom}</Lien>{x.date && `, ${quand(x.date)}`}</li>)}</ol></div>
    </div>}
    <div className="an-act"><button type="button" className="btn" aria-expanded={ouvert} onClick={() => ouvrir(!ouvert)}>{ouvert ? "Replier la note" : "Lire la note complète"} <Fleche d={ouvert ? "haut" : "bas"} /></button>
      {ouvert && <button type="button" className="btn ghost" onClick={imprimer}>Imprimer ou enregistrer en PDF</button>}</div>
  </section>;
}
