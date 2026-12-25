/* Impact financier, étapes 2 et 3 : le classement des crises par marge perdue, puis le détail d'une crise. */
import { useMemo, useState } from "react";
import { fmt } from "../lib/donnees.js";
import { nomCause } from "../lib/impact.js";
import { ecrire, jours, lejour, meur, pct } from "../lib/scenarios.js";
import { Kpi, Segments } from "./base.jsx";
import { Aller } from "./Habillage.jsx";
import { Calcul } from "./Calcul.jsx";
import { etapesCrise, lignesCrises } from "../lib/calculs.js";
import { Curseur, J, Parts, montant, partDe } from "./ImCommun.jsx";

export const nomDe = c => c.genre === "pays" ? `${c.nom} à l’arrêt` : c.nom;
const ROUGE = "var(--risque-4)";

export function Classement({ l, reg, changer, actif, choisir, attente }) {
  const [vue, voir] = useState("tout"), [tout, etendre] = useState(false), genre = l.filter(c => vue === "tout" || c.genre === vue), x = genre.filter(c => c.total > 0), m = x[0]?.total || 1, sans = genre.length - x.length;
  return <section id="classement" className="bande im-etape" aria-labelledby="t-classement">
    <h2 className="sec" id="t-classement">Ce que chaque crise vous coûterait</h2>
    <p className="aide-s">Toutes les crises, classées de la plus chère à la moins chère pour vous. Vous savez ainsi lesquelles méritent un plan et lesquelles vous pouvez laisser de côté.</p>
    <div className="card">
      <div className="im-regles">
        <Curseur titre="Durée de l’arrêt d’un pays" valeur={reg.duree} min={7} max={365} unite={J} onChoix={v => changer({ duree: v })} />
        <div className="im-regle"><span className="im-nom">Durée des crises prêtes</span><Segments radio label="Durée des crises prêtes" valeur={reg.commune ? "commune" : "propre"} onChoix={v => changer({ commune: v === "commune" })} options={[["propre", "La leur"], ["commune", `${jours(reg.duree)} pour toutes`]]} /></div>
        <Curseur titre="Hausse de prix supposée" valeur={reg.hausse} max={200} pas={5} signe onChoix={v => changer({ hausse: v })} aide="Votre hypothèse, sur les achats touchés. L’Atlas ne prévoit aucun prix." />
      </div>
      <div className="im-barre"><Segments radio label="Crises affichées" valeur={vue} onChoix={v => { voir(v); etendre(false); }} options={[["tout", "Toutes"], ["crise", "Crises prêtes"], ["pays", "Un pays à l’arrêt"]]} /></div>
      {!x.length ? <p className="empty">Aucune de ces crises ne vous ferait perdre de marge : vos stocks couvrent tout ce qui manquerait.</p> : <ol className="im-rang" aria-busy={attente}>{(tout ? x : x.slice(0, 8)).map((c, i) => <li key={c.id}><button type="button" aria-pressed={actif === c.id} onClick={() => choisir(c.id)}>
        <span className="im-r">{i + 1}</span><span><b>{nomDe(c)}</b><small>{`${jours(c.s.duree)}, perte dès le jour ${lejour(c.debut)}`}</small></span>
        <span className="track"><i style={{ width: `${(100 * c.total / m).toFixed(1)}%`, "--c": ROUGE }} /></span>
        <span className="im-m"><b>{meur(c.total)}</b>{c.surcout > 0 && <small>{`et ${meur(c.surcout)} de surcoût d’achat`}</small>}</span></button></li>)}</ol>}
      {x.length > 8 && <button type="button" className="btn mini im-plus" aria-expanded={tout} onClick={() => etendre(!tout)}>{tout ? "Réduire la liste" : `Voir les ${x.length} crises`}</button>}
      <p className="src-note">{sans > 0 && x.length > 0 && <>{sans > 1 ? `${sans} autres crises ne vous coûteraient aucune marge.` : "Une autre crise ne vous coûterait aucune marge."}{" "}</>}Marge perdue si la crise arrive, et non une perte attendue : L’Atlas ne dit pas si elle est probable. Choisissez une ligne pour voir son détail.</p>
      {x.length > 0 && <Compte l={x} />}
    </div>
  </section>;
}

