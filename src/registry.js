// Registry of issued crystals — the guarantee that no two are ever the same.
// It stores only a fingerprint (hash) of each crystal's shape and its
// certificate number. No names, dates or places.
//
// Two backends: Vercel Blob when a blob store is connected (serverless hosts have no
// permanent disk), otherwise a local file.
const fs = require('fs');
const path = require('path');

const USE_BLOB = !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const FILE = process.env.REGISTRY_FILE || path.join(__dirname, '..', 'data', 'issued.txt');
let map = null;

function load() {
  if (map) return map;
  map = new Map();
  if (fs.existsSync(FILE))
    for (const line of fs.readFileSync(FILE, 'utf8').split('\n')) {
      const [fp, id] = line.split(' ');
      if (fp && id) map.set(fp, id);
    }
  return map;
}

/** @returns {Promise<boolean>} true if this crystal is new (now registered) or already belongs to this certificate; false if another certificate owns the same shape. */
async function claim(fingerprint, id) {
  if (USE_BLOB) {
    // one empty-ish blob per issued crystal, named issued/<shape hash>.<certificate number>
    const { put, list } = require('@vercel/blob');
    const prefix = `issued/${fingerprint}.`;
    const { blobs } = await list({ prefix, limit: 10 });
    if (blobs.some(b => b.pathname !== prefix + id)) return false;
    if (!blobs.length) await put(prefix + id, id, { access: process.env.BLOB_ACCESS || 'private', allowOverwrite: true, contentType: 'text/plain' });
    return true;
  }
  const m = load();
  const owner = m.get(fingerprint);
  if (owner) return owner === id;
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.appendFileSync(FILE, `${fingerprint} ${id}\n`);
  m.set(fingerprint, id);
  return true;
}

module.exports = { claim, backend: USE_BLOB ? 'blob' : 'file' };
