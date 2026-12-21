#!/usr/bin/env python3
"""
Fil d'actualités de la page Veille (sans IA) : titres, liens et dates publiés
par des sources institutionnelles ou de référence, via leurs flux RSS/Atom.
Rien n'est résumé ni interprété : on recopie le titre et le lien d'origine.

Écrit assets/data/actus.js. Usage : python3 scripts/collect_actus.py
"""
import email.utils, html, json, os, re, sys, urllib.error, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SORTIE = os.path.join(RACINE, "assets/data/actus.js")
FLUX = [
    ("EIA · Today in Energy", "https://www.eia.gov/rss/todayinenergy.xml", "en"),
    ("EIA · Communiqués", "https://www.eia.gov/rss/press_rss.xml", "en"),
    ("Commission européenne · Énergie", "https://energy.ec.europa.eu/node/2/rss_en", "en"),
    ("World Nuclear News", "https://www.world-nuclear-news.org/rss", "en"),
    ("Carbon Brief", "https://www.carbonbrief.org/feed/", "en"),
    ("Connaissance des Énergies", "https://www.connaissancedesenergies.org/rss.xml", "fr"),
    # presse spécialisée, publiée chaque jour (marchés, régions, matériaux)
    ("Le Monde · Énergies", "https://www.lemonde.fr/energies/rss_full.xml", "fr"),
    ("The Guardian · Energy", "https://www.theguardian.com/environment/energy/rss", "en"),
    ("OilPrice", "https://oilprice.com/rss/main", "en"),
    ("Rigzone", "https://www.rigzone.com/news/rss/rigzone_latest.aspx", "en"),
    ("LNG Prime", "https://lngprime.com/feed/", "en"),
    ("Offshore Technology", "https://www.offshore-technology.com/feed/", "en"),
    ("Hellenic Shipping News", "https://www.hellenicshippingnews.com/feed/", "en"),
    ("pv magazine", "https://www.pv-magazine.com/feed/", "en"),
    ("Energy-Storage.news", "https://www.energy-storage.news/feed/", "en"),
    ("Power Technology", "https://www.power-technology.com/feed/", "en"),
    ("Energy Monitor", "https://www.energymonitor.ai/feed/", "en"),
    ("Mining Technology", "https://www.mining-technology.com/feed/", "en"),
    ("The Northern Miner", "https://www.northernminer.com/feed/", "en"),
    ("ESI Africa", "https://www.esi-africa.com/feed/", "en"),
    ("Asian Power", "https://asian-power.com/rss.xml", "en"),
]
JOURS = 21          # ancienneté maximale
PAR_SOURCE = 6      # au plus N articles par source (évite qu'une source prolifique noie les autres)
TOTAL = 120
MIN_SOURCES = 3     # en dessous, on garde l'ancien fichier

def texte(e):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", e or ""))).strip()

def date(s):
    s = (s or "").strip()
    try:
        d = email.utils.parsedate_to_datetime(s)
    except (TypeError, ValueError):
        try:
            d = datetime.fromisoformat(s.replace("Z", "+00:00"))
        except ValueError:
            return None
    return d if d.tzinfo else d.replace(tzinfo=timezone.utc)

def lire(url):
    # l'EIA refuse les navigateurs déclarés, d'autres refusent l'agent Python : on essaie les deux
    for ua in (None, "Mozilla/5.0 (atlas-veille)"):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": ua} if ua else {})
            with urllib.request.urlopen(req, timeout=40) as r:
                return ET.fromstring(r.read())
        except urllib.error.HTTPError:
            if ua:
                raise

def articles(racine):
    local = lambda t: t.rsplit("}", 1)[-1]
    for el in racine.iter():
        if local(el.tag) not in ("item", "entry"):
            continue
        champs = {local(c.tag): c for c in el}
        lien = champs.get("link")
        url = (lien.get("href") or lien.text) if lien is not None else ""
        d = next((champs[k] for k in ("pubDate", "published", "updated", "date") if k in champs), None)
        yield texte(champs["title"].text if "title" in champs else ""), (url or "").strip(), date(d.text if d is not None else "")

def main():
    limite = datetime.now(timezone.utc) - timedelta(days=JOURS)
    tous, ok, vus = [], 0, set()
    for source, url, langue in FLUX:
        try:
            lst = [(t, re.sub(r"^http://", "https://", urllib.parse.urljoin(url, u)), d) for t, u, d in articles(lire(url))]
            lst = [a for a in lst if a[0] and a[1].startswith("https://") and a[2] and a[2] >= limite]
        except Exception as e:  # noqa: BLE001 — une source en panne ne bloque pas les autres
            print(f"⚠ {source} : {e}", file=sys.stderr)
            continue
        ok += 1
        lst.sort(key=lambda a: a[2], reverse=True)
        for titre, lien, d in lst[:PAR_SOURCE]:
            if titre.lower() in vus or lien in vus:  # même article repris par deux sources
                continue
            vus.update((titre.lower(), lien))
            tous.append({"titre": titre[:220], "url": lien, "date": d.strftime("%Y-%m-%d"), "source": source, "langue": langue,
                         "_t": d.timestamp()})
        print(f"{source} : {min(len(lst), PAR_SOURCE)} articles")
    if ok < MIN_SOURCES:
        sys.exit(f"Seulement {ok} sources joignables : fichier conservé.")
    tous.sort(key=lambda a: a.pop("_t"), reverse=True)  # du plus récent au plus ancien, à l'heure près
    meta = {"maj": datetime.now(timezone.utc).strftime("%Y-%m-%d"), "sources": [f[0] for f in FLUX]}
    contenu = ("/* Généré par scripts/collect_actus.py — ne pas modifier à la main. */\n"
               f"const ACTUS_META = {json.dumps(meta, ensure_ascii=False)};\n"
               f"const ACTUS = {json.dumps(tous[:TOTAL], ensure_ascii=False, indent=1)};\n")
    ancien = open(SORTIE, encoding="utf-8").read() if os.path.exists(SORTIE) else ""
    # ne réécrire que si la liste d'articles a changé (évite un commit quotidien inutile)
    if re.sub(r"const ACTUS_META.*\n", "", ancien) == re.sub(r"const ACTUS_META.*\n", "", contenu):
        print("Aucun nouvel article.")
        return
    with open(SORTIE, "w", encoding="utf-8") as f:
        f.write(contenu)
    print(f"{len(tous[:TOTAL])} articles écrits.")

if __name__ == "__main__":
    main()
