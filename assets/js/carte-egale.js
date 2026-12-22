/* Fond de carte à superficies réelles pour Leaflet : projection Equal Earth (Šavrič, Patterson, Jenny, 2018),
   équivalente (les surfaces sont comparables partout), sans tuiles : contours de world-atlas dessinés sur place. */
const EqualEarth = (() => {
  const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2, RAD = Math.PI / 180;
  const y_ = t => { const t2 = t * t, t6 = t2 ** 3; return t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2)); };
  const dy = t => { const t2 = t * t, t6 = t2 ** 3; return A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2); };
  const YMAX = y_(Math.asin(M)), XMAX = Math.PI / (M * A1);
  return {
    bounds: L.bounds([-XMAX, -YMAX], [XMAX, YMAX]), XMAX, YMAX,
    project(ll) {
      const t = Math.asin(M * Math.sin(Math.max(-90, Math.min(90, ll.lat)) * RAD));
      return new L.Point(ll.lng * RAD * Math.cos(t) / (M * dy(t)), y_(t));
    },
    unproject(p) {
      const y = Math.max(-YMAX, Math.min(YMAX, p.y)); let t = y / A1;
      for (let i = 0; i < 12; i++) { const d = (y_(t) - y) / dy(t); t -= d; if (Math.abs(d) < 1e-10) break; }
      return new L.LatLng(Math.asin(Math.max(-1, Math.min(1, Math.sin(t) / M))) / RAD, M * p.x * dy(t) / Math.cos(t) / RAD);
    }
  };
})();
const CRS_EGAL = L.extend({}, L.CRS, {
  code: "EqualEarth", projection: EqualEarth, infinite: false,
  transformation: new L.Transformation(.5 / EqualEarth.XMAX, .5, -.5 / EqualEarth.XMAX, .5),   // le monde fait 256 px de large au zoom 0
  distance: L.CRS.Earth.distance, R: L.CRS.Earth.R
});

/* Recoupe au 180e méridien les contours qui le franchissent (Russie, Fidji, Antarctique) : sans cela, ils traversent toute la carte */
function couper(anneau) {
  if (!anneau.some((c, i) => i && Math.abs(c[0] - anneau[i - 1][0]) > 180)) return [anneau];
  let d = 0; const r = anneau.map((c, i) => { if (i) { const e = c[0] - anneau[i - 1][0]; if (e > 180) d -= 360; else if (e < -180) d += 360; } return [c[0] + d, c[1]]; });
  const a = r[0], z = r[r.length - 1];
  if (Math.abs(z[0] - a[0]) > 180) {   // l'anneau fait le tour du pôle Sud : on le ferme par le pôle
    for (let y = z[1]; y > -90; y -= 2) r.push([z[0], y]);
    r.push([z[0], -90], [a[0], -90]);
    for (let y = -90; y < a[1]; y += 2) r.push([a[0], y]);
  }
  const rogner = (l, x, s) => l.flatMap((c, i) => {   // garde s·lon ≤ s·x
    const p = l[(i + l.length - 1) % l.length], ci = s * c[0] <= s * x, pi = s * p[0] <= s * x;
    const k = ci !== pi ? [[x, p[1] + (c[1] - p[1]) * (x - p[0]) / (c[0] - p[0])]] : [];
    return ci ? [...k, c] : k;
  });
  return [-360, 0, 360].map(k => rogner(rogner(r.map(c => [c[0] + k, c[1]]), 180, 1), -180, -1)).filter(l => l.length > 2);
}

/* Océan, graticule, pays, frontières et noms. À appeler sur une carte créée avec crs: CRS_EGAL. */
function fondEgal(map) {
  map.createPane("fond").style.zIndex = 200;
  map.createPane("noms").style.zIndex = 350;
  map.getPane("fond").style.pointerEvents = map.getPane("noms").style.pointerEvents = "none";
  const renderer = L.canvas({ pane: "fond", padding: .4 }), base = { renderer, pane: "fond", interactive: false, smoothFactor: .6 };
  const suite = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * i / n));
  L.polygon([...suite(-90, 90, 60, v => [v, -180]), ...suite(90, -90, 60, v => [v, 180])], { ...base, stroke: true, color: "#c3cfdb", weight: 1, fillColor: "#dfe8ef", fillOpacity: 1 }).addTo(map);
  const grille = [];
  for (let x = -150; x < 180; x += 30) grille.push(suite(-90, 90, 60, v => [v, x]));
  for (let y = -60; y < 90; y += 30) grille.push([[y, -180], [y, 180]]);
  L.polyline(grille, { ...base, color: "#cdd8e2", weight: .7 }).addTo(map);

  return fetch("https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json").then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(topo => {
    const pays = topojson.feature(topo, topo.objects.countries).features, inv = c => [c[1], c[0]];
    const anneaux = f => f.geometry ? (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates) : [];
    // un trait fin de la même couleur évite les jours entre pays voisins
    L.polygon(pays.flatMap(f => anneaux(f).map(p => p.flatMap(couper).map(a => a.map(inv)))), { ...base, color: "#fbfafd", weight: .6, fillColor: "#fbfafd", fillOpacity: 1, fillRule: "evenodd" }).addTo(map);
    L.polyline(topojson.mesh(topo, topo.objects.countries, (a, b) => a !== b).coordinates.map(l => l.map(inv)), { ...base, color: "#bdb7cf", weight: .8 }).addTo(map);

    const iso = Object.fromEntries(Object.entries(ISO_NUM).map(([a, n]) => [n, a]));
    const noms = pays.map(f => {
      if (!iso[f.id]) return null;
      // centre de gravité et largeur du plus grand morceau, dans la projection
      let G = null;
      for (const p of anneaux(f)) {
        const q = p[0].map(c => EqualEarth.project({ lat: c[1], lng: c[0] })); let s = 0, x = 0, y = 0;
        for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const k = q[j].x * q[i].y - q[i].x * q[j].y; s += k; x += (q[j].x + q[i].x) * k; y += (q[j].y + q[i].y) * k; }
        if (s && (!G || Math.abs(s) > G.s)) { const X = q.map(c => c.x); G = { s: Math.abs(s), x: x / (3 * s), y: y / (3 * s), l: Math.max(...X) - Math.min(...X) }; }
      }
      const nom = nomPays(iso[f.id]);
      return G && nom && nom !== iso[f.id] ? { nom, l: Math.min(G.l, 1.6 * Math.sqrt(G.s / 2)) / (2 * EqualEarth.XMAX), m: L.marker(EqualEarth.unproject(G), { pane: "noms", interactive: false, keyboard: false, icon: L.divIcon({ className: "nom-pays", html: `<span>${esc(nom)}</span>`, iconSize: [0, 0] }) }) } : null;
    }).filter(Boolean);
    const trier = () => { const t = 256 * 2 ** map.getZoom(); for (const n of noms) { const on = n.l * t > n.nom.length * 6.2; if (on !== map.hasLayer(n.m)) on ? n.m.addTo(map) : n.m.remove(); } };
    map.on("zoomend", trier); trier();
  });
}
