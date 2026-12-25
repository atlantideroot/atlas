#!/usr/bin/env python3
"""
Liste américaine des biens produits par le travail des enfants ou le travail forcé (sans IA).

  1. cherche sur govinfo.gov (imprimerie officielle américaine) la dernière édition ;
  2. si elle est plus récente que assets/data/travail.js, télécharge le PDF et lit ses tableaux :
     la liste complète par pays, et la liste des nouveaux produits en aval avec leurs intrants ;
  3. contrôle le résultat, puis réécrit « biens » et « aval ». La partie déforestation n'est pas touchée.

Au moindre doute (pays inconnu, liste trop courte, ajout annoncé mais absent), l'ancien fichier est
conservé et le script se termine avec le code 1. Un bien sans traduction garde son nom anglais et est
signalé : l'ajouter dans scripts/biens_traductions.json.

Usage : python3 scripts/collect_travail.py [--dry-run] [--pdf FICHIER --edition ANNEE] [--sortie FICHIER]
Dépendance : pdfplumber
"""
import argparse, io, json, os, re, sys, time, unicodedata, urllib.request
from datetime import date

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CIBLE = os.path.join(RACINE, "assets/data/travail.js")
UA = {"User-Agent": "Mozilla/5.0 (compatible; data-collector)"}
RECHERCHE = "https://api.govinfo.gov/search?api_key=DEMO_KEY"   # clé publique de démonstration, la même pour tous
PDF = "https://www.govinfo.gov/content/pkg/{0}/pdf/{0}.pdf"
FICHE = "https://www.govinfo.gov/app/details/{0}"
MIN_BIENS, MIN_PAYS, PERTE_MAX = 450, 75, 0.05

def http(url, corps=None):
    for i in range(4):
        try:
            r = urllib.request.Request(url, headers={**UA, "Content-Type": "application/json"} if corps else UA, data=corps)
            with urllib.request.urlopen(r, timeout=120) as f:
                return f.read()
        except Exception as e:  # noqa: BLE001
            if i == 3:
                raise RuntimeError(f"échec réseau : {url.split('?')[0]} ({e})") from None
            time.sleep(8 * (i + 1))

def derniere_edition():
    """(année, identifiant, date de dernière modification)"""
    q = {"query": 'collection:CMR and title:"Child Labor or Forced Labor"', "pageSize": 20, "offsetMark": "*",
         "sorts": [{"field": "publishdate", "sortOrder": "DESC"}]}
    l = []
    for r in json.loads(http(RECHERCHE, json.dumps(q).encode())).get("results", []):
        m = re.match(r"(20\d\d) List of Goods Produced", r.get("title", ""))
        if m and re.fullmatch(r"[A-Z0-9-]+", r["packageId"]):
            l.append((int(m[1]), r["packageId"], (r.get("lastModified") or "")[:10]))
    if not l:
        raise RuntimeError("aucune édition trouvée sur govinfo.gov")
    return max(l)

# ---------- Lecture du PDF ----------
def propre(s):
    s = (s or "").replace("∅", " ").replace("’", "'")
    s = re.sub(r"(\w)-\n(\w)", r"\1-\2", s)
    return re.sub(r"\s+", " ", re.sub(r"/\s*\n\s*", "/", s)).strip()

def tableaux(pdf):
    """Lignes des tableaux : [(genre, pays, {colonne: texte})], genre = liste | ajouts | aval"""
    import pdfplumber
    lignes = []
    with pdfplumber.open(pdf) as d:
        for page in d.pages[:80]:
            if not page.rects or "FORCED" not in (page.extract_text() or ""):
                continue
            page = page.dedupe_chars()
            for t in page.find_tables():
                genre = col = pays = None
                for rangee, brut in zip(t.rows, t.extract()):
                    txt = [propre(c) for c in brut]
                    if "CHILD LABOR" in txt and "FORCED LABOR" in txt:
                        def ou(*mots):
                            return next((i for i, c in enumerate(txt) if any(m in c for m in mots)), None)
                        col = {"e": txt.index("CHILD LABOR"), "f": txt.index("FORCED LABOR"), "ef": ou("FORCED CHILD"),
                               "aval": ou("DOWNSTREAM"), "intrant": ou("INPUT GOOD")}
                        genre = "liste" if col["aval"] else "aval" if col["intrant"] else "ajouts"
                        pays = None
                        continue
                    if not genre:
                        continue
                    nom = txt[0]
                    if not nom:      # case du pays sans bordure (édition 2024), ou suite du pays précédent
                        g = min((c[0] for c in rangee.cells if c), default=0)
                        h, b = rangee.bbox[1], rangee.bbox[3]
                        if g > page.bbox[0] + 20 and b - h > 5:
                            nom = propre(page.crop((page.bbox[0], h, g, b)).extract_text())
                    valeurs = {k: txt[i] for k, i in col.items() if i is not None and i < len(txt)}
                    if not any(valeurs.values()):
                        continue
                    pays = nom or pays
                    lignes.append((genre, pays, valeurs))
    return lignes

