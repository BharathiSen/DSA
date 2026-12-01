# DSA Quest: Website Plan

> **Status (2026-12-02):** phases 1–5 are built in `dsa-quest/` (see `dsa-quest/README.md`).
> - All 160 problems have content: summary, approaches, solution, tests, "what if" mistakes, tips and company tags.
> - There are 24 Codex pattern cards.
> - The visualizer, Break It lab, games, company prep and stats all work.
> - Phase 6 polish (mobile tuning, code-splitting) is still open.

A dark, game-style site for mastering **only** the problems and patterns in your two files:

- **`dsa-tracker.html`**: 159 problems in 18 topics, in solve order. 52 are already solved and 107 are left.
- **`dsa_notebook.pdf`**: 15 patterns, 56 topics, the brute → better → optimal tables, dry runs, `# T:` / `# S:` complexity notes, and the "OA Memory Trick".

Nothing outside these two files is added as a problem.

---

## 1. Core idea: your DSA journey as a game map

The 18 tracker topics become **18 Worlds**, unlocked in your tracker's solve order:

| # | World | Problems | Boss (hardest in topic) |
|---|---|---|---|
| 1 | Arrays & Hashing | 18 | LC 128 Longest Consecutive Sequence |
| 2 | Bit Manipulation | 8 | LC 371 Sum of Two Integers |
| 3 | Two Pointers | 9 | LC 11 Container With Most Water / LC 42 Trapping Rain Water |
| 4 | Sliding Window | 6 | LC 567 Permutation in String |
| 5 | Stack | 6 | LC 853 Car Fleet |
| 6 | Binary Search | 8 | LC 981 Time Based Key-Value Store |
| 7 | Linked List | 9 | LC 146 LRU Cache |
| 8 | Trees | 13 | LC 105 Construct Tree from Preorder + Inorder |
| 9 | Heap / Priority Queue | 6 | LC 355 Design Twitter |
| 10 | Intervals | 6 | LC 253 Meeting Rooms II |
| 11 | Greedy | 10 | LC 678 Valid Parenthesis String |
| 12 | Backtracking | 8 | LC 131 Palindrome Partitioning |
| 13 | Tries | 2 | LC 211 Add and Search Words |
| 14 | Graphs | 12 | LC 684 Redundant Connection |
| 15 | Advanced Graphs | 3 | LC 787 Cheapest Flights Within K Stops |
| 16 | 1-D DP | 12 | LC 416 Partition Equal Subset Sum |
| 17 | 2-D DP | 7 | LC 72 Edit Distance |
| 18 | Math & Geometry | 16 | LC 2013 Detect Squares |

Your 52 already-solved problems start as **cleared levels** (Bronze). Each level can go up three ranks:

