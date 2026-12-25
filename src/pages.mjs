/* Les pages du site : adresse, titre, description et fichiers de données (assets/data/) à charger. */
/* Bibliothèques hébergées sur le site (assets/lib/, licences dans LICENCES-TIERS.txt) : aucun service extérieur. */
export const LIBS = {
  topojson: { src: "assets/lib/topojson-client.min.js" },   // topojson-client 3.1.0
  globe: { src: "assets/lib/globe.gl.min.js" },             // globe.gl 2.45.3
  leaflet: { src: "assets/lib/leaflet.min.js", css: "assets/lib/leaflet.min.css" }   // Leaflet 1.9.4
};
/* Fichiers de données qui contiennent des phrases : chacun a son dictionnaire dans assets/i18n/en/ et assets/i18n/es/ */
export const AVEC_TEXTES = ["flux", "flux_materiaux", "profils", "ressources", "notes_energies", "detroits", "points", "prix", "prix-bandeau"];
/* Rubriques du menu, dans l'ordre ; une page sans groupe (Actualités, Méthode) y figure seule */
export const GROUPES = { explorer: "Explorer", marches: "Marchés", chaine: "Ma chaîne", fournisseurs: "Mes fournisseurs", obligations: "Mes obligations" };
export const ORDRE = ["explorer", "marches", "chaine", "fournisseurs", "obligations", "methode"];
/* données communes aux outils « Ma chaîne » */
const OUTILS = ["flux", "flux_materiaux", "profils", "ressources", "detroits", "risques"];
export const PAGES = {
  accueil: { fichier: "index.html", menu: "Accueil", titre: "L’Atlas : le risque d’approvisionnement des industriels, énergie et matériaux critiques",
    description: "Mesurez de quels pays et de quels détroits dépendent vos achats d’énergie et de matériaux critiques, testez une crise, comparez d’autres pays fournisseurs et présentez un rapport à votre direction. Gratuit, sans compte.",
    donnees: ["flux", "flux_materiaux", "profils", "ressources", "detroits", "risques"] },
  globe: { fichier: "globe.html", menu: "Globe des flux", groupe: "explorer", resume: "Qui vend quoi à qui, pays par pays", titre: "Globe des flux · L’Atlas",
    description: "Le globe interactif des échanges mondiaux d’énergie et de matériaux critiques, pays par pays.",
    donnees: ["../js/iso", "flux", "flux_materiaux", "profils", "ressources", "detroits", "risques", "images", "actus-liees"], libs: ["topojson", "globe"] },
  actualites: { fichier: "actualites.html", menu: "Actualités", groupe: "explorer", resume: "La presse de l’énergie et des matériaux, deux fois par jour", titre: "Actualités · L’Atlas",
    description: "Le Fil de l’Atlas : l’actualité de l’énergie et des matériaux critiques, relevée deux fois par jour dans la presse spécialisée, avec les articles jugés les plus utiles par les lecteurs.",
    donnees: ["flux", "ressources", "images", "actus"] },
  prix: { fichier: "prix.html", menu: "Prix", groupe: "marches", resume: "Derniers prix publiés et leur variation", titre: "Prix · L’Atlas",
    description: "Prix du pétrole, du gaz, de l’électricité et des matériaux critiques : derniers prix publiés par les organismes de référence, avec leur variation.",
    donnees: ["ressources", "prix"] },
  pays: { fichier: "pays.html", menu: "Pays", groupe: "explorer", resume: "Production, commerce et risques de chaque pays", titre: "Pays · L’Atlas",
    description: "Fiches pays de L’Atlas : mix énergétique, commerce d’énergie et de matériaux critiques, infrastructures et risques.",
    donnees: ["../js/iso", "flux", "flux_materiaux", "profils", "ressources", "images", "actus-liees"] },
  energies: { fichier: "energies.html", menu: "Énergies", groupe: "marches", resume: "Quatorze sources, de la production aux clients", titre: "Sources d’énergie · L’Atlas",
    description: "Production, réserves, exportateurs et commerce bilatéral de quatorze sources et vecteurs d’énergie : pétrole, produits raffinés, gaz, charbon, nucléaire, hydraulique, éolien, solaire, géothermie, bioénergie, hydrogène, ammoniac, électricité, stockage par batteries.",
    donnees: ["flux", "profils", "ressources", "notes_energies", "images", "actus-liees"] },
  materiaux: { fichier: "materiaux.html", menu: "Matériaux", groupe: "marches", resume: "Mines, raffinage et concentration des métaux", titre: "Matériaux critiques · L’Atlas",
    description: "Concentration de l’extraction et du raffinage des matériaux critiques de la transition énergétique : lithium, cobalt, nickel, graphite, terres rares, gallium, aluminium, étain, titane, niobium, tantale, chrome, antimoine…",
    donnees: ["flux", "flux_materiaux", "profils", "ressources", "images", "actus-liees"] },
  points: { fichier: "points-critiques.html", menu: "Points critiques", groupe: "explorer", resume: "Détroits, ports et sites dont tout dépend", titre: "Points critiques · L’Atlas",
    description: "Détroits, gazoducs, terminaux GNL, centrales et câbles : plus de 800 points critiques de l’énergie mondiale sur un globe interactif, notés selon leur exposition au risque.",
    donnees: ["../js/iso", "flux", "ressources", "detroits", "risques", "points"], libs: ["topojson", "globe"] },
  dossier: { fichier: "dossier.html", menu: "Mes achats", groupe: "chaine", resume: "Ce que vous achetez, à qui et pour combien", titre: "Mes achats · L’Atlas",
    description: "Saisissez ou importez vos achats d’énergie et de matériaux, vos pays fournisseurs, vos dépenses et vos stocks. Tout reste dans votre navigateur.", donnees: OUTILS },
  exposition: { fichier: "exposition.html", menu: "Mon exposition", groupe: "chaine", resume: "Vos achats, notés de 0 à 100", titre: "Mon exposition · L’Atlas",
    description: "Entrez vos matériaux, vos pays fournisseurs et vos volumes : L’Atlas calcule un score de risque, vos points faibles et les détroits dont vous dépendez.", donnees: [...OUTILS, "flux_histo"] },
  scenarios: { fichier: "scenarios.html", menu: "Scénarios", groupe: "chaine", resume: "Et si un détroit fermait demain ?", titre: "Scénarios · L’Atlas",
    description: "Et si Ormuz fermait ? Et si la Chine coupait le graphite ? Mesurez l’effet d’une crise sur vos approvisionnements et sur le commerce mondial.", donnees: ["../js/iso", ...OUTILS], libs: ["topojson"] },
  impact: { fichier: "impact.html", menu: "Impact financier", groupe: "chaine", resume: "Ce que chaque crise coûterait, et où vous protéger", titre: "Impact financier · L’Atlas",
    description: "Chiffrez la marge que chaque crise vous ferait perdre, activité par activité, et trouvez les stocks et les fournisseurs qui évitent le plus de pertes dans votre budget.", donnees: OUTILS },
  dependances: { fichier: "dependances.html", menu: "Dépendances cachées", groupe: "chaine", resume: "Les pays derrière vos fournisseurs", titre: "Dépendances cachées · L’Atlas",
    description: "De quels pays dépendent vraiment vos achats ? L’Atlas remonte de vos fournisseurs directs jusqu’à l’usine et à la mine, estime vos dépendances cachées et prépare les questions à poser.", donnees: [...OUTILS, "flux_stades"] },
  alternatives: { fichier: "alternatives.html", menu: "Fournisseurs alternatifs", groupe: "chaine", resume: "D’autres pays, comparés et notés", titre: "Fournisseurs alternatifs · L’Atlas",
    description: "D’autres pays producteurs pour chaque énergie et chaque matériau critique, comparés par capacité, risque et route.", donnees: OUTILS },
  alertes: { fichier: "alertes.html", menu: "Alertes", groupe: "chaine", resume: "Ce qui a changé sur ce que vous suivez", titre: "Alertes · L’Atlas",
    description: "Suivez des pays, des matériaux, des passages et des prix : L’Atlas signale ce qui a changé depuis votre dernière visite.", donnees: [...OUTILS, "prix", "changements"] },
  synthese: { fichier: "synthese.html", menu: "Synthèse", groupe: "chaine", resume: "L’essentiel en une page, pour décider", titre: "Synthèse · L’Atlas",
    description: "Votre risque principal, ce qu’il coûterait, les pays cachés derrière vos fournisseurs, le plan conseillé et ce qu’il faut vérifier avant de décider, sur une seule page à imprimer.", donnees: [...OUTILS, "flux_stades"] },
  rapport: { fichier: "rapport.html", menu: "Rapport complet", groupe: "chaine", resume: "Un PDF prêt pour la direction", titre: "Rapport complet · L’Atlas",
    description: "Le rapport du mois sur votre exposition, prêt à imprimer ou à enregistrer en PDF.", donnees: [...OUTILS, "flux_stades", "prix", "changements"] },
  /* produit « Mes fournisseurs » : indépendant de « Ma chaîne », dossier à part (lib/fournisseurs.js) */
  fournisseurs: { fichier: "fournisseurs.html", menu: "Ma liste", groupe: "fournisseurs", resume: "Vos entreprises fournisseurs, saisies ou importées", titre: "Ma liste de fournisseurs · L’Atlas",
    description: "Saisissez ou importez la liste de vos fournisseurs : pays, activité, dépense et importance. Tout reste dans votre navigateur.", donnees: ["flux", "gouvernance"] },
  controle: { fichier: "controle.html", menu: "Sanctions", groupe: "fournisseurs", resume: "Vos fournisseurs face aux listes de l’UE et des États-Unis", titre: "Contrôle des sanctions · L’Atlas",
    description: "Comparez les noms de vos fournisseurs aux listes officielles de sanctions de l’Union européenne et des États-Unis, sans envoyer votre liste.", donnees: ["flux", "gouvernance", "sanctions"] },
  evaluation: { fichier: "evaluation.html", menu: "Évaluation", groupe: "fournisseurs", resume: "Une note par fournisseur, et ceux à traiter d’abord", titre: "Évaluation des fournisseurs · L’Atlas",
    description: "Notez vos fournisseurs sur le pays, les finances, la livraison, la qualité, le social, l’environnement et la sécurité informatique, puis classez-les par priorité.", donnees: ["flux", "gouvernance"] },
  suivi: { fichier: "suivi.html", menu: "Suivi et actions", groupe: "fournisseurs", resume: "La presse, les actions décidées et la fiche à imprimer", titre: "Suivi des fournisseurs · L’Atlas",
    description: "Suivez la presse sur vos fournisseurs et leurs pays, décidez des actions et imprimez le bilan.", donnees: ["flux", "gouvernance", "actus", "changements"] },
  /* produit « Mes obligations » : indépendant des deux autres, dossier à part (lib/obligations.js) */
  obligations: { fichier: "obligations.html", menu: "Ce qui s’applique", groupe: "obligations", resume: "Les règles européennes qui concernent votre entreprise", titre: "Ce qui s’applique à mon entreprise · L’Atlas",
    description: "Répondez à quelques questions : L’Atlas indique quelles règles européennes sur les chaînes d’approvisionnement vous concernent, à partir de quand et pourquoi.", donnees: ["flux", "cbam"] },
  origines: { fichier: "origines.html", menu: "Produits à risque", groupe: "obligations", resume: "Travail forcé, déforestation, minerais de conflit", titre: "Produits et origines à risque · L’Atlas",
    description: "Comparez vos produits et leurs pays d’origine aux listes publiques : travail forcé et travail des enfants, déforestation, minerais de conflit.", donnees: ["flux", "gouvernance", "travail", "cbam"] },
  carbone: { fichier: "carbone.html", menu: "Taxe carbone", groupe: "obligations", resume: "Le coût du mécanisme carbone aux frontières", titre: "Taxe carbone aux frontières · L’Atlas",
    description: "Estimez ce que le mécanisme d’ajustement carbone aux frontières de l’UE coûterait sur vos importations d’acier, d’aluminium, d’engrais, de ciment, d’hydrogène et d’électricité.", donnees: ["flux", "cbam"] },
  preuves: { fichier: "preuves.html", menu: "Dossier de preuves", groupe: "obligations", resume: "Ce qu’il faut faire, pour quand, et avec quelle preuve", titre: "Dossier de preuves · L’Atlas",
    description: "La liste des actions attendues par chaque règle, avec leur échéance, leur responsable et leur preuve, prête à imprimer pour un contrôle.", donnees: ["flux", "cbam"] },
  methode: { fichier: "methode.html", menu: "Méthode", titre: "Méthode et sources · L’Atlas",
    description: "Ce qu’est L’Atlas, comment lire le globe, définitions des unités, statut des données et procédure de mise à jour.",
    donnees: ["flux", "flux_materiaux", "profils", "ressources", "detroits", "risques", "points"] },
  /* légal : absentes du menu, liens en pied de page */
  mentions: { fichier: "mentions-legales.html", menu: "Mentions légales", legal: true, titre: "Mentions légales · L’Atlas",
    description: "Éditeur, hébergeur, propriété intellectuelle et contact de L’Atlas.", donnees: ["flux"] },
  confidentialite: { fichier: "confidentialite.html", menu: "Confidentialité", legal: true, titre: "Confidentialité · L’Atlas",
    description: "Les données que L’Atlas enregistre, pourquoi, combien de temps, et vos droits.", donnees: ["flux"] },
  conditions: { fichier: "conditions.html", menu: "Conditions d’utilisation", legal: true, titre: "Conditions d’utilisation · L’Atlas",
    description: "Les règles d’utilisation de L’Atlas et de ses contenus.", donnees: ["flux"] },
  credits: { fichier: "credits.html", menu: "Crédits photos", legal: true, titre: "Crédits photos · L’Atlas",
    description: "Auteurs, licences et pages d’origine des photos qui illustrent L’Atlas.", donnees: ["flux", "images"] }
};
