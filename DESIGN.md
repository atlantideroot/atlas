# Design — L’Atlas

Monde visuel : **outil de marché** pour investisseurs : dense, calme, chiffré. (Avant décembre 2026 : billet de banque pastel ; il en reste les ondes discrètes et le micro-texte autour du globe.) Appliqué à tout le site : accueil, Pays, Énergies, Matériaux, Actualités, Points critiques et Méthode partagent les jetons de `assets/css/atlas.css` et les encres de `assets/js/common.js`. La carte Leaflet (Pays) utilise le fond clair Esri « World Light Gray ». Archivo est la seule police ; JetBrains Mono ne sert qu’au code sur la page Méthode.

## Principe

Les données d’abord : elles apparaissent dès le premier écran, sur des panneaux blancs séparés par des filets fins. La couleur est réservée aux données, à l’accent et au risque. Refusé : dégradés décoratifs, verre, halos néon, ombres lourdes, titres géants, boutons pilules.

## Couleurs

| Rôle | Valeur |
|---|---|
| Fond | `#f5f5f9`, uni |
| Panneaux, tableaux, menu | `#ffffff` |
| Hausse / baisse | `#1f7a44` / `#b8322b`, toujours avec un signe |
| Encre principale | `#221f3a` |
| Encre secondaire | `#4a4666` ; tertiaire `#5f5a7d` (≥ 4,5:1 sur le papier) |
| Filets | `#e0dee9`, appuyés et bords de champ `#b3afc8` |
| Accent (violet d’encre) | `#5b4bb0` ; mode Matériaux `#17806f` |
| Exportateur / importateur | encres `#b8651f` / `#3f63c9` ; aplats pays pêche `rgb(240,168,118)` / pervenche `rgb(146,164,232)` à opacité selon le solde |
| Alerte | `#c8433a` |

Couleurs des sources et matériaux : même teinte que sur le reste du site, ton plus soutenu sur fond clair (surcharge de `COLORS` en tête de `assets/js/globe.js`).

## Typographie

Une seule famille : **Archivo** (Google Fonts, axes largeur 62–125 et graisse 400–800), chiffres tabulaires et alignés.
- Largeur normale partout (condensée seulement pour les titres d’articles), graisse 650 au plus.
- Titre de page : 26 à 34 px ; accroche de l’accueil 26 px ; titres de section 21 à 26 px.
- Chiffres clés : 25 px ; total échangé 38 px.
- Une ligne de contexte se place sous le titre, jamais au-dessus.
- Exception : le titre d’Actualités, en gothique (UnifrakturMaguntia), voulu par le propriétaire.
- Texte : 13–15 px ; libellés de commande 12 px minimum, jamais de capitales espacées ni de police à chasse fixe en costume.

## Matières et composants

- **Fond de sécurité** : rosaces guillochées (`rosette()` dans `common.js`) et micro-texte circulaire autour du globe, ondes en bas d’écran ; SVG statique, masqué sous la colonne de gauche.
- **Logo** : panthère noire allongée sur un globe à méridiens, fournie par le propriétaire et vectorisée (`BRAND_MARK` dans `common.js`) ; « L’Atlas » + « Énergie & matériaux ». Même dessin en icône d’onglet.
- **Fil illustré de l’accueil** : bandeau bas du globe (96 px), vignettes 90×60 servies réduites par wsrv.nl, visible dès l’arrivée ; les panneaux et le zoom du globe s’ajustent à sa hauteur (`--thread-h`).
- **Panneaux** : blanc, filet 1 px, rayon 6 px, ombre très légère ; ni verre, ni flou, ni halo. Sur l’accueil, 372 px à gauche et 332 px à droite : le zoom du globe en dépend (`fitZoom`, `reglerZoom`).
- **Bandeau de cotations** (`assets/js/cotes.js`) : 32 px sous le menu, partout sauf sur Prix ; huit contrats perpétuels relus toutes les 15 s, onglet visible seulement. En cas de panne, il le dit.
- **Numéro de série** (barre supérieure) : code de la vue (`N° ÉN-2025-MONDE`, `N° MAT-2025-CHL-3/24`) + date des données ; un clic copie le lien de la vue.
- **Boutons et champs** : rayon 6 px, étiquettes 4 px ; choix actif en blanc cerné d’un filet ; onglets et menu soulignés. Au doigt : 40 à 44 px de haut.
- **Classements** : reclassement sur place (animation FLIP 480 ms), montant modifié surligné en pêche puis effacé.
- **Bulletin des échanges** (sous le globe) : énergie et matériaux côte à côte, jamais additionnés ; exportateurs, importateurs, corridors, répartition.

## Mouvement

Rotation du globe et reclassements désactivés si l’utilisateur demande moins d’animations (`prefers-reduced-motion`). Le défilement « En continu » d’Actualités a un bouton Pause. Aucun déplacement au survol.

## Carte

Frontières `world-atlas` 1:50 000 000 (≈ 200 Ko compressé), dessinées une seule fois dans une image plaquée sur le globe (4096 px, 2048 px sur appareil modeste) — jamais en volumes 3D, trop lourds. Encre `rgba(52,44,96,.6)`, pays sélectionné cerné d’un trait appuyé. Le survol ne redessine pas l’image (curseur et infobulle seulement).

Performance : densité de pixels plafonnée (1,25 sur appareil modeste, 1,75 sinon), arcs allégés, méridiens masqués sur appareil modeste, rendu 3D suspendu quand le globe sort de l’écran ou que l’onglet est masqué.

## Puces

Aucune puce ni pastille colorée devant un texte. Une légende qui associe une couleur à une série utilise un soulignement de la couleur sous le mot.
