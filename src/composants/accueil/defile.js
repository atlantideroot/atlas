/* Mouvement lié au défilement. Le navigateur s'en charge seul quand il connaît « animation-timeline » (voir .defile dans accueil.css) ;
   sinon --p, de 0 à 1, avance la même animation, mise en pause. Sans script ni mouvement, tout reste affiché dans son état final. */
import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { calme } from "../../lib/donnees.js";

const natif = CSS.supports("(animation-timeline: view()) and (animation-range: contain 0% contain 100%)");
const suivis = new Set(); let prevu = 0;
const passer = () => { prevu = 0; const H = innerHeight; suivis.forEach(f => f(H)); };
const demander = () => { prevu ||= requestAnimationFrame(passer); };
const borner = x => Math.max(0, Math.min(1, x));
/* etendue : "contenu" (bloc plus haut que l'écran, du haut calé au bas calé), "entree" (du bord bas de l'écran au milieu) ou "traversee" (toute la visibilité) */
export function useDefile(etendue = "traversee") {
  const e = useRef(null);
  useEffect(() => {
    if (natif || calme || !e.current) return;
    const f = H => { const r = e.current?.getBoundingClientRect(); if (!r) return;
      const p = etendue === "contenu" ? -r.top / Math.max(1, r.height - H) : etendue === "entree" ? (H - r.top) / (H * .85) : (H - r.top) / (H + r.height);
      e.current.style.setProperty("--p", borner(p).toFixed(4)); };
    if (!suivis.size) { addEventListener("scroll", demander, { passive: true }); addEventListener("resize", demander); }
    suivis.add(f); f(innerHeight);
    return () => { suivis.delete(f); if (!suivis.size) { removeEventListener("scroll", demander); removeEventListener("resize", demander); } };
  }, []);
  return e;
}
/* vrai dès que l'élément est entré dans l'écran ; faux tant qu'il ne l'est pas */
export function useVu(marge = "0px 0px -12% 0px") {
  const e = useRef(null), [vu, poser] = useState(false);
  useEffect(() => { const o = new IntersectionObserver(([x]) => { if (x.isIntersecting) { poser(true); o.disconnect(); } }, { rootMargin: marge }); o.observe(e.current); return () => o.disconnect(); }, []);
  return [e, vu];
}
/* présent à l'écran ou non : suspend les animations continues hors de vue */
export function useVisible() {
  const e = useRef(null), [on, poser] = useState(false);
  useEffect(() => { const o = new IntersectionObserver(([x]) => poser(x.isIntersecting)); o.observe(e.current); return () => o.disconnect(); }, []);
  return [e, on];
}
export function useLarge(q = "(min-width: 1000px)") {
  const [on, poser] = useState(() => matchMedia(q).matches);
  useEffect(() => { const m = matchMedia(q), f = () => poser(m.matches); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  return on;
}
/* Fait apparaître une fois chaque élément marqué data-r (retard dans --rd). dep : relit la page quand son contenu change. */
export function useReveler(dep) {
  const e = useRef(null);
  useEffect(() => {
    const o = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { x.target.dataset.vu = ""; o.unobserve(x.target); } }), { threshold: .06, rootMargin: "0px 0px -8% 0px" });
    e.current.querySelectorAll("[data-r]:not([data-vu])").forEach(x => o.observe(x)); return () => o.disconnect();
  }, [dep]);
  return e;
}
/* Défilement amorti (Lenis, MIT) ; jamais si le visiteur a réduit les animations */
export function useAmorti() {
  useEffect(() => { if (calme) return; const l = new Lenis({ duration: 1.15, smoothWheel: true, touchMultiplier: 1.5, autoRaf: true, allowNestedScroll: true, anchors: true }); return () => l.destroy(); }, []);
}
