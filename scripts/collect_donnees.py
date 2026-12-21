#!/usr/bin/env python3
"""
Mise à jour automatique des chiffres de l'Atlas (sans IA).

Sources (toutes officielles, gratuites, interrogées par API ou fichier ouvert) :
  - Our World in Data (fichiers CSV ouverts), qui republie à l'identique :
      Energy Institute (bilan primaire et mix, méthode de substitution),
      Ember (électricité et son mix), Global Carbon Project (CO2).
  - EIA, International Energy Statistics (API v2, clé EIA_API_KEY) :
      production pétrole/gaz/charbon, rapport production/consommation
      (taux de dépendance), classements mondiaux pétrole/gaz/charbon.
  - Banque mondiale (API ouverte) : population.
  - USGS, Mineral Commodity Summaries (fichier CSV de ScienceBase) :
      production mondiale, parts d'extraction et de réserves des matériaux
      (dict MAT) ; parts de raffinage quand l'USGS publie une production
      métal par pays (aluminium primaire, éponge de titane) ; production
      mondiale et premiers producteurs d'ammoniac (énergie « ammoniac »,
      en Mt d'azote contenu).

Le script modifie EN PLACE uniquement les valeurs chiffrées de
assets/data/profils.js et assets/data/ressources.js ; les textes,
réserves pétrole/gaz, sites, etc. ne sont jamais touchés. Le raffinage
n'est réécrit que pour les matériaux dotés d'une option « raffinage » dans
MAT (celui du lithium, cobalt, nickel, cuivre, graphite et des terres rares
vient de l'AIE, via collect_complements.py). Un matériau ou l'entrée
« ammoniac » absents du fichier sont simplement ignorés.

Usage :
  python3 scripts/collect_donnees.py --dry-run   # affiche les écarts, n'écrit rien
  python3 scripts/collect_donnees.py             # écrit les fichiers
Garde-fous : un chiffre qui varie de plus de SEUIL_ALERTE est signalé ;
un facteur supérieur à FACTEUR_REJET est rejeté (la valeur actuelle est conservée).
"""
import argparse, csv, io, json, os, re, sys, time, urllib.parse, urllib.request
from collections import defaultdict

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F_PROFILS = os.path.join(RACINE, "assets/data/profils.js")
F_RESS = os.path.join(RACINE, "assets/data/ressources.js")
QBTU_EJ = 1.05506
UA = {"User-Agent": "atlas-donnees/1.0"}
SEUIL_ALERTE = 0.25   # ±25 % : signalé
FACTEUR_REJET = 3     # ×3 ou ÷3 sur une valeur ≥ 10 : rejeté (valeur conservée)
DERIVES = {"dependance_pct", "conso_gj_hab", "prod_ej"}  # recalculés, suivent leurs composantes
# Bilans incluant la biomasse traditionnelle (base AIE) : l'EIA ne la compte pas,
# leur bilan primaire n'est donc pas remplacé (le reste l'est).
BILAN_EXCLU = {"NGA", "COD"}

# ---------------------------------------------------------------- réseau
def get(url, tentatives=4, ua=False):
    for i in range(tentatives):
        try:  # l'EIA refuse les User-Agent personnalisés ; ScienceBase les exige
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA if ua else {}), timeout=120) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            if i == tentatives - 1:
                raise RuntimeError(f"échec réseau : {url.split('?')[0]} ({e})") from None
            time.sleep(5 * (i + 1))

def num(v):
    try:
        return float(v)
    except (TypeError, ValueError):
        return None

_cache = {}
def eia(produit, activite, unite, debut):
    """{ISO3: {année: valeur}} pour tous les pays (+ WORL)."""
    cle = (produit, activite, unite)
    if cle in _cache:
        return _cache[cle]
    k = os.environ.get("EIA_API_KEY")
    if not k:
        sys.exit("EIA_API_KEY absente de l'environnement.")
    res, offset = defaultdict(dict), 0
    while True:
        p = {"api_key": k, "frequency": "annual", "data[0]": "value", "start": str(debut),
             "facets[productId][]": produit, "facets[activityId][]": activite,
             "facets[unit][]": unite, "length": "5000", "offset": str(offset)}
        r = json.loads(get("https://api.eia.gov/v2/international/data/?" + urllib.parse.urlencode(p)))["response"]
        for x in r["data"]:
            v = num(x["value"])
            if v is not None:
                res[x["countryRegionId"]][int(x["period"])] = v
        offset += len(r["data"])
        if not r["data"] or offset >= int(r["total"]):
            break
    _cache[cle] = res
    return res

def annee_commune(series, pays, min_part=0.85):
    """Dernière année renseignée pour au moins min_part des pays."""
    compte = defaultdict(int)
    for p in pays:
        for a in series.get(p, {}):
            compte[a] += 1
    ok = [a for a, n in compte.items() if n >= min_part * len(pays)]
    return max(ok) if ok else None

