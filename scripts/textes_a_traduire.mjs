/* Liste les textes de assets/data/ qui n'ont pas encore de traduction en anglais ou en espagnol.
   À la main : node scripts/textes_a_traduire.mjs   (n'écrit rien, n'appelle aucun service) */
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { AVEC_TEXTES } from "../src/pages.mjs";
const R = new URL("../", import.meta.url), lire = f => readFileSync(new URL(f, R), "utf8");
const { chercher } = await import("data:text/javascript," + encodeURIComponent(lire("src/i18n/nombres.js")));
const FIXES = /^(url|id|cle|type|d|dp|freq|date|majT|symbole|statut|base|acces|trace|extraction|col)$/;
const contexte = src => { const c = vm.createContext({}); vm.runInContext(src.replace(/^const /gm, "var "), c); return c; };
let total = 0;
for (const lg of ["en", "es"]) {
  const communs = JSON.parse(lire(`src/i18n/${lg}/communs.json`));
  for (const f of AVEC_TEXTES) {
    const dico = contexte(lire(`assets/i18n/${lg}/${f}.js`)).I18N, vus = new Set();
    (function voir(v, k, code) {
      if (typeof v === "string") { if (!FIXES.test(k) && !code && /[A-Za-zÀ-ÿ]{3}/.test(v) && !/^([A-Z]{3}|https?:.*|\d{4}-.*)$/.test(v) && chercher(communs, v, lg) == null && chercher(dico, v, lg) == null) vus.add(v); }
      else if (Array.isArray(v)) v.forEach((x, i) => voir(x, k, k === "sites" ? i === 1 : /SOURCES$/.test(k) && i === 0));
      else if (v && typeof v === "object") for (const q in v) voir(v[q], q);
    })(contexte(lire(`assets/data/${f}.js`)), "");
    total += vus.size; for (const v of vus) console.log(`${lg} ${f} : ${v}`);
  }
}
console.log(total ? `${total} textes sans traduction.` : "Tout est traduit.");
