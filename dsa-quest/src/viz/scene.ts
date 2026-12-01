// Turns one trace step into a list of drawable "items" (arrays, maps, trees, …).
import type { Heap, PyVal, Step, Frame } from "../engine/types";
import type { VizHint } from "../data/types";

export interface Cell {
  v: string;
  changed: boolean;
}
export interface Ptr {
  name: string;
  idx: number;
}
export type Item =
  | { kind: "array"; key: string; label: string; sub: "array" | "stack" | "queue" | "str"; cells: Cell[]; ptrs: Ptr[]; win?: [number, number]; n: number }
  | { kind: "grid"; key: string; label: string; rows: Cell[][]; marks: string[]; cur?: [number, number] }
  | { kind: "map"; key: string; label: string; cls: string; entries: { k: string; v: string; changed: boolean; hot: boolean }[] }
  | { kind: "set"; key: string; label: string; items: { v: string; changed: boolean; hot: boolean }[] }
  | { kind: "heap"; key: string; label: string; cells: Cell[]; max?: boolean }
  | { kind: "intervals"; key: string; label: string; ivs: { s: number; e: number; changed: boolean }[] }
  | { kind: "bits"; key: string; label: string; value: number; width: number; changed: boolean }
  | { kind: "llist"; key: string; chains: { nodes: { id: string; v: string }[]; cycleTo: number }[]; ptrs: Record<string, string[]> }
  | { kind: "tree"; key: string; nodes: TNode[]; edges: [string, string][]; ptrs: Record<string, string[]>; path: string[]; trie?: boolean }
  | { kind: "graph"; key: string; label: string; nodes: GNode[]; edges: GEdge[]; directed: boolean }
  | { kind: "object"; key: string; label: string; fields: { k: string; v: string; changed: boolean }[] };

export interface TNode {
  id: string;
  v: string;
  x: number;
  y: number;
  end?: boolean;
  edge?: string;
}
export interface GNode {
  id: string;
  label: string;
  state: "" | "visited" | "queued" | "current";
}
export interface GEdge {
  a: string;
  b: string;
  w?: string;
}

export interface VarChip {
  name: string;
  v: string;
  changed: boolean;
}
export interface Scene {
  items: Item[];
  vars: VarChip[];
  outerVars: VarChip[];
  stack: { fn: string; args: string }[];
  ret?: string;
  ex?: string;
  out?: string;
}

const PTR = new Set([
  "i", "j", "l", "r", "lo", "hi", "mid", "left", "right", "start", "end", "slow", "fast", "idx", "ind", "pos",
  "write", "read", "p1", "p2", "a", "b", "top", "bottom", "row", "col", "w", "insert_pos", "L", "R", "first", "last",
]);
const STACK_NAMES = /^(stack|stk|st|min_stack|minstack|min_st)$/i;
const QUEUE_NAMES = /^(q|queue|dq)$/i;
const HEAP_NAMES = /heap|^pq$|^h$/i;
const GRAPH_NAMES = /^(adj|graph|g|premap|pre_map|edges_map|nei|neighbors)$/i;
const IV_NAMES = /interval|merged|^res$|^output$|^out$|^meetings$/i;
const STR_NAMES = /^(s|t|s1|s2|word|text|p|num1|num2|digits|path_str|cur)$/i;
const VISITED_NAMES = /^(visit|visited|seen|vis)$/i;

const isPrim = (v: PyVal) => v === null || typeof v !== "object" || v.t === "num";

export function fmt(v: PyVal, heap: Heap, depth = 0): string {
  if (v === null) return "None";
  if (typeof v === "boolean") return v ? "True" : "False";
  if (typeof v === "number") return Number.isInteger(v) ? String(v) : String(+v.toFixed(4));
  if (typeof v === "string") return depth === 0 ? v : `'${v}'`;
  switch (v.t) {
    case "num":
    case "repr":
      return v.v;
    case "fn":
      return `ƒ ${v.v}`;
    case "more":
      return "…";
    case "list":
    case "deque": {
      const s = v.v.slice(0, 12).map((x) => fmt(x, heap, depth + 1)).join(", ");
      return `${v.t === "deque" ? "deque(" : ""}[${s}${v.n > 12 ? ", …" : ""}]${v.t === "deque" ? ")" : ""}`;
    }
    case "tuple": {
      const s = v.v.slice(0, 12).map((x) => fmt(x, heap, depth + 1)).join(", ");
      return `(${s}${v.v.length === 1 ? "," : ""})`;
    }
    case "set":
      return v.n ? `{${v.v.slice(0, 12).map((x) => fmt(x, heap, depth + 1)).join(", ")}${v.n > 12 ? ", …" : ""}}` : "set()";
    case "dict":
      return `{${v.v.slice(0, 6).map(([k, x]) => `${fmt(k, heap, depth + 1)}: ${fmt(x, heap, depth + 1)}`).join(", ")}${v.n > 6 ? ", …" : ""}}`;
    case "ref": {
      const o = heap[v.id];
      if (!o) return "obj";
      if ("val" in o.f) return `${o.cls}(${fmt(o.f.val, heap, 9)})`;
      return o.cls;
    }
  }
  return "?";
}

