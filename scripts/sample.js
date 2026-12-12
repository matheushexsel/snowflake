// node scripts/sample.js "<city>" <YYYY-MM-DD> <hour|x> "<name>" [hd] [serial]
const { generate } = require('../src/generate'); const { searchPlaces } = require('../src/weather');
const cert = require('../src/cert'); const fs = require('fs');
(async () => {
  const [, , city, date, hour, name, hd, serial] = process.argv;
  const p = (await searchPlaces(city, 1))[0]; const t = Date.now();
  const request = { name, date, hour: hour === 'x' ? null : +hour, label: p.name + ', ' + p.country, lat: p.lat, lon: p.lon, serial: serial || cert.newSerial() };
  const r = await generate(request, { hd: hd === 'hd', preview: hd !== 'hd', baseUrl: process.env.BASE_URL || 'https://example.com', site: process.env.SITE_NAME || 'example.com' });
  fs.mkdirSync('samples', { recursive: true });
  const file = `samples/${city.replace(/ /g, '_')}${serial ? '_' + serial : ''}${hd === 'hd' ? '_hd' : ''}.png`;
  fs.writeFileSync(file, r.png || r.preview); console.log(file, JSON.stringify(r.info), Date.now() - t, 'ms');
})();
