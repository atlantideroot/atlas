#!/usr/bin/env python3
"""
Collecte des échanges bilatéraux d'énergie depuis l'API UN Comtrade
et régénération de assets/data/flux.js.

Usage :
    python3 scripts/collect_flux.py            # collecte et écrit flux.js
    python3 scripts/collect_flux.py --dry-run  # collecte, affiche le bilan, n'écrit rien
    python3 scripts/collect_flux.py --resume resume.md  # écrit aussi un résumé Markdown des écarts

Clé requise : variable d'environnement COMTRADE_API_KEY (ou fichier .env à la racine).

Méthode :
- Codes SH : pétrole brut 2709 ; produits raffinés 2710 + GPL 271112/271113 ; GNL 271111 ;
  gaz par gazoduc 271121 ; charbon 2701 ; électricité 2716 ; uranium 261210/284410/284420.
- Pour chaque pays importateur, on retient la dernière année déclarée complète (parmi les
  trois dernières années) et ses propres déclarations d'importation (valeur CIF).
- Si un importateur ne déclare rien, on utilise les déclarations d'exportation de ses
  partenaires (« données miroir », valeur FOB).
- Seuls les flux d'au moins SEUIL_MD dollars sont conservés.
"""
import json, os, sys, time, urllib.request, urllib.error, datetime, collections, pathlib

RACINE = pathlib.Path(__file__).resolve().parent.parent
SORTIE = RACINE / "assets" / "data" / "flux.js"
GEO = RACINE / "scripts" / "pays_geo.json"
ISO_JS = RACINE / "assets" / "js" / "iso.js"

CODES = {
    "2709": "brut", "2710": "raffines", "271112": "raffines", "271113": "raffines",
    "271111": "gnl", "271121": "gaz", "2701": "charbon", "2716": "elec",
    "261210": "uranium", "284410": "uranium", "284420": "uranium",
}
SOURCES = [["brut", "Pétrole brut"], ["raffines", "Produits raffinés"], ["gaz", "Gaz par gazoduc"],
           ["gnl", "GNL"], ["charbon", "Charbon"], ["elec", "Électricité"], ["uranium", "Uranium"]]
SEUIL_MD = 0.1          # flux minimal conservé, en milliards de dollars
API = "https://comtradeapi.un.org/data/v1/get/C/A/HS"
# Codes propres à Comtrade (différents de la norme ISO numérique)
EXTRA_ISO = {490: "TWN",   # « Other Asia, nes » = Taïwan
             842: "USA", 251: "FRA", 699: "IND", 579: "NOR", 757: "CHE"}
CACHE = RACINE / ".cache" / "comtrade"


def lire_env():
    f = RACINE / ".env"
    if f.exists():
        for ligne in f.read_text().splitlines():
            if "=" in ligne and not ligne.lstrip().startswith("#"):
                k, v = ligne.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip())


def iso_par_numero():
    txt = ISO_JS.read_text()
    m = json.loads(txt[txt.index("{"): txt.rindex("}") + 1])
    return {int(n): a for a, n in m.items()} | EXTRA_ISO


def appel(params, cle, essais=5):
    """Appel à l'API, avec cache du jour dans .cache/comtrade/ (ignoré par git)."""
    nom = "_".join(f"{k}-{v}" for k, v in sorted(params.items())) + f"_{datetime.date.today()}.json"
    fichier = CACHE / nom
    if fichier.exists():
        return json.loads(fichier.read_text())
    garder = ("reporterCode", "partnerCode", "partner2Code", "motCode", "customsCode", "primaryValue")
    donnees = [{k: r.get(k) for k in garder} for r in _appel(params, cle, essais)]
    CACHE.mkdir(parents=True, exist_ok=True)
    fichier.write_text(json.dumps(donnees))
    return donnees


