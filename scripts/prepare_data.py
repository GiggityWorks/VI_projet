"""Prépare les fichiers JSON légers utilisés par l'application web (app/data/) à partir de data/raw/.
Usage (depuis la racine du projet) : python3 scripts/prepare_data.py"""
import json, math, re
from pathlib import Path

import openpyxl
import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
# les données brutes ont été déplacées dans scripts/data/raw ; on accepte les deux emplacements
RAW = next(p for p in (ROOT / "data" / "raw", ROOT / "scripts" / "data" / "raw") if p.exists())
OUT = ROOT / "app" / "data"
OUT.mkdir(parents=True, exist_ok=True)

CANTONS = ["Zürich", "Bern / Berne", "Luzern", "Uri", "Schwyz", "Obwalden", "Nidwalden", "Glarus", "Zug",
           "Fribourg / Freiburg", "Solothurn", "Basel-Stadt", "Basel-Landschaft", "Schaffhausen",
           "Appenzell Ausserrhoden", "Appenzell Innerrhoden", "St. Gallen", "Graubünden / Grigioni / Grischun",
           "Aargau", "Thurgau", "Ticino", "Vaud", "Valais / Wallis", "Neuchâtel", "Genève", "Jura"]
CANTON_ABBR = ["ZH", "BE", "LU", "UR", "SZ", "OW", "NW", "GL", "ZG", "FR", "SO", "BS", "BL", "SH", "AR", "AI",
               "SG", "GR", "AG", "TG", "TI", "VD", "VS", "NE", "GE", "JU"]
CANTON_ID = {n: i + 1 for i, n in enumerate(CANTONS)}


def num(v):
    """Valeur numérique ou None (l'OFS utilise '...', 'X', '()' pour les valeurs manquantes)."""
    try:
        f = float(v)
        return None if math.isnan(f) else f
    except (TypeError, ValueError):
        return None


def rnd(v, n=1):
    return None if v is None else round(v, n)


def save(name, obj):
    p = OUT / f"{name}.json"
    p.write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{p.relative_to(ROOT)}: {p.stat().st_size / 1024:.0f} Ko")


# ---------------------------------------------------------------------------------------------
# Structures agricoles (OFS)
# ---------------------------------------------------------------------------------------------
taille = pd.read_csv(RAW / "ofs/fermes_canton_taille_1975-2025.csv", low_memory=False)
taille.columns = ["unite", "canton", "zone", "classe", "systeme", "forme", "annee", "valeur"]
taille["valeur"] = pd.to_numeric(taille.valeur, errors="coerce")
tot = taille[(taille.systeme == "Système d'exploitation - total")]
ANNEES = sorted(tot.annee.unique())


def serie(df, unite, canton="Suisse", classe="Classe de taille - total"):
    s = df[(df.unite == unite) & (df.canton == canton) & (df.classe == classe)].set_index("annee").valeur
    return [num(s.get(a)) for a in ANNEES]


# --- 1.2 « ciseaux » + 3.3 production par habitant ---
cea = pd.read_csv(RAW / "ofs/comptes_economiques_agriculture_CEA_1985-2025.csv")
cea.columns = ["mesure", "domaine", "valorisation", "poste", "annee", "valeur"]
cea["valeur"] = pd.to_numeric(cea.valeur, errors="coerce")


def cea_serie(poste_prefix, mesure):
    s = cea[cea.poste.str.startswith(poste_prefix + " ") & (cea.mesure == mesure)].set_index("annee").valeur
    return {int(a): num(v) for a, v in s.items()}


vol = cea_serie("C1.1.01", "aux prix constants 2010, 1000 CHF")
pop = pd.read_csv(RAW / "ofs/population_canton_1971-2025.csv")
pop.columns = ["annee", "canton", "nationalite", "sexe", "composante", "valeur"]
pop_ch = pop[(pop.canton == "Suisse") & pop.nationalite.str.contains("total") & (pop.sexe == "Sexe - total")
             & (pop.composante == "Effectif au 1er janvier")].set_index("annee").valeur
pop_ch = {int(a): float(v) for a, v in pop_ch.items()}

