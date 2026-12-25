/* Produit « Mes fournisseurs » : dossier à part, indépendant de « Ma chaîne » et de « Mes obligations ».
   Tout reste dans le navigateur (localStorage « atlas-fournisseurs »). Règles expliquées dans Méthode, ancre « fournisseurs ». */
/* global GOUVERNANCE */
import { useSyncExternalStore } from "react";
import { chercheur, csv, decouper, ecrireNombre, lireNombre } from "./echange.js";
import { nomFr, paysConnus } from "./exposition.js";
import { nomPays } from "./donnees.js";

const LS = "atlas-fournisseurs", MAX = 300;
/* ---------- Questionnaire : cinq réponses observables, de la plus sûre (0) à la plus risquée (100) ---------- */
const VALEURS = [0, 33, 67, 100];
export const CRITERES = [
  { k: "fin", nom: "Santé financière", question: "Que savez-vous de ses comptes ?", r: ["Comptes publiés et bénéficiaires depuis 3 ans", "Bénéficiaire, mais comptes anciens ou partiels", "Une perte récente ou une forte dette", "Retards de paiement, procédure ou comptes refusés"], preuve: "Demander les trois derniers comptes annuels et la note d’un organisme de crédit." },
  { k: "liv", nom: "Livraison", question: "Livre-t-il à l’heure ?", r: ["Au moins 95 % des commandes à l’heure", "Entre 85 et 95 %", "Entre 70 et 85 %", "Moins de 70 %, ou une rupture cette année"], preuve: "Mesurer la part des commandes livrées à l’heure sur douze mois et fixer un objectif écrit." },
  { k: "qua", nom: "Qualité", question: "Quelle qualité recevez-vous ?", r: ["Certifié (ISO 9001 ou norme du métier), presque aucun défaut", "Certifié, défauts rares", "Non certifié, ou défauts réguliers", "Défauts graves ou retour de lot cette année"], preuve: "Demander le certificat en cours et un plan de correction pour les défauts relevés." },
  { k: "soc", nom: "Conditions de travail", question: "Quelles preuves avez-vous sur le travail ?", r: ["Audit social indépendant de moins de 2 ans, sans défaut grave", "Audit plus ancien, ou simple engagement signé", "Aucune preuve", "Manquement connu, non corrigé"], preuve: "Demander un audit social indépendant et la signature d’un code de conduite." },
  { k: "env", nom: "Environnement", question: "Quelles preuves avez-vous sur l’environnement ?", r: ["Certifié (ISO 14001 ou équivalent) et émissions mesurées", "L’un des deux", "Aucune preuve", "Pollution ou sanction connue, non corrigée"], preuve: "Demander le certificat environnemental et les émissions liées à vos produits." },
  { k: "cyb", nom: "Sécurité informatique", question: "Est-il protégé contre une attaque ?", r: ["Certifié (ISO 27001 ou équivalent) et reprise testée", "Règles écrites, reprise non testée", "Aucune preuve", "Attaque récente ou accès mal protégés"], preuve: "Demander les règles de sécurité, le plan de reprise et la date du dernier essai." }
];
export const POIDS = { pays: 2, fin: 3, liv: 2, qua: 2, soc: 2, env: 1, cyb: 1 };
export const NOM_POIDS = ["Ignoré", "Faible", "Moyen", "Fort"];
export const VITAL = { 1: "Utile", 2: "Important", 3: "Indispensable" };
export const GOUV = [["pv", "Stabilité politique"], ["ge", "Efficacité de l’État"], ["rq", "Qualité des règles"], ["rl", "Respect du droit"], ["va", "Droits et expression"], ["cc", "Lutte contre la corruption"]];