const keyOf = (v: PyVal, heap: Heap) => fmt(v, heap, 1);
const sameJSON = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function findVar(frames: Frame[], name: string): PyVal | undefined {
  for (let i = frames.length - 1; i >= 0; i--) if (name in frames[i].loc) return frames[i].loc[name];
  return undefined;
}

/** look up `name` in the previous step, same frame depth */
function prevVar(prev: Step | undefined, depth: number, fn: string, name: string): PyVal | undefined {
  if (!prev) return undefined;
  const f = prev.fr[depth];
  if (f && f.fn === fn) return f.loc[name];
  return undefined;
}

function nodeKind(o: { cls: string; f: Record<string, PyVal> } | undefined) {
  if (!o) return "";
  if ("next" in o.f && ("val" in o.f || "key" in o.f)) return "ll";
  if (("left" in o.f || "right" in o.f) && "val" in o.f) return "tree";
  if ("children" in o.f) return "trie";
  if ("neighbors" in o.f) return "gnode";
  return "obj";
}

export function buildScene(step: Step, prev: Step | undefined, hints: VizHint[] = []): Scene {
  const heap = step.h;
  const pheap = prev?.h ?? {};
  const frames = step.fr;
  const top = frames[frames.length - 1];
  const hintOf = (name: string) => hints.find((h) => h.kind !== "hide" && h.v === name);
  const hidden = new Set(hints.flatMap((h) => (h.kind === "hide" ? h.v : [])));
  const items: Item[] = [];
  const vars: VarChip[] = [];
  const outerVars: VarChip[] = [];
  const seenIds = new Set<string>();
  const nodeRefs: { frame: number; name: string; id: string }[] = [];
  const tupleSets: string[] = [];

  // pointer ints from the top frame
  const ptrInts: Ptr[] = [];
  if (top) {
    for (const [k, v] of Object.entries(top.loc)) {
      if (typeof v === "number" && Number.isInteger(v) && PTR.has(k)) ptrInts.push({ name: k, idx: v });
    }
  }
  const ptrFor = (allow?: string[]) => {
    if (!allow) return ptrInts;
    const out: Ptr[] = [];
    for (const n of allow) {
      const v = findVar(frames, n);
      if (typeof v === "number") out.push({ name: n, idx: v });
    }
    return out;
  };

  // which frames contribute structures: outermost + top (middle frames only show in call stack)
  const showFrames = frames.length <= 2 ? frames.map((_, i) => i) : [0, frames.length - 1];

  const addValue = (name: string, v: PyVal, fi: number, label: string) => {
    const fr = frames[fi];
    const pv = prevVar(prev, fi, fr.fn, name);
    const hint = hintOf(name);
    const key = `${label}`;
    if (v === null || typeof v !== "object" || v.t === "num" || v.t === "fn" || v.t === "repr" || v.t === "more") {
      if (v && typeof v === "object" && v.t === "fn") return; // hide helper functions
      // strings shown as char arrays when pointers are around
      if (typeof v === "string" && v.length > 0 && v.length <= 48 && (hint?.kind === "array" || (STR_NAMES.test(name) && ptrInts.length > 0 && fi === frames.length - 1))) {
        const pvs = typeof pv === "string" ? pv : "";
        const h = hint?.kind === "array" ? hint : undefined;
        items.push({
          kind: "array", key, label, sub: "str", n: v.length,
          cells: [...v].map((c, i) => ({ v: c, changed: pvs[i] !== c && pv !== undefined })),
          ptrs: ptrFor(h?.ptr).filter((p) => p.idx >= -1 && p.idx <= v.length),
          win: winOf(h?.win),
        });
      }
      if (hint?.kind === "bits" && typeof v === "number") {
        items.push({ kind: "bits", key, label, value: v, width: hint.width ?? 8, changed: pv !== undefined && pv !== v });
        return;
      }
      const chip = { name, v: fmt(v, heap), changed: pv !== undefined && !sameJSON(pv, v) };
      (fi === frames.length - 1 ? vars : outerVars).push(chip);
      return;
    }
    if (v.t === "ref") {
      nodeRefs.push({ frame: fi, name, id: v.id });
      const o = heap[v.id];
      if (nodeKind(o) === "obj" && !seenIds.has(v.id)) {
        // a design-problem object (e.g. self in MinStack): expand its fields as their own items
        seenIds.add(v.id);
        for (const [fk, fv] of Object.entries(o.f)) addValue(fk, fv, fi, `${name}.${fk}`);
      }
      (fi === frames.length - 1 ? vars : outerVars).push({ name, v: fmt(v, heap), changed: false });
      return;
    }
    if ("id" in v) {
      if (seenIds.has(v.id)) return;
      seenIds.add(v.id);
    }
    const pAny = pv as PyVal;
    if (v.t === "list" || v.t === "tuple" || v.t === "deque") {
      const prevArr = pAny && typeof pAny === "object" && "v" in pAny && Array.isArray(pAny.v) ? (pAny.v as PyVal[]) : null;
      const allPrim = v.v.every(isPrim) || v.v.every((x) => x && typeof x === "object" && x.t === "ref");
      const allRows = v.v.length > 0 && v.v.every((x) => x && typeof x === "object" && (x.t === "list" || x.t === "tuple") && x.v.every(isPrim));
      if (hint?.kind === "intervals" || (allRows && IV_NAMES.test(name) && v.v.every((x) => (x as { v: PyVal[] }).v.length === 2) && hint?.kind !== "grid")) {
        items.push({
          kind: "intervals", key, label,
          ivs: v.v.map((x, i) => {
            const pr = (x as { v: PyVal[] }).v;
            const before = prevArr?.[i];
            return { s: Number(pr[0]), e: Number(pr[1]), changed: !!prevArr && !sameJSON(before, x) };
          }),
        });
        return;
      }
      if (hint?.kind === "heap" || (HEAP_NAMES.test(name) && v.t === "list")) {
        items.push({
          kind: "heap", key, label, max: hint?.kind === "heap" ? hint.max : false,
          cells: v.v.map((x, i) => ({ v: fmt(x, heap, 1), changed: !!prevArr && !sameJSON(prevArr[i], x) })),
        });
        return;
      }
      if (allRows || hint?.kind === "grid") {
        const prevRows = prevArr as ({ v: PyVal[] } | undefined)[] | null;
        const cellHint = hint?.kind === "grid" ? hint.cell : undefined;
        let cur: [number, number] | undefined;
        const cand: [string, string][] = cellHint ? [cellHint] : [["r", "c"], ["i", "j"], ["row", "col"], ["x", "y"]];
        for (const [a, b] of cand) {
          const ra = top?.loc[a], cb = top?.loc[b];
          if (typeof ra === "number" && typeof cb === "number") {
            cur = [ra, cb];
            break;
          }
        }
        items.push({
          kind: "grid", key, label, cur, marks: [],
          rows: v.v.map((row, r) =>
            (row as { v: PyVal[] }).v.map((x, c) => ({
              v: fmt(x, heap, 1),
              changed: !!prevRows && !sameJSON(prevRows[r]?.v?.[c], x),
            })),
          ),
        });
        return;
      }
      if (allPrim || hint?.kind === "array" || hint?.kind === "stack" || hint?.kind === "queue") {
        const sub = hint?.kind === "stack" || STACK_NAMES.test(name) ? "stack" : hint?.kind === "queue" || v.t === "deque" || QUEUE_NAMES.test(name) ? "queue" : "array";
        const h = hint?.kind === "array" ? hint : undefined;
        items.push({
          kind: "array", key, label, sub, n: v.n,
          cells: v.v.map((x, i) => ({ v: fmt(x, heap, 1), changed: !!prevArr && !sameJSON(prevArr[i], x) })),
          ptrs: sub === "array" ? ptrFor(h?.ptr).filter((p) => p.idx >= -1 && p.idx <= v.n) : [],
          win: winOf(h?.win),
        });
        return;
      }
      // mixed list: show as array of compact values
      items.push({
        kind: "array", key, label, sub: "array", n: v.n,
        cells: v.v.map((x, i) => ({ v: fmt(x, heap, 1), changed: !!prevArr && !sameJSON(prevArr[i], x) })),
        ptrs: ptrFor().filter((p) => p.idx >= -1 && p.idx <= v.n),
      });
      return;
    }
    if (v.t === "set") {
      const pset = pAny && typeof pAny === "object" && pAny.t === "set" ? new Set(pAny.v.map((x) => keyOf(x, pheap))) : null;
      if (v.v.length && v.v.every((x) => x && typeof x === "object" && x.t === "tuple" && x.v.length === 2)) tupleSets.push(v.id);
      items.push({
        kind: "set", key, label,
        items: v.v.map((x) => {
          const s = fmt(x, heap, 1);
          return { v: s, changed: !!pset && !pset.has(keyOf(x, heap)), hot: false };
        }),
      });
      return;
    }
    if (v.t === "dict") {
      const isGraph = hint?.kind === "graph" || (GRAPH_NAMES.test(name) && v.v.some(([, x]) => x && typeof x === "object" && (x.t === "list" || x.t === "set")));
      if (isGraph) {
        items.push(buildGraph(key, label, v.v, heap, frames, hint?.kind === "graph" ? hint : undefined));
        return;
      }
      const pmap = new Map<string, string>();
      if (pAny && typeof pAny === "object" && pAny.t === "dict") for (const [k, x] of pAny.v) pmap.set(keyOf(k, pheap), fmt(x, pheap, 1));
      // keys that match a top-frame scalar are "hot" (being looked up right now)
      const topVals = new Set(Object.values(top?.loc ?? {}).filter((x) => isPrim(x)).map((x) => fmt(x as PyVal, heap, 1)));
      items.push({
        kind: "map", key, label, cls: v.cls,
        entries: v.v.map(([k, x]) => {
          const ks = keyOf(k, heap);
          const vs = fmt(x, heap, 1);
          return { k: ks, v: vs, changed: !!pAny && pmap.get(ks) !== vs, hot: topVals.has(ks) };
        }),
      });
    }
  };

  function winOf(w?: [string, string]): [number, number] | undefined {
    if (!w) return undefined;
    const a = findVar(frames, w[0]);
    const b = findVar(frames, w[1]);
    if (typeof a === "number" && typeof b === "number") return [a, b];
    return undefined;
  }

  for (const fi of showFrames) {
    const fr = frames[fi];
    for (const [name, v] of Object.entries(fr.loc)) {
      if (hidden.has(name)) continue;
      const label = fi === frames.length - 1 || frames.length === 1 ? name : `${fr.fn}·${name}`;
      addValue(name, v, fi, label);
    }
  }

  // grid marks from sets/queues of (r, c) tuples
  for (const it of items) {
    if (it.kind !== "grid") continue;
    const marks: string[] = [];
    for (const fr of frames)
      for (const v of Object.values(fr.loc)) {
        if (v && typeof v === "object" && (v.t === "set" || v.t === "deque") && v.v.every((x) => x && typeof x === "object" && x.t === "tuple" && x.v.length === 2)) {
          for (const x of v.v) marks.push((x as { v: PyVal[] }).v.join(","));
        }
      }
    it.marks = marks;
  }

  // linked structures from the heap
  addLinked(items, heap, nodeRefs, frames.length - 1);

  // call stack
  const stack = frames.map((f) => ({
    fn: f.fn,
    args: Object.entries(f.loc)
      .slice(0, 4)
      .map(([k, v]) => `${k}=${short(fmt(v, step.h, 1))}`)
      .join(", "),
  }));

  return {
    items,
    vars,
    outerVars,
    stack,
    ret: step.e === "return" && step.rv !== undefined ? fmt(step.rv, heap, 1) : undefined,
    ex: step.ex,
    out: step.o,
  };
}

