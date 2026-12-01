"""Generates src/data/examples.json: LeetCode-style examples and OA-style stdin/stdout samples
for every problem, computed by RUNNING the reference solution (so outputs are always correct).

usage: python -I scripts/examples.py problems.json src/data/examples.json
"""
import ast, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
g = {}
exec(compile(open(os.path.join(ROOT, "public", "engine.py"), encoding="utf-8").read(), "engine", "exec"), g)
BASE = g["_BASE"]

data = json.load(open(sys.argv[1], encoding="utf-8"))
out = {}
problems_missing = []


# ---------- value formatting ----------
def lc(v):
    """LeetCode-style literal."""
    if v is None:
        return "null"
    if v is True:
        return "true"
    if v is False:
        return "false"
    if isinstance(v, float):
        return f"{round(v, 5):.5f}".rstrip("0").rstrip(".") if v != int(v) else f"{v:.1f}"
    if isinstance(v, str):
        return json.dumps(v)
    if isinstance(v, (list, tuple)):
        return "[" + ",".join(lc(x) for x in v) + "]"
    if isinstance(v, dict):
        return "{" + ", ".join(f"{lc(k)}: {lc(x)}" for k, x in v.items()) + "}"
    if isinstance(v, set):
        return "{" + ", ".join(lc(x) for x in sorted(v, key=repr)) + "}"
    return str(v)


def tok(v):
    """One stdin/stdout token."""
    if v is None:
        return "null"
    if v is True:
        return "true"
    if v is False:
        return "false"
    if isinstance(v, float):
        return lc(v)
    return str(v)


def is_chars(xs):
    return all(isinstance(x, str) and len(x) == 1 for x in xs) and len(xs) > 0


def kind_of(v):
    if isinstance(v, bool):
        return "bool"
    if isinstance(v, int):
        return "int"
    if isinstance(v, float):
        return "float"
    if isinstance(v, str):
        return "str"
    if isinstance(v, (list, tuple)):
        if v and all(isinstance(x, (list, tuple)) for x in v):
            lens = {len(x) for x in v}
            return "grid" if len(lens) == 1 else "ragged"
        if v and all(isinstance(x, str) for x in v):
            return "chars" if is_chars(v) else "words"
        return "ints"
    return "other"


def stdin_lines(name, v, kind):
    if kind in ("int", "float", "bool"):
        return [tok(v)], f"A single {'integer' if kind == 'int' else 'number' if kind == 'float' else 'boolean'} `{name}`."
    if kind == "str":
        return [v], f"A string `{name}` on one line{' (it may be empty)' if v == '' else ''}."
    if kind == "ints":
        return [str(len(v)), " ".join(tok(x) for x in v)], f"An integer `n` (length of `{name}`), then a line with `n` space-separated values of `{name}`."
    if kind == "chars":
        return [str(len(v)), " ".join(v)], f"An integer `n`, then a line with the `n` characters of `{name}` separated by spaces."
    if kind == "words":
        return [str(len(v))] + list(v), f"An integer `n`, then `n` lines, each holding one string of `{name}`."
    if kind == "grid":
        r, c = len(v), len(v[0])
        return [f"{r} {c}"] + [" ".join(tok(x) for x in row) for row in v], f"Two integers `r c` (rows and columns of `{name}`), then `r` lines with `c` space-separated values."
    if kind == "ragged":
        return [str(len(v))] + [" ".join([str(len(row))] + [tok(x) for x in row]) for row in v], f"An integer `m`, then `m` lines; each starts with its length `k` followed by `k` values of `{name}`."
    if kind == "empty":
        return ["0", ""], f"An integer `n` (length of `{name}`), then a line with `n` values."
    return [repr(v)], f"`{name}` as a literal."


