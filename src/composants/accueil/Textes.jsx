/* Titres et textes animés.
   Leve      : d'après « Vertical Cut Reveal » (Daniel Petho, fancy components, MIT), en CSS au lieu de Motion.
   TexteLu   : d'après « Text Reveal » (Magic UI, MIT), les mots s'encrent au fil du défilement. */
import { useDefile, useVu } from "./defile.js";

export function Leve({ children, as: B = "h2", className = "", id }) {
  const [e, vu] = useVu("0px 0px -6% 0px");
  return <B ref={e} id={id} className={"leve " + className + (vu ? " vu" : "")} aria-label={children}>{String(children).split(" ").map((m, i, l) => <span key={i} aria-hidden="true"><span className="lv"><span style={{ "--i": i }}>{m}</span></span>{i < l.length - 1 ? " " : ""}</span>)}</B>;
}
export function TexteLu({ children }) {
  const e = useDefile("contenu"), mots = String(children).split(" "), n = mots.length;
  const mot = (m, i) => <span key={i} aria-hidden="true" className="lu-m" style={{ "--i": i }}>{m} </span>;
  /* les trois derniers mots restent ensemble : jamais un mot seul sur la dernière ligne */
  return <section className="lu" ref={e} style={{ "--n": n }}><p className="lu-t"><span className="sr">{children}</span>{mots.slice(0, -3).map(mot)}<span className="lu-f">{mots.slice(-3).map((m, i) => mot(m, n - 3 + i))}</span></p></section>;
}
