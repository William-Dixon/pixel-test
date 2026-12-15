// PHOTOS FROM FRIENDS AND FAMILY · pictures that arrive on Zille's phone along the story.
// Each photo arrives the next time she's at home after its chapter is solved (the phone buzzes; she picks it up).
// Afterwards they're all in the phone under "🖼️ Billeder".
// The pictures are pixel art drawn in code (scene backgrounds + people, waist-up, like a selfie).
// ✏️ To change a message, edit `msgs`. To change who is in a picture, edit `people` (ids from PEOPLE in art.js;
//    'player' = Zille as she made herself, 'dog' = her dog). `after` = the chapter that must be solved first.
import { ui } from '../ui.js';
import { state, flag, setFlag } from '../state.js';
import { sfx } from '../audio.js';
import { PEOPLE, DOG_BREEDS, DEFAULT_LOOK, lookToPalette } from '../art.js';

const N = () => state.name || 'skat';
const D = () => state.dog?.name || 'hunden';

export const PHOTOS = [
  { id: 'roof', flag: 'ph_roof', after: 3, chat: 'Taget 🌃', when: 'i dag 17:12', bg: 'roof', stamp: '03.12.26 23:58', caption: 'Taget · H.C. Andersens Boulevard',
    people: [['lea', { hat: '#c0302a', scarf: '#c0302a' }], ['aksel', { grin: true }], ['player', { scarf: '#c75a5a' }], ['jasmina', { scarf: '#e08ac0' }], ['laura', { pods: true }], ['ida', {}]],
    msgs: () => [['Laura', 'Fandt lige billedet fra taget! 📸'], ['Laura', 'Det var faktisk mega hyggeligt, selvom du afhørte os alle sammen 😅'], ['Lea', 'Jeg frøs stadig. Bare så det er sagt 🥶'], ['Aksel', 'Næste gang er det mig, der holder kameraet'], ['Ida', '❤️❤️']] },
  { id: 'arena', flag: 'ph_arena', after: 6, chat: 'Familien ❤️', when: 'i dag 18:40', bg: 'arena', stamp: '06.12.26 21:15', caption: 'Royal Arena · Blå Time',
    people: [['pia', { kid: false }], ['tommy', {}], ['ea', {}], ['player', {}], ['nanni', {}], ['anton', { kid: true, grin: true }], ['alberte', { kid: true }]],
    msgs: () => [['Ea', 'Tommy fik endelig taget et billede, hvor alle kigger på samme tid 🙌'], ['Ea', `Det var så hyggeligt at se dig, ${N()}. Også selvom du var på arbejde.`], ['Pia', 'Du så træt ud, skat. Husk at spise.'], ['Anton', 'BLÅ TIME VAR SÅ GODT 🎸🎸'], ['Nanni', 'Alberte har sunget omkvædet siden 😂']] },
  { id: 'beach', flag: 'jas_photo', after: 10, chat: 'Jasmina 💜', when: 'i går 22:14', bg: 'beach', stamp: '10.12.26 21:47', caption: 'Sandby Strand',
    people: [['louis', { grin: true, scarf: '#3f6bd8' }], ['janne', { scarf: '#c9a25a', hat: '#8a3340' }], ['player', { scarf: '#c75a5a' }], ['jasmina', { scarf: '#e08ac0', selfie: true }]], dog: true,
    msgs: () => [['Jasmina', 'Her er billedet fra stranden!! 📸❄️'], ['Jasmina', 'Det var SÅ hyggeligt at se dig i går 🥰 Kakao, hotdogs og dig i et forklæde. Det var lige det, jeg trængte til.'], ['Jasmina', 'Mor siger: tag en hue på næste gang. Hun siger også, du skal huske det øjentjek 👓'], ['Jasmina', `Pas på dig selv derude, ${N()} ❤️`]] },
  // ---- later in December (these arrive when the chapter is solved) ----
  { id: 'bake', flag: 'ph_bake', after: 12, chat: 'Familien ❤️', when: 'i dag 16:05', bg: 'kitchen', stamp: '12.12.26 15:48', caption: 'Bagedag hos mormor',
    people: [['anton', { kid: true, grin: true, flour: true }], ['pia', { apron: true }], ['alberte', { kid: true, flour: true }]], prop: 'cookies',
    msgs: () => [['Pia', 'Bagedag! Vaniljekranse og brunkager 🍪'], ['Pia', 'Vi har gemt en hel dåse til dig. Anton har kun spist fire.'], ['Anton', 'det var seks'], ['Ea', 'Hvor er det hyggeligt 🥹 Gem også en til mig!']] },
  { id: 'jul', flag: 'ph_jul', after: 15, chat: 'Taget 🌃', when: 'i dag 23:31', bg: 'table', stamp: '15.12.26 22:10', caption: 'Julefrokost',
    people: [['ida', {}], ['laura', { hat: '#d03a2a' }], ['aksel', { grin: true, hat: '#d03a2a' }], ['lea', {}], ['jasmina', {}]], prop: 'table',
    msgs: () => [['Jasmina', 'Julefrokost uden dig er ikke det samme 😢'], ['Aksel', 'Vi skålede for dig. Tre gange.'], ['Lea', 'Fire'], ['Laura', `Skynd dig at løse den sag, ${N()}! Vi savner dig 🥂`]] },
  { id: 'snow', flag: 'ph_snow', after: 18, chat: 'Anton', when: 'i dag 14:22', bg: 'snow', stamp: '18.12.26 13:59', caption: 'Antons snemand',
    people: [['anton', { kid: true, grin: true, hat: '#3f6bd8', scarf: '#ffd84a' }]], prop: 'snowman',
    msgs: () => [['Anton', 'SE MIN SNEMAND ⛄'], ['Anton', `han hedder ${D()} 2`], ['Anton', 'mor siger at han ligner tommy'], ['Anton', 'det gør han ikke']] },
  { id: 'tree', flag: 'ph_tree', after: 21, chat: 'Familien ❤️', when: 'i dag 17:50', bg: 'treelot', stamp: '21.12.26 17:31', caption: 'Juletræet er fundet',
    people: [['tommy', { hat: '#5a3a28', scarf: '#3f6b45' }], ['ea', { hat: '#c99a3a', scarf: '#d03a2a' }]], prop: 'bigtree',
    msgs: () => [['Ea', 'Vi har fundet træet! 🎄'], ['Tommy', 'Det er for stort.'], ['Ea', 'Det er det ikke.'], ['Tommy', 'Det kan ikke være i bilen.'], ['Ea', 'Så går vi hjem med det ❤️']] },
  { id: 'eve', flag: 'ph_eve', after: 23, chat: 'Familien ❤️', when: 'i dag 20:12', bg: 'living', stamp: '23.12.26 19:58', caption: 'Lillejuleaften',
    people: [['nanni', { hat: '#d03a2a' }], ['alberte', { kid: true, hat: '#d03a2a' }], ['ea', { hat: '#d03a2a' }], ['tommy', { hat: '#d03a2a' }], ['pia', { hat: '#d03a2a' }], ['anton', { kid: true, grin: true, hat: '#d03a2a' }]],
    msgs: () => [['Nanni', 'Lillejuleaften! Risalamanden er lavet 🍚'], ['Pia', 'Mandlen er gemt. Jeg siger ikke hvor.'], ['Anton', 'jeg ved godt hvor'], ['Ea', `Vi glæder os sådan til at se dig, ${N()} ❤️ Uanset hvor sent du kommer.`]] },
  // day 13 (optional): the photo booth in Frederiksberg Centret. Arrives as a message the next time she's home after taking it
  // (`need`: due once that flag is set, instead of once a day is solved). `d13_boothmsg` = delivered.
  { id: 'booth', flag: 'd13_boothmsg', need: 'd13_booth', after: 13, chat: 'Fotoautomaten 📸', when: 'Frederiksberg Centret', bg: 'booth', stamp: '13.12.26 19:47', caption: 'Fotoautomaten · Frederiksberg Centret',
    people: [['player', { hat: '#d03a2a', grin: true }]], dog: true, doghat: true,
    msgs: () => [['Fotoautomaten', 'Tak for besøget! Her er jeres billede ✨'], ['Fotoautomaten', `${N()} og ${D()} · nissehuer på · smil!`]] },
];

