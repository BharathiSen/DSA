# DSA Quest tracing engine — runs inside Pyodide in a Web Worker.
# Executes user code under sys.settrace and records a snapshot per executed line.
import sys, io, json, math, types, functools, traceback

PRELUDE = r'''
import math, heapq, bisect, itertools, functools, string, re, random, collections
from collections import Counter, defaultdict, deque, OrderedDict
from typing import List, Optional, Dict, Tuple, Set
from functools import lru_cache, cache, reduce
from heapq import heappush, heappop, heapify, heappushpop, nlargest, nsmallest
from bisect import bisect_left, bisect_right

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next
    def __repr__(self):
        return f"ListNode({self.val})"

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
    def __repr__(self):
        return f"TreeNode({self.val})"

def build_list(arr, pos=-1):
    dummy = ListNode(0); cur = dummy; nodes = []
    for v in arr:
        cur.next = ListNode(v); cur = cur.next; nodes.append(cur)
    if pos >= 0 and nodes:
        nodes[-1].next = nodes[pos]
    return dummy.next

def to_list(head, limit=200):
    out = []
    while head is not None and len(out) < limit:
        out.append(head.val); head = head.next
    return out

def build_tree(arr):
    if not arr or arr[0] is None:
        return None
    root = TreeNode(arr[0]); q = deque([root]); i = 1
    while q and i < len(arr):
        node = q.popleft()
        if i < len(arr) and arr[i] is not None:
            node.left = TreeNode(arr[i]); q.append(node.left)
        i += 1
        if i < len(arr) and arr[i] is not None:
            node.right = TreeNode(arr[i]); q.append(node.right)
        i += 1
    return root

def tree_to_list(root):
    out = []; q = deque([root])
    while q:
        n = q.popleft()
        if n is None:
            out.append(None); continue
        out.append(n.val); q.append(n.left); q.append(n.right)
    while out and out[-1] is None:
        out.pop()
    return out

def find_node(root, val):
    st = [root]
    while st:
        n = st.pop()
        if n is None: continue
        if n.val == val: return n
        st.append(n.left); st.append(n.right)
    return None

def inplace(fn, *args):
    fn(*args)
    return args[0]

def run_stdin(fn, text):
    import sys, io
    old_in = sys.stdin
    sys.stdin = io.StringIO(text)
    out = sys.stdout
    start = len(out.getvalue()) if hasattr(out, "getvalue") else 0
    try:
        fn()
    finally:
        sys.stdin = old_in
    printed = out.getvalue()[start:] if hasattr(out, "getvalue") else ""
    return printed.strip()

# ---------- input generators for the Complexity Race (deterministic) ----------
def _rng(n, seed):
    return random.Random(seed * 1000003 + n)

def rand_list(n, lo=-50, hi=50, seed=7):
    r = _rng(n, seed)
    return [r.randint(lo, hi) for _ in range(n)]

def rand_str(n, alpha="abcdefghijklmnopqrstuvwxyz", seed=7):
    r = _rng(n, seed)
    return "".join(r.choice(alpha) for _ in range(n))

def _side(n):
    return max(2, int(round(n ** 0.5)))

def rand_grid(n, ints=False, chars=("1", "0"), seed=7):
    s = _side(n); r = _rng(n, seed)
    if ints:
        return [[1 if r.random() < 0.5 else 0 for _ in range(s)] for _ in range(s)]
    return [[chars[0] if r.random() < 0.5 else chars[1] for _ in range(s)] for _ in range(s)]

def rand_oranges(n, seed=7):
    s = _side(n); r = _rng(n, seed)
    g = [[1 if r.random() < 0.8 else 0 for _ in range(s)] for _ in range(s)]
    g[0][0] = 2
    return g

def rand_rooms(n, seed=7):
    s = _side(n); r = _rng(n, seed); INF = 2147483647
    g = [[(-1 if r.random() < 0.2 else INF) for _ in range(s)] for _ in range(s)]
    g[0][0] = 0
    g[s - 1][s - 1] = 0
    return g

def rand_heights(n, seed=7):
    s = _side(n); r = _rng(n, seed)
    return [[r.randint(0, 9) for _ in range(s)] for _ in range(s)]

def rand_tree(n, seed=7):
    vals = list(range(1, n + 1))
    _rng(n, seed).shuffle(vals)
    root = None
    for v in vals:
        if root is None:
            root = TreeNode(v); continue
        cur = root
        while True:
            if v < cur.val:
                if cur.left is None:
                    cur.left = TreeNode(v); break
                cur = cur.left
            else:
                if cur.right is None:
                    cur.right = TreeNode(v); break
                cur = cur.right
    return root

def bst_from_sorted(vals):
    if not vals:
        return None
    m = len(vals) // 2
    return TreeNode(vals[m], bst_from_sorted(vals[:m]), bst_from_sorted(vals[m + 1:]))

def pre_in(n):
    t = rand_tree(n); pre = []; ino = []
    def walk(x):
        if x:
            pre.append(x.val); walk(x.left); ino.append(x.val); walk(x.right)
    walk(t)
    return pre, ino

def push_min_ops(n):
    vals = rand_list(n)
    ops = ["MinStack"]; args = [[]]
    for v in vals:
        ops += ["push", "getMin"]; args += [[v], []]
    return ops, args

def timemap_ops(n):
    ops = ["TimeMap"]; args = [[]]
    for t in range(1, n + 1):
        ops.append("set"); args.append(["k", "v" + str(t), t])
    for t in range(1, n + 1):
        ops.append("get"); args.append(["k", t])
    return ops, args

def lru_ops(n):
    ops = ["LRUCache"]; args = [[max(1, n // 2)]]
    for i in range(n):
        ops += ["put", "get"]; args += [[i, i], [i // 2]]
    return ops, args

def trie_ops(n, cls="Trie", add="insert"):
    words = [rand_str(5, "abcd", i) for i in range(n)]
    return [cls] + [add] * n + ["search"] * n, [[]] + [[w] for w in words] + [[w] for w in words]

def rand_weighted(n, seed=7):
    r = _rng(n, seed)
    edges = [[i, i + 1, r.randint(1, 9)] for i in range(1, n)]
    edges += [[r.randint(1, n), r.randint(1, n), r.randint(1, 20)] for _ in range(n)]
    return edges

def rand_flights(n, seed=7):
    r = _rng(n, seed)
    fl = [[i, i + 1, r.randint(10, 100)] for i in range(n - 1)]
    fl += [[r.randrange(n), r.randrange(n), r.randint(50, 500)] for _ in range(2 * n)]
    return [f for f in fl if f[0] != f[1]]

def prime_near(x):
    x = max(2, x)
    while any(x % d == 0 for d in range(2, int(x ** 0.5) + 1)):
        x += 1
    return x

def run_ops(cls, ops, args):
    obj = None; out = []
    for op, a in zip(ops, args):
        if obj is None:
            obj = cls(*a); out.append(None)
        else:
            out.append(getattr(obj, op)(*a))
    return out
'''

