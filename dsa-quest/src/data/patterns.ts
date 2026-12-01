import type { Pattern } from "./types";

// Codex: the union of your notebook's 15 patterns and your tracker's 18 topics, de-duplicated.
// source: "notebook" = only in dsa_notebook.pdf, "tracker" = only in dsa-tracker.html, "both" = in both.
export const PATTERNS: Pattern[] = [
  {
    id: "python-basics",
    name: "Python Basics",
    world: "basics",
    source: "notebook",
    core: "Fast input, CP template, string ops and slicing — the toolkit for every OA.",
    template: `import sys
input = sys.stdin.readline

def main():
    n = int(input())                        # one integer
    arr = list(map(int, input().split()))   # one line of integers
    total = 0
    for x in arr:
        total += x
    print(total)                            # print, don't return

if __name__ == "__main__":
    main()
`,
    variations: [
      { name: "String operations", when: "merge / join / split / strip strings", code: `def string_ops(s1, s2):
    merged = s1 + s2
    joined = ' '.join([s1, s2])
    alternate = ''.join(a + b for a, b in zip(s1, s2))
    pieces = " a b \\n".strip().split()
    return merged, joined, alternate, pieces
`, call: `string_ops("abc", "pqr")` },
      { name: "Slicing", when: "list[start:stop:step] — start in, stop out, step jumps", code: `def slices(a):
    first3 = a[:3]
    last2 = a[-2:]
    evens = a[::2]
    odds = a[1::2]
    rev = a[::-1]
    return first3, last2, evens, odds, rev
`, call: `slices([0, 1, 2, 3, 4, 5])` },
    ],
    triggers: [
      ["the OA reads from stdin", "sys.stdin.readline + main()"],
      ["reverse / palindrome check", "s[::-1]"],
      ["even and odd positions", "nums[::2], nums[1::2]"],
    ],
    tips: [
      "readline keeps the trailing \\n → use .strip() for strings.",
      "Strings are immutable → build a list, then ''.join(...) once at the end.",
      "Assigning to a slice (nums[::2] = even) writes values back in place.",
    ],
    traps: [
      'if __name__ == "__main__": — NOT if "__name__" == "__main__":',
      "Don't name variables sum, list, max, min, input — they shadow built-ins.",
      "zip stops at the shorter input — add the leftover yourself.",
    ],
    complexity: "Reading a line of n numbers: O(n) time and space. Slicing k items copies them: O(k).",
  },
  {
    id: "arrays-hashing",
    name: "Arrays & Hashing toolkit",
    world: "arrays",
    source: "tracker",
    core: "Arrays give O(1) index access; hash maps/sets give O(1) lookup by value. Combine them to avoid nested loops.",
    template: `def encode(strs):
    out = []
    for s in strs:
        out.append(str(len(s)) + "#" + s)   # length-prefix: safe for any char
    return "".join(out)

def decode(data):
    res, i = [], 0
    while i < len(data):
        j = i
        while data[j] != "#":               # read the length digits
            j += 1
        length = int(data[i:j])
        res.append(data[j + 1 : j + 1 + length])
        i = j + 1 + length                  # jump past this word
    return res

def roundtrip(strs):
    return decode(encode(strs))
`,
    call: `roundtrip(["lint", "co#de", ""])`,
    triggers: [
      ["serialize a list of strings into one string", "length + '#' + word"],
      ["validate rows / columns / boxes", "one set per row, col and box"],
      ["any O(n²) pair check", "replace the inner loop with a hash lookup"],
    ],
    tips: ["A tuple (r // 3, c // 3) makes a perfect box key.", "Length-prefix encoding never breaks, even if the word contains the delimiter."],
    traps: ["Delimiter-only encoding (join with ',') breaks when a word contains ','.", "Lists can't be dict keys — convert to tuple."],
    complexity: "Each element touched a constant number of times → O(n) time, O(n) space for the map/set.",
  },
  {
    id: "freq",
    name: "Frequency Counting (dict / Counter)",
    world: "arrays",
    source: "notebook",
    core: "Count first, then use the counts.",
    template: `def first_unique(arr):
    freq = {}
    for x in arr:                       # STEP 1: count
        freq[x] = freq.get(x, 0) + 1
    for x in arr:                       # STEP 2: use counts
        if freq[x] == 1:                # change the condition per problem
            return x                    # order matters → loop over arr, not freq
    return -1
`,
    call: `first_unique([4, 5, 1, 2, 1, 4])`,
    variations: [
      { name: "Compare two collections", when: "anagram / same letters", code: `def same_counts(s, t):
    if len(s) != len(t):
        return False
    count = {}
    for ch in s:
        count[ch] = count.get(ch, 0) + 1     # count up with s
    for ch in t:
        count[ch] = count.get(ch, 0) - 1     # count down with t
        if count[ch] < 0:
            return False
    return True
`, call: `same_counts("anagram", "nagaram")` },
    ],
    triggers: [
      ['"how many times", "most / least frequent"', "freq dict / Counter"],
      ['"appears once", "first unique"', "count, then scan in original order"],
      ['"same letters" (anagram)', "count up with one, count down with the other"],
    ],
    tips: ["Counter(arr) builds counts in O(n); missing keys return 0 (no KeyError).", "For 'first' questions, loop over the original array, not the dict."],
    traps: ["Looping over freq instead of arr loses the original order.", "freq[x] += 1 on a plain dict raises KeyError — use .get(x, 0)."],
    complexity: "Two passes → O(n) time; the dict holds u distinct values → O(u) space.",
  },
  {
    id: "hash-lookup",
    name: "HashMap / HashSet Lookup",
    world: "arrays",
    source: "notebook",
    core: "Check “have I seen this before?” in O(1).",
    template: `def two_sum(nums, target):
    seen = {}                       # value → index (use set() if index not needed)
    for i, x in enumerate(nums):
        need = target - x           # what partner would complete x
        if need in seen:            # 1. CHECK first
            return [seen[need], i]
        seen[x] = i                 # 2. then STORE
    return []
`,
    call: `two_sum([2, 7, 11, 15], 9)`,
    variations: [
      { name: "Sequence start (HashSet)", when: "longest consecutive run in O(n)", code: `def longest_run(nums):
    s = set(nums)
    best = 0
    for x in s:
        if x - 1 not in s:          # x starts a run
            y = x
            while y + 1 in s:
                y += 1
            best = max(best, y - x + 1)
    return best
`, call: `longest_run([100, 4, 200, 1, 3, 2])` },
    ],
    triggers: [
      ['"find a pair", "two numbers that add to"', "complement = target - x"],
      ['"any duplicate", "seen earlier"', "HashSet"],
      ['"longest consecutive"', "set + only start from run beginnings"],
    ],
    tips: ["Rule: check before store, so an element never pairs with itself.", "`in` on a set/dict is O(1) average; on a list it's O(n)."],
    traps: ["Storing before checking pairs an element with itself ([3, 3] edge case)."],
    complexity: "One loop × O(1) work → O(n) time, O(n) space.",
  },
  {
    id: "hash-group",
    name: "HashMap Grouping",
    world: "arrays",
    source: "notebook",
    core: "Build a shared key, group items under it.",
    template: `def group_by_key(items):
    groups = {}
    for item in items:
        key = "".join(sorted(item))     # make_key(item)
        if key in groups:
            groups[key].append(item)
        else:
            groups[key] = [item]
    return list(groups.values())
`,
    call: `group_by_key(["eat", "tea", "tan", "ate", "nat", "bat"])`,
    triggers: [['"group together"', "dict: key → list"], ['"items that share a property"', "compute the property as the key"]],
    tips: ["defaultdict(list) removes the if/else.", "A 26-count tuple key avoids sorting: O(m) instead of O(m log m)."],
    traps: ["The key must be hashable: string, number or tuple. Never a list."],
    complexity: "n items × key cost (sorting m letters → O(m log m)) → O(n·m log m).",
  },
  {
    id: "prefix",
    name: "Prefix Sum / Prefix Product",
    world: "arrays",
    source: "notebook",
    core: "Precompute running totals, answer in O(1).",
    template: `def count_subarrays(nums, k):
    count = 0
    prefix_sum = 0
    seen = {0: 1}                       # empty prefix, always needed
    for x in nums:
        prefix_sum += x
        if prefix_sum - k in seen:      # 1. count matches
            count += seen[prefix_sum - k]
        seen[prefix_sum] = seen.get(prefix_sum, 0) + 1   # 2. then record
    return count
`,
    call: `count_subarrays([1, 2, 3, -2, 2], 3)`,
    variations: [
      { name: "A — Prefix sum array (range queries)", when: '"sum from L to R", many queries', code: `def range_sums(nums, queries):
    prefix = []
    total = 0
    for x in nums:
        total += x
        prefix.append(total)
    out = []
    for left, right in queries:
        if left == 0:
            out.append(prefix[right])
        else:
            out.append(prefix[right] - prefix[left - 1])
    return out
`, call: `range_sums([-2, 0, 3, -5, 2, -1], [(0, 2), (2, 5), (0, 5)])` },
      { name: "B — Prefix sum + HashMap (count / longest)", when: '"count subarrays with sum k / divisible by k", negatives allowed' },
      { name: "C — Prefix × Suffix", when: '"product of all except i", no division', code: `def except_self(nums):
    n = len(nums)
    answer = [1] * n
    prefix = 1
    for i in range(n):              # left → right
        answer[i] = prefix
        prefix *= nums[i]
    suffix = 1
    for i in range(n - 1, -1, -1):  # right → left
        answer[i] *= suffix
        suffix *= nums[i]
    return answer
`, call: `except_self([1, 2, 3, 4])` },
    ],
    triggers: [
      ["Repeated range-sum queries", "Prefix Sum Array"],
      ["Exact target sum K, count subarrays", "Prefix Sum + HashMap"],
      ["Longest subarray with sum K", "Prefix + HashMap storing FIRST index"],
      ["Equal 0s and 1s", "turn 0 → -1, then longest sum 0"],
      ["Divisible by K", "store prefix % k"],
    ],
    tips: ["Count questions store how many times each prefix appeared; longest questions store the first index.", "In Python % k is already non-negative for k > 0."],
    traps: ["Forgetting {0: 1} (or {0: -1} for longest) misses subarrays that start at index 0.", "Sliding window does NOT work with negatives — prefix + hashmap does."],
    complexity: "One pass, O(1) dict ops → O(n) time, O(n) space.",
  },
  {
    id: "bit",
    name: "Bit Manipulation",
    world: "bits",
    source: "tracker",
    core: "Work on the binary form: XOR cancels pairs, n & (n - 1) drops the lowest set bit, shifts move bits.",
    template: `def bit_tricks(n):
    ones = 0
    x = n
    while x:
        x &= x - 1          # drop the lowest set bit
        ones += 1
    lowest = n & -n         # isolate the lowest set bit
    bit3 = (n >> 3) & 1     # read bit 3
    with_bit0 = n | 1       # set bit 0
    return ones, lowest, bit3, with_bit0
`,
    call: `bit_tricks(44)`,
    viz: [{ kind: "bits", v: "n" }, { kind: "bits", v: "x" }],
    triggers: [
      ["every element appears twice except one", "XOR everything"],
      ["count 1 bits", "n & (n - 1) loop"],
      ["missing number 0..n", "XOR indices and values (or sum formula)"],
      ["add without + / -", "XOR = sum without carry, AND << 1 = carry"],
      ["reverse bits", "shift result left, take n & 1, shift n right"],
    ],
    tips: ["a ^ a = 0 and a ^ 0 = a — order doesn't matter.", "In Python ints are unbounded: mask with 0xFFFFFFFF to simulate 32 bits."],
    traps: ["Negative numbers in Python have infinite leading 1s — always mask.", "Operator precedence: write (n >> i) & 1 with parentheses."],
    complexity: "O(number of bits) — 32 for fixed-width ints, so effectively O(1).",
  },
  {
    id: "two-pointers",
    name: "Two Pointers",
    world: "twoptr",
    source: "both",
    core: "One pointer at each end, move them toward each other; each step safely discards one option.",
    template: `def pair_sum_sorted(arr, target):
    left, right = 0, len(arr) - 1
    while left < right:
        s = arr[left] + arr[right]
        if s == target:
            return [left, right]
        if s < target:          # need bigger → move left up
            left += 1
        else:                   # need smaller → move right down
            right -= 1
    return []
`,
    call: `pair_sum_sorted([1, 3, 4, 6, 8, 11], 10)`,
    variations: [
      { name: "A — Opposite-end pointers", when: "sorted array / pair problems, two ends, palindromes" },
      { name: "B — Slow / fast (same direction)", when: "modify an array in place — remove duplicates, keep valid items", code: `def remove_dups(nums):
    slow = 0                            # end of the "kept" part
    for fast in range(1, len(nums)):    # scans everything
        if nums[fast] != nums[slow]:    # keep_condition
            slow += 1
            nums[slow] = nums[fast]
    return slow + 1                     # length of the kept part
`, call: `remove_dups([0, 0, 1, 1, 1, 2, 2, 3, 3, 4])` },
    ],
    triggers: [
      ["sorted array + find a pair", "opposite ends"],
      ["two lines / container / max area", "move the shorter side"],
      ["palindrome check", "compare ends, move inward"],
      ["3Sum", "sort + fix one + two pointers"],
      ["in-place remove / compact", "slow / fast"],
    ],
    tips: ["Each move discards a whole row/column of pairs — that's why it's O(n).", "For 3Sum skip duplicates for both the fixed element and after a match."],
    traps: ["while left <= right vs < — pairs need two distinct indices, so use <.", "Forgetting to move a pointer after a match → infinite loop."],
    complexity: "Each pointer moves at most n times → O(n) time, O(1) space (+ sort O(n log n) if needed).",
  },
  {
    id: "sliding-window",
    name: "Sliding Window",
    world: "window",
    source: "both",
    core: "Keep a window [left, right]; grow it with right, shrink it from left when it breaks the rule.",
    template: `def longest_no_repeat(s):
    seen = {}
    left = 0
    best = 0
    for right in range(len(s)):
        seen[s[right]] = seen.get(s[right], 0) + 1     # add s[right]
        while seen[s[right]] > 1:                       # window invalid
            seen[s[left]] -= 1                          # remove s[left]
            left += 1
        best = max(best, right - left + 1)
    return best
`,
    call: `longest_no_repeat("abcabcbb")`,
    viz: [{ kind: "array", v: "s", ptr: ["left", "right"], win: ["left", "right"] }],
    variations: [
      { name: "A — Fixed-size window", when: '"every subarray / substring of size k"', code: `def best_window(nums, k):
    window = sum(nums[:k])                      # first window
    best = window
    for right in range(k, len(nums)):
        window += nums[right] - nums[right - k] # add entering, drop leaving
        best = max(best, window)
    return best
`, call: `best_window([1, 12, -5, -6, 50, 3], 4)` },
      { name: "B — Variable-size window", when: '"longest / shortest" substring that must satisfy a condition' },
    ],
    triggers: [
      ["Fixed length K", "Sliding Window (fixed)"],
      ["longest substring with no repeats / at most k changes", "variable window, shrink while invalid"],
      ["shortest subarray with sum ≥ target (positives)", "variable window, shrink while valid"],
      ["permutation / anagram in string", "fixed window of len(p) + counts"],
    ],
    tips: ["Window length = right - left + 1.", "Longest → update after shrinking; shortest → update while shrinking."],
    traps: ["Only works when expanding/shrinking is monotonic — negatives break sum windows (use prefix sums).", "Using if instead of while to shrink leaves the window invalid."],
    complexity: "Each index enters and leaves once → O(n) time; window map O(k) or O(alphabet).",
  },
  {
    id: "stack",
    name: "Stack",
    world: "stack",
    source: "both",
    core: "The most recent item is the first one handled (last in, first out).",
    template: `def is_valid(s):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for ch in s:
        if ch not in pairs:                 # opening
            stack.append(ch)
        else:
            if not stack or stack[-1] != pairs[ch]:
                return False
            stack.pop()
    return not stack                        # nothing left unmatched
`,
    call: `is_valid("([{}])")`,
    variations: [
      { name: "Monotonic stack", when: '"next greater / warmer", spans, fleets', code: `def next_greater(nums):
    res = [-1] * len(nums)
    stack = []                              # indices, values decreasing
    for i, x in enumerate(nums):
        while stack and nums[stack[-1]] < x:
            j = stack.pop()
            res[j] = x                      # x is j's next greater
        stack.append(i)
    return res
`, call: `next_greater([2, 1, 2, 4, 3])` },
      { name: "Evaluate expressions", when: "Reverse Polish Notation: push numbers, pop two on an operator" },
      { name: "Min-stack", when: "keep a parallel stack of 'min so far'" },
    ],
    triggers: [
      ["matching brackets / tags", "push opening, pop on closing"],
      ['"next greater / warmer day"', "monotonic decreasing stack of indices"],
      ["evaluate postfix", "operand stack"],
      ["getMin in O(1)", "second stack of minimums"],
    ],
    tips: ["Store indices, not values, when you need distances.", "Each index is pushed and popped once → O(n) even with the inner while."],
    traps: ["Popping an empty stack → IndexError; check `if not stack` first.", "Return `not stack` at the end — leftovers mean unmatched openings."],
    complexity: "Each item pushed/popped once → O(n) time, O(n) space.",
  },
  {
    id: "binary-search",
    name: "Binary Search",
    world: "bsearch",
    source: "both",
    core: "On a sorted search space, check the middle and throw away the half that can't contain the answer.",
    template: `def search(nums, target):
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
    viz: [{ kind: "array", v: "nums", ptr: ["left", "mid", "right"], win: ["left", "right"] }],
    variations: [
      { name: "A — Exact match", when: "sorted array + find a target" },
      { name: "B — Lower bound (first index ≥ target)", when: '"first position", "insert position", "first occurrence"', code: `def lower_bound(nums, target):
    left, right = 0, len(nums)      # right = len(nums), not len - 1
    while left < right:             # <, not <=
        mid = (left + right) // 2
        if nums[mid] >= target:
            right = mid             # mid may be the answer → keep it
        else:
            left = mid + 1
    return left
`, call: `lower_bound([1, 2, 2, 2, 4, 6], 2)` },
      { name: "Search on the answer", when: '"minimum speed / capacity so that…" — binary search the answer range, test feasibility' },
      { name: "Rotated array", when: "one half is always sorted — check which, then decide" },
    ],
    triggers: [
      ["sorted + find target", "exact match"],
      ['"first / last occurrence", "insert position"', "lower bound (and upper bound)"],
      ['"minimum k such that condition"', "binary search on the answer"],
      ["rotated sorted array", "compare with nums[right] / nums[left]"],
      ["2D sorted matrix", "treat as one array: mid → (mid // cols, mid % cols)"],
    ],
    tips: ["Memory hook: 'mid may be the answer → keep it' (right = mid).", "bisect_left / bisect_right are built in."],
    traps: ["left = mid (instead of mid + 1) with left < right can loop forever.", "Mixing the <= template with the right = mid update."],
    complexity: "Halves each step → O(log n) time, O(1) space.",
  },
  {
    id: "linked-list",
    name: "Linked List",
    world: "llist",
    source: "both",
    core: "Walk node by node with pointers; save next before you change any link.",
    template: `def reverse(head):
    prev, curr = None, head
    while curr:
        next_node = curr.next       # 1. save before changing links
        curr.next = prev            # work with curr
        prev = curr                 # 2. move forward
        curr = next_node
    return prev
`,
    call: `to_list(reverse(build_list([1, 2, 3, 4])))`,
    variations: [
      { name: "Dummy head", when: "merge / remove / build a new list — avoids head special-cases" },
      { name: "Fast & slow (Floyd)", when: "middle node, cycle detection, nth from end", code: `def middle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow.val
`, call: `middle(build_list([1, 2, 3, 4, 5]))` },
      { name: "HashMap + doubly linked list", when: "LRU cache: O(1) get and move-to-front" },
    ],
    triggers: [
      ["reverse a list / part of a list", "prev / curr / next"],
      ["cycle, middle, nth from end", "fast & slow pointers"],
      ["merge sorted lists", "dummy head + tail pointer"],
      ["copy with random pointers", "old → new hashmap"],
      ["LRU cache", "dict + doubly linked list"],
    ],
    tips: ["Draw the 3 pointers before coding.", "`while fast and fast.next` — check both before jumping 2."],
    traps: ["Changing curr.next before saving it loses the rest of the list.", "Forgetting to cut the tail (tail.next = None) creates a cycle."],
    complexity: "One pass → O(n) time, O(1) extra space for pointer work.",
  },
  {
    id: "trees",
    name: "Trees (DFS / BFS / BST)",
    world: "trees",
    source: "tracker",
    core: "Solve for a node from the answers of its left and right subtrees (DFS), or level by level with a queue (BFS).",
    template: `def max_depth(root):
    if not root:                    # base case: empty tree
        return 0
    left = max_depth(root.left)     # trust recursion on children
    right = max_depth(root.right)
    return 1 + max(left, right)     # combine
`,
    call: `max_depth(build_tree([3, 9, 20, None, None, 15, 7]))`,
    variations: [
      { name: "BFS level order", when: '"level by level", "right side view"', code: `def levels(root):
    res = []
    q = deque([root] if root else [])
    while q:
        level = []
        for _ in range(len(q)):     # exactly one level
            node = q.popleft()
            level.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        res.append(level)
    return res
`, call: `levels(build_tree([3, 9, 20, None, None, 15, 7]))` },
      { name: "DFS with a carried value", when: '"good nodes", "validate BST" — pass max-so-far or (low, high) bounds down' },
      { name: "BST order", when: "in-order traversal of a BST is sorted; go left if smaller, right if bigger" },
      { name: "Global answer via helper", when: "diameter / balanced: return height, update an outer answer" },
    ],
    triggers: [
      ["depth / same / invert / subtree", "plain recursive DFS"],
      ['"level", "right side"', "BFS with for _ in range(len(q))"],
      ["BST search / LCA / kth smallest", "use the ordering (in-order = sorted)"],
      ["path through a node (diameter)", "helper returns height, updates a global"],
      ["build from preorder + inorder", "preorder[0] is root; split inorder at it"],
    ],
    tips: ["Always write the base case first: if not node: return …", "nonlocal lets an inner dfs update an outer answer."],
    traps: ["Validating a BST by comparing only with direct children is wrong — pass bounds.", "Recursion depth: a skewed tree of 10⁴ nodes can hit the recursion limit."],
    complexity: "Visit each node once → O(n) time; O(h) recursion stack (h = height) or O(w) queue width.",
  },
  {
    id: "heap",
    name: "Heap / Priority Queue",
    world: "heap",
    source: "tracker",
    core: "heapq keeps the smallest item at index 0; push/pop in O(log n). Negate values for a max-heap.",
    template: `def k_largest(nums, k):
    heap = []
    for x in nums:
        heappush(heap, x)
        if len(heap) > k:       # keep only the k largest
            heappop(heap)       # drops the smallest
    return heap[0]              # kth largest
`,
    call: `k_largest([3, 2, 1, 5, 6, 4], 2)`,
    variations: [
      { name: "Max-heap by negation", when: '"largest first" (stones, tasks)', code: `def smash(stones):
    heap = [-s for s in stones]
    heapify(heap)
    while len(heap) > 1:
        a = -heappop(heap)
        b = -heappop(heap)
        if a != b:
            heappush(heap, -(a - b))
    return -heap[0] if heap else 0
`, call: `smash([2, 7, 4, 1, 8, 1])` },
      { name: "Tuples as keys", when: "(distance, point) or (time, tweet) — heap compares the first item" },
    ],
    triggers: [
      ['"kth largest / smallest"', "min-heap of size k"],
      ['"k closest / top k"', "heap of (key, item)"],
      ["repeatedly take the largest", "max-heap via negation"],
      ["merge k sorted streams / feeds", "heap of heads"],
    ],
    tips: ["heapify(list) is O(n).", "A size-k heap gives O(n log k), better than sorting when k ≪ n."],
    traps: ["heap[0] is the smallest — not sorted beyond that.", "Forgetting to negate back when popping from a max-heap."],
    complexity: "push/pop O(log n); top-k scan O(n log k) time, O(k) space.",
  },
  {
    id: "intervals",
    name: "Intervals (Sort + Greedy)",
    world: "intervals",
    source: "both",
    core: "Sort by start, then walk once comparing each interval with the last one kept.",
    template: `def merge(intervals):
    intervals.sort()                        # by start
    out = [intervals[0]]
    for start, end in intervals[1:]:
        if start <= out[-1][1]:             # overlaps the last kept interval
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])
    return out
