// Put a day's code straight into src/codes.js (only the fingerprint is stored, never the code itself).
//   node tools/setkode.mjs 24 <kode>
import fs from 'node:fs';
import { fingerprint, normalize } from '../src/codes.js';
const [day, ...words] = process.argv.slice(2), code = normalize(words.join(' ')), d = Number(day);
if (!d || !code) { console.log('Brug: node tools/setkode.mjs <dag> <kode>'); process.exit(1); }
const file = new URL('../src/codes.js', import.meta.url);
let s = fs.readFileSync(file, 'utf8');
const nl = s.includes('\r\n') ? '\r\n' : '\n', line = `  ${d}: '${fingerprint(d, code)}',`, old = new RegExp(`^  ${d}: .*$`, 'm');
if (old.test(s)) s = s.replace(old, line);
else s = s.replace(/^\};\r?$/m, `${line}${nl}};`);
fs.writeFileSync(file, s);
console.log(`Koden for dag ${d} er sat til "${code}".`);
