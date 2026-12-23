#!/usr/bin/env python3
"""
Fil d'actualités de la page Veille (sans IA) : titres, liens et dates publiés
par des sources qui ne s'opposent pas à la reprise du titre et du lien, même commerciale, via leurs flux RSS/Atom.
Retirer une source de FLUX retire aussi ses articles déjà archivés.
Seuls le titre, le lien, la date et le nom du média sont gardés : ni texte ni photo de l'article.
L'image libre et le repère de L'Atlas sont ajoutés ensuite par scripts/illustrer_actus.js.

Chaque article est classé par mots-clés du titre (sans IA) : domaines (pétrole, gaz…) et
zones géographiques (mêmes régions que le globe), avec un repli sur le domaine et la zone
propres à la source. Les articles sont archivés par mois dans assets/data/actus/AAAA-MM.json
(conservés MOIS_ARCHIVE mois) ; assets/data/actus.js contient les JOURS derniers jours et la
liste des mois archivés.

Usage : python3 scripts/collect_actus.py [--rattrapage]
--rattrapage : remonte aussi les pages précédentes des flux WordPress, jusqu'à JOURS jours (à lancer à la main).
"""
import collections, concurrent.futures, email.utils, hashlib, html, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
import urllib.robotparser
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SORTIE = os.path.join(RACINE, "assets/data/actus.js")
ARCHIVE = os.path.join(RACINE, "assets/data/actus")
# Seulement des éditeurs dont les conditions permettent la reprise, ou ne contiennent aucune clause trouvée contre elle
# (titre et lien, même sur un site commercial). Écartés : ceux qui réservent leur flux à un usage non commercial.
# (nom affiché, flux, langue, domaines exigés dans le titre ; None = tout garder)
ENERGIE = {"petrole", "gaz", "electricite", "renouvelables", "nucleaire", "charbon", "hydrogene", "mines"}
FLUX = [
    # domaine public des États-Unis
    ("EIA · Today in Energy", "https://www.eia.gov/rss/todayinenergy.xml", "en", None),
    ("EIA · Communiqués", "https://www.eia.gov/rss/press_rss.xml", "en", None),
    ("USGS", "https://www.usgs.gov/news/all/feed", "en", {"mines", "petrole", "gaz", "nucleaire"}),
    # Commission européenne et agences : reprise autorisée avec mention de la source (CC BY 4.0 pour la Commission)
    ("Commission européenne · Énergie", "https://energy.ec.europa.eu/node/2/rss_en", "en", None),
    ("Commission européenne · Climat", "https://climate.ec.europa.eu/node/2/rss_en", "en", None),
    ("Commission européenne · Industrie", "https://single-market-economy.ec.europa.eu/node/2/rss_en", "en", ENERGIE),
    ("Commission européenne · Commerce", "https://policy.trade.ec.europa.eu/node/2/rss_en", "en", ENERGIE),
    ("Commission européenne · Transports", "https://transport.ec.europa.eu/node/2/rss_en", "en", ENERGIE | {"maritime"}),
    ("EMSA · Sécurité maritime", "https://www.emsa.europa.eu/newsroom/latest-news.feed?type=rss", "en", None),
    # Royaume-Uni : Open Government Licence v3
    ("Royaume-Uni · Énergie", "https://www.gov.uk/government/organisations/department-for-energy-security-and-net-zero.atom", "en", None),
    ("Royaume-Uni · Mer du Nord", "https://www.gov.uk/government/organisations/north-sea-transition-authority.atom", "en", None),
    ("AIEA", "https://www.iaea.org/feeds/news", "en", ENERGIE),
    # presse : reprise des titres encouragée avec crédit, ou licence Creative Commons (CC BY 3.0, CC BY-ND)
    ("Hellenic Shipping News Worldwide", "https://www.hellenicshippingnews.com/feed/", "en", ENERGIE | {"maritime"}),
    ("Global Voices", "https://globalvoices.org/-/topics/environment/feed/", "en", ENERGIE),
    ("The Conversation · Afrique", "https://theconversation.com/africa/environment/articles.atom", "en", ENERGIE),
    # Ajoutés le 23 décembre 2026. Conditions relues : aucune clause trouvée contre la reprise du titre et du lien,
    # l'usage commercial du flux ou la lecture automatique ; flux autorisés par robots.txt.
    # médias en français
    ("Actu-Environnement", "https://www.actu-environnement.com/flux/rss/environnement/", "fr", ENERGIE),
    ("L'Écho du Solaire", "https://www.lechodusolaire.fr/feed/", "fr", ENERGIE),
    ("Révolution Énergétique", "https://www.revolution-energetique.com/feed/", "fr", ENERGIE),
    ("L'EnerGeek", "https://lenergeek.com/feed/", "fr", ENERGIE),
    ("Le Monde de l'Énergie", "https://www.lemondedelenergie.com/feed/", "fr", ENERGIE),
    ("Techniques de l'Ingénieur · Énergie", "https://www.techniques-ingenieur.fr/actualite/thematique/energie/feed/", "fr", ENERGIE),
    ("Agence Ecofin", "https://www.agenceecofin.com/component/obrss/agence-ecofin-full", "fr", ENERGIE),
    ("Energies Media", "https://energies-media.com/feed/", "fr", None),
    # presse spécialisée et organismes, en anglais
    ("World Nuclear News", "https://www.world-nuclear-news.org/rss", "en", None),
    ("The Conversation · Énergie", "https://theconversation.com/global/topics/energy-662/articles.atom", "en", ENERGIE),
    ("MIT News · Énergie", "https://news.mit.edu/rss/topic/energy", "en", ENERGIE),
    ("BSEE", "https://www.bsee.gov/rss.xml", "en", ENERGIE),
    ("Royaume-Uni · Démantèlement nucléaire", "https://www.gov.uk/government/organisations/nuclear-decommissioning-authority.atom", "en", ENERGIE),
    ("Fusion for Energy", "https://www.fusionforenergy.europa.eu/feed/", "en", None),
    ("Clean Hydrogen Partnership", "https://www.clean-hydrogen.europa.eu/node/2/rss_en", "en", None),
    ("WindEurope", "https://windeurope.org/feed/", "en", None),
    ("Gas Infrastructure Europe", "https://www.gie.eu/feed/", "en", None),
    ("IOGP", "https://www.iogp.org/feed/", "en", ENERGIE),
    ("Balkan Green Energy News", "https://balkangreenenergynews.com/feed/", "en", None),
    ("CleanTechnica", "https://cleantechnica.com/feed/", "en", ENERGIE),
    ("POWER Magazine", "https://www.powermag.com/feed/", "en", None),
    ("Canary Media", "https://www.canarymedia.com/rss.rss", "en", ENERGIE),
    ("PJM Inside Lines", "https://insidelines.pjm.com/feed/", "en", None),
    ("The Northern Miner", "https://www.northernminer.com/feed/", "en", None),
    ("International Mining", "https://im-mining.com/feed/", "en", None),
    ("National Mining Association", "https://www.nma.org/feed/", "en", ENERGIE),
    ("worldsteel", "https://worldsteel.org/feed/", "en", None),
    ("gCaptain", "https://gcaptain.com/feed/", "en", ENERGIE | {"maritime"}),
    ("Splash247", "https://splash247.com/feed/", "en", ENERGIE | {"maritime"}),
    ("The Maritime Executive", "https://www.maritime-executive.com/articles.rss", "en", ENERGIE | {"maritime"}),
    ("Pipeline Technology Journal", "https://www.pipeline-journal.net/rss.xml", "en", None),
    ("CREA", "https://energyandcleanair.org/feed/", "en", None),
    ("Bellona", "https://bellona.org/feed", "en", None),
    ("E3G", "https://www.e3g.org/feed/", "en", ENERGIE),
    ("Energy Tracker Asia", "https://energytracker.asia/feed/", "en", None),
    ("CEEW", "https://www.ceew.in/rss.xml", "en", ENERGIE),
    ("EQ Mag Pro", "https://www.eqmagpro.com/feed/", "en", None),
    ("SolarQuarter", "https://solarquarter.com/feed/", "en", None),
    ("Energy Update", "https://www.energyupdate.com.pk/feed/", "en", ENERGIE),
    ("Power Philippines", "https://powerphilippines.com/feed/", "en", None),
    ("JAIF", "https://www.jaif.or.jp/en/feed/", "en", None),
    ("Energy Connects", "https://www.energyconnects.com/rss", "en", None),
    ("Iraq Business News", "https://www.iraq-businessnews.com/feed/", "en", ENERGIE),
    ("ESI Africa", "https://www.esi-africa.com/feed/", "en", None),
    ("Mining Review Africa", "https://www.miningreview.com/feed/", "en", None),
    ("Africa Oil+Gas Report", "https://africaoilgasreport.com/feed/", "en", None),
    ("The Energy Republic", "https://theenergyrepublic.com/feed/", "en", ENERGIE),
    ("OLACDE", "https://www.olade.org/en/feed/", "en", None),
    # autres langues
    ("El Periódico de la Energía", "https://elperiodicodelaenergia.com/feed/", "es", None),
    ("SmartGridsInfo", "https://www.smartgridsinfo.es/feed", "es", None),
    ("Revista EI", "https://www.revistaei.cl/feed/", "es", None),
    ("Minería Chilena", "https://www.mch.cl/feed/", "es", ENERGIE),
    ("Rumbo Minero", "https://www.rumbominero.com/feed/", "es", ENERGIE),
    ("Energiminas", "https://energiminas.com/feed/", "es", ENERGIE),
    ("Petronotícias", "https://petronoticias.com.br/feed/", "pt", ENERGIE),
    ("MegaWhat", "https://megawhat.uol.com.br/feed/", "pt", ENERGIE),
    ("Solarserver", "https://www.solarserver.de/feed/", "de", None),
    ("Cleanthinking", "https://www.cleanthinking.de/feed/", "de", ENERGIE),
    ("QualEnergia", "https://www.qualenergia.it/feed/", "it", None),
]
DEFAUT = {
    "EIA · Today in Energy": (None, "Amérique du Nord"), "EIA · Communiqués": (None, "Amérique du Nord"),
    "USGS": ("mines", "Amérique du Nord"),
    "Commission européenne · Énergie": ("politiques", "Europe"), "Commission européenne · Climat": ("politiques", "Europe"),
    "Commission européenne · Industrie": ("politiques", "Europe"), "Commission européenne · Commerce": ("politiques", None),
    "Commission européenne · Transports": ("maritime", "Europe"), "EMSA · Sécurité maritime": ("maritime", "Europe"),
    "Royaume-Uni · Énergie": ("politiques", "Europe"), "Royaume-Uni · Mer du Nord": ("petrole", "Europe"),
    "AIEA": ("nucleaire", None), "Hellenic Shipping News Worldwide": ("maritime", None),
    "Global Voices": (None, None), "The Conversation · Afrique": (None, "Afrique"),
    "Actu-Environnement": ("politiques", "Europe"),
    "L'Écho du Solaire": ("renouvelables", "Europe"),
    "Révolution Énergétique": (None, "Europe"),
    "L'EnerGeek": (None, "Europe"),
    "Le Monde de l'Énergie": (None, "Europe"),
    "Techniques de l'Ingénieur · Énergie": (None, "Europe"),
    "Agence Ecofin": (None, "Afrique"),
    "Energies Media": (None, "Afrique"),
    "World Nuclear News": ("nucleaire", None),
    "The Conversation · Énergie": (None, None),
    "MIT News · Énergie": (None, "Amérique du Nord"),
    "BSEE": ("petrole", "Amérique du Nord"),
    "Royaume-Uni · Démantèlement nucléaire": ("nucleaire", "Europe"),
    "Fusion for Energy": ("nucleaire", "Europe"),
    "Clean Hydrogen Partnership": ("hydrogene", "Europe"),
    "WindEurope": ("renouvelables", "Europe"),
    "Gas Infrastructure Europe": ("gaz", "Europe"),
    "IOGP": ("petrole", None),
    "Balkan Green Energy News": ("electricite", "Europe"),
    "CleanTechnica": ("renouvelables", None),
    "POWER Magazine": ("electricite", "Amérique du Nord"),
    "Canary Media": (None, "Amérique du Nord"),
    "PJM Inside Lines": ("electricite", "Amérique du Nord"),
    "The Northern Miner": ("mines", None),
    "International Mining": ("mines", None),
    "National Mining Association": ("mines", "Amérique du Nord"),
    "worldsteel": ("mines", None),
    "gCaptain": ("maritime", None),
    "Splash247": ("maritime", None),
    "The Maritime Executive": ("maritime", None),
    "Pipeline Technology Journal": ("gaz", None),
    "CREA": ("politiques", None),
    "Bellona": ("politiques", "Europe"),
    "E3G": ("politiques", None),
    "Energy Tracker Asia": (None, "Asie-Pacifique"),
    "CEEW": (None, "Asie-Pacifique"),
    "EQ Mag Pro": ("renouvelables", "Asie-Pacifique"),
    "SolarQuarter": ("renouvelables", "Asie-Pacifique"),
    "Energy Update": (None, "Asie-Pacifique"),
    "Power Philippines": ("electricite", "Asie-Pacifique"),
    "JAIF": ("nucleaire", "Asie-Pacifique"),
    "Energy Connects": (None, "Moyen-Orient"),
    "Iraq Business News": (None, "Moyen-Orient"),
    "ESI Africa": ("electricite", "Afrique"),
    "Mining Review Africa": ("mines", "Afrique"),
    "Africa Oil+Gas Report": ("petrole", "Afrique"),
    "The Energy Republic": (None, None),
    "OLACDE": (None, "Amérique latine"),
    "El Periódico de la Energía": (None, "Europe"),
    "SmartGridsInfo": ("electricite", "Europe"),
    "Revista EI": ("electricite", "Amérique latine"),
    "Minería Chilena": ("mines", "Amérique latine"),
    "Rumbo Minero": ("mines", "Amérique latine"),
    "Energiminas": ("mines", "Amérique latine"),
    "Petronotícias": ("petrole", "Amérique latine"),
    "MegaWhat": ("electricite", "Amérique latine"),
    "Solarserver": ("renouvelables", "Europe"),
    "Cleanthinking": ("renouvelables", "Europe"),
    "QualEnergia": ("renouvelables", "Europe"),
}
ANCIENS_NOMS = {"Hellenic Shipping News": "Hellenic Shipping News Worldwide"}
# domaines : clé → (libellé, motif sur le titre en minuscules)
DOMAINES = {
    "petrole": ("Pétrole", r"\b(oil|crude(?! steel)|brent|wti|opec|opep|p[ée]trol\w*|refin\w*|raffin\w*|gasoline|diesel|essence|gazole|barrels?|barils?|tankers?|upstream|shale|drilling|forage|petr[óo]le\w*|petrolio|erd[öo]l\w*|roh[öo]l\w*|[öo]lpreis\w*|refiner[ií]a\w*|refinaria\w*|gasolina|di[ée]sel|benzina|barriles|barris|greggio|carburants?|combustibles?|combust[íi]ve\w+|kraftstoff\w*|fuel (?:oil|prices?|imports?)|bunkers?|gasoil)\b"),
    "gaz": ("Gaz et GNL", r"\b(gas|gaz|lng|gnl|gazoducs?|regasif\w*|erdgas\w*|gasoduct\w*|gasodotto|gasdott\w*|metano|biomethane?|biom[ée]thane|biometano|biogas|gasnatural)\b"),
    "electricite": ("Électricité et réseaux", r"\b(electricity|[ée]lectri\w*|power|grids?|r[ée]seaux?|interconnect\w*|blackouts?|pannes?|transmission|data cent\w+|utilit\w+|el[ée]ctric\w*|el[ée]tric\w*|elettric\w*|strom\w*|stromnetz\w*|netzausbau|netze?|apag[óo]n|apag[ãa]o|energ[íi]a el\w+|kraftwerk\w*|rede el\w+|rete el\w+|autoconsumo|[ée]lectrique\w*)\b"),
    "renouvelables": ("Renouvelables et stockage", r"\b(solar|solaire|wind|[ée]olien\w*|renewables?|renouvelables?|pv|photovolta\w*|hydro\w*|geotherm\w*|g[ée]otherm\w*|batter\w+|storage|stockage|bess|renovable\w*|renov[áa]ve\w+|rinnovabil\w*|erneuerbar\w*|e[óo]lic\w*|solare?s?|solar\w+|fotovolt\w*|photovoltai\w*|windkraft\w*|windpark\w*|windenergie|offshore-wind\w*|almacenamiento|armazenamento|accumul\w+|speicher\w*|batter[ií]\w*|bater[ií]a\w*|w[äa]rmepumpe\w*|agrivolta\w*|parc solaire|turbines?)\b"),
    "nucleaire": ("Nucléaire", r"\b(nuclear|nucl[ée]aire|reactors?|r[ée]acteurs?|uranium|smrs?|epr2?|fusion|nucle[ao]r\w*|kernkraft\w*|atomkraft\w*|kernenergie|reattor\w*|reator\w*|enrichment|enrichissement|uranio)\b"),
    "charbon": ("Charbon", r"\b(coal|charbon|carb[óo]n mineral|carv[ãa]o|carbone fossile|kohle\w*|lignite)\b"),
    "hydrogene": ("Hydrogène et ammoniac", r"\b(hydrogen|hydrog[èe]ne|ammonia|ammoniac|electroly\w+|[ée]lectroly\w+|hidr[óo]geno|hidrog[êe]nio|idrogeno|wasserstoff\w*|amon[ií]aco|am[ôo]nia|ammoniaca|ammoniak|electrolizador\w*)\b"),
    "mines": ("Mines et matériaux", r"\b(mining|mines?|mini[eè]re?s?|miners?|lithium|cobalt|nickel|copper|cuivre|rare earths?|terres rares|graphite|gold|silver|iron ore|minerai\w*|bauxite|alumin\w+|zinc|tungst\w+|antimony|antimoine|gallium|germanium|critical minerals?|m[ée]taux|miner[íi]a|minera[çc][ãa]o|mineras?|mineros?|minas?|litio|l[íi]tio|cobre|n[íi]quel|cobalto|oro|ouro|plata|prata|oro|min[ée]rio|minerales|tierras raras|terras raras|rame|terre rare|bergbau|kupfer|seltene\w* erden|rohstoff\w*|manganese|mangan[èe]se|vanadium|tin|platinum|palladium|smelters?|steel|acier|metals?|mineral(?:s|es)?|metales)\b"),
    "politiques": ("Climat et politiques", r"\b(climate|climat\w*|carbon|carbone|emissions?|[ée]missions?|cop\d+|net[- ]zero|polic\w+|politique\w*|tariffs?|sanctions?|subsid\w+|regulat\w+|r[ée]glement\w*|law|loi|bill|ministers?|ministre|government|gouvernement|elections?|clima\w*|klima\w*|pol[íi]tica\w*|gobierno|governo|regierung|ley|lei|legge|gesetz\w*|ministerio|minist[ée]rio|minister\w*|aranceles|sanciones|co2|decarboni[sz]\w+|d[ée]carbon\w+)\b"),
    "maritime": ("Transport maritime", r"\b(shipping|vessels?|freight|fret|ports?|maritime|bulkers?|containers?|navires?|strait|d[ée]troit|red sea|mer rouge|houthis?|suez|hormuz|ormuz|buques?|navios?|puertos?|portos?|schifffahrt|hafen|estrecho|ormuz|petroliers?|m[ée]thaniers?|lng carriers?|vlccs?|fleet|shipowners?)\b"),
}
# zones (régions du globe) : motifs en minuscules, plus quelques sigles sensibles à la casse
ZONES = {
    "Europe": r"\b(europe\w*|eu|ue|brussels|bruxelles|france|french|fran[çc]ais\w*|germany|german|allemagne|allemand\w*|uk|britain|british|england|scotland|royaume-uni|britannique|italy|italian|italie|spain|spanish|espagne|portugal|netherlands|dutch|pays-bas|belgium|belgique|poland|polish|pologne|norway|norwegian|norv[èe]ge|sweden|swedish|su[èe]de|finland|finnish|finlande|denmark|danish|danemark|greece|greek|gr[èe]ce|austria|autriche|switzerland|swiss|suisse|ireland|irish|irlande|baltic|baltique|estonia|latvia|lithuania|north sea|mer du nord|romania|roumanie|hungary|hongrie|czech|tch[èe]que|slovakia|bulgaria|croatia|serbia|ukraine|ukrainian|ukrainien\w*|iceland|islande|edf|totalenergies|engie|macron|[ée]lys[ée]e|london|londres|berlin|madrid|rome|glasgow|amsterdam|rotterdam|equinor|[øo]rsted|rwe|iberdrola|enel|shell|bp|europ\w*|deutsch\w*|[öo]sterreich\w*|schweiz\w*|alemania|alemanha|germania|espa[ñn]\w*|spagn\w*|francia|fran[çc]a|frankreich|italia\w*|portugu\w*|gro[ßs]+britannien|reino unido|paesi bassi|noruega|norwegen|polen|polonia|ue-27|bundes\w*|terna|enel|iberdrola|endesa|edf|engie|totalenergies|serbia\w*|croatia\w*|bosnia\w*|montenegro|albania\w*|slovenia\w*|north macedonia|kosovo)\b",
    "Amérique du Nord": r"\b(us(?!\$)|usa|u\.s\.?|(?<!latin )(?<!south )(?<!central )america|(?<!latin )american|am[ée]ricain\w*|[ée]tats-unis|united states|washington|texas|california|californie|alaska|louisiana|gulf coast|gulf of mexico|permian|new york|trump|biden|canada|canadian|canadien\w*|alberta|ontario|quebec|qu[ée]bec|ferc|doe|eia|epa|greenland|groenland|ee\.?uu\.?|estados unidos|stati uniti|vereinigte staaten|usa-?\w*|canad[áa]|kanada)\b",
    "Amérique latine": r"\b(latin america|am[ée]rique latine|south america|brazil|brazilian|br[ée]sil\w*|mexico|mexican|mexique|argentina|argentine|chile|chilean|chili\w*|peru|peruvian|p[ée]rou|colombia|colombie|venezuela\w*|bolivia|bolivie|ecuador|[ée]quateur|guyana|suriname|caribbean|cara[ïi]bes|petrobras|pemex|pdvsa|vaca muerta|m[ée]xico|mexican\w*|m[ée]jico|brasil\w*|brasile|brasilien|per[úu]|peruan\w*|argentin\w*|chilen\w*|colombian\w*|bolivian\w*|ecuador|panam[áa]\w*|uruguay\w*|paraguay\w*|latinoam[ée]rica|am[ée]rica latina|pemex|cfe|ypf|codelco|antofagasta|guatemala|honduras|costa rica|rep[úu]blica dominicana|dominican\w*|jamaica|cuba\w*)\b",
    "Afrique": r"\b(africa\w*|afrique|africain\w*|nigeria\w*|nig[ée]ria|south africa|afrique du sud|eskom|kenya\w*|ethiopia\w*|[ée]thiopie|egypt\w*|[ée]gypte|morocco|moroccan|maroc\w*|algeria\w*|alg[ée]rie\w*|libya\w*|libye|tunisia|tunisie|ghana\w*|senegal\w*|s[ée]n[ée]gal|mozambique|tanzania|tanzanie|angola\w*|namibia|namibie|zambia\w*|zambie|zimbabwe|congo\w*|drc|rdc|guinea|guin[ée]e|mali\w*|niger|uganda|ouganda|sudan|soudan|madagascar|sahel|cameroon|cameroun|c[ôo]te d.ivoire|ivory coast|[áa]frica|afrika|sud[áa]frica|nigeria\w*|[áa]frica do sul|marruecos|marrocos|argelia|arg[ée]lia|egipto|egito|mali|niger|burkina|guin[ée]e?a?|gabon|cameroon|cameroun|congo|rdc|drc|c[ôo]te d'ivoire|ivory coast|zambia\w*|zambie|zimbabwe\w*|botswana|uganda|ouganda|mauritan\w*|rwanda|madagascar|benin|b[ée]nin|togo|tchad|chad)\b",
    "Moyen-Orient": r"\b(middle east|moyen-orient|saudi|saoudi\w*|arabie|aramco|iran\w*|iraq\w*|irak\w*|israel\w*|isra[ëe]l\w*|gaza|lebanon|liban|syria\w*|syrie|jordan|jordanie|qatar\w*|uae|emirat\w*|[ée]mirats?|abu dhabi|dubai|duba[ïi]|kuwait\w*|kowe[ïi]t|oman\w*|bahrain|bahre[ïi]n|yemen\w*|y[ée]men|houthis?|gulf states|golfe|hormuz|ormuz|red sea|mer rouge|turkey|turkish|turquie|turc\w*|t[üu]rkiye|adnoc|suez|oriente medio|oriente m[ée]dio|medio oriente|nahost|naher osten|arabia saud\w*|ar[áa]bia saudita|ir[áa]n|irak|iraq|emiratos|adnoc|turkey|t[üu]rkiye|turkish|turquie)\b",
    "Asie-Pacifique": r"\b(asia\w*|asie|china|chinese|chine|chinois\w*|beijing|p[ée]kin|xinjiang|india|indian|inde|indien\w*|japan\w*|japon\w*|korea\w*|cor[ée]e\w*|taiwan\w*|ta[ïi]wan\w*|indonesia\w*|indon[ée]sie\w*|vietnam\w*|viet nam|philippine\w*|malaysia\w*|malaisie|thailand|tha[ïi]lande|singapore|singapour|pakistan\w*|bangladesh\w*|sri lanka|myanmar|birmanie|australia\w*|australie\w*|new zealand|nouvelle-z[ée]lande|papua|asean|catl|byd|sinopec|cnpc|petrochina|cnooc|south china sea|mer de chine|pacific|pacifique|tokyo|seoul|s[ée]oul|delhi|mumbai|shanghai|jakarta|sydney|queensland|western australia|china|chinos?|chinas?|chin[êe]s\w*|cinese|cina|chinesisch\w*|jap[óo]n|jap[ãa]o|giappone|corea|coreia|s[üu]dkorea|[íi]ndia|indien|australia\w*|australie\w*|new zealand|nouvelle-z[ée]lande|queensland|victoria|nsw|tasmania|pilbara|sri lanka|bangladesh|nepal|laos|cambodia|myanmar|mongolia\w*|papua|fiji|png)\b",
    "CEI / Eurasie": r"\b(russia\w*|russie|russe\w*|moscow|moscou|kremlin|gazprom|rosneft|rosatom|lukoil|novatek|siberia\w*|sib[ée]rie|arctic lng|kazakh\w*|uzbek\w*|ouzbek\w*|turkmen\w*|azerbaijan\w*|azerba[ïi]djan|caspian|caspienne|georgia\w*|g[ée]orgie|armenia\w*|arm[ée]nie|belarus\w*|bi[ée]lorussie|kyrgyz\w*|tajik\w*|rusia|r[úu]ssia|russland|russisch\w*|kasachstan|kazajist[áa]n|baku|bak[ıu]|socar|kazatomprom|kazmunaygas|tashkent|astana|central asia|asie centrale|caucasus|caucase|tcheljabinsk)\b",
}
JOURS = 30          # ancienneté maximale du fichier principal (actus.js)
MOIS_ARCHIVE = 24   # mois conservés dans assets/data/actus/
PAR_JOUR = 6        # au plus N articles par source et par jour, pour qu'aucune ne domine le fil
PAR_SOURCE = 30     # au plus N articles par source et par relevé (évite qu'une source prolifique noie les autres)
TOTAL = 3000       # au plus N articles dans actus.js
MIN_SOURCES = 10    # en dessous, on garde l'ancien fichier

