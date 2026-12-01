import type { World } from "./types";

// World 0 = notebook-only Python Basics. Worlds 1–18 = the tracker's topics in its solve order.
export const WORLDS: World[] = [
  { id: "basics", n: 0, name: "Python Basics", color: "#94a3b8", icon: "🐍", blurb: "Input templates, strings, slicing — the toolkit every OA starts with.", patterns: ["python-basics"] },
  { id: "arrays", n: 1, name: "Arrays & Hashing", color: "#22d3ee", icon: "🗂️", blurb: "Count it, look it up, group it, pre-sum it — trade memory for speed.", patterns: ["freq", "hash-lookup", "hash-group", "prefix", "arrays-hashing"] },
  { id: "bits", n: 2, name: "Bit Manipulation", color: "#a3e635", icon: "💡", blurb: "Think in 0s and 1s: XOR cancels, n & (n-1) drops a bit.", patterns: ["bit"] },
  { id: "twoptr", n: 3, name: "Two Pointers", color: "#f472b6", icon: "👉", blurb: "Two indices walk toward each other (or together) and kill an O(n²) loop.", patterns: ["two-pointers"] },
  { id: "window", n: 4, name: "Sliding Window", color: "#fbbf24", icon: "🪟", blurb: "Grow on the right, shrink on the left, never re-scan.", patterns: ["sliding-window"] },
  { id: "stack", n: 5, name: "Stack", color: "#fb923c", icon: "🥞", blurb: "Last in, first out — matching, undo, and monotonic stacks.", patterns: ["stack"] },
  { id: "bsearch", n: 6, name: "Binary Search", color: "#c084fc", icon: "🎯", blurb: "Halve the search space every step — on arrays and on answers.", patterns: ["binary-search"] },
  { id: "llist", n: 7, name: "Linked List", color: "#34d399", icon: "🔗", blurb: "Save next, re-link, move — pointers are the whole game.", patterns: ["linked-list"] },
  { id: "trees", n: 8, name: "Trees", color: "#4ade80", icon: "🌳", blurb: "Recursion on left and right; BFS for levels; BST order for search.", patterns: ["trees"] },
  { id: "heap", n: 9, name: "Heap / Priority Queue", color: "#f87171", icon: "⛰️", blurb: "Always grab the smallest (or largest) in O(log n).", patterns: ["heap"] },
  { id: "intervals", n: 10, name: "Intervals", color: "#38bdf8", icon: "📏", blurb: "Sort by start, then merge or count overlaps.", patterns: ["intervals"] },
  { id: "greedy", n: 11, name: "Greedy", color: "#facc15", icon: "💰", blurb: "Take the locally best move — and know why it's safe.", patterns: ["greedy", "kadane"] },
  { id: "backtrack", n: 12, name: "Backtracking", color: "#e879f9", icon: "🌀", blurb: "Choose → explore → un-choose. Build every candidate.", patterns: ["backtracking"] },
  { id: "tries", n: 13, name: "Tries", color: "#2dd4bf", icon: "🔤", blurb: "A tree of characters for prefix lookups.", patterns: ["tries"] },
  { id: "graphs", n: 14, name: "Graphs", color: "#60a5fa", icon: "🕸️", blurb: "DFS/BFS on grids and adjacency lists, topo sort, union-find.", patterns: ["graphs"] },
  { id: "advgraphs", n: 15, name: "Advanced Graphs", color: "#818cf8", icon: "🛰️", blurb: "Weighted shortest paths and minimum spanning trees.", patterns: ["adv-graphs"] },
  { id: "dp1", n: 16, name: "1-D DP", color: "#fb7185", icon: "🧮", blurb: "Define dp[i], write the recurrence, fill from the base case.", patterns: ["dp1", "kadane"] },
  { id: "dp2", n: 17, name: "2-D DP", color: "#f43f5e", icon: "🧊", blurb: "Grids and two strings: dp[i][j] from its neighbours.", patterns: ["dp2"] },
  { id: "math", n: 18, name: "Math & Geometry", color: "#a78bfa", icon: "📐", blurb: "Digit tricks, number theory and matrix walks.", patterns: ["math"] },
];

export const worldById = Object.fromEntries(WORLDS.map((w) => [w.id, w]));
