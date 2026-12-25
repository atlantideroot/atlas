/* Éléments communs au produit « Mes obligations » : barre d'étapes, colonne des choix, champs, avis juridique. */
import { useMemo, useState } from "react";
import { fmt, nomPays } from "../lib/donnees.js";
import { ecrireNombre, lireNombre } from "../lib/echange.js";
import { ETATS, ETATS_CROISES, actions, avancement, carbone, croiser, dateLongue, effacer, essayer, evaluer, neuf, sourceTravail, useObligations, vide } from "../lib/obligations.js";
import { VERIFIE } from "../lib/regles-ue.js";
import { BarreProduit } from "./Outils.jsx";
import { ColonneChoix } from "./ChoixFaits.jsx";
import { AvecGuide } from "./Guide.jsx";
import { Segments } from "./base.jsx";

export const euros = v => `${fmt(Math.round(v), 0)} €`;
export const Etat = ({ e }) => <span className={"ob-etat e-" + e}>{ETATS[e]}</span>;
export const EtatCroise = ({ e }) => <span className={"ob-etat e-" + { signale: "oui", verifier: "veille", rien: "non" }[e]}>{ETATS_CROISES[e]}</span>;

/* nombre facultatif : le texte tapé reste tel quel pendant la saisie, la valeur n'est notée que si elle se lit */
export function Nombre({ titre, unite, valeur, onChoix, aide, videA = null, ...p }) {
  const [t, poser] = useState(null), ecrit = valeur === null ? "" : ecrireNombre(valeur), v = t === null || !t.trim() ? null : lireNombre(t), faux = t !== null && !!t.trim() && (v === null || v < 0);
  return <label className={"champ" + (faux ? " faux" : "")}><span>{titre}</span><span className="champ-n"><input className="field" type="text" inputMode="decimal" value={t ?? ecrit} aria-invalid={faux || undefined} {...p}
    onFocus={() => poser(ecrit)} onBlur={() => poser(null)} onChange={e => { const x = e.target.value; poser(x); if (!x.trim()) onChoix(videA); else { const n = lireNombre(x); if (n !== null && n >= 0) onChoix(n); } }} />{unite && <span>{unite}</span>}</span>
    {faux ? <small>Écrivez un nombre, par exemple 1,5.</small> : aide && <em>{aide}</em>}</label>;
}
/* oui ou non ; un second clic sur la réponse l'efface */
export const OuiNon = ({ titre, aide, valeur, onChoix }) => <div className="ob-on"><p>{titre}</p>{aide && <em>{aide}</em>}<Segments label={titre} options={[[true, "Oui"], [false, "Non"]]} valeur={valeur} onChoix={v => onChoix(v === valeur ? null : v)} /></div>;

function Colonne({ d, page }) {
  const l = useMemo(() => evaluer(d.r), [d]), c = useMemo(() => carbone(d.carbone), [d]), a = useMemo(() => actions(d), [d]), av = avancement(a), r = d.r, compte = e => l.filter(x => x.etat === e).length;
  /* les listes ne sont chargées que sur la page « Produits à risque » : ailleurs, pas de compte plutôt qu'un compte faux */
  const signales = d.couples.map(x => croiser(x).etat), n = e => signales.filter(x => x === e).length;
  const tous = [
    { cle: "obligations", titre: "Ce qui s’applique", href: "obligations.html", vide: "Aucune réponse pour l’instant.", lignes: vide(d) ? [] : [r.siege && ["p", "Siège", nomPays(r.siege)], r.salaries !== null && ["s", "Salariés", fmt(r.salaries, 0)], r.ca !== null && ["c", "Chiffre d’affaires", `${fmt(r.ca, 1)} M€`],
      ["o", "Règles qui vous concernent", String(compte("oui"))], ["v", "À surveiller", String(compte("veille"))], compte("manque") > 0 && ["m", "Réponses manquantes", String(compte("manque"))]].filter(Boolean) },
    { cle: "origines", titre: "Produits à risque", href: "origines.html", vide: "Aucun produit pour l’instant.", lignes: d.couples.length ? [["n", "Produits examinés", String(d.couples.length)], ...(sourceTravail() ? [["s", "Signalés", String(n("signale"))], ["v", "À vérifier", String(n("verifier"))]] : [])] : [] },
    { cle: "carbone", titre: "Taxe carbone", href: "carbone.html", vide: "Aucune importation pour l’instant.", lignes: d.carbone.l.length ? [["t", "Tonnes par an", fmt(c.tonnes, 1)], ["a", "Coût pour 2026", euros(c.annees[0].cout)], ["z", "Coût pour 2034", euros(c.annees.at(-1).cout)]] : [] },
    { cle: "preuves", titre: "Dossier de preuves", href: "preuves.html", vide: "Aucune action pour l’instant.", lignes: a.length ? [["f", "Actions faites", `${av.fait} sur ${av.total}`], ["p", "Avec une preuve", String(av.prouve)]] : [] }
  ].map((b, i) => ({ ...b, no: i + 1 }));
  const i = tous.findIndex(b => b.cle === page);
  return <ColonneChoix titre="Où vous en êtes" blocs={[{ ...tous[i], href: undefined }, ...tous.filter((_, j) => j < i)]} />;
}
export function PageO({ page, etapes, children }) {
  const d = useObligations();
  return <><BarreProduit page={page} nom="Outils Mes obligations"><span className="dossier-n">{d.nom || (neuf(d) ? "Dossier vide" : "Dossier sans nom")}</span>{d.exemple && <button type="button" className="linkish" onClick={effacer}>Quitter l’exemple</button>}</BarreProduit>
    <AvecGuide page={page} etapes={etapes} methode="obligations" colonne={<Colonne d={d} page={page} />}>{children}</AvecGuide></>;
}
export const Essai = ({ d }) => neuf(d) && <div className="actions ob-essai"><button type="button" className="btn ghost" onClick={essayer}>Essayer avec une entreprise fictive</button></div>;
export const Avis = () => <p className="aide-s ob-avis"><b>Information, pas un conseil juridique.</b> {`Seuils et dates relus dans les textes officiels le ${dateLongue(VERIFIE)}. Avant de décider, faites confirmer votre situation par un juriste ou par l’autorité indiquée.`}</p>;