def texte(e):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", e or ""))).strip()

def ident(url):
    """Identifiant court et stable d'un article (sert aux votes des lecteurs)."""
    return hashlib.sha1(url.encode("utf-8")).hexdigest()[:12]

def date(s):
    s = (s or "").strip()
    try:
        d = email.utils.parsedate_to_datetime(s)
    except (TypeError, ValueError):
        try:
            d = datetime.fromisoformat(s.replace("Z", "+00:00"))
        except ValueError:
            return None
    return d if d.tzinfo else d.replace(tzinfo=timezone.utc)

def lire(url):
    # l'EIA refuse les navigateurs déclarés, d'autres refusent l'agent Python : on essaie les deux
    for ua in (None, "Mozilla/5.0 (atlas-veille)"):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": ua} if ua else {})
            with urllib.request.urlopen(req, timeout=20) as r:
                return ET.fromstring(r.read())
        except urllib.error.HTTPError:
            if ua:
                raise

def anciennes(url, limite):
    """Pages précédentes d'un flux WordPress (…/feed/?paged=2), si robots.txt le permet."""
    if not re.search(r"/feed/?$", url):
        return
    robots = urllib.robotparser.RobotFileParser()
    try:
        req = urllib.request.Request(urllib.parse.urljoin(url, "/robots.txt"), headers={"User-Agent": "Mozilla/5.0 (atlas-veille)"})
        with urllib.request.urlopen(req, timeout=15) as r:
            robots.parse(r.read().decode("utf-8", "replace").splitlines())
    except Exception:  # noqa: BLE001 — robots.txt illisible : on s'abstient
        return
    fin, vues = time.monotonic() + 40, set()
    for n in range(2, 16):
        if time.monotonic() > fin:
            return
        page = f"{url}?paged={n}"
        if not robots.can_fetch("atlas-veille", page):
            return
        try:
            lst = list(articles(lire(page)))
        except Exception:  # noqa: BLE001 — plus de page
            return
        if not lst or lst[-1][1] in vues:  # le site ignore le numéro de page
            return
        vues.add(lst[-1][1])
        yield from lst
        if min((a[2] for a in lst if a[2]), default=limite) <= limite:
            return
        time.sleep(1)