/* la même opération pour chaque crise : les nombres du tableau se multiplient vraiment entre eux */
function Compte({ l }) {
  const L = lignesCrises(l), a = L[0];
  return <div className="calc"><h3 className="calc-h">Comment ces montants sont calculés</h3>
    <p className="calc-i">{`Chaque crise est jouée jour par jour sur vos achats. Tant que le stock tient, vous ne perdez rien. Ensuite, chaque jour coûte votre marge du jour × la part qui manque. En additionnant ces parts, on obtient un nombre de jours d’arrêt complet, puis un montant.`}</p>
    <p className="calc-i im-ex">{`Exemple avec « ${a.nom} » : la perte commence au jour ${lejour(a.debut)} et dure ${jours(a.touches)}. Ces jours valent ${fmt(a.pleins, 1)} jours d’arrêt complet pour l’ensemble de vos activités. Une journée de marge, toutes activités réunies, vaut ${montant(a.parJour, 1)}, donc ${fmt(a.pleins, 1)} × ${montant(a.parJour, 1)} = ${montant(a.total, 1)}.`}</p>
    <div className="table-wrap" tabIndex={0} role="region" aria-label="Calcul de chaque crise"><table className="data im-cpt"><thead><tr><th scope="col">Crise</th><th scope="col" className="num">Première perte</th><th scope="col" className="num">Jours touchés</th><th scope="col" className="num">Jours d’arrêt complet, en tout</th><th scope="col" className="num">× marge par jour</th><th scope="col" className="num">= marge perdue</th></tr></thead>
      <tbody>{L.map(q => <tr key={q.c.id}><th scope="row">{q.nom}</th><td className="num">{`Jour ${lejour(q.debut)}`}</td><td className="num">{fmt(q.touches, 0)}</td><td className="num">{fmt(q.pleins, 1)}</td><td className="num">{montant(q.parJour, 1)}</td><td className="num"><b>{montant(q.total, 1)}</b></td></tr>)}</tbody></table></div>
    <p className="calc-f">{`Pourquoi moins de jours d’arrêt complet que de jours touchés ? Il manque rarement 100 % d’un achat, et une activité qui n’utilise pas cet achat continue.${l.length > L.length ? ` Les ${fmt(l.length - L.length, 0)} autres crises suivent la même règle.` : ""} Nombres arrondis à l’affichage.`}</p></div>;
}

