// Birth Snowflake: web server. Stateless: no database, no logs of personal data.
const express = require('express');
const path = require('path');
const { Worker } = require('worker_threads');
const { searchPlaces } = require('./src/weather');
const cert = require('./src/cert');
const registry = require('./src/registry');
const { LANGS, detect } = require('./src/i18n');
const pages = require('./src/page');

const PORT = process.env.PORT || 3000;
const BASE_URL = (process.env.BASE_URL || `http://localhost:${PORT}`).replace(/\/$/, '');
const SITE = process.env.SITE_NAME || new URL(BASE_URL).host;
// Paddle Billing (merchant of record). Without an API key the site runs in demo mode
// (free downloads): except in production, where it refuses to hand out files.
const PADDLE_KEY = process.env.PADDLE_API_KEY || '';
const PADDLE_ENV = process.env.PADDLE_ENV === 'live' ? 'live' : 'sandbox';
const PADDLE_API = process.env.PADDLE_API_BASE || (PADDLE_ENV === 'live' ? 'https://api.paddle.com' : 'https://sandbox-api.paddle.com');
const PADDLE_TOKEN = process.env.PADDLE_CLIENT_TOKEN || '';
const PADDLE_PRICE = process.env.PADDLE_PRICE_ID || '';
const PRODUCTION = process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production';
const DEMO = !PADDLE_KEY && !PRODUCTION;
// Serverless instances are short-lived and share nothing, so nothing is held between
// requests there: the print file is grown again after payment.
const SERVERLESS = !!process.env.VERCEL;
const PRICE_CENTS = +(process.env.PRICE_CENTS || 1900);
const MAX_JOBS = +(process.env.MAX_JOBS || 2);

// --- render queue (each crystal is grown in its own thread) ---
let running = 0; const waiting = [];
function run(data) {
  let worker = null, queued = null, settled = false, fail;
  const promise = new Promise((resolve, reject) => {
    fail = reject;
    const next = () => { running--; (waiting.shift() || (() => {}))(); };
    queued = () => {
      queued = null; running++;
      worker = new Worker(path.join(__dirname, 'src/worker.js'), { workerData: data });
      const done = fn => v => { if (settled) return; settled = true; next(); fn(v); };
      worker.once('message', done(m => m.ok ? resolve({ png: m.png && Buffer.from(m.png), preview: m.preview && Buffer.from(m.preview), info: m.info }) : reject(new Error(m.error))));
      worker.once('error', done(reject));
      worker.once('exit', done(() => reject(new Error('Render stopped.'))));
    };
    running < MAX_JOBS ? queued() : waiting.push(queued);
  });
  // Stops a render nobody is waiting for any more, so it cannot hold up the next visitor.
  promise.cancel = () => {
    if (settled) return;
    if (queued) { const i = waiting.indexOf(queued); if (i >= 0) waiting.splice(i, 1); settled = true; fail(new Error('Render cancelled.')); }
    else if (worker) worker.terminate();
  };
  return promise;
}

// Growing a crystal takes a minute or more, so finished renders are held briefly in memory
// (never on disk) to avoid growing the same crystal twice. Keyed by the signed order/cert token.
const cache = new Map(); const CACHE_MAX = 10, CACHE_MS = 60 * 60 * 1000;
function cachePut(key, value) {
  cache.set(key, { value, at: Date.now() });
  for (const [k, v] of cache) if (cache.size > CACHE_MAX || Date.now() - v.at > CACHE_MS) cache.delete(k); else break;
}
function cacheGet(key) { const e = cache.get(key); return e && Date.now() - e.at < CACHE_MS ? e.value : null; }

function parseRequest(b) {
  const name = String(b.name || '').replace(/\s+/g, ' ').trim();
  const date = String(b.date || '');
  const hour = b.hour === '' || b.hour == null ? null : Number(b.hour);
  const label = String(b.label || '').trim();
  const lat = Number(b.lat), lon = Number(b.lon);
  const bad = (code, msg) => { throw Object.assign(new Error(msg), { code }); };
  if (!name || name.length > 40) bad('name', 'Please enter a name (up to 40 characters).');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(Date.parse(date))) bad('date', 'Please enter a valid date of birth.');
  if (date < '1940-01-01') bad('1940', 'Weather records begin in 1940, so we can only make snowflakes for births from 1940 onward.');
  if (hour !== null && !(Number.isInteger(hour) && hour >= 0 && hour <= 23)) bad('time', 'Invalid time of birth.');
  if (!label || label.length > 80 || !isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) bad('place', 'Please choose a place of birth from the list.');
  return { name, date, hour, label, lat, lon };
}

