# Design — L’Atlas

**Direction (25 décembre 2026, demande du propriétaire)** : dégradés de bleus, sobriété d’un cabinet de conseil en stratégie (principes observés chez Bain, Prewave et McKinsey). Rien de l’ancien visuel : ni planète, ni orange, ni photos de fond, ni effets.

## Principe

Les données illustrent la page. Hiérarchie par la taille et l’espace, filets d’un pixel, angles droits, aucune ombre sur un bloc. Aucun mouvement décoratif : ni entrée animée, ni compteur, ni lueur, ni défilement automatique ; un survol dure 200 ms.

## Couleurs (`src/styles/base.css`)

| Rôle | Variable | Clair | Sombre |
|---|---|---|---|
| Fond | `--paper` | `#ffffff` | `#05112b` |
| Bloc | `--surface` | `#ffffff` | `#0b1d42` |
| En-tête de page, aplat fort | `--bandeau` | dégradé `#051a44` → `#0a3a9b` → `#1459d6`, lueur `#6db9ff` en bas à droite | plus profond |
| Pied de page | `--bandeau-pied` | dégradé marine | plus profond |
| Section calme | `--doux` | `#eaf3ff` → blanc | `#0a1d45` → `#05112b` |
| Action | `--bouton`, `--c3` | `#0b47d1` → `#1768ef`, texte blanc | `#1257e0` → `#2a78f7` |
| Encre | `--ink` | `#061b46` | `#f2f7ff` |
| Lien, accent | `--accent` | `#1257e0` | `#7db4ff` |

- Sur un bandeau, l’action est blanche et le texte marine (`src/styles/bandeaux.css`). Un bloc aux couleurs de la page posé sur un bandeau porte la classe `.pose`.
- **Risque** : cinq bleus, du pâle (faible) au marine (critique), inversés en sombre (`--risque-1` à `--risque-5`, `couleurRisque`) ; toujours avec le mot écrit. Exception voulue par le propriétaire : sur les deux globes et leurs pages, du vert au rouge, non pastel (`RISQUE_FIXE`) ; sur le globe des flux, vert = exportateur net, rouge = importateur net.
- **Sources et matériaux** : une teinte froide chacun, du turquoise au violet (`COLORS`, `src/lib/donnees.js`).
- Rouge (`--baisse`, `--danger`) : seulement une baisse de prix ou une erreur.
- Jamais de couleur écrite en dur : `var(--…)` en CSS et en SVG, `teinte("--…")` dans une toile, redessinée avec `suivreTheme`.
- **Thème** : bouton à côté des langues, `src/lib/theme.js`. Sans choix du visiteur, celui de son système. Seules les pages A4 du rapport restent en papier blanc.

- **Photos en transparence** (`.pf`, opacité `--photo-op`) : seulement dans les blocs de scénarios de l’accueil et les intercalaires du rapport ; originaux 8K, une photo différente par bloc, crédit visible.

## Typographie

Une seule police, **Hanken Grotesk** (`--sans`, fabriquée par `scripts/polices.py`) : titres en 500 ou 600, texte en 400, interlettrage resserré sur les grandes tailles. Texte de 15 à 19 px, jamais sous 13 px (légendes d’échelle : 10,5 px au moins).

## Règles des composants (`src/styles/regles.css`, chargé en dernier)

| Élément | Règle |
|---|---|
| Titre de section | filet au-dessus, 26 à 34 px |
| Sous-titre | 26, 21 ou 17 px (`--s1`, `--s2`, `--s3`) |
| Chiffre clé | grand, sans boîte, sous un filet, légende courte |
| Bloc | angles droits, filet, sans ombre ; pas de boîte dans une boîte |
| Tableau | sans cadre, filet fort en tête |
| Bouton principal | rectangle de 48 px, dégradé de bleus (blanc sur un bandeau) |
| Bouton secondaire | même forme, à filet ; petit : 34 px (`.mini`) |
| Lien d’action | `.aller`, souligné de bleu |
| Onglet, page active | filet bleu, jamais une pastille |
| Champ | 44 px de haut, angles droits |
| Ombre | une seule (`--shadow`), pour ce qui flotte : info-bulle, fenêtre |

## Autres règles

- **Ne pas changer le zoom, la position ni le texte circulaire du globe des flux** (`globe.html`) : le propriétaire y tient. La taille dépend des panneaux (`fitZoom`).
- Globes clairs, sans aucun nom, 20 images/s au moins sans carte graphique ; hors de la sphère, la molette fait défiler la page.
- Pas de composant React défini dans le rendu d’un autre : il serait recréé à chaque survol et perdrait les clics.
- Accueil, fonds de section : dégradé, blanc (`.blanc`, texte noir dans les deux thèmes), bleu uni (`.uni-a`), autre bleu uni (`.uni-b`), dégradé ; jamais deux dégradés à la suite (demande du propriétaire).
- Accueil : une action principale, écrans d’exemple calculés sur une entreprise fictive toujours signalée comme telle ; ni simulateur ni formulaire.
- Outils : un score porte toujours son niveau écrit, jamais la couleur seule.
- Menu : cinq rubriques (Explorer, Marchés, Ma chaîne, Mes fournisseurs, Mes obligations) et une page seule (Méthode), définies dans `src/pages.mjs`.
- Rapport : pages A4 réelles (`.pg`, 794 × 1123 px) composées par `src/lib/paginer.js`, identiques dans le PDF écrit par `src/lib/pdf/` dans le navigateur.

## Bandes et numéros des outils « Ma chaîne »

- Chaque sous-partie est une `<section className="bande">`. Les fonds alternent seuls : blanc, bleu très pâle (`#edf4ff`), bleu pâle (`#d9e9ff`) ; en mode sombre : blanc, `#05112b`, `#0b2657`. Jamais de dégradé dans une bande.
- La numérotation vient de compteurs CSS : page 5 : `h2` = 5.1, `h3` = 5.1.1, rien au-delà. Le panneau de méthode reprend les mêmes numéros (sauf au Rapport, qui a ses propres chapitres).
- Les titres qui sont des données (articles, fiche de crise) ne sont pas numérotés. À l'impression, ni fonds ni numéros.
- Règles : fin de `src/styles/regles.css`.
- Colonne de gauche « Vos choix jusqu’ici » (`ChoixFaits.jsx`) : réglages de la page en cours, puis des étapes précédentes. Un nouveau réglage s’ajoute dans `LIGNES`. Sous 1 180 px, elle devient un volet repliable.
- Descriptions et explications des parties : toute la largeur du bloc, justifiées, avec césure ; jamais de largeur maximale.

## Les trois produits

« Ma chaîne », « Mes fournisseurs » et « Mes obligations » ont chacun leur groupe dans `src/pages.mjs`, leur entrée de menu et leur dossier dans le navigateur (`atlas-dossier`, `atlas-fournisseurs`, `atlas-obligations`). Aucun ne lit les données d'un autre.

- Même cadre pour tous : barre d'étapes, colonne de gauche, bandes numérotées, panneau de méthode. Les nouveaux produits passent par `BarreProduit` (Outils.jsx), `ColonneChoix` (ChoixFaits.jsx), `AvecGuide` avec `colonne` et `methode`, et `RoleDe` (Guide.jsx).
- Le bouton du bandeau et du pied de page mène au début du produit affiché (`DEBUTS`, Habillage.jsx).
- Un nom d'entreprise n'est pas une sous-partie : il s'écrit en `h4`, sans numéro.
- Une ressemblance, une réponse absente ou un pays non signalé ne se présentent jamais comme « sans risque ».
