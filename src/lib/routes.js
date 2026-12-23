/* Routes maritimes probables entre deux pays, et passages obligés.
   Le monde est réduit à des bassins reliés entre eux ; chaque liaison peut dépendre d'un détroit ou d'un canal.
   Le chemin le plus court donne les passages empruntés ; fermer un passage donne le détour et les jours perdus.
   Ordre de grandeur : distances à vol d'oiseau entre bassins, navire à 14 nœuds (≈ 620 km par jour). */
const B = {   // bassin : [lat, lon]
  golfe: [27, 51], oman: [22, 61], indeO: [14, 71], bengale: [8, 83], aden: [12.5, 47], rouge: [20, 38.5], medE: [34, 29], medC: [35.5, 18], medO: [39, 5], noire: [43, 34],
  atlNE: [46, -8], nord: [54, 4], balt: [57, 19], arct: [71, 35], atlO: [38, -70], laurent: [48, -64], golfeMx: [26, -91], caraibes: [15, -73], bresil: [-14, -36], plata: [-37, -54],
  afrO: [3, 2], sudAO: [-30, 14], sudAE: [-31, 33], mozN: [-7, 42], ceylan: [2, 92], chineS: [11, 111], java: [-5, 110], celebes: [2, 121], chineE: [30, 124], japon: [40, 134], pacNO: [36, 146], pacN: [44, -175],
  pacNE: [35, -124], pacCE: [6, -82], pacSE: [-22, -73], ausO: [-22, 112], ausE: [-28, 156], ausN: [-10, 131], bering: [57, 168]
};
/* [a, b, passage] ; le nom est celui de la fiche Points critiques */
const L = [
  ["golfe", "oman", "Détroit d’Ormuz"], ["oman", "indeO"], ["oman", "aden"], ["oman", "mozN"], ["aden", "rouge", "Bab el-Mandeb"], ["aden", "indeO"], ["aden", "mozN"], ["rouge", "medE", "Canal de Suez"], ["medE", "medC"], ["medC", "medO", "Détroit de Sicile"],
  ["medE", "noire", "Bosphore et Dardanelles"], ["medO", "atlNE", "Détroit de Gibraltar"], ["atlNE", "nord", "Pas de Calais"], ["nord", "balt", "Détroits danois"], ["nord", "arct"], ["atlNE", "arct"], ["atlNE", "atlO"], ["atlNE", "laurent"], ["laurent", "atlO"], ["atlNE", "caraibes"],
  ["atlO", "golfeMx", "Détroit de Floride"], ["atlO", "caraibes", "Passage du Vent"], ["golfeMx", "caraibes", "Canal du Yucatán"], ["golfeMx", "atlNE", "Détroit de Floride"], ["caraibes", "bresil"], ["caraibes", "pacCE", "Canal de Panama"], ["atlO", "bresil"], ["atlNE", "bresil"], ["atlNE", "afrO"], ["bresil", "afrO"], ["bresil", "plata"], ["bresil", "sudAO"], ["plata", "sudAO"],
  ["plata", "pacSE", "Détroit de Magellan"], ["afrO", "sudAO"], ["sudAO", "sudAE", "Cap de Bonne-Espérance"], ["sudAE", "mozN", "Canal du Mozambique"], ["sudAE", "bengale"], ["sudAE", "ceylan"], ["sudAE", "ausO"], ["mozN", "indeO"], ["mozN", "bengale"], ["indeO", "bengale"], ["bengale", "ceylan"],
  ["ceylan", "chineS", "Détroit de Malacca"], ["ceylan", "java", "Détroit de la Sonde"], ["java", "chineS"], ["java", "celebes", "Détroit de Macassar"], ["ausO", "celebes", "Détroit de Lombok"], ["ausO", "java", "Détroit de la Sonde"], ["ausO", "ceylan"], ["ausO", "ausN"], ["ausN", "celebes"], ["ausN", "ausE", "Détroit de Torres"],
  ["chineS", "chineE", "Détroit de Taïwan"], ["chineS", "pacNO", "Détroit de Luçon"], ["chineS", "celebes"], ["celebes", "chineE"], ["celebes", "pacNO"], ["chineE", "pacNO"], ["chineE", "japon", "Détroit de Corée"], ["japon", "pacNO", "Détroit de Tsugaru"], ["pacNO", "pacN"], ["pacN", "pacNE"], ["pacNO", "bering"], ["bering", "pacN"],
  ["pacNE", "pacCE"], ["pacCE", "pacSE"], ["pacSE", "ausE"], ["ausE", "pacNO"], ["ausE", "celebes"], ["pacNE", "ausE"], ["ausO", "ausE"]
];
export const PASSAGES = [...new Set(L.map(l => l[2]).filter(Boolean))];
const rad = Math.PI / 180;
export const distance = ([a, b], [c, d]) => 12742 * Math.asin(Math.sqrt(Math.sin((c - a) * rad / 2) ** 2 + Math.cos(a * rad) * Math.cos(c * rad) * Math.sin((d - b) * rad / 2) ** 2));
const VOIS = {}; for (const [a, b, p] of L) { const km = distance(B[a], B[b]); (VOIS[a] ||= []).push([b, km, p]); (VOIS[b] ||= []).push([a, km, p]); }

