/* Fabrique le site : `npm run build` écrit assets/app/ et les pages .html à la racine (tout est publié tel quel).
   `npm run dev` refait la même chose à chaque modification et sert le site sur http://localhost:8000.
   Trois langues : le français (source) à la racine, l'anglais dans en/, l'espagnol dans es/. Les traductions sont dans src/i18n/.
   Les fichiers de assets/data/ ne passent PAS par ici : les robots les mettent à jour sans refabriquer le site. */
import * as esbuild from "esbuild";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, relative } from "node:path";
import { PAGES as PAGES_FR, LIBS, AVEC_TEXTES } from "./src/pages.mjs";
import { relever, traduire } from "./src/i18n/textes.mjs";

const dev = process.argv.includes("--dev");
const POLICES = ["atlas-sous", "atlas-texte", "atlas-lecture"];   // préchargées ; déclarées dans src/styles/polices.css
const esc = s => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const ADRESSE = "https://atlantideroot.github.io/atlas/", LANGUES = ["fr", "en", "es"];
const LOGO = readFileSync("src/lib/logo.txt", "utf8").trim();
const ICONE = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-.5 -.5 101 101"><path fill="#0a2538" stroke="#0a2538" stroke-width=".7" fill-rule="evenodd" d="${LOGO}"/></svg>`);

/* Traductions de l'interface : { fichier : { texte français : traduction, ou null si le texte est technique } } */
const lire = f => JSON.parse(readFileSync(f, "utf8"));
/* interface.json, puis un fichier par page récente (src/i18n/<langue>/pages/*.json, même forme) */
const dicos = lg => { if (lg === "fr") return {}; const d = lire(`src/i18n/${lg}/interface.json`), p = `src/i18n/${lg}/pages/`; for (const f of existsSync(p) ? readdirSync(p).filter(x => x.endsWith(".json")) : []) for (const [k, v] of Object.entries(lire(p + f))) d[k] = { ...d[k], ...v }; return d; };
const manquants = new Set();
const dossier = lg => lg === "fr" ? "" : lg + "/";

function html(cle, p, v, lg) {
  const r = lg === "fr" ? "" : "../", f = p.fichier === "index.html" ? "" : p.fichier;
  return `<!DOCTYPE html>
<!-- Page générée par build.mjs à partir de src/ : ne pas modifier à la main. -->
<html lang="${lg}" data-page="${cle}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(p.titre)}</title>
  <meta name="description" content="${esc(p.description)}">
${LANGUES.map(l => `  <link rel="alternate" hreflang="${l}" href="${ADRESSE}${dossier(l)}${f}">`).join("\n")}
  <link rel="alternate" hreflang="x-default" href="${ADRESSE}${f}">
  <meta name="theme-color" content="#ffffff">
  <script>/* thème choisi, posé avant le premier affichage (src/lib/theme.js) */(function(){var t;try{t=localStorage.getItem("atlas-theme")}catch(e){}if(t!=="clair"&&t!=="sombre")t=matchMedia("(prefers-color-scheme: dark)").matches?"sombre":"clair";document.documentElement.dataset.theme=t;if(t==="sombre")document.querySelector("meta[name=theme-color]").content="#1e242a"})()</script>
  <link rel="icon" type="image/svg+xml" href="${ICONE}">
${[...POLICES, ...(p.police ? [p.police] : [])].map(f => `  <link rel="preload" as="font" type="font/woff2" href="${r}assets/fonts/${f}.woff2" crossorigin>`).join("\n")}
  <link rel="stylesheet" href="${r}assets/app/atlas.css?v=${v}">
${p.donnees.map(d => `  <link rel="preload" as="script" href="${r}${("assets/data/" + d).replace("data/../", "")}.js">`).join("\n")}
${lg === "fr" ? "" : p.donnees.filter(d => AVEC_TEXTES.includes(d)).map(d => `  <link rel="preload" as="script" href="../assets/i18n/${lg}/${d}.js">`).join("\n")}
${(p.libs || []).map(c => `  <link rel="preload" as="script" href="${r}${LIBS[c].src}">`).join("\n")}
</head>
<body>
  <div id="app"></div>
  <noscript><p style="padding:24px">${{ fr: "L’Atlas a besoin de JavaScript pour afficher ses cartes et ses chiffres.", en: "L’Atlas needs JavaScript to show its maps and figures.", es: "L’Atlas necesita JavaScript para mostrar sus mapas y sus cifras." }[lg]}</p></noscript>
  <script src="${r}assets/app/atlas${lg === "fr" ? "" : "." + lg}.js?v=${v}"></script>
</body>
</html>
`;
}

