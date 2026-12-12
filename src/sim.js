// Snow-crystal growth simulator.
// Reiter's hexagonal cellular automaton (vapour diffusion + freezing at the
// crystal boundary), extended so the growth parameters change over time —
// the same way a real crystal's shape records the changing air it fell through.
//
// Hex grid in axial coordinates (q, r), stored in a square array.
// The domain is a hexagon so that perfect six-fold symmetry is preserved.

/**
 * @param {object} o
 * @param {number} o.R        grid radius in cells
 * @param {number} o.beta     background vapour level (0..1)
 * @param {(p:number)=>{gamma:number, alpha:number, pulse:number}} o.schedule
 *        growth conditions as a function of progress p in [0,1]
 * @param {number} o.stages   number of schedule stages (pulses fire on stage change)
 */
function grow({ R, beta, schedule, stages, maxSteps = 30000, fill = 0.62 }) {
  const W = 2 * R + 1;
  const N = W * W;
  let s = new Float32Array(N).fill(beta);
  let next = new Float32Array(N).fill(beta);   // boundary ring stays at beta in both buffers
  const u = new Float32Array(N).fill(beta);
  const frozenAt = new Int32Array(N).fill(-1); // step at which the cell froze
  const recept = new Uint8Array(N);            // frozen, or touching a frozen cell
  const o1 = 1, o2 = W, o3 = W - 1;            // neighbour offsets: ±1, ±W, ±(W-1)

  // row extents of the hexagonal interior (distance < R)
  const lim = R - 1;
  const rowStart = new Int32Array(2 * lim + 1), rowEnd = new Int32Array(2 * lim + 1);
  for (let r = -lim; r <= lim; r++) {
    const base = (r + R) * W + R;
    rowStart[r + lim] = base + Math.max(-lim, -lim - r);
    rowEnd[r + lim] = base + Math.min(lim, lim - r);
  }
  const freeze = (i, step) => {
    frozenAt[i] = step;
    recept[i] = recept[i + o1] = recept[i - o1] = recept[i + o2] = recept[i - o2] = recept[i + o3] = recept[i - o3] = 1;
  };

  const c = R * W + R;
  s[c] = 1; freeze(c, 0);
  let radius = 0;
  const target = Math.floor(R * fill);
  let lastStage = 0, step = 0;
  const newly = [];

  for (; step < maxSteps && radius < target; step++) {
    const p = radius / target;
    const cond = schedule(p);
    const stage = Math.min(stages - 1, Math.floor(p * stages));
    if (stage !== lastStage) {
      // Humidity change between stages: a vapour pulse (or drought) in the air.
      const d = cond.pulse;
      if (d !== 0)
        for (let k = 0; k < rowStart.length; k++)
          for (let i = rowStart[k], e = rowEnd[k]; i <= e; i++)
            if (s[i] < 1) { const v = s[i] + d; s[i] = v < 0 ? 0 : v > 0.98 ? 0.98 : v; }
      lastStage = stage;
    }
    const gamma = cond.gamma;
    const a = cond.alpha / 12; // alpha/2 * (1/6)

    for (let k = 0; k < rowStart.length; k++)
      for (let i = rowStart[k], e = rowEnd[k]; i <= e; i++) u[i] = recept[i] ? 0 : s[i];

    for (let k = 0; k < rowStart.length; k++) {
      for (let i = rowStart[k], e = rowEnd[k]; i <= e; i++) {
        const ui = u[i];
        let v = ui + a * (u[i + o1] + u[i - o1] + u[i + o2] + u[i - o2] + u[i + o3] + u[i - o3] - 6 * ui);
        if (recept[i]) {
          v += s[i] + gamma;
          if (v >= 1 && frozenAt[i] < 0) newly.push(i);
        }
        next[i] = v;
      }
    }
    if (newly.length) {
      for (let n = 0; n < newly.length; n++) {
        const i = newly[n];
        freeze(i, step + 1);
        const q = (i % W) - R, r = ((i / W) | 0) - R;
        const d = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
        if (d > radius) radius = d;
      }
      newly.length = 0;
    }
    const t = s; s = next; next = t;
  }
  return { R, W, s, frozenAt, steps: step, radius };
}

module.exports = { grow };
