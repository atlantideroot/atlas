/* Les calculs montrés pas à pas, avec les nombres du dossier : pages « Impact financier » et « Dépendances cachées », et rapport.
   Une étape : { q: ce que l'on cherche, note: pourquoi, op: l'opération, r: le résultat }. Rien n'est recalculé autrement : on relit les résultats de impact.js et amont.js. */
import { fmt, nomPays } from "./donnees.js";
import { enJours, pc } from "./constats.js";
import { court, jours, lejour, meur, pct } from "./scenarios.js";
import { chiffrable } from "./impact.js";
import { raffineur } from "./amont.js";
import { montant } from "../composants/ImCommun.jsx";
import { partDe, ph, somme } from "./blocs.js";
import { leAchat, lePays, liste } from "../i18n/accords.js";

const d1 = v => fmt(v, Math.abs(v) < 100 && Math.abs(v - Math.round(v)) > .05 ? 1 : 0), taux = v => `${d1(v)}\u00a0%`;
const nomA = a => a.nom || "Activité sans nom", nomC = c => c.genre === "pays" ? `${c.nom} à l’arrêt` : c.nom;

/* ---------- Une crise ---------- */
/* combien de jours le stock tient : la division n'est montrée que si elle donne bien le résultat simulé (perte constante, sans détour) */
const divise = (plein, perdu, tient) => perdu >= .5 && Math.abs(plein / (perdu / 100) - tient) < 1.5;
export function etapesCrise(c) {
  const z = c.achats.find(a => a.perte > 0); if (!z) return [];
  const x = z.x, l = [], nom = leAchat(x.k), coupes = x.detail.filter(f => f.perdu > .05), tard = x.detail.filter(f => f.retarde > .05), autres = c.achats.filter(a => a.perte > 0 && a !== z).length;
  l.push({ q: `Ce qui n’arrive plus : ${court(x.k)}`, note: `${autres ? "C’est l’achat qui pèse le plus dans la perte. " : ""}Pour chaque pays fournisseur : sa part dans l’achat × ce que la crise lui retire.`,
    op: [...coupes.map(f => `${nomPays(f.iso)} : ${pc(f.part)} × ${pc(100 * f.perdu / f.part)}`), ...tard.map(f => `${nomPays(f.iso)} : ${pc(f.retarde)} en retard de ${jours(f.jours)}`)].join(" + "), r: x.perdu > .05 ? `${pc(x.perdu)} perdus` : `${pc(x.retarde)} en retard` });
  const net = !tard.length && divise(x.stockDepart, x.perdu, x.tient);
  l.push({ q: "Combien de jours votre stock tient", note: net ? "Le stock ne remplace que la part perdue : il dure donc plus longtemps que son nombre de jours." : "Le stock est vidé jour après jour de ce qui n’arrive pas. La perte change pendant la crise, donc une simple division ne suffit pas : le calcul est fait pour chaque jour.",
    op: net ? `${enJours(x.stockDepart)} de stock ÷ ${pc(x.perdu)}` : `${enJours(x.stockDepart)} de stock, moins le manque de chaque jour`, r: x.tient >= 1 ? enJours(x.tient) : "aucun jour" });
  const droit = Math.abs(c.s.duree - x.tient - x.manque) < 1.5;
  l.push({ q: "Combien de jours restent sans solution", note: droit ? "Une fois le stock vide, la part perdue manque chaque jour jusqu’à la fin de la crise." : "Jours comptés un par un. Les livraisons reprennent peu à peu, ou arrivent en retard : ce nombre peut dépasser la fin de la crise ou s’arrêter avant.",
    op: droit ? `${jours(c.s.duree)} de crise − ${enJours(x.tient)}` : `à partir du jour ${lejour(x.tient)}`, r: `${enJours(x.manque)}, avec ${pct(100 * x.pire.part)} de manque au plus fort` });
  const touchees = c.activites.filter(a => a.perte > 0);
  for (const a of touchees) l.push({ q: `L’arrêt, ramené à des jours complets : ${nomA(a)}`, note: a === touchees[0] ? "Un jour où il manque 40 % compte pour 0,4 jour d’arrêt. Si plusieurs achats manquent le même jour, seul le plus fort manque compte." : null,
    op: `${enJours(a.jours)} touchés × ${taux(100 * a.pleins / a.jours)} de manque moyen`, r: `${d1(a.pleins)} jours d’arrêt complet` });
  for (const a of touchees) l.push({ q: `La marge perdue : ${nomA(a)}`, op: `${montant(a.parJour, 1)} de marge par jour × ${d1(a.pleins)} jours`, r: montant(a.perte, 1), fort: touchees.length < 2 });
  if (touchees.length > 1) l.push({ q: "Total de la crise", op: touchees.map(a => montant(a.perte, 1)).join(" + "), r: montant(c.total, 1), fort: true });
  return l;
}
/* le même calcul pour plusieurs crises, en une ligne chacune */
export function lignesCrises(l, n = 6) {
  return l.filter(c => c.total > 0).slice(0, n).map(c => { const m = somme(c.activites, a => a.parJour); return { c, nom: nomC(c), debut: c.debut, touches: c.jour.reduce((s, v) => s + (v > 0 ? 1 : 0), 0), pleins: c.total / m, parJour: m, total: c.total }; });
}

