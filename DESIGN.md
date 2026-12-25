# Design — L’Atlas

Monde visuel : **fond clair uni** (le quadrillage a été retiré le 25 décembre 2026, à la demande du propriétaire). Décembre 2026, à la demande du propriétaire : couleurs sobres et claires, mélange de trois modèles de 21st.dev dont seul le style est repris ; l’accueil adapte en plus des composants sous licence MIT (Magic UI, fancy, Motion Primitives, shadcn/ui ; voir LICENCES-TIERS.txt).

- **Geoframe** : menu en capsule, cartes blanches arrondies.
- **Lumen Index** : trait de rappel du point choisi vers sa fiche.
- **Loopstack** : titres dévoilés mot à mot, nom géant en pied de page.

## Principe

Ce qui bouge est vrai : les rubans animés sont des échanges réels, les chiffres sont des valeurs publiées. Refusé : néon, statistiques inventées. Le verre dépoli est réservé à l’accueil, devant la planète.

## Couleurs (`src/styles/base.css`)

**Set A**, choisi par le propriétaire le 25 décembre 2026, en 60 / 30 / 10 :

| Rôle | Clair | Sombre |
|---|---|---|
| Couleur 1 (60 %) : fond | `#f7fafd` | `#1e242a` (presque noir, 13 % de couleur 2) ; blocs et fonds de graphe `#2a333b` |
| Couleur 2 (30 %) : en-têtes, pied de page, grandes zones | `#b1dcfb` | la même |
| Couleur 3 (10 %) : boutons principaux, chiffre clé, bandeau | `#fa832e` | la même |
| Encre | `#0a2538` | `#f4fafe` |
| Liens et accent | `#145c8f` | `#b1dcfb` |

- Les couleurs 2 et 3 sont opposées sur la roue. Le texte posé dessus est toujours `#0a2538` (`--encre-fixe`), dans les deux thèmes ; jamais d’orange sur le bleu.
- Grandes zones bleues : photo teintée (`assets/img/zones`), différente des photos déjà montrées sur le site.
- **Thème** : bouton à côté des langues, `src/lib/theme.js`, `html[data-theme]`. Sans choix du visiteur, celui de son système. En sombre, aucun graphe sur fond blanc ; seules les pages A4 du rapport restent en papier blanc.
- Jamais de couleur écrite en dur : `var(--…)` en CSS et en SVG, `teinte("--…")` dans une toile, redessinée avec `suivreTheme`.

Exportateur `#b8651f`, importateur `#3f63c9`. Hausse `#1f7a44`, baisse `#b8322b`, toujours avec un signe. Alerte `#b93a32`, validé `#28794a`. Une couleur par source, la même partout (`COLORS`) ; mêlée d’encre quand elle sert de texte. Points critiques : cinq teintes pastel de risque (`PASTEL`), blanc sans donnée.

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

- **Accueil** : d’après la page de garde « Ascend » fournie par le propriétaire. Une planète en 3D (`src/planete/`, three.js 0.143, chargée après le texte, fichiers hébergés avec le site) reste derrière la page ; elle suit les repères `data-p` des sections (0 en haut, .32 à gauche, .64 à droite, 1 à la fin). Des panneaux de verre défilent devant. Titres en Geist gras, seulement ici. Si l’appareil est lent, `data-leger` remplace le verre par des fonds presque pleins ; sans WebGL, il reste le ciel. Écrans d’exemple non interactifs, une action principale. Ni simulateur ni formulaire (essayés puis rejetés).
- **Outils** : précision et retenue. Un score porte toujours son niveau écrit, jamais la couleur seule. L’entreprise d’exemple est toujours signalée comme fictive.
- **Menu** : trois rubriques (Explorer, Marchés, Ma chaîne) et deux pages seules (Actualités, Méthode), définies dans `src/pages.mjs`.
- **Rapport complet** : pages A4 réelles (`.pg`, 794 × 1123 px) composées par `src/lib/paginer.js`, identiques dans le PDF, que `src/lib/pdf/` écrit dans le navigateur (texte réel, polices incorporées, aucune bibliothèque). Photo du Salar d’Uyuni en première et dernière page, avec deux cadrages différents. Avant chaque partie, un intercalaire de même mise en page (photo sur toute la page, titre et phrase justifiés en haut, contenu en bas) ; aucune photo ne sert deux fois. Texte justifié ; titres, légendes, figures et tableaux centrés. Barres fines (7 px), une ligne de texte par rangée.
