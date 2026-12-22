/* =====================================================================
   Donne à chaque article du fil une image libre et un repère rédigé pour L'Atlas.
   - img : clé d'une image de assets/data/images.js (Wikimedia Commons, licence libre, auteur crédité),
     choisie d'après les mots du titre. Ce n'est jamais la photo du média.
   - repere : une phrase tirée des données de L'Atlas (classements, mix électrique, passages). Rien n'est
     repris du texte de l'article.
   Aucune IA : mots-clés et données du site, résultat reproductible.
   Lancé par maj-actus.yml après collect_actus.py et avant apparier_actus.js ;
   à la main : node scripts/illustrer_actus.js
   ===================================================================== */
const { R, fs, path, lu, nomPays, norm, re, ENERGIES, MATERIAUX, PAYS } = require("./vocabulaire.js");
const ctxImages = {}; new Function("o", fs.readFileSync(path.join(R, "assets/data/images.js"), "utf8") + ";o.I = IMAGES")(ctxImages);
const IMAGES = ctxImages.I, PAR_SUJET = {};
for (const [k, i] of Object.entries(IMAGES)) for (const s of i.sujets) (PAR_SUJET[s] ||= []).push(k);

/* Titre nettoyé des expressions qui trompent la reconnaissance des pays et des énergies */
const propre = t => norm(t).replace(/new mexico|gulfs? of mexico|anglo[- ]american|pan american|american (?:lithium|tungsten|pacific|eagle)\w*|british columbia|indian river|papua new guinea|equatorial guinea|guinea-bissau|north korea\w*|indian ocean|gas[- ]turbines?|steam turbines?|coal seam gas|natural gas/g,
  m => ({ "papua new guinea": "papouasie", "natural gas": "gas", "coal seam gas": "gas" })[m] || (/gas/.test(m) ? "gas" : " "));

