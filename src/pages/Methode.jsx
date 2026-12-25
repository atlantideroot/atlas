import TEXTE from "./methode.html";
import { D, couleur, dateFr, deux, fluxSet, fmt } from "../lib/donnees.js";
import { esc } from "../globes/commun.js";
import { Titre, useAncre, useIndex, useSectionActive } from "../composants/base.jsx";
import { Tete } from "../composants/Habillage.jsx";

const TOC = [["atlas", "Ce qu’est L’Atlas"], ["globe", "Lire le globe"], ["exposition", "Score et scénarios"], ["fournisseurs", "Mes fournisseurs"], ["obligations", "Mes obligations"], ["unites", "Unités et définitions"], ["statut", "Statut des données"], ["verifier", "Sources de vérification"], ["maj", "Mettre à jour les données"], ["archive", "Version précédente"]];
const REF = [
  ["USGS — Mineral Commodity Summaries", "https://www.usgs.gov/centers/national-minerals-information-center/mineral-commodity-summaries", "production minière et réserves"],
  ["Energy Institute — Statistical Review of World Energy", "https://www.energyinst.org/statistical-review", "énergie primaire, production, échanges"],
  ["AIE — Données et statistiques", "https://www.iea.org/data-and-statistics", "bilans et rapports de marché"],
  ["EIA — International Energy Data", "https://www.eia.gov/international/data/world", "séries par pays, points de passage"],
  ["Ember — Global Electricity Review", "https://ember-energy.org/data/", "production électrique par source"],
  ["Our World in Data — Energy et CO₂", "https://github.com/owid/energy-data", "republication des données Energy Institute, Ember, Global Carbon Project"],
  ["Global Carbon Project", "https://globalcarbonbudget.org/", "émissions de CO₂ par pays"],
  ["Banque mondiale — Population", "https://data.worldbank.org/indicator/SP.POP.TOTL", "population"],
  ["BGR — Energiedaten", "https://www.bgr.bund.de/EN/Themen/Rohstoffe/Produkte/Energiedaten_en/energiedaten_node_en.html", "réserves de pétrole et de gaz, exportations de brut"],
  ["AIE — Critical Minerals Data Explorer", "https://www.iea.org/data-and-statistics/data-tools/critical-minerals-data-explorer", "raffinage des minerais critiques (CC BY 4.0)"],
  ["ONU — Energy Statistics Database", "https://data.un.org/", "bioénergie, biomasse traditionnelle comprise"],
  ["World Mining Data", "https://www.world-mining-data.info/", "production minière par pays (germanium)"],
  ["British Geological Survey — World Mineral Statistics", "https://www.bgs.ac.uk/mineralsuk/statistics/world-mineral-statistics/", "uranium (via Our World in Data)"],
  ["World Nuclear Association", "https://world-nuclear.org/", "uranium, réacteurs, cycle du combustible"]
];
/* Le texte est dans methode.html ; les {{repères}} sont remplacés par des valeurs tirées des données (échappées). */
function remplir() {
  const E = fluxSet(), M = fluxSet("mat"), m = E?.meta || {}, auto = m.statut === "extraction", li = s => `<li>${s}</li>`, n = v => v == null ? null : Array.isArray(v) ? v.length : Object.keys(v).length;
  const teintes = S => (S?.sources || []).map(([k, l]) => `<i style="--c:${couleur(k)}">${esc(l)}</i>`).join("");
  const comtrade = x => `<span class="st ok">UN Comtrade${x?.extraction ? " · " + esc(dateFr(x.extraction)) : ""}</span>`, chiffres = `<span class="st ok">Chiffres automatiques · mensuel</span>`, indic = `<span class="st">Indicatif · à vérifier</span>`, f = auto ? comtrade(m) : indic;
  const jeux = [["flux.js", "FLUX", "Flux bilatéraux par source (Md$)", n(E?.flux), f], ["flux.js", "PAYS_GEO", "Pays : nom, ancrage, région", n(E?.geo), f],
    ["flux_materiaux.js", "FLUX_MAT", "Flux bilatéraux de matériaux critiques (Md$)", n(M?.flux), comtrade(M?.meta)], ["flux_materiaux.js", "PAYS_GEO_MAT", "Pays des flux de matériaux", n(M?.geo), comtrade(M?.meta)],
    ["profils.js", "PROFILS", "Profils énergétiques par pays", n(D.profils), chiffres], ["ressources.js", "SOURCES_ENERGIE", "Production mondiale par source", n(D.energies), chiffres], ["ressources.js", "MATERIAUX", "Matériaux critiques", n(D.materiaux), chiffres],
    ["ressources.js", "POINTS_CRITIQUES", "Points de passage et infrastructures", n(D.pointsMajeurs), indic], ["detroits.js", "DETROITS_AUTRES", "Détroits et canaux complémentaires", n(D.detroits), indic], ["points.js", "POINTS_AUTRES", "Points critiques complémentaires", n(D.pointsAutres), indic],
    ["ressources.js", "SOURCES_OSINT", "Annuaire des sources de veille", n(D.osint), indic]
  ].map(([a, b, c, k, s]) => `<tr><td><code>${a}</code><br><span class="faint" style="font-size:11px">${b}</span></td><td>${c}</td><td class="num">${k ? fmt(k, 0) : "—"}</td><td>${k ? s : `<span class="st missing">Non chargé</span>`}</td></tr>`).join("");
  const v = {
    annee: esc(m.annee), teintes: teintes(E), teintesMat: teintes(M), jeux,
    statutFlux: auto ? `Les flux du globe (<code>flux.js</code>) sont <strong>extraits automatiquement de UN Comtrade</strong> (dernière extraction le ${esc(dateFr(m.extraction))}). ${esc(m.methode)}` : "Les flux du globe (<code>flux.js</code>) sont des <strong>ordres de grandeur indicatifs</strong>.",
    avert: m.avertissement ? `Avertissement inscrit dans flux.js : « ${esc(m.avertissement)} »${M?.meta.avertissement ? ` · dans flux_materiaux.js : « ${esc(M.meta.avertissement)} »` : ""}` : "",
    fluxSources: (m.sources || ["UN Comtrade"]).map(s => li(esc(s))).join(""),
    matSources: (M?.meta.sources || ["UN Comtrade"]).map(s => li(esc(s))).join("") + [M?.meta.definition, M?.meta.methode].filter(Boolean).map(s => li(`<em>${esc(s)}</em>`)).join(""),
    refSources: REF.map(([a, u, d]) => li(`<a href="${u}" target="_blank" rel="noopener noreferrer">${a}</a><br><em>${d}</em>`)).join("")
  };
  return TEXTE.replace(/\{\{(\w+)\}\}/g, (_, k) => v[k] ?? "");
}
export default function Methode() {
  const h = useIndex(remplir), actif = useSectionActive(TOC.map(t => t[0]), "-20% 0px -70% 0px"); useAncre();
  return <>
    <Tete><Titre>Comment lire L’Atlas</Titre><p className="lede">Ce que montre le site, comment se lisent ses cartes, ce que valent ses chiffres et comment les vérifier ou les remplacer.</p></Tete>
    <div className="doc"><nav className="toc" aria-label="Sommaire"><ol>{TOC.map(([k, l], i) => <li key={k}><a href={"#" + k} aria-current={k === actif || undefined}><small>{deux(i + 1)}</small>{l}</a></li>)}</ol></nav>
      <article className="prose" dangerouslySetInnerHTML={{ __html: h }} /></div>
  </>;
}
