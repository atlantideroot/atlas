/*
 * L'Atlas — Ressources énergétiques, matériaux critiques, points de passage, sources OSINT.
 * Les blocs dotés d'un champ « origine » sont mis à jour automatiquement chaque mois par
 * scripts/collect_donnees.py et scripts/collect_complements.py (EIA, Ember, USGS, BGR, AIE, ONU,
 * World Mining Data, BGS) : ne pas les corriger à la main. Les autres blocs sont manuels.
 * Sources principales : Energy Institute, Statistical Review of World Energy 2024 ; USGS, Mineral Commodity
 * Summaries 2024 ; AIE, Global Critical Minerals Outlook 2024, Global Hydrogen Review 2024, Coal 2024 ;
 * EIA, World Oil Transit Chokepoints ; Ember, Global Electricity Review 2024 ; World Nuclear Association ;
 * OPEP, Annual Statistical Bulletin ; Global Energy Monitor ; communiqués d'opérateurs.
 * Les valeurs sont arrondies ; les parts (%) sont des ordres de grandeur éditoriaux.
 * Codes pays : ISO 3166-1 alpha-3.
 */

/* 1. Sources d'énergie : production mondiale par source */
const SOURCES_ENERGIE = [
  {
    cle: "petrole", nom: "Pétrole", unite: "Mb/j", production: 99.5, annee: 2025,
    usage: "Transport routier, aérien et maritime, pétrochimie (plastiques), chauffage.",
    origine: { producteurs: "EIA · 2025", reserves: "BGR Energiedaten 2026 · fin 2025", exportateurs: "BGR Energiedaten 2026 · 2025" },
    resume: "Première source d’énergie primaire mondiale (≈ 31 %), le pétrole reste le marché le plus géopolitisé, arbitré par l’OPEP+ face à la croissance du schiste américain. Les sanctions contre la Russie et l’Iran ont fait émerger une « flotte fantôme » et redessiné les flux vers l’Inde et la Chine.",
    producteurs: [["USA", 21.2], ["SAU", 11.1], ["RUS", 10.5], ["CAN", 6.1], ["IRN", 4.8], ["IRQ", 4.5], ["CHN", 4.3], ["ARE", 4.3]],
    exportateurs: [["SAU", 320], ["RUS", 238], ["CAN", 222], ["USA", 198], ["IRQ", 162], ["ARE", 143]],
    unite_export: "Mt de brut",
    reserves: [["VEN", 304], ["SAU", 266], ["IRN", 208], ["CAN", 166], ["IRQ", 140], ["ARE", 120]],
    unite_reserves: "Gb",
    indicateurs: [
      "Brent moyen : 69 $/b en 2025, ≈ 96 $/b estimés pour 2026|EIA, décembre 2026",
      "Production de brut des États-Unis : 13,7 Mb/j en 2025, ≈ 13,9 Mb/j prévus en 2026|EIA, décembre 2026",
      "Plafond de prix G7 sur le brut russe : 60 $/b (abaissé à 47,6 $/b par l’UE en 2025)|Conseil de l’UE"
    ],
    enjeux: [
      "OPEP+ et coupes volontaires|De 2023 à 2024, l’Arabie saoudite et ses partenaires ont retiré ≈ 2,2 Mb/j de coupes volontaires, progressivement réintroduites à partir d’avril 2025 pour reprendre des parts de marché.|OPEP / AIE Oil Market Report",
      "Flotte fantôme russe|Plusieurs centaines de pétroliers vieillissants, mal assurés, transportent le brut russe hors plafond de prix ; l’UE en a inscrit plus de 550 sur liste noire fin 2025.|Conseil de l’UE / KSE Institute",
      "Sanctions Rosneft et Lukoil|En octobre 2025, l’OFAC a sanctionné les deux premiers producteurs russes, obligeant raffineurs indiens et chinois à revoir leurs approvisionnements.|US Treasury (OFAC)",
      "Choc d’Ormuz|Depuis la guerre commencée le 28 février 2026, les flux par le détroit sont tombés de ≈ 20 Mb/j à 2,7 Mb/j en moyenne de mars à mai, avant de remonter à 11,8 Mb/j en novembre.|AIE, Oil Market Report, décembre 2026"
    ]
  },
  {
    cle: "gaz", nom: "Gaz naturel", unite: "Gm³", production: 4270, annee: 2025,
    usage: "Production d’électricité, chauffage, industrie, engrais azotés.",
    origine: { producteurs: "EIA · 2025", reserves: "BGR Energiedaten 2026 · fin 2025" },
    resume: "Le gaz couvre ≈ 23 % de l’énergie primaire ; la rupture des flux russes vers l’Europe (2022) a fait du GNL l’arbitre du marché mondial. Les États-Unis sont devenus premier exportateur de GNL en 2023, devant le Qatar et l’Australie.",
    producteurs: [["USA", 1113], ["RUS", 622], ["IRN", 277], ["CHN", 275], ["CAN", 206], ["QAT", 174], ["AUS", 147], ["SAU", 138]],
    exportateurs: [["USA", 86], ["AUS", 80], ["QAT", 79], ["RUS", 32], ["MYS", 27], ["NGA", 14]],
    unite_export: "Mt de GNL",
    reserves: [["RUS", 43.4], ["IRN", 34], ["QAT", 23.8], ["USA", 16.5], ["TKM", 13.9], ["SAU", 9.8]],
    unite_reserves: "Tm³",
    indicateurs: [
      "TTF moyen 2023 : ≈ 41 €/MWh (pic de 340 €/MWh en août 2022)|ICE Endex",
      "Part des États-Unis dans les exportations mondiales de GNL 2025 : 26 % (63 % avec le Qatar et l’Australie)|EIA, juillet 2026",
      "Fin du transit russe via l’Ukraine : 1er janvier 2025|Naftogaz / Gazprom"
    ],
    enjeux: [
      "Offre de GNL sous tension|L’excédent attendu pour la fin de la décennie est retardé : l’offre mondiale reculerait de 3 % en 2026, et deux unités endommagées à Ras Laffan (Qatar) ne reviendraient qu’en 2029.|AIE, Global Gas Security Review 2026 / QatarEnergy",
      "Sortie européenne du gaz russe|Le règlement REPowerEU interdit le GNL russe sous contrat de long terme à partir du 1er janvier 2027 ; l’interdiction du gaz russe doit être complète le 30 septembre 2027.|Commission européenne",
      "Arctic LNG 2 sous sanctions|Les cargaisons du projet sanctionné par Washington ont trouvé preneur en Chine à partir d’août 2025, testant l’efficacité des sanctions.|Kpler / Reuters",
      "Stockage européen|Les stocks de l’UE sont soumis à une obligation de remplissage de 90 % (assouplie en 2025) ; leur niveau reste le premier indicateur de tension hivernale.|GIE AGSI"
    ]
  },
  {
    cle: "charbon", nom: "Charbon", unite: "Mt", production: 8790, annee: 2025,
    usage: "Production d’électricité, sidérurgie (charbon à coke), cimenteries.",
    origine: { producteurs: "EIA · 2025", exportateurs: "EIA · 2025" },
    resume: "Le charbon a atteint un record de production en 2025, porté par la Chine, l’Inde et l’Indonésie, et reste la première source d’électricité mondiale (≈ 35 %). Son déclin est engagé en Europe et aux États-Unis mais pas en Asie.",
    producteurs: [["CHN", 4440], ["IND", 1006], ["IDN", 790], ["USA", 479], ["RUS", 476], ["AUS", 458], ["ZAF", 237], ["KAZ", 120]],
    exportateurs: [["IDN", 524], ["AUS", 356], ["RUS", 189], ["USA", 84], ["ZAF", 73], ["MNG", 71]],
    unite_export: "Mt",
    reserves: [["USA", 249], ["RUS", 162], ["AUS", 150], ["CHN", 143], ["IND", 111], ["DEU", 36]],
    unite_reserves: "Gt",
    indicateurs: [
      "Charbon thermique Newcastle : ≈ 161 $/t mi-décembre 2026, au plus haut depuis septembre 2023|OilPrice",
      "Part du charbon dans l’électricité mondiale 2023 : ≈ 35 %|Ember",
      "Consommation mondiale 2026 : record attendu à ≈ 8,9 Gt|AIE, Coal 2026"
    ],
    enjeux: [
      "Sécurité d’approvisionnement chinoise|Pékin a relancé autorisations de mines et centrales (≈ 100 GW mis en chantier en 2024) pour sécuriser le réseau face à l’intermittence.|Global Energy Monitor / CREA",
      "Embargo européen|L’UE interdit le charbon russe depuis août 2022 ; la Russie a réorienté ses exportations vers la Chine, l’Inde et la Turquie avec des décotes importantes.|Conseil de l’UE",
      "Charbon métallurgique|Le charbon à coke figure sur la liste des matières premières critiques de l’UE, l’acier restant dépendant des hauts-fourneaux.|Commission européenne (CRMA)"
    ]
  },
  {
    cle: "nucleaire", nom: "Nucléaire", unite: "TWh", production: 2812, annee: 2025,
    usage: "Électricité de base bas-carbone, propulsion navale, isotopes médicaux.",
    origine: { producteurs: "Ember · 2025" },
    resume: "Le nucléaire fournit ≈ 9 % de l’électricité mondiale et connaît un regain politique (engagement de triplement des capacités à la COP28). La Chine concentre près de la moitié des chantiers, tandis que la Russie domine l’export de réacteurs et l’enrichissement.",
    producteurs: [["USA", 785], ["CHN", 488], ["FRA", 392], ["RUS", 219], ["KOR", 185], ["JPN", 94], ["CAN", 85], ["ESP", 54]],
    indicateurs: [
      "≈ 440 réacteurs, ≈ 400 GWe (414 en service effectif selon le WNISR)|WNA / WNISR, fin 2026",
      "≈ 80 réacteurs en construction, dont ≈ 40 en Chine|WNA, décembre 2026",
      "Production française 2023 : 320 TWh, en reprise après la corrosion sous contrainte|EDF / RTE"
    ],
    enjeux: [
      "Dépendance à l’enrichissement russe|Rosatom détient ≈ 40 % des capacités mondiales d’enrichissement ; les États-Unis interdisent l’uranium enrichi russe depuis août 2024 (dérogations jusqu’en 2028).|US Congress / WNA",
      "Zaporijjia|La plus grande centrale d’Europe, occupée depuis mars 2022, est à l’arrêt ; le 25 novembre 2026, elle a basculé sur ses générateurs diesel pour la 28e fois depuis le début de la guerre.|ANS Nuclear Newswire",
      "Petits réacteurs modulaires|Les géants du numérique signent des contrats d’achat avec des développeurs de SMR pour alimenter leurs centres de données.|AIE / annonces industrielles"
    ]
  },
  {
    cle: "hydro", nom: "Hydroélectricité", unite: "TWh", production: 4435, annee: 2025,
    usage: "Électricité renouvelable pilotable, stockage par pompage (STEP), réglage du réseau.",
    origine: { producteurs: "Ember · 2025" },
    resume: "Première source d’électricité bas-carbone (≈ 14 % du mix mondial), l’hydroélectricité a atteint un record de production en 2025, mais sa part du mix est au plus bas et les sécheresses la font reculer région par région. Les grands barrages transfrontaliers sont des leviers de pression géopolitique.",
    producteurs: [["CHN", 1397], ["BRA", 389], ["CAN", 345], ["USA", 242], ["RUS", 200], ["IND", 178], ["NOR", 145], ["VNM", 102]],
    indicateurs: [
      "Production 2025 : record de 4 437 TWh, soit 14 % de l’électricité mondiale|Ember, Global Electricity Review 2026",
      "Capacité installée mondiale fin 2025 : 1 469 GW, dont plus de 200 GW de pompage-turbinage|IHA, 2026 World Hydropower Outlook"
    ],
    enjeux: [
      "Grand barrage de la Renaissance (GERD)|Inauguré en septembre 2025, l’ouvrage éthiopien de 5,15 GW alimente le contentieux avec l’Égypte et le Soudan sur le Nil.|Gouvernement éthiopien / Reuters",
      "Barrage de Medog (Yarlung Tsangpo)|La Chine a lancé en juillet 2025 un projet de ≈ 60 GW en amont du Brahmapoutre, source d’inquiétude pour l’Inde et le Bangladesh.|Xinhua / Reuters",
      "Kakhovka|La destruction du barrage ukrainien en juin 2023 a privé la centrale de Zaporijjia de son réservoir de refroidissement principal.|AIEA"
    ]
  },
  {
    cle: "eolien", nom: "Éolien", unite: "TWh", production: 2713, annee: 2025,
    usage: "Électricité renouvelable, à terre et en mer.",
    origine: { producteurs: "Ember · 2025" },
    resume: "L’éolien produit ≈ 8,5 % de l’électricité mondiale (2025), avec une croissance tirée par la Chine. Le segment offshore occidental traverse une crise de coûts, tandis que les turbiniers chinois gagnent l’export.",
    producteurs: [["CHN", 1135], ["USA", 464], ["DEU", 136], ["BRA", 118], ["IND", 104], ["GBR", 86], ["ESP", 59], ["CAN", 51]],
    indicateurs: [
      "Capacité raccordée en 2025 : record de 165 GW, dont 120,5 GW en Chine|GWEC, Global Wind Report 2026",
      "Part de la Chine dans la fabrication de nacelles : ≈ 60 %|AIE"
    ],
    enjeux: [
      "Crise de l’offshore|Ørsted a abandonné Ocean Wind 1 et 2 (2023) ; l’administration américaine a bloqué cinq chantiers fin 2025, qui ont repris après des décisions de justice début 2026.|Ørsted / Environmental Defense Fund",
      "Dépendance aux aimants|Les aimants permanents NdFeB des turbines à entraînement direct dépendent à > 90 % de la Chine.|AIE, Global Critical Minerals Outlook 2024",
      "Enquête anti-subventions de l’UE|Ouverte en 2024 sur des turbiniers chinois, l’enquête sur les subventions étrangères est passée en phase approfondie contre Goldwind en février 2026.|Commission européenne / WindEurope"
    ]
  },
  {
    cle: "solaire", nom: "Solaire photovoltaïque", unite: "TWh", production: 2779, annee: 2025,
    usage: "Électricité renouvelable : centrales au sol, toitures, autoconsommation.",
    origine: { producteurs: "Ember · 2025" },
    resume: "Source d’électricité à la croissance la plus rapide de l’histoire, le solaire a fourni 8,7 % de l’électricité mondiale en 2025. La chaîne de valeur (polysilicium, plaquettes, cellules) est contrôlée à plus de 80 % par la Chine.",
    producteurs: [["CHN", 1175], ["USA", 389], ["IND", 196], ["JPN", 101], ["DEU", 90], ["BRA", 89], ["ESP", 63], ["AUS", 56]],
    indicateurs: [
      "Capacité ajoutée 2025 : 664 GW, dont 382 GW en Chine|SolarPower Europe, juin 2026",
      "Prix des modules : ≈ 0,12 $/W en 2025, en hausse de 10 à 30 % en 2026|IRENA / AIE, Renewables 2026",
      "Part chinoise dans le polysilicium : ≈ 93 %|AIE"
    ],
    enjeux: [
      "Surcapacités chinoises|La capacité de fabrication dépasse 1 000 GW/an pour une demande ≈ 600 GW, provoquant une guerre des prix et des faillites en Chine et en Europe.|AIE / Bernreuter Research",
      "Travail forcé au Xinjiang|L’UFLPA américaine (2022) et le règlement européen sur le travail forcé (2024) ciblent le polysilicium du Xinjiang.|CBP / Conseil de l’UE",
      "Droits de douane|Les États-Unis ont relevé les droits sur les cellules chinoises (50 %) et imposé des droits antidumping sur l’Asie du Sud-Est (2025) ; depuis le 4 décembre 2026 s’ajoutent un droit de 15 % et des prix minimaux d’importation (0,38 $/W pour les modules).|USTR / Maison-Blanche"
    ]
  },
  {
    cle: "hydrogene", nom: "Hydrogène", unite: "Mt", production: 97, annee: 2023,
    usage: "Raffinage pétrolier, synthèse d’ammoniac et de méthanol ; demain, acier et transport lourd.",
    resume: "L’hydrogène est encore produit à plus de 99 % à partir de gaz et de charbon, pour le raffinage et l’ammoniac. L’hydrogène bas-carbone (< 1 Mt) peine à passer à l’échelle faute de demande et de financements.",
    producteurs: [["CHN", 29], ["USA", 10], ["IND", 8], ["RUS", 5], ["SAU", 4], ["IRN", 4], ["DEU", 2], ["JPN", 2]],
    indicateurs: [
      "Production à faibles émissions 2025 : ≈ 1 Mt (≈ 1 %)|AIE, Global Hydrogen Review 2026",
      "Capacité d’électrolyse installée fin 2025 : > 4 GW|AIE, Global Hydrogen Review 2026"
    ],
    enjeux: [
      "Annulations de projets|De nombreux projets d’hydrogène vert ont été gelés en 2024-2025 (coûts, absence de contrats d’achat), notamment en Australie et en Europe.|AIE / Hydrogen Insights",
      "Électrolyseurs chinois|La Chine concentre près de 70 % de la capacité mondiale de fabrication d’électrolyseurs, à des coûts environ deux à trois fois inférieurs.|AIE, octobre 2026",
      "Projets phares|NEOM Green Hydrogen (Arabie saoudite, 2,2 GW) est construit et en phase d’essais, avec une exploitation commerciale visée en 2027 ; les corridors H2Med et SoutH2 structurent les importations européennes.|ACWA Power / Commission européenne"
    ]
  },
  {
    cle: "bioenergie", nom: "Bioénergie", unite: "EJ", production: 52, annee: 2024,
    usage: "Chauffage et cuisson (biomasse), biocarburants, biogaz, électricité.",
    origine: { producteurs: "ONU, Energy Statistics · 2024" },
    resume: "La bioénergie (bois, déchets, biocarburants, biogaz) représente ≈ 9 % de l’énergie primaire, dont près de la moitié en usage traditionnel de la biomasse dans les pays en développement. Les biocarburants liquides sont dominés par les États-Unis et le Brésil.",
    producteurs: [["IND", 8.9], ["CHN", 5.2], ["BRA", 4.2], ["USA", 4], ["ETH", 1.9], ["NGA", 1.4], ["COD", 1.3], ["IDN", 1.3]],
    indicateurs: [
      "Production de biocarburants liquides 2025 : ≈ 5,1 EJ (États-Unis ≈ 36 %, Brésil ≈ 22 %, Indonésie ≈ 10 %)|Energy Institute via Our World in Data",
      "Biomasse traditionnelle : ≈ 25 EJ, principalement en Afrique subsaharienne et en Asie|AIE"
    ],
    enjeux: [
      "Carburants aériens durables|Le règlement ReFuelEU Aviation impose 2 % de SAF en 2025 et 6 % en 2030, tendant le marché des huiles usagées ; 2,79 % ont été livrés en 2025.|Commission européenne",
      "Fraude sur les huiles usagées|Des soupçons de biodiesel chinois étiqueté « avancé » ont conduit l’UE à imposer des droits antidumping (2024).|Commission européenne",
      "Mandats d’éthanol|L’Inde a atteint 20 % d’éthanol dans l’essence en 2025 (E20), soutenant sa sécurité d’approvisionnement.|Gouvernement indien (MoPNG)"
    ]
  },
  {
    cle: "electricite", nom: "Électricité et interconnexions", unite: "TWh", production: 31772, annee: 2025,
    usage: "Échanges transfrontaliers par interconnexions : équilibrage des réseaux, sécurité d’approvisionnement.",
    origine: { producteurs: "Ember / Energy Institute (via OWID) · 2025", exportateurs: "Ember / Energy Institute (via OWID) · 2024" },
    resume: "La production mondiale d’électricité a atteint ≈ 31 800 TWh en 2025, dont un tiers en Chine, et sa demande croît plus vite que celle de l’énergie (climatisation, véhicules électriques, centres de données). Les interconnexions et les câbles sous-marins sont devenus des infrastructures stratégiques, exposées au sabotage comme aux pannes en cascade.",
    producteurs: [["CHN", 10583], ["USA", 4520], ["IND", 2082], ["RUS", 1193], ["JPN", 1030], ["BRA", 751], ["CAN", 652], ["KOR", 625]],
    exportateurs: [["FRA", 90], ["LAO", 37], ["SWE", 33], ["NOR", 18], ["CHN", 17], ["RUS", 16]],
    unite_export: "TWh",
    indicateurs: [
      "Production mondiale 2025 : ≈ 31 800 TWh (+ 2,7 % sur un an)|Ember",
      "Solde exportateur record de la France : 92,3 TWh en 2025|RTE, Bilan électrique 2025",
      "Objectif d’interconnexion de l’UE : 15 % de la capacité de production de chaque État membre d’ici 2030|Commission européenne"
    ],
    enjeux: [
      "Câbles de la Baltique|Le 25 décembre 2024, l’interconnexion Estlink 2 (658 MW) entre la Finlande et l’Estonie a été sectionnée ; la police finlandaise a arraisonné l’Eagle S, pétrolier lié à la flotte fantôme russe, soupçonné d’avoir traîné son ancre.|Fingrid / police finlandaise",
      "Désynchronisation balte|Les 8 et 9 février 2025, l’Estonie, la Lettonie et la Lituanie ont quitté le réseau BRELL piloté depuis Moscou pour se synchroniser avec le réseau continental européen.|ENTSO-E / Elering, AST, Litgrid",
      "Panne ibérique|Le 28 avril 2025, l’Espagne et le Portugal ont été entièrement privés d’électricité ; le rapport final d’ENTSO-E (mars 2026) impute la panne à une cascade de déconnexions provoquée par des surtensions, sans cause unique.|ENTSO-E",
      "Centres de données|Leur consommation (≈ 415 TWh en 2024, ≈ 1,5 % de l’électricité mondiale) pourrait plus que doubler d’ici 2030 (≈ 945 TWh) sous l’effet de l’intelligence artificielle.|AIE, Energy and AI (2025)"
    ]
  },
  {
    cle: "raffines", nom: "Produits raffinés", unite: "Mb/j", production: 91.2, annee: 2024,
    usage: "Carburants (essence, gazole, kérosène), fioul, naphta pour la pétrochimie, bitume.",
    origine: { producteurs: "ONU, Energy Statistics · 2024", exportateurs: "ONU, Energy Statistics · 2024" },
    resume: "Les raffineries transforment le brut en gazole, essence, kérosène et fioul : c’est à ce maillon que se forment les prix payés par les consommateurs. Les nouvelles capacités se concentrent en Asie, au Moyen-Orient et en Afrique, tandis que l’Europe ferme des sites et que les sanctions contre la Russie ont redessiné les flux de gazole.",
    producteurs: [["CHN", 18.9], ["USA", 16.8], ["IND", 5.8], ["RUS", 5.4], ["KOR", 3.4], ["SAU", 2.8], ["JPN", 2.4], ["IRN", 2.3]],
    exportateurs: [["USA", 4.2], ["RUS", 2], ["KWT", 1.1], ["SAU", 1.1], ["IRN", 0.9], ["ARE", 0.6]],
    unite_export: "Mb/j",
    indicateurs: [
      "Brut traité par les raffineries en 2025 : 83,1 Mb/j pour une capacité de 103,8 Mb/j (≈ 80 %) ; la production en tête de page, plus élevée, compte les produits sortis des raffineries (gains de volume et autres charges inclus)|Energy Institute, Statistical Review 2026 / ONU",
      "Exportations nettes de produits 2025 : ≈ 4,7 Mb/j pour les États-Unis ; ≈ 2,4 Mb/j estimés pour la Russie, qui ne déclare plus ses données|JODI / AIE, Oil Market Report"
    ],
    enjeux: [
      "Embargo européen sur les produits russes|Depuis le 5 février 2023, l’UE interdit les importations de produits raffinés russes, complétées par un plafond de prix du G7 (100 $/b pour le gazole, 45 $/b pour le fioul).|Conseil de l’UE",
      "« Blanchiment » du brut russe|Depuis le 21 janvier 2026, l’UE interdit les produits raffinés dans des pays tiers (Inde, Turquie…) à partir de brut russe, hors pays partenaires et exportateurs nets de brut ; la raffinerie indienne de Nayara (49 % Rosneft) est sanctionnée depuis juillet 2025.|Conseil de l’UE (18e paquet)",
      "Frappes ukrainiennes sur les raffineries|Début décembre 2026, les raffineries russes ne traitaient plus que ≈ 3,3 Mb/j de brut, environ la moitié de leur capacité ; Moscou limite ses exportations de carburants.|OilPrice, citant Reuters / EIA",
      "Fermetures européennes et mégaraffineries|L’Europe ferme des sites (Grangemouth, en Écosse, a cessé de raffiner en 2025) tandis que Dangote (Nigeria, 650 000 b/j, démarrée en 2024) et Jamnagar (Inde, ≈ 1,4 Mb/j, premier complexe mondial) redessinent les flux d’essence et de gazole.|Petroineos / Dangote / Reliance"
    ]
  },
  {
    cle: "geothermie", nom: "Géothermie", unite: "TWh", production: 97.7, annee: 2024,
    usage: "Électricité de base renouvelable, réseaux de chaleur, chauffage.",
    origine: { producteurs: "IRENA, Renewable Energy Statistics · 2024" },
    resume: "La géothermie ne fournit que ≈ 0,3 % de l’électricité mondiale, mais c’est une source pilotable, disponible en continu, concentrée sur les zones volcaniques et les rifts (ceinture de feu du Pacifique, Rift est-africain, Islande). Les forages de nouvelle génération, issus des techniques du pétrole de schiste, pourraient l’étendre bien au-delà de ces régions.",
    producteurs: [["USA", 18.5], ["IDN", 16.8], ["TUR", 11.1], ["PHL", 10.8], ["NZL", 9.3], ["ISL", 6], ["KEN", 5.9], ["ITA", 5.7]],
    indicateurs: [
      "Capacité installée mondiale fin 2025 : ≈ 16 GW (+ 0,3 GW sur l’année)|IRENA, Renewable Capacity Statistics 2026",
      "Production 2024 : ≈ 88 TWh, ≈ 0,3 % de l’électricité mondiale (périmètre d’Ember, « autres renouvelables » ; l’IRENA, utilisée en tête de fiche, compte 97,7 TWh)|Ember"
    ],
    enjeux: [
      "Géothermie de nouvelle génération|Fervo Energy a raccordé en septembre 2026 la première tranche de 33 MW de Cape Station (Utah), premier site de géothermie stimulée à l’échelle industrielle ; ≈ 400 MW supplémentaires sont prévus en 2028.|Fervo Energy",
      "Kenya et Rift est-africain|La géothermie (champ d’Olkaria) fournit ≈ 45 % de l’électricité kényane en 2024, faisant du pays le premier producteur africain.|Ember / KenGen",
      "Indonésie et Philippines|Situés sur la ceinture de feu du Pacifique, les deux pays ont été en 2025 les premiers contributeurs aux ajouts de capacité géothermique mondiaux (≈ 0,1 GW chacun).|IRENA",
      "Chaleur|En Islande, ≈ 90 % des logements sont chauffés par la géothermie ; l’AIE estime que la géothermie de nouvelle génération pourrait couvrir jusqu’à 15 % de la croissance de la demande mondiale d’électricité d’ici 2050.|Orkustofnun / AIE, The Future of Geothermal Energy (2024)"
    ]
  },
  {
    cle: "stockage", nom: "Stockage par batteries", unite: "GW", production: 301.7, annee: 2025,
    usage: "Équilibrage du réseau, lissage du solaire et de l’éolien, réserve de capacité.",
    resume: "La capacité mondiale de stockage stationnaire par batteries a bondi de ≈ 66 % en 2025, pour dépasser 300 GW, dont près de la moitié en Chine. Indispensables à l’intégration du solaire et de l’éolien, ces batteries reposent presque entièrement sur des cellules lithium-fer-phosphate (LFP) chinoises.",
    producteurs: [["CHN", 144.1], ["USA", 56.6], ["DEU", 17.5], ["AUS", 12.6], ["ITA", 9.2], ["GBR", 9]],
    indicateurs: [
      "Capacité mondiale fin 2025 : ≈ 302 GW, contre 182 GW fin 2024 (stockage chez les particuliers inclus)|Energy Institute, Statistical Review 2026",
      "Livraisons mondiales de cellules de stockage 2025 : ≈ 612 GWh (+ 95 %)|InfoLink",
      "Chine : objectif de plus de 180 GW de stockage « nouveau type » en 2027|NDRC / NEA (septembre 2025)"
    ],
    enjeux: [
      "Domination chinoise des cellules LFP|Les dix premiers fournisseurs de cellules de stockage, tous chinois, ont livré ≈ 90 % des cellules en 2025 ; CATL reste en tête (≈ 20 %), devant Hithium et EVE.|Benchmark Mineral Intelligence",
      "Droits de douane américains|Les droits « section 301 » sur les batteries lithium-ion chinoises hors véhicules sont passés de 7,5 % à 25 % au 1er janvier 2026 ; la loi budgétaire de juillet 2025 prive de crédits d’impôt les projets dépendant d’« entités étrangères préoccupantes » ; une enquête de sécurité nationale sur les batteries importées est ouverte depuis le 3 novembre 2026.|USTR / Congrès américain",
      "Stabilité des réseaux|Capables de réagir en quelques millisecondes, les batteries fournissent réserve de fréquence et report de la production solaire vers la pointe du soir ; la réserve de Hornsdale (Australie-Méridionale, 2017) a démontré ce rôle, devenu central pour les gestionnaires de réseau.|AEMO / AIE",
      "Risque d’incendie|Le 16 janvier 2025, un incendie a détruit une grande partie du site de batteries de Moss Landing (Californie, 300 MW, Vistra), relançant le débat sur la sécurité des grandes installations.|Vistra / comté de Monterey"
    ]
  },
  {
    cle: "ammoniac", nom: "Ammoniac", unite: "Mt", production: 160, annee: 2025,
    usage: "Engrais azotés, explosifs, chimie ; vecteur d’hydrogène et carburant maritime envisagés.",
    origine: { producteurs: "USGS MCS 2026 · 2025" },
    resume: "Fabriqué à partir de gaz naturel (ou de charbon en Chine) par le procédé Haber-Bosch, l’ammoniac est la base de presque tous les engrais azotés : ≈ 70 % de la production sert à l’agriculture. Il est aussi envisagé comme vecteur d’hydrogène et carburant maritime bas-carbone.",
    producteurs: [["CHN", 49], ["IND", 15], ["RUS", 15], ["USA", 14], ["IDN", 6], ["SAU", 5.2], ["IRN", 4.8], ["EGY", 4]],
    indicateurs: [
      "Convention : millions de tonnes d’azote contenu ; 160 Mt N en 2025 ≈ 195 Mt d’ammoniac (NH₃)|USGS, Mineral Commodity Summaries 2026",
      "Prix moyen 2025 FOB golfe du Mexique : ≈ 450 $ par tonne courte|USGS / Green Markets",
      "Part du gaz dans les coûts variables de production de l’UE : jusqu’à 90 % (été 2022)|Commission européenne"
    ],
    enjeux: [
      "Dépendance au gaz|En août 2022, au pic des prix du gaz, l’industrie européenne a arrêté ≈ 70 % de ses capacités de production d’ammoniac, compensées par des importations.|Commission européenne / Fertilizers Europe",
      "Engrais russes et biélorusses|Depuis le 1er juillet 2025, l’UE taxe progressivement les engrais azotés russes et biélorusses (40 €/t, jusqu’à 315 €/t à partir de juillet 2028), qui représentaient ≈ un tiers de ses importations en 2024.|Règlement (UE) 2025/1227",
      "MACF (CBAM)|Depuis le 1er janvier 2026, la phase définitive du mécanisme d’ajustement carbone aux frontières s’applique à l’ammoniac et aux engrais azotés : les importateurs devront acheter des certificats pour les émissions incorporées.|Commission européenne",
      "Vecteur d’hydrogène et carburant maritime|JERA a testé en 2024 la co-combustion de 20 % d’ammoniac dans la centrale à charbon de Hekinan (Japon) ; le cadre « zéro émission nette » de l’OMI, qui favoriserait l’ammoniac maritime, a été reporté en octobre 2025 et n’est toujours pas adopté fin 2026.|JERA / OMI"
    ]
  }
];