/* Perte cumulée : lecture jour par jour, à la souris ou au clavier */
function Cumul({ c }) {
  const H = Math.max(1, Math.ceil(Math.max(c.r.fin, c.s.duree) * 1.04)), [j, lire] = useState(null), fin = c.jour.findLastIndex(v => v > 0), t = Math.min(j ?? fin, H - 1), y = k => k < 0 ? 0 : c.cumul[Math.min(k, c.r.fin - 1)] || 0;
  const trace = useMemo(() => { let s = "M0 100"; for (let k = 0; k < H; k++) s += `L${k + 1} ${(100 - 100 * y(k) / c.total).toFixed(2)}`; return s; }, [c, H]);
  const survol = e => { const b = e.currentTarget.getBoundingClientRect(); lire(Math.max(0, Math.min(H - 1, Math.floor((e.clientX - b.left) / b.width * H)))); }, lim = c.achats.filter(a => a.perte > 0 && a.x.manques[t] > 1e-6 && c.jour[t] > 0);
  return <div className="im-graphe">
    <div className="im-g"><div className="im-y" aria-hidden="true"><span>{meur(c.total)}</span><span>{meur(c.total / 2)}</span><span>0</span></div>
      <div className="im-t" onPointerMove={survol} onPointerDown={survol}><svg viewBox={`0 0 ${H} 100`} preserveAspectRatio="none" aria-hidden="true"><rect className="crise" x="0" y="0" width={c.s.duree} height="100" /><path className="grille" d={`M0 50H${H}`} /><path className="aire" d={`${trace}V100H0Z`} /><path className="perte" d={trace} /></svg>
        <i className="im-debut" style={{ left: `${100 * c.debut / H}%` }} /><i className="im-curs" style={{ left: `${100 * (t + 1) / H}%` }} /><i className="im-pt" style={{ left: `${100 * (t + 1) / H}%`, top: `${100 - 100 * y(t) / c.total}%` }} /></div></div>
    <div className="im-axe"><p aria-hidden="true"><span>Jour 1</span><span>{`Jour ${H}`}</span></p><input type="range" min={0} max={H - 1} value={t} onChange={e => lire(+e.target.value)} aria-label="Jour à lire sur la courbe" aria-valuetext={`jour ${lejour(t)}`} aria-describedby="im-lu" /></div>
    <p className="im-lu" id="im-lu" aria-live="polite"><b>{`Jour ${lejour(t)}`}</b> <span>{c.jour[t] > 0 ? `${meur(y(t))} perdus depuis le début, dont ${meur(c.jour[t])} ce jour-là.` : `${meur(y(t))} perdus depuis le début, rien ce jour-là.`}</span>{" "}{lim.length > 0 && <span>{`Il manque : ${lim.slice(0, 4).map(a => `${a.x.r.nom} (${pct(100 * a.x.manques[t])})`).join(", ")}${lim.length > 4 ? "…" : ""}`}</span>}</p>
    <div className="im-leg"><span className="l-perte">Marge perdue depuis le début</span><span className="l-debut">{`Début des pertes, jour ${lejour(c.debut)}`}</span><span className="l-crise">Durée de la crise</span></div>
  </div>;
}
const lien = c => "scenarios.html?" + ecrire(c.genre === "crise" ? { ...c.s, id: c.id } : c.s);
export function Detail({ c, l, choisir }) {
  const marge = c.activites.reduce((s, a) => s + a.marge, 0), touches = c.achats.filter(a => a.x.perdu > .05 || a.x.retarde > .05), g = k => l.filter(x => x.genre === k).map(x => <option key={x.id} value={x.id}>{x.total ? `${nomDe(x)} : ${meur(x.total)}` : `${nomDe(x)} : aucune perte`}</option>);
  return <section id="detail" className="bande im-etape" aria-labelledby="t-detail">
    <h2 className="sec" id="t-detail">Le détail d’une crise</h2>
    <p className="aide-s">Pour vérifier un montant ou le défendre devant votre direction : d’où il vient, quand la perte commence et quel achat en est la cause.</p>
    <div className="card">
      <label className="champ im-choix"><span>Crise à regarder</span><select className="field" value={c.id} onChange={e => choisir(e.target.value, true)}><optgroup label="Crises prêtes">{g("crise")}</optgroup><optgroup label="Un pays à l’arrêt">{g("pays")}</optgroup></select></label>
      <p className="im-phrase" aria-live="polite">{c.total > 0 ? `${nomDe(c)}, pendant ${jours(c.s.duree)} : vous perdriez ${meur(c.total)} de marge, à partir du jour ${lejour(c.debut)}.` : touches.length ? `${nomDe(c)} : des livraisons manqueraient, mais vos stocks tiendraient jusqu’au bout. Aucune marge perdue.` : `${nomDe(c)} : aucun achat nécessaire à vos activités ne serait touché.`}</p>
      {c.total > 0 && <>
        <div className="kpis"><Kpi v={meur(c.total)} cls="hot">de marge perdue</Kpi><Kpi v={pct(partDe(c.total, marge))}>de la marge annuelle de vos activités</Kpi><Kpi v={`Jour ${lejour(c.debut)}`}>début des pertes, stocks épuisés</Kpi>{c.surcout > 0 && <Kpi v={meur(c.surcout)}>de surcoût d’achat, compté à part</Kpi>}</div>
        <h3>La perte, jour après jour</h3><p className="aide-s">La courbe reste à zéro tant que vos stocks tiennent, puis monte chaque jour de manque. Le début de la pente est le temps dont vous disposez pour réagir.</p><Cumul key={c.id + c.s.duree} c={c} />
        <Calcul titre="Le calcul de cette crise, étape par étape" intro="De vos livraisons à votre marge. Chaque ligne se sert du résultat de la précédente." etapes={etapesCrise(c)} fin={`Nombres arrondis à l’affichage, montant exact conservé dans le calcul. ${c.surcout > 0 ? `Le surcoût d’achat, ${meur(c.surcout)}, est à part : dépense des achats touchés × hausse de prix supposée × durée de la crise ÷ 365.` : ""}`} />
        <h3>D’où vient la perte</h3><p className="aide-s">Trois façons de partager le même montant. Dans chaque colonne, les lignes s’additionnent au total.</p>
        <ul className="im-regle-l"><li><b>Par activité :</b> chacune garde sa propre perte, calculée ci-dessus.</li><li><b>Par achat :</b> la perte de chaque jour va à l’achat qui manque le plus ce jour-là. À égalité, elle est partagée.</li><li><b>Par cause :</b> cette perte est ensuite partagée entre les pays ou les passages, selon ce que chacun n’a pas livré ce jour-là.</li></ul>
        <div className="im-trois"><Parts titre="Activité arrêtée" total={c.total} c="var(--accent)" lignes={c.activites.filter(a => a.perte > 0).map(a => ({ cle: a.id, nom: a.nom || "Activité sans nom", v: a.perte }))} />
          <Parts titre="Achat qui bloque" total={c.total} c={ROUGE} lignes={c.achats.filter(a => a.perte > 0).map(a => ({ cle: a.x.id, nom: a.x.r.nom, v: a.perte }))} />
          <Parts titre="Pays ou passage en cause" total={c.total} c="var(--alerte)" lignes={c.causes.filter(a => a.perte > 0).map(a => ({ cle: a.cle, nom: nomCause(a), sous: a.genre === "passage" ? a.jours === null ? "passage fermé, aucune autre route" : `détour de ${jours(a.jours)}` : null, v: a.perte }))} /></div></>}
      {c.surcout > 0 && !c.total && <p>{`La hausse de prix supposée ajouterait ${meur(c.surcout)} de surcoût d’achat.`}</p>}
      {touches.length > 0 && <details className="im-verif" open={c.total > 0}><summary>Vérifier le calcul, ligne par ligne</summary>
        <div className="table-wrap" tabIndex={0} role="region" aria-label="Calcul par achat"><table className="data"><thead><tr><th scope="col">Achat touché</th><th scope="col" className="num">Stock</th><th scope="col" className="num">Coupé ou retardé</th><th scope="col" className="num">Jours tenus</th><th scope="col" className="num">Jours non couverts</th><th scope="col" className="num">Jours où il bloque</th><th scope="col" className="num">Perte attribuée</th></tr></thead>
          <tbody>{touches.map(({ x, perte, bloque }) => <tr key={x.id}><th scope="row">{x.r.nom}</th><td className="num">{jours(x.stock)}</td><td className="num">{pct(x.perdu + x.retarde)}</td><td className="num">{x.rupture ? jours(x.tient) : "toute la crise"}</td><td className="num">{fmt(x.manque, 0)}{x.manque > 0 && <small>{`${pct(100 * x.pire.part)} manquent au pire`}</small>}</td><td className="num">{fmt(bloque, 0)}</td><td className="num">{montant(perte)}</td></tr>)}</tbody></table></div>
        {c.total > 0 && <div className="table-wrap" tabIndex={0} role="region" aria-label="Calcul par activité"><table className="data"><thead><tr><th scope="col">Activité</th><th scope="col" className="num">Marge par an</th><th scope="col" className="num">Marge par jour</th><th scope="col" className="num">Jours touchés</th><th scope="col" className="num">Équivalent en jours d’arrêt complet</th><th scope="col" className="num">Marge perdue</th></tr></thead>
          <tbody>{c.activites.map(a => <tr key={a.id}><th scope="row">{a.nom || "Activité sans nom"}</th><td className="num">{montant(a.marge)}</td><td className="num">{montant(a.parJour, 1)}</td><td className="num">{fmt(a.jours, 0)}</td><td className="num">{fmt(a.pleins, 1)}</td><td className="num">{montant(a.perte)}</td></tr>)}
            <tr className="im-total"><th scope="row">Total</th><td className="num">{montant(marge)}</td><td className="num">{montant(marge / 365, 1)}</td><td /><td /><td className="num">{montant(c.total)}</td></tr></tbody></table></div>}
        <p className="im-aide">Marge perdue = marge par jour × équivalent en jours d’arrêt complet. Un jour où il manque 40 % de l’achat le plus rare compte pour 0,4 jour d’arrêt.</p></details>}
      <p className="im-suite"><Aller href={lien(c)}>Ouvrir cette crise dans Scénarios</Aller></p>
    </div>
  </section>;
}
