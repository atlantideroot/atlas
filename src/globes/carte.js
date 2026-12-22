/* Dessin commun aux deux globes : clair, moderne, sans aucun nom. Mer bleu glacé, trame de points, méridiens fins,
   côtes entourées d'un halo lumineux. Dessiné une seule fois dans une image, plaquée ensuite sur la sphère. */
export const TERRE = "#f8f6fc", TRAIT = "rgba(62,50,128,.55)";

/* La mer. cotes : Path2D de toutes les terres, sud : celui de l'Antarctique ; trame : à éviter pour une vue rapprochée, où les points deviennent de gros carrés */
export function mer(TW, cotes, sud, trame = true) {
  const c = document.createElement("canvas"), TH = TW / 2, k = TW / 360; c.width = TW; c.height = TH;
  const g = c.getContext("2d", { willReadFrequently: true });   // dessin par le processeur : la carte graphique n'a qu'une image finie à recevoir
  g.fillStyle = "#d9e8f4"; g.fillRect(0, 0, TW, TH);
  /* trame de points, à pas régulier sur la sphère */
  g.fillStyle = "rgba(76,92,190,.3)";
  if (trame) for (let lat = -84; lat <= 84; lat += 2) { const pas = 2 / Math.cos(lat * Math.PI / 180), l = pas * .11; for (let lng = lat % 4 ? pas / 2 : 0; lng < 360; lng += pas) g.fillRect((lng - l) * k, (90 - lat - .22) * k, 2 * l * k, .44 * k); }
  /* méridiens et parallèles */
  g.strokeStyle = "rgba(91,75,176,.26)"; g.lineWidth = TW / 4096; g.beginPath();
  for (let l = 0; l <= 360; l += 15) { g.moveTo(l * k, 10 * k); g.lineTo(l * k, 170 * k); } for (let l = 15; l < 180; l += 15) { g.moveTo(0, l * k); g.lineTo(TW, l * k); } g.stroke();
  /* halo des côtes */
  g.lineJoin = "round";
  for (const [w, s] of [[4.2, "rgba(255,255,255,.22)"], [2.8, "rgba(255,255,255,.35)"], [1.5, "rgba(255,255,255,.6)"], [.6, "rgba(98,196,232,.75)"]]) { g.strokeStyle = s; g.lineWidth = w * k; g.stroke(cotes); g.stroke(sud); }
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
