/* Scénarios : un détroit fermé, un pays à l'arrêt, une restriction ou un choc de prix, et leurs effets sur le dossier et sur le commerce mondial. */
import { useEffect, useMemo, useState } from "react";
import { aProfil, couleur, fluxSet, fmt, fmtMd, nomPays, paysUrl, slug, srcLabel } from "../lib/donnees.js";
import { LG } from "../lib/langue.js";
import { PASSAGES, SCENARIOS, bilan, choc, fichePassage, nomPassage, paysConnus, ressource, route, simuler, useDossier } from "../lib/exposition.js";
import { Barres, Croix, Interrupteur, Kpi, Puce, Segments, Titre } from "../composants/base.jsx";
import { Tete } from "../composants/Habillage.jsx";
import { BarreDossier, ChoixPays, ChoixRessource, DossierVide } from "../composants/Outils.jsx";
import { CarteChoc } from "../composants/CarteChoc.jsx";

/* ---------- Le scénario tient dans l'adresse ; tout ce qui est lu est vérifié ---------- */
const VIDE = { passages: [], pays: [], restrictions: [], prix: {}, duree: 90 };
const borne = (x, a, b, d) => Number.isFinite(+x) && x !== "" && x !== null ? Math.max(a, Math.min(b, Math.round(+x))) : d;
const complet = s => ({ ...VIDE, ...structuredClone(s) });
const signature = s => JSON.stringify([[...s.passages].sort(), [...s.pays].sort(), [...s.restrictions].sort(), Object.entries(s.prix).sort()]);
const modele = s => SCENARIOS.find(m => signature(complet(m.s)) === signature(s));
function lire(texte) {
  const q = new URLSearchParams(texte), connus = new Set(paysConnus().map(p => p[0])), liste = n => (q.get(n) || "").split(",").filter(Boolean).slice(0, 30);
  const base = SCENARIOS.find(m => m.id === q.get("s"));
  if (base) return { ...complet(base.s), duree: borne(q.get("j"), 7, 365, base.s.duree) };
  if (!["p", "pays", "r", "x", "j", "s"].some(n => q.has(n))) return null;
  const s = complet(VIDE);
  s.passages = [...new Set(liste("p").map(x => PASSAGES.find(p => slug(p) === x)).filter(Boolean))];
  for (const [iso, v] of liste("pays").map(x => x.split(":"))) if (connus.has(iso) && !s.pays.some(y => y[0] === iso)) s.pays.push([iso, borne(v, 0, 100, 100)]);
  for (const [iso, k, v] of liste("r").map(x => x.split(":"))) if (connus.has(iso) && ressource(k) && !s.restrictions.some(y => y[0] === iso && y[1] === k)) s.restrictions.push([iso, k, borne(v, 0, 100, 100)]);
  for (const [k, v] of liste("x").map(x => x.split(":"))) if (ressource(k)) s.prix[k] = borne(v, -50, 300, 0);
  s.duree = borne(q.get("j"), 7, 365, 90);
  return s;
}
function ecrire(s) {
  const m = modele(s);
  if (m) return "s=" + m.id + (s.duree === m.s.duree ? "" : "&j=" + s.duree);
  const q = [];
  if (s.passages.length) q.push("p=" + s.passages.map(slug).join(","));
  if (s.pays.length) q.push("pays=" + s.pays.map(x => x.join(":")).join(","));
  if (s.restrictions.length) q.push("r=" + s.restrictions.map(x => x.join(":")).join(","));
  if (Object.keys(s.prix).length) q.push("x=" + Object.entries(s.prix).map(x => x.join(":")).join(","));
  q.push("j=" + s.duree);
  return q.join("&");
}
const estVide = s => !s.passages.length && !s.pays.length && !s.restrictions.length && !Object.values(s.prix).some(v => v);
function resume(s) {
  const l = [...s.passages.map(p => `${nomPassage(p)} fermé`), ...s.pays.map(([a, v]) => `${nomPays(a)} à l’arrêt (${v} %)`),
    ...s.restrictions.map(([a, k, v]) => `${nomPays(a)} : ${srcLabel(k)} restreint (${v} %)`), ...Object.entries(s.prix).map(([k, v]) => `${srcLabel(k)} : prix ${v > 0 ? "+" : ""}${v} %`)];
  return l.length > 3 ? `${l.slice(0, 3).join(", ")} et ${l.length - 3} autres chocs` : l.join(", ") || "Aucun choc";
}
const titreDe = s => modele(s)?.nom || resume(s);

