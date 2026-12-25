/* Le dossier vers des fichiers, et retour : JSON (sauvegarde), CSV (tableur), lien. Rien ne quitte le navigateur. */
import { net } from "./donnees.js";
import { LG } from "./langue.js";
import { RESSOURCES, nettoyer, nomFr, nouvelIntrant, paysConnus, ressource } from "./exposition.js";

export function telecharger(nom, texte, type) {
  const u = URL.createObjectURL(new Blob([texte], { type })), a = document.createElement("a");
  a.href = u; a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000);
}
export const nomFichier = s => net(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "dossier";
/* Nombre tapé ou lu, à la française ou à l'anglaise ; null si ce n'en est pas un */
const MILLIERS = { en: /^\d{1,3}(,\d{3})+(\.\d+)?$/, es: /^\d{1,3}(\.\d{3})+(,\d+)?$/ }[LG];
export function lireNombre(t) {
  let s = String(t).replace(/[\s\u00a0\u202f%€]/g, ""); if (MILLIERS?.test(s)) s = s.replace(LG === "en" ? /,/g : /\./g, "");
  s = s.replace(",", "."); return /^\d+(\.\d*)?$|^\.\d+$/.test(s) ? Number(s) : null;
}
export const ecrireNombre = v => String(v).replace(".", LG === "en" ? "." : ",");
/* Parts ramenées à 100 en nombres entiers, l'arrondi va aux plus gros restes ; des parts vides sont partagées également */
export function centPourCent(f) {
  if (!f.length) return f;
  const t = f.reduce((s, x) => s + x[1], 0), v = f.map(x => t ? 100 * x[1] / t : 100 / f.length), e = v.map(Math.floor); let r = 100 - e.reduce((a, b) => a + b, 0);
  v.map((x, i) => [x - e[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (r > 0) { e[i]++; r--; } }); return f.map((x, i) => [x[0], e[i]]);
}

/* ---------- CSV ---------- */
const SEP = LG === "en" ? "," : "\u003b", cellule = x => { const s = String(x ?? ""); return /["\n,;\t]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export const csv = lignes => "\ufeff" + lignes.map(l => l.map(cellule).join(SEP)).join("\r\n") + "\r\n";
export const ENTETES = ["ressource", "pays", "part (%)", "dépense (M€ par an)", "stock (jours)", "importance (1 à 3)"];
/* colonnes facultatives, écrites seulement si une précision est saisie */
const PLUS = ["forme (minerai ou fini)", "délai de qualification (jours)", "fin de contrat (AAAA-MM)", "commandes en route (jours)", "fournisseur"], precis = i => i.forme || i.delai !== undefined || i.contrat || i.enRoute || i.noms;
export const lignesCsv = (d, nomPays) => [[...ENTETES, ...(d.intrants.some(precis) ? PLUS : [])], ...d.intrants.flatMap(i => i.fournisseurs.map(([iso, p], j) => [ressource(i.k)?.nom || i.k, nomPays(iso), ecrireNombre(p), ...(j ? ["", "", ""] : [ecrireNombre(i.depense), ecrireNombre(i.stock), i.vital]), ...(d.intrants.some(precis) ? [...(j ? ["", "", "", ""] : [i.forme || "", i.delai ?? "", i.contrat || "", i.enRoute || ""]), i.noms?.[iso] || ""] : [])]))];

export function decouper(t) {
  const s = t.replace(/^\ufeff/, ""), tete = s.split("\n").find(x => x.trim()) || "", sep = ["\t", "\u003b", ","].find(c => tete.includes(c)) || "\u003b", l = [[""]]; let q = false;
  for (let i = 0; i < s.length; i++) { const c = s[i], r = l[l.length - 1];
    if (q) { if (c === '"') { if (s[i + 1] === '"') { r[r.length - 1] += c; i++; } else q = false; } else r[r.length - 1] += c; }
    else if (c === '"' && !r[r.length - 1].trim()) { r[r.length - 1] = ""; q = true; } else if (c === sep) r.push(""); else if (c === "\n") l.push([""]); else if (c !== "\r") r[r.length - 1] += c; }
  return l.map(r => r.map(c => c.trim()));
}
/* distance de frappe, pour proposer le nom le plus proche */
function ecart(a, b) { const m = [[...Array(b.length + 1).keys()]]; for (let i = 1; i <= a.length; i++) { m[i] = [i]; for (let j = 1; j <= b.length; j++) { m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) m[i][j] = Math.min(m[i][j], m[i - 2][j - 2] + 1); } } return m[a.length][b.length]; }
const cleDe = s => net(s).replace(/[^a-z0-9]+/g, " ").trim();
export const chercheur = l => { const m = new Map(l.map(([n, k]) => [cleDe(n), k])); return t => { const c = cleDe(t); if (m.has(c)) return { k: m.get(c) }; let best = null; if (c.length > 3) for (const [n, k] of m) { const e = n.startsWith(c) ? 1 : ecart(c, n); if (e <= Math.max(1, Math.floor(c.length / 4)) && (!best || e < best[0])) best = [e, k]; } return { proche: best?.[1] }; }; };
/* { intrants, erreurs: [{ l, t }], lignes } ; une ligne par pays fournisseur, dépense et stock sur la première ligne de la ressource */
export function lireCsv(texte, nomPays) {
  const R = RESSOURCES(), res = chercheur(R.flatMap(r => [[r.k, r.k], [r.nom, r.k], [r.nom.replace(/\s*\(.*\)/, ""), r.k], ...(r.fiche._nom && r.famille === "mat" ? [[r.fiche._nom, r.k]] : [])]));
  const pays = chercheur(paysConnus().flatMap(([iso, n]) => [[iso, iso], [n, iso], [nomFr(iso), iso]])), erreurs = [], par = new Map(); let bonnes = 0, tete = true;
  decouper(texte).forEach((c, i) => {
    const l = i + 1, err = t => erreurs.push({ l, t }); if (!c.some(Boolean)) return;
    if (tete) { tete = false; if (!res(c[0]).k && lireNombre(c[2] ?? "") === null) return; }
    if (c.length < 3) return err("il manque des colonnes : ressource, pays et part sont nécessaires.");
    const r = res(c[0]), p = pays(c[1]), part = lireNombre(c[2]), nb = (t, max) => { if (!t) return undefined; const v = lireNombre(t); return v === null || v > max ? null : v; }, dep = nb(c[3], 1e6), sto = nb(c[4], 3650), imp = nb(c[5], 3);
    if (!r.k) return err(!c[0] ? "la ressource est vide." : r.proche ? `ressource « ${c[0]} » inconnue. Vouliez-vous dire « ${ressource(r.proche).nom} » ?` : `ressource « ${c[0]} » inconnue.`);
    if (!p.k) return err(!c[1] ? "le pays est vide." : p.proche ? `pays « ${c[1]} » inconnu. Vouliez-vous dire « ${nomPays(p.proche)} » ?` : `pays « ${c[1]} » inconnu.`);
    if (part === null || part > 100) return err(`la part « ${c[2]} » doit être un nombre entre 0 et 100.`);
    if (dep === null) return err(`la dépense « ${c[3]} » doit être un nombre en millions d’euros.`);
    if (sto === null) return err(`le stock « ${c[4]} » doit être un nombre de jours, 3 650 au plus.`);
    if (imp === null || imp < 1) return err(`l’importance « ${c[5]} » doit être 1, 2 ou 3.`);
    const forme = c[6] ? /^(miner|ore)/.test(net(c[6])) ? "minerai" : /^(fini|metal|trans)/.test(net(c[6])) ? "fini" : null : undefined, delai = nb(c[7], 1825), route = nb(c[9], 365), plus = { forme, delai, contrat: c[8] || undefined, enRoute: route };
    if (forme === null) return err(`la forme « ${c[6]} » doit être « minerai » ou « fini ».`);
    if (delai === null) return err(`le délai « ${c[7]} » doit être un nombre de jours, 1 825 au plus.`);
    if (c[8] && !/^20\d\d-(0[1-9]|1[0-2])$/.test(c[8])) return err(`la fin de contrat « ${c[8]} » doit être écrite comme 2027-06.`);
    if (route === null) return err(`les commandes en route « ${c[9]} » doivent être un nombre de jours, 365 au plus.`);
    const x = par.get(r.k);
    if (!x) { if (par.size >= 40) return err("40 ressources au plus par dossier."); par.set(r.k, { l, dep, sto, imp, f: [[p.k, part]], plus, noms: c[10] ? { [p.k]: c[10] } : {} }); bonnes++; return; }
    if (x.f.some(f => f[0] === p.k)) return err(`${nomPays(p.k)} figure déjà pour cette ressource (${ressource(r.k).nom}).`);
    if (x.f.length >= 20) return err("20 pays au plus par ressource.");
    if (dep !== undefined && x.dep !== undefined && dep !== x.dep) return err(`dépense différente de celle de la ligne ${x.l}. Indiquez la dépense totale de la ressource, une seule fois.`);
    if (sto !== undefined && x.sto !== undefined && sto !== x.sto) return err(`stock différent de celui de la ligne ${x.l}. Indiquez-le une seule fois par ressource.`);
    x.dep ??= dep; x.sto ??= sto; x.imp ??= imp; for (const [q, v] of Object.entries(plus)) x.plus[q] ??= v; if (c[10]) x.noms[p.k] = c[10]; x.f.push([p.k, part]); bonnes++;
  });
  const intrants = [...par].map(([k, x]) => ({ ...nouvelIntrant(k), depense: x.dep ?? 0, stock: x.sto ?? 30, vital: Math.round(x.imp ?? 2), fournisseurs: x.f, ...x.plus, noms: x.noms }));
  return { intrants, erreurs, lignes: bonnes, sansDepense: [...par].filter(([, x]) => x.dep === undefined).map(([k]) => ressource(k).nom) };
}
/* ---------- JSON ---------- : null si ce n'est pas un dossier de l'Atlas */
export function lireJson(texte) {
  try { const o = JSON.parse(texte); if (!Array.isArray(o?.intrants)) return null; return trier(nettoyer(o)); } catch { return null; }
}
/* ressources inconnues écartées, pays en double réunis */
export function trier(d) {
  const intrants = d.intrants.filter(i => ressource(i.k)).map(i => { const m = new Map(); i.fournisseurs.forEach(([a, v]) => m.set(a, Math.min(100, (m.get(a) || 0) + v))); return { ...i, fournisseurs: [...m] }; });
  return { ...d, intrants };
}
