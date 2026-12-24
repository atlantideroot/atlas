/* Accueil : présentation commerciale, sans outil ni saisie. Les chiffres viennent des données du site, les écrans du moteur de calcul
   appliqué à l'entreprise fictive d'exemple, les photos de Wikimedia Commons (voir composants/accueil/photos.js). */
import { useEffect, useMemo } from "react";
import { D, fluxSet, fmt, fmtMd, nomPays, srcLabel, couleur } from "../lib/donnees.js";
import { LG } from "../lib/langue.js";
import { choc, lireDossier, nomPassage, useDossier } from "../lib/exposition.js";
import { lejour, meur } from "../lib/scenarios.js";
import { BIBLIOTHEQUE, FAMILLES } from "../lib/bibliotheque.js";
import { PAGES } from "../pages.mjs";
import { Nombre, Titre } from "../composants/base.jsx";
import { Aller, Logo } from "../composants/Habillage.jsx";
import { essayer } from "../composants/Outils.jsx";
import { useDefile } from "../composants/accueil/defile.js";
import { Credit, Photo } from "../composants/accueil/Photo.jsx";
import { Leve, TexteLu } from "../composants/accueil/Textes.jsx";
import { Bouton } from "../composants/accueil/Bouton.jsx";
import { Bandeau } from "../composants/accueil/Bandeau.jsx";
import { Agrandir, Bascule, Carte, Pile, Suivi } from "../composants/accueil/Grands.jsx";
import { Galerie, Loupe, Mosaique, Onglets, Questions, Tuile } from "../composants/accueil/Interactifs.jsx";
import { Faisceaux } from "../composants/accueil/Faisceaux.jsx";
import { Cours, Decision, Dependances, EcranAlertes, EcranAutres, EcranCrise, EcranScore, Lignes, PageRapport, TableAchats, useExemple, useMarche } from "../composants/accueil/Ecrans.jsx";

const MAIL = "baptlaupro@gmail.com";

/* Un vrai dossier n'est jamais remplacé par l'exemple : le bouton l'ouvre. Des suivis d'alertes seuls comptent aussi. */
const vide = d => !d.intrants.length && !d.nom && !Object.values(d.suivis).some(l => l.length);
function Exemple({ rapport }) {
  const d = useDossier(), libre = vide(d) || d.exemple;
  return libre ? <a className="bt-2" href={rapport ? "rapport.html" : "exposition.html"} onClick={() => { if (vide(lireDossier())) essayer(); }}>{rapport ? "Ouvrir le rapport d’exemple" : "Voir un exemple"}</a>
    : <a className="bt-2" href={!d.intrants.length ? "dossier.html" : rapport ? "rapport.html" : "exposition.html"}>{rapport && d.intrants.length ? "Ouvrir mon rapport" : "Ouvrir mon dossier"}</a>;
}
const Evaluer = () => <Bouton href="dossier.html">Évaluer mon exposition</Bouton>;

/* ---------- Concentration : pour chaque matériau, l'étape et le pays les plus dominants ---------- */
function concentrations() {
  return D.materiaux.map(m => { const e = m.extraction?.[0] || ["", 0], r = m.raffinage?.[0] || ["", 0], raf = r[1] > e[1], [iso, v] = raf ? r : e; return { cle: m.cle, nom: m.nom, iso, v, raf }; }).filter(x => x.v > 0).sort((a, b) => b.v - a.v);
}
function Dependance({ l }) {
  const e = useDefile("entree"), n = l.filter(x => x.v > 50).length;
  return <section className="ac dp">
    <header><p className="dp-n"><Nombre v={n} /><span>{`sur ${l.length}`}</span></p><Leve>matériaux critiques dépendent d’un seul pays</Leve>
      <p className="dp-x">Un pays y assure plus de la moitié de l’extraction ou du raffinage mondial. Changer de fournisseur ne suffit pas : il faut changer d’origine, et cela se prépare.</p></header>
    <figure ref={e} className="dp-g"><ol>{l.map((x, i) => <li key={x.cle} data-fort={x.v > 50 || undefined} style={{ "--v": x.v / 100, "--i": i }}>
      <a href={"materiaux.html#" + x.cle} title={x.raf ? `${x.nom} : ${nomPays(x.iso)}, ${fmt(x.v, 0)} % du raffinage mondial` : `${x.nom} : ${nomPays(x.iso)}, ${fmt(x.v, 0)} % de l’extraction mondiale`}><span className="dp-m">{x.nom}</span><span className="dp-b"><i /></span><b>{fmt(x.v, 0)}</b><span className="dp-p">{nomPays(x.iso)}</span></a></li>)}</ol>
      <figcaption>Part du premier pays, en % du total mondial, à l’étape la plus concentrée (extraction ou raffinage). Sources : USGS, AIE, World Mining Data, BGS. <a href="materiaux.html">Voir les fiches Matériaux</a></figcaption></figure>
  </section>;
}