def relever(flux, limite, rattrapage):
    source, url, _, _ = flux
    try:
        brut = list(articles(lire(url)))
    except Exception as e:  # noqa: BLE001 — une source en panne ne bloque pas les autres
        return e
    if rattrapage:
        brut += anciennes(url, limite)
    lst = [(t, re.sub(r"^http://", "https://", urllib.parse.urljoin(url, u)), d) for t, u, d in brut]
    return sorted((a for a in lst if a[0] and a[1].startswith("https://") and a[2] and limite <= a[2] <= datetime.now(timezone.utc) + timedelta(hours=14)
                   and utile(a[0], source)), key=lambda a: a[2], reverse=True)

def articles(racine):
    local = lambda t: t.rsplit("}", 1)[-1]
    for el in racine.iter():
        if local(el.tag) not in ("item", "entry"):
            continue
        champs = {local(c.tag): c for c in el}
        lien = champs.get("link")
        url = (lien.get("href") or lien.text) if lien is not None else ""
        d = next((champs[k] for k in ("pubDate", "published", "updated", "date") if k in champs), None)
        yield texte(champs["title"].text if "title" in champs else ""), (url or "").strip(), date(d.text if d is not None else "")

_DOM = {k: re.compile(m) for k, (_, m) in DOMAINES.items()}
_ZON = {k: re.compile(m) for k, m in ZONES.items()}

