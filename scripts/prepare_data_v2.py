"""Prépare les données de la version 2 de l'application (app/data/).

Usage (depuis la racine du projet) : python3 scripts/prepare_data_v2.py
Nécessite pandas. À lancer après prepare_data.py, qui produit dans app/data/ les fichiers de la v1 réutilisés tels quels.

Sources ajoutées pour la v2 :
- OFS, entrants en formation professionnelle initiale par domaine (px-x-1502020100_103), téléchargé avec
  python3 scripts/fetch_ofs.py px-x-1502020100_103 <raw>/ofs/formation_entrants_domaine_2005-2025.csv "Ausbildungsfeld=*"
- FAO EcoCrop (plages de température optimales des cultures), copie publiée par le projet OpenCLIM :
  https://raw.githubusercontent.com/OpenCLIM/ecocrop/main/EcoCrop_DB.csv -> <raw>/ecocrop/EcoCrop_DB.csv
"""
import json
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
# les données brutes ont été déplacées dans scripts/data/raw ; on accepte les deux emplacements
RAW = next(p for p in (ROOT / "data" / "raw", ROOT / "scripts" / "data" / "raw") if p.exists())
OUT = ROOT / "app" / "data"
OUT.mkdir(parents=True, exist_ok=True)


def rnd(v, n=1):
    return None if v is None or pd.isna(v) else round(float(v), n)


def save(name, obj):
    p = OUT / f"{name}.json"
    p.write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{p.relative_to(ROOT)}: {p.stat().st_size / 1024:.0f} Ko")


# Fichiers de la v1 réutilisés tels quels, écrits directement dans app/data/ par scripts/prepare_data.py :
# structure_suisse, taa, sol, reprise, revenus, simulateur

# ---------------------------------------------------------------------------------------------
# Acte I : pyramide des âges des chef·fes d'exploitation (Eurostat ef_m_farmang)
# ---------------------------------------------------------------------------------------------
age = pd.read_csv(RAW / "eurostat/eurostat_chefs_exploitation_age_sexe_2010-2023.csv")
age = age[(age.statinfo == "TOTAL") & (age.so_eur == "TOTAL") & (age.uaarea == "TOTAL") & (age.unit == "HLD")]
# classes de 10 ans (les classes Eurostat de 5 ans sont regroupées pour comparer 2010 et 2016)
GROUPES = {"< 35": ["Y_LT25", "Y25-34"], "35–44": ["Y35-44", "Y35-39", "Y40-44"], "45–54": ["Y45-54"],
           "55–64": ["Y55-64"], "65 +": ["Y_GE65"]}
pyr = {}
for annee in (2010, 2016):
    d = age[(age.geo == "CH") & (age.annee == annee)]
    pyr[annee] = {}
    for sexe in ("M", "F"):
        s = d[d.sex == sexe].set_index("age").valeur
        pyr[annee][sexe] = [int(sum(s.get(a, 0) for a in codes)) for codes in GROUPES.values()]
    pyr[annee]["total"] = int(d[(d.sex == "T") & (d.age == "TOTAL")].valeur.iloc[0])
# part des 55 ans et plus chez les voisins (même source, 2016) pour situer la Suisse
voisins = {}
for code, nom in {"CH": "Suisse", "FR": "France", "DE": "Allemagne", "AT": "Autriche", "IT": "Italie"}.items():
    d = age[(age.geo == code) & (age.annee == 2016) & (age.sex == "T")].set_index("age").valeur
    voisins[nom] = {"plus55": rnd(100 * (d["Y55-64"] + d["Y_GE65"]) / d["TOTAL"]),
                    "moins35": rnd(100 * (d["Y_LT25"] + d["Y25-34"]) / d["TOTAL"])}
save("pyramide", {"classes": list(GROUPES), "annees": pyr, "voisins_2016": voisins})

