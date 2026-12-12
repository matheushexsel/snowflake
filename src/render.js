// Turns a grown crystal into a high-resolution image on pure black.
//
// The look imitates dark-field snowflake photomicrography: the crystal is a
// thin, clear slab of ice, so flat faces stay almost invisible while every
// sloped surface — rims, ribs, ridges, growth steps — catches the light.
// We therefore build a thickness (height) field for the ice and shade it by
// its slope, with two coloured lights for specular glints.

const SQ3 = Math.sqrt(3) / 2;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function hexBlur(a, M, passes) {
  let b = new Float32Array(a.length);
  for (let p = 0; p < passes; p++) {
    for (let y = 1; y < M - 1; y++)
      for (let i = y * M + 1, e = y * M + M - 1; i < e; i++)
        b[i] = (2 * a[i] + a[i + 1] + a[i - 1] + a[i + M] + a[i - M] + a[i + M - 1] + a[i - M + 1]) * 0.125;
    const t = a; a = b; b = t;
  }
  return a;
}

function upsample(a, M, k) {
  const F = (M - 1) * k + 1, out = new Float32Array(F * F);
  for (let y = 0; y < F; y++) {
    const fy = y / k, y0 = Math.min(M - 2, fy | 0), ty = fy - y0;
    for (let x = 0; x < F; x++) {
      const fx = x / k, x0 = Math.min(M - 2, fx | 0), tx = fx - x0, i = y0 * M + x0;
      out[y * F + x] = (a[i] * (1 - tx) + a[i + 1] * tx) * (1 - ty) + (a[i + M] * (1 - tx) + a[i + M + 1] * tx) * ty;
    }
  }
  return { data: out, F };
}

