"""Télécharge un tableau de l'OFS (API PXWeb STAT-TAB) et l'écrit en CSV *long* (une ligne par valeur).
Usage: python3 fetch_ofs.py <table_id> <out.csv> [Code=v1,v2 | Code=*] [--chunk=Code:n]
 - Code=*   : toutes les modalités ; sans mention : total seulement (variables éliminables) ou tout
 - --chunk  : découpe la requête (l'API refuse les requêtes trop grosses, HTTP 403)"""
import csv, io, json, sys, time, urllib.request

BASE = "https://www.pxweb.bfs.admin.ch/api/v1/fr/{0}/{0}.px"


def get(url, body=None):
    for i in range(6):
        try:
            req = urllib.request.Request(url, body, {"Content-Type": "application/json"} if body else {})
            return urllib.request.urlopen(req, timeout=300).read()
        except Exception as e:
            print("  retry:", e, file=sys.stderr)
            time.sleep(4 * (i + 1))
    raise SystemExit(f"échec {url}")


def query(m, sel):
    q = []
    for v in m["variables"]:
        vals = sel.get(v["code"])
        if vals is None:
            vals = [v["values"][0]] if v.get("elimination") else v["values"]
        elif vals == ["*"]:
            vals = v["values"]
        q.append({"code": v["code"], "selection": {"filter": "item", "values": vals}})
    return q


def fetch(tid, out, sel, chunk=None):
    m = json.loads(get(BASE.format(tid)))
    groups = [sel]
    if chunk:
        code, n = chunk
        allv = sel.get(code, ["*"])
        if allv == ["*"]:
            allv = next(v["values"] for v in m["variables"] if v["code"] == code)
        groups = [{**sel, code: allv[i:i + n]} for i in range(0, len(allv), n)]
    rows, header = [], None
    for g in groups:
        body = json.dumps({"query": query(m, g), "response": {"format": "csv"}}).encode()
        raw = get(BASE.format(tid), body)
        txt = raw.decode("utf-8-sig") if raw.startswith(b"\xef\xbb\xbf") else raw.decode("latin-1")
        r = list(csv.reader(io.StringIO(txt)))
        # PXWeb met la dernière variable (souvent l'année) en colonnes : on "melt"
        last = m["variables"][-1]["text"]
        nid = len(r[0]) - sum(1 for _ in r[0]) + 0
        ids = [h for h in r[0] if h not in set(m["variables"][-1]["valueTexts"])]
        k = len(ids)
        header = ids + [last, "valeur"]
        for line in r[1:]:
            for col, val in zip(r[0][k:], line[k:]):
                rows.append(line[:k] + [col, val])
        time.sleep(1)
    with open(out, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(header); w.writerows(rows)
    print(f"{out}: {len(rows)} lignes — {m['title'][:90]}")


if __name__ == "__main__":
    tid, out = sys.argv[1], sys.argv[2]
    sel, chunk = {}, None
    for a in sys.argv[3:]:
        if a.startswith("--chunk="):
            c, n = a[8:].rsplit(":", 1); chunk = (c, int(n)); continue
        k, v = a.split("=", 1); sel[k] = v.split(",")
    fetch(tid, out, sel, chunk)
