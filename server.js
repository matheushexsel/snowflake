// Birth Snowflake: web server. Stateless: no database, no logs of personal data.
const express = require('express');
const path = require('path');
const { Worker } = require('worker_threads');
const { searchPlaces } = require('./src/weather');
const cert = require('./src/cert');
const registry = require('./src/registry');
const { LANGS, detect } = require('./src/i18n');
const pages = require('./src/page');
const { priceFor, coupon } = require('./src/prices');

const PORT = process.env.PORT || 3000;
const BASE_URL = (process.env.BASE_URL || `http://localhost:${PORT}`).replace(/\/$/, '');
const SITE = process.env.SITE_NAME || new URL(BASE_URL).host;
// Dodo Payments (merchant of record). Without an API key the site runs in demo mode
// (free downloads): except in production, where it refuses to hand out files.
const DODO_KEY = process.env.DODO_API_KEY || process.env.DODO_PAYMENTS_API_KEY || '';
const DODO_ENV = process.env.DODO_ENV === 'test' ? 'test' : 'live';
const DODO_API = (process.env.DODO_API_BASE || `https://${DODO_ENV}.dodopayments.com`).replace(/\/$/, '');
const PRODUCTION = process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production';
// Keep the PayPal credentials available for receipts issued before checkout switched to Dodo.
const PROVIDER = require('./src/provider');
const PAYPAL_ID = process.env.PAYPAL_CLIENT_ID || '', PAYPAL_SECRET = process.env.PAYPAL_CLIENT_SECRET || '';
const PAYPAL_ENV = process.env.PAYPAL_ENV === 'live' ? 'live' : 'sandbox';
const PAYPAL_API = (process.env.PAYPAL_API_BASE || (PAYPAL_ENV === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com')).replace(/\/$/, '');
// Mercado Pago (Checkout Pro). When its access token is set, buyers in Brazil pay there (card or Pix).
const MP_TOKEN = process.env.MERCADOPAGO_ACCESS_TOKEN || '';
const MP_API = (process.env.MERCADOPAGO_API_BASE || 'https://api.mercadopago.com').replace(/\/$/, '');
const mp = (path, init = {}) => fetch(MP_API + path, { ...init, headers: { Authorization: `Bearer ${MP_TOKEN}`, 'content-type': 'application/json', ...(init.headers || {}) } });
const BASE_CHECKOUT = PROVIDER === 'paypal' ? !!(PAYPAL_ID && PAYPAL_SECRET) : !!DODO_KEY;
const CHECKOUT = BASE_CHECKOUT || !!MP_TOKEN;
const DEMO = !CHECKOUT && !PRODUCTION;
// Serverless instances are short-lived and share nothing, so nothing is held between
// requests there: the print file is grown again after payment.
const SERVERLESS = !!process.env.VERCEL;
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
      worker.on('message', m => { if (m && m.progress !== undefined && !('ok' in m)) promise.progress = m.progress; });
      worker.on('message', m => { if (m && 'ok' in m) finish(m); });
      const finish = done(m => m.ok ? resolve({ png: m.png && Buffer.from(m.png), preview: m.preview && Buffer.from(m.preview), info: m.info }) : reject(new Error(m.error)));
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
  const gallery = pages.EXAMPLES.map(x => `<image:image><image:loc>${BASE_URL}/examples/${x.slug}.jpg</image:loc></image:image>`).join('');
  const framed = n => n==='examples' ? pages.EXAMPLES.map(x=>`<image:image><image:loc>${BASE_URL}/examples/${x.slug}-frame.webp</image:loc></image:image>`).join('') : ['gift','birthday-gift','print-guide'].includes(n) ? `<image:image><image:loc>${BASE_URL}${pages.printPhoto}</image:loc></image:image>` : '';
  const entry = n => LANGS.map(l => `<url><loc>${loc(l, n)}</loc>` + LANGS.map(a => `<xhtml:link rel="alternate" hreflang="${a}" href="${loc(a, n)}"/>`).join('') +
    `<xhtml:link rel="alternate" hreflang="x-default" href="${loc('en', n)}"/>${n === 'examples' ? gallery : ''}${framed(n)}</url>`).join('');
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">` +
    pages.PAGES.map(entry).join('') + '</urlset>\n');
});

