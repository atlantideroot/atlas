/* Cotations du bandeau : huit contrats perpétuels relus toutes les 15 secondes quand l'onglet est visible.
   Proches du marché, ce ne sont pas les cours officiels (voir Méthode). */
import { useSyncExternalStore } from "react";
export const SUIVIS = [["BZUSDT", "BRENTOIL", "Brent"], ["CLUSDT", "CL", "WTI"], ["NATGASUSDT", "NATGAS", "Gaz US"], ["COPPERUSDT", "COPPER", "Cuivre"], ["XAUUSDT", "GOLD", "Or"], ["XPTUSDT", "PLATINUM", "Platine"], ["XPDUSDT", "PALLADIUM", "Palladium"], ["URNMUSDT", "URNM", "Mines d’uranium"]];
const val = new Map(), abonnes = new Set();
let dernier = 0, etat = { statut: "attente", liste: [] }, lance = false;
const json = async (u, o) => { const r = await fetch(u, { ...o, signal: AbortSignal.timeout(8000) }); if (!r.ok) throw Error(r.status); return r.json(); };
const nb = (v, d) => v.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
const poser = (k, v, p) => { if (v > 0 && p > 0) { val.set(k, { v, p }); dernier = Date.now(); } };
export async function hyperliquid() {
  const [m, c] = await json("https://api.hyperliquid.xyz/info", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "metaAndAssetCtxs", dex: "xyz" }) });
  return new Map(m.universe.map((u, i) => [u.name.split(":").pop(), c[i]]));
}
async function relever() {
  if (document.hidden) return;
  const r = await Promise.allSettled(SUIVIS.map(async ([k]) => { const j = await json(`https://fapi.binance.com/fapi/v1/ticker/24hr?symbol=${k}`); poser(k, +j.lastPrice, +j.openPrice); }));
  if (r.every(x => x.status === "rejected")) try {
    const h = await hyperliquid(); for (const [k, n] of SUIVIS) { const o = h.get(n); if (o) poser(k, +o.markPx, +o.prevDayPx); }
  } catch { /* nouvel essai au prochain passage */ }
  etat = { statut: !val.size ? "absent" : Date.now() - dernier > 90000 ? "vieux" : "direct", liste: SUIVIS.filter(l => val.has(l[0])).map(([k, , nom]) => {
    const { v, p } = val.get(k), x = Math.round((v / p - 1) * 10000) / 100;
    return { k, nom, prix: nb(v, v < 10 ? 3 : 2), var: `${x > 0 ? "+" : x < 0 ? "−" : ""}${nb(Math.abs(x), 2)} %`, sens: x > 0 ? "up" : x < 0 ? "down" : "" };
  }) };
  abonnes.forEach(f => f());
}
function abonner(f) {
  abonnes.add(f);
  if (!lance) { lance = true; relever(); setInterval(relever, 15000); document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - dernier > 15000) relever(); }); }
  return () => abonnes.delete(f);
}
export const useCours = () => useSyncExternalStore(abonner, () => etat);
