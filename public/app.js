// Anonymous step counters for the host's analytics (no names, dates or places are sent).
const track = (name, data) => { try { window.va && window.va('event', { name, data }); } catch (e) {} };
// Home page behaviour: city search, free preview, Paddle checkout. Text comes from window.T (the page's language).
const $ = id => document.getElementById(id), T = window.T;
const tr = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]);
if ($('f')) for (let h = 0; h < 24; h++) { const p = String(h).padStart(2, '0'); $('hour').add(new Option(p + ':00 - ' + p + ':59', h)); }
if ($('f')) $('date').max = new Date(Date.now() - 8 * 864e5).toISOString().slice(0, 10);
let place = null, timer, priceLabel = '$19', demo = true, paddle = null;
const showPrice = () => document.querySelectorAll('.price').forEach(el => { el.textContent = priceLabel; });

// remember a language picked in the footer, so the home address keeps it
document.querySelectorAll('[data-lang]').forEach(a => a.addEventListener('click', () => {
  document.cookie = 'lang=' + a.dataset.lang + ';path=/;max-age=31536000;samesite=lax';
}));

// After payment Paddle tells the page, and the page asks our server for the print file.
// The server confirms the payment with Paddle itself before it renders anything.
function paid(txn) {
  try { Paddle.Checkout.close(); } catch {}
  const p = document.createElement('p'); p.className = 'note'; p.textContent = T.paid; if ($('out')) $('out').append(p);
  location.href = '/download?txn=' + encodeURIComponent(txn);
}
fetch('/api/config').then(r => r.json()).then(c => {
  priceLabel = '$' + c.price; demo = c.demo; paddle = c.paddle; showPrice();
  if (!paddle) return;
  const sc = document.createElement('script'); sc.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
  sc.onload = () => {
    if (paddle.env === 'sandbox') Paddle.Environment.set('sandbox');
    Paddle.Initialize({ token: paddle.token, eventCallback: ev => { if (ev.name === 'checkout.completed' && ev.data && ev.data.transaction_id) { track('purchase_completed'); paid(ev.data.transaction_id); } } });
    // show the buyer's local price (Paddle picks country and currency)
    Paddle.PricePreview({ items: [{ priceId: paddle.priceId, quantity: 1 }] }).then(r => {
      const t = r.data.details.lineItems[0].formattedTotals.total;
      if (t) { priceLabel = t; showPrice(); }
    }).catch(() => {});
  };
  document.head.append(sc);
}).catch(() => {});

if ($('f')) {
$('place').addEventListener('input', () => {
  place = null; clearTimeout(timer);
  const q = $('place').value.trim();
  if (q.length < 2) { $('places').replaceChildren(); return; }
  timer = setTimeout(async () => {
    const list = await fetch('/api/places?q=' + encodeURIComponent(q)).then(r => r.json()).catch(() => []);
    $('places').replaceChildren(...(Array.isArray(list) ? list : []).map(p => {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.textContent = p.label;
      b.onclick = () => { place = p; $('place').value = p.label; $('places').replaceChildren(); };
      li.append(b); return li;
    }));
  }, 250);
});

const el = (tag, text, cls) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (cls) n.className = cls; return n; };
$('f').addEventListener('submit', async e => {
  e.preventDefault(); $('err').textContent = '';
  if (!place) { $('err').textContent = T.err_city; return; }
  $('go').disabled = true;
  $('out').replaceChildren(el('div', null, 'spin'), el('p', T.out_wait, 'muted'));
  try {
    const short = [place.name, place.country].filter(Boolean).join(', ');
    // the same request id is sent again if the connection drops, so the server carries on
    // with the crystal it was already growing instead of starting another
    const rid = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');
    const body = JSON.stringify({ rid, name: $('name').value, date: $('date').value, hour: $('hour').value, label: short, lat: place.lat, lon: place.lon });
    let j;
    for (let attempt = 0; ; attempt++) {
      try {
        const r = await fetch('/api/preview', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
        j = await r.json(); break;
      } catch (netErr) {
        if (attempt >= 5) throw new Error(T.err_generic);
        await new Promise(ok => setTimeout(ok, 2500));
      }
    }
    if (j.error) throw new Error(T['err_' + j.code] || j.error || T.err_generic);
    const s = j.info.summary, g = j.info.ground;
    const img = el('img'); img.alt = T.out_alt; img.src = j.image;
    const facts = el('ul', null, 'facts');
    facts.append(el('li', j.info.type), el('li', T.fact_no + ' ' + j.info.id), el('li', tr(T.fact_grew, { t: s.cloudTemp, km: s.altitudeKm })), el('li', tr(T.fact_ground, { t: g.T, rh: g.RH })));
    const buy = el('button', T.buy + ': ', 'btn'); buy.id = 'buy'; buy.style.maxWidth = '420px'; buy.append(el('span', priceLabel, 'price'));
    buy.onclick = () => {
      if (demo) { location.href = '/download?demo=' + encodeURIComponent(j.order); return; }
      if (!paddle || !window.Paddle) { alert(T.err_checkout); return; }
      track('checkout_opened', { type: j.info.type });
      Paddle.Checkout.open({ items: [{ priceId: paddle.priceId, quantity: 1 }], customData: { order: j.order } });
    };
    const fin = el('a', T.buy_final, 'note'); fin.href = T.refunds_url; fin.style.display = 'block';
    track('preview_created', { type: j.info.type });
    $('out').replaceChildren(img, facts, buy, el('p', demo ? T.buy_demo : T.buy_note, 'note'), fin);
  } catch (err) {
    $('out').replaceChildren(el('p', T.out_empty, 'muted')); $('err').textContent = err.message || T.err_generic;
  } finally { $('go').disabled = false; }
});
}