fermes = serie(tot, "Exploitations")
sau = serie(tot, "SAU - Surface agricole utile totale (en ha)")
emplois = serie(tot, "Emplois total")
# 1997-2004 : non relevé (0 dans la table) ; 1999 : valeur incohérente (13 666, plus de 4× les années voisines)
cheffes = [None if (v == 0 or a == 1999) else v for a, v in zip(ANNEES, serie(tot, "Emploi femmes, cheffes d'exploitation"))]
save("structure_suisse", {
    "annees": [int(a) for a in ANNEES],
    "fermes": fermes, "sau": sau, "emplois": emplois,
    "ha_par_ferme": [rnd(s / f, 2) if s and f else None for s, f in zip(sau, fermes)],
    "cheffes": cheffes,
    "production_volume": {a: rnd(v / 1000, 1) for a, v in vol.items()},  # Mio CHF, prix constants 2010
    "production_courante": {a: rnd(v / 1000, 1) for a, v in cea_serie("C1.1.01", "aux prix courants, 1000 CHF").items()},
    "population": pop_ch,
})

# --- 2.1 classes de taille (Suisse + cantons) ---
CLASSES = ["moins de 1 ha", "1 à moins de 3 ha", "3 à moins de 5 ha", "5 à moins de 10 ha", "10 à moins de 20 ha",
           "20 à moins de 30 ha", "30 à moins de 50 ha", "50 ha et plus"]
tailles = {}
for c in ["Suisse"] + CANTONS:
    tailles[c] = {
        "fermes": [serie(tot, "Exploitations", c, k) for k in CLASSES],
        "sau": [serie(tot, "SAU - Surface agricole utile totale (en ha)", c, k) for k in CLASSES],
    }
save("tailles", {"annees": [int(a) for a in ANNEES], "classes": CLASSES, "cantons": tailles})

# --- 2.2 zones de production ---
zone = pd.read_csv(RAW / "ofs/fermes_canton_zone_1975-2025.csv", low_memory=False)
zone.columns = ["unite", "canton", "zone", "classe", "systeme", "forme", "annee", "valeur"]
zone["valeur"] = pd.to_numeric(zone.valeur, errors="coerce")
ZONES = ["Zone de plaine", "Zone des collines", "Zone de montagne 1", "Zone de montagne 2", "Zone de montagne 3",
         "Zone de montagne 4"]
zch = zone[zone.canton == "Suisse"]
zannees = sorted(zch.annee.unique())
zones = {}
for z in ZONES:
    d = zch[zch.zone == z]
    f = d[d.unite == "Exploitations"].set_index("annee").valeur
    s = d[d.unite == "SAU - Surface agricole utile totale (en ha)"].set_index("annee").valeur
    zones[z] = {"fermes": [num(f.get(a)) for a in zannees], "sau": [num(s.get(a)) for a in zannees]}
save("zones", {"annees": [int(a) for a in zannees], "zones": zones})

# --- 1.1 carte des communes ---
com = pd.read_csv(RAW / "ofs/fermes_commune_1975-2025.csv", low_memory=False)
com.columns = ["unite", "lieu", "systeme", "annee", "valeur"]
com = com[com.lieu.str.startswith("......") & com.unite.isin(["Exploitations", "SAU - Surface agricole utile totale (en ha)"])]
com["id"] = com.lieu.str.extract(r"\.+(\d+)").astype(int)
com["nom"] = com.lieu.str.replace(r"^\.+\d+\s+", "", regex=True)
com["valeur"] = pd.to_numeric(com.valeur, errors="coerce")
cannees = sorted(com.annee.unique())
communes = {}
for (cid, unite), g in com.groupby(["id", "unite"]):
    s = g.set_index("annee").valeur
    e = communes.setdefault(int(cid), {"n": g.nom.iloc[0]})
    e["f" if unite == "Exploitations" else "s"] = [None if pd.isna(s.get(a)) else int(round(s.get(a))) for a in cannees]
# cantons pour la vue simplifiée
cantons_f = {CANTON_ID[c]: serie(tot, "Exploitations", c) for c in CANTONS}
save("communes", {"annees": [int(a) for a in cannees], "communes": communes,
                  "cantons": {"annees": [int(a) for a in ANNEES], "fermes": cantons_f, "abbr": CANTON_ABBR}})

# ---------------------------------------------------------------------------------------------
# 2.3 Économie de la ferme
# ---------------------------------------------------------------------------------------------
wb_ipc = json.loads((RAW / "banque_mondiale/ipc_suisse_banque_mondiale.json").read_text())[1]
ipc = {int(r["date"]): r["value"] for r in wb_ipc if r["value"]}


