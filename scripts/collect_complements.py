#!/usr/bin/env python3
"""
Compléments annuels (sans IA), lancés après collect_donnees.py :

  - BGR, Energiedaten (Office géologique fédéral allemand, XLSX ouvert) :
      réserves prouvées de pétrole et de gaz, exportations de pétrole brut.
  - World Mining Data (ministère autrichien des Finances, XLSX ouvert) : germanium.
  - Our World in Data, données minières du BGS : production d'uranium.
  - AIE, Critical Minerals Data Explorer (CC BY 4.0) : parts de raffinage du lithium,
      cobalt, nickel, cuivre, graphite et terres rares (aimants).
  - ONU, Energy Statistics Database (UNdata, SDMX) : bioénergie, biomasse
      traditionnelle comprise.

Chaque source est indépendante : si l'une est indisponible ou change de format,
ses chiffres restent tels quels et les autres sont mis à jour.
Usage : python3 scripts/collect_complements.py [--dry-run]
"""
import argparse, csv, http.cookiejar, io, json, os, re, sys, urllib.request
from collections import defaultdict
from datetime import date

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from collect_donnees import (F_PROFILS, F_RESS, RACINE, blocs_profils, entree, fmt, get,  # noqa: E402
                             lire_champ, maj_origine, r0, r1, remplacer, rsig, FACTEUR_REJET)
from xlsx_simple import feuilles  # noqa: E402

TMP = os.environ.get("RUNNER_TEMP") or os.path.join(RACINE, ".cache")

# Noms de pays (allemand, anglais) → ISO3
NOMS = {
    # BGR (allemand)
    "Venezuela": "VEN", "Saudi-Arabien": "SAU", "Iran": "IRN", "Kanada": "CAN", "Irak": "IRQ",
    "Vereinigte Arabische Emirate": "ARE", "Kuwait": "KWT", "Russische Föderation": "RUS",
    "Vereinigte Staaten": "USA", "Libyen": "LBY", "Nigeria": "NGA", "Kasachstan": "KAZ", "China": "CHN",
    "Katar": "QAT", "Brasilien": "BRA", "Algerien": "DZA", "Guyana": "GUY", "Ecuador": "ECU",
    "Aserbaidschan": "AZE", "Norwegen": "NOR", "Deutschland": "DEU", "Turkmenistan": "TKM",
    "Mosambik": "MOZ", "Malaysia": "MYS", "Australien": "AUS", "Ägypten": "EGY", "Angola": "AGO",
    "Oman": "OMN", "Mexiko": "MEX", "Vereinigtes Königreich": "GBR", "Indien": "IND", "Indonesien": "IDN",
    "Usbekistan": "UZB", "Israel": "ISR", "Ukraine": "UKR", "Niederlande": "NLD", "Argentinien": "ARG",
    "Kolumbien": "COL", "Südsudan": "SSD", "Sudan": "SDN", "Jemen": "YEM", "Syrien": "SYR",
    "Vietnam": "VNM", "Thailand": "THA", "Peru": "PER", "Bolivien": "BOL", "Trinidad und Tobago": "TTO",
    "Kongo, Rep.": "COG", "Gabun": "GAB", "Äquatorialguinea": "GNQ", "Brunei": "BRN", "Papua-Neuguinea": "PNG",
    "Myanmar": "MMR", "Pakistan": "PAK", "Bangladesch": "BGD", "Rumänien": "ROU", "Italien": "ITA",
    "Polen": "POL", "Dänemark": "DNK", "Mauretanien": "MRT", "Senegal": "SEN", "Tansania": "TZA",
    "Zypern": "CYP", "Bahrain": "BHR", "Tunesien": "TUN", "Ghana": "GHA", "Kamerun": "CMR", "Tschad": "TCD",
    # World Mining Data (anglais)
    "Congo, D.R.": "COD", "Japan": "JPN", "Russia": "RUS", "United States": "USA", "Belgium": "BEL",
    "Germany": "DEU", "Canada": "CAN", "Korea, South": "KOR", "Korea, Rep.": "KOR",
    # AIE
    "Democratic Republic of Congo": "COD", "Viet Nam": "VNM", "Chile": "CHL", "Argentina": "ARG",
    "Australia": "AUS", "Finland": "FIN", "India": "IND", "Indonesia": "IDN", "Madagascar": "MDG",
    "Mozambique": "MOZ", "New Caledonia": "NCL", "Philippines": "PHL", "Sweden": "SWE", "Tanzania": "TZA",
    "Zimbabwe": "ZWE", "Brazil": "BRA", "Norway": "NOR", "South Africa": "ZAF", "Belgium ": "BEL",
}

