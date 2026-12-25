/* Produit « Mes obligations » : dossier à part, indépendant de « Ma chaîne » et de « Mes fournisseurs ».
   Tout reste dans le navigateur (localStorage « atlas-obligations »). Les règles, seuils et sources sont dans lib/regles-ue.js. */
/* global GOUVERNANCE, TRAVAIL */
import { useSyncExternalStore } from "react";
import { LG, LOCALE } from "./langue.js";
import { fmt } from "./donnees.js";
import { ANNEES, BIENS, CONFLIT, DEFAUTS, EXEMPTES, GRATUIT, MAJORATION, prixCbam, PRODUITS, REGLES, SEUILS, UE } from "./regles-ue.js";

const LS = "atlas-obligations";
/* ---------- Dossier ---------- */
const obj = x => x && typeof x === "object" && !Array.isArray(x) ? x : {}, liste = x => Array.isArray(x) ? x : [];
const txt = (x, m) => typeof x === "string" ? x.slice(0, m) : "", nb = (x, max) => typeof x === "number" && isFinite(x) && x >= 0 ? Math.min(x, max) : null, iso = x => /^[A-Z]{3}$/.test(x) ? x : "", parmi = (x, l) => l.includes(x) ? x : null;
const JOUR = /^20\d\d-\d\d-\d\d$/, jour = x => JOUR.test(x) ? x : "", vf = x => typeof x === "boolean" ? x : null;
export const nouvelId = () => Math.random().toString(36).slice(2, 9);
/* les réponses : null = pas encore répondu */
const NOMBRES = { salaries: 5e6, ca: 1e7, caUE: 1e7, salariesFR: 5e6, salariesDE: 5e6, tonnes: 1e9 };
const CHOIX = ["cotee", "filialeUE", "succursaleDE", "vend", "horsSeuil", "aval", "batteries", "strategique", "clients"];
const reponses = o => ({ siege: iso(o.siege), ...Object.fromEntries(Object.entries(NOMBRES).map(([k, m]) => [k, nb(o[k], m)])), ...Object.fromEntries(CHOIX.map(k => [k, vf(o[k])])),
  foret: Array.isArray(o.foret) ? o.foret.filter(k => PRODUITS.some(p => p.foret && p.id === k)) : null, achatUE: vf(o.achatUE), metaux: parmi(o.metaux, ["aucun", "sous", "plus", "inconnu"]) });
