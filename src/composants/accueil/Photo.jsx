/* Photographies : originaux d'au moins 7 680 px de large, jamais agrandis ; le navigateur choisit la taille utile (960 à 7 680 px).
   L'auteur, la licence, l'œuvre d'origine et l'image entière restent accessibles sur chaque photo. */
import { Lien } from "../base.jsx";
import { PHOTOS } from "./photos.js";
export function Photo({ cle, sizes = "100vw", eager, className = "", credit = true, alt = "" }) {
  const p = PHOTOS[cle], b = `assets/img/accueil/${cle}`;
  return <figure className={"ph8 " + className} style={{ "--fond": p.fond, "--pos": p.pos }}>
    <img src={`${b}-1920.webp`} srcSet={[960, 1920, 3840, 7680].map(l => `${b}-${l}.webp ${l}w`).join(", ")} sizes={sizes} width={7680} height={p.h} alt={alt} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding={eager ? "sync" : "async"} />
    {credit && <Credit cle={cle} as="figcaption" />}
  </figure>;
}
export function Credit({ cle, as: B = "p", sujet }) {
  const p = PHOTOS[cle];
  return <B className="cr">{sujet && <>{sujet} </>}Photo : <Lien href={p.page}>{p.auteur}</Lien>, <Lien href={p.licenceUrl}>{p.licence}</Lien>{p.recadree && ", recadrée"} · <Lien href={`assets/img/accueil/${cle}-7680.webp`}>Image 8K</Lien></B>;
}