const country = req => String(req.headers['x-vercel-ip-country'] || '').slice(0, 2);
// which checkout this visitor gets
const providerOf = req => (MP_TOKEN && country(req).toUpperCase() === 'BR' ? 'mp' : PROVIDER);
const canPay = req => (providerOf(req) === 'mp' ? true : BASE_CHECKOUT);
const dodo = (path, init = {}) => fetch(DODO_API + path, { ...init, headers: { Authorization: `Bearer ${DODO_KEY}`, 'content-type': 'application/json' } });

// Optional second provider. Never change the existing regional default or coupon flows.
const productCache = new Map();
async function dodoOption(req) {
  if (!DODO_KEY || DODO_ENV !== 'live' || DODO_API !== 'https://live.dodopayments.com' ||
      providerOf(req) === 'dodo' || !canPay(req)) return false;
  const primary = priceFor(country(req), providerOf(req)), alt = priceFor(country(req), 'dodo');
  if (alt.currency !== primary.currency || alt.amount !== primary.amount) return false;
  const cached = productCache.get(alt.productId);
  if (cached && cached.until > Date.now()) return cached.ok;
  try {
    const r = await dodo('/products/' + alt.productId, {signal:AbortSignal.timeout(4500)});
    const item = r.ok && await r.json();
    const scale = ['JPY','KRW'].includes(alt.currency) ? 1 : 100;
    const ok = !!(item && item.product_id === alt.productId && !item.is_recurring && !item.archived &&
      item.price?.type === 'one_time_price' && item.price.currency === alt.currency &&
      item.price.price === Math.round(alt.amount * scale) && item.price.tax_inclusive === true);
    productCache.set(alt.productId,{ok,until:Date.now()+(ok?300000:30000)});
    return ok;
  } catch { return false; }
}
app.get('/api/payment-options', async (req,res) => {
  res.set('Cache-Control','no-store').json({defaultProvider:providerOf(req), available:canPay(req),
    dodo:providerOf(req)==='dodo' ? canPay(req) && DODO_ENV==='live' : await dodoOption(req)});
});

app.get('/api/config', (req, res) => {
  const cp = coupon(req.query.coupon), p = priceFor(country(req), providerOf(req), cp.percent);
  res.set('Cache-Control', 'private, no-store').json({ price: { amount: p.amount, currency: p.currency, full: p.full }, coupon: cp, demo: DEMO, checkout: canPay(req), provider: providerOf(req) });
});

// PayPal API calls carry a short-lived access token, fetched with the app's credentials.
let ppToken = null;
async function paypal(path, init = {}) {
  if (!ppToken || ppToken.until < Date.now()) {
    const r = await fetch(PAYPAL_API + '/v1/oauth2/token', { method: 'POST', body: 'grant_type=client_credentials',
      headers: { Authorization: 'Basic ' + Buffer.from(PAYPAL_ID + ':' + PAYPAL_SECRET).toString('base64'), 'content-type': 'application/x-www-form-urlencoded' } });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.access_token) { console.error('paypal auth failed', r.status, j.error || ''); throw new Error('Checkout could not be opened.'); }
    ppToken = { value: j.access_token, until: Date.now() + ((j.expires_in || 300) - 60) * 1000 };
  }
  return fetch(PAYPAL_API + path, { ...init, headers: { Authorization: 'Bearer ' + ppToken.value, 'content-type': 'application/json', ...(init.headers || {}) } });
}
// PayPal's custom_id holds 127 characters, too few for the order token, so it carries the token's hash.
// The order token travels through PayPal's return address sealed (AES-256-GCM with a key derived
// from the signing secret), so PayPal cannot read the name or birth details inside it and the
// buyer can finish in any browser.
const crypto = require('crypto');
const sealKey = () => crypto.createHash('sha256').update('order-seal:' + cert.secret()).digest();
function seal(text) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', sealKey(), iv);
  return Buffer.concat([iv, c.update(text, 'utf8'), c.final(), c.getAuthTag()]).toString('base64url');
}
function unseal(k) {
  try {
    const b = Buffer.from(String(k), 'base64url'), d = crypto.createDecipheriv('aes-256-gcm', sealKey(), b.subarray(0, 12));
    d.setAuthTag(b.subarray(b.length - 16));
    return Buffer.concat([d.update(b.subarray(12, b.length - 16)), d.final()]).toString('utf8');
  } catch (e) { return ''; }
}
const orderHash = order => require('crypto').createHash('sha256').update(order).digest('hex');

