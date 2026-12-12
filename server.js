// Birth Snowflake — web server. Stateless: no database, no logs of personal data.
const express = require('express');
const path = require('path');
const { Worker } = require('worker_threads');
const { searchPlaces } = require('./src/weather');
const { prettyDate } = require('./src/poster');
const cert = require('./src/cert');
const registry = require('./src/registry');

const PORT = process.env.PORT || 3000;
const BASE_URL = (process.env.BASE_URL || `http://localhost:${PORT}`).replace(/\/$/, '');
const SITE = process.env.SITE_NAME || new URL(BASE_URL).host;
const STRIPE_KEY = process.env.STRIPE_SECRET_KEY || '';
const PRICE_CENTS = +(process.env.PRICE_CENTS || 1900);
const MAX_JOBS = +(process.env.MAX_JOBS || 2);

// --- render queue (each crystal is grown in its own thread) ---
let running = 0; const waiting = [];
function run(data) {
  return new Promise((resolve, reject) => {
    const start = () => {
      running++;
      const w = new Worker(path.join(__dirname, 'src/worker.js'), { workerData: data });
      const done = fn => v => { running--; (waiting.shift() || (() => {}))(); fn(v); };
      w.once('message', done(m => m.ok ? resolve({ png: m.png && Buffer.from(m.png), preview: m.preview && Buffer.from(m.preview), info: m.info }) : reject(new Error(m.error))));
      w.once('error', done(reject));
    };
    running < MAX_JOBS ? start() : waiting.push(start);
  });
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
  if (!name || name.length > 40) throw new Error('Please enter a name (up to 40 characters).');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(Date.parse(date))) throw new Error('Please enter a valid date of birth.');
  if (date < '1940-01-01') throw new Error('Weather records begin in 1940, so we can only make snowflakes for births from 1940 onward.');
  if (hour !== null && !(Number.isInteger(hour) && hour >= 0 && hour <= 23)) throw new Error('Invalid time of birth.');
  if (!label || label.length > 80 || !isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) throw new Error('Please choose a place of birth from the list.');
  return { name, date, hour, label, lat, lon };
}

const app = express();
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/config', (_q, res) => res.json({ price: PRICE_CENTS / 100, demo: !STRIPE_KEY }));

app.get('/api/places', async (req, res) => {
  try { res.json(await searchPlaces(String(req.query.q || '').slice(0, 60))); }
  catch (e) { res.status(502).json({ error: e.message }); }
});

app.post('/api/preview', async (req, res) => {
  try {
    const request = parseRequest(req.body);
    request.serial = cert.newSerial(); // every order gets its own serial → its own crystal
    const order = cert.sign(request, 'order');
    const { png, preview, info } = await run({ kind: 'poster', request, opt: { hd: true, preview: true, baseUrl: BASE_URL, site: SITE } });
    cachePut(order, { png, info }); // the print file, ready if they buy
    res.json({ image: 'data:image/png;base64,' + preview.toString('base64'), info, order });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

app.post('/api/checkout', async (req, res) => {
  try {
    const order = String(req.body.order || '');
    const request = cert.verify(order, 'order');
    if (!request) throw new Error('Invalid order.');
    if (!STRIPE_KEY) return res.json({ url: `/download?demo=${encodeURIComponent(order)}` });
    const form = new URLSearchParams({
      mode: 'payment',
      success_url: `${BASE_URL}/download?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${BASE_URL}/`,
      'line_items[0][quantity]': '1',
      'line_items[0][price_data][currency]': 'usd',
      'line_items[0][price_data][unit_amount]': String(PRICE_CENTS),
      'line_items[0][price_data][product_data][name]': 'Birth Snowflake — print-ready certificate',
      'metadata[order]': order,
    });
    const r = await fetch('https://api.stripe.com/v1/checkout/sessions', { method: 'POST', headers: { Authorization: `Bearer ${STRIPE_KEY}` }, body: form });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error?.message || 'Payment provider error');
    res.json({ url: j.url });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// After payment: Stripe sends the buyer back here; we confirm payment and render the print file.
app.get('/download', async (req, res) => {
  try {
    let order;
    if (req.query.session_id && STRIPE_KEY) {
      const r = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(req.query.session_id)}`, { headers: { Authorization: `Bearer ${STRIPE_KEY}` } });
      const j = await r.json();
      if (!r.ok || j.payment_status !== 'paid') throw new Error('Payment not completed.');
      order = j.metadata?.order;
    } else if (req.query.demo && !STRIPE_KEY) order = req.query.demo;
    const request = cert.verify(order, 'order');
    if (!request) throw new Error('Invalid order.');
    // Issue the crystal. The registry refuses a shape that already belongs to another
    // certificate; in that (astronomically unlikely) case we draw a new serial and grow again.
    let png, info;
    for (let attempt = 0; ; attempt++) {
      ({ png, info } = (attempt === 0 && cacheGet(order)) || await run({ kind: 'poster', request, opt: { hd: true, baseUrl: BASE_URL, site: SITE } }));
      if (registry.claim(info.fingerprint, info.id)) break;
      if (attempt >= 3) throw new Error('Could not issue a unique crystal. Please contact support.');
      request.serial = cert.newSerial();
    }
    res.set({ 'Content-Type': 'image/png', 'Content-Disposition': `attachment; filename="snowflake-${cert.certId(request)}.png"`, 'Cache-Control': 'no-store' });
    res.send(png);
  } catch (e) { res.status(400).send(e.message); }
});

// --- verification (what the QR code opens) ---
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const page = (title, body) => `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><link rel="stylesheet" href="/style.css"><main class="verify">${body}</main></html>`;

app.get('/v/:token', (req, res) => {
  const r = cert.verify(req.params.token);
  if (!r) return res.status(404).send(page('Not verified', `<h1 class="bad">✕ Not a genuine certificate</h1><p>This code was not issued by us, or it has been altered.</p>`));
  res.send(page('Verified snowflake', `
    <p class="ok">✓ Genuine certificate</p>
    <h1>${esc(r.name)}</h1>
    <p>${esc(prettyDate(r.date, r.hour))} · ${esc(r.label)}</p>
    <img src="/v/${esc(req.params.token)}/flake.png" alt="The snowflake, re-grown live from the weather record" width="520" height="520">
    <p class="id">${cert.certId(r)}</p>
    <p class="muted">This crystal is being re-grown right now (it takes a minute or two to appear) from the archived weather above ${(+r.lat).toFixed(2)}°, ${(+r.lon).toFixed(2)}° on that date. It should match the print exactly. The details above are read from the signed code itself — we keep no record of them.</p>`));
});

app.get('/v/:token/flake.png', async (req, res) => {
  const request = cert.verify(req.params.token);
  if (!request) return res.sendStatus(404);
  try {
    const hit = cacheGet('v:' + req.params.token);
    const png = hit || (await run({ kind: 'flake', request })).png;
    if (!hit) cachePut('v:' + req.params.token, png);
    res.type('png').send(png);
  }
  catch (e) { res.status(502).send(e.message); }
});

app.listen(PORT, () => console.log(`Birth Snowflake on ${BASE_URL}  (${STRIPE_KEY ? 'Stripe live' : 'DEMO checkout — no payment taken'})`));
