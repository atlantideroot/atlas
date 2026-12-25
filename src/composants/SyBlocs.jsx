/* Synthèse : le verdict, puis les cinq blocs de la page. Chaque bloc renvoie à l'outil qui détaille ses chiffres. Calcul : lib/synthese.js. */
import { couleurRisque, nomPays } from "../lib/donnees.js";
import { contraintes, me, pc, urlAlternatives } from "../lib/constats.js";
import { absent, cache, questions, sensible } from "../lib/amont.js";
import { DEFAUT } from "../lib/impact.js";
import { periodes, sansMarge } from "../lib/synthese.js";
import { court, ecrire, jours, lejour, meur, pct } from "../lib/scenarios.js";
import { deAchat, lePays, liste, listeMax } from "../i18n/accords.js";
import { Aller } from "./Habillage.jsx";
import { Niveau } from "./Outils.jsx";
import { Confiance, LienPays, valeur } from "./DepCommun.jsx";
import { montant, partDe } from "./ImCommun.jsx";
import { nomDe } from "./ImCrises.jsx";

const Bloc = ({ id, titre, aide, href, lien, children }) => <section id={id} className="bande sy-bloc" aria-labelledby={"t-" + id}>
  <div className="sy-t"><h2 id={"t-" + id}>{titre}</h2><p className="aide-s">{aide}</p><Aller href={href}>{lien}</Aller></div>
  <div className="sy-c">{children}</div>
</section>;
const noms = l => liste(l.map(court)), pays = l => liste(l.map(h => nomPays(h.iso)));

/* ---------- Le verdict : trois règles, dans cet ordre : la crise, son coût ou ses jours de manque, la première mesure ---------- */
const actionDe = m => m.rep && m.jours ? `d’autres pays fournisseurs et ${jours(m.jours)} de stock en plus pour vos achats ${deAchat(m.i.k)}` : m.rep ? `d’autres pays fournisseurs pour vos achats ${deAchat(m.i.k)}` : `${jours(m.jours)} de stock en plus pour vos achats ${deAchat(m.i.k)}`;
export function Verdict({ d, R, plan, or, attente }) {
  const { pire, chere, manquent, b } = R, x = manquent[0], m = plan?.mesures[0], c = m && or.find(o => o.i.id === m.i.id)?.communs[0], s = !R.argent && x ? sansMarge(d, x) : null;
  return <section className="bande sy-verdict" id="verdict" aria-labelledby="t-verdict">
    <h2 id="t-verdict">{chere ? `${nomDe(pire)}\u00a0: c’est la crise la plus chère pour vous, jusqu’à ${meur(chere.total)} de marge perdue.`
      : x ? `${nomDe(pire)}\u00a0: c’est la crise la plus lourde pour vos achats, avec ${jours(x.manque)} de manque ${deAchat(x.k)}.`
      : `Vos stocks tiennent dans toutes les crises testées. Votre achat le plus exposé reste noté ${b.lignes[0].score} sur 100 : ${court(b.lignes[0].k)}.`}</h2>
    <div className="sy-cles">
      <a href="#risque"><span>Votre risque</span><b>{b.score}</b><span className="sy-u"><span>sur 100</span><Niveau n={b.niveau} /></span></a>
      <a href="#cout"><span>Ce qu’il coûterait</span>{chere ? <b>{meur(chere.total)}</b> : <><b>{x ? Math.max(...manquent.map(y => y.manque)) : 0}</b><span>jours de manque au plus</span></>}</a>
      {m && <a href="#plan"><span>Le plan conseillé</span><b>{meur(plan.cout)}</b><span>par an</span></a>}
    </div>
    <p className="sy-action" aria-live="polite">{m ? <><b>À étudier d’abord :</b> {`${actionDe(m)}, pour ${meur(m.cout)} par an.`}{c && ` Vérifiez avant l’origine\u00a0: ${pct(c.apres)} de cet achat passeraient encore par ${lePays(c.iso)}.`}</>
      : R.argent && attente ? "Calcul du plan en cours…"
      : s ? <><b>À étudier d’abord :</b> {s.rep ? `${jours(s.jours)} de stock en plus, ou d’autres pays fournisseurs, pour vos achats ${deAchat(x.k)}.` : `${jours(s.jours)} de stock en plus pour vos achats ${deAchat(x.k)}.`}</>
      : plan?.horsBudget ? "Aucune mesure ne tient dans le budget choisi. Augmentez-le dans Impact financier pour obtenir un plan."
      : x ? "Aucune mesure ne peut être proposée avec les chiffres saisis. La dernière partie de la page dit ce qu’il faut compléter."
      : <><b>À étudier d’abord :</b> {`d’autres pays fournisseurs pour vos achats ${deAchat(b.lignes[0].k)}.`}</>}</p>
    <p className="aide-s">Ce verdict applique des règles fixes à votre dossier. Il dit par où commencer ; il ne prédit pas la crise.</p>
  </section>;
}

