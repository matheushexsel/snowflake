// Renders one example certificate for the website gallery (fictional person).
// node scripts/gallery.js <slug> "<city>" <YYYY-MM-DD> <hour> "<name>" <serial>
// The QR code on examples opens the home page; they are not issued certificates.
const { generate } = require('../src/generate'); const { searchPlaces } = require('../src/weather');
const sharp = require('sharp'); const fs = require('fs');
(async () => {
  const [, , slug, city, date, hour, name, serial] = process.argv;
  const p = (await searchPlaces(city, 1))[0];
  const request = { name, date, hour: +hour, label: p.name + ', ' + p.country, lat: p.lat, lon: p.lon, serial };
  const r = await generate(request, { preview: true, clean: true, verifyUrl: 'https://bornflake.com/', baseUrl: 'https://bornflake.com', site: 'bornflake.com' });
  fs.mkdirSync('public/examples', { recursive: true });
  await sharp(r.preview).webp({ quality: 86 }).toFile(`public/examples/${slug}.webp`);
  await sharp(r.preview).resize(540).webp({ quality: 84 }).toFile(`public/examples/${slug}-540.webp`);
  await sharp(r.preview).jpeg({ quality: 88 }).toFile(`public/examples/${slug}.jpg`);
  console.log(slug, request.label, r.info.type, r.info.form);
})().catch(e => { console.error(process.argv[2], 'FAILED', e.message); process.exit(1); });
