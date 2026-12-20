// ✏️ DAYS 20–21 · Faces drawn as SVG: the identikit (fantomtegning) Lotte builds, the "20 years later" version,
// the photos for the line-up (Næstved Politi 2006) and Henrik's press photo.
// face(o) → an <svg> string. o: { shape, hair, hairCol, brow, eyes, eyeCol, nose, mouth, mark, skin, age, beard, glasses, top, bg, woman }
//   shape: long | oval | round | square    hair: side | crew | curly | back | bald | pony | bob
//   brow: straight | arched | thin | angled  eyes: close | wide | hooded | big
//   nose: long | short | broad | hook        mouth: thin | full | smile | down
//   mark: none | scar (through his left eyebrow) | mole | chin     age: 0 (2006) … 1 (twenty years later)

// ✏️ the man from the barn, the way Lotte remembers him (2006) – and twenty years later
export const HENRIK_2006 = { shape: 'long', hair: 'side', hairCol: '#a8885a', brow: 'straight', eyes: 'close', eyeCol: '#9fb4c4', nose: 'long', mouth: 'thin', mark: 'scar', skin: '#e6b892' };
export const HENRIK_NOW = { ...HENRIK_2006, hairCol: '#b4b4ba', age: 1 };

const SH = {
  long: { rx: 52, ry: 86, jaw: 0.78 },
  oval: { rx: 60, ry: 78, jaw: 0.82 },
  round: { rx: 70, ry: 72, jaw: 0.95 },
  square: { rx: 64, ry: 76, jaw: 1.05 },
};
const darken = (hex, f = 0.8) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');

