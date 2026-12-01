# DSA Quest

A dark, game-style DSA trainer built **only** from your two sources:

- `dsa-tracker.html`: 159 problems in 18 topics, in solve order.
- `dsa_notebook.pdf`: 15 patterns with their boilerplates and brute → better → optimal tables. It also adds LC 2164 as a bonus level.

That makes **160 problems** across 19 worlds, plus **24 pattern cards**. The cards merge the notebook's patterns and the tracker's topics without duplicates.

## Run it

```powershell
cd dsa-quest
npm install
npm run dev
```

Open http://localhost:5173. The first visit loads the Python runtime (about 13 MB, served locally from `public/pyodide`, so it works offline). After that it is cached.

To build a static site:

```powershell
npm run build
```

The output goes to `dist/`. It works from any folder or from GitHub Pages because `base` is `./`.

## What's inside

| Section | What it does |
|---|---|
| 🗺️ Map | Shows the 19 worlds in your tracker's order. Each world unlocks when the previous one is half cleared (or turn on "free roam"). It also shows daily quests, the reviews that are due, and a pattern of the day. |
| ⚔️ Level (problem) | Tabs: Brief, pattern-recognition quiz, Approaches table, **Visualize**, **Break It**, Games, Practice (your code vs the reference on tests), Tips, Companies, Notes. |
| 📘 Codex | 24 pattern cards. Each has a runnable boilerplate template, its variations, "question says → use" triggers, tips and traps, and a Template Shuffle drill. It also has the notebook's complexity rules and the OA memory trick. |
| 🎤 Interview (per problem) | **Edge-Case Hunter** (type an input that breaks a planted bug), **Dry-Run Table** (fill each variable after every line, graded), **Complexity Race** (guess time/space, then race brute vs optimal on growing n). |
| 🎤 Interview simulations | Pick a company and a round (Online Assessment 2Q/70 min, Phone Screen 1Q/30 min, Onsite 3Q/90 min). Questions are drawn from that company's tags, weighted by frequency. Code against hidden tests, then get a scorecard covering time, submissions, efficiency versus optimal, and a hire verdict. |
| 🤖 Coding agent | Works offline in Practice and, if you enable it, in simulations. **Brainstorm** gives 5 progressive hints. **Test cases** adds examples, edge cases and tiny random inputs. **Debug** finds the smallest failing input, explains the error and matches it against known classic mistakes. **Optimize** measures how your code grows with input size and compares it with the optimal solution. |
| 🏟️ Arena | 20 rapid-fire "which pattern?" questions, 15 s each, best score saved. |
| ⚔️ Bosses & badges | World bosses 👑 and pattern mini-bosses 🛡️ are timed fights in Practice. A 🏅 badge unlocks when every problem of a pattern is solved. |
| 🔬 Lab | Trace any Python line by line, or load any of the 160 problems. |
| 🏢 Companies | 318 companies matched to your 145 LeetCode problems, with frequency, how recently each was asked, a readiness %, and a 45-minute mock round. |
| 📊 Stats | Mastery heatmap, XP chart, weakest patterns, revision queue, and export / import. |

Progress is stored in the browser's `localStorage`. You can import your old tracker's **Export backup** JSON, and its ids map 1:1.

**Ranks:** 🥉 Bronze = solved · 🥈 Silver = revised · 🥇 Gold = revised + 1 Line Detective win + 2 correct predictions.

**Revision:** a solved problem comes back after 1 → 3 → 7 → 21 days. Problems you had already solved before using DSA Quest are spread over your first 10 days.

## How the visualizer works

`public/engine.py` runs inside Pyodide in a Web Worker (`public/pyworker.mjs`). It does three things:

- It executes your code under `sys.settrace` and records the line, locals, call stack, heap objects and stdout at every step.
- It stops infinite loops with a step limit. A watchdog in the runner also restarts the worker if it hangs.
- It runs tests by comparing your code with the reference solution on the same inputs.

`src/viz/scene.ts` decides how to draw each variable:

- Lists become array cells, with arrows for pointer names (`left`, `right`, `mid`, `i`, `j`, `slow`, `fast`…).
- `stack` and `q` are drawn as a stack and a queue, and `heap` as a tree plus its array.
- 2-D lists become grids or DP tables.
- A dict becomes key → value cards, a set becomes chips, and an adjacency dict becomes a graph.
- Objects with `next` become linked lists, objects with `left`/`right` become trees, and objects with `children` become tries.

A problem can add `viz` hints to override any of these choices.

The **Break It** lab lets you cut or duplicate any line, edit freely, or apply a curated "what if" mistake. It then:

- runs the original and your version side by side,
- finds the first step where they differ,
- reports one of: wrong answer, crash, infinite loop, hidden bug (fails other tests), or slower.

The games are generated automatically from each problem's code:

- **Line Detective** removes a line that actually breaks the tests.
- **Predict the Next Frame** pauses the run before a variable changes.
- **Code Shuffle** asks you to rebuild the code.

## Problem statements

Every problem has two full statements, switchable on the Brief tab, in Practice, and in Interview simulations:

- **LeetCode style:** description, examples with explanation, and constraints.
- **OA story style:** a story-type question with input format, output format, constraints, and sample stdin/stdout.

Descriptions, stories and constraints live in `src/data/statements.ts`. Examples, stdin/stdout samples and the input/output formats are generated by running the reference solutions, so they are always correct:

```powershell
node --experimental-strip-types scripts/dump.ts > problems.json
python -I scripts/examples.py problems.json src/data/examples.json
```

## Content and checks

- Problems: `src/data/problems/*.ts` (one file per group of worlds). Patterns: `src/data/patterns.ts`. Worlds: `src/data/worlds.ts`.
- `npm run check` runs `scripts/validate.py`. It executes every problem's demo, its tests and its "what if" mutations through the real engine. It flags a crash, a "what if" whose text isn't in the code, or a mutation that has no visible effect. A few no-effect cases are deliberate "still correct" lessons.
- Company tags (`src/data/companies.json`) come from the open-source dataset [liquidslr/leetcode-company-wise-problems](https://github.com/liquidslr/leetcode-company-wise-problems), matched by LeetCode slug. To rebuild them:

```powershell
git clone --depth 1 https://github.com/liquidslr/leetcode-company-wise-problems <dir>
node --experimental-strip-types scripts/dump.ts > problems.json
python -I scripts/companies.py <dir> problems.json src/data/companies.json
```

Company tags are crowd-sourced and approximate. The 15 GFG/custom problems have no tags.
