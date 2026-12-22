# Design — L’Atlas

Monde visuel : **papier quadrillé clair**. Décembre 2026, à la demande du propriétaire : couleurs sobres et claires, mélange de trois modèles de 21st.dev dont seul le style est repris (aucun code copié).

- **Geoframe** : menu en capsule, cartes blanches arrondies.
- **Lumen Index** : quadrillage à croix fines, trait de rappel du point choisi vers sa fiche.
- **Loopstack** : titres dévoilés mot à mot, nom géant en pied de page.

## Principe

Ce qui bouge est vrai : les rubans animés sont des échanges réels, les chiffres sont des cotations reçues. Refusé : fonds sombres, néon, verre dépoli, statistiques inventées.

## Couleurs (`src/styles/base.css`)

Fond `#f5f5f9`, panneaux blancs, encre violet nuit `#221f3a`, accent `#5b4bb0`. Exportateur `#b8651f`, importateur `#3f63c9`. Hausse `#1f7a44`, baisse `#b8322b`, toujours avec un signe. Alerte `#b93a32`, validé `#28794a`. Une couleur par source, la même partout (`COLORS`) ; mêlée d’encre quand elle sert de texte. Points critiques : cinq teintes vives de risque (`PASTEL`), crème sans donnée.

## Globes (`src/globes/carte.js`)

Globes de la Renaissance en couleurs vives : mer turquoise aux côtes ourlées, lignes de vent, roses, caraques, serpents de mer, équateur gradué. Noms des pays (IM Fell English SC), des mers et des océans (IM Fell English italique) couchés sur la sphère, sans chevauchement ; de petits pays n’apparaissent qu’en zoomant sur Points critiques. Hors de la sphère, la molette fait défiler la page.

## Typographie

**Playfair Display** (titres) et **Geist** (texte, chiffres alignés). Exception voulue par le propriétaire : le titre gothique d’Actualités (UnifrakturMaguntia).

## Règles

- Rayons : 16 px (panneaux), 10 px (commandes). Au doigt : 40 à 44 px de haut.
- **Ne pas changer le zoom, la position ni le texte circulaire du globe d’accueil** : le propriétaire y tient. La taille dépend des panneaux (`fitZoom`).
- Pas de composant React défini dans le rendu d’un autre : il serait recréé à chaque survol et perdrait les clics.
- `prefers-reduced-motion` : ni particules, ni défilement, ni titres animés.
- Frontières `world-atlas` 1:50 000 000 : image plaquée sur l’accueil, dessin vectoriel sur Points critiques.