# ---------------------------------------------------------------- lecture/écriture JS
def blocs_profils(txt):
    pos = [(m.group(1), m.start()) for m in re.finditer(r'^  "([A-Z]{3})": \{', txt, re.M)]
    fin = txt.rindex("};")
    return {iso: (d, pos[i + 1][1] if i + 1 < len(pos) else fin) for i, (iso, d) in enumerate(pos)}

def lire_champ(bloc, champ):
    m = re.search(r"\b%s:\s*(-?[\d.]+)" % champ, bloc)
    return float(m.group(1)) if m else None

def fmt(v):
    if isinstance(v, float) and v.is_integer():
        v = int(v)
    return str(v)

def r1(v): return round(v, 1)
def r0(v): return int(round(v))
def rsig(v):  # entier si ≥ 10, une décimale sinon
    return r0(v) if abs(v) >= 10 else r1(v)

def part(v):  # part de mix : entier, ou demi-point sous 1 %
    return r0(v) if v >= 1 else round(v * 2) / 2

def mix_txt(d, ordre):
    return "{ " + ", ".join(f"{k}: {fmt(d[k])}" for k in ordre) + " }"

ORDRE_PRIM = ["petrole", "gaz", "charbon", "nucleaire", "hydro", "eolien", "solaire", "bio_autres"]
ORDRE_ELEC = ["charbon", "gaz", "petrole", "nucleaire", "hydro", "eolien", "solaire", "bio_autres"]

def parts_mix(valeurs, total, ordre):
    """Parts arrondies ; bio_autres absorbe l'écart d'arrondi (borné à 0)."""
    d = {k: part(100 * valeurs.get(k, 0) / total) for k in ordre if k != "bio_autres"}
    reste = 100 - sum(d.values())
    d["bio_autres"] = part(max(0.0, reste))
    return d

# ---------------------------------------------------------------- Our World in Data
# OWID republie à l'identique : Energy Institute (bilan primaire, méthode de
# substitution), Ember (électricité) et Global Carbon Project (CO2).
URL_OWID_E = "https://raw.githubusercontent.com/owid/energy-data/master/owid-energy-data.csv"
URL_OWID_C = "https://raw.githubusercontent.com/owid/co2-data/master/owid-co2-data.csv"
TWH_EJ = 0.0036

def owid(url, colonnes):
    """{ISO3 ou 'WORLD': {année: {col: valeur}}}"""
    res = defaultdict(dict)
    for r in csv.DictReader(io.StringIO(get(url).decode("utf-8"))):
        cle = r["iso_code"] or ("WORLD" if r["country"] == "World" else None)
        if not cle:
            continue
        v = {c: num(r.get(c)) for c in colonnes}
        if any(x is not None for x in v.values()):
            res[cle][int(r["year"])] = v
    return res

def derniere(series, iso, col, max_annee=None):
    ans = [a for a, v in series.get(iso, {}).items() if v.get(col) is not None and (max_annee is None or a <= max_annee)]
    return max(ans) if ans else None

def annee_owid(series, pays, col, min_part=0.85):
    compte = defaultdict(int)
    for p in pays:
        for a, v in series.get(p, {}).items():
            if v.get(col) is not None:
                compte[a] += 1
    ok = [a for a, n in compte.items() if n >= min_part * len(pays)]
    return max(ok) if ok else None

COL_PRIM = {"petrole": ["oil_consumption"], "gaz": ["gas_consumption"], "charbon": ["coal_consumption"],
            "nucleaire": ["nuclear_consumption"], "hydro": ["hydro_consumption"], "eolien": ["wind_consumption"],
            "solaire": ["solar_consumption"]}
COL_ELEC = {"charbon": ["coal_electricity"], "gaz": ["gas_electricity"], "petrole": ["oil_electricity"],
            "nucleaire": ["nuclear_electricity"], "hydro": ["hydro_electricity"], "eolien": ["wind_electricity"],
            "solaire": ["solar_electricity"]}

