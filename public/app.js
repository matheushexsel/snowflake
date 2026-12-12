// Anonymous step counters for the host's analytics (no names, dates or places are sent).
const track = (name, data) => { try { window.va && window.va('event', { name, data }); } catch (e) {} };
// Home page behaviour: city search, free preview, checkout. Text comes from window.T (the page's language).
const $ = id => document.getElementById(id), T = window.T;
const tr = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]);
if ($('f')) for (let h = 0; h < 24; h++) { const p = String(h).padStart(2, '0'); $('hour').add(new Option(p + ':00 - ' + p + ':59', h)); }
if ($('f')) $('date').max = new Date(Date.now() - 8 * 864e5).toISOString().slice(0, 10);
let place = null, timer, priceLabel = '$19', demo = true, checkout = false;
const showPrice = () => document.querySelectorAll('.price').forEach(el => { el.textContent = priceLabel; });

// remember a language picked in the footer, so the home address keeps it
document.querySelectorAll('[data-lang]').forEach(a => a.addEventListener('click', () => {
  document.cookie = 'lang=' + a.dataset.lang + ';path=/;max-age=31536000;samesite=lax';
}));

// The checkout page sends the buyer back here with the payment id; the page then asks our
// server for the print file. The server confirms the payment itself before it renders anything.
const back = new URLSearchParams(location.search);
const goDownload = q => {
  track('purchase_completed');
  // a clear "paid" panel with a button, in case the browser does not start the download by itself
  const h = document.createElement('p'); h.className = 'paid'; h.textContent = T.paid;
  const a = document.createElement('a'); a.className = 'btn'; a.href = '/download?' + q; a.textContent = T.paid_btn;
  a.style.cssText = 'display:block;text-align:center;text-decoration:none;max-width:420px';
  if ($('out')) { $('out').replaceChildren(h, a); $('out').scrollIntoView({ block: 'center' }); }
  setTimeout(() => { location.href = '/download?' + q; }, 600);
};
if (back.get('payment_id')) {          // Dodo Payments
  history.replaceState(null, '', location.pathname);
  if (back.get('status') === 'succeeded') goDownload('pay=' + encodeURIComponent(back.get('payment_id')));
  else if ($('err')) $('err').textContent = T.err_checkout;
} else if (back.get('paid') === 'paypal' && back.get('token')) {   // PayPal: the sealed order comes back in the address
  history.replaceState(null, '', location.pathname);
  let saved = ''; try { saved = localStorage.getItem('order') || ''; } catch (e) {}
  const pp = 'pp=' + encodeURIComponent(back.get('token'));
  if (back.get('k')) goDownload(pp + '&k=' + encodeURIComponent(back.get('k')));
  else if (saved) goDownload(pp + '&o=' + encodeURIComponent(saved));
  else if ($('err')) $('err').textContent = T.err_checkout;
}
fetch('/api/config').then(r => r.json()).then(c => {
  demo = c.demo; checkout = c.checkout;
  try { priceLabel = new Intl.NumberFormat(document.documentElement.lang || 'en', { style: 'currency', currency: c.price.currency, maximumFractionDigits: c.price.amount % 1 ? 2 : 0 }).format(c.price.amount); }
  catch (e) { priceLabel = c.price.currency + ' ' + c.price.amount; }
  showPrice();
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
      if (!checkout) { alert(T.err_checkout); return; }
      track('checkout_opened', { type: j.info.type });
      buy.disabled = true;
      try { localStorage.setItem('order', j.order); } catch (e) {}
      fetch('/api/checkout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ order: j.order, back: location.pathname }) })
        .then(r => r.json()).then(c => { if (!c.url) throw new Error(); location.href = c.url; })
        .catch(() => { buy.disabled = false; alert(T.err_checkout); });
    };
    const fin = el('a', T.buy_final, 'note'); fin.href = T.refunds_url; fin.style.display = 'block';
    track('preview_created', { type: j.info.type });
    $('out').replaceChildren(img, facts, buy, el('p', demo ? T.buy_demo : T.buy_note, 'note'), fin);
  } catch (err) {
    $('out').replaceChildren(el('p', T.out_empty, 'muted')); $('err').textContent = err.message || T.err_generic;
  } finally { $('go').disabled = false; }
});
}