def _appel(params, cle, essais=5):
    url = API + "?" + "&".join(f"{k}={v}" for k, v in params.items())
    req = urllib.request.Request(url, headers={"Ocp-Apim-Subscription-Key": cle})
    for i in range(essais):
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                d = json.load(r)
            if d.get("error"):
                raise RuntimeError(d["error"])
            return d.get("data") or []
        except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError, RuntimeError) as e:
            attente = 10 * (i + 1)
            print(f"  ! {params.get('cmdCode')} {params.get('period')} {params.get('flowCode')} : {e} — nouvel essai dans {attente} s", file=sys.stderr)
            time.sleep(attente)
    raise SystemExit(f"Échec répété de l'appel Comtrade : {params}")


def collecter(cle, annees, num2iso):
    """Renvoie {flux: {(reporter, partenaire, annee): {source: valeur$}}} pour M et X."""
    donnees = {"M": collections.defaultdict(lambda: collections.defaultdict(float)),
               "X": collections.defaultdict(lambda: collections.defaultdict(float))}
    for flux in ("M", "X"):
        for code, src in CODES.items():
            for an in annees:
                lignes = appel({"cmdCode": code, "period": an, "flowCode": flux}, cle)
                n = 0
                for r in lignes:
                    rep, par = num2iso.get(r["reporterCode"]), num2iso.get(r["partnerCode"])
                    v = r.get("primaryValue") or 0
                    if not rep or not par or rep == par or v <= 0 or r.get("partner2Code", 0) != 0 \
                            or r.get("motCode", 0) != 0 or r.get("customsCode", "C00") != "C00":
                        continue
                    donnees[flux][(rep, par, int(an))][src] += v
                    n += 1
                print(f"  {flux} {code:>6} {an} : {n} lignes")
                time.sleep(1.2)
    return donnees


def annee_retenue(totaux_par_an):
    """Dernière année dont le total atteint au moins 60 % de celui de l'année précédente disponible."""
    ans = sorted(totaux_par_an)
    for i in range(len(ans) - 1, -1, -1):
        prec = totaux_par_an[ans[i - 1]] if i > 0 else 0
        if totaux_par_an[ans[i]] >= 0.6 * prec:
            return ans[i]
    return ans[-1]


def assembler(donnees):
    # Totaux déclarés par pays et par année, pour choisir l'année de référence de chacun
    tot = {"M": collections.defaultdict(lambda: collections.defaultdict(float)),
           "X": collections.defaultdict(lambda: collections.defaultdict(float))}
    for flux in ("M", "X"):
        for (rep, _, an), parts in donnees[flux].items():
            tot[flux][rep][an] += sum(parts.values())
    an_m = {rep: annee_retenue(t) for rep, t in tot["M"].items()}
    an_x = {rep: annee_retenue(t) for rep, t in tot["X"].items()}

    paires = {}
    # 1. Déclarations des importateurs
    for (imp, exp, an), parts in donnees["M"].items():
        if an_m.get(imp) == an:
            paires[(exp, imp)] = (parts, an, "M")
    # 2. Données miroir pour les importateurs qui ne déclarent rien
    for (exp, imp, an), parts in donnees["X"].items():
        if imp not in an_m and an_x.get(exp) == an and (exp, imp) not in paires:
            paires[(exp, imp)] = (parts, an, "X")
    return paires, an_m


