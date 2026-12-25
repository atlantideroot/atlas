/* Frontières tracées en 3D, au pixel près : leur netteté ne dépend ni du zoom ni de l'image plaquée sur la sphère.
   Tout est envoyé une fois à la carte graphique ; tourner le globe ne demande ensuite aucun calcul au processeur. */
const RAD = Math.PI / 180;
/* retire les sommets qui s'écartent de moins de 0,08° (moins d'un demi-pixel de loin) */
function alleger(l, tol = .08) {
  if (l.length < 3) return l;
  const garde = new Uint8Array(l.length), pile = [[0, l.length - 1]]; garde[0] = garde[l.length - 1] = 1;
  while (pile.length) {
    const [a, b] = pile.pop(), [ax, ay] = l[a], k = Math.cos(ay * RAD), dx = (l[b][0] - ax) * k, dy = l[b][1] - ay, n = dx * dx + dy * dy; let m = tol, im = 0;
    for (let i = a + 1; i < b; i++) { const x = (l[i][0] - ax) * k, y = l[i][1] - ay, t = n ? Math.max(0, Math.min(1, (x * dx + y * dy) / n)) : 0, d = Math.hypot(x - t * dx, y - t * dy); if (d > m) { m = d; im = i; } }
    if (im) { garde[im] = 1; pile.push([a, im], [im, b]); }
  }
  return l.filter((_, i) => garde[i]);
}
/* globe.gl crée la sphère et son halo un peu après l'appel : une carte déjà en mémoire peut arriver avant eux */
function pieces(world) {
  let sphere, halo, groupe; const mat = world.globeMaterial();
  world.scene().traverse(o => { if (o.material === mat) sphere = o; if (o.material?.type === "ShaderMaterial") halo ||= o.material; if (typeof o.globeMaterial === "function") groupe = o; });
  return { sphere, halo, groupe };
}
export const quandPret = (world, f) => { const p = pieces(world); if (p.sphere && p.halo) f(); else requestAnimationFrame(() => quandPret(world, f)); };
export function frontieres(world, topo) {
  const { sphere, halo, groupe } = pieces(world), R = world.getGlobeRadius();
  // globe.gl n'expose pas three.js : ses classes sont reprises sur les objets déjà dans la scène
  const Maille = sphere.constructor, Geometrie = Object.getPrototypeOf(sphere.geometry.constructor), Attribut = Object.getPrototypeOf(sphere.geometry.attributes.position.constructor), Matiere = halo.constructor;
  const lignes = topo.arcs.map((_, i) => alleger(window.topojson.feature(topo, { type: "LineString", arcs: [i] }).geometry.coordinates));
  function maille(arcs, largeur, couleur, opacite, rang) {
    let n = 0; for (const i of arcs) n += lignes[i].length - 1;
    const pos = new Float32Array(12 * n), autre = new Float32Array(12 * n), coin = new Float32Array(8 * n), index = new Uint32Array(6 * n); let s = 0;
    const xyz = ([lng, lat]) => { const a = lat * RAD, b = lng * RAD; return [R * Math.cos(a) * Math.sin(b), R * Math.sin(a), R * Math.cos(a) * Math.cos(b)]; };
    for (const i of arcs) {
      const l = lignes[i], v = l.map(xyz);
      for (let k = 1; k < l.length; k++) {
        if (Math.abs(l[k][0]) > 179.99 && Math.abs(l[k - 1][0]) > 179.99) continue;   // joint du 180e méridien : pas une frontière
        for (let c = 0; c < 4; c++) { const fin = c > 1; pos.set(v[fin ? k : k - 1], 3 * (4 * s + c)); autre.set(v[fin ? k - 1 : k], 3 * (4 * s + c)); coin.set([c % 2 ? 1 : -1, fin ? -1 : 1], 2 * (4 * s + c)); }
        index.set([0, 1, 2, 2, 1, 3].map(x => x + 4 * s), 6 * s); s++;
      }
    }
    const g = new Geometrie(); g.setAttribute("position", new Attribut(pos, 3)); g.setAttribute("autre", new Attribut(autre, 3)); g.setAttribute("coin", new Attribut(coin, 2)); g.setIndex(new Attribut(index, 1)); g.setDrawRange(0, 6 * s);
    const u = { ecran: { value: [1, 1] }, demi: { value: 1 }, teinte: { value: couleur.map(x => x / 255) }, opacite: { value: opacite }, pvm: { value: new sphere.matrixWorld.constructor() }, oeil: { value: [0, 0, 0] }, plein: { value: 1 } };
    const m = new Maille(g, new Matiere({
      uniforms: u, transparent: true, depthTest: false, depthWrite: false, side: 2,
      vertexShader: `attribute vec3 autre; attribute vec2 coin; uniform mat4 pvm; uniform vec3 oeil; uniform vec2 ecran; uniform float demi; varying float ecart; varying float face;
        void main() {
          face = dot(position, oeil) - 1.;   // 0 à l'horizon
          if (face < 0.) { gl_Position = vec4(2., 2., 2., 1.); return; }
          vec4 a = pvm * vec4(position, 1.), b = pvm * vec4(autre, 1.);
          vec2 d = (b.xy / b.w - a.xy / a.w) * ecran * coin.y; float l = length(d); d = l > 1e-5 ? d / l : vec2(1., 0.);
          float bord = demi + .5; ecart = coin.x * bord;
          vec2 p = vec2(-d.y, d.x) * ecart - d * coin.y * demi * .6;
          gl_Position = vec4(a.xy + p * 2. / ecran * a.w, a.zw);
        }`,
      fragmentShader: `uniform float demi; uniform vec3 teinte; uniform float opacite; uniform float plein; varying float ecart; varying float face;
        void main() { gl_FragColor = vec4(teinte, opacite * clamp(demi + .5 - abs(ecart), 0., 1.) * smoothstep(0., .3 * plein, face)); }`
    }));
    m.frustumCulled = false; m.renderOrder = rang; m.raycast = () => {};
    m.onBeforeRender = (r, _, cam) => {
      u.pvm.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).multiply(m.matrixWorld);
      const p = cam.position, q = 1 / (R * R); u.oeil.value = [p.x * q, p.y * q, p.z * q]; u.plein.value = Math.max(.05, p.length() / R - 1);
 const c = r.getRenderTarget?.() || r.domElement; u.ecran.value = [c.width, c.height]; u.demi.value = largeur * r.getPixelRatio() / 2; m.material.uniformsNeedUpdate = true; };
    groupe.add(m); return m;
  }
  const objets = topo.objects.countries.geometries, arcsDe = l => [...new Set(l.flatMap(o => o.arcs.flat(9)).map(i => i < 0 ? ~i : i))];
  let choix = null, ancien, voir = true;
  // un paquet de lignes par région du globe : ceux de la face cachée ne sont pas envoyés
  const cases = new Map(), ilot = i => { const l = lignes[i], x = l.map(c => c[0]), y = l.map(c => c[1]), a = l[0], b = l[l.length - 1]; return a[0] === b[0] && a[1] === b[1] && Math.max(...x) - Math.min(...x) < .8 && Math.max(...y) - Math.min(...y) < .8; };
  for (const i of arcsDe(objets)) {
    if (ilot(i)) continue;   // îlots : un trait plus gros que l'île ferait une tache, leur couleur suffit
     const [lng, lat] = lignes[i][lignes[i].length >> 1], c = Math.min(2, Math.floor((lat + 90) / 60)) + "|" + Math.min(7, Math.floor((lng + 180) / 45)); cases.has(c) ? cases.get(c).push(i) : cases.set(c, [i]); }
  const paquets = [...cases.values()].map(l => {
    const m = maille(l, 1.15, [18, 60, 140], .9, -2), a = m.geometry.attributes.position.array, c = [0, 0, 0]; for (let k = 0; k < a.length; k++) c[k % 3] += a[k];
    const n = Math.hypot(...c) || 1, u = c.map(x => x / n); let bas = 1; for (let k = 0; k < a.length; k += 3) if (a[k] || a[k + 1] || a[k + 2]) bas = Math.min(bas, (a[k] * u[0] + a[k + 1] * u[1] + a[k + 2] * u[2]) / R);
    return { m, u, r: Math.acos(Math.max(-1, bas)) };
  });
  const cam = world.camera(), trier = () => { const p = cam.position, D = p.length(), h = Math.acos(Math.min(1, R / D)); for (const { m, u, r } of paquets) m.visible = voir && Math.acos(Math.max(-1, Math.min(1, (u[0] * p.x + u[1] * p.y + u[2] * p.z) / D))) < h + r; };
  sphere.onBeforeRender = trier; trier();
  return {
    montrer: v => { voir = v; trier(); },
    /* contour appuyé d'un pays (identifiant du fichier de contours) */
    choisir(id) {
      if (id === ancien) return; ancien = id;
      if (choix) { groupe.remove(choix); choix.geometry.dispose(); choix.material.dispose(); choix = null; }
      const o = id && objets.filter(o => o.id === id); if (o?.length) choix = maille(arcsDe(o), 2.6, [6, 27, 70], 1, -1);
    }
  };
}
