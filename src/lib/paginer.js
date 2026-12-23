/* Rapport : répartir des blocs mesurés dans des pages de hauteur fixe. Aucun accès à la page web : les mesures viennent de composants/rapport/Pages.jsx.
   Bloc : { genre: "titre" | "texte" | "figure", mt, mb, n, min, part(a, b), colle, lie, fin }
     n = nombre d'unités sécables (lignes, éléments, rangées ; 1 = insécable), min = unités à garder de chaque côté d'une coupe,
     part(a, b) = hauteur du morceau, colle = jamais seul en bas de page, lie = le texte suivant vient tout de suite après,
     fin = aucune figure de la section ne vient après lui.
   Un titre ouvre une section. Dans une section, le texte et les figures gardent chacun leur ordre, mais une figure peut laisser passer
   du texte (ou le devancer) pour éviter un trou. On cherche la répartition la moins coûteuse, bloc après bloc.
   Résultat : un tableau par page, de morceaux { i, a, b } (bloc i, unités a à b). */
const VIDE = 12, PAGE = .4, COUPE = .12, RETARD = .22, AVANCE = .3, SOLITAIRE = 60, LARGEUR = 70;

export function paginer(blocs, H) {
  if (!blocs.length) return [];
  const S = [];
  blocs.forEach((b, i) => { if (!S.length || b.genre === "titre" && blocs[i - 1].genre !== "titre") S.push({ t: [], f: [] }); S[S.length - 1][b.genre === "figure" ? "f" : "t"].push(i); });
  const trou = y => VIDE * ((H - y) / H) ** 2;
  let couche = [{ s: 0, t: 0, u: 0, f: 0, y: 0, mb: 0, neuf: true, colle: false, lie: false, cout: 0, av: null, op: null, saut: false }];
  for (let k = 0; k < blocs.length; k++) {
    const suite = new Map(), file = couche.sort((x, y) => x.cout - y.cout).slice(0, LARGEUR), vus = new Map();
    const garder = e => { const c = `${e.s},${e.t},${e.f},${Math.round(e.y / 3)}`, o = suite.get(c); if (!o || e.cout < o.cout) suite.set(c, e); };
    const tourner = (e, cout, op = null) => { const u = op ? op.b : e.u, c = `${e.s},${e.t},${u},${e.f}`; if (vus.has(c) && cout >= vus.get(c)) return; vus.set(c, cout); file.push({ ...e, u, y: 0, mb: 0, neuf: true, colle: false, cout, av: e, op, saut: true }); };
    const poser = (e, sec, i, a, figure) => {
      const b = blocs[i], y = e.y + (e.neuf ? 0 : Math.max(e.mb, b.mt)), h = b.part(a, b.n);
      const doubles = a ? 0 : figure ? AVANCE * sec.t.slice(e.t).filter(j => j < i).length : RETARD * sec.f.slice(e.f).filter(j => j < i).length;
      if (y + h <= H || e.neuf && b.n - a < 2) {
        let s = e.s, t = e.t + (figure ? 0 : 1), f = e.f + (figure ? 1 : 0); if (t === sec.t.length && f === sec.f.length) { s++; t = f = 0; }
        garder({ s, t, u: 0, f, y: y + h, mb: b.mb, neuf: false, colle: !!b.colle, lie: !!b.lie, cout: e.cout + doubles, av: e, op: { i, a, b: b.n }, saut: false }); return;
      }
      let z = b.n - b.min; while (z - a >= b.min && y + b.part(a, z) > H) z--;
      if (z - a >= b.min) tourner(e, e.cout + doubles + PAGE + COUPE + trou(y + b.part(a, z)), { i, a, b: z });
      else if (e.neuf) tourner(e, e.cout + PAGE + SOLITAIRE, { i, a, b: a + 1 });
    };
    for (let q = 0; q < file.length && q < 3000; q++) {
      const e = file[q], sec = S[e.s], iT = sec.t[e.t], iF = sec.f[e.f];
      if (iT !== undefined && !(blocs[iT].fin && iF < iT)) poser(e, sec, iT, e.u, false);
      if (iF !== undefined && !e.u && !e.lie && (e.t > 0 || iT === undefined)) poser(e, sec, iF, 0, true);
      if (!e.neuf) tourner(e, e.cout + PAGE + trou(e.y) + (e.colle ? SOLITAIRE : 0));
    }
    couche = [...suite.values()];
  }
  /* une dernière page presque vide coûte aussi */
  const [fin] = couche.map(e => ({ e, c: e.cout + (e.y < .12 * H ? 1.6 : e.y < .25 * H ? .5 : 0) })).sort((x, y) => x.c - y.c);
  const L = [], P = [[]]; for (let e = fin.e; e; e = e.av) L.push(e);
  L.reverse().forEach(e => { if (e.op) P[P.length - 1].push(e.op); if (e.saut) P.push([]); });
  return P.filter(p => p.length);
}
