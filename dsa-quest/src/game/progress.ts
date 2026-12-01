// Game state: ticks, XP, streak, spaced revision. Saved in localStorage.
import { useSyncExternalStore } from "react";
import type { Problem } from "../data/types";

export interface PState {
  d?: boolean; // done (solved alone)
  r?: boolean; // revised
  n?: string; // notes
  doneAt?: number;
  stage?: number; // review stage 0..4
  next?: number; // next review due (ms)
  det?: number; // line detective wins
  pred?: number; // predict wins
  shuf?: number; // shuffle wins
  brk?: number; // things broken in Break It
  quiz?: boolean; // pattern recognized
  edge?: number; // edge-case hunter wins
  dry?: number; // dry-run tables completed
  cx?: number; // complexity guesses right
  boss?: number; // best boss-fight time (seconds)
}
export interface Store {
  v: 1;
  p: Record<string, PState>;
  earned: Record<string, number>;
  days: Record<string, number>; // yyyy-mm-dd -> xp earned that day
  sound: boolean;
  seeded?: boolean;
  arena?: { best: number; runs: number; history: { at: number; score: number; correct: number }[] };
  sims?: SimRecord[];
}

const KEY = "dsa-quest-v1";
const DAY = 86400000;
export const REVIEW_GAPS = [1, 3, 7, 21];

const load = (): Store => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "null");
    if (s && s.v === 1) return s;
  } catch {
    /* ignore */
  }
  return { v: 1, p: {}, earned: {}, days: {}, sound: true };
};

let store: Store = load();
const subs = new Set<() => void>();
const emit = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    /* storage full / private mode */
  }
  subs.forEach((f) => f());
};
const toasts = new Set<(t: Toast) => void>();
export interface Toast {
  text: string;
  xp?: number;
  big?: boolean;
}
export const onToast = (f: (t: Toast) => void) => {
  toasts.add(f);
  return () => {
    toasts.delete(f);
  };
};
const toast = (t: Toast) => toasts.forEach((f) => f(t));

export function useStore() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => store,
  );
}
export const getStore = () => store;

const today = () => new Date().toLocaleDateString("en-CA");

function mutate(fn: (s: Store) => void) {
  const next = structuredClone(store);
  fn(next);
  store = next;
  emit();
}

export function xpOf(s: Store = store) {
  return Object.values(s.earned).reduce((a, b) => a + b, 0);
}

export const LEVELS = [
  [0, "Rookie"],
  [150, "Script Kiddie"],
  [400, "Coder"],
  [800, "Pattern Hunter"],
  [1400, "Algo Knight"],
  [2200, "Graph Ranger"],
  [3200, "DP Sorcerer"],
  [4500, "Interview Ready"],
  [6000, "DSA Legend"],
] as const;

export function levelOf(xp: number) {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1][0]) i++;
  const cur = LEVELS[i][0];
  const nxt = i + 1 < LEVELS.length ? LEVELS[i + 1][0] : cur + 2000;
  return { level: i + 1, title: LEVELS[i][1], cur, nxt, pct: Math.min(1, (xp - cur) / (nxt - cur)) };
}

export const baseXP = (p: Problem) => ({ Easy: 10, Medium: 25, Hard: 50 })[p.diff] * (p.boss ? 2 : 1);

function award(s: Store, key: string, xp: number, text?: string, silent = false) {
  if (s.earned[key] !== undefined) return false;
  s.earned[key] = xp;
  const d = today();
  s.days[d] = (s.days[d] ?? 0) + xp;
  if (!silent && text) setTimeout(() => toast({ text, xp }), 0);
  return true;
}

/** First run: tick the problems the tracker says are already solved. */
export function seed(problems: Problem[], patternNames: Record<string, string> = {}) {
  ALL = problems;
  PNAME = patternNames;
  if (store.seeded) {
    if (!Object.keys(store.earned).some((k) => k.startsWith("badge:"))) mutate((s) => checkBadges(s, true));
    return;
  }
  mutate((s) => {
    let k = 0;
    for (const p of problems)
      if (p.pre) {
        const st = (s.p[p.id] ??= {});
        if (!st.d) {
          // already solved before DSA Quest: spread their first review over ~10 days (≈5 a day)
          st.d = true;
          st.doneAt = Date.now() - 7 * DAY;
          st.stage = 0;
          st.next = Date.now() + (k++ % 10) * DAY;
        }
        s.earned["done:" + p.id] = baseXP(p);
      }
    checkBadges(s, true);
    s.seeded = true;
  });
}