# ---------------------------------------------------------------- collecte profils
def collecte_profils(pays, journal):
    cols_e = ["primary_energy_consumption", "electricity_generation"] + \
        [c for d in (COL_PRIM, COL_ELEC) for l in d.values() for c in l]
    OE = owid(URL_OWID_E, cols_e)
    OC = owid(URL_OWID_C, ["co2"])
    S = lambda p, a, u: eia(p, a, u, 2012)
    conso_eia, prod_eia = S("44", "2", "QBTU"), S("44", "1", "QBTU")
    brut, lgn = S("57", "1", "TBPD"), S("58", "1", "TBPD")
    gaz, charbon = S("26", "1", "BCM"), S("7", "1", "MT")

    A = {"bilan": annee_owid(OE, pays, "primary_energy_consumption"),
         "production": annee_commune(brut, pays, 0.5),
         "electricite": annee_owid(OE, pays, "electricity_generation", 0.5),
         "co2": annee_owid(OC, pays, "co2")}
    pop = {}
    url = ("https://api.worldbank.org/v2/country/" + ";".join(pays) +
           "/indicator/SP.POP.TOTL?format=json&mrv=1&per_page=500")
    for x in json.loads(get(url))[1] or []:
        if x["value"] is not None:
            pop[x["countryiso3code"]] = (int(x["date"]), x["value"] / 1e6)
    A["population"] = max(a for a, _ in pop.values())
    journal.append(f"Années retenues : {A}")

    sortie = {}
    for p in pays:
        c, an = {}, dict(A)
        ab, ap = A["bilan"], A["production"]
        val = lambda s, a: s.get(p, {}).get(a)
        o = lambda a, col: OE.get(p, {}).get(a, {}).get(col)
        if p in pop:
            c["population_m"] = rsig(pop[p][1])
        mixp = tend = None
        pec = o(ab, "primary_energy_consumption")
        if p not in BILAN_EXCLU and pec:
            cj = pec * TWH_EJ
            c["conso_ej"] = r1(cj)
            # Production primaire : l'Energy Institute ne la publie pas. On prend le solde
            # importateur net de l'EIA (conso − prod) et on l'applique à la consommation EI :
            # l'écart de méthode EI/EIA porte sur l'électricité primaire, produite sur place.
            ce, pe = val(conso_eia, ab), val(prod_eia, ab)
            if ce and pe is not None:
                net = (ce - pe) * QBTU_EJ
                c["prod_ej"] = r1(max(0.0, cj - net))
                c["dependance_pct"] = r0(net / cj * 100)
            if p in pop:
                c["conso_gj_hab"] = r0(cj * 1000 / pop[p][1])
            mixp = parts_mix({k: sum(o(ab, x) or 0 for x in l) for k, l in COL_PRIM.items()}, pec, ORDRE_PRIM)
            tend = [(a, r1(o(a, "primary_energy_consumption") * TWH_EJ)) for a in range(ab - 8, ab + 1, 2)
                    if o(a, "primary_energy_consumption")]
        else:
            an["bilan"] = None
        b, l = val(brut, ap), val(lgn, ap)
        if b is not None:
            c["petrole_prod_kbj"] = r0(b + (l or 0))
        if val(gaz, ap) is not None:
            c["gaz_prod_gm3"] = rsig(val(gaz, ap))
        if val(charbon, ap) is not None:
            c["charbon_prod_mt"] = rsig(val(charbon, ap) / 1000)
        ae = derniere(OE, p, "electricity_generation", A["electricite"])
        mixe = None
        if ae and ae >= A["electricite"] - 1:
            e = o(ae, "electricity_generation")
            c["elec_twh"] = r0(e)
            an["electricite"] = ae
            if e:
                mixe = parts_mix({k: sum(o(ae, x) or 0 for x in l) for k, l in COL_ELEC.items()}, e, ORDRE_ELEC)
        ac = derniere(OC, p, "co2", A["co2"])
        if ac and ac >= A["co2"] - 1:
            c["co2_mt"] = r0(OC[p][ac]["co2"])
            an["co2"] = ac
        sortie[p] = {"chiffres": c, "mix_primaire": mixp, "mix_elec": mixe, "tendance": tend, "annees": an}
    return A, sortie, OE

def appliquer_profils(txt, A, donnees, journal, rejets):
    blocs = blocs_profils(txt)
    for iso in sorted(blocs, key=lambda i: -blocs[i][0]):  # de la fin vers le début
        if iso not in donnees:
            continue
        d0, d1 = blocs[iso]
        bloc, nv = txt[d0:d1], donnees[iso]
        lignes = []
        for champ, v in nv["chiffres"].items():
            ancien = lire_champ(bloc, champ)
            if ancien is None:
                continue
            if champ not in DERIVES and abs(ancien) >= 10 and not (1 / FACTEUR_REJET <= v / ancien <= FACTEUR_REJET):
                rejets.append(f"{iso}.{champ} : {fmt(ancien)} → {fmt(v)} rejeté (facteur > {FACTEUR_REJET})")
                continue
            if fmt(ancien) != fmt(v):
                alerte = " ⚠" if ancien and abs(v - ancien) / abs(ancien) > SEUIL_ALERTE else ""
                lignes.append(f"{champ} {fmt(ancien)}→{fmt(v)}{alerte}")
            bloc = re.sub(r"(\b%s:\s*)-?[\d.]+" % champ, lambda m: m.group(1) + fmt(v), bloc, count=1)
        for cle, ordre in (("mix_primaire", ORDRE_PRIM), ("mix_elec", ORDRE_ELEC)):
            if nv[cle]:
                s = sum(nv[cle].values())
                if not 97 <= s <= 103:
                    rejets.append(f"{iso}.{cle} somme {s} hors 97–103, ignoré")
                    continue
                bloc = re.sub(r"(%s:\s*)\{[^}]*\}" % cle, lambda m: m.group(1) + mix_txt(nv[cle], ordre), bloc, count=1)
        if nv["tendance"] and len(nv["tendance"]) >= 4:
            t = "[ " + ", ".join(f"[{a}, {fmt(v)}]" for a, v in nv["tendance"]) + " ]"
            bloc = re.sub(r"(tendance:\s*)\[.*?\]\s*\]", lambda m: m.group(1) + t, bloc, count=1, flags=re.S)
        # années par rubrique
        an = dict(nv["annees"])
        if an["bilan"] is None:
            an["bilan"] = int(lire_champ(bloc, "annee"))
        else:
            bloc = re.sub(r"(\bannee:\s*)\d{4}", lambda m: m.group(1) + str(A["bilan"]), bloc, count=1)
        an_txt = "annees: { " + ", ".join(f"{k}: {v}" for k, v in an.items()) + " },"
        if "annees:" in bloc:
            bloc = re.sub(r"annees:\s*\{[^}]*\},", an_txt, bloc, count=1)
        else:
            bloc = re.sub(r"(\n(\s*)annee:\s*\d{4},)", lambda m: m.group(1) + "\n" + m.group(2) + an_txt, bloc, count=1)
        if lignes:
            journal.append(f"{iso} : " + " · ".join(lignes))
        txt = txt[:d0] + bloc + txt[d1:]
    return txt

