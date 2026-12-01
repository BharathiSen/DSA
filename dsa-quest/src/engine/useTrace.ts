import { useEffect, useState } from "react";
import { trace, onEngineStatus, type EngineStatus } from "./runner";
import type { TraceResult } from "./types";

export function useTrace(code: string | null, call: string | null, setup?: string, max = 2500) {
  const [res, setRes] = useState<{ trace: TraceResult | null; loading: boolean; error?: string }>({ trace: null, loading: !!code });
  useEffect(() => {
    if (!code || !call) {
      setRes({ trace: null, loading: false });
      return;
    }
    let alive = true;
    setRes((r) => ({ trace: r.trace, loading: true }));
    trace({ code, call, setup, max })
      .then((t) => alive && setRes({ trace: t, loading: false }))
      .catch((e) => alive && setRes({ trace: null, loading: false, error: String(e.message ?? e) }));
    return () => {
      alive = false;
    };
  }, [code, call, setup, max]);
  return res;
}

export function useEngineStatus() {
  const [s, setS] = useState<EngineStatus>("idle");
  useEffect(() => onEngineStatus(setS), []);
  return s;
}
