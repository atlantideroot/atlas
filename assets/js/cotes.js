/* =====================================================================
   Bandeau de cotations sous le menu (toutes les pages sauf Prix) : les huit contrats
   suivis en direct sur la page Prix, relus toutes les 15 secondes quand l'onglet est visible.
   Ce sont des contrats perpétuels, pas le cours officiel (voir Méthode).
   ===================================================================== */
(() => {
  const boite = document.getElementById("cotes"); if (!boite) return;
  const L = [["BZUSDT", "BRENTOIL", "Brent"], ["CLUSDT", "CL", "WTI"], ["NATGASUSDT", "NATGAS", "Gaz US"], ["COPPERUSDT", "COPPER", "Cuivre"], ["XAUUSDT", "GOLD", "Or"], ["XPTUSDT", "PLATINUM", "Platine"], ["XPDUSDT", "PALLADIUM", "Palladium"], ["URNMUSDT", "URNM", "Mines d’uranium"]];
  const val = new Map();
  let dernier = 0;
  const json = async (u, o) => { const r = await fetch(u, { ...o, signal: AbortSignal.timeout(8000) }); if (!r.ok) throw Error(r.status); return r.json(); };
  const nb = (v, d) => v.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
  function peindre() {
    const vieux = Date.now() - dernier > 90000;
    boite.classList.toggle("vieux", vieux);
    if (!val.size) { delete boite.dataset.n; const c = document.getElementById("cours"); if (c) c.innerHTML = "<li>Cotations indisponibles pour le moment</li>"; boite.innerHTML = '<span class="etat-c">Cotations indisponibles pour le moment</span><a class="tout" href="prix.html">Tous les prix</a>'; return; }
    const liste = L.filter(l => val.has(l[0])), neuf = boite.dataset.n !== String(liste.length);
    if (neuf) boite.innerHTML = L.filter(l => val.has(l[0])).map(([k, , nom]) => {
      return `<a href="prix.html" title="${nom} : contrat perpétuel en dollars, proche du marché sans être le cours officiel. Variation sur 24 heures.">${nom} <b></b><i></i></a>`;
    }).join("") + '<a class="tout" href="prix.html"></a>';
    boite.dataset.n = liste.length; boite.querySelector(".tout").textContent = (vieux ? "Direct interrompu · " : "") + "Tous les prix";
    const cours = document.getElementById("cours");   // tuile de l'accueil
    if (cours && neuf) cours.innerHTML = liste.map(l => `<li><span>${l[2]}</span><b></b><em></em></li>`).join("");
    liste.forEach(([k], i) => {
      const { v, p } = val.get(k), r = Math.round((v / p - 1) * 10000) / 100, t = nb(v, v < 10 ? 3 : 2), d = `${r > 0 ? "+" : r < 0 ? "−" : ""}${nb(Math.abs(r), 2)} %`, c = r > 0 ? "up" : r < 0 ? "down" : "";
      for (const [b, e] of [[boite.children[i].querySelector("b"), boite.children[i].lastElementChild], ...(cours ? [[cours.children[i].querySelector("b"), cours.children[i].querySelector("em")]] : [])]) { Vivant.rouler(b, t); e.textContent = d; e.className = c; }
    });
  }
  const poser = (k, v, p) => { if (v > 0 && p > 0) { val.set(k, { v, p }); dernier = Date.now(); } };
  async function relever() {
    if (document.hidden) return;
    const r = await Promise.allSettled(L.map(async ([k]) => { const j = await json(`https://fapi.binance.com/fapi/v1/ticker/24hr?symbol=${k}`); poser(k, +j.lastPrice, +j.openPrice); }));
    if (r.every(x => x.status === "rejected")) try {
      const [m, c] = await json("https://api.hyperliquid.xyz/info", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "metaAndAssetCtxs", dex: "xyz" }) });
      const parNom = new Map(m.universe.map((u, i) => [u.name.split(":").pop(), c[i]]));
      for (const [k, h] of L) { const o = parNom.get(h); if (o) poser(k, +o.markPx, +o.prevDayPx); }
    } catch { /* nouvel essai au prochain passage */ }
    peindre();
  }
  relever(); setInterval(relever, 15000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - dernier > 15000) relever(); });
})();
