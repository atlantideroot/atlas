/* Géométrie : matrices, chemins SVG, rectangles arrondis. Un chemin est une liste de commandes absolues : ["M",x,y] ["L",x,y] ["C",6 valeurs] ["Z"]. */
import { nb } from "./fichier.js";

export const ID = [1, 0, 0, 1, 0, 0];
/* m puis n : point → n → m */
export const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
export const inv = m => { const d = m[0] * m[3] - m[1] * m[2]; return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d]; };
export const pt = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

const K = .5522847498;
export const rect = (x, y, w, h) => [["M", x, y], ["L", x + w, y], ["L", x + w, y + h], ["L", x, y + h], ["Z"]];
/* r : [[rx, ry] × 4], haut-gauche puis sens horaire */
export function arrondi(x, y, w, h, r) {
  if (!r || r.every(c => c[0] < .05 || c[1] < .05)) return rect(x, y, w, h);
  const [a, b, c, d] = r, X = x + w, Y = y + h, l = [["M", x + a[0], y], ["L", X - b[0], y]];
  if (b[0]) l.push(["C", X - b[0] * (1 - K), y, X, y + b[1] * (1 - K), X, y + b[1]]); l.push(["L", X, Y - c[1]]);
  if (c[0]) l.push(["C", X, Y - c[1] * (1 - K), X - c[0] * (1 - K), Y, X - c[0], Y]); l.push(["L", x + d[0], Y]);
  if (d[0]) l.push(["C", x + d[0] * (1 - K), Y, x, Y - d[1] * (1 - K), x, Y - d[1]]); l.push(["L", x, y + a[1]]);
  if (a[0]) l.push(["C", x, y + a[1] * (1 - K), x + a[0] * (1 - K), y, x + a[0], y]); l.push(["Z"]); return l;
}
export const ellipse = (cx, cy, rx, ry) => arrondi(cx - rx, cy - ry, 2 * rx, 2 * ry, [[rx, ry], [rx, ry], [rx, ry], [rx, ry]]);
export function ops(l, m = ID) {
  let s = "";
  for (const c of l) {
    if (c[0] === "Z") { s += "h\n"; continue; }
    for (let i = 1; i < c.length; i += 2) s += nb(m[0] * c[i] + m[2] * c[i + 1] + m[4]) + " " + nb(m[1] * c[i] + m[3] * c[i + 1] + m[5]) + " ";
    s += c[0] === "M" ? "m\n" : c[0] === "L" ? "l\n" : "c\n";
  }
  return s;
}

const NB = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
function arc(x0, y0, rx, ry, phi, grand, sens, x, y) {
  if (!rx || !ry) return [["L", x, y]]; rx = Math.abs(rx); ry = Math.abs(ry);
  const f = phi * Math.PI / 180, c = Math.cos(f), s = Math.sin(f), dx = (x0 - x) / 2, dy = (y0 - y) / 2, a = c * dx + s * dy, b = -s * dx + c * dy, L = a * a / (rx * rx) + b * b / (ry * ry);
  if (L > 1) { rx *= Math.sqrt(L); ry *= Math.sqrt(L); }
  const d = rx * rx * b * b + ry * ry * a * a, q = d ? (grand === sens ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - d) / d)) : 0, u = q * rx * b / ry, v = -q * ry * a / rx, cx = c * u - s * v + (x0 + x) / 2, cy = s * u + c * v + (y0 + y) / 2;
  const t0 = Math.atan2((b - v) / ry, (a - u) / rx); let dt = Math.atan2((-b - v) / ry, (-a - u) / rx) - t0;
  if (sens && dt < 0) dt += 2 * Math.PI; if (!sens && dt > 0) dt -= 2 * Math.PI;
  const n = Math.max(1, Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-6)), p = dt / n, k = 4 / 3 * Math.tan(p / 4), l = [], P = (X, Y) => [c * rx * X - s * ry * Y + cx, s * rx * X + c * ry * Y + cy];
  for (let i = 0; i < n; i++) { const g = t0 + i * p, h = g + p, C = Math.cos(g), S = Math.sin(g), C2 = Math.cos(h), S2 = Math.sin(h); l.push(["C", ...P(C - k * S, S + k * C), ...P(C2 + k * S2, S2 - k * C2), ...P(C2, S2)]); }
  return l;
}
export function lireChemin(d) {
  const J = d.match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || [], l = [];
  let i = 0, op = "", x = 0, y = 0, mx = 0, my = 0, px = 0, py = 0, avant = "";
  while (i < J.length) {
    if (/[a-zA-Z]/.test(J[i])) op = J[i++]; else if (!op) break;
    const U = op.toUpperCase(), rel = op !== U, n = NB[U]; if (n === undefined) break;
    if (!n) { l.push(["Z"]); x = mx; y = my; avant = U; if (i < J.length && !/[a-zA-Z]/.test(J[i])) break; continue; }
    const v = [];
    if (U === "A") for (let k = 0; k < 7; k++) {   // drapeaux parfois collés : « 01 »
      if ((k === 3 || k === 4) && J[i]?.length > 1 && /^[01]/.test(J[i])) { v.push(+J[i][0]); J[i] = J[i].slice(1); } else v.push(+J[i++]);
    } else for (let k = 0; k < n; k++) v.push(+J[i++]);
    if (v.some(Number.isNaN)) break;
    const X = k => v[k] + (rel ? x : 0), Y = k => v[k] + (rel ? y : 0);
    let nx, ny;
    switch (U) {
      case "M": nx = X(0); ny = Y(1); l.push(["M", nx, ny]); mx = nx; my = ny; op = rel ? "l" : "L"; break;
      case "L": nx = X(0); ny = Y(1); l.push(["L", nx, ny]); break;
      case "H": nx = X(0); ny = y; l.push(["L", nx, ny]); break;
      case "V": nx = x; ny = Y(0); l.push(["L", nx, ny]); break;
      case "C": nx = X(4); ny = Y(5); px = X(2); py = Y(3); l.push(["C", X(0), Y(1), px, py, nx, ny]); break;
      case "S": { const a = /[CS]/.test(avant) ? 2 * x - px : x, b = /[CS]/.test(avant) ? 2 * y - py : y; nx = X(2); ny = Y(3); px = X(0); py = Y(1); l.push(["C", a, b, px, py, nx, ny]); break; }
      case "Q": case "T": {
        if (U === "Q") { px = X(0); py = Y(1); nx = X(2); ny = Y(3); } else { px = /[QT]/.test(avant) ? 2 * x - px : x; py = /[QT]/.test(avant) ? 2 * y - py : y; nx = X(0); ny = Y(1); }
        l.push(["C", x + 2 / 3 * (px - x), y + 2 / 3 * (py - y), nx + 2 / 3 * (px - nx), ny + 2 / 3 * (py - ny), nx, ny]); break;
      }
      case "A": nx = X(5); ny = Y(6); l.push(...arc(x, y, v[0], v[1], v[2], v[3], v[4], nx, ny)); break;
    }
    x = nx; y = ny; avant = U;
  }
  return l;
}