/* ---------- Image : premier sujet dont un mot figure dans le titre, sinon le domaine de l'article ---------- */
const SUJETS = [
  ["canal-panama", "panama"], ["canal", "suez"], ["detroit", "hormuz|ormuz|bab el-mandeb|bab al-mandab|red sea|mer rouge|houthis?|strait|detroit"], ["bosphore", "bosphorus|bosporus|bosphore|black sea|mer noire"],
  ["uranium", "uranium|yellowcake|cameco|kazatomprom"], ["nucleaire-chantier", "smrs?|epr2?|new reactors?|small modular"], ["nucleaire", ENERGIES.nucleaire],
  ["hydrogene", ENERGIES.hydrogene], ["engrais", "ammonia|ammoniac|fertili[sz]ers?|engrais|urea"],
  ["lithium", "lithium"], ["terres-rares", MATERIAUX["terres-rares"]], ["cobalt", "cobalt"], ["nickel", "nickel"], ["graphite", "graphite"], ["tungstene", "tungsten|tungstene|antimony|antimoine|gallium|germanium"],
  ["bauxite", "bauxite|alumina|alumine"], ["aluminium", "aluminium|aluminum|smelters?"], ["cuivre", "copper|cuivre"], ["acier", "steel\\w*|acier"], ["fer", "iron ore|minerai de fer|simandou|pilbara"],
  ["or", MATERIAUX.or], ["argent", "silver"],
  ["voiture-electrique", "evs?|electric (vehicles?|cars?)|vehicules? electriques?|voitures? electriques?|charging|chargers?"], ["centre-donnees", "data cent(er|re)s?|hyperscalers?|ai|nvidia"],
  ["batterie", ENERGIES.stockage + "|storage"], ["usine-solaire", "(solar|pv) (cells?|modules?|manufactur\\w*|factory|panels? production|supply chain)|topcon|perovskite|polysilicon|heterojunction|wafers?|ingots?"],
  ["solaire-toit", "rooftops?|residential solar|balcony|agrivoltaics?|autoconsommation"], ["solaire-sol", ENERGIES.solaire],
  ["eolien-mer", "offshore wind|floating wind|eolien en mer"], ["eolien-terre", "wind|eolien\\w*|eoliennes?"], ["barrage", ENERGIES.hydro], ["geothermie", "geotherm\\w*"],
  ["biocarburant", "biofuels?|biodiesel|ethanol|saf|biocarburants?|renewable diesel"], ["biomasse", "biomass|biomasse|biogas|biomethane"],
  ["gnl-navire", "lng (carriers?|vessels?|tankers?|cargo\\w*|ships?|bunker\\w*|shipping)|methaniers?|newbuild\\w*"], ["gnl-terminal", "lng|gnl|regas\\w*|liquefaction|fsru"],
  ["gaz-centrale", "gas[- ](fired|power|plants?)|turbines?"], ["gazoduc", "gas pipelines?|gazoducs?|gas"], ["raffinerie", ENERGIES.raffines], ["station-service", "petrol|pump prices?|gas prices|essence"],
  ["oleoduc", "pipelines?|oleoducs?"], ["petrolier", "tankers?|vlccs?|suezmax|aframax|petroliers?|shadow fleet"], ["reservoirs-petrole", "inventor\\w*|stockpiles?|stocks|crude (stocks|storage)|spr"],
  ["petrole-plateforme", "offshore|deepwater|subsea|platforms?|fpso|north sea|mer du nord"], ["forage", "drill\\w*|rigs?|exploration wells?|shale|permian|fracking"], ["petrole-puits", ENERGIES.petrole],
  ["charbon-tas", "coal (exports?|imports?|prices?|terminals?|shipments?)"], ["charbon-centrale", "coal[- ](fired|power|plants?)"], ["charbon-mine", "coal|charbon|lignite"],
  ["vraquier", "bulkers?|dry bulk|baltic (dry )?index|capesize|panamax|grain"], ["conteneurs", "containers?|containerships?|teu|maersk|freight"], ["port", "ports?|terminals?|shipping|vessels?|maritime|ships?|shipbuild\\w*"],
  ["poste", "substations?|transformers?|blackouts?|interconnect\\w*"], ["lignes", "grids?|transmission|power lines?|electricity|electricite|utilit(y|ies)|reseaux?|eskom"],
  ["mine-engin", "autonomous|haulage|trucks?|equipment|fleet"], ["mine", "mines?|mining|miners?|deposit|drill results|ore|minerals?|mineraux|metals?|metaux"],
  ["fonte", "glaciers?|ice sheet|sea level|heatwaves?|canicule|warming|rechauffement|weather|extreme heat"], ["climat", "emissions?|carbon|co2|carbone|methane|ccs|net[- ]zero|climate|climat\\w*|cop\\d+"],
  ["finance", "stocks?|shares?|bonds?|markets?|ipo|invest\\w*|funds?|earnings|profits?|debt|bourse"],
  ["europe", "eu|ue|european?|brussels|bruxelles"], ["etats-unis", "u\\.s\\.|trump|congress|senate|white house|washington|ferc|doe|epa"], ["londres", "uk|britain|british|ofgem"], ["moscou", "russia\\w*|russie|russe|kremlin|moscow"],
  ["chine", "china|chinese|chine|beijing"], ["inde", "india\\w*|inde"], ["golfe", "saudi\\w*|uae|qatar\\w*|opec\\+?|gulf|emirat\\w*|abu dhabi|iran\\w*|iraq\\w*"], ["afrique", "africa\\w*|afrique|nigeria\\w*|kenya\\w*"],
  ["japon", "japan\\w*|japon"], ["australie", "australia\\w*|australie"]
].map(([k, m]) => [k, re(m)]);
const PAR_DOMAINE = { petrole: "petrole-puits", gaz: "gazoduc", electricite: "lignes", renouvelables: "eolien-terre", nucleaire: "nucleaire", charbon: "charbon-mine", hydrogene: "hydrogene", mines: "mine", politiques: "climat", maritime: "port", autres: "industrie" };
const vu = (motif, t) => { motif.lastIndex = 0; return motif.test(t); };
const sujetDe = a => {
  const t = propre(a.titre), possibles = SUJETS.filter(([k, m]) => PAR_SUJET[k] && vu(m, t));
  return possibles[0]?.[0] || [PAR_DOMAINE[a.domaines?.[0]], "industrie"].find(k => PAR_SUJET[k]);
};

/* ---------- Repère : une phrase tirée des données de L'Atlas ---------- */
const E = Object.fromEntries(lu("SOURCES_ENERGIE").map(e => [e.cle, e])), M = Object.fromEntries(lu("MATERIAUX").map(m => [m.cle, m])), P = lu("PROFILS");
const nb = v => String(v).replace(".", ","), rang = i => i ? `${i + 1}e` : "1er", an = (o, defaut) => String(o || "").match(/(20\d\d)\s*$/)?.[1] || defaut;
const lien = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " et " + l.at(-1);
const PRODUIT = { petrole: ["producteur mondial de pétrole", "exportateur mondial de brut"], raffines: ["producteur mondial de produits raffinés", "exportateur net mondial de produits raffinés"], gaz: ["producteur mondial de gaz naturel", "exportateur mondial de GNL"],
  charbon: ["producteur mondial de charbon", "exportateur mondial de charbon"], nucleaire: ["producteur mondial d’électricité nucléaire"], hydro: ["producteur mondial d’hydroélectricité"], eolien: ["producteur mondial d’électricité éolienne"],
  solaire: ["producteur mondial d’électricité solaire"], hydrogene: ["producteur mondial d’hydrogène"], bioenergie: ["producteur mondial de bioénergie"], electricite: ["producteur mondial d’électricité", "exportateur net mondial d’électricité"],
  geothermie: ["producteur mondial d’électricité géothermique"], stockage: ["parc mondial de batteries de stockage"], ammoniac: ["producteur mondial d’ammoniac"] };
