/* =====================================================================
   Points critiques : globe, filtres, chiffres clés et fiches.
   Les points et les tracés sont dessinés sur un calque 2D au-dessus du globe :
   fluide avec 800 points, et facile à viser (on retient l'élément le plus proche du pointeur).
   ===================================================================== */
(() => {
  chrome("points");
  const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/’/g, "'").toLowerCase();
  const TYPES = [
    ["detroit", "Détroits et canaux", "#b8651f"], ["gazoduc", "Gazoducs", COLORS.gaz], ["oleoduc", "Oléoducs", COLORS.raffines],
    ["gnl", "Terminaux GNL", COLORS.gnl], ["nucleaire", "Nucléaire", COLORS.nucleaire], ["cable", "Câbles électriques et sous-marins", COLORS.elec], ["raffinerie", "Raffineries et traitement", "#7d5fd0"]
  ];
  const TYPE = Object.fromEntries(TYPES.map(([k, l, c]) => [k, { l, c }]));
  const MOTS = ["", "faible", "modéré", "notable", "élevé", "critique"];
  const rc = n => RISK_COLORS[n - 1];
  /* 34 points majeurs, puis les détroits et canaux (aussi sur le globe de l'accueil), puis les autres (scripts/collect_points.py) */
  const PTS = [...(typeof POINTS_CRITIQUES !== "undefined" ? POINTS_CRITIQUES : []), ...(typeof DETROITS_AUTRES !== "undefined" ? DETROITS_AUTRES : []), ...(typeof POINTS_AUTRES !== "undefined" ? POINTS_AUTRES : [])].map((p, i) => ({
    ...p, id: i, pays: p.pays || [], majeur: !p.calcul, slug: norm(p.nom).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    cherche: norm([p.nom, ...(p.pays || []), p.calcul ? "" : p.resume].join(" ")),
    lignes: !p.trace ? [] : Array.isArray(p.trace[0][0]) ? p.trace : [p.trace]
  }));
  const mobile = matchMedia("(max-width: 760px)").matches, calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PAR_PAGE = 24;
  const etat = { q: "", types: new Set(TYPES.map(t => t[0])), risque: 1, pays: "", tri: "risque", limite: PAR_PAGE, choisi: null, vise: null, traces: true, onglet: "vue" };
  /* Couleur d'un pays : risque moyen de tous ses points, arrondi, en version pastel */
  const PASTEL = RISK_COLORS.map(c => "#" + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * .5 + 255 * .5).toString(16).padStart(2, "0")).join(""));
  const MOYENNE = new Map();
  for (const n of new Set(PTS.flatMap(p => p.pays))) { const l = PTS.filter(p => p.pays.includes(n)); MOYENNE.set(n, l.reduce((s, p) => s + p.risque, 0) / l.length); }
  $("teintes").innerHTML = PASTEL.map(c => `<i style="background:${c}"></i>`).join("");
  let A = PTS;   // points montrés sur le globe : mêmes filtres, mais tous les pays
  let V = PTS;   // points retenus par les filtres

  /* ---------- Filtres : un seul état, partagé par le globe et la liste ---------- */
  const garde = (p, sauf) => (sauf === "type" || etat.types.has(p.type)) && p.risque >= etat.risque && (sauf === "pays" || !etat.pays || p.pays.includes(etat.pays))
    && norm(etat.q.trim()).split(/\s+/).every(m => p.cherche.includes(m));
  const parRisque = (a, b) => b.risque - a.risque || b.majeur - a.majeur || a.id - b.id;

  $("types").innerHTML = TYPES.map(([k, l, c]) => `<button type="button" data-t="${k}" style="--c:${c}"><i></i>${esc(l)}<b></b></button>`).join("");
  $("risques").innerHTML = [1, 2, 3, 4, 5].map(n => `<button type="button" data-r="${n}" style="--c:${rc(n)}" aria-label="${n > 1 ? `Risque ${n} et plus` : "Tous les risques"}">${n === 1 ? "Tous" : n === 5 ? "5" : n + "+"}</button>`).join("");
  $("sType").innerHTML = `<option value="">Tous les types</option>` + TYPES.map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join("") + `<option value="*" hidden>Plusieurs types</option>`;
  $("sRisque").innerHTML = [1, 2, 3, 4, 5].map(n => `<option value="${n}">${n === 1 ? "Tous les risques" : n === 5 ? "5 seulement" : `${n} et plus`}</option>`).join("");
  $("sPays").innerHTML = `<option value="">Tous les pays</option>` + [...new Set(PTS.flatMap(p => p.pays))].sort((a, b) => a.localeCompare(b, "fr")).map(p => `<option>${esc(p)}</option>`).join("");

  let attente;
  document.querySelectorAll("[data-f]").forEach(e => e.addEventListener(e.type === "search" ? "input" : "change", () => {
    const f = e.dataset.f;
    if (f === "q") { etat.q = e.value; $("q").value !== e.value && ($("q").value = e.value); $("q2").value !== e.value && ($("q2").value = e.value); clearTimeout(attente); attente = setTimeout(filtrer, 160); return; }
    if (f === "type") etat.types = new Set(e.value ? [e.value] : TYPES.map(t => t[0]));
    if (f === "risque") etat.risque = +e.value;
    if (f === "pays") choisirPays(e.value, false); else filtrer();
  }));
  $("types").addEventListener("click", e => {
    const k = e.target.closest("[data-t]")?.dataset.t; if (!k) return;
    // premier clic : ce type seul ; ensuite on ajoute ou on retire
    if (etat.types.size === TYPES.length) etat.types = new Set([k]);
    else if (etat.types.has(k)) etat.types.delete(k); else etat.types.add(k);
    if (!etat.types.size) etat.types = new Set(TYPES.map(t => t[0]));
    filtrer();
  });
  document.querySelector("[data-types-tous]").addEventListener("click", () => { etat.types = new Set(TYPES.map(t => t[0])); filtrer(); });
  $("risques").addEventListener("click", e => { const b = e.target.closest("[data-r]"); if (b) { etat.risque = +b.dataset.r; filtrer(); } });
  $("sTri").addEventListener("change", e => { etat.tri = e.target.value; etat.limite = PAR_PAGE; liste(); });
  $("reset").addEventListener("click", effacer);
  $("collapse").addEventListener("click", () => { const o = $("leftBody").hidden; $("leftBody").hidden = !o; $("collapse").setAttribute("aria-expanded", o); });
  if (mobile) $("collapse").click();
  function effacer() { const pays = etat.pays; Object.assign(etat, { q: "", types: new Set(TYPES.map(t => t[0])), risque: 1, pays: "" }); $("q").value = $("q2").value = ""; filtrer(); if (pays) globe?.pays(""); }
  /* Pays choisi : filtre la page, liste ses points à droite et s'en approche sur le globe.
     feuille : sur téléphone, la liste s'ouvre par-dessus le globe (pas depuis les filtres du bas de page) */
  function choisirPays(n, feuille = true) {
    etat.pays = n; etat.feuille = !!n && feuille;
    if (etat.choisi != null) { etat.choisi = null; history.replaceState(null, "", location.pathname); }
    filtrer(); globe?.pays(n);
    if (n && mobile && feuille) $("globe").scrollIntoView({ behavior: calme ? "auto" : "smooth" });
  }

  function filtrer() {
    etat.limite = PAR_PAGE;
    A = PTS.filter(p => garde(p, "pays")); V = A.filter(p => garde(p)).sort(parRisque);
    if (etat.choisi != null && !A.some(p => p.id === etat.choisi)) etat.choisi = null;
    const tous = etat.types.size === TYPES.length, parType = PTS.filter(p => garde(p, "type"));
    $("types").querySelectorAll("button").forEach(b => { b.setAttribute("aria-pressed", etat.types.has(b.dataset.t)); b.lastElementChild.textContent = parType.filter(p => p.type === b.dataset.t).length; });
    $("risques").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.r === etat.risque));
    $("sType").value = tous ? "" : etat.types.size === 1 ? [...etat.types][0] : "*";
    $("sRisque").value = etat.risque; $("sPays").value = etat.pays;
    $("reset").hidden = tous && etat.risque === 1 && !etat.pays && !etat.q.trim();
    chiffres(); liste(); panneau(); globe?.redessiner();
  }

  /* ---------- Chiffres clés et vue d'ensemble ---------- */
  function chiffres() {
    const n = f => V.filter(f).length;
    const k = (v, l, c) => `<div class="k"><b ${c ? `style="--c:${c}"` : ""}>${fmt(v, 0)}</b><span>${l}</span></div>`;
    const kr = (r, l) => `<button type="button" class="k" data-kr="${r}" aria-pressed="${etat.risque === r}"><b style="--c:${rc(r)}">${fmt(n(p => p.risque >= r), 0)}</b><span>${l}</span></button>`;
    $("kpis").innerHTML = k(V.length, V.length === PTS.length ? "points suivis" : `points sur ${PTS.length}`) + kr(4, "à risque élevé ou critique") + kr(5, "au risque critique")
      + k(new Set(V.flatMap(p => p.pays)).size, "pays concernés") + `<a class="vers" href="#liste">Voir les fiches</a>`;
  }
  $("kpis").addEventListener("click", e => { const b = e.target.closest("[data-kr]"); if (b) { const r = +b.dataset.kr; etat.risque = etat.risque === r ? 1 : r; filtrer(); $("kpis").querySelector(`[data-kr="${r}"]`).focus(); } });

  function vues() {
    const barre = (l, max) => `<span class="b" style="width:${(100 * l.length / max).toFixed(1)}%">${[5, 4, 3, 2, 1].map(r => { const n = l.filter(p => p.risque === r).length; return n ? `<i style="--c:${rc(r)};flex:${n}"></i>` : ""; }).join("")}</span>`;
    const cles = `<p class="cles">${[5, 4, 3, 2, 1].map(r => `<span style="--c:${rc(r)}">${r} ${MOTS[r]}</span>`).join("")}</p>`;
    const A = PTS.filter(p => garde(p, "type")), t = TYPES.map(([k, l]) => [k, l, A.filter(p => p.type === k)]), mt = Math.max(1, ...t.map(x => x[2].length));
    const types = t.map(([k, l, x]) => `<button type="button" class="rang" data-vt="${k}" aria-pressed="${etat.types.size === 1 && etat.types.has(k)}"><span>${esc(l)}</span>${barre(x, mt)}<b>${x.length}</b></button>`).join("");
    const m = new Map(); for (const p of PTS) if (garde(p, "pays")) for (const c of p.pays) m.has(c) ? m.get(c).push(p) : m.set(c, [p]);
    const c = [...m].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], "fr")).slice(0, 8), mc = Math.max(1, c[0]?.[1].length || 1);
    const pays = c.map(([n, x]) => `<button type="button" class="rang" data-vp="${esc(n)}" aria-pressed="${etat.pays === n}"><span>${esc(n)}</span>${barre(x, mc)}<b>${x.length}</b></button>`).join("") || `<p class="meta">Aucun pays pour ces filtres.</p>`;
    return `<h2 class="vue-t">Par type</h2>${types}<h2 class="vue-t">Pays les plus concernés</h2>${pays}${cles}`;
  }

  /* ---------- Fiches ---------- */
  function liste() {
    const tri = { risque: parRisque, nom: (a, b) => a.nom.localeCompare(b.nom, "fr"), pays: (a, b) => (a.pays[0] || "~").localeCompare(b.pays[0] || "~", "fr") || parRisque(a, b) }[etat.tri];
    const l = [...V].sort(tri);
    $("compte").textContent = l.length === 1 ? "1 fiche" : `${fmt(l.length, 0)} fiches`;
    $("ptList").innerHTML = l.slice(0, etat.limite).map(p => `<button type="button" class="card pt-card" data-id="${p.id}">
      <span class="haut"><span class="type-l" style="--c:${TYPE[p.type].c}">${esc(TYPE[p.type].l)}</span>${riskHtml(p.risque)}</span>
      <h3>${esc(p.nom)}</h3>${p.pays.length ? `<span class="meta">${esc(p.pays.slice(0, 4).join(", "))}${p.pays.length > 4 ? "…" : ""}</span>` : ""}
      <p>${esc(p.flux ? p.flux + ". " : "")}${esc(p.resume)}</p></button>`).join("") || `<div class="empty">Aucune fiche ne correspond à ces filtres.</div>`;
    $("ptPlus").hidden = l.length <= etat.limite;
    $("ptPlus").firstElementChild.textContent = `Afficher ${Math.min(PAR_PAGE, l.length - etat.limite)} fiches de plus`;
  }
  $("ptPlus").addEventListener("click", e => { if (e.target.closest("button")) { etat.limite += PAR_PAGE; liste(); } });
  $("ptList").addEventListener("click", e => { const b = e.target.closest("[data-id]"); if (!b) return; choisir(+b.dataset.id); });

  const lignePays = p => `<li><button type="button" data-id="${p.id}"><span>${esc(p.nom)}</span>${riskHtml(p.risque)}<small><span class="type-l" style="--c:${TYPE[p.type].c}">${esc(TYPE[p.type].l)}</span>${p.flux ? ` · ${esc(p.flux)}` : ""}</small></button></li>`;
  function panneauPays(n) {
    const total = PTS.filter(p => p.pays.includes(n)).length, moy = MOYENNE.get(n), r = Math.round(moy);
    return `<div class="detail-head"><h2>${esc(n)}</h2><button class="close" type="button" data-fermer aria-label="Désélectionner ${esc(n)}">×</button></div>
      ${total ? `<div class="ligne-r" style="--rc:${rc(r)}">${riskHtml(r)} <b>Risque moyen ${fmt(moy, 1)}/5</b></div>
      <div class="sub-title">${V.length === total ? `${total} point${total > 1 ? "s" : ""} critique${total > 1 ? "s" : ""}` : `${V.length} sur ${total} points, selon vos filtres`}</div>` : ""}
      ${V.length ? `<ol class="top">${V.map(lignePays).join("")}</ol>` : `<p class="meta">${total ? "Aucun point de ce pays ne correspond à vos filtres." : "Aucun point critique recensé dans ce pays."}</p>${total ? `<button class="btn ghost" type="button" data-garder>Effacer les autres filtres</button>` : ""}`}`;
  }
  const ligne = p => `<li><button type="button" data-id="${p.id}"><span>${esc(p.nom)}</span>${riskHtml(p.risque)}<small>${esc(p.pays.slice(0, 3).join(", ") || TYPE[p.type].l)}</small></button></li>`;
  function panneau() {
    const p = PTS[etat.choisi], f = $("fiche");
    // annonce courte pour les lecteurs d'écran, au lieu de relire toute la liste
    $("annonce").textContent = p ? `Fiche ouverte : ${p.nom}, risque ${p.risque} sur 5` : etat.pays ? `${etat.pays} : ${V.length} points critiques listés` : "";
    f.classList.toggle("ouverte", !!p || etat.feuille); f.scrollTop = 0;
    if (!p && etat.pays) { f.innerHTML = panneauPays(etat.pays); return; }
    if (!p) {
      const o = (k, l) => `<button role="tab" type="button" data-o="${k}" aria-selected="${etat.onglet === k}">${l}</button>`;
      f.innerHTML = V.length ? `<div class="tabs2" role="tablist">${o("vue", "Vue d’ensemble")}${o("top", "Les plus exposés")}</div>${etat.onglet === "vue" ? vues() : `<ol class="top">${V.slice(0, 10).map(ligne).join("")}</ol>`}`
        : `<h2 class="panneau-t">Aucun point</h2><p class="meta">Aucun point ne correspond à ces filtres.</p><button class="btn ghost" type="button" data-effacer>Effacer les filtres</button>`;
      return;
    }
    const r = Math.PI / 180, dist = o => 6371 * Math.acos(Math.min(1, Math.sin(p.lat * r) * Math.sin(o.lat * r) + Math.cos(p.lat * r) * Math.cos(o.lat * r) * Math.cos((p.lon - o.lon) * r)));
    const pres = A.filter(o => o !== p).map(o => [dist(o), o]).sort((a, b) => a[0] - b[0]).slice(0, 4).filter(x => x[0] < 1500);
    f.innerHTML = `${etat.pays ? `<button class="linkish retour" type="button" data-fermer>← ${esc(etat.pays)} : tous les points</button>` : ""}<div class="detail-head"><h2>${esc(p.nom)}</h2><button class="close" type="button" data-fermer aria-label="Fermer la fiche">×</button></div>
      <span class="type-l" style="--c:${TYPE[p.type].c}">${esc(TYPE[p.type].l)}</span>
      <div class="ligne-r" style="--rc:${rc(p.risque)}">${riskHtml(p.risque)} <b>${p.risque}/5, ${MOTS[p.risque]}</b></div>
      ${p.flux ? `<div class="flux">${esc(p.flux)}</div>` : ""}
      <p class="desc">${esc(p.resume)}</p>
      ${p.pays.length ? `<p class="meta"><b>Pays :</b> ${p.pays.map(n => n === etat.pays ? esc(n) : `<button class="linkish" type="button" data-vp="${esc(n)}">${esc(n)}</button>`).join(", ")}</p>` : ""}
      <p class="meta"><b>Sources :</b> ${p.sources.map(s => p.url && s.startsWith("Global Energy Monitor") ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(s)}</a>` : esc(s)).join(", ")}</p>
      ${p.calcul ? `<p class="meta">Note de risque calculée, <a href="methode.html#points">voir la méthode</a>.</p>` : ""}
      ${p.lignes.length ? `<p class="meta">Tracé indicatif.</p>` : ""}
      ${pres.length ? `<div class="sub-title">À proximité</div><ol class="top">${pres.map(x => ligne(x[1])).join("")}</ol>` : ""}`;
  }
  $("fiche").addEventListener("click", e => {
    if (e.target.closest("[data-fermer]")) return reculer();
    if (e.target.closest("[data-garder]")) { const n = etat.pays, x = etat.feuille; effacer(); return choisirPays(n, x); }
    if (e.target.closest("[data-effacer]")) return effacer();
    const v = e.target.closest("[data-o],[data-vt],[data-vp]");
    if (v) {
      const { o, vt, vp } = v.dataset;
      if (o) { etat.onglet = o; panneau(); }
      else if (vt) { etat.types = etat.types.size === 1 && etat.types.has(vt) ? new Set(TYPES.map(t => t[0])) : new Set([vt]); filtrer(); }
      else choisirPays(etat.pays === vp ? "" : vp);
      // le panneau vient d'être réécrit : on rend le focus au même bouton
      return [...$("fiche").querySelectorAll("[data-o],[data-vt],[data-vp]")].find(b => b.dataset.o === o && b.dataset.vt === vt && b.dataset.vp === vp)?.focus({ preventScroll: true });
    }
    const b = e.target.closest("[data-id]"); if (b) choisir(+b.dataset.id);
  });
  /* survoler une ligne de la liste montre le point sur le globe */
  const montrer = e => { const b = e.target.closest?.("[data-id]"), id = b && e.type !== "pointerleave" ? +b.dataset.id : null; if (id !== etat.vise) { etat.vise = id; globe?.redessiner(); } };
  for (const t of ["pointerover", "pointerleave", "focusin"]) $("fiche").addEventListener(t, montrer);
  addEventListener("keydown", e => { if (e.key === "Escape") reculer(); });
  /* ferme la fiche, puis désélectionne le pays */
  function reculer() { if (etat.choisi != null) choisir(null); else if (etat.pays) choisirPays(""); }
  let defile = 0;
  function choisir(id, bouger = true) {
    if (etat.choisi == null) defile = $("fiche").scrollTop;
    if (id != null && !A.some(p => p.id === id)) effacer();
    etat.choisi = id;
    history.replaceState(null, "", id == null ? location.pathname : "#" + PTS[id].slug);
    panneau();
    if (id == null && etat.pays) { $("fiche").scrollTop = defile; globe?.pays(etat.pays); }   // retour à la liste du pays, au même endroit
    if (id != null) { globe?.tourner(); if (bouger || mobile) { globe?.centrer([PTS[id]]); $(mobile ? "globe" : "scene").scrollIntoView({ behavior: calme ? "auto" : "smooth" }); } }
    globe?.redessiner();
  }

  /* ---------- Globe ---------- */
  function creerGlobe() {
    const el = $("globe"), modeste = mobile || (navigator.hardwareConcurrency || 8) <= 4 || matchMedia("(pointer: coarse)").matches;
    const world = Globe({ animateIn: false })(el).width(el.clientWidth).height(el.clientHeight).backgroundColor("rgba(0,0,0,0)")
      .showAtmosphere(true).atmosphereColor("#b7a9ee").atmosphereAltitude(.13).showGraticules(false);
    world.renderer().setPixelRatio(Math.min(devicePixelRatio || 1, modeste ? 1.25 : 1.75));
    const mat = world.globeMaterial(); mat.color.set("#ffffff"); mat.emissive?.set("#8592a3"); mat.emissiveIntensity = .32; mat.shininess = 2;
    // lumière plus égale que sur l'accueil : la mer doit rester lisible de près
    world.lights().forEach(l => { l.intensity *= l.isDirectionalLight ? .3 : 1.18; });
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
    const g = cv.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2);
    let zoom, W, H, sale = true, M = null, cx, cy, cz, arcs = [], noms = [], contrees = [], tracer;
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
    function chemin(l, trace, pas = 3) {
      let bas = false;
      for (let i = 0; i < l.length; i = i + pas < l.length || i === l.length - 3 ? i + pas : l.length - 3) {
        if (!ecran(l[i], l[i + 1], l[i + 2])) { bas = false; continue; }
        bas ? g.lineTo(S[0], S[1]) : g.moveTo(S[0], S[1]); bas = true; trace?.push(S[0], S[1], i);
      }
    }
    function dessiner() {
      sale = false;
      // l'orientation peut avoir une image de retard sur la position : on la recale, sinon le calque glisse à côté du globe
      cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); M = cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse).elements;
      ({ x: cx, y: cy, z: cz } = cam.position);
      const D = Math.hypot(cx, cy, cz), alt = D / R - 1, px = H / 2 / Math.tan(cam.fov * RAD / 2) / (D - R) * R;   // px : pixels par rayon terrestre, au centre
      ctl.autoRotateSpeed = (calme ? .2 : .35) * Math.min(1, alt / 2);   // de près, la rotation ralentit pour garder la même vitesse à l'écran
      if (zoom) { $("zPlus").disabled = alt < mini() + .02; $("zMoins").disabled = alt > zoom.max - .02; }
      const cote = Math.max(W, H), demi = Math.min(Math.acos(R / D), cote / px * .8 + .05);
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = g.lineCap = "round";

      {   /* Pays et frontières dessinés à chaque image avec les mêmes arcs : la couleur s'arrête exactement sur la ligne, à tous les zooms.
             Un sommet derrière l'horizon est ramené sur le bord du globe, pour que la forme reste fermée. */
        const pas = alt > 1.2 ? 4 : alt > .5 ? 2 : 1, ux = cx / D, uy = cy / D, uz = cz / D, h0 = R * R / D, hr = R * Math.sqrt(1 - R * R / (D * D));
        const vus = contrees.filter(c => Math.acos(Math.max(-1, Math.min(1, c.c[0] * ux + c.c[1] * uy + c.c[2] * uz))) < demi + c.r);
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
        tracer = l => { g.beginPath(); for (const a of l) if (a.fait) { let bas = false; for (let k = 0; k < a.n; k++) { if (!a.t[k]) { bas = false; continue; } bas ? g.lineTo(a.e[2 * k], a.e[2 * k + 1]) : g.moveTo(a.e[2 * k], a.e[2 * k + 1]); bas = true; } } g.stroke(); };
        g.strokeStyle = "rgba(52,44,96,.5)"; g.lineWidth = alt > 1.2 ? .6 : .9; tracer(arcs);
      }
      for (const c of contrees) if (c.nom && (c.nom === etat.pays || c.nom === etat.survol)) {
        g.strokeStyle = "#221f3a"; g.lineWidth = c.nom === etat.pays ? 2.4 : 1.4; tracer(c.anneaux.flat().map(i => arcs[i < 0 ? ~i : i]));
      }
      g.font = "600 11px Archivo, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 3;
      for (const n of noms) if (n.t * px > n.nom.length * 7 && ecran(...n.v)) { g.strokeStyle = "rgba(251,250,253,.9)"; g.strokeText(n.nom, ...S); g.fillStyle = "#6d6787"; g.fillText(n.nom, ...S); }

      const loin = p => etat.pays && !p.pays.includes(etat.pays) && !fort(p);   // autres pays : visibles, en retrait
      const fort = p => p.id === etat.choisi || p.id === etat.vise;
      for (const p of PTS) { p.s = null; p.e = null; }
      const ordre = [...A].sort((a, b) => fort(a) - fort(b) || loin(b) - loin(a) || parRisque(b, a));
      if (etat.traces) for (const p of ordre) if (p.l3.length) {
        p.e = p.l3.map(l => { const t = []; g.beginPath(); chemin(l, t);
          if (t.length) {
            if (fort(p)) { g.setLineDash([]); g.strokeStyle = "#fff"; g.lineWidth = 8; g.stroke(); }
            g.setLineDash(fort(p) ? [] : [6, 5]); g.globalAlpha = fort(p) ? 1 : loin(p) ? .4 : p.majeur ? .9 : .6; g.strokeStyle = TYPE[p.type].c; g.lineWidth = fort(p) ? 4.5 : p.majeur ? 2.2 : 1.5; g.stroke(); g.globalAlpha = 1;
          }
          return t; });
      }
      g.setLineDash([]);
      const z = Math.min(1.5, Math.max(1, 1.45 - alt * .25));
      for (const p of ordre) if (ecran(...p.v)) {
        const x = S[0], y = S[1], r = (p.majeur ? 6.4 : 3.8) * z * (fort(p) ? 1.45 : 1); p.s = [x, y];
        g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath();
        g.globalAlpha = loin(p) ? .65 : 1;
        g.fillStyle = rc(p.risque); g.fill(); g.strokeStyle = fort(p) ? "#221f3a" : "#fff"; g.lineWidth = fort(p) ? 2 : 1.2; g.stroke();
      }
      g.globalAlpha = 1;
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
      return contrees.find(p => p.nom && pinceau.isPointInPath(p.chemin, u, v, "evenodd")) || null;
    }
    function viser(x, y, doigt) {
      // zone étroite au-dessus d'un pays pas encore choisi : il faut pouvoir le cliquer entre ses points
      const c = contree(x, y), large = p => !c || (etat.pays && p.pays.includes(etat.pays));
      let id = null, d = Infinity;
      for (const p of A) if (p.s) { const e = Math.hypot(p.s[0] - x, p.s[1] - y) - (p.majeur ? 3 : 0); if (e < d && e < (large(p) ? (doigt ? 24 : 12) : doigt ? 9 : 5)) { d = e; id = p.id; } }
      if (id != null) return id;
      d = Infinity;
      for (const p of A) { const zone = large(p) ? (doigt ? 28 : 18) : doigt ? 6 : 4; for (const t of p.e || []) for (let i = 3; i < t.length; i += 3) {
        if (t[i + 2] - t[i - 1] !== 3) continue;
        const ax = t[i - 3], ay = t[i - 2], bx = t[i] - ax, by = t[i + 1] - ay, n = bx * bx + by * by, k = n ? Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by) / n)) : 0;
        const e = Math.hypot(ax + k * bx - x, ay + k * by - y); if (e < d && e < zone) { d = e; id = p.id; }
      } }
      return id;
    }
    const pos = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const surligner = (id, e) => {
      const c = id == null && e ? contree(...pos(e)) : null, pays = c && c.nom !== etat.pays ? c.nom : null;
      if (id !== etat.vise || pays !== etat.survol) { etat.vise = id; etat.survol = pays; el.classList.toggle("vise", id != null || !!pays); sale = true; }
      const t = $("tip"); t.hidden = id == null && !pays; if (t.hidden) return;
      const p = PTS[id], nb = pays && PTS.filter(x => x.pays.includes(pays)).length;
      t.innerHTML = pays ? `<b>${esc(pays)}</b><br>${nb ? `${nb} point${nb > 1 ? "s" : ""} critique${nb > 1 ? "s" : ""}, risque moyen ${fmt(MOYENNE.get(pays), 1)}/5` : "Aucun point critique recensé"}` : `<b>${esc(p.nom)}</b><br>Risque ${p.risque}/5, ${MOTS[p.risque]}${p.flux ? `<br><span class="faint">${esc(p.flux)}</span>` : ""}`;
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
        const c = cam.position, k = c.x.toFixed(3) + c.y.toFixed(3) + c.z.toFixed(3);
        if (k !== avant) { avant = k; sale = true; }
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
    $("zPlus").onclick = () => zoomer(.6); $("zMoins").onclick = () => zoomer(1.6);
    $("zTout").onclick = () => { if (etat.choisi != null) choisir(null); if (etat.pays) choisirPays(""); else vol({ altitude: zoom.depart }); };

    /* Pays : contours 1:50 M. La mer est la couleur du globe ; les pays sont dessinés par-dessus dans dessiner(). */
    mat.color.set("#dde9f1");
    const pinceau = document.createElement("canvas").getContext("2d"), TW = 3600, TH = 1800;   // plan des contours, pour savoir quel pays est visé
    fetch("https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json").then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(topo => {
      const formes = topo.objects.countries.geometries, feats = topojson.feature(topo, topo.objects.countries).features.map((f, i) => Object.assign(f, { arcs: formes[i].type === "Polygon" ? formes[i].arcs : formes[i].arcs.flat() })).filter(f => f.properties.name !== "Antarctica"), iso = Object.fromEntries(Object.entries(ISO_NUM).map(([a, n]) => [n, a]));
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
        const code = iso[f.id], nom = code && ({ BLR: "Biélorussie", KGZ: "Kirghizstan" }[code] || nomPays(code)), moy = MOYENNE.get(nom);
        const mes = [...new Set(f.arcs.flat().map(i => i < 0 ? ~i : i))].map(i => arcs[i]);
        let m = [0, 0, 0]; for (const a of mes) for (let k = 0; k < a.v.length; k++) m[k % 3] += a.v[k];
        const n = Math.hypot(...m) || 1; m = m.map(a => a / n); let r = 1;
        for (const a of mes) for (let k = 0; k < a.v.length; k += 3) r = Math.min(r, (a.v[k] * m[0] + a.v[k + 1] * m[1] + a.v[k + 2] * m[2]) / R);
        contrees.push({ nom: nom && nom !== code ? nom : null, chemin: forme, anneaux: f.arcs, c: m, r: Math.acos(Math.max(-1, r)), coupe: mes.some(a => a.coupe.some(Boolean)), teinte: moy ? PASTEL[Math.round(moy) - 1] : "#f8f6fb", lat: G?.lat, lng: G?.lng });
        if (G && nom && nom !== code) noms.push({ nom, v: xyz(G.lat, G.lng), t: Math.sqrt(G.s / 2 * Math.cos(G.lat * RAD)) * RAD });
      }
      sale = true; $("loader").classList.add("done");
    }).catch(e => { console.warn("Contours des pays indisponibles", e); $("loader").classList.add("done"); });

    $("tRotate").checked = veut = true; tourne();   // toujours active à l'arrivée, quel que soit le choix fait sur l'accueil
    $("tRotate").addEventListener("change", e => { veut = e.target.checked; tourne(); });
    $("tTraces").addEventListener("change", e => { etat.traces = e.target.checked; sale = true; });
    requestAnimationFrame(boucle);

    return {
      redessiner: () => { sale = true; tourne(); }, tourner: tourne,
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
      test: { contrees, contree, alt: () => world.pointOfView(), rot: () => ctl.autoRotate, viser, ecran: id => PTS[id].s, trace: id => PTS[id].e, dessiner }
    };
  }
  /* rosaces autour du globe, comme sur l'accueil */
  function rosaces() {
    const s = $("underprint"), w = s.clientWidth, h = s.clientHeight; if (mobile || !w || typeof rosette !== "function") return;
    const y = (60 + h - 86) / 2, r = Math.min(h * .37, w * .27); s.setAttribute("viewBox", `0 0 ${w} ${h}`);
    s.innerHTML = [[14, 4, 24, ""], [24, 5, 30, " fine"], [36, 3.5, 36, ""], [50, 6, 18, " fine"], [66, 4, 42, " fine"]].map(([d, a, n, c]) => `<path class="ring${c}" d="${rosette(w / 2, y, r + d, a, n, 1, 720)}"/>`).join("");
  }
  let globe = null;
  panneau();
  try { globe = creerGlobe(); rosaces(); addEventListener("resize", rosaces); }
  catch (e) { console.warn("Globe indisponible", e); $("loader").innerHTML = `<span>Le globe ne peut pas s’afficher sur cet appareil. Toutes les fiches restent consultables plus bas.</span>`; }
  filtrer();
  const depart = PTS.find(p => p.slug === decodeURIComponent(location.hash.slice(1)));
  if (depart) choisir(depart.id);
  if (/[?&]test/.test(location.search)) window.__pc = { globe, etat, PTS };
})();