def ecrire(paires, an_m, geo, sec):
    flux, manquants = [], collections.Counter()
    for (exp, imp), (parts, an, base) in paires.items():
        md = {k: round(v / 1e9, 2) for k, v in parts.items() if v / 1e9 >= 0.005}
        total = sum(md.values())
        if total < SEUIL_MD:
            continue
        if exp not in geo or imp not in geo:
            manquants[exp if exp not in geo else imp] += total
            continue
        flux.append((total, [exp, imp, md, {"an": an, "base": base}]))
    flux.sort(key=lambda x: (-x[0], x[1][0], x[1][1]))  # ordre stable : valeur, puis codes pays
    annees = collections.Counter(e[3]["an"] for _, e in flux)
    annee_ref = annees.most_common(1)[0][0]
    utilises = sorted({c for _, e in flux for c in e[:2]})
    aujourdhui = datetime.date.today().isoformat()

    meta = {
        "annee": annee_ref,
        "annees": dict(sorted(annees.items())),
        "unite": "Md$",
        "statut": "extraction",
        "extraction": aujourdhui,
        "definition": "Valeur des échanges de combustibles et d’énergie (pétrole brut, produits raffinés et GPL, gaz par gazoduc, GNL, charbon, électricité, uranium), en milliards de dollars courants.",
        "methode": "Déclarations d’importation (CIF) de chaque pays pour sa dernière année complète ; données miroir (exportations FOB des partenaires) pour les pays qui ne déclarent pas. Flux ≥ 0,1 Md$.",
        "sources": ["UN Comtrade — API v1, SH 2709, 2710, 271111-271121, 2701, 2716, 261210, 2844"],
        "avertissement": "Données douanières officielles : certains flux sont déclarés sous le pays de transit et non d’origine (ex. pétrole iranien déclaré « Malaisie » par la Chine). Les années de référence varient selon les pays.",
    }
    lignes = [
        "/* Flux énergétiques bilatéraux — FICHIER GÉNÉRÉ par scripts/collect_flux.py, ne pas modifier à la main.",
        f"   Source : UN Comtrade (API v1). Extraction du {aujourdhui}. */",
        "const FLUX_META = " + json.dumps(meta, ensure_ascii=False, indent=2) + ";",
        "",
        "const FLUX_SOURCES = " + json.dumps(SOURCES, ensure_ascii=False) + ";",
        "",
        "/* [exportateur, importateur, { source: Md$ }, { an: année, base: M = déclaré par l’importateur, X = miroir }] */",
        "const FLUX = [",
        ",\n".join("  " + json.dumps(e, ensure_ascii=False, separators=(", ", ": ")) for _, e in flux),
        "];",
        "",
        "/* Pays : ISO3 → [nom, latitude, longitude, région] (référence : scripts/pays_geo.json) */",
        "const PAYS_GEO = {",
        ",\n".join(f'  "{c}": {json.dumps(geo[c], ensure_ascii=False)}' for c in utilises),
        "};",
        "",
    ]
    return "\n".join(lignes), flux, manquants, annee_ref


def main():
    lire_env()
    cle = os.environ.get("COMTRADE_API_KEY")
    if not cle:
        raise SystemExit("COMTRADE_API_KEY manquante (variable d’environnement ou fichier .env).")
    dry = "--dry-run" in sys.argv
    an = datetime.date.today().year
    annees = [str(an - 3), str(an - 2), str(an - 1)]
    print(f"Collecte Comtrade pour {', '.join(annees)}…")
    donnees = collecter(cle, annees, iso_par_numero())
    paires, an_m = assembler(donnees)
    geo = json.loads(GEO.read_text())
    texte, flux, manquants, annee_ref = ecrire(paires, an_m, geo, None)

    total = sum(t for t, _ in flux)
    print(f"\n{len(flux)} flux conservés, total {total:,.0f} Md$, année majoritaire {annee_ref}")
    print(f"{len(an_m)} pays déclarants ; années : {dict(collections.Counter(an_m.values()))}")
    print("Principaux flux :")
    for t, e in flux[:15]:
        print(f"  {e[0]} → {e[1]} : {t:6.1f} Md$ ({e[3]['an']}, {e[3]['base']})")
    if manquants:
        print("Pays sans coordonnées dans scripts/pays_geo.json (flux ignorés, Md$) :")
        print("  " + ", ".join(f"{c} {v:.1f}" for c, v in manquants.most_common(30)))

    # Garde-fou : refuser une mise à jour manifestement incomplète
    if len(flux) < 150 or total < 800:
        raise SystemExit("Résultat anormalement faible : flux.js n’a pas été modifié.")

    ancien = lire_flux_existant()
    if ancien is not None:
        ancien_total = sum(sum(e[2].values()) for e in ancien)
        if total < 0.7 * ancien_total:
            raise SystemExit(f"Total en baisse de plus de 30 % ({ancien_total:,.0f} → {total:,.0f} Md$) : "
                             "collecte probablement incomplète, flux.js n’a pas été modifié.")
        cle_flux = lambda e: json.dumps(e, sort_keys=True)
        if sorted(map(cle_flux, ancien)) == sorted(cle_flux(e) for _, e in flux):
            print("\nAucun chiffre n’a changé depuis la dernière collecte : flux.js laissé tel quel.")
            return

    resume = sys.argv[sys.argv.index("--resume") + 1] if "--resume" in sys.argv else None
    if resume:
        pathlib.Path(resume).write_text(rediger_resume(ancien, flux, an_m, manquants, annee_ref), encoding="utf-8")

    if dry:
        print("\n--dry-run : aucun fichier écrit.")
        return
    SORTIE.write_text(texte, encoding="utf-8")
    print(f"\nÉcrit : {SORTIE.relative_to(RACINE)}")