/* ---------- Formats ---------- */
const euros = (n, u) => LG === "en" ? `€${n}${u}` : `${n} ${u}€`;
const meur = v => !v ? euros("0", "M") : Math.abs(v) >= 1 ? euros(fmt(v, Math.abs(v) >= 10 ? 0 : 1), "M") : euros(fmt(v * 1000, 0), "k");
const pct = v => v > 0 && v < 1 ? "moins de 1 %" : `${fmt(v, 0)} %`;
const jour = v => Math.max(1, Math.floor(v));
const jours = v => Math.round(v) > 1 ? `${fmt(v, 0)} jours` : `${fmt(v, 0)} jour`;

/* parts du dossier, pondérées par la dépense */
function synthese(r) {
  const T = r.lignes.reduce((s, x) => s + x.depense, 0), part = f => r.lignes.reduce((s, x) => s + (T ? x.depense / T : 1 / r.lignes.length) * f(x), 0);
  const premier = [...r.ruptures].sort((a, b) => a.tient - b.tient)[0];
  return { perdu: part(x => x.perdu), retarde: part(x => x.retarde), jours: Math.max(0, ...r.lignes.map(x => x.jours)), premier, courts: r.lignes.filter(x => x.retarde > .05 && !x.retardCouvert) };
}

/* ---------- Saisie ---------- */
const PRINCIPAUX = ["Détroit d’Ormuz", "Bab el-Mandeb", "Canal de Suez", "Détroit de Malacca", "Détroit de Taïwan", "Canal de Panama", "Bosphore et Dardanelles", "Cap de Bonne-Espérance"];
function Curseur({ valeur, onChoix, min = 0, max = 100, pas = 5, unite = "%", label }) {
  return <div className="sc-curseur"><input type="range" min={min} max={max} step={pas} value={valeur} aria-label={label} aria-valuetext={`${valeur} ${unite}`} onChange={e => onChoix(+e.target.value)} />
    <output>{valeur > 0 && min < 0 ? "+" : ""}{valeur} {unite}</output></div>;
}
const Oter = ({ onClick, label }) => <button type="button" className="sc-oter" aria-label={label} onClick={onClick}><Croix /></button>;
function Saisie({ s, changer }) {
  const [tous, voir] = useState(false), l = tous ? PASSAGES : PASSAGES.filter(p => PRINCIPAUX.includes(p) || s.passages.includes(p));
  const bascule = p => changer({ ...s, passages: s.passages.includes(p) ? s.passages.filter(x => x !== p) : [...s.passages, p] });
  const maj = (c, i, v) => changer({ ...s, [c]: s[c].map((x, j) => j === i ? v : x) }), oter = (c, i) => changer({ ...s, [c]: s[c].filter((x, j) => j !== i) });
  const prix = (k, v) => { const p = { ...s.prix }; if (v === null) delete p[k]; else p[k] = v; changer({ ...s, prix: p }); };
  return <form className="card sc-saisie" onSubmit={e => e.preventDefault()} aria-label="Composer le scénario">
    <fieldset><legend>Durée de la crise</legend>
      <Curseur label="Durée de la crise en jours" valeur={s.duree} min={7} max={365} pas={1} unite={LG === "fr" ? "j" : "d"} onChoix={v => changer({ ...s, duree: v })} />
    </fieldset>
    <fieldset><legend>Détroits et canaux fermés</legend>
      <div className="chips">{l.map(p => <Puce key={p} on={s.passages.includes(p)} c="var(--danger)" onClick={() => bascule(p)}>{nomPassage(p)}</Puce>)}</div>
      <button type="button" className="linkish" aria-expanded={tous} onClick={() => voir(!tous)}>{tous ? "Voir moins" : `Voir les ${PASSAGES.length} passages`}</button>
    </fieldset>
    <fieldset><legend>Pays à l’arrêt</legend>
      {s.pays.map(([iso, v], i) => <div className="sc-ligne" key={iso}><span className="sc-nom">{nomPays(iso)}</span><Oter label={`Retirer ${nomPays(iso)}`} onClick={() => oter("pays", i)} />
        <Curseur label={`Exportations perdues : ${nomPays(iso)}`} valeur={v} onChoix={x => maj("pays", i, [iso, x])} /></div>)}
      <ChoixPays valeur="" aria-label="Ajouter un pays à l’arrêt" onChoix={iso => iso && !s.pays.some(x => x[0] === iso) && changer({ ...s, pays: [...s.pays, [iso, 100]] })} />
      <p className="sc-aide">Le pourcentage est la part de ses exportations qui n’arrive plus.</p>
    </fieldset>
    <fieldset><legend>Restriction d’exportation</legend>
      {s.restrictions.map(([iso, k, v], i) => <div className="sc-ligne" key={i}><span className="sc-nom">{srcLabel(k)}</span><Oter label={`Retirer la restriction sur ${srcLabel(k)}`} onClick={() => oter("restrictions", i)} />
        <ChoixPays valeur={iso} aria-label={`Pays qui restreint : ${srcLabel(k)}`} onChoix={a => !s.restrictions.some((x, j) => j !== i && x[0] === a && x[1] === k) && maj("restrictions", i, [a, k, v])} />
        <Curseur label={`Part bloquée : ${srcLabel(k)}`} valeur={v} onChoix={x => maj("restrictions", i, [iso, k, x])} /></div>)}
      <ChoixRessource valeur="" aria-label="Ajouter une restriction sur une ressource" onChoix={k => { const a = ressource(k)?.export.find(([iso]) => !s.restrictions.some(x => x[0] === iso && x[1] === k))?.[0]; if (a) changer({ ...s, restrictions: [...s.restrictions, [a, k, 100]] }); }} />
      <p className="sc-aide">Choisissez la ressource, puis le pays qui la retient.</p>
    </fieldset>
    <fieldset><legend>Choc de prix</legend>
      {Object.entries(s.prix).map(([k, v]) => <div className="sc-ligne" key={k}><span className="sc-nom">{srcLabel(k)}</span><Oter label={`Retirer le choc sur ${srcLabel(k)}`} onClick={() => prix(k, null)} />
        <Curseur label={`Variation du prix : ${srcLabel(k)}`} valeur={v} min={-50} max={300} onChoix={x => prix(k, x)} /></div>)}
      <ChoixRessource valeur="" aria-label="Ajouter un choc de prix sur une ressource" onChoix={k => k && s.prix[k] === undefined && prix(k, 30)} />
    </fieldset>
    <button type="button" className="btn ghost mini" disabled={estVide(s)} onClick={() => changer({ ...VIDE, duree: s.duree })}>Tout effacer</button>
  </form>;
}