# ---------- Noms ----------
def cle(s):
    s = "".join(c for c in unicodedata.normalize("NFKD", s) if not unicodedata.combining(c))
    return " ".join(w for w in re.sub(r"[^a-z]+", " ", s.lower().replace("&", " and ")).split() if w != "the")

ISO = json.load(open(os.path.join(RACINE, "scripts/noms_iso.json"), encoding="utf-8"))["noms"]
ALIAS = {"drc": "COD", "uae": "ARE", "turkey turkiye": "TUR", "tukey turkiye": "TUR"}   # le reste est dans noms_iso.json

def code(nom):
    k = cle(nom)
    c = ALIAS.get(k) or ISO.get(k)
    if not c:
        raise RuntimeError(f"pays non reconnu : « {nom} »")
    return c

def decouper(s):
    """Coupe aux virgules placées hors des parenthèses."""
    if s.count("(") != s.count(")"):
        raise RuntimeError(f"parenthèses incomplètes : « {s[:80]} »")
    return [x.strip(" .") for x in re.split(r",(?![^(]*\))", s) if x.strip(" .")]

class Noms:
    """Traductions connues : celles du fichier en place, complétées par biens_traductions.json."""
    def __init__(self, ancien):
        self.t = {b[1]: b[2:4] for b in ancien["biens"] + ancien["aval"] if not (b[1] == b[2] == b[3])}
        self.t.update({k: v for k, v in json.load(open(os.path.join(RACINE, "scripts/biens_traductions.json"), encoding="utf-8")).items() if k[0] != "_"})
        self.k = {cle(n): n for n in self.t}
        self.k["recovered metals electronics waste"] = "Recovered Metals (electronic waste)"   # graphie de l'édition 2026
        self.sans = set()
    def biens(self, s):
        for x in decouper(s):
            if cle(x) in self.k:
                yield self.k[cle(x)]
                continue
            mots = x.split(" ")      # virgule oubliée dans le PDF : « Cereal Grains Gold »
            for i in range(1, len(mots)):
                a, b = " ".join(mots[:i]), " ".join(mots[i:])
                if cle(a) in self.k and cle(b) in self.k:
                    yield self.k[cle(a)]
                    yield self.k[cle(b)]
                    break
            else:
                self.k[cle(x)] = x
                yield x
    def ligne(self, iso, nom, drapeaux):
        if nom not in self.t:
            self.sans.add(nom)
        return [iso, nom, *self.t.get(nom, (nom, nom)), {k: 1 for k in "ef" if k in drapeaux}]

base = lambda n: cle(re.sub(r"\(.*?\)", "", n))

