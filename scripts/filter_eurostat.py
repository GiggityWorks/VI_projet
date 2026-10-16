"""Convertit un TSV Eurostat (SDMX, compressé) en CSV long filtré sur la Suisse, ses voisins et l'UE.
Usage: python3 filter_eurostat.py <in.tsv.gz> <out.csv>"""
import csv, gzip, sys

PAYS = {"CH", "FR", "DE", "AT", "IT", "EU27_2020"}

src, out = sys.argv[1], sys.argv[2]
with gzip.open(src, "rt", encoding="utf-8") as f, open(out, "w", newline="", encoding="utf-8") as g:
    head = f.readline().rstrip("\n").split("\t")
    dims = head[0].split("\\")[0].split(",")
    years = [y.strip() for y in head[1:]]
    w = csv.writer(g)
    w.writerow(dims + ["annee", "valeur", "flag"])
    n = 0
    for line in f:
        parts = line.rstrip("\n").split("\t")
        keys = parts[0].split(",")
        if keys[-1] not in PAYS:
            continue
        for y, cell in zip(years, parts[1:]):
            cell = cell.strip()
            val, _, flag = cell.partition(" ")
            if val in (":", ""):
                continue
            w.writerow(keys + [y, val, flag.strip()])
            n += 1
print(out, n, "lignes")
