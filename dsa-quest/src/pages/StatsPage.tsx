import { useRef } from "react";
import { Link } from "react-router-dom";
import { MINIBOSS, PATTERNS, PROBLEMS, problemsOfPattern, WORLDS, problemsOfWorld } from "../data";
import { badgeDone, dueReviews, exportBackup, importBackup, levelOf, rankOf, streak, toggleSound, useStore, xpOf } from "../game/progress";
import { PATTERN_ICON } from "../ui/common";
import { LevelCard } from "../ui/common";

export default function StatsPage() {
  const s = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const xp = xpOf(s);
  const lv = levelOf(xp);
  const ranks = { bronze: 0, silver: 0, gold: 0, none: 0 };
  PROBLEMS.forEach((p) => ranks[rankOf(s.p[p.id])]++);
  const days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    const k = d.toLocaleDateString("en-CA");
    return { k, v: s.days[k] ?? 0 };
  });
  const maxDay = Math.max(1, ...days.map((d) => d.v));
  const pats = PATTERNS.map((pt) => {
    const ps = problemsOfPattern(pt.id);
    const d = ps.filter((p) => s.p[p.id]?.d).length;
    return { pt, n: ps.length, d, pct: ps.length ? d / ps.length : 1 };
  }).filter((x) => x.n > 0);
  const weakest = [...pats].sort((a, b) => a.pct - b.pct || b.n - a.n).slice(0, 5);
  const due = dueReviews(PROBLEMS, s);

  return (
    <div>
      <div className="kicker">📊 your stats</div>
      <h1>Lv {lv.level} · {lv.title}</h1>
      <div className="stats4" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))" }}>
        <div className="stat"><b>{xp}</b><span>XP</span></div>
        <div className="stat"><b>🔥 {streak(s)}</b><span>day streak</span></div>
        <div className="stat"><b style={{ color: "var(--bronze)" }}>{ranks.bronze}</b><span>bronze</span></div>
        <div className="stat"><b style={{ color: "var(--silver)" }}>{ranks.silver}</b><span>silver</span></div>
        <div className="stat"><b style={{ color: "var(--gold)" }}>{ranks.gold}</b><span>gold</span></div>
        <div className="stat"><b>{ranks.none}</b><span>untouched</span></div>
      </div>

      <div className="section-title"><h2>🟨 Mastery heatmap</h2><span className="muted small">all 160 levels in solve order — hover for name</span></div>
      <div className="card">
        <div className="heat">
          {PROBLEMS.map((p) => (
            <Link key={p.id} to={`/p/${p.id}`} className={rankOf(s.p[p.id])} title={`#${p.order} ${p.title}`} />
          ))}
        </div>
      </div>

      <div className="grid2" style={{ marginTop: 14 }}>
        <div className="card">
          <h3>📈 XP — last 30 days</h3>
          <div className="bars">
            {days.map((d) => <div key={d.k} style={{ height: `${(d.v / maxDay) * 100}%` }} title={`${d.k}: ${d.v} XP`} />)}
          </div>
        </div>
        <div className="card">
          <h3>🎯 Weakest patterns — train these next</h3>
          {weakest.map(({ pt, n, d, pct }) => (
            <div key={pt.id} style={{ margin: "8px 0" }}>
              <div className="row gap small"><Link to={`/codex/${pt.id}`} className="grow">{pt.name}</Link><span className="muted">{d}/{n}</span></div>
              <div className="pbar"><i style={{ width: `${pct * 100}%`, background: "var(--pink)" }} /></div>
            </div>
          ))}
        </div>
      </div>

      <div className="section-title"><h2>🏅 Pattern badges</h2><span className="muted small">solve every problem whose main pattern it is</span></div>
      <div className="badges">
        {PATTERNS.filter((pt) => PROBLEMS.some((p) => p.pattern === pt.id)).map((pt) => {
          const ps = PROBLEMS.filter((p) => p.pattern === pt.id);
          const d = ps.filter((p) => s.p[p.id]?.d).length;
          const on = badgeDone(pt.id, s);
          return (
            <Link key={pt.id} to={`/codex/${pt.id}`} className={"badge" + (on ? " on" : "")} title={pt.name}>
              <div className="bi">{PATTERN_ICON[pt.id] ?? "🧩"}</div>
              <div className="bn">{pt.name.split(" (")[0]}</div>
              <div className="muted small">{on ? "UNLOCKED" : `${d}/${ps.length}`}</div>
            </Link>
          );
        })}
      </div>

      <div className="section-title"><h2>⚔️ Bosses</h2><span className="muted small">👑 world bosses · 🛡️ pattern mini-bosses — beat them in Practice against the clock</span></div>
      <div className="card">
        <div className="row gap">
          {PROBLEMS.filter((p) => p.boss || MINIBOSS.has(p.id)).map((p) => {
            const t = s.p[p.id]?.boss;
            return (
              <Link key={p.id} to={`/p/${p.id}?tab=practice`} className="tag" style={t ? { color: "#000", background: p.boss ? "var(--pink)" : "var(--violet)", borderColor: "transparent" } : undefined} title={t ? `defeated in ${Math.floor(t / 60)}m ${t % 60}s` : "not defeated"}>
                {p.boss ? "👑" : "🛡️"} {p.title}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="section-title"><h2>🗺️ Worlds</h2></div>
      <div className="card">
        {WORLDS.map((w) => {
          const ps = problemsOfWorld(w.id);
          const d = ps.filter((p) => s.p[p.id]?.d).length;
          const r = ps.filter((p) => s.p[p.id]?.r).length;
          return (
            <div key={w.id} className="row gap" style={{ margin: "6px 0" }}>
              <Link to={`/w/${w.id}`} style={{ width: 230, color: w.color }}>{w.icon} {w.n}. {w.name}</Link>
              <div className="pbar grow"><i style={{ width: `${(d / ps.length) * 100}%`, background: w.color }} /></div>
              <span className="mono small" style={{ width: 120, textAlign: "right" }}>{d}/{ps.length} · rev {r}</span>
            </div>
          );
        })}
      </div>

      <div className="section-title"><h2>⏰ Revision queue ({due.length} due)</h2><span className="muted small">spaced repetition: 1 → 3 → 7 → 21 days</span></div>
      <div className="levels">
        {due.slice(0, 24).map((p) => <LevelCard key={p.id} p={p} />)}
        {due.length === 0 && <div className="muted">Nothing due. 🎉</div>}
      </div>

      <div className="section-title"><h2>💾 Data</h2></div>
      <div className="card row gap">
        <button className="btn" onClick={exportBackup}>⬇ Export backup</button>
        <button className="btn" onClick={() => fileRef.current?.click()}>⬆ Import (tracker or DSA Quest backup)</button>
        <input ref={fileRef} type="file" accept=".json" hidden onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) f.text().then((t) => { try { importBackup(t, PROBLEMS); } catch (err) { alert((err as Error).message); } });
        }} />
        <button className="btn" onClick={toggleSound}>{s.sound ? "🔊 Sound on" : "🔇 Sound off"}</button>
        <span className="muted small">Progress lives in this browser's storage — export a backup before switching devices.</span>
      </div>
    </div>
  );
}
