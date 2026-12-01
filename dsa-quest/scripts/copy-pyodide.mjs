// Copies the Pyodide runtime from node_modules into public/pyodide so the site runs offline.
import { cpSync, existsSync, mkdirSync } from "node:fs";
const src = "node_modules/pyodide/";
const dst = "public/pyodide/";
const files = ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"];
if (!existsSync(src)) {
  console.error("pyodide not installed — run npm install");
  process.exit(1);
}
mkdirSync(dst, { recursive: true });
for (const f of files) if (!existsSync(dst + f)) cpSync(src + f, dst + f);
console.log("pyodide copied to public/pyodide");