/* ---------- Le risque ---------- */
function Frise({ l, crise }) {
  const H = Math.max(1, crise.r.fin, crise.s.duree);
  return <div className="sy-frise"><ul>{l.slice(0, 4).map(x => <li key={x.id}><span className="sy-n">{court(x.k)}</span>
    <span className="sy-jours" aria-hidden="true">{periodes(x.manques).map(([a, n]) => <i key={a} style={{ left: `${100 * a / H}%`, width: `${100 * n / H}%` }} />)}</span>
    <span className="sy-q">{`cède au jour ${lejour(x.tient)}, puis ${jours(x.manque)} de manque`}</span></li>)}
      <li className="sy-axe" aria-hidden="true"><span /><span className="sy-ax"><span>Jour 1</span><span>{`Jour ${H}`}</span></span></li></ul>
    <p className="sy-leg" aria-hidden="true"><span className="ok">Stock suffisant</span><span className="non">Il manque des livraisons</span></p></div>;
}
export function Risque({ R }) {
  const { b, pire, manquent } = R, c = pire, lien = "scenarios.html?" + ecrire(c.genre === "crise" ? { ...c.s, id: c.id } : c.s);
  return <Bloc id="risque" titre="Votre risque" aide="Votre note d’exposition, les achats à traiter en premier et le jour où vos stocks ne suffisent plus. C’est le temps dont vous disposez pour réagir." href="exposition.html" lien="Voir Mon exposition">
    <div className="sy-score"><p className="sy-gros"><b>{b.score}</b> <span>sur 100</span></p><Niveau n={b.niveau} />{b.depense > 0 && <p className="sy-note">{`${me(b.depense)} d’achats par an`}</p>}</div>
    <h3>Achats les plus exposés</h3>
    <ol className="sy-expo">{b.lignes.slice(0, 3).map(x => <li key={x.id}><a href={urlAlternatives(x.k)}>{court(x.k)}</a><span className="track" aria-hidden="true"><i style={{ width: `${x.score}%`, "--c": couleurRisque(x.niveau) }} /></span><Niveau n={x.niveau} score={x.score} /></li>)}</ol>
    <h3>La crise qui ferait le plus de dégâts</h3>
    <p className="sy-crise"><a href={lien}>{nomDe(c)}</a>{`, pendant ${jours(c.s.duree)}`}</p>
    {manquent.length ? <Frise l={manquent} crise={c} /> : <p>Vos stocks suffisent jusqu’au bout.</p>}
    {manquent.length > 4 && <p className="sy-note">{manquent.length === 5 ? "Un autre achat viendrait aussi à manquer." : `${manquent.length - 4} autres achats viendraient aussi à manquer.`}</p>}
  </Bloc>;
}