# ---------------------------------------------------------------------------------------------
# Acte I : entrants en formation professionnelle initiale par domaine (OFS)
# ---------------------------------------------------------------------------------------------
fo = pd.read_csv(RAW / "ofs/formation_entrants_domaine_2005-2025.csv")
fo.columns = ["domaine", "canton", "type", "mode", "sexe", "annee", "valeur"]
fo["valeur"] = pd.to_numeric(fo.valeur, errors="coerce")
piv = fo.pivot_table(index="domaine", columns="annee", values="valeur")
annees_fo = [int(a) for a in piv.columns]
# domaines comparables : présents toute la période et au moins 1 000 entrants en 2010
garde = [d for d in piv.index if (piv.loc[d] > 0).all() and piv.loc[d, 2010] >= 1000]
save("apprentissage", {
    "annees": annees_fo,
    "agriculture": "Culture et élevage",
    "total": "Domaine de formation - total",
    "domaines": {d: [int(v) for v in piv.loc[d]] for d in garde},
})

# ---------------------------------------------------------------------------------------------
# Acte II : climat (stations NBCN homogènes de MétéoSuisse)
# ---------------------------------------------------------------------------------------------
anom, stations_longues = {}, []
for f in sorted((RAW / "meteosuisse/annuel").glob("ogd-nbcn_*_y.csv")):
    d = pd.read_csv(f, sep=";")
    d["annee"] = d.reference_timestamp.str[6:10].astype(int)
    s = d.set_index("annee").ths200y0
    if s.loc[1871:1900].notna().sum() == 30:  # stations avec un relevé complet de la période préindustrielle
        stations_longues.append(f.stem.split("_")[1].upper())
        anom[f.stem] = s - s.loc[1871:1900].mean()
anom = pd.DataFrame(anom)
anom = anom[anom.notna().sum(axis=1) == anom.shape[1]].mean(axis=1)  # années complètes seulement
anom = anom[anom.index <= 2025]  # 2026 incomplet

ST = {"ber": "Berne", "pay": "Payerne", "sma": "Zurich", "gve": "Genève", "bas": "Bâle", "sio": "Sion", "lug": "Lugano"}
saisons = {}
for code, nom in ST.items():
    d = pd.read_csv(RAW / f"meteosuisse/mensuel/ogd-nbcn_{code}_m.csv", sep=";")
    d["annee"] = d.reference_timestamp.str[6:10].astype(int)
    d["mois"] = d.reference_timestamp.str[3:5].astype(int)
    out = {}
    for cle, mois in {"avr_sep": range(4, 10), "jun_aou": range(6, 9)}.items():
        g = d[d.mois.isin(mois)].groupby("annee").ths200m0.agg(["mean", "count"])
        g = g[g["count"] == len(mois)]["mean"]
        out[cle] = {"1871-1900": rnd(g.loc[1871:1900].mean()) if g.loc[1871:1900].notna().sum() == 30 else None,
                    "1961-1990": rnd(g.loc[1961:1990].mean()), "1981-2010": rnd(g.loc[1981:2010].mean()),
                    "1991-2020": rnd(g.loc[1991:2020].mean()),
                    "2015-2025": rnd(g.loc[2015:2025].mean())}
    saisons[nom] = out
# référence 1871–1900, comme les bandes de réchauffement : on garde les stations qui couvrent cette période
saisons = {k: v for k, v in saisons.items() if v["jun_aou"]["1871-1900"] is not None}

