/* =====================================================================
   Journal des changements : compare les données du jour à l'état du passage précédent et note ce qui a bougé.
   Écrit assets/data/changements.js (pages Alertes et Rapport) et un flux RSS par ressource, passage et pays à fiche (rss/).
   Lancé par maj-actus.yml et maj-prix.yml ; à la main : node scripts/journal_changements.js
   Aucune IA : prix publiés, notes de risque, articles reconnus par mots-clés dans le titre.
   ===================================================================== */
const { R, fs, path, lu, nomPays, norm, re, ENERGIES, MATERIAUX, PAYS } = require("./vocabulaire.js");
const JOURS = 90, PAR_CLE = 30, F = path.join(R, "assets/data/changements.js"), SITE = "https://atlantideroot.github.io/atlas/";
const charger = (f, n) => { try { return new Function(fs.readFileSync(path.join(R, "assets/data", f), "utf8") + `;return ${n}`)(); } catch { return null; } };
const avant = charger("changements.js", "CHANGEMENTS") || { evenements: [], etat: {} };
/* v : moment où le robot a vu le changement (« nouveau depuis votre dernière visite » s'y réfère) */
const v = new Date().toISOString().slice(0, 16) + "Z", vus = new Map(avant.evenements.filter(e => e.url).map(e => [e.url, e.v]));
const jour = new Date().toISOString().slice(0, 10), limite = new Date(Date.now() - JOURS * 864e5).toISOString().slice(0, 10);

/* Passages maritimes : mots cherchés dans les titres, toutes langues */
const PASSAGES = {
  "Détroit d’Ormuz": "ormuz|hormuz", "Détroit de Malacca": "malacca|malaca", "Bab el-Mandeb": "bab[ -]el[ -]mand|mer rouge|red sea|mar rojo|houthi", "Canal de Suez": "suez", "Bosphore et Dardanelles": "bosphor|bosporus|bosforo|dardanel|turkish straits",
  "Détroits danois": "danish straits|detroits danois|oresund|great belt", "Canal de Panama": "panama canal|canal de panama|panamakanal", "Cap de Bonne-Espérance": "cape of good hope|bonne[ -]esperance|buena esperanza", "Détroit de Gibraltar": "gibraltar", "Détroit de Taïwan": "taiwan strait|detroit de taiwan|estrecho de taiwan",
  "Pas de Calais": "dover strait|pas[ -]de[ -]calais|english channel", "Détroit de Magellan": "magellan|magallanes", "Détroit de Corée": "korea strait", "Canal du Mozambique": "mozambique channel", "Détroit de Lombok": "lombok", "Détroit de la Sonde": "sunda strait"
};
/* clé de l'outil « Ma chaîne » pour chaque énergie du vocabulaire (« gaz » et « GNL » partagent leurs articles) */
const CLES = { petrole: ["brut"], raffines: ["raffines"], gaz: ["gaz", "gnl"], charbon: ["charbon"], ammoniac: ["ammoniac"], electricite: ["elec"] };
const motif = m => m ? re(m) : null, l = o => Object.entries(o).filter(x => x[1]);
const regles = { ressources: [...l(MATERIAUX).map(([k, m]) => [[k], motif(m)]), ...l(ENERGIES).filter(([k]) => CLES[k]).map(([k, m]) => [CLES[k], motif(m)])], passages: l(PASSAGES).map(([k, m]) => [[k], motif(m)]), pays: l(PAYS).map(([k, m]) => [[k], motif(m)]) };
/* un pays ne compte que si le titre parle aussi d'énergie, de mines ou d'un passage : « China » seul amène trop de hors-sujet */
const SUJET = [...l(MATERIAUX), ...l(ENERGIES), ...l(PASSAGES)].map(x => motif(x[1])).concat(re("energ\\w*|min(e|es|ing|era|eria|ero|erals?|erais?)|miner|tankers?|petroliers?|export\\w*|sanctions?|smelter|electri\\w*|power"));
const trouver = (r, t) => [...new Set(r.filter(([, m]) => (m.lastIndex = 0, m.test(t))).flatMap(x => x[0]))];

