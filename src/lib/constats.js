/* Phrases et calculs communs à « Mon exposition » et au « Rapport complet » : règles fixes, aucune IA.
   Chaque constat : { n (gravité 1–5), cle, sujet, texte, lien, iso, k, passage }. */
import { aProfil, fmt, ficheUrl, nomPays, paysUrl, slug } from "./donnees.js";
import { LG } from "./langue.js";
import { SCENARIOS, detour, nomPassage, repartir, simuler } from "./exposition.js";

/* ---------- Formats ---------- */
export const me = x => { const t = fmt(x, x > 0 && x < 1 ? 2 : x < 10 ? 1 : 0); return LG === "en" ? `€${t}M` : `${t}\u00a0M€`; };
export const pc = x => `${x > 0 && x < 1 ? fmt(x, 1) : fmt(x, 0)}\u00a0%`;
export const enJours = x => { const j = Math.round(x); return j === 1 ? "1\u00a0jour" : `${fmt(j, 0)}\u00a0jours`; };
export const urlPassage = nom => `points-critiques.html#${slug(nom)}`;
export const urlPays = iso => aProfil(iso) ? paysUrl(iso) : null;
export const urlAlternatives = k => `alternatives.html?k=${encodeURIComponent(k)}`;
export { ficheUrl };

/* ---------- Les quatre composantes du score ---------- */
export const FACTEURS = {
  concentration: { nom: "Concentration de vos fournisseurs", texte: "Plus vos achats dépendent d’un petit nombre de pays, plus ce chiffre monte.", court: "peu de pays fournisseurs" },
  pays: { nom: "Risque des pays fournisseurs", texte: "Conflits, tensions et limites à l’exportation dans les pays qui vous fournissent.", court: "risque des pays fournisseurs" },
  passage: { nom: "Détroits et canaux sur la route", texte: "Le passage le plus risqué entre chaque fournisseur et vous, selon la route maritime probable.", court: "détroits sur la route" },
  marche: { nom: "Concentration du marché mondial", texte: "Quand peu de pays produisent une ressource, il est plus difficile de changer de fournisseur.", court: "marché mondial concentré" }
};
/* composantes du dossier entier : même pondération que le score (dépense × importance) */
export function composantes(b) {
  const w = x => Math.max(.1, x.depense) * x.vital, W = b.lignes.reduce((s, x) => s + w(x), 0) || 1;
  return Object.fromEntries(Object.keys(FACTEURS).map(k => [k, b.lignes.reduce((s, x) => s + w(x) * x.composantes[k], 0) / W]));
}
export const premierFacteur = (c, poids) => Object.keys(c).sort((a, b) => c[b] * poids[b] - c[a] * poids[a])[0];

