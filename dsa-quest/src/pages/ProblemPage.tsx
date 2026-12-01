import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { companiesFor, lcUrl, MINIBOSS, PATTERNS, patternById, PROBLEMS, problemById, RECENCY, worldById, COMPANY_SOURCE } from "../data";
import type { Problem } from "../data/types";
import { bossWin, gameWin, reviewDone, setDone, setNote, setRevised, useStore, REVIEW_GAPS } from "../game/progress";
import { ComplexityRace, DryRun, EdgeHunter } from "../viz/Interview";
import { CodeView } from "../viz/CodeView";
import { useTrace } from "../engine/useTrace";
import { runTests } from "../engine/runner";
import type { TestRow } from "../engine/types";
import { Player } from "../viz/Player";
import { BreakIt } from "../viz/BreakIt";
import { CodeShuffle, LineDetective, PredictFrame } from "../viz/Games";
import { DiffTag, Medal, PatternLink } from "../ui/common";

const TABS = [
  ["brief", "🎯 Brief"],
  ["approach", "🪜 Approaches"],
  ["viz", "▶ Visualize"],
  ["break", "🔨 Break It"],
  ["interview", "🎤 Interview"],
  ["games", "🎮 Games"],
  ["practice", "⌨️ Practice"],
  ["tips", "💡 Tips"],
  ["companies", "🏢 Companies"],
  ["notes", "📝 Notes"],
] as const;
type Tab = (typeof TABS)[number][0];