# ---------------------------------------------------------------- ressources : énergies
def entree(txt, tableau, cle):
    """(début, fin) de l'objet { cle: "..." } dans le tableau JS donné."""
    t0 = txt.index(f"const {tableau} = [")
    t1 = txt.index("\n];", t0)
    m = re.search(r'\n  \{\n\s*cle: "%s"' % re.escape(cle), txt[t0:t1])
    if not m:
        return None
    d = t0 + m.start()
    f = txt.find("\n  },", d + 1)
    f = t1 if f == -1 or f > t1 else f
    return d, f

def remplacer(bloc, champ, valeur_js):
    pat = r"(\b%s:\s*)(\[\[.*?\]\]|-?[\d.]+|\d{4})" % champ
    return re.sub(pat, lambda m: m.group(1) + valeur_js, bloc, count=1, flags=re.S)

def maj_origine(bloc, champ, texte):
    """Inscrit la source d'un bloc (affichée sur le site) dans le champ « origine »."""
    m = re.search(r"\n(\s*)origine: \{([^}]*)\},", bloc)
    d = dict(re.findall(r'(\w+): "([^"]*)"', m.group(2))) if m else {}
    d[champ] = texte
    ligne = "origine: { " + ", ".join(f'{k}: "{v}"' for k, v in d.items()) + " },"
    if m:
        return bloc[:m.start()] + "\n" + m.group(1) + ligne + bloc[m.end():]
    m = re.search(r"\n(\s*)[^\n]*\bannee:\s*\d{4},[^\n]*", bloc)
    return bloc[:m.end()] + "\n" + m.group(1) + ligne + bloc[m.end():]

def classement(series, annee, n, div=1.0, arr=rsig, valides=None):
    lst = [(p, v[annee] / div) for p, v in series.items()
           if len(p) == 3 and annee in v and v[annee] > 0 and (valides is None or p in valides)]
    lst.sort(key=lambda x: -x[1])
    return "[" + ", ".join(f'["{p}", {fmt(arr(v))}]' for p, v in lst[:n]) + "]"

def collecte_energies(txt, iso_valides, journal, OE):
    debut = 2018
    out = []
    def maj(cle, serie, div, arr, prod_div=None, exports=None, source="EIA"):
        e = entree(txt, "SOURCES_ENERGIE", cle)
        a = annee_commune({"x": serie.get("WORL", {})}, ["x"], 1)
        if not e or a is None:
            return
        tot = serie["WORL"][a] / (prod_div or div)
        bloc = txt[e[0]:e[1]]
        avant = (re.search(r"production:\s*([\d.]+)", bloc).group(1), re.search(r"annee:\s*(\d{4})", bloc).group(1))
        bloc = remplacer(bloc, "production", fmt(arr(tot)))
        bloc = remplacer(bloc, "annee", str(a))
        bloc = remplacer(bloc, "producteurs", classement(serie, a, 8, div, arr, iso_valides))
        bloc = maj_origine(bloc, "producteurs", f"{source} · {a}")
        if exports:
            s, d = exports
            ae = max((y for y in s.get("WORL", {})), default=a)
            ae = a if a in s.get("WORL", {}) else ae
            bloc = remplacer(bloc, "exportateurs", classement(s, ae, 6, d, rsig, iso_valides))
            bloc = maj_origine(bloc, "exportateurs", f"EIA · {ae}")
        journal.append(f"{cle} : production {avant[0]} ({avant[1]}) → {fmt(arr(tot))} ({a})")
        out.append((e, bloc))
    liq = defaultdict(dict)
    for s in (eia("57", "1", "TBPD", debut), eia("58", "1", "TBPD", debut)):
        for p, v in s.items():
            for a, x in v.items():
                liq[p][a] = liq[p].get(a, 0) + x
    for p in list(liq):  # ne garder que les années où le brut est renseigné
        liq[p] = {a: x for a, x in liq[p].items() if a in eia("57", "1", "TBPD", debut).get(p, {})}
    maj("petrole", liq, 1000, r1)
    maj("gaz", eia("26", "1", "BCM", debut), 1, r0)
    maj("charbon", eia("7", "1", "MT", debut), 1000, r0, exports=(eia("7", "4", "MT", debut), 1000))
    for cle, col in (("nucleaire", "nuclear_electricity"), ("hydro", "hydro_electricity"),
                     ("eolien", "wind_electricity"), ("solaire", "solar_electricity")):
        serie = {("WORL" if k == "WORLD" else k): {a: v[col] for a, v in d.items() if v.get(col) is not None}
                 for k, d in OE.items()}
        monde = serie.get("WORL", {})
        a = max(monde) if monde else None
        # n'utiliser l'année mondiale que si les grands producteurs y sont renseignés
        while a and sum(1 for p in ("CHN", "USA", "IND", "FRA", "BRA") if a in serie.get(p, {})) < 4:
            a -= 1
        serie = {k: {y: x for y, x in v.items() if y <= a} for k, v in serie.items()} if a else serie
        maj(cle, serie, 1, r0, source="Ember")
    for (d, f), bloc in sorted(out, key=lambda x: -x[0][0]):
        txt = txt[:d] + bloc + txt[f:]
    return txt