/* ---------- Son coût ---------- */
export function Cout({ R }) {
  const { argent, chere, pertes, marge, manquent, pire } = R, l = pertes.filter(c => c.total > 0).slice(0, 3), jour = manquent.reduce((s, x) => Math.max(s, x.manque), 0);
  return <Bloc id="cout" titre="Ce qu’il coûterait" aide="La marge que vous perdriez si cette crise arrivait. Ce montant sert à juger si une protection vaut son prix." href={chere ? `impact.html?c=${encodeURIComponent(chere.id)}#detail` : "impact.html"} lien="Voir Impact financier">
    {!argent ? <><p className="sy-gros"><b>{jour}</b> <span>{jour > 1 ? "jours de manque au plus" : "jour de manque au plus"}</span></p>
        <p>{jour ? `Pour l’achat le plus touché, dans cette crise : ${nomDe(pire)}.` : "Aucun achat ne manquerait dans les crises prêtes."}</p>
        <div className="sy-saisir"><p>Aucune marge n’est saisie : nous ne pouvons pas donner de montant en euros. Indiquez vos activités, leur marge et les achats dont elles dépendent.</p><a className="btn no-print" href="impact.html#activites">Saisir mes activités</a></div></>
      : !chere ? <p>Aucune des crises testées n’arrête vos activités : vos stocks couvrent tout ce qui manquerait.</p>
      : <><p className="sy-gros perte"><b>{meur(chere.total)}</b> <span>{`de marge perdue, soit ${pct(partDe(chere.total, marge))} de la marge annuelle de vos activités`}</span></p>
        <p>{`La perte commence au jour ${lejour(chere.debut)}. Activités touchées : ${listeMax(chere.activites.filter(a => a.perte > 0).map(a => `${a.nom || "activité sans nom"} (${montant(a.perte, 1)})`), 3, true)}.`}</p>
        {chere.surcout > 0 && <p className="sy-note">{`S’ajoutent ${meur(chere.surcout)} de surcoût d’achat, selon votre hypothèse de prix.`}</p>}
        {l.length > 1 && <><h3>Les crises les plus chères</h3><ol className="sy-top">{l.map(c => <li key={c.id}><span>{nomDe(c)}</span><span className="track" aria-hidden="true"><i style={{ width: `${100 * c.total / l[0].total}%`, "--c": "var(--accent)" }} /></span><b>{meur(c.total)}</b></li>)}</ol></>}</>}
  </Bloc>;
}

/* ---------- Les pays cachés ---------- */
export function Caches({ A }) {
  const tous = A.pays.filter(cache).sort(sensible), l = tous.slice(0, 4), max = Math.max(1, ...l.map(p => p.reel));
  return <Bloc id="caches" titre="Les pays cachés" aide="Les pays dont vous dépendez plus que vos fournisseurs ne le montrent, à la mine, à l’usine ou en transit. Ajoutez-les à ceux que vous surveillez." href="dependances.html" lien="Voir Dépendances cachées">
    {!l.length ? <p>Aucun pays caché au-dessus de 1 % de vos dépenses.</p> : <table className="sy-pays"><thead><tr><th scope="col">Pays</th><th scope="col">Part directe</th><th scope="col">Part estimée</th><th scope="col">Confiance</th></tr></thead>
      <tbody>{l.map(p => <tr key={p.iso}><th scope="row"><LienPays iso={p.iso} /> <small>{p.achats.filter(a => a.reel >= 1).slice(0, 3).map(a => court(a.k)).join(", ")}</small></th>
        <td data-l="Part directe">{absent(p) ? "0\u00a0%" : valeur(A, p.direct)}</td>
        <td data-l="Part estimée"><b>{valeur(A, p.reel)}</b><span className="sy-paire" aria-hidden="true"><i style={{ width: `${100 * p.reel / max}%` }} /><i className="dir" style={{ width: `${100 * p.direct / max}%` }} /></span></td>
        <td data-l="Confiance"><Confiance n={p.conf} /></td></tr>)}</tbody></table>}
    <p className="sy-inconnu">{tous.length > 4 && `${tous.length - 4 > 1 ? `${tous.length - 4} autres pays cachés` : "Un autre pays caché"} dans l’outil détaillé. `}{A.surete[0] >= .05 ? <><b>{pc(A.surete[0])}</b> de vos dépenses ont une origine inconnue. </> : "Aucune origine n’est restée inconnue. "}Parts de vos dépenses, estimées par pays : seuls vos fournisseurs peuvent les confirmer.</p>
  </Bloc>;
}

