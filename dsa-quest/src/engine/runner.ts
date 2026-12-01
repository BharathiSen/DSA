// Talks to the Pyodide worker (public/pyworker.js). Restarts it if a run hangs.
import type { TraceResult, TestsResult, CountResult } from "./types";

type Pending = { resolve: (v: unknown) => void; reject: (e: Error) => void; timer: number };

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<number, Pending>();
let readyPromise: Promise<void> | null = null;
let readyResolve: (() => void) | null = null;
const listeners = new Set<(s: EngineStatus) => void>();

export type EngineStatus = "idle" | "loading" | "ready" | "error";
let status: EngineStatus = "idle";
let fatal = "";

function setStatus(s: EngineStatus) {
  status = s;
  listeners.forEach((l) => l(s));
}

export function onEngineStatus(fn: (s: EngineStatus) => void) {
  listeners.add(fn);
  fn(status);
  return () => {
    listeners.delete(fn);
  };
}
export const engineError = () => fatal;

function boot() {
  setStatus("loading");
  worker = new Worker(new URL(import.meta.env.BASE_URL + "pyworker.mjs", location.href), { type: "module" });
  readyPromise = new Promise<void>((r) => (readyResolve = r));
  worker.onmessage = (e: MessageEvent) => {
    const m = e.data;
    if (m.id === 0) {
      if (m.ready) {
        setStatus("ready");
        readyResolve?.();
      } else if (m.fatal) {
        fatal = m.fatal;
        setStatus("error");
      }
      return;
    }
    const p = pending.get(m.id);
    if (!p) return;
    pending.delete(m.id);
    clearTimeout(p.timer);
    if (m.ok) p.resolve(m.data);
    else p.reject(new Error(m.error));
  };
  worker.onerror = (e) => {
    fatal = e.message || "Python engine failed to start (are you offline?)";
    setStatus("error");
  };
}

export function warmUp() {
  if (!worker) boot();
  return readyPromise!;
}

function restart() {
  worker?.terminate();
  worker = null;
  pending.forEach((p) => p.reject(new Error("Timed out — the code ran too long, so the engine was restarted.")));
  pending.clear();
  boot();
}

function call<T>(fn: string, args: unknown, timeoutMs = 20000): Promise<T> {
  if (!worker) boot();
  const id = nextId++;
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      if (pending.has(id)) restart();
    }, timeoutMs + (status === "ready" ? 0 : 60000));
    pending.set(id, { resolve: resolve as (v: unknown) => void, reject, timer });
    worker!.postMessage({ id, fn, args });
  });
}

export interface RunArgs {
  code: string;
  call: string;
  setup?: string;
  max?: number;
}

const cache = new Map<string, Promise<TraceResult>>();

export function trace(a: RunArgs): Promise<TraceResult> {
  const key = JSON.stringify(a);
  const hit = cache.get(key);
  if (hit) return hit;
  const p = call<TraceResult>("trace", a).catch((e) => {
    cache.delete(key);
    throw e;
  });
  cache.set(key, p);
  if (cache.size > 60) cache.delete(cache.keys().next().value!);
  return p;
}

export function countSteps(a: RunArgs): Promise<CountResult> {
  return call<CountResult>("count", a);
}

export function runTests(a: { ref: string; code: string; calls: string[]; setup?: string; cmp?: string; max?: number }) {
  return call<TestsResult>("tests", a, 30000);
}

export const engineStatus = () => status;
