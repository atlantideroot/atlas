#!/usr/bin/env python3
"""Génère assets/data/points.js (page Points critiques). À lancer à la main : python3 scripts/collect_points.py [dossier_cache]

Sources, toutes publiques :
- scripts/points_rediges.txt et scripts/raffineries.txt : fiches et liste tenues à la main ;
- Global Energy Monitor (CC BY 4.0) : centrales nucléaires, terminaux GNL, gazoducs, oléoducs ;
- Wikipédia, « List of HVDC projects » (CC BY-SA) : câbles à courant continu.
Les 34 points majeurs restent dans assets/data/ressources.js (ils servent aussi au globe).
"""
import collections, json, math, os, re, sys, urllib.parse, urllib.request
ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, "..", "assets", "data", "points.js")
CACHE = sys.argv[1] if len(sys.argv) > 1 else None
GEM = "https://publicgemdata.nyc3.cdn.digitaloceanspaces.com/"
FICHIERS = {
    "nuc.geojson": GEM + "Current_maps/gnpt/gnpt_map_2026-08.geojson",
    "gaz.geojson": GEM + "Current_maps/ggit-lng/ggit-lng_map_2026-10-v2.geojson",
    "petrole.geojson": GEM + "Input_geojson_files/goit/2026-07/GEM-GOIT-Oil-NGL-Pipelines-2026-07-21.geojson",
    "hvdc.txt": "https://en.wikipedia.org/w/index.php?title=List_of_HVDC_projects&action=raw",
}
SRC_GEM = "Global Energy Monitor (CC BY 4.0)"

def lire(nom):
    f = CACHE and os.path.join(CACHE, nom)
    if f and os.path.exists(f):
        return open(f, "rb").read().decode()
    b = urllib.request.urlopen(urllib.request.Request(FICHIERS[nom], headers={"User-Agent": "atlas-osint/1.0"}), timeout=180).read()
    if f: open(f, "wb").write(b)
    return b.decode()

def net(s):   # certains noms sont en UTF-8 relu comme du latin-1
    s = str(s or "")
    try: return s.encode("latin1").decode("utf8") if re.search("[ÃâÅÄ]", s) else s
    except UnicodeError: return s
def nb(x):
    try: return float(x)
    except (TypeError, ValueError): return 0.0
def fr(x, d=0):
    s = f"{x:,.{d}f}".replace(",", "\u202f").replace(".", ",")
    return re.sub(r",0+$", "", s) if d else s

PAYS = dict(l.split("=") for l in """Argentina=Argentine;Armenia=Arménie;Belarus=Biélorussie;Belgium=Belgique;Brazil=Brésil;Bulgaria=Bulgarie;Canada=Canada;China=Chine;Czech Republic=Tchéquie;Finland=Finlande;France=France;Hungary=Hongrie;India=Inde;Iran=Iran;Japan=Japon;Mexico=Mexique;Netherlands=Pays-Bas;Pakistan=Pakistan;Romania=Roumanie;Russia=Russie;Slovakia=Slovaquie;Slovenia=Slovénie;South Africa=Afrique du Sud;South Korea=Corée du Sud;Spain=Espagne;Sweden=Suède;Switzerland=Suisse;Ukraine=Ukraine;United Arab Emirates=Émirats arabes unis;United Kingdom=Royaume-Uni;United States=États-Unis;Qatar=Qatar;Nigeria=Nigeria;Algeria=Algérie;Australia=Australie;Trinidad and Tobago=Trinité-et-Tobago;Oman=Oman;Indonesia=Indonésie;Malaysia=Malaisie;Papua New Guinea=Papouasie-Nouvelle-Guinée;Brunei=Brunei;Egypt=Égypte;Angola=Angola;Peru=Pérou;Norway=Norvège;Equatorial Guinea=Guinée équatoriale;Mozambique=Mozambique;Mauritania=Mauritanie;Republic of the Congo=Congo;Kuwait=Koweït;Singapore=Singapour;Thailand=Thaïlande;Türkiye=Turquie;Taiwan=Taïwan;Italy=Italie;Poland=Pologne;Hong Kong=Hong Kong;Bahrain=Bahreïn;Germany=Allemagne;Portugal=Portugal;Philippines=Philippines;Greece=Grèce;Kazakhstan=Kazakhstan;Turkmenistan=Turkménistan;Uzbekistan=Ouzbékistan;Azerbaijan=Azerbaïdjan;Georgia=Géorgie;Lithuania=Lituanie;Israel=Israël;Jordan=Jordanie;Morocco=Maroc;Myanmar=Birmanie;Kyrgyzstan=Kirghizstan;Bolivia=Bolivie;Syria=Syrie;Ireland=Irlande;Denmark=Danemark;Austria=Autriche;Saudi Arabia=Arabie saoudite;Iraq=Irak;Libya=Libye;Panama=Panama;Venezuela=Venezuela;Colombia=Colombie;Ecuador=Équateur;Croatia=Croatie;Serbia=Serbie;Bosnia and Herzegovina=Bosnie-Herzégovine;South Sudan=Soudan du Sud;Sudan=Soudan;Chad=Tchad;Cameroon=Cameroun;Tunisia=Tunisie;Estonia=Estonie;Moldova=Moldavie;Albania=Albanie;Vietnam=Viêt Nam;New Zealand=Nouvelle-Zélande;DR Congo=RD Congo;Namibia=Namibie;Ethiopia=Éthiopie;Kenya=Kenya;Montenegro=Monténégro;Bangladesh=Bangladesh;Chile=Chili;Dominican Republic=République dominicaine;Jamaica=Jamaïque;Puerto Rico=Porto Rico;Malta=Malte;Latvia=Lettonie;El Salvador=Salvador;Ghana=Ghana;Senegal=Sénégal;Cyprus=Chypre;Yemen=Yémen;Côte d'Ivoire=Côte d’Ivoire;Nicaragua=Nicaragua;Uruguay=Uruguay;Gibraltar=Gibraltar""".split(";"))
ISO = dict(x.split(":") for x in "NGA:Nigeria DZA:Algérie BHR:Bahreïn CHN:Chine IND:Inde IDN:Indonésie IRN:Iran IRQ:Irak JPN:Japon KWT:Koweït MYS:Malaisie OMN:Oman RUS:Russie SGP:Singapour TWN:Taïwan THA:Thaïlande TUR:Turquie VNM:Viêt_Nam BEL:Belgique BGR:Bulgarie FIN:Finlande FRA:France DEU:Allemagne GRC:Grèce ITA:Italie LTU:Lituanie NLD:Pays-Bas NOR:Norvège POL:Pologne PRT:Portugal ESP:Espagne SWE:Suède UKR:Ukraine CAN:Canada MEX:Mexique BRA:Brésil COL:Colombie VEN:Venezuela SAU:Arabie_saoudite ARE:Émirats_arabes_unis KOR:Corée_du_Sud GBR:Royaume-Uni USA:États-Unis".split())
ISO = {k: v.replace("_", " ") for k, v in ISO.items()}