const MIX = { gaz: "le gaz", charbon: "le charbon", petrole: "le pétrole", nucleaire: "le nucléaire", hydro: "l’hydroélectricité", eolien: "l’éolien", solaire: "le solaire" };
const PASSAGES = [["Détroit d’Ormuz", "hormuz|ormuz"], ["Détroit de Malacca", "malacca"], ["Bab el-Mandeb", "bab el-mandeb|bab al-mandab|red sea|mer rouge"], ["Canal de Suez", "suez(?! ?max)"], ["Canal de Panama", "panama canal|canal de panama"],
  ["Bosphore et Dardanelles", "bosphorus|bosporus|bosphore|dardanelles"], ["Détroit de Gibraltar", "gibraltar"], ["Cap de Bonne-Espérance", "cape of good hope|bonne-esperance"], ["Détroit de Taïwan", "taiwan strait|detroit de taiwan"]].map(([n, m]) => [n, re(m)]);
const FLUX = Object.fromEntries(lu("POINTS_CRITIQUES").filter(p => p.type === "detroit").map(p => [p.nom, p.flux]));
const reE = Object.entries(ENERGIES).map(([k, m]) => [k, re(m)]), reM = Object.entries(MATERIAUX).map(([k, m]) => [k, re(m)]);
const reP = Object.entries(PAYS).filter(([k]) => k !== "GEO").map(([k, m]) => [k, re(m)]);   /* « Georgia » désigne aussi l'État américain */
const position = (motif, t) => { motif.lastIndex = 0; const m = motif.exec(t); return m ? m.index : -1; };
const trouves = (l, t) => l.map(([k, m]) => [k, position(m, t)]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1]).map(x => x[0]);

