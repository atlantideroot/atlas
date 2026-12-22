/* Fabrique le site : `npm run build` écrit assets/app/ et les pages .html à la racine (tout est publié tel quel).
   `npm run dev` refait la même chose à chaque modification et sert le site sur http://localhost:8000.
   Les fichiers de assets/data/ ne passent PAS par ici : les robots les mettent à jour sans refabriquer le site. */
import * as esbuild from "esbuild";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { PAGES, CDN } from "./src/pages.mjs";

const dev = process.argv.includes("--dev");
const POLICES = "https://fonts.googleapis.com/css2?family=Geist:wght@300..700&family=Playfair+Display:wght@400..600&family=IM+Fell+English:ital@1&family=IM+Fell+English+SC&display=swap";
const esc = s => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const LOGO = readFileSync("src/lib/logo.txt", "utf8").trim();
const ICONE = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="#221f3a" fill-rule="evenodd" d="${LOGO}"/></svg>`);

function html(cle, p, v) {
  return `<!DOCTYPE html>
<!-- Page générée par build.mjs à partir de src/ : ne pas modifier à la main. -->
<html lang="fr" data-page="${cle}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(p.titre)}</title>
  <meta name="description" content="${esc(p.description)}">
  <meta name="theme-color" content="#f5f5f9">
  <link rel="icon" type="image/svg+xml" href="${ICONE}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="${POLICES}">${p.police ? `\n  <link rel="stylesheet" href="${p.police}">` : ""}
  <link rel="stylesheet" href="assets/app/atlas.css?v=${v}">
${p.donnees.map(d => `  <link rel="preload" as="script" href="${("assets/data/" + d).replace("data/../", "")}.js">`).join("\n")}
${(p.cdn || []).map(c => `  <link rel="preload" as="script" href="${CDN[c].src}" integrity="${CDN[c].integrity}" crossorigin="anonymous">`).join("\n")}
</head>
<body>
  <div id="app"></div>
  <noscript><p style="padding:24px">L’Atlas a besoin de JavaScript pour afficher ses cartes et ses chiffres.</p></noscript>
  <script src="assets/app/atlas.js?v=${v}"></script>
</body>
</html>
`;
}

const ecrire = { name: "pages", setup(b) {
  b.onEnd(r => {
    if (r.errors.length) return;
    const h = createHash("sha256"); for (const f of ["atlas.js", "atlas.css"]) h.update(readFileSync("assets/app/" + f));
    const v = h.digest("hex").slice(0, 10);
    for (const [cle, p] of Object.entries(PAGES)) writeFileSync(p.fichier, html(cle, p, v));
    console.log(`Site fabriqué (version ${v}).`);
  });
} };

const options = {
  entryPoints: { atlas: "src/main.jsx" }, outdir: "assets/app", bundle: true, minify: !dev, sourcemap: dev ? "inline" : false,
  format: "iife", target: ["es2022", "chrome110", "safari16", "firefox115"], jsx: "automatic", loader: { ".txt": "text", ".html": "text" }, legalComments: "none",
  define: { "process.env.NODE_ENV": dev ? '"development"' : '"production"' }, plugins: [ecrire]
};
if (dev) { const c = await esbuild.context(options); await c.watch(); const s = await c.serve({ servedir: ".", port: 8000 }); console.log(`http://localhost:${s.port}`); }
else await esbuild.build(options);
