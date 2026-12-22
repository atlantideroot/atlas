/* Rendu à la demande : la sphère n'est redessinée que si la vue change. En mouvement, la résolution baisse si l'appareil peine,
   puis l'image nette revient dès l'arrêt. grossier() : la sphère ne montre que la mer (tout le reste est sur le calque net). */
export function economie(world, ratio, grossier = () => false) {
  const rendu = world.renderer(), chaine = world.postProcessingComposer(), dessiner = chaine.render.bind(chaine);
  let cle = "", sale = true, bouge = 0, r = ratio, avant = 0, lent = 0, frein = 1; const debut = performance.now() + 4000;
  const regler = v => { if (Math.abs(v - r) < .01) return; r = v; rendu.setPixelRatio(v); chaine.setPixelRatio(v); sale = true; };
  chaine.render = (...a) => {
    const t = performance.now(), c = world.camera(), k = [c.position.x, c.position.y, c.position.z].map(v => v.toFixed(2)).join() + "|" + world.globeMaterial().map?.version + "|" + world.width() + "x" + world.height(), change = k !== cle;
    if (change) {
      /* plus de 45 ms par image, dix images de suite : un cran de moins */
      const d = t - avant; if (t > debut && t - bouge < 400 && d < 1500) { lent = d > 45 ? lent + 1 : Math.max(0, lent - 1); if (lent > 9 && frein > .55) { frein = Math.max(.55, frein - .15); lent = 0; } }
      cle = k; bouge = t; sale = true;
    }
    avant = t;
    regler(t - bouge < 250 ? ratio * (grossier() ? Math.min(frein, .5) : frein) : ratio);
    if (sale) { sale = false; dessiner(...a); }
  };
  return { salir: () => { sale = true; } };
}