`,
    call: `merge([[1, 3], [2, 6], [8, 10], [15, 18]])`,
    variations: [
      { name: "A — Merge overlapping intervals", when: '"merge / insert intervals"' },
      { name: "B — Count maximum overlap", when: '"minimum platforms / meeting rooms"', code: `def max_overlap(starts, ends):
    starts.sort()
    ends.sort()
    i, j = 1, 0
    count = best = 1
    while i < len(starts):
        if starts[i] < ends[j]:     # next event starts before one ends
            count += 1
            best = max(best, count)
            i += 1
        else:                       # one ends first → free a slot
            count -= 1
            j += 1
    return best
`, call: `max_overlap([0, 5, 15], [30, 10, 20])` },
      { name: "Remove fewest to avoid overlap", when: "sort by END, keep the one that ends first" },
    ],
    triggers: [
      ["merge overlapping ranges", "sort by start + merge"],
      ["insert a new interval", "left part / merge middle / right part"],
      ["can a person attend all meetings", "sort, check neighbours"],
      ["min rooms / platforms", "sorted starts & ends (or a min-heap of end times)"],
      ["min removals for no overlap", "sort by end, greedy keep"],
    ],
    tips: ["Unpack as `for start, end in intervals` for readability.", "Decide whether touching ([1,2],[2,3]) counts as overlap — read the problem."],
    traps: ["Forgetting to sort first.", "Overwriting end with `end` instead of `max(old_end, end)` breaks nested intervals."],
    complexity: "Sort O(n log n) + one pass O(n); output O(n).",
  },
  {
    id: "greedy",
    name: "Greedy",
    world: "greedy",
    source: "both",
    core: 'Keep the best "so far" value while scanning once, and make the locally best choice at each step.',
    template: `def max_profit(prices):
    best_so_far = prices[0]                 # lowest price seen so far
    answer = 0
    for x in prices[1:]:
        best_so_far = min(best_so_far, x)   # update the running best
        answer = max(answer, x - best_so_far)
    return answer
