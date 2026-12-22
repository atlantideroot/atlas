/* =====================================================================
   Articles du fil d'actualités liés à une fiche (pays, énergie, matériau)
   et fiches d'article illustrées réutilisables (accueil).
   Rapprochement par mots-clés français et anglais dans le titre et le chapô :
   aucune IA, résultat reproductible. Nécessite assets/data/actus.js.
   ===================================================================== */
const ActusLies = (() => {
  const LISTE = (typeof ACTUS !== "undefined" ? ACTUS : [])
    .map(a => ({ ...a, ts: Date.parse((a.t || a.date + "T12:00") + "Z") }))
    .sort((a, b) => b.ts - a.ts);
  const norm = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’`]/g, "'");
  const re = mots => new RegExp(`(^|[^a-z0-9])(${mots})(?=$|[^a-z0-9])`, "g");

  /* Énergies : clés de SOURCES_ENERGIE */
  const ENERGIES = {
    petrole: "crude|oil|oils|brent|wti|opec\\+?|opep\\+?|petroleum|petrole|petrolier\\w*|barrels?|barils?|oilfields?|upstream|shale",
    raffines: "refiner(y|ies|s)?|refining|raffin\\w*|diesel|gasoline|jet fuel|kerosene|fuel oil|gazole|carburants?",
    gaz: "gas|lng|gnl|gaz|gazoducs?|methane|regas\\w*|liquefaction|fsru|ttf|henry hub",
    charbon: "coal|charbon|lignite|coking",
    nucleaire: "nuclear|nucleaire|reactors?|reacteurs?|smr|smrs|epr2?|atomic|atomique|fission",
    hydro: "hydropower|hydroelectric\\w*|hydroelectricite|hydro|dams?|barrages?|pumped storage",
    eolien: "wind|eolien\\w*|eoliennes?|turbines?",
    solaire: "solar|solaire|photovoltai\\w*|pv|polysilicon",
    hydrogene: "hydrogen|hydrogene|electroly(s|z)\\w*",
    bioenergie: "biofuels?|biogas|biomethane|biomass|biomasse|ethanol|biodiesel|saf|bioenerg\\w*|biocarburants?",
    electricite: "electricity|electricite|power grid|grids?|interconnect\\w*|transmission|reseau electrique|power prices?|blackouts?|utilit(y|ies)",
    geothermie: "geotherm\\w*",
    stockage: "battery|batteries|bess|energy storage|stockage|batteries?",
    ammoniac: "ammonia|ammoniac"
  };
  /* Matériaux : clés de MATERIAUX */
  const MATERIAUX = {
    lithium: "lithium", cobalt: "cobalt", nickel: "nickel", cuivre: "copper|cuivre", graphite: "graphite|anode",
    "terres-rares": "rare earths?|terres? rares|neodymium|neodyme|dysprosium|lynas|mp materials", gallium: "gallium", germanium: "germanium",
    uranium: "uranium|yellowcake|cameco|kazatomprom", manganese: "manganese", silicium: "silicon|polysilicon|silicium",
    platine: "platinum|platine|palladium|pgms?", vanadium: "vanadium", tungstene: "tungsten|tungstene|wolfram", antimoine: "antimony|antimoine",
    magnesium: "magnesium", aluminium: "aluminium|aluminum|bauxite|alumina|alumine", etain: "tin|etain", fluorine: "fluorspar|fluorite|fluorine",
    titane: "titanium|titane", niobium: "niobium", tantale: "tantalum|tantale|coltan", chrome: "chromium|chrome|chromite",
    fer: "iron ore|iron|minerai de fer|steel|acier", or: "gold|bullion|l'or|de l'or|prix de l'or"
  };
  /* Pays : noms anglais, gentilés et noms français usuels (le nom français officiel est ajouté automatiquement). */
  const PAYS = {
    USA: "united states|u\\.s\\.|usa|american|americans|etats-unis|americain\\w*", CAN: "canada|canadian|canadien\\w*", MEX: "mexico|mexican|mexique|mexicain\\w*",
    BRA: "brazil\\w*|bresil\\w*", ARG: "argentin\\w*", CHL: "chile|chilean|chili|chilien\\w*", PER: "peru|peruvian|perou|peruvien\\w*", COL: "colombia\\w*|colombie\\w*",
    VEN: "venezuela\\w*", BOL: "bolivia\\w*|bolivie\\w*", GUY: "guyana\\w*", ECU: "ecuador\\w*|equateur",
    GBR: "united kingdom|britain|british|uk|royaume-uni|britannique\\w*", IRL: "ireland|irish|irlande", FRA: "france|french|francais\\w*", DEU: "germany|german|allemagne|allemand\\w*",
    ITA: "italy|italian|italie|italien\\w*", ESP: "spain|spanish|espagne|espagnol\\w*", PRT: "portugal|portuguese|portugais\\w*", NLD: "netherlands|dutch|pays-bas|neerlandais\\w*",
    BEL: "belgium|belgian|belgique|belge\\w*", NOR: "norway|norwegian|norvege|norvegien\\w*", SWE: "sweden|swedish|suede|suedois\\w*", FIN: "finland|finnish|finlande|finlandais\\w*",
    DNK: "denmark|danish|danemark|danois\\w*", POL: "poland|polish|pologne|polonais\\w*", AUT: "austria\\w*|autriche\\w*", CHE: "switzerland|swiss|suisse\\w*",
    CZE: "czech\\w*|tcheque\\w*", HUN: "hungar\\w*|hongrie|hongrois\\w*", ROU: "romania\\w*|roumanie|roumain\\w*", BGR: "bulgaria\\w*|bulgarie|bulgare\\w*", GRC: "greece|greek|grece|grec\\w*",
    TUR: "turkey|turkish|turkiye|turquie|turc|turque\\w*", UKR: "ukrain\\w*", RUS: "russia\\w*|russie|russe\\w*|moscow|moscou|kremlin", BLR: "belarus\\w*|bielorussie",
    KAZ: "kazakh\\w*", UZB: "uzbek\\w*|ouzbek\\w*", TKM: "turkmen\\w*", AZE: "azerbaijan\\w*|azerbaidjan\\w*", GEO: "georgia\\w*|georgie\\w*", ARM: "armenia\\w*|armenie\\w*",
    SAU: "saudi\\w*|saoudien\\w*|arabie saoudite|riyadh|aramco", ARE: "uae|emirat\\w*|abu dhabi|dubai|adnoc", QAT: "qatar\\w*", KWT: "kuwait\\w*|koweit\\w*", OMN: "oman\\w*",
    IRQ: "iraq\\w*|irak\\w*", IRN: "iran\\w*", ISR: "israel\\w*", EGY: "egypt\\w*|egypte\\w*", LBY: "libya\\w*|libye\\w*", DZA: "algeria\\w*|algerie\\w*", MAR: "morocc\\w*|maroc\\w*",
    TUN: "tunisia\\w*|tunisie\\w*", NGA: "nigeria\\w*", AGO: "angola\\w*", ZAF: "south africa\\w*|afrique du sud|sud-africain\\w*", COD: "democratic republic of (the )?congo|drc|rdc|republique democratique du congo",
    COG: "republic of (the )?congo|congo-brazzaville", ZMB: "zambia\\w*|zambie\\w*", ZWE: "zimbabwe\\w*", MOZ: "mozambi\\w*", TZA: "tanzania\\w*|tanzanie\\w*", KEN: "kenya\\w*",
    ETH: "ethiopia\\w*|ethiopie\\w*", GHA: "ghana\\w*", SEN: "senegal\\w*", NAM: "namibia\\w*|namibie\\w*", GIN: "guinea\\w*|guinee\\w*", MLI: "mali\\w*", NER: "niger",
    MDG: "madagas\\w*|malgache\\w*", CHN: "china|chinese|chine|chinois\\w*|beijing|pekin", JPN: "japan\\w*|japon\\w*", KOR: "south korea\\w*|korea\\w*|coree du sud|coreen\\w*",
    TWN: "taiwan\\w*", IND: "india|indian|inde|indien\\w*", PAK: "pakistan\\w*", BGD: "bangladesh\\w*", IDN: "indonesia\\w*|indonesie\\w*", MYS: "malaysia\\w*|malaisie\\w*",
    SGP: "singapore\\w*|singapour\\w*", THA: "thailand\\w*|thailande\\w*|thai", VNM: "vietnam\\w*|viet nam", PHL: "philippine\\w*", MMR: "myanmar|birmanie",
    AUS: "australia\\w*|australie\\w*", NZL: "new zealand\\w*|nouvelle-zelande", MNG: "mongolia\\w*|mongolie\\w*", PNG: "papua new guinea|papouasie"
  };

  /* Note d'un article : occurrences dans le titre (×3) et le chapô (×1). */
  function noter(a, motif, special) {
    const t = norm(a.titre), c = norm(a.chapo);
    let n = (t.match(motif) || []).length * 3 + (c.match(motif) || []).length;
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

  const quand = a => new Date(a.ts).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  const wsrv = (u, w) => `https://wsrv.nl/?url=${encodeURIComponent(u)}&w=${w}&output=webp&q=70`;
  function carte(a) {
    const img = a.image ? `<figure class="acard-ph"><img src="${wsrv(a.image, 420)}" srcset="${wsrv(a.image, 420)} 1x, ${wsrv(a.image, 840)} 2x" data-o="${esc(a.image)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></figure>` : "";
    return `<article class="acard${a.image ? "" : " sans-img"}">${img}<div class="acard-bd">
      <p class="acard-src">${esc(a.source)} · ${quand(a)}</p>
      <h3><a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">${esc(a.titre)}</a>${a.langue === "en" ? '<span class="acard-lg" title="Article en anglais">EN</span>' : ""}</h3>
    </div></article>`;
  }
  /* Image indisponible : on tente l'originale, puis on retire l'image. */
  document.addEventListener("error", e => {
    const img = e.target;
    if (img.tagName !== "IMG" || !img.closest(".acard-ph")) return;
    if (img.dataset.o && !img.dataset.essai) { img.dataset.essai = 1; img.removeAttribute("srcset"); img.src = img.dataset.o; return; }
    img.closest(".acard")?.classList.add("sans-img"); img.closest(".acard-ph").remove();
  }, true);

  /* Bloc « Dans l'actualité » d'une fiche ; rien n'est affiché sans article lié. */
  function afficher(el, critere, titre = "Dans l’actualité") {
    if (!el) return;
    const l = chercher(critere, critere.max || 6);
    if (!l.length) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = `<div class="acards-h"><h2 class="sec">${esc(titre)} <small>${l.length} article${l.length > 1 ? "s" : ""} récents du fil</small></h2><a href="actualites.html">Tout le fil d’actualités →</a></div>
      <div class="acards">${l.map(carte).join("")}</div>`;
  }

  return { LISTE, chercher, carte, afficher };
})();