/* Côtes de chaque pays, la plus commode d'abord ; un pays enclavé passe par le port de ses voisins. */
const COTES = {};
const mettre = (s, ...c) => s.split(" ").forEach(k => { COTES[k] = c; });
mettre("IRQ KWT QAT BHR IRN", "golfe"); mettre("ARE", "golfe", "oman"); mettre("SAU", "golfe", "rouge"); mettre("OMN PAK", "oman"); mettre("YEM DJI SOM ETH", "aden"); mettre("SDN ERI SSD", "rouge"); mettre("EGY", "medE", "rouge"); mettre("JOR", "rouge"); mettre("ISR LBN SYR CYP PSE GRC", "medE"); mettre("TUR", "medE", "noire");
mettre("LBY MLT TUN ALB MNE HRV BIH SRB MKD SVN HUN SVK AUT", "medC"); mettre("ITA DZA", "medO", "medC"); mettre("ESP MAR FRA", "atlNE", "medO"); mettre("CHE", "nord", "medO"); mettre("PRT GIB", "atlNE"); mettre("UKR ROU BGR MDA GEO ARM AZE KAZ KGZ TJK TKM UZB", "noire");
mettre("RUS", "balt", "noire", "arct", "japon"); mettre("NLD BEL DEU LUX CZE GBR IRL ISL DNK NOR GRL", "nord"); mettre("POL LTU LVA EST FIN SWE BLR", "balt"); mettre("USA", "golfeMx", "atlO", "pacNE"); mettre("CAN", "laurent", "pacNE"); mettre("MEX", "golfeMx", "pacCE");
mettre("CUB HTI DOM JAM TTO BLZ CUW AIA VEN HND BHS", "caraibes"); mettre("COL PAN CRI NIC GTM", "caraibes", "pacCE"); mettre("SLV", "pacCE"); mettre("GUY SUR BRA", "bresil"); mettre("ARG URY PRY", "plata"); mettre("ECU", "pacCE"); mettre("PER CHL BOL", "pacSE");
mettre("SEN MLI GIN SLE LBR CIV GHA TGO BEN NGA NER BFA CMR TCD CAF GNQ GAB COG STP MRT", "afrO"); mettre("AGO NAM", "sudAO"); mettre("ZAF BWA LSO SWZ", "sudAE", "sudAO"); mettre("COD ZMB ZWE MWI MOZ MDG MUS", "sudAE", "mozN"); mettre("TZA KEN UGA RWA BDI", "mozN");
mettre("IND", "indeO", "bengale"); mettre("LKA BGD MDV NPL BTN", "bengale"); mettre("MMR", "ceylan"); mettre("THA", "chineS", "ceylan"); mettre("MYS SGP", "chineS", "ceylan"); mettre("VNM KHM LAO BRN PHL MAC HKG", "chineS"); mettre("IDN", "java", "celebes"); mettre("CHN", "chineE", "chineS"); mettre("TWN KOR", "chineE"); mettre("PRK", "chineE", "japon"); mettre("MNG", "chineE"); mettre("JPN", "pacNO", "japon", "chineE");
mettre("AUS", "ausO", "ausE", "ausN"); mettre("NZL FJI NCL SLB MHL", "ausE"); mettre("AFG", "oman");

