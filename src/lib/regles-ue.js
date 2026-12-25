/* Produit « Mes obligations » : les règles, leurs seuils, leurs dates et leurs sources officielles.
   Tout ce qui est juridique est ici, et seulement ici ; les calculs sont dans lib/obligations.js.
   Chaque seuil et chaque date ont été relus dans le texte officiel le jour indiqué par « verifie ». À revoir à chaque changement de loi.
   Le champ « src » porte les adresses ; « incertain » s'affiche à l'écran quand un point n'a pas pu être vérifié ou peut encore changer. */

export const VERIFIE = "2026-12-25";
/* États membres de l'Union européenne */
export const UE = "AUT BEL BGR CYP CZE DEU DNK ESP EST FIN FRA GRC HRV HUN IRL ITA LTU LUX LVA MLT NLD POL PRT ROU SVK SVN SWE".split(" ");

/* Seuils : employés par lib/obligations.js, cités dans les critères ci-dessous */
export const SEUILS = {
  csddd: { salaries: 5000, ca: 1500 },            // directive 2024/1760, art. 2, modifiée par 2026/470 ; « plus de »
  csrd: { salaries: 1000, ca: 450, filiale: 200, vague1: 500 },   // directive 2013/34, art. 19 bis et 40 bis, modifiée par 2026/470 ; « plus de »
  cbam: { tonnes: 50 },                           // règlement 2023/956, art. 2 bis et annexe VII, ajoutés par 2025/2083 ; exemption jusqu'à 50 t incluses
  crma: { salaries: 500, ca: 150 },               // règlement 2024/1252, art. 2, point 29 ; « plus de »
  batteries: { actuel: 40, futur: 200 },          // règlement 2023/1542, art. 47 ; futur : PE-CONS 49/1/26, signé le 16 décembre 2026 ; exempté si « moins de »
  lksg: { salaries: 1000 },                       // LkSG, § 1 ; « au moins », salariés en Allemagne
  france: { france: 5000, monde: 10000 },         // loi 2017-399 ; « au moins »
  petite: { salaries: 50, ca: 10 }, moyenne: { salaries: 250, ca: 50 }   // directive 2013/34, art. 3 (le total du bilan, troisième critère, n'est pas demandé)
};

export const STATUTS = { vigueur: "En vigueur", adopte: "Adopté, pas encore applicable", discussion: "En discussion" };

