#!/usr/bin/env python3
"""
Prix de référence des énergies et matériaux (page Prix), sans IA et sans clé.
Écrit assets/data/prix.js : pour chaque indice, la dernière valeur publiée, la précédente
et un court historique. Sources ouvertes uniquement :
  - EIA via FRED (prix spot quotidiens et prix à la pompe hebdomadaires, États-Unis) ;
  - SMARD / Bundesnetzagentur (électricité, marché de la veille pour le lendemain, CC BY 4.0) ;
  - Commission européenne, Weekly Oil Bulletin (hebdomadaire) ;
  - Banque mondiale, Pink Sheet (mensuel, CC BY 4.0) ; FMI, PCPS (mensuel) ;
  - USGS, Mineral Commodity Summaries (annuel) ; IRENA via Our World in Data (annuel, CC BY).
Les cotations en direct ne passent pas par ici : la page les reçoit dans le navigateur (assets/js/prix.js).
Une source en panne n'efface rien : ses dernières valeurs connues sont conservées.

Usage : python3 scripts/collect_prix.py
"""
import csv, html, io, json, os, re, sys, tempfile, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import xlsx_simple

SORTIE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets/data/prix.js")
HISTO = 24  # nombre de points conservés pour la courbe

def get(url, ua="Mozilla/5.0 (atlas-prix)", essais=3):
    for i in range(essais):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": ua}), timeout=30) as r:
                return r.read()
        except Exception:  # noqa: BLE001
            if i == essais - 1:
                raise
            time.sleep(2 * (i + 1))

def nombre(x):
    try:
        return float(str(x).replace(",", "").strip())
    except ValueError:
        return None

def ligne(id_, cle, nom, detail, unite, freq, source, url, pts):
    """pts : [(date ISO « AAAA[-MM[-JJ]] », valeur)] en ordre chronologique."""
    pts = [(d, float(f"{v:.6g}")) for d, v in pts if v is not None]
    if len(pts) < 2:
        raise ValueError(f"{id_} : moins de deux valeurs")
    return {"id": id_, "cle": cle, "nom": nom, "detail": detail, "unite": unite, "freq": freq, "source": source, "url": url,
            "v": pts[-1][1], "d": pts[-1][0], "p": pts[-2][1], "dp": pts[-2][0], "h": [v for _, v in pts[-HISTO:]]}

# ---------- EIA via FRED ----------
FRED = [
    ("DCOILWTICO", "petrole", "WTI Cushing", "Prix spot, Oklahoma", "$/baril", "jour"),
    ("DCOILBRENTEU", "petrole", "Brent", "Prix spot, mer du Nord", "$/baril", "jour"),
    ("DHHNGSP", "gaz", "Henry Hub", "Prix spot, Louisiane", "$/MMBtu", "jour"),
    ("DGASNYH", "raffines", "Essence, New York", "Prix de gros spot", "$/gallon", "jour"),
    ("DGASUSGULF", "raffines", "Essence, golfe du Mexique", "Prix de gros spot", "$/gallon", "jour"),
    ("DDFUELNYH", "raffines", "Diesel, New York", "Très basse teneur en soufre, spot", "$/gallon", "jour"),
    ("DDFUELUSGULF", "raffines", "Diesel, golfe du Mexique", "Très basse teneur en soufre, spot", "$/gallon", "jour"),
    ("DHOILNYH", "raffines", "Fioul domestique, New York", "Prix de gros spot", "$/gallon", "jour"),
    ("DJFUELUSGULF", "raffines", "Kérosène, golfe du Mexique", "Carburant aérien, spot", "$/gallon", "jour"),
    ("DPROPANEMBTX", "raffines", "Propane, Mont Belvieu", "Prix spot, Texas", "$/gallon", "jour"),
    ("GASREGW", "raffines", "Essence à la pompe, États-Unis", "Ordinaire, moyenne nationale", "$/gallon", "semaine"),
    ("GASDESW", "raffines", "Diesel à la pompe, États-Unis", "Moyenne nationale", "$/gallon", "semaine"),
]
def fred():
    debut = (date.today() - timedelta(days=240)).isoformat()
    def une(f):
        s, cle, nom, det, u, fr = f
        r = list(csv.reader(io.StringIO(get(f"https://fred.stlouisfed.org/graph/fredgraph.csv?id={s}&cosd={debut}", ua="curl/8.5").decode())))[1:]
        return ligne(s, cle, nom, det, u, fr, "EIA (via FRED)", f"https://fred.stlouisfed.org/series/{s}", [(d, nombre(v)) for d, v in r])
    with ThreadPoolExecutor(4) as ex:
        return list(ex.map(une, FRED))

