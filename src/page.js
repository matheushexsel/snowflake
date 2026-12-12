// Server-rendered pages: the home page in each language, and the verification page.
const { LANGS, NAMES, OG_LOCALE, STR } = require('./i18n');

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
const urlFor = (base, lang) => base + (lang === 'en' ? '/' : '/' + lang);

// Gallery: certificates made with invented names (see scripts/gallery.js).
const EXAMPLES = [
  { slug: 'sofia', name: 'Sofia Almeida', place: 'São Paulo, Brazil' },
  { slug: 'liam', name: 'Liam Murphy', place: 'Dublin, Ireland' },
  { slug: 'yuki', name: 'Yuki Tanaka', place: 'Sapporo, Japan' },
  { slug: 'emma', name: 'Emma Larsen', place: 'Oslo, Norway' },
  { slug: 'lucas', name: 'Lucas Moreau', place: 'Paris, France' },
  { slug: 'amara', name: 'Amara Okafor', place: 'Lagos, Nigeria' },
];

const CLIENT_KEYS = ['f_time_unknown', 'out_empty', 'out_wait', 'out_alt', 'fact_no', 'fact_grew', 'fact_ground', 'buy', 'buy_note', 'buy_demo', 'paid',
  'err_city', 'err_generic', 'err_checkout', 'err_name', 'err_date', 'err_1940', 'err_time', 'err_place'];

function head(t, lang, base, title, desc, extra = '') {
  return `<!doctype html>
<html lang="${lang === 'pt' ? 'pt-BR' : lang}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#000000">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/style.css">
${extra}</head>`;
}

