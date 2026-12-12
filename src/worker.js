const { parentPort, workerData } = require('worker_threads');
const { generate, flakeOnly } = require('./generate');
(async () => {
  try {
    const r = workerData.kind === 'flake' ? await flakeOnly(workerData.request) : await generate(workerData.request, workerData.opt);
    parentPort.postMessage({ ok: true, png: r.png, preview: r.preview, info: r.info });
  } catch (e) { parentPort.postMessage({ ok: false, error: e.message }); }
})();