def stdout_lines(v, kind_hint=None):
    if isinstance(v, tuple) and any(isinstance(x, (dict, list, tuple)) for x in v):
        return [lc(x) for x in v], "Print each part of the answer on its own line."
    if isinstance(v, (list, tuple)) and v and all(isinstance(x, (list, tuple)) for x in v):
        return [str(len(v))] + [" ".join(tok(x) for x in row) for row in v], "Print the number of rows `k`, then each row on its own line (values space-separated)."
    if isinstance(v, (list, tuple)):
        if not v:
            return ["[]"], "Print the values space-separated on one line (print `[]` if there are none)."
        return [" ".join(tok(x) for x in v)], "Print the values space-separated on one line (print `[]` if there are none)."
    if isinstance(v, bool):
        return [tok(v)], "Print `true` or `false`."
    if v is None:
        return ["null"], "Print the answer (`null` if there is none)."
    if isinstance(v, float):
        return [tok(v)], "Print the answer rounded to 5 decimal places."
    if isinstance(v, (dict, set)):
        return [lc(v)], "Print the answer."
    return [tok(v)], "Print the answer."


# ---------- call analysis ----------
def fn_params(code, name):
    tree = ast.parse(code)
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef) and node.name == name:
            return [a.arg for a in node.args.args if a.arg != "self"]
        if isinstance(node, ast.ClassDef) and node.name == name:
            for b in node.body:
                if isinstance(b, ast.FunctionDef) and b.name == "__init__":
                    return [a.arg for a in b.args.args if a.arg != "self"]
            return []
    return None


def ev(node, setup):
    ns = dict(BASE)
    if setup:
        exec(compile(setup, "<setup>", "exec"), ns)
    return eval(compile(ast.Expression(node), "<arg>", "eval"), ns)


def analyse(p, call):
    """Returns dict(lc_input, stdin_lines, in_fmt, kind) or None."""
    node = ast.parse(call, mode="eval").body
    setup = p.get("setup", "")
    wrap_out = None
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id in ("to_list", "tree_to_list"):
        wrap_out = node.func.id
        node = node.args[0]
    inplace = False
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "inplace":
        inplace = True
        fname = node.args[0].id
        arg_nodes = node.args[1:]
    elif isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "run_ops":
        cls = node.args[0].id
        ops = ev(node.args[1], setup)
        args = ev(node.args[2], setup)
        ctor = fn_params(p["code"], cls) or []
        lines = [" ".join(tok(a) if not isinstance(a, list) else " ".join(tok(x) for x in a) for a in args[0]) if args[0] else ""]
        body = []
        for op, a in zip(ops[1:], args[1:]):
            parts = [op]
            for x in a:
                parts.append(" ".join(tok(y) for y in x) if isinstance(x, list) else tok(x))
            body.append(" ".join(parts))
        stdin = ([lines[0]] if ctor else []) + [str(len(body))] + body
        fmt = []
        if ctor:
            fmt.append(f"Line 1: the constructor argument(s) `{', '.join(ctor)}` (space-separated).")
        fmt.append("Next: an integer `q`, the number of operations.")
        fmt.append("Then `q` lines, each an operation name followed by its arguments.")
        return {"lc_input": f"{lc(ops)}\n{lc(args)}", "stdin": stdin, "in_fmt": fmt, "design": True}
    elif isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "run_stdin":
        text = ev(node.args[1], setup)
        lines = text.rstrip("\n").split("\n")
        return {"lc_input": f"ids = [{','.join(lines[1].split())}]", "stdin": lines, "in_fmt": ["Line 1: an integer `N`, the number of registrations.", "Line 2: `N` space-separated registration IDs."], "stdin_native": True}
    elif isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id in ("check_copy", "check_clone"):
        v = ev(node.args[0], setup)
        if node.func.id == "check_copy":
            return {"lc_input": f"head = {lc(v)}", "stdin": [str(len(v))] + [f"{a} {-1 if b is None else b}" for a, b in v],
                    "in_fmt": ["An integer `n`, the number of nodes.", "Then `n` lines `val random_index` (`-1` when random is null), in list order."], "special": "copy"}
        return {"lc_input": f"adjList = {lc(v)}", "stdin": [str(len(v))] + [" ".join([str(len(r))] + [str(x) for x in r]) for r in v],
                "in_fmt": ["An integer `n` (nodes are numbered 1..n).", "Then `n` lines: line `i` starts with `k`, followed by the `k` neighbours of node `i`."], "special": "clone"}
    else:
        fname = node.func.id if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) else None
        arg_nodes = node.args if isinstance(node, ast.Call) else []
    params = fn_params(p["code"], fname) or [f"arg{i + 1}" for i in range(len(arg_nodes))]
    lc_parts, stdin, fmt = [], [], []
    for i, an in enumerate(arg_nodes):
        name = params[i] if i < len(params) else f"arg{i + 1}"
        if isinstance(an, ast.Call) and isinstance(an.func, ast.Name) and an.func.id == "build_list":
            vals = ev(an.args[0], setup)
            pos = ev(an.args[1], setup) if len(an.args) > 1 else None
            lc_parts.append(f"{name} = {lc(vals)}" + (f", pos = {pos}" if pos is not None else ""))
            stdin += [str(len(vals)), " ".join(tok(x) for x in vals)]
            fmt.append(f"An integer `n`, then `n` space-separated node values of the linked list `{name}` (head first).")
            if pos is not None:
                stdin.append(str(pos))
                fmt.append("An integer `pos`: the index the tail links back to (`-1` = no cycle).")
            continue
        if isinstance(an, ast.Call) and isinstance(an.func, ast.Name) and an.func.id == "build_tree":
            vals = ev(an.args[0], setup)
            lc_parts.append(f"{name} = {lc(vals)}")
            stdin += [str(len(vals)), " ".join(tok(x) for x in vals)]
            fmt.append(f"An integer `n`, then `n` values of tree `{name}` in level order (`null` = missing child).")
            continue
        v = ev(an, setup)
        k = kind_of(v) if not (isinstance(v, list) and not v) else "empty"
        lc_parts.append(f"{name} = {lc(v)}")
        lines, f = stdin_lines(name, v, k)
        stdin += lines
        fmt.append(f)
    return {"lc_input": ", ".join(lc_parts), "stdin": stdin, "in_fmt": fmt, "inplace": inplace, "wrap_out": wrap_out}