/* ---------- Votre chaîne ---------- */
function verdict(r, t, duree) {
  const p = t.premier;
  if (r.ruptures.length === 1) return { n: 5, phrase: `${p.r.nom} : votre stock s’épuise au jour ${jour(p.tient)}. Il manquerait ${jours(p.manque)} sur ${duree}.` };
  if (r.ruptures.length) return { n: 5, phrase: `${r.ruptures.length} de vos intrants manqueraient avant la fin des ${duree} jours. Le premier : ${p.r.nom}, au jour ${jour(p.tient)}.` };
  if (t.courts.length) return { n: 4, phrase: `${t.courts[0].r.nom} : le retard de ${jours(t.courts[0].jours)} dépasse votre stock de ${jours(t.courts[0].stock)}.` };
  if (t.perdu > .05) return { n: 3, phrase: `Vos stocks couvrent les ${duree} jours de crise, mais une partie de vos livraisons est coupée.` };
  if (t.retarde > .05) return { n: 2, phrase: `Rien n’est coupé : les livraisons arrivent avec ${jours(t.jours)} de retard au plus, couverts par vos stocks.` };
  if (r.surcout) return { n: 2, phrase: `Aucune livraison n’est coupée ni retardée. La variation de prix représente ${meur(r.surcout)} sur ${duree} jours.` };
  return { n: 1, phrase: "Votre chaîne n’est pas touchée directement par ce scénario." };
}
function etat(x, duree) {
  if (x.rupture) return `Épuisé au jour ${jour(x.tient)}, ${jours(x.manque)} sans stock`;
  if (x.perdu > .05) return `Le stock tient les ${duree} jours`;
  if (x.retarde > .05) return x.retardCouvert ? `Retard de ${jours(x.jours)}, couvert par le stock` : `Retard de ${jours(x.jours)}, plus long que le stock`;
  return "Pas touché";
}
function Frise({ x, duree }) {
  const X = j => 1000 * Math.min(j, duree) / duree, coupe = x.perdu > .05;
  return <svg className="sc-frise" viewBox="0 0 1000 22" preserveAspectRatio="none" role="img" aria-label={`${x.r.nom} : ${etat(x, duree)}`}>
    <rect className={coupe ? "stock" : "ok"} x="0" y="4" width={coupe ? X(x.tient) : 1000} height="14" />
    {x.rupture && <><rect className="manque" x={X(x.tient)} y="4" width={1000 - X(x.tient)} height="14" /><rect className="repere" x={Math.max(0, X(x.tient) - 1.5)} y="0" width="3" height="22" /></>}
    {x.retarde > .05 && <rect className="retard" x="0" y="18" width={X(x.jours)} height="4" />}
  </svg>;
}
function Detail({ x, duree }) {
  const touche = x.perdu > .05 || x.retarde > .05;
  return <li className={x.rupture || !x.retardCouvert ? "alerte" : ""}>
    <details>
      <summary>
        <span className="sc-nom">{x.r.nom}</span>
        <Frise x={x} duree={duree} />
        <span className="sc-etat">{etat(x, duree)}</span>
      </summary>
      <p className="sc-meta">Stock : {jours(x.stock)}. {touche ? `Part coupée : ${pct(x.perdu)}. Part retardée : ${pct(x.retarde)}.` : "Aucun de vos fournisseurs n’est concerné."}{x.surcout ? ` Effet du prix : ${meur(x.surcout)}.` : ""}</p>
      {x.detail.length > 0 && <ul className="sc-four">{x.detail.map(f => <li key={f.iso}><b>{nomPays(f.iso)}</b> <span>{fmt(f.part, 0)} % de vos achats :</span>{" "}
        {f.coupe ? <span>aucune route maritime restante</span> : <>{f.perdu > .05 && <span>{pct(f.perdu)} coupés</span>}{f.perdu > .05 && f.jours > 0 && ", "}{f.jours > 0 && <span>le reste retardé de {jours(f.jours)}</span>}</>}</li>)}</ul>}
    </details>
  </li>;
}
function Chaine({ d, s }) {
  const r = useMemo(() => simuler(d, s), [d, s]);
  if (!r.lignes.length) return <DossierVide>Indiquez vos achats et vos stocks pour voir ce que ce scénario changerait chez vous. Les effets sur le commerce mondial sont calculés plus bas sans dossier.</DossierVide>;
  const t = synthese(r), v = verdict(r, t, s.duree);
  return <section className="sc-chaine" aria-labelledby="scChaine">
    <h2 className="sec" id="scChaine">Votre chaîne</h2>
    <p className={"sc-verdict n" + v.n} aria-live="polite">{v.phrase}</p>
    <div className="kpis">
      <Kpi v={pct(t.perdu)} cls={t.perdu > .05 ? "hot" : ""}>de vos achats coupés</Kpi>
      <Kpi v={pct(t.retarde)}>{t.retarde > .05 ? `retardés, jusqu’à ${jours(t.jours)} de plus` : "retardés par un détour"}</Kpi>
      <Kpi v={String(r.ruptures.length)} cls={r.ruptures.length ? "hot" : ""} unite={`sur ${r.lignes.length}`}>intrants en rupture avant la fin</Kpi>
      <Kpi v={meur(r.arisque)}>de dépense exposée sur {s.duree} jours</Kpi>
      {Object.values(s.prix).some(x => x) && <Kpi v={meur(r.surcout)}>{r.surcout < 0 ? "d’économie liée aux prix" : "de surcoût lié aux prix"}</Kpi>}
    </div>
    <div className="card sc-stocks">
      <h3>Combien de temps vos stocks tiennent</h3>
      <ul className="sc-lignes">{r.lignes.map(x => <Detail key={x.id} x={x} duree={s.duree} />)}</ul>
      <p className="sc-axe" aria-hidden="true"><span>Jour 0</span><span>Jour {Math.round(s.duree / 2)}</span><span>Jour {s.duree}</span></p>
      <div className="sc-leg"><span className="ok">Approvisionnement maintenu</span><span className="stock">Le stock compense la part coupée</span><span className="manque">Stock épuisé</span><span className="retard">Durée du retard</span></div>
      <p className="src-note">Estimation : le stock ne compense que la part coupée, sans achat de remplacement. Les montants supposent une dépense annuelle stable. Un retard plus long que le stock n’est pas compté comme une rupture.</p>
    </div>
  </section>;
}

