/* Module Web Worker: loads the self-hosted Pyodide once, then runs trace/count/tests requests. */
const base = new URL("./", import.meta.url).href;
let py = null;

const ready = (async () => {
  const { loadPyodide } = await import(base + "pyodide/pyodide.mjs");
  py = await loadPyodide({ indexURL: base + "pyodide/" });
  const src = await (await fetch(base + "engine.py?v=" + Date.now())).text();
  py.runPython(src);
  postMessage({ id: 0, ready: true });
})();
ready.catch((e) => postMessage({ id: 0, fatal: String(e) }));

self.onmessage = async (e) => {
  const { id, fn, args } = e.data;
  try {
    await ready;
    py.globals.set("_ARGS", JSON.stringify(args));
    const out = py.runPython(`_dispatch(${JSON.stringify(fn)}, _ARGS)`);
    postMessage({ id, ok: true, data: JSON.parse(out) });
  } catch (err) {
    postMessage({ id, ok: false, error: String(err && err.message ? err.message : err) });
  }
};
