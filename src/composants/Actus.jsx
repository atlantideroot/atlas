/* Articles du fil liés à une fiche. Le rapprochement est fait à la collecte (scripts/apparier_actus.js). */
import { useState } from "react";
import { D } from "../lib/donnees.js";
import { Fleche, Lien, Photo } from "./base.jsx";

let memo;
export function fil() {
  if (!memo) { const A = D.actusLiees, tous = A.articles.map(a => ({ ...a, ts: Date.parse((a.t || a.date + "T12:00") + "Z") })); memo = { tous, liste: tous.slice(0, A.recents), liens: A.liens }; }
  return memo;
}
const jour = ts => new Date(ts).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
export function CarteActu({ a }) {
  const [img, poser] = useState(!!a.image);
  return <article className={"acard" + (img ? "" : " sans-img")}>{img && <Photo src={a.image} w={420} className="acard-ph" onVide={() => poser(false)} />}
    <div className="acard-bd"><h3><Lien href={a.url} lang={a.langue}>{a.titre}</Lien>{a.langue === "en" && <span className="lg-en" title="Article en anglais">EN</span>}</h3><p className="acard-src">{a.source} · {jour(a.ts)}</p></div></article>;
}
/* genre : "pays", "energie" ou "materiau" ; rien n'est affiché sans article lié */
export function ActusLiees({ genre, cle, max = 6, titre }) {
  const { tous, liens } = fil(), l = (liens[genre]?.[cle] || []).slice(0, max).map(i => tous[i]);
  if (!l.length) return null;
  return <section className="actus-lies"><div className="acards-h"><h2 className="sec">{titre}<small>{l.length} article{l.length > 1 ? "s" : ""} récent{l.length > 1 ? "s" : ""} du fil</small></h2><a className="aller" href="actualites.html">Tout le fil d’actualités <Fleche /></a></div>
    <div className="acards">{l.map(a => <CarteActu key={a.url} a={a} />)}</div></section>;
}
