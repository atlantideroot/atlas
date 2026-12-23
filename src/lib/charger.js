/* Charge un script classique une seule fois, dans l'ordre demandé. Les données (assets/data/*.js) sont des
   constantes globales : les robots peuvent les remplacer sans refabriquer le site. */
import { useEffect, useState } from "react";
import { LIBS } from "../pages.mjs";
import { AVEC_TEXTES, LG } from "./langue.js";

const vus = new Map();
function script(src) {
  if (!vus.has(src)) vus.set(src, new Promise((ok, non) => {
    const s = document.createElement("script"); s.async = false; s.src = src;
    s.onload = ok; s.onerror = () => { vus.delete(src); non(Error("Chargement impossible : " + src)); };
    document.head.append(s);
  }));
  return vus.get(src);
}
/* une donnée absente n'empêche pas la page de s'afficher */
const sans = p => p.catch(e => console.warn(e.message));
export const chargerDonnees = noms => Promise.all(noms.flatMap(n => [sans(script(`assets/data/${n}.js`.replace("data/../", ""))), ...(LG !== "fr" && AVEC_TEXTES.includes(n) ? [sans(script(`assets/i18n/${LG}/${n}.js`))] : [])]));
export function chargerLib(nom) {
  const c = LIBS[nom];
  if (c.css && !document.querySelector(`link[href="${c.css}"]`)) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = c.css; document.head.append(l); }
  return script(c.src);
}
export function useDonnees(noms) {
  const [pret, poser] = useState(false);
  useEffect(() => { let la = true; chargerDonnees(noms).then(() => la && poser(true)); return () => { la = false; }; }, []);
  return pret;
}
