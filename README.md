# L’Atlas — renseignement énergétique en sources ouvertes

Site statique consacré aux flux mondiaux d’énergie, à la production et à la consommation par pays, aux sources d’énergie, aux matériaux critiques et aux points de passage stratégiques.

## Pages

| Page | Contenu |
|---|---|
| `index.html` | Accueil : présentation commerciale du site. Les anciens liens du globe (`#FRA`, `?mode=`, `?src=`) sont renvoyés vers `globe.html` |
| `globe.html` | Globe 3D des échanges entre pays, en deux modes : **Énergie** (toutes sources additionnées, ammoniac compris) et **Matériaux** (minerais, concentrés et métaux critiques ; montants jamais additionnés à l’énergie). Filtres, classements, fiche pays au clic. Liens directs : `index.html?mode=mat`, `index.html?mode=mat&src=cuivre`, `index.html?src=ammoniac#USA` |
| `pays.html` | Annuaire des pays ; `pays.html?c=FRA` ouvre un profil détaillé (commerce d’énergie, et commerce de matériaux critiques si le pays en échange) |
| `energies.html` | Quatorze sources et vecteurs d’énergie (pétrole, produits raffinés, gaz, charbon, nucléaire, hydraulique, éolien, solaire, géothermie, bioénergie, hydrogène, ammoniac, électricité et interconnexions, stockage par batteries) : producteurs, exportateurs, réserves, enjeux |
| `materiaux.html` | Vingt-cinq matériaux : critiques (dont, depuis décembre 2026, antimoine, magnésium, aluminium/bauxite, étain, fluorine, titane, niobium, tantale, chrome), plus minerai de fer et or : extraction, raffinage, concentration et risques, commerce bilatéral (5 premiers flux, lien vers le globe) ; `materiaux.html#cle` ouvre une fiche |
| `actualites.html` | « Le Fil de l’Atlas » : une de journal avec photos libres créditées et repères tirés des données du site (choix automatique, sans IA), rubriques, monde en bref, toutes les dépêches, votes des lecteurs et palmarès, outils OSINT et méthode de veille |
| `prix.html` | Tableau de bord des prix : indices relevés par `scripts/collect_prix.py`, indices sous licence signalés avec leur éditeur |
| `points-critiques.html` | Globe, filtres, chiffres clés et fiches (`src/globes/points.js`) des points critiques : 34 majeurs (`ressources.js`) et les autres (`points.js`, `detroits.js`) ; les détroits et canaux figurent aussi sur le globe des flux |
| `dossier.html`, `exposition.html`, `scenarios.html`, `alternatives.html`, `alertes.html`, `rapport.html` | Rubrique « Ma chaîne » : saisie des achats puis outils calculés dans le navigateur par `src/lib/exposition.js` et `src/lib/routes.js` ; dossier gardé dans `localStorage`, jamais envoyé. Règle de calcul : page Méthode et panneaux latéraux (`src/composants/Guide.jsx`, étapes écrites dans chaque page), à modifier en même temps |
| `veille.html` | Ancienne adresse, redirige vers les deux pages ci-dessus |
| `methode.html` | Lecture du site, statut des données, procédure de mise à jour |

## Lancer le site en local

```bash
python3 -m http.server 8000
```

puis ouvrir <http://localhost:8000>. Globe, cartes et polices sont hébergés avec le site.

## Modifier le site (React)

Le site est écrit en React 19 dans `src/` et fabriqué par esbuild. Les pages `*.html` de la racine et `assets/app/` sont **générés** : ne pas les modifier à la main.

```bash
npm install      # une seule fois
npm run build    # régénère les 19 pages en français, anglais (en/) et espagnol (es/), et assets/app/
npm run verif    # contrôle sans capture des pages touchées (« -- tout » : toutes, en trois langues ; « -- pays prix » : au choix)
npm run publier -- "message"   # fabrique, contrôle, enregistre et envoie sur GitHub ; s'arrête au premier défaut
```

Publier ensuite `src/` **et** les fichiers générés : GitHub Pages sert le dépôt tel quel. Les données (`assets/data/`) sont lues à l’ouverture de la page : leur mise à jour ne demande aucune fabrication.

## Organisation

