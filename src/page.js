// Server-rendered pages in each language, and the verification page.
const { LANGS, NAMES, OG_LOCALE, STR } = require('./i18n');

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');

// Gallery: certificates made with invented names (see scripts/gallery.js).
const EXAMPLES = [
  { slug: 'sofia', name: 'Sofia Almeida', place: 'São Paulo, Brazil' },
  { slug: 'liam', name: 'Liam Murphy', place: 'Dublin, Ireland' },
  { slug: 'yuki', name: 'Yuki Tanaka', place: 'Sapporo, Japan' },
  { slug: 'emma', name: 'Emma Larsen', place: 'Oslo, Norway' },
  { slug: 'lucas', name: 'Lucas Moreau', place: 'Paris, France' },
  { slug: 'amara', name: 'Amara Okafor', place: 'Lagos, Nigeria' },
];

const CLIENT_KEYS = ['f_time_unknown', 'out_empty', 'out_wait', 'out_alt', 'fact_no', 'fact_grew', 'fact_ground', 'buy', 'buy_note', 'buy_demo', 'paid', 'paid_btn', 'coupon_label', 'coupon_apply', 'coupon_ok', 'coupon_bad',
  'err_city', 'err_generic', 'err_checkout', 'err_name', 'err_date', 'err_1940', 'err_time', 'err_place'];

