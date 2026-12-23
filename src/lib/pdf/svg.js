/* Dessin SVG → PDF : formes, chemins, textes, groupes, motifs, dégradés, découpes. Les styles sont lus après calcul par le navigateur. */
import { ID, ellipse, arrondi, inv, lireChemin, mul, ops, pt, rect } from "./trace.js";
import { Toile, chiffres, couleur, ecrire, peindreDegrade, repeter } from "./moteur.js";

const px = v => parseFloat(v) || 0, nombre = (el, k) => { try { return el[k].baseVal.value; } catch { return px(el.getAttribute(k)); } };
/* produit d'une liste de transformations, sans consolidate() qui réécrirait l'attribut dans la page */
const produit = l => { const n = l?.baseVal?.numberOfItems; if (!n) return null; let r = ID; for (let i = 0; i < n; i++) { const m = l.baseVal.getItem(i).matrix; r = mul(r, [m.a, m.b, m.c, m.d, m.e, m.f]); } return r; }, matrice = el => produit(el.transform);
const BOUTS = { butt: 0, round: 1, square: 2 }, JOINTS = { miter: 0, round: 1, bevel: 2 };

let abri;
/* une image SVG écrite dans une feuille de style : posée à l'écart, sans les styles du site */
export function svgDepuisTexte(s) {
  const doc = new DOMParser().parseFromString(s, "image/svg+xml"), r = doc.documentElement; if (r.localName !== "svg") return null;
  if (!abri?.isConnected) { abri = document.createElement("div"); abri.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;overflow:hidden"; abri.setAttribute("aria-hidden", "true"); document.body.append(abri); abri.attachShadow({ mode: "open" }); }
  const el = document.importNode(r, true); abri.shadowRoot.append(el); const v = (r.getAttribute("viewBox") || "").trim().split(/[\s,]+/).map(Number);
  return { el, l: px(r.getAttribute("width")) || v[2] || 0, h: px(r.getAttribute("height")) || v[3] || 0 };
}
export const viderAbri = () => { abri?.remove(); abri = null; };

function cadrer(el, [x, y, w, h]) {
  const v = (el.getAttribute("viewBox") || "").trim().split(/[\s,]+/).map(Number); if (v.length !== 4 || !(v[2] > 0) || !(v[3] > 0)) return [1, 0, 0, 1, x, y];
  const p = el.getAttribute("preserveAspectRatio") || "xMidYMid meet"; let a = w / v[2], b = h / v[3], dx = 0, dy = 0;
  if (!/none/.test(p)) { a = b = /slice/.test(p) ? Math.max(a, b) : Math.min(a, b); const k = { Min: 0, Mid: .5, Max: 1 }; dx = (w - a * v[2]) * k[/x(M..)/.exec(p)?.[1] || "Mid"]; dy = (h - b * v[3]) * k[/Y(M..)/.exec(p)?.[1] || "Mid"]; }
  return [a, 0, 0, b, x + dx - a * v[0], y + dy - b * v[1]];
}
/* boite : place du contenu dans la page ; couper : le SVG masque ce qui dépasse */
export function dessinerSvg(T, el, boite, al = 1, couper = true) {
  const M = cadrer(el, boite); T.q(); if (couper) T.couper(ops(rect(...boite)));
  for (const n of el.children) noeud(T, n, M, al); T.Q();
}
function forme(el) {
  const n = k => nombre(el, k);
  switch (el.localName) {
    case "path": return lireChemin(el.getAttribute("d") || "");
    case "line": return [["M", n("x1"), n("y1")], ["L", n("x2"), n("y2")]];
    case "rect": { const w = n("width"), h = n("height"); if (!(w > 0) || !(h > 0)) return []; let a = el.hasAttribute("rx") ? n("rx") : null, b = el.hasAttribute("ry") ? n("ry") : null; a ??= b ?? 0; b ??= a; const r = [Math.min(a, w / 2), Math.min(b, h / 2)]; return arrondi(n("x"), n("y"), w, h, [r, r, r, r]); }
    case "circle": { const r = n("r"); return r > 0 ? ellipse(n("cx"), n("cy"), r, r) : []; }
    case "ellipse": return n("rx") > 0 && n("ry") > 0 ? ellipse(n("cx"), n("cy"), n("rx"), n("ry")) : [];
    case "polyline": case "polygon": { const v = (el.getAttribute("points") || "").trim().split(/[\s,]+/).map(Number), l = []; for (let i = 0; i + 1 < v.length; i += 2) l.push([i ? "L" : "M", v[i], v[i + 1]]); if (el.localName === "polygon" && l.length) l.push(["Z"]); return l; }
    default: return null;
  }
}
const cible = (el, s) => { const m = /url\(["']?[^"')]*#([^"')]+)["']?\)/.exec(s || ""); if (!m) return null; const r = el.getRootNode(), k = CSS.escape(decodeURIComponent(m[1])); return el.ownerSVGElement?.querySelector("#" + k) || r.querySelector?.("#" + k) || null; };
const cadre = (l, m = ID) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const k of l) for (let i = 1; i < k.length; i += 2) { const [x, y] = pt(m, k[i], k[i + 1]); a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c - a, d - b]; };
/* des formes qui ne se recouvrent pas peuvent prendre l'opacité du groupe une par une */
function separees(el) { const l = [...el.children]; if (l.length > 8 || l.some(e => !/^(path|line|rect|circle|polyline)$/.test(e.localName))) return false; const B = l.map(e => cadre(forme(e) || [])); return B.every((a, i) => B.every((b, j) => j <= i || a[0] + a[2] <= b[0] + .01 || b[0] + b[2] <= a[0] + .01 || a[1] + a[3] <= b[1] + .01 || b[1] + b[3] <= a[1] + .01)); }

