/* Accueil : présentation commerciale, sans outil ni saisie. Les chiffres viennent des données du site, les écrans du moteur de calcul
   appliqué à l'entreprise fictive d'exemple. Ni effet ni décor : dégradés de bleus, filets et données. */
import { useMemo } from "react";
import { D, couleur, fmt, fmtMd, nomPays, srcLabel } from "../lib/donnees.js";
import { lireDossier, nomPassage, useDossier } from "../lib/exposition.js";
import { lejour, meur } from "../lib/scenarios.js";
import { BIBLIOTHEQUE, FAMILLES } from "../lib/bibliotheque.js";
import { PAGES } from "../pages.mjs";
import { Aller } from "../composants/Habillage.jsx";
import { essayer } from "../composants/Outils.jsx";
import { Credit, PhotoRapport, PhotoScenario } from "../composants/PhotoFond.jsx";
import { Onglets, Questions, Tuile } from "../composants/accueil/Interactifs.jsx";
import { Cours, Decision, Dependances, EcranAlertes, EcranCrise, EcranDependances, EcranScore, Lignes, PageRapport, TableAchats, useExemple, useMarche } from "../composants/accueil/Ecrans.jsx";

const MAIL = "baptlaupro@gmail.com";

/* Un vrai dossier n'est jamais remplacé par l'exemple : le bouton l'ouvre. Des suivis d'alertes seuls comptent aussi. */
const vide = d => !d.intrants.length && !d.nom && !Object.values(d.suivis).some(l => l.length);
function Exemple({ rapport }) {
  const d = useDossier(), libre = vide(d) || d.exemple;
  return libre ? <a className="btn ghost" href={rapport ? "rapport.html" : "exposition.html"} onClick={() => { if (vide(lireDossier())) essayer(); }}>{rapport ? "Ouvrir le rapport d’exemple" : "Voir un exemple"}</a>
    : <a className="btn ghost" href={!d.intrants.length ? "dossier.html" : rapport ? "rapport.html" : "exposition.html"}>{rapport && d.intrants.length ? "Ouvrir mon rapport" : "Ouvrir mon dossier"}</a>;
}
const Evaluer = () => <a className="btn" href="dossier.html">Évaluer mon exposition</a>;

/* ---------- Concentration : pour chaque matériau, l'étape et le pays les plus dominants ---------- */
function concentrations() {
  return D.materiaux.map(m => { const e = m.extraction?.[0] || ["", 0], r = m.raffinage?.[0] || ["", 0], raf = r[1] > e[1], [iso, v] = raf ? r : e; return { cle: m.cle, nom: m.nom, iso, v, raf }; }).filter(x => x.v > 0).sort((a, b) => b.v - a.v);
}
function Dependance({ l }) {
  const n = l.filter(x => x.v > 50).length, dire = x => x.raf ? `${x.nom} : ${nomPays(x.iso)}, ${fmt(x.v, 0)} % du raffinage mondial` : `${x.nom} : ${nomPays(x.iso)}, ${fmt(x.v, 0)} % de l’extraction mondiale`;
  return <section className="ac duo">
    <div><p className="gros">{n}<span>{`sur ${l.length}`}</span></p><h2>matériaux critiques dépendent d’un seul pays</h2>
      <p>Un pays y assure plus de la moitié de l’extraction ou du raffinage mondial. Changer de fournisseur ne suffit pas : il faut changer d’origine, et cela se prépare.</p>
      <Aller href="materiaux.html">Voir les fiches Matériaux</Aller></div>
    <figure className="hi"><ol>{l.map(x => <li key={x.cle} data-fort={x.v > 50 || undefined} style={{ "--v": `${x.v}%` }}><a href={"materiaux.html#" + x.cle} title={dire(x)} aria-label={dire(x)}><i /></a></li>)}</ol>
      <ul>{l.slice(0, 6).map(x => <li key={x.cle}><b>{x.nom}</b><span>{nomPays(x.iso)}</span><em>{`${fmt(x.v, 0)} %`}</em></li>)}</ul>
      <figcaption>Part du premier pays, en % du total mondial, à l’étape la plus concentrée (extraction ou raffinage). Sources : USGS, AIE, World Mining Data, BGS.</figcaption></figure>
  </section>;
}

