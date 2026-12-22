// Anonymous step counters for the host's analytics (no names, dates or places are sent).
const track = (name, data) => { try { window.va && window.va('event', { name, data }); } catch (e) {} };
// Home page behaviour: city search, free preview, checkout. Text comes from window.T (the page's language).
const $ = id => document.getElementById(id), T = window.T;
const tr = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]);
if ($('f')) for (let h = 0; h < 24; h++) { const p = String(h).padStart(2, '0'); $('hour').add(new Option(p + ':00 - ' + p + ':59', h)); }
if ($('f')) $('date').max = new Date(Date.now() - 8 * 864e5).toISOString().slice(0, 10);
let place = null, timer, priceLabel = '…', demo = false, checkout = false;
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
if (back.get('paid') === 'mp' && (back.get('payment_id') || back.get('collection_id'))) {   // Mercado Pago
  history.replaceState(null, '', location.pathname);
  const st = back.get('status') || back.get('collection_status'), id = back.get('payment_id') || back.get('collection_id');
  if (back.get('k') && /^\d+$/.test(id) && st !== 'rejected' && st !== 'null') goDownload('mp=' + id + '&k=' + encodeURIComponent(back.get('k')));
  else if ($('err')) $('err').textContent = T.err_checkout;
} else if (back.get('payment_id')) {          // Dodo Payments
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
// A promo code can arrive in the link (?coupon=CODE or ?cupom=CODE) or be typed next to the buy button.
let couponCode = '', couponPct = 0, provider = '';
try { couponCode = (back.get('coupon') || back.get('cupom') || localStorage.getItem('coupon') || '').trim().toUpperCase().slice(0, 20); } catch (e) {}
const money = (cur, v) => { try { return new Intl.NumberFormat(document.documentElement.lang || 'en', { style: 'currency', currency: cur, maximumFractionDigits: v % 1 ? 2 : 0 }).format(v); } catch (e) { return cur + ' ' + v; } };
function loadPrice(code) {
  return fetch('/api/config' + (code ? '?coupon=' + encodeURIComponent(code) : '')).then(r => r.json()).then(c => {
    demo = c.demo; checkout = c.checkout; provider = c.provider;
    couponCode = c.coupon.code; couponPct = c.coupon.percent;
    try { couponCode ? localStorage.setItem('coupon', couponCode) : localStorage.removeItem('coupon'); } catch (e) {}
    priceLabel = money(c.price.currency, c.price.amount);
    showPrice();
    if ($('dodo-extra')) $('dodo-extra').style.display = couponCode ? 'none' : '';
    return c;
  });
}
loadPrice(couponCode).catch(() => { if ($('err')) $('err').textContent = T.err_checkout; });

const ui=T.growth;
const chatgptAds = back.get('utm_source') === 'chatgpt' && back.get('utm_medium') === 'cpc'
  && back.get('utm_campaign') === 'bornflake_br_aniversario';
const channel=chatgptAds ? 'chatgpt_ads' : ['invite','pinterest','whatsapp','github'].includes(back.get('utm_source'))?back.get('utm_source'):'other';
let variant=back.get('home')==='gift'?'gift':back.get('home')==='art'?'art':'direct';
const hero=document.querySelector('[data-home]');
if(hero){
 variant=Math.random()<.5?'art':'gift';
 try{const v=sessionStorage.getItem('bfhero');if(['gift','art'].includes(v))variant=v;sessionStorage.setItem('bfhero',variant)}catch{}
 const shot=hero.querySelector('.shot');
 if(variant==='gift'){
  shot.removeAttribute('srcset');shot.src='/examples/birth-snowflake-gift.webp';shot.alt=ui[3];shot.width=900;shot.height=1350;
  const caption=document.createElement('p');caption.className='note center';caption.textContent=ui[3];caption.style.maxWidth='360px';shot.parentElement.after(caption);
 }
 track('home_seen',{variant});
 for(const link of document.querySelectorAll('a[href$="/create"]')){
  link.href+='?home='+variant;
  link.addEventListener('click',()=>track('home_create_click',{variant}));
 }
}
if($('f')&&ui){
 const stats={channel,variant};
 const form=$('f'),city=$('place'),day=$('date');
 const format=d=>new Date(d+'T12:00:00').toLocaleDateString(document.documentElement.lang);
 $('dates').textContent=ui[11]+' · '+format(day.min)+' – '+format(day.max);
 form.addEventListener('input',()=>track('form_started',stats),{once:true});
 const blocked=new Set();
 form.addEventListener('invalid',e=>{const field=e.target.id;if(!blocked.has(field)){blocked.add(field);track('field_invalid',{field,...stats})}},true);
 const samples=T.samples;
 let index=Math.max(0,samples.findIndex(item=>item.slug===back.get('sample')));
 const jump=$('sample-jump');
 if(jump)jump.onclick=()=>{$('out').scrollIntoView({block:'start'});track('example_view',stats)};
 function decorate(img,example){
  img.className='art framed';
  const controls=document.createElement('div');
  const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.className='switch';b.onclick=fn;controls.append(b);return b};
  const toggle=on=>{img.classList.toggle('framed',on);a.setAttribute('aria-pressed',on);b.setAttribute('aria-pressed',!on);track('frame_view',{mode:on?'framed':'plain',example,...stats})};
  const a=button(ui[4],()=>toggle(true)),b=button(ui[5],()=>toggle(false));
  a.setAttribute('aria-pressed','true');b.setAttribute('aria-pressed','false');
  const note=document.createElement('p');note.className='note';note.textContent=ui[3];
  if(example){
   const label=document.createElement('p');label.className='note';
   const show=()=>{
    const item=samples[index];
    const path='/examples/'+item.slug+'-540.webp';
    img.src=path;
    const thumb=jump?.querySelector('img');
    if(thumb)thumb.src=path;
    label.textContent=img.alt=item.name+' · '+item.place;
   };
   show();img.before(label);
   button(ui[2],()=>{index=(index+1)%samples.length;show();track('sample_changed',stats)});
   button(ui[12],()=>{$('name').focus();form.scrollIntoView({block:'center'})});
  }
  img.after(controls,note);
 }
 const sample=$('sample-img');if(sample)decorate(sample,true);
 const watcher=new MutationObserver(()=>{
  const img=$('out').querySelector('img:not(.art)');
  if(!img || !$('buy'))return;
  decorate(img,false);
  const link=document.createElement('a');link.textContent=ui[9];link.className='btn ghost';link.style.maxWidth='420px';
  link.href='https://wa.me/?text='+encodeURIComponent(ui[8]+' · '+location.origin+location.pathname+'?utm_source=whatsapp&utm_medium=referral&utm_campaign=sky');
  link.target='_blank';link.rel='noopener noreferrer';link.onclick=()=>track('whatsapp_click',stats);$('out').append(link);
  if(matchMedia('(max-width:820px)').matches && $('out').getBoundingClientRect().top>=0){
   $('out').scrollIntoView({block:'start'});
  }
  track('result_seen',stats);
 });
 watcher.observe($('out'),{childList:true});
}
if ($('f')) {
const toolSource = ["birth-weather","moon-phase","birthday-twins","birthday-compatibility","birthstone","our-sky","age-in-seconds","birthday-countdown","birthday-card","couple-snowflakes","family-snowflakes","on-this-day"].includes(back.get('occasion'));
const source = back.get('occasion') === 'gallery' ? 'gallery' : toolSource ? back.get('occasion') : back.get('occasion') === 'weekday' ? 'weekday' : back.get('utm_source') === 'invite' ? 'invite' : back.get('occasion') === 'birthday' ? 'birthday' : back.get('utm_source') === 'github' ? 'github' : 'other';
track('creator_viewed', { source,channel,home:variant, variant: toolSource && back.get('v')==='b'?'b':toolSource?'a':'other' });
let version=0;
const status=$('city-status');
const choose=p=>{
  ++version;place=p;$('place').value=p.label;$('places').replaceChildren();status.textContent='';$('err').textContent='';
  track('city_selected',{source,channel,variant});
};
$('place').addEventListener('input', () => {
  const current=++version;
  place=null;clearTimeout(timer);$('places').replaceChildren();$('err').textContent='';
  const q=$('place').value.trim();
  status.textContent=q.length<2?ui[0]:ui[10];
  if(q.length<2)return;
  timer=setTimeout(async()=>{
    try{
      const r=await fetch('/api/places?q='+encodeURIComponent(q));
      if(!r.ok)throw Error();
      const list=await r.json();
      if(current!==version)return;
      if(!Array.isArray(list))throw Error();
      status.textContent=list.length?ui[0]:ui[1];
      if(!list.length)track('city_empty',{source,channel});
      $('places').replaceChildren(...list.map(p=>{
        const li=document.createElement('li'),b=document.createElement('button');
        b.type='button';b.textContent=p.label;b.onclick=()=>choose(p);li.append(b);return li;
      }));
    }catch{if(current===version){status.textContent=T.err_generic;track('city_error',{source,channel})}}
  },250);
});
$('place').addEventListener('keydown',e=>{
 const buttons=$('places').querySelectorAll('button');
 if(e.key==='ArrowDown'&&buttons.length){e.preventDefault();buttons[0].focus()}
 if(e.key==='Enter'&&!place){e.preventDefault();if(buttons.length===1)buttons[0].click();else if(buttons.length)buttons[0].focus()}
});
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (cls) n.className = cls; return n; };
$('f').addEventListener('submit', async e => {
  e.preventDefault(); $('err').textContent = '';
  if ($('go').disabled) return;
  if (!place) {
    track('city_required',{source,channel,variant});
    const first=$('places').querySelector('button');
    (first || $('place')).focus();
    $('err').textContent = T.err_city;
    $('place').scrollIntoView({block:'center'});
    return;
  }
  track('preview_started', { source,channel,variant });
  $('sample-jump')?.remove();
  $('go').disabled = true;
  const bar = el('div', null, 'bar'), fill = el('i'), pctEl = el('p', '0%', 'pct');
  bar.append(fill); bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', '100');
  let shown = 0;
  const progress = p => { if (p <= shown) return; shown = p; fill.style.width = p + '%'; pctEl.textContent = p + '%'; bar.setAttribute('aria-valuenow', p); };
  $('out').replaceChildren(el('div', null, 'spin'), bar, pctEl, el('p', T.out_wait, 'muted'));
  // some crystals report little while they are built: keep the bar moving slowly so it never looks frozen
  const creep = setInterval(() => { if (!bar.isConnected) return clearInterval(creep); if (shown < 85) progress(shown + 1); }, 1500);
  try { $('out').scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}   // on a phone the form fills the screen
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
        // the reply streams whitespace while the crystal grows: each space is one percent done
        if (r.body && r.body.getReader) {
          const rd = r.body.getReader(), dec = new TextDecoder(); let txt = '', pct = 0, started = false;
          for (;;) {
            const { done, value } = await rd.read(); if (done) break;
            const part = dec.decode(value, { stream: true });
            if (!started) { for (const ch of part) { if (ch === ' ') pct++; else if (ch !== '\n') { started = true; break; } } progress(started ? 100 : pct); }
            txt += part;
          }
          j = JSON.parse(txt);
        } else j = await r.json();
        break;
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
    const extra = el('button', 'Dodo Payments · ', 'btn ghost');
    extra.type = 'button'; extra.id = 'dodo-extra'; extra.style.maxWidth = '420px';
    extra.append(el('span', priceLabel, 'price'));
    const pay = async alternate => {
      if (buy.disabled || (alternate && couponCode)) return;
      if (priceLabel === '…') {
        buy.disabled = true;
        try { await loadPrice(couponCode); $('err').textContent = ''; }
        catch { alert(T.err_checkout); }
        finally { buy.disabled = false; }
        return; // Show the recovered price before the buyer confirms.
      }
      if (demo) { location.href = '/download?demo=' + encodeURIComponent(j.order); return; }
      if (!checkout) { alert(T.err_checkout); return; }
      track('checkout_opened', { channel,home:variant,type: j.info.type, source, provider:alternate?'dodo':provider });
      extra.disabled = true;
      buy.disabled = true;
      try { localStorage.setItem('order', j.order); } catch (e) {}
      fetch('/api/checkout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ order: j.order, back: location.pathname, coupon: couponCode, ...(alternate ? {provider:"dodo"} : {}) }) })
        .then(r => r.json()).then(c => { if (c.free) return goDownload(c.free); if (!c.url) throw new Error(); location.href = c.url; })
        .catch(() => { extra.disabled = false; buy.disabled = false; alert(T.err_checkout); });
    };
    buy.onclick = () => pay(false);
    extra.onclick = () => pay(true);
    if (provider !== 'dodo' && checkout && !demo) {
      fetch('/api/payment-options').then(r=>r.json()).then(o=>{
        if (o.dodo && buy.isConnected) { extra.style.display = couponCode ? 'none' : ''; buy.after(extra); }
      }).catch(()=>{});
    }
    // promo code row
    const cIn = el('input'); cIn.placeholder = T.coupon_label; cIn.value = couponCode; cIn.maxLength = 20; cIn.autocapitalize = 'characters'; cIn.setAttribute('aria-label', T.coupon_label);
    const cBtn = el('button', T.coupon_apply, 'btn ghost'); cBtn.type = 'button';
    const cMsg = el('p', couponPct ? tr(T.coupon_ok, { p: couponPct }) : '', 'note'); cMsg.setAttribute('aria-live', 'polite');
    const cRow = el('div', null, 'coupon'); cRow.append(cIn, cBtn);
    const apply = () => { const typed = cIn.value.trim(); cBtn.disabled = true;
      loadPrice(typed).then(c => { cIn.value = c.coupon.code || typed; cMsg.textContent = c.coupon.percent ? tr(T.coupon_ok, { p: c.coupon.percent }) : (typed ? T.coupon_bad : ''); })
        .catch(() => {}).finally(() => { cBtn.disabled = false; }); };
    cBtn.onclick = apply; cIn.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); apply(); } });
    const fin = el('a', T.buy_final, 'note'); fin.href = T.refunds_url; fin.style.display = 'block';
    track('preview_created', { channel,home:variant,type: j.info.type, source, variant:toolSource && back.get('v')==='b'?'b':toolSource?'a':'other' });
    const promo = el('details'), summary = el('summary', T.coupon_label);
    summary.style.cursor = 'pointer';
    promo.open = !!couponPct;
    promo.append(summary, cRow, cMsg);
    const [invite, copied] = ({
      pt: ['Convidar alguém para criar um floco grátis', 'Link copiado, sem dados de nascimento'],
      en: ['Invite a friend to preview a snowflake', 'Link copied without birth details'],
      es: ['Invitar a alguien a crear su copo', 'Enlace copiado sin datos de nacimiento'],
      fr: ['Inviter un proche à créer son flocon', 'Lien copié sans données de naissance'],
      de: ['Freunde zur Vorschau einladen', 'Link ohne Geburtsdaten kopiert'],
      it: ['Invita qualcuno a creare un fiocco', 'Link copiato senza dati di nascita']
    })[document.documentElement.lang.split('-')[0]] || ['Invite a friend', 'Link copied'];
    const share = el('button', invite, 'btn ghost');
    share.type = 'button';
    share.style.maxWidth = '420px';
    share.onclick = async () => {
      const url = location.origin + location.pathname + '?utm_source=invite&utm_medium=referral&utm_campaign=preview';
      try {
        if (navigator.share) {
          await navigator.share({ title: 'Bornflake', url });
          track('invite_shared');
        } else {
          await navigator.clipboard.writeText(url);
          share.textContent = copied;
          track('invite_copied');
        }
      } catch (err) { if (err.name !== 'AbortError') window.prompt(invite, url); }
    };
    $('out').replaceChildren(img, buy, el('p', demo ? T.buy_demo : (provider === 'mp' ? T.buy_note.replace(/Dodo Payments|PayPal/, 'Mercado Pago') : T.buy_note), 'note'), promo, fin, facts, share);
  } catch (err) {
    track('preview_failed', { source,channel,variant });
    $('out').replaceChildren(el('p', T.out_empty, 'muted')); $('err').textContent = err.message || T.err_generic;
  } finally { $('go').disabled = false; }
});
}

