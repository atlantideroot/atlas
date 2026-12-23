/* Rapport : la lecture en continu des petits écrans. Mêmes blocs et mêmes photos que les pages A4, sans numéros de page. */
import { memo } from "react";
import { Bloc, Bref, commentaire, listes, sommaire } from "./Document.jsx";
import { Couverture, Dos, INTERCALAIRES, Intercalaire } from "./Photos.jsx";

const Chapitre = memo(({ c, M, titre = true }) => <div className={"rp-s c-" + c.id}>{titre && <Bloc x={{ t: "h2", id: c.id, n: c.n, titre: c.titre }} />}{c.blocs.map((x, i) => <Bloc key={i} x={x} M={M} />)}</div>);
const Partie = memo(({ c, M }) => { const i = INTERCALAIRES[c.id]; return <>{i && <Intercalaire c={{ ...c, blocs: [] }} i={i} />}<Chapitre c={c} M={M} titre={!i} /></>; });
export const Flux = memo(function Flux({ R, M, b, com, infos, ...couv }) {
  const [tete, ...suite] = R.chapitres, k = commentaire(com);
  return <div className="rp-flux"><Couverture {...couv} /><Bref R={R} b={b} infos={infos} />
    <Chapitre c={sommaire([tete, ...(k ? [k] : []), ...suite])} M={M} /><details className="rp-ld"><summary>Liste des figures et des tableaux</summary><Chapitre c={listes(R)} M={M} titre={false} /></details>
    <Chapitre c={tete} M={M} />{k && <Chapitre c={k} M={M} />}{suite.map(c => <Partie key={c.id} c={c} M={M} />)}<Dos /></div>;
});
