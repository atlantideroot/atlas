/* Accueil : page de présentation de l'offre, sans outil. Les chiffres viennent des données du site ; les photos, de Wikimedia Commons (mêmes œuvres que assets/data/images.js, en plus grand). */
import { useMemo } from "react";
import { D, fluxSet, fmt, fmtMd } from "../lib/donnees.js";
import { LG } from "../lib/langue.js";
import { choc, lireDossier, useDossier } from "../lib/exposition.js";
import { PAGES } from "../pages.mjs";
import { Fleche, Lien, Titre } from "../composants/base.jsx";
import { Aller } from "../composants/Habillage.jsx";
import { essayer } from "../composants/Outils.jsx";

const MAIL = "baptlaupro@gmail.com";
/* fichier : assets/img/accueil/<f>.webp ; img : clé du crédit dans images.js. La photo s'affiche sans attendre les données, le crédit les suit. */
function Image({ f, img, l, h, petite, eager, sizes, className, pret }) {
  const i = pret && D.images[img], src = `assets/img/accueil/${f}.webp`;
  return <figure className={className}><img src={src} srcSet={petite ? `assets/img/accueil/${f}-s.webp ${petite}w, ${src} ${l}w` : undefined} sizes={petite ? sizes : undefined} width={l} height={h} alt="" loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" />
    {i && <figcaption>Photo : <Lien href={i.page}>{i.auteur}</Lien>, {i.licenceUrl ? <Lien href={i.licenceUrl}>{i.licence}</Lien> : i.licence}</figcaption>}</figure>;
}

/* ---------- Chiffres : calculés à partir des fiches Matériaux et des échanges déclarés ---------- */
function chiffres() {
  const M = D.materiaux, tete = m => Math.max(m.extraction?.[0]?.[1] || 0, m.raffinage?.[0]?.[1] || 0), g = M.find(m => m.cle === "graphite")?.raffinage?.find(x => x[0] === "CHN")?.[1];
  const F = fluxSet(), o = F ? choc({ passages: ["Détroit d’Ormuz"] }) : null, ormuz = o ? o.perdu + o.retarde : 0;
  return [
    M.length > 0 && { v: `${M.filter(m => tete(m) > 50).length} sur ${M.length}`, t: "Matériaux critiques pour lesquels un seul pays assure plus de la moitié de l’extraction ou du raffinage mondial.", s: "Fiches Matériaux : USGS, AIE, World Mining Data, BGS", u: "materiaux.html" },
    g && { v: `${fmt(g, 0)} %`, t: "Part de la Chine dans le raffinage du graphite, matériau des anodes de batteries.", s: "AIE, Global Critical Minerals Outlook 2026", u: "materiaux.html#graphite" },
    ormuz > 0 && { v: fmtMd(ormuz), t: "Échanges d’énergie déclarés qui passaient en un an par le détroit d’Ormuz, avant la crise de 2026.", s: "Estimation d’après UN Comtrade, par la route maritime la plus courte", u: "points-critiques.html" }
  ].filter(Boolean);
}
function Constat({ pret }) {
  const l = useMemo(() => pret ? chiffres() : [], [pret]);
  return <section className="ac ac-constat">
    <div><h2>Plusieurs fournisseurs, une seule origine</h2>
      <p>Un portefeuille de fournisseurs peut paraître équilibré et reposer pourtant sur le même pays, la même raffinerie ou le même détroit.</p>
      <p>Un quota, une licence refusée ou un passage fermé touche alors plusieurs contrats à la fois. Mieux vaut le savoir avant de signer le prochain.</p></div>
    <ul className="ac-chiffres">{l.map(x => <li key={x.u}><b>{x.v}</b><div><p>{x.t}</p><a href={x.u}>{x.s}</a></div></li>)}</ul>
  </section>;
}