function birthStats(birth, today, locale) {
  const [year,month,day] = birth.split('-').map(Number);
  const start = Date.UTC(year,month-1,day);
  const now = Date.UTC(today.getFullYear(),today.getMonth(),today.getDate());
  let next;
  for(let y=today.getFullYear(); ; y++){
    next = new Date(Date.UTC(y,month-1,day));
    if(next >= now && next.getUTCMonth() === month-1) break;
  }
  const fmt = opts => new Intl.DateTimeFormat(locale,{timeZone:'UTC',...opts});
  return [fmt({weekday:'long'}).format(start), ((now-start)/86400000).toLocaleString(locale), fmt({dateStyle:'full'}).format(next)];
}
if ($('weekday-form')) {
  const field=$('birth-day'), now=new Date(), lang=document.documentElement.lang;
  field.max=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
  const labels=JSON.parse($('day-labels').textContent);
  field.oninput=()=>$('day-result').replaceChildren();
  $('weekday-form').onsubmit=e=>{
    e.preventDefault();
    if(!field.value || !field.checkValidity()) return;
    $('day-result').replaceChildren(...birthStats(field.value,new Date(),lang).map((value,i)=>{
      const row=document.createElement('span'), strong=document.createElement('strong');
      row.style.cssText='display:block;margin:1em 0';
      strong.textContent=value;
      row.append(labels[i],document.createElement('br'),strong);
      return row;
    }));
    track('weekday_calculated');
  };
  $('send-tool').onclick=async()=>{
    const url=location.origin+location.pathname+'?utm_source=invite&utm_medium=referral&utm_campaign=weekday';
    try {
      if(navigator.share) await navigator.share({title:document.title,url});
      else { await navigator.clipboard.writeText(url); $('send-tool').textContent=$('send-tool').dataset.done; }
      track('weekday_invite');
    } catch(e){ if(e.name!=='AbortError') window.prompt(document.title,url); }
  };
}

document.querySelectorAll('[data-pin-sample]').forEach(a=>a.addEventListener('click',()=>track('pin_gallery_click',{sample:a.dataset.pinSample})));
