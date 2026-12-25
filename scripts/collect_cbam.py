#!/usr/bin/env python3
"""
Prix officiel des certificats de la taxe carbone aux frontières (CBAM), sans IA, bibliothèque standard.
Source : tableau publié par la Commission européenne (un prix par trimestre en 2026, par semaine dès 2027).

Écrit assets/data/cbam.js seulement si un prix a changé. Si le tableau est illisible, si un prix est
invraisemblable ou si rien n'a été publié depuis longtemps, l'ancien fichier est conservé et le script
se termine avec le code 1.

Usage : python3 scripts/collect_cbam.py [--dry-run] [--html FICHIER] [--sortie FICHIER]
"""
import argparse, html, json, os, re, sys, time, urllib.request
from datetime import date, datetime

CIBLE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets/data/cbam.js")
URL = "https://taxation-customs.ec.europa.eu/carbon-border-adjustment-mechanism/price-cbam-certificates_en"
MOIS = "January February March April May June July August September October November December".split()
BORNES, SAUT_MAX, SILENCE_MAX = (20, 400), 0.5, 125

def page():
    for i in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0 (compatible; data-collector)"}), timeout=60) as r:
                return r.read().decode("utf-8")
        except Exception as e:  # noqa: BLE001
            if i == 3:
                raise RuntimeError(f"page de la Commission inaccessible ({e})") from None
            time.sleep(8 * (i + 1))

def jour(s):
    m = re.search(r"(\d{1,2}) ([A-Z][a-z]+) (20\d\d)", s)
    return date(int(m[3]), MOIS.index(m[2]) + 1, int(m[1])).isoformat() if m and m[2] in MOIS else None

def lire(texte):
    """(prix publiés, date du prochain prix annoncé)"""
    prix, attendus, auj = [], [], date.today().isoformat()
    for t in re.findall(r"<table.*?</table>", texte, re.S):
        if not re.search(r"price", t, re.I):
            continue
        for tr in re.findall(r"<tr.*?</tr>", t, re.S):
            c = [re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", x))).strip() for x in re.findall(r"<td.*?</td>", tr, re.S)]
            if len(c) < 3:
                continue
            q, d, v = re.search(r"Q([1-4]) (20\d\d)", c[0]), jour(c[-2]), re.fullmatch(r"€? ?(\d{2,3}(?:[.,]\d{1,2})?) ?€?", c[-1])
            if not d:
                raise RuntimeError(f"date illisible : {c}")
            if v:
                x = float(v[1].replace(",", "."))
                if not BORNES[0] <= x <= BORNES[1] or d > auj:
                    raise RuntimeError(f"prix invraisemblable : {c}")
                prix.append({"a": int(q[2]), "t": int(q[1]), "publie": d, "v": x} if q else {"publie": d, "v": x})
            elif c[-1]:
                raise RuntimeError(f"prix illisible : {c}")
            elif d >= auj:
                attendus.append(d)
    if not prix:
        raise RuntimeError("aucun prix trouvé : la page a sans doute changé")
    prix.sort(key=lambda p: p["publie"])
    for a, b in zip(prix, prix[1:]):
        if abs(b["v"] / a["v"] - 1) > SAUT_MAX:
            raise RuntimeError(f"saut de prix anormal : {a['v']} puis {b['v']}")
    if (date.today() - datetime.fromisoformat(prix[-1]["publie"]).date()).days > SILENCE_MAX:
        raise RuntimeError(f"aucun nouveau prix depuis le {prix[-1]['publie']} : vérifier la page")
    return prix, min(attendus, default=None)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--html")
    ap.add_argument("--sortie", default=CIBLE)
    a = ap.parse_args()
    try:
        prix, attendu = lire(open(a.html, encoding="utf-8").read() if a.html else page())
        ancien = json.loads(re.search(r"const CBAM = (\{.*\});", open(CIBLE, encoding="utf-8").read())[1]) if os.path.exists(CIBLE) else {"prix": []}
        trimestres = lambda l: {(p["a"], p["t"]) for p in l if "t" in p}
        if trimestres(ancien["prix"]) - trimestres(prix):      # un ancien trimestre retiré de la page reste connu
            prix = sorted([p for p in ancien["prix"] if "t" in p and (p["a"], p["t"]) not in trimestres(prix)] + prix, key=lambda p: p["publie"])
        prix = [p for p in prix if "t" in p] + [p for p in prix if "t" not in p][-60:]
    except Exception as e:  # noqa: BLE001
        print(f"ÉCHEC : {e} — ancien fichier conservé")
        sys.exit(1)
    print(f"{len(prix)} prix, dernier : {prix[-1]['v']} € publié le {prix[-1]['publie']} ; prochain attendu : {attendu or 'non annoncé'}")
    if ancien["prix"] == prix and ancien.get("attendu") == attendu:
        print("Aucun changement.")
        return
    if a.dry_run:
        return
    with open(a.sortie, "w", encoding="utf-8") as f:
        f.write(f"""/* L’Atlas — prix officiel des certificats de la taxe carbone aux frontières, en euros par tonne de CO₂.
   Généré par scripts/collect_cbam.py — ne pas modifier à la main. Source : Commission européenne, {URL}
   prix = [{{a: année, t: trimestre (absents pour un prix hebdomadaire), publie, v}}] ; attendu = date du prochain prix annoncé. */
const CBAM = {json.dumps({"maj": date.today().isoformat(), "url": URL, "attendu": attendu, "prix": prix}, ensure_ascii=False, separators=(",", ":"))};
""")

if __name__ == "__main__":
    main()