function deMateriau(m, iso) {
  const y = an(m.origine?.extraction, m.annee), i = (m.extraction || []).findIndex(x => x[0] === iso), j = (m.raffinage || []).findIndex(x => x[0] === iso), n = m.nom.toLowerCase(), de = /^[aeiouyéèêh]/.test(norm(n)) ? "d’" : "de ";
  if (i >= 0) return `${nomPays(iso)} : ${rang(i)} extracteur mondial ${de}${n}, avec ${nb(m.extraction[i][1])} % du total en ${y}.`;
  if (j >= 0) return `${nomPays(iso)} : ${rang(j)} rang mondial pour le raffinage ${de}${n}, avec ${nb(m.raffinage[j][1])} % du total en ${an(m.origine?.raffinage, m.annee)}.`;
  return "";
}
function deEnergie(k, iso) {
  const e = E[k], [prod, exp] = PRODUIT[k], x = (e.exportateurs || []).findIndex(v => v[0] === iso), p = (e.producteurs || []).findIndex(v => v[0] === iso), mix = P[iso]?.mix_elec?.[k];
  const c = [];
  if (x >= 0 && exp) c.push([x, `${nomPays(iso)} : ${rang(x)} ${exp} (${nb(e.exportateurs[x][1])} ${e.unite_export} en ${an(e.origine?.exportateurs, e.annee)}).`.replace(" Mt de GNL", " Mt").replace(" Mt de brut", " Mt")]);
  if (p >= 0) c.push([p, `${nomPays(iso)} : ${rang(p)} ${prod} (${nb(e.producteurs[p][1])} ${e.unite} en ${an(e.origine?.producteurs, e.annee)}).`]);
  if (c.length) return c.sort((a, b) => a[0] - b[0])[0][1];
  return mix >= 1 && MIX[k] ? `${nomPays(iso)} : ${MIX[k]} fournit ${nb(mix)} % de l’électricité (${P[iso].annees?.electricite || P[iso].annee}).` : "";
}
const hache = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
function generalEnergie(k, id) {
  const e = E[k], y = an(e.origine?.producteurs, e.annee), l = [`${e.nom} : premiers ${k === "stockage" ? "parcs mondiaux" : "producteurs mondiaux"}, ${lien(e.producteurs.slice(0, 3).map(x => nomPays(x[0])))} (${y}).`];
  /* indicateurs rédigés des fiches, hors prix (vite périmés) */
  for (const i of e.indicateurs || []) { const [t, s] = i.split("|"); /* un fait propre à un pays n'a de sens que pour ce pays ; une part mondiale convient à tous */
    const propreAUnPays = trouves(reP, norm(t)).length && !/^(part|capacité|production mondiale)/i.test(t);
    if (!/prix|\$|€|convention/i.test(t) && t.length < 150 && !propreAUnPays) l.push(`${e.nom}. ${t.replace(/\.$/, "")}. Source : ${s}.`); }
  return l[hache(id) % l.length];
}
function generalMateriau(m) {
  const e = m.extraction?.[0], r = m.raffinage?.[0]; if (!e) return "";
  if (r?.[0] === e[0]) return `${m.nom} : ${nomPays(e[0])} en tête de l’extraction mondiale (${nb(e[1])} %) et du raffinage (${nb(r[1])} %), ${an(m.origine?.extraction, m.annee)}.`;
  return `${m.nom} : ${nomPays(e[0])} en tête de l’extraction mondiale (${nb(e[1])} %)${r ? `, ${nomPays(r[0])} en tête du raffinage (${nb(r[1])} %)` : ""}, ${an(m.origine?.extraction, m.annee)}.`;
}
function repereDe(a) {
  const t = propre(a.titre), passe = PASSAGES.find(([, m]) => vu(m, t));
  if (passe && FLUX[passe[0]]) return `${passe[0]} : ${FLUX[passe[0]]}.`;
  const pays = trouves(reP, t); if (/\bU\.?S\b/.test(a.titre) && !pays.includes("USA")) pays.push("USA");
  const mats = trouves(reM, t), ens = trouves(reE, t);
  for (const m of mats) for (const p of pays) { const r = deMateriau(M[m], p); if (r) return r; }
  for (const k of ens) for (const p of pays) { const r = deEnergie(k, p); if (r) return r; }
  if (mats[0]) return generalMateriau(M[mats[0]]);
  if (ens[0]) return generalEnergie(ens[0], a.id);
  if (["electricite", "renouvelables", "nucleaire", "charbon", "politiques"].includes(a.domaines?.[0])) for (const p of pays) {
    const m = Object.entries(P[p]?.mix_elec || {}).filter(([k]) => MIX[k]).sort((x, y) => y[1] - x[1])[0];
    if (m && m[1] >= 20) return `${nomPays(p)} : ${MIX[m[0]]} est la première source d’électricité, avec ${nb(m[1])} % du total (${P[p].annees?.electricite || P[p].annee}).`;
  }
  return "";
}

/* ---------- Écriture ---------- */
const dossier = path.join(R, "assets/data/actus"), fichiers = fs.readdirSync(dossier).filter(f => /^\d{4}-\d{2}\.json$/.test(f)).sort();
const mois = Object.fromEntries(fichiers.map(f => [f, JSON.parse(fs.readFileSync(path.join(dossier, f), "utf8"))]));
const tous = Object.values(mois).flat().sort((a, b) => (a.t || a.date).localeCompare(b.t || b.date)), usage = {}, stats = {};
let tour = 0;
for (const a of tous) {
  const s = sujetDe(a), l = PAR_SUJET[s];
  /* on garde l'image déjà donnée ; sinon, celle du sujet qui a servi il y a le plus longtemps */
  if (!l.includes(a.img)) a.img = [...l].sort((x, y) => (usage[x] ?? -1) - (usage[y] ?? -1))[0];
  usage[a.img] = tour++; stats[s] = (stats[s] || 0) + 1;
  const r = repereDe(a); if (r) a.repere = r; else delete a.repere;
}
for (const f of fichiers) fs.writeFileSync(path.join(dossier, f), JSON.stringify(mois[f]));
const cible = path.join(R, "assets/data/actus.js"), brut = fs.readFileSync(cible, "utf8"), i = brut.indexOf("const ACTUS = "), parId = new Map(tous.map(a => [a.id, a]));
const recents = JSON.parse(brut.slice(i + 14).replace(/;\s*$/, "")).map(a => parId.get(a.id) || a);
fs.writeFileSync(cible, brut.slice(0, i) + `const ACTUS = ${JSON.stringify(recents, null, 1)};\n`);
console.log(`${tous.length} articles illustrés, ${tous.filter(a => a.repere).length} avec un repère.`);
if (process.argv.includes("--bilan")) console.log(stats);