// Opens a checkout for one certificate. The payment is tied to the signed order token (in the
// payment's metadata at Dodo, as a hash at PayPal), so nothing has to be stored on our side.
app.post('/api/checkout', express.json({ limit: '4kb' }), async (req, res) => {
  try {
    const alternate = req.body?.provider === 'dodo' && providerOf(req) !== 'dodo';
    if (alternate && (req.body.coupon || !await dodoOption(req))) throw new Error('Dodo unavailable');
    const PROV = alternate ? 'dodo' : providerOf(req);
    if (!canPay(req)) throw new Error('Checkout is not configured.');
    const order = String((req.body || {}).order || '');
    if (!cert.verify(order, 'order')) throw new Error('Invalid order.');
    const back = /^\/[a-z\-\/]{0,40}$/.test((req.body || {}).back || '') ? req.body.back : '/create';
    const cp = coupon((req.body || {}).coupon), p = priceFor(country(req), PROV, cp.percent);
    // a 100% code skips the payment provider: the download itself checks and uses up the code
    if (cp.percent === 100) return res.json({ free: 'free=' + cp.code + '&k=' + seal(order) });
    let r, url;
    if (PROV === 'mp') {
      const ret = BASE_URL + back + '?paid=mp&k=' + seal(order);
      r = await mp('/checkout/preferences', { method: 'POST', body: JSON.stringify({
        items: [{ title: SITE + ' snowflake certificate', quantity: 1, currency_id: p.currency, unit_price: p.amount }],
        external_reference: orderHash(order),
        back_urls: { success: ret, pending: ret, failure: BASE_URL + back },
        auto_return: 'approved', statement_descriptor: 'BORNFLAKE',
        payment_methods: { excluded_payment_types: [{ id: 'ticket' }], installments: 1 },   // no boleto: it takes days to clear
      }) });
      const j = await r.json().catch(() => ({}));
      url = j.init_point;
      if (!r.ok || !url) console.error('checkout failed', r.status, j.error || '', j.message || '');
    } else if (PROV === 'paypal') {
      r = await paypal('/v2/checkout/orders', { method: 'POST', body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [{ custom_id: orderHash(order), description: SITE + ' snowflake certificate', amount: { currency_code: p.currency, value: p.value } }],
        payment_source: { paypal: { experience_context: { brand_name: SITE, shipping_preference: 'NO_SHIPPING', user_action: 'PAY_NOW', landing_page: 'GUEST_CHECKOUT', return_url: BASE_URL + back + '?paid=paypal&k=' + seal(order), cancel_url: BASE_URL + back } } },
      }) });
      const j = await r.json().catch(() => ({}));
      url = ((j.links || []).find(l => l.rel === 'payer-action' || l.rel === 'approve') || {}).href;
      if (!r.ok || !url) console.error('checkout failed', r.status, j.name || '', ((j.details || [])[0] || {}).issue || '');
    } else {
      r = await dodo('/checkouts', { method: 'POST', body: JSON.stringify({
        product_cart: [{ product_id: p.productId, quantity: 1 }],
        metadata: { order }, ...(cp.code ? { discount_codes: [cp.code] } : {}),
        return_url: BASE_URL + back, cancel_url: BASE_URL + back,
      }) });
      const j = await r.json().catch(() => ({}));
      url = j.checkout_url;
      if (!r.ok || !url) console.error('checkout failed', r.status, j.code || '');
    }
    if (!r.ok || !url) throw new Error('Checkout could not be opened.');
    res.json({ url });
  } catch (err) { res.status(400).json({ error: err.message }); }
});

