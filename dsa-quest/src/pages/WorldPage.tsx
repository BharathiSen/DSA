import { Link, useParams } from "react-router-dom";
import { patternById, problemsOfWorld, worldById, WORLDS } from "../data";
import { useStore } from "../game/progress";
import { LevelCard, SourceTag } from "../ui/common";

export default function WorldPage() {
  const { id = "" } = useParams();
  const w = worldById[id];
  const s = useStore();
  if (!w) return <div>World not found. <Link to="/">Back to map</Link></div>;
  const ps = problemsOfWorld(w.id);
  const d = ps.filter((p) => s.p[p.id]?.d).length;
  const prev = WORLDS[w.n - 1];
  const next = WORLDS[w.n + 1];
  return (
    <div style={{ "--wc": w.color } as React.CSSProperties}>
      <div className="whead">
        <div className="row gap">
          <Link to="/" className="muted small">← map</Link>
          <span className="kicker" style={{ color: w.color }}>World {w.n}</span>
        </div>
        <h1>
          {w.icon} {w.name}
        </h1>
        <p className="muted">{w.blurb}</p>
        <div className="wprog" style={{ maxWidth: 420 }}>
          <div className="bar">
            <i style={{ width: `${(d / ps.length) * 100}%` }} />
          </div>
          {d}/{ps.length} cleared
        </div>
      </div>

      <div className="section-title">
        <h2>🧩 Patterns in this world</h2>
        <span className="muted small">learn the template first, then fight the levels</span>
      </div>
      <div className="grid3">
        {w.patterns.map((pid) => {
          const pt = patternById[pid];
          return (
            <Link key={pid} to={`/codex/${pid}`} className="card" style={{ color: "var(--text)", textDecoration: "none" }}>
              <div className="row gap" style={{ justifyContent: "space-between" }}>
                <b>{pt.name}</b>
                <SourceTag s={pt.source} />
              </div>
              <p className="muted small" style={{ marginTop: 6 }}>{pt.core}</p>
              <span className="small">Open template + visualizer →</span>
            </Link>
          );
        })}
      </div>

      <div className="section-title">
        <h2>⚔️ Levels</h2>
        <span className="muted small">in your tracker's solve order · 👑 = boss</span>
      </div>
      <div className="levels">
        {ps.map((p) => (
          <LevelCard key={p.id} p={p} color={w.color} />
        ))}
      </div>
      <div className="row gap" style={{ marginTop: 24, justifyContent: "space-between" }}>
        {prev ? <Link className="btn" to={`/w/${prev.id}`}>← {prev.icon} {prev.name}</Link> : <span />}
        {next ? <Link className="btn" to={`/w/${next.id}`}>{next.icon} {next.name} →</Link> : <span />}
      </div>
    </div>
  );
}
