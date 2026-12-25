/* Page « Scénarios » : état, adresse, phrases et mesures. Le calcul lui-même est dans lib/exposition.js (simuler, choc). */
import { fmt, nomPays, slug, srcLabel } from "./donnees.js";
import { LG } from "./langue.js";
import { BIBLIOTHEQUE } from "./bibliotheque.js";
import { PASSAGES, bilan, choc, nomPassage, paysConnus, ressource, simuler } from "./exposition.js";

/* ---------- Le scénario tient dans l'adresse ; tout ce qui est lu est vérifié ---------- */
export const SANS = { stock: 0, max: 0, delai: 60, conso: 0 };
export const VIDE = { passages: [], part: {}, pays: [], restrictions: [], prix: {}, duree: 90, montee: 0, reprise: 0, recharge: 20, reponse: SANS };
export const borne = (x, a, b, d) => Number.isFinite(+x) && x !== "" && x !== null && x !== undefined ? Math.max(a, Math.min(b, Math.round(+x))) : d;
export const complet = s => structuredClone({ ...VIDE, ...s, reponse: { ...SANS, ...s.reponse } });
/* une réponse sans effet s'écrit comme « pas de réponse » */
export const aReponse = s => !!(s.reponse.stock || s.reponse.max || s.reponse.conso);
export const nu = s => ({ ...s, reponse: SANS });
/* ce qui définit la crise ; la durée, le rythme et la réponse n'en changent pas le nom */
export const signature = s => JSON.stringify([s.passages.map(p => [p, s.part[p] ?? 100]).sort(), [...s.pays].sort(), [...s.restrictions].sort(), Object.entries(s.prix).filter(x => x[1]).sort()]);
/* un scénario prêt garde son identifiant ; si ses chocs sont changés, il devient un scénario sur mesure */
export const depuisModele = m => ({ ...complet(m.s), id: m.id });
export const modele = s => { const m = s.id && BIBLIOTHEQUE.find(x => x.id === s.id); return m && signature(complet(m.s)) === signature(s) ? m : undefined; };
export const estVide = s => !s.passages.some(p => (s.part[p] ?? 100) > 0) && !s.pays.some(x => x[1]) && !s.restrictions.some(x => x[2]) && !Object.values(s.prix).some(v => v);
export function lire(texte) {
  const q = new URLSearchParams(texte), connus = new Set(paysConnus().map(p => p[0])), liste = n => (q.get(n) || "").split(",").filter(Boolean).slice(0, 30), base = BIBLIOTHEQUE.find(m => m.id === q.get("s"));
  if (!base && !["p", "pays", "r", "x", "j", "s"].some(n => q.has(n))) return null;
  const s = base ? depuisModele(base) : complet({});
  if (!base) {
    for (const [x, v] of liste("p").map(x => x.split(":"))) { const p = PASSAGES.find(y => slug(y) === x); if (p && !s.passages.includes(p)) { s.passages.push(p); if (v !== undefined && borne(v, 0, 100, 100) < 100) s.part[p] = borne(v, 0, 100, 100); } }
    for (const [iso, v] of liste("pays").map(x => x.split(":"))) if (connus.has(iso) && !s.pays.some(y => y[0] === iso)) s.pays.push([iso, borne(v, 0, 100, 100)]);
    for (const [iso, k, v] of liste("r").map(x => x.split(":"))) if (connus.has(iso) && ressource(k) && !s.restrictions.some(y => y[0] === iso && y[1] === k)) s.restrictions.push([iso, k, borne(v, 0, 100, 100)]);
    for (const [k, v] of liste("x").map(x => x.split(":"))) if (ressource(k)) s.prix[k] = borne(v, -50, 300, 0);
  }
  s.duree = borne(q.get("j"), 7, 365, s.duree); s.montee = borne(q.get("m"), 0, 180, s.montee); s.reprise = borne(q.get("v"), 0, 365, s.reprise); s.recharge = borne(q.get("g"), 5, 100, s.recharge);
  s.reponse = { stock: borne(q.get("rs"), 0, 365, 0), max: borne(q.get("ra"), 0, 100, 0), delai: borne(q.get("rd"), 0, 365, SANS.delai), conso: borne(q.get("rc"), 0, 60, 0) };
  return s;
}
export function ecrire(s) {
  const m = modele(s), b = m ? complet(m.s) : VIDE, q = [], mettre = (c, v, d) => { if (v !== d) q.push(c + "=" + v); };
  if (m) { q.push("s=" + m.id); mettre("j", s.duree, b.duree); }
  else {
    if (s.passages.length) q.push("p=" + s.passages.map(p => slug(p) + ((s.part[p] ?? 100) < 100 ? ":" + s.part[p] : "")).join(","));
    if (s.pays.length) q.push("pays=" + s.pays.map(x => x.join(":")).join(","));
    if (s.restrictions.length) q.push("r=" + s.restrictions.map(x => x.join(":")).join(","));
    if (Object.keys(s.prix).length) q.push("x=" + Object.entries(s.prix).map(x => x.join(":")).join(","));
    q.push("j=" + s.duree);
  }
  mettre("m", s.montee, b.montee); mettre("v", s.reprise, b.reprise); mettre("g", s.recharge, b.recharge);
  mettre("rs", s.reponse.stock, 0); mettre("ra", s.reponse.max, 0); if (s.reponse.max) mettre("rd", s.reponse.delai, SANS.delai); mettre("rc", s.reponse.conso, 0);
  return q.join("&");
}

