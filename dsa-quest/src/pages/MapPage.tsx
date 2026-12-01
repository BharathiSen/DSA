import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PATTERNS, PROBLEMS, WORLDS, problemsOfWorld } from "../data";
import { dueReviews, importBackup, streak, useStore, xpOf } from "../game/progress";
import { isFreeRoam, setFreeRoam, worldUnlocked } from "../ui/common";

export default function MapPage() {
  const s = useStore();
  const [free, setFree] = useState(isFreeRoam());
  const fileRef = useRef<HTMLInputElement>(null);
  const done = PROBLEMS.filter((p) => s.p[p.id]?.d).length;
  const rev = PROBLEMS.filter((p) => s.p[p.id]?.r).length;
  const due = dueReviews(PROBLEMS, s);
  const next = PROBLEMS.find((p, i) => !s.p[p.id]?.d && worldUnlocked(WORLDS.findIndex((w) => w.id === p.world), s) && i >= 0);
  const dayIdx = Math.floor(Date.now() / 86400000);
  const potd = PATTERNS[dayIdx % PATTERNS.length];
  const [hideBanner, setHideBanner] = useState(localStorage.getItem("dsa-quest-import-dismissed") === "1");
  const imported = hideBanner;
  const dismiss = () => {
    localStorage.setItem("dsa-quest-import-dismissed", "1");
    setHideBanner(true);
  };

  const onFile = (f?: File) => {
    if (!f) return;
    f.text().then((t) => {
      try {
        importBackup(t, PROBLEMS);
        dismiss();
      } catch {
        alert("That file isn't a valid tracker / DSA Quest backup.");
      }
    });
  };

  return (
    <div>
      {!imported && (
        <div className="banner">
          <span>📥</span>
          <span className="grow">
            Your tracker's <b>52 already-solved</b> problems are pre-ticked. If you've ticked more since, import the tracker's <b>Export backup</b> JSON to sync Done / Revised / Notes.
          </span>
          <button className="btn sm primary" onClick={() => fileRef.current?.click()}>Import tracker backup</button>
          <button className="btn sm" onClick={dismiss}>Dismiss</button>
          <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={(e) => onFile(e.target.files?.[0])} />
        </div>
      )}
      <div className="hero">
        <div className="card">
          <div className="kicker">your interview prep, gamified</div>
          <h1>
            Master every pattern. <span>Clear every world.</span>
          </h1>
          <p className="muted">
            19 worlds · 160 levels · 24 patterns — built only from your DSA notebook and tracker. Every problem has a line-by-line Python visualizer, a Break-It lab, mini-games and company tags.
          </p>
          <div className="stats4">
            <div className="stat"><b>{done}</b><span>solved</span></div>
            <div className="stat"><b>{PROBLEMS.length - done}</b><span>left</span></div>
            <div className="stat"><b>{rev}</b><span>revised</span></div>
            <div className="stat"><b>{xpOf(s)}</b><span>XP</span></div>
          </div>
        </div>
        <div className="card">
          <div className="kicker">today's quests · 🔥 {streak(s)} day streak</div>
          <div style={{ marginTop: 10 }}>
            {next && (
              <Link className="quest" to={`/p/${next.id}`}>
                <span className="qi">⚔️</span>
                <span className="grow">
                  <b>Next level:</b> {next.title}
                  <div className="muted small">World {WORLDS.find((w) => w.id === next.world)?.n} · {next.diff}</div>
                </span>
                <span className="tag">+XP</span>
              </Link>
            )}
            {due.slice(0, 3).map((p) => (
              <Link className="quest" to={`/p/${p.id}?tab=practice`} key={p.id}>
                <span className="qi">⏰</span>
                <span className="grow">
                  <b>Review:</b> {p.title}
                  <div className="muted small">spaced repetition — re-solve from memory</div>
                </span>
              </Link>
            ))}
            {due.length > 3 && <div className="muted small" style={{ marginTop: 6 }}>+{due.length - 3} more reviews due — see Stats.</div>}
            <Link className="quest" to="/arena">
              <span className="qi">🏟️</span>
              <span className="grow">
                <b>Arena:</b> 20 rapid-fire pattern questions
                <div className="muted small">best score {s.arena?.best ?? 0} — beat it</div>
              </span>
            </Link>
            <Link className="quest" to={`/codex/${potd.id}`}>
              <span className="qi">🧩</span>
              <span className="grow">
                <b>Pattern of the day:</b> {potd.name}
                <div className="muted small">{potd.core}</div>
              </span>
            </Link>
          </div>
        </div>
      </div>

      <div className="section-title">
        <h2>🗺️ World Map</h2>
        <span className="muted small">worlds unlock when the previous one is half cleared</span>
        <label className="row gap small muted" style={{ marginLeft: "auto", cursor: "pointer" }}>
          <input type="checkbox" checked={free} onChange={(e) => { setFreeRoam(e.target.checked); setFree(e.target.checked); }} /> free roam (unlock all)
        </label>
      </div>
      <div className="worldmap">
        {WORLDS.map((w, i) => {
          const ps = problemsOfWorld(w.id);
          const d = ps.filter((p) => s.p[p.id]?.d).length;
          const unlocked = worldUnlocked(i, s) || free;
          const cleared = d === ps.length;
          return (
            <Link key={w.id} to={unlocked ? `/w/${w.id}` : "#"} onClick={(e) => !unlocked && e.preventDefault()} className={"wnode" + (unlocked ? "" : " locked") + (cleared ? " cleared" : "")} style={{ "--wc": w.color } as React.CSSProperties} title={unlocked ? "" : "Clear half of the previous world to unlock (or turn on free roam)"}>
              {!unlocked && <span className="lock">🔒</span>}
              <div className="row gap">
                <span className="wi">{w.icon}</span>
                <span className="wn">WORLD {w.n}</span>
                {cleared && <span className="tag" style={{ marginLeft: "auto", color: w.color, borderColor: w.color }}>CLEARED</span>}
              </div>
              <h3>{w.name}</h3>
              <div className="wb">{w.blurb}</div>
              <div className="wprog">
                <div className="bar">
                  <i style={{ width: `${(d / ps.length) * 100}%` }} />
                </div>
                {d}/{ps.length}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
