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

/** Build the fine-resolution ice fields once per crystal; reuse for preview and print. */
function prepare(sim, seed = 1) {
  const { R, W, frozenAt, radius, steps } = sim;
  const pad = 10, half = radius + pad, M = 2 * half + 1;
  const mask = new Float32Array(M * M), band = new Float32Array(M * M), dist = new Float32Array(M * M);
  for (let r = -half; r <= half; r++)
    for (let q = -half; q <= half; q++) {
      const f = frozenAt[(r + R) * W + q + R], i = (r + half) * M + q + half;
      mask[i] = f >= 0 ? 1 : 0;
      band[i] = f >= 0 ? f / steps : 1;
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
  // ribs: the medial axis of every arm and branch carries a raised ridge
  const rib = new Float32Array(M * M);
  for (let y = 1; y < M - 1; y++) for (let i = y * M + 1; i < y * M + M - 1; i++) {
    const d = dist[i];
    if (d < 2) continue;
    let top = true; for (const o of off) if (dist[i + o] > d) { top = false; break; }
    if (top) rib[i] = Math.min(1, d / 5);
  }
  const ribS = hexBlur(rib, M, 1), bandS = hexBlur(band, M, 2);
  const h = new Float32Array(M * M);
  for (let i = 0; i < M * M; i++) {
    if (!mask[i]) continue;
    const d = dist[i];
    const slab = 1 - Math.exp(-d / 2.0);                       // rounded rim, flat plateau
    const steps_ = 0.5 + 0.5 * Math.cos(bandS[i] * Math.PI * 2 * 22); // growth terraces
    const hollow = d > 4 ? -0.10 * smooth(4, 9, d) : 0;         // large plates are slightly dished
    h[i] = 0.62 * slab + 1.1 * ribS[i] + 0.09 * steps_ * slab + 0.22 * (1 - bandS[i]) * slab + hollow;
  }
  const K = 3;
  const up = upsample(hexBlur(h, M, 1), M, K), F = up.F;
  const hf = hexBlur(up.data, F, 3);
  const mf = hexBlur(upsample(hexBlur(Float32Array.from(mask), M, 1), M, K).data, F, 3);
  // surface micro-texture (frost grain), not six-fold symmetric
  const rnd = mulberry(seed);
  const n1 = noiseField(F, 5, rnd), n2 = noiseField(F, 17, rnd);
  for (let i = 0; i < F * F; i++) hf[i] = (hf[i] + 0.006 * n1[i] + 0.02 * n2[i]) * smooth(0.3, 0.72, mf[i]);
  // cartesian gradient of the height field (per cell unit)
  const gx = new Float32Array(F * F), gy = new Float32Array(F * F);
  for (let y = 1; y < F - 1; y++) for (let i = y * F + 1; i < y * F + F - 1; i++) {
    const hq = (hf[i + 1] - hf[i - 1]) * 0.5 * K, hr = (hf[i + F] - hf[i - F]) * 0.5 * K;
    gx[i] = hq; gy[i] = (hr - hq * 0.5) / SQ3;
  }
  return { F, K, half, radius, hf, mf, gx, gy };
}

/** @returns {{data:Buffer,size:number}} RGB on pure black */
function renderFlake(prep, size, tint = [0.74, 0.88, 1.0]) {
  const { F, K, half, radius, hf, mf, gx, gy } = prep;
  const out = Buffer.alloc(size * size * 3);
  const scale = (radius + 5) / (size / 2 * 0.985); // cells per pixel
  const c = size / 2;
  const S = 7.5; // relief strength
  // lights (unit vectors): key from upper-left, cool fill from lower-right
  const L1 = [-0.52, -0.62, 0.59], L2 = [0.60, 0.55, 0.58];
  for (let py = 0; py < size; py++) {
    const Y = (py + 0.5 - c) * scale, r = Y / SQ3, fy = (r + half) * K;
    if (fy < 1 || fy >= F - 2) continue;
    const y0 = fy | 0, ty = fy - y0;
    for (let px = 0; px < size; px++) {
      const X = (px + 0.5 - c) * scale, fx = (X - r / 2 + half) * K;
      if (fx < 1 || fx >= F - 2) continue;
      const x0 = fx | 0, tx = fx - x0, i = y0 * F + x0;
      const w00 = (1 - tx) * (1 - ty), w10 = tx * (1 - ty), w01 = (1 - tx) * ty, w11 = tx * ty;
      const m = mf[i] * w00 + mf[i + 1] * w10 + mf[i + F] * w01 + mf[i + F + 1] * w11;
      if (m < 0.3) continue;
      const cover = smooth(0.38, 0.6, m);
      const h = hf[i] * w00 + hf[i + 1] * w10 + hf[i + F] * w01 + hf[i + F + 1] * w11;
      const nx = -(gx[i] * w00 + gx[i + 1] * w10 + gx[i + F] * w01 + gx[i + F + 1] * w11) * S;
      const ny = -(gy[i] * w00 + gy[i + 1] * w10 + gy[i + F] * w01 + gy[i + F + 1] * w11) * S;
      const inv = 1 / Math.sqrt(nx * nx + ny * ny + 1);
      const sl2 = 1 - inv * inv;                              // sin² of the surface tilt
      const dark = Math.pow(sl2, 0.8);                        // dark-field: only tilted ice scatters light
      const d1 = Math.max(0, (nx * L1[0] + ny * L1[1] + L1[2]) * inv);
      const d2 = Math.max(0, (nx * L2[0] + ny * L2[1] + L2[2]) * inv);
      const s1 = Math.pow(d1, 22) * sl2 * 4.5, s2 = Math.pow(d2, 12) * sl2 * 2.2;
      const rim = smooth(0.38, 0.5, m) * (1 - smooth(0.5, 0.78, m)); // thin bright outline
      const body = 0.05 + 0.07 * h;
      const base = body + 1.05 * dark + 0.75 * rim;
      let R_ = base * tint[0] + s1 + s2 * 0.30;
      let G_ = base * tint[1] + s1 + s2 * 0.55;
      let B_ = base * tint[2] + s1 * 1.02 + s2 * 1.0;
      const o = (py * size + px) * 3;
      out[o] = 255 * cover * (1 - Math.exp(-1.9 * R_));
      out[o + 1] = 255 * cover * (1 - Math.exp(-1.9 * G_));
      out[o + 2] = 255 * cover * (1 - Math.exp(-1.9 * B_));
    }
  }
  return { data: out, size };
}

module.exports = { prepare, renderFlake };
