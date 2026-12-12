// Columnar snow crystals: columns, needles, capped columns and bullet rosettes.
// These grow along the crystal's c-axis and are three-dimensional, so they are not
// produced by the flat growth model. They are built as ice-thickness fields — a
// hexagonal prism seen from the side — with proportions set by the weather and
// irregularities set by the crystal's own seeded path, then lit by the same renderer.

const SQ3 = Math.sqrt(3) / 2;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// smooth seeded 1-D noise
function noise1(rand, n) {
  const g = Array.from({ length: n + 2 }, () => rand() - 0.5);
  return x => { const f = clamp(x, 0, 0.9999) * n, i = f | 0, t = f - i, u = t * t * (3 - 2 * t); return g[i] * (1 - u) + g[i + 1] * u; };
}

const line = (d, w) => Math.exp(-(d * d) / (w * w)); // a narrow ridge, d and w in grid cells

/**
 * Ice thickness of a hexagonal prism lying on a facet, seen from above.
 * u: position along the axis (-1…1 between the ends), v: across (-1…1 between the edges).
 * L, w: half-length and half-width in grid cells (so edges stay crisp at any size).
 * hollow: depth (0…1) of the conical hollows that real columns grow into their ends.
 * bands: seeded positions of growth bands across the column.
 */
function prismThickness(u, v, L, w, hollow, bands) {
  const av = Math.abs(v), au = Math.abs(u);
  let t = av < 0.5 ? 1 : 0.62;                               // top facet, and the two sloping side facets
  t += 0.8 * line((av - 0.5) * w, 2.2);                     // prism edges catch the light
  t += 0.35 * line((1 - au) * L, 2.5);                       // basal faces at the two ends
  if (hollow > 0) {
    const reach = 1 - hollow;                                // the hollow starts this far from the centre
    if (au > reach) {
      const k = (au - reach) / (1 - reach);                  // 0 at the cone tip … 1 at the open end
      const open = 0.8 * Math.pow(k, 0.85);
      const d = (open - av) * w;                             // cells inside the cone wall
      if (d > 0) {
        t -= 0.55 * smooth(0, 2.5, d);                        // the cavity is thinner ice
        t += 0.7 * line(d, 2.4);                             // bright cone wall
        const terr = (k * 7) % 1;                            // stepped terraces inside the hollow
        t += 0.3 * line((terr - 0.5) * (1 - reach) * L / 7, 1.6) * smooth(0, 6, d);
      }
    }
  }
  for (const bnd of bands) t += bnd.a * line((u - bnd.u) * L, bnd.w);
  return t;
}