def nb(x):
    try:
        return float(str(x).replace(",", ".").strip())
    except (TypeError, ValueError):
        return 0.0

def parts(lst, total, n, mini=1):
    """[(iso, valeur)] → texte JS [["ISO", %], …] (n premiers, ≥ mini %)."""
    lst = sorted([(p, v) for p, v in lst if p and v > 0], key=lambda t: -t[1])[:n]
    total = max(total, sum(v for _, v in lst))
    return "[" + ", ".join(f'["{p}", {r0(100 * v / total)}]' for p, v in lst if 100 * v / total >= mini - 0.5) + "]"

def valeurs(lst, n, arr):
    lst = sorted([(p, v) for p, v in lst if p and v > 0], key=lambda t: -t[1])[:n]
    return "[" + ", ".join(f'["{p}", {fmt(arr(v))}]' for p, v in lst) + "]"

def maj_entree(txt, tableau, cle, f):
    e = entree(txt, tableau, cle)
    if not e:
        raise RuntimeError(f"entrée {tableau}.{cle} introuvable")
    return txt[:e[0]] + f(txt[e[0]:e[1]]) + txt[e[1]:]

# ---------------------------------------------------------------- BGR
def bgr():
    cj = http.cookiejar.CookieJar()
    op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
    op.addheaders = [("User-Agent", "Mozilla/5.0 (atlas-donnees)")]
    for an in range(date.today().year + 1, date.today().year - 3, -1):
        url = (f"https://www.bgr.bund.de/DE/Themen/Rohstoffe/Downloads/Downloads_EN/Energiedaten/"
               f"energiedaten_{an}.xlsx?__blob=publicationFile")
        try:
            data = op.open(url, timeout=120).read()
        except Exception:  # noqa: BLE001
            continue
        if data[:2] == b"PK":
            chemin = os.path.join(TMP, "bgr.xlsx")
            open(chemin, "wb").write(data)
            return an, feuilles(chemin)
    raise RuntimeError("fichier Energiedaten du BGR introuvable")

def tableau_bgr(fs, prefixe):
    nom = next(n for n in fs if n.startswith(prefixe))
    lignes = fs[nom]
    annee = int(re.search(r"(20\d\d)", lignes[0][0] or nom).group(1))
    entete = lignes[1]
    pays, monde, inconnus = [], None, []
    for l in lignes[2:]:
        if len(l) < 3 or not l[1]:
            continue
        n = l[1].strip()
        if n == "Welt":
            monde = l
        elif re.fullmatch(r"\d+", (l[0] or "").strip()):
            if n in NOMS:
                pays.append((NOMS[n], l))
            else:
                inconnus.append(n)
    return annee, entete, pays, monde, inconnus

def gb_petrole(l):
    """Mt → milliards de barils, facteur selon le type de pétrole :
    7,33 b/t pour le brut conventionnel, le pétrole de schiste et le schiste bitumineux,
    6,29 b/t (≈ 1 m³/t) pour les sables bitumineux et le pétrole extra-lourd."""
    conv, schiste, sables, lourd, schb = (nb(l[i]) if i < len(l) else 0 for i in range(3, 8))
    if not (conv or schiste or sables or lourd or schb):
        return nb(l[2]) * 7.33 / 1000
    return ((conv + schiste + schb) * 7.33 + (sables + lourd) * 6.29) / 1000

