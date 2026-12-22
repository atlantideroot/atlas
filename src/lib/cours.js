/* Derniers prix de référence publiés, pour le bandeau et la tuile d'accueil (assets/data/prix-bandeau.js,
   écrit par scripts/collect_prix.py), et formats communs avec la page Prix. */
import { useEffect, useState } from "react";
import { chargerDonnees } from "./charger.js";

const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
export const nb = (n, d) => n.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
export const signe = (n, d, suf = "") => { const r = Number(n.toFixed(d)); return (r > 0 ? "+" : r < 0 ? "−" : "") + nb(Math.abs(n), d) + suf; };
export const decimales = v => Math.abs(v) >= 1000 ? 0 : Math.abs(v) >= 10 ? 2 : 3;
export const quand = d => { const [a, m, j] = d.split("-"); return j ? `${+j} ${MOIS[m - 1]} ${a}` : m ? `${MOIS[m - 1]} ${a}` : a; };

const RYTHME = { jour: "quotidien", semaine: "hebdo", mois: "mensuel", an: "annuel" };
/* « $/baril » s'affiche « $ » : l'unité complète reste au survol */
const releve = x => {
  const pct = x.p ? 100 * (x.v - x.p) / Math.abs(x.p) : null, r = pct === null ? 0 : Number(pct.toFixed(2));
  return { nom: x.nom, prix: `${nb(x.v, decimales(x.v))} ${x.unite.split("/")[0]}`, var: pct === null ? "—" : signe(pct, 2, " %"), sens: r > 0 ? "up" : r < 0 ? "down" : "flat",
    date: `${RYTHME[x.freq]} · ${x.freq === "mois" ? quand(x.d) : quand(x.d).replace(/ \d{4}$/, "")}`,
    titre: `${x.nom} : ${nb(x.v, decimales(x.v))} ${x.unite}, relevé ${RYTHME[x.freq] === "hebdo" ? "hebdomadaire" : RYTHME[x.freq]} du ${quand(x.d)}, comparé à celui du ${quand(x.dp)}. Source : ${x.source}.` };
};
const lire = () => typeof PRIX_BANDEAU !== "undefined" ? PRIX_BANDEAU.map(releve) : null;   // eslint-disable-line no-undef
/* null pendant le chargement, liste vide si le fichier manque */
export function useReleves() {
  const [l, poser] = useState(lire);
  useEffect(() => { let la = true; chargerDonnees(["prix-bandeau"]).then(() => la && poser(lire() || [])); return () => { la = false; }; }, []);
  return l;
}
