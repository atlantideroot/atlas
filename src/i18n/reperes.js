/* « Repères » des articles : phrases écrites en français par scripts/illustrer_actus.js à partir de modèles fixes.
   On reconnaît le modèle, on traduit les noms et on refait la phrase. Un modèle inconnu reste en français.
   Un modèle changé dans illustrer_actus.js doit l'être aussi ici. */
import { nombre } from "./nombres.js";
const PRODUITS = {
  "producteur mondial de pétrole": ["oil producer", "productor mundial de petróleo"], "exportateur mondial de brut": ["crude exporter", "exportador mundial de crudo"],
  "producteur mondial de produits raffinés": ["refined products producer", "productor mundial de productos refinados"], "exportateur net mondial de produits raffinés": ["net exporter of refined products", "exportador neto mundial de productos refinados"],
  "producteur mondial de gaz naturel": ["natural gas producer", "productor mundial de gas natural"], "exportateur mondial de GNL": ["LNG exporter", "exportador mundial de GNL"],
  "producteur mondial de charbon": ["coal producer", "productor mundial de carbón"], "exportateur mondial de charbon": ["coal exporter", "exportador mundial de carbón"],
  "producteur mondial d’électricité nucléaire": ["nuclear power producer", "productor mundial de electricidad nuclear"], "producteur mondial d’hydroélectricité": ["hydropower producer", "productor mundial de hidroelectricidad"],
  "producteur mondial d’électricité éolienne": ["wind power producer", "productor mundial de electricidad eólica"], "producteur mondial d’électricité solaire": ["solar power producer", "productor mundial de electricidad solar"],
  "producteur mondial d’hydrogène": ["hydrogen producer", "productor mundial de hidrógeno"], "producteur mondial de bioénergie": ["bioenergy producer", "productor mundial de bioenergía"],
  "producteur mondial d’électricité": ["electricity producer", "productor mundial de electricidad"], "exportateur net mondial d’électricité": ["net electricity exporter", "exportador neto mundial de electricidad"],
  "producteur mondial d’électricité géothermique": ["geothermal power producer", "productor mundial de electricidad geotérmica"], "parc mondial de batteries de stockage": ["battery storage fleet", "parque mundial de baterías de almacenamiento"],
  "producteur mondial d’ammoniac": ["ammonia producer", "productor mundial de amoníaco"]
};
const MIX = { "le gaz": ["gas", "el gas"], "le charbon": ["coal", "el carbón"], "le pétrole": ["oil", "el petróleo"], "le nucléaire": ["nuclear", "la nuclear"], "l’hydroélectricité": ["hydropower", "la hidroeléctrica"], "l’éolien": ["wind", "la eólica"], "le solaire": ["solar", "la solar"] };
const maj = s => s.charAt(0).toUpperCase() + s.slice(1), bas = s => s.charAt(0).toLowerCase() + s.slice(1);
const rangEn = r => { const n = parseInt(r); return n === 1 ? "largest" : n + (n === 2 ? "nd" : n === 3 ? "rd" : "th") + "-largest"; }, rangEs = r => parseInt(r) + ".º";
const N = "([\\d,\\u202f\\u00a0 ]+)", RANG = "(\\d+e|1er)";
const de = m => m.replace(/^(?:de |d’)/, "");
const MODELES = [
  [`^(.+?) : ${RANG} extracteur mondial (.+), avec ${N} % du total en (\\d+)\\.$`, (c, p, r, m, n, a) => c.en ? `${c.t(p)}: world’s ${rangEn(r)} producer of mined ${c.mat(m)}, with ${c.n(n)}% of the total in ${a}.` : `${c.t(p)}: ${rangEs(r)} productor minero mundial de ${c.mat(m)}, con el ${n} % del total en ${a}.`],
  [`^(.+?) : ${RANG} rang mondial pour le raffinage (.+), avec ${N} % du total en (\\d+)\\.$`, (c, p, r, m, n, a) => c.en ? `${c.t(p)}: world’s ${rangEn(r)} refiner of ${c.mat(m)}, with ${c.n(n)}% of the total in ${a}.` : `${c.t(p)}: ${rangEs(r)} puesto mundial en el refinado de ${c.mat(m)}, con el ${n} % del total en ${a}.`],
  [`^(.+?) : (.+?) en tête de l’extraction mondiale \\(${N} %\\) et du raffinage \\(${N} %\\), (\\d+)\\.$`, (c, m, p, n, o, a) => c.en ? `${c.t(m)}: ${c.t(p)} leads both world mining (${c.n(n)}%) and refining (${c.n(o)}%), ${a}.` : `${c.t(m)}: ${c.t(p)} encabeza la extracción mundial (${n} %) y el refinado (${o} %), ${a}.`],
  [`^(.+?) : (.+?) en tête de l’extraction mondiale \\(${N} %\\), (.+?) en tête du raffinage \\(${N} %\\), (\\d+)\\.$`, (c, m, p, n, q, o, a) => c.en ? `${c.t(m)}: ${c.t(p)} leads world mining (${c.n(n)}%), ${c.t(q)} leads refining (${c.n(o)}%), ${a}.` : `${c.t(m)}: ${c.t(p)} encabeza la extracción mundial (${n} %) y ${c.t(q)}, el refinado (${o} %), ${a}.`],
  [`^(.+?) : (.+?) en tête de l’extraction mondiale \\(${N} %\\), (\\d+)\\.$`, (c, m, p, n, a) => c.en ? `${c.t(m)}: ${c.t(p)} leads world mining (${c.n(n)}%), ${a}.` : `${c.t(m)}: ${c.t(p)} encabeza la extracción mundial (${n} %), ${a}.`],
  [`^(.+?) : premiers (producteurs|parcs) mondiaux, (.+) \\((\\d+)\\)\\.$`, (c, e, q, l, a) => { const x = l.replace(/^(.*) et (.+?)$/, "$1, $2").split(", ").map(c.t).map(n => c.en && /^(United|Netherlands|Philippines)/.test(n) ? "the " + n : n), d = x.pop(); return c.en ? `${c.t(e)}: the world’s largest ${q === "parcs" ? "fleets are in" : "producers are"} ${x.join(", ")} and ${d} (${a}).` : `${c.t(e)}: mayores ${q === "parcs" ? "parques" : "productores"} mundiales, ${x.join(", ")} ${/^[iI](?!a|e)|^Hi/.test(d) ? "e" : "y"} ${d} (${a}).`; }],
  [`^(.+?) : (.+?) est la première source d’électricité, avec ${N} % du total \\((\\d+)\\)\\.$`, (c, p, s, n, a) => MIX[s] && (c.en ? `${c.t(p)}: ${MIX[s][0]} is the leading source of electricity, with ${c.n(n)}% of the total (${a}).` : `${c.t(p)}: ${MIX[s][1]} es la primera fuente de electricidad, con el ${n} % del total (${a}).`)],
  [`^(.+?) : (.+?) fournit ${N} % de l’électricité \\((\\d+)\\)\\.$`, (c, p, s, n, a) => MIX[s] && (c.en ? `${c.t(p)}: ${MIX[s][0]} supplies ${c.n(n)}% of electricity (${a}).` : `${c.t(p)}: ${MIX[s][1]} aporta el ${n} % de la electricidad (${a}).`)],
  [`^(.+?) : ${RANG} (.+?) \\(${N} (.+?) en (\\d+)\\)\\.$`, (c, p, r, q, n, u, a) => PRODUITS[q] && (c.en ? `${c.t(p)}: world’s ${rangEn(r)} ${PRODUITS[q][0]} (${c.n(n)} ${c.t(u)} in ${a}).` : `${c.t(p)}: ${rangEs(r)} ${PRODUITS[q][1]} (${n} ${c.t(u)} en ${a}).`)],
].map(([m, f]) => [new RegExp(m), f]);
export function phraseRepere(s, tt, lg) {
  const i = lg === "en" ? 0 : 1, c = { en: !i, t: tt, n: x => nombre(x.trim(), lg), mat: m => bas(tt(maj(de(m)))) };
  /* indicateur d'une fiche : « Nom. Texte. Source : S. » */
  let m = /^([^.:]+?)\. (.+)\. Source : (.+)\.$/.exec(s);
  if (m) for (const b of [`${m[2]}|${m[3]}`, `${m[2]}.|${m[3]}`]) { const v = tt(b); if (v !== b) { const [t, src] = v.split("|"); return `${tt(m[1])}. ${t.replace(/\.$/, "")}. ${i ? "Fuente" : "Source"}: ${src}.`; } }
  for (const [r, f] of MODELES) if ((m = r.exec(s))) { const v = f(c, ...m.slice(1)); if (v) return v; }
  m = /^(.+?) : (.+)\.$/.exec(s);   // passage maritime : nom et flux de la fiche
  if (m) { const a = tt(m[1]), b = tt(m[2]); if (a !== m[1] || b !== m[2]) return `${a}: ${b.replace(/\.$/, "")}.`; }
  return s;
}