function noeud(T, el, M, al) {
  const t = el.localName; if (/^(defs|title|desc|style|metadata|clipPath|mask|pattern|linearGradient|radialGradient|symbol|marker|filter|script)$/.test(t)) return;
  const cs = getComputedStyle(el); if (cs.display === "none") return; const op = +cs.opacity; if (op < .003) return;
  let m = matrice(el); if (!m && cs.transform && cs.transform !== "none") { const c = new DOMMatrix(cs.transform), [ox, oy] = (cs.transformOrigin || "0 0").split(" ").map(px); m = mul(mul([1, 0, 0, 1, ox, oy], [c.a, c.b, c.c, c.d, c.e, c.f]), [1, 0, 0, 1, -ox, -oy]); } if (m) M = mul(M, m);
  const cp = cible(el, cs.clipPath || el.getAttribute("clip-path")); if (cp) { T.q(); decouper(T, cp, el, M); }
  if (/^(g|a|svg|switch|use)$/.test(t)) {
    const dedans = (G, a) => {
      if (t === "use") { const r = cible(el, `url(${el.getAttribute("href") || el.getAttribute("xlink:href")})`); if (!r) return; const N = mul(M, [1, 0, 0, 1, nombre(el, "x"), nombre(el, "y")]); if (r.localName === "symbol" || r.localName === "svg") { const b = [0, 0, nombre(el, "width"), nombre(el, "height")]; for (const n of r.children) noeud(G, n, mul(N, cadrer(r, b)), a); } else noeud(G, r, N, a); return; }
      let N = M; if (t === "svg") { const b = [nombre(el, "x"), nombre(el, "y"), nombre(el, "width"), nombre(el, "height")]; N = mul(M, cadrer(el, b)); if (cs.overflowX !== "visible") { G.q(); G.couper(ops(rect(...b), M)); } }
      for (const n of el.children) noeud(G, n, N, a); if (t === "svg" && cs.overflowX !== "visible") G.Q();
    };
    if (op < 1) { T.transparent = true; if (el.childElementCount < 2 || separees(el)) dedans(T, al * op); else T.groupe([0, 0, 794, 1123], al * op, G => dedans(G, 1)); } else dedans(T, al);
  } else if (t === "text") ecrireTexte(T, el, cs, M, al * op);
  else { const l = forme(el); if (l?.length && cs.visibility !== "hidden") peindre(T, el, cs, l, M, al * op); }
  if (cp) T.Q();
}
function decouper(T, cp, el, M) {
  if (cp.getAttribute("clipPathUnits") === "objectBoundingBox") { const b = el.getBBox(); M = mul(M, [b.width, 0, 0, b.height, b.x, b.y]); } const m0 = matrice(cp); if (m0) M = mul(M, m0);
  let s = "", pair = false; for (const n of cp.children) { const l = n.localName === "use" ? null : forme(n), m = matrice(n); if (l) { s += ops(l, m ? mul(M, m) : M); pair ||= getComputedStyle(n).clipRule === "evenodd"; } } T.couper(s || ops(rect(0, 0, 0, 0)), pair);
}
function traits(cs, M) {
  const fixe = cs.vectorEffect === "non-scaling-stroke", k = fixe ? 1 : Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2])), w = px(cs.strokeWidth) * k; let d = cs.strokeDasharray === "none" ? [] : (cs.strokeDasharray.match(/[\d.]+/g) || []).map(v => v * k); if (!d.some(Boolean)) d = []; if (d.length % 2) d = [...d, ...d];
  return { w, o: { tirets: d, decal: px(cs.strokeDashoffset) * k, bout: BOUTS[cs.strokeLinecap] ?? 0, joint: JOINTS[cs.strokeLinejoin] ?? 0, onglet: px(cs.strokeMiterlimit) || 4 }, deforme: !fixe && (Math.abs(Math.hypot(M[0], M[1]) - Math.hypot(M[2], M[3])) > .02 * k || Math.abs(M[0] * M[2] + M[1] * M[3]) > .02 * k * k) };
}
function peindre(T, el, cs, l, M, al) {
  const F = cs.fill, S = cs.stroke, uf = /^url/.test(F) && cible(el, F), cf = uf || F === "none" || el.localName === "line" ? [0, 0, 0, 0] : couleur(/^url/.test(F) ? F.replace(/^url\([^)]*\)\s*/, "") || "none" : F), af = al * (+cs.fillOpacity || (cs.fillOpacity === "0" ? 0 : 1));
  const cc = S === "none" || /^url/.test(S) ? [0, 0, 0, 0] : couleur(S), as = al * (cs.strokeOpacity === "" ? 1 : +cs.strokeOpacity), t = traits(cs, M), pair = cs.fillRule === "evenodd", trace = cc[3] * as > .002 && t.w > 0; if (cf[3] * af < 1 && cf[3] || trace && cc[3] * as < 1) T.transparent = true;
  if (l.length > 1500 && !uf && al === 1 && !t.deforme) {   // grand tracé répété (carte du monde) : dessiné une seule fois dans le fichier
    const D = T.D, k = Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2])), nom = D.une(`C${el.getAttribute("d")}|${F}|${S}|${t.w / k}`, () => { const G = new Toile(D), b = cadre(l), s = ops(l); G.remplir(s, cf, 1, pair); if (trace) G.tracer(s, cc, t.w / k, 1, { ...t.o, tirets: t.o.tirets.map(v => v / k) }); return D.forme(G, [b[0] - 5, b[1] - 5, b[2] + 10, b[3] + 10]); });
    T.q(); T.cm(M); T.op(T.nom(nom) + " Do"); T.Q(); return;
  }
  const fond = () => { if (uf) motif(T, uf, el, l, M, af, pair); else if (cf[3]) T.remplir(ops(l, M), cf, af, pair); };
  const bord = () => { if (!trace) return; if (t.deforme) { T.q(); T.cm(M); const u = { ...cs, strokeWidth: cs.strokeWidth }, d = cs.strokeDasharray === "none" ? [] : (cs.strokeDasharray.match(/[\d.]+/g) || []).map(Number); T.tracer(ops(l), cc, px(u.strokeWidth), as, { ...t.o, tirets: d, decal: px(cs.strokeDashoffset) }); T.Q(); } else T.tracer(ops(l, M), cc, t.w, as, t.o); };
  if (/^stroke/.test(cs.paintOrder)) { bord(); fond(); } else { fond(); bord(); }
}
function motif(T, p, el, l, M, al, pair) {
  const n = k => nombre(p, k), src = p.children.length ? p : cible(el, `url(${p.getAttribute("href") || ""})`) || p, bb = () => cadre(l), objet = p.getAttribute(p.localName === "pattern" ? "patternUnits" : "gradientUnits") !== "userSpaceOnUse";
  if (/Gradient$/.test(p.localName)) {
    const m = produit(p.gradientTransform), b = bb(); let N = objet ? mul(M, [b[2], 0, 0, b[3], b[0], b[1]]) : M; if (m) N = mul(N, m);
    const A = []; for (const s of src.children) if (s.localName === "stop") { const c = getComputedStyle(s), k = couleur(c.stopColor); A.push({ p: Math.max(s.offset?.baseVal ?? 0, A.at(-1)?.p ?? 0), c: [...k.slice(0, 3), k[3] * (c.stopOpacity === "" ? 1 : +c.stopOpacity)] }); } if (!A.length) return; if (A.length === 1) A.push(A[0]);
    const v = (k, d) => { const a = p.getAttribute(k); return a === null ? d : /%$/.test(a) ? parseFloat(a) / 100 : +a; }, coords = p.localName === "linearGradient" ? [v("x1", 0), v("y1", 0), v("x2", 1), v("y2", 0)] : [v("fx", v("cx", .5)), v("fy", v("cy", .5)), 0, v("cx", .5), v("cy", .5), v("r", .5)];
    T.transparent = true; T.q(); T.couper(ops(l, M), pair); peindreDegrade(T, p.localName === "linearGradient" ? 2 : 3, coords, A, cadre(l, M), al, N); T.Q(); return;
  }
  if (p.localName !== "pattern") return;
  const m = produit(p.patternTransform), b = bb(); let N = M; if (m) N = mul(N, m); let x = n("x"), y = n("y"), w = n("width"), h = n("height"); if (objet) { const v = k => { const a = p.getAttribute(k) || "0"; return /%$/.test(a) ? parseFloat(a) / 100 : +a; }; x = b[0] + v("x") * b[2]; y = b[1] + v("y") * b[3]; w = v("width") * b[2]; h = v("height") * b[3]; } if (!(w > 0) || !(h > 0)) return;
  N = mul(N, [1, 0, 0, 1, x, y]); const z = cadre(rect(...cadre(l, M)), inv(N)), j0 = Math.floor(z[1] / h) * h, j1 = Math.ceil((z[1] + z[3]) / h) * h, i0 = Math.floor(z[0] / w), i1 = Math.ceil((z[0] + z[2]) / w), k0 = i0 * w, k1 = i1 * w;
  T.q(); T.couper(ops(l, M), pair);
  /* bandes et aplats : tracés d'un seul tenant, sans couture entre les tuiles */
  const E = [...src.children], simple = !src.hasAttribute("viewBox") && E.every(e => e.localName === "rect" && !matrice(e) && getComputedStyle(e).stroke === "none" && !/^url/.test(getComputedStyle(e).fill) && (nombre(e, "height") >= h - .001 || nombre(e, "width") >= w - .001));
  if (simple) for (const e of E) {
    const c = couleur(getComputedStyle(e).fill), X = nombre(e, "x"), Y = nombre(e, "y"), W = nombre(e, "width"), H = nombre(e, "height"); let s = "";
    if (W >= w - .001 && H >= h - .001) s = ops(rect(k0, j0, k1 - k0, j1 - j0), N); else if (H >= h - .001) for (let i = i0; i < i1; i++) s += ops(rect(i * w + X, j0, W, j1 - j0), N); else for (let j = j0; j < j1 - .001; j += h) s += ops(rect(k0, j + Y, k1 - k0, H), N);
    T.remplir(s, c, al);
  } else { const G = new Toile(T.D), C = src.hasAttribute("viewBox") ? cadrer(src, [0, 0, w, h]) : ID; for (const e of E) noeud(G, e, C, 1); const e = G.transparent ? 0 : Math.min(w, h) / 4; if (G.o.length) { T.alpha(al); repeter(T, T.D.forme(G, [-e, -e, w + 2 * e, h + 2 * e]), N, w, h, [k0, j0, k1, j1]); } }
  T.Q();
}
/* texte SVG : position donnée par le navigateur pour chaque morceau, ancrage et décalages compris */
function ecrireTexte(T, el, cs0, M, al) {
  let i = 0; const total = el.getNumberOfChars(), L = [];
  const lire = (n, cs, a) => { for (const c of n.childNodes) if (c.nodeType === 3) { let s = c.data.replace(/[ \t\n\r\f]+/g, " "); if (!i) s = s.trimStart(); s = s.slice(0, total - i); if (s.trim()) L.push({ s, i, cs, a }); i += s.length; } else if (c.nodeType === 1 && /^(tspan|a|textPath)$/.test(c.localName)) { const k = getComputedStyle(c); if (k.display !== "none") lire(c, k, a * +k.opacity); } }; lire(el, cs0, al);
  for (const contour of [true, false]) for (let { s, i: d, cs, a } of L) {
    if (cs.visibility === "hidden") continue; const w = px(cs.strokeWidth), c = /^(none|url)/.test(cs.stroke) ? [0, 0, 0, 0] : couleur(cs.stroke), trace = c[3] > 0 && w > 0, avant = /^stroke/.test(cs.paintOrder); if (contour && !(trace && avant)) continue;
    let p, W; try { p = el.getStartPositionOfChar(d); W = el.getSubStringLength(d, s.trimEnd().length); } catch { continue; } const r = el.getRotationOfChar?.(d) || 0, f = r * Math.PI / 180, k = Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2])), col = cs.fill === "none" ? [0, 0, 0, 0] : couleur(cs.fill);
    const police = T.D.police(cs.fontFamily, cs.fontWeight), corps = px(cs.fontSize), N = police.composer(s.trimEnd(), chiffres(cs)).reduce((t, g) => t + (g.l + g.k) * corps + px(cs.letterSpacing), 0); s = s.trimEnd(); if (Math.abs(W - N) > .06 * N) W = undefined;   // mesure douteuse : chasse naturelle
    ecrire(T, s, { police, corps, x: 0, y: 0, W, ls: px(cs.letterSpacing), c: contour ? [0, 0, 0, 0] : [...col.slice(0, 3), col[3] * (cs.fillOpacity === "" ? 1 : +cs.fillOpacity)], al: a, op: chiffres(cs), incline: cs.fontStyle !== "normal", cs, m: mul(M, [Math.cos(f), Math.sin(f), -Math.sin(f), Math.cos(f), p.x, p.y]), contour: contour || trace && !avant ? { seul: contour, c, w: cs.vectorEffect === "non-scaling-stroke" ? w : w * k, bout: BOUTS[cs.strokeLinecap] ?? 0, joint: JOINTS[cs.strokeLinejoin] ?? 0 } : null });
  }
}
