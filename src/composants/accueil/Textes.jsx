/* Titres : les mots se lèvent un à un. D'après « Vertical Cut Reveal » (Daniel Petho, fancy components, MIT), en CSS au lieu de Motion.
   fort : le dernier mot prend la couleur d'accent. */
import { useVu } from "./defile.js";

export function Leve({ children, as: B = "h2", className = "", id, fort }) {
  const [e, vu] = useVu("0px 0px -6% 0px");
  return <B ref={e} id={id} className={"leve " + className + (vu ? " vu" : "")} aria-label={children}>{String(children).split(" ").map((m, i, l) => { const der = i === l.length - 1; return <span key={i} aria-hidden="true"><span className="lv"><span className={fort && der ? "fort" : undefined} style={{ "--i": i }}>{m}</span></span>{der ? "" : " "}</span>; })}</B>;
}