def collecte_bgr(ress, profils, journal, rejets):
    an, fs = bgr()
    j = []
    a_p, _, pet, monde_p, inc1 = tableau_bgr(fs, "A-10")
    a_g, _, gaz, monde_g, inc2 = tableau_bgr(fs, "A-17")
    a_x, _, exp, monde_x, inc3 = tableau_bgr(fs, "A-13")
    for i in set(inc1 + inc2 + inc3):
        rejets.append(f"BGR : pays sans code « {i} »")
    res_p = {p: gb_petrole(l) for p, l in pet}
    res_g = {p: nb(l[2]) / 1000 for p, l in gaz}
    src = f"BGR Energiedaten {an}"

    def petrole(b):
        b = remplacer(b, "reserves", valeurs(res_p.items(), 6, r0))
        b = maj_origine(b, "reserves", f"{src} · fin {a_p}")
        b = remplacer(b, "exportateurs", valeurs([(p, nb(l[2])) for p, l in exp], 6, r0))
        b = re.sub(r'unite_export:\s*"[^"]*"', 'unite_export: "Mt de brut"', b, count=1)
        return maj_origine(b, "exportateurs", f"{src} · {a_x}")
    ress = maj_entree(ress, "SOURCES_ENERGIE", "petrole", petrole)

    def gaz_f(b):
        b = remplacer(b, "reserves", valeurs(res_g.items(), 6, r1))
        return maj_origine(b, "reserves", f"{src} · fin {a_g}")
    ress = maj_entree(ress, "SOURCES_ENERGIE", "gaz", gaz_f)
    j.append(f"BGR {an} : réserves pétrole (monde {r0(gb_petrole(monde_p))} Gb), gaz (monde "
             f"{r1(nb(monde_g[2]) / 1000)} Tm³), exportations de brut ({r0(nb(monde_x[2]))} Mt)")

    # profils : réserves des pays listés par le BGR (les 20 premiers + Allemagne)
    blocs = blocs_profils(profils)
    for iso in sorted(blocs, key=lambda i: -blocs[i][0]):
        d0, d1 = blocs[iso]
        bloc, chg = profils[d0:d1], []
        for champ, src_d, arr in (("reserves_petrole_gb", res_p, rsig), ("reserves_gaz_tm3", res_g, lambda v: round(v, 2))):
            if iso not in src_d:
                continue
            v, ancien = arr(src_d[iso]), lire_champ(bloc, champ)
            if ancien is None:
                continue
            if ancien >= 1 and not (1 / FACTEUR_REJET <= v / ancien <= FACTEUR_REJET):
                rejets.append(f"{iso}.{champ} : {fmt(ancien)} → {fmt(v)} rejeté (facteur > {FACTEUR_REJET})")
                continue
            if fmt(ancien) != fmt(v):
                chg.append(f"{champ} {fmt(ancien)}→{fmt(v)}")
            bloc = re.sub(r"(\b%s:\s*)-?[\d.]+" % champ, lambda m: m.group(1) + fmt(v), bloc, count=1)
        if iso in src_d or iso in res_g:
            bloc = re.sub(r"(annees: \{[^}]*?)(, reserves: \d{4})? \}", lambda m: m.group(1) + f", reserves: {a_p} }}", bloc, count=1)
        if chg:
            j.append(f"  {iso} : " + " · ".join(chg))
        profils = profils[:d0] + bloc + profils[d1:]
    journal.extend(j)
    return ress, profils

# ---------------------------------------------------------------- World Mining Data (germanium)
URL_WMD = ("https://www.world-mining-data.info/wmd/downloads/XLS/"
           "6.4.%20Production_of_Mineral_Raw_Materials_of_individual_Countries_by_Minerals.xlsx")

