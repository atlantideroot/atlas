#!/usr/bin/env python3
"""
Fil d'actualités de la page Veille (sans IA) : titres, liens et dates publiés
par des sources institutionnelles ou de référence, via leurs flux RSS/Atom.
Rien n'est résumé ni interprété : on recopie le titre et le lien d'origine.

Chaque article est classé par mots-clés du titre (sans IA) : domaines (pétrole, gaz…) et
zones géographiques (mêmes régions que le globe), avec un repli sur le domaine et la zone
propres à la source. Les articles sont archivés par mois dans assets/data/actus/AAAA-MM.json
(conservés MOIS_ARCHIVE mois) ; assets/data/actus.js contient les JOURS derniers jours et la
liste des mois archivés.

Usage : python3 scripts/collect_actus.py
"""
import email.utils, hashlib, html, json, os, re, sys, urllib.error, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SORTIE = os.path.join(RACINE, "assets/data/actus.js")
ARCHIVE = os.path.join(RACINE, "assets/data/actus")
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
# domaine et zone par défaut de chaque source (repli quand le titre ne dit rien)
DEFAUT = {
    "EIA · Today in Energy": (None, "Amérique du Nord"), "EIA · Communiqués": (None, "Amérique du Nord"),
    "Commission européenne · Énergie": ("politiques", "Europe"), "World Nuclear News": ("nucleaire", None),
    "Carbon Brief": ("politiques", None), "Connaissance des Énergies": (None, None),
    "Le Monde · Énergies": (None, None), "The Guardian · Energy": (None, None),
    "OilPrice": ("petrole", None), "Rigzone": ("petrole", None), "LNG Prime": ("gaz", None),
    "Offshore Technology": ("petrole", None), "Hellenic Shipping News": ("maritime", None),
    "pv magazine": ("renouvelables", None), "Energy-Storage.news": ("renouvelables", None),
    "Power Technology": ("electricite", None), "Energy Monitor": (None, None),
    "Mining Technology": ("mines", None), "The Northern Miner": ("mines", None),
    "ESI Africa": ("electricite", "Afrique"), "Asian Power": ("electricite", "Asie-Pacifique"),
}
# domaines : clé → (libellé, motif sur le titre en minuscules)
DOMAINES = {
    "petrole": ("Pétrole", r"\b(oil|crude|brent|wti|opec|opep|p[ée]trol\w*|refin\w*|raffin\w*|gasoline|diesel|essence|gazole|barrels?|barils?|tankers?|upstream|shale|drilling|forage)\b"),
    "gaz": ("Gaz et GNL", r"\b(gas|gaz|lng|gnl|gazoducs?|regasif\w*)\b"),
    "electricite": ("Électricité et réseaux", r"\b(electricity|[ée]lectri\w*|power|grids?|r[ée]seaux?|interconnect\w*|blackouts?|pannes?|transmission|data cent\w+|utilit\w+)\b"),
    "renouvelables": ("Renouvelables et stockage", r"\b(solar|solaire|wind|[ée]olien\w*|renewables?|renouvelables?|pv|photovolta\w*|hydro\w*|geotherm\w*|g[ée]otherm\w*|batter\w+|storage|stockage|bess)\b"),
    "nucleaire": ("Nucléaire", r"\b(nuclear|nucl[ée]aire|reactors?|r[ée]acteurs?|uranium|smrs?|epr2?|fusion)\b"),
    "charbon": ("Charbon", r"\b(coal|charbon)\b"),
    "hydrogene": ("Hydrogène et ammoniac", r"\b(hydrogen|hydrog[èe]ne|ammonia|ammoniac|electroly\w+|[ée]lectroly\w+)\b"),
    "mines": ("Mines et matériaux", r"\b(mining|mines?|mini[eè]re?s?|miners?|lithium|cobalt|nickel|copper|cuivre|rare earths?|terres rares|graphite|gold|silver|iron ore|minerai\w*|bauxite|alumin\w+|zinc|tungst\w+|antimony|antimoine|gallium|germanium|critical minerals?|m[ée]taux)\b"),
    "politiques": ("Climat et politiques", r"\b(climate|climat\w*|carbon|carbone|emissions?|[ée]missions?|cop\d+|net[- ]zero|polic\w+|politique\w*|tariffs?|sanctions?|subsid\w+|regulat\w+|r[ée]glement\w*|law|loi|bill|ministers?|ministre|government|gouvernement|elections?)\b"),
    "maritime": ("Transport maritime", r"\b(shipping|vessels?|freight|fret|ports?|maritime|bulkers?|containers?|navires?|strait|d[ée]troit|red sea|mer rouge|houthis?|suez|hormuz|ormuz)\b"),
}
# zones (régions du globe) : motifs en minuscules, plus quelques sigles sensibles à la casse
ZONES = {
    "Europe": r"\b(europe\w*|eu|ue|brussels|bruxelles|france|french|fran[çc]ais\w*|germany|german|allemagne|allemand\w*|uk|britain|british|england|scotland|royaume-uni|britannique|italy|italian|italie|spain|spanish|espagne|portugal|netherlands|dutch|pays-bas|belgium|belgique|poland|polish|pologne|norway|norwegian|norv[èe]ge|sweden|swedish|su[èe]de|finland|finnish|finlande|denmark|danish|danemark|greece|greek|gr[èe]ce|austria|autriche|switzerland|swiss|suisse|ireland|irish|irlande|baltic|baltique|estonia|latvia|lithuania|north sea|mer du nord|romania|roumanie|hungary|hongrie|czech|tch[èe]que|slovakia|bulgaria|croatia|serbia|ukraine|ukrainian|ukrainien\w*|iceland|islande|edf|totalenergies|engie|macron|[ée]lys[ée]e|london|londres|berlin|madrid|rome|glasgow|amsterdam|rotterdam|equinor|[øo]rsted|rwe|iberdrola|enel|shell|bp)\b",
    "Amérique du Nord": r"\b(us|usa|u\.s\.?|america|american|am[ée]ricain\w*|[ée]tats-unis|united states|washington|texas|california|californie|alaska|louisiana|gulf coast|gulf of mexico|permian|new york|trump|biden|canada|canadian|canadien\w*|alberta|ontario|quebec|qu[ée]bec|ferc|doe|eia|epa|greenland|groenland)\b",
    "Amérique latine": r"\b(latin america|am[ée]rique latine|south america|brazil|brazilian|br[ée]sil\w*|mexico|mexican|mexique|argentina|argentine|chile|chilean|chili\w*|peru|peruvian|p[ée]rou|colombia|colombie|venezuela\w*|bolivia|bolivie|ecuador|[ée]quateur|guyana|suriname|caribbean|cara[ïi]bes|petrobras|pemex|pdvsa|vaca muerta)\b",
    "Afrique": r"\b(africa\w*|afrique|africain\w*|nigeria\w*|nig[ée]ria|south africa|afrique du sud|eskom|kenya\w*|ethiopia\w*|[ée]thiopie|egypt\w*|[ée]gypte|morocco|moroccan|maroc\w*|algeria\w*|alg[ée]rie\w*|libya\w*|libye|tunisia|tunisie|ghana\w*|senegal\w*|s[ée]n[ée]gal|mozambique|tanzania|tanzanie|angola\w*|namibia|namibie|zambia\w*|zambie|zimbabwe|congo\w*|drc|rdc|guinea|guin[ée]e|mali\w*|niger|uganda|ouganda|sudan|soudan|madagascar|sahel|cameroon|cameroun|c[ôo]te d.ivoire|ivory coast)\b",
    "Moyen-Orient": r"\b(middle east|moyen-orient|saudi|saoudi\w*|arabie|aramco|iran\w*|iraq\w*|irak\w*|israel\w*|isra[ëe]l\w*|gaza|lebanon|liban|syria\w*|syrie|jordan|jordanie|qatar\w*|uae|emirat\w*|[ée]mirats?|abu dhabi|dubai|duba[ïi]|kuwait\w*|kowe[ïi]t|oman\w*|bahrain|bahre[ïi]n|yemen\w*|y[ée]men|houthis?|gulf states|golfe|hormuz|ormuz|red sea|mer rouge|turkey|turkish|turquie|turc\w*|t[üu]rkiye|adnoc|suez)\b",
    "Asie-Pacifique": r"\b(asia\w*|asie|china|chinese|chine|chinois\w*|beijing|p[ée]kin|xinjiang|india|indian|inde|indien\w*|japan\w*|japon\w*|korea\w*|cor[ée]e\w*|taiwan\w*|ta[ïi]wan\w*|indonesia\w*|indon[ée]sie\w*|vietnam\w*|viet nam|philippine\w*|malaysia\w*|malaisie|thailand|tha[ïi]lande|singapore|singapour|pakistan\w*|bangladesh\w*|sri lanka|myanmar|birmanie|australia\w*|australie\w*|new zealand|nouvelle-z[ée]lande|papua|asean|catl|byd|sinopec|cnpc|petrochina|cnooc|south china sea|mer de chine|pacific|pacifique|tokyo|seoul|s[ée]oul|delhi|mumbai|shanghai|jakarta|sydney|queensland|western australia)\b",
    "CEI / Eurasie": r"\b(russia\w*|russie|russe\w*|moscow|moscou|kremlin|gazprom|rosneft|rosatom|lukoil|novatek|siberia\w*|sib[ée]rie|arctic lng|kazakh\w*|uzbek\w*|ouzbek\w*|turkmen\w*|azerbaijan\w*|azerba[ïi]djan|caspian|caspienne|georgia\w*|g[ée]orgie|armenia\w*|arm[ée]nie|belarus\w*|bi[ée]lorussie|kyrgyz\w*|tajik\w*)\b",
}
JOURS = 30          # ancienneté maximale du fichier principal (actus.js)
MOIS_ARCHIVE = 24   # mois conservés dans assets/data/actus/
PAR_SOURCE = 6      # au plus N articles par source (évite qu'une source prolifique noie les autres)
TOTAL = 3000       # au plus N articles dans actus.js
MIN_SOURCES = 3     # en dessous, on garde l'ancien fichier

