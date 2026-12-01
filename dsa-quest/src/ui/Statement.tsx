import { useState, type ReactNode } from "react";
import type { Problem } from "../data/types";
import { STATEMENTS } from "../data/statements";
import examplesRaw from "../data/examples.json";

interface Gen {
  examples: { input: string; output: string }[];
  oa: { input: string[]; output: string; samples: { in: string; out: string }[] };
}
const EXAMPLES = examplesRaw as unknown as Record<string, Gen>;

/** `code` spans → <code> */
export function md(text: string): ReactNode {
  return text.split(/(`[^`]+`)/g).map((part, i) => (part.startsWith("`") && part.endsWith("`") ? <code key={i}>{part.slice(1, -1)}</code> : part));
}

export type StatementStyle = "lc" | "oa";

export function StatementView({ p, initial = "lc", compact }: { p: Problem; initial?: StatementStyle; compact?: boolean }) {
  const [style, setStyle] = useState<StatementStyle>(initial);
  const st = STATEMENTS[p.id];
  const gen = EXAMPLES[p.id];
  if (!st || !gen) return <p>{p.summary}</p>;
  return (
    <div className={"statement" + (compact ? " compact" : "")}>
      <div className="seg" style={{ marginBottom: 12 }}>
        <button className={"btn sm" + (style === "lc" ? " on" : "")} onClick={() => setStyle("lc")}>📋 LeetCode style</button>
        <button className={"btn sm" + (style === "oa" ? " on" : "")} onClick={() => setStyle("oa")}>📝 OA story style</button>
      </div>

      {style === "lc" ? (
        <>
          <p className="st-desc">{md(st.lc)}</p>
          {gen.examples.map((e, i) => (
            <div key={i} className="st-example">
              <div className="st-h">Example {i + 1}</div>
              <pre>
                <b>Input:</b> {e.input}
                {"\n"}
                <b>Output:</b> {e.output}
                {i === 0 && st.note ? (
                  <>
                    {"\n"}
                    <b>Explanation:</b> {st.note}
                  </>
                ) : null}
              </pre>
            </div>
          ))}
          <div className="st-h">Constraints</div>
          <ul className="st-cons">{st.cons.map((c, i) => <li key={i}><code>{c}</code></li>)}</ul>
        </>
      ) : (
        <>
          <div className="st-title">{st.title}</div>
          <p className="st-desc">{md(st.story)}</p>
          <div className="st-h">Input Format</div>
          <ul className="st-cons">{gen.oa.input.map((l, i) => <li key={i}>{md(l)}</li>)}</ul>
          <div className="st-h">Output Format</div>
          <p>{md(gen.oa.output)}</p>
          <div className="st-h">Constraints</div>
          <ul className="st-cons">{st.cons.map((c, i) => <li key={i}><code>{c}</code></li>)}</ul>
          {gen.oa.samples.map((smp, i) => (
            <div key={i} className="st-sample">
              <div>
                <div className="st-h">Sample Input {i}</div>
                <pre>{smp.in === "" ? " " : smp.in}</pre>
              </div>
              <div>
                <div className="st-h">Sample Output {i}</div>
                <pre>{smp.out}</pre>
              </div>
            </div>
          ))}
          {st.note && (
            <>
              <div className="st-h">Explanation 0</div>
              <p className="muted">{st.note}</p>
            </>
          )}
        </>
      )}
    </div>
  );
}
