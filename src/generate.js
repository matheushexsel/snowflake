// End-to-end pipeline: birth details → weather → crystal → certificate PNG.
// Runs inside a worker thread (see worker.js) so the web server stays responsive.
const crypto = require('crypto');
const sharp = require('sharp');
const { getBirthWeather } = require('./weather');
const { designCrystal, classify } = require('./crystal');
const { grow } = require('./sim');
const { prepare, renderFlake } = require('./render');
const { composePoster, tintFor, PRINT_WIDTH } = require('./poster');
const cert = require('./cert');

const GRID_R = 400;     // simulation resolution — fixed, so preview and print are the same crystal
const GRID_FILL = 0.62; // stop well before the edge so the boundary never shapes the crystal

async function describe(request) {
  const wx = await getBirthWeather(request.lat, request.lon, request.date, request.hour);
  const identity = cert.identity(request);
  const design = designCrystal(wx.hours, identity);
  const sim = grow({ R: GRID_R, beta: design.beta, stages: design.stages, schedule: design.schedule, fill: GRID_FILL });
  const { type } = classify(sim, design);
  // fingerprint of the crystal's exact shape (which cells are ice)
  const shape = Buffer.alloc(sim.frozenAt.length);
  for (let i = 0; i < shape.length; i++) shape[i] = sim.frozenAt[i] >= 0 ? 1 : 0;
  const fingerprint = crypto.createHash('sha256').update(shape).digest('hex').slice(0, 40);
  const seed = crypto.createHash('sha256').update(identity).digest().readInt32LE(0);
  const info = { id: cert.certId(request), type, fingerprint, summary: design.summary, ground: wx.at };
  return { prep: prepare(sim, seed), design, info };
}

/**
 * @param {object} request {name,date,hour,label,lat,lon,serial}
 * @param {object} opt {hd:boolean, baseUrl:string, site:string}
 */
async function generate(request, opt) {
  const { prep, design, info } = await describe(request);
  const width = opt.hd ? PRINT_WIDTH : 1080;
  const flake = renderFlake(prep, Math.round(width * 0.80), tintFor(design.summary.cloudTemp));
  const png = await composePoster({
    flake, request, width, site: opt.site,
    verifyUrl: `${opt.baseUrl}/v/${cert.sign(request)}`, watermark: !opt.hd,
  });
  return { png, info };
}

/** Just the crystal on black (used by the verification page). */
async function flakeOnly(request, size = 1000) {
  const { prep, design, info } = await describe(request);
  const f = renderFlake(prep, size, tintFor(design.summary.cloudTemp));
  const png = await sharp(f.data, { raw: { width: size, height: size, channels: 3 } }).png().toBuffer();
  return { png, info };
}

module.exports = { generate, flakeOnly };