def texte(e):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", e or ""))).strip()

def chapo(brut, n=260):
    """Court extrait d'accroche tiré du flux (sans balises), coupé au mot."""
    t = texte(brut)
    t = re.sub(r"\s*(The post .*? appeared first on .*|Continue reading.*|Read more.*|\[…\]|\[\.\.\.\])\s*$", "", t, flags=re.I).strip()
    if len(t) < 40:
        return ""
    if len(t) > n:
        t = t[:n].rsplit(" ", 1)[0].rstrip(",;:—-") + "…"
    return t

def image_ok(u):
    u = html.unescape((u or "").strip())
    if u.startswith("//"):
        u = "https:" + u
    u = re.sub(r"^http://", "https://", u)
    if not u.startswith("https://") or len(u) > 600 or re.search(r"\.(svg|gif)(\?|$)|pixel|spacer|feedburner|gravatar|logo|icon|avatar", u, re.I):
        return ""
    return u

def image_flux(el):
    """Image d'illustration fournie par le flux : media:content, media:thumbnail, enclosure ou <img> du texte."""
    local = lambda t: t.rsplit("}", 1)[-1]
    cands = []
    for c in el.iter():
        n = local(c.tag)
        if n in ("content", "thumbnail") and c.get("url") and (c.get("medium") in (None, "image") and not (c.get("type") or "image").startswith(("video", "audio"))):
            cands.append((int(c.get("width") or 0), c.get("url")))
        elif n == "enclosure" and (c.get("type") or "").startswith("image") and c.get("url"):
            cands.append((0, c.get("url")))
        elif n == "link" and c.get("rel") == "enclosure" and (c.get("type") or "").startswith("image"):
            cands.append((0, c.get("href")))
    for w, u in sorted(cands, key=lambda x: -x[0]):
        if image_ok(u):
            return image_ok(u)
    for c in el.iter():
        if local(c.tag) in ("description", "encoded", "content", "summary") and c.text:
            m = re.search(r"<img[^>]+src=[\"']([^\"']+)", c.text)
            if m and image_ok(m.group(1)):
                return image_ok(m.group(1))
    return ""

