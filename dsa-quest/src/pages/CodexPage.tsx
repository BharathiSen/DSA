import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { PATTERNS, patternById, problemsOfPattern, REFERENCE, WORLDS, worldById } from "../data";
import type { Variation } from "../data/types";
import { badgeDone, patternGameWin, useStore } from "../game/progress";
import { useTrace } from "../engine/useTrace";
import { Player } from "../viz/Player";
import { CodeShuffle } from "../viz/Games";
import { CodeView } from "../viz/CodeView";
import { LevelCard, PATTERN_ICON, SourceTag } from "../ui/common";

export function CodexPage() {
  const s = useStore();
  return (
    <div>
      <div className="kicker">📘 the codex</div>
      <h1>Boilerplate templates & core patterns</h1>
      <p className="muted">
        Your notebook's 15 patterns merged with your tracker's 18 topics — no duplicates: <b>24 pattern cards</b>. Each one has a runnable template you can watch line by line, its variations, "when the question says…" triggers, traps and a Code Shuffle drill.
      </p>
      <div className="row gap small" style={{ marginBottom: 6 }}>
        <SourceTag s="notebook" /> only in your notebook <SourceTag s="tracker" /> only in your tracker <SourceTag s="both" /> in both
      </div>

      <div className="grid2" style={{ marginTop: 16 }}>
        <div className="card">
          <h3>⏱️ How to calculate complexity</h3>
          <table className="tbl">
            <tbody>
              {REFERENCE.complexity.map(([a, b, c], i) => (
                <tr key={i}>
                  <td>{a}</td>
                  <td className="mono small muted">{b}</td>
                  <td className="mono small">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="muted small" style={{ marginTop: 8 }}>Letters: n = input size · u = distinct values · k = given number · m = word length · q = queries.</p>
        </div>
        <div className="card">
          <h3>🧠 OA memory trick — which subarray pattern?</h3>
          <table className="tbl">
            <thead>
              <tr><th>question says</th><th>use</th></tr>
            </thead>
            <tbody>
              {REFERENCE.oaTrick.map(([a, b, id], i) => (
                <tr key={i}>
                  <td>{a}</td>
                  <td><Link to={`/codex/${id}`}>{b}</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
          <h3 style={{ marginTop: 16 }}>🔎 All triggers, one table</h3>
          <TriggerSearch />
        </div>
      </div>

      {WORLDS.map((w) => (
        <div key={w.id}>
          <div className="section-title">
            <span style={{ fontSize: "1.3rem" }}>{w.icon}</span>
            <h2>World {w.n} · {w.name}</h2>
          </div>
          <div className="grid3">
            {w.patterns.filter((pid) => patternById[pid].world === w.id).map((pid) => {
              const pt = patternById[pid];
              const ps = problemsOfPattern(pid);
              const d = ps.filter((p) => s.p[p.id]?.d).length;
              return (
                <Link key={pid} to={`/codex/${pid}`} className="card" style={{ color: "var(--text)", textDecoration: "none", borderColor: s.earned[`pat:shuffle:${pid}`] ? w.color : undefined }}>
                  <div className="row gap" style={{ justifyContent: "space-between" }}>
                    <b>{PATTERN_ICON[pid]} {pt.name}</b>
                    <SourceTag s={pt.source} />
                  </div>
                  {badgeDone(pid, s) && <span className="tag" style={{ color: "#000", background: "var(--gold)", borderColor: "var(--gold)", marginTop: 6 }}>🏅 badge unlocked</span>}
                  <p className="muted small" style={{ margin: "6px 0" }}>{pt.core}</p>
                  <div className="wprog" style={{ "--wc": w.color } as React.CSSProperties}>
                    <div className="bar"><i style={{ width: `${ps.length ? (d / ps.length) * 100 : 0}%` }} /></div>
                    {d}/{ps.length} problems {s.earned[`pat:shuffle:${pid}`] ? "· 🧩✓" : ""}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function TriggerSearch() {
  const [q, setQ] = useState("");
  const rows = PATTERNS.flatMap((p) => p.triggers.map(([a, b]) => ({ a, b, p })));
  const f = q.trim().toLowerCase();
  const shown = f ? rows.filter((r) => (r.a + " " + r.b + " " + r.p.name).toLowerCase().includes(f)) : rows.slice(0, 8);
  return (
    <>
      <input type="search" placeholder='type a phrase from the question, e.g. "subarray", "kth", "prefix"…' value={q} onChange={(e) => setQ(e.target.value)} style={{ width: "100%", marginBottom: 8 }} />
      <table className="tbl">
        <tbody>
          {shown.slice(0, 14).map((r, i) => (
            <tr key={i}>
              <td>{r.a}</td>
              <td className="muted">{r.b}</td>
              <td><Link to={`/codex/${r.p.id}`} className="small">{r.p.name}</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
      {!f && <div className="muted small">…{rows.length} triggers in total — search to filter.</div>}
    </>
  );
}

export function PatternPage() {
  const { id = "" } = useParams();
  const pt = patternById[id];
  const s = useStore();
  if (!pt) return <div>Pattern not found. <Link to="/codex">Back</Link></div>;
  const w = worldById[pt.world];
  const ps = problemsOfPattern(pt.id);
  return (
    <div key={pt.id} style={{ "--wc": w.color } as React.CSSProperties}>
      <div className="row gap small">
        <Link to="/codex" className="muted">codex</Link>
        <span className="muted">/</span>
        <Link to={`/w/${w.id}`} style={{ color: w.color }}>{w.icon} {w.name}</Link>
      </div>
      <div className="whead" style={{ marginTop: 8 }}>
        <div className="row gap">
          <SourceTag s={pt.source} />
          <span className="tag">{ps.length} problems</span>
          {badgeDone(pt.id, s) ? <span className="tag" style={{ color: "#000", background: "var(--gold)", borderColor: "var(--gold)" }}>🏅 badge unlocked</span> : <span className="tag">🏅 badge: solve all {ps.filter((p) => p.pattern === pt.id).length} main problems</span>}
        </div>
        <h1 style={{ marginTop: 8 }}>{PATTERN_ICON[pt.id] ?? "🧩"} {pt.name}</h1>
        <p style={{ fontSize: "1.1rem" }}>
          <b>Core idea:</b> {pt.core}
        </p>
        <p className="muted small">⏱️ {pt.complexity}</p>
      </div>

      <div className="section-title"><h2>📐 Boilerplate template</h2><span className="muted small">learn this before any problem</span></div>
      {pt.call ? <TemplatePlayer code={pt.template} call={pt.call} setup={pt.setup} hints={pt.viz} /> : <CodeView code={pt.template} hideHits />}
      {!pt.call && <p className="muted small">This template reads from stdin, so it isn't animated here — try the variations below, or the problems.</p>}

      <div className="grid2" style={{ marginTop: 16 }}>
        <div className="card">
          <h3>🎯 When the question says…</h3>
          <table className="tbl">
            <tbody>
              {pt.triggers.map(([a, b], i) => <tr key={i}><td>{a}</td><td className="muted">→ {b}</td></tr>)}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h3>💡 Tips</h3>
          <ul className="tips">{pt.tips.map((t, i) => <li key={i}>{t}</li>)}</ul>
          <h3 style={{ marginTop: 12 }}>⚠️ Traps</h3>
          <ul className="tips">{pt.traps.map((t, i) => <li key={i}>{t}</li>)}</ul>
        </div>
      </div>

      {pt.variations && pt.variations.length > 0 && (
        <>
          <div className="section-title"><h2>🔀 Variations</h2></div>
          {pt.variations.map((v, i) => <VariationCard key={i} v={v} />)}
        </>
      )}

      <div className="section-title"><h2>🧩 Drill: rebuild the template</h2></div>
      <div className="card">
        <CodeShuffle code={pt.template} title="🧩 Template Shuffle" onWin={() => patternGameWin(pt.id, "shuffle")} />
      </div>

      <div className="section-title"><h2>⚔️ Problems using this pattern</h2></div>
      <div className="levels">
        {ps.map((p) => <LevelCard key={p.id} p={p} color={worldById[p.world].color} />)}
      </div>
    </div>
  );
}

function TemplatePlayer({ code, call, setup, hints }: { code: string; call: string; setup?: string; hints?: import("../data/types").VizHint[] }) {
  const { trace, loading, error } = useTrace(code, call, setup);
  return <Player code={code} trace={trace} loading={loading} error={error} hints={hints} keyboard title={<span className="mono small muted">{call}</span>} />;
}

function VariationCard({ v }: { v: Variation }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="card">
      <div className="row gap">
        <b>{v.name}</b>
        <span className="muted small grow">— use when {v.when}</span>
        {v.code && <button className="btn sm" onClick={() => setOpen(!open)}>{open ? "Hide" : "▶ Visualize"}</button>}
      </div>
      {v.code && !open && <div style={{ marginTop: 10 }}><CodeView code={v.code} hideHits compact /></div>}
      {v.code && v.call && open && <div style={{ marginTop: 10 }}><TemplatePlayer code={v.code} call={v.call} /></div>}
    </div>
  );
}