/* ---------- Offre ---------- */
const OFFRE = [
  ["exposition.html", "Où vous êtes fragile", "Un score de 0 à 100 pour chaque achat et pour l’ensemble, avec sa cause : trop peu de pays fournisseurs, pays sous tension, détroit exposé ou marché mondial concentré."],
  ["scenarios.html", "Ce qu’une crise bloquerait", "Détroit fermé, exportations coupées, quota : vous voyez les achats touchés, la dépense bloquée et le nombre de jours que vos stocks peuvent tenir."],
  ["alternatives.html", "Vers quels pays vous tourner", "Les autres pays producteurs, classés selon leur capacité, leur stabilité et la route de livraison, avec une répartition qui réduit votre risque."],
  ["alertes.html", "Ce qui a changé depuis votre dernière visite", "Prix, notes de risque et presse : seulement ce qui concerne vos pays, vos matériaux et vos passages."],
  ["rapport.html", "Quoi présenter à la direction", "Chaque mois, un rapport de quelques pages qui réunit le score, les scénarios et les points à traiter."]
];
const ROLES = [
  ["Direction des achats", "Quel achat faut-il traiter en premier ?", "Vos achats classés du plus exposé au moins exposé, avec la cause principale."],
  ["Gestion des risques", "Que se passe-t-il si ce détroit ferme trois mois ?", "Les livraisons perdues, les retards et la date où le stock s’épuise."],
  ["Direction financière", "Quelle part de nos dépenses est exposée ?", "La dépense annuelle par pays, par passage et par scénario."],
  ["Direction générale", "Où en sommes-nous ce mois-ci ?", "Quelques phrases de synthèse, puis le détail pour qui veut vérifier."]
];
const ETAPES = [
  ["Entrez vos achats", "Une à deux minutes par achat", "Pour chaque énergie ou matériau : les pays fournisseurs, la dépense annuelle et le stock. À la main, ou en collant un tableau Excel."],
  ["Lisez le résultat", "Immédiat", "Le score, ses causes et les pays ou détroits dont vous dépendez le plus. Chaque page explique son calcul."],
  ["Décidez", "À votre rythme", "Testez une crise, comparez d’autres pays, puis imprimez le rapport pour votre comité."]
];
const FAQ = [
  ["Faut-il créer un compte ?", "Non, ni compte ni adresse à donner. Vos achats sont enregistrés dans votre navigateur. Pour les reprendre sur un autre ordinateur, téléchargez le fichier de sauvegarde."],
  ["Est-ce payant ?", "L’accès est gratuit aujourd’hui, outils et rapport compris."],
  ["Que faire si je ne connais pas le pays d’origine ?", "Demandez à votre fournisseur d’où vient la matière, et pas seulement d’où elle est expédiée. En attendant, L’Atlas propose les trois premiers exportateurs mondiaux comme point de départ."],
  ["Puis-je décider sur la seule base du score ?", "Non. Le score sert à classer vos priorités. C’est une estimation à l’échelle des pays : elle ne tient pas compte de vos contrats, de la qualité ni des volumes réellement disponibles."],
  ["Les textes sont-ils écrits par une intelligence artificielle ?", "En partie. La plupart des chiffres sont recopiés depuis les bases publiques par des programmes, sans IA. Des textes et des notes de risque sont rédigés avec l’aide d’une IA et n’ont pas encore été relus par un expert extérieur."],
  ["Qui édite L’Atlas ?", "Une personne, à titre non professionnel. L’Atlas n’est pas un cabinet et ne réalise pas de missions : c’est un outil que vous utilisez vous-même, avec une méthode que vous pouvez vérifier."]
];
const ACCES = [["globe", PAGES.globe.resume], ["pays", PAGES.pays.resume], ["points", PAGES.points.resume], ["energies", PAGES.energies.resume], ["materiaux", PAGES.materiaux.resume], ["prix", PAGES.prix.resume], ["actualites", "La presse spécialisée, relevée deux fois par jour"]];

/* Un vrai dossier n'est jamais remplacé par l'exemple : le bouton l'ouvre. Des suivis d'alertes seuls comptent aussi. */
const vide = d => !d.intrants.length && !d.nom && !Object.values(d.suivis).some(l => l.length);
function Exemple({ rapport }) {
  const d = useDossier(), libre = vide(d) || d.exemple;
  return libre ? <a className="btn ghost" href={rapport ? "rapport.html" : "exposition.html"} onClick={() => { if (vide(lireDossier())) essayer(); }}>{rapport ? "Ouvrir le rapport d’exemple" : "Voir un exemple"}</a>
    : <a className="btn ghost" href={!d.intrants.length ? "dossier.html" : rapport ? "rapport.html" : "exposition.html"}>{rapport && d.intrants.length ? "Ouvrir mon rapport" : "Ouvrir mon dossier"}</a>;
}
const Evaluer = () => <a className="btn" href="dossier.html">Évaluer mon exposition <Fleche /></a>;