# ---------- Électricité : SMARD, moyenne journalière des prix du marché de la veille ----------
SMARD = [(4169, "Allemagne-Luxembourg"), (254, "France"), (4996, "Belgique"), (259, "Suisse"), (256, "Pays-Bas"), (4170, "Autriche"),
         (255, "Italie du Nord"), (252, "Danemark Ouest"), (253, "Danemark Est"), (4997, "Norvège Sud-Ouest"),
         (257, "Pologne"), (261, "Tchéquie"), (262, "Hongrie"), (260, "Slovénie")]
def smard():
    berlin = ZoneInfo("Europe/Berlin")
    def une(z):
        f, nom = z
        base = f"https://www.smard.de/app/chart_data/{f}/DE/"
        jours = {}
        for t in json.loads(get(base + "index_quarterhour.json"))["timestamps"][-4:]:
            for ms, v in json.loads(get(f"{base}{f}_DE_quarterhour_{t}.json"))["series"]:
                if v is not None:
                    jours.setdefault(datetime.fromtimestamp(ms / 1000, berlin).date().isoformat(), []).append(v)
        pts = [(d, round(sum(l) / len(l), 2)) for d, l in sorted(jours.items()) if len(l) >= 92]  # journées complètes
        return ligne(f"smard-{f}", "electricite", nom, "Marché de la veille, moyenne du jour de livraison", "€/MWh", "jour",
                     "Bundesnetzagentur | SMARD.de", "https://www.smard.de/home/marktdaten", pts)
    with ThreadPoolExecutor(3) as ex:
        return list(ex.map(une, SMARD))

def excel(contenu):
    with tempfile.NamedTemporaryFile(suffix=".xlsx") as f:
        f.write(contenu); f.flush()
        return xlsx_simple.feuilles(f.name)

# ---------- Commission européenne ----------
def bulletin():
    page = "https://energy.ec.europa.eu/data-and-analysis/weekly-oil-bulletin_en"
    lien = next(html.unescape(u) for u in re.findall(r'href="([^"]+)"', get(page).decode("utf-8", "ignore")) if "Prices_History" in u)
    f = excel(get("https://energy.ec.europa.eu" + lien if lien.startswith("/") else lien))["Prices with taxes"]
    tete = f[0]
    res = []
    for zone, zn in (("EU", "Union européenne"), ("FR", "France")):
        for p, nom, u in (("euro95", "Essence SP95", "€/1 000 L"), ("diesel", "Diesel", "€/1 000 L"), ("heating_oil", "Fioul domestique", "€/1 000 L"), ("LPG", "GPL carburant", "€/1 000 L")):
            col = f"{zone}_price_with_tax_{p}"
            if col not in tete:
                continue
            i = tete.index(col)
            pts = []
            for l in f[3:]:
                n = nombre(l[0]) if l and l[0] else None
                if n and len(l) > i and nombre(l[i]):
                    pts.append(((date(1899, 12, 30) + timedelta(days=int(n))).isoformat(), round(nombre(l[i]), 1)))
            res.append(ligne(f"bull-{zone}-{p}", "raffines", f"{nom}, {zn}", "Prix à la consommation, taxes comprises", u, "semaine",
                             "Commission européenne", page, sorted(pts)))
    return res

