/* D'après « Animated Beam » (Magic UI, MIT) : un trait lumineux parcourt chaque liaison. Ici en CSS (stroke-dashoffset), sans Motion.
   gauche et droite : [{ cle, contenu }] ; tout converge vers le centre puis repart. */
import { useLayoutEffect, useRef, useState } from "react";
import { useVisible } from "./defile.js";

export function Faisceaux({ gauche, centre, droite, legendes }) {
  const [boite, vu] = useVisible(), g = useRef([]), d = useRef([]), c = useRef(null), [t, poser] = useState(null);
  useLayoutEffect(() => {
    const mesurer = () => {
      const B = boite.current.getBoundingClientRect(), r = e => { const x = e.getBoundingClientRect(); return { g: x.left - B.left, d: x.right - B.left, h: x.top - B.top, b: x.bottom - B.top, x: x.left - B.left + x.width / 2, y: x.top - B.top + x.height / 2 }; }, C = r(c.current), colonne = C.g < r(g.current[0]).d;
      const lier = (x1, y1, x2, y2) => colonne ? `M${x1},${y1}C${x1},${(y1 + y2) / 2} ${x2},${(y1 + y2) / 2} ${x2},${y2}` : `M${x1},${y1}C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}`;
      const G = g.current.filter(Boolean).map(r), Dr = d.current.filter(Boolean).map(r);
      poser({ l: B.width, h: B.height, G: colonne ? [lier(C.x, G.at(-1).b, C.x, C.h)] : G.map(p => lier(p.d, p.y, C.g, C.y)), D: colonne ? [lier(C.x, C.b, C.x, Dr[0].h)] : Dr.map(p => lier(C.d, C.y, p.g, p.y)) });
    };
    mesurer(); const o = new ResizeObserver(mesurer); o.observe(boite.current); return () => o.disconnect();
  }, []);
  return <div className="fa" ref={boite} data-vu={vu || undefined}>
    {t && <svg width={t.l} height={t.h} viewBox={`0 0 ${t.l} ${t.h}`} fill="none" aria-hidden="true">{[...t.G, ...t.D].map((p, i) => <g key={i}><path d={p} className="fa-r" /><path d={p} className="fa-m" pathLength="100" style={{ "--i": i }} /></g>)}</svg>}
    <div className="fa-c"><p>{legendes[0]}</p><ul>{gauche.map((x, i) => <li key={x.cle} ref={e => { g.current[i] = e; }}>{x.contenu}</li>)}</ul></div>
    <div className="fa-o" ref={c}>{centre}</div>
    <div className="fa-c"><p>{legendes[1]}</p><ul>{droite.map((x, i) => <li key={x.cle} ref={e => { d.current[i] = e; }}>{x.contenu}</li>)}</ul></div>
  </div>;
}
