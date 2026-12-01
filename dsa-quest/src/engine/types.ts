// Serialized Python values coming from public/engine.py
export type PyPrim = null | boolean | number | string;
export type PyVal =
  | PyPrim
  | { t: "num"; v: string }
  | { t: "more" }
  | { t: "fn"; v: string }
  | { t: "repr"; v: string }
  | { t: "list" | "tuple" | "deque" | "set"; id: string; n: number; v: PyVal[] }
  | { t: "dict"; cls: string; id: string; n: number; v: [PyVal, PyVal][] }
  | { t: "ref"; id: string };

export interface HeapObj {
  cls: string;
  f: Record<string, PyVal>;
}
export type Heap = Record<string, HeapObj>;

export interface Frame {
  fn: string;
  ln: number;
  loc: Record<string, PyVal>;
}

export interface Step {
  e: "line" | "call" | "return" | "exception";
  ln: number;
  fr: Frame[];
  h: Heap;
  rv?: PyVal;
  ex?: string;
  o?: string;
}

export interface TraceResult {
  ok: boolean;
  limit?: boolean;
  phase?: string;
  error?: string;
  errLine?: number;
  count: number;
  hits: Record<string, number>;
  steps: Step[];
  result?: PyVal;
  rheap?: Heap;
  repr?: string;
  stdout?: string;
}

export type CountResult = Omit<TraceResult, "steps">;

export interface TestRow {
  call: string;
  refOk?: boolean;
  expected: string;
  got: string;
  pass: boolean;
  refSteps: number;
  steps: number;
  error?: string;
  errLine?: number;
  limit?: boolean;
}
export interface TestsResult {
  tests: TestRow[];
}
