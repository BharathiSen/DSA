export type Diff = "Easy" | "Medium" | "Hard";

/** Optional hints that tell the visualizer how to draw specific variables. Everything else is auto-detected. */
export type VizHint =
  | { kind: "array"; v: string; ptr?: string[]; win?: [string, string]; label?: string }
  | { kind: "grid"; v: string; cell?: [string, string]; label?: string }
  | { kind: "stack"; v: string }
  | { kind: "queue"; v: string }
  | { kind: "heap"; v: string; max?: boolean }
  | { kind: "graph"; v: string; visited?: string; directed?: boolean }
  | { kind: "intervals"; v: string }
  | { kind: "bits"; v: string; width?: number }
  | { kind: "hide"; v: string[] };

/** [label, idea, time, space, why-not / note] */
export type Approach = [string, string, string, string, string];

export interface WhatIf {
  /** Short "What if…" question */
  q: string;
  /** exact text in code to replace (first occurrence) */
  find: string;
  /** replacement text ("" deletes). Use "pass" to keep the block valid. */
  repl: string;
  /** what goes wrong and why */
  why: string;
}

export interface Problem {
  id: string; // tracker id: "1", "560", "x-counter"
  order: number; // tracker solve order (#). 0 = notebook bonus
  lc?: number;
  title: string;
  world: string;
  pattern: string; // primary pattern id (Codex)
  alt?: string; // secondary pattern (e.g. notebook pattern when the tracker topic differs)
  diff: Diff;
  pre?: boolean; // already solved per tracker
  boss?: boolean;
  link?: string; // non-LC problems
  summary: string;
  example: string;
  approaches: Approach[];
  code: string;
  call: string; // demo call (Python expression)
  tests?: string[]; // extra Python expressions; expected output comes from the reference solution
  cmp?: "exact" | "sorted" | "deep" | "float" | "set";
  setup?: string;
  viz?: VizHint[];
  whatIf: WhatIf[];
  tips: string[];
  say?: string; // what to say to the interviewer
  /** brute-force version (same function name) — from data/race.ts */
  brute?: string;
  /** Python call with {n} = input size, for the Complexity Race */
  gen?: string;
  sizes?: number[];
}

export interface Variation {
  name: string;
  when: string;
  code?: string;
  call?: string;
}

export interface Pattern {
  id: string;
  name: string;
  world: string;
  source: "notebook" | "tracker" | "both";
  core: string; // one-line core idea
  template: string; // python boilerplate
  call?: string; // demo call for the template visualizer
  setup?: string;
  viz?: VizHint[];
  variations?: Variation[];
  triggers: [string, string][]; // [question says, use]
  tips: string[];
  traps: string[];
  complexity: string;
}

export interface World {
  id: string;
  n: number; // world number on map
  name: string;
  color: string;
  icon: string;
  blurb: string;
  patterns: string[];
}