export const REGLES = [
  { id: "cbam", nom: "Carbone aux frontières (CBAM)", sujet: "Payer le carbone contenu dans l’acier, l’aluminium, le ciment, les engrais, l’hydrogène et l’électricité importés.", statut: "vigueur", date: "2026-01-01",
    critere: "Importer dans l’Union plus de 50 tonnes par an, au total, d’acier, d’aluminium, d’engrais et de ciment. Pour l’hydrogène et l’électricité, il n’y a pas de seuil.",
    dateTexte: "Obligation de payer depuis le 1er janvier 2026. Première déclaration, pour les importations de 2026, au plus tard le 30 septembre 2027.",
    autorite: "Commission européenne et autorité nationale chargée du CBAM",
    sources: [{ nom: "Règlement 2023/956", src: "https://eur-lex.europa.eu/eli/reg/2023/956/oj" }, { nom: "Règlement 2025/2083, qui fixe le seuil de 50 tonnes", src: "https://eur-lex.europa.eu/eli/reg/2025/2083/oj" }, { nom: "Page de la Commission", src: "https://taxation-customs.ec.europa.eu/carbon-border-adjustment-mechanism_en" }],
    faire: [
      { t: "Obtenir le statut de déclarant CBAM autorisé avant de dépasser 50 tonnes dans l’année.", preuve: "Numéro d’autorisation" },
      { t: "Demander à chaque fournisseur ses émissions réelles, vérifiées par un organisme accrédité.", preuve: "Rapport d’émissions vérifié" },
      { t: "Acheter les certificats, en vente à partir du 1er février 2027, puis déposer la déclaration des importations de 2026.", quand: "2027-09-30", preuve: "Déclaration déposée et certificats restitués" }],
    limite: "Les biens originaires d’Islande, du Liechtenstein, de Norvège et de Suisse ne sont pas concernés.",
    incertain: "Un accord politique du 30 novembre 2026 ajoute 417 produits riches en acier ou en aluminium à partir du 1er janvier 2028. Il n’est pas encore adopté définitivement.", plus: { nom: "Communiqué de la Commission du 1er décembre 2026", src: "https://ec.europa.eu/commission/presscorner/detail/en/ip_26_2634" } },
  { id: "eudr", nom: "Déforestation (EUDR)", sujet: "Prouver que sept matières premières, et leurs dérivés, ne viennent pas de terres déboisées après 2020.", statut: "adopte", date: "2026-12-30",
    critere: "Mettre sur le marché de l’Union, ou en exporter, des produits issus de sept matières : bovins, cacao, café, palmier à huile, caoutchouc, soja et bois.",
    dateTexte: "30 décembre 2026 pour les moyennes et grandes entreprises. 30 juin 2027 pour les petites et les micro-entreprises, sauf pour le bois déjà couvert par l’ancien règlement.",
    autorite: "Autorité nationale compétente, et système d’information de la Commission",
    sources: [{ nom: "Règlement 2023/1115", src: "https://eur-lex.europa.eu/eli/reg/2023/1115/oj" }, { nom: "Règlement 2025/2650, qui fixe les nouvelles dates", src: "https://eur-lex.europa.eu/eli/reg/2025/2650/oj" }, { nom: "Page de la Commission", src: "https://green-forum.ec.europa.eu/nature-and-biodiversity/deforestation-regulation-implementation_en" }],
    faire: [
      { t: "Lister les produits concernés et demander aux fournisseurs la position géographique des parcelles.", preuve: "Coordonnées des parcelles" },
      { t: "Évaluer le risque de chaque origine, puis le réduire s’il n’est pas négligeable.", preuve: "Évaluation du risque datée" },
      { t: "Déposer une déclaration dans le système européen avant la mise en vente ou l’exportation.", preuve: "Numéro de référence de la déclaration" }],
    limite: "Les micro et petits producteurs qui vendent leurs propres produits font une déclaration simplifiée, une seule fois.",
    incertain: "Des produits ajoutés à la liste en juillet 2026 ne seront concernés qu’à partir du 30 décembre 2027. La taille de l’entreprise dépend aussi du total du bilan, qui n’est pas demandé ici." },
  { id: "travail", nom: "Interdiction du travail forcé", sujet: "Aucun produit issu du travail forcé ne pourra être vendu dans l’Union ni en être exporté.", statut: "adopte", date: "2027-12-14",
    critere: "Vendre un produit dans l’Union, ou l’exporter depuis l’Union. Toutes les tailles d’entreprise et tous les produits sont concernés ; les services ne le sont pas.",
    dateTexte: "14 décembre 2027.",
    autorite: "Commission européenne pour les cas hors de l’Union, autorité nationale pour les autres",
    sources: [{ nom: "Règlement 2024/3015", src: "https://eur-lex.europa.eu/eli/reg/2024/3015/oj" }, { nom: "Portail de la Commission et lignes directrices", src: "https://single-market-economy.ec.europa.eu/single-market/goods/forced-labour-regulation_en" }],
    faire: [
      { t: "Repérer les produits et les pays où le travail forcé est documenté.", quand: "2027-12-14", preuve: "Liste des produits examinés" },
      { t: "Demander aux fournisseurs concernés des preuves sur le recrutement, les salaires et la sous-traitance.", quand: "2027-12-14", preuve: "Réponses des fournisseurs" },
      { t: "Garder un dossier par produit, pour répondre vite à une enquête.", quand: "2027-12-14", preuve: "Dossier par produit" }],
    limite: "Le règlement ne crée ni audit ni rapport obligatoire. Il interdit le produit : une enquête peut imposer son retrait.",
    incertain: "La base publique des produits et des régions à risque est annoncée par la Commission. Son contenu n’a pas pu être vérifié." },
  { id: "batteries", nom: "Batteries : devoir de vigilance", sujet: "Vérifier l’origine du cobalt, du graphite naturel, du lithium et du nickel des batteries vendues.", statut: "adopte", date: "2027-08-18",
    critere: "Mettre des batteries sur le marché de l’Union, avec un chiffre d’affaires, groupe compris, d’au moins 40 M€ dans le texte publié, et d’au moins 200 M€ dans le texte signé le 16 décembre 2026.",
    dateTexte: "18 août 2027, au lieu du 18 août 2025.",
    autorite: "Autorité nationale de surveillance du marché, avec un organisme notifié pour la vérification",
    sources: [{ nom: "Règlement 2023/1542, articles 47 à 52", src: "https://eur-lex.europa.eu/eli/reg/2023/1542/oj" }, { nom: "Règlement 2025/1561, qui reporte la date", src: "https://eur-lex.europa.eu/eli/reg/2025/1561/oj" }, { nom: "Texte signé qui relève le seuil (PE-CONS 49/1/26)", src: "https://data.consilium.europa.eu/doc/document/PE-49-2026-REV-1/en/pdf" }],
    faire: [
      { t: "Écrire une politique d’achat pour ces quatre matières et la communiquer aux fournisseurs.", quand: "2027-08-18", preuve: "Politique signée" },
      { t: "Retracer la chaîne jusqu’à la mine et faire vérifier le dispositif par un organisme notifié.", quand: "2027-08-18", preuve: "Rapport de vérification" },
      { t: "Publier un rapport sur cette politique.", quand: "2028-08-18", preuve: "Adresse du rapport publié" }],
    limite: "Les batteries réemployées ou remises à neuf, déjà vendues une première fois, ne sont pas concernées.",
    incertain: "Le seuil de 200 M€ et la date du premier rapport viennent d’un texte signé, dont la publication au Journal officiel n’était pas visible le 25 décembre 2026." },
  { id: "conflit", nom: "Minerais de conflit", sujet: "Vérifier l’origine de l’étain, du tantale, du tungstène et de l’or importés.", statut: "vigueur", date: "2021-01-01",
    critere: "Importer dans l’Union des minerais ou des métaux bruts d’étain, de tantale, de tungstène ou d’or au-delà d’un volume annuel fixé pour chaque produit.",
    dateTexte: "1er janvier 2021.",
    autorite: "Autorité nationale compétente, qui contrôle après l’importation",
    sources: [{ nom: "Règlement 2017/821, volumes en annexe I", src: "https://eur-lex.europa.eu/eli/reg/2017/821/2020-11-19" }, { nom: "Page de la Commission", src: "https://policy.trade.ec.europa.eu/development-and-sustainability/conflict-minerals-regulation_en" }],
    faire: [
      { t: "Adopter une politique d’achat conforme au guide de l’OCDE et l’inscrire dans les contrats.", preuve: "Politique et clause de contrat" },
      { t: "Identifier les fonderies et les affineries de la chaîne, et le pays d’origine du minerai.", preuve: "Liste des fonderies et affineries" },
      { t: "Faire auditer le dispositif par un tiers et publier un rapport chaque année.", preuve: "Rapport d’audit et rapport annuel" }],
    limite: "Les métaux recyclés sont exclus. Un produit fini qui contient ces métaux n’est pas visé.",
    incertain: null },
  { id: "crma", nom: "Matières stratégiques : étude de risque", sujet: "Étudier au moins tous les trois ans les risques d’approvisionnement en matières premières stratégiques.", statut: "vigueur", date: "2024-05-23",
    critere: "Avoir plus de 500 salariés et plus de 150 M€ de chiffre d’affaires mondial, et utiliser des matières stratégiques pour fabriquer des technologies listées : batteries, éoliennes, moteurs électriques, avions, puces avancées, robots, etc. L’État doit vous identifier.",
    dateTexte: "Les États devaient identifier les entreprises concernées au plus tard le 24 mai 2025.",
    autorite: "État où l’entreprise travaille, et Comité européen des matières premières critiques",
    sources: [{ nom: "Règlement 2024/1252, article 24", src: "https://eur-lex.europa.eu/eli/reg/2024/1252/oj" }, { nom: "Page de la Commission", src: "https://single-market-economy.ec.europa.eu/sectors/raw-materials/areas-specific-interest/critical-raw-materials/critical-raw-materials-act_en" }],
    faire: [
      { t: "Cartographier les pays où vos matières stratégiques sont extraites, transformées ou recyclées.", preuve: "Carte des origines" },
      { t: "Analyser ce qui peut couper l’approvisionnement et mesurer vos points faibles.", preuve: "Étude de risque datée" },
      { t: "Réduire les points faibles importants et présenter le résultat à la direction.", preuve: "Compte rendu de direction" }],
    limite: "L’étude se fait avec les informations disponibles : si un fournisseur ne répond pas, les données publiques suffisent.",
    incertain: "Une révision de cet article est en négociation. Le Parlement a voté sa position le 20 octobre 2026 ; aucun texte final n’est publié.", plus: { nom: "Suivi de la procédure au Parlement", src: "https://oeil.europarl.europa.eu/oeil/en/procedure-file?reference=2025/0385(COD)" } },
  { id: "csrd", nom: "Rapport de durabilité (CSRD)", sujet: "Publier chaque année un rapport vérifié sur l’environnement, les salariés et la chaîne d’approvisionnement.", statut: "adopte", date: "2027-01-01",
    critere: "Dépasser à la fois 1 000 salariés et 450 M€ de chiffre d’affaires net, pour l’entreprise ou le groupe. Hors de l’Union : plus de 450 M€ réalisés dans l’Union, avec une filiale ou une succursale de plus de 200 M€.",
    dateTexte: "Exercices ouverts à partir du 1er janvier 2027, donc premier rapport en 2028. Pour les groupes hors de l’Union : exercices ouverts à partir du 1er janvier 2028.",
    autorite: "Commissaire aux comptes ou organisme agréé, et autorité de marché pour les sociétés cotées",
    sources: [{ nom: "Directive 2026/470, qui relève les seuils", src: "https://eur-lex.europa.eu/eli/dir/2026/470/oj" }, { nom: "Directive 2022/2464", src: "https://eur-lex.europa.eu/eli/dir/2022/2464/oj" }],
    faire: [
      { t: "Choisir les sujets importants pour vos activités et votre chaîne d’approvisionnement.", preuve: "Analyse des sujets importants" },
      { t: "Collecter les données de l’exercice avec les normes européennes.", preuve: "Tableau des données" },
      { t: "Faire vérifier le rapport et le publier avec le rapport de gestion.", preuve: "Rapport publié et avis du vérificateur" }],
    limite: "Une entreprise de 1 000 salariés au plus peut refuser à ses clients les informations qui dépassent la norme volontaire européenne.",
    incertain: "Chaque État doit adapter sa loi au plus tard le 19 mars 2027. Le droit national en vigueur n’a pas été vérifié pays par pays." },
  { id: "csddd", nom: "Devoir de vigilance européen (CSDDD)", sujet: "Prévenir et corriger les atteintes graves aux personnes et à l’environnement, chez soi et chez ses partenaires.", statut: "adopte", date: "2029-07-26",
    critere: "Dépasser à la fois 5 000 salariés et 1,5 milliard d’euros de chiffre d’affaires mondial. Hors de l’Union : plus de 1,5 milliard d’euros réalisés dans l’Union, quel que soit le nombre de salariés.",
    dateTexte: "26 juillet 2029 pour toutes les entreprises concernées. Bilan public pour les exercices ouverts à partir du 1er janvier 2030.",
    autorite: "Autorité désignée par chaque État, au plus tard le 26 juillet 2028",
    sources: [{ nom: "Directive 2024/1760", src: "https://eur-lex.europa.eu/eli/dir/2024/1760/oj" }, { nom: "Directive 2026/470, qui relève les seuils et reporte la date", src: "https://eur-lex.europa.eu/eli/dir/2026/470/oj" }],
    faire: [
      { t: "Repérer les activités et les partenaires où un dommage grave est le plus probable.", quand: "2029-07-26", preuve: "Cartographie des risques" },
      { t: "Prévoir les mesures de prévention, les clauses de contrat et un moyen de recevoir les plaintes.", quand: "2029-07-26", preuve: "Plan d’action et procédure de plainte" },
      { t: "Préparer le bilan public annuel, pour les exercices ouverts à partir de 2030.", quand: "2030-01-01", preuve: "Modèle de bilan" }],
    limite: "Les groupes de franchise ou de licence ont des seuils plus bas : plus de 75 M€ de redevances et plus de 275 M€ de chiffre d’affaires. Ce cas n’est pas calculé ici.",
    incertain: "Les lois nationales ne sont pas encore connues : les États ont jusqu’au 26 juillet 2028 pour les adopter." },
  { id: "lksg", nom: "Loi allemande sur les chaînes d’approvisionnement (LkSG)", sujet: "Surveiller les droits humains et certains risques d’environnement chez soi et chez ses fournisseurs directs.", statut: "vigueur", date: "2023-01-01",
    critere: "Avoir son siège ou une succursale en Allemagne, et y employer au moins 1 000 salariés.",
    dateTexte: "1er janvier 2023 ; seuil de 1 000 salariés depuis le 1er janvier 2024.",
    autorite: "Office fédéral BAFA",
    sources: [{ nom: "Loi LkSG, article 1", src: "https://www.gesetze-im-internet.de/lksg/__1.html" }, { nom: "Page du BAFA", src: "https://www.bafa.de/DE/Lieferketten/lieferketten_node.html" }],
    faire: [
      { t: "Nommer un responsable et faire une analyse de risque chaque année.", preuve: "Analyse de risque de l’année" },
      { t: "Prévenir et corriger les atteintes, et ouvrir un moyen de recevoir les plaintes.", preuve: "Procédure de plainte" },
      { t: "Documenter ce qui est fait et garder ces documents sept ans.", preuve: "Dossier daté" }],
    limite: "Dans un groupe, les salariés en Allemagne de toutes les sociétés comptent pour la société mère.",
    incertain: "Un projet de loi veut supprimer le rapport annuel. Le BAFA ne contrôle déjà plus ces rapports, mais aucune adoption n’a été trouvée au 25 décembre 2026.", plus: { nom: "Projet de loi au Bundestag", src: "https://www.bundestag.de/dokumente/textarchiv/2026/kw03-de-lieferketten-1136308" } },
  { id: "france", nom: "Loi française sur le devoir de vigilance", sujet: "Établir, appliquer et publier un plan de vigilance sur ses filiales, sous-traitants et fournisseurs.", statut: "vigueur", date: "2017-03-28",
    critere: "Être une société dont le siège est en France, avec au moins 5 000 salariés en France ou au moins 10 000 dans le monde, filiales comprises, à la fin de deux exercices de suite.",
    dateTexte: "Loi du 27 mars 2017.",
    autorite: "Tribunal judiciaire de Paris",
    sources: [{ nom: "Texte de loi adopté par l’Assemblée nationale", src: "https://www.assemblee-nationale.fr/14/ta/ta0924.asp" }, { nom: "Code de commerce sur Légifrance", src: "https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000005634379/" }],
    faire: [
      { t: "Cartographier les risques et évaluer régulièrement filiales, sous-traitants et fournisseurs.", preuve: "Cartographie des risques" },
      { t: "Créer un moyen d’alerte avec les syndicats et suivre les mesures prises.", preuve: "Procédure d’alerte" },
      { t: "Publier le plan et le compte rendu de son application dans le rapport de gestion.", preuve: "Plan publié" }],
    limite: "Une filiale est dispensée si la société qui la contrôle applique déjà un plan qui la couvre.",
    incertain: "Les seuils ont été lus dans le texte voté en 2017. Légifrance refuse les visites automatiques : vérifiez l’article L. 225-102-1 du code de commerce, dans sa version en vigueur." }
];
export const regle = id => REGLES.find(r => r.id === id);