/* 2. Matériaux critiques de la transition et de l'énergie */
const MATERIAUX = [
  {
    cle: "lithium", nom: "Lithium", symbole: "Li", usage: "Batteries lithium-ion (cathodes, électrolytes).",
    resume: "Métal le plus léger, le lithium est le cœur chimique des batteries lithium-ion, dont la demande est tirée par les véhicules électriques et le stockage stationnaire. L’extraction se partage entre les roches dures australiennes et les saumures du « triangle du lithium » (Chili, Argentine, Bolivie), mais la conversion en carbonate et en hydroxyde de qualité batterie reste majoritairement chinoise.",
    unite: "kt", production: 290, annee: 2025,
    origine: { extraction: "USGS MCS 2026 · 2025", reserves: "USGS MCS 2026", raffinage: "AIE GCMO 2026 · 2025" },
    extraction: [["AUS", 32], ["CHN", 21], ["CHL", 19], ["ZWE", 10], ["ARG", 8], ["BRA", 4]],
    raffinage: [["CHN", 74], ["CHL", 16], ["ARG", 5], ["AUS", 2], ["DEU", 1]],
    reserves: [["CHL", 25], ["AUS", 23], ["CHN", 12], ["USA", 12], ["ARG", 12]],
    hhi_risque: 4,
    enjeux: [
      "Effondrement des prix|Le carbonate de lithium chinois est passé de ≈ 80 000 $/t fin 2022 à ≈ 13 000 $/t fin 2023, entraînant suspensions de mines en Australie.|Benchmark Mineral Intelligence / Fastmarkets",
      "Nationalisme des ressources|Le Chili impose un contrôle public via l’alliance Codelco-SQM (2024) ; le Zimbabwe interdit l’export de minerai brut depuis 2022.|Gouvernement du Chili / Zimbabwe",
      "Raffinage chinois|Malgré la diversification minière, ≈ 65 % de la transformation chimique reste en Chine.|AIE, Global Critical Minerals Outlook 2024"
    ]
  },
  {
    cle: "cobalt", nom: "Cobalt", symbole: "Co", usage: "Cathodes NMC/NCA, superalliages aéronautiques.",
    resume: "Sous-produit du cuivre et du nickel, le cobalt stabilise les cathodes NMC et NCA et entre dans les superalliages des turbines. La République démocratique du Congo domine l’extraction, la Chine le raffinage : toute la chaîne repose sur deux pays, sur fond de travail artisanal et de quotas d’exportation congolais.",
    unite: "kt", production: 310, annee: 2025,
    origine: { extraction: "USGS MCS 2026 · 2025", reserves: "USGS MCS 2026", raffinage: "AIE GCMO 2026 · 2025" },
    extraction: [["COD", 74], ["IDN", 14], ["RUS", 2], ["MDG", 1], ["AUS", 1], ["PHL", 1]],
    raffinage: [["CHN", 76], ["FIN", 9], ["CAN", 3], ["IDN", 3], ["JPN", 2]],
    reserves: [["COD", 50], ["AUS", 14], ["RUS", 7], ["IDN", 6], ["CUB", 4]],
    hhi_risque: 5,
    enjeux: [
      "Embargo congolais|La RDC a suspendu les exportations de cobalt en février 2025 puis instauré des quotas à partir d’octobre 2025, faisant plus que doubler les prix.|ARECOMS (RDC) / Fastmarkets",
      "Mainmise chinoise|CMOC (Tenke Fungurume, Kisanfu) est devenu premier producteur mondial en 2023 ; ≈ 80 % de la production congolaise est contrôlée par des groupes chinois.|CMOC / Benchmark",
      "Montée de l’Indonésie|Le cobalt sous-produit du nickel latéritique (HPAL) fait de l’Indonésie le deuxième producteur mondial.|USGS MCS 2024"
    ]
  },
  {
    cle: "nickel", nom: "Nickel", symbole: "Ni", usage: "Acier inoxydable, cathodes riches en nickel.",
    resume: "Historiquement métal de l’acier inoxydable, le nickel est devenu un enjeu des batteries à haute densité énergétique. L’Indonésie a bouleversé le marché en interdisant l’export de minerai brut en 2020 pour attirer des fonderies, largement financées par des capitaux chinois : l’afflux d’offre a fait chuter les prix et fragilisé les producteurs australiens et néo-calédoniens.",
    unite: "kt", production: 3900, annee: 2025,
    origine: { extraction: "USGS MCS 2026 · 2025", reserves: "USGS MCS 2026", raffinage: "AIE GCMO 2026 · 2025" },
    extraction: [["IDN", 67], ["PHL", 7], ["RUS", 5], ["CAN", 4], ["NCL", 4], ["CHN", 3]],
    raffinage: [["IDN", 45], ["CHN", 31], ["CAN", 3], ["RUS", 3], ["JPN", 3]],
    reserves: [["IDN", 44], ["AUS", 18], ["BRA", 11], ["RUS", 6], ["NCL", 5]],
    hhi_risque: 4,
    enjeux: [
      "Domination indonésienne|L’interdiction d’export de minerai (2020) a attiré ≈ 30 Md$ d’investissements chinois ; l’Indonésie produit désormais environ deux tiers du nickel minier mondial (2 600 kt sur 3 900 kt en 2025, estimation).|USGS, Mineral Commodity Summaries 2026",
      "Surproduction et fermetures|L’effondrement des prix a conduit BHP à suspendre Nickel West (Australie) en octobre 2024.|BHP",
      "Crise calédonienne|Les émeutes de mai 2024 et les pertes des usines (KNS, Prony) menacent la filière néo-calédonienne.|Gouvernement de Nouvelle-Calédonie / Eramet",
      "Précédent du LME|La spéculation de mars 2022 (+250 % en deux jours) a conduit le LME à annuler des transactions et suspendre le marché.|LME"
    ]
  },
  {
    cle: "cuivre", nom: "Cuivre", symbole: "Cu", usage: "Réseaux électriques, moteurs, câbles, électronique.",
    resume: "Métal de l’électrification, le cuivre équipe réseaux, moteurs, éoliennes et véhicules électriques. L’extraction est relativement diversifiée, emmenée par le Chili, la RDC et le Pérou, mais près de la moitié de l’affinage est réalisée en Chine. La baisse des teneurs et la longueur des projets miniers, souvent plus de dix ans, font craindre un déficit d’offre.",
    unite: "kt", production: 23000, annee: 2025,
    origine: { extraction: "USGS MCS 2026 · 2025", reserves: "USGS MCS 2026", raffinage: "AIE GCMO 2026 · 2025" },
    extraction: [["CHL", 23], ["COD", 14], ["PER", 12], ["CHN", 8], ["RUS", 6], ["USA", 4]],
    raffinage: [["CHN", 47], ["COD", 10], ["CHL", 6], ["JPN", 5], ["RUS", 4]],
    reserves: [["CHL", 18], ["AUS", 10], ["PER", 9], ["COD", 8], ["RUS", 8]],
    hhi_risque: 3,
    enjeux: [
      "Déficit structurel|La demande liée aux réseaux et aux véhicules électriques pourrait dépasser l’offre minière de ≈ 30 % d’ici 2035 sans nouveaux projets.|AIE, Global Critical Minerals Outlook 2024",
      "Chocs d’offre|Fermeture de Cobre Panamá (novembre 2023, ≈ 1,5 % de l’offre mondiale) et coulée de boue à Grasberg (septembre 2025, force majeure).|First Quantum / Freeport-McMoRan",
      "Droits de douane américains|Les États-Unis appliquent depuis août 2025 un droit de 50 % sur les demi-produits en cuivre (section 232).|Maison Blanche"
    ]
  },
  {
    cle: "graphite", nom: "Graphite", symbole: "C", usage: "Anodes de batteries, réfractaires, électrodes.",
    resume: "Le graphite constitue l’essentiel de l’anode des batteries lithium-ion, qu’il soit naturel (extrait) ou synthétique (issu du coke de pétrole). La Chine domine l’extraction et plus encore la purification en graphite de qualité batterie ; elle soumet ces produits à licence d’exportation depuis décembre 2023.",
    unite: "kt", production: 1800, annee: 2025,
    origine: { extraction: "USGS MCS 2026 · 2025", reserves: "USGS MCS 2026", raffinage: "AIE GCMO 2026 · 2025" },
    extraction: [["CHN", 78], ["MDG", 4], ["TZA", 4], ["BRA", 4], ["MOZ", 3], ["RUS", 1]],
    raffinage: [["CHN", 94], ["JPN", 3], ["USA", 1]],
    reserves: [["CHN", 32], ["BRA", 24], ["MDG", 9], ["MOZ", 8], ["TZA", 6]],
    hhi_risque: 5,
    enjeux: [
      "Licences d’exportation|Depuis décembre 2023, la Chine soumet à licence le graphite naturel et synthétique ; les exportations vers les États-Unis sont interdites (décembre 2024, suspendu fin 2025).|MOFCOM",
      "Droits antidumping|Washington a imposé en 2025 des droits préliminaires de ≈ 93 % sur les matériaux d’anode chinois.|US Department of Commerce",
      "Alternatives africaines|Balama (Mozambique) et les projets malgaches restent exposés à l’instabilité et à la dépendance au traitement chinois.|Syrah Resources / AIE"
    ]
  },
  {
    cle: "terres-rares", nom: "Terres rares", symbole: "REE", usage: "Aimants permanents NdFeB (éolien, moteurs électriques, défense).",
    resume: "Les terres rares regroupent dix-sept éléments, dont le néodyme, le praséodyme, le dysprosium et le terbium, indispensables aux aimants permanents des moteurs électriques, des éoliennes et des systèmes de défense. La Chine contrôle l’essentiel de la séparation et de la fabrication d’aimants, et a renforcé ses contrôles à l’exportation en 2025.",
    unite: "kt", production: 390, annee: 2025,
    origine: { extraction: "USGS MCS 2026 · 2025", reserves: "USGS MCS 2026", raffinage: "AIE GCMO 2026 · 2025" },
    extraction: [["CHN", 69], ["USA", 13], ["AUS", 7], ["MMR", 6], ["THA", 1], ["IND", 1]],
    raffinage: [["CHN", 84], ["USA", 5], ["MYS", 5], ["VNM", 1]],
    reserves: [["CHN", 52], ["BRA", 25], ["AUS", 7], ["RUS", 4], ["VNM", 4]],
    hhi_risque: 5,
    enjeux: [
      "Contrôles d’avril et octobre 2025|Pékin a soumis à licence sept terres rares lourdes et les aimants (avril), puis étendu les contrôles à portée extraterritoriale (octobre), suspendus un an après l’accord sino-américain de novembre 2025.|MOFCOM",
      "Interdiction technologique|Depuis décembre 2023, la Chine interdit l’export des technologies d’extraction et de séparation.|MOFCOM",
      "Réponse américaine|Le Pentagone est devenu premier actionnaire de MP Materials (juillet 2025) avec un prix plancher pour le NdPr.|US DoD / MP Materials",
      "Birmanie|Les mines d’Etat Kachin, sous contrôle de la KIA depuis 2024, fournissent l’essentiel des terres rares lourdes importées par la Chine.|Global Witness / Reuters"
    ]
  },
  {
    cle: "gallium", nom: "Gallium", symbole: "Ga", usage: "Semi-conducteurs GaN/GaAs, LED, radars, onduleurs.",
    resume: "Le gallium est récupéré comme sous-produit du raffinage de l’alumine, ce qui explique la domination chinoise, premier producteur d’aluminium. Indispensable aux semi-conducteurs GaN et GaAs (radars, 5G, recharge rapide, LED), il est soumis à licence d’exportation par Pékin depuis août 2023, avant un durcissement visant les États-Unis fin 2024.",
    unite: "t", production: 900, annee: 2025,
    origine: { extraction: "USGS MCS 2026 · 2025" },
    extraction: [["CHN", 99], ["RUS", 1]],
    raffinage: [["CHN", 95], ["JPN", 2], ["SVK", 1], ["USA", 1]],
    hhi_risque: 5,
    enjeux: [
      "Premier contrôle chinois|Le gallium et le germanium sont soumis à licence d’exportation depuis août 2023, première salve de la « guerre des minerais ».|MOFCOM",
      "Interdiction vers les États-Unis|Pékin a interdit les exportations vers les États-Unis en décembre 2024 (suspendu en novembre 2025) ; le prix hors Chine a plus que doublé.|MOFCOM / Fastmarkets",
      "Relance occidentale|Projets de récupération à partir de l’alumine (Rio Tinto au Québec, Metlen en Grèce) pour reconstituer une offre hors Chine.|Rio Tinto / Metlen"
    ]
  },
  {
    cle: "germanium", nom: "Germanium", symbole: "Ge", usage: "Optique infrarouge, fibres optiques, cellules solaires spatiales.",
    resume: "Le germanium provient surtout des résidus de raffinage du zinc et des cendres de charbon. Il sert à l’optique infrarouge (vision nocturne, guidage), aux fibres optiques et aux cellules solaires des satellites. Comme le gallium, il est soumis à licence d’exportation chinoise depuis août 2023 ; la Belgique et le Canada en raffinent une partie hors de Chine.",
    unite: "t", production: 150, annee: 2024,
    origine: { extraction: "World Mining Data · 2024" },
    extraction: [["CHN", 93], ["RUS", 3], ["JPN", 1], ["USA", 1], ["COD", 1]],
    raffinage: [["CHN", 68], ["BEL", 8], ["CAN", 5], ["RUS", 5]],
    hhi_risque: 5,
    enjeux: [
      "Contrôles chinois|Soumis à licence depuis août 2023 puis interdit à l’export vers les États-Unis (décembre 2024), le germanium a vu son prix européen doubler.|MOFCOM / Fastmarkets",
      "Usage militaire|Indispensable aux optiques de vision nocturne et aux satellites, le germanium figure parmi les priorités des stocks stratégiques de l’OTAN.|OTAN / DLA",
      "Sous-produit du zinc|L’offre hors Chine dépend des fonderies de zinc (Teck à Trail) et du recyclage (Umicore).|USGS MCS 2024"
    ]
  },
  {
    cle: "uranium", nom: "Uranium", symbole: "U", usage: "Combustible des réacteurs nucléaires.",
    resume: "Combustible des réacteurs nucléaires, l’uranium est extrait principalement au Kazakhstan, au Canada et en Namibie. Le maillon critique se situe en aval : la conversion et surtout l’enrichissement, où la Russie détient la plus grande part des capacités mondiales, ce qui pousse les États-Unis et l’Europe à relancer leurs propres usines.",
    unite: "ktU", production: 62, annee: 2024,
    origine: { extraction: "BGS via Our World in Data · 2024" },
    extraction: [["KAZ", 37], ["CAN", 26], ["NAM", 12], ["AUS", 9], ["UZB", 6], ["RUS", 4]],
    raffinage: [["RUS", 44], ["CHN", 15], ["FRA", 12], ["NLD", 9]],
    reserves: [["AUS", 28], ["KAZ", 13], ["CAN", 10], ["RUS", 8], ["NAM", 8]],
    hhi_risque: 4,
    enjeux: [
      "Niger|Après le coup d’État de juillet 2023, la junte a retiré le permis d’Imouraren puis nationalisé la Somaïr (juin 2025), évinçant Orano.|Orano / gouvernement nigérien",
      "Enrichissement|La Russie (≈ 44 % des capacités) a restreint ses exportations vers les États-Unis en novembre 2024 en riposte à l’interdiction américaine.|WNA / Rosatom",
      "Tensions sur le spot|Le prix spot a dépassé 100 $/lb en janvier 2024, son plus haut depuis 2007, avant de refluer ; Kazatomprom a abaissé ses objectifs 2025.|UxC / Kazatomprom"
    ]
  },
  {
    cle: "manganese", nom: "Manganèse", symbole: "Mn", usage: "Acier, cathodes LMFP/NMC (sulfate de haute pureté).",
    resume: "Le manganèse est d’abord un métal de la sidérurgie, qui désoxyde et durcit l’acier ; une petite fraction, transformée en sulfate de haute pureté, entre dans les cathodes de batteries. Le minerai vient surtout d’Afrique du Sud, du Gabon et d’Australie, mais la transformation en sulfate est presque entièrement réalisée en Chine.",
    unite: "kt", production: 20000, annee: 2025,
    origine: { extraction: "USGS MCS 2026 · 2025", reserves: "USGS MCS 2026" },
    extraction: [["ZAF", 38], ["GAB", 25], ["GHA", 10], ["AUS", 8], ["BRA", 4], ["IND", 4]],
    raffinage: [["CHN", 95], ["JPN", 2], ["BEL", 1], ["ZAF", 1]],
    reserves: [["AUS", 32], ["ZAF", 31], ["BRA", 17], ["CHN", 14], ["GAB", 3]],
    hhi_risque: 3,
    enjeux: [
      "Cyclone Megan|En mars 2024, le cyclone a stoppé les exportations de GEMCO (South32, Australie, ≈ 10 % de l’offre maritime) jusqu’en 2025, faisant bondir les prix.|South32",
      "Goulot du sulfate|≈ 95 % du sulfate de manganèse de haute pureté pour batteries est produit en Chine.|AIE / Benchmark",
      "Logistique sud-africaine|Les défaillances ferroviaires et portuaires de Transnet limitent les exportations sud-africaines.|Transnet / Minerals Council SA"
    ]
  },
  {
    cle: "silicium", nom: "Silicium (polysilicium)", symbole: "Si", usage: "Cellules photovoltaïques, semi-conducteurs, alliages d’aluminium.",
    resume: "Le polysilicium de haute pureté est la matière première des cellules photovoltaïques et des puces électroniques. La Chine concentre la quasi-totalité de la production de qualité solaire grâce à une électricité bon marché, notamment au Xinjiang, ce qui expose la filière aux restrictions d’importation liées au travail forcé (loi américaine UFLPA).",
    unite: "kt", production: 1500, annee: 2023,
    extraction: [["CHN", 79], ["RUS", 6], ["BRA", 4], ["NOR", 4], ["USA", 3], ["FRA", 2]],
    raffinage: [["CHN", 93], ["DEU", 3], ["MYS", 2], ["USA", 1]],
    hhi_risque: 5,
    enjeux: [
      "Monopole chinois du polysilicium|La Chine produit ≈ 93 % du polysilicium solaire, dont une part importante au Xinjiang.|AIE / Bernreuter Research",
      "Prix sous les coûts|Le polysilicium est tombé sous 5 $/kg en 2024, provoquant pertes massives et projet de consolidation du secteur en Chine (2025).|InfoLink / Bernreuter",
      "Traçabilité|L’UFLPA américaine impose de prouver l’absence de silicium du Xinjiang ; des cargaisons de modules ont été bloquées aux douanes.|US CBP"
    ],
    // Note : extraction = silicium métal / ferrosilicium ; raffinage = polysilicium ; production = polysilicium (≈).
  },
  {
    cle: "platine", nom: "Platine (PGM)", symbole: "Pt", usage: "Catalyseurs automobiles, électrolyseurs PEM, piles à combustible.",
    resume: "Le platine et les autres métaux de son groupe (palladium, rhodium) servent aux pots catalytiques, aux électrolyseurs PEM et aux piles à combustible. L’Afrique du Sud, avec le complexe du Bushveld, et la Russie dominent l’offre, fragilisée par les coupures d’électricité sud-africaines et les sanctions.",
    unite: "t", production: 170, annee: 2025,
    origine: { extraction: "USGS MCS 2026 · 2025", reserves: "USGS MCS 2026" },
    extraction: [["ZAF", 71], ["RUS", 12], ["ZWE", 11], ["CAN", 3], ["USA", 1]],
    raffinage: [["ZAF", 75], ["RUS", 12], ["CAN", 3], ["USA", 2]],
    reserves: [["ZAF", 83], ["RUS", 14], ["ZWE", 2], ["USA", 1]],
    hhi_risque: 4,
    enjeux: [
      "Dépendance sud-africaine|Délestages d’Eskom, grèves et coûts croissants pèsent sur le Bushveld, qui concentre ≈ 90 % des réserves de PGM.|USGS / Minerals Council SA",
      "Palladium russe|Nornickel produit ≈ 40 % du palladium mondial ; le LPPM a suspendu deux affineurs russes de ses listes en avril 2022.|LPPM / Nornickel",
      "Hydrogène|Les électrolyseurs PEM dépendent du platine et surtout de l’iridium, sous-produit rare du platine sud-africain.|AIE, Global Hydrogen Review"
    ]
  },
  {
    cle: "vanadium", nom: "Vanadium", symbole: "V", usage: "Acier haute résistance, batteries à flux redox (VRFB).",
    resume: "Le vanadium renforce les aciers de construction et alimente les batteries à flux redox, adaptées au stockage stationnaire de longue durée. Il est surtout coproduit à partir de laitiers sidérurgiques en Chine et en Russie, alors que l’Australie détient les plus grandes réserves connues.",
    unite: "kt", production: 110, annee: 2025,
    origine: { extraction: "USGS MCS 2026 · 2025", reserves: "USGS MCS 2026" },
    extraction: [["CHN", 72], ["RUS", 19], ["BRA", 5], ["ZAF", 4]],
    raffinage: [["CHN", 67], ["RUS", 19], ["ZAF", 8], ["BRA", 6]],
    reserves: [["AUS", 47], ["CHN", 27], ["RUS", 23], ["ZAF", 2]],
    hhi_risque: 4,
    enjeux: [
      "Concentration sino-russe|Près de 85 % de l’offre provient de Chine et de Russie, essentiellement en coproduit de la sidérurgie.|USGS MCS 2024",
      "Stockage stationnaire|Les batteries à flux vanadium se développent en Chine pour le stockage de réseau de longue durée.|AIE / CNESA",
      "Fragilité des producteurs occidentaux|Bushveld Minerals (Afrique du Sud) a cédé ses actifs en 2024-2025 sous la pression financière.|Bushveld Minerals"
    ]
  },
  {
    cle: "tungstene", nom: "Tungstène", symbole: "W", usage: "Outils de coupe, munitions, électronique, alliages.",
    resume: "Métal au point de fusion le plus élevé, le tungstène est indispensable aux outils de coupe en carbure, aux munitions perforantes et à l’électronique. La Chine assure l’essentiel de l’extraction et de la transformation, et l’a ajouté à ses contrôles à l’exportation en février 2025.",
    unite: "kt", production: 85, annee: 2025,
    origine: { extraction: "USGS MCS 2026 · 2025", reserves: "USGS MCS 2026" },
    extraction: [["CHN", 79], ["VNM", 4], ["KAZ", 3], ["PRK", 2], ["RUS", 2], ["BOL", 2]],
    raffinage: [["CHN", 85], ["VNM", 5], ["AUT", 2], ["DEU", 2]],
    reserves: [["CHN", 53], ["AUS", 12], ["RUS", 9], ["VNM", 4], ["ESP", 1]],
    hhi_risque: 5,
    enjeux: [
      "Contrôles de février 2025|La Chine a soumis à licence le tungstène, le tellure, le bismuth, le molybdène et l’indium ; le prix de l’APT a atteint des records fin 2025.|MOFCOM / Fastmarkets",
      "Défense|Les États-Unis interdiront le tungstène chinois dans les achats de défense à partir de 2027 (DFARS).|US DoD",
      "Nouvelles mines|Sangdong (Corée du Sud, Almonty) devient l’une des plus grandes mines hors Chine à partir de 2025.|Almonty Industries"
    ]
  },
  {
    cle: "antimoine", nom: "Antimoine", symbole: "Sb", usage: "Munitions et amorces, retardateurs de flamme, batteries au plomb, verre solaire.",
    resume: "L’antimoine sert aux retardateurs de flamme, aux munitions et amorces, aux batteries au plomb et au verre photovoltaïque. L’offre est concentrée en Chine, en Russie et au Tadjikistan ; l’interdiction chinoise d’exporter vers les États-Unis, en décembre 2024, a fait flamber les prix.",
    unite: "kt", production: 110, annee: 2025,
    origine: { extraction: "USGS MCS 2026 · 2025", reserves: "USGS MCS 2026" },
    extraction: [["CHN", 36], ["RUS", 29], ["TJK", 20], ["BOL", 5], ["MMR", 4], ["TUR", 3]],
    reserves: [["CHN", 35], ["RUS", 15], ["BOL", 13], ["KGZ", 11], ["MMR", 6]],
    hhi_risque: 5,
    enjeux: [
      "Contrôles chinois|Pékin soumet l’antimoine à licence d’exportation depuis le 15 septembre 2024 et en a interdit l’export vers les États-Unis le 3 décembre 2024 ; cette interdiction est suspendue depuis novembre 2025, prolongée jusqu’au 27 janvier 2027, mais les licences demeurent.|MOFCOM",
      "Flambée puis reflux des prix|L’antimoine de Rotterdam est passé de ≈ 13 400 $/t en avril 2024 à un record de 59 750 $/t à la mi-2025, avant de retomber vers ≈ 18 000 $/t en novembre 2026 avec l’ouverture de fonderies hors de Chine.|Fastmarkets",
      "Relance américaine|Perpetua Resources a lancé en octobre 2025 les premiers travaux de Stibnite (Idaho), future seule mine d’antimoine primaire des États-Unis, soutenue par le Pentagone.|Perpetua Resources / US DoD"
    ]
    // Note : pas de part de raffinage par pays fiable ; la Chine traiterait 60 à 85 % de l’antimoine selon les sources.
  },
  {
    cle: "magnesium", nom: "Magnésium", symbole: "Mg", usage: "Alliages d’aluminium (canettes, automobile), pièces moulées légères, désulfuration de l’acier, production de titane.",
    resume: "Le magnésium, le plus léger des métaux de structure, entre dans les alliages d’aluminium, les pièces moulées automobiles et la production de titane. La Chine produit l’essentiel du métal par le procédé Pidgeon, très émetteur ; les fermetures d’usines de 2021 ont montré la vulnérabilité de l’industrie européenne, sans production propre.",
    unite: "kt", production: 1100, annee: 2025,
    origine: { extraction: "USGS MCS 2026 · 2025", reserves: "USGS MCS 2026" },
    extraction: [["CHN", 86], ["RUS", 5], ["BRA", 2], ["ISR", 2], ["TUR", 1], ["KAZ", 1]],
    reserves: [["RUS", 29], ["SVK", 15], ["CHN", 9], ["AUS", 4], ["GRC", 4]],
    hhi_risque: 5,
    enjeux: [
      "Monopole chinois|La Chine produit ≈ 86 % du magnésium métal (950 kt sur 1 100 kt en 2025), essentiellement par le procédé Pidgeon, très émetteur, dans le Shaanxi (Yulin, Fugu).|USGS, Mineral Commodity Summaries 2026",
      "Précédent de 2021|Le rationnement électrique de Yulin (septembre 2021) a fermé 35 fonderies et fait plus que doubler les prix ; l’Europe, sans production depuis 2001 et dépendante à ≈ 95 % de la Chine, a frôlé la rupture.|European Aluminium / Argus",
      "Faillite américaine|US Magnesium (Utah), seul producteur primaire nord-américain, s’est placé en faillite (chapitre 11) le 10 septembre 2025.|US Magnesium / tribunal du Delaware"
    ]
    // Note : production et extraction = magnésium métal (fonderies) ; pas de réserves, la dolomie et les saumures étant quasi illimitées.
  },
  {
    cle: "aluminium", nom: "Aluminium (bauxite)", symbole: "Al", usage: "Lignes électriques, allègement automobile et aéronautique, emballages, cadres photovoltaïques.",
    resume: "Deuxième métal le plus utilisé après l’acier, l’aluminium allège véhicules et avions et remplace le cuivre dans les lignes électriques. La bauxite vient surtout de Guinée et d’Australie, mais l’électrolyse, très gourmande en électricité, est réalisée pour plus de la moitié en Chine : le prix de l’énergie dessine la carte de la production.",
    unite: "kt", production: 440000, annee: 2025,
    origine: { extraction: "USGS MCS 2026 · 2025", reserves: "USGS MCS 2026", raffinage: "USGS MCS 2026 · 2025" },
    extraction: [["GIN", 34], ["AUS", 22], ["CHN", 20], ["BRA", 8], ["IND", 6], ["IDN", 2]],
    raffinage: [["CHN", 61], ["IND", 6], ["RUS", 5], ["CAN", 4], ["ARE", 4]],
    reserves: [["GIN", 26], ["AUS", 13], ["VNM", 11], ["IDN", 10], ["JAM", 7]],
    hhi_risque: 3,
    enjeux: [
      "Sanctions sur l’aluminium russe|Depuis le 13 avril 2024, le LME et le CME refusent le métal russe produit après cette date (sanctions américaines et britanniques) ; l’UE a interdit l’aluminium primaire russe avec une transition de 12 mois (février 2025).|LME / Conseil de l’UE",
      "Nationalisme minier guinéen|La junte a retiré en août 2025 la concession de GAC (Emirates Global Aluminium, ≈ 2 à 3 % de la bauxite mondiale) au profit d’une société publique, sans indemnisation.|Gouvernement guinéen / EGA",
      "Droits de douane américains|Les droits de la section 232 sur l’aluminium sont passés à 25 % en mars 2025 puis à 50 % le 4 juin 2025.|Maison Blanche",
      "Fonderies et énergie|La Chine plafonne ses capacités à 45 Mt, atteintes en 2025 ; la production primaire, très électro-intensive, se déplace vers l’Inde, le Golfe et les régions à hydroélectricité.|USGS, Mineral Commodity Summaries 2026"
    ]
    // Note : production et extraction = bauxite ; raffinage = aluminium primaire (fonderies, 74 000 kt en 2025).
  },
  {
    cle: "etain", nom: "Étain", symbole: "Sn", usage: "Soudure électronique, fer-blanc, chimie, verre plat.",
    resume: "L’étain est d’abord le métal de la soudure électronique. Sa production est dispersée entre la Chine, l’Indonésie, le Pérou, le Brésil et la RDC, mais souvent fragile : mines artisanales, suspension de l’État Wa au Myanmar en 2023, contrôles des exportations indonésiennes.",
    unite: "kt", production: 290, annee: 2025,
    origine: { extraction: "USGS MCS 2026 · 2025", reserves: "USGS MCS 2026" },
    extraction: [["CHN", 24], ["IDN", 21], ["PER", 11], ["BRA", 10], ["COD", 9], ["BOL", 5]],
    raffinage: [["CHN", 52], ["IDN", 13], ["PER", 8], ["MYS", 4], ["BRA", 4], ["THA", 3]],
    reserves: [["IDN", 23], ["CHN", 20], ["BRA", 12], ["MMR", 12], ["AUS", 10]],
    hhi_risque: 3,
    enjeux: [
      "État Wa (Birmanie)|L’arrêt de la mine de Man Maw en août 2023 (≈ 10 % des concentrés mondiaux) n’est levé que progressivement : nouvelles licences en 2025, exportations vers la Chine en recul de 77 % sur janvier-juillet 2025.|International Tin Association",
      "Bisie et le M23|Alphamin a suspendu la mine de Bisie (RDC, ≈ 6 % de l’offre mondiale) le 13 mars 2025 face à l’avancée du M23, avant de redémarrer le 15 avril.|Alphamin Resources",
      "Scandale PT Timah|L’affaire de corruption de PT Timah (pertes publiques évaluées à 300 000 Md de roupies) a gelé les permis : la production indonésienne d’étain raffiné a chuté de 31 % en 2024, à ≈ 50 kt.|BPKP / International Tin Association"
    ]
    // Note : raffinage = étain raffiné 2024 (ITA).
  },
  {
    cle: "fluorine", nom: "Fluorine (spath fluor)", symbole: "CaF₂", usage: "Acide fluorhydrique : électrolyte LiPF6, gravure des semi-conducteurs, UF6 du nucléaire, gaz réfrigérants, aluminium.",
    resume: "La fluorine, ou spath fluor, est la source de l’acide fluorhydrique, à la base de l’électrolyte LiPF6 des batteries, des gaz de gravure des semi-conducteurs, de l’hexafluorure d’uranium et des réfrigérants. La Chine en est le premier producteur mais est devenue importatrice nette ; le Mexique et la Mongolie complètent l’offre.",
    unite: "kt", production: 10000, annee: 2025,
    origine: { extraction: "USGS MCS 2026 · 2025", reserves: "USGS MCS 2026" },
    extraction: [["CHN", 60], ["MEX", 15], ["MNG", 15], ["ZAF", 4], ["VNM", 2], ["ESP", 1]],
    reserves: [["CHN", 33], ["MEX", 21], ["ZAF", 12], ["MNG", 10], ["VNM", 5]],
    hhi_risque: 4,
    enjeux: [
      "Chine importatrice|Malgré ≈ 60 % de la production mondiale, la Chine est devenue importatrice nette : 1,3 Mt importées en 2024 (+32 %), à ≈ 88 % de Mongolie, et des exportations en baisse de 35 %.|Douanes chinoises",
      "Batteries et puces|La fluorine est la source de l’acide fluorhydrique, indispensable à l’électrolyte LiPF6 des batteries lithium-ion, à la gravure des semi-conducteurs et à la conversion de l’uranium (UF6).|USGS / Commission européenne",
      "Restriction des PFAS|L’ECHA examine depuis février 2023 une restriction universelle des PFAS, qui menace une partie des débouchés des polymères et gaz fluorés en Europe.|ECHA"
    ]
  },
  {
    cle: "titane", nom: "Titane", symbole: "Ti", usage: "Aéronautique et défense (alliages), pigments TiO2, implants médicaux.",
    resume: "Le titane est extrait sous forme d’ilménite et de rutile, dont l’essentiel devient le pigment blanc TiO2 ; une petite part est transformée en éponge métallique pour l’aéronautique et la défense. L’éponge est produite surtout en Chine, au Japon, en Russie et au Kazakhstan, ce qui a poussé les avionneurs occidentaux à réduire leur dépendance au russe VSMPO-Avisma après 2022.",
    unite: "kt", production: 9800, annee: 2025,
    origine: { extraction: "USGS MCS 2026 · 2025", reserves: "USGS MCS 2026", raffinage: "USGS MCS 2026 · 2025" },
    extraction: [["CHN", 33], ["MOZ", 19], ["ZAF", 14], ["AUS", 10], ["NOR", 4], ["SEN", 4]],
    raffinage: [["CHN", 70], ["JPN", 14], ["RUS", 7], ["KAZ", 4], ["SAU", 3]],
    reserves: [["AUS", 38], ["CHN", 20], ["CAN", 9], ["NOR", 7], ["ZAF", 6]],
    hhi_risque: 4,
    enjeux: [
      "VSMPO-Avisma|Le géant russe (groupe Rostec) est sur l’Entity List américaine depuis septembre 2023 mais n’est pas sanctionné par l’UE : avant la guerre, il couvrait plus de la moitié des besoins d’Airbus.|US BIS / Investigate Europe",
      "Éponge chinoise|La Chine produit ≈ 70 % de l’éponge de titane (260 kt sur 370 kt en 2025) ; les États-Unis, sans production, importent la totalité de la leur, surtout du Japon.|USGS, Mineral Commodity Summaries 2026",
      "Ukraine|L’accord minier américano-ukrainien du 30 avril 2025 inclut le titane, dont l’Ukraine détient d’importants gisements.|Département du Trésor américain / gouvernement ukrainien"
    ]
    // Note : extraction et réserves = concentrés d’ilménite et de rutile (teneur en TiO2) ; raffinage = éponge de titane.
  },
  {
    cle: "niobium", nom: "Niobium", symbole: "Nb", usage: "Aciers microalliés HSLA (gazoducs, automobile, construction), superalliages, aimants supraconducteurs (IRM).",
    resume: "Ajouté en très faibles quantités, le niobium rend les aciers plus résistants et plus légers (gazoducs, automobile, ponts). Le marché repose presque entièrement sur la mine brésilienne d’Araxá, exploitée par CBMM : un quasi-monopole, mais stable et ancien.",
    unite: "kt", production: 112, annee: 2025,
    origine: { extraction: "USGS MCS 2026 · 2025", reserves: "USGS MCS 2026" },
    extraction: [["BRA", 93], ["CAN", 5], ["COD", 1]],
    reserves: [["BRA", 66], ["CHN", 30], ["CAN", 3], ["USA", 1]],
    hhi_risque: 4,
    enjeux: [
      "Monopole d’Araxá|Le Brésil assure ≈ 93 % de la production minière (2025) ; CBMM, dont 15 % appartiennent depuis 2011 à un consortium chinois, contrôle à elle seule ≈ 77 % du marché.|USGS MCS 2026 / CBMM",
      "Exemption tarifaire|Le ferroniobium a été exclu de la surtaxe américaine de 40 % sur les produits brésiliens (juillet 2025), faute d’alternative pour les aciéristes.|Maison Blanche",
      "Présence chinoise|CMOC exploite la seconde source brésilienne (Catalão) depuis 2016 ; hors Brésil, seule Niobec (Québec) produit à grande échelle.|CMOC / Magris Resources"
    ]
  },
  {
    cle: "tantale", nom: "Tantale", symbole: "Ta", usage: "Condensateurs électroniques (smartphones, défense), superalliages, implants.",
    resume: "Le tantale permet de fabriquer des condensateurs très compacts pour les smartphones, l’automobile et la défense. Il provient surtout du coltan d’Afrique centrale (RDC, Rwanda), classé « minerai de conflit » : sa traçabilité est encadrée par la loi Dodd-Frank américaine et par le règlement européen appliqué depuis 2021.",
    unite: "kt", production: 2.5, annee: 2025,
    origine: { extraction: "USGS MCS 2026 · 2025" },
    extraction: [["COD", 52], ["RWA", 16], ["NGA", 16], ["BRA", 8], ["CHN", 3], ["AUS", 2]],
    hhi_risque: 4,
    enjeux: [
      "Rubaya et le M23|Depuis la prise de Rubaya par le M23 le 30 avril 2024 (≈ 15 % du tantale mondial), ≈ 120 t de coltan par mois seraient acheminées vers le Rwanda, selon les experts de l’ONU.|ONU, Groupe d’experts sur la RDC (S/2024/969)",
      "Plainte contre Apple|La RDC a déposé en décembre 2024 des plaintes pénales en France et en Belgique contre des filiales d’Apple, accusées d’utiliser des minerais de conflit blanchis via le Rwanda.|Amsterdam & Partners / Apple",
      "Accords de Washington|Signés le 27 juin 2025 puis par les présidents le 4 décembre 2025, ils prévoient une coopération minière sous égide américaine, mais le M23 a relancé son offensive vers Uvira dès décembre.|Département d’État américain / International Crisis Group"
    ]
    // Note : l’USGS ne publie pas de total mondial des réserves de tantale.
  },
  {
    cle: "chrome", nom: "Chrome", symbole: "Cr", usage: "Acier inoxydable (ferrochrome), superalliages, revêtements, réfractaires.",
    resume: "Sous forme de ferrochrome, le chrome est l’élément qui rend l’acier inoxydable. L’Afrique du Sud fournit près de la moitié du minerai, tandis que la Chine, premier producteur d’inox, assure la moitié de la transformation en ferrochrome, une activité très consommatrice d’électricité.",
    unite: "kt", production: 51000, annee: 2025,
    origine: { extraction: "USGS MCS 2026 · 2025", reserves: "USGS MCS 2026" },
    extraction: [["ZAF", 45], ["TUR", 18], ["KAZ", 14], ["IND", 6], ["BRA", 4], ["ZWE", 4]],
    raffinage: [["CHN", 50], ["ZAF", 19], ["KAZ", 11], ["IND", 8]],
    reserves: [["ZAF", 29], ["KAZ", 19], ["ZWE", 12], ["IND", 7], ["FIN", 5]],
    hhi_risque: 3,
    enjeux: [
      "Effondrement du ferrochrome sud-africain|Étranglée par des tarifs d’électricité en hausse de plus de 900 % depuis 2008, l’Afrique du Sud a vu sa production chuter de 3,3 Mt (2024) à 1,6 Mt (2025) ; seules 11 de ses 66 fonderies tournaient en mars 2026.|CRU via Merafe / Minerals Council SA",
      "Minerai exporté vers la Chine|La Chine a importé 19,6 Mt de minerai sud-africain en 2025 pour ses propres fonderies ; l’industrie a rejeté le projet de taxe à l’export soutenu par le gouvernement.|Merafe Resources / Minerals Council SA",
      "Kazakhstan|Kazchrome (ERG) a produit un record de 1,85 Mt de ferroalliages en 2024 (+14 %) ; le Kazakhstan détient ≈ 19 % des réserves mondiales de chrome.|ERG / USGS"
    ]
    // Note : extraction = minerai de chromite (poids brut) ; réserves en Cr2O3 ; raffinage = ferrochrome 2024 (estimations CRU, BigMint, ERG).
  },
  {
    cle: "fer", nom: "Fer (minerai)", symbole: "Fe", usage: "Acier : construction, automobile, machines, infrastructures électriques et éoliennes.",
    resume: "Le minerai de fer alimente la sidérurgie mondiale, dont la Chine produit plus de la moitié de l’acier. L’offre maritime est dominée par l’Australie (Pilbara) et le Brésil ; la mise en service du gisement de Simandou, en Guinée, à partir de fin 2025, doit redistribuer les cartes.",
    unite: "Mt", production: 2600, annee: 2025,
    origine: { extraction: "USGS MCS 2026 · 2025", reserves: "USGS MCS 2026", raffinage: "USGS MCS 2026 · 2025" },
    extraction: [["AUS", 38], ["BRA", 16], ["IND", 12], ["CHN", 11], ["IRN", 4], ["RUS", 3]],
    raffinage: [["CHN", 52], ["IND", 8], ["USA", 4], ["JPN", 4], ["RUS", 3]],
    reserves: [["AUS", 31], ["BRA", 17], ["RUS", 16], ["MRT", 5], ["IND", 4]],
    hhi_risque: 3,
    enjeux: [
      "Simandou|Le gisement guinéen, exploité par Rio Tinto et un consortium à majorité chinoise, a expédié son premier minerai en novembre 2025 ; à pleine capacité (120 Mt/an), il doit réduire la dépendance de la Chine au minerai australien.|Rio Tinto / Gouvernement guinéen",
      "Acheteur unique chinois|Créé en 2022, China Mineral Resources Group centralise les achats de minerai des aciéristes chinois ; en 2025, il a demandé à ses membres de suspendre certains achats auprès de BHP pendant des négociations de prix.|Bloomberg / Reuters",
      "Protection des marchés de l’acier|Les États-Unis ont porté leurs droits « section 232 » sur l’acier à 50 % en juin 2025 ; depuis janvier 2026, le mécanisme d’ajustement carbone aux frontières de l’UE s’applique au fer et à l’acier importés.|Maison-Blanche / Commission européenne"
    ]
  },
  {
    cle: "or", nom: "Or", symbole: "Au", usage: "Réserves des banques centrales, investissement, bijouterie, contacts électroniques.",
    resume: "L’or est à la fois une matière première industrielle marginale et un actif financier : les banques centrales en achètent plus de 1 000 tonnes par an depuis 2022 pour se diversifier hors du dollar. Sa production est la plus dispersée des matériaux suivis ici, emmenée par la Chine, la Russie et l’Australie.",
    unite: "t", production: 3300, annee: 2025,
    origine: { extraction: "USGS MCS 2026 · 2025", reserves: "USGS MCS 2026" },
    extraction: [["CHN", 12], ["RUS", 9], ["AUS", 8], ["CAN", 6], ["USA", 5], ["GHA", 5]],
    reserves: [["AUS", 20], ["RUS", 18], ["ZAF", 8], ["IDN", 5], ["CAN", 5]],
    hhi_risque: 2,
    enjeux: [
      "Prix record et banques centrales|L’once a dépassé 4 000 $ en octobre 2025 ; les banques centrales achètent plus de 1 000 t par an depuis 2022, en partie pour réduire leur exposition au dollar après le gel des réserves russes.|World Gold Council / LBMA",
      "Sanctions contre l’or russe|Le LBMA a retiré les affineurs russes de sa liste de bonne livraison en mars 2022, et le G7 interdit les importations d’or russe depuis juin 2022 ; l’or russe transite depuis par les Émirats, la Chine et la Turquie.|LBMA / G7",
      "Nationalisme minier au Sahel|Au Mali, l’État a saisi ≈ 3 t d’or de Barrick en janvier 2025 et placé la mine de Loulo-Gounkoto sous administration provisoire, dans un conflit sur le nouveau code minier.|Barrick / Gouvernement malien"
    ]
  }
];

