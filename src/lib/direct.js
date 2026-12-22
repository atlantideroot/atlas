/* Cotations en direct de la page Prix : contrats perpétuels de Binance (flux public, sans clé), reçus chaque seconde
   par le navigateur ; repli sur Hyperliquid (toutes les 3 s) si Binance ne répond pas. */
import { useSyncExternalStore } from "react";
import { hyperliquid } from "./cours.js";
export const DIRECT = [
  ["BZUSDT", "BRENTOIL", "petrole", "Brent", "Contrat perpétuel", "$/baril", 2],
  ["CLUSDT", "CL", "petrole", "WTI", "Contrat perpétuel", "$/baril", 2],
  ["NATGASUSDT", "NATGAS", "gaz", "Gaz naturel, États-Unis", "Contrat perpétuel, référence Henry Hub", "$/MMBtu", 3],
  ["COPPERUSDT", "COPPER", "cuivre", "Cuivre, États-Unis", "Contrat perpétuel, référence COMEX", "$/livre", 3],
  ["XAUUSDT", "GOLD", "or", "Or", "Contrat perpétuel", "$/once", 2],
  ["XPTUSDT", "PLATINUM", "platine", "Platine", "Contrat perpétuel", "$/once", 2],
  ["XPDUSDT", "PALLADIUM", "platine", "Palladium", "Contrat perpétuel", "$/once", 2],
  ["URNMUSDT", "URNM", "uranium", "Mines d’uranium (fonds URNM)", "Contrat perpétuel sur un fonds d’actions, pas le métal", "$/part", 2]
].map(([bn, hl, cle, nom, detail, unite, dec]) => ({ id: "live-" + bn, bn, hl, cle, nom, detail, unite, dec, freq: "direct", source: "Marché en ligne", h: [], n: 0, bouge: "" }));

const parBn = new Map(DIRECT.map(x => [x.bn, x])), abonnes = new Set(), aPeindre = new Set();
let dernier = 0, ws = null, essais = 0, repli = null, dernierBn = Date.now(), lance = false, etat = { ok: false, dernier: 0 };
function recu(x, v, p) { if (Number.isFinite(p)) x.p = p; if (Number.isFinite(v) && v > 0) { x.v = v; dernier = Date.now(); } aPeindre.add(x); }
/* au plus une mise à jour de l'écran par seconde */
function battre() {
  if (document.hidden) return;
  for (const x of aPeindre) { x.bouge = x.vu === undefined || x.v === x.vu ? "" : x.v > x.vu ? "f-up" : "f-down"; x.vu = x.v; x.n++; }
  aPeindre.clear(); etat = { ok: dernier > 0 && Date.now() - dernier < 15000, dernier }; abonnes.forEach(f => f());
}
/* prix d'il y a 24 heures (le flux ne l'envoie qu'à chaque échange) et courbe, un point par heure */
const historique = () => Promise.all(DIRECT.map(async x => {
  try {
    const j = await (await fetch(`https://fapi.binance.com/fapi/v1/ticker/24hr?symbol=${x.bn}`)).json(); if (+j.openPrice > 0) x.p = +j.openPrice;
    const k = await (await fetch(`https://fapi.binance.com/fapi/v1/klines?symbol=${x.bn}&interval=1h&limit=24`)).json(); x.h = k.map(c => +c[4]); aPeindre.add(x);
  } catch { /* courbe absente : sans conséquence */ }
}));
function brancher() {
  ws = new WebSocket("wss://fstream.binance.com/market/stream?streams=" + DIRECT.flatMap(x => [x.bn.toLowerCase() + "@markPrice@1s", x.bn.toLowerCase() + "@ticker"]).join("/"));
  ws.onmessage = e => {
    const m = JSON.parse(e.data).data, x = parBn.get(m.s); if (!x) return;
    essais = 0; dernierBn = Date.now(); if (repli) { clearInterval(repli); repli = null; }
    if (m.e === "markPriceUpdate") recu(x, +m.p, NaN); else if (m.e === "24hrTicker") recu(x, NaN, +m.o);
  };
  ws.onclose = () => { ws = null; setTimeout(() => { if (!ws) brancher(); }, Math.min(30000, 1000 * 2 ** essais++)); };
}
async function relayer() {
  if (document.hidden) return;
  try { const h = await hyperliquid(); if (repli) for (const x of DIRECT) { const k = h.get(x.hl); if (k) recu(x, +k.markPx, +k.prevDayPx); } } catch { /* nouvel essai au prochain passage */ }
}
function lancer() {
  brancher(); historique(); setInterval(historique, 15 * 60000); setInterval(battre, 1000);
  setInterval(() => { if (!repli && !document.hidden && Date.now() - dernierBn > 8000) { repli = setInterval(relayer, 3000); relayer(); } }, 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { dernierBn = Date.now(); battre(); } });
}
const abonner = f => { abonnes.add(f); if (!lance) { lance = true; lancer(); } return () => abonnes.delete(f); };
export const useDirect = () => useSyncExternalStore(abonner, () => etat);
export const useLigne = x => useSyncExternalStore(abonner, () => x.n);
