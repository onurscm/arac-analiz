// dist-single/index.html → doctype/head/body etiketleri olmadan, barındırıcının
// kendi iskeletine gömülebilen tek sayfa parçası üretir.
import { readFileSync, writeFileSync } from 'node:fs';

const [, , input = 'dist-single/index.html', output = 'dist-single/app.html'] = process.argv;
const html = readFileSync(input, 'utf8');
const pick = (re) => [...html.matchAll(re)].map((m) => m[0]);

const title = pick(/<title>[\s\S]*?<\/title>/g)[0] ?? '<title>Araç Analiz</title>';
const styles = pick(/<style[\s\S]*?<\/style>/g).join('\n');
const scripts = pick(/<script[\s\S]*?<\/script>/g).join('\n');
const body = html.match(/<body[^>]*>([\s\S]*)<\/body>/)[1].replace(/<script[\s\S]*?<\/script>/g, '').trim();

const out = [
  title,
  '<meta name="claude:viewport-fit-sides" content="cover">',
  styles,
  body,
  // modül betikleri ertelenir; kök eleman bu noktada DOM'da bulunur
  scripts,
].join('\n');
writeFileSync(output, out);
console.log(`${output}: ${(out.length / 1024).toFixed(0)} KB`);