_BASE = {"__name__": "__main__", "__builtins__": __builtins__}
exec(compile(PRELUDE, "<setup>", "exec"), _BASE)

MAXINT = 9007199254740991


class _StepLimit(BaseException):
    pass


# comprehension / lambda internals are executed but not shown as separate steps
_HIDDEN_FRAMES = ("<listcomp>", "<genexpr>", "<dictcomp>", "<setcomp>", "<lambda>")


def _is_fn(v):
    return isinstance(v, (types.FunctionType, types.BuiltinFunctionType, types.MethodType,
                          types.ModuleType, type, functools.partial)) or hasattr(v, "cache_info")


def _ser(v, heap, d=0):
    t = type(v)
    if v is None or t is bool:
        return v
    if t is str:
        return v if len(v) <= 400 else v[:400] + "…"
    if t is int:
        return v if -MAXINT <= v <= MAXINT else {"t": "num", "v": str(v)}
    if t is float:
        if v != v or v in (math.inf, -math.inf):
            return {"t": "num", "v": str(v)}
        return v
    if d > 120:
        return {"t": "more"}
    if _is_fn(v):
        return {"t": "fn", "v": getattr(v, "__name__", "fn")}
    if isinstance(v, list):
        return {"t": "list", "id": str(id(v)), "n": len(v), "v": [_ser(x, heap, d + 1) for x in v[:300]]}
    if isinstance(v, tuple):
        return {"t": "tuple", "id": str(id(v)), "n": len(v), "v": [_ser(x, heap, d + 1) for x in v[:300]]}
    if t.__name__ == "deque":
        return {"t": "deque", "id": str(id(v)), "n": len(v), "v": [_ser(x, heap, d + 1) for x in list(v)[:300]]}
    if isinstance(v, dict):
        items = list(v.items())[:200]
        return {"t": "dict", "cls": t.__name__, "id": str(id(v)), "n": len(v),
                "v": [[_ser(k, heap, d + 1), _ser(x, heap, d + 1)] for k, x in items]}
    if isinstance(v, (set, frozenset)):
        try:
            items = sorted(v)
        except Exception:
            items = sorted(v, key=repr)
        return {"t": "set", "id": str(id(v)), "n": len(v), "v": [_ser(x, heap, d + 1) for x in items[:200]]}
    if isinstance(v, range):
        return {"t": "repr", "v": repr(v)}
    if hasattr(v, "__dict__"):
        k = str(id(v))
        if k not in heap:
            heap[k] = None
            heap[k] = {"cls": t.__name__,
                       "f": {a: _ser(b, heap, d + 1) for a, b in list(vars(v).items())[:24] if not _is_fn(b)}}
        return {"t": "ref", "id": k}
    return {"t": "repr", "v": repr(v)[:160]}