def construire(lignes, ancien, avert):
    noms, biens, aval, neufs, ajouts = Noms(ancien), {}, {}, {}, []
    for genre, pays, v in lignes:
        if genre == "liste":
            iso = code(pays)
            for col, d in (("e", "e"), ("f", "f"), ("ef", "ef")):
                for n in noms.biens(v.get(col, "")):
                    biens.setdefault((iso, n), set()).update(d)
            for n in noms.biens(v.get("aval", "")):
                aval[(iso, base(n))] = n
        elif genre == "ajouts":
            ajouts += [(code(pays), n, d) for d in "ef" for n in noms.biens(v.get(d, ""))]
    if not biens:
        raise RuntimeError("tableau de la liste par pays introuvable")
    # produits en aval : le tableau des nouveautés donne les intrants ; les précédents sont repris du fichier en place
    def intrants(s):
        for bloc in s.split(";"):
            *p, bien = decouper(bloc)
            for x in p:
                iso, n = code(x), next(iter(noms.biens(bien)))
                n = next((m for m in (n, n + "s") if (iso, m) in biens), n)
                yield [iso, n]
    dernier = []
    for genre, pays, v in lignes:
        if genre != "aval":
            continue
        cles = [(code(pays), n, d) for d in "ef" for n in noms.biens(v.get(d, ""))] or dernier
        dernier = cles
        for iso, n, d in cles:
            o = neufs.setdefault((iso, base(n)), {"nom": n, "d": set(), "i": []})
            o["d"].add(d)
            o["i"] += [x for x in intrants(v.get("intrant", "")) if x not in o["i"]]
    vieux = {(b[0], base(b[1])): b for b in ancien["aval"]}
    sortie_aval = []
    for c, n in aval.items():
        a, b = vieux.get(c), neufs.get(c)
        i = [x for x in [*(a[5] if a else []), *(b["i"] if b else [])] if (x[0], x[1]) in biens]
        i = [x for k, x in enumerate(i) if x not in i[:k]]
        if not i:
            avert.append(f"produit en aval sans intrant connu, laissé de côté : {c[0]} {n}")
            continue
        choix = [a[1]] if a else []
        choix += [n] + ([b["nom"]] if b else [])
        nom = next((x for x in choix if x in noms.t), n)
        sortie_aval.append(noms.ligne(c[0], nom, set(a[4] if a else ()) | (b["d"] if b else set())) + [i])
    noms.sans &= {b[1] for b in sortie_aval}
    sortie = [noms.ligne(iso, n, d) for (iso, n), d in sorted(biens.items())]
    # contrôles
    manque = [f"{i} {n}" for i, n, d in ajouts if d not in biens.get((i, n), ())] + \
             [f"{c[0]} {o['nom']}" for c, o in neufs.items() if c not in aval]
    if manque:
        raise RuntimeError("ajouts annoncés mais absents de la liste complète : " + ", ".join(manque))
    if len(sortie) < MIN_BIENS or len({b[0] for b in sortie}) < MIN_PAYS:
        raise RuntimeError(f"liste trop courte : {len(sortie)} biens")
    avant = {(b[0], b[1]) for b in ancien["biens"]}
    perdus = avant - set(biens)
    if len(perdus) > PERTE_MAX * len(avant):
        raise RuntimeError(f"{len(perdus)} biens disparus, c'est trop : " + ", ".join(" ".join(p) for p in sorted(perdus)[:20]))
    if noms.sans:
        avert.append("à traduire dans scripts/biens_traductions.json : " + ", ".join(sorted(noms.sans)))
    print(f"{len(sortie)} biens signalés ({len({b[1] for b in sortie})} différents), {len({b[0] for b in sortie})} pays, {len(sortie_aval)} produits en aval ; {len(ajouts)} ajouts annoncés, tous retrouvés")
    print("Nouveaux :", ", ".join(" ".join(c) for c in sorted(set(biens) - avant)) or "aucun")
    print("Retirés :", ", ".join(" ".join(c) for c in sorted(perdus)) or "aucun")
    print("Aval retirés :", ", ".join(f"{b[0]} {b[1]}" for c, b in vieux.items() if c not in aval) or "aucun")
    return sortie, sortie_aval

js = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--pdf")
    ap.add_argument("--edition", type=int)
    ap.add_argument("--sortie", default=CIBLE)
    a = ap.parse_args()
    texte = open(CIBLE, encoding="utf-8").read()
    ancien = json.loads(texte[texte.index("const TRAVAIL =") + 15:].strip().rstrip(";"))
    avert = []
    try:
        an, ident, modif = (a.edition, None, "") if a.pdf else derniere_edition()
        if not a.pdf and (an < ancien["annee"] or an == ancien["annee"] and modif <= ancien["maj"]):
            print(f"Édition {an} déjà en place, aucun changement.")
            return
        print(f"Édition {an} ({ident or a.pdf})")
        contenu = open(a.pdf, "rb").read() if a.pdf else http(PDF.format(ident))
        if contenu[:4] != b"%PDF":
            raise RuntimeError("le fichier reçu n'est pas un PDF")
        biens, aval = construire(tableaux(io.BytesIO(contenu)), ancien, avert)
    except Exception as e:  # noqa: BLE001
        print(f"\nÉCHEC : {e} — ancien fichier conservé")
        sys.exit(1)
    if avert:
        print("\nÀ SAVOIR :\n- " + "\n- ".join(avert))
    if a.dry_run:
        return
    tete = {"maj": date.today().isoformat(), "annee": an,
            "source": "U.S. Department of Labor (ILAB), List of Goods Produced by Child Labor or Forced Labor",
            "url": FICHE.format(ident) if ident else ancien["url"]}
    suite = {k: ancien[k] for k in ("sourceDeforestation", "urlDeforestation", "deforestation")}
    entete = texte[:texte.index("const TRAVAIL =")]
    corps = "const TRAVAIL = " + js(tete)[:-1] + ',"biens":[\n' + ",\n".join(map(js, biens)) + '\n],"aval":[\n' + ",\n".join(map(js, aval)) + "\n],\n" + js(suite)[1:] + ";\n"
    with open(a.sortie, "w", encoding="utf-8") as f:
        f.write(entete + corps)

if __name__ == "__main__":
    main()
