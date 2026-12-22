/* Charge un script classique une seule fois, dans l'ordre demandé. Les données (assets/data/*.js) sont des
   constantes globales : les robots peuvent les remplacer sans refabriquer le site. */
import { useEffect, useState } from "react";
import { CDN } from "../pages.mjs";

const vus = new Map();
function script(src, integrity) {
  if (!vus.has(src)) vus.set(src, new Promise((ok, non) => {
    const s = document.createElement("script"); s.async = false; s.src = src;
    if (integrity) { s.integrity = integrity; s.crossOrigin = "anonymous"; }
    s.onload = ok; s.onerror = () => { vus.delete(src); non(Error("Chargement impossible : " + src)); };
    document.head.append(s);
  }));
  return vus.get(src);
}
/* une donnée absente n'empêche pas la page de s'afficher */
export const chargerDonnees = noms => Promise.all(noms.map(n => script(`assets/data/${n}.js`.replace("data/../", "")).catch(e => console.warn(e.message))));
export function chargerCdn(nom) {
  const c = CDN[nom];
  if (c.css && !document.querySelector(`link[href="${c.css}"]`)) {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = c.css; l.integrity = c.cssIntegrity; l.crossOrigin = "anonymous"; document.head.append(l);
  }
  return script(c.src, c.integrity);
}
export function useDonnees(noms) {
  const [pret, poser] = useState(false);
  useEffect(() => { let la = true; chargerDonnees(noms).then(() => la && poser(true)); return () => { la = false; }; }, []);
  return pret;
}