def ofag_rows(fichier, feuille=None):
    ws = openpyxl.load_workbook(RAW / "ofag_rapport_agricole" / fichier, read_only=True, data_only=True)
    ws = ws[feuille] if feuille else ws.worksheets[0]
    return [list(r) for r in ws.iter_rows(values_only=True)]


def annee_cols(header):
    """Colonnes d'années d'un tableau OFAG ; '1990/92' -> 1991 (moyenne des trois années)."""
    cols = {}
    for i, h in enumerate(header):
        if isinstance(h, int):
            cols[i] = h
        elif isinstance(h, str) and h.strip() == "1990/92":
            cols[i] = 1991
    return cols


pp = ofag_rows("ab2025_markt_marktentwicklungen_produzentenpreise_konv_datenreihen_afangbedji_paket_7_de.xlsx", "Ppreise konv.")
kp = ofag_rows("ab2025_markt_marktentwicklungen_konsumentenpreise_konv_datenreihen_afangbedji_paket_7_de.xlsx")
pcols, kcols = annee_cols(pp[1]), annee_cols(kp[1])


def ligne(rows, cols, debut, facteur=1.0):
    r = next(r for r in rows if isinstance(r[0], str) and r[0].strip().startswith(debut))
    return {a: rnd(num(r[i]) * facteur, 3) for i, a in cols.items() if num(r[i]) is not None}


PRODUITS = [  # id, libellé, ligne OFAG, facteur, unité affichée
    ("lait", "Lait (prix moyen)", "CH gesamt", 0.01, "CHF/kg"),
    ("vache", "Vache (T3)", "Kühe T3", 1, "CHF/kg poids mort"),
    ("veau", "Veau (T3)", "Kälber T3", 1, "CHF/kg poids mort"),
    ("taureau", "Taureau (T3)", "Muni T3", 1, "CHF/kg poids mort"),
    ("porc", "Porc", "Schweine QM", 1, "CHF/kg poids mort"),
    ("agneau", "Agneau", "Lämmer", 1, "CHF/kg poids mort"),
    ("ble", "Blé panifiable (Top)", "Brotweizen, Klasse Top", 1, "CHF/100 kg"),
    ("pdt", "Pommes de terre (fermes)", "Festkochende", 1, "CHF/100 kg"),
    ("betterave", "Betterave sucrière", "Zuckerrüben", 1, "CHF/100 kg"),
    ("pomme", "Pomme (Golden)", "Äpfel: Golden", 1, "CHF/kg"),
]
ref = 2024
prix = []
for pid, lib, deb, fac, unite in PRODUITS:
    nominal = ligne(pp, pcols, deb, fac)
    reel = {a: rnd(v * ipc[ref] / ipc[a], 3) for a, v in nominal.items() if a in ipc}
    prix.append({"id": pid, "libelle": lib, "unite": unite, "nominal": nominal, "reel": reel})

PAIRES = [  # libellé, ligne producteur, facteur, ligne consommateur, facteur, unité
    ("Lait entier (1 l)", "CH gesamt", 0.01, "Vollmilch, pasteurisiert", 1, "CHF/l"),
    ("Œufs plein air (pièce)", "Eier aus Freilandhaltung", 0.01, "Eier aus Freilandhaltung roh", 0.01, "CHF/pièce"),
    ("Pommes de terre fermes (kg)", "Festkochende", 0.01, "Festkochende Speisekartoff", 1, "CHF/kg"),
    ("Pommes Golden (kg)", "Äpfel: Golden", 1, "Äpfel, Golden Delicious", 1, "CHF/kg"),
    ("Carottes (kg)", "Karotten", 1, "Karotten", 1, "CHF/kg"),
    ("Oignons (kg)", "Zwiebeln", 1, "Zwiebeln gelb", 1, "CHF/kg"),
    ("Tomates rondes (kg)", "Tomaten, rund", 1, "Tomaten rund", 1, "CHF/kg"),
    ("Laitue pommée (pièce)", "Kopfsalat", 1, "Kopfsalat grün", 1, "CHF/pièce"),
]
ecarts = []
for lib, dp, fp, dk, fk, unite in PAIRES:
    p, k = ligne(pp, pcols, dp, fp), ligne(kp, kcols, dk, fk)
    ecarts.append({"libelle": lib, "unite": unite,
                   "annees": {a: [p[a], k[a]] for a in sorted(set(p) & set(k)) if p[a] and k[a]}})
save("prix", {"ipc_reference": ref, "produits": prix, "ecarts": ecarts,
              "ipc": {a: round(v, 2) for a, v in ipc.items() if a >= 1985}})

