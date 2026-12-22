import { Component } from "react";
import { createRoot } from "react-dom/client";
import "./styles/index.css";
import { PAGES } from "./pages.mjs";
import { useDonnees } from "./lib/charger.js";
import { Habillage } from "./composants/Habillage.jsx";
import Accueil from "./pages/Accueil.jsx";
import Actualites from "./pages/Actualites.jsx";
import Prix from "./pages/Prix.jsx";
import Pays from "./pages/Pays.jsx";
import Energies from "./pages/Energies.jsx";
import Materiaux from "./pages/Materiaux.jsx";
import Points from "./pages/Points.jsx";
import Methode from "./pages/Methode.jsx";
import Credits from "./pages/Credits.jsx";
import Legal from "./pages/Legal.jsx";

const VUES = { accueil: Accueil, actualites: Actualites, prix: Prix, pays: Pays, energies: Energies, materiaux: Materiaux, points: Points, methode: Methode, mentions: Legal, confidentialite: Legal, conditions: Legal, credits: Credits };

/* Une erreur s'affiche à l'écran plutôt qu'une page vide. */
class Garde extends Component {
  state = { e: null };
  static getDerivedStateFromError(e) { return { e }; }
  render() { return this.state.e ? <p className="empty" role="alert">Cette page n’a pas pu s’afficher ({String(this.state.e.message)}). Rechargez-la ; si le problème continue, revenez dans quelques minutes.</p> : this.props.children; }
}
function Site() {
  const page = document.documentElement.dataset.page, pret = useDonnees(PAGES[page].donnees), Vue = VUES[page];
  return <Habillage page={page} pret={pret}><Garde>{pret ? <Vue /> : <p className="attente" role="status"><i className="voyant" />Chargement des données…</p>}</Garde></Habillage>;
}
createRoot(document.getElementById("app")).render(<Site />);
