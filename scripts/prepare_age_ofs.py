"""Âge des exploitant·es agricoles en Suisse, 2000 et 2025 (OFS, relevé des structures agricoles, graphique gr-f-07.02.04.02.01).

L'OFS publie ces chiffres dans un graphique (page « Agriculture », aspects sociaux, statistik.admin.ch). Télécharger
ses données (lien « Données » sous le graphique, ou https://datawrapper.dwcdn.net/90d53882c262457d9593a759bd68f3f2/2/dataset.csv)
puis : python scripts/prepare_age_ofs.py chemin/vers/dataset.csv
Parts en % des exploitant·es dont l'âge est connu (86 %). Sortie : app/data/age_exploitants.json.
"""
import csv, io, json, pathlib, sys

txt = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")
rows = list(csv.reader(io.StringIO(txt), delimiter="\t"))
annees = rows[0][1:]                       # ex. ["2025", "2000"]
classes = [r[0].replace("64+", "65 +").replace("<25", "< 25").replace("-", "–") for r in rows[1:]]
out = {
    "source": "OFS, relevé des structures agricoles (gr-f-07.02.04.02.01)",
    "note": "Part des exploitant·es dont l'âge est connu (86 %)",
    "classes": classes,
    "parts": {a: [float(r[1 + i]) for r in rows[1:]] for i, a in enumerate(annees)},
}
dest = pathlib.Path(__file__).resolve().parents[1] / "app" / "data" / "age_exploitants.json"
dest.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print("écrit", dest, annees)