const cache = new Map();
function home(lang, base) {
  const key = lang + '|' + base;
  if (cache.has(key)) return cache.get(key);
  const t = STR[lang], e = k => esc(t[k]);
  const url = urlFor(base, lang);
  const alternates = LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${urlFor(base, l)}">`).join('\n') +
    `\n<link rel="alternate" hreflang="x-default" href="${base}/">`;
  const faq = [1, 2, 3, 4, 5, 6, 7, 8].map(i => ({ q: t['q' + i], a: t['a' + i] }));
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Organization', name: 'Bornflake', url: base + '/', logo: base + '/favicon.svg' },
    { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Bornflake', url: base + '/', inLanguage: LANGS },
    { '@context': 'https://schema.org', '@type': 'Product', name: 'Bornflake', description: t.meta_desc, url,
      image: EXAMPLES.map(x => `${base}/examples/${x.slug}.jpg`), brand: { '@type': 'Brand', name: 'Bornflake' }, category: 'Personalized gift',
      offers: { '@type': 'Offer', price: '19.00', priceCurrency: 'USD', availability: 'https://schema.org/InStock', url } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang,
      mainEntity: faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  ];
  const seo = `<link rel="canonical" href="${url}">
${alternates}
<meta property="og:type" content="website"><meta property="og:site_name" content="Bornflake">
<meta property="og:title" content="${e('meta_title')}"><meta property="og:description" content="${e('meta_desc')}">
<meta property="og:url" content="${url}"><meta property="og:locale" content="${OG_LOCALE[lang]}">
<meta property="og:image" content="${base}/examples/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e('meta_title')}">
<meta name="twitter:description" content="${e('meta_desc')}"><meta name="twitter:image" content="${base}/examples/og.jpg">
<link rel="preload" as="image" href="/examples/sofia-540.webp" imagesrcset="/examples/sofia-540.webp 540w, /examples/sofia.webp 1080w" imagesizes="(max-width:820px) 80vw, 420px">
${ld.map(o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n')}
`;
  const cards = (prefix, n) => Array.from({ length: n }, (_, i) => `<div><h3>${e(`${prefix}${i + 1}_h`)}</h3><p>${e(`${prefix}${i + 1}_p`)}</p></div>`).join('');
  const client = {}; for (const k of CLIENT_KEYS) client[k] = t[k];
  const html = `${head(t, lang, base, t.meta_title, t.meta_desc, seo)}
<body>
<nav class="top" aria-label="Bornflake">
  <a class="brand" href="${lang === 'en' ? '/' : '/' + lang}">Bornflake</a>
  <div class="links"><a href="#examples">${e('nav_examples')}</a><a href="#how">${e('nav_how')}</a><a href="#gift">${e('nav_gift')}</a><a href="#faq">${e('nav_faq')}</a></div>
  <a class="pill" href="#create">${e('nav_create')}</a>
</nav>
<main>
  <header class="hero">
    <div>
      <div class="eyebrow">${e('hero_eyebrow')}</div>
      <h1>${e('hero_h1')}</h1>
      <p class="lead">${e('hero_p')}</p>
      <a class="btn cta" href="#create">${e('hero_cta')}</a>
      <p class="note">${esc(t.hero_sub).replace('{price}', '<b class="price">$19</b>')}</p>
    </div>
    <img class="shot" src="/examples/sofia-540.webp" srcset="/examples/sofia-540.webp 540w, /examples/sofia.webp 1080w" sizes="(max-width:820px) 80vw, 420px" width="1080" height="1440" alt="${e('hero_alt')}" fetchpriority="high">
  </header>

  <section id="create">
    <h2>${e('form_h2')}</h2><p class="sub">${e('form_p')}</p>
    <div class="grid">
      <form id="f" autocomplete="off">
        <label for="name">${e('f_name')}</label>
        <input id="name" maxlength="40" required>
        <div class="row">
          <div><label for="date">${e('f_date')}</label><input id="date" type="date" min="1940-01-01" required></div>
          <div><label for="hour">${e('f_time')}</label><select id="hour"><option value="">${e('f_time_unknown')}</option></select></div>
        </div>
        <label for="place">${e('f_place')}</label>
        <input id="place" placeholder="${e('f_place_ph')}" required>
        <ul class="places" id="places"></ul>
        <button class="btn" id="go">${e('f_go')}</button>
        <p class="error" id="err" role="alert"></p>
        <p class="note">${e('f_privacy')}</p>
      </form>
      <div class="result" id="out" aria-live="polite"><p class="muted">${e('out_empty')}</p></div>
    </div>
  </section>

  <section id="why">
    <h2>${e('why_h2')}</h2>
    <div class="prose"><p>${e('why_p1')}</p><p>${e('why_p2')}</p></div>
    <div class="cards">${cards('why', 4)}</div>
  </section>

  <section id="how">
    <h2>${e('how_h2')}</h2>
    <ol class="steps">${[1, 2, 3, 4].map(i => `<li><h3>${e(`how${i}_h`)}</h3><p>${e(`how${i}_p`)}</p></li>`).join('')}</ol>
  </section>

  <section id="examples">
    <h2>${e('ex_h2')}</h2><p class="sub">${e('ex_p')}</p>
    <div class="gallery">${EXAMPLES.map(x => `<figure><a href="/examples/${x.slug}.jpg"><img src="/examples/${x.slug}-540.webp" srcset="/examples/${x.slug}-540.webp 540w, /examples/${x.slug}.webp 1080w" sizes="(max-width:700px) 45vw, 320px" width="1080" height="1440" loading="lazy" alt="${esc(fill(t.ex_alt, x))}"></a><figcaption><b>${esc(x.name)}</b><br>${esc(x.place)}</figcaption></figure>`).join('')}</div>
    <p class="note center">${e('ex_note')}</p>
  </section>

  <section id="gift">
    <h2>${e('gift_h2')}</h2><p class="sub">${e('gift_p')}</p>
    <div class="cards">${cards('gift', 5)}</div>
    <h2 class="second">${e('show_h2')}</h2>
    <div class="cards">${cards('show', 4)}</div>
  </section>

  <section id="receive">
    <h2>${e('get_h2')}</h2>
    <ul class="checks">${[1, 2, 3, 4, 5].map(i => `<li>${e('get' + i)}</li>`).join('')}</ul>
  </section>

  <section id="faq">
    <h2>${e('faq_h2')}</h2>
    <div class="faq">${faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>
  </section>

  <section class="final">
    <h2>${e('cta_h2')}</h2><p class="sub">${e('cta_p')}</p>
    <a class="btn cta" href="#create">${e('hero_cta')}</a>
  </section>
</main>
<footer>
  <p><b>Bornflake</b> · ${e('foot')}</p>
  <p class="langs">${e('foot_lang')}: ${LANGS.map(l => l === lang ? `<b>${NAMES[l]}</b>` : `<a href="${l === 'en' ? '/' : '/' + l}" hreflang="${l}" lang="${l}" data-lang="${l}">${NAMES[l]}</a>`).join(' · ')}</p>
</footer>
<script>window.T=${JSON.stringify(client).replace(/</g, '\\u003c')};</script>
<script src="/app.js" defer></script>
</body>
</html>`;
  cache.set(key, html);
  return html;
}

/** What the QR code opens. r = the verified request, or null. */
function verify(lang, base, r, token, certId) {
  const t = STR[lang], e = k => esc(t[k]);
  const robots = '<meta name="robots" content="noindex">\n';
  const homeLink = `<p><a class="btn cta" href="${lang === 'en' ? '/' : '/' + lang}">${e('v_home')}</a></p>`;
  if (!r) return `${head(t, lang, base, t.v_title_bad + ' · Bornflake', t.v_bad_p, robots)}<body><main class="verify"><h1 class="bad">✕ ${e('v_bad_h')}</h1><p>${e('v_bad_p')}</p>${homeLink}</main></body></html>`;
  const [y, m, d] = r.date.split('-').map(Number);
  const when = new Intl.DateTimeFormat(lang === 'pt' ? 'pt-BR' : lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d))) +
    (r.hour == null ? '' : `, ${String(r.hour).padStart(2, '0')}:00`);
  return `${head(t, lang, base, t.v_title_ok + ' · Bornflake', t.v_ok, robots)}<body><main class="verify">
    <p class="ok">✓ ${e('v_ok')}</p>
    <h1>${esc(r.name)}</h1>
    <p>${esc(when)} · ${esc(r.label)}</p>
    <img src="/v/${esc(token)}/flake.png" alt="${e('v_alt')}" width="520" height="520">
    <p class="id">${esc(certId)}</p>
    <p class="muted">${esc(fill(t.v_regrow, { lat: (+r.lat).toFixed(2), lon: (+r.lon).toFixed(2) }))}</p>
    ${homeLink}</main></body></html>`;
}

module.exports = { home, verify, EXAMPLES };
