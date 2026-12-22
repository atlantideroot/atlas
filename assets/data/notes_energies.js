/*
 * L'Atlas — Notes de risque d'approvisionnement des 14 énergies (page Énergies).
 * Rédigées et datées, sources numérotées ; mise à jour manuelle.
 */
const NOTES_ENERGIES = {
 "petrole": {
  "date": "2026-12-22",
  "essentiel": [
   "Le risque principal est le transport : en novembre 2026, les exportations de pétrole du Golfe restaient 28 % sous leur niveau d’avant-guerre.",
   "Les stocks mondiaux à terre étaient encore 419 millions de barils sous leur niveau d’avant-guerre fin novembre 2026.",
   "L’AIE et l’EIA attendent un marché mieux approvisionné en 2027, mais cette détente dépend du retour des flux du Golfe."
  ],
  "sections": [
   {
    "titre": "Qui tient l’offre",
    "paras": [
     {
      "t": "Trois pays dominent l’offre. En 2023, les États-Unis assuraient 22 % de la production mondiale de liquides, l’Arabie saoudite 11 % et la Russie 11 %, selon l’EIA. Le Canada suivait avec 6 %.",
      "s": [
       1
      ]
     },
     {
      "t": "Le passage compte autant que la production. Environ un quart du commerce maritime de pétrole empruntait le détroit d’Ormuz en 2025, et 80 % de ces volumes allaient vers l’Asie. Les oléoducs saoudiens et émiratis qui l’évitent offraient une capacité disponible estimée entre 3,5 et 5,5 Mb/j.",
      "s": [
       2
      ]
     },
     {
      "t": "L’OPEP+ a perdu un membre de poids. Les Émirats arabes unis ont quitté l’organisation le 1er mai 2026. Ils produisaient environ 3,4 Mb/j de brut avant la guerre et affichent une capacité de 5 Mb/j, condensats et liquides compris.",
      "s": [
       3
      ]
     }
    ]
   },
   {
    "titre": "Où cela peut casser",
    "paras": [
     {
      "t": "Ormuz est le premier point de rupture. Les flux y sont passés d’environ 20 Mb/j avant le conflit, commencé le 28 février 2026, à 2,7 Mb/j en moyenne de mars à mai. L’AIE parle de la plus grande rupture d’approvisionnement de l’histoire.",
      "s": [
       4
      ]
     },
     {
      "t": "Les voies de contournement sont elles aussi vulnérables. Elles ont transporté 6 Mb/j en novembre, soit 0,88 Mb/j de moins qu’en octobre. L’Iran menace désormais les oléoducs et les terminaux d’exportation de la région.",
      "s": [
       5,
       6
      ]
     },
     {
      "t": "La Russie forme un second foyer de risque. Sa production de brut a reculé de 0,76 Mb/j en novembre, à 8,06 Mb/j, sur fond d’attaques contre ses installations. Environ dix de ses 35 grandes raffineries sont à l’arrêt.",
      "s": [
       5,
       7
      ]
     }
    ]
   },
   {
    "titre": "Ce qui a changé récemment",
    "paras": [
     {
      "t": "Les flux se sont redressés, sans revenir à la normale. En novembre, 11,8 Mb/j passaient par Ormuz selon l’AIE. Les exportations totales du Golfe atteignaient 17,8 Mb/j.",
      "s": [
       5
      ]
     },
     {
      "t": "Décembre montre la fragilité de ce rebond. Vortexa estime les seuls flux de brut par Ormuz à 8,6 Mb/j pendant la première semaine du mois, soit environ 60 % du niveau d’avant-guerre, contre 85 % en octobre. L’Iran multiplie les attaques de pétroliers et en élargit la zone.",
      "s": [
       8
      ]
     },
     {
      "t": "La demande a absorbé une partie du choc. Elle reculerait en 2026 de 2,3 Mb/j selon l’EIA et de 2,7 Mb/j selon l’AIE. Le Brent se situerait en moyenne à 96 $ le baril en 2026, contre 69 $ en 2025 ; l’EIA projette 85 $ en 2027.",
      "s": [
       5,
       9
      ]
     },
     {
      "t": "L’OPEP+ a gardé sa politique inchangée le 29 novembre et reporté à juin 2027 le choix de ses objectifs pour 2027. L’Irak conteste l’évaluation de sa capacité et réclame davantage de droits à produire.",
      "s": [
       10,
       11
      ]
     }
    ]
   },
   {
    "titre": "Qui est exposé",
    "paras": [
     {
      "t": "L’Asie est en première ligne, car elle recevait l’essentiel du pétrole transitant par Ormuz. Les importations chinoises de brut avaient chuté de 40 % entre février et mai 2026.",
      "s": [
       2,
       4
      ]
     },
     {
      "t": "L’Europe achète peu de brut russe : la part russe de ses importations de pétrole est tombée de 27 % début 2022 à 2 %. Elle reste exposée au prix mondial, au fret et à la concurrence asiatique pour les cargaisons.",
      "s": [
       12
      ]
     },
     {
      "t": "Pour un acheteur industriel, l’exposition passe surtout par les carburants, la pétrochimie et le transport. Un contrat indexé sur le Brent ne couvre pas le risque de livraison : le brut physique et les contrats à terme ont évolué séparément début décembre, le premier vers 100 $, les seconds sous 90 $.",
      "s": [
       5
      ]
     }
    ]
   }
  ],
  "scenarios": [
   {
    "titre": "Nouvelle fermeture d’Ormuz",
    "declencheur": "Les attaques ou les mines font de nouveau fuir les armateurs du détroit.",
    "effet": "Les flux reculeraient vers les niveaux du printemps 2026. L’Asie perdrait des volumes physiques, le reste du monde subirait surtout la hausse des prix.",
    "horizon": "semaines"
   },
   {
    "titre": "Attaque des voies de contournement",
    "declencheur": "Yanbu, Fujairah ou les oléoducs qui les alimentent sont durablement touchés.",
    "effet": "Le Golfe perdrait sa principale soupape. Les stocks d’urgence, déjà entamés, seraient sollicités une nouvelle fois.",
    "horizon": "semaines"
   },
   {
    "titre": "Excédent en 2027",
    "declencheur": "Les flux du Golfe se normalisent et l’OPEP+ ne s’accorde pas sur ses objectifs.",
    "effet": "L’offre dépasserait la demande. La reconstitution des stocks pourrait toutefois en absorber une grande part.",
    "horizon": "mois"
   }
  ],
  "surveiller": [
   {
    "signal": "Flux quotidiens par Ormuz",
    "pourquoi": "Ils mesurent la rupture avant les statistiques de production."
   },
   {
    "signal": "Chargements à Yanbu et Fujairah",
    "pourquoi": "Ils indiquent si le contournement tient."
   },
   {
    "signal": "Stocks mondiaux à terre",
    "pourquoi": "Leur niveau, 419 millions de barils sous l’avant-guerre fin novembre, détermine la marge face au prochain choc."
   },
   {
    "signal": "Production et raffinage russes",
    "pourquoi": "Les frappes réduisent à la fois le brut produit et les carburants disponibles."
   },
   {
    "signal": "Discussions de capacité à l’OPEP+",
    "pourquoi": "L’évaluation attendue d’ici à fin mars 2027 servira de base aux objectifs par pays."
   }
  ],
  "limites": "Les flux par Ormuz sont des estimations par suivi de navires : le périmètre et la période varient selon les sources. Les parts de production par pays datent de 2023 dans la source consultée.",
  "sources": [
   {
    "n": 1,
    "nom": "EIA, principaux producteurs de pétrole (données 2023)",
    "url": "https://www.eia.gov/tools/faqs/faq.php?id=709&t=6",
    "date": "2024-04-11"
   },
   {
    "n": 2,
    "nom": "AIE, Moyen-Orient et marchés mondiaux de l’énergie",
    "url": "https://www.iea.org/topics/the-middle-east-and-global-energy-markets",
    "date": "2026"
   },
   {
    "n": 3,
    "nom": "Enerdata, sortie des Émirats de l’OPEP",
    "url": "https://www.enerdata.net/publications/daily-energy-news/uae-announces-exit-opec-effective-1-may-2026-after-59-years.html",
    "date": "2026-04-30"
   },
   {
    "n": 4,
    "nom": "AIE, réajustement de l’offre après le choc d’Ormuz",
    "url": "https://www.iea.org/commentaries/how-global-oil-supplies-have-readjusted-to-help-fill-the-huge-gap-left-by-the-strait-of-hormuz-shock",
    "date": "2026-06-22"
   },
   {
    "n": 5,
    "nom": "AIE, Oil Market Report de décembre 2026",
    "url": "https://www.iea.org/reports/oil-market-report-december-2026",
    "date": "2026-12-11"
   },
   {
    "n": 6,
    "nom": "OilPrice, menaces iraniennes sur oléoducs et terminaux",
    "url": "https://oilprice.com/Latest-Energy-News/World-News/Iran-Threatens-Oil-Pipelines-and-Export-Terminals-Across-the-Gulf.html",
    "date": "2026-12-01"
   },
   {
    "n": 7,
    "nom": "OilPrice, raffineries russes à demi-capacité",
    "url": "https://oilprice.com/Latest-Energy-News/World-News/Russias-Refineries-Run-at-Half-Capacity-as-Fuel-Shortages-Deepen.html",
    "date": "2026-12-17"
   },
   {
    "n": 8,
    "nom": "OilPrice, RBC et les prévisions d’excédent",
    "url": "https://oilprice.com/Latest-Energy-News/World-News/RBC-Challenges-2027-Oil-Glut-Forecasts-and-Warns-of-120-Crude.html",
    "date": "2026-12-22"
   },
   {
    "n": 9,
    "nom": "EIA, communiqué sur les perspectives de décembre",
    "url": "https://www.eia.gov/pressroom/releases/press595.php",
    "date": "2026-12-08"
   },
   {
    "n": 10,
    "nom": "News On AIR, réunion de l’OPEP+ du 29 novembre",
    "url": "https://newsonair.gov.in/opec-keeps-oil-production-policy-unchanged-defers-decision-on-2027-targets-to-june/",
    "date": "2026-11-30"
   },
   {
    "n": 11,
    "nom": "OilPrice, l’Irak conteste l’évaluation de l’OPEP+",
    "url": "https://oilprice.com/Latest-Energy-News/World-News/Iraq-Refuses-to-Accept-OPEC-Assessment-of-its-Production-Capacity.html",
    "date": "2026-11-24"
   },
   {
    "n": 12,
    "nom": "Commission européenne, feuille de route REPowerEU",
    "url": "https://energy.ec.europa.eu/strategy/repowereu-roadmap_en",
    "date": "2026"
   }
  ]
 },
 "raffines": {
  "date": "2026-12-22",
  "essentiel": [
   "Le maillon le plus tendu est le gazole : de mars à septembre 2026, les flux maritimes mondiaux ont été inférieurs de 11 % à ceux de la même période de 2025.",
   "Deux grandes régions exportatrices sont touchées en même temps : le Golfe par la guerre et Ormuz, la Russie par les frappes ukrainiennes.",
   "L’Europe a perdu 20 % de sa capacité de raffinage depuis 2009 et reste dépendante d’importations, en particulier pour le kérosène."
  ],
  "sections": [
   {
    "titre": "Qui tient l’offre",
    "paras": [
     {
      "t": "Les États-Unis sont le premier exportateur maritime de gazole. Ils ont expédié 1,4 Mb/j de mars à novembre 2026, soit 22 % de plus qu’un an plus tôt. Leurs raffineries tournaient à 96 % de leur capacité en novembre, un record pour ce mois : la marge de hausse est donc mince.",
      "s": [
       1,
       2
      ]
     },
     {
      "t": "La Russie était le deuxième fournisseur en 2025, avec 0,9 Mb/j de gazole. L’Arabie saoudite, les Émirats et le Koweït figuraient aussi parmi les dix premiers. Le Golfe exportait au total 3,3 Mb/j de produits raffinés en 2025.",
      "s": [
       1,
       3
      ]
     },
     {
      "t": "L’Europe conserve un outil important mais réduit. Fin 2025, l’UE, le Royaume-Uni, la Norvège et la Suisse comptaient 72 grandes raffineries, pour 625 Mt de capacité annuelle. C’est 168 Mt de moins qu’en 2009.",
      "s": [
       4
      ]
     }
    ]
   },
   {
    "titre": "Où cela peut casser",
    "paras": [
     {
      "t": "Au Golfe, les raffineries tournent au ralenti et leurs exportations doivent franchir Ormuz. Les flux de gazole par le détroit sont tombés de 840 000 b/j en moyenne en 2025 à 40 000 b/j en mars 2026. Ils remontaient à 450 000 b/j en novembre.",
      "s": [
       1
      ]
     },
     {
      "t": "En Russie, le brut traité est resté proche de 3,3 Mb/j dans la première moitié de décembre, soit environ la moitié de la capacité nominale. Des restrictions de vente touchent les stations-service. Moscou limite ses exportations de produits depuis juillet.",
      "s": [
       1,
       5
      ]
     },
     {
      "t": "Les décisions administratives peuvent aussi couper l’offre. La Chine avait porté ses exportations de gazole à 450 000 b/j en septembre, avant des restrictions qui les ont ramenées sous 300 000 b/j en octobre et novembre.",
      "s": [
       1
      ]
     }
    ]
   },
   {
    "titre": "Ce qui a changé récemment",
    "paras": [
     {
      "t": "La détente a commencé, de façon inégale. Le raffinage mondial a regagné 1,4 Mb/j en novembre, à 83 Mb/j. Les marges sur l’essence sont devenues négatives en Europe et à Singapour, alors que l’AIE voit la tension sur le gazole se prolonger en 2027.",
      "s": [
       6
      ]
     },
     {
      "t": "Les acheteurs paient pour sécuriser 2027. En Asie du Nord, les primes des contrats de gazole ont atteint jusqu’à trois fois celles de 2026. Le raffineur taïwanais Formosa évoque environ 1,50 $ par baril au-dessus de la référence de Singapour.",
      "s": [
       7
      ]
     },
     {
      "t": "Le risque militaire s’étend. Les Houthis ont revendiqué en décembre des attaques contre deux raffineries saoudiennes ; Riyad a confirmé une frappe sur un site de distribution d’électricité.",
      "s": [
       8
      ]
     },
     {
      "t": "L’Afrique gagne du poids. Le groupe nigérian Dangote étudie une raffinerie de 700 000 b/j en Égypte, alors que des raffineurs européens se retirent.",
      "s": [
       9
      ]
     }
    ]
   },
   {
    "titre": "Qui est exposé",
    "paras": [
     {
      "t": "Le kérosène est le point faible européen. L’UE et le Royaume-Uni en importent environ 700 000 b/j. À l’été 2025, environ 400 000 b/j venaient du Moyen-Orient. Kpler juge le Royaume-Uni et la France les plus exposés.",
      "s": [
       10
      ]
     },
     {
      "t": "La substitution a fonctionné en partie en 2026 : davantage de volumes américains et nigérians, et des raffineries européennes réglées pour produire plus de kérosène. Kpler prévoyait en mai qu’il manquerait encore environ 150 000 b/j au plus fort de l’été.",
      "s": [
       10
      ]
     },
     {
      "t": "Les stocks publics ne règlent pas tout. Un expert de Bruegel rappelle qu’ils ne remplacent pas une capacité de raffinage. Pour un transporteur, un exploitant minier ou une compagnie aérienne, le risque porte donc sur le bon produit au bon endroit, plus que sur le brut.",
      "s": [
       4
      ]
     }
    ]
   }
  ],
  "scenarios": [
   {
    "titre": "Pénurie régionale de gazole",
    "declencheur": "Une nouvelle chute des exportations du Golfe coïncide avec des arrêts de raffineries russes.",
    "effet": "Les cargaisons américaines iraient au plus offrant. Les zones enclavées ou sans raffinerie seraient servies en dernier.",
    "horizon": "semaines"
   },
   {
    "titre": "Tension estivale sur le kérosène",
    "declencheur": "Ormuz reste perturbé à l’approche de l’été 2027.",
    "effet": "L’Europe devrait de nouveau augmenter ses achats aux États-Unis et en Afrique, avec des stocks sous pression.",
    "horizon": "mois"
   },
   {
    "titre": "Nouvelles fermetures en Europe",
    "declencheur": "Les marges sur l’essence restent négatives alors que les coûts demeurent élevés.",
    "effet": "La dépendance aux importations de gazole et de kérosène s’accroîtrait, avec peu de possibilités de retour en arrière.",
    "horizon": "années"
   }
  ],
  "surveiller": [
   {
    "signal": "Écart de prix entre gazole et brut",
    "pourquoi": "Il révèle une pénurie de raffinage que le prix du brut ne montre pas."
   },
   {
    "signal": "Flux de gazole sortant d’Ormuz",
    "pourquoi": "Les 450 000 b/j de novembre restent loin des 840 000 b/j de 2025."
   },
   {
    "signal": "Raffinage et quotas d’exportation russes",
    "pourquoi": "Ils déterminent une grande part du gazole disponible hors d’Europe."
   },
   {
    "signal": "Restrictions chinoises à l’exportation",
    "pourquoi": "La Chine peut ajouter ou retirer rapidement des volumes au marché asiatique."
   },
   {
    "signal": "Taux d’utilisation des raffineries américaines",
    "pourquoi": "À 96 %, le moindre arrêt imprévu se répercute à l’étranger."
   },
   {
    "signal": "Stocks européens de kérosène",
    "pourquoi": "Ils indiquent la marge disponible avant la saison aérienne."
   }
  ],
  "limites": "Le raffinage et les exportations russes sont estimés, faute de données officielles complètes. Les chiffres européens sur le kérosène datent de mai 2026 et reposent en partie sur des projections de Kpler.",
  "sources": [
   {
    "n": 1,
    "nom": "EIA, exportations maritimes mondiales de gazole",
    "url": "https://www.eia.gov/todayinenergy/detail.php?id=68624",
    "date": "2026-12-17"
   },
   {
    "n": 2,
    "nom": "EIA, perspectives à court terme, produits pétroliers",
    "url": "https://www.eia.gov/outlooks/steo/report/petro_prod.php",
    "date": "2026-12-08"
   },
   {
    "n": 3,
    "nom": "AIE, Moyen-Orient et marchés mondiaux de l’énergie",
    "url": "https://www.iea.org/topics/the-middle-east-and-global-energy-markets",
    "date": "2026"
   },
   {
    "n": 4,
    "nom": "Euronews, l’UE et ses raffineries",
    "url": "https://www.euronews.com/2026/10/06/von-der-leyen-turns-to-europes-refineries-as-shrinking-capacity-raises-energy-security-con",
    "date": "2026-10-06"
   },
   {
    "n": 5,
    "nom": "OilPrice, raffineries russes à demi-capacité",
    "url": "https://oilprice.com/Latest-Energy-News/World-News/Russias-Refineries-Run-at-Half-Capacity-as-Fuel-Shortages-Deepen.html",
    "date": "2026-12-17"
   },
   {
    "n": 6,
    "nom": "AIE, Oil Market Report de décembre 2026",
    "url": "https://www.iea.org/reports/oil-market-report-december-2026",
    "date": "2026-12-11"
   },
   {
    "n": 7,
    "nom": "OilPrice, primes asiatiques sur le gazole",
    "url": "https://oilprice.com/Latest-Energy-News/World-News/Asian-Diesel-Premiums-Triple-as-Buyers-Scramble-to-Secure-2027-Supplies.html",
    "date": "2026-12-09"
   },
   {
    "n": 8,
    "nom": "OilPrice, attaques revendiquées contre deux raffineries saoudiennes",
    "url": "https://oilprice.com/Latest-Energy-News/World-News/Houthis-Claim-Attacks-on-Two-Saudi-Oil-Refineries.html",
    "date": "2026-12-18"
   },
   {
    "n": 9,
    "nom": "OilPrice, projet de raffinerie Dangote en Égypte",
    "url": "https://oilprice.com/Latest-Energy-News/World-News/Dangote-Eyes-Third-Megarefinery-as-European-Refiners-Retreat.html",
    "date": "2026-12-03"
   },
   {
    "n": 10,
    "nom": "Kpler, rééquilibrage du kérosène en Europe",
    "url": "https://www.kpler.com/blog/how-europe-rebalanced-its-jet-fuel-supplies-to-keep-planes-in-the-air",
    "date": "2026-05-27"
   }
  ]
 },
 "gaz": {
  "date": "2026-12-22",
  "essentiel": [
   "L’Europe aborde l’hiver avec peu de réserves : ses stockages de gaz étaient remplis à 55,5 % le 21 décembre 2026.",
   "La perte de GNL qatari ne disparaîtra pas avec la réouverture d’Ormuz : 17 % de la production de QatarEnergy est hors service jusqu’en 2029 selon l’entreprise.",
   "Pour remplacer le gaz russe et qatari, l’UE s’appuie surtout sur les États-Unis, qui ont fourni 58 % de son GNL en 2025."
  ],
  "sections": [
   {
    "titre": "Qui tient l’offre",
    "paras": [
     {
      "t": "Le GNL, gaz liquéfié transporté par bateau, est un marché concentré. En 2025, les États-Unis, le Qatar et l’Australie réalisaient 63 % des exportations mondiales. La part américaine atteignait à elle seule 26 %.",
      "s": [
       1
      ]
     },
     {
      "t": "Le Golfe dépend d’un seul passage maritime. En 2025, environ 93 % des exportations qataries de GNL et 96 % de celles des Émirats passaient par Ormuz. Cela représentait près d’un cinquième du commerce mondial, destiné à près de 90 % à l’Asie.",
      "s": [
       2
      ]
     },
     {
      "t": "La Russie pèse encore en Europe. Sa part des importations de gaz de l’UE est passée de 45 % au début de la guerre en Ukraine à 13 %. Il reste environ 35 Gm³ par an à remplacer.",
      "s": [
       3
      ]
     }
    ]
   },
   {
    "titre": "Où cela peut casser",
    "paras": [
     {
      "t": "Le premier risque est physique. Les frappes de mars 2026 ont endommagé à Ras Laffan deux unités de liquéfaction, les trains 4 et 6. QatarEnergy prévoit leur retour entre la mi-2029 et la fin de 2029.",
      "s": [
       4
      ]
     },
     {
      "t": "Le deuxième est saisonnier. L’AIE a simulé un hiver plus froid que la normale avec Ormuz toujours perturbé : les stockages européens pourraient finir mars 2027 sous 10 % de leur capacité. Or le débit de soutirage tend à baisser sous 30 % de remplissage.",
      "s": [
       5
      ]
     },
     {
      "t": "Le troisième est réglementaire. L’UE interdit le GNL russe sous contrat de long terme à partir du 1er janvier 2027. L’interdiction du gaz russe doit être complète le 30 septembre 2027.",
      "s": [
       3,
       6
      ]
     },
     {
      "t": "Le quatrième est la concentration. Les États-Unis ont fourni 58 % du GNL importé par l’UE en 2025, soit environ un quart de sa demande de gaz. Un ouragan ou une panne sur leur côte du Golfe toucherait donc directement l’Europe.",
      "s": [
       7
      ]
     }
    ]
   },
   {
    "titre": "Ce qui a changé récemment",
    "paras": [
     {
      "t": "Le marché a perdu des volumes et en a trouvé d’autres. De mars à octobre 2026, les chargements du Qatar et des Émirats ont reculé de plus de 60 Gm³ sur un an. La production hors Golfe a progressé de plus de 40 Gm³ et couvert environ deux tiers de cette perte.",
      "s": [
       5
      ]
     },
     {
      "t": "L’AIE prévoit une baisse de l’offre mondiale de GNL de 3 % en 2026, la plus forte jamais enregistrée. La demande mondiale de gaz reculerait d’environ 1,5 %.",
      "s": [
       5
      ]
     },
     {
      "t": "La tension se relâche en décembre. Le TTF, prix de référence européen, valait environ 69 €/MWh le 22 décembre, proche d’un plus bas de quatre mois grâce au GNL américain. Il restait plus de deux fois supérieur à son niveau d’un an plus tôt.",
      "s": [
       8
      ]
     },
     {
      "t": "Au Qatar, toutes les unités non endommagées auraient redémarré, selon une analyse d’images satellites. Le transport par Ormuz reste néanmoins incertain.",
      "s": [
       4
      ]
     },
     {
      "t": "L’offre américaine continue de croître. Au Texas, le terminal Rio Grande LNG a reçu son premier gaz en décembre, étape préalable aux essais.",
      "s": [
       10
      ]
     }
    ]
   },
   {
    "titre": "Qui est exposé",
    "paras": [
     {
      "t": "L’Asie du Sud subit une perte contractuelle directe. L’indien Petronet a annoncé que QatarEnergy réduisait d’un tiers son plan de livraison pour 2027.",
      "s": [
       9
      ]
     },
     {
      "t": "L’Allemagne se distingue en Europe par des stockages remplis à 44,6 % seulement le 21 décembre. Ses industriels sont plus sensibles à une vague de froid prolongée.",
      "s": [
       8
      ]
     },
     {
      "t": "Les contrats comptent autant que l’origine. L’AIE relève que l’effet de la hausse du pétrole sur le GNL indexé arrive avec cinq à six mois de retard. Des acheteurs apparemment protégés peuvent donc voir leur facture monter après le pic. Chimie, engrais et verre doivent surveiller à la fois le prix et les clauses de force majeure.",
      "s": [
       5
      ]
     }
    ]
   }
  ],
  "scenarios": [
   {
    "titre": "Fin d’hiver froide en Europe",
    "declencheur": "Un froid durable accélère les soutirages alors que les flux d’Ormuz restent faibles.",
    "effet": "Les stockages approcheraient de niveaux où leur débit baisse. Les industriels interruptibles seraient les premiers sollicités.",
    "horizon": "semaines"
   },
   {
    "titre": "Remplissage difficile à l’été 2027",
    "declencheur": "L’Europe sort de l’hiver avec des stocks très bas et l’Asie revient aux achats.",
    "effet": "Les deux régions se disputeraient les mêmes cargaisons, avec un coût élevé de préparation de l’hiver suivant.",
    "horizon": "mois"
   },
   {
    "titre": "Panne majeure aux États-Unis",
    "declencheur": "Un ouragan ou un accident arrête un grand terminal du golfe du Mexique.",
    "effet": "L’UE perdrait une part de son premier fournisseur, sans solution de remplacement rapide.",
    "horizon": "semaines"
   }
  ],
  "surveiller": [
   {
    "signal": "Remplissage des stockages de l’UE et de l’Allemagne",
    "pourquoi": "Un passage sous 30 % réduirait la capacité à répondre à une pointe de froid."
   },
   {
    "signal": "Écart de prix entre l’Europe et l’Asie",
    "pourquoi": "Il oriente les cargaisons américaines flexibles vers l’un ou l’autre marché."
   },
   {
    "signal": "Trafic de méthaniers à Ormuz",
    "pourquoi": "Produire au Qatar ne suffit pas si le gaz ne peut pas sortir."
   },
   {
    "signal": "Application de l’interdiction du 1er janvier 2027",
    "pourquoi": "Elle retire du marché européen des volumes russes en plein hiver."
   },
   {
    "signal": "Démarrage de Rio Grande LNG et des autres sites américains",
    "pourquoi": "Leur calendrier pèse sur l’offre nouvelle de 2027."
   }
  ],
  "limites": "Les niveaux de stockage changent chaque jour et les simulations de l’AIE reposent sur des hypothèses de froid et de blocage d’Ormuz. La part américaine de 58 % porte sur 2025, avant la crise.",
  "sources": [
   {
    "n": 1,
    "nom": "EIA, commerce mondial de GNL en 2025",
    "url": "https://www.eia.gov/todayinenergy/detail.php?id=67864",
    "date": "2026-07-14"
   },
   {
    "n": 2,
    "nom": "AIE, Moyen-Orient et marchés mondiaux de l’énergie",
    "url": "https://www.iea.org/topics/the-middle-east-and-global-energy-markets",
    "date": "2026"
   },
   {
    "n": 3,
    "nom": "Commission européenne, feuille de route REPowerEU",
    "url": "https://energy.ec.europa.eu/strategy/repowereu-roadmap_en",
    "date": "2026"
   },
   {
    "n": 4,
    "nom": "OilPrice, redémarrage des unités qataries intactes",
    "url": "https://oilprice.com/Latest-Energy-News/World-News/Qatar-Restarts-All-Undamaged-LNG-Production-Units.amp.html",
    "date": "2026-12-15"
   },
   {
    "n": 5,
    "nom": "AIE, Global Gas Security Review 2026",
    "url": "https://www.iea.org/reports/global-gas-security-review-2026/executive-summary",
    "date": "2026-11-03"
   },
   {
    "n": 6,
    "nom": "Jones Day, règlement européen sur le gaz russe",
    "url": "https://www.jonesday.com/de/insights/2026/02/eu-moves-to-end-russian-natural-gas-imports-and-prepare-oil-ban",
    "date": "2026-02-17"
   },
   {
    "n": 7,
    "nom": "ACER, marché européen du GNL, rapport 2026",
    "url": "https://acer.europa.eu/monitoring/MMR/LNG_market_developments_2026",
    "date": "2026"
   },
   {
    "n": 8,
    "nom": "OilPrice, prix européens et stockages au 21 décembre",
    "url": "https://oilprice.com/Latest-Energy-News/World-News/European-Gas-Prices-Near-Four-Month-Low-as-US-LNG-Floods-In.html",
    "date": "2026-12-22"
   },
   {
    "n": 9,
    "nom": "LNG Prime, Petronet et le plan de livraison 2027",
    "url": "https://lngprime.com/asia/petronet-says-qatarenergy-cuts-2027-lng-supply-plan-by-one-third/201527/",
    "date": "2026-12-14"
   },
   {
    "n": 10,
    "nom": "LNG Prime, premier gaz à Rio Grande LNG",
    "url": "https://lngprime.com/americas/nextdecades-rio-grande-lng-gets-first-gas/201974/",
    "date": "2026-12-22"
   }
  ]
 },
 "charbon": {
  "date": "2026-12-22",
  "essentiel": [
   "Le charbon sert de secours quand le gaz manque : la consommation mondiale atteindrait un record de 8,9 milliards de tonnes en 2026, selon l’AIE.",
   "Le commerce international ne représente qu’environ 17 % de la demande ; une décision indonésienne ou chinoise peut donc suffire à tendre le marché.",
   "À partir du 1er janvier 2027, l’Indonésie prévoit de faire passer ses exportations par une entreprise publique, ce qui crée une incertitude immédiate sur les contrats."
  ],
  "sections": [
   {
    "titre": "Qui tient l’offre",
    "paras": [
     {
      "t": "La production est concentrée. Six pays fournissent plus de 80 % du charbon mondial. La Chine en a extrait 4,71 milliards de tonnes en 2025 et l’Inde environ 1,1 milliard, mais elles en consomment l’essentiel chez elles.",
      "s": [
       1,
       2
      ]
     },
     {
      "t": "Le marché d’exportation est bien plus étroit : environ 1,49 milliard de tonnes en 2025. L’Indonésie a expédié 518 Mt de charbon vapeur, utilisé surtout dans les centrales. L’Australie en a exporté 209 Mt.",
      "s": [
       3
      ]
     },
     {
      "t": "La Russie a exporté environ 133 Mt en 2025 selon l’AIE, dont près d’un quart par la mer Noire. L’UE n’est plus un débouché : ses sanctions interdisent toutes les importations de charbon russe.",
      "s": [
       3,
       4
      ]
     }
    ]
   },
   {
    "titre": "Où cela peut casser",
    "paras": [
     {
      "t": "L’Indonésie est le premier point de fragilité. Ses exportations de charbon vapeur tomberaient à environ 478 Mt en 2026. Pour 2027, le ministère prévoit d’autoriser 650 à 700 Mt de production, alors que les mineurs ont demandé environ 1 400 Mt.",
      "s": [
       3,
       5
      ]
     },
     {
      "t": "Un changement de règles s’y ajoute. Le règlement publié en 2026 prévoit que l’entreprise publique DSI prenne en charge tout le processus d’exportation au 1er janvier 2027. Les modalités pratiques restent un risque pour les livraisons du début d’année.",
      "s": [
       6
      ]
     },
     {
      "t": "La Chine est le deuxième foyer. Un grave accident minier au Shanxi, en mai 2026, a entraîné des contrôles qui ont réduit la production. En décembre, la neige a gêné le transport entre les mines et le rail.",
      "s": [
       7,
       8
      ]
     },
     {
      "t": "Le charbon à coke, nécessaire aux hauts-fourneaux, suit une logique différente. Son prix est passé d’environ 230 $ la tonne début 2026 à 270 $ en novembre. Une aciérie ne peut pas le remplacer simplement par du charbon vapeur.",
      "s": [
       1
      ]
     }
    ]
   },
   {
    "titre": "Ce qui a changé récemment",
    "paras": [
     {
      "t": "La crise d’Ormuz a inversé la tendance. L’AIE attendait un léger recul de la demande en 2026 ; la hausse du prix du gaz a ajouté environ 80 Mt. Un peu plus de la moitié a été couverte par des importations.",
      "s": [
       1
      ]
     },
     {
      "t": "Dans le même temps, la production mondiale reculerait de 2,4 % en 2026. La baisse atteindrait 4 % en Chine et 9 % en Indonésie.",
      "s": [
       1
      ]
     },
     {
      "t": "Les prix ont réagi en fin d’année. Le contrat à terme de Newcastle, référence asiatique, a atteint 160,65 $ la tonne mi-décembre, au plus haut depuis septembre 2023.",
      "s": [
       8
      ]
     },
     {
      "t": "L’AIE prévoit un rebond de la production en 2027, soutenu par les prix et la reconstitution des stocks. À plus long terme, elle voit le commerce mondial se contracter de 3 % par an en moyenne entre 2026 et 2031.",
      "s": [
       1,
       7
      ]
     }
    ]
   },
   {
    "titre": "Qui est exposé",
    "paras": [
     {
      "t": "L’Asie-Pacifique recevait 86 % des importations mondiales en 2025. Le Japon et la Corée du Sud ont accru leurs achats de charbon vapeur en 2026 pour consommer moins de GNL. Ils sont donc exposés aux deux marchés à la fois.",
      "s": [
       3,
       7
      ]
     },
     {
      "t": "L’Inde porte la plus forte hausse de la demande, avec 7 % attendus en 2026. Une mousson faible a réduit l’hydroélectricité et accru les besoins de climatisation. Sa production nationale limite son exposition, sans la supprimer.",
      "s": [
       1,
       7
      ]
     },
     {
      "t": "En Europe, l’Allemagne brûlerait plus de charbon que prévu. L’exposition industrielle concerne surtout l’acier, la cimenterie et les sites alimentés par des centrales à charbon. Pour eux, la qualité livrée compte autant que le tonnage.",
      "s": [
       7
      ]
     }
    ]
   }
  ],
  "scenarios": [
   {
    "titre": "Blocage administratif en Indonésie",
    "declencheur": "Le passage par DSI retarde les documents d’exportation en janvier 2027.",
    "effet": "Les acheteurs asiatiques se tourneraient vers l’Australie ou d’autres origines, avec des écarts de qualité à gérer.",
    "horizon": "semaines"
   },
   {
    "titre": "Hiver rigoureux en Asie",
    "declencheur": "Le froid augmente la demande chinoise pendant que la logistique minière ralentit.",
    "effet": "La Chine importerait davantage et réduirait l’offre disponible pour le Japon, la Corée et l’Asie du Sud-Est.",
    "horizon": "semaines"
   },
   {
    "titre": "Retour du gaz bon marché",
    "declencheur": "Les flux de GNL se normalisent et les prix reviennent vers leurs niveaux d’avant-crise.",
    "effet": "La demande de secours disparaîtrait et les exportateurs les plus dépendants de la Chine seraient les premiers touchés.",
    "horizon": "années"
   }
  ],
  "surveiller": [
   {
    "signal": "Règles d’exportation de DSI",
    "pourquoi": "Elles diront si les contrats conclus directement avec les mineurs restent exécutables."
   },
   {
    "signal": "Quotas indonésiens définitifs pour 2027",
    "pourquoi": "Ils fixent le plafond d’offre du premier exportateur de charbon vapeur."
   },
   {
    "signal": "Production mensuelle et contrôles de sécurité en Chine",
    "pourquoi": "Une petite variation chinoise pèse lourd face au marché mondial d’exportation."
   },
   {
    "signal": "Prix du GNL en Asie",
    "pourquoi": "Il détermine l’intérêt de passer du gaz au charbon."
   },
   {
    "signal": "Prix du charbon à coke",
    "pourquoi": "Il mesure la tension propre à la sidérurgie, distincte de celle des centrales."
   }
  ],
  "limites": "Les bilans de 2026 sont des estimations, et les données par pays varient selon que l’on compte le charbon vapeur seul ou tous les charbons ; l’AIE ne précise pas ce périmètre pour la Russie. Les conditions réelles du dispositif indonésien ne seront connues qu’à son application.",
  "sources": [
   {
    "n": 1,
    "nom": "AIE, Coal 2026, synthèse",
    "url": "https://www.iea.org/reports/coal-2026/executive-summary",
    "date": "2026-12-17"
   },
   {
    "n": 2,
    "nom": "AIE, point de mi-année 2026 sur le charbon, production",
    "url": "https://www.iea.org/reports/coal-mid-year-update-2026/production",
    "date": "2026"
   },
   {
    "n": 3,
    "nom": "AIE, Coal 2026, commerce",
    "url": "https://www.iea.org/reports/coal-2026/trade",
    "date": "2026-12-17"
   },
   {
    "n": 4,
    "nom": "Commission européenne, feuille de route REPowerEU",
    "url": "https://energy.ec.europa.eu/strategy/repowereu-roadmap_en",
    "date": "2026"
   },
   {
    "n": 5,
    "nom": "Mysteel, quotas indonésiens pour 2027",
    "url": "https://www.mysteel.net/news/5153169-indonesia-to-approve-about-650-700-mln-t-in-2027-coal-quotas",
    "date": "2026-12-14"
   },
   {
    "n": 6,
    "nom": "Antara, centralisation des exportations de charbon",
    "url": "https://en.antaranews.com/news/418671/trade-ministry-to-route-all-coal-exports-through-pt-dsi-by-2027",
    "date": "2026-06-10"
   },
   {
    "n": 7,
    "nom": "AIE, communiqué sur la demande de charbon en 2026",
    "url": "https://www.iea.org/news/global-coal-demand-rises-in-2026-as-hormuz-crisis-pushes-up-natural-gas-prices",
    "date": "2026-12-17"
   },
   {
    "n": 8,
    "nom": "OilPrice, prix du charbon asiatique",
    "url": "https://oilprice.com/Latest-Energy-News/World-News/Asian-Coal-Prices-Hit-Three-Year-High-as-Chinas-Cold-Snap-Boosts-Demand.html",
    "date": "2026-12-16"
   }
  ]
 },
 "nucleaire": {
  "date": "2026-12-22",
  "essentiel": [
   "La dépendance la plus difficile à réduire concerne l’enrichissement : la Russie a fourni 22,6 % des services livrés aux électriciens de l’UE en 2025.",
   "Le Kazakhstan a assuré 39 % de l’uranium extrait dans le monde en 2025, devant le Canada avec 20 %.",
   "Les électriciens européens disposent d’un délai : leurs stocks couvraient en moyenne plus de trois rechargements de réacteur fin 2025."
  ],
  "sections": [
   {
    "titre": "Qui tient l’offre",
    "paras": [
     {
      "t": "La mine est concentrée. Le Kazakhstan, le Canada et la Namibie ont fourni ensemble 72 % de l’uranium extrait en 2025. Les dix premières entreprises réalisaient environ 90 % de la production.",
      "s": [
       1
      ]
     },
     {
      "t": "L’uranium doit ensuite être converti, enrichi, puis transformé en assemblages. Pour l’enrichissement, le russe Rosatom dispose de plus de 27 millions d’UTS par an (unités de travail de séparation, la mesure de cette activité). C’est bien plus que le chinois CNNC, autour de 9 millions, ou qu’Orano en France, à 7,5 millions.",
      "s": [
       2
      ]
     },
     {
      "t": "Rosatom domine aussi l’exportation de réacteurs. Au 1er juillet 2026, le groupe construisait 28 des 73 réacteurs en chantier dans le monde, dont 21 hors de Russie.",
      "s": [
       3
      ]
     }
    ]
   },
   {
    "titre": "Où cela peut casser",
    "paras": [
     {
      "t": "L’enrichissement est le goulet principal, car de nouvelles capacités demandent des années. L’extension d’Orano au Tricastin ne sera entièrement en service qu’en 2030. Les États-Unis interdisent l’uranium enrichi russe depuis août 2024, avec des dérogations possibles jusqu’au début de 2028.",
      "s": [
       2
      ]
     },
     {
      "t": "La conversion est un autre passage étroit. En 2025, Rosatom a assuré 24,4 % des livraisons aux électriciens de l’UE. Orano, l’américain ConverDyn et le canadien Cameco se partageaient l’essentiel du reste.",
      "s": [
       4
      ]
     },
     {
      "t": "Certains réacteurs de conception russe, les VVER, dépendent d’un seul modèle de combustible et d’un seul fournisseur. L’agence d’approvisionnement d’Euratom y voit une vulnérabilité importante. Des contrats de diversification sont signés ou en négociation.",
      "s": [
       4
      ]
     },
     {
      "t": "Au Kazakhstan, l’extraction exige de l’acide sulfurique. La nouvelle usine prévue pour sécuriser cet approvisionnement a pris 6 à 12 mois de retard. Kazatomprom en tiendra compte dans ses prévisions de production pour 2027, mais n’attend pas d’effet important sur ses mines.",
      "s": [
       5
      ]
     }
    ]
   },
   {
    "titre": "Ce qui a changé récemment",
    "paras": [
     {
      "t": "L’Europe n’a pas tranché. La Commission avait annoncé en mai 2025 une proposition de sortie du combustible russe ; elle ne l’avait pas présentée à la mi-août 2026. Selon le patron d’Urenco, cette incertitude freine l’investissement. Le Royaume-Uni a interdit la plupart des importations d’uranium russe en mai 2026.",
      "s": [
       6
      ]
     },
     {
      "t": "La demande future se renforce. EDF a pris le 10 décembre la décision finale d’investissement pour six réacteurs EPR2, et la France envisage huit unités de plus. Ces projets n’augmentent pas les besoins immédiats : les six premiers sont attendus entre 2038 et 2043.",
      "s": [
       7,
       8
      ]
     },
     {
      "t": "La sûreté reste un risque distinct. Le 25 novembre, la centrale ukrainienne de Zaporijjia a perdu sa dernière ligne électrique externe. Elle a basculé sur ses générateurs diesel pour la 28e fois depuis le début de la guerre.",
      "s": [
       9
      ]
     }
    ]
   },
   {
    "titre": "Qui est exposé",
    "paras": [
     {
      "t": "L’UE a reçu 14 678 tonnes d’uranium naturel en 2025 : 36,7 % du Canada, 20,3 % du Kazakhstan et 16 % de Russie. La part de l’enrichissement réalisé dans l’UE est montée à 72,9 %.",
      "s": [
       4
      ]
     },
     {
      "t": "La France est plus exposée que ne le suggère la moyenne européenne. Elle a obtenu de Russie 39 % de son uranium enrichi en 2025, selon Reuters. Les pays équipés de VVER ont un risque plus étroit, lié au combustible assemblé.",
      "s": [
       4,
       6
      ]
     },
     {
      "t": "Aux États-Unis, 63 % de l’enrichissement acheté en 2025 venait de l’étranger. Pour un industriel consommateur d’électricité, l’effet d’une rupture serait toutefois lent. Les stocks amortissent le choc et le risque principal à court terme reste l’arrêt imprévu de réacteurs.",
      "s": [
       4,
       10
      ]
     }
    ]
   }
  ],
  "scenarios": [
   {
    "titre": "Arrêt des livraisons russes d’enrichissement",
    "declencheur": "Moscou suspend ses exportations ou l’UE adopte une interdiction rapide.",
    "effet": "Les stocks couvriraient les premiers rechargements. Les électriciens se disputeraient ensuite les capacités occidentales disponibles.",
    "horizon": "années"
   },
   {
    "titre": "Production kazakhe inférieure aux attentes",
    "declencheur": "L’acide sulfurique manque ou coûte trop cher en 2027.",
    "effet": "Les acheteurs sans contrat de long terme seraient les plus exposés, et le Canada prendrait plus de poids.",
    "horizon": "mois"
   },
   {
    "titre": "Accident ou perte totale d’alimentation à Zaporijjia",
    "declencheur": "Les lignes ne sont pas réparées et les générateurs diesel cessent de fonctionner.",
    "effet": "Au-delà des conséquences locales, des autorités pourraient durcir les contrôles et ralentir des projets ailleurs.",
    "horizon": "semaines"
   }
  ],
  "surveiller": [
   {
    "signal": "Proposition européenne sur le combustible russe",
    "pourquoi": "Elle fixera le calendrier et la visibilité donnée aux investisseurs."
   },
   {
    "signal": "Dérogations américaines avant 2028",
    "pourquoi": "Leur fin supprimera la dernière souplesse sur l’uranium enrichi russe."
   },
   {
    "signal": "Prévisions de production de Kazatomprom pour 2027",
    "pourquoi": "Elles intégreront le retard de l’usine d’acide sulfurique."
   },
   {
    "signal": "Extensions d’Orano, d’Urenco et de Centrus",
    "pourquoi": "Elles déterminent la date à laquelle l’offre russe devient remplaçable."
   },
   {
    "signal": "Alimentation électrique de Zaporijjia",
    "pourquoi": "Le refroidissement en dépend, même avec des réacteurs à l’arrêt."
   }
  ],
  "limites": "Les capacités d’enrichissement russes et chinoises sont des estimations. L’état des lignes de Zaporijjia est décrit au 2 décembre et a pu changer depuis.",
  "sources": [
   {
    "n": 1,
    "nom": "World Nuclear Association, production minière d’uranium",
    "url": "https://world-nuclear.org/information-library/nuclear-fuel-cycle/mining-of-uranium/world-uranium-mining-production",
    "date": "2026-12-08"
   },
   {
    "n": 2,
    "nom": "World Nuclear Association, enrichissement de l’uranium",
    "url": "https://world-nuclear.org/information-library/nuclear-fuel-cycle/conversion-enrichment-and-fabrication/uranium-enrichment",
    "date": "2026-12-22"
   },
   {
    "n": 3,
    "nom": "World Nuclear Industry Status Report 2026",
    "url": "https://www.worldnuclearreport.org/",
    "date": "2026"
   },
   {
    "n": 4,
    "nom": "Agence d’approvisionnement d’Euratom, observatoire du marché 2025",
    "url": "https://euratom-supply.ec.europa.eu/activities/market-observatory_en",
    "date": "2026"
   },
   {
    "n": 5,
    "nom": "World Nuclear News, Kazatomprom et l’acide sulfurique",
    "url": "https://world-nuclear-news.org/articles/new-realities-for-kazatomprom-as-demand-accelerates",
    "date": "2026-08-24"
   },
   {
    "n": 6,
    "nom": "Reuters via Euronext, Urenco et le combustible russe",
    "url": "https://live.euronext.com/en/financial-news/eus-uncertain-stance-russian-nuclear-fuel-holds-back-investments-urenco-ceo-says",
    "date": "2026-08-13"
   },
   {
    "n": 7,
    "nom": "Le Monde, accord financier d’EDF pour les EPR2",
    "url": "https://www.lemonde.fr/planete/article/2026/12/10/nucleaire-edf-donne-son-accord-financier-pour-la-construction-des-six-premiers-reacteurs-epr2_6820382_3244.html",
    "date": "2026-12-10"
   },
   {
    "n": 8,
    "nom": "Le Monde, contrat de construction des six premiers EPR2",
    "url": "https://www.lemonde.fr/planete/article/2026/12/18/vinci-bouygues-et-eiffage-charges-par-edf-de-construire-les-six-premiers-reacteurs-nucleaires-de-nouvelle-generation_6822878_3244.html",
    "date": "2026-12-18"
   },
   {
    "n": 9,
    "nom": "ANS Nuclear Newswire, situation à Zaporijjia",
    "url": "https://www.ans.org/news/2026-12-02/article-8627/latest-localized-ceasefire-in-the-works-at-zaporizhzhia/",
    "date": "2026-12-02"
   },
   {
    "n": 10,
    "nom": "World Nuclear News, marché du combustible aux États-Unis et dans l’UE",
    "url": "https://www.world-nuclear-news.org/articles/us-eu-bodies-report-on-nuclear-fuel-market-situation",
    "date": "2026-08"
   }
  ]
 },
 "hydro": {
  "date": "2026-12-22",
  "essentiel": [
   "L’hydroélectricité ne dépend pas d’un fournisseur étranger mais de la pluie, de la neige et, sur les fleuves partagés, du voisin en amont.",
   "La production mondiale a atteint un record de 4 437 TWh en 2025, mais sa part est tombée à 14 % de l’électricité, un plus bas historique.",
   "L’Europe aborde l’hiver 2026-2027 avec des réservoirs bien plus bas qu’un an plus tôt, ce qui la rend plus dépendante du gaz et du vent."
  ],
  "sections": [
   {
    "titre": "Qui tient l’offre",
    "paras": [
     {
      "t": "Trois pays sont en tête. La Chine a produit 1 399 TWh en 2025, soit près d’un tiers du total mondial, devant le Brésil et le Canada. Mais la Chine n’en tire que 13 % de son électricité, contre 52 % au Brésil et 53 % au Canada. Le Bhoutan, le Népal et le Paraguay en dépendent presque entièrement.",
      "s": [
       1
      ]
     },
     {
      "t": "La puissance installée atteignait 1 469 GW fin 2025, dont plus de 200 GW de stations de pompage, qui stockent l’électricité en remontant l’eau. La Chine a réalisé plus de 40 % des ajouts de 2025 et a plus de 300 GW en construction.",
      "s": [
       2
      ]
     }
    ]
   },
   {
    "titre": "Où cela peut casser",
    "paras": [
     {
      "t": "La sécheresse est le risque principal, et elle frappe toute une région à la fois. En juillet 2026, la production était tombée à 51 % de la normale en Autriche, 48 % en Suisse et 68 % en France. Dans le sud-ouest des États-Unis, elle a reculé de 28 % d’avril à août 2026 par rapport à la moyenne sur dix ans.",
      "s": [
       3,
       4
      ]
     },
     {
      "t": "Un seuil physique peut tout arrêter. Fin septembre 2026, le lac Powell, sur le Colorado, était à moins de 1 % au-dessus du niveau minimal pour faire tourner ses turbines.",
      "s": [
       4
      ]
     },
     {
      "t": "Les fleuves partagés ajoutent un risque politique. En août 2026, la Cour permanente d’arbitrage a jugé que l’Inde doit respecter le traité des eaux de l’Indus, qu’elle a suspendu en avril 2025. L’Inde rejette cette décision, qui limite aussi un de ses chantiers au Cachemire.",
      "s": [
       5
      ]
     }
    ]
   },
   {
    "titre": "Ce qui a changé récemment",
    "paras": [
     {
      "t": "En Europe, le stock d’énergie des réservoirs était de 114,5 TWh en novembre 2026, contre 159,7 TWh un an avant, soit environ 28 % de moins. Fin août, les réservoirs nordiques contenaient jusqu’à 13 TWh de moins que la normale, et les prix du sud de la Norvège étaient nettement plus élevés que les années précédentes.",
      "s": [
       6,
       7
      ]
     },
     {
      "t": "La Chine avance sur le barrage de Medog, en amont de l’Inde et du Bangladesh : 60 GW prévus en cinq centrales, environ 168 Md$. Des images satellites d’août 2026 montrent la dérivation du fleuve et de nouvelles routes. L’Inde prépare en réponse un ouvrage d’environ 11 GW, contesté par des habitants.",
      "s": [
       8
      ]
     },
     {
      "t": "En Éthiopie, le grand barrage de la Renaissance est désormais entièrement en service. La production hydraulique du pays est passée à 32 TWh en 2025, soit 8 TWh de plus.",
      "s": [
       1
      ]
     }
    ]
   },
   {
    "titre": "Qui est exposé",
    "paras": [
     {
      "t": "Les pays qui tirent l’essentiel de leur courant de l’eau sont les premiers touchés. Au Brésil, la production a baissé pour la troisième année de suite en 2025 (25 TWh de moins). La Turquie a perdu 17 TWh à cause d’une sécheresse sévère.",
      "s": [
       1
      ]
     },
     {
      "t": "Les industries grosses consommatrices installées près de l’eau bon marché, dans les pays nordiques ou les Alpes, découvrent un risque de prix. En Finlande, le contrat à terme pour le premier trimestre 2027 valait environ 98 €/MWh fin août 2026, contre 72 €/MWh un an plus tôt.",
      "s": [
       7
      ]
     },
     {
      "t": "Les voisins sont exposés eux aussi : en 2025, la production de gaz dans l’UE a augmenté de 8 %, principalement parce que l’hydraulique avait baissé de 12 %.",
      "s": [
       3
      ]
     }
    ]
   }
  ],
  "scenarios": [
   {
    "titre": "Hiver sec et réservoirs vides",
    "declencheur": "Peu de neige dans les Alpes et en Scandinavie jusqu’en mars 2027.",
    "effet": "Moins d’exportations nordiques et alpines, davantage de gaz brûlé, prix élevés jusqu’à la fonte.",
    "horizon": "mois"
   },
   {
    "titre": "Arrêt d’un grand barrage par manque d’eau",
    "declencheur": "Un réservoir passe sous le niveau minimal des turbines.",
    "effet": "Perte soudaine d’une source pilotable, achat d’électricité de remplacement au prix fort.",
    "horizon": "mois"
   },
   {
    "titre": "Crise sur un fleuve partagé",
    "declencheur": "Un pays d’amont remplit, retient ou lâche l’eau sans prévenir.",
    "effet": "Production et irrigation perturbées en aval, projets gelés, financement plus cher dans toute la région.",
    "horizon": "années"
   }
  ],
  "surveiller": [
   {
    "signal": "Niveau hebdomadaire des réservoirs nordiques et alpins",
    "pourquoi": "C’est le meilleur signal avancé du prix de l’hiver."
   },
   {
    "signal": "Enneigement en février et mars",
    "pourquoi": "Il annonce l’eau disponible au printemps et en été."
   },
   {
    "signal": "Niveau du lac Powell",
    "pourquoi": "Il est proche du seuil d’arrêt des turbines."
   },
   {
    "signal": "Phénomène El Niño",
    "pourquoi": "Il déplace les pluies, avec des effets opposés selon les régions."
   },
   {
    "signal": "Avis de l’expert neutre sur l’Indus, attendu d’ici juillet 2027",
    "pourquoi": "Il pèsera sur les centrales indiennes du Cachemire."
   },
   {
    "signal": "Partage des données de débit entre la Chine et l’Inde",
    "pourquoi": "Sans données, l’aval ne peut pas anticiper les crues ni les basses eaux."
   }
  ],
  "limites": "Les niveaux de réservoirs cités datent de novembre 2026 au plus tard et ont pu changer. Nous n’avons pas trouvé de source récente et fiable sur les négociations entre l’Éthiopie, l’Égypte et le Soudan.",
  "sources": [
   {
    "n": 1,
    "nom": "Ember, Global Electricity Review 2026",
    "url": "https://ember-energy.org/latest-insights/global-electricity-review-2026/electricity-demand-and-supply-trends/",
    "date": "2026-04"
   },
   {
    "n": 2,
    "nom": "POWER, 2026 World Hydropower Outlook de l’IHA",
    "url": "https://www.powermag.com/pumped-storage-additions-lead-global-hydropower-growth/",
    "date": "2026-06-23"
   },
   {
    "n": 3,
    "nom": "Euronews, hydraulique européenne et sécheresse",
    "url": "https://euronews.com/2026/08/04/europes-hydropower-nears-all-time-low-as-summer-drought-worsens-is-gas-the-only-backup",
    "date": "2026-08-04"
   },
   {
    "n": 4,
    "nom": "EIA, hydraulique du sud-ouest américain",
    "url": "https://www.eia.gov/todayinenergy/detail.php?id=68445",
    "date": "2026-11-13"
   },
   {
    "n": 5,
    "nom": "Khaleej Times, décision sur le traité de l’Indus",
    "url": "https://www.khaleejtimes.com/world/asia/india-water-sharing-treaty-pakistan-international-court",
    "date": "2026-08-31"
   },
   {
    "n": 6,
    "nom": "IWR, chiffres du Winter Outlook d’ENTSO-E",
    "url": "https://www.renewable-energy-industry.com/countries/article-7770-europe-renewable-energy-grows-by-134-gw-battery-storage-more-than-doubled-entso-e-sees-high-security-of-supply-in-winter",
    "date": "2026-11-18"
   },
   {
    "n": 7,
    "nom": "Vaasan Sähkö, revue du marché nordique",
    "url": "https://www.vaasansahko.fi/en/marketanalysis/electricity-market-review-autumn-2026/",
    "date": "2026-08-26"
   },
   {
    "n": 8,
    "nom": "Business Today, avancement du barrage de Medog",
    "url": "https://www.businesstoday.in/india/story/villages-cleared-river-diversion-underway-chinas-mega-dam-near-arunachal-picks-pace-says-report-569203-2026-11-24",
    "date": "2026-11-24"
   }
  ]
 },
 "eolien": {
  "date": "2026-12-22",
  "essentiel": [
   "L’éolien occidental assemble encore ses turbines chez lui, mais il dépend de la Chine pour un composant critique : les aimants permanents à base de terres rares.",
   "En 2025, les cinq premiers fabricants de turbines au monde étaient chinois, mais l’ensemble des fabricants chinois a réalisé 93,4 % de ses installations en Chine.",
   "La pause chinoise sur les contrôles d’exportation les plus larges expire le 10 janvier 2027 ; les licences sur sept terres rares, dont celles des aimants résistants à la chaleur, n’ont jamais été levées."
  ],
  "sections": [
   {
    "titre": "Qui tient l’offre",
    "paras": [
     {
      "t": "Le marché est coupé en deux. En Chine, les fabricants locaux tiennent 99,96 % des ventes. En Europe, les fournisseurs européens gardent 94,5 % du marché. Aux États-Unis, GE Vernova et Vestas en couvrent 93 %. Hors de Chine, Vestas reste premier avec 12,9 GW installés en 2025.",
      "s": [
       1
      ]
     },
     {
      "t": "La dépendance se trouve en amont. La Chine assurait 91 % du raffinage des terres rares et 94 % de la production d’aimants permanents en 2024. Elle fournit 74 % des aimants importés par l’UE. Pour la plupart des autres composants, aucun pays ne dépasse 20 % des importations européennes, sauf la Turquie pour les mâts en acier (57 %).",
      "s": [
       2,
       3
      ]
     }
    ]
   },
   {
    "titre": "Où cela peut casser",
    "paras": [
     {
      "t": "L’aimant est le point de rupture. Il permet des génératrices plus compactes, donc utiles aux grandes machines. Les deux terres rares lourdes qui l’aident à tenir la chaleur, le dysprosium et le terbium, sont soumises à licence chinoise depuis avril 2025. Elles coûtaient en Europe environ cinq fois le prix chinois en avril 2026.",
      "s": [
       4,
       5,
       6
      ]
     },
     {
      "t": "La relève sera lente. Selon l’AIE, les projets d’usines d’aimants dans les régions qui se diversifient ne couvriraient en 2035 qu’environ un tiers de la production minière attendue. Une usine d’aimants a ouvert en Estonie, mais une seule usine ne change pas l’équilibre.",
      "s": [
       4,
       5
      ]
     },
     {
      "t": "Le second risque est technique. En décembre 2026, une pale du modèle en mer V236 de Vestas s’est brisée aux Pays-Bas, cinq mois après un premier incident en Allemagne. L’enquête sur le premier cas n’avait trouvé ni défaut de conception ni défaut de fabrication en série. Peu de fabricants proposent ces très grandes turbines hors de Chine.",
      "s": [
       7
      ]
     }
    ]
   },
   {
    "titre": "Ce qui a changé récemment",
    "paras": [
     {
      "t": "L’année 2025 a été un record : 165 GW raccordés, soit 40 % de plus qu’en 2024, dont 120,5 GW en Chine. L’éolien en mer n’a représenté que 9,3 GW, et les volumes attribués aux enchères en mer sont tombés à 11,4 GW, environ un cinquième du record de 2024.",
      "s": [
       8
      ]
     },
     {
      "t": "Aux États-Unis, la Maison-Blanche a conclu le 22 octobre 2026 que les turbines importées menacent la sécurité nationale. Elle a choisi de négocier plutôt que d’ajouter un droit, avec un bilan attendu sous 180 jours. Les cinq chantiers en mer bloqués fin 2025 ont pu reprendre après des décisions de justice.",
      "s": [
       9,
       10
      ]
     },
     {
      "t": "En Europe, la Commission a ouvert en février 2026 une enquête approfondie sur les subventions reçues par le chinois Goldwind. Elle dispose de 18 mois. Les fabricants chinois restent marginaux dans l’UE, avec 278 MW fournis en 2025, mais leurs installations hors de Chine sont passées de 2,3 GW en 2023 à 9,3 GW en 2025.",
      "s": [
       1,
       11,
       12
      ]
     }
    ]
   },
   {
    "titre": "Qui est exposé",
    "paras": [
     {
      "t": "Les plus exposés sont les fabricants européens de grandes turbines à aimants, et derrière eux les développeurs de parcs en mer. Un retard d’aimants se transmet au chantier, au bateau de pose et au contrat de vente d’électricité.",
      "s": [
       3,
       5
      ]
     },
     {
      "t": "Les acheteurs d’électricité éolienne à long terme portent un risque indirect : retard de mise en service ou abandon du projet. Les pays d’Asie, du Moyen-Orient et d’Afrique, qui ont reçu 85 % de la puissance chinoise installée hors de Chine en 2025, échangent ce risque contre une dépendance directe au fournisseur chinois.",
      "s": [
       1
      ]
     }
    ]
   }
  ],
  "scenarios": [
   {
    "titre": "Licences d’aimants bloquées",
    "declencheur": "Pékin réactive ses contrôles élargis après le 10 janvier 2027 ou ralentit les licences existantes.",
    "effet": "Les stocks servent d’abord ; ensuite, les livraisons de grandes turbines européennes glissent et les modèles sans aimants regagnent de l’intérêt.",
    "horizon": "mois"
   },
   {
    "titre": "Défaut de série sur une grande turbine",
    "declencheur": "Une enquête conclut à un problème commun à un modèle en mer.",
    "effet": "Parcs bridés ou arrêtés, chantiers décalés, assurance plus chère, report vers le peu de fournisseurs restants.",
    "horizon": "mois"
   },
   {
    "titre": "Percée chinoise en Europe",
    "declencheur": "Des prix plus bas l’emportent sur les réserves de sécurité et de subventions.",
    "effet": "Projets moins coûteux, mais une dépendance qui s’étend des aimants à la turbine entière et à sa maintenance.",
    "horizon": "années"
   }
  ],
  "surveiller": [
   {
    "signal": "Décision chinoise autour du 10 janvier 2027",
    "pourquoi": "Elle fixe l’accès aux terres rares, aux technologies et aux produits qui en contiennent."
   },
   {
    "signal": "Écart de prix du dysprosium entre l’Europe et la Chine",
    "pourquoi": "Un écart qui s’élargit signale une pénurie hors de Chine."
   },
   {
    "signal": "Conclusions de Vestas sur la V236",
    "pourquoi": "Elles diront si l’incident est isolé."
   },
   {
    "signal": "Enquête européenne sur Goldwind",
    "pourquoi": "Elle fixera les conditions d’accès des turbines chinoises au marché de l’UE."
   },
   {
    "signal": "Négociations américaines sur les turbines",
    "pourquoi": "Un échec rouvrirait la voie à des droits de douane."
   }
  ],
  "limites": "La part exacte des turbines équipées d’aimants n’est pas publiée de façon homogène. Les 74 % d’aimants chinois importés par l’UE couvrent tous les secteurs, pas seulement l’éolien.",
  "sources": [
   {
    "n": 1,
    "nom": "GWEC, fabricants de turbines en 2025",
    "url": "https://www.gwec.net/news/gwec-records-sharp-rise-in-wind-turbine-installations-as-five-oems-exceed-100-gw",
    "date": "2026-05-14"
   },
   {
    "n": 2,
    "nom": "AIE, Rare Earth Elements",
    "url": "https://www.iea.org/reports/rare-earth-elements/executive-summary",
    "date": "2026-04-08"
   },
   {
    "n": 3,
    "nom": "Université de Gand, commerce de l’éolien en mer",
    "url": "https://www.ugent.be/ps/politiekewetenschappen/gies/en/research/research-projects/be-wise/reports/international-competitiveness-of-offshore-wind.htm",
    "date": "2026-06"
   },
   {
    "n": 4,
    "nom": "AIE, Global Critical Minerals Outlook 2026",
    "url": "https://www.iea.org/reports/global-critical-minerals-outlook-2026/executive-summary",
    "date": "2026-07-16"
   },
   {
    "n": 5,
    "nom": "WindEurope, matières premières critiques",
    "url": "https://windeurope.org/news/europe-making-some-progress-in-securing-critical-raw-materials-for-clean-tech/",
    "date": "2025-11-18"
   },
   {
    "n": 6,
    "nom": "Thomson Reuters, prolongation de la pause chinoise",
    "url": "https://www.thomsonreuters.com/en-us/help/onesource-global-trade/regulatory-insights/2026/november-9th/china-extends-rare-earth-export-controls-2027",
    "date": "2026-11-09"
   },
   {
    "n": 7,
    "nom": "OilPrice, rupture d’une pale Vestas V236",
    "url": "https://oilprice.com/Latest-Energy-News/World-News/Vestas-Shares-Plunge-15-as-Another-V236-Blade-Breaks-at-Sea.html",
    "date": "2026-12-07"
   },
   {
    "n": 8,
    "nom": "GWEC, Global Wind Report 2026",
    "url": "https://www.gwec.net/news/global-wind-installations-rise-record-40-as-industry-charts-way-out-of-energy-crisis",
    "date": "2026-04-20"
   },
   {
    "n": 9,
    "nom": "Thompson Hine, décision américaine sur les turbines",
    "url": "https://www.thompsonhinesmartrade.com/2026/10/president-trump-opts-for-negotiations-not-tariffs-in-section-232-wind-turbine-investigation/",
    "date": "2026-10-23"
   },
   {
    "n": 10,
    "nom": "EDF (Environmental Defense Fund), reprise des chantiers en mer",
    "url": "https://www.edf.org/media/courts-strike-down-all-five-stop-work-orders-offshore-wind-projects",
    "date": "2026-02-02"
   },
   {
    "n": 11,
    "nom": "WindEurope, enquête européenne sur Goldwind",
    "url": "https://windeurope.org/news/commission-opens-second-stage-of-investigation-under-the-foreign-subsidies-regulation/",
    "date": "2026-02-10"
   },
   {
    "n": 12,
    "nom": "Rhodium Group, concurrence chinoise dans l’éolien",
    "url": "https://rhg.com/research/securing-europes-wind-industry-amid-growing-chinese-competition/",
    "date": "2026-12-08"
   }
  ]
 },
 "solaire": {
  "date": "2026-12-22",
  "essentiel": [
   "Le solaire ne dépend pas d’un combustible mais d’une chaîne d’usines : en 2024, la Chine fournissait environ 80 % des modules et 90 % du polysilicium et des plaquettes.",
   "Plus de 90 % des grands fabricants chinois perdent de l’argent : le risque passe peu à peu du prix trop bas à la fermeture d’usines et aux garanties non tenues.",
   "Depuis le 4 décembre 2026, les États-Unis appliquent un prix minimal d’importation du polysilicium aux modules et un droit de 15 % sur les produits dérivés."
  ],
  "sections": [
   {
    "titre": "Qui tient l’offre",
    "paras": [
     {
      "t": "La Chine détient environ 85 % des capacités de la filière solaire et 95 % de la production de plaquettes, ces fines tranches de silicium qui deviennent des cellules. En 2024, elle répondait à environ 80 % de la demande mondiale de modules. La plus grande usine de plaquettes de Mongolie-Intérieure pourrait couvrir à elle seule la demande 2024 de l’UE et de l’Inde.",
      "s": [
       1,
       11
      ]
     },
     {
      "t": "Les autres pays savent surtout assembler des modules. L’Inde illustre l’écart : environ 135 GW de capacité de modules avancés, mais 23,7 GW de cellules, selon l’association indienne des fabricants. L’AIE s’attend à une filière toujours très concentrée en Chine jusqu’en 2031, surtout pour le polysilicium et les plaquettes.",
      "s": [
       2,
       3
      ]
     }
    ]
   },
   {
    "titre": "Où cela peut casser",
    "paras": [
     {
      "t": "L’amont est le point de rupture. Sans plaquettes chinoises, une grande partie des usines installées ailleurs manqueraient de matière. Un mois sans exportations chinoises retirerait environ 1 Md$ de production aux usines de modules hors de Chine, dont plus de 40 % en Asie du Sud-Est et en Inde.",
      "s": [
       4
      ]
     },
     {
      "t": "La santé financière des fabricants est un second risque. Leurs pertes cumulées ont atteint près de 5,5 Md$ en 2025, et plus de 70 entreprises ont fait faillite ou été liquidées depuis 2024. Selon l’AIE, la capacité mondiale de polysilicium pourrait reculer de 15 % à 45 % d’ici 2031.",
      "s": [
       3
      ]
     },
     {
      "t": "Les onduleurs, qui relient les panneaux au réseau, posent une question de sécurité. La Commission européenne évalue à 80 % la dépendance de l’UE dans ce domaine.",
      "s": [
       5
      ]
     }
    ]
   },
   {
    "titre": "Ce qui a changé récemment",
    "paras": [
     {
      "t": "Aux États-Unis, les prix minimaux sont de 21 $/kg pour le polysilicium, 0,22 $/W pour les cellules et 0,38 $/W pour les modules. Pour l’UE, le Japon ou la Corée du Sud, ce droit et le droit de douane ordinaire totalisent 15 %. D’autres droits peuvent s’ajouter.",
      "s": [
       6
      ]
     },
     {
      "t": "En Chine, le remboursement de TVA à l’export a pris fin le 1er avril 2026. Une norme d’énergie plus stricte entre en vigueur le 1er janvier 2027 pour le polysilicium. Certains fournisseurs estiment qu’elle pourrait retirer 30 % des capacités.",
      "s": [
       7,
       8
      ]
     },
     {
      "t": "L’offre se resserre déjà. Sur les dix premiers mois de 2026, la production chinoise de modules a baissé de 31 % sur un an, alors que la valeur des exportations solaires montait de 16,9 %. Les modules coûtent 10 à 30 % de plus qu’en 2025.",
      "s": [
       3,
       9
      ]
     },
     {
      "t": "La demande reste très forte mais ralentit : 664 GW installés en 2025, dont 57 % en Chine, selon SolarPower Europe. Pour 2026, les prévisions vont d’environ 612 GW à 650 GW.",
      "s": [
       10,
       8
      ]
     }
    ]
   },
   {
    "titre": "Qui est exposé",
    "paras": [
     {
      "t": "L’Inde est exposée à court terme. Les importations de cellules doivent cesser le 31 décembre 2026, et ses fabricants de modules demandent un an de plus, par crainte de pénuries.",
      "s": [
       2
      ]
     },
     {
      "t": "Les développeurs américains supportent directement les nouvelles barrières. En Europe, le risque porte surtout sur l’accès aux onduleurs : Wood Mackenzie estime que les restrictions pourraient toucher 14 % de la demande solaire de l’UE prévue d’ici 2030.",
      "s": [
       6,
       5
      ]
     },
     {
      "t": "Partout, un acheteur qui compte sur la longue garantie d’un fabricant déficitaire prend un risque de crédit autant qu’un risque technique.",
      "s": [
       3
      ]
     }
    ]
   }
  ],
  "scenarios": [
   {
    "titre": "Fermetures rapides en Chine",
    "declencheur": "La nouvelle norme d’énergie et les faillites retirent beaucoup de polysilicium en même temps.",
    "effet": "Prix des plaquettes et modules en hausse, délais plus longs, priorité donnée aux plus gros acheteurs.",
    "horizon": "mois"
   },
   {
    "titre": "Pénurie de cellules en Inde",
    "declencheur": "Les importations de cellules s’arrêtent sans délai supplémentaire.",
    "effet": "Usines de modules sous-utilisées, chantiers indiens retardés, moins de modules indiens à l’export.",
    "horizon": "mois"
   },
   {
    "titre": "Pékin limite les exportations",
    "declencheur": "La Chine soumet les plaquettes ou les machines à licence en réponse aux barrières occidentales.",
    "effet": "Les usines d’assemblage hors de Chine manquent de matière ; les stocks de modules amortissent le choc quelques mois.",
    "horizon": "années"
   }
  ],
  "surveiller": [
   {
    "signal": "Prix des plaquettes et du polysilicium chinois",
    "pourquoi": "C’est là que se verra en premier une baisse des capacités."
   },
   {
    "signal": "Application de la norme d’énergie au 1er janvier 2027",
    "pourquoi": "Elle décidera du rythme des fermetures."
   },
   {
    "signal": "Décision indienne sur les cellules importées",
    "pourquoi": "Elle peut déplacer en quelques semaines une grande demande."
   },
   {
    "signal": "Résultats et défauts des grands fabricants",
    "pourquoi": "Un fournisseur en faillite ne tient plus ses garanties."
   },
   {
    "signal": "Vote européen sur l’instrument de diversification",
    "pourquoi": "Il fixera les règles pour les onduleurs jugés à haut risque."
   }
  ],
  "limites": "Les volumes installés diffèrent selon les sources et la façon de compter la puissance des panneaux. L’effet réel des droits américains, entrés en vigueur il y a moins de trois semaines, n’est pas encore mesurable.",
  "sources": [
   {
    "n": 1,
    "nom": "pv magazine Australia, chiffres de l’AIE (ETP 2026)",
    "url": "https://www.pv-magazine-australia.com/2026/03/27/chinas-clean-tech-manufacturing-dominance-a-supply-chain-risk-report/",
    "date": "2026-03-27"
   },
   {
    "n": 2,
    "nom": "OilPrice, demande des fabricants indiens",
    "url": "https://oilprice.com/Latest-Energy-News/World-News/Indian-Solar-Industry-Wants-Imports-Extended-To-Avoid-Shortage.html",
    "date": "2026-12-14"
   },
   {
    "n": 3,
    "nom": "pv magazine, AIE Renewables 2026, pertes de la filière",
    "url": "https://www.pv-magazine.com/2026/11/11/over-90-of-chinas-solar-supply-chain-is-reporting-losses-says-iea/",
    "date": "2026-11-11"
   },
   {
    "n": 4,
    "nom": "AIE, chaînes d’approvisionnement des technologies de l’énergie",
    "url": "https://www.iea.org/news/strengthening-supply-chains-can-improve-resilience-and-reduce-economic-security-risks-for-key-energy-technologies",
    "date": "2026-03-26"
   },
   {
    "n": 5,
    "nom": "pv magazine, plan européen sur les onduleurs",
    "url": "https://www.pv-magazine.com/2026/12/10/eu-targets-solar-inverters-in-push-to-cut-high-risk-dependencies/",
    "date": "2026-12-10"
   },
   {
    "n": 6,
    "nom": "Maison-Blanche, proclamation sur le polysilicium",
    "url": "https://www.whitehouse.gov/presidential-actions/2026/08/adjusting-imports-of-polysilicon-and-its-derivatives-into-the-united-states/",
    "date": "2026-08-06"
   },
   {
    "n": 7,
    "nom": "PV Tech, fin des remboursements de TVA chinois",
    "url": "https://www.pv-tech.org/chinas-ministry-of-finance-to-remove-export-tax-rebates-for-solar-pv-products-in-april-2026/",
    "date": "2026-01-09"
   },
   {
    "n": 8,
    "nom": "pv magazine, rapport Intertek CEA sur l’offre solaire",
    "url": "https://www.pv-magazine.com/2026/12/02/global-solar-nears-650-gw-in-2026-while-15-u-s-tariffs-and-china-energy-standards-reshape-supply/",
    "date": "2026-12-02"
   },
   {
    "n": 9,
    "nom": "pv magazine, exportations et production chinoises",
    "url": "https://www.pv-magazine.com/2026/12/11/chinese-pv-industry-brief-pv-exports-up-16-9-as-output-falls/",
    "date": "2026-12-11"
   },
   {
    "n": 10,
    "nom": "SolarPower Europe, marché mondial 2025",
    "url": "https://www.solarpowereurope.org/press-releases/new-report-global-solar-market-hits-new-record-of-664-gw-installation-in-2025-as-global-solar-fleet-passes-3-tw",
    "date": "2026-06-22"
   },
   {
    "n": 11,
    "nom": "AIE, Energy Technology Perspectives 2026, fabrication et commerce",
    "url": "https://www.iea.org/reports/energy-technology-perspectives-2026/energy-technology-manufacturing-and-trade",
    "date": "2026-03-26"
   }
  ]
 },
 "geothermie": {
  "date": "2026-12-22",
  "essentiel": [
   "La géothermie est l’une des énergies les moins exposées à la géopolitique : la chaleur est locale et la production ne dépend ni de la météo ni d’un combustible importé.",
   "Son risque est ailleurs : forages coûteux, sous-sol incertain et très peu de fabricants de turbines.",
   "La filière change d’échelle aux États-Unis, où la première centrale industrielle de géothermie stimulée a produit du courant en septembre 2026."
  ],
  "sections": [
   {
    "titre": "Qui tient l’offre",
    "paras": [
     {
      "t": "La production est concentrée. Dix pays réunissent plus de 93 % des 17,2 GW installés fin 2025, selon ThinkGeoEnergy. Les États-Unis (4,0 GW), l’Indonésie (2,7 GW) et les Philippines (2,0 GW) sont en tête, devant la Turquie (1,8 GW) et la Nouvelle-Zélande (1,3 GW). Le parc mondial n’a gagné que 223 MW en 2025.",
      "s": [
       1
      ]
     },
     {
      "t": "Le matériel vient de peu d’endroits. Aux États-Unis, une grande partie des équipements de surface peut être achetée sur place, mais les turbines géothermiques sont surtout fabriquées à l’étranger. L’américain Fervo a ainsi réservé jusqu’à 1 750 MW de turbines auprès de Turboden, filiale du japonais Mitsubishi Heavy Industries.",
      "s": [
       2,
       3
      ]
     }
    ]
   },
   {
    "titre": "Où cela peut casser",
    "paras": [
     {
      "t": "Le premier risque est sous terre. Le forage et les puits peuvent représenter jusqu’à 80 % du coût d’un projet, et l’argent est dépensé avant de savoir si la ressource est bonne.",
      "s": [
       4
      ]
     },
     {
      "t": "Le deuxième est le temps. Les autorisations peuvent prendre jusqu’à dix ans. En Indonésie, il faut parfois sept à dix ans entre l’exploration et la mise en service, pour 4,5 à 5 M$ par MW, soit près de trois fois le coût d’une grande centrale solaire.",
      "s": [
       5,
       6
      ]
     },
     {
      "t": "Le troisième est l’approvisionnement en matériel. L’institut RMI prévient que les équipements peuvent déjà bloquer des projets. Les appareils de forage classiques sont faciles à trouver en Amérique du Nord, mais ceux adaptés aux roches les plus chaudes sont bien plus rares. La filière partage aussi ses foreurs et ses tubes avec le pétrole et le gaz.",
      "s": [
       2
      ]
     },
     {
      "t": "Enfin, les centrales vieillissent. Aux Philippines, la centrale Upper Mahiao (129 MW), ouverte en 1996, doit être démantelée par étapes entre 2026 et 2029. Son exploitant étudie un nouvel usage du site.",
      "s": [
       7
      ]
     }
    ]
   },
   {
    "titre": "Ce qui a changé récemment",
    "paras": [
     {
      "t": "La géothermie stimulée fracture une roche chaude et y fait circuler de l’eau. À Cape Station, dans l’Utah, Fervo a mis en service une première tranche de 33 MW en septembre 2026. Deux autres sont attendues d’ici janvier 2027, puis 400 MW en 2028.",
      "s": [
       8
      ]
     },
     {
      "t": "Le 17 décembre 2026, la presse a fait état d’un engagement de prêt public pouvant aller jusqu’à 4,8 Md$ pour agrandir ce site de 1 GW. Il reste soumis à conditions, et rien n’est encore versé.",
      "s": [
       9
      ]
     },
     {
      "t": "L’argent afflue : la géothermie de nouvelle génération a levé près de 2,2 Md$ en 2025, soit 80 % de plus en un an. Des contrats récents atteignent environ 130 $/MWh, bien au-dessus des 30 à 60 $/MWh courants avant 2023.",
      "s": [
       4
      ]
     }
    ]
   },
   {
    "titre": "Qui est exposé",
    "paras": [
     {
      "t": "Les pays où la géothermie forme le socle du réseau sont les plus sensibles à une panne ou à un déclin des puits. L’AIE cite l’Islande, l’Indonésie, la Turquie, le Kenya, l’Italie et les États-Unis parmi les pays où son usage se concentre.",
      "s": [
       5
      ]
     },
     {
      "t": "Les acheteurs d’électricité à long terme, surtout les centres de données, sont exposés au calendrier. Google a signé pour 396 MW à Cape Station. La technique a prouvé qu’elle fonctionne à petite échelle, pas encore qu’elle garde son débit pendant des décennies.",
      "s": [
       8
      ]
     },
     {
      "t": "Pour les autres industriels, l’exposition est faible. La géothermie ne fournit qu’environ 1 % de la demande mondiale d’électricité selon l’AIE, et moins encore selon d’autres sources.",
      "s": [
       4
      ]
     }
    ]
   }
  ],
  "scenarios": [
   {
    "titre": "Déception sur le sous-sol",
    "declencheur": "Une centrale stimulée perd de la chaleur ou du débit plus vite que prévu.",
    "effet": "Financements plus chers pour toute la filière et contrats d’achat renégociés.",
    "horizon": "années"
   },
   {
    "titre": "File d’attente pour les turbines",
    "declencheur": "Plusieurs grands projets américains commandent en même temps aux mêmes fabricants.",
    "effet": "Livraisons repoussées, petits pays acheteurs relégués derrière les gros contrats.",
    "horizon": "années"
   },
   {
    "titre": "Reprise du forage pétrolier",
    "declencheur": "Un pétrole cher attire les appareils et les équipes de forage.",
    "effet": "Puits géothermiques plus chers et retardés, malgré une demande soutenue.",
    "horizon": "mois"
   }
  ],
  "surveiller": [
   {
    "signal": "Mise en service des deux tranches suivantes de Cape Station",
    "pourquoi": "Attendues d’ici janvier 2027, elles diront si le procédé se répète."
   },
   {
    "signal": "Signature définitive du prêt américain de 4,8 Md$",
    "pourquoi": "Elle montrera si l’État porte vraiment le risque."
   },
   {
    "signal": "Commandes et délais des fabricants de turbines",
    "pourquoi": "Peu d’acteurs peuvent servir la demande mondiale."
   },
   {
    "signal": "Réforme de la fiscalité géothermique en Indonésie",
    "pourquoi": "Elle conditionne l’objectif de 5,3 GW en 2034."
   },
   {
    "signal": "Taux journaliers des appareils de forage",
    "pourquoi": "Ils pèsent directement sur le coût des puits."
   }
  ],
  "limites": "Les puissances varient selon les sources : environ 16 GW pour l’IRENA et 17,2 GW pour ThinkGeoEnergy fin 2025. Les performances à long terme de la géothermie stimulée ne sont pas encore connues.",
  "sources": [
   {
    "n": 1,
    "nom": "ThinkGeoEnergy, dix premiers pays fin 2025",
    "url": "https://www.thinkgeoenergy.com/global-top-10-geothermal-power-countries-at-year-end-2025/",
    "date": "2026-01-12"
   },
   {
    "n": 2,
    "nom": "RMI, chaîne d’approvisionnement de la géothermie",
    "url": "https://rmi.org/the-geothermal-supply-chain-is-americas-to-gain-or-lose/",
    "date": "2026-05-07"
   },
   {
    "n": 3,
    "nom": "Turbomachinery Magazine, accord Fervo et Turboden",
    "url": "https://www.turbomachinerymag.com/view/fervo-energy-turboden-sign-1-7-gw-orc-turbine-supply-contract",
    "date": "2026-04-08"
   },
   {
    "n": 4,
    "nom": "AIE, investissement dans la géothermie nouvelle",
    "url": "https://iea.org/commentaries/investment-in-next-generation-geothermal-is-surging-policies-are-key-to-further-growth",
    "date": "2026-01-23"
   },
   {
    "n": 5,
    "nom": "AIE, The Future of Geothermal Energy",
    "url": "https://www.iea.org/reports/the-future-of-geothermal-energy/executive-summary",
    "date": "2024-12-13"
   },
   {
    "n": 6,
    "nom": "bne IntelliNews, géothermie en Indonésie",
    "url": "https://www.intellinews.com/indonesia-s-geothermal-quest-where-massive-potential-meets-structural-reality-428029/",
    "date": "2026-02-25"
   },
   {
    "n": 7,
    "nom": "ThinkGeoEnergy, fermeture d’Upper Mahiao",
    "url": "https://www.thinkgeoenergy.com/edc-to-decommission-30-year-old-upper-mahiao-geothermal-power-plant-in-leyte-philippines/",
    "date": "2025-10-22"
   },
   {
    "n": 8,
    "nom": "Power Engineering, premier courant à Cape Station",
    "url": "https://www.power-eng.com/renewables/geothermal/fervo-energy-achieves-first-power-at-flagship-utah-geothermal-project/",
    "date": "2026-09-24"
   },
   {
    "n": 9,
    "nom": "Energy Monitor, prêt conditionnel à Fervo",
    "url": "https://www.energymonitor.ai/news/us-backs-fervo-geothermal-loan/",
    "date": "2026-12-17"
   }
  ]
 },
 "bioenergie": {
  "date": "2026-12-22",
  "essentiel": [
   "La bioénergie est surtout du bois consommé localement ; le risque commercial se concentre sur les carburants liquides, les huiles usagées et les granulés de bois.",
   "En 2025, 85 % des matières premières du carburant aérien durable de l’UE venaient de l’extérieur, dont 61 % de Chine.",
   "L’Indonésie est passée à 50 % d’huile de palme dans son gazole en juillet 2026 : le volume supplémentaire n’est plus disponible pour l’export."
  ],
  "sections": [
   {
    "titre": "Qui tient l’offre",
    "paras": [
     {
      "t": "Le bois et les autres biomasses solides représentaient 88 % de la consommation finale de bioénergie en 2024, soit 35,5 EJ (exajoules, une unité d’énergie). Les biocarburants liquides comptaient pour 4,8 EJ. L’Asie consomme près de la moitié des combustibles solides, le plus souvent près du lieu de récolte.",
      "s": [
       1
      ]
     },
     {
      "t": "Les biocarburants liquides sont dominés par trois pays. En 2025, les États-Unis ont fourni environ 36 % de la production mondiale, le Brésil 22 % et l’Indonésie 10 %.",
      "s": [
       2
      ]
     },
     {
      "t": "Pour les granulés de bois, les États-Unis restent le premier fournisseur de l’UE : 39 % des importations au premier semestre 2025, devant le Brésil (12 %), le Canada (11 %) et l’Ukraine (10 %).",
      "s": [
       3
      ]
     }
    ]
   },
   {
    "titre": "Où cela peut casser",
    "paras": [
     {
      "t": "L’huile de cuisson usagée est le point faible du carburant aérien durable. Elle fournissait 80 % des matières premières du carburant livré dans l’UE en 2025. Or c’est un déchet : on ne peut pas en produire plus sur commande.",
      "s": [
       4
      ]
     },
     {
      "t": "L’huile de palme est l’autre goulot. Avec le mélange à 50 %, l’Indonésie attend une consommation de 16,3 à 17 Mt d’huile brute pour son gazole, contre 15,2 Mt auparavant. Une mauvaise récolte se partagerait alors entre alimentation, carburant et exportation.",
      "s": [
       5
      ]
     },
     {
      "t": "La règle peut casser le flux autant que la récolte. Le règlement européen contre la déforestation doit s’appliquer aux grandes et moyennes entreprises le 30 décembre 2026. En mai, la Commission avait exclu un troisième report.",
      "s": [
       6
      ]
     }
    ]
   },
   {
    "titre": "Ce qui a changé récemment",
    "paras": [
     {
      "t": "L’UE a ouvert en novembre 2026 une enquête antidumping sur le carburant aérien durable venu de Chine et de Singapour. Des droits provisoires sont possibles d’ici juillet 2027, avec un effet rétroactif possible grâce à l’enregistrement des importations.",
      "s": [
       7,
       8
      ]
     },
     {
      "t": "La crise au Moyen-Orient a accéléré les obligations de mélange. L’AIE voit la demande de biocarburants liquides passer de 198 milliards de litres en 2025 à 251 milliards en 2031. L’Inde a atteint 20 % d’éthanol dans l’essence avec cinq ans d’avance.",
      "s": [
       9
      ]
     },
     {
      "t": "Le carburant aérien durable a représenté 2,79 % des livraisons dans l’UE en 2025, au-dessus du minimum de 2 %. Il coûtait environ 1 925 €/t, trois fois le prix du kérosène classique.",
      "s": [
       4,
       8
      ]
     }
    ]
   },
   {
    "titre": "Qui est exposé",
    "paras": [
     {
      "t": "Les compagnies aériennes et les fournisseurs de carburant européens sont les plus exposés : l’obligation passe à 6 % en 2030, alors que la matière première vient surtout de Chine.",
      "s": [
       4,
       8
      ]
     },
     {
      "t": "Les industries alimentaires, cosmétiques et chimiques qui achètent de l’huile de palme, de soja ou de colza sont en concurrence directe avec les carburants. L’AIE signale une concurrence croissante pour les huiles végétales.",
      "s": [
       9
      ]
     },
     {
      "t": "Les chaufferies et centrales à granulés d’Europe dépendent de quelques exportateurs. Les livraisons américaines ont reculé de 16,4 % au premier semestre 2025, compensées surtout par le Brésil, l’Ukraine et le Canada.",
      "s": [
       3
      ]
     }
    ]
   }
  ],
  "scenarios": [
   {
    "titre": "Droits sur le carburant aérien chinois",
    "declencheur": "L’enquête européenne débouche sur des droits élevés.",
    "effet": "Les importations de carburant fini baissent, la course aux huiles usagées s’intensifie et les compagnies paient plus cher leur obligation.",
    "horizon": "mois"
   },
   {
    "titre": "Mauvaise récolte de palme",
    "declencheur": "Une sécheresse touche l’Indonésie et la Malaisie alors que le mélange à 50 % est obligatoire.",
    "effet": "Exportations réduites, hausse des autres huiles végétales, pression pour assouplir l’obligation.",
    "horizon": "mois"
   },
   {
    "titre": "Blocage aux douanes européennes",
    "declencheur": "Des lots de bois, de palme ou de soja arrivent sans preuve d’origine conforme.",
    "effet": "Retards et refus d’importation, avantage aux fournisseurs déjà tracés.",
    "horizon": "semaines"
   }
  ],
  "surveiller": [
   {
    "signal": "Entrée en application du règlement déforestation le 30 décembre 2026",
    "pourquoi": "Les premiers contrôles montreront quels fournisseurs sont prêts."
   },
   {
    "signal": "Calendrier de l’enquête antidumping",
    "pourquoi": "Des droits provisoires changeraient le coût du carburant aérien dès l’été 2027."
   },
   {
    "signal": "Quotas de biodiesel indonésiens",
    "pourquoi": "Ils fixent la quantité d’huile de palme retirée de l’export."
   },
   {
    "signal": "Écart de prix entre huile de palme et gazole",
    "pourquoi": "Il détermine le coût des subventions et la solidité des obligations."
   },
   {
    "signal": "Exportations chinoises d’huiles usagées",
    "pourquoi": "Elles sont la première source du carburant aérien européen."
   }
  ],
  "limites": "Les statistiques sur le bois traditionnel sont des estimations. Les données par pays d’origine des granulés datent du premier semestre 2025, et l’origine déclarée des huiles usagées est difficile à vérifier.",
  "sources": [
   {
    "n": 1,
    "nom": "FAO, statistiques de la bioénergie 1990-2024",
    "url": "https://www.fao.org/statistics/highlights-archive/highlights-detail/bioenergy-statistics-1990-2024/en",
    "date": "2026-06-11"
   },
   {
    "n": 2,
    "nom": "Our World in Data, production de biocarburants (Energy Institute)",
    "url": "https://ourworldindata.org/grapher/biofuel-production",
    "date": "2026-06-30"
   },
   {
    "n": 3,
    "nom": "Lesprom, importations de granulés de l’UE",
    "url": "https://www.lesprom.com/en/news/U_S_share_drops_to_39_in_EU_wood_pellet_imports_in_1H_2025_as_Brazil_and_Ukraine_expand_supply_120135",
    "date": "2025-08-20"
   },
   {
    "n": 4,
    "nom": "Fastmarkets, bilan 2025 de l’EASA sur le carburant aérien",
    "url": "https://www.fastmarkets.com/insights/eu-saf-supply-exceeds-first-refueleu-target-feedstock-reliance-remains-high-easa/",
    "date": "2026-09-28"
   },
   {
    "n": 5,
    "nom": "The Star, passage de l’Indonésie au B50",
    "url": "https://www.thestar.com.my/business/business-news/2026/07/09/indonesia-says-b50-biodiesel-plan-to-boost-palm-oil-use-cut-fuel-imports",
    "date": "2026-07-09"
   },
   {
    "n": 6,
    "nom": "Hogan Lovells, règlement européen contre la déforestation",
    "url": "https://www.hlc.com/en/publications/eu-deforestation-regulation-commission-publishes-simplification-package-ahead-of-december-2026",
    "date": "2026-05-15"
   },
   {
    "n": 7,
    "nom": "Air Cargo Week, enquête antidumping de l’UE",
    "url": "https://aircargoweek.com/eu-launches-saf-anti-dumping-investigation/",
    "date": "2026-11-27"
   },
   {
    "n": 8,
    "nom": "EU Perspectives, enquête sur le carburant aérien importé",
    "url": "https://euperspectives.eu/2026/11/eu-anti-dumping-probe-china-singapore-cheap-sustainable-aviation-fuel/",
    "date": "2026-11-27"
   },
   {
    "n": 9,
    "nom": "AIE, Renewables 2026, transports",
    "url": "https://www.iea.org/reports/renewables-2026/renewable-transport",
    "date": "2026-11-06"
   }
  ]
 },
 "hydrogene": {
  "date": "2026-12-22",
  "essentiel": [
   "L’hydrogène est surtout produit et consommé sur place : son risque d’approvisionnement est d’abord celui du gaz et du charbon qui servent à le fabriquer.",
   "La production à faibles émissions n’a atteint qu’environ 1 Mt en 2025, pour une demande mondiale supérieure à 100 Mt.",
   "La Chine détient près de 70 % des capacités mondiales de fabrication d’électrolyseurs, ce qui crée une dépendance d’équipement plus que de molécule."
  ],
  "sections": [
   {
    "titre": "Qui tient l’offre",
    "paras": [
     {
      "t": "La demande a dépassé 100 Mt en 2025, en hausse de près de 3 %. Elle vient presque entièrement du raffinage et de l’industrie. Le Moyen-Orient produit environ un sixième de l’hydrogène mondial.",
      "s": [
       1,
       2
      ]
     },
     {
      "t": "Il existe peu de fournisseurs de secours, car l’hydrogène voyage mal et se transforme souvent en ammoniac ou en méthanol. Le Moyen-Orient assure plus d’un quart du commerce mondial d’ammoniac et près de 45 % de celui du méthanol.",
      "s": [
       2
      ]
     },
     {
      "t": "Pour les électrolyseurs, qui produisent l’hydrogène à partir d’électricité et d’eau, la Chine domine. Sa capacité de fabrication atteignait 35 GW par an en 2025, sur 58 GW dans le monde. Elle a aussi réalisé près des trois quarts des nouvelles installations.",
      "s": [
       2,
       3
      ]
     }
    ]
   },
   {
    "titre": "Où cela peut casser",
    "paras": [
     {
      "t": "Le premier risque est celui du gaz. Une hausse de prix ou une coupure se transmet aux unités qui l’utilisent, puis aux engrais, au méthanol et aux carburants. La fermeture d’Ormuz a perturbé ces chaînes en 2026 et des usines ont été endommagées.",
      "s": [
       2
      ]
     },
     {
      "t": "Le deuxième est industriel. Les usines d’électrolyseurs tournaient à moins de 10 % de leur capacité en 2025. Le norvégien HydrogenPro a décidé de déposer son bilan fin novembre 2026, faute de financement suffisant. Un acheteur peut ainsi perdre son fournisseur, ses pièces et ses garanties.",
      "s": [
       3,
       4
      ]
     },
     {
      "t": "Le troisième est commercial. Seuls 20 % environ des nouveaux volumes d’achat signés reposent sur des contrats fermes. Beaucoup de projets annoncés ne peuvent donc pas être comptés comme une offre future.",
      "s": [
       2
      ]
     }
    ]
   },
   {
    "titre": "Ce qui a changé récemment",
    "paras": [
     {
      "t": "Les ambitions reculent. Les projets annoncés pour 2030 représentent désormais 27 Mt, environ un quart de moins qu’un an plus tôt. Les volumes engagés ou très probables sont passés de 10 Mt à un peu plus de 6 Mt.",
      "s": [
       1,
       2
      ]
     },
     {
      "t": "Des installations avancent malgré tout. La capacité mondiale d’électrolyse a doublé en 2025 et dépassé 4 GW. En Arabie saoudite, le projet Neom, terminé, est en phase d’essais ; son exploitation commerciale est visée en 2027.",
      "s": [
       2,
       5
      ]
     },
     {
      "t": "L’UE veut assouplir ses règles. Le 22 décembre, la Commission a publié deux projets de textes. Ils repousseraient à 2030 l’obligation d’utiliser des moyens renouvelables supplémentaires et à 2035 la correspondance heure par heure. L’adoption est envisagée en 2027.",
      "s": [
       6
      ]
     },
     {
      "t": "La Chine investit aussi dans le transport. Elle a ouvert en Mongolie-Intérieure une première conduite d’hydrogène pur de 195 kilomètres.",
      "s": [
       7
      ]
     }
    ]
   },
   {
    "titre": "Qui est exposé",
    "paras": [
     {
      "t": "Les raffineurs et les fabricants d’engrais sont les premiers concernés. La plupart ne cherchent pas de l’hydrogène sur un marché : ils ont besoin de gaz, d’électricité et d’unités fiables sur leur site.",
      "s": [
       2
      ]
     },
     {
      "t": "En Espagne, BP et Iberdrola ont démarré une unité de 25 MW pour remplacer une partie de l’hydrogène fossile de la raffinerie de Castellón. L’exemple montre une substitution partielle, à l’échelle d’un site, et non un marché ouvert.",
      "s": [
       8
      ]
     },
     {
      "t": "Les acheteurs d’équipements arbitrent entre coût et dépendance. En 2025, un système alcalin coûtait 500 à 1 100 $/kW en Chine, contre 1 900 à 2 500 $/kW ailleurs. Les industriels qui comptent sur des volumes importés vers 2030 sont les plus exposés aux retards.",
      "s": [
       3
      ]
     }
    ]
   }
  ],
  "scenarios": [
   {
    "titre": "Nouveau choc sur le gaz",
    "declencheur": "Les livraisons de GNL du Golfe diminuent encore ou l’hiver européen est rigoureux.",
    "effet": "Les unités fossiles réduiraient leur production. Raffineries, chimie et engrais seraient touchés avant tout nouvel usage de l’hydrogène.",
    "horizon": "semaines"
   },
   {
    "titre": "Consolidation des fabricants",
    "declencheur": "D’autres fournisseurs occidentaux d’électrolyseurs ferment ou sont rachetés.",
    "effet": "La dépendance aux équipements chinois augmenterait et la maintenance des sites existants deviendrait plus fragile.",
    "horizon": "mois"
   },
   {
    "titre": "Trou d’offre en 2030",
    "declencheur": "Les décisions d’investissement tardent encore en 2027.",
    "effet": "Les volumes à faibles émissions seraient inférieurs aux obligations et aux plans d’achat de certains industriels.",
    "horizon": "années"
   }
  ],
  "surveiller": [
   {
    "signal": "Décisions finales d’investissement",
    "pourquoi": "Elles distinguent les projets réels des annonces."
   },
   {
    "signal": "Part des contrats d’achat fermes",
    "pourquoi": "Sans acheteur engagé, un projet obtient difficilement son financement."
   },
   {
    "signal": "Prix du gaz en Europe et en Asie",
    "pourquoi": "Il commande le coût de l’hydrogène fossile, encore dominant."
   },
   {
    "signal": "Santé financière des fabricants d’électrolyseurs",
    "pourquoi": "Une faillite menace les livraisons, les pièces et les garanties."
   },
   {
    "signal": "Texte final des règles européennes",
    "pourquoi": "Il définira quels volumes peuvent être reconnus comme renouvelables ou bas carbone."
   },
   {
    "signal": "Mise en service de Neom",
    "pourquoi": "C’est un test grandeur nature pour l’exportation d’hydrogène sous forme d’ammoniac."
   }
  ],
  "limites": "Il n’existe pas de prix mondial de l’hydrogène, et une grande partie de la production est consommée sur place sans transaction visible. Les volumes annoncés pour 2030 changent fortement d’un bilan à l’autre.",
  "sources": [
   {
    "n": 1,
    "nom": "AIE, communiqué sur le Global Hydrogen Review 2026",
    "url": "https://www.iea.org/news/middle-east-crisis-exposes-vulnerabilities-in-global-hydrogen-supply-chains-as-low-emissions-alternatives-struggle-to-ramp-up",
    "date": "2026-06-18"
   },
   {
    "n": 2,
    "nom": "AIE, Global Hydrogen Review 2026, synthèse",
    "url": "https://www.iea.org/reports/global-hydrogen-review-2026/executive-summary",
    "date": "2026-06-18"
   },
   {
    "n": 3,
    "nom": "AIE, avantage de coût des électrolyseurs chinois",
    "url": "https://www.iea.org/commentaries/what-explains-the-cost-advantage-of-chinese-electrolysers",
    "date": "2026-10-15"
   },
   {
    "n": 4,
    "nom": "pv magazine, faillite de HydrogenPro",
    "url": "https://www.pv-magazine.com/2026/12/04/the-hydrogen-stream-hydrogenpro-files-for-bankruptcy/",
    "date": "2026-12-04"
   },
   {
    "n": 5,
    "nom": "MEED, fin de construction du projet Neom",
    "url": "https://guest.meed.com/acwa-completes-construction-of-85bn-hydrogen-project/",
    "date": "2026-08-14"
   },
   {
    "n": 6,
    "nom": "Commission européenne, projets de règles sur l’hydrogène",
    "url": "https://energy.ec.europa.eu/news/hydrogen-delegated-regulations-commission-launches-call-feedback-revised-rules-2026-12-22_en",
    "date": "2026-12-22"
   },
   {
    "n": 7,
    "nom": "Asian Power, conduite d’hydrogène en Chine",
    "url": "https://asian-power.com/project/news/china-launches-hydrogen-pipeline-slash-transport-costs",
    "date": "2026-11-26"
   },
   {
    "n": 8,
    "nom": "Rigzone, unité BP et Iberdrola de Castellón",
    "url": "https://www.rigzone.com/news/bp_iberdrola_fire_up_spains_biggest_green_hydrogen_plant-30-nov-2026-185201-article/?rss=true",
    "date": "2026-11-30"
   }
  ]
 },
 "ammoniac": {
  "date": "2026-12-22",
  "essentiel": [
   "Le risque sur l’ammoniac est double : les cargaisons qui passent par Ormuz et le gaz importé qui alimente les usines d’autres pays.",
   "Le Moyen-Orient représente plus d’un quart du commerce mondial d’ammoniac et près de 40 % de celui de l’urée, son principal dérivé.",
   "L’UE achète peu d’ammoniac au Moyen-Orient, environ 3 % de ses importations, mais elle subit la hausse mondiale des prix et celle du gaz."
  ],
  "sections": [
   {
    "titre": "Qui tient l’offre",
    "paras": [
     {
      "t": "La Chine produisait environ 30 % de l’ammoniac mondial, selon la feuille de route de l’AIE publiée en 2021. Les États-Unis, l’UE, l’Inde, la Russie et le Moyen-Orient pesaient chacun 8 à 10 %.",
      "s": [
       1
      ]
     },
     {
      "t": "Le marché international est étroit : environ 10 % de la production était exportée. Plus de 70 % de l’ammoniac était fabriqué à partir de gaz naturel, et environ 70 % servait aux engrais.",
      "s": [
       1
      ]
     },
     {
      "t": "Le Golfe compte donc plus dans les échanges que dans la production. Le Moyen-Orient réalise plus d’un quart du commerce d’ammoniac et près de 40 % de celui de l’urée.",
      "s": [
       2
      ]
     }
    ]
   },
   {
    "titre": "Où cela peut casser",
    "paras": [
     {
      "t": "Ormuz bloque les produits finis. Les expéditions d’engrais par le détroit étaient encore presque arrêtées en septembre 2026, après une brève reprise du trafic entre mi-juin et mi-juillet.",
      "s": [
       3
      ]
     },
     {
      "t": "Le détroit bloque aussi la matière première. Environ un quart de la production d’ammoniac du Bangladesh, de l’Inde et du Pakistan utilise du gaz importé du Moyen-Orient. En Inde, la production d’engrais a chuté de 24,6 % en mars 2026 sur un an.",
      "s": [
       2,
       4
      ]
     },
     {
      "t": "Le soufre est un maillon moins visible. Il sert à fabriquer les engrais phosphatés, souvent associés à l’ammoniac. Les chargements des Émirats sont tombés à 74 000 tonnes en mai 2026, contre 530 000 un an plus tôt. La Russie avait prolongé son interdiction d’exporter jusqu’au 31 décembre.",
      "s": [
       5
      ]
     },
     {
      "t": "En Europe, le coût du gaz décide de la production locale. La Commission estime qu’il représente environ 70 % du coût de production des engrais azotés.",
      "s": [
       6
      ]
     }
    ]
   },
   {
    "titre": "Ce qui a changé récemment",
    "paras": [
     {
      "t": "Les prix ont fait un aller-retour. À Tampa, en Floride, le contrat mensuel d’ammoniac a atteint 825 $ la tonne en mai 2026, puis 555 $ en septembre. Il a regagné 95 $ en novembre, avec la hausse du gaz européen et une offre tendue à l’est de Suez.",
      "s": [
       7
      ]
     },
     {
      "t": "L’offre s’est en partie adaptée. Les exportations mondiales d’engrais azotés et phosphatés n’ont reculé que d’environ 9 %, grâce notamment à la Chine et aux États-Unis. Les prix de l’azote étaient revenus près de leur niveau d’avant-guerre en septembre.",
      "s": [
       3
      ]
     },
     {
      "t": "La taxe carbone européenne aux frontières modifie les flux. Au premier trimestre 2026, les livraisons américaines d’ammoniac à l’UE sont tombées de 90 000 à 40 000 tonnes environ. L’Algérie assurait 30 % des importations maritimes.",
      "s": [
       8
      ]
     },
     {
      "t": "L’UE a adopté un plan d’action sur les engrais le 19 mai 2026, puis 540 millions d’euros d’aide aux agriculteurs en juillet. Le carburant maritime reste un usage naissant : un premier ravitaillement commercial de navire à navire a porté sur 1 000 tonnes en octobre, en Chine.",
      "s": [
       6,
       9
      ]
     }
    ]
   },
   {
    "titre": "Qui est exposé",
    "paras": [
     {
      "t": "L’Asie du Sud cumule les risques, avec des importations d’engrais et des usines alimentées au gaz importé. Le Maroc importe tout son ammoniac, dont 40 % du Moyen-Orient, pour son industrie des phosphates.",
      "s": [
       2
      ]
     },
     {
      "t": "L’UE importe environ 30 % de ses engrais azotés. Sa dépendance directe au Moyen-Orient est faible, mais le prix se forme sur un marché mondial. En avril 2026, ses engrais azotés coûtaient 71 % de plus que la moyenne de 2024.",
      "s": [
       6
      ]
     },
     {
      "t": "Agriculteurs, fabricants d’engrais, d’explosifs et de plastiques n’ont pas le même délai de réaction. Les premiers dépendent du calendrier des semis ; un retard de quelques semaines peut peser davantage qu’un surcoût.",
      "s": [
       1,
       4
      ]
     }
    ]
   }
  ],
  "scenarios": [
   {
    "titre": "Rupture avant les semis de printemps",
    "declencheur": "Les flux du Golfe restent bloqués alors que les achats saisonniers reprennent.",
    "effet": "L’urée et l’ammoniac disponibles iraient aux acheteurs les plus solvables. Certains agriculteurs réduiraient leurs apports.",
    "horizon": "semaines"
   },
   {
    "titre": "Arrêts d’usines en Europe",
    "declencheur": "Une fin d’hiver froide fait remonter le prix du gaz.",
    "effet": "Les producteurs importeraient davantage d’ammoniac, ce qui renforcerait la concurrence avec l’Asie et le Maroc.",
    "horizon": "mois"
   },
   {
    "titre": "Reconfiguration des échanges",
    "declencheur": "La taxe carbone aux frontières et les tensions au Golfe durent plusieurs années.",
    "effet": "L’Europe favoriserait les origines proches ou moins émettrices, avec moins de fournisseurs réellement interchangeables.",
    "horizon": "années"
   }
  ],
  "surveiller": [
   {
    "signal": "Trafic d’engrais par Ormuz",
    "pourquoi": "Une reprise du pétrole ne signifie pas que les cargaisons d’engrais repartent."
   },
   {
    "signal": "Prix du gaz en Europe",
    "pourquoi": "Il détermine si les usines européennes produisent ou s’arrêtent."
   },
   {
    "signal": "Contrat mensuel d’ammoniac à Tampa",
    "pourquoi": "C’est un repère régulier de la tension dans le bassin atlantique."
   },
   {
    "signal": "Livraisons de GNL à l’Inde et au Bangladesh",
    "pourquoi": "Elles conditionnent la production locale d’urée."
   },
   {
    "signal": "Restrictions sur le soufre et les engrais",
    "pourquoi": "Les décisions russes et chinoises peuvent retirer rapidement des volumes."
   },
   {
    "signal": "Règles européennes de taxe carbone sur les engrais",
    "pourquoi": "Elles modifient le classement des fournisseurs les moins chers."
   }
  ],
  "limites": "La part du Golfe dans les échanges varie selon les sources et le périmètre retenu, terrestre ou maritime. Les parts de production de l’AIE reposent sur des données de 2019 à 2021, et les flux récents d’ammoniac sont peu documentés publiquement.",
  "sources": [
   {
    "n": 1,
    "nom": "AIE, feuille de route technologique de l’ammoniac",
    "url": "https://www.iea.org/reports/ammonia-technology-roadmap/executive-summary",
    "date": "2021"
   },
   {
    "n": 2,
    "nom": "AIE, Global Hydrogen Review 2026, synthèse",
    "url": "https://www.iea.org/reports/global-hydrogen-review-2026/executive-summary",
    "date": "2026-06-18"
   },
   {
    "n": 3,
    "nom": "CGIAR et IFPRI, marchés des engrais et Ormuz",
    "url": "https://www.cgiar.org/news-events/news/how-are-fertilizer-markets-coping-continued-closure-strait-hormuz",
    "date": "2026-09-18"
   },
   {
    "n": 4,
    "nom": "AFP via The Daily Star, production d’engrais en Inde",
    "url": "https://www.thedailystar.net/business/global-economy/news/indias-fertiliser-output-drops-quarter-amid-war-4157281",
    "date": "2026-04-22"
   },
   {
    "n": 5,
    "nom": "Platts via Hellenic Shipping News, chargements de soufre du Golfe",
    "url": "https://www.hellenicshippingnews.com/fresh-gulf-sulfur-loadings-expected-to-lag-despite-hormuz-reopening",
    "date": "2026-07-06"
   },
   {
    "n": 6,
    "nom": "Commission européenne, disponibilité des engrais",
    "url": "https://agriculture.ec.europa.eu/common-agricultural-policy/agri-food-supply-chain/ensuring-availability-and-affordability-fertilisers_en",
    "date": "2026-11"
   },
   {
    "n": 7,
    "nom": "Fertilizer Daily, contrat de Tampa de novembre",
    "url": "https://www.fertilizerdaily.com/20261102-tampa-ammonia-november-2026/",
    "date": "2026-11-02"
   },
   {
    "n": 8,
    "nom": "Platts via Hellenic Shipping News, importations européennes d’ammoniac",
    "url": "https://www.hellenicshippingnews.com/europes-ammonia-imports-fall-in-q1-as-buyers-shun-us-product-under-cbam/",
    "date": "2026-04-17"
   },
   {
    "n": 9,
    "nom": "Hellenic Shipping News, ravitaillement en ammoniac vert",
    "url": "https://www.hellenicshippingnews.com/trelleborg-safety-link-technology-supports-world-first-commercial-green-ammonia-bunkering-2/",
    "date": "2026-12-16"
   }
  ]
 },
 "electricite": {
  "date": "2026-12-22",
  "essentiel": [
   "L’électricité se stocke peu et voyage par des lignes fixes : le risque est d’abord local, puis il se propage d’un pays à l’autre par les interconnexions.",
   "L’Europe entre dans l’hiver 2026-2027 avec beaucoup plus de solaire et de batteries, mais avec environ 28 % d’énergie en moins dans ses réservoirs hydrauliques qu’un an plus tôt.",
   "Début décembre 2026, un épisode sans vent a porté les prix de gros allemands au plus haut depuis la crise de 2022."
  ],
  "sections": [
   {
    "titre": "Qui tient l’offre",
    "paras": [
     {
      "t": "La France est le pilier exportateur de l’Europe : son solde net a atteint 92,3 TWh en 2025, un record, après 89 TWh en 2024. Ses principaux débouchés nets sont l’Italie (26,2 TWh), l’ensemble Allemagne-Belgique (23,1 TWh), la Grande-Bretagne (22,6 TWh) et la Suisse (20,1 TWh).",
      "s": [
       1
      ]
     },
     {
      "t": "Le matériel de réseau est l’autre dépendance. Les délais de livraison des grands transformateurs ont plus que doublé depuis 2019. L’acier électrique à grains orientés, qui forme leur noyau, est un point de blocage. Aux États-Unis, l’attente peut aller jusqu’à quatre ans.",
      "s": [
       2,
       3
      ]
     }
    ]
   },
   {
    "titre": "Où cela peut casser",
    "paras": [
     {
      "t": "L’absence simultanée de vent et de soleil est le premier point faible. Début décembre 2026, l’éolien est tombé à 4 % de la demande allemande, contre environ un tiers habituellement pendant les mois froids. Le gaz fixe alors le prix, et il coûtait plus du double de l’année précédente.",
      "s": [
       4,
       5
      ]
     },
     {
      "t": "Les réseaux eux-mêmes peuvent lâcher. La panne ibérique du 28 avril 2025 vient d’une cascade de déconnexions et d’un contrôle insuffisant de la tension : plus de 2,5 GW de production ont été perdus en moins d’une minute et demie.",
      "s": [
       6
      ]
     },
     {
      "t": "Les attaques sont une menace concrète. Le 29 décembre 2025, une cyberattaque a visé au moins 30 parcs éoliens et solaires polonais ainsi qu’une grande centrale de cogénération. La production a continué, mais les sites ont perdu le contrôle à distance. La Pologne l’attribue aux services russes (FSB).",
      "s": [
       7
      ]
     }
    ]
   },
   {
    "titre": "Ce qui a changé récemment",
    "paras": [
     {
      "t": "Le 7 décembre 2026, la fréquence du réseau européen est restée 27 minutes sous 49,95 hertz, la plus longue durée depuis 2013. La production solaire française s’était écartée de la prévision de près de 11 GW. Le prix des écarts a touché son plafond technique de 15 000 €/MWh.",
      "s": [
       5
      ]
     },
     {
      "t": "Pour l’hiver, l’association des gestionnaires de réseau ENTSO-E juge l’Europe prête dans l’ensemble. Elle compte 134 GW de renouvelables de plus qu’à l’hiver précédent et 38 GW de batteries. En face, les réservoirs ne contenaient que 114,5 TWh en novembre 2026, contre 159,7 TWh un an avant.",
      "s": [
       8,
       9
      ]
     },
     {
      "t": "La demande accélère : l’AIE prévoit une hausse mondiale de 3,6 % en 2026 et de 3,8 % en 2027, après 3 % en 2025. Au deuxième trimestre 2026, les prix de gros ont augmenté de plus de 30 % sur un an dans l’UE et au Japon, après la perte temporaire d’environ 20 % de l’offre mondiale de gaz naturel liquéfié.",
      "s": [
       10
      ]
     }
    ]
   },
   {
    "titre": "Qui est exposé",
    "paras": [
     {
      "t": "L’Ukraine est la plus fragile. L’AIE y juge des coupures probables cet hiver. Les importations de l’ensemble Ukraine-Moldavie sont plafonnées à 2 450 MW, ce qui ne suffit pas à combler le manque.",
      "s": [
       11
      ]
     },
     {
      "t": "Les systèmes isolés ou mal reliés viennent ensuite. Chypre n’a aucune liaison électrique avec ses voisins. L’Irlande et Malte présentent des risques, atténués par des réserves dédiées. Des risques résiduels existent en Finlande, dans l’est du Danemark et en Irlande du Nord.",
      "s": [
       8,
       9
      ]
     },
     {
      "t": "Pour un industriel, l’exposition dépend surtout de la part achetée au prix du jour et de la zone de prix. Les gros projets neufs dépendent aussi du raccordement : plus de 2 500 GW de projets attendent dans le monde.",
      "s": [
       4,
       12
      ]
     }
    ]
   }
  ],
  "scenarios": [
   {
    "titre": "Vague de froid sans vent",
    "declencheur": "Dix jours de froid et de vent faible sur l’Europe centrale, avec des stocks de gaz bas.",
    "effet": "Prix très élevés en soirée, importations disputées entre voisins, appels à réduire la consommation industrielle.",
    "horizon": "semaines"
   },
   {
    "titre": "Câble ou poste majeur hors service",
    "declencheur": "Une ancre, un sabotage ou un incendie met hors service une liaison entre deux pays déjà tendus.",
    "effet": "Écart de prix durable entre zones et réserves réduites, le temps d’une réparation qui peut durer des mois.",
    "horizon": "mois"
   },
   {
    "titre": "Retards de réseau",
    "declencheur": "Les transformateurs et raccordements arrivent plus tard que la demande des centres de données et des usines.",
    "effet": "Projets industriels repoussés et prix locaux plus hauts dans les zones saturées.",
    "horizon": "années"
   }
  ],
  "surveiller": [
   {
    "signal": "Prévisions de vent et de température à dix jours",
    "pourquoi": "Elles annoncent les pics de prix avant le marché de la veille."
   },
   {
    "signal": "Niveau des réservoirs alpins et nordiques",
    "pourquoi": "Ils sont la réserve pilotable de l’Europe, et ils partent bas cet hiver."
   },
   {
    "signal": "Stocks de gaz européens",
    "pourquoi": "Le gaz fixe souvent le prix de l’électricité quand le vent manque."
   },
   {
    "signal": "Disponibilité du parc nucléaire français",
    "pourquoi": "Le premier exportateur européen peut devenir un concurrent à l’achat."
   },
   {
    "signal": "Attaques contre le réseau ukrainien",
    "pourquoi": "Elles augmentent les besoins d’importation depuis l’Europe centrale."
   },
   {
    "signal": "Délais de livraison des transformateurs",
    "pourquoi": "Ils conditionnent la date réelle de tout nouveau raccordement."
   }
  ],
  "limites": "Les prix de gros changent d’heure en heure et ne disent pas ce que paie un client sous contrat. Le déficit réel de l’Ukraine n’est pas publié en détail. Nous n’avons pas trouvé de rapport officiel sur l’incident de fréquence de décembre.",
  "sources": [
   {
    "n": 1,
    "nom": "RTE, Bilan électrique 2025, échanges",
    "url": "https://analysesetdonnees.rte-france.com/en/annual-review-2025/trade",
    "date": "2026-02"
   },
   {
    "n": 2,
    "nom": "pv magazine, goulet d’étranglement du matériel de réseau",
    "url": "https://www.pv-magazine.com/2026/02/27/global-energy-transition-hits-a-hardware-bottleneck/",
    "date": "2026-02-27"
   },
   {
    "n": 3,
    "nom": "pv magazine USA, délais des transformateurs",
    "url": "https://pv-magazine-usa.com/2026/05/11/u-s-transformer-market-faces-severe-supply-constraints-as-lead-times-extend-to-four-years/",
    "date": "2026-05-11"
   },
   {
    "n": 4,
    "nom": "Energy Connects, prix extrêmes et vent faible en Europe",
    "url": "https://www.energyconnects.com/news/utilities/2026/december/europe-s-extreme-power-prices-to-last-into-next-week-on-low-wind/",
    "date": "2026-12-04"
   },
   {
    "n": 5,
    "nom": "Energy Connects, semaine de tension sur les marchés européens",
    "url": "https://energyconnects.com/news/utilities/2026/december/europe-s-turbulent-week-in-power-markets-is-a-warning-for-winter",
    "date": "2026-12-13"
   },
   {
    "n": 6,
    "nom": "pv magazine, rapport final d’ENTSO-E sur la panne ibérique",
    "url": "https://www.pv-magazine.com/2026/03/23/entso-e-report-finds-systemic-failures-behind-2025-iberian-blackout/",
    "date": "2026-03-23"
   },
   {
    "n": 7,
    "nom": "pv magazine, cyberattaque contre des parcs polonais",
    "url": "https://www.pv-magazine.com/2026/12/21/poland-names-russian-fsb-unit-behind-attacks-on-30-solar-and-wind-farms/",
    "date": "2026-12-21"
   },
   {
    "n": 8,
    "nom": "ENTSO-E, Winter Outlook 2026-2027",
    "url": "https://www.entsoe.eu/news/2026/11/13/entso-e-winter-outlook-2026-2027-europe-is-prepared-some-risks-remain-in-specific-areas/",
    "date": "2026-11-13"
   },
   {
    "n": 9,
    "nom": "IWR, chiffres du Winter Outlook d’ENTSO-E",
    "url": "https://www.renewable-energy-industry.com/countries/article-7770-europe-renewable-energy-grows-by-134-gw-battery-storage-more-than-doubled-entso-e-sees-high-security-of-supply-in-winter",
    "date": "2026-11-18"
   },
   {
    "n": 10,
    "nom": "AIE, Electricity Mid-Year Update 2026",
    "url": "https://www.iea.org/reports/electricity-mid-year-update-2026/executive-summary",
    "date": "2026-07-23"
   },
   {
    "n": 11,
    "nom": "AIE, Ukraine’s Energy Security 2026",
    "url": "https://www.iea.org/reports/ukraines-energy-security-2026/key-findings",
    "date": "2026-11-04"
   },
   {
    "n": 12,
    "nom": "AIE, Electricity 2026",
    "url": "https://www.iea.org/reports/electricity-2026/executive-summary",
    "date": "2026-02"
   }
  ]
 },
 "stockage": {
  "date": "2026-12-22",
  "essentiel": [
   "Le stockage par batteries dépend d’un seul pays à presque chaque étape : la Chine a produit plus de 80 % des cellules lithium-ion en 2025 et presque tous les matériaux de la chimie LFP (lithium-fer-phosphate).",
   "Les prix des batteries stationnaires sont repartis à la hausse en 2026 : + 23 %, à 89 $/kWh, selon BloombergNEF.",
   "Deux dates comptent dès janvier 2027 : la fin du remboursement de TVA chinois à l’export le 1er, et la fin de la pause sur les contrôles d’exportation chinois le 10."
  ],
  "sections": [
   {
    "titre": "Qui tient l’offre",
    "paras": [
     {
      "t": "La Chine détient plus de 80 % de la capacité mondiale de fabrication de cellules, qui dépassait 4 TWh par an fin 2025, et une part comparable de la production. La chimie LFP équipe plus de 90 % des systèmes de stockage, presque toujours avec des cellules venues de Chine.",
      "s": [
       1,
       2
      ]
     },
     {
      "t": "La concentration est plus forte encore en amont. La Chine représente 97 % de la production d’anodes. Les cathodes LFP et leurs précurseurs y sont presque entièrement fabriqués. Produire en Europe ou aux États-Unis coûte jusqu’à 50 % de plus.",
      "s": [
       1,
       2,
       3
      ]
     }
    ]
   },
   {
    "titre": "Où cela peut casser",
    "paras": [
     {
      "t": "Le maillon le plus sensible est le graphite d’anode. La Chine a annoncé en octobre 2025 des contrôles sur les cellules performantes, les matériaux de cathode et d’anode et les machines. Ils sont suspendus, mais seulement jusqu’au 10 janvier 2027. L’AIE estime qu’une rupture complète du commerce de graphite pour batteries exposerait plus de 300 Md$ de production annuelle hors de Chine.",
      "s": [
       4,
       5
      ]
     },
     {
      "t": "Un arrêt court suffirait à faire mal : un mois sans exportations chinoises de la filière batterie coûterait environ 17 Md$ aux usines de voitures électriques hors de Chine, dont plus de la moitié dans l’UE. Le stockage achète les mêmes matériaux.",
      "s": [
       6
      ]
     },
     {
      "t": "Le risque est aussi numérique. Le 6 décembre 2026, une cyberattaque a conduit LG Energy Solution, grand fournisseur non chinois, à arrêter ses 15 usines dans le monde. Toutes avaient redémarré le 9 décembre.",
      "s": [
       7
      ]
     }
    ]
   },
   {
    "titre": "Ce qui a changé récemment",
    "paras": [
     {
      "t": "Après une chute de 45 % en 2025, le prix moyen des batteries stationnaires a remonté de 23 % en 2026. La demande a tendu l’offre de certaines cellules LFP, et la Chine a réduit son avantage fiscal à l’export. BloombergNEF prévoit un repli du prix moyen des batteries, tous usages confondus, en 2027, sans certitude.",
      "s": [
       8
      ]
     },
     {
      "t": "Le remboursement de TVA chinois est passé de 9 % à 6 % en avril 2026 et doit disparaître au 1er janvier 2027. Une taxe chinoise de 2 % sur les batteries lithium-ion s’applique depuis septembre 2026.",
      "s": [
       9,
       10
      ]
     },
     {
      "t": "Les États-Unis ont ouvert le 3 novembre 2026 une enquête de sécurité nationale sur les batteries importées. Le cabinet Intertek CEA évalue à 64 % la probabilité de nouvelles barrières, avec une entrée en vigueur au plus tôt en avril 2027.",
      "s": [
       11
      ]
     }
    ]
   },
   {
    "titre": "Qui est exposé",
    "paras": [
     {
      "t": "L’Europe achète moins cher qu’en Amérique du Nord (130 $/kWh contre 145 $/kWh en moyenne en 2026, tous usages), mais au prix d’une forte dépendance aux batteries chinoises. La Commission chiffre aussi à 60 % la dépendance de l’UE pour les onduleurs de batteries, et veut écarter les fournisseurs jugés à haut risque des projets qu’elle finance.",
      "s": [
       8,
       12
      ]
     },
     {
      "t": "Les plus exposés sont les développeurs qui ont signé un prix de vente d’électricité ou de capacité avant d’avoir sécurisé leurs cellules. Viennent ensuite les intégrateurs qui dépendent d’un seul fabricant, et les projets américains tenus de limiter le contenu chinois.",
      "s": [
       8,
       11
      ]
     }
    ]
   }
  ],
  "scenarios": [
   {
    "titre": "Retour des contrôles chinois",
    "declencheur": "La pause n’est pas prolongée après le 10 janvier 2027.",
    "effet": "Licences obligatoires, délais allongés pour les anodes, les cathodes et les machines ; les usines occidentales de cellules sont touchées avant les acheteurs de systèmes complets.",
    "horizon": "semaines"
   },
   {
    "titre": "Barrière américaine sur les batteries",
    "declencheur": "L’enquête américaine aboutit à un droit de 25 % ou à un prix minimal d’importation.",
    "effet": "Ruée sur les livraisons avant la date d’effet, puis hausse des coûts aux États-Unis et volumes redirigés vers l’Europe.",
    "horizon": "mois"
   },
   {
    "titre": "Contagion de la surcapacité",
    "declencheur": "Des fabricants chinois du solaire se déplacent vers le stockage et cassent les prix.",
    "effet": "Coûts plus bas pour les acheteurs, mais faillites et garanties fragiles chez les fournisseurs les plus faibles.",
    "horizon": "années"
   }
  ],
  "surveiller": [
   {
    "signal": "Décision de Pékin autour du 10 janvier 2027",
    "pourquoi": "Elle dira si les matériaux de batterie repassent sous licence."
   },
   {
    "signal": "Prix des cellules LFP après le 1er janvier 2027",
    "pourquoi": "Il montrera qui absorbe la fin du remboursement de TVA."
   },
   {
    "signal": "Prix du carbonate de lithium",
    "pourquoi": "C’est une matière commune à toutes les cellules lithium-ion. InfoLink prévoyait en août un léger surplus en 2027."
   },
   {
    "signal": "Enquête américaine sur les batteries",
    "pourquoi": "Les commentaires sont reçus jusqu’au 6 janvier 2027 ; une décision déplacerait les flux mondiaux."
   },
   {
    "signal": "Règles européennes sur les onduleurs",
    "pourquoi": "Elles peuvent rendre un système chinois inéligible aux financements de l’UE."
   }
  ],
  "limites": "Les parts chinoises varient selon que l’on mesure la capacité, la production ou les livraisons. Les prix moyens cachent de forts écarts selon la taille du projet, la durée de stockage et le pays.",
  "sources": [
   {
    "n": 1,
    "nom": "AIE, Global EV Outlook 2026, batteries",
    "url": "https://www.iea.org/reports/global-ev-outlook-2026/electric-vehicle-batteries",
    "date": "2026-05-20"
   },
   {
    "n": 2,
    "nom": "AIE, marchés des batteries et risques d’approvisionnement",
    "url": "https://iea.org/commentaries/global-battery-markets-are-growing-strongly-and-so-are-the-supply-risks",
    "date": "2026-02-13"
   },
   {
    "n": 3,
    "nom": "pv magazine Australia, chiffres de l’AIE (ETP 2026)",
    "url": "https://www.pv-magazine-australia.com/2026/03/27/chinas-clean-tech-manufacturing-dominance-a-supply-chain-risk-report/",
    "date": "2026-03-27"
   },
   {
    "n": 4,
    "nom": "Thomson Reuters, prolongation de la pause chinoise",
    "url": "https://www.thomsonreuters.com/en-us/help/onesource-global-trade/regulatory-insights/2026/november-9th/china-extends-rare-earth-export-controls-2027",
    "date": "2026-11-09"
   },
   {
    "n": 5,
    "nom": "AIE, Global Critical Minerals Outlook 2026",
    "url": "https://www.iea.org/reports/global-critical-minerals-outlook-2026/executive-summary",
    "date": "2026-07-16"
   },
   {
    "n": 6,
    "nom": "AIE, chaînes d’approvisionnement des technologies de l’énergie",
    "url": "https://www.iea.org/news/strengthening-supply-chains-can-improve-resilience-and-reduce-economic-security-risks-for-key-energy-technologies",
    "date": "2026-03-26"
   },
   {
    "n": 7,
    "nom": "Korea Times, redémarrage des usines LG Energy Solution",
    "url": "https://koreatimes.co.kr/southkorea/20261210/lg-energys-battery-plants-all-back-online-after-cyberattack",
    "date": "2026-12-10"
   },
   {
    "n": 8,
    "nom": "pv magazine USA, enquête de prix BloombergNEF 2026",
    "url": "https://pv-magazine-usa.com/2026/12/07/battery-pack-prices-rise-5-to-117-kwh-in-2026-as-storage-costs-increase/",
    "date": "2026-12-07"
   },
   {
    "n": 9,
    "nom": "PV Tech, fin des remboursements de TVA chinois",
    "url": "https://www.pv-tech.org/chinas-ministry-of-finance-to-remove-export-tax-rebates-for-solar-pv-products-in-april-2026/",
    "date": "2026-01-09"
   },
   {
    "n": 10,
    "nom": "Down To Earth, prix du lithium et taxe chinoise (InfoLink)",
    "url": "https://www.downtoearth.org.in/amp/story/energy/lithium-carbonate-prices-fall-103-energy-storage-cells-extend-decline-as-market-eyes-2027-surplus",
    "date": "2026-08-25"
   },
   {
    "n": 11,
    "nom": "pv magazine, enquête américaine sur les batteries",
    "url": "https://www.pv-magazine.com/2026/12/21/intertek-cea-sees-64-chance-of-us-section-232-curbs-on-battery-imports/",
    "date": "2026-12-21"
   },
   {
    "n": 12,
    "nom": "pv magazine, plan européen sur les onduleurs",
    "url": "https://www.pv-magazine.com/2026/12/10/eu-targets-solar-inverters-in-push-to-cut-high-risk-dependencies/",
    "date": "2026-12-10"
   }
  ]
 }
};