def classer(titre, source):
    """Domaines et zones d'après les mots du titre, avec repli sur ceux de la source."""
    t = titre.lower().replace("’", "'")
    dom_def, zone_def = DEFAUT.get(source, (None, None))
    dom = [k for k, r in _DOM.items() if r.search(t)] or ([dom_def] if dom_def else ["autres"])
    zon = [k for k, r in _ZON.items() if r.search(t)] or [zone_def or "Monde"]
    return dom, zon

_EXIGES = {f[0]: f[3] for f in FLUX}
_ADMIN = re.compile(r"^(guidance|notice|form|decision|transparency data|foi release|correspondence|statutory guidance|corporate report|closed consultation|call for applications)\b.*:|^call for applications|^petitions?\b|\bissues? tenders?\b|happy holidays|season.s greetings|^award notice|webinar|\d+% off", re.I)

def utile(titre, source):
    """Source active, titre dans son sujet, et pas un simple avis administratif."""
    if source not in _EXIGES or _ADMIN.search(titre):
        return False
    exiges = _EXIGES[source]
    return not exiges or any(_DOM[k].search(titre.lower()) for k in exiges)

def lire_archive():
    arch = {}
    if os.path.isdir(ARCHIVE):
        for nom in sorted(os.listdir(ARCHIVE)):
            if re.fullmatch(r"\d{4}-\d{2}\.json", nom):
                with open(os.path.join(ARCHIVE, nom), encoding="utf-8") as f:
                    arch[nom[:7]] = json.load(f)
    return arch