/* ---------- Une mesure ---------- */
export function etapesCout({ i, jours: j, rep }, t) {
  const l = [];
  if (j) l.push({ q: `${court(i.k)} : valeur de ${jours(j)} de stock`, note: "C’est la somme à avancer une fois pour acheter ce stock.", op: `${meur(i.depense)} d’achats par an × ${fmt(j, 0)} ÷ 365`, r: montant(i.depense * j / 365, 1) },
    { q: `${court(i.k)} : coût de ce stock par an`, note: "Le garder coûte chaque année : argent immobilisé, entrepôt, assurance, pertes.", op: `${montant(i.depense * j / 365, 1)} × ${taux(t.portage)} de coût de détention`, r: `${montant(i.depense * j / 365 * t.portage / 100, 1)} par an` });
  if (rep) l.push({ q: `${court(i.k)} : surcoût des nouveaux fournisseurs`, note: `Seule la part déplacée est payée plus cher : ${pc(rep.deplace)} des achats.`, op: `${meur(i.depense)} par an × ${pc(rep.deplace)} × ${taux(t.surcout)} de surcoût`, r: `${montant(i.depense * rep.deplace / 100 * t.surcout / 100, 1)} par an` });
  return l;
}
export function meilleure(s) {
  return s.lignes.flatMap(x => chiffrable(x.i) ? x.mesures.filter(m => !m.absente && m.evite > s.base * 1e-4).map(m => ({ i: x.i, rep: m.rep ? x.rep : null, jours: m.rep ? 0 : m.jours, m })) : []).sort((a, b) => b.m.evite - a.m.evite || a.m.cout - b.m.cout)[0];
}
/* pertes : [montant de chaque crise prise en compte], déjà pondéré si le calcul est annuel */
export function etapesMesure(s, t, pertes, an) {
  const b = meilleure(s); if (!b) return [];
  const p = pertes.filter(v => v > 1e-9).sort((x, y) => y - x), k = p.length > 4 ? 3 : p.length, reste = somme(p.slice(k), v => v);
  return [{ q: "La perte de départ, sans rien changer", note: an ? "Pour chaque crise : perte ÷ nombre d’années entre deux crises." : `Une crise après l’autre, comme si chacune arrivait une fois : ${p.length > 1 ? `${fmt(p.length, 0)} crises vous coûtent de la marge` : "une seule crise vous coûte de la marge"}.`,
    op: [...p.slice(0, k).map(v => montant(v, 1)), ...(p.length > k ? [`${montant(reste, 1)} pour les ${fmt(p.length - k, 0)} autres`] : [])].join(" + "), r: montant(s.base, 1) }, ...etapesCout(b, t),
    { q: "La perte avec cette mesure", note: b.rep ? "Toutes les crises sont simulées de nouveau, jour par jour, avec la nouvelle répartition entre pays." : "Toutes les crises sont simulées de nouveau, jour par jour, avec ce stock en plus.", op: "nouvelle simulation", r: montant(s.base - b.m.evite, 1) },
    { q: "Ce que la mesure évite", op: `${montant(s.base, 1)} − ${montant(s.base - b.m.evite, 1)}`, r: montant(b.m.evite, 1), fort: true }];
}
export const direMesure = b => b.rep ? `d’autres pays fournisseurs pour ${leAchat(b.i.k)}` : `${jours(b.jours)} de stock en plus pour ${leAchat(b.i.k)}`;

