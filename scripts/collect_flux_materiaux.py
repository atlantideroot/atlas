#!/usr/bin/env python3
"""
Collecte des échanges bilatéraux de matériaux critiques depuis l'API UN Comtrade
et régénération de assets/data/flux_materiaux.js.

Usage :
    python3 scripts/collect_flux_materiaux.py            # collecte et écrit flux_materiaux.js
    python3 scripts/collect_flux_materiaux.py --dry-run  # collecte, affiche le bilan, n'écrit rien
    python3 scripts/collect_flux_materiaux.py --resume resume.md  # résumé Markdown des écarts

Même méthode que scripts/collect_flux.py (dont les fonctions sont réutilisées) :
déclarations d'importation de chaque pays pour sa dernière année complète, données miroir
pour les pays qui ne déclarent pas. Les codes d'un même matériau sont interrogés en un seul
appel (cmdCode=2603,7402,7403) : 20 matériaux × 3 années × 2 sens = 120 appels.
Seuil plus bas que pour l'énergie (0,02 Md$) pour que les petits marchés apparaissent.
"""
import collections, datetime, json, os, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import collect_flux as cf  # noqa: E402

SORTIE = cf.RACINE / "assets" / "data" / "flux_materiaux.js"
SEUIL_MD = 0.02     # flux minimal conservé, en milliards de dollars
DECIMALES = 3       # valeurs arrondies à 0,001 Md$ (1 M$)

# clé MATERIAUX (assets/data/ressources.js) → (libellé, codes SH). Ordre de MATERIAUX.
# Exclus : gallium et germanium (SH 811292 regroupe gallium, germanium, indium, niobium et
# vanadium bruts ; 282560 mélange oxydes de germanium et dioxyde de zirconium), uranium
# (déjà dans les flux d'énergie), spodumène (SH 253090, mélangé à d'autres minéraux).
MATERIAUX = [
    ("lithium", "Lithium (carbonate, hydroxyde)", ["283691", "282520"]),
    ("cobalt", "Cobalt (minerai, métal, oxydes)", ["260500", "810520", "282200"]),
    ("nickel", "Nickel (minerai, mattes, métal)", ["260400", "7501", "7502"]),
    ("cuivre", "Cuivre (minerai, anodes, cathodes)", ["2603", "7402", "7403"]),
    ("graphite", "Graphite (naturel et synthétique)", ["250410", "250490", "380110"]),
    ("terres-rares", "Terres rares (métaux, composés, aimants)", ["280530", "2846", "850511"]),
    ("manganese", "Manganèse (minerai)", ["2602"]),
    ("silicium", "Silicium (polysilicium)", ["280461"]),
    ("platine", "Platine et platinoïdes", ["7110"]),
    ("vanadium", "Vanadium (ferrovanadium, oxydes)", ["720292", "282530"]),
    ("tungstene", "Tungstène (minerai, métal)", ["2611", "810194"]),
    ("antimoine", "Antimoine (minerai, métal)", ["261710", "811010"]),
    ("magnesium", "Magnésium (métal brut)", ["810411", "810419"]),
    ("aluminium", "Aluminium (bauxite, alumine, métal)", ["2606", "281820", "7601"]),
    ("etain", "Étain (minerai, métal)", ["2609", "8001"]),
    ("fluorine", "Fluorine (spath fluor)", ["252921", "252922"]),
    ("titane", "Titane (minerais, éponge)", ["2614", "810820"]),
    ("niobium", "Niobium (ferroniobium)", ["720293"]),
    ("tantale", "Tantale (coltan, métal)", ["261590", "810320"]),
    ("chrome", "Chrome (minerai, ferrochrome)", ["2610", "720241", "720249"]),
    ("fer", "Fer (minerai)", ["260111", "260112"]),
    # or : brut non monétaire seulement (710820 = or monétaire des banques centrales, exclu)
    ("or", "Or (brut, non monétaire)", ["710811", "710812"]),
]
CODES = {code: cle for cle, _, codes in MATERIAUX for code in codes}
GROUPES = [codes for _, _, codes in MATERIAUX]
SOURCES = [[cle, lib] for cle, lib, _ in MATERIAUX]

