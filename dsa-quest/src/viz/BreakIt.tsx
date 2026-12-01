import { useEffect, useMemo, useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import type { VizHint, WhatIf } from "../data/types";
import type { TestRow, TraceResult } from "../engine/types";
import { trace as runTrace, runTests } from "../engine/runner";
import { Player } from "./Player";
import { CodeView } from "./CodeView";
import { diffMarks, removeLine, duplicateLine } from "./lineDiff";

export interface BreakItProps {
  code: string;
  call: string;
  setup?: string;
  hints?: VizHint[];
  whatIf?: WhatIf[];
  tests?: string[];
  cmp?: string;
  onBroke?: (kind: string) => void;
}

export function BreakIt(p: BreakItProps) {
  const [code, setCode] = useState(p.code);
  const [mode, setMode] = useState<"quick" | "free">("quick");
  const [active, setActive] = useState<WhatIf | null>(null);
  const [orig, setOrig] = useState<TraceResult | null>(null);
  const [mine, setMine] = useState<TraceResult | null>(null);
  const [tests, setTests] = useState<TestRow[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    setCode(p.code);
    setMine(null);
    setTests(null);
    setActive(null);
  }, [p.code]);

  const diff = useMemo(() => diffMarks(p.code, code), [p.code, code]);

  const run = async (c = code) => {
    setBusy(true);
    setErr("");
    setTests(null);
    try {
      const [o, m] = await Promise.all([runTrace({ code: p.code, call: p.call, setup: p.setup }), runTrace({ code: c, call: p.call, setup: p.setup })]);
      setOrig(o);
      setMine(m);
      setIdx(0);
      const calls = [p.call, ...(p.tests ?? [])];
      runTests({ ref: p.code, code: c, calls, setup: p.setup, cmp: p.cmp, max: 200000 })
        .then((r) => setTests(r.tests))
        .catch(() => setTests(null));
      if (!m.ok || m.repr !== o.repr) p.onBroke?.(m.limit ? "loop" : m.ok ? "wrong" : "error");
    } catch (e) {
      setErr(String((e as Error).message ?? e));
    }
    setBusy(false);
  };

  const applyWhatIf = (w: WhatIf) => {
    if (!p.code.includes(w.find)) {
      setErr(`(content bug) couldn't find: ${w.find}`);
      return;
    }
    const c = p.code.replace(w.find, w.repl);
    setActive(w);
    setCode(c);
    run(c);
  };

  const divergence = useMemo(() => {
    if (!orig || !mine) return -1;
    const n = Math.max(orig.steps.length, mine.steps.length);
    for (let i = 0; i < n; i++) {
      const a = orig.steps[i], b = mine.steps[i];
      if (!a || !b) return i;
      const ta = a.fr[a.fr.length - 1], tb = b.fr[b.fr.length - 1];
      // memory ids differ between runs — compare values only
      const noId = (k: string, v: unknown) => (k === "id" ? undefined : v);
      if (JSON.stringify(ta?.loc, noId) !== JSON.stringify(tb?.loc, noId) || a.e !== b.e) return i;
    }
    return -1;
  }, [orig, mine]);

  const verdict = useMemo(() => {
    if (!orig || !mine) return null;
    const passed = tests ? tests.filter((t) => t.pass).length : null;
    const ratio = orig.count ? mine.count / orig.count : 1;
    let head: string, tone: string;
    if (diff.same) {
      head = "No change yet — edit, cut (✂) or duplicate (⧉) a line, or pick a “What if?”";
      tone = "info";
    } else if (mine.limit) {
      head = "♾️ Infinite loop (or way too slow) — the run was stopped.";
      tone = "bad";
    } else if (!mine.ok) {
      head = `💥 Crash: ${mine.error}${mine.errLine ? ` on line ${mine.errLine}` : ""}`;
      tone = "bad";
    } else if (mine.repr !== orig.repr) {
      head = `❌ Wrong answer: got ${mine.repr}, expected ${orig.repr}`;
      tone = "bad";
    } else if (passed !== null && tests && passed < tests.length) {
      head = `⚠️ Same answer on this input, but fails ${tests.length - passed} of ${tests.length} test cases — a hidden bug!`;
      tone = "warn";
    } else if (ratio > 1.5) {
      head = `🐢 Still correct, but ran ${mine.count} lines vs ${orig.count} (×${ratio.toFixed(1)}) — slower.`;
      tone = "warn";
    } else {
      head = "✅ Still correct on every test. This line wasn't essential here (or your change is equivalent).";
      tone = "ok";
    }
    return { head, tone, passed };
  }, [orig, mine, tests, diff.same]);

  return (
    <div className="breakit">
      <div className="bk-top">
        <div className="bk-left">
          <div className="bk-toolbar">
            <span className="seg">
              <button className={"btn sm" + (mode === "quick" ? " on" : "")} onClick={() => setMode("quick")}>✂ Quick cut</button>
              <button className={"btn sm" + (mode === "free" ? " on" : "")} onClick={() => setMode("free")}>✎ Free edit</button>
            </span>
            <button className="btn sm" onClick={() => { setCode(p.code); setActive(null); setMine(null); setTests(null); }}>↺ Reset</button>
            <button className="btn sm primary" onClick={() => run()} disabled={busy}>
              {busy ? "Running…" : "▶ Run my version"}
            </button>
          </div>
          {mode === "quick" ? (
            <CodeView
              code={code}
              marks={diff.marks}
              hideHits
              lineAction={(ln) => (
                <>
                  <button className="mini-btn" title="Remove this line" onClick={() => setCode(removeLine(code, ln))}>✂</button>
                  <button className="mini-btn" title="Duplicate this line (add extra)" onClick={() => setCode(duplicateLine(code, ln))}>⧉</button>
                </>
              )}
            />
          ) : (
            <div className="cm-wrap">
              <CodeMirror value={code} theme="dark" extensions={[python()]} onChange={setCode} basicSetup={{ lineNumbers: true, foldGutter: false }} />
            </div>
          )}
          {diff.removed > 0 && mode === "free" && <div className="muted small">{diff.removed} original line(s) removed/changed</div>}
        </div>
        {p.whatIf && p.whatIf.length > 0 && (
          <div className="bk-right">
            <div className="viz-label">🧪 classic mistakes — what if…?</div>
            {p.whatIf.map((w, i) => (
              <button key={i} className={"whatif" + (active === w ? " on" : "")} onClick={() => applyWhatIf(w)}>
                {w.q}
              </button>
            ))}
            {active && (
              <div className="why">
                <b>Why it breaks:</b> {active.why}
              </div>
            )}
          </div>
        )}
      </div>
      {err && <div className="errbox">{err}</div>}
      {verdict && (
        <div className={"verdict " + verdict.tone}>
          <div className="vhead">{verdict.head}</div>
          {divergence >= 0 && !diff.same && (
            <button className="btn sm" onClick={() => setIdx(divergence)}>
              ⤵ Jump to the first step where the two runs differ (step {divergence + 1})
            </button>
          )}
          {tests && (
            <div className="testrow">
              {tests.map((t, i) => (
                <span key={i} className={"tpill " + (t.pass ? "pass" : "fail")} title={`${t.call}\nexpected ${t.expected}\ngot ${t.got}`}>
                  {t.pass ? "✓" : "✗"} test {i + 1}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
      {orig && mine && (
        <div className="sbs">
          <Player code={p.code} trace={orig} hints={p.hints} idx={idx} onIdx={setIdx} title={<span>🟢 Original</span>} compact />
          <Player code={code} trace={mine} hints={p.hints} idx={idx} onIdx={setIdx} marks={diff.marks} title={<span>🔴 Your version</span>} compact keyboard />
        </div>
      )}
    </div>
  );
}
