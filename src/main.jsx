import { Component } from "react";
import { createRoot } from "react-dom/client";
import "./styles/index.css";
import { PAGES } from "./pages.mjs";
import { useDonnees } from "./lib/charger.js";
import { Habillage } from "./composants/Habillage.jsx";
import Accueil from "./pages/Accueil.jsx";
import Globe from "./pages/Globe.jsx";
import Actualites from "./pages/Actualites.jsx";
import Prix from "./pages/Prix.jsx";
import Pays from "./pages/Pays.jsx";
import Energies from "./pages/Energies.jsx";
import Materiaux from "./pages/Materiaux.jsx";
import Points from "./pages/Points.jsx";
import Dossier from "./pages/Dossier.jsx";
import Exposition from "./pages/Exposition.jsx";
import Scenarios from "./pages/Scenarios.jsx";
import Impact from "./pages/Impact.jsx";
import Dependances from "./pages/Dependances.jsx";
import Alternatives from "./pages/Alternatives.jsx";
import Alertes from "./pages/Alertes.jsx";
import Synthese from "./pages/Synthese.jsx";
import Rapport from "./pages/Rapport.jsx";
import Fournisseurs from "./pages/Fournisseurs.jsx";
import Controle from "./pages/Controle.jsx";
import Evaluation from "./pages/Evaluation.jsx";
import Suivi from "./pages/Suivi.jsx";
import Obligations from "./pages/Obligations.jsx";
import Origines from "./pages/Origines.jsx";
import Carbone from "./pages/Carbone.jsx";
import Preuves from "./pages/Preuves.jsx";
import Methode from "./pages/Methode.jsx";
import Credits from "./pages/Credits.jsx";
import Legal from "./pages/Legal.jsx";

const VUES = { fournisseurs: Fournisseurs, controle: Controle, evaluation: Evaluation, suivi: Suivi, obligations: Obligations, origines: Origines, carbone: Carbone, preuves: Preuves, accueil: Accueil, globe: Globe, dossier: Dossier, exposition: Exposition, scenarios: Scenarios, impact: Impact, dependances: Dependances, alternatives: Alternatives, alertes: Alertes, synthese: Synthese, rapport: Rapport, actualites: Actualites, prix: Prix, pays: Pays, energies: Energies, materiaux: Materiaux, points: Points, methode: Methode, mentions: Legal, confidentialite: Legal, conditions: Legal, credits: Credits };

/* Une erreur s'affiche à l'écran plutôt qu'une page vide. */
class Garde extends Component {
  state = { e: null };
  static getDerivedStateFromError(e) { return { e }; }
  render() { return this.state.e ? <p className="empty" role="alert">Cette page n’a pas pu s’afficher ({String(this.state.e.message)}). Rechargez-la ; si le problème continue, revenez dans quelques minutes.</p> : this.props.children; }
}
function Site() {
  const page = document.documentElement.dataset.page, pret = useDonnees(PAGES[page].donnees), Vue = VUES[page];
  return <Habillage page={page} pret={pret}><Garde>{pret || page === "accueil" ? <Vue pret={pret} /> : <p className="attente" role="status"><i className="voyant" />Chargement des données…</p>}</Garde></Habillage>;
}
/* Le globe était la page d'accueil jusqu'en décembre 2026 : les anciens liens (index.html#FRA, ?mode=mat, ?src=…) y mènent toujours */
/* la saisie était dans « Mon exposition » : anciens liens et dossiers partagés */
const saisie = document.documentElement.dataset.page === "exposition" && /^#(saisie|d=)/.test(location.hash);
const ancien = document.documentElement.dataset.page === "accueil" && (/^#[A-Z]{3}$/.test(location.hash) || /[?&](mode|src)=/.test(location.search));
if (ancien) location.replace("globe.html" + location.search + location.hash);
else if (saisie) location.replace("dossier.html" + (location.hash === "#saisie" ? "" : location.hash));
else createRoot(document.getElementById("app")).render(<Site />);