/* ---------- Dossier ---------- */
const VIDE = { v: 1, nom: "", exemple: false, seuil: 85, poids: POIDS, l: [], actions: [] };
const txt = (x, m) => typeof x === "string" ? x.slice(0, m) : "", borne = (x, a, b, s) => typeof x === "number" && isFinite(x) ? Math.min(b, Math.max(a, x)) : s, obj = x => x && typeof x === "object" && !Array.isArray(x) ? x : {};
const JOUR = /^20\d\d-\d\d-\d\d$/, jour = x => JOUR.test(x) ? x : "";
export const nouvelId = () => Math.random().toString(36).slice(2, 9);
const fournisseur = f => ({ id: txt(f.id, 12) || nouvelId(), nom: txt(f.nom, 120), pays: /^[A-Z]{3}$/.test(f.pays) ? f.pays : "", activite: txt(f.activite, 80), depense: borne(f.depense, 0, 1e6, 0), vital: Math.round(borne(f.vital, 1, 3, 2)), seul: !!f.seul,
  rep: Object.fromEntries(CRITERES.map(c => c.k).filter(k => [0, 1, 2, 3].includes(obj(f.rep)[k])).map(k => [k, f.rep[k]])),
  avis: Object.fromEntries(Object.entries(obj(f.avis)).filter(([, a]) => ["oui", "non"].includes(a?.d)).slice(0, 60).map(([k, a]) => [k.slice(0, 60), { d: a.d, c: txt(a.c, 300), n: txt(a.n, 200), le: jour(a.le) }])),
  ctrl: JOUR.test(obj(f.ctrl).le) ? { le: f.ctrl.le, n: borne(f.ctrl.n, 0, 99, 0), nom: txt(f.ctrl.nom, 120), seuil: borne(f.ctrl.seuil, 70, 100, 85) } : null });
