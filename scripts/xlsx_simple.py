"""Lecture minimale d'un fichier XLSX (bibliothèque standard uniquement)."""
import re, zipfile
import xml.etree.ElementTree as ET

NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
      "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships"}

def _col(ref):
    n = 0
    for ch in re.match(r"[A-Z]+", ref).group(0):
        n = n * 26 + ord(ch) - 64
    return n - 1

def feuilles(chemin):
    """{nom de feuille: [[valeurs de la ligne]]}"""
    z = zipfile.ZipFile(chemin)
    partages = []
    if "xl/sharedStrings.xml" in z.namelist():
        for si in ET.fromstring(z.read("xl/sharedStrings.xml")).findall("m:si", NS):
            partages.append("".join(t.text or "" for t in si.iter("{%s}t" % NS["m"])))
    wb = ET.fromstring(z.read("xl/workbook.xml"))
    rels = ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))
    cible = {r.get("Id"): r.get("Target") for r in rels}
    res = {}
    for s in wb.find("m:sheets", NS):
        t = cible[s.get("{%s}id" % NS["r"])].lstrip("/")
        t = t if t.startswith("xl/") else "xl/" + t
        lignes = []
        for row in ET.fromstring(z.read(t)).iter("{%s}row" % NS["m"]):
            vals = {}
            for c in row.findall("m:c", NS):
                v = c.find("m:v", NS)
                if c.get("t") == "inlineStr":
                    x = "".join(e.text or "" for e in c.iter("{%s}t" % NS["m"]))
                elif v is None:
                    continue
                elif c.get("t") == "s":
                    x = partages[int(v.text)]
                else:
                    x = v.text
                vals[_col(c.get("r"))] = x
            lignes.append([vals.get(i) for i in range(max(vals) + 1)] if vals else [])
        res[s.get("name")] = lignes
    return res