/* ---------- Produits surveillés ---------- */
/* Les sept matières du règlement déforestation et les quatre métaux des minerais de conflit.
   « motif » : reconnaît le bien dans la liste américaine du travail des enfants ou forcé (noms anglais, assets/data/travail.js). */
export const PRODUITS = [
  { id: "bovins", nom: "Bovins, viande et cuir", foret: true, motif: /cattle|beef|bovine|leather/i },
  { id: "cacao", nom: "Cacao et chocolat", foret: true, motif: /cocoa|chocolate/i },
  { id: "cafe", nom: "Café", foret: true, motif: /coffee/i },
  { id: "palme", nom: "Huile de palme", foret: true, motif: /palm(?! thatch)/i },
  { id: "caoutchouc", nom: "Caoutchouc naturel", foret: true, motif: /^rubber(?! glove)/i },
  { id: "soja", nom: "Soja", foret: true, motif: /soy/i },
  { id: "bois", nom: "Bois, papier et meubles", foret: true, motif: /timber|lumber|wood|teak|charcoal|^furniture$/i },
  { id: "etain", nom: "Étain", metal: true, motif: /^tin\b/i },
  { id: "tantale", nom: "Tantale", metal: true, motif: /tantal|coltan/i },
  { id: "tungstene", nom: "Tungstène", metal: true, motif: /tungsten|wolfram/i },
  { id: "or", nom: "Or", metal: true, motif: /^gold\b/i }
];
/* Pays dont une partie au moins figurait sur la liste indicative des zones de conflit ou à haut risque (CAHRA), d'après le rapport
   de la Commission COM(2024) 415 (tableau 1 et études par pays). Ce n'est pas la liste complète : cahraslist.net refuse la lecture automatique de ses données. */
