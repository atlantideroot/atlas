/* Bascule : écran incliné qui se redresse au défilement, écrit ici d'après « Container Scroll Animation » (Aceternity UI, Manu Arora). */
import { useDefile } from "./defile.js";
export function Bascule({ children, legende }) {
  const e = useDefile("entree");
  return <figure className="bs" ref={e}><div className="bs-e">{children}</div><figcaption>{legende}</figcaption></figure>;
}
