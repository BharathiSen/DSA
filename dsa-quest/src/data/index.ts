import { PROBLEMS, problemById } from "./problems/index.ts";
import { PATTERNS, patternById } from "./patterns.ts";
import { WORLDS, worldById } from "./worlds.ts";
import companiesRaw from "./companies.json";
import type { Problem } from "./types";

export { PROBLEMS, problemById, PATTERNS, patternById, WORLDS, worldById };

export interface CompanyTag {
  company: string;
  freq: number;
  recency: 0 | 1 | 2 | 3;
}
const raw = (companiesRaw as unknown as { data: Record<string, [string, number, number][]> }).data;
export const COMPANY_SOURCE = "github.com/liquidslr/leetcode-company-wise-problems";

export const companiesFor = (id: string): CompanyTag[] => (raw[id] ?? []).map(([company, freq, recency]) => ({ company, freq, recency: recency as 0 | 1 | 2 | 3 }));

export const RECENCY = ["last 30 days", "last 3 months", "last 6 months", "older"];

/** company → list of {problem, freq, recency} */
export const COMPANIES: { name: string; items: { p: Problem; freq: number; recency: number }[] }[] = (() => {
  const m = new Map<string, { p: Problem; freq: number; recency: number }[]>();
  for (const [id, list] of Object.entries(raw)) {
    const p = problemById[id];
    if (!p) continue;
    for (const [c, f, r] of list) {
      if (!m.has(c)) m.set(c, []);
      m.get(c)!.push({ p, freq: f, recency: r });
    }
  }
  return [...m.entries()]
    .map(([name, items]) => ({ name, items: items.sort((a, b) => b.freq - a.freq) }))
    .sort((a, b) => b.items.length - a.items.length || a.name.localeCompare(b.name));
})();

/** Mini-boss = the last non-boss Medium/Hard problem (in solve order) of each pattern with 3+ problems. */
export const MINIBOSS: Set<string> = (() => {
  const out = new Set<string>();
  for (const pt of PATTERNS) {
    const ps = PROBLEMS.filter((p) => p.pattern === pt.id && !p.boss);
    if (ps.length < 3) continue;
    const hard = ps.filter((p) => p.diff !== "Easy");
    const pick = (hard.length ? hard : ps)[(hard.length ? hard : ps).length - 1];
    out.add(pick.id);
  }
  return out;
})();

export const problemsOfWorld = (wid: string) => PROBLEMS.filter((p) => p.world === wid);
export const problemsOfPattern = (pid: string) => PROBLEMS.filter((p) => p.pattern === pid || p.alt === pid);

export const lcUrl = (p: Problem) => {
  if (p.link) return p.link;
  if (!p.lc) return undefined;
  return `https://leetcode.com/problems/${slug(p)}/`;
};

const SLUGS: Record<string, string> = {
  "387": "first-unique-character-in-a-string",
  "303": "range-sum-query-immutable",
  "167": "two-sum-ii-input-array-is-sorted",
  "15": "3sum",
  "34": "find-first-and-last-position-of-element-in-sorted-array",
  "105": "construct-binary-tree-from-preorder-and-inorder-traversal",
  "235": "lowest-common-ancestor-of-a-binary-search-tree",
  "208": "implement-trie-prefix-tree",
  "211": "design-add-and-search-words-data-structure",
  "323": "number-of-connected-components-in-an-undirected-graph",
  "309": "best-time-to-buy-and-sell-stock-with-cooldown",
  "50": "powx-n",
};
function slug(p: Problem) {
  return (
    SLUGS[p.id] ??
    p.title
      .toLowerCase()
      .replace(/\(.*?\)/g, "")
      .replace(/[—&]/g, " ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
  );
}

/** pull a reference-cards list for the Codex */
export const REFERENCE = {
  complexity: [
    ["One loop over the input", "for x in nums:", "O(n)"],
    ["Loops one after another → add", "pass 1 + pass 2", "O(n) + O(n) = O(n)"],
    ["Loop inside a loop → multiply", "for i…: for j…:", "O(n) × O(n) = O(n²)"],
    ["Drop constants", "O(2n), O(3n)", "O(n)"],
    ["Dict / set: lookup, insert, in", "x in seen, seen[x] = 1", "O(1) average"],
    ["List index, append, arithmetic", "arr[i], arr.append(x)", "O(1)"],
    ["Sorting", "sorted(arr), arr.sort()", "O(n log n)"],
    ["Counter(arr)", "build counts", "O(n)"],
    ["Space: only things that grow with input", "dict, set, new list", "O(size)"],
    ["Space: fixed variables", "count, total, prefix", "O(1)"],
    ["Space: the returned output", "answer list", "usually not counted"],
  ],
  oaTrick: [
    ["Maximum sum, any length", "Kadane", "kadane"],
    ["Exact target sum K, count subarrays", "Prefix Sum + HashMap", "prefix"],
    ["Fixed length K", "Sliding Window (fixed)", "sliding-window"],
    ["Repeated range-sum queries", "Prefix Sum Array", "prefix"],
  ],
};
