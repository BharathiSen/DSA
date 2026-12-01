import { motion, AnimatePresence } from "framer-motion";
import type { Item, Scene, GNode, GEdge } from "./scene";

const PTR_COLORS = ["#22d3ee", "#f472b6", "#a3e635", "#fbbf24", "#c084fc", "#fb7185", "#34d399"];
const colorOf = (name: string) => {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return PTR_COLORS[h % PTR_COLORS.length];
};

export function SceneView({ scene }: { scene: Scene }) {
  return (
    <div className="scene">
      {scene.items.length === 0 && scene.vars.length === 0 && <div className="muted small">Press ▶ or → to start stepping.</div>}
      {scene.items.map((it) => (
        <ItemView key={it.key} it={it} />
      ))}
      {scene.vars.length > 0 && (
        <div className="viz-block">
          <div className="viz-label">variables</div>
          <div className="chips">
            {scene.vars.map((v) => (
              <span key={v.name} className={"chip" + (v.changed ? " changed" : "")}>
                <b>{v.name}</b> = {v.v}
              </span>
            ))}
          </div>
        </div>
      )}
      {scene.outerVars.length > 0 && (
        <div className="viz-block dim">
          <div className="viz-label">outer scope</div>
          <div className="chips">
            {scene.outerVars.map((v) => (
              <span key={v.name} className={"chip small" + (v.changed ? " changed" : "")}>
                <b>{v.name}</b> = {v.v}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function ItemView({ it }: { it: Item }) {
  switch (it.kind) {
    case "array":
      return <ArrayView it={it} />;
    case "grid":
      return <GridView it={it} />;
    case "map":
      return (
        <div className="viz-block">
          <div className="viz-label">
            {it.label} <span className="muted">{it.cls !== "dict" ? it.cls : "dict"} · {it.entries.length}</span>
          </div>
          <div className="map">
            <AnimatePresence initial={false}>
              {it.entries.length === 0 && <span className="muted small">{"{ }"} empty</span>}
              {it.entries.map((e) => (
                <motion.div key={e.k} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0, scale: 0.6 }} className={"kv" + (e.changed ? " changed" : "") + (e.hot ? " hot" : "")}>
                  <span className="k">{e.k}</span>
                  <span className="v">{e.v}</span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      );
    case "set":
      return (
        <div className="viz-block">
          <div className="viz-label">
            {it.label} <span className="muted">set · {it.items.length}</span>
          </div>
          <div className="chips">
            {it.items.length === 0 && <span className="muted small">set() empty</span>}
            <AnimatePresence initial={false}>
              {it.items.map((x) => (
                <motion.span key={x.v} initial={{ scale: 0.5 }} animate={{ scale: 1 }} exit={{ scale: 0, opacity: 0 }} className={"chip set" + (x.changed ? " changed" : "")}>
                  {x.v}
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
        </div>
      );
    case "heap":
      return <HeapView it={it} />;
    case "intervals":
      return <IntervalsView it={it} />;
    case "bits":
      return <BitsView it={it} />;
    case "llist":
      return <LinkedListView it={it} />;
    case "tree":
      return <TreeView it={it} />;
    case "graph":
      return <GraphView label={it.label} nodes={it.nodes} edges={it.edges} directed={it.directed} />;
    case "object":
      return null;
  }
}

function ArrayView({ it }: { it: Extract<Item, { kind: "array" }> }) {
  if (it.sub === "stack") {
    return (
      <div className="viz-block">
        <div className="viz-label">
          {it.label} <span className="muted">stack · top ↑</span>
        </div>
        <div className="stack">
          <AnimatePresence initial={false}>
            {[...it.cells].reverse().map((c, ri) => {
              const i = it.cells.length - 1 - ri;
              return (
                <motion.div key={i} initial={{ y: -24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ x: 40, opacity: 0 }} className={"cell" + (c.changed ? " changed" : "") + (ri === 0 ? " top" : "")}>
                  {c.v}
                </motion.div>
              );
            })}
          </AnimatePresence>
          {it.cells.length === 0 && <div className="muted small">empty</div>}
          <div className="stack-base" />
        </div>
      </div>
    );
  }
  const ptrsAt = new Map<number, string[]>();
  for (const p of it.ptrs) ptrsAt.set(p.idx, [...(ptrsAt.get(p.idx) ?? []), p.name]);
  const slots = Math.max(it.cells.length, ...it.ptrs.map((p) => p.idx + 1), 0);
  return (
    <div className="viz-block">
      <div className="viz-label">
        {it.label} <span className="muted">{it.sub === "queue" ? "queue · front ←" : it.sub === "str" ? `str · len ${it.n}` : `len ${it.n}`}</span>
      </div>
      <div className="arr-wrap">
        <div className="arr">
          {Array.from({ length: slots }, (_, i) => {
            const c = it.cells[i];
            const inWin = it.win && i >= it.win[0] && i <= it.win[1];
            const ps = ptrsAt.get(i) ?? [];
            return (
              <div className="slot" key={i}>
                {c ? (
                  <div className={"cell" + (c.changed ? " changed" : "") + (inWin ? " win" : "") + (ps.length ? " pointed" : "")} style={ps.length ? { borderColor: colorOf(ps[0]) } : undefined}>
                    {c.v === "" ? "␣" : c.v}
                  </div>
                ) : (
                  <div className="cell ghost">·</div>
                )}
                <div className="idx">{i}</div>
                <div className="ptrs">
                  {ps.map((p) => (
                    <div key={p} className="ptr" style={{ color: colorOf(p) }}>
                      ▲<span>{p}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
          {slots === 0 && <span className="muted small">[ ] empty</span>}
        </div>
        {it.ptrs.some((p) => p.idx === -1) && (
          <div className="muted small">
            {it.ptrs.filter((p) => p.idx === -1).map((p) => p.name).join(", ")} = -1
          </div>
        )}
      </div>
    </div>
  );
}

function GridView({ it }: { it: Extract<Item, { kind: "grid" }> }) {
  const marks = new Set(it.marks);
  const cols = Math.max(0, ...it.rows.map((r) => r.length));
  // colour-code cells only for real grids (islands, oranges, boards), not for DP tables or pair lists
  const toned = /grid|board|rooms|heights/i.test(it.label);
  return (
    <div className="viz-block">
      <div className="viz-label">
        {it.label} <span className="muted">{it.rows.length}×{cols}</span>
      </div>
      <div className="grid-wrap">
        <table className="grid">
          <thead>
            <tr>
              <th />
              {Array.from({ length: cols }, (_, c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {it.rows.map((row, r) => (
              <tr key={r}>
                <th>{r}</th>
                {row.map((c, ci) => {
                  const cur = it.cur && it.cur[0] === r && it.cur[1] === ci;
                  return (
                    <td key={ci} className={(c.changed ? "changed " : "") + (cur ? "cur " : "") + (marks.has(`${r},${ci}`) ? "mark " : "") + gridTone(c.v, toned)}>
                      {c.v}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const gridTone = (v: string, toned: boolean) => {
  if (!toned) return "";
  if (v === "1" || v === "True" || v === "'1'" || v === "O" || v === "'O'") return "on";
  if (v === "2") return "two";
  if (v === "'X'" || v === "X") return "x";
  return "";
};

function HeapView({ it }: { it: Extract<Item, { kind: "heap" }> }) {
  const n = it.cells.length;
  const depth = Math.max(1, Math.ceil(Math.log2(n + 1)));
  const W = Math.max(220, Math.pow(2, depth - 1) * 46);
  const pos = (i: number) => {
    const d = Math.floor(Math.log2(i + 1));
    const first = Math.pow(2, d) - 1;
    const count = Math.pow(2, d);
    return { x: ((i - first + 0.5) / count) * W, y: 22 + d * 52 };
  };
  return (
    <div className="viz-block">
      <div className="viz-label">
        {it.label} <span className="muted">{it.max ? "max-heap (negated)" : "min-heap"} · root = {it.max ? "largest" : "smallest"}</span>
      </div>
      <div className="row-wrap">
        <svg width={W} height={depth * 52 + 10} className="svgviz">
          {it.cells.map((_, i) => {
            if (i === 0) return null;
            const a = pos(Math.floor((i - 1) / 2)), b = pos(i);
            return <line key={"e" + i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="edge" />;
          })}
          {it.cells.map((c, i) => {
            const p = pos(i);
            return (
              <g key={i} transform={`translate(${p.x},${p.y})`}>
                <circle r={17} className={"node" + (c.changed ? " changed" : "") + (i === 0 ? " root" : "")} />
                <text textAnchor="middle" dy="4" className="ntext">
                  {c.v.length > 7 ? c.v.slice(0, 6) + "…" : c.v}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="arr">
          {it.cells.map((c, i) => (
            <div className="slot" key={i}>
              <div className={"cell" + (c.changed ? " changed" : "")}>{c.v}</div>
              <div className="idx">{i}</div>
            </div>
          ))}
          {n === 0 && <span className="muted small">empty heap</span>}
        </div>
      </div>
    </div>
  );
}

function IntervalsView({ it }: { it: Extract<Item, { kind: "intervals" }> }) {
  const lo = Math.min(0, ...it.ivs.map((x) => x.s));
  const hi = Math.max(1, ...it.ivs.map((x) => x.e));
  const W = 420;
  const sx = (v: number) => ((v - lo) / (hi - lo || 1)) * (W - 30) + 15;
  return (
    <div className="viz-block">
      <div className="viz-label">
        {it.label} <span className="muted">intervals · {it.ivs.length}</span>
      </div>
      <svg width={W} height={it.ivs.length * 22 + 28} className="svgviz">
        <line x1={15} x2={W - 15} y1={it.ivs.length * 22 + 8} y2={it.ivs.length * 22 + 8} className="axis" />
        {Array.from({ length: Math.min(hi - lo, 24) + 1 }, (_, k) => {
          const v = lo + Math.round((k * (hi - lo)) / Math.min(hi - lo, 24));
          return (
            <text key={k} x={sx(v)} y={it.ivs.length * 22 + 22} textAnchor="middle" className="tick">
              {v}
            </text>
          );
        })}
        {it.ivs.map((iv, i) => (
          <g key={i}>
            <rect x={sx(iv.s)} y={i * 22 + 2} width={Math.max(4, sx(iv.e) - sx(iv.s))} height={16} rx={5} className={"ivbar" + (iv.changed ? " changed" : "")} />
            <text x={sx(iv.s) + 4} y={i * 22 + 14} className="ivtext">
              [{iv.s},{iv.e}]
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function BitsView({ it }: { it: Extract<Item, { kind: "bits" }> }) {
  const w = it.width;
  const v = it.value < 0 ? (it.value >>> 0) : it.value;
  const bits = Array.from({ length: w }, (_, k) => (Math.floor(v / Math.pow(2, w - 1 - k)) % 2 === 1 ? 1 : 0));
  return (
    <div className="viz-block">
      <div className="viz-label">
        {it.label} = {it.value} <span className="muted">binary</span>
      </div>
      <div className="bits">
        {bits.map((b, k) => (
          <div key={k} className={"bit" + (b ? " on" : "") + (it.changed ? " pulse" : "")}>
            {b}
            <span>{w - 1 - k}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function LinkedListView({ it }: { it: Extract<Item, { kind: "llist" }> }) {
  return (
    <div className="viz-block">
      <div className="viz-label">linked list nodes</div>
      {it.chains.map((ch, ci) => (
        <div className="ll-chain" key={ci}>
          {ch.nodes.map((n, i) => (
            <div className="ll-item" key={n.id}>
              <div className="ll-ptrs">
                {(it.ptrs[n.id] ?? []).map((p) => (
                  <span key={p} className="ptr-tag" style={{ background: colorOf(p) }}>
                    {p}
                  </span>
                ))}
              </div>
              <div className={"ll-node" + ((it.ptrs[n.id] ?? []).length ? " pointed" : "")}>{n.v}</div>
              {i < ch.nodes.length - 1 ? <span className="ll-arrow">→</span> : ch.cycleTo >= 0 ? <span className="ll-arrow cyc">↩ #{ch.cycleTo}</span> : <span className="ll-null">→ None</span>}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function TreeView({ it }: { it: Extract<Item, { kind: "tree" }> }) {
  const maxX = Math.max(0, ...it.nodes.map((n) => n.x));
  const maxY = Math.max(0, ...it.nodes.map((n) => n.y));
  const SX = it.trie ? 40 : 46, SY = 58;
  const W = (maxX + 1) * SX + 30, H = (maxY + 1) * SY + 20;
  const byId = new Map(it.nodes.map((n) => [n.id, n]));
  const P = (n: { x: number; y: number }) => ({ x: n.x * SX + 30, y: n.y * SY + 24 });
  const path = new Set(it.path);
  return (
    <div className="viz-block">
      <div className="viz-label">{it.trie ? "trie" : "tree"}</div>
      <div className="row-wrap">
        <svg width={W} height={H + 16} className="svgviz">
          {it.edges.map(([a, b]) => {
            const A = byId.get(a), B = byId.get(b);
            if (!A || !B) return null;
            const p = P(A), q = P(B);
            return <line key={a + b} x1={p.x} y1={p.y} x2={q.x} y2={q.y} className={"edge" + (path.has(b) && (path.has(a) || it.ptrs[a]) ? " hot" : "")} />;
          })}
          {it.nodes.map((n) => {
            const p = P(n);
            const ptr = it.ptrs[n.id];
            return (
              <motion.g key={n.id} initial={false} animate={{ x: p.x, y: p.y }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
                <circle r={16} className={"node" + (ptr ? " cur" : path.has(n.id) ? " path" : "") + (n.end ? " end" : "")} />
                <text textAnchor="middle" dy="4" className="ntext">
                  {n.v}
                </text>
                {ptr && (
                  <text textAnchor="middle" y={-22} className="ptext" fill={colorOf(ptr[0])}>
                    {ptr.join(",")}
                  </text>
                )}
              </motion.g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export function GraphView({ label, nodes, edges, directed }: { label: string; nodes: GNode[]; edges: GEdge[]; directed: boolean }) {
  // components laid out on circles side by side
  const adj = new Map<string, string[]>(nodes.map((n) => [n.id, []]));
  for (const e of edges) {
    adj.get(e.a)?.push(e.b);
    adj.get(e.b)?.push(e.a);
  }
  const comp = new Map<string, number>();
  let c = 0;
  for (const n of nodes) {
    if (comp.has(n.id)) continue;
    const st = [n.id];
    comp.set(n.id, c);
    while (st.length) {
      const x = st.pop()!;
      for (const y of adj.get(x) ?? []) if (!comp.has(y)) {
        comp.set(y, c);
        st.push(y);
      }
    }
    c++;
  }
  const groups: string[][] = Array.from({ length: c }, () => []);
  nodes.forEach((n) => groups[comp.get(n.id)!].push(n.id));
  const pos = new Map<string, { x: number; y: number }>();
  let ox = 0;
  const H = 200;
  for (const g of groups) {
    const R = g.length === 1 ? 0 : Math.min(80, 22 + g.length * 9);
    const cx = ox + R + 24;
    g.forEach((id, i) => {
      const a = (2 * Math.PI * i) / g.length - Math.PI / 2;
      pos.set(id, { x: cx + R * Math.cos(a), y: H / 2 + R * Math.sin(a) });
    });
    ox = cx + R + 24;
  }
  const W = Math.max(200, ox);
  const st = new Map(nodes.map((n) => [n.id, n]));
  return (
    <div className="viz-block">
      <div className="viz-label">
        {label} <span className="muted">graph · {nodes.length} nodes</span>
        <span className="legend">
          <i className="lg current" />
          current <i className="lg visited" />
          visited <i className="lg queued" />
          queued
        </span>
      </div>
      <div className="row-wrap">
        <svg width={W} height={H} className="svgviz">
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className="arrowhead" />
            </marker>
          </defs>
          {edges.map((e, i) => {
            const a = pos.get(e.a), b = pos.get(e.b);
            if (!a || !b) return null;
            return (
              <g key={i}>
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="edge" markerEnd={directed ? "url(#arrow)" : undefined} />
                {e.w !== undefined && (
                  <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 4} className="wtext" textAnchor="middle">
                    {e.w}
                  </text>
                )}
              </g>
            );
          })}
          {nodes.map((n) => {
            const p = pos.get(n.id)!;
            return (
              <g key={n.id} transform={`translate(${p.x},${p.y})`}>
                <circle r={16} className={"node " + (st.get(n.id)?.state ?? "")} />
                <text textAnchor="middle" dy="4" className="ntext">
                  {n.label.length > 5 ? n.label.slice(0, 5) : n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
