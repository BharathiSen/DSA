import { Link } from "react-router-dom";
import type { Problem } from "../data/types";
import { rankOf, useStore, type PState } from "../game/progress";
import { MINIBOSS, patternById, WORLDS, PROBLEMS } from "../data";

export function Medal({ st }: { st?: PState }) {
  const r = rankOf(st);
  const label = { none: "", bronze: "B", silver: "S", gold: "G" }[r];
  const title = { none: "Not solved yet", bronze: "Bronze — solved", silver: "Silver — revised", gold: "Gold — mastered (revised + Line Detective + 2 predictions)" }[r];
  return (
    <span className={"medal " + r} title={title}>
      {label}
    </span>
  );
}

export function DiffTag({ d }: { d: Problem["diff"] }) {
  return <span className={"tag " + d.toLowerCase()}>{d}</span>;
}

export function SourceTag({ s }: { s: "notebook" | "tracker" | "both" }) {
  const label = { notebook: "📓 notebook", tracker: "📋 tracker", both: "📓+📋 both" }[s];
  return <span className={"tag src-" + s}>{label}</span>;
}

export function PatternLink({ id }: { id: string }) {
  const p = patternById[id];
  if (!p) return null;
  return (
    <Link to={`/codex/${id}`} className="tag" style={{ color: "var(--text)" }}>
      🧩 {p.name}
    </Link>
  );
}

export function LevelCard({ p, color }: { p: Problem; color?: string }) {
  const s = useStore();
  const st = s.p[p.id];
  const due = st?.d && st.next !== undefined && st.next <= Date.now();
  return (
    <Link to={`/p/${p.id}`} className={"level" + (p.boss ? " boss" : "")} style={color ? ({ "--wc": color } as React.CSSProperties) : undefined}>
      <span className="lnum">#{p.order}</span>
      <div className="grow">
        <div className="ltitle">
          {p.boss && "👑 "}
          {MINIBOSS.has(p.id) && "🛡️ "}
          {p.title}
        </div>
        <div className="lmeta">
          {p.lc ? <span className="tag">LC {p.lc}</span> : <span className="tag">Other</span>}
          <DiffTag d={p.diff} />
          {due && <span className="tag" style={{ color: "var(--amber)", borderColor: "var(--amber)" }}>⏰ review</span>}
        </div>
      </div>
      <Medal st={st} />
    </Link>
  );
}

export const PATTERN_ICON: Record<string, string> = {"python-basics": "🐍", "arrays-hashing": "🗂️", "freq": "🔢", "hash-lookup": "🔍", "hash-group": "🧺", "prefix": "➕", "bit": "💡", "two-pointers": "👉", "sliding-window": "🪟", "stack": "🥞", "binary-search": "🎯", "linked-list": "🔗", "trees": "🌳", "heap": "⛰️", "intervals": "📏", "greedy": "💰", "kadane": "📈", "backtracking": "🌀", "tries": "🔤", "graphs": "🕸️", "adv-graphs": "🛰️", "dp1": "🧮", "dp2": "🧊", "math": "📐"};

const FREE_KEY = "dsa-quest-free-roam";
export const isFreeRoam = () => localStorage.getItem(FREE_KEY) === "1";
export const setFreeRoam = (on: boolean) => localStorage.setItem(FREE_KEY, on ? "1" : "0");

/** A world unlocks when the previous world is at least half done (worlds 0–1 always open). */
export function worldUnlocked(idx: number, s: ReturnType<typeof useStore>) {
  if (idx <= 1 || isFreeRoam()) return true;
  const prev = WORLDS[idx - 1];
  const ps = PROBLEMS.filter((p) => p.world === prev.id);
  const done = ps.filter((p) => s.p[p.id]?.d).length;
  return done * 2 >= ps.length;
}