/* ---------- Le plan ---------- */
/* Un nouveau pays peut acheter là où achetait l'ancien : c'est ici que les deux outils se répondent */
function Origines({ or, confirme, crise }) {
  const touches = or.filter(o => o.communs.length), flous = or.filter(o => !o.communs.length && o.flous.length);
  return <div className={"sy-orig" + (touches.length ? " alerte" : "")}>
    <h3>{touches.length ? "Attention : de nouveaux pays, mais la même origine" : flous.length ? "Origine des nouveaux pays : à vérifier" : "Les nouveaux pays ont une autre origine"}</h3>
    <p className="aide-s">Changer de fournisseur protège peu si le nouveau achète là où achetait l’ancien. Nous remontons donc la chaîne de chaque pays que le plan renforce.</p>
    {touches.map(o => { const c = o.communs[0]; return <div key={o.i.id} className="sy-or">
      <p><b>{`${court(o.i.k)} : ${lePays(c.iso)} resterait derrière ${pct(c.apres)} de vos achats`}</b>{c.direct < c.apres - 1 && `, et non ${pct(c.direct)} comme le montrent les fournisseurs directs`}{`. Aujourd’hui : ${pct(c.avant)}.`}</p>
      <ul>{c.par.map(h => <li key={h.iso}><span>{h.iso === c.iso ? `${nomPays(h.iso)} : l’ancien fournisseur (${nomPays(h.commun.ancien)}) s’y approvisionnait déjà.` : `${nomPays(h.iso)} : ${pct(100 * h.commun.part)} de son offre passerait par ${lePays(c.iso)}.`}</span> <Confiance n={h.commun.conf} /></li>)}</ul>
      {o.communs.length > 1 && <p className="sy-note">{`Autre origine commune : ${pays(o.communs.slice(1))}.`}</p>}</div>; })}
    {confirme && <p className="sy-si">{`Si ces origines se confirment, il resterait ${meur(confirme.confirme)} de pertes dans la crise la plus chère (${nomDe(crise)}), et non ${confirme.prevu > 1e-9 ? meur(confirme.prevu) : "zéro"} comme le prévoit le plan.`}</p>}
    {flous.map(o => <p key={o.i.id}>{`${court(o.i.k)} : l’origine de ce que vendent ces pays est surtout inconnue (${pays(o.flous)}). Demandez-la avant de signer.`}</p>)}
    {!touches.length && !flous.length && <p>Nos données ne montrent pas de pays commun entre les anciens fournisseurs et les nouveaux.</p>}
  </div>;
}
export function Plan({ d, R, E, reg, plan, or, confirme, attente }) {
  const { argent, chere, manquent } = R, max = 5;
  const reduit = argent && plan ? partDe(plan.avant - plan.reste, plan.avant) : 0, m = plan?.mesures || [];
  return <Bloc id="plan" titre="Le plan conseillé" aide={!argent ? "Le stock qu’il faudrait pour tenir dans la crise la plus lourde. Avec la marge de vos activités, cette partie devient un plan chiffré." : reg.budget === null ? "La combinaison de stocks et de pays fournisseurs qui évite presque toutes les pertes évitables, sans dépenser plus que nécessaire." : "La combinaison de stocks et de pays fournisseurs qui évite le plus de pertes dans le budget que vous avez choisi."} href={argent ? "impact.html#plan" : "alternatives.html"} lien={argent ? "Changer le budget" : "Voir Fournisseurs alternatifs"}>
    {!argent ? !manquent.length ? <p>Vos stocks suffisent dans les crises prêtes. Le plan chiffré demande la marge de vos activités.</p> : <><p>Sans marge, nous ne pouvons pas comparer le coût d’une protection à ce qu’elle évite. Voici le stock en plus qu’il faudrait pour ne jamais manquer dans la crise la plus lourde.</p>
        <ul className="sy-mes">{manquent.slice(0, max).map(x => { const s = sansMarge(d, x); return <li key={x.id}><span><b>{court(x.k)}</b> {s.rep && <small>D’autres pays fournisseurs sont aussi possibles.</small>}</span><span className="sy-m"><b>{jours(s.jours)}</b> <small>de stock en plus</small></span></li>; })}</ul></>
      : !plan ? attente ? <p role="status">Calcul du plan en cours…</p> : <p>Aucun plan à proposer.</p>
      : !m.length ? <p>{plan.avant <= 1e-9 ? "Il n’y a pas de perte à éviter dans les crises prises en compte." : plan.sansDepense.length && !plan.horsBudget ? `Saisissez la dépense annuelle de ces achats pour chiffrer un plan : ${noms(plan.sansDepense)}.` : plan.horsBudget ? "Le budget choisi ne permet aucune mesure." : "Aucune de ces mesures ne réduit la perte."}</p>
      : <div aria-busy={attente}>
        <div className="sy-chiffres"><p className="sy-gros"><b>{meur(plan.cout)}</b> <span>par an</span></p><p className="sy-gros gain"><b>{pct(reduit)}</b> <span>{plan.reste > 1e-9 ? `des pertes évitées : il reste ${meur(plan.reste)} sur ${meur(plan.avant)}` : `des pertes évitées, sur ${meur(plan.avant)}`}</span></p></div>
        <p className="sy-note">{`Pertes additionnées sur ${E.liste.length > 1 ? `les ${E.liste.length} crises prises en compte` : "la crise prise en compte"}, comme si chacune arrivait une fois.`}{E.frequences > 0 && ` Avec vos fréquences : ${meur(plan.an.avant - plan.an.apres)} évités par an, en moyenne.`}{plan.immobilise > 0 && ` Le stock en plus demande aussi d’avancer ${meur(plan.immobilise)}, une seule fois.`}</p>
        <h3>Les mesures, de la plus utile à la moins utile</h3>
        <ol className="sy-mes">{m.slice(0, max).map(x => <li key={x.i.id}><span><b>{court(x.i.k)}</b> {x.jours > 0 && <small>{`${jours(x.jours)} de stock en plus`}</small>} {x.rep && <small>{`Part en hausse : ${x.rep.gagnent.map(([a, v]) => `${nomPays(a)} (+${Math.round(v)} points)`).join(", ")}`}</small>}</span><span className="sy-m"><b>{meur(x.cout)}</b> <small>par an</small></span></li>)}</ol>
        {m.length > max && <p className="sy-note">{m.length - max > 1 ? `Et ${m.length - max} autres mesures, pour ${meur(m.slice(max).reduce((s, x) => s + x.cout, 0))} par an.` : `Et une autre mesure, pour ${meur(m[max].cout)} par an.`}</p>}
        {or.length > 0 && <Origines or={or} confirme={confirme} crise={chere} />}</div>}
  </Bloc>;
}