/* ---------- Réponses et crises ---------- */
const reponses = () => [
  { cle: "expo", titre: "Où vous êtes fragile", texte: "Un score de 0 à 100 pour chaque achat et pour l’ensemble, avec sa cause : trop peu de pays fournisseurs, pays sous tension, détroit exposé ou marché mondial concentré.", lien: <Aller href="exposition.html">Mon exposition</Aller> },
  { cle: "crise", titre: "Ce qu’une crise bloquerait, jour par jour", texte: "Détroit fermé, exportations coupées, quota : vous voyez les achats touchés, le jour où chaque stock s’épuise et le point de rupture à ne pas dépasser.", lien: <Aller href="scenarios.html">Scénarios</Aller> },
  { cle: "pays", titre: "Vers quels pays vous tourner", texte: "Les autres pays producteurs, classés selon leur capacité, leur stabilité et la route de livraison, avec une répartition qui réduit votre risque.", lien: <Aller href="alternatives.html">Fournisseurs alternatifs</Aller> },
  { cle: "alerte", titre: "Ce qui a changé depuis votre dernière visite", texte: "Prix, notes de risque et presse : seulement ce qui concerne vos pays, vos matériaux et vos passages.", lien: <Aller href="alertes.html">Alertes</Aller> },
  { cle: "rapport", titre: "Quoi présenter à la direction", texte: "Chaque mois, un rapport qui réunit le score, les scénarios et les points à traiter. Vous y ajoutez votre commentaire et l’enregistrez en PDF.", lien: <Aller href="rapport.html">Rapport complet</Aller> },
  { cle: "biblio", titre: `${BIBLIOTHEQUE.length} crises prêtes à être testées sur vos achats`, texte: "Chaque scénario donne ses hypothèses et, quand il existe, un précédent réel. Vous pouvez changer la durée, la gravité et la reprise.", lien: <Aller href="scenarios.html">Ouvrir les scénarios</Aller> }
];

const PHOTO_DE = { passages: "gibraltar", restrictions: "camion", conflits: "petrolier", climat: "eoliennes", combines: "montreal" };
const crises = () => FAMILLES.map(([cle, titre]) => { const l = BIBLIOTHEQUE.filter(m => m.famille === cle);
  return { cle, nom: titre, contenu: <><PhotoScenario cle={PHOTO_DE[cle]} /><p className="cr-n">{`${l.length} scénarios`}</p><ul className="cr-l">{l.map(m => <li key={m.id}>{m.nom}</li>)}</ul><a className="btn" href="scenarios.html">Ouvrir les scénarios</a><Credit cle={PHOTO_DE[cle]} /></> }; });

/* ---------- Métiers ---------- */
const Role = ({ q, r, x, ecran }) => <div className="rl"><div className="rl-t"><p className="rl-q">{q}</p><p className="rl-r">{r}</p>{x && <p className="rl-x"><span>Dans l’exemple</span>{x}</p>}</div><div className="rl-e">{ecran}</div></div>;
const roles = x => [
  { cle: "achats", nom: "Direction des achats", contenu: <Role q="Quel achat faut-⁠il traiter en premier ?" r="Vos achats sont classés du plus exposé au moins exposé, avec la cause principale de chaque note." x={x && `${x.pire.r.nom} : ${x.pire.score} sur 100, l’achat le plus exposé des ${x.b.lignes.length}.`} ecran={x && <EcranScore x={x} />} /> },
  { cle: "risques", nom: "Gestion des risques", contenu: <Role q="Que se passe-⁠t-⁠il si la livraison s’arrête ?" r="Vous lisez les livraisons perdues, les retards et la date où chaque stock s’épuise, crise par crise." x={x && `Si la Chine coupe ses matériaux sous licence, le stock de ${x.manque.r.nom.toLowerCase()} ne suffit plus au jour ${lejour(x.manque.tient)}.`} ecran={x && <EcranCrise x={x} />} /> },
  { cle: "finances", nom: "Direction financière", contenu: <Role q="Quelle part de nos dépenses est exposée ?" r="La dépense annuelle est répartie par pays, par passage maritime et par scénario." x={x && `${meur(x.b.passages[0].depense)} d’achats sur ${meur(x.b.depense)} suivent une route qui passe par ${nomPassage(x.b.passages[0].nom)}.`} ecran={x && <EcranDependances x={x} />} /> },
  { cle: "generale", nom: "Direction générale", contenu: <Role q="Où en sommes-nous ce mois-ci ?" r="Un score, quelques phrases de synthèse et les décisions à prendre. Le détail suit pour qui veut vérifier." x={x && `Score de ${x.b.score} sur 100 pour ${meur(x.b.depense)} d’achats par an.`} ecran={x && <EcranAlertes x={x} />} /> }
];