`,
    call: `max_profit([7, 1, 5, 3, 6, 4])`,
    variations: [
      { name: "A — One pass (track best so far)", when: '"buy low, sell high", top two, reach the farthest' },
      { name: "B — Sort by gain, pick top k", when: '"at most k operations"', code: `def top_k_gains(arr, k):
    gains = []
    for x in arr:
        best = int("".join(sorted(str(x), reverse=True)))
        g = best - x                # benefit of changing x
        if g > 0:
            gains.append(g)
    gains.sort(reverse=True)
    return sum(arr) + sum(gains[:k])
`, call: `top_k_gains([102, 90, 14], 2)` },
      { name: "Farthest reach", when: "jump games: track the farthest index reachable" },
      { name: "Running balance", when: "gas station / parenthesis ranges: reset when the balance breaks" },
    ],
    triggers: [
      ["buy once, sell once", "min so far + best diff"],
      ['"can you reach the end"', "track farthest reach"],
      ['"minimum jumps"', "BFS-like levels with current end / farthest"],
      ["partition so each letter is in one part", "last occurrence map"],
      ["groups of consecutive cards", "Counter + start from the smallest"],
    ],
    tips: ["Say why the greedy choice is safe (exchange argument) — interviewers ask.", "If greedy fails on a small counter-example, it's DP."],
    traps: ["Greedy on the biggest number ≠ greedy on the biggest gain (90 gains 0).", "Starting answers at 0 when all values can be negative."],
    complexity: "Usually one pass O(n) (plus a sort O(n log n) if needed).",
  },
  {
    id: "kadane",
    name: "Kadane's Algorithm",
    world: "greedy",
    source: "notebook",
    core: "At each element, either extend the current subarray or restart from here; keep the best sum seen.",
    template: `def max_subarray(nums):
    current_sum = nums[0]       # best sum ENDING at this index
    max_sum = nums[0]           # best sum found ANYWHERE so far
    for i in range(1, len(nums)):
        current_sum = max(nums[i], current_sum + nums[i])   # restart OR extend
        max_sum = max(max_sum, current_sum)                 # keep the best
    return max_sum