export default function Accueil({ pret }) {
  return <>
    <section className="ac-hero">
      <div className="ac-hero-t">
        <Titre>Préparez vos achats à la prochaine crise</Titre>
        <p className="ac-lede">L’Atlas montre aux directions des achats, des risques et des finances de quels pays et de quels détroits dépendent leur énergie et leurs matériaux critiques, ce qu’une rupture bloquerait et vers quels pays se tourner.</p>
        <div className="ac-actions"><Evaluer /><Exemple /></div>
        <p className="ac-note">Gratuit et sans compte. Vos données restent dans votre navigateur.</p>
      </div>
      <Image f="navire" img="conteneurs-1" l={1280} h={1223} petite={720} eager sizes="(max-width: 900px) 100vw, 56vw" className="ac-ph ac-hero-p" pret={pret} />
    </section>

    <Constat pret={pret} />
    <Image f="mine" img="mine-1" l={1760} h={733} petite={800} sizes="(max-width: 600px) 160vw, 100vw" className="ac-ph ac-bande" pret={pret} />

    <section className="ac ac-offre">
      <header><h2>Cinq réponses pour décider</h2><p>L’Atlas part de vos achats, pas d’un panorama général. Chaque réponse porte sur votre entreprise.</p></header>
      <ul>{OFFRE.map(([u, t, x]) => <li key={u}><a href={u}><h3>{t}</h3><p>{x}</p><Fleche /></a></li>)}</ul>
    </section>

    <section className="ac-rapport"><div className="ac">
      <figure><img src={`assets/img/accueil/rapport-${LG}.webp`} width="1240" height="1754" loading="lazy" decoding="async" alt="Première page du rapport : synthèse, score de 0 à 100, ses quatre composantes et tableau des achats." />
        <figcaption>Première page du rapport d’une entreprise fictive. Les données de marché sont réelles.</figcaption></figure>
      <div><h2>Un rapport prêt pour le comité de direction</h2>
        <p>Vous l’enregistrez en PDF depuis votre navigateur, avec votre commentaire. Il contient :</p>
        <ul><li>une synthèse en quelques phrases ;</li><li>le score et ses causes, achat par achat ;</li><li>les scénarios de crise, comparés à vos stocks ;</li><li>les points à traiter et les options à étudier ;</li><li>les prix et la presse du mois sur vos achats.</li></ul>
        <Exemple rapport /></div>
    </div></section>

    <section className="ac ac-roles">
      <Image f="fonderie" img="aluminium-1" l={820} h={980} className="ac-ph" pret={pret} />
      <div><h2>À chacun sa question</h2>
        <dl>{ROLES.map(([r, q, x]) => <div key={r}><dt>{r}</dt><dd><b>{q}</b>{x}</dd></div>)}</dl></div>
    </section>

    <section className="ac ac-etapes">
      <h2>De vos achats à une décision, en trois étapes</h2>
      <ol>{ETAPES.map(([t, d, x]) => <li key={t}><h3>{t}</h3><p>{x}</p><small>{d}</small></li>)}</ol>
    </section>

    <section className="ac ac-confiance">
      <header><h2>Des chiffres vérifiables, des limites écrites</h2><Aller href="methode.html#exposition">Lire la méthode</Aller></header>
      <div className="ac-preuves">
        <div><h3>Des sources publiques</h3><p>UN Comtrade pour les échanges ; USGS et AIE pour les matériaux ; Energy Institute, Ember et EIA pour l’énergie. Chaque fiche indique les siennes.</p></div>
        <div><h3>Un calcul publié</h3><p>Le poids de chaque critère, les règles des scénarios et le classement des pays sont expliqués en détail.</p></div>
        <div><h3>Vos achats restent chez vous</h3><p>Le calcul se fait dans votre navigateur. Pays, dépenses et stocks ne sont jamais envoyés à L’Atlas.</p></div>
        <div><h3>Rien à vous vendre</h3><p>L’Atlas compare des pays, pas des entreprises. Il n’affiche pas de publicité et ne vend aucune matière première.</p></div>
        <p className="ac-limites"><b>Ce que L’Atlas ne fait pas.</b> Les scores, les détours et les scénarios sont des estimations. Ils ne prédisent pas une crise et ne remplacent ni un audit de vos fournisseurs, ni un conseil financier, juridique ou en investissement.</p>
      </div>
    </section>

    <section className="ac ac-acces">
      <h2>Les données du marché, en accès libre</h2>
      <ul>{ACCES.map(([k, x]) => <li key={k}><a href={PAGES[k].fichier}><b>{PAGES[k].menu}</b><span>{x}</span></a></li>)}</ul>
    </section>

    <section className="ac ac-faq">
      <h2>Questions fréquentes</h2>
      <div>{FAQ.map(([q, r]) => <details key={q}><summary>{q}<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg></summary><p>{r}</p></details>)}</div>
    </section>

    <section className="ac-fin"><div className="ac">
      <h2>Commencez par vos trois achats les plus importants</h2>
      <div><p>Trois lignes suffisent pour obtenir un premier score et savoir où regarder.</p>
        <div className="ac-actions"><Evaluer /><Exemple /></div>
        <p className="ac-mail">Une question ou une erreur à signaler ? <a href={"mailto:" + MAIL}>{MAIL}</a></p></div>
    </div></section>
  </>;
}
