/* Planète de la page d'accueil, en fond de page (module à part : assets/app/planete.js).
   monter(canvas, { sombre, base, progression, pret }) -> { theme(sombre), fin() }
   Fichiers lus sous `base` (assets/planete/) : terre.bin (géométrie : [nb sommets u32][nb indices u32][positions f32]
   [normales f32][uv f32][indices u16]) et les textures .webp.
   Si WebGL manque ou qu'un fichier ne se charge pas : canvas.dataset.etat = "absent" et la toile reste transparente. */
import * as THREE from "three";
import * as S from "./shaders.js";

const C = {
  rimPower: 2.4, nightLights: 10, terrainDepth: 0.33, terrainShade: 1.3, oceanGlint: 0.45, oceanDeep: 0.12,
  oceanFlow: 3, oceanFlowSpeed: 0.8, oceanFlowScale: 2.1, glowIntensity: 3.35, planetRadius: 1.95, spin: 0.03,
  initRotation: 2.07, tilt: 0.37, flameAmt: 0.15, atmoCount: 320, atmoSize: 22, atmoSpeed: 0.8,
  starCount: 1400, starSize: 1.6, starFlicker: 1, markerCount: 60, markerSize: 16, markerSpeed: 0.5,
};
/* couleurs : bleu ciel #b1dcfb et orange #fa832e du site, fond sombre #1e242a */
const NUIT = { bord: "#b1dcfb", halo: "#4a9fe0", flamme: "#3f93e0", flamme2: "#b1dcfb", repere: "#fa832e" };
const JOUR = { halo: "#8cc8f4", repere: "#fa832e", haut: "#f7fafd", bas: "#b1dcfb" };
const NUAGES = [   // rayon, opacité, rotation propre, angle de départ, décalage du bruit
  { h: 1.005, o: 0.6, s: 0.06, ry: 0.0, phase: 0 },
  { h: 1.03, o: 0.5, s: 0.14, ry: 2.2, phase: 13 },
  { h: 1.075, o: 0.5, s: 0.1, ry: 4.3, phase: 27 },
];
const ARRETS_X = [{ p: 0, v: 0 }, { p: 0.32, v: -3.1 }, { p: 0.64, v: 3.2 }, { p: 1, v: 0 }];
const ARRETS_Y = [{ p: 0, v: -4.5 }, { p: 0.32, v: 0.55 }, { p: 0.64, v: 0.45 }, { p: 1, v: 0.15 }];
const ARRETS_S = [{ p: 0, v: 2.15 }, { p: 0.32, v: 1.0 }, { p: 0.64, v: 0.92 }, { p: 1, v: 1.12 }];
const DUREE_ENTREE = 1.9, DEPART_ENTREE = -6.5;

const borne = (v, a, b) => Math.min(b, Math.max(a, v));
const vec = hex => new THREE.Vector3(...[1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255));
function echantillon(arrets, p) {
  if (p <= arrets[0].p) return arrets[0].v;
  for (let i = 1; i < arrets.length; i++) if (p <= arrets[i].p) {
    const a = arrets[i - 1], b = arrets[i], t = (p - a.p) / (b.p - a.p);
    return a.v + (b.v - a.v) * t * t * (3 - 2 * t);
  }
  return arrets[arrets.length - 1].v;
}

/* contexte à rendre : différé d'un tour, pour qu'un remontage immédiat sur la même toile le reprenne */
const aPerdre = new WeakMap();

/* processeur graphique émulé par le processeur : on part plus bas et sans lissage */
function logiciel() {
  const gl = document.createElement("canvas").getContext("webgl");
  if (!gl) return false;
  const e = gl.getExtension("WEBGL_debug_renderer_info");
  const nom = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return /swiftshader|llvmpipe|software|basic render/i.test(nom);
}

