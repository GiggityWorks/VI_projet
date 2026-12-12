"""Rendements 2023 et 2024, Sicile et Italie entière, d'après l'ISTAT (dataset « Coltivazioni », superfici e produzione).

Sortie : app/data/sicile.json. Rendement = production récoltée (quintaux) / superficie totale (ha), en t/ha.
Usage : python scripts/prepare_istat_sicile.py
"""
import csv, io, json, urllib.request, collections, pathlib

URL = ("https://esploradati.istat.it/SDMXWS/rest/data/IT1,101_1015_DF_DCSP_COLTIVAZIONI_1,1.0/"
       "A.IT+ITG1...?startPeriod=2019&endPeriod=2025")
CULTURES = [  # code ISTAT, libellé
    ("WHEATD", "Blé dur"), ("BARLEY", "Orge"), ("OLIVTAB_OIL", "Olives"), ("WINEES", "Raisin de cuve"),
    ("EARLATOES", "Pommes de terre primeurs"), ("LEMON", "Citrons"), ("ORANGE", "Oranges"),
]
ANNEES = ["2021", "2022", "2023", "2024", "2025"]

req = urllib.request.Request(URL, headers={"Accept": "application/vnd.sdmx.data+csv;version=1.0.0"})
rows = list(csv.DictReader(io.TextIOWrapper(urllib.request.urlopen(req, timeout=300), encoding="utf-8")))
V = collections.defaultdict(dict)
for x in rows:
    if x["OBS_VALUE"]:
        V[(x["REF_AREA"], x["DATA_TYPE"], x["TYPE_OF_CROP"])][x["TIME_PERIOD"]] = float(x["OBS_VALUE"])

def rendement(zone, code, an):
    prod, surf = V[(zone, "HP_Q_EXT", code)].get(an), V[(zone, "ART", code)].get(an)
    return round(prod / 10 / surf, 3) if prod and surf else None

out = {"source": "ISTAT, Coltivazioni : superfici e produzione (101_1015_DF_DCSP_COLTIVAZIONI_1)", "unite": "t/ha",
       "cultures": [{"code": c, "libelle": l,
                     "sicile": {a: rendement("ITG1", c, a) for a in ANNEES},
                     "italie": {a: rendement("IT", c, a) for a in ANNEES}} for c, l in CULTURES]}
dest = pathlib.Path(__file__).resolve().parents[1] / "app" / "data" / "sicile.json"
dest.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print("écrit", dest)