/* ---------- Le monde : les deux jeux d'échanges ne s'additionnent jamais ---------- */
const JEUX = [["energie", "Énergie"], ["mat", "Matériaux critiques"]];
function Monde({ monde, duree }) {
  return <div className="sc-monde" aria-live="polite">{JEUX.map(([set, nom]) => {
    const c = monde[set], an = fluxSet(set)?.meta.annee;
    if (!c?.total) return <section key={set} className="card"><h3>{nom}</h3><p className="faint">Données non disponibles.</p></section>;
    const rien = !c.perdu && !c.retarde;
    return <section key={set} className="card">
      <h3>{nom}</h3>
      {rien ? <p className="faint">Aucun échange déclaré n’est touché.</p> : <>
        <div className="sc-paire">
          <p><b>{fmtMd(c.perdu)}</b><span>coupés par an, {pct(100 * c.perdu / c.total)} du total</span></p>
          <p><b>{fmtMd(c.retarde)}</b><span>retardés par an, {pct(100 * c.retarde / c.total)} du total</span></p>
        </div>
        <p className="sc-meta">Sur {duree} jours, la part coupée représente environ {fmtMd(c.perdu * duree / 365)}.</p>
        {c.parK.length > 0 && <><h4>Ressources les plus coupées</h4><Barres rows={c.parK.slice(0, 5).map(([k, v]) => ({ label: srcLabel(k), value: v, color: couleur(k), display: fmtMd(v) }))} /></>}
        {c.parPays.length > 0 && <><h4>Pays importateurs les plus touchés</h4><Barres rows={c.parPays.slice(0, 6).map(([iso, v]) => ({ label: nomPays(iso), value: v, href: aProfil(iso) ? paysUrl(iso) : undefined, display: fmtMd(v) }))} /></>}
        {!c.parK.length && <p className="sc-meta">Rien n’est coupé : les navires font le tour.</p>}
      </>}
      <p className="src-note">Commerce déclaré à UN Comtrade, année {an}, total suivi : {fmtMd(c.total)}.</p>
    </section>;
  })}</div>;
}
const RIEN = [];
const passageUrl = p => "points-critiques.html#" + slug(p);
function Carte({ monde, s, d }) {
  const [set, choisir] = useState(() => monde.energie.arcs.length || !monde.mat.arcs.length ? "energie" : "mat"), [mes, montrer] = useState(true);
  const c = monde[set], arcs = useMemo(() => c.arcs.slice(0, 60), [c]);
  const routes = useMemo(() => {
    const vus = new Map();
    for (const x of simuler(d, s).lignes) for (const f of x.detail) if (s.passages.length && (f.coupe || f.jours > 0)) vus.set(f.iso, { iso: f.iso, vers: d.pays, avant: route(f.iso, d.pays)?.etapes, apres: f.coupe ? null : f.route?.etapes, jours: f.jours, coupe: f.coupe });
    return [...vus.values()];
  }, [d, s]);
  return <section className="card sc-carte" aria-labelledby="scCarte">
    <div className="sc-carte-h">
      <h3 id="scCarte">Carte des flux touchés</h3>
      <Segments label="Échanges affichés" radio valeur={set} onChoix={choisir} options={JEUX} />
      {routes.length > 0 && <Interrupteur on={mes} onChange={montrer}>Détours de vos fournisseurs</Interrupteur>}
    </div>
    <CarteChoc arcs={arcs} fermes={s.passages} routes={mes ? routes : RIEN} />
    <div className="sc-leg"><span className="arc-c">Flux coupé (trait plein)</span><span className="arc-r">Flux retardé (tirets)</span>{s.passages.length > 0 && <span className="ferme">Passage fermé</span>}{mes && routes.length > 0 && <><span className="r-avant">Route habituelle</span><span className="r-apres">Détour</span></>}{mes && routes.some(r => r.coupe) && <span className="r-coupe">Route sans alternative</span>}</div>
    {s.passages.length > 0 && <p className="sc-meta">Fiches des passages fermés : {s.passages.map((p, i) => <span key={p}>{i > 0 && ", "}{fichePassage(p) ? <a href={passageUrl(p)}>{nomPassage(p)}</a> : nomPassage(p)}</span>)}</p>}
    <p className="src-note">{c.arcs.length > arcs.length ? `Les ${arcs.length} flux les plus importants sur ${c.arcs.length} sont dessinés.` : ""} Tracés schématiques : routes maritimes probables, pas des trajets de navires observés.</p>
    {arcs.length > 0 && <details className="sc-plus"><summary>Lire les principaux flux en tableau</summary>
      <div className="table-wrap"><table className="data"><thead><tr><th scope="col">De</th><th scope="col">Vers</th><th scope="col" className="num">Coupé par an</th><th scope="col" className="num">Retardé par an</th></tr></thead>
        <tbody>{arcs.slice(0, 15).map(x => <tr key={x.a + x.b}><td>{nomPays(x.a)}</td><td>{nomPays(x.b)}</td><td className="num">{x.perdu ? fmtMd(x.perdu) : "0"}</td><td className="num">{x.retarde ? fmtMd(x.retarde) : "0"}</td></tr>)}</tbody></table></div>
    </details>}
  </section>;
}

