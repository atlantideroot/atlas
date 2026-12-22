/* Outils partagés par les deux globes. */
export const mobile = matchMedia("(max-width: 760px)").matches;
export const modeste = mobile || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4 || matchMedia("(pointer: coarse)").matches;
export const MONDE = "assets/geo/pays-50m.json";   // Natural Earth, domaine public (world-atlas 2.0.2)
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/* rosace fermée autour du globe */
export function rosace(cx, cy, R, a, n, pas = 720) {
  let d = "";
  for (let i = 0; i <= pas; i++) { const t = i / pas * Math.PI * 2, r = R + a * Math.sin(n * t); d += (i ? "L" : "M") + (cx + r * Math.cos(t)).toFixed(2) + "," + (cy + r * Math.sin(t)).toFixed(2); }
  return d + "Z";
}
