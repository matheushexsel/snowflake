// End-to-end pipeline: birth details → weather → crystal → certificate PNG.
// Runs inside a worker thread (see worker.js) so the web server stays responsive.
const crypto = require('crypto');
const sharp = require('sharp');
const { getBirthWeather } = require('./weather');
const { designCrystal, classify } = require('./crystal');
const { grow: growSim } = require('./sim');
const { columnar, triangulate } = require('./shapes');
const { prepare, renderFlake } = require('./render');
const { composePoster, tintFor, PRINT_WIDTH } = require('./poster');
const cert = require('./cert');

const GRID_R = +(process.env.GRID_R || 800);     // simulation resolution: fixed, so preview and print are the same crystal
const GRID_FILL = 0.8;

async function describe(request, onProgress) {
  const tick = onProgress && (f => onProgress(0.03 + 0.87 * f));   // growth is most of the wait
  const grow = o => growSim({ ...o, onProgress: tick });
  const wx = await getBirthWeather(request.lat, request.lon, request.date, request.hour);
  const identity = cert.identity(request);
  const design = designCrystal(wx.hours, identity);
  let sim, view = {};
  if (design.form === 'planar') sim = grow({ R: GRID_R, rho: design.rho, stages: design.stages, fill: GRID_FILL });
  else if (design.form === 'twelve') { sim = grow({ R: GRID_R, rho: design.rho, stages: design.stages, fill: GRID_FILL }); view = { twin: true }; }
  else if (design.form === 'triangular') { sim = triangulate(grow({ R: GRID_R, rho: design.rho, stages: design.stages, fill: GRID_FILL }), design.tri, design.rand); view = { rot: Math.PI }; }
  else {
    // a capped column's end plates are real grown crystals
    const cap = design.form === 'capped' ? grow({ R: GRID_R, rho: design.rho, stages: design.stages, fill: GRID_FILL }) : null;
    sim = columnar(design.form, design, cap); view = { rot: sim.tilt };
  }
  const { type } = classify(sim, design);
  // fingerprint of the crystal's exact shape (which cells are ice)
  const shape = Buffer.alloc(sim.frozenAt.length);
  for (let i = 0; i < shape.length; i++) shape[i] = sim.frozenAt[i] >= 0 ? 1 : 0;
  const fingerprint = crypto.createHash('sha256').update(design.form).update(shape).digest('hex').slice(0, 40);
  const seed = crypto.createHash('sha256').update(identity).digest().readInt32LE(0);
  const info = { steps: sim.steps, form: design.form, id: cert.certId(request), type, fingerprint, summary: design.summary, ground: wx.at };
  return { prep: prepare(sim, seed), design, info, view };
}

/**
 * @param {object} request {name,date,hour,label,lat,lon,serial}
 * @param {object} opt {hd:boolean, baseUrl:string, site:string}
 */
async function generate(request, opt, onProgress) {
  const { prep, design, info, view } = await describe(request, onProgress);
  if (onProgress) onProgress(0.93);
  const tint = tintFor(design.summary.cloudTemp);
  const verifyUrl = opt.verifyUrl || `${opt.baseUrl}/v/${cert.sign(request)}`; // opt.verifyUrl: gallery examples only
  const make = hd => {
    const width = hd ? PRINT_WIDTH : 1080;
    return composePoster({ flake: renderFlake(prep, Math.round(width * 0.80), tint, view), request, width, site: opt.site, verifyUrl, watermark: !hd && !opt.clean });
  };
  // Growing the crystal is the slow part, so one run can produce both the preview and the print file.
  const out = { info };
  if (opt.preview) out.preview = await make(false);
  if (opt.hd) out.png = await make(true);
  return out;
}

/** Just the crystal on black (used by the verification page). */
async function flakeOnly(request, size = 1000) {
  const { prep, design, info, view } = await describe(request);
  const f = renderFlake(prep, size, tintFor(design.summary.cloudTemp), view);
  const png = await sharp(f.data, { raw: { width: size, height: size, channels: 3 } }).png().toBuffer();
  return { png, info };
}

module.exports = { generate, flakeOnly };
