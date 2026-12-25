#!/usr/bin/env python3
"""
Données de conformité des pages « Mes fournisseurs » (sans IA, bibliothèque standard) :

  sanctions    assets/data/sanctions.js    listes UE et OFAC (chaque semaine)
  gouvernance  assets/data/gouvernance.js  indicateurs de gouvernance, Banque mondiale (chaque mois)

assets/data/travail.js (travail des enfants, travail forcé, déforestation) n'est PAS
généré ici : il est relu à la main. « gouvernance » signale seulement qu'une nouvelle
édition de la liste américaine est annoncée au Federal Register.

En cas d'échec d'une source ou de résultat anormalement petit, les anciennes données
sont conservées, le problème est affiché et le script se termine avec le code 1.

Usage : python3 scripts/collect_conformite.py sanctions|gouvernance [--dry-run]
        [--depuis DOSSIER]  (sdn.csv, alt.csv, add.csv, eu.csv déjà téléchargés)
        [--sortie DOSSIER]  (écrit ailleurs que dans assets/data)
"""
import argparse, csv, io, json, os, re, sys, time, unicodedata, urllib.request
from collections import Counter
from datetime import date
from email.utils import parsedate_to_datetime

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DONNEES = os.path.join(RACINE, "assets/data")
UA = {"User-Agent": "Mozilla/5.0 (compatible; data-collector)"}

OFAC = "https://www.treasury.gov/ofac/downloads/"
# La liste propre de l'ONU n'est pas reprise : un.org n'autorise pas sa redistribution. L'UE applique les sanctions de l'ONU dans sa liste.
UE = ("https://webgate.ec.europa.eu/fsd/fsf/public/files/csvFullSanctionsList_1_1/"
      "content?token=dG9rZW4tMjAxNw")   # jeton public, le même pour tous
ORDRE = ("UE", "OFAC")                   # l'indice de chaque nom renvoie à cet ordre
PAGES = {"UE": "https://data.europa.eu/data/datasets/consolidated-list-of-persons-groups-and-entities-subject-to-eu-financial-sanctions",
         "OFAC": "https://sanctionslist.ofac.treas.gov/Home/SdnList"}
MINIMUM = {"UE": 4000, "OFAC": 14000}
TAILLE_MAX = 6_000_000                   # au-delà, les écritures non latines sont retirées

WGI = ("cc", "ge", "pv", "rl", "rq", "va")
MIN_PAYS = 190
DERNIERE_LISTE_DOL = "2024-09-06"        # à avancer après relecture de travail.js

def get(url, tentatives=4, delai=180):
    """(contenu, en-têtes) avec délai d'attente et relances."""
    for i in range(tentatives):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=delai) as r:
                return r.read(), r.headers
        except Exception as e:  # noqa: BLE001
            if i == tentatives - 1:
                raise RuntimeError(f"échec réseau : {url.split('?')[0]} ({e})") from None
            time.sleep(5 * (i + 1))

# ---------- Outils ----------
def _cle_pays(s):
    s = "".join(c for c in unicodedata.normalize("NFKD", s) if not unicodedata.combining(c))
    return " ".join(w for w in re.sub(r"[^a-z]+", " ", s.lower().replace("&", " and ")).split() if w != "the")

ISO = json.load(open(os.path.join(RACINE, "scripts/noms_iso.json"), encoding="utf-8"))
inconnus = Counter()

def iso_nom(nom):
    nom = (nom or "").strip()
    if not nom or nom.lower() in ("-0-", "unknown", "none identified"):
        return ""
    k = _cle_pays(re.sub(r"\s*\(?False\)?\s*$", "", nom))
    iso = ISO["noms"].get(k) or ISO["noms"].get(_cle_pays(re.sub(r"\(.*?\)", "", nom)))
    if not iso:
        inconnus[nom] += 1
    return iso or ""

def propre(s):
    s = "".join(c if c.isprintable() else " " for c in (s or ""))
    return " ".join(s.split())

def normal(s):
    """Même idée que src/lib/noms.js : accents, casse et ponctuation ignorés."""
    s = "".join(c for c in unicodedata.normalize("NFKD", s) if not unicodedata.combining(c))
    return "".join(c for c in s.casefold() if c.isalnum())

