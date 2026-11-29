// Bir OTF/TTF fontunu three.js typeface JSON'a çevirir ve yalnızca gereken
// karakterleri tutar. Kullanım: node scripts/build-font.mjs <font> <çıktı.json> [--reverse]
// (three/examples/jsm/loaders/TTFLoader.js ile aynı dönüşüm)
import { readFileSync, writeFileSync } from 'node:fs';
import opentype from 'opentype.js';

const [, , input, output, flag] = process.argv;
const reversed = flag === '--reverse';
const CHARSET =
  ' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~' +
  'ÇçĞğİıÖöŞşÜüÂâÎîÛûŠšÉéÈèÊêËëÁáÀàÄäÅåÓóÒòÔôÕõÚúÙùÍíÌìÏïÑñŽžČčĆćŁłŘřÝý–—·’‘“”…₺';

const font = opentype.parse(readFileSync(input).buffer);
const scale = 100000 / ((font.unitsPerEm || 2048) * 72);
const round = Math.round;

function reverseCommands(commands) {
  const paths = [];
  let path;
  for (const c of commands) {
    if (c.type.toLowerCase() === 'm') {
      path = [c];
      paths.push(path);
    } else if (c.type.toLowerCase() !== 'z') path.push(c);
  }
  const out = [];
  for (const p of paths) {
    out.push({ type: 'm', x: p[p.length - 1].x, y: p[p.length - 1].y });
    for (let i = p.length - 1; i > 0; i--) {
      const c = p[i];
      const r = { type: c.type };
      if (c.x2 !== undefined) Object.assign(r, { x1: c.x2, y1: c.y2, x2: c.x1, y2: c.y1 });
      else if (c.x1 !== undefined) Object.assign(r, { x1: c.x1, y1: c.y1 });
      r.x = p[i - 1].x;
      r.y = p[i - 1].y;
      out.push(r);
    }
  }
  return out;
}

const glyphs = {};
for (const ch of CHARSET) {
  const g = font.charToGlyph(ch);
  if (!g || g.index === 0) continue;
  const token = { ha: round(g.advanceWidth * scale), x_min: round((g.xMin ?? 0) * scale), x_max: round((g.xMax ?? 0) * scale), o: '' };
  const cmds = reversed ? reverseCommands(g.path.commands) : g.path.commands;
  for (const c of cmds) {
    const type = c.type.toLowerCase() === 'c' ? 'b' : c.type.toLowerCase();
    token.o += type + ' ';
    if (c.x !== undefined) token.o += round(c.x * scale) + ' ' + round(c.y * scale) + ' ';
    if (c.x1 !== undefined) token.o += round(c.x1 * scale) + ' ' + round(c.y1 * scale) + ' ';
    if (c.x2 !== undefined) token.o += round(c.x2 * scale) + ' ' + round(c.y2 * scale) + ' ';
  }
  glyphs[ch] = token;
}

const json = {
  glyphs,
  familyName: font.getEnglishName('fullName'),
  ascender: round(font.ascender * scale),
  descender: round(font.descender * scale),
  underlinePosition: round(font.tables.post.underlinePosition * scale),
  underlineThickness: round(font.tables.post.underlineThickness * scale),
  boundingBox: {
    xMin: round(font.tables.head.xMin * scale),
    xMax: round(font.tables.head.xMax * scale),
    yMin: round(font.tables.head.yMin * scale),
    yMax: round(font.tables.head.yMax * scale),
  },
  resolution: 1000,
  original_font_information: { license: 'SIL Open Font License 1.1', name: font.getEnglishName('fullName') },
};
writeFileSync(output, JSON.stringify(json));
console.log(`${output}: ${Object.keys(glyphs).length} glif, ${(JSON.stringify(json).length / 1024).toFixed(0)} KB`);
