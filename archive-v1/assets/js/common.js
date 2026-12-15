const BASE = document.documentElement.dataset.base || ""; /* "../" dans les pages du dossier pays/ */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const param = k => new URLSearchParams(location.search).get(k);
const paysUrl = n => `${BASE}pays/${slug(n)}.html`;
const themeUrl = k => `${BASE}themes.html?t=${k}`;
const bar = (n, cls = "") => `<div class="bar ${cls}" role="img" aria-label="Tension ${n} sur 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</div>`;
const entriesOf = (c, key) => (c[key] || []).map(s => s.split("|"));
const entryHtml = ([t, p, s]) => `<article class="entry"><h3>${esc(t)}</h3><p>${esc(p)}</p>${s ? `<small>Source : ${esc(s)}</small>` : ""}</article>`;

/* Menu principal : [fichier, libellé, clé de page] */
const MENU = [["index.html", "Accueil", "home"], ["pays.html", "Pays", "pays"], ["themes.html", "Rubriques", "themes"], ["apropos.html", "À propos", "about"]];

function chrome(active) {
  $("top").innerHTML = `
    <header class="masthead">
      <a class="logo" href="${BASE}index.html">L’Atlas</a>
      <span class="tagline">Base de données géopolitique libre</span>
    </header>
    <nav class="menu" aria-label="Menu principal">
      ${MENU.map(([h, l, k]) => `<a href="${BASE}${h}" ${k === active ? 'aria-current="page"' : ""}>${l}</a>`).join("")}
    </nav>`;
  $("foot").innerHTML = `<footer class="pagefoot">L’Atlas — synthèses indicatives issues de sources ouvertes, à vérifier et à sourcer avant tout usage.</footer>`;
  document.title = document.title ? `${document.title} – L’Atlas` : "L’Atlas";
}

/* Affiche toute erreur de script à l'écran (utile pour diagnostiquer une page vide). */
function showError(msg) {
  const box = document.createElement("pre");
  box.style.cssText = "margin:1rem 0;padding:0.75rem;background:#fee7e6;border:1px solid #b32424;white-space:pre-wrap;font-size:0.85rem";
  box.textContent = "Erreur : " + msg;
  (document.getElementById("main") || document.body).prepend(box);
}
window.addEventListener("error", e => showError((e.message || "script introuvable") + (e.filename ? " (" + e.filename.split("/").slice(-2).join("/") + ":" + e.lineno + ")" : "")));
window.addEventListener("unhandledrejection", e => showError(String(e.reason && e.reason.message || e.reason)));