function columnar(form, design) {
  const rand = design.rand;
  const R = 520, W = 2 * R + 1, N = W * W;
  const mass = new Float32Array(N), frozenAt = new Int32Array(N).fill(-1);
  const sat = design.summary.saturation / 100;
  const parts = []; // each: {ox, oy, ang, L, w, hollow, taper, point, striae, wob}
  const reach = R * 0.86;
  let type;

  const mk = (o) => ({ ox: 0, oy: 0, ang: 0, hollow: 0, taper: 0, point: 0, plate: false, bands: Array.from({ length: 2 + Math.floor(rand() * 4) }, () => ({ u: rand() * 1.6 - 0.8, a: 0.1 + 0.2 * rand(), w: 1.2 + 2 * rand() })), wob: noise1(rand, 6), ...o });

  if (form === 'needle') {
    type = 'Needle';
    const L = reach, w = L / (9 + 6 * rand());
    parts.push(mk({ L, w, taper: 0.5 + 0.3 * rand(), hollow: 0.25 }));
    if (rand() < 0.6) parts.push(mk({ L: L * (0.55 + 0.3 * rand()), w: w * 0.8, taper: 0.6, oy: w * (1.5 + rand()), ox: L * (rand() - 0.5) * 0.4, ang: (rand() - 0.5) * 0.05 }));
  } else if (form === 'capped') {
    type = 'Capped column';
    const L = reach * (0.5 + 0.15 * rand()), w = L / (1.6 + 1.2 * rand());
    parts.push(mk({ L, w, hollow: 0.5 + 0.3 * rand() }));
    const pw = Math.min(reach * 0.95, w * (2.4 + 1.4 * rand())), pt = w * (0.16 + 0.1 * rand());
    parts.push(mk({ ox: -L, L: pt, w: pw, plate: true }));
    parts.push(mk({ ox: L, L: pt * (0.8 + 0.4 * rand()), w: pw * (0.75 + 0.3 * rand()), plate: true }));
  } else if (form === 'rosette') {
    type = 'Bullet rosette';
    const k = 3 + Math.floor(rand() * 3), a0 = rand() * Math.PI * 2;
    for (let i = 0; i < k; i++) {
      const ang = a0 + i * 2 * Math.PI / k + (rand() - 0.5) * 0.7;
      const L = reach * (0.55 + 0.45 * rand()) / 2, w = reach / (7 + 3 * rand());
      parts.push(mk({ ang, L, w, ox: Math.cos(ang) * L, oy: Math.sin(ang) * L, point: 0.45, hollow: 0.35 + 0.3 * rand() }));
    }
  } else {
    const hollow = sat > 0.5 ? 0.45 + 0.4 * rand() : 0;
    type = hollow ? 'Hollow column' : 'Solid column';
    const L = reach, w = L / (2.2 + 2.2 * rand());
    parts.push(mk({ L, w, hollow }));
  }

  let radius = 0;
  for (let r = -R + 2; r <= R - 2; r++)
    for (let q = -R + 2; q <= R - 2; q++) {
      const x = q + r / 2, y = r * SQ3;
      let best = 0;
      for (const p of parts) {
        const dx = x - p.ox, dy = y - p.oy, c = Math.cos(p.ang), s = Math.sin(p.ang);
        const a = dx * c + dy * s, b = -dx * s + dy * c;       // along / across the axis
        const u = a / p.L;
        if (u < -1 || u > 1) continue;
        let wHere = p.w * (1 + 0.02 * p.wob((u + 1) / 2));     // real columns are never perfectly straight-sided
        if (p.taper) wHere *= 1 - p.taper * Math.pow(Math.abs(u), 2.2);
        if (p.point && u < -1 + 2 * p.point) wHere *= smooth(-1, -1 + 2 * p.point, u) * 0.92 + 0.08; // bullets come to a point at the centre
        const v = b / wHere;
        if (v < -1 || v > 1) continue;
        let t;
        if (p.plate) {                                         // end plate seen edge-on: three facets, bright rims
          const av = Math.abs(v);
          t = (av < 0.5 ? 1.25 : 0.85) + 0.5 * line((av - 0.5) * wHere, 2) + 0.45 * line((1 - Math.abs(u)) * p.L, 1.8) + 0.4 * line((1 - av) * wHere, 2.5);
        } else if (p.point) {                                  // bullet: flat outer end, pyramid at the centre
          t = prismThickness(Math.max(u, 0), v, p.L, wHere, p.hollow, p.bands);
          if (u < -1 + 2 * p.point) t += 0.3 * line(v * wHere, 1.8); // the pyramid's ridge
        } else t = prismThickness(u, v, p.L, wHere, p.hollow, p.bands);
        if (t > best) best = t;
      }
      if (best <= 0) continue;
      const i = (r + R) * W + q + R;
      mass[i] = 0.6 + best; frozenAt[i] = 1;
      const d = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
      if (d > radius) radius = d;
    }
  // columns land at an angle; needles and rosettes any which way
  const tilt = form === 'rosette' ? 0 : (-0.25 - 0.5 * rand()) * (rand() < 0.5 ? 1 : -1);
  return { R, W, mass, frozenAt, radius: Math.min(R - 12, radius), steps: 0, type, tilt };
}

