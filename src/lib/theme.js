/* Thème clair ou sombre : posé sur <html data-theme> avant le premier affichage (build.mjs), gardé dans le navigateur.
   Les toiles (canvas) lisent les couleurs avec teinte("--nom") et se redessinent à l'événement « atlas-theme ». */
import { useSyncExternalStore } from "react";
const R = document.documentElement, CLE = "atlas-theme";
export const sombre = () => R.dataset.theme === "sombre";
export const teinte = nom => getComputedStyle(R).getPropertyValue(nom).trim();
function appliquer(t) {
  R.dataset.theme = t; const m = document.querySelector("meta[name=theme-color]"); if (m) m.content = t === "sombre" ? "#1e242a" : "#f7fafd";
  dispatchEvent(new CustomEvent("atlas-theme", { detail: t }));
}
export function poserTheme(t) { try { localStorage.setItem(CLE, t); } catch { /* navigation privée */ } appliquer(t); }
/* f est appelée à chaque changement ; renvoie de quoi se désabonner */
export const suivreTheme = f => { addEventListener("atlas-theme", f); return () => removeEventListener("atlas-theme", f); };
export const useSombre = () => useSyncExternalStore(suivreTheme, sombre);
/* un autre onglet a changé le thème ; sans choix enregistré, on suit le système */
addEventListener("storage", e => { if (e.key === CLE && (e.newValue === "clair" || e.newValue === "sombre")) appliquer(e.newValue); });
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", e => { let c; try { c = localStorage.getItem(CLE); } catch { /* navigation privée */ } if (!c) appliquer(e.matches ? "sombre" : "clair"); });
