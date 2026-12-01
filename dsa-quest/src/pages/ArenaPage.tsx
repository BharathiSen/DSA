import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PATTERNS, patternById, PROBLEMS, WORLDS } from "../data";
import type { Problem } from "../data/types";
import { arenaFinish, useStore } from "../game/progress";

const ROUND = 20;
const SECS = 15;

interface Q {
  p: Problem;
  options: string[];
}
interface A {
  q: Q;
  pick: string | null;
  ok: boolean;
  pts: number;
}

const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

function makeRound(world: string): Q[] {
  const pool = PROBLEMS.filter((p) => p.pattern !== "python-basics" && (world === "all" || p.world === world));
  return shuffle(pool)
    .slice(0, ROUND)
    .map((p) => {
      const others = shuffle(PATTERNS.filter((x) => x.id !== p.pattern && x.id !== p.alt && x.id !== "python-basics")).slice(0, 3).map((x) => x.id);
      return { p, options: shuffle([p.pattern, ...others]) };
    });
}

export default function ArenaPage() {
  const s = useStore();
  const [world, setWorld] = useState("all");
  const [qs, setQs] = useState<Q[] | null>(null);
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(SECS);
  const [answers, setAnswers] = useState<A[]>([]);
  const [flash, setFlash] = useState<A | null>(null);
  const done = qs !== null && i >= qs.length;
  const finished = useRef(false);

  const answer = (pick: string | null) => {
    if (!qs || flash) return;
    const q = qs[i];
    const ok = pick !== null && (pick === q.p.pattern || pick === q.p.alt);
    const a = { q, pick, ok, pts: ok ? 10 + Math.max(0, Math.round(left)) : 0 };
    setFlash(a);
    setAnswers((x) => [...x, a]);
    setTimeout(() => {
      setFlash(null);
      setI((x) => x + 1);
      setLeft(SECS);
    }, ok ? 650 : 1500);
  };

  useEffect(() => {
    if (!qs || done || flash) return;
    const t = setInterval(() => setLeft((x) => x - 0.1), 100);
    return () => clearInterval(t);
  }, [qs, done, flash, i]);
  useEffect(() => {
    if (qs && !done && !flash && left <= 0) answer(null);
  }, [left]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (done && !finished.current) {
      finished.current = true;
      arenaFinish(answers.reduce((a, b) => a + b.pts, 0), answers.filter((a) => a.ok).length);
    }
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => {
    finished.current = false;
    setQs(makeRound(world));
    setI(0);
    setLeft(SECS);
    setAnswers([]);
  };
  const score = answers.reduce((a, b) => a + b.pts, 0);

  if (!qs) {
    return (
      <div>
        <div className="kicker">🏟️ pattern recognition arena</div>
        <h1>Which pattern cracks it? — {ROUND} questions, {SECS}s each</h1>
        <p className="muted">
          You'll see only the problem statement (no title). Pick the pattern before the timer runs out. Correct = 10 points + 1 per second left. This is the reflex online assessments test hardest.
        </p>
        <div className="card row gap" style={{ marginTop: 14 }}>
          <span>🏆 Best: <b className="mono">{s.arena?.best ?? 0}</b></span>
          <span className="muted">· runs: {s.arena?.runs ?? 0}</span>
          <select value={world} onChange={(e) => setWorld(e.target.value)} style={{ marginLeft: "auto" }}>
            <option value="all">All worlds</option>
            {WORLDS.filter((w) => w.id !== "basics").map((w) => <option key={w.id} value={w.id}>{w.icon} {w.name}</option>)}
          </select>
          <button className="btn primary" onClick={start}>▶ Enter the arena</button>
        </div>
        {s.arena && s.arena.history.length > 0 && (
          <div className="card" style={{ marginTop: 14 }}>
            <h3>📈 Your last runs</h3>
            <div className="bars">
              {s.arena.history.map((h, k) => <div key={k} style={{ height: `${(h.score / Math.max(1, s.arena!.best)) * 100}%` }} title={`${h.score} pts · ${h.correct}/${ROUND}`} />)}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (done) {
    const correct = answers.filter((a) => a.ok).length;
    return (
      <div>
        <div className="kicker">🏟️ arena — results</div>
        <h1>{score} points · {correct}/{answers.length} correct {score >= (s.arena?.best ?? 0) && score > 0 ? "🏆 NEW BEST" : ""}</h1>
        <div className="row gap" style={{ margin: "10px 0 16px" }}>
          <button className="btn primary" onClick={start}>↺ Play again</button>
          <button className="btn" onClick={() => setQs(null)}>Back</button>
        </div>
        <div className="card">
          <table className="tbl">
            <thead><tr><th></th><th>problem</th><th>answer</th><th>you picked</th></tr></thead>
            <tbody>
              {answers.map((a, k) => (
                <tr key={k}>
                  <td>{a.ok ? "✅" : "❌"}</td>
                  <td><Link to={`/p/${a.q.p.id}`}>{a.q.p.title}</Link></td>
                  <td><Link to={`/codex/${a.q.p.pattern}`}>{patternById[a.q.p.pattern].name}</Link></td>
                  <td className="muted">{a.pick ? patternById[a.pick].name : "⏰ timeout"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  const q = qs[i];
  return (
    <div style={{ maxWidth: 820, margin: "0 auto" }}>
      <div className="row gap">
        <span className="kicker">question {i + 1} / {qs.length}</span>
        <span className="mono" style={{ marginLeft: "auto" }}>⚡ {score} pts</span>
      </div>
      <div className="arena-timer" style={{ margin: "10px 0 16px" }}><i style={{ width: `${(Math.max(0, left) / SECS) * 100}%` }} /></div>
      <div className="card">
        <div className="arena-q">{q.p.summary}</div>
        <div className="muted small mono" style={{ marginTop: 8 }}>{q.p.example}</div>
      </div>
      <div className="quiz">
        {q.options.map((o) => (
          <button key={o} className={"opt" + (flash ? (o === q.p.pattern || o === q.p.alt ? " right" : o === flash.pick ? " wrong" : "") : "")} onClick={() => answer(o)}>
            {patternById[o].name}
          </button>
        ))}
      </div>
      {flash && (
        <div className="qmsg" style={{ marginTop: 10 }}>
          {flash.ok ? `✅ +${flash.pts}` : "❌"} — it was <b>{q.p.title}</b> ({patternById[q.p.pattern].name})
        </div>
      )}
    </div>
  );
}