- 🥉 **Bronze**: solved once (the tracker's *Done*).
- 🥈 **Silver**: re-solved after about 7 days (the tracker's *Revised*).
- 🥇 **Gold**: passed the level's Visualizer challenges ("Line Detective" and "Break It", described in section 3).

### Game mechanics
- **XP and player level.** Easy, Medium and Hard problems give 10, 25 and 50 XP. Bosses give double. Ranks go Rookie → Coder → Pattern Hunter → Algo Knight → Interview Ready.
- **Daily streak.** A flame counter, plus a "daily quest" of 1 new problem and 1 revision that is due.
- **Revision queue.** A problem resurfaces 1, 3, 7 and 21 days after you solve it, so the tracker's revise-after-a-week rule happens automatically.
- **Pattern badges.** Clearing every problem in a pattern (for example "Prefix Sum + HashMap") unlocks its badge.
- **Mastery heatmap.** A grid of all 159 problems, coloured by rank, so weak spots stand out.
- **Progress import.** The site reads your tracker's *Export backup* JSON, so none of your ticks are lost.

---

## 2. Site sections

### 🗺️ A. World Map (home)
A neon node map of the 18 worlds with your XP bar, streak, today's quests and the revision items that are due.

### 📘 B. Pattern Codex (templates and core patterns)
Each topic gets a card. Every card has:
1. **Core idea** in one line, taken from your notebook (for example "Core idea: fast input, CP template").
2. **Boilerplate template** in Python, shown before any problem. It comes with line comments in your notebook's `# T:` / `# S:` style.
3. **Variations.** These are the notebook's own variations: Prefix A / B / C, Two Pointers opposite-end and slow/fast, Sliding Window fixed and variable, Intervals merge and max-overlap, Binary Search exact match and lower bound, Greedy one-pass and sort-by-gain.
4. **"When the question says… → use…"** recognition triggers, built from your OA Memory Trick table.
5. **Template visualizer.** The template animates on a sample input before you see any problem.
6. **Tips and traps.** For example: "check before store" in Two Sum, `prefix_count = {0: 1}` in LC 560, and `mid = lo + (hi - lo) // 2`.
7. **The tracker problems that use this pattern**, with links to their levels.

The pattern sources are:
- **The notebook's 15 patterns:** Python Basics, Math/Digit, Frequency Counting, HashMap/HashSet Lookup, HashMap Grouping, Prefix Sum/Product, Kadane, Greedy, Two Pointers, Sliding Window, Intervals, Binary Search, 1-D DP, Linked List and Stack.
- **Tracker topics the notebook doesn't cover yet:** Bit Manipulation, Trees, Heap, Backtracking, Tries, Graphs, Advanced Graphs and 2-D DP. These get **only the patterns their tracker problems need**:
  - Trees: DFS recursion, BFS level order, BST property.
  - Graphs: grid DFS/BFS, multi-source BFS, topological sort, Union-Find.
  - Advanced Graphs: Dijkstra, Prim, Bellman-Ford with K stops.
  - Backtracking: choose → explore → un-choose, plus skipping duplicates.
  - Heap: top-k with `heapq`, and max-heap via negation.
  - Tries: insert and search, plus wildcard DFS.
  - Bit Manipulation: XOR cancel, `n & (n-1)`, shifts and masks.
  - 2-D DP: grid DP and two-string DP.

  ⚠️ See open question 2.
- **Also in the Codex:** your notebook's "How to Calculate Complexity" rules and Python Basics (input template, string cheat sheet, slicing).

### 🎮 C. Problem Level page (one per problem)
Tabs, in this order:
1. **Brief.** A short problem summary in my own words, the input/output and example, difficulty, a LeetCode link, and both topic and pattern tags. Some problems sit in different places in your files: for example, LC 121 is in Sliding Window in the tracker but Greedy in the notebook. Those get both tags.
2. **Recognize.** A quiz: "Which pattern fits?" You get bonus XP for answering before you look at the solution.
3. **Approaches.** Your brute → better → optimal table: idea, time, space, and why it isn't efficient enough.
4. **Visualizer** (section 3).
5. **Dry run.** A table generated from the real trace, in the same format as the dry runs in your notebook.
6. **Tips and tricks.** Key points, edge cases, and what to say to the interviewer.
7. **Companies** (section 4).
8. **My notes.** The Notes field from your tracker, carried over.

### 🔬 D. Visualizer Lab
This is the main feature, described in section 3.

### 🏢 E. Company Prep
Pick a company and see **only the tracker problems** tagged with that company, sorted by frequency. You also get your readiness % for that company and a "mock round" that picks 2 random problems from its list with a timer.

### 📊 F. Stats
Shows the mastery heatmap, accuracy per pattern, time per problem, and your weakest 5 patterns.

---

## 3. The visualizer: real Python, traced line by line

**How it works:** **Pyodide** runs real Python in the browser. Python's `sys.settrace` captures the line number, the locals and the call stack at every executed line. The site then plays those snapshots back like a video.

- **Controls.** Play, pause, step forward, step back, a speed slider, and a scrubber timeline. A "jump to line" option runs until a chosen line is reached.
- **Code panel.** The current line glows. Each line shows how many times it ran, which makes the `# T:` cost visible (for example "×n" against "×n²").
- **Visual panel.** Data structures render automatically from the variables:

  | Renderer | Used for |
  |---|---|
  | Array bars with `l` / `r` / `i` / `mid` pointer arrows | Two Pointers, Sliding Window, Binary Search |
  | Window highlight | Sliding Window |
  | HashMap / Set cards that flash on insert, hit or miss | Hashing, Prefix Sum |
  | Stack tower and queue lane | Stack, BFS |
  | Linked-list nodes with arrows rewiring | Linked List |
  | Tree diagram with recursion path highlight and call stack | Trees, Backtracking |
  | Recursion / decision tree | Backtracking, memoized DP |
  | Graph with visited / frontier colours | Graphs, Advanced Graphs |
  | Grid (islands, rotting oranges) | Grid graphs |
  | DP table filling cell by cell, with arrows to the cells it depends on | 1-D DP, 2-D DP |
  | Heap as a tree plus its array view | Heap |
  | Interval timeline | Intervals |
  | Bit row of 0/1 cells | Bit Manipulation |
  | Trie nodes | Tries |

- **Custom input.** Edit the input box and re-run the trace.

### "What if?" modes (the innovative part)
- 🔨 **Break It.** Delete, comment out or change any line, or add an extra one, then re-run. A side-by-side split shows the original next to the broken version, marking the first step where the two diverge. The site then names what went wrong: wrong answer, infinite loop (stopped after a step limit), `IndexError`, or a slower time complexity.
- 🧪 **Curated mutations.** Each problem has 2–4 hand-picked "classic mistakes", each with an explanation. Examples:
  - Two Sum: store before you check, so `[3, 3]` breaks.
  - LC 560: remove `{0: 1}`, so subarrays that start at index 0 are missed.
  - Binary Search: write `lo = mid` instead of `mid + 1`, which loops forever.
  - Reverse Linked List: forget to save `nxt`, which loses the rest of the list.
- 🕵️ **Line Detective** (game). One line is hidden. Watch the broken animation and pick which line is missing.
- 🔮 **Predict the Next Frame** (game). The animation pauses. You guess the next value of a pointer, the map or the DP cell, and earn XP for correct guesses.
- 🧩 **Code Shuffle** (game). Put the template lines back in the right order.

---

## 4. Company tags: where they come from

I'll build these from public, open-source LeetCode company-wise datasets on GitHub (CSV lists per company, scraped from LeetCode's company tags), merged and matched by LC number to **your tracker problems only**.

- Each problem shows its companies, a frequency bar and a "last seen" bucket (6 months / 1 year / 2 years / all-time) where the data has one.
- A per-company page lists only your tracker problems.
- The 16 "Other" (GFG or custom) problems get **no company tags**. There is no reliable public data for them, so they will show "Classic / OA-style".
- The site will clearly state that tags are crowd-sourced and approximate, and will list the repositories used.

---

## 5. Look and feel
- **Theme.** Near-black background (`#0a0a0f`), neon accent per world (cyan, magenta, lime, amber), subtle glow and a soft grid backdrop. Monospace for code and a bold display font for headings.
- **Feel.** Micro-animations on XP gain, level-up confetti, and an optional sound toggle.
- **Code editor.** CodeMirror with a Python dark theme.
- **Layout.** Desktop first, with mobile still usable. Keyboard shortcuts: `←`/`→` step, `space` play, `B` toggles Break It.

---

## 6. Tech stack
- **Vite + React + TypeScript**, a static site with no backend.
- **Pyodide** for real Python tracing, lazy-loaded once (about 10 MB) and then cached.
- **D3 / SVG** for the renderers, **CodeMirror 6** for the editor, and **Framer Motion** for animation.
- **Progress** is stored in `localStorage`, with JSON export/import that reads your current tracker backup.
- **Content** is one JSON/MD file per problem, kept in `content/` (described below). This makes adding notes easy.
- **Hosting.** Runs locally with `npm run dev`, or can be deployed free (GitHub Pages / Cloudflare Pages) whenever you want.

Each problem's content file holds: `id, lc, title, topic, notebookPattern, difficulty, summary, approaches[], solution.py, vizSpec (which variable → which renderer), mutations[], tips[], companies[]`.

---

## 7. Build phases

| Phase | What ships | You can use it for |
|---|---|---|
| **1. Engine** | App shell, dark theme, World Map, XP/streak, tracker import, Pyodide tracer, array + hashmap + pointer renderers, Break It | Worlds 1–4 |
| **2. Worlds 1–6** | Codex cards and all problems for Arrays & Hashing, Bit Manipulation, Two Pointers, Sliding Window, Stack and Binary Search (55 problems) | Most of your notebook's patterns |
| **3. Worlds 7–13** | Linked list, tree, heap, interval and trie renderers, plus 44 problems | |
| **4. Worlds 14–18** | Graph, grid and DP-table renderers, plus 50 problems | |
| **5. Companies + games** | Company dataset merge, Company Prep, Line Detective, Predict, Shuffle, mock rounds | |
| **6. Polish** | Stats page, mobile, sounds, revision tuning | |

Each phase ends with a working site you can study from straight away.

---

## 8. Decisions (answered 2026-12-01)
1. **LC 2164 is added** as a bonus level in a "World 0 — Python Basics", together with the notebook's Python Basics topics. That makes 160 problems.
2. **Topics and patterns are the union of both files, with no duplicates.** Topics and patterns that appear in both files (Two Pointers, Sliding Window, Stack, Binary Search, Linked List, Greedy, Intervals, 1-D DP, Math) appear once. Notebook-only patterns (Python Basics, Frequency Counting, HashMap Lookup, HashMap Grouping, Prefix Sum/Product, Kadane) sit inside the matching tracker world. Tracker-only topics (Bit Manipulation, Trees, Heap, Backtracking, Tries, Graphs, Advanced Graphs, 2-D DP) each get their own template card. Every problem carries both its tracker topic and its notebook pattern.
3. **Stack: Vite + React + TypeScript.** Node 22 is installed.
