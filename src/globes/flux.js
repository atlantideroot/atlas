/* Globe des échanges (globe.gl) : arcs, pays teintés selon leur solde, détroits et canaux. */
/* global ISO_NUM */
import { COLORS, RISK_COLORS, calme, fmtMd, nomPays, srcLabel } from "../lib/donnees.js";
import { MONDE, esc, mobile, modeste } from "./commun.js";

export function globeFlux(el, tip, { CHOKES, choisir, choisirDetroit, vider, pret }) {
  /* S : ce que la page demande d'afficher */
  const S = { arcs: null, T: { idx: {} }, sources: new Set(), balMax: 180, rien: "", selected: null, hover: null, hoverArc: null, choke: null, showChokes: true, balance: true, rotate: true };
  const NUM2ISO = Object.fromEntries(Object.entries(ISO_NUM).map(([a, n]) => [n, a])), marques = new Map();
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  let mouse = { x: 0, y: 0 };
  document.addEventListener("mousemove", e => { mouse = { x: e.clientX, y: e.clientY }; if (!tip.hidden) placeTip(); });
  function placeTip() {
    const w = tip.offsetWidth, h = tip.offsetHeight; let x = mouse.x + 16, y = mouse.y + 16;
    if (x + w > innerWidth - 8) x = mouse.x - w - 16;
    if (y + h > innerHeight - 8) y = mouse.y - h - 16;
    tip.style.left = x + "px"; tip.style.top = y + "px";
  }
  function showTip(html) { if (!html || matchMedia("(hover: none)").matches) { tip.hidden = true; return; } tip.innerHTML = html; tip.hidden = false; placeTip(); }
  function refreshArcs() { world.arcColor(d => arcColor(d)); }

  /* Couleur des pays : balance nette (exportateur → ambre, importateur → bleu) */
  function capColor(f) {
    const sel = f.iso && f.iso === S.selected, hov = f.iso && f.iso === S.hover;
    if (!S.balance) return sel ? "rgba(91,75,176,0.45)" : hov ? "rgba(91,75,176,0.25)" : "rgba(246,244,250,0.92)";
    const r = S.T.idx[f.iso];
    let c;
    if (!r) c = "rgba(244,241,248,0.92)";
    else {
      const net = r.exp - r.imp, t = Math.min(1, Math.log10(1 + Math.abs(net)) / Math.log10(1 + S.balMax));
      c = net >= 0 ? `rgba(240,168,118,${0.24 + 0.5 * t})` : `rgba(146,164,232,${0.24 + 0.5 * t})`;
    }
    if (sel) return net0(r) >= 0 ? "rgba(226,134,74,0.92)" : "rgba(104,126,214,0.92)";
    if (hov) return c.replace(/[\d.]+\)$/, a => Math.min(1, parseFloat(a) + 0.25) + ")");
    return c;
  }
  const net0 = r => r ? r.exp - r.imp : 0;

  function arcColor(d) {
    const c = COLORS[d.dom] || COLORS.accent, f = (S.selected || S.hover);
    if (S.hoverArc) return S.hoverArc === d ? [rgba(c, 1), rgba(c, 0.6)] : [rgba(c, 0.08), rgba(c, 0.05)];
    if (f && d.a !== f && d.b !== f) return [rgba(c, 0.05), rgba(c, 0.03)];
    return [rgba(c, 1), rgba(c, 0.45)];
  }
  const arcStroke = d => Math.min(1.5, 0.12 + 0.08 * Math.sqrt(d.v));

  /* ---------- Globe ---------- */
  const world = window.Globe({ animateIn: true })(el)
    .width(innerWidth).height(mobile ? innerHeight * 0.56 : el.parentElement.clientHeight)
    .backgroundColor("rgba(0,0,0,0)")
    .showAtmosphere(true).atmosphereColor("#b7a9ee").atmosphereAltitude(0.13)
    .showGraticules(!modeste)
    /* arcs (géométrie allégée sur les appareils modestes) */
    .arcCurveResolution(modeste ? 24 : 40).arcCircularResolution(modeste ? 3 : 4)
    .arcStartLat("startLat").arcStartLng("startLng").arcEndLat("endLat").arcEndLng("endLng")
    .arcStroke(arcStroke)
    .arcAltitudeAutoScale(0.38)
    .arcDashLength(0.42).arcDashGap(0.14)
    .arcDashInitialGap(d => d.gap)
    .arcDashAnimateTime(d => 5200 - Math.min(2600, d.v * 25))
    .arcsTransitionDuration(0)
    .onArcHover(d => {
      S.hoverArc = d || null;
      refreshArcs();
      showTip(d ? arcTip(d) : "");
    })
    .onArcClick(d => choisir(d.b === S.selected ? d.a : d.b))
    .onGlobeClick(({ lat, lng }) => {
      const f = featAt(lat, lng);
      if (f?.iso) choisir(f.iso);
      else if (S.selected || S.choke) vider();
    });

  /* Rendu : densité de pixels plafonnée (les écrans très denses n'apportent rien au globe et coûtent cher). */
  world.renderer().setPixelRatio(Math.min(devicePixelRatio || 1, modeste ? 1.25 : 1.75));

  const mat = world.globeMaterial();
  mat.color.set("#ffffff");
  if (mat.emissive) mat.emissive.set("#8592a3");
  if ("emissiveIntensity" in mat) mat.emissiveIntensity = 0.32;
  if ("shininess" in mat) mat.shininess = 2;

  /* ---------- Pays : une seule image plaquée sur le globe ----------
     Les frontières 1:50 M sont dessinées une fois dans une toile (projection équirectangulaire)
     au lieu de centaines de volumes 3D : le globe reste fluide même sur un petit téléphone.
     Une seconde toile, invisible, code chaque pays par une couleur pour savoir lequel est sous le pointeur. */
  const maxTex = world.renderer().capabilities?.maxTextureSize || 4096;
  const TW = Math.min(modeste ? 2048 : 4096, maxTex), TH = TW / 2;
  const tex = document.createElement("canvas"); tex.width = TW; tex.height = TH;
  const tctx = tex.getContext("2d");
  const IW = 2048, IH = 1024;
  let feats = [], idData = null, mapTexture = null;

  function ringsOf(geom) { return geom.type === "Polygon" ? [geom.coordinates] : geom.type === "MultiPolygon" ? geom.coordinates : []; }
  function buildPaths() {
    for (const f of feats) {
      const p = new Path2D();
      for (const poly of ringsOf(f.geometry)) for (const ring of poly) {
        let prev = null;
        ring.forEach(([lng, lat], i) => {
          const x = (lng + 180) / 360 * TW, y = (90 - lat) / 180 * TH;
          /* saut de l'antiméridien : on lève le crayon */
          if (!i || (prev !== null && Math.abs(lng - prev) > 180)) p.moveTo(x, y); else p.lineTo(x, y);
          prev = lng;
        });
        p.closePath();
      }
      f.path = p;
    }
  }
  function buildIds() {
    const c = document.createElement("canvas"); c.width = IW; c.height = IH;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.scale(IW / TW, IH / TH);
    feats.forEach((f, i) => { const n = i + 1; x.fillStyle = `rgb(${n & 255},${n >> 8},0)`; x.fill(f.path, "evenodd"); });
    idData = x.getImageData(0, 0, IW, IH).data;
  }
  function featAt(lat, lng) {
    if (!idData || lat == null) return null;
    const px = Math.min(IW - 1, Math.max(0, Math.floor((lng + 180) / 360 * IW)));
    const py = Math.min(IH - 1, Math.max(0, Math.floor((90 - lat) / 180 * IH)));
    const o = (py * IW + px) * 4, n = idData[o] + (idData[o + 1] << 8);
    return n ? feats[n - 1] || null : null;
  }
  let paintQueued = false;
  function paintMap() {
    if (paintQueued) return;
    paintQueued = true;
    requestAnimationFrame(() => {
      paintQueued = false;
      if (!feats.length) return;
      const lw = TW / 2600;
      tctx.fillStyle = "#dde9f1"; tctx.fillRect(0, 0, TW, TH);
      for (const f of feats) { tctx.fillStyle = "#f6f4fa"; tctx.fill(f.path, "evenodd"); tctx.fillStyle = capColor(f); tctx.fill(f.path, "evenodd"); }
      tctx.lineJoin = "round"; tctx.strokeStyle = "rgba(52,44,96,0.6)"; tctx.lineWidth = lw;
      for (const f of feats) tctx.stroke(f.path);
      const focus = [S.selected].filter(Boolean);
      tctx.strokeStyle = "rgba(34,31,58,0.95)"; tctx.lineWidth = lw * 2.4;
      for (const f of feats) if (focus.includes(f.iso)) tctx.stroke(f.path);
      if (mapTexture) mapTexture.needsUpdate = true;
    });
  }
  /* La texture du globe est créée par globe.gl à partir d'une image minuscule, puis on lui donne la toile. */
  function attachTexture() {
    world.globeImageUrl("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=");
    const wait = () => {
      const m = world.globeMaterial().map;
      if (!m || !m.image || !m.image.width) return requestAnimationFrame(wait);
      m.dispose();   /* la place réservée pour l'image de 1 pixel est libérée avant d'envoyer la carte */
      m.image = tex;
      m.anisotropy = Math.min(modeste ? 2 : 8, world.renderer().capabilities.getMaxAnisotropy?.() || 1);
      m.needsUpdate = true;
      mapTexture = m;
      mat.needsUpdate = true;
    };
    wait();
  }

  /* Survol des pays : coordonnées du pointeur sur le globe, une fois par image au plus. */
  let hoverQueued = false, lastPt = null;
  el.addEventListener("pointermove", e => {
    if (e.pointerType === "touch") return;
    lastPt = e;
    if (hoverQueued) return;
    hoverQueued = true;
    requestAnimationFrame(() => {
      hoverQueued = false;
      const r = el.getBoundingClientRect();
      const c = world.toGlobeCoords(lastPt.clientX - r.left, lastPt.clientY - r.top);
      const f = c && !S.hoverArc ? featAt(c.lat, c.lng) : null;
      const iso = f?.iso || null;
      if (iso === S.hover) return;
      S.hover = iso;
      el.style.cursor = iso ? "pointer" : "";
      refreshArcs();   /* la carte n'est pas redessinée au survol : seule la sélection la modifie */
      if (!S.hoverArc) showTip(f ? polygonTip(f) : "");
    });
  });

  const controls = world.controls();
  controls.autoRotate = S.rotate;
  controls.autoRotateSpeed = calme ? 0.2 : 0.35;   /* plus lente si le système demande moins d'animations */
  controls.enableDamping = true;
  controls.maxDistance = 700;
  /* au doigt : glisser de côté tourne le globe, de haut en bas fait défiler la page, pincer zoome */
  if (mobile) world.renderer().domElement.style.touchAction = "pan-y";

  /* Zoom borné : le disque du globe ne doit jamais passer sous les panneaux, la barre du haut
     ni le bandeau d'actualités. On mesure la place libre autour du centre du globe et on en
     déduit la distance minimale de la caméra (rayon apparent d'une sphère en perspective). */
  const R = world.getGlobeRadius();
  let minAlt = 0.3;
  function fitZoom() {
    const g = el.getBoundingClientRect();
    const cx = g.left + g.width / 2, cy = g.top + g.height / 2;
    let room = Math.min(g.width, g.height) / 2;
    if (!mobile) {
      const box = sel => document.querySelector(sel)?.getBoundingClientRect();
      const L = box(".hud-left"), Rt = box(".hud-right"), T = box(".haut"), B = box(".thread");
      if (L?.width) room = Math.min(room, cx - L.right);
      if (Rt?.width) room = Math.min(room, Rt.left - cx);
      if (T?.height) room = Math.min(room, cy - T.bottom);
      if (B?.height) room = Math.min(room, B.top - cy);
    }
    room = Math.max(60, room - 14);
    const cam = world.camera(), f = (g.height / 2) / Math.tan(cam.fov * Math.PI / 360);
    const dist = R / Math.sin(Math.atan(room / f));
    controls.minDistance = Math.min(dist, controls.maxDistance);
    minAlt = controls.minDistance / R - 1;
  }
  const alt = a => Math.max(a, minAlt);
  fitZoom();
  const vueDepart = () => ({ lat: 28, altitude: alt(mobile ? 2.6 : 2.4) });
  world.pointOfView({ ...vueDepart(), lng: 30 });

  /* Le globe ne calcule plus rien quand il est hors de l'écran (lecture du bulletin) ou l'onglet masqué. */
  let onScreen = true;
  const syncAnim = () => (onScreen && !document.hidden ? world.resumeAnimation() : world.pauseAnimation());
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; syncAnim(); }, { threshold: 0.02 }).observe(el);
  document.addEventListener("visibilitychange", syncAnim);

  addEventListener("resize", () => { world.width(innerWidth).height(mobile ? innerHeight * 0.56 : el.parentElement.clientHeight); fitZoom(); });
  el.addEventListener("mouseleave", () => showTip(""));

  /* Détroits et canaux : losanges HTML + anneaux pour les plus exposés */
  function drawChokes() {
    const on = S.showChokes && CHOKES.length;
    world
      .htmlElementsData(on ? CHOKES : [])
      .htmlLat("lat").htmlLng("lon").htmlAltitude(0.012)
      .htmlElement(d => {
        if (marques.has(d)) return marques.get(d);
        const wrap = document.createElement("div");
        const e = document.createElement("div");
        wrap.append(e);
        e.className = "choke"; marques.set(d, wrap);
        e.style.setProperty("--rc", RISK_COLORS[(d.risque || 3) - 1]);
        e.setAttribute("role", "button");
        e.setAttribute("aria-label", d.nom);
        e.tabIndex = 0;
        e.addEventListener("mouseenter", () => showTip(`<b>${esc(d.nom)}</b><br><span class="faint">${esc(d.flux || "")}</span>`));
        e.addEventListener("mouseleave", () => showTip(""));
        e.addEventListener("click", ev => { ev.stopPropagation(); choisirDetroit(d); });
        e.addEventListener("keydown", ev => { if (ev.key === "Enter") choisirDetroit(d); });
        return wrap;
      });
    if (typeof world.htmlElementVisibilityModifier === "function")
      world.htmlElementVisibilityModifier((e, v) => { e.style.opacity = v ? 1 : 0; e.style.visibility = v ? "" : "hidden"; /* derrière le globe : ni visible, ni atteint au clavier */ e.firstChild && (e.firstChild.style.pointerEvents = v ? "auto" : "none"); });

    world
      .ringsData(on ? CHOKES.filter(d => d.risque >= 4) : [])
      .ringLat("lat").ringLng("lon").ringAltitude(0.004)
      .ringColor(d => t => rgba(RISK_COLORS[d.risque - 1], 0.7 * (1 - t)))
      .ringMaxRadius(3.2).ringPropagationSpeed(1.6).ringRepeatPeriod(1800);
  }

  function polygonTip(f) {
    const r = S.T.idx[f.iso], name = f.iso ? nomPays(f.iso) : f.properties.name;
    if (!r) return `<b>${esc(name)}</b><br><span class="faint">${S.rien}</span>`;
    const net = r.exp - r.imp;
    return `<b>${esc(name)}</b><br>
      Exportations <span class="num">${fmtMd(r.exp)}</span><br>
      Importations <span class="num">${fmtMd(r.imp)}</span><br>
      <span class="faint">Solde ${net >= 0 ? "exportateur" : "importateur"} : ${fmtMd(Math.abs(net))}</span>`;
  }
  function arcTip(d) {
    const parts = Object.entries(d.parts).filter(([k]) => S.sources.has(k)).sort((a, b) => b[1] - a[1]);
    return `<b>${esc(nomPays(d.a))} → ${esc(nomPays(d.b))}</b> <span class="num">${fmtMd(d.v)}</span><br>` +
      parts.map(([k, v]) => `${esc(srcLabel(k))} <span class="faint">${fmtMd(v)}</span>`).join("<br>") +
      (d.info ? `<br><span class="faint small">${d.info.an} · ${d.info.base === "X" ? "déclaré par l’exportateur (miroir)" : "déclaré par l’importateur"}</span>` : "");
  }


  fetch(MONDE).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(topo => {
    feats = window.topojson.feature(topo, topo.objects.countries).features.filter(f => f.properties.name !== "Antarctica");
    feats.forEach(f => { f.iso = NUM2ISO[f.id] || null; });
    buildPaths(); buildIds(); attachTexture(); paintMap(); pret("pret");
  }).catch(e => { console.warn("Fond de carte indisponible", e); pret("carte"); });
  drawChokes();

  return {
    regler(n) {
      const arcs = n.arcs !== S.arcs, det = n.showChokes !== S.showChokes; Object.assign(S, n); if (arcs) S.hoverArc = null;
      if (arcs) world.arcsData(S.arcs);
      if (det) drawChokes();
      marques.forEach((w, d) => w.firstChild.classList.toggle("on", d === S.choke));
      controls.autoRotate = S.rotate; refreshArcs(); paintMap();
    },
    viser: (lat, lng, a, m) => world.pointOfView({ lat, lng, altitude: alt(mobile ? m : a) }, 1100),
    depart: () => world.pointOfView(vueDepart(), 1100),
    /* la sphère (ou un arc survolé) est-elle sous ce clic ? */
    touche: e => { const r = el.getBoundingClientRect(); return !!S.hoverArc || !!world.toGlobeCoords(e.clientX - r.left, e.clientY - r.top); },
    rayon: () => { const c = world.camera(), D = c.position.length(); return el.clientHeight / 2 / Math.tan(c.fov * Math.PI / 360) * R / Math.sqrt(D * D - R * R); }, rot: () => controls.autoRotate, vue: () => world.pointOfView()
  };
}
