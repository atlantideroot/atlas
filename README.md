# L’Atlas — renseignement énergétique en sources ouvertes

Site statique consacré aux flux mondiaux d’énergie, à la production et à la consommation par pays, aux sources d’énergie, aux matériaux critiques et aux points de passage stratégiques.

## Pages

| Page | Contenu |
|---|---|
| `index.html` | Globe 3D des échanges d’énergie entre pays (toutes sources additionnées), filtres par source, classements, fiche pays au clic |
| `pays.html` | Annuaire des pays ; `pays.html?c=FRA` ouvre un profil détaillé |
| `energies.html` | Les neuf grandes sources d’énergie : producteurs, exportateurs, réserves, enjeux |
| `materiaux.html` | Matériaux critiques : extraction, raffinage, concentration et risques |
| `veille.html` | Carte des points critiques et annuaire d’outils OSINT |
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

### Automatisation

Le workflow `.github/workflows/maj-flux.yml` relance la collecte le 3 de chaque mois (ou à la demande depuis l’onglet *Actions*). Si des chiffres ont changé, il ouvre une pull request avec un résumé des écarts, vérifie que le fichier généré est valide, puis la fusionne automatiquement : le site se met à jour sans intervention. Les garde-fous du script (nombre minimal de flux, total qui ne doit pas chuter de plus de 30 %) bloquent la publication si les chiffres sont anormaux. Il utilise le secret de dépôt `COMTRADE_API_KEY`.

## Licences

- **Code** (HTML, CSS, JavaScript, scripts) : licence MIT, voir `LICENSE`.
- **Textes et données éditoriales** : Creative Commons Attribution 4.0 (CC BY 4.0).
- Les données issues de sources tierces restent soumises aux conditions de leurs producteurs (UN Comtrade, Energy Institute, AIE, EIA, USGS, etc.).
