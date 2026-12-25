/* Dessin commun aux deux globes : clair, moderne, sans aucun nom. La mer est une couleur unie. */
export const TERRE = "#f5f9fd", TRAIT = "rgba(20,72,112,.55)";

/* La mer, d'une seule couleur, et l'Antarctique (sud : son contour) */
export function mer(TW, sud) {
  const c = document.createElement("canvas"), TH = TW / 2, k = TW / 360; c.width = TW; c.height = TH;
  const g = c.getContext("2d", { willReadFrequently: true });   // dessin par le processeur : la carte graphique n'a qu'une image finie à recevoir
  g.fillStyle = "#d9e8f4"; g.fillRect(0, 0, TW, TH); g.lineJoin = "round";
  g.fillStyle = TERRE; g.fill(sud, "evenodd"); g.fillRect(0, 174 * k, TW, 6 * k); g.strokeStyle = TRAIT; g.lineWidth = TW / 3200; g.stroke(sud);
  return c;
}
/* contour d'un pays dans la carte plate */
export function contour(geom, TW, p = new Path2D()) {
  const TH = TW / 2;
  for (const poly of geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates) for (const ring of poly) {
    let avant = null;
    ring.forEach(([lng, lat], i) => { const x = (lng + 180) / 360 * TW, y = (90 - lat) / 180 * TH; !i || Math.abs(lng - avant) > 180 ? p.moveTo(x, y) : p.lineTo(x, y); avant = lng; });
    p.closePath();
  }
  return p;
}
/* globe.gl crée la texture à partir d'une image minuscule ; on lui donne ensuite la toile. rendu(texture) : pour la rafraîchir */
export function plaquer(world, toile, aniso, rendu) {
  world.globeImageUrl("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=");
  const attendre = () => {
    const mat = world.globeMaterial(), m = mat.map; if (!m?.image?.width) return requestAnimationFrame(attendre);
    m.dispose(); m.image = toile; m.anisotropy = Math.min(aniso, world.renderer().capabilities.getMaxAnisotropy?.() || 1); m.needsUpdate = mat.needsUpdate = true; rendu?.(m);
  };
  attendre();
}
/* molette : hors de la sphère, elle fait défiler la page ; un défilement commencé ailleurs n'est pas happé par le globe qui passe dessous */
let dernier = 0; addEventListener("wheel", () => { dernier = performance.now(); }, { passive: true });
export function molette(el, rayon) {
  let page = 0;
  addEventListener("scroll", () => { page = performance.now(); }, { passive: true });
  el.addEventListener("wheel", e => {
    const b = el.getBoundingClientRect(), dehors = Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2) > rayon() + 4, t = performance.now();
    if (!e.ctrlKey && (dehors || t - dernier < 350 && t - page < 350)) { e.stopPropagation(); dernier = t; }
  }, { capture: true });
}
/* régulateur : sous 24 images par seconde, la finesse du rendu 3D baisse d'un cran ; si cela ne fait rien gagner, on revient en arrière */
export function fluide(world, actif) {
  let n = 0, t0 = 0, avant = 0, r = world.renderer().getPixelRatio(), essai = null, fini = false; const min = Math.min(r, .75);
  const finesse = x => { r = x; world.renderer().setPixelRatio(r); world.postProcessingComposer?.().setPixelRatio?.(r); };
  const f = t => {
    if (!actif() || document.hidden || t - avant > 700) { n = 0; t0 = t; } else n++;   // page masquée ou chargement : on repart de zéro
    avant = t;
    if (t - t0 > 2000) {
      const v = n / (t - t0) * 1000; n = 0; t0 = t;
      if (essai && v < essai.v * 1.12) { finesse(essai.r); fini = true; }
      else if (v < 24 && r > min) { essai = { v, r }; finesse(Math.max(min, r * .8)); }
      else fini = true;
    }
    if (!fini) requestAnimationFrame(f);
  };
  setTimeout(() => requestAnimationFrame(f), 3000);
}
