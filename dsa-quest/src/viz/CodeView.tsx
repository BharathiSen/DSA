import { Fragment, type ReactNode } from "react";

const KW = new Set("def return if elif else for while in not and or is None True False class import from as with try except finally raise break continue pass lambda yield global nonlocal del assert".split(" "));
const BUILTIN = new Set("len range enumerate zip sorted sum min max abs print list dict set tuple int str float map filter reversed any all ord chr divmod pow isinstance super self Counter defaultdict deque heapq heappush heappop heapify bisect_left bisect_right math inf".split(" "));

export function highlight(line: string): ReactNode {
  const out: ReactNode[] = [];
  const re = /(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|(\s+)|(.)/g;
  let m: RegExpExecArray | null;
  let k = 0;
  let prevDef = false;
  while ((m = re.exec(line))) {
    const [t, com, str, num, id] = m;
    if (com) out.push(<span key={k++} className="tk-com">{com}</span>);
    else if (str) out.push(<span key={k++} className="tk-str">{str}</span>);
    else if (num) out.push(<span key={k++} className="tk-num">{num}</span>);
    else if (id) {
      if (prevDef) out.push(<span key={k++} className="tk-fn">{id}</span>);
      else if (KW.has(id)) out.push(<span key={k++} className="tk-kw">{id}</span>);
      else if (BUILTIN.has(id)) out.push(<span key={k++} className="tk-bi">{id}</span>);
      else out.push(<Fragment key={k++}>{id}</Fragment>);
      prevDef = id === "def" || id === "class";
      continue;
    } else out.push(<Fragment key={k++}>{t}</Fragment>);
    if (!/^\s+$/.test(t)) prevDef = false;
  }
  return out;
}

export interface CodeViewProps {
  code: string;
  current?: number;
  hits?: Record<number, number>;
  errLine?: number;
  marks?: Record<number, "removed" | "added" | "changed" | "hidden">;
  onLineClick?: (ln: number) => void;
  lineAction?: (ln: number) => ReactNode;
  hideHits?: boolean;
  compact?: boolean;
}

export function CodeView({ code, current, hits, errLine, marks, onLineClick, lineAction, hideHits, compact }: CodeViewProps) {
  const lines = code.replace(/\n$/, "").split("\n");
  return (
    <div className={"code" + (compact ? " compact" : "")}>
      {lines.map((l, i) => {
        const ln = i + 1;
        const h = hits?.[ln];
        const mk = marks?.[ln];
        return (
          <div key={i} className={"cl" + (ln === current ? " cur" : "") + (ln === errLine ? " err" : "") + (mk ? " " + mk : "")} onClick={onLineClick ? () => onLineClick(ln) : undefined}>
            <span className="ln">{ln}</span>
            {!hideHits && <span className={"hits" + (h ? " on" : "")}>{h ? "×" + h : ""}</span>}
            <span className="src">{mk === "hidden" ? <span className="hiddenline">{l.match(/^\s*/)![0]}{"█".repeat(18)}</span> : highlight(l) }</span>
            {lineAction && <span className="lact">{lineAction(ln)}</span>}
          </div>
        );
      })}
    </div>
  );
}
