# Design — L’Atlas

Monde visuel : **Courants**. Une eau profonde (menu, globes, en-têtes) où circulent les données, puis des pages claires pour travailler. Refonte de décembre 2026, demandée par le propriétaire : futuriste, professionnel, naturel, énergique, « where data flows », avec 21st.dev comme base.

## Principe

Ce qui bouge est vrai : les rubans animés sont des échanges réels, les chiffres qui roulent sont des cotations reçues. Aucun mouvement décoratif ne prétend être une donnée. Refusé : noir et néon, violet en dégradé, verre dépoli, statistiques inventées.

## Couleurs

| Rôle | Pages claires | Zones sombres (`.nuit`, `.stage`, `.page-head`, `.hero`, `.topbar`) |
|---|---|---|
| Fond | `#eff4ef` | `#05292b`, le plus profond `#042022` |
| Panneaux | `#ffffff` | `#0a383a` |
| Encres | `#0d2b2a`, `#3a5653`, `#526b67` | `#ecf7f0`, `#b9d3ca`, `#97b6ad` |
| Accent (actif, action) | `#0b6f5c` | `#c8f169` |
| Exportateur / importateur | `#9a4f12` / `#3557b8` | `#ffb26b` / `#93b8ff` |
| Hausse / baisse | `#1f7a44` / `#b8322b` | `#8be6ad` / `#ffa596`, toujours avec un signe |

Les zones sombres redéfinissent les mêmes jetons : un composant s’adapte seul. Une couleur par source, la même partout (`COLORS`), éclaircie sur fond sombre. Points critiques : cinq teintes pastel de risque, gris-vert sans donnée.

## Typographie

**Funnel Display** (titres, grands chiffres, graisse 600) et **Funnel Sans** (texte, tableaux, chiffres alignés). Titre de page 38 à 66 px, sections 24 à 30 px, texte 14 à 16 px, total échangé 58 px. Une ligne de contexte se place sous le titre, jamais au-dessus. Exception voulue par le propriétaire : le titre gothique d’Actualités (UnifrakturMaguntia).

## Composants vivants (`assets/js/vivant.js`)

Portés de React en JavaScript simple, d’après des composants MIT de 21st.dev (crédits en tête du fichier et dans Méthode).

- **Courants** (`data-courants='{"par":"source"}'`, `jeu`, `pays`, `n`) : rubans pays → source → pays, avec particules ; survol = valeur du lien.
- **Number Ticker** : chiffres clés à leur première apparition. **Delta Number Ticker** (`Vivant.rouler`) : cotations.
- **Glide Pill Tabs** : `.seg`, `.mode-switch`, `.nav`. **Magic Card** : lueur sous le pointeur. **Border Beam** : bandeau du direct.
- **Fluid Field** : eau animée derrière les globes ; image fixe sur appareil modeste ou tactile.
- **Command** : recherche globale, Ctrl K ou `/`.

## Règles

- Rayons : 16 px (panneaux), 10 px (commandes). Au doigt : 40 à 44 px de haut.
- Accueil : colonne gauche 372 px sans cadre, panneau droit 332 px, fil 96 px. **La taille du globe en dépend** (`fitZoom`, `reglerZoom`) et le propriétaire tient au zoom d’origine.
- Menu 62 px + cotations 34 px (`--topbar-h`, `--cotes-h`) ; pas de bandeau sur Prix (`html.sans-cotes`), où les cours sont dans l’en-tête.
- `prefers-reduced-motion` : ni particules, ni roulement, ni eau animée. Animations suspendues hors écran ou onglet masqué.
- Logo : panthère sur un globe (`BRAND_MARK`), en clair sur le menu.
- Aucune puce colorée devant un texte ; une légende souligne le mot de la couleur de la série.
- Frontières `world-atlas` 1:50 000 000 : image plaquée sur l’accueil, dessin vectoriel sur Points critiques.
