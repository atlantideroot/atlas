/* Onglets, questions et tuiles de l'accueil. Questions : élément natif <details>. */
import { useId, useRef, useState } from "react";
import { Fleche } from "../base.jsx";

/* onglets : [{ cle, nom, contenu }] ; flèches, Début et Fin au clavier */
export function Onglets({ onglets, label }) {
  const [o, poser] = useState(0), id = useId(), l = useRef([]);
  const aller = i => { poser(i); };
  const clavier = e => { const n = onglets.length, i = { ArrowDown: (o + 1) % n, ArrowRight: (o + 1) % n, ArrowUp: (o + n - 1) % n, ArrowLeft: (o + n - 1) % n, Home: 0, End: n - 1 }[e.key]; if (i === undefined) return; e.preventDefault(); aller(i); l.current[i].focus(); };
  return <div className="on">
    <div className="on-l" role="tablist" aria-label={label} onKeyDown={clavier}>{onglets.map((x, i) => <button key={x.cle} ref={e => { l.current[i] = e; }} type="button" role="tab" id={`${id}o${i}`} aria-controls={`${id}p${i}`} aria-selected={i === o} tabIndex={i === o ? 0 : -1} onClick={() => aller(i)}>{x.nom}</button>)}</div>
    <div className="on-c">{onglets.map((x, i) => <div key={x.cle} role="tabpanel" id={`${id}p${i}`} aria-labelledby={`${id}o${i}`} data-on={i === o || undefined} inert={i !== o}>{x.contenu}</div>)}</div>
  </div>;
}
export const Tuile = ({ href, titre, texte, children }) => <a className="tu" href={href}><h3>{titre}<Fleche /></h3><p>{texte}</p><div>{children}</div></a>;
export const Questions = ({ liste }) => <div className="qu">{liste.map(([q, r]) => <details key={q} name="questions"><summary>{q}<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m3.500 6 4.500 4.500L12.500 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg></summary><p>{r}</p></details>)}</div>;
