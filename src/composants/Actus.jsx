/* Articles du fil liés à une fiche. Le rapprochement est fait à la collecte (scripts/apparier_actus.js). */
import { D } from "../lib/donnees.js";
import { LG } from "../lib/langue.js";
import { Fleche, Langue, Lien, Photo } from "./base.jsx";

/* versions anglaise et espagnole : d'abord les titres dans une langue que le lecteur comprend */
const lisible = a => a.langue === LG || a.langue === "en";
let memo;
export function fil() {
  if (!memo) { const A = D.actusLiees, tous = A.articles.map(a => ({ ...a, ts: Date.parse((a.t || a.date + "T12:00") + "Z") })); memo = { tous, liste: LG === "fr" ? tous.slice(0, A.recents) : tous.slice(0, A.recents).sort((a, b) => lisible(b) - lisible(a)), liens: A.liens }; }
  return memo;
}
const jour = ts => new Date(ts).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
export function CarteActu({ a }) {
  return <article className={"acard" + (D.images[a.img] ? "" : " sans-img")}><Photo img={a.img} className="acard-ph" />
    <div className="acard-bd"><h3><Lien href={a.url} lang={a.langue}>{a.titre}</Lien><Langue l={a.langue} /></h3><p className="acard-src">{a.source} · {jour(a.ts)}</p></div></article>;
}
/* genre : "pays", "energie" ou "materiau" ; rien n'est affiché sans article lié */
export function ActusLiees({ genre, cle, max = 6, titre }) {
  const { tous, liens } = fil(), l = (liens[genre]?.[cle] || []).slice(0, max).map(i => tous[i]);
  if (!l.length) return null;
  return <section className="actus-lies"><div className="acards-h"><h2 className="sec">{titre}<small>{l.length} {l.length > 1 ? "articles récents du fil" : "article récent du fil"}</small></h2><a className="aller" href="actualites.html">Tout le fil d’actualités <Fleche /></a></div>
    <div className="acards">{l.map(a => <CarteActu key={a.url} a={a} />)}</div></section>;
}
