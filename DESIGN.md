# Design — L’Atlas

Monde visuel : **fond clair uni** (le quadrillage a été retiré le 25 décembre 2026, à la demande du propriétaire). Décembre 2026, à la demande du propriétaire : couleurs sobres et claires, mélange de trois modèles de 21st.dev dont seul le style est repris ; l’accueil adapte en plus des composants sous licence MIT (Magic UI, fancy, Motion Primitives, shadcn/ui ; voir LICENCES-TIERS.txt).

- **Geoframe** : menu en capsule, cartes blanches arrondies.
- **Lumen Index** : trait de rappel du point choisi vers sa fiche.
- **Loopstack** : titres dévoilés mot à mot, nom géant en pied de page.

## Principe

Ce qui bouge est vrai : les rubans animés sont des échanges réels, les chiffres sont des valeurs publiées. Refusé : fonds sombres, néon, verre dépoli, statistiques inventées.

## Couleurs (`src/styles/base.css`)

Fond `#f5f5f9`, panneaux blancs, encre violet nuit `#221f3a`, accent `#5b4bb0`. Exportateur `#b8651f`, importateur `#3f63c9`. Hausse `#1f7a44`, baisse `#b8322b`, toujours avec un signe. Alerte `#b93a32`, validé `#28794a`. Une couleur par source, la même partout (`COLORS`) ; mêlée d’encre quand elle sert de texte. Points critiques : cinq teintes pastel de risque (`PASTEL`), blanc sans donnée.

## Globes (`src/globes/carte.js`)

Clairs, modernes, **sans aucun nom** (demande du propriétaire ; le style Renaissance a été essayé puis rejeté). Mer d’une seule couleur unie (`#d9e8f4`), sans trame, méridiens ni halo de côte ; halo autour de la sphère. Fluidité : 20 images/s au moins, même sans carte graphique ; de loin, tout le fond est une image plaquée. Hors de la sphère, la molette fait défiler la page.

## Typographie

**Playfair Display** (titres) et **Geist** (texte, chiffres alignés). Exception voulue par le propriétaire : le titre gothique d’Actualités (Chomsky, la gothique libre la plus proche du Washington Post).

## Règles

- Rayons : 16 px (panneaux), 10 px (commandes). Au doigt : 40 à 44 px de haut.
- **Ne pas changer le zoom, la position ni le texte circulaire du globe des flux** (`globe.html`) : le propriétaire y tient. La taille dépend des panneaux (`fitZoom`).
- Pas de composant React défini dans le rendu d’un autre : il serait recréé à chaque survol et perdrait les clics.
- `prefers-reduced-motion` : ni particules, ni défilement, ni titres animés.
- Frontières `world-atlas` 1:50 000 000 : image plaquée sur le globe des flux, dessin vectoriel sur Points critiques.

## Accueil et outils « Ma chaîne » (décembre 2026)

- **Accueil** : page commerciale au ton de cabinet de conseil, à la demande du propriétaire. Grandes photographies 8K (originaux d’au moins 7 680 px, jamais agrandis, servis par `srcset`), nombreux composants animés (`src/composants/accueil/`), écrans d’exemple non interactifs, une action principale. Ni simulateur ni formulaire (essayés puis rejetés).
- **Outils** : précision et retenue. Un score porte toujours son niveau écrit, jamais la couleur seule. L’entreprise d’exemple est toujours signalée comme fictive.
- **Menu** : trois rubriques (Explorer, Marchés, Ma chaîne) et deux pages seules (Actualités, Méthode), définies dans `src/pages.mjs`.
- **Rapport complet** : pages A4 réelles (`.pg`, 794 × 1123 px) composées par `src/lib/paginer.js`, identiques dans le PDF, que `src/lib/pdf/` écrit dans le navigateur (texte réel, polices incorporées, aucune bibliothèque). Photo du Salar d’Uyuni en première et dernière page, avec deux cadrages différents. Avant chaque partie, un intercalaire de même mise en page (photo sur toute la page, titre et phrase justifiés en haut, contenu en bas) ; aucune photo ne sert deux fois. Texte justifié ; titres, légendes, figures et tableaux centrés. Barres fines (7 px), une ligne de texte par rangée.
