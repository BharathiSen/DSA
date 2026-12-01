import { useEffect, useMemo, useState } from "react";
import type { VizHint } from "../data/types";
import type { TraceResult } from "../engine/types";
import { runTests, trace as runTrace } from "../engine/runner";
import { Player } from "./Player";
import { CodeView, highlight } from "./CodeView";
import { codeLines, removeLine, statementLines } from "./lineDiff";
import { fmt } from "./scene";

const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

interface GameProps {
  code: string;
  call: string;
  setup?: string;
  hints?: VizHint[];
  tests?: string[];
  cmp?: string;
  onWin?: (game: string, detail?: string) => void;
}

/* ---------------- Line Detective ---------------- */
export function LineDetective(p: GameProps) {
  const [round, setRound] = useState(0);
  const [state, setState] = useState<{ ln: number; broken: string; tr: TraceResult; options: { ln: number; text: string }[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [pick, setPick] = useState<number | null>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      setBusy(true);
      setPick(null);
      setMsg("");
      setState(null);
      const cands = shuffle(statementLines(p.code));
      for (const c of cands.slice(0, 8)) {
        const broken = removeLine(p.code, c.ln);
        try {
          const r = await runTests({ ref: p.code, code: broken, calls: [p.call, ...(p.tests ?? [])], setup: p.setup, cmp: p.cmp, max: 50000 });
          if (r.tests.some((t) => !t.pass)) {
            const tr = await runTrace({ code: broken, call: p.call, setup: p.setup });
            const others = shuffle(statementLines(p.code).filter((x) => x.ln !== c.ln && x.l.trim() !== c.l.trim())).slice(0, 3);
            const options = shuffle([{ ln: c.ln, text: c.l.trim() }, ...others.map((o) => ({ ln: o.ln, text: o.l.trim() }))]);
            if (alive) setState({ ln: c.ln, broken, tr, options });
            break;
          }
        } catch {
          /* try next */
        }
      }
      if (alive) setBusy(false);
    })();
    return () => {
      alive = false;
    };
  }, [p.code, p.call, round]); // eslint-disable-line react-hooks/exhaustive-deps

  const answer = (ln: number) => {
    if (pick !== null || !state) return;
    setPick(ln);
    if (ln === state.ln) {
      setMsg("🎯 Correct! You spotted the missing line.");
      p.onWin?.("detective", String(state.ln));
    } else setMsg(`Not quite — the missing line was line ${state.ln}. Watch the broken run again to see where it goes wrong.`);
  };

  return (
    <div className="game">
      <div className="game-head">
        <h3>🕵️ Line Detective</h3>
        <p className="muted">One line has been secretly removed. Step through the broken run, then decide which line is missing.</p>
      </div>
      {busy && <div className="muted">Hiding a line…</div>}
      {!busy && !state && <div className="muted">Couldn't find a line whose removal breaks this code — every line is load-bearing in a sneaky way. Try another problem!</div>}
      {state && (
        <>
          <Player code={state.broken} trace={state.tr} hints={p.hints} marks={{ [state.ln]: "hidden" }} keyboard compact />
          <div className="quiz">
            <div className="q">Which line was removed (line {state.ln})?</div>
            {state.options.map((o) => (
              <button key={o.ln} className={"opt code-opt" + (pick !== null ? (o.ln === state.ln ? " right" : o.ln === pick ? " wrong" : "") : "")} onClick={() => answer(o.ln)}>
                {highlight(o.text)}
              </button>
            ))}
            {msg && <div className="qmsg">{msg}</div>}
            {pick !== null && (
              <button className="btn primary" onClick={() => setRound((r) => r + 1)}>
                Next round →
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------------- Predict the Next Frame ---------------- */
export function PredictFrame(p: GameProps & { trace: TraceResult | null }) {
  const [round, setRound] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [idx, setIdx] = useState(0);
  const q = useMemo(() => {
    const t = p.trace;
    if (!t || t.steps.length < 3) return null;
    const cands: { i: number; name: string; next: string; seen: string[] }[] = [];
    const history = new Map<string, Set<string>>();
    t.steps.forEach((s) => {
      const top = s.fr[s.fr.length - 1];
      if (!top) return;
      for (const [k, v] of Object.entries(top.loc)) {
        const f = fmt(v, s.h, 1);
        if (f.length > 40 || f.startsWith("ƒ")) continue;
        if (!history.has(k)) history.set(k, new Set());
        history.get(k)!.add(f);
      }
    });
    for (let i = 1; i < t.steps.length - 1; i++) {
      const a = t.steps[i], b = t.steps[i + 1];
      if (a.e !== "line") continue;
      const ta = a.fr[a.fr.length - 1], tb = b.fr[b.fr.length - 1];
      if (!ta || !tb || ta.fn !== tb.fn || a.fr.length !== b.fr.length) continue;
      for (const [k, v] of Object.entries(tb.loc)) {
        const before = ta.loc[k];
        const fb = fmt(v, b.h, 1);
        if (fb.length > 40 || fb.startsWith("ƒ")) continue;
        if (before === undefined || fmt(before, a.h, 1) !== fb) cands.push({ i, name: k, next: fb, seen: [...(history.get(k) ?? [])] });
      }
    }
    if (!cands.length) return null;
    const c = cands[(Math.random() * cands.length) | 0];
    const distract = new Set<string>();
    shuffle(c.seen).forEach((x) => x !== c.next && distract.size < 3 && distract.add(x));
    const num = Number(c.next);
    if (!isNaN(num)) for (const d of [num + 1, num - 1, num * 2, 0, -1]) if (distract.size < 3 && String(d) !== c.next) distract.add(String(d));
    for (const d of ["None", "[]", "True", "False"]) if (distract.size < 3 && d !== c.next) distract.add(d);
    return { ...c, options: shuffle([c.next, ...distract]) };
  }, [p.trace, round]);

  useEffect(() => {
    if (q) setIdx(q.i);
    setPick(null);
  }, [q]);

  if (!p.trace) return <div className="muted">Loading trace…</div>;
  if (!q) return <div className="muted">This run is too short for a prediction round.</div>;
  const step = p.trace.steps[q.i];
  const answer = (o: string) => {
    if (pick) return;
    setPick(o);
    if (o === q.next) p.onWin?.("predict");
    setIdx(q.i + 1);
  };
  return (
    <div className="game">
      <div className="game-head">
        <h3>🔮 Predict the Next Frame</h3>
        <p className="muted">The run is paused. Look at the state and the highlighted line — what happens next?</p>
      </div>
      <Player code={p.code} trace={p.trace} hints={p.hints} idx={idx} onIdx={(i) => pick && setIdx(i)} lockAt={pick ? undefined : q.i} compact />
      <div className="quiz">
        <div className="q">
          After line {step.ln} runs, what is <code>{q.name}</code>?
        </div>
        {q.options.map((o) => (
          <button key={o} className={"opt" + (pick ? (o === q.next ? " right" : o === pick ? " wrong" : "") : "")} onClick={() => answer(o)}>
            <code>{o}</code>
          </button>
        ))}
        {pick && <div className="qmsg">{pick === q.next ? "🔥 Nailed it! +XP" : `It becomes ${q.next}. Step through to see why.`}</div>}
        {pick && (
          <button className="btn primary" onClick={() => setRound((r) => r + 1)}>
            Another one →
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------------- Code Shuffle ---------------- */
export function CodeShuffle({ code, onWin, title = "🧩 Code Shuffle" }: { code: string; onWin?: (g: string) => void; title?: string }) {
  const lines = useMemo(() => codeLines(code).filter((l) => l.trim() && !l.trim().startsWith("#")), [code]);
  const [round, setRound] = useState(0);
  const pool0 = useMemo(() => shuffle(lines.map((l, i) => ({ l, i }))), [lines, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [picked, setPicked] = useState<{ l: string; i: number }[]>([]);
  const [checked, setChecked] = useState<null | boolean>(null);
  useEffect(() => {
    setPicked([]);
    setChecked(null);
  }, [pool0]);
  const pool = pool0.filter((x) => !picked.includes(x));
  const check = () => {
    const ok = picked.length === lines.length && picked.every((x, k) => x.l === lines[k]);
    setChecked(ok);
    if (ok) onWin?.("shuffle");
  };
  return (
    <div className="game">
      <div className="game-head">
        <h3>{title}</h3>
        <p className="muted">Click the lines in the right order to rebuild the code. Indentation is your hint.</p>
      </div>
      <div className="shuffle">
        <div className="shuf-col">
          <div className="viz-label">your code</div>
          <div className="code">
            {picked.map((x, k) => (
              <div key={k} className={"cl clickable" + (checked === false && x.l !== lines[k] ? " err" : "")} onClick={() => checked === null && setPicked(picked.filter((y) => y !== x))}>
                <span className="ln">{k + 1}</span>
                <span className="src">{highlight(x.l)}</span>
              </div>
            ))}
            {picked.length === 0 && <div className="muted small pad">click lines on the right →</div>}
          </div>
        </div>
        <div className="shuf-col">
          <div className="viz-label">line pool</div>
          <div className="code">
            {pool.map((x) => (
              <div key={x.i} className="cl clickable" onClick={() => setPicked([...picked, x])}>
                <span className="src">{highlight(x.l.trim())}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="row gap">
        <button className="btn primary" onClick={check} disabled={picked.length !== lines.length || checked !== null}>
          Check
        </button>
        <button className="btn" onClick={() => setRound((r) => r + 1)}>
          Reshuffle
        </button>
        {checked === true && <span className="ok-text">✅ Perfect order!</span>}
        {checked === false && <span className="bad-text">❌ Some lines are out of place (red). Reshuffle and retry.</span>}
      </div>
    </div>
  );
}

export function StaticCode({ code }: { code: string }) {
  return <CodeView code={code} hideHits />;
}