// Visit counts and page speed, served by the host (the scripts only exist on Vercel).
// The verification page is left out: its address carries the certificate's details.
const STATS = `<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};window.si=window.si||function(){(window.siq=window.siq||[]).push(arguments)};</script>
<script defer src="/_vercel/insights/script.js"></script>
<script defer src="/_vercel/speed-insights/script.js"></script>
`;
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
${STATS}${extra}</head>`;
}

// The site is a handful of short pages. Slugs are the same in every language.
const { LEGAL, LEGAL_PAGES } = require('./legal');
const CONTACT = process.env.CONTACT_EMAIL || 'hello@bornflake.com';
const discovery = require('./discovery');
const print = require("./print");
const {words,frameCSS}=require("./growth");
const PAGES = ["print-guide", ...discovery.pages, '', 'create', 'examples', 'how-it-works', 'gift', 'birthday-gift', 'birth-weekday', 'faq', ...LEGAL_PAGES];
const pathFor = (lang, page) => '/' + [lang === 'en' ? '' : lang, page].filter(Boolean).join('/');
const pageUrl = (base, lang, page) => base + pathFor(lang, page);

// Terms, privacy and refund pages share one plain layout.
function legalPage(lang, name) {
  const L = LEGAL[lang], d = L[name];
  const mail = `<a href="mailto:${CONTACT}">${CONTACT}</a>`;
  return { title: d.title, desc: d.desc, body: `
  <section class="first legal">
    <h1>${esc(d.title)}</h1><p class="muted">${esc(L.updated)}</p>
    ${d.sections.map(([h, p]) => `<h2>${esc(h)}</h2><p>${esc(p).replace('{email}', mail)}</p>`).join('\n    ')}
  </section>` };
}

const cache = new Map();
function page(lang, base, name = '') {
  const key = lang + '|' + base + '|' + name;
  if (cache.has(key)) return cache.get(key);
  const t = STR[lang], e = k => esc(t[k]);
  const href = p => pathFor(lang, p);
  const url = pageUrl(base, lang, name);
  const faq = [1, 2, 3, 4, 5, 6, 7, 8].map(i => ({ q: t['q' + i], a: t['a' + i] }));
  const cards = (prefix, n) => Array.from({ length: n }, (_, i) => `<div><h3>${e(`${prefix}${i + 1}_h`)}</h3><p>${e(`${prefix}${i + 1}_p`)}</p></div>`).join('');
  const galleryPreview = x => `<a class="gallery-preview" href="${href('create')}?occasion=gallery&amp;sample=${x.slug}">${esc(preview)}</a>`;
  const framedExample = x => {
    const media = base + '/examples/' + x.slug + '-frame.webp';
    const description = fill(t.ex_alt,x) + '. ' + words[lang][3];
    const pin = 'https://www.pinterest.com/pin/create/button/?' + new URLSearchParams({
      media,description,url:base+href('examples')+'?utm_source=pinterest&utm_medium=organic&utm_campaign=gallery&utm_content='+x.slug+'#frame-'+x.slug
    });
    return `<figure id="frame-${x.slug}"><img src="${media}" alt="${esc(description)}" width="820" height="1230" loading="lazy"><figcaption><b>${esc(x.place)}</b>${galleryPreview(x)}<a href="${esc(pin)}" target="_blank" rel="noopener noreferrer" data-pin-sample="${x.slug}">${esc(({pt:'Salvar',en:'Save',fr:'Enregistrer',es:'Guardar',it:'Salva',de:'Merken'})[lang])} · Pinterest</a></figcaption></figure>`;
  };
  const figure = x => `<figure><a href="/examples/${x.slug}.jpg"><img src="/examples/${x.slug}-540.webp" srcset="/examples/${x.slug}-540.webp 540w, /examples/${x.slug}.webp 1080w" sizes="(max-width:700px) 45vw, 320px" width="1080" height="1440" loading="lazy" alt="${esc(fill(t.ex_alt, x))}"></a><figcaption><b>${esc(x.name)}</b><br>${esc(x.place)}${galleryPreview(x)}</figcaption></figure>`;
  const price = esc(t.hero_sub).replace('{price}', '<b class="price">…</b>');

  // title, description and body of each page
  const [birthday, intro, tip, preview] = {
  "pt": [
    "Presente de aniversário personalizado com o céu do dia do nascimento",
    "Como era o céu quando essa pessoa nasceu? O Bornflake usa o clima da cidade naquele dia para criar um floco de neve com o nome dela. Veja a prévia grátis.",
    "Se não souber a hora, marque “Não sei”. Para entregar o presente, imprima o certificado e escreva no verso uma lembrança de um aniversário que vocês passaram juntos.",
    "Criar prévia grátis"
  ],
  "en": [
    "A personalized birthday gift from the sky on their birth date",
    "What was the sky like when they were born? Turn the weather in their hometown that day into a snowflake with their name. Preview it free.",
    "Unsure of the birth hour? Choose “I do not know”. Print the certificate and write a memory of a birthday you spent together on the back.",
    "Preview for free"
  ],
  "es": [
    "Un regalo de cumpleaños personalizado con el cielo de su nacimiento",
    "¿Cómo era el cielo cuando nació? Convierte el clima de aquel día en su ciudad natal en un copo de nieve con su nombre. Vista previa gratis.",
    "Si desconoces la hora, déjala sin especificar. Imprime el certificado y escribe al dorso un recuerdo de un cumpleaños que celebraron juntos.",
    "Ver vista previa gratis"
  ],
  "fr": [
    "Un cadeau d’anniversaire personnalisé inspiré du ciel de sa naissance",
    "Quel temps faisait-il à sa naissance ? Créez un flocon à son nom à partir de la météo de sa ville natale ce jour-là. Aperçu gratuit.",
    "Vous pouvez laisser l’heure inconnue. Imprimez le certificat et écrivez au dos un souvenir d’un anniversaire passé ensemble.",
    "Voir l’aperçu gratuit"
  ],
  "de": [
    "Ein persönliches Geburtstagsgeschenk aus dem Himmel am Tag der Geburt",
    "Wie war das Wetter am Geburtsort an diesem Tag? Gestalte daraus eine Schneeflocke mit dem Namen des Geburtstagskindes. Die Vorschau ist kostenlos.",
    "Die Geburtsstunde kann unbekannt bleiben. Drucke das Zertifikat aus und schreibe auf die Rückseite eine Erinnerung an einen gemeinsam gefeierten Geburtstag.",
    "Kostenlose Vorschau"
  ],
  "it": [
    "Un regalo di compleanno personalizzato ispirato al cielo della nascita",
    "Che tempo faceva quel giorno nella sua città natale? Trasforma il meteo in un fiocco di neve con il suo nome. Anteprima gratuita.",
    "Puoi lasciare sconosciuta l’ora di nascita. Stampa il certificato e scrivi sul retro un ricordo di un compleanno trascorso insieme.",
    "Crea anteprima gratuita"
  ]
}[lang];
  const creatorIntro = {
    pt: 'O clima do dia e do local de nascimento dá forma ao floco.',
    en: 'The weather at the time and place of birth shapes the snowflake.',
    es: 'El clima del día y lugar de nacimiento da forma al copo.',
    fr: 'La météo du jour et du lieu de naissance donne sa forme au flocon.',
    de: 'Das Wetter am Geburtsort am Tag der Geburt formt die Schneeflocke.',
    it: 'Il meteo del giorno e del luogo di nascita dà forma al fiocco.'
  }[lang];
  const w = {
  "pt": [
    "Em que dia da semana eu nasci?",
    "Descubra o dia da semana do seu nascimento, quantos dias se passaram e em que dia da semana cai seu próximo aniversário. A data fica neste navegador.",
    "Calcular",
    "Dia do nascimento",
    "Dias desde o nascimento",
    "Próximo aniversário",
    "E o céu naquele dia?",
    "Use a mesma data para criar um floco de neve com o clima da sua cidade natal.",
    "Compartilhar a calculadora",
    "Link copiado sem a data"
  ],
  "en": [
    "What day of the week was I born?",
    "Find your birth weekday, age in days and next birthday. Your date stays in this browser.",
    "Calculate",
    "Born on",
    "Days since birth",
    "Next birthday",
    "What about the sky that day?",
    "Use the same date to grow a snowflake from the weather in your birthplace.",
    "Share calculator",
    "Link copied without your date"
  ],
  "es": [
    "¿Qué día de la semana nací?",
    "Descubre el día de tu nacimiento, tu edad en días y tu próximo cumpleaños. La fecha se queda en tu navegador.",
    "Calcular",
    "Día de nacimiento",
    "Días desde tu nacimiento",
    "Próximo cumpleaños",
    "¿Cómo era el cielo ese día?",
    "Crea un copo de nieve con la misma fecha y el clima de tu ciudad natal.",
    "Compartir calculadora",
    "Enlace copiado sin la fecha"
  ],
  "fr": [
    "Quel jour de la semaine suis-je né ?",
    "Découvrez votre jour de naissance, votre âge en jours et votre prochain anniversaire. La date reste dans votre navigateur.",
    "Calculer",
    "Jour de naissance",
    "Jours depuis la naissance",
    "Prochain anniversaire",
    "Et le ciel ce jour-là ?",
    "Créez un flocon à partir de cette date et de la météo de votre ville natale.",
    "Partager le calculateur",
    "Lien copié sans la date"
  ],
  "de": [
    "An welchem Wochentag bin ich geboren?",
    "Berechne deinen Geburtswochentag, dein Alter in Tagen und deinen nächsten Geburtstag. Das Datum bleibt in deinem Browser.",
    "Berechnen",
    "Geburtstag",
    "Tage seit der Geburt",
    "Nächster Geburtstag",
    "Wie war der Himmel an diesem Tag?",
    "Gestalte mit diesem Datum und dem Wetter an deinem Geburtsort eine Schneeflocke.",
    "Rechner teilen",
    "Link ohne Datum kopiert"
  ],
  "it": [
    "In che giorno della settimana sono nato?",
    "Scopri il giorno della tua nascita, la tua età in giorni e il tuo prossimo compleanno. La data resta nel browser.",
    "Calcola",
    "Giorno di nascita",
    "Giorni dalla nascita",
    "Prossimo compleanno",
    "Com’era il cielo quel giorno?",
    "Crea un fiocco di neve con la stessa data e il meteo della tua città natale.",
    "Condividi il calcolatore",
    "Link copiato senza la data"
  ]
}[lang].map(esc);
  const toolLink = `<p class="center"><a href="${href('birth-weekday')}">${w[0]}</a></p>`;
  const birthdayLink = `<p class="center"><a href="${href('birthday-gift')}">${esc(birthday)}</a></p>`;
  const cta = `<p class="center"><a class="btn cta" href="${href('create')}">${esc(preview)}</a></p>`;
  const tool = discovery.build(lang,name,href,esc(preview),price,t);
  const guide = print.guide(lang,href,base,cta);
  const framed = ['gift','birthday-gift','examples','print-guide'].includes(name);
  const P = tool.body ? tool : {
    'print-guide': guide,
    'birth-weekday': { title:w[0], desc:w[1], body:`
  <section class="first">
    <h1>${w[0]}</h1><p class="sub">${w[1]}</p>
    <div class="grid">
      <form id="weekday-form">
        <label for="birth-day">${e('f_date')}</label>
        <input id="birth-day" type="date" min="1583-01-01" required>
        <button class="btn">${w[2]}</button>
        <p aria-live="polite" id="day-result"></p>
        <button type="button" id="send-tool" class="btn ghost" data-done="${w[9]}">${w[8]}</button>
      </form>
      <div><h2>${w[6]}</h2><p>${w[7]}</p>
        <a class="btn cta" id="from-tool" href="${href('create')}?occasion=weekday">${esc(preview)}</a>
        <p class="note">${price}</p>
        <a href="${href('examples')}"><img src="/examples/sofia-540.webp" width="270" height="360" style="max-width:100%;height:auto" alt="${e('hero_alt')}"></a>
      </div>
    </div>${birthdayLink}
    <script type="application/json" id="day-labels">${JSON.stringify(w.slice(3,6))}</script>
  </section>` },
    'birthday-gift': { title: birthday, desc: intro, body: `
  <header class="hero">
    <div>
      <h1>${esc(birthday)}</h1>
      <p class="lead">${esc(intro)}</p>
      <a class="btn cta" href="${href('create')}?occasion=birthday">${esc(preview)}</a>
      <p class="note">${price}</p>
    </div>
    <a class="shotlink" href="${href('examples')}"><img class="shot" src="/examples/sofia-540.webp" width="1080" height="1440" alt="${e('hero_alt')}"></a>
  </header>
  <section><p class="sub">${esc(tip)}</p><h2>${e('get_h2')}</h2>
    <ul class="checks">${[1,2,3,4,5].map(i => `<li>${e('get' + i)}</li>`).join('')}</ul>
    ${cta.replace(href('create'), href('create') + '?occasion=birthday')}
    ${toolLink}</section>` },
    '': { title: t.meta_title, desc: t.meta_desc, body: `
  <header class="hero" data-home>
    <div>
      <div class="eyebrow">${e('hero_eyebrow')}</div>
      <h1>${e('hero_h1')}</h1>
      <p class="lead">${e('hero_p')}</p>
      <a class="btn cta" href="${href('create')}">${esc(preview)}</a>
      <p class="note">${price}</p>
    </div>
    <a class="shotlink" href="${href('examples')}"><img class="shot" src="/examples/sofia-540.webp" srcset="/examples/sofia-540.webp 540w, /examples/sofia.webp 1080w" sizes="(max-width:820px) 80vw, 420px" width="1080" height="1440" alt="${e('hero_alt')}" fetchpriority="high"></a>
  </header>
  <section class="tiles">
    <a href="${href('how-it-works')}"><h2>${e('why_h2')}</h2><p>${e('why_p2')}</p><span>${e('nav_how')}</span></a>
    <a href="${href('gift')}"><h2>${e('gift_h2')}</h2><p>${e('gift_p')}</p><span>${e('nav_gift')}</span></a>
    <a href="${href('examples')}"><h2>${e('ex_h2')}</h2><p>${e('ex_p')}</p><span>${e('nav_examples')}</span></a>
  </section>${tool.link}${birthdayLink}${toolLink}` },
    create: { title: t.form_h2, desc: creatorIntro + ' ' + preview + '.', body: `
  <section class="first" id="create">
    <div class="creator-intro">
      <div><h1>${e('form_h2')}</h1><p class="sub">${esc(creatorIntro)} ${price}</p></div>
      <button type="button" id="sample-jump"><img src="/examples/sofia-540.webp" alt="" width="72" height="96"><span>${words[lang][7]}</span></button>
    </div>
    <div class="grid">
      <form id="f" autocomplete="off">
        <label for="name">${e('f_name')}</label>
        <input id="name" maxlength="40" required>
        <div class="row">
          <div><label for="date">${e('f_date')}</label><input id="date" type="date" min="1940-01-01" required aria-describedby="dates"></div>
          <div><label for="hour">${e('f_time')}</label><select id="hour"><option value="">${e('f_time_unknown')}</option></select></div>
        </div>
        <span id="dates"></span>
        <label for="place">${e('f_place')}</label>
        <input id="place" aria-describedby="city-status" placeholder="${e('f_place_ph')}" required>
        <span id="city-status" role="status">${esc(words[lang][0])}</span><ul class="places" id="places"></ul>
        <button class="btn" id="go">${esc(preview)}</button>
        <p class="error" id="err" role="alert"></p>
        <p class="note">${e('f_privacy')}</p>
      </form>
      <div class="result" id="out" aria-live="polite"><b>${e('nav_examples')}</b><img id="sample-img" class="art framed" src="/examples/sofia-540.webp" width="540" height="720" alt="${e('hero_alt')}"></div>
    </div>
  </section>` },
    examples: { title: t.ex_h2, desc: t.ex_p, body: `
  <section class="first">
    <h1>${e('ex_h2')}</h1><p class="sub">${e('ex_p')}</p>
    <div class="gallery">${EXAMPLES.map(figure).join('')}</div>
    <p class="note center">${e('ex_note')}</p>
    ${cta}
    <h2 class="second">${guide.title}</h2><p class="sub">${words[lang][3]}</p>
    <div class="gallery">${EXAMPLES.map(framedExample).join('')}</div>
    ${guide.link}${cta}
  </section>` },
    'how-it-works': { title: t.why_h2, desc: t.why_p2, body: `
  <section class="first">
    <h1>${e('why_h2')}</h1>
    <div class="prose"><p>${e('why_p1')}</p><p>${e('why_p2')}</p></div>
    <div class="cards">${cards('why', 4)}</div>
    <h2 class="second">${e('how_h2')}</h2>
    <ol class="steps">${[1, 2, 3, 4].map(i => `<li><h3>${e(`how${i}_h`)}</h3><p>${e(`how${i}_p`)}</p></li>`).join('')}</ol>
    ${cta}
  </section>` },
    gift: { title: t.gift_h2, desc: t.gift_p + ' ' + t.show1_p, body: `
  <section class="first">
    <h1>${e('gift_h2')}</h1><p class="sub">${e('gift_p')}</p>
    ${birthdayLink}${toolLink}
    <div class="cards">${cards('gift', 5)}</div>
    <h2 class="second">${e('show_h2')}</h2>
    <div class="cards">${cards('show', 4)}</div>
    <h2 class="second">${e('get_h2')}</h2>
    <ul class="checks">${[1, 2, 3, 4, 5].map(i => `<li>${e('get' + i)}</li>`).join('')}</ul>
    ${cta}
  </section>` },
    faq: { title: t.faq_h2, desc: faq.slice(0, 3).map(f => f.q).join(' '), body: `
  <section class="first">
    <h1>${e('faq_h2')}</h1>
    ${toolLink}<div class="faq">${faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>
    ${cta}
  </section>` },
  }[name] || legalPage(lang, name);
  const title = name ? `${P.title} · Bornflake` : P.title;

  const alternates = LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${pageUrl(base, l, name)}">`).join('\n') +
    `\n<link rel="alternate" hreflang="x-default" href="${pageUrl(base, 'en', name)}">`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'Organization', name: 'Bornflake', url: base + '/', logo: base + '/favicon.svg' }];
  if (!name) ld.push({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Bornflake', url: base + '/', inLanguage: LANGS });
  if (!name || name === 'create') ld.push({ '@context': 'https://schema.org', '@type': 'Product', name: 'Bornflake', description: t.meta_desc, url: pageUrl(base, lang, 'create'),
    image: EXAMPLES.map(x => `${base}/examples/${x.slug}.jpg`), brand: { '@type': 'Brand', name: 'Bornflake' }, category: 'Personalized gift',
    offers: { '@type': 'Offer', price: '19.00', priceCurrency: 'USD', availability: 'https://schema.org/InStock', url: pageUrl(base, lang, 'create') } });
  if (name === 'faq') ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang,
    mainEntity: faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  if (framed) ld.push({'@context':'https://schema.org','@type':'ImageObject',contentUrl:guide.media,caption:guide.caption,inLanguage:lang,width:900,height:1350});
  if (name==='examples') ld.push({'@context':'https://schema.org','@type':'ImageGallery',url,name:title,inLanguage:lang,image:EXAMPLES.flatMap(x=>['.jpg','-frame.webp'].map(ext=>({'@type':'ImageObject',contentUrl:base+'/examples/'+x.slug+ext,caption:fill(t.ex_alt,x)+(ext==='.jpg'?'':' · '+words[lang][4])})))});
  const seo = `<meta name="robots" content="max-image-preview:large">
<link rel="canonical" href="${url}">
${alternates}
<meta property="og:type" content="website"><meta property="og:site_name" content="Bornflake">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(P.desc)}">
<meta property="og:url" content="${url}"><meta property="og:locale" content="${OG_LOCALE[lang]}">
<meta property="og:image" content="${base}/examples/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(P.desc)}"><meta name="twitter:image" content="${base}/examples/og.jpg">
${ld.map(o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n')}
`;
  const nav = [['how-it-works', 'nav_how'], ['examples', 'nav_examples'], ['gift', 'nav_gift'], ['faq', 'nav_faq']]
    .map(([p, k]) => `<a href="${href(p)}"${p === name ? ' aria-current="page"' : ''}>${e(k)}</a>`).join('');
  const client = {}; for (const k of CLIENT_KEYS) client[k] = t[k];
  if (require('./provider') === 'paypal') client.buy_note = client.buy_note.replace(/(pela|con|par|über|by) Dodo Payments/, (_, w) => (w === 'pela' ? 'pelo' : w) + ' PayPal');
  client.buy_final = LEGAL[lang].buy_final; client.refunds_url = href('refunds');
  if(name==="create" || !name)client.growth=words[lang];
  if(name==="create")client.samples=EXAMPLES;
  const html = `${head(t, lang, base, title, P.desc, seo+(name==="create"?frameCSS:""))}
<body>
<nav class="top" aria-label="Bornflake">
  <a class="brand" href="${href('')}">Bornflake</a>
  <div class="links">${nav}</div>
  <a class="pill" href="${name === 'create' ? '#name' : href('create')}">${e('nav_create')}</a>
</nav>
<main>${P.body}
${framed && name!=='print-guide' && name!=='examples' ? `<section>${guide.link}${guide.figure}</section>` : ['','how-it-works','gift-ideas','tools','faq'].includes(name) ? guide.link : ''}
</main>
<footer>
  ${name === 'tools' ? '' : tool.link}
  <p><b>Bornflake</b> · ${e('foot')}</p>
  <p class="legal-links">${LEGAL_PAGES.map(p => `<a href="${href(p)}"${p === name ? ' aria-current="page"' : ''}>${esc(LEGAL[lang].links[p])}</a>`).join(' · ')} · ${esc(LEGAL[lang].links.contact)}: <a href="mailto:${CONTACT}">${CONTACT}</a></p>
  <p class="langs">${e('foot_lang')}: ${LANGS.map(l => l === lang ? `<b>${NAMES[l]}</b>` : `<a href="${pathFor(l, name)}" hreflang="${l}" lang="${l}" data-lang="${l}">${NAMES[l]}</a>`).join(' · ')}</p>
</footer>
<script>window.T=${JSON.stringify(client).replace(/</g, '\\u003c')};</script>
<script src="/app.js?v=creator2" defer></script>
</body>
</html>`;
  cache.set(key, html);
  return html;
}

/** What the QR code opens. r = the verified request, or null. */
const verify = (...a) => verifyHtml(...a).replace(STATS, '');
function verifyHtml(lang, base, r, token, certId) {
  const t = STR[lang], e = k => esc(t[k]);
  const robots = '<meta name="robots" content="noindex">\n';
  const homeLink = `<p><a class="btn cta" href="${pathFor(lang, 'create')}">${e('v_home')}</a></p>`;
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

module.exports = { page, verify, PAGES, pathFor, EXAMPLES, printPhoto: print.photo };

