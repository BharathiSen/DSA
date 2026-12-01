import type { Problem } from "../types";

export const W02_W06: Problem[] = [
  // ───────────── World 2 · Bit Manipulation ─────────────
  {
    id: "x-setbits", order: 19, title: "Set Bits Score", world: "bits", pattern: "bit", alt: "math", diff: "Easy", pre: true,
    summary: "Let s1, s2 be the number of 1-bits in a and b. Score = s1 × s2 if s1 ≥ s2, otherwise s2 // s1.",
    example: "14, 6 → 6 (3 × 2) · 5, 15 → 2 (4 // 2) · 10, 12 → 4 (2 × 2)",
    approaches: [["Optimal ✔", "bin(n).count('1') for each, then compare the counts", "O(log a + log b)", "O(log a + log b)", "—"]],
    code: `def score(a, b):
    s1 = bin(a).count('1')
    s2 = bin(b).count('1')
    if s1 >= s2:
        return s1 * s2
    return s2 // s1
`,
    call: `score(5, 15)`,
    tests: [`score(14, 6)`, `score(10, 12)`, `score(1, 7)`, `score(3, 7)`],
    viz: [{ kind: "bits", v: "a" }, { kind: "bits", v: "b" }],
    whatIf: [
      { q: "What if we compare a and b instead of the counts?", find: "if s1 >= s2:", repl: "if a >= b:", why: "5 < 15 numerically, but what matters is the number of 1-bits. Compare the counts, not the numbers." },
      { q: "What if we use / instead of //?", find: "return s2 // s1", repl: "return s2 / s1", why: "/ returns a float (2.0) — the expected answer is an integer." },
    ],
    tips: ["bin(14) = '0b1110' — the '0b' has no 1s, so .count('1') is safe.", "bin(n)[2:] drops '0b'; int('1110', 2) converts back."],
  },
  {
    id: "136", order: 20, lc: 136, title: "Single Number", world: "bits", pattern: "bit", diff: "Easy",
    summary: "Every element appears twice except one. Find it in O(n) time and O(1) space.",
    example: "[4, 1, 2, 1, 2] → 4",
    approaches: [
      ["Hash", "count with a dict", "O(n)", "O(n)", "extra space"],
      ["Optimal ✔", "XOR everything: pairs cancel (a ^ a = 0)", "O(n)", "O(1)", "—"],
    ],
    code: `def singleNumber(nums):
    res = 0
    for x in nums:
        res ^= x
    return res
`,
    call: `singleNumber([4, 1, 2, 1, 2])`,
    tests: [`singleNumber([2, 2, 1])`, `singleNumber([1])`, `singleNumber([-3, 7, 7])`],
    viz: [{ kind: "bits", v: "res" }, { kind: "bits", v: "x" }],
    whatIf: [
      { q: "What if we start res at 1?", find: "res = 0", repl: "res = 1", why: "0 is the XOR identity (a ^ 0 = a). Starting at 1 flips the lowest bit of the answer." },
      { q: "What if we use |= instead of ^=?", find: "res ^= x", repl: "res |= x", why: "OR never cancels — it just collects every bit that appears anywhere." },
    ],
    tips: ["a ^ a = 0, a ^ 0 = a, XOR is commutative → order doesn't matter."],
  },
  {
    id: "191", order: 21, lc: 191, title: "Number of 1 Bits", world: "bits", pattern: "bit", diff: "Easy",
    summary: "Count the 1-bits in the binary form of a positive integer (Hamming weight).",
    example: "11 (1011) → 3 · 128 → 1",
    approaches: [
      ["Shift", "check n & 1, shift right 32 times", "O(32)", "O(1)", "always 32 steps"],
      ["Optimal ✔", "n &= n - 1 drops the lowest 1 bit each step", "O(#ones)", "O(1)", "—"],
    ],
    code: `def hammingWeight(n):
    count = 0
    while n:
        n &= n - 1
        count += 1
    return count
`,
    call: `hammingWeight(11)`,
    tests: [`hammingWeight(128)`, `hammingWeight(2147483645)`, `hammingWeight(0)`],
    viz: [{ kind: "bits", v: "n" }],
    whatIf: [
      { q: "What if we use n -= 1?", find: "n &= n - 1", repl: "n -= 1", why: "That counts down to 0 one by one — you get n itself, not the number of 1-bits (and it's slow)." },
      { q: "What if we do n >>= 1 instead?", find: "n &= n - 1", repl: "n >>= 1", why: "That counts how many bits long the number is (its bit length), not how many are 1." },
    ],
    tips: ["n & (n - 1) clears the lowest set bit — memorise it.", "Python one-liner: bin(n).count('1')."],
  },
  {
    id: "338", order: 22, lc: 338, title: "Counting Bits", world: "bits", pattern: "bit", alt: "dp1", diff: "Easy",
    summary: "For every i from 0 to n, return how many 1-bits i has — in O(n).",
    example: "n = 5 → [0, 1, 1, 2, 1, 2]",
    approaches: [
      ["Brute", "count bits of each number separately", "O(n log n)", "O(1)", "recounts shared bits"],
      ["Optimal ✔", "dp[i] = dp[i >> 1] + (i & 1)", "O(n)", "O(n)", "—"],
    ],
    code: `def countBits(n):
    dp = [0] * (n + 1)
    for i in range(1, n + 1):
        dp[i] = dp[i >> 1] + (i & 1)
    return dp
`,
    call: `countBits(8)`,
    tests: [`countBits(0)`, `countBits(5)`],
    viz: [{ kind: "array", v: "dp", ptr: ["i"] }, { kind: "bits", v: "i" }],
    whatIf: [
      { q: "What if we forget + (i & 1)?", find: "dp[i >> 1] + (i & 1)", repl: "dp[i >> 1]", why: "i >> 1 drops the last bit; you must add it back if it was 1 — otherwise everything stays 0." },
      { q: "What if the loop starts at 0?", find: "range(1, n + 1)", repl: "range(0, n + 1)", why: "Harmless here (dp[0] = dp[0] + 0) — a nice example of a safe extra step." },
    ],
    tips: ["i >> 1 is i // 2 — already computed, so this is DP on bits."],
  },
  {
    id: "268", order: 23, lc: 268, title: "Missing Number", world: "bits", pattern: "bit", diff: "Easy",
    summary: "nums holds n distinct numbers from 0..n with one missing. Find it in O(n) time, O(1) space.",
    example: "[3, 0, 1] → 2 · [9,6,4,2,3,5,7,0,1] → 8",
    approaches: [
      ["Set", "put nums in a set, check 0..n", "O(n)", "O(n)", "extra space"],
      ["Math", "n(n+1)/2 − sum(nums)", "O(n)", "O(1)", "fine in Python (no overflow)"],
      ["XOR ✔", "XOR all indices 0..n and all values: pairs cancel", "O(n)", "O(1)", "—"],
    ],
    code: `def missingNumber(nums):
    res = len(nums)
    for i, x in enumerate(nums):
        res ^= i ^ x
    return res
`,
    call: `missingNumber([3, 0, 1])`,
    tests: [`missingNumber([0, 1])`, `missingNumber([9, 6, 4, 2, 3, 5, 7, 0, 1])`, `missingNumber([1])`],
    viz: [{ kind: "bits", v: "res" }],
    whatIf: [
      { q: "What if res starts at 0?", find: "res = len(nums)", repl: "res = 0", why: "Indices only go up to n - 1, so n itself is never XORed in. Starting with n covers the full range 0..n." },
    ],
    tips: ["Sum formula is also O(1) space — mention both."],
  },
  {
    id: "190", order: 24, lc: 190, title: "Reverse Bits", world: "bits", pattern: "bit", diff: "Easy",
    summary: "Reverse the bits of a 32-bit unsigned integer.",
    example: "43261596 (00000010100101000001111010011100) → 964176192",
    approaches: [
      ["String", "format to 32 chars, reverse, int(…, 2)", "O(32)", "O(32)", "fine, but not bit-level"],
      ["Optimal ✔", "32 times: res = (res << 1) | (n & 1); n >>= 1", "O(32)", "O(1)", "—"],
    ],
    code: `def reverseBits(n):
    res = 0
    for _ in range(32):
        res = (res << 1) | (n & 1)
        n >>= 1
    return res
`,
    call: `reverseBits(43261596)`,
    tests: [`reverseBits(4294967293)`, `reverseBits(1)`],
    viz: [{ kind: "bits", v: "n", width: 32 }, { kind: "bits", v: "res", width: 32 }],
    whatIf: [
      { q: "What if we loop only while n > 0?", find: "for _ in range(32):", repl: "while n > 0:", why: "Leading zeros of n become TRAILING zeros of the result — stopping early skips the shifts for them." },
      { q: "What if we shift res AFTER adding the bit?", find: "res = (res << 1) | (n & 1)", repl: "res = (res | (n & 1)) << 1", why: "Shifting after adding moves everything one place too far — you get 2× the answer (and lose bit 31)." },
    ],
    tips: ["Exactly 32 iterations — the width is part of the problem."],
  },
  {
    id: "7", order: 25, lc: 7, title: "Reverse Integer", world: "bits", pattern: "bit", alt: "math", diff: "Medium",
    summary: "Reverse the digits of a signed 32-bit integer; return 0 if the result overflows [-2³¹, 2³¹ − 1].",
    example: "123 → 321 · -123 → -321 · 1534236469 → 0 (overflow)",
    approaches: [
      ["String", "reverse str(abs(x)), reapply sign, check range", "O(d)", "O(d)", "fine in Python"],
      ["Digit loop ✔", "pop digits with % 10, push with *10, check bounds", "O(d)", "O(1)", "—"],
    ],
    code: `def reverse(x):
    sign = -1 if x < 0 else 1
    x = abs(x)
    rev = 0
    while x:
        rev = rev * 10 + x % 10
        x //= 10
    rev *= sign
    if rev < -2**31 or rev > 2**31 - 1:
        return 0
    return rev
`,
    call: `reverse(-123)`,
    tests: [`reverse(123)`, `reverse(120)`, `reverse(1534236469)`, `reverse(0)`],
    whatIf: [
      { q: "What if we skip the overflow check?", find: "    if rev < -2**31 or rev > 2**31 - 1:\n        return 0\n", repl: "", why: "Python ints don't overflow, so you'd return 9646324351 — but the problem simulates a 32-bit machine." },
      { q: "What if we keep the sign during the loop?", find: "    x = abs(x)\n", repl: "", why: "-123 % 10 is 7 in Python (not -3) and // floors toward −∞ — the digit loop breaks on negatives." },
    ],
    tips: ["Handle the sign separately in Python because % and // floor toward −∞."],
  },
  {
    id: "371", order: 26, lc: 371, title: "Sum of Two Integers", world: "bits", pattern: "bit", diff: "Medium", boss: true,
    summary: "Add two integers without using + or −.",
    example: "1, 2 → 3 · -2, 3 → 1",
    approaches: [["Optimal ✔", "XOR = sum without carry, (a & b) << 1 = carry; repeat until carry is 0 (mask to 32 bits in Python)", "O(32)", "O(1)", "—"]],
    code: `def getSum(a, b):
    MASK = 0xFFFFFFFF
    while b & MASK:
        carry = (a & b) << 1
        a = a ^ b
        b = carry
    if b > 0:
        return a & MASK
    return a
`,
    call: `getSum(5, 3)`,
    tests: [`getSum(1, 2)`, `getSum(-2, 3)`, `getSum(-1, 1)`],
    viz: [{ kind: "bits", v: "a" }, { kind: "bits", v: "b" }, { kind: "bits", v: "carry" }],
    whatIf: [
      { q: "What if we forget to shift the carry?", find: "carry = (a & b) << 1", repl: "carry = a & b", why: "A carry belongs to the NEXT bit position. Without << 1 it's added in the same place forever." },
      { q: "What if we drop the 32-bit mask?", find: "while b & MASK:", repl: "while b:", why: "With negatives, Python's infinite-precision ints keep a carry forever → infinite loop. Real hardware stops at 32 bits." },
    ],
    tips: ["In Java/C++ this is 4 lines; in Python the mask is the whole difficulty.", "Explain: XOR adds without carry, AND finds where carries happen."],
  },

  // ───────────── World 3 · Two Pointers ─────────────
  {
    id: "344", order: 27, lc: 344, title: "Reverse String", world: "twoptr", pattern: "two-pointers", diff: "Easy", pre: true,
    summary: "Reverse a list of characters in place.",
    example: '["h","e","l","l","o"] → ["o","l","l","e","h"]',
    approaches: [
      ["Slicing", "s[:] = s[::-1]", "O(n)", "O(n)", "creates a copy"],
      ["Optimal ✔", "swap ends, move inward", "O(n)", "O(1)", "—"],
    ],
    code: `def reverseString(s):
    left, right = 0, len(s) - 1
    while left < right:
        s[left], s[right] = s[right], s[left]
        left += 1
        right -= 1
`,
    call: `inplace(reverseString, list("hello"))`,
    tests: [`inplace(reverseString, list("Hannah"))`, `inplace(reverseString, list("a"))`],
    viz: [{ kind: "array", v: "s", ptr: ["left", "right"] }],
    whatIf: [
      { q: "What if we loop while left <= right?", find: "while left < right:", repl: "while left <= right:", why: "Still correct — the middle element swaps with itself. One harmless extra step." },
      { q: "What if we forget right -= 1?", find: "        right -= 1\n", repl: "", why: "right stays at the end, so every element gets swapped with the last one — scrambled output." },
      { q: "What if we swap in two lines?", find: "s[left], s[right] = s[right], s[left]", repl: "s[left] = s[right]\n        s[right] = s[left]", why: "The first line overwrites s[left] before it's saved → both become the same letter." },
    ],
    tips: ["Python's tuple swap a, b = b, a needs no temp variable."],
  },
  {
    id: "1470", order: 28, lc: 1470, title: "Shuffle the Array", world: "twoptr", pattern: "two-pointers", diff: "Easy", pre: true,
    summary: "nums = [x1..xn, y1..yn]; return [x1, y1, x2, y2, …, xn, yn].",
    example: "[2, 5, 1, 3, 4, 7], n = 3 → [2, 3, 5, 4, 1, 7]",
    approaches: [
      ["zip + extend", "pair halves with zip", "O(n)", "O(n)", "slices copy the halves"],
      ["Two pointers ✔", "i in the first half, i + n in the second, move together", "O(n)", "O(1) extra", "—"],
    ],
    code: `def shuffle(nums, n):
    new = []
    for i in range(n):
        new.append(nums[i])
        new.append(nums[i + n])
    return new
`,
    call: `shuffle([2, 5, 1, 3, 4, 7], 3)`,
    tests: [`shuffle([1, 1, 2, 2], 2)`, `shuffle([1, 2], 1)`],
    viz: [{ kind: "array", v: "nums", ptr: ["i"] }],
    whatIf: [
      { q: "What if we append in the opposite order?", find: "        new.append(nums[i])\n        new.append(nums[i + n])", repl: "        new.append(nums[i + n])\n        new.append(nums[i])", why: "You get [y1, x1, …] — order inside each pair matters." },
      { q: "What if the partner is nums[i + 1]?", find: "nums[i + n]", repl: "nums[i + 1]", why: "The partner of x_i is n positions later, not the neighbour." },
    ],
    tips: ["Idea: x is at index i, its partner y is at i + n."],
  },
  {
    id: "1768", order: 29, lc: 1768, title: "Merge Strings Alternately", world: "twoptr", pattern: "two-pointers", diff: "Easy", pre: true,
    summary: "Merge two strings by alternating letters; append the leftover of the longer one.",
    example: '"abc", "pqr" → "apbqcr" · "ab", "pqrs" → "apbqrs"',
    approaches: [["Two pointers ✔", "walk both strings with i; add word1[i] then word2[i]; append leftovers", "O(n + m)", "O(n + m)", "—"]],
    code: `def mergeAlternately(word1, word2):
    res = []
    i = 0
    while i < len(word1) or i < len(word2):
        if i < len(word1):
            res.append(word1[i])
        if i < len(word2):
            res.append(word2[i])
        i += 1
    return "".join(res)
`,
    call: `mergeAlternately("ab", "pqrs")`,
    tests: [`mergeAlternately("abc", "pqr")`, `mergeAlternately("abcd", "pq")`],
    whatIf: [
      { q: "What if the loop uses and instead of or?", find: "while i < len(word1) or i < len(word2):", repl: "while i < len(word1) and i < len(word2):", why: "Stops at the shorter string — the leftover 'rs' is lost. That's the zip trap." },
      { q: "What if we drop the bounds check for word2?", find: "        if i < len(word2):\n            res.append(word2[i])", repl: "        res.append(word2[i])", why: "When word2 is shorter you index past its end → IndexError." },
    ],
    tips: ["Build a list then ''.join — strings are immutable.", "zip stops at the shorter string — add the leftover yourself."],
  },
  {
    id: "26", order: 30, lc: 26, title: "Remove Duplicates from Sorted Array", world: "twoptr", pattern: "two-pointers", diff: "Easy", pre: true,
    summary: "In a sorted array, keep each value once at the front (in place) and return how many unique values there are.",
    example: "[0, 0, 1, 1, 1, 2, 2, 3, 3, 4] → 5 (front becomes [0, 1, 2, 3, 4])",
    approaches: [["Slow / fast ✔", "slow marks the end of the kept part; fast scans", "O(n)", "O(1)", "—"]],
    code: `def removeDuplicates(nums):
    slow = 0
    for fast in range(1, len(nums)):
        if nums[fast] != nums[slow]:
            slow += 1
            nums[slow] = nums[fast]
    return slow + 1
`,
    call: `removeDuplicates([0, 0, 1, 1, 1, 2, 2, 3, 3, 4])`,
    tests: [`removeDuplicates([1, 1, 2])`, `removeDuplicates([7])`],
    viz: [{ kind: "array", v: "nums", ptr: ["slow", "fast"] }],
    whatIf: [
      { q: "What if we write before moving slow?", find: "            slow += 1\n            nums[slow] = nums[fast]", repl: "            nums[slow] = nums[fast]\n            slow += 1", why: "You overwrite the last kept value instead of the next free slot." },
      { q: "What if we return slow?", find: "return slow + 1", repl: "return slow", why: "slow is an INDEX of the last kept item; the count is one more." },
    ],
    tips: ["Variation B — slow/fast same direction.", "Works because the array is sorted: duplicates are neighbours."],
  },
  {
    id: "42", order: 31, lc: 42, title: "Trapping Rain Water", world: "twoptr", pattern: "two-pointers", diff: "Hard", pre: true,
    summary: "Given bar heights, compute how much rain water is trapped between them.",
    example: "[0,1,0,2,1,0,1,3,2,1,2,1] → 6",
    approaches: [
      ["Brute", "for each bar, scan left max and right max", "O(n²)", "O(1)", "rescans for every bar"],
      ["Better", "precompute left_max[] and right_max[]", "O(n)", "O(n)", "two extra arrays"],
      ["Optimal ✔", "two pointers; move the side with the smaller max", "O(n)", "O(1)", "—"],
    ],
    code: `def trap(height):
    left, right = 0, len(height) - 1
    left_max, right_max = 0, 0
    water = 0
    while left < right:
        if height[left] < height[right]:
            left_max = max(left_max, height[left])
            water += left_max - height[left]
            left += 1
        else:
            right_max = max(right_max, height[right])
            water += right_max - height[right]
            right -= 1
    return water
`,
    call: `trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1])`,
    tests: [`trap([4, 2, 0, 3, 2, 5])`, `trap([])`, `trap([5])`],
    viz: [{ kind: "array", v: "height", ptr: ["left", "right"] }],
    whatIf: [
      { q: "What if we add water before updating left_max?", find: "            left_max = max(left_max, height[left])\n            water += left_max - height[left]", repl: "            water += left_max - height[left]\n            left_max = max(left_max, height[left])", why: "When the current bar is the new max, left_max - height is negative → water goes down." },
      { q: "What if we always move left?", find: "        if height[left] < height[right]:", repl: "        if True:", why: "The trick is that the SMALLER side is the bottleneck; moving the taller side uses the wrong wall." },
    ],
    tips: ["Water at i = min(maxLeft, maxRight) − height[i].", "Move the side with the smaller wall — its max is the limiting one."],
    say: "Prefix/suffix max arrays give O(n) space; two pointers reduce it to O(1).",
  },
  {
    id: "125", order: 32, lc: 125, title: "Valid Palindrome", world: "twoptr", pattern: "two-pointers", diff: "Easy", pre: true,
    summary: "After removing non-alphanumeric characters and ignoring case, is the string a palindrome?",
    example: '"A man, a plan, a canal: Panama" → True · "race a car" → False',
    approaches: [
      ["Clean + reverse", "filter, lower, compare with [::-1]", "O(n)", "O(n)", "builds a copy"],
      ["Two pointers ✔", "skip non-alnum from both ends, compare lowercase", "O(n)", "O(1)", "—"],
    ],
    code: `def isPalindrome(s):
    left, right = 0, len(s) - 1
    while left < right:
        while left < right and not s[left].isalnum():
            left += 1
        while left < right and not s[right].isalnum():
            right -= 1
        if s[left].lower() != s[right].lower():
            return False
        left += 1
        right -= 1
    return True
`,
    call: `isPalindrome("Race, car!")`,
    tests: [`isPalindrome("race a car")`, `isPalindrome(" ")`, `isPalindrome("0P")`, `isPalindrome(".,")`],
    viz: [{ kind: "array", v: "s", ptr: ["left", "right"] }],
    whatIf: [
      { q: "What if we forget .lower()?", find: "if s[left].lower() != s[right].lower():", repl: "if s[left] != s[right]:", why: "'R' and 'r' are different characters — case must be ignored." },
      { q: "What if the inner while loops skip the left < right check?", find: "while left < right and not s[left].isalnum():", repl: "while not s[left].isalnum():", why: "A string of only punctuation runs left off the end → IndexError." },
    ],
    tips: ["str.isalnum() covers letters and digits."],
  },
  {
    id: "167", order: 33, lc: 167, title: "Two Sum II — Input Array Is Sorted", world: "twoptr", pattern: "two-pointers", diff: "Medium", pre: true,
    summary: "The array is sorted. Return the 1-indexed positions of two numbers that add up to target, using O(1) extra space.",
    example: "[2, 7, 11, 15], target 9 → [1, 2]",
    approaches: [
      ["Hashmap", "like Two Sum", "O(n)", "O(n)", "ignores sortedness, uses space"],
      ["Two pointers ✔", "sum too small → left++, too big → right--", "O(n)", "O(1)", "—"],
    ],
    code: `def twoSum(numbers, target):
    left, right = 0, len(numbers) - 1
    while left < right:
        s = numbers[left] + numbers[right]
        if s == target:
            return [left + 1, right + 1]
        if s < target:
            left += 1
        else:
            right -= 1
    return []
`,
    call: `twoSum([1, 3, 4, 5, 7, 11], 9)`,
    tests: [`twoSum([2, 3, 4], 6)`, `twoSum([-1, 0], -1)`],
    viz: [{ kind: "array", v: "numbers", ptr: ["left", "right"] }],
    whatIf: [
      { q: "What if we move the wrong pointer?", find: "        if s < target:\n            left += 1\n        else:\n            right -= 1", repl: "        if s < target:\n            right -= 1\n        else:\n            left += 1", why: "When the sum is too small you must INCREASE it (move left up). Doing the opposite walks away from the answer." },
      { q: "What if we return 0-based indices?", find: "return [left + 1, right + 1]", repl: "return [left, right]", why: "This problem is 1-indexed. Read the spec!" },
    ],
    tips: ["Each move discards a whole row of pairs — that's why it's O(n)."],
  },
  {
    id: "15", order: 34, lc: 15, title: "3Sum", world: "twoptr", pattern: "two-pointers", diff: "Medium", pre: true,
    summary: "Find all unique triplets that sum to zero.",
    example: "[-1, 0, 1, 2, -1, -4] → [[-1, -1, 2], [-1, 0, 1]]",
    approaches: [
      ["Brute", "three loops + set of sorted triplets", "O(n³)", "O(n)", "too slow"],
      ["Optimal ✔", "sort; fix i; two pointers on the rest; skip duplicates", "O(n²)", "O(1) extra", "—"],
    ],
    code: `def threeSum(nums):
    nums.sort()
    res = []
    for i in range(len(nums)):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        left, right = i + 1, len(nums) - 1
        while left < right:
            s = nums[i] + nums[left] + nums[right]
            if s < 0:
                left += 1
            elif s > 0:
                right -= 1
            else:
                res.append([nums[i], nums[left], nums[right]])
                left += 1
                while left < right and nums[left] == nums[left - 1]:
                    left += 1
    return res
`,
    call: `threeSum([-1, 0, 1, 2, -1, -4])`,
    tests: [`threeSum([0, 0, 0, 0])`, `threeSum([0, 1, 1])`, `threeSum([-2, 0, 0, 2, 2])`],
    viz: [{ kind: "array", v: "nums", ptr: ["i", "left", "right"] }],
    whatIf: [
      { q: "What if we don't skip duplicate i values?", find: "        if i > 0 and nums[i] == nums[i - 1]:\n            continue\n", repl: "", why: "Two equal fixed values produce the same triplets twice." },
      { q: "What if we don't skip duplicates after a match?", find: "                while left < right and nums[left] == nums[left - 1]:\n                    left += 1\n", repl: "", why: "[-2, 0, 0, 2, 2] would report [-2, 0, 2] twice." },
      { q: "What if we forget to sort?", find: "    nums.sort()\n", repl: "", why: "Two pointers rely on order to know which side to move. Unsorted → missed triplets." },
    ],
    tips: ["Reduce 3Sum to 'Two Sum II' for each fixed element."],
  },
  {
    id: "11", order: 35, lc: 11, title: "Container With Most Water", world: "twoptr", pattern: "two-pointers", diff: "Medium", pre: true, boss: true,
    summary: "Pick two lines that, with the x-axis, hold the most water. Area = width × min(height).",
    example: "[1, 8, 6, 2, 5, 4, 8, 3, 7] → 49",
    approaches: [
      ["Brute", "every pair", "O(n²)", "O(1)", "too slow"],
      ["Optimal ✔", "start wide; move the shorter line inward", "O(n)", "O(1)", "—"],
    ],
    code: `def maxArea(height):
    left, right = 0, len(height) - 1
    best = 0
    while left < right:
        area = (right - left) * min(height[left], height[right])
        best = max(best, area)
        if height[left] < height[right]:
            left += 1
        else:
            right -= 1
    return best
`,
    call: `maxArea([1, 8, 6, 2, 5, 4, 8, 3, 7])`,
    tests: [`maxArea([1, 1])`, `maxArea([4, 3, 2, 1, 4])`, `maxArea([1, 2, 1])`],
    viz: [{ kind: "array", v: "height", ptr: ["left", "right"] }],
    whatIf: [
      { q: "What if we move the TALLER line?", find: "        if height[left] < height[right]:", repl: "        if height[left] > height[right]:", why: "The shorter line limits the area; moving the taller one can only make width smaller with the same limit — you skip the best pair." },
      { q: "What if area uses max instead of min?", find: "min(height[left], height[right])", repl: "max(height[left], height[right])", why: "Water spills over the shorter wall." },
    ],
    tips: ["Why move the shorter? Any pair using it with a closer partner is no better."],
    say: "Start with maximum width; each step discards the shorter line because it can't do better.",
  },

  // ───────────── World 4 · Sliding Window ─────────────
  {
    id: "643", order: 36, lc: 643, title: "Maximum Average Subarray I", world: "window", pattern: "sliding-window", diff: "Easy", pre: true,
    summary: "Find the maximum average of any contiguous subarray of exactly k elements.",
    example: "nums = [1, 12, -5, -6, 50, 3], k = 4 → 12.75",
    approaches: [
      ["Brute", "re-sum every window of size k", "O(n·k)", "O(1)", "re-adds k − 1 shared elements"],
      ["Optimal ✔", "slide: add entering, subtract leaving", "O(n)", "O(1)", "—"],
    ],
    code: `def findMaxAverage(nums, k):
    window_sum = sum(nums[:k])
    max_sum = window_sum
    for right in range(k, len(nums)):
        window_sum += nums[right] - nums[right - k]
        max_sum = max(max_sum, window_sum)
    return max_sum / k
`,
    call: `findMaxAverage([1, 12, -5, -6, 50, 3], 4)`,
    tests: [`findMaxAverage([5], 1)`, `findMaxAverage([-1, -2, -3], 2)`],
    cmp: "float",
    viz: [{ kind: "array", v: "nums", ptr: ["right"] }],
    whatIf: [
      { q: "What if we subtract nums[right - k + 1]?", find: "nums[right] - nums[right - k]", repl: "nums[right] - nums[right - k + 1]", why: "Off by one: you remove an element that's still inside the window." },
      { q: "What if max_sum starts at 0?", find: "max_sum = window_sum", repl: "max_sum = 0", why: "With all-negative numbers the best average is negative — 0 is never a real window." },
    ],
    tips: ["Why start right at k? Indices 0..k−1 are already in the first window.", "Track the sum, divide once at the end."],
  },
  {
    id: "209", order: 37, lc: 209, title: "Minimum Size Subarray Sum", world: "window", pattern: "sliding-window", diff: "Medium", pre: true,
    summary: "Positive integers: find the length of the shortest subarray with sum ≥ target, or 0.",
    example: "target 7, [2, 3, 1, 2, 4, 3] → 2 ([4, 3])",
    approaches: [
      ["Brute", "every subarray", "O(n²)", "O(1)", "too slow"],
      ["Optimal ✔", "grow right; while sum ≥ target, record and shrink left", "O(n)", "O(1)", "—"],
    ],
    code: `def minSubArrayLen(target, nums):
    left = 0
    total = 0
    best = float("inf")
    for right in range(len(nums)):
        total += nums[right]
        while total >= target:
            best = min(best, right - left + 1)
            total -= nums[left]
            left += 1
    return 0 if best == float("inf") else best
`,
    call: `minSubArrayLen(7, [2, 3, 1, 2, 4, 3])`,
    tests: [`minSubArrayLen(4, [1, 4, 4])`, `minSubArrayLen(11, [1, 1, 1, 1, 1, 1, 1, 1])`],
    viz: [{ kind: "array", v: "nums", ptr: ["left", "right"], win: ["left", "right"] }],
    whatIf: [
      { q: "What if we shrink with if instead of while?", find: "        while total >= target:", repl: "        if total >= target:", why: "You shrink only one step per new element, so the window may still be valid and you miss shorter answers." },
      { q: "What if we forget the 'no answer' case?", find: 'return 0 if best == float("inf") else best', repl: "return best", why: "Returns inf when no subarray qualifies; the problem wants 0." },
    ],
    tips: ["Shortest → record while shrinking.", "Only works because all numbers are positive."],
  },
  {
    id: "121", order: 38, lc: 121, title: "Best Time to Buy and Sell Stock", world: "window", pattern: "sliding-window", alt: "greedy", diff: "Easy", pre: true,
    summary: "Buy on one day and sell on a later day; return the max profit (0 if none).",
    example: "[7, 1, 5, 3, 6, 4] → 5 (buy 1, sell 6)",
    approaches: [
      ["Brute", "every buy/sell pair", "O(n²)", "O(1)", "too slow"],
      ["Optimal ✔", "track the lowest price so far; profit = price − lowest", "O(n)", "O(1)", "—"],
    ],
    code: `def maxProfit(prices):
    lowest = prices[0]
    best = 0
    for price in prices[1:]:
        lowest = min(lowest, price)
        best = max(best, price - lowest)
    return best
`,
    call: `maxProfit([7, 1, 5, 3, 6, 4])`,
    tests: [`maxProfit([7, 6, 4, 3, 1])`, `maxProfit([2, 4, 1])`],
    whatIf: [
      { q: "What if we track the highest price too and subtract?", find: "        best = max(best, price - lowest)", repl: "        best = max(prices) - lowest", why: "The max might come BEFORE the min (you can't sell before buying). [2, 4, 1] → 3, but the real answer is 2." },
      { q: "What if we always buy on day 0?", find: "best = max(best, price - lowest)", repl: "best = max(best, price - prices[0])", why: "The cheapest day may come later ([7, 1, 5, 3, 6, 4] → buy at 1). You must track the running minimum." },
    ],
    tips: ["Notebook files this under Greedy (Variation A — one pass, best so far); the tracker under Sliding Window. Same idea: left = buy day, right = sell day."],
  },
  {
    id: "3", order: 39, lc: 3, title: "Longest Substring Without Repeating Characters", world: "window", pattern: "sliding-window", diff: "Medium", pre: true,
    summary: "Find the length of the longest substring with no repeated characters.",
    example: '"abcabcbb" → 3 ("abc") · "abba" → 2',
    approaches: [
      ["Brute", "check every substring for repeats", "O(n³)", "O(n)", "rechecks overlapping substrings"],
      ["Optimal ✔", "variable window + last-seen index map", "O(n)", "O(k)", "—"],
    ],
    code: `def lengthOfLongestSubstring(s):
    last = {}
    left = 0
    best = 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best
`,
    call: `lengthOfLongestSubstring("abcabcbb")`,
    tests: [`lengthOfLongestSubstring("abba")`, `lengthOfLongestSubstring("bbbbb")`, `lengthOfLongestSubstring("")`, `lengthOfLongestSubstring("pwwkew")`],
    viz: [{ kind: "array", v: "s", ptr: ["left", "right"], win: ["left", "right"] }],
    whatIf: [
      { q: "What if we drop the last[ch] >= left check?", find: "if ch in last and last[ch] >= left:", repl: "if ch in last:", why: '"abba": at the final a, last[a] = 0 is OUTSIDE the window; jumping left back to 1 makes the window grow wrongly (answer 3).' },
      { q: "What if left = last[ch] (no + 1)?", find: "left = last[ch] + 1", repl: "left = last[ch]", why: "The window still contains the old copy of ch → it isn't repeat-free." },
    ],
    tips: ['"abba" is THE edge case — test it every time.'],
  },
  {
    id: "424", order: 40, lc: 424, title: "Longest Repeating Character Replacement", world: "window", pattern: "sliding-window", diff: "Medium",
    summary: "You may replace at most k characters. Return the longest substring that can be made of one repeated letter.",
    example: '"AABABBA", k = 1 → 4',
    approaches: [
      ["Brute", "every substring: length − max count ≤ k?", "O(n²·26)", "O(26)", "too slow"],
      ["Optimal ✔", "window valid while (len − maxFreq) ≤ k", "O(n)", "O(26)", "—"],
    ],
    code: `def characterReplacement(s, k):
    count = {}
    left = 0
    max_freq = 0
    best = 0
    for right in range(len(s)):
        count[s[right]] = count.get(s[right], 0) + 1
        max_freq = max(max_freq, count[s[right]])
        while (right - left + 1) - max_freq > k:
            count[s[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best
`,
    call: `characterReplacement("AABABBA", 1)`,
    tests: [`characterReplacement("ABAB", 2)`, `characterReplacement("AAAA", 0)`, `characterReplacement("ABCDE", 1)`],
    viz: [{ kind: "array", v: "s", ptr: ["left", "right"], win: ["left", "right"] }],
    whatIf: [
      { q: "What if the condition uses ≥ k?", find: "- max_freq > k:", repl: "- max_freq >= k:", why: "Exactly k replacements is allowed; ≥ shrinks valid windows." },
      { q: "What if we forget to decrement count when shrinking?", find: "            count[s[left]] -= 1\n", repl: "", why: "Counts include letters that already left the window; max_freq drifts and the window logic breaks." },
    ],
    tips: ["Replacements needed = window length − count of the most frequent letter.", "max_freq never needs to decrease — a smaller max can't produce a longer answer."],
  },
  {
    id: "567", order: 41, lc: 567, title: "Permutation in String", world: "window", pattern: "sliding-window", diff: "Medium", boss: true,
    summary: "Return True if some permutation of s1 appears as a substring of s2.",
    example: 's1 = "ab", s2 = "eidbaooo" → True ("ba")',
    approaches: [
      ["Brute", "all permutations of s1", "O(n!)", "O(n!)", "explodes"],
      ["Optimal ✔", "fixed window of len(s1); compare letter counts", "O(26·n)", "O(26)", "—"],
    ],
    code: `def checkInclusion(s1, s2):
    k = len(s1)
    if k > len(s2):
        return False
    need = Counter(s1)
    window = Counter(s2[:k])
    if window == need:
        return True
    for right in range(k, len(s2)):
        window[s2[right]] += 1
        window[s2[right - k]] -= 1
        if window[s2[right - k]] == 0:
            del window[s2[right - k]]
        if window == need:
            return True
    return False
`,
    call: `checkInclusion("ab", "eidbaooo")`,
    tests: [`checkInclusion("ab", "eidboaoo")`, `checkInclusion("adc", "dcda")`, `checkInclusion("abc", "ab")`, `checkInclusion("ab", "bax")`],
    whatIf: [
      { q: "What if we remove s2[right - k + 1] (off by one)?", find: "        window[s2[right - k]] -= 1\n", repl: "        window[s2[right - k + 1]] -= 1\n", why: "That letter is still inside the window. The window loses the wrong character and its counts drift." },
      { q: "What if we skip the first-window check?", find: "    if window == need:\n        return True\n    for", repl: "    for", why: "A match at the very start of s2 is never tested." },
    ],
    tips: ["Fixed-size window: len(s1).", "Anagram questions → compare counts.", "Delete keys that hit 0: Python 3.10+ Counter == ignores zeros, but plain dicts (and older Python) don't."],
  },

  // ───────────── World 5 · Stack ─────────────
  {
    id: "20", order: 42, lc: 20, title: "Valid Parentheses", world: "stack", pattern: "stack", diff: "Easy", pre: true,
    summary: "Are all brackets (), [], {} correctly matched and nested?",
    example: '"()[]{}" → True · "([{}])" → True · "(]" → False · "([)]" → False · "(((" → False',
    approaches: [
      ["✗ Count", "count opening vs closing", "O(n)", "O(1)", "wrong for '([)]'"],
      ["Optimal ✔", "push opening, pop on matching closing", "O(n)", "O(n)", "—"],
    ],
    code: `def isValid(s):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for ch in s:
        if ch not in pairs:
            stack.append(ch)
        else:
            if not stack or stack[-1] != pairs[ch]:
                return False
            stack.pop()
    return not stack
`,
    call: `isValid("([{}])")`,
    tests: [`isValid("(]")`, `isValid("([)]")`, `isValid("(((")`, `isValid("]")`],
    whatIf: [
      { q: "What if we return True at the end?", find: "    return not stack", repl: "    return True", why: '"(((" leaves unmatched openings on the stack — they must make it False.' },
      { q: "What if we skip the empty-stack check?", find: "if not stack or stack[-1] != pairs[ch]:", repl: "if stack[-1] != pairs[ch]:", why: '"]" → stack[-1] on an empty list → IndexError.' },
    ],
    tips: ["Map closing → opening so the check is one lookup."],
  },
  {
    id: "155", order: 43, lc: 155, title: "Min Stack", world: "stack", pattern: "stack", diff: "Medium",
    summary: "Design a stack that supports push, pop, top and getMin — all in O(1).",
    example: "push(-2), push(0), push(-3), getMin() → -3, pop(), top() → 0, getMin() → -2",
    approaches: [
      ["Scan", "getMin scans the stack", "O(n) getMin", "O(n)", "too slow"],
      ["Optimal ✔", "second stack: min so far at each level", "O(1) all", "O(n)", "—"],
    ],
    code: `class MinStack:
    def __init__(self):
        self.stack = []
        self.min_stack = []

    def push(self, val):
        self.stack.append(val)
        m = min(val, self.min_stack[-1]) if self.min_stack else val
        self.min_stack.append(m)

    def pop(self):
        self.stack.pop()
        self.min_stack.pop()

    def top(self):
        return self.stack[-1]

    def getMin(self):
        return self.min_stack[-1]
`,
    call: `run_ops(MinStack, ["MinStack", "push", "push", "push", "getMin", "pop", "top", "getMin"], [[], [-2], [0], [-3], [], [], [], []])`,
    tests: [`run_ops(MinStack, ["MinStack", "push", "push", "getMin", "pop", "getMin"], [[], [1], [1], [], [], []])`],
    viz: [{ kind: "stack", v: "stack" }, { kind: "stack", v: "min_stack" }],
    whatIf: [
      { q: "What if we only push to min_stack when val is smaller?", find: "        m = min(val, self.min_stack[-1]) if self.min_stack else val\n        self.min_stack.append(m)", repl: "        if not self.min_stack or val < self.min_stack[-1]:\n            self.min_stack.append(val)", why: "The stacks get out of sync — pop() removes a min that still belongs to deeper elements." },
      { q: "What if pop forgets min_stack?", find: "        self.min_stack.pop()\n", repl: "", why: "After popping -3, getMin still says -3." },
    ],
    tips: ["Each level stores the min of everything at or below it."],
  },
  {
    id: "150", order: 44, lc: 150, title: "Evaluate Reverse Polish Notation", world: "stack", pattern: "stack", diff: "Medium",
    summary: "Evaluate an arithmetic expression written in postfix (RPN). Division truncates toward zero.",
    example: '["2","1","+","3","*"] → 9 · ["4","13","5","/","+"] → 6',
    approaches: [["Stack ✔", "push numbers; on an operator pop b then a and push a op b", "O(n)", "O(n)", "—"]],
    code: `def evalRPN(tokens):
    stack = []
    for t in tokens:
        if t in "+-*/":
            b = stack.pop()
            a = stack.pop()
            if t == "+":
                stack.append(a + b)
            elif t == "-":
                stack.append(a - b)
            elif t == "*":
                stack.append(a * b)
            else:
                stack.append(int(a / b))
        else:
            stack.append(int(t))
    return stack[0]
`,
    call: `evalRPN(["4", "13", "5", "/", "+"])`,
    tests: [`evalRPN(["2", "1", "+", "3", "*"])`, `evalRPN(["10","6","9","3","+","-11","*","/","*","17","+","5","+"])`],
    whatIf: [
      { q: "What if we pop a before b?", find: "            b = stack.pop()\n            a = stack.pop()", repl: "            a = stack.pop()\n            b = stack.pop()", why: "The top is the RIGHT operand. 13 5 / becomes 5 / 13 = 0." },
      { q: "What if we use // for division?", find: "int(a / b)", repl: "a // b", why: "// floors toward −∞: 6 // -132 = -1, but RPN truncates toward 0 → 0." },
    ],
    tips: ['"-11" is a number, not the "-" operator — check the whole token.'],
  },
  {
    id: "739", order: 45, lc: 739, title: "Daily Temperatures", world: "stack", pattern: "stack", diff: "Medium",
    summary: "For each day, how many days until a warmer temperature? 0 if never.",
    example: "[73, 74, 75, 71, 69, 72, 76, 73] → [1, 1, 4, 2, 1, 1, 0, 0]",
    approaches: [
      ["Brute", "scan forward from each day", "O(n²)", "O(1)", "too slow"],
      ["Monotonic stack ✔", "stack of indices with decreasing temps; pop when warmer arrives", "O(n)", "O(n)", "—"],
    ],
    code: `def dailyTemperatures(temps):
    res = [0] * len(temps)
    stack = []
    for i, t in enumerate(temps):
        while stack and temps[stack[-1]] < t:
            j = stack.pop()
            res[j] = i - j
        stack.append(i)
    return res
`,
    call: `dailyTemperatures([73, 74, 75, 71, 69, 72, 76, 73])`,
    tests: [`dailyTemperatures([30, 40, 50, 60])`, `dailyTemperatures([30, 60, 90])`, `dailyTemperatures([90, 80, 70])`],
    viz: [{ kind: "array", v: "temps", ptr: ["i", "j"] }],
    whatIf: [
      { q: "What if we use if instead of while?", find: "        while stack and temps[stack[-1]] < t:", repl: "        if stack and temps[stack[-1]] < t:", why: "A warm day can answer SEVERAL cooler days at once; if only pops one." },
      { q: "What if we store temperatures instead of indices?", find: "        stack.append(i)", repl: "        stack.append(t)", why: "You need the index to compute the distance (i - j)." },
    ],
    tips: ["Each index is pushed and popped once → O(n)."],
  },
  {
    id: "22", order: 46, lc: 22, title: "Generate Parentheses", world: "stack", pattern: "stack", alt: "backtracking", diff: "Medium",
    summary: "Generate all well-formed strings of n pairs of parentheses.",
    example: 'n = 3 → ["((()))","(()())","(())()","()(())","()()()"]',
    approaches: [
      ["Brute", "all 2²ⁿ strings, filter valid", "O(2²ⁿ·n)", "O(n)", "mostly invalid strings"],
      ["Backtracking ✔", "add '(' if open < n; add ')' if close < open", "O(4ⁿ/√n)", "O(n)", "—"],
    ],
    code: `def generateParenthesis(n):
    res = []
    stack = []
    def backtrack(open_n, close_n):
        if open_n == close_n == n:
            res.append("".join(stack))
            return
        if open_n < n:
            stack.append("(")
            backtrack(open_n + 1, close_n)
            stack.pop()
        if close_n < open_n:
            stack.append(")")
            backtrack(open_n, close_n + 1)
            stack.pop()
    backtrack(0, 0)
    return res
`,
    call: `generateParenthesis(2)`,
    tests: [`generateParenthesis(1)`, `generateParenthesis(3)`],
    whatIf: [
      { q: "What if ')' is allowed whenever close < n?", find: "if close_n < open_n:", repl: "if close_n < n:", why: "Allows ')' before its '(' → invalid strings like ')(' ." },
      { q: "What if we forget stack.pop()?", find: '            backtrack(open_n + 1, close_n)\n            stack.pop()', repl: '            backtrack(open_n + 1, close_n)', why: "The '(' stays in the shared path, polluting every later branch." },
    ],
    tips: ["Tracker puts it in Stack (the path is a stack); the technique is backtracking."],
  },
  {
    id: "853", order: 47, lc: 853, title: "Car Fleet", world: "stack", pattern: "stack", diff: "Medium", boss: true,
    summary: "Cars drive to a target; a faster car that catches up joins the slower one as a fleet. How many fleets arrive?",
    example: "target 12, position [10,8,0,5,3], speed [2,4,1,1,3] → 3",
    approaches: [["Sort + stack ✔", "sort by position descending; compute arrival times; a car that would arrive no later than the fleet ahead merges", "O(n log n)", "O(n)", "—"]],
    code: `def carFleet(target, position, speed):
    cars = sorted(zip(position, speed), reverse=True)
    stack = []
    for p, s in cars:
        t = (target - p) / s
        if stack and t <= stack[-1]:
            continue
        stack.append(t)
    return len(stack)
`,
    call: `carFleet(12, [10, 8, 0, 5, 3], [2, 4, 1, 1, 3])`,
    tests: [`carFleet(10, [3], [3])`, `carFleet(100, [0, 2, 4], [4, 2, 1])`],
    whatIf: [
      { q: "What if we sort ascending?", find: "sorted(zip(position, speed), reverse=True)", repl: "sorted(zip(position, speed))", why: "You must process cars closest to the target first — they're the ones others catch up to." },
      { q: "What if a tie (t equal) counts as a new fleet?", find: "if stack and t <= stack[-1]:", repl: "if stack and t < stack[-1]:", why: "Arriving at the same moment means they meet AT the target → one fleet." },
    ],
    tips: ["Think in arrival TIMES, not positions."],
  },

  // ───────────── World 6 · Binary Search ─────────────
  {
    id: "x-lb", order: 48, title: "Lower Bound", world: "bsearch", pattern: "binary-search", diff: "Easy", pre: true,
    summary: "In a sorted array, return the index of the first element ≥ target (len(nums) if none).",
    example: "[1, 2, 2, 2, 4, 6], target 2 → 1 · [1, 3, 5, 7, 9], target 6 → 3 · target 10 → 5",
    approaches: [
      ["Brute", "scan left to right until nums[i] >= target", "O(n)", "O(1)", "ignores sorting"],
      ["Optimal ✔", "binary search, keep mid when it may be the answer", "O(log n)", "O(1)", "—"],
      ["Built-in", "bisect_left(nums, target)", "O(log n)", "O(1)", "—"],
    ],
    code: `def lower_bound(nums, target):
    left, right = 0, len(nums)
    while left < right:
        mid = (left + right) // 2
        if nums[mid] >= target:
            right = mid
        else:
            left = mid + 1
    return left
`,
    call: `lower_bound([1, 3, 5, 7, 9], 6)`,
    tests: [`lower_bound([1, 2, 2, 2, 4, 6], 2)`, `lower_bound([1, 3, 5, 7, 9], 10)`, `lower_bound([], 3)`],
    viz: [{ kind: "array", v: "nums", ptr: ["left", "mid", "right"], win: ["left", "right"] }],
    whatIf: [
      { q: "What if right = mid - 1?", find: "            right = mid\n", repl: "            right = mid - 1\n", why: "mid might BE the answer — throwing it away skips the first occurrence." },
      { q: "What if right starts at len - 1?", find: "left, right = 0, len(nums)", repl: "left, right = 0, len(nums) - 1", why: "When every value is smaller the answer is len(nums), which is now out of range." },
      { q: "What if left = mid?", find: "            left = mid + 1", repl: "            left = mid", why: "When right = left + 1, mid = left forever → infinite loop." },
    ],
    tips: ["Memory hook: mid may be the answer → keep it (right = mid).", "Upper bound: change >= to >."],
  },
  {
    id: "34", order: 49, lc: 34, title: "Find First and Last Position of Element", world: "bsearch", pattern: "binary-search", diff: "Medium", pre: true,
    summary: "In a sorted array, return [first index, last index] of target, or [-1, -1], in O(log n).",
    example: "[5, 7, 7, 8, 8, 10], target 8 → [3, 4]",
    approaches: [
      ["Linear", "scan for first and last", "O(n)", "O(1)", "ignores sorting"],
      ["Optimal ✔", "lower_bound(target) and lower_bound(target + 1) − 1", "O(log n)", "O(1)", "—"],
    ],
    code: `def searchRange(nums, target):
    def lower(t):
        left, right = 0, len(nums)
        while left < right:
            mid = (left + right) // 2
            if nums[mid] >= t:
                right = mid
            else:
                left = mid + 1
        return left
    first = lower(target)
    if first == len(nums) or nums[first] != target:
        return [-1, -1]
    return [first, lower(target + 1) - 1]
`,
    call: `searchRange([5, 7, 7, 8, 8, 10], 8)`,
    tests: [`searchRange([5, 7, 7, 8, 8, 10], 6)`, `searchRange([], 0)`, `searchRange([1], 1)`],
    viz: [{ kind: "array", v: "nums", ptr: ["left", "mid", "right"], win: ["left", "right"] }],
    whatIf: [
      { q: "What if we skip the 'not found' check?", find: "    if first == len(nums) or nums[first] != target:\n        return [-1, -1]\n", repl: "", why: "Missing targets return a bogus range like [1, 0]." },
      { q: "What if the end uses lower(target) + 1?", find: "lower(target + 1) - 1", repl: "lower(target) + 1", why: "That only works when target appears exactly twice." },
    ],
    tips: ["Two lower bounds solve every 'range of equal values' question."],
  },
  {
    id: "704", order: 50, lc: 704, title: "Binary Search", world: "bsearch", pattern: "binary-search", diff: "Easy", pre: true,
    summary: "Find target in a sorted array; return its index or -1.",
    example: "nums = [-1, 0, 3, 5, 9, 12], target 9 → 4 · target 2 → -1",
    approaches: [
      ["Brute", "linear scan", "O(n)", "O(1)", "ignores that the array is sorted"],
      ["Optimal ✔", "halve the range each step", "O(log n)", "O(1)", "—"],
    ],
    code: `def search(nums, target):
    left = 0
    right = len(nums) - 1
    while left <= right:
        mid = (left + right) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1
`,
    call: `search([-1, 0, 3, 5, 9, 12], 9)`,
    tests: [`search([-1, 0, 3, 5, 9, 12], 2)`, `search([5], 5)`, `search([2, 5], 5)`],
    viz: [{ kind: "array", v: "nums", ptr: ["left", "mid", "right"], win: ["left", "right"] }],
    whatIf: [
      { q: "What if the loop is while left < right?", find: "while left <= right:", repl: "while left < right:", why: "When the range shrinks to ONE element it's never checked → [5] with target 5 returns -1." },
      { q: "What if left = mid?", find: "left = mid + 1", repl: "left = mid", why: "When left and right are neighbours, mid = left forever → infinite loop." },
    ],
    tips: ["mid = (left + right) // 2 is fine in Python; mention left + (right - left) // 2 for Java/C++ overflow."],
  },
  {
    id: "74", order: 51, lc: 74, title: "Search a 2D Matrix", world: "bsearch", pattern: "binary-search", diff: "Medium",
    summary: "Each row is sorted and starts after the previous row ends. Find target in O(log(m·n)).",
    example: "[[1,3,5,7],[10,11,16,20],[23,30,34,60]], target 3 → True",
    approaches: [
      ["Brute", "scan all cells", "O(m·n)", "O(1)", "ignores order"],
      ["Optimal ✔", "binary search over 0..m·n−1; mid → (mid // n, mid % n)", "O(log(m·n))", "O(1)", "—"],
    ],
    code: `def searchMatrix(matrix, target):
    rows, cols = len(matrix), len(matrix[0])
    left, right = 0, rows * cols - 1
    while left <= right:
        mid = (left + right) // 2
        r, c = mid // cols, mid % cols
        val = matrix[r][c]
        if val == target:
            return True
        if val < target:
            left = mid + 1
        else:
            right = mid - 1
    return False
`,
    call: `searchMatrix([[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 16)`,
    tests: [`searchMatrix([[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 13)`, `searchMatrix([[1]], 1)`, `searchMatrix([[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 60)`, `searchMatrix([[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 30)`, `searchMatrix([[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 7)`],
    viz: [{ kind: "grid", v: "matrix", cell: ["r", "c"] }],
    whatIf: [
      { q: "What if we divide by rows instead of cols?", find: "r, c = mid // cols, mid % cols", repl: "r, c = mid // rows, mid % rows", why: "The flat index wraps every COLS cells; using rows maps to the wrong cell (or out of range)." },
    ],
    tips: ["Treat the matrix as one sorted array of length m·n."],
  },
  {
    id: "875", order: 52, lc: 875, title: "Koko Eating Bananas", world: "bsearch", pattern: "binary-search", diff: "Medium",
    summary: "Find the minimum eating speed k so Koko finishes all piles within h hours (one pile per hour max).",
    example: "piles [3, 6, 7, 11], h = 8 → 4",
    approaches: [
      ["Brute", "try k = 1, 2, 3 …", "O(max·n)", "O(1)", "too many speeds"],
      ["Search on answer ✔", "binary search k in [1, max(piles)]; check hours needed", "O(n log max)", "O(1)", "—"],
    ],
    code: `def minEatingSpeed(piles, h):
    left, right = 1, max(piles)
    while left < right:
        mid = (left + right) // 2
        hours = 0
        for p in piles:
            hours += (p + mid - 1) // mid
        if hours <= h:
            right = mid
        else:
            left = mid + 1
    return left
`,
    call: `minEatingSpeed([3, 6, 7, 11], 8)`,
    tests: [`minEatingSpeed([30, 11, 23, 4, 20], 5)`, `minEatingSpeed([30, 11, 23, 4, 20], 6)`],
    whatIf: [
      { q: "What if hours uses p // mid?", find: "hours += (p + mid - 1) // mid", repl: "hours += p // mid", why: "A partial pile still costs a whole hour — you need the CEILING." },
      { q: "What if right = mid - 1 when feasible?", find: "            right = mid\n", repl: "            right = mid - 1\n", why: "mid might be the minimum speed; you'd skip it." },
    ],
    tips: ["Pattern: 'minimum k such that feasible(k)' → binary search on the answer.", "Ceiling trick: (p + k - 1) // k."],
  },
  {
    id: "153", order: 53, lc: 153, title: "Find Minimum in Rotated Sorted Array", world: "bsearch", pattern: "binary-search", diff: "Medium",
    summary: "A sorted array of unique values was rotated. Find the minimum in O(log n).",
    example: "[3, 4, 5, 1, 2] → 1 · [4,5,6,7,0,1,2] → 0",
    approaches: [["Optimal ✔", "if nums[mid] > nums[right] the min is to the right; else it's mid or left", "O(log n)", "O(1)", "—"]],
    code: `def findMin(nums):
    left, right = 0, len(nums) - 1
    while left < right:
        mid = (left + right) // 2
        if nums[mid] > nums[right]:
            left = mid + 1
        else:
            right = mid
    return nums[left]
`,
    call: `findMin([4, 5, 6, 7, 0, 1, 2])`,
    tests: [`findMin([3, 4, 5, 1, 2])`, `findMin([11, 13, 15, 17])`, `findMin([2, 1])`, `findMin([3, 1, 2])`],
    viz: [{ kind: "array", v: "nums", ptr: ["left", "mid", "right"], win: ["left", "right"] }],
    whatIf: [
      { q: "What if we compare with nums[left]?", find: "if nums[mid] > nums[right]:", repl: "if nums[mid] > nums[left]:", why: "For an un-rotated array mid > left always, so you march right past the minimum." },
      { q: "What if right = mid - 1?", find: "            right = mid\n", repl: "            right = mid - 1\n", why: "mid can be the minimum itself." },
    ],
    tips: ["Compare with the RIGHT end — it tells you which side is rotated."],
  },
  {
    id: "33", order: 54, lc: 33, title: "Search in Rotated Sorted Array", world: "bsearch", pattern: "binary-search", diff: "Medium",
    summary: "Find target's index in a rotated sorted array of unique values in O(log n).",
    example: "[4,5,6,7,0,1,2], target 0 → 4 · target 3 → -1",
    approaches: [["Optimal ✔", "one half is always sorted; check if target lies in it, else go to the other half", "O(log n)", "O(1)", "—"]],
    code: `def search(nums, target):
    left, right = 0, len(nums) - 1
    while left <= right:
        mid = (left + right) // 2
        if nums[mid] == target:
            return mid
        if nums[left] <= nums[mid]:
            if nums[left] <= target < nums[mid]:
                right = mid - 1
            else:
                left = mid + 1
        else:
            if nums[mid] < target <= nums[right]:
                left = mid + 1
            else:
                right = mid - 1
    return -1
`,
    call: `search([4, 5, 6, 7, 0, 1, 2], 0)`,
    tests: [`search([4, 5, 6, 7, 0, 1, 2], 3)`, `search([1], 0)`, `search([3, 1], 1)`, `search([5, 1, 3], 5)`],
    viz: [{ kind: "array", v: "nums", ptr: ["left", "mid", "right"], win: ["left", "right"] }],
    whatIf: [
      { q: "What if we use < instead of <= for the sorted-left check?", find: "if nums[left] <= nums[mid]:", repl: "if nums[left] < nums[mid]:", why: "When left == mid (2 elements) the left 'half' is just one sorted element; < sends you to the wrong branch ([3, 1], target 1)." },
    ],
    tips: ["Say it out loud: 'Which half is sorted? Is the target inside it?'"],
  },
  {
    id: "981", order: 55, lc: 981, title: "Time Based Key-Value Store", world: "bsearch", pattern: "binary-search", diff: "Medium", boss: true,
    summary: "set(key, value, timestamp) and get(key, timestamp) → the value with the largest timestamp ≤ the given one ('' if none). Timestamps arrive increasing.",
    example: 'set(foo,bar,1), get(foo,1) → bar, get(foo,3) → bar, set(foo,bar2,4), get(foo,4) → bar2',
    approaches: [
      ["Scan", "walk the key's list backwards", "O(n) get", "O(n)", "slow get"],
      ["Optimal ✔", "per key a list of (time, value); binary search the last time ≤ t", "O(log n) get", "O(n)", "—"],
    ],
    code: `class TimeMap:
    def __init__(self):
        self.store = {}

    def set(self, key, value, timestamp):
        if key not in self.store:
            self.store[key] = []
        self.store[key].append((timestamp, value))

    def get(self, key, timestamp):
        arr = self.store.get(key, [])
        left, right = 0, len(arr) - 1
        res = ""
        while left <= right:
            mid = (left + right) // 2
            if arr[mid][0] <= timestamp:
                res = arr[mid][1]
                left = mid + 1
            else:
                right = mid - 1
        return res
`,
    call: `run_ops(TimeMap, ["TimeMap", "set", "get", "get", "set", "get", "get"], [[], ["foo", "bar", 1], ["foo", 1], ["foo", 3], ["foo", "bar2", 4], ["foo", 4], ["foo", 5]])`,
    tests: [`run_ops(TimeMap, ["TimeMap", "set", "get", "get"], [[], ["a", "x", 5], ["a", 4], ["b", 9]])`],
    whatIf: [
      { q: "What if we stop at the first time ≤ t?", find: "                res = arr[mid][1]\n                left = mid + 1", repl: "                return arr[mid][1]", why: "You need the LARGEST timestamp ≤ t; the first one you hit in the middle may be too early." },
    ],
    tips: ["Timestamps are increasing → each list is already sorted, no sorting needed."],
  },
];