# ---------------------------------------------------------------- ressources : matériaux (USGS)
USGS_ISO = {
    "Argentina": "ARG", "Australia": "AUS", "Austria": "AUT", "Bolivia": "BOL", "Brazil": "BRA", "Burma": "MMR",
    "Canada": "CAN", "Chile": "CHL", "China": "CHN", "Congo (Kinshasa)": "COD", "Cuba": "CUB", "Gabon": "GAB",
    "Germany": "DEU", "Ghana": "GHA", "Greenland": "GRL", "India": "IND", "Indonesia": "IDN", "Japan": "JPN",
    "Kazakhstan": "KAZ", "Korea, North": "PRK", "Korea, Republic of": "KOR", "Madagascar": "MDG",
    "Malaysia": "MYS", "Mali": "MLI", "Mexico": "MEX", "Mozambique": "MOZ", "New Caledonia": "NCL",
    "Nigeria": "NGA", "Norway": "NOR", "Papua New Guinea": "PNG", "Peru": "PER", "Philippines": "PHL",
    "Poland": "POL", "Portugal": "PRT", "Russia": "RUS", "Rwanda": "RWA", "South Africa": "ZAF", "Spain": "ESP",
    "Sri Lanka": "LKA", "Tanzania": "TZA", "Thailand": "THA", "Turkey": "TUR", "Ukraine": "UKR",
    "United States": "USA", "Vietnam": "VNM", "Zambia": "ZMB", "Zimbabwe": "ZWE", "Côte d\u2019Ivoire": "CIV",
    "Côte d\x92Ivoire": "CIV", "Uzbekistan": "UZB", "Kyrgyzstan": "KGZ", "Iran": "IRN", "Saudi Arabia": "SAU", "Mauritania": "MRT",
    # ajouts : antimoine, magnésium, bauxite/aluminium, étain, fluorine, titane, niobium, tantale, chrome, ammoniac
    "Albania": "ALB", "Algeria": "DZA", "Bahrain": "BHR", "Burundi": "BDI", "Egypt": "EGY", "Ethiopia": "ETH",
    "Finland": "FIN", "Greece": "GRC", "Guatemala": "GTM", "Guinea": "GIN", "Iceland": "ISL", "Ireland": "IRL",
    "Israel": "ISR", "Jamaica": "JAM", "Kenya": "KEN", "Laos": "LAO", "Mongolia": "MNG", "Morocco": "MAR",
    "Namibia": "NAM", "Netherlands": "NLD", "Oman": "OMN", "Pakistan": "PAK", "Qatar": "QAT", "Senegal": "SEN",
    "Sierra Leone": "SLE", "Slovakia": "SVK", "Sweden": "SWE", "Tajikistan": "TJK", "Trinidad and Tobago": "TTO",
    "Uganda": "UGA", "United Arab Emirates": "ARE", "United Kingdom": "GBR",
}
# cle Atlas → (chapitre USGS, libellé production, {unité USGS: diviseur vers l'unité Atlas}, options)
# Le libellé peut être un tuple : les lignes de chaque pays sont alors additionnées (ilménite + rutile).
# Options (facultatives) :
#   "total"     : libellé du total mondial arrondi (défaut : « libellé: rounded » ou « libellé, rounded »)
#   "reserves"  : (chapitre, libellé[, libellé du total]) si différent de (chapitre, "Reserves")
#   "raffinage" : (chapitre, libellé[, libellé du total]) : parts de la production raffinée / métal
#                 par pays. Ne pas en donner aux matériaux dont le raffinage vient de l'AIE
#                 (collect_complements.py : lithium, cobalt, nickel, cuivre, graphite, terres rares).
MAT = {
    "lithium": ("LITHIUM", "Mine production", {"metric tons": 1000}),
    "cobalt": ("COBALT", "Mine production", {"metric tons": 1000}),
    "nickel": ("NICKEL", "Mine production", {"metric tons": 1000}),
    "cuivre": ("COPPER", "Mine production", {"thousand metric tons": 1}),
    "graphite": ("GRAPHITE (NATURAL)", "Mine production", {"metric tons": 1000}),
    "terres-rares": ("RARE EARTHS", "Mine production", {"metric tons": 1000}),
    "gallium": ("GALLIUM", "Primary production", {"kilograms": 1000}),
    "manganese": ("MANGANESE", "Mine production", {"thousand metric tons": 1}),
    "vanadium": ("VANADIUM", "Mine production", {"metric tons": 1000}),
    "tungstene": ("TUNGSTEN", "Mine production", {"metric tons": 1000}),
    # platine : production propre au platine ; réserves publiées pour l'ensemble des PGM
    "platine": ("PLATINUM", "Mine production: Platinum", {"kilograms": 1000},
                {"reserves": ("PLATINUM-GROUP METALS", "PGM reserves")}),
    "antimoine": ("ANTIMONY", "Mine production", {"metric tons": 1000}),
    # magnésium : production de métal (fonderies) ; réserves = magnésite (composés de magnésium)
    "magnesium": ("MAGNESIUM METAL", "Smelter production", {"thousand metric tons": 1},
                  {"reserves": ("MAGNESIUM COMPOUNDS", "Reserves")}),
    # aluminium : extraction = bauxite ; raffinage = aluminium primaire (électrolyse)
    "aluminium": ("BAUXITE", "Bauxite, mine production", {"thousand metric dry tons": 1},
                  {"reserves": ("BAUXITE", "Bauxite reserves"),
                   "raffinage": ("ALUMINUM", "Smelter production")}),
    "etain": ("TIN", "Mine production", {"metric tons": 1000}),
    "fluorine": ("FLUORSPAR", "Mine production", {"thousand metric tons": 1}),
    # titane : concentrés (ilménite + rutile) ; raffinage = éponge de titane
    "titane": ("TITANIUM MINERAL CONCENTRATES", ("Mine production: Ilmenite", "Mine production: Rutile"),
               {"thousand metric tons": 1},
               {"total": "Mine production: ilmenite and rutile, rounded",
                "reserves": ("TITANIUM MINERAL CONCENTRATES", ("Reserves: Ilmenite", "Reserves: Rutile"),
                             "Reserves: ilmenite and rutile, rounded"),
                "raffinage": ("TITANIUM SPONGE METAL", "Titanium sponge metal production")}),
    "niobium": ("NIOBIUM (COLUMBIUM)", "Mine production", {"metric tons": 1000}),
    "tantale": ("TANTALUM", "Mine production", {"metric tons": 1000}),
    # chrome : minerai de chromite (poids brut) ; réserves en minerai, même base
    "chrome": ("CHROMIUM", "Mine production", {"thousand metric tons": 1},
               {"reserves": ("CHROMIUM", "Reserves: Ore")}),
    # fer : minerai marchand (Mt) ; réserves en fer contenu ; « raffinage » = acier brut
    "fer": ("IRON ORE", "Mine production: Usable ore", {"thousand metric tons": 1000},
            {"reserves": ("IRON ORE", "Reserves (million metric tons): Iron content"),
             "raffinage": ("IRON AND STEEL", "Raw steel")}),
    "or": ("GOLD", "Mine production", {"metric tons": 1}),
}
# les unités Atlas (kt, t ou Mt) — vérifiées contre le champ unite du fichier
UNITE_ATTENDUE = {"gallium": "t", "platine": "t", "or": "t", "fer": "Mt"}

