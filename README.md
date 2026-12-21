# L’Atlas — renseignement énergétique en sources ouvertes

Site statique consacré aux flux mondiaux d’énergie, à la production et à la consommation par pays, aux sources d’énergie, aux matériaux critiques et aux points de passage stratégiques.

## Pages

| Page | Contenu |
|---|---|
| `index.html` | Globe 3D des échanges d’énergie entre pays (toutes sources additionnées), filtres par source, classements, fiche pays au clic |
| `pays.html` | Annuaire des pays ; `pays.html?c=FRA` ouvre un profil détaillé |
| `energies.html` | Quatorze sources et vecteurs d’énergie (pétrole, produits raffinés, gaz, charbon, nucléaire, hydraulique, éolien, solaire, géothermie, bioénergie, hydrogène, ammoniac, électricité et interconnexions, stockage par batteries) : producteurs, exportateurs, réserves, enjeux |
| `materiaux.html` | Vingt-trois matériaux critiques (dont, depuis décembre 2026, antimoine, magnésium, aluminium/bauxite, étain, fluorine, titane, niobium, tantale, chrome) : extraction, raffinage, concentration et risques ; `materiaux.html#cle` ouvre une fiche |
| `veille.html` | Fil d’actualités, carte des points critiques et annuaire d’outils OSINT |
| `methode.html` | Lecture du site, statut des données, procédure de mise à jour |

## Lancer le site en local

Aucune compilation n’est nécessaire. Depuis ce dossier :

```bash
python3 -m http.server 8000
```

puis ouvrir <http://localhost:8000>. Une connexion Internet est requise (globe, cartes et polices chargés depuis des CDN).

## Organisation

```
assets/
  css/atlas.css      système de design commun
  css/globe.css      page d’accueil
  js/common.js       navigation, formats, agrégation des flux, petits graphiques
  js/globe.js        globe interactif (globe.gl)
  js/iso.js          correspondance ISO alpha-3 → numérique
  data/flux.js       échanges bilatéraux d’énergie (FLUX, PAYS_GEO)
  data/profils.js    profils énergétiques par pays (PROFILS)
  data/ressources.js sources d’énergie, matériaux, points critiques, outils OSINT
archive-v1/          ancienne version géopolitique du site
```

## Statut des données

| Fichier | Contenu | Statut |
|---|---|---|
| `assets/data/flux.js` | Échanges bilatéraux d’énergie (globe) | **Extrait automatiquement de UN Comtrade** par `scripts/collect_flux.py` — ne pas modifier à la main |
| `assets/data/profils.js` | Profils énergétiques par pays | Ordres de grandeur indicatifs, à vérifier — collecte automatique à venir |
| `assets/data/ressources.js` | Sources d’énergie, matériaux, points critiques, outils OSINT | Ordres de grandeur indicatifs, à vérifier — collecte automatique à venir |

## Mettre à jour les flux

1. Créer un fichier `.env` à la racine (jamais publié, voir `.gitignore`) :
   ```
   COMTRADE_API_KEY=…
   ```
2. Lancer :
   ```bash
   python3 scripts/collect_flux.py --dry-run   # aperçu, n’écrit rien
   python3 scripts/collect_flux.py             # régénère assets/data/flux.js
   ```
   Les réponses de l’API sont mises en cache pour la journée dans `.cache/` (ignoré par git).
3. Pour qu’un nouveau pays apparaisse sur le globe, ajouter ses coordonnées dans `scripts/pays_geo.json`.

### Automatisation (sans IA)

Trois workflows GitHub Actions tiennent le site à jour ; aucun ne demande d’intervention :

| Workflow | Quand | Ce qu’il fait |
|---|---|---|
| `maj-flux.yml` | le 3 du mois, 6 h UTC | Flux du globe depuis UN Comtrade (secret `COMTRADE_API_KEY`). |
| `maj-donnees.yml` | le 3 du mois, 7 h UTC | Chiffres des profils pays, énergies et matériaux (`scripts/collect_donnees.py`, secret `EIA_API_KEY`). |
| `maj-actus.yml` | chaque jour, 5 h UTC | Fil d’actualités de la page Veille (`scripts/collect_actus.py`) : titres et liens de flux RSS. |

Les deux workflows mensuels ouvrent une pull request avec le journal des écarts, contrôlent les fichiers (`scripts/valider_donnees.js` : mix à 100 %, dépendance cohérente, séries complètes), puis la fusionnent automatiquement. Garde-fous : une valeur qui triple ou chute des deux tiers est rejetée (l’ancienne est conservée), et un contrôle en échec bloque la publication.

Le même workflow lance ensuite `scripts/collect_complements.py` : réserves de pétrole et de gaz et exportations de brut (BGR), parts de raffinage de six minerais (AIE), bioénergie (ONU), germanium (World Mining Data), uranium (BGS via Our World in Data), et pour les ajouts de décembre 2026 : neuf matériaux et l’ammoniac (USGS), électricité et échanges nets (Ember via Our World in Data), produits raffinés (JODI ou ONU), géothermie (ONU ou IRENA). Chaque source est indépendante : une source en panne laisse ses chiffres en place sans bloquer les autres.

Sources des chiffres automatiques : Energy Institute (bilan primaire), Ember (électricité) et Global Carbon Project (CO₂), via les fichiers ouverts de Our World in Data ; EIA (production de pétrole, de gaz et de charbon, solde importateur, classements) ; Banque mondiale (population) ; USGS Mineral Commodity Summaries (matériaux, ammoniac).

Restent manuels : textes d’analyse (date de rédaction dans `TEXTES_REDIGES`, `assets/js/common.js`), polysilicium, hydrogène, stockage par batteries, exportations de GNL, raffinage du manganèse, du vanadium, du tungstène, du platine, du gallium, du germanium et de l’uranium, points critiques, bilan primaire du Nigeria et de la RD Congo. Sur le site, ces blocs portent la mention « Estimation fixe ».

Essai local sans rien écrire :

```bash
set -a && . ./.env && set +a
python3 scripts/collect_donnees.py --dry-run
```

## Licences

- **Code** (HTML, CSS, JavaScript, scripts) : licence MIT, voir `LICENSE`.
- **Textes et données éditoriales** : Creative Commons Attribution 4.0 (CC BY 4.0).
- Les données issues de sources tierces restent soumises aux conditions de leurs producteurs (UN Comtrade, Energy Institute, AIE, EIA, USGS, etc.).