export const CONFLIT = {
  zones: "AFG BDI BFA COD COL EGY IND MMR NGA PAK PHL SSD TUR UKR VEN ZWE".split(" "), transit: "RWA ARE".split(" "), annee: 2024,
  source: { nom: "Rapport de la Commission COM(2024) 415", src: "https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:52024DC0415" }, liste: { nom: "Liste indicative à jour (CAHRA)", src: "https://www.cahraslist.net/cahras" }
};
/* Volumes annuels du règlement 2017/821, annexe I (version du 19 novembre 2020), en kilogrammes : les plus courants */
export const VOLUMES = [["Minerai d’étain", 5000], ["Étain brut", 100000], ["Minerai de tantale ou de niobium", 100000], ["Tantale brut et poudres", 2500], ["Minerai de tungstène", 250000], ["Tungstène en poudre", 2500], ["Minerai d’or", 4000000], ["Or brut ou semi-ouvré", 100]];

/* ---------- Carbone aux frontières ---------- */
/* prix officiels : assets/data/cbam.js (scripts/collect_cbam.py), lus à l'affichage ; le nombre écrit ici ne sert que si ce fichier manque.
   Les importations de 2026 suivent le dernier prix trimestriel ; « hebdo » est le dernier prix hebdomadaire, publié à partir de 2027. */
/* global CBAM */
export function prixCbam() {
  const c = typeof CBAM !== "undefined" ? CBAM : null, p = c?.prix || [], t = p.filter(x => x.a === 2026).at(-1) || { a: 2026, t: 3, publie: "2026-10-05", v: 82.32 };
  return { ...t, hebdo: p.filter(x => !x.t).at(-1) || null, attendu: c?.attendu || null, src: c?.url || "https://taxation-customs.ec.europa.eu/carbon-border-adjustment-mechanism/price-cbam-certificates_en" };
}
export const ANNEES = [2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034];
/* Part des quotas gratuits conservée : directive 2003/87, art. 10 bis, par. 1 bis ; proposition : COM de juillet 2026 (Conseil, ST 12073/26), non adoptée */
export const GRATUIT = { vigueur: [97.5, 95, 90, 77.5, 51.5, 39, 26.5, 14, 0], proposition: [97.5, 95, 91.5, 81, 59, 48, 37.5, 27, 15] };
/* Majoration des valeurs par défaut : règlement 2025/2621, annexe I */
export const MAJORATION = { general: [10, 20, 30], engrais: [1, 1, 1] };
/* ref : référence de quotas gratuits par tonne, règlement 2025/2620, colonne B, selon la filière :
   C haut-fourneau, E acier de recyclage, K aluminium primaire, L aluminium recyclé, « autre » quand la filière ne compte pas */
