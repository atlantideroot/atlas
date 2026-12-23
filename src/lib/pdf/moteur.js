/* Pages du rapport → PDF : chaque élément .pg (794 × 1123 px) devient une page A4 vectorielle, dans le navigateur, sans service extérieur.
   La mise en page est celle de l'écran : ce module mesure les boîtes et les lignes de texte déjà composées, puis les redessine. Aucun texte affiché ici. */
import { Fichier, adresse, nb, nf, texte } from "./fichier.js";
import { ID, arrondi, mul, ops, rect } from "./trace.js";
import { VIDES, chargerPolices, duSite } from "./polices.js";
import { dessinerSvg, svgDepuisTexte, viderAbri } from "./svg.js";

const LARG = 595.28, HAUT = 841.89;
const BLANC = /[ \t\n\r\f]+/g, px = v => parseFloat(v) || 0;
/* rend la main au navigateur, même dans un onglet en arrière-plan */
const canal = typeof MessageChannel === "undefined" ? null : new MessageChannel(), attente = [];
if (canal) { canal.port1.onmessage = () => attente.shift()?.(); }
const souffler = () => new Promise(r => { if (canal) { attente.push(r); canal.port2.postMessage(0); } else setTimeout(r); });

/* ---------- Couleurs ---------- */
const teintes = new Map(); let sonde;
export function couleur(s) {
  let c = teintes.get(s); if (c) return c;
  const n = (s.match(/-?[\d.]+(?:e-?\d+)?%?/g) || []).map(v => v.endsWith("%") ? parseFloat(v) / 100 : +v);
  if (!s || s === "none" || s === "transparent") c = [0, 0, 0, 0];
  else if (/^rgba?\(/.test(s) && n.length >= 3) c = [n[0] / 255, n[1] / 255, n[2] / 255, n[3] ?? 1];
  else if (/^color\(srgb /.test(s) && n.length >= 3) c = [n[0], n[1], n[2], n[3] ?? 1].map(v => Math.min(1, Math.max(0, v)));
  else { sonde ||= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true }); sonde.clearRect(0, 0, 1, 1); sonde.fillStyle = "#000"; sonde.fillStyle = s; sonde.fillRect(0, 0, 1, 1); c = [...sonde.getImageData(0, 0, 1, 1).data].map(v => v / 255); }
  teintes.set(s, c); return c;
}
/* coupe aux virgules de premier niveau (ou aux espaces) */
export function morceaux(s, sep = ",") { const l = []; let p = 0, a = 0, g = null; for (let i = 0; i < s.length; i++) { const c = s[i]; if (g) { if (c === "\\") i++; else if (c === g) g = null; } else if (c === '"' || c === "'") g = c; else if (c === "(") p++; else if (c === ")") p--; else if (c === sep && !p) { l.push(s.slice(a, i).trim()); a = i + 1; } } l.push(s.slice(a).trim()); return l.filter(Boolean); }

/* ---------- Surface de dessin : opérateurs PDF et ressources utilisées ---------- */
export class Toile {
  constructor(D) { this.D = D; this.o = []; this.res = new Set(); this.e = {}; this.pile = []; }
  op(s) { this.o.push(s + "\n"); }
  q() { this.op("q"); this.pile.push(this.e); this.e = { ...this.e }; }
  Q() { this.op("Q"); this.e = this.pile.pop(); }
  cm(m) { this.op(m.map(nf).join(" ") + " cm"); }
  poser(cle, v, s) { if (this.e[cle] !== v) { this.e[cle] = v; this.op(s ?? v); } }
  nom(n) { this.res.add(n); return "/" + n; }
  plein(c) { this.poser("f", c.slice(0, 3).map(v => nf(Math.round(v * 1000) / 1000)).join(" ") + " rg"); }
  trait(c) { this.poser("s", c.slice(0, 3).map(v => nf(Math.round(v * 1000) / 1000)).join(" ") + " RG"); }
  alpha(a) { const v = Math.round(a * 1000) / 1000; if (this.e.a === undefined && v === 1) return; if (this.e.a !== v) { this.e.a = v; this.op(this.nom(this.D.etat(`/ca ${nf(v)}/CA ${nf(v)}`)) + " gs"); } }
  epaisseur(w) { this.poser("w", nf(w) + " w"); }
  tirets(l, d = 0) { this.poser("d", `[${l.map(nf).join(" ")}] ${nf(d)} d`); }
  bouts(j, k) { this.poser("J", j + " J"); this.poser("j", k + " j"); }
  remplir(chemin, c, al = 1, pair = false) { const a = c[3] * al; if (a < .002 || !chemin) return; this.plein(c); this.alpha(a); this.o.push(chemin + (pair ? "f*\n" : "f\n")); }
  tracer(chemin, c, w, al = 1, { tirets = [], decal = 0, bout = 0, joint = 0, onglet = 4 } = {}) { const a = c[3] * al; if (a < .002 || !(w > 0) || !chemin) return; this.trait(c); this.alpha(a); this.epaisseur(w); this.tirets(tirets, decal); this.bouts(bout, joint); this.poser("M", nf(Math.max(1, onglet)) + " M"); this.o.push(chemin + "S\n"); }
  couper(chemin, pair = false) { this.o.push(chemin + (pair ? "W* n\n" : "W n\n")); }
  /* dessine à part puis pose l'ensemble avec une opacité : les superpositions internes ne se voient pas */
  groupe(boite, al, f) { const G = new Toile(this.D); f(G); if (!G.o.length) return; this.alpha(al); this.op(this.nom(this.D.forme(G, boite, "/Group<</S/Transparency/CS/DeviceRGB>>")) + " Do"); }
  ressources() {
    const g = {}, T = { F: "Font", G: "ExtGState", X: "XObject", S: "Shading" };
    for (const n of this.res) (g[T[n[0]]] ||= []).push(`/${n} ${this.D.refs.get(n)} 0 R`);
    return `<<${Object.entries(g).map(([k, l]) => `/${k}<<${l.join("")}>>`).join("")}>>`;
  }
}

