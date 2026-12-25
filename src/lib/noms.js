/* Comparaison d'un nom d'entreprise aux listes officielles de sanctions, dans le navigateur.
   Méthode : « Soft TF-IDF » (Cohen, Ravikumar et Fienberg, 2003) : les mots sont comparés à une faute près (Jaro-Winkler),
   et un mot rare (« rosneft ») compte plus qu'un mot courant (« trading »). Résultat : 0 à 100. */
const FORMES = new Set(("sa sas sasu sarl eurl sca snc se spa srl sapa ag gmbh kg kgaa ohg ug bv nv vof cv as asa aps oy oyj ab hb plc ltd limited llc llp lp inc incorporated corp corporation co company cie compagnie jsc ojsc pjsc cjsc pao oao zao ao ooo tov too " +
  "kk pte pty pvt pt tbk bhd sdn sl slu ltda eirl cia srlu sro spol zoo doo dd ad ead ood eood kft zrt nyrt rt uab sia oü as fze fzco fzc fzllc est wll the and of de du des la le les et und der die y e i public joint stock liability with private societe anonyme sociedad anonima gesellschaft mbh").split(" "));
export const normal = s => String(s ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ß/g, "ss").replace(/ø/g, "o").replace(/ł/g, "l").replace(/æ/g, "ae").replace(/&/g, " and ").replace(/\b(?:\p{L}\.){2,}/gu, m => m.replace(/\./g, "")).replace(/['’`.]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
/* formes juridiques écrites en entier, reconnues même avec une faute */
const LONGUES = ["company", "limited", "liability", "public", "joint", "stock", "corporation", "incorporated", "societe", "anonyme", "sociedad", "gesellschaft"];
const forme = m => FORMES.has(m) || m.length > 3 && m.length < 13 && LONGUES.some(f => Math.abs(f.length - m.length) < 2 && ecartMax(f, m, 1) < 2);
/* distance de frappe entre deux mots, abandonnée au-delà de max */
export function ecartMax(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1; let i = 0; while (i < a.length && a[i] === b[i]) i++; let x = a.length, y = b.length; while (x > i && y > i && a[x - 1] === b[y - 1]) { x--; y--; }
  a = a.slice(i, x); b = b.slice(i, y); if (!a || !b) return Math.max(a.length, b.length); let av = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let k = 1; k <= a.length; k++) { const l = [k]; let mini = k; for (let j = 1; j <= b.length; j++) { l[j] = Math.min(av[j] + 1, l[j - 1] + 1, av[j - 1] + (a[k - 1] !== b[j - 1])); if (l[j] < mini) mini = l[j]; } if (mini > max) return max + 1; av = l; }
  return av[b.length];
}
export function mots(s) { const l = normal(s).split(" ").filter(Boolean), u = l.filter(m => !forme(m)); return [...new Set(u.length ? u : l)]; }

export function jaro(a, b) {
  if (a === b) return 1; const n = a.length, m = b.length, w = Math.max(0, (Math.max(n, m) >> 1) - 1), A = new Array(n), B = new Array(m); let c = 0;
  for (let i = 0; i < n; i++) for (let j = Math.max(0, i - w), f = Math.min(m, i + w + 1); j < f; j++) if (!B[j] && a[i] === b[j]) { A[i] = B[j] = true; c++; break; }
  if (!c) return 0; let t = 0, k = 0; for (let i = 0; i < n; i++) if (A[i]) { while (!B[k]) k++; if (a[i] !== b[k]) t++; k++; }
  const j = (c / n + c / m + (c - t / 2) / c) / 3; let p = 0; while (p < 4 && a[p] && a[p] === b[p]) p++; return j + p * .1 * (1 - j);
}
const PROCHE = .92;   // en dessous, deux mots sont tenus pour différents
/* Prépare les listes une fois : mots de chaque nom, et pour chaque mot les noms qui le contiennent */
export function preparer(S) {
  const noms = [], par = new Map(), vus = new Set();
  S.noms.forEach((f, i) => { vus.clear(); for (const n of [f[2], ...(f[3] || [])]) { const m = mots(n), c = m.join(" "); if (!c || vus.has(c)) continue; vus.add(c); const k = noms.push([i, m, n, 0, m.join("")]) - 1; for (const x of m) (par.get(x) || par.set(x, []).get(x)).push(k); } });
  const N = noms.length, poids = m => Math.log(1 + N / (par.get(m)?.length || .5));
  for (const x of noms) x[3] = Math.hypot(...x[1].map(poids));
  return { S, noms, par, poids, vocab: [...par.keys()] };
}
/* partiel : on ne compte que les mots cherchés (« Usmanov » trouve « Alisher Usmanov »), pour la recherche libre.
   [{ i, score, nom (celui qui ressemble), fiche }], du plus ressemblant au moins ressemblant ; types : "e", "n", "p" */
export function chercher(ix, nom, { seuil = 85, types = "en", max = 12, partiel = false } = {}) {
  const q = mots(nom); if (!q.length || q.join("").length < 3) return [];
  const Q = Math.hypot(...q.map(ix.poids)), somme = new Map();
  for (const m of q) {
    const w = ix.poids(m) / Q, deja = new Map();
    for (const v of ix.vocab) {
      if (v !== m && (m.length < 4 || v.length < 4 || Math.abs(v.length - m.length) > 3 || /\d/.test(m))) continue;
      const s = jaro(m, v); if (s < PROCHE) continue; const pv = ix.poids(v);
      for (const k of ix.par.get(v)) { const x = partiel ? w * w * s : w * pv / ix.noms[k][3] * s; if (x > (deja.get(k) || 0)) deja.set(k, x); }
    }
    for (const [k, x] of deja) somme.set(k, (somme.get(k) || 0) + x);
  }
  /* mots collés ou coupés (« rastegarindustries ») : le nom entier sans espaces, à une ou deux lettres près */
  const colle = q.join(""), long = colle.length, max2 = long < 8 ? 0 : long < 14 ? 1 : 2;
  if (long > 5) ix.noms.forEach((n, k) => { if (Math.abs(n[4].length - long) > max2) return; const e = ecartMax(colle, n[4], max2); if (e <= max2) somme.set(k, Math.max(somme.get(k) || 0, 1 - e / long)); });
  const best = new Map();
  for (const [k, s] of somme) { const [i, , n] = ix.noms[k], sc = Math.min(100, Math.round(100 * s)); if (sc < seuil || !types.includes(ix.S.noms[i][1])) continue; if (sc > (best.get(i)?.score || 0)) best.set(i, { i, score: sc, nom: n, fiche: ix.S.noms[i] }); }
  return [...best.values()].sort((a, b) => b.score - a.score || a.nom.length - b.nom.length || a.i - b.i).slice(0, max);
}
