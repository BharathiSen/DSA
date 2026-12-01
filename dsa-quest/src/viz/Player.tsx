import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { TraceResult } from "../engine/types";
import type { VizHint } from "../data/types";
import { buildScene } from "./scene";
import { SceneView } from "./Renderers";
import { CodeView } from "./CodeView";

export interface PlayerProps {
  code: string;
  trace: TraceResult | null;
  loading?: boolean;
  error?: string;
  hints?: VizHint[];
  title?: ReactNode;
  /** controlled step (for synced side-by-side) */
  idx?: number;
  onIdx?: (i: number) => void;
  marks?: Record<number, "removed" | "added" | "changed" | "hidden">;
  keyboard?: boolean;
  /** freeze UI at a step (predict game) */
  lockAt?: number;
  hideScene?: boolean;
  compact?: boolean;
  footer?: ReactNode;
}

export function Player(p: PlayerProps) {
  const [own, setOwn] = useState(0);
  const idx = p.idx ?? own;
  const setIdx = (i: number) => (p.onIdx ? p.onIdx(i) : setOwn(i));
  const steps = p.trace?.steps ?? [];
  const n = steps.length;
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(3);
  const ref = useRef(idx);
  ref.current = idx;

  useEffect(() => {
    if (p.idx === undefined) setOwn(0);
    setPlaying(false);
  }, [p.trace]); // eslint-disable-line react-hooks/exhaustive-deps

  const max = p.lockAt !== undefined ? Math.min(p.lockAt, n - 1) : n - 1;

  useEffect(() => {
    if (!playing) return;
    const ms = [900, 600, 380, 220, 110, 40][speed];
    const t = setInterval(() => {
      if (ref.current >= max) {
        setPlaying(false);
        return;
      }
      setIdx(ref.current + 1);
    }, ms);
    return () => clearInterval(t);
  }, [playing, speed, max]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!p.keyboard) return;
    const h = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || (e.target as HTMLElement)?.isContentEditable) return;
      if (e.key === "ArrowRight") {
        setIdx(Math.min(max, ref.current + 1));
        e.preventDefault();
      } else if (e.key === "ArrowLeft") {
        setIdx(Math.max(0, ref.current - 1));
        e.preventDefault();
      } else if (e.key === " ") {
        setPlaying((x) => !x);
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [p.keyboard, max]); // eslint-disable-line react-hooks/exhaustive-deps

  const step = steps[Math.min(idx, n - 1)];
  const scene = useMemo(() => (step ? buildScene(step, steps[idx - 1], p.hints) : null), [step, idx, steps, p.hints]);
  const hits = useMemo(() => {
    const h: Record<number, number> = {};
    for (let i = 0; i <= Math.min(idx, n - 1); i++) if (steps[i].e === "line") h[steps[i].ln] = (h[steps[i].ln] ?? 0) + 1;
    return h;
  }, [idx, steps, n]);

  const jumpToLine = (ln: number) => {
    for (let i = idx + 1; i <= max; i++) if (steps[i].ln === ln && steps[i].e === "line") return setIdx(i);
    for (let i = 0; i <= idx; i++) if (steps[i].ln === ln && steps[i].e === "line") return setIdx(i);
  };

  const evLabel = step ? (step.e === "call" ? `→ call ${step.fr[step.fr.length - 1]?.fn}()` : step.e === "return" ? `← return from ${step.fr[step.fr.length - 1]?.fn}()` : step.e === "exception" ? "⚠ exception" : `line ${step.ln}`) : "";
  const finished = n > 0 && idx >= n - 1;

  return (
    <div className={"player" + (p.compact ? " compact" : "")}>
      {p.title && <div className="player-title">{p.title}</div>}
      <div className="player-grid">
        <div className="pcode">
          <CodeView code={p.code} current={step?.ln} hits={hits} errLine={finished ? p.trace?.errLine : undefined} marks={p.marks} onLineClick={n ? jumpToLine : undefined} compact={p.compact} />
          {scene && scene.stack.length > 0 && (
            <div className="callstack">
              <div className="viz-label">call stack</div>
              {scene.stack.map((f, i) => (
                <div key={i} className={"frame" + (i === scene.stack.length - 1 ? " top" : "")} style={{ marginLeft: Math.min(i, 8) * 10 }}>
                  {f.fn}({f.args})
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="pviz">
          {p.loading && <Loading />}
          {p.error && <div className="errbox">{p.error}</div>}
          {!p.loading && p.trace && !p.hideScene && scene && <SceneView scene={scene} />}
          {scene?.ret !== undefined && <div className="retbox">↩ returns {scene.ret}</div>}
          {scene?.ex && <div className="errbox small">{scene.ex}</div>}
          {scene?.out && (
            <pre className="stdout">
              <span className="viz-label">printed</span>
              {"\n" + scene.out}
            </pre>
          )}
          {finished && p.trace && (
            <div className={"finalbox " + (p.trace.ok ? "ok" : "bad")}>
              {p.trace.ok ? (
                <>
                  ✅ Result: <code>{p.trace.repr}</code>
                </>
              ) : (
                <>❌ {p.trace.error}{p.trace.errLine ? ` (line ${p.trace.errLine})` : ""}</>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="controls">
        <button className="btn icon" onClick={() => setIdx(0)} disabled={!n} title="Restart">⏮</button>
        <button className="btn icon" onClick={() => setIdx(Math.max(0, idx - 1))} disabled={!n} title="Step back (←)">◀</button>
        <button className="btn icon primary" onClick={() => (finished ? (setIdx(0), setPlaying(true)) : setPlaying(!playing))} disabled={!n} title="Play / pause (space)">
          {playing ? "⏸" : "▶"}
        </button>
        <button className="btn icon" onClick={() => setIdx(Math.min(max, idx + 1))} disabled={!n} title="Step forward (→)">▶|</button>
        <button className="btn icon" onClick={() => setIdx(max)} disabled={!n} title="Jump to end">⏭</button>
        <input type="range" className="scrub" min={0} max={Math.max(0, max)} value={Math.min(idx, Math.max(0, max))} onChange={(e) => setIdx(+e.target.value)} />
        <span className="stepinfo">
          {n ? `${Math.min(idx + 1, n)}/${n}` : "–"} <span className="muted">{evLabel}</span>
        </span>
        <label className="speed" title="Speed">
          🐢
          <input type="range" min={0} max={5} value={speed} onChange={(e) => setSpeed(+e.target.value)} />
          🐇
        </label>
      </div>
      {p.trace?.limit && <div className="warnbox">Trace capped at {n} steps — showing the first part.</div>}
      {p.footer}
    </div>
  );
}

export function Loading() {
  return (
    <div className="loading">
      <div className="spinner" />
      <div>
        Booting the Python engine…
        <div className="muted small">First load downloads Python (~10 MB), then it's cached.</div>
      </div>
    </div>
  );
}
