// Composes the printable certificate. One standard layout for everyone:
// a pitch-black panel with the crystal, then name / date / place bottom-left
// and the verification QR code bottom-right; the website is a centred footer.
const { textPath } = require('./text');
const sharp = require('sharp');
const QRCode = require('qrcode');

const PRINT_WIDTH = 5400; // × 7200 px = 18 × 24 in at 300 dpi

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function prettyDate(date, hour) {
  const [y, m, d] = date.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}` + (hour == null ? '' : `, ${String(hour).padStart(2, '0')}:00`);
}

/** Ice tint follows the cloud temperature: colder → bluer. Returned as 0..1 RGB. */
function tintFor(cloudTemp) {
  const t = Math.min(1, Math.max(0, (-cloudTemp - 2) / 35));
  return [0.86 - 0.20 * t, 0.93 - 0.08 * t, 1.0];
}

/** @param {object} o { flake:{data,size}, request, verifyUrl, site, width, watermark } */
async function composePoster(o) {
  const W = o.width, H = Math.round(W * 4 / 3), u = W / 5400; // u = design unit
  const px = Math.round(330 * u), py = Math.round(330 * u);     // panel inset
  const pw = W - 2 * px, ph = Math.round(5720 * u);             // black panel
  const qr = Math.round(600 * u), qrX = px + pw - qr, qrY = py + ph + Math.round(150 * u);
  const tx = px, ty = py + ph + Math.round(290 * u);
  const name = o.request.name.trim();
  const nameSize = Math.min(170, 3300 / Math.max(10, name.length) * 1.7) * u;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#fff"/>
  <rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="#000"/>
  <g fill="#111">
    <path d="${textPath(name, { x: tx, y: ty, size: nameSize, weight: 600 })}"/>
    <path d="${textPath(prettyDate(o.request.date, o.request.hour), { x: tx, y: ty + 175 * u, size: 104 * u, weight: 300 })}"/>
    <path d="${textPath(o.request.label, { x: tx, y: ty + 330 * u, size: 104 * u, weight: 300 })}"/>
    <path fill="#000" d="${textPath(o.site, { x: W / 2, y: H - 150 * u, size: 72 * u, weight: 500, anchor: 'middle', spacing: 3 * u })}"/>
  </g></svg>`;

  // the crystal, with a faint optical bloom, centred in the black panel
  const fs = o.flake.size;
  const raw = { raw: { width: fs, height: fs, channels: 3 } };
  const bloom = await sharp(o.flake.data, raw).blur(Math.max(1, fs / 260)).linear(0.16, 0).png({ compressionLevel: 1 }).toBuffer();
  const flake = await sharp(o.flake.data, raw).composite([{ input: bloom, blend: 'screen' }]).png({ compressionLevel: 1 }).toBuffer();
  const layers = [{ input: flake, left: Math.round(px + (pw - fs) / 2), top: Math.round(py + (ph - fs) / 2) }];

  if (o.watermark) {
    const wm = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
      <g fill="#fff" opacity="0.22" transform="rotate(-32 ${W / 2} ${py + ph / 2})">
      <path d="${textPath('PREVIEW', { x: W / 2, y: py + ph / 2 - 900 * u, size: 520 * u, weight: 700, anchor: 'middle' })}"/><path d="${textPath('PREVIEW', { x: W / 2, y: py + ph / 2 + 180 * u, size: 520 * u, weight: 700, anchor: 'middle' })}"/><path d="${textPath('PREVIEW', { x: W / 2, y: py + ph / 2 + 1260 * u, size: 520 * u, weight: 700, anchor: 'middle' })}"/></g>
      <rect x="${qrX}" y="${qrY}" width="${qr}" height="${qr}" fill="none" stroke="#999" stroke-width="${4 * u}" stroke-dasharray="${20 * u}"/>
      <path fill="#777" d="${textPath('QR code', { x: qrX + qr / 2, y: qrY + qr / 2 + 20 * u, size: 60 * u, anchor: 'middle' })}"/></svg>`;
    layers.push({ input: Buffer.from(wm), left: 0, top: 0 });
  } else {
    const code = await QRCode.toBuffer(o.verifyUrl, { errorCorrectionLevel: 'M', margin: 0, width: qr, color: { dark: '#000000', light: '#ffffff' } });
    layers.push({ input: await sharp(code).resize(qr, qr, { kernel: 'nearest' }).toBuffer(), left: qrX, top: qrY });
  }
  return sharp(Buffer.from(svg)).composite(layers).png({ compressionLevel: 6 }).withMetadata({ density: 300 }).toBuffer();
}

module.exports = { composePoster, tintFor, prettyDate, PRINT_WIDTH };
