import { useEffect, useMemo, useState } from "react";
import type { Problem } from "../data/types";
import { DEFAULT_SIZES } from "../data/race";
import { countSteps, runTests } from "../engine/runner";
import { useTrace } from "../engine/useTrace";
import type { TestRow } from "../engine/types";
import { CodeView } from "./CodeView";
import { diffMarks } from "./lineDiff";
import { fmt } from "./scene";

type Win = () => void;

/* ───────────────────────── Edge-Case Hunter ───────────────────────── */
export function EdgeHunter({ p, onWin }: { p: Problem; onWin: Win }) {
  const [bug, setBug] = useState(0);
  const [input, setInput] = useState(p.call);
  const [res, setRes] = useState<TestRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [tries, setTries] = useState(0);
  const [won, setWon] = useState(false);
  const [hint, setHint] = useState("");
  const w = p.whatIf[bug];
  const buggy = useMemo(() => (w ? p.code.replace(w.find, w.repl) : p.code), [p.code, w]);
  const marks = useMemo(() => diffMarks(p.code, buggy).marks, [p.code, buggy]);

  useEffect(() => {
    setInput(p.call);
    setRes(null);
    setTries(0);
    setWon(false);
    setHint("");
  }, [bug, p.call]);

  if (!w) return <div className="muted">No buggy versions for this problem.</div>;

  const fire = async () => {
    setBusy(true);
    try {
      const r = await runTests({ ref: p.code, code: buggy, calls: [input], setup: p.setup, cmp: p.cmp, max: 100000 });
      const row = r.tests[0];
      setRes(row);
      if (row.refOk !== false && !row.pass) {
        if (!won) onWin();
        setWon(true);
      } else setTries((t) => t + 1);
    } catch (e) {
      setRes({ call: input, refOk: false, expected: String((e as Error).message), got: "", pass: true, refSteps: 0, steps: 0 });
    }
    setBusy(false);
  };
  const reveal = async () => {
    setHint("Searching…");
    const r = await runTests({ ref: p.code, code: buggy, calls: [p.call, ...(p.tests ?? [])], setup: p.setup, cmp: p.cmp, max: 100000 });
    const f = r.tests.find((t) => !t.pass && t.refOk !== false);
    if (f) {
      setInput(f.call);
      setHint("Here's an input that breaks it — run it and study why.");
    } else setHint("None of the test inputs break this version — this mutation is actually harmless (still correct). That's a lesson too: not every change is a bug!");
  };

  return (
    <div className="game">
      <div className="game-head">
        <h3>🎯 Edge-Case Hunter</h3>
        <p className="muted">
          This version has a planted bug (highlighted lines). Your job: type an <b>input</b> that makes it give a different answer than the correct solution. "What inputs break this?" is a guaranteed interview question.
        </p>
      </div>
      <div className="row gap">
        <span className="kicker">bug {bug + 1} / {p.whatIf.length}</span>
        <span className="tag" style={{ color: "var(--pink)", borderColor: "var(--pink)" }}>{w.q}</span>
        {p.whatIf.length > 1 && <button className="btn sm" onClick={() => setBug((bug + 1) % p.whatIf.length)}>Next bug →</button>}
      </div>
      <CodeView code={buggy} marks={marks} hideHits />
      <div className="row gap">
        <span className="kicker">your input</span>
        <input type="text" className="mono grow" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && fire()} style={{ minWidth: 260 }} />
        <button className="btn primary" onClick={fire} disabled={busy}>{busy ? "Running…" : "🔥 Fire"}</button>
        {tries >= 2 && !won && <button className="btn sm" onClick={reveal}>💡 Show a breaking input</button>}
      </div>
      <p className="muted small">Edit the call — change the list, the target, make it empty, add duplicates or negatives. Same function name as the problem.</p>
      {hint && <div className="callout amber">{hint}</div>}
      {res && res.refOk === false && <div className="verdict info"><div className="vhead">🚫 That input crashes the correct solution too ({res.expected}) — it isn't a valid input for this problem.</div></div>}
      {res && res.refOk !== false && res.pass && (
        <div className="verdict info">
          <div className="vhead">🛡️ Both versions agree: <code>{res.expected}</code>. The bug survived — think about which case that line handles.</div>
        </div>
      )}
      {res && res.refOk !== false && !res.pass && (
        <div className="verdict ok">
          <div className="vhead">💥 Broken! Correct: <code>{res.expected}</code> · buggy: <code>{res.got}</code></div>
          <div><b>Why:</b> {w.why}</div>
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── Dry-run table ───────────────────────── */
const norm = (s: string) => s.replace(/\s+/g, "").replace(/"/g, "'").replace(/^\((.*),\)$/, "($1)").toLowerCase();

export function DryRun({ p, onWin }: { p: Problem; onWin: Win }) {
  const { trace, loading, error } = useTrace(p.code, p.call, p.setup);
  const [win, setWin] = useState(0);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [shown, setShown] = useState(false);

  const table = useMemo(() => {
    if (!trace) return null;
    const st = trace.steps;
    // rows: "after line L runs" in the outermost user function (falls back to any frame)
    let idx = st.map((_, i) => i).filter((i) => st[i].e === "line" && st[i].fr.length === 1 && st[i + 1] && st[i + 1].fr.length === 1);
    if (idx.length < 4) idx = st.map((_, i) => i).filter((i) => st[i].e === "line" && st[i + 1] && st[i + 1].fr.length === st[i].fr.length);
    const total = Math.max(1, Math.ceil(idx.length / 8));
    const page = win % total;
    const chosen = idx.slice(page * 8, page * 8 + 8);
    if (chosen.length < 2) return null;
    const after = (i: number) => {
      const s = st[i + 1];
      const f = s.fr[s.fr.length - 1];
      const out: Record<string, string> = {};
      for (const [k, v] of Object.entries(f.loc)) {
        const t = fmt(v, s.h, 1);
        if (t.length <= 24 && !t.startsWith("ƒ") && !/^[A-Z]\w*\(/.test(t)) out[k] = t;
      }
      return out;
    };
    const states = chosen.map(after);
    const names = new Set<string>();
    states.forEach((s) => Object.keys(s).forEach((k) => names.add(k)));
    const changing = [...names].filter((k) => new Set(states.map((s) => s[k] ?? "—")).size > 1);
    const scalar = (k: string) => states.every((s) => !s[k] || !/^[[{(]/.test(s[k]));
    const cols = [...changing.filter(scalar), ...changing.filter((k) => !scalar(k))].slice(0, 4);
    if (!cols.length) return null;
    const lines = p.code.split("\n");
    return { total, page, cols, rows: chosen.map((i, r) => ({ ln: st[i].ln, src: lines[st[i].ln - 1]?.trim() ?? "", vals: states[r] })) };
  }, [trace, win, p.code]);

  useEffect(() => {
    setVals({});
    setChecked(false);
    setShown(false);
  }, [table]);

  if (loading) return <div className="muted">Running the code…</div>;
  if (error) return <div className="errbox">{error}</div>;
  if (!table) return <div className="muted">This run is too short for a dry-run table — try another problem.</div>;

  const key = (r: number, c: string) => `${r}:${c}`;
  const ok = (r: number, c: string) => norm(vals[key(r, c)] ?? "") === norm(table.rows[r].vals[c] ?? "—");
  const check = () => {
    setChecked(true);
    const all = table.rows.slice(1).every((_, i) => table.cols.every((c) => ok(i + 1, c)));
    if (all) onWin();
  };
  const correct = checked ? table.rows.slice(1).reduce((a, _, i) => a + table.cols.filter((c) => ok(i + 1, c)).length, 0) : 0;
  const cells = (table.rows.length - 1) * table.cols.length;

  return (
    <div className="game">
      <div className="game-head">
        <h3>📝 Dry-Run Table</h3>
        <p className="muted">
          The whiteboard classic. Input: <code>{p.call}</code>. Fill in each variable's value <b>after</b> the line runs (use "—" if it doesn't exist yet). Row 1 is done for you.
        </p>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table className="tbl dry">
          <thead>
            <tr>
              <th>#</th>
              <th>after line…</th>
              {table.cols.map((c) => <th key={c} className="mono">{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, r) => (
              <tr key={r}>
                <td className="mono muted">{r + 1}</td>
                <td className="mono small"><span className="muted">L{row.ln}</span> {row.src}</td>
                {table.cols.map((c) => {
                  const truth = row.vals[c] ?? "—";
                  if (r === 0 || shown) return <td key={c} className="mono small" style={{ color: r === 0 ? "var(--muted)" : "var(--lime)" }}>{truth}</td>;
                  const k = key(r, c);
                  return (
                    <td key={c}>
                      <input type="text" className={"mono dryin" + (checked ? (ok(r, c) ? " good" : " bad") : "")} value={vals[k] ?? ""} onChange={(e) => { setVals({ ...vals, [k]: e.target.value }); setChecked(false); }} placeholder="?" />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="row gap">
        <button className="btn primary" onClick={check}>✓ Check</button>
        <button className="btn" onClick={() => setShown(!shown)}>{shown ? "Hide answers" : "👀 Reveal"}</button>
        {table.total > 1 && <button className="btn" onClick={() => setWin(win + 1)}>Next 8 steps → ({table.page + 1}/{table.total})</button>}
        {checked && <span className={correct === cells ? "ok-text" : "bad-text"}>{correct}/{cells} correct{correct === cells ? " — perfect dry run! 🎉" : ""}</span>}
      </div>
      <p className="muted small">Lists as <code>[1, 2]</code>, dicts as <code>{"{2: 0}"}</code>, strings without quotes for single values. Spacing doesn't matter.</p>
    </div>
  );
}

/* ───────────────────────── Complexity Race ───────────────────────── */
const COMMON = ["O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n²)", "O(n³)", "O(2ⁿ)"];
const optimalRow = (p: Problem) => p.approaches.find((a) => a[0].includes("✔")) ?? p.approaches[p.approaches.length - 1];
const pickOptions = (correct: string, seed: number) => {
  const others = COMMON.filter((x) => x !== correct);
  const picks = [...others].sort((a, b) => ((a.length * 7 + seed) % 5) - ((b.length * 7 + seed) % 5)).slice(0, 3);
  return [correct, ...picks].sort((a, b) => COMMON.indexOf(a) - COMMON.indexOf(b));
};

interface Series {
  name: string;
  color: string;
  pts: { n: number; c: number; capped: boolean }[];
}

export function ComplexityRace({ p, onWin }: { p: Problem; onWin: Win }) {
  const opt = optimalRow(p);
  const brute = p.approaches[0];
  const tOpts = useMemo(() => pickOptions(opt[2], p.order), [opt, p.order]);
  const sCorrect = opt[3].replace(/ \(.*\)$/, "").replace(/ extra$/, "");
  const sOpts = useMemo(() => pickOptions(sCorrect, p.order + 3), [sCorrect, p.order]);
  const [tPick, setTPick] = useState<string | null>(null);
  const [sPick, setSPick] = useState<string | null>(null);
  const [series, setSeries] = useState<Series[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const sizes = p.sizes ?? DEFAULT_SIZES;
  const LIMIT = 300000;

  const tRight = tPick === opt[2];
  const sRight = sPick === sCorrect;
  useEffect(() => {
    if (tPick && sPick && tRight && sRight) onWin();
  }, [tPick, sPick]); // eslint-disable-line react-hooks/exhaustive-deps

  const race = async () => {
    if (!p.gen) return;
    setBusy(true);
    setErr("");
    try {
      const out: Series[] = [];
      const runs: [string, string, string][] = [["optimal", p.code, "#22d3ee"]];
      if (p.brute) runs.push(["brute force", p.brute, "#f472b6"]);
      for (const [name, code, color] of runs) {
        const pts: Series["pts"] = [];
        let capped = false;
        for (const n of sizes) {
          if (capped) {
            pts.push({ n, c: LIMIT, capped: true });
            continue;
          }
          const r = await countSteps({ code, call: p.gen.replaceAll("{n}", String(n)), setup: p.setup, max: LIMIT });
          capped = !!r.limit;
          pts.push({ n, c: r.limit ? LIMIT : r.count, capped: !!r.limit });
          if (!r.ok && !r.limit) throw new Error(r.error ?? "run failed");
        }
        out.push({ name, color, pts });
        setSeries([...out]);
      }
    } catch (e) {
      setErr(String((e as Error).message));
    }
    setBusy(false);
  };

  return (
    <div className="game">
      <div className="game-head">
        <h3>🏁 Complexity Race</h3>
        <p className="muted">Call the complexity of the optimal solution before you see it. Then race it against the brute force on growing inputs.</p>
      </div>
      <div className="grid2">
        <div className="card">
          <div className="q" style={{ fontWeight: 600 }}>⏱️ Time complexity of the optimal solution?</div>
          <div className="row gap" style={{ marginTop: 8 }}>
            {tOpts.map((o) => (
              <button key={o} className={"opt mono" + (tPick ? (o === opt[2] ? " right" : o === tPick ? " wrong" : "") : "")} onClick={() => !tPick && setTPick(o)}>{o}</button>
            ))}
          </div>
          <div className="q" style={{ fontWeight: 600, marginTop: 14 }}>🧠 Extra space?</div>
          <div className="row gap" style={{ marginTop: 8 }}>
            {sOpts.map((o) => (
              <button key={o} className={"opt mono" + (sPick ? (o === sCorrect ? " right" : o === sPick ? " wrong" : "") : "")} onClick={() => !sPick && setSPick(o)}>{o}</button>
            ))}
          </div>
          {tPick && sPick && (
            <div className="callout" style={{ marginTop: 12 }}>
              Optimal: <b className="mono">{opt[2]}</b> time, <b className="mono">{opt[3]}</b> space — {opt[1]}.
              <br />
              Brute force ({brute[0]}): <span className="mono">{brute[2]}</span> time — {brute[1]}.
            </div>
          )}
        </div>
        <div className="card">
          {!p.gen ? (
            <p className="muted">No race for this one — its input size is fixed (e.g. a 9×9 board) or a single number, so there's no curve to draw. The guess still counts!</p>
          ) : (
            <>
              <div className="row gap">
                <b className="grow">Lines executed as n grows</b>
                <button className="btn sm primary" onClick={race} disabled={busy}>{busy ? "Racing…" : series ? "↺ Re-run" : "🏁 Start race"}</button>
              </div>
              <p className="muted small" style={{ margin: "6px 0" }}>
                n = {sizes.join(", ")} · {p.brute ? "brute force vs optimal" : "optimal only (for this problem the search itself is the brute force)"} · built-ins like sorted() count as one line · capped at {LIMIT.toLocaleString()}.
              </p>
              {err && <div className="errbox">{err}</div>}
              {series && <RaceChart series={series} sizes={sizes} />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function RaceChart({ series, sizes }: { series: Series[]; sizes: number[] }) {
  const W = 420, H = 200, PL = 46, PB = 26;
  const maxC = Math.max(10, ...series.flatMap((s) => s.pts.map((x) => x.c)));
  const ly = (c: number) => H - PB - (Math.log10(Math.max(1, c)) / Math.log10(maxC)) * (H - PB - 10);
  const lx = (i: number) => PL + (i / Math.max(1, sizes.length - 1)) * (W - PL - 14);
  const ticks = [1, 10, 100, 1000, 10000, 100000, 1000000].filter((t) => t <= maxC * 1.01);
  return (
    <div>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} className="svgviz">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PL} x2={W - 10} y1={ly(t)} y2={ly(t)} className="axis" strokeDasharray="2 4" />
            <text x={PL - 6} y={ly(t) + 3} textAnchor="end" className="tick">{t >= 1000 ? t / 1000 + "k" : t}</text>
          </g>
        ))}
        {sizes.map((n, i) => <text key={n} x={lx(i)} y={H - 8} textAnchor="middle" className="tick">n={n}</text>)}
        {series.map((s) => (
          <g key={s.name}>
            <polyline fill="none" stroke={s.color} strokeWidth={2.5} points={s.pts.map((p, i) => `${lx(i)},${ly(p.c)}`).join(" ")} />
            {s.pts.map((p, i) => <circle key={i} cx={lx(i)} cy={ly(p.c)} r={4} fill={p.capped ? "#fb7185" : s.color} />)}
          </g>
        ))}
      </svg>
      <table className="tbl" style={{ marginTop: 6 }}>
        <thead>
          <tr>
            <th></th>
            {sizes.map((n) => <th key={n}>n={n}</th>)}
          </tr>
        </thead>
        <tbody>
          {series.map((s) => (
            <tr key={s.name}>
              <td style={{ color: s.color, fontWeight: 600 }}>{s.name}</td>
              {s.pts.map((p, i) => <td key={i} className="mono small">{p.capped ? "≥300k 🔥" : p.c.toLocaleString()}</td>)}
            </tr>
          ))}
          {series.length === 2 && (
            <tr>
              <td className="muted">brute ÷ optimal</td>
              {series[0].pts.map((p, i) => <td key={i} className="mono small" style={{ color: "var(--amber)" }}>×{(series[1].pts[i].c / Math.max(1, p.c)).toFixed(1)}</td>)}
            </tr>
          )}
        </tbody>
      </table>
      <p className="muted small">Log scale: a straight line going up = polynomial growth; a line that bends upward = exponential. Doubling n: O(n) doubles the count, O(n²) quadruples it.</p>
    </div>
  );
}
