/* Polices du PDF : lecture des fichiers préparés par scripts/polices-pdf.py et composition du texte (crénage, ligatures, chiffres). */
const NOMS = ["geist-400", "geist-500", "geist-600", "geist-700", "playfair-400", "playfair-500", "playfair-600"];
/* espaces que les polices n'ont pas : chasse en millièmes */
const ESPACES = { 0x9: 1000, 0xa: 0, 0xd: 0, 0x2000: 500, 0x2001: 1000, 0x2002: 500, 0x2003: 1000, 0x2004: 333, 0x2005: 250, 0x2006: 167, 0x2007: 600, 0x2008: 250, 0x2009: 200, 0x200a: 80, 0x202f: 200, 0x205f: 222, 0x3000: 1000 };
const PAREILS = { 0x2010: 0x2d, 0x2011: 0x2d, 0x2015: 0x2014, 0x2027: 0xb7, 0x2032: 0x2019, 0x2033: 0x201d, 0x2215: 0x2f, 0x2044: 0x2f, 0x2219: 0xb7, 0x3bc: 0xb5, 0xb5: 0x3bc, 0x2126: 0x3a9, 0x2206: 0x394 };
export const VIDES = /[\u00ad\u200b-\u200f\u2028-\u202e\u2060-\u2064\ufe00-\ufe0f\ufeff]/g;

class Police {
  constructor(nom, tampon) {
    const n = new DataView(tampon).getUint32(0), m = JSON.parse(new TextDecoder().decode(new Uint8Array(tampon, 4, n)));
    Object.assign(this, m); this.cle = nom; this.octets = new Uint8Array(tampon, 4 + n); this.car = new Map(); this.usage = new Map();
    for (const [u, l] of m.cmap) l.forEach((g, i) => this.car.set(u + i, g));
    this.espace = this.car.get(32); this.lig = new Map(); for (const [a, b] of m.liga) { if (!this.lig.has(a[0])) this.lig.set(a[0], []); this.lig.get(a[0]).push([a, b]); }
  }
  glyphe(u) {
    const g = this.car.get(u); if (g !== undefined) return g;
    const p = PAREILS[u]; if (p && this.car.has(p)) return this.car.get(p);
    const base = String.fromCodePoint(u).normalize("NFKD").codePointAt(0); return base !== u ? this.car.get(base) : undefined;
  }
  a(u) { return this.glyphe(u) !== undefined || u in ESPACES; }
  /* → [{ g, u (texte d'origine), l (chasse, em), k (crénage avec le suivant, em), e (espace) }] */
  composer(s, { lnum, tnum, liga = true, kern = true } = {}) {
    const L = [], C = [...s];
    for (const c of C) { const u = c.codePointAt(0); let g = this.car.get(u), l; if (g === undefined && u in ESPACES) { g = this.espace; l = ESPACES[u] / 1000; } else g ??= this.glyphe(u); if (g === undefined) continue; if (lnum) g = this.lnum[g] ?? g; if (tnum) g = this.tnum[g] ?? g; L.push({ g, u: c, l: l ?? this.chasse[g] / this.em, k: 0, e: g === this.espace }); }
    if (liga) for (let i = 0; i < L.length; i++) for (const [a, b] of this.lig.get(L[i].g) || []) if (a.every((g, j) => L[i + j]?.g === g)) { L.splice(i, a.length, { g: b, u: L.slice(i, i + a.length).map(x => x.u).join(""), l: this.chasse[b] / this.em, k: 0, e: false }); break; }
    if (kern) for (let i = 0; i + 1 < L.length; i++) L[i].k = this.kern.v[this.kern.g[L[i].g]][this.kern.d[L[i + 1].g]] / this.em;
    return L;
  }
  marquer(g, u) { if (!this.usage.has(g)) this.usage.set(g, g === this.espace ? " " : u); }
  /* texte invisible sous un caractère dessiné en image : un code sans glyphe, seulement pour la recherche */
  fantome(u) { this.fant ||= new Map(); if (!this.fant.has(u)) this.fant.set(u, 60000 + this.fant.size); const g = this.fant.get(u); this.usage.set(g, u); return g; }
  inscrire(F, id) {
    const m = 1000 / this.em, nom = "ATLASP+" + this.nom, us = [...this.usage].sort((a, b) => a[0] - b[0]), h = c => c.toString(16).padStart(4, "0");
    const fic = F.flux(`/Length1 ${this.taille}/Filter/FlateDecode`, this.octets, { pret: true });
    const desc = F.poser(`<</Type/FontDescriptor/FontName/${nom}/Flags ${/^playfair/.test(this.cle) ? 6 : 4}/FontBBox[${this.boite.map(v => Math.round(v * m)).join(" ")}]/ItalicAngle 0/Ascent ${this.haut * m}/Descent ${this.bas * m}/CapHeight ${this.cap * m}/StemV ${Math.round(this.graisse / 5)}/FontWeight ${this.graisse}/FontFile2 ${fic} 0 R>>`);
    const W = us.map(([g]) => `${g}[${Math.round((this.chasse[g] ?? this.em / 2) * m)}]`).join("");
    const cid = F.poser(`<</Type/Font/Subtype/CIDFontType2/BaseFont/${nom}/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/FontDescriptor ${desc} 0 R/DW 0/W[${W}]/CIDToGIDMap/Identity>>`);
    const uni = f => { let bf = ""; for (let i = 0; i < us.length; i += 100) { const l = us.slice(i, i + 100); bf += `${l.length} beginbfchar\n${l.map(([g, u]) => `<${h(g)}><${[...f(u)].map(c => [...Array(c.length)].map((_, j) => h(c.charCodeAt(j))).join("")).join("")}>`).join("\n")}\nendbfchar\n`; }
      return F.flux("", `/CIDInit/ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo<</Registry(Adobe)/Ordering(UCS)/Supplement 0>>def\n/CMapName/Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000><ffff>\nendcodespacerange\n${bf}endcmap\nCMapName currentdict/CMap defineresource pop\nend\nend`); };
    const type0 = (u, n) => F.poser(`<</Type/Font/Subtype/Type0/BaseFont/${nom}/Encoding/Identity-H/DescendantFonts[${cid} 0 R]/ToUnicode ${u} 0 R>>`, n);
    if (this.muet) type0(uni(() => "\u200b"), this.muet);
    return type0(uni(u => u), id);
  }
}