const ev = avant.evenements.filter(e => e.d >= limite && e.t !== "article"), etat = { prix: {}, risque: {} }, vu = new Set(ev.map(e => [e.t, e.id || e.nom, e.d].join("|")));
const ajouter = e => { const c = [e.t, e.id || e.nom, e.d].join("|"); if (!vu.has(c)) { vu.add(c); ev.push({ ...e, v }); } };
for (const p of charger("prix.js", "PRIX") || []) {
  const o = avant.etat.prix?.[p.id]; etat.prix[p.id] = [p.v, p.d];
  /* premier passage : la dernière variation publiée ; ensuite, l'écart depuis l'état noté */
  if (p.d >= limite.slice(0, p.d.length) && (o ? o[1] !== p.d : p.p !== p.v)) { const de = o ? o[0] : p.p; if (de !== p.v) ajouter({ d: p.d, t: "prix", id: p.id, de, a: p.v, pct: de ? +(100 * (p.v - de) / Math.abs(de)).toFixed(2) : null }); }
}
/* noms français des points : ceux des données, jamais traduits ici */
for (const p of lu('[...POINTS_CRITIQUES, ...(typeof DETROITS_AUTRES !== "undefined" ? DETROITS_AUTRES : [])].map(p => ({ nom: p.nom, risque: (typeof RISQUES !== "undefined" && RISQUES[p.nom]) || p.risque }))')) {
  const n = JSON.stringify(p.risque ?? null), o = avant.etat.risque?.[p.nom]; etat.risque[p.nom] = n; if (o && o !== n) ajouter({ d: jour, t: "risque", nom: p.nom, de: JSON.parse(o), a: JSON.parse(n) });
}
/* articles des 90 jours : repris à chaque passage dans les archives mensuelles et le fil */
const dir = path.join(R, "assets/data/actus"), arch = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith(".json") && f.slice(0, 7) >= limite.slice(0, 7)).flatMap(f => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))) : [];
const art = new Map(); for (const a of [...arch, ...lu("ACTUS")]) if (a.url && a.date >= limite) art.set(a.url, a);
const compte = {}, garde = [];
for (const a of [...art.values()].sort((x, y) => (y.t || y.date).localeCompare(x.t || x.date))) {
  const t = norm(a.titre), e = { d: a.date, t: "article", titre: a.titre, url: a.url, source: a.source, langue: a.langue || "fr", v: vus.get(a.url) || v };
  const sujet = SUJET.some(m => (m.lastIndex = 0, m.test(t))); let utile = false;
  for (const k in regles) { if (k === "pays" && !sujet) continue; const x = trouver(regles[k], t).filter(c => { const q = k + c; compte[q] = (compte[q] || 0) + 1; return compte[q] <= PAR_CLE; }); if (x.length) { e[k] = x; utile = true; } }
  if (utile) garde.push(e);
}
const tous = [...ev, ...garde].sort((a, b) => b.d.localeCompare(a.d));
fs.writeFileSync(F, `/* Généré par scripts/journal_changements.js, ne pas modifier à la main. */\nconst CHANGEMENTS = {"maj":"${v}","etat":${JSON.stringify(etat)},"evenements":[\n${tous.map(e => JSON.stringify(e)).join(",\n")}\n]};\n`);

/* Flux RSS : à ouvrir dans un lecteur ou dans Outlook */
const x = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"), slug = s => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const rss = path.join(R, "rss"); fs.mkdirSync(rss, { recursive: true }); let n = 0;
function flux(f, nom, items) {
  if (!items.length) return;
  const c = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>L’Atlas : ${x(nom)}</title><link>${SITE}alertes.html</link><description>Ce qui change pour ${x(nom)}. Titres et liens des sources.</description><language>fr</language>\n${items.slice(0, 30).map(e => `<item><title>${x(e.titre)}</title><link>${x(e.url)}</link><guid>${x(e.url)}</guid><pubDate>${new Date(e.d + "T12:00Z").toUTCString()}</pubDate><source url="${x(e.url)}">${x(e.source)}</source></item>`).join("\n")}\n</channel></rss>\n`, p = path.join(rss, f + ".xml");
  n++; if (!fs.existsSync(p) || fs.readFileSync(p, "utf8") !== c) fs.writeFileSync(p, c);
}
const noms = { ...Object.fromEntries((lu("MATERIAUX") || []).map(m => [m.cle, m.nom])), brut: "Pétrole brut", raffines: "Produits raffinés", gaz: "Gaz naturel", gnl: "GNL", charbon: "Charbon", ammoniac: "Ammoniac", elec: "Électricité" };
for (const k of new Set(garde.flatMap(e => e.ressources || []))) flux("ressource-" + k, noms[k] || k, garde.filter(e => e.ressources?.includes(k)));
for (const k of new Set(garde.flatMap(e => e.passages || []))) flux("passage-" + slug(k), k, garde.filter(e => e.passages?.includes(k)));
for (const k of Object.keys(lu("PROFILS"))) flux("pays-" + k, nomPays(k), garde.filter(e => e.pays?.includes(k)));
console.log(`${tous.length} événements (${garde.length} articles, ${ev.length} prix et risques), ${n} flux RSS, ${Math.round(fs.statSync(F).size / 1024)} Ko.`);