/* 3. Points de passage stratégiques et infrastructures critiques (affichés sur le globe) */
const POINTS_CRITIQUES = [
  /* --- Détroits et canaux --- */
  {
    nom: "Détroit d’Ormuz", pays: ["Iran", "Oman"], type: "detroit", lat: 26.57, lon: 56.25,
    flux: "≈ 20 Mb/j de pétrole et ≈ 20 % du GNL mondial avant la crise de 2026", risque: 5,
    resume: "Premier goulet pétrolier mondial, par lequel sortent les exportations saoudiennes, irakiennes, émiraties, koweïtiennes, qatariennes et iraniennes. Le trafic s’est effondré en 2026 avec la guerre entre l’Iran, les États-Unis et Israël. En décembre 2026, il reste très perturbé : mines, tirs sur des navires et blocus américain des ports iraniens. Les oléoducs de contournement, vers Yanbu et Fujaïrah, ne remplacent qu’une partie des volumes.",
    sources: ["EIA, World Oil Transit Chokepoints", "AIE", "UKMTO", "Presse, décembre 2026"]
  },
  {
    nom: "Détroit de Malacca", pays: ["Malaisie", "Indonésie", "Singapour"], type: "detroit", lat: 2.5, lon: 101.5,
    flux: "≈ 23 Mb/j de pétrole (2023)", risque: 3,
    resume: "Route la plus courte entre l’océan Indien et le Pacifique, vitale pour la Chine, le Japon et la Corée (le « dilemme de Malacca » chinois). Le passage, large de 2,7 km au chenal Phillips, est exposé à la piraterie et à la congestion. Alternatives : détroits de Lombok et de la Sonde, au prix de détours.",
    sources: ["EIA, World Oil Transit Chokepoints"]
  },
  {
    nom: "Bab el-Mandeb", pays: ["Yémen", "Djibouti", "Érythrée"], type: "detroit", lat: 12.58, lon: 43.33,
    flux: "8,6 Mb/j au S1 2023 ; ≈ 4 Mb/j en 2024", risque: 5,
    resume: "Depuis novembre 2023, les attaques houthies contre la navigation ont détourné l’essentiel des porte-conteneurs et méthaniers vers le cap de Bonne-Espérance. Les flux pétroliers ont chuté de moitié et le transit de GNL qatari vers l’Europe s’est quasiment arrêté. Navires coulés (Rubymar 2024, Magic Seas et Eternity C en juillet 2025). Depuis juillet 2026, les Houthis déclarent viser les seuls navires liés à l’Arabie saoudite ; le trafic est remonté en novembre 2026 à son plus haut niveau depuis fin 2023, sans que le risque ait disparu.",
    sources: ["EIA, World Oil Transit Chokepoints", "UKMTO"]
  },
  {
    nom: "Canal de Suez", pays: ["Égypte"], type: "detroit", lat: 30.6, lon: 32.33,
    flux: "≈ 9 Mb/j de pétrole avec SUMED (S1 2023) ; ≈ 12 % du commerce mondial", risque: 4,
    resume: "Lien entre Méditerranée et mer Rouge, source majeure de devises pour l’Égypte, dont les recettes ont chuté de plus de 60 % en 2024 avec la crise de la mer Rouge. L’échouement de l’Ever Given (mars 2021) a montré la vulnérabilité du canal à un incident unique.",
    sources: ["EIA, World Oil Transit Chokepoints", "Autorité du canal de Suez"]
  },
  {
    nom: "Oléoduc SUMED", pays: ["Égypte"], type: "oleoduc", lat: 30.3, lon: 31.0,
    flux: "Capacité ≈ 2,5 Mb/j entre Aïn Soukhna et Sidi Kerir", risque: 3,
    resume: "Oléoduc égyptien qui permet aux très gros porteurs, trop lourds pour le canal, de décharger en mer Rouge et de recharger en Méditerranée. Seule alternative terrestre au canal pour le brut du Golfe, il ne protège pas contre une fermeture de Bab el-Mandeb.",
    sources: ["EIA, World Oil Transit Chokepoints"],
    trace: [[29.6, 32.35], [30.0, 31.6], [30.6, 30.8], [31.1, 29.65]]
  },
  {
    nom: "Bosphore et Dardanelles", pays: ["Turquie"], type: "detroit", lat: 41.12, lon: 29.07,
    flux: "≈ 3 Mb/j de pétrole (brut kazakh CPC, produits russes)", risque: 3,
    resume: "Détroits turcs régis par la convention de Montreux (1936), qu’Ankara applique aux navires de guerre depuis février 2022. Passage obligé du brut CPC et des exportations de la mer Noire. Les étroitesses et le trafic imposent des délais et des exigences d’assurance renforcées par la Turquie.",
    sources: ["EIA, World Oil Transit Chokepoints"]
  },
  {
    nom: "Détroits danois", pays: ["Danemark", "Suède"], type: "detroit", lat: 55.5, lon: 11.0,
    flux: "≈ 4–5 Mb/j, dont l’essentiel des exportations baltes russes (Primorsk, Ust-Louga)", risque: 3,
    resume: "Le Grand Belt et l’Øresund concentrent le transit de la flotte fantôme russe depuis la Baltique. Le Danemark et ses partenaires ont renforcé les contrôles d’assurance en 2025. La zone est aussi exposée aux sabotages d’infrastructures sous-marines.",
    sources: ["EIA, World Oil Transit Chokepoints", "Autorité maritime danoise"]
  },
  {
    nom: "Canal de Panama", pays: ["Panama"], type: "detroit", lat: 9.08, lon: -79.68,
    flux: "≈ 2 Mb/j de pétrole et produits ; route du GNL américain vers l’Asie", risque: 3,
    resume: "La sécheresse de 2023-2024 a limité les transits à ≈ 22 par jour (contre 36), faisant chuter les passages de méthaniers. Le canal est aussi l’objet de tensions géopolitiques (pression américaine sur les ports opérés par CK Hutchison en 2025).",
    sources: ["Autorité du canal de Panama", "EIA"]
  },
  {
    nom: "Cap de Bonne-Espérance", pays: ["Afrique du Sud"], type: "detroit", lat: -34.36, lon: 18.47,
    flux: "≈ 6 Mb/j en 2023, ≈ 9 Mb/j en 2024 avec les détournements", risque: 2,
    resume: "Route de contournement de Suez et Bab el-Mandeb, qui ajoute 10 à 14 jours de traversée entre l’Asie et l’Europe. Sa sollicitation depuis 2024 a renchéri frets et assurances et mis sous tension les escales d’avitaillement sud-africaines.",
    sources: ["EIA, World Oil Transit Chokepoints"]
  },
  {
    nom: "Détroit de Gibraltar", pays: ["Espagne", "Maroc"], type: "detroit", lat: 35.95, lon: -5.6,
    flux: "Porte d’entrée de la Méditerranée ; transit de GNL et de produits raffinés", risque: 2,
    resume: "Passage étroit (14 km) entre Atlantique et Méditerranée, adossé aux gazoducs Medgaz et Maghreb-Europe. Peu exposé militairement, il est néanmoins un point d’observation des transbordements navire à navire de la flotte fantôme au large de Ceuta et de la Laconie.",
    sources: ["EIA", "Lloyd’s List"]
  },
  {
    nom: "Détroit de Taïwan", pays: ["Taïwan", "Chine"], type: "detroit", lat: 24.0, lon: 119.5,
    flux: "≈ 50 % de la flotte mondiale de porte-conteneurs ; GNL vers Japon, Corée, Taïwan", risque: 4,
    resume: "Taïwan importe ≈ 97 % de son énergie, dont du GNL avec une dizaine de jours de stocks. Les exercices de l’APL (Joint Sword 2024, Strait Thunder 2025) simulent un blocus. Une crise perturberait aussi les flux énergétiques vers le Japon et la Corée du Sud.",
    sources: ["CSIS", "Bureau de l’énergie de Taïwan"]
  },

  /* --- Gazoducs et oléoducs --- */
  {
    nom: "Nord Stream 1 et 2 (endommagés)", pays: ["Russie", "Allemagne"], type: "gazoduc", lat: 54.9, lon: 15.4,
    flux: "Capacité 110 Gm³/an — à l’arrêt depuis septembre 2022", risque: 4,
    resume: "Trois des quatre lignes ont été détruites par des explosions le 26 septembre 2022 près de Bornholm. L’enquête allemande vise un commando ukrainien (arrestation en Italie en 2025). Une remise en service est politiquement exclue par l’UE à court terme.",
    sources: ["Parquet fédéral allemand", "Global Energy Monitor"],
    trace: [[60.6, 28.6], [59.9, 26.0], [58.8, 21.0], [55.6, 16.2], [54.9, 15.4], [54.14, 13.64]]
  },
  {
    nom: "TurkStream", pays: ["Russie", "Turquie"], type: "gazoduc", lat: 42.5, lon: 33.0,
    flux: "31,5 Gm³/an (dont ≈ 15,75 Gm³ vers l’Europe)", risque: 4,
    resume: "Depuis la fin du transit ukrainien le 1er janvier 2025, dernier corridor de gaz russe par gazoduc vers l’UE (Hongrie, Slovaquie, Serbie). Ses stations de compression côté russe ont été visées par des drones ukrainiens en 2025.",
    sources: ["Gazprom", "ENTSOG"],
    trace: [[44.9, 37.3], [44.0, 35.5], [42.5, 33.0], [41.63, 28.1]]
  },
  {
    nom: "Force de Sibérie", pays: ["Russie", "Chine"], type: "gazoduc", lat: 50.26, lon: 127.5,
    flux: "38 Gm³/an (capacité atteinte fin 2024)", risque: 2,
    resume: "Gazoduc entre la Iakoutie et la Chine, symbole du pivot gazier russe vers l’Asie. Un mémorandum « juridiquement contraignant » sur Force de Sibérie 2 (50 Gm³/an via la Mongolie) a été annoncé en septembre 2025, sans accord public sur le prix.",
    sources: ["Gazprom", "OIES"],
    trace: [[60.9, 111.3], [57.0, 118.0], [54.0, 124.0], [50.26, 127.5]]
  },
  {
    nom: "Baltic Pipe", pays: ["Norvège", "Danemark", "Pologne"], type: "gazoduc", lat: 55.0, lon: 14.0,
    flux: "10 Gm³/an de gaz norvégien vers la Pologne", risque: 3,
    resume: "Mis en service le 27 septembre 2022, au lendemain du sabotage de Nord Stream, il a permis à la Pologne de mettre fin à sa dépendance au gaz russe. Il traverse la Baltique, zone d’incidents répétés sur les infrastructures sous-marines.",
    sources: ["Gaz-System", "Energinet"],
    trace: [[57.5, 7.5], [56.0, 8.2], [55.4, 11.0], [55.0, 14.0], [54.1, 15.0]]
  },
  {
    nom: "Corridor gazier sud (TANAP / TAP)", pays: ["Azerbaïdjan", "Géorgie", "Turquie", "Grèce", "Albanie", "Italie"], type: "gazoduc", lat: 39.9, lon: 41.27,
    flux: "TANAP 16 Gm³/an ; TAP 10 Gm³/an vers l’Italie", risque: 2,
    resume: "Achemine le gaz azerbaïdjanais de Shah Deniz vers la Turquie et l’Europe sans transiter par la Russie. L’UE a signé en 2022 un accord pour doubler les importations azerbaïdjanaises d’ici 2027 ; l’extension de TAP est engagée.",
    sources: ["TAP AG", "Commission européenne"],
    trace: [[40.18, 49.47], [41.7, 44.8], [39.9, 41.27], [39.77, 30.5], [40.9, 26.3], [40.7, 19.55], [40.27, 18.38]]
  },
  {
    nom: "Medgaz", pays: ["Algérie", "Espagne"], type: "gazoduc", lat: 36.1, lon: -1.9,
    flux: "10,5 Gm³/an de l’Algérie vers l’Espagne", risque: 3,
    resume: "Seul lien gazier direct entre l’Algérie et l’Espagne depuis l’arrêt du gazoduc Maghreb-Europe (via le Maroc) en octobre 2021. Alger a menacé Madrid de rétorsions après son revirement sur le Sahara occidental (2022).",
    sources: ["Sonatrach", "Naturgy"],
    trace: [[35.3, -1.38], [36.1, -1.9], [36.8, -2.45]]
  },
  {
    nom: "Transmed (Enrico Mattei)", pays: ["Algérie", "Tunisie", "Italie"], type: "gazoduc", lat: 37.3, lon: 11.8,
    flux: "Capacité ≈ 32 Gm³/an de l’Algérie vers l’Italie via la Tunisie", risque: 2,
    resume: "Principal axe d’importation de gaz algérien en Italie, renforcé depuis 2022 pour remplacer le gaz russe. L’Algérie est devenue le premier fournisseur gazier de l’Italie ; la dépendance à la Tunisie (droits de transit) est un facteur de vulnérabilité.",
    sources: ["Eni", "Sonatrach"],
    trace: [[32.93, 3.27], [34.5, 8.0], [37.0, 11.0], [37.65, 12.59]]
  },
  {
    nom: "Yamal-Europe", pays: ["Russie", "Biélorussie", "Pologne", "Allemagne"], type: "gazoduc", lat: 53.9, lon: 27.56,
    flux: "33 Gm³/an — flux russes interrompus depuis mai 2022", risque: 3,
    resume: "Gazoduc reliant la Russie à l’Allemagne via la Biélorussie et la Pologne. Après les sanctions polonaises contre Gazprom (mai 2022), il n’est plus utilisé qu’en flux inverse de l’Allemagne vers la Pologne.",
    sources: ["Gaz-System", "ENTSOG"],
    trace: [[57.04, 34.96], [53.9, 27.56], [52.4, 23.6], [52.4, 14.5]]
  },
  {
    nom: "Oléoduc CPC (Caspian Pipeline Consortium)", pays: ["Kazakhstan", "Russie"], type: "oleoduc", lat: 44.7, lon: 37.8,
    flux: "≈ 1,5 Mb/j, ≈ 80 % des exportations pétrolières du Kazakhstan", risque: 4,
    resume: "Relie Tengiz au terminal de Novorossiysk ; actionnaires américains (Chevron, ExxonMobil). Interruptions répétées (tempêtes, inspections russes, frappes de drones ukrainiens sur la station de Kropotkinskaïa en février 2025 et sur une bouée de chargement en novembre 2025). La Russie a signalé de nouveaux dégâts au terminal en avril 2026.",
    sources: ["CPC", "Reuters"],
    trace: [[46.15, 53.4], [47.1, 51.9], [46.0, 46.0], [45.4, 40.6], [44.7, 37.8]]
  },
  {
    nom: "Oléoduc Droujba", pays: ["Russie", "Biélorussie", "Ukraine", "Pologne", "Allemagne", "Slovaquie", "Hongrie", "Tchéquie"], type: "oleoduc", lat: 52.05, lon: 29.25,
    flux: "≈ 0,3 Mb/j vers la Hongrie et la Slovaquie (branche sud)", risque: 4,
    resume: "Plus long oléoduc du monde, exempté de l’embargo européen pour les pays enclavés. La branche nord vers l’Allemagne et la Pologne est à l’arrêt depuis 2023. Les frappes ukrainiennes sur la station d’Unecha (août 2025) ont interrompu les livraisons à Budapest et Bratislava. Un nouvel arrêt a duré de janvier à avril 2026, après des dégâts dans l’ouest de l’Ukraine.",
    sources: ["Transneft", "MOL"],
    trace: [[54.9, 52.3], [53.2, 45.0], [52.85, 32.68], [52.05, 29.25], [48.6, 22.3], [47.9, 18.0]]
  },
  {
    nom: "Keystone", pays: ["Canada", "États-Unis"], type: "oleoduc", lat: 40.0, lon: -97.0,
    flux: "≈ 620 kb/j de brut canadien vers les États-Unis", risque: 2,
    resume: "Oléoduc de TC Energy (exploité depuis 2024 par South Bow) reliant l’Alberta aux raffineries du Midwest et du golfe du Mexique. L’extension Keystone XL a été annulée en 2021 ; fuites majeures au Kansas (décembre 2022) et au Dakota du Nord (avril 2025).",
    sources: ["South Bow", "PHMSA"],
    trace: [[52.67, -111.3], [49.0, -104.0], [40.0, -97.0], [35.98, -96.77]]
  },
  {
    nom: "Trans Mountain (TMX)", pays: ["Canada"], type: "oleoduc", lat: 49.28, lon: -122.95,
    flux: "890 kb/j depuis mai 2024", risque: 2,
    resume: "Propriété de l’État fédéral canadien, l’expansion mise en service en mai 2024 (coût ≈ 34 Md CAD) ouvre au brut albertain l’accès direct au Pacifique et aux marchés asiatiques, réduisant la dépendance aux États-Unis.",
    sources: ["Trans Mountain Corporation", "CER"],
    trace: [[53.5, -113.5], [52.9, -118.1], [50.7, -120.3], [49.28, -122.95]]
  },
  {
    nom: "Gazoduc Asie centrale–Chine", pays: ["Turkménistan", "Ouzbékistan", "Kazakhstan", "Chine"], type: "gazoduc", lat: 44.2, lon: 80.4,
    flux: "Capacité 55 Gm³/an (lignes A, B, C) ; ≈ 43 Gm³ en 2023", risque: 2,
    resume: "Relie les champs turkmènes (Galkynysh) à la Chine via l’Ouzbékistan et le Kazakhstan. La Chine absorbe l’essentiel des exportations turkmènes. La ligne D (via le Tadjikistan et le Kirghizstan) reste en suspens.",
    sources: ["CNPC", "Global Energy Monitor"],
    trace: [[37.6, 62.2], [39.5, 63.8], [41.3, 69.2], [42.3, 69.6], [43.3, 76.9], [44.2, 80.4]]
  },

  /* --- Terminaux GNL --- */
  {
    nom: "Ras Laffan", pays: ["Qatar"], type: "gnl", lat: 25.9, lon: 51.55,
    flux: "77 Mt/an de GNL avant 2026 ; extension prévue à 142 Mt/an", risque: 5,
    resume: "Plus grand complexe de liquéfaction au monde, alimenté par le North Field partagé avec l’Iran (South Pars). Toutes ses exportations transitent par Ormuz. Des frappes iraniennes l’ont gravement endommagé en 2026 : environ 17 % de la capacité d’exportation serait touchée, avec des réparations pouvant durer des années. En décembre 2026, la force majeure est prolongée jusqu’en mai 2027 pour au moins un client.",
    sources: ["QatarEnergy", "GIIGNL"]
  },
  {
    nom: "Sabine Pass LNG", pays: ["États-Unis"], type: "gnl", lat: 29.74, lon: -93.87,
    flux: "≈ 30 Mt/an", risque: 2,
    resume: "Premier terminal d’exportation américain (Cheniere), pilier de l’approvisionnement européen depuis 2022. L’incendie de Freeport LNG (juin 2022) et les ouragans rappellent la concentration des capacités sur la côte du golfe du Mexique. Le moratoire sur les nouveaux permis (janvier 2024) a été levé en janvier 2025.",
    sources: ["Cheniere", "US DOE"]
  },
  {
    nom: "Gorgon LNG", pays: ["Australie"], type: "gnl", lat: -20.8, lon: 115.45,
    flux: "15,6 Mt/an", risque: 2,
    resume: "Projet de Chevron sur l’île de Barrow, l’un des plus grands investissements de l’histoire australienne. Les grèves de 2023 à Gorgon et Wheatstone ont fait réagir les prix européens. Le stockage de CO₂ associé reste nettement inférieur aux objectifs.",
    sources: ["Chevron", "IEEFA"]
  },
  {
    nom: "Yamal LNG (Sabetta)", pays: ["Russie"], type: "gnl", lat: 71.27, lon: 72.07,
    flux: "≈ 20 Mt/an ; ≈ 50 % vers l’Europe en 2023", risque: 3,
    resume: "Projet de Novatek (avec TotalEnergies et CNPC), non sanctionné, devenu le premier fournisseur de GNL russe à l’UE. L’UE a interdit le transbordement dans ses ports (mars 2025) puis programmé la fin des importations de GNL russe d’ici 2027.",
    sources: ["Novatek", "Conseil de l’UE"]
  },
  {
    nom: "Arctic LNG 2", pays: ["Russie"], type: "gnl", lat: 71.0, lon: 74.3,
    flux: "Capacité prévue 19,8 Mt/an ; exportations limitées sous sanctions", risque: 4,
    resume: "Sanctionné par les États-Unis en novembre 2023, le projet a perdu ses méthaniers brise-glace et ses acheteurs. Depuis août 2025, des cargaisons sont livrées au terminal chinois de Beihai par une flotte fantôme de méthaniers.",
    sources: ["US Treasury (OFAC)", "Kpler"]
  },

  /* --- Nucléaire --- */
  {
    nom: "Centrale de Zaporijjia", pays: ["Ukraine"], type: "nucleaire", lat: 47.51, lon: 34.59,
    flux: "6 réacteurs VVER-1000, 5,7 GW — arrêt à froid", risque: 5,
    resume: "Plus grande centrale d’Europe, occupée par l’armée russe depuis mars 2022 et surveillée par une mission permanente de l’AIEA. Elle a perdu à plusieurs reprises son alimentation électrique externe, dont un mois complet en 2025 et onze jours fin 2026 sur groupes diesel. Moscou envisage sa reconnexion au réseau russe.",
    sources: ["AIEA", "Energoatom"]
  },

  /* --- Câbles et interconnexions sous-marins --- */
  {
    nom: "Balticconnector", pays: ["Finlande", "Estonie"], type: "cable", lat: 59.7, lon: 24.0,
    flux: "Gazoduc Finlande–Estonie, 7,2 Gm³/an, et câbles de télécommunications", risque: 4,
    resume: "Endommagé le 8 octobre 2023 par l’ancre du porte-conteneurs NewNew Polar Bear (pavillon de Hong Kong), il est resté hors service jusqu’en avril 2024. L’incident a lancé la mission OTAN « Baltic Sentry » (2025) de protection des infrastructures.",
    sources: ["Gasgrid Finland", "Bureau d’enquête finlandais"],
    trace: [[60.05, 24.0], [59.7, 24.0], [59.35, 24.05]]
  },
  {
    nom: "Estlink 2", pays: ["Finlande", "Estonie"], type: "cable", lat: 59.8, lon: 26.0,
    flux: "Interconnexion électrique 650 MW Finlande–Estonie", risque: 4,
    resume: "Mis hors service le 25 décembre 2024 par l’ancre du pétrolier Eagle S, rattaché à la flotte fantôme russe et arraisonné par la Finlande. Réparé en juin 2025, l’incident a illustré la vulnérabilité des réseaux baltes, synchronisés avec le réseau européen en février 2025.",
    sources: ["Fingrid", "Elering"],
    trace: [[60.38, 25.4], [59.8, 26.0], [59.36, 27.0]]
  },

  /* --- Raffinage et traitement --- */
  {
    nom: "Raffinerie de Jamnagar", pays: ["Inde"], type: "raffinerie", lat: 22.35, lon: 69.85,
    flux: "≈ 1,4 Mb/j, plus grand complexe de raffinage au monde", risque: 3,
    resume: "Complexe de Reliance Industries, grand acheteur de brut russe et exportateur de produits vers l’Europe. L’interdiction européenne des produits issus de brut russe (janvier 2026) et les sanctions américaines contre Rosneft et Lukoil (octobre 2025) contraignent son approvisionnement.",
    sources: ["Reliance Industries", "CREA"]
  },
  {
    nom: "Abqaiq", pays: ["Arabie saoudite"], type: "raffinerie", lat: 25.94, lon: 49.68,
    flux: "Capacité de traitement ≈ 7 Mb/j de brut", risque: 4,
    resume: "Plus grande usine de stabilisation de brut au monde (Saudi Aramco), par laquelle passe la majorité de la production saoudienne. L’attaque de drones et de missiles du 14 septembre 2019 a privé temporairement le marché de 5,7 Mb/j, la plus grande interruption soudaine de l’histoire.",
    sources: ["Saudi Aramco", "EIA"]
  }
];