/**
 * Triangular crystals. In nature these are hexagonal plates on which three alternate
 * faces grew faster than the other three, leaving a triangle with clipped corners.
 * The grown six-fold crystal is re-mapped sector by sector so its six corners move to
 * the corners of that truncated triangle: faces stay straight and at crystal angles,
 * and the ribs still run from the centre to the corners, as they do in real ones.
 * ratio: fast-face distance / slow-face distance (1 = hexagon, 2 = perfect triangle).
 */
function triangulate(sim, ratio) {
  const { R, W } = sim, N = W * W;
  const mass = new Float32Array(N), frozenAt = new Int32Array(N).fill(-1);
  const rad = a => a * Math.PI / 180;
  const src = [], dst = [];
  for (let k = 0; k < 6; k++) {
    src.push([Math.cos(rad(60 * k)), Math.sin(rad(60 * k))]);
    // corner k lies between face k-1 (normal at 60k-30°) and face k (normal at 60k+30°)
    const a1 = rad(60 * k - 30), a2 = rad(60 * k + 30);
    const d1 = (k - 1 + 6) % 2 ? ratio : 1, d2 = k % 2 ? ratio : 1;
    const det = Math.cos(a1) * Math.sin(a2) - Math.sin(a1) * Math.cos(a2);
    dst.push([(d1 * Math.sin(a2) - d2 * Math.sin(a1)) / det, (d2 * Math.cos(a1) - d1 * Math.cos(a2)) / det]);
  }
  const norm = Math.max(...dst.map(c => Math.hypot(c[0], c[1])));
  dst.forEach(c => { c[0] /= norm; c[1] /= norm; });
  const ang = dst.map(c => Math.atan2(c[1], c[0]));
  let radius = 0;
  for (let r = -R + 2; r <= R - 2; r++)
    for (let q = -R + 2; q <= R - 2; q++) {
      const x = q + r / 2, y = r * SQ3;
      // which sector of the new shape is this point in?
      let k = 0;
      for (; k < 6; k++) {
        const A = dst[k], B = dst[(k + 1) % 6];
        if (A[0] * y - A[1] * x >= -1e-9 && x * B[1] - y * B[0] >= -1e-9) break;
      }
      if (k === 6) k = 0;
      const A = dst[k], B = dst[(k + 1) % 6], det = A[0] * B[1] - A[1] * B[0];
      const a = (x * B[1] - y * B[0]) / det, b = (A[0] * y - A[1] * x) / det;
      const sx = a * src[k][0] + b * src[(k + 1) % 6][0], sy = a * src[k][1] + b * src[(k + 1) % 6][1];
      const fr = sy / SQ3, fq = sx - fr / 2;
      const r0 = Math.floor(fr), q0 = Math.floor(fq), tr = fr - r0, tq = fq - q0;
      if (Math.abs(r0) >= R - 1 || Math.abs(q0) >= R - 1) continue;
      const j = (r0 + R) * W + q0 + R;
      const f = n => (sim.frozenAt[n] >= 0 ? 1 : 0);
      const cov = f(j) * (1 - tq) * (1 - tr) + f(j + 1) * tq * (1 - tr) + f(j + W) * (1 - tq) * tr + f(j + W + 1) * tq * tr;
      if (cov < 0.5) continue;
      const i = (r + R) * W + q + R;
      mass[i] = (sim.mass[j] * f(j) * (1 - tq) * (1 - tr) + sim.mass[j + 1] * f(j + 1) * tq * (1 - tr) + sim.mass[j + W] * f(j + W) * (1 - tq) * tr + sim.mass[j + W + 1] * f(j + W + 1) * tq * tr) / cov;
      frozenAt[i] = 1;
      const d = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
      if (d > radius) radius = d;
    }
  return { R, W, mass, frozenAt, radius, steps: sim.steps };
}

module.exports = { columnar, triangulate };