/* ---------- Comparer jusqu'à trois scénarios, gardés dans le navigateur ---------- */
const LS = "atlas-scenarios";
const gardes = () => { try { const l = JSON.parse(localStorage.getItem(LS)); return Array.isArray(l) ? l.filter(q => typeof q === "string" && q.length < 1500 && lire(q)).slice(0, 3) : []; } catch { return []; } };
function mesurer(d, s) {
  const r = simuler(d, s), t = synthese(r), e = choc(s), m = choc(s, "mat");
  return { s, r, t, e, m };
}
const LIGNES_CHAINE = [
  ["Part de vos achats coupée", x => pct(x.t.perdu)], ["Part retardée", x => pct(x.t.retarde)], ["Retard le plus long", x => x.t.jours ? jours(x.t.jours) : "aucun"],
  ["Intrants en rupture", x => fmt(x.r.ruptures.length, 0)], ["Première rupture", x => x.t.premier ? `jour ${jour(x.t.premier.tient)} (${x.t.premier.r.nom})` : "aucune"],
  ["Dépense exposée", x => meur(x.r.arisque)], ["Effet des prix", x => meur(x.r.surcout)]
];
const LIGNES_MONDE = [
  ["Énergie coupée dans le monde, par an", x => fmtMd(x.e.perdu)], ["Énergie retardée, par an", x => fmtMd(x.e.retarde)],
  ["Matériaux coupés dans le monde, par an", x => fmtMd(x.m.perdu)], ["Matériaux retardés, par an", x => fmtMd(x.m.retarde)]
];
function Comparaison({ d, s, ouvrir, dossier }) {
  const [liste, poser] = useState(gardes), ici = ecrire(s);
  const garder = l => { poser(l); try { localStorage.setItem(LS, JSON.stringify(l)); } catch { /* navigation privée */ } };
  const cols = useMemo(() => liste.map(q => ({ q, ...mesurer(d, lire(q)) })), [d, liste]);
  const present = liste.includes(ici);
  return <section aria-labelledby="scComp">
    <h2 className="sec" id="scComp">Comparer des scénarios</h2>
    <div className="actions sc-actions">
      <button type="button" className="btn" disabled={present || liste.length >= 3 || estVide(s)} onClick={() => garder([...liste, ici])}>Ajouter le scénario affiché</button>
      <span className="sc-meta" role="status">{present ? "Le scénario affiché est dans la comparaison." : liste.length >= 3 ? "Trois scénarios au maximum : retirez-en un." : `${liste.length} sur 3`}</span>
    </div>
    {cols.length ? <div className="table-wrap"><table className="data sc-comp">
      <thead><tr><td /> {cols.map(c => <th scope="col" key={c.q}><span className="sc-th">{titreDe(c.s)}</span><span className="sc-th-a"><button type="button" className="linkish" onClick={() => ouvrir(c.s)}>Ouvrir</button><button type="button" className="linkish" onClick={() => garder(liste.filter(q => q !== c.q))} aria-label={`Retirer de la comparaison : ${titreDe(c.s)}`}>Retirer</button></span></th>)}</tr></thead>
      <tbody>
        <tr><th scope="row">Durée</th>{cols.map(c => <td key={c.q}>{jours(c.s.duree)}</td>)}</tr>
        {[...(dossier ? LIGNES_CHAINE : []), ...LIGNES_MONDE].map(([nom, f]) => <tr key={nom}><th scope="row">{nom}</th>{cols.map(c => <td key={c.q}>{f(c)}</td>)}</tr>)}
      </tbody></table></div> : <p className="empty">Ajoutez un scénario, changez les réglages, puis ajoutez-en un autre pour les voir côte à côte.</p>}
  </section>;
}
function Classement({ d, dossier, ouvrir, actif }) {
  const l = useMemo(() => SCENARIOS.map(m => {
    const s = complet(m.s);
    if (dossier) { const r = simuler(d, s); return { m, s, r, t: synthese(r) }; }
    return { m, s, e: choc(s), ma: choc(s, "mat") };
  }).sort((a, b) => dossier ? (b.r.arisque + b.r.surcout) - (a.r.arisque + a.r.surcout) || b.r.ruptures.length - a.r.ruptures.length || b.t.retarde - a.t.retarde : b.e.perdu - a.e.perdu || b.e.retarde - a.e.retarde), [d, dossier]);
  return <section aria-labelledby="scRang">
    <h2 className="sec" id="scRang">{dossier ? "Tous les scénarios prêts, sur votre dossier" : "Tous les scénarios prêts, dans le monde"}</h2>
    <div className="table-wrap"><table className="data sc-rang">
      <thead><tr><th scope="col">Scénario</th><th scope="col" className="num">Durée</th>
        {dossier ? <><th scope="col" className="num">Dépense exposée</th><th scope="col" className="num">Achats retardés</th><th scope="col" className="num">Ruptures</th><th scope="col">Première rupture</th></>
          : <><th scope="col" className="num">Énergie coupée par an</th><th scope="col" className="num">Énergie retardée par an</th><th scope="col" className="num">Matériaux coupés par an</th></>}
      </tr></thead>
      <tbody>{l.map(x => <tr key={x.m.id} className={x.m.id === actif ? "actif" : ""}>
        <th scope="row"><button type="button" className="linkish" aria-current={x.m.id === actif ? "true" : undefined} onClick={() => ouvrir(x.s)}>{x.m.nom}</button></th>
        <td className="num">{jours(x.s.duree)}</td>
        {dossier ? <><td className="num">{meur(x.r.arisque)}</td><td className="num">{pct(x.t.retarde)}</td><td className="num">{x.r.ruptures.length}</td><td>{x.t.premier ? `jour ${jour(x.t.premier.tient)} (${x.t.premier.r.nom})` : "aucune"}</td></>
          : <><td className="num">{fmtMd(x.e.perdu)}</td><td className="num">{fmtMd(x.e.retarde)}</td><td className="num">{fmtMd(x.ma.perdu)}</td></>}
      </tr>)}</tbody></table></div>
    <p className="src-note">{dossier ? "Classé par dépense exposée, puis nombre de ruptures et part retardée. Aucune probabilité n’est attribuée : ce classement dit ce qui coûterait le plus, pas ce qui est le plus probable." : "Classé par énergie coupée. Aucune probabilité n’est attribuée à ces scénarios."}</p>
  </section>;
}

