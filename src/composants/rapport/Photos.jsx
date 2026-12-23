/* Rapport : les pages de photographies (couverture, intercalaires, quatrième de couverture), reprises de la page d'accueil.
   Fichiers : assets/img/rapport/<cle>.webp à l'écran, <cle>.jpg (300 points par pouce) dans le PDF et à l'impression. */
import { useContext } from "react";
import { LG } from "../../lib/langue.js";
import { Lien } from "../base.jsx";
import { PHOTOS, PHOTOS_RAPPORT } from "../accueil/photos.js";
import { Ancres, Vers, fin } from "./Document.jsx";

const ADRESSE = "https://atlantideroot.github.io/atlas/" + (LG === "fr" ? "" : LG + "/");
/* une photo différente par partie, une seule mise en page : photo en haut (794 × 640 px), titre, phrase et contenu dessous */
const W = 794, H = 640;
export const INTERCALAIRES = {
  "rp-achats": { cle: "achats", lieu: "Port d’Halifax, au Canada", phrase: "Ce que vous achetez, à quels pays, et combien de temps vos stocks tiennent sans livraison." },
  "rp-exposition": { cle: "exposition", lieu: "Mine de cuivre de Chuquicamata, au Chili", phrase: "Ce qui pèse le plus dans votre score, et ce qui n’est pas un problème." },
  "rp-crises": { cle: "crises", lieu: "Canal de Suez, vu par satellite", phrase: "Ce qui arriverait à vos livraisons et à vos stocks, jour après jour, dans les crises testées." },
  "rp-ruptures": { cle: "ruptures", lieu: "Détroit de Gibraltar, vu de l’espace", phrase: "Chaque pays et chaque passage, arrêté seul pendant 90 jours, pour voir lequel vide un stock." },
  "rp-options": { cle: "options", lieu: "Méthanier à Tenerife, en Espagne", phrase: "Stocker plus, acheter ailleurs, consommer moins : ce que chaque levier change, et ce qu’il demande." },
  "rp-fiches": { cle: "fiches", lieu: "Camion minier à Chuquicamata, au Chili", phrase: "Une fiche par achat : fournisseurs, routes, marché mondial, stock et conclusion." },
  "rp-mois": { cle: "mois", lieu: "Raffinerie au bord du Saint-Laurent, à Québec", phrase: "Les prix, les notes de risque et l’actualité qui touchent vos achats." },
  "rp-plan": { cle: "plan", lieu: "Port de Penang, en Malaisie", phrase: "Des actions datées, avec leur raison, une fonction suggérée et un indicateur à suivre." },
  "rp-conclusion": { cle: "conclusion", lieu: "Ligne à haute tension à Ferch, en Allemagne", phrase: "Les nouveaux fournisseurs à étudier, et votre exposition une fois les mesures en place." },
  "rp-limites": { cle: "limites", lieu: "Raffinerie de West Bountiful, aux États-Unis", phrase: "Ce que les chiffres ne disent pas, d’où ils viennent, et tous les tableaux.", avec: "rp-annexes" }
};
export const Image = ({ cle, w, h, tot }) => <img src={`assets/img/rapport/${cle}.webp`} data-impression={`assets/img/rapport/${cle}.jpg`} width={w} height={h} alt="" loading={tot ? "eager" : "lazy"} decoding="async" />;

export const Intercalaire = ({ c, i, compagnon }) => { const sous = c.blocs.filter(x => x.t === "h"), id = useContext(Ancres) ? c.id : undefined;
  return <div className="in" id={id}><Image cle={i.cle} w={W} h={H} /><p className="in-l">{i.lieu}</p>
    <div className="in-t"><div><h2 data-signet="1"><i>{c.n}</i>{fin(c.titre)}</h2><p>{fin(i.phrase)}</p></div>
      {(sous.length > 1 || compagnon) && sous.length <= 10 && <ul>{sous.map(x => <li key={x.id}><Vers id={x.id}>{fin(x.titre)}</Vers></li>)}{compagnon && <li><Vers id={compagnon.id}>{compagnon.titre}</Vers></li>}</ul>}</div></div>; };

export const Couverture = ({ nom, mois, exemple }) => <div className="co"><Image cle="uyuni" w={794} h={1123} tot />
  <div className="co-t"><h1>Rapport d’exposition</h1><p>{nom}</p></div>
  <div className="co-b"><p>{mois[0].toUpperCase() + mois.slice(1)}</p>{exemple && <span>Exemple : entreprise et achats inventés. Les données de marché sont réelles.</span>}</div></div>;

const SUJETS = { uyuni: "Salar d’Uyuni", conteneurs: "Port d’Halifax", chuquicamata: "Mine de Chuquicamata", suez: "Canal de Suez", gibraltar: "Détroit de Gibraltar", gnl: "Méthanier", camion: "Camion minier", raffinerie: "Raffinerie de Québec", penang: "Port de Penang", pylone: "Ligne à haute tension", bountiful: "Raffinerie de West Bountiful" };
export const Dos = () => <div className="co dos"><Image cle="dos" w={794} h={1123} />
  <div className="co-t"><h2>L’Atlas</h2><p>De quels pays et de quels détroits dépendent l’énergie et les matériaux critiques.</p><a href={ADRESSE}>{ADRESSE.replace(/^https:\/\/|\/$/g, "")}</a></div>
  <div className="co-b"><p className="av">Ce rapport n’est ni une recommandation d’achat, ni un conseil en investissement.</p>
    <div className="cre"><b>Photographies, recadrées</b><ul>{Object.entries(SUJETS).map(([k, s]) => { const p = PHOTOS[k] || PHOTOS_RAPPORT[k]; return <li key={k}>{s} : <Lien href={p.page}>{p.auteur}</Lien>, <Lien href={p.licenceUrl}>{p.licence}</Lien></li>; })}</ul></div></div></div>;