# FAO EcoCrop : plage de température optimale (TOPMN–TOPMX) et absolue (TMIN–TMAX)
CULTURES = [  # nom scientifique, nom affiché, cultivée à grande échelle en Suisse aujourd'hui
    ("Hordeum vulgare", "Orge", True), ("Triticum aestivum", "Blé tendre", True),
    ("Trifolium repens", "Trèfle blanc (prairies)", True), ("Lolium perenne", "Ray-grass (prairies)", True),
    ("Solanum tuberosum", "Pomme de terre", True), ("Beta vulgaris", "Betterave sucrière", True),
    ("Brassica napus", "Colza", True), ("Malus domestica", "Pommier", True), ("Vitis vinifera", "Vigne", True),
    ("Zea mays", "Maïs", True), ("Helianthus annuus", "Tournesol", False), ("Triticum durum", "Blé dur", False),
    ("Cicer arietinum", "Pois chiche", False), ("Glycine max", "Soja", False),
    ("Lycopersicon esculentum", "Tomate (plein champ)", False), ("Prunus persica", "Pêcher", False),
    ("Olea europaea", "Olivier", False), ("Sorghum bicolor", "Sorgho", False),
]
eco = pd.read_csv(RAW / "ecocrop/EcoCrop_DB.csv", encoding="latin-1", low_memory=False).set_index("ScientificName")
cultures = [{"nom": nom, "latin": lat, "suisse": ch, "opt": [rnd(eco.loc[lat, "TOPMN"], 0), rnd(eco.loc[lat, "TOPMX"], 0)],
             "abs": [rnd(eco.loc[lat, "TMIN"], 0), rnd(eco.loc[lat, "TMAX"], 0)]} for lat, nom, ch in CULTURES]

save("climat", {
    "anomalie_suisse": {int(a): rnd(v, 2) for a, v in anom.items()},
    "reference": "1871-1900", "stations": stations_longues,
    "saisons": saisons, "cultures": cultures,
})

# ---------------------------------------------------------------------------------------------
# Actes II et III : rendements et production (FAOSTAT), Suisse et voisins
# ---------------------------------------------------------------------------------------------
qcl = pd.read_csv(RAW / "faostat/fao_production_cultures_elevage.csv", low_memory=False)
PAYS = {"Switzerland": "Suisse", "France": "France", "Germany": "Allemagne", "Austria": "Autriche", "Italy": "Italie"}
PRODUITS = {  # item FAO, libellé, élément « rendement », facteur vers l'unité affichée, unité
    "ble": ("Wheat", "Blé", "Yield", 1e-3, "t/ha"),
    "orge": ("Barley", "Orge", "Yield", 1e-3, "t/ha"),
    "mais": ("Maize (corn)", "Maïs grain", "Yield", 1e-3, "t/ha"),
    "pdt": ("Potatoes", "Pommes de terre", "Yield", 1e-3, "t/ha"),
    "betterave": ("Sugar beet", "Betterave sucrière", "Yield", 1e-3, "t/ha"),
    "lait": ("Raw milk of cattle", "Lait (par vache)", "Yield/Carcass Weight", 1, "kg/vache/an"),
    "olives": ("Olives", "Olives", "Yield", 1e-3, "t/ha"),
    "tomates": ("Tomatoes", "Tomates", "Yield", 1e-3, "t/ha"),
    "raisin": ("Grapes", "Raisin", "Yield", 1e-3, "t/ha"),
}
fao = {}
for pid, (item, lib, el_r, fac, unite) in PRODUITS.items():
    d = qcl[qcl.Item == item]
    pays = {}
    for en, fr in PAYS.items():
        r = d[(d.Area == en) & (d.Element == el_r)].set_index("Year").Value
        p = d[(d.Area == en) & (d.Element == "Production")].set_index("Year").Value
        if len(r):
            pays[fr] = {"rendement": {int(a): rnd(v * fac, 2 if fac < 1 else 0) for a, v in r.items()},
                        "production": {int(a): rnd(v / 1e3, 0) for a, v in p.items()}}  # milliers de tonnes
    fao[pid] = {"libelle": lib, "unite": unite, "pays": pays}
save("rendements", {"produits": fao, "derniere_annee": int(qcl.Year.max())})

# ---------------------------------------------------------------------------------------------
# Acte II : l'assiette (calories disponibles, FAOSTAT bilans alimentaires)
# ---------------------------------------------------------------------------------------------
fbs = pd.read_csv(RAW / "faostat/fao_bilans_alimentaires_2010-.csv", low_memory=False)
k = fbs[(fbs.Area == "Switzerland") & (fbs.Element == "Food supply (kcal/capita/day)")
        & fbs.Item.isin(["Grand Total", "Vegetal Products", "Animal Products"])]