export function setDone(p: Problem, on: boolean) {
  mutate((s) => {
    const st = (s.p[p.id] ??= {});
    st.d = on;
    if (on) {
      st.doneAt = st.doneAt ?? Date.now();
      st.stage = st.stage ?? 0;
      st.next = st.next ?? Date.now() + DAY;
      award(s, "done:" + p.id, baseXP(p), `Solved ${p.title}! 🥉 Bronze`);
      checkBadges(s);
    } else {
      st.r = false;
    }
  });
}

export function setRevised(p: Problem, on: boolean) {
  mutate((s) => {
    const st = (s.p[p.id] ??= {});
    st.r = on;
    if (on) {
      st.d = true;
      award(s, "done:" + p.id, baseXP(p), undefined, true);
      award(s, "rev:" + p.id, Math.round(baseXP(p) / 2), `Revised ${p.title}! 🥈 Silver`);
    }
  });
}

/** Completed a spaced-repetition review. */
export function reviewDone(p: Problem) {
  mutate((s) => {
    const st = (s.p[p.id] ??= {});
    const stage = (st.stage ?? 0) + 1;
    st.stage = stage;
    st.next = stage < REVIEW_GAPS.length ? Date.now() + REVIEW_GAPS[stage] * DAY : undefined;
    if (st.doneAt && Date.now() - st.doneAt >= 6 * DAY) st.r = true;
    award(s, `review:${p.id}:${stage}`, 8, `Review streak on ${p.title} (stage ${stage}/4)`);
    if (st.r) award(s, "rev:" + p.id, Math.round(baseXP(p) / 2), `Revised ${p.title}! 🥈 Silver`);
  });
}

export function setNote(id: string, n: string) {
  mutate((s) => {
    (s.p[id] ??= {}).n = n;
  });
}

let ALL: Problem[] = [];
let PNAME: Record<string, string> = {};

/** Pattern badges: every problem whose PRIMARY pattern is pid is solved. */
export function badgeDone(pid: string, s: Store = store) {
  const ps = ALL.filter((p) => p.pattern === pid);
  return ps.length > 0 && ps.every((p) => s.p[p.id]?.d);
}
function checkBadges(s: Store, silent = false) {
  const pats = [...new Set(ALL.map((p) => p.pattern))];
  for (const pid of pats) if (badgeDone(pid, s)) award(s, "badge:" + pid, 30, `🏅 Badge unlocked: ${PNAME[pid] ?? pid}!`, silent);
}

export function bossWin(p: Problem, seconds: number, mini: boolean) {
  mutate((s) => {
    const st = (s.p[p.id] ??= {});
    st.boss = st.boss ? Math.min(st.boss, seconds) : seconds;
    award(s, "boss:" + p.id, mini ? 25 : 60, mini ? `🛡️ Mini-boss defeated: ${p.title}!` : `👑 BOSS DEFEATED: ${p.title}!`);
    if (!st.d) {
      st.d = true;
      st.doneAt = Date.now();
      st.stage = 0;
      st.next = Date.now() + DAY;
      award(s, "done:" + p.id, baseXP(p), undefined, true);
    }
    checkBadges(s);
  });
}

export interface SimRecord {
  at: number;
  company: string;
  mode: string;
  score: number;
  solved: number;
  total: number;
  assisted: boolean;
  secs: number;
  verdict: string;
  ids: string[];
}

export function simFinish(rec: SimRecord) {
  mutate((s) => {
    s.sims = [...(s.sims ?? []).slice(-29), rec];
    const xp = Math.round(rec.score / 5);
    const key = `sim:${rec.at}`;
    s.earned[key] = xp;
    const d = today();
    s.days[d] = (s.days[d] ?? 0) + xp;
    setTimeout(() => toast({ text: `🎤 Interview finished — ${rec.verdict}`, xp, big: rec.solved === rec.total }), 0);
  });
}