```
build.mjs            fabrication
src/pages.mjs        liste des pages et rubriques du menu : titre, description, données chargées
src/pages/           une page par fichier (méthode : texte dans methode.html)
src/composants/      menu, bandeau de cours, recherche, rubans d’échanges, articles
src/globes/          moteurs des deux globes (globe.gl)
src/lib/             données, formats, derniers prix publiés, votes
src/styles/          base, globe, points, pages, puis theme.css (peau du site)
assets/app/          code et styles générés
assets/js/iso.js     correspondance ISO alpha-3 → numérique (pages et scripts)
assets/data/         données : flux, profils, ressources, points, prix, actualités, changements
rss/                 flux RSS par ressource, passage et pays (scripts/journal_changements.js)
archive-v1/          ancienne version géopolitique du site
```

## Statut des données

| Fichier | Contenu | Statut |
|---|---|---|
| `assets/data/flux.js` | Échanges bilatéraux d’énergie (globe, mode Énergie), ammoniac compris | **Extrait automatiquement de UN Comtrade** par `scripts/collect_flux.py` — ne pas modifier à la main |
| `assets/data/flux_materiaux.js` | Échanges bilatéraux de matériaux critiques (globe, mode Matériaux ; fiches matériaux ; profils pays) | **Extrait automatiquement de UN Comtrade** par `scripts/collect_flux_materiaux.py` — ne pas modifier à la main. Si le fichier est absent, le mode Matériaux est simplement masqué |
| `assets/data/profils.js` | Profils énergétiques par pays | Ordres de grandeur indicatifs, à vérifier — collecte automatique à venir |
| `assets/data/ressources.js` | Sources d’énergie, matériaux, points critiques, outils OSINT | Ordres de grandeur indicatifs, à vérifier — collecte automatique à venir |
| `assets/data/notes_energies.js` | Notes de risque des 14 énergies, affichées par `src/composants/Analyse.jsx` | Rédigées et datées, sources numérotées — mise à jour manuelle |
| `assets/data/risques.js` | Menace, poids, remplacement et confiance des 123 fiches rédigées de Points critiques ; remplace leur champ `risque` | Manuel, clé = nom exact de la fiche ; les 678 autres sont notées par `src/lib/risque.js` (listes de pays à revoir quand la situation change), puis `npm run build` |
| `assets/data/points.js`, `detroits.js` | Points critiques complémentaires (centrales, GNL, conduites, raffineries, câbles, détroits) | Généré par `python3 scripts/collect_points.py`, à la main ; textes dans `scripts/points_rediges.txt`, raffineries dans `scripts/raffineries.txt` |

## Mettre à jour les flux

1. Créer un fichier `.env` à la racine (jamais publié, voir `.gitignore`) :
   ```
   COMTRADE_API_KEY=…
   ```
2. Lancer :
   ```bash
   python3 scripts/collect_flux.py --dry-run   # aperçu, n’écrit rien
   python3 scripts/collect_flux.py             # régénère assets/data/flux.js
   python3 scripts/collect_flux_materiaux.py   # régénère assets/data/flux_materiaux.js
   ```
   Les réponses de l’API sont mises en cache pour la journée dans `.cache/` (ignoré par git).
3. Pour qu’un nouveau pays apparaisse sur le globe, ajouter ses coordonnées dans `scripts/pays_geo.json`.
4. Flux de matériaux (mode « Matériaux » du globe) : `python3 scripts/collect_flux_materiaux.py` régénère `assets/data/flux_materiaux.js`.

Les deux collectes partagent le cache du jour (`.cache/comtrade`) : une relance le même jour ne coûte aucun appel. Énergie : 72 appels (12 codes × 3 ans × 2 sens) ; matériaux : 120 appels (un appel par matériau regroupant ses codes SH), environ 40 minutes. Chaque requête est abandonnée et relancée au bout de 5 minutes si l’API ne répond plus. Seuils : 0,1 Md$ par flux pour l’énergie, 0,02 Md$ pour les matériaux. Exclus des matériaux : gallium et germanium (codes douaniers partagés), spodumène (code mélangé), uranium (déjà dans l’énergie). Dans le workflow, les deux collectes sont indépendantes : si l’une échoue, l’autre est quand même publiée ; une vérification de fichier en échec bloque toute publication.

### Automatisation (sans IA)

Des workflows GitHub Actions tiennent le site à jour ; aucun ne demande d’intervention :