_csv_usgs = []
def usgs_csv():
    if _csv_usgs:  # un seul téléchargement par exécution (matériaux + ammoniac)
        return _csv_usgs[0]
    item = json.loads(get("https://www.sciencebase.gov/catalog/item/69837e43b66b01367d7ec7c7?format=json", ua=True))
    # l'item « MCS2026 » ; on accepte une édition ultérieure si le fichier existe
    for f in item.get("files", []):
        if re.search(r"MCS\d{4}_Commodities_Data\.csv", f.get("name", "")):
            _csv_usgs.append((f["name"], get(f.get("downloadUri") or f["url"], ua=True).decode("latin-1")))
            return _csv_usgs[0]
    raise RuntimeError("CSV USGS introuvable")

def nombre(s):
    s = (s or "").replace(",", "").lstrip("<>~ ").strip()
    return num(s)

def lignes_monde(data):
    return [r for r in csv.DictReader(io.StringIO(data)) if r["Section"].lower().startswith("world")]

def serie_usgs(rows, chap, libs, total_lib=None):
    """(année, [(pays USGS, valeur)], total mondial, unité) de la dernière année publiée, ou None.
    libs : un libellé ou un tuple de libellés additionnés pays par pays."""
    libs = (libs,) if isinstance(libs, str) else tuple(libs)
    rr = [r for r in rows if r["Commodity"].strip().upper() == chap]
    lst = [r for r in rr if r["Statistics_detail"].strip() in libs]
    if not lst:
        return None
    a = max(int(r["Year"]) for r in lst)
    cumul = {}
    for r in lst:
        if int(r["Year"]) == a:
            v = nombre(r["Value"])  # « W » (confidentiel), « NA » ou vide : ignorés
            p = r["Country"].strip()
            cumul[p] = cumul.get(p) if v is None else (cumul.get(p) or 0) + v
    noms = (total_lib,) if total_lib else tuple(x for l in libs for x in (l + ": rounded", l + ", rounded"))
    tot = [r for r in rr if r["Statistics_detail"].strip() in noms and int(r["Year"]) == a]
    if not tot:
        return None
    return a, list(cumul.items()), nombre(tot[0]["Value"]), tot[0]["Unit"].strip()

