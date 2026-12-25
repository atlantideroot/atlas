/* Titres : les mots se lèvent un à un. D'après « Vertical Cut Reveal » (Daniel Petho, fancy components, MIT), en CSS au lieu de Motion. */
import { useVu } from "./defile.js";

export function Leve({ children, as: B = "h2", className = "", id }) {
  const [e, vu] = useVu("0px 0px -6% 0px");
  return <B ref={e} id={id} className={"leve " + className + (vu ? " vu" : "")} aria-label={children}>{String(children).split(" ").map((m, i, l) => <span key={i} aria-hidden="true"><span className="lv"><span style={{ "--i": i }}>{m}</span></span>{i < l.length - 1 ? " " : ""}</span>)}</B>;
}