export function arenaFinish(score: number, correct: number) {
  mutate((s) => {
    const a = (s.arena ??= { best: 0, runs: 0, history: [] });
    const isBest = score > a.best;
    a.runs++;
    a.best = Math.max(a.best, score);
    a.history = [...a.history.slice(-19), { at: Date.now(), score, correct }];
    const xp = Math.min(40, correct * 2);
    s.earned[`arena:${a.runs}`] = xp;
    const d = today();
    s.days[d] = (s.days[d] ?? 0) + xp;
    setTimeout(() => toast({ text: isBest ? `🏟️ New Arena record: ${score}!` : `Arena run: ${score} points`, xp, big: isBest }), 0);
  });
}

export function gameWin(p: Problem, game: "det" | "pred" | "shuf" | "brk" | "quiz" | "edge" | "dry" | "cx") {
  mutate((s) => {
    const st = (s.p[p.id] ??= {});
    if (game === "quiz") {
      if (!st.quiz) award(s, "quiz:" + p.id, 5, "Pattern spotted! 🧠");
      st.quiz = true;
    } else {
      const n = (st[game] ?? 0) + 1;
      st[game] = n;
      const label = { det: "Line Detective", pred: "Prediction", shuf: "Code Shuffle", brk: "Broke it", edge: "Edge case found", dry: "Dry run nailed", cx: "Complexity called" }[game];
      const xp = { det: 6, pred: 6, shuf: 6, brk: 3, edge: 10, dry: 10, cx: 6 }[game];
      if (n <= 3) award(s, `${game}:${p.id}:${n}`, xp, `${label} +XP`);
    }
    if (isGold(st)) award(s, "gold:" + p.id, 20, `🥇 GOLD on ${p.title}!`);
  });
}

export function patternGameWin(patternId: string, game: string) {
  mutate((s) => {
    award(s, `pat:${game}:${patternId}`, 10, "Template mastered +XP");
  });
}

export const isGold = (st?: PState) => !!st && !!st.d && !!st.r && (st.det ?? 0) >= 1 && (st.pred ?? 0) >= 2;
export const rankOf = (st?: PState): "none" | "bronze" | "silver" | "gold" => (isGold(st) ? "gold" : st?.r ? "silver" : st?.d ? "bronze" : "none");

export function streak(s: Store = store) {
  let n = 0;
  const d = new Date();
  if (!s.days[today()]) d.setDate(d.getDate() - 1);
  while (s.days[d.toLocaleDateString("en-CA")]) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export function dueReviews(problems: Problem[], s: Store = store) {
  const now = Date.now();
  return problems.filter((p) => {
    const st = s.p[p.id];
    return st?.d && st.next !== undefined && st.next <= now;
  });
}

/** Import the old tracker's "Export backup" JSON ({id: {d, r, n}}) or a DSA Quest export. */
export function importBackup(json: string, problems: Problem[]) {
  if (/^\s*<(!doctype|html)/i.test(json))
    throw new Error("That's the tracker page itself, not a backup. Open dsa-tracker.html in the browser where you ticked problems, click \"Export backup\", and import the downloaded dsa-tracker-backup.json.");
  let data;
  try {
    data = JSON.parse(json);
  } catch {
    throw new Error("Not a valid backup file — choose the .json file from the tracker's \"Export backup\" (or a DSA Quest export).");
  }
  if (data && data.v === 1 && data.p) {
    store = data;
    emit();
    return { kind: "quest", count: Object.keys(data.p).length };
  }
  let count = 0;
  const byId = new Map(problems.map((p) => [p.id, p]));
  mutate((s) => {
    for (const [id, v] of Object.entries(data as Record<string, { d?: boolean; r?: boolean; n?: string }>)) {
      const p = byId.get(id);
      if (!p) continue;
      const st = (s.p[id] ??= {});
      if (v.d) {
        st.d = true;
        st.doneAt = st.doneAt ?? Date.now();
        st.stage = st.stage ?? 0;
        st.next = st.next ?? Date.now() + DAY;
        award(s, "done:" + id, baseXP(p), undefined, true);
      }
      if (v.r) {
        st.r = true;
        award(s, "rev:" + id, Math.round(baseXP(p) / 2), undefined, true);
      }
      if (v.n) st.n = v.n;
      count++;
    }
    checkBadges(s);
  });
  toast({ text: `Imported ${count} problems from your tracker`, big: true });
  return { kind: "tracker", count };
}

export function exportBackup() {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(store, null, 1)], { type: "application/json" }));
  a.download = `dsa-quest-backup-${today()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function toggleSound() {
  mutate((s) => {
    s.sound = !s.sound;
  });
}