const app = express();
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public'))); // on Vercel the CDN serves /public itself

// --- site pages: a few short pages, each with one address per language ---
// "/" answers in the visitor's language: English is served there, any other language is
// sent to its own address ("/pt", "/es", ...) so search engines can index each one.
app.get('/', (req, res) => {
  const lang = detect(req);
  res.set({ 'Cache-Control': 'private, no-cache', Vary: 'Accept-Language, Cookie' });
  if (lang !== 'en') return res.redirect(302, '/' + lang);
  res.type('html').send(pages.page('en', BASE_URL, ''));
});
for (const lang of LANGS) for (const name of pages.PAGES) {
  if (lang === 'en' && !name) continue;
  app.get(pages.pathFor(lang, name), (_q, res) => res.set('Cache-Control', 'public, max-age=0, s-maxage=3600').type('html').send(pages.page(lang, BASE_URL, name)));
}
app.get('/robots.txt', (_q, res) => res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /download\nDisallow: /v/\nSitemap: ${BASE_URL}/sitemap.xml\n`));
app.get('/sitemap.xml', (_q, res) => {
  const loc = (l, n) => BASE_URL + pages.pathFor(l, n);
  const entry = n => LANGS.map(l => `<url><loc>${loc(l, n)}</loc>` + LANGS.map(a => `<xhtml:link rel="alternate" hreflang="${a}" href="${loc(a, n)}"/>`).join('') +
    `<xhtml:link rel="alternate" hreflang="x-default" href="${loc('en', n)}"/></url>`).join('');
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">` +
    pages.PAGES.map(entry).join('') + '</urlset>\n');
});

app.get('/api/config', (_q, res) => res.json({ price: PRICE_CENTS / 100, demo: DEMO, paddle: PADDLE_KEY ? { token: PADDLE_TOKEN, priceId: PADDLE_PRICE, env: PADDLE_ENV } : null }));

app.get('/api/places', async (req, res) => {
  try { res.json(await searchPlaces(String(req.query.q || '').slice(0, 60))); }
  catch (e) { res.status(502).json({ error: e.message }); }
});

// A preview takes from 15 seconds to a few minutes. The reply is sent as a slow trickle of
// blank space followed by the JSON, so phones and proxies do not drop a silent connection.
// The page sends its own request id and repeats it when the connection is lost, which
// joins the render already under way instead of starting a new crystal.
const jobs = new Map();
app.post('/api/preview', (req, res) => {
  let job;
  try {
    const rid = /^[A-Za-z0-9_-]{8,40}$/.test(req.body.rid || '') ? req.body.rid : null;
    job = rid && jobs.get(rid);
    if (!job) {
      const request = parseRequest(req.body);
      request.serial = cert.newSerial(); // every order gets its own serial → its own crystal
      const order = cert.sign(request, 'order');
      const work = run({ kind: 'poster', request, opt: { hd: !SERVERLESS, preview: true, baseUrl: BASE_URL, site: SITE } });
      job = { work, watchers: 0, result: work.then(({ png, preview, info }) => {
        if (png) cachePut(order, { png, info }); // the print file, ready if they buy
        return { image: 'data:image/png;base64,' + preview.toString('base64'), info, order };
      }) };
      job.result.catch(() => {});
      if (rid) { jobs.set(rid, job); setTimeout(() => jobs.delete(rid), 15 * 60 * 1000).unref(); }
    }
  } catch (e) { return res.status(400).json({ error: e.message, code: e.code }); }
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
  res.write(' ');
  const beat = setInterval(() => res.write(' '), 4000);
  let open = true; job.watchers++;
  const leave = () => {
    if (!open) return; open = false; clearInterval(beat); job.watchers--;
    // nobody listening: give the page a moment to reconnect, then stop the render
    setTimeout(() => { if (job.watchers === 0) job.work.cancel(); }, 20000).unref();
  };
  res.on('close', leave);
  job.result.then(j => j, e => ({ error: e.message, code: e.code })).then(j => { if (open) { clearInterval(beat); res.end(JSON.stringify(j)); } });
});