# ---------- Banque mondiale ----------
WB = {
    "Crude oil, average": ("petrole", "Pétrole brut, moyenne mondiale", "Moyenne Brent, Dubaï, WTI", "$/baril"),
    "Crude oil, Dubai": ("petrole", "Dubaï", "Moyenne mensuelle", "$/baril"),
    "Natural gas, Europe": ("gaz", "Gaz naturel, Europe", "Référence TTF, moyenne mensuelle", "$/MMBtu"),
    "Liquefied natural gas, Japan": ("gaz", "GNL importé, Japon", "Prix moyen des contrats", "$/MMBtu"),
    "Natural gas index": ("gaz", "Indice mondial du gaz", "Base 100 en 2010", "points"),
    "Coal, Australian": ("charbon", "Charbon vapeur, Australie", "Newcastle, moyenne mensuelle", "$/t"),
    "Coal, South African": ("charbon", "Charbon vapeur, Afrique du Sud", "Richards Bay, moyenne mensuelle", "$/t"),
    "Palm oil": ("bioenergie", "Huile de palme", "Matière première du biodiesel", "$/t"),
    "Soybean oil": ("bioenergie", "Huile de soja", "Matière première du biodiesel", "$/t"),
    "Rapeseed oil": ("bioenergie", "Huile de colza", "Matière première du biodiesel", "$/t"),
    "Maize": ("bioenergie", "Maïs", "Matière première de l’éthanol", "$/t"),
    "Urea": ("ammoniac", "Urée", "Principal dérivé de l’ammoniac", "$/t"),
    "Aluminum": ("aluminium", "Aluminium", "Moyenne mensuelle", "$/t"),
    "Iron ore, cfr spot": ("fer", "Minerai de fer", "Livré en Chine", "$/t sèche"),
    "Copper": ("cuivre", "Cuivre", "Moyenne mensuelle", "$/t"),
    "Tin": ("etain", "Étain", "Moyenne mensuelle", "$/t"),
    "Nickel": ("nickel", "Nickel", "Moyenne mensuelle", "$/t"),
    "Gold": ("or", "Or", "Moyenne mensuelle", "$/once"),
    "Platinum": ("platine", "Platine", "Moyenne mensuelle", "$/once"),
}
def banque_mondiale():
    page = "https://www.worldbank.org/en/research/commodity-markets"
    lien = next(u for u in re.findall(r'href="([^"]+)"', get(page).decode("utf-8", "ignore")) if "Historical-Data-Monthly" in u)
    f = excel(get(lien))["Monthly Prices"]
    k = next(i for i, l in enumerate(f) if "Crude oil, average" in l)
    tete = [re.sub(r"\s*\*+$", "", (x or "")).strip() for x in f[k]]
    res = []
    for col, (cle, nom, det, u) in WB.items():
        i = tete.index(col)
        pts = [(l[0].replace("M", "-"), nombre(l[i])) for l in f[k + 1:] if l and re.fullmatch(r"\d{4}M\d\d", str(l[0] or "")) and len(l) > i]
        res.append(ligne("bm-" + re.sub(r"\W+", "-", col.lower()), cle, nom, det, u, "mois", "Banque mondiale", page, pts))
    return res

