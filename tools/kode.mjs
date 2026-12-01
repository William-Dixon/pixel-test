// Make the fingerprint for a day's code (see src/codes.js).
//   node tools/kode.mjs 3 hotdog
// Prints the line to paste into CODES in src/codes.js. The plain code is never stored anywhere.
import { fingerprint, normalize } from '../src/codes.js';
const [day, ...words] = process.argv.slice(2);
const code = words.join(' ');
if (!day || !code) { console.log('Brug: node tools/kode.mjs <dag> <kode>   fx  node tools/kode.mjs 3 hotdog'); process.exit(1); }
console.log(`\nKoden for dag ${day} er "${normalize(code)}". Indsæt denne linje i CODES i src/codes.js:\n`);
console.log(`  ${Number(day)}: '${fingerprint(Number(day), code)}',\n`);
