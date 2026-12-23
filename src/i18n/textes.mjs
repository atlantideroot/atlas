/* Repère les textes français du code (chaînes, gabarits, texte JSX) pour les remplacer par leur traduction à la fabrication.
   Le code reste écrit en français : aucune fonction à appeler, sauf t() pour les textes venus des données. */
import { Parser } from "acorn";
import jsx from "acorn-jsx";
const P = Parser.extend(jsx());
/* attributs JSX, propriétés et appels dont le texte est technique */
const ATTR = /^(className|page|id|href|type|role|d|viewBox|fill|stroke\w*|transform|key|k|loading|decoding|rel|target|sizes|srcSet|htmlFor|name|autoComplete|as|cls|tag|textAnchor|genre|cle|sens|fetchPriority|crossOrigin|inputMode|data-\w+|aria-(live|controls|hidden|current|labelledby|expanded|pressed|haspopup|describedby|autocomplete|activedescendant|checked|selected|owns))$/;
const APPEL = /^(querySelector|querySelectorAll|getElementById|closest|matches|matchMedia|addEventListener|removeEventListener|createElement|setAttribute|getAttribute|getContext|includes|startsWith|endsWith|indexOf|split|join|replace|replaceAll|test|has|get|getPropertyValue|setProperty|add|remove|toggle|contains|normalize|padStart|warn|error|log|define|fetch|getItem|setItem|removeItem|dispatchEvent|postMessage)$/;
const COMPARE = new Set(["===", "!==", "==", "!=", "in", "instanceof"]);
const lettres = s => /[A-Za-zÀ-ÿ]{2}| ?[%;:!?]|[TM]\$/.test(s.replace(/\{\d+\}/g, ""));
/* ponctuation : pas d'espace avant « ; : ! ? » hors du français, ni avant « % » en anglais */
const typo = (s, lg) => { s = s.replace(/[ \u00a0\u202f](?=[;:!?](?:$|[\s\u00a0<]))/g, ""); return lg === "en" ? s.replace(/[ \u00a0\u202f]%/g, "%") : s; };
export const blanc = s => s.replace(/[ \t]*\n[ \t]*/g, "\n");
/* texte JSX tel que React l'affiche */
const jsxTexte = s => { const l = s.split(/\r?\n/); return l.map((x, i) => { if (i) x = x.replace(/^[ \t]+/, ""); if (i < l.length - 1) x = x.replace(/[ \t]+$/, ""); return x; }).filter(Boolean).join(" "); };
export function relever(code) {
  const ast = P.parse(code, { ecmaVersion: "latest", sourceType: "module", allowHashBang: true }), out = [];
  const poser = (n, genre, texte, exclu, parent) => { if (texte && lettres(texte)) out.push({ debut: n.start, fin: n.end, genre, texte, exclu, n }); };
  (function voir(n, parent, cle, exclu) {
    if (!n || typeof n.type !== "string") return;
    if (/^(Import|Export(All|Named))/.test(n.type) && n.source) return;
    if (n.type === "JSXAttribute") { const nom = n.name.name?.name || n.name.name || ""; if (ATTR.test(nom)) exclu = true; if (n.value?.type === "Literal") { poser(n.value, "attr", n.value.value, exclu); return; } }
    if (n.type === "JSXText") return poser(n, "jsx", jsxTexte(n.value), exclu);
    if (n.type === "BinaryExpression" && COMPARE.has(n.operator)) exclu = true;
    if (n.type === "SwitchCase") { voir(n.test, n, "test", true); n.consequent.forEach(c => voir(c, n, "c", exclu)); return; }
    if (n.type === "Property" && !n.computed) { if (/^(className|cls|id|d|transform|font|filter|police|fichier|src|css|type|role|cle|key|libs|donnees|gridArea|color|background)$/.test(n.key.name || "")) exclu = true; voir(n.value, n, "value", exclu); return; }
    if (n.type === "MemberExpression") { voir(n.object, n, "object", exclu); if (n.computed) voir(n.property, n, "property", true); return; }
    if (n.type === "CallExpression") {
      const f = n.callee.property?.name || n.callee.name; voir(n.callee, n, "callee", exclu);
      n.arguments.forEach(a => voir(a, n, "arg", exclu || (APPEL.test(f || "") && (a.type === "Literal" || a.type === "TemplateLiteral")))); return;
    }
    if (n.type === "Literal") { if (typeof n.value === "string") poser(n, "chaine", n.value, exclu); return; }
    if (n.type === "TemplateLiteral") {
      let t = ""; n.quasis.forEach((q, i) => { t += q.value.cooked + (i < n.expressions.length ? `{${i}}` : ""); });
      if (parent?.type !== "TaggedTemplateExpression") poser(n, "gabarit", t, exclu);
      n.expressions.forEach(e => voir(e, n, "expr", exclu)); return;
    }
    for (const [k, v] of Object.entries(n)) { if (k === "type" || k === "start" || k === "end") continue; if (Array.isArray(v)) v.forEach(x => voir(x, n, k, exclu)); else if (v && typeof v === "object" && v.type) voir(v, n, k, exclu); }
  })(ast, null, "", false);
  return out;
}
const litt = s => JSON.stringify(s), gab = s => s.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");
/* code français → code traduit ; dico : texte → traduction ; racine : préfixe des fichiers communs aux langues */
export function traduire(code, dico, lg, racine = "../") {
  let l = relever(code).map(x => {
    const chemin = /^(assets\/|LICENCES-TIERS)/.test(x.texte);
    if (chemin) return { ...x, vers: racine + x.texte };
    const v = x.exclu ? null : typo(dico[x.texte] ?? x.texte, lg); return v == null || v === x.texte ? null : { ...x, vers: v };
  }).filter(Boolean).sort((a, b) => a.debut - b.debut);
  const rendre = (deb, fin, dedans) => {
    let s = "", i = deb;
    for (const x of dedans.filter(x => !dedans.some(y => y !== x && y.debut <= x.debut && y.fin >= x.fin))) {
      s += code.slice(i, x.debut); i = x.fin;
      if (x.genre === "gabarit") {
        const ex = x.n.expressions.map(e => rendre(e.start, e.end, dedans.filter(y => y !== x && y.debut >= e.start && y.fin <= e.end)));
        s += "`" + x.vers.split(/(\{\d+\})/).map(p => { const m = /^\{(\d+)\}$/.exec(p); return m && ex[m[1]] != null ? "${" + ex[m[1]] + "}" : gab(p); }).join("") + "`";
      } else s += x.genre === "chaine" ? litt(x.vers) : `{${litt(x.vers)}}`;
    }
    return s + code.slice(i, fin);
  };
  return rendre(0, code.length, l);
}