// small deterministic PRNG + smooth value noise (asymmetric: real crystals are never perfect)
function mulberry(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function noiseField(F, cell, rnd) {
  const G = Math.ceil(F / cell) + 2, g = new Float32Array(G * G);
  for (let i = 0; i < g.length; i++) g[i] = rnd() - 0.5;
  const out = new Float32Array(F * F);
  for (let y = 0; y < F; y++) {
    const fy = y / cell, y0 = fy | 0; let ty = fy - y0; ty = ty * ty * (3 - 2 * ty);
    for (let x = 0; x < F; x++) {
      const fx = x / cell, x0 = fx | 0; let tx = fx - x0; tx = tx * tx * (3 - 2 * tx);
      const i = y0 * G + x0;
      out[y * F + x] = (g[i] * (1 - tx) + g[i + 1] * tx) * (1 - ty) + (g[i + G] * (1 - tx) + g[i + G + 1] * tx) * ty;
    }
  }
  return out;
}

/**
 * The crystal's outline at fine resolution, free of grid steps.
 * The simulation only says which hexagonal cells are ice, so a raw outline is a staircase
 * wherever an edge does not run along the lattice. The mask is blurred over about one cell,
 * which averages the steps away, and the edge is then re-drawn sharp on the blurred field's
 * mid-level, so the outline is a smooth curve but still crisp.
 * Shapes that come with their own sub-cell coverage (`cov`) need less smoothing.
 * Returns 0 (air) … 1 (ice), crossing 0.5 on the outline.
 */
function outline(mask, cov, M, K, F) {
  const coarse = hexBlur(Float32Array.from(cov || mask), M, cov ? 2 : OUTLINE.coarse);
  const phi = hexBlur(upsample(coarse, M, K).data, F, OUTLINE.fine);
  const c = cov ? 0.5 : OUTLINE.level, w = OUTLINE.width;
  for (let i = 0; i < phi.length; i++) phi[i] = smooth(c - w, c + w, phi[i]);
  return phi;
}
const OUTLINE = { coarse: +(process.env.OL_COARSE || 3), fine: +(process.env.OL_FINE || 5), level: +(process.env.OL_LEVEL || 0.43), width: +(process.env.OL_WIDTH || 0.17) };

/** Build the fine-resolution ice fields once per crystal; reuse for preview and print. */
function prepare(sim, seed = 1) {
  const { R, W, frozenAt, mass: simMass, radius, cover } = sim;
  const pad = 10, half = radius + pad, M = 2 * half + 1;
  const mask = new Float32Array(M * M), mass = new Float32Array(M * M), dist = new Float32Array(M * M);
  const cov = cover ? new Float32Array(M * M) : null;
  for (let r = -half; r <= half; r++)
    for (let q = -half; q <= half; q++) {
      const f = frozenAt[(r + R) * W + q + R], i = (r + half) * M + q + half;
      if (Math.abs(q) >= R || Math.abs(r) >= R) continue;
      mask[i] = f >= 0 ? 1 : 0;
      if (cover) cov[i] = cover[(r + R) * W + q + R];
      mass[i] = f >= 0 ? Math.min(3, simMass[(r + R) * W + q + R]) : 0;
    }
  // distance to the nearest edge, in cells (hex metric), capped
  const CAP = 16, off = [1, -1, M, -M, M - 1, -M + 1];
  let frontier = [];
  for (let i = 0; i < M * M; i++) if (!mask[i]) frontier.push(i); else dist[i] = CAP;
  for (let d = 1; d < CAP && frontier.length; d++) {
    const nxt = [];
    for (const i of frontier) for (const o of off) {
      const j = i + o;
      if (j >= 0 && j < M * M && dist[j] === CAP && mask[j]) { dist[j] = d; nxt.push(j); }
    }
    frontier = nxt;
  }
  // Thickness of the ice: the simulated ice mass (ridges, ribs and sector lines are where
  // the model deposited more ice), with a rounded rim where the plate meets the air.
  const massS = hexBlur(mass, M, 6), distS = hexBlur(Float32Array.from(dist), M, 2); // smoothed: no grid steps in the rim
  const h = new Float32Array(M * M);
  for (let i = 0; i < M * M; i++) {
    if (!mask[i]) continue;
    const slab = 1 - Math.exp(-distS[i] / 2.6);
    h[i] = 0.42 * slab + 0.30 * massS[i];
    if (sim.detail) h[i] += sim.detail[(Math.floor(i / M) - half + R) * W + (i % M) - half + R] * Math.min(1, dist[i] / 3);
  }
  const K = 3;
  const up = upsample(hexBlur(h, M, 1), M, K), F = up.F;
  const hf = hexBlur(up.data, F, 2);
  const mf = outline(mask, cov, M, K, F);
  // surface micro-texture (frost grain), not six-fold symmetric
  const rnd = mulberry(seed);
  const n1 = noiseField(F, 5, rnd), n2 = noiseField(F, 17, rnd);
  for (let i = 0; i < F * F; i++) hf[i] = (hf[i] + 0.002 * n1[i] + 0.012 * n2[i]) * smooth(0.3, 0.72, mf[i]);
  // cartesian gradient of the height field (per cell unit)
  const gx = new Float32Array(F * F), gy = new Float32Array(F * F);
  for (let y = 1; y < F - 1; y++) for (let i = y * F + 1; i < y * F + F - 1; i++) {
    const hq = (hf[i + 1] - hf[i - 1]) * 0.5 * K, hr = (hf[i + F] - hf[i - F]) * 0.5 * K;
    gx[i] = hq; gy[i] = (hr - hq * 0.5) / SQ3;
  }
  // frame the crystal on its own bounding box (triangles and columns are not centred on the seed)
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let r = -half; r <= half; r++) for (let q = -half; q <= half; q++) {
    if (!mask[(r + half) * M + q + half]) continue;
    const x = q + r / 2, y = r * SQ3;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  let ext = 0;
  for (let r = -half; r <= half; r++) for (let q = -half; q <= half; q++) {
    if (!mask[(r + half) * M + q + half]) continue;
    const dx = q + r / 2 - cx, dy = r * SQ3 - cy, d2 = dx * dx + dy * dy;
    if (d2 > ext) ext = d2;
  }
  return { F, K, half, radius, hf, mf, gx, gy, cx, cy, extent: Math.sqrt(ext) };
}

const clampf = (x, a, b) => (x < a ? a : x > b ? b : x);
// exposure with a gentle toe: shadows stay black, highlights roll off to white
const tone = x => { const e = 1 - Math.exp(-2.9 * x); return e * e * (3 - 2 * e) * 0.35 + e * 0.65; };

/**
 * @param {object} [view] { rot: radians to rotate the crystal, twin: overlay a second copy turned 30° (twelve-branched star) }
 * @returns {{data:Buffer,size:number}} RGB on pure black
 */
function renderFlake(prep, size, tint = [0.74, 0.88, 1.0], view = {}) {
  const { F, K, half, hf, mf, gx, gy, cx, cy, extent } = prep;
  const out = Buffer.alloc(size * size * 3);
  const scale = (extent + 5) / (size / 2 * 0.985); // cells per pixel
  const c = size / 2;
  const S = 7.5; // relief strength
  // lights (unit vectors): key from upper-left, cool fill from lower-right
  const L1 = [-0.52, -0.62, 0.59], L2 = [0.60, 0.55, 0.58];
  const rot = view.rot || 0, cr = Math.cos(rot), sr = Math.sin(rot);
  const twin = !!view.twin, ct = Math.cos(Math.PI / 6), st = Math.sin(Math.PI / 6), tw = 0.93;
  // the outline is antialiased over about 1.3 output pixels, whatever the print size
  const hw = Math.min(0.46, Math.max(0.1, 0.8 * scale));
  let m, h, nx, ny;
  // sample the ice fields at crystal coordinates (X, Y); returns false outside the data
  const sample = (X, Y) => {
    const r = Y / SQ3, fy = (r + half) * K, fx = (X - r / 2 + half) * K;
    if (fy < 1 || fy >= F - 2 || fx < 1 || fx >= F - 2) { m = 0; return false; }
    const y0 = fy | 0, ty = fy - y0, x0 = fx | 0, tx = fx - x0, i = y0 * F + x0;
    const w00 = (1 - tx) * (1 - ty), w10 = tx * (1 - ty), w01 = (1 - tx) * ty, w11 = tx * ty;
    m = mf[i] * w00 + mf[i + 1] * w10 + mf[i + F] * w01 + mf[i + F + 1] * w11;
    if (m < 0.03) return false;
    h = hf[i] * w00 + hf[i + 1] * w10 + hf[i + F] * w01 + hf[i + F + 1] * w11;
    nx = gx[i] * w00 + gx[i + 1] * w10 + gx[i + F] * w01 + gx[i + F + 1] * w11;
    ny = gy[i] * w00 + gy[i + 1] * w10 + gy[i + F] * w01 + gy[i + F + 1] * w11;
    return true;
  };
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const sx = (px + 0.5 - c) * scale, sy = (py + 0.5 - c) * scale;
      // screen → crystal: undo the view rotation, then offset to the crystal's centre
      const X = sx * cr + sy * sr, Y = -sx * sr + sy * cr;
      let M_ = 0, H = 0, GX = 0, GY = 0;
      if (sample(X + cx, Y + cy)) { M_ = m; H = h; GX = nx; GY = ny; }
      if (twin) {
        const X2 = (X * ct + Y * st) / tw, Y2 = (-X * st + Y * ct) / tw;
        if (sample(X2 + cx, Y2 + cy)) {
          // the second crystal lies on top; its gradient turns back with it
          const g2x = nx * ct - ny * st, g2y = nx * st + ny * ct;
          if (m > M_) M_ = m;
          H += h; GX += g2x; GY += g2y;
        }
      }
      if (M_ < 0.03) continue;
      // gradient back to screen axes, then to a surface normal
      const nxs = -(GX * cr - GY * sr) * S, nys = -(GX * sr + GY * cr) * S;
      const cover = smooth(0.5 - hw, 0.5 + hw, M_);
      const inv = 1 / Math.sqrt(nxs * nxs + nys * nys + 1);
      const sl2 = 1 - inv * inv;                              // sin² of the surface tilt
      // Dark-field photomicrograph: the crystal is clear ice on black. Flat faces pass the
      // light straight through and stay dark; only tilted ice (edges, ridges, ribs) throws
      // light into the lens.
      const scat = Math.pow(sl2, 0.72);
      // The lamp ring is not one colour: ice facing the key lamp scatters near-white, ice
      // facing away picks up the cooler, bluer side, with a trace of violet across the axis.
      const nl = Math.sqrt(nxs * nxs + nys * nys) + 1e-6, ux = nxs / nl, uy = nys / nl;
      const k1 = 0.5 + 0.5 * (ux * -0.64 + uy * -0.77);       // 1 facing the key lamp, 0 facing away
      const k2 = ux * 0.77 + uy * -0.64;                      // across the lamp axis
      let cR = 0.36 + 0.64 * k1, cG = 0.62 + 0.38 * k1, cB = 1.0;
      cR += 0.16 * Math.max(0, k2) * (1 - k1); cG -= 0.05 * Math.max(0, k2); // violet trace
      cG += 0.05 * Math.max(0, -k2) * (1 - k1);                             // cyan trace
      const d1 = Math.max(0, (nxs * L1[0] + nys * L1[1] + L1[2]) * inv);
      const d2 = Math.max(0, (nxs * L2[0] + nys * L2[1] + L2[2]) * inv);
      const s1 = Math.pow(d1, 26) * sl2 * 5.5, s2 = Math.pow(d2, 14) * sl2 * 2.0; // glints
      const rim = smooth(0.38, 0.5, M_) * (1 - smooth(0.5, 0.8, M_)); // the outline of the ice
      // light falls off across the field, so one side of the crystal is brighter
      const fall = 1 + 0.32 * clampf(-(sx * 0.64 + sy * 0.77) / (extent + 1), -1, 1);
      // clear ice: a faint deep-blue glow that grows with thickness
      const glow = (0.012 + 0.016 * Math.min(H, 2.2)) * fall;
      const lit = (1.25 * scat + 0.30 * rim) * fall;
      const R_ = glow * 0.46 * tint[0] / 0.74 + lit * cR * (0.55 + 0.45 * tint[0] / 0.74) + s1 + s2 * 0.35;
      const G_ = glow * 0.68 * tint[1] / 0.88 + lit * cG + s1 + s2 * 0.6;
      const B_ = glow * 1.00 + lit * cB + s1 * 1.02 + s2 * 1.0;
      // filmic tone: deep blacks, long highlight roll-off to pure white
      const o = (py * size + px) * 3;
      out[o] = 255 * cover * tone(R_);
      out[o + 1] = 255 * cover * tone(G_);
      out[o + 2] = 255 * cover * tone(B_);
    }
  }
  return { data: out, size };
}

module.exports = { prepare, renderFlake, hexBlur };