export function nettoyer(o) {
  o = obj(o); return { v: 1, nom: txt(o.nom, 80), exemple: !!o.exemple, seuil: Math.round(borne(o.seuil, 75, 95, 85)), poids: Object.fromEntries(Object.entries(POIDS).map(([k, p]) => [k, Math.round(borne(obj(o.poids)[k], 0, 3, p))])),
    l: (Array.isArray(o.l) ? o.l : []).filter(f => f && typeof f === "object").slice(0, MAX).map(fournisseur),
    actions: (Array.isArray(o.actions) ? o.actions : []).filter(a => a && typeof a === "object").slice(0, 500).map(a => ({ id: txt(a.id, 12) || nouvelId(), f: txt(a.f, 12), cle: txt(a.cle, 20), t: txt(a.t, 300), qui: txt(a.qui, 80), quand: jour(a.quand), fait: !!a.fait })) };
}
let etat = null; const abonnes = new Set(), dire = () => abonnes.forEach(a => a());
export function lire() { if (!etat) { try { etat = nettoyer(JSON.parse(localStorage.getItem(LS))); } catch { etat = nettoyer(null); } } return etat; }
export function ecrire(f) { etat = nettoyer(typeof f === "function" ? f(lire()) : f); try { localStorage.setItem(LS, JSON.stringify(etat)); } catch { /* navigation privée */ } dire(); }
export function effacer() { etat = nettoyer(null); try { localStorage.removeItem(LS); } catch { /* navigation privée */ } dire(); }
if (typeof addEventListener !== "undefined") addEventListener("storage", e => { if (e.key === LS || e.key === null) { etat = null; dire(); } });
export const useFournisseurs = () => useSyncExternalStore(f => { abonnes.add(f); return () => abonnes.delete(f); }, lire);
export const changer = (id, x) => ecrire(d => ({ ...d, exemple: d.exemple, l: d.l.map(f => f.id === id ? { ...f, ...(typeof x === "function" ? x(f) : x) } : f) }));
export const ajouter = f => ecrire(d => ({ ...d, l: [...d.l, fournisseur(f)] }));
export const retirer = id => ecrire(d => ({ ...d, l: d.l.filter(f => f.id !== id), actions: d.actions.filter(a => a.f !== id) }));
export const aujourdhui = () => { const t = new Date(); return new Date(t - t.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };

/* ---------- Exemple : entreprise et fournisseurs inventés ---------- */
const F = (id, nom, pays, activite, depense, vital, seul, rep) => ({ id, nom, pays, activite, depense, vital, seul, rep });
export const EXEMPLE = { v: 1, nom: "Ateliers Beaulieu (exemple)", exemple: true, l: [
  F("ex1", "Nordvik Aluminium AS", "NOR", "Profilés en aluminium", 6.2, 3, false, { fin: 0, liv: 0, qua: 0, soc: 0, env: 0, cyb: 1 }),
  F("ex2", "Shenlan Magnet Technology Co., Ltd.", "CHN", "Aimants permanents", 3.4, 3, true, { fin: 1, liv: 1, qua: 1, soc: 2, env: 2 }),
  F("ex3", "Karadeniz Döküm Sanayi A.Ş.", "TUR", "Pièces de fonderie", 2.1, 2, false, { fin: 2, liv: 2, qua: 1, soc: 1, env: 2, cyb: 2 }),
  F("ex4", "Bernasconi Meccanica S.r.l.", "ITA", "Usinage de précision", 1.8, 2, true, { fin: 1, liv: 0, qua: 0, soc: 1, env: 1, cyb: 1 }),
  F("ex5", "Saigon Wire & Cable JSC", "VNM", "Faisceaux électriques", 1.2, 3, false, { liv: 2, qua: 2, soc: 2 }),
  F("ex6", "Emballages Delorme SAS", "FRA", "Cartons et palettes", 0.4, 1, false, { fin: 0, liv: 1, qua: 1, soc: 0, env: 1, cyb: 2 })] };
export const essayer = () => ecrire(EXEMPLE);

/* ---------- Évaluation ---------- */
/* Indicateurs de gouvernance de la Banque mondiale, de −2,5 à 2,5, ramenés à un risque de 0 à 100 */
export const gouvernance = iso => (typeof GOUVERNANCE !== "undefined" && GOUVERNANCE.pays[iso]) || null;
export function risquePays(iso) { const g = gouvernance(iso), v = g ? GOUV.map(([k]) => g[k]).filter(x => typeof x === "number") : []; return v.length ? Math.round(100 * (2.5 - v.reduce((a, b) => a + b, 0) / v.length) / 5) : null; }
export const niveauDe = r => r === null ? null : r < 25 ? 1 : r < 40 ? 2 : r < 55 ? 3 : r < 70 ? 4 : 5;
export const confirmes = f => Object.values(f.avis).filter(a => a.d === "oui");
export const etatCtrl = f => !f.ctrl || f.ctrl.nom !== f.nom ? "jamais" : confirmes(f).length ? "confirme" : f.ctrl.n ? "attente" : "rien";
const QUADRANTS = { a: "À traiter d’abord", s: "À surveiller de près", p: "À sécuriser", n: "Suivi simple" };
export const nomQuadrant = q => QUADRANTS[q];
/* { risque 0–100 | null, notes: [[clé, note|null, poids]], complet (% du poids renseigné), importance 0–100, quadrant } */
export function evaluer(f, d) {
  const notes = [["pays", risquePays(f.pays), d.poids.pays], ...CRITERES.map(c => [c.k, f.rep[c.k] === undefined ? null : VALEURS[f.rep[c.k]], d.poids[c.k]])];
  const total = notes.reduce((s, n) => s + n[2], 0), su = notes.filter(n => n[1] !== null), p = su.reduce((s, n) => s + n[2], 0), sanction = confirmes(f).length > 0;
  const moyenne = p ? Math.round(su.reduce((s, n) => s + n[1] * n[2], 0) / p) : null, grave = CRITERES.filter(c => f.rep[c.k] === 3 && d.poids[c.k] > 0).map(c => c.k);
  /* une bonne moyenne ne doit pas cacher un défaut grave : la note ne descend pas sous 55 ; une sanction confirmée vaut 100 */
  const risque = sanction ? 100 : moyenne === null ? null : grave.length ? Math.max(55, moyenne) : moyenne;
  const max = Math.max(...d.l.map(x => x.depense), 0) || 1, importance = Math.round(50 * (f.vital - 1) / 2 + (f.seul ? 30 : 0) + 20 * f.depense / max);
  const haut = risque !== null && risque >= 40, fort = importance >= 50;
  return { f, notes, risque, moyenne, grave, sanction, niveau: niveauDe(risque), complet: total ? Math.round(100 * p / total) : 0, importance, quadrant: sanction || haut && fort ? "a" : haut ? "s" : fort ? "p" : "n" };
}
export const evaluerTout = d => d.l.map(f => evaluer(f, d)).sort((a, b) => (b.sanction - a.sanction) || (b.risque ?? -1) * (b.importance + 20) - (a.risque ?? -1) * (a.importance + 20));

/* ---------- Actions conseillées, tirées du dossier ---------- */
export function conseils(d) {
  const l = [], fait = new Set(d.actions.map(a => a.f + a.cle));
  for (const e of evaluerTout(d)) { const f = e.f, c = etatCtrl(f), plus = (cle, t, pourquoi, rang) => { if (!fait.has(f.id + cle)) l.push({ f: f.id, nom: f.nom, cle, t, pourquoi, rang: rang * 1000 + (100 - e.importance) }); };
    if (c === "confirme") plus("sanction", "Suspendre les commandes et les paiements, puis saisir un juriste", "Vous avez confirmé un nom sur une liste de sanctions.", 0);
    if (c === "attente") plus("verifier", "Vérifier les noms ressemblants trouvés dans les listes de sanctions", "Le contrôle a trouvé une ressemblance sans décision de votre part.", 1);
    if (c === "jamais") plus("controler", "Lancer le contrôle des sanctions", "Ce fournisseur n’a pas encore été contrôlé sous ce nom.", 2);
    for (const x of CRITERES) { if (!d.poids[x.k]) continue; if (f.rep[x.k] === 3) plus(x.k, x.preuve, `Réponse la plus risquée : ${x.nom.toLowerCase()}.`, 3); else if (f.rep[x.k] === 2) plus(x.k, x.preuve, `Point faible : ${x.nom.toLowerCase()}.`, 5); }
    if (f.seul && f.vital > 1) plus("second", "Trouver et qualifier un deuxième fournisseur", "Il est votre seule source pour un achat important.", 4);
    if (e.complet < 60) plus("remplir", "Compléter son évaluation", `Seulement ${e.complet} % des critères sont renseignés.`, 6); }
  return l.sort((a, b) => a.rang - b.rang);
}

/* ---------- Tableur ---------- */
const ENTETES = ["fournisseur", "pays", "activité", "dépense (M€ par an)", "importance (1 à 3)", "seule source (oui ou non)"];
export const versCsv = d => csv([ENTETES, ...d.l.map(f => [f.nom, f.pays ? nomPays(f.pays) : "", f.activite, ecrireNombre(f.depense), f.vital, f.seul ? "oui" : "non"])]);
/* { l: [fournisseurs], erreurs: [{ l, t }] } */
export function depuisCsv(texte) {
  const pays = chercheur(paysConnus().flatMap(([iso, n]) => [[iso, iso], [n, iso], [nomFr(iso), iso]])), l = [], erreurs = []; let tete = true;
  decouper(texte).forEach((c, i) => {
    if (!c.some(Boolean)) return; const premiere = tete; tete = false; if (premiere && /^(fournisseur|supplier|proveedor|nom|name|entreprise|company)/i.test(c[0])) return;
    const err = t => erreurs.push({ l: i + 1, t }), p = pays(c[1] || ""), dep = c[3] ? lireNombre(c[3]) : 0, v = c[4] ? lireNombre(c[4]) : 2;
    if (!c[0]) return err("le nom est vide."); if (!p.k) return err(c[1] ? `pays « ${c[1]} » inconnu.` : "le pays est vide.");
    if (dep === null) return err(`la dépense « ${c[3]} » doit être un nombre en millions d’euros.`); if (![1, 2, 3].includes(v)) return err(`l’importance « ${c[4]} » doit être 1, 2 ou 3.`);
    if (l.length >= MAX) return err("300 fournisseurs au plus.");
    l.push(fournisseur({ nom: c[0], pays: p.k, activite: c[2], depense: dep, vital: v, seul: /^(oui|yes|si|sí|o|y|1|x|true|vrai)$/i.test(c[5] || "") }));
  });
  return { l, erreurs };
}
export { nomPays };
