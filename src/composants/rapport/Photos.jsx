/* Rapport : couverture, intercalaires et quatrième de couverture, sur le dégradé de bleus (styles/rapport-pages.css) ; une photo en transparence par intercalaire. */
import { useContext } from "react";
import { LG } from "../../lib/langue.js";
import { Credit, PhotoRapport } from "../PhotoFond.jsx";
import { Ancres, Vers, fin } from "./Document.jsx";

const ADRESSE = "https://atlantideroot.github.io/atlas/" + (LG === "fr" ? "" : LG + "/");
/* la phrase de chaque partie */
export const INTERCALAIRES = {
  "rp-achats": { phrase: "Ce que vous achetez, à quels pays, et combien de temps vos stocks tiennent sans livraison." },
  "rp-exposition": { phrase: "Ce qui pèse le plus dans votre score, et ce qui n’est pas un problème." },
  "rp-amont": { phrase: "Les pays qui se trouvent derrière vos fournisseurs, jusqu’à l’usine et à la mine." },
  "rp-crises": { phrase: "Ce qui arriverait à vos livraisons et à vos stocks, jour après jour, dans les crises testées." },
  "rp-ruptures": { phrase: "Chaque pays et chaque passage, arrêté seul pendant 90 jours, pour voir lequel vide un stock." },
  "rp-impact": { phrase: "Ce que chaque crise coûterait à vos activités, et le plan de protection qui tient dans un budget." },
  "rp-options": { phrase: "Stocker plus, acheter ailleurs, consommer moins : ce que chaque levier change, et ce qu’il demande." },
  "rp-fiches": { phrase: "Une fiche par achat : fournisseurs, routes, marché mondial, stock et conclusion." },
  "rp-mois": { phrase: "Les prix, les notes de risque et l’actualité qui touchent vos achats." },
  "rp-plan": { phrase: "Des actions datées, avec leur raison, une fonction suggérée et un indicateur à suivre." },
  "rp-conclusion": { phrase: "Les nouveaux fournisseurs à étudier, et votre exposition une fois les mesures en place." },
  "rp-limites": { phrase: "Ce que les chiffres ne disent pas, d’où ils viennent, et tous les tableaux.", avec: "rp-annexes" }
};
export const Intercalaire = ({ c, i, compagnon }) => { const sous = c.blocs.filter(x => x.t === "h"), id = useContext(Ancres) ? c.id : undefined;
  return <div className="in" id={id}>
    <div className="in-t"><PhotoRapport cle={c.id.replace("rp-", "")} /><Credit cle={c.id.replace("rp-", "")} /><h2 data-signet="1"><i>{c.n}</i>{fin(c.titre)}</h2><p>{fin(i.phrase)}</p></div>
    {(sous.length > 1 || compagnon) && sous.length <= 12 && <ul className="in-s">{sous.map(x => <li key={x.id}><Vers id={x.id}>{fin(x.titre)}</Vers></li>)}{compagnon && <li><Vers id={compagnon.id}>{compagnon.titre}</Vers></li>}</ul>}</div>; };

export const Couverture = ({ nom, mois, exemple }) => <div className="co">
  <div className="co-t"><h1>Rapport d’exposition</h1><p>{nom}</p></div>
  <div className="co-b"><p>{mois[0].toUpperCase() + mois.slice(1)}</p>{exemple && <span>Exemple : entreprise et achats inventés. Les données de marché sont réelles.</span>}</div></div>;

export const Dos = () => <div className="co dos">
  <div className="co-t"><h2>L’Atlas</h2><p>De quels pays et de quels détroits dépendent l’énergie et les matériaux critiques.</p><a href={ADRESSE}>{ADRESSE.replace(/^https:\/\/|\/$/g, "")}</a></div>
  <div className="co-b"><p className="av">Ce rapport n’est ni une recommandation d’achat, ni un conseil en investissement.</p></div></div>;