# ---------- Note de risque de repli : le site affiche celle de src/lib/risque.js et de assets/data/risques.js ----------
GUERRE = set("Ukraine;Russie;Iran;Irak;Libye;Yémen;Soudan;Soudan du Sud;Syrie;Israël;Qatar;Koweït;Bahreïn;Arabie saoudite;Émirats arabes unis".split(";"))
TENSION = set("Venezuela;Nigeria;Algérie;Égypte;Pakistan;Taïwan;Biélorussie;Mozambique;Oman;Jordanie;Arménie;Azerbaïdjan;Géorgie;Birmanie;Kazakhstan;Estonie;Lituanie;Moldavie;Tchad;Cameroun;RD Congo;Éthiopie;Colombie;Équateur;Bolivie;Tunisie".split(";"))
def note(pays, grand, sous_marin=False):
    p = set(pays)
    if p & GUERRE: return 4
    if p & TENSION: return 3
    return 2 if grand or sous_marin else 1

P = []
def ajoute(nom, type_, lat, lon, flux, risque, resume, sources, pays=(), trace=None, calcul=True, url=None):
    d = dict(nom=nom, type=type_, lat=round(lat, 2), lon=round(lon, 2), flux=flux, risque=risque, resume=resume, sources=sources)
    if pays: d["pays"] = list(pays)
    if trace: d["trace"] = trace
    if calcul: d["calcul"] = 1
    if url: d["url"] = url
    P.append(d)
def table(nom):
    for l in open(os.path.join(ICI, nom), encoding="utf8"):
        if l.strip() and l[0] != "#": yield l.rstrip("\n").split("|")

# ---------- 1. Fiches rédigées ----------
for f in table("points_rediges.txt"):
    tr = [[float(v) for v in c.split(",")] for c in f[9].split(";")] if len(f) > 9 and f[9] else None
    ajoute(f[0], f[1], float(f[3]), float(f[4]), f[5], int(f[6]), f[7], f[8].split(";"), [x for x in f[2].split(",") if x], trace=tr, calcul=False)

# ---------- 2. Centrales nucléaires en service ----------
NOMS = {"Armenian": "Metsamor", "Astravets": "Astraviets", "Akademik Lomonosov": "Akademik Lomonossov (flottante)", "Beloyarsk": "Beloïarsk", "Kursk": "Koursk", "Novovoronezh": "Novovoronej", "Khmelnitski": "Khmelnytskyï", "South Ukraine": "Ukraine du Sud", "St. Alban": "Saint-Alban", "Rajasthan": "Rajasthan (Rawatbhata)", "Madras": "Madras (Kalpakkam)", "Bushehr": "Bouchehr", "Temelin": "Temelín", "Goesgen": "Gösgen", "Turkey Point nuclear power station": "Turkey Point", "Alvin W Vogtle": "Vogtle", "Cernavodă": "Cernavodă", "Kozloduy": "Kozlodouï", "Kashiwazaki Kariwa": "Kashiwazaki-Kariwa", "Saint-Laurent": "Saint-Laurent-des-Eaux"}
PLUS = {"Bushehr": (5, "Seule centrale iranienne, construite avec Rosatom. Des projectiles sont tombés à proximité au printemps 2026, l’un à environ 350 m du réacteur, et l’exploitant russe a annoncé un arrêt de précaution. État actuel non vérifié."),
        "Barakah": (4, "Seule centrale du monde arabe, sur la côte du Golfe, dans une région touchée par la guerre de 2026."),
        "Kursk": (5, "À quelques dizaines de kilomètres de l’Ukraine. Ses réacteurs anciens n’ont pas d’enceinte de confinement et l’AIEA a relevé des drones à proximité pendant la guerre.")}
N = collections.OrderedDict(); parc = collections.Counter()
for x in json.loads(lire("nuc.geojson"))["features"]:
    p = x["properties"]
    if p["status"] != "operating": continue
    k = net(p["name"]).replace(" nuclear power plant", "")
    d = N.setdefault((p["country-area1"], k), dict(n=0, mw=0, lat=nb(p["Latitude"]), lon=nb(p["Longitude"]), url=p["url"]))
    d["n"] += 1; d["mw"] += nb(p["capacity"]); parc[p["country-area1"]] += nb(p["capacity"])