for p in data["problems"]:
    pid = p["id"]
    calls = [p["call"]] + [t for t in p.get("tests", []) if len(t) < 260][:2]
    exs, samples = [], []
    in_fmt, out_fmt = None, None
    for c in calls:
        r = g["_execute"](p["code"], c, p.get("setup", ""), "count", 300000)
        if not r["ok"]:
            continue
        val = r["_val"]
        try:
            a = analyse(p, c)
        except Exception as e:  # noqa
            print(f"[{pid}] could not analyse {c[:60]}: {e}")
            continue
        if a.get("design"):
            lc_out = lc(val)
            outs = [tok(x) if not isinstance(x, list) else lc(x) for x in val[1:]]
            o_fmt = "Print the result of each operation on its own line (`null` for operations that return nothing)."
        elif a.get("stdin_native"):
            lc_out = str(val)
            outs = [str(val)]
            o_fmt = "Print the first ID that occurs exactly once, or `-1`."
        elif a.get("special") == "copy":
            lc_out = lc(val)
            outs = [str(len(val))] + [f"{x} {-1 if y is None else y}" for x, y in val]
            o_fmt = "Print the copied list in the same format as the input."
        elif a.get("special") == "clone":
            lc_out = lc(val)
            outs = [str(len(val))] + [" ".join([str(len(row))] + [str(x) for x in row]) for row in val]
            o_fmt = "Print the cloned graph in the same format as the input."
        else:
            lc_out = lc(val)
            outs, o_fmt = stdout_lines(val)
            if a.get("inplace"):
                o_fmt = "Modify in place, then print the resulting " + ("grid: " + o_fmt[0].lower() + o_fmt[1:] if isinstance(val, list) and val and isinstance(val[0], list) else "values: " + o_fmt[0].lower() + o_fmt[1:])
            if a.get("wrap_out") == "to_list":
                o_fmt = "Print the resulting linked list's values space-separated (print `[]` if it is empty)."
            if a.get("wrap_out") == "tree_to_list":
                o_fmt = "Print the resulting tree in level order, space-separated (`null` = missing child; `[]` if empty)."
        exs.append({"input": a["lc_input"], "output": lc_out})
        samples.append({"in": "\n".join(a["stdin"]), "out": "\n".join(outs)})
        in_fmt = in_fmt or a["in_fmt"]
        out_fmt = out_fmt or o_fmt
    if not exs:
        problems_missing.append(pid)
    out[pid] = {"examples": exs, "oa": {"input": in_fmt or [], "output": out_fmt or "", "samples": samples}}

json.dump(out, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("examples for", len(out), "problems; missing:", problems_missing)