def latin(s):
    return all(unicodedata.name(c, "").startswith("LATIN") for c in s if c.isalpha())

def fiche(liste, genre, noms, pays, programme, ident):
    """noms : le premier est le nom principal (on préfère un nom en alphabet latin)."""
    vus, uniques = set(), []
    for n in map(propre, noms):
        k = normal(n)
        if k and k not in vus:
            vus.add(k)
            uniques.append(n)
    if not uniques:
        return None
    uniques.sort(key=lambda n: not latin(n))          # tri stable : latin d'abord
    alias = uniques[1:]
    if genre == "p":                                  # personnes : le strict nécessaire
        alias, pays = [a for a in alias if latin(a)], ""
    return [ORDRE.index(liste), genre, uniques[0], alias, pays, propre(programme), propre(ident)]

# ---------- Sources ----------
def lire(depuis, nom, url):
    if depuis:
        chemin = os.path.join(depuis, nom)
        with open(chemin, "rb") as f:
            return f.read(), {}
    return get(url)

def ofac(depuis):
    def table(nom):
        brut, entetes = lire(depuis, nom, OFAC + nom)
        t = brut.decode("utf-8", "replace") if brut[:3] == b"\xef\xbb\xbf" else brut.decode("latin-1")
        lignes = [[("" if c.strip() == "-0-" else c.strip()) for c in l]
                  for l in csv.reader(io.StringIO(t)) if l and l[0].strip().isdigit()]
        return lignes, entetes
    sdn, entetes = table("sdn.csv")
    alias, adresses = {}, {}
    for l in table("alt.csv")[0]:
        if len(l) > 3:
            alias.setdefault(l[0], []).append(l[3])
    for l in table("add.csv")[0]:
        if len(l) > 4 and l[0] not in adresses and iso_nom(l[4]):
            adresses[l[0]] = iso_nom(l[4])
    res = []
    for l in sdn:
        if len(l) < 10 or l[2] == "aircraft":         # les aéronefs ne sont pas des fournisseurs
            continue
        genre = {"individual": "p", "vessel": "n"}.get(l[2], "e")
        pays = iso_nom(l[9]) if genre == "n" else adresses.get(l[0], "")
        res.append(fiche("OFAC", genre, [l[1]] + alias.get(l[0], []), pays,
                         l[3].replace("] [", ", ").strip("[]"), l[0]))
    try:
        jour = parsedate_to_datetime(entetes.get("Last-Modified")).date().isoformat()
    except (TypeError, ValueError):
        jour = date.today().isoformat()
    return jour, res

def ue(depuis):
    brut, _ = lire(depuis, "eu.csv", UE)
    csv.field_size_limit(10_000_000)
    lignes = csv.DictReader(io.StringIO(brut.decode("utf-8-sig")), delimiter=";")
    fiches, jour = {}, ""
    for l in lignes:
        jour = jour or (l.get("fileGenerationDate") or "")
        f = fiches.setdefault(l["Entity_LogicalId"], {"noms": [], "pays": "", "prog": [], "type": "e", "ref": ""})
        if l["Entity_SubjectType_ClassificationCode"] == "person":
            f["type"] = "p"
        f["ref"] = f["ref"] or l["Entity_EU_ReferenceNumber"]
        p = l["Entity_Regulation_Programme"]
        if p and p not in f["prog"]:
            f["prog"].append(p)
        n = l["NameAlias_WholeName"] or " ".join(filter(None, (l["NameAlias_FirstName"], l["NameAlias_MiddleName"], l["NameAlias_LastName"])))
        if n:   # nom principal : de préférence celui sans langue précisée ou en anglais
            f["noms"].append((l["NameAlias_NameLanguage"] not in ("", "EN"), n))
        f["pays"] = f["pays"] or ISO["a2"].get(l["Address_CountryIso2Code"], "")
    res = [fiche("UE", f["type"], [n for _, n in sorted(f["noms"], key=lambda x: x[0])], f["pays"],
                 ", ".join(f["prog"]), f["ref"] or k) for k, f in fiches.items()]
    m = re.match(r"(\d\d)/(\d\d)/(\d{4})", jour)
    return (f"{m[3]}-{m[2]}-{m[1]}" if m else date.today().isoformat()), res