const {getBirthWeather}=require('./src/weather');
app.post('/api/day-weather',async(req,res)=>{
  res.set('Cache-Control','no-store');
  try{
    const {lat,lon,date}=parseRequest({...req.body,hour:null,name:'Weather',label:'City'});
    if(new Date(date).toISOString().slice(0,10)!==date||Date.parse(date)>Date.now()-8*864e5)throw Error();
    const {hours}=await getBirthWeather(lat,lon,date,null);
    const day=hours.filter(h=>h.time.startsWith(date)), noon=day.find(h=>h.time.endsWith('T12:00'));
    if(!noon||day.length<23)throw Error();
    res.json({min:Math.min(...day.map(h=>h.T)),max:Math.max(...day.map(h=>h.T)),rh:noon.RH});
  }catch{res.status(422).json({error:'unavailable'})}
});
let births;
app.get('/api/birth-average',async(req,res)=>{
  const year=String(req.query.year);
  if(!/^(19[6-9]\d|20\d\d)$/.test(year)||+year>new Date().getUTCFullYear())return res.status(400).json({});
  try{
    if(!births)births=Promise.all(['SP.POP.TOTL','SP.DYN.CBRT.IN'].map(async id=>{
      const r=await fetch('https://api.worldbank.org/v2/country/WLD/indicator/'+id+'?format=json&per_page=150',{signal:AbortSignal.timeout(9000)});
      if(!r.ok)throw Error();
      return Object.fromEntries((await r.json())[1].map(j=>[j.date,j.value]));
    }));
    const [pop,rate]=await births;
    if(!pop[year]||!rate[year])return res.status(404).json({});
    const days=(Date.UTC(+year+1,0,1)-Date.UTC(+year,0,1))/86400000;
    res.set('Cache-Control','public,s-maxage=86400').json({daily:Math.round(pop[year]*rate[year]/1000/days)});
  }catch{births=null;res.status(503).json({})}
});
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
  // While the crystal grows the reply is only whitespace, which keeps the connection alive and
  // leaves the body valid JSON: a newline is a heartbeat, and each space is one percent done.
  let sent = 0;
  const pulse = () => { const p = Math.min(99, job.work.progress || 0); res.write(p > sent ? ' '.repeat(p - sent) : '\n'); sent = Math.max(sent, p); };
  pulse();
  const beat = setInterval(pulse, 1000);
  let open = true; job.watchers++;
  const leave = () => {
    if (!open) return; open = false; clearInterval(beat); job.watchers--;
    // nobody listening: give the page a moment to reconnect, then stop the render
    setTimeout(() => { if (job.watchers === 0) job.work.cancel(); }, 20000).unref();
  };
  res.on('close', leave);
  job.result.then(j => j, e => ({ error: e.message, code: e.code })).then(j => { if (open) { clearInterval(beat); res.end(JSON.stringify(j)); } });
});

// Confirms with PayPal that the buyer approved this order, takes the payment if it has not
// been taken yet, and checks that it was opened for this exact order token.
async function paidPaypal(id, order) {
  if (!/^[A-Z0-9]{10,30}$/.test(id)) throw new Error('Invalid payment reference.');
  let r = await paypal('/v2/checkout/orders/' + id), o = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error('Payment could not be confirmed.');
  if (((o.purchase_units || [])[0] || {}).custom_id !== orderHash(order)) throw new Error('This payment was for a different order.');
  if (o.status === 'APPROVED' && PROVIDER === 'paypal') {
    r = await paypal('/v2/checkout/orders/' + id + '/capture', { method: 'POST', headers: { 'PayPal-Request-Id': 'cap-' + id } });
    o = await r.json().catch(() => ({}));
    if (!r.ok) { console.error('capture failed', r.status, o.name || '', ((o.details || [])[0] || {}).issue || ''); throw new Error('Payment not completed.'); }
  }
  const cap = ((((o.purchase_units || [])[0] || {}).payments || {}).captures || [])[0] || {};
  if (o.status !== 'COMPLETED' || cap.status !== 'COMPLETED') throw new Error(cap.status === 'PENDING' ? 'Payment is still pending at PayPal. Try again in a few minutes.' : 'Payment not completed.');
  return order;
}

