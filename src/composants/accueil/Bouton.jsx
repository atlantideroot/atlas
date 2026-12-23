/* D'après « Interactive Hover Button » (Magic UI, MIT) : la pastille remplit le bouton au survol, le texte cède la place à sa flèche. */
import { Fleche } from "../base.jsx";
export const Bouton = ({ href, children, ...p }) => <a className="bt" href={href} {...p}><i className="bt-p" aria-hidden="true" /><span className="bt-t">{children}</span><span className="bt-s" aria-hidden="true">{children} <Fleche /></span></a>;