# ---------- Lecture et écriture des fichiers ----------
def ancien(chemin, nom):
    """Relit la constante d'un fichier déjà généré (JSON après le signe =)."""
    try:
        t = open(chemin, encoding="utf-8").read()
        t = t[t.index(f"const {nom} = ") + len(f"const {nom} = "):].rstrip().rstrip(";")
        return json.loads(t)
    except (OSError, ValueError):
        return None

def js(o):
    return json.dumps(o, ensure_ascii=False, separators=(",", ":"))

def ecrire(chemin, texte):
    with open(chemin + ".tmp", "w", encoding="utf-8") as f:
        f.write(texte)
    os.replace(chemin + ".tmp", chemin)

def texte_sanctions(listes, noms):
    entete = f"""/* L’Atlas — listes de sanctions financières (UE, États-Unis), pour la page « Contrôle des sanctions ».
   Généré par scripts/collect_conformite.py le {date.today().isoformat()} — ne pas modifier à la main.
   Sources : liste consolidée des sanctions financières de l’UE (Commission européenne, CC BY 4.0) ;
   liste SDN de l’OFAC (Trésor des États-Unis). Voir LICENCES-TIERS.txt.
   Listes au : {", ".join(f"{k} {listes[k]['date']}" for k in ORDRE)}.
   Données réduites : ni date de naissance, ni adresse, ni pièce d’identité ; aéronefs de l’OFAC non repris.
   Ces listes simplifiées ne remplacent pas la source officielle.
   Format : listes[nom] = {{date, nb, url}} ; noms = [[liste (0 UE, 1 OFAC), type ("e" entité,
   "p" personne, "n" navire), nom principal, [alias], pays ISO3 ou "", programme, identifiant officiel]]. */
"""
    return (entete + "const SANCTIONS = {" + f'"maj":{js(date.today().isoformat())},"listes":{js(listes)},"noms":[\n'
            + ",\n".join(js(n) for n in noms) + "\n]};\n")

def sanctions(args, problemes):
    cible = os.path.join(args.sortie or DONNEES, "sanctions.js")
    avant = ancien(os.path.join(DONNEES, "sanctions.js"), "SANCTIONS") or {"listes": {}, "noms": []}
    listes, noms, reussies = {}, [], 0
    for i, (nom, lecture) in enumerate(zip(ORDRE, (ue, ofac))):
        garde = [n for n in avant["noms"] if n[0] == i]
        try:
            jour, fiches = lecture(args.depuis)
            fiches = [f for f in fiches if f]
            if len(fiches) < MINIMUM[nom] or len(fiches) < 0.8 * len(garde):
                raise RuntimeError(f"résultat anormalement petit ({len(fiches)} noms, {len(garde)} auparavant)")
            reussies += 1
        except Exception as e:  # noqa: BLE001
            problemes.append(f"{nom} : {e} — ancienne liste conservée")
            if not garde:
                continue
            jour, fiches = avant["listes"][nom]["date"], garde
        listes[nom] = {"date": jour, "nb": len(fiches), "url": PAGES[nom]}
        noms += fiches
        print(f"{nom} : {len(fiches)} noms, liste du {jour}")
    if len(listes) < len(ORDRE):
        problemes.append("une liste manque et aucune version antérieure n’existe : fichier non écrit")
        return
    if not reussies:
        return
    texte = texte_sanctions(listes, noms)
    if len(texte.encode()) > TAILLE_MAX:
        print("Fichier trop lourd : écritures non latines retirées.")
        noms = [n[:3] + [[a for a in n[3] if latin(a)]] + n[4:] for n in noms]
        texte = texte_sanctions(listes, noms)
    print(f"{len(noms)} noms, {len(texte.encode()) / 1e6:.2f} Mo")
    if not args.dry_run:
        ecrire(cible, texte)

# ---------- Gouvernance ----------
def pays_connus():
    return set(re.findall(r'"([A-Z]{3})":"\d{3}"', open(os.path.join(RACINE, "assets/js/iso.js"), encoding="utf-8").read())) | {"XKX"}