# Garde-fous : en dessous, la collecte est jugée incomplète
MIN_FLUX, MIN_TOTAL = 600, 150


def verifier_codes():
    """Un code à 4 chiffres ne doit pas recouvrir un code à 6 chiffres de la même position."""
    tous = list(CODES)
    assert len(tous) == sum(len(g) for g in GROUPES), "code SH en double"
    for a in tous:
        for b in tous:
            if a != b and b.startswith(a):
                raise SystemExit(f"Codes SH qui se recouvrent : {a} et {b}")


def ecrire(paires, geo):
    flux, manquants, annees, annee_ref, utilises = cf.selectionner(paires, geo, SEUIL_MD, DECIMALES)
    aujourdhui = datetime.date.today().isoformat()
    codes_txt = " ; ".join(f"{lib.split(' (')[0].lower()} {', '.join(c)}" for _, lib, c in MATERIAUX)
    meta = {
        "annee": annee_ref,
        "annees": dict(sorted(annees.items())),
        "unite": "Md$",
        "extraction": aujourdhui,
        "definition": "Valeur des échanges de matériaux critiques pour la transition énergétique, de minerai de fer "
                      "et d’or (minerais, produits intermédiaires et métaux bruts), en milliards de dollars courants.",
        "methode": "Déclarations d’importation (CIF) de chaque pays pour sa dernière année complète ; données "
                   "miroir (exportations FOB des partenaires) pour les pays qui ne déclarent pas. Flux ≥ 0,02 Md$.",
        "sources": ["UN Comtrade — API v1, SH : " + codes_txt],
        "avertissement": "Données douanières officielles, à lire comme des ordres de grandeur. Gallium et germanium "
                         "absents (codes douaniers partagés avec l’indium, le niobium et le vanadium) ; le spodumène "
                         "(minerai de lithium) est exclu car déclaré avec d’autres minéraux : le lithium australien "
                         "n’apparaît donc qu’en partie. Le tantale inclut les minerais de niobium-tantale-vanadium "
                         "(SH 261590, surtout du coltan). Les terres rares incluent les aimants permanents métalliques "
                         "(SH 850511, pas uniquement NdFeB). Le platine inclut tous les platinoïdes (palladium, rhodium…). "
                         "L’aluminium additionne bauxite, alumine et métal brut. L’or exclut l’or monétaire (SH 710820) ; les flux d’or reflètent surtout le raffinage (Suisse, Émirats, Hong Kong, Royaume-Uni) et les mouvements de lingots, pas seulement la production minière. Certains flux sont déclarés sous le pays "
                         "de transit ou de raffinage, et les années de référence varient selon les pays.",
    }
    lignes = [
        "/* Flux bilatéraux de matériaux critiques — FICHIER GÉNÉRÉ par scripts/collect_flux_materiaux.py,",
        "   ne pas modifier à la main.",
        f"   Source : UN Comtrade (API v1). Extraction du {aujourdhui}. */",
        "const FLUX_MAT_META = " + json.dumps(meta, ensure_ascii=False, indent=2) + ";",
        "",
        "/* [clé du matériau dans MATERIAUX (assets/data/ressources.js), libellé] */",
        "const FLUX_MAT_SOURCES = " + json.dumps(SOURCES, ensure_ascii=False) + ";",
        "",
        "/* [exportateur, importateur, { matériau: Md$ }, { an: année, base: M = déclaré par l’importateur, X = miroir }] */",
        "const FLUX_MAT = [",
        ",\n".join("  " + json.dumps(e, ensure_ascii=False, separators=(", ", ": ")) for _, e in flux),
        "];",
        "",
        "/* Pays : ISO3 → [nom, latitude, longitude, région] (référence : scripts/pays_geo.json) */",
        "const PAYS_GEO_MAT = {",
        ",\n".join(f'  "{c}": {json.dumps(geo[c], ensure_ascii=False)}' for c in utilises),
        "};",
        "",
    ]
    return "\n".join(lignes), flux, manquants, annee_ref


