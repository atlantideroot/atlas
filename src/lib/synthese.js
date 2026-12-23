/* « Synthèse » : réunit les résultats des autres outils. Aucun chiffre n'est recalculé autrement : bilan (Mon exposition), classer (Scénarios),
   calculer et frontiere (Impact financier), amont (Dépendances cachées). Propre à cette page : le choix de la crise à montrer,
   la première mesure du plan, et la vérification de l'origine des nouveaux pays du plan. */
import { bilan, parts, ressource } from "./exposition.js";
import { attendue, autreRepartition, calculer, chiffrable, classerPertes, crises, mesuresDe, perte, pretes, proteger } from "./impact.js";
import { amont } from "./amont.js";
import { classer, complet } from "./scenarios.js";

const PAREIL = 1e-9, COMMUN = .1, FLOU = .5;

/* Mêmes entrées que la page Impact financier : crises comparées, crises retenues pour le plan, poids et taux */
export function entrees(d, reg) {
  const toutes = crises(d, reg), liste = toutes.filter(c => c.genre === "crise" ? !reg.sans.includes(c.id) : reg.avec.includes(c.id)), frequences = liste.filter(c => reg.freq[c.id]).length, an = reg.but === "an" && frequences > 0;
  return { toutes, liste, frequences, an, poids: an ? liste.map(c => reg.freq[c.id] ? 1 / reg.freq[c.id] : 0) : null, taux: { portage: reg.portage, surcout: reg.surcout } };
}

/* La crise à montrer : la plus chère en marge ; sans marge saisie ou sans perte, la première du classement de Scénarios */
export function risque(d, E, reg) {
  const b = bilan(d), argent = pretes(d).length > 0, pertes = argent ? classerPertes(E.toutes.map(c => calculer(d, c, reg))) : [], chere = pertes[0]?.total > 0 ? pertes[0] : null;
  const m = chere ? null : classer(d)[0].m, pire = chere || calculer(d, { id: m.id, genre: "crise", nom: m.nom, s: complet(m.s) }, reg);
  /* avec une marge, seuls comptent les achats nécessaires à une activité, comme dans Impact financier */
  const utiles = new Set(chere ? chere.achats.map(a => a.x.id) : pire.r.lignes.map(x => x.id)), manquent = pire.r.lignes.filter(x => x.rupture && utiles.has(x.id)).sort((a, c) => a.tient - c.tient || c.manque - a.manque);
  return { b, argent, pertes, chere, pire, manquent, marge: argent ? pretes(d).reduce((s, a) => s + a.marge, 0) : 0 };
}
/* jours de manque regroupés en périodes : [[premier jour, nombre de jours]] */
export function periodes(manques) {
  const l = []; manques.forEach((m, t) => { if (m <= 1e-6) return; const p = l.at(-1); if (p && p[0] + p[1] === t) p[1]++; else l.push([t, 1]); }); return l;
}
/* Sans marge : jours de stock en plus pour ne jamais manquer dans cette crise, et autre répartition possible */
export const sansMarge = (d, x) => ({ jours: Math.ceil(x.besoin - x.stock - 1e-6), rep: autreRepartition(d.intrants.find(i => i.id === x.id), d.pays) });

/* Le plan de la page Impact financier, relu mesure par mesure. La première : celle dont l'absence laisserait le plus de pertes. */
export function lirePlan(res, point, reg) {
  const { P, d, liste, poids, taux } = res, choix = point.choix, reste = perte(P, choix, poids), rang = new Map(P.V.map((v, a) => [v.i.id, a]));
  const mesures = mesuresDe(P, choix, taux).map(m => { const a = rang.get(m.i.id); return { ...m, cout: m.stock + m.pays, utile: perte(P, choix.map((q, i) => i === a ? 0 : q), poids) - reste }; }).sort((a, b) => b.utile - a.utile || a.cout - b.cout);
  const e = proteger(d, P, choix), crise = liste.map(c => ({ id: c.id, avant: calculer(d, c).total, apres: calculer(e, c).total })), S = k => crise.reduce((s, x) => s + x[k], 0);
  return { mesures, horsBudget: !mesures.length && res.F.points.length > 1, protege: e, cout: point.cout, immobilise: mesures.reduce((s, m) => s + m.immobilise, 0), avant: S("avant"), reste: S("apres"), an: { avant: attendue(crise, reg.freq, c => c.avant), apres: attendue(crise, reg.freq, c => c.apres) }, sansDepense: P.V.filter(v => !chiffrable(v.i)).map(v => v.i.k) };
}

