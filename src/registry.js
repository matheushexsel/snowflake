// Registry of issued crystals — the guarantee that no two are ever the same.
// It stores only a fingerprint (hash) of each crystal's shape and its
// certificate number. No names, dates or places.
const fs = require('fs');
const path = require('path');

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

/** @returns true if this crystal is new (now registered) or already belongs to this certificate; false if another certificate owns the same shape. */
function claim(fingerprint, id) {
  const m = load();
  const owner = m.get(fingerprint);
  if (owner) return owner === id;
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.appendFileSync(FILE, `${fingerprint} ${id}\n`);
  m.set(fingerprint, id);
  return true;
}

const isIssued = (fingerprint, id) => load().get(fingerprint) === id;
const count = () => load().size;

module.exports = { claim, isIssued, count };
