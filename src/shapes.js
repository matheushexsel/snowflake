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

// Reads a grown crystal at cartesian cell coordinates (bilinear); 0 where there is no ice.
function sampler(sim) {
  const { R, W } = sim;
  const f = n => (sim.frozenAt[n] >= 0 ? 1 : 0);
  return (sx, sy) => {
    const fr = sy / SQ3, fq = sx - fr / 2;
    const r0 = Math.floor(fr), q0 = Math.floor(fq), tr = fr - r0, tq = fq - q0;
    if (Math.abs(r0) >= R - 1 || Math.abs(q0) >= R - 1) return 0;
    const j = (r0 + R) * W + q0 + R;
    const w00 = f(j) * (1 - tq) * (1 - tr), w10 = f(j + 1) * tq * (1 - tr), w01 = f(j + W) * (1 - tq) * tr, w11 = f(j + W + 1) * tq * tr;
    const cov = w00 + w10 + w01 + w11;
    if (cov < 0.5) return 0;
    return (sim.mass[j] * w00 + sim.mass[j + 1] * w10 + sim.mass[j + W] * w01 + sim.mass[j + W + 1] * w11) / cov;
  };
}

// Each prism returns its broad ice thickness and leaves its crisp surface relief
// (edges, hollow walls, bubbles, growth lines) in DET, which the renderer adds unblurred.
let DET = 0;

/**
 * A hexagonal prism seen from the side.
 * u: along the axis (-1…1 between the ends), v: across (-1…1 between the outline edges).
 * L, w: half-length and half-width in grid cells, so lines stay crisp at any size.
 * Returns 0 where the ragged end faces leave no ice.
 */
function prism(u, v, L, w, p) {
  const av = Math.abs(v), au = Math.abs(u);
  // basal (end) faces are stepped, not cut clean
  const steps = u < 0 ? p.endA : p.endB;
  const end = 1 - steps[Math.min(steps.length - 1, Math.floor((v + 1) / 2 * steps.length))];
  if (au > end) return 0;
  let t, d = 0;
  if (p.edgeUp) {                                            // lying on an edge: one ridge down the middle
    t = 1.1 - 0.45 * av;
    d += 0.2 * line(v * w, 2.0) + 0.03 * Math.min(40, (1 - av) * w); // two facets sloping away from the ridge
  } else {                                                   // lying on a facet: flat top, two sloping sides
    t = av < 0.5 ? 1 : 0.62;
    d += 0.2 * line((av - 0.5) * w, 2.0) + 0.03 * Math.min(40, (1 - av) * w, 0.5 * w); // side facets slope up to the flat top
  }
  d += 0.10 * line((end - au) * L, 2.4);                     // the end faces catch the light
  for (const st of p.lines) if (u > st.u0 && u < st.u1)       // fine growth lines along the axis
    d += st.a * line((v - st.v) * w, st.w) * smooth(st.u0, st.u0 + 0.08, u) * smooth(st.u1, st.u1 - 0.08, u);
  const hollow = u < 0 ? p.hollowA : p.hollowB;
  if (hollow > 0) {
    const reach = 1 - hollow;                                // the hollow starts this far from the centre
    if (au > reach) {
      const k = (au - reach) / (end - reach + 1e-6);         // 0 at the cone tip … 1 at the open end
      const open = p.mouth * Math.pow(k, p.flare);
      const dw = (open - av) * w;                            // cells inside the cone wall
      if (dw > 0) {
        t -= 0.5 * smooth(0, 3, dw);                         // the cavity is thinner ice
        d -= 0.035 * Math.min(30, dw);                       // its wall slopes down into the column
        const terr = (k * p.terraces) % 1;                   // stepped terraces down the hollow
        d += 0.09 * line((terr - 0.5) * hollow * L / p.terraces, 1.5) * smooth(0, 5, dw);
        const dw2 = (0.5 * open - av) * w;                   // inner funnel
        d += 0.10 * line(dw2, 1.7);
        if (dw2 > 0) t -= 0.15;
      }
      d += 0.2 * line(dw, 1.9);                              // bright cone wall
    }
  }
  for (const bb of p.bubbles) {                              // trapped air: elongated bubbles along the axis
    const e = Math.hypot((u - bb.u) * L / bb.lu, (v - bb.v) * w / bb.lv);
    if (e < 1.6) { d += 0.13 * line((e - 1) * Math.min(bb.lu, bb.lv), 1.4); if (e < 1) t -= 0.12; }
  }
  for (const bnd of p.bands) d += bnd.a * line((u - bnd.u) * L, bnd.w); // growth bands across the column
  DET = d;
  return t;
}

