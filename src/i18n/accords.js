/* Articles et contractions, pour les phrases composées du rapport : « la Chine », « du nickel », « au canal de Suez ».
   Chaque fonction rend la forme attendue dans la langue du site ; ce dossier n'est pas traduit à la fabrication.
     lePays / leAchat / lePassage : avec l'article      dePays / dePassage : « de » + article (anglais : sans préposition)
     enPays : « en Chine », « au Chili » (anglais et espagnol : sans préposition)      deAchat : « de graphite », « d’étain » (anglais : graphite) */
import { LG } from "../lib/langue.js";
import { nomPays } from "../lib/donnees.js";
import { nomPassage } from "../lib/exposition.js";
import { court } from "../lib/scenarios.js";

const ens = s => new Set(s.split(" ")), voyelle = s => /^[aeiouyâàéèêëîïôöûùæœh]/i.test(s) && !/^(ha|ho|yé|you|ye)/i.test(s);
const petit = s => s.charAt(0).toLowerCase() + s.slice(1);
export const maj = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ---------- Pays ---------- */
const SANS = ens("CUB CYP MLT SGP TWN ISR OMN BHR DJI MDG MUS HTI HKG MAC GIB AIA CUW TTO"), PLURIEL = ens("USA NLD ARE PHL BHS MDV MHL SLB FJI"), MASC = ens("MEX MOZ KHM ZWE BLZ SUR"), FEM = ens("CIV NCL NZL MKD PSE COD CAF DOM GNQ PNG IRL");
const ES = { NLD: "los", ARE: "los", GBR: "el", LBN: "el", COD: "la", CAF: "la", DOM: "la", SLB: "las", MHL: "las" }, EN = ens("BHS CAF DOM MDV MHL NLD PHL SLB ARE GBR USA");
/* [article, nom] ; article vide s'il n'y en a pas */
function pays(iso) {
  const n = nomPays(iso);
  if (LG === "en") return [EN.has(iso) ? "the" : "", n];
  if (LG === "es") return [ES[iso] || "", n];
  if (SANS.has(iso)) return ["", n]; if (PLURIEL.has(iso)) return ["les", iso === "FJI" ? "Fidji" : n];
  if (voyelle(n)) return ["l’", n]; return [FEM.has(iso) || (/e$/.test(n) && !MASC.has(iso)) || /^(République|Corée|Guinée|Arabie|Nouvelle|Macédoine|Sierra)/.test(n) ? "la" : "le", n];
}
/* ---------- Ressources ---------- */
const GENRE = LG === "es" ? { "terres-rares": "las", raffines: "los", fluorine: "la", elec: "la" } : { "terres-rares": "les", raffines: "les", fluorine: "la" };
const SIGLE = /^[A-Z]{2}/;
function achat(k) {
  const n = court(k), m = SIGLE.test(n) ? n : petit(n);
  if (LG === "en") return ["", m]; if (GENRE[k]) return [GENRE[k], m];
  if (LG === "es") return ["el", m];
  return [voyelle(m) && !SIGLE.test(m) ? "l’" : "le", m];
}
/* ---------- Détroits et canaux ---------- */
function passage(q) {
  const n = nomPassage(q); if (/^Bab /.test(n)) return ["", n];
  if (LG === "en") return ["the", n];
  if (/^(Bosphore|Bósforo)/.test(n)) return LG === "es" ? ["el", "Bósforo y los Dardanelos"] : ["le", "Bosphore et les Dardanelles"];
  const m = petit(n); return /^(détroits|estrechos)/.test(m) ? [LG === "es" ? "los" : "les", m] : [LG === "es" ? "el" : "le", m];
}
const avec = ([a, n]) => !a ? n : a === "l’" ? a + n : a + " " + n;
const de = ([a, n]) => LG === "en" ? avec([a, n])
  : LG === "es" ? (a === "el" ? "del " + n : "de " + avec([a, n]))
  : a === "le" ? "du " + n.replace(" et les ", " et des ") : a === "les" ? "des " + n : a ? "de " + avec([a, n]) : (voyelle(n) ? "d’" : "de ") + n;

