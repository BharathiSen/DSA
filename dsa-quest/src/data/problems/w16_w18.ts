import type { Problem } from "../types";

export const W16_W18: Problem[] = [
  // ───────────── World 16 · 1-D DP ─────────────
  {
    id: "70", order: 125, lc: 70, title: "Climbing Stairs", world: "dp1", pattern: "dp1", diff: "Easy", pre: true,
    summary: "You can climb 1 or 2 steps at a time. How many distinct ways reach step n?",
    example: "n = 4 → 5 · n = 5 → 8",
    approaches: [
      ["Plain recursion", "ways(n) = ways(n-1) + ways(n-2)", "O(2ⁿ)", "O(n) stack", "recomputes the same values"],
      ["Memo / DP array", "store each answer once", "O(n)", "O(n)", "array not needed"],
      ["Three variables ✔", "a, b, c rolling (exam pick)", "O(n)", "O(1)", "—"],
    ],
    code: `def climbStairs(n):
    if n <= 2:
        return n
    a, b = 1, 2
    for i in range(3, n + 1):
        c = a + b
        a = b
        b = c
    return b
`,
    call: `climbStairs(6)`,
    tests: [`climbStairs(1)`, `climbStairs(2)`, `climbStairs(4)`, `climbStairs(5)`],
    whatIf: [
      { q: "What if a, b start at 1, 1?", find: "a, b = 1, 2", repl: "a, b = 1, 1", why: "That's Fibonacci shifted wrongly: ways(2) is 2 (1+1 or 2), not 1." },
      { q: "What if we update a after b?", find: "        a = b\n        b = c", repl: "        b = c\n        a = b", why: "a gets the NEW b — both end up equal and the sequence breaks." },
      { q: "What if the loop runs to n (not n + 1)?", find: "range(3, n + 1)", repl: "range(3, n)", why: "Off by one: you return ways(n - 1)." },
    ],
    tips: ["Recurrence: the last move came from step n−1 or n−2.", "ways(1) = 1, ways(2) = 2."],
    say: "It's Fibonacci shifted by one; rolling variables give O(n) time and O(1) space.",
  },
  {
    id: "198", order: 126, lc: 198, title: "House Robber", world: "dp1", pattern: "dp1", diff: "Medium", pre: true,
    summary: "Rob houses for max money without robbing two adjacent houses.",
    example: "[1, 2, 3, 1] → 4 · [2, 7, 9, 3, 1] → 12",
    approaches: [
      ["Recursion", "rob(i) = max(rob(i-1), rob(i-2) + nums[i])", "O(2ⁿ)", "O(n)", "recomputes"],
      ["DP array", "dp[i] = best using first i houses", "O(n)", "O(n)", "—"],
      ["Two variables ✔", "keep only the last two dp values", "O(n)", "O(1)", "—"],
    ],
    code: `def rob(nums):
    prev2, prev1 = 0, 0
    for x in nums:
        cur = max(prev1, prev2 + x)
        prev2 = prev1
        prev1 = cur
    return prev1
`,
    call: `rob([2, 7, 9, 3, 1])`,
    tests: [`rob([1, 2, 3, 1])`, `rob([2, 1, 1, 2])`, `rob([5])`],
    whatIf: [
      { q: "What if we take prev1 + x?", find: "cur = max(prev1, prev2 + x)", repl: "cur = max(prev1, prev1 + x)", why: "prev1 may include the ADJACENT house — that's robbing neighbours." },
      { q: "What if we just alternate (even vs odd houses)?", find: "cur = max(prev1, prev2 + x)", repl: "cur = prev2 + x", why: "[2, 1, 1, 2] → best is 2 + 2 = 4 by skipping two houses; strict alternation gives 3." },
    ],
    tips: ["Take/skip DP: max(skip = dp[i-1], take = dp[i-2] + x)."],
  },
  {
    id: "322", order: 127, lc: 322, title: "Coin Change", world: "dp1", pattern: "dp1", diff: "Medium", pre: true,
    summary: "Fewest coins to make amount (unlimited coins), or -1.",
    example: "coins [1, 2, 5], amount 11 → 3 (5 + 5 + 1) · coins [2], amount 3 → -1",
    approaches: [
      ["✗ Greedy", "always take the biggest coin", "O(amount)", "O(1)", "fails for [1, 3, 4], amount 6"],
      ["Bottom-up DP ✔", "dp[a] = 1 + min(dp[a - c])", "O(amount·coins)", "O(amount)", "—"],
    ],
    code: `def coinChange(coins, amount):
    dp = [float("inf")] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] != float("inf") else -1
`,
    call: `coinChange([1, 3, 4], 6)`,
    tests: [`coinChange([1, 2, 5], 11)`, `coinChange([2], 3)`, `coinChange([1], 0)`],
    viz: [{ kind: "array", v: "dp", ptr: ["a"] }],
    whatIf: [
      { q: "What if dp starts at 0 instead of inf?", find: 'dp = [float("inf")] * (amount + 1)', repl: "dp = [0] * (amount + 1)", why: "min() with 0 always wins → every amount looks free." },
      { q: "What if we use greedy (biggest coin first)?", find: "        for c in coins:\n            if c <= a:\n                dp[a] = min(dp[a], dp[a - c] + 1)", repl: "        c = max([x for x in coins if x <= a], default=None)\n        if c:\n            dp[a] = dp[a - c] + 1", why: "[1, 3, 4] for 6: greedy picks 4 + 1 + 1 = 3 coins, but 3 + 3 = 2 coins." },
    ],
    tips: ["Base case dp[0] = 0; unreachable = inf.", "Min-DP → initialise with inf."],
  },
  {
    id: "152", order: 128, lc: 152, title: "Maximum Product Subarray", world: "dp1", pattern: "kadane", alt: "dp1", diff: "Medium", pre: true,
    summary: "Find the largest product of any contiguous subarray.",
    example: "[2, 3, -2, 4] → 6 · [-2, 0, -1] → 0 · [-2, 3, -4] → 24",
    approaches: [
      ["Brute", "every subarray product", "O(n²)", "O(1)", "slow"],
      ["Kadane (max & min) ✔", "track the max AND min product ending here; a negative swaps them", "O(n)", "O(1)", "—"],
    ],
    code: `def maxProduct(nums):
    best = nums[0]
    cur_max = cur_min = nums[0]
    for x in nums[1:]:
        candidates = (x, cur_max * x, cur_min * x)
        cur_max = max(candidates)
        cur_min = min(candidates)
        best = max(best, cur_max)
    return best
`,
    call: `maxProduct([-2, 3, -4])`,
    tests: [`maxProduct([2, 3, -2, 4])`, `maxProduct([-2, 0, -1])`, `maxProduct([-2])`, `maxProduct([2, -5, -2, -4, 3])`, `maxProduct([-1, -2, -3, 0])`],
    whatIf: [
      { q: "What if we only track the max?", find: "        candidates = (x, cur_max * x, cur_min * x)", repl: "        candidates = (x, cur_max * x)", why: "[-2, 3, -4]: the most negative product (-6) becomes the biggest (24) after another negative. You need the min too." },
      { q: "What if we update cur_max before computing cur_min?", find: "        candidates = (x, cur_max * x, cur_min * x)\n        cur_max = max(candidates)\n        cur_min = min(candidates)", repl: "        cur_max = max(x, cur_max * x, cur_min * x)\n        cur_min = min(x, cur_max * x, cur_min * x)", why: "cur_min then uses the NEW cur_max — compute both from the old values." },
    ],
    tips: ["Notebook files this under Kadane (§30); tracker under 1-D DP."],
  },
  {
    id: "746", order: 129, lc: 746, title: "Min Cost Climbing Stairs", world: "dp1", pattern: "dp1", diff: "Easy",
    summary: "Pay cost[i] to step on stair i, then climb 1 or 2. Start at 0 or 1; reach past the top with min cost.",
    example: "[10, 15, 20] → 15 · [1,100,1,1,1,100,1,1,100,1] → 6",
    approaches: [["DP ✔", "dp[i] = cost[i] + min(dp[i-1], dp[i-2]); answer = min of last two", "O(n)", "O(1)", "—"]],
    code: `def minCostClimbingStairs(cost):
    a, b = cost[0], cost[1]
    for i in range(2, len(cost)):
        a, b = b, cost[i] + min(a, b)
    return min(a, b)
`,
    call: `minCostClimbingStairs([1, 100, 1, 1, 1, 100, 1, 1, 100, 1])`,
    tests: [`minCostClimbingStairs([10, 15, 20])`, `minCostClimbingStairs([0, 0])`],
    whatIf: [
      { q: "What if we return b only?", find: "    return min(a, b)", repl: "    return b", why: "You can finish from the second-to-last stair too (jump 2)." },
    ],
    tips: ["The top is one step PAST the last stair."],
  },
  {
    id: "213", order: 130, lc: 213, title: "House Robber II", world: "dp1", pattern: "dp1", diff: "Medium",
    summary: "Houses are in a circle (first and last are neighbours). Max money without adjacent robberies.",
    example: "[2, 3, 2] → 3 · [1, 2, 3, 1] → 4",
    approaches: [["Two linear runs ✔", "max(rob(nums[1:]), rob(nums[:-1]))", "O(n)", "O(1)", "—"]],
    code: `def rob(nums):
    def line(arr):
        prev2 = prev1 = 0
        for x in arr:
            prev2, prev1 = prev1, max(prev1, prev2 + x)
        return prev1
    if len(nums) == 1:
        return nums[0]
    return max(line(nums[1:]), line(nums[:-1]))
`,
    call: `rob([2, 3, 2])`,
    tests: [`rob([1, 2, 3, 1])`, `rob([1, 2, 3])`, `rob([7])`],
    whatIf: [
      { q: "What if we ignore the circle?", find: "    return max(line(nums[1:]), line(nums[:-1]))", repl: "    return line(nums)", why: "[2, 3, 2] → 4 by robbing both ends, but they're neighbours in a circle." },
      { q: "What if we drop the single-house case?", find: "    if len(nums) == 1:\n        return nums[0]\n", repl: "", why: "With one house both slices are empty → 0." },
    ],
    tips: ["Break the circle: either skip the first house or skip the last."],
  },
  {
    id: "300", order: 131, lc: 300, title: "Longest Increasing Subsequence", world: "dp1", pattern: "dp1", diff: "Medium",
    summary: "Length of the longest strictly increasing subsequence.",
    example: "[10, 9, 2, 5, 3, 7, 101, 18] → 4 ([2, 3, 7, 18])",
    approaches: [
      ["DP ✔", "dp[i] = 1 + max(dp[j]) for j < i with nums[j] < nums[i]", "O(n²)", "O(n)", "—"],
      ["Patience", "tails array + binary search", "O(n log n)", "O(n)", "follow-up"],
    ],
    code: `def lengthOfLIS(nums):
    dp = [1] * len(nums)
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] < nums[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp)
`,
    call: `lengthOfLIS([10, 9, 2, 5, 3, 7, 101, 18])`,
    tests: [`lengthOfLIS([0, 1, 0, 3, 2, 3])`, `lengthOfLIS([7, 7, 7, 7])`, `lengthOfLIS([1, 3, 6, 7, 9, 4, 10, 5, 6])`],
    viz: [{ kind: "array", v: "nums", ptr: ["i", "j"] }, { kind: "array", v: "dp", ptr: ["i", "j"] }],
    whatIf: [
      { q: "What if we allow equal values (≤)?", find: "if nums[j] < nums[i]:", repl: "if nums[j] <= nums[i]:", why: "[7, 7, 7, 7] must be 1 — the subsequence is STRICTLY increasing." },
      { q: "What if we return dp[-1]?", find: "    return max(dp)", repl: "    return dp[-1]", why: "The LIS doesn't have to end at the last element." },
    ],
    tips: ["dp[i] = LIS that ENDS at i — so the answer is max(dp)."],
  },
  {
    id: "139", order: 132, lc: 139, title: "Word Break", world: "dp1", pattern: "dp1", diff: "Medium",
    summary: "Can s be split into a sequence of dictionary words (reuse allowed)?",
    example: '"leetcode", ["leet","code"] → True · "catsandog", ["cats","dog","sand","and","cat"] → False',
    approaches: [
      ["Recursion", "try every prefix", "O(2ⁿ)", "O(n)", "recomputes suffixes"],
      ["DP ✔", "dp[i] = True if some dp[j] is True and s[j:i] is a word", "O(n²·L)", "O(n)", "—"],
    ],
    code: `def wordBreak(s, wordDict):
    words = set(wordDict)
    dp = [False] * (len(s) + 1)
    dp[0] = True
    for i in range(1, len(s) + 1):
        for j in range(i):
            if dp[j] and s[j:i] in words:
                dp[i] = True
                break
    return dp[len(s)]
`,
    call: `wordBreak("applepenapple", ["apple", "pen"])`,
    tests: [`wordBreak("leetcode", ["leet", "code"])`, `wordBreak("catsandog", ["cats", "dog", "sand", "and", "cat"])`],
    viz: [{ kind: "array", v: "dp", ptr: ["i", "j"] }],
    whatIf: [
      { q: "What if dp[0] is False?", find: "    dp[0] = True\n", repl: "", why: "The empty prefix must be 'breakable' — otherwise nothing can start." },
      { q: "What if we don't check dp[j]?", find: "if dp[j] and s[j:i] in words:", repl: "if s[j:i] in words:", why: "Any word ending at i would count even if the part before it can't be split." },
    ],
    tips: ["dp over prefix lengths: dp[i] is about s[:i]."],
  },
  {
    id: "5", order: 133, lc: 5, title: "Longest Palindromic Substring", world: "dp1", pattern: "dp1", alt: "two-pointers", diff: "Medium",
    summary: "Return the longest palindromic substring.",
    example: '"babad" → "bab" (or "aba") · "cbbd" → "bb"',
    approaches: [
      ["Brute", "check every substring", "O(n³)", "O(1)", "slow"],
      ["Expand around center ✔", "each index (odd) and each gap (even) is a center", "O(n²)", "O(1)", "—"],
    ],
    code: `def longestPalindrome(s):
    best = ""
    for center in range(len(s)):
        for l, r in ((center, center), (center, center + 1)):
            while l >= 0 and r < len(s) and s[l] == s[r]:
                l -= 1
                r += 1
            if r - l - 1 > len(best):
                best = s[l + 1 : r]
    return best
`,
    call: `longestPalindrome("cbbd")`,
    tests: [`longestPalindrome("babad")`, `longestPalindrome("a")`, `longestPalindrome("forgeeksskeegfor")`],
    cmp: "exact",
    viz: [{ kind: "array", v: "s", ptr: ["l", "r", "center"] }],
    whatIf: [
      { q: "What if we only try odd-length centers?", find: "for l, r in ((center, center), (center, center + 1)):", repl: "for l, r in ((center, center),):", why: '"cbbd" → "bb" is even length — it has no single middle character.' },
      { q: "What if we slice s[l:r]?", find: "best = s[l + 1 : r]", repl: "best = s[l:r]", why: "After the loop l and r have stepped ONE past the palindrome; the slice must start at l + 1." },
    ],
    tips: ["2n − 1 centers, each expands in O(n)."],
  },
  {
    id: "647", order: 134, lc: 647, title: "Palindromic Substrings", world: "dp1", pattern: "dp1", alt: "two-pointers", diff: "Medium",
    summary: "Count all palindromic substrings.",
    example: '"abc" → 3 · "aaa" → 6',
    approaches: [["Expand around center ✔", "every successful expansion is one more palindrome", "O(n²)", "O(1)", "—"]],
    code: `def countSubstrings(s):
    count = 0
    for center in range(len(s)):
        for l, r in ((center, center), (center, center + 1)):
            while l >= 0 and r < len(s) and s[l] == s[r]:
                count += 1
                l -= 1
                r += 1
    return count
`,
    call: `countSubstrings("aaa")`,
    tests: [`countSubstrings("abc")`, `countSubstrings("abba")`],
    viz: [{ kind: "array", v: "s", ptr: ["l", "r"] }],
    whatIf: [
      { q: "What if we only count odd palindromes?", find: "for l, r in ((center, center), (center, center + 1)):", repl: "for l, r in ((center, center),):", why: '"aa", "abba" are even-length and get missed.' },
    ],
    tips: ["Same skeleton as LC 5 — count instead of keep the longest."],
  },
  {
    id: "91", order: 135, lc: 91, title: "Decode Ways", world: "dp1", pattern: "dp1", diff: "Medium",
    summary: "Letters map to 1–26. Count the ways to decode a digit string.",
    example: '"12" → 2 (AB, L) · "226" → 3 · "06" → 0',
    approaches: [["DP ✔", "dp[i] = dp[i-1] if s[i-1] != '0' + dp[i-2] if s[i-2:i] in 10..26", "O(n)", "O(n)", "—"]],
    code: `def numDecodings(s):
    n = len(s)
    dp = [0] * (n + 1)
    dp[0] = 1
    for i in range(1, n + 1):
        if s[i - 1] != "0":
            dp[i] += dp[i - 1]
        if i >= 2 and 10 <= int(s[i - 2 : i]) <= 26:
            dp[i] += dp[i - 2]
    return dp[n]
`,
    call: `numDecodings("226")`,
    tests: [`numDecodings("12")`, `numDecodings("06")`, `numDecodings("10")`, `numDecodings("27")`],
    viz: [{ kind: "array", v: "dp", ptr: ["i"] }],
    whatIf: [
      { q: "What if two-digit codes start at 1 instead of 10?", find: "10 <= int(s[i - 2 : i]) <= 26", repl: "1 <= int(s[i - 2 : i]) <= 26", why: '"06" is not a valid two-digit code — leading zeros are not allowed.' },
      { q: "What if we allow a single '0'?", find: '        if s[i - 1] != "0":\n            dp[i] += dp[i - 1]', repl: "        dp[i] += dp[i - 1]", why: "There's no letter for 0 alone." },
    ],
    tips: ["Climbing Stairs with conditions on each step."],
  },
  {
    id: "416", order: 136, lc: 416, title: "Partition Equal Subset Sum", world: "dp1", pattern: "dp1", diff: "Medium", boss: true,
    summary: "Can the array be split into two subsets with equal sums?",
    example: "[1, 5, 11, 5] → True · [1, 2, 3, 5] → False",
    approaches: [
      ["Recursion", "include/exclude each number", "O(2ⁿ)", "O(n)", "slow"],
      ["Set of reachable sums ✔", "subset-sum to total // 2", "O(n·sum)", "O(sum)", "—"],
    ],
    code: `def canPartition(nums):
    total = sum(nums)
    if total % 2:
        return False
    target = total // 2
    reachable = {0}
    for x in nums:
        reachable = reachable | {s + x for s in reachable if s + x <= target}
        if target in reachable:
            return True
    return target in reachable
`,
    call: `canPartition([1, 5, 11, 5])`,
    tests: [`canPartition([1, 2, 3, 5])`, `canPartition([2, 2])`, `canPartition([1])`],
    whatIf: [
      { q: "What if we skip the odd-total check?", find: "    if total % 2:\n        return False\n", repl: "", why: "An odd total can't split evenly; target = total // 2 rounds down and may be reachable by accident." },
      { q: "What if we lose the old sums each round?", find: "reachable = reachable | {s + x for s in reachable if s + x <= target}", repl: "reachable = {s + x for s in reachable if s + x <= target}", why: "Then every number MUST be used — you forgot the 'skip x' choice." },
    ],
    tips: ["Classic 0/1 knapsack in disguise."],
  },

  // ───────────── World 17 · 2-D DP ─────────────
  {
    id: "62", order: 137, lc: 62, title: "Unique Paths", world: "dp2", pattern: "dp2", diff: "Medium",
    summary: "Robot moves only right or down in an m×n grid. How many paths from top-left to bottom-right?",
    example: "m = 3, n = 7 → 28 · m = 3, n = 2 → 3",
    approaches: [
      ["Recursion", "paths(r, c) = paths(r+1, c) + paths(r, c+1)", "O(2^(m+n))", "O(m+n)", "slow"],
      ["DP ✔", "dp[r][c] = dp[r-1][c] + dp[r][c-1]", "O(m·n)", "O(m·n)", "—"],
      ["Math", "C(m+n−2, m−1)", "O(m+n)", "O(1)", "—"],
    ],
    code: `def uniquePaths(m, n):
    dp = [[1] * n for _ in range(m)]
    for r in range(1, m):
        for c in range(1, n):
            dp[r][c] = dp[r - 1][c] + dp[r][c - 1]
    return dp[m - 1][n - 1]
`,
    call: `uniquePaths(3, 4)`,
    tests: [`uniquePaths(3, 7)`, `uniquePaths(1, 1)`],
    viz: [{ kind: "grid", v: "dp", cell: ["r", "c"] }],
    whatIf: [
      { q: "What if we build rows with [[1] * n] * m?", find: "dp = [[1] * n for _ in range(m)]", repl: "dp = [[1] * n] * m", why: "Surprise: it still works HERE. Every row is the same list, so this silently turns into the 1-D rolling-row optimisation. In most other grids (Edit Distance, LCS) shared rows corrupt the answer — always build rows with a comprehension." },
      { q: "What if the first row/col start at 0?", find: "[[1] * n for _ in range(m)]", repl: "[[0] * n for _ in range(m)]", why: "There's exactly 1 way along the top edge and left edge; zeros make everything 0." },
    ],
    tips: ["Edges have exactly one path each."],
  },
  {
    id: "1143", order: 138, lc: 1143, title: "Longest Common Subsequence", world: "dp2", pattern: "dp2", diff: "Medium",
    summary: "Length of the longest subsequence common to both strings.",
    example: '"abcde", "ace" → 3 · "abc", "def" → 0',
    approaches: [["DP ✔", "match → diagonal + 1; else max(up, left)", "O(m·n)", "O(m·n)", "—"]],
    code: `def longestCommonSubsequence(text1, text2):
    m, n = len(text1), len(text2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if text1[i - 1] == text2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]
`,
    call: `longestCommonSubsequence("abcde", "ace")`,
    tests: [`longestCommonSubsequence("abc", "def")`, `longestCommonSubsequence("bsbininm", "jmjkbkjkv")`],
    viz: [{ kind: "grid", v: "dp", cell: ["i", "j"] }],
    whatIf: [
      { q: "What if a match adds to max(up, left) instead of the diagonal?", find: "dp[i][j] = dp[i - 1][j - 1] + 1", repl: "dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]) + 1", why: "That can reuse the same character twice." },
    ],
    tips: ["The extra row/column of zeros = the empty prefix."],
  },
  {
    id: "518", order: 139, lc: 518, title: "Coin Change II", world: "dp2", pattern: "dp2", diff: "Medium",
    summary: "Number of combinations (order doesn't matter) of coins that make amount.",
    example: "amount 5, coins [1, 2, 5] → 4",
    approaches: [["DP (1-D rolling) ✔", "coins in the OUTER loop: dp[a] += dp[a - c]", "O(coins·amount)", "O(amount)", "—"]],
    code: `def change(amount, coins):
    dp = [0] * (amount + 1)
    dp[0] = 1
    for c in coins:
        for a in range(c, amount + 1):
            dp[a] += dp[a - c]
    return dp[amount]
`,
    call: `change(5, [1, 2, 5])`,
    tests: [`change(3, [2])`, `change(10, [10])`, `change(0, [7])`],
    viz: [{ kind: "array", v: "dp", ptr: ["a"] }],
    whatIf: [
      { q: "What if we swap the loops (amount outside)?", find: "    for c in coins:\n        for a in range(c, amount + 1):\n            dp[a] += dp[a - c]", repl: "    for a in range(1, amount + 1):\n        for c in coins:\n            if c <= a:\n                dp[a] += dp[a - c]", why: "That counts PERMUTATIONS (1+2 and 2+1 separately) — 9 instead of 4." },
    ],
    tips: ["Coins outer = combinations; amount outer = permutations. Classic interview question!"],
  },
  {
    id: "494", order: 140, lc: 494, title: "Target Sum", world: "dp2", pattern: "dp2", diff: "Medium",
    summary: "Put + or − before each number. How many ways reach target?",
    example: "[1, 1, 1, 1, 1], target 3 → 5",
    approaches: [
      ["Brute", "try all 2ⁿ sign choices", "O(2ⁿ)", "O(n)", "slow"],
      ["DP over (index, sum) ✔", "dictionary of sum → ways, updated per number", "O(n·sum)", "O(sum)", "—"],
    ],
    code: `def findTargetSumWays(nums, target):
    ways = {0: 1}
    for x in nums:
        nxt = defaultdict(int)
        for s, cnt in ways.items():
            nxt[s + x] += cnt
            nxt[s - x] += cnt
        ways = nxt
    return ways.get(target, 0)
`,
    call: `findTargetSumWays([1, 1, 1, 1, 1], 3)`,
    tests: [`findTargetSumWays([1], 1)`, `findTargetSumWays([0, 0, 1], 1)`],
    whatIf: [
      { q: "What if we update ways in place?", find: "        nxt = defaultdict(int)\n        for s, cnt in ways.items():\n            nxt[s + x] += cnt\n            nxt[s - x] += cnt\n        ways = nxt", repl: "        for s, cnt in list(ways.items()):\n            ways[s + x] = ways.get(s + x, 0) + cnt\n            ways[s - x] = ways.get(s - x, 0) + cnt", why: "Old sums stay in the dict, so numbers get 'skipped' — but every number must get a sign." },
    ],
    tips: ["Can also reduce to subset-sum: P − N = target, P + N = total."],
  },
  {
    id: "309", order: 141, lc: 309, title: "Best Time to Buy/Sell With Cooldown", world: "dp2", pattern: "dp2", diff: "Medium",
    summary: "Unlimited transactions, but after selling you must rest one day. Max profit?",
    example: "[1, 2, 3, 0, 2] → 3 (buy, sell, cooldown, buy, sell)",
    approaches: [["State machine DP ✔", "states: hold, sold (just sold), rest", "O(n)", "O(1)", "—"]],
    code: `def maxProfit(prices):
    hold = float("-inf")
    sold = 0
    rest = 0
    for p in prices:
        prev_sold = sold
        sold = hold + p
        hold = max(hold, rest - p)
        rest = max(rest, prev_sold)
    return max(sold, rest)
`,
    call: `maxProfit([1, 2, 3, 0, 2])`,
    tests: [`maxProfit([1])`, `maxProfit([2, 1, 4])`, `maxProfit([6, 1, 3, 2, 4, 7])`],
    whatIf: [
      { q: "What if you can buy right after selling (no cooldown)?", find: "hold = max(hold, rest - p)", repl: "hold = max(hold, max(rest, prev_sold) - p)", why: "Buying from 'sold' skips the mandatory rest day." },
    ],
    tips: ["Draw the 3 states and arrows: rest → hold (buy), hold → sold (sell), sold → rest (cooldown)."],
  },
  {
    id: "97", order: 142, lc: 97, title: "Interleaving String", world: "dp2", pattern: "dp2", diff: "Medium",
    summary: "Is s3 formed by interleaving s1 and s2 (keeping each one's order)?",
    example: '"aabcc", "dbbca", "aadbbcbcac" → True',
    approaches: [["DP ✔", "dp[i][j] = s3[:i+j] can be formed from s1[:i] and s2[:j]", "O(m·n)", "O(m·n)", "—"]],
    code: `def isInterleave(s1, s2, s3):
    m, n = len(s1), len(s2)
    if m + n != len(s3):
        return False
    dp = [[False] * (n + 1) for _ in range(m + 1)]
    dp[0][0] = True
    for i in range(m + 1):
        for j in range(n + 1):
            if i > 0 and dp[i - 1][j] and s1[i - 1] == s3[i + j - 1]:
                dp[i][j] = True
            if j > 0 and dp[i][j - 1] and s2[j - 1] == s3[i + j - 1]:
                dp[i][j] = True
    return dp[m][n]
`,
    call: `isInterleave("ab", "cd", "acbd")`,
    tests: [`isInterleave("aabcc", "dbbca", "aadbbcbcac")`, `isInterleave("aabcc", "dbbca", "aadbbbaccc")`, `isInterleave("", "", "")`, `isInterleave("a", "b", "abX")`],
    viz: [{ kind: "grid", v: "dp", cell: ["i", "j"] }],
    whatIf: [
      { q: "What if we skip the length check?", find: "    if m + n != len(s3):\n        return False\n", repl: "", why: 's3 with extra characters could still have dp[m][n] = True ("a", "b", "abX").' },
    ],
    tips: ["Index into s3 with i + j - 1."],
  },
  {
    id: "72", order: 143, lc: 72, title: "Edit Distance", world: "dp2", pattern: "dp2", diff: "Medium", boss: true,
    summary: "Minimum insert/delete/replace operations to turn word1 into word2.",
    example: '"horse" → "ros" = 3 · "intention" → "execution" = 5',
    approaches: [["DP ✔", "equal → diagonal; else 1 + min(insert, delete, replace)", "O(m·n)", "O(m·n)", "—"]],
    code: `def minDistance(word1, word2):
    m, n = len(word1), len(word2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[m][n]
`,
    call: `minDistance("horse", "ros")`,
    tests: [`minDistance("intention", "execution")`, `minDistance("", "abc")`],
    viz: [{ kind: "grid", v: "dp", cell: ["i", "j"] }],
    whatIf: [
      { q: "What if we forget the base row/column?", find: "    for i in range(m + 1):\n        dp[i][0] = i\n    for j in range(n + 1):\n        dp[0][j] = j\n", repl: "", why: "Turning a prefix into the empty string costs its length — without that the answers are too small." },
      { q: "What if we drop 'replace' (diagonal) from the min?", find: "min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])", repl: "min(dp[i - 1][j], dp[i][j - 1])", why: "Then a replacement costs 2 (delete + insert)." },
    ],
    tips: ["up = delete, left = insert, diagonal = replace."],
  },

  // ───────────── World 18 · Math & Geometry ─────────────
  {
    id: "x-swap", order: 144, title: "Swap Two Numbers Without a Third Variable", world: "math", pattern: "math", diff: "Easy", pre: true,
    summary: "Swap a and b without using a temporary variable.",
    example: "a = 5, b = 9 → a = 9, b = 5",
    approaches: [
      ["Tuple swap ✔", "a, b = b, a", "O(1)", "O(1)", "Python-only"],
      ["Arithmetic", "a = a + b; b = a − b; a = a − b", "O(1)", "O(1)", "overflow in fixed-width languages"],
      ["XOR", "a ^= b; b ^= a; a ^= b", "O(1)", "O(1)", "breaks if both are the same memory"],
    ],
    code: `def swap(a, b):
    a = a + b
    b = a - b
    a = a - b
    return a, b
`,
    call: `swap(5, 9)`,
    tests: [`swap(-3, 7)`, `swap(0, 0)`],
    whatIf: [
      { q: "What if the last line is a = a + b?", find: "    a = a - b\n    return", repl: "    a = a + b\n    return", why: "After line 2, b holds the old a; a must SUBTRACT it to get the old b." },
    ],
    tips: ["In Python just write a, b = b, a — but know the arithmetic and XOR tricks for interviews."],
  },
  {
    id: "x-fact", order: 145, title: "Factorial of a Number", world: "math", pattern: "math", diff: "Easy", pre: true,
    summary: "Compute n! = 1 × 2 × … × n (0! = 1).",
    example: "5 → 120 · 0 → 1",
    approaches: [
      ["Loop ✔", "multiply 1..n", "O(n)", "O(1)", "—"],
      ["Recursion", "n × fact(n − 1)", "O(n)", "O(n) stack", "recursion depth"],
    ],
    code: `def factorial(n):
    result = 1
    for i in range(2, n + 1):
        result *= i
    return result
`,
    call: `factorial(5)`,
    tests: [`factorial(0)`, `factorial(1)`, `factorial(10)`],
    whatIf: [
      { q: "What if result starts at 0?", find: "    result = 1", repl: "    result = 0", why: "Anything times 0 is 0 — the multiplicative identity is 1." },
      { q: "What if the range stops at n?", find: "range(2, n + 1)", repl: "range(2, n)", why: "range excludes the stop value → you compute (n − 1)!." },
    ],
    tips: ["Python ints are unbounded, so 100! just works."],
  },
  {
    id: "9", order: 146, lc: 9, title: "Palindrome Number", world: "math", pattern: "math", diff: "Easy", pre: true,
    summary: "Is the integer a palindrome (without converting to a string)?",
    example: "121 → True · -121 → False · 10 → False",
    approaches: [
      ["String", "str(x) == str(x)[::-1]", "O(d)", "O(d)", "uses a string"],
      ["Reverse number ✔", "digit loop builds the reverse", "O(d)", "O(1)", "—"],
    ],
    code: `def isPalindrome(x):
    if x < 0:
        return False
    original, rev = x, 0
    while x > 0:
        rev = rev * 10 + x % 10
        x //= 10
    return original == rev
`,
    call: `isPalindrome(121)`,
    tests: [`isPalindrome(-121)`, `isPalindrome(10)`, `isPalindrome(0)`],
    whatIf: [
      { q: "What if we compare with x at the end?", find: "    return original == rev", repl: "    return x == rev", why: "x has been reduced to 0 by the loop — save the original first." },
      { q: "What if we use / instead of //?", find: "        x //= 10", repl: "        x /= 10", why: "/ gives floats (12.1, 1.21 …) that only reach 0 after ~300 steps — rev becomes a huge float and nothing matches." },
    ],
    tips: ["Digit loop: digit = n % 10, n //= 10."],
  },
  {
    id: "x-arm", order: 147, title: "Armstrong Number", world: "math", pattern: "math", diff: "Easy", pre: true,
    summary: "Is n equal to the sum of its digits each raised to the number of digits?",
    example: "153 = 1³ + 5³ + 3³ → True · 9474 → True · 123 → False",
    approaches: [["Digit loop ✔", "count digits, then sum digit^k", "O(d)", "O(1)", "—"]],
    code: `def isArmstrong(n):
    k = len(str(n))
    total, x = 0, n
    while x > 0:
        digit = x % 10
        total += digit ** k
        x //= 10
    return total == n
`,
    call: `isArmstrong(153)`,
    tests: [`isArmstrong(9474)`, `isArmstrong(123)`, `isArmstrong(7)`],
    whatIf: [
      { q: "What if the power is always 3?", find: "total += digit ** k", repl: "total += digit ** 3", why: "Only right for 3-digit numbers — 9474 needs the 4th power." },
    ],
    tips: ["k = number of digits."],
  },
  {
    id: "x-prime", order: 148, title: "Prime Number Check", world: "math", pattern: "math", diff: "Easy", pre: true,
    summary: "Is n a prime number?",
    example: "7 → True · 1 → False · 49 → False",
    approaches: [
      ["Brute", "try every divisor 2..n−1", "O(n)", "O(1)", "too slow for big n"],
      ["√n ✔", "divisors come in pairs; check up to √n", "O(√n)", "O(1)", "—"],
    ],
    code: `def isPrime(n):
    if n < 2:
        return False
    i = 2
    while i * i <= n:
        if n % i == 0:
            return False
        i += 1
    return True
`,
    call: `isPrime(49)`,
    tests: [`isPrime(7)`, `isPrime(1)`, `isPrime(2)`, `isPrime(97)`],
    whatIf: [
      { q: "What if the loop uses i * i < n?", find: "while i * i <= n:", repl: "while i * i < n:", why: "Perfect squares like 49 = 7 × 7 slip through as 'prime'." },
      { q: "What if we forget n < 2?", find: "    if n < 2:\n        return False\n", repl: "", why: "1 (and 0) would be reported as prime." },
    ],
    tips: ["If n has a factor > √n, it also has one < √n."],
  },
  {
    id: "x-gcd", order: 149, title: "GCD and LCM", world: "math", pattern: "math", diff: "Easy", pre: true,
    summary: "Compute the greatest common divisor and least common multiple of a and b.",
    example: "12, 18 → GCD 6, LCM 36",
    approaches: [
      ["Brute", "try every number down from min(a, b)", "O(min(a,b))", "O(1)", "slow"],
      ["Euclid ✔", "gcd(a, b) = gcd(b, a % b)", "O(log min)", "O(1)", "—"],
    ],
    code: `def gcd_lcm(a, b):
    x, y = a, b
    while y:
        x, y = y, x % y
    g = x
    lcm = a * b // g
    return g, lcm
`,
    call: `gcd_lcm(12, 18)`,
    tests: [`gcd_lcm(7, 3)`, `gcd_lcm(100, 75)`],
    whatIf: [
      { q: "What if we update x and y on separate lines?", find: "        x, y = y, x % y", repl: "        x = y\n        y = x % y", why: "y uses the NEW x (= old y) → y % y = 0 immediately; you return b." },
    ],
    tips: ["LCM = a × b // GCD.", "math.gcd exists — but know Euclid."],
  },
  {
    id: "x-pow", order: 150, title: "Power of a Number", world: "math", pattern: "math", diff: "Easy", pre: true,
    summary: "Compute x^n for a non-negative integer n.",
    example: "2, 10 → 1024",
    approaches: [
      ["Loop", "multiply n times", "O(n)", "O(1)", "slow for huge n"],
      ["Binary exponentiation ✔", "square the base, halve the exponent", "O(log n)", "O(1)", "—"],
    ],
    code: `def power(x, n):
    result = 1
    while n > 0:
        if n % 2 == 1:
            result *= x
        x *= x
        n //= 2
    return result
`,
    call: `power(3, 5)`,
    tests: [`power(2, 10)`, `power(5, 0)`, `power(7, 1)`],
    whatIf: [
      { q: "What if we forget to square x?", find: "        x *= x\n", repl: "", why: "Each bit of n stands for x^(2^k) — without squaring you multiply by plain x." },
    ],
    tips: ["Look at n in binary: multiply in x^(2^k) for every 1 bit."],
  },
  {
    id: "x-fib", order: 151, title: "Fibonacci Sequence", world: "math", pattern: "math", alt: "dp1", diff: "Easy", pre: true,
    summary: "Return the first n Fibonacci numbers (0, 1, 1, 2, 3, …).",
    example: "n = 7 → [0, 1, 1, 2, 3, 5, 8]",
    approaches: [
      ["Recursion", "fib(n) = fib(n-1) + fib(n-2)", "O(2ⁿ)", "O(n)", "recomputes"],
      ["Iteration ✔", "each term from the previous two", "O(n)", "O(1) extra", "—"],
    ],
    code: `def fibonacci(n):
    seq = []
    a, b = 0, 1
    for _ in range(n):
        seq.append(a)
        a, b = b, a + b
    return seq
`,
    call: `fibonacci(7)`,
    tests: [`fibonacci(0)`, `fibonacci(1)`, `fibonacci(10)`],
    whatIf: [
      { q: "What if we update a and b separately?", find: "        a, b = b, a + b", repl: "        a = b\n        b = a + b", why: "b uses the NEW a → you get powers of two (1, 2, 4, 8 …)." },
    ],
    tips: ["Fibonacci = the smallest DP: only the last two values matter."],
  },
  {
    id: "66", order: 152, lc: 66, title: "Plus One", world: "math", pattern: "math", diff: "Easy",
    summary: "A number is stored as a list of digits. Add one.",
    example: "[1, 2, 3] → [1, 2, 4] · [9, 9] → [1, 0, 0]",
    approaches: [["Carry from the right ✔", "9 → 0 and continue; otherwise +1 and stop; all 9s → prepend 1", "O(n)", "O(1)", "—"]],
    code: `def plusOne(digits):
    for i in range(len(digits) - 1, -1, -1):
        if digits[i] < 9:
            digits[i] += 1
            return digits
        digits[i] = 0
    return [1] + digits
`,
    call: `plusOne([1, 9, 9])`,
    tests: [`plusOne([1, 2, 3])`, `plusOne([9, 9])`, `plusOne([0])`],
    viz: [{ kind: "array", v: "digits", ptr: ["i"] }],
    whatIf: [
      { q: "What if we forget the all-9s case?", find: "    return [1] + digits", repl: "    return digits", why: "[9, 9] would become [0, 0] — the final carry needs a new digit." },
    ],
    tips: ["Stop as soon as there's no carry."],
  },
  {
    id: "202", order: 153, lc: 202, title: "Happy Number", world: "math", pattern: "math", alt: "hash-lookup", diff: "Easy",
    summary: "Repeatedly replace n with the sum of the squares of its digits. Happy if it reaches 1; unhappy if it loops forever.",
    example: "19 → 82 → 68 → 100 → 1 → True · 2 → False",
    approaches: [
      ["Set ✔", "remember seen values; a repeat means a cycle", "O(log n)", "O(log n)", "—"],
      ["Floyd", "slow/fast on the sequence", "O(log n)", "O(1)", "—"],
    ],
    code: `def isHappy(n):
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        total = 0
        while n > 0:
            total += (n % 10) ** 2
            n //= 10
        n = total
    return n == 1
`,
    call: `isHappy(19)`,
    tests: [`isHappy(2)`, `isHappy(1)`, `isHappy(7)`],
    whatIf: [
      { q: "What if we don't detect cycles?", find: "while n != 1 and n not in seen:", repl: "while n != 1:", why: "Unhappy numbers loop forever (4 → 16 → 37 → … → 4)." },
    ],
    tips: ["Cycle detection = HashSet or fast/slow pointers."],
  },
  {
    id: "48", order: 154, lc: 48, title: "Rotate Image", world: "math", pattern: "math", diff: "Medium",
    summary: "Rotate an n×n matrix 90° clockwise in place.",
    example: "[[1,2,3],[4,5,6],[7,8,9]] → [[7,4,1],[8,5,2],[9,6,3]]",
    approaches: [
      ["Copy", "new[j][n-1-i] = old[i][j]", "O(n²)", "O(n²)", "not in place"],
      ["Transpose + reverse ✔", "swap across the diagonal, then reverse each row", "O(n²)", "O(1)", "—"],
    ],
    code: `def rotate(matrix):
    n = len(matrix)
    for i in range(n):
        for j in range(i + 1, n):
            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]
    for row in matrix:
        row.reverse()
`,
    call: `inplace(rotate, [[1, 2, 3], [4, 5, 6], [7, 8, 9]])`,
    tests: [`inplace(rotate, [[5, 1, 9, 11], [2, 4, 8, 10], [13, 3, 6, 7], [15, 14, 12, 16]])`, `inplace(rotate, [[1]])`],
    viz: [{ kind: "grid", v: "matrix", cell: ["i", "j"] }],
    whatIf: [
      { q: "What if j starts at 0 (full transpose loop)?", find: "for j in range(i + 1, n):", repl: "for j in range(n):", why: "Every pair is swapped TWICE → back to the original. Only touch the upper triangle." },
      { q: "What if we reverse the row order instead of each row?", find: "    for row in matrix:\n        row.reverse()", repl: "    matrix.reverse()", why: "Transpose + reverse rows-order = rotate COUNTER-clockwise." },
    ],
    tips: ["Clockwise = transpose, then mirror left↔right."],
  },
  {
    id: "54", order: 155, lc: 54, title: "Spiral Matrix", world: "math", pattern: "math", diff: "Medium",
    summary: "Return all elements of an m×n matrix in spiral order.",
    example: "[[1,2,3],[4,5,6],[7,8,9]] → [1,2,3,6,9,8,7,4,5]",
    approaches: [["Four boundaries ✔", "walk top row, right col, bottom row, left col; shrink each", "O(m·n)", "O(1)", "—"]],
    code: `def spiralOrder(matrix):
    res = []
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            res.append(matrix[top][c])
        top += 1
        for r in range(top, bottom + 1):
            res.append(matrix[r][right])
        right -= 1
        if top <= bottom:
            for c in range(right, left - 1, -1):
                res.append(matrix[bottom][c])
            bottom -= 1
        if left <= right:
            for r in range(bottom, top - 1, -1):
                res.append(matrix[r][left])
            left += 1
    return res
`,
    call: `spiralOrder([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]])`,
    tests: [`spiralOrder([[1, 2, 3], [4, 5, 6], [7, 8, 9]])`, `spiralOrder([[1], [2], [3]])`, `spiralOrder([[1, 2, 3]])`],
    viz: [{ kind: "grid", v: "matrix", cell: ["top", "c"] }],
    whatIf: [
      { q: "What if we drop the 'top <= bottom' guard?", find: "        if top <= bottom:\n            for c in range(right, left - 1, -1):\n                res.append(matrix[bottom][c])\n            bottom -= 1", repl: "        for c in range(right, left - 1, -1):\n            res.append(matrix[bottom][c])\n        bottom -= 1", why: "For a single remaining row, it gets read twice (once forward, once backward)." },
    ],
    tips: ["After each side, shrink that boundary — then re-check before the opposite side."],
  },
  {
    id: "73", order: 156, lc: 73, title: "Set Matrix Zeroes", world: "math", pattern: "math", diff: "Medium",
    summary: "If a cell is 0, set its whole row and column to 0 (in place).",
    example: "[[1,1,1],[1,0,1],[1,1,1]] → [[1,0,1],[0,0,0],[1,0,1]]",
    approaches: [
      ["Sets ✔", "record zero rows and columns, then write", "O(m·n)", "O(m + n)", "—"],
      ["First row/col markers", "use row 0 / col 0 as the sets", "O(m·n)", "O(1)", "follow-up"],
    ],
    code: `def setZeroes(matrix):
    rows, cols = set(), set()
    for r in range(len(matrix)):
        for c in range(len(matrix[0])):
            if matrix[r][c] == 0:
                rows.add(r)
                cols.add(c)
    for r in range(len(matrix)):
        for c in range(len(matrix[0])):
            if r in rows or c in cols:
                matrix[r][c] = 0
`,
    call: `inplace(setZeroes, [[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]])`,
    tests: [`inplace(setZeroes, [[1, 1, 1], [1, 0, 1], [1, 1, 1]])`],
    viz: [{ kind: "grid", v: "matrix", cell: ["r", "c"] }],
    whatIf: [
      { q: "What if we zero rows/cols immediately while scanning?", find: "            if matrix[r][c] == 0:\n                rows.add(r)\n                cols.add(c)", repl: "            if matrix[r][c] == 0:\n                for k in range(len(matrix[0])):\n                    matrix[r][k] = 0\n                for k in range(len(matrix)):\n                    matrix[k][c] = 0", why: "The NEW zeros you write are later mistaken for original zeros — the whole matrix turns to 0." },
    ],
    tips: ["Two passes: first decide, then write."],
  },
  {
    id: "50", order: 157, lc: 50, title: "Pow(x, n)", world: "math", pattern: "math", diff: "Medium",
    summary: "Compute x^n for an integer n that may be negative, in O(log n).",
    example: "2.0, 10 → 1024.0 · 2.0, -2 → 0.25",
    approaches: [["Fast power ✔", "binary exponentiation; for n < 0 use 1/x and −n", "O(log n)", "O(1)", "—"]],
    code: `def myPow(x, n):
    if n < 0:
        x, n = 1 / x, -n
    result = 1.0
    while n:
        if n & 1:
            result *= x
        x *= x
        n >>= 1
    return result
`,
    call: `myPow(2.0, -2)`,
    tests: [`myPow(2.0, 10)`, `myPow(2.1, 3)`, `myPow(5.0, 0)`],
    cmp: "float",
    whatIf: [
      { q: "What if we ignore negative exponents?", find: "    if n < 0:\n        x, n = 1 / x, -n\n", repl: "", why: "With n < 0, `while n` and n >>= 1 never reach 0 (Python shifts −1 → −1) → infinite loop." },
    ],
    tips: ["Same as Power of a Number, plus the negative case."],
  },
  {
    id: "43", order: 158, lc: 43, title: "Multiply Strings", world: "math", pattern: "math", diff: "Medium",
    summary: "Multiply two non-negative numbers given as strings, without converting them to integers directly.",
    example: '"123" × "456" → "56088"',
    approaches: [["Grade-school ✔", "digit i × digit j lands at position i + j (+1), then carry", "O(m·n)", "O(m + n)", "—"]],
    code: `def multiply(num1, num2):
    if num1 == "0" or num2 == "0":
        return "0"
    res = [0] * (len(num1) + len(num2))
    for i in range(len(num1) - 1, -1, -1):
        for j in range(len(num2) - 1, -1, -1):
            mul = (ord(num1[i]) - 48) * (ord(num2[j]) - 48)
            total = mul + res[i + j + 1]
            res[i + j + 1] = total % 10
            res[i + j] += total // 10
    start = 0
    while start < len(res) - 1 and res[start] == 0:
        start += 1
    return "".join(map(str, res[start:]))
`,
    call: `multiply("123", "45")`,
    tests: [`multiply("2", "3")`, `multiply("123", "456")`, `multiply("0", "52")`],
    viz: [{ kind: "array", v: "res", ptr: ["i", "j"] }],
    whatIf: [
      { q: "What if we don't strip leading zeros?", find: "    while start < len(res) - 1 and res[start] == 0:\n        start += 1\n", repl: "", why: '"2" × "3" → "06".' },
      { q: "What if the carry overwrites instead of adds?", find: "res[i + j] += total // 10", repl: "res[i + j] = total // 10", why: "That cell may already hold part of another product." },
    ],
    tips: ["ord(ch) − 48 converts a digit character without int()."],
  },
  {
    id: "2013", order: 159, lc: 2013, title: "Detect Squares", world: "math", pattern: "math", alt: "hash-lookup", diff: "Medium", boss: true,
    summary: "add(point) to a multiset; count(point) returns how many axis-aligned squares (positive area) it can form with stored points.",
    example: "add [3,10], [11,2], [3,2]; count [11,10] → 1",
    approaches: [["Diagonal enumeration ✔", "for every stored point that could be the opposite corner, multiply the counts of the other two", "O(n) per count", "O(n)", "—"]],
    code: `class DetectSquares:
    def __init__(self):
        self.counts = defaultdict(int)

    def add(self, point):
        self.counts[tuple(point)] += 1

    def count(self, point):
        px, py = point
        res = 0
        for (x, y), c in list(self.counts.items()):
            if abs(px - x) != abs(py - y) or x == px or y == py:
                continue
            res += c * self.counts.get((x, py), 0) * self.counts.get((px, y), 0)
        return res
`,
    call: `run_ops(DetectSquares, ["DetectSquares", "add", "add", "add", "count", "count", "add", "count"], [[], [[3, 10]], [[11, 2]], [[3, 2]], [[11, 10]], [[14, 8]], [[11, 2]], [[11, 10]]])`,
    tests: [`run_ops(DetectSquares, ["DetectSquares", "add", "count"], [[], [[1, 1]], [[1, 1]]])`],
    whatIf: [
      { q: "What if we allow zero-area 'squares'?", find: " or x == px or y == py:", repl: ":", why: "A point equal to the query (x == px) passes the diagonal check with side 0." },
      { q: "What if we multiply only by 1 instead of the counts?", find: "res += c * self.counts.get((x, py), 0) * self.counts.get((px, y), 0)", repl: "res += 1 if self.counts.get((x, py)) and self.counts.get((px, y)) else 0", why: "Duplicate points form DIFFERENT squares — counts must multiply." },
    ],
    tips: ["Fix the diagonal corner; the other two corners are then determined."],
  },
];
