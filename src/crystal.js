// Weather → snow-crystal growth conditions.
//
// The science (Nakaya 1954; Libbrecht 2005, "The physics of snow crystals"):
//  * TEMPERATURE in the cloud selects the habit:
//       0…-3 °C  thin plates        -3…-10 °C  columns / needles
//     -10…-22 °C plates & stars (classic dendrites peak near -15 °C)
//       < -22 °C  small thick plates and columns
//  * SUPERSATURATION (how much spare water vapour there is) selects complexity:
//     low → simple solid prisms, high → branched, fern-like dendrites.
//  * PRESSURE sets how fast vapour diffuses to the crystal.
//  * CHANGES in those conditions during growth write the detail: every arm
//    sees the same history, which is why the six arms match, and no two
//    histories repeat, which is why no two crystals match.
//
// Births where it wasn't snowing: every place on Earth has freezing air above
// it. We lift the birth-hour air to the height where its cloud layer sits
// above the freezing level and grow the crystal there — which is how most
// rain actually begins, even in the tropics.

const crypto = require('crypto');
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const bump = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));

const LAPSE = 6.5; // °C per km, standard atmosphere

/** Height (km) above the freezing level / ground at which this hour's crystal grows. */
function formationOffsetKm(w) {
  const cl = w.cl ?? 0, cm = w.cm ?? 0, ch = w.ch ?? 0;
  const tot = cl + cm + ch;
  const spread = Math.max(0, w.T - (w.Td ?? w.T)); // dry air → higher cloud base
  let off;
  if (tot < 8) off = 0.5 + 0.125 * spread; // clear sky: where a cloud *would* form (LCL)
  else off = (cl * 0.4 + cm * 2.2 + ch * 4.2) / tot + 0.04 * spread;
  return clamp(off, 0.2, 4.8);
}

function hourConditions(w) {
  const offset = formationOffsetKm(w);
  const base = Math.min(w.T, 0); // start at the freezing level, or the ground if colder
  const Tc = base - LAPSE * offset;
  const cloud = clamp(((w.cl ?? 0) + (w.cm ?? 0) + (w.ch ?? 0)) / 150, 0, 1);
  const sat = clamp(0.12 + 0.5 * (w.RH - 25) / 75 + 0.23 * cloud + (w.precip > 0 ? 0.15 : 0), 0, 1);
  // Nakaya habit: how strongly this temperature favours flat, branching growth.
  const habit = clamp(bump(Tc, -15, 4.5) + 0.55 * bump(Tc, -1.5, 1.6) + 0.25 * bump(Tc, -20, 4), 0, 1);
  const raw = clamp((habit * (0.25 + 0.95 * sat) + 0.12 * sat - 0.08) / 0.7, 0, 1);
  const dendricity = raw; // stretched over the observed range
  // Altitude of the formation level → pressure there → diffusion rate.
  const Pc = (w.P ?? 1013) * Math.exp(-(offset + Math.max(0, w.T) / LAPSE) / 8);
  return { Tc, sat, habit, dendricity, Pc, offset };
}

function seedBytes(str) { return crypto.createHash('sha256').update(str).digest(); }

/**
 * @param {Array} hours  hourly weather records (growth window)
 * @param {string} identity  seed for the microscopic jitter (name + date + place)
 */
