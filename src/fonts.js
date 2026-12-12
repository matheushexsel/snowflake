// The certificate's lettering must look the same on every machine, including serverless
// hosts that ship no system fonts. Point fontconfig (used by sharp for SVG text) at the
// Inter files bundled in /fonts. Must be loaded before sharp renders any text.
const fs = require('fs'), os = require('os'), path = require('path');
const dir = path.join(__dirname, '..', 'fonts');
const conf = path.join(os.tmpdir(), 'snowflake-fonts.conf');
try {
  fs.writeFileSync(conf, `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>${dir}</dir><cachedir>${path.join(os.tmpdir(), 'snowflake-fc-cache')}</cachedir></fontconfig>`);
  process.env.FONTCONFIG_FILE = conf;
} catch { /* fall back to system fonts */ }