/* ---------- Les nouveaux pays du plan ont-ils la même origine que les anciens ? ----------
   Pour chaque achat réparti autrement : un pays est « commun » si au moins 10 % de ce que vend un pays en hausse ET 10 % de ce que vendait un pays en baisse
   passent par lui (mine, usine ou transit). Même seuil que la fausse diversification. Le pays de l'acheteur n'est pas compté. */
const croisement = g => { const t = {}; for (const c of g.chaines) for (const a of new Set(c.suite)) t[a] = (t[a] || 0) + c.p; return t; };
export function origines(d, mesures) {
  return mesures.filter(m => m.rep).map(m => {
    const lire = f => amont({ ...d, intrants: [{ ...m.i, fournisseurs: f }] }).achats[0], avant = lire(m.i.fournisseurs), apres = lire(m.rep.fournisseurs), part = new Map(apres.lignes.map(g => [g.iso, g.part]));
    const baisse = avant.lignes.filter(g => g.part - (part.get(g.iso) || 0) >= 2.5).map(g => ({ iso: g.iso, de: croisement(g) }));
    const hausse = m.rep.gagnent.map(([iso, points]) => {
      const g = apres.lignes.find(x => x.iso === iso), de = croisement(g); let commun = null;
      for (const v of baisse) for (const [o, p] of Object.entries(de)) {
        if (o === d.pays || p < COMMUN || (v.de[o] || 0) < COMMUN) continue;
        const note = p * v.de[o]; if (commun && note <= commun.note + PAREIL) continue;
        const ch = g.chaines.filter(c => c.suite.includes(o)); commun = { iso: o, part: p, ancien: v.iso, partAncien: v.de[o], note, conf: Math.round(ch.reduce((s, c) => s + c.conf * c.p, 0) / p) };
      }
      return { iso, points, commun, inconnu: g.inconnu };
    });
    const communs = [...new Set(hausse.filter(h => h.commun).map(h => h.commun.iso))].map(iso => ({ iso, avant: avant.croise[iso] || 0, apres: apres.croise[iso] || 0, direct: apres.direct[iso] || 0, par: hausse.filter(h => h.commun?.iso === iso) })).sort((a, b) => b.apres - a.apres);
    return { i: m.i, hausse, communs, flous: hausse.filter(h => !h.commun && h.inconnu > FLOU) };
  });
}
/* Perte qui resterait dans la crise la plus chère si ces origines se confirment : la part du nouveau pays qui vient du pays commun est comptée chez ce dernier.
   Calculé seulement quand la crise vise ce pays et ne ferme aucun passage : ailleurs, la route changerait aussi et le résultat serait trompeur. */
export function siConfirme(plan, or, crise) {
  if (!crise || crise.s.passages.length) return null;
  const vise = (iso, k) => crise.s.pays.some(p => p[0] === iso && p[1]) || crise.s.restrictions.some(r => r[0] === iso && r[1] === k && r[2]); let change = false;
  const intrants = plan.protege.intrants.map(i => {
    const o = or.find(x => x.i.id === i.id); if (!o) return i; const m = new Map(parts(i.fournisseurs));
    for (const h of o.hausse) if (h.commun && h.commun.iso !== h.iso && vise(h.commun.iso, i.k)) { const q = m.get(h.iso) * h.commun.part; change = true; m.set(h.iso, m.get(h.iso) - q); m.set(h.commun.iso, (m.get(h.commun.iso) || 0) + q); }
    return { ...i, fournisseurs: [...m] };
  });
  if (!change) return null;
  const prevu = calculer(plan.protege, crise).total, confirme = calculer({ ...plan.protege, intrants }, crise).total;
  return confirme > prevu + 1e-6 ? { avant: crise.total, prevu, confirme } : null;
}

/* Ce qui manque au dossier : achats sans pays ou sans dépense, activités incomplètes, achats rattachés à aucune activité */
export function manques(d) {
  const ok = d.intrants.filter(i => ressource(i.k)), act = d.activites, prete = pretes(d), cites = new Set(prete.flatMap(a => a.achats)), ids = new Set(prete.map(a => a.id));
  return { sansPays: ok.filter(i => !parts(i.fournisseurs).length).map(i => i.k), sansDepense: ok.filter(i => parts(i.fournisseurs).length && !(i.depense > 0)).map(i => i.k), incompletes: act.filter(a => !ids.has(a.id)), libres: prete.length ? ok.filter(i => parts(i.fournisseurs).length && !cites.has(i.id)).map(i => i.k) : [] };
}