export function monter(canvas, { sombre = false, base = "assets/planete/", progression, pret, palier } = {}) {
  let renderer, mort = false, image = 0, charge = false;
  let nuit = !!sombre;
  const jetables = new Set(), ecoutes = [];
  const garde = x => (jetables.add(x), x);
  const ecouter = (cible, nom, f, o) => { cible.addEventListener(nom, f, o); ecoutes.push(() => cible.removeEventListener(nom, f, o)); };
  let appliquerTheme = () => {}, observateur;

  function fin() {
    if (mort) return;
    mort = true;
    cancelAnimationFrame(image);
    observateur?.disconnect();
    ecoutes.splice(0).forEach(f => f());
    jetables.forEach(x => x.dispose()); jetables.clear();
    if (renderer) {
      const r = renderer; r.dispose(); r.clear();
      aPerdre.set(canvas, setTimeout(() => r.forceContextLoss()));
    }
    delete canvas.dataset.etat; delete canvas.dataset.palier;
  }
  const absent = e => {
    console.warn("Planète indisponible :", e?.message || e);
    fin(); canvas.dataset.etat = "absent";
  };
  const poignee = { theme(s) { nuit = !!s; appliquerTheme(); }, fin };

  try {
    clearTimeout(aPerdre.get(canvas));
    const lent = logiciel();
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !lent && devicePixelRatio < 2, alpha: true, powerPreference: "high-performance" });
    demarrer(lent).catch(e => { if (!mort) absent(e); });
  } catch (e) { absent(e); }
  return poignee;

  async function demarrer(lent) {
    const tactile = matchMedia("(pointer: coarse)").matches;
    const petit = lent || (tactile && Math.min(screen.width, screen.height) < 900) || innerWidth < 800 || renderer.capabilities.maxTextureSize < 4096;
    const reduit = matchMedia("(prefers-reduced-motion: reduce)");

    /* ---------- chargement ---------- */
    const chargeur = new THREE.TextureLoader();
    const texture = async (nom, { srgb = false, flip = false } = {}) => {
      let t;
      try { t = await chargeur.loadAsync(base + nom); } catch { throw new Error("fichier illisible : " + base + nom); }
      if (mort) { t.dispose(); return t; }
      t.flipY = flip; if (srgb) t.encoding = THREE.sRGBEncoding;
      return garde(t);
    };
    const [bin, couleur, nocturne, rugosite, nuage] = await Promise.all([
      fetch(base + "terre.bin").then(r => { if (!r.ok) throw new Error("terre.bin : " + r.status); return r.arrayBuffer(); }),
      texture(`couleur-${petit ? 2048 : 4096}.webp`, { srgb: true }),
      texture("nuit-2048.webp", { srgb: true }),
      texture("rugosite-1024.webp"),
      texture("nuages-1024.webp", { flip: true }),
    ]);
    if (mort) return;
    nuage.wrapS = nuage.wrapT = THREE.RepeatWrapping; nuage.repeat.set(5, 5); nuage.updateMatrix();

    /* ---------- scène ---------- */
    renderer.outputEncoding = THREE.LinearEncoding;   // la maquette affiche les valeurs linéaires telles quelles
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
    camera.position.set(0, 0, 8);
    const soleil = new THREE.DirectionalLight(0xffffff, 0.8); soleil.position.set(0, 10, 2);
    scene.add(new THREE.AmbientLight(0xffffff, 1.8), soleil);

    const jour = { value: 0 }, res = { value: new THREE.Vector2(1, 1) };
    const tPlanete = { value: 0 }, tNuages = { value: 0 }, tEtoiles = { value: 0 }, tReperes = { value: 0 };
    const tPoussiere = { value: 0 }, tFlammes = { value: 0 };
    const matieres = [];
    const matiere = o => { const m = garde(new THREE.ShaderMaterial(o)); matieres.push(m); return m; };
    const points = (attributs, m) => {
      const g = garde(new THREE.BufferGeometry());
      for (const [n, a, t] of attributs) g.setAttribute(n, new THREE.BufferAttribute(a, t));
      const p = new THREE.Points(g, m); p.frustumCulled = false; return p;
    };

    /* fond et voile plein écran */
    const plein = garde(new THREE.PlaneGeometry(2, 2));
    const ajout = { value: new THREE.Vector3(4, 9, 22).divideScalar(255) };
    const fond = new THREE.Mesh(plein, matiere({ vertexShader: S.PLEIN_V, fragmentShader: S.FOND_F, depthTest: false, depthWrite: false,
      uniforms: { uBg: { value: vec("#1e242a") }, uAjout: ajout, uHaut: { value: vec(JOUR.haut) }, uBas: { value: vec(JOUR.bas) }, uJour: jour } }));
    const voile = new THREE.Mesh(plein, matiere({ vertexShader: S.PLEIN_V, fragmentShader: S.VOILE_F, depthTest: false, depthWrite: false, transparent: true,
      blending: THREE.AdditiveBlending, defines: { ECO: 0 },
      uniforms: { iTime: tFlammes, uAjout: ajout, uFlameA: { value: vec(NUIT.flamme) }, uFlameB: { value: vec(NUIT.flamme2) }, uFlameAmt: { value: C.flameAmt } } }));
    fond.renderOrder = -10; voile.renderOrder = 10; fond.frustumCulled = voile.frustumCulled = false;
    scene.add(fond, voile);

    /* groupe conduit par le défilement : position et échelle seulement */
    const monde = new THREE.Group(), groupePlanete = new THREE.Group(), groupeNuages = new THREE.Group();
    groupePlanete.rotation.z = groupeNuages.rotation.z = C.tilt;
    monde.add(groupePlanete, groupeNuages); scene.add(monde);

    /* planète */
    const [nv, ni] = new Uint32Array(bin, 0, 2);
    const pos = new Float32Array(bin, 8, nv * 3), nor = new Float32Array(bin, 8 + nv * 12, nv * 3);
    const uv = new Float32Array(bin, 8 + nv * 24, nv * 2), index = new Uint16Array(bin, 8 + nv * 32, ni);
    const geo = garde(new THREE.BufferGeometry());
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    geo.setIndex(new THREE.BufferAttribute(index, 1));
    geo.computeBoundingSphere();

    const uPlanete = {
      time: tPlanete, noiseScale: { value: 30 }, speedX: { value: 1.5 }, speedY: { value: 2 }, speedZ: { value: 2.5 },
      rimColor: { value: vec(NUIT.bord) }, rimPower: { value: C.rimPower }, nightBlendTexture: { value: nocturne },
      nightLights: { value: C.nightLights }, terrainDepth: { value: C.terrainDepth }, terrainShade: { value: C.terrainShade },
      oceanGlint: { value: C.oceanGlint }, oceanDeep: { value: C.oceanDeep }, oceanFlow: { value: C.oceanFlow },
      oceanFlowSpeed: { value: C.oceanFlowSpeed }, oceanFlowScale: { value: C.oceanFlowScale }, uJour: jour,
    };
    const matPlanete = garde(new THREE.MeshStandardMaterial({ map: couleur, roughnessMap: rugosite, metalness: 0, roughness: 1, envMapIntensity: 0 }));
    matPlanete.defines = { STANDARD: "", ECO: 0 };
    matPlanete.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, uPlanete);
      sh.vertexShader = "varying vec2 vCustomUv;\n" + sh.vertexShader.replace("void main() {", "void main() {\n  vCustomUv = uv;");
      sh.fragmentShader = S.PLANETE_TETE + "\n" + sh.fragmentShader.replace("#include <dithering_fragment>", S.PLANETE_CORPS);
    };
    matieres.push(matPlanete);
    const planete = new THREE.Mesh(geo, matPlanete);
    planete.scale.setScalar(C.planetRadius / geo.boundingSphere.radius);
    groupePlanete.add(planete);
    const matLegere = matiere({ vertexShader: S.PLANETE_ECO_V, fragmentShader: S.PLANETE_ECO_F, defines: { ECO: 2 }, uniforms: { ...uPlanete, map: { value: couleur } } });

    /* nuages */
    const nuages = NUAGES.map(n => {
      const m = new THREE.Mesh(garde(new THREE.SphereGeometry(C.planetRadius * n.h, 64, 64)), matiere({
        vertexShader: S.NUAGE_V, fragmentShader: S.NUAGE_F, transparent: true, depthWrite: false, defines: { ECO: 0 },
        uniforms: { map: { value: nuage }, uvTransform: { value: nuage.matrix }, uTime: tNuages, noiseScale: { value: 20 },
          uSpeedX: { value: 1 }, uSpeedY: { value: 2 }, uSpeedZ: { value: 2 }, uOpacity: { value: n.o }, uPhase: { value: n.phase }, uJour: jour } }));
      m.rotation.y = n.ry; m.renderOrder = 2; m.userData.tour = n.s;
      groupeNuages.add(m); return m;
    });

    /* halo, toujours face à la caméra */
    const halo = new THREE.Mesh(plein, matiere({ vertexShader: S.HALO_V, fragmentShader: S.HALO_F, transparent: true, side: THREE.DoubleSide, depthWrite: false,
      uniforms: { uGlow: { value: vec(NUIT.halo) }, uIntensity: { value: C.glowIntensity }, uJour: jour } }));
    halo.scale.setScalar(C.planetRadius * 2.3);
    monde.add(halo);

    /* poussières d'atmosphère */
    const aP = new Float32Array(C.atmoCount * 3).map(() => Math.random() * 2 - 1);
    const aT = new Float32Array(C.atmoCount).map(() => C.atmoSize * (0.4 + Math.random()));
    const aG = new Float32Array(C.atmoCount).map(() => Math.random());
    const poussieres = points([["position", aP, 3], ["size", aT, 1], ["seed", aG, 1]], matiere({ vertexShader: S.POUSSIERE_V, fragmentShader: S.POUSSIERE_F,
      transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { uTime: tPoussiere, uRes: res, uColor: { value: vec("#b1dcfb") } } }));
    poussieres.position.copy(camera.position);
    scene.add(poussieres);

    /* étoiles sur une sphère de rayon 90 */
    const eP = new Float32Array(C.starCount * 3), eG = new Float32Array(C.starCount), eB = new Float32Array(C.starCount);
    for (let i = 0; i < C.starCount; i++) {
      const z = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = Math.sqrt(1 - z * z);
      eP.set([90 * r * Math.cos(a), 90 * r * Math.sin(a), 90 * z], i * 3);
      eG[i] = Math.random() * Math.PI * 2; eB[i] = 0.35 + Math.random() * 0.65;
    }
    const etoiles = points([["position", eP, 3], ["seed", eG, 1], ["bright", eB, 1]], matiere({ vertexShader: S.ETOILE_V, fragmentShader: S.ETOILE_F,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: tEtoiles, uSize: { value: C.starSize }, uFlicker: { value: C.starFlicker }, uColor: { value: vec("#dcefff") }, uRes: res } }));
    scene.add(etoiles);

    /* repères sur les terres (tirage proportionnel à la surface des triangles, l'océan est rejeté à sa couleur) */
    const matReperes = matiere({ vertexShader: S.REPERE_V, fragmentShader: S.REPERE_F, transparent: true, depthWrite: false,
      uniforms: { uTime: tReperes, uColor: { value: vec(NUIT.repere) }, uSize: { value: C.markerSize }, uSpeed: { value: C.markerSpeed }, uRes: res, uJour: jour } });
    planete.add(points(reperes(couleur.image, pos, uv, index), matReperes));

    /* ---------- thème ---------- */
    let eco = 0, sale = true;
    const visibles = () => {
      etoiles.visible = voile.visible = nuit;
      poussieres.visible = nuit && !eco;
      nuages.forEach((n, i) => { n.visible = eco === 0 || (eco === 1 && i === 0); });
    };
    appliquerTheme = () => {
      jour.value = nuit ? 0 : 1;
      halo.material.uniforms.uGlow.value = vec(nuit ? NUIT.halo : JOUR.halo);
      halo.material.blending = nuit ? THREE.AdditiveBlending : THREE.NormalBlending;
      matReperes.blending = nuit ? THREE.AdditiveBlending : THREE.NormalBlending;
      matReperes.uniforms.uColor.value = vec(nuit ? NUIT.repere : JOUR.repere);
      matReperes.uniforms.uSize.value = nuit ? C.markerSize : C.markerSize * 1.1;
      visibles(); sale = true; lancer();
    };

    /* ---------- qualité adaptative : d'abord la définition (jusqu'à 0,5), puis le coût des shaders ---------- */
    const maxi = Math.min(devicePixelRatio || 1, 2);
    const paliers = [...[maxi, 1.5, 1.25, 1, 0.75, 0.6, 0.5].filter((r, i) => i === 0 || r < maxi).map(r => ({ r, eco: 0 })), { r: 0.5, eco: 1 }, { r: 0.5, eco: 2 }];
    let niveau = palier ?? (lent ? Math.max(0, paliers.findIndex(q => q.r <= 0.6)) : 0);
    let plafond = 0, mesures = [], ignorer = 10, monte = false;
    let largeur = 0, hauteur = 0;
    function dimensionner() {
      const q = paliers[niveau];
      renderer.setPixelRatio(q.r); renderer.setSize(largeur, hauteur, false);
      renderer.getDrawingBufferSize(res.value);
      camera.aspect = largeur / hauteur; camera.updateProjectionMatrix();
      sale = true;
    }
    function poserNiveau(n) {
      niveau = n; canvas.dataset.palier = n;
      const q = paliers[n];
      if (q.eco !== eco) {
        eco = q.eco;
        planete.material = eco < 2 ? matPlanete : matLegere;
        for (const m of matieres) if (m !== matLegere && m.defines && "ECO" in m.defines) { m.defines.ECO = eco; m.needsUpdate = true; }
        visibles();
      }
      dimensionner(); mesures = []; ignorer = 4;
    }
    function mesurer(ms) {
      if (palier !== undefined || ms > 1500) return;
      if (ignorer > 0) { ignorer--; return; }
      mesures.push(ms);
      const somme = mesures.reduce((a, b) => a + b, 0);
      if (mesures.length < 6 || (somme < 900 && mesures.length < 45)) return;
      const median = [...mesures].sort((a, b) => a - b)[mesures.length >> 1];
      mesures = [];
      if (median > 42 && niveau < paliers.length - 1) {   // sous 24 images/s : on descend (de deux crans si c'est très lent)
        if (monte) plafond = niveau + 1;   // ce cran-là a échoué : ne plus y remonter
        monte = false;
        poserNiveau(Math.min(paliers.length - 1, niveau + (median > 100 ? 2 : 1)));
      } else if (median < 19 && niveau > plafond) { monte = true; poserNiveau(niveau - 1); }
    }

    function redimensionner(force) {
      const l = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
      /* mobile : la barre d'adresse qui apparaît ou disparaît ne change que la hauteur, on l'ignore */
      if (!force && l === largeur && (h === hauteur || (tactile && Math.abs(h - hauteur) < 160))) return;
      largeur = l; hauteur = h;
      dimensionner(); lancer();
    }

    /* ---------- animation ---------- */
    const lireProgression = () => {
      if (progression) return borne(+progression() || 0, 0, 1);
      const course = document.documentElement.scrollHeight - (tactile ? hauteur : innerHeight);
      return course > 0 ? borne(scrollY / course, 0, 1) : 0;
    };
    let p = lireProgression(), x = 0, y = 0, s = 1, rotation = 0, entree = reduit.matches ? DUREE_ENTREE : 0, avant = 0, perdu = false;
    const cote = () => borne(innerWidth / 1200, 0.5, 1);
    const viser = () => { x = echantillon(ARRETS_X, p) * cote(); y = echantillon(ARRETS_Y, p); s = echantillon(ARRETS_S, p); };
    viser();

    function dessiner() {
      const t = entree >= DUREE_ENTREE ? 0 : DEPART_ENTREE * (1 - (1 - (1 - entree / DUREE_ENTREE) ** 3));
      monde.position.set(x, y + t, 0); monde.scale.setScalar(s);
      groupePlanete.rotation.y = C.initRotation + rotation + p * Math.PI * 1.6;
      halo.quaternion.copy(camera.quaternion);
      renderer.render(scene, camera);
      sale = false;
    }
    function boucle(maintenant) {
      image = 0;
      if (mort || perdu || document.hidden) return;
      image = requestAnimationFrame(boucle);
      const ms = avant ? maintenant - avant : 0;
      avant = maintenant;
      const cible = lireProgression();
      if (reduit.matches) {   // ni entrée ni rotation continue : on ne redessine que si le défilement ou la page change
        entree = DUREE_ENTREE;
        if (!sale && Math.abs(cible - p) < 1e-4) return;
        p = cible; viser(); dessiner();
        return;
      }
      const dt = Math.min(ms / 1000, 0.05);
      p += (cible - p) * Math.min(1, dt * 4.5);
      const k = Math.min(1, dt * 3.2);
      x += (echantillon(ARRETS_X, p) * cote() - x) * k;
      y += (echantillon(ARRETS_Y, p) - y) * k;
      s += (echantillon(ARRETS_S, p) - s) * k;
      entree += Math.min(ms / 1000, 0.1);
      rotation += dt * C.spin;
      tPlanete.value += dt / 12; tNuages.value += dt / 20; tEtoiles.value += dt; tReperes.value += dt;
      nuages.forEach(n => { n.rotation.y += dt * n.userData.tour; });
      tPoussiere.value = maintenant / 1000 * C.atmoSpeed * 8;
      tFlammes.value = maintenant / 1000 * 0.1;
      dessiner();
      if (ms) mesurer(ms);
    }
    function lancer() { if (charge && !image && !mort && !perdu && !document.hidden) { avant = 0; image = requestAnimationFrame(boucle); } }

    /* ---------- écouteurs et premier affichage ---------- */
    ecouter(document, "visibilitychange", () => { if (document.hidden) { cancelAnimationFrame(image); image = 0; } else { sale = true; mesures = []; ignorer = 4; lancer(); } });
    ecouter(window, "resize", () => redimensionner());
    ecouter(reduit, "change", () => { sale = true; });
    ecouter(canvas, "webglcontextlost", e => { e.preventDefault(); perdu = true; cancelAnimationFrame(image); image = 0; });
    ecouter(canvas, "webglcontextrestored", () => { perdu = false; sale = true; lancer(); });
    observateur = new ResizeObserver(() => redimensionner()); observateur.observe(canvas);

    appliquerTheme();
    poserNiveau(niveau);
    redimensionner(true);
    charge = true;
    dessiner();
    canvas.dataset.etat = "pret";
    lancer();
    pret?.();
  }
}