export const BIENS = [
  { id: "clinker", nom: "Clinker gris", famille: "Ciment", nc: "2523 10 00", ref: { autre: 0.666 } },
  { id: "ciment", nom: "Ciment Portland gris", famille: "Ciment", nc: "2523 29 00", ref: { autre: 0.666 } },
  { id: "nitrique", nom: "Acide nitrique", famille: "Engrais", nc: "2808 00 00", ref: { autre: 0.582 } },
  { id: "ammoniac", nom: "Ammoniac", famille: "Engrais", nc: "2814 10 00", ref: { autre: 1.522 } },
  { id: "uree", nom: "Urée", famille: "Engrais", nc: "3102 10 19", ref: { autre: 0.902 } },
  { id: "nitrate", nom: "Nitrate d’ammonium", famille: "Engrais", nc: "3102 30 90", ref: { autre: 0.767 } },
  { id: "dap", nom: "Phosphate d’ammonium (DAP)", famille: "Engrais", nc: "3105 30 00", ref: { autre: 0.339 } },
  { id: "hydrogene", nom: "Hydrogène", famille: "Hydrogène et électricité", nc: "2804 10 00", horsSeuil: true, ref: { autre: 5.089 } },
  { id: "minerai", nom: "Minerai de fer aggloméré", famille: "Fer et acier", nc: "2601 12 00", ref: { autre: 0.086 } },
  { id: "fonte", nom: "Fonte brute", famille: "Fer et acier", nc: "7201", ref: { autre: 1.21 } },
  { id: "chaud", nom: "Tôles d’acier laminées à chaud", famille: "Fer et acier", nc: "7208", ref: { C: 1.37, E: 0.072 } },
  { id: "froid", nom: "Tôles d’acier laminées à froid", famille: "Fer et acier", nc: "7209", ref: { C: 1.458, E: 0.108 } },
  { id: "revetu", nom: "Tôles d’acier revêtues ou galvanisées", famille: "Fer et acier", nc: "7210", ref: { C: 1.491, E: 0.141 } },
  { id: "barres", nom: "Fil machine et barres d’acier", famille: "Fer et acier", nc: "7213", ref: { C: 1.364, E: 0.066 } },
  { id: "poutrelles", nom: "Poutrelles et profilés d’acier", famille: "Fer et acier", nc: "7216", ref: { C: 1.364, E: 0.066 } },
  { id: "inox", nom: "Tôles d’acier inoxydable", famille: "Fer et acier", nc: "7219 33", ref: { autre: 1.23 } },
  { id: "tubes", nom: "Tubes d’acier soudés", famille: "Fer et acier", nc: "7306 30 80", ref: { C: 1.491, E: 0.141 } },
  { id: "structures", nom: "Constructions et charpentes d’acier", famille: "Fer et acier", nc: "7308", ref: { C: 1.491, E: 0.141 } },
  { id: "vis", nom: "Vis et boulons d’acier", famille: "Fer et acier", nc: "7318 15", ref: { C: 1.364, E: 0.066 } },
  { id: "alu", nom: "Aluminium brut", famille: "Aluminium", nc: "7601", ref: { K: 1.423, L: 0.091 } },
  { id: "toles", nom: "Tôles d’aluminium", famille: "Aluminium", nc: "7606", ref: { K: 1.485, L: 0.148 } },
  { id: "profiles", nom: "Profilés d’aluminium", famille: "Aluminium", nc: "7604 21 00", ref: { K: 1.493, L: 0.152 } },
  { id: "electricite", nom: "Électricité", famille: "Hydrogène et électricité", nc: "2716 00 00", horsSeuil: true, mwh: true, ref: { autre: 0 } }
];
export const EXEMPTES = [...UE, ..."ISL LIE NOR CHE".split(" ")];
export const SOURCES_CARBONE = [
  { nom: "Valeurs par défaut : règlement 2025/2621, corrigé par 2026/1740", src: "https://eur-lex.europa.eu/eli/reg_impl/2026/1740/oj" },
  { nom: "Référence des quotas gratuits : règlement 2025/2620", src: "https://eur-lex.europa.eu/eli/reg_impl/2025/2620/oj" },
  { nom: "Prix des certificats publié par la Commission", src: "https://taxation-customs.ec.europa.eu/carbon-border-adjustment-mechanism/price-cbam-certificates_en" },
  { nom: "Baisse des quotas gratuits : directive 2003/87, article 10 bis", src: "https://eur-lex.europa.eu/eli/dir/2003/87/2024-03-01" }
];
/* Émissions par défaut, avant majoration, en tonnes de CO2 par tonne : PAYS:valeurs dans l'ordre de BIENS (sans l'électricité):filières.
   Tiré du fichier Excel de la Commission du 10 août 2026 (règlement 2026/1740). Vide : la ligne XXX « autres pays » s'applique.
   L'électricité n'y est pas : ses valeurs viennent de l'AIE, sous une licence qui interdit tout usage commercial. */