const short = (s: string) => (s.length > 18 ? s.slice(0, 17) + "…" : s);

function buildGraph(key: string, label: string, entries: [PyVal, PyVal][], heap: Heap, frames: Frame[], hint?: { visited?: string; directed?: boolean }): Item {
  const ids = new Set<string>();
  const edges: GEdge[] = [];
  const top = frames[frames.length - 1];
  for (const [k, vals] of entries) {
    const a = fmt(k, heap, 1);
    ids.add(a);
    if (vals && typeof vals === "object" && "v" in vals && Array.isArray(vals.v)) {
      for (const x of vals.v as PyVal[]) {
        let b: string, w: string | undefined;
        if (x && typeof x === "object" && (x.t === "tuple" || x.t === "list") && x.v.length === 2) {
          b = fmt(x.v[0], heap, 1);
          w = fmt(x.v[1], heap, 1);
        } else b = fmt(x, heap, 1);
        ids.add(b);
        edges.push({ a, b, w });
      }
    }
  }
  // visited / queued colouring
  const visited = new Set<string>();
  const queued = new Set<string>();
  for (const fr of frames)
    for (const [n, v] of Object.entries(fr.loc)) {
      if (!v || typeof v !== "object") continue;
      if ((hint?.visited ? n === hint.visited : VISITED_NAMES.test(n)) && (v.t === "set" || v.t === "dict" || v.t === "list")) {
        if (v.t === "list") v.v.forEach((x, i) => (x === true || x === 1 || x === 2) && visited.add(String(i)));
        else if (v.t === "set") v.v.forEach((x) => visited.add(fmt(x, heap, 1)));
        else if (v.t === "dict") v.v.forEach(([x]) => visited.add(fmt(x, heap, 1)));
      }
      if ((v.t === "deque" || QUEUE_NAMES.test(n) || HEAP_NAMES.test(n)) && "v" in v && Array.isArray(v.v)) {
        for (const x of v.v as PyVal[]) {
          if (x && typeof x === "object" && (x.t === "tuple" || x.t === "list")) {
            // (dist, node) or (node, ...): mark any element that is a node id
            for (const y of x.v) if (ids.has(fmt(y, heap, 1))) queued.add(fmt(y, heap, 1));
          } else queued.add(fmt(x, heap, 1));
        }
      }
    }
  const curNames = ["node", "cur", "u", "crs", "course", "n1", "src", "v"];
  let current = "";
  for (const c of curNames) {
    const v = top?.loc[c];
    if (v !== undefined && isPrim(v) && ids.has(fmt(v, heap, 1))) {
      current = fmt(v, heap, 1);
      break;
    }
  }
  // dedupe undirected edges
  const directed = hint?.directed ?? false;
  const seen = new Set<string>();
  const ed = edges.filter((e) => {
    const k = directed ? `${e.a}>${e.b}` : [e.a, e.b].sort().join("~");
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  const nodes: GNode[] = [...ids].sort(natural).map((id) => ({
    id,
    label: id,
    state: id === current ? "current" : visited.has(id) ? "visited" : queued.has(id) ? "queued" : "",
  }));
  return { kind: "graph", key, label, nodes, edges: ed, directed };
}

const natural = (a: string, b: string) => {
  const x = Number(a), y = Number(b);
  if (!isNaN(x) && !isNaN(y)) return x - y;
  return a.localeCompare(b);
};

function addLinked(items: Item[], heap: Heap, refs: { frame: number; name: string; id: string }[], topIdx: number) {
  const ids = Object.keys(heap);
  if (!ids.length) return;
  const kinds = new Map(ids.map((id) => [id, nodeKind(heap[id])]));
  const ptrs: Record<string, string[]> = {};
  const path = new Set<string>();
  for (const r of refs) {
    if (r.name === "self") continue;
    if (r.frame === topIdx) (ptrs[r.id] ??= []).push(r.name);
    else path.add(r.id);
  }
  const refOf = (v: PyVal | undefined) => (v && typeof v === "object" && v.t === "ref" ? v.id : null);

  // ---- linked lists
  const llIds = ids.filter((id) => kinds.get(id) === "ll");
  if (llIds.length) {
    const indeg = new Map<string, number>(llIds.map((id) => [id, 0]));
    for (const id of llIds) {
      const nx = refOf(heap[id].f.next);
      if (nx && indeg.has(nx)) indeg.set(nx, indeg.get(nx)! + 1);
    }
    let heads = llIds.filter((id) => indeg.get(id) === 0);
    const covered = new Set<string>();
    const chains: { nodes: { id: string; v: string }[]; cycleTo: number }[] = [];
    const walk = (h: string) => {
      const nodes: { id: string; v: string }[] = [];
      const pos = new Map<string, number>();
      let cur: string | null = h;
      let cycleTo = -1;
      while (cur && heap[cur] && nodes.length < 60) {
        if (pos.has(cur)) {
          cycleTo = pos.get(cur)!;
          break;
        }
        if (covered.has(cur) && nodes.length) break;
        pos.set(cur, nodes.length);
        covered.add(cur);
        const o: { cls: string; f: Record<string, PyVal> } = heap[cur];
        const label = "key" in o.f && "val" in o.f ? `${fmt(o.f.key, heap, 9)}:${fmt(o.f.val, heap, 9)}` : fmt(o.f.val, heap, 9);
        nodes.push({ id: cur, v: label });
        cur = refOf(o.f.next);
      }
      chains.push({ nodes, cycleTo });
    };
    heads.forEach(walk);
    // pure cycles have no head
    heads = llIds.filter((id) => !covered.has(id));
    while (heads.length) {
      walk(heads[0]);
      heads = llIds.filter((id) => !covered.has(id));
    }
    items.unshift({ kind: "llist", key: "__ll", chains, ptrs });
  }

  // ---- trees and tries
  for (const kind of ["tree", "trie"] as const) {
    const tIds = ids.filter((id) => kinds.get(id) === kind);
    if (!tIds.length) continue;
    const kids = (id: string): [string, string | null][] => {
      const o = heap[id];
      if (kind === "tree") return [["L", refOf(o.f.left)], ["R", refOf(o.f.right)]];
      const ch = o.f.children;
      if (ch && typeof ch === "object" && ch.t === "dict") return ch.v.map(([k, x]) => [fmt(k, heap, 0), refOf(x)]);
      if (ch && typeof ch === "object" && ch.t === "list") return ch.v.map((x, i) => [String.fromCharCode(97 + i), refOf(x)]).filter(([, r]) => r) as [string, string | null][];
      return [];
    };
    const indeg = new Map(tIds.map((id) => [id, 0]));
    for (const id of tIds) for (const [, c] of kids(id)) if (c && indeg.has(c)) indeg.set(c, indeg.get(c)! + 1);
    const roots = tIds.filter((id) => indeg.get(id) === 0);
    const nodes: TNode[] = [];
    const edges: [string, string][] = [];
    let xCursor = 0;
    const placed = new Set<string>();
    const layout = (id: string, depth: number, edge?: string): number => {
      placed.add(id);
      const o = heap[id];
      const ch = kids(id);
      let x: number;
      if (kind === "tree") {
        const [, l] = ch[0];
        const [, r] = ch[1];
        let lx: number | null = null;
        if (l && heap[l] && !placed.has(l)) {
          lx = layout(l, depth + 1, "L");
          edges.push([id, l]);
        }
        x = xCursor++;
        if (lx === null && !(r && heap[r])) x = x; // leaf
        if (r && heap[r] && !placed.has(r)) {
          layout(r, depth + 1, "R");
          edges.push([id, r]);
        }
      } else {
        const xs: number[] = [];
        for (const [k, c] of ch)
          if (c && heap[c] && !placed.has(c)) {
            xs.push(layout(c, depth + 1, k));
            edges.push([id, c]);
          }
        x = xs.length ? (xs[0] + xs[xs.length - 1]) / 2 : xCursor++;
      }
      const end = kind === "trie" ? Object.entries(o.f).some(([k, v]) => /end|word|leaf|terminal/i.test(k) && (v === true || (typeof v === "string" && v.length > 0))) : false;
      const v = kind === "tree" ? fmt(o.f.val, heap, 9) : edge ?? "•";
      nodes.push({ id, v, x, y: depth, end, edge });
      return x;
    };
    for (const r of roots) {
      if (nodes.length > 80) break;
      layout(r, 0);
      xCursor += 0.6;
    }
    items.unshift({ kind: "tree", key: "__" + kind, nodes, edges, ptrs, path: [...path], trie: kind === "trie" });
  }

  // ---- graph nodes (Clone Graph)
  const gIds = ids.filter((id) => kinds.get(id) === "gnode");
  if (gIds.length) {
    const nodes: GNode[] = gIds.map((id) => ({
      id,
      label: fmt(heap[id].f.val, heap, 9) + (ptrs[id] ? "" : ""),
      state: ptrs[id] ? "current" : "",
    }));
    const edges: GEdge[] = [];
    const seen = new Set<string>();
    for (const id of gIds) {
      const nb = heap[id].f.neighbors;
      if (nb && typeof nb === "object" && nb.t === "list")
        for (const x of nb.v) {
          const b = refOf(x);
          if (!b) continue;
          const k = [id, b].sort().join("~");
          if (seen.has(k)) continue;
          seen.add(k);
          edges.push({ a: id, b });
        }
    }
    items.unshift({ kind: "graph", key: "__gnode", label: "graph nodes", nodes, edges, directed: false });
  }
}