// Confirms with Mercado Pago that this payment is approved and was opened for this exact order token.
async function paidMp(id, order) {
  if (!/^\d{5,20}$/.test(id)) throw new Error('Invalid payment reference.');
  const r = await mp('/v1/payments/' + id), t = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error('Payment could not be confirmed.');
  if (t.external_reference !== orderHash(order)) throw new Error('This payment was for a different order.');
  if (t.status === 'pending' || t.status === 'in_process' || t.status === 'authorized') throw new Error('Payment is still pending at Mercado Pago. Open this page again once it is approved.');
  if (t.status !== 'approved') throw new Error(t.status === 'refunded' || t.status === 'charged_back' ? 'This payment was refunded.' : 'Payment not completed.');
  return order;
}

// Confirms with Dodo Payments that a payment succeeded, and returns the order it paid for.
// The order token was put in the payment's metadata when the checkout was opened.
async function paidOrder(pay) {
  if (!/^pay_[A-Za-z0-9_]{8,60}$/.test(pay)) throw new Error('Invalid payment reference.');
  for (let attempt = 0; ; attempt++) {
    const r = await dodo('/payments/' + pay);
    const t = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error('Payment could not be confirmed.');
    if (t.status === 'succeeded') {
      if ((t.refunds || []).some(f => f.status === 'succeeded')) throw new Error('This payment was refunded.');
      return t.metadata && t.metadata.order;
    }
    // a just-finished checkout can take a few seconds to settle
    if (attempt >= 5 || !['processing', 'requires_capture', 'requires_confirmation'].includes(t.status)) throw new Error('Payment not completed.');
    await new Promise(ok => setTimeout(ok, 2000));
  }
}

// After payment the page sends the buyer here with the payment id;
// we confirm the payment with Dodo Payments and render the print file.
app.get('/download', async (req, res) => {
  try {
    let order;
    if (req.query.mp && MP_TOKEN) order = await paidMp(String(req.query.mp), unseal(req.query.k));
    else if (req.query.pp && PAYPAL_ID && PAYPAL_SECRET) order = await paidPaypal(String(req.query.pp), req.query.k ? unseal(req.query.k) : String(req.query.o || ''));
    else if (req.query.pay && DODO_KEY && (PROVIDER === 'dodo' || (DODO_ENV === 'live' && DODO_API === 'https://live.dodopayments.com'))) order = await paidOrder(String(req.query.pay));
    else if (req.query.free) {
      const cp = coupon(req.query.free);
      order = unseal(req.query.k);
      if (cp.percent !== 100 || !cert.verify(order, 'order')) throw new Error('Invalid code.');
      // a one-time code belongs to the first certificate it is used for (that one can be downloaded again)
      if (!(await registry.claim('coupon-' + cp.code, orderHash(order)))) throw new Error('This code has already been used.');
    }
    else if (req.query.demo && DEMO) order = String(req.query.demo);
    else throw new Error(CHECKOUT ? 'Missing payment reference.' : 'Checkout is not configured.');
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
  app.listen(PORT, () => console.log(`Birth Snowflake on ${BASE_URL}  (${CHECKOUT ? (PROVIDER === 'paypal' ? 'PayPal ' + PAYPAL_ENV : 'Dodo Payments ' + DODO_ENV) + (MP_TOKEN ? ' + Mercado Pago for Brazil' : '') : DEMO ? 'DEMO checkout: no payment taken' : 'checkout NOT configured'}; registry: ${registry.backend})`));
module.exports = app;