export const photoDue = () => PHOTOS.filter((p) => (p.need ? flag(p.need) : state.solved?.[p.after]) && !flag(p.flag));
export const photosSeen = () => PHOTOS.filter((p) => flag(p.flag));

// ---------- drawing ----------
const W = 120, H = 90;
export function drawPhoto(p) {
  const R = [];
  const r = (x, y, w, h, c) => R.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`);
  const stars = (list) => list.forEach(([x, y]) => r(x, y, 1, 1, '#e8eefc'));
  const lights = (y, n, step = 4, x0 = 1) => { for (let i = 0; i < n; i++) r(x0 + i * step, y + (i % 2), 1, 1, ['#ff6f6f', '#ffd84a', '#7ad17a', '#6fb6ff'][i % 4]); };
  const BG = {
    roof() {
      r(0, 0, W, 16, '#0f1630'); r(0, 16, W, 14, '#16224a'); r(0, 30, W, 14, '#22305c'); stars([[8, 4], [27, 9], [44, 3], [70, 6], [96, 2], [111, 8]]);
      for (const [x, w, h] of [[0, 14, 20], [14, 10, 26], [24, 16, 18], [40, 8, 30], [48, 14, 22], [62, 12, 16], [74, 10, 28], [84, 18, 20], [102, 18, 24]]) {
        r(x, 50 - h, w, h, '#0b1024'); for (let yy = 52 - h; yy < 48; yy += 4) for (let xx = x + 2; xx < x + w - 1; xx += 4) if ((xx * 7 + yy * 3) % 5 < 2) r(xx, yy, 1, 2, '#ffd27a');
      }
      r(43, 14, 2, 8, '#0b1024'); // a spire
      r(0, 50, W, 40, '#3a3f4c'); r(0, 50, W, 1, '#5a6070');
      for (let x = 0; x < W; x += 2) r(x, 22 + Math.round(Math.sin(x / 10) * 2), 1, 1, '#2a2a35'); lights(22, 30, 4);
    },
    arena() {
      r(0, 0, W, H, '#0e1430'); r(0, 0, W, 30, '#141c44');
      for (const [x, c] of [[18, '#3f6bd8'], [60, '#9a5ad8'], [100, '#3fb6d8']]) R.push(`<path d="M${x} 0L${x - 14} 60L${x + 14} 60Z" fill="${c}" opacity="0.22"/>`);
      for (let x = 0; x < W; x += 3) r(x, 40 + (x * 13) % 5, 3, 8, '#0a0e22'); // the crowd behind
      r(30, 6, 60, 8, '#0a0e22'); r(32, 8, 56, 4, '#2b4a8a'); // a big screen: BLÅ TIME
      R.push('<text x="60" y="12" text-anchor="middle" font-size="5" font-family="VT323,monospace" fill="#9fd0ff">BLÅ TIME</text>');
    },
    beach() {
      r(0, 0, W, 14, '#121a36'); r(0, 14, W, 12, '#18244a'); r(0, 26, W, 12, '#22325e'); stars([[6, 4], [19, 9], [33, 3], [51, 7], [64, 2], [83, 6], [101, 3], [113, 10], [44, 15], [92, 14]]);
      r(104, 5, 6, 6, '#f2ecd0'); r(103, 6, 1, 4, '#f2ecd0'); r(110, 6, 1, 4, '#f2ecd0'); r(106, 6, 2, 2, '#dcd4b4');
      r(0, 38, W, 8, '#14284a'); r(60, 40, 40, 1, '#3a5a8a'); r(70, 43, 24, 1, '#2e4c7a'); r(0, 46, W, 44, '#6a5e4c');
      r(2, 22, 30, 22, '#3a2a20'); r(0, 19, 34, 4, '#5a3a28'); r(6, 28, 12, 8, '#1a1418'); r(20, 28, 9, 16, '#2a1e18'); lights(23, 9);
    },
    kitchen() {
      r(0, 0, W, H, '#e9d8b4'); for (let x = 0; x < W; x += 8) for (let y = 34; y < 50; y += 8) r(x + ((y / 8) % 2) * 4, y, 7, 7, '#f4ead2');
      r(0, 0, W, 22, '#c99a5a'); for (let x = 2; x < W; x += 20) { r(x, 2, 17, 17, '#a8763e'); r(x + 15, 9, 1, 3, '#f2c76b'); }
      r(82, 24, 30, 22, '#9ac0e0'); r(82, 24, 30, 1, '#fff'); r(96, 24, 1, 22, '#e9d8b4'); r(82, 34, 30, 1, '#e9d8b4'); stars([[86, 28], [92, 39], [101, 27], [107, 41]]);
      r(4, 26, 14, 18, '#3a3f4c'); r(6, 30, 10, 10, '#ff9a4a'); // the oven, on
      r(0, 50, W, 40, '#c4a07a');
    },
    table() {
      r(0, 0, W, H, '#3a2418'); r(0, 0, W, 30, '#2a1a12'); lights(12, 30, 4); for (let x = 0; x < W; x += 2) r(x, 11 + Math.round(Math.sin(x / 9) * 2), 1, 1, '#1a100a');
      r(8, 18, 16, 12, '#5a3a28'); r(10, 20, 12, 8, '#e9d8b4'); r(14, 22, 4, 4, '#3f6b45'); // a picture on the wall
      r(92, 16, 20, 14, '#1a100a'); r(94, 18, 16, 10, '#2a3a5a');
    },
    snow() {
      r(0, 0, W, 40, '#bcd4ec'); r(0, 40, W, 50, '#f4f8fc'); r(0, 40, W, 1, '#dce8f4');
      for (const [x, h] of [[6, 26], [24, 20], [92, 28], [108, 22]]) { r(x + 4, 40 - 4, 3, 6, '#5a3a28'); R.push(`<path d="M${x} ${40 - 4}L${x + 5.5} ${40 - h}L${x + 11} ${40 - 4}Z" fill="#3f6b45"/>`); r(x + 2, 40 - h / 2, 7, 1, '#f4f8fc'); }
      for (let i = 0; i < 40; i++) r((i * 37) % W, (i * 23) % 86, 1, 1, '#ffffff');
    },
    treelot() {
      r(0, 0, W, 26, '#1a2448'); r(0, 26, W, 20, '#24346a'); r(0, 46, W, 44, '#e9eef4');
      for (let i = 0; i < 9; i++) { const x = 4 + i * 13, h = 14 + (i * 5) % 8; R.push(`<path d="M${x} 48L${x + 6} ${48 - h}L${x + 12} 48Z" fill="${i % 2 ? '#2e5a3a' : '#3f6b45'}"/>`); }
      for (let x = 0; x < W; x += 2) r(x, 14 + Math.round(Math.sin(x / 12) * 2), 1, 1, '#0e1430'); lights(14, 30, 4);
    },
    booth() { // day 13: the photo booth – a red curtain with a little star pattern
      r(0, 0, W, H, '#8a1f24'); for (let x = 0; x < W; x += 10) r(x, 0, 3, H, '#a8323a');
      for (const [x, y] of [[12, 10], [40, 6], [70, 14], [100, 8], [24, 30], [108, 34]]) { r(x, y, 1, 3, '#ffd84a'); r(x - 1, y + 1, 3, 1, '#ffd84a'); }
    },
    living() {
      r(0, 0, W, H, '#7a3a34'); r(0, 0, W, 6, '#5a2a26'); for (let x = 6; x < W; x += 14) r(x, 6, 1, 40, '#6a3230');
      R.push('<path d="M92 50L104 8L116 50Z" fill="#2e5a3a"/>'); r(102, 4, 4, 4, '#ffd84a');
      for (const [x, y, c] of [[98, 22, '#d03a2a'], [106, 30, '#ffd84a'], [100, 38, '#3f6bd8'], [110, 42, '#d03a2a'], [96, 44, '#ffd84a'], [104, 16, '#3f6bd8']]) r(x, y, 2, 2, c);
      r(4, 10, 18, 12, '#3a2418'); r(6, 12, 14, 8, '#e9d8b4'); lights(4, 30, 4);
    },
  };
  BG[p.bg]();

  const pal = { player: lookToPalette(state.look || DEFAULT_LOOK), ...PEOPLE };
  const P = (cx, ty, pp, o = {}) => {
    const top = o.apron ? '#f1ead2' : pp.top, dark = o.apron ? '#d8d0bc' : (pp.topDark || top);
    if (pp.long) r(cx - 8, ty + 2, 16, 24, pp.hair);
    r(cx - 11, ty + 17, 22, H - ty - 17, top); r(cx - 11, ty + 17, 2, H - ty - 17, dark); r(cx + 9, ty + 17, 2, H - ty - 17, dark);
    if (o.apron) { r(cx - 11, ty + 17, 4, H, pp.top); r(cx + 7, ty + 17, 4, H, pp.top); }
    r(cx - 2, ty + 14, 4, 3, pp.skin);
    if (o.scarf) { r(cx - 7, ty + 15, 14, 4, o.scarf); r(cx + 2, ty + 19, 3, 7, o.scarf); }
    r(cx - 6, ty + 2, 12, 13, pp.skin);
    r(cx - 7, ty, 14, 4, pp.hair); r(cx - 6, ty + 4, 4, 2, pp.hair); r(cx + 2, ty + 4, 4, 1, pp.hair);
    if (!pp.long) { r(cx - 7, ty + 2, 1, 5, pp.hair); r(cx + 6, ty + 2, 1, 5, pp.hair); }
    if (o.hat) { r(cx - 7, ty - 3, 14, 5, o.hat); r(cx - 7, ty + 1, 14, 2, '#f1ead2'); r(cx - 1, ty - 5, 2, 2, '#f1ead2'); }
    if (pp.specs) { // Anton's round glasses: green outer sides, blue inner sides, red-pink on top (corners left off = round)
      const g = pp.specs;
      r(cx - 4, ty + 7, 2, 2, '#22252b'); r(cx + 2, ty + 7, 2, 2, '#22252b');
      for (const [ex, outer] of [[cx - 5, -1], [cx + 1, 1]]) {
        const L = outer < 0 ? g.side : g.mid, Rr = outer < 0 ? g.mid : g.side; // left lens: green left, blue right; right lens: blue left, green right
        r(ex + 1, ty + 5, 3, 1, g.top);           // top
        r(ex, ty + 6, 1, 3, L); r(ex + 4, ty + 6, 1, 3, Rr); // sides
        r(ex + 1, ty + 9, 1, 1, L); r(ex + 3, ty + 9, 1, 1, Rr); r(ex + 2, ty + 9, 1, 1, outer < 0 ? g.side : g.mid); // bottom
      }
      r(cx - 1, ty + 7, 2, 1, g.mid); // bridge
    } else if (pp.glasses) {
      r(cx - 4, ty + 7, 1, 2, '#22252b'); r(cx + 2, ty + 7, 1, 2, '#22252b');
      const f = '#2a2a35';
      for (const ex of [cx - 5, cx + 1]) { r(ex, ty + 6, 4, 1, f); r(ex, ty + 9, 4, 1, f); r(ex, ty + 6, 1, 4, f); r(ex + 3, ty + 6, 1, 4, f); }
      r(cx - 1, ty + 7, 2, 1, f);
    } else { r(cx - 4, ty + 7, 2, 2, '#22252b'); r(cx + 2, ty + 7, 2, 2, '#22252b'); }
    if (o.pods) { r(cx - 7, ty + 8, 1, 2, '#ffffff'); r(cx + 6, ty + 8, 1, 2, '#ffffff'); }
    r(cx - 5, ty + 10, 2, 1, '#f08a8a'); r(cx + 3, ty + 10, 2, 1, '#f08a8a');
    if (p.bg === 'beach' || p.bg === 'snow' || p.bg === 'treelot' || p.bg === 'roof') r(cx - 1, ty + 9, 2, 2, '#e0505a'); // cold red noses
    if (o.flour) { r(cx + 1, ty + 3, 3, 2, '#ffffff'); r(cx - 4, ty + 11, 2, 1, '#ffffff'); }
    if (o.grin) { r(cx - 3, ty + 11, 6, 2, '#7a2a2a'); r(cx - 2, ty + 11, 4, 1, '#ffffff'); }
    else { r(cx - 2, ty + 12, 4, 1, '#7a2a2a'); r(cx - 3, ty + 11, 1, 1, '#7a2a2a'); r(cx + 2, ty + 11, 1, 1, '#7a2a2a'); }
  };
  // people in a row, kids a bit lower, the middle ones a bit forward
  const n = p.people.length, step = Math.min(24, 106 / n), x0 = W / 2 - (step * (n - 1)) / 2;
  const order = p.people.map((pp, i) => ({ pp, i, cx: Math.round(x0 + i * step), ty: (pp[1].kid ? 40 : 25) + ((i * 7) % 5) }));
  // draw the outer ones first, the middle ones last (they're in front)
  order.sort((a, b) => Math.abs(b.i - (n - 1) / 2) - Math.abs(a.i - (n - 1) / 2));
  for (const { pp: [id, o], cx, ty } of order) if (pal[id]) P(cx, ty, pal[id], o);
  const selfie = p.people.findIndex(([, o]) => o.selfie);
  if (selfie >= 0) { const s = order.find((x) => x.i === selfie), who = pal[p.people[selfie][0]]; for (let i = 0; i < 8; i++) r(s.cx + 7 + i * 2, s.ty + 21 + i * 4, 7, 6, i < 4 ? who.top : who.skin); }
  // props in front
  if (p.prop === 'cookies') { r(30, 76, 60, 14, '#8b8f99'); r(30, 76, 60, 2, '#b8bcc6'); for (let i = 0; i < 12; i++) { const x = 34 + (i % 6) * 9, y = 79 + Math.floor(i / 6) * 5; r(x, y, 6, 3, i % 3 ? '#e0b46a' : '#8a5a2a'); r(x + 1, y, 4, 1, '#f2d28a'); } }
  if (p.prop === 'table') { r(0, 72, W, 18, '#f4f0e4'); r(0, 72, W, 2, '#d03a2a'); for (let x = 10; x < W; x += 22) { r(x, 78, 10, 4, '#e9e3d0'); r(x + 13, 70, 3, 8, '#e9f4ff'); r(x + 14, 72, 1, 3, '#ffd84a'); } for (const x of [30, 74]) { r(x, 62, 2, 10, '#f4f0e4'); r(x, 59, 2, 3, '#ffd84a'); } }
  if (p.prop === 'snowman') { const x = 82; r(x - 10, 54, 20, 30, '#ffffff'); r(x - 7, 36, 14, 18, '#ffffff'); r(x - 5, 22, 10, 14, '#ffffff'); r(x - 3, 27, 2, 2, '#22252b'); r(x + 1, 27, 2, 2, '#22252b'); r(x, 30, 4, 2, '#ff8a3a'); r(x - 6, 20, 12, 3, '#22252b'); r(x - 4, 14, 8, 6, '#22252b'); r(x - 8, 36, 16, 3, '#d03a2a'); r(x - 1, 42, 2, 2, '#22252b'); r(x - 1, 47, 2, 2, '#22252b'); r(x - 18, 40, 9, 1, '#5a3a28'); r(x + 9, 40, 9, 1, '#5a3a28'); }
  if (p.prop === 'bigtree') { R.push('<path d="M86 88L101 6L116 88Z" fill="#2e5a3a"/>'); R.push('<path d="M90 70L101 24L112 70Z" fill="#3f6b45"/>'); r(99, 2, 4, 4, '#ffd84a'); }
  if (p.dog) {
    const dog = state.dog || { breed: 'golden', coat: 0 };
    const [, coat, light] = (DOG_BREEDS[dog.breed] || DOG_BREEDS.golden).coats[dog.coat || 0] || ['', '#c98a3e', '#e0a85a'];
    const dx = 83, dy = 62;
    r(dx - 8, dy + 11, 16, H - dy - 11, coat); r(dx - 10, dy + 2, 4, 10, coat); r(dx + 6, dy + 2, 4, 10, coat);
    r(dx - 6, dy, 12, 12, light); r(dx - 3, dy + 6, 6, 6, '#f6e8cc');
    r(dx - 4, dy + 4, 2, 2, '#22252b'); r(dx + 2, dy + 4, 2, 2, '#22252b'); r(dx - 1, dy + 6, 2, 2, '#22252b'); r(dx - 1, dy + 11, 2, 4, '#ff7a9a');
    if (flag('d10_scarf')) r(dx - 7, dy + 13, 14, 3, '#d03a2a');
    if (p.doghat) { r(dx - 6, dy - 4, 12, 4, '#d03a2a'); r(dx - 6, dy - 1, 12, 2, '#f1ead2'); r(dx + 5, dy - 6, 2, 2, '#f1ead2'); }
  }
  R.push('<rect x="0" y="0" width="120" height="90" fill="url(#jflash)"/>'); r(3, 82, 25, 6, '#00000066');
  return `<svg class="jphoto" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges"><defs><radialGradient id="jflash" cx="0.55" cy="0.6" r="0.55"><stop offset="0" stop-color="#fff6e0" stop-opacity="0.16"/><stop offset="1" stop-color="#000" stop-opacity="0.25"/></radialGradient></defs>${R.join('')}<text x="4" y="87" font-size="5" font-family="VT323,monospace" fill="#ffb84a">${p.stamp}</text></svg>`;
}

