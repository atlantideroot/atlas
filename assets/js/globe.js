/* =====================================================================
   Accueil — globe interactif des flux énergétiques (globe.gl)
   ===================================================================== */
(function () {
  chrome("home");
  /* Rotation : active à l'arrivée ; si le lecteur la coupe, son choix est mémorisé. */
  function rotationVoulue() {
    try { return localStorage.getItem("atlas-rotation") !== "0"; } catch { return true; }
  }
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Détroits et canaux ; les autres points critiques sont sur leur propre page */
  const CHOKES = [...(typeof POINTS_CRITIQUES !== "undefined" ? POINTS_CRITIQUES : []), ...(typeof DETROITS_AUTRES !== "undefined" ? DETROITS_AUTRES : [])].filter(p => p.type === "detroit");
  const NUM2ISO = Object.fromEntries(Object.entries(ISO_NUM).map(([a, n]) => [n, a]));
  const mobile = matchMedia("(max-width: 760px)").matches;
  /* Appareils modestes : peu de cœurs ou de mémoire, ou écran tactile → réglages allégés. */
  const lowEnd = mobile || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4 || matchMedia("(pointer: coarse)").matches;

  /* ---------- Deux modes : énergie (flux.js) et matériaux critiques (flux_materiaux.js, facultatif) ----------
     Les deux jeux de données ne sont jamais additionnés : chaque mode a ses filtres, son seuil, son total. */
  const MODES = {
    energie: {
      set: fluxSet("energie"), tag: "Énergie échangée", code: "ÉN", chips: "Sources d’énergie",
      title: "Qui alimente <em>le monde</em> ?",
      lede: "Chaque arc relie un exportateur à un importateur. Son épaisseur suit la valeur échangée, sa couleur la source dominante. Toutes les sources sont additionnées.",
      none: "Aucun flux recensé pour ces sources", rankNote: "sources sélectionnées",
      th: { max: 20, step: 0.5, def: 2 }, balMax: 180, strokeK: 1
    },
    mat: {
      set: fluxSet("mat"), tag: "Matériaux critiques échangés", code: "MAT", chips: "Matériaux",
      title: "Qui fournit <em>les métaux</em> ?",
      lede: "Chaque arc relie un exportateur à un importateur de minerais, concentrés et métaux. Son épaisseur suit la valeur échangée, sa couleur le matériau dominant. Ces montants ne s’ajoutent pas à ceux de l’énergie.",
      none: "Aucun flux recensé pour ces matériaux", rankNote: "matériaux sélectionnés",
      th: { max: 5, step: 0.05, def: 0.5 }, balMax: 40, strokeK: 1
    }
  };
  const HAS_MAT = !!MODES.mat.set?.flux.length;
  const qs = new URLSearchParams(location.search);
  let mode = (qs.get("mode") === "mat" || location.hash === "#mat") && HAS_MAT ? "mat" : "energie";
  let M = MODES[mode], D = M.set;
  let HAS_FLUX = !!D && !!D.geo;
  let SRC = HAS_FLUX ? D.sources.map(s => s[0]) : [];
  const geoOf = iso => D?.geo?.[iso] || MODES.energie.set?.geo?.[iso] || MODES.mat.set?.geo?.[iso];

  /* Filtres initiaux depuis l'URL : ?src=cuivre,cobalt */
  const srcParam = (qs.get("src") || "").split(",").filter(k => SRC.includes(k));
  const state = {
    sources: new Set(srcParam.length ? srcParam : SRC), threshold: M.th.def,
    selected: null, hover: null, hoverArc: null, choke: null,
    showChokes: true, balance: true, rotate: rotationVoulue(), tab: "exp"
  };
  /* Filtres et seuil mémorisés par mode pendant la visite */
  const memo = {};
  let T = tradeIndex(null, mode);
  let arcs = [];

  /* URL : ?mode=mat&src=…#ISO */
  function syncUrl() {
    const p = new URLSearchParams();
    if (mode === "mat") p.set("mode", "mat");
    if (state.sources.size && state.sources.size < SRC.length) p.set("src", [...state.sources].join(","));
    const q = p.toString();
    history.replaceState(null, "", location.pathname + (q ? "?" + q.replace(/%2C/g, ",") : "") + (state.selected ? "#" + state.selected : ""));
    renderSerial();
  }

  /* Numéro de série de la vue : son code est le lien partageable (clic = copie). */
  const serialEl = (() => {
    const old = $("serial");
    if (!old) return null;
    const b = document.createElement("button");
    b.type = "button"; b.className = "serial"; b.id = "serial";
    old.replaceWith(b);
    b.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(location.href); flashSerial("Lien de la vue copié"); }
      catch { flashSerial("Copiez l’adresse de la page"); }
    });
    return b;
  })();
  let serialFlash = 0;
  function flashSerial(msg) {
    if (!serialEl) return;
    serialEl.querySelector(".serial-date").textContent = msg;
    clearTimeout(serialFlash); serialFlash = setTimeout(renderSerial, 1800);
  }
  function renderSerial() {
    if (!serialEl) return;
    const meta = D?.meta || {};
    const date = meta.extraction ? new Date(meta.extraction).toLocaleDateString("fr-FR") : "";
    serialEl.innerHTML = `<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M5 7 7 5M4.2 5.6 3 6.8a1.7 1.7 0 0 0 2.4 2.4L6.6 8M7.8 6.4 9 5.2A1.7 1.7 0 0 0 6.6 2.8L5.4 4" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg><span class="serial-date">${date ? `données au ${date}` : "Copier le lien"}</span>`;
    serialEl.setAttribute("aria-label", `Copier le lien de cette vue${date ? ` (données au ${date})` : ""}`);
    serialEl.title = "Copier le lien de cette vue";
  }

  /* ---------- Utilitaires ---------- */
  const rgba = (hex, a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
  };
  const focusIso = () => state.selected || state.hover;
  const tip = $("tip");
  let mouse = { x: 0, y: 0 };
  document.addEventListener("mousemove", e => {
    mouse = { x: e.clientX, y: e.clientY };
    if (!tip.hidden) placeTip();
  });
  function placeTip() {
    const w = tip.offsetWidth, h = tip.offsetHeight;
    let x = mouse.x + 16, y = mouse.y + 16;
    if (x + w > innerWidth - 8) x = mouse.x - w - 16;
    if (y + h > innerHeight - 8) y = mouse.y - h - 16;
    tip.style.left = x + "px"; tip.style.top = y + "px";
  }
  function showTip(html) {
    if (!html || matchMedia("(hover: none)").matches) { tip.hidden = true; return; }
    tip.innerHTML = html; tip.hidden = false; placeTip();
  }

  /* ---------- Données dérivées ---------- */
  function buildArcs() {
    if (!HAS_FLUX) return [];
    const srcs = [...state.sources];
    return D.flux.map(([a, b, p, info]) => {
      const v = flowTotal(p, srcs), A = geoOf(a), B = geoOf(b);
      if (!v || v < state.threshold || !A || !B) return null;
      return { a, b, v, info, parts: p, dom: dominant(p, srcs), startLat: A[1], startLng: A[2], endLat: B[1], endLng: B[2], gap: Math.random() };
    }).filter(Boolean).sort((x, y) => x.v - y.v);
  }

  /* Couleur des pays : balance nette (exportateur → ambre, importateur → bleu) */
  function capColor(f) {
    const sel = f.iso && f.iso === state.selected, hov = f.iso && f.iso === state.hover;
    if (!state.balance) return sel ? "rgba(200,241,105,0.55)" : hov ? "rgba(200,241,105,0.3)" : "rgba(38,104,99,1)";
    const r = T.idx[f.iso];
    let c;
    if (!r) c = "rgba(38,104,99,0.92)";
    else {
      const net = r.exp - r.imp, t = Math.min(1, Math.log10(1 + Math.abs(net)) / Math.log10(1 + M.balMax));
      c = net >= 0 ? `rgba(255,164,84,${0.12 + 0.62 * t})` : `rgba(112,160,255,${0.12 + 0.6 * t})`;
    }
    if (sel) return net0(r) >= 0 ? "rgba(255,178,107,1)" : "rgba(147,184,255,1)";
    if (hov) return c.replace(/[\d.]+\)$/, a => Math.min(1, parseFloat(a) + 0.25) + ")");
    return c;
  }
  const net0 = r => r ? r.exp - r.imp : 0;

  /* mêmes teintes que sur les pages claires, éclaircies pour l'eau sombre */
  const vif = hex => { const n = parseInt(hex.slice(1), 16); return "#" + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v + (255 - v) * .34).toString(16).padStart(2, "0")).join(""); };
  function arcColor(d) {
    const c = vif(COLORS[d.dom] || COLORS.accent), f = focusIso();
    if (state.hoverArc) return state.hoverArc === d ? [rgba(c, 1), rgba(c, 0.6)] : [rgba(c, 0.08), rgba(c, 0.05)];
    if (f && d.a !== f && d.b !== f) return [rgba(c, 0.05), rgba(c, 0.03)];
    return [rgba(c, 1), rgba(c, 0.45)];
  }
  const arcStroke = d => Math.min(1.5, 0.12 + 0.08 * Math.sqrt(d.v * M.strokeK));

  /* ---------- Globe ---------- */
  const el = $("globe");
  const world = Globe({ animateIn: true })(el)
    .width(innerWidth).height(mobile ? innerHeight * 0.56 : el.parentElement.clientHeight)
    .backgroundColor("rgba(0,0,0,0)")
    .showAtmosphere(true).atmosphereColor("#7fe6c6").atmosphereAltitude(0.13)
    .showGraticules(!lowEnd)
    /* arcs (géométrie allégée sur les appareils modestes) */
    .arcCurveResolution(lowEnd ? 24 : 40).arcCircularResolution(lowEnd ? 3 : 4)
    .arcStartLat("startLat").arcStartLng("startLng").arcEndLat("endLat").arcEndLng("endLng")
    .arcStroke(arcStroke)
    .arcAltitudeAutoScale(0.38)
    .arcDashLength(0.42).arcDashGap(0.14)
    .arcDashInitialGap(d => d.gap)
    .arcDashAnimateTime(d => 5200 - Math.min(2600, d.v * M.strokeK * 25))
    .arcsTransitionDuration(0)
    .onArcHover(d => {
      state.hoverArc = d || null;
      refreshArcs();
      showTip(d ? arcTip(d) : "");
    })
    .onArcClick(d => select(d.b === state.selected ? d.a : d.b))
    .onGlobeClick(({ lat, lng }) => {
      const f = featAt(lat, lng);
      if (f?.iso) select(f.iso);
      else if (state.selected || state.choke) clearSelection();
    });

  /* Rendu : densité de pixels plafonnée (les écrans très denses n'apportent rien au globe et coûtent cher). */
  world.renderer().setPixelRatio(Math.min(devicePixelRatio || 1, lowEnd ? 1.25 : 1.75));

  const mat = world.globeMaterial();
  mat.color.set("#ffffff");
  if (mat.emissive) mat.emissive.set("#0b4a48");
  if ("emissiveIntensity" in mat) mat.emissiveIntensity = 0.5;
  if ("shininess" in mat) mat.shininess = 2;

  /* ---------- Pays : une seule image plaquée sur le globe ----------
     Les frontières 1:50 M sont dessinées une fois dans une toile (projection équirectangulaire)
     au lieu de centaines de volumes 3D : le globe reste fluide même sur un petit téléphone.
     Une seconde toile, invisible, code chaque pays par une couleur pour savoir lequel est sous le pointeur. */
  const maxTex = world.renderer().capabilities?.maxTextureSize || 4096;
  const TW = Math.min(lowEnd ? 2048 : 4096, maxTex), TH = TW / 2;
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
      tctx.fillStyle = "#0a4349"; tctx.fillRect(0, 0, TW, TH);
      for (const f of feats) { tctx.fillStyle = "#26655f"; tctx.fill(f.path, "evenodd"); tctx.fillStyle = capColor(f); tctx.fill(f.path, "evenodd"); }
      tctx.lineJoin = "round"; tctx.strokeStyle = "rgba(4,34,36,0.85)"; tctx.lineWidth = lw;
      for (const f of feats) tctx.stroke(f.path);
      const focus = [state.selected].filter(Boolean);
      tctx.strokeStyle = "#e6ffb0"; tctx.lineWidth = lw * 2.4;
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
      m.anisotropy = Math.min(lowEnd ? 2 : 8, world.renderer().capabilities.getMaxAnisotropy?.() || 1);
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
      const f = c && !state.hoverArc ? featAt(c.lat, c.lng) : null;
      const iso = f?.iso || null;
      if (iso === state.hover) return;
      state.hover = iso;
      el.style.cursor = iso ? "pointer" : "";
      refreshArcs();   /* la carte n'est pas redessinée au survol : seule la sélection la modifie */
      if (!state.hoverArc) showTip(f ? polygonTip(f) : "");
    });
  });

  const controls = world.controls();
  controls.autoRotate = state.rotate;
  $("tRotate").checked = state.rotate;   /* la case reflète toujours l'état réel */
  controls.autoRotateSpeed = reduceMotion ? 0.2 : 0.35;   /* plus lente si le système demande moins d'animations */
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
      const L = box(".hud-left"), Rt = box(".hud-right"), T = box(".topbar"), B = box(".thread");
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

  addEventListener("resize", () => { world.width(innerWidth).height(mobile ? innerHeight * 0.56 : $("globe").parentElement.clientHeight); drawUnderprint(); fitZoom(); });
  el.addEventListener("pointerdown", () => $("hint").classList.add("gone"), { once: true });
  el.addEventListener("mouseleave", () => showTip(""));

  /* Détroits et canaux : losanges HTML + anneaux pour les plus exposés */
  function drawChokes() {
    const on = state.showChokes && CHOKES.length;
    world
      .htmlElementsData(on ? CHOKES : [])
      .htmlLat("lat").htmlLng("lon").htmlAltitude(0.012)
      .htmlElement(d => {
        const wrap = document.createElement("div");
        const e = document.createElement("div");
        wrap.append(e);
        e.className = "choke" + (state.choke === d ? " on" : "");
        e.style.setProperty("--rc", RISK_COLORS[(d.risque || 3) - 1]);
        e.setAttribute("role", "button");
        e.setAttribute("aria-label", d.nom);
        e.tabIndex = 0;
        e.addEventListener("mouseenter", () => showTip(`<b>${esc(d.nom)}</b><br><span class="faint">${esc(d.flux || "")}</span>`));
        e.addEventListener("mouseleave", () => showTip(""));
        e.addEventListener("click", ev => { ev.stopPropagation(); selectChoke(d); });
        e.addEventListener("keydown", ev => { if (ev.key === "Enter") selectChoke(d); });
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

  /* ---------- Rafraîchissements ---------- */
  function refreshArcs() { world.arcColor(d => arcColor(d)); }
  function refreshPolys() { paintMap(); }
  function refreshFocus() { refreshArcs(); refreshPolys(); }
  function refreshData() {
    T = tradeIndex([...state.sources], mode);
    arcs = buildArcs();
    world.arcsData(arcs);
    refreshFocus();
    const shown = new Set(arcs.flatMap(d => [d.a, d.b]));
    $("kTotal").textContent = fmtMd(T.total);
    $("kFlows").textContent = fmt(arcs.length, 0);
    $("kCountries").textContent = fmt(shown.size, 0);
    renderRight();
  }

  /* ---------- Infobulles ---------- */
  function polygonTip(f) {
    const r = T.idx[f.iso], name = f.iso ? nomPays(f.iso) : f.properties.name;
    if (!r) return `<b>${esc(name)}</b><br><span class="faint">${M.none}</span>`;
    const net = r.exp - r.imp;
    return `<b>${esc(name)}</b><br>
      Exportations <span class="num">${fmtMd(r.exp)}</span><br>
      Importations <span class="num">${fmtMd(r.imp)}</span><br>
      <span class="faint">Solde ${net >= 0 ? "exportateur" : "importateur"} : ${fmtMd(Math.abs(net))}</span>`;
  }
  function arcTip(d) {
    const parts = Object.entries(d.parts).filter(([k]) => state.sources.has(k)).sort((a, b) => b[1] - a[1]);
    return `<b>${esc(nomPays(d.a))} → ${esc(nomPays(d.b))}</b> <span class="num">${fmtMd(d.v)}</span><br>` +
      parts.map(([k, v]) => `${esc(srcLabel(k))} <span class="faint">${fmtMd(v)}</span>`).join("<br>") +
      (d.info ? `<br><span class="faint small">${d.info.an} · ${d.info.base === "X" ? "déclaré par l’exportateur (miroir)" : "déclaré par l’importateur"}</span>` : "");
  }

  /* ---------- Sélection ---------- */
  function select(iso, fly = true) {
    state.selected = iso; state.choke = null;
    setRotate(false);
    const g = geoOf(iso);
    if (fly && g) world.pointOfView({ lat: g[1], lng: g[2], altitude: alt(mobile ? 2.8 : 1.9) }, 1100);
    syncUrl();
    refreshFocus(); drawChokes(); renderRight();
  }
  function selectChoke(d) {
    state.choke = d; state.selected = null;
    setRotate(false);
    world.pointOfView({ lat: d.lat, lng: d.lon, altitude: alt(mobile ? 2.6 : 1.6) }, 1100);
    syncUrl();
    refreshFocus(); drawChokes(); renderRight();
  }
  function clearSelection() {
    /* on quitte une sélection : zoom d'origine et reprise de la rotation, sauf si le lecteur l'a coupée lui-même */
    if (state.selected || state.choke) { world.pointOfView(vueDepart(), 1100); setRotate(rotationVoulue()); }
    state.selected = null; state.choke = null;
    syncUrl();
    refreshFocus(); drawChokes(); renderRight();
  }
  function setRotate(on) {
    state.rotate = on; controls.autoRotate = on; $("tRotate").checked = on;
  }

  /* ---------- Panneau droit ---------- */
  const right = $("rightBody");
  function renderRight() {
    if (state.choke) return renderChoke(state.choke);
    if (state.selected) return renderCountry(state.selected);
    renderRanking();
  }

  function renderRanking() {
    if (!HAS_FLUX) { right.innerHTML = `<p class="empty">Données de flux indisponibles (${mode === "mat" ? "assets/data/flux_materiaux.js" : "assets/data/flux.js"}).</p>`; return; }
    const key = state.tab === "exp" ? "exp" : "imp";
    const rows = Object.values(T.idx).filter(r => r[key] > 0).sort((a, b) => b[key] - a[key]).slice(0, 15);
    const max = rows[0]?.[key] || 1, color = key === "exp" ? COLORS.export : COLORS.import;
    /* Reclassement sur place : chaque pays glisse vers son nouveau rang, un montant changé reste marqué. */
    const before = {};
    right.querySelectorAll(".rank [data-iso]").forEach(b => { before[b.dataset.iso] = { y: b.getBoundingClientRect().top, v: b.dataset.v }; });
    right.innerHTML = `
      <div class="tabs2" role="tablist">
        <button role="tab" data-tab="exp" aria-selected="${state.tab === "exp"}">Exportateurs</button>
        <button role="tab" data-tab="imp" aria-selected="${state.tab === "imp"}">Importateurs</button>
      </div>
      <ol class="rank">${rows.map((r, i) => `
        <li><button data-iso="${r.iso}" data-v="${r[key].toFixed(3)}">
          <span class="i">${String(i + 1).padStart(2, "0")}</span>
          <span class="n">${esc(nomPays(r.iso))}</span>
          <span class="v">${fmtMd(r[key])}</span>
          <span class="track"><i style="width:${(100 * r[key] / max).toFixed(1)}%;--c:${color}"></i></span>
        </button></li>`).join("")}
      </ol>
      <p class="faint small" style="margin:14px 4px 0">Valeur ${D.meta.annee ?? ""}, ${M.rankNote}. <a href="pays.html">Tous les pays →</a></p>`;
    if (!Object.keys(before).length) return;
    right.querySelectorAll(".rank [data-iso]").forEach(b => {
      const o = before[b.dataset.iso];
      if (o && o.v !== b.dataset.v) { b.classList.add("chg"); requestAnimationFrame(() => setTimeout(() => b.classList.remove("chg"), 1400)); }
      if (reduceMotion) return;
      const dy = o ? o.y - b.getBoundingClientRect().top : 14;
      if (dy) b.animate([{ transform: `translateY(${dy}px)`, opacity: o ? 1 : 0 }, { transform: "none", opacity: 1 }], { duration: 480, easing: "cubic-bezier(.16,1,.3,1)" });
    });
  }

  function renderCountry(iso) {
    const r = T.idx[iso] || { exp: 0, imp: 0, expBy: {}, impBy: {}, toP: {}, fromP: {} };
    const net = r.exp - r.imp, prof = hasProfil(iso) ? PROFILS[iso] : null;
    const pct = o => { const s = Object.values(o).reduce((a, b) => a + b, 0) || 1; return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, 100 * v / s])); };
    const partners = (o, color) => {
      const rows = Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 6);
      return rows.length ? barsHtml(rows.map(([p, v]) => ({ label: nomPays(p), value: v, href: "#" + p, color, display: fmtMd(v) }))) : `<p class="faint small">Aucun flux recensé.</p>`;
    };
    right.innerHTML = `<div class="detail reveal">
      <div class="detail-head"><h2>${esc(nomPays(iso))}</h2><button class="close" id="closeDetail" aria-label="Fermer">×</button></div>
      <p class="detail-sub">${esc(geoOf(iso)?.[3] || "")} ${r.exp + r.imp ? `· <span class="net ${net >= 0 ? "exp" : "imp"}">${net >= 0 ? "▲ Exportateur net" : "▼ Importateur net"} ${fmtMd(Math.abs(net))}</span>` : ""}</p>
      <div class="mini-kpis">
        <div class="e"><b>${fmtMd(r.exp)}</b><span>Exportations</span></div>
        <div class="m"><b>${fmtMd(r.imp)}</b><span>Importations</span></div>
      </div>
      ${r.exp ? `<div class="sub-title">Exportations par ${mode === "mat" ? "matériau" : "source"}</div>${stackHtml(pct(r.expBy), { trade: true })}` : ""}
      ${r.imp ? `<div class="sub-title">Importations par ${mode === "mat" ? "matériau" : "source"}</div>${stackHtml(pct(r.impBy), { trade: true })}` : ""}
      ${!r.exp && !r.imp ? `<p class="faint small">${M.none}.</p>` : ""}
      ${r.exp ? `<div class="sub-title">Principales destinations</div>${partners(r.toP, COLORS.export)}` : ""}
      ${r.imp ? `<div class="sub-title">Principaux fournisseurs</div>${partners(r.fromP, COLORS.import)}` : ""}
      ${prof ? `<p class="desc">${esc(prof.resume)}</p>` : ""}
      ${prof || r.exp + r.imp ? `<a class="btn" href="${paysUrl(iso)}">${prof ? "Profil énergétique complet" : "Fiche pays"} →</a>` : ""}
    </div>`;
    $("closeDetail").onclick = clearSelection;
  }

  function renderChoke(d) {
    right.innerHTML = `<div class="detail reveal">
      <div class="detail-head"><h2>${esc(d.nom)}</h2><button class="close" id="closeDetail" aria-label="Fermer">×</button></div>
      <p class="detail-sub"><span class="tag">Détroit ou canal</span> &nbsp;Risque ${riskHtml(d.risque || 3)}</p>
      ${d.flux ? `<div class="mini-kpis"><div style="grid-column:1/3"><b style="font-size:14px;color:var(--accent)">${esc(d.flux)}</b><span>Flux transitant</span></div></div>` : ""}
      <p class="desc">${esc(d.resume || "")}</p>
      ${(d.sources || []).length ? `<div class="sub-title">Sources</div><ul class="sources-list">${d.sources.map(s => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}
      <a class="btn ghost" href="points-critiques.html#${d.nom.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}">Voir dans Points critiques →</a>
    </div>`;
    $("closeDetail").onclick = clearSelection;
  }

  right.addEventListener("click", e => {
    const t = e.target.closest("[data-tab]");
    if (t) { state.tab = t.dataset.tab; renderRanking(); return; }
    const b = e.target.closest("[data-iso]");
    if (b) { select(b.dataset.iso); return; }
    const a = e.target.closest('a[href^="#"]');
    if (a && a.getAttribute("href").length === 4) { e.preventDefault(); select(a.getAttribute("href").slice(1)); }
  });

  /* ---------- Panneau gauche : filtres ---------- */
  function renderChips() {
    $("srcChips").classList.toggle("compact", mode === "mat");
    $("srcChips").innerHTML = SRC.map(k => `<button class="chip" data-src="${esc(k)}" aria-pressed="${state.sources.has(k)}" style="--c:${COLORS[k] || COLORS.accent}"><span class="dot"></span>${esc(srcLabel(k))}</button>`).join("");
  }
  $("srcChips").addEventListener("click", e => {
    const b = e.target.closest("[data-src]"); if (!b) return;
    const k = b.dataset.src;
    if (state.sources.size === SRC.length) state.sources = new Set([k]);   // tout sélectionné → isoler
    else state.sources.has(k) ? state.sources.delete(k) : state.sources.add(k);
    if (!state.sources.size) state.sources = new Set(SRC);
    renderChips(); refreshData(); syncUrl();
  });
  $("allSrc").onclick = () => { state.sources = new Set(SRC); renderChips(); refreshData(); syncUrl(); };

  const th = $("threshold");
  th.addEventListener("input", () => {
    state.threshold = +th.value;
    $("thVal").textContent = thLabel();
    refreshData();
  });
  $("tChoke").onchange = e => { state.showChokes = e.target.checked; drawChokes(); };
  $("tBalance").onchange = e => { state.balance = e.target.checked; refreshPolys(); };
  $("tRotate").onchange = e => {
    setRotate(e.target.checked);
    try { localStorage.setItem("atlas-rotation", e.target.checked ? "1" : "0"); } catch { /* navigation privée */ }
  };

  const cl = $("collapseLeft");
  const setLeft = open => { cl.setAttribute("aria-expanded", open); $("leftBody").hidden = !open; };
  cl.onclick = () => setLeft(cl.getAttribute("aria-expanded") !== "true");
  if (mobile) {
    setLeft(false);
    /* Sur téléphone, la recherche (action principale) remonte sous l'accroche. */
    $("hudLeft").querySelector(".pitch").after(document.querySelector(".search-wrap"));
  }

  /* Recherche (liste des pays du mode courant) */
  let names = [];
  function renderSearchList() {
    names = HAS_FLUX ? Object.keys(D.geo).map(iso => [nomPays(iso), iso]).sort((a, b) => a[0].localeCompare(b[0], "fr")) : [];
    $("paysList").innerHTML = names.map(([n]) => `<option value="${esc(n)}">`).join("");
  }
  {
    const find = v => {
      const q = v.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
      if (!q) return null;
      const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
      return (names.find(([n]) => norm(n) === q) || names.find(([n]) => norm(n).startsWith(q)) || names.find(([n, i]) => i.toLowerCase() === q))?.[1];
    };
    const s = $("search");
    s.addEventListener("change", () => { const iso = find(s.value); if (iso) { select(iso); s.value = ""; s.blur(); } });
    s.addEventListener("keydown", e => { if (e.key === "Enter") { const iso = find(s.value); if (iso) { select(iso); s.value = ""; s.blur(); } } });
  }
  addEventListener("keydown", e => { if (e.key === "Escape") clearSelection(); });

  /* Un clic n'importe où désélectionne, sauf sur une commande, un lien ou le panneau de droite (la fiche en cours de lecture) */
  let appui = [0, 0];
  addEventListener("pointerdown", e => { appui = [e.clientX, e.clientY]; }, true);
  addEventListener("click", e => {
    const { selected, choke } = state;
    if (!selected && !choke || Math.hypot(e.clientX - appui[0], e.clientY - appui[1]) > 6) return;   // rien de choisi, ou glissement
    if (e.composedPath().some(n => n.matches?.("a, button, input, select, label, [role=button], .hud-right"))) return;
    if (el.contains(e.target)) {   // sur la sphère, onGlobeClick s'en charge ; ici, seulement le vide autour
      const r = el.getBoundingClientRect();
      if (state.hoverArc || world.toGlobeCoords(e.clientX - r.left, e.clientY - r.top)) return;
    }
    setTimeout(() => { if (state.selected === selected && state.choke === choke) clearSelection(); }, 60);   // un arc touché au doigt a pu changer la sélection
  });

  /* ---------- Bascule Énergie / Matériaux ---------- */
  function thLabel() { return state.threshold ? `${fmt(state.threshold, state.threshold < 1 ? 2 : 1)} Md$` : "Aucun"; }
  function applyModeUi() {
    $("yearTag").textContent = HAS_FLUX && D.meta.annee ? `${M.tag} en ${D.meta.annee}` : M.tag;
    $("hudLede").textContent = M.lede;
    $("chipsLabel").textContent = M.chips;
    th.max = M.th.max; th.step = M.th.step; th.value = state.threshold;
    th.setAttribute("aria-label", `Seuil minimal par flux, en milliards de dollars (0 à ${fmt(M.th.max)})`);
    $("thVal").textContent = thLabel();
    $("globe").setAttribute("aria-label", mode === "mat" ? "Globe interactif des flux de matériaux critiques entre pays" : "Globe interactif des flux d’énergie entre pays");
    $("modeSwitch").querySelectorAll("[data-mode]").forEach(b => b.setAttribute("aria-checked", b.dataset.mode === mode));
    document.body.classList.toggle("mode-mat", mode === "mat");
    renderChips(); renderSearchList(); renderSerial();
  }
  function setMode(m) {
    if (m === mode || !MODES[m]?.set) return;
    memo[mode] = { sources: state.sources, threshold: state.threshold };
    mode = m; M = MODES[m]; D = M.set;
    HAS_FLUX = !!D && !!D.geo;
    SRC = HAS_FLUX ? D.sources.map(s => s[0]) : [];
    state.sources = memo[m]?.sources || new Set(SRC);
    state.threshold = memo[m]?.threshold ?? M.th.def;
    state.hoverArc = null;
    applyModeUi(); refreshData(); syncUrl();
  }
  $("modeSwitch").hidden = !HAS_MAT;
  $("modeSwitch").addEventListener("click", e => { const b = e.target.closest("[data-mode]"); if (b) setMode(b.dataset.mode); });
  $("modeSwitch").addEventListener("keydown", e => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault(); setMode(mode === "mat" ? "energie" : "mat");
    $("modeSwitch").querySelector(`[data-mode="${mode}"]`)?.focus();
  });
  applyModeUi();

  /* ---------- Fond de carte ---------- */
  fetch("https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json")
    .then(r => r.json())
    .then(topo => {
      feats = topojson.feature(topo, topo.objects.countries).features.filter(f => f.properties.name !== "Antarctica");
      feats.forEach(f => { f.iso = NUM2ISO[f.id] || null; });
      buildPaths(); buildIds(); attachTexture();
      refreshData();
      drawChokes();
      const h = location.hash.slice(1);
      if (h && h !== "mat" && geoOf(h)) select(h);
      else if (h === "mat") syncUrl();
      $("loader").classList.add("done");
    })
    .catch(() => {
      $("loader").innerHTML = `<span>Fond de carte indisponible — une connexion Internet est nécessaire.</span>`;
      refreshData(); drawChokes();
    });

  /* ---------- Fond de sécurité : rosaces et micro-texte autour du globe ---------- */
  function drawUnderprint() {
    const svg = $("underprint");
    if (!svg || mobile) return;
    const w = svg.clientWidth, h = svg.clientHeight;
    if (!w || !h) return;
    const cx = w / 2, cy = h / 2, R = Math.min(h * 0.37, w * 0.3);
    const rings = [
      [R + 14, 4, 24, "ring"], [R + 24, 5, 30, "ring fine"], [R + 36, 3.5, 36, "ring"],
      [R + 50, 6, 18, "ring fine"], [R + 66, 4, 42, "ring fine"]
    ].map(([r, a, n, c]) => `<path class="${c}" d="${rosette(cx, cy, r, a, n, 1, 720)}"/>`).join("");
    const waves = [0, 1, 2, 3, 4, 5].map(i => {
      const y = h - 128 + i * 7, amp = 10 + i * 1.5;
      let d = `M0,${y}`;
      for (let x = 0; x <= w; x += 24) d += `L${x},${(y + amp * Math.sin(x / 90 + i * 0.6)).toFixed(1)}`;
      return `<path class="wave${i % 2 ? " warm" : ""}" d="${d}"/>`;
    }).join("");
    const mr = R + 82;
    const micro = "L’ATLAS · RENSEIGNEMENT EN SOURCES OUVERTES · UN COMTRADE · ÉNERGIE · MATÉRIAUX CRITIQUES · ";
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML = `${waves}${rings}
      <defs><path id="microPath" d="M${cx - mr},${cy} a${mr},${mr} 0 1,1 ${2 * mr},0 a${mr},${mr} 0 1,1 ${-2 * mr},0"/></defs>
      <text class="micro"><textPath href="#microPath">${micro.repeat(Math.ceil((2 * Math.PI * mr) / 560))}</textPath></text>`;
  }
  drawUnderprint();

  /* ---------- Fil de sécurité et dernières actualités ---------- */
  const newsDate = n => {
    const d = new Date((n.t || n.date) + (n.t ? "" : "T00:00"));
    return isNaN(d) ? "" : d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  };
  if (typeof ActusLies !== "undefined" && ActusLies.LISTE.length) {
    /* Fil illustré : les derniers articles, ceux qui ont une image d'abord */
    const l = ActusLies.LISTE, avecImg = l.filter(a => a.image);
    const choix = (avecImg.length >= 8 ? avecImg : l).slice(0, 16);
    const wsrv = u => `https://wsrv.nl/?url=${encodeURIComponent(u)}&w=180&h=120&fit=cover&output=webp&q=70`;
    const heure = a => { const h = (Date.now() - a.ts) / 36e5; return h < 24 ? `il y a ${Math.max(1, Math.round(h))} h` : newsDate(a); };
    const rail = $("threadNews");
    rail.innerHTML = choix.map(a => `<article class="tcard">
        ${a.image ? `<img src="${wsrv(a.image)}" data-o="${esc(a.image)}" alt="" width="90" height="60" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ""}
        <div><p class="tcard-src">${esc(a.source)} · ${heure(a)}</p>
        <h2><a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer" lang="${esc(a.langue || "fr")}">${esc(a.titre)}</a></h2></div>
      </article>`).join("");
    rail.addEventListener("error", e => {
      const img = e.target; if (img.tagName !== "IMG") return;
      if (!img.dataset.essai) { img.dataset.essai = 1; img.src = img.dataset.o; } else img.remove();
    }, true);
    const pas = d => rail.scrollBy({ left: d * rail.clientWidth * 0.85, behavior: reduceMotion ? "auto" : "smooth" });
    $("fhPrev").onclick = () => pas(-1); $("fhNext").onclick = () => pas(1);
    const bornes = () => { $("fhPrev").disabled = rail.scrollLeft < 8; $("fhNext").disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8; };
    rail.addEventListener("scroll", bornes, { passive: true }); bornes();
  } else {
    $("thread").hidden = true;
  }

  /* ---------- Bulletin : énergie et matériaux, côte à côte, jamais additionnés ---------- */
  function leafHtml(set) {
    const S = fluxSet(set);
    if (!S || !S.flux.length) return "";
    const T0 = tradeIndex(null, set), rows = Object.values(T0.idx);
    const top = key => rows.filter(r => r[key] > 0).sort((a, b) => b[key] - a[key]).slice(0, 5);
    const bars = (key, color) => barsHtml(top(key).map(r => ({ label: nomPays(r.iso), value: r[key], href: `#${set}:${r.iso}`, color, display: fmtMd(r[key]) })));
    const corr = S.flux.map(([a, b, p]) => ({ a, b, v: flowTotal(p), dom: dominant(p) })).sort((x, y) => y.v - x.v).slice(0, 6);
    const mix = {};
    for (const [, , p] of S.flux) for (const [k, v] of Object.entries(p)) mix[k] = (mix[k] || 0) + v;
    const pct = Object.fromEntries(Object.entries(mix).map(([k, v]) => [k, 100 * v / (T0.total || 1)]).filter(([, v]) => v >= 1));
    const isMat = set === "mat", meta = S.meta || {};
    const nPays = new Set(S.flux.flatMap(f => [f[0], f[1]])).size;
    return `<article class="leaf" style="--c:var(${isMat ? "--mode-mat" : "--mode-en"});--c-ink:${isMat ? "#17806f" : "#0b6f5c"}">
      <div class="leaf-top"><h3><span class="dot"></span>${isMat ? "Matériaux critiques" : "Énergie"}</h3>
        <a href="#${set}:" data-open="${set}">Voir sur le globe ↑</a></div>
      <p class="leaf-value">${fmtMd(T0.total)}</p>
      <p class="leaf-meta">échangés en ${esc(String(meta.annee ?? ""))} · ${fmt(S.flux.length, 0)} flux bilatéraux · ${fmt(nPays, 0)} pays${meta.extraction ? ` · données au ${new Date(meta.extraction).toLocaleDateString("fr-FR")}` : ""}</p>
      <div class="leaf-grid">
        <div><h4>Premiers exportateurs</h4>${bars("exp", COLORS.export)}</div>
        <div><h4>Premiers importateurs</h4>${bars("imp", COLORS.import)}</div>
        <div><h4>Plus gros corridors</h4><ol class="corridors">${corr.map(c => `<li style="--c:${COLORS[c.dom] || COLORS.accent}"><i></i><a href="#${set}:${c.b}" title="${esc(srcLabel(c.dom))}">${esc(nomPays(c.a))} → ${esc(nomPays(c.b))}</a><b>${fmtMd(c.v)}</b></li>`).join("")}</ol></div>
        <div><h4>${isMat ? "Matériaux dominants" : "Sources dominantes"}</h4>${stackHtml(pct, { trade: true })}</div>
      </div>
    </article>`;
  }
  /* ---------- Tuiles d'entrée ---------- */
  const slugPt = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const parRisque = [...CHOKES].sort((a, b) => b.risque - a.risque || a.nom.localeCompare(b.nom, "fr"));
  $("passages").innerHTML = parRisque.map(p => `<a href="points-critiques.html#${slugPt(p.nom)}" aria-label="${esc(p.nom)}, risque ${p.risque} sur 5" data-n="${esc(p.nom)}, risque ${p.risque} sur 5"><i style="--rc:${vif(RISK_COLORS[p.risque - 1])}"></i></a>`).join("");
  const passeL = $("passeL"), passe0 = passeL.textContent = `${CHOKES.length} détroits et canaux, du plus au moins risqué`;
  for (const [ev, on] of [["pointerover", 1], ["focusin", 1], ["pointerout", 0], ["focusout", 0]]) $("passages").addEventListener(ev, e => { passeL.textContent = on && e.target.closest("a")?.dataset.n || passe0; });
  if (typeof ActusLies !== "undefined" && ActusLies.LISTE.length) $("unes").innerHTML = ActusLies.LISTE.filter(a => a.image).slice(0, 3).map(ActusLies.carte).join("");
  else $("unes").closest(".tuile").remove();

  const ledger = $("ledger");
  ledger.innerHTML = leafHtml("energie") + leafHtml("mat");
  {
    const y = MODES.energie.set?.meta?.annee;
    if (y) $("bulletinSub").textContent = `Énergie et matériaux critiques en ${y}, d’après les déclarations douanières (UN Comtrade). Les deux totaux ne s’additionnent jamais.`;
  }
  ledger.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#energie:"], a[href^="#mat:"]');
    if (!a) return;
    e.preventDefault();
    const [set, iso] = a.getAttribute("href").slice(1).split(":");
    setMode(set);
    scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    if (iso && geoOf(iso)) select(iso); else clearSelection();
  });
})();
