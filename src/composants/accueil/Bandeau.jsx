/* D'après « Marquee » (Magic UI, MIT). Arrêté au survol, au focus, hors de l'écran, et par un bouton (règle d'accessibilité : tout mouvement continu peut être arrêté). */
import { useState } from "react";
import { useVisible } from "./defile.js";
export function Bandeau({ label, children, duree = 90 }) {
  const [e, vu] = useVisible(), [arret, poser] = useState(false);
  return <div className="bd" ref={e} role="region" aria-label={label} data-arret={arret || !vu || undefined} style={{ "--duree": duree + "s" }}>
    <div className="bd-f"><ul>{children}</ul><ul aria-hidden="true" inert>{children}</ul></div>
    <button type="button" onClick={() => poser(!arret)} aria-label={arret ? "Relancer le défilement" : "Arrêter le défilement"}><svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">{arret ? <path d="M3 1.5v9l7-4.500z" /> : <path d="M2.500 1.500h2.500v9h-2.500zM7 1.500h2.500v9h-2.500z" />}</svg></button>
  </div>;
}
