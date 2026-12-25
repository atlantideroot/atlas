/* Éléments communs au produit « Mes fournisseurs » : barre d'étapes, colonne des choix, dossier vide, niveau. */
import { useMemo } from "react";
import { couleurRisque } from "../lib/donnees.js";
import { MOTS } from "../lib/points.js";
import { effacer, essayer, etatCtrl, evaluerTout, useFournisseurs } from "../lib/fournisseurs.js";
import { me } from "../lib/constats.js";
import { BarreProduit } from "./Outils.jsx";
import { ColonneChoix } from "./ChoixFaits.jsx";
import { AvecGuide } from "./Guide.jsx";
import { Fleche } from "./base.jsx";

export const NiveauF = ({ e }) => e.risque === null ? <span className="fo-inconnu">Non noté</span> : <span className="niveau" style={{ "--rc": couleurRisque(e.niveau) }}><b>{e.risque}</b>{e.sanction ? "sanction confirmée" : MOTS[e.niveau]}</span>;
export const ETATS = { jamais: "À contrôler", rien: "Rien trouvé", attente: "À vérifier", confirme: "Sanction confirmée" };

function Colonne({ d, page }) {
  const e = useMemo(() => evaluerTout(d), [d]), n = d.l.length, compte = s => d.l.filter(f => etatCtrl(f) === s).length;
  const tous = [
    { cle: "fournisseurs", titre: "Ma liste", href: "fournisseurs.html", vide: "Aucun fournisseur pour l’instant.", lignes: n ? [["n", "Fournisseurs", String(n)], ["p", "Pays", String(new Set(d.l.map(f => f.pays).filter(Boolean)).size)], ["d", "Dépense par an", me(d.l.reduce((s, f) => s + f.depense, 0))], ["s", "Seules sources", String(d.l.filter(f => f.seul).length)]] : [] },
    { cle: "controle", titre: "Sanctions", href: "controle.html", vide: "Aucun contrôle pour l’instant.", lignes: n && compte("jamais") < n ? [["c", "Contrôlés", `${n - compte("jamais")} sur ${n}`], ["a", "À vérifier", String(compte("attente"))], ["o", "Confirmés", String(compte("confirme"))]] : [] },
    { cle: "evaluation", titre: "Évaluation", href: "evaluation.html", vide: "Aucune réponse pour l’instant.", lignes: d.l.some(f => Object.keys(f.rep).length) ? [["a", "À traiter d’abord", e.filter(x => x.quadrant === "a").slice(0, 3).map(x => x.f.nom).join(", ") || "Aucun"], ["c", "Critères renseignés", `${Math.round(e.reduce((s, x) => s + x.complet, 0) / n)} %`]] : [] },
    { cle: "suivi", titre: "Suivi et actions", href: "suivi.html", vide: "Aucune action décidée.", lignes: d.actions.length ? [["a", "Actions en cours", String(d.actions.filter(a => !a.fait).length)], ["f", "Terminées", String(d.actions.filter(a => a.fait).length)]] : [] }
  ].map((b, i) => ({ ...b, no: i + 1 }));
  const i = tous.findIndex(b => b.cle === page);
  return <ColonneChoix titre="Où vous en êtes" blocs={[{ ...tous[i], href: undefined }, ...tous.filter((_, j) => j < i)]} />;
}
export function PageF({ page, etapes, children }) {
  const d = useFournisseurs();
  return <><BarreProduit page={page} nom="Outils Mes fournisseurs"><span className="dossier-n">{d.l.length ? d.nom || "Liste sans nom" : "Aucun fournisseur"}</span>{d.exemple && <button type="button" className="linkish" onClick={effacer}>Quitter l’exemple</button>}</BarreProduit>
    <AvecGuide page={page} etapes={etapes} methode="fournisseurs" colonne={<Colonne d={d} page={page} />}>{children}</AvecGuide></>;
}
export const VideF = () => <section className="card dossier-vide"><h2 className="titre">Il faut d’abord une liste</h2><p>Indiquez vos fournisseurs et leur pays. Tout reste dans votre navigateur : rien n’est envoyé.</p>
  <div className="actions"><a className="btn" href="fournisseurs.html">Créer ma liste <Fleche /></a><button type="button" className="btn ghost" onClick={essayer}>Essayer avec un exemple</button></div></section>;
