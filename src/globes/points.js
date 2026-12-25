/* Globe des points critiques. Points et tracés sont dessinés sur un calque 2D au-dessus du globe, faciles à viser
   (on retient l'élément le plus proche du pointeur). De loin, pays et frontières sont dans l'image plaquée sur la sphère : rien à redessiner
   quand elle tourne. De près, ils passent sur le calque, en traits nets. */
/* global ISO_NUM */
import { calme, RISQUE_FIXE, fmt, nomPays } from "../lib/donnees.js";
const rc = n => RISQUE_FIXE[Math.max(0, Math.min(4, n - 1))];
import { MOTS, TEINTES, TYPE, parRisque, points } from "../lib/points.js";
import { tt } from "../lib/langue.js";
import { sombre, suivreTheme, teinte } from "../lib/theme.js";
import { TERRE, contour, mer, molette, plaquer } from "./carte.js";
import { frontieres, quandPret } from "./frontieres.js";
import { economie } from "./rendu.js";
import { MONDE, esc, mobile, modeste } from "./commun.js";
const $ = id => document.getElementById(id);

/* etat : { A: points à montrer, choisi, vise, pays, survol, traces, rotation, feuille } ; choisir, choisirPays, reculer : actions de la page */
export function globePoints(el, bulle, { choisir, choisirPays, reculer, pret, limites }) {
  const { PTS, MOYENNE } = points(), etat = { A: PTS, choisi: null, vise: null, pays: "", survol: null, traces: true, rotation: true, feuille: false };
  let bornes = ""; const signaler = (min, max) => { const b = min + "," + max; if (b !== bornes) { bornes = b; limites([min, max]); } };
  const world = window.Globe({ animateIn: false })(el).width(el.clientWidth).height(el.clientHeight).backgroundColor("rgba(0,0,0,0)")
    .showAtmosphere(true).atmosphereAltitude(.001).showGraticules(false);   // halo invisible, éteint une fois les frontières tracées
  const ratio = Math.min(devicePixelRatio || 1, modeste ? 1.25 : 1.75); world.renderer().setPixelRatio(ratio);
  const eco = economie(world, ratio, () => net), mat = world.globeMaterial(); mat.color.set("#ffffff"); mat.emissive?.set("#000000"); mat.shininess = 2;
  // lumière uniforme : la mer garde une couleur fixe, sans ombre
  world.lights().forEach(l => { l.intensity *= l.isDirectionalLight ? 0 : 1.656; });
  const R = world.getGlobeRadius(), ctl = world.controls(), cam = world.camera();
  if (mobile) world.renderer().domElement.style.touchAction = "pan-y";   // de haut en bas : la page défile
  ctl.enableDamping = true; ctl.maxDistance = R * 6; ctl.minDistance = R * 1.06; ctl.autoRotateSpeed = calme ? .2 : .35;

  // coordonnées 3D fixes, dans le repère de globe.gl
  const RAD = Math.PI / 180;
  const xyz = (lat, lng) => { const a = lat * RAD, b = lng * RAD; return [R * Math.cos(a) * Math.sin(b), R * Math.sin(a), R * Math.cos(a) * Math.cos(b)]; };
  const cordes = l => {   // suit la surface : un point au moins tous les 1,5°
    const o = [];
    l.forEach((c, i) => {
      if (!i) return o.push(...xyz(...c));
      const a = xyz(...l[i - 1]), b = xyz(...c), n = Math.max(1, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / (R * RAD * 1.5)));
      for (let k = 1; k <= n; k++) { const v = a.map((x, j) => x + (b[j] - x) * k / n), d = R / Math.hypot(...v); o.push(v[0] * d, v[1] * d, v[2] * d); }
    });
    return new Float32Array(o);
  };
  for (const p of PTS) { p.v = xyz(p.lat, p.lon); p.l3 = p.lignes.map(cordes); }

  const cv = document.createElement("canvas"); cv.className = "calque"; el.append(cv);
  const g = cv.getContext("2d", { willReadFrequently: true }), fin = Math.min(devicePixelRatio || 1, modeste ? 2 : 2.5), vif = Math.min(fin, 1.5);   // calque tracé par le processeur : dix fois plus rapide sans bonne carte graphique
  let zoom, W, H, sale = true, M = null, cx, cy, cz, arcs = [], contrees = [], ordre = null, cartes = null, net = false, traits = null, dpr = vif, calmeDepuis = 0, pose = false;   // pose : vue immobile, tracée avec tous les détails
  const taille = () => { W = el.clientWidth; H = el.clientHeight; world.width(W).height(H); cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px"; sale = true; };
  /* projection à la main : bien plus rapide que des centaines d'éléments HTML */
  const S = [0, 0];
  function ecran(x, y, z) {
    if (x * cx + y * cy + z * cz < R * R) return false;   // derrière l'horizon
    const w = M[3] * x + M[7] * y + M[11] * z + M[15];
    S[0] = ((M[0] * x + M[4] * y + M[8] * z + M[12]) / w + 1) * W / 2;
    S[1] = (1 - (M[1] * x + M[5] * y + M[9] * z + M[13]) / w) * H / 2;
    return true;
  }
  /* points visibles d'un tracé, à la suite : x, y, indice ; pas : saut entre deux points */
  function projeterTrace(l, e, pas) {
    e.pas = pas;
    for (let i = 0; i < l.length; i += pas) if (ecran(l[i], l[i + 1], l[i + 2])) e.push(S[0], S[1], i);
    const f = l.length - 3; if (f % pas && ecran(l[f], l[f + 1], l[f + 2])) e.push(S[0], S[1], Math.ceil(f / pas) * pas);
  }
  /* losanges dessinés une fois par taille et par couleur, puis simplement copiés */
  const timbres = new Map();
  function timbre(risque, r, fort) {
    const c = risque + "|" + r + "|" + fort + "|" + dpr; if (timbres.has(c)) return timbres.get(c);
    if (timbres.size > 60) timbres.clear();
    const t = document.createElement("canvas"), m = Math.ceil((r + 3) * dpr); t.width = t.height = 2 * m; t.m = m / dpr;
    const x = t.getContext("2d", { willReadFrequently: true }); x.setTransform(dpr, 0, 0, dpr, m, m); x.beginPath(); x.moveTo(0, -r); x.lineTo(r, 0); x.lineTo(0, r); x.lineTo(-r, 0); x.closePath();
    x.strokeStyle = "#fff"; x.lineWidth = fort ? 5 : 3.4; x.stroke(); x.fillStyle = rc(risque); x.fill(); x.strokeStyle = "#061b46"; x.lineWidth = fort ? 1.8 : .7; x.stroke(); timbres.set(c, t); return t;
  }
  function dessiner() {
    sale = false;
    // l'orientation peut avoir une image de retard sur la position : on la recale, sinon le calque glisse à côté du globe
    cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); M = cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse).elements;
    ({ x: cx, y: cy, z: cz } = cam.position);
    const D = Math.hypot(cx, cy, cz), alt = D / R - 1, px = H / 2 / Math.tan(cam.fov * RAD / 2) / (D - R) * R;   // px : pixels par rayon terrestre, au centre
    ctl.autoRotateSpeed = (calme ? .2 : .35) * Math.min(1, alt / 2);   // de près, la rotation ralentit pour garder la même vitesse à l'écran
    if (zoom) signaler(alt < mini() + .02, alt > zoom.max - .02);
    const cote = Math.max(W, H), demi = Math.min(Math.acos(R / D), cote / px * .8 + .05);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = g.lineCap = "round";

    /* De loin, l'image plaquée suffit ; de près, pays et frontières sont dessinés avec les mêmes arcs : la couleur s'arrête exactement sur la ligne.
       Un sommet derrière l'horizon est ramené sur le bord du globe, pour que la forme reste fermée. */
    {
      const pas = pose ? 1 : alt > 1 ? 3 : alt > .35 ? 2 : 1, ux = cx / D, uy = cy / D, uz = cz / D, h0 = R * R / D, hr = R * Math.sqrt(1 - R * R / (D * D));
      if (cartes) { const pres = px * RAD * ratio > cartes.large / 360 * 1.25; if (pres !== net) { net = pres; mat.map = net ? cartes.mer : cartes.pays; traits?.montrer(!net); eco.salir(); } }
      const vus = !net ? [] : contrees.filter(c => Math.acos(Math.max(-1, Math.min(1, c.c[0] * ux + c.c[1] * uy + c.c[2] * uz))) < demi + c.r);
      for (const a of arcs) a.fait = false;
      const projeter = a => {
        if (a.fait) return a; a.fait = true; a.n = 0;
        const l = a.v, fin = l.length / 3 - 1;
        for (let k = 0; ; k = Math.min(k + pas, fin)) {
          let x = l[3 * k], y = l[3 * k + 1], z = l[3 * k + 2]; const vu = x * cx + y * cy + z * cz >= R * R;
          if (!vu) { const q = x * ux + y * uy + z * uz; x -= q * ux; y -= q * uy; z -= q * uz; const m = hr / (Math.hypot(x, y, z) || 1); x = x * m + h0 * ux; y = y * m + h0 * uy; z = z * m + h0 * uz; }
          const w = M[3] * x + M[7] * y + M[11] * z + M[15], o = 2 * a.n;
          a.e[o] = ((M[0] * x + M[4] * y + M[8] * z + M[12]) / w + 1) * W / 2; a.e[o + 1] = (1 - (M[1] * x + M[5] * y + M[9] * z + M[13]) / w) * H / 2;
          a.t[a.n++] = vu && !a.coupe[k] ? 1 : 0;
          if (k === fin) break;
        }
        return a;
      };
      for (const c of vus) {
        g.beginPath();
        for (const an of c.anneaux) {
          let debut = true;
          for (const i of an) {
            const a = projeter(arcs[i < 0 ? ~i : i]);
            for (let k = 0; k < a.n; k++) { const o = 2 * (i < 0 ? a.n - 1 - k : k); debut ? g.moveTo(a.e[o], a.e[o + 1]) : g.lineTo(a.e[o], a.e[o + 1]); debut = false; }
          }
          g.closePath();
        }
        g.fillStyle = c.teinte; g.fill("evenodd");
        if (c.coupe) { g.strokeStyle = c.teinte; g.lineWidth = 1; g.stroke(); }   // efface le joint du 180e méridien
      }
      const tracer = l => { g.beginPath(); for (const a of l) { projeter(a); let bas = false; for (let k = 0; k < a.n; k++) { if (!a.t[k]) { bas = false; continue; } bas ? g.lineTo(a.e[2 * k], a.e[2 * k + 1]) : g.moveTo(a.e[2 * k], a.e[2 * k + 1]); bas = true; } } g.stroke(); };
      if (net) { g.strokeStyle = "rgba(18,60,140,.95)"; g.lineWidth = pose ? 1.2 : 1 / dpr; tracer(arcs.filter(a => a.fait)); }
      if (etat.pays || etat.survol) for (const c of contrees) if (c.nom && (c.nom === etat.pays || c.nom === etat.survol)) {
        g.strokeStyle = "#061b46"; g.lineWidth = c.nom === etat.pays ? 2.4 : 1.4; tracer(c.anneaux.flat().map(i => arcs[i < 0 ? ~i : i]));
      }
    }
    const loin = p => etat.pays && !p.pays.includes(etat.pays) && !fort(p);   // autres pays : visibles, en retrait
    const fort = p => p.id === etat.choisi || p.id === etat.vise;
    for (const p of PTS) { p.s = null; p.e = null; }
    ordre ||= [...etat.A].sort((a, b) => fort(a) - fort(b) || loin(b) - loin(a) || parRisque(b, a));
    if (etat.traces) {   // tracés regroupés par style : quelques traits au lieu de centaines
      const styles = new Map();
      for (const p of ordre) if (p.l3.length) {
        const F = fort(p), c = F ? "~" : TYPE[p.type].c + (loin(p) ? .35 : p.majeur ? .9 : .6), t = styles.get(c) || styles.set(c, { p, l: [] }).get(c);
        p.e = p.l3.map(l => { const e = []; projeterTrace(l, e, alt > 1 ? 6 : 3); if (e.length) t.l.push([e, p]); return e; });
      }
      const suivre = e => { for (let i = 0; i < e.length; i += 3) i && e[i + 2] - e[i - 1] === e.pas ? g.lineTo(e[i], e[i + 1]) : g.moveTo(e[i], e[i + 1]); };
      for (const [c, { p, l }] of styles) if (c !== "~") { g.beginPath(); for (const [e] of l) suivre(e); g.globalAlpha = loin(p) ? .35 : p.majeur ? .9 : .6; g.strokeStyle = TYPE[p.type].c; g.lineWidth = p.majeur ? 2 : 1.3; g.stroke(); }
      g.globalAlpha = 1;
      for (const [e, p] of styles.get("~")?.l || []) { g.beginPath(); suivre(e); g.strokeStyle = "#fff"; g.lineWidth = 8; g.stroke(); g.strokeStyle = TYPE[p.type].c; g.lineWidth = 4.5; g.stroke(); }
    }
    const z = Math.round(20 * Math.min(1.5, Math.max(1, 1.45 - alt * .25))) / 20;
    for (const p of ordre) if (ecran(...p.v)) {
      const x = S[0], y = S[1], r = (p.majeur ? 6.4 : 3.8) * z * (fort(p) ? 1.45 : 1); p.s = [x, y];
      if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue;
      const t = timbre(p.risque, r, fort(p)); g.globalAlpha = loin(p) ? .65 : 1; g.drawImage(t, x - t.m, y - t.m, 2 * t.m, 2 * t.m);
    }
    g.globalAlpha = 1;
    /* trait de rappel, du point choisi à sa fiche (d'après Lumen Index) */
    const c = PTS[etat.choisi]; if (c?.s && !mobile) {
      const f = $("fiche").getBoundingClientRect(), b = el.getBoundingClientRect(), x1 = f.left - b.left, y1 = f.top - b.top + 44, [x, y] = c.s, coude = Math.max(x + 14, x1 - Math.max(18, Math.min(64, Math.abs(y1 - y))));
      if (x1 > x + 24) { const rappel = sombre() ? teinte("--c3") : teinte("--ink"); g.strokeStyle = rappel; g.lineWidth = 1; g.lineJoin = "miter"; g.beginPath(); g.moveTo(x + 11, y); g.lineTo(coude, y); g.lineTo(x1, y1); g.stroke(); g.fillStyle = rappel; g.fillRect(x + 8, y - 2.5, 5, 5); g.fillRect(x1 - 5, y1 - 2.5, 5, 5); }
    }
  }
  /* élément le plus proche du pointeur : d'abord les points, puis les tracés, dans une zone large */
  /* pays sous le pointeur, d'après les mêmes contours que l'image du globe */
  function contree(x, y) {
    if (!contrees.length) return null;
    // rayon parti de la caméra, premier point touché sur la sphère
    const e = cam.matrixWorld.elements, k = Math.tan(cam.fov * RAD / 2), a = (2 * x / W - 1) * k * W / H, b = (1 - 2 * y / H) * k;
    const q = [0, 1, 2].map(i => e[i] * a + e[4 + i] * b - e[8 + i]), o = [e[12], e[13], e[14]];
    const A = q[0] ** 2 + q[1] ** 2 + q[2] ** 2, B = q[0] * o[0] + q[1] * o[1] + q[2] * o[2], D = B * B - A * (o[0] ** 2 + o[1] ** 2 + o[2] ** 2 - R * R);
    if (D < 0) return null;
    const t = (-B - Math.sqrt(D)) / A, [X, Y, Z] = q.map((v, i) => (o[i] + v * t) / R);
    const u = (Math.atan2(X, Z) / RAD + 180) / 360 * TW, v = (90 - Math.asin(Math.max(-1, Math.min(1, Y))) / RAD) / 180 * TH;
    return contrees.find(p => p.nom && p.c[0] * X + p.c[1] * Y + p.c[2] * Z > p.cos && pinceau.isPointInPath(p.chemin, u, v, "evenodd")) || null;
  }
  function viser(x, y, doigt) {
    // zone étroite au-dessus d'un pays pas encore choisi : il faut pouvoir le cliquer entre ses points
    const c = contree(x, y), large = p => !c || (etat.pays && p.pays.includes(etat.pays));
    let id = null, d = Infinity;
    for (const p of etat.A) if (p.s) { const e = Math.hypot(p.s[0] - x, p.s[1] - y) - (p.majeur ? 3 : 0); if (e < d && e < (large(p) ? (doigt ? 24 : 12) : doigt ? 9 : 5)) { d = e; id = p.id; } }
    if (id != null) return id;
    d = Infinity;
    for (const p of etat.A) { const zone = large(p) ? (doigt ? 28 : 18) : doigt ? 6 : 4; for (const t of p.e || []) for (let i = 3; i < t.length; i += 3) {
      if (t[i + 2] - t[i - 1] !== t.pas) continue;
      const ax = t[i - 3], ay = t[i - 2], bx = t[i] - ax, by = t[i + 1] - ay, n = bx * bx + by * by, k = n ? Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by) / n)) : 0;
      const e = Math.hypot(ax + k * bx - x, ay + k * by - y); if (e < d && e < zone) { d = e; id = p.id; }
    } }
    return id;
  }
  const pos = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const surligner = (id, e) => {
    const c = id == null && e ? contree(...pos(e)) : null, pays = c && c.nom !== etat.pays ? c.nom : null;
    if (id !== etat.vise || pays !== etat.survol) { etat.vise = id; etat.survol = pays; ordre = null; el.classList.toggle("vise", id != null || !!pays); sale = true; }
    const t = bulle; t.hidden = id == null && !pays; if (t.hidden) return;
    const p = PTS[id], nb = pays && PTS.filter(x => x.pays.includes(pays)).length;
    t.innerHTML = pays ? `<b>${esc(pays)}</b><br>${nb ? `${nb} ${nb > 1 ? "points critiques" : "point critique"}, risque moyen ${fmt(MOYENNE.get(pays), 1)}/5` : "Aucun point critique recensé"}` : `<b>${esc(p.nom)}</b><br>Risque ${p.risque}/5, ${MOTS[p.risque]}${p.flux ? `<br><span class="faint">${esc(p.flux)}</span>` : ""}`;
    t.style.left = Math.min(e.clientX + 16, innerWidth - t.offsetWidth - 10) + "px"; t.style.top = Math.max(70, Math.min(e.clientY + 16, innerHeight - t.offsetHeight - 10)) + "px";
  };
  let appui = null, souris = null, veut = false;   // souris : dernière position au-dessus du globe
  const tourne = () => { ctl.autoRotate = veut && etat.choisi == null && !etat.pays; };
  el.addEventListener("pointerdown", e => { appui = [e.clientX, e.clientY, 0]; surligner(null); }, true);
  addEventListener("pointermove", e => { if (appui) appui[2] = Math.max(appui[2], Math.hypot(e.clientX - appui[0], e.clientY - appui[1])); }, true);
  el.addEventListener("pointermove", e => { if (e.pointerType === "touch") return; souris = e.buttons ? null : e; if (souris) surligner(viser(...pos(e)), e); });
  addEventListener("pointerup", e => {
    const a = appui; appui = null;
    if (!a || a[2] > 7 || !el.contains(e.target)) return;
    const id = viser(...pos(e), e.pointerType === "touch");
    if (id != null) return choisir(id, false);
    const c = contree(...pos(e));
    if (c && c.nom !== etat.pays) choisirPays(c.nom);
    else if (!c || etat.choisi != null) reculer();   // clic à côté : on revient en arrière
  }, true);
  addEventListener("pointercancel", () => { appui = null; }, true);
  el.addEventListener("pointerleave", () => { souris = null; surligner(null); });

  let visible = true, avant = "";
  const boucle = () => {
    if (visible && !document.hidden) {
      const c = cam.position, k = c.x.toFixed(2) + "," + c.y.toFixed(2) + "," + c.z.toFixed(2);
      if (k !== avant) { avant = k; sale = true; calmeDepuis = performance.now(); if (pose) { pose = false; if (dpr !== vif) { dpr = vif; taille(); } } }
      else if (!pose && net && performance.now() - calmeDepuis > 250) { pose = sale = true; if (dpr !== fin) { dpr = fin; taille(); } }   // arrêt : tracé complet, à la finesse de l'écran
      if (sale) {
        dessiner();
        // le globe tourne sous une souris immobile : l'élément visé est recalculé
        if (souris && !appui) surligner(viser(...pos(souris)), souris);
      }
    }
    requestAnimationFrame(boucle);
  };
  const anim = () => (visible && !document.hidden ? world.resumeAnimation() : world.pauseAnimation());
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; anim(); }, { threshold: .02 }).observe(el);
  document.addEventListener("visibilitychange", anim);
  new ResizeObserver(taille).observe(el); taille();
  suivreTheme(() => { sale = true; });

  /* Même zoom et mêmes limites que l'accueil (fitZoom dans globe.js). Le cadre n'a pas la même hauteur ici :
     on calcule la taille du globe sur l'accueil, en pixels, puis la distance qui donne cette taille. */
  const mini = () => etat.pays ? .07 : zoom.min;   // pays choisi : on peut s'approcher davantage
  const reglerZoom = () => {
    const demi = Math.tan(cam.fov * RAD / 2), w = innerWidth;
    const h = mobile ? innerHeight * .56 : Math.max(640, innerHeight), marge = Math.min(32, Math.max(16, w * .03));
    const gauche = marge + 8 + (w <= 1240 ? 320 : 372), droite = marge + (w <= 1240 ? 300 : 332), bas = 96, haut = $("globe").getBoundingClientRect().top + scrollY;
    const place = Math.max(60, (mobile ? Math.min(w, h) / 2 : Math.min(w / 2 - gauche, w / 2 - droite, h / 2 - haut, h / 2 - bas)) - 14);
    const fA = h / 2 / demi, f = el.clientHeight / 2 / demi;
    const ici = d => 1 / Math.sin(Math.atan(fA * Math.tan(Math.asin(R / d)) / f)) - 1;   // distance sur l'accueil → altitude ici
    const min = Math.min(R / Math.sin(Math.atan(place / fA)), 700);
    zoom = { min: ici(min), max: ici(700), depart: ici(Math.max(min, R * (mobile ? 3.6 : 3.4))) };
    ctl.minDistance = R * (1 + mini()); ctl.maxDistance = R * (1 + zoom.max);
  };
  const ZOOM_PAYS = .4; let limite;
  const borner = a => Math.max(mini(), Math.min(zoom.max, a));
  reglerZoom(); addEventListener("resize", () => { taille(); reglerZoom(); vol({ altitude: borner(world.pointOfView().altitude) }, 0); });
  const vol = (v, ms = 900) => world.pointOfView(v, calme ? 0 : ms);
  vol({ lat: 28, lng: 42, altitude: zoom.depart }, 0);
  const zoomer = k => vol({ altitude: borner(world.pointOfView().altitude * k) }, 300);
  
  /* Pays : contours 1:50 M */
  const pinceau = document.createElement("canvas").getContext("2d"), TW = 3600, TH = 1800;   // plan des contours, pour savoir quel pays est visé
  fetch(MONDE).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(topo => {
    const topojson = window.topojson, formes = topo.objects.countries.geometries, feats = topojson.feature(topo, topo.objects.countries).features.map((f, i) => Object.assign(f, { arcs: formes[i].type === "Polygon" ? formes[i].arcs : formes[i].arcs.flat() })).filter(f => f.properties.name !== "Antarctica"), iso = Object.fromEntries(Object.entries(ISO_NUM).map(([a, n]) => [n, a]));
    const polys = f => f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
    arcs = topo.arcs.map((_, i) => {
      const l = topojson.feature(topo, { type: "LineString", arcs: [i] }).geometry.coordinates, v = new Float32Array(3 * l.length); l.forEach(([lng, lat], k) => v.set(xyz(lat, lng), 3 * k));
      return { v, e: new Float32Array(2 * l.length), t: new Uint8Array(l.length), n: 0, coupe: l.map(c => Math.abs(c[0]) > 179.99) };
    });
    for (const f of feats) {
      const forme = new Path2D(); let G = null;
      for (const p of polys(f)) for (const a of p) {
        // longitudes déroulées : un contour qui franchit le 180e méridien (Russie, Fidji) reste d'un seul tenant
        let s = 0, sx = 0, sy = 0, d = 0; const r = a.map(([lng, lat], i) => { if (i) { const e = lng - a[i - 1][0]; if (e > 180) d -= 360; else if (e < -180) d += 360; } return [lng + d, lat]; });
        for (let i = 1; i < r.length; i++) { const k = r[i - 1][0] * r[i][1] - r[i][0] * r[i - 1][1]; s += k; sx += (r[i - 1][0] + r[i][0]) * k; sy += (r[i - 1][1] + r[i][1]) * k; }
        const L = r.map(c => c[0]), mi = Math.min(...L), ma = Math.max(...L);
        for (const dec of [0, 360, -360]) if (mi + dec < 180 && ma + dec > -180) {
          r.forEach(([lng, lat], i) => forme[i ? "lineTo" : "moveTo"]((lng + dec + 180) / 360 * TW, (90 - lat) / 180 * TH)); forme.closePath();
        }
        if (s && a === p[0] && (!G || Math.abs(s) > G.s)) G = { s: Math.abs(s), lng: sx / (3 * s), lat: sy / (3 * s) };
      }
      const code = iso[f.id], nom = code && (tt({ BLR: "Biélorussie", KGZ: "Kirghizstan" }[code]) || nomPays(code)), moy = MOYENNE.get(nom);
      const mes = [...new Set(f.arcs.flat().map(i => i < 0 ? ~i : i))].map(i => arcs[i]);
      let m = [0, 0, 0]; for (const a of mes) for (let k = 0; k < a.v.length; k++) m[k % 3] += a.v[k];
      const n = Math.hypot(...m) || 1; m = m.map(a => a / n); let r = 1;
      for (const a of mes) for (let k = 0; k < a.v.length; k += 3) r = Math.min(r, (a.v[k] * m[0] + a.v[k + 1] * m[1] + a.v[k + 2] * m[2]) / R);
      contrees.push({ nom: nom && nom !== code ? nom : null, chemin: forme, anneaux: f.arcs, c: m, r: Math.acos(Math.max(-1, r)), cos: Math.max(-1, r - .02), coupe: mes.some(a => a.coupe.some(Boolean)), teinte: moy ? TEINTES[Math.round(moy) - 1] : TERRE, lat: G?.lat, lng: G?.lng });
    }
    const TM = Math.min(modeste ? 2048 : 4096, world.renderer().capabilities?.maxTextureSize || 4096);
    const sud = contour(topojson.feature(topo, topo.objects.countries).features.find(f => f.properties.name === "Antarctica").geometry, TM), ocean = mer(TM, sud);
    const carte = document.createElement("canvas"); carte.width = TM; carte.height = TM / 2; const p = carte.getContext("2d", { willReadFrequently: true });
    p.drawImage(ocean, 0, 0); p.save(); p.scale(TM / TW, TM / TW); for (const c of contrees) { p.fillStyle = c.teinte; p.fill(c.chemin, "evenodd"); } p.restore();
    quandPret(world, () => { traits = frontieres(world, topo); world.showAtmosphere(false); traits.montrer(!net); sale = true; });
    plaquer(world, carte, 1, m => {
      const o = new m.constructor(ocean); for (const k of ["colorSpace", "encoding", "anisotropy"]) if (k in m) o[k] = m[k]; o.needsUpdate = true;
      cartes = { pays: m, mer: o, large: TM }; sale = true;
    });
    sale = true; pret();
  }).catch(e => { console.warn("Contours des pays indisponibles", e); pret(); });

  const rayon = () => { const D = cam.position.length(); return H / 2 / Math.tan(cam.fov * RAD / 2) * R / Math.sqrt(D * D - R * R); };
  molette(el, rayon);
  veut = true; tourne();   // toujours active à l'arrivée, quel que soit le choix fait sur l'accueil
  requestAnimationFrame(boucle);

  return {
    regler: e => { Object.assign(etat, e); ordre = null; veut = etat.rotation; sale = true; tourne(); },
    zoomer, entier: () => vol({ altitude: zoom.depart }),
    /* cadre un pays : zoom standard, le même pour tous, élargi seulement si ses points n'y tiennent pas */
    pays(n) {
      clearTimeout(limite); tourne();
      if (!n) {   // retour au zoom de départ ; la limite de l'accueil revient une fois l'animation finie
        vol({ lat: 28, altitude: zoom.depart });
        limite = setTimeout(reglerZoom, calme ? 0 : 1100); return;
      }
      reglerZoom();
      const c = contrees.find(c => c.nom === n), a = PTS.filter(p => p.pays.includes(n)), seuls = a.filter(p => p.pays.length === 1);
      const pts = (seuls.length ? seuls : c ? [] : a).map(p => p.v); if (c && pts.length < 3) pts.push(xyz(c.lat, c.lng)); if (!pts.length) return;
      // milieu de l'étendue des points, pas leur moyenne : un groupe serré ne décentre pas la vue
      let m = pts[0].map(x => x / R), ang = 0;
      const ecart = p => Math.acos(Math.max(-1, Math.min(1, (p[0] * m[0] + p[1] * m[1] + p[2] * m[2]) / R)));
      for (let k = 1; k < 200; k++) { const loin = pts.reduce((x, p) => ecart(p) > ecart(x) ? p : x); m = m.map((x, j) => x + (loin[j] / R - x) / (k + 1)); const l = Math.hypot(...m); m = m.map(x => x / l); }
      ang = Math.max(...pts.map(ecart));
      const f = H / 2 / Math.tan(cam.fov * RAD / 2), g_ = document.querySelector(".hud-left").getBoundingClientRect(), d = $("fiche").getBoundingClientRect();
      const place = (mobile ? Math.min(W / 2, H * .3) : Math.max(120, Math.min(H / 2, W / 2 - g_.right, d.left - W / 2))) - 24;
      const altitude = borner(Math.min(zoom.depart, Math.max(ZOOM_PAYS, f * Math.sin(ang) / place - 1 + Math.cos(ang))));
      const lat = Math.asin(m[1]) / RAD - (mobile && etat.feuille ? .16 * H * altitude / f / RAD : 0);
      vol({ lat, lng: Math.atan2(m[0], m[2]) / RAD, altitude });
    },
    /* cadre un point, son tracé ou un groupe de points */
    centrer(l) {
      const pts = l.length === 1 && l[0].lignes.length ? l[0].lignes.flat().map(c => xyz(...c)) : l.map(p => p.v);
      let m = [0, 1, 2].map(j => pts.reduce((s, p) => s + p[j], 0)); const n = Math.hypot(...m) || 1; m = m.map(a => a / n);
      const ang = Math.max(...pts.map(p => Math.acos(Math.max(-1, Math.min(1, (p[0] * m[0] + p[1] * m[1] + p[2] * m[2]) / R)))));
      const voulu = pts.length === 1 ? Math.min(.75, world.pointOfView().altitude) : Math.max(.35, ang * 3.4);
      const altitude = borner(Math.min(zoom.depart, voulu));
      // sur téléphone, la fiche couvre le bas : on remonte le point
      const lat = Math.asin(m[1]) / RAD - (mobile && l.length === 1 ? .16 * H * altitude / (H / 2 / Math.tan(cam.fov * RAD / 2)) / RAD : 0);
      vol({ lat, lng: Math.atan2(m[0], m[2]) / RAD, altitude });
    },
    rayon, ecran: id => PTS[id].s, contree, rot: () => ctl.autoRotate
  };
}