def gouvernance(args, problemes):
    cible = os.path.join(args.sortie or DONNEES, "gouvernance.js")
    valides, series = pays_connus(), {}
    try:
        for k in WGI:
            url = (f"https://api.worldbank.org/v2/country/all/indicator/GOV_WGI_{k.upper()}.EST"
                   "?format=json&per_page=400&mrnev=1")
            lignes = json.loads(get(url, delai=90)[0])[1]
            series[k] = {l["countryiso3code"]: (int(l["date"]), l["value"]) for l in lignes
                         if l["countryiso3code"] in valides and l["value"] is not None and -3.5 < l["value"] < 3.5}
            if len(series[k]) < MIN_PAYS:
                raise RuntimeError(f"{k} : seulement {len(series[k])} pays")
        annee = Counter(a for s in series.values() for a, _ in s.values()).most_common(1)[0][0]
        pays = {}
        for k, s in series.items():
            for iso, (a, v) in s.items():
                if a >= annee - 1:        # les séries abandonnées sont écartées
                    pays.setdefault(iso, {})[k] = round(v, 2)
        if len(pays) < MIN_PAYS:
            raise RuntimeError(f"seulement {len(pays)} pays")
    except Exception as e:  # noqa: BLE001
        problemes.append(f"gouvernance : {e} — ancien fichier conservé")
        return
    avant = ancien(cible, "GOUVERNANCE")
    pays = dict(sorted(pays.items()))
    if avant and avant["pays"] == pays and avant["annee"] == annee:
        print("gouvernance : aucun changement.")
        return
    source = "Banque mondiale, Indicateurs mondiaux de gouvernance (CC BY 4.0)"
    texte = f"""/* L’Atlas — gouvernance par pays : six indicateurs mondiaux, de -2,5 (faible) à 2,5 (forte).
   Généré par scripts/collect_conformite.py le {date.today().isoformat()} — ne pas modifier à la main.
   Source : {source}, https://www.worldbank.org/en/publication/worldwide-governance-indicators ; année {annee}.
   Format : pays[ISO3] = {{cc (maîtrise de la corruption), ge (efficacité des pouvoirs publics),
   pv (stabilité politique, absence de violence), rl (État de droit), rq (qualité de la réglementation),
   va (voix citoyenne et redevabilité)}} ; un indicateur non publié est absent. Valeurs arrondies à 0,01. */
const GOUVERNANCE = {{"maj":{js(date.today().isoformat())},"annee":{annee},"source":{js(source)},"pays":{{
""" + ",\n".join(f"{js(k)}:{js(v)}" for k, v in pays.items()) + "\n}};\n"
    print(f"gouvernance : {len(pays)} pays, année {annee}")
    if not args.dry_run:
        ecrire(cible, texte)

def veille_travail(problemes):
    """travail.js est tenu à la main : prévenir quand une nouvelle édition est annoncée."""
    url = ("https://www.federalregister.gov/api/v1/documents.json?per_page=5&order=newest"
           "&conditions%5Bterm%5D=%22List+of+Goods+Produced+by+Child+Labor+or+Forced+Labor%22"
           f"&conditions%5Bpublication_date%5D%5Bgte%5D={DERNIERE_LISTE_DOL}&fields%5B%5D=title&fields%5B%5D=publication_date")
    try:
        for d in json.loads(get(url, tentatives=2, delai=60)[0]).get("results", []):
            if d["publication_date"] > DERNIERE_LISTE_DOL and d["title"].startswith("Notice of") and "List of Goods" in d["title"] and "Amendment" not in d["title"]:
                problemes.append(f"travail.js à relire : nouvelle édition annoncée le {d['publication_date']}")
    except Exception as e:  # noqa: BLE001
        print(f"veille travail.js impossible ({e})")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("partie", choices=("sanctions", "gouvernance"))
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--depuis")
    ap.add_argument("--sortie")
    args = ap.parse_args()
    problemes = []
    if args.partie == "sanctions":
        sanctions(args, problemes)
    else:
        gouvernance(args, problemes)
        veille_travail(problemes)
    if inconnus:
        print("Pays non reconnus (laissés vides) :", dict(inconnus.most_common(30)))
    if problemes:
        print("\nAVERTISSEMENTS :\n- " + "\n- ".join(problemes))
        sys.exit(1)

if __name__ == "__main__":
    main()
