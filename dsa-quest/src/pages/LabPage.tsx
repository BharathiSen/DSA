import { useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { PROBLEMS, problemById } from "../data";
import { trace as runTrace } from "../engine/runner";
import type { TraceResult } from "../engine/types";
import { Player } from "../viz/Player";

const SAMPLE = `def bubble_sort(nums):
    n = len(nums)
    for i in range(n):
        for j in range(n - 1 - i):
            if nums[j] > nums[j + 1]:
                nums[j], nums[j + 1] = nums[j + 1], nums[j]
    return nums
`;

export default function LabPage() {
  const [code, setCode] = useState(SAMPLE);
  const [call, setCall] = useState("bubble_sort([5, 1, 4, 2, 8])");
  const [setup, setSetup] = useState<string | undefined>();
  const [tr, setTr] = useState<TraceResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [pick, setPick] = useState("");

  const run = async () => {
    setBusy(true);
    setErr("");
    try {
      setTr(await runTrace({ code, call, setup, max: 4000 }));
    } catch (e) {
      setErr(String((e as Error).message));
    }
    setBusy(false);
  };
  const load = (id: string) => {
    setPick(id);
    const p = problemById[id];
    if (!p) return;
    setCode(p.code);
    setCall(p.call);
    setSetup(p.setup);
    setTr(null);
  };

  return (
    <div>
      <div className="kicker">🔬 visualizer lab</div>
      <h1>Run any Python, line by line</h1>
      <p className="muted">
        Load any of your 160 problems or paste your own code. Helpers available: <code>build_list</code>, <code>to_list</code>, <code>build_tree</code>, <code>tree_to_list</code>, <code>ListNode</code>, <code>TreeNode</code>, <code>run_ops</code>, <code>inplace</code>, and the usual imports (<code>Counter</code>, <code>deque</code>, <code>heapq</code>…). Name variables <code>left/right/mid/i/j</code> and they appear as pointer arrows; <code>stack</code>, <code>q</code>, <code>heap</code>, <code>dp</code> get their own views.
      </p>
      <div className="row gap" style={{ margin: "10px 0" }}>
        <select value={pick} onChange={(e) => load(e.target.value)} style={{ maxWidth: 420 }}>
          <option value="">Load a problem…</option>
          {PROBLEMS.map((p) => (
            <option key={p.id} value={p.id}>
              #{p.order} {p.title}
            </option>
          ))}
        </select>
      </div>
      <div className="grid2">
        <div>
          <div className="cm-wrap">
            <CodeMirror value={code} theme="dark" height="320px" extensions={[python()]} onChange={setCode} basicSetup={{ foldGutter: false }} />
          </div>
        </div>
        <div className="card">
          <div className="kicker">call (a Python expression)</div>
          <input type="text" className="mono" style={{ width: "100%", marginTop: 6 }} value={call} onChange={(e) => setCall(e.target.value)} onKeyDown={(e) => e.key === "Enter" && run()} />
          <div className="row gap" style={{ marginTop: 10 }}>
            <button className="btn primary" onClick={run} disabled={busy}>{busy ? "Tracing…" : "▶ Trace it"}</button>
          </div>
          {err && <div className="errbox" style={{ marginTop: 10 }}>{err}</div>}
          <p className="muted small" style={{ marginTop: 10 }}>Up to 4000 traced steps. Infinite loops are stopped automatically.</p>
        </div>
      </div>
      {tr && (
        <div style={{ marginTop: 16 }}>
          <Player code={code} trace={tr} keyboard hints={pick ? problemById[pick]?.viz : undefined} />
        </div>
      )}
    </div>
  );
}