export function face(o = {}, { w = 200, cls = '', label = '' } = {}) {
  const s = SH[o.shape] || SH.oval, cx = 100, cy = 128;
  const skin = o.skin || '#e9c09b', sd = darken(skin, 0.86), line = darken(skin, 0.62);
  const hairCol = o.hairCol || '#6b4a2e', hd = darken(hairCol, 0.75);
  const age = o.age || 0;
  // (day 20's ageing step can switch each part of growing older on and off on its own)
  const aLines = o.ageLines ?? age, aHair = o.ageHair ?? age, aJaw = o.ageJaw ?? age;
  const top = cy - s.ry, bot = cy + s.ry, L = cx - s.rx, R = cx + s.rx;
  const parts = [];
  // background + shoulders (a uniform shirt for the 2006 staff photos, a jacket otherwise)
  parts.push(`<rect width="200" height="240" fill="${o.bg || '#cfd6de'}"/>`);
  const shirt = o.top || '#5b6470';
  parts.push(`<path d="M10 240 C 16 200, 50 196, 78 192 L 122 192 C 150 196, 184 200, 190 240 Z" fill="${shirt}"/>`);
  if (o.uniform) parts.push(`<path d="M82 192 L100 214 L118 192" fill="none" stroke="${darken(shirt, 0.7)}" stroke-width="3"/><rect x="36" y="206" width="22" height="8" fill="#d8c060"/><rect x="142" y="206" width="22" height="8" fill="#d8c060"/>`);
  parts.push(`<rect x="${cx - 16}" y="${bot - 26}" width="32" height="40" fill="${sd}"/>`);
  // long hair behind the head
  if (o.hair === 'pony' || o.hair === 'bob') parts.push(`<path d="M${L - 6} ${cy - 10} Q ${cx} ${top - 30} ${R + 6} ${cy - 10} L ${R + 4} ${cy + (o.hair === 'bob' ? 40 : 10)} L ${L - 4} ${cy + (o.hair === 'bob' ? 40 : 10)} Z" fill="${hd}"/>`);
  // ears
  parts.push(`<ellipse cx="${L + 2}" cy="${cy + 4}" rx="9" ry="15" fill="${sd}"/><ellipse cx="${R - 2}" cy="${cy + 4}" rx="9" ry="15" fill="${sd}"/>`);
  // the head: top half an ellipse, bottom a jaw that is wider (square) or narrower (long)
  const jw = s.rx * s.jaw;
  parts.push(`<path d="M${L} ${cy} A ${s.rx} ${s.ry * 0.9} 0 0 1 ${R} ${cy} C ${R} ${cy + s.ry * 0.55}, ${cx + jw} ${bot}, ${cx} ${bot} C ${cx - jw} ${bot}, ${L} ${cy + s.ry * 0.55}, ${L} ${cy} Z" fill="${skin}"/>`);
  // age: softer jaw shadow and lines
  if (aLines > 0) {
    const a = Math.min(1, aLines);
    parts.push(`<g stroke="${line}" stroke-width="1.6" fill="none" opacity="${0.35 + a * 0.45}" stroke-linecap="round">
      <path d="M${cx - 26} ${top + 34} q 26 -6 52 0"/><path d="M${cx - 20} ${top + 42} q 20 -4 40 0"/>
      <path d="M${cx - 20} 150 q -10 14 -8 28"/><path d="M${cx + 20} 150 q 10 14 8 28"/>
      <path d="M${cx - 44} 120 l -7 -3 M${cx - 44} 125 l -7 2"/><path d="M${cx + 44} 120 l 7 -3 M${cx + 44} 125 l 7 2"/>
      <path d="M${cx - 28} 136 q 8 4 16 0"/><path d="M${cx + 12} 136 q 8 4 16 0"/></g>`);
  }
  if (aJaw > 0) {
    const a = Math.min(1, aJaw);
    parts.push(`<path d="M${cx - jw + 6} ${bot - 22} Q ${cx} ${bot + 6} ${cx + jw - 6} ${bot - 22}" fill="none" stroke="${sd}" stroke-width="5" opacity="${a * 0.6}"/>`);
    parts.push(`<path d="M${L + 6} ${cy + 20} Q ${L + 2} ${cy + 46} ${cx - jw + 8} ${bot - 18} M${R - 6} ${cy + 20} Q ${R - 2} ${cy + 46} ${cx + jw - 8} ${bot - 18}" fill="none" stroke="${sd}" stroke-width="6" opacity="${a * 0.55}"/>`);
  }
  // eyes
  const ex = { close: 18, wide: 29, hooded: 23, big: 24 }[o.eyes] || 23, ey = 122;
  const er = o.eyes === 'big' ? 8 : o.eyes === 'close' ? 5.5 : 6.5;
  for (const k of [-1, 1]) {
    const x = cx + k * ex;
    parts.push(`<ellipse cx="${x}" cy="${ey}" rx="${er + 4}" ry="${er * (o.eyes === 'hooded' ? 0.55 : 0.75)}" fill="#f6f4ee"/>`);
    parts.push(`<circle cx="${x}" cy="${ey}" r="${er * 0.62}" fill="${o.eyeCol || '#5a4a3a'}"/><circle cx="${x}" cy="${ey}" r="${er * 0.28}" fill="#141414"/>`);
    if (o.eyes === 'hooded') parts.push(`<path d="M${x - er - 5} ${ey - 2} Q ${x} ${ey - 9} ${x + er + 5} ${ey - 2}" fill="${sd}" stroke="${line}" stroke-width="1.2"/>`);
    else parts.push(`<path d="M${x - er - 4} ${ey} Q ${x} ${ey - er - 2} ${x + er + 4} ${ey}" fill="none" stroke="${line}" stroke-width="1.4"/>`);
  }
  // eyebrows
  const bc = darken(hairCol, aHair > 0.5 ? 0.85 : 0.7);
  for (const k of [-1, 1]) {
    const x = cx + k * ex, y = ey - 15;
    const d = {
      straight: `M${x - 13} ${y} L ${x + 13} ${y}`,
      arched: `M${x - 13} ${y + 3} Q ${x} ${y - 8} ${x + 13} ${y + 3}`,
      thin: `M${x - 11} ${y + 1} Q ${x} ${y - 3} ${x + 11} ${y + 1}`,
      angled: k < 0 ? `M${x - 13} ${y - 4} L ${x + 12} ${y + 3}` : `M${x - 12} ${y + 3} L ${x + 13} ${y - 4}`,
    }[o.brow] || `M${x - 12} ${y} L ${x + 12} ${y}`;
    parts.push(`<path d="${d}" stroke="${bc}" stroke-width="${o.brow === 'straight' ? 6 : o.brow === 'thin' ? 2.5 : 4.5}" stroke-linecap="round" fill="none"/>`);
  }
  // the scar through HIS left eyebrow (= the right side of the picture)
  if (o.mark === 'scar') parts.push(`<path d="M${cx + ex - 3} ${ey - 24} L ${cx + ex + 3} ${ey - 7}" stroke="#f4e6dc" stroke-width="3" stroke-linecap="round"/>`);
  if (o.mark === 'mole') parts.push(`<circle cx="${cx - 34}" cy="150" r="3.2" fill="#5a3a2a"/>`);
  if (o.mark === 'chin') parts.push(`<path d="M${cx - 9} ${bot - 12} l 14 -5" stroke="#f4e6dc" stroke-width="3" stroke-linecap="round"/>`);
  // nose
  const nd = {
    long: `M${cx - 2} 120 L ${cx - 4} 128 L ${cx - 1} 132 L ${cx - 5} 154 Q ${cx} 158 ${cx + 6} 154`,
    short: `M${cx - 2} 128 L ${cx - 4} 145 Q ${cx} 149 ${cx + 5} 145`,
    broad: `M${cx - 3} 124 L ${cx - 6} 148 Q ${cx - 12} 152 ${cx - 6} 156 Q ${cx} 158 ${cx + 6} 156 Q ${cx + 12} 152 ${cx + 6} 148`,
    hook: `M${cx} 120 Q ${cx + 10} 136 ${cx + 6} 152 Q ${cx} 156 ${cx - 6} 152`,
  }[o.nose] || `M${cx - 2} 124 L ${cx - 4} 148 Q ${cx} 152 ${cx + 5} 148`;
  parts.push(`<path d="${nd}" fill="none" stroke="${line}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`);
  // moustache / beard
  if (o.beard === 'full') parts.push(`<path d="M${L + 8} ${cy + 10} C ${L + 10} ${bot}, ${R - 10} ${bot}, ${R - 8} ${cy + 10} L ${R - 14} ${cy + 26} Q ${cx} ${cy + 64} ${L + 14} ${cy + 26} Z" fill="${hd}" opacity="0.92"/>`);
  if (o.beard === 'full' || o.beard === 'tache') parts.push(`<path d="M${cx - 22} 166 Q ${cx} 156 ${cx + 22} 166 Q ${cx} 162 ${cx - 22} 166" fill="${hd}" stroke="${hd}" stroke-width="5"/>`);
  // mouth
  const my = 170;
  const md = {
    thin: `<path d="M${cx - 17} ${my} Q ${cx} ${my + 2} ${cx + 17} ${my}" stroke="${darken(skin, 0.55)}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    full: `<path d="M${cx - 16} ${my} Q ${cx} ${my - 5} ${cx + 16} ${my} Q ${cx} ${my + 10} ${cx - 16} ${my}" fill="#b8645a"/><path d="M${cx - 16} ${my} Q ${cx} ${my + 1} ${cx + 16} ${my}" stroke="#7a3a34" stroke-width="1.5" fill="none"/>`,
    smile: `<path d="M${cx - 18} ${my - 3} Q ${cx} ${my + 11} ${cx + 18} ${my - 3}" stroke="${darken(skin, 0.5)}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    down: `<path d="M${cx - 16} ${my + 4} Q ${cx} ${my - 5} ${cx + 16} ${my + 4}" stroke="${darken(skin, 0.5)}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
  }[o.mouth] || `<path d="M${cx - 15} ${my} L ${cx + 15} ${my}" stroke="${darken(skin, 0.55)}" stroke-width="2.4"/>`;
  parts.push(md);
  // hair (twenty years later the hairline moves back a little)
  const hl = top + 18 + aHair * 14; // where the hairline sits
  const hair = {
    side: `<path d="M${L - 3} ${cy - 2} Q ${L - 6} ${top - 4} ${cx - 14} ${top - 6} Q ${R + 8} ${top - 6} ${R + 3} ${cy - 4} L ${R - 4} ${hl + 10} Q ${cx + 30} ${hl - 2} ${cx - 18} ${hl + 2} L ${cx - 22} ${hl - 6} Q ${L + 8} ${hl + 4} ${L + 4} ${cy - 8} Z" fill="${hairCol}"/><path d="M${cx - 22} ${top - 2} L ${cx - 18} ${hl + 2}" stroke="${hd}" stroke-width="2"/>`,
    crew: `<path d="M${L + 1} ${cy - 18} Q ${L} ${top - 2} ${cx} ${top - 4} Q ${R} ${top - 2} ${R - 1} ${cy - 18} Q ${cx} ${hl - 6} ${L + 1} ${cy - 18} Z" fill="${hairCol}" opacity="0.85"/>`,
    curly: Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (0.05 + 0.9 * i / 10); return `<circle cx="${cx - Math.cos(a) * (s.rx + 2)}" cy="${cy - 16 - Math.sin(a) * (s.ry * 0.82)}" r="15" fill="${hairCol}"/>`; }).join(''),
    back: `<path d="M${L - 2} ${cy + 6} Q ${L - 4} ${top - 10} ${cx} ${top - 10} Q ${R + 4} ${top - 10} ${R + 2} ${cy + 6} L ${R - 4} ${cy - 22} Q ${cx} ${hl - 10} ${L + 4} ${cy - 22} Z" fill="${hairCol}"/><path d="M${cx - 30} ${hl} Q ${cx} ${top - 6} ${cx + 30} ${hl}" stroke="${hd}" stroke-width="1.5" fill="none"/>`,
    bald: `<path d="M${L - 1} ${cy + 2} Q ${L - 2} ${cy - 30} ${L + 10} ${cy - 34} L ${L + 6} ${cy + 6} Z M${R + 1} ${cy + 2} Q ${R + 2} ${cy - 30} ${R - 10} ${cy - 34} L ${R - 6} ${cy + 6} Z" fill="${hairCol}"/>`,
    pony: `<path d="M${L - 2} ${cy - 4} Q ${L - 4} ${top - 8} ${cx} ${top - 8} Q ${R + 4} ${top - 8} ${R + 2} ${cy - 4} Q ${cx + 20} ${hl} ${cx} ${hl - 4} Q ${cx - 20} ${hl} ${L - 2} ${cy - 4} Z" fill="${hairCol}"/><path d="M${R} ${cy - 30} q 30 10 18 70" stroke="${hairCol}" stroke-width="14" fill="none" stroke-linecap="round"/>`,
    bob: `<path d="M${L - 4} ${cy + 30} Q ${L - 8} ${top - 8} ${cx} ${top - 8} Q ${R + 8} ${top - 8} ${R + 4} ${cy + 30} L ${R - 6} ${cy - 10} Q ${cx + 10} ${hl + 4} ${cx - 34} ${hl + 10} L ${L + 6} ${cy - 10} Z" fill="${hairCol}"/>`,
  }[o.hair] || '';
  parts.push(hair);
  if (o.glasses) for (const k of [-1, 1]) parts.push(`<rect x="${cx + k * ex - 13}" y="${ey - 10}" width="26" height="19" rx="5" fill="none" stroke="#2a2a30" stroke-width="2.6"/>`);
  if (o.glasses) parts.push(`<path d="M${cx - ex + 13} ${ey - 2} L ${cx + ex - 13} ${ey - 2}" stroke="#2a2a30" stroke-width="2.4"/>`);
  if (label) parts.push(`<rect y="218" width="200" height="22" fill="#000a"/><text x="100" y="234" text-anchor="middle" font-family="VT323, monospace" font-size="18" fill="#f4f1ea">${label}</text>`);
  return `<svg class="face ${cls}" viewBox="0 0 200 240" width="${w}" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
}

// ✏️ the men (and one woman) in Kasper's folder "Næstved Politi · personalefotos 2006" for the line-up.
// fits: does the photo match Lotte's description well enough to stand next to the suspect? (why: the reason it doesn't)
const U = { uniform: true, top: '#24324a', bg: '#b9c6d4' };
export const LINEUP_POOL = [
  { id: 'jens', name: 'Jens Holm, 46', fits: true, o: { ...U, shape: 'long', hair: 'side', hairCol: '#8a6a44', brow: 'arched', eyes: 'hooded', eyeCol: '#6a7a5a', nose: 'short', mouth: 'full', skin: '#e9c09b' } },
  { id: 'rask', name: 'Poul Rask, 51', fits: false, why: 'Briller – og gråt hår allerede i 2006. Lotte sagde: ingen briller.', o: { ...U, shape: 'square', hair: 'side', hairCol: '#d6d8dc', brow: 'thin', eyes: 'wide', eyeCol: '#6a5a4a', nose: 'broad', mouth: 'smile', skin: '#e8c2a2', glasses: true } },
  { id: 'mogens', name: 'Mogens Krag, 44', fits: false, why: 'Fuldskæg. Han ville springe i øjnene som den eneste med skæg – og Lotte sagde glatbarberet.', o: { ...U, shape: 'oval', hair: 'crew', hairCol: '#5a3a22', brow: 'angled', eyes: 'wide', nose: 'broad', mouth: 'down', beard: 'full', skin: '#d9a888' } },
  { id: 'kim', name: 'Kim Vestergaard, 43', fits: true, o: { ...U, shape: 'oval', hair: 'side', hairCol: '#9a7a50', brow: 'straight', eyes: 'wide', eyeCol: '#5a4a3a', nose: 'hook', mouth: 'thin', skin: '#f0c6a0' } },
  { id: 'trine', name: 'Trine Madsen, 39', fits: false, why: 'Lotte så en mand. En kvinde i rækken gør det for let at sortere.', o: { ...U, shape: 'oval', hair: 'bob', hairCol: '#c4782e', brow: 'thin', eyes: 'big', eyeCol: '#4a7a5a', nose: 'short', mouth: 'full', skin: '#f6d2b4' } },
  { id: 'soren', name: 'Søren Dahl, 47', fits: true, o: { ...U, shape: 'long', hair: 'side', hairCol: '#7a5a3a', brow: 'angled', eyes: 'close', eyeCol: '#5a4a3a', nose: 'broad', mouth: 'down', skin: '#e3b48f' } },
  { id: 'allan', name: 'Allan Friis, 24', fits: false, why: 'For ung. Manden var midt i fyrrerne i 2006.', o: { ...U, shape: 'round', hair: 'curly', hairCol: '#2a1a10', brow: 'arched', eyes: 'big', nose: 'short', mouth: 'smile', skin: '#d9a07a' } },
  { id: 'lars', name: 'Lars Bøgh, 45', fits: true, o: { ...U, shape: 'square', hair: 'side', hairCol: '#a07c4e', brow: 'straight', eyes: 'hooded', eyeCol: '#7a8a9a', nose: 'long', mouth: 'full', skin: '#e9c09b' } },
  { id: 'bjarne', name: 'Bjarne Lund, 49', fits: false, why: 'Skaldet. Lotte huskede kort hår, redt til siden.', o: { ...U, shape: 'round', hair: 'bald', hairCol: '#6b6b70', brow: 'thin', eyes: 'wide', nose: 'broad', mouth: 'smile', skin: '#f0c6a0' } },
  { id: 'frank', name: 'Frank Ibsen, 44', fits: true, o: { ...U, shape: 'oval', hair: 'side', hairCol: '#6a4a2e', brow: 'arched', eyes: 'close', eyeCol: '#8aa0b0', nose: 'long', mouth: 'thin', skin: '#e6b892' } },
  { id: 'ib', name: 'Ib Thorsen, 45', fits: false, why: 'Hestehale. Ingen andre i rækken har langt hår – han ville stikke ud.', o: { ...U, shape: 'long', hair: 'pony', hairCol: '#8a6a44', brow: 'straight', eyes: 'hooded', nose: 'hook', mouth: 'thin', skin: '#e3b48f' } },
];
export const HENRIK_PHOTO = { ...U, ...HENRIK_2006 };