export const lePays = iso => avec(pays(iso));
/* origine : « de Chine », « du Chili », « d’Iran », « des États-Unis » */
export function dePays(iso) { const [a, n] = pays(iso); return LG === "fr" && (a === "la" || a === "l’") ? (voyelle(n) ? "d’" : "de ") + n : de([a, n]); }
export function enPays(iso) { const [a, n] = pays(iso); if (LG !== "fr") return avec([a, n]); return a === "la" || a === "l’" ? "en " + n : a === "le" ? "au " + n : a === "les" ? "aux " + n : "à " + n; }
/* « le platine et les platinoïdes » : le second nom prend aussi son article */
export const leAchat = k => avec(achat(k)).replace(" et platinoïdes", " et les platinoïdes").replace(" y platinoides", " y los platinoides");
export const deAchat = k => { const n = achat(k)[1]; return LG === "en" ? n : LG === "es" ? "de " + n : (voyelle(n) && !SIGLE.test(n) ? "d’" : "de ") + n; };
export const lePassage = q => avec(passage(q));
export const dePassage = q => de(passage(q));

/* ---------- Listes et nombres ---------- */
const ET = { fr: "et", en: "and", es: "y" }[LG];
export function liste(l) { if (l.length < 2) return l[0] || ""; const z = l[l.length - 1]; return l.slice(0, -1).join(", ") + ` ${LG === "es" && /^h?i(?![ae])/i.test(z) ? "e" : ET} ` + z; }
/* liste écourtée : les n premiers, puis le nombre restant */
const RESTE = { fr: n => n > 1 ? `${n} autres` : "un autre", en: n => n > 1 ? `${n} others` : "one other", es: (n, fem) => n > 1 ? `${fem ? "otras" : "otros"} ${n}` : fem ? "otra más" : "otro más" }[LG];
export const listeMax = (l, n, fem) => l.length <= n + 1 ? liste(l) : liste([...l.slice(0, n), RESTE(l.length - n, fem)]);
/* petits nombres en lettres ; au masculin, ou au féminin pour « un » */
const MOTS = { fr: "zéro un deux trois quatre cinq six sept huit neuf dix", en: "no one two three four five six seven eight nine ten", es: "cero un dos tres cuatro cinco seis siete ocho nueve diez" }[LG].split(" ");
export const lettres = (n, fem) => n === 1 && fem ? { fr: "une", en: "one", es: "una" }[LG] : MOTS[n] ?? String(n);
export const Lettres = (n, fem) => maj(lettres(n, fem));
/* « trois achats », « un pays » : nombre et nom accordés, dans la langue du site */
const NOMS = { achats: { fr: ["achat", "achats"], en: ["purchase", "purchases"], es: ["compra", "compras", 1] }, pays: { fr: ["pays", "pays"], en: ["country", "countries"], es: ["país", "países"] }, crises: { fr: ["crise", "crises", 1], en: ["crisis", "crises"], es: ["crisis", "crisis", 1] },
  points: { fr: ["point faible", "points faibles"], en: ["weak point", "weak points"], es: ["punto débil", "puntos débiles"] }, evenements: { fr: ["événement", "événements"], en: ["event", "events"], es: ["suceso", "sucesos"] },
  activites: { fr: ["activité", "activités", 1], en: ["activity", "activities"], es: ["actividad", "actividades", 1] }, mesures: { fr: ["mesure", "mesures", 1], en: ["measure", "measures"], es: ["medida", "medidas", 1] }, passages: { fr: ["passage", "passages"], en: ["passage", "passages"], es: ["paso", "pasos"] } };
export const compte = (n, quoi) => { const f = NOMS[quoi][LG]; return `${lettres(n, f[2])} ${f[n > 1 ? 1 : 0]}`; };
