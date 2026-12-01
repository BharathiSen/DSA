"""Builds src/data/companies.json from the open-source dataset
https://github.com/liquidslr/leetcode-company-wise-problems (CSV per company).

usage: python -I scripts/companies.py <path-to-cloned-repo> <problems.json> <out.json>

Only problems that are in the tracker/notebook are kept. Matching is by LeetCode URL slug.
"""
import csv, json, os, re, sys

repo, probs_path, out_path = sys.argv[1], sys.argv[2], sys.argv[3]
problems = json.load(open(probs_path, encoding="utf-8"))["problems"]

# title → slug, with overrides where LeetCode's slug differs from our display title
OVERRIDE = {
    "387": "first-unique-character-in-a-string",
    "303": "range-sum-query-immutable",
    "325": "maximum-size-subarray-sum-equals-k",
    "1": "two-sum",
    "167": "two-sum-ii-input-array-is-sorted",
    "15": "3sum",
    "34": "find-first-and-last-position-of-element-in-sorted-array",
    "105": "construct-binary-tree-from-preorder-and-inorder-traversal",
    "235": "lowest-common-ancestor-of-a-binary-search-tree",
    "138": "copy-list-with-random-pointer",
    "208": "implement-trie-prefix-tree",
    "211": "design-add-and-search-words-data-structure",
    "323": "number-of-connected-components-in-an-undirected-graph",
    "309": "best-time-to-buy-and-sell-stock-with-cooldown",
    "50": "powx-n",
    "1899": "merge-triplets-to-form-target-triplet",
    "2164": "sort-even-and-odd-indices-independently",
    "1768": "merge-strings-alternately",
    "26": "remove-duplicates-from-sorted-array",
    "271": "encode-and-decode-strings",
    "2013": "detect-squares",
    "1448": "count-good-nodes-in-binary-tree",
    "131": "palindrome-partitioning",
    "17": "letter-combinations-of-a-phone-number",
}

def slugify(t):
    t = t.lower().replace("—", " ").replace("&", " ")
    t = re.sub(r"\(.*?\)", "", t)
    t = re.sub(r"[^a-z0-9]+", "-", t).strip("-")
    return t

want = {}
for p in problems:
    if not p.get("lc"):
        continue
    want[OVERRIDE.get(p["id"], slugify(p["title"]))] = p["id"]

FILES = [("1. Thirty Days.csv", 0), ("2. Three Months.csv", 1), ("3. Six Months.csv", 2), ("4. More Than Six Months.csv", 3)]
result = {}
seen_slugs = set()
for company in sorted(os.listdir(repo)):
    d = os.path.join(repo, company)
    if not os.path.isdir(d) or company.startswith("."):
        continue
    allf = os.path.join(d, "5. All.csv")
    if not os.path.exists(allf):
        continue
    recency = {}
    for fname, rank in FILES:
        f = os.path.join(d, fname)
        if not os.path.exists(f):
            continue
        with open(f, encoding="utf-8", errors="replace") as fh:
            for row in csv.DictReader(fh):
                slug = (row.get("Link") or "").rstrip("/").split("/")[-1]
                if slug in want and slug not in recency:
                    recency[slug] = rank
    with open(allf, encoding="utf-8", errors="replace") as fh:
        for row in csv.DictReader(fh):
            slug = (row.get("Link") or "").rstrip("/").split("/")[-1]
            seen_slugs.add(slug)
            if slug not in want:
                continue
            try:
                freq = round(float(row.get("Frequency") or 0), 1)
            except ValueError:
                freq = 0.0
            result.setdefault(want[slug], []).append([company, freq, recency.get(slug, 3)])

for pid in result:
    result[pid].sort(key=lambda x: (-x[1], x[0]))

missing = [s for s in want if s not in seen_slugs]
print("matched problems:", len(result), "/", len(want))
print("slugs not found anywhere in the dataset:", missing)
json.dump({"source": "github.com/liquidslr/leetcode-company-wise-problems", "fields": ["company", "frequency (0-100)", "recency: 0=30d 1=3mo 2=6mo 3=older"], "data": result},
          open(out_path, "w", encoding="utf-8"), separators=(",", ":"))
