#!/bin/sh
# usage: sh scripts/check.sh [id-filter]
OUT="${TMPDIR:-/tmp}/dsa-quest-problems.json"
node --experimental-strip-types scripts/dump.ts > "$OUT" && PYTHONIOENCODING=utf-8 python scripts/validate.py "$OUT" "$@"
