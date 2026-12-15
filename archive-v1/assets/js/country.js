/* Affiche la fiche d'un pays (utilisé par toutes les pages du dossier pays/). */
function renderCountry(n) {
  const c = DATA[n];
  if (!c) { $("main").innerHTML = `<h1 class="title">${esc(n)}</h1><p class="empty">Fiche introuvable : vérifiez assets/data/.</p>`; return; }
  $("main").innerHTML = `
    <h1 class="title">${esc(n)}</h1>
    <p class="hatnote">Synthèse indicative issue de sources ouvertes, à vérifier. <a href="${BASE}pays.html">Tous les pays</a></p>
    <aside class="infobox" aria-label="Fiche synthétique">
      <span class="cap">${esc(n)}</span>
      <dl>${Object.entries(c.faits).map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl>
      <div class="tension"><b>Indice de tension</b> ${c.niveau}/5${bar(c.niveau)}</div>
    </aside>
    <p class="lead">${esc(c.resume)}</p>
    <figure class="map">
      <div id="map" role="img" aria-label="Carte de ${esc(n)}"></div>
      <figcaption>Carte de ${esc(n)} : fond OpenStreetMap, zoomable à toute échelle. <a id="big" target="_blank" rel="noopener">Ouvrir en grand sur OpenStreetMap</a></figcaption>
    </figure>
    <ul class="tabs" id="tabs" role="tablist" aria-label="Rubriques"></ul>
    <section class="panel" id="panel" role="tabpanel" aria-live="polite"></section>
    ${(c.references || []).length ? `<h2 class="sec">Références</h2><ol class="refs">${c.references.map(r => `<li>${esc(r)}</li>`).join("")}</ol>` : ""}`;

  let tab = MODULES.some(([k]) => k === location.hash.slice(1)) ? location.hash.slice(1) : MODULES[0][0];
  const draw = () => {
    $("tabs").innerHTML = MODULES.map(([k, l]) => `<li role="presentation"><button role="tab" data-t="${k}" aria-selected="${k === tab}">${l}${(c[k] || []).length ? ` <small>(${c[k].length})</small>` : ""}</button></li>`).join("");
    const rows = entriesOf(c, tab);
    $("panel").innerHTML = `<h2>${MODULES.find(x => x[0] === tab)[1]}</h2>` + (rows.length
      ? `<div class="entries">${rows.map(entryHtml).join("")}</div>`
      : `<p class="empty">Aucune donnée saisie pour ce pays dans cette rubrique. <a href="${themeUrl(tab)}">Voir cette rubrique pour les autres pays.</a></p>`);
  };
  $("tabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { tab = b.dataset.t; history.replaceState(null, "", `#${tab}`); draw(); } });
  draw();

  /* La carte est chargée en dernier : si Leaflet ou Internet est indisponible, la fiche s'affiche quand même. */
  try {
    const [lat, lon, z] = c.coords || [20, 0, 2];
    const m = L.map("map", { scrollWheelZoom: false }).setView([lat, lon], z);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, detectRetina: true, attribution: "© les contributeurs d’OpenStreetMap" }).addTo(m);
    $("big").href = `https://www.openstreetmap.org/#map=${z}/${lat}/${lon}`;
  } catch (e) {
    $("map").innerHTML = '<p class="empty" style="padding:2rem">Carte indisponible (connexion Internet requise).</p>';
  }
}