def image_page(url):
    """Image d'aperçu déclarée par la page de l'article (og:image / twitter:image)."""
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; atlas-actus)"})
        with urllib.request.urlopen(req, timeout=12) as r:
            page = r.read(400_000).decode("utf-8", "ignore")
    except Exception:  # noqa: BLE001
        return ""
    for motif in (r'<meta[^>]+(?:property|name)=["\'](?:og:image(?::secure_url)?|twitter:image)["\'][^>]*content=["\']([^"\']+)',
                  r'<meta[^>]+content=["\']([^"\']+)["\'][^>]*(?:property|name)=["\'](?:og:image|twitter:image)["\']'):
        m = re.search(motif, page, re.I)
        if m and image_ok(urllib.parse.urljoin(url, m.group(1))):
            return image_ok(urllib.parse.urljoin(url, m.group(1)))
    return ""

def ident(url):
    """Identifiant court et stable d'un article (sert aux votes des lecteurs)."""
    return hashlib.sha1(url.encode("utf-8")).hexdigest()[:12]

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
        resume = next((champs[k].text for k in ("description", "summary", "encoded", "content") if k in champs and champs[k].text), "")
        yield texte(champs["title"].text if "title" in champs else ""), (url or "").strip(), date(d.text if d is not None else ""), chapo(resume), image_flux(el)