/* ---------- Cinq réponses ---------- */
const reponses = x => [
  { cle: "exposition", titre: "Où vous êtes fragile", texte: "Un score de 0 à 100 pour chaque achat et pour l’ensemble, avec sa cause : trop peu de pays fournisseurs, pays sous tension, détroit exposé ou marché mondial concentré.", lien: <Aller href="exposition.html">Mon exposition</Aller>, visuel: x && <EcranScore x={x} /> },
  { cle: "scenarios", titre: "Ce qu’une crise bloquerait, jour par jour", texte: "Détroit fermé, exportations coupées, quota : vous voyez les achats touchés, le jour où chaque stock s’épuise et le point de rupture à ne pas dépasser.", lien: <Aller href="scenarios.html">Scénarios</Aller>, visuel: x && <EcranCrise x={x} /> },
  { cle: "alternatives", titre: "Vers quels pays vous tourner", texte: "Les autres pays producteurs, classés selon leur capacité, leur stabilité et la route de livraison, avec une répartition qui réduit votre risque.", lien: <Aller href="alternatives.html">Fournisseurs alternatifs</Aller>, visuel: x && <EcranAutres x={x} /> },
  { cle: "alertes", titre: "Ce qui a changé depuis votre dernière visite", texte: "Prix, notes de risque et presse : seulement ce qui concerne vos pays, vos matériaux et vos passages.", lien: <Aller href="alertes.html">Alertes</Aller>, visuel: x && <EcranAlertes x={x} /> },
  { cle: "rapport", titre: "Quoi présenter à la direction", texte: "Chaque mois, un rapport qui réunit le score, les scénarios et les points à traiter. Vous y ajoutez votre commentaire et l’enregistrez en PDF.", lien: <Aller href="rapport.html">Rapport complet</Aller>, visuel: <div className="ec-pages"><PageRapport /></div> }
];

/* ---------- Vingt et une crises ---------- */
const PHOTO_DE = { passages: "gibraltar", restrictions: "camion", conflits: "gnl", climat: "pylone", combines: "conteneurs" };
const panneaux = () => FAMILLES.map(([cle, titre]) => { const l = BIBLIOTHEQUE.filter(m => m.famille === cle);
  return { cle, titre, photo: PHOTO_DE[cle], nombre: `${l.length} scénarios`, contenu: <ul>{l.map(m => <li key={m.id}>{m.nom}</li>)}</ul> }; });

/* ---------- Métiers ---------- */
const Role = ({ q, r, x }) => <div className="rl"><p className="rl-q">{q}</p><p className="rl-r">{r}</p>{x && <p className="rl-x"><span>Dans l’exemple</span>{x}</p>}</div>;
const roles = x => [
  { cle: "achats", nom: "Direction des achats", contenu: <Role q="Quel achat faut-⁠il traiter en premier ?" r="Vos achats sont classés du plus exposé au moins exposé, avec la cause principale de chaque note." x={x && `${x.pire.r.nom} : ${x.pire.score} sur 100, l’achat le plus exposé des ${x.b.lignes.length}.`} /> },
  { cle: "risques", nom: "Gestion des risques", contenu: <Role q="Que se passe-⁠t-⁠il si la livraison s’arrête ?" r="Vous lisez les livraisons perdues, les retards et la date où chaque stock s’épuise, crise par crise." x={x && `Si la Chine coupe ses matériaux sous licence, le stock de ${x.manque.r.nom.toLowerCase()} ne suffit plus au jour ${lejour(x.manque.tient)}.`} /> },
  { cle: "finances", nom: "Direction financière", contenu: <Role q="Quelle part de nos dépenses est exposée ?" r="La dépense annuelle est répartie par pays, par passage maritime et par scénario." x={x && `${meur(x.b.passages[0].depense)} d’achats sur ${meur(x.b.depense)} suivent une route qui passe par ${nomPassage(x.b.passages[0].nom)}.`} /> },
  { cle: "generale", nom: "Direction générale", contenu: <Role q="Où en sommes-nous ce mois-ci ?" r="Un score, quelques phrases de synthèse et les décisions à prendre. Le détail suit pour qui veut vérifier." x={x && `Score de ${x.b.score} sur 100 pour ${meur(x.b.depense)} d’achats par an.`} /> }
];

