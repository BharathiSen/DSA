import type { Problem } from "../types";

export const W07_W11: Problem[] = [
  // ───────────── World 7 · Linked List ─────────────
  {
    id: "206", order: 56, lc: 206, title: "Reverse Linked List", world: "llist", pattern: "linked-list", diff: "Easy", pre: true,
    summary: "Reverse a singly linked list and return the new head.",
    example: "1 → 2 → 3 → None  ⇒  3 → 2 → 1 → None",
    approaches: [
      ["Brute", "copy values into a list, write them back reversed", "O(n)", "O(n)", "extra list"],
      ["Recursive", "reverse the rest, then hook head behind it", "O(n)", "O(n) stack", "recursion depth"],
      ["Optimal ✔", "three pointers: prev, curr, nxt", "O(n)", "O(1)", "—"],
    ],
    code: `def reverseList(head):
    prev, curr = None, head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev
`,
    call: `to_list(reverseList(build_list([1, 2, 3, 4])))`,
    tests: [`to_list(reverseList(build_list([])))`, `to_list(reverseList(build_list([7])))`],
    whatIf: [
      { q: "What if we don't save next first?", find: "        nxt = curr.next\n        curr.next = prev\n        prev = curr\n        curr = nxt", repl: "        curr.next = prev\n        prev = curr\n        curr = curr.next", why: "After curr.next = prev, curr.next points BACKWARDS. You lose the rest of the list after the first node." },
      { q: "What if we return curr?", find: "    return prev", repl: "    return curr", why: "The loop ends when curr is None. The new head is prev." },
    ],
    tips: ["Memory hook: save → flip → move → move.", "Draw three boxes: prev, curr, nxt."],
    say: "Iterative three-pointer reversal: O(n) time, O(1) space.",
  },
  {
    id: "21", order: 57, lc: 21, title: "Merge Two Sorted Lists", world: "llist", pattern: "linked-list", diff: "Easy", pre: true,
    summary: "Merge two sorted linked lists into one sorted list by re-linking nodes.",
    example: "1→2→4 + 1→3→4  ⇒  1→1→2→3→4→4",
    approaches: [
      ["Copy", "collect all values, sort, rebuild", "O((n+m) log(n+m))", "O(n+m)", "ignores sortedness"],
      ["Optimal ✔", "dummy head + tail; attach the smaller node each step", "O(n+m)", "O(1)", "—"],
    ],
    code: `def mergeTwoLists(list1, list2):
    dummy = ListNode(0)
    tail = dummy
    while list1 and list2:
        if list1.val <= list2.val:
            tail.next = list1
            list1 = list1.next
        else:
            tail.next = list2
            list2 = list2.next
        tail = tail.next
    tail.next = list1 if list1 else list2
    return dummy.next
`,
    call: `to_list(mergeTwoLists(build_list([1, 2, 4]), build_list([1, 3, 4])))`,
    tests: [`to_list(mergeTwoLists(build_list([]), build_list([0])))`, `to_list(mergeTwoLists(build_list([5]), build_list([1, 2, 3])))`],
    whatIf: [
      { q: "What if we forget to attach the leftover?", find: "    tail.next = list1 if list1 else list2\n", repl: "", why: "When one list runs out, the rest of the other list is still sorted — but it's never linked in." },
      { q: "What if we forget to move tail?", find: "        tail = tail.next\n", repl: "", why: "tail stays at dummy, so each new node overwrites the previous one — only the last attached node survives." },
    ],
    tips: ["Dummy head removes the 'which list starts?' special case."],
  },
  {
    id: "141", order: 58, lc: 141, title: "Linked List Cycle", world: "llist", pattern: "linked-list", alt: "two-pointers", diff: "Easy",
    summary: "Return True if the linked list has a cycle.",
    example: "3→2→0→-4→(back to 2) → True",
    approaches: [
      ["HashSet", "store visited nodes", "O(n)", "O(n)", "extra space"],
      ["Floyd ✔", "slow moves 1, fast moves 2; they meet iff there's a cycle", "O(n)", "O(1)", "—"],
    ],
    code: `def hasCycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False
`,
    call: `hasCycle(build_list([3, 2, 0, -4], 1))`,
    tests: [`hasCycle(build_list([1, 2], 0))`, `hasCycle(build_list([1]))`, `hasCycle(build_list([1, 2, 3]))`],
    whatIf: [
      { q: "What if we only check fast (not fast.next)?", find: "while fast and fast.next:", repl: "while fast:", why: "On a list of even length fast.next is None → fast.next.next raises AttributeError." },
      { q: "What if we compare before moving?", find: "        slow = slow.next\n        fast = fast.next.next\n        if slow is fast:\n            return True", repl: "        if slow is fast:\n            return True\n        slow = slow.next\n        fast = fast.next.next", why: "At the start slow and fast are both head → always True." },
    ],
    tips: ["Compare nodes with `is` (identity), not values."],
  },
  {
    id: "19", order: 59, lc: 19, title: "Remove Nth Node From End of List", world: "llist", pattern: "linked-list", diff: "Medium",
    summary: "Remove the n-th node from the end in one pass.",
    example: "1→2→3→4→5, n = 2  ⇒  1→2→3→5",
    approaches: [
      ["Two pass", "count length, then walk to length − n", "O(n)", "O(1)", "two passes"],
      ["Optimal ✔", "move fast n ahead, then move both; slow stops before the target", "O(n)", "O(1)", "—"],
    ],
    code: `def removeNthFromEnd(head, n):
    dummy = ListNode(0, head)
    slow = fast = dummy
    for _ in range(n):
        fast = fast.next
    while fast.next:
        slow = slow.next
        fast = fast.next
    slow.next = slow.next.next
    return dummy.next
`,
    call: `to_list(removeNthFromEnd(build_list([1, 2, 3, 4, 5]), 2))`,
    tests: [`to_list(removeNthFromEnd(build_list([1]), 1))`, `to_list(removeNthFromEnd(build_list([1, 2]), 2))`],
    whatIf: [
      { q: "What if we start at head instead of a dummy?", find: "    slow = fast = dummy", repl: "    slow = fast = head", why: "Removing the FIRST node (n = length) needs a node before it. Without the dummy, fast walks off the end." },
      { q: "What if fast moves n + 1 times?", find: "for _ in range(n):", repl: "for _ in range(n + 1):", why: "With the `while fast.next` loop that removes the wrong node (one too early) or crashes." },
    ],
    tips: ["The gap between slow and fast is exactly n."],
  },
  {
    id: "143", order: 60, lc: 143, title: "Reorder List", world: "llist", pattern: "linked-list", diff: "Medium",
    summary: "Reorder L0→L1→…→Ln into L0→Ln→L1→Ln−1→… in place.",
    example: "1→2→3→4→5  ⇒  1→5→2→4→3",
    approaches: [["Optimal ✔", "find middle (slow/fast) → reverse second half → merge alternately", "O(n)", "O(1)", "—"]],
    code: `def reorderList(head):
    slow, fast = head, head.next
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    second = slow.next
    slow.next = None
    prev = None
    while second:
        nxt = second.next
        second.next = prev
        prev = second
        second = nxt
    first, second = head, prev
    while second:
        t1, t2 = first.next, second.next
        first.next = second
        second.next = t1
        first, second = t1, t2
    return head
`,
    call: `to_list(reorderList(build_list([1, 2, 3, 4, 5])))`,
    tests: [`to_list(reorderList(build_list([1, 2, 3, 4])))`, `to_list(reorderList(build_list([1])))`],
    whatIf: [
      { q: "What if we don't cut the list in half?", find: "    slow.next = None\n", repl: "", why: "The first half still points into the (now reversed) second half → a cycle. to_list keeps looping." },
    ],
    tips: ["Three classic sub-routines in one problem — great interview favourite."],
  },
  {
    id: "2", order: 61, lc: 2, title: "Add Two Numbers", world: "llist", pattern: "linked-list", alt: "math", diff: "Medium",
    summary: "Two numbers are stored as reversed digit lists. Return their sum as a reversed digit list.",
    example: "2→4→3 + 5→6→4 (342 + 465)  ⇒  7→0→8 (807)",
    approaches: [["Optimal ✔", "add digit by digit with a carry, dummy head", "O(max(n, m))", "O(1) extra", "—"]],
    code: `def addTwoNumbers(l1, l2):
    dummy = ListNode(0)
    cur = dummy
    carry = 0
    while l1 or l2 or carry:
        v1 = l1.val if l1 else 0
        v2 = l2.val if l2 else 0
        total = v1 + v2 + carry
        carry = total // 10
        cur.next = ListNode(total % 10)
        cur = cur.next
        l1 = l1.next if l1 else None
        l2 = l2.next if l2 else None
    return dummy.next
`,
    call: `to_list(addTwoNumbers(build_list([2, 4, 3]), build_list([5, 6, 4])))`,
    tests: [`to_list(addTwoNumbers(build_list([9, 9, 9, 9]), build_list([9, 9, 9])))`, `to_list(addTwoNumbers(build_list([0]), build_list([0])))`],
    whatIf: [
      { q: "What if the loop forgets 'or carry'?", find: "while l1 or l2 or carry:", repl: "while l1 or l2:", why: "999 + 1 needs an extra final digit for the last carry; it gets dropped." },
      { q: "What if we store total instead of total % 10?", find: "ListNode(total % 10)", repl: "ListNode(total)", why: "A node must hold ONE digit; 14 must become 4 with carry 1." },
    ],
    tips: ["Reversed order is a gift: the ones digit comes first, just like column addition."],
  },
  {
    id: "138", order: 62, lc: 138, title: "Copy List With Random Pointer", world: "llist", pattern: "linked-list", alt: "hash-lookup", diff: "Medium",
    summary: "Deep-copy a linked list where each node also has a random pointer (to any node or None).",
    example: "[[7,null],[13,0],[11,4],[10,2],[1,0]] → an identical but separate list",
    approaches: [["Hashmap ✔", "pass 1: old → new node; pass 2: wire next and random through the map", "O(n)", "O(n)", "—"]],
    setup: `class Node:
    def __init__(self, x, next=None, random=None):
        self.val = x
        self.next = next
        self.random = random

def build_random(pairs):
    nodes = [Node(v) for v, _ in pairs]
    for i, (_, r) in enumerate(pairs):
        if i + 1 < len(nodes):
            nodes[i].next = nodes[i + 1]
        nodes[i].random = nodes[r] if r is not None else None
    return nodes[0] if nodes else None

def dump_random(head):
    nodes, cur = [], head
    while cur:
        nodes.append(cur); cur = cur.next
    idx = {id(n): i for i, n in enumerate(nodes)}
    return [[n.val, idx[id(n.random)] if n.random else None] for n in nodes]

def check_copy(pairs):
    head = build_random(pairs)
    copy = copyRandomList(head)
    a, b = head, copy
    while a:
        if a is b:
            return "shared node!"
        a, b = a.next, b.next
    return dump_random(copy)
`,
    code: `def copyRandomList(head):
    old_to_new = {None: None}
    cur = head
    while cur:
        old_to_new[cur] = Node(cur.val)
        cur = cur.next
    cur = head
    while cur:
        copy = old_to_new[cur]
        copy.next = old_to_new[cur.next]
        copy.random = old_to_new[cur.random]
        cur = cur.next
    return old_to_new[head]
`,
    call: `check_copy([[7, None], [13, 0], [11, 4], [10, 2], [1, 0]])`,
    tests: [`check_copy([[1, 1], [2, 1]])`, `check_copy([])`],
    whatIf: [
      { q: "What if random points to the OLD node?", find: "copy.random = old_to_new[cur.random]", repl: "copy.random = cur.random", why: "The copy would point back into the original list — not a deep copy." },
      { q: "What if the map lacks None?", find: "old_to_new = {None: None}", repl: "old_to_new = {}", why: "The last node's next (and any None random) → KeyError." },
    ],
    tips: ["{None: None} saves two if-statements.", "O(1)-space trick exists (interleave copies), but the map version is what interviewers expect first."],
  },
  {
    id: "287", order: 63, lc: 287, title: "Find the Duplicate Number", world: "llist", pattern: "linked-list", alt: "two-pointers", diff: "Medium",
    summary: "n + 1 numbers in [1, n] with one repeated value. Find it without modifying the array, using O(1) space.",
    example: "[1, 3, 4, 2, 2] → 2 · [3, 1, 3, 4, 2] → 3",
    approaches: [
      ["Set", "seen-before check", "O(n)", "O(n)", "uses space"],
      ["Sort", "neighbours", "O(n log n)", "O(1)", "modifies array"],
      ["Floyd ✔", "treat i → nums[i] as a linked list; the duplicate is the cycle entrance", "O(n)", "O(1)", "—"],
    ],
    code: `def findDuplicate(nums):
    slow = fast = 0
    while True:
        slow = nums[slow]
        fast = nums[nums[fast]]
        if slow == fast:
            break
    slow2 = 0
    while slow != slow2:
        slow = nums[slow]
        slow2 = nums[slow2]
    return slow
`,
    call: `findDuplicate([1, 3, 4, 2, 2])`,
    tests: [`findDuplicate([3, 1, 3, 4, 2])`, `findDuplicate([3, 3, 3, 3, 3])`],
    viz: [{ kind: "array", v: "nums", ptr: ["slow", "fast", "slow2"] }],
    whatIf: [
      { q: "What if we return the meeting point directly?", find: "    slow2 = 0\n    while slow != slow2:\n        slow = nums[slow]\n        slow2 = nums[slow2]\n", repl: "", why: "Slow and fast meet somewhere INSIDE the cycle, not necessarily at its entrance (the duplicate)." },
    ],
    tips: ["Phase 1: find a meeting point. Phase 2: restart one pointer from 0; they meet at the entrance."],
  },
  {
    id: "146", order: 64, lc: 146, title: "LRU Cache", world: "llist", pattern: "linked-list", alt: "hash-lookup", diff: "Medium", boss: true,
    summary: "Design a cache with get and put in O(1); when full, evict the least recently used key.",
    example: "cap 2: put(1,1), put(2,2), get(1) → 1, put(3,3) evicts 2, get(2) → -1",
    approaches: [
      ["List", "list of keys ordered by use", "O(n)", "O(n)", "moving a key is O(n)"],
      ["Optimal ✔", "dict key → node + doubly linked list (LRU at left, MRU at right)", "O(1)", "O(cap)", "—"],
    ],
    code: `class Node:
    def __init__(self, key, val):
        self.key, self.val = key, val
        self.prev = self.next = None

class LRUCache:
    def __init__(self, capacity):
        self.cap = capacity
        self.cache = {}
        self.left, self.right = Node(0, 0), Node(0, 0)
        self.left.next, self.right.prev = self.right, self.left

    def remove(self, node):
        node.prev.next, node.next.prev = node.next, node.prev

    def insert(self, node):
        prev, nxt = self.right.prev, self.right
        prev.next = nxt.prev = node
        node.prev, node.next = prev, nxt

    def get(self, key):
        if key not in self.cache:
            return -1
        self.remove(self.cache[key])
        self.insert(self.cache[key])
        return self.cache[key].val

    def put(self, key, value):
        if key in self.cache:
            self.remove(self.cache[key])
        self.cache[key] = Node(key, value)
        self.insert(self.cache[key])
        if len(self.cache) > self.cap:
            lru = self.left.next
            self.remove(lru)
            del self.cache[lru.key]
`,
    call: `run_ops(LRUCache, ["LRUCache", "put", "put", "get", "put", "get", "put", "get", "get", "get"], [[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]])`,
    tests: [`run_ops(LRUCache, ["LRUCache", "put", "put", "get"], [[1], [2, 1], [2, 2], [2]])`],
    viz: [{ kind: "hide", v: ["prev", "nxt"] }],
    whatIf: [
      { q: "What if get doesn't move the node to the right?", find: "        self.remove(self.cache[key])\n        self.insert(self.cache[key])\n        return", repl: "        return", why: "A recently READ key stays 'old' and gets evicted next — that's LFU-ish, not LRU." },
      { q: "What if we forget to delete from the dict on eviction?", find: "            del self.cache[lru.key]\n", repl: "", why: "The dict keeps growing; len(cache) > cap is true forever and you evict on every put." },
    ],
    tips: ["Two sentinel nodes (left, right) remove all edge cases.", "Python shortcut: OrderedDict with move_to_end — mention it, but know the manual version."],
  },

  // ───────────── World 8 · Trees ─────────────
  {
    id: "226", order: 65, lc: 226, title: "Invert Binary Tree", world: "trees", pattern: "trees", diff: "Easy",
    summary: "Mirror a binary tree: swap every node's left and right children.",
    example: "[4,2,7,1,3,6,9] → [4,7,2,9,6,3,1]",
    approaches: [["DFS ✔", "swap children, recurse into both", "O(n)", "O(h)", "—"]],
    code: `def invertTree(root):
    if not root:
        return None
    root.left, root.right = root.right, root.left
    invertTree(root.left)
    invertTree(root.right)
    return root
`,
    call: `tree_to_list(invertTree(build_tree([4, 2, 7, 1, 3, 6, 9])))`,
    tests: [`tree_to_list(invertTree(build_tree([2, 1, 3])))`, `tree_to_list(invertTree(build_tree([])))`],
    whatIf: [
      { q: "What if we swap in two separate lines?", find: "    root.left, root.right = root.right, root.left", repl: "    root.left = root.right\n    root.right = root.left", why: "The first line loses the original left child; both sides become the right subtree." },
      { q: "What if we only recurse left?", find: "    invertTree(root.right)\n", repl: "", why: "Only half the tree gets mirrored at each level." },
    ],
    tips: ["Base case first: if not root: return None."],
  },
  {
    id: "104", order: 66, lc: 104, title: "Maximum Depth of Binary Tree", world: "trees", pattern: "trees", diff: "Easy",
    summary: "Return the number of nodes on the longest root-to-leaf path.",
    example: "[3,9,20,null,null,15,7] → 3",
    approaches: [
      ["DFS ✔", "1 + max(depth(left), depth(right))", "O(n)", "O(h)", "—"],
      ["BFS", "count levels", "O(n)", "O(w)", "—"],
    ],
    code: `def maxDepth(root):
    if not root:
        return 0
    left = maxDepth(root.left)
    right = maxDepth(root.right)
    return 1 + max(left, right)
`,
    call: `maxDepth(build_tree([3, 9, 20, None, None, 15, 7]))`,
    tests: [`maxDepth(build_tree([1, None, 2]))`, `maxDepth(build_tree([]))`],
    whatIf: [
      { q: "What if the base case returns 1?", find: "        return 0", repl: "        return 1", why: "Empty subtrees then count as a level → every depth is one too big." },
      { q: "What if we use min instead of max?", find: "1 + max(left, right)", repl: "1 + min(left, right)", why: "That's (almost) the minimum depth — and wrong for nodes with one child." },
    ],
    tips: ["The recursion template for most tree questions."],
  },
  {
    id: "100", order: 67, lc: 100, title: "Same Tree", world: "trees", pattern: "trees", diff: "Easy",
    summary: "Are two binary trees structurally identical with the same values?",
    example: "[1,2,3] vs [1,2,3] → True · [1,2] vs [1,null,2] → False",
    approaches: [["DFS ✔", "both None → True; one None or values differ → False; recurse both sides", "O(n)", "O(h)", "—"]],
    code: `def isSameTree(p, q):
    if not p and not q:
        return True
    if not p or not q or p.val != q.val:
        return False
    return isSameTree(p.left, q.left) and isSameTree(p.right, q.right)
`,
    call: `isSameTree(build_tree([1, 2, 3]), build_tree([1, 2, 3]))`,
    tests: [`isSameTree(build_tree([1, 2]), build_tree([1, None, 2]))`, `isSameTree(build_tree([1, 2, 1]), build_tree([1, 1, 2]))`],
    whatIf: [
      { q: "What if we skip the 'one is None' check?", find: "if not p or not q or p.val != q.val:", repl: "if p.val != q.val:", why: "When exactly one is None, .val crashes with AttributeError." },
    ],
    tips: ["Order of base cases matters: both-None first."],
  },
  {
    id: "572", order: 68, lc: 572, title: "Subtree of Another Tree", world: "trees", pattern: "trees", diff: "Easy",
    summary: "Is subRoot an exact subtree (same structure and values, down to the leaves) of root?",
    example: "root [3,4,5,1,2], sub [4,1,2] → True",
    approaches: [["DFS ✔", "at every node of root, check sameTree(node, subRoot)", "O(n·m)", "O(h)", "—"]],
    code: `def isSubtree(root, subRoot):
    def same(a, b):
        if not a and not b:
            return True
        if not a or not b or a.val != b.val:
            return False
        return same(a.left, b.left) and same(a.right, b.right)
    if not subRoot:
        return True
    if not root:
        return False
    if same(root, subRoot):
        return True
    return isSubtree(root.left, subRoot) or isSubtree(root.right, subRoot)
`,
    call: `isSubtree(build_tree([3, 4, 5, 1, 2]), build_tree([4, 1, 2]))`,
    tests: [`isSubtree(build_tree([3, 4, 5, 1, 2, None, None, None, None, 0]), build_tree([4, 1, 2]))`, `isSubtree(build_tree([1]), build_tree([1]))`],
    whatIf: [
      { q: "What if we only compare at the root?", find: "    return isSubtree(root.left, subRoot) or isSubtree(root.right, subRoot)", repl: "    return False", why: "The subtree can start anywhere deep in root — you must try every node." },
    ],
    tips: ["Reuse Same Tree as a helper — say so in the interview."],
  },
  {
    id: "543", order: 69, lc: 543, title: "Diameter of Binary Tree", world: "trees", pattern: "trees", diff: "Easy",
    summary: "Return the number of edges on the longest path between any two nodes.",
    example: "[1,2,3,4,5] → 3 (4→2→1→3 or 5→2→1→3)",
    approaches: [["DFS ✔", "helper returns height; at each node update best with left + right", "O(n)", "O(h)", "—"]],
    code: `def diameterOfBinaryTree(root):
    best = 0
    def height(node):
        nonlocal best
        if not node:
            return 0
        left = height(node.left)
        right = height(node.right)
        best = max(best, left + right)
        return 1 + max(left, right)
    height(root)
    return best
`,
    call: `diameterOfBinaryTree(build_tree([1, 2, 3, 4, 5]))`,
    tests: [`diameterOfBinaryTree(build_tree([1, 2]))`, `diameterOfBinaryTree(build_tree([1, 2, None, 3, 4, 5, None, None, 6]))`],
    whatIf: [
      { q: "What if we return the root's left + right only?", find: "        best = max(best, left + right)\n", repl: "", why: "The longest path may not pass through the root (second test). Track the best at EVERY node." },
      { q: "What if we forget nonlocal?", find: "        nonlocal best\n", repl: "", why: "Assigning best inside the helper creates a new local → UnboundLocalError." },
    ],
    tips: ["Pattern: helper returns one thing (height), updates a global answer (diameter)."],
  },
  {
    id: "110", order: 70, lc: 110, title: "Balanced Binary Tree", world: "trees", pattern: "trees", diff: "Easy",
    summary: "Is the tree height-balanced (left/right heights differ by ≤ 1 at every node)?",
    example: "[3,9,20,null,null,15,7] → True · [1,2,2,3,3,null,null,4,4] → False",
    approaches: [
      ["Top-down", "height() at every node", "O(n²)", "O(h)", "recomputes heights"],
      ["Bottom-up ✔", "return -1 when unbalanced, else height", "O(n)", "O(h)", "—"],
    ],
    code: `def isBalanced(root):
    def check(node):
        if not node:
            return 0
        left = check(node.left)
        right = check(node.right)
        if left == -1 or right == -1 or abs(left - right) > 1:
            return -1
        return 1 + max(left, right)
    return check(root) != -1
`,
    call: `isBalanced(build_tree([1, 2, 2, 3, 3, None, None, 4, 4]))`,
    tests: [`isBalanced(build_tree([3, 9, 20, None, None, 15, 7]))`, `isBalanced(build_tree([]))`, `isBalanced(build_tree([1, 2, 2, 3, None, None, 3, 4, None, None, 4]))`],
    whatIf: [
      { q: "What if we don't propagate -1?", find: "if left == -1 or right == -1 or abs(left - right) > 1:", repl: "if abs(left - right) > 1:", why: "An unbalanced subtree deep down returns -1, which looks like a small height to its parent — imbalance gets hidden." },
    ],
    tips: ["-1 as a sentinel = 'already failed' — common bottom-up trick."],
  },
  {
    id: "235", order: 71, lc: 235, title: "Lowest Common Ancestor of a BST", world: "trees", pattern: "trees", diff: "Medium",
    summary: "In a BST, find the lowest node that has both p and q as descendants (a node can be its own descendant).",
    example: "root [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 8 → 6 · p = 2, q = 4 → 2",
    approaches: [["BST walk ✔", "both smaller → go left; both bigger → go right; else this is the split point", "O(h)", "O(1)", "—"]],
    code: `def lowestCommonAncestor(root, p, q):
    cur = root
    while cur:
        if p < cur.val and q < cur.val:
            cur = cur.left
        elif p > cur.val and q > cur.val:
            cur = cur.right
        else:
            return cur.val
`,
    call: `lowestCommonAncestor(build_tree([6, 2, 8, 0, 4, 7, 9, None, None, 3, 5]), 2, 4)`,
    tests: [`lowestCommonAncestor(build_tree([6, 2, 8, 0, 4, 7, 9, None, None, 3, 5]), 2, 8)`, `lowestCommonAncestor(build_tree([2, 1]), 2, 1)`, `lowestCommonAncestor(build_tree([6, 2, 8, 0, 4, 7, 9, None, None, 3, 5]), 3, 5)`],
    whatIf: [
      { q: "What if we use ≤ for 'both smaller'?", find: "if p < cur.val and q < cur.val:", repl: "if p <= cur.val and q <= cur.val:", why: "If p IS the current node, it's the answer — but ≤ walks past it." },
    ],
    tips: ["Values here are passed as numbers for simplicity (LeetCode passes nodes).", "BST property = no need to search both sides."],
  },
  {
    id: "102", order: 72, lc: 102, title: "Binary Tree Level Order Traversal", world: "trees", pattern: "trees", diff: "Medium",
    summary: "Return the values level by level, left to right.",
    example: "[3,9,20,null,null,15,7] → [[3],[9,20],[15,7]]",
    approaches: [["BFS ✔", "queue; process exactly len(q) nodes per level", "O(n)", "O(w)", "—"]],
    code: `def levelOrder(root):
    res = []
    q = deque([root] if root else [])
    while q:
        level = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        res.append(level)
    return res
`,
    call: `levelOrder(build_tree([3, 9, 20, None, None, 15, 7]))`,
    tests: [`levelOrder(build_tree([1]))`, `levelOrder(build_tree([]))`, `levelOrder(build_tree([1, 2, 3, 4, None, None, 5]))`],
    whatIf: [
      { q: "What if we loop 'while q' inside instead of len(q) times?", find: "        for _ in range(len(q)):", repl: "        while q:", why: "Children added during this level get processed too — everything ends up in ONE level." },
      { q: "What if we use pop() instead of popleft()?", find: "node = q.popleft()", repl: "node = q.pop()", why: "pop() takes from the right — that's a stack (DFS order), not a queue." },
    ],
    tips: ["for _ in range(len(q)) freezes the size of the current level."],
  },
  {
    id: "199", order: 73, lc: 199, title: "Binary Tree Right Side View", world: "trees", pattern: "trees", diff: "Medium",
    summary: "Return the values visible when looking at the tree from the right: the last node of each level.",
    example: "[1,2,3,null,5,null,4] → [1,3,4]",
    approaches: [["BFS ✔", "level order; take the last node of each level", "O(n)", "O(w)", "—"]],
    code: `def rightSideView(root):
    res = []
    q = deque([root] if root else [])
    while q:
        for i in range(len(q)):
            node = q.popleft()
            if i == 0:
                res.append(node.val)
            if node.right:
                q.append(node.right)
            if node.left:
                q.append(node.left)
    return res
`,
    call: `rightSideView(build_tree([1, 2, 3, None, 5, None, 4]))`,
    tests: [`rightSideView(build_tree([1, 2, 3, 4]))`, `rightSideView(build_tree([]))`],
    whatIf: [
      { q: "What if we push left before right?", find: "            if node.right:\n                q.append(node.right)\n            if node.left:\n                q.append(node.left)", repl: "            if node.left:\n                q.append(node.left)\n            if node.right:\n                q.append(node.right)", why: "With i == 0 we take the FIRST node of each level, so the queue must hold right children first." },
    ],
    tips: ["The rightmost node may be a LEFT child (when the right side is shorter)."],
  },
  {
    id: "1448", order: 74, lc: 1448, title: "Count Good Nodes in Binary Tree", world: "trees", pattern: "trees", diff: "Medium",
    summary: "A node is good if no node on the path from the root to it has a bigger value. Count the good nodes.",
    example: "[3,1,4,3,null,1,5] → 4",
    approaches: [["DFS ✔", "carry the max value seen on the path", "O(n)", "O(h)", "—"]],
    code: `def goodNodes(root):
    def dfs(node, max_so_far):
        if not node:
            return 0
        good = 1 if node.val >= max_so_far else 0
        max_so_far = max(max_so_far, node.val)
        return good + dfs(node.left, max_so_far) + dfs(node.right, max_so_far)
    return dfs(root, root.val)
`,
    call: `goodNodes(build_tree([3, 1, 4, 3, None, 1, 5]))`,
    tests: [`goodNodes(build_tree([3, 3, None, 4, 2]))`, `goodNodes(build_tree([1]))`, `goodNodes(build_tree([2, None, 4, 10, 8, None, None, 4]))`],
    whatIf: [
      { q: "What if the check uses > instead of ≥?", find: "node.val >= max_so_far", repl: "node.val > max_so_far", why: "Equal values count as good — and the root itself would not count." },
      { q: "What if we don't update max_so_far?", find: "        max_so_far = max(max_so_far, node.val)\n", repl: "", why: "Every node is then compared only with the root." },
    ],
    tips: ["Pattern: carry state DOWN through parameters."],
  },
  {
    id: "98", order: 75, lc: 98, title: "Validate Binary Search Tree", world: "trees", pattern: "trees", diff: "Medium",
    summary: "Check that every node is strictly greater than everything in its left subtree and smaller than everything in its right.",
    example: "[2,1,3] → True · [5,1,4,null,null,3,6] → False",
    approaches: [
      ["✗ Children only", "compare each node with its direct children", "O(n)", "O(h)", "misses deep violations"],
      ["Bounds ✔", "pass (low, high) down", "O(n)", "O(h)", "—"],
    ],
    code: `def isValidBST(root):
    def valid(node, low, high):
        if not node:
            return True
        if not (low < node.val < high):
            return False
        return valid(node.left, low, node.val) and valid(node.right, node.val, high)
    return valid(root, float("-inf"), float("inf"))
`,
    call: `isValidBST(build_tree([5, 4, 6, None, None, 3, 7]))`,
    tests: [`isValidBST(build_tree([2, 1, 3]))`, `isValidBST(build_tree([5, 1, 4, None, None, 3, 6]))`, `isValidBST(build_tree([2, 2, 2]))`],
    whatIf: [
      { q: "What if we only compare with direct children?", find: "        return valid(node.left, low, node.val) and valid(node.right, node.val, high)", repl: "        return valid(node.left, float('-inf'), node.val) and valid(node.right, node.val, float('inf'))", why: "3 is a right-subtree node of 5 but smaller than 5 — only the inherited bound catches it." },
      { q: "What if we allow equal values?", find: "if not (low < node.val < high):", repl: "if not (low <= node.val <= high):", why: "BST here requires STRICT order — [2, 2, 2] is invalid." },
    ],
    tips: ["Alternative: in-order traversal must be strictly increasing."],
  },
  {
    id: "230", order: 76, lc: 230, title: "Kth Smallest Element in a BST", world: "trees", pattern: "trees", diff: "Medium",
    summary: "Return the k-th smallest value (1-indexed) in a BST.",
    example: "[3,1,4,null,2], k = 1 → 1 · [5,3,6,2,4,null,null,1], k = 3 → 3",
    approaches: [["In-order ✔", "iterative in-order with a stack; stop at the k-th pop", "O(h + k)", "O(h)", "—"]],
    code: `def kthSmallest(root, k):
    stack = []
    cur = root
    while stack or cur:
        while cur:
            stack.append(cur)
            cur = cur.left
        cur = stack.pop()
        k -= 1
        if k == 0:
            return cur.val
        cur = cur.right
`,
    call: `kthSmallest(build_tree([5, 3, 6, 2, 4, None, None, 1]), 3)`,
    tests: [`kthSmallest(build_tree([3, 1, 4, None, 2]), 1)`, `kthSmallest(build_tree([3, 1, 4, None, 2]), 4)`],
    whatIf: [
      { q: "What if we go right before left?", find: "            cur = cur.left", repl: "            cur = cur.right", why: "That's a reverse in-order → you get the k-th LARGEST." },
    ],
    tips: ["In-order of a BST = sorted order."],
  },
  {
    id: "105", order: 77, lc: 105, title: "Construct Binary Tree from Preorder and Inorder", world: "trees", pattern: "trees", diff: "Medium", boss: true,
    summary: "Rebuild the tree from its preorder and inorder traversals (values are unique).",
    example: "pre [3,9,20,15,7], in [9,3,15,20,7] → [3,9,20,null,null,15,7]",
    approaches: [
      ["Slicing", "root = pre[0]; split inorder at root; recurse on slices", "O(n²)", "O(n²)", "slicing + index()"],
      ["Optimal ✔", "index map for inorder + a moving preorder pointer", "O(n)", "O(n)", "—"],
    ],
    code: `def buildTree(preorder, inorder):
    pos = {v: i for i, v in enumerate(inorder)}
    pre_i = 0
    def build(lo, hi):
        nonlocal pre_i
        if lo > hi:
            return None
        root = TreeNode(preorder[pre_i])
        pre_i += 1
        mid = pos[root.val]
        root.left = build(lo, mid - 1)
        root.right = build(mid + 1, hi)
        return root
    return build(0, len(inorder) - 1)
`,
    call: `tree_to_list(buildTree([3, 9, 20, 15, 7], [9, 3, 15, 20, 7]))`,
    tests: [`tree_to_list(buildTree([-1], [-1]))`, `tree_to_list(buildTree([1, 2, 3], [3, 2, 1]))`],
    whatIf: [
      { q: "What if we build the right subtree first?", find: "        root.left = build(lo, mid - 1)\n        root.right = build(mid + 1, hi)", repl: "        root.right = build(mid + 1, hi)\n        root.left = build(lo, mid - 1)", why: "Preorder is root → LEFT → right; the pointer would hand left-subtree values to the right side." },
    ],
    tips: ["preorder[0] is always the root; its position in inorder splits left and right."],
  },

  // ───────────── World 9 · Heap / Priority Queue ─────────────
  {
    id: "703", order: 78, lc: 703, title: "Kth Largest Element in a Stream", world: "heap", pattern: "heap", diff: "Easy",
    summary: "Design a class that returns the k-th largest value after each add().",
    example: "k = 3, nums [4,5,8,2]; add 3 → 4, add 5 → 5, add 10 → 5, add 9 → 8, add 4 → 8",
    approaches: [
      ["Sort", "sort after every add", "O(n log n) per add", "O(n)", "slow"],
      ["Min-heap of size k ✔", "heap[0] is the k-th largest", "O(log k) per add", "O(k)", "—"],
    ],
    code: `class KthLargest:
    def __init__(self, k, nums):
        self.k = k
        self.heap = nums[:]
        heapify(self.heap)
        while len(self.heap) > k:
            heappop(self.heap)

    def add(self, val):
        heappush(self.heap, val)
        if len(self.heap) > self.k:
            heappop(self.heap)
        return self.heap[0]
`,
    call: `run_ops(KthLargest, ["KthLargest", "add", "add", "add", "add", "add"], [[3, [4, 5, 8, 2]], [3], [5], [10], [9], [4]])`,
    tests: [`run_ops(KthLargest, ["KthLargest", "add", "add"], [[1, []], [-3], [-2]])`],
    whatIf: [
      { q: "What if we never trim the heap to k?", find: "        if len(self.heap) > self.k:\n            heappop(self.heap)\n        return", repl: "        return", why: "heap[0] becomes the smallest overall, not the k-th largest." },
    ],
    tips: ["Smallest of the k largest = the k-th largest."],
  },
  {
    id: "1046", order: 79, lc: 1046, title: "Last Stone Weight", world: "heap", pattern: "heap", diff: "Easy",
    summary: "Repeatedly smash the two heaviest stones; equal → both gone, else the difference remains. Return the last weight (or 0).",
    example: "[2, 7, 4, 1, 8, 1] → 1",
    approaches: [["Max-heap ✔", "negate values in heapq", "O(n log n)", "O(n)", "—"]],
    code: `def lastStoneWeight(stones):
    heap = [-s for s in stones]
    heapify(heap)
    while len(heap) > 1:
        a = -heappop(heap)
        b = -heappop(heap)
        if a != b:
            heappush(heap, -(a - b))
    return -heap[0] if heap else 0
`,
    call: `lastStoneWeight([2, 7, 4, 1, 8, 1])`,
    tests: [`lastStoneWeight([1])`, `lastStoneWeight([2, 2])`],
    viz: [{ kind: "heap", v: "heap", max: true }],
    whatIf: [
      { q: "What if we forget to negate?", find: "    heap = [-s for s in stones]", repl: "    heap = [s for s in stones]", why: "heapq is a MIN-heap — you'd smash the two lightest stones." },
      { q: "What if we push a - b without the minus?", find: "heappush(heap, -(a - b))", repl: "heappush(heap, a - b)", why: "Mixing signs: a positive value in a negated heap looks tiny and wrong." },
    ],
    tips: ["Python has no max-heap: negate in, negate out."],
  },
  {
    id: "215", order: 80, lc: 215, title: "Kth Largest Element in an Array", world: "heap", pattern: "heap", diff: "Medium",
    summary: "Return the k-th largest element (not distinct).",
    example: "[3, 2, 1, 5, 6, 4], k = 2 → 5",
    approaches: [
      ["Sort", "sorted(nums)[-k]", "O(n log n)", "O(n)", "—"],
      ["Heap ✔", "min-heap of size k", "O(n log k)", "O(k)", "—"],
      ["Quickselect", "partition around a pivot", "O(n) avg", "O(1)", "O(n²) worst case"],
    ],
    code: `def findKthLargest(nums, k):
    heap = []
    for x in nums:
        heappush(heap, x)
        if len(heap) > k:
            heappop(heap)
    return heap[0]
`,
    call: `findKthLargest([3, 2, 1, 5, 6, 4], 2)`,
    tests: [`findKthLargest([3, 2, 3, 1, 2, 4, 5, 5, 6], 4)`, `findKthLargest([1], 1)`],
    whatIf: [
      { q: "What if we keep k + 1 items?", find: "if len(heap) > k:", repl: "if len(heap) > k + 1:", why: "heap[0] becomes the (k+1)-th largest." },
    ],
    tips: ["Mention quickselect as a follow-up."],
  },
  {
    id: "973", order: 81, lc: 973, title: "K Closest Points to Origin", world: "heap", pattern: "heap", diff: "Medium",
    summary: "Return the k points closest to (0, 0).",
    example: "[[1,3],[-2,2]], k = 1 → [[-2,2]]",
    approaches: [
      ["Sort", "sort by x² + y²", "O(n log n)", "O(n)", "—"],
      ["Heap ✔", "max-heap of size k on −distance", "O(n log k)", "O(k)", "—"],
    ],
    code: `def kClosest(points, k):
    heap = []
    for x, y in points:
        d = x * x + y * y
        heappush(heap, (-d, x, y))
        if len(heap) > k:
            heappop(heap)
    return [[x, y] for _, x, y in heap]
`,
    call: `kClosest([[3, 3], [5, -1], [-2, 4]], 2)`,
    tests: [`kClosest([[1, 3], [-2, 2]], 1)`, `kClosest([[0, 1], [1, 0]], 2)`],
    cmp: "sorted",
    whatIf: [
      { q: "What if we push +d (min-heap)?", find: "heappush(heap, (-d, x, y))", repl: "heappush(heap, (d, x, y))", why: "Popping then removes the CLOSEST point — you keep the k farthest." },
    ],
    tips: ["No need for sqrt — comparing squared distances keeps the same order.", "Tuples compare by the first item."],
  },
  {
    id: "621", order: 82, lc: 621, title: "Task Scheduler", world: "heap", pattern: "heap", alt: "greedy", diff: "Medium",
    summary: "Same tasks need n idle slots between them. Return the minimum number of time units to finish all tasks.",
    example: '["A","A","A","B","B","B"], n = 2 → 8 (A B idle A B idle A B)',
    approaches: [
      ["Heap + queue", "always run the most frequent available task", "O(t·log 26)", "O(26)", "—"],
      ["Formula ✔", "(maxCount − 1) × (n + 1) + #tasks with maxCount, at least len(tasks)", "O(t)", "O(26)", "—"],
    ],
    code: `def leastInterval(tasks, n):
    count = Counter(tasks)
    heap = [-c for c in count.values()]
    heapify(heap)
    time = 0
    q = deque()
    while heap or q:
        time += 1
        if heap:
            c = heappop(heap) + 1
            if c != 0:
                q.append((c, time + n))
        if q and q[0][1] == time:
            heappush(heap, q.popleft()[0])
    return time
`,
    call: `leastInterval(["A", "A", "A", "B", "B", "B"], 2)`,
    tests: [`leastInterval(["A", "C", "A", "B", "D", "B"], 1)`, `leastInterval(["A", "A", "A", "B", "B", "B"], 3)`],
    viz: [{ kind: "heap", v: "heap", max: true }],
    whatIf: [
      { q: "What if the task comes back after n units (not n + 1)?", find: "q.append((c, time + n))", repl: "q.append((c, time + n - 1))", why: "The cooldown is n FULL idle units between two runs." },
    ],
    tips: ["Simulation with a heap is the general approach; the formula is the shortcut."],
  },
  {
    id: "355", order: 83, lc: 355, title: "Design Twitter", world: "heap", pattern: "heap", diff: "Medium", boss: true,
    summary: "postTweet, follow, unfollow, and getNewsFeed (10 most recent tweets from the user and followees).",
    example: "post(1,5); feed(1) → [5]; follow(1,2); post(2,6); feed(1) → [6,5]; unfollow(1,2); feed(1) → [5]",
    approaches: [["Heap merge ✔", "each user's tweets are time-sorted; merge with a heap keyed by −time", "O(F log F) per feed", "O(total)", "—"]],
    code: `class Twitter:
    def __init__(self):
        self.time = 0
        self.tweets = defaultdict(list)
        self.follows = defaultdict(set)

    def postTweet(self, userId, tweetId):
        self.tweets[userId].append((self.time, tweetId))
        self.time -= 1

    def getNewsFeed(self, userId):
        heap = []
        users = self.follows[userId] | {userId}
        for u in users:
            for t in self.tweets[u][-10:]:
                heappush(heap, t)
        res = []
        while heap and len(res) < 10:
            res.append(heappop(heap)[1])
        return res

    def follow(self, followerId, followeeId):
        self.follows[followerId].add(followeeId)

    def unfollow(self, followerId, followeeId):
        self.follows[followerId].discard(followeeId)
`,
    call: `run_ops(Twitter, ["Twitter", "postTweet", "getNewsFeed", "follow", "postTweet", "getNewsFeed", "unfollow", "getNewsFeed"], [[], [1, 5], [1], [1, 2], [2, 6], [1], [1, 2], [1]])`,
    tests: [`run_ops(Twitter, ["Twitter", "postTweet", "unfollow", "getNewsFeed"], [[], [1, 1], [1, 1], [1]])`],
    whatIf: [
      { q: "What if time increases instead of decreasing?", find: "self.time -= 1", repl: "self.time += 1", why: "heapq pops the SMALLEST first; with increasing times you'd get the OLDEST tweets first." },
      { q: "What if unfollow uses remove()?", find: "self.follows[followerId].discard(followeeId)", repl: "self.follows[followerId].remove(followeeId)", why: "Unfollowing someone you don't follow raises KeyError; discard is safe." },
    ],
    tips: ["Storing negative time turns heapq into 'newest first'."],
  },

  // ───────────── World 10 · Intervals ─────────────
  {
    id: "x-plat", order: 84, title: "Minimum Platforms (GFG)", world: "intervals", pattern: "intervals", diff: "Medium", pre: true, link: "https://www.geeksforgeeks.org/problems/minimum-platforms-1587115620/1",
    summary: "Given train arrival and departure times, find the minimum number of platforms so no train waits.",
    example: "arr [900, 940, 950, 1100, 1500, 1800], dep [910, 1200, 1120, 1130, 1900, 2000] → 3",
    approaches: [
      ["Brute", "for each train, count trains overlapping it", "O(n²)", "O(1)", "compares every pair"],
      ["Optimal ✔", "sort arrivals and departures separately, walk both", "O(n log n)", "O(1) extra", "—"],
    ],
    code: `def minimumPlatform(arr, dep):
    arr.sort()
    dep.sort()
    i, j = 1, 0
    count = best = 1
    while i < len(arr):
        if arr[i] <= dep[j]:
            count += 1
            best = max(best, count)
            i += 1
        else:
            count -= 1
            j += 1
    return best
`,
    call: `minimumPlatform([900, 940, 950, 1100, 1500, 1800], [910, 1200, 1120, 1130, 1900, 2000])`,
    tests: [`minimumPlatform([900, 1100, 1235], [1000, 1200, 1240])`, `minimumPlatform([1000, 1000], [1000, 1000])`, `minimumPlatform([100, 200, 300], [1000, 250, 350])`],
    viz: [{ kind: "array", v: "arr", ptr: ["i"] }, { kind: "array", v: "dep", ptr: ["j"] }],
    whatIf: [
      { q: "What if a train arriving exactly at a departure time reuses the platform?", find: "if arr[i] <= dep[j]:", repl: "if arr[i] < dep[j]:", why: "On GFG a train departing at 1000 still occupies the platform at 1000 — equal times need an extra platform." },
      { q: "What if we don't sort departures?", find: "    dep.sort()\n", repl: "", why: "The 'next train to leave' must be the earliest departure — unsorted, you free the wrong slot." },
    ],
    tips: ["Variation B — count maximum overlap.", "Sorting arr and dep separately is fine: you only need counts, not which train is which."],
  },
  {
    id: "56", order: 85, lc: 56, title: "Merge Intervals", world: "intervals", pattern: "intervals", diff: "Medium", pre: true,
    summary: "Merge all overlapping intervals.",
    example: "[[1,3],[2,6],[8,10],[15,18]] → [[1,6],[8,10],[15,18]] · [[1,4],[4,5]] → [[1,5]]",
    approaches: [
      ["Brute", "repeatedly merge any overlapping pair", "O(n²)", "O(n)", "rescans"],
      ["Optimal ✔", "sort by start; merge with the last kept interval", "O(n log n)", "O(n)", "—"],
    ],
    code: `def merge(intervals):
    intervals.sort()
    out = [intervals[0]]
    for start, end in intervals[1:]:
        if start <= out[-1][1]:
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])
    return out
`,
    call: `merge([[1, 3], [8, 10], [2, 6], [15, 18]])`,
    tests: [`merge([[1, 4], [4, 5]])`, `merge([[1, 4], [2, 3]])`],
    viz: [{ kind: "intervals", v: "intervals" }, { kind: "intervals", v: "out" }],
    whatIf: [
      { q: "What if we overwrite end without max()?", find: "out[-1][1] = max(out[-1][1], end)", repl: "out[-1][1] = end", why: "[[1,4],[2,3]] → [1,3]: a nested interval would SHRINK the merged one." },
      { q: "What if we don't sort?", find: "    intervals.sort()\n", repl: "", why: "Overlapping intervals may not be neighbours — they never meet." },
      { q: "What if touching intervals don't merge?", find: "if start <= out[-1][1]:", repl: "if start < out[-1][1]:", why: "[1,4] and [4,5] share point 4 — LeetCode counts that as overlapping." },
    ],
    tips: ["Variation A — merge overlapping intervals."],
  },
  {
    id: "252", order: 86, lc: 252, title: "Meeting Rooms", world: "intervals", pattern: "intervals", diff: "Easy",
    summary: "Can one person attend all meetings (no two overlap)?",
    example: "[[0,30],[5,10],[15,20]] → False · [[7,10],[2,4]] → True",
    approaches: [["Sort ✔", "sort by start; any start < previous end → overlap", "O(n log n)", "O(1)", "—"]],
    code: `def canAttendMeetings(intervals):
    intervals.sort()
    for i in range(1, len(intervals)):
        if intervals[i][0] < intervals[i - 1][1]:
            return False
    return True
`,
    call: `canAttendMeetings([[0, 30], [5, 10], [15, 20]])`,
    tests: [`canAttendMeetings([[7, 10], [2, 4]])`, `canAttendMeetings([[1, 5], [5, 8]])`, `canAttendMeetings([])`],
    viz: [{ kind: "intervals", v: "intervals" }],
    whatIf: [
      { q: "What if back-to-back meetings count as overlap?", find: "if intervals[i][0] < intervals[i - 1][1]:", repl: "if intervals[i][0] <= intervals[i - 1][1]:", why: "[1,5] then [5,8]: one ends exactly as the other starts — attendable." },
    ],
    tips: ["Sorting makes overlap a neighbour-only check."],
  },
  {
    id: "57", order: 87, lc: 57, title: "Insert Interval", world: "intervals", pattern: "intervals", diff: "Medium",
    summary: "Insert a new interval into a sorted, non-overlapping list and merge if needed.",
    example: "[[1,3],[6,9]] + [2,5] → [[1,5],[6,9]]",
    approaches: [["Three phases ✔", "add all ending before; merge all overlapping; add the rest", "O(n)", "O(n)", "—"]],
    code: `def insert(intervals, newInterval):
    res = []
    i, n = 0, len(intervals)
    while i < n and intervals[i][1] < newInterval[0]:
        res.append(intervals[i])
        i += 1
    while i < n and intervals[i][0] <= newInterval[1]:
        newInterval = [min(newInterval[0], intervals[i][0]), max(newInterval[1], intervals[i][1])]
        i += 1
    res.append(newInterval)
    while i < n:
        res.append(intervals[i])
        i += 1
    return res
`,
    call: `insert([[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8])`,
    tests: [`insert([[1, 3], [6, 9]], [2, 5])`, `insert([], [5, 7])`, `insert([[1, 5]], [6, 8])`],
    viz: [{ kind: "intervals", v: "intervals" }, { kind: "intervals", v: "res" }],
    whatIf: [
      { q: "What if we forget the final copy loop?", find: "    while i < n:\n        res.append(intervals[i])\n        i += 1\n", repl: "", why: "Intervals after the new one disappear." },
    ],
    tips: ["Already sorted → O(n), no need to sort again."],
  },
  {
    id: "435", order: 88, lc: 435, title: "Non-overlapping Intervals", world: "intervals", pattern: "intervals", alt: "greedy", diff: "Medium",
    summary: "Return the minimum number of intervals to remove so the rest don't overlap.",
    example: "[[1,2],[2,3],[3,4],[1,3]] → 1",
    approaches: [["Greedy ✔", "sort by end; keep an interval if it starts after the last kept end", "O(n log n)", "O(1)", "—"]],
    code: `def eraseOverlapIntervals(intervals):
    intervals.sort(key=lambda x: x[1])
    removed = 0
    prev_end = float("-inf")
    for start, end in intervals:
        if start >= prev_end:
            prev_end = end
        else:
            removed += 1
    return removed
`,
    call: `eraseOverlapIntervals([[1, 2], [2, 3], [3, 4], [1, 3]])`,
    tests: [`eraseOverlapIntervals([[1, 2], [1, 2], [1, 2]])`, `eraseOverlapIntervals([[1, 100], [11, 22], [1, 11], [2, 12]])`],
    viz: [{ kind: "intervals", v: "intervals" }],
    whatIf: [
      { q: "What if we sort by start instead?", find: "intervals.sort(key=lambda x: x[1])", repl: "intervals.sort(key=lambda x: x[0])", why: "A long interval that starts first blocks many short ones. Keeping the one that ENDS first is the safe greedy choice." },
    ],
    tips: ["Same as 'max non-overlapping intervals' (activity selection), answer = n − kept."],
  },
  {
    id: "253", order: 89, lc: 253, title: "Meeting Rooms II", world: "intervals", pattern: "intervals", alt: "heap", diff: "Medium", boss: true,
    summary: "Return the minimum number of rooms needed for all meetings.",
    example: "[[0,30],[5,10],[15,20]] → 2",
    approaches: [
      ["Sorted starts/ends ✔", "two pointers over sorted starts and ends", "O(n log n)", "O(n)", "—"],
      ["Min-heap", "heap of end times; reuse a room if its end ≤ start", "O(n log n)", "O(n)", "—"],
    ],
    code: `def minMeetingRooms(intervals):
    starts = sorted(s for s, _ in intervals)
    ends = sorted(e for _, e in intervals)
    rooms = best = 0
    i = j = 0
    while i < len(starts):
        if starts[i] < ends[j]:
            rooms += 1
            i += 1
        else:
            rooms -= 1
            j += 1
        best = max(best, rooms)
    return best
`,
    call: `minMeetingRooms([[0, 30], [5, 10], [15, 20]])`,
    tests: [`minMeetingRooms([[7, 10], [2, 4]])`, `minMeetingRooms([[1, 5], [5, 10]])`],
    viz: [{ kind: "array", v: "starts", ptr: ["i"] }, { kind: "array", v: "ends", ptr: ["j"] }],
    whatIf: [
      { q: "What if starts equal to ends need a new room?", find: "if starts[i] < ends[j]:", repl: "if starts[i] <= ends[j]:", why: "A meeting ending at 5 frees the room for one starting at 5." },
    ],
    tips: ["Same idea as Minimum Platforms — the only difference is the tie rule."],
  },

  // ───────────── World 11 · Greedy ─────────────
  {
    id: "x-2nd", order: 90, title: "Second Largest Element (GFG)", world: "greedy", pattern: "greedy", diff: "Easy", pre: true, link: "https://www.geeksforgeeks.org/problems/second-largest3735/1",
    summary: "Find the second-largest DISTINCT value in an array, or -1 if none.",
    example: "[12, 35, 1, 10, 34, 1] → 34 · [10, 5, 10] → 5 · [10, 10] → -1",
    approaches: [
      ["Sort", "sort, scan from the end for a smaller value", "O(n log n)", "O(1)", "sorting is overkill"],
      ["One pass ✔", "track the top two", "O(n)", "O(1)", "—"],
    ],
    code: `def getSecondLargest(arr):
    first = second = -1
    for x in arr:
        if x > first:
            second = first
            first = x
        elif first > x > second:
            second = x
    return second
`,
    call: `getSecondLargest([12, 35, 1, 10, 34, 1])`,
    tests: [`getSecondLargest([10, 5, 10])`, `getSecondLargest([10, 10])`, `getSecondLargest([1, 2, 3])`],
    whatIf: [
      { q: "What if we forget to demote first into second?", find: "            second = first\n            first = x", repl: "            first = x", why: "When a new max arrives, the old max IS the new second largest." },
      { q: "What if the elif allows x == first?", find: "elif first > x > second:", repl: "elif first >= x > second:", why: "[10, 5, 10] → second becomes 10, but the answer must be distinct (5)." },
    ],
    tips: ["Variation A — one pass, track best so far (here: the top two)."],
  },
  {
    id: "x-kdig", order: 91, title: "Maximize Sum After At Most K Digit Rearrangements", world: "greedy", pattern: "greedy", diff: "Medium", pre: true,
    summary: "In one operation you may rearrange the digits of one element. After at most k operations, return the maximum possible array sum (LC Weekly 525).",
    example: "[123, 45], k = 1 → 366 (123 → 321) · [102, 90, 14], k = 2 → 341 (102 → 210, 14 → 41)",
    approaches: [
      ["✗ Biggest numbers", "rearrange the k largest numbers", "—", "—", "wrong: biggest number ≠ biggest gain (90 gains 0)"],
      ["Optimal ✔", "gain = best rearrangement − original; add the top k gains", "O(n·d log d + n log n)", "O(n)", "—"],
    ],
    code: `def maxSum(nums, k):
    gains = []
    for x in nums:
        best = int("".join(sorted(str(x), reverse=True)))
        g = best - x
        if g > 0:
            gains.append(g)
    gains.sort(reverse=True)
    return sum(nums) + sum(gains[:k])
`,
    call: `maxSum([102, 90, 14], 2)`,
    tests: [`maxSum([123, 45], 1)`, `maxSum([9, 99], 3)`],
    whatIf: [
      { q: "What if we pick the k largest numbers instead of the k largest gains?", find: "    gains.sort(reverse=True)\n    return sum(nums) + sum(gains[:k])", repl: "    order = sorted(nums, reverse=True)[:k]\n    return sum(nums) + sum(int(''.join(sorted(str(x), reverse=True))) - x for x in order)", why: "90 is big but gains nothing; 14 → 41 gains 27. Greedy must be on the GAIN." },
      { q: "What if we sort digits ascending?", find: "sorted(str(x), reverse=True)", repl: "sorted(str(x))", why: "That gives the SMALLEST arrangement (and leading zeros) — gains are negative." },
    ],
    tips: ["Variation B — compute each gain, take the top k."],
  },
  {
    id: "53", order: 92, lc: 53, title: "Maximum Subarray", world: "greedy", pattern: "kadane", diff: "Medium", pre: true,
    summary: "Find the largest sum of any non-empty contiguous subarray.",
    example: "[-2, 1, -3, 4, -1, 2, 1, -5, 4] → 6 ([4, -1, 2, 1]) · [-3, -2, -5, -1] → -1",
    approaches: [
      ["Brute", "every (i, j) pair, sum the slice", "O(n³)", "O(1)", "re-sums overlapping slices"],
      ["Better", "fix start i, extend j with a running sum", "O(n²)", "O(1)", "still checks every subarray"],
      ["Optimal ✔", "Kadane: extend or restart at each step", "O(n)", "O(1)", "—"],
    ],
    code: `def maxSubArray(nums):
    current_sum = nums[0]
    max_sum = nums[0]
    for i in range(1, len(nums)):
        current_sum = max(nums[i], current_sum + nums[i])
        max_sum = max(max_sum, current_sum)
    return max_sum
`,
    call: `maxSubArray([-2, 1, -3, 4, -1, 2, 1, -5, 4])`,
    tests: [`maxSubArray([-3, -2, -5, -1])`, `maxSubArray([5, 4, -1, 7, 8])`],
    viz: [{ kind: "array", v: "nums", ptr: ["i"] }],
    whatIf: [
      { q: "What if both start at 0?", find: "    current_sum = nums[0]\n    max_sum = nums[0]\n    for i in range(1, len(nums)):", repl: "    current_sum = 0\n    max_sum = 0\n    for i in range(0, len(nums)):", why: "All-negative input returns 0 — but the subarray must be non-empty (answer -1)." },
      { q: "What if we always extend (never restart)?", find: "current_sum = max(nums[i], current_sum + nums[i])", repl: "current_sum = current_sum + nums[i]", why: "A negative running sum keeps dragging the next numbers down — that's just a prefix sum." },
    ],
    tips: ["Rule: start both with nums[0], never 0.", "Why restart? A negative running sum only drags the next numbers down."],
    say: "Kadane: at each index either extend the current subarray or restart — O(n), O(1).",
  },
  {
    id: "55", order: 93, lc: 55, title: "Jump Game", world: "greedy", pattern: "greedy", diff: "Medium",
    summary: "nums[i] is the max jump from i. Can you reach the last index from index 0?",
    example: "[2, 3, 1, 1, 4] → True · [3, 2, 1, 0, 4] → False",
    approaches: [
      ["DP", "reachable[i] from every earlier j", "O(n²)", "O(n)", "slow"],
      ["Greedy ✔", "track the farthest reachable index", "O(n)", "O(1)", "—"],
    ],
    code: `def canJump(nums):
    farthest = 0
    for i, jump in enumerate(nums):
        if i > farthest:
            return False
        farthest = max(farthest, i + jump)
    return True
`,
    call: `canJump([3, 2, 1, 0, 4])`,
    tests: [`canJump([2, 3, 1, 1, 4])`, `canJump([0])`, `canJump([0, 1])`],
    viz: [{ kind: "array", v: "nums", ptr: ["i", "farthest"] }],
    whatIf: [
      { q: "What if we forget the 'stuck' check?", find: "        if i > farthest:\n            return False\n", repl: "", why: "You'd keep jumping from indices you can't actually reach." },
    ],
    tips: ["Alternative: walk backwards moving the 'goal' left."],
  },
  {
    id: "45", order: 94, lc: 45, title: "Jump Game II", world: "greedy", pattern: "greedy", diff: "Medium",
    summary: "Return the minimum number of jumps to reach the last index (always reachable).",
    example: "[2, 3, 1, 1, 4] → 2",
    approaches: [["Greedy BFS ✔", "levels: current window end and farthest reach; jump when you pass the window", "O(n)", "O(1)", "—"]],
    code: `def jump(nums):
    jumps = 0
    cur_end = 0
    farthest = 0
    for i in range(len(nums) - 1):
        farthest = max(farthest, i + nums[i])
        if i == cur_end:
            jumps += 1
            cur_end = farthest
    return jumps
`,
    call: `jump([2, 3, 1, 1, 4])`,
    tests: [`jump([2, 3, 0, 1, 4])`, `jump([0])`, `jump([1, 2, 3])`],
    viz: [{ kind: "array", v: "nums", ptr: ["i", "cur_end", "farthest"] }],
    whatIf: [
      { q: "What if the loop includes the last index?", find: "for i in range(len(nums) - 1):", repl: "for i in range(len(nums)):", why: "Standing on the last index you don't need another jump — but i == cur_end may count one." },
    ],
    tips: ["Think of it as BFS where each 'level' is a range of indices."],
  },
  {
    id: "763", order: 95, lc: 763, title: "Partition Labels", world: "greedy", pattern: "greedy", diff: "Medium",
    summary: "Split the string into as many parts as possible so each letter appears in only one part; return part sizes.",
    example: '"ababcbacadefegdehijhklij" → [9, 7, 8]',
    approaches: [["Greedy ✔", "last index of each letter; extend the part end; cut when i reaches it", "O(n)", "O(26)", "—"]],
    code: `def partitionLabels(s):
    last = {ch: i for i, ch in enumerate(s)}
    res = []
    start = end = 0
    for i, ch in enumerate(s):
        end = max(end, last[ch])
        if i == end:
            res.append(end - start + 1)
            start = i + 1
    return res
`,
    call: `partitionLabels("ababcbacadefegdehijhklij")`,
    tests: [`partitionLabels("eccbbbbdec")`, `partitionLabels("abc")`],
    whatIf: [
      { q: "What if end = last[ch] (no max)?", find: "end = max(end, last[ch])", repl: "end = last[ch]", why: "A later letter with an earlier last-index would shrink the part — cutting too early." },
    ],
    tips: ["dict comprehension keeps the LAST index because later writes win."],
  },
  {
    id: "846", order: 96, lc: 846, title: "Hand of Straights", world: "greedy", pattern: "greedy", alt: "freq", diff: "Medium",
    summary: "Can the cards be split into groups of groupSize consecutive values?",
    example: "[1,2,3,6,2,3,4,7,8], groupSize 3 → True",
    approaches: [["Greedy ✔", "Counter; always start a group at the smallest remaining card", "O(n log n)", "O(n)", "—"]],
    code: `def isNStraightHand(hand, groupSize):
    if len(hand) % groupSize:
        return False
    count = Counter(hand)
    for x in sorted(count):
        need = count[x]
        if need > 0:
            for y in range(x, x + groupSize):
                if count[y] < need:
                    return False
                count[y] -= need
    return True
`,
    call: `isNStraightHand([1, 2, 3, 6, 2, 3, 4, 7, 8], 3)`,
    tests: [`isNStraightHand([1, 2, 3, 4, 5], 4)`, `isNStraightHand([1, 1, 2, 2, 3, 3], 3)`, `isNStraightHand([3, 2, 1, 2, 3, 4], 3)`],
    whatIf: [
      { q: "What if we don't process in sorted order?", find: "    for x in sorted(count):", repl: "    for x in list(count):", why: "The smallest card can ONLY start a group; starting from a middle card may leave the small one stranded." },
    ],
    tips: ["The smallest remaining card has no choice — that's what makes greedy safe."],
  },
  {
    id: "134", order: 97, lc: 134, title: "Gas Station", world: "greedy", pattern: "greedy", diff: "Medium",
    summary: "Find the starting station index to complete the circuit once, or -1 (answer is unique).",
    example: "gas [1,2,3,4,5], cost [3,4,5,1,2] → 3",
    approaches: [
      ["Brute", "simulate from every start", "O(n²)", "O(1)", "slow"],
      ["Greedy ✔", "if total gas < total cost → -1; else reset start when the tank goes negative", "O(n)", "O(1)", "—"],
    ],
    code: `def canCompleteCircuit(gas, cost):
    if sum(gas) < sum(cost):
        return -1
    tank = 0
    start = 0
    for i in range(len(gas)):
        tank += gas[i] - cost[i]
        if tank < 0:
            tank = 0
            start = i + 1
    return start
`,
    call: `canCompleteCircuit([1, 2, 3, 4, 5], [3, 4, 5, 1, 2])`,
    tests: [`canCompleteCircuit([2, 3, 4], [3, 4, 3])`, `canCompleteCircuit([5], [4])`],
    viz: [{ kind: "array", v: "gas", ptr: ["i", "start"] }],
    whatIf: [
      { q: "What if we skip the total check?", find: "    if sum(gas) < sum(cost):\n        return -1\n", repl: "", why: "Then a start index is returned even when the trip is impossible." },
    ],
    tips: ["If you run dry between a and b, no station between them can be the start either."],
  },
  {
    id: "1899", order: 98, lc: 1899, title: "Merge Triplets to Form Target Triplet", world: "greedy", pattern: "greedy", diff: "Medium",
    summary: "Merging takes the element-wise max of two triplets. Can you obtain exactly target?",
    example: "[[2,5,3],[1,8,4],[1,7,5]], target [2,7,5] → True",
    approaches: [["Greedy ✔", "ignore triplets with any value > target; check the rest can supply each target value", "O(n)", "O(1)", "—"]],
    code: `def mergeTriplets(triplets, target):
    good = set()
    for t in triplets:
        if t[0] > target[0] or t[1] > target[1] or t[2] > target[2]:
            continue
        for i in range(3):
            if t[i] == target[i]:
                good.add(i)
    return len(good) == 3
`,
    call: `mergeTriplets([[2, 5, 3], [1, 8, 4], [1, 7, 5]], [2, 7, 5])`,
    tests: [`mergeTriplets([[3, 4, 5], [4, 5, 6]], [3, 2, 5])`, `mergeTriplets([[2, 5, 3], [2, 3, 4], [1, 2, 5], [5, 2, 3]], [5, 5, 5])`, `mergeTriplets([[2, 1, 1], [1, 2, 1], [3, 1, 2]], [2, 2, 2])`],
    whatIf: [
      { q: "What if we don't skip 'too big' triplets?", find: "        if t[0] > target[0] or t[1] > target[1] or t[2] > target[2]:\n            continue\n", repl: "", why: "max() never decreases — using a triplet with an oversized value ruins the target forever." },
    ],
    tips: ["Unsafe triplets can never be used; safe ones can always be merged freely."],
  },
  {
    id: "678", order: 99, lc: 678, title: "Valid Parenthesis String", world: "greedy", pattern: "greedy", diff: "Medium", boss: true,
    summary: "'*' can be '(', ')' or empty. Is the string valid?",
    example: '"(*))" → True · "(*()" → True · ")(" → False',
    approaches: [
      ["Backtracking", "try all 3 options for each *", "O(3ⁿ)", "O(n)", "explodes"],
      ["Greedy range ✔", "track min and max possible open count", "O(n)", "O(1)", "—"],
    ],
    code: `def checkValidString(s):
    lo = hi = 0
    for ch in s:
        if ch == "(":
            lo += 1
            hi += 1
        elif ch == ")":
            lo -= 1
            hi -= 1
        else:
            lo -= 1
            hi += 1
        if hi < 0:
            return False
        lo = max(lo, 0)
    return lo == 0
`,
    call: `checkValidString("(*))")`,
    tests: [`checkValidString("(*()")`, `checkValidString(")(")`, `checkValidString("(((*")`],
    whatIf: [
      { q: "What if lo can go negative?", find: "        lo = max(lo, 0)\n", repl: "", why: "A negative minimum would mean we closed more than we opened — impossible; clamp to 0." },
      { q: "What if we return hi == 0?", find: "    return lo == 0", repl: "    return hi == 0", why: "hi is the most-optimistic count; validity needs the possibility of 0 open, i.e. lo == 0." },
    ],
    tips: ["Keep a RANGE [lo, hi] of possible open-bracket counts."],
  },
];