/* ---------- Document ---------- */
class Document {
  constructor(F, police) { this.F = F; this.police = police; this.refs = new Map(); this.memo = new Map(); this.taches = []; this.n = 0; this.images = new Map(); this.asc = new Map(); }
  inscrire(l, id) { const n = l + ++this.n; this.refs.set(n, id); return n; }
  une(cle, f) { let v = this.memo.get(cle); if (v === undefined) this.memo.set(cle, v = f()); return v; }
  etat(s) { return this.une("G" + s, () => this.inscrire("G", this.F.poser(`<</Type/ExtGState${s}>>`))); }
  fonte(p) { return this.une("F" + p.cle, () => { p.id = this.F.ref(); return this.inscrire("F", p.id); }); }
  /* même police, sans texte à copier : le contour d'un mot ne le fait pas trouver deux fois */
  muette(p) { return this.une("M" + p.cle, () => { this.fonte(p); p.muet = this.F.ref(); return this.inscrire("F", p.muet); }); }
  forme(T, [x, y, w, h], plus = "") { return this.inscrire("X", this.F.flux(`/Type/XObject/Subtype/Form/BBox[${[x, y, x + w, y + h].map(nb).join(" ")}]${plus}/Resources ${T.ressources()}`, T.o.join(""))); }
  attendre(id, p) { this.taches.push(p.catch(e => { console.warn("PDF, image ignorée :", e); this.F.objets[id] = "null"; })); }
  jpeg(cle, o, i) { return this.une("J" + cle, () => this.inscrire("X", this.F.flux(`/Type/XObject/Subtype/Image/Width ${i.l}/Height ${i.h}/ColorSpace/${i.c === 1 ? "DeviceGray" : i.c === 4 ? "DeviceCMYK/Decode[1 0 1 0 1 0 1 0]" : "DeviceRGB"}/BitsPerComponent 8/Filter/DCTDecode/Interpolate true`, o, { pret: true }))); }
  /* image décodée par le navigateur : JPEG si elle est opaque, points et masque sinon */
  points(cle, source, l, h) {
    return this.une("P" + cle, () => {
      const id = this.F.ref(), k = Math.min(1, 2600 / Math.max(l, h)), L = Math.max(1, Math.round(l * k)), H = Math.max(1, Math.round(h * k)), c = document.createElement("canvas"); c.width = L; c.height = H;
      const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(source, 0, 0, L, H);
      this.attendre(id, (async () => {
        const p = g.getImageData(0, 0, L, H).data, n = L * H; let opaque = true; for (let i = 3; i < p.length; i += 4) if (p[i] < 255) { opaque = false; break; }
        const t = `/Type/XObject/Subtype/Image/Width ${L}/Height ${H}/BitsPerComponent 8/Interpolate true`;
        if (opaque && n > 4096) { const b = await new Promise(r => c.toBlob(r, "image/jpeg", .9)); this.F.flux(`${t}/ColorSpace/DeviceRGB/Filter/DCTDecode`, new Uint8Array(await b.arrayBuffer()), { id, pret: true }); return; }
        const r = new Uint8Array(n * 3), a = new Uint8Array(n); for (let i = 0; i < n; i++) { r[3 * i] = p[4 * i]; r[3 * i + 1] = p[4 * i + 1]; r[3 * i + 2] = p[4 * i + 2]; a[i] = p[4 * i + 3]; }
        const m = opaque ? "" : `/SMask ${this.F.flux(`${t}/ColorSpace/DeviceGray`, a)} 0 R`; this.F.flux(`${t}/ColorSpace/DeviceRGB${m}`, r, { id });
      })());
      return this.inscrire("X", id);
    });
  }
}
/* dimensions d'un JPEG, lues dans son en-tête */
function lireJpeg(o) {
  if (o[0] !== 0xff || o[1] !== 0xd8) return null;
  for (let i = 2; i + 9 < o.length;) { if (o[i] !== 0xff) { i++; continue; } const m = o[i + 1]; if (m === 0xff) { i++; continue; } if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { h: o[i + 5] << 8 | o[i + 6], l: o[i + 7] << 8 | o[i + 8], c: o[i + 9] }; i += m >= 0xd0 && m <= 0xd9 || m === 1 ? 2 : 2 + (o[i + 2] << 8 | o[i + 3]); }
  return null;
}
const lireAdresse = s => { const m = /^url\((["']?)([\s\S]*)\1\)$/.exec(s.trim()); return m && m[2].replace(/\\(["'()\\])/g, "$1"); };
const estSvg = u => /^data:image\/svg\+xml/i.test(u);
const svgDe = u => { const i = u.indexOf(","), t = u.slice(i + 1); return /;base64/i.test(u.slice(0, i)) ? new TextDecoder().decode(Uint8Array.from(atob(decodeURIComponent(t)), c => c.charCodeAt(0))) : (() => { try { return decodeURIComponent(t); } catch { return t; } })(); };
/* octets d'une image : JPEG gardé tel quel, sinon image décodée */
async function chargerImage(D, u) {
  if (D.images.has(u)) return D.images.get(u);
  const p = (async () => {
    try { const r = await fetch(u); if (!r.ok) throw Error(r.status); const b = await r.blob(), o = new Uint8Array(await b.arrayBuffer()), j = lireJpeg(o); if (j) return { jpeg: o, ...j }; } catch { /* essai par une balise image */ }
    const i = new Image(); i.src = u; await i.decode(); return { source: i, l: i.naturalWidth, h: i.naturalHeight };
  })().catch(() => null);
  D.images.set(u, p); const v = await p; D.images.set(u, v); return v;
}
const poserImage = (D, T, cle, i, x, y, w, h) => { T.q(); T.cm([w, 0, 0, -h, x, y + h]); T.op(T.nom(i.jpeg ? D.jpeg(cle, i.jpeg, i) : D.points(cle, i.source, i.l, i.h)) + " Do"); T.Q(); };

/* ---------- Dégradés ---------- */
const val = (s, base) => { let t = 0; for (const m of s.matchAll(/([-+]?\s*[\d.]+(?:e-?\d+)?)(px|%)?/g)) t += parseFloat(m[1].replace(/\s/g, "")) * (m[2] === "%" ? base / 100 : 1); return t; };
function arrets(l, L, repete) {
  let A = []; for (const s of l) { const m = morceaux(s, " "), c = m.filter(x => !/^(calc\(|[-+]?[\d.]+(px|%)$|0$)/.test(x)).join(" "), p = m.filter(x => /^(calc\(|[-+]?[\d.]+(px|%)$|0$)/.test(x)); if (!c) continue; if (p.length) for (const v of p) A.push({ c: couleur(c), p: val(v, L) / L }); else A.push({ c: couleur(c), p: null }); }
  if (!A.length) return null; if (A.length === 1) A.push({ ...A[0] }); A[0].p ??= 0; A.at(-1).p ??= 1;
  for (let i = 1; i < A.length; i++) if (A[i].p === null) { let j = i; while (A[j].p === null) j++; const a = A[i - 1].p, d = (A[j].p - a) / (j - i + 1); for (let k = i; k < j; k++) A[k].p = a + d * (k - i + 1); } else A[i].p = Math.max(A[i].p, A[i - 1].p);
  if (repete) { const d = A.at(-1).p - A[0].p; if (d > 1e-4) { const B = []; for (let k = Math.floor(-A[0].p / d); A[0].p + k * d < 1 && B.length < 4000; k++) for (const a of A) B.push({ c: a.c, p: a.p + k * d }); A = B; } }
  /* mélange prémultiplié, comme à l'écran : un arrêt transparent prend la couleur de son voisin */
  const R = []; for (let i = 0; i < A.length; i++) {
    const a = A[i], b = A[i + 1]; if (!b) { R.push(R.length ? { ...a, c: a.c[3] ? a.c : [...R.at(-1).c.slice(0, 3), 0] } : a); break; }
    if (a.c[3] === b.c[3] || b.p === a.p) { R.push(a); continue; }
    if (!a.c[3]) R.push({ p: a.p, c: [...b.c.slice(0, 3), 0] }); else if (!b.c[3]) R.push(a, { p: b.p, c: [...a.c.slice(0, 3), 0] });
    else for (let k = 0; k < 8; k++) { const t = k / 8, al = a.c[3] + (b.c[3] - a.c[3]) * t; R.push({ p: a.p + (b.p - a.p) * t, c: [0, 1, 2].map(j => (a.c[j] * a.c[3] * (1 - t) + b.c[j] * b.c[3] * t) / al).concat(al) }); }
  }
  return R;
}
/* fonction PDF par morceaux sur [0, 1] ; f : couleur → composantes */
function fonction(A, f) {
  const v = c => `[${f(c).map(x => nf(Math.round(x * 1e4) / 1e4)).join(" ")}]`, l = [], b = []; let p = 0, av = A[0].c;
  const ajouter = (c0, c1, fin) => { if (fin - p < 1e-5) return; l.push(`<</FunctionType 2/Domain[0 1]/C0${v(c0)}/C1${v(c1)}/N 1>>`); p = fin; b.push(p); };
  for (const a of A) { if (a.p <= 0) { av = a.c; continue; } ajouter(p ? av : A.findLast?.(x => x.p <= 0)?.c || av, a.c, Math.min(1, a.p)); av = a.c; if (a.p >= 1) break; }
  ajouter(av, av, 1); b.pop();
  return l.length === 1 ? l[0] : `<</FunctionType 3/Domain[0 1]/Functions[${l.join("")}]/Bounds[${b.map(nf).join(" ")}]/Encode[${l.map(() => "0 1").join(" ")}]>>`;
}
/* arrêts hors de [0, 1] ramenés dans l'intervalle */
function borner(A) {
  const a = Math.min(0, A[0].p), z = Math.max(1, A.at(-1).p); return { a, z, A: A.map(x => ({ c: x.c, p: (x.p - a) / (z - a) })) };
}
export function peindreDegrade(T, type, coords, A, boite, al = 1, m = ID) {
  const D = T.D, ombre = (f, cs) => D.une("S" + type + coords.map(nf) + cs + f, () => D.inscrire("S", D.F.poser(`<</ShadingType ${type}/ColorSpace/${cs}/Coords[${coords.map(nf).join(" ")}]/Function ${f}/Extend[true true]>>`)));
  if (A.some(a => a.c[3] < 1)) {
    const G = new Toile(D); G.cm(m); G.op(G.nom(ombre(fonction(A, c => [c[3]]), "DeviceGray")) + " sh");
    const x = D.forme(G, boite, "/Group<</S/Transparency/CS/DeviceGray>>"); T.op(T.nom(D.etat(`/SMask<</Type/Mask/S/Luminosity/G ${D.refs.get(x)} 0 R>>`)) + " gs");
  }
  T.alpha(al); T.cm(m); T.op(T.nom(ombre(fonction(A, c => c.slice(0, 3)), "DeviceRGB")) + " sh");
}
function degrade(T, s, x, y, w, h, al) {
  const [, rep, genre, corps] = /^(repeating-)?(linear|radial)-gradient\(([\s\S]*)\)$/.exec(s) || []; if (!genre || w <= 0 || h <= 0) return;
  const l = morceaux(corps), tete = l[0], boite = [x, y, w, h];
  if (genre === "linear") {
    let a = 180; const an = /^(-?[\d.]+)(deg|rad|turn|grad)/.exec(tete), vers = /^to /.test(tete); if (an || vers) l.shift();
    if (an) a = an[1] * { deg: 1, rad: 180 / Math.PI, turn: 360, grad: .9 }[an[2]];
    else if (vers) { const H = /top/.test(tete), B = /bottom/.test(tete), G = /left/.test(tete), R = /right/.test(tete), c = Math.atan2(h, w) * 180 / Math.PI; a = H && R ? c : B && R ? 180 - c : B && G ? 180 + c : H && G ? 360 - c : H ? 0 : B ? 180 : R ? 90 : 270; }
    const f = a * Math.PI / 180, S = Math.sin(f), C = Math.cos(f), L = Math.abs(w * S) + Math.abs(h * C), X = arrets(l, L, rep); if (!X) return;
    const { a: d, z, A } = borner(X), cx = x + w / 2, cy = y + h / 2, P = t => [cx + S * L * (t - .5), cy - C * L * (t - .5)]; T.q(); T.couper(ops(rect(...boite))); peindreDegrade(T, 2, [...P(d), ...P(z)], A, boite, al); T.Q(); return;
  }
  let cx = w / 2, cy = h / 2, forme = "", rx, ry; if (!/^(rgb|color|#|[a-z]+\s+\d|transparent)/.test(tete) || / at |circle|ellipse|side|corner/.test(tete)) { l.shift(); const [f, pos] = tete.split(/\s*\bat\s+/); forme = f || ""; if (pos) { const p = morceaux(pos, " "), q = (v, b) => ({ left: 0, top: 0, center: b / 2, right: b, bottom: b })[v] ?? (/%/.test(v) ? val(v, b) : val(v, b)); cx = q(p[0], w); cy = q(p[1] ?? "center", h); } }
  const dim = forme.match(/[\d.]+(px|%)/g), rond = /circle/.test(forme) || dim?.length === 1, gx = [cx, w - cx].map(Math.abs), gy = [cy, h - cy].map(Math.abs), pres = /closest/.test(forme), k = pres ? Math.min : Math.max;
  if (dim) { rx = val(dim[0], w); ry = val(dim[1] || dim[0], h); } else if (/side/.test(forme)) { rx = k(...gx); ry = k(...gy); if (rond) rx = ry = k(rx, ry); } else { rx = k(...gx); ry = k(...gy); if (rond) rx = ry = Math.hypot(rx, ry); else { rx *= Math.SQRT2; ry *= Math.SQRT2; } }
  const X = arrets(l, rx, rep); if (!X || !(rx > 0) || !(ry > 0)) return; const { z, A } = borner(X.map(a => ({ ...a, p: Math.max(0, a.p) })));
  T.q(); T.couper(ops(rect(...boite))); peindreDegrade(T, 3, [0, 0, 0, 0, 0, z], A, boite, al, [rx, 0, 0, ry, x + cx, y + cy]); T.Q();
}

/* ---------- Boîtes : fonds, bordures, ombres ---------- */
function rayons(cs, w, h) {
  const r = ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map(k => { const [a, b = a] = cs[`border${k}Radius`].split(" "); return [val(a, w), val(b, h)]; });
  const f = Math.min(1, w / (r[0][0] + r[1][0] || 1e-9), w / (r[2][0] + r[3][0] || 1e-9), h / (r[0][1] + r[3][1] || 1e-9), h / (r[1][1] + r[2][1] || 1e-9)); return r.map(c => c.map(v => Math.max(0, v * f)));
}
const reduire = (r, [h, d, b, g]) => [[r[0][0] - g, r[0][1] - h], [r[1][0] - d, r[1][1] - h], [r[2][0] - d, r[2][1] - b], [r[3][0] - g, r[3][1] - b]].map(c => c[0] > 0 && c[1] > 0 ? c : [0, 0]);
const cotes = cs => ["Top", "Right", "Bottom", "Left"].map(k => ({ w: px(cs[`border${k}Width`]), s: cs[`border${k}Style`], c: cs[`border${k}Color`] }));
function ligne(T, x0, y0, x1, y1, w, style, c, al) {
  const L = Math.hypot(x1 - x0, y1 - y0); if (L < .05) return; let tirets = [], bout = 0;
  if (style === "dashed") { const d = w >= 3 ? 2 * w : 3 * w, g = w >= 3 ? w : 2 * w, n = Math.max(1, Math.round((L + g) / (d + g))); tirets = n > 1 ? [d, Math.max(.1, (L - n * d) / (n - 1))] : []; }
  if (style === "dotted") { if (w >= 3) { const n = Math.max(1, Math.round((L - w) / (2 * w))); bout = 1; tirets = [0, (L - w) / n]; const k = w / 2 / L, a = (x1 - x0) * k, b = (y1 - y0) * k; x0 += a; x1 -= a; y0 += b; y1 -= b; } else { const n = Math.max(1, Math.round((L / w + 1) / 2)); tirets = n > 1 ? [w, Math.max(.1, (L - n * w) / (n - 1))] : []; } }
  T.tracer(ops([["M", x0, y0], ["L", x1, y1]]), c, w, al, { tirets, bout });
}
function bordures(T, B, [x, y, w, h], R, al, fusion) {
  const V = B.map(b => b.s === "none" || b.s === "hidden" || !b.w ? null : { ...b, k: couleur(b.c) }); if (!V.some(b => b && b.k[3])) return;
  const X = x + w, Y = y + h, W = B.map((b, i) => V[i] ? b.w : 0), plein = b => !/dashed|dotted/.test(b.s);
  if (fusion) { const S = [[x, y, X, y], [X, y, X, Y], [x, Y, X, Y], [x, y, x, Y]]; V.forEach((b, i) => { if (b) if (plein(b)) { const [a, c, d, e] = S[i], k = b.w / 2; T.remplir(ops(i % 2 ? rect(a - k, c - k, b.w, e - c + b.w) : rect(a - k, c - k, d - a + b.w, b.w)), b.k, al); } else ligne(T, ...S[i], b.w, b.s, b.k, al); }); return; }
  const rond = R.some(r => r[0]), egal = V.every(b => b && b.w === V[0]?.w && b.s === V[0].s && b.c === V[0].c), dedans = () => arrondi(x + W[3], y + W[0], w - W[1] - W[3], h - W[0] - W[2], reduire(R, W));
  if (egal && plein(V[0])) { T.remplir(ops(arrondi(x, y, w, h, R)) + ops(dedans()), V[0].k, al, true); return; }
  if (egal && rond) { const k = V[0].w / 2, u = V[0].w; T.tracer(ops(arrondi(x + k, y + k, w - u, h - u, reduire(R, [k, k, k, k]))), V[0].k, u, al, V[0].s === "dotted" ? { tirets: [0, 2 * u], bout: 1 } : { tirets: [2 * u, 1.5 * u] }); return; }
  if (rond) { T.q(); T.couper(ops(arrondi(x, y, w, h, R)) + ops(dedans()), true); }
  const k = rond ? Math.max(1, ...R.flat()) / Math.max(1e-3, Math.min(...W.filter(Boolean))) + 1 : 1, [t, r, b, g] = W.map(v => v * k);
  const P = [[["M", x, y], ["L", X, y], ["L", X - r, y + t], ["L", x + g, y + t], ["Z"]], [["M", X, y], ["L", X, Y], ["L", X - r, Y - b], ["L", X - r, y + t], ["Z"]], [["M", X, Y], ["L", x, Y], ["L", x + g, Y - b], ["L", X - r, Y - b], ["Z"]], [["M", x, Y], ["L", x, y], ["L", x + g, y + t], ["L", x + g, Y - b], ["Z"]]];
  const M = [[x, y + W[0] / 2, X, y + W[0] / 2], [X - W[1] / 2, y, X - W[1] / 2, Y], [x, Y - W[2] / 2, X, Y - W[2] / 2], [x + W[3] / 2, y, x + W[3] / 2, Y]];
  V.forEach((c, i) => { if (c) if (plein(c)) T.remplir(ops(P[i]), c.k, al); else ligne(T, ...M[i], c.w, c.s, c.k, al); });
  if (rond) T.Q();
}
const ombres = s => s === "none" ? [] : morceaux(s).map(o => { const m = morceaux(o, " "), n = m.filter(v => /^-?[\d.]+(px)?$/.test(v)).map(px); return { c: couleur(m.filter(v => v !== "inset" && !/^-?[\d.]+(px)?$/.test(v)).join(" ")), x: n[0] || 0, y: n[1] || 0, flou: n[2] || 0, e: n[3] || 0, dedans: m.includes("inset") }; }).reverse();
const elargir = (r, e) => r.map(c => c[0] ? [Math.max(0, c[0] + e), Math.max(0, c[1] + e)] : c);
function ombrer(T, l, [x, y, w, h], R, W, al, dedans) {
  for (const o of l) if (o.dedans === dedans && o.c[3]) {
    T.q();
    if (dedans) {
      const a = [x + W[3], y + W[0], w - W[1] - W[3], h - W[0] - W[2]], r = reduire(R, W); T.couper(ops(arrondi(...a, r)));
      const n = o.flou ? 8 : 1; for (let i = 0; i < n; i++) { const e = o.e + (n > 1 ? o.flou * (i + .5) / n - o.flou / 2 : 0); T.remplir(ops(rect(a[0] - 200, a[1] - 200, a[2] + 400, a[3] + 400)) + ops(arrondi(a[0] + o.x + e, a[1] + o.y + e, Math.max(0, a[2] - 2 * e), Math.max(0, a[3] - 2 * e), elargir(r, -e))), o.c, al / n, true); }
    } else {
      T.couper(ops(rect(x - 2000, y - 2000, w + 4000, h + 4000)) + ops(arrondi(x, y, w, h, R)), true);
      const n = o.flou ? 12 : 1; for (let i = 0; i < n; i++) { const e = o.e + (n > 1 ? o.flou * (i + .5) / n * 1.6 - o.flou * .8 : 0), a = [x + o.x - e, y + o.y - e, w + 2 * e, h + 2 * e]; if (a[2] > 0 && a[3] > 0) T.remplir(ops(arrondi(...a, elargir(R, e).map(c => c[0] || !o.flou ? c : [Math.max(0, e + o.flou / 2), Math.max(0, e + o.flou / 2)]))), o.c, al / n); }
    }
    T.Q();
  }
}
/* motif répété : les tuiles opaques débordent un peu, sans couture visible entre elles */
export function repeter(T, nom, m, w, h, [x0, y0, x1, y1]) {
  const i0 = Math.floor(x0 / w + 1e-6), i1 = Math.ceil(x1 / w - 1e-6), j0 = Math.floor(y0 / h + 1e-6), j1 = Math.ceil(y1 / h - 1e-6); if ((i1 - i0) * (j1 - j0) > 20000) return; const d = T.nom(nom) + " Do\n";
  T.q(); T.cm(m); for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) T.o.push(i === i0 ? (j === j0 ? `1 0 0 1 ${nb(i * w)} ${nb(j * h)} cm\n` : `1 0 0 1 ${nb((i0 - i1 + 1) * w)} ${nb(h)} cm\n`) + d : `1 0 0 1 ${nb(w)} 0 cm\n` + d); T.Q();
}
function fondImage(D, T, cs, boite, W, P, R, al) {
  const im = morceaux(cs.backgroundImage), T_ = k => morceaux(cs[k]), tl = T_("backgroundSize"), po = T_("backgroundPosition"), re = T_("backgroundRepeat"), or = T_("backgroundOrigin"), cl = T_("backgroundClip"), [x, y, w, h] = boite, dans = t => t === "border-box" ? [boite, R] : t === "content-box" ? [[x + W[3] + P[3], y + W[0] + P[0], w - W[1] - W[3] - P[1] - P[3], h - W[0] - W[2] - P[0] - P[2]], reduire(R, W.map((v, i) => v + P[i]))] : [[x + W[3], y + W[0], w - W[1] - W[3], h - W[0] - W[2]], reduire(R, W)];
  for (let i = im.length - 1; i >= 0; i--) {
    const s = im[i]; if (s === "none") continue;
    const [[ox, oy, ow, oh]] = dans(or[i % or.length]), [cb, cr] = dans(cl[i % cl.length]), u = lireAdresse(s), svg = u && estSvg(u) ? D.une("V" + u, () => svgDepuisTexte(svgDe(u))) : null, img = u && !svg ? D.images.get(new URL(u, document.baseURI).href) : null; if (u && !svg && !img?.l) continue;
    let nw = svg?.l || img?.l || 0, nh = svg?.h || img?.h || 0, [a, b = "auto"] = tl[i % tl.length].split(/\s+(?![^(]*\))/), tw, th;
    if (a === "cover" || a === "contain") { const k = nw && nh ? (a === "cover" ? Math.max : Math.min)(ow / nw, oh / nh) : 0; tw = k ? nw * k : ow; th = k ? nh * k : oh; }
    else { tw = a === "auto" ? null : val(a, ow); th = b === "auto" ? null : val(b, oh); if (tw === null && th === null) { tw = nw || ow; th = nh || oh; } else if (tw === null) tw = nh ? th * nw / nh : ow; else if (th === null) th = nw ? tw * nh / nw : oh; }
    if (!(tw > .01) || !(th > .01)) continue;
    const [pa, pb = "50%"] = po[i % po.length].split(/\s+(?![^(]*\))/), plc = (p, e, t) => /%/.test(p) ? [...p.matchAll(/([-+]?\s*[\d.]+)(px|%)/g)].reduce((v, m) => v + parseFloat(m[1].replace(/\s/g, "")) * (m[2] === "%" ? (e - t) / 100 : 1), 0) : val(p, e), px0 = ox + plc(pa, ow, tw), py0 = oy + plc(pb, oh, th), r = re[i % re.length], [rx, ry = rx] = r === "repeat-x" ? ["repeat", "no-repeat"] : r === "repeat-y" ? ["no-repeat", "repeat"] : r.split(" ");
    T.q(); T.couper(ops(arrondi(...cb, cr)));
    const x0 = rx === "no-repeat" ? 0 : (cb[0] - px0) / tw, x1 = rx === "no-repeat" ? 1 : (cb[0] + cb[2] - px0) / tw, y0 = ry === "no-repeat" ? 0 : (cb[1] - py0) / th, y1 = ry === "no-repeat" ? 1 : (cb[1] + cb[3] - py0) / th;
    if (svg) {
      const seule = rx === "no-repeat" && ry === "no-repeat", nom = D.une(`T${u}|${tw}|${th}|${seule}`, () => { const G = new Toile(D); dessinerSvg(G, svg.el, [0, 0, tw, th], 1, seule); const e = G.transparent || seule ? 0 : Math.min(2, tw / 4); return D.forme(G, [-e, -e, tw + 2 * e, th + 2 * e]); });
      T.alpha(al); repeter(T, nom, [1, 0, 0, 1, px0, py0], tw, th, [x0 * tw, y0 * th, x1 * tw, y1 * th]);
    } else for (let j = Math.floor(y0 + 1e-6); j < y1 - 1e-6 && j < y0 + 400; j++) for (let k = Math.floor(x0 + 1e-6); k < x1 - 1e-6 && k < x0 + 400; k++) { const X = px0 + k * tw, Y = py0 + j * th; if (img) { T.alpha(al); poserImage(D, T, u, img, X, Y, tw, th); } else degrade(T, s, X, Y, tw, th, al); }
    T.Q();
  }
}

/* ---------- Pseudo-éléments : remplacés un instant par de vrais éléments, pour les mesurer ---------- */
const COPIES = "display position top right bottom left width height min-width min-height max-width max-height box-sizing margin-top margin-right margin-bottom margin-left padding-top padding-right padding-bottom padding-left border-top-width border-right-width border-bottom-width border-left-width border-top-style border-right-style border-bottom-style border-left-style border-top-color border-right-color border-bottom-color border-left-color border-top-left-radius border-top-right-radius border-bottom-right-radius border-bottom-left-radius background-color background-image background-size background-position background-repeat background-origin background-clip color font-family font-size font-weight font-style font-variant-numeric font-feature-settings line-height letter-spacing word-spacing text-align text-transform text-indent white-space vertical-align text-decoration-line text-decoration-color text-decoration-style text-decoration-thickness text-underline-offset flex-grow flex-shrink flex-basis align-self justify-self order grid-column-start grid-column-end grid-row-start grid-row-end z-index opacity transform transform-origin translate rotate scale box-shadow overflow-x overflow-y float clear visibility columns align-items justify-content gap object-fit clip-path writing-mode".split(" ");
const STYLE = `${"[data-pdf-av]".repeat(6)}::before,${"[data-pdf-ap]".repeat(6)}::after{content:none!important;display:none!important}`;
/* valeurs des compteurs CSS, dans l'ordre du document */
function compteurs(pg) {
  const V = new Map(), l = new Map(), lire = (s, f) => { if (s && s !== "none") for (const m of s.matchAll(/([\w-]+)(?:\s+(-?\d+))?/g)) f(m[1], m[2]); };
  for (const e of pg.querySelectorAll("*")) { const c = getComputedStyle(e); lire(c.counterReset, (n, v) => V.set(n, +(v || 0))); lire(c.counterIncrement, (n, v) => n !== "list-item" && V.set(n, (V.get(n) || 0) + +(v ?? 1))); l.set(e, new Map(V)); const b = getComputedStyle(e, "::before"); if (b.content !== "none") { lire(b.counterIncrement, (n, v) => V.set(n, (V.get(n) || 0) + +(v ?? 1))); l.set(e, new Map(V)); } }
  return l;
}
function contenu(s, el, C) {
  let t = ""; for (const m of s.split(/\s+\/\s+(?=")/)[0].matchAll(/"((?:[^"\\]|\\.)*)"|counters?\(\s*([\w-]+)[^)]*\)|attr\(\s*([\w-]+)[^)]*\)/g)) t += m[1] !== undefined ? m[1].replace(/\\([0-9a-f]{1,6})\s?/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/\\(.)/g, "$1") : m[2] ? String((C.v ||= compteurs(C.pg)).get(el)?.get(m[2]) ?? 0) : el.getAttribute(m[3]) || ""; return t;
}
function materialiser(pg, elements) {
  const L = [], C = { pg };
  for (const el of elements) {
    if (el.namespaceURI !== "http://www.w3.org/1999/xhtml" || /^(IMG|BR|HR|INPUT|TEXTAREA|SELECT|CANVAS|VIDEO|IFRAME|STYLE|SCRIPT)$/.test(el.tagName)) continue;
    for (const q of ["::before", "::after"]) {
      const cs = getComputedStyle(el, q), c = cs.content; if (!c || c === "none" || c === "normal" || cs.display === "none") continue;
      const n = document.createElement("atlas-pdf"); let css = "list-style:none;animation:none;transition:none;"; for (const p of COPIES) { const v = cs.getPropertyValue(p); if (v) css += `${p}:${v};`; }
      n.style.cssText = css; n.textContent = contenu(c, el, C); L.push({ el, n, av: q === "::before", temoin: [...el.children].find(e => e.tagName !== "ATLAS-PDF") });
    }
  }
  if (!L.length) return () => {};
  for (const x of L) if (x.temoin) x.r = x.temoin.getBoundingClientRect();
  for (const x of L) { x.el.setAttribute(x.av ? "data-pdf-av" : "data-pdf-ap", ""); if (x.av) x.el.prepend(x.n); else x.el.append(x.n); }
  const oter = x => { x.n.remove(); x.el.removeAttribute(x.av ? "data-pdf-av" : "data-pdf-ap"); };
  /* un sélecteur :first-child peut réagir au nouvel élément : la mise en page d'origine prime */
  const F = L.filter(x => { if (!x.temoin) return false; const r = x.temoin.getBoundingClientRect(); return Math.abs(r.top - x.r.top) + Math.abs(r.left - x.r.left) > .6; }); F.forEach(oter); if (F.length) console.warn("PDF : pseudo-élément laissé de côté", F.map(x => x.el.className || x.el.tagName));
  const reste = L.filter(x => !F.includes(x)); return () => reste.forEach(oter);
}

/* ---------- Texte ---------- */
export const chiffres = cs => { const v = `${cs.fontVariantNumeric || ""} ${cs.fontVariant || ""}`, f = cs.fontFeatureSettings || ""; return { lnum: /lining-nums/.test(v) || /"lnum"(?! 0)/.test(f), tnum: /tabular-nums/.test(v) || /"tnum"(?! 0)/.test(f), kern: cs.fontKerning !== "none", liga: !px(cs.letterSpacing) && !/no-common|none/.test(cs.fontVariantLigatures || "") }; };
const casse = (s, t) => t === "uppercase" ? s.toUpperCase() : t === "lowercase" ? s.toLowerCase() : t === "capitalize" ? s.replace(/(^|[\s\u00a0(«"'’-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()) : s;
/* une ligne de texte : x, y = début de la ligne de base (repère local, m vers la page) ; W = largeur mesurée à l'écran */
export function ecrire(T, s, { police, corps, x, y, W, ls = 0, c, al = 1, op, incline, m = ID, justifie, contour, cs }) {
  const D = T.D; s = s.normalize("NFC").replace(VIDES, ""); if (!s) return;
  const inconnus = [...s].filter(u => !police.a(u.codePointAt(0)));
  if (inconnus.length) {   // écriture absente des polices : dessinée par le navigateur, en image, avec le texte caché dessous
    const k = 4, g = document.createElement("canvas").getContext("2d"), f = `${cs.fontStyle} ${cs.fontWeight} ${corps * k}px ${cs.fontFamily}`; g.font = f; const w = Math.max(1, W ?? g.measureText(s).width / k), L = Math.ceil((w + corps) * k), H = Math.ceil(corps * 1.8 * k); g.canvas.width = L; g.canvas.height = H; g.font = f; g.fillStyle = `rgb(${c.slice(0, 3).map(v => Math.round(v * 255))})`; g.fillText(s, corps * k / 2, corps * 1.3 * k);
    const n = D.points(`t|${f}|${c}|${s}`, g.canvas, L, H); T.q(); T.alpha(c[3] * al); T.cm(mul(m, [L / k, 0, 0, -H / k, x - corps / 2, y + corps * .5])); T.op(T.nom(n) + " Do"); T.Q();
    const u = [...s]; T.poser("Tf", `${T.nom(D.fonte(police))} ${nb(corps)} Tf`); T.poser("Tc", "0 Tc"); T.poser("Tz", nb(200 * w / u.length / corps) + " Tz"); T.op(`BT 3 Tr ${mul(m, [1, 0, 0, -1, x, y]).map(nf).join(" ")} Tm <${u.map(v => police.fantome(v).toString(16).padStart(4, "0")).join("")}> Tj 0 Tr ET`); return;
  }
  const G = police.composer(s, op); if (!G.length) return;
  let N = 0, E = 0; for (const g of G) { N += (g.l + g.k) * corps + ls; if (g.e) E++; }
  let tc = ls, te = 0, tz = 100; const d = W === undefined ? 0 : W - N;
  if (Math.abs(d) > .02) { if (justifie && E && d > 0) te = d / E; else if (Math.abs(d) < .12 * N) tc += d / G.length; else tz = Math.max(40, Math.min(160, 100 * W / N)); }
  let t = "[<"; for (const g of G) { police.marquer(g.g, g.u); t += g.g.toString(16).padStart(4, "0"); const a = Math.round(-(g.k + g.l - police.chasse[g.g] / police.em + (g.e ? te / corps : 0)) * 1e4) / 10; if (a && g !== G.at(-1)) t += `>${a}<`; } t += ">]TJ";
  T.poser("Tf", `${T.nom(contour?.seul ? D.muette(police) : D.fonte(police))} ${nb(corps)} Tf`); T.poser("Tc", nf(tc) + " Tc"); T.poser("Tz", nb(tz) + " Tz");
  const M = mul(m, [1, 0, incline ? .25 : 0, -1, x, y]).map(nf).join(" ") + " Tm";
  if (contour) { T.trait(contour.c); T.alpha(contour.c[3] * al); T.epaisseur(contour.w); T.tirets([]); T.bouts(contour.bout, contour.joint); T.op(`BT 1 Tr ${M} ${t} 0 Tr ET`); }
  if (c[3] * al < .002) return; T.plein(c); T.alpha(c[3] * al); T.op(`BT ${M} ${t} ET`);
}

/* ---------- Parcours d'une page ---------- */
class Page {
  constructor(D, pg, n, hote) { this.D = D; this.pg = pg; this.n = n; this.hote = hote; const r = pg.getBoundingClientRect(); this.x = r.left + pg.clientLeft; this.y = r.top + pg.clientTop; this.T = new Toile(D); this.liens = []; this.signets = []; this.r = document.createRange(); this.T.cm([LARG / 794, 0, 0, -HAUT / 1123, 0, HAUT]); }
  boite(r) { return [r.left - this.x, r.top - this.y, r.width, r.height]; }
  dessiner() { this.contexte(this.pg, getComputedStyle(this.pg), 1, true); }
  /* un contexte d'empilement : fond, calques négatifs, contenu, puis éléments positionnés */
  contexte(el, cs, al, racine) {
    const c = { al, plus: [], coupes: [], deco: [], racine: el }; if (racine) this.fond(el, cs, al, true); else this.fond(el, cs, al);
    const ici = this.T.o.length; this.contenu(el, cs, c);
    const vider = l => { for (const x of l) { this.T.q(); for (const k of x.coupes) this.T.couper(k.chemin); this.element(x.el, getComputedStyle(x.el), { ...c, coupes: [], deco: [] }, true); this.T.Q(); } };
    /* les éléments positionnés peuvent en révéler d'autres */
    const neg = c.plus.filter(x => x.z < 0).sort((a, b) => a.z - b.z); if (neg.length) { const T = this.T, G = this.T = new Toile(this.D); vider(neg); G.res.forEach(n => T.res.add(n)); T.o.splice(ici, 0, "q\n", ...G.o, "Q\n"); this.T = T; }
    vider(c.plus.filter(x => x.z >= 0).map((x, i) => ({ ...x, i })).sort((a, b) => a.z - b.z || a.i - b.i));
  }
  element(el, cs, c, sorti) {
    if (cs.display === "none") return; const t = el.tagName;
    if (t === "STYLE" || t === "SCRIPT" || t === "TEMPLATE" || t === "NOSCRIPT" || t === "SELECT" || t === "TEXTAREA" || t === "INPUT") return;
    if (cs.display === "contents") return this.contenu(el, cs, c);
    const op = +cs.opacity, tr = cs.transform !== "none" || (cs.rotate && cs.rotate !== "none") || (cs.scale && cs.scale !== "none"), pose = cs.position !== "static"; if (op < .003) return;
    if (!sorti && (pose || op < 1 || tr || cs.translate !== "none" && cs.translate || cs.zIndex !== "auto")) { const abs = /absolute|fixed/.test(cs.position), pb = abs && el.offsetParent; c.plus.push({ el, z: cs.zIndex === "auto" ? 0 : +cs.zIndex, coupes: abs ? c.coupes.filter(k => !pb || k.el === pb || k.el.contains(pb)) : [...c.coupes] }); return; }
    if (cs.clipPath && /inset\((50|100)%/.test(cs.clipPath) || cs.clip === "rect(0px, 0px, 0px, 0px)") return;
    if (tr) { const m = this.matrice(cs); if (m) return this.tourner(el, m, c, op); }
    const dessin = al => { if (t === "svg" || t === "SVG") { this.fond(el, cs, al); this.svg(el, cs, al); } else if (sorti) this.contexte(el, cs, al); else { this.fond(el, cs, al); this.contenu(el, cs, { ...c, al }); } };
    if (op < 1 && (el.childElementCount > 0 || couleur(cs.backgroundColor)[3] || cs.backgroundImage !== "none") && t !== "IMG") { const T = this.T; T.groupe([0, 0, 794, 1123], op * c.al, G => { this.T = G; dessin(1); }); this.T = T; } else dessin(c.al * op);
  }
  /* rotation et échelle : l'élément est mesuré droit, puis dessiné dans le repère tourné */
  matrice(cs) { let m = new DOMMatrix(); if (cs.rotate && cs.rotate !== "none") m = m.rotate(parseFloat(cs.rotate.match(/-?[\d.]+(?=deg)/)?.[0] ?? 0)); if (cs.scale && cs.scale !== "none") { const [a, b = a] = cs.scale.split(" ").map(Number); m = m.scale(a, b); } if (cs.transform !== "none") m = m.multiply(new DOMMatrix(cs.transform)); return Math.abs(m.a - 1) + Math.abs(m.b) + Math.abs(m.c) + Math.abs(m.d - 1) < 1e-4 ? null : [m.a, m.b, m.c, m.d, m.e, m.f]; }
  tourner(el, m, c, op) {
    const s = el.style, attr = el.getAttribute("style"), av = ["transform", "rotate", "scale", "transition"]; for (const k of av) s.setProperty(k, "none", "important");
    const cs = getComputedStyle(el), [ox, oy] = cs.transformOrigin.split(" ").map(px), r = el.getBoundingClientRect(), X = r.left - this.x + ox, Y = r.top - this.y + oy; this.T.q(); this.T.cm(mul(mul([1, 0, 0, 1, X, Y], m), [1, 0, 0, 1, -X, -Y])); this.element(el, cs, c, true); this.T.Q();
    if (attr === null) el.removeAttribute("style"); else el.setAttribute("style", attr);
  }
  fond(el, cs, al, racine) {
    const B = cotes(cs), W = B.map(b => b.s === "none" ? 0 : b.w), bord = !racine && W.some(Boolean), c = couleur(cs.backgroundColor), im = cs.backgroundImage !== "none", om = !racine && cs.boxShadow !== "none";
    const lien = el.tagName === "A" && el.getAttribute("href"), signet = el.dataset?.signet, inline = cs.display === "inline";
    if (cs.visibility === "hidden" || !(bord || c[3] || im || om || lien || signet)) return;
    const fr = el.getClientRects(), l = racine ? [[0, 0, 794, 1123]] : inline || fr.length > 1 ? [...fr].map(r => this.boite(r)) : [this.boite(el.getBoundingClientRect())];
    if (lien) this.liens.push({ h: lien, url: el.href, l: l.filter(b => b[2] > .5 && b[3] > .5) });
    if (signet && l[0]) this.signets.push({ el, niveau: +signet || 1, y: l[0][1] });
    if (!(bord || c[3] || im || om)) return;
    const fusion = cs.borderCollapse === "collapse" && /^table/.test(cs.display) && cs.display !== "table-caption", O = om ? ombres(cs.boxShadow) : [], P = im ? ["Top", "Right", "Bottom", "Left"].map(k => px(cs["padding" + k])) : null;
    if (!fusion && cs.borderCollapse !== "collapse" && /^table-(row|header|footer|column)/.test(cs.display)) W.fill(0);
    for (const b of l) {
      if (!(b[2] > 0) || !(b[3] > 0)) { if (bord && (b[2] > 0 || b[3] > 0)) bordures(this.T, B, b, [[0, 0], [0, 0], [0, 0], [0, 0]], al, false); continue; }
      const R = racine || fusion ? [[0, 0], [0, 0], [0, 0], [0, 0]] : rayons(cs, b[2], b[3]), w = fusion ? [0, 0, 0, 0] : W;
      if (O.length) ombrer(this.T, O, b, R, w, al, false);
      if (c[3] && !/text/.test(cs.backgroundClip)) { const d = /^padding/.test(cs.backgroundClip) ? w : null; this.T.remplir(ops(d ? arrondi(b[0] + d[3], b[1] + d[0], b[2] - d[1] - d[3], b[3] - d[0] - d[2], reduire(R, d)) : arrondi(...b, R)), c, al); }
      if (im) fondImage(this.D, this.T, cs, b, w, P, R, al);
      if (O.length) ombrer(this.T, O, b, R, w, al, true);
      if (bord && (fusion || W.some(Boolean))) bordures(this.T, B, b, R, al, fusion);
    }
  }
  interieur(el, cs) { const b = this.boite(el.getBoundingClientRect()), W = cotes(cs).map(v => v.s === "none" ? 0 : v.w); return { b, W, d: [b[0] + W[3], b[1] + W[0], b[2] - W[1] - W[3], b[3] - W[0] - W[2]] }; }
  contenu(el, cs, c) {
    const t = el.tagName; if (t === "IMG") return this.image(el, cs, c.al);
    if (t === "CANVAS") { if (el.width && el.height && cs.visibility !== "hidden") { const { d } = this.interieur(el, cs); this.T.alpha(c.al); poserImage(this.D, this.T, "cv" + this.n + "|" + this.D.n, { source: el, l: el.width, h: el.height }, ...d); } return; }
    let deco = c.deco; const ligneD = cs.textDecorationLine || "none"; if (/inline-|table|flex|grid/.test(cs.display) || cs.position === "absolute" || cs.float !== "none") deco = []; if (ligneD !== "none") deco = [...deco, { l: ligneD, c: couleur(cs.textDecorationColor), e: cs.textDecorationThickness, o: cs.textUnderlineOffset, s: cs.textDecorationStyle, corps: px(cs.fontSize) }];
    const coupe = c.racine !== this.pg || el !== this.pg ? (cs.overflowX !== "visible" || cs.overflowY !== "visible") && cs.display !== "inline" : false; let cc = { ...c, deco };
    if (coupe) { const { b, W, d } = this.interieur(el, cs); if (d[2] < 1.5 || d[3] < 1.5) return; const chemin = ops(arrondi(...d, reduire(rayons(cs, b[2], b[3]), W))); cc.coupes = [...c.coupes, { el, chemin }]; this.T.q(); this.T.couper(chemin); }
    if (cs.display === "list-item" && cs.listStyleType !== "none" && cs.visibility !== "hidden") this.puce(el, cs, cc.al);
    for (const n of el.childNodes) { if (n.nodeType === 3) { if (cs.visibility !== "hidden") this.texte(n, el, cs, cc); } else if (n.nodeType === 1) this.element(n, getComputedStyle(n), cc); }
    if (coupe) this.T.Q();
  }
  image(el, cs, al) {
    if (cs.visibility === "hidden") return; const u = el.dataset.impression ? new URL(el.dataset.impression, document.baseURI).href : el.currentSrc || el.src, i = this.D.images.get(u) || this.D.images.get(el.currentSrc || el.src); if (!i?.l) return;
    const { b, W } = this.interieur(el, cs), P = ["Top", "Right", "Bottom", "Left"].map((k, j) => px(cs["padding" + k]) + W[j]), x = b[0] + P[3], y = b[1] + P[0], w = b[2] - P[1] - P[3], h = b[3] - P[0] - P[2]; if (!(w > 0) || !(h > 0)) return;
    const f = cs.objectFit, k = f === "cover" ? Math.max(w / i.l, h / i.h) : f === "contain" ? Math.min(w / i.l, h / i.h) : f === "none" ? 1 : f === "scale-down" ? Math.min(1, w / i.l, h / i.h) : 0, iw = k ? i.l * k : w, ih = k ? i.h * k : h, [pa, pb = "50%"] = cs.objectPosition.split(/\s+(?![^(]*\))/), plc = (p, e, t) => /%/.test(p) ? parseFloat(p) / 100 * (e - t) : px(p);
    this.T.q(); this.T.couper(ops(arrondi(x, y, w, h, reduire(rayons(cs, b[2], b[3]), P)))); this.T.alpha(al); poserImage(this.D, this.T, i.jpeg ? u : u + "|", i, x + plc(pa, w, iw), y + plc(pb, h, ih), iw, ih); this.T.Q();
  }
  svg(el, cs, al) { if (cs.visibility === "hidden") return; const { b, W } = this.interieur(el, cs), P = ["Top", "Right", "Bottom", "Left"].map((k, j) => px(cs["padding" + k]) + W[j]), r = [b[0] + P[3], b[1] + P[0], b[2] - P[1] - P[3], b[3] - P[0] - P[2]]; if (r[2] > 0 && r[3] > 0) dessinerSvg(this.T, el, r, al, cs.overflowX !== "visible"); }

  /* hauteur de la ligne de base sous le haut du texte, mesurée une fois par police, corps et caractères de secours */
  montee(cs, s = "") {
    const autres = [...new Set(s)].filter(c => !duSite(c.codePointAt(0))).sort().join(""), k = `${cs.fontFamily}|${cs.fontSize}|${cs.fontWeight}|${cs.fontStyle}|${autres}`, A = this.D.asc; let v = A.get(k); if (v) return v;
    const d = document.createElement("div"); d.style.cssText = "position:absolute;left:0;top:0;white-space:nowrap;line-height:normal;padding:4px"; for (const p of ["font-family", "font-size", "font-weight", "font-style"]) d.style.setProperty(p, cs.getPropertyValue(p));
    const t = document.createTextNode("x" + autres), i = document.createElement("i"); i.style.cssText = "display:inline-block;width:0;height:0"; d.append(t, i); this.hote.append(d); const r = document.createRange(); r.selectNodeContents(t); const a = r.getBoundingClientRect(); v = { a: i.getBoundingClientRect().bottom - a.top, h: a.height }; d.remove(); A.set(k, v); return v;
  }
  /* lignes d'un nœud de texte → [{ a, b (bornes), r (rectangle) }] */
  lignes(n) {
    const s = n.data, r = this.r, L = s.length; let a = 0, z = L; while (a < z && /[ \t\n\r\f]/.test(s[a])) a++; while (z > a && /[ \t\n\r\f]/.test(s[z - 1])) z--; if (a === z) return [];
    const mesure = (i, j) => { r.setStart(n, i); r.setEnd(n, j); return [...r.getClientRects()].filter(q => q.width > 0); }, R = [];
    for (const q of mesure(a, z)) { const p = R.at(-1); if (p && Math.abs(p.top - q.top) < 1 && Math.abs(p.right - q.left) < 1) R[R.length - 1] = new DOMRect(p.left, p.top, q.right - p.left, p.height); else R.push(q); }   // le tiret de césure est parfois un rectangle à part
    if (!R.length) return [];
    if (R.length === 1) return [{ a, b: z, r: R[0] }];
    const rang = o => { for (let k = o; k < z; k++) { const q = mesure(k, k + 1).at(-1); if (!q) continue; let m = -1, e = 1e9; R.forEach((x, i) => { const g = Math.abs(x.top - q.top) + Math.abs(x.bottom - q.bottom) + Math.max(0, x.left - q.left - 1) + Math.max(0, q.right - x.right - 1); if (g < e - .01) { e = g; m = i; } }); return m; } return R.length - 1; };
    const l = []; let d = a; for (let k = 1; k <= R.length && d < z; k++) {
      let g = z; if (k < R.length) { let i = d, j = z; while (i < j) { const m = (i + j) >> 1; if (rang(m) >= k) j = m; else i = m + 1; } g = i; }
      let i = d, j = g; while (i < j && /[ \t\n\r\f]/.test(s[i])) i++; while (j > i && /[ \t\n\r\f]/.test(s[j - 1])) j--; if (j > i) { const q = i === d && j === g ? [R[k - 1]] : mesure(i, j); if (q.length) l.push({ a: i, b: j, r: q[0], coupe: g < z && j === g }); } d = g;
    }
    return l;
  }
  texte(n, el, cs, c) {
    if (!/[^ \t\n\r\f]/.test(n.data)) return; const L = this.lignes(n); if (!L.length) return;
    const corps = px(cs.fontSize), col = couleur(cs.color); if (!corps) return;
    const police = this.D.police(cs.fontFamily, cs.fontWeight), op = chiffres(cs), ls = px(cs.letterSpacing), vertical = cs.writingMode !== "horizontal-tb", garde = /^pre/.test(cs.whiteSpace) || /^(preserve|break-spaces)/.test(cs.whiteSpaceCollapse || ""), base = { police, corps, ls, c: col, al: c.al, op, incline: cs.fontStyle !== "normal", cs };
    for (const [q, l] of L.entries()) {
      let s = n.data.slice(l.a, l.b); if (!garde) s = s.replace(BLANC, " "); else s = s.replace(/[\n\r]+/g, ""); s = casse(s, cs.textTransform);
      if (l.coupe && (n.data[l.b - 1] === "\u00ad" || cs.hyphens === "auto" && /\p{L}$/u.test(s) && /^\p{L}/u.test(n.data.slice(l.b)))) l.tiret = true;
      if (cs.textOverflow === "ellipsis" && cs.overflowX !== "visible" && el.scrollWidth > el.clientWidth) {   // texte trop long : coupé comme à l'écran, avec ses points de suspension
        const lim = el.getBoundingClientRect().right - px(cs.borderRightWidth) - px(cs.paddingRight) - l.r.left - this.chasse(police, "…", corps, op, ls), C = [...s]; let w = this.chasse(police, s, corps, op, ls);
        if (l.r.width > lim) { while (C.length && w > lim) { C.pop(); w = this.chasse(police, C.join(""), corps, op, ls); } s = C.join("") + "…"; l.r = new DOMRect(l.r.left, l.r.top, this.chasse(police, s, corps, op, ls), l.r.height); }
      }
      const M = this.montee(cs, s), h = vertical ? l.r.width : l.r.height, m = Math.abs(h - M.h) < 1.1 ? M.a : M.a + (h - M.h) / 2, r = this.boite(l.r);
      if (vertical) { ecrire(this.T, s, { ...base, x: 0, y: 0, W: r[3], m: [0, 1, -1, 0, r[0] + r[2] - m, r[1]] }); continue; }
      const y = r[1] + m, der = q === L.length - 1;
      if (!q && l.a > 0 && !garde) { this.r.setStart(n, 0); this.r.setEnd(n, l.a); const e = this.r.getBoundingClientRect().width; if (e > .5) ecrire(this.T, " ", { ...base, x: r[0] - e, y }); }
      const morceau = [...s].some(u => !duSite(u.codePointAt(0))) && !garde ? this.morceler(n, l) : null;
      if (morceau) for (const p of morceau) { const t = casse(p.s.replace(BLANC, " "), cs.textTransform); const N = p.secours ? this.naturelle(police, t, corps, op, ls, p.w) : p.w; ecrire(this.T, t, { ...base, x: p.x + (p.secours && police.a(t.codePointAt(0)) ? (p.w - N) / 2 : 0), y, W: p.secours && !police.a(t.codePointAt(0)) ? p.w : p.secours ? N : p.w }); }
      else if (l.tiret) { const N = this.chasse(police, s, corps, op, ls), T2 = this.chasse(police, "-", corps, op, ls), avec = Math.abs(r[2] - N - T2) < Math.abs(r[2] - N); ecrire(this.T, s, { ...base, x: r[0], y, W: avec ? r[2] - T2 : r[2], justifie: cs.textAlign === "justify" }); ecrire(this.T, "-", { ...base, x: r[0] + (avec ? r[2] - T2 : r[2]), y }); }
      else ecrire(this.T, s, { ...base, x: r[0], y, W: r[2], justifie: cs.textAlign === "justify" && !der });
      for (const d of c.deco) this.souligner(d, police, op, s, corps, r[0], y, r[2], c.al);
    }
  }
  chasse(p, s, corps, op, ls) { return p.composer(s.normalize("NFC").replace(VIDES, ""), op).reduce((t, g) => t + (g.l + g.k) * corps + ls, 0); }
  /* un caractère venu d'une police de secours garde sa chasse naturelle, sauf s'il déborderait */
  naturelle(p, s, corps, op, ls, w) { const N = this.chasse(p, s, corps, op, ls); return /^\s+$/.test(s) ? w : Math.min(N, w * 1.05); }
  morceler(n, l) {
    const P = []; for (let i = l.a; i < l.b;) { const u = n.data.codePointAt(i), k = u > 0xffff ? 2 : 1, a = !duSite(u); if (P.length && P.at(-1).secours === a) P.at(-1).b = i + k; else P.push({ a: i, b: i + k, secours: a }); i += k; }
    return P.map(p => { this.r.setStart(n, p.a); this.r.setEnd(n, p.b); const r = this.r.getBoundingClientRect(); return { s: n.data.slice(p.a, p.b), secours: p.secours, x: r.left - this.x, w: r.width }; }).filter(p => p.w > 0);
  }
  souligner(d, police, op, s, corps, x, y, w, al) {
    const e = /px/.test(d.e) ? px(d.e) : Math.max(1, Math.round(d.corps * .05)); if (d.c[3] < .01) return;
    for (const g of d.l.split(" ")) {
      const Y = g === "underline" ? y + (/px/.test(d.o) ? px(d.o) : -police.trait[0] / police.em * d.corps - e / 2) : g === "line-through" ? y - corps * .32 : y - police.haut / police.em * corps * .9; let l = [[x, x + w]];
      if (g === "underline") { const G = police.composer(s, op); let p = x; const k = w / Math.max(1e-6, G.reduce((t, a) => t + a.l + a.k, 0)); for (const a of G) { const j = police.jamb[a.g]; if (j) { const m = [p + j[0] / police.em * k - e, p + j[1] / police.em * k + e]; l = l.flatMap(([u, v]) => m[1] <= u || m[0] >= v ? [[u, v]] : [[u, m[0]], [m[1], v]].filter(z => z[1] - z[0] > .3)); } p += (a.l + a.k) * k; } }
      for (const [a, b] of l) if (/dashed|dotted/.test(d.s)) ligne(this.T, a, Y + e / 2, b, Y + e / 2, e, d.s, d.c, al); else this.T.remplir(ops(rect(a, Y, b - a, e)), d.c, al);
    }
  }
  puce(el, cs, al) {
    const w = document.createTreeWalker(el, 4); let n, l; while (!l && (n = w.nextNode())) if (/[^ \t\n\r\f]/.test(n.data)) l = this.lignes(n)[0]; if (!l) return;
    const pc = getComputedStyle(n.parentElement), y = l.r.top - this.y + this.montee(pc, n.data.slice(l.a, l.b)).a, m = getComputedStyle(el, "::marker"), corps = px(cs.fontSize), c = couleur(m.color || cs.color), r = this.boite(el.getBoundingClientRect()), x = r[0] + px(cs.borderLeftWidth) + px(cs.paddingLeft), t = cs.listStyleType;
    if (/^(disc|circle|square)$/.test(t)) {
      const A = Math.round(this.montee(cs).a), gecko = CSS.supports("-moz-appearance", "none"), k = gecko ? corps * .36 : (Math.floor(A * 2 / 3) + 1) / 2, cx = gecko ? x - corps * .5 - k / 2 : x - Math.floor(A * 2 / 3) - 9 + k / 2, cy = gecko ? y - corps * .345 : y - A + Math.floor(3 * (A - Math.floor(A * 2 / 3)) / 2) + k / 2, R = k / 2, b = [cx - R, cy - R, k, k];
      if (t === "circle") this.T.tracer(ops(arrondi(...b, Array(4).fill([R, R]))), c, 1, al); else this.T.remplir(ops(t === "square" ? rect(...b) : arrondi(...b, Array(4).fill([R, R]))), c, al); return;
    }
    let v; if (/^"/.test(t)) v = t.slice(1, -1); else {
      const p = el.parentElement, s = [...p.children].filter(e => getComputedStyle(e).display === "list-item"), inverse = p.reversed; let k = p.tagName === "OL" ? +(p.getAttribute("start") ?? (inverse ? s.length : 1)) : 1; for (const e of s) { if (e.hasAttribute("value")) k = e.value; if (e === el) break; k += inverse ? -1 : 1; }
      const lettre = k => { let r = ""; while (k > 0) { k--; r = String.fromCharCode(97 + k % 26) + r; k = Math.floor(k / 26); } return r; }, romain = k => [[1000, "m"], [900, "cm"], [500, "d"], [400, "cd"], [100, "c"], [90, "xc"], [50, "l"], [40, "xl"], [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"]].reduce((r, [q, u]) => { while (k >= q) { r += u; k -= q; } return r; }, "");
      v = (/roman/.test(t) ? romain(k) : /alpha|latin/.test(t) ? lettre(k) : t === "decimal-leading-zero" ? String(k).padStart(2, "0") : String(k)) + ". "; if (/^upper/.test(t)) v = v.toUpperCase();
    }
    const ms = m.fontWeight ? m : cs, police = this.D.police(cs.fontFamily, ms.fontWeight || cs.fontWeight), op = chiffres(m.fontVariantNumeric ? m : cs); if (cs.listStylePosition !== "inside") ecrire(this.T, v, { police, corps: px(m.fontSize) || corps, x: x - this.chasse(police, v, px(m.fontSize) || corps, op, 0), y, c, al, op, cs });
  }
}

/* texte d'un titre pour les signets : une espace entre deux morceaux séparés à l'écran */
function intitule(el) {
  const w = document.createTreeWalker(el, 4); let n, t = "", av; while ((n = w.nextNode())) { if (!n.data.trim() || !n.parentElement.getClientRects().length) continue; const r = document.createRange(); r.selectNodeContents(n); const l = r.getClientRects(), a = l[0], z = l[l.length - 1]; if (!a) continue; if (av && (a.left - av.right > 1.5 || Math.abs(a.bottom - av.bottom) > av.height * .6)) t += " "; t += n.data; av = z; }
  return t.replace(/\s+/g, " ").replace(VIDES, "").trim();
}
async function preparerImages(D, elements) {
  const u = new Set(); for (const el of elements) {
    if (el.tagName === "IMG") { if (el.dataset.impression) u.add(new URL(el.dataset.impression, document.baseURI).href); else if (el.currentSrc || el.src) u.add(el.currentSrc || el.src); }
    for (const q of [undefined, "::before", "::after"]) { if (q && !(el instanceof HTMLElement)) continue; const b = getComputedStyle(el, q).backgroundImage; if (b && b.includes("url(")) for (const s of morceaux(b)) { const a = lireAdresse(s); if (a && !estSvg(a)) u.add(new URL(a, document.baseURI).href); } }
  }
  await Promise.all([...u].map(a => chargerImage(D, a)));
  /* photo d'impression absente : l'image affichée la remplace */
  await Promise.all([...elements].filter(e => e.tagName === "IMG" && e.dataset.impression && !D.images.get(new URL(e.dataset.impression, document.baseURI).href)).map(e => chargerImage(D, e.currentSrc || e.src)));
}

/** pages : éléments .pg attachés au document. → Blob application/pdf */
export async function fabriquerPdf(pages, { titre = "", auteur = "", langue = "fr", progres, polices } = {}) {
  const P = [...pages], total = P.length; if (!total) throw Error("Aucune page"); const F = new Fichier(), [police] = await Promise.all([chargerPolices(polices), document.fonts?.ready]), D = new Document(F, police);
  const hote = document.createElement("div"); hote.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;overflow:hidden;visibility:hidden"; hote.setAttribute("aria-hidden", "true"); const style = document.createElement("style"); style.textContent = STYLE; document.head.append(style); document.body.append(hote); D.hote = hote;
  const racine = F.ref(), arbre = F.ref(), pagesF = [], signets = [], liens = [], cibles = new Map();
  try {
    progres?.(0, total);
    for (const [i, pg] of P.entries()) {
      const elements = [pg, ...pg.querySelectorAll("*")]; await preparerImages(D, elements);
      const id = F.ref(), g = new Page(D, pg, i, hote), haut = pg.getBoundingClientRect().top + pg.clientTop;
      for (const e of elements) if (e.id && !cibles.has(e.id)) cibles.set(e.id, { id, y: e.getBoundingClientRect().top - haut });
      const rendre = materialiser(pg, elements.slice(1)); try { g.dessiner(); } finally { rendre(); }
      for (const s of g.signets) signets.push({ t: s.el.dataset.signetTexte || intitule(s.el), n: s.niveau, id, y: s.y }); liens.push({ id, l: g.liens });
      pagesF.push({ id, c: F.flux("", g.T.o.join("")), r: g.T.ressources(), etiquette: pg.dataset.page }); await Promise.all(D.taches.splice(0)); progres?.(i + 1, total); await souffler();
    }
  } finally { style.remove(); hote.remove(); viderAbri(); }
  const Y = y => nb(HAUT - Math.max(0, y) * HAUT / 1123), X = x => nb(x * LARG / 794), dest = c => `[${c.id} 0 R/XYZ 0 ${Y(c.y - 12)} null]`;
  for (const p of pagesF) {
    const A = []; for (const { h, url, l } of liens.find(x => x.id === p.id).l) {
      let cible; if (h.startsWith("#")) { let k = h.slice(1); try { k = decodeURIComponent(k); } catch { /* gardée */ } const c = cibles.get(k); if (!c) continue; cible = `/Dest${dest(c)}`; } else if (/^(https?|mailto):/.test(url)) cible = `/A<</S/URI/URI${adresse(url)}>>`; else continue;
      for (const b of l) A.push(F.poser(`<</Type/Annot/Subtype/Link/Rect[${X(b[0])} ${nb(HAUT - (b[1] + b[3]) * HAUT / 1123)} ${X(b[0] + b[2])} ${nb(HAUT - b[1] * HAUT / 1123)}]/Border[0 0 0]/F 4${cible}>>`));
    }
    F.poser(`<</Type/Page/Parent ${arbre} 0 R/MediaBox[0 0 ${LARG} ${HAUT}]/Resources ${p.r}/Contents ${p.c} 0 R/Group<</S/Transparency/CS/DeviceRGB>>${A.length ? `/Annots[${A.map(a => a + " 0 R").join(" ")}]` : ""}>>`, p.id);
  }
  F.poser(`<</Type/Pages/Count ${total}/Kids[${pagesF.map(p => p.id + " 0 R").join(" ")}]>>`, arbre);
  for (const p of police.toutes) if (p.id) p.inscrire(F, p.id);
  /* signets : deux niveaux */
  let plan = ""; if (signets.length) {
    const r = F.ref(), N = []; for (const s of signets) if (s.n > 1 && N.length) N.at(-1).e.push({ ...s, e: [] }); else N.push({ ...s, e: [] });
    const poser = (l, parent) => { l.forEach(x => { x.id_ = F.ref(); }); l.forEach((x, i) => { if (x.e.length) poser(x.e, x.id_); F.poser(`<</Title${texte(x.t)}/Parent ${parent} 0 R/Dest${dest(x)}${i ? `/Prev ${l[i - 1].id_} 0 R` : ""}${i < l.length - 1 ? `/Next ${l[i + 1].id_} 0 R` : ""}${x.e.length ? `/First ${x.e[0].id_} 0 R/Last ${x.e.at(-1).id_} 0 R/Count -${x.e.length}` : ""}>>`, x.id_); }); };
    poser(N, r); F.poser(`<</Type/Outlines/First ${N[0].id_} 0 R/Last ${N.at(-1).id_} 0 R/Count ${N.length}>>`, r); plan = `/Outlines ${r} 0 R`;
  }
  const d = new Date(), xml = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), iso = d.toISOString().replace(/\.\d+Z/, "Z"), date = `(D:${iso.replace(/[-:TZ]/g, "")}Z)`;
  const xmp = F.flux("/Type/Metadata/Subtype/XML", new TextEncoder().encode(`<?xpacket begin="\ufeff" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xmp="http://ns.adobe.com/xap/1.0/"><dc:title><rdf:Alt><rdf:li xml:lang="x-default">${xml(titre)}</rdf:li></rdf:Alt></dc:title><dc:creator><rdf:Seq><rdf:li>${xml(auteur)}</rdf:li></rdf:Seq></dc:creator><dc:language><rdf:Bag><rdf:li>${xml(langue)}</rdf:li></rdf:Bag></dc:language><xmp:CreateDate>${iso}</xmp:CreateDate><xmp:CreatorTool>L’Atlas</xmp:CreatorTool></rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>`), { pret: true });
  const et = pagesF.every(p => p.etiquette) && pagesF.some((p, i) => +p.etiquette !== i + 1) ? `/PageLabels<</Nums[${pagesF.map((p, i) => `${i}<</P${texte(p.etiquette)}>>`).join("")}]>>` : "";
  F.poser(`<</Type/Catalog/Pages ${arbre} 0 R/Lang${texte(langue)}/Metadata ${xmp} 0 R/ViewerPreferences<</DisplayDocTitle true>>${plan}${et}>>`, racine);
  const info = F.poser(`<</Title${texte(titre)}/Author${texte(auteur)}/Creator${texte("L’Atlas")}/Producer${texte("L’Atlas")}/CreationDate${date}/ModDate${date}>>`);
  return F.finir({ racine, info });
}