// ---------- the phone ----------
const REPLIES = { 'Fotoautomaten 📸': 'Tak for smilet! 📸✨', 'Jasmina 💜': '🥹💜', 'Taget 🌃': '😍😍', 'Familien ❤️': '❤️❤️❤️', Anton: 'tak!!! ⛄' };
const REPLIER = { 'Jasmina 💜': 'Jasmina', 'Taget 🌃': 'Laura', 'Familien ❤️': 'Ea', Anton: 'Anton' };
function showChat(p, first) {
  return new Promise((resolve) => {
    const group = p.chat.includes('🌃') || p.chat.includes('❤️');
    const msgs = p.msgs();
    const bubbles = msgs.map(([who, t], i) => `${group && (i === 0 || msgs[i - 1][0] !== who) ? `<div class="jp-who">${who}</div>` : ''}<div class="b in">${t}</div>${i === 0 ? `<div class="b in pic">${drawPhoto(p)}</div>` : ''}`).join('');
    const m = ui.modal(`<div class="jphone">
      <div class="jp-top"><span>${new Date().toTimeString().slice(0, 5)}</span><span>📶 🔋</span></div>
      <div class="jp-head"><b>${p.chat}</b><small>${first ? p.when : p.caption}</small></div>
      <div class="jp-chat">${bubbles}<div class="jp-reply"></div></div>
      <div class="jp-btns">${first ? '<button class="btn small heart">❤️ Send et hjerte</button>' : ''}<button class="btn ghost small close">${first ? 'Videre' : 'Tilbage'}</button></div>
    </div>`, 'jp-modal');
    const b = m.box;
    const end = () => { window.removeEventListener('keydown', key, true); m.close(); resolve(); };
    const key = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); end(); } };
    window.addEventListener('keydown', key, true);
    b.querySelector('.close').onclick = end;
    const h = b.querySelector('.heart');
    if (h) h.onclick = () => {
      sfx('heart'); h.remove();
      const rep = b.querySelector('.jp-reply');
      rep.innerHTML = `<div class="b out">❤️❤️❤️</div>${group ? `<div class="jp-who">${REPLIER[p.chat]}</div>` : ''}<div class="b in typing">…</div>`;
      setTimeout(() => { const t = rep.querySelector('.typing'); if (t) { t.classList.remove('typing'); t.textContent = REPLIES[p.chat] || '❤️'; sfx('click'); } }, 1400);
      const c = b.querySelector('.jp-chat'); c.scrollTop = c.scrollHeight;
    };
  });
}

