// Snow-crystal growth: Gravner-Griffeath mesoscopic model (native/gg.c → native/gg.wasm).
// The growth parameters change stage by stage as the crystal grows outward, the way a
// real crystal's shape records the changing air it falls through.
const fs = require('fs');
const path = require('path');
const wasmBytes = fs.readFileSync(path.join(__dirname, '..', 'native', 'gg.wasm'));

/**
 * @param {object} o
 * @param {number} o.R       grid radius (cells)
 * @param {number} o.rho     vapour density of the surrounding air
 * @param {Array}  o.stages  [{beta, alpha, theta, kappa, mu, gamma, pulse}] applied in order, each over an equal share of the radius
 * @param {number} [o.fill]  final crystal radius as a fraction of R
 * @param {number} [o.maxSteps] safety cap on total steps
 * @param {function} [o.onProgress] called with 0..1 as the crystal approaches its final radius
 */
function grow({ R, rho, stages, fill = 0.8, maxSteps = 110000, onProgress }) {
  const { exports: x } = new WebAssembly.Instance(new WebAssembly.Module(wasmBytes), {});
  x.init(R, rho);
  const target = R * fill, n = stages.length;
  let budget = maxSteps;
  for (let k = 0; k < n && budget > 0; k++) {
    const s = stages[k];
    if (s.pulse && s.pulse !== 1) x.pulse(s.pulse);
    const share = Math.ceil(maxSteps / n * 2.5); // a stalled stage cannot eat the whole budget
    // run the stage in slices so progress can be reported; the steps taken are the same as in one call
    const goal = target * (k + 1) / n;
    for (let left = Math.min(budget, share); left > 0;) {
      const ask = Math.min(left, 400), did = x.run(ask, goal, s.beta, s.alpha, s.theta, s.kappa, s.mu, s.gamma);
      left -= did; budget -= did;
      if (onProgress) onProgress(Math.min(1, Math.max(Math.sqrt(x.radius2()) / target, 1 - budget / maxSteps)));
      if (did < ask) break;
    }
  }
  const W = 2 * R + 1, N = W * W;
  const mem = x.memory.buffer;
  const cw = new Float32Array(mem, x.ptrC(), N), aw = new Uint8Array(mem, x.ptrA(), N), tw = new Int32Array(mem, x.ptrT(), N);
  // unfold the simulated 30° wedge into the full crystal
  const mass = new Float32Array(N), frozenAt = new Int32Array(N).fill(-1);
  const radius = Math.ceil(Math.sqrt(x.radius2())), lim = Math.min(R - 1, radius + 2);
  for (let r = -lim; r <= lim; r++)
    for (let q = -lim; q <= lim; q++) {
      let cq = q, cr = r;
      for (let k = 0; k < 6; k++) {
        if (cr >= 0 && cq >= cr) break;
        if (cq >= 0 && cr >= cq) { const t = cq; cq = cr; cr = t; break; }
        const nq = -cr, nr = cq + cr; cq = nq; cr = nr;
      }
      const src = (cr + R) * W + cq + R;
      if (!aw[src]) continue;
      const i = (r + R) * W + q + R;
      mass[i] = cw[src]; frozenAt[i] = tw[src];
    }
  return { R, W, mass, frozenAt, steps: x.steps(), radius };
}

module.exports = { grow };