class _Tracer:
    def __init__(self, mode, maxsteps, out):
        self.mode = mode
        self.max = maxsteps
        self.n = 0
        self.steps = []
        self.hits = {}
        self.out = out
        self.limit = False

    def snap(self, frame, ev, arg):
        frs = []
        f = frame
        while f is not None:
            if f.f_code.co_filename == "<user>" and f.f_code.co_name not in _HIDDEN_FRAMES:
                frs.append(f)
            f = f.f_back
        if not frs:
            frs = [frame]
        frs.reverse()
        heap = {}
        frames = []
        for x in frs:
            loc = {}
            for k, v in list(x.f_locals.items()):
                if (k.startswith("__") and k.endswith("__")) or k.startswith("."):
                    continue
                loc[k] = _ser(v, heap)
            frames.append({"fn": x.f_code.co_name, "ln": x.f_lineno, "loc": loc})
        st = {"e": ev, "ln": frame.f_lineno, "fr": frames, "h": heap}
        if ev == "return":
            st["rv"] = _ser(arg, heap)
        elif ev == "exception":
            st["ex"] = f"{arg[0].__name__}: {arg[1]}"
        o = self.out.getvalue()
        if o:
            st["o"] = o[-2000:]
        return st

    def __call__(self, frame, ev, arg):
        if frame.f_code.co_filename != "<user>":
            return None
        if self.limit:
            raise _StepLimit()
        if ev == "line":
            self.n += 1
            ln = frame.f_lineno
            self.hits[ln] = self.hits.get(ln, 0) + 1
            if self.n > self.max:
                self.limit = True
                raise _StepLimit()
        if self.mode == "trace" and ev in ("line", "return", "call", "exception"):
            if frame.f_code.co_name in _HIDDEN_FRAMES:
                return self
            if ev == "exception" and arg[0] is _StepLimit:
                return self
            self.steps.append(self.snap(frame, ev, arg))
        return self


def _user_err(e):
    tb = traceback.extract_tb(e.__traceback__)
    line = None
    for fr in tb:
        if fr.filename == "<user>":
            line = fr.lineno
    return line