# --- revenu du travail vs salaire médian ---
REGIONS = [("Toutes les régions", "tab21_d_alle_regionen"), ("Région de plaine", "tab22_talregion"),
           ("Région des collines", "tab23_hugelregion"), ("Région de montagne", "tab24_bergregion")]
LIGNES = {"travail_par_uta": "Arbeitsverdienst je Familienarbeit", "revenu_agricole": " = Landwirtschaftliches Einkommen",
          "paiements_directs": "davon Direktzahlungen", "revenu_hors_ferme": "Ausserlandwirtschaftliches Einkommen"}
revenus = {}
for nom, cle in REGIONS:
    f = next((RAW / "ofag_rapport_agricole").glob(f"ab25_datenreihen_wirtschaftliche_lage_{cle}*.xlsx")).name
    wb = openpyxl.load_workbook(RAW / "ofag_rapport_agricole" / f, read_only=True, data_only=True)
    r = {k: {} for k in LIGNES}
    quartiles = None
    for sh in wb.sheetnames:  # feuilles '15-17' … '22-24' : la plus récente l'emporte
        rows = [list(x) for x in wb[sh].iter_rows(values_only=True)]
        hdr = next(x for x in rows[:4] if any(str(v).strip().isdigit() and len(str(v).strip()) == 4 for v in x if v))
        ycols = {i: int(str(v).strip()) for i, v in enumerate(hdr) if v and str(v).strip().isdigit()}
        lab = next(x for x in rows[:4] if any(isinstance(v, str) and "Viertel" in v for v in x))
        qcols = [i for i, v in enumerate(lab) if isinstance(v, str) and "Viertel" in v]
        for k, deb in LIGNES.items():
            row = next((x for x in rows if isinstance(x[0], str) and x[0].startswith(deb)), None)
            if row:
                for i, a in ycols.items():
                    r[k][a] = rnd(num(row[i]), 0)
                if k == "travail_par_uta" and sh == wb.sheetnames[-1]:
                    quartiles = {"periode": sh, "valeurs": [rnd(num(row[i]), 0) for i in qcols]}
    revenus[nom] = {**r, "quartiles": quartiles}
sal = pd.read_csv(RAW / "ofs/salaire_mensuel_brut_suisse_2008-2024.csv")
sal = sal[sal.iloc[:, 5] == "Médiane"].set_index("Année").valeur
save("revenus", {"regions": revenus, "salaire_median_annuel": {int(a): int(v) * 12 for a, v in sal.items()}})

# --- 2.3d subventions vs revenu net ---
# Les postes du compte d'exploitation ne sont remplis que dans la valorisation « norme Eurostat »
cv = pd.read_csv(RAW / "ofs/comptes_economiques_agriculture_CEA_valorisations.csv")
cv.columns = ["mesure", "domaine", "valorisation", "poste", "annee", "valeur"]
cv = cv[cv.valorisation == "Valeur selon norme Eurostat"]
subv = {int(a): float(v) for a, v in cv[cv.poste.str.startswith("C2.4 ")].set_index("annee").valeur.items()}
rne = {int(a): float(v) for a, v in cv[cv.poste.str.startswith("C3.5 ")].set_index("annee").valeur.items()}
save("subventions", {"annees": sorted(subv), "subventions": [rnd(subv[a] / 1000) for a in sorted(subv)],
                     "revenu_net": [rnd(rne[a] / 1000) for a in sorted(subv)]})

# ---------------------------------------------------------------------------------------------
# 2.4 Reprise, âge, cheffes
# ---------------------------------------------------------------------------------------------
rep = pd.read_csv(RAW / "ofs/reprise_formation_propriete_canton_2010-2020.csv")
rep.columns = ["annee", "canton", "variable", "unite", "valeur"]
rep = rep[(rep.unite == "Nombre") & rep.variable.str.startswith("Reprise")]
rep["cat"] = rep.variable.map(lambda v: "vraisemblable" if "vraisemblable par" in v and "pas" not in v
                              else ("pas_vraisemblable" if "pas vraisemblable" in v else "incertaine"))
reprise = {}
for (c, a), g in rep.groupby(["canton", "annee"]):
    vals = {row.cat: num(row.valeur) for row in g.itertuples()}
    if any(v is not None for v in vals.values()):
        reprise.setdefault(c, {})[int(a)] = vals
save("reprise", {"cantons": reprise, "ids": CANTON_ID})

