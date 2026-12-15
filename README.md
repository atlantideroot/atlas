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

⚠️ Les jeux de données actuels sont des **ordres de grandeur indicatifs** (année de référence 2023), rédigés à partir des publications de référence mais **pas encore extraits automatiquement** de celles-ci. Ils doivent être vérifiés avant tout usage. Une collecte automatisée et mensuelle (UN Comtrade, EIA, Ember, JODI, Energy Institute, USGS) est en préparation.

## Licences

- **Code** (HTML, CSS, JavaScript, scripts) : licence MIT, voir `LICENSE`.
- **Textes et données éditoriales** : Creative Commons Attribution 4.0 (CC BY 4.0).
- Les données issues de sources tierces restent soumises aux conditions de leurs producteurs (UN Comtrade, Energy Institute, AIE, EIA, USGS, etc.).