monde = sum(parc.values())
for (c, k), d in N.items():
    if k in ("Zaporizhzhia", "Nyongbyon"): continue   # déjà rédigée ; site sans production commerciale
    pays = PAYS[c]; s = "s" if d["n"] > 1 else ""; part = 100 * d["mw"] / parc[c]
    r = f"{d['n']} réacteur{s} en service, soit {fr(part) if part < 99.5 else '100'} % de la capacité nucléaire du pays et {fr(100 * d['mw'] / monde, 1)} % du parc mondial."
    risque, calc = note([pays], d["mw"] >= 5000), True
    if k in PLUS: risque, t = PLUS[k]; r = t + " " + r; calc = False
    ajoute("Centrale nucléaire : " + NOMS.get(k, k), "nucleaire", d["lat"], d["lon"], f"{d['n']} réacteur{s}, {fr(d['mw'])} MW", risque, r, [SRC_GEM], [pays], calcul=calc, url=d["url"])

# ---------- 3. Terminaux GNL ----------
G = json.loads(lire("gaz.geojson"))["features"]
DEJA = {"QatarEnergy LNG (N)", "QatarEnergy LNG (S)", "Sabine Pass", "Gorgon", "Yamal", "Arctic LNG 2"}
T = collections.OrderedDict()
for x in G:
    p = x["properties"]
    if p["status"] != "operating" or not p["facility-type"]: continue
    k = re.sub(r"\s*\b(LNG )?(Terminal|Terminals)\b", "", net(p["name"])).strip()
    k = {"North West Shelf": "North West Shelf (Karratha)", "Sakhalin II": "Sakhaline-2 (Prigorodnoïe)", "Hammerfest LNG Snohvit": "Hammerfest (Snøhvit)", "Oman Qalhat": "Oman LNG (Qalhat)", "Map Ta Phut 1": "Map Ta Phut 1", "Everett Marine": "Everett", "Świnoujście Polskie": "Świnoujście", "Damietta SEGAS": "Damiette (SEGAS)", "Egyptian": "Idku (Egyptian LNG)", "Dunkirk": "Dunkerque", "Barcelona": "Barcelone", "MLNG Satu": "Bintulu (MLNG)", "MLNG Dua": "Bintulu (MLNG)", "MLNG Tiga": "Bintulu (MLNG)", "MLNG T9": "Bintulu (MLNG)", "Ichthys FLNG": "Ichthys (Darwin)", "Nigeria": "Nigeria LNG (Bonny)", "Peru": "Peru LNG (Pampa Melchorita)", "Atlantic": "Atlantic LNG (Point Fortin)", "Angola": "Angola LNG (Soyo)", "Brunei": "Brunei LNG (Lumut)", "Papua New Guinea": "PNG LNG (Port Moresby)", "Adriatic": "Adriatic LNG (Rovigo)", "Philippines": "Philippines LNG (Batangas)", "Satu FLNG": "PFLNG Satu", "Dua FLNG": "PFLNG Dua", "Skikda": "Skikda (GNL)", "Damietta FSRU": "Damiette (unité flottante)", "Singapore": "Singapour", "Zeebrugge": "Zeebruges", "Manzanillo (Mexico)": "Manzanillo (Mexique)", "Cartagena FSRU (Colombia)": "Carthagène (Colombie)", "Melaka": "Malacca", "Cartagena (Spain)": "Carthagène (Espagne)"}.get(k, k)
    typ = "export" if p["facility-type"].lower().startswith("exp") else "import"
    if typ == "export" and k in DEJA or typ == "import" and k in ("Sabine Pass", "Cove Point", "Elba Island", "Gulf"): continue
    d = T.setdefault((typ, k), dict(cap=0, pays=PAYS.get(net(p["country-area1"]), net(p["country-area1"])), lat=nb(p["Latitude"]), lon=nb(p["Longitude"]), url=p["url"]))
    d["cap"] += nb(p["capacity"])
T[("export", "Ichthys (Darwin)")].update(lat=-12.52, lon=130.87)   # la source donne le champ en mer, pas l'usine
tot = {t: collections.Counter() for t in ("export", "import")}
for (t, k), d in T.items(): tot[t][d["pays"]] += d["cap"]
for (t, k), d in T.items():
    if d["cap"] < (1 if t == "export" else 3) or not d["lat"]: continue
    r = ("Usine de liquéfaction : elle refroidit le gaz pour le charger sur des méthaniers." if t == "export" else "Terminal de regazéification : il reçoit les méthaniers et injecte le gaz dans le réseau.")
    # part du pays : seulement quand aucun terminal du pays n'est exclu du total
    if t == "import" and d["pays"] != "États-Unis":
        part = 100 * d["cap"] / tot[t][d["pays"]]
        r += " Seul terminal d’importation du pays recensé en service." if part > 99.5 else f" Il représente {fr(max(part, 1))} % de la capacité d’importation de GNL du pays."
    ajoute(f"GNL : {k}", "gnl", d["lat"], d["lon"], f"{fr(d['cap'], 1)} Mt/an, {'exportation' if t == 'export' else 'importation'}", note([d["pays"]], d["cap"] >= 10), r, [SRC_GEM], [d["pays"]], url=d["url"])

# ---------- 4. Tracés ----------
def dp(l, tol):
    if len(l) < 3: return l
    (y0, x0), (y1, x1) = l[0], l[-1]; dx, dy = x1 - x0, y1 - y0; n = math.hypot(dx, dy)
    ds = [abs(dy * (x - x0) - dx * (y - y0)) / n if n else math.hypot(x - x0, y - y0) for y, x in l[1:-1]]
    i = max(range(len(ds)), key=ds.__getitem__)
    if ds[i] <= tol: return [l[0], l[-1]]
    return dp(l[:i + 2], tol)[:-1] + dp(l[i + 1:], tol)
def lg(l): return sum(math.hypot(b[0] - a[0], (b[1] - a[1]) * math.cos(math.radians(a[0]))) for a, b in zip(l, l[1:]))
def raccord(L):
    for i in range(len(L)):
        for j in range(i + 1, len(L)):
            for a in (L[i], L[i][::-1]):
                for b in (L[j], L[j][::-1]):
                    if math.dist(a[-1], b[0]) < .15: return i, j, a + b