def main():
    cf.lire_env()
    cle = os.environ.get("COMTRADE_API_KEY")
    if not cle:
        raise SystemExit("COMTRADE_API_KEY manquante (variable d’environnement ou fichier .env).")
    verifier_codes()
    dry = "--dry-run" in sys.argv
    an = datetime.date.today().year
    annees = [str(an - 3), str(an - 2), str(an - 1)]
    print(f"Collecte Comtrade (matériaux) pour {', '.join(annees)} : {len(GROUPES) * len(annees) * 2} appels…")
    donnees = cf.collecter(cle, annees, cf.iso_par_numero(), codes=CODES, groupes=GROUPES)
    paires, an_m = cf.assembler(donnees)
    geo = json.loads(cf.GEO.read_text())
    texte, flux, manquants, annee_ref = ecrire(paires, geo)

    total = sum(t for t, _ in flux)
    print(f"\n{len(flux)} flux conservés, total {total:,.1f} Md$, année majoritaire {annee_ref}")
    print(f"{len(an_m)} pays déclarants ; années : {dict(collections.Counter(an_m.values()))}")
    par_mat = collections.Counter()
    for _, e in flux:
        par_mat.update(e[2])
    print("Total par matériau (Md$) :")
    for c, lib in SOURCES:
        print(f"  {lib:<45} {par_mat.get(c, 0):8.2f}")
    print("Principaux flux :")
    for t, e in flux[:15]:
        print(f"  {e[0]} → {e[1]} : {t:7.2f} Md$ ({e[3]['an']}, {e[3]['base']}) {e[2]}")
    if manquants:
        print("Pays sans coordonnées dans scripts/pays_geo.json (flux ignorés, Md$) :")
        print("  " + ", ".join(f"{c} {v:.2f}" for c, v in manquants.most_common(30)))

    # Garde-fous : refuser une mise à jour manifestement incomplète
    vides = [lib for c, lib in SOURCES if not par_mat.get(c)]
    if len(flux) < MIN_FLUX or total < MIN_TOTAL or vides:
        raise SystemExit("Résultat anormalement faible"
                         + (f" (matériaux sans aucun flux : {', '.join(vides)})" if vides else "")
                         + " : flux_materiaux.js n’a pas été modifié.")

    ancien = cf.lire_flux_existant(SORTIE, "FLUX_MAT")
    if ancien is not None:
        ancien_total = sum(sum(e[2].values()) for e in ancien)
        if total < 0.7 * ancien_total:
            raise SystemExit(f"Total en baisse de plus de 30 % ({ancien_total:,.1f} → {total:,.1f} Md$) : "
                             "collecte probablement incomplète, flux_materiaux.js n’a pas été modifié.")
        cle_flux = lambda e: json.dumps(e, sort_keys=True)
        if sorted(map(cle_flux, ancien)) == sorted(cle_flux(e) for _, e in flux):
            print("\nAucun chiffre n’a changé depuis la dernière collecte : flux_materiaux.js laissé tel quel.")
            return

    resume = sys.argv[sys.argv.index("--resume") + 1] if "--resume" in sys.argv else None
    if resume:
        pathlib.Path(resume).write_text(
            cf.rediger_resume(ancien, flux, an_m, manquants, annee_ref,
                              titre="Mise à jour des flux de matériaux critiques", dec=2),
            encoding="utf-8")

    if dry:
        print("\n--dry-run : aucun fichier écrit.")
        return
    SORTIE.write_text(texte, encoding="utf-8")
    print(f"\nÉcrit : {SORTIE.relative_to(cf.RACINE)}")


if __name__ == "__main__":
    main()