/* ---------- Points faibles ---------- */
export function pointsFaibles(b, pays) {
  const l = [], total = b.depense || 1;
  for (const x of b.lignes) {
    const k = x.k, sujet = x.r.nom, un = x.lignes[0], poser = (n, cle, texte, o = {}) => l.push({ n: Math.min(5, n + (x.vital === 3 ? .5 : 0)), cle: cle + k + (o.iso || "") + (o.passage || ""), sujet, texte, k, ...o });
    if (un.iso !== pays && un.part >= 99.5) poser(4.4, "seul", `Tout vient d’un seul pays (${nomPays(un.iso)}).`, { iso: un.iso, lien: "alternatives" });
    else if (un.iso !== pays && un.part >= 60) poser(3.6 + un.part / 200, "seul", `Un seul pays fournit ${pc(un.part)} de vos achats (${nomPays(un.iso)}).`, { iso: un.iso, lien: "alternatives" });
    let route = null, ferme = null;
    for (const g of x.lignes) {
      const p = nomPays(g.iso), o = { iso: g.iso, lien: "alternatives" };
      if (g.pays.restriction && g.part >= 5) poser(g.pays.n - .6 + g.part / 200, "restriction", `Exportation restreinte ou menacée pour ${pc(g.part)} de vos achats (${p}). ${g.pays.restriction}.`, o);
      else if (g.pays.tension >= 4 && g.part >= 15) poser(3 + g.part / 100, "tension", `${pc(g.part)} de vos achats viennent d’un pays en forte tension (${p}).`, o);
      if (g.part < 10 || g.route?.mode !== "mer") continue;
      for (const q of g.passages) {
        const t = detour(g.iso, pays, [q.nom]); if (!t) continue;
        if (t.coupe) { if (!ferme || g.part > ferme.part) ferme = { part: g.part, iso: g.iso, q }; }
        else if (t.jours > x.stock && (!route || t.jours > route.j)) route = { j: t.jours, iso: g.iso, q };
      }
      if (g.route.jours > x.stock) poser(3.4, "trajet", `Votre stock (${enJours(x.stock)}) est plus court qu’un trajet depuis le fournisseur (${p}, environ ${enJours(g.route.jours)} de mer).`, { iso: g.iso, lien: "saisie" });
    }
    if (ferme) poser(3.2 + ferme.part / 100, "coupe", `Aucune autre route maritime si ce passage ferme : ${nomPassage(ferme.q.nom)} (${nomPays(ferme.iso)}, ${pc(ferme.part)} de vos achats).`, { iso: ferme.iso, passage: ferme.q.nom, lien: "scenarios" });
    if (route) poser(3.3, "detour", `Votre stock (${enJours(x.stock)}) ne couvre pas le détour à prévoir si ce passage ferme : ${nomPassage(route.q.nom)} (environ ${enJours(route.j)} de plus depuis ce pays : ${nomPays(route.iso)}).`, { iso: route.iso, passage: route.q.nom, lien: "scenarios" });
    if (x.vital === 3 && x.stock < 30) poser(3, "stock", `Achat indispensable avec moins d’un mois de stock (${enJours(x.stock)}).`, { lien: "saisie" });
  }
  for (const p of b.passages) { const v = 100 * p.depense / total; if (v >= 30 && p.risque >= 3) l.push({ n: Math.min(5, p.risque - .4 + v / 200), cle: "passage" + p.nom, sujet: nomPassage(p.nom), texte: `${pc(v)} de vos dépenses passent par ce point.`, passage: p.nom, lien: "scenarios" }); }
  for (const p of b.pays) { const v = 100 * p.depense / total; if (p.iso !== pays && (p.ressources.length >= 3 || v >= 40) && b.lignes.length > 1) l.push({ n: Math.min(5, (p.n >= 3 ? 3 : 2) + v / 60), cle: "pays" + p.iso, sujet: nomPays(p.iso), texte: p.ressources.length > 1 ? `${p.ressources.length} de vos achats dépendent de ce pays, soit ${pc(v)} de vos dépenses.` : `Un de vos achats dépend de ce pays, soit ${pc(v)} de vos dépenses.`, iso: p.iso, lien: "alternatives" }); }
  return l.sort((a, b) => b.n - a.n);
}
/* Ce qui empêche de changer tout de suite de fournisseur, d'après les précisions saisies ; liste vide si rien n'est saisi */
export const moisDe = m => new Date(+m.slice(0, 4), +m.slice(5) - 1, 1).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
export function contraintes(i, auj = new Date()) {
  const l = [], ici = auj.toISOString().slice(0, 7); if (i.contrat && i.contrat >= ici) l.push(`contrat en cours jusqu’à : ${moisDe(i.contrat)}`);
  if (i.delai) l.push(`${enJours(i.delai)} pour qualifier un nouveau fournisseur`); return l;
}
export const mots = n => n >= 4 ? "À traiter d’abord" : n >= 3 ? "À surveiller" : "À connaître";

/* ---------- Tous les scénarios sur le dossier ---------- */
export const tester = d => SCENARIOS.map(s => { const r = simuler(d, s.s), t = r.touchees; return { ...s, ...r, ret: Math.max(0, ...t.map(x => x.jours)), manque: Math.max(0, ...r.lignes.map(x => x.manque)) }; })
  .sort((a, b) => b.ruptures.length - a.ruptures.length || b.arisque - a.arisque || b.touchees.length - a.touchees.length || b.ret - a.ret);

/* ---------- Options à étudier ----------
   { cle, sujet, texte, k } : répartition, stock, restrictions. Jamais un conseil d'achat ou de placement. */
export function options(d, b, essais) {
  const l = [];
  for (const x of b.lignes.slice(0, 6)) {
    const r = repartir(x, d.pays); if (!r || r.avant.score - r.apres.score < 4) continue;
    const mix = r.fournisseurs.map(([iso, v]) => `${nomPays(iso)} ${pc(v)}`).join(", ");
    l.push({ cle: "mix" + x.k, genre: "Répartition", sujet: x.r.nom, k: x.k, gain: r.avant.score - r.apres.score, texte: `Étudier une autre répartition : ${mix}. Le score estimé passerait de ${r.avant.score} à ${r.apres.score}.` });
  }
  l.sort((a, b) => b.gain - a.gain).splice(4);
  const stock = new Map();
  for (const s of essais) for (const x of s.ruptures) { const j = Math.ceil(x.besoin - 1e-6); if (!stock.has(x.k) || j > stock.get(x.k).j) stock.set(x.k, { j, x, s }); }
  for (const { j, x, s } of [...stock.values()].sort((a, b) => b.x.vital - a.x.vital || b.j - a.j).slice(0, 3)) l.push({ cle: "stock" + x.k, genre: "Stock", sujet: x.r.nom, k: x.k, texte: `Chiffrer le coût d’un stock plus long : environ ${enJours(j)} seraient nécessaires, contre ${enJours(x.stock)} aujourd’hui, pour tenir ${enJours(s.s.duree)} dans ce scénario : ${s.nom}.` });
  let r = 0;
  for (const x of b.lignes) { const g = x.lignes.filter(y => y.pays.restriction && y.part >= 5); if (g.length && r++ < 5) l.push({ cle: "licence" + x.k, genre: "Restriction", sujet: x.r.nom, k: x.k, texte: `Vérifier avec vos fournisseurs l’état des autorisations et les délais (${g.map(y => nomPays(y.iso)).join(", ")}). ${[...new Set(g.map(y => y.pays.restriction))].join(" ; ")}.` }); }
  return l;
}
