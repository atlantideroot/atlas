# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Analystes et professionnels francophones (analystes géopolitiques, journalistes, consultants énergie) qui ont besoin de chiffres vérifiables sur l'énergie et les matériaux critiques. Situation type : une session d'analyse sur ordinateur, grand écran : explorer le globe, comparer des pays, creuser une fiche source ou matériau, puis remonter à la source publique d'un chiffre.

## Product Purpose

L'Atlas est un outil de renseignement en sources ouvertes (OSINT) sur l'énergie et les matériaux. Il rassemble sur un même support les échanges internationaux de combustibles et d'électricité, la production et la consommation par pays, les matériaux critiques de la transition et les infrastructures dont la rupture pèserait sur l'approvisionnement mondial.

Il ne remplace pas les bases statistiques : il donne une vue d'ensemble lisible de qui dépend de qui, pour quelle source, par quel passage, et où se situent les fragilités. Réussir, c'est qu'un analyste trouve vite une dépendance ou un point de fragilité et puisse la vérifier à la source.

## Positioning

Ce que les bases voisines (Our World in Data, IEA, Energy Institute, UN Comtrade) n'offrent pas ensemble :
- **Lecture géopolitique** : dépendances, concentration de l'offre, points de rupture, et pas seulement des séries statistiques.
- **Tout au même endroit, en français** : énergie, matériaux critiques et veille d'actualité sur un seul support.
- **Sources traçables** : chaque chiffre renvoie à une famille de sources publiques ; le statut de chaque jeu de données (automatique ou indicatif « à vérifier ») est affiché honnêtement.
- **Mise à jour automatique** : flux, données et actualités rafraîchis par des scripts planifiés, sans IA.

## Operating Context

- Consultation surtout sur ordinateur, en session longue ; le mobile reste à supporter mais n'est pas le cas principal.
- Les utilisateurs croisent le site avec les bases primaires (UN Comtrade, USGS, Energy Institute, IEA, BGR, BGS, World Mining Data).
- Liens partageables par paramètres d'URL (`globe.html?mode=mat&src=cuivre`, `#CHL`, `pays.html?c=FRA`, `materiaux.html#cle`).

## Capabilities and Constraints

- Pages : accueil de présentation (`index.html`), outils « Ma chaîne » (exposition, scénarios, alternatives, alertes, rapport), globe 3D des échanges (`globe.html`, modes Énergie et Matériaux), annuaire et profils pays (`pays.html`), 14 sources et vecteurs d'énergie (`energies.html`), 25 matériaux (`materiaux.html`), fil d'actualités filtrable et outils OSINT (`actualites.html`), carte des points critiques (`points-critiques.html`), méthode et statut des données (`methode.html`).
- Site statique sans compilation ; globe.gl, cartes et polices chargés depuis des CDN.
- Données collectées par des scripts Python (`scripts/`) lancés par GitHub Actions (`maj-flux.yml`, `maj-donnees.yml`, `maj-actus.yml`). Les fichiers de données générés ne se modifient pas à la main.
- Règles de données : les totaux Énergie et Matériaux ne sont jamais additionnés ; les flux sous sanctions sont attribués au pays d'origine réel ; l'année de référence du globe est 2023 ; unité des arcs en Md$.
- Terminologie fixée : Md$, M$, EJ, Mb/j, Gm³, TWh, GW ; « point critique », « solde net », « source dominante ».
- Une couleur par source ou matériau, la même sur tout le site.

## Brand Commitments

- Nom : **L'Atlas**, sous-titre « renseignement énergétique en sources ouvertes ».
- Langue : français, ton factuel et précis, typographie française (apostrophes typographiques, espaces).
- `archive-v1/` conserve l'ancienne version géopolitique du site.

## Evidence on Hand

- Données réelles : `assets/data/flux.js`, `flux_materiaux.js` (UN Comtrade), `profils.js`, `ressources.js` (ordres de grandeur indicatifs, à vérifier), actualités via RSS.
- Pas de témoignages, de chiffres d'audience ni de presse : n'en inventer aucun.

## Product Principles

1. **Vérifiable avant spectaculaire** : un chiffre sans source ou sans statut n'a pas sa place.
2. **Montrer les dépendances, pas seulement les volumes** : la question est toujours « qui dépend de qui, et où ça casse ».
3. **Honnêteté sur la qualité des données** : distinguer ce qui est collecté automatiquement de ce qui est indicatif.
4. **Densité au service de l'analyste** : une session d'analyse sur grand écran prime sur la vitrine.
5. **Zéro maintenance manuelle** : ce qui peut se mettre à jour seul doit le faire.
