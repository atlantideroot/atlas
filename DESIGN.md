# Design — L’Atlas

Monde visuel : **billet de banque moderne** (impression de sécurité contemporaine). Appliqué à tout le site : accueil, Pays, Énergies, Matériaux, Actualités, Points critiques et Méthode partagent les jetons de `assets/css/atlas.css` et les encres de `assets/js/common.js`. Les cartes Leaflet (Pays, Points critiques) utilisent le fond clair Esri « World Light Gray ». Archivo est la seule police ; JetBrains Mono ne sert qu’au code sur la page Méthode.

## Principe

Chaque chiffre est une valeur imprimée, numérotée, vérifiable. Papier pastel, fond de sécurité gravé, encres franches pour les données. Refusé : la console sombre à halos néon, et le tableau de bord SaaS blanc générique.

## Couleurs

| Rôle | Valeur |
|---|---|
| Papier (fond) | `#f2eff8`, dégradé lilas `#ece6f8` → rose pâle `#f5eff0` → menthe `#e7f3ee` |
| Teintes de fond (fil d’actualités) | lilas `#dcd4f1`, menthe `#cfeadf`, pêche `#f6dccb` |
| Encre principale | `#221f3a` |
| Encre secondaire | `#4a4666` ; tertiaire `#5f5a7d` (≥ 4,5:1 sur le papier) |
| Filets | `#c9c1df`, appuyés `#a99fcb` |
| Accent (violet d’encre) | `#5b4bb0` ; mode Matériaux `#17806f` |
| Exportateur / importateur | encres `#b8651f` / `#3f63c9` ; aplats pays pêche `rgb(240,168,118)` / pervenche `rgb(146,164,232)` à opacité selon le solde |
| Alerte | `#c8433a` |

Couleurs des sources et matériaux : même teinte que sur le reste du site, ton plus soutenu sur fond clair (surcharge de `COLORS` en tête de `assets/js/globe.js`).

## Typographie

Une seule famille : **Archivo** (Google Fonts, axes largeur 62–125 et graisse 400–800), chiffres tabulaires et alignés.
- Accroche : 42 px, graisse 760, largeur 116 %, interlettrage −0,03 em.
- Valeur faciale (total échangé) : 56 px, graisse 800, largeur 125 %.
- Titres de section : 40 px, graisse 760, largeur 118 %.
- Texte : 13–15 px ; libellés de commande 12 px minimum, jamais de capitales espacées ni de police à chasse fixe en costume.

## Matières et composants

- **Fond de sécurité** : rosaces guillochées (`rosette()` dans `common.js`) et micro-texte circulaire autour du globe, ondes en bas d’écran ; SVG statique, masqué sous la colonne de gauche.
- **Logo** : tuile encre arrondie, globe tracé de méridiens traversé par un arc d’échange (origine menthe → destination pêche) ; « L’Atlas » + « Énergie & matériaux ». Même dessin en icône d’onglet (`BRAND_MARK` dans `common.js`).
- **Fil illustré de l’accueil** : bandeau bas du globe (96 px), vignettes 90×60 servies réduites par wsrv.nl, visible dès l’arrivée ; les panneaux et le zoom du globe s’ajustent à sa hauteur (`--thread-h`).
- **Zones imprimées** : papier `#f8f6fb` à 90 %, filet 1 px, rayon 6 px, ombre décalée douce ; ni verre, ni flou, ni halo.
- **Numéro de série** (barre supérieure) : code de la vue (`N° ÉN-2025-MONDE`, `N° MAT-2025-CHL-3/24`) + date des données ; un clic copie le lien de la vue.
- **Fil de sécurité** : bande dégradée lilas → menthe → pêche en bas du globe, trois dernières actualités.
- **Boutons et champs** : pilules ; bouton actif plein encre ; onglets soulignés.
- **Classements** : reclassement sur place (animation FLIP 480 ms), montant modifié surligné en pêche puis effacé.
- **Bulletin des échanges** (sous le globe) : énergie et matériaux côte à côte, jamais additionnés ; exportateurs, importateurs, corridors, répartition.

## Mouvement

Rotation du globe et reclassements désactivés si l’utilisateur demande moins d’animations (`prefers-reduced-motion`).

## Carte

Frontières `world-atlas` 1:50 000 000 (≈ 200 Ko compressé), dessinées une seule fois dans une image plaquée sur le globe (4096 px, 2048 px sur appareil modeste) — jamais en volumes 3D, trop lourds. Encre `rgba(52,44,96,.6)`, pays sélectionné cerné d’un trait appuyé. Le survol ne redessine pas l’image (curseur et infobulle seulement).

Performance : densité de pixels plafonnée (1,25 sur appareil modeste, 1,75 sinon), arcs allégés, méridiens masqués sur appareil modeste, rendu 3D suspendu quand le globe sort de l’écran ou que l’onglet est masqué.

## Puces

Aucune puce ni pastille colorée devant un texte. Une légende qui associe une couleur à une série utilise un soulignement de la couleur sous le mot.
