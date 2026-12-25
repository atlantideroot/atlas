#!/usr/bin/env python3
"""Polices du site (assets/fonts/*.woff2) et du PDF (assets/fonts/pdf/*.bin), tirées des mêmes fichiers. À relancer seulement si une police change :
    python3 scripts/polices.py ClimateCrisis[YEAR].ttf BricolageGrotesque[opsz,wdth,wght].ttf IBMPlexSans[wdth,wght].ttf SourceSerif4[opsz,wght].ttf
(fichiers complets de https://github.com/google/fonts, dossiers ofl/climatecrisis, ofl/bricolagegrotesque et ofl/ibmplexsans ; il faut fonttools et brotli).
titre : Climate Crisis, année 1979 (lettres presque entières), ramenée à 72 % pour occuper la largeur d'un titre courant. sous : Bricolage Grotesque. texte : IBM Plex Sans. lecture : Source Serif 4 (site seulement).
Les versions modifiées portent un autre nom (AtlasTitre, AtlasSous, AtlasTexte), comme le demande la licence pour « Plex ».
Chaque fichier .bin contient : longueur de l'en-tête (4 octets), en-tête JSON, police TrueType compressée (zlib).
L'en-tête donne au navigateur ce qu'il faut pour composer le texte sans lire la police : glyphes, chasses, crénage, ligatures, chiffres."""
import json, struct, sys, zlib
from io import BytesIO
from pathlib import Path
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

SORTIE = Path(__file__).resolve().parent.parent / "assets/fonts/pdf"
CARACTERES = [*range(0x20, 0x7F), *range(0xA0, 0x180), 0x192, *range(0x218, 0x21C), 0x237, *range(0x2C6, 0x2DE), 0x3A9, 0x3BC, 0x3C0, 0x394,
              *range(0x1E80, 0x1E86), 0x1E9E, *range(0x1EF2, 0x1EF4), *range(0x2010, 0x2028), *range(0x2030, 0x203B), 0x2044, *range(0x2070, 0x208F), *range(0x20A0, 0x20C1),
              0x2113, 0x2116, 0x2122, 0x2126, 0x212E, *range(0x2150, 0x215F), *range(0x2190, 0x219A), 0x2202, 0x2205, 0x2206, 0x220F, 0x2211, 0x2212, 0x2215, 0x2219, 0x221A, 0x221E, 0x222B, 0x2248, 0x2260, 0x2264, 0x2265, 0x25CA, 0x25CF, 0x25CB, 0xFB01, 0xFB02]
FACES = [("titre", 0, 400), ("sous", 1, 600), ("sous", 1, 700)] + [("texte", 2, w) for w in (400, 500, 600, 700)]
ECHELLE_TITRE = .72


def lookups(table, tag):
    """tables de substitution ou de position d'une fonction, écriture latine par défaut"""
    if not table: return []
    t = table.table; ids = []
    for s in t.ScriptList.ScriptRecord:
        if s.ScriptTag in ("latn", "DFLT"):
            for i in s.Script.DefaultLangSys.FeatureIndex:
                f = t.FeatureList.FeatureRecord[i]
                if f.FeatureTag == tag: ids += [x for x in f.Feature.LookupListIndex if x not in ids]
    return [t.LookupList.Lookup[i] for i in sorted(ids)]

def sous(l, type_):
    for s in l.SubTable:
        e = s.ExtSubTable if hasattr(s, "ExtSubTable") else s
        if (s.ExtensionLookupType if hasattr(s, "ExtSubTable") else l.LookupType) == type_: yield e

def simples(f, tag):
    d = {}
    for l in lookups(f.get("GSUB"), tag):
        for s in sous(l, 1): d.update({k: v for k, v in s.mapping.items() if k not in d})
    return d

def ligatures(f):
    r = []
    for l in lookups(f.get("GSUB"), "liga"):
        for s in sous(l, 4):
            for a, ls in s.ligatures.items(): r += [([a, *x.Component], x.LigGlyph) for x in ls]
    return r

def crenage(f, ordre):
    """matrice glyphe × glyphe ramenée à ses lignes et colonnes distinctes"""
    n = len(ordre); num = {g: i for i, g in enumerate(ordre)}; K = [[0] * n for _ in range(n)]
    for l in lookups(f.get("GPOS"), "kern"):
        fait = [[False] * n for _ in range(n)]
        for s in sous(l, 2):
            couv = s.Coverage.glyphs
            if s.Format == 1:
                for a, p in zip(couv, s.PairSet):
                    for x in p.PairValueRecord:
                        i, j = num[a], num[x.SecondGlyph]
                        if not fait[i][j]: fait[i][j] = True; K[i][j] += (x.Value1.XAdvance if x.Value1 and hasattr(x.Value1, "XAdvance") else 0)
            else:
                c2 = [s.ClassDef2.classDefs.get(g, 0) for g in ordre]
                for a in couv:
                    i = num[a]; l1 = s.Class1Record[s.ClassDef1.classDefs.get(a, 0)].Class2Record
                    for j in range(n):
                        if not fait[i][j]:
                            fait[i][j] = True; v = l1[c2[j]].Value1; K[i][j] += (v.XAdvance if v and hasattr(v, "XAdvance") else 0)
    def classes(v):
        u = {}; return [u.setdefault(tuple(x), len(u)) for x in v], [list(k) for k in u]
    L, lignes = classes(K); R, cols = classes(zip(*lignes))
    return {"g": L, "d": R, "v": [list(x) for x in zip(*cols)]}