/** A needle: long and thin, grooved down the middle, each tip split into two prongs. */
function needle(u, v, L, w, p) {
  const av = Math.abs(v), au = Math.abs(u);
  const notch = u < 0 ? p.notchA : p.notchB;
  if (av < 0.62 && au > 1 - notch * (1 - av / 0.62)) return 0; // the V between the prongs
  let t = 1 - 0.25 * av, d = 0;
  const g = smooth(0.08, 0.3, au);                           // the hollow groove fades out at the middle
  t -= 0.35 * g * line(v, 0.3);
  d += 0.16 * g * line((av - 0.3) * w, 1.6);                 // groove walls
  d += 0.10 * line(v * w, 1.4) * (1 - g);                    // solid centre ridge
  d += 0.025 * Math.min(25, (1 - av) * w);
  for (const st of p.lines) if (u > st.u0 && u < st.u1) d += st.a * line((v - st.v) * w, st.w);
  for (const bnd of p.bands) d += bnd.a * line((u - bnd.u) * L, bnd.w);
  DET = d;
  return t;
}

/**
 * @param {string} form  column | needle | capped | rosette
 * @param {object} design from designCrystal (weather summary + the crystal's seeded rand)
 * @param {object} [capSim] a grown plate, used as the two end plates of a capped column
 */
