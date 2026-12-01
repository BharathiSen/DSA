// Brute-force versions (same function name as the optimal solution) and input generators.
// `gen` is a Python call where {n} is replaced by the input size. Used by the Complexity Race
// and the Brute-vs-Optimal visualizer. Brute code uses explicit loops so the line counter shows its real cost.
export interface Race {
  brute?: string;
  gen?: string;
  sizes?: number[];
}

const pairs = (fn: string, args: string, body: string) => `def ${fn}(${args}):\n${body}`;

export const RACE: Record<string, Race> = {
  // ── World 0 ──
  "2164": {
    brute: `def sortEvenOdd(nums):
    n = len(nums)
    for i in range(n):
        for j in range(n - 2):
            if j % 2 == 0 and nums[j] > nums[j + 2]:
                nums[j], nums[j + 2] = nums[j + 2], nums[j]
            if j % 2 == 1 and nums[j] < nums[j + 2]:
                nums[j], nums[j + 2] = nums[j + 2], nums[j]
    return nums
`,
    gen: `sortEvenOdd(rand_list({n}, 1, 100))`,
  },
  // ── World 1 · Arrays & Hashing ──
  "x-counter": {
    brute: `def count_demo(nums):
    freq = {}
    for x in nums:
        c = 0
        for y in nums:
            if y == x:
                c += 1
        freq[x] = c
    top = sorted(freq.items(), key=lambda kv: -kv[1])[:2]
    missing = freq.get(5, 0)
    return freq, top, missing
`,
    gen: `count_demo(rand_list({n}, 1, 20))`,
  },
  "387": {
    brute: `def firstUniqChar(s):
    for i in range(len(s)):
        count = 0
        for j in range(len(s)):
            if s[j] == s[i]:
                count += 1
        if count == 1:
            return i
    return -1
`,
    gen: `firstUniqChar(rand_str({n}, "abcdefghij") + "z")`,
  },
  "x-fnrc": {
    brute: `def first_non_repeating(s):
    for ch in s:
        count = 0
        for other in s:
            if other == ch:
                count += 1
        if count == 1:
            return ch
    return None
`,
    gen: `first_non_repeating(rand_str({n}, "abcdefghij") + "z")`,
  },
  "x-regid": {
    brute: `import sys

def main():
    input = sys.stdin.readline
    n = int(input())
    ids = list(map(int, input().split()))
    for v in ids:
        c = 0
        for w in ids:
            if w == v:
                c += 1
        if c == 1:
            print(v)
            return
    print(-1)
`,
    gen: `run_stdin(main, str({n} + 1) + "\\n" + " ".join(map(str, rand_list({n}, 1, 30) + [999])) + "\\n")`,
  },
  "303": {
    brute: `class NumArray:
    def __init__(self, nums):
        self.nums = nums

    def sumRange(self, left, right):
        total = 0
        for i in range(left, right + 1):
            total += self.nums[i]
        return total
`,
    gen: `run_ops(NumArray, ["NumArray"] + ["sumRange"] * {n}, [[rand_list({n})]] + [[0, {n} - 1]] * {n})`,
  },
  "560": {
    brute: `def subarraySum(nums, k):
    count = 0
    for i in range(len(nums)):
        total = 0
        for j in range(i, len(nums)):
            total += nums[j]
            if total == k:
                count += 1
    return count
`,
    gen: `subarraySum(rand_list({n}, -5, 5), 3)`,
  },
  "974": {
    brute: `def subarraysDivByK(nums, k):
    count = 0
    for i in range(len(nums)):
        total = 0
        for j in range(i, len(nums)):
            total += nums[j]
            if total % k == 0:
                count += 1
    return count
`,
    gen: `subarraysDivByK(rand_list({n}, -10, 10), 5)`,
  },
  "525": {
    brute: `def findMaxLength(nums):
    best = 0
    for i in range(len(nums)):
        bal = 0
        for j in range(i, len(nums)):
            bal += 1 if nums[j] == 1 else -1
            if bal == 0:
                best = max(best, j - i + 1)
    return best
`,
    gen: `findMaxLength(rand_list({n}, 0, 1))`,
  },
  "325": {
    brute: `def maxSubArrayLen(nums, k):
    best = 0
    for i in range(len(nums)):
        total = 0
        for j in range(i, len(nums)):
            total += nums[j]
            if total == k:
                best = max(best, j - i + 1)
    return best
`,
    gen: `maxSubArrayLen(rand_list({n}, -5, 5), 3)`,
  },
  "217": {
    brute: pairs("containsDuplicate", "nums", `    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] == nums[j]:
                return True
    return False
`),
    gen: `containsDuplicate(list(range({n})))`,
  },
  "242": {
    brute: `def isAnagram(s, t):
    if len(s) != len(t):
        return False
    rest = list(t)
    for ch in s:
        found = False
        for i in range(len(rest)):
            if rest[i] == ch:
                rest.pop(i)
                found = True
                break
        if not found:
            return False
    return True
`,
    gen: `(lambda s: isAnagram(s, s[::-1]))(rand_str({n}, "abcdefghij"))`,
  },
  "1": {
    brute: pairs("twoSum", "nums, target", `    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []
`),
    gen: `twoSum(list(range({n})), 2 * {n} - 3)`,
  },
  "49": {
    brute: `def groupAnagrams(strs):
    groups = []
    for word in strs:
        placed = False
        for g in groups:
            if sorted(g[0]) == sorted(word):
                g.append(word)
                placed = True
                break
        if not placed:
            groups.append([word])
    return groups
`,
    gen: `groupAnagrams([rand_str(3, "abcdef", i) for i in range({n})])`,
  },
  "347": {
    brute: `def topKFrequent(nums, k):
    counts = []
    seen = set()
    for x in nums:
        if x in seen:
            continue
        seen.add(x)
        c = 0
        for y in nums:
            if y == x:
                c += 1
        counts.append((c, x))
    counts.sort(reverse=True)
    return [x for c, x in counts[:k]]
`,
    gen: `topKFrequent(rand_list({n}, 1, 30), 3)`,
  },
  "238": {
    brute: `def productExceptSelf(nums):
    n = len(nums)
    answer = []
    for i in range(n):
        prod = 1
        for j in range(n):
            if j != i:
                prod *= nums[j]
        answer.append(prod)
    return answer
`,
    gen: `productExceptSelf(rand_list({n}, 1, 3))`,
  },
  "36": {
    brute: `def isValidSudoku(board):
    for r in range(9):
        seen = set()
        for c in range(9):
            v = board[r][c]
            if v == ".":
                continue
            if v in seen:
                return False
            seen.add(v)
    for c in range(9):
        seen = set()
        for r in range(9):
            v = board[r][c]
            if v == ".":
                continue
            if v in seen:
                return False
            seen.add(v)
    for br in range(0, 9, 3):
        for bc in range(0, 9, 3):
            seen = set()
            for r in range(br, br + 3):
                for c in range(bc, bc + 3):
                    v = board[r][c]
                    if v == ".":
                        continue
                    if v in seen:
                        return False
                    seen.add(v)
    return True
`,
  },
  "271": { gen: `roundtrip([rand_str(5, "ab#", i) for i in range({n})])` },
  "128": {
    brute: `def longestConsecutive(nums):
    best = 0
    for x in nums:
        length = 1
        y = x
        while True:
            found = False
            for z in nums:
                if z == y + 1:
                    found = True
                    break
            if not found:
                break
            y += 1
            length += 1
        best = max(best, length)
    return best
`,
    gen: `longestConsecutive(rand_list({n}, 0, {n}))`,
  },
  // ── World 2 · Bits ──
  "136": {
    brute: `def singleNumber(nums):
    for x in nums:
        c = 0
        for y in nums:
            if y == x:
                c += 1
        if c == 1:
            return x
`,
    gen: `singleNumber(list(range({n})) + list(range({n})) + [-1])`,
  },
  "191": {
    brute: `def hammingWeight(n):
    count = 0
    for i in range(32):
        if (n >> i) & 1:
            count += 1
    return count
`,
  },
  "338": {
    brute: `def countBits(n):
    res = []
    for i in range(n + 1):
        c = 0
        x = i
        while x:
            c += x & 1
            x >>= 1
        res.append(c)
    return res
`,
    gen: `countBits({n})`,
  },
  "268": {
    brute: `def missingNumber(nums):
    for v in range(len(nums) + 1):
        found = False
        for x in nums:
            if x == v:
                found = True
                break
        if not found:
            return v
`,
    gen: `missingNumber(list(range({n})))`,
  },
  "190": {
    brute: `def reverseBits(n):
    bits = ""
    for i in range(32):
        bits = str((n >> i) & 1) + bits
    return int(bits[::-1], 2)
`,
  },
  "7": {
    brute: `def reverse(x):
    s = str(abs(x))[::-1]
    rev = int(s) * (-1 if x < 0 else 1)
    if rev < -2**31 or rev > 2**31 - 1:
        return 0
    return rev
`,
  },
  // ── World 3 · Two Pointers ──
  "344": {
    brute: `def reverseString(s):
    copy = []
    for i in range(len(s) - 1, -1, -1):
        copy.append(s[i])
    for i in range(len(s)):
        s[i] = copy[i]
`,
    gen: `inplace(reverseString, list(rand_str({n})))`,
  },
  "1470": { gen: `shuffle(list(range(2 * {n})), {n})` },
  "1768": { gen: `mergeAlternately(rand_str({n}), rand_str({n} // 2))` },
  "26": {
    brute: `def removeDuplicates(nums):
    i = 0
    while i < len(nums) - 1:
        if nums[i] == nums[i + 1]:
            for j in range(i + 1, len(nums) - 1):
                nums[j] = nums[j + 1]
            nums.pop()
        else:
            i += 1
    return len(nums)
`,
    gen: `removeDuplicates(sorted(rand_list({n}, 0, {n} // 3 + 1)))`,
  },
  "42": {
    brute: `def trap(height):
    water = 0
    for i in range(len(height)):
        left_max = 0
        for j in range(i + 1):
            left_max = max(left_max, height[j])
        right_max = 0
        for j in range(i, len(height)):
            right_max = max(right_max, height[j])
        water += min(left_max, right_max) - height[i]
    return water
`,
    gen: `trap(rand_list({n}, 0, 10))`,
  },
  "125": {
    brute: `def isPalindrome(s):
    cleaned = []
    for ch in s:
        if ch.isalnum():
            cleaned.append(ch.lower())
    rev = []
    for i in range(len(cleaned) - 1, -1, -1):
        rev.append(cleaned[i])
    return cleaned == rev
`,
    gen: `(lambda h: isPalindrome(h + h[::-1]))(rand_str({n} // 2, "ab ,"))`,
  },
  "167": {
    brute: pairs("twoSum", "numbers, target", `    for i in range(len(numbers)):
        for j in range(i + 1, len(numbers)):
            if numbers[i] + numbers[j] == target:
                return [i + 1, j + 1]
    return []
`),
    gen: `twoSum(list(range({n})), 2 * {n} - 3)`,
  },
  "15": {
    brute: `def threeSum(nums):
    res = set()
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            for k in range(j + 1, n):
                if nums[i] + nums[j] + nums[k] == 0:
                    res.add(tuple(sorted((nums[i], nums[j], nums[k]))))
    return [list(t) for t in res]
`,
    gen: `threeSum(rand_list({n}, -10, 10))`,
    sizes: [8, 16, 32, 64],
  },
  "11": {
    brute: pairs("maxArea", "height", `    best = 0
    for i in range(len(height)):
        for j in range(i + 1, len(height)):
            best = max(best, (j - i) * min(height[i], height[j]))
    return best
`),
    gen: `maxArea(rand_list({n}, 1, 50))`,
  },
  // ── World 4 · Sliding Window ──
  "643": {
    brute: `def findMaxAverage(nums, k):
    best = float("-inf")
    for i in range(len(nums) - k + 1):
        total = 0
        for j in range(i, i + k):
            total += nums[j]
        best = max(best, total)
    return best / k
`,
    gen: `findMaxAverage(rand_list({n}, -20, 20), max(1, {n} // 4))`,
  },
  "209": {
    brute: `def minSubArrayLen(target, nums):
    best = float("inf")
    for i in range(len(nums)):
        total = 0
        for j in range(i, len(nums)):
            total += nums[j]
            if total >= target:
                best = min(best, j - i + 1)
                break
    return 0 if best == float("inf") else best
`,
    gen: `minSubArrayLen(5 * {n}, rand_list({n}, 1, 20))`,
  },
  "121": {
    brute: pairs("maxProfit", "prices", `    best = 0
    for i in range(len(prices)):
        for j in range(i + 1, len(prices)):
            best = max(best, prices[j] - prices[i])
    return best
`),
    gen: `maxProfit(rand_list({n}, 1, 100))`,
  },
  "3": {
    brute: `def lengthOfLongestSubstring(s):
    best = 0
    for i in range(len(s)):
        seen = set()
        for j in range(i, len(s)):
            if s[j] in seen:
                break
            seen.add(s[j])
            best = max(best, j - i + 1)
    return best
`,
    gen: `lengthOfLongestSubstring(rand_str({n}))`,
  },
  "424": {
    brute: `def characterReplacement(s, k):
    best = 0
    for i in range(len(s)):
        count = {}
        max_freq = 0
        for j in range(i, len(s)):
            count[s[j]] = count.get(s[j], 0) + 1
            max_freq = max(max_freq, count[s[j]])
            if (j - i + 1) - max_freq <= k:
                best = max(best, j - i + 1)
    return best
`,
    gen: `characterReplacement(rand_str({n}, "AB"), 2)`,
  },
  "567": {
    brute: `def checkInclusion(s1, s2):
    k = len(s1)
    need = Counter(s1)
    for i in range(len(s2) - k + 1):
        window = {}
        for j in range(i, i + k):
            window[s2[j]] = window.get(s2[j], 0) + 1
        if window == need:
            return True
    return False
`,
    gen: `checkInclusion("z" + rand_str(max(1, {n} // 4), "abc", 99), rand_str({n}, "abc"))`,
  },
  // ── World 5 · Stack ──
  "20": {
    brute: `def isValid(s):
    while "()" in s or "[]" in s or "{}" in s:
        s = s.replace("()", "").replace("[]", "").replace("{}", "")
    return s == ""
`,
    gen: `isValid("(" * ({n} // 2) + ")" * ({n} // 2))`,
  },
  "155": {
    brute: `class MinStack:
    def __init__(self):
        self.stack = []

    def push(self, val):
        self.stack.append(val)

    def pop(self):
        self.stack.pop()

    def top(self):
        return self.stack[-1]

    def getMin(self):
        m = self.stack[0]
        for x in self.stack:
            m = min(m, x)
        return m
`,
    gen: `run_ops(MinStack, *push_min_ops({n}))`,
  },
  "150": { gen: `evalRPN(["1"] + [t for i in range({n}) for t in (str(i % 9 + 1), "+")])` },
  "739": {
    brute: `def dailyTemperatures(temps):
    res = [0] * len(temps)
    for i in range(len(temps)):
        for j in range(i + 1, len(temps)):
            if temps[j] > temps[i]:
                res[i] = j - i
                break
    return res
`,
    gen: `dailyTemperatures(list(range(100, 100 - {n}, -1)))`,
  },
  "22": {
    brute: `def generateParenthesis(n):
    res = []
    def gen(cur):
        if len(cur) == 2 * n:
            bal = 0
            for ch in cur:
                bal += 1 if ch == "(" else -1
                if bal < 0:
                    return
            if bal == 0:
                res.append(cur)
            return
        gen(cur + "(")
        gen(cur + ")")
    gen("")
    return res
`,
    gen: `generateParenthesis({n})`,
    sizes: [1, 2, 3, 4, 5],
  },
  "853": { gen: `carFleet(10 * {n}, list(range({n})), rand_list({n}, 1, 5))` },
  // ── World 6 · Binary Search ──
  "x-lb": {
    brute: `def lower_bound(nums, target):
    for i in range(len(nums)):
        if nums[i] >= target:
            return i
    return len(nums)
`,
    gen: `lower_bound(list(range({n})), {n} - 1)`,
    sizes: [16, 64, 256, 1024, 4096],
  },
  "34": {
    brute: `def searchRange(nums, target):
    first = last = -1
    for i in range(len(nums)):
        if nums[i] == target:
            if first == -1:
                first = i
            last = i
    return [first, last]
`,
    gen: `searchRange(sorted(rand_list({n}, 0, 10)), 7)`,
    sizes: [16, 64, 256, 1024, 4096],
  },
  "704": {
    brute: `def search(nums, target):
    for i in range(len(nums)):
        if nums[i] == target:
            return i
    return -1
`,
    gen: `search(list(range({n})), {n} - 1)`,
    sizes: [16, 64, 256, 1024, 4096],
  },
  "74": {
    brute: `def searchMatrix(matrix, target):
    for row in matrix:
        for v in row:
            if v == target:
                return True
    return False
`,
    gen: `searchMatrix([[r * 10 + c for c in range(10)] for r in range(max(1, {n} // 10))], -1)`,
    sizes: [20, 80, 320, 1280, 5120],
  },
  "875": {
    brute: `def minEatingSpeed(piles, h):
    k = 1
    while True:
        hours = 0
        for p in piles:
            hours += (p + k - 1) // k
        if hours <= h:
            return k
        k += 1
`,
    gen: `minEatingSpeed(rand_list({n}, 1, 3 * {n}), {n})`,
  },
  "153": {
    brute: `def findMin(nums):
    m = nums[0]
    for x in nums:
        if x < m:
            m = x
    return m
`,
    gen: `findMin(list(range({n} // 2, {n})) + list(range({n} // 2)))`,
    sizes: [16, 64, 256, 1024, 4096],
  },
  "33": {
    brute: `def search(nums, target):
    for i in range(len(nums)):
        if nums[i] == target:
            return i
    return -1
`,
    gen: `search(list(range({n} // 2, {n})) + list(range({n} // 2)), {n} // 2 - 1)`,
    sizes: [16, 64, 256, 1024, 4096],
  },
  "981": {
    brute: `class TimeMap:
    def __init__(self):
        self.store = {}

    def set(self, key, value, timestamp):
        if key not in self.store:
            self.store[key] = []
        self.store[key].append((timestamp, value))

    def get(self, key, timestamp):
        res = ""
        for t, v in self.store.get(key, []):
            if t <= timestamp:
                res = v
        return res
`,
    gen: `run_ops(TimeMap, *timemap_ops({n}))`,
  },
  // ── World 7 · Linked List ──
  "206": {
    brute: `def reverseList(head):
    vals = []
    cur = head
    while cur:
        vals.append(cur.val)
        cur = cur.next
    cur = head
    while cur:
        cur.val = vals.pop()
        cur = cur.next
    return head
`,
    gen: `to_list(reverseList(build_list(list(range({n})))))`,
  },
  "21": {
    brute: `def mergeTwoLists(list1, list2):
    vals = []
    for node in (list1, list2):
        while node:
            vals.append(node.val)
            node = node.next
    vals.sort()
    dummy = ListNode(0)
    cur = dummy
    for v in vals:
        cur.next = ListNode(v)
        cur = cur.next
    return dummy.next
`,
    gen: `to_list(mergeTwoLists(build_list(sorted(rand_list({n}))), build_list(sorted(rand_list({n}, seed=3)))))`,
  },
  "141": {
    brute: `def hasCycle(head):
    seen = set()
    cur = head
    while cur:
        if cur in seen:
            return True
        seen.add(cur)
        cur = cur.next
    return False
`,
    gen: `hasCycle(build_list(list(range({n})), {n} // 2))`,
  },
  "19": {
    brute: `def removeNthFromEnd(head, n):
    length = 0
    cur = head
    while cur:
        length += 1
        cur = cur.next
    dummy = ListNode(0, head)
    cur = dummy
    for _ in range(length - n):
        cur = cur.next
    cur.next = cur.next.next
    return dummy.next
`,
    gen: `to_list(removeNthFromEnd(build_list(list(range({n}))), 2))`,
  },
  "143": {
    brute: `def reorderList(head):
    nodes = []
    cur = head
    while cur:
        nodes.append(cur)
        cur = cur.next
    i, j = 0, len(nodes) - 1
    while i < j:
        nodes[i].next = nodes[j]
        i += 1
        if i == j:
            break
        nodes[j].next = nodes[i]
        j -= 1
    nodes[i].next = None
    return head
`,
    gen: `to_list(reorderList(build_list(list(range({n})))))`,
  },
  "2": { gen: `to_list(addTwoNumbers(build_list(rand_list({n}, 0, 9)), build_list(rand_list({n}, 0, 9, 5))))` },
  "138": { gen: `check_copy([[i, (i * 7) % {n}] for i in range({n})])` },
  "287": {
    brute: pairs("findDuplicate", "nums", `    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] == nums[j]:
                return nums[i]
`),
    gen: `findDuplicate(list(range(1, {n})) + [{n} - 1])`,
  },
  "146": {
    brute: `class LRUCache:
    def __init__(self, capacity):
        self.cap = capacity
        self.keys = []
        self.vals = {}

    def get(self, key):
        if key not in self.vals:
            return -1
        self.keys.remove(key)
        self.keys.append(key)
        return self.vals[key]

    def put(self, key, value):
        if key in self.vals:
            self.keys.remove(key)
        self.keys.append(key)
        self.vals[key] = value
        if len(self.keys) > self.cap:
            old = self.keys.pop(0)
            del self.vals[old]
`,
    gen: `run_ops(LRUCache, *lru_ops({n}))`,
  },
  // ── World 8 · Trees ──
  "226": { gen: `tree_to_list(invertTree(rand_tree({n})))` },
  "104": { gen: `maxDepth(rand_tree({n}))` },
  "100": { gen: `isSameTree(rand_tree({n}), rand_tree({n}))` },
  "572": { gen: `isSubtree(rand_tree({n}), rand_tree(3, seed=99))` },
  "543": {
    brute: `def diameterOfBinaryTree(root):
    def height(node):
        if not node:
            return 0
        return 1 + max(height(node.left), height(node.right))
    if not root:
        return 0
    through = height(root.left) + height(root.right)
    return max(through, diameterOfBinaryTree(root.left), diameterOfBinaryTree(root.right))
`,
    gen: `diameterOfBinaryTree(rand_tree({n}))`,
  },
  "110": {
    brute: `def isBalanced(root):
    def height(node):
        if not node:
            return 0
        return 1 + max(height(node.left), height(node.right))
    if not root:
        return True
    if abs(height(root.left) - height(root.right)) > 1:
        return False
    return isBalanced(root.left) and isBalanced(root.right)
`,
    gen: `isBalanced(build_tree(list(range({n}))))`,
  },
  "235": { gen: `lowestCommonAncestor(bst_from_sorted(list(range({n}))), 0, {n} - 1)`, sizes: [16, 64, 256, 1024] },
  "102": { gen: `levelOrder(rand_tree({n}))` },
  "199": { gen: `rightSideView(rand_tree({n}))` },
  "1448": { gen: `goodNodes(rand_tree({n}))` },
  "98": { gen: `isValidBST(bst_from_sorted(list(range({n}))))` },
  "230": {
    brute: `def kthSmallest(root, k):
    vals = []
    def inorder(node):
        if not node:
            return
        inorder(node.left)
        vals.append(node.val)
        inorder(node.right)
    inorder(root)
    return vals[k - 1]
`,
    gen: `kthSmallest(bst_from_sorted(list(range({n}))), 3)`,
  },
  "105": {
    brute: `def buildTree(preorder, inorder):
    if not preorder:
        return None
    root = TreeNode(preorder[0])
    mid = inorder.index(preorder[0])
    root.left = buildTree(preorder[1:mid + 1], inorder[:mid])
    root.right = buildTree(preorder[mid + 1:], inorder[mid + 1:])
    return root
`,
    gen: `tree_to_list(buildTree(*pre_in({n})))`,
  },
  // ── World 9 · Heap ──
  "703": {
    brute: `class KthLargest:
    def __init__(self, k, nums):
        self.k = k
        self.nums = nums[:]

    def add(self, val):
        self.nums.append(val)
        self.nums.sort()
        return self.nums[-self.k]
`,
    gen: `run_ops(KthLargest, ["KthLargest"] + ["add"] * {n}, [[3, [1, 2, 3]]] + [[x] for x in rand_list({n})])`,
  },
  "1046": {
    brute: `def lastStoneWeight(stones):
    stones = stones[:]
    while len(stones) > 1:
        stones.sort()
        a = stones.pop()
        b = stones.pop()
        if a != b:
            stones.append(a - b)
    return stones[0] if stones else 0
`,
    gen: `lastStoneWeight(rand_list({n}, 1, 100))`,
  },
  "215": {
    brute: `def findKthLargest(nums, k):
    nums = nums[:]
    for _ in range(k - 1):
        m = 0
        for i in range(len(nums)):
            if nums[i] > nums[m]:
                m = i
        nums.pop(m)
    best = nums[0]
    for x in nums:
        best = max(best, x)
    return best
`,
    gen: `findKthLargest(rand_list({n}), max(1, {n} // 2))`,
  },
  "973": {
    brute: `def kClosest(points, k):
    pts = sorted(points, key=lambda p: p[0] * p[0] + p[1] * p[1])
    return pts[:k]
`,
    gen: `kClosest([[x, y] for x, y in zip(rand_list({n}), rand_list({n}, seed=4))], 3)`,
  },
  "621": { gen: `leastInterval([chr(65 + x) for x in rand_list({n}, 0, 5)], 2)` },
  // ── World 10 · Intervals ──
  "x-plat": {
    brute: `def minimumPlatform(arr, dep):
    best = 0
    for i in range(len(arr)):
        count = 0
        for j in range(len(arr)):
            if arr[j] <= arr[i] <= dep[j]:
                count += 1
        best = max(best, count)
    return best
`,
    gen: `(lambda a: minimumPlatform(a, [x + 50 for x in a]))(sorted(rand_list({n}, 0, 1000)))`,
  },
  "56": {
    brute: `def merge(intervals):
    res = [list(iv) for iv in intervals]
    changed = True
    while changed:
        changed = False
        for i in range(len(res)):
            for j in range(i + 1, len(res)):
                a, b = res[i], res[j]
                if a[0] <= b[1] and b[0] <= a[1]:
                    res[i] = [min(a[0], b[0]), max(a[1], b[1])]
                    res.pop(j)
                    changed = True
                    break
            if changed:
                break
    return sorted(res)
`,
    gen: `merge([[s, s + 5] for s in rand_list({n}, 0, 3 * {n})])`,
    sizes: [8, 16, 32, 64],
  },
  "252": {
    brute: `def canAttendMeetings(intervals):
    for i in range(len(intervals)):
        for j in range(i + 1, len(intervals)):
            a, b = intervals[i], intervals[j]
            if a[0] < b[1] and b[0] < a[1]:
                return False
    return True
`,
    gen: `canAttendMeetings([[2 * i, 2 * i + 1] for i in range({n})])`,
  },
  "57": {
    brute: `def insert(intervals, newInterval):
    allv = sorted(intervals + [newInterval])
    out = [allv[0]]
    for s, e in allv[1:]:
        if s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out
`,
    gen: `insert([[3 * i, 3 * i + 1] for i in range({n})], [{n}, 2 * {n}])`,
  },
  "435": { gen: `eraseOverlapIntervals([[s, s + 4] for s in rand_list({n}, 0, 2 * {n})])` },
  "253": {
    brute: `def minMeetingRooms(intervals):
    best = 0
    for s, _ in intervals:
        count = 0
        for a, b in intervals:
            if a <= s < b:
                count += 1
        best = max(best, count)
    return best
`,
    gen: `minMeetingRooms([[s, s + 10] for s in rand_list({n}, 0, 3 * {n})])`,
  },
  // ── World 11 · Greedy ──
  "x-2nd": {
    brute: `def getSecondLargest(arr):
    first = -1
    for x in arr:
        first = max(first, x)
    second = -1
    for x in arr:
        if x != first:
            second = max(second, x)
    return second
`,
    gen: `getSecondLargest(rand_list({n}, 1, 1000))`,
  },
  "x-kdig": { gen: `maxSum(rand_list({n}, 10, 999), {n} // 2)` },
  "53": {
    brute: `def maxSubArray(nums):
    best = nums[0]
    for i in range(len(nums)):
        total = 0
        for j in range(i, len(nums)):
            total += nums[j]
            best = max(best, total)
    return best
`,
    gen: `maxSubArray(rand_list({n}, -10, 10))`,
  },
  "55": {
    brute: `def canJump(nums):
    reach = [False] * len(nums)
    reach[0] = True
    for i in range(len(nums)):
        if not reach[i]:
            continue
        for j in range(i + 1, min(len(nums), i + nums[i] + 1)):
            reach[j] = True
    return reach[-1]
`,
    gen: `canJump(rand_list({n}, 1, {n}))`,
  },
  "45": {
    brute: `def jump(nums):
    n = len(nums)
    dp = [float("inf")] * n
    dp[0] = 0
    for i in range(n):
        for j in range(i + 1, min(n, i + nums[i] + 1)):
            dp[j] = min(dp[j], dp[i] + 1)
    return dp[-1]
`,
    gen: `jump(rand_list({n}, 1, 10))`,
  },
  "763": { gen: `partitionLabels(rand_str({n}, "abcdefghijklmnop"))` },
  "846": { gen: `isNStraightHand(list(range({n})), 4)` },
  "134": {
    brute: `def canCompleteCircuit(gas, cost):
    n = len(gas)
    for start in range(n):
        tank = 0
        ok = True
        for k in range(n):
            i = (start + k) % n
            tank += gas[i] - cost[i]
            if tank < 0:
                ok = False
                break
        if ok:
            return start
    return -1
`,
    gen: `canCompleteCircuit([1] * ({n} - 1) + [{n}], [2] * ({n} - 1) + [1])`,
  },
  "1899": { gen: `mergeTriplets([[x % 5, (x * 3) % 7, (x * 5) % 9] for x in range({n})], [4, 6, 8])` },
  "678": {
    brute: `def checkValidString(s):
    def ok(i, open_n):
        if open_n < 0:
            return False
        if i == len(s):
            return open_n == 0
        if s[i] == "(":
            return ok(i + 1, open_n + 1)
        if s[i] == ")":
            return ok(i + 1, open_n - 1)
        return ok(i + 1, open_n + 1) or ok(i + 1, open_n) or ok(i + 1, open_n - 1)
    return ok(0, 0)
`,
    gen: `checkValidString("*" * {n} + ")" * ({n} + 1))`,
    sizes: [2, 4, 6, 8, 10],
  },
  // ── World 12 · Backtracking (the search IS the brute force — race shows the explosion) ──
  "78": { gen: `subsets(list(range({n})))`, sizes: [2, 4, 6, 8, 10] },
  "46": { gen: `permute(list(range({n})))`, sizes: [2, 3, 4, 5, 6] },
  "39": { gen: `combinationSum([2, 3, 5, 7], {n})`, sizes: [5, 10, 15, 20, 25] },
  "17": { gen: `letterCombinations("23456789"[:{n}])`, sizes: [1, 2, 3, 4, 5] },
  "90": { gen: `subsetsWithDup([1, 2, 2, 3, 3, 3, 4, 4][:{n}])`, sizes: [2, 4, 6, 8] },
  "40": { gen: `combinationSum2(rand_list(20, 1, 9), {n})`, sizes: [5, 10, 15, 20] },
  "79": { gen: `exist([["A"] * {n} for _ in range({n})], "A" * {n} + "B")`, sizes: [2, 3, 4] },
  "131": { gen: `partition("a" * {n})`, sizes: [2, 4, 6, 8, 10] },
  // ── World 13 · Tries ──
  "208": { gen: `run_ops(Trie, *trie_ops({n}))` },
  "211": { gen: `run_ops(WordDictionary, *trie_ops({n}, "WordDictionary", "addWord"))` },
  // ── World 14 · Graphs ──
  "200": { gen: `numIslands(rand_grid({n}))` },
  "695": { gen: `maxAreaOfIsland(rand_grid({n}, ints=True))` },
  "133": { gen: `check_clone([[((i + 1) % {n}) + 1, ((i + {n} - 1) % {n}) + 1] for i in range({n})])` },
  "994": { gen: `orangesRotting(rand_oranges({n}))` },
  "286": { gen: `inplace(wallsAndGates, rand_rooms({n}))` },
  "130": { gen: `inplace(solve, rand_grid({n}, chars=("O", "X")))` },
  "417": { gen: `pacificAtlantic(rand_heights({n}))` },
  "323": { gen: `countComponents({n}, [[i, i + 1] for i in range(0, {n} - 1, 2)])` },
  "261": { gen: `validTree({n}, [[i, i + 1] for i in range({n} - 1)])` },
  "207": { gen: `canFinish({n}, [[i + 1, i] for i in range({n} - 1)])` },
  "210": { gen: `findOrder({n}, [[i + 1, i] for i in range({n} - 1)])` },
  "684": { gen: `findRedundantConnection([[i, i + 1] for i in range(1, {n})] + [[1, {n}]])` },
  // ── World 15 · Advanced Graphs ──
  "743": { gen: `networkDelayTime(rand_weighted({n}), {n}, 1)` },
  "1584": { gen: `minCostConnectPoints([[x, y] for x, y in zip(rand_list({n}, 0, 100), rand_list({n}, 0, 100, 5))])`, sizes: [8, 16, 32, 64] },
  "787": { gen: `findCheapestPrice({n}, rand_flights({n}), 0, {n} - 1, 3)` },
  // ── World 16 · 1-D DP ──
  "70": {
    brute: `def climbStairs(n):
    if n <= 2:
        return n
    return climbStairs(n - 1) + climbStairs(n - 2)
`,
    gen: `climbStairs({n})`,
    sizes: [5, 10, 15, 20],
  },
  "198": {
    brute: `def rob(nums):
    def best(i):
        if i < 0:
            return 0
        return max(best(i - 1), best(i - 2) + nums[i])
    return best(len(nums) - 1)
`,
    gen: `rob(rand_list({n}, 1, 50))`,
    sizes: [5, 10, 15, 20],
  },
  "322": {
    brute: `def coinChange(coins, amount):
    def best(a):
        if a == 0:
            return 0
        res = float("inf")
        for c in coins:
            if c <= a:
                res = min(res, best(a - c) + 1)
        return res
    r = best(amount)
    return r if r != float("inf") else -1
`,
    gen: `coinChange([1, 3, 4], {n})`,
    sizes: [4, 8, 12, 16, 20],
  },
  "152": {
    brute: `def maxProduct(nums):
    best = nums[0]
    for i in range(len(nums)):
        prod = 1
        for j in range(i, len(nums)):
            prod *= nums[j]
            best = max(best, prod)
    return best
`,
    gen: `maxProduct(rand_list({n}, -3, 3))`,
  },
  "746": {
    brute: `def minCostClimbingStairs(cost):
    def best(i):
        if i >= len(cost):
            return 0
        return cost[i] + min(best(i + 1), best(i + 2))
    return min(best(0), best(1))
`,
    gen: `minCostClimbingStairs(rand_list({n}, 1, 20))`,
    sizes: [5, 10, 15, 20],
  },
  "213": {
    brute: `def rob(nums):
    def line(arr):
        def best(i):
            if i < 0:
                return 0
            return max(best(i - 1), best(i - 2) + arr[i])
        return best(len(arr) - 1)
    if len(nums) == 1:
        return nums[0]
    return max(line(nums[1:]), line(nums[:-1]))
`,
    gen: `rob(rand_list({n}, 1, 50))`,
    sizes: [5, 10, 15, 20],
  },
  "300": {
    brute: `def lengthOfLIS(nums):
    def best(i, prev):
        if i == len(nums):
            return 0
        skip = best(i + 1, prev)
        take = 0
        if prev is None or nums[i] > prev:
            take = 1 + best(i + 1, nums[i])
        return max(skip, take)
    return best(0, None)
`,
    gen: `lengthOfLIS(rand_list({n}, 0, 100))`,
    sizes: [4, 8, 12, 16],
  },
  "139": {
    brute: `def wordBreak(s, wordDict):
    words = set(wordDict)
    def can(i):
        if i == len(s):
            return True
        for j in range(i + 1, len(s) + 1):
            if s[i:j] in words and can(j):
                return True
        return False
    return can(0)
`,
    gen: `wordBreak("a" * {n} + "b", ["a", "aa", "aaa"])`,
    sizes: [4, 8, 12, 16],
  },
  "5": {
    brute: `def longestPalindrome(s):
    best = ""
    for i in range(len(s)):
        for j in range(i, len(s)):
            sub = s[i:j + 1]
            if sub == sub[::-1] and len(sub) > len(best):
                best = sub
    return best
`,
    gen: `longestPalindrome(rand_str({n}, "ab"))`,
  },
  "647": {
    brute: `def countSubstrings(s):
    count = 0
    for i in range(len(s)):
        for j in range(i, len(s)):
            l, r = i, j
            ok = True
            while l < r:
                if s[l] != s[r]:
                    ok = False
                    break
                l += 1
                r -= 1
            if ok:
                count += 1
    return count
`,
    gen: `countSubstrings(rand_str({n}, "ab"))`,
    sizes: [8, 16, 32, 64],
  },
  "91": {
    brute: `def numDecodings(s):
    def ways(i):
        if i == len(s):
            return 1
        if s[i] == "0":
            return 0
        res = ways(i + 1)
        if i + 1 < len(s) and 10 <= int(s[i:i + 2]) <= 26:
            res += ways(i + 2)
        return res
    return ways(0)
`,
    gen: `numDecodings("1" * {n})`,
    sizes: [5, 10, 15, 20],
  },
  "416": {
    brute: `def canPartition(nums):
    total = sum(nums)
    if total % 2:
        return False
    target = total // 2
    def can(i, remain):
        if remain == 0:
            return True
        if i == len(nums) or remain < 0:
            return False
        return can(i + 1, remain - nums[i]) or can(i + 1, remain)
    return can(0, target)
`,
    gen: `canPartition([2] * {n} + [1, 3])`,
    sizes: [4, 8, 12, 16],
  },
  // ── World 17 · 2-D DP ──
  "62": {
    brute: `def uniquePaths(m, n):
    def paths(r, c):
        if r == m - 1 or c == n - 1:
            return 1
        return paths(r + 1, c) + paths(r, c + 1)
    return paths(0, 0)
`,
    gen: `uniquePaths({n}, {n})`,
    sizes: [2, 4, 6, 8, 10],
  },
  "1143": {
    brute: `def longestCommonSubsequence(text1, text2):
    def lcs(i, j):
        if i == len(text1) or j == len(text2):
            return 0
        if text1[i] == text2[j]:
            return 1 + lcs(i + 1, j + 1)
        return max(lcs(i + 1, j), lcs(i, j + 1))
    return lcs(0, 0)
`,
    gen: `longestCommonSubsequence(rand_str({n}, "abc"), rand_str({n}, "def", 5))`,
    sizes: [2, 4, 6, 8],
  },
  "518": {
    brute: `def change(amount, coins):
    def ways(i, a):
        if a == 0:
            return 1
        if i == len(coins) or a < 0:
            return 0
        return ways(i, a - coins[i]) + ways(i + 1, a)
    return ways(0, amount)
`,
    gen: `change({n}, [1, 2, 5])`,
    sizes: [5, 10, 20, 40],
  },
  "494": {
    brute: `def findTargetSumWays(nums, target):
    def ways(i, total):
        if i == len(nums):
            return 1 if total == target else 0
        return ways(i + 1, total + nums[i]) + ways(i + 1, total - nums[i])
    return ways(0, 0)
`,
    gen: `findTargetSumWays([1] * {n}, 2)`,
    sizes: [4, 8, 12, 14],
  },
  "309": {
    brute: `def maxProfit(prices):
    def best(i, holding):
        if i >= len(prices):
            return 0
        skip = best(i + 1, holding)
        if holding:
            act = prices[i] + best(i + 2, False)
        else:
            act = -prices[i] + best(i + 1, True)
        return max(skip, act)
    return best(0, False)
`,
    gen: `maxProfit(rand_list({n}, 1, 20))`,
    sizes: [4, 8, 12, 16],
  },
  "97": {
    brute: `def isInterleave(s1, s2, s3):
    if len(s1) + len(s2) != len(s3):
        return False
    def can(i, j):
        if i == len(s1) and j == len(s2):
            return True
        k = i + j
        if i < len(s1) and s1[i] == s3[k] and can(i + 1, j):
            return True
        if j < len(s2) and s2[j] == s3[k] and can(i, j + 1):
            return True
        return False
    return can(0, 0)
`,
    gen: `isInterleave("a" * {n}, "a" * {n}, "a" * (2 * {n} - 1) + "b")`,
    sizes: [2, 4, 6, 8],
  },
  "72": {
    brute: `def minDistance(word1, word2):
    def d(i, j):
        if i == len(word1):
            return len(word2) - j
        if j == len(word2):
            return len(word1) - i
        if word1[i] == word2[j]:
            return d(i + 1, j + 1)
        return 1 + min(d(i + 1, j), d(i, j + 1), d(i + 1, j + 1))
    return d(0, 0)
`,
    gen: `minDistance(rand_str({n}, "abc"), rand_str({n}, "def", 5))`,
    sizes: [2, 3, 4, 5, 6],
  },
  // ── World 18 · Math & Geometry ──
  "x-fact": {
    brute: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)
`,
    gen: `factorial({n})`,
  },
  "9": {
    brute: `def isPalindrome(x):
    s = str(x)
    return s == s[::-1]
`,
  },
  "x-prime": {
    brute: `def isPrime(n):
    if n < 2:
        return False
    for i in range(2, n):
        if n % i == 0:
            return False
    return True
`,
    gen: `isPrime(prime_near({n} * 40))`,
  },
  "x-gcd": {
    brute: `def gcd_lcm(a, b):
    g = 1
    for d in range(1, min(a, b) + 1):
        if a % d == 0 and b % d == 0:
            g = d
    return g, a * b // g
`,
    gen: `gcd_lcm({n} * 12, {n} * 18)`,
  },
  "x-pow": {
    brute: `def power(x, n):
    result = 1
    for _ in range(n):
        result *= x
    return result
`,
    gen: `power(3, {n})`,
  },
  "x-fib": {
    brute: `def fibonacci(n):
    def fib(k):
        if k < 2:
            return k
        return fib(k - 1) + fib(k - 2)
    return [fib(i) for i in range(n)]
`,
    gen: `fibonacci({n})`,
    sizes: [5, 10, 15, 18],
  },
  "66": { gen: `plusOne([9] * {n})` },
  "48": {
    brute: `def rotate(matrix):
    n = len(matrix)
    copy = [row[:] for row in matrix]
    for i in range(n):
        for j in range(n):
            matrix[j][n - 1 - i] = copy[i][j]
`,
    gen: `inplace(rotate, [[r * {n} + c for c in range({n})] for r in range({n})])`,
    sizes: [2, 4, 8, 16],
  },
  "54": { gen: `spiralOrder([[r * {n} + c for c in range({n})] for r in range({n})])`, sizes: [2, 4, 8, 16] },
  "73": { gen: `inplace(setZeroes, [[0 if (r * 7 + c) % 11 == 0 else 1 for c in range({n})] for r in range({n})])`, sizes: [2, 4, 8, 16] },
  "50": {
    brute: `def myPow(x, n):
    if n < 0:
        x, n = 1 / x, -n
    result = 1.0
    for _ in range(n):
        result *= x
    return result
`,
    gen: `myPow(1.0001, {n})`,
    sizes: [16, 64, 256, 1024, 4096],
  },
  "43": { gen: `multiply("9" * {n}, "8" * {n})`, sizes: [4, 8, 16, 32] },
};

export const DEFAULT_SIZES = [8, 16, 32, 64, 128];
