/** Marks lines of `b` that are new/changed compared to `a` (LCS line diff). Also returns removed count. */
export function diffMarks(a: string, b: string) {
  const A = a.replace(/\n$/, "").split("\n");
  const B = b.replace(/\n$/, "").split("\n");
  const n = A.length, m = B.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const marks: Record<number, "added" | "changed"> = {};
  let i = 0, j = 0, removed = 0;
  while (i < n && j < m) {
    if (A[i] === B[j]) {
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      removed++;
      i++;
    } else {
      marks[j + 1] = "added";
      j++;
    }
  }
  removed += n - i;
  while (j < m) marks[++j] = "added";
  return { marks, removed, same: n === m && Object.keys(marks).length === 0 };
}

/** Replace a line with `pass` keeping indentation (so the block stays valid). */
export function removeLine(code: string, ln: number) {
  const L = code.split("\n");
  const ind = L[ln - 1].match(/^\s*/)![0];
  L[ln - 1] = ind + "pass  # ✂ removed: " + L[ln - 1].trim();
  return L.join("\n");
}

export function duplicateLine(code: string, ln: number) {
  const L = code.split("\n");
  L.splice(ln, 0, L[ln - 1]);
  return L.join("\n");
}

export function codeLines(code: string) {
  return code.replace(/\n$/, "").split("\n");
}

/** lines that are real statements (good candidates for games) */
export function statementLines(code: string) {
  return codeLines(code)
    .map((l, i) => ({ l, ln: i + 1 }))
    .filter(({ l }) => {
      const t = l.trim();
      return t && !t.startsWith("#") && !t.startsWith("def ") && !t.startsWith("class ") && !/^(else|try|finally):/.test(t) && !t.startsWith('"""') && !t.startsWith("@");
    });
}