export default function Scenarios() {
  const d = useDossier(), dossier = useMemo(() => bilan(d).lignes.length > 0, [d]);
  const [s, poser] = useState(() => lire(location.search) || complet(SCENARIOS[0].s)), [copie, dire] = useState("");
  useEffect(() => { history.replaceState(null, "", "?" + ecrire(s) + location.hash); dire(""); }, [s]);
  /* la durée ne change pas le commerce mondial touché : pas de recalcul en glissant le curseur */
  const cle = signature(s), monde = useMemo(() => ({ energie: choc(s), mat: choc(s, "mat") }), [cle]);
  const m = modele(s), vide = estVide(s);
  const ouvrir = x => { poser(x); document.getElementById("scChoix")?.scrollIntoView(); };
  const copier = () => navigator.clipboard.writeText(location.href).then(() => dire("Lien copié"), () => dire("Copiez l’adresse de la page"));
  return <>
    <BarreDossier page="scenarios" />
    <Tete><Titre>Scénarios</Titre><p className="lede">Fermez un détroit, arrêtez un pays ou faites monter un prix, puis lisez ce que cela change pour vos achats et pour le commerce mondial. Ce sont des hypothèses, pas des prévisions.</p></Tete>
    <div className="sc-choix" id="scChoix" role="group" aria-label="Scénarios prêts">
      {SCENARIOS.map(x => <Puce key={x.id} on={m?.id === x.id} onClick={() => poser(complet(x.s))}>{x.nom}</Puce>)}
      <Puce on={!m} onClick={() => !m || poser({ ...VIDE, duree: s.duree })}>Scénario sur mesure</Puce>
    </div>
    <div className="sc-grille">
      <Saisie s={s} changer={poser} />
      <div className="sc-res">
        <div className="sc-titre"><h2>{vide ? "Scénario sur mesure" : titreDe(s)}</h2>
          {!vide && <p><button type="button" className="btn ghost mini" onClick={copier}>Copier le lien</button> <span role="status">{copie}</span></p>}</div>
        {vide ? <p className="empty">Aucun choc n’est défini. Fermez un passage, arrêtez un pays, ajoutez une restriction ou un choc de prix.</p> : <Chaine d={d} s={s} />}
      </div>
    </div>
    {!vide && <>
      <h2 className="sec">Le monde <small>Échanges déclarés, en valeur annuelle. Énergie et matériaux ne s’additionnent pas.</small></h2>
      <Carte monde={monde} s={s} d={d} />
      <Monde monde={monde} duree={s.duree} />
    </>}
    <Comparaison d={d} s={s} ouvrir={ouvrir} dossier={dossier} />
    <Classement d={d} dossier={dossier} ouvrir={ouvrir} actif={m?.id} />
  </>;
}