export const DEFAUTS = { d: "AGO:1.26,1.27,,,,,,10.82,,,,,,,,,,,,,,:A|ALB:0.87,0.93,2.76,,1.42,2.62,0.55,14.03,,,,,,,,,,,,,,:A|ARE:0.86,0.9,,,,,,10.82,,,,,,,,,,,,1.87,2.66,2.22:A------------------KKK|ARG:0.9,0.92,1.93,2.36,1.6,2.04,0.57,10.82,0.2,2.3,2.59,2.68,2.68,2.47,2.47,3.52,2.68,3.01,2.47,1.7,2.49,2.05:A---------CCCCC-CCCKKK|ARM:1.37,1.35,2.77,,1.51,2.62,0.53,,,,,,,,,,,,,,,:A|AUS:1.42,1.17,1.42,1.92,1.37,1.59,0.49,10.82,0.09,2.79,2.97,3,3,2.92,2.92,3.63,3,3.2,3,1.7,2.49,2.05:A---------CCCCC-CCCKKK|AZE:0.89,0.94,2.7,2.25,1.53,2.59,0.55,10.82,0.12,,0.14,0.14,0.14,0.14,0.14,2.57,0.24,1.89,2.14,1.7,2.57,2.13:A---------EEEEE-EEEKKK|BEN:0.9,0.99,,,,,,,,,,,,,,,,,,,,:A|BGD:1.39,1.27,1.87,2.51,1.7,2.04,0.62,10.82,,,,,,,,,,,,0.36,2.37,1.93:A------------------LLL|BHR:,,,,,,,10.82,,,,,,,,,,,,1.87,2.66,2.22:-------------------KKK|BIH:0.92,0.98,2.73,,1.62,2.67,0.59,10.82,0.19,2.16,2.29,2.29,2.29,2.34,2.34,3.11,2.29,2.85,2.81,1.7,4.532,3.059:A---------CCCCC-CCCKKK|BLR:1.37,1.39,2.72,2.25,1.48,2.6,0.54,14.03,,,,,,,,,,,,,,:A|BOL:0.9,0.93,,,,,,10.82,,,,,,,,,,,,0.36,1.15,0.71:A------------------LLL|BRA:,,2.07,3.21,2.07,2.31,0.75,10.82,0.2,1.478,1.62,1.73,1.73,1.61,1.61,3.32,1.74,2.91,2.56,1.7,2.5,2.06:----------CCCCC-CCCKKK|BRN:,1.11,,,,,,10.82,,,,,,,,,,,,,,:|CAN:,,1.54,1.98,1.37,1.65,0.48,10.82,0.09,1.11,1.43,1.51,1.51,1.33,1.33,3.29,1.51,2.91,2.48,1.96,2.75,2.31:----------CCCCC-CCCKKK|CHL:0.92,1.01,1.9,,1.66,2.06,0.6,10.82,0.1,1.96,2.05,2.05,2.05,2.05,2.05,2.95,2.05,2.54,2.17,0.36,1.15,0.71:A---------CCCCC-CCCLLL|CHN:1.39,1.42,3.08,4.36,2.85,3.37,1.04,26.64,0.26,1.66,3.187,3.205,3.205,3.169,3.169,5.59,3.565,6.035,6.375,3,4.12,4.881:A---------CCCCC-CCCKKK|CIV:,1.18,1.8,,1.61,1.94,0.58,10.82,,,,,,,,,,,,,,:|CMR:,,1.87,,1.68,2.01,0.6,10.82,,,,,,,,,,,,1.7,2.49,2.05:-------------------KKK|COD:1.25,1.25,,,,,,,,,,,,,,,,,,,,:A|COG:0.89,0.93,,,,,,10.82,,,,,,,,,,,,,,:A|COL:1.11,1.12,1.93,2.34,1.58,2.02,0.56,10.82,0.31,1.93,2.56,2.89,2.89,2.11,2.11,4.15,2.89,3.58,2.68,0.36,1.71,1.27:A---------CCCCC-CCCLLL|CRI:0.85,0.86,1.85,,1.61,1.98,0.57,10.82,,,,,,,,,,,,0.36,2.09,1.65:A------------------LLL|CUB:1.14,1.18,1.88,,1.6,2.03,0.6,10.82,,,,,,,,,,,,,,:A|CUW:,,,,,,,10.82,,,,,,,,,,,,,,:|DOM:1.07,1.12,1.85,,1.65,2,0.6,10.82,,,,,,,,,,,,,,:A|DZA:1.28,1.3,2.53,2.08,1.41,2.42,0.51,10.82,0.21,2.87,3,3,3,3,3,3.3,3,3.02,3,0.36,1.6,1.16:A---------CCCCC-CCCLLL|ECU:1.11,1.11,1.91,,1.59,2.01,0.57,10.82,,,,,,,,,,,,0.36,2.65,2.21:A------------------LLL|EGY:1.27,1.29,2.49,2.05,1.39,2.39,0.5,10.82,,,,,,,,,,,,1.87,3.624,3.025:A------------------KKK|ERI:0.91,0.96,,,,,,10.82,,,,,,,,,,,,,,:A|ETH:0.85,0.85,1.88,,1.93,2.12,0.7,,,,,,,,,,,,,,,:A|GAB:1.28,1.19,,,,,,10.82,,,,,,,,,,,,,,:A|GBR:0.95,0.98,0.75,2.05,1.26,1.05,0.49,10.82,0.28,2.17,2.42,2.5,2.5,2.31,2.31,3.37,2.5,3.04,2.77,1.87,2.61,2.17:A---------CCCCC-CCCKKK|GEO:1.36,1.2,2.78,2.19,1.5,2.64,0.53,,,,,,,,,,,,,,,:A|GHA:0.88,1.1,1.85,,3.68,2,0.6,10.82,,,,,,,,,,,,1.7,2.49,2.05:A------------------KKK|GNQ:,,,,,,,10.82,,,,,,,,,,,,,,:|GTM:0.94,0.98,1.89,,1.71,2.07,0.63,10.82,,,,,,,,,,,,0.36,2.66,2.22:A------------------LLL|HKG:0.91,0.98,,,,,,,,,,,,,,,,,,,,:A|HND:0.91,0.94,1.85,,4.64,1.99,0.59,,,,,,,,,,,,,,,:A|HTI:1.16,1.2,,,,,,,,,,,,,,,,,,,,:A|IDN:,,2.13,2.28,1.58,2.22,0.58,10.82,,7.92,8.23,8.25,8.25,8.23,8.23,8.69,8.25,8.25,8.23,1.7,2.51,2.07:----------CCCCC-CCCKKK|IND:1.44,1.48,2.01,3.28,2.22,2.34,0.81,14.03,0.34,2.53,4.28,4.28,4.28,4.27,4.27,6.5,4.32,5.93,5.72,1.87,4.126,3.444:A---------CCCCC-CCCKKK|IRN:,,2.49,2.08,1.45,2.41,0.52,14.03,,1.86,1.94,1.94,1.94,1.94,1.94,3.2,1.94,2.55,2.11,1.7,2.49,2.05:----------CCCCC-CCCKKK|IRQ:1.33,1.35,2.52,2.12,1.47,2.45,0.54,10.82,,,,,,,,,,,,,,:A|ISR:1.31,1.32,2.56,,1.36,2.44,0.52,10.82,,,,,,,,,,,,0.36,1.3,0.86:A------------------LLL|JAM:1.13,1.17,,,,,,10.82,,,,,,,,,,,,,,:A|JOR:,,2.52,,1.46,2.44,0.53,14.03,,,,,,,,,,,,0.36,1.15,0.71:-------------------LLL|JPN:0.85,0.89,2.19,2.19,1.52,2.21,0.54,14.03,0.2,1.96,2.1,2.143,2.13,2.1,2.1,3.36,2.13,2.95,2.8,0.36,1.73,1.29:A---------CCCCC-CCCLLL|KAZ:1.39,1.42,2.77,2.3,1.58,2.67,0.57,10.82,0.34,4.96,5.29,5.36,5.36,5.18,5.18,4.86,5.36,5.36,5.18,1.87,2.67,2.23:A---------CCCCC-CCCKKK|KEN:,,1.74,,1.49,1.85,0.53,10.82,,,,,,,,,,,,0.36,1.48,1.04:-------------------LLL|KGZ:1.36,1.36,2.81,,1.57,2.69,0.56,10.82,,,,,,,,,,,,,,:A|KHM:0.9,0.92,2.32,,2.73,2.38,0.62,,,,,,,,,,,,,,,:A|KOR:0.92,0.94,2.19,,1.54,2.22,0.55,14.03,0.13,1.54,2.118,2.144,2.144,2.118,2.118,3.65,2.164,3.864,3.474,0.36,1.95,1.5:A---------CCCCC-CCCLLL|KWT:0.87,1.03,2.51,2.1,1.46,2.44,0.52,13.45,,,,,,,,,,,,0.36,1.32,0.87:A------------------LLL|LAO:,,,,,,,10.82,,,,,,,,,,,,,,:|LBN:0.88,0.93,2.64,,1.6,2.59,0.58,,,,,,,,,,,,,,,:A|LBR:,,,,,,,10.82,,,,,,,,,,,,,,:|LBY:0.87,0.91,1.73,2.17,1.5,1.86,0.54,10.82,,,,,,,,,,,,,,:A|LKA:0.9,1.06,2.11,,1.72,2.23,0.63,10.82,,,,,,,,,,,,0.36,1.73,1.29:A------------------LLL|MAR:0.9,0.95,2.54,2.2,1.5,2.49,0.55,10.82,,,,,,,,,,,,0.36,1.19,0.75:A------------------LLL|MDA:1.38,1.41,2.8,,1.57,2.69,0.56,,,,,,,,,,,,,,,:A|MDG:1.29,1.33,1.86,,1.44,1.92,0.56,10.82,,,,,,,,,,,,,,:A|MEX:,,1.92,2.4,1.63,2.04,0.58,10.82,0.13,2.58,2.75,2.81,2.81,2.74,2.74,3.3,2.81,2.99,2.9,0.36,1.86,1.42:----------CCCCC-CCCLLL|MKD:0.91,0.96,2.79,,1.45,2.67,0.57,10.82,,,1.53,1.53,1.53,1.53,1.922,2.91,1.898,2.69,2.48,,,:A---------EEEEE-EEE|MLI:0.9,0.98,1.79,,1.61,1.83,0.52,0,,,,,,,,,,,,,,:A|MMR:1.38,1.4,2.17,2.2,1.52,2.19,0.54,10.82,,,0.47,0.47,0.47,0.47,0.47,3.13,0.56,2.7,2.3,,,:A---------EEEEE-EEE|MNE:,,,,,,,,,,,,,,,,,,,1.7,2.73,2.29:-------------------KKK|MNG:1.43,1.49,2.29,,1.39,2.22,0.54,,,,,,,,,,,,,,,:A|MOZ:,,,,,,,,,,,,,,,,,,,3.198,4.986,4.161:-------------------KKK|MRT:,1.19,,,,,,,,,,,,,,,,,,,,:|MUS:,,1.74,,1.56,1.9,0.57,,,,,,,,,,,,,,,:|MYS:0.91,0.95,2.21,2.22,1.54,2.24,0.56,10.82,,,,,,,,,,,,1.7,3.289,2.72:A------------------KKK|NAM:0.88,0.89,,,,,,,,,,,,,,,,,,,,:A|NCL:,,,,,,,,,,,,,,,,,,,,,:|NER:1.32,1.35,,,,,,14.03,,,,,,,,,,,,,,:A|NGA:1.28,1.3,1.65,2.11,1.46,1.77,0.52,10.82,,,,,,,,,,,,0.36,1.79,1.34:A------------------LLL|NIC:,,1.88,,1.7,2.06,0.63,10.82,,,,,,,,,,,,0.36,1.15,0.71:-------------------LLL|NPL:,,1.84,,1.72,2.01,0.61,,,,,,,,,,,,,,,:|NZL:0.88,0.92,1.62,1.8,1.25,1.67,0.44,10.82,0.1,2.31,2.42,2.43,2.43,2.41,2.41,3.39,2.43,2.9,2.82,1.7,2.49,2.05:A---------CCCCC-CCCKKK|OMN:0.86,0.92,,,,,,10.82,,,,,,,,,,,,1.7,2.49,2.05:A------------------KKK|PAK:1.3,1.32,1.8,2.46,1.65,1.96,0.6,10.82,,,,,,,,,,,,0.36,1.97,1.53:A------------------LLL|PAN:0.89,0.94,1.86,,1.35,1.88,0.52,,,,,,,,,,,,,,,:A|PER:1.11,1.11,1.92,2.33,1.58,2.01,0.56,10.82,,,,,,,,,,,,0.36,2.52,2.08:A------------------LLL|PHL:1.38,1.36,2.25,2.33,1.61,2.3,0.59,14.03,0.19,,0.74,0.74,0.74,0.74,0.74,2.92,0.83,2.18,1.37,0.36,1.17,0.73:A---------EEEEE-EEELLL|PNG:,,,,,,,10.82,,,,,,,,,,,,,,:|PRK:1.39,1.42,2.13,2.2,1.45,2.16,0.54,10.82,,,,,,,,,,,,,,:A|PRY:0.91,0.91,1.93,,1.35,1.94,0.52,10.82,,,,,,,,,,,,,,:A|QAT:0.86,0.91,2.52,2.07,1.37,2.42,0.51,10.82,,,,,,,,,,,,1.7,2.49,2.05:A------------------KKK|RUS:1.36,1.38,2.73,2.26,1.47,2.6,0.55,10.82,1.61,3.04,3.43,3.59,3.59,3.21,3.21,3.71,3.59,3.59,3.21,2.16,2.95,2.51:A---------CCCCC-CCCKKK|RWA:0.88,0.91,,,,,,,,,,,,,,,,,,,,:A|SAU:,,2.5,2.1,1.47,2.43,0.53,13.45,,,,,,,,,,,,1.7,2.49,2.05:-------------------KKK|SDN:0.87,0.9,1.96,,1.48,2.01,0.52,10.82,,,,,,,,,,,,,,:A|SEN:1.3,1.32,1.72,,1.55,1.89,0.57,10.82,,,,,,,,,,,,,,:A|SGP:,1.09,,,,,,14.03,,,,,,,,,,,,0.36,2.46,2.02:-------------------LLL|SLE:,,,,,,,10.82,,,,,,,,,,,,,,:|SLV:0.91,0.94,1.87,,1.58,2,0.59,10.82,,,,,,,,,,,,0.36,2.66,2.22:A------------------LLL|SRB:1.38,1.41,2.73,2.26,1.46,2.6,0.54,10.82,0.22,2.16,2.41,2.41,2.41,2.41,2.41,2.59,2.41,2.48,2.44,0.36,3.688,2.27:A---------CCCCC-CCCLLL|SUR:,1.24,1.84,,1.36,1.88,0.53,10.82,,,,,,,,,,,,,,:|SWZ:,1.25,,,,,,,,,,,,,,,,,,,,:|SYR:1.33,1.38,2.52,2.14,1.48,2.46,0.54,10.82,,,,,,,,,,,,0.36,1.17,0.73:A------------------LLL|TGO:0.88,1,,,,,,,,,,,,,,,,,,,,:A|THA:,,2.13,2.24,1.54,2.19,0.56,10.82,1.19,,1.92,2.331,2.331,1.92,1.92,,2.079,4.29,2.408,0.36,1.73,1.29:----------EEEEE-EEELLL|TJK:1.36,1.36,2.74,,1.49,2.6,0.54,10.82,,,,,,,,,,,,1.7,2.49,2.05:A------------------KKK|TKM:1.4,1.44,2.76,2.37,1.57,2.69,0.59,10.82,,,,,,,,,,,,,,:A|TTO:0.91,0.95,1.92,2.42,1.61,2.02,0.58,10.82,,,,,,,,,,,,,,:A|TUN:0.88,0.91,2.6,2.1,1.46,2.49,0.52,10.82,,,,,,,,,,,,0.36,1.44,1:A------------------LLL|TUR:,,2.72,2.27,1.51,2.6,0.55,10.82,0.21,1.85,2.428,2.51,2.51,2.31,2.31,5.54,2.244,5.52,5.43,1.7,2.714,3.741:----------CCCCC-CCCKKK|TWN:0.86,0.89,2.16,2.2,1.39,2.17,0.54,10.82,0.22,1.86,2.31,2.333,2.333,2.298,2.298,,2.333,2.423,2.707,0.36,1.15,0.71:A---------CCCCC-CCCLLL|TZA:0.88,0.9,1.68,,1.44,1.8,0.52,,,,,,,,,,,,,0.36,1.28,0.84:A------------------LLL|UGA:0.95,1.01,,,,,,,,,,,,,,,,,,0.36,1.19,0.75:A------------------LLL|UKR:1.37,1.38,2.73,2.25,1.45,2.6,0.54,10.82,0.12,2.173,2.483,2.544,2.544,2.397,2.397,3.28,2.371,3.413,3.153,0.36,1.18,0.73:A---------CCCCC-CCCLLL|URY:1.1,1.11,1.82,,1.58,1.95,0.57,10.82,,,,,,,,,,,,0.36,3.1,2.66:A------------------LLL|USA:1.19,1.21,1.9,3.41,2.29,2.27,0.82,26.64,0.68,1.21,1.4,1.44,1.44,1.39,1.39,3.27,1.44,2.9,2.58,1.7,2.73,2.278:A---------CCCCC-CCCKKK|UZB:1.39,1.41,2.77,2.3,1.57,2.67,0.57,10.82,0.74,,3.21,3.21,3.21,3.21,3.21,3.12,3.21,3.01,3.21,0.36,1.74,1.3:A---------EEEEE-EEELLL|VEN:1.1,1.11,1.83,2.33,1.58,1.95,0.57,10.82,,,,,,,,,,,,1.7,2.49,2.05:A------------------KKK|VNM:,,2.46,3.61,2.43,2.75,0.88,10.82,1.11,2.19,2.35,2.37,2.37,2.35,2.35,,2.37,2.84,2.75,0.36,2.48,2.04:----------CCCCC-CCCLLL|XXX:1.41,1.44,2.81,3.13,2.72,2.75,0.78,17.74,0.686,3.48,4.049,4.101,4.101,3.996,3.996,5.02,4.141,5.064,4.801,2.203,3.717,3.251:A---------CCCCC-CCCKKK|YEM:1.33,1.33,2.72,,1.44,2.57,0.56,10.82,,,,,,,,,,,,,,:A|ZAF:,,2.1,3.64,2.36,2.49,0.9,25.94,,3.47,4.14,4.22,4.22,4.03,4.03,3.89,4.22,4.22,4.03,2.358,2.67,2.23:----------CCCCC-CCCKKK|ZMB:,,1.71,,1.51,1.84,0.55,10.82,,,,,,,,,,,,0.36,1.27,0.83:-------------------LLL|ZWE:1.29,1.31,1.71,2.18,1.51,1.85,0.54,,,,,,,,,,,,,0.36,1.16,0.72:A------------------LLL" };