| Workflow | Quand | Ce qu’il fait |
|---|---|---|
| `maj-flux.yml` | le 3 du mois, 6 h UTC | Flux du globe depuis UN Comtrade (secret `COMTRADE_API_KEY`) : énergie (`collect_flux.py`, ammoniac compris) puis matériaux critiques (`collect_flux_materiaux.py`). |
| `maj-donnees.yml` | le 3 du mois, 7 h UTC | Chiffres des profils pays, énergies et matériaux (`scripts/collect_donnees.py`, secret `EIA_API_KEY`). |
| `maj-actus.yml` | deux fois par jour (dès 4 h et 16 h UTC ; réveil toutes les 30 min pour rattraper un passage sauté par GitHub) | Fil d’actualités de la page Actualités (`scripts/collect_actus.py`), puis image libre et « Repère » de chaque article (`scripts/illustrer_actus.js`, photos décrites dans `assets/data/images.js`), puis fichier allégé pour l’accueil et les fiches (`scripts/apparier_actus.js` → `assets/data/actus-liees.js`) : titres, dates et liens de 15 flux RSS dont les conditions permettent la reprise, même commerciale, sans texte ni photo des médias, classés par domaine et par zone grâce à des mots-clés du titre, archivés par mois dans `assets/data/actus/` (24 mois) ; la page affiche les 30 derniers jours ; filtres Période, Domaine et Zone sur la page. |
| `maj-prix.yml` | toutes les 3 heures | Prix de référence (`scripts/collect_prix.py` → `assets/data/prix.js` et `prix-bandeau.js`) : EIA (API, secret `EIA_API_KEY`), SMARD, Commission européenne, Banque mondiale, FMI, USGS, IRENA. Sans IA ; seule l’EIA demande une clé ; une source en panne garde ses dernières valeurs. |
| `maj-sanctions.yml` | chaque lundi, 5 h UTC | Listes de sanctions de l’UE et de l’OFAC (`scripts/collect_conformite.py sanctions` → `assets/data/sanctions.js`). Sans IA ni clé ; une liste en panne ou anormalement petite garde sa version précédente. |
| `maj-cbam.yml` | du lundi au vendredi, 13 h 30 UTC | Prix officiel de la taxe carbone aux frontières (`scripts/collect_cbam.py` → `assets/data/cbam.js`, Commission européenne). Publie seulement si un prix change ; sans IA ni clé |
| `maj-travail.yml` | le 5 du mois, 6 h UTC | Liste américaine du travail des enfants et du travail forcé (`scripts/collect_travail.py` → `assets/data/travail.js`). Cherche une nouvelle édition sur govinfo.gov, lit le PDF, contrôle que chaque ajout annoncé est retrouvé. Sans IA ni clé ; au moindre doute, l’ancienne liste est conservée. Nouveaux biens à traduire : `scripts/biens_traductions.json` |

Flux des matériaux : une vingtaine de matériaux (lithium, cobalt, nickel, cuivre, graphite, terres rares, manganèse, vanadium, tungstène, platine, silicium, antimoine, magnésium, aluminium/bauxite, étain, fluorine, titane, niobium, tantale, chrome…), chacun rattaché à ses codes SH (minerais et concentrés, formes raffinées ou métal) ; la liste exacte des codes est inscrite dans `FLUX_MAT_META.sources` et affichée sur la page Méthode. L’uranium reste dans les flux d’énergie. Les montants des deux jeux de flux ne sont jamais additionnés.

Les deux workflows mensuels ouvrent une pull request avec le journal des écarts, contrôlent les fichiers (`scripts/valider_donnees.js` : mix à 100 %, dépendance cohérente, séries complètes), puis la fusionnent automatiquement. Garde-fous : une valeur qui triple ou chute des deux tiers est rejetée (l’ancienne est conservée), et un contrôle en échec bloque la publication.

`maj-donnees.yml` met aussi à jour la gouvernance par pays (`scripts/collect_conformite.py gouvernance` → `assets/data/gouvernance.js`, Banque mondiale). Dans `assets/data/travail.js`, seule la partie déforestation est tenue à la main.

Le même workflow lance ensuite `scripts/collect_complements.py` : réserves de pétrole et de gaz et exportations de brut (BGR), parts de raffinage de six minerais (AIE), bioénergie (ONU), germanium (World Mining Data), uranium (BGS via Our World in Data), et pour les ajouts de décembre 2026 : neuf matériaux et l’ammoniac (USGS), électricité et échanges nets (Ember via Our World in Data), produits raffinés (JODI ou ONU), géothermie (ONU ou IRENA). Chaque source est indépendante : une source en panne laisse ses chiffres en place sans bloquer les autres.

