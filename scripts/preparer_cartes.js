// Une seule fois, après téléchargement de world-atlas (Natural Earth) dans assets/geo/ :
// rattache la Crimée à l'Ukraine, comme l'Assemblée générale de l'ONU (résolution 68/262).
// Usage : node scripts/preparer_cartes.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const dossier = path.join(__dirname, "../assets");
const c = {}; vm.runInNewContext(fs.readFileSync(path.join(dossier, "lib/topojson-client.min.js"), "utf8"), c);
for (const f of ["pays-50m.json", "pays-10m.json"]) {
  const p = path.join(dossier, "geo", f), t = JSON.parse(fs.readFileSync(p, "utf8")), g = t.objects.countries.geometries;
  const ru = g.find(x => x.id === "643"), ua = g.find(x => x.id === "804");
  const dedans = arcs => c.topojson.feature(t, { type: "Polygon", arcs }).geometry.coordinates[0].every(([x, y]) => x > 32 && x < 36.8 && y > 44 && y < 46.5);
  const crimee = ru.arcs.filter(dedans);
  if (!crimee.length) { console.log(f, ": déjà fait ou introuvable"); continue; }
  ru.arcs = ru.arcs.filter(a => !crimee.includes(a));
  if (ua.type === "Polygon") { ua.type = "MultiPolygon"; ua.arcs = [ua.arcs]; }
  ua.arcs.push(...crimee);
  fs.writeFileSync(p, JSON.stringify(t)); console.log(f, ":", crimee.length, "polygone(s) déplacé(s)");
}