/* ---------- Formats et phrases ---------- */
const euros = (n, u) => LG === "en" ? `€${n}${u}` : `${n}\u00a0${u}€`;
export const meur = v => !v ? euros("0", "M") : Math.abs(v) >= 1 ? euros(fmt(v, Math.abs(v) >= 10 ? 0 : 1), "M") : Math.abs(v) < .001 ? euros("< 1", "k") : euros(fmt(v * 1000, 0), "k");
export const pct = v => v > 0 && v < 1 ? "moins de 1 %" : `${fmt(v, 0)}\u00a0%`;
export const jours = v => Math.round(v) > 1 ? `${fmt(v, 0)} jours` : `${fmt(v, 0)} jour`;
/* le premier jour de la crise est le jour 1 */
export const lejour = t => fmt(t + 1, 0);
/* « Graphite (naturel et synthétique) » → « Graphite » */
export const court = k => srcLabel(k).replace(/\s*\(.*\)/, "");
export function chocs(s) {
  return [...s.passages.map(p => (s.part[p] ?? 100) < 100 ? `${nomPassage(p)} : ${s.part[p]} % de la capacité perdue` : `${nomPassage(p)} fermé`), ...s.pays.map(([a, v]) => v < 100 ? `${nomPays(a)} : ${v} % des exportations perdues` : `${nomPays(a)} à l’arrêt`),
    ...s.restrictions.map(([a, k, v]) => `${nomPays(a)}, ${court(k)} : ${v} % des exportations bloquées`), ...Object.entries(s.prix).filter(x => x[1]).map(([k, v]) => `${court(k)} : prix ${v > 0 ? "+" : ""}${v} %`)];
}
export function titreDe(s) { const m = modele(s); if (m) return m.nom; const l = chocs(s); return !l.length ? "Scénario sur mesure" : l.length > 4 ? `${l.slice(0, 3).join(", ")} et ${l.length - 3} autres chocs` : l.join(", "); }

/* le texte d’un scénario prêt ne vaut que pour ses réglages d’origine ; ensuite, on décrit les chocs */
export const suppose = (s, m) => m && ["duree", "montee", "reprise"].every(c => s[c] === (m.s[c] ?? VIDE[c])) ? m.suppose : chocs(s).join(" ; ") + ".";

/* parts du dossier, pondérées par la dépense */
export function synthese(r) {
  const T = r.lignes.reduce((s, x) => s + x.depense, 0), part = f => r.lignes.reduce((s, x) => s + (T ? x.depense / T : 1 / r.lignes.length) * f(x), 0);
  return { perdu: part(x => x.perdu), retarde: part(x => x.retarde), jours: Math.max(0, ...r.lignes.map(x => x.jours)), premier: [...r.ruptures].sort((a, b) => a.tient - b.tient || b.manque - a.manque)[0], long: Math.max(0, ...r.lignes.map(x => x.manque)) };
}
/* une phrase et un niveau 1–5 */
export function verdict(r, t, s) {
  const p = t.premier;
  if (r.ruptures.length === 1) return { n: 5, phrase: `${p.r.nom} : votre stock ne suffit plus à partir du jour ${lejour(p.tient)}. Il manque des livraisons pendant ${jours(p.manque)}.` };
  if (r.ruptures.length) return { n: 5, phrase: `${r.ruptures.length} de vos achats viennent à manquer. Le premier est ${p.r.nom}, à partir du jour ${lejour(p.tient)}.` };
  if (t.perdu > .05) return { n: 3, phrase: "Une partie de vos livraisons est coupée, mais vos stocks suffisent jusqu’au bout." };
  if (t.retarde > .05) return { n: 2, phrase: `Rien n’est coupé. Des livraisons arrivent avec ${jours(t.jours)} de retard au plus, et vos stocks suffisent.` };
  if (r.surcout) return { n: 2, phrase: `Vos livraisons ne sont pas touchées. Seul le prix change : ${meur(r.surcout)} sur la durée de la crise.` };
  return { n: 1, phrase: "Vos achats ne sont pas touchés directement par ce scénario." };
}
/* impact pour la matrice : 1 les stocks suffisent, 2 un achat manque, 3 un achat indispensable manque ou plus de 30 jours de manque */
export const impact = r => !r.joursArret ? 1 : r.joursArretVital || r.joursArret > 30 ? 3 : 2;

