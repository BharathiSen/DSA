import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { COMPANIES, PROBLEMS, patternById, worldById } from "../data";
import type { Diff, Problem } from "../data/types";
import { DEFAULT_SIZES } from "../data/race";
import { countSteps, runTests } from "../engine/runner";
import type { TestRow } from "../engine/types";
import { setDone, simFinish, useStore } from "../game/progress";
import { CodingAgent, TestTable } from "../viz/Agent";
import { DiffTag } from "../ui/common";
import { starter } from "../ui/starter";
import { StatementView } from "../ui/Statement";

type Mode = "oa" | "phone" | "onsite";
const MODES: Record<Mode, { name: string; icon: string; mins: number; slots: Diff[][]; blurb: string }> = {
  oa: { name: "Online Assessment", icon: "💻", mins: 70, slots: [["Easy", "Medium"], ["Medium", "Hard"]], blurb: "2 questions · 70 min · like HackerRank/CodeSignal OAs" },
  phone: { name: "Phone Screen", icon: "📞", mins: 30, slots: [["Medium", "Easy"]], blurb: "1 question · 30 min · talk while you code" },
  onsite: { name: "Onsite Loop", icon: "🏢", mins: 90, slots: [["Easy"], ["Medium"], ["Medium", "Hard"]], blurb: "3 questions · 90 min · easy → medium → hard" },
};
const MULT: Record<Diff, number> = { Easy: 1, Medium: 1.5, Hard: 2 };

interface QState {
  p: Problem;
  freq?: number;
  code: string;
  attempts: number;
  accepted: boolean;
  solvedAt?: number;
  passRatio: number;
  eff?: number;
  agentUses: number;
  last?: { kind: "run" | "submit"; rows: TestRow[] };
}

function pickQuestions(company: string, mode: Mode): { p: Problem; freq?: number }[] {
  const comp = COMPANIES.find((c) => c.name === company);
  const pool = comp ? comp.items.map((x) => ({ p: x.p, freq: x.freq })) : PROBLEMS.filter((p) => p.lc).map((p) => ({ p, freq: undefined as number | undefined }));
  const used = new Set<string>();
  const out: { p: Problem; freq?: number }[] = [];
  for (const slot of MODES[mode].slots) {
    let cands = pool.filter((x) => slot.includes(x.p.diff) && !used.has(x.p.id));
    if (!cands.length) cands = pool.filter((x) => !used.has(x.p.id));
    if (!cands.length) break;
    // weighted by how often this company asks it
    const weights = cands.map((x) => 5 + (x.freq ?? 20));
    let r = Math.random() * weights.reduce((a, b) => a + b, 0);
    let pick = cands[0];
    for (let i = 0; i < cands.length; i++) {
      r -= weights[i];
      if (r <= 0) {
        pick = cands[i];
        break;
      }
    }
    used.add(pick.p.id);
    out.push(pick);
  }
  return out;
}

const mmss = (x: number) => `${String(Math.floor(Math.max(0, x) / 60)).padStart(2, "0")}:${String(Math.floor(Math.max(0, x)) % 60).padStart(2, "0")}`;