/* attributs des repères : positions sur les terres et décalage de la pulsation */
function reperes(img, pos, uv, index) {
  const T = 1024, toile = document.createElement("canvas");
  toile.width = toile.height = T;
  const ctx = toile.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, T, T);
  const pix = ctx.getImageData(0, 0, T, T).data;
  const A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), t = new THREE.Triangle();
  const cumul = [];
  let total = 0;
  for (let i = 0; i < index.length; i += 3) {
    t.set(A.fromArray(pos, index[i] * 3), B.fromArray(pos, index[i + 1] * 3), D.fromArray(pos, index[i + 2] * 3));
    cumul.push(total += t.getArea());
  }
  const sorties = new Float32Array(C.markerCount * 3), graines = new Float32Array(C.markerCount);
  for (let n = 0, essais = 0; n < C.markerCount && essais < 20000; essais++) {
    const r = Math.random() * total;
    let bas = 0, haut = cumul.length - 1;
    while (bas < haut) { const m = (bas + haut) >> 1; if (cumul[m] < r) bas = m + 1; else haut = m; }
    const [a, b, c] = [index[bas * 3], index[bas * 3 + 1], index[bas * 3 + 2]];
    let v = Math.random(), w = Math.random();
    if (v + w > 1) { v = 1 - v; w = 1 - w; }
    const u = 1 - v - w;
    const px = borne(Math.floor((uv[a * 2] * u + uv[b * 2] * v + uv[c * 2] * w) * T), 0, T - 1);
    const py = borne(Math.floor((uv[a * 2 + 1] * u + uv[b * 2 + 1] * v + uv[c * 2 + 1] * w) * T), 0, T - 1);
    const o = (py * T + px) * 4, cr = pix[o], cg = pix[o + 1], cb = pix[o + 2];
    if ((cb > cr + 6 && cb > cg + 6) || cr + cg + cb < 12) continue;   // océan, ou bord noir de la texture
    for (let k = 0; k < 3; k++) sorties[n * 3 + k] = (pos[a * 3 + k] * u + pos[b * 3 + k] * v + pos[c * 3 + k] * w) * 1.012;
    graines[n++] = Math.random();
  }
  return [["position", sorties, 3], ["seed", graines, 1]];
}
