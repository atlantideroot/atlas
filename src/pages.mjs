/* Les pages du site : adresse, titre, description et fichiers de données (assets/data/) à charger. */
export const CDN = {
  topojson: { src: "https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js", integrity: "sha384-Ukv1p/xTma6P4/2bY5KzWBw+ydSpXmhCMtyciIQVDJ1RmOxtCYNMF1uXT9T63H67" },
  globe: { src: "https://cdn.jsdelivr.net/npm/globe.gl@2.45.3/dist/globe.gl.min.js", integrity: "sha384-UIZDw6UdEIau7arIrg1Ug9IeMaLlfIHHF6awQRUsvId92iYakt5KLbHNEDQJF5QP" },
  leaflet: { src: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js", integrity: "sha384-NElt3Op+9NBMCYaef5HxeJmU4Xeard/Lku8ek6hoPTvYkQPh3zLIrJP7KiRocsxO",
    css: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css", cssIntegrity: "sha384-c6Rcwz4e4CITMbu/NBmnNS8yN2sC3cUElMEMfP3vqqKFp7GOYaaBBCqmaWBjmkjb" }
};
export const PAGES = {
  accueil: { fichier: "index.html", menu: "Globe", titre: "L’Atlas — Renseignement énergétique",
    description: "L’Atlas : renseignement en sources ouvertes sur les flux mondiaux d’énergie, la production, la consommation et les matériaux critiques.",
    donnees: ["../js/iso", "flux", "flux_materiaux", "profils", "ressources", "detroits", "risques", "images", "actus-liees"], cdn: ["topojson", "globe"] },
  actualites: { fichier: "actualites.html", menu: "Actualités", titre: "Actualités · L’Atlas",
    description: "Le Fil de l’Atlas : l’actualité de l’énergie et des matériaux critiques, relevée deux fois par jour dans la presse spécialisée, avec les articles jugés les plus utiles par les lecteurs.",
    donnees: ["flux", "ressources", "images", "actus"], police: "https://fonts.googleapis.com/css2?family=UnifrakturMaguntia&display=swap&text=Le%20Fil%20de%20l%E2%80%99Atlas" },
  prix: { fichier: "prix.html", menu: "Prix", titre: "Prix · L’Atlas",
    description: "Prix du pétrole, du gaz, de l’électricité et des matériaux critiques : cotations en direct et indices de référence, avec leur dernière variation.",
    donnees: ["ressources", "prix"] },
  pays: { fichier: "pays.html", menu: "Pays", titre: "Pays · L’Atlas",
    description: "Fiches pays de L’Atlas : mix énergétique, commerce d’énergie et de matériaux critiques, infrastructures et risques.",
    donnees: ["flux", "flux_materiaux", "profils", "ressources", "images", "actus-liees"] },
  energies: { fichier: "energies.html", menu: "Énergies", titre: "Sources d’énergie · L’Atlas",
    description: "Production, réserves, exportateurs et commerce bilatéral de quatorze sources et vecteurs d’énergie : pétrole, produits raffinés, gaz, charbon, nucléaire, hydraulique, éolien, solaire, géothermie, bioénergie, hydrogène, ammoniac, électricité, stockage par batteries.",
    donnees: ["flux", "profils", "ressources", "notes_energies", "images", "actus-liees"] },
  materiaux: { fichier: "materiaux.html", menu: "Matériaux", titre: "Matériaux critiques · L’Atlas",
    description: "Concentration de l’extraction et du raffinage des matériaux critiques de la transition énergétique : lithium, cobalt, nickel, graphite, terres rares, gallium, aluminium, étain, titane, niobium, tantale, chrome, antimoine…",
    donnees: ["flux", "flux_materiaux", "profils", "ressources", "images", "actus-liees"] },
  points: { fichier: "points-critiques.html", menu: "Points critiques", titre: "Points critiques · L’Atlas",
    description: "Détroits, gazoducs, terminaux GNL, centrales et câbles : plus de 800 points critiques de l’énergie mondiale sur un globe interactif, notés selon leur exposition au risque.",
    donnees: ["../js/iso", "flux", "ressources", "detroits", "risques", "points"], cdn: ["topojson", "globe"] },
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