export default function InterviewPage() {
  const s = useStore();
  const [sp] = useSearchParams();
  const [company, setCompany] = useState(sp.get("company") ?? "Amazon");
  const [q, setQ] = useState("");
  const [mode, setMode] = useState<Mode>("oa");
  const [assist, setAssist] = useState(false);
  const [session, setSession] = useState<{ company: string; mode: Mode; assist: boolean; start: number; qs: QState[] } | null>(null);
  const [report, setReport] = useState<ReturnType<typeof scoreSession> | null>(null);

  const start = () => {
    const picks = pickQuestions(company, mode);
    setReport(null);
    setSession({
      company,
      mode,
      assist,
      start: Date.now(),
      qs: picks.map(({ p, freq }) => ({ p, freq, code: starter(p.code), attempts: 0, accepted: false, passRatio: 0, agentUses: 0 })),
    });
  };

  if (session && !report)
    return (
      <Session
        session={session}
        setSession={setSession}
        onFinish={(sess) => {
          const rep = scoreSession(sess);
          setReport(rep);
          simFinish({ at: Date.now(), company: sess.company, mode: MODES[sess.mode].name, score: rep.score, solved: rep.solved, total: sess.qs.length, assisted: sess.assist, secs: rep.secs, verdict: rep.verdict, ids: sess.qs.map((x) => x.p.id) });
        }}
      />
    );

  if (session && report) return <Report session={session} report={report} onAgain={start} onBack={() => { setSession(null); setReport(null); }} />;

  const filtered = COMPANIES.filter((c) => !q || c.name.toLowerCase().includes(q.toLowerCase())).slice(0, 40);
  return (
    <div>
      <div className="kicker">🎤 interview simulations</div>
      <h1>Practice under pressure</h1>
      <p className="muted">
        Choose a company, get timed questions it has actually asked (from your list only), code in Python against hidden tests, and get an interviewer-style scorecard. Optionally turn on the coding agent — like a real copilot it helps, but every use costs points.
      </p>

      <div className="grid2" style={{ marginTop: 16 }}>
        <div className="card">
          <h3>1 · Company</h3>
          <input type="search" placeholder="Search company…" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: "100%", margin: "6px 0 10px" }} />
          <div className="row gap" style={{ maxHeight: 220, overflow: "auto" }}>
            <button className={"btn sm" + (company === "__any" ? " on" : "")} onClick={() => setCompany("__any")}>🎲 Any company</button>
            {filtered.map((c) => (
              <button key={c.name} className={"btn sm" + (company === c.name ? " on" : "")} onClick={() => setCompany(c.name)}>
                {c.name} <span className="muted">· {c.items.length}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="card">
          <h3>2 · Round</h3>
          <div className="quiz">
            {(Object.keys(MODES) as Mode[]).map((m) => (
              <button key={m} className={"opt" + (mode === m ? " right" : "")} onClick={() => setMode(m)}>
                {MODES[m].icon} <b>{MODES[m].name}</b> <span className="muted small">— {MODES[m].blurb}</span>
              </button>
            ))}
          </div>
          <label className="row gap" style={{ marginTop: 12, cursor: "pointer" }}>
            <input type="checkbox" checked={assist} onChange={(e) => setAssist(e.target.checked)} />
            <span>🤖 Allow the coding agent <span className="muted small">(brainstorm · tests · debug · optimize — each use −10% on that question)</span></span>
          </label>
          <button className="btn primary" style={{ marginTop: 14 }} onClick={start}>▶ Start {MODES[mode].name} — {company === "__any" ? "any company" : company}</button>
        </div>
      </div>

      {s.sims && s.sims.length > 0 && (
        <div className="card" style={{ marginTop: 16 }}>
          <h3>📜 Your past interviews</h3>
          <table className="tbl">
            <thead><tr><th>when</th><th>company</th><th>round</th><th>solved</th><th>score</th><th>verdict</th></tr></thead>
            <tbody>
              {[...s.sims].reverse().map((r) => (
                <tr key={r.at}>
                  <td className="small">{new Date(r.at).toLocaleString()}</td>
                  <td>{r.company === "__any" ? "Any" : r.company}</td>
                  <td>{r.mode}{r.assisted ? " 🤖" : ""}</td>
                  <td>{r.solved}/{r.total}</td>
                  <td className="mono">{r.score}</td>
                  <td>{r.verdict}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

type Sess = { company: string; mode: Mode; assist: boolean; start: number; qs: QState[] };

function Session({ session, setSession, onFinish }: { session: Sess; setSession: (s: Sess) => void; onFinish: (s: Sess) => void }) {
  const [active, setActive] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [busy, setBusy] = useState(false);
  const limit = MODES[session.mode].mins * 60;
  const left = limit - (now - session.start) / 1000;
  const ref = useRef(session);
  ref.current = session;
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (left <= 0) onFinish(ref.current);
  }, [left <= 0]); // eslint-disable-line react-hooks/exhaustive-deps

  const q = session.qs[active];
  const update = (patch: Partial<QState>) => {
    const qs = ref.current.qs.map((x, i) => (i === active ? { ...x, ...patch } : x));
    setSession({ ...ref.current, qs });
  };

  const run = async (kind: "run" | "submit") => {
    setBusy(true);
    const p = q.p;
    const calls = kind === "run" ? [p.call, ...(p.tests ?? []).slice(0, 1)] : [p.call, ...(p.tests ?? []), ...(p.gen ? [1, 2, 5].map((n) => p.gen!.replaceAll("{n}", String(n))) : [])];
    try {
      const r = await runTests({ ref: p.code, code: q.code, calls, setup: p.setup, cmp: p.cmp, max: 200000 });
      const rows = r.tests.filter((t) => t.refOk !== false);
      if (kind === "run") update({ last: { kind, rows } });
      else {
        const ok = rows.every((t) => t.pass);
        const passRatio = rows.filter((t) => t.pass).length / Math.max(1, rows.length);
        let eff: number | undefined;
        if (ok && p.gen) {
          const n = (p.sizes ?? DEFAULT_SIZES)[Math.max(0, (p.sizes ?? DEFAULT_SIZES).length - 2)];
          const call = p.gen.replaceAll("{n}", String(n));
          const [a, b] = await Promise.all([countSteps({ code: q.code, call, setup: p.setup, max: 300000 }), countSteps({ code: p.code, call, setup: p.setup, max: 300000 })]);
          eff = a.limit ? 99 : a.count / Math.max(1, b.count);
        }
        update({
          last: { kind, rows },
          attempts: q.attempts + 1,
          accepted: q.accepted || ok,
          solvedAt: q.solvedAt ?? (ok ? Date.now() : undefined),
          passRatio: Math.max(q.passRatio, passRatio),
          eff: ok ? eff : q.eff,
        });
        if (ok) setDone(p, true);
      }
    } catch (e) {
      update({ last: { kind, rows: [{ call: "", expected: "", got: String((e as Error).message), pass: false, refSteps: 0, steps: 0 }] } });
    }
    setBusy(false);
  };

  return (
    <div>
      <div className="bossbar" style={{ borderColor: left < 300 ? "var(--red)" : "var(--cyan)" }}>
        <span style={{ fontSize: "1.6rem" }}>{MODES[session.mode].icon}</span>
        <div className="grow">
          <b>{MODES[session.mode].name}</b> · {session.company === "__any" ? "Any company" : session.company} {session.assist && <span className="tag">🤖 agent on</span>}
          <div className="muted small">Think out loud: clarify → brute force → optimize → code → test → complexity.</div>
        </div>
        <span className="timer" style={{ color: left < 300 ? "var(--red)" : "var(--amber)" }}>{mmss(left)}</span>
        <button className="btn" onClick={() => onFinish(ref.current)}>🏁 Finish interview</button>
      </div>

      <div className="tabs" style={{ marginTop: 0 }}>
        {session.qs.map((x, i) => (
          <button key={x.p.id} className={i === active ? "on" : ""} onClick={() => setActive(i)}>
            Q{i + 1} · {x.p.diff} {x.accepted ? "✅" : x.attempts ? "⏳" : ""}
          </button>
        ))}
      </div>

      <div className="grid2">
        <div className="card">
          <div className="row gap">
            <h3 className="grow" style={{ margin: 0 }}>{q.p.title}</h3>
            <DiffTag d={q.p.diff} />
            {q.freq !== undefined && <span className="tag" title="how often this company asks it">🔥 freq {q.freq}</span>}
          </div>
          <div style={{ marginTop: 10 }}>
            <StatementView key={q.p.id} p={q.p} initial={session.mode === "oa" ? "oa" : "lc"} compact />
          </div>
          <p className="muted small" style={{ marginTop: 10 }}>Call signature: <code>{q.p.call.split("(")[0]}(…)</code> — keep the same name. Hidden tests include edge cases and random inputs.</p>
          {session.assist && (
            <div style={{ marginTop: 12 }}>
              <CodingAgent key={q.p.id} p={q.p} code={q.code} compact onUse={() => update({ agentUses: ref.current.qs[active].agentUses + 1 })} />
            </div>
          )}
        </div>
        <div>
          <div className="cm-wrap">
            <CodeMirror key={q.p.id} value={q.code} theme="dark" height="360px" extensions={[python()]} onChange={(v) => update({ code: v })} basicSetup={{ foldGutter: false }} />
          </div>
          <div className="row gap" style={{ marginTop: 8 }}>
            <button className="btn" onClick={() => run("run")} disabled={busy}>▶ Run sample tests</button>
            <button className="btn primary" onClick={() => run("submit")} disabled={busy}>{busy ? "Judging…" : "✓ Submit"}</button>
            <span className="muted small">attempts: {q.attempts}{q.agentUses ? ` · agent uses: ${q.agentUses}` : ""}</span>
          </div>
          {q.last && (
            <div className={"verdict " + (q.last.rows.every((r) => r.pass) ? "ok" : "bad")} style={{ marginTop: 10 }}>
              <div className="vhead">
                {q.last.kind === "submit"
                  ? q.last.rows.every((r) => r.pass)
                    ? `✅ Accepted — ${q.last.rows.length}/${q.last.rows.length} hidden tests${q.eff !== undefined ? ` · efficiency ×${q.eff.toFixed(1)} vs optimal` : ""}`
                    : `❌ Wrong answer — ${q.last.rows.filter((r) => r.pass).length}/${q.last.rows.length} tests pass`
                  : `Sample tests: ${q.last.rows.filter((r) => r.pass).length}/${q.last.rows.length} pass`}
              </div>
              {q.last.kind === "run" ? <TestTable rows={q.last.rows} /> : !q.last.rows.every((r) => r.pass) && <TestTable rows={q.last.rows.filter((r) => !r.pass).slice(0, 1)} />}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function scoreSession(sess: Sess) {
  const secs = Math.round((Date.now() - sess.start) / 1000);
  let got = 0, max = 0;
  const rows = sess.qs.map((x) => {
    const m = MULT[x.p.diff] * 100;
    max += m;
    let pts = 0;
    if (x.accepted) {
      pts = m;
      pts *= Math.max(0.5, 1 - 0.1 * Math.max(0, x.attempts - 1)); // wrong submissions
      if (x.eff !== undefined && x.eff > 2) pts *= 0.8; // works but not optimal
      pts *= Math.max(0.4, 1 - 0.1 * x.agentUses);
    } else pts = m * 0.4 * x.passRatio * Math.max(0.4, 1 - 0.1 * x.agentUses);
    got += pts;
    return { x, pts: Math.round(pts), max: Math.round(m) };
  });
  const score = Math.round((got / Math.max(1, max)) * 100);
  const verdict = score >= 85 ? "Strong Hire 🟢" : score >= 65 ? "Hire 🟢" : score >= 45 ? "Lean Hire 🟡" : score >= 25 ? "Lean No Hire 🟠" : "No Hire 🔴";
  return { score, verdict, rows, secs, solved: sess.qs.filter((x) => x.accepted).length };
}

function Report({ session, report, onAgain, onBack }: { session: Sess; report: ReturnType<typeof scoreSession>; onAgain: () => void; onBack: () => void }) {
  const feedback = useMemo(() => {
    const f: string[] = [];
    for (const { x } of report.rows) {
      const pt = patternById[x.p.pattern];
      if (!x.accepted) f.push(`Not solved: ${x.p.title}. Revise the ${pt.name} template, then retry it in Practice.`);
      else if (x.attempts > 2) f.push(`${x.p.title} took ${x.attempts} submissions — test edge cases (empty, one element, duplicates) before submitting.`);
      if (x.eff !== undefined && x.eff > 2) f.push(`${x.p.title} works but runs ×${x.eff.toFixed(1)} the optimal work — interviewers expect ${(x.p.approaches.find((a) => a[0].includes("✔")) ?? x.p.approaches[0])[2]}.`);
      if (x.agentUses > 2) f.push(`You leaned on the agent ${x.agentUses}× for ${x.p.title}. Next time try the Brainstorm hints only.`);
    }
    if (report.secs < MODES[session.mode].mins * 60 * 0.5 && report.solved === session.qs.length) f.push("Finished in under half the time — try the next round type or a harder company.");
    if (!f.length) f.push("Clean interview! Keep the streak going with a different company.");
    return f;
  }, [report, session]);
  return (
    <div>
      <div className="kicker">🎤 interview scorecard · {session.company === "__any" ? "any company" : session.company} · {MODES[session.mode].name}</div>
      <h1>{report.verdict} — {report.score}/100</h1>
      <p className="muted">Solved {report.solved}/{session.qs.length} in {mmss(report.secs)} {session.assist ? "· 🤖 agent allowed" : "· no assistance"}</p>
      <div className="card">
        <table className="tbl">
          <thead><tr><th>question</th><th>result</th><th>time to solve</th><th>submissions</th><th>efficiency</th><th>agent</th><th>points</th></tr></thead>
          <tbody>
            {report.rows.map(({ x, pts, max }) => (
              <tr key={x.p.id}>
                <td><Link to={`/p/${x.p.id}`}>{x.p.title}</Link> <span className="muted small">{worldById[x.p.world].icon}</span></td>
                <td>{x.accepted ? "✅ accepted" : x.attempts ? `⏳ ${Math.round(x.passRatio * 100)}% tests` : "— not attempted"}</td>
                <td className="mono small">{x.solvedAt ? mmss((x.solvedAt - session.start) / 1000) : "—"}</td>
                <td className="mono small">{x.attempts}</td>
                <td className="mono small">{x.eff === undefined ? "—" : x.eff <= 1.5 ? `✅ ×${x.eff.toFixed(1)}` : `🐢 ×${x.eff.toFixed(1)}`}</td>
                <td className="mono small">{x.agentUses}</td>
                <td className="mono">{pts}/{max}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card">
        <h3>🗣️ Interviewer feedback</h3>
        <ul className="tips">{feedback.map((f, i) => <li key={i}>{f}</li>)}</ul>
      </div>
      <div className="row gap" style={{ marginTop: 14 }}>
        <button className="btn primary" onClick={onAgain}>↺ Same company, new questions</button>
        <button className="btn" onClick={onBack}>Back to setup</button>
      </div>
    </div>
  );
}