Sources des chiffres automatiques : Energy Institute (bilan primaire), Ember (électricité) et Global Carbon Project (CO₂), via les fichiers ouverts de Our World in Data ; EIA (production de pétrole, de gaz et de charbon, solde importateur, classements) ; Banque mondiale (population) ; USGS Mineral Commodity Summaries (matériaux, ammoniac).

Restent manuels : textes d’analyse (date de rédaction dans `TEXTES_REDIGES`, `src/lib/donnees.js`), polysilicium, hydrogène, stockage par batteries, exportations de GNL, raffinage du manganèse, du vanadium, du tungstène, du platine, du gallium, du germanium et de l’uranium, points critiques, bilan primaire du Nigeria et de la RD Congo. Sur le site, ces blocs portent la mention « Estimation fixe ».

Essai local sans rien écrire :

```bash
set -a && . ./.env && set +a
python3 scripts/collect_donnees.py --dry-run
```

## Licences

- **Tous droits réservés** : code, textes, notes d’analyse et présentation, voir `LICENSE`. Aucune réutilisation sans accord écrit.
- Cela vaut pour toutes les versions, y compris celles publiées avant le 22 décembre 2026 : les anciennes licences (MIT et CC BY 4.0) ne sont plus proposées. Seules les copies obtenues avant cette date en gardent le bénéfice.
- Les données, contenus de presse et composants de tiers restent soumis aux conditions de leurs producteurs, voir `LICENCES-TIERS.txt` et la page Méthode.

## Pages légales

`credits.html` : généré depuis `assets/data/images.js`. `mentions-legales.html`, `confidentialite.html` et `conditions.html` : textes dans `src/pages/`, adresse de contact dans `src/pages/Legal.jsx`. À mettre à jour dès qu’un service extérieur, une mesure d’audience ou une offre payante s’ajoute. `scripts/supabase_confidentialite.sql` a mis en place l’effacement automatique des votes (exécuté le 22 décembre 2026).

## Votes des lecteurs (page Actualités)

Branché sur le projet Supabase `coenaprjwialrsjnypza` (clé publique dans `src/lib/votes.js`).

Chaque article porte un bouton « Intéressant », sans compte ni connexion (un vote par article et par navigateur). Les totaux partagés sont stockés dans Supabase :

1. créer un projet gratuit sur supabase.com ;
2. coller `scripts/supabase_votes.sql` dans *SQL Editor* et l’exécuter ;
3. renseigner l’adresse du projet et la clé publique (*anon* / *publishable*) en tête de `src/lib/votes.js`.

Tant que ces deux valeurs sont vides, les votes restent enregistrés sur l’appareil du lecteur.

## Langues (français, anglais, espagnol)

Le français est la source : on n'écrit que lui dans `src/` et `assets/data/`. Aucune traduction n'est demandée à un service au moment de l'affichage.

| Quoi | Où sont les traductions | Quand elles s'appliquent |
|---|---|---|
| Textes de l'interface | `src/i18n/<langue>/interface.json` : par fichier, texte français → traduction (`null` : texte technique) | `npm run build` |
| Pages Méthode et légales | `src/pages/<langue>/*.html` | `npm run build` |
| Pays, régions, rubriques | `src/i18n/<langue>/communs.json` | `npm run build` |
| Fiches, notes, points critiques, prix | `assets/i18n/<langue>/*.js`, un dictionnaire par fichier de `assets/data/` | à l'affichage, sans refabriquer le site |
| « Repères » des articles | modèles de phrases dans `src/i18n/reperes.js`, à garder d'accord avec `scripts/illustrer_actus.js` | à l'affichage |

Dans un dictionnaire de données, `#` remplace chaque nombre et `{0}`, `{1}`… le remet à sa place : une phrase dont seuls les chiffres changent reste traduite après le passage des robots. Un texte nouveau ou réécrit s'affiche en français jusqu'à sa traduction. `npm run build` signale les textes d'interface à traduire, et `node scripts/textes_a_traduire.mjs` ceux des données. Les titres d'actualité restent dans leur langue d'origine.