`,
    call: `max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4])`,
    variations: [{ name: "Max product", when: "track both max and min ending here (a negative flips them)" }],
    triggers: [
      ["Maximum sum, any length", "Kadane"],
      ["maximum product subarray", "Kadane with cur_max and cur_min"],
    ],
    tips: ["Why restart? A negative running sum only drags the next numbers down.", "OA trick table: max sum any length → Kadane; exact K → prefix + hashmap; fixed length → window."],
    traps: ["Rule: start both with nums[0], never 0 (non-empty subarray).", "For products, a zero resets both max and min."],
    complexity: "One pass → O(n) time, O(1) space.",
  },
  {
    id: "backtracking",
    name: "Backtracking",
    world: "backtrack",
    source: "tracker",
    core: "Build candidates one choice at a time: choose → explore (recurse) → un-choose.",
    template: `def subsets(nums):
    res = []
    path = []
    def dfs(i):
        if i == len(nums):          # every element decided
            res.append(path[:])     # copy!
            return
        path.append(nums[i])        # choose
        dfs(i + 1)                  # explore
        path.pop()                  # un-choose
        dfs(i + 1)                  # skip nums[i]
    dfs(0)
    return res
`,
    call: `subsets([1, 2, 3])`,
    viz: [{ kind: "stack", v: "path" }],
    variations: [
      { name: "Permutations", when: "use every element once in any order — track used[]" },
      { name: "Combination sum", when: "reuse allowed → recurse with i, not i + 1" },
      { name: "Skip duplicates", when: "sort, then `if j > i and nums[j] == nums[j-1]: continue`" },
      { name: "Grid search", when: "word search: mark visited, recurse 4 ways, unmark" },
    ],
    triggers: [
      ['"all subsets / combinations / permutations"', "backtracking"],
      ['"all ways to partition"', "try every cut point"],
      ["search a word in a grid", "DFS + mark/unmark"],
      ["input has duplicates, output must not", "sort + skip equal siblings"],
    ],
    tips: ["Append path[:] (a copy), not path.", "Draw the decision tree — its leaves are your answers."],
    traps: ["Forgetting to pop → path keeps growing across branches.", "Exponential by nature — that's expected (2ⁿ / n!)."],
    complexity: "Subsets O(n·2ⁿ), permutations O(n·n!); recursion depth O(n).",
  },
  {
    id: "tries",
    name: "Tries",
    world: "tries",
    source: "tracker",
    core: "A tree where each edge is a character; walking a word costs O(length), and shared prefixes share nodes.",
    template: `class TrieNode:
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
`,
    call: `run_ops(Trie, ["Trie", "insert", "insert", "search", "search"], [[], ["car"], ["cat"], ["cat"], ["ca"]])`,
    variations: [
      { name: "startsWith", when: "same walk, but return True at the end regardless of end flag" },
      { name: "Wildcard search", when: "'.' matches any char → DFS into every child" },
    ],
    triggers: [['"prefix", "autocomplete", "starts with"', "Trie"], ['"." wildcard word search', "Trie + DFS"]],
    tips: ["children as dict is simplest in Python.", "search = walk + end flag; startsWith = walk only."],
    traps: ["Returning True for a prefix that isn't a full word — check end."],
    complexity: "insert/search O(L) for word length L; space O(total characters).",
  },
  {
    id: "graphs",
    name: "Graphs (DFS / BFS / Topo / Union-Find)",
    world: "graphs",
    source: "tracker",
    core: "Model cells or nodes as a graph, then visit each node once with DFS/BFS while marking it visited.",
    template: `def count_islands(grid):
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
    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1" and (r, c) not in visit:
                dfs(r, c)
                count += 1
    return count