def parts_usgs(lst, total, n, cle, rejets):
    """Parts (%) des n premiers pays, au format JS [["ISO", %], ...]."""
    inconnus = [p for p, _ in lst if p not in USGS_ISO and p not in ("Other countries", "World total")]
    if inconnus:
        rejets.append(f"{cle} : pays USGS sans code {inconnus}")
    v = sorted([(USGS_ISO[p], x) for p, x in lst if p in USGS_ISO and x], key=lambda t: -t[1])
    total = max(total, sum(x for _, x in v))  # le total mondial USGS est arrondi
    v = v[:n]
    return "[" + ", ".join(f'["{p}", {r0(100 * x / total)}]' for p, x in v if r0(100 * x / total) >= 1) + "]"

def remplacer_ou_ajouter(bloc, champ, valeur_js, apres="extraction"):
    """Remplace un tableau de parts ; l'ajoute après le champ « apres » s'il n'existe pas encore."""
    if re.search(r"\b%s:\s*\[\[" % champ, bloc):
        return remplacer(bloc, champ, valeur_js)
    if re.search(r"\b%s:\s*\[\s*\]" % champ, bloc):
        return re.sub(r"(\b%s:\s*)\[\s*\]" % champ, lambda m: m.group(1) + valeur_js, bloc, count=1)
    m = re.search(r"\n(\s*)%s:\s*\[\[.*?\]\],[^\n]*" % apres, bloc, re.S)
    return bloc[:m.end()] + "\n" + m.group(1) + f"{champ}: {valeur_js}," + bloc[m.end():] if m else bloc

def collecte_materiaux(txt, journal, rejets):
    nom, data = usgs_csv()
    journal.append(f"USGS : {nom}")
    edition = re.search(r"MCS(\d{4})", nom).group(1)
    rows = lignes_monde(data)
    out = []
    for cle, (chap, lib, unites, *opt) in MAT.items():
        o = opt[0] if opt else {}
        e = entree(txt, "MATERIAUX", cle)
        if not e:
            continue  # matériau pas (encore) présent dans le fichier
        sp = serie_usgs(rows, chap, lib, o.get("total"))
        if not sp:
            rejets.append(f"{cle} : chapitre USGS {chap} absent")
            continue
        a, prod, tot, unite_usgs = sp
        div = unites.get(unite_usgs)
        if not tot or not div:
            rejets.append(f"{cle} : total mondial ou unité USGS inattendus")
            continue
        bloc = txt[e[0]:e[1]]
        avant = re.search(r"production:\s*([\d.]+), annee:\s*(\d{4})", bloc)
        unite_atlas = re.search(r'unite:\s*"([^"]+)"', bloc).group(1)
        if unite_atlas != UNITE_ATTENDUE.get(cle, "kt"):
            rejets.append(f"{cle} : unité Atlas {unite_atlas} inattendue")
            continue
        prod_atlas = rsig(tot / div)
        bloc = remplacer(bloc, "production", fmt(prod_atlas))
        bloc = remplacer(bloc, "annee", str(a))
        bloc = remplacer(bloc, "extraction", parts_usgs(prod, tot, 6, cle, rejets))
        bloc = maj_origine(bloc, "extraction", f"USGS MCS {edition} · {a}")
        res_chap, res_lib, *res_tot = o.get("reserves", (chap, "Reserves"))
        sr = serie_usgs(rows, res_chap, res_lib, res_tot[0] if res_tot else None)
        if sr and sr[2]:
            bloc = remplacer_ou_ajouter(bloc, "reserves", parts_usgs(sr[1], sr[2], 5, cle, rejets),
                                        "raffinage" if re.search(r"\braffinage:", bloc) else "extraction")
            bloc = maj_origine(bloc, "reserves", f"USGS MCS {edition}")
        suite = ""
        if "raffinage" in o:
            raf_chap, raf_lib, *raf_tot = o["raffinage"]
            sf = serie_usgs(rows, raf_chap, raf_lib, raf_tot[0] if raf_tot else None)
            if sf and sf[2]:
                bloc = remplacer_ou_ajouter(bloc, "raffinage", parts_usgs(sf[1], sf[2], 5, cle, rejets))
                bloc = maj_origine(bloc, "raffinage", f"USGS MCS {edition} · {sf[0]}")
                suite = f", raffinage {sf[0]}"
            else:
                rejets.append(f"{cle} : raffinage USGS {raf_chap} absent")
        ancien = f"{avant.group(1)} {unite_atlas} ({avant.group(2)})" if avant else "?"
        journal.append(f"{cle} : {ancien} → {fmt(prod_atlas)} ({a}){suite}")
        out.append((e, bloc))
    for (d, f), bloc in sorted(out, key=lambda x: -x[0][0]):
        txt = txt[:d] + bloc + txt[f:]
    return txt

