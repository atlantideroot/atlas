/* =====================================================================
   Accueil — globe interactif des flux énergétiques (globe.gl)
   ===================================================================== */
(function () {
  chrome("home", { footer: false });

  const HAS_FLUX = typeof FLUX !== "undefined" && typeof PAYS_GEO !== "undefined";
  const CHOKES = typeof POINTS_CRITIQUES !== "undefined" ? POINTS_CRITIQUES : [];
  const SRC = HAS_FLUX ? FLUX_SOURCES.map(s => s[0]) : [];
  const NUM2ISO = Object.fromEntries(Object.entries(ISO_NUM).map(([a, n]) => [n, a]));
  const mobile = matchMedia("(max-width: 760px)").matches;

  const state = {
    sources: new Set(SRC), threshold: 2,
    selected: null, hover: null, hoverArc: null, choke: null,
    showChokes: true, balance: true, rotate: true, tab: "exp"
  };
  let T = tradeIndex();
  let arcs = [];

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
    return FLUX.map(([a, b, p, info]) => {
      const v = flowTotal(p, srcs), A = PAYS_GEO[a], B = PAYS_GEO[b];
      if (!v || v < state.threshold || !A || !B) return null;
      return { a, b, v, info, parts: p, dom: dominant(p, srcs), startLat: A[1], startLng: A[2], endLat: B[1], endLng: B[2], gap: Math.random() };
    }).filter(Boolean).sort((x, y) => x.v - y.v);
  }

  /* Couleur des pays : balance nette (exportateur → ambre, importateur → bleu) */
  function capColor(f) {
    const sel = f.iso && f.iso === state.selected, hov = f.iso && f.iso === state.hover;
    if (!state.balance) return sel ? "rgba(245,181,68,0.45)" : hov ? "rgba(70,95,140,0.75)" : "rgba(28,42,70,0.7)";
    const r = T.idx[f.iso];
    let c;
    if (!r) c = "rgba(24,35,58,0.72)";
    else {
      const net = r.exp - r.imp, t = Math.min(1, Math.log10(1 + Math.abs(net)) / Math.log10(1 + 180));
      c = net >= 0 ? `rgba(201,138,36,${0.14 + 0.46 * t})` : `rgba(47,111,207,${0.14 + 0.46 * t})`;
    }
    if (sel) return net0(r) >= 0 ? "rgba(255,196,90,0.78)" : "rgba(110,175,255,0.78)";
    if (hov) return c.replace(/[\d.]+\)$/, a => Math.min(1, parseFloat(a) + 0.25) + ")");
    return c;
  }
  const net0 = r => r ? r.exp - r.imp : 0;

  function arcColor(d) {
    const c = COLORS[d.dom] || COLORS.accent, f = focusIso();
    if (state.hoverArc) return state.hoverArc === d ? [rgba(c, 1), rgba(c, 0.6)] : [rgba(c, 0.08), rgba(c, 0.05)];
    if (f && d.a !== f && d.b !== f) return [rgba(c, 0.05), rgba(c, 0.03)];
    return [rgba(c, 0.95), rgba(c, 0.3)];
  }
  const arcStroke = d => Math.min(1.5, 0.12 + 0.08 * Math.sqrt(d.v));

  /* ---------- Globe ---------- */
  const el = $("globe");
  const world = Globe({ animateIn: true })(el)
    .width(innerWidth).height(mobile ? innerHeight * 0.66 : innerHeight)
    .backgroundColor("rgba(0,0,0,0)")
    .showAtmosphere(true).atmosphereColor("#4e8cff").atmosphereAltitude(0.17)
    .showGraticules(true)
    /* pays */
    .polygonSideColor(() => "rgba(8,16,32,0.6)")
    .polygonStrokeColor(() => "rgba(150,175,220,0.22)")
    .polygonAltitude(f => f.iso === state.selected ? 0.025 : f.iso === state.hover ? 0.013 : 0.006)
    .polygonsTransitionDuration(250)
    .onPolygonHover(f => {
      state.hover = f?.iso || null;
      el.style.cursor = f ? "pointer" : "";
      refreshFocus();
      showTip(f ? polygonTip(f) : "");
    })
    .onPolygonClick(f => f.iso && select(f.iso))
    /* arcs */
    .arcStartLat("startLat").arcStartLng("startLng").arcEndLat("endLat").arcEndLng("endLng")
    .arcStroke(arcStroke)
    .arcAltitudeAutoScale(0.38)
    .arcDashLength(0.42).arcDashGap(0.14)
    .arcDashInitialGap(d => d.gap)
    .arcDashAnimateTime(d => 5200 - Math.min(2600, d.v * 25))
    .arcsTransitionDuration(0)
    .onArcHover(d => {
      state.hoverArc = d || null;
      refreshArcs();
      showTip(d ? arcTip(d) : "");
    })
    .onArcClick(d => select(d.b === state.selected ? d.a : d.b))
    .onGlobeClick(() => { if (state.selected || state.choke) clearSelection(); });

  const mat = world.globeMaterial();
  mat.color.set("#0a1630");
  if (mat.emissive) mat.emissive.set("#050b1a");
  if ("shininess" in mat) mat.shininess = 6;

  const controls = world.controls();
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.35;
  controls.enableDamping = true;
  controls.minDistance = 130;
  controls.maxDistance = 700;
  world.pointOfView({ lat: 28, lng: 30, altitude: mobile ? 3.4 : 2.25 });

  addEventListener("resize", () => world.width(innerWidth).height(mobile ? innerHeight * 0.66 : innerHeight));
  el.addEventListener("pointerdown", () => $("hint").classList.add("gone"), { once: true });
  el.addEventListener("mouseleave", () => showTip(""));

  /* Points critiques : losanges HTML + anneaux pour les plus exposés + tracés des gazoducs */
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
      world.htmlElementVisibilityModifier((e, v) => { e.style.opacity = v ? 1 : 0; e.firstChild && (e.firstChild.style.pointerEvents = v ? "auto" : "none"); });

    world
      .ringsData(on ? CHOKES.filter(d => d.risque >= 4) : [])
      .ringLat("lat").ringLng("lon").ringAltitude(0.004)
      .ringColor(d => t => rgba(RISK_COLORS[d.risque - 1], 0.7 * (1 - t)))
      .ringMaxRadius(3.2).ringPropagationSpeed(1.6).ringRepeatPeriod(1800);

    const paths = on ? CHOKES.filter(d => Array.isArray(d.trace) && d.trace.length > 1) : [];
    world
      .pathsData(paths)
      .pathPoints("trace").pathPointLat(p => p[0]).pathPointLng(p => p[1]).pathPointAlt(0.008)
      .pathColor(d => state.choke === d ? ["rgba(255,107,91,1)", "rgba(255,160,120,1)"] : ["rgba(255,107,91,0.55)", "rgba(255,107,91,0.25)"])
      .pathStroke(d => state.choke === d ? 1.6 : null)
      .pathDashLength(0.06).pathDashGap(0.02).pathDashAnimateTime(9000)
      .pathLabel(d => `<div class="tip"><b>${esc(d.nom)}</b><br><span class="faint">${esc(d.flux || "")}</span></div>`)
      .onPathClick(d => selectChoke(d));
  }

  /* ---------- Rafraîchissements ---------- */
  function refreshArcs() { world.arcColor(d => arcColor(d)); }
  function refreshPolys() {
    world.polygonCapColor(f => capColor(f)).polygonAltitude(f => f.iso === state.selected ? 0.025 : f.iso === state.hover ? 0.013 : 0.006);
  }
  function refreshFocus() { refreshArcs(); refreshPolys(); }
  function refreshData() {
    T = tradeIndex([...state.sources]);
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
    if (!r) return `<b>${esc(name)}</b><br><span class="faint">Aucun flux recensé pour ces sources</span>`;
    const net = r.exp - r.imp;
    return `<b>${esc(name)}</b><br>
      Exportations <span class="num">${fmtMd(r.exp)}</span><br>
      Importations <span class="num">${fmtMd(r.imp)}</span><br>
      <span class="faint">Solde ${net >= 0 ? "exportateur" : "importateur"} : ${fmtMd(Math.abs(net))}</span>`;
  }
  function arcTip(d) {
    const parts = Object.entries(d.parts).filter(([k]) => state.sources.has(k)).sort((a, b) => b[1] - a[1]);
    return `<b>${esc(nomPays(d.a))} → ${esc(nomPays(d.b))}</b> <span class="num">${fmtMd(d.v)}</span><br>` +
      parts.map(([k, v]) => `<span style="color:${COLORS[k]}">●</span> ${esc(srcLabel(k))} <span class="faint">${fmtMd(v)}</span>`).join("<br>") +
      (d.info ? `<br><span class="faint small">${d.info.an} · ${d.info.base === "X" ? "déclaré par l’exportateur (miroir)" : "déclaré par l’importateur"}</span>` : "");
  }

  /* ---------- Sélection ---------- */
  function select(iso, fly = true) {
    state.selected = iso; state.choke = null;
    setRotate(false);
    const g = PAYS_GEO?.[iso];
    if (fly && g) world.pointOfView({ lat: g[1], lng: g[2], altitude: mobile ? 2.8 : 1.9 }, 1100);
    history.replaceState(null, "", "#" + iso);
    refreshFocus(); drawChokes(); renderRight();
  }
  function selectChoke(d) {
    state.choke = d; state.selected = null;
    setRotate(false);
    world.pointOfView({ lat: d.lat, lng: d.lon, altitude: mobile ? 2.6 : 1.6 }, 1100);
    history.replaceState(null, "", location.pathname);
    refreshFocus(); drawChokes(); renderRight();
  }
  function clearSelection() {
    state.selected = null; state.choke = null;
    history.replaceState(null, "", location.pathname);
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
    if (!HAS_FLUX) { right.innerHTML = `<p class="empty">Données de flux indisponibles (assets/data/flux.js).</p>`; return; }
    const key = state.tab === "exp" ? "exp" : "imp";
    const rows = Object.values(T.idx).filter(r => r[key] > 0).sort((a, b) => b[key] - a[key]).slice(0, 15);
    const max = rows[0]?.[key] || 1, color = key === "exp" ? COLORS.export : COLORS.import;
    right.innerHTML = `
      <div class="tabs2" role="tablist">
        <button role="tab" data-tab="exp" aria-selected="${state.tab === "exp"}">Exportateurs</button>
        <button role="tab" data-tab="imp" aria-selected="${state.tab === "imp"}">Importateurs</button>
      </div>
      <ol class="rank">${rows.map((r, i) => `
        <li><button data-iso="${r.iso}">
          <span class="i">${String(i + 1).padStart(2, "0")}</span>
          <span class="n">${esc(nomPays(r.iso))}</span>
          <span class="v">${fmtMd(r[key])}</span>
          <span class="track"><i style="width:${(100 * r[key] / max).toFixed(1)}%;--c:${color}"></i></span>
        </button></li>`).join("")}
      </ol>
      <p class="faint small" style="margin:14px 4px 0">Valeur ${FLUX_META.annee}, sources sélectionnées. <a href="pays.html">Tous les pays →</a></p>`;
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
      <p class="detail-sub">${esc(PAYS_GEO?.[iso]?.[3] || "")} ${r.exp + r.imp ? `· <span class="net ${net >= 0 ? "exp" : "imp"}">${net >= 0 ? "▲ Exportateur net" : "▼ Importateur net"} ${fmtMd(Math.abs(net))}</span>` : ""}</p>
      <div class="mini-kpis">
        <div class="e"><b>${fmtMd(r.exp)}</b><span>Exportations</span></div>
        <div class="m"><b>${fmtMd(r.imp)}</b><span>Importations</span></div>
      </div>
      ${r.exp ? `<div class="sub-title">Exportations par source</div>${stackHtml(pct(r.expBy), { trade: true })}` : ""}
      ${r.imp ? `<div class="sub-title">Importations par source</div>${stackHtml(pct(r.impBy), { trade: true })}` : ""}
      ${r.exp ? `<div class="sub-title">Principales destinations</div>${partners(r.toP, COLORS.export)}` : ""}
      ${r.imp ? `<div class="sub-title">Principaux fournisseurs</div>${partners(r.fromP, COLORS.import)}` : ""}
      ${prof ? `<p class="desc">${esc(prof.resume)}</p><a class="btn" href="${paysUrl(iso)}">Profil énergétique complet →</a>` : ""}
    </div>`;
    $("closeDetail").onclick = clearSelection;
  }

  function renderChoke(d) {
    right.innerHTML = `<div class="detail reveal">
      <div class="detail-head"><h2>${esc(d.nom)}</h2><button class="close" id="closeDetail" aria-label="Fermer">×</button></div>
      <p class="detail-sub"><span class="tag">${esc(d.type)}</span> &nbsp;Risque ${riskHtml(d.risque || 3)}</p>
      ${d.flux ? `<div class="mini-kpis"><div style="grid-column:1/3"><b style="font-size:14px;color:var(--accent)">${esc(d.flux)}</b><span>Flux transitant</span></div></div>` : ""}
      <p class="desc">${esc(d.resume || "")}</p>
      ${(d.sources || []).length ? `<div class="sub-title">Sources</div><ul class="sources-list">${d.sources.map(s => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}
      <a class="btn ghost" href="veille.html">Tous les points critiques →</a>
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
    $("srcChips").innerHTML = SRC.map(k => `<button class="chip" data-src="${k}" aria-pressed="${state.sources.has(k)}" style="--c:${COLORS[k]}"><span class="dot"></span>${esc(srcLabel(k))}</button>`).join("");
  }
  $("srcChips").addEventListener("click", e => {
    const b = e.target.closest("[data-src]"); if (!b) return;
    const k = b.dataset.src;
    if (state.sources.size === SRC.length) state.sources = new Set([k]);   // tout sélectionné → isoler
    else state.sources.has(k) ? state.sources.delete(k) : state.sources.add(k);
    if (!state.sources.size) state.sources = new Set(SRC);
    renderChips(); refreshData();
  });
  $("allSrc").onclick = () => { state.sources = new Set(SRC); renderChips(); refreshData(); };

  const th = $("threshold");
  th.addEventListener("input", () => {
    state.threshold = +th.value;
    $("thVal").textContent = state.threshold ? `${fmt(state.threshold)} Md$` : "Aucun";
    refreshData();
  });
  $("tChoke").onchange = e => { state.showChokes = e.target.checked; drawChokes(); };
  $("tBalance").onchange = e => { state.balance = e.target.checked; refreshPolys(); };
  $("tRotate").onchange = e => setRotate(e.target.checked);

  const cl = $("collapseLeft");
  const setLeft = open => { cl.setAttribute("aria-expanded", open); $("leftBody").hidden = !open; };
  cl.onclick = () => setLeft(cl.getAttribute("aria-expanded") !== "true");
  if (mobile) setLeft(false);

  /* Recherche */
  if (HAS_FLUX) {
    const names = Object.keys(PAYS_GEO).map(iso => [nomPays(iso), iso]).sort((a, b) => a[0].localeCompare(b[0], "fr"));
    $("paysList").innerHTML = names.map(([n]) => `<option value="${esc(n)}">`).join("");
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

  $("yearTag").textContent = HAS_FLUX ? `Flux mondiaux de l’énergie · ${FLUX_META.annee}` : "Flux mondiaux de l’énergie";
  renderChips();

  /* ---------- Fond de carte ---------- */
  fetch("https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json")
    .then(r => r.json())
    .then(topo => {
      const feats = topojson.feature(topo, topo.objects.countries).features.filter(f => f.properties.name !== "Antarctica");
      feats.forEach(f => { f.iso = NUM2ISO[f.id] || null; });
      world.polygonsData(feats);
      refreshData();
      drawChokes();
      const h = location.hash.slice(1);
      if (h && PAYS_GEO?.[h]) select(h);
      $("loader").classList.add("done");
    })
    .catch(() => {
      $("loader").innerHTML = `<span>Fond de carte indisponible — une connexion Internet est nécessaire.</span>`;
      refreshData(); drawChokes();
    });
})();
