// Offline "coding agent": brainstorm, optimize, generate tests and debug — no API key, no server.
// It reasons from the problem's own data (pattern, approaches, known bugs, input generators)
// and from actually running the user's code against the reference solution.
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Problem } from "../data/types";
import { patternById } from "../data";
import { DEFAULT_SIZES } from "../data/race";
import { countSteps, runTests } from "../engine/runner";
import type { TestRow } from "../engine/types";
import { CodeView } from "./CodeView";

interface Msg {
  from: "agent" | "you";
  body: ReactNode;
}

export function CodingAgent({ p, code, onUse, compact }: { p: Problem; code: string; onUse?: (kind: string) => void; compact?: boolean }) {
  const [log, setLog] = useState<Msg[]>([{ from: "agent", body: <>Hi! I'm your coding agent. I can <b>brainstorm</b> an approach (one hint at a time), <b>generate test cases</b>, <b>debug</b> your code, or check whether it's <b>optimal</b>. I run your code for real — I never just guess.</> }]);
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState(0);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [log]);
  useEffect(() => {
    setHint(0);
  }, [p.id]);

  const say = (from: Msg["from"], body: ReactNode) => setLog((l) => [...l, { from, body }]);
  const act = async (label: string, kind: string, fn: () => Promise<void> | void) => {
    if (busy) return;
    onUse?.(kind);
    say("you", label);
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      say("agent", <span className="bad-text">Something went wrong: {String((e as Error).message)}</span>);
    }
    setBusy(false);
  };

  /* ── brainstorm: progressive hints ── */
  const brainstorm = () =>
    act("💡 Give me a hint", "hint", () => {
      const pt = patternById[p.pattern];
      const brute = p.approaches[0];
      const opt = p.approaches.find((a) => a[0].includes("✔")) ?? p.approaches[p.approaches.length - 1];
      const steps: ReactNode[] = [
        <>
          <b>Hint 1 — clarify first.</b> Restate the problem and ask about edge cases: empty input? duplicates? negatives? one element? What exactly must be returned? Example to keep in mind: <code>{p.example}</code>
        </>,
        <>
          <b>Hint 2 — the obvious way.</b> {brute[0]}: {brute[1]} → <code>{brute[2]}</code> time. Say it out loud in the interview, then ask: <i>what work is repeated?</i>
        </>,
        <>
          <b>Hint 3 — the pattern.</b> This is <b>{pt.name}</b>. Trigger: "{pt.triggers[0]?.[0]}" → {pt.triggers[0]?.[1]}. Core idea: {pt.core}
        </>,
        <>
          <b>Hint 4 — the optimal idea.</b> {opt[1]} → <code>{opt[2]}</code> time, <code>{opt[3]}</code> space.
          {p.tips[0] && <div className="muted small" style={{ marginTop: 4 }}>Key detail: {p.tips[0]}</div>}
        </>,
        <>
          <b>Hint 5 — the template.</b> Adapt this {pt.name} skeleton:
          <div style={{ marginTop: 6 }}><CodeView code={pt.template} hideHits compact /></div>
        </>,
      ];
      const k = Math.min(hint, steps.length - 1);
      say("agent", steps[k]);
      if (hint >= steps.length - 1) say("agent", <span className="muted">That's every hint I have — the rest is yours. Try writing it now and ask me to debug.</span>);
      setHint(hint + 1);
    });

  /* ── generate test cases ── */
  const genTests = () =>
    act("🧪 Generate test cases", "tests", async () => {
      const calls = new Set<string>([p.call, ...(p.tests ?? [])]);
      if (p.gen) for (const n of [0, 1, 2, 3, 7]) calls.add(p.gen.replaceAll("{n}", String(n)));
      const r = await runTests({ ref: p.code, code, calls: [...calls], setup: p.setup, cmp: p.cmp, max: 100000 });
      const rows = r.tests.filter((t) => t.refOk !== false);
      const passed = rows.filter((t) => t.pass).length;
      say(
        "agent",
        <>
          I built <b>{rows.length}</b> test cases: the examples, the edge cases that catch the classic mistakes, and tiny random inputs (n = 0, 1, 2, 3, 7). You pass <b className={passed === rows.length ? "ok-text" : "bad-text"}>{passed}/{rows.length}</b>.
          <TestTable rows={rows} />
          {passed < rows.length && <div className="muted small">Ask me to 🐞 debug and I'll explain the first failure.</div>}
        </>,
      );
    });

  /* ── debug ── */
  const debug = () =>
    act("🐞 Debug my code", "debug", async () => {
      const calls = [p.call, ...(p.tests ?? [])];
      if (p.gen) for (const n of [0, 1, 2, 5]) calls.push(p.gen.replaceAll("{n}", String(n)));
      const r = await runTests({ ref: p.code, code, calls, setup: p.setup, cmp: p.cmp, max: 100000 });
      const rows = r.tests.filter((t) => t.refOk !== false);
      const fails = rows.filter((t) => !t.pass);
      if (!fails.length) {
        say("agent", <>✅ No bugs found — you pass all <b>{rows.length}</b> inputs I tried, including edge cases. Ask me to ⚡ check if it's optimal.</>);
        return;
      }
      const f = fails[0];
      const diag: ReactNode[] = [];
      const err = f.error ?? "";
      if (f.limit) diag.push(<>♾️ It never finishes on this input — an <b>infinite loop</b> (a pointer/index that doesn't move, or a loop condition that never becomes false).</>);
      else if (/NameError/.test(err) && /is not defined/.test(err)) diag.push(<>🏷️ <b>NameError</b>: {err}. Keep the exact function/class name from the problem, and check spelling of variables.</>);
      else if (/IndexError/.test(err)) diag.push(<>📏 <b>IndexError</b> on line {f.errLine}: you read past the end of a list. Check the loop bounds (<code>range(len(x))</code> vs <code>len(x) - 1</code>) and empty input.</>);
      else if (/KeyError/.test(err)) diag.push(<>🔑 <b>KeyError</b> on line {f.errLine}: a dict lookup for a key that isn't there. Use <code>d.get(k, 0)</code> or check <code>k in d</code> first.</>);
      else if (/RecursionError/.test(err)) diag.push(<>🌀 <b>RecursionError</b>: the recursion never hits its base case (or the input is too deep).</>);
      else if (/TypeError/.test(err)) diag.push(<>🧩 <b>TypeError</b> on line {f.errLine}: {err}. Often a missing <code>return</code> (so something is <code>None</code>) or adding a number to a list/string.</>);
      else if (err) diag.push(<>💥 <b>{err}</b>{f.errLine ? ` on line ${f.errLine}` : ""}.</>);
      else if (f.got === "None") diag.push(<>🕳️ Your function returned <code>None</code> — you're missing a <code>return</code> (or returning inside a branch that didn't run).</>);
      else diag.push(<>❌ Wrong answer: expected <code>{f.expected}</code> but got <code>{f.got}</code>.</>);

      // does the user's output match one of the problem's known classic mistakes?
      if (!err && !f.limit && p.whatIf.length) {
        const failing = fails.map((x) => x.call);
        for (const w of p.whatIf) {
          if (!p.code.includes(w.find)) continue;
          const buggy = p.code.replace(w.find, w.repl);
          const m = await runTests({ ref: buggy, code, calls: failing, setup: p.setup, cmp: p.cmp, max: 100000 });
          if (m.tests.every((t) => t.pass)) {
            diag.push(<>🔎 Your outputs match a <b>known classic mistake</b>: <i>{w.q}</i> — {w.why}</>);
            break;
          }
        }
      }
      if (/^\[|^\(/.test(f.expected) && /^\[|^\(/.test(f.got) && f.expected.length !== f.got.length && !err) diag.push(<span className="muted">Tip: the lengths differ — check that you add/skip the right elements, and duplicates.</span>);
      say(
        "agent",
        <>
          I ran {rows.length} inputs; <b className="bad-text">{fails.length} fail</b>. Smallest failing case I found:
          <div className="mono small" style={{ margin: "6px 0", wordBreak: "break-all" }}>{shortest(fails).call}</div>
          {diag.map((d, i) => <div key={i} style={{ marginTop: 4 }}>{d}</div>)}
          <div className="muted small" style={{ marginTop: 6 }}>Next step: dry-run that input by hand on your code (or paste it into the 🔬 Lab to watch it line by line).</div>
        </>,
      );
    });

  /* ── optimize ── */
  const optimize = () =>
    act("⚡ Is my code optimal?", "optimize", async () => {
      const opt = p.approaches.find((a) => a[0].includes("✔")) ?? p.approaches[p.approaches.length - 1];
      const pre = await runTests({ ref: p.code, code, calls: [p.call, ...(p.tests ?? [])], setup: p.setup, cmp: p.cmp, max: 100000 });
      if (!pre.tests.every((t) => t.pass)) {
        say("agent", <>First make it correct — it fails {pre.tests.filter((t) => !t.pass).length} of {pre.tests.length} tests. Ask me to 🐞 debug.</>);
        return;
      }
      if (!p.gen) {
        const mine = pre.tests.reduce((a, t) => a + t.steps, 0);
        const ref = pre.tests.reduce((a, t) => a + t.refSteps, 0);
        say("agent", <>This problem has a fixed input size, so I compared total lines executed on the tests: <b>{mine}</b> (yours) vs <b>{ref}</b> (reference, <code>{opt[2]}</code>). {mine > ref * 2 ? "Yours does noticeably more work — look for a repeated scan you can replace with a lookup." : "That's on par with the optimal solution. 👍"}</>);
        return;
      }
      const sizes = (p.sizes ?? DEFAULT_SIZES).slice(-3);
      const measure = async (c: string) => {
        const pts: { n: number; c: number; capped: boolean }[] = [];
        for (const n of sizes) {
          const r = await countSteps({ code: c, call: p.gen!.replaceAll("{n}", String(n)), setup: p.setup, max: 200000 });
          if (!r.ok && !r.limit) throw new Error(`your code failed on a size-${n} input: ${r.error}`);
          pts.push({ n, c: r.count, capped: !!r.limit });
          if (r.limit) break;
        }
        return pts;
      };
      const mine = await measure(code);
      const ref = await measure(p.code);
      const g = growth(mine);
      const gr = growth(ref);
      const slower = g.rank > gr.rank;
      say(
        "agent",
        <>
          I ran your code on inputs of size {sizes.join(", ")} and counted the lines executed:
          <table className="tbl" style={{ margin: "6px 0" }}>
            <tbody>
              <tr><td>yours</td>{mine.map((x) => <td key={x.n} className="mono small">{x.capped ? "≥200k" : x.c}</td>)}<td><b>≈ {g.label}</b></td></tr>
              <tr><td>reference</td>{ref.map((x) => <td key={x.n} className="mono small">{x.capped ? "≥200k" : x.c}</td>)}<td><b>≈ {gr.label}</b></td></tr>
            </tbody>
          </table>
          {slower ? (
            <>
              🐢 Yours grows faster than the optimal <code>{opt[2]}</code>. Idea: {opt[1]}. The pattern is <b>{patternById[p.pattern].name}</b> — {patternById[p.pattern].core}
            </>
          ) : (
            <>⚡ Same growth as the optimal solution (<code>{opt[2]}</code>). {mine[mine.length - 1].c > ref[ref.length - 1].c * 2 ? "Constant factor is ~2× higher — fine for interviews, but look for redundant passes." : "Nice — this is interview-optimal."}</>
          )}
          <div className="muted small" style={{ marginTop: 4 }}>Space: the reference uses <code>{opt[3]}</code> — say yours out loud too.</div>
        </>,
      );
    });

  return (
    <div className={"agent" + (compact ? " compact" : "")}>
      <div className="agent-head">
        <b>🤖 Coding agent</b>
        <span className="muted small">offline · runs your code for real</span>
      </div>
      <div className="agent-log">
        {log.map((m, i) => (
          <div key={i} className={"amsg " + m.from}>
            {m.body}
          </div>
        ))}
        {busy && <div className="amsg agent muted">thinking… (running your code)</div>}
        <div ref={end} />
      </div>
      <div className="agent-actions">
        <button className="btn sm" onClick={brainstorm} disabled={busy}>💡 Brainstorm{hint ? ` (${Math.min(hint, 5)}/5)` : ""}</button>
        <button className="btn sm" onClick={genTests} disabled={busy}>🧪 Test cases</button>
        <button className="btn sm" onClick={debug} disabled={busy}>🐞 Debug</button>
        <button className="btn sm" onClick={optimize} disabled={busy}>⚡ Optimize</button>
      </div>
    </div>
  );
}

const shortest = (rows: TestRow[]) => [...rows].sort((a, b) => a.call.length - b.call.length)[0];

function growth(pts: { n: number; c: number; capped: boolean }[]) {
  const ranks = [
    { label: "O(1)", rank: 0 },
    { label: "O(log n)", rank: 1 },
    { label: "O(n)", rank: 2 },
    { label: "O(n log n)", rank: 3 },
    { label: "O(n²)", rank: 4 },
    { label: "O(n³)", rank: 5 },
    { label: "exponential", rank: 6 },
  ];
  if (pts.some((x) => x.capped) || pts.length < 2) return pts.some((x) => x.capped) ? { label: "too slow (hit the cap)", rank: 6 } : ranks[2];
  const a = pts[pts.length - 2], b = pts[pts.length - 1];
  const slope = Math.log(Math.max(1, b.c) / Math.max(1, a.c)) / Math.log(b.n / a.n);
  if (b.c - a.c <= 2) return ranks[0];
  if (slope < 0.4) return ranks[1];
  if (slope < 1.12) return ranks[2];
  if (slope < 1.5) return ranks[3];
  if (slope < 2.5) return ranks[4];
  if (slope < 3.5) return ranks[5];
  return ranks[6];
}

export function TestTable({ rows }: { rows: TestRow[] }) {
  return (
    <div style={{ maxHeight: 220, overflow: "auto", margin: "6px 0" }}>
      <table className="tbl">
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td>{r.pass ? "✅" : "❌"}</td>
              <td className="mono small" style={{ wordBreak: "break-all", maxWidth: 260 }}>{r.call.length > 90 ? r.call.slice(0, 90) + "…" : r.call}</td>
              <td className="mono small">{r.expected.length > 40 ? r.expected.slice(0, 40) + "…" : r.expected}</td>
              <td className="mono small" style={{ color: r.pass ? undefined : "var(--red)" }}>{(r.got ?? "").length > 40 ? r.got.slice(0, 40) + "…" : r.got}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
