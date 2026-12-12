// Stateless certificates. No personal data is stored on the server: the QR code
// carries the birth details, the certificate's unique serial, and an HMAC
// signature. Anyone scanning it reaches /v/<token>; the server checks the
// signature and re-grows the crystal to prove the print is genuine.

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

function secret() {
  if (process.env.CERT_SECRET) return process.env.CERT_SECRET;
  // Development fallback: a local key file. In production set CERT_SECRET and
  // back it up: if it is lost, existing certificates stop verifying.
  const f = path.join(__dirname, '..', '.cert-secret');
  if (!fs.existsSync(f)) fs.writeFileSync(f, crypto.randomBytes(32).toString('hex'), { mode: 0o600 });
  return fs.readFileSync(f, 'utf8').trim();
}

const b64 = buf => Buffer.from(buf).toString('base64url');
const mac = (data, purpose) => crypto.createHmac('sha256', secret()).update(purpose + ':' + data).digest();

/** A fresh random serial. It seeds the crystal's fine detail, so identical birth details still give a different crystal. */
const newSerial = () => crypto.randomBytes(8).toString('base64url');

/** request = { name, date, hour, label, lat, lon, serial } */
function sign(request, purpose = 'cert') {
  const r = request;
  const body = b64(JSON.stringify([2, r.name, r.date, r.hour, r.label, +(+r.lat).toFixed(3), +(+r.lon).toFixed(3), r.serial]));
  return body + '.' + b64(mac(body, purpose).subarray(0, 15));
}

function verify(token, purpose = 'cert') {
  const [body, sig] = String(token).split('.');
  if (!body || !sig) return null;
  const want = b64(mac(body, purpose).subarray(0, 15));
  if (sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return null;
  try {
    const [v, name, date, hour, label, lat, lon, serial] = JSON.parse(Buffer.from(body, 'base64url').toString());
    if (v !== 2 || !serial) return null;
    return { name, date, hour, label, lat, lon, serial };
  } catch { return null; }
}

/** The seed string for the crystal's individual growth path. */
const identity = r => [r.serial, r.name.trim().toLowerCase(), r.date, r.hour, (+r.lat).toFixed(3), (+r.lon).toFixed(3)].join('|');

function certId(request) {
  const h = crypto.createHash('sha256').update(identity(request)).digest('hex').toUpperCase();
  return `SNW-${h.slice(0, 4)}-${h.slice(4, 8)}-${h.slice(8, 12)}`;
}

module.exports = { sign, verify, certId, identity, newSerial, secret };