`,
    call: `count_islands([["1","1","0","0"],["1","0","0","1"],["0","0","1","1"]])`,
    variations: [
      { name: "Multi-source BFS", when: '"minutes until all rot", "distance to nearest gate" — start the queue with ALL sources' },
      { name: "Topological sort", when: "prerequisites / course order / cycle in a directed graph", code: `def topo(n, prereqs):
    adj = {i: [] for i in range(n)}
    indeg = [0] * n
    for a, b in prereqs:            # b → a
        adj[b].append(a)
        indeg[a] += 1
    q = deque([i for i in range(n) if indeg[i] == 0])
    order = []
    while q:
        node = q.popleft()
        order.append(node)
        for nei in adj[node]:
            indeg[nei] -= 1
            if indeg[nei] == 0:
                q.append(nei)
    return order if len(order) == n else []
`, call: `topo(4, [[1, 0], [2, 0], [3, 1], [3, 2]])` },
      { name: "Union-Find", when: "connected components, redundant edge, valid tree", code: `def components(n, edges):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]   # path compression
            x = parent[x]
        return x
    count = n
    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            count -= 1
    return count
`, call: `components(5, [[0, 1], [1, 2], [3, 4]])` },
      { name: "Reverse thinking", when: "Pacific/Atlantic, Surrounded Regions — start from the border instead" },
      { name: "Clone with a map", when: "old node → new node dict, DFS to copy neighbours" },
    ],
    triggers: [
      ["count islands / regions", "DFS/BFS flood fill"],
      ["minimum minutes / distance from many sources", "multi-source BFS"],
      ["course order / prerequisites", "topological sort (Kahn's BFS)"],
      ["components, extra edge, valid tree", "Union-Find"],
      ["cells that can reach the border", "DFS from the border inward"],
    ],
    tips: ["Mark visited when you PUSH (BFS) to avoid duplicates in the queue.", "A tree with n nodes has exactly n - 1 edges and no cycle."],
    traps: ["Forgetting the bounds check before indexing grid[r][c].", "Recursion depth on big grids — BFS is safer."],
    complexity: "Each cell/node and edge once → O(V + E) (grid: O(rows·cols)).",
  },
  {
    id: "adv-graphs",
    name: "Advanced Graphs (Dijkstra / Prim / Bellman-Ford)",
    world: "advgraphs",
    source: "tracker",
    core: "With weights, always expand the cheapest frontier next (heap), or relax every edge k times when hops are limited.",
    template: `def dijkstra(n, edges, src):
    adj = {i: [] for i in range(1, n + 1)}
    for u, v, w in edges:
        adj[u].append((v, w))
    dist = {}
    heap = [(0, src)]
    while heap:
        d, node = heappop(heap)
        if node in dist:            # already finalized with a smaller d
            continue
        dist[node] = d
        for nei, w in adj[node]:
            if nei not in dist:
                heappush(heap, (d + w, nei))
    return dist