/* Voisins ou réseaux reliés par la terre : aucun passage maritime supposé */
const CONTINENT = new Set("FRA BEL NLD LUX DEU CHE AUT ITA ESP PRT GIB CZE SVK POL HUN SVN HRV BIH SRB MNE MKD ALB GRC BGR ROU MDA UKR BLR LTU LVA EST DNK SWE NOR FIN GBR TUR".split(" "));
const TERRE = "RUS-UKR RUS-BLR RUS-FIN RUS-EST RUS-LVA RUS-LTU RUS-POL RUS-DEU RUS-HUN RUS-SVK RUS-CZE RUS-AUT RUS-CHN RUS-KAZ RUS-MNG RUS-GEO RUS-AZE KAZ-CHN KAZ-UZB KAZ-KGZ UZB-CHN TKM-CHN TKM-UZB MNG-CHN MMR-CHN VNM-CHN LAO-CHN HKG-CHN MAC-CHN PRK-CHN LAO-THA MMR-THA MYS-THA MYS-SGP KHM-VNM LAO-VNM USA-CAN USA-MEX CAN-MEX GTM-MEX AZE-GEO AZE-TUR GEO-TUR ARM-GEO IRQ-TUR IRN-TUR IRN-IRQ IRN-ARM IRN-PAK IRN-AFG AFG-PAK SAU-ARE SAU-KWT SAU-BHR SAU-QAT SAU-JOR ARE-OMN ISR-EGY ISR-JOR IRQ-JOR JOR-SYR IND-NPL IND-BTN IND-BGD ZAF-MOZ ZAF-ZWE ZAF-BWA ZAF-NAM ZAF-ZMB ZWE-ZMB ZMB-COD COD-AGO COD-ZAF RWA-COD UGA-COD UGA-KEN RWA-UGA TZA-ZMB DZA-TUN DZA-MAR LBY-EGY EGY-SDN ETH-DJI ETH-KEN SDN-SSD BRA-ARG BRA-PRY BRA-URY BRA-BOL BRA-PER BRA-VEN BRA-COL ARG-CHL ARG-BOL ARG-PRY ARG-URY CHL-BOL CHL-PER PER-BOL PER-ECU ECU-COL COL-VEN NGA-NER NGA-BEN NER-BEN MLI-SEN BFA-CIV BFA-GHA GHA-CIV GHA-TGO";
const liesTerre = new Set(TERRE.split(" ").flatMap(p => [p, p.split("-").reverse().join("-")]));
export const parTerre = (a, b) => CONTINENT.has(a) && CONTINENT.has(b) || liesTerre.has(a + "-" + b);

const memo = new Map();
/* fermes : passages fermés. Renvoie { mode, passages, etapes: [[lat, lon]…], km, jours } ou null s'il n'existe plus de route. */
export function route(a, b, fermes = []) {
  if (!a || !b) return null;
  if (a === b) return { mode: "interieur", passages: [], etapes: [], km: 0, jours: 0 };
  if (parTerre(a, b)) return { mode: "terre", passages: [], etapes: [], km: 0, jours: 0 };
  const cle = [a, b, ...[...fermes].sort()].join("|"); if (memo.has(cle)) return memo.get(cle);
  const A = COTES[a], Z = COTES[b]; let r = null;
  if (A && Z) {
    const d = {}, avant = {}, reste = new Set(Object.keys(B)); A.forEach(x => { d[x] = 0; });
    while (reste.size) {
      let u = null; for (const x of reste) if (d[x] !== undefined && (u === null || d[x] < d[u])) u = x;
      if (u === null) break; reste.delete(u);
      for (const [v, km, p] of VOIS[u] || []) if (!p || !fermes.includes(p)) { const n = d[u] + km + (p ? 40 : 0); if (d[v] === undefined || n < d[v]) { d[v] = n; avant[v] = [u, p]; } }
    }
    const fin = Z.filter(x => d[x] !== undefined).sort((x, y) => d[x] - d[y])[0];
    if (fin) {
      const passages = [], etapes = [B[fin]]; let x = fin; while (avant[x]) { if (avant[x][1]) passages.unshift(avant[x][1]); x = avant[x][0]; etapes.unshift(B[x]); }
      r = { mode: "mer", passages, etapes, km: Math.round(d[fin]), jours: d[fin] / 620 };
    }
  }
  memo.set(cle, r); return r;
}
/* Effet d'une fermeture : null si la liaison n'est pas touchée ; { coupe: true } si aucune route ne reste ; sinon { jours } de plus */
export function detour(a, b, fermes) {
  const n = route(a, b); if (!n || n.mode !== "mer" || !n.passages.some(p => fermes.includes(p))) return null;
  const s = route(a, b, fermes); return s ? { jours: Math.max(0, s.jours - n.jours), route: s } : { coupe: true, jours: null };
}
