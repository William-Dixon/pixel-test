// ✏️ DAILY CODES: there is no 19:00 any more. Each chapter opens when she calls Krogh from the phone
// in her flat (content/intro.js) and types that chapter's code – the code William gives her in real life.
//
// The codes are NOT written here in plain text (the whole game is readable in the page source).
// Only a scrambled fingerprint ("hash") of each code is stored, so the game can check a code without revealing it.
// Spaces, capitals and punctuation don't matter: "Bombo Clat!" works the same as "bomboclat".
//
// Add a code for a day:   node tools/kode.mjs <day> <code>     e.g.  node tools/kode.mjs 3 hotdog
// and paste the line it prints into CODES below. Never write the plain code in this file.
export const CODES = {
  2: '001riv1lq2oq',
  3: '01uhbuvtbj64',
  4: '0103ukor5v0c',
  5: '0197foapk9p4',
  6: '016z4zo7ebtc',
  7: '00rchpfer7en',
  8: '018wads1yib6',
  9: '01dwkrx1c7r3',
  10: '01j95709b43o',
  11: '02d8bczj9ux0',
  12: '02393akeywj9',
  13: '01sxp7lnd1xi',
  14: '01yd4tbxfwm8', // set 14 Dec (Pizza)
  15: '005w9f1ao7yr', // set 15 Dec
  16: '00y9zds1khi2', // set 16 Dec
  17: '0243ty7ijlaq', // set 17 Dec
  18: '00cn1m2n9nky', // set 18 Dec
  19: '0169dfkz4iud', // set 18 Dec
  20: '018az3qdefln', // set 20 Dec
  21: '006fwatd5bii', // set 21 Dec
  22: '02bjkcidphl4', // set 21 Dec
  23: '00q7uizdwoh8', // changed 22 Dec
  24: '00jdxye2qajg',
};

export const normalize = (s) => String(s || '').toLowerCase().normalize('NFC').replace(/[^a-z0-9æøå]/g, '');

// cyrb53: a small, fast, sync string hash (same function in tools/kode.mjs)
export function fingerprint(day, code) {
  const str = `sagen-kolde-spor:${day}:${normalize(code)}`;
  let h1 = 0xdeadbeef ^ 53, h2 = 0x41c6ce57 ^ 53;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36).padStart(12, '0');
}

// a day can also have more than one code: 4: ['hash1', 'hash2']
export const hasCode = (day) => !!CODES[day];
export const checkCode = (day, input) => !!CODES[day] && [].concat(CODES[day]).includes(fingerprint(day, input));
