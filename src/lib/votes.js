/* Votes des lecteurs (« Intéressant »), sans compte ni connexion. Chaque navigateur reçoit un identifiant
   anonyme ; les totaux sont partagés via Supabase (scripts/supabase_votes.sql). */
import { useSyncExternalStore } from "react";
const URL_ = "https://coenaprjwialrsjnypza.supabase.co", CLE = "sb_publishable_eUVvemnaDSWXq_kJs03SrQ_7cZRfE07";   // clé publique, faite pour être publique
const LS = "atlas-votes", LS_ID = "atlas-votant";
export const partage = !!(URL_ && CLE);
let miens = {}, votant = null;
try { miens = JSON.parse(localStorage.getItem(LS)) || {}; } catch { /* navigation privée */ }
/* l'identifiant n'est créé qu'au premier vote ; ceux créés d'office par les anciennes versions sont effacés */
const PERSONNE = "00000000-0000-0000-0000-000000000000";
try { votant = localStorage.getItem(LS_ID); if (votant && !Object.keys(miens).length) { localStorage.removeItem(LS_ID); votant = null; } } catch { /* navigation privée */ }
const identifier = () => { if (!votant) { votant = crypto.randomUUID(); try { localStorage.setItem(LS_ID, votant); } catch { /* navigation privée */ } } return votant; };
const ecrire = () => { try { localStorage.setItem(LS, JSON.stringify(miens)); } catch { /* navigation privée */ } };
const totaux = new Map(), abonnes = new Set(); let version = 0;
const prevenir = () => { version++; abonnes.forEach(f => f()); };
async function rpc(fn, args) {
  const r = await fetch(`${URL_}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: CLE, Authorization: `Bearer ${CLE}`, "Content-Type": "application/json" }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || r.status);
  return r.json();
}
export const total = id => totaux.get(id) ?? (miens[id] ? 1 : 0);
export const aVote = id => !!miens[id];
/* totaux par lots : la fonction SQL lit au plus 600 articles par appel */
export async function charger(ids) {
  if (!partage || !ids.length) return;
  try {
    const lots = []; for (let i = 0; i < ids.length; i += 500) lots.push(ids.slice(i, i + 500));
    const l = (await Promise.all(lots.map(x => rpc("totaux", { p_articles: x, p_votant: votant || PERSONNE })))).flat();
    ids.forEach(id => totaux.set(id, 0));
    for (const x of l) { totaux.set(x.article, x.n); if (x.moi && !miens[x.article]) miens[x.article] = Date.now(); }
    if (votant) ecrire(); prevenir();
  } catch (e) { console.warn("Votes indisponibles", e); }
}
/* mise à jour immédiate, corrigée par la réponse du serveur */
export async function basculer(id) {
  const oui = !miens[id], avant = total(id);
  if (oui) miens[id] = Date.now(); else delete miens[id];
  ecrire(); totaux.set(id, Math.max(0, avant + (oui ? 1 : -1))); prevenir();
  if (!partage) return;
  try { const n = await rpc("voter", { p_article: id, p_votant: identifier(), p_oui: oui }); if (Number.isFinite(n)) totaux.set(id, n); }
  catch (e) { if (oui) delete miens[id]; else miens[id] = Date.now(); ecrire(); totaux.set(id, avant); console.warn("Vote refusé", e); }
  prevenir();
}
export async function palmares(depuis) {
  if (!partage) return Object.entries(miens).filter(([, t]) => t >= depuis.getTime()).sort((a, b) => b[1] - a[1]).map(([article]) => ({ article, n: 1 }));
  try { return await rpc("palmares", { p_depuis: depuis.toISOString(), p_n: 30 }); } catch (e) { console.warn("Palmarès indisponible", e); return []; }
}
export const useVotes = () => useSyncExternalStore(f => { abonnes.add(f); return () => abonnes.delete(f); }, () => version);