`,
    call: `dijkstra(4, [[2, 1, 1], [2, 3, 1], [3, 4, 1]], 2)`,
    viz: [{ kind: "graph", v: "adj", visited: "dist", directed: true }],
    variations: [
      { name: "Prim's MST", when: '"connect all points with minimum cost" — heap of (cost, node), add the cheapest new node' },
      { name: "Bellman-Ford (k hops)", when: '"at most k stops" — relax all edges k + 1 times using a copy of the previous prices' },
    ],
    triggers: [
      ["shortest time from one source, positive weights", "Dijkstra"],
      ["connect all points, minimum total cost", "Prim (or Kruskal)"],
      ["cheapest price with at most k stops", "Bellman-Ford with k + 1 rounds"],
    ],
    tips: ["The heap stores (distance, node) so it orders by distance.", "In Bellman-Ford copy prices each round so one round = one more hop."],
    traps: ["Dijkstra fails with negative weights.", "Not skipping already-finalized nodes makes it slow."],
    complexity: "Dijkstra/Prim O(E log V); Bellman-Ford O(k·E).",
  },
  {
    id: "dp1",
    name: "Dynamic Programming (1-D)",
    world: "dp1",
    source: "both",
    core: "Define what dp[i] means, write the choice as a recurrence, fill from the base cases up.",
    template: `def rob(nums):
    n = len(nums)
    dp = [0] * (n + 1)          # 1. dp[i] = best using the first i houses
    dp[1] = nums[0]
    for i in range(2, n + 1):
        dp[i] = max(dp[i - 1], dp[i - 2] + nums[i - 1])   # 2. skip OR take
    return dp[n]
    # 3. only the last two values used → two variables = O(1) space