// new pictures, one after another (oldest first)
export async function showNewPhotos() {
  for (const p of photoDue()) { setFlag(p.flag); await showChat(p, true); }
}

// the album: every picture she has got so far
export async function showAlbum() {
  for (;;) {
    // newest first (by the date stamp on the picture: "DD.MM.YY HH:MM")
    const when = (p) => { const [d, t] = p.stamp.split(' '); const [dd, mm, yy] = d.split('.'); return `${yy}${mm}${dd}${t}`; };
    const seen = photosSeen().slice().sort((a, b) => (when(a) < when(b) ? 1 : -1));
    const pick = await new Promise((resolve) => {
      const m = ui.modal(`<div class="jphone"><div class="jp-head"><b>🖼️ Billeder</b><small>${seen.length} billeder</small></div>
        <div class="jp-album">${seen.map((p) => `<button class="jp-th" data-id="${p.id}">${drawPhoto(p)}<span>${p.caption}</span></button>`).join('')}</div>
        <div class="jp-btns"><button class="btn ghost small close">Læg telefonen</button></div></div>`, 'jp-modal');
      const end = (v) => { window.removeEventListener('keydown', key, true); m.close(); resolve(v); };
      const key = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); end(null); } };
      window.addEventListener('keydown', key, true);
      m.box.querySelector('.close').onclick = () => end(null);
      m.box.querySelectorAll('.jp-th').forEach((t) => { t.onclick = () => end(t.dataset.id); });
    });
    if (!pick) return;
    await showChat(PHOTOS.find((p) => p.id === pick), false);
  }
}