/* ---------- Mesures sur tout le dossier ---------- */
export const aDossier = d => bilan(d).lignes.length > 0;
/* valeur livrée en moins ou en retard pendant la crise */
export const touche = r => r.lignes.reduce((a, x) => a + x.depense * (x.perdu + x.retarde) / 100 * r.duree / 365, 0);
const trier = (a, b) => b.r.nonCouvert - a.r.nonCouvert || b.r.joursArret - a.r.joursArret || b.touche - a.touche;
export const classer = d => BIBLIOTHEQUE.map(m => { const r = simuler(d, complet(m.s)); return { m, r, t: synthese(r), touche: touche(r) }; }).sort(trier);
/* chaque passage et chaque pays fournisseur, seul, fermé à 100 % pendant la même durée */
export function pointsDeRupture(d, duree) {
  const b = bilan(d), pays = [...new Set(b.lignes.flatMap(x => x.lignes.map(l => l.iso)))], essai = (genre, nom, s) => { const r = simuler(d, { ...s, duree }); return { genre, nom, s, r, t: synthese(r), touche: touche(r) }; };
  const l = [...PASSAGES.map(p => essai("passage", nomPassage(p), { passages: [p] })), ...pays.map(a => essai("pays", nomPays(a), { pays: [[a, 100]] }))];
  return { liste: l.filter(x => x.r.touchees.length).sort(trier), passages: PASSAGES.length, pays: pays.length, sans: l.filter(x => !x.r.touchees.length).length };
}
/* chaque moyen seul, puis tous ensemble ; stock : jours en plus qu'il faudrait pour ne jamais manquer */
export function comparerReponses(d, s) {
  const base = simuler(d, nu(s), { series: true }), seul = c => simuler(d, { ...s, reponse: { ...SANS, delai: s.reponse.delai, [c]: s.reponse[c] } });
  return { base, avec: aReponse(s) ? simuler(d, s, { series: true }) : base, stock: s.reponse.stock ? seul("stock") : null, max: s.reponse.max ? seul("max") : null, conso: s.reponse.conso ? seul("conso") : null,
    ilFaut: Math.max(0, ...base.lignes.map(x => Math.ceil(x.besoin - x.stock - 1e-6))) };
}
export const mesurer = (d, s) => { const r = simuler(d, s); return { s, r, t: synthese(r), e: choc(s), m: choc(s, "mat") }; };

/* ---------- Ce que l'utilisateur garde dans son navigateur ---------- */
export function garde(cle, verifier, defaut) { try { const v = JSON.parse(localStorage.getItem(cle)); return verifier(v) ? v : defaut; } catch { return defaut; } }
export function garder(cle, v) { try { localStorage.setItem(cle, JSON.stringify(v)); } catch { /* navigation privée */ } dispatchEvent(new Event("atlas-choix")); }
/* derniers réglages de chaque outil, relus par la colonne « Vos choix jusqu’ici » et au retour sur la page */
const LS_PARCOURS = "atlas-parcours", texte = x => typeof x === "string" && x.length < 1500, codePays = x => /^[A-Z]{3}$/.test(x);
export function choixFaits() {
  const o = garde(LS_PARCOURS, x => x && typeof x === "object" && !Array.isArray(x), {}), c = o.dependances, a = o.alternatives;
  return { scenarios: texte(o.scenarios) ? o.scenarios : null,
    dependances: c?.choc && codePays(c.choc.pays) ? { marche: !!c.marche, choc: { pays: c.choc.pays, perte: borne(c.choc.perte, 10, 100, 100), duree: borne(c.choc.duree, 15, 365, 90) } } : null,
    alternatives: a && texte(a.k) && ressource(a.k) ? { k: a.k, pays: codePays(a.pays) ? a.pays : null, sansR: !!a.sansR, deja: !!a.deja, eviter: PASSAGES.includes(a.eviter) ? a.eviter : "", mini: [1, 5, 10, 20].includes(a.mini) ? a.mini : 0, max: borne(a.max, 20, 100, 50), choisis: Array.isArray(a.choisis) ? a.choisis.filter(codePays).slice(0, 4) : [] } : null };
}
export const noterChoix = (page, v) => garder(LS_PARCOURS, { ...garde(LS_PARCOURS, x => x && typeof x === "object" && !Array.isArray(x), {}), [page]: v });