let memo;
/* les fichiers sont gardés en mémoire ; l'usage des glyphes est propre à chaque document */
export async function chargerPolices(base) {
  memo ||= Promise.all(NOMS.map(async n => { const r = await fetch(new URL(n + ".bin", base)); if (!r.ok) throw Error(`Police ${n} : ${r.status}`); return [n, await r.arrayBuffer()]; })).catch(e => { memo = null; throw e; });
  const P = Object.fromEntries((await memo).map(([n, t]) => [n, new Police(n, t)]));
  const choisir = (famille, graisse) => {
    const w = +graisse || (graisse === "bold" ? 700 : 400), tete = famille.split(",")[0];
    return /playfair|georgia|fraktur|^\s*serif/i.test(tete) ? P["playfair-" + (w < 450 ? 400 : w < 550 ? 500 : 600)] : P["geist-" + (w < 450 ? 400 : w < 550 ? 500 : w <= 660 ? 600 : 700)];
  };
  choisir.toutes = Object.values(P); return choisir;
}
/* le caractère est-il dessiné à l'écran par la police du site ? (plages de src/styles/polices.css) */
export const duSite = u => u < 0x250 || u === 0x2bb || u === 0x2bc || u === 0x2c6 || u === 0x2da || u === 0x2dc || (u >= 0x1e00 && u <= 0x1e9f) || (u >= 0x2012 && u <= 0x2026) || u === 0x2030 || u === 0x2039 || u === 0x203a || u === 0x20ac || u === 0x2122 || u === 0x2191 || u === 0x2193 || u === 0x2212;