/* ---------- À vérifier : ce qui changerait le plus la décision d'abord ; sept lignes au plus ---------- */
export function Verifier({ R, A, E, reg, manque, plan, or, exact }) {
  const l = [], poser = (cle, texte, href, lien) => l.push({ cle, texte, href, lien }), q = questions(A, 3);
  if (!R.argent) poser("marge", "Saisissez la marge d’au moins une activité et les achats dont elle dépend : sans elle, ni coût ni plan chiffré.", "impact.html#activites", "Saisir");
  if (manque.sansPays.length) poser("pays", `Ajoutez un pays fournisseur à ces achats, absents de tous les calculs : ${listeMax(manque.sansPays.map(court), 4)}.`, "dossier.html", "Compléter");
  if (manque.sansDepense.length) poser("depense", `Saisissez la dépense annuelle de ces achats, sans laquelle leur protection n’a pas de prix : ${listeMax(manque.sansDepense.map(court), 4)}.`, "dossier.html", "Compléter");
  for (const o of or.filter(o => o.communs.length || o.flous.length).slice(0, 2)) poser("or" + o.i.id, `Demandez aux nouveaux fournisseurs envisagés d’où vient ce qu’ils vendent : ${court(o.i.k)} (${[...o.communs.flatMap(c => c.par), ...o.flous].map(h => nomPays(h.iso)).join(", ")}).`, "dependances.html#questions", "Préparer");
  for (const m of (plan?.mesures || []).filter(m => m.rep && contraintes(m.i).length).slice(0, 2)) poser("con" + m.i.id, `Tenez compte de vos engagements avant de changer de fournisseur, ${court(m.i.k)} : ${contraintes(m.i).join(" ; ")}.`, "dossier.html", "Revoir");
  if (R.argent && plan?.mesures.length) {
    const p = reg.portage === DEFAUT.portage, s = reg.surcout === DEFAUT.surcout, st = plan.mesures.some(m => m.jours), rp = plan.mesures.some(m => m.rep);
    if (p && st || s && rp) poser("taux", p && st && s && rp ? `Remplacez les deux taux de départ par vos chiffres : ${reg.portage} % par an pour détenir un stock, ${reg.surcout} % de surcoût chez un nouveau fournisseur.` : p && st ? `Remplacez le taux de départ par votre chiffre : ${reg.portage} % par an pour détenir un stock.` : `Remplacez le taux de départ par votre chiffre : ${reg.surcout} % de surcoût chez un nouveau fournisseur.`, "impact.html#mesures", "Régler");
  }
  if (q.length) poser("liens", `Faites confirmer l’origine de vos livraisons les moins sûres : ${q.map(x => `${court(x.x.k)} (${nomPays(x.g.iso)})`).join(", ")}.`, "dependances.html#questions", "Voir les questions");
  if (R.chere && !E.liste.some(c => c.id === R.chere.id)) poser("hors", `La crise la plus chère n’est pas prise en compte dans le plan : ${nomDe(R.chere)}. Ajoutez-la si vous la jugez possible.`, "impact.html#mesures", "Ajouter");
  if (R.argent && manque.incompletes.length) poser("activites", `Complétez ces activités, laissées hors du calcul : ${listeMax(manque.incompletes.map(a => a.nom || "activité sans nom"), 3, true)}.`, "impact.html#activites", "Compléter");
  if (manque.libres.length) poser("libres", `Ces achats ne sont rattachés à aucune activité, leur manque ne coûte donc rien ici : ${listeMax(manque.libres.map(court), 4)}.`, "impact.html#activites", "Rattacher");
  if (R.chere && !E.frequences) poser("freq", "Jugez si ces crises sont possibles et à quelle fréquence : le plan se paie chaque année, la perte n’arrive qu’avec la crise.", "impact.html#mesures", "Indiquer");
  if (exact === false) poser("exact", "Le plan est le meilleur trouvé, pas forcément le meilleur possible : il y a trop d’achats pour tout comparer.", "impact.html#plan", "Voir");
  return <Bloc id="verifier" titre="À vérifier avant de décider" aide="Les points qui peuvent changer la décision, tirés de votre dossier. Commencez par le premier." href="dossier.html" lien="Revoir mes achats">
    {!l.length ? <p>Rien de manquant dans votre dossier. Faites tout de même confirmer les prix et les volumes par vos fournisseurs.</p> : <ol className="sy-ver">{l.slice(0, 7).map(x => <li key={x.cle}><p>{x.texte}</p><a className="no-print" href={x.href} aria-label={`${x.lien} : ${x.texte}`}>{x.lien}</a></li>)}</ol>}
  </Bloc>;
}