// Confirms with Paddle that a transaction is paid, and returns the order it paid for.
// The order token travels in the transaction's custom_data, set when the checkout opened.
async function paidOrder(txn) {
  if (!/^txn_[a-z0-9]{10,40}$/.test(txn)) throw new Error('Invalid payment reference.');
  for (let attempt = 0; ; attempt++) {
    const r = await fetch(`${PADDLE_API}/transactions/${txn}`, { headers: { Authorization: `Bearer ${PADDLE_KEY}`, 'Paddle-Version': '1' } });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error('Payment could not be confirmed.');
    const t = j.data || {};
    if (t.status === 'paid' || t.status === 'completed') {
      if (PADDLE_PRICE && !(t.items || []).some(i => i.price && i.price.id === PADDLE_PRICE)) throw new Error('This payment was for a different product.');
      return t.custom_data && t.custom_data.order;
    }
    // Paddle can take a few seconds to mark a just-finished checkout as paid
    if (attempt >= 5 || !['draft', 'ready', 'billed'].includes(t.status)) throw new Error('Payment not completed.');
    await new Promise(ok => setTimeout(ok, 2000));
  }
}

// After payment the page sends the buyer here with Paddle's transaction id;
// we confirm the payment with Paddle and render the print file.
app.get('/download', async (req, res) => {
  try {
    let order;
    if (req.query.txn && PADDLE_KEY) order = await paidOrder(String(req.query.txn));
    else if (req.query.demo && DEMO) order = String(req.query.demo);
    else throw new Error(PADDLE_KEY ? 'Missing payment reference.' : 'Checkout is not configured.');
    const request = cert.verify(order, 'order');
    if (!request) throw new Error('Invalid order.');
    // Issue the crystal. The registry refuses a shape that already belongs to another
    // certificate; in that (astronomically unlikely) case we draw a new serial and grow again.
    let png, info;
    for (let attempt = 0; ; attempt++) {
      ({ png, info } = (attempt === 0 && cacheGet(order)) || await run({ kind: 'poster', request, opt: { hd: true, baseUrl: BASE_URL, site: SITE } }));
      if (await registry.claim(info.fingerprint, info.id)) break;
      if (attempt >= 3) throw new Error('Could not issue a unique crystal. Please contact support.');
      request.serial = cert.newSerial();
    }
    // The print file is 6 to 20 MB, so it is streamed in pieces (hosts cap un-streamed responses).
    res.writeHead(200, { 'Content-Type': 'image/png', 'Content-Disposition': `attachment; filename="snowflake-${cert.certId(request)}.png"`, 'Cache-Control': 'no-store' });
    for (let o = 0; o < png.length; o += 262144) if (!res.write(png.subarray(o, o + 262144))) await new Promise(ok => res.once('drain', ok));
    res.end();
  } catch (e) { if (res.headersSent) res.destroy(); else res.status(400).send(e.message); }
});

// --- verification (what the QR code opens), in the visitor's language ---
app.get('/v/:token', (req, res) => {
  const r = cert.verify(req.params.token), lang = detect(req);
  res.set({ 'Cache-Control': 'private, no-cache', Vary: 'Accept-Language, Cookie' });
  res.status(r ? 200 : 404).type('html').send(pages.verify(lang, BASE_URL, r, req.params.token, r && cert.certId(r)));
});

app.get('/v/:token/flake.png', async (req, res) => {
  const request = cert.verify(req.params.token);
  if (!request) return res.sendStatus(404);
  try {
    const hit = cacheGet('v:' + req.params.token);
    const png = hit || (await run({ kind: 'flake', request })).png;
    if (!hit) cachePut('v:' + req.params.token, png);
    // the crystal for a given certificate never changes, so the CDN may keep it
    res.set('Cache-Control', 'public, max-age=86400, s-maxage=31536000, immutable').type('png').send(png);
  }
  catch (e) { res.status(502).send(e.message); }
});

if (require.main === module)
  app.listen(PORT, () => console.log(`Birth Snowflake on ${BASE_URL}  (${PADDLE_KEY ? 'Paddle ' + PADDLE_ENV : DEMO ? 'DEMO checkout: no payment taken' : 'checkout NOT configured'}; registry: ${registry.backend})`));
module.exports = app;
