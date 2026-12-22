/* =====================================================================
   Page Prix : tableau de bord des indices.
   - EN DIRECT : contrats perpétuels de Binance (flux public, sans clé), reçus chaque seconde
     par le navigateur ; repli sur Hyperliquid (toutes les 3 s) si Binance ne répond pas.
   - RELEVÉS : assets/data/prix.js, généré par scripts/collect_prix.py.
   - SOUS LICENCE : indices réservés aux abonnés ; nom et lien vers l'éditeur, jamais de valeur.
   ===================================================================== */
(() => {
  /* symbole Binance, symbole Hyperliquid (marché « xyz »), fiche, nom, précision, unité, décimales */
  const DIRECT = [
    ["BZUSDT", "BRENTOIL", "petrole", "Brent", "Contrat perpétuel", "$/baril", 2],
    ["CLUSDT", "CL", "petrole", "WTI", "Contrat perpétuel", "$/baril", 2],
    ["NATGASUSDT", "NATGAS", "gaz", "Gaz naturel, États-Unis", "Contrat perpétuel, référence Henry Hub", "$/MMBtu", 3],
    ["COPPERUSDT", "COPPER", "cuivre", "Cuivre, États-Unis", "Contrat perpétuel, référence COMEX", "$/livre", 3],
    ["XAUUSDT", "GOLD", "or", "Or", "Contrat perpétuel", "$/once", 2],
    ["XPTUSDT", "PLATINUM", "platine", "Platine", "Contrat perpétuel", "$/once", 2],
    ["XPDUSDT", "PALLADIUM", "platine", "Palladium", "Contrat perpétuel", "$/once", 2],
    ["URNMUSDT", "URNM", "uranium", "Mines d’uranium (fonds URNM)", "Contrat perpétuel sur un fonds d’actions, pas le métal", "$/part", 2]
  ].map(([bn, hl, cle, nom, detail, unite, dec]) => ({ id: "live-" + bn, bn, hl, cle, nom, detail, unite, dec, freq: "direct", source: "Binance", url: "https://www.binance.com/fr/futures/" + bn, h: [] }));

  /* Indices de référence sous licence : [nom, éditeur, adresse] */
  const LICENCE = {
    petrole: [["Brent daté", "Platts"], ["Dubaï", "Platts"], ["Contrat à terme Brent", "ICE"], ["Contrat à terme WTI", "CME"], ["Murban", "ICE"], ["Oural", "Argus"], ["Western Canadian Select", "Argus"], ["Panier OPEP", "OPEP"]],
    raffines: [["Gazole basse teneur en soufre (contrat à terme)", "ICE"], ["Essence RBOB (contrat à terme)", "CME"], ["Kérosène, Rotterdam", "Platts"], ["Fioul 0,5 %, Singapour", "Platts"]],
    gaz: [["TTF (contrat à terme)", "ICE"], ["JKM, GNL Asie du Nord-Est", "Platts"], ["NBP (contrat à terme)", "ICE"], ["PEG, France", "EEX"], ["THE, Allemagne", "EEX"]],
    charbon: [["API 2, Rotterdam", "Argus"], ["API 4, Richards Bay", "Argus"], ["Newcastle", "globalCOAL"], ["Charbon à coke, Australie", "Platts"]],
    nucleaire: [["Enrichissement (UTS)", "UxC"], ["Conversion (UF₆)", "UxC"]],
    uranium: [["U₃O₈ spot", "UxC"], ["U₃O₈ long terme", "UxC"], ["Uranium spot", "TradeTech"]],
    electricite: [["Contrats à terme France", "EEX"], ["Contrats à terme Allemagne", "EEX"], ["Contrats à terme pays nordiques", "Euronext"]],
    hydrogene: [["HYDRIX, hydrogène vert", "EEX"], ["Évaluations de l’hydrogène", "Platts"], ["Coûts de l’hydrogène", "Argus"]],
    bioenergie: [["Éthanol, Rotterdam", "Platts"], ["Biodiesel FAME, Rotterdam", "Argus"], ["Granulés de bois, Europe", "Argus"]],
    stockage: [["Prix moyen des batteries lithium-ion", "BloombergNEF"], ["Cellules de batterie", "Benchmark"], ["Cellules LFP, Chine", "SMM"]],
    ammoniac: [["Ammoniac, Tampa", "Argus"], ["Ammoniac, Asie", "Platts"]],
    solaire: [["Modules photovoltaïques, Chine", "InfoLink"]],
    lithium: [["Carbonate de lithium (contrat à terme)", "GFEX"], ["Hydroxyde de lithium, Asie", "Fastmarkets"], ["Spodumène, Chine", "Fastmarkets"], ["Indice du lithium", "Benchmark"]],
    cobalt: [["Cobalt (contrat à terme)", "LME"], ["Hydroxyde de cobalt, Chine", "Fastmarkets"]],
    nickel: [["Nickel (contrat à terme)", "LME"], ["Nickel (contrat à terme)", "SHFE"]],
    cuivre: [["Cuivre (contrat à terme)", "LME"], ["Cuivre (contrat à terme)", "SHFE"], ["Frais de traitement du cuivre", "Fastmarkets"]],
    graphite: [["Graphite en paillettes, Chine", "Fastmarkets"], ["Graphite pour anodes", "Benchmark"]],
    "terres-rares": [["Oxyde de NdPr, Chine", "SMM"], ["Oxyde de dysprosium, Europe", "Fastmarkets"]],
    gallium: [["Gallium, Chine", "SMM"], ["Gallium, Rotterdam", "Fastmarkets"]],
    germanium: [["Germanium, Chine", "SMM"], ["Germanium, Rotterdam", "Fastmarkets"]],
    manganese: [["Minerai 44 %, Tianjin", "Fastmarkets"], ["Sulfate de manganèse, Chine", "SMM"]],
    silicium: [["Silicium (contrat à terme)", "GFEX"], ["Polysilicium (contrat à terme)", "GFEX"], ["Polysilicium", "InfoLink"]],
    platine: [["Platine, prix de référence", "LBMA"], ["Rhodium", "Johnson Matthey"]],
    vanadium: [["Ferrovanadium, Europe", "Fastmarkets"]],
    tungstene: [["APT, Rotterdam", "Fastmarkets"], ["Concentré, Chine", "SMM"]],
    antimoine: [["Antimoine, Rotterdam", "Fastmarkets"], ["Antimoine, Chine", "SMM"]],
    magnesium: [["Magnésium, Chine", "SMM"], ["Magnésium, Europe", "Fastmarkets"]],
    aluminium: [["Aluminium (contrat à terme)", "LME"], ["Alumine, Australie", "Platts"], ["Bauxite, Guinée", "Fastmarkets"]],
    etain: [["Étain (contrat à terme)", "LME"], ["Étain (contrat à terme)", "SHFE"]],
    fluorine: [["Fluorine acide, Chine", "Fastmarkets"]],
    titane: [["Éponge de titane, Europe", "Fastmarkets"]],
    niobium: [["Ferroniobium, Europe", "Fastmarkets"]],
    tantale: [["Tantalite", "Fastmarkets"]],
    chrome: [["Ferrochrome, Europe", "Fastmarkets"], ["Chromite, Afrique du Sud", "Fastmarkets"]],
    fer: [["Minerai de fer 62 % (IODEX)", "Platts"], ["Minerai de fer (contrat à terme)", "SGX"]],
    or: [["Or, prix de référence", "LBMA"], ["Or (contrat à terme)", "CME"]]
  };
  const EDITEURS = {
    Platts: "https://www.spglobal.com/commodity-insights/en", Argus: "https://www.argusmedia.com/", ICE: "https://www.ice.com/", CME: "https://www.cmegroup.com/",
    OPEP: "https://www.opec.org/", EEX: "https://www.eex.com/", globalCOAL: "https://www.globalcoal.com/", UxC: "https://www.uxc.com/", TradeTech: "https://www.uranium.info/",
    Euronext: "https://www.euronext.com/", BloombergNEF: "https://about.bnef.com/", Benchmark: "https://www.benchmarkminerals.com/", SMM: "https://www.metal.com/",
    InfoLink: "https://www.infolink-group.com/", GFEX: "http://www.gfex.com.cn/", Fastmarkets: "https://www.fastmarkets.com/", LME: "https://www.lme.com/",
    SHFE: "https://www.shfe.com.cn/", LBMA: "https://www.lbma.org.uk/", "Johnson Matthey": "https://matthey.com/", SGX: "https://www.sgx.com/"
  };
  const FREQ = { direct: "En direct", jour: "Quotidien", semaine: "Hebdomadaire", mois: "Mensuel", an: "Annuel" };
  const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

  const RELEVES = typeof PRIX !== "undefined" ? PRIX : [];
  const TOUS = [...DIRECT, ...RELEVES];
  const GROUPES = [...SOURCES_ENERGIE.map(s => ({ ...s, fam: "energie" })), ...MATERIAUX.map(m => ({ ...m, fam: "materiau" }))]
    .map(g => ({ cle: g.cle, nom: g.nom, fam: g.fam, lignes: TOUS.filter(x => x.cle === g.cle), licence: LICENCE[g.cle] || [] }));

  /* ---------- Formats ---------- */
  const decimales = x => x.dec ?? (Math.abs(x.v) >= 1000 ? 0 : Math.abs(x.v) >= 10 ? 2 : 3);
  const nb = (n, d) => n.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
  const signe = (n, d, suf = "") => (Number(n.toFixed(d)) > 0 ? "+" : Number(n.toFixed(d)) < 0 ? "−" : "") + nb(Math.abs(n), d) + suf;
  const quand = d => { const [a, m, j] = d.split("-"); return j ? `${+j} ${MOIS[m - 1]} ${a}` : m ? `${MOIS[m - 1]} ${a}` : a; };
  const comparaison = x => {   /* « 15 déc. contre 14 déc. 2026 » : l'année n'est répétée que si elle change */
    const a = quand(x.d), b = quand(x.dp), an = x.d.slice(0, 4);
    return `${x.d.length > 4 && x.dp.startsWith(an) ? a.replace(" " + an, "") : a} contre ${b}`;
  };
  const sens = n => n > 0 ? "up" : n < 0 ? "down" : "flat";
  const courbe = h => {
    if (h.length < 2) return "";
    const a = Math.min(...h), b = Math.max(...h), W = 84, H = 24;
    const pts = h.map((v, i) => `${(1 + i * (W - 2) / (h.length - 1)).toFixed(1)},${(b === a ? H / 2 : H - 2 - (H - 4) * (v - a) / (b - a)).toFixed(1)}`).join(" ");
    return `<svg class="cv" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  };
  const cellules = x => {
    if (!Number.isFinite(x.v)) return { v: "…", abs: "…", pct: "…", s: "flat" };
    const d = decimales(x), e = x.v - x.p, ok = Number.isFinite(x.p) && x.p !== 0;
    return { v: nb(x.v, d), abs: ok ? signe(e, d) : "—", pct: ok ? signe(100 * e / Math.abs(x.p), 2, " %") : "—", s: ok ? sens(Number(e.toFixed(d))) : "flat" };
  };

  /* ---------- Tableau ---------- */
  const rangee = x => {
    const c = cellules(x), dir = x.freq === "direct";
    return `<tr data-id="${esc(x.id)}" class="${dir ? "dir" : ""}">
      <th scope="row"><span class="nm">${esc(x.nom)}</span><span class="dt">${esc(x.detail)}</span></th>
      <td class="n v"><b>${c.v}</b><span class="un">${esc(x.unite)}</span></td>
      <td class="n abs ${c.s}">${c.abs}</td><td class="n pct ${c.s}">${c.pct}</td>
      <td class="tend">${courbe(x.h)}</td>
      <td class="maj"><span class="fq ${x.freq}">${FREQ[x.freq]}</span><span class="dt qd">${dir ? "sur 24 heures" : comparaison(x)}</span></td>
      <td class="src"><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.source)}</a></td></tr>`;
  };
  const etat = { fam: "", freq: "", q: "" };
  const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  function rendre() {
    const q = norm(etat.q.trim());
    let n = 0;
    $("groupes").innerHTML = GROUPES.map(g => {
      if (etat.fam && g.fam !== etat.fam) return "";
      const tout = !q || norm(g.nom).includes(q);
      const l = g.lignes.filter(x => (!etat.freq || x.freq === etat.freq) && (tout || norm(x.nom + " " + x.detail + " " + x.source).includes(q)));
      const lic = etat.freq ? [] : g.licence.filter(([a, b]) => tout || norm(a + " " + b).includes(q));
      if (!l.length && !lic.length) return "";
      n += l.length;
      return `<section class="grp" id="${esc(g.cle)}" style="--c:${COLORS[g.cle] || COLORS.accent}">
        <h2><a href="${ficheUrl(g.cle)}">${esc(g.nom)}</a></h2>
        ${l.length ? `<div class="tw"><table class="px"><thead><tr><th scope="col">Indice</th><th scope="col" class="n">Dernier</th><th scope="col" class="n">Variation</th><th scope="col" class="n">%</th><th scope="col" class="tend">Tendance</th><th scope="col" class="maj">Mise à jour</th><th scope="col" class="src">Source</th></tr></thead><tbody>${l.map(rangee).join("")}</tbody></table></div>`
          : `<p class="rien">Aucun prix en accès libre pour cette ressource.</p>`}
        ${lic.length ? `<details class="lic" ${!l.length || q ? "open" : ""}><summary>${lic.length} ${lic.length > 1 ? "autres indices" : "autre indice"} sous licence</summary><ul>${lic.map(([a, b]) => `<li>${esc(a)} <a href="${EDITEURS[b]}" target="_blank" rel="noopener">${esc(b)}</a></li>`).join("")}</ul></details>` : ""}
      </section>`;
    }).join("") || `<p class="empty">Aucun indice ne correspond à cette recherche.</p>`;
    $("compte").textContent = `${n} indice${n > 1 ? "s" : ""}`;
  }

  /* ---------- Bandeau du direct ---------- */
  $("bandeau").innerHTML = DIRECT.map(x => `<a class="tk" href="#${x.cle}" data-id="${x.id}"><span class="nm">${esc(x.nom)}</span><b>…</b><span class="un">${esc(x.unite)}</span><span class="ch flat">…</span></a>`).join("");

  /* Écrit au plus une fois par seconde les valeurs reçues ; surligne brièvement ce qui a bougé. */
  const aPeindre = new Set();
  function peindre() {
    if (document.hidden) return;
    for (const x of aPeindre) {
      const c = cellules(x), s = x.vu === undefined ? "" : x.v > x.vu ? "f-up" : x.v < x.vu ? "f-down" : "";
      x.vu = x.v;
      const t = document.querySelector(`.tk[data-id="${x.id}"]`), r = document.querySelector(`tr[data-id="${x.id}"]`);
      t.querySelector("b").textContent = c.v;
      const ch = t.querySelector(".ch"); ch.textContent = c.pct; ch.className = "ch " + c.s;
      if (r) {
        r.querySelector(".v b").textContent = c.v;
        for (const [k, v] of [["abs", c.abs], ["pct", c.pct]]) { const e = r.querySelector("." + k); e.textContent = v; e.className = `n ${k} ${c.s}`; }
        r.querySelector(".tend").innerHTML = courbe(x.h);
        r.querySelector(".src a").textContent = x.source;
      }
      if (s) for (const e of [t, r?.querySelector(".v")]) if (e) { e.classList.remove("f-up", "f-down"); void e.offsetWidth; e.classList.add(s); }
    }
    aPeindre.clear();
  }
  setInterval(peindre, 1000);

  /* ---------- Réception ---------- */
  const parBn = new Map(DIRECT.map(x => [x.bn, x]));
  let dernier = 0, ws = null, essais = 0, repli = null, dernierBn = Date.now();
  function recu(x, v, p, source) {
    if (Number.isFinite(p)) x.p = p;
    if (Number.isFinite(v) && v > 0) { x.v = v; dernier = Date.now(); }
    x.source = source; aPeindre.add(x);
  }
  function statut() {
    const age = Date.now() - dernier, ok = dernier && age < 15000;
    $("statut").className = "statut " + (ok ? "ok" : "ko");
    $("statutTxt").textContent = ok ? `En direct, ${new Date(dernier).toLocaleTimeString("fr-FR")}` : dernier ? `Direct interrompu depuis ${new Date(dernier).toLocaleTimeString("fr-FR")}` : "Connexion au direct…";
    $("bandeau").classList.toggle("vieux", !ok);
  }
  setInterval(statut, 1000);

  /* Prix d'il y a 24 heures (le flux ne l'envoie qu'à chaque échange) et courbe, un point par heure */
  const historique = () => Promise.all(DIRECT.map(async x => {
    try {
      const j = await (await fetch(`https://fapi.binance.com/fapi/v1/ticker/24hr?symbol=${x.bn}`)).json();
      if (+j.openPrice > 0) x.p = +j.openPrice;
      const k = await (await fetch(`https://fapi.binance.com/fapi/v1/klines?symbol=${x.bn}&interval=1h&limit=24`)).json();
      x.h = k.map(c => +c[4]); aPeindre.add(x);
    } catch { /* courbe absente : sans conséquence */ }
  }));
  function brancher() {
    const flux = DIRECT.flatMap(x => [x.bn.toLowerCase() + "@markPrice@1s", x.bn.toLowerCase() + "@ticker"]).join("/");
    ws = new WebSocket("wss://fstream.binance.com/market/stream?streams=" + flux);
    ws.onmessage = e => {
      const m = JSON.parse(e.data).data, x = parBn.get(m.s);
      if (!x) return;
      essais = 0; dernierBn = Date.now(); arreterRepli();
      if (m.e === "markPriceUpdate") recu(x, +m.p, NaN, "Binance");
      else if (m.e === "24hrTicker") recu(x, NaN, +m.o, "Binance");
    };
    ws.onclose = () => { ws = null; setTimeout(() => { if (!ws) brancher(); }, Math.min(30000, 1000 * 2 ** essais++)); };
  }
  async function hyperliquid() {
    if (document.hidden) return;
    try {
      const [m, c] = await (await fetch("https://api.hyperliquid.xyz/info", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "metaAndAssetCtxs", dex: "xyz" }) })).json();
      if (!repli) return;
      const parNom = new Map(m.universe.map((u, i) => [u.name.split(":").pop(), c[i]]));
      for (const x of DIRECT) { const k = parNom.get(x.hl); if (k) recu(x, +k.markPx, +k.prevDayPx, "Hyperliquid"); }
    } catch { /* nouvel essai au prochain passage */ }
  }
  function arreterRepli() { if (repli) { clearInterval(repli); repli = null; } }
  setInterval(() => {   /* Binance muet depuis 8 s : on passe au repli, tout en continuant d'essayer Binance */
    if (!repli && !document.hidden && Date.now() - dernierBn > 8000) { repli = setInterval(hyperliquid, 3000); hyperliquid(); }
  }, 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { dernierBn = Date.now(); peindre(); } });

  /* ---------- Démarrage ---------- */
  const total = GROUPES.reduce((s, g) => s + g.licence.length, 0);
  $("chiffres").textContent = `${DIRECT.length} cotations en direct, ${RELEVES.length} indices relevés automatiquement, ${total} indices sous licence signalés.`;
  if (typeof PRIX_META !== "undefined") $("releve").textContent = `Dernier changement relevé le ${new Date(PRIX_META.majT).toLocaleString("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}.`;
  for (const [id, k] of [["fFam", "fam"], ["fFreq", "freq"]]) $(id).addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    etat[k] = b.dataset.v; $(id).querySelectorAll("button").forEach(o => o.setAttribute("aria-pressed", o === b)); rendre();
  });
  $("q").addEventListener("input", e => { etat.q = e.target.value; rendre(); });
  rendre(); statut(); brancher(); historique(); setInterval(historique, 15 * 60000);
  if (location.hash) requestAnimationFrame(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView());
})();