function columnar(form, design, capSim) {
  const rand = design.rand;
  const R = 800, W = 2 * R + 1, N = W * W;
  const mass = new Float32Array(N), frozenAt = new Int32Array(N).fill(-1), detail = new Float32Array(N);
  const sat = design.summary.saturation / 100;
  const parts = [];
  const reach = R * 0.86;
  let type;

  const ends = () => { const n = 3 + Math.floor(rand() * 4); return Array.from({ length: n }, () => (rand() < 0.45 ? 0 : 0.035 * rand())); };
  const mk = (o) => {
    const p = {
      kind: 'prism', ox: 0, oy: 0, ang: 0, hollowA: 0, hollowB: 0, taper: 0, point: 0, waist: 0.05 * rand(),
      edgeUp: rand() < 0.35, mouth: 0.7 + 0.2 * rand(), flare: 0.7 + 0.5 * rand(), terraces: 5 + Math.floor(rand() * 6),
      endA: ends(), endB: ends(), notchA: 0.05 + 0.12 * rand(), notchB: 0.05 + 0.12 * rand(),
      bands: Array.from({ length: 3 + Math.floor(rand() * 6) }, () => ({ u: rand() * 1.7 - 0.85, a: 0.03 + 0.07 * rand(), w: 1.2 + 1.8 * rand() })),
      lines: Array.from({ length: 8 + Math.floor(rand() * 10) }, () => { const c = rand() * 2 - 1, l = 0.2 + 1.2 * rand(); return { v: rand() * 1.8 - 0.9, u0: c - l, u1: c + l, a: 0.02 + 0.06 * rand(), w: 1.1 + 1.2 * rand() }; }),
      wob: noise1(rand, 7), bubbles: [], ...o,
    };
    // air bubbles sit in the solid ice between the two hollows
    if (p.kind === 'prism' && !p.point) {
      const lo = -1 + p.hollowA + 0.06, hi = 1 - p.hollowB - 0.06, n = hi > lo ? Math.floor(rand() * 6) : 0;
      for (let i = 0; i < n; i++) p.bubbles.push({ u: lo + (hi - lo) * rand(), v: (rand() - 0.5) * 0.5, lu: 5 + 22 * rand(), lv: 2.2 + 3 * rand() });
    }
    return p;
  };

  if (form === 'needle') {
    type = 'Needle';
    const L = reach, w = L / (15 + 7 * rand()), n = 2 + Math.floor(rand() * 3);
    let off = -(n - 1) / 2;
    for (let i = 0; i < n; i++, off++) {
      const main = i === Math.floor(n / 2);
      parts.push(mk({ kind: 'needle', L: main ? L : L * (0.45 + 0.4 * rand()), w: w * (main ? 1 : 0.6 + 0.3 * rand()), taper: 0.45 + 0.3 * rand(),
        oy: off * w * (1.5 + 0.5 * rand()), ox: main ? 0 : L * (rand() - 0.5) * 0.5, ang: main ? 0 : (rand() - 0.5) * 0.09 }));
    }
  } else if (form === 'capped') {
    type = 'Capped column';
    // seen at an angle: the two end plates appear as foreshortened discs on a short axle
    const squash = 0.3 + 0.2 * rand();
    const pw = reach * (0.62 + 0.16 * rand()), L = Math.min(reach - pw * squash * 0.8, reach * (0.38 + 0.14 * rand()));
    const w = pw * (0.16 + 0.1 * rand()), h = 0.45 + 0.35 * rand();
    parts.push(mk({ L, w, hollowA: h, hollowB: h * (0.8 + 0.2 * rand()) }));
    const sm = 0.72 + 0.28 * rand(), first = rand() < 0.5;
    parts.push(mk({ kind: 'cap', ox: -L, w: pw * (first ? 1 : sm), squash, rot: 0 }));
    parts.push(mk({ kind: 'cap', ox: L, w: pw * (first ? sm : 1), squash, rot: Math.PI / 6 * Math.floor(rand() * 2) }));
  } else if (form === 'rosette') {
    type = 'Bullet rosette';
    const k = 3 + Math.floor(rand() * 4), a0 = rand() * Math.PI * 2;
    for (let i = 0; i < k; i++) {
      const ang = a0 + i * 2 * Math.PI / k + (rand() - 0.5) * 0.6;
      const L = reach * (0.5 + 0.5 * rand()) / 2, w = reach / (7.5 + 3 * rand());
      parts.push(mk({ ang, L, w, ox: Math.cos(ang) * L, oy: Math.sin(ang) * L, point: 0.35 + 0.15 * rand(), hollowB: 0.3 + 0.4 * rand() }));
    }
  } else {
    const hollow = sat > 0.5 ? 0.4 + 0.4 * rand() : 0;
    type = hollow ? 'Hollow column' : 'Solid column';
    const L = reach, w = L / (2.3 + 2.2 * rand());
    parts.push(mk({ L, w, hollowA: hollow, hollowB: hollow ? clamp(hollow * (0.6 + 0.6 * rand()), 0.2, 0.85) : 0 }));
  }
  const capAt = capSim && sampler(capSim);
  for (const p of parts) { p.c = Math.cos(p.ang); p.s = Math.sin(p.ang); }

  // ice thickness at a point (0 = air); leaves the crisp relief in DSUM
  let DSUM = 0;
  const at = (x, y) => {
    let best = 0, sum = 0; DSUM = 0;
    for (const p of parts) {
      const dx = x - p.ox, dy = y - p.oy;
      const a = dx * p.c + dy * p.s, b = -dx * p.s + dy * p.c; // along / across the axis
      let t = 0; DET = 0;
      if (p.kind === 'cap') {
        const k = capSim.radius / p.w, X = a / p.squash * k, Y = b * k, cr = Math.cos(p.rot), sr = Math.sin(p.rot);
        t = capAt(X * cr - Y * sr, X * sr + Y * cr);
      } else {
        const u = a / p.L;
        if (u < -1 || u > 1) continue;
        let wHere = p.w * (1 + 0.02 * p.wob((u + 1) / 2 * 0.999) - p.waist * (1 - u * u));
        if (p.taper) wHere *= 1 - p.taper * Math.pow(Math.abs(u), 2.2);
        if (p.point && u < -1 + 2 * p.point) wHere *= smooth(-1, -1 + 2 * p.point, u) * 0.93 + 0.07; // bullets come to a point at the centre
        const v = b / wHere;
        if (v < -1 || v > 1) continue;
        if (p.kind === 'needle') t = needle(u, v, p.L, wHere, p);
        else if (p.point) {
          t = prism(Math.max(u, 0), v, p.L, wHere, p);
          if (u < -1 + 2 * p.point) DET += 0.16 * line(v * wHere, 1.6) + 0.1 * line((Math.abs(v) - 0.55) * wHere, 1.5); // the pyramid's ridges
        } else t = prism(u, v, p.L, wHere, p);
        if (t > 0) t += 0.6;
      }
      if (t <= 0) continue;
      sum += t; DSUM += DET;
      if (t > best) best = t;
    }
    return best > 0 ? best + 0.3 * (sum - best) : 0;         // overlapping ice is thicker
  };
  // Each cell is sampled at seven points so edges at any angle get sub-cell coverage
  // (a smooth outline in print) instead of a staircase.
  const SUB = [[0, 0], [0.33, 0.1], [-0.33, -0.1], [0.1, -0.33], [-0.1, 0.33], [0.25, 0.3], [-0.25, -0.3]];
  const cover = new Float32Array(N);
  let radius = 0;
  for (let r = -R + 2; r <= R - 2; r++)
    for (let q = -R + 2; q <= R - 2; q++) {
      const x = q + r / 2, y = r * SQ3, i = (r + R) * W + q + R;
      let n = 0, tMax = 0, tC = 0, dC = 0;
      for (let k = 0; k < 7; k++) {
        const t = at(x + SUB[k][0], y + SUB[k][1]);
        if (t > 0) { n++; if (t > tMax) tMax = t; }
        if (k === 0) { tC = t; dC = DSUM; }
      }
      if (!n) continue;
      cover[i] = n / 7;
      if (n < 4) continue;
      mass[i] = tC > 0 ? tC : tMax; detail[i] = dC; frozenAt[i] = 1;
      const d = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
      if (d > radius) radius = d;
    }
  // crystals land at an angle
  const tilt = form === 'rosette' ? 0 : (-0.25 - 0.5 * rand()) * (rand() < 0.5 ? 1 : -1);
  return { R, W, mass, frozenAt, detail, cover, radius: Math.min(R - 12, radius), steps: capSim ? capSim.steps : 0, type, tilt };
}

