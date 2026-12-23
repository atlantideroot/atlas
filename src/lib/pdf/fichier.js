/* Écriture d'un fichier PDF 1.7 : objets, flux compressés par le navigateur, table des références. Aucune bibliothèque. */
const enc = new TextEncoder();
export const nb = v => { const r = Math.round(v * 100) / 100; return Object.is(r, -0) || Number.isNaN(r) ? "0" : String(r); };
export const nf = v => { const r = Math.round(v * 1e5) / 1e5; return Object.is(r, -0) || Number.isNaN(r) ? "0" : Math.abs(r) < 1e-4 && r ? r.toFixed(5) : String(r); };
const hex4 = c => c.toString(16).padStart(4, "0");
export const texte = s => { let h = "<feff"; for (let i = 0; i < s.length; i++) h += hex4(s.charCodeAt(i)); return h + ">"; };
/* adresse de lien : ASCII seulement */
export const adresse = u => { let s = u; try { s = new URL(u).href; } catch { /* gardée telle quelle */ } return "(" + s.replace(/[^\x21-\x7e]/g, encodeURIComponent).replace(/[\\()]/g, "\\$&") + ")"; };
async function comprimer(o) {
  if (typeof CompressionStream === "undefined") return null;
  return new Uint8Array(await new Response(new Blob([o]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer());
}

export class Fichier {
  objets = [null];
  ref() { return this.objets.push(null) - 1; }
  poser(corps, id = this.ref()) { this.objets[id] = corps; return id; }
  /* dico : entrées sans /Length ; pret : les octets sont déjà encodés (le filtre est alors dans dico) */
  flux(dico, contenu, { id = this.ref(), pret = false } = {}) {
    const o = typeof contenu === "string" ? enc.encode(contenu) : contenu;
    this.objets[id] = (async () => { const z = pret ? null : await comprimer(o), c = z || o; return { d: `<<${dico}${z ? "/Filter/FlateDecode" : ""}/Length ${c.length}>>`, o: c }; })();
    this.objets[id].catch(() => {});
    return id;
  }
  async finir({ racine, info }) {
    const O = await Promise.all(this.objets), n = O.length, parts = [], pos = new Array(n);
    let t = 0; const ecrire = x => { const o = typeof x === "string" ? enc.encode(x) : x; parts.push(o); t += o.length; };
    ecrire("%PDF-1.7\n"); ecrire(new Uint8Array([37, 226, 227, 207, 211, 10]));
    const simples = [];
    for (let i = 1; i < n; i++) {
      const x = O[i] ?? "null";
      if (typeof x === "string") { simples.push([i, x]); continue; }
      pos[i] = [1, t, 0]; ecrire(`${i} 0 obj\n${x.d}\nstream\n`); ecrire(x.o); ecrire("\nendstream\nendobj\n");
    }
    /* objets sans flux : groupés et compressés */
    let suite = n;
    for (let i = 0; i < simples.length; i += 200) {
      const l = simples.slice(i, i + 200), id = suite++; let tete = "", corps = "";
      l.forEach(([k, x], j) => { tete += `${k} ${enc.encode(corps).length} `; corps += x + "\n"; pos[k] = [2, id, j]; });
      const brut = enc.encode(tete + corps), z = await comprimer(brut);
      pos[id] = [1, t, 0]; ecrire(`${id} 0 obj\n<</Type/ObjStm/N ${l.length}/First ${tete.length}${z ? "/Filter/FlateDecode" : ""}/Length ${(z || brut).length}>>\nstream\n`); ecrire(z || brut); ecrire("\nendstream\nendobj\n");
    }
    const xid = suite++; pos[xid] = [1, t, 0];
    const tab = new Uint8Array(suite * 7); tab[5] = tab[6] = 255;
    for (let i = 1; i < suite; i++) { const [a, b, c] = pos[i]; tab.set([a, b >>> 24, b >>> 16, b >>> 8, b, c >>> 8, c], i * 7); }
    const z = await comprimer(tab), cle = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, "0")).join(""), debut = t;
    ecrire(`${xid} 0 obj\n<</Type/XRef/Size ${suite}/W[1 4 2]/Root ${racine} 0 R/Info ${info} 0 R/ID[<${cle}><${cle}>]${z ? "/Filter/FlateDecode" : ""}/Length ${(z || tab).length}>>\nstream\n`); ecrire(z || tab); ecrire(`\nendstream\nendobj\nstartxref\n${debut}\n%%EOF\n`);
    return new Blob(parts, { type: "application/pdf" });
  }
}