# ---------- FMI (unités vérifiées par l'ordre de grandeur) ----------
FMI = {
    "PNGASJP": ("gaz", "GNL, Asie", "Prix spot, moyenne mensuelle", "$/MMBtu"),
    "PURAN": ("uranium", "Uranium (U₃O₈)", "Moyenne mensuelle", "$/livre"),
    "PLITH": ("lithium", "Lithium métal", "99 %, qualité batterie", "$/t"),
    "PCOBA": ("cobalt", "Cobalt", "Moyenne mensuelle", "$/t"),
    "PMANGELE": ("manganese", "Manganèse électrolytique", "Moyenne mensuelle", "$/t"),
    "PREODOM": ("terres-rares", "Carbonate de terres rares", "42-45 % d’oxydes, marché chinois", "$/t"),
    "PSILLUMP": ("silicium", "Silicium métal", "Moyenne mensuelle", "$/t"),
    "PVANPENT": ("vanadium", "Pentoxyde de vanadium", "Livré Europe du Nord-Ouest", "$/t"),
    "PCHROM": ("chrome", "Chrome métal", "99,2 %", "$/t"),
    "PPALLA": ("platine", "Palladium", "Moyenne mensuelle", "$/once"),
}
def fmi():
    x = get(f"https://api.imf.org/external/sdmx/2.1/data/IMF.RES,PCPS/G001..USD.M?startPeriod={date.today().year - 2}-01").decode()
    s = {re.search(r'INDICATOR="(\w+)"', a)[1]: re.findall(r'TIME_PERIOD="(\d{4})-M(\d\d)"[^>]*?OBS_VALUE="([^"]+)"', b)
         for a, b in re.findall(r"<Series ([^>]*)>(.*?)</Series>", x, re.S)}
    return [ligne("fmi-" + k.lower(), cle, nom, det, u, "mois", "FMI, PCPS", "https://data.imf.org/en/datasets/IMF.RES:PCPS",
                  sorted((f"{a}-{m}", nombre(v)) for a, m, v in s[k])) for k, (cle, nom, det, u) in FMI.items()]