export const ETATS_ACTION = { faire: "À faire", cours: "En cours", fait: "Fait", sans: "Sans objet" };
const action = a => ({ qui: txt(a.qui, 80), quand: a.quand === undefined ? undefined : jour(a.quand), etat: a.etat in ETATS_ACTION ? a.etat : "faire", preuve: txt(a.preuve, 400) });
export function nettoyer(o) {
  o = obj(o); const c = obj(o.carbone);
  return { v: 1, exemple: !!o.exemple, nom: txt(o.nom, 80), r: reponses(obj(o.r)), surveiller: !!o.surveiller,
    couples: liste(o.couples).filter(x => x && iso(x.iso) && txt(x.p, 80)).slice(0, 200).map(x => ({ id: txt(x.id, 12) || nouvelId(), p: txt(x.p, 80), iso: x.iso, libre: !!x.libre })),
    carbone: { prix: c.prix === 82.32 ? null : nb(c.prix, 1000), /* null : prix officiel du moment (82,32 était enregistré d'office avant le 25/12/2026) */ hausse: typeof c.hausse === "number" && isFinite(c.hausse) ? Math.max(-20, Math.min(30, c.hausse)) : 0, calendrier: c.calendrier === "proposition" ? "proposition" : "vigueur",
      l: liste(c.l).filter(x => x && BIENS.some(b => b.id === x.b)).slice(0, 100).map(x => ({ id: txt(x.id, 12) || nouvelId(), b: x.b, iso: iso(x.iso), t: nb(x.t, 1e9) ?? 0, reel: nb(x.reel, 1000), paye: nb(x.paye, 1000) ?? 0 })) },
    actions: Object.fromEntries(Object.entries(obj(o.actions)).filter(([k, a]) => /^[\w-]{1,30}$/.test(k) && a && typeof a === "object").slice(0, 200).map(([k, a]) => [k, action(a)])),
    libres: liste(o.libres).filter(x => x && txt(x.t, 200)).slice(0, 100).map(x => ({ id: txt(x.id, 12) || nouvelId(), t: txt(x.t, 200), regle: txt(x.regle, 20) })) };
}
let etat = null; const abonnes = new Set(), dire = () => abonnes.forEach(f => f());
export function lire() { if (!etat) { try { etat = nettoyer(JSON.parse(localStorage.getItem(LS))); } catch { etat = nettoyer(null); } } return etat; }
export function ecrire(f) { etat = nettoyer(typeof f === "function" ? f(lire()) : f); try { localStorage.setItem(LS, JSON.stringify(etat)); } catch { /* navigation privée */ } dire(); }
export function effacer() { etat = nettoyer(null); try { localStorage.removeItem(LS); } catch { /* navigation privée */ } dire(); }
if (typeof addEventListener !== "undefined") addEventListener("storage", e => { if (e.key === LS || e.key === null) { etat = null; dire(); } });
export const useObligations = () => useSyncExternalStore(f => { abonnes.add(f); return () => abonnes.delete(f); }, lire);
export const repondre = o => ecrire(d => ({ ...d, r: { ...d.r, ...o } }));
export const vide = d => !d.r.siege && Object.values(d.r).every(v => v === null || v === "");
/* rien n'a encore été saisi : on peut proposer l'exemple sans rien écraser */
export const neuf = d => vide(d) && !d.couples.length && !d.carbone.l.length && !d.libres.length;
export const aujourdhui = () => { const t = new Date(); return new Date(t - t.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
export const dateLongue = d => d ? new Date(d + "T12:00:00").toLocaleDateString(LOCALE, { day: "numeric", month: "long", year: "numeric" }) : "";

/* ---------- Exemple : entreprise inventée ---------- */
export const EXEMPLE = { v: 1, exemple: true, nom: "Constructions Valmer (exemple fictif)",
  r: { siege: "FRA", salaries: 1250, ca: 480, caUE: null, salariesFR: 900, salariesDE: 60, tonnes: 320, cotee: false, filialeUE: null, succursaleDE: true, vend: true, horsSeuil: false, aval: true, batteries: true, strategique: true, clients: true, foret: ["bois", "caoutchouc"], achatUE: false, metaux: "sous" },
  couples: [{ id: "c1", p: "bois", iso: "BRA" }, { id: "c2", p: "caoutchouc", iso: "CIV" }, { id: "c3", p: "etain", iso: "IDN" }, { id: "c4", p: "tantale", iso: "COD" }, { id: "c5", p: "Aluminum", iso: "CHN" }],
  carbone: { l: [{ id: "l1", b: "tubes", iso: "CHN", t: 120, reel: null, paye: 0 }, { id: "l2", b: "profiles", iso: "TUR", t: 90, reel: 1.9, paye: 0 }, { id: "l3", b: "vis", iso: "IND", t: 110, reel: null, paye: 0 }] },
  actions: { "cbam-0": { qui: "Service douane", etat: "fait", preuve: "Autorisation reçue, classeur Douane" }, "cbam-1": { qui: "Achats", quand: "2027-03-31", etat: "cours" }, "eudr-0": { qui: "Achats bois", quand: "2026-12-30", etat: "cours" } }, libres: [] };
export const essayer = () => ecrire(EXEMPLE);

/* ---------- Quelle règle s'applique ? ----------
   Résultat : { etat: "oui" | "veille" | "non" | "manque", raison, manque: [questions], date, indirect } */
/* logique à trois valeurs : une condition fausse suffit à dire non, une inconnue empêche de dire oui */
const plus = (v, s) => v === null ? null : v > s, moins = (v, s) => v === null ? null : v >= s;
function tous(conditions) {
  if (conditions.some(c => c[0] === false)) return { ok: false };
  const m = conditions.filter(c => c[0] === null).map(c => c[1]); return m.length ? { ok: null, manque: m } : { ok: true };
}
const manque = m => ({ etat: "manque", manque: m, raison: "Il manque une réponse pour conclure." });
const n0 = v => fmt(v, 1);
/* petite entreprise au sens de l'Union, sur les deux critères demandés ; null quand le bilan trancherait */
export function taille(r) {
  if (r.salaries === null || r.ca === null) return null;
  const s = SEUILS.petite, m = SEUILS.moyenne, sousP = (r.salaries <= s.salaries) + (r.ca <= s.ca), sousM = (r.salaries <= m.salaries) + (r.ca <= m.ca);
  return sousP === 2 ? "petite" : sousP === 1 ? "limite" : sousM >= 1 ? "moyenne" : "grande";
}
const CALCULS = {
  cbam(r, ue) {
    if (ue === null) return manque(["siege"]);
    if (!ue) return r.tonnes > 0 || r.horsSeuil ? { etat: "veille", indirect: true, raison: "C’est l’importateur installé dans l’Union qui paie. Vos clients vous demanderont vos émissions." } : r.tonnes === null || r.horsSeuil === null ? manque([r.tonnes === null && "tonnes", r.horsSeuil === null && "horsSeuil"].filter(Boolean)) : { etat: "non", raison: "Vous n’envoyez aucun de ces biens dans l’Union." };
    if (r.horsSeuil) return { etat: "oui", raison: "Vous importez de l’hydrogène ou de l’électricité : aucun seuil ne s’applique." };
    if (r.tonnes > SEUILS.cbam.tonnes) return { etat: "oui", raison: `Vous importez ${n0(r.tonnes)} tonnes par an, plus que le seuil de 50 tonnes.` };
    if (r.tonnes === null || r.horsSeuil === null) return manque([r.tonnes === null && "tonnes", r.horsSeuil === null && "horsSeuil"].filter(Boolean));
    if (r.tonnes > 0) return { etat: "veille", raison: `Vous importez ${n0(r.tonnes)} tonnes par an, sans dépasser 50 tonnes. Suivez le total : au-delà, toute l’année est due.` };
    if (r.aval) return { etat: "veille", raison: "Vous n’importez aucun bien concerné aujourd’hui, mais des produits riches en acier ou en aluminium pourraient l’être en 2028." };
    return { etat: "non", raison: "Vous n’importez aucun des biens concernés." };
  },
  eudr(r) {
    if (r.foret === null) return manque(["foret"]);
    if (!r.foret.length) return { etat: "non", raison: "Vous n’achetez ni ne vendez aucune des sept matières." };
    const noms = PRODUITS.filter(p => r.foret.includes(p.id)).map(p => p.nom).join(" · "), t = taille(r);
    if (r.achatUE === null) return manque(["achatUE"]);
    if (r.achatUE) {
      if (t === null) return manque(["salaries", "ca"].filter(k => r[k] === null));
      return t === "grande" ? { etat: "oui", raison: `Produits concernés : ${noms}. Vous les achetez déjà mis en vente dans l’Union : à votre taille, il faut s’inscrire dans le système européen et garder les références de vos fournisseurs.` }
        : { etat: "veille", raison: `Produits concernés : ${noms}. Vous les achetez déjà mis en vente dans l’Union : vos obligations sont réduites. Gardez les références transmises par vos fournisseurs.` };
    }
    const date = t === "petite" ? "2027-06-30" : "2026-12-30";
    return { etat: "oui", date, raison: t === "petite" ? r.foret.includes("bois") ? `Produits concernés : ${noms}. À votre taille, la date est le 30 juin 2027, sauf pour le bois déjà couvert par l’ancien règlement : 30 décembre 2026.` : `Produits concernés : ${noms}. À votre taille, la date est le 30 juin 2027.`
      : t === "moyenne" || t === "grande" ? `Produits concernés : ${noms}. À votre taille, la date est le 30 décembre 2026.` : `Produits concernés : ${noms}. Votre taille ne permet pas de choisir entre les deux dates : la plus proche est retenue.`, ...(t === "petite" && r.foret.includes("bois") ? { date: "2026-12-30" } : {}) };
  },
  travail: r => r.vend === null ? manque(["vend"]) : r.vend ? { etat: "oui", raison: "Vous vendez des produits dans l’Union ou vous en exportez. La taille de l’entreprise ne compte pas." } : { etat: "non", raison: "Vous ne vendez aucun produit dans l’Union et n’en exportez pas." },
  batteries(r) {
    if (r.batteries === false) return { etat: "non", raison: "Vous ne mettez pas de batteries sur le marché de l’Union." };
    const m = ["batteries", "ca"].filter(k => r[k] === null), s = SEUILS.batteries;
    if (r.ca !== null && r.ca < s.actuel) return { etat: "non", raison: `Votre chiffre d’affaires de ${n0(r.ca)} M€ est sous le seuil de 40 M€.` };
    if (m.length) return manque(m);
    return r.ca >= s.futur ? { etat: "oui", raison: `Vous vendez des batteries et votre chiffre d’affaires de ${n0(r.ca)} M€ atteint le seuil, l’actuel comme le nouveau (200 M€).` }
      : { etat: "veille", raison: `Votre chiffre d’affaires de ${n0(r.ca)} M€ dépasse le seuil publié (40 M€), mais pas celui du texte signé en décembre 2026 (200 M€). Vous devriez être exempté dès sa publication.` };
  },
  conflit(r, ue) {
    if (r.metaux === null) return manque(["metaux"]);
    if (r.metaux === "aucun") return { etat: "non", raison: "Vous n’importez pas ces métaux bruts ni leurs minerais." };
    if (ue === null) return manque(["siege"]);
    if (!ue) return { etat: "veille", indirect: true, raison: "La règle vise l’importateur installé dans l’Union. Il vous demandera l’origine du métal et le nom de la fonderie." };
    if (r.metaux === "inconnu") return { ...manque(["metaux"]), raison: "Comparez vos volumes à ceux du tableau ci-dessus pour conclure." };
    return r.metaux === "plus" ? { etat: "oui", raison: "Vous importez au moins un de ces produits au-delà de son volume annuel." } : { etat: "veille", raison: "Vous importez ces produits, sous les volumes annuels. Suivez le total de l’année." };
  },
  crma(r) {
    const s = SEUILS.crma, t = tous([[r.strategique, "strategique"], [plus(r.salaries, s.salaries), "salaries"], [plus(r.ca, s.ca), "ca"]]);
    if (t.ok) return { etat: "oui", raison: `${n0(r.salaries)} salariés, ${n0(r.ca)} M€ et une fabrication qui utilise des matières stratégiques : vous remplissez les trois critères. Vérifiez si votre État vous a identifié.` };
    if (t.ok === null) return manque(t.manque);
    return { etat: "non", raison: r.strategique === false ? "Vous ne fabriquez aucune des technologies listées avec des matières stratégiques." : "Vous ne dépassez pas à la fois 500 salariés et 150 M€ de chiffre d’affaires." };
  },
  csrd(r, ue) {
    const s = SEUILS.csrd; if (ue === null) return manque(["siege"]);
    if (!ue) {
      const t = tous([[plus(r.caUE, s.ca), "caUE"], [r.filialeUE, "filialeUE"]]);
      return t.ok ? { etat: "oui", date: "2028-01-01", raison: `Vous réalisez ${n0(r.caUE)} M€ dans l’Union, avec une filiale ou une succursale de plus de 200 M€. Le seuil de 450 M€ doit être dépassé deux années de suite.` } : t.ok === null ? manque(t.manque)
        : { etat: "non", raison: "Vous ne dépassez pas 450 M€ dans l’Union, ou vous n’y avez pas de filiale ou de succursale de plus de 200 M€." };
    }
    const t = tous([[plus(r.salaries, s.salaries), "salaries"], [plus(r.ca, s.ca), "ca"]]);
    if (t.ok) return { etat: "oui", raison: `${n0(r.salaries)} salariés et ${n0(r.ca)} M€ : vous dépassez les deux seuils, 1 000 salariés et 450 M€.` };
    if (t.ok === null) return manque(t.manque);
    /* première vague : sociétés cotées de plus de 500 salariés, tenues depuis l'exercice 2024 ; les États peuvent les dispenser pour 2025 et 2026 */
    if (r.cotee && r.salaries > s.vague1) return { etat: "veille", date: "2025-01-01", raison: "Vous êtes sous les nouveaux seuils, mais une société cotée de plus de 500 salariés reste tenue pour les exercices 2025 et 2026, sauf si son État l’en dispense." };
    if (r.cotee === null && r.salaries > s.vague1) return manque(["cotee"]);
    return { etat: "non", raison: "Vous ne dépassez pas à la fois 1 000 salariés et 450 M€ de chiffre d’affaires." };
  },
  csddd(r, ue) {
    const s = SEUILS.csddd; if (ue === null) return manque(["siege"]);
    if (!ue) return r.caUE === null ? manque(["caUE"]) : r.caUE > s.ca ? { etat: "oui", raison: `Vous réalisez ${n0(r.caUE)} M€ dans l’Union, plus que le seuil de 1 500 M€.` } : { etat: "non", raison: "Vous ne dépassez pas 1 500 M€ de chiffre d’affaires dans l’Union." };
    const t = tous([[plus(r.salaries, s.salaries), "salaries"], [plus(r.ca, s.ca), "ca"]]);
    return t.ok ? { etat: "oui", raison: `${n0(r.salaries)} salariés et ${n0(r.ca)} M€ : vous dépassez les deux seuils, 5 000 salariés et 1 500 M€.` } : t.ok === null ? manque(t.manque) : { etat: "non", raison: "Vous ne dépassez pas à la fois 5 000 salariés et 1 500 M€ de chiffre d’affaires." };
  },
  lksg(r) {
    if (!r.siege) return manque(["siege"]);
    const s = SEUILS.lksg, t = tous([[r.siege === "DEU" || r.succursaleDE, "succursaleDE"], [moins(r.salariesDE, s.salaries), "salariesDE"]]);
    return t.ok ? { etat: "oui", raison: `Vous employez ${n0(r.salariesDE)} salariés en Allemagne : le seuil de 1 000 est atteint.` } : t.ok === null ? manque(t.manque)
      : { etat: "non", raison: r.salariesDE !== null && r.salariesDE < s.salaries ? `Vous employez ${n0(r.salariesDE)} salariés en Allemagne, moins que le seuil de 1 000.` : "Vous n’avez ni siège ni succursale en Allemagne." };
  },
  france(r) {
    if (!r.siege) return manque(["siege"]);
    if (r.siege !== "FRA") return { etat: "non", raison: "Votre siège n’est pas en France. Une filiale française peut l’être : refaites le test pour elle." };
    const s = SEUILS.france; if (r.salariesFR >= s.france && r.salariesFR !== null) return { etat: "oui", raison: `Vous employez ${n0(r.salariesFR)} salariés en France : le seuil de 5 000 est atteint.` };
    if (r.salaries >= s.monde && r.salaries !== null) return { etat: "oui", raison: `Vous employez ${n0(r.salaries)} salariés dans le monde : le seuil de 10 000 est atteint.` };
    /* moins de 5 000 dans le monde : impossible d'en avoir 5 000 en France */
    if (r.salaries !== null && (r.salaries < s.france || r.salariesFR !== null)) return { etat: "non", raison: "Vous êtes sous les deux seuils : 5 000 salariés en France, 10 000 dans le monde." };
    return manque(["salaries", "salariesFR"].filter(k => r[k] === null));
  }
};
/* une règle qui ne vise pas l'entreprise peut l'atteindre par ses clients */
const PAR_CLIENTS = {
  csrd: "Vos grands clients doivent décrire leur chaîne d’approvisionnement : attendez-vous à des questions. Jusqu’à 1 000 salariés, vous pouvez vous limiter à la norme volontaire européenne.",
  csddd: "Vos grands clients devront surveiller leurs partenaires. Ils ne peuvent vous demander que les informations nécessaires.",
  lksg: "Un client soumis à la loi allemande peut vous demander des engagements écrits et des preuves.",
  france: "Un client soumis à la loi française peut vous évaluer et inclure vos sites dans son plan de vigilance."
};
export function evaluer(r) {
  const ue = r.siege ? UE.includes(r.siege) : null;
  return REGLES.map(regle => {
    const x = CALCULS[regle.id](r, ue), date = x.date || regle.date, base = { regle, manque: [], ...x, date, statut: regle.statut === "adopte" && date <= aujourdhui() ? "vigueur" : regle.statut };
    return base.etat === "non" && r.clients && PAR_CLIENTS[regle.id] ? { ...base, etat: "veille", indirect: true, raison: `${base.raison} ${PAR_CLIENTS[regle.id]}` } : base;
  });
}
export const ETATS = { oui: "Vous concerne", veille: "À surveiller", manque: "Réponse manquante", non: "Ne vous concerne pas" };

/* ---------- Produits à risque ---------- */
const T = () => typeof TRAVAIL !== "undefined" && TRAVAIL ? TRAVAIL : null, G = () => typeof GOUVERNANCE !== "undefined" && GOUVERNANCE?.pays || null;
const LANGUE = { fr: 2, en: 1, es: 3 }[LG];
const nomBien = b => { const s = typeof b[LANGUE] === "string" ? b[LANGUE] : b[1]; return s.charAt(0).toUpperCase() + s.slice(1); };
const EXCLUS = /pornograph|poppies|^coca \(/i;
export const sourceTravail = () => { const t = T(); return t && { nom: t.source, src: t.url, annee: t.annee }; };
/* autres biens des deux listes américaines, hors des onze produits de PRODUITS : [nom anglais, nom affiché] */
export function autresBiens() {
  const t = T(), m = new Map(); if (!t) return [];
  for (const b of [...t.biens, ...(t.aval || [])]) if (!m.has(b[1]) && !EXCLUS.test(b[1]) && !PRODUITS.some(p => p.motif.test(b[1]))) m.set(b[1], nomBien(b));
  return [...m].sort((a, b) => a[1].localeCompare(b[1], LOCALE));
}
export const nomProduit = c => PRODUITS.find(p => p.id === c.p)?.nom || (c.libre ? c.p : autresBiens().find(b => b[0] === c.p)?.[1] || c.p);
/* moyenne de trois indicateurs de la Banque mondiale, de -2,5 à 2,5 : État de droit, corruption, voix citoyenne */
export const SEUIL_GOUV = -0.5;
export function gouvernance(code) { const g = G()?.[code]; if (!g) return null; const v = ["rl", "cc", "va"].map(k => g[k]).filter(x => typeof x === "number"); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; }
/* { signaux: [{ cle, fort, titre, texte, demander }], etat: "signale" | "verifier" | "rien", nonLus: [] } */
export function croiser(c) {
  const p = PRODUITS.find(x => x.id === c.p), t = T(), s = [], nonLus = [], poser = (cle, fort, titre, texte, demander) => s.push({ cle, fort, titre, texte, demander });
  if (!t) nonLus.push("travail");
  else if (!c.libre) {
    const vise = b => b[0] === c.iso && (p ? p.motif.test(b[1]) : b[1] === c.p), l = [...t.biens.filter(vise), ...(t.aval || []).filter(vise)], noms = [...new Set(l.map(nomBien))].join(", ");
    const f = l.some(b => b[4]?.f), e = l.some(b => b[4]?.e);
    if (f) poser("force", true, "Travail forcé", `Bien signalé pour ce pays : ${noms}.`, "Les contrats de travail, le mode de recrutement, les frais payés par les salariés et la liste des sous-traitants.");
    if (e) poser("enfants", true, "Travail des enfants", `Bien signalé pour ce pays : ${noms}.`, "La méthode de contrôle de l’âge, le dernier audit social indépendant et les sites visités.");
  }
  if (p?.foret) {
    const d = t?.deforestation?.[c.iso];
    if (d === "eleve") poser("foret", true, "Déforestation : risque élevé", "Pays classé à risque élevé par la Commission. Les contrôles y sont plus fréquents.", "La position géographique des parcelles, la date de récolte et la preuve que la terre n’a pas été déboisée après 2020.");
    else if (d === "standard") poser("foret", false, "Déforestation : risque standard", "Ce pays n’est classé ni à risque faible, ni à risque élevé. L’étude de risque complète est nécessaire.", "La position géographique des parcelles, la date de récolte et la preuve que la terre n’a pas été déboisée après 2020.");
    else if (d === "faible") poser("foret", null, "Déforestation : risque faible", "Pays classé à risque faible : la procédure est simplifiée, mais la position des parcelles reste demandée.", "La position géographique des parcelles.");
    else nonLus.push("foret");
  }
  if (p?.metal) {
    if (CONFLIT.zones.includes(c.iso)) poser("conflit", true, "Zone de conflit ou à haut risque", "Une partie au moins de ce pays figurait sur la liste indicative de l’Union en 2024.", "Le nom de la mine, celui de la fonderie ou de l’affinerie, et son audit de moins d’un an.");
    else if (CONFLIT.transit.includes(c.iso)) poser("conflit", true, "Pays de transit", "Ce pays n’est pas sur la liste, mais la Commission le décrit comme un lieu de passage de ces métaux.", "Le pays où le minerai a été extrait, et les documents de transport depuis la mine.");
  }
  const g = gouvernance(c.iso);
  if (!G()) nonLus.push("gouvernance"); else if (g !== null && g < SEUIL_GOUV) poser("gouv", false, "Contrôle public faible", `Note moyenne de ${fmt(g, 1)} sur une échelle de -2,5 à 2,5 : un document officiel local suffit rarement.`, "Une preuve établie par un organisme indépendant, et pas seulement un document local.");
  return { signaux: s, nonLus, etat: s.some(x => x.fort) ? "signale" : s.some(x => x.fort === false) ? "verifier" : "rien" };
}
export const ETATS_CROISES = { signale: "Signalé", verifier: "À vérifier", rien: "Non signalé" };

/* ---------- Carbone aux frontières ---------- */
let table = null;
const defauts = () => table ||= Object.fromEntries(DEFAUTS.d.split("|").map(x => { const [c, v, f = ""] = x.split(":"); return [c, { v: v.split(",").map(y => y === "" ? null : +y), f }]; }));
/* valeur officielle avant majoration ; autre: true quand le pays n'a pas de valeur propre pour ce bien */
export function valeurDefaut(b, code) {
  const i = BIENS.findIndex(x => x.id === b); if (BIENS[i]?.mwh) return null;
  const D = defauts(), p = D[code], autre = !p || p.v[i] === null, q = autre ? D.XXX : p, f = q.f[i];
  return q.v[i] === null ? null : { v: q.v[i], filiere: f && f !== "-" ? f : "", autre };
}
const rang = a => Math.max(0, Math.min(2, a - ANNEES[0]));
export const majoration = (bien, a) => (bien.famille === "Engrais" ? MAJORATION.engrais : MAJORATION.general)[rang(a)];
export const prixDe = (h, a) => (h.prix ?? prixCbam().v) * (1 + h.hausse / 100) ** (a - ANNEES[0]);
export const gratuit = (h, a) => GRATUIT[h.calendrier][ANNEES.indexOf(a)] / 100;
/* mode : "ligne" (émissions réelles si connues), "defaut" (valeur officielle majorée), "preuve" (réelles si connues, sinon valeur officielle sans majoration)
   coût = tonnes × [(émissions − référence × part gratuite) × prix − émissions × prix du carbone payé à l'origine], jamais négatif.
   Le prix payé à l'origine n'est déductible que si les émissions sont réelles (règlement 2023/956, art. 9). */
export function coutLigne(l, a, h, mode = "ligne") {
  const bien = BIENS.find(b => b.id === l.b), d = valeurDefaut(l.b, l.iso), reel = l.reel !== null && mode !== "defaut";
  if (EXEMPTES.includes(l.iso)) return { exempt: true, cout: 0, emissions: null, ref: 0 };
  const m = majoration(bien, a), emissions = reel ? l.reel : d ? d.v * (mode === "preuve" ? 1 : 1 + m / 100) : null;
  if (emissions === null || !l.iso) return { inconnu: true, cout: 0, emissions: null, ref: 0 };
  /* la filière du pays choisit la référence ; sans filière indiquée, la plus basse, donc la plus prudente */
  const ref = d?.filiere && bien.ref[d.filiere] !== undefined ? bien.ref[d.filiere] : Math.min(...Object.values(bien.ref)), gratuits = ref * gratuit(h, a);
  const net = Math.max(0, emissions - gratuits), brut = l.t * net * prixDe(h, a), deduit = reel ? Math.min(brut, l.t * emissions * l.paye) : 0;
  return { emissions, ref, gratuits, net, cout: brut - deduit, deduit, reel, majoration: reel || mode === "preuve" ? 0 : m };
}
export function carbone(c) {
  const compte = c.l.filter(l => !EXEMPTES.includes(l.iso)), sousSeuil = compte.filter(l => !BIENS.find(b => b.id === l.b).horsSeuil), tonnes = Math.round(sousSeuil.reduce((s, l) => s + l.t, 0) * 1000) / 1000, du = tonnes > SEUILS.cbam.tonnes;
  const payees = compte.filter(l => du || BIENS.find(b => b.id === l.b).horsSeuil), somme = (a, mode) => payees.reduce((s, l) => s + coutLigne(l, a, c, mode).cout, 0);
  return { tonnes, du, payees, annees: ANNEES.map(a => ({ a, cout: somme(a, "ligne"), defaut: somme(a, "defaut"), preuve: somme(a, "preuve"), prix: prixDe(c, a), gratuit: gratuit(c, a), majoration: MAJORATION.general[rang(a)] })), inconnues: payees.filter(l => coutLigne(l, ANNEES[0], c).inconnu) };
}

/* ---------- Dossier de preuves ---------- */
/* actions des règles qui concernent l'entreprise ; celles « à surveiller » seulement si elle le demande */
export function actions(d) {
  const l = evaluer(d.r).filter(x => x.etat === "oui" || d.surveiller && x.etat === "veille").flatMap(({ regle, date, etat: e }) => regle.faire.map((f, i) => {
    const cle = `${regle.id}-${i}`, a = d.actions[cle] || {}, legale = f.quand || (regle.id === "eudr" ? date : "");
    return { cle, regle, t: f.t, modele: f.preuve, veille: e === "veille", legale, qui: a.qui || "", quand: a.quand ?? legale, etat: a.etat || "faire", preuve: a.preuve || "" };
  }));
  return [...l, ...d.libres.map(x => { const a = d.actions[x.id] || {}; return { cle: x.id, libre: true, regle: REGLES.find(r => r.id === x.regle) || null, t: x.t, modele: "", legale: "", qui: a.qui || "", quand: a.quand || "", etat: a.etat || "faire", preuve: a.preuve || "" }; })];
}
export const noterAction = (cle, o) => ecrire(d => ({ ...d, actions: { ...d.actions, [cle]: { ...d.actions[cle], ...o } } }));
export function avancement(l) { const u = l.filter(a => a.etat !== "sans"), fait = u.filter(a => a.etat === "fait").length; return { total: u.length, fait, prouve: u.filter(a => a.etat === "fait" && a.preuve.trim()).length, part: u.length ? Math.round(100 * fait / u.length) : 0 }; }
export const enRetard = (a, jourJ = aujourdhui()) => !!a.quand && a.quand < jourJ && a.etat !== "fait" && a.etat !== "sans";