/* ---------- Le plan ---------- */
export function etapesPlan({ mesures, taux: t, avant, reste, F, genou }) {
  const l = mesures.flatMap(m => etapesCout(m, t)), cout = somme(mesures, m => m.stock + m.pays), prix = mesures.flatMap(m => [m.stock, m.pays]).filter(v => v > 0);
  if (prix.length > 1) l.push({ q: "Coût du plan par an", op: prix.map(v => montant(v, 1)).join(" + "), r: `${montant(cout, 1)} par an`, fort: true });
  if (mesures.length) l.push({ q: "Part des pertes évitée", note: "Les crises sont simulées de nouveau avec toutes les mesures en place. Les gains de chaque mesure ne sont pas additionnés.", op: `(${montant(avant, 1)} − ${montant(reste, 1)}) ÷ ${montant(avant, 1)}`, r: pct(partDe(avant - reste, avant)), fort: true });
  const base = F.points[0].perte, mini = F.points.at(-1).perte;
  l.push({ q: "Le seuil utile", note: `Toutes les mesures réunies éviteraient au mieux ${montant(base - mini, 1)}. Le seuil utile est le premier budget qui en obtient 95 %.`, op: `${montant(base - mini, 1)} × 95 % = ${montant(.95 * (base - mini), 1)} à éviter`, r: `${montant(genou.cout, 1)} par an` });
  return l;
}

/* ---------- Un pays s'arrête : chemins et effet sur le stock ---------- */
const etape = (c, a) => { const m = c.mine === a, u = raffineur(c) === a; return m && u ? "extraction et raffinage" : m ? "extraction" : u ? "raffinage" : "revente"; };
/* chemins qui passent par ce pays, de la mine vers l'acheteur, du plus lourd au plus léger */
export function chemins(x, pays) {
  const m = new Map();
  for (const c of x.chaines) if (c.suite.includes(pays)) { const pas = [...c.suite].reverse().map(a => ({ iso: a, role: etape(c, a), mine: c.mine === a, usine: raffineur(c) === a })), cle = pas.map(q => q.iso + q.role).join(), o = m.get(cle); if (o) o.part += c.part; else m.set(cle, { cle, pas, part: c.part, direct: c.iso === pays }); }
  return [...m.values()].filter(c => c.part >= .1).sort((a, b) => b.part - a.part);
}
export const ecrireChemin = c => `${c.pas.map(q => `${nomPays(q.iso)} (${q.role})`).join(" → ")} → vous`;
/* ce que fait ce pays pour cet achat, en une phrase */
export function pourquoiBloque(l, pays) {
  const C = chemins(l.x, pays), via = [...new Set(C.filter(c => !c.direct).map(c => c.pas.at(-1).iso))], ici = C.flatMap(c => c.pas.filter(q => q.iso === pays)), extrait = ici.some(q => q.mine), raffine = ici.some(q => q.usine);
  const fait = extrait && raffine ? "Ce pays extrait et raffine la matière" : extrait ? "Ce pays extrait la matière" : raffine ? "Ce pays raffine la matière" : "La matière transite par ce pays";
  if (!via.length) return `${fait} et vous la livre lui-même. S’il s’arrête, ces livraisons s’arrêtent.`;
  const aussi = l.direct >= .05 ? "Ses propres livraisons s’arrêtent aussi." : "";
  return ph(via.length > 1 ? `${fait} que vous vendent ces fournisseurs : ${liste(via.slice(0, 4).map(nomPays))}. S’il s’arrête, ils n’ont plus de quoi produire votre commande.` : `${fait} que vous vend un autre fournisseur, ${lePays(via[0])}. S’il s’arrête, ce fournisseur n’a plus de quoi produire votre commande.`, aussi);
}
export function etapesChoc(l, { perte, duree }) {
  const depend = l.total / (perte / 100), direct = l.direct / (perte / 100), plein = l.x.stock + (l.x.enRoute || 0), t = l.amont.tient, E = [];
  E.push({ q: "La part de l’achat qui dépend de ce pays", note: "En direct : ce qu’il vous vend. Par ricochet : ce que vos autres fournisseurs fabriquent avec sa matière.", op: `${direct < .05 ? "0\u00a0%" : pc(direct)} en direct + ${pc(depend - direct)} par ricochet`, r: pc(depend) });
  if (perte < 100) E.push({ q: "La part réellement perdue", op: `${pc(depend)} × ${pct(perte)} de livraisons perdues`, r: pc(l.total) });
  E.push({ q: "Combien de jours votre stock tient", note: "Le stock ne remplace que la part perdue : il dure donc plus longtemps que son nombre de jours.", op: `${enJours(plein)} de stock ÷ ${pc(l.total)}`, r: enJours(Math.floor(plein / (l.total / 100) + 1e-6)) });
  E.push(l.amont.manque ? { q: "Combien de jours il vous manque", op: `${jours(duree)} d’arrêt − ${enJours(t)}`, r: `${enJours(l.amont.manque)}, avec ${pc(l.total)} de manque`, fort: true } : { q: "Combien de jours il vous manque", note: "Le stock dure plus longtemps que l’arrêt.", op: `${jours(duree)} d’arrêt, couverts par le stock`, r: "aucun", fort: true });
  return E;
}