# ---------- USGS : (chapitre, début ou fragment du libellé) ----------
USGS = [
    ("LITHIUM", "battery-grade lithium carbonate", "lithium", "Carbonate de lithium", "Qualité batterie, prix réel moyen", "$/t"),
    ("COBALT", "London Metal Exchange", "cobalt", "Cobalt LME", "Comptant, moyenne annuelle", "$/livre"),
    ("GRAPHITE (NATURAL)", "Flake", "graphite", "Graphite en paillettes", "Valeur moyenne des importations américaines", "$/t"),
    ("GRAPHITE (NATURAL)", "Amorphous", "graphite", "Graphite amorphe", "Valeur moyenne des importations américaines", "$/t"),
    ("RARE EARTHS", "(NdPr) oxide", "terres-rares", "Oxyde de néodyme-praséodyme", "99 % minimum", "$/kg"),
    ("RARE EARTHS", "Neodymium oxide", "terres-rares", "Oxyde de néodyme", "99,5 % minimum", "$/kg"),
    ("RARE EARTHS", "Praseodymium oxide", "terres-rares", "Oxyde de praséodyme", "99,99 % minimum", "$/kg"),
    ("RARE EARTHS", "Cerium oxide", "terres-rares", "Oxyde de cérium", "99,5 % minimum", "$/kg"),
    ("RARE EARTHS", "Lanthanum oxide", "terres-rares", "Oxyde de lanthane", "99,5 % minimum", "$/kg"),
    ("RARE EARTHS (Heavy)", "Dysprosium oxide", "terres-rares", "Oxyde de dysprosium", "99,5 % minimum", "$/kg"),
    ("RARE EARTHS (Heavy)", "Terbium oxide", "terres-rares", "Oxyde de terbium", "99,99 % minimum", "$/kg"),
    ("GALLIUM", "average unit value of imports", "gallium", "Gallium", "Valeur moyenne des importations américaines", "$/kg"),
    ("GERMANIUM", "Germanium metal", "germanium", "Germanium métal", "Moyenne annuelle", "$/kg"),
    ("GERMANIUM", "Germanium dioxide", "germanium", "Dioxyde de germanium", "Moyenne annuelle", "$/kg"),
    ("MANGANESE", "manganese content", "manganese", "Minerai de manganèse", "Livré en Chine", "$/unité de tonne"),
    ("SILICON", "Silicon metal", "silicium", "Silicium métal, États-Unis", "Moyenne annuelle", "¢/livre"),
    ("SILICON", "Ferrosilicon, 75%", "silicium", "Ferrosilicium 75 %", "Moyenne annuelle", "¢/livre"),
    ("PLATINUM-GROUP METALS", "Rhodium", "platine", "Rhodium", "Moyenne annuelle", "$/once"),
    ("PLATINUM-GROUP METALS", "Iridium", "platine", "Iridium", "Moyenne annuelle", "$/once"),
    ("PLATINUM-GROUP METALS", "Ruthenium", "platine", "Ruthénium", "Moyenne annuelle", "$/once"),
    ("TUNGSTEN", "concentrate", "tungstene", "Concentré de tungstène", "Entrepôt Rotterdam, par unité de WO₃", "$/unité de tonne"),
    ("ANTIMONY", "metal, average", "antimoine", "Antimoine métal", "Moyenne annuelle", "$/livre"),
    ("MAGNESIUM METAL", "European free market", "magnesium", "Magnésium, Europe", "Marché libre, moyenne annuelle", "$/t"),
    ("MAGNESIUM METAL", "U.S. spot Western", "magnesium", "Magnésium, États-Unis", "Prix spot, moyenne annuelle", "$/livre"),
    ("ALUMINUM", "ingot", "aluminium", "Aluminium, marché américain", "Lingot, prix spot moyen", "¢/livre"),
    ("BAUXITE AND ALUMINA", "free alongside ship", "aluminium", "Bauxite", "Valeur moyenne des importations américaines", "$/t"),
    ("BAUXITE AND ALUMINA", "imports, f.a.s.", "aluminium", "Alumine", "Valeur moyenne des importations américaines", "$/t"),
    ("FLUORSPAR", "Acid grade", "fluorine", "Fluorine acide", "Valeur moyenne des importations américaines", "$/t"),
    ("FLUORSPAR", "Metallurgical grade", "fluorine", "Fluorine métallurgique", "Valeur moyenne des importations américaines", "$/t"),
    ("TITANIUM AND TITANIUM DIOXIDE", "dollars per kilogram", "titane", "Éponge de titane", "Moyenne annuelle", "$/kg"),
    ("TITANIUM AND TITANIUM DIOXIDE", "dollars per metric ton", "titane", "Dioxyde de titane (pigment)", "Moyenne annuelle", "$/t"),
    ("TITANIUM MINERAL CONCENTRATES", "Rutile", "titane", "Rutile", "Départ Australie", "$/t"),
    ("TITANIUM MINERAL CONCENTRATES", "Ilmenite and leucoxene", "titane", "Ilménite", "Départ Australie", "$/t"),
    ("NIOBIUM (COLUMBIUM)", "ferroniobium", "niobium", "Ferroniobium", "Valeur unitaire moyenne", "$/kg"),
    ("TANTALUM", "tantalite", "tantale", "Tantalite", "Par kilo d’oxyde contenu (Ta₂O₅)", "$/kg"),
    ("CHROMIUM", "Chromite ore", "chrome", "Minerai de chromite", "Moyenne annuelle", "$/t"),
    ("CHROMIUM", "Ferrochromium", "chrome", "Ferrochrome", "Par livre de chrome contenu", "$/livre"),
    ("NITROGEN (FIXED)AMMONIA", "Gulf Coast", "ammoniac", "Ammoniac, golfe du Mexique", "Franco à bord, moyenne annuelle", "$/tonne courte"),
]
def usgs():
    item = json.loads(get("https://www.sciencebase.gov/catalog/item/69837e43b66b01367d7ec7c7?format=json"))
    f = next(f for f in item["files"] if re.search(r"MCS\d{4}_Commodities_Data\.csv", f["name"]))
    rows = [r for r in csv.DictReader(io.StringIO(get(f.get("downloadUri") or f["url"]).decode("latin-1"))) if r["Statistics"] == "Price"]
    for r in rows:  # le CSV contient des tirets non ASCII dans certains chapitres
        r["MCS chapter"] = re.sub(r"[^\x20-\x7e]", "", r["MCS chapter"])
    res = []
    for n, (chap, frag, cle, nom, det, u) in enumerate(USGS):
        libs = sorted({r["Statistics_detail"] for r in rows if r["MCS chapter"].strip() == chap and frag in r["Statistics_detail"]})
        if len(libs) != 1:
            print(f"⚠ USGS {chap} / {frag} : {len(libs)} libellés", file=sys.stderr); continue
        pts = sorted((r["Year"], nombre(r["Value"])) for r in rows if r["MCS chapter"].strip() == chap and r["Statistics_detail"] == libs[0])
        res.append(ligne("usgs-" + re.sub(r"\W+", "-", (chap + "-" + frag).lower()).strip("-"), cle, nom, det, u, "an", "USGS, MCS",
                         "https://www.usgs.gov/centers/national-minerals-information-center/mineral-commodity-summaries", pts))
    return res

