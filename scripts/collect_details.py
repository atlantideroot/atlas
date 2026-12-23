#!/usr/bin/env python3
"""
Compléments aux flux UN Comtrade, sans IA :
1. assets/data/flux_stades.js : les flux de matériaux séparés par stade (minerai, produit intermédiaire, produit transformé),
   pour « Dépendances cachées » : une usine s'alimente en minerai, un négociant revend du métal.
2. assets/data/flux_histo.js : premiers fournisseurs de chaque pays, année par année, pour voir une dépendance s'aggraver.

Usage :
    python3 scripts/collect_details.py                # après collect_flux.py et collect_flux_materiaux.py, dont il reprend le cache du jour
    python3 scripts/collect_details.py --depuis 2020  # complète aussi les années plus anciennes (une seule fois)
"""
import collections, datetime, json, os, sys
import collect_flux as cf
import collect_flux_materiaux as cm

STADES, HISTO = cf.RACINE / "assets/data/flux_stades.js", cf.RACINE / "assets/data/flux_histo.js"
# m : minerai ou concentré ; i : intermédiaire, qui alimente encore une usine (hydroxyde de cobalt, mattes, cuivre blister, alumine, composés de terres rares) ; le reste : t, produit transformé
MINERAI = set("260500 260400 2603 250410 250490 2602 2611 261710 2606 2609 252921 252922 2614 261590 2610 260111 260112".split())
INTER = set("282200 7501 7402 281820 2846".split())
STADE = lambda c: "m" if c in MINERAI else "i" if c in INTER else "t"
SEUIL_M = 1          # flux minimal par stade, en millions de dollars
SEUIL_H = 20         # importations minimales d'un pays pour une ressource, en M$, l'année la plus forte
PREMIERS = 6         # fournisseurs gardés par pays et par ressource
MAX_ANNEES = 8


def lire(chemin, nom):
    try:
        t = chemin.read_text(encoding="utf-8")
        return json.loads(t[t.index(f"const {nom} = ") + len(f"const {nom} = "): t.rindex(";")])
    except (OSError, ValueError):
        return None


def stades(cle, annees, num):
    codes = {c: f"{k}|{STADE(c)}" for c, k in cm.CODES.items()}
    paires, _ = cf.assembler(cf.collecter(cle, annees, num, codes=codes, groupes=cm.GROUPES))
    s = collections.defaultdict(list)
    for (exp, imp), (parts, an, base) in paires.items():
        par = collections.defaultdict(dict)
        for q, v in parts.items():
            k, e = q.split("|")
            par[k][e] = round(v / 1e6)
        for k, v in par.items():
            if sum(v.values()) >= SEUIL_M:
                s[k].append([exp, imp, v.get("m", 0), v.get("i", 0), v.get("t", 0)])
    return {k: sorted(l, key=lambda x: (-sum(x[2:]), x[0], x[1])) for k, l in sorted(s.items())}


def importations(cle, annees, num):
    """{(ressource, importateur): {année: {fournisseur: M$}}}, déclarations des importateurs seulement"""
    out = collections.defaultdict(lambda: collections.defaultdict(lambda: collections.defaultdict(float)))
    for codes, groupes in ((cf.CODES, [[c] for c in cf.CODES]), (cm.CODES, cm.GROUPES)):
        for groupe in groupes:
            for an in annees:
                for r in cf.appel({"cmdCode": ",".join(groupe), "period": an, "flowCode": "M"}, cle):
                    k = codes.get(str(r.get("cmdCode"))) if len(groupe) > 1 else codes[groupe[0]]
                    imp, exp, v = num.get(r["reporterCode"]), num.get(r["partnerCode"]), r.get("primaryValue") or 0
                    if k and imp and exp and imp != exp and v > 0 and not r.get("partner2Code", 0) and not r.get("motCode", 0) and r.get("customsCode", "C00") == "C00":
                        out[(k, imp)][an][exp] += v / 1e6
    return out


