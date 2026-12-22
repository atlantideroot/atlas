/* =====================================================================
   Rapproche les articles du fil et les fiches (pays, énergies, matériaux), et prépare
   un petit fichier pour l'accueil et les fiches : assets/data/actus-liees.js.
   Lancé par maj-actus.yml après collect_actus.py ; à la main : node scripts/apparier_actus.js
   Mots-clés français et anglais dans le titre : aucune IA, résultat reproductible.
   ===================================================================== */
const { R, fs, path, lu, nomPays, norm, re, ENERGIES, MATERIAUX, PAYS } = require("./vocabulaire.js");
const ACTUS = lu("ACTUS"), MAX = 6, RECENTS = 40;

const LISTE = ACTUS.map(a => ({ ...a, ts: Date.parse((a.t || a.date + "T12:00") + "Z") })).sort((a, b) => b.ts - a.ts);

/* Note d'un article : occurrences dans le titre (×3). */
function noter(a, motif, special) {
  const t = norm(a.titre);
  let n = (t.match(motif) || []).length * 3;
  if (special && special.test(a.titre)) n += 3;
  return n;
}
function chercher({ pays, nom, energie, materiau }, max = 6) {
  let mots = "", special = null;
  if (energie) mots = ENERGIES[energie] || "";
  if (materiau) mots = MATERIAUX[materiau] || "";
  if (pays) {
    const fr = norm(nom || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    mots = [PAYS[pays], fr && fr.length > 3 ? fr : ""].filter(Boolean).join("|");
    if (pays === "USA") special = /\bUS\b/;     /* « US » en capitales dans les titres anglais */
  }
  if (!mots) return [];
  const motif = re(mots);
  return LISTE.map(a => ({ a, n: noter(a, motif, special) }))
    .filter(x => x.n >= 2)
    .sort((x, y) => y.n - x.n || y.a.ts - x.a.ts)
    .slice(0, max).map(x => x.a);
}


const retenus = new Map();   // article → rang dans le fichier
const rang = a => { if (!retenus.has(a)) retenus.set(a, retenus.size); return retenus.get(a); };
LISTE.slice(0, RECENTS).forEach(rang);
const table = (cles, critere) => Object.fromEntries(cles.map(k => [k, chercher(critere(k), MAX).map(rang)]).filter(x => x[1].length));
const pays = [...new Set(lu('[...Object.keys(PROFILS), ...Object.keys(PAYS_GEO), ...(typeof PAYS_GEO_MAT !== "undefined" ? Object.keys(PAYS_GEO_MAT) : [])]'))].sort();
const liens = { energie: table(Object.keys(ENERGIES), k => ({ energie: k })), materiau: table(Object.keys(MATERIAUX), k => ({ materiau: k })), pays: table(pays, k => ({ pays: k, nom: nomPays(k) })) };
const articles = [...retenus.keys()].map(({ titre, url, img, date, t, source, langue }) => ({ titre, url, ...(img && { img }), date, ...(t && { t }), source, langue }));
fs.writeFileSync(path.join(R, "assets/data/actus-liees.js"), `/* Généré par scripts/apparier_actus.js, ne pas modifier à la main. */
const ACTUS_LIEES = {"recents":${Math.min(RECENTS, LISTE.length)},"liens":${JSON.stringify(liens)},"articles":[
${articles.map(a => JSON.stringify(a)).join(",\n")}
]};
`);
console.log(`${articles.length} articles retenus sur ${LISTE.length}, ${Object.keys(liens.pays).length} pays.`);