/* 4. Sources OSINT recommandées pour la veille énergétique */
const SOURCES_OSINT = [
  /* Statistiques */
  { nom: "Energy Institute — Statistical Review of World Energy", url: "https://www.energyinst.org/statistical-review", categorie: "Statistiques", acces: "Gratuit", description: "Référence annuelle de production, consommation, réserves et échanges par pays et par source depuis 1965." },
  { nom: "AIE — Données et statistiques", url: "https://www.iea.org/data-and-statistics", categorie: "Statistiques", acces: "Freemium", description: "Bilans énergétiques, rapports de marché mensuels et outils de données de l’Agence internationale de l’énergie." },
  { nom: "EIA — International Energy Data", url: "https://www.eia.gov/international/data/world", categorie: "Statistiques", acces: "Gratuit", description: "Séries par pays de l’administration américaine, dont analyses des points de passage pétroliers." },
  { nom: "Ember — données électriques", url: "https://ember-energy.org/data/", categorie: "Statistiques", acces: "Gratuit", description: "Production électrique mensuelle et annuelle par source pour plus de 200 pays, téléchargeable." },
  { nom: "JODI — Joint Organisations Data Initiative", url: "https://www.jodidata.org/", categorie: "Statistiques", acces: "Gratuit", description: "Données mensuelles de production, stocks et demande de pétrole et de gaz déclarées par plus de 100 pays." },
  { nom: "OPEP — Monthly Oil Market Report et Annual Statistical Bulletin", url: "https://www.opec.org/", categorie: "Statistiques", acces: "Gratuit", description: "Production des membres OPEP+ (sources secondaires), prévisions de demande et réserves déclarées." },
  { nom: "AIEA — PRIS (Power Reactor Information System)", url: "https://pris.iaea.org/pris/", categorie: "Statistiques", acces: "Gratuit", description: "Base de référence des réacteurs nucléaires en exploitation, en construction et arrêtés." },

  /* Commerce & douanes */
  { nom: "UN Comtrade", url: "https://comtradeplus.un.org/", categorie: "Commerce & douanes", acces: "Freemium", description: "Statistiques douanières mondiales par produit (code SH) et par partenaire, base des analyses de flux." },
  { nom: "OEC — Observatory of Economic Complexity", url: "https://oec.world/", categorie: "Commerce & douanes", acces: "Freemium", description: "Visualisation des échanges par produit et par pays, avec données mensuelles pour certaines douanes." },
  { nom: "Eurostat Comext", url: "https://ec.europa.eu/eurostat/comext/newxtweb/", categorie: "Commerce & douanes", acces: "Gratuit", description: "Commerce extérieur détaillé de l’UE (nomenclature NC8), utile pour suivre importations russes et matériaux critiques." },
  { nom: "CREA — Russia Fossil Tracker", url: "https://www.russiafossiltracker.com/", categorie: "Commerce & douanes", acces: "Gratuit", description: "Suivi quotidien des exportations russes de combustibles fossiles et des revenus associés, par destination." },

  /* Suivi maritime & satellites */
  { nom: "MarineTraffic", url: "https://www.marinetraffic.com/", categorie: "Suivi maritime & satellites", acces: "Freemium", description: "Positions AIS en temps réel des navires, historique de trajets et escales." },
  { nom: "VesselFinder", url: "https://www.vesselfinder.com/", categorie: "Suivi maritime & satellites", acces: "Freemium", description: "Suivi AIS alternatif avec fiches navires (IMO, pavillon, armateur)." },
  { nom: "Global Fishing Watch", url: "https://globalfishingwatch.org/map", categorie: "Suivi maritime & satellites", acces: "Gratuit", description: "Carte AIS et SAR permettant de détecter rencontres en mer et navires « sombres »." },
  { nom: "Copernicus Browser", url: "https://browser.dataspace.copernicus.eu/", categorie: "Suivi maritime & satellites", acces: "Gratuit", description: "Imagerie Sentinel-1 (radar) et Sentinel-2 (optique) pour observer terminaux, raffineries et marées noires." },
  { nom: "NASA FIRMS", url: "https://firms.modaps.eosdis.nasa.gov/", categorie: "Suivi maritime & satellites", acces: "Gratuit", description: "Détections thermiques quasi temps réel (MODIS/VIIRS) révélant torchères, incendies et frappes sur installations." },
  { nom: "Banque mondiale — Global Gas Flaring Tracker", url: "https://www.worldbank.org/en/programs/gasflaringreduction/global-flaring-data", categorie: "Suivi maritime & satellites", acces: "Gratuit", description: "Volumes de gaz torché par pays et par site estimés par satellite VIIRS." },
  { nom: "Kpler", url: "https://www.kpler.com/", categorie: "Suivi maritime & satellites", acces: "Payant", description: "Suivi des flux physiques de pétrole, GNL et vrac par cargaison, référence des analystes de marché." },
  { nom: "Vortexa", url: "https://www.vortexa.com/", categorie: "Suivi maritime & satellites", acces: "Payant", description: "Analyse des flux pétroliers et gaziers maritimes, stockages flottants et transbordements." },

  /* Infrastructures & cartographie */
  { nom: "Global Energy Monitor — trackers", url: "https://globalenergymonitor.org/", categorie: "Infrastructures & cartographie", acces: "Gratuit", description: "Bases de données géolocalisées des centrales, mines, gazoducs, oléoducs et terminaux GNL dans le monde." },
  { nom: "Open Infrastructure Map", url: "https://openinframap.org/", categorie: "Infrastructures & cartographie", acces: "Gratuit", description: "Carte des réseaux électriques, pipelines et télécoms issue d’OpenStreetMap." },
  { nom: "ENTSOG Transparency Platform", url: "https://transparency.entsog.eu/", categorie: "Infrastructures & cartographie", acces: "Gratuit", description: "Flux physiques de gaz aux points d’interconnexion européens, quotidiens et par point d’entrée." },
  { nom: "GIE AGSI+ / ALSI", url: "https://agsi.gie.eu/", categorie: "Infrastructures & cartographie", acces: "Gratuit", description: "Niveaux quotidiens de remplissage des stockages de gaz (AGSI) et des terminaux GNL (ALSI) européens." },

  /* Électricité en temps réel */
  { nom: "ENTSO-E Transparency Platform", url: "https://transparency.entsoe.eu/", categorie: "Électricité en temps réel", acces: "Gratuit", description: "Production, charge, prix day-ahead et échanges transfrontaliers du réseau électrique européen." },
  { nom: "Electricity Maps", url: "https://app.electricitymaps.com/", categorie: "Électricité en temps réel", acces: "Freemium", description: "Carte mondiale en temps réel du mix électrique et de l’intensité carbone par zone." },
  { nom: "RTE — éCO2mix", url: "https://www.rte-france.com/eco2mix", categorie: "Électricité en temps réel", acces: "Gratuit", description: "Consommation, production par filière et échanges du système électrique français au quart d’heure." },
  { nom: "EIA — Hourly Electric Grid Monitor", url: "https://www.eia.gov/electricity/gridmonitor/", categorie: "Électricité en temps réel", acces: "Gratuit", description: "Demande et production horaires des zones d’équilibrage du réseau américain." },

  /* Marchés & prix */
  { nom: "London Metal Exchange (LME)", url: "https://www.lme.com/", categorie: "Marchés & prix", acces: "Freemium", description: "Prix de référence et stocks des métaux non ferreux (cuivre, nickel, aluminium, cobalt)." },
  { nom: "CME Group", url: "https://www.cmegroup.com/", categorie: "Marchés & prix", acces: "Freemium", description: "Contrats à terme WTI, Henry Hub, lithium et cobalt, avec courbes et volumes." },
  { nom: "ICE — Intercontinental Exchange", url: "https://www.ice.com/", categorie: "Marchés & prix", acces: "Freemium", description: "Places de cotation du Brent, du TTF néerlandais et du charbon Newcastle." },
  { nom: "Argus Media", url: "https://www.argusmedia.com/", categorie: "Marchés & prix", acces: "Payant", description: "Agence d’évaluation des prix physiques de l’énergie, des métaux et des engrais." },
  { nom: "S&P Global Commodity Insights (Platts)", url: "https://www.spglobal.com/commodity-insights/", categorie: "Marchés & prix", acces: "Payant", description: "Évaluations de prix Platts (Dated Brent, JKM) et analyses de marché." },

  /* Sanctions & réglementation */
  { nom: "OFAC — Sanctions List Search", url: "https://sanctionssearch.ofac.treas.gov/", categorie: "Sanctions & réglementation", acces: "Gratuit", description: "Recherche dans la liste SDN américaine des entités, navires et personnes sanctionnés." },
  { nom: "EU Sanctions Map", url: "https://www.sanctionsmap.eu/", categorie: "Sanctions & réglementation", acces: "Gratuit", description: "Cartographie officielle des régimes de sanctions de l’UE et des actes juridiques associés." },
  { nom: "OpenSanctions", url: "https://www.opensanctions.org/", categorie: "Sanctions & réglementation", acces: "Freemium", description: "Base consolidée des listes de sanctions mondiales, avec navires et sociétés liées." },

  /* Minerais & matériaux */
  { nom: "USGS — Mineral Commodity Summaries", url: "https://www.usgs.gov/centers/national-minerals-information-center/mineral-commodity-summaries", categorie: "Minerais & matériaux", acces: "Gratuit", description: "Production minière et réserves mondiales annuelles pour près de 90 substances." },
  { nom: "AIE — Critical Minerals Data Explorer", url: "https://www.iea.org/data-and-statistics/data-tools/critical-minerals-data-explorer", categorie: "Minerais & matériaux", acces: "Gratuit", description: "Projections d’offre et de demande des minerais critiques selon les scénarios de l’AIE." },
  { nom: "World Nuclear Association", url: "https://world-nuclear.org/", categorie: "Minerais & matériaux", acces: "Gratuit", description: "Production d’uranium par pays et par mine, cycle du combustible et fiches pays nucléaires." },
  { nom: "BGS — World Mineral Statistics", url: "https://www.bgs.ac.uk/mineralsuk/statistics/world-mineral-statistics/", categorie: "Minerais & matériaux", acces: "Gratuit", description: "Séries longues de production et de commerce des minerais du British Geological Survey." },
  { nom: "Benchmark Mineral Intelligence", url: "https://www.benchmarkminerals.com/", categorie: "Minerais & matériaux", acces: "Payant", description: "Prix et analyses de la chaîne d’approvisionnement des batteries (lithium, graphite, cobalt, nickel)." },

  /* Analyse & think tanks */
  { nom: "Bruegel", url: "https://www.bruegel.org/", categorie: "Analyse & think tanks", acces: "Gratuit", description: "Think tank européen, avec bases de données sur l’approvisionnement gazier de l’UE." },
  { nom: "Oxford Institute for Energy Studies", url: "https://www.oxfordenergy.org/", categorie: "Analyse & think tanks", acces: "Gratuit", description: "Études de référence sur les marchés du gaz, du pétrole et de la transition." },
  { nom: "CSIS — Energy Security and Climate Change Program", url: "https://www.csis.org/programs/energy-security-and-climate-change-program", categorie: "Analyse & think tanks", acces: "Gratuit", description: "Analyses de sécurité énergétique et de minerais critiques depuis Washington." },
  { nom: "Ifri — Centre Énergie & Climat", url: "https://www.ifri.org/", categorie: "Analyse & think tanks", acces: "Gratuit", description: "Travaux en français sur la géopolitique de l’énergie, des métaux et de la transition." },
  { nom: "Columbia — Center on Global Energy Policy", url: "https://www.energypolicy.columbia.edu/", categorie: "Analyse & think tanks", acces: "Gratuit", description: "Recherches sur les sanctions énergétiques, l’OPEP+ et la politique énergétique américaine." }
];