/* Remplace les textes français du code et prend la version traduite des pages rédigées (src/pages/en/, src/pages/es/) */
const langue = lg => ({ name: "langue", setup(b) {
  const D = dicos(lg);
  b.onResolve({ filter: /^langue:communs$/ }, () => ({ path: "communs", namespace: "langue" }));
  b.onLoad({ filter: /.*/, namespace: "langue" }, () => ({ contents: lg === "fr" ? "{}" : readFileSync(`src/i18n/${lg}/communs.json`, "utf8"), loader: "json" }));
  if (lg === "fr") return;
  b.onLoad({ filter: /[\\/]src[\\/].*\.(jsx?|mjs)$/ }, ({ path }) => {
    const f = relative("src", path).replace(/\\/g, "/"), code = readFileSync(path, "utf8"), d = D[f] || {};
    if (f.startsWith("i18n/") || ["lib/risque.js", "lib/langue.js", "lib/votes.js"].includes(f)) return null;
    for (const x of relever(code)) if (!x.exclu && !(x.texte in d) && !(f === "pages.mjs" && /^[\w-]+$/.test(x.texte)) && /[A-Za-zÀ-ÿ]{3}/.test(x.texte) && !/^(#|@|\.[a-z]|&|https?:|data:|assets\/|rgba?\(|var\(|cubic|attribute |uniform )/.test(x.texte)) manquants.add(`${lg} ${f} : ${x.texte.slice(0, 90)}`);
    return { contents: traduire(code, Object.fromEntries(Object.entries(d).filter(e => e[1] != null)), lg), loader: path.endsWith("x") ? "jsx" : "js", resolveDir: dirname(path) };
  });
  b.onLoad({ filter: /[\\/]src[\\/]pages[\\/][\w-]+\.html$/ }, ({ path }) => {
    const t = path.replace(/([\w-]+\.html)$/, lg + "/$1");
    return { contents: readFileSync(existsSync(t) ? t : path, "utf8").replace(/(href|src)="(assets\/|LICENCES-TIERS|archive)/g, '$1="../$2'), loader: "text" };
  });
} });

const pagesDe = lg => { const d = dicos(lg)["pages.mjs"] || {}; return Object.fromEntries(Object.entries(PAGES_FR).map(([k, p]) => [k, { ...p, titre: d[p.titre] || p.titre, description: d[p.description] || p.description }])); };
const ecrire = lg => ({ name: "pages", setup(b) {
  b.onEnd(r => {
    if (r.errors.length) return;
    const h = createHash("sha256"); for (const f of [`atlas${lg === "fr" ? "" : "." + lg}.js`, "atlas.css"]) if (existsSync("assets/app/" + f)) h.update(readFileSync("assets/app/" + f));
    const v = h.digest("hex").slice(0, 10);
    if (lg !== "fr") mkdirSync(lg, { recursive: true });
    for (const [cle, p] of Object.entries(pagesDe(lg))) writeFileSync(dossier(lg) + p.fichier, html(cle, p, v, lg));
    console.log(`Site ${lg} fabriqué (version ${v}).`);
  });
} });

/* Moteur du PDF : un module à part, chargé au clic (src/lib/pdf.js) */
const PDF = { entryPoints: { pdf: "src/lib/pdf/moteur.js" }, outdir: "assets/app", bundle: true, minify: !dev, format: "esm", target: ["es2022", "chrome110", "safari16", "firefox115"], legalComments: "none" };
await esbuild.build(PDF);
/* Planète de l'accueil (three.js) : un module à part, chargé après le texte (src/composants/accueil/Planete.jsx) */
const PLANETE = { ...PDF, entryPoints: { planete: "src/planete/scene.js" } };
await esbuild.build(PLANETE);
const VPLANETE = createHash("sha256").update(readFileSync("assets/app/planete.js")).digest("hex").slice(0, 10);
const VPDF = [readFileSync("assets/app/pdf.js"), ...readdirSync("assets/fonts/pdf").sort().map(f => readFileSync("assets/fonts/pdf/" + f))].reduce((h, o) => h.update(o), createHash("sha256")).digest("hex").slice(0, 10);

const options = lg => ({
  entryPoints: { ["atlas" + (lg === "fr" ? "" : "." + lg)]: "src/main.jsx" }, outdir: "assets/app", bundle: true, minify: !dev, sourcemap: dev ? "inline" : false,
  format: "iife", target: ["es2022", "chrome110", "safari16", "firefox115"], jsx: "automatic", loader: { ".txt": "text", ".html": "text", ...(lg === "fr" ? {} : { ".css": "empty" }) }, legalComments: "none", external: ["../fonts/*", "../img/*"],
  define: { "process.env.NODE_ENV": dev ? '"development"' : '"production"', __LG__: JSON.stringify(lg), __PDF__: JSON.stringify(VPDF), __PLANETE__: JSON.stringify(VPLANETE) }, plugins: [langue(lg), ecrire(lg)]
});
/* le français d'abord : il écrit la feuille de style commune aux trois langues */
if (dev) { let c; await (await esbuild.context(PDF)).watch(); await (await esbuild.context(PLANETE)).watch(); for (const lg of LANGUES) { const x = await esbuild.context(options(lg)); await x.rebuild(); await x.watch(); c ||= x; } const s = await c.serve({ servedir: ".", port: 8000 }); console.log(`http://localhost:${s.port}`); }
else { await esbuild.build(options("fr")); await Promise.all(["en", "es"].map(lg => esbuild.build(options(lg)))); }
if (manquants.size) console.log(`${manquants.size} textes sans traduction (affichés en français) ; à ajouter dans src/i18n/<langue>/interface.json :\n` + [...manquants].slice(0, 40).join("\n"));
