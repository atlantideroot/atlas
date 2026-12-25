/* Fond de l'accueil : la planète en 3D (src/planete/scene.js, three.js), chargée après le texte. Sans WebGL, le ciel en CSS reste seul.
   Passé le haut de page, elle s'efface de moitié : le texte posé devant reste lisible sans fond ni ombre.
   La planète suit des repères posés dans la page : data-p, de 0 (promesse) à 1 (fin). */
import { useEffect, useRef } from "react";
import { suivreTheme, sombre } from "../../lib/theme.js";
import { calme } from "../../lib/donnees.js";
/* global __PLANETE__ */
const CHEMIN = "assets/app/planete.js";
const borner = x => Math.max(0, Math.min(1, x));
function progression() {
  const H = innerHeight, l = [...document.querySelectorAll("[data-p]")].map(e => { const r = e.getBoundingClientRect(); return [+e.dataset.p, r.top + r.height / 2 - H / 2]; });
  if (l.length < 2) return 0;
  if (scrollY <= 0) return l[0][0];
  l[0][1] = -scrollY;
  for (let i = 1; i < l.length; i++) if (l[i][1] > 0) { const [a, x] = l[i - 1], [b, y] = l[i]; return a + (b - a) * borner(-x / (y - x || 1)); }
  return l[l.length - 1][0];
}
/* appareil trop lent : plus de flou derrière les blocs, à opacité égale (il coûte cher au-dessus d'une image animée) */
function mesurer() {
  let n = 0, t0 = 0, id; const f = t => { if (document.hidden) { n = 0; t0 = 0; } if (!t0) t0 = t; n++; if (t - t0 > 1500) { if (1000 * n / (t - t0) < 40) document.documentElement.dataset.leger = ""; return; } id = requestAnimationFrame(f); };
  id = requestAnimationFrame(f); return () => cancelAnimationFrame(id);
}
export function Planete() {
  const e = useRef(null);
  useEffect(() => {
    let vif = true, scene, stop = () => {}, mesure = () => {};
    import(new URL(`${CHEMIN}?v=${__PLANETE__}`, document.baseURI).href).then(m => {
      if (!vif) return;
      scene = m.monter(e.current, { sombre: sombre(), base: new URL("assets/planete/", document.baseURI).href, progression: () => { const p = progression(); if (e.current) e.current.style.opacity = 1 - .5 * borner(p / .3); return p; }, pret: () => { if (vif && !calme) mesure = mesurer(); } });
      stop = suivreTheme(() => scene.theme(sombre()));
    }).catch(() => { if (e.current) e.current.dataset.etat = "absent"; });
    return () => { vif = false; stop(); mesure(); scene?.fin(); delete document.documentElement.dataset.leger; };
  }, []);
  return <canvas ref={e} className="planete" aria-hidden="true" />;
}
