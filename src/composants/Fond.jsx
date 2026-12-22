/* Rosaces et micro-texte autour du globe */
import { useEffect, useRef, useState } from "react";
import { doux } from "../lib/donnees.js";
import { Fleche } from "./base.jsx";
import { mobile, rosace } from "../globes/commun.js";
const ANNEAUX = [[14, 4, 24, ""], [24, 5, 30, " fine"], [36, 3.5, 36, ""], [50, 6, 18, " fine"], [66, 4, 42, " fine"]];
const MICRO = "L’ATLAS · RENSEIGNEMENT EN SOURCES OUVERTES · UN COMTRADE · ÉNERGIE · MATÉRIAUX CRITIQUES · ";
export function Fond({ micro, centre = (w, h) => [w / 2, h / 2, Math.min(h * .37, w * .3)] }) {
  const e = useRef(null), [t, poser] = useState(null);
  useEffect(() => { if (mobile) return; const m = () => poser([e.current.clientWidth, e.current.clientHeight]); m(); addEventListener("resize", m); return () => removeEventListener("resize", m); }, []);
  if (mobile) return null;
  const [w, h] = t || [0, 0], [x, y, r] = centre(w, h), mr = r + 82;
  return <svg className="underprint" ref={e} viewBox={t ? `0 0 ${w} ${h}` : undefined} aria-hidden="true">{t && w > 0 && <>
    {ANNEAUX.map(([d, a, n, c]) => <path key={d} className={"ring" + c} d={rosace(x, y, r + d, a, n)} />)}
    {micro && <><defs><path id="microPath" d={`M${x - mr},${y} a${mr},${mr} 0 1,1 ${2 * mr},0 a${mr},${mr} 0 1,1 ${-2 * mr},0`} /></defs><text className="micro"><textPath href="#microPath">{MICRO.repeat(Math.ceil(2 * Math.PI * mr / 560))}</textPath></text></>}
  </>}</svg>;
}
export const Attente = ({ etat }) => <div className={"loader" + (etat === "pret" ? " done" : "")} role="status">{etat !== "echec" && etat !== "carte" && <svg className="loader-mark" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" /><circle cx="24" cy="24" r="14" /></svg>}
  <span>{etat === "echec" ? "Le globe ne peut pas s’afficher sur cet appareil. Les chiffres et les fiches restent consultables." : etat === "carte" ? "Fond de carte indisponible : une connexion Internet est nécessaire." : etat === "pret" ? "" : "Chargement du globe…"}</span></div>;

/* Indique que la page continue sous le globe */
export function PlusBas({ children }) {
  const e = useRef(null), [parti, poser] = useState(false);
  useEffect(() => { const d = () => poser(scrollY > 60); d(); addEventListener("scroll", d, { passive: true }); return () => removeEventListener("scroll", d); }, []);
  return <button type="button" ref={e} className={"plus-bas" + (parti ? " parti" : "")} onClick={() => scrollTo({ top: e.current.closest("section").getBoundingClientRect().bottom + scrollY - document.querySelector(".haut").offsetHeight, behavior: doux })}>{children} <Fleche d="bas" /></button>;
}