def lire_flux_existant():
    """Relit le tableau FLUX du fichier actuel (format généré par ce script), ou None."""
    try:
        txt = SORTIE.read_text(encoding="utf-8")
        bloc = txt[txt.index("const FLUX = [") + len("const FLUX = "): txt.index("];", txt.index("const FLUX = [")) + 1]
        return json.loads(bloc)
    except (OSError, ValueError):
        return None


def nb(x):
    return f"{x:,.0f}".replace(",", " ")


def rediger_resume(ancien, flux, an_m, manquants, annee_ref):
    """Résumé Markdown pour la pull request."""
    total = sum(t for t, _ in flux)
    l = [f"## Mise à jour des flux — extraction du {datetime.date.today():%d/%m/%Y}", "",
         f"- **{len(flux)} flux**, total **{nb(total)} Md$**",
         f"- Année majoritaire : **{annee_ref}** ; pays déclarants par année : "
         + ", ".join(f"{a} : {n}" for a, n in sorted(collections.Counter(an_m.values()).items()))]
    if ancien:
        at = sum(sum(e[2].values()) for e in ancien)
        l.append(f"- Avant : {len(ancien)} flux, {nb(at)} Md$ (écart {100 * (total - at) / at:+.1f} %)")
        avant = {(e[0], e[1]): sum(e[2].values()) for e in ancien}
        apres = {(e[0], e[1]): t for t, e in flux}
        ecarts = sorted(((apres.get(k, 0) - avant.get(k, 0), k) for k in set(avant) | set(apres)), key=lambda x: -abs(x[0]))[:15]
        l += ["", "### Plus fortes variations", "", "| Flux | Avant | Après | Écart |", "|---|---:|---:|---:|"]
        for d, (a, b) in ecarts:
            l.append(f"| {a} → {b} | {avant.get((a, b), 0):.1f} | {apres.get((a, b), 0):.1f} | {d:+.1f} |")
    l += ["", "### Principaux flux", "", "| Flux | Md$ | Année | Base |", "|---|---:|---:|---|"]
    for t, e in flux[:10]:
        l.append(f"| {e[0]} → {e[1]} | {t:.1f} | {e[3]['an']} | {'importateur' if e[3]['base'] == 'M' else 'miroir'} |")
    if manquants:
        l += ["", "Pays sans coordonnées dans `scripts/pays_geo.json` (flux ignorés) : "
              + ", ".join(f"{c} ({v:.1f} Md$)" for c, v in manquants.most_common(15))]
    l += ["", "Vérifier : ouvrir l’onglet *Files changed*, puis fusionner si les ordres de grandeur sont cohérents."]
    return "\n".join(l) + "\n"


if __name__ == "__main__":
    main()