# ---------- IRENA via Our World in Data : coûts de production, faute de prix de marché ----------
def irena():
    res = []
    def monde(slug):
        return [r for r in csv.DictReader(io.StringIO(get(f"https://ourworldindata.org/grapher/{slug}.csv?csvType=full").decode())) if r["Entity"] == "World"]
    lcoe = monde("levelized-cost-of-energy")
    for col, cle, nom in (("Hydropower", "hydro", "Hydroélectricité"), ("Onshore wind", "eolien", "Éolien terrestre"), ("Offshore wind", "eolien", "Éolien en mer"),
                          ("Solar photovoltaic", "solaire", "Solaire photovoltaïque"), ("Concentrated solar power", "solaire", "Solaire à concentration"),
                          ("Geothermal", "geothermie", "Géothermie"), ("Bioenergy", "bioenergie", "Électricité de biomasse")):
        res.append(ligne("irena-" + re.sub(r"\W+", "-", col.lower()), cle, nom, "Coût de production, moyenne mondiale", "$/MWh", "an", "IRENA (via Our World in Data)",
                         "https://ourworldindata.org/grapher/levelized-cost-of-energy", sorted((r["Year"], nombre(r[col]) * 1000 if nombre(r[col]) else None) for r in lcoe)))
    res.append(ligne("irena-modules", "solaire", "Module photovoltaïque", "Coût moyen mondial", "$/W", "an", "IRENA (via Our World in Data)",
                     "https://ourworldindata.org/grapher/solar-pv-prices", sorted((r["Year"], nombre(r["Solar PV module cost"])) for r in monde("solar-pv-prices"))))
    return res

SOURCES = {"FRED": fred, "SMARD": smard, "Commission européenne": bulletin, "Banque mondiale": banque_mondiale, "FMI": fmi, "USGS": usgs, "IRENA": irena}

def ancien():
    if not os.path.exists(SORTIE):
        return []
    m = re.search(r"const PRIX = (\[.*\]);", open(SORTIE, encoding="utf-8").read(), re.S)
    return json.loads(m[1]) if m else []

def main():
    avant = ancien()
    def lancer(kv):
        try:
            return kv[0], kv[1](), None
        except Exception as e:  # noqa: BLE001 — une source en panne ne bloque pas les autres
            return kv[0], [], repr(e)
    with ThreadPoolExecutor(7) as ex:
        res = list(ex.map(lancer, SOURCES.items()))
    lignes = []
    for nom, l, err in res:
        for x in l:
            x["col"] = nom
        obtenus = {x["id"] for x in l}
        gardes = [x for x in avant if x["col"] == nom and x["id"] not in obtenus]
        lignes += l + gardes
        print(f"{nom} : {len(l)} indices" + (f", {len(gardes)} conservés" if gardes else "") + (f" ⚠ {err}" if err else ""))
    if not any(l for _, l, _ in res):
        sys.exit("Aucune source joignable : fichier conservé.")
    if lignes == avant:
        print("Aucun prix nouveau."); return
    meta = {"majT": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%MZ")}
    with open(SORTIE, "w", encoding="utf-8") as f:
        f.write("/* Généré par scripts/collect_prix.py — ne pas modifier à la main. */\n"
                f"const PRIX_META = {json.dumps(meta)};\nconst PRIX = [\n" + ",\n".join(json.dumps(x, ensure_ascii=False, separators=(",", ":")) for x in lignes) + "\n];\n")
    print(f"{len(lignes)} indices écrits.")

if __name__ == "__main__":
    main()
