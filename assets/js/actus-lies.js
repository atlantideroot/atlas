/* =====================================================================
   Articles du fil liés à une fiche (pays, énergie, matériau) et derniers articles de l'accueil.
   Le rapprochement est fait à la collecte (scripts/apparier_actus.js) : la page ne charge
   que assets/data/actus-liees.js, pas tout le fil.
   ===================================================================== */
const ActusLies = (() => {
  const D = typeof ACTUS_LIEES !== "undefined" ? ACTUS_LIEES : { recents: 0, liens: {}, articles: [] };
  const TOUS = D.articles.map(a => ({ ...a, ts: Date.parse((a.t || a.date + "T12:00") + "Z") }));
  const LISTE = TOUS.slice(0, D.recents);   // les plus récents d'abord
  const chercher = ({ pays, energie, materiau }, max = 6) =>
    ((pays ? D.liens.pays?.[pays] : energie ? D.liens.energie?.[energie] : D.liens.materiau?.[materiau]) || []).slice(0, max).map(i => TOUS[i]);

  const quand = a => new Date(a.ts).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  const wsrv = (u, w) => `https://wsrv.nl/?url=${encodeURIComponent(u)}&w=${w}&output=webp&q=70`;
  function carte(a) {
    const img = a.image ? `<figure class="acard-ph"><img src="${wsrv(a.image, 420)}" srcset="${wsrv(a.image, 420)} 1x, ${wsrv(a.image, 840)} 2x" data-o="${esc(a.image)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></figure>` : "";
    return `<article class="acard${a.image ? "" : " sans-img"}">${img}<div class="acard-bd">
      <p class="acard-src">${esc(a.source)} · ${quand(a)}</p>
      <h3><a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">${esc(a.titre)}</a>${a.langue === "en" ? '<span class="acard-lg" title="Article en anglais">EN</span>' : ""}</h3>
    </div></article>`;
  }
  /* Image indisponible : on tente l'originale, puis on retire l'image. */
  document.addEventListener("error", e => {
    const img = e.target;
    if (img.tagName !== "IMG" || !img.closest(".acard-ph")) return;
    if (img.dataset.o && !img.dataset.essai) { img.dataset.essai = 1; img.removeAttribute("srcset"); img.src = img.dataset.o; return; }
    img.closest(".acard")?.classList.add("sans-img"); img.closest(".acard-ph").remove();
  }, true);

  /* Bloc « Dans l'actualité » d'une fiche ; rien n'est affiché sans article lié. */
  function afficher(el, critere, titre = "Dans l’actualité") {
    if (!el) return;
    const l = chercher(critere, critere.max || 6);
    if (!l.length) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = `<div class="acards-h"><h2 class="sec">${esc(titre)} <small>${l.length} article${l.length > 1 ? "s" : ""} récents du fil</small></h2><a href="actualites.html">Tout le fil d’actualités →</a></div>
      <div class="acards">${l.map(carte).join("")}</div>`;
  }

  return { LISTE, chercher, carte, afficher };
})();
