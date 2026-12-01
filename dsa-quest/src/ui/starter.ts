/** Builds a starter skeleton (signatures + pass) from a reference solution. */
export function starter(code: string) {
  const out: string[] = [];
  for (const l of code.split("\n")) {
    if (/^\s*(def|class) /.test(l) || /^import |^from /.test(l)) {
      out.push(l);
      if (/^\s*def /.test(l)) out.push(l.match(/^\s*/)![0] + "    pass", "");
    }
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n");
}
