/* Rapport : les pages de photographies (couverture, intercalaires, quatrième de couverture), reprises de la page d'accueil.
   Fichiers : assets/img/rapport/<cle>.webp à l'écran, <cle>.jpg (300 points par pouce) dans le PDF et à l'impression. */
import { useContext } from "react";
import { LG } from "../../lib/langue.js";
import { Lien } from "../base.jsx";
import { PHOTOS } from "../accueil/photos.js";
import { Ancres, Vers, fin } from "./Document.jsx";

const ADRESSE = "https://atlantideroot.github.io/atlas/" + (LG === "fr" ? "" : LG + "/");
/* forme : pleine (texte sur la photo), haut (photo en haut), bas, gauche, droite, cadre ; photo : clé de accueil/photos.js, pour le crédit */
export const INTERCALAIRES = {
  "rp-achats": { cle: "achats", forme: "bas", w: 794, h: 680, lieu: "Port d’Halifax, au Canada", phrase: "Ce que vous achetez, à quels pays, et combien de temps vos stocks tiennent sans livraison." },
  "rp-exposition": { cle: "exposition", forme: "haut", w: 794, h: 636, lieu: "Mine de cuivre de Chuquicamata, au Chili", phrase: "Ce qui pèse le plus dans votre score, et ce qui n’est pas un problème." },
  "rp-crises": { cle: "crises", forme: "pleine", w: 794, h: 1123, lieu: "Canal de Suez, vu par satellite", phrase: "Ce qui arriverait à vos livraisons et à vos stocks, jour après jour, dans les crises testées." },
  "rp-ruptures": { cle: "ruptures", forme: "droite", w: 436, h: 1123, lieu: "Détroit de Gibraltar, vu de l’espace", phrase: "Chaque pays et chaque passage, arrêté seul pendant 90 jours, pour voir lequel vide un stock." },
  "rp-options": { cle: "options", forme: "haut", w: 794, h: 580, lieu: "Méthanier à Tenerife, en Espagne", phrase: "Stocker plus, acheter ailleurs, consommer moins : ce que chaque levier change, et ce qu’il demande." },
  "rp-fiches": { cle: "fiches", forme: "bas", w: 794, h: 680, lieu: "Camion minier à Chuquicamata, au Chili", phrase: "Une fiche par achat : fournisseurs, routes, marché mondial, stock et conclusion." },
  "rp-mois": { cle: "mois", forme: "pleine", w: 794, h: 1123, lieu: "Raffinerie au bord du Saint-Laurent, à Québec", phrase: "Les prix, les notes de risque et l’actualité qui touchent vos achats." },
  "rp-plan": { cle: "plan", forme: "gauche", w: 436, h: 1123, lieu: "Portique du port d’Halifax, au Canada", phrase: "Des actions datées, avec leur raison, une fonction suggérée et un indicateur à suivre." },
  "rp-conclusion": { cle: "conclusion", forme: "pleine", w: 794, h: 1123, lieu: "Ligne à haute tension à Ferch, en Allemagne", phrase: "Ce qu’il faut retenir, et les nouveaux fournisseurs à étudier." },
  "rp-limites": { cle: "limites", forme: "cadre", w: 680, h: 540, lieu: "Gradins de la mine de Chuquicamata, au Chili", phrase: "Ce que les chiffres ne disent pas, d’où ils viennent, et tous les tableaux.", avec: "rp-annexes" }
};
export const Image = ({ cle, w, h, tot }) => <img src={`assets/img/rapport/${cle}.webp`} data-impression={`assets/img/rapport/${cle}.jpg`} width={w} height={h} alt="" loading={tot ? "eager" : "lazy"} decoding="async" />;

export const Intercalaire = ({ c, i, compagnon }) => { const sous = c.blocs.filter(x => x.t === "h"), id = useContext(Ancres) ? c.id : undefined;
  return <div className={`in in-${i.forme} in-${i.cle}`} id={id} style={{ "--ph": `${i.h}px` }}><Image {...i} />
    <div className="in-t"><div><h2 data-signet="1"><i>{c.n}</i>{fin(c.titre)}</h2><p>{fin(i.phrase)}</p>{i.forme === "pleine" && <p className="in-l">{i.lieu}</p>}</div>
      {i.forme !== "pleine" && (sous.length > 1 || compagnon) && sous.length <= 8 && <ul>{sous.map(x => <li key={x.id}><Vers id={x.id}>{fin(x.titre)}</Vers></li>)}{compagnon && <li><Vers id={compagnon.id}>{compagnon.titre}</Vers></li>}</ul>}</div>
    {i.forme !== "pleine" && <p className="in-l">{i.lieu}</p>}</div>; };

export const Couverture = ({ nom, mois, jour, exemple }) => <div className="co"><Image cle="uyuni" w={794} h={1123} tot />
  <div className="co-t"><h1>Rapport d’exposition</h1><p>{nom}</p></div>
  <div className="co-b"><p>{mois[0].toUpperCase() + mois.slice(1)}</p><div><span>{`Établi le ${jour} avec L’Atlas`}</span>{exemple && <span>Exemple : entreprise et achats inventés. Les données de marché sont réelles.</span>}</div></div></div>;

const SUJETS = { uyuni: "Salar d’Uyuni", conteneurs: "Port d’Halifax", chuquicamata: "Mine de Chuquicamata", suez: "Canal de Suez", gibraltar: "Détroit de Gibraltar", gnl: "Méthanier", camion: "Camion minier", raffinerie: "Raffinerie de Québec", pylone: "Ligne à haute tension" };
export const Dos = () => <div className="co dos"><Image cle="uyuni" w={794} h={1123} />
  <div className="co-t"><h2>L’Atlas</h2><p>De quels pays et de quels détroits dépendent l’énergie et les matériaux critiques.</p><a href={ADRESSE}>{ADRESSE.replace(/^https:\/\/|\/$/g, "")}</a></div>
  <div className="co-b"><p className="av">Ce rapport n’est ni une recommandation d’achat, ni un conseil en investissement.</p>
    <div className="cre"><b>Photographies, recadrées</b><ul>{Object.entries(SUJETS).map(([k, s]) => { const p = PHOTOS[k]; return <li key={k}>{s} : <Lien href={p.page}>{p.auteur}</Lien>, <Lien href={p.licenceUrl}>{p.licence}</Lien></li>; })}</ul></div></div></div>;