function designCrystal(hours, identity) {
  const conds = hours.map(hourConditions);
  const n = conds.length;
  // A crystal responds to the air over minutes-to-hours, not instantly: smooth the hourly signal.
  const rawD = conds.map(c => c.dendricity);
  conds.forEach((c, i) => {
    const a = rawD[Math.max(0, i - 1)], b = rawD[Math.min(n - 1, i + 1)];
    c.dendricity = 0.25 * a + 0.5 * rawD[i] + 0.25 * b;
  });
  // Every crystal takes its own path through the cloud. `identity` (which includes the
  // certificate's unique serial) seeds that path: small turbulent swings in vapour supply
  // layered on top of the hourly weather. Weather sets the character; the path sets the detail.
  let pool = seedBytes(identity), pi = 0;
  const rand = () => { if (pi >= 32) { pool = seedBytes(pool.toString('hex')); pi = 0; } return pool[pi++] / 255; };
  const gauss = () => (rand() + rand() + rand() + rand() - 2) * 1.73;

  const meanD = conds.reduce((a, c) => a + c.dendricity, 0) / n;
  const meanSat = conds.reduce((a, c) => a + c.sat, 0) / n;
  const first = conds[0];
  // rho: vapour density of the air the crystal grows in (fixed for the whole fall)
  const rho = clamp(0.47 + 0.09 * meanSat + 0.02 * (rand() - 0.5), 0.46, 0.58);

  // Gravner–Griffeath parameters per growth stage.
  //  beta  – how hard it is for ice to attach at a tip or flat face: high → faceted plates, low → dendrites
  //  alpha/theta – "knife-edge" attachment in concave corners: high → filled sectors
  //  kappa – fraction of vapour freezing directly; mu – melting back to vapour (smooths, slows)
  const SUB = 2; // turbulence steps per hour of weather
  const stages = [];
  conds.forEach((c, i) => {
    const nx = conds[Math.min(n - 1, i + 1)];
    for (let k = 0; k < SUB; k++) {
      const f = k / SUB, d = clamp(0.3 + 0.7 * lerp(c.dendricity, nx.dendricity, f) + 0.12 * gauss(), 0, 1);
      const weather = k === 0 && i > 0 ? 0.5 * (c.sat - conds[i - 1].sat) : 0;
      stages.push({
        beta: clamp(lerp(1.44, 1.16, d) + 0.05 * gauss(), 1.08, 1.48),
        alpha: clamp(lerp(0.26, 0.08, d) + 0.03 * gauss(), 0.02, 0.4),
        theta: clamp(lerp(0.06, 0.022, d) + 0.006 * gauss(), 0.008, 0.1),
        kappa: Math.exp(lerp(Math.log(0.012), Math.log(0.003), d) + 0.3 * gauss()),
        mu: clamp(lerp(0.045, 0.07, d) + 0.012 * gauss(), 0.015, 0.1),
        gamma: 0.00005,
        pulse: clamp(1 + weather + 0.03 * gauss(), 0.9, 1.1),
      });
    }
  });
  const ns = stages.length;

  const meanT = conds.reduce((a, c) => a + c.Tc, 0) / n;
  const meanS = conds.reduce((a, c) => a + c.sat, 0) / n;
  const spreadD = Math.max(...conds.map(c => c.dendricity)) - Math.min(...conds.map(c => c.dendricity));
  // ---- Which kind of crystal? (Nakaya diagram) ----
  // The weather sets the odds of each form; the crystal's own path through the cloud picks one.
  const temps = conds.map(c => c.Tc);
  const columnarHours = temps.filter(t => (t < -3.5 && t > -10) || t < -22).length / n;
  const plateHours = temps.filter(t => t <= -10 && t >= -22).length / n;
  const w = {
    planar: 0.9 + 0.8 * plateHours,                                    // plates, stars, dendrites
    triangular: 0.07 + 0.35 * bump(meanT, -2, 2.5),                    // near-melting thin plates
    twelve: 0.06 + 0.06 * meanS,                                       // twinned stars
    column: 0.18 * columnarHours * (1.2 - meanS),                      // dry columnar air: solid / hollow prisms
    needle: 0.02 + 0.4 * bump(meanT, -5.5, 2.5) * meanS,                     // moist air near -5 °C
    capped: columnarHours > 0.15 && plateHours > 0.15 ? 0.12 : 0.02,   // fell from a columnar layer into a plate layer
    rosette: meanT < -22 ? 0.10 + 0.2 * clamp((-22 - meanT) / 15, 0, 1) : 0.01, // cold, high cloud
  };
  let pick = rand() * Object.values(w).reduce((a, b) => a + b, 0), form = 'planar';
  for (const [k, v] of Object.entries(w)) { if ((pick -= v) <= 0) { form = k; break; } }
  if (process.env.FORCE_FORM) form = process.env.FORCE_FORM;
  let rhoOut = rho;
  if (form === 'twelve') {
    // two crystals overlap, so each must be an open, broad-armed star or the twelve arms
    // vanish into a lattice; the weather still steers the growth inside that band
    stages.forEach(s => {
      const t = 0.35 * clamp((1.44 - s.beta) / 0.28, 0, 1);
      s.pulse = clamp(s.pulse, 0.97, 1.03);
      s.beta = 1.36 - 0.05 * t; s.alpha = 0.235 - 0.04 * t; s.theta = 0.054 - 0.01 * t;
      s.kappa = 0.0078 - 0.0015 * t; s.mu = 0.049 + 0.006 * t;
    });
    rhoOut = clamp(rho, 0.525, 0.545);
  }
  let tri = 0;
  if (form === 'triangular') {
    // triangular crystals are thin, slow-growing plates: pull the growth toward faceting
    const k = 0.55 + 0.3 * rand();
    stages.forEach(s => {
      s.beta = lerp(s.beta, 1.5, k); s.alpha = lerp(s.alpha, 0.3, k); s.theta = lerp(s.theta, 0.07, k);
      s.kappa = lerp(s.kappa, 0.01, k); s.mu = lerp(s.mu, 0.04, k);
      s.pulse = clamp(1 + 2.2 * (s.pulse - 1), 0.86, 1.14); // gusts of moist air leave growth rings on a plate
    });
    rhoOut = lerp(rho, 0.55, k);
    tri = 1.3 + 0.45 * rand(); // how far the fast faces outran the slow ones
  }

  return {
    rho: rhoOut, stages, meanD, spreadD, form, tri, rand, formOdds: w,
    summary: {
      cloudTemp: +meanT.toFixed(1), nucleationTemp: +first.Tc.toFixed(1),
      saturation: Math.round(meanS * 100), altitudeKm: +(first.offset + Math.max(0, hours[0].T) / LAPSE).toFixed(1),
      pressure: Math.round(first.Pc),
    },
  };
}

/** Name the crystal from what actually grew (Magono–Lee style classes). */
function classify(sim, design) {
  const { R, W, frozenAt, radius } = sim;
  if (sim.type) return { type: sim.type, fill: 1 }; // columnar forms name themselves
  let ice = 0, area = 0;
  for (let r = -radius; r <= radius; r++)
    for (let q = -radius; q <= radius; q++) {
      if (Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) > radius) continue;
      area++;
      if (frozenAt[(r + R) * W + q + R] >= 0) ice++;
    }
  const fill = ice / area;
  let type;
  if (fill > 0.8) type = design.summary.cloudTemp < -22 ? 'Thick hexagonal plate' : 'Hexagonal plate';
  else if (fill > 0.62) type = 'Sectored plate';
  else if (fill > 0.48) type = design.spreadD > 0.45 ? 'Plate with dendritic extensions' : 'Broad-branched star';
  else if (fill > 0.3) type = 'Stellar dendrite';
  else type = design.meanD > 0.6 ? 'Fernlike stellar dendrite' : 'Simple star';
  if (design.form === 'triangular') type = fill > 0.55 ? 'Triangular plate' : 'Triangular star';
  if (design.form === 'twelve') type = 'Twelve-branched star';
  return { type, fill: +fill.toFixed(3) };
}

module.exports = { designCrystal, hourConditions, classify };