/**
 * Triangular crystals. In nature these are hexagonal plates on which three alternate
 * faces grew faster than the other three, leaving a triangle with clipped corners.
 * The grown six-fold crystal is re-mapped sector by sector so its six corners move to
 * the corners of that truncated triangle: faces stay straight and at crystal angles,
 * and the ribs still run from the centre to the corners, as they do in real ones.
 * ratio: fast-face distance / slow-face distance (1 = hexagon, 2 = perfect triangle).
 */
function triangulate(sim, ratio, rand) {
  const { R, W } = sim, N = W * W;
  // When each cell froze, expressed as the crystal's size at that moment (0 = seed … 1 = final
  // outline). Lines of equal value are the outlines the crystal had while it grew.
  let tMax = 1, ice = 0;
  for (let i = 0; i < N; i++) if (sim.frozenAt[i] >= 0) { ice++; if (sim.frozenAt[i] > tMax) tMax = sim.frozenAt[i]; }
  const BINS = 8192, hist = new Float64Array(BINS + 1);
  for (let i = 0; i < N; i++) if (sim.frozenAt[i] >= 0) hist[Math.floor(sim.frozenAt[i] / tMax * (BINS - 1)) + 1]++;
  for (let b = 1; b <= BINS; b++) hist[b] += hist[b - 1];
  const age = new Float32Array(N);
  for (let i = 0; i < N; i++) if (sim.frozenAt[i] >= 0) age[i] = Math.sqrt(hist[Math.floor(sim.frozenAt[i] / tMax * (BINS - 1)) + 1] / ice);
  const ageAt = sampler({ R, W, frozenAt: sim.frozenAt, mass: age });
  const rings = Array.from({ length: 9 + Math.floor(rand() * 10) }, () => ({ at: 0.12 + 0.85 * rand(), a: 0.04 + 0.09 * rand(), w: 1.3 + 2.2 * rand() }));
  const ringed = new Float32Array(N);
  const mass = new Float32Array(N), frozenAt = new Int32Array(N).fill(-1), cover = new Float32Array(N);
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
      const i = (r + R) * W + q + R;
      cover[i] = cov;
      if (cov < 0.5) continue;
      mass[i] = (sim.mass[j] * f(j) * (1 - tq) * (1 - tr) + sim.mass[j + 1] * f(j + 1) * tq * (1 - tr) + sim.mass[j + W] * f(j + W) * (1 - tq) * tr + sim.mass[j + W + 1] * f(j + W + 1) * tq * tr) / cov;
      frozenAt[i] = 1;
      const g = ageAt(sx, sy) * sim.radius;                  // growth rings: former outlines of the plate
      for (const rg of rings) ringed[i] += rg.a * line(g - rg.at * sim.radius, rg.w);
      const d = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
      if (d > radius) radius = d;
    }
  // Plates carry fine surface markings — growth rings, ribs, ridges — that the model deposits as
  // small differences in ice mass. Bring them out as crisp relief.
  const { hexBlur } = require('./render');
  const soft = hexBlur(mass, W, 5), detail = new Float32Array(N);
  for (let i = 0; i < N; i++) if (frozenAt[i] >= 0) detail[i] = clamp(1.2 * (mass[i] - soft[i]), -0.2, 0.3) + ringed[i];
  return { R, W, mass, frozenAt, detail, cover, radius, steps: sim.steps };
}

module.exports = { columnar, triangulate };