const FAQ = [
  ["Faut-il créer un compte ?", "Non, ni compte ni adresse à donner. Vos achats sont enregistrés dans votre navigateur. Pour les reprendre sur un autre ordinateur, téléchargez le fichier de sauvegarde."],
  ["Faut-il utiliser les trois outils ?", "Non. Ils sont indépendants : chacun a sa propre saisie, et effacer l’un ne touche pas les autres. « Ma chaîne » regarde des pays, « Mes fournisseurs » des entreprises, « Mes obligations » des règles."],
  ["Est-ce payant ?", "L’accès est gratuit aujourd’hui, outils et rapport compris."],
  ["Que faire si je ne connais pas le pays d’origine ?", "Demandez à votre fournisseur d’où vient la matière, et pas seulement d’où elle est expédiée. En attendant, L’Atlas propose les trois premiers exportateurs mondiaux comme point de départ."],
  ["Puis-je décider sur la seule base du score ?", "Non. Le score sert à classer vos priorités. C’est une estimation à l’échelle des pays : elle ne tient pas compte de vos contrats, de la qualité ni des volumes réellement disponibles."],
  ["Les textes sont-ils écrits par une intelligence artificielle ?", "En partie. La plupart des chiffres sont recopiés depuis les bases publiques par des programmes, sans IA. Des textes et des notes de risque sont rédigés avec l’aide d’une IA et n’ont pas encore été relus par un expert extérieur."],
  ["Qui édite L’Atlas ?", "Une personne, à titre non professionnel. L’Atlas n’est pas un cabinet et ne réalise pas de missions : c’est un outil que vous utilisez vous-même, avec une méthode que vous pouvez vérifier."]
];
const PRODUITS = [
  ["dossier", "Ma chaîne", "De quels pays dépendent mes achats ?", "Mesurez votre dépendance à l’énergie et aux matériaux, testez une crise et trouvez d’autres pays fournisseurs.", "Évaluer mes achats"],
  ["fournisseurs", "Mes fournisseurs", "À quelles entreprises puis-je faire confiance ?", "Comparez vos fournisseurs aux listes de sanctions de l’UE et des États-Unis, notez-les et suivez vos actions.", "Contrôler mes fournisseurs"],
  ["obligations", "Mes obligations", "Que me demande la loi ?", "Voyez quelles règles européennes vous concernent, repérez les produits à risque, estimez la taxe carbone et préparez vos preuves.", "Vérifier mes obligations"]
];
const SOURCES = [["UN Comtrade", "échanges entre pays"], ["USGS et AIE", "mines et raffinage"], ["Energy Institute, Ember, EIA", "énergie et électricité"], ["Banque mondiale, FMI, EIA", "prix publiés"]];
const Tete = ({ titre, children }) => <header className="tt"><h2>{titre}</h2>{children && <p>{children}</p>}</header>;