def jambages(f, ordre):
    """étendue horizontale de chaque glyphe sous la ligne de base : le soulignement s'y interrompt"""
    gs = f.getGlyphSet(); r = {}
    for i, g in enumerate(ordre):
        p = DecomposingRecordingPen(gs); gs[g].draw(p); xs = []; av = None
        for op, pts in p.value:
            for q in pts:
                if q is None: continue
                if av and (av[1] < -90) != (q[1] < -90) and av[1] != q[1]: xs.append(av[0] + (q[0] - av[0]) * (-90 - av[1]) / (q[1] - av[1]))
                if q[1] < -90: xs.append(q[0])
                av = q
            if op in ("closePath", "endPath"): av = None
        if xs: r[i] = [round(min(xs)), round(max(xs))]
    return r

def fixer(nom, source, graisse):
    """police du site : axes inutiles figés ; graisse None : la graisse reste variable"""
    axes = {"titre": {"YEAR": 1979}, "sous": {"opsz": 24, "wdth": 100}, "texte": {"wdth": 100}, "lecture": {"opsz": 20}}[nom]
    if nom != "titre": axes["wght"] = graisse or (400, 700)
    f = instantiateVariableFont(TTFont(source), axes, inplace=False)
    if nom == "titre": f["head"].unitsPerEm = round(f["head"].unitsPerEm / ECHELLE_TITRE)
    for t in f["cmap"].tables:   # espace fine insécable : celle de l'insécable si elle manque
        if t.isUnicode() and 0x202F not in t.cmap: t.cmap[0x202F] = t.cmap[0xA0]
    return f

def web(nom, source):
    b = BytesIO(); fixer(nom, source, None).save(b); f = TTFont(BytesIO(b.getvalue())); o = Options(); o.flavor = "woff2"; o.layout_features = ["*"] if nom != "titre" else ["liga", "kern", "ccmp", "locl", "calt", "mark"]
    s = Subsetter(o); s.populate(unicodes=CARACTERES); s.subset(f)
    for r in f["name"].names:
        if r.nameID in (1, 3, 4, 6, 16): r.string = "Atlas" + nom.capitalize()
    f.flavor = "woff2"; c = SORTIE.parent / f"atlas-{nom}.woff2"; f.save(c); print(c.name, c.stat().st_size)

def face(nom, source, graisse):
    f = fixer(nom, source, graisse)
    c = f.getBestCmap(); indices = simples(f, "subs"); extra = {}
    for d in range(10):   # indices absents (Playfair) : la forme « subs » du chiffre
        g = indices.get(c[0x30 + d])
        if 0x2080 + d not in c and g: extra[0x2080 + d] = g
    for t in f["cmap"].tables:
        if t.isUnicode(): t.cmap.update(extra)
    o = Options(); o.layout_features = ["liga", "lnum", "tnum", "kern"]; o.hinting = False; o.notdef_outline = True; o.name_IDs = [0, 13, 14]; o.glyph_names = False; o.legacy_kern = False
    s = Subsetter(o); s.populate(unicodes=CARACTERES); s.subset(f)
    ordre = f.getGlyphOrder(); num = {g: i for i, g in enumerate(ordre)}; h, p, os2 = f["hhea"], f["post"], f["OS/2"]
    lnum, tnum = simples(f, "lnum"), simples(f, "tnum"); h2 = f["head"]
    meta = {"nom": "Atlas" + nom.capitalize() + {400: "-Regular", 500: "-Medium", 600: "-SemiBold", 700: "-Bold"}[graisse], "graisse": graisse,
            "em": h2.unitsPerEm, "haut": h.ascent, "bas": h.descent, "cap": os2.sCapHeight, "boite": [h2.xMin, h2.yMin, h2.xMax, h2.yMax], "trait": [p.underlinePosition, p.underlineThickness],
            "cmap": {}, "chasse": [f["hmtx"][g][0] for g in ordre], "lnum": {num[a]: num[b] for a, b in lnum.items()}, "tnum": {num[a]: num[b] for a, b in tnum.items()},
            "liga": [[[num[x] for x in a], num[b]] for a, b in ligatures(f)], "kern": crenage(f, ordre), "jamb": jambages(f, ordre)}
    # table des caractères par plages : début → glyphes consécutifs
    m = sorted((u, num[g]) for u, g in f.getBestCmap().items()); r = []
    for u, g in m:
        if r and r[-1][0] + len(r[-1][1]) == u: r[-1][1].append(g)
        else: r.append([u, [g]])
    meta["cmap"] = r
    for t in list(f.keys()):
        if t not in ("GlyphOrder", "head", "hhea", "maxp", "hmtx", "loca", "glyf", "cmap", "name", "post", "OS/2"): del f[t]
    f["post"].formatType = 3.0; b = BytesIO(); f.save(b); brut = b.getvalue(); meta["taille"] = len(brut)
    j = json.dumps(meta, separators=(",", ":"), ensure_ascii=False).encode(); z = zlib.compress(brut, 9); (SORTIE / f"{nom}-{graisse}.bin").write_bytes(struct.pack(">I", len(j)) + j + z)
    print(f"{nom}-{graisse} : {len(ordre)} glyphes, en-tête {len(j)}, police {len(brut)} → {len(z)}, tnum {len(tnum)}, lnum {len(lnum)}, liga {[(a,b) for a,b in ligatures(f)] if 'GSUB' in f else len(meta['liga'])}, crénage {len(meta['kern']['v'])}×{len(meta['kern']['v'][0])}")

SORTIE.mkdir(parents=True, exist_ok=True)
for n, i, w in FACES: face(n, sys.argv[1 + i], w)
for i, n in enumerate(("titre", "sous", "texte", "lecture")): web(n, sys.argv[1 + i])
