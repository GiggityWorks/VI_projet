"""Agrège la statistique de la superficie (OFS, 1 point = 1 ha) par commune et calcule les transitions d'utilisation du sol.
Usage: python3 aggregate_arealstatistik.py <arealstatistik-zeitreihe_2056.csv> <dossier_sortie>
Périodes : 85 (1979/85), 97 (1992/97), 09 (2004/09), 18 (2013/18), 25 (2020/25)."""
import os, sys
import pandas as pd

PERIODES = ["85", "97", "09", "18", "25"]
AS4 = {1: "Surfaces d'habitat et d'infrastructure", 2: "Surfaces agricoles", 3: "Surfaces boisées", 4: "Surfaces improductives"}

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
cols = ["GMDE_ID"] + [f"AS{p}_4" for p in PERIODES] + [f"AS{p}_17" for p in PERIODES]
d = pd.read_csv(src, sep=";", usecols=cols)

# Surfaces (ha) par commune, période et grande catégorie (4 classes) / catégorie détaillée (17 classes)
for niveau in ("4", "17"):
    long = pd.concat(
        d[["GMDE_ID", f"AS{p}_{niveau}"]].rename(columns={f"AS{p}_{niveau}": "categorie"}).assign(periode=p)
        for p in PERIODES
    )
    t = long.groupby(["GMDE_ID", "periode", "categorie"]).size().rename("hectares").reset_index()
    if niveau == "4":
        t["libelle"] = t.categorie.map(AS4)
    t.to_csv(f"{out}/superficie_commune_{niveau}classes.csv", index=False)

# Transitions nationales entre périodes successives et 1985 -> 2025 (pour un Sankey)
paires = list(zip(PERIODES, PERIODES[1:])) + [("85", "18"), ("85", "25")]
tr = pd.concat(
    d.groupby([f"AS{a}_4", f"AS{b}_4"]).size().rename("hectares").reset_index()
     .set_axis(["de", "vers", "hectares"], axis=1).assign(periode=f"{a}->{b}")
    for a, b in paires
)
tr["de_libelle"], tr["vers_libelle"] = tr.de.map(AS4), tr.vers.map(AS4)
tr.to_csv(f"{out}/superficie_transitions_suisse.csv", index=False)
print(tr[tr.periode == "85->25"].to_string(index=False))
