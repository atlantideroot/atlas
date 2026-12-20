/* ==========================================================================
   L’Atlas — Profils énergétiques par pays (37 pays, clé ISO3)

   CHIFFRES mis à jour automatiquement chaque mois par scripts/collect_donnees.py
   (ne pas les corriger à la main : ils seraient écrasés). Sources : Energy
   Institute (bilan primaire, mix, méthode de substitution), Ember (électricité),
   Global Carbon Project (CO2) — via Our World in Data ; EIA (production de
   pétrole, gaz, charbon ; solde importateur) ; Banque mondiale (population).
   L’année de chaque rubrique est dans « annees ».
   Restent manuels : réserves, textes, infrastructures, sites, enjeux, sources
   (textes rédigés en décembre 2026), et le bilan primaire de NGA et COD.

   Conventions :
   - prod_ej / conso_ej : énergie primaire en exajoules (EJ) ; prod_ej = conso − solde
     importateur net de l’EIA (l’Energy Institute ne publie pas la production totale).
   - dependance_pct = (conso - prod) / conso × 100 ; négatif = exportateur net.
   - NGA et COD : bilans incluant la biomasse traditionnelle (base AIE),
     faute de quoi la consommation commerciale serait non représentative.
   - mix_primaire : % de l’énergie primaire ; mix_elec : % de la production
     d’électricité. Les valeurs sont arrondies, sommes ≈ 100.
   - Coordonnées des sites : approximatives (centroïde de champ ou de site).
   ========================================================================== */