k = k.pivot_table(index="Year", columns="Item", values="Value")
taa = {p["libelle"]: p["valeurs"] for p in json.loads((OUT / "taa.json").read_text())["produits"]}
an = max(int(a) for a in taa["Total (brut)"] if taa["Total (brut)"][a] is not None)
save("assiette", {
    "annee": an,
    "kcal": {int(a): rnd(v, 0) for a, v in k["Grand Total"].items()},
    "kcal_annee": rnd(k.loc[an, "Grand Total"], 0),
    "taa_brut": taa["Total (brut)"][str(an)], "taa_net": taa["Total (net)"][str(an)],
    "seuil_humanitaire": 2100,  # kcal/personne/jour, valeur de planification des normes Sphere / PAM
})

# ---------------------------------------------------------------------------------------------
# Actes II et III : résilience des pays du Sud et retard technologique (Banque mondiale, WDI)
# ---------------------------------------------------------------------------------------------
import statistics, urllib.request
PAYS_WB = {"CHE": ("Suisse", "Suisse et voisins"), "FRA": ("France", "Suisse et voisins"), "DEU": ("Allemagne", "Suisse et voisins"),
           "AUT": ("Autriche", "Suisse et voisins"), "ITA": ("Italie", "Sud"), "ESP": ("Espagne", "Sud"), "PRT": ("Portugal", "Sud"),
           "GRC": ("Grèce", "Sud"), "CYP": ("Chypre", "Sud"), "HRV": ("Croatie", "Sud"), "SVN": ("Slovénie", "Sud"), "TUR": ("Turquie", "Sud"),
           "MAR": ("Maroc", "Sud"), "TUN": ("Tunisie", "Sud"), "DZA": ("Algérie", "Sud"), "EGY": ("Égypte", "Sud"), "ISR": ("Israël", "Sud")}
WB = {"va_travailleur": "NV.AGR.EMPL.KD", "rendement_cereales": "AG.YLD.CREL.KG", "irrigation": "AG.LND.IRIG.AG.ZS", "engrais": "AG.CON.FERT.ZS"}
wb = {}
for cle, ind in WB.items():
    f = RAW / "banque_mondiale" / f"wb_{ind}.json"
    if not f.exists():  # https://api.worldbank.org, sans clé
        url = f"https://api.worldbank.org/v2/country/{';'.join(PAYS_WB)}/indicator/{ind}?format=json&date=1995:2024&per_page=2000"
        f.write_bytes(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "VI-course-project/1.0"}), timeout=120).read())
    wb[cle] = {}
    for r in json.loads(f.read_text())[1]:
        if r["value"] is not None:
            wb[cle].setdefault(r["countryiso3code"], {})[int(r["date"])] = r["value"]


def moy(d, a, b):
    v = [d[k] for k in range(a, b + 1) if k in d]
    return statistics.mean(v) if v else None


pays_wb = []
for iso, (nom, groupe) in PAYS_WB.items():
    y = wb["rendement_cereales"][iso]
    chutes = [(a, 100 * (y[a] / statistics.mean(y[b] for b in range(a - 5, a)) - 1)) for a in range(2005, 2025)
              if all(b in y for b in range(a - 5, a + 1))]
    pire = min(chutes, key=lambda c: c[1])
    var = [100 * (y[a] / y[a - 1] - 1) for a in range(2001, 2025) if a in y and a - 1 in y]
    pays_wb.append({"iso": iso, "nom": nom, "groupe": groupe,
                    "va_travailleur": rnd(moy(wb["va_travailleur"][iso], 2015, 2024), 0),
                    "irrigation": rnd(moy(wb["irrigation"].get(iso, {}), 2010, 2024), 1),
                    "engrais": rnd(moy(wb["engrais"][iso], 2015, 2024), 0),
                    "pire_chute": rnd(pire[1], 1), "pire_annee": pire[0], "volatilite": rnd(statistics.pstdev(var), 1),
                    "rendement": {a: rnd(v / 1000, 2) for a, v in sorted(y.items()) if a >= 2000}})
save("comparaison", {"pays": pays_wb, "periode_chutes": "2005-2024",
                     "sources": {k: v for k, v in WB.items()}})