age = pd.read_csv(RAW / "eurostat/eurostat_chefs_exploitation_age_sexe_2010-2023.csv")
age = age[(age.statinfo == "TOTAL") & (age.so_eur == "TOTAL") & (age.uaarea == "TOTAL") & (age.unit == "HLD")]
assert not age.duplicated(["sex", "age", "geo", "annee"]).any()
AGES = ["Y_LT25", "Y25-34", "Y35-39", "Y40-44", "Y45-54", "Y55-64", "Y_GE65"]
AGES_LIB = ["< 25", "25–34", "35–39", "40–44", "45–54", "55–64", "65 +"]
PAYS = {"CH": "Suisse", "FR": "France", "DE": "Allemagne", "AT": "Autriche", "IT": "Italie"}
ages = {}
for code, nom in PAYS.items():
    d = age[(age.geo == code) & (age.annee == 2016) & (age.sex == "T")].set_index("age").valeur
    total = d.get("TOTAL")
    ages[nom] = [rnd(100 * d.get(a, float("nan")) / total, 1) if total else None for a in AGES]
save("ages", {"annee": 2016, "classes": AGES_LIB, "pays": ages})

# ---------------------------------------------------------------------------------------------
# 3. Dépendance : bilans alimentaires FAOSTAT
# ---------------------------------------------------------------------------------------------
FILIERES = {"Cereals - Excluding Beer": "Céréales", "Starchy Roots": "Pommes de terre", "Sugar & Sweeteners": "Sucre",
            "Vegetable Oils": "Huiles végétales", "Vegetables": "Légumes", "Fruits - Excluding Wine": "Fruits",
            "Meat": "Viande", "Milk - Excluding Butter": "Lait et produits laitiers", "Eggs": "Œufs",
            "Fish, Seafood": "Poissons et fruits de mer"}
ELEM = {"Production": "production", "Import quantity": "importations", "Export quantity": "exportations",
        "Import Quantity": "importations", "Export Quantity": "exportations",  # ancienne méthode (1961-2013)
        "Stock Variation": "stock", "Feed": "alimentation_animale", "Seed": "semences", "Losses": "pertes",
        "Processing": "transformation", "Other uses (non-food)": "autres", "Residuals": "residus",
        "Food": "alimentation_humaine", "Domestic supply quantity": "disponible"}


def fbs(fichier):
    d = pd.read_csv(RAW / "faostat" / fichier, low_memory=False)
    return d[(d.Area == "Switzerland") & d.Item.isin(FILIERES) & d.Element.isin(ELEM) & (d.Unit == "1000 t")]


new, old = fbs("fao_bilans_alimentaires_2010-.csv"), fbs("fao_bilans_alimentaires_1961-2013.csv")
bilans = {}
# Convention normalisée : stock > 0 = mise en stock. L'ancienne méthode FAO utilise le signe inverse
# (vérifié : disponible = production + importations − exportations + variation de stock).
for src, (a0, a1), signe in ((old, (1961, 2009), -1), (new, (2010, 2100), 1)):
    for row in src[(src.Year >= a0) & (src.Year <= a1)].itertuples():
        v = row.Value * signe if ELEM[row.Element] == "stock" else row.Value
        bilans.setdefault(FILIERES[row.Item], {}).setdefault(int(row.Year), {})[ELEM[row.Element]] = rnd(v, 0)
save("bilans", {"filieres": list(FILIERES.values()), "rupture_methode": 2010, "donnees": bilans})

# --- taux d'auto-approvisionnement OFAG ---
TAA_LIB = {"Getreide insgesamt": "Céréales (total)", "Brotgetreide": "Céréales panifiables",
           "Speisekartoffeln": "Pommes de terre", "Zucker": "Sucre", "Pflanzliche Fette": "Huiles et graisses végétales",
           "Kern- und Steinobst": "Fruits à pépins et à noyau", "Gemüse": "Légumes", "Konsummilch": "Lait de consommation",
           "Butter": "Beurre", "Käse": "Fromage", "Milch und Milchprodukte": "Lait et produits laitiers",
           "Kalbfleisch": "Veau", "Rindfleisch": "Bœuf", "Schweinefleisch": "Porc", "Schaffleisch": "Mouton",
           "Geflügel": "Volaille", "Eier": "Œufs", "Pflanzliche Nahrungsmittel": "Aliments végétaux",
           "Tierische Nahrungsmittel brutto": "Aliments animaux (brut)", "Tierische Nahrungsmittel netto": "Aliments animaux (net)",
           "Nahrungsmittel im ganzen brutto": "Total (brut)", "Nahrungsmittel im ganzen netto": "Total (net)"}
