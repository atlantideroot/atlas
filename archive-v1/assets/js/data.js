/* Rubriques : [clé, nom affiché]. Les 7 premières sont les thèmes de départ, les 7 suivantes des ajouts transversaux. */
const MODULES = [
  ["terror", "Terrorisme et contre-terrorisme"],
  ["conflit", "Conflits armés"],
  ["finance", "Finance et sanctions"],
  ["contrats", "Contrats militaires"],
  ["pmc", "PMC et acteurs privés"],
  ["ressources", "Ressources"],
  ["cyber", "Cyber"],
  ["alliances", "Alliances et traités"],
  ["nucleaire", "Nucléaire et armes de destruction massive"],
  ["renseignement", "Renseignement"],
  ["influence", "Influence et désinformation"],
  ["crime", "Crime organisé et trafics"],
  ["energie", "Énergie et routes maritimes"],
  ["espace", "Espace et satellites"]
];

/* Liste des pays : un fichier assets/data/<nom-sans-accent>.js et une page pays/<nom-sans-accent>.html par pays. */
const PAYS = [
  "Chine",
  "États-Unis",
  "Russie",
  "France",
  "Inde",
  "Iran",
  "Israël",
  "Turquie",
  "Corée du Nord",
  "Pakistan",
  "Mali",
  "Ukraine"
];

const DATA = {};
const registerPays = (nom, fiche) => { DATA[nom] = fiche; };
const slug = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* Inclut les fiches de tous les pays (accueil, liste des pays, rubriques).
   Chargement synchrone : à appeler dans un <script> juste après common.js. */
function includeAll() {
  const base = document.documentElement.dataset.base || "";
  PAYS.forEach(n => document.write('<script src="' + base + 'assets/data/' + slug(n) + '.js"><\/script>'));
}
const loadAll = () => Promise.resolve(); /* compatibilité : les données sont déjà chargées par includeAll() */