const FAQ = [
  ["Faut-il créer un compte ?", "Non, ni compte ni adresse à donner. Vos achats sont enregistrés dans votre navigateur. Pour les reprendre sur un autre ordinateur, téléchargez le fichier de sauvegarde."],
  ["Est-ce payant ?", "L’accès est gratuit aujourd’hui, outils et rapport compris."],
  ["Que faire si je ne connais pas le pays d’origine ?", "Demandez à votre fournisseur d’où vient la matière, et pas seulement d’où elle est expédiée. En attendant, L’Atlas propose les trois premiers exportateurs mondiaux comme point de départ."],
  ["Puis-je décider sur la seule base du score ?", "Non. Le score sert à classer vos priorités. C’est une estimation à l’échelle des pays : elle ne tient pas compte de vos contrats, de la qualité ni des volumes réellement disponibles."],
  ["Les textes sont-ils écrits par une intelligence artificielle ?", "En partie. La plupart des chiffres sont recopiés depuis les bases publiques par des programmes, sans IA. Des textes et des notes de risque sont rédigés avec l’aide d’une IA et n’ont pas encore été relus par un expert extérieur."],
  ["Qui édite L’Atlas ?", "Une personne, à titre non professionnel. L’Atlas n’est pas un cabinet et ne réalise pas de missions : c’est un outil que vous utilisez vous-même, avec une méthode que vous pouvez vérifier."]
];
const SOURCES = [["comtrade", "UN Comtrade", "échanges entre pays"], ["usgs", "USGS et AIE", "mines et raffinage"], ["ei", "Energy Institute, Ember, EIA", "énergie et électricité"], ["prix", "Banque mondiale, FMI, EIA", "prix publiés"]];
const SORTIES = [["score", "Score et causes"], ["crises", "Effet des crises"], ["pays", "Autres pays possibles"], ["rapport", "Rapport pour la direction"]];

function Hero() {
  const e = useDefile("traversee");
  /* la photo monte derrière la bannière ; le fond de la bannière revient dès qu'on l'a dépassée */
  useEffect(() => { const h = document.documentElement, o = new IntersectionObserver(([x]) => h.toggleAttribute("data-defile", !x.isIntersecting), { rootMargin: "-70px 0px 0px" }); o.observe(e.current); return () => o.disconnect(); }, []);
  return <section className="he" ref={e}>
    <Photo cle="uyuni" eager className="he-p" sizes="(max-width: 700px) 200vw, max(100vw, 160vh)" credit={false} />
    <div className="he-t"><Titre>Préparez vos achats à la prochaine crise</Titre></div>
    <div className="he-b"><p>L’Atlas montre aux directions des achats, des risques et des finances de quels pays et de quels détroits dépendent leur énergie et leurs matériaux critiques, ce qu’une rupture bloquerait et vers quels pays se tourner.</p>
      <div><div className="he-a"><Evaluer /><Exemple /></div><small>Gratuit et sans compte. Vos données restent dans votre navigateur.</small></div></div>
    <Credit cle="uyuni" sujet="Salar d’Uyuni, en Bolivie, l’une des plus grandes ressources de lithium connues." />
  </section>;
}
function Fin() {
  const e = useDefile("traversee");
  return <section className="fi" ref={e}><div className="fi-p"><Photo cle="raffinerie" credit={false} alt="" /></div>
    <div className="fi-c"><Leve>Commencez par vos trois achats les plus importants</Leve><p>Trois lignes suffisent pour obtenir un premier score et savoir où regarder.</p>
      <div className="fi-a"><Evaluer /><Exemple /></div><p className="fi-m">Une question ou une erreur à signaler ? <a href={"mailto:" + MAIL}>{MAIL}</a></p></div>
    <Credit cle="raffinerie" /></section>;
}

