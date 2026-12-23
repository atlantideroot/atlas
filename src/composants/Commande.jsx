/* Recherche globale : Ctrl K ou / (d'après Command, Origin UI). */
import { useEffect, useMemo, useRef, useState } from "react";
import { D, NOMS_PAYS, ficheUrl, fluxSet, net, nomPays, slug } from "../lib/donnees.js";
import { chargerDonnees } from "../lib/charger.js";
import { PAGES } from "../pages.mjs";

let index = null;
async function construire() {
  await chargerDonnees(["ressources", "detroits", "points", "flux"]);
  const l = Object.values(PAGES).map(p => [p.menu, "Page", p.fichier]);
  for (const s of D.energies) l.push([s.nom, "Énergie", ficheUrl(s.cle)]);
  for (const s of D.materiaux) l.push([s.nom, "Matériau", ficheUrl(s.cle)]);
  for (const k of new Set([...Object.keys(fluxSet()?.geo || {}), ...Object.keys(NOMS_PAYS)])) l.push([nomPays(k), "Pays", `pays.html?c=${k}`]);
  for (const p of [...D.pointsMajeurs, ...D.detroits, ...D.pointsAutres]) l.push([p.nom, "Point critique", "points-critiques.html#" + slug(p._nom || p.nom)]);
  index = l.filter(x => x[0] && x[2]).map(x => [...x, net(x[0])]);
}
export function Commande({ ouverte, fermer }) {
  const dlg = useRef(null), liste = useRef(null), [q, poserQ] = useState(""), [k, poserK] = useState(0), [pret, poserPret] = useState(!!index);
  useEffect(() => { const d = dlg.current; if (ouverte) { poserQ(""); poserK(0); if (!d.open) d.showModal(); if (!index) construire().then(() => poserPret(true)); } else if (d.open) d.close(); }, [ouverte]);
  const l = useMemo(() => {
    if (!pret || !index) return null; const t = net(q.trim());
    return (t ? index.filter(x => x[3].includes(t)).sort((a, b) => b[3].startsWith(t) - a[3].startsWith(t) || a[3].length - b[3].length) : index).slice(0, t ? 12 : 8);
  }, [q, pret]);
  useEffect(() => { liste.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" }); }, [k]);
  const clavier = e => {
    e.stopPropagation(); if (!l?.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); poserK((k + (e.key === "ArrowDown" ? 1 : l.length - 1)) % l.length); }
    if (e.key === "Enter") { e.preventDefault(); liste.current.querySelectorAll("a")[k]?.click(); }
  };
  return <dialog className="cmd" ref={dlg} aria-label="Rechercher dans L’Atlas" onClose={fermer} onKeyDown={clavier} onClick={e => { if (e.target === dlg.current) fermer(); }}>
    <input type="text" role="combobox" aria-expanded="true" aria-controls="cmdL" aria-autocomplete="list" aria-activedescendant={l?.length ? "cmd" + k : undefined} aria-label="Rechercher" placeholder="Un pays, un métal, un détroit…" autoComplete="off" spellCheck="false" value={q} onChange={e => { poserQ(e.target.value); poserK(0); }} />
    <ul id="cmdL" role="listbox" aria-label="Résultats" ref={liste}>
      {!l ? <li className="cmd-v">Chargement…</li> : !l.length ? <li className="cmd-v">Aucun résultat. Essayez un autre nom.</li>
        : l.map((x, i) => <li key={x[2] + x[0]} role="presentation"><a role="option" id={"cmd" + i} href={x[2]} tabIndex={-1} aria-selected={i === k} onClick={fermer}><span>{x[0]}</span><small>{x[1]}</small></a></li>)}
    </ul>
    <p className="cmd-p"><span><kbd>↑</kbd> <kbd>↓</kbd> choisir</span><span><kbd>Entrée</kbd> ouvrir</span><span><kbd>Échap</kbd> fermer</span></p>
  </dialog>;
}