export default function Accueil({ pret }) {
  const x = useExemple(pret), m = useMarche(pret), l = useMemo(() => pret ? concentrations() : [], [pret]), C = useMemo(crises, [pret]);
  const suez = m?.passages.find(p => p[0] === "Canal de Suez")?.[1], ormuz = m?.passages.find(p => p[0] === "Détroit d’Ormuz")?.[1];
  return <>
    <section className="he marine"><div className="he-in">
      <div><h1>Préparez vos achats à la prochaine crise</h1>
        <p className="he-s">L’Atlas montre aux directions des achats, des risques et des finances de quels pays et de quels détroits dépendent leur énergie et leurs matériaux critiques, ce qu’une rupture bloquerait et vers quels pays se tourner.</p>
        <div className="he-a"><Evaluer /><Exemple /></div>
        <small>Gratuit et sans compte. Vos données restent dans votre navigateur.</small></div>
      <div className="pose he-e">{x && <EcranScore x={x} />}</div>
    </div></section>
    <div className="uni-a"><section className="so"><p>Données publiques</p><ul>{SOURCES.map(([n, t]) => <li key={n}><b>{n}</b><span>{t}</span></li>)}</ul></section></div>

    <div className="uni-b"><section className="ac" id="produits"><Tete titre="Trois outils, trois questions">Chacun fonctionne seul, avec ses propres données. Commencez par celui qui répond à votre question du moment.</Tete>
      <div className="gr">{PRODUITS.map(([k, titre, question, texte, lien]) => <article key={k}><h3>{titre}</h3><p><b>{question}</b></p><p>{texte}</p><Aller href={PAGES[k].fichier}>{lien}</Aller></article>)}</div></section></div>

    <div className="blanc"><section className="ac"><Tete titre="Cinq réponses pour décider">« Ma chaîne » part de vos achats, pas d’un panorama général. Voici ce qu’elle montre pour une entreprise fictive de batteries, avec de vraies données de marché.</Tete>
      <div className="gr">{reponses().map(r => <article key={r.cle}><h3>{r.titre}</h3><p>{r.texte}</p>{r.lien}</article>)}</div></section></div>

    <div className="uni-a"><section className="ac cr"><Onglets onglets={C} label="Familles de crises" /></section></div>

    <div className="uni-b"><Dependance l={l} /></div>

    <section className="ba-c marine"><div className="ac">
      <div className="duo"><div><h2>Un canal étroit, une route mondiale</h2><p className="gros">{suez ? fmtMd(suez) : "…"}</p></div>
        <div><p>d’échanges d’énergie déclarés empruntent en un an une route qui passe par le canal de Suez.{ormuz > 0 && ` Pour le détroit d’Ormuz, avant la crise de 2026 : ${fmtMd(ormuz)}.`}</p><small>Estimation d’après UN Comtrade, par la route maritime la plus courte.</small></div></div>
      {m && <ul className="ch">{m.passages.slice(0, 4).map(([p, v]) => <li key={p}><b>{fmtMd(v)}</b><span>{nomPassage(p)}</span></li>)}</ul>}</div></section>

    <div className="blanc"><section className="ac"><Tete titre="À chacun sa question" /><div className="ro"><Onglets onglets={roles(x)} label="Votre fonction" /></div></section></div>

    <div className="uni-a"><section className="ac"><Tete titre="De vos achats à une décision, en trois étapes" />
      <ol className="et">
        <li><div><PhotoRapport cle="achats" /><h3>Entrez vos achats</h3><p>Pour chaque énergie ou matériau : les pays fournisseurs, la dépense annuelle et le stock. À la main, ou en collant un tableau Excel.</p><small>Une à deux minutes par achat</small><Credit cle="achats" /></div><div className="et-v">{x && <TableAchats x={x} />}</div></li>
        <li><div><PhotoRapport cle="crises" /><h3>Lisez le résultat</h3><p>Le score, ses causes et les pays ou détroits dont vous dépendez le plus. Chaque page explique son calcul.</p><small>Immédiat</small><Credit cle="crises" /></div><div className="et-v">{x && <Dependances x={x} />}</div></li>
        <li><div><PhotoRapport cle="options" /><h3>Décidez</h3><p>Testez une crise, comparez d’autres pays, puis imprimez le rapport pour votre comité.</p><small>À votre rythme</small><Credit cle="options" /></div><div className="et-v">{x && <Decision x={x} />}</div></li>
      </ol></section></div>

    <div className="uni-b"><section className="ac duo rm"><div><h2>Un rapport prêt pour le comité de direction</h2>
      <p>Il réunit votre situation, les crises testées et les décisions à prendre, avec des phrases complètes et les sources de chaque chiffre.</p>
      <ul><li>Une synthèse et les décisions à prendre</li><li>Le score et ses causes, achat par achat</li><li>Les scénarios de crise, comparés à vos stocks</li><li>Les options, leurs limites et un plan d’action sur un an</li><li>Tous les graphiques, de vos achats aux alertes du mois</li></ul><Exemple rapport /></div>
      <figure><PageRapport /><figcaption>Page « En bref » du rapport d’une entreprise fictive. Les données de marché sont réelles.</figcaption></figure></section></div>

    <div className="blanc"><section className="ac"><Tete titre="Des chiffres vérifiables, et vos achats qui restent chez vous">Les données publiques viennent à votre navigateur. Pays, dépenses et stocks n’en sortent pas : le calcul se fait sur votre ordinateur.</Tete>
      <div className="gr"><article><h3>Un calcul publié.</h3><p>Le poids de chaque critère, les règles des scénarios et le classement des pays sont expliqués en détail.</p><Aller href="methode.html#exposition">Lire la méthode</Aller></article>
        <article><h3>Rien à vous vendre.</h3><p>L’Atlas ne recommande aucune entreprise, n’affiche pas de publicité et ne vend aucune matière première.</p></article>
        <article><h3>Des limites écrites.</h3><p>Les scores, les détours et les scénarios sont des estimations. Ils ne prédisent pas une crise et ne remplacent ni un audit de vos fournisseurs, ni un conseil financier, juridique ou en investissement.</p></article></div></section></div>

    <div className="uni-a"><section className="ac"><Tete titre="Les données du marché, en accès libre">Le même fonds de données sert à vos calculs et à ces pages, ouvertes à tous.</Tete>
      <div className="mo">
        <Tuile href="points-critiques.html" titre={PAGES.points.menu} texte="Échanges d’énergie par an qui passent par chaque détroit ou canal, estimation.">{m && <Lignes l={m.passages.slice(0, 5).map(([p, v]) => [p, nomPassage(p), v])} />}</Tuile>
        <Tuile href="prix.html" titre={PAGES.prix.menu} texte="Derniers prix publiés par les organismes de référence."><Cours /></Tuile>
        <Tuile href="energies.html" titre={PAGES.energies.menu} texte="Valeur des échanges déclarés, par source.">{m && <Lignes l={m.sources.map(([k, v]) => [k, srcLabel(k), v, couleur(k)])} />}</Tuile>
        <Tuile href="pays.html" titre={PAGES.pays.menu} texte="Premiers exportateurs d’énergie, et la fiche de chaque pays.">{m && <Lignes l={m.exportateurs.map(e => [e.iso, nomPays(e.iso), e.exp])} />}</Tuile>
        <Tuile href="materiaux.html" titre={PAGES.materiaux.menu} texte="Mines, raffinage, réserves et enjeux de chaque matériau."><p className="gros">{l.length || ""}</p><p>{l.map(c => c.nom.replace(/\s*\(.*\)/, "")).join(", ")}</p></Tuile>
        <Tuile href="actualites.html" titre={PAGES.actualites.menu} texte="La presse spécialisée, relevée deux fois par jour."><p className="gros">6</p><p>langues de presse : français, anglais, espagnol, portugais, allemand et italien</p></Tuile>
      </div></section></div>

    <div className="uni-b"><section className="ac duo fq"><div><h2>Questions fréquentes</h2><p>Une question ou une erreur à signaler ? <a href={"mailto:" + MAIL}>{MAIL}</a></p></div><Questions liste={FAQ} /></section></div>
  </>;
}
