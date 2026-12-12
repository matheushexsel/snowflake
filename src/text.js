// Lettering for the certificate, drawn as vector outlines straight from the bundled
// Inter files. No system font machinery is involved, so the text looks identical on
// every machine, including serverless hosts that ship no fonts.
const path = require('path');
const opentype = require('opentype.js');

const FILES = { 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold' };
const loaded = {};
function font(weight) {
  if (!loaded[weight]) loaded[weight] = opentype.loadSync(path.join(__dirname, '..', 'fonts', `Inter-${FILES[weight]}.otf`));
  return loaded[weight];
}

/** SVG path data for one line of text. anchor: 'start' or 'middle'. spacing in pixels. */
function textPath(str, { x, y, size, weight = 400, anchor = 'start', spacing = 0 }) {
  const f = font(weight), opt = { kerning: true, letterSpacing: spacing / size };
  const left = anchor === 'middle' ? x - f.getAdvanceWidth(str, size, opt) / 2 : x;
  return f.getPath(str, left, y, size, opt).toPathData(2);
}

module.exports = { textPath };