def fusion(ancien, neuf, annees):
    """garde les années déjà relevées, remplace celles du jour"""
    ans = sorted(set((ancien or {}).get("annees", [])) | {int(a) for a in annees})[-MAX_ANNEES:]
    lignes = collections.defaultdict(dict)
    for k, pays in (ancien or {}).get("pays", {}).items():
        for imp, x in pays.items():
            for i, a in enumerate(ancien["annees"]):
                if x["t"][i] is not None:
                    lignes[(k, imp)][a] = (x["t"][i], x["h"][i], {e: v[i] for e, v in x["f"].items() if v[i] is not None})
    for cle, par in neuf.items():
        for a, f in par.items():
            t = sum(f.values())
            if t >= 1:
                lignes[cle][int(a)] = (round(t), round(sum((100 * v / t) ** 2 for v in f.values())), {e: round(100 * v / t, 1) for e, v in f.items()})
    pays = collections.defaultdict(dict)
    for (k, imp), par in sorted(lignes.items()):
        par = {a: v for a, v in par.items() if a in ans}
        if len(par) < 2 or max(v[0] for v in par.values()) < SEUIL_H:
            continue
        rang = collections.Counter()
        for _, _, f in par.values():
            for e, v in f.items():
                rang[e] = max(rang[e], v)
        garde = [e for e, v in sorted(rang.items(), key=lambda x: (-x[1], x[0]))[:PREMIERS] if v >= 5]
        pays[k][imp] = {"t": [par[a][0] if a in par else None for a in ans], "h": [par[a][1] if a in par else None for a in ans],
                        "f": {e: [round(par[a][2].get(e, 0)) if a in par else None for a in ans] for e in garde}}
    return {"annees": ans, "pays": pays}


def main():
    cf.lire_env()
    cle = os.environ.get("COMTRADE_API_KEY")
    if not cle:
        raise SystemExit("COMTRADE_API_KEY manquante (variable d’environnement ou fichier .env).")
    an, num, jour = datetime.date.today().year, cf.iso_par_numero(), datetime.date.today().isoformat()
    recentes = [str(an - 3), str(an - 2), str(an - 1)]
    s = stades(cle, recentes, num)
    n = sum(map(len, s.values()))
    if n < 1500 or len(s) < 20:
        raise SystemExit(f"Stades : résultat anormalement faible ({n} flux) : rien n’a été modifié.")
    debut = int(sys.argv[sys.argv.index("--depuis") + 1]) if "--depuis" in sys.argv else an - 3
    annees = [str(a) for a in range(debut, an)]
    h = fusion(lire(HISTO, "FLUX_HISTO"), importations(cle, annees, num), annees)
    m = sum(map(len, h["pays"].values()))
    if m < 600:
        raise SystemExit(f"Historique : résultat anormalement faible ({m} séries) : rien n’a été modifié.")
    c = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
    tete = f"/* FICHIER GÉNÉRÉ par scripts/collect_details.py, ne pas modifier à la main.\n   Source : UN Comtrade (API v1), relevé du {jour}."
    if (lire(STADES, "FLUX_STADES") or {}) != s:
        STADES.write_text(tete + "\n   { matériau: [[exportateur, importateur, minerai, intermédiaire, transformé]] }, en millions de dollars. */\nconst FLUX_STADES = {\n"
                          + ",\n".join(f'"{k}":{c(l)}' for k, l in s.items()) + "\n};\n", encoding="utf-8")
    if (lire(HISTO, "FLUX_HISTO") or {}) != json.loads(c(h)):
        HISTO.write_text(tete + "\n   pays[ressource][importateur] = { t: importations en M$, h: indice de concentration, f: { fournisseur: part en % } }, une valeur par année de « annees ». */\nconst FLUX_HISTO = "
                         + c(h) + ";\n", encoding="utf-8")
    print(f"{n} flux par stade, {m} séries d’importations, années {h['annees']}")


if __name__ == "__main__":
    main()