def _execute(code, call, setup="", mode="trace", maxsteps=2500):
    ns = dict(_BASE)
    out = io.StringIO()
    old = sys.stdout
    sys.stdout = out
    res = {"ok": True, "limit": False}
    try:
        if setup:
            exec(compile(setup, "<setup>", "exec"), ns)
        try:
            exec(compile(code, "<user>", "exec"), ns)
        except SyntaxError as e:
            return {"ok": False, "phase": "syntax", "error": f"{type(e).__name__}: {e.msg}", "errLine": e.lineno,
                    "steps": [], "count": 0, "hits": {}}
        except BaseException as e:
            return {"ok": False, "phase": "define", "error": f"{type(e).__name__}: {e}", "errLine": _user_err(e),
                    "steps": [], "count": 0, "hits": {}}
        tr = _Tracer(mode, maxsteps, out)
        val = None
        sys.settrace(tr)
        try:
            val = eval(compile(call, "<driver>", "eval"), ns)
        except _StepLimit:
            res["ok"] = False
            res["limit"] = True
            res["error"] = f"Stopped after {maxsteps} steps — probably an infinite loop (or far too slow)."
        except RecursionError as e:
            res["ok"] = False
            res["error"] = "RecursionError: maximum recursion depth exceeded (missing base case?)"
            res["errLine"] = _user_err(e)
        except BaseException as e:
            res["ok"] = False
            res["error"] = f"{type(e).__name__}: {e}"
            res["errLine"] = _user_err(e)
        finally:
            sys.settrace(None)
        res["count"] = tr.n
        res["hits"] = {str(k): v for k, v in tr.hits.items()}
        res["steps"] = tr.steps
        if res["ok"]:
            heap = {}
            res["result"] = _ser(val, heap)
            res["rheap"] = heap
            res["repr"] = _short(val)
            res["_val"] = val
        res["stdout"] = out.getvalue()[-4000:]
        return res
    finally:
        sys.stdout = old


def _short(v):
    try:
        r = repr(v)
    except Exception:
        r = "<unprintable>"
    return r if len(r) <= 600 else r[:600] + "…"


def _norm(v, how):
    try:
        if how == "sorted":
            return sorted(v, key=repr)
        if how == "deep":
            return sorted((sorted(x, key=repr) if isinstance(x, (list, tuple)) else x for x in v), key=repr)
        if how == "float":
            if isinstance(v, (list, tuple)):
                return [round(x, 5) for x in v]
            return round(v, 5)
        if how == "set":
            return set(map(repr, v))
    except Exception:
        return v
    return v


def trace(a):
    r = _execute(a["code"], a["call"], a.get("setup", ""), "trace", a.get("max", 2500))
    r.pop("_val", None)
    return r


def count(a):
    r = _execute(a["code"], a["call"], a.get("setup", ""), "count", a.get("max", 200000))
    r.pop("_val", None)
    r.pop("steps", None)
    return r


def tests(a):
    out = []
    how = a.get("cmp", "exact")
    for call in a["calls"]:
        ref = _execute(a["ref"], call, a.get("setup", ""), "count", a.get("refMax", 300000))
        got = _execute(a["code"], call, a.get("setup", ""), "count", a.get("max", 300000))
        passed = bool(ref["ok"] and got["ok"] and _norm(ref["_val"], how) == _norm(got["_val"], how))
        out.append({"call": call, "refOk": bool(ref["ok"]), "expected": ref.get("repr", ref.get("error")), "got": got.get("repr", got.get("error")),
                    "pass": passed, "refSteps": ref["count"], "steps": got["count"], "error": got.get("error"),
                    "errLine": got.get("errLine"), "limit": got.get("limit", False)})
    return {"tests": out}


def _dispatch(fn, payload):
    a = json.loads(payload)
    r = {"trace": trace, "count": count, "tests": tests}[fn](a)
    return json.dumps(r)
