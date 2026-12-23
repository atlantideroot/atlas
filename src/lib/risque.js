/* Note de risque des points critiques : menace 40 %, poids 35 %, difficulté de remplacement 25 %, chacun de 1 à 5.
   Les 123 fiches rédigées sont notées une par une (assets/data/risques.js) ; les autres reçoivent ici une note automatique.
   Toute règle modifiée doit l'être aussi dans la page Méthode (ancre « risque »). */
const ens = s => new Set(s.split(";"));
/* À revoir quand la situation change */
const ATTAQUES = ens("Ukraine;Iran;Yémen");
const GUERRE = ens("Russie;Irak;Libye;Soudan;Soudan du Sud;Syrie;Israël;Qatar;Koweït;Bahreïn;Arabie saoudite;Émirats arabes unis");
const TENSION = ens("Venezuela;Nigeria;Algérie;Égypte;Pakistan;Taïwan;Biélorussie;Mozambique;Oman;Jordanie;Arménie;Azerbaïdjan;Géorgie;Birmanie;Kazakhstan;Estonie;Lituanie;Moldavie;Tchad;Cameroun;RD Congo;Éthiopie;Colombie;Équateur;Bolivie;Tunisie");

/* Tension d'un pays (nom français), de 1 à 5 : sert aussi au score d'exposition */
export const menacePays = p => ATTAQUES.has(p) || p === "Corée du Nord" ? 5 : GUERRE.has(p) ? 4 : TENSION.has(p) ? 3 : 1;

/* La note ne dépasse pas le poids de plus de deux points */
export const risqueDe = ([m, p, r]) => Math.min(Math.floor((8 * m + 7 * p + 5 * r + 10) / 20), p + 2);

const palier = (v, seuils, base = 1) => base + seuils.filter(s => v >= s).length;
const nombre = (t, unite) => { const x = t.match(new RegExp("(\\d[\\d\\s,]*)\\s*" + unite)); return x ? parseFloat(x[1].replace(/\s/g, "").replace(",", ".")) : null; };

export function noteAuto(p) {
  const f = p.flux || "", pays = p.pays || [], sousMer = /sous-marin/.test(p.resume), part = nombre(p.resume, "% de la capacité (?:nucléaire|d’importation de GNL) du pays") || 0;
  const m = pays.some(x => ATTAQUES.has(x)) || p.type === "raffinerie" && pays.includes("Russie") ? 5 : pays.some(x => GUERRE.has(x)) ? 4
    : pays.some(x => TENSION.has(x)) || /traverse la Baltique/.test(p.resume) ? 3 : sousMer ? 2 : 1;
  let w, r;
  if (p.type === "raffinerie") { w = palier(nombre(f, "kb/j"), [300, 600, 1200]); r = w >= 3 ? 3 : 2; }
  else if (p.type === "oleoduc") { w = palier(nombre(f, "Mb/j") ?? 0, [.5, 1.2, 5], 2); r = 3; }
  else if (p.type === "gazoduc") { w = palier(nombre(f, "Gm³/an"), [8, 60], 2); r = 3; }
  else if (p.type === "gnl" && /exportation/.test(f)) { w = palier(nombre(f, "Mt/an"), [5, 25, 50], 2); r = 3; }
  else if (p.type === "gnl") { w = palier(nombre(f, "Mt/an"), [5, 15]); r = part >= 50 ? 4 : 2; }
  else if (p.type === "nucleaire") { w = Math.max(palier(nombre(f, "MW"), [1500, 6000]), part >= 50 ? 2 : 1); r = part >= 50 ? 3 : 2; }
  else if (p.type === "cable") { w = palier(nombre(f, "MW"), [500, 2000]); r = sousMer ? 3 : 2; }
  else return null;
  return [m, w, r, "C"];
}
