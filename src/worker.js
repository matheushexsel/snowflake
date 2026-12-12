const { parentPort, workerData } = require('worker_threads');
const { generate, flakeOnly } = require('./generate');
let last = -1;
const progress = f => { const p = Math.floor(f * 100); if (p > last) { last = p; parentPort.postMessage({ progress: p }); } };
(async () => {
  try {
    const r = workerData.kind === 'flake' ? await flakeOnly(workerData.request) : await generate(workerData.request, workerData.opt, progress);
    parentPort.postMessage({ ok: true, png: r.png, preview: r.preview, info: r.info });
  } catch (e) { parentPort.postMessage({ ok: false, error: e.message }); }
})();
