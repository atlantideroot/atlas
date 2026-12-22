/* =====================================================================
   Votes des lecteurs (« Intéressant ») — sans compte ni connexion.
   Chaque navigateur reçoit un identifiant anonyme aléatoire. Les totaux sont
   partagés via Supabase (voir scripts/supabase_votes.sql) ; tant que l'adresse
   et la clé publique ci-dessous sont vides, les votes restent sur l'appareil.
   ===================================================================== */
const VOTES_CONFIG = {
  url: "https://coenaprjwialrsjnypza.supabase.co",
  key: "sb_publishable_eUVvemnaDSWXq_kJs03SrQ_7cZRfE07"   /* clé publique (faite pour être publique) */
};

const Votes = (() => {
  const LS = "atlas-votes", LS_ID = "atlas-votant";
  const partage = !!(VOTES_CONFIG.url && VOTES_CONFIG.key);
  const lireLocal = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch { return {}; } };
  const ecrireLocal = m => { try { localStorage.setItem(LS, JSON.stringify(m)); } catch { /* navigation privée */ } };
  let votant;
  try {
    votant = localStorage.getItem(LS_ID);
    if (!votant) { votant = crypto.randomUUID(); localStorage.setItem(LS_ID, votant); }
  } catch { votant = crypto.randomUUID(); }

  const miens = lireLocal();            /* id → horodatage du vote (ms) */
  const totaux = new Map();             /* id → total connu */
  const abonnes = new Set();

  async function rpc(fn, args) {
    const r = await fetch(`${VOTES_CONFIG.url.replace(/\/$/, "")}/rest/v1/rpc/${fn}`, {
      method: "POST",
      headers: { apikey: VOTES_CONFIG.key, Authorization: `Bearer ${VOTES_CONFIG.key}`, "Content-Type": "application/json" },
      body: JSON.stringify(args)
    });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || r.status);
    return r.json();
  }
  const prevenir = id => abonnes.forEach(f => f(id));

  return {
    partage,
    total: id => totaux.get(id) ?? (miens[id] ? 1 : 0),
    aVote: id => !!miens[id],
    surChangement: f => abonnes.add(f),

    /* Totaux des articles affichés, par lots (la fonction SQL lit au plus 600 articles par appel). */
    async charger(ids) {
      if (!partage || !ids.length) return;
      try {
        const lots = [];
        for (let i = 0; i < ids.length; i += 500) lots.push(ids.slice(i, i + 500));
        const lignes = (await Promise.all(lots.map(l => rpc("totaux", { p_articles: l, p_votant: votant })))).flat();
        ids.forEach(id => totaux.set(id, 0));
        for (const l of lignes) {
          totaux.set(l.article, l.n);
          if (l.moi && !miens[l.article]) miens[l.article] = Date.now();
        }
        ecrireLocal(miens);
        prevenir(null);
      } catch (e) { console.warn("Votes indisponibles", e); }
    },

    /* Bascule le vote ; mise à jour immédiate, corrigée par la réponse du serveur. */
    async basculer(id) {
      const oui = !miens[id], avant = this.total(id);
      if (oui) miens[id] = Date.now(); else delete miens[id];
      ecrireLocal(miens);
      totaux.set(id, Math.max(0, avant + (oui ? 1 : -1)));
      prevenir(id);
      if (!partage) return;
      try {
        const n = await rpc("voter", { p_article: id, p_votant: votant, p_oui: oui });
        if (Number.isFinite(n)) totaux.set(id, n);
      } catch (e) {
        if (oui) delete miens[id]; else miens[id] = Date.now();
        ecrireLocal(miens);
        totaux.set(id, avant);
        console.warn("Vote refusé", e);
      }
      prevenir(id);
    },

    /* Palmarès depuis une date : [{article, n}] (en local : ses propres votes). */
    async palmares(depuis) {
      if (!partage) {
        return Object.entries(miens).filter(([, t]) => t >= depuis.getTime())
          .sort((a, b) => b[1] - a[1]).map(([article]) => ({ article, n: 1 }));
      }
      try { return await rpc("palmares", { p_depuis: depuis.toISOString(), p_n: 30 }); }
      catch (e) { console.warn("Palmarès indisponible", e); return []; }
    }
  };
})();
