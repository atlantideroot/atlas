/* Composants à manipuler.
   Galerie   : panneaux photo qui s'ouvrent, écrit ici d'après « Elastic Gallery » (Daiwiik Harihar, 21st.dev).
   Onglets   : d'après « Transition Panel » (ibelick, Motion Primitives, MIT), en CSS au lieu de Motion.
   Loupe     : d'après « Lens » (Magic UI, MIT).
   Mosaique  : d'après « Bento Grid » et « Magic Card » (Magic UI, MIT) : la lueur suit la souris.
   Questions : d'après « Accordion » (shadcn/ui, MIT), sur l'élément natif <details>. */
import { useId, useRef, useState } from "react";
import { Photo } from "./Photo.jsx";

/* panneaux : [{ cle, photo, titre, nombre, contenu }] */
export function Galerie({ panneaux }) {
  const [o, poser] = useState(0), id = useId();
  return <div className="ga">{panneaux.map((p, i) => <section key={p.cle} className="ga-p" data-on={i === o || undefined} onPointerEnter={e => { if (e.pointerType === "mouse") poser(i); }}>
    <Photo cle={p.photo} sizes="(max-width: 999px) 130vw, 66vw" credit={false} />
    <h3><button type="button" aria-expanded={i === o} aria-controls={id + i} onClick={() => poser(i)}><span>{p.titre}</span><small>{p.nombre}</small></button></h3>
    <div className="ga-t" id={id + i} inert={i !== o}>{p.contenu}</div>
  </section>)}</div>;
}
/* onglets : [{ cle, nom, contenu }] ; flèches, Début et Fin au clavier */
export function Onglets({ onglets, label }) {
  const [o, poser] = useState(0), sens = useRef(1), id = useId(), l = useRef([]);
  const aller = i => { sens.current = i > o ? 1 : -1; poser(i); };
  const clavier = e => { const n = onglets.length, i = { ArrowDown: (o + 1) % n, ArrowRight: (o + 1) % n, ArrowUp: (o + n - 1) % n, ArrowLeft: (o + n - 1) % n, Home: 0, End: n - 1 }[e.key]; if (i === undefined) return; e.preventDefault(); aller(i); l.current[i].focus(); };
  return <div className="on">
    <div className="on-l" role="tablist" aria-label={label} onKeyDown={clavier}>{onglets.map((x, i) => <button key={x.cle} ref={e => { l.current[i] = e; }} type="button" role="tab" id={`${id}o${i}`} aria-controls={`${id}p${i}`} aria-selected={i === o} tabIndex={i === o ? 0 : -1} onClick={() => aller(i)}>{x.nom}</button>)}</div>
    <div className="on-c" style={{ "--s": sens.current }}>{onglets.map((x, i) => <div key={x.cle} role="tabpanel" id={`${id}p${i}`} aria-labelledby={`${id}o${i}`} data-on={i === o || undefined} inert={i !== o}>{x.contenu}</div>)}</div>
  </div>;
}
export function Loupe({ children, zoom = 2.2, label }) {
  const e = useRef(null);
  const bouger = x => { if (x.pointerType !== "mouse") return; const r = e.current.getBoundingClientRect(); e.current.style.setProperty("--x", `${x.clientX - r.left}px`); e.current.style.setProperty("--y", `${x.clientY - r.top}px`); };
  return <div className="lo" ref={e} onPointerMove={bouger} style={{ "--z": zoom }} data-label={label}>{children}<div className="lo-m" aria-hidden="true"><div>{children}</div></div></div>;
}
export const Mosaique = ({ children }) => <div className="mo" onPointerMove={e => { for (const c of e.currentTarget.children) { const r = c.getBoundingClientRect(); c.style.setProperty("--x", `${e.clientX - r.left}px`); c.style.setProperty("--y", `${e.clientY - r.top}px`); } }}>{children}</div>;
export const Tuile = ({ href, titre, texte, className = "", children }) => <a className={"tu " + className} href={href}><div className="tu-v">{children}</div><div className="tu-t"><h3>{titre}</h3><p>{texte}</p></div></a>;
export const Questions = ({ liste }) => <div className="qu">{liste.map(([q, r]) => <details key={q} name="questions"><summary>{q}<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m3.500 6 4.500 4.500L12.500 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg></summary><p>{r}</p></details>)}</div>;