export default function ProblemPage() {
  const { id = "" } = useParams();
  const [sp, setSp] = useSearchParams();
  const p = problemById[id];
  const tab = (sp.get("tab") as Tab) || "brief";
  const setTab = (t: Tab) => setSp(t === "brief" ? {} : { tab: t }, { replace: true });
  const s = useStore();
  if (!p) return <div>Problem not found. <Link to="/">Back</Link></div>;
  const st = s.p[p.id];
  const w = worldById[p.world];
  const idx = PROBLEMS.indexOf(p);
  const prev = PROBLEMS[idx - 1];
  const next = PROBLEMS[idx + 1];
  const url = lcUrl(p);
  const due = st?.d && st.next !== undefined && st.next <= Date.now();

  return (
    <div key={p.id} style={{ "--wc": w.color } as React.CSSProperties}>
      <div className="row gap small">
        <Link to="/" className="muted">map</Link>
        <span className="muted">/</span>
        <Link to={`/w/${w.id}`} style={{ color: w.color }}>
          {w.icon} World {w.n} · {w.name}
        </Link>
      </div>
      <div className="phead">
        <div className="grow">
          <h1>
            {p.boss && "👑 "}
            {p.title}
          </h1>
          <div className="row gap">
            <span className="tag">#{p.order || "bonus"}</span>
            {p.lc ? <span className="tag">LC {p.lc}</span> : <span className="tag">Other</span>}
            <DiffTag d={p.diff} />
            {p.boss && <span className="tag boss">BOSS ×2 XP</span>}
            {MINIBOSS.has(p.id) && <span className="tag mini">🛡️ MINI-BOSS</span>}
            <PatternLink id={p.pattern} />
            {p.alt && <PatternLink id={p.alt} />}
            {url && (
              <a className="tag" href={url} target="_blank" rel="noreferrer">
                open on {p.link ? "GFG" : "LeetCode"} ↗
              </a>
            )}
          </div>
        </div>
        <div className="card" style={{ padding: 12, minWidth: 260 }}>
          <div className="row gap" style={{ justifyContent: "space-between" }}>
            <span className="kicker">your rank</span>
            <Medal st={st} />
          </div>
          <div className="row gap" style={{ marginTop: 8 }}>
            <button className={"btn sm" + (st?.d ? " done" : "")} onClick={() => setDone(p, !st?.d)}>
              {st?.d ? "✓ Done" : "Mark done"}
            </button>
            <button className={"btn sm" + (st?.r ? " done" : "")} onClick={() => setRevised(p, !st?.r)}>
              {st?.r ? "✓ Revised" : "Mark revised"}
            </button>
          </div>
          <div className="muted small" style={{ marginTop: 6 }}>
            🥇 gold = revised + 1 Line Detective + 2 predictions ({st?.det ?? 0}/1 · {st?.pred ?? 0}/2)
          </div>
          {due && (
            <div className="small" style={{ marginTop: 6, color: "var(--amber)" }}>
              ⏰ Review due — re-solve it in <a onClick={() => setTab("practice")} style={{ cursor: "pointer" }}>Practice</a>.
            </div>
          )}
        </div>
      </div>

      <div className="tabs">
        {TABS.map(([k, label]) => (
          <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>
            {label}
          </button>
        ))}
      </div>

      {tab === "brief" && <Brief p={p} onGo={setTab} />}
      {tab === "approach" && <Approaches p={p} />}
      {tab === "viz" && <Visualize p={p} />}
      {tab === "break" && (
        <div>
          <div className="callout pink" style={{ marginBottom: 12 }}>
            <b>Break It lab.</b> Cut (✂) or duplicate (⧉) any line, edit freely, or pick a classic mistake. Your version runs against the original side-by-side — see exactly where and why it goes wrong.
          </div>
          <BreakIt code={p.code} call={p.call} setup={p.setup} hints={p.viz} whatIf={p.whatIf} tests={p.tests} cmp={p.cmp} onBroke={() => gameWin(p, "brk")} />
        </div>
      )}
      {tab === "interview" && <Interview p={p} />}
      {tab === "games" && <Games p={p} />}
      {tab === "practice" && <Practice p={p} />}
      {tab === "tips" && <Tips p={p} />}
      {tab === "companies" && <Companies p={p} />}
      {tab === "notes" && (
        <div className="card">
          <h3>📝 Your notes</h3>
          <p className="muted small">Saved in this browser (imported from your tracker's Notes column if you imported a backup).</p>
          <textarea defaultValue={st?.n ?? ""} onBlur={(e) => setNote(p.id, e.target.value)} placeholder="Edge cases, the trick you forgot, what the interviewer asked…" style={{ fontFamily: "var(--sans)" }} />
        </div>
      )}

      <div className="row gap" style={{ marginTop: 28, justifyContent: "space-between" }}>
        {prev ? <Link className="btn" to={`/p/${prev.id}`}>← {prev.title}</Link> : <span />}
        {next ? <Link className="btn" to={`/p/${next.id}`}>{next.title} →</Link> : <span />}
      </div>
    </div>
  );
}

function Brief({ p, onGo }: { p: Problem; onGo: (t: Tab) => void }) {
  const s = useStore();
  const answered = !!s.p[p.id]?.quiz;
  const [pick, setPick] = useState<string | null>(null);
  const options = useMemo(() => {
    const others = PATTERNS.filter((x) => x.id !== p.pattern && x.id !== p.alt && x.id !== "python-basics");
    const seedN = p.order * 7 + 3;
    const picks = [...others].sort((a, b) => ((a.id.length * seedN) % 13) - ((b.id.length * seedN) % 13) || a.id.localeCompare(b.id)).slice(0, 3);
    const all = [patternById[p.pattern], ...picks];
    return all.sort((a, b) => ((a.name.charCodeAt(1) + seedN) % 7) - ((b.name.charCodeAt(1) + seedN) % 7));
  }, [p]);
  const correct = (id: string) => id === p.pattern || id === p.alt;
  return (
    <div className="grid2">
      <div className="card">
        <div className="kicker">the problem (in short)</div>
        <p style={{ fontSize: "1.05rem", marginTop: 6 }}>{p.summary}</p>
        <div className="callout" style={{ marginTop: 10 }}>
          <span className="kicker">example</span>
          <div className="mono small" style={{ marginTop: 4 }}>{p.example}</div>
        </div>
        <div className="row gap" style={{ marginTop: 14 }}>
          <button className="btn primary" onClick={() => onGo("viz")}>▶ Watch it run</button>
          <button className="btn" onClick={() => onGo("practice")}>⌨️ Solve it myself</button>
          <button className="btn" onClick={() => onGo("break")}>🔨 Break it</button>
        </div>
      </div>
      <div className="card">
        <div className="kicker">🧠 pattern recognition {answered && "· ✓ earned"}</div>
        <h3 style={{ marginTop: 6 }}>Before you peek — which pattern cracks this?</h3>
        <div className="quiz">
          {options.map((o) => (
            <button key={o.id} className={"opt" + (pick ? (correct(o.id) ? " right" : o.id === pick ? " wrong" : "") : "")} onClick={() => {
              if (pick) return;
              setPick(o.id);
              if (correct(o.id)) gameWin(p, "quiz");
            }}>
              {o.name}
            </button>
          ))}
          {pick && (
            <div className="qmsg">
              {correct(pick) ? "✅ Yes! " : "❌ Not this time. "}
              It's <b>{patternById[p.pattern].name}</b>
              {p.alt ? <> (also uses <b>{patternById[p.alt].name}</b>)</> : null}. Trigger: <span className="muted">{patternById[p.pattern].triggers[0]?.[0]} → {patternById[p.pattern].triggers[0]?.[1]}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Approaches({ p }: { p: Problem }) {
  return (
    <div className="card">
      <h3>🪜 Brute → Better → Optimal</h3>
      <table className="tbl" style={{ marginTop: 8 }}>
        <thead>
          <tr>
            <th>Approach</th>
            <th>Idea</th>
            <th>Time</th>
            <th>Space</th>
            <th>Why not / note</th>
          </tr>
        </thead>
        <tbody>
          {p.approaches.map((a, i) => (
            <tr key={i} className={a[0].includes("✔") ? "best" : ""}>
              <td><b>{a[0]}</b></td>
              <td>{a[1]}</td>
              <td className="mono">{a[2]}</td>
              <td className="mono">{a[3]}</td>
              <td className="muted">{a[4]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {p.brute && (
        <details style={{ marginTop: 14 }}>
          <summary style={{ cursor: "pointer", fontWeight: 600 }}>🐢 Show the brute-force code ({p.approaches[0][2]})</summary>
          <div style={{ marginTop: 8 }}><CodeView code={p.brute} hideHits /></div>
          <p className="muted small">Watch it run next to the optimal one in ▶ Visualize → "Compare with brute force", or race them in 🎤 Interview → Complexity Race.</p>
        </details>
      )}
      {p.say && (
        <div className="callout" style={{ marginTop: 14 }}>
          <span className="kicker">🗣️ say this in the interview</span>
          <div style={{ marginTop: 4 }}>"{p.say}"</div>
        </div>
      )}
      <div className="callout amber" style={{ marginTop: 12 }}>
        <span className="kicker">complexity rule of thumb ({patternById[p.pattern].name})</span>
        <div style={{ marginTop: 4 }}>{patternById[p.pattern].complexity}</div>
      </div>
    </div>
  );
}

function Visualize({ p }: { p: Problem }) {
  const [call, setCall] = useState(p.call);
  const [draft, setDraft] = useState(p.call);
  useEffect(() => {
    setCall(p.call);
    setDraft(p.call);
  }, [p.call]);
  const { trace, loading, error } = useTrace(p.code, call, p.setup);
  const [cmp, setCmp] = useState(false);
  const bt = useTrace(cmp && p.brute ? p.brute : null, cmp ? call : null, p.setup);
  return (
    <div>
      <div className="row gap" style={{ marginBottom: 10 }}>
        <span className="kicker">input</span>
        <input type="text" className="mono grow" value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && setCall(draft)} style={{ minWidth: 260 }} />
        <button className="btn sm primary" onClick={() => setCall(draft)}>Run</button>
        <button className="btn sm" onClick={() => { setDraft(p.call); setCall(p.call); }}>Reset</button>
        {(p.tests ?? []).slice(0, 3).map((t, i) => (
          <button key={i} className="btn sm" title={t} onClick={() => { setDraft(t); setCall(t); }}>
            test {i + 1}
          </button>
        ))}
      </div>
      {p.brute && (
        <div className="row gap" style={{ marginBottom: 10 }}>
          <button className={"btn sm" + (cmp ? " on" : "")} onClick={() => setCmp(!cmp)}>⚖️ {cmp ? "Hide" : "Compare with"} brute force</button>
          {cmp && bt.trace && trace && (
            <span className="small">
              🐢 brute: <b className="mono">{bt.trace.count}</b> lines · ⚡ optimal: <b className="mono">{trace.count}</b> lines
              {trace.count > 0 && <span className="muted"> (×{(bt.trace.count / trace.count).toFixed(1)} on this input)</span>}
            </span>
          )}
        </div>
      )}
      {cmp && p.brute ? (
        <div className="cmp-grid">
          <Player code={p.brute} trace={bt.trace} loading={bt.loading} error={bt.error} hints={p.viz} compact title={<span>🐢 Brute force · <span className="muted mono small">{p.approaches[0][2]}</span></span>} />
          <Player code={p.code} trace={trace} loading={loading} error={error} hints={p.viz} compact keyboard title={<span>⚡ Optimal · <span className="muted mono small">{(p.approaches.find((a) => a[0].includes("✔")) ?? p.approaches[p.approaches.length - 1])[2]}</span></span>} />
        </div>
      ) : (
        <Player code={p.code} trace={trace} loading={loading} error={error} hints={p.viz} keyboard />
      )}
      <p className="muted small" style={{ marginTop: 8 }}>
        Keys: ← / → step, space play/pause. Click a line number to jump to its next execution. The amber ×n is how many times each line has run so far — the time complexity, live.
      </p>
    </div>
  );
}

function Interview({ p }: { p: Problem }) {
  const [m, setM] = useState<"edge" | "dry" | "cx">("edge");
  return (
    <div>
      <div className="callout" style={{ marginBottom: 12 }}>
        <b>Interview mode</b> trains the three things interviewers grade beyond "does it run": edge cases, dry runs and complexity.
      </div>
      <div className="seg" style={{ marginBottom: 14 }}>
        <button className={"btn sm" + (m === "edge" ? " on" : "")} onClick={() => setM("edge")}>🎯 Edge-Case Hunter</button>
        <button className={"btn sm" + (m === "dry" ? " on" : "")} onClick={() => setM("dry")}>📝 Dry-Run Table</button>
        <button className={"btn sm" + (m === "cx" ? " on" : "")} onClick={() => setM("cx")}>🏁 Complexity Race</button>
      </div>
      {m === "edge" && <EdgeHunter p={p} onWin={() => gameWin(p, "edge")} />}
      {m === "dry" && <DryRun p={p} onWin={() => gameWin(p, "dry")} />}
      {m === "cx" && <ComplexityRace p={p} onWin={() => gameWin(p, "cx")} />}
    </div>
  );
}

const BOSS_MIN = { Easy: 15, Medium: 25, Hard: 40 };
const bossLimit = (p: Problem) => BOSS_MIN[p.diff] * (p.boss ? 1 : 0.8) * 60;
const mmss = (x: number) => `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(Math.round(x) % 60).padStart(2, "0")}`;

function BossBar({ p, fight, onStart, onQuit }: { p: Problem; fight: number | null; onStart: () => void; onQuit: () => void }) {
  const s = useStore();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (fight === null) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [fight]);
  const mini = !p.boss;
  const limit = bossLimit(p);
  const best = s.p[p.id]?.boss;
  const left = fight === null ? limit : Math.max(0, Math.round(limit - (now - fight) / 1000));
  return (
    <div className="bossbar">
      <span style={{ fontSize: "1.8rem" }}>{mini ? "🛡️" : "👑"}</span>
      <div className="grow">
        <b>{mini ? "Mini-boss" : "Boss"} fight</b> — solve it from scratch before the clock runs out ({mmss(limit)}).
        <div className="muted small">{best ? `Defeated ✓ best time ${mmss(best)}` : "Not defeated yet"} · win = {mini ? "+25" : "+60"} XP</div>
      </div>
      {fight === null ? (
        <button className="btn primary" onClick={onStart}>⚔️ Start fight</button>
      ) : (
        <>
          <span className="timer" style={{ color: left < 60 ? "var(--red)" : "var(--amber)" }}>{mmss(left)}</span>
          <button className="btn sm" onClick={onQuit}>Retreat</button>
        </>
      )}
    </div>
  );
}

function Games({ p }: { p: Problem }) {
  const [g, setG] = useState<"det" | "pred" | "shuf">("det");
  const { trace } = useTrace(g === "pred" ? p.code : null, g === "pred" ? p.call : null, p.setup);
  return (
    <div>
      <div className="seg" style={{ marginBottom: 14 }}>
        <button className={"btn sm" + (g === "det" ? " on" : "")} onClick={() => setG("det")}>🕵️ Line Detective</button>
        <button className={"btn sm" + (g === "pred" ? " on" : "")} onClick={() => setG("pred")}>🔮 Predict the Next Frame</button>
        <button className={"btn sm" + (g === "shuf" ? " on" : "")} onClick={() => setG("shuf")}>🧩 Code Shuffle</button>
      </div>
      {g === "det" && <LineDetective code={p.code} call={p.call} setup={p.setup} hints={p.viz} tests={p.tests} cmp={p.cmp} onWin={() => gameWin(p, "det")} />}
      {g === "pred" && <PredictFrame code={p.code} call={p.call} setup={p.setup} hints={p.viz} trace={trace} onWin={() => gameWin(p, "pred")} />}
      {g === "shuf" && <CodeShuffle code={p.code} onWin={() => gameWin(p, "shuf")} />}
    </div>
  );
}

function starter(code: string) {
  const lines = code.split("\n");
  const out: string[] = [];
  for (const l of lines) {
    if (/^\s*(def|class) /.test(l) || /^import |^from /.test(l)) {
      out.push(l);
      if (/^\s*def /.test(l)) out.push(l.match(/^\s*/)![0] + "    pass", "");
    } else if (/^\s*def __init__/.test(l)) out.push(l);
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n");
}

function Practice({ p }: { p: Problem }) {
  const key = "dsa-quest-draft-" + p.id;
  const [code, setCode] = useState(() => localStorage.getItem(key) ?? starter(p.code));
  const [rows, setRows] = useState<TestRow[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [fight, setFight] = useState<number | null>(null);
  const [bossMsg, setBossMsg] = useState("");
  const s = useStore();
  const st = s.p[p.id];
  const isBoss = p.boss || MINIBOSS.has(p.id);
  useEffect(() => {
    localStorage.setItem(key, code);
  }, [code, key]);
  const run = async () => {
    setBusy(true);
    setErr("");
    try {
      const r = await runTests({ ref: p.code, code, calls: [p.call, ...(p.tests ?? [])], setup: p.setup, cmp: p.cmp });
      setRows(r.tests);
      if (fight !== null && r.tests.every((t) => t.pass)) {
        const secs = Math.round((Date.now() - fight) / 1000);
        if (secs <= bossLimit(p)) {
          bossWin(p, secs, !p.boss);
          setBossMsg(`🏆 Defeated in ${mmss(secs)}!`);
        } else setBossMsg("⌛ All tests pass, but the clock ran out — the boss escaped. Try again!");
        setFight(null);
      }
    } catch (e) {
      setErr(String((e as Error).message));
    }
    setBusy(false);
  };
  const allPass = rows && rows.every((r) => r.pass);
  const slower = rows && allPass && rows.reduce((a, r) => a + r.steps, 0) > 2 * rows.reduce((a, r) => a + r.refSteps, 0);
  const due = st?.d && st.next !== undefined && st.next <= Date.now();
  return (
    <div>
    {isBoss && (
      <BossBar p={p} fight={fight} onStart={() => { setCode(starter(p.code)); setRows(null); setBossMsg(""); setFight(Date.now()); }} onQuit={() => setFight(null)} />
    )}
    {bossMsg && <div className="callout pink" style={{ marginBottom: 12 }}><b>{bossMsg}</b></div>}
    <div className="grid2">
      <div>
        <div className="row gap" style={{ marginBottom: 8 }}>
          <span className="kicker">write your Python solution</span>
          <button className="btn sm" style={{ marginLeft: "auto" }} onClick={() => { setCode(starter(p.code)); setRows(null); }}>↺ starter</button>
          <button className="btn sm primary" onClick={run} disabled={busy}>{busy ? "Running…" : "▶ Run tests"}</button>
        </div>
        <div className="cm-wrap">
          <CodeMirror value={code} theme="dark" height="360px" extensions={[python()]} onChange={setCode} basicSetup={{ foldGutter: false }} />
        </div>
        <p className="muted small" style={{ marginTop: 6 }}>Keep the same function/class name. Your code is tested against the reference solution on {1 + (p.tests?.length ?? 0)} inputs. Drafts autosave.</p>
      </div>
      <div className="card">
        <h3>🧪 Test results</h3>
        {err && <div className="errbox">{err}</div>}
        {!rows && !err && <p className="muted">Run the tests to see how your solution does. Solve it from memory — that's what the interview needs.</p>}
        {rows && (
          <>
            <table className="tbl">
              <thead>
                <tr><th></th><th>input</th><th>expected</th><th>yours</th><th>lines run</th></tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    <td>{r.pass ? "✅" : "❌"}</td>
                    <td className="mono small" style={{ maxWidth: 200, wordBreak: "break-all" }}>{r.call}</td>
                    <td className="mono small">{r.expected}</td>
                    <td className="mono small" style={{ color: r.pass ? undefined : "var(--red)" }}>{r.got}{r.errLine ? ` (line ${r.errLine})` : ""}</td>
                    <td className="mono small">{r.steps} <span className="muted">/ {r.refSteps}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {allPass && (
              <div className="callout" style={{ marginTop: 12 }}>
                <b>🎉 All tests pass!</b> {slower && <span className="muted">(Your version ran over 2× more lines than the reference — check the complexity.)</span>}
                <div className="row gap" style={{ marginTop: 8 }}>
                  {!st?.d && <button className="btn sm primary" onClick={() => setDone(p, true)}>Claim 🥉 Bronze</button>}
                  {st?.d && due && <button className="btn sm primary" onClick={() => reviewDone(p)}>Complete review ⏰ (stage {(st.stage ?? 0) + 1}/{REVIEW_GAPS.length})</button>}
                  {st?.d && !due && <span className="muted small">Solved ✓ — next review {st.next ? new Date(st.next).toLocaleDateString() : "none (mastered)"}.</span>}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
    </div>
  );
}

function Tips({ p }: { p: Problem }) {
  const pt = patternById[p.pattern];
  return (
    <div className="grid2">
      <div className="card">
        <h3>💡 Tips & tricks for this problem</h3>
        <ul className="tips">
          {p.tips.map((t, i) => <li key={i}>{t}</li>)}
        </ul>
        {p.whatIf.length > 0 && (
          <>
            <h3 style={{ marginTop: 16 }}>⚠️ Classic mistakes</h3>
            <ul className="tips">
              {p.whatIf.map((w, i) => <li key={i}><b>{w.q}</b> <span className="muted">{w.why}</span></li>)}
            </ul>
          </>
        )}
      </div>
      <div className="card">
        <h3>🧩 {pt.name} — pattern cheats</h3>
        <div className="kicker" style={{ marginTop: 8 }}>when the question says…</div>
        <table className="tbl">
          <tbody>
            {pt.triggers.map(([a, b], i) => <tr key={i}><td>{a}</td><td className="muted">→ {b}</td></tr>)}
          </tbody>
        </table>
        <div className="kicker" style={{ marginTop: 12 }}>traps</div>
        <ul className="tips">{pt.traps.map((t, i) => <li key={i}>{t}</li>)}</ul>
        <Link to={`/codex/${pt.id}`} className="btn sm" style={{ marginTop: 10 }}>Open the template →</Link>
      </div>
    </div>
  );
}

function Companies({ p }: { p: Problem }) {
  const list = companiesFor(p.id);
  if (!p.lc)
    return (
      <div className="card">
        <h3>🏢 Companies</h3>
        <p className="muted">This is a classic / OA-style problem (not a LeetCode problem), so there's no reliable public company data. Problems like this show up in service-company and campus OAs (digit tricks, frequency counting, CP-style input).</p>
      </div>
    );
  return (
    <div className="card">
      <h3>🏢 Asked by {list.length} companies</h3>
      <p className="muted small">
        Crowd-sourced from <a href={`https://${COMPANY_SOURCE}`} target="_blank" rel="noreferrer">{COMPANY_SOURCE}</a> (LeetCode company tags). Bar = relative frequency at that company; green border = seen in the last 3 months. Treat as a guide, not a guarantee.
      </p>
      <div className="companies" style={{ marginTop: 10 }}>
        {list.map((c) => (
          <Link key={c.company} to={`/companies/${encodeURIComponent(c.company)}`} className={"co r" + c.recency} title={`frequency ${c.freq} · ${RECENCY[c.recency]}`}>
            {c.company}
            <i style={{ width: Math.max(4, c.freq / 4) }} />
          </Link>
        ))}
        {list.length === 0 && <span className="muted">No company tags found in the dataset.</span>}
      </div>
    </div>
  );
}