export default function Accueil({ pret }) {
  const x = useExemple(pret), m = useMarche(pret), l = useMemo(() => pret ? concentrations() : [], [pret]), G = useMemo(panneaux, [pret]);
  const suez = m?.passages.find(p => p[0] === "Canal de Suez")?.[1], ormuz = m?.passages.find(p => p[0] === "Détroit d’Ormuz")?.[1];
  return <>
    <Hero />
    <Bandeau label="Premier pays producteur de chaque matériau critique">{l.map(c => <li key={c.cle}><b>{c.nom}</b><span>{c.raf ? `${nomPays(c.iso)}, ${fmt(c.v, 0)} % du raffinage` : `${nomPays(c.iso)}, ${fmt(c.v, 0)} % de l’extraction`}</span></li>)}</Bandeau>
    <TexteLu>Trois fournisseurs, trois contrats, et parfois une seule mine derrière. Le jour où elle ferme, tout s’arrête en même temps. Trouvez-la avant la crise.</TexteLu>
    <Dependance l={l} />

    <Agrandir cle="suez" alt="Le canal de Suez, entre le delta du Nil et le Sinaï, vu par satellite." gauche="Un canal étroit," droite="une route mondiale">
      <p className="ag-n">{suez ? fmtMd(suez) : "…"}</p><p>d’échanges d’énergie déclarés empruntent en un an une route qui passe par le canal de Suez.{ormuz > 0 && ` Pour le détroit d’Ormuz, avant la crise de 2026 : ${fmtMd(ormuz)}.`}</p>
      <small>Estimation d’après UN Comtrade, par la route maritime la plus courte. Image satellite en fausses couleurs : la végétation apparaît en rouge.</small><Credit cle="suez" />
    </Agrandir>

    <section className="ac rp"><header className="tt"><Leve>Cinq réponses pour décider</Leve><p>L’Atlas part de vos achats, pas d’un panorama général. Voici ce qu’il montre pour une entreprise fictive de batteries, avec de vraies données de marché.</p></header><Suivi items={reponses(x)} /></section>

    <section className="cr21"><header className="ac tt"><Leve>{`${BIBLIOTHEQUE.length} crises prêtes à être testées sur vos achats`}</Leve><p>Chaque scénario donne ses hypothèses et, quand il existe, un précédent réel. Vous pouvez changer la durée, la gravité et la reprise.</p></header>
      <Galerie panneaux={G} /><div className="ac cr21-l"><Aller href="scenarios.html">Ouvrir les scénarios</Aller><div className="ga-cr">{G.map(p => <Credit key={p.photo} cle={p.photo} />)}</div></div></section>

    <section className="ro"><Photo cle="chuquicamata" className="ro-p" /><div className="ro-c"><Leve>À chacun sa question</Leve><Onglets onglets={roles(x)} label="Votre fonction" /></div></section>

    <section className="ac et"><Leve className="et-h">De vos achats à une décision, en trois étapes</Leve>
      <Pile>
        <Carte i={0} n={3} teinte="lilas"><div><h3>Entrez vos achats</h3><p>Pour chaque énergie ou matériau : les pays fournisseurs, la dépense annuelle et le stock. À la main, ou en collant un tableau Excel.</p><small>Une à deux minutes par achat</small></div><div className="et-v">{x && <TableAchats x={x} />}</div></Carte>
        <Carte i={1} n={3} teinte="menthe"><div><h3>Lisez le résultat</h3><p>Le score, ses causes et les pays ou détroits dont vous dépendez le plus. Chaque page explique son calcul.</p><small>Immédiat</small></div><div className="et-v">{x && <Dependances x={x} />}</div></Carte>
        <Carte i={2} n={3} teinte="peche"><div><h3>Décidez</h3><p>Testez une crise, comparez d’autres pays, puis imprimez le rapport pour votre comité.</p><small>À votre rythme</small></div><div className="et-v">{x && <Decision x={x} />}</div></Carte>
      </Pile></section>

    <section className="rm"><div className="ac"><div className="rm-t"><Leve>Un rapport prêt pour le comité de direction</Leve>
      <p>Il réunit votre situation, les crises testées et les décisions à prendre, avec des phrases complètes et les sources de chaque chiffre.</p>
      <ul><li>Une synthèse et les décisions à prendre</li><li>Le score et ses causes, achat par achat</li><li>Les scénarios de crise, comparés à vos stocks</li><li>Les options, leurs limites et un plan d’action sur un an</li><li>Tous les graphiques, de vos achats aux alertes du mois</li></ul><Exemple rapport /></div>
      <figure><Loupe><PageRapport /></Loupe><figcaption>Page « En bref » du rapport d’une entreprise fictive. Les données de marché sont réelles. À la souris, passez sur la page pour la lire de près.</figcaption></figure></div></section>

    <section className="ac cf"><header className="tt"><Leve>Des chiffres vérifiables, et vos achats qui restent chez vous</Leve><p>Les données publiques viennent à votre navigateur. Pays, dépenses et stocks n’en sortent pas : le calcul se fait sur votre ordinateur.</p></header>
      <Faisceaux legendes={["Données publiques", "Ce que vous obtenez"]} gauche={SOURCES.map(([cle, n, t]) => ({ cle, contenu: <><b>{n}</b><span>{t}</span></> }))} droite={SORTIES.map(([cle, n]) => ({ cle, contenu: <b>{n}</b> }))}
        centre={<><Logo /><b>Votre navigateur</b><span>Vos achats et le calcul</span></>} />
      <div className="cf-l"><p><b>Un calcul publié.</b> Le poids de chaque critère, les règles des scénarios et le classement des pays sont expliqués en détail. <a href="methode.html#exposition">Lire la méthode</a></p>
        <p><b>Rien à vous vendre.</b> L’Atlas compare des pays, pas des entreprises. Il n’affiche pas de publicité et ne vend aucune matière première.</p>
        <p><b>Des limites écrites.</b> Les scores, les détours et les scénarios sont des estimations. Ils ne prédisent pas une crise et ne remplacent ni un audit de vos fournisseurs, ni un conseil financier, juridique ou en investissement.</p></div></section>

    <section className="dm"><header className="ac tt"><Leve>Les données du marché, en accès libre</Leve><p>Le même fonds de données sert à vos calculs et à ces pages, ouvertes à tous.</p></header>
      <div className="ac"><Bascule legende={<>Le globe des flux : qui vend quoi à qui, pays par pays. <a href="globe.html">Ouvrir le globe</a></>}><a href="globe.html" aria-label="Ouvrir le globe des flux"><img src={`assets/img/accueil/globe-${LG}.webp`} width="2880" height="1620" loading="lazy" decoding="async" alt="Le globe des flux d’énergie, avec ses arcs entre pays exportateurs et importateurs." /></a></Bascule>
        <Mosaique>
          <Tuile href="points-critiques.html" className="t-pc" titre={PAGES.points.menu} texte="Échanges d’énergie par an qui passent par chaque détroit ou canal, estimation.">{m && <Lignes l={m.passages.map(([p, v]) => [p, nomPassage(p), v])} />}</Tuile>
          <Tuile href="prix.html" className="t-pr" titre={PAGES.prix.menu} texte="Derniers prix publiés par les organismes de référence."><Cours /></Tuile>
          <Tuile href="energies.html" className="t-en" titre={PAGES.energies.menu} texte="Valeur des échanges déclarés, par source.">{m && <Lignes l={m.sources.map(([k, v]) => [k, srcLabel(k), v, couleur(k)])} />}</Tuile>
          <Tuile href="pays.html" className="t-pa" titre={PAGES.pays.menu} texte="Premiers exportateurs d’énergie, et la fiche de chaque pays.">{m && <Lignes l={m.exportateurs.map(e => [e.iso, nomPays(e.iso), e.exp])} c="var(--export)" />}</Tuile>
          <Tuile href="materiaux.html" className="t-ma" titre={PAGES.materiaux.menu} texte="Mines, raffinage, réserves et enjeux de chaque matériau."><div className="t-d"><p className="t-n">{l.length || ""}</p><p>{l.map(c => c.nom.replace(/\s*\(.*\)/, "")).join(", ")}</p></div></Tuile>
          <Tuile href="actualites.html" className="t-ac" titre={PAGES.actualites.menu} texte="La presse spécialisée, relevée deux fois par jour."><div className="t-d"><p className="t-n">6</p><p>langues de presse : français, anglais, espagnol, portugais, allemand et italien</p></div></Tuile>
        </Mosaique></div></section>

    <section className="ac fq"><Leve>Questions fréquentes</Leve><Questions liste={FAQ} /></section>
    <Fin />
  </>;
}