# ---------------------------------------------------------------- ressources : ammoniac (USGS)
def collecte_ammoniac(txt, journal, rejets, iso_valides=None):
    """Ammoniac (entrée SOURCES_ENERGIE « ammoniac », en Mt d'azote contenu) :
    production mondiale et 8 premiers producteurs, chapitre USGS NITROGEN (FIXED)—AMMONIA."""
    e = entree(txt, "SOURCES_ENERGIE", "ammoniac")
    if not e:
        return txt
    nom, data = usgs_csv()
    edition = re.search(r"MCS(\d{4})", nom).group(1)
    sp = serie_usgs(lignes_monde(data), "NITROGEN (FIXED)\x97AMMONIA", "Plant production")
    if not sp or not sp[2] or sp[3] != "thousand metric tons":
        rejets.append("ammoniac : chapitre USGS NITROGEN (FIXED)—AMMONIA absent ou unité inattendue")
        return txt
    a, lst, tot, _ = sp
    bloc = txt[e[0]:e[1]]
    unite = re.search(r'unite:\s*"([^"]+)"', bloc)
    if not unite or unite.group(1) != "Mt":
        rejets.append("ammoniac : unité Atlas inattendue (Mt attendu)")
        return txt
    inconnus = [p for p, _ in lst if p not in USGS_ISO and p not in ("Other countries", "World total")]
    if inconnus:
        rejets.append(f"ammoniac : pays USGS sans code {inconnus}")
    serie = {USGS_ISO[p]: {a: x} for p, x in lst if p in USGS_ISO and x}
    avant = re.search(r"production:\s*([\d.]+), annee:\s*(\d{4})", bloc)
    bloc = remplacer(bloc, "production", fmt(rsig(tot / 1000)))
    bloc = remplacer(bloc, "annee", str(a))
    bloc = remplacer(bloc, "producteurs", classement(serie, a, 8, 1000, rsig, iso_valides))
    bloc = maj_origine(bloc, "producteurs", f"USGS MCS {edition} · {a}")
    ancien = f"{avant.group(1)} ({avant.group(2)})" if avant else "?"
    journal.append(f"ammoniac : production {ancien} → {fmt(rsig(tot / 1000))} Mt N ({a})")
    return txt[:e[0]] + bloc + txt[e[1]:]

# ---------------------------------------------------------------- principal
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--diff", help="écrit les nouveaux fichiers dans ce dossier au lieu de les remplacer")
    args = ap.parse_args()
    journal, rejets = [], []
    profils = open(F_PROFILS, encoding="utf-8").read()
    ress = open(F_RESS, encoding="utf-8").read()
    iso_txt = open(os.path.join(RACINE, "assets/js/iso.js"), encoding="utf-8").read()
    iso_valides = set(re.findall(r'"([A-Z]{3})":"\d{3}"', iso_txt))

    pays = list(blocs_profils(profils))
    A, donnees, OE = collecte_profils(pays, journal)
    profils2 = appliquer_profils(profils, A, donnees, journal, rejets)
    ress2 = collecte_energies(ress, iso_valides, journal, OE)
    ress2 = collecte_materiaux(ress2, journal, rejets)
    ress2 = collecte_ammoniac(ress2, journal, rejets, iso_valides)

    print("\n".join(journal))
    if rejets:
        print("\nRejets / avertissements :\n- " + "\n- ".join(rejets))
    if args.dry_run:
        print("\n(mode essai : aucun fichier modifié)")
        return
    dest = args.diff or None
    for chemin, contenu in ((F_PROFILS, profils2), (F_RESS, ress2)):
        cible = os.path.join(dest, os.path.basename(chemin)) if dest else chemin
        with open(cible, "w", encoding="utf-8") as f:
            f.write(contenu)
    print("\nFichiers écrits.")

if __name__ == "__main__":
    main()