`,
    call: `rob([2, 7, 9, 3, 1])`,
    variations: [
      { name: "Fibonacci-style", when: "climbing stairs, decode ways — dp[i] from dp[i-1], dp[i-2]" },
      { name: "Unbounded choice", when: "coin change — dp[a] = min over coins of dp[a - c] + 1" },
      { name: "Subsequence", when: "LIS — dp[i] = 1 + max(dp[j]) for j < i with nums[j] < nums[i]" },
      { name: "Expand around center", when: "palindromic substrings — every index (and gap) is a center" },
      { name: "Subset-sum boolean", when: "partition equal subset — set of reachable sums" },
    ],
    triggers: [
      ['"how many ways" to reach n', "dp[i] = dp[i-1] + dp[i-2]"],
      ["adjacent items can't both be taken", "take/skip: max(dp[i-1], dp[i-2] + x)"],
      ['"fewest coins"', "dp over amounts, init with inf"],
      ["can the string be split into dictionary words", "dp[i] = any(dp[j] and s[j:i] in words)"],
      ["can the array split into two equal sums", "subset sum to total // 2"],
    ],
    tips: ["Say the 3 steps out loud: state, recurrence, base case.", "Top-down (memo) is fine in interviews; convert to bottom-up if asked."],
    traps: ["Off-by-one between dp index and nums index (dp[i] uses nums[i - 1]).", "Initialize min-DP with float('inf'), not 0."],
    complexity: "Usually O(n) states × O(1) or O(n) work each; space O(n) → O(1) with rolling variables.",
  },
  {
    id: "dp2",
    name: "Dynamic Programming (2-D)",
    world: "dp2",
    source: "tracker",
    core: "dp[i][j] depends on its top / left / diagonal neighbours — usually a grid walk or two strings compared.",
    template: `def lcs(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1           # match → diagonal + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]) # skip one char
    return dp[m][n]
`,
    call: `lcs("abcde", "ace")`,
    variations: [
      { name: "Grid paths", when: "unique paths — dp[r][c] = up + left" },
      { name: "Two strings", when: "LCS, edit distance, interleaving — dp over prefixes" },
      { name: "Knapsack-style", when: "coin change II, target sum — dp over (item, amount)" },
      { name: "State machine", when: "stock with cooldown — states hold / sold / rest" },
    ],
    triggers: [
      ["count paths in a grid", "dp[r][c] = dp[r-1][c] + dp[r][c-1]"],
      ["compare two strings", "dp[i][j] over prefixes"],
      ["number of ways to make an amount (order doesn't matter)", "coins in the outer loop"],
      ["buy/sell with cooldown", "state machine DP"],
    ],
    tips: ["Draw the table for a tiny input first.", "Use (m + 1) × (n + 1) with an empty-prefix row/column to avoid edge cases."],
    traps: ["[[0] * n] * m shares the same row — use a comprehension.", "Loop order matters in knapsack-style counting."],
    complexity: "O(m·n) time; O(m·n) space, often reducible to O(n).",
  },
  {
    id: "math",
    name: "Math & Geometry · Digit Manipulation",
    world: "math",
    source: "both",
    core: "Peel digits off a number with % 10 and // 10; walk matrices layer by layer; use number-theory shortcuts.",
    template: `def reverse_number(n):
    rev = 0
    while n > 0:
        digit = n % 10          # last digit
        rev = rev * 10 + digit  # use the digit
        n //= 10                # drop last digit
    return rev
`,
    call: `reverse_number(1234)`,
    variations: [
      { name: "Number theory", when: "prime check up to √n, GCD by Euclid, LCM = a·b // gcd" },
      { name: "Fast power", when: "pow(x, n) by squaring — O(log n)" },
      { name: "Matrix walks", when: "rotate (transpose + reverse rows), spiral (shrink 4 boundaries), set zeroes (use first row/col as markers)", code: `def rotate(matrix):
    n = len(matrix)
    for i in range(n):
        for j in range(i + 1, n):
            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]   # transpose
    for row in matrix:
        row.reverse()                                               # mirror
    return matrix
`, call: `rotate([[1, 2, 3], [4, 5, 6], [7, 8, 9]])` },
      { name: "Digit-by-digit arithmetic", when: "plus one, multiply strings — carry from the right" },
    ],
    triggers: [
      ["reverse / palindrome / sum of digits", "digit loop with % 10 and // 10"],
      ["prime check", "trial division up to √n"],
      ["power, large n", "binary exponentiation"],
      ["rotate / spiral matrix", "transpose + reverse / four boundaries"],
      ["add one / multiply big numbers as strings", "carry from the rightmost digit"],
    ],
    tips: ["Python ints never overflow, but interviewers may ask about 32-bit limits.", "Cycle detection (happy number) = set of seen values or fast/slow."],
    traps: ["Negative numbers aren't palindromes.", "Checking primes up to n instead of √n is O(n) — too slow."],
    complexity: "Digit loops O(log₁₀ n); prime check O(√n); GCD O(log min(a, b)); matrix walks O(rows·cols).",
  },
];

export const patternById = Object.fromEntries(PATTERNS.map((p) => [p.id, p]));
