/* Contrôle rapide du site déjà fabriqué, sans capture d'écran : `npm run verif` (pages touchées depuis le dernier commit),
   `npm run verif -- tout` (toutes les pages, trois langues) ou `npm run verif -- pays prix`.
   Pour chaque page, en clair sur ordinateur et en sombre sur mobile : erreur de script, fichier manquant, page vide, débordement en largeur,
   police et couleur des titres, fond du thème. Le navigateur est celui de Playwright, déjà installé sur l'ordinateur (hors du dépôt). */
import { execFileSync } from "node:child_process";
import { createReadStream, existsSync, readdirSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { homedir } from "node:os";
import { extname, join, normalize } from "node:path";
import { PAGES } from "../src/pages.mjs";

const debut = Date.now(), args = process.argv.slice(2), tout = args.includes("tout");
const noms = Object.keys(PAGES), base = n => PAGES[n].fichier.replace(".html", "");
const git = (...a) => execFileSync("git", a, { encoding: "utf8" }).split("\n").filter(Boolean);

function choisir() {
  const dem = args.filter(a => a !== "tout");
  if (tout) return noms;
  if (dem.length) { const l = noms.filter(n => dem.includes(n) || dem.includes(base(n))); if (l.length < dem.length) { console.log("Page inconnue. Pages : " + noms.join(", ")); process.exit(2); } return l; }
  const src = [...git("diff", "--name-only", "HEAD"), ...git("ls-files", "-o", "--exclude-standard")].filter(f => /^(src\/|build\.mjs|assets\/(fonts|js|lib|data)\/)/.test(f));
  if (!src.length) return ["accueil"];
  const l = new Set();
  for (const f of src) {
    const m = f.match(/^src\/pages\/(?:\w\w\/)?([\w-]+)\.\w+$/), n = m && noms.find(x => x === m[1].toLowerCase() || base(x) === m[1].toLowerCase());
    if (!n) return noms;   // fichier partagé : toutes les pages
    l.add(n);
  }
  return [...l];
}

const PW = [process.env.PLAYWRIGHT_CORE, "../.claude/skills/gstack/node_modules/playwright-core/index.mjs"].filter(Boolean).map(p => new URL(p, "file://" + process.cwd() + "/").pathname).find(existsSync);
if (!PW) { console.log("Playwright introuvable : indiquer son chemin dans PLAYWRIGHT_CORE."); process.exit(2); }
const { chromium } = await import(PW);
const cache = join(homedir(), ".cache/ms-playwright"), dos = existsSync(cache) && readdirSync(cache).filter(d => d.startsWith("chromium_headless_shell-")).sort().pop();
const exe = dos && join(cache, dos, "chrome-headless-shell-linux64/chrome-headless-shell");

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2" };
const serveur = createServer((q, r) => {
  const f = normalize(decodeURIComponent(q.url.split("?")[0])).replace(/^\/+/, "") || "index.html";
  if (f.startsWith("..") || !existsSync(f) || !statSync(f).isFile()) { r.writeHead(404).end(); return; }
  r.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream" }); createReadStream(f).pipe(r);
});
await new Promise(ok => serveur.listen(0, "127.0.0.1", ok));
const racine = `http://127.0.0.1:${serveur.address().port}/`;

const pages = choisir(), langues = tout ? ["", "en/", "es/"] : [""];
const VUES = [{ theme: "clair", width: 1440, height: 900 }, { theme: "sombre", width: 390, height: 844 }];
const taches = langues.flatMap(l => pages.flatMap(n => VUES.map(v => ({ url: l + PAGES[n].fichier, n, v }))));
const total = taches.length, soucis = [];
const nav = await chromium.launch({ executablePath: exe && existsSync(exe) ? exe : undefined, args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });

async function controler({ url, v }) {
  const c = await nav.newContext({ viewport: { width: v.width, height: v.height }, reducedMotion: "reduce" }), p = await c.newPage(), l = [];
  try {
    await c.addInitScript(t => localStorage.setItem("atlas-theme", t), v.theme);
    await c.route("**/*", r => r.request().url().startsWith(racine) ? r.continue() : r.abort());
    p.on("pageerror", e => l.push("erreur de script : " + e.message.slice(0, 140)));
    p.on("response", r => { if (r.status() >= 400 && r.url().startsWith(racine)) l.push("fichier manquant : " + r.url().slice(racine.length)); });
    await p.goto(racine + url, { waitUntil: "load", timeout: 25000 });
    await p.waitForSelector("h1", { timeout: 10000 }).catch(() => l.push("page vide : aucun titre"));
    await p.waitForTimeout(500);
    l.push(...await p.evaluate(async t => {
      await document.fonts.ready;
      const r = [], L = document.documentElement.clientWidth, st = e => getComputedStyle(e), vu = e => e.getClientRects().length && st(e).visibility !== "hidden";
      /* le site masque ce qui dépasse (overflow-x: clip) : on mesure donc chaque texte et chaque commande, sauf dans une zone qui défile ou se rogne exprès */
      const texte = e => [...e.childNodes].some(x => x.nodeType === 3 && x.data.trim()), range = e => { for (let q = e.parentElement; q && q !== document.body; q = q.parentElement) if (st(q).overflowX !== "visible") return true; return false; };
      const hors = [...document.body.querySelectorAll("*")].filter(e => { if (!(texte(e) || /^(BUTTON|INPUT|SELECT|TEXTAREA)$/.test(e.tagName)) || e.closest("svg, [aria-hidden=true], .leaflet-container")) return false; const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 && b.right > L + 1 && b.left < L + 2000 && vu(e) && !range(e); });
      if (hors.length) r.push(`${hors.length} élément(s) hors de l'écran à droite, dont : ` + (hors[0].textContent.trim().slice(0, 40) || hors[0].tagName));
      for (const e of document.querySelectorAll("h1, h2, h3")) { if (!vu(e)) continue; const b = e.getBoundingClientRect(); if (st(e).display !== "inline" && e.scrollWidth > e.clientWidth + 2 && st(e).overflowX === "visible") r.push("titre coupé : " + e.textContent.trim().slice(0, 40)); }
      for (const e of document.querySelectorAll("h1, h2.sec")) if (vu(e) && !e.closest(".p-actualites") && !/Atlas (Titre|Sous)/.test(st(e).fontFamily)) r.push("police de titre inattendue : " + e.textContent.trim().slice(0, 40));
      const lum = c => { const [a, b, d] = c.match(/[\d.]+/g).map(Number); return (a * 2 + b * 5 + d) / 8; }, fond = [document.body, document.documentElement].map(e => st(e).backgroundColor).find(c => !/, 0\)$/.test(c));
      if (fond && (lum(fond) > 128) !== (t === "clair")) r.push("fond qui ne suit pas le mode " + t);
      return r;
    }, v.theme));
  } catch (e) { l.push("contrôle impossible : " + e.message.split("\n")[0]); }
  await c.close(); return [...new Set(l)];
}
/* deux pages 3D en même temps saturent un ordinateur sans carte graphique : une file pour elles, trois pour les autres */
const lourdes = taches.filter(t => PAGES[t.n].libs || t.n === "accueil"), legeres = taches.filter(t => !lourdes.includes(t));
const file = async q => { for (let t; (t = q.shift());) { let l = await controler(t); if (l.length) l = await controler(t); /* un vrai défaut se répète */ for (const s of l) soucis.push(`${t.url} (${t.v.theme}, ${t.v.width} px) : ${s}`); } };
await Promise.all([file(lourdes), file(legeres), file(legeres), file(legeres)]);
await nav.close(); serveur.close();
console.log(soucis.length ? soucis.join("\n") : "Aucun défaut.");
console.log(`${total} contrôles, ${pages.length} page(s), ${((Date.now() - debut) / 1000).toFixed(0)} s.`);
process.exit(soucis.length ? 1 : 0);