GROUPE = {"Pflanzliche Nahrungsmittel", "Tierische Nahrungsmittel brutto", "Tierische Nahrungsmittel netto",
          "Nahrungsmittel im ganzen brutto", "Nahrungsmittel im ganzen netto", "Getreide insgesamt", "Milch und Milchprodukte"}
rows = ofag_rows("ab25_markt_tabellenanhang_selbstversorgungsgrad_tab14_d.xlsx")
ycols = {i: int(re.match(r"\d{4}", str(h)).group()) for i, h in enumerate(rows[1])
         if h and re.fullmatch(r"\d{4}r?", str(h).strip())}
taa = []
for r in rows[4:]:
    if not isinstance(r[0], str):
        continue
    cle = next((k for k in TAA_LIB if r[0].startswith(k)), None)
    if cle and r[0] != "Futtergetreide2":
        taa.append({"libelle": TAA_LIB[cle], "agrege": cle in GROUPE,
                    "valeurs": {a: rnd(num(r[i]), 1) for i, a in ycols.items()}})
save("taa", {"produits": taa})

# --- 3.4 sol ---
tr = pd.read_csv(RAW / "ofs/superficie/superficie_transitions_suisse.csv")
tr = tr[tr.periode == "85->18"]
sup = pd.read_csv(RAW / "ofs/superficie/superficie_commune_4classes.csv", dtype={"periode": str})
agri = sup[(sup.categorie == 2) & sup.periode.isin(["85", "18"])].pivot_table(index="GMDE_ID", columns="periode", values="hectares")
agri = agri.fillna(0)
save("sol", {
    "transitions": [{"de": r.de_libelle, "vers": r.vers_libelle, "ha": int(r.hectares)} for r in tr.itertuples()],
    "communes": {int(i): [int(r["85"]), int(r["18"])] for i, r in agri.iterrows()},
})

# ---------------------------------------------------------------------------------------------
# 4. Simulateur + contexte climatique
# ---------------------------------------------------------------------------------------------
sc = pd.read_csv(RAW / "ofs/scenarios_population_2025-2055.csv")
sc.columns = ["scenario", "nationalite", "sexe", "age", "annee", "unite", "valeur"]
SCEN = {"Scénario de référence A-00-2025": "A — référence", "Scénario B-00-2025 'haut'": "B — haut",
        "Scénario C-00-2025 'bas'": "C — bas"}
scenarios = {SCEN[s]: {int(a): int(v) for a, v in g.set_index("annee").valeur.items() if 2024 <= a <= 2055}
             for s, g in sc[sc.scenario.isin(SCEN)].groupby("scenario")}
taa_tot = next(p for p in taa if p["libelle"] == "Total (brut)")["valeurs"]
taa_net = next(p for p in taa if p["libelle"] == "Total (net)")["valeurs"]
sau_s = dict(zip(ANNEES, sau))
qcl = pd.read_csv(RAW / "faostat/fao_production_cultures_elevage.csv", low_memory=False)
ble = qcl[(qcl.Area == "Switzerland") & (qcl.Item == "Wheat") & (qcl.Element == "Yield")].set_index("Year").Value
bern = pd.read_csv(RAW / "meteosuisse/annuel/ogd-nbcn_ber_y.csv", sep=";")
bern["annee"] = bern.reference_timestamp.str[6:10].astype(int)
base = bern[(bern.annee >= 1961) & (bern.annee <= 1990)].ths200y0.mean()
save("simulateur", {
    "annee_base": 2023, "taa_brut": taa_tot[2023], "taa_net": taa_net[2023],
    "taa_historique": {"brut": taa_tot, "net": taa_net},
    "sau_base": sau_s[2023] if sau_s.get(2023) else sau_s[2025],
    "sau_tendance_ha_an": round((sau_s[2000] - sau_s[2025]) / 25),
    "scenarios_population": scenarios,
    "rendement_ble": {int(a): rnd(v / 1000, 2) for a, v in ble.items()},  # t/ha
    "temperature_berne": {"normale_1961_1990": round(base, 2),
                          "anomalies": {int(r.annee): rnd(r.ths200y0 - base, 2) for r in bern.itertuples() if not pd.isna(r.ths200y0)}},
})
