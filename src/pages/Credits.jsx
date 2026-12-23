/* Crédits des photos d'illustration : auteur, licence, page d'origine et modifications, comme le demandent les licences Creative Commons. */
import { D } from "../lib/donnees.js";
import { Lien, Titre, cheminImage, useAncre } from "../composants/base.jsx";
import { Tete } from "../composants/Habillage.jsx";

export default function Credits() {
  useAncre(); const l = Object.entries(D.images).sort((a, b) => a[1].titre.localeCompare(b[1].titre, "fr"));
  return <><Tete><Titre>Crédits photos</Titre></Tete>
    <div className="prose legal"><p>Les {l.length} photos qui accompagnent les articles viennent de Wikimedia Commons et sont sous licence libre ou dans le domaine public. Elles illustrent un sujet : elles ne montrent pas forcément le lieu ou l’événement dont parle l’article, et ne viennent pas du média cité.</p><p>Les photos de la page d’accueil sont créditées directement sur chaque image.</p>
      <p><strong>Modifications :</strong> toutes ont été réduites et converties au format WebP. L’affichage peut en couper les bords. Ces versions restent réutilisables sous la licence de l’original. Aucun auteur ne soutient L’Atlas ni son contenu.</p></div>
    <ul className="credits">{l.map(([k, i]) => <li key={k} id={k}><img src={cheminImage(k, 1)} alt="" width="330" height="186" loading="lazy" decoding="async" />
      <div><b><Lien href={i.page}>{i.titre}</Lien></b><span>{i.auteur}</span><span>{i.licenceUrl ? <Lien href={i.licenceUrl}>{i.licence}</Lien> : i.licence}</span></div></li>)}</ul></>;
}
