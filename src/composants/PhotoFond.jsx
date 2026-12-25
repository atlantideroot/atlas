/* Photo en transparence sous un aplat bleu (--photo-op, base.css), avec son crédit. */
import { Lien } from "./base.jsx";
import { PHOTOS } from "./photos.js";
export const Credit = ({ cle }) => { const p = PHOTOS[cle]; return <p className="pf-c">Photo : <Lien href={p.page}>{p.auteur}</Lien>, <Lien href={p.licenceUrl}>{p.licence}</Lien></p>; };
export const PhotoScenario = ({ cle }) => { const b = `assets/img/scenarios/${cle}`; return <img className="pf" src={`${b}-1920.webp`} srcSet={[960, 1920, 3840, 7680].map(l => `${b}-${l}.webp ${l}w`).join(", ")} sizes="(max-width: 1000px) 100vw, 860px" alt="" loading="lazy" decoding="async" />; };
export const PhotoRapport = ({ cle }) => <img className="pf" src={`assets/img/rapport/${cle}.webp`} data-impression={`assets/img/rapport/${cle}.jpg`} alt="" loading="lazy" decoding="async" />;