const PROFILS = {

  /* ============================== AMÉRIQUES ============================== */

  "USA": {
    nom: "États-Unis",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025, reserves: 2025 },
    resume: "Premier producteur mondial de pétrole et de gaz grâce au schiste, les États-Unis sont redevenus exportateurs nets d’énergie depuis 2019 et premier exportateur de GNL depuis 2023. Le système reste très carboné (82 % de fossiles) et la politique fédérale oscille fortement selon les administrations (IRA en 2022, recul en 2025). La croissance de la demande électrique (centres de données) et la saturation des réseaux deviennent l’enjeu central.",
    chiffres: {
      population_m: 342,
      prod_ej: 105,
      conso_ej: 95.5,
      conso_gj_hab: 279,
      elec_twh: 4520,
      co2_mt: 5036,
      dependance_pct: -10,
      petrole_prod_kbj: 21177,
      gaz_prod_gm3: 1113,
      charbon_prod_mt: 479,
      reserves_petrole_gb: 70,
      reserves_gaz_tm3: 16.54
    },
    mix_primaire: { petrole: 38, gaz: 34, charbon: 8, nucleaire: 8, hydro: 2, eolien: 4, solaire: 3, bio_autres: 3 },
    mix_elec:     { charbon: 16, gaz: 40, petrole: 0.5, nucleaire: 17, hydro: 5, eolien: 10, solaire: 9, bio_autres: 2 },
    tendance: [ [2016, 92.6], [2018, 96.4], [2020, 88.7], [2022, 95.4], [2024, 95.5] ],
    infrastructures: [
      "Bassin permien (Texas / Nouveau-Mexique)|Près de 6 Mb/j de pétrole en 2023, soit plus de 40 % de la production américaine ; moteur de la croissance mondiale de l’offre hors OPEP+.|EIA",
      "Sabine Pass LNG (Louisiane, 29,7° N – 93,9° O)|Premier terminal d’export de GNL du pays (~30 Mt/an, Cheniere). Les États-Unis ont exporté ~85 Mt de GNL en 2023, dont plus de la moitié vers l’Europe.|EIA, Cheniere",
      "Réserve stratégique de pétrole (SPR)|Quatre sites de cavités salines (Texas, Louisiane) ; stock tombé à ~347 Mb mi-2023 après les ventes de 2022, plus bas niveau depuis 1983, reconstitué partiellement depuis.|DOE",
      "Raffinerie de Port Arthur (Motiva)|Plus grande raffinerie du pays (~640 kb/j). Capacité nationale ~18 Mb/j, concentrée sur la côte du Golfe exposée aux ouragans.|EIA",
      "Vogtle 3 et 4 (Géorgie)|Premiers réacteurs neufs (AP1000, 2 × 1 117 MW) depuis des décennies, mis en service en 2023-2024 avec sept ans de retard et un coût dépassant 30 Md$.|Georgia Power",
      "Hub de Cushing (Oklahoma)|Point de livraison du contrat WTI et carrefour d’oléoducs (~90 Mb de capacité de stockage).|EIA"
    ],
    sites: [
      ["Sabine Pass LNG", "gnl", 29.74, -93.87],
      ["Raffinerie de Port Arthur", "raffinerie", 29.87, -93.95],
      ["Bassin permien", "gisement", 31.90, -102.30],
      ["Centrale nucléaire de Vogtle", "nucleaire", 33.14, -81.76],
      ["Hub pétrolier de Cushing", "oleoduc", 35.98, -96.77],
      ["Barrage de Grand Coulee", "hydro", 47.96, -118.98],
      ["Plaquemines LNG", "gnl", 29.62, -89.93]
    ],
    enjeux: [
      "Politique GNL|Gel des nouveaux permis d’export vers les pays hors ALE en janvier 2024, levé en janvier 2025 ; une vague de projets (Plaquemines, Corpus Christi 3, Golden Pass) doit presque doubler la capacité d’ici 2028-2030.|DOE",
      "Demande électrique des centres de données|Les files d’attente de raccordement dépassent 2 TW de projets ; risques d’adéquation signalés par NERC sur plusieurs réseaux (PJM, ERCOT, MISO) à l’horizon 2026-2030.|NERC, LBNL",
      "Combustible nucléaire|Interdiction des importations d’uranium enrichi russe votée en mai 2024 (dérogations jusqu’en 2027) alors que la Russie couvrait ~25 % de l’enrichissement consommé.|Congrès, EIA",
      "Recul climatique fédéral|La loi budgétaire de juillet 2025 réduit et anticipe la fin des crédits d’impôt IRA pour l’éolien et le solaire ; incertitude réglementaire forte pour les investisseurs.|Congrès (à confirmer pour le détail)",
      "Vulnérabilité du Golfe|Concentration du raffinage, du GNL et de la pétrochimie sur la côte du Golfe exposée aux ouragans (Harvey 2017, Ida 2021) ; cyberattaque Colonial Pipeline en 2021.|CISA, EIA"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "EIA, Monthly Energy Review", "Ember, Global Electricity Review 2024", "NERC, Long-Term Reliability Assessment"]
  },

  "CAN": {
    nom: "Canada",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025, reserves: 2025 },
    resume: "Quatrième producteur mondial de pétrole grâce aux sables bitumineux de l’Alberta et grand exportateur de gaz, le Canada exporte l’essentiel de ses hydrocarbures vers les États-Unis. Son électricité est à plus de 80 % bas carbone (hydroélectricité, nucléaire ontarien). L’ouverture de TMX (2024) et de LNG Canada (2025) amorce une diversification vers l’Asie, rendue urgente par les menaces tarifaires américaines.",
    chiffres: {
      population_m: 42,
      prod_ej: 24.5,
      conso_ej: 14,
      conso_gj_hab: 336,
      elec_twh: 652,
      co2_mt: 547,
      dependance_pct: -75,
      petrole_prod_kbj: 6145,
      gaz_prod_gm3: 206,
      charbon_prod_mt: 43,
      reserves_petrole_gb: 166,
      reserves_gaz_tm3: 5.56
    },
    mix_primaire: { petrole: 31, gaz: 33, charbon: 2, nucleaire: 5, hydro: 22, eolien: 3, solaire: 0.5, bio_autres: 4 },
    mix_elec:     { charbon: 4, gaz: 18, petrole: 1, nucleaire: 13, hydro: 53, eolien: 8, solaire: 2, bio_autres: 1 },
    tendance: [ [2016, 14.3], [2018, 14.7], [2020, 13.8], [2022, 14.3], [2024, 14] ],
    infrastructures: [
      "Sables bitumineux de l’Athabasca (Alberta)|~3,4 Mb/j de bitume et brut synthétique ; plus de 95 % des réserves prouvées du pays.|AER",
      "Trans Mountain Expansion (TMX)|Oléoduc Edmonton – Burnaby triplé à 890 kb/j, ouvert en mai 2024 (coût ~34 Md$ CAD, propriété fédérale) ; premier accès significatif au Pacifique et à l’Asie.|Trans Mountain Corp.",
      "LNG Canada (Kitimat, C.-B.)|14 Mt/an (phase 1, Shell, Petronas, PetroChina, Mitsubishi, Kogas) ; première cargaison en juin-juillet 2025.|LNG Canada",
      "Réseau principal d’Enbridge|~3 Mb/j vers le Midwest américain ; la ligne 5 sous le détroit de Mackinac fait l’objet d’un contentieux avec le Michigan.|Enbridge",
      "Centrale nucléaire de Bruce (Ontario)|8 réacteurs CANDU, 6,4 GW, plus grande centrale nucléaire en exploitation au monde ; l’Ontario construit le premier petit réacteur modulaire BWRX-300 à Darlington.|OPG, Bruce Power",
      "Complexe de la Grande (Québec) et Churchill Falls|Hydro-Québec exploite ~37 GW ; nouvel accord de principe Québec – Terre-Neuve sur Churchill Falls (5,4 GW) signé fin 2024.|Hydro-Québec"
    ],
    sites: [
      ["Sables bitumineux de l’Athabasca", "gisement", 57.00, -111.50],
      ["Terminal Westridge (TMX), Burnaby", "oleoduc", 49.29, -122.95],
      ["LNG Canada, Kitimat", "gnl", 54.00, -128.70],
      ["Centrale nucléaire de Bruce", "nucleaire", 44.33, -81.60],
      ["Centrale Robert-Bourassa (La Grande)", "hydro", 53.78, -77.45],
      ["Churchill Falls", "hydro", 53.53, -63.97],
      ["Mine d’uranium de Cigar Lake", "mine", 58.07, -104.53]
    ],
    enjeux: [
      "Dépendance au marché américain|~97 % des exportations de brut partent vers les États-Unis ; les menaces tarifaires de 2025 (droits de 10 % évoqués sur l’énergie) relancent les projets d’oléoducs et de GNL vers l’est et l’ouest.|CER",
      "Feux de forêt|Les incendies de 2016 (Fort McMurray) et de 2023-2024 ont interrompu temporairement des centaines de kb/j de production de sables bitumineux.|AER",
      "Uranium et minerais critiques|Le bassin de l’Athabasca (Cigar Lake, McArthur River) fournit ~15 % de l’uranium mondial ; montée de l’intérêt occidental face à la domination russe sur l’enrichissement.|Cameco, World Nuclear Association",
      "Plafond d’émissions du secteur pétrolier|Projet fédéral de plafonnement contesté par l’Alberta ; débat relancé par l’alternance politique de 2025.|ECCC"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "Régie de l’énergie du Canada (CER)", "EIA, Country Analysis Brief Canada", "Ember"]
  },

  "MEX": {
    nom: "Mexique",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025 },
    resume: "Producteur pétrolier historique en déclin (production divisée par près de deux depuis 2004), le Mexique dépend désormais des États-Unis pour ~70 % de son gaz et une large part de ses carburants. Pemex, entreprise pétrolière la plus endettée au monde, absorbe un soutien budgétaire massif. La réforme constitutionnelle de 2024-2025 réaffirme la primauté de Pemex et de la CFE.",
    chiffres: {
      population_m: 132,
      prod_ej: 6.3,
      conso_ej: 8.3,
      conso_gj_hab: 63,
      elec_twh: 357,
      co2_mt: 471,
      dependance_pct: 24,
      petrole_prod_kbj: 2063,
      gaz_prod_gm3: 29,
      charbon_prod_mt: 5.3,
      reserves_petrole_gb: 6.1,
      reserves_gaz_tm3: 0.2
    },
    mix_primaire: { petrole: 43, gaz: 43, charbon: 3, nucleaire: 1, hydro: 2, eolien: 2, solaire: 3, bio_autres: 3 },
    mix_elec:     { charbon: 3, gaz: 62, petrole: 9, nucleaire: 3, hydro: 8, eolien: 6, solaire: 7, bio_autres: 2 },
    tendance: [ [2016, 8.2], [2018, 8.2], [2020, 7.5], [2022, 8.3], [2024, 8.3] ],
    infrastructures: [
      "Raffinerie Olmeca (Dos Bocas, Tabasco)|340 kb/j nominaux, inaugurée en 2022 ; montée en charge lente et coûts doublés (~17 Md$).|Pemex",
      "Ku-Maloob-Zaap et Cantarell (baie de Campeche)|Principaux champs offshore ; Cantarell, jadis deuxième champ mondial, produit moins de 10 % de son pic de 2004.|CNH, Pemex",
      "Gazoducs transfrontaliers États-Unis – Mexique|Importations record (~7 Gpi³/j en 2024) depuis le Texas ; le Mexique est le premier client du gaz américain par gazoduc.|EIA",
      "Centrale nucléaire de Laguna Verde (Veracruz)|2 réacteurs BWR, ~1,6 GW, seule centrale nucléaire du pays (~4 % de l’électricité).|CFE",
      "Raffinerie de Deer Park (Texas)|Rachetée à Shell par Pemex en 2022 (~300 kb/j) ; actif stratégique hors frontières.|Pemex",
      "Energía Costa Azul (Basse-Californie)|Terminal d’import converti en export de GNL (~3 Mt/an, gaz américain) ; mise en service attendue 2025-2026.|Sempra"
    ],
    sites: [
      ["Raffinerie Olmeca (Dos Bocas)", "raffinerie", 18.43, -93.18],
      ["Champs Ku-Maloob-Zaap", "gisement", 19.60, -92.20],
      ["Centrale de Laguna Verde", "nucleaire", 19.72, -96.41],
      ["Raffinerie de Salina Cruz", "raffinerie", 16.17, -95.20],
      ["Energía Costa Azul", "gnl", 32.03, -116.85],
      ["Terminal pétrolier de Dos Bocas", "port", 18.42, -93.20]
    ],
    enjeux: [
      "Solvabilité de Pemex|Dette financière ~100 Md$ et dettes fournisseurs élevées ; soutien budgétaire récurrent, notation tributaire de celle de l’État.|Pemex, agences de notation",
      "Dépendance gazière aux États-Unis|~70 % du gaz consommé est importé du Texas : toute perturbation (gel de février 2021) provoque des délestages au Mexique ; exposition aux tensions commerciales de 2025.|EIA, SENER",
      "Vols de carburant (huachicol)|Ponctions illégales sur les oléoducs et contrebande de carburants importés, liées au crime organisé.|Pemex",
      "Cadre réglementaire|Réformes de 2024-2025 : Pemex et CFE redevenues « entreprises publiques de l’État », la CFE devant conserver ≥ 54 % de la production électrique ; frein potentiel à l’investissement privé renouvelable.|DOF, SENER"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "EIA, Country Analysis Brief Mexico", "SENER", "Ember"]
  },

  "BRA": {
    nom: "Brésil",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025 },
    resume: "Le Brésil combine une électricité très renouvelable (hydroélectricité, éolien et solaire en forte croissance) et un essor pétrolier offshore dans le pré-sel qui l’a hissé au rang de premier producteur d’Amérique latine. Le pays est devenu exportateur net de brut tout en restant importateur de diesel et de gaz. Le bioéthanol et le biodiesel occupent une place unique dans les transports.",
    chiffres: {
      population_m: 213,
      prod_ej: 15.5,
      conso_ej: 14.1,
      conso_gj_hab: 66,
      elec_twh: 751,
      co2_mt: 497,
      dependance_pct: -10,
      petrole_prod_kbj: 3852,
      gaz_prod_gm3: 26,
      charbon_prod_mt: 6.9,
      reserves_petrole_gb: 17,
      reserves_gaz_tm3: 0.4
    },
    mix_primaire: { petrole: 36, gaz: 8, charbon: 4, nucleaire: 1, hydro: 26, eolien: 7, solaire: 4, bio_autres: 14 },
    mix_elec:     { charbon: 2, gaz: 7, petrole: 2, nucleaire: 2, hydro: 52, eolien: 16, solaire: 12, bio_autres: 7 },
    tendance: [ [2016, 12.4], [2018, 12.6], [2020, 12.3], [2022, 13.4], [2024, 14.1] ],
    infrastructures: [
      "Pré-sel du bassin de Santos (Búzios, Tupi)|Près de 80 % de la production nationale ; Búzios dépasse 600 kb/j et vise >1 Mb/j avec de nouveaux FPSO d’ici 2027.|ANP, Petrobras",
      "Barrage d’Itaipu (frontière Paraguay)|14 GW, binational ; révision de l’annexe C du traité (tarif) en cours avec le Paraguay depuis 2023.|Itaipu Binacional",
      "Belo Monte (Pará)|11,2 GW sur le Xingu, production très saisonnière ; symbole des controverses socio-environnementales amazoniennes.|Norte Energia",
      "Centrale d’Angra (Rio de Janeiro)|Angra 1 et 2 (~2 GW) ; Angra 3 en chantier intermittent depuis 1984.|Eletronuclear",
      "Raffinerie REPLAN (Paulínia)|Plus grande raffinerie du pays (~430 kb/j) ; le Brésil importe ~25 % de son diesel.|Petrobras"
    ],
    sites: [
      ["Champ de Búzios (pré-sel)", "gisement", -24.90, -42.50],
      ["Barrage d’Itaipu", "hydro", -25.41, -54.59],
      ["Belo Monte", "hydro", -3.12, -51.78],
      ["Centrale nucléaire d’Angra", "nucleaire", -23.01, -44.46],
      ["Raffinerie REPLAN", "raffinerie", -22.72, -47.13],
      ["Terminal GNL de Pecém", "gnl", -3.53, -38.80]
    ],
    enjeux: [
      "Vulnérabilité hydrologique|Les sécheresses (2021, 2024) imposent le recours aux centrales thermiques et renchérissent l’électricité ; le changement climatique accroît le risque.|ONS",
      "Marge équatoriale|Exploration de l’embouchure de l’Amazone (bloc FZA-M-59) autorisée par l’IBAMA fin 2025 après des années de refus ; forte controverse environnementale.|IBAMA, Petrobras (à confirmer)",
      "Écrêtement des renouvelables|Les contraintes de transport Nord-Est – Sud-Est imposent des écrêtements massifs d’éolien et de solaire en 2024-2025 ; panne majeure en août 2023.|ONS",
      "Positionnement OPEP+|Adhésion à la Charte de coopération de l’OPEP+ en 2025, sans quotas de production.|MME"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "EPE, Balanço Energético Nacional 2024", "ANP", "Ember"]
  },

  "VEN": {
    nom: "Venezuela",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2024, co2: 2025, population: 2025, reserves: 2025 },
    resume: "Détenteur des premières réserves prouvées de pétrole au monde (~300 Gb, surtout du brut extra-lourd de l’Orénoque), le Venezuela ne produit plus que ~0,8 Mb/j contre plus de 3 Mb/j à la fin des années 1990. Sous-investissement, mauvaise gestion de PDVSA et sanctions américaines ont ravagé l’appareil productif et le réseau électrique. Les licences OFAC accordées à Chevron sont le principal levier de la politique américaine.",
    chiffres: {
      population_m: 29,
      prod_ej: 4.1,
      conso_ej: 2.5,
      conso_gj_hab: 88,
      elec_twh: 80,
      co2_mt: 102,
      dependance_pct: -64,
      petrole_prod_kbj: 1003,
      gaz_prod_gm3: 26,
      charbon_prod_mt: 0.3,
      reserves_petrole_gb: 304,
      reserves_gaz_tm3: 5.51
    },
    mix_primaire: { petrole: 27, gaz: 45, charbon: 0.5, nucleaire: 0, hydro: 25, eolien: 0, solaire: 0, bio_autres: 2 },
    mix_elec:     { charbon: 0, gaz: 4, petrole: 4, nucleaire: 0, hydro: 91, eolien: 0, solaire: 0, bio_autres: 1 },
    tendance: [ [2016, 3.2], [2018, 2.6], [2020, 1.9], [2022, 2.3], [2024, 2.5] ],
    infrastructures: [
      "Ceinture de l’Orénoque|Bruts extra-lourds (8-10° API) nécessitant diluants ou valorisation ; coentreprises avec Chevron, CNPC et anciennement Rosneft.|PDVSA, EIA",
      "Barrage de Guri|10,2 GW sur le Caroní, ~70 % de l’électricité nationale ; épicentre des pannes géantes de mars 2019.|Corpoelec",
      "Complexe de raffinage de Paraguaná (Amuay-Cardón)|~955 kb/j nominaux, l’un des plus grands au monde, mais utilisé à une fraction de sa capacité ; pénuries chroniques d’essence.|PDVSA",
      "Terminal de José (Anzoátegui)|Principal terminal d’export et centre de mélange des bruts de l’Orénoque.|PDVSA"
    ],
    sites: [
      ["Ceinture de l’Orénoque", "gisement", 8.40, -64.00],
      ["Barrage de Guri", "hydro", 7.76, -62.99],
      ["Complexe de raffinage de Paraguaná", "raffinerie", 11.75, -70.20],
      ["Terminal de José", "port", 10.10, -64.85],
      ["Lac de Maracaibo", "gisement", 9.80, -71.60]
    ],
    enjeux: [
      "Sanctions américaines|Embargo OFAC sur PDVSA depuis 2019 ; licence générale de Chevron révoquée début 2025 puis remplacée par une licence restreinte. Exportations largement orientées vers la Chine via des intermédiaires et une flotte fantôme.|OFAC, Reuters",
      "Crise politique et militaire|Déploiement naval américain dans les Caraïbes à partir d’août 2025 et escalade fin 2025 – début 2026 ; avenir du secteur pétrolier lié à l’issue politique à Caracas.|Presse internationale (à confirmer)",
      "Différend de l’Essequibo|Revendication sur deux tiers du Guyana, où ExxonMobil exploite le bloc Stabroek (>600 kb/j) ; risque d’escalade militaire.|CIJ",
      "Effondrement du réseau électrique|Pannes généralisées récurrentes, rationnement et sous-investissement thermique.|Corpoelec"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "OPEP, Annual Statistical Bulletin 2024 (sources secondaires)", "EIA, Country Analysis Brief Venezuela"]
  },

  "ARG": {
    nom: "Argentine",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025 },
    resume: "L’Argentine dispose avec Vaca Muerta de l’une des plus importantes ressources de schiste hors Amérique du Nord, qui la fait basculer vers l’excédent énergétique (balance commerciale énergétique positive depuis 2024). Le gazoduc Perito Moreno réduit les importations de GNL et de gaz bolivien. Le régime d’incitation RIGI du gouvernement Milei vise à attirer les investissements dans les oléoducs d’export, le GNL et le lithium.",
    chiffres: {
      population_m: 46,
      prod_ej: 3.8,
      conso_ej: 3.5,
      conso_gj_hab: 77,
      elec_twh: 153,
      co2_mt: 176,
      dependance_pct: -8,
      petrole_prod_kbj: 924,
      gaz_prod_gm3: 47,
      charbon_prod_mt: 0.1,
      reserves_petrole_gb: 2.6,
      reserves_gaz_tm3: 0.4
    },
    mix_primaire: { petrole: 34, gaz: 46, charbon: 1, nucleaire: 3, hydro: 7, eolien: 4, solaire: 1, bio_autres: 4 },
    mix_elec:     { charbon: 2, gaz: 53, petrole: 4, nucleaire: 7, hydro: 17, eolien: 12, solaire: 3, bio_autres: 2 },
    tendance: [ [2016, 3.6], [2018, 3.5], [2020, 3.1], [2022, 3.6], [2024, 3.5] ],
    infrastructures: [
      "Vaca Muerta (Neuquén)|Formation de schiste de ~30 000 km² ; >50 % du pétrole et du gaz du pays, production de brut record en 2024-2025.|Secretaría de Energía",
      "Gazoduc Perito Moreno (ex-Néstor Kirchner)|Mis en service en 2023 (21 Mm³/j) ; permet de remplacer les importations de GNL en hiver.|Enarsa",
      "Oléoduc VMOS (Vaca Muerta Oil Sur)|Projet de 550 kb/j vers Punta Colorada (Río Negro), mise en service visée 2027 ; pierre angulaire de l’export de brut.|YPF",
      "Centrales d’Atucha et d’Embalse|3 réacteurs à eau lourde (~1,7 GW) ; projet CAREM de petit réacteur national ralenti.|NA-SA, CNEA",
      "Barrage de Yacyretá|3,2 GW, binational avec le Paraguay.|EBY"
    ],
    sites: [
      ["Vaca Muerta (Añelo)", "gisement", -38.35, -68.80],
      ["Centrale nucléaire d’Atucha", "nucleaire", -33.97, -59.21],
      ["Barrage de Yacyretá", "hydro", -27.48, -56.73],
      ["Terminal GNL d’Escobar", "gnl", -34.29, -58.80],
      ["Salar del Hombre Muerto (lithium)", "mine", -25.40, -67.10],
      ["Punta Colorada (VMOS)", "port", -41.70, -65.00]
    ],
    enjeux: [
      "Bascule exportatrice|Excédent énergétique depuis 2024 ; projets de GNL flottant (Southern Energy, navire Hilli Episeyo, ~2027) et exportations de gaz vers le Chili et le Brésil (via la Bolivie inversée).|Secretaría de Energía",
      "Instabilité macroéconomique|Contrôle des changes, inflation et revirements de politique tarifaire ont historiquement freiné l’investissement ; le RIGI offre 30 ans de stabilité fiscale.|Gouvernement argentin",
      "Lithium|Quatrième producteur mondial de lithium (triangle du lithium), capacités en forte croissance ; régime provincial des ressources.|USGS",
      "Fin des importations boliviennes|La Bolivie a cessé d’exporter du gaz vers l’Argentine en 2024 du fait de l’épuisement de ses champs.|Enarsa"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "Secretaría de Energía", "EIA", "USGS, Mineral Commodity Summaries 2025"]
  },

  /* ================================ EUROPE ================================ */

  "NOR": {
    nom: "Norvège",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025 },
    resume: "Premier fournisseur de gaz de l’Union européenne depuis 2022 (~30 % des importations) et grand exportateur de pétrole, la Norvège produit environ cinq fois l’énergie qu’elle consomme. Son électricité est quasi entièrement hydroélectrique. La sécurité de ses infrastructures sous-marines (gazoducs, câbles) est devenue un enjeu OTAN de premier plan depuis le sabotage de Nord Stream.",
    chiffres: {
      population_m: 5.6,
      prod_ej: 10.7,
      conso_ej: 2,
      conso_gj_hab: 356,
      elec_twh: 161,
      co2_mt: 36,
      dependance_pct: -436,
      petrole_prod_kbj: 2045,
      gaz_prod_gm3: 127,
      charbon_prod_mt: 0.1,
      reserves_petrole_gb: 5.9,
      reserves_gaz_tm3: 1.4
    },
    mix_primaire: { petrole: 19, gaz: 6, charbon: 2, nucleaire: 0, hydro: 61, eolien: 6, solaire: 0, bio_autres: 6 },
    mix_elec:     { charbon: 0, gaz: 0.5, petrole: 0.5, nucleaire: 0, hydro: 90, eolien: 8, solaire: 0.5, bio_autres: 0.5 },
    tendance: [ [2016, 2], [2018, 2], [2020, 2], [2022, 1.9], [2024, 2] ],
    infrastructures: [
      "Champ de Troll (mer du Nord)|Premier champ gazier d’Europe occidentale (~40 Gm³/an), traité à Kollsnes.|Equinor, Sodir",
      "Johan Sverdrup|Champ pétrolier géant (~755 kb/j de plateau), électrifié depuis la terre ; plus de 10 % de la production de la mer du Nord.|Equinor",
      "Hammerfest LNG (Melkøya)|Seule usine de GNL du pays (4,3 Mt/an), alimentée par Snøhvit en mer de Barents.|Equinor",
      "Réseau Gassco|~8 800 km de gazoducs vers l’Allemagne (Europipe I/II), la Belgique, la France (Franpipe), le Royaume-Uni (Langeled) et la Pologne (Baltic Pipe, 2022).|Gassco",
      "Interconnexions électriques|NordLink (Allemagne, 1,4 GW), North Sea Link (Royaume-Uni, 1,4 GW), câbles vers les Pays-Bas et le Danemark ; débat politique intérieur sur l’importation des prix européens.|Statnett",
      "Fonds souverain (GPFG)|Plus de 1 700 Md$ d’actifs alimentés par la rente pétrolière.|Norges Bank"
    ],
    sites: [
      ["Champ de Troll", "gisement", 60.65, 3.72],
      ["Johan Sverdrup", "gisement", 58.85, 2.55],
      ["Hammerfest LNG (Melkøya)", "gnl", 70.69, 23.60],
      ["Usine de traitement de Kollsnes", "gazoduc", 60.55, 4.84],
      ["Raffinerie de Mongstad", "raffinerie", 60.81, 5.03],
      ["Terminal de Kårstø", "gazoduc", 59.27, 5.52]
    ],
    enjeux: [
      "Sécurité des infrastructures sous-marines|Surveillance renforcée (marine, OTAN) depuis le sabotage de Nord Stream (2022) et les incidents de câbles en Baltique ; drones observés près des plateformes.|Forsvaret, OTAN",
      "Rôle de fournisseur pivot de l’UE|Exportations ~110-120 Gm³/an au maximum des capacités ; toute maintenance non planifiée fait bouger le TTF.|Gassco, ACER",
      "Déclin à long terme|Production gazière proche de son plateau ; nouvelles licences en Barents et en mer de Norvège nécessaires pour maintenir le niveau après 2030.|Sodir",
      "Prix de l’électricité|Écarts de prix Nord-Sud et contestation des interconnexions ; sortie du Parti du centre de la coalition en 2025 sur la question des directives énergétiques de l’UE.|Statnett, presse"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "Norwegian Offshore Directorate (Sodir)", "Gassco", "Statnett", "Ember"]
  },

  "GBR": {
    nom: "Royaume-Uni",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025 },
    resume: "Ancien exportateur net, le Royaume-Uni importe désormais ~40 % de son énergie (gaz norvégien, GNL américain et qatari) à mesure que la mer du Nord décline. Il est un leader mondial de l’éolien en mer et a fermé sa dernière centrale à charbon en septembre 2024. Le nouveau nucléaire (Hinkley Point C, Sizewell C) accumule retards et surcoûts.",
    chiffres: {
      population_m: 70,
      prod_ej: 4,
      conso_ej: 7,
      conso_gj_hab: 100,
      elec_twh: 292,
      co2_mt: 320,
      dependance_pct: 43,
      petrole_prod_kbj: 675,
      gaz_prod_gm3: 30,
      charbon_prod_mt: 0.1,
      reserves_petrole_gb: 2.2,
      reserves_gaz_tm3: 0.1
    },
    mix_primaire: { petrole: 38, gaz: 32, charbon: 2, nucleaire: 5, hydro: 0.5, eolien: 11, solaire: 2, bio_autres: 10 },
    mix_elec:     { charbon: 0, gaz: 31, petrole: 4, nucleaire: 12, hydro: 2, eolien: 29, solaire: 7, bio_autres: 15 },
    tendance: [ [2016, 8.1], [2018, 8.1], [2020, 7.1], [2022, 7.2], [2024, 7] ],
    infrastructures: [
      "Hornsea et Dogger Bank|Hornsea 1 et 2 (2,5 GW) parmi les plus grands parcs éoliens en mer au monde ; Dogger Bank (3,6 GW) en construction.|Ørsted, SSE",
      "Hinkley Point C (Somerset)|2 EPR (3,2 GW) ; mise en service repoussée à 2029-2031, coût estimé jusqu’à 46 Md£ (valeur 2015).|EDF",
      "Terminaux GNL de Milford Haven et Isle of Grain|South Hook (21 Mt/an, Qatar) et Grain (~15 Mt/an) : parmi les plus grandes capacités de regazéification d’Europe.|National Gas",
      "Interconnexions|~10 GW (France, Norvège, Belgique, Pays-Bas, Danemark depuis 2024 avec Viking Link).|NESO",
      "Raffinerie de Fawley|Plus grande raffinerie du pays (ExxonMobil) ; Grangemouth (Écosse) a cessé de raffiner en 2025 pour devenir un terminal d’import.|DESNZ"
    ],
    sites: [
      ["Hornsea 1 et 2", "centrale", 53.90, 1.90],
      ["Hinkley Point C", "nucleaire", 51.21, -3.13],
      ["Terminal GNL South Hook", "gnl", 51.70, -5.07],
      ["Terminal GNL d’Isle of Grain", "gnl", 51.44, 0.72],
      ["Raffinerie de Fawley", "raffinerie", 50.83, -1.33],
      ["Terminal de St Fergus", "gazoduc", 57.58, -1.84]
    ],
    enjeux: [
      "Exposition au prix du gaz|Le gaz fixe le prix de l’électricité la majeure partie du temps ; capacités de stockage très faibles (~2 % de la demande annuelle depuis la fermeture partielle de Rough).|Ofgem",
      "Clean Power 2030|Objectif d’un système électrique quasi décarboné en 2030 ; goulets d’étranglement de raccordement et coûts de réseau.|NESO",
      "Fermeture de Grangemouth|Dépendance accrue aux carburants importés ; il ne reste que quatre raffineries significatives.|DESNZ",
      "Sécurité des infrastructures|Incendie d’un poste électrique ayant fermé Heathrow (mars 2025) et surveillance de navires russes près des câbles et gazoducs.|NESO, Royal Navy"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "DESNZ, DUKES 2024", "NESO", "Ember"]
  },

  "FRA": {
    nom: "France",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025 },
    resume: "La France s’appuie sur le premier parc nucléaire d’Europe (57 réacteurs avec Flamanville 3) pour produire une électricité à plus de 90 % bas carbone, redevenue largement exportatrice après la crise de corrosion sous contrainte de 2022. Elle reste dépendante des importations pour la totalité de son pétrole, de son gaz et de son uranium. Le programme EPR2 (6 réacteurs) et la diversification de l’approvisionnement en uranium sont les chantiers stratégiques.",
    chiffres: {
      population_m: 69,
      prod_ej: 4.7,
      conso_ej: 9.1,
      conso_gj_hab: 131,
      elec_twh: 570,
      co2_mt: 255,
      dependance_pct: 48,
      petrole_prod_kbj: 10,
      gaz_prod_gm3: 0,
      charbon_prod_mt: 0,
      reserves_petrole_gb: 0.1,
      reserves_gaz_tm3: 0.0
    },
    mix_primaire: { petrole: 31, gaz: 13, charbon: 2, nucleaire: 37, hydro: 7, eolien: 5, solaire: 2, bio_autres: 3 },
    mix_elec:     { charbon: 0.5, gaz: 3, petrole: 2, nucleaire: 69, hydro: 10, eolien: 8, solaire: 6, bio_autres: 2 },
    tendance: [ [2016, 10], [2018, 10], [2020, 8.8], [2022, 8.3], [2024, 9.1] ],
    infrastructures: [
      "Flamanville 3 (EPR)|Réacteur de 1 650 MW raccordé au réseau en décembre 2024 après douze ans de retard ; coût estimé à ~13 Md€ (Cour des comptes : >20 Md€ tout compris).|EDF",
      "Parc nucléaire|57 réacteurs, ~63 GW ; production remontée à 320 TWh en 2023 puis 361 TWh en 2024 après le creux de 2022 (279 TWh).|RTE",
      "Cycle du combustible (Orano)|Usine d’enrichissement Georges Besse II (Tricastin), en extension de +30 % d’ici 2028 ; usine de retraitement de La Hague.|Orano",
      "Terminaux GNL|Dunkerque, Montoir-de-Bretagne, Fos Cavaou, Fos Tonkin et FSRU du Havre (2023) ; porte d’entrée majeure du GNL en Europe du Nord-Ouest.|GRTgaz, CRE",
      "Interconnexions électriques|~20 GW de capacité d’échange ; exportations nettes record de 89 TWh en 2024.|RTE",
      "Raffinage|7 raffineries métropolitaines (~1,1 Mb/j), dont Gonfreville (TotalEnergies) et Donges ; dépendance au diesel importé.|DGEC"
    ],
    sites: [
      ["Flamanville 3 (EPR)", "nucleaire", 49.54, -1.88],
      ["Centrale de Gravelines", "nucleaire", 51.01, 2.13],
      ["Site du Tricastin (enrichissement)", "nucleaire", 44.33, 4.73],
      ["Usine de La Hague", "nucleaire", 49.68, -1.88],
      ["Terminal GNL de Dunkerque", "gnl", 51.03, 2.24],
      ["Terminal GNL de Fos Cavaou", "gnl", 43.43, 4.87],
      ["Raffinerie de Gonfreville", "raffinerie", 49.48, 0.24],
      ["Barrage de Serre-Ponçon", "hydro", 44.47, 6.27]
    ],
    enjeux: [
      "Dépendance à l’uranium importé|Approvisionnement diversifié (Kazakhstan, Ouzbékistan, Australie, Canada) ; le Niger a retiré le permis d’Imouraren puis pris le contrôle de la Somaïr en 2024-2025.|Euratom, Orano",
      "Vieillissement du parc|Prolongation au-delà de 50-60 ans et épisodes de corrosion sous contrainte (2022) ; disponibilité exposée aux étés chauds (refroidissement).|ASNR, EDF",
      "Programme EPR2|Six réacteurs (Penly, Gravelines, Bugey), décision finale d’investissement attendue 2026, coût estimé >67 Md€.|EDF, Gouvernement",
      "GNL russe|La France reste une porte d’entrée du GNL de Yamal (Dunkerque, Montoir) ; transbordements interdits par l’UE depuis 2025 et sortie programmée du GNL russe d’ici 2027.|Commission européenne"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "RTE, Bilan électrique 2023 et 2024", "SDES, Bilan énergétique de la France", "Orano"]
  },

  "DEU": {
    nom: "Allemagne",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025, reserves: 2025 },
    resume: "Première économie d’Europe, l’Allemagne a dû remplacer en urgence le gaz russe (55 % de ses importations en 2021) par le gaz norvégien et le GNL, via des terminaux flottants installés en un temps record. Elle a fermé ses derniers réacteurs en avril 2023 et vise la sortie du charbon d’ici 2038. Les renouvelables dépassent 50 % de l’électricité, mais les goulets d’étranglement Nord-Sud et les prix industriels restent critiques.",
    chiffres: {
      population_m: 84,
      prod_ej: 4.1,
      conso_ej: 11.5,
      conso_gj_hab: 138,
      elec_twh: 500,
      co2_mt: 573,
      dependance_pct: 65,
      petrole_prod_kbj: 32,
      gaz_prod_gm3: 3.8,
      charbon_prod_mt: 84,
      reserves_petrole_gb: 0.1,
      reserves_gaz_tm3: 0.02
    },
    mix_primaire: { petrole: 37, gaz: 25, charbon: 14, nucleaire: 0, hydro: 2, eolien: 11, solaire: 6, bio_autres: 5 },
    mix_elec:     { charbon: 21, gaz: 17, petrole: 4, nucleaire: 0, hydro: 4, eolien: 27, solaire: 18, bio_autres: 9 },
    tendance: [ [2016, 13.8], [2018, 13.8], [2020, 12.6], [2022, 12.4], [2024, 11.5] ],
    infrastructures: [
      "Terminaux GNL flottants|Wilhelmshaven (2022), Brunsbüttel, Mukran (Rügen) : capacité cumulée >25 Gm³/an mise en place en moins de deux ans ; certains sous-utilisés.|BNetzA, DET",
      "Mines de lignite rhénanes et lusaciennes|Garzweiler, Hambach (RWE), Jänschwalde (LEAG) ; plus de 100 Mt de lignite en 2023 ; sortie fixée à 2030 en Rhénanie, 2038 ailleurs.|Statistik der Kohlenwirtschaft",
      "SuedLink et SuedOstLink|Lignes HVDC de ~2 et 4 GW pour acheminer l’éolien du Nord vers le Sud industriel, mise en service vers 2027-2028.|TenneT, TransnetBW",
      "Raffinerie PCK de Schwedt|Alimentée historiquement par Droujba ; parts de Rosneft Deutschland sous tutelle fédérale depuis 2022 ; approvisionnement via Rostock et brut kazakh.|BMWK",
      "Stockages de gaz|~23 Md m³ de capacité (Rehden, etc.), parmi les plus importantes d’Europe ; obligation de remplissage.|BNetzA"
    ],
    sites: [
      ["Terminal GNL de Wilhelmshaven", "gnl", 53.58, 8.15],
      ["Terminal GNL de Mukran", "gnl", 54.50, 13.62],
      ["Mine de Garzweiler", "mine", 51.06, 6.50],
      ["Centrale de Jänschwalde", "centrale", 51.83, 14.46],
      ["Raffinerie PCK de Schwedt", "raffinerie", 53.09, 14.25],
      ["Zone des fuites Nord Stream (Bornholm)", "gazoduc", 55.30, 15.80],
      ["Stockage de Rehden", "gazoduc", 52.60, 8.48]
    ],
    enjeux: [
      "Compétitivité industrielle|Prix du gaz et de l’électricité durablement supérieurs aux niveaux d’avant 2022 ; délocalisations dans la chimie (BASF) ; projet de prix industriel subventionné.|BMWK, Destatis",
      "Dunkelflaute et adéquation|Épisodes sans vent ni soleil (novembre-décembre 2024) provoquant des pics de prix en Europe ; appel d’offres pour ~10-20 GW de centrales à gaz « H2-ready ».|BNetzA",
      "Nord Stream|Sabotage de septembre 2022 ; enquête allemande ayant conduit à l’arrestation d’un suspect ukrainien en Italie en 2025.|Parquet fédéral (à confirmer)",
      "Actifs russes|Rosneft Deutschland (12 % du raffinage) toujours sous tutelle ; question d’une cession forcée, compliquée par les sanctions américaines contre Rosneft (octobre 2025).|BMWK"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "AG Energiebilanzen", "Bundesnetzagentur (SMARD)", "Ember"]
  },

  "NLD": {
    nom: "Pays-Bas",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025 },
    resume: "Longtemps exportateurs grâce au gisement géant de Groningue, fermé définitivement en 2024 après des séismes induits, les Pays-Bas sont devenus importateurs nets de gaz. Rotterdam reste le premier hub pétrolier et pétrochimique d’Europe et le TTF néerlandais la référence de prix du gaz européen. La congestion du réseau électrique freine désormais électrification et nouveaux raccordements.",
    chiffres: {
      population_m: 18,
      prod_ej: 0.7,
      conso_ej: 3.3,
      conso_gj_hab: 184,
      elec_twh: 135,
      co2_mt: 116,
      dependance_pct: 79,
      petrole_prod_kbj: 23,
      gaz_prod_gm3: 9.3,
      charbon_prod_mt: 0,
      reserves_petrole_gb: 0.1,
      reserves_gaz_tm3: 0.1
    },
    mix_primaire: { petrole: 47, gaz: 28, charbon: 5, nucleaire: 1, hydro: 0, eolien: 9, solaire: 6, bio_autres: 4 },
    mix_elec:     { charbon: 7, gaz: 35, petrole: 4, nucleaire: 3, hydro: 0, eolien: 25, solaire: 21, bio_autres: 5 },
    tendance: [ [2016, 3.8], [2018, 3.7], [2020, 3.6], [2022, 3.4], [2024, 3.3] ],
    infrastructures: [
      "Port de Rotterdam|Premier port d’Europe, cœur du hub ARA (Amsterdam-Rotterdam-Anvers) ; ~5 raffineries et des capacités de stockage pétrolier parmi les plus grandes au monde.|Port of Rotterdam",
      "Gate LNG (Maasvlakte) et EemsEnergyTerminal|Gate ~16 Gm³/an (extension en cours) ; FSRU d’Eemshaven installé en 2022.|Gasunie",
      "Gisement de Groningue|Ancien premier champ gazier d’Europe (2 800 Gm³ initiaux) ; production arrêtée en octobre 2023, fermeture légale en 2024.|NAM, SodM",
      "Centrale nucléaire de Borssele|Unique réacteur (485 MW) ; projet de deux à quatre nouveaux réacteurs à l’horizon 2035+.|EPZ",
      "Éolien en mer|~4,7 GW installés fin 2023 (Hollandse Kust, Borssele), objectif 21 GW en 2032.|RVO"
    ],
    sites: [
      ["Port de Rotterdam (Maasvlakte)", "port", 51.95, 4.05],
      ["Gate LNG", "gnl", 51.97, 4.03],
      ["EemsEnergyTerminal", "gnl", 53.45, 6.83],
      ["Gisement de Groningue", "gisement", 53.25, 6.78],
      ["Raffinerie Shell de Pernis", "raffinerie", 51.88, 4.38],
      ["Centrale de Borssele", "nucleaire", 51.43, 3.72]
    ],
    enjeux: [
      "Congestion du réseau|Des milliers d’entreprises en liste d’attente pour un raccordement ou une augmentation de puissance ; investissements TenneT massifs.|TenneT, ACM",
      "TTF, prix directeur|Le Title Transfer Facility est la référence des prix du gaz en Europe ; sensibilité aux maintenances norvégiennes et aux flux de GNL.|ICE Endex",
      "Dépendance au GNL|La fin de Groningue accroît la dépendance aux importations de GNL et de gaz norvégien.|Gasunie",
      "Risque sismique et compensation|Indemnisations des dommages liés aux séismes de Groningue, sujet politique majeur.|SodM"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "CBS", "Gasunie", "Ember"]
  },

  "ITA": {
    nom: "Italie",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025 },
    resume: "Très dépendante des importations (~75 %), l’Italie a remplacé le gaz russe principalement par le gaz algérien (TransMed), azerbaïdjanais (TAP) et le GNL. Rome se positionne en « hub gazier » de la Méditerranée et a lancé le plan Mattei pour l’Afrique. Le gouvernement prépare un retour au nucléaire, abandonné par référendum en 1987.",
    chiffres: {
      population_m: 59,
      prod_ej: 1.1,
      conso_ej: 6.1,
      conso_gj_hab: 104,
      elec_twh: 265,
      co2_mt: 294,
      dependance_pct: 82,
      petrole_prod_kbj: 84,
      gaz_prod_gm3: 3,
      charbon_prod_mt: 0,
      reserves_petrole_gb: 0.5,
      reserves_gaz_tm3: 0.04
    },
    mix_primaire: { petrole: 42, gaz: 35, charbon: 2, nucleaire: 0, hydro: 8, eolien: 3, solaire: 5, bio_autres: 5 },
    mix_elec:     { charbon: 1, gaz: 47, petrole: 3, nucleaire: 0, hydro: 16, eolien: 8, solaire: 17, bio_autres: 8 },
    tendance: [ [2016, 6.6], [2018, 6.7], [2020, 6], [2022, 6.3], [2024, 6.1] ],
    infrastructures: [
      "TransMed (Enrico Mattei)|Gazoduc Algérie – Tunisie – Sicile (~33 Gm³/an), arrivée à Mazara del Vallo ; l’Algérie est le premier fournisseur (~35 %).|Snam, Sonatrach",
      "TAP (Trans Adriatic Pipeline)|Arrivée à Melendugno (Pouilles), ~10 Gm³/an de gaz azerbaïdjanais, extension en cours.|TAP AG",
      "Greenstream|Gazoduc Libye – Gela (Sicile), flux erratiques liés à l’instabilité libyenne.|Eni",
      "Terminaux GNL|Adriatic LNG (Rovigo), Panigaglia, OLT Livourne, FSRU de Piombino (2023) et de Ravenne (2025).|Snam",
      "Raffinerie ISAB de Priolo (Sicile)|~320 kb/j, cédée par Lukoil au fonds chypriote Goi Energy en 2023 sous contrôle gouvernemental (« golden power »).|MIMIT"
    ],
    sites: [
      ["Arrivée TransMed (Mazara del Vallo)", "gazoduc", 37.65, 12.59],
      ["Terminal TAP de Melendugno", "gazoduc", 40.30, 18.40],
      ["Arrivée Greenstream (Gela)", "gazoduc", 37.07, 14.25],
      ["Adriatic LNG (Rovigo)", "gnl", 45.09, 12.59],
      ["FSRU de Piombino", "gnl", 42.93, 10.53],
      ["Raffinerie ISAB (Priolo)", "raffinerie", 37.15, 15.20],
      ["Raffinerie Sarroch (Sardaigne)", "raffinerie", 39.08, 9.02]
    ],
    enjeux: [
      "Concentration sur l’Afrique du Nord|Dépendance au gaz algérien et risque libyen ; le plan Mattei vise à sécuriser des volumes contre investissements.|MASE",
      "Retour au nucléaire|Projet de loi-cadre adopté en conseil des ministres en 2025 pour réintroduire le nucléaire (SMR) ; échéance réelle au-delà de 2035.|Gouvernement italien (à confirmer)",
      "Prix de l’électricité|Parmi les plus élevés d’Europe (PUN), le gaz fixant le prix marginal ; mécanismes de soutien à l’industrie énergivore.|ARERA",
      "Risque sismique et géopolitique en Méditerranée|Infrastructures critiques en Sicile exposées ; trafic de migrants et sécurité maritime.|Snam"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "MASE, Bilancio energetico", "Terna", "Snam"]
  },

  "ESP": {
    nom: "Espagne",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025 },
    resume: "L’Espagne est un leader européen du solaire et de l’éolien (plus de 50 % de l’électricité renouvelable en 2023-2024) et détient un tiers des capacités de regazéification de l’UE, mais reste une « île énergétique » faiblement interconnectée avec la France. La panne générale ibérique du 28 avril 2025 a relancé le débat sur l’inertie du réseau, le stockage et la fermeture programmée du nucléaire (2027-2035).",
    chiffres: {
      population_m: 49,
      prod_ej: 1.8,
      conso_ej: 5.8,
      conso_gj_hab: 118,
      elec_twh: 288,
      co2_mt: 210,
      dependance_pct: 69,
      petrole_prod_kbj: 2,
      gaz_prod_gm3: 0,
      charbon_prod_mt: 0,
      reserves_petrole_gb: 0.15,
      reserves_gaz_tm3: 0.0
    },
    mix_primaire: { petrole: 46, gaz: 17, charbon: 2, nucleaire: 8, hydro: 5, eolien: 9, solaire: 8, bio_autres: 5 },
    mix_elec:     { charbon: 0.5, gaz: 22, petrole: 3, nucleaire: 19, hydro: 11, eolien: 20, solaire: 22, bio_autres: 2 },
    tendance: [ [2016, 5.7], [2018, 5.9], [2020, 5.1], [2022, 5.7], [2024, 5.8] ],
    infrastructures: [
      "Terminaux GNL|Six terminaux en service (Barcelone, Sagunto, Carthagène, Huelva, Bilbao, Mugardos) plus El Musel (Gijón) : ~33 % de la capacité de regazéification de l’UE.|Enagás",
      "Medgaz|Gazoduc direct Algérie – Almería (~10,5 Gm³/an) ; le gazoduc Maghreb-Europe via le Maroc est fermé par Alger depuis novembre 2021.|Enagás, Sonatrach",
      "Parc nucléaire|7 réacteurs (~7,1 GW) ; fermeture prévue entre 2027 (Almaraz I) et 2035, contestée après la panne de 2025.|Foro Nuclear, MITECO",
      "Interconnexions avec la France|~3 GW (moins de 3 % de la capacité installée) ; projet sous-marin du golfe de Gascogne (+2,2 GW) attendu vers 2028.|REE, RTE",
      "Raffinage|Raffineries de Carthagène (Repsol, ~220 kb/j), Algésiras-San Roque (Moeve) ; l’Espagne est exportatrice nette de produits raffinés.|Cores"
    ],
    sites: [
      ["Terminal GNL de Barcelone", "gnl", 41.34, 2.16],
      ["Terminal GNL de Huelva", "gnl", 37.21, -6.93],
      ["Arrivée Medgaz (Almería)", "gazoduc", 36.84, -2.40],
      ["Centrale nucléaire d’Almaraz", "nucleaire", 39.81, -5.70],
      ["Raffinerie de Carthagène", "raffinerie", 37.58, -0.97],
      ["Raffinerie de San Roque", "raffinerie", 36.18, -5.39]
    ],
    enjeux: [
      "Panne générale du 28 avril 2025|Effondrement du système ibérique (~15 GW perdus en secondes) ; rapports officiels pointant des défauts de contrôle de tension ; débat sur l’inertie, le stockage et les services système.|REE, ENTSO-E",
      "Isolement électrique|Interconnexion très inférieure à l’objectif européen de 15 % ; écrêtements et prix négatifs fréquents aux heures solaires.|REE",
      "GNL russe|L’Espagne a été l’un des principaux importateurs de GNL de Yamal en 2023-2024 ; sortie imposée par le règlement européen d’ici 2027.|Commission européenne",
      "Relations avec l’Algérie|Crise diplomatique de 2022 (Sahara occidental) ayant pesé sur les prix et les volumes contractuels.|Sonatrach"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "Red Eléctrica (REE)", "Enagás", "Ember"]
  },

  "POL": {
    nom: "Pologne",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025 },
    resume: "La Pologne reste le pays le plus dépendant du charbon de l’UE (~60 % de l’électricité), mais s’est affranchie du gaz russe grâce au terminal GNL de Świnoujście et au Baltic Pipe norvégien (2022). Elle prépare sa première centrale nucléaire (AP1000 en Poméranie) et développe l’éolien en mer baltique. Varsovie est aussi le principal hub logistique énergétique pour l’Ukraine.",
    chiffres: {
      population_m: 36,
      prod_ej: 1.9,
      conso_ej: 4.1,
      conso_gj_hab: 111,
      elec_twh: 173,
      co2_mt: 284,
      dependance_pct: 52,
      petrole_prod_kbj: 18,
      gaz_prod_gm3: 5.3,
      charbon_prod_mt: 81,
      reserves_petrole_gb: 0.1,
      reserves_gaz_tm3: 0.1
    },
    mix_primaire: { petrole: 35, gaz: 19, charbon: 33, nucleaire: 0, hydro: 0.5, eolien: 6, solaire: 3, bio_autres: 4 },
    mix_elec:     { charbon: 50, gaz: 14, petrole: 4, nucleaire: 0, hydro: 1, eolien: 14, solaire: 11, bio_autres: 6 },
    tendance: [ [2016, 4.1], [2018, 4.4], [2020, 4.1], [2022, 4.3], [2024, 4.1] ],
    infrastructures: [
      "Centrale de Bełchatów|~5 GW au lignite, plus grande centrale thermique d’Europe et premier émetteur de CO2 de l’UE.|PGE",
      "Terminal GNL de Świnoujście|Capacité portée à ~8,3 Gm³/an en 2024 ; un FSRU à Gdańsk est prévu vers 2027-2028.|Gaz-System",
      "Baltic Pipe|Gazoduc Norvège – Danemark – Pologne (10 Gm³/an) en service depuis fin 2022.|Gaz-System, Energinet",
      "Raffinerie de Płock (Orlen)|~330 kb/j ; approvisionnement russe par Droujba arrêté début 2023, remplacé par le Naftoport de Gdańsk.|Orlen",
      "Première centrale nucléaire (Lubiatowo-Kopalino)|3 réacteurs AP1000 (Westinghouse-Bechtel) ; aide d’État validée par la Commission en 2025, mise en service visée ~2036.|PEJ"
    ],
    sites: [
      ["Centrale de Bełchatów", "centrale", 51.27, 19.33],
      ["Terminal GNL de Świnoujście", "gnl", 53.91, 14.27],
      ["Raffinerie de Płock", "raffinerie", 52.57, 19.66],
      ["Naftoport de Gdańsk", "port", 54.40, 18.68],
      ["Site nucléaire de Lubiatowo-Kopalino", "nucleaire", 54.81, 17.80],
      ["Bassin houiller de Haute-Silésie", "mine", 50.20, 19.00]
    ],
    enjeux: [
      "Sortie du charbon et ETS|Coût élevé du carbone sur un mix charbonnier ; accord social prévoyant la fermeture des mines d’ici 2049 ; tensions avec le marché carbone ETS2 (2027).|Ministère du Climat",
      "Hub de soutien à l’Ukraine|Flux de carburants, de gaz et d’électricité vers l’Ukraine ; infrastructures frontalières jugées sensibles (sabotages et incendies attribués à la Russie en 2024-2025).|Gouvernement polonais",
      "Sécurité de la Baltique|Protection du Baltic Pipe, des câbles et du futur éolien en mer face aux activités de la flotte fantôme russe.|OTAN",
      "Financement nucléaire|Coût du premier programme (~45 Md€) et calendrier serré ; choix des sites suivants en discussion.|PEJ"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "ARE (Agencja Rynku Energii)", "PSE", "Ember"]
  },

  "UKR": {
    nom: "Ukraine",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025 },
    resume: "Le système énergétique ukrainien est une cible systématique de la guerre : la Russie occupe la centrale de Zaporijjia (6 GW, la plus grande d’Europe) et a détruit une large part des capacités thermiques et hydroélectriques en 2024-2025. Le pays a mis fin au transit de gaz russe vers l’UE le 1er janvier 2025 et s’appuie sur son nucléaire, ses importations d’électricité européennes et ses grands stockages souterrains. Les données 2023 sont très incertaines (population et périmètre territorial).",
    chiffres: {
      population_m: 39,
      prod_ej: 1.5,
      conso_ej: 2.2,
      conso_gj_hab: 56,
      elec_twh: 105,
      co2_mt: 139,
      dependance_pct: 30,
      petrole_prod_kbj: 51,
      gaz_prod_gm3: 16,
      charbon_prod_mt: 19,
      reserves_petrole_gb: 0.4,
      reserves_gaz_tm3: 1.1
    },
    mix_primaire: { petrole: 18, gaz: 33, charbon: 18, nucleaire: 22, hydro: 5, eolien: 0, solaire: 2, bio_autres: 2 },
    mix_elec:     { charbon: 18, gaz: 6, petrole: 0.5, nucleaire: 52, hydro: 10, eolien: 1.5, solaire: 7, bio_autres: 5 },
    tendance: [ [2016, 3.8], [2018, 3.6], [2020, 3.3], [2022, 2.2], [2024, 2.2] ],
    infrastructures: [
      "Centrale nucléaire de Zaporijjia|6 réacteurs VVER (5,7 GW) occupés par la Russie depuis mars 2022, à l’arrêt froid ; alimentation externe perdue à plusieurs reprises, présence permanente de l’AIEA.|AIEA",
      "Parc nucléaire sous contrôle ukrainien|Rivne, Khmelnytskyï et Ukraine-Sud (9 réacteurs, ~7,8 GW) : socle de l’alimentation électrique, sous-stations régulièrement frappées.|Energoatom",
      "Stockages souterrains de gaz|~31 Gm³ de capacité, les plus grands d’Europe, concentrés dans l’ouest (Bilche-Volytsia) ; frappés par missiles en 2024.|Naftogaz",
      "Barrage de Kakhovka|Détruit le 6 juin 2023, perte du réservoir et de 335 MW ; conséquences sur le refroidissement de Zaporijjia.|Ukrhydroenergo",
      "Synchronisation avec ENTSO-E|Raccordement d’urgence au réseau européen en mars 2022 ; capacité d’import portée à ~2,1 GW.|Ukrenergo, ENTSO-E"
    ],
    sites: [
      ["Centrale de Zaporijjia (occupée)", "nucleaire", 47.51, 34.59],
      ["Centrale de Khmelnytskyï", "nucleaire", 50.30, 26.65],
      ["Centrale de Rivne", "nucleaire", 51.33, 25.89],
      ["Barrage de Kakhovka (détruit)", "hydro", 46.78, 33.37],
      ["Stockage de Bilche-Volytsia", "gazoduc", 49.40, 23.80],
      ["Champ gazier de Chebelynka", "gisement", 49.43, 36.48],
      ["Raffinerie de Krementchouk", "raffinerie", 49.08, 33.37]
    ],
    enjeux: [
      "Frappes contre le système électrique|Perte de ~9 GW de production en 2024 ; coupures programmées prolongées ; campagne russe contre la production de gaz en 2025 (perte d’une large part de la production de Naftogaz selon les estimations).|Ukrenergo, Naftogaz (à confirmer)",
      "Fin du transit gazier russe|Le contrat Gazprom – Naftogaz a expiré le 31 décembre 2024 ; perte de recettes de transit et tensions avec la Slovaquie et la Hongrie.|Naftogaz",
      "Sûreté nucléaire|Risque permanent à Zaporijjia (lignes externes, refroidissement) et frappes près des sous-stations des centrales en service.|AIEA",
      "Frappes ukrainiennes en profondeur|Drones visant les raffineries et terminaux russes, levier de pression sur les recettes pétrolières de Moscou.|Presse internationale"
    ],
    sources: ["AIE, Ukraine’s Energy Security and the Coming Winter (2024)", "Energy Institute, Statistical Review 2024", "Naftogaz", "AIEA"]
  },

  "TUR": {
    nom: "Turquie",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025 },
    resume: "Importatrice d’environ 70 % de son énergie, la Turquie se veut corridor et hub gazier entre la Russie, la Caspienne, le Moyen-Orient et l’Europe (TurkStream, TANAP, Blue Stream). Elle contrôle les détroits, passage obligé des exportations pétrolières de la mer Noire, et construit avec Rosatom sa première centrale nucléaire (Akkuyu). La mise en production du gaz de Sakarya (2023) et du pétrole de Gabar réduit marginalement la dépendance.",
    chiffres: {
      population_m: 86,
      prod_ej: 2.4,
      conso_ej: 7.5,
      conso_gj_hab: 88,
      elec_twh: 354,
      co2_mt: 486,
      dependance_pct: 69,
      petrole_prod_kbj: 125,
      gaz_prod_gm3: 3.1,
      charbon_prod_mt: 76,
      reserves_petrole_gb: 0.4,
      reserves_gaz_tm3: 0.5
    },
    mix_primaire: { petrole: 31, gaz: 24, charbon: 24, nucleaire: 0, hydro: 9, eolien: 4, solaire: 4, bio_autres: 4 },
    mix_elec:     { charbon: 34, gaz: 22, petrole: 0.5, nucleaire: 0, hydro: 16, eolien: 11, solaire: 11, bio_autres: 6 },
    tendance: [ [2016, 6], [2018, 6.4], [2020, 6.6], [2022, 7.1], [2024, 7.5] ],
    infrastructures: [
      "TurkStream|Gazoduc de 31,5 Gm³/an sous la mer Noire (arrivée à Kıyıköy) ; seule route restante du gaz russe vers l’Europe depuis janvier 2025.|Gazprom, BOTAŞ",
      "BTC et terminal de Ceyhan|Oléoduc Bakou – Tbilissi – Ceyhan (1,2 Mb/j) ; Ceyhan reçoit aussi le brut kurde irakien (Kirkouk-Ceyhan, arrêté de mars 2023 à septembre 2025).|BOTAŞ, BP",
      "TANAP|Tronçon turc du corridor gazier sud (16 Gm³/an), du Caucase à la frontière grecque.|TANAP",
      "Centrale nucléaire d’Akkuyu|4 VVER-1200 (4,8 GW) construits et détenus par Rosatom ; premier réacteur attendu 2025-2026.|Rosatom",
      "Champ gazier de Sakarya (mer Noire)|Découverte de ~710 Gm³ ; premier gaz en avril 2023 via Filyos, objectif ~14 Gm³/an en phase 2.|TPAO",
      "Raffinerie STAR (Aliağa)|~210 kb/j (SOCAR) ; avec Tüpraş, la Turquie est devenue un important réexportateur de produits issus de brut russe.|SOCAR"
    ],
    sites: [
      ["Arrivée TurkStream (Kıyıköy)", "gazoduc", 41.63, 28.10],
      ["Terminal de Ceyhan", "oleoduc", 36.85, 35.93],
      ["Centrale d’Akkuyu", "nucleaire", 36.14, 33.53],
      ["Usine de Filyos (gaz de Sakarya)", "gisement", 41.56, 32.02],
      ["Raffinerie STAR (Aliağa)", "raffinerie", 38.79, 26.95],
      ["Détroit du Bosphore", "port", 41.12, 29.07],
      ["Barrage Atatürk", "hydro", 37.48, 38.32]
    ],
    enjeux: [
      "Détroits turcs|Bosphore et Dardanelles : ~3 Mb/j de pétrole et de produits ; la convention de Montreux encadre le passage, contrôle accru des pétroliers de la flotte fantôme.|EIA",
      "Dépendance à la Russie|~40 % du gaz importé et première source de brut ; Akkuyu crée une dépendance nucléaire de long terme.|EPDK",
      "Ambition de hub gazier|Projet de hub en Thrace pour commercialiser du gaz russe et caspien ; méfiance de l’UE sur l’origine des molécules.|BOTAŞ",
      "Oléoduc Kirkouk-Ceyhan|Suspendu en 2023 après un arbitrage de la CCI favorable à Bagdad ; reprise des exportations kurdes fin septembre 2025.|CCI, Gouvernement irakien (à confirmer)"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "EPDK", "TEİAŞ", "Ember"]
  },

  "RUS": {
    nom: "Russie",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025, reserves: 2025 },
    resume: "Deuxième producteur mondial de gaz et troisième de pétrole, la Russie a réorienté l’essentiel de ses exportations vers la Chine, l’Inde et la Turquie après l’embargo européen de 2022-2023, au prix de décotes importantes et d’une « flotte fantôme » de pétroliers. Ses exportations de gaz par gazoduc vers l’Europe se sont effondrées. Rosatom conserve une position dominante dans l’enrichissement et la construction nucléaire à l’export.",
    chiffres: {
      population_m: 144,
      prod_ej: 60,
      conso_ej: 32.6,
      conso_gj_hab: 227,
      elec_twh: 1193,
      co2_mt: 1767,
      dependance_pct: -84,
      petrole_prod_kbj: 10507,
      gaz_prod_gm3: 622,
      charbon_prod_mt: 476,
      reserves_petrole_gb: 90,
      reserves_gaz_tm3: 43.39
    },
    mix_primaire: { petrole: 24, gaz: 53, charbon: 12, nucleaire: 6, hydro: 6, eolien: 0, solaire: 0, bio_autres: 0 },
    mix_elec:     { charbon: 18, gaz: 45, petrole: 1, nucleaire: 18, hydro: 17, eolien: 0.5, solaire: 0, bio_autres: 0.5 },
    tendance: [ [2016, 29.1], [2018, 30.4], [2020, 29.1], [2022, 31.1], [2024, 32.6] ],
    infrastructures: [
      "Ports baltiques et mer Noire|Primorsk, Ust-Louga (Baltique) et Novorossiïsk (mer Noire, incl. terminal CPC kazakh) : principaux points de sortie maritimes du brut et des produits.|Transneft",
      "Oléoduc ESPO et port de Kozmino|~1,6 Mb/j vers la Chine (branche de Skovorodino) et le Pacifique ; brut ESPO très prisé en Asie.|Transneft",
      "Force de Sibérie|Gazoduc vers la Chine, plateau de 38 Gm³/an atteint fin 2024 ; Force de Sibérie 2 (50 Gm³/an via la Mongolie) objet d’un mémorandum en septembre 2025, prix non finalisé.|Gazprom (à confirmer)",
      "Yamal LNG (Sabetta)|~20 Mt/an (Novatek, TotalEnergies 20 %), livré pour partie en Europe ; Arctic LNG 2 sanctionné par les États-Unis.|Novatek",
      "Oléoduc Droujba|Branche sud encore active vers la Hongrie et la Slovaquie ; cible de frappes de drones ukrainiens en 2025.|Transneft",
      "Rosatom|~40 % de la capacité mondiale d’enrichissement ; projets à l’export (Akkuyu, El-Dabaa, Rooppur, Paks II).|Rosatom, WNA"
    ],
    sites: [
      ["Port de Primorsk", "port", 60.35, 28.62],
      ["Port d’Ust-Louga", "port", 59.67, 28.40],
      ["Novorossiïsk (Sheskharis et CPC)", "port", 44.72, 37.79],
      ["Port de Kozmino (ESPO)", "port", 42.73, 133.03],
      ["Yamal LNG (Sabetta)", "gnl", 71.27, 72.07],
      ["Champ de Samotlor", "gisement", 61.20, 76.80],
      ["Champ gazier de Bovanenkovo", "gisement", 70.40, 68.40],
      ["Centrale nucléaire de Léningrad", "nucleaire", 59.85, 29.07]
    ],
    enjeux: [
      "Sanctions et plafond de prix|Embargo UE sur le brut (décembre 2022) et les produits (février 2023) ; plafond G7 à 60 $/b abaissé par l’UE à 47,6 $/b en septembre 2025 ; sanctions américaines contre Rosneft et Lukoil (octobre 2025).|Conseil de l’UE, OFAC",
      "Flotte fantôme|Plusieurs centaines de pétroliers anciens, mal assurés, ciblés par des listes de sanctions successives ; risques de marée noire en Baltique et contrôles accrus par les États côtiers.|Commission européenne, Kpler",
      "Frappes de drones ukrainiens|Raffineries (jusqu’à ~15-20 % des capacités affectées à certains moments de 2025) et terminaux d’export visés ; pénuries d’essence régionales.|Reuters (à confirmer)",
      "Pivot vers l’Asie|La Chine et l’Inde absorbent ~80 % des exportations de brut ; dépendance croissante envers quelques acheteurs et décotes.|AIE, Oil Market Report",
      "Fin du transit via l’Ukraine|Depuis le 1er janvier 2025, le gaz russe n’atteint l’UE que par TurkStream et le GNL.|Gazprom"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "AIE, Oil Market Report", "OPEP, Annual Statistical Bulletin 2024", "Kpler / CREA (suivi des exportations)"]
  },

  "KAZ": {
    nom: "Kazakhstan",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025, reserves: 2025 },
    resume: "Premier producteur mondial d’uranium (~43 % de l’offre) et important exportateur de pétrole, le Kazakhstan exporte ~80 % de son brut via l’oléoduc CPC jusqu’au terminal russe de Novorossiïsk, ce qui en fait un otage des relations russo-occidentales. Sa production électrique reste dominée par le charbon d’Ekibastouz. L’extension de Tengiz (2025) accroît la production mais fragilise sa conformité aux quotas OPEP+.",
    chiffres: {
      population_m: 21,
      prod_ej: 7.5,
      conso_ej: 3.1,
      conso_gj_hab: 149,
      elec_twh: 124,
      co2_mt: 310,
      dependance_pct: -141,
      petrole_prod_kbj: 2147,
      gaz_prod_gm3: 28,
      charbon_prod_mt: 120,
      reserves_petrole_gb: 30,
      reserves_gaz_tm3: 1.83
    },
    mix_primaire: { petrole: 22, gaz: 24, charbon: 48, nucleaire: 0, hydro: 3, eolien: 1, solaire: 0.5, bio_autres: 2 },
    mix_elec:     { charbon: 54, gaz: 29, petrole: 1, nucleaire: 0, hydro: 8, eolien: 5, solaire: 2, bio_autres: 1 },
    tendance: [ [2016, 2.6], [2018, 2.8], [2020, 2.6], [2022, 2.9], [2024, 3.1] ],
    infrastructures: [
      "Champ de Tengiz|Tengizchevroil (Chevron 50 %) ; le projet d’expansion FGP démarré en 2025 porte la capacité à ~1 Mb/j.|TCO",
      "Champ offshore de Kachagan|Mer Caspienne, ~400 kb/j ; projet le plus coûteux de l’histoire pétrolière (>50 Md$), arbitrages fiscaux avec le consortium NCOC.|NCOC",
      "Champ de Karatchaganak|Gaz à condensats (Eni, Shell) ; une partie du gaz est traitée à Orenbourg en Russie.|KPO",
      "Oléoduc CPC (Caspian Pipeline Consortium)|~1,5 Mb/j de Tengiz à Novorossiïsk ; perturbations répétées (décisions de justice russes, tempêtes, attaque de drone contre une station de pompage en février 2025).|CPC",
      "Kazatomprom|~21 000 tU produites en 2023 par lixiviation in situ (bassin du Chu-Saryssu) ; partenaires Orano, Cameco, CGN, Rosatom.|Kazatomprom"
    ],
    sites: [
      ["Champ de Tengiz", "gisement", 46.15, 53.38],
      ["Champ de Kachagan", "gisement", 46.30, 51.70],
      ["Champ de Karatchaganak", "gisement", 51.37, 53.06],
      ["Mines d’uranium d’Inkaï (Chu-Saryssu)", "mine", 45.30, 67.50],
      ["Bassin houiller d’Ekibastouz", "mine", 51.73, 75.32],
      ["Raffinerie d’Atyraou", "raffinerie", 47.08, 51.93]
    ],
    enjeux: [
      "Dépendance au corridor russe|~80 % des exportations de brut transitent par le terminal CPC en Russie ; route transcaspienne via Bakou (BTC) en développement mais limitée.|EIA, CPC",
      "Quotas OPEP+|Surproduction chronique par rapport au quota, aggravée par la montée en charge de Tengiz ; la production est surtout le fait des majors étrangères.|OPEP",
      "Nucléaire civil|Référendum d’octobre 2024 favorable ; Rosatom désigné chef de file de la première centrale (2025), CNNC pour une seconde.|Gouvernement kazakh",
      "Uranium et marché occidental|Objectifs de production revus à la baisse (pénurie d’acide sulfurique) ; volumes croissants orientés vers la Chine.|Kazatomprom"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "EIA, Country Analysis Brief Kazakhstan", "Kazatomprom", "World Nuclear Association"]
  },

  "AZE": {
    nom: "Azerbaïdjan",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025, reserves: 2025 },
    resume: "Petit producteur à l’échelle mondiale mais acteur géopolitique clé, l’Azerbaïdjan alimente l’Europe via le corridor gazier sud (SCP – TANAP – TAP) et la Méditerranée via l’oléoduc BTC. L’UE a signé en 2022 un protocole visant 20 Gm³/an d’ici 2027. La production pétrolière d’ACG décline tandis que le gaz (Shah Deniz, Absheron) progresse.",
    chiffres: {
      population_m: 10,
      prod_ej: 2.9,
      conso_ej: 0.7,
      conso_gj_hab: 73,
      elec_twh: 28,
      co2_mt: 38,
      dependance_pct: -286,
      petrole_prod_kbj: 572,
      gaz_prod_gm3: 39,
      charbon_prod_mt: 0,
      reserves_petrole_gb: 7,
      reserves_gaz_tm3: 1.9
    },
    mix_primaire: { petrole: 34, gaz: 61, charbon: 0, nucleaire: 0, hydro: 3, eolien: 0, solaire: 0.5, bio_autres: 2 },
    mix_elec:     { charbon: 0, gaz: 88, petrole: 0, nucleaire: 0, hydro: 11, eolien: 0.5, solaire: 0, bio_autres: 0.5 },
    tendance: [ [2016, 0.6], [2018, 0.6], [2020, 0.7], [2022, 0.8], [2024, 0.7] ],
    infrastructures: [
      "Azeri-Chirag-Gunashli (ACG)|Complexe offshore opéré par BP, ~400 kb/j en déclin ; contrat de partage de production prolongé jusqu’en 2049.|BP, SOCAR",
      "Shah Deniz|Champ gazier géant (~27 Gm³/an), source principale des exportations vers la Turquie et l’Europe.|BP",
      "Terminal de Sangachal|Point de départ du BTC et du gazoduc du Caucase Sud (SCP).|BP",
      "Corridor gazier sud|SCP – TANAP – TAP : ~12-13 Gm³/an livrés à l’Europe en 2024 (Italie, Grèce, Bulgarie, Hongrie…).|TAP AG, SOCAR",
      "BTC|Oléoduc de 1 768 km jusqu’à Ceyhan ; transporte aussi du brut kazakh et turkmène ; fournit une part importante du brut israélien.|BP"
    ],
    sites: [
      ["Complexe ACG", "gisement", 40.05, 51.00],
      ["Champ de Shah Deniz", "gisement", 39.95, 50.30],
      ["Terminal de Sangachal", "oleoduc", 40.18, 49.47],
      ["Terminal de Supsa (Géorgie)", "port", 42.02, 41.77],
      ["Raffinerie Heydar Aliyev (Bakou)", "raffinerie", 40.36, 49.94]
    ],
    enjeux: [
      "Fournisseur alternatif de l’UE|Objectif de 20 Gm³/an d’ici 2027 conditionné à de nouveaux investissements amont et à l’extension de TAP ; soupçons de réexportation de gaz russe via des échanges (swaps).|Commission européenne",
      "Normalisation avec l’Arménie|Accord de paix paraphé à Washington en août 2025, avec un corridor de transit (« route Trump ») via le Siunik.|Presse internationale (à confirmer)",
      "Relations avec la Russie|Tensions après le crash de l’avion d’AZAL (décembre 2024) ; Moscou reste un partenaire gazier (importations et swaps).|Presse internationale",
      "Dépendance budgétaire|Hydrocarbures : ~90 % des exportations et l’essentiel des recettes publiques (fonds SOFAZ).|SOFAZ"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "EIA, Country Analysis Brief Azerbaijan", "SOCAR", "BP Azerbaijan"]
  },

  /* ============================= MOYEN-ORIENT ============================= */

  "SAU": {
    nom: "Arabie saoudite",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2024, co2: 2025, population: 2025, reserves: 2025 },
    resume: "Leader de fait de l’OPEP+ et détentrice de la principale capacité de production inutilisée au monde (~3 Mb/j en 2023-2024), l’Arabie saoudite pilote l’équilibre du marché pétrolier. Elle brûle encore du brut pour produire de l’électricité, ce que Vision 2030 vise à remplacer par le gaz (Jafurah) et le solaire. L’oléoduc Est-Ouest vers Yanbu offre une alternative partielle au détroit d’Ormuz.",
    chiffres: {
      population_m: 37,
      prod_ej: 27.7,
      conso_ej: 11.8,
      conso_gj_hab: 320,
      elec_twh: 455,
      co2_mt: 638,
      dependance_pct: -134,
      petrole_prod_kbj: 11114,
      gaz_prod_gm3: 138,
      charbon_prod_mt: 0,
      reserves_petrole_gb: 266,
      reserves_gaz_tm3: 9.79
    },
    mix_primaire: { petrole: 62, gaz: 37, charbon: 0, nucleaire: 0, hydro: 0, eolien: 0, solaire: 0.5, bio_autres: 0.5 },
    mix_elec:     { charbon: 0, gaz: 63, petrole: 34, nucleaire: 0, hydro: 0, eolien: 0.5, solaire: 2, bio_autres: 0.5 },
    tendance: [ [2016, 11.4], [2018, 11.2], [2020, 10.4], [2022, 11.3], [2024, 11.8] ],
    infrastructures: [
      "Champ de Ghawar|Plus grand champ pétrolier conventionnel au monde (~3,8 Mb/j selon Aramco en 2019).|Saudi Aramco",
      "Usine d’Abqaiq|Traite ~7 Mb/j de brut, nœud le plus critique du système pétrolier mondial ; frappée par drones et missiles le 14 septembre 2019 (5,7 Mb/j interrompus).|Saudi Aramco, EIA",
      "Terminal de Ras Tanura|Principal terminal d’export sur le Golfe et raffinerie (~550 kb/j).|EIA",
      "Oléoduc Est-Ouest (Petroline)|~5 Mb/j (convertible à 7 Mb/j) d’Abqaiq à Yanbu sur la mer Rouge : contournement partiel d’Ormuz.|Saudi Aramco",
      "Gaz non conventionnel de Jafurah|Projet de ~100 Md$, premier gaz 2025 ; objectif de cesser de brûler du brut dans les centrales.|Saudi Aramco",
      "Capacité de production maximale|12 Mb/j ; le relèvement à 13 Mb/j a été annulé en janvier 2024.|Ministère de l’Énergie"
    ],
    sites: [
      ["Champ de Ghawar", "gisement", 25.40, 49.60],
      ["Usine d’Abqaiq", "raffinerie", 25.94, 49.68],
      ["Terminal de Ras Tanura", "port", 26.64, 50.16],
      ["Terminal de Yanbu", "port", 24.09, 38.06],
      ["Gisement de Jafurah", "gisement", 25.30, 49.90],
      ["Raffinerie de Jizan", "raffinerie", 16.75, 42.65],
      ["Centrale solaire de Sudair", "centrale", 25.55, 45.62]
    ],
    enjeux: [
      "Pilotage de l’OPEP+|Coupes volontaires de 2023 puis dénouement accéléré des 2,2 Mb/j à partir d’avril 2025, stratégie de reconquête de parts de marché pesant sur les prix.|OPEP, AIE",
      "Sécurité des installations|Exposition aux drones et missiles (Houthis 2019-2022, Iran) ; trêve saoudo-houthie depuis 2022, mais la mer Rouge reste perturbée.|ONU, EIA",
      "Brûlage de brut pour l’électricité|Jusqu’à ~800 kb/j en été ; objectif de 50 % de renouvelables dans l’électricité en 2030 largement en retard.|JODI, SPPC",
      "Nucléaire et accord 123|Négociations avec Washington sur un programme civil incluant l’enrichissement, liées à la normalisation régionale.|Département d’État (à confirmer)"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "OPEP, Annual Statistical Bulletin 2024", "EIA, Country Analysis Brief Saudi Arabia", "Saudi Aramco, Annual Report 2023"]
  },

  "IRQ": {
    nom: "Irak",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2024, co2: 2025, population: 2025, reserves: 2025 },
    resume: "Deuxième producteur de l’OPEP (~4,3 Mb/j), l’Irak tire plus de 90 % de ses recettes publiques du pétrole, exporté presque exclusivement par les terminaux de Bassora via le détroit d’Ormuz. Paradoxalement, il torche l’un des plus grands volumes de gaz associé au monde tout en important gaz et électricité d’Iran. Le réseau électrique ne couvre pas la demande estivale, source chronique d’instabilité sociale.",
    chiffres: {
      population_m: 47,
      prod_ej: 10.1,
      conso_ej: 2.7,
      conso_gj_hab: 56,
      elec_twh: 150,
      co2_mt: 255,
      dependance_pct: -280,
      petrole_prod_kbj: 4513,
      gaz_prod_gm3: 12,
      charbon_prod_mt: 0,
      reserves_petrole_gb: 140,
      reserves_gaz_tm3: 3.6
    },
    mix_primaire: { petrole: 73, gaz: 27, charbon: 0, nucleaire: 0, hydro: 0.5, eolien: 0, solaire: 0, bio_autres: 0 },
    mix_elec:     { charbon: 0, gaz: 53, petrole: 45, nucleaire: 0, hydro: 1, eolien: 0, solaire: 0.5, bio_autres: 0.5 },
    tendance: [ [2016, 1.8], [2018, 2.2], [2020, 2.1], [2022, 2.4], [2024, 2.7] ],
    infrastructures: [
      "Champs du sud (Rumaila, West Qurna, Majnoun, Zubair)|Plus de 3 Mb/j ; Rumaila (BP, PetroChina) est le plus grand champ du pays.|Ministère du Pétrole",
      "Terminaux offshore de Bassora|~3,4 Mb/j d’exportations ; dépendance totale au détroit d’Ormuz.|SOMO",
      "Oléoduc Kirkouk-Ceyhan|Exportations du Kurdistan (~450 kb/j avant 2023) suspendues de mars 2023 à septembre 2025 après l’arbitrage de la CCI.|SOMO, KRG",
      "Projet GGIP (TotalEnergies)|27 Md$ : récupération du gaz associé, 1 GW solaire et projet d’eau de mer (CSSP) pour l’injection ; lancé en 2023.|TotalEnergies",
      "Raffinerie de Kerbala|140 kb/j, entrée en service en 2023 pour réduire les importations de carburants.|Ministère du Pétrole"
    ],
    sites: [
      ["Champ de Rumaila", "gisement", 30.40, 47.35],
      ["Champ de West Qurna", "gisement", 31.00, 47.30],
      ["Terminal pétrolier de Bassora", "port", 29.68, 48.80],
      ["Champ de Kirkouk", "gisement", 35.47, 44.40],
      ["Champ gazier de Khor Mor (Kurdistan)", "gisement", 35.20, 44.85],
      ["Raffinerie de Kerbala", "raffinerie", 32.48, 44.10]
    ],
    enjeux: [
      "Importations iraniennes|Gaz et électricité iraniens assuraient jusqu’à ~40 % de la production électrique ; fin de la dérogation américaine en mars 2025, recherche de GNL flottant et d’interconnexions (CCG, Jordanie, Turquie).|Département d’État, Ministère de l’Électricité",
      "Torchage|~18 Gm³/an de gaz torché, deuxième volume mondial après la Russie.|Banque mondiale, GGFR",
      "Différends Bagdad-Erbil|Partage des recettes, contrats des compagnies au Kurdistan et attaques de drones sur Khor Mor et les champs kurdes (2024-2025).|Presse internationale",
      "Quotas OPEP+|Surproduction répétée, plans de compensation ; dépendance budgétaire extrême aux prix.|OPEP"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "OPEP, Annual Statistical Bulletin 2024", "AIE, Iraq’s Energy Sector", "Banque mondiale, Global Gas Flaring Tracker"]
  },

  "IRN": {
    nom: "Iran",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025, reserves: 2025 },
    resume: "Troisième réserve de pétrole et deuxième de gaz au monde, l’Iran exporte l’essentiel de son brut vers les raffineries indépendantes chinoises malgré les sanctions américaines. Sa consommation intérieure, fortement subventionnée, absorbe presque tout son gaz et provoque pénuries et délestages chroniques. La guerre de juin 2025 avec Israël et les frappes américaines sur les sites nucléaires, puis le retour des sanctions onusiennes (« snapback ») en septembre 2025, accroissent l’incertitude.",
    chiffres: {
      population_m: 92,
      prod_ej: 19.5,
      conso_ej: 12.9,
      conso_gj_hab: 140,
      elec_twh: 396,
      co2_mt: 855,
      dependance_pct: -51,
      petrole_prod_kbj: 4761,
      gaz_prod_gm3: 277,
      charbon_prod_mt: 1.9,
      reserves_petrole_gb: 208,
      reserves_gaz_tm3: 33.99
    },
    mix_primaire: { petrole: 29, gaz: 68, charbon: 0.5, nucleaire: 0.5, hydro: 1, eolien: 0, solaire: 0, bio_autres: 1 },
    mix_elec:     { charbon: 0, gaz: 90, petrole: 5, nucleaire: 2, hydro: 3, eolien: 0.5, solaire: 0, bio_autres: 0 },
    tendance: [ [2016, 10.5], [2018, 11.2], [2020, 12.3], [2022, 12.6], [2024, 12.9] ],
    infrastructures: [
      "South Pars (Assalouyeh)|Partie iranienne du plus grand gisement gazier du monde (partagé avec le North Field qatari) ; ~70 % du gaz iranien ; installation frappée par Israël en juin 2025.|NIOC, presse",
      "Île de Kharg|Terminal par lequel transite ~90 % des exportations de brut.|EIA",
      "Centrale nucléaire de Bouchehr|1 VVER de 1 GW construit par la Russie ; deux unités supplémentaires en chantier.|AEOI",
      "Raffineries d’Abadan et Persian Gulf Star|Abadan (~400 kb/j), historique ; Persian Gulf Star (Bandar Abbas, ~480 kb/j) dédiée aux condensats de South Pars.|NIORDC",
      "Terminal de Jask|Oléoduc Goreh-Jask (1 Mb/j nominaux) destiné à contourner Ormuz ; très peu utilisé."
    ],
    sites: [
      ["Assalouyeh (South Pars)", "gisement", 27.48, 52.61],
      ["Île de Kharg", "port", 29.23, 50.32],
      ["Centrale de Bouchehr", "nucleaire", 28.83, 50.89],
      ["Raffinerie d’Abadan", "raffinerie", 30.34, 48.29],
      ["Raffinerie Persian Gulf Star", "raffinerie", 27.20, 56.10],
      ["Site d’enrichissement de Natanz", "nucleaire", 33.72, 51.73],
      ["Site de Fordo", "nucleaire", 34.88, 50.99],
      ["Terminal de Jask", "port", 25.65, 57.78]
    ],
    enjeux: [
      "Sanctions et exportations vers la Chine|~1,5 Mb/j de brut exporté principalement vers les raffineries indépendantes du Shandong, via transbordements au large de la Malaisie et flotte fantôme ; « pression maximale » réactivée en 2025.|OFAC, Kpler",
      "Détroit d’Ormuz|~20 Mb/j de pétrole et ~20 % du GNL mondial y transitent ; menaces de fermeture et saisies de pétroliers récurrentes.|EIA",
      "Programme nucléaire|Frappes israéliennes et américaines sur Natanz, Fordo et Ispahan (juin 2025) ; suspension de la coopération avec l’AIEA ; état réel du stock d’uranium hautement enrichi incertain.|AIEA (à confirmer)",
      "Déséquilibres internes|Déficit gazier hivernal, délestages électriques massifs en 2024-2025, contrebande de carburants subventionnés.|Presse iranienne"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "EIA, Country Analysis Brief Iran", "OPEP, Annual Statistical Bulletin 2024", "AIEA"]
  },

  "ARE": {
    nom: "Émirats arabes unis",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2024, co2: 2025, population: 2025, reserves: 2025 },
    resume: "Troisième producteur de l’OPEP, les Émirats portent leur capacité vers 5 Mb/j (2027) et poussent pour des quotas plus élevés. Ils sont aussi pionniers régionaux du nucléaire (Barakah, ~25 % de l’électricité) et du solaire à très bas coût. L’oléoduc Habshan – Fujaïrah permet d’exporter une partie du brut sans passer par Ormuz.",
    chiffres: {
      population_m: 12,
      prod_ej: 12.6,
      conso_ej: 5.5,
      conso_gj_hab: 476,
      elec_twh: 177,
      co2_mt: 235,
      dependance_pct: -131,
      petrole_prod_kbj: 4322,
      gaz_prod_gm3: 62,
      charbon_prod_mt: 0,
      reserves_petrole_gb: 120,
      reserves_gaz_tm3: 8.41
    },
    mix_primaire: { petrole: 42, gaz: 47, charbon: 2, nucleaire: 7, hydro: 0, eolien: 0, solaire: 2, bio_autres: 0 },
    mix_elec:     { charbon: 0, gaz: 68, petrole: 0, nucleaire: 23, hydro: 0, eolien: 0, solaire: 9, bio_autres: 0 },
    tendance: [ [2016, 4.6], [2018, 4.1], [2020, 4.3], [2022, 4.9], [2024, 5.5] ],
    infrastructures: [
      "Centrale nucléaire de Barakah|4 APR-1400 coréens (5,6 GW), pleinement opérationnelle depuis septembre 2024 ; première centrale nucléaire du monde arabe.|ENEC",
      "Oléoduc Habshan – Fujaïrah (ADCOP)|~1,5 Mb/j (jusqu’à 1,8 Mb/j) jusqu’à la côte du golfe d’Oman, contournant Ormuz.|ADNOC",
      "Hub de Fujaïrah|Troisième hub de soutage au monde et grand centre de stockage de produits pétroliers.|Port de Fujaïrah",
      "Complexe de Ruwais|Raffinerie (~900 kb/j) et futur Ruwais LNG (9,6 Mt/an, décision 2024, démarrage ~2028).|ADNOC",
      "Solaire à grande échelle|Noor Abu Dhabi (1,2 GW) et Al Dhafra (2 GW), parmi les plus bas coûts au monde ; parc Mohammed bin Rashid à Dubaï.|EWEC, DEWA"
    ],
    sites: [
      ["Centrale de Barakah", "nucleaire", 23.97, 52.26],
      ["Terminal de Fujaïrah", "port", 25.17, 56.35],
      ["Raffinerie de Ruwais", "raffinerie", 24.11, 52.73],
      ["Usine GNL de l’île de Das", "gnl", 25.15, 52.87],
      ["Champ d’Upper Zakum", "gisement", 24.85, 53.60],
      ["Centrale solaire d’Al Dhafra", "centrale", 24.03, 54.37]
    ],
    enjeux: [
      "Quotas OPEP+|Différends récurrents avec Riyad sur la base de référence ; quota relevé progressivement en 2025.|OPEP",
      "Ormuz et menaces régionales|Attaques de drones houthis sur Abou Dhabi (janvier 2022) ; dépendance partielle au détroit malgré ADCOP.|EIA",
      "Expansion internationale|Création de XRG (2024) pour acquérir gaz et chimie à l’étranger (Covestro, Santos – offre retirée en 2025) ; ADNOC présente sur le GNL américain et mozambicain.|ADNOC",
      "Diversification|Masdar vise 100 GW de renouvelables dans le monde d’ici 2030.|Masdar"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "OPEP, Annual Statistical Bulletin 2024", "EIA, Country Analysis Brief UAE", "ENEC"]
  },

  "QAT": {
    nom: "Qatar",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025, reserves: 2025 },
    resume: "Le Qatar partage avec l’Iran le plus grand gisement de gaz du monde et figure parmi les trois premiers exportateurs de GNL (~77-80 Mt/an). Le programme North Field (Est, Sud, Ouest) doit porter la capacité à ~142 Mt/an vers 2030, soit une hausse de 85 %. Toutes ses exportations transitent par le détroit d’Ormuz.",
    chiffres: {
      population_m: 2.9,
      prod_ej: 10.4,
      conso_ej: 2.4,
      conso_gj_hab: 819,
      elec_twh: 56,
      co2_mt: 98,
      dependance_pct: -342,
      petrole_prod_kbj: 1716,
      gaz_prod_gm3: 174,
      charbon_prod_mt: 0,
      reserves_petrole_gb: 25,
      reserves_gaz_tm3: 23.83
    },
    mix_primaire: { petrole: 28, gaz: 71, charbon: 0, nucleaire: 0, hydro: 0, eolien: 0, solaire: 0.5, bio_autres: 0.5 },
    mix_elec:     { charbon: 0, gaz: 96, petrole: 0, nucleaire: 0, hydro: 0, eolien: 0, solaire: 4, bio_autres: 0 },
    tendance: [ [2016, 2.1], [2018, 2.1], [2020, 1.8], [2022, 2], [2024, 2.4] ],
    infrastructures: [
      "North Field|Partie qatarie du gisement géant partagé avec South Pars (iranien) ; ~25 000 Gm³ de réserves.|QatarEnergy",
      "Ras Laffan Industrial City|14 trains de liquéfaction (77 Mt/an) ; North Field East (32 Mt/an) attendu 2026, puis North Field South et West.|QatarEnergy",
      "Gazoduc Dolphin|~20 Gm³/an vers les Émirats et Oman, seul gazoduc d’export intra-Golfe.|Dolphin Energy",
      "Golden Pass LNG (Texas)|Participation de 70 % dans un projet de 18 Mt/an, démarrage attendu 2025-2026 ; diversification hors d’Ormuz.|QatarEnergy, ExxonMobil",
      "Contrats de long terme|Accords de 27 ans avec Sinopec, CNPC, ConocoPhillips (Allemagne), Shell, TotalEnergies, Eni ; ancrage asiatique et européen.|QatarEnergy"
    ],
    sites: [
      ["North Field", "gisement", 26.30, 51.90],
      ["Ras Laffan", "gnl", 25.91, 51.55],
      ["Mesaieed (pétrochimie et port)", "port", 24.99, 51.55],
      ["Centrale solaire d’Al Kharsaah", "centrale", 25.25, 51.05],
      ["Détroit d’Ormuz", "port", 26.57, 56.25]
    ],
    enjeux: [
      "Dépendance au détroit d’Ormuz|~20 % du GNL mondial passe par Ormuz ; aucune route alternative pour le GNL qatari.|EIA",
      "Vague d’offre GNL 2026-2030|Arrivée simultanée des capacités qataries et américaines, pression baissière sur les prix asiatiques et européens.|AIE, Gas Market Report",
      "Tensions réglementaires avec l’UE|Menace de suspendre les livraisons à l’Europe en raison de la directive sur le devoir de vigilance (CSDDD), 2024-2025.|QatarEnergy (à confirmer)",
      "Risque militaire régional|Frappe iranienne contre la base américaine d’Al Udeid (juin 2025) et frappe israélienne à Doha (septembre 2025).|Presse internationale"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "QatarEnergy", "GIIGNL, Annual Report 2024", "EIA, Country Analysis Brief Qatar"]
  },

  "KWT": {
    nom: "Koweït",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025, reserves: 2025 },
    resume: "Le Koweït tire ~90 % de ses recettes publiques du pétrole et dispose avec Burgan de l’un des plus grands champs du monde. Il est paradoxalement importateur de GNL pour sa production électrique et subit des coupures estivales depuis 2024. La raffinerie géante d’Al-Zour (615 kb/j) a fait du pays un exportateur majeur de produits à basse teneur en soufre.",
    chiffres: {
      population_m: 4.9,
      prod_ej: 6.9,
      conso_ej: 1.9,
      conso_gj_hab: 388,
      elec_twh: 92,
      co2_mt: 113,
      dependance_pct: -264,
      petrole_prod_kbj: 2809,
      gaz_prod_gm3: 20,
      charbon_prod_mt: 0,
      reserves_petrole_gb: 101,
      reserves_gaz_tm3: 1.78
    },
    mix_primaire: { petrole: 53, gaz: 47, charbon: 0, nucleaire: 0, hydro: 0, eolien: 0, solaire: 0, bio_autres: 0 },
    mix_elec:     { charbon: 0, gaz: 62, petrole: 36, nucleaire: 0, hydro: 0, eolien: 2, solaire: 0, bio_autres: 0 },
    tendance: [ [2016, 1.7], [2018, 1.7], [2020, 1.5], [2022, 1.7], [2024, 1.9] ],
    infrastructures: [
      "Champ de Grand Burgan|Deuxième champ pétrolier conventionnel mondial, en production depuis 1946.|KOC",
      "Raffinerie d’Al-Zour|615 kb/j, l’une des plus grandes au monde, pleinement opérationnelle en 2023 ; exporte du diesel et du jet vers l’Europe.|KIPIC",
      "Terminal GNL d’Al-Zour|Plus grand terminal de regazéification du Moyen-Orient (22 Mt/an) pour l’électricité estivale.|KIPIC",
      "Port de Mina al-Ahmadi|Principal terminal d’export de brut et complexe de raffinage historique.|KNPC",
      "Zone neutre partagée (Wafra, Khafji)|Production saoudo-koweïtienne reprise en 2020 après cinq ans d’arrêt.|KGOC"
    ],
    sites: [
      ["Champ de Burgan", "gisement", 28.95, 47.95],
      ["Raffinerie d’Al-Zour", "raffinerie", 28.73, 48.36],
      ["Terminal GNL d’Al-Zour", "gnl", 28.72, 48.38],
      ["Mina al-Ahmadi", "port", 29.07, 48.15],
      ["Champ de Wafra (zone neutre)", "gisement", 28.60, 47.95],
      ["Parc d’énergies renouvelables de Shagaya", "centrale", 29.20, 47.05]
    ],
    enjeux: [
      "Coupures électriques|Délestages tournants dès 2024 lors des pics de chaleur, faute de capacité et de gaz ; recours accru au fioul et au brut.|Ministère de l’Électricité",
      "Champ de Dorra / Arash|Gisement gazier offshore revendiqué par l’Iran, développé par le Koweït et l’Arabie saoudite ; contentieux non réglé.|KPC",
      "Ormuz|Totalité des exportations exposée au détroit, sans alternative par oléoduc.|EIA",
      "Dépendance budgétaire|Déficits récurrents, réformes fiscales bloquées par le Parlement (suspendu en 2024).|FMI"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "OPEP, Annual Statistical Bulletin 2024", "EIA, Country Analysis Brief Kuwait"]
  },

  "ISR": {
    nom: "Israël",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025 },
    resume: "Grâce aux gisements offshore de Tamar, Leviathan et Karish, Israël est devenu exportateur net de gaz (Égypte, Jordanie) tout en important la totalité de son pétrole, notamment d’Azerbaïdjan et du Kazakhstan via Ceyhan. Le gaz assure ~70 % de l’électricité et le charbon recule. Les guerres de 2023-2025 ont entraîné des arrêts préventifs des plateformes et des frappes sur la raffinerie de Haïfa.",
    chiffres: {
      population_m: 10,
      prod_ej: 1,
      conso_ej: 1,
      conso_gj_hab: 99,
      elec_twh: 82,
      co2_mt: 59,
      dependance_pct: 1,
      petrole_prod_kbj: 20,
      gaz_prod_gm3: 26,
      charbon_prod_mt: 0,
      reserves_petrole_gb: 0.01,
      reserves_gaz_tm3: 0.6
    },
    mix_primaire: { petrole: 41, gaz: 37, charbon: 11, nucleaire: 0, hydro: 0, eolien: 0.5, solaire: 9, bio_autres: 2 },
    mix_elec:     { charbon: 3, gaz: 80, petrole: 0, nucleaire: 0, hydro: 0, eolien: 0.5, solaire: 16, bio_autres: 0.5 },
    tendance: [ [2016, 1], [2018, 1.1], [2020, 1], [2022, 1.1], [2024, 1] ],
    infrastructures: [
      "Leviathan|Plus grand gisement offshore du pays (~600 Gm³), ~12 Gm³/an ; exportations vers l’Égypte et la Jordanie ; accord d’export de 35 Md$ vers l’Égypte signé en août 2025.|Chevron, NewMed",
      "Tamar|~10 Gm³/an pour le marché intérieur ; plateforme arrêtée plusieurs semaines après le 7 octobre 2023.|Chevron",
      "Karish (Energean)|Production depuis 2022 sur un FPSO, à la limite de la frontière maritime délimitée avec le Liban en 2022.|Energean",
      "Raffinerie Bazan (Haïfa)|~200 kb/j ; touchée par un missile iranien en juin 2025, arrêt temporaire.|Bazan",
      "Terminal EAPC d’Ashkelon|Oléoduc Eilat – Ashkelon et terminal méditerranéen ; cible de roquettes depuis Gaza.|EAPC"
    ],
    sites: [
      ["Gisement de Leviathan", "gisement", 32.95, 33.85],
      ["FPSO de Karish", "gisement", 33.30, 34.05],
      ["Raffinerie Bazan (Haïfa)", "raffinerie", 32.81, 35.05],
      ["Terminal EAPC d’Ashkelon", "port", 31.67, 34.55],
      ["Centrale d’Orot Rabin (Hadera)", "centrale", 32.47, 34.88],
      ["Centrale solaire d’Ashalim", "centrale", 30.97, 34.72]
    ],
    enjeux: [
      "Vulnérabilité militaire des plateformes|Arrêts préventifs de Tamar (octobre 2023) puis de Leviathan et Karish (juin 2025), perturbant l’approvisionnement de l’Égypte.|Ministère de l’Énergie",
      "Approvisionnement pétrolier|Brut importé majoritairement via Ceyhan (Azerbaïdjan, Kazakhstan) ; la Turquie a annoncé des restrictions commerciales en 2024-2025.|Kpler (à confirmer)",
      "Mer Rouge|Attaques houthies ayant quasi fermé le port d’Eilat depuis fin 2023.|Presse internationale",
      "Sortie du charbon|Objectif de fin du charbon reporté (au-delà de 2025) pour raisons de sécurité d’approvisionnement en temps de guerre.|Ministère de l’Énergie"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "Ministère israélien de l’Énergie", "EIA, Eastern Mediterranean Analysis", "Ember"]
  },

  /* ================================ AFRIQUE ================================ */

  "EGY": {
    nom: "Égypte",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025, reserves: 2025 },
    resume: "Autrefois exportateur de GNL grâce au champ géant de Zohr, l’Égypte est redevenue importatrice nette de gaz en 2024 sous l’effet du déclin de la production et de la croissance de la demande, avec délestages électriques en 2023-2024. Elle contrôle deux points de passage stratégiques, le canal de Suez et l’oléoduc SUMED, dont les recettes ont chuté avec la crise de la mer Rouge. Le pays importe du gaz israélien et loue désormais plusieurs FSRU.",
    chiffres: {
      population_m: 118,
      prod_ej: 2.9,
      conso_ej: 4.1,
      conso_gj_hab: 34,
      elec_twh: 246,
      co2_mt: 247,
      dependance_pct: 29,
      petrole_prod_kbj: 609,
      gaz_prod_gm3: 40,
      charbon_prod_mt: 0,
      reserves_petrole_gb: 3.3,
      reserves_gaz_tm3: 1.78
    },
    mix_primaire: { petrole: 39, gaz: 53, charbon: 2, nucleaire: 0, hydro: 3, eolien: 1, solaire: 1, bio_autres: 1 },
    mix_elec:     { charbon: 0, gaz: 80, petrole: 7, nucleaire: 0, hydro: 6, eolien: 4, solaire: 3, bio_autres: 0 },
    tendance: [ [2016, 3.7], [2018, 3.9], [2020, 3.6], [2022, 4], [2024, 4.1] ],
    infrastructures: [
      "Canal de Suez|~10 % du commerce maritime mondial avant 2024 ; trafic divisé par deux et recettes en chute de plus de 60 % en 2024 du fait des attaques houthies.|Suez Canal Authority",
      "Oléoduc SUMED|2,5 Mb/j entre Aïn Sokhna (mer Rouge) et Sidi Kerir (Méditerranée), contourne le canal pour les très gros pétroliers.|SUMED",
      "Zohr|Plus grand gisement gazier de Méditerranée (~850 Gm³ en place, Eni), production en déclin depuis 2021.|Eni",
      "Usines GNL d’Idku et de Damiette|~12 Mt/an de capacité, fortement sous-utilisées depuis 2024.|EGAS",
      "Centrale nucléaire d’El-Dabaa|4 VVER-1200 (4,8 GW) construits par Rosatom, première unité attendue vers 2028.|NPPA, Rosatom",
      "Parc solaire de Benban (Assouan)|1,65 GW, l’un des plus grands du monde ; grands projets éoliens dans le golfe de Suez.|NREA"
    ],
    sites: [
      ["Canal de Suez (Ismaïlia)", "port", 30.60, 32.33],
      ["Terminal SUMED d’Aïn Sokhna", "oleoduc", 29.60, 32.35],
      ["Terminal SUMED de Sidi Kerir", "oleoduc", 31.10, 29.60],
      ["Gisement de Zohr", "gisement", 32.00, 31.40],
      ["Usine GNL d’Idku", "gnl", 31.30, 30.30],
      ["Centrale d’El-Dabaa", "nucleaire", 31.04, 28.46],
      ["Haut barrage d’Assouan", "hydro", 23.97, 32.88],
      ["Parc solaire de Benban", "centrale", 24.45, 32.73]
    ],
    enjeux: [
      "Retour aux importations de gaz|Importations record de GNL en 2024-2025 via FSRU à Aïn Sokhna ; dépendance accrue au gaz israélien (arrêts de 2023 et 2025).|EGAS, Kpler",
      "Mer Rouge et recettes en devises|Effondrement des recettes du canal, crise de change ; soutien FMI élargi en 2024.|FMI",
      "Barrage de la Renaissance (GERD)|Différend avec l’Éthiopie sur le remplissage du barrage sur le Nil Bleu, inauguré en septembre 2025.|Presse internationale",
      "Arriérés envers les compagnies|Dettes envers les producteurs étrangers freinant l’exploration ; programme d’apurement en cours.|Ministère du Pétrole"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "EIA, Country Analysis Brief Egypt", "EGAS", "Ember"]
  },

  "DZA": {
    nom: "Algérie",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2024, co2: 2025, population: 2025, reserves: 2025 },
    resume: "Premier exportateur africain de gaz, l’Algérie alimente l’Italie et l’Espagne par gazoducs (TransMed, Medgaz) et exporte du GNL depuis Arzew et Skikda. La forte croissance de la consommation intérieure, subventionnée, et la stagnation de la production menacent les volumes exportables. Sonatrach a regagné de l’influence en Europe depuis 2022 comme fournisseur de substitution au gaz russe.",
    chiffres: {
      population_m: 47,
      prod_ej: 6.5,
      conso_ej: 2.7,
      conso_gj_hab: 58,
      elec_twh: 96,
      co2_mt: 207,
      dependance_pct: -138,
      petrole_prod_kbj: 1403,
      gaz_prod_gm3: 102,
      charbon_prod_mt: 0,
      reserves_petrole_gb: 12,
      reserves_gaz_tm3: 2.28
    },
    mix_primaire: { petrole: 33, gaz: 66, charbon: 0, nucleaire: 0, hydro: 0, eolien: 0, solaire: 0, bio_autres: 1 },
    mix_elec:     { charbon: 0, gaz: 99, petrole: 0.5, nucleaire: 0, hydro: 0, eolien: 0, solaire: 1, bio_autres: 0 },
    tendance: [ [2016, 2.2], [2018, 2.4], [2020, 2.3], [2022, 2.6], [2024, 2.7] ],
    infrastructures: [
      "Hassi R’Mel|Plus grand champ gazier du pays, cœur du réseau de collecte et de réinjection.|Sonatrach",
      "Hassi Messaoud|Principal champ pétrolier (découvert en 1956), en production depuis plus de 65 ans.|Sonatrach",
      "Complexes GNL d’Arzew et de Skikda|~25 Mt/an de capacité nominale, utilisation partielle ; la France, la Turquie et l’Italie sont les principaux clients.|Sonatrach",
      "Gazoducs vers l’Europe|TransMed (Italie via la Tunisie, ~33 Gm³/an) et Medgaz (Espagne, ~10,5 Gm³/an) ; le GME via le Maroc est fermé depuis 2021.|Sonatrach",
      "In Amenas|Site gazier attaqué par un groupe djihadiste en janvier 2013 (40 otages tués) ; référence pour la sécurité des installations sahariennes.|Sonatrach, BP, Equinor"
    ],
    sites: [
      ["Champ de Hassi R’Mel", "gisement", 32.93, 3.27],
      ["Champ de Hassi Messaoud", "gisement", 31.70, 6.06],
      ["Complexe GNL d’Arzew", "gnl", 35.82, -0.30],
      ["Complexe GNL de Skikda", "gnl", 36.88, 6.90],
      ["Site gazier d’In Amenas", "gisement", 27.88, 9.55],
      ["Départ du Medgaz (Beni Saf)", "gazoduc", 35.30, -1.38]
    ],
    enjeux: [
      "Érosion des volumes exportables|La consommation intérieure absorbe près de la moitié de la production de gaz ; programme de 15 GW de solaire pour libérer du gaz, très en retard.|Sonatrach, Ministère de l’Énergie",
      "Diplomatie gazière|Fermeture du GME (rupture avec le Maroc) et gel commercial avec l’Espagne en 2022 ; partenariat privilégié avec l’Italie.|Presse internationale",
      "Sécurité au Sahel|Instabilité au Mali et au Niger, menaces sur les installations du Sud ; projet de gazoduc transsaharien (Nigeria-Niger-Algérie) incertain.|ACLED",
      "Nouvelle loi sur les hydrocarbures (2019)|Contrats plus attractifs ; accords récents avec ExxonMobil et Chevron sur le schiste et l’offshore en discussion.|ALNAFT (à confirmer)"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "OPEP, Annual Statistical Bulletin 2024", "EIA, Country Analysis Brief Algeria", "Sonatrach"]
  },

  "NGA": {
    nom: "Nigéria",
    annee: 2023,
    annees: { bilan: 2023, production: 2025, electricite: 2025, co2: 2025, population: 2025, reserves: 2025 },
    resume: "Premier producteur de pétrole d’Afrique sub-saharienne et détenteur des plus grandes réserves de gaz du continent, le Nigéria reste paradoxalement l’un des pays les moins électrifiés au monde (~40 % de la population sans accès). Vols de brut, sabotages et désinvestissement des majors à terre plombent la production. La raffinerie Dangote (650 kb/j) bouleverse depuis 2024 les flux régionaux de carburants. Le bilan inclut la biomasse traditionnelle (bois, charbon de bois), qui domine la consommation.",
    chiffres: {
      population_m: 238,
      prod_ej: 9.7,
      conso_ej: 6.6,
      conso_gj_hab: 29,
      elec_twh: 42,
      co2_mt: 142,
      dependance_pct: -47,
      petrole_prod_kbj: 1662,
      gaz_prod_gm3: 43,
      charbon_prod_mt: 1.3,
      reserves_petrole_gb: 37,
      reserves_gaz_tm3: 6.11
    },
    mix_primaire: { petrole: 16, gaz: 12, charbon: 0, nucleaire: 0, hydro: 0.5, eolien: 0, solaire: 0.1, bio_autres: 71.4 },
    mix_elec:     { charbon: 0, gaz: 69, petrole: 0, nucleaire: 0, hydro: 31, eolien: 0, solaire: 0.5, bio_autres: 0 },
    tendance: [ [2015, 6.0], [2017, 6.2], [2019, 6.4], [2021, 6.5], [2023, 6.6] ],
    infrastructures: [
      "Raffinerie Dangote (Lekki)|650 kb/j, plus grande raffinerie à train unique au monde, montée en charge depuis 2024 ; différends sur l’approvisionnement en brut local.|Dangote Group",
      "Nigeria LNG (Bonny Island)|22 Mt/an ; le train 7 (+8 Mt/an) est en construction. Approvisionnement en gaz perturbé par les sabotages.|NLNG",
      "Terminal de Forcados et Trans-Niger Pipeline|Artères majeures du delta, fréquemment fermées pour vols ou fuites (force majeure).|Shell, NNPC",
      "Champs offshore profonds (Bonga, Egina, Akpo)|Part croissante de la production, moins exposés aux vols.|Shell, TotalEnergies",
      "Barrage de Kainji|760 MW sur le Niger ; l’hydroélectricité représente ~20-25 % du réseau.|Mainstream Energy"
    ],
    sites: [
      ["Raffinerie Dangote", "raffinerie", 6.43, 3.98],
      ["Nigeria LNG (Bonny)", "gnl", 4.43, 7.17],
      ["Terminal de Forcados", "port", 5.36, 5.35],
      ["Champ de Bonga", "gisement", 4.55, 4.57],
      ["Barrage de Kainji", "hydro", 9.86, 4.61],
      ["Port Harcourt (raffinerie)", "raffinerie", 4.77, 7.03]
    ],
    enjeux: [
      "Vols de brut et sabotages|Pertes estimées à plus de 100 kb/j certaines années ; production structurellement inférieure au quota OPEP.|NUPRC, NEITI",
      "Retrait des majors à terre|Shell (vente de SPDC à Renaissance, 2025), ExxonMobil, Eni et Equinor cèdent leurs actifs onshore à des sociétés nigérianes.|NUPRC",
      "Fin de la subvention aux carburants|Supprimée en mai 2023 ; flambée des prix, tensions sociales et contrebande vers les pays voisins.|Gouvernement fédéral",
      "Effondrements du réseau|Une dizaine d’effondrements du réseau national en 2024 ; production électrique réseau ~4-5 GW pour 220 millions d’habitants, recours massif aux groupes électrogènes.|TCN",
      "Gazoduc Nigeria – Maroc|Projet de ~5 600 km le long de la côte ouest-africaine, au stade d’études.|NNPC, ONHYM"
    ],
    sources: ["AIE, bilans (biomasse incluse)", "OPEP, Annual Statistical Bulletin 2024", "EIA, Country Analysis Brief Nigeria", "NUPRC"]
  },

  "ZAF": {
    nom: "Afrique du Sud",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025 },
    resume: "Économie la plus industrialisée d’Afrique, l’Afrique du Sud dépend du charbon pour ~70 % de son énergie primaire et ~80 % de son électricité, et a connu en 2023 des délestages record (plus de 330 jours). La situation s’est nettement améliorée depuis mars 2024. Le pays est aussi un pilier des minerais critiques (platinoïdes, manganèse, chrome) et un grand exportateur de charbon via Richards Bay.",
    chiffres: {
      population_m: 65,
      prod_ej: 5,
      conso_ej: 4.9,
      conso_gj_hab: 76,
      elec_twh: 243,
      co2_mt: 460,
      dependance_pct: -2,
      petrole_prod_kbj: 2,
      gaz_prod_gm3: 0.1,
      charbon_prod_mt: 237,
      reserves_petrole_gb: 0,
      reserves_gaz_tm3: 0
    },
    mix_primaire: { petrole: 20, gaz: 4, charbon: 72, nucleaire: 1, hydro: 0, eolien: 2, solaire: 1, bio_autres: 0 },
    mix_elec:     { charbon: 81, gaz: 0, petrole: 1, nucleaire: 4, hydro: 1, eolien: 5, solaire: 8, bio_autres: 0 },
    tendance: [ [2016, 5.3], [2018, 5.1], [2020, 5], [2022, 4.8], [2024, 4.9] ],
    infrastructures: [
      "Medupi et Kusile|Deux centrales à charbon de ~4,8 GW chacune, achevées après plus de 15 ans de travaux et des défauts de conception majeurs.|Eskom",
      "Centrale nucléaire de Koeberg|Seule centrale du continent (2 × 930 MW), prolongation de 20 ans accordée en 2024-2025.|Eskom, NNR",
      "Richards Bay Coal Terminal|Capacité 91 Mt/an, exports limités à ~50-70 Mt/an par les défaillances ferroviaires de Transnet.|RBCT",
      "Sasol Secunda|Usine de carburants synthétiques à partir de charbon (CTL), plus grand émetteur ponctuel de CO2 au monde.|Sasol",
      "Gazoduc ROMPCO (Mozambique)|Importe le gaz de Pande-Temane ; épuisement prévu vers 2026-2028, risque de « falaise gazière ».|Sasol"
    ],
    sites: [
      ["Centrale de Medupi", "centrale", -23.71, 27.56],
      ["Centrale de Kusile", "centrale", -25.92, 28.92],
      ["Centrale nucléaire de Koeberg", "nucleaire", -33.68, 18.43],
      ["Richards Bay Coal Terminal", "port", -28.79, 32.04],
      ["Sasol Secunda (CTL)", "raffinerie", -26.55, 29.17],
      ["Bushveld (platinoïdes, Rustenburg)", "mine", -25.67, 27.24],
      ["Champ manganésifère du Kalahari", "mine", -27.20, 22.95]
    ],
    enjeux: [
      "Eskom et le délestage|Dette ~400 Md ZAR, disponibilité du parc tombée sous 55 % en 2023 ; amélioration en 2024-2025 grâce à la maintenance et à ~5 GW de solaire en toiture.|Eskom, CSIR",
      "Minerais critiques|~70 % du platine mondial et ~35 % du manganèse ; logistique ferroviaire défaillante.|USGS",
      "Transition juste (JETP)|8,5 Md$ promis en 2021 ; retrait américain en 2025 ; fermetures de centrales à charbon reportées.|Présidence sud-africaine",
      "Falaise gazière|Fin des importations mozambicaines vers 2026-2028 ; projets de terminaux GNL à Richards Bay et Coega.|Sasol, IGUA-SA"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "Eskom", "CSIR, Power Sector Statistics", "USGS, Mineral Commodity Summaries 2025"]
  },

  "COD": {
    nom: "République démocratique du Congo",
    annee: 2023,
    annees: { bilan: 2023, production: 2025, electricite: 2024, co2: 2025, population: 2025 },
    resume: "La RDC fournit environ 70 % du cobalt mondial et est le deuxième producteur de cuivre, ce qui en fait un nœud critique des chaînes de valeur des batteries, largement contrôlées par des groupes chinois. Paradoxalement, moins de 25 % de la population a accès à l’électricité et la biomasse couvre plus de 90 % de la consommation. Le potentiel hydroélectrique d’Inga (jusqu’à 40 GW) reste inexploité.",
    chiffres: {
      population_m: 113,
      prod_ej: 1.5,
      conso_ej: 1.4,
      conso_gj_hab: 14,
      elec_twh: 16,
      co2_mt: 5,
      dependance_pct: -7,
      petrole_prod_kbj: 16,
      gaz_prod_gm3: 0,
      charbon_prod_mt: 0,
      reserves_petrole_gb: 0.2,
      reserves_gaz_tm3: 0.0
    },
    mix_primaire: { petrole: 4, gaz: 0, charbon: 0.5, nucleaire: 0, hydro: 3, eolien: 0, solaire: 0.1, bio_autres: 92.4 },
    mix_elec:     { charbon: 0, gaz: 0, petrole: 0, nucleaire: 0, hydro: 84, eolien: 0, solaire: 16, bio_autres: 0 },
    tendance: [ [2015, 1.1], [2017, 1.2], [2019, 1.3], [2021, 1.35], [2023, 1.4] ],
    infrastructures: [
      "Barrages d’Inga I et II|~1,8 GW sur le fleuve Congo, souvent sous-disponibles ; Grand Inga (jusqu’à 40 GW) en projet depuis des décennies.|SNEL",
      "Ceinture du cuivre (Kolwezi)|Tenke Fungurume et Kisanfu (CMOC), Kamoto (Glencore), Mutanda ; ~170 kt de cobalt en 2023.|USGS, Chambre des mines",
      "Corridor de Lobito|Rail vers le port angolais de Lobito, soutenu par les États-Unis et l’UE pour diversifier les routes d’export des minerais.|DFC, Commission européenne",
      "Lithium de Manono|Gisement de spodumène parmi les plus grands au monde ; litige entre AVZ et l’État, entrée de KoBold et de Zijin.|Presse spécialisée",
      "Champs pétroliers côtiers (Muanda)|~20 kb/j onshore et offshore (Perenco) ; appel d’offres de 2022 sur 27 blocs contesté pour raisons environnementales.|Ministère des Hydrocarbures"
    ],
    sites: [
      ["Barrages d’Inga", "hydro", -5.52, 13.60],
      ["Kolwezi (ceinture du cuivre)", "mine", -10.72, 25.47],
      ["Tenke Fungurume", "mine", -10.60, 26.13],
      ["Gisement de lithium de Manono", "mine", -7.30, 27.40],
      ["Mines de coltan de Rubaya", "mine", -1.55, 29.08],
      ["Champs pétroliers de Muanda", "gisement", -5.93, 12.35]
    ],
    enjeux: [
      "Embargo et quotas sur le cobalt|Suspension des exportations en février 2025 pour soutenir les prix, puis remplacement par un système de quotas à partir d’octobre 2025.|ARECOMS (à confirmer)",
      "Emprise chinoise|Les groupes chinois contrôlent la majorité de la production de cobalt et de cuivre ; contrat « minerais contre infrastructures » renégocié en 2024.|Global Witness, USGS",
      "Conflit dans l’Est|Prise de Goma et de Bukavu par le M23 (soutenu par le Rwanda) en 2025 ; contrôle des mines de coltan de Rubaya ; accord de paix signé à Washington en 2025.|ONU (à confirmer)",
      "Accès à l’électricité|~21 % de taux d’électrification, consommation de bois de chauffe et déforestation.|Banque mondiale, SE4All"
    ],
    sources: ["AIE, bilans (biomasse incluse)", "USGS, Mineral Commodity Summaries 2025", "Banque mondiale", "Chambre des mines de la RDC"]
  },

  /* ============================= ASIE-PACIFIQUE ============================= */

  "CHN": {
    nom: "Chine",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025, reserves: 2025 },
    resume: "Premier consommateur d’énergie et émetteur de CO2 au monde, la Chine combine une dépendance massive au charbon (plus de la moitié de l’énergie primaire) avec le plus grand déploiement d’éolien, de solaire, de nucléaire et de véhicules électriques de la planète. Elle importe ~70 % de son pétrole et ~40 % de son gaz, d’où une stratégie de diversification des routes (Russie, Asie centrale, Myanmar) face au « dilemme de Malacca ». Pékin domine le raffinage des minerais critiques et en fait un levier géopolitique via les contrôles à l’export.",
    chiffres: {
      population_m: 1407,
      prod_ej: 134.3,
      conso_ej: 176.4,
      conso_gj_hab: 125,
      elec_twh: 10583,
      co2_mt: 12417,
      dependance_pct: 24,
      petrole_prod_kbj: 4335,
      gaz_prod_gm3: 275,
      charbon_prod_mt: 4440,
      reserves_petrole_gb: 28,
      reserves_gaz_tm3: 6.74
    },
    mix_primaire: { petrole: 18, gaz: 9, charbon: 52, nucleaire: 2, hydro: 7, eolien: 5, solaire: 4, bio_autres: 3 },
    mix_elec:     { charbon: 54, gaz: 3, petrole: 1, nucleaire: 5, hydro: 13, eolien: 11, solaire: 11, bio_autres: 2 },
    tendance: [ [2016, 127], [2018, 138.3], [2020, 149.4], [2022, 160.3], [2024, 176.4] ],
    infrastructures: [
      "Barrage des Trois-Gorges|22,5 GW, plus grande centrale du monde ; projet de Medog sur le Yarlung Tsangpo (~60 GW) lancé en juillet 2025.|CTG",
      "Bassins charbonniers du Shanxi, de Mongolie-Intérieure et du Shaanxi|~4,7 Gt de charbon en 2023 (plus de la moitié de la production mondiale) ; ~100 GW de nouvelles centrales au charbon autorisées en 2023.|NBS, Global Energy Monitor",
      "Réseau UHV|Plus de 40 lignes à ultra-haute tension acheminant l’électricité de l’Ouest vers les côtes.|State Grid",
      "Parc nucléaire|~56 réacteurs (~57 GW) et ~30 en construction, plus grand programme au monde ; réacteur Hualong One exporté.|CNEA, WNA",
      "Gazoducs d’importation|Force de Sibérie (Russie, 38 Gm³/an), gazoduc Asie centrale – Chine (~55 Gm³/an), gazoduc Myanmar – Chine ; ~45 % du gaz importé arrive par gazoduc.|CNPC",
      "Raffinage|Première capacité mondiale (~18,5 Mb/j), dont les « teapots » du Shandong, acheteurs majeurs de brut iranien et russe sous sanctions.|AIE"
    ],
    sites: [
      ["Barrage des Trois-Gorges", "hydro", 30.82, 111.00],
      ["Barrage de Baihetan", "hydro", 27.22, 102.90],
      ["Bassin charbonnier d’Ordos", "mine", 39.60, 109.80],
      ["Centrale nucléaire de Taishan (EPR)", "nucleaire", 21.92, 112.98],
      ["Raffinerie ZPC (Zhoushan)", "raffinerie", 29.98, 122.20],
      ["Port pétrolier de Qingdao (Shandong)", "port", 36.00, 120.30],
      ["Terminal de Kyaukphyu (Myanmar)", "oleoduc", 19.40, 93.55],
      ["Terminal GNL de Dalian", "gnl", 38.95, 121.90]
    ],
    enjeux: [
      "Contrôles à l’export des minerais critiques|Gallium et germanium (2023), graphite (2023), antimoine (2024), terres rares (avril et octobre 2025) ; une partie des mesures d’octobre 2025 suspendue pour un an après l’accord Trump – Xi.|MOFCOM (à confirmer)",
      "Dilemme de Malacca|~75 % du brut importé transite par le détroit de Malacca ; stocks stratégiques et commerciaux estimés à plus de 1,2 Gb.|AIE, Kpler",
      "Surcapacités industrielles vertes|Plus de 80 % de la chaîne solaire, ~75 % des batteries ; mesures antidumping et droits compensateurs en Europe et aux États-Unis.|AIE, Commission européenne",
      "Pic d’émissions|Émissions stabilisées voire en léger recul en 2024-2025 selon certaines analyses ; NDC 2035 visant -7 à -10 % par rapport au pic.|CREA, Carbon Brief (à confirmer)",
      "Acheteur de pétrole sous sanctions|Principal débouché du brut iranien et vénézuélien et premier acheteur de brut russe.|Kpler"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "Bureau national des statistiques (NBS)", "Ember", "Global Energy Monitor", "AIE, World Energy Outlook 2024"]
  },

  "IND": {
    nom: "Inde",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025 },
    resume: "Troisième consommateur d’énergie au monde avec la croissance la plus rapide parmi les grandes économies, l’Inde reste dépendante du charbon (~75 % de l’électricité) et importe ~85 % de son pétrole. Elle est devenue en 2023 le premier acheteur de brut russe par voie maritime après la Chine, au prix de tensions croissantes avec Washington. Le solaire connaît une croissance record (objectif de 500 GW non fossiles en 2030).",
    chiffres: {
      population_m: 1464,
      prod_ej: 24.8,
      conso_ej: 40.8,
      conso_gj_hab: 28,
      elec_twh: 2082,
      co2_mt: 3203,
      dependance_pct: 39,
      petrole_prod_kbj: 689,
      gaz_prod_gm3: 35,
      charbon_prod_mt: 1006,
      reserves_petrole_gb: 4.8,
      reserves_gaz_tm3: 1.1
    },
    mix_primaire: { petrole: 27, gaz: 6, charbon: 56, nucleaire: 1, hydro: 3, eolien: 2, solaire: 3, bio_autres: 2 },
    mix_elec:     { charbon: 71, gaz: 2, petrole: 0, nucleaire: 3, hydro: 9, eolien: 5, solaire: 9, bio_autres: 1 },
    tendance: [ [2016, 29.7], [2018, 32.6], [2020, 31.7], [2022, 36.2], [2024, 40.8] ],
    infrastructures: [
      "Raffinerie de Jamnagar (Gujarat)|~1,4 Mb/j (Reliance), plus grand complexe de raffinage au monde, grand exportateur de diesel et de kérosène, notamment vers l’Europe.|Reliance",
      "Coal India et mine de Gevra|Coal India produit plus de 750 Mt/an ; Gevra (Chhattisgarh) est l’une des plus grandes mines à ciel ouvert du monde.|Coal India",
      "Parc d’énergies renouvelables de Khavda|Projet de 30 GW (Adani) dans le Rann de Kutch, plus grand parc hybride au monde en construction.|Adani Green",
      "Centrale nucléaire de Kudankulam|2 VVER de 1 GW en service, 4 autres en construction avec Rosatom.|NPCIL",
      "Réserves stratégiques de pétrole|5,33 Mt (~9,5 jours d’importations) à Visakhapatnam, Mangalore et Padur.|ISPRL",
      "Terminal GNL de Dahej|17,5 Mt/an (Petronet), plus grand terminal d’import du pays.|Petronet LNG"
    ],
    sites: [
      ["Raffinerie de Jamnagar", "raffinerie", 22.36, 69.86],
      ["Mine de Gevra", "mine", 22.33, 82.60],
      ["Parc de Khavda", "centrale", 23.95, 69.67],
      ["Parc solaire de Bhadla", "centrale", 27.54, 71.92],
      ["Centrale de Kudankulam", "nucleaire", 8.17, 77.71],
      ["Terminal GNL de Dahej", "gnl", 21.70, 72.57],
      ["Réserve stratégique de Visakhapatnam", "port", 17.69, 83.25]
    ],
    enjeux: [
      "Brut russe et tensions avec Washington|~35-40 % des importations de brut d’origine russe en 2023-2025 ; droits de douane américains portés à 50 % en août 2025, en partie au motif de ces achats ; sanctions sur Rosneft (copropriétaire de Nayara).|Kpler, USTR",
      "Dépendance au détroit d’Ormuz|Environ 40-50 % du brut importé et la moitié du GNL viennent du Golfe.|PPAC",
      "Adéquation électrique|Pics de demande record (250 GW en 2024) ; maintien du charbon jugé indispensable, nouvelles centrales planifiées.|CEA",
      "Ouverture du nucléaire|Objectif de 100 GW en 2047 et ouverture au secteur privé ; réforme de la loi sur la responsabilité nucléaire.|DAE (à confirmer)",
      "Chaîne solaire|Mesures protectionnistes (ALMM) pour développer la fabrication locale face à la Chine.|MNRE"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "AIE, India Energy Outlook", "Central Electricity Authority", "Ember", "PPAC"]
  },

  "JPN": {
    nom: "Japon",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025 },
    resume: "Le Japon importe près de 90 % de son énergie, dont plus de 90 % de son brut du Moyen-Orient, ce qui en fait l’un des pays les plus exposés aux chocs d’approvisionnement. Deuxième importateur de GNL au monde, il relance progressivement son nucléaire après Fukushima (14 réacteurs en service fin 2024). Le 7e Plan stratégique de l’énergie (février 2025) vise ~20 % de nucléaire et 40-50 % de renouvelables en 2040.",
    chiffres: {
      population_m: 123,
      prod_ej: 2.8,
      conso_ej: 17.3,
      conso_gj_hab: 140,
      elec_twh: 1030,
      co2_mt: 960,
      dependance_pct: 84,
      petrole_prod_kbj: 7,
      gaz_prod_gm3: 1.8,
      charbon_prod_mt: 0.5,
      reserves_petrole_gb: 0.04,
      reserves_gaz_tm3: 0.02
    },
    mix_primaire: { petrole: 37, gaz: 19, charbon: 26, nucleaire: 4, hydro: 4, eolien: 0.5, solaire: 5, bio_autres: 4 },
    mix_elec:     { charbon: 32, gaz: 33, petrole: 2, nucleaire: 9, hydro: 7, eolien: 1, solaire: 10, bio_autres: 6 },
    tendance: [ [2016, 19.1], [2018, 19.1], [2020, 17.4], [2022, 18], [2024, 17.3] ],
    infrastructures: [
      "Kashiwazaki-Kariwa (Niigata)|Plus grande centrale nucléaire du monde (8,2 GW, TEPCO), à l’arrêt depuis 2012 ; accord du gouverneur de Niigata pour un redémarrage fin 2025.|TEPCO (à confirmer)",
      "Fukushima Daiichi|Démantèlement sur plusieurs décennies ; rejets en mer d’eau traitée (ALPS) depuis août 2023, embargo chinois sur les produits de la mer partiellement levé en 2025.|TEPCO, AIEA",
      "Terminaux GNL de la baie de Tokyo|Futtsu, Sodegaura et une trentaine d’autres terminaux : ~66 Mt importées en 2023 (Australie, Malaisie, Russie, Qatar, États-Unis).|METI, JOGMEC",
      "Réserves pétrolières|Stocks publics et privés supérieurs à 230 jours d’importations nettes, parmi les plus élevés de l’AIE.|JOGMEC",
      "Usine de retraitement de Rokkasho|Achèvement repoussé pour la 27e fois (désormais visé pour l’exercice 2026).|JNFL",
      "Centrales à charbon (JERA)|Hekinan (4,1 GW) et autres ; essais de co-combustion à l’ammoniac (20 %) en 2024.|JERA"
    ],
    sites: [
      ["Kashiwazaki-Kariwa", "nucleaire", 37.43, 138.60],
      ["Fukushima Daiichi", "nucleaire", 37.42, 141.03],
      ["Terminal GNL de Futtsu", "gnl", 35.30, 139.80],
      ["Terminal GNL de Sodegaura", "gnl", 35.45, 139.97],
      ["Centrale de Hekinan", "centrale", 34.83, 136.95],
      ["Rokkasho (retraitement)", "nucleaire", 40.96, 141.33],
      ["Base de stockage pétrolier de Shibushi", "port", 31.46, 131.10]
    ],
    enjeux: [
      "Exposition au Moyen-Orient|~95 % du brut importé vient du Golfe et transite par Ormuz puis Malacca.|METI",
      "Sakhalin-2|Le Japon conserve ses parts (Mitsui, Mitsubishi) et ~9 % de ses importations de GNL viennent de Russie, avec des exemptions américaines aux sanctions.|METI, OFAC",
      "Redémarrages nucléaires|Onagawa 2 (octobre 2024) et Shimane 2 (décembre 2024) redémarrés ; obstacles juridiques et sismiques (Tsuruga 2 rejeté en 2024).|NRA",
      "Demande des centres de données et semi-conducteurs|Inflexion à la hausse de la demande électrique (TSMC Kumamoto, Rapidus Hokkaido).|OCCTO"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "METI, Energy White Paper 2024", "JOGMEC", "Ember"]
  },

  "KOR": {
    nom: "Corée du Sud",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025 },
    resume: "Quasi dépourvue de ressources fossiles, la Corée du Sud importe ~93 % de son énergie hors nucléaire et figure parmi les premiers importateurs mondiaux de GNL, de charbon et de pétrole. Son réseau électrique est une « île » sans interconnexion internationale. Le nucléaire (~30 % de l’électricité) est redevenu une priorité industrielle et un produit d’export (Barakah, Dukovany).",
    chiffres: {
      population_m: 52,
      prod_ej: 2.2,
      conso_ej: 13,
      conso_gj_hab: 252,
      elec_twh: 625,
      co2_mt: 581,
      dependance_pct: 83,
      petrole_prod_kbj: 0,
      gaz_prod_gm3: 0,
      charbon_prod_mt: 0.4,
      reserves_petrole_gb: 0,
      reserves_gaz_tm3: 0
    },
    mix_primaire: { petrole: 43, gaz: 18, charbon: 22, nucleaire: 13, hydro: 0.5, eolien: 0, solaire: 2, bio_autres: 2 },
    mix_elec:     { charbon: 31, gaz: 28, petrole: 1, nucleaire: 30, hydro: 0.5, eolien: 0.5, solaire: 6, bio_autres: 3 },
    tendance: [ [2016, 12.4], [2018, 12.8], [2020, 12.2], [2022, 13], [2024, 13] ],
    infrastructures: [
      "Parc nucléaire|26 réacteurs (~26 GW) sur 4 sites (Kori/Saeul, Hanbit, Hanul, Wolsong) ; Saeul 3 en service en 2024.|KHNP",
      "Complexe d’Ulsan|SK Energy (~840 kb/j) et S-Oil : l’un des plus grands pôles de raffinage-pétrochimie au monde ; la Corée est un grand exportateur de produits.|KNOC",
      "Terminaux GNL de KOGAS|Pyeongtaek, Incheon, Tongyeong, Samcheok, Jeju ; ~45 Mt importées en 2023.|KOGAS",
      "Réserves stratégiques|~100 Mb de stocks publics (KNOC) en neuf bases, dont Yeosu et Ulsan.|KNOC",
      "Centrales à charbon de la côte ouest|Dangjin, Taean, Boryeong : parmi les plus grands complexes au charbon d’Asie, fermetures planifiées d’ici 2036-2040.|KEPCO"
    ],
    sites: [
      ["Centrale de Kori / Saeul", "nucleaire", 35.32, 129.30],
      ["Centrale de Hanul", "nucleaire", 37.09, 129.38],
      ["Raffinerie SK d’Ulsan", "raffinerie", 35.48, 129.37],
      ["Raffinerie GS Caltex de Yeosu", "raffinerie", 34.85, 127.70],
      ["Terminal GNL de Pyeongtaek", "gnl", 36.97, 126.83],
      ["Terminal GNL de Tongyeong", "gnl", 34.82, 128.43],
      ["Centrale de Dangjin", "centrale", 37.05, 126.50]
    ],
    enjeux: [
      "Dépendance au Moyen-Orient|~70 % du brut importé vient du Golfe ; exposition directe à Ormuz.|KNOC",
      "Exportations nucléaires|Contrat Dukovany (République tchèque, 2 réacteurs) signé en juin 2025 après un différend de propriété intellectuelle avec Westinghouse.|KHNP (à confirmer)",
      "Dette de KEPCO|Plus de 200 000 Md KRW de dettes accumulées pendant la crise des prix de 2022, tarifs politiquement plafonnés.|KEPCO",
      "Demande des semi-conducteurs|Pôle de Yongin (Samsung, SK Hynix) nécessitant ~10 GW ; goulets d’étranglement de transport entre le littoral et la région capitale.|MOTIE",
      "Projet « Blue Whale »|Forages d’exploration en mer de l’Est (2024-2025) jugés peu concluants.|KNOC (à confirmer)"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "KEEI, Yearbook of Energy Statistics", "KEPCO", "Ember"]
  },

  "AUS": {
    nom: "Australie",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2025, co2: 2025, population: 2025, reserves: 2025 },
    resume: "L’Australie est une superpuissance exportatrice : premier ou deuxième exportateur de GNL, premier exportateur de charbon métallurgique, premier producteur de lithium et grand producteur d’uranium. Elle importe pourtant ~90 % de ses carburants raffinés (deux raffineries restantes) et ne respecte pas l’obligation de stocks de 90 jours de l’AIE. Son réseau de l’Est intègre rapidement le solaire en toiture et l’éolien, tandis que les centrales à charbon ferment.",
    chiffres: {
      population_m: 28,
      prod_ej: 18.5,
      conso_ej: 6,
      conso_gj_hab: 218,
      elec_twh: 286,
      co2_mt: 379,
      dependance_pct: -208,
      petrole_prod_kbj: 340,
      gaz_prod_gm3: 147,
      charbon_prod_mt: 458,
      reserves_petrole_gb: 2.4,
      reserves_gaz_tm3: 1.85
    },
    mix_primaire: { petrole: 37, gaz: 22, charbon: 25, nucleaire: 0, hydro: 2, eolien: 5, solaire: 7, bio_autres: 2 },
    mix_elec:     { charbon: 43, gaz: 16, petrole: 2, nucleaire: 0, hydro: 4, eolien: 14, solaire: 20, bio_autres: 1 },
    tendance: [ [2016, 5.8], [2018, 5.9], [2020, 5.7], [2022, 6], [2024, 6] ],
    infrastructures: [
      "GNL d’Australie-Occidentale|North West Shelf (prolongation jusqu’en 2070 approuvée en 2025), Gorgon (Barrow Island), Wheatstone, Pluto ; capacité nationale ~88 Mt/an.|Woodside, Chevron",
      "Ichthys LNG (Darwin)|8,9 Mt/an (Inpex), lien stratégique avec le Japon.|Inpex",
      "GNL du Queensland (Gladstone)|QCLNG, APLNG, GLNG à partir de gaz de houille ; arbitrage tendu avec le marché intérieur de l’Est.|AEMO, ACCC",
      "Port de Newcastle|Premier port charbonnier du monde (~150 Mt/an) ; Bowen Basin pour le charbon métallurgique.|Port of Newcastle",
      "Snowy 2.0|Pompage-turbinage de 2,2 GW, coût passé de 2 à ~12 Md AUD, mise en service repoussée à 2028.|Snowy Hydro",
      "Olympic Dam et Greenbushes|Olympic Dam (BHP) : uranium et cuivre ; Greenbushes : plus grande mine de lithium en roche dure au monde.|BHP, Talison"
    ],
    sites: [
      ["North West Shelf (Karratha)", "gnl", -20.60, 116.78],
      ["Gorgon LNG (Barrow Island)", "gnl", -20.79, 115.45],
      ["Ichthys LNG (Darwin)", "gnl", -12.50, 130.87],
      ["Gladstone LNG", "gnl", -23.84, 151.27],
      ["Port charbonnier de Newcastle", "port", -32.92, 151.78],
      ["Mine d’Olympic Dam", "mine", -30.44, 136.88],
      ["Mine de lithium de Greenbushes", "mine", -33.85, 116.06],
      ["Raffinerie de Lytton (Brisbane)", "raffinerie", -27.42, 153.15]
    ],
    enjeux: [
      "Sécurité des carburants|Seules Lytton et Geelong subsistent ; importations de Singapour, Corée, Chine ; stocks très inférieurs aux 90 jours exigés par l’AIE.|DCCEEW",
      "Minerais critiques|Premier producteur de lithium (~45 % de l’offre minière) mais raffinage majoritairement en Chine ; accord-cadre avec les États-Unis sur les minerais critiques (octobre 2025).|USGS, Geoscience Australia",
      "Sortie du charbon électrique|Fermeture d’Eraring repoussée à 2027 ; risques de fiabilité signalés par l’AEMO ; débat politique sur le nucléaire (abandonné après les élections de mai 2025).|AEMO",
      "Gaz de la côte Est|Risques de pénurie hivernale dès 2027-2028 et projets de terminaux d’import GNL malgré les exportations.|ACCC"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "DCCEEW, Australian Energy Statistics", "AEMO", "Geoscience Australia"]
  },

  "IDN": {
    nom: "Indonésie",
    annee: 2024,
    annees: { bilan: 2024, production: 2025, electricite: 2024, co2: 2025, population: 2025 },
    resume: "Premier exportateur mondial de charbon thermique (~500 Mt/an) et premier producteur de nickel (~50 % de l’offre mondiale), l’Indonésie est devenue un acteur central des chaînes de valeur des batteries grâce à l’interdiction d’export de minerai brut. Importatrice nette de pétrole depuis le début des années 2000, elle reste très carbonée (charbon >60 % de l’électricité), avec une croissance des centrales captives dans les fonderies.",
    chiffres: {
      population_m: 286,
      prod_ej: 20.1,
      conso_ej: 10.7,
      conso_gj_hab: 38,
      elec_twh: 372,
      co2_mt: 822,
      dependance_pct: -87,
      petrole_prod_kbj: 602,
      gaz_prod_gm3: 69,
      charbon_prod_mt: 790,
      reserves_petrole_gb: 2.3,
      reserves_gaz_tm3: 1.3
    },
    mix_primaire: { petrole: 29, gaz: 16, charbon: 44, nucleaire: 0, hydro: 2, eolien: 0, solaire: 0, bio_autres: 9 },
    mix_elec:     { charbon: 61, gaz: 19, petrole: 2, nucleaire: 0, hydro: 7, eolien: 0, solaire: 0.5, bio_autres: 10 },
    tendance: [ [2016, 6.8], [2018, 7.7], [2020, 7.6], [2022, 9.9], [2024, 10.7] ],
    infrastructures: [
      "Bassins charbonniers du Kalimantan|Kalimantan oriental et méridional : l’essentiel des ~775 Mt de 2023 ; obligation de réserver 25 % au marché intérieur (DMO).|ESDM",
      "Parc industriel de Morowali (IMIP)|Plus grand pôle mondial de transformation du nickel (capitaux chinois, Tsingshan), alimenté par des centrales à charbon captives.|IMIP",
      "Tangguh LNG (Papouasie)|~11,4 Mt/an avec le train 3 (2023), opéré par BP.|BP",
      "Bontang LNG (Kalimantan oriental)|Historique, en déclin faute de gaz.|Pertamina",
      "Raffinerie de Balikpapan|Projet RDMP portant la capacité à 360 kb/j ; l’Indonésie importe ~40 % de ses carburants.|Pertamina"
    ],
    sites: [
      ["Kaltim Prima Coal (Sangatta)", "mine", 0.50, 117.60],
      ["Parc industriel de Morowali", "mine", -2.82, 122.15],
      ["Weda Bay (nickel)", "mine", 0.47, 127.95],
      ["Tangguh LNG", "gnl", -2.44, 133.13],
      ["Bontang LNG", "gnl", 0.10, 117.49],
      ["Raffinerie de Balikpapan", "raffinerie", -1.27, 116.82],
      ["Raffinerie de Cilacap", "raffinerie", -7.72, 109.01]
    ],
    enjeux: [
      "Nationalisme des ressources|Interdiction d’export de minerai de nickel (2020), extensible à la bauxite ; litiges à l’OMC avec l’UE ; quotas de production (RKAB) resserrés en 2025.|ESDM, OMC",
      "Emprise chinoise sur le nickel|Les groupes chinois contrôlent l’essentiel des capacités de transformation ; les produits sont exclus des crédits IRA américains.|AIE",
      "Charbon captif et JETP|Partenariat de 20 Md$ (2022) ; mais forte croissance des centrales captives non couvertes ; engagement d’une sortie du charbon en 2040 annoncé fin 2024, jugé peu crédible.|IESR, Global Energy Monitor",
      "Biocarburants|Mandat B40 (2025) puis B50 envisagé : réduit les importations de gazole mais tend le marché de l’huile de palme.|ESDM",
      "Détroit de Malacca|Voie maritime majeure (~23 Mb/j de pétrole) bordée par l’Indonésie, la Malaisie et Singapour.|EIA"
    ],
    sources: ["Energy Institute, Statistical Review 2024", "ESDM, Handbook of Energy and Economic Statistics", "USGS, Mineral Commodity Summaries 2025", "Ember"]
  }
};