def collecte_germanium(ress, journal, rejets):
    chemin = os.path.join(TMP, "wmd.xlsx")
    open(chemin, "wb").write(get(URL_WMD, ua=True))
    lignes = feuilles(chemin)["Germanium"]
    entete = lignes[1]
    col = max(i for i, h in enumerate(entete) if h and re.fullmatch(r"20\d\d", h.strip()))
    an = int(entete[col])
    pays, total = [], None
    for l in lignes[2:]:
        if not l or not l[0]:
            continue
        if l[0].strip() == "Total":
            total = nb(l[col])
        elif l[0].strip() in NOMS:
            pays.append((NOMS[l[0].strip()], nb(l[col]) if col < len(l) else 0))
        else:
            rejets.append(f"World Mining Data : pays sans code « {l[0]} »")
    if not total:
        raise RuntimeError("total germanium absent")

    def f(b):
        b = remplacer(b, "production", fmt(r0(total)))
        b = remplacer(b, "annee", str(an))
        b = remplacer(b, "extraction", parts(pays, total, 6))
        return maj_origine(b, "extraction", f"World Mining Data · {an}")
    journal.append(f"germanium : {r0(total)} t ({an}, World Mining Data)")
    return maj_entree(ress, "MATERIAUX", "germanium", f)

# ---------------------------------------------------------------- Uranium (OWID / BGS)
URL_U = ("https://ourworldindata.org/grapher/minerals.csv?v=1&csvType=full&useColumnShortNames=false"
         "&mineral=uranium&metric=production&type=mine&measure=absolute")

def collecte_uranium(ress, journal, rejets):
    rows = list(csv.reader(io.StringIO(get(URL_U, ua=True).decode("utf-8"))))
    par_an = defaultdict(dict)
    for r in rows[1:]:
        if len(r) >= 4 and r[3]:
            par_an[int(r[2])][r[1]] = float(r[3])
    an = max(a for a, d in par_an.items() if "OWID_WRL" in d and len(d) > 8)
    d = par_an[an]
    monde = d["OWID_WRL"]
    pays = [(k, v) for k, v in d.items() if re.fullmatch(r"[A-Z]{3}", k)]

    def f(b):
        b = remplacer(b, "production", fmt(rsig(monde / 1000)))
        b = remplacer(b, "annee", str(an))
        b = remplacer(b, "extraction", parts(pays, monde, 6))
        return maj_origine(b, "extraction", f"BGS via Our World in Data · {an}")
    journal.append(f"uranium : {rsig(monde / 1000)} ktU ({an}, BGS via OWID)")
    return maj_entree(ress, "MATERIAUX", "uranium", f)

# ---------------------------------------------------------------- Raffinage (AIE)
IEA_MAT = {"Lithium": "lithium", "Cobalt": "cobalt", "Nickel": "nickel", "Copper": "cuivre",
           "Graphite": "graphite", "Magnet rare earth elements": "terres-rares"}

def collecte_raffinage(ress, journal, rejets):
    d = json.loads(get("https://api.iea.org/minerals?category=Material%20supply&flow=Refining"))
    d = [x for x in d if x.get("product") == "Total" and x.get("case") == "Base Case"
         and str(x.get("scenario", "")).startswith("Stated") and x.get("value") is not None]
    an = min(x["year"] for x in d)  # année de base (estimée), les suivantes sont des projections
    edition = re.sub(r"\D", "", d[0].get("mcm", "")) or str(an + 1)
    for mat, cle in IEA_MAT.items():
        lst = [x for x in d if x["material"] == mat and x["year"] == an]
        if not lst:
            rejets.append(f"AIE : {mat} absent")
            continue
        total = sum(x["value"] for x in lst)
        inc = [x["region"] for x in lst if x["region"] not in NOMS and x["region"] != "Other countries"]
        if inc:
            rejets.append(f"AIE : régions sans code {inc}")
        pays = [(NOMS.get(x["region"]), x["value"]) for x in lst]

        def f(b, pays=pays, total=total):
            b = remplacer(b, "raffinage", parts(pays, total, 5))
            return maj_origine(b, "raffinage", f"AIE GCMO {edition} · {an}")
        ress = maj_entree(ress, "MATERIAUX", cle, f)
        chn = next((v for p, v in pays if p == "CHN"), 0)
        journal.append(f"raffinage {cle} : Chine {r0(100 * chn / total)} % ({an}, AIE)")
    return ress

