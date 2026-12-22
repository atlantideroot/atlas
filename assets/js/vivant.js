/* =====================================================================
   Composants vivants, communs à toutes les pages. Portés de React en JavaScript simple
   d'après des composants publiés sur 21st.dev sous licence MIT :
   - Number Ticker, Animated Beam, Border Beam, Magic Card : Magic UI (Dillion Verma)
   - Delta Number Ticker : DHxWhy          - Glide Pill Tabs : Henrique
   - Fluid Field Background : Meng To       - Command : Origin UI
   Chargé par chrome() (common.js), après le contenu de la page.
   ===================================================================== */
const Vivant = (() => {
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const elt = (t, c) => { const e = document.createElement(t); if (c) e.className = c; return e; };
  const clair = (hex, k = .32) => { const n = parseInt(hex.slice(1), 16); return "rgb(" + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v + (255 - v) * k)).join(",") + ")"; };
  /* appelle f(visible) quand l'élément entre ou sort de l'écran, ou que l'onglet change */
  const veiller = (e, f) => { let vu = false; const dire = () => f(vu && !document.hidden); new IntersectionObserver(([x]) => { vu = x.isIntersecting; dire(); }).observe(e); document.addEventListener("visibilitychange", dire); };

  /* ---------- Number Ticker : le chiffre monte jusqu'à sa valeur, à sa première apparition ---------- */
  function compter(e) {
    const n = [...e.childNodes].find(x => x.nodeType === 3 && /\d/.test(x.data)); if (!n) return;
    const fin = n.data, m = fin.match(/\d[\d\s\u00a0\u202f]*(?:,\d+)?/); if (!m) return;
    const brut = m[0].trimEnd(), v = parseFloat(brut.replace(/[\s\u00a0\u202f]/g, "").replace(",", ".")), d = (brut.split(",")[1] || "").length;
    if (!(v > 0)) return;
    const t0 = performance.now(), T = 1100;
    const pas = t => {
      if (n.data !== fin && !n.__c) return;            // la page a changé la valeur entre-temps
      const k = Math.min(1, (t - t0) / T), q = 1 - Math.pow(1 - k, 4); n.__c = k < 1;
      n.data = k < 1 ? fin.replace(brut, (v * q).toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d })) : fin;
      if (k < 1) requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
  }
  const voir = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { voir.unobserve(x.target); compter(x.target); } }), { threshold: .4 });

  /* ---------- Delta Number Ticker : chaque chiffre roule vers sa nouvelle valeur ---------- */
  function rouler(e, texte) {
    if (e.dataset.t === texte) return; e.dataset.t = texte;
    if (calme) { e.textContent = texte; return; }
    const forme = texte.replace(/\d/g, "0");
    if (e.dataset.forme !== forme) {
      e.dataset.forme = forme;
      e.innerHTML = `<span class="sr"></span><span class="roule" aria-hidden="true">${[...texte].map(c => /\d/.test(c) ? `<i style="--d:${c}"><u>0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</u></i>` : `<s>${c}</s>`).join("")}</span>`;
    } else { const l = e.querySelectorAll(".roule i"); let k = 0; for (const c of texte) if (/\d/.test(c)) l[k++].style.setProperty("--d", c); }
    e.firstChild.textContent = texte;
  }

  /* ---------- Glide Pill Tabs : la sélection glisse d'un choix à l'autre ---------- */
  function pilule(b) {
    if (b.dataset.pilule) return; b.dataset.pilule = 1;
    const g = elt("span", "glisse"); g.setAttribute("aria-hidden", "true"); b.prepend(g);
    const actif = () => b.querySelector('[aria-pressed="true"],[aria-checked="true"],[aria-current="page"]');
    const poser = (c = actif()) => { if (!c || !c.offsetWidth) { g.style.opacity = 0; return; } g.style.cssText = `opacity:1;width:${c.offsetWidth}px;height:${c.offsetHeight}px;transform:translate(${c.offsetLeft}px,${c.offsetTop}px)`; };
    poser(); requestAnimationFrame(() => b.classList.add("pilule"));
    new MutationObserver(() => poser()).observe(b, { subtree: true, attributes: true, attributeFilter: ["aria-pressed", "aria-checked"] });
    new ResizeObserver(() => poser()).observe(b);
    if (b.matches(".nav")) { b.addEventListener("pointerover", e => { const a = e.target.closest("a"); if (a) poser(a); }); b.addEventListener("pointerleave", () => poser()); }
  }

  /* ---------- Border Beam : un trait de lumière parcourt le bord ---------- */
  const faisceau = e => { if (calme || e.querySelector(":scope > .faisceau")) return; const f = elt("span", "faisceau"); f.setAttribute("aria-hidden", "true"); f.append(elt("i")); e.append(f); };

  /* ---------- Courants : les échanges réels entre principaux pays, en rubans parcourus de particules ----------
     Largeur = valeur, couleur = source ou matériau dominant. */
  function liens({ jeu = "energie", pays = null, n = 5, par = null } = {}) {
    const D = fluxSet(jeu); if (!D?.flux?.length) return null;
    const tous = D.flux.map(([a, b, p]) => { let v = 0, k = null, m = 0; for (const [c, x] of Object.entries(p)) { v += x; if (x > m) { m = x; k = c; } } return { a, b, v, k }; });
    const tete = (l, c) => { const s = {}; for (const f of l) s[f[c]] = (s[f[c]] || 0) + f.v; return Object.entries(s).sort((x, y) => y[1] - x[1]).slice(0, n).map(x => x[0]); };
    /* chaque lien est partagé entre ses sources : un ruban par source */
    const partager = l => { const T = l.reduce((s, f) => s + f.v, 0); return l.flatMap(f => { const p = D.flux.find(x => x[0] === f.a && x[1] === f.b)[2], g = Object.entries(p).sort((x, y) => y[1] - x[1]).filter(([, v], i) => !i || v > T * .004); return g.map(([k, v]) => ({ ...f, k, v })); }); };
    if (pays) {
      const e = tous.filter(f => f.b === pays).sort((x, y) => y.v - x.v).slice(0, n), s = tous.filter(f => f.a === pays).sort((x, y) => y.v - x.v).slice(0, n);
      return e.length + s.length ? { colonnes: [e.map(f => f.a), [pays], s.map(f => f.b)], l: [...partager(e).map(f => ({ ...f, c: 0 })), ...partager(s).map(f => ({ ...f, c: 1 }))], an: D.meta.annee } : null;
    }
    const A = tete(tous, "a"), dA = tous.filter(f => A.includes(f.a)), B = tete(dA, "b");
    if (par) {                                        // pays → source → pays
      const l = dA.filter(f => B.includes(f.b)).flatMap(f => Object.entries(D.flux.find(x => x[0] === f.a && x[1] === f.b)[2]).map(([k, v]) => ({ a: f.a, b: f.b, k, v })));
      const K = tete(l, "k"), gr = (c, x) => Object.values(l.filter(f => K.includes(f.k)).reduce((o, f) => { const q = f[c] + f.k; (o[q] ||= x(f)).v += f.v; return o; }, {}));
      return { colonnes: [A, K, B], l: [...gr("a", f => ({ a: f.a, b: f.k, k: f.k, v: 0, c: 0 })), ...gr("b", f => ({ a: f.k, b: f.b, k: f.k, v: 0, c: 1 }))], an: D.meta.annee, K };
    }
    return { colonnes: [A, B], l: partager(dA.filter(f => B.includes(f.b))).map(f => ({ ...f, c: 0 })), an: D.meta.annee };
  }
  function courants(boite, opt = {}) {
    const d = liens(opt); if (!d || !d.l.length) return false;
    const mat = opt.jeu === "mat", COURT = { ARE: "Émirats", COD: "RD Congo" }, nomDe = p => d.K?.includes(p) ? srcLabel(p).replace(/ \(.*/, "") : COURT[p] || nomPays(p), C = elt("canvas"), g = C.getContext("2d"), lg = elt("p", "courants-l");
    const qui = opt.pays ? `Principaux fournisseurs et clients : ${nomPays(opt.pays)}` : `Des 5 premiers exportateurs à leurs 5 premiers clients`;
    const repos = `${qui}, ${mat ? "matériaux critiques" : "énergie"}${d.an ? " " + d.an : ""}`;
    C.setAttribute("role", "img"); C.setAttribute("aria-label", `${repos}. ` + [...d.l].sort((x, y) => y.v - x.v).slice(0, 6).map(f => `${nomDe(f.a)} vers ${nomDe(f.b)}${d.K ? "" : ", " + srcLabel(f.k).toLowerCase()} : ${fmtMd(f.v)}`).join(" ; "));
    lg.textContent = repos; boite.classList.add("courants"); boite.append(C, lg);
    let W, H, noeuds, rubans, grains, vise = null, anime = false, t0 = 0;
    const pt = (r, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t, m = (r.x0 + r.x1) / 2; return [a * r.x0 + (b + c) * m + e * r.x1, (a + b) * r.y0 + (c + e) * r.y1]; };
    function placer() {
      W = boite.clientWidth; H = C.clientHeight; const px = Math.min(2, devicePixelRatio || 1); C.width = W * px; C.height = H * px; g.setTransform(px, 0, 0, px, 0, 0);
      const large = W > 520 ? 108 : 86, nc = d.colonnes.length, trou = d.K ? 15 : 9; noeuds = []; rubans = [];
      const poids = d.colonnes.map((col, i) => col.map(p => Math.max(d.l.filter(f => (i < nc - 1 && f.c === i && f.a === p)).reduce((s, f) => s + f.v, 0), d.l.filter(f => i && f.c === i - 1 && f.b === p).reduce((s, f) => s + f.v, 0))));
      const ech = Math.min(...poids.map((q, i) => (H - 16 - trou * (q.length - 1)) / q.reduce((s, v) => s + v, 0)));
      d.colonnes.forEach((col, i) => { const h = poids[i].map(v => Math.max(3, v * ech)); let y = (H - h.reduce((s, v) => s + v, 0) - trou * (col.length - 1)) / 2; col.forEach((p, j) => { noeuds.push({ p, i, x: large + (W - 2 * large) * i / (nc - 1), y, h: h[j], e: 0, s: 0 }); y += h[j] + trou; }); });
      // étiquettes d'une même colonne : jamais l'une sur l'autre
      for (let i = 0; i < nc; i++) { const l = noeuds.filter(n => n.i === i); l.forEach(n => n.ty = n.y + n.h / 2); for (let k = 1; k < l.length; k++) l[k].ty = Math.max(l[k].ty, l[k - 1].ty + 15); const x = l.at(-1).ty - (H - 7); if (x > 0) { l.at(-1).ty -= x; for (let k = l.length - 2; k >= 0; k--) l[k].ty = Math.min(l[k].ty, l[k + 1].ty - 15); } }
      const ordre = p => c => noeuds.find(n => n.p === p && n.i === c);
      for (const f of [...d.l].sort((x, y) => ordre(x.a)(x.c).y - ordre(y.a)(y.c).y || ordre(x.b)(x.c + 1).y - ordre(y.b)(y.c + 1).y || y.v - x.v)) {
        const A = ordre(f.a)(f.c), B = ordre(f.b)(f.c + 1), e = Math.max(.7, f.v * ech);
        rubans.push({ f, e, x0: A.x + 4, y0: A.y + A.s + e / 2, x1: B.x - 4, y1: B.y + B.e + e / 2, col: clair(COLORS[f.k] || "#c8f169", .2) }); A.s += e; B.e += e;
      }
      const tot = d.l.reduce((s, f) => s + f.v, 0), N = Math.min(260, W / 3); grains = [];
      for (const r of rubans) for (let k = 0, m = Math.max(1, Math.round(N * r.f.v / tot)); k < m; k++) grains.push({ r, t: Math.random(), v: .07 + Math.random() * .07, o: (Math.random() - .5) * Math.max(0, r.e - 1.5) });
      dessiner(0);
    }
    function dessiner(dt) {
      g.clearRect(0, 0, W, H);
      for (const r of rubans) { const m = (r.x0 + r.x1) / 2; g.beginPath(); g.moveTo(r.x0, r.y0); g.bezierCurveTo(m, r.y0, m, r.y1, r.x1, r.y1); g.strokeStyle = r.col; g.lineWidth = r.e; g.globalAlpha = vise ? vise === r ? .9 : .12 : .55; g.stroke(); }
      g.lineCap = "round";
      for (const q of grains) { q.t += q.v * dt; if (q.t > 1) q.t -= 1; if (vise && vise !== q.r) continue; const [x, y] = pt(q.r, q.t), [x2, y2] = pt(q.r, Math.max(0, q.t - .022)); g.globalAlpha = Math.min(1, Math.min(q.t, 1 - q.t) * 9); g.strokeStyle = "#f4ffe0"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x2, y2 + q.o); g.lineTo(x, y + q.o); g.stroke(); }
      g.lineCap = "butt"; g.globalAlpha = 1; g.font = `600 ${W > 520 ? 12.5 : 11.5}px "Funnel Sans", sans-serif`; g.textBaseline = "middle";
      for (const n of noeuds) {
        const nc = d.colonnes.length, bord = n.i === 0 ? -1 : n.i === nc - 1 ? 1 : 0;
        g.fillStyle = "#c8f169"; g.fillRect(n.x - 2, n.y, 4, n.h); g.fillStyle = "#e9f5ee";
        let t = nomDe(n.p); const place = W > 520 ? 98 : 76; if (bord) while (g.measureText(t).width > place) t = t.replace(/.…?$/, "…");
        g.textAlign = bord < 0 ? "right" : bord > 0 ? "left" : "center";
        if (bord) g.fillText(t, n.x + bord * 9, n.ty); else { g.lineWidth = 4; g.strokeStyle = "#05292b"; g.strokeText(t, n.x, Math.max(8, n.y - 9)); g.fillText(t, n.x, Math.max(8, n.y - 9)); }
      }
    }
    const boucle = t => { if (!anime) return; dessiner(Math.min(.05, (t - t0) / 1000)); t0 = t; requestAnimationFrame(boucle); };
    placer(); document.fonts?.ready.then(() => dessiner(0)); new ResizeObserver(() => { if (boite.clientWidth !== W) placer(); }).observe(boite);
    if (!calme) veiller(C, v => { if (v && !anime) { anime = true; t0 = performance.now(); requestAnimationFrame(boucle); } else if (!v) anime = false; });
    C.addEventListener("pointermove", e => {
      const b = C.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let m = null, md = 1e9;
      for (const r of rubans) { if (x < r.x0 || x > r.x1) continue; const q = pt(r, (x - r.x0) / (r.x1 - r.x0)); const k = Math.abs(q[1] - y) - r.e / 2; if (k < 7 && k < md) { md = k; m = r; } }
      if (m === vise) return; vise = m; lg.textContent = m ? d.K ? `${nomDe(m.f.a)} → ${nomDe(m.f.b)} : ${fmtMd(m.f.v)}` : `${nomDe(m.f.a)} → ${nomDe(m.f.b)} : ${srcLabel(m.f.k).toLowerCase()}, ${fmtMd(m.f.v)}` : repos; if (!anime) dessiner(0);
    });
    C.addEventListener("pointerleave", () => { vise = null; lg.textContent = repos; if (!anime) dessiner(0); });
    return true;
  }

  /* ---------- Fluid Field : eau profonde en mouvement derrière les globes ---------- */
  function eau(scene) {
    const c = elt("canvas", "eau"), gl = c.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }); if (!gl) return;
    c.setAttribute("aria-hidden", "true"); scene.prepend(c);
    const S = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, P = gl.createProgram();
    gl.attachShader(P, S(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"));
    gl.attachShader(P, S(gl.FRAGMENT_SHADER, `precision mediump float;uniform vec2 r;uniform float t;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float b(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+7.1;a*=.5;}return v;}
void main(){vec2 u=gl_FragCoord.xy/r.y*2.1;float a=b(u*vec2(.8,1.5)+vec2(t*.05,0.)),d=b(u+vec2(a*2.2,a*1.2)-t*.04);
float l=smoothstep(.46,.5,fract(d*7.))*smoothstep(.54,.5,fract(d*7.));
vec3 k=mix(vec3(.012,.125,.135),vec3(.03,.27,.255),smoothstep(.25,.75,d));k+=vec3(.05,.13,.09)*l*.5;gl_FragColor=vec4(k,1.);}`));
    gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { c.remove(); return; } gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(P, "p"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const R = gl.getUniformLocation(P, "r"), T = gl.getUniformLocation(P, "t"); let va = false, der = 0;
    const peindre = t => { gl.uniform2f(R, c.width, c.height); gl.uniform1f(T, t / 1000 + 40); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const taille = () => { c.width = Math.ceil(scene.clientWidth / 2); c.height = Math.ceil(scene.clientHeight / 2); gl.viewport(0, 0, c.width, c.height); peindre(der); };
    taille(); new ResizeObserver(taille).observe(scene);
    const faible = calme || (navigator.hardwareConcurrency || 8) <= 4 || matchMedia("(pointer: coarse)").matches;
    if (faible) return;                               // image fixe : l'énergie va au globe
    const tour = t => { if (!va) return; if (t - der > 48) { der = t; peindre(t); } requestAnimationFrame(tour); };
    veiller(c, v => { if (v && !va) { va = true; requestAnimationFrame(tour); } else if (!v) va = false; });
  }

  /* ---------- Command : Ctrl K ou /, aller partout au clavier ---------- */
  const net = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’']/g, " ");
  const slug = s => net(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  let dlg, index;
  const charger = src => new Promise(ok => { const s = elt("script"); s.src = src; s.onload = s.onerror = ok; document.head.append(s); });
  async function construire() {
    if (typeof DETROITS_AUTRES === "undefined") await charger("assets/data/detroits.js");
    if (typeof POINTS_AUTRES === "undefined") await charger("assets/data/points.js");
    const l = MENU.map(([h, n]) => [n, "Page", h]);
    if (typeof SOURCES_ENERGIE !== "undefined") for (const s of SOURCES_ENERGIE) l.push([s.nom, "Énergie", ficheUrl(s.cle)]);
    if (typeof MATERIAUX !== "undefined") for (const s of MATERIAUX) l.push([s.nom, "Matériau", ficheUrl(s.cle)]);
    const iso = new Set([...Object.keys(typeof PAYS_GEO !== "undefined" ? PAYS_GEO : {}), ...Object.keys(NOMS_PAYS)]);
    for (const k of iso) l.push([nomPays(k), "Pays", `pays.html?c=${k}`]);
    for (const p of [...(typeof POINTS_CRITIQUES !== "undefined" ? POINTS_CRITIQUES : []), ...(typeof DETROITS_AUTRES !== "undefined" ? DETROITS_AUTRES : []), ...(typeof POINTS_AUTRES !== "undefined" ? POINTS_AUTRES : [])]) l.push([p.nom, "Point critique", "points-critiques.html#" + slug(p.nom)]);
    index = l.filter(x => x[0] && x[2]).map(x => [...x, net(x[0])]);
  }
  function ouvrir() {
    if (!dlg) {
      dlg = elt("dialog", "cmd nuit"); dlg.setAttribute("aria-label", "Rechercher dans L’Atlas");
      dlg.innerHTML = `<input type="text" role="combobox" aria-expanded="true" aria-controls="cmdL" aria-autocomplete="list" aria-label="Rechercher" placeholder="Un pays, un métal, un détroit…" autocomplete="off" spellcheck="false"><ul id="cmdL" role="listbox" aria-label="Résultats"></ul><p class="cmd-p"><span><kbd>↑</kbd> <kbd>↓</kbd> choisir</span><span><kbd>Entrée</kbd> ouvrir</span><span><kbd>Échap</kbd> fermer</span></p>`;
      document.body.append(dlg);
      const q = dlg.querySelector("input"), L = dlg.querySelector("ul"); let k = 0;
      const marquer = () => { [...L.querySelectorAll("a")].forEach((a, i) => { a.setAttribute("aria-selected", i === k); if (i === k) { a.scrollIntoView({ block: "nearest" }); q.setAttribute("aria-activedescendant", a.id); } }); };
      const rendre = () => {
        const t = net(q.value.trim()); if (!index) { L.innerHTML = '<li class="cmd-v">Chargement…</li>'; return; }
        const r = (t ? index.filter(x => x[3].includes(t)).sort((a, b) => (b[3].startsWith(t) - a[3].startsWith(t)) || a[3].length - b[3].length) : index).slice(0, t ? 12 : 8);
        k = 0; L.innerHTML = r.map((x, i) => `<li role="presentation"><a role="option" id="cmd${i}" href="${esc(x[2])}" tabindex="-1"><span>${esc(x[0])}</span><small>${x[1]}</small></a></li>`).join("") || '<li class="cmd-v">Aucun résultat. Essayez un autre nom.</li>'; marquer();
      };
      q.addEventListener("input", rendre); dlg.rendre = rendre;
      q.addEventListener("keydown", e => { const n = L.querySelectorAll("a").length; if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (n) { k = (k + (e.key === "ArrowDown" ? 1 : n - 1)) % n; marquer(); } } else if (e.key === "Enter") { e.preventDefault(); L.querySelectorAll("a")[k]?.click(); } });
      L.addEventListener("click", e => { if (e.target.closest("a")) dlg.close(); });
      dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener("keydown", e => e.stopPropagation());
    }
    dlg.showModal(); const q = dlg.querySelector("input"); q.value = ""; dlg.rendre(); q.focus();
    if (!index) construire().then(() => dlg.rendre());
  }
  document.addEventListener("keydown", e => {
    if (dlg?.open) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" || e.key === "/" && !e.ctrlKey && !e.target.closest("input,textarea,select,[contenteditable]")) { e.preventDefault(); ouvrir(); }
  });
  document.getElementById("cmdO")?.addEventListener("click", ouvrir);

  /* ---------- Magic Card : une lueur suit le pointeur sur les cartes ---------- */
  const CARTES = "a.card, .el, .tk, .pt-card, .acard, .art, .tuile";
  if (!calme && matchMedia("(hover: hover)").matches) document.addEventListener("pointermove", e => { const c = e.target.closest?.(CARTES); if (!c) return; const b = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - b.left + "px"); c.style.setProperty("--my", e.clientY - b.top + "px"); }, { passive: true });

  /* ---------- Mise en place ---------- */
  if (!calme) $$(".kpi b, .sc-val, .hc b, .leaf-value, .value > b, .k b").forEach(e => voir.observe(e));
  $$(".seg, .mode-switch, .nav").forEach(pilule);
  $$(".bandeau.nuit").forEach(faisceau);
  $$("[data-courants]").forEach(e => { let o = {}; try { o = JSON.parse(e.dataset.courants || "{}"); } catch { /* réglages par défaut */ } if (!courants(e, o)) e.remove(); });
  $$(".stage").forEach(eau);
  return { rouler, courants, ouvrir, faisceau };
})();
