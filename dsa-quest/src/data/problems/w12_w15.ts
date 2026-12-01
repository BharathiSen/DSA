import type { Problem } from "../types";

export const W12_W15: Problem[] = [
  // ───────────── World 12 · Backtracking ─────────────
  {
    id: "78", order: 100, lc: 78, title: "Subsets", world: "backtrack", pattern: "backtracking", diff: "Medium",
    summary: "Return all possible subsets (the power set) of distinct integers.",
    example: "[1, 2, 3] → [[], [1], [2], [1,2], [3], [1,3], [2,3], [1,2,3]]",
    approaches: [
      ["Iterative", "start with [[]]; for each x add x to every existing subset", "O(n·2ⁿ)", "O(n·2ⁿ)", "—"],
      ["Backtracking ✔", "include / exclude each element", "O(n·2ⁿ)", "O(n)", "—"],
    ],
    code: `def subsets(nums):
    res = []
    path = []
    def dfs(i):
        if i == len(nums):
            res.append(path[:])
            return
        path.append(nums[i])
        dfs(i + 1)
        path.pop()
        dfs(i + 1)
    dfs(0)
    return res
`,
    call: `subsets([1, 2, 3])`,
    tests: [`subsets([0])`, `subsets([])`],
    cmp: "deep",
    viz: [{ kind: "stack", v: "path" }],
    whatIf: [
      { q: "What if we append path instead of path[:]?", find: "res.append(path[:])", repl: "res.append(path)", why: "Every entry is the SAME list object, which is empty at the end → [[], [], …]." },
      { q: "What if we forget path.pop()?", find: "        path.pop()\n", repl: "", why: "The 'exclude' branch still contains the element — subsets keep growing." },
    ],
    tips: ["Decision tree: each level decides one element — 2ⁿ leaves."],
  },
  {
    id: "46", order: 101, lc: 46, title: "Permutations", world: "backtrack", pattern: "backtracking", diff: "Medium",
    summary: "Return all permutations of distinct integers.",
    example: "[1, 2, 3] → 6 permutations",
    approaches: [["Backtracking ✔", "pick any unused element for the next slot", "O(n·n!)", "O(n)", "—"]],
    code: `def permute(nums):
    res = []
    path = []
    used = [False] * len(nums)
    def dfs():
        if len(path) == len(nums):
            res.append(path[:])
            return
        for i in range(len(nums)):
            if used[i]:
                continue
            used[i] = True
            path.append(nums[i])
            dfs()
            path.pop()
            used[i] = False
    dfs()
    return res
`,
    call: `permute([1, 2, 3])`,
    tests: [`permute([0, 1])`, `permute([1])`],
    cmp: "sorted",
    viz: [{ kind: "stack", v: "path" }],
    whatIf: [
      { q: "What if we never reset used[i]?", find: "            used[i] = False\n", repl: "", why: "Once used, an element is blocked for every later branch → only one permutation is found." },
      { q: "What if we skip the used check?", find: "            if used[i]:\n                continue\n", repl: "", why: "Elements get reused: [1, 1, 1] etc. — that's n^n sequences, not permutations." },
    ],
    tips: ["Permutations: order matters → loop from 0 every time and track used."],
  },
  {
    id: "39", order: 102, lc: 39, title: "Combination Sum", world: "backtrack", pattern: "backtracking", diff: "Medium",
    summary: "Find all unique combinations of candidates (reusable) that sum to target.",
    example: "[2, 3, 6, 7], target 7 → [[2,2,3],[7]]",
    approaches: [["Backtracking ✔", "at index i: use candidates[i] again (stay at i) or move to i + 1", "O(2^(t/min))", "O(t/min)", "—"]],
    code: `def combinationSum(candidates, target):
    res = []
    path = []
    def dfs(i, total):
        if total == target:
            res.append(path[:])
            return
        if i >= len(candidates) or total > target:
            return
        path.append(candidates[i])
        dfs(i, total + candidates[i])
        path.pop()
        dfs(i + 1, total)
    dfs(0, 0)
    return res
`,
    call: `combinationSum([2, 3, 6, 7], 7)`,
    tests: [`combinationSum([2, 3, 5], 8)`, `combinationSum([2], 1)`],
    cmp: "deep",
    viz: [{ kind: "stack", v: "path" }],
    whatIf: [
      { q: "What if we recurse with i + 1 after choosing?", find: "        dfs(i, total + candidates[i])", repl: "        dfs(i + 1, total + candidates[i])", why: "Each candidate can then be used only once — [2, 2, 3] is never found." },
      { q: "What if we loop over all candidates from 0 each time?", find: "        dfs(i + 1, total)", repl: "        for j in range(len(candidates)):\n            if j != i:\n                dfs(j, total)", why: "Same combination in different orders ([2,2,3], [2,3,2], …) → duplicates (and much slower)." },
    ],
    tips: ["Reuse allowed → recurse with i; no reuse → i + 1."],
  },
  {
    id: "17", order: 103, lc: 17, title: "Letter Combinations of a Phone Number", world: "backtrack", pattern: "backtracking", diff: "Medium",
    summary: "Return all letter strings a digit string (2-9) could represent on a phone keypad.",
    example: '"23" → ["ad","ae","af","bd","be","bf","cd","ce","cf"]',
    approaches: [["Backtracking ✔", "for each digit try each of its letters", "O(4ⁿ·n)", "O(n)", "—"]],
    code: `def letterCombinations(digits):
    if not digits:
        return []
    phone = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl", "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}
    res = []
    path = []
    def dfs(i):
        if i == len(digits):
            res.append("".join(path))
            return
        for ch in phone[digits[i]]:
            path.append(ch)
            dfs(i + 1)
            path.pop()
    dfs(0)
    return res
`,
    call: `letterCombinations("23")`,
    tests: [`letterCombinations("")`, `letterCombinations("7")`],
    viz: [{ kind: "stack", v: "path" }],
    whatIf: [
      { q: "What if we skip the empty-input check?", find: "    if not digits:\n        return []\n", repl: "", why: 'With "" the base case fires immediately and returns [""] — LeetCode expects [].' },
    ],
    tips: ["Classic Cartesian product — itertools.product works too."],
  },
  {
    id: "90", order: 104, lc: 90, title: "Subsets II", world: "backtrack", pattern: "backtracking", diff: "Medium",
    summary: "Return all subsets when the input may contain duplicates — no duplicate subsets.",
    example: "[1, 2, 2] → [[],[1],[1,2],[1,2,2],[2],[2,2]]",
    approaches: [["Backtracking ✔", "sort; when skipping an element, skip all its copies", "O(n·2ⁿ)", "O(n)", "—"]],
    code: `def subsetsWithDup(nums):
    nums.sort()
    res = []
    path = []
    def dfs(i):
        if i == len(nums):
            res.append(path[:])
            return
        path.append(nums[i])
        dfs(i + 1)
        path.pop()
        while i + 1 < len(nums) and nums[i] == nums[i + 1]:
            i += 1
        dfs(i + 1)
    dfs(0)
    return res
`,
    call: `subsetsWithDup([1, 2, 2])`,
    tests: [`subsetsWithDup([0])`, `subsetsWithDup([4, 4, 4, 1, 4])`],
    cmp: "deep",
    viz: [{ kind: "stack", v: "path" }],
    whatIf: [
      { q: "What if we don't skip duplicates?", find: "        while i + 1 < len(nums) and nums[i] == nums[i + 1]:\n            i += 1\n", repl: "", why: "[1, 2] gets produced twice — once for each 2." },
      { q: "What if we don't sort?", find: "    nums.sort()\n", repl: "", why: "Duplicates must be neighbours for the skip loop to see them." },
    ],
    tips: ["Rule: if you skip a value, skip ALL of its copies."],
  },
  {
    id: "40", order: 105, lc: 40, title: "Combination Sum II", world: "backtrack", pattern: "backtracking", diff: "Medium",
    summary: "Each candidate may be used once and candidates may repeat; return unique combinations summing to target.",
    example: "[10,1,2,7,6,1,5], target 8 → [[1,1,6],[1,2,5],[1,7],[2,6]]",
    approaches: [["Backtracking ✔", "sort; loop j from i, skip equal siblings, prune when too big", "O(2ⁿ)", "O(n)", "—"]],
    code: `def combinationSum2(candidates, target):
    candidates.sort()
    res = []
    path = []
    def dfs(i, remain):
        if remain == 0:
            res.append(path[:])
            return
        for j in range(i, len(candidates)):
            if j > i and candidates[j] == candidates[j - 1]:
                continue
            if candidates[j] > remain:
                break
            path.append(candidates[j])
            dfs(j + 1, remain - candidates[j])
            path.pop()
    dfs(0, target)
    return res
`,
    call: `combinationSum2([10, 1, 2, 7, 6, 1, 5], 8)`,
    tests: [`combinationSum2([2, 5, 2, 1, 2], 5)`],
    cmp: "deep",
    viz: [{ kind: "stack", v: "path" }],
    whatIf: [
      { q: "What if the skip uses j > 0 instead of j > i?", find: "if j > i and candidates[j] == candidates[j - 1]:", repl: "if j > 0 and candidates[j] == candidates[j - 1]:", why: "That also blocks using a duplicate deeper in the SAME combination — [1, 1, 6] is lost." },
    ],
    tips: ["j > i skips equal SIBLINGS, but still allows equal values at different depths."],
  },
  {
    id: "79", order: 106, lc: 79, title: "Word Search", world: "backtrack", pattern: "backtracking", alt: "graphs", diff: "Medium",
    summary: "Does the word exist in the grid as a path of adjacent cells (no cell reused)?",
    example: 'board [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], "ABCCED" → True',
    approaches: [["DFS + backtrack ✔", "try every start; mark visited, recurse 4 ways, unmark", "O(m·n·4^L)", "O(L)", "—"]],
    code: `def exist(board, word):
    rows, cols = len(board), len(board[0])
    path = set()
    def dfs(r, c, i):
        if i == len(word):
            return True
        if r < 0 or c < 0 or r >= rows or c >= cols:
            return False
        if board[r][c] != word[i] or (r, c) in path:
            return False
        path.add((r, c))
        found = dfs(r + 1, c, i + 1) or dfs(r - 1, c, i + 1) or dfs(r, c + 1, i + 1) or dfs(r, c - 1, i + 1)
        path.remove((r, c))
        return found
    for r in range(rows):
        for c in range(cols):
            if dfs(r, c, 0):
                return True
    return False
`,
    call: `exist([["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "SEE")`,
    tests: [`exist([["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "ABCB")`, `exist([["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "ABCCED")`, `exist([["C", "A", "A"], ["A", "A", "A"], ["B", "C", "D"]], "AAB")`, `exist([["A", "B", "C", "E"], ["S", "F", "E", "S"], ["A", "D", "E", "E"]], "ABCESEEEFS")`],
    viz: [{ kind: "grid", v: "board", cell: ["r", "c"] }],
    whatIf: [
      { q: "What if we never unmark the cell?", find: "        path.remove((r, c))\n", repl: "", why: "Cells used by a failed branch stay blocked for other branches → real paths are missed." },
      { q: "What if we don't block reuse at all?", find: " or (r, c) in path:", repl: ":", why: '"ABCB" would succeed by stepping back onto B.' },
    ],
    tips: ["Mark → explore → unmark is backtracking on a grid."],
  },
  {
    id: "131", order: 107, lc: 131, title: "Palindrome Partitioning", world: "backtrack", pattern: "backtracking", diff: "Medium", boss: true,
    summary: "Split the string so every piece is a palindrome; return all such splits.",
    example: '"aab" → [["a","a","b"],["aa","b"]]',
    approaches: [["Backtracking ✔", "try every end index j; recurse if s[i..j] is a palindrome", "O(n·2ⁿ)", "O(n)", "—"]],
    code: `def partition(s):
    res = []
    path = []
    def dfs(i):
        if i == len(s):
            res.append(path[:])
            return
        for j in range(i, len(s)):
            piece = s[i:j + 1]
            if piece == piece[::-1]:
                path.append(piece)
                dfs(j + 1)
                path.pop()
    dfs(0)
    return res
`,
    call: `partition("aab")`,
    tests: [`partition("a")`, `partition("efe")`],
    cmp: "deep",
    viz: [{ kind: "stack", v: "path" }],
    whatIf: [
      { q: "What if the slice is s[i:j]?", find: "piece = s[i:j + 1]", repl: "piece = s[i:j]", why: "Slices exclude the stop index — the first piece is empty and nothing lines up." },
    ],
    tips: ["Each level chooses where the next cut goes."],
  },

  // ───────────── World 13 · Tries ─────────────
  {
    id: "208", order: 108, lc: 208, title: "Implement Trie (Prefix Tree)", world: "tries", pattern: "tries", diff: "Medium",
    summary: "Implement insert, search (whole word) and startsWith (prefix).",
    example: 'insert("apple"), search("apple") → True, search("app") → False, startsWith("app") → True',
    approaches: [["Trie ✔", "nodes with a children dict and an end flag", "O(L) per op", "O(total chars)", "—"]],
    code: `class TrieNode:
    def __init__(self):
        self.children = {}
        self.end = False

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word):
        cur = self.root
        for ch in word:
            if ch not in cur.children:
                cur.children[ch] = TrieNode()
            cur = cur.children[ch]
        cur.end = True

    def search(self, word):
        cur = self.root
        for ch in word:
            if ch not in cur.children:
                return False
            cur = cur.children[ch]
        return cur.end

    def startsWith(self, prefix):
        cur = self.root
        for ch in prefix:
            if ch not in cur.children:
                return False
            cur = cur.children[ch]
        return True
`,
    call: `run_ops(Trie, ["Trie", "insert", "search", "search", "startsWith", "insert", "search"], [[], ["apple"], ["apple"], ["app"], ["app"], ["app"], ["app"]])`,
    tests: [`run_ops(Trie, ["Trie", "insert", "startsWith", "search"], [[], ["a"], ["b"], ["a"]])`],
    whatIf: [
      { q: "What if search returns True at the end?", find: "        return cur.end\n", repl: "        return True\n", why: 'search("app") would be True after inserting only "apple" — prefixes are not words.' },
      { q: "What if insert forgets the end flag?", find: "        cur.end = True\n", repl: "", why: "No word is ever marked complete → every search returns False." },
    ],
    tips: ["search vs startsWith differ only in the last line."],
  },
  {
    id: "211", order: 109, lc: 211, title: "Design Add and Search Words", world: "tries", pattern: "tries", alt: "backtracking", diff: "Medium", boss: true,
    summary: "addWord and search where '.' matches any letter.",
    example: 'add bad, dad, mad; search("pad") → False, search(".ad") → True, search("b..") → True',
    approaches: [["Trie + DFS ✔", "normal walk; on '.', try every child", "O(26^dots · L)", "O(total chars)", "—"]],
    code: `class TrieNode:
    def __init__(self):
        self.children = {}
        self.end = False

class WordDictionary:
    def __init__(self):
        self.root = TrieNode()

    def addWord(self, word):
        cur = self.root
        for ch in word:
            if ch not in cur.children:
                cur.children[ch] = TrieNode()
            cur = cur.children[ch]
        cur.end = True

    def search(self, word):
        def dfs(i, node):
            if i == len(word):
                return node.end
            ch = word[i]
            if ch == ".":
                for child in node.children.values():
                    if dfs(i + 1, child):
                        return True
                return False
            if ch not in node.children:
                return False
            return dfs(i + 1, node.children[ch])
        return dfs(0, self.root)
`,
    call: `run_ops(WordDictionary, ["WordDictionary", "addWord", "addWord", "addWord", "search", "search", "search", "search"], [[], ["bad"], ["dad"], ["mad"], ["pad"], ["bad"], [".ad"], ["b.."]])`,
    tests: [`run_ops(WordDictionary, ["WordDictionary", "addWord", "search", "search"], [[], ["a"], ["."], [".."]])`, `run_ops(WordDictionary, ["WordDictionary", "addWord", "addWord", "search"], [[], ["ab"], ["cd"], [".d"]])`],
    whatIf: [
      { q: "What if '.' only tries the first child?", find: "                for child in node.children.values():\n                    if dfs(i + 1, child):\n                        return True\n                return False", repl: "                child = next(iter(node.children.values()), None)\n                return child is not None and dfs(i + 1, child)", why: "'.' can be ANY letter — the right path might be under a later child." },
    ],
    tips: ["Wildcard = branch into every child (backtracking inside a trie)."],
  },

  // ───────────── World 14 · Graphs ─────────────
  {
    id: "200", order: 110, lc: 200, title: "Number of Islands", world: "graphs", pattern: "graphs", diff: "Medium",
    summary: "Count groups of '1's connected horizontally/vertically.",
    example: '[["1","1","0"],["1","0","0"],["0","0","1"]] → 2',
    approaches: [
      ["DFS ✔", "for every unvisited land cell, flood-fill and count", "O(m·n)", "O(m·n)", "—"],
      ["BFS", "same with a queue (no recursion-depth risk)", "O(m·n)", "O(m·n)", "—"],
    ],
    code: `def numIslands(grid):
    rows, cols = len(grid), len(grid[0])
    visit = set()
    def dfs(r, c):
        if r < 0 or c < 0 or r == rows or c == cols:
            return
        if grid[r][c] != "1" or (r, c) in visit:
            return
        visit.add((r, c))
        dfs(r + 1, c)
        dfs(r - 1, c)
        dfs(r, c + 1)
        dfs(r, c - 1)
    islands = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1" and (r, c) not in visit:
                dfs(r, c)
                islands += 1
    return islands
`,
    call: `numIslands([["1", "1", "0", "0"], ["1", "0", "0", "1"], ["0", "0", "1", "1"]])`,
    tests: [`numIslands([["1", "1", "1"], ["0", "1", "0"], ["1", "1", "1"]])`, `numIslands([["0"]])`, `numIslands([["1", "0", "1"], ["1", "1", "1"]])`],
    viz: [{ kind: "grid", v: "grid", cell: ["r", "c"] }],
    whatIf: [
      { q: "What if we don't check visited?", find: ' or (r, c) in visit:', repl: ":", why: "DFS bounces between two land cells forever → RecursionError." },
      { q: "What if we only explore 2 directions?", find: "        dfs(r - 1, c)\n", repl: "", why: "Land reachable only by going UP gets counted as a separate island." },
    ],
    tips: ["Flood fill: one DFS call per island.", "You can mark visited by setting grid[r][c] = '0' if mutation is allowed."],
  },
  {
    id: "695", order: 111, lc: 695, title: "Max Area of Island", world: "graphs", pattern: "graphs", diff: "Medium",
    summary: "Return the area (cell count) of the largest island of 1s.",
    example: "[[0,1,1],[1,1,0],[0,0,1]] → 4",
    approaches: [["DFS ✔", "dfs returns the size of its island", "O(m·n)", "O(m·n)", "—"]],
    code: `def maxAreaOfIsland(grid):
    rows, cols = len(grid), len(grid[0])
    visit = set()
    def dfs(r, c):
        if r < 0 or c < 0 or r == rows or c == cols:
            return 0
        if grid[r][c] == 0 or (r, c) in visit:
            return 0
        visit.add((r, c))
        return 1 + dfs(r + 1, c) + dfs(r - 1, c) + dfs(r, c + 1) + dfs(r, c - 1)
    best = 0
    for r in range(rows):
        for c in range(cols):
            best = max(best, dfs(r, c))
    return best
`,
    call: `maxAreaOfIsland([[0, 1, 1], [1, 1, 0], [0, 0, 1]])`,
    tests: [`maxAreaOfIsland([[0, 0, 0]])`, `maxAreaOfIsland([[1, 1], [1, 0]])`],
    viz: [{ kind: "grid", v: "grid", cell: ["r", "c"] }],
    whatIf: [
      { q: "What if dfs returns 1 without adding neighbours?", find: "        return 1 + dfs(r + 1, c) + dfs(r - 1, c) + dfs(r, c + 1) + dfs(r, c - 1)", repl: "        dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1)\n        return 1", why: "The recursive results are thrown away — every island has area 1." },
    ],
    tips: ["Same flood fill as Number of Islands, but each call returns a count."],
  },
  {
    id: "133", order: 112, lc: 133, title: "Clone Graph", world: "graphs", pattern: "graphs", alt: "hash-lookup", diff: "Medium",
    summary: "Deep-copy a connected undirected graph given one node.",
    example: "adjList [[2,4],[1,3],[2,4],[1,3]] → an identical, separate graph",
    approaches: [["DFS + map ✔", "old → new map; create on first visit, then copy neighbours", "O(V + E)", "O(V)", "—"]],
    setup: `class Node:
    def __init__(self, val=0, neighbors=None):
        self.val = val
        self.neighbors = neighbors if neighbors is not None else []

def build_graph(adj):
    nodes = [Node(i + 1) for i in range(len(adj))]
    for i, nb in enumerate(adj):
        nodes[i].neighbors = [nodes[j - 1] for j in nb]
    return nodes[0] if nodes else None

def graph_to_adj(node):
    if not node:
        return []
    seen = {}
    st = [node]
    while st:
        n = st.pop()
        if n.val in seen:
            continue
        seen[n.val] = n
        st.extend(n.neighbors)
    return [[x.val for x in seen[v].neighbors] for v in sorted(seen)]

def check_clone(adj):
    g = build_graph(adj)
    c = cloneGraph(g)
    if g is not None and c is g:
        return "same object!"
    return graph_to_adj(c)
`,
    code: `def cloneGraph(node):
    old_to_new = {}
    def dfs(n):
        if n in old_to_new:
            return old_to_new[n]
        copy = Node(n.val)
        old_to_new[n] = copy
        for nei in n.neighbors:
            copy.neighbors.append(dfs(nei))
        return copy
    return dfs(node) if node else None
`,
    call: `check_clone([[2, 4], [1, 3], [2, 4], [1, 3]])`,
    tests: [`check_clone([[]])`, `check_clone([])`],
    whatIf: [
      { q: "What if we store the copy AFTER copying neighbours?", find: "        old_to_new[n] = copy\n        for nei in n.neighbors:\n            copy.neighbors.append(dfs(nei))", repl: "        for nei in n.neighbors:\n            copy.neighbors.append(dfs(nei))\n        old_to_new[n] = copy", why: "Cycles: neighbour → back to n → n isn't in the map yet → infinite recursion." },
    ],
    tips: ["Register the copy BEFORE recursing — that's what breaks cycles."],
  },
  {
    id: "994", order: 113, lc: 994, title: "Rotting Oranges", world: "graphs", pattern: "graphs", diff: "Medium",
    summary: "Every minute rotten oranges (2) rot their fresh neighbours (1). Minutes until none are fresh, or -1.",
    example: "[[2,1,1],[1,1,0],[0,1,1]] → 4",
    approaches: [["Multi-source BFS ✔", "queue starts with ALL rotten oranges; each BFS level is one minute", "O(m·n)", "O(m·n)", "—"]],
    code: `def orangesRotting(grid):
    rows, cols = len(grid), len(grid[0])
    q = deque()
    fresh = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 2:
                q.append((r, c))
            elif grid[r][c] == 1:
                fresh += 1
    minutes = 0
    while q and fresh > 0:
        for _ in range(len(q)):
            r, c = q.popleft()
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                    grid[nr][nc] = 2
                    fresh -= 1
                    q.append((nr, nc))
        minutes += 1
    return minutes if fresh == 0 else -1
`,
    call: `orangesRotting([[2, 1, 1], [1, 1, 0], [0, 1, 1]])`,
    tests: [`orangesRotting([[2, 1, 1], [0, 1, 1], [1, 0, 1]])`, `orangesRotting([[0, 2]])`],
    viz: [{ kind: "grid", v: "grid", cell: ["nr", "nc"] }],
    whatIf: [
      { q: "What if we BFS from one rotten orange at a time?", find: "    while q and fresh > 0:\n        for _ in range(len(q)):", repl: "    while q and fresh > 0:\n        for _ in range(1):", why: "Each 'minute' now spreads from just ONE orange — the minute count is too high." },
      { q: "What if we don't mark oranges rotten when queued?", find: "                    grid[nr][nc] = 2\n", repl: "", why: "The same orange gets queued many times and fresh goes negative." },
    ],
    tips: ["Multi-source BFS: put every source in the queue before you start."],
  },
  {
    id: "286", order: 114, lc: 286, title: "Walls and Gates", world: "graphs", pattern: "graphs", diff: "Medium",
    summary: "Fill each empty room (INF) with the distance to its nearest gate (0); walls are -1.",
    example: "INF -1 0 INF / … → each INF becomes its step distance to the closest 0",
    approaches: [
      ["BFS per room", "search from every room", "O((m·n)²)", "O(m·n)", "slow"],
      ["Multi-source BFS ✔", "start from all gates at once", "O(m·n)", "O(m·n)", "—"],
    ],
    code: `def wallsAndGates(rooms):
    INF = 2147483647
    rows, cols = len(rooms), len(rooms[0])
    q = deque()
    for r in range(rows):
        for c in range(cols):
            if rooms[r][c] == 0:
                q.append((r, c))
    while q:
        r, c = q.popleft()
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and rooms[nr][nc] == INF:
                rooms[nr][nc] = rooms[r][c] + 1
                q.append((nr, nc))
`,
    call: `inplace(wallsAndGates, [[2147483647, -1, 0, 2147483647], [2147483647, 2147483647, 2147483647, -1], [2147483647, -1, 2147483647, -1], [0, -1, 2147483647, 2147483647]])`,
    tests: [`inplace(wallsAndGates, [[-1]])`, `inplace(wallsAndGates, [[0, 2147483647, 2147483647]])`],
    viz: [{ kind: "grid", v: "rooms", cell: ["nr", "nc"] }],
    whatIf: [
      { q: "What if we use a stack (DFS order) instead of a queue?", find: "        r, c = q.popleft()", repl: "        r, c = q.pop()", why: "BFS guarantees the FIRST time you reach a room is the shortest distance. DFS order can lock in a longer one." },
    ],
    tips: ["Rooms are only written once (when they're still INF) — that's the visited check."],
  },
  {
    id: "130", order: 115, lc: 130, title: "Surrounded Regions", world: "graphs", pattern: "graphs", diff: "Medium",
    summary: "Flip every 'O' region that is fully surrounded by 'X' (not touching the border) into 'X'.",
    example: "Interior O's become X; O's connected to the border survive",
    approaches: [["Reverse thinking ✔", "mark O's reachable from the border as safe ('T'); flip the rest; restore T → O", "O(m·n)", "O(m·n)", "—"]],
    code: `def solve(board):
    rows, cols = len(board), len(board[0])
    def capture(r, c):
        if r < 0 or c < 0 or r == rows or c == cols or board[r][c] != "O":
            return
        board[r][c] = "T"
        capture(r + 1, c)
        capture(r - 1, c)
        capture(r, c + 1)
        capture(r, c - 1)
    for r in range(rows):
        for c in range(cols):
            if (r in (0, rows - 1) or c in (0, cols - 1)) and board[r][c] == "O":
                capture(r, c)
    for r in range(rows):
        for c in range(cols):
            if board[r][c] == "O":
                board[r][c] = "X"
            elif board[r][c] == "T":
                board[r][c] = "O"
`,
    call: `inplace(solve, [["X", "X", "X", "X"], ["X", "O", "O", "X"], ["X", "X", "O", "X"], ["X", "O", "X", "X"]])`,
    tests: [`inplace(solve, [["X"]])`, `inplace(solve, [["O", "O"], ["O", "O"]])`],
    viz: [{ kind: "grid", v: "board", cell: ["r", "c"] }],
    whatIf: [
      { q: "What if we forget to restore T back to O?", find: '            elif board[r][c] == "T":\n                board[r][c] = "O"\n', repl: "", why: "The safe border regions stay as 'T' in the output." },
    ],
    tips: ["Instead of finding surrounded regions, find the ones that ESCAPE (touch the border)."],
  },
  {
    id: "417", order: 116, lc: 417, title: "Pacific Atlantic Water Flow", world: "graphs", pattern: "graphs", diff: "Medium",
    summary: "Water flows to neighbours of equal or lower height. Return cells that can reach both the Pacific (top/left) and Atlantic (bottom/right).",
    example: "5×5 heights → [[0,4],[1,3],[1,4],[2,2],[3,0],[3,1],[4,0]]",
    approaches: [
      ["Brute", "DFS from every cell", "O((m·n)²)", "O(m·n)", "slow"],
      ["Reverse DFS ✔", "from each ocean's border walk UPHILL; answer = intersection", "O(m·n)", "O(m·n)", "—"],
    ],
    code: `def pacificAtlantic(heights):
    rows, cols = len(heights), len(heights[0])
    pac, atl = set(), set()
    def dfs(r, c, seen, prev):
        if r < 0 or c < 0 or r == rows or c == cols:
            return
        if (r, c) in seen or heights[r][c] < prev:
            return
        seen.add((r, c))
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            dfs(r + dr, c + dc, seen, heights[r][c])
    for c in range(cols):
        dfs(0, c, pac, heights[0][c])
        dfs(rows - 1, c, atl, heights[rows - 1][c])
    for r in range(rows):
        dfs(r, 0, pac, heights[r][0])
        dfs(r, cols - 1, atl, heights[r][cols - 1])
    return sorted([r, c] for r, c in pac & atl)
`,
    call: `pacificAtlantic([[1, 2, 2, 3, 5], [3, 2, 3, 4, 4], [2, 4, 5, 3, 1], [6, 7, 1, 4, 5], [5, 1, 1, 2, 4]])`,
    tests: [`pacificAtlantic([[1]])`, `pacificAtlantic([[2, 1], [1, 2]])`],
    viz: [{ kind: "grid", v: "heights", cell: ["r", "c"] }],
    whatIf: [
      { q: "What if we walk downhill from the ocean?", find: "heights[r][c] < prev:", repl: "heights[r][c] > prev:", why: "We're going BACKWARDS from the ocean, so we must climb (≥). Walking downhill answers a different question." },
    ],
    tips: ["Reverse the flow: start from the target (the ocean) and move uphill."],
  },
  {
    id: "323", order: 117, lc: 323, title: "Number of Connected Components", world: "graphs", pattern: "graphs", diff: "Medium",
    summary: "Count connected components in an undirected graph with n nodes.",
    example: "n = 5, edges [[0,1],[1,2],[3,4]] → 2",
    approaches: [
      ["DFS", "count DFS starts", "O(V + E)", "O(V + E)", "—"],
      ["Union-Find ✔", "every successful union merges two components", "O(E·α(n))", "O(V)", "—"],
    ],
    code: `def countComponents(n, edges):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    count = n
    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            count -= 1
    return count
`,
    call: `countComponents(5, [[0, 1], [1, 2], [3, 4]])`,
    tests: [`countComponents(5, [[0, 1], [1, 2], [2, 3], [3, 4]])`, `countComponents(3, [])`, `countComponents(4, [[0, 1], [1, 2], [2, 0]])`, `countComponents(3, [[0, 1], [0, 2], [1, 2]])`],
    viz: [{ kind: "array", v: "parent", ptr: ["x", "a", "b"] }],
    whatIf: [
      { q: "What if we decrement count on every edge?", find: "        if ra != rb:\n            parent[ra] = rb\n            count -= 1", repl: "        parent[ra] = rb\n        count -= 1", why: "An edge inside an existing component (a cycle) doesn't merge anything." },
      { q: "What if we link a to b directly (not their roots)?", find: "            parent[ra] = rb", repl: "            parent[a] = b", why: "Re-parenting a non-root node can split it from its old group." },
    ],
    tips: ["Path compression keeps find nearly O(1)."],
  },
  {
    id: "261", order: 118, lc: 261, title: "Graph Valid Tree", world: "graphs", pattern: "graphs", diff: "Medium",
    summary: "Do these edges form a valid tree on n nodes (connected, no cycles)?",
    example: "n = 5, [[0,1],[0,2],[0,3],[1,4]] → True · [[0,1],[1,2],[2,3],[1,3],[1,4]] → False",
    approaches: [["Union-Find ✔", "exactly n − 1 edges and no union fails (no cycle)", "O(E·α(n))", "O(V)", "—"]],
    code: `def validTree(n, edges):
    if len(edges) != n - 1:
        return False
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra == rb:
            return False
        parent[ra] = rb
    return True
`,
    call: `validTree(5, [[0, 1], [0, 2], [0, 3], [1, 4]])`,
    tests: [`validTree(5, [[0, 1], [1, 2], [2, 3], [1, 3], [1, 4]])`, `validTree(4, [[0, 1], [2, 3]])`, `validTree(1, [])`],
    viz: [{ kind: "array", v: "parent", ptr: ["a", "b"] }],
    whatIf: [
      { q: "What if we skip the edge-count check?", find: "    if len(edges) != n - 1:\n        return False\n", repl: "", why: "Disconnected forests (too few edges) pass the cycle test." },
    ],
    tips: ["Tree ⇔ n − 1 edges AND connected (or n − 1 edges AND acyclic)."],
  },
  {
    id: "207", order: 119, lc: 207, title: "Course Schedule", world: "graphs", pattern: "graphs", diff: "Medium",
    summary: "Can all courses be finished given prerequisite pairs [course, prereq]? (Is the directed graph acyclic?)",
    example: "2, [[1,0]] → True · 2, [[1,0],[0,1]] → False",
    approaches: [
      ["DFS cycle check", "visiting set on the recursion path", "O(V + E)", "O(V + E)", "—"],
      ["Kahn's BFS ✔", "take courses with in-degree 0; if all are taken, no cycle", "O(V + E)", "O(V + E)", "—"],
    ],
    code: `def canFinish(numCourses, prerequisites):
    adj = {i: [] for i in range(numCourses)}
    indeg = [0] * numCourses
    for crs, pre in prerequisites:
        adj[pre].append(crs)
        indeg[crs] += 1
    q = deque(i for i in range(numCourses) if indeg[i] == 0)
    taken = 0
    while q:
        node = q.popleft()
        taken += 1
        for nei in adj[node]:
            indeg[nei] -= 1
            if indeg[nei] == 0:
                q.append(nei)
    return taken == numCourses
`,
    call: `canFinish(4, [[1, 0], [2, 1], [3, 2], [1, 3]])`,
    tests: [`canFinish(2, [[1, 0]])`, `canFinish(2, [[1, 0], [0, 1]])`, `canFinish(3, [])`],
    viz: [{ kind: "graph", v: "adj", directed: true }],
    whatIf: [
      { q: "What if edges point from course to prereq?", find: "        adj[pre].append(crs)\n        indeg[crs] += 1", repl: "        adj[crs].append(pre)\n        indeg[pre] += 1", why: "Still detects cycles (reversing every edge keeps cycles), so the answer is the same — but the ORDER (LC 210) would come out backwards." },
      { q: "What if we enqueue a course every time its in-degree drops?", find: "            if indeg[nei] == 0:\n                q.append(nei)", repl: "            q.append(nei)", why: "Courses are taken before all prerequisites are done — and counted many times." },
    ],
    tips: ["In-degree 0 = no remaining prerequisites."],
  },
  {
    id: "210", order: 120, lc: 210, title: "Course Schedule II", world: "graphs", pattern: "graphs", diff: "Medium",
    summary: "Return a valid order to take all courses, or [] if impossible.",
    example: "4, [[1,0],[2,0],[3,1],[3,2]] → [0,1,2,3] (or [0,2,1,3])",
    approaches: [["Topological sort ✔", "Kahn's BFS: record the order courses become available", "O(V + E)", "O(V + E)", "—"]],
    code: `def findOrder(numCourses, prerequisites):
    adj = {i: [] for i in range(numCourses)}
    indeg = [0] * numCourses
    for crs, pre in prerequisites:
        adj[pre].append(crs)
        indeg[crs] += 1
    q = deque(i for i in range(numCourses) if indeg[i] == 0)
    order = []
    while q:
        node = q.popleft()
        order.append(node)
        for nei in adj[node]:
            indeg[nei] -= 1
            if indeg[nei] == 0:
                q.append(nei)
    return order if len(order) == numCourses else []
`,
    call: `findOrder(4, [[1, 0], [2, 0], [3, 1], [3, 2]])`,
    tests: [`findOrder(2, [[1, 0]])`, `findOrder(2, [[0, 1], [1, 0]])`, `findOrder(1, [])`, `findOrder(3, [[1, 0], [2, 1], [1, 2]])`],
    viz: [{ kind: "graph", v: "adj", directed: true }],
    whatIf: [
      { q: "What if we return order even when it's incomplete?", find: "    return order if len(order) == numCourses else []", repl: "    return order", why: "With a cycle, some courses never reach in-degree 0 — returning a partial order is wrong." },
      { q: "What if edges point from course to prereq?", find: "        adj[pre].append(crs)\n        indeg[crs] += 1", repl: "        adj[crs].append(pre)\n        indeg[pre] += 1", why: "The order comes out reversed: advanced courses before their prerequisites." },
    ],
    tips: ["Course Schedule I + record the pop order."],
  },
  {
    id: "684", order: 121, lc: 684, title: "Redundant Connection", world: "graphs", pattern: "graphs", diff: "Medium", boss: true,
    summary: "A tree plus one extra edge. Return the edge (last one in input order) whose removal leaves a tree.",
    example: "[[1,2],[1,3],[2,3]] → [2,3]",
    approaches: [["Union-Find ✔", "the first edge joining two already-connected nodes is redundant", "O(n·α(n))", "O(n)", "—"]],
    code: `def findRedundantConnection(edges):
    parent = list(range(len(edges) + 1))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra == rb:
            return [a, b]
        parent[ra] = rb
    return []
`,
    call: `findRedundantConnection([[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]])`,
    tests: [`findRedundantConnection([[1, 2], [1, 3], [2, 3]])`],
    viz: [{ kind: "array", v: "parent", ptr: ["a", "b"] }],
    whatIf: [
      { q: "What if parent has only len(edges) entries?", find: "list(range(len(edges) + 1))", repl: "list(range(len(edges)))", why: "Nodes are 1-indexed up to n = len(edges) → parent[n] is out of range." },
    ],
    tips: ["Union-Find in 10 lines — memorise find with path compression."],
  },

  // ───────────── World 15 · Advanced Graphs ─────────────
  {
    id: "743", order: 122, lc: 743, title: "Network Delay Time", world: "advgraphs", pattern: "adv-graphs", diff: "Medium",
    summary: "Directed weighted edges (u, v, time). Signal starts at k. Time until all n nodes receive it, or -1.",
    example: "times [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2 → 2",
    approaches: [["Dijkstra ✔", "min-heap of (time, node); finalize each node once", "O(E log V)", "O(V + E)", "—"]],
    code: `def networkDelayTime(times, n, k):
    adj = {i: [] for i in range(1, n + 1)}
    for u, v, w in times:
        adj[u].append((v, w))
    dist = {}
    heap = [(0, k)]
    while heap:
        d, node = heappop(heap)
        if node in dist:
            continue
        dist[node] = d
        for nei, w in adj[node]:
            if nei not in dist:
                heappush(heap, (d + w, nei))
    return max(dist.values()) if len(dist) == n else -1
`,
    call: `networkDelayTime([[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2)`,
    tests: [`networkDelayTime([[1, 2, 1]], 2, 2)`, `networkDelayTime([[1, 2, 4], [1, 3, 1], [3, 2, 1]], 3, 1)`],
    viz: [{ kind: "graph", v: "adj", visited: "dist", directed: true }],
    whatIf: [
      { q: "What if we don't skip already-finalized nodes?", find: "        if node in dist:\n            continue\n", repl: "", why: "A later, LONGER path overwrites the shortest distance (second test: 1→2 direct is 4, via 3 is 2)." },
      { q: "What if we use a plain FIFO queue (BFS) instead of a heap?", find: `        d, node = heappop(heap)
        if node in dist:
            continue
        dist[node] = d
        for nei, w in adj[node]:
            if nei not in dist:
                heappush(heap, (d + w, nei))`, repl: `        d, node = heap.pop(0)
        if node in dist:
            continue
        dist[node] = d
        for nei, w in adj[node]:
            if nei not in dist:
                heap.append((d + w, nei))`, why: "BFS finalizes nodes in order of fewest EDGES, not smallest total weight — the direct 1→2 flight (4) wins over the cheaper 1→3→2 (2)." },
    ],
    tips: ["Answer = time for the farthest node = max of shortest distances."],
  },
  {
    id: "1584", order: 123, lc: 1584, title: "Min Cost to Connect All Points", world: "advgraphs", pattern: "adv-graphs", diff: "Medium",
    summary: "Connect all points with minimum total Manhattan distance (minimum spanning tree).",
    example: "[[0,0],[2,2],[3,10],[5,2],[7,0]] → 20",
    approaches: [
      ["Kruskal", "sort all edges, union-find", "O(n² log n)", "O(n²)", "—"],
      ["Prim ✔", "heap of (cost, point); always add the cheapest new point", "O(n² log n)", "O(n²)", "—"],
    ],
    code: `def minCostConnectPoints(points):
    n = len(points)
    visit = set()
    heap = [(0, 0)]
    total = 0
    while len(visit) < n:
        cost, i = heappop(heap)
        if i in visit:
            continue
        visit.add(i)
        total += cost
        x1, y1 = points[i]
        for j in range(n):
            if j not in visit:
                x2, y2 = points[j]
                heappush(heap, (abs(x1 - x2) + abs(y1 - y2), j))
    return total
`,
    call: `minCostConnectPoints([[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]])`,
    tests: [`minCostConnectPoints([[3, 12], [-2, 5], [-4, 1]])`, `minCostConnectPoints([[0, 0]])`],
    whatIf: [
      { q: "What if we don't skip visited points?", find: "        if i in visit:\n            continue\n", repl: "", why: "A point reached twice adds its cost twice — the total is too big." },
    ],
    tips: ["Prim = Dijkstra's shape, but the key is the EDGE cost, not the path cost."],
  },
  {
    id: "787", order: 124, lc: 787, title: "Cheapest Flights Within K Stops", world: "advgraphs", pattern: "adv-graphs", diff: "Medium", boss: true,
    summary: "Cheapest price from src to dst using at most k stops, or -1.",
    example: "n = 4, flights [[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]], src 0, dst 3, k = 1 → 700",
    approaches: [["Bellman-Ford ✔", "k + 1 rounds; relax every flight using a COPY of last round's prices", "O(k·E)", "O(n)", "—"]],
    code: `def findCheapestPrice(n, flights, src, dst, k):
    prices = [float("inf")] * n
    prices[src] = 0
    for _ in range(k + 1):
        tmp = prices[:]
        for u, v, w in flights:
            if prices[u] + w < tmp[v]:
                tmp[v] = prices[u] + w
        prices = tmp
    return prices[dst] if prices[dst] != float("inf") else -1
`,
    call: `findCheapestPrice(4, [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], 0, 3, 1)`,
    tests: [`findCheapestPrice(3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 0)`, `findCheapestPrice(3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 1)`],
    viz: [{ kind: "array", v: "prices" }, { kind: "array", v: "tmp" }],
    whatIf: [
      { q: "What if we update prices in place (no copy)?", find: "            if prices[u] + w < tmp[v]:\n                tmp[v] = prices[u] + w", repl: "            if prices[u] + w < prices[v]:\n                prices[v] = prices[u] + w\n                tmp[v] = prices[v]", why: "A single round can then chain several flights → more than k stops are used." },
      { q: "What if we run k rounds instead of k + 1?", find: "for _ in range(k + 1):", repl: "for _ in range(k):", why: "k stops = k + 1 flights. With k = 0 you couldn't even take the direct flight." },
    ],
    tips: ["Dijkstra needs a (cost, node, stops) state here; Bellman-Ford with k + 1 rounds is simpler."],
  },
];
