// Dumps all problems + patterns to JSON so scripts/validate.py can execute them.
// Run: node --experimental-strip-types scripts/dump.ts > problems.json
import { PROBLEMS } from "../src/data/problems/index.ts";
import { PATTERNS } from "../src/data/patterns.ts";

process.stdout.write(JSON.stringify({ problems: PROBLEMS, patterns: PATTERNS }));
