"""Runs every problem/pattern through public/engine.py (CPython) and reports content bugs.

usage: python scripts/validate.py problems.json [id-filter]
"""
import json, sys, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
g = {}
exec(compile(open(os.path.join(ROOT, "public", "engine.py"), encoding="utf-8").read(), "engine", "exec"), g)
ex = g["_execute"]
tests = g["tests"]

data = json.load(open(sys.argv[1], encoding="utf-8"))
flt = sys.argv[2] if len(sys.argv) > 2 else None
bad = 0
seen_ids = set()

for p in data["problems"]:
    if flt and flt not in p["id"]:
        continue
    pid = p["id"]
    if pid in seen_ids:
        print(f"[{pid}] DUPLICATE id"); bad += 1
    seen_ids.add(pid)
    setup = p.get("setup", "")
    r = ex(p["code"], p["call"], setup, "trace", 2500)
    if not r["ok"]:
        print(f"[{pid}] demo call failed: {r.get('error')} line {r.get('errLine')}"); bad += 1
        continue
    if r.get("limit"):
        print(f"[{pid}] demo trace hit the step limit")
    nsteps = len(r["steps"])
    for call in p.get("tests", []):
        rr = ex(p["code"], call, setup, "count", 300000)
        if not rr["ok"]:
            print(f"[{pid}] test failed to run: {call[:60]} → {rr.get('error')}"); bad += 1
    for w in p.get("whatIf", []):
        if w["find"] not in p["code"]:
            print(f"[{pid}] whatIf find not in code: {w['find']!r}"); bad += 1
            continue
        broken = p["code"].replace(w["find"], w["repl"], 1)
        t = tests({"ref": p["code"], "code": broken, "calls": [p["call"]] + p.get("tests", []), "setup": setup, "cmp": p.get("cmp", "exact"), "max": 100000})
        rows = t["tests"]
        fails = [x for x in rows if not x["pass"]]
        slower = sum(x["steps"] for x in rows) > 1.3 * sum(x["refSteps"] for x in rows)
        if not fails and not slower:
            print(f"[{pid}] whatIf has NO visible effect: {w['q']}")
    # brute force must agree with the optimal solution (order-insensitive for lists)
    if p.get("brute"):
        for call in [p["call"]] + p.get("tests", []):
            a = ex(p["code"], call, setup, "count", 300000)
            b = ex(p["brute"], call, setup, "count", 2000000)
            if b.get("limit"):
                continue  # exponential brute on a big test — fine
            if not b["ok"]:
                print(f"[{pid}] BRUTE crashed on {call[:50]}: {b.get('error')}"); bad += 1
                continue
            same = a["ok"] and (g["_norm"](a["_val"], p.get("cmp", "exact")) == g["_norm"](b["_val"], p.get("cmp", "exact"))
                                or g["_norm"](a["_val"], "deep") == g["_norm"](b["_val"], "deep"))
            if not same:
                print(f"[{pid}] BRUTE disagrees on {call[:50]}: {a.get('repr')} vs {b.get('repr')}"); bad += 1
    if p.get("gen"):
        sizes = p.get("sizes") or [8, 16, 32, 64, 128]
        for code_name in ["code", "brute"]:
            if not p.get(code_name):
                continue
            for nn in (sizes[0], sizes[-1]):
                call = p["gen"].replace("{n}", str(nn))
                rr = ex(p[code_name], call, setup, "count", 300000)
                if not rr["ok"] and not rr.get("limit"):
                    print(f"[{pid}] GEN {code_name} n={nn} failed: {rr.get('error')}"); bad += 1
    print(f"ok  {pid:10} steps={nsteps:5} result={r['repr'][:60]}")

for pat in data["patterns"]:
    if flt and flt not in pat["id"]:
        continue
    items = [("template", pat["template"], pat.get("call"))] + [(v["name"], v.get("code"), v.get("call")) for v in pat.get("variations", [])]
    for name, code, call in items:
        if not code or not call:
            continue
        r = ex(code, call, pat.get("setup", ""), "trace", 2500)
        if not r["ok"]:
            print(f"[pattern {pat['id']} / {name}] failed: {r.get('error')}"); bad += 1
        else:
            print(f"ok  pattern {pat['id']:15} {name[:30]:30} → {r['repr'][:50]}")
print("BAD:", bad)
