/* Grands mouvements de page.
   Agrandir  : photo qui s'agrandit jusqu'à remplir l'écran, écrit ici d'après l'effet « Scroll trigger animations » (YoucefBnm, 21st.dev).
   Bascule   : écran incliné qui se redresse, écrit ici d'après « Container Scroll Animation » (Aceternity UI, Manu Arora).
   Pile      : d'après « Stacking Cards » (Khoa Phan pour fancy components, MIT), en CSS au lieu de Motion.
   Suivi     : écran fixe dont le contenu suit le texte, écrit ici d'après « Sticky Scroll Reveal » (Aceternity UI, Manu Arora). */
import { useEffect, useRef, useState } from "react";
import { useDefile, useLarge } from "./defile.js";
import { Photo } from "./Photo.jsx";

/* gauche et droite : les deux moitiés du titre, qui s'écartent ; children : le panneau posé sur la photo */
export function Agrandir({ cle, alt, gauche, droite, children }) {
  const e = useDefile("contenu");
  return <section className="ag" ref={e}><div className="ag-s">
    <div className="ag-c"><Photo cle={cle} alt={alt} className="ag-i" credit={false} sizes="(max-width: 700px) 170vw, 100vw" /></div>
    <h2 className="ag-t"><span>{gauche}</span> <span>{droite}</span></h2>
    <div className="ag-p">{children}</div>
  </div></section>;
}
export function Bascule({ children, legende }) {
  const e = useDefile("entree");
  return <figure className="bs" ref={e}><div className="bs-e">{children}</div><figcaption>{legende}</figcaption></figure>;
}
export const Pile = ({ children }) => <ol className="pi">{children}</ol>;
export function Carte({ i, n, teinte, children }) {
  return <li className="pi-l" style={{ "--i": i, "--n": n }}><article className={"pi-c " + teinte}>{children}</article></li>;
}
/* items : [{ cle, titre, texte, lien, visuel }]. Écran large : un seul cadre fixe à droite ; sinon chaque visuel suit son texte. */
export function Suivi({ items }) {
  const large = useLarge(), [actif, poser] = useState(0), l = useRef([]);
  useEffect(() => {
    if (!large) return;
    const o = new IntersectionObserver(x => x.forEach(y => y.isIntersecting && poser(+y.target.dataset.i)), { rootMargin: "-50% 0px -50% 0px" });
    l.current.forEach(e => e && o.observe(e)); return () => o.disconnect();
  }, [large]);
  return <div className="sv" data-large={large || undefined}>
    <ol className="sv-l" style={{ "--a": actif, "--n": items.length }}>{items.map((x, i) => <li key={x.cle} ref={e => { l.current[i] = e; }} data-i={i} data-actif={!large || i === actif || undefined}>
      <h3>{x.titre}</h3><p>{x.texte}</p>{x.lien}{!large && <div className="sv-v">{x.visuel}</div>}</li>)}</ol>
    {large && <div className="sv-c"><div className="sv-f">{items.map((x, i) => <div key={x.cle} className="sv-v" data-actif={i === actif || undefined} data-avant={i < actif || undefined} inert={i !== actif}>{x.visuel}</div>)}</div></div>}
  </div>;
}