def tracer(geoms):
    L = []
    for g in geoms:
        for l in ([g["coordinates"]] if g["type"] == "LineString" else g["coordinates"] if g["type"] == "MultiLineString" else []):
            l = [(c[1], c[0]) for c in l]
            if len(l) > 1: L.append(l)
    while len(L) < 400:   # raccorde les tronçons bout à bout
        r = raccord(L)
        if not r: break
        i, j, l = r; L = [x for n, x in enumerate(L) if n not in (i, j)] + [l]
    if not L: return None, None
    L.sort(key=lg, reverse=True); m = lg(L[0]); G_ = [l for l in L if lg(l) >= max(.25 * m, .2)][:5] or L[:1]
    tol = max(.05, m / 60); G_ = [[[round(y, 2), round(x, 2)] for y, x in dp(l, tol)][:40] for l in G_]
    # repère au milieu du tronçon principal
    l, reste = L[0], m / 2
    for a, b in zip(l, l[1:]):
        s = lg([a, b])
        if s >= reste and s: t = reste / s; return G_, (a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]))
        reste -= s
    return G_, l[len(l) // 2]
# nom GEM = nom affiché [= capacité corrigée, « - » pour ne pas l'afficher]
def choix(t): return [[y.strip() for y in l.split("=")] for l in t.strip().split("\n")]
GAZODUCS = choix("""
Central Asia–Center Gas Pipeline=Asie centrale–Centre
Torzhok-Minsk-Ivatsevichy Gas Pipeline=Torjok–Minsk–Ivatsevitchy (Beltransgaz)
Dolphin Qatar–UAE Natural Gas Pipeline=Dolphin (Qatar–Émirats)
Gazela Pipeline=Gazela
Makat–North Caucasus Gas Pipeline=Makat–Caucase du Nord
Gas Transmission Northwest=Gas Transmission Northwest
Trans-Balkan Gas Pipeline=Transbalkanique
Sur de Texas-Tuxpan Gas Pipeline=Sur de Texas–Tuxpan
Zeebrugge-Bacton Gas Pipeline=Interconnector (Zeebruges–Bacton)
Langeled Gas Pipeline=Langeled
Northern Border Gas Pipeline=Northern Border
Great Lakes Gas Transmission Pipeline=Great Lakes
Zeepipe Gas Pipeline=Zeepipe
Europipe II Gas Pipeline=Europipe II
Bukhara-Ural Gas Pipeline=Boukhara–Oural
Franpipe Gas Pipeline=Franpipe
Vector Gas Pipeline=Vector
South Caucasus Gas Pipeline=Caucase du Sud (Bakou–Tbilissi–Erzurum)
Alliance Gas Pipeline=Alliance
Balgzand–Bacton Line (BBL) Gas Pipeline=BBL (Balgzand–Bacton)
Norpipe Gas Pipeline=Norpipe (gaz)
Blue Stream Gas Pipeline=Blue Stream
Minsk-Kaliningrad Interconnection Gas Pipeline=Minsk–Kaliningrad
Israel Natural Gas Transmission System=Réseau israélien de transport de gaz
Tabriz-Ankara Gas Pipeline=Tabriz–Ankara
Vesterled Gas Pipeline=Vesterled
Europipe I Gas Pipeline=Europipe I
North Caucasus-Transcaucasia Gas Pipeline=Caucase du Nord–Transcaucasie
Maghreb-Europe Gas Pipeline=Maghreb-Europe
Sino-Myanmar Gas Pipeline=Chine–Birmanie (gaz)
Bukhara-Tashkent-Bishkek-Almaty Gas Pipeline=Boukhara–Tachkent–Bichkek–Almaty
Irun-Biriatou Gas Pipeline=Irun–Biriatou
GASBOL Gas Pipeline=Gasbol (Bolivie–Brésil)
Trans Thailand–Malaysia Gas Pipeline (TTM)=Trans Thaïlande–Malaisie
Arab Gas Pipeline=Gazoduc arabe
Hajigabul-Shirvanovka-Mozdok Pipeline=Hajigabul–Mozdok
Hajiqabul–Astara–Abadan Gas Pipeline=Hajigabul–Astara–Abadan
Trans Europa Naturgas Pipeline=Trans Europa Naturgas (TENP)
Maritimes and Northeast Gas Pipeline=Maritimes & Northeast
UK-Ireland Interconnector 2=Royaume-Uni–Irlande 2
UK-Ireland Interconnector=Royaume-Uni–Irlande 1
El Arish–Ashkelon Pipeline=El-Arich–Ashkelon (EMG)
Serbian-Hungarian Gas Pipeline=Serbie–Hongrie
Poland-Slovakia Gas Pipeline=Pologne–Slovaquie
Mozambique-South Africa Gas Pipeline=Mozambique–Afrique du Sud (ROMPCO)
Zapolyarnoye-Novy Urengoy Gas Pipeline=Zapoliarnoïe–Novy Ourengoï
Gryazovets-Volkhov-Slavyanskaya Gas Pipeline=Griazovets–Volkhov–Slavianskaïa
Nova Gas Transmission (NGTL) Pipeline=NGTL (Alberta)
Canadian Mainline Gas Pipeline=Mainline canadien
Pisarevka-Anapa Gas Pipeline=Pissarevka–Anapa (Couloir sud)
Bovanenkovo-Ukhta Gas Pipeline=Bovanenkovo–Oukhta
European Gas Pipeline Link (EUGAL)=EUGAL
OPAL Gas Pipeline=OPAL
Gryazovets-Vyborg Gas Pipeline=Griazovets–Vyborg
Ukhta-Torzhok (Yamal) Gas Pipeline=Oukhta–Torjok
Rockies Express Gas Pipeline=Rockies Express
Hassi R'Mel-Arzew Gas Pipeline=Hassi R’Mel–Arzew
IGAT 4 Gas Pipeline=IGAT 4
IGAT 6 Gas Pipeline=IGAT 6
IGAT 7 Gas Pipeline=IGAT 7
IGAT 8 Gas Pipeline=IGAT 8
Hazira-Vijaipur-Jagdishpur (HVJ) Gas Pipeline=HVJ (Hazira–Vijaipur–Jagdishpur)
China–Russia East Pipeline=Chine–Russie Est
Peninsular Gas Utilization Pipeline=Réseau péninsulaire malaisien (PGU)
Urengoy-Center Gas Pipeline=Ourengoï–Centre
East West Gas Pipeline (India)=Est-Ouest (Inde)
West-East Gas Pipeline 2=Ouest-Est 2 (Chine)
West-East Gas Pipeline 3=Ouest-Est 3 (Chine)
East-West Gas Pipeline=Est-Ouest (Turkménistan)
Bahr Assalam–Mellitah Gas Pipeline=Bahr Essalam–Mellitah
El Paso Gas Pipeline=El Paso
Transwestern Gas Pipeline=Transwestern
""")
OLEODUCS = choix("""
Rotterdam Rhine Pipeline=Rotterdam–Rhin=-
East-West Crude Oil Pipeline=Est-Ouest (Petroline), vers Yanbu=7000
Trans-Alaska Oil Pipeline System=Trans-Alaska
Bab-Habshan–Fujairah Oil Pipeline=Habshan–Fujaïrah (ADCOP)
Eastern Siberia–Pacific Ocean Oil Pipeline=ESPO (Sibérie orientale–Pacifique)
Genaveh-Kharg Oil Pipelines=Genaveh–Kharg
Kholmogory-Klin Oil Pipeline=Kholmogory–Kline
Nizhnevartovsk-Kurgan-Kuibyshev Oil Pipeline=Nijnevartovsk–Kourgan–Samara
Wink to Webster Pipeline=Wink to Webster
Kirkuk-Ceyhan Oil Pipeline=Kirkouk–Ceyhan
Baltic Pipeline System 1=Système baltique 1 (vers Primorsk)
Baltic Pipeline System 2=Système baltique 2 (vers Oust-Louga)
Surgut-Gorky-Polotsk Oil Pipeline=Sourgout–Polotsk
Baku-Tbilisi-Ceyhan Pipeline=Bakou–Tbilissi–Ceyhan
Trans-Israel Oil Pipeline=Eilat–Ashkelon
South Texas Crude Oil Pipeline System (Enterprise)=South Texas (Enterprise)
Kurdistan Oil Pipeline=Kurdistan irakien
Ninian Crude Oil Pipeline=Ninian
Omsk-Pavlodar Oil Pipeline=Omsk–Pavlodar
Zapolyarye-Purpe Oil Pipeline=Zapoliarié–Pourpé
Gray Oak Oil Pipeline=Gray Oak
Trans-Panama Pipeline=Trans-Panama
Transalpine Oil Pipeline=Transalpin (TAL)
Enbridge Line 3 Oil Pipeline=Enbridge ligne 3
Enbridge Line 4 Oil Pipeline=Enbridge ligne 4
Enbridge Line 5 Pipeline=Enbridge ligne 5
Enbridge Line 6 Oil Pipeline=Enbridge ligne 6
Norpipe Oil Pipeline=Norpipe (pétrole)
Iraq Strategic Pipeline=Oléoduc stratégique irakien
Oman Main Oil Line=Ligne principale d’Oman
Oseberg Transport System=Oseberg
Johan Svedrup Oil Pipeline=Johan Sverdrup
Troll Oil Pipeline=Troll (pétrole)
Seaway Oil Pipeline System=Seaway
Shaybah-Abqaiq Oil Pipeline=Shaybah–Abqaiq
Ocensa Oil Pipeline=Ocensa
Cactus II Oil Pipeline=Cactus II
Haoudh El Hamra-Skikda Oil Pipeline=Haoudh El Hamra–Skikda
Hamada al Hamra-Az-Zawiyah Oil Pipeline=Hamada–Zaouïa
Sarir-Tobruk Oil Pipeline=Sarir–Tobrouk
OSVAT Oil Pipeline=Osvat
Forties Oil Pipeline System=Forties
Daqing–Tieling Oil Pipeline=Daqing–Tieling
Skovorodino-Mohe Oil Pipeline=Skovorodino–Mohe (branche chinoise d’ESPO)
Uzen-Atyrau-Samara (UAS) Pipeline=Ouzen–Atyraou–Samara
Ahwaz–Ray Oil Pipeline=Ahvaz–Rey
Mars Crude Oil Pipeline=Mars
Pomeranian Crude Oil Pipeline=Poméranien (Płock–Gdańsk)
Portland-Montreal Pipe Line=Portland–Montréal
Flanagan South Oil Pipeline=Flanagan South
Dakota Access Oil Pipeline (DAPL)=Dakota Access
Paradip-Haldia-Barauni Oil Pipeline (PHBPL)=Paradip–Haldia–Barauni
Salaya–Mathura Oil Pipeline=Salaya–Mathura
Nuevo Teapa-Salina Cruz Oil Pipeline=Nuevo Teapa–Salina Cruz
South European Oil Pipeline=Sud-européen (SPSE)
Alberta Clipper Oil Pipeline=Alberta Clipper
Crudos Pesados Oil Pipeline=OCP (Équateur)
Sino-Myanmar Oil Pipeline=Chine–Birmanie (pétrole)
Kazakhstan-China Oil Pipeline=Kazakhstan–Chine
Adria Oil Pipeline=Adria (JANAF)
Bahrain Saudi Arabia Oil Pipeline=Arabie saoudite–Bahreïn
Express Oil Pipeline System=Express
Greater Nile Oil Pipeline=Grand Nil (Soudan du Sud–Port-Soudan)
Ingolstadt Kralupy Litvínov Oil Pipeline=IKL (Ingolstadt–Kralupy)
Chad–Cameroon Oil Pipeline=Tchad–Cameroun
""")
SOUSMARIN = {"Zeebrugge-Bacton Gas Pipeline", "Langeled Gas Pipeline", "Zeepipe Gas Pipeline", "Europipe II Gas Pipeline", "Europipe I Gas Pipeline", "Franpipe Gas Pipeline", "Balgzand–Bacton Line (BBL) Gas Pipeline", "Norpipe Gas Pipeline", "Vesterled Gas Pipeline", "UK-Ireland Interconnector", "UK-Ireland Interconnector 2", "Sur de Texas-Tuxpan Gas Pipeline", "Norpipe Oil Pipeline", "Forties Oil Pipeline System", "Ninian Crude Oil Pipeline", "Oseberg Transport System", "Johan Svedrup Oil Pipeline", "Troll Oil Pipeline"}
# Mise en garde ajoutée à la phrase standard
CONTEXTE = {
 "East-West Crude Oil Pipeline": "Traverse l’Arabie saoudite jusqu’à la mer Rouge et permet d’éviter Ormuz. Son rôle est devenu central pendant la crise de 2026.",
 "Bab-Habshan–Fujairah Oil Pipeline": "Relie les champs d’Abou Dabi à l’océan Indien sans passer par Ormuz. Son débit est devenu crucial pendant la crise de 2026.",
 "Kirkuk-Ceyhan Oil Pipeline": "Arrêté de mars 2023 à septembre 2025 à la suite d’un arbitrage entre l’Irak et la Turquie.",
 "Baku-Tbilisi-Ceyhan Pipeline": "Évacue le brut de la Caspienne vers la Méditerranée sans passer par la Russie ni l’Iran.",
 "Greater Nile Oil Pipeline": "Une des deux routes du brut sud-soudanais vers la mer Rouge, à travers un pays en guerre.",
 "Enbridge Line 5 Pipeline": "Passe sous le détroit de Mackinac, entre deux Grands Lacs, ce qui en fait l’objet d’un long conflit juridique avec le Michigan.",
 "Dakota Access Oil Pipeline (DAPL)": "Principal débouché du bassin de Bakken, contesté depuis 2016 par la tribu sioux de Standing Rock.",
 "Trans-Alaska Oil Pipeline System": "Seul oléoduc entre le nord de l’Alaska et le port de Valdez. La capacité indiquée est historique : le débit actuel est bien plus faible.",
 "Eastern Siberia–Pacific Ocean Oil Pipeline": "Axe principal des livraisons de brut russe vers la Chine et le Pacifique.",
 "Blue Stream Gas Pipeline": "Relie directement la Russie à la Turquie sous la mer Noire.",
 "Maghreb-Europe Gas Pipeline": "L’Algérie n’y envoie plus de gaz depuis octobre 2021. Le tronçon entre l’Espagne et le Maroc fonctionne en sens inverse.",
 "Dolphin Qatar–UAE Natural Gas Pipeline": "Livre du gaz qatarien aux Émirats et à Oman sans passer par Ormuz.",
 "European Gas Pipeline Link (EUGAL)": "Construit pour distribuer le gaz de Nord Stream 2, qui n’est jamais entré en service.",
 "OPAL Gas Pipeline": "Prolongeait Nord Stream 1 vers la Tchéquie, avant l’arrêt des livraisons russes en 2022.",
 "Pisarevka-Anapa Gas Pipeline": "Alimente TurkStream depuis le réseau russe.",
 "Langeled Gas Pipeline": "Relie la Norvège à l’Angleterre par environ 1\u202f170 km de conduite sous-marine.",
 "El Arish–Ashkelon Pipeline": "Achemine du gaz israélien vers l’Égypte. Les livraisons s’interrompent lors des crises régionales.",
 "Trans-Israel Oil Pipeline": "Relie la mer Rouge à la Méditerranée et peut servir de solution de rechange au canal de Suez.",
 "Tabriz-Ankara Gas Pipeline": "Principale route du gaz iranien vers la Turquie.",
 "Transalpine Oil Pipeline": "Part de Trieste et alimente l’Autriche, l’Allemagne et la Tchéquie.",
 "Adria Oil Pipeline": "Part de l’île de Krk. C’est la principale solution de rechange à Droujba pour la Hongrie et la Slovaquie.",
}
def conduites(feats, liste, type_, champs, unite, grand):
    par = collections.defaultdict(list)
    for x in feats:
        p = x["properties"]
        if p[champs["st"]].lower() == "operating" and x["geometry"] and p.get("Fuel", "Oil") == "Oil": par[net(p[champs["nom"]])].append(x)
    for l in liste:
        X = par.get(l[0])
        if not X: print("introuvable :", l[0]); continue
        cap = max(nb(x["properties"][champs["cap"]]) for x in X) / champs["div"]
        if len(l) > 2: cap = 0 if l[2] == "-" else nb(l[2]) / (1000 if type_ == "oleoduc" else 1)
        pays = []
        for x in X:
            for c in re.split(champs["sep"], net(x["properties"][champs["pays"]])):
                if c.strip() and PAYS[c.strip()] not in pays: pays.append(PAYS[c.strip()])
        tr, mid = tracer([x["geometry"] for x in X])
        if not tr: print("sans tracé :", l[0]); continue
        c = CONTEXTE.get(l[0], "")
        quoi = "Gazoduc" if type_ == "gazoduc" else "Oléoduc"
        ou = f"{quoi} {'international' if len(pays) > 1 else 'intérieur'}{' sous-marin' if l[0] in SOUSMARIN else ''}, classé en service par Global Energy Monitor."
        r = (c + " " if c else "") + ou + " Le débit réel peut être bien inférieur à la capacité."
        flux = (f"Capacité ≈ {fr(cap, 1)} {unite}" if cap else "Capacité non précisée")
        ajoute(f"{quoi} {l[1]}", type_, *mid, flux, note(pays, cap >= grand, l[0] in SOUSMARIN), r, [SRC_GEM], pays, trace=tr, url=X[0]["properties"][champs["url"]])
conduites([x for x in G if "ipeline" in x["properties"]["tracker-display"]], GAZODUCS, "gazoduc", dict(st="status", nom="name", cap="capacity", div=1, pays="all-countries", sep=";", url="url"), "Gm³/an", 25)
conduites(json.loads(lire("petrole.geojson"))["features"], OLEODUCS, "oleoduc", dict(st="Status", nom="PipelineName", cap="CapacityBOEd", div=1e6, pays="CountriesOrAreas", sep=",", url="Wiki"), "Mb/j", .8)

# ---------- 5. Raffineries ----------
FRAPPES = {"Kirichi", "Kstovo (Nijni Novgorod)", "Riazan", "Touapsé", "Volgograd", "Iaroslavl", "Omsk", "Perm"}
for nom, iso, kb, lat, lon in table("raffineries.txt"):
    kb = nb(kb); pays = ISO[iso]
    r = f"Raffinerie de brut d’une capacité d’environ {fr(kb)} 000 barils par jour, soit près de {fr(kb / 1030, 1)} % de la capacité mondiale."
    if pays == "Russie": r += " Les raffineries russes sont visées par des drones ukrainiens, et leur état change souvent."
    if nom == "Krementchouk": r = "Principale raffinerie ukrainienne, frappée à de nombreuses reprises par la Russie depuis 2022. La capacité indiquée est celle d’avant-guerre."
    if pays in GUERRE - {"Russie", "Ukraine"}: r += " Dans une région touchée par la guerre de 2026 ; son état actuel n’a pas été vérifié."
    ajoute(f"Raffinerie : {nom}", "raffinerie", nb(lat), nb(lon), f"≈ {fr(kb)} kb/j", note([pays], kb >= 500), r, ["Wikipédia, List of oil refineries", "Exploitants"], [pays])

# ---------- 6. Câbles à courant continu ----------
# nom Wikipédia = nom affiché = MW = année = pays = m (sous-marin) ou t (terrestre) [= zone sensible]
CABLES = choix("""
Cahora Bassa=Cahora Bassa=1920=1979=Mozambique,Afrique du Sud=t
Inga-Shaba=Inga–Kolwezi=560=1982=RD Congo=t
Ethiopia–Kenya HVDC Interconnector=Éthiopie–Kenya=2000=2022=Éthiopie,Kenya=t
HVDC Inter-Island 3=Inter-Island (Nouvelle-Zélande)=1200=2013=Nouvelle-Zélande=m
Basslink=Basslink (Tasmanie)=500=2006=Australie=m
Hokkaido - Honshu=Hokkaido–Honshu=600=1979=Japon=m
New HVDC Hokkaido-Honshu=Nouvelle liaison Hokkaido–Honshu=300=2019=Japon=m
Kii Channel=Canal de Kii=1400=2000=Japon=m
Jindo - Jeju=Jindo–Jeju=400=2014=Corée du Sud=m
Leyte - Luzon=Leyte–Luçon=440=1998=Philippines=m
Thailand-Malaysia=Thaïlande–Malaisie=300=2001=Thaïlande,Malaisie=t
Xiangjiaba-Shanghai=Xiangjiaba–Shanghai=6400=2010=Chine=t
Yunnan - Guangdong=Yunnan–Guangdong=5000=2010=Chine=t
Jinping - Sunan=Jinping–Sunan=7200=2013=Chine=t
Nuozhadu - Guangdong=Nuozhadu–Guangdong=6400=2013=Chine=t
Xiluodo - Guangdong=Xiluodu–Guangdong=6400=2013=Chine=t
Hami - Zhengzhou=Hami–Zhengzhou=8000=2014=Chine=t
Xiluodo - West Zhejiang=Xiluodu–Zhejiang=8000=2014=Chine=t
Xilin Hot - Taizhou=Xilin Hot–Taizhou=10000=2017=Chine=t
North-East Agra=Nord-Est–Agra=6000=2016=Inde=t
Raigarh-Pugalur=Raigarh–Pugalur=6000=2019=Inde=t
Skagerrak 4=Skagerrak 1 à 4=1700=1977=Danemark,Norvège=m
Konti-Skan 2=Konti-Skan=680=1965=Danemark,Suède=m
Gotland 3=Gotland=260=1983=Suède=m=b
Interconnexion France Angleterre=IFA 2000=2000=1986=France,Royaume-Uni=m
Fenno-Skan=Fenno-Skan 1=500=1989=Finlande,Suède=m=b
Fenno-Skan 2=Fenno-Skan 2=800=2011=Finlande,Suède=m=b
SACOI 2=SACOI 2 (Sardaigne–Corse–Italie)=300=1992=Italie,France=m
Baltic Cable=Baltic Cable=600=1994=Allemagne,Suède=m=b
Kontek=Kontek=600=1996=Danemark,Allemagne=m=b
SwePol=SwePol=600=2000=Pologne,Suède=m=b
Italy-Greece=Italie–Grèce=500=2001=Italie,Grèce=m
Moyle=Moyle (Écosse–Irlande du Nord)=500=2001=Royaume-Uni=m
Estlink=Estlink 1=350=2006=Finlande,Estonie=m=b
NorNed=NorNed=700=2008=Norvège,Pays-Bas=m
BritNed=BritNed=1000=2010=Royaume-Uni,Pays-Bas=m
StoreBælt=Storebælt (Grand Belt)=600=2010=Danemark=m=b
Cometa=Cometa (Espagne–Majorque)=400=2011=Espagne=m
SAPEI=SAPEI (Sardaigne–Latium)=1000=2011=Italie=m
East West Interconnector=East West Interconnector=500=2012=Irlande,Royaume-Uni=m
NordBalt=NordBalt=700=2015=Suède,Lituanie=m=b
HVDC MON.ITA=MON.ITA (Italie–Monténégro)=600=2019=Italie,Monténégro=m
Western HVDC Link=Western Link (Écosse–pays de Galles)=2200=2018=Royaume-Uni=m
Caithness - Moray=Caithness–Moray=1200=2018=Royaume-Uni=m
COBRAcable=COBRAcable=700=2019=Danemark,Pays-Bas=m
NORD.LINK=NordLink=1400=2021=Norvège,Allemagne=m
Shetland HVDC Connection=Shetland=600=2024=Royaume-Uni=m
BorWin2=BorWin2 (éolien en mer)=800=2015=Allemagne=m
DolWin1=DolWin1 (éolien en mer)=800=2015=Allemagne=m
DolWin2=DolWin2 (éolien en mer)=900=2016=Allemagne=m
DolWin3=DolWin3 (éolien en mer)=900=2017=Allemagne=m
HelWin1=HelWin1 (éolien en mer)=576=2015=Allemagne=m
HelWin2=HelWin2 (éolien en mer)=690=2015=Allemagne=m
SylWin1=SylWin1 (éolien en mer)=864=2015=Allemagne=m
Pacific DC Intertie=Pacific DC Intertie=3100=1970=États-Unis=t
Path 27=Intermountain (Path 27)=2400=1986=États-Unis=t
Nelson River Bipole 3=Nelson River Bipole 3=2000=2018=Canada=t
Quebec - New England=Québec–Nouvelle-Angleterre=2000=1991=Canada,États-Unis=t
Cross Sound Cable=Cross Sound=330=2002=États-Unis=m
Neptune Cable=Neptune (New Jersey–Long Island)=660=2007=États-Unis=m
Trans Bay Cable=Trans Bay (San Francisco)=400=2010=États-Unis=m
Maritime Link=Maritime Link (Terre-Neuve–Nouvelle-Écosse)=500=2017=Canada=m
Itaipu 2=Itaipu–São Roque=6300=1984=Brésil=t
Rio Madeira=Rio Madeira=7100=2013=Brésil=t
""")
def degres(s):
    v = [x for x in s.split("|")]; o = []; c = []
    for x in v:
        if re.fullmatch(r"\s*-?[\d.]+\s*", x): c.append(float(x))
        elif x.strip() in ("N", "S", "E", "W"):
            o.append(sum(n / 60 ** i for i, n in enumerate(c)) * (-1 if x.strip() in "SW" else 1)); c = []
    return o[:2] if len(o) >= 2 else c[:2]
lignes = []
for r in lire("hvdc.txt").split("\n|-"):
    c = re.findall(r"\{\{Coord\|([^{}]*)\}\}", r, re.I)
    if len(c) >= 2:
        t = re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\]", r"\1", re.sub(r'^[^\n|]*\n?\|?|style="[^"]*"\s*\|?', "", r, count=1)).strip(" |\n")
        lignes.append((re.sub(r"^.*?\|(?=[^|]*$)", "", t.split("||")[0].split("\n|")[0]).strip(), degres(c[0]), degres(c[1])))
for w, nom, mw, an, pays, m, *z in CABLES:
    X = [l for l in lignes if l[0] == w] or [l for l in lignes if l[0].startswith(w)]
    if not X: print("câble introuvable :", w); continue
    a, b = X[0][1], X[0][2]
    if len(a) < 2 or len(b) < 2: print("coordonnées illisibles :", w, a, b); continue
    pays = pays.split(","); mw = nb(mw)
    r = ("Liaison électrique sous-marine à courant continu" if m == "m" else "Ligne électrique terrestre à courant continu") + f", en service depuis {an}."
    if z: r += " Elle traverse la Baltique, où plusieurs câbles et conduites ont été endommagés depuis 2022."
    ajoute(("Câble " if m == "m" else "Ligne ") + nom, "cable", (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, f"{fr(mw)} MW" + (" · " + " – ".join(pays) if len(pays) > 1 else ""),
           3 if z else note(pays, mw >= 5000, m == "m"), r, ["Wikipédia, List of HVDC projects"], pays, trace=[[round(v, 2) for v in a], [round(v, 2) for v in b]])

noms = collections.Counter(p["nom"] for p in P); assert max(noms.values()) == 1, [n for n in noms if noms[n] > 1]
assert all(-90 <= p["lat"] <= 90 and -180 <= p["lon"] <= 180 and 1 <= p["risque"] <= 5 for p in P)
def ecrire(sortie, constante, l):
  with open(sortie, "w", encoding="utf8") as f:
    f.write("/* Généré par scripts/collect_points.py, ne pas modifier à la main. Données : Global Energy Monitor (CC BY 4.0), Wikipédia (CC BY-SA), fiches rédigées.\n   calcul = 1 : note de risque calculée (situation du pays et taille). */\n" + f"const {constante} = [\n")
    f.write(",\n".join(json.dumps(p, ensure_ascii=False, separators=(",", ":")) for p in l) + "\n];\n")
# les détroits et canaux ont leur propre fichier, léger : la page d'accueil ne charge que lui
ecrire(SORTIE, "POINTS_AUTRES", [p for p in P if p["type"] != "detroit"])
ecrire(os.path.join(os.path.dirname(SORTIE), "detroits.js"), "DETROITS_AUTRES", [p for p in P if p["type"] == "detroit"])
print(len(P), collections.Counter(p["type"] for p in P), collections.Counter(p["risque"] for p in P), os.path.getsize(SORTIE) // 1024, "Ko")