_DOM = {k: re.compile(m) for k, (_, m) in DOMAINES.items()}
_ZON = {k: re.compile(m) for k, m in ZONES.items()}

def classer(titre, source):
    """Domaines et zones d'après les mots du titre, avec repli sur ceux de la source."""
    t = titre.lower().replace("’", "'")
    dom_def, zone_def = DEFAUT.get(source, (None, None))
    dom = [k for k, r in _DOM.items() if r.search(t)] or ([dom_def] if dom_def else ["autres"])
    zon = [k for k, r in _ZON.items() if r.search(t)] or [zone_def or "Monde"]
    return dom, zon

def lire_archive():
    arch = {}
    if os.path.isdir(ARCHIVE):
        for nom in sorted(os.listdir(ARCHIVE)):
            if re.fullmatch(r"\d{4}-\d{2}\.json", nom):
                with open(os.path.join(ARCHIVE, nom), encoding="utf-8") as f:
                    arch[nom[:7]] = json.load(f)
    return arch

def main():
    limite = datetime.now(timezone.utc) - timedelta(days=JOURS)
    nouveaux, ok, vus = [], 0, set()
    for source, url, langue in FLUX:
        try:
            lst = [(t, re.sub(r"^http://", "https://", urllib.parse.urljoin(url, u)), d, c, im) for t, u, d, c, im in articles(lire(url))]
            lst = [a for a in lst if a[0] and a[1].startswith("https://") and a[2] and a[2] >= limite]
        except Exception as e:  # noqa: BLE001 — une source en panne ne bloque pas les autres
            print(f"⚠ {source} : {e}", file=sys.stderr)
            continue
        ok += 1
        lst.sort(key=lambda a: a[2], reverse=True)
        for titre, lien, d, resume, img in lst[:PAR_SOURCE]:
            if titre.lower() in vus or lien in vus:  # même article repris par deux sources
                continue
            vus.update((titre.lower(), lien))
            dom, zon = classer(titre, source)
            nouveaux.append({"id": ident(lien), "titre": titre[:220], "url": lien, "chapo": resume, "image": img, "date": d.strftime("%Y-%m-%d"),
                             "t": d.strftime("%Y-%m-%dT%H:%M"), "source": source, "langue": langue,
                             "domaines": dom, "zones": zon})
        print(f"{source} : {min(len(lst), PAR_SOURCE)} articles")
    if ok < MIN_SOURCES:
        sys.exit(f"Seulement {ok} sources joignables : fichier conservé.")

    # archive mensuelle : on ajoute les articles inconnus, on garde les anciens tels quels
    arch = lire_archive()
    connus = {a["url"] for mois in arch.values() for a in mois} | {a["titre"].lower() for mois in arch.values() for a in mois}
    ajoutes = 0
    par_url = {a["url"]: a for mois in arch.values() for a in mois}
    for mois_ in arch.values():  # identifiants des articles archivés avant leur introduction
        for a in mois_:
            a.setdefault("id", ident(a["url"]))
    for a in nouveaux:
        if a["url"] in connus or a["titre"].lower() in connus:
            vieux = par_url.get(a["url"])
            if vieux is not None and a["chapo"] and not vieux.get("chapo"):
                vieux["chapo"] = a["chapo"]; ajoutes += 1  # complète l'extrait d'un article déjà connu
            if vieux is not None and a["image"] and not vieux.get("image"):
                vieux["image"] = a["image"]; ajoutes += 1
            continue
        arch.setdefault(a["date"][:7], []).append(a)
        connus.update((a["url"], a["titre"].lower()))
        ajoutes += 1
    a_chercher = [a for m in arch.values() for a in m
                  if not a.get("image") and not a.get("image_essai") and a["date"] >= limite.strftime("%Y-%m-%d")]
    if a_chercher:
        with ThreadPoolExecutor(8) as ex:
            for a, im in zip(a_chercher, ex.map(lambda a: image_page(a["url"]), a_chercher)):
                a["image_essai"] = 1
                if im:
                    a["image"] = im
                ajoutes += 1
        print(f"Images cherchées dans {len(a_chercher)} pages d'articles : {sum(1 for a in a_chercher if a.get('image'))} trouvées.")
    mois = sorted(arch, reverse=True)[:MOIS_ARCHIVE]
    os.makedirs(ARCHIVE, exist_ok=True)
    for nom in os.listdir(ARCHIVE):  # purge des mois trop anciens
        if re.fullmatch(r"\d{4}-\d{2}\.json", nom) and nom[:7] not in mois:
            os.remove(os.path.join(ARCHIVE, nom))
    for m in mois:
        arch[m].sort(key=lambda a: a.get("t", a["date"]), reverse=True)
        with open(os.path.join(ARCHIVE, m + ".json"), "w", encoding="utf-8") as f:
            json.dump(arch[m], f, ensure_ascii=False, separators=(",", ":"))

    recents = sorted((a for m in mois for a in arch[m] if a["date"] >= limite.strftime("%Y-%m-%d")),
                     key=lambda a: a.get("t", a["date"]), reverse=True)[:TOTAL]
    meta = {"maj": datetime.now(timezone.utc).strftime("%Y-%m-%d"), "majT": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%MZ"), "sources": [f[0] for f in FLUX],
            "jours": JOURS, "mois": [[m, len(arch[m])] for m in mois],
            "domaines": [[k, l] for k, (l, _) in DOMAINES.items()] + [["autres", "Autres"]],
            "zones": list(ZONES) + ["Monde"]}
    contenu = ("/* Généré par scripts/collect_actus.py — ne pas modifier à la main. */\n"
               f"const ACTUS_META = {json.dumps(meta, ensure_ascii=False)};\n"
               f"const ACTUS = {json.dumps(recents, ensure_ascii=False, indent=1)};\n")
    ancien = open(SORTIE, encoding="utf-8").read() if os.path.exists(SORTIE) else ""
    # ne réécrire que si la liste d'articles a changé (évite un commit quotidien inutile)
    if ajoutes == 0 and re.sub(r"const ACTUS_META.*\n", "", ancien) == re.sub(r"const ACTUS_META.*\n", "", contenu):
        print("Aucun nouvel article.")
        return
    with open(SORTIE, "w", encoding="utf-8") as f:
        f.write(contenu)
    print(f"{ajoutes} nouveaux articles archivés ; {len(recents)} articles récents écrits.")

if __name__ == "__main__":
    main()