def main():
    limite = datetime.now(timezone.utc) - timedelta(days=JOURS)
    rattrapage = "--rattrapage" in sys.argv
    nouveaux, ok, vus = [], 0, set()
    with concurrent.futures.ThreadPoolExecutor(40) as ex:
        releves = list(ex.map(lambda f: relever(f, limite, rattrapage), FLUX))
    for (source, _, langue, _), lst in zip(FLUX, releves):
        if isinstance(lst, Exception):
            print(f"⚠ {source} : {lst}", file=sys.stderr)
            continue
        ok += 1
        if not rattrapage:
            lst = lst[:PAR_SOURCE]
        for titre, lien, d in lst:
            if titre.lower() in vus or lien in vus:  # même article repris par deux sources
                continue
            vus.update((titre.lower(), lien))
            dom, zon = classer(titre, source)
            nouveaux.append({"id": ident(lien), "titre": titre[:220], "url": lien, "date": d.strftime("%Y-%m-%d"),
                             "t": d.strftime("%Y-%m-%dT%H:%M"), "source": source, "langue": langue,
                             "domaines": dom, "zones": zon})
        print(f"{source} : {len(lst)} articles")
    if ok < MIN_SOURCES:
        sys.exit(f"Seulement {ok} sources joignables : fichier conservé.")

    # archive mensuelle : on ajoute les articles inconnus, on garde les anciens tels quels
    arch = lire_archive()
    connus = {a["url"] for mois in arch.values() for a in mois} | {a["titre"].lower() for mois in arch.values() for a in mois}
    par_jour = collections.Counter((a["source"], a["date"]) for mois in arch.values() for a in mois)
    ajoutes = 0
    for m, mois_ in arch.items():
        for a in mois_:
            a["source"] = ANCIENS_NOMS.get(a["source"], a["source"])
        arch[m] = [a for a in mois_ if utile(a["titre"], a["source"])]  # source retirée de FLUX : ses articles aussi
        ajoutes += len(mois_) - len(arch[m])
        for a in arch[m]:
            a.setdefault("id", ident(a["url"]))
            for cle in ("chapo", "image", "image_essai"):  # texte et photo des médias : jamais conservés
                if a.pop(cle, None) is not None:
                    ajoutes += 1
    for a in nouveaux:
        if a["url"] in connus or a["titre"].lower() in connus:
            continue
        if par_jour[a["source"], a["date"]] >= PAR_JOUR:
            continue
        par_jour[a["source"], a["date"]] += 1
        arch.setdefault(a["date"][:7], []).append(a)
        connus.update((a["url"], a["titre"].lower()))
        ajoutes += 1
    mois = sorted(arch, reverse=True)[:MOIS_ARCHIVE]
    os.makedirs(ARCHIVE, exist_ok=True)
    for nom in os.listdir(ARCHIVE):  # purge des mois trop anciens
        if re.fullmatch(r"\d{4}-\d{2}\.json", nom) and nom[:7] not in mois:
            os.remove(os.path.join(ARCHIVE, nom))
    for m in mois:
        arch[m].sort(key=lambda a: a.get("t", a["date"]), reverse=True)
        with open(os.path.join(ARCHIVE, m + ".json"), "w", encoding="utf-8") as f:
            json.dump(arch[m], f, ensure_ascii=False, separators=(",", ":"))

    recents = sorted((a for m in mois for a in arch[m] if a["date"] >= limite.strftime("%Y-%m-%d")),
                     key=lambda a: a.get("t", a["date"]), reverse=True)[:TOTAL]
    meta = {"maj": datetime.now(timezone.utc).strftime("%Y-%m-%d"), "majT": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%MZ"), "sources": [f[0] for f in FLUX],
            "jours": JOURS, "mois": [[m, len(arch[m])] for m in mois],
            "domaines": [[k, l] for k, (l, _) in DOMAINES.items()] + [["autres", "Autres"]],
            "zones": list(ZONES) + ["Monde"]}
    contenu = ("/* Généré par scripts/collect_actus.py — ne pas modifier à la main. */\n"
               f"const ACTUS_META = {json.dumps(meta, ensure_ascii=False)};\n"
               f"const ACTUS = {json.dumps(recents, ensure_ascii=False, indent=1)};\n")
    ancien = open(SORTIE, encoding="utf-8").read() if os.path.exists(SORTIE) else ""
    # ne réécrire que si la liste d'articles a changé (évite un commit quotidien inutile)
    if ajoutes == 0 and re.sub(r"const ACTUS_META.*\n", "", ancien) == re.sub(r"const ACTUS_META.*\n", "", contenu):
        print("Aucun nouvel article.")
        return
    with open(SORTIE, "w", encoding="utf-8") as f:
        f.write(contenu)
    print(f"{ajoutes} articles ajoutés ou retirés ; {len(recents)} articles récents écrits.")

if __name__ == "__main__":
    main()