# ---------------------------------------------------------------- Bioénergie (ONU)
# bois de chauffage, bagasse, déchets animaux, liqueur noire, autres résidus végétaux,
# biocarburants liquides, biogaz. Le charbon de bois (5160) est exclu : le bois qui sert
# à le fabriquer est déjà compté dans le bois de chauffage.
BIO = ["5110", "5120", "5130", "5140", "5150", "5210", "5220", "5230", "5290", "5300"]

def collecte_bioenergie(ress, journal, rejets):
    iso_txt = open(os.path.join(RACINE, "assets/js/iso.js"), encoding="utf-8").read()
    m49 = {num: iso for iso, num in re.findall(r'"([A-Z]{3})":"(\d{3})"', iso_txt)}
    debut = date.today().year - 4
    url = ("https://data.un.org/ws/rest/data/UNSD,DF_UNDATA_ENERGY,1.2/A.." + "+".join(BIO) +
           f".GA/?startPeriod={debut}")
    req = urllib.request.Request(url, headers={"Accept": "application/vnd.sdmx.data+csv;version=1.0.0"})
    with urllib.request.urlopen(req, timeout=180) as r:
        rows = list(csv.DictReader(io.StringIO(r.read().decode("utf-8"))))
    tj = defaultdict(lambda: defaultdict(float))
    for x in rows:
        v = nb(x["OBS_VALUE"]) * 10 ** int(x["UNIT_MULT"] or 0)
        v = v if x["UNIT_MEASURE"] == "TJ" else v / 1000 * nb(x["CONVERSION_FACTOR"])
        iso = m49.get(x["REF_AREA"].zfill(3))
        if iso:
            tj[int(x["TIME_PERIOD"])][iso] += v
    an = max(a for a, d in tj.items() if len(d) >= 150)
    d = {p: v / 1e6 for p, v in tj[an].items()}  # EJ
    monde = sum(d.values())

    def f(b):
        b = remplacer(b, "production", fmt(r0(monde)))
        b = remplacer(b, "annee", str(an))
        b = remplacer(b, "producteurs", valeurs(d.items(), 8, r1))
        return maj_origine(b, "producteurs", f"ONU, Energy Statistics · {an}")
    journal.append(f"bioénergie : {r0(monde)} EJ ({an}, ONU, {len(d)} pays)")
    return maj_entree(ress, "SOURCES_ENERGIE", "bioenergie", f)

# ---------------------------------------------------------------- principal
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--diff", help="écrit dans ce dossier au lieu de remplacer les fichiers")
    args = ap.parse_args()
    os.makedirs(TMP, exist_ok=True)
    src = args.diff if args.diff and os.path.exists(os.path.join(args.diff, "ressources.js")) else None
    ress = open(os.path.join(src, "ressources.js") if src else F_RESS, encoding="utf-8").read()
    profils = open(os.path.join(src, "profils.js") if src else F_PROFILS, encoding="utf-8").read()
    journal, rejets = [], []
    etapes = [("BGR", lambda r, p: collecte_bgr(r, p, journal, rejets)),
              ("germanium", lambda r, p: (collecte_germanium(r, journal, rejets), p)),
              ("uranium", lambda r, p: (collecte_uranium(r, journal, rejets), p)),
              ("raffinage", lambda r, p: (collecte_raffinage(r, journal, rejets), p)),
              ("bioénergie", lambda r, p: (collecte_bioenergie(r, journal, rejets), p))]
    for nom, f in etapes:
        try:
            ress, profils = f(ress, profils)
        except Exception as e:  # noqa: BLE001 — une source en panne ne bloque pas les autres
            rejets.append(f"{nom} : source indisponible ou format changé ({e}) — chiffres conservés")
    print("\n".join(journal))
    if rejets:
        print("\nRejets / avertissements :\n- " + "\n- ".join(rejets))
    if args.dry_run:
        print("\n(mode essai : aucun fichier modifié)")
        return
    for chemin, contenu in ((F_PROFILS, profils), (F_RESS, ress)):
        cible = os.path.join(args.diff, os.path.basename(chemin)) if args.diff else chemin
        with open(cible, "w", encoding="utf-8") as fh:
            fh.write(contenu)
    print("\nFichiers écrits.")

if __name__ == "__main__":
    main()
