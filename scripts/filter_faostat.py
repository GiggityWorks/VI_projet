"""Extrait d'un zip FAOSTAT (bulk 'Normalized') les lignes de la Suisse et de ses voisins.
Usage: python3 filter_faostat.py <zip> <out.csv>"""
import csv, io, sys, zipfile

PAYS = {"Switzerland", "France", "Germany", "Austria", "Italy", "Liechtenstein"}

src, out = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(src) as z:
    name = next(n for n in z.namelist() if n.endswith(".csv") and "All_Data" in n)
    with z.open(name) as f, open(out, "w", newline="", encoding="utf-8") as g:
        r = csv.reader(io.TextIOWrapper(f, encoding="latin-1"))
        w = csv.writer(g)
        head = next(r); w.writerow(head)
        i = head.index("Area")
        n = sum(1 for row in r if row[i] in PAYS and not w.writerow(row))
print(out, n, "lignes")
