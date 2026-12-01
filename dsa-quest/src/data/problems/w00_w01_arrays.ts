import type { Problem } from "../types";

export const W00_W01: Problem[] = [
  // ───────────── World 0 · Python Basics (from the notebook) ─────────────
  {
    id: "2164", order: 0, lc: 2164, title: "Sort Even and Odd Indices Independently", world: "basics", pattern: "python-basics", diff: "Easy", pre: true, boss: true,
    summary: "Sort the values sitting at even indices in increasing order and the values at odd indices in decreasing order, each group staying in its own positions.",
    example: "[4, 1, 2, 3] → [2, 3, 4, 1]   (even [4,2] → [2,4] · odd [1,3] → [3,1])",
    approaches: [
      ["Brute", "bubble-sort each parity class with index jumps of 2", "O(n²)", "O(1)", "re-implements sorting slowly"],
      ["Optimal ✔", "slice out evens/odds, sort each, assign back with slices", "O(n log n)", "O(n)", "—"],
    ],
    code: `def sortEvenOdd(nums):
    even = nums[::2]
    odd = nums[1::2]
    even.sort()
    odd.sort(reverse=True)
    nums[::2] = even
    nums[1::2] = odd
    return nums
`,
    call: `sortEvenOdd([4, 1, 2, 3, 7, 5])`,
    tests: [`sortEvenOdd([2, 1])`, `sortEvenOdd([5])`, `sortEvenOdd([9, 8, 7, 6, 5, 4, 3])`],
    whatIf: [
      { q: "What if odd values are sorted ascending too?", find: "odd.sort(reverse=True)", repl: "odd.sort()", why: "The problem wants odd positions in DEcreasing order; the plain sort puts them ascending." },
      { q: "What if we slice odd from index 0?", find: "odd = nums[1::2]", repl: "odd = nums[0::2]", why: "nums[0::2] is the EVEN positions again; the slice-assignment then writes the wrong count of values (ValueError) or wrong values." },
      { q: "What if we forget to write the evens back?", find: "nums[::2] = even", repl: "pass", why: "Sorting a slice sorts a COPY. Without slice-assignment the original list never changes." },
    ],
    tips: ["Memory hook: pull out evens and odds → sort up / sort down → put back.", "Slice assignment needs equal lengths for extended slices (step ≠ 1)."],
    say: "Slicing gives me both parity classes in O(n); two sorts make it O(n log n).",
  },

  // ───────────── World 1 · Arrays & Hashing ─────────────
  {
    id: "x-counter", order: 1, title: "Counter — Frequency Counting", world: "arrays", pattern: "freq", diff: "Easy", pre: true,
    summary: "Use collections.Counter to count every element, read counts safely (missing → 0) and get the most common items.",
    example: "Counter([1, 2, 1, 3, 2, 1]) → {1: 3, 2: 2, 3: 1} · most_common(2) → [(1, 3), (2, 2)]",
    approaches: [
      ["Manual dict", "freq[x] = freq.get(x, 0) + 1", "O(n)", "O(u)", "more code, same complexity"],
      ["Counter ✔", "Counter(nums) builds it in one call", "O(n)", "O(u)", "—"],
    ],
    code: `def count_demo(nums):
    freq = {}
    for x in nums:
        freq[x] = freq.get(x, 0) + 1
    top = sorted(freq.items(), key=lambda kv: -kv[1])[:2]
    missing = freq.get(5, 0)
    return freq, top, missing
`,
    call: `count_demo([1, 2, 1, 3, 2, 1])`,
    tests: [`count_demo([])`, `count_demo([7, 7, 7])`, `count_demo([5, 9, 9, 9, 1])`],
    whatIf: [
      { q: "What if we use freq[x] += 1 directly?", find: "freq[x] = freq.get(x, 0) + 1", repl: "freq[x] += 1", why: "A plain dict raises KeyError on the first sighting of x. Counter or .get(x, 0) avoid that." },
      { q: "What if we sort by key instead of count?", find: "key=lambda kv: -kv[1]", repl: "key=lambda kv: kv[0]", why: "That sorts by the VALUE of the element, not how often it appears — top-k becomes the smallest elements." },
    ],
    tips: ["Counter(nums).most_common(k) → top k (element, count) pairs.", "Tie rule: equal counts keep first-seen order."],
    say: "I'll count with a hashmap in O(n), then answer from the counts.",
  },
  {
    id: "387", order: 2, lc: 387, title: "First Unique Character in a String (index)", world: "arrays", pattern: "freq", diff: "Easy", pre: true,
    summary: "Return the index of the first character that appears exactly once in the string, or -1 if every character repeats.",
    example: '"leetcode" → 0 · "loveleetcode" → 2 · "aabb" → -1',
    approaches: [
      ["Brute", "for each i, count s[i] across the string", "O(n²)", "O(1)", "rescans the string for every character"],
      ["Optimal ✔", "count once, then scan in original order", "O(n)", "O(1) (26 letters)", "—"],
    ],
    code: `def firstUniqChar(s):
    freq = {}
    for ch in s:
        freq[ch] = freq.get(ch, 0) + 1
    for i, ch in enumerate(s):
        if freq[ch] == 1:
            return i
    return -1
`,
    call: `firstUniqChar("loveleetcode")`,
    tests: [`firstUniqChar("aabbcd")`, `firstUniqChar("leetcode")`, `firstUniqChar("aabb")`, `firstUniqChar("z")`],
    whatIf: [
      { q: "What if the second loop walks the dict instead of the string?", find: "for i, ch in enumerate(s):", repl: "for i, ch in enumerate(freq):", why: "Dict order = first-seen order, so i is the position in the DICT, not in the string — wrong index." },
      { q: "What if we check freq[ch] > 0?", find: "if freq[ch] == 1:", repl: "if freq[ch] > 0:", why: "Every character has count ≥ 1, so it always returns 0." },
    ],
    tips: ["Two passes: count, then use — the order-preserving scan is over the original string.", "Counter(s) replaces the first loop."],
    say: "Two-pass frequency count: O(n) time, O(1) space because the alphabet is fixed.",
  },
  {
    id: "x-fnrc", order: 3, title: "First Non-Repeating Character", world: "arrays", pattern: "freq", diff: "Easy", pre: true,
    summary: "Return the first character (not its index) that appears exactly once, or None.",
    example: '"swiss" → "w" · "aabb" → None',
    approaches: [
      ["B", "s.count(ch) for each character", "O(n²)", "O(1)", "count() rescans the whole string every time"],
      ["A ✔", "dict count, then second pass", "O(n)", "O(k)", "—"],
    ],
    code: `def first_non_repeating(s):
    count = {}
    for ch in s:
        count[ch] = count.get(ch, 0) + 1
    for ch in s:
        if count[ch] == 1:
            return ch
    return None
`,
    call: `first_non_repeating("swiss")`,
    tests: [`first_non_repeating("aabb")`, `first_non_repeating("abc")`, `first_non_repeating("")`],
    whatIf: [
      { q: "What if the second loop only checks the first character?", find: "    for ch in s:\n        if count[ch] == 1:", repl: "    for ch in s[:1]:\n        if count[ch] == 1:", why: "Only the first character is checked — 'swiss' returns None because 's' repeats." },
      { q: "What if we forget the default in .get?", find: "count.get(ch, 0) + 1", repl: "count.get(ch) + 1", why: ".get returns None for a new key → None + 1 → TypeError." },
    ],
    tips: ["String version of First Unique Element — same two-pass skeleton.", "k = number of distinct characters (≤ 26 for lowercase)."],
  },
  {
    id: "x-regid", order: 4, title: "First Unique Registration ID (CP story)", world: "arrays", pattern: "freq", diff: "Easy", pre: true,
    summary: "A contest list has duplicate registration IDs. Read N and the N IDs from standard input and print the first ID that occurs exactly once, or -1.",
    example: "stdin: 7 / 4 5 1 2 1 4 5 → prints 2",
    approaches: [
      ["Brute", "for each ID, ids.count(v)", "O(N²)", "O(1)", "N = 2×10⁵ → ~4×10¹⁰ steps → TLE"],
      ["Optimal ✔", "Counter, then scan in input order", "O(N)", "O(N)", "—"],
    ],
    code: `import sys

def main():
    input = sys.stdin.readline
    n = int(input())
    ids = list(map(int, input().split()))
    freq = {}
    for v in ids:
        freq[v] = freq.get(v, 0) + 1
    for v in ids:
        if freq[v] == 1:
            print(v)
            return
    print(-1)
`,
    call: `run_stdin(main, "7\\n4 5 1 2 1 4 5\\n")`,
    tests: [`run_stdin(main, "4\\n1 1 2 2\\n")`, `run_stdin(main, "1\\n42\\n")`],
    whatIf: [
      { q: "What if we print the index instead of the ID?", find: "            print(v)", repl: "            print(ids.index(v))", why: "The story asks for the ID itself, not where it is. Read the output spec twice in OAs!" },
      { q: "What if we forget the final print(-1)?", find: "    print(-1)", repl: "    pass", why: "When no ID is unique nothing is printed — the judge sees empty output → Wrong Answer." },
    ],
    tips: ["CP format: print, don't return.", "input = sys.stdin.readline is much faster than input() for 2×10⁵ numbers."],
  },
  {
    id: "303", order: 5, lc: 303, title: "Range Sum Query — Immutable", world: "arrays", pattern: "prefix", diff: "Easy", pre: true,
    summary: "Given a fixed array, answer many queries 'sum of elements from index left to right (inclusive)' quickly.",
    example: "nums = [-2, 0, 3, -5, 2, -1] · sumRange(0, 2) → 1 · sumRange(2, 5) → -1 · sumRange(0, 5) → -3",
    approaches: [
      ["Brute", "loop from left to right for every query", "O(n) per query", "O(1)", "q queries → O(n·q)"],
      ["Optimal ✔", "prefix array built once, answer = prefix[r] - prefix[l-1]", "O(n) build, O(1) query", "O(n)", "—"],
    ],
    code: `class NumArray:
    def __init__(self, nums):
        self.prefix = []
        total = 0
        for x in nums:
            total += x
            self.prefix.append(total)

    def sumRange(self, left, right):
        if left == 0:
            return self.prefix[right]
        return self.prefix[right] - self.prefix[left - 1]
`,
    call: `run_ops(NumArray, ["NumArray", "sumRange", "sumRange", "sumRange"], [[[-2, 0, 3, -5, 2, -1]], [0, 2], [2, 5], [0, 5]])`,
    tests: [`run_ops(NumArray, ["NumArray", "sumRange", "sumRange"], [[[5]], [0, 0], [0, 0]])`],
    whatIf: [
      { q: "What if we drop the left == 0 check?", find: "        if left == 0:\n            return self.prefix[right]\n", repl: "", why: "prefix[left - 1] becomes prefix[-1] = the LAST prefix (total sum) in Python — silently wrong, no error!" },
      { q: "What if we subtract prefix[left] instead of prefix[left - 1]?", find: "self.prefix[left - 1]", repl: "self.prefix[left]", why: "That removes nums[left] too — the range becomes (left, right] instead of [left, right]." },
    ],
    tips: ["Pad with a leading 0 (prefix[0] = 0) to remove the if: sum = prefix[r+1] - prefix[l].", "OA trick: repeated range-sum queries → Prefix Sum Array."],
  },
  {
    id: "560", order: 6, lc: 560, title: "Subarray Sum Equals K", world: "arrays", pattern: "prefix", diff: "Medium", pre: true,
    summary: "Count how many contiguous subarrays add up to exactly k. Numbers may be negative.",
    example: "nums = [1, 1, 1], k = 2 → 2 · nums = [1, 2, 3], k = 3 → 2",
    approaches: [
      ["Brute", "every (i, j) pair, sum the slice", "O(n³)", "O(1)", "re-sums overlapping slices"],
      ["Better", "fix i, extend j with a running sum", "O(n²)", "O(1)", "still checks every subarray"],
      ["Optimal ✔", "prefix sum + hashmap of prefix counts", "O(n)", "O(n)", "—"],
    ],
    code: `def subarraySum(nums, k):
    count = 0
    prefix_sum = 0
    seen = {0: 1}
    for x in nums:
        prefix_sum += x
        if prefix_sum - k in seen:
            count += seen[prefix_sum - k]
        seen[prefix_sum] = seen.get(prefix_sum, 0) + 1
    return count
`,
    call: `subarraySum([1, 2, 3, -2, 2], 3)`,
    tests: [`subarraySum([1, 1, 1], 2)`, `subarraySum([1, -1, 0], 0)`, `subarraySum([3], 3)`],
    whatIf: [
      { q: "What if seen starts empty instead of {0: 1}?", find: "seen = {0: 1}", repl: "seen = {}", why: "Subarrays that START at index 0 have prefix_sum == k, and need the 'empty prefix' (sum 0) to be counted. They're all missed." },
      { q: "What if we record before checking?", find: "        if prefix_sum - k in seen:\n            count += seen[prefix_sum - k]\n        seen[prefix_sum] = seen.get(prefix_sum, 0) + 1", repl: "        seen[prefix_sum] = seen.get(prefix_sum, 0) + 1\n        if prefix_sum - k in seen:\n            count += seen[prefix_sum - k]", why: "With k = 0, every prefix matches ITSELF — counts empty subarrays. Rule: count matches, then record." },
      { q: "What if we try a sliding window?", find: "        if prefix_sum - k in seen:", repl: "        if prefix_sum == k:", why: "Only counts subarrays starting at 0. Windows/greedy fail because negatives make sums non-monotonic." },
    ],
    tips: ["Why it works: sum(i+1..j) = prefix[j] - prefix[i] = k ⇔ prefix[i] = prefix[j] - k.", "OA trick: exact target sum K, count subarrays → Prefix Sum + HashMap."],
    say: "Sliding window fails with negatives, so I'll count earlier prefix sums equal to current − k.",
  },
  {
    id: "974", order: 7, lc: 974, title: "Subarray Sums Divisible by K", world: "arrays", pattern: "prefix", diff: "Medium", pre: true,
    summary: "Count contiguous subarrays whose sum is divisible by k.",
    example: "nums = [4, 5, 0, -2, -3, 1], k = 5 → 7",
    approaches: [
      ["Brute", "check every subarray sum % k", "O(n²)", "O(1)", "too slow for 3×10⁴"],
      ["Optimal ✔", "two prefixes with the same remainder → their difference is divisible", "O(n)", "O(k)", "—"],
    ],
    code: `def subarraysDivByK(nums, k):
    count = 0
    prefix_sum = 0
    seen = {0: 1}
    for x in nums:
        prefix_sum += x
        rem = prefix_sum % k
        if rem in seen:
            count += seen[rem]
        seen[rem] = seen.get(rem, 0) + 1
    return count
`,
    call: `subarraysDivByK([4, 5, 0, -2, -3, 1], 5)`,
    tests: [`subarraysDivByK([5], 9)`, `subarraysDivByK([-1, 2, 9], 2)`],
    whatIf: [
      { q: "What if we store prefix_sum instead of the remainder?", find: "        seen[rem] = seen.get(rem, 0) + 1", repl: "        seen[prefix_sum] = seen.get(prefix_sum, 0) + 1", why: "Lookups use rem, stores use the raw sum — they rarely meet. Both must use the same key (rem)." },
      { q: "What if seen starts empty?", find: "seen = {0: 1}", repl: "seen = {}", why: "Prefixes that are themselves divisible by k (rem 0) need the empty prefix to pair with." },
    ],
    tips: ["Same skeleton as LC 560 — just key by prefix_sum % k.", "Python's % is non-negative for positive k, so -2 % 5 = 3 (Java/C++ need a fix)."],
  },
  {
    id: "525", order: 8, lc: 525, title: "Contiguous Array", world: "arrays", pattern: "prefix", diff: "Medium", pre: true,
    summary: "In a binary array, find the length of the longest contiguous subarray with an equal number of 0s and 1s.",
    example: "[0, 1] → 2 · [0, 1, 0] → 2 · [0, 0, 1, 0, 0, 0, 1, 1] → 6",
    approaches: [
      ["Brute", "count 0s and 1s for every subarray", "O(n²)", "O(1)", "checks all pairs"],
      ["Optimal ✔", "treat 0 as -1; longest subarray with sum 0; store FIRST index of each prefix", "O(n)", "O(n)", "—"],
    ],
    code: `def findMaxLength(nums):
    first = {0: -1}
    prefix = 0
    best = 0
    for i, x in enumerate(nums):
        prefix += 1 if x == 1 else -1
        if prefix in first:
            best = max(best, i - first[prefix])
        else:
            first[prefix] = i
    return best
`,
    call: `findMaxLength([0, 0, 1, 0, 0, 0, 1, 1])`,
    tests: [`findMaxLength([0, 1])`, `findMaxLength([0, 1, 0])`, `findMaxLength([1, 1, 1])`],
    whatIf: [
      { q: "What if we overwrite the index every time?", find: "        else:\n            first[prefix] = i", repl: "        first[prefix] = i", why: "For LONGEST you need the EARLIEST index of each prefix. Overwriting keeps the latest → shorter answers." },
      { q: "What if first starts as {0: 0}?", find: "first = {0: -1}", repl: "first = {0: 0}", why: "The empty prefix sits BEFORE index 0, i.e. at -1. Using 0 makes every length starting at 0 one too short." },
      { q: "What if we keep 0 as 0 instead of -1?", find: "1 if x == 1 else -1", repl: "1 if x == 1 else 0", why: "The prefix then just counts 1s; 'sum 0' no longer means 'equal 0s and 1s'." },
    ],
    tips: ["Longest-type questions store the FIRST index (not a count).", "Trick: map 0 → -1 so 'equal counts' becomes 'sum is 0'."],
  },
  {
    id: "325", order: 9, lc: 325, title: "Maximum Size Subarray Sum Equals K", world: "arrays", pattern: "prefix", diff: "Medium", pre: true,
    summary: "Find the length of the longest subarray that sums to exactly k (negatives allowed). Return 0 if none.",
    example: "nums = [1, -1, 5, -2, 3], k = 3 → 4 · nums = [-2, -1, 2, 1], k = 1 → 2",
    approaches: [
      ["Brute", "every subarray with a running sum", "O(n²)", "O(1)", "checks every pair"],
      ["Optimal ✔", "prefix sum + first index of each prefix", "O(n)", "O(n)", "—"],
    ],
    code: `def maxSubArrayLen(nums, k):
    first = {0: -1}
    prefix = 0
    best = 0
    for i, x in enumerate(nums):
        prefix += x
        if prefix - k in first:
            best = max(best, i - first[prefix - k])
        if prefix not in first:
            first[prefix] = i
    return best
`,
    call: `maxSubArrayLen([1, -1, 5, -2, 3], 3)`,
    tests: [`maxSubArrayLen([-2, -1, 2, 1], 1)`, `maxSubArrayLen([1, 2], 5)`],
    whatIf: [
      { q: "What if we always update first[prefix]?", find: "        if prefix not in first:\n            first[prefix] = i", repl: "        first[prefix] = i", why: "Later indices replace earlier ones, so the subarray you measure gets shorter — longest needs the earliest." },
      { q: "What if first starts empty?", find: "first = {0: -1}", repl: "first = {}", why: "A subarray from index 0 to i (prefix == k) can't be found without the empty prefix at index -1." },
    ],
    tips: ["count → store counts · longest → store first index · this is the 'longest' twin of LC 560."],
  },
  {
    id: "217", order: 10, lc: 217, title: "Contains Duplicate", world: "arrays", pattern: "hash-lookup", diff: "Easy", pre: true,
    summary: "Return True if any value appears at least twice in the array.",
    example: "[1, 2, 3, 1] → True · [1, 2, 3, 4] → False",
    approaches: [
      ["Brute", "compare every pair", "O(n²)", "O(1)", "n² comparisons"],
      ["Better", "sort, then check neighbours", "O(n log n)", "O(1)", "sorting cost"],
      ["Optimal ✔", "HashSet: seen-before check", "O(n)", "O(n)", "—"],
    ],
    code: `def containsDuplicate(nums):
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False
`,
    call: `containsDuplicate([1, 2, 3, 1])`,
    tests: [`containsDuplicate([1, 2, 3, 4])`, `containsDuplicate([])`, `containsDuplicate([1, 1, 1, 3, 3, 4, 3, 2, 4, 2])`],
    whatIf: [
      { q: "What if we add before checking?", find: "        if x in seen:\n            return True\n        seen.add(x)", repl: "        seen.add(x)\n        if x in seen:\n            return True", why: "x is always in seen right after adding it → returns True for any non-empty list." },
      { q: "What if we use a list instead of a set?", find: "seen = set()", repl: "seen = []\n    seen.add = seen.append", why: "Still correct, but `x in list` is O(n) → the whole thing becomes O(n²). Watch the line counter!" },
    ],
    tips: ["One-liner: len(set(nums)) != len(nums) — but the loop can exit early."],
  },
  {
    id: "242", order: 11, lc: 242, title: "Valid Anagram", world: "arrays", pattern: "freq", diff: "Easy", pre: true,
    summary: "Return True if t uses exactly the same letters as s, the same number of times.",
    example: '"anagram", "nagaram" → True · "rat", "car" → False',
    approaches: [
      ["Brute", "sorted(s) == sorted(t)", "O(n log n)", "O(n)", "sorting is slower than counting"],
      ["Optimal ✔", "count up with s, count down with t", "O(n)", "O(1) (26 letters)", "—"],
    ],
    code: `def isAnagram(s, t):
    if len(s) != len(t):
        return False
    count = {}
    for ch in s:
        count[ch] = count.get(ch, 0) + 1
    for ch in t:
        count[ch] = count.get(ch, 0) - 1
        if count[ch] < 0:
            return False
    return True
`,
    call: `isAnagram("anagram", "nagaram")`,
    tests: [`isAnagram("rat", "car")`, `isAnagram("ab", "a")`, `isAnagram("", "")`],
    whatIf: [
      { q: "What if we skip the length check?", find: "    if len(s) != len(t):\n        return False\n", repl: "", why: 'isAnagram("ab", "a") returns True: t never drives a count below 0, and the leftover count for "b" is never checked. The length check catches it.' },
      { q: "What if we only check counts at the very end?", find: "        if count[ch] < 0:\n            return False", repl: "        pass", why: "Without the negative check (and with the length check) you still need a final all-zero check. This version returns True for any equal-length pair!" },
    ],
    tips: ["Pattern: frequency map → count up with s, count down with t.", "Counter(s) == Counter(t) is the one-liner."],
  },
  {
    id: "1", order: 12, lc: 1, title: "Two Sum", world: "arrays", pattern: "hash-lookup", diff: "Easy", pre: true,
    summary: "Find two different positions whose numbers add up to target (exactly one answer exists).",
    example: "nums = [2, 7, 11, 15], target = 9 → [0, 1]",
    approaches: [
      ["Brute", "try every pair (i, j) with two loops", "O(n²)", "O(1)", "checks all n² pairs"],
      ["Better", "sort (value, index) pairs + two pointers", "O(n log n)", "O(n)", "sorting cost, must keep original indices"],
      ["Optimal ✔", "hashmap of value → index", "O(n)", "O(n)", "—"],
    ],
    code: `def twoSum(nums, target):
    seen = {}
    for ind, val in enumerate(nums):
        complement = target - val
        if complement in seen:
            return [seen[complement], ind]
        seen[val] = ind
    return []
`,
    call: `twoSum([2, 7, 11, 15], 9)`,
    tests: [`twoSum([3, 2, 4], 6)`, `twoSum([3, 3], 6)`],
    whatIf: [
      { q: "What if we store before checking?", find: "        if complement in seen:\n            return [seen[complement], ind]\n        seen[val] = ind", repl: "        seen[val] = ind\n        if complement in seen:\n            return [seen[complement], ind]", why: "With [3, 2, 4] target 6, val 3 finds itself (3 + 3) → returns [0, 0]. Check before store!" },
      { q: "What if we return values instead of indices?", find: "return [seen[complement], ind]", repl: "return [complement, val]", why: "The problem asks for positions. Always re-read the output format." },
    ],
    tips: ["OA takeaway: compute complement → check map → store current.", "enumerate(nums) gives index + value together."],
    say: "Brute force is O(n²); a hashmap of value → index gives O(n) with one pass.",
  },
  {
    id: "49", order: 13, lc: 49, title: "Group Anagrams", world: "arrays", pattern: "hash-group", diff: "Medium", pre: true,
    summary: "Group the words that are anagrams of each other.",
    example: '["eat","tea","tan","ate","nat","bat"] → [["eat","tea","ate"],["tan","nat"],["bat"]]',
    approaches: [
      ["Brute", "compare every pair of words with sorted()", "O(n²·m log m)", "O(n)", "pairwise comparisons"],
      ["Better ✔", "key = sorted word → dict of lists", "O(n·m log m)", "O(n·m)", "sorting each word"],
      ["Optimal", "key = tuple of 26 letter counts", "O(n·m)", "O(n·m)", "—"],
    ],
    code: `def groupAnagrams(strs):
    groups = {}
    for word in strs:
        key = "".join(sorted(word))
        if key in groups:
            groups[key].append(word)
        else:
            groups[key] = [word]
    return list(groups.values())
`,
    call: `groupAnagrams(["eat", "tea", "tan", "ate", "nat", "bat"])`,
    tests: [`groupAnagrams([""])`, `groupAnagrams(["a"])`, `groupAnagrams(["ab", "ba", "abc"])`],
    cmp: "deep",
    whatIf: [
      { q: "What if the key is the list sorted(word)?", find: 'key = "".join(sorted(word))', repl: "key = sorted(word)", why: "Lists are unhashable → TypeError. Keys must be strings, numbers or tuples." },
      { q: "What if the key is the word itself?", find: 'key = "".join(sorted(word))', repl: "key = word", why: "Only identical words group together — anagrams with different letter order land in separate groups." },
    ],
    tips: ["defaultdict(list) removes the if/else.", "Rule: the key must be hashable — never a list."],
  },
  {
    id: "347", order: 14, lc: 347, title: "Top K Frequent Elements", world: "arrays", pattern: "freq", diff: "Medium", pre: true,
    summary: "Return the k most frequent elements (any order).",
    example: "nums = [1, 1, 1, 2, 2, 3], k = 2 → [1, 2]",
    approaches: [
      ["Brute", "count, then sort all (value, count) pairs", "O(n log n)", "O(n)", "sorts everything"],
      ["Better", "heap of size k", "O(n log k)", "O(n)", "—"],
      ["Optimal ✔", "bucket sort: index = frequency", "O(n)", "O(n)", "—"],
    ],
    code: `def topKFrequent(nums, k):
    freq = {}
    for x in nums:
        freq[x] = freq.get(x, 0) + 1
    buckets = [[] for _ in range(len(nums) + 1)]
    for x, c in freq.items():
        buckets[c].append(x)
    res = []
    for c in range(len(buckets) - 1, 0, -1):
        for x in buckets[c]:
            res.append(x)
            if len(res) == k:
                return res
    return res
`,
    call: `topKFrequent([1, 1, 1, 2, 2, 3], 2)`,
    tests: [`topKFrequent([1], 1)`, `topKFrequent([4, 4, 5, 5, 5, 6], 1)`],
    cmp: "sorted",
    whatIf: [
      { q: "What if buckets has len(nums) slots (no +1)?", find: "range(len(nums) + 1)", repl: "range(len(nums))", why: "An element can appear len(nums) times (e.g. [1]) → buckets[len(nums)] → IndexError." },
      { q: "What if we scan buckets from low to high?", find: "range(len(buckets) - 1, 0, -1)", repl: "range(1, len(buckets))", why: "You'd collect the LEAST frequent first." },
    ],
    tips: ["Bucket index = count → no sorting needed.", "Counter(nums).most_common(k) is the interview-friendly one-liner (O(n log n))."],
  },
  {
    id: "238", order: 15, lc: 238, title: "Product of Array Except Self", world: "arrays", pattern: "prefix", diff: "Medium", pre: true,
    summary: "For each position, return the product of all the other numbers — without division, in O(n).",
    example: "[1, 2, 3, 4] → [24, 12, 8, 6] · [2, 3, 5] → [15, 10, 6]",
    approaches: [
      ["Brute", "for each i, multiply every other element", "O(n²)", "O(1)", "redoes the same multiplication n times"],
      ["Better", "total product ÷ nums[i]", "O(n)", "O(1)", "division not allowed, breaks on 0"],
      ["Better", "separate prefix[] and suffix[] arrays", "O(n)", "O(n)", "two extra arrays"],
      ["Optimal ✔", "prefix pass into answer, suffix pass multiplies in", "O(n)", "O(1) extra", "—"],
    ],
    code: `def productExceptSelf(nums):
    n = len(nums)
    answer = [1] * n
    prefix = 1
    for i in range(n):
        answer[i] = prefix
        prefix *= nums[i]
    suffix = 1
    for i in range(n - 1, -1, -1):
        answer[i] *= suffix
        suffix *= nums[i]
    return answer
`,
    call: `productExceptSelf([1, 2, 3, 4])`,
    tests: [`productExceptSelf([-1, 1, 0, -3, 3])`, `productExceptSelf([2, 3])`],
    whatIf: [
      { q: "What if we multiply before storing in the prefix pass?", find: "        answer[i] = prefix\n        prefix *= nums[i]", repl: "        prefix *= nums[i]\n        answer[i] = prefix", why: "Then answer[i] includes nums[i] itself — the 'except self' part breaks." },
      { q: "What if the suffix loop assigns instead of multiplies?", find: "answer[i] *= suffix", repl: "answer[i] = suffix", why: "You throw away the prefix products — answer becomes just the suffix products." },
    ],
    tips: ["Variation C (Prefix × Suffix) from the notebook.", "Output array doesn't count as extra space."],
  },
  {
    id: "36", order: 16, lc: 36, title: "Valid Sudoku", world: "arrays", pattern: "hash-lookup", diff: "Medium",
    summary: "Check whether a partially filled 9×9 board is valid: no repeated digit in any row, column or 3×3 box ('.' = empty).",
    example: "A standard valid board → True; two 8s in the same box → False",
    approaches: [
      ["Brute", "check each row, each column, each box separately", "O(81·3)", "O(9)", "three passes, but fine"],
      ["Optimal ✔", "one pass with sets keyed by row, col and (r//3, c//3)", "O(81)", "O(81)", "—"],
    ],
    code: `def isValidSudoku(board):
    rows = defaultdict(set)
    cols = defaultdict(set)
    boxes = defaultdict(set)
    for r in range(9):
        for c in range(9):
            v = board[r][c]
            if v == ".":
                continue
            b = (r // 3, c // 3)
            if v in rows[r] or v in cols[c] or v in boxes[b]:
                return False
            rows[r].add(v)
            cols[c].add(v)
            boxes[b].add(v)
    return True
`,
    call: `isValidSudoku([["5","3",".",".","7",".",".",".","."],["6",".",".","1","9","5",".",".","."],[".","9","8",".",".",".",".","6","."],["8",".",".",".","6",".",".",".","3"],["4",".",".","8",".","3",".",".","1"],["7",".",".",".","2",".",".",".","6"],[".","6",".",".",".",".","2","8","."],[".",".",".","4","1","9",".",".","5"],[".",".",".",".","8",".",".","7","9"]])`,
    tests: [`isValidSudoku([["8","3",".",".","7",".",".",".","."],["6",".",".","1","9","5",".",".","."],[".","9","8",".",".",".",".","6","."],["8",".",".",".","6",".",".",".","3"],["4",".",".","8",".","3",".",".","1"],["7",".",".",".","2",".",".",".","6"],[".","6",".",".",".",".","2","8","."],[".",".",".","4","1","9",".",".","5"],[".",".",".",".","8",".",".","7","9"]])`],
    viz: [{ kind: "grid", v: "board", cell: ["r", "c"] }],
    whatIf: [
      { q: "What if the box key is r // 3 alone?", find: "b = (r // 3, c // 3)", repl: "b = r // 3", why: "Then a whole band of 3 rows (27 cells) is one 'box' — valid boards get rejected." },
      { q: "What if we forget to skip '.'?", find: '            if v == ".":\n                continue\n', repl: "", why: "Empty cells are all '.', so the second '.' in a row looks like a duplicate → False." },
    ],
    tips: ["(r // 3, c // 3) maps every cell to one of 9 boxes.", "Only validate filled cells — the board doesn't have to be solvable."],
  },
  {
    id: "271", order: 17, lc: 271, title: "Encode and Decode Strings", world: "arrays", pattern: "arrays-hashing", diff: "Medium",
    summary: "Design encode(list of strings) → one string and decode(string) → the original list. Strings may contain any character.",
    example: '["lint","co#de",""] → "4#lint5#co#de0#" → ["lint","co#de",""]',
    approaches: [
      ["Naive", "join with a delimiter like ','", "O(n)", "O(n)", "breaks if a word contains the delimiter"],
      ["Optimal ✔", "length-prefix each word: len + '#' + word", "O(n)", "O(n)", "—"],
    ],
    code: `def encode(strs):
    out = []
    for s in strs:
        out.append(str(len(s)) + "#" + s)
    return "".join(out)

def decode(data):
    res, i = [], 0
    while i < len(data):
        j = i
        while data[j] != "#":
            j += 1
        length = int(data[i:j])
        res.append(data[j + 1 : j + 1 + length])
        i = j + 1 + length
    return res

def roundtrip(strs):
    return decode(encode(strs))
`,
    call: `roundtrip(["lint", "co#de", ""])`,
    tests: [`roundtrip([])`, `roundtrip(["#", "##", "12#ab"])`],
    whatIf: [
      { q: "What if we join with '#' only?", find: 'out.append(str(len(s)) + "#" + s)', repl: 'out.append(s + "#")', why: "Decoding then splits 'co#de' into two words — and the length parse crashes. Delimiters alone are ambiguous." },
      { q: "What if i jumps to j + length (off by one)?", find: "i = j + 1 + length", repl: "i = j + length", why: "i lands on the last character of the word, which is then parsed as part of the next length → ValueError or garbage." },
    ],
    tips: ["Length-prefix is the classic answer — say why delimiters alone fail.", "Read digits until '#', because lengths can have several digits."],
  },
  {
    id: "128", order: 18, lc: 128, title: "Longest Consecutive Sequence", world: "arrays", pattern: "hash-lookup", diff: "Medium", boss: true,
    summary: "Return the length of the longest run of consecutive integers (in any order) in O(n).",
    example: "[100, 4, 200, 1, 3, 2] → 4 (1, 2, 3, 4)",
    approaches: [
      ["Brute", "for each x, count up while x+1 is in the LIST", "O(n³)", "O(1)", "list membership is O(n)"],
      ["Better", "sort, count runs", "O(n log n)", "O(1)", "sorting"],
      ["Optimal ✔", "set; only start counting at run beginnings (x-1 not in set)", "O(n)", "O(n)", "—"],
    ],
    code: `def longestConsecutive(nums):
    s = set(nums)
    best = 0
    for x in s:
        if x - 1 not in s:
            y = x
            while y + 1 in s:
                y += 1
            best = max(best, y - x + 1)
    return best
`,
    call: `longestConsecutive([100, 4, 200, 1, 3, 2])`,
    tests: [`longestConsecutive([0, 3, 7, 2, 5, 8, 4, 6, 0, 1])`, `longestConsecutive([])`, `longestConsecutive([1, 2, 3, 4, 5, 6, 1, 2, 3, 4, 5, 6, 1, 2, 3, 4, 5, 6])`],
    whatIf: [
      { q: "What if we start a run at every number?", find: "        if x - 1 not in s:", repl: "        if True:", why: "Still correct, but each run is re-walked from every member → O(n²). Watch the 'while' line count explode." },
      { q: "What if we loop over nums instead of the set?", find: "    for x in s:", repl: "    for x in nums:", why: "Correct, but duplicates in nums repeat the same work. Looping over the set guarantees each start is processed once." },
    ],
    tips: ["Only start at a run's beginning → every number is visited at most twice → O(n).", "This is the 'Sequence start' variation of HashSet lookup."],
    say: "Sorting gives O(n log n); a set plus 'only start from run beginnings' gives O(n).",
  },
];
