// Start screen: pixel-art maps. Sjælland is the front page. Clicking "København"
// opens a map of Copenhagen, clicking "Snejbjerg" opens a map of Herning.
import { state, save, currentDay, resetAll } from './state.js';
import { DAYS, LOC_NAMES } from './content/days.js';
import { unlockedDays, nextUnlock, formatCountdown, unlockTime, PREVIEW } from './time.js';

const MW = 250; // width of every low-res pixel canvas

// ---------- colours ----------
const SEA = '#0e2238', LAND = '#24452f', OTHER_LAND = '#1c2c2a';
const LAKE = '#17324c', PARK = '#2f5a3b', FOREST = '#1b3826', ROAD = '#4a4535', RUNWAY = '#555a63';

// ---------- small pixel helpers ----------
function paint(g, W, H, fn) {
  const img = g.getImageData(0, 0, W, H), d = img.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, r = fn(x, y, d[i], d[i + 1], d[i + 2]);
    if (r) { d[i] = r[0]; d[i + 1] = r[1]; d[i + 2] = r[2]; }
  }
  g.putImageData(img, 0, 0);
}
// crisp 1px (or w px) line through lon/lat points
function pline(g, P, pts, col, w = 1) {
  g.fillStyle = col;
  for (let i = 1; i < pts.length; i++) {
    let [x0, y0] = P(...pts[i - 1]).map(Math.round);
    const [x1, y1] = P(...pts[i]).map(Math.round);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      g.fillRect(x0, y0, w, w);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
}
// pixel ellipse (radii in canvas pixels), only painted on land
function blob(g, P, M, lon, lat, rx, ry, col) {
  const [cx, cy] = P(lon, lat);
  g.fillStyle = col;
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && M.L(x, y)) g.fillRect(x, y, 1, 1);
}
const hash = (a, b, c = 0) => { let h = (a * 73856093) ^ (b * 19349663) ^ (c * 83492791); h = Math.imul(h ^ (h >>> 13), 0x5bd1e995); return ((h ^ (h >>> 15)) >>> 0); };
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// Close-up built-up area (København / Herning maps): irregular blocks, courtyards,
// lit windows, fading out towards the edge
function town(g, P, M, lon, lat, r, seed, grid = 5, lights = 1) {
  const [cx, cy] = P(lon, lat);
  let s = seed; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const BLOCK = [[0x2a, 0x2f, 0x37], [0x30, 0x34, 0x3c], [0x26, 0x2b, 0x33], [0x35, 0x33, 0x36]];
  paint(g, M.W, M.H, (x, y) => {
    if (!M.L(x, y) || M.coast(x, y)) return null;
    const dist = Math.hypot(x - cx, y - cy) / r;
    if (dist > 1.25) return null;
    const p = 1 - dist + (rnd() - 0.5) * 0.45;
    if (p < 0.18) return null;
    const bx = Math.floor(x / grid), by = Math.floor(y / grid), hb = hash(bx, by, seed);
    // streets, with some blocks merged so the grid isn't perfectly regular
    const vStreet = x % grid === 0 && hb % 5 !== 0, hStreet = y % grid === 0 && (hb >> 3) % 4 !== 0;
    if (vStreet || hStreet) return p > 0.55 ? [0x4a, 0x50, 0x5c] : [0x3a, 0x40, 0x4a];
    if (p > 0.45 && (hb >> 6) % 7 === 0 && x % grid === 2 && y % grid === 2) return [0x1e, 0x33, 0x27]; // courtyard tree
    if (rnd() < (0.05 + p * 0.06) * lights) return rnd() < 0.5 ? [0xd8, 0xb2, 0x5a] : [0x9a, 0x83, 0x4c]; // lit windows
    const b = BLOCK[hb % BLOCK.length];
    return rnd() < 0.12 ? [b[0] + 8, b[1] + 8, b[2] + 8] : b;
  });
}

// Flat built-up area for the zoomed city map: soft, irregular block tones, a few lights, no street grid
function cityFill(g, M, seed) {
  const TONES = [[0x2b, 0x2f, 0x37], [0x30, 0x33, 0x3b], [0x27, 0x2b, 0x33], [0x2e, 0x30, 0x36]];
  let s = seed; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  paint(g, M.W, M.H, (x, y) => {
    if (!M.L(x, y) || M.coast(x, y)) return null;
    // wobble the cell edges so blocks don't line up in a grid
    const wx = x + ((hash(y >> 2, 7, seed) % 5) - 2), wy = y + ((hash(x >> 2, 9, seed) % 5) - 2);
    const h = hash(Math.floor(wx / 9), Math.floor(wy / 7), seed);
    if (rnd() < 0.012) return rnd() < 0.5 ? [0xd8, 0xb2, 0x5a] : [0x9a, 0x83, 0x4c];
    const t = TONES[h % TONES.length];
    return rnd() < 0.08 ? [t[0] + 6, t[1] + 6, t[2] + 6] : t;
  });
}

// Far-away town on the Sjælland map: a grey smudge of pixels with amber lights
function smallTown(g, P, M, lon, lat, r, seed) {
  const [cx, cy] = P(lon, lat);
  let s = seed * 7 + 3; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  // a few lobes so towns aren't perfect circles
  const lobes = [[0, 0, 1]];
  for (let i = 0; i < 3; i++) lobes.push([(rnd() - 0.5) * r * 1.2, (rnd() - 0.5) * r, 0.5 + rnd() * 0.4]);
  paint(g, M.W, M.H, (x, y) => {
    if (!M.L(x, y) || M.coast(x, y)) return null;
    let p = -1;
    for (const [ox, oy, k] of lobes) p = Math.max(p, 1 - Math.hypot(x - cx - ox, y - cy - oy) / (r * k));
    p += (rnd() - 0.5) * 0.35;
    if (p < 0.08) return null;
    if (p > 0.25 && rnd() < 0.10 + p * 0.15) return rnd() < 0.6 ? [0xe0, 0xb8, 0x5e] : [0xa8, 0x8e, 0x50];
    if (p < 0.22 && rnd() < 0.5) return null; // ragged suburbs
    return p > 0.6 ? [0x45, 0x48, 0x50] : rnd() < 0.5 ? [0x37, 0x3b, 0x43] : [0x31, 0x35, 0x3c];
  });
}

// Patchwork of fields on the main land (not other islands, not coast)
function farmland(g, M, seed) {
  const TONES = ['#24452f', '#2a4b30', '#1f3f2b', '#30502f', '#2b4636', '#384d2c', '#26432c'].map(hex);
  paint(g, M.W, M.H, (x, y, r) => {
    if (!M.L(x, y) || M.coast(x, y) || r === 0x1c) return null;
    const fh = 4, row = Math.floor(y / fh), fw = 4 + (hash(row, 1, seed) % 4), xo = hash(row, 2, seed) % fw;
    const col = Math.floor((x + xo) / fw), h = hash(row, col, seed);
    if ((y % fh === 0 && (h & 3) === 0) || ((x + xo) % fw === 0 && ((h >> 2) & 3) === 0)) return [0x1a, 0x33, 0x24]; // hedgerows
    const t = TONES[h % TONES.length];
    return ((x * 3 + y * 5 + h) % 11 === 0) ? [t[0] + 6, t[1] + 6, t[2] + 4] : t;
  });
}

// Organic patch (forest or lake): a main ellipse plus a few random lobes, only on land
function patch(g, P, M, lon, lat, rx, ry, col, seed, speck) {
  const [cx, cy] = P(lon, lat);
  let s = seed * 13 + 1; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const lobes = [[0, 0, rx, ry]];
  const n = 3 + Math.floor(rnd() * 4);
  for (let i = 0; i < n; i++) lobes.push([(rnd() - 0.5) * rx * 1.4, (rnd() - 0.5) * ry * 1.4, rx * (0.35 + rnd() * 0.4), ry * (0.35 + rnd() * 0.4)]);
  const base = hex(col), sp = speck && hex(speck);
  paint(g, M.W, M.H, (x, y) => {
    if (!M.L(x, y)) return null;
    for (const [ox, oy, a, b] of lobes) {
      const dx = (x + 0.5 - cx - ox) / a, dy = (y + 0.5 - cy - oy) / b;
      if (dx * dx + dy * dy <= 1) return sp && rnd() < 0.18 ? sp : base;
    }
    return null;
  });
}
// a lake also gets a lighter shore line
function lake(g, P, M, lon, lat, rx, ry, seed) {
  patch(g, P, M, lon, lat, rx, ry, '#11294a', seed);
  const img = g.getImageData(0, 0, M.W, M.H), d = img.data;
  const isLake = (x, y) => { if (x < 0 || y < 0 || x >= M.W || y >= M.H) return false; const i = (y * M.W + x) * 4; return d[i] === 0x11 && d[i + 1] === 0x29 && d[i + 2] === 0x4a; };
  const [cx, cy] = P(lon, lat), R2 = Math.max(rx, ry) * 2 + 2;
  for (let y = Math.floor(cy - R2); y <= cy + R2; y++) for (let x = Math.floor(cx - R2); x <= cx + R2; x++) {
    if (!isLake(x, y)) continue;
    if (!isLake(x - 1, y) || !isLake(x + 1, y) || !isLake(x, y - 1) || !isLake(x, y + 1)) { g.fillStyle = '#1b3e60'; g.fillRect(x, y, 1, 1); }
  }
}

// ---------- the three maps ----------
const VIEWS = {
  sj: {
    title: 'Sjælland',
    box: [10.75, 13.35, 54.88, 56.22], klat: 55.5,
    land: [[
      [12.61, 56.04], [12.45, 56.10], [12.31, 56.12], [12.13, 56.07], [11.97, 55.99], [11.85, 55.965],
      [11.95, 55.93], [12.02, 55.95], [12.07, 55.84], [12.10, 55.75], [12.08, 55.645],
      [12.03, 55.70], [12.00, 55.78], [12.03, 55.84], [11.98, 55.90], [11.91, 55.94],
      [11.88, 55.88], [11.85, 55.80], [11.80, 55.72], [11.72, 55.70],
      [11.68, 55.76], [11.70, 55.85], [11.67, 55.925], [11.76, 55.95],
      [11.55, 55.96], [11.28, 55.975], [11.40, 55.92], [11.45, 55.83], [11.35, 55.75], [11.20, 55.73],
      [11.10, 55.68], [10.87, 55.74], [11.05, 55.66], [11.12, 55.60], [11.20, 55.48], [11.14, 55.33],
      [11.29, 55.25], [11.50, 55.20], [11.65, 55.18], [11.75, 55.10], [11.80, 55.03], [11.91, 55.01],
      [12.17, 54.99], [12.10, 55.06], [12.04, 55.12], [12.20, 55.18], [12.38, 55.22], [12.45, 55.30],
      [12.35, 55.40], [12.19, 55.46], [12.30, 55.55], [12.45, 55.62], [12.60, 55.58], [12.66, 55.63],
      [12.60, 55.69], [12.58, 55.75], [12.60, 55.78], [12.55, 55.88], [12.60, 55.98],
    ]],
    other: [
      // Møn, Falster, Lolland (north edges), Fyn (east edge), Sweden
      [[12.20, 55.00], [12.30, 55.05], [12.45, 55.03], [12.55, 54.97], [12.40, 54.94], [12.25, 54.95]],
      [[11.80, 54.85], [11.90, 54.97], [12.05, 54.92], [12.10, 54.85]],
      [[10.95, 54.85], [11.10, 54.95], [11.40, 54.97], [11.60, 54.93], [11.72, 54.85]],
      [[10.70, 55.15], [10.80, 55.25], [10.84, 55.32], [10.78, 55.45], [10.70, 55.55]],
      [[12.69, 56.30], [12.69, 56.05], [12.83, 55.87], [12.92, 55.70], [12.99, 55.60], [12.82, 55.40], [13.15, 55.36], [13.40, 55.35], [13.40, 56.30]],
    ],
    details(g, P, M) {
      farmland(g, M, 5);
      // forests [lon, lat, rx, ry] in canvas pixels
      [[12.30, 56.00, 6, 4], [12.03, 56.045, 3, 2], [12.29, 55.905, 3, 2.5], [12.47, 55.825, 2.5, 2], [12.57, 55.79, 1.5, 2],
        [12.40, 55.765, 2, 1.5], [11.58, 55.455, 4, 3], [11.75, 55.50, 3, 2], [12.00, 55.35, 4, 3], [11.84, 55.28, 3, 2],
        [11.62, 55.37, 3, 2], [11.40, 55.55, 2.5, 2], [11.98, 55.80, 2, 1.5], [11.15, 55.60, 2, 2], [11.70, 55.85, 2, 1.5],
        [12.15, 55.12, 2.5, 2], [11.30, 55.30, 2, 1.5], [11.95, 55.60, 2, 1.5], [12.24, 55.73, 2, 1.5]]
        .forEach(([lo, la, rx, ry], i) => patch(g, P, M, lo, la, rx * 1.15, ry * 1.15, '#0f2418', 40 + i, '#21492f'));
      // lakes
      [[12.10, 56.02, 6, 4.5], [12.37, 56.005, 2, 4], [12.41, 55.80, 3, 2], [11.28, 55.58, 2.5, 3.5], [11.56, 55.425, 1.5, 2.5],
        [11.57, 55.36, 4, 1.5], [11.89, 55.48, 2, 1.2], [12.33, 55.78, 1.5, 1.5], [11.33, 55.63, 1.5, 1.2], [12.43, 56.03, 1.2, 1]]
        .forEach(([lo, la, rx, ry], i) => lake(g, P, M, lo, la, rx * 1.35, ry * 1.35, 70 + i));
      // towns [lon, lat, radius in pixels]
      [[12.46, 55.69, 13], [12.50, 55.77, 5], [12.28, 55.58, 3.5], [12.09, 55.63, 4], [12.16, 55.46, 3.5], [12.31, 55.93, 3.5],
        [12.57, 56.02, 4], [11.72, 55.71, 3.5], [11.76, 55.23, 4], [11.35, 55.40, 4], [11.79, 55.44, 3], [11.56, 55.435, 2],
        [11.09, 55.68, 3], [11.15, 55.33, 3], [12.07, 55.84, 2.5], [11.67, 55.92, 2], [11.86, 55.965, 2], [11.91, 55.01, 2.5],
        [12.12, 55.26, 2], [11.96, 55.32, 2], [12.20, 56.03, 2], [12.40, 55.97, 2], [12.50, 55.88, 3], [12.36, 55.87, 2],
        [12.20, 55.77, 3], [11.29, 55.25, 2], [12.30, 55.65, 3]]
        .forEach(([lo, la, r], i) => smallTown(g, P, M, lo, la, r, i + 1));
    },
    pins: { naestved: [11.76, 55.23], sandby: [11.62, 55.27], kirkehyllinge: [11.93, 55.72], drivein: [12.278, 55.840], glostrup: [12.40, 55.665] },
    // Clickable places that open another map
    links: {
      kbh: { lonlat: [12.57, 55.68], label: 'København' },
      herning: { pos: [0.035, 0.30], label: 'Snejbjerg', sub: 'ved Herning', west: true },
    },
    labels: [
      ['Kattegat', 12.0, 56.14], ['SJÆLLAND', 11.79, 55.63],
      ['Øresund', 12.76, 55.80, 'small'], ['Sverige', 13.12, 55.95, 'small'],
    ],
  },

  kbh: {
    title: 'København',
    w: 330, // higher resolution than the other maps
    box: [12.505, 12.615, 55.650, 55.712],
    land: [
      // Sjælland side: Nordhavn, Langelinie, Kastellet, Nyhavn, Slotsholmen, Kalvebod Brygge, Sydhavn
      [[12.50, 55.716], [12.62, 55.716], [12.62, 55.703], [12.607, 55.700], [12.6045, 55.6965], [12.602, 55.6945], [12.5985, 55.6915],
        [12.596, 55.687], [12.5945, 55.6825], [12.5935, 55.6795], [12.590, 55.677], [12.5865, 55.6752], [12.582, 55.6735],
        [12.5775, 55.6712], [12.5745, 55.6703], [12.570, 55.667], [12.566, 55.6635], [12.561, 55.660], [12.556, 55.6555],
        [12.552, 55.651], [12.548, 55.648], [12.540, 55.6455], [12.50, 55.645]],
      // Amager: Holmen, Refshaleøen, Christianshavn, Islands Brygge
      [[12.5975, 55.680], [12.6005, 55.6865], [12.603, 55.6905], [12.607, 55.6915], [12.612, 55.6945], [12.62, 55.697],
        [12.62, 55.64], [12.555, 55.64], [12.557, 55.647], [12.560, 55.6525], [12.564, 55.657], [12.568, 55.661],
        [12.5725, 55.6645], [12.5775, 55.6675], [12.584, 55.6705], [12.5895, 55.6728], [12.5935, 55.676]],
    ],
    details(g, P, M) {
      cityFill(g, M, 3);
      const WATER = '#0e2238', PARKC = '#2f5a3b', G2 = '#3a6a45';
      // Christianshavn: the green ramparts and the moat (Stadsgraven)
      pline(g, P, [[12.6015, 55.6858], [12.6025, 55.680], [12.600, 55.674], [12.596, 55.669], [12.5915, 55.6668]], PARKC, 4);
      pline(g, P, [[12.6045, 55.6858], [12.6055, 55.680], [12.6030, 55.6735], [12.5985, 55.6675], [12.5925, 55.6650]], WATER, 4);
      // Kastellet: a green star inside its moat
      patch(g, P, M, 12.5945, 55.6905, 11, 9, WATER, 21);
      patch(g, P, M, 12.5945, 55.6905, 7, 6, PARKC, 22, G2);
      // parks
      [[12.5705, 55.7005, 22, 14], [12.5795, 55.6855, 7, 5], [12.5735, 55.6870, 6, 6], [12.5800, 55.6905, 5, 3],
        [12.5665, 55.6810, 4, 4], [12.5490, 55.6910, 10, 8], [12.5265, 55.6740, 12, 9], [12.5215, 55.6685, 9, 7],
        [12.5800, 55.6530, 13, 10], [12.5455, 55.6655, 4, 3], [12.5420, 55.6965, 3, 6], [12.5380, 55.7110, 12, 5]]
        .forEach(([lo, la, rx, ry], i) => patch(g, P, M, lo, la, rx, ry, PARKC, 30 + i, G2));
      // little lakes in the parks
      [[12.5740, 55.6878, 1.5, 1], [12.5665, 55.6812, 1.5, 1.2], [12.5270, 55.6745, 2.5, 1.5]].forEach(([lo, la, rx, ry]) => blob(g, P, M, lo, la, rx, ry, '#1b3e60'));
      // Tivoli: a garden full of coloured lights
      { const [x0, y0] = P(12.5655, 55.6750), [x1, y1] = P(12.5705, 55.6722); let s = 5;
        for (let y = Math.round(y0); y <= Math.round(y1); y++) for (let x = Math.round(x0); x <= Math.round(x1); x++) {
          s = (s * 9301 + 49297) % 233280; const r = s / 233280;
          g.fillStyle = r < 0.12 ? '#f2c76b' : r < 0.2 ? '#e05a6a' : r < 0.26 ? '#6ac0e0' : r < 0.6 ? '#2f5a3b' : '#264a32'; g.fillRect(x, y, 1, 1);
        } }
      // the lakes
      const LAKEC = '#1f4d73';
      pline(g, P, [[12.5700, 55.6882], [12.5800, 55.6953]], LAKEC, 5); // Sortedams Sø
      pline(g, P, [[12.5615, 55.6823], [12.5682, 55.6870]], LAKEC, 5); // Peblinge Sø
      pline(g, P, [[12.5558, 55.6748], [12.5604, 55.6808]], LAKEC, 5); // Sankt Jørgens Sø
      // railway out of Hovedbanegården
      pline(g, P, [[12.5650, 55.6735], [12.5560, 55.6700], [12.5450, 55.6668], [12.5300, 55.6648], [12.505, 55.6630]], '#3d424c', 4);
      // minor streets
      const MINOR = '#6a6b6f';
      [
        [[12.5690, 55.6760], [12.5780, 55.6785], [12.5855, 55.6800]], // Strøget
        [[12.5855, 55.6800], [12.5770, 55.6825], [12.5715, 55.6832]], // Gothersgade
        [[12.5860, 55.6800], [12.5915, 55.6880], [12.5950, 55.6935]], // Bredgade
        [[12.5745, 55.6703], [12.5660, 55.6625], [12.5580, 55.6550]], // Kalvebod Brygge
        [[12.5660, 55.6750], [12.5640, 55.6690], [12.5580, 55.6640]], // Ingerslevsgade / Sydhavn
        [[12.5630, 55.6800], [12.5530, 55.6802], [12.5440, 55.6815]], // Rosenørns Allé
        [[12.5740, 55.6900], [12.5700, 55.6950], [12.5680, 55.7000]], // Blegdamsvej
        [[12.5850, 55.6930], [12.5900, 55.7000], [12.5950, 55.7100]], // Strandboulevarden
        [[12.5965, 55.6680], [12.6080, 55.6640]], // Amager Strandvej side
      ].forEach((pts) => pline(g, P, pts, MINOR));
      // major roads
      const MAJOR = '#a3a097';
      [
        [[12.5800, 55.6668], [12.5770, 55.6695], [12.5725, 55.6730], [12.5690, 55.6760], [12.5650, 55.6790], [12.5612, 55.6814],
          [12.5560, 55.6838], [12.5500, 55.6865], [12.5440, 55.6890], [12.5370, 55.6915]], // H.C. Andersens Blvd / Langebro / Åboulevarden
        [[12.5690, 55.6760], [12.5700, 55.6800], [12.5715, 55.6832], [12.5765, 55.6865], [12.5815, 55.6895], [12.5870, 55.6925]], // Nørre / Østre Voldgade
        [[12.5705, 55.6750], [12.5750, 55.6715], [12.5770, 55.6700]], // Vester Voldgade
        [[12.5625, 55.6780], [12.5530, 55.6770], [12.5420, 55.6760], [12.5320, 55.6752], [12.5290, 55.6765]], // Gl. Kongevej
        [[12.5690, 55.6876], [12.5660, 55.6905], [12.5625, 55.6955], [12.5575, 55.7005], [12.5500, 55.7065], [12.5440, 55.7125]], // Fredensgade / Tagensvej
        [[12.5810, 55.6950], [12.5775, 55.7000], [12.5780, 55.7060], [12.5790, 55.7130]], // Østerbrogade
        [[12.5775, 55.7000], [12.5660, 55.7130]], // Lyngbyvej
        [[12.5760, 55.7085], [12.5650, 55.7045], [12.5550, 55.6990], [12.5455, 55.6935], [12.5390, 55.6895], [12.5355, 55.6850],
          [12.5335, 55.6800], [12.5330, 55.6760]], // Jagtvej / Falkoner Allé
        [[12.5605, 55.6900], [12.5585, 55.6965], [12.5600, 55.7030], [12.5610, 55.7080]], // Nørre Allé
        [[12.5185, 55.6640], [12.5190, 55.6720], [12.5215, 55.6800], [12.5240, 55.6880], [12.5265, 55.6960], [12.5300, 55.7040], [12.5320, 55.7130]], // Nordre Fasanvej
        [[12.5650, 55.6863], [12.5555, 55.6900], [12.5455, 55.6935], [12.5375, 55.7006], [12.5300, 55.7050], [12.5150, 55.7090], [12.5040, 55.7130]], // Nørrebrogade / Frederikssundsvej
        [[12.5490, 55.6730], [12.5400, 55.6732], [12.5300, 55.6733]], // Frederiksberg Allé
        [[12.5660, 55.6748], [12.5560, 55.6728], [12.5450, 55.6705], [12.5350, 55.6690], [12.5280, 55.6683], [12.5150, 55.6660], [12.5040, 55.6650]], // Vesterbrogade / Valby Langgade
        [[12.5830, 55.6670], [12.5850, 55.6580], [12.5870, 55.6500], [12.5880, 55.6440]], // Artillerivej
        [[12.5800, 55.6668], [12.5880, 55.6672], [12.5965, 55.6680]], // Amager Boulevard
        [[12.5965, 55.6680], [12.6005, 55.6600], [12.6045, 55.6500], [12.6070, 55.6440]], // Amagerbrogade
        [[12.5840, 55.6770], [12.5880, 55.6748], [12.5920, 55.6735], [12.5960, 55.6715], [12.5965, 55.6680]], // Knippelsbro / Torvegade
      ].forEach((pts) => pline(g, P, pts, MAJOR, 2));
      // Ring 2 (O2), the parts inside the map
      const O2 = '#c9ad6a';
      pline(g, P, [[12.5370, 55.6915], [12.5290, 55.6945], [12.5200, 55.6990], [12.5120, 55.7040], [12.5040, 55.7090]], O2, 3); // Ågade / Bispeengbuen / Hillerødgade
      pline(g, P, [[12.5560, 55.6545], [12.5400, 55.6490], [12.5200, 55.6470], [12.5040, 55.6455]], O2, 3); // Sydhavnsgade
      pline(g, P, [[12.5960, 55.6990], [12.5930, 55.7060], [12.5910, 55.7130]], O2, 3); // Kalkbrænderihavnsgade
    },
    pins: {
      rigspolitiet: [12.5715, 55.6715], taget: [12.5680, 55.6770], riget: [12.5660, 55.6955],
      norrebro: [12.5375, 55.7006], frb: [12.5315, 55.6795], maagevej: [12.5230, 55.7035], laerkevej: [12.5100, 55.7030],
      campus: [12.5885, 55.6585],
    },
    // places further away, shown as an arrow at the edge of the map
    edges: { arena: { pos: [0.66, 0.955], dir: 'south', label: 'Royal Arena · Ørestad' } },
    labels: [
      ['INDRE BY', 12.5800, 55.6812, 'district'], ['VESTERBRO', 12.5480, 55.6688, 'district'], ['FREDERIKSBERG', 12.5170, 55.6778, 'district'],
      ['NØRREBRO', 12.5520, 55.6945, 'district'], ['ØSTERBRO', 12.5900, 55.7040, 'district'], ['NORDVEST', 12.5200, 55.6982, 'district'],
      ['AMAGERBRO', 12.6030, 55.6600, 'district'],
      ['Tivoli', 12.5628, 55.6727, 'place'], ['Søerne', 12.5578, 55.6832, 'place'], ['Fælledparken', 12.5735, 55.7038, 'place'],
      ['Kastellet', 12.5945, 55.6935, 'place'], ['Amager Fælled', 12.5765, 55.6575, 'place'],
    ],
  },

  herning: {
    title: 'Herning',
    box: [8.80, 9.10, 56.065, 56.217],
    allLand: true,
    details(g, P, M) {
      farmland(g, M, 9);
      let s = 21; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
      for (let i = 0; i < 16; i++) blob(g, P, M, 8.80 + rnd() * 0.30, 56.065 + rnd() * 0.152, 4 + rnd() * 9, 3 + rnd() * 6, FOREST); // plantations
      pline(g, P, [[8.80, 56.085], [8.85, 56.098], [8.93, 56.118], [8.98, 56.128], [9.05, 56.150], [9.10, 56.160]], '#1d3f5e'); // Herningsholm Å
      pline(g, P, [[8.80, 56.118], [8.90, 56.122], [8.95, 56.128], [9.10, 56.140]], ROAD); // Rute 15
      pline(g, P, [[8.99, 56.217], [8.985, 56.16], [8.975, 56.10], [8.97, 56.065]], ROAD); // Rute 18
      pline(g, P, [[8.905, 56.133], [8.95, 56.136]], ROAD); // Snejbjergvej
      lake(g, P, M, 9.02, 56.205, 8, 4, 2); // Sunds Sø
      lake(g, P, M, 8.955, 56.165, 2.5, 1.5, 3); // Fuglsang Sø
      town(g, P, M, 8.975, 56.137, 27, 9);
      town(g, P, M, 8.950, 56.118, 10, 7); // Gullestrup
      town(g, P, M, 8.905, 56.133, 6, 4);
      town(g, P, M, 8.982, 56.100, 4, 6);
    },
    pins: { snejbjerg: [8.905, 56.133] },
    labels: [
      ['HERNING', 8.995, 56.150], ['Sunds Sø', 9.063, 56.205, 'small'], ['MIDTJYLLAND', 8.87, 56.198, 'small'], ['Rute 15', 8.835, 56.112, 'small'],
    ],
  },
};

const SHORT = { taget: 'H.C. Andersens Blvd', frb: 'Frb. Centret' };

for (const v of Object.values(VIEWS)) {
  const [lo0, lo1, la0, la1] = v.box;
  const k = Math.cos((v.klat ?? (la0 + la1) / 2) * Math.PI / 180);
  v.w = v.w || MW;
  v.MH = Math.round(v.w * (la1 - la0) / ((lo1 - lo0) * k));
  v.proj = (lon, lat) => [(lon - lo0) / (lo1 - lo0), (la1 - lat) / (la1 - la0)]; // → 0..1
  for (const l of Object.values(v.links || {})) if (l.lonlat) l.pos = v.proj(...l.lonlat);
}
const viewOf = (loc) => Object.keys(VIEWS).find((k) => VIEWS[k].pins[loc] || VIEWS[k].edges?.[loc]);

// ---------- drawing ----------
function drawView(v) {
  const W = v.w, H = v.MH;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const P = (lon, lat) => { const [x, y] = v.proj(lon, lat); return [x * W, y * H]; };
  g.fillStyle = v.allLand ? LAND : SEA; g.fillRect(0, 0, W, H);
  const poly = (pts, col) => {
    g.fillStyle = col; g.beginPath();
    pts.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? g.lineTo(x, y) : g.moveTo(x, y); });
    g.closePath(); g.fill();
  };
  (v.other || []).forEach((p) => poly(p, OTHER_LAND));
  (v.land || []).forEach((p) => poly(p, LAND));

  // pixel post-processing: coastlines, shallow water, texture
  const img = g.getImageData(0, 0, W, H), d = img.data;
  const land = new Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) land[y * W + x] = d[(y * W + x) * 4] > 0x12;
  const cl = (n, m) => Math.max(0, Math.min(m - 1, n));
  const L = (x, y) => land[cl(y, H) * W + cl(x, W)]; // off-canvas counts as the nearest pixel
  const coast = (x, y) => !L(x - 1, y) || !L(x + 1, y) || !L(x, y - 1) || !L(x, y + 1);
  let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, l = L(x, y);
    const nb = L(x - 1, y) || L(x + 1, y) || L(x, y - 1) || L(x, y + 1);
    const main = d[i] === 0x24;
    let col;
    if (l && coast(x, y)) col = main ? [0x6f, 0x8f, 0x6a] : [0x4a, 0x5a, 0x55];
    else if (l) { const r = rnd(); col = main ? (r < 0.12 ? [0x2c, 0x52, 0x38] : r < 0.2 ? [0x1e, 0x3b, 0x29] : [0x24, 0x45, 0x2f]) : [0x1c, 0x2c, 0x2a]; }
    else if (nb) col = [0x18, 0x36, 0x52];
    else col = (x + y * 3) % 23 === 0 && rnd() < 0.5 ? [0x1a, 0x3a, 0x58] : [0x0e, 0x22, 0x38];
    d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2];
  }
  g.putImageData(img, 0, 0);
  if (v.details) v.details(g, P, { W, H, L, coast });
  return c;
}

// ---------- screen ----------
function daysAt(loc) { return Object.keys(DAYS).map(Number).filter((d) => DAYS[d].loc === loc); }
function dayStatus(d) {
  const n = unlockedDays();
  if (state.solved[d]) return 'solved';
  if (d <= n && d === currentDay()) return 'open';
  if (d <= n) return 'waiting'; // unlocked but an earlier day isn't solved yet
  return 'locked';
}
const fmtDay = (d) => new Date(unlockTime(d)).toLocaleString('da-DK', { timeZone: 'Europe/Copenhagen', day: 'numeric', month: 'long' });
const pct = (n) => (n * 100).toFixed(2) + '%';

function pinHtml(loc, x, y, cls = '', label = null) {
  const badges = daysAt(loc).map((d) => `<span class="badge ${dayStatus(d)}" data-day="${d}">${d}</span>`).join('');
  return `<div class="pin ${cls}" style="left:${pct(x)};top:${pct(y)}" data-loc="${loc}">
    <div class="pin-dot"></div><div class="badges">${badges}</div><div class="pin-name">${label || SHORT[loc] || LOC_NAMES[loc]}</div></div>`;
}

// A place on the Sjælland map that opens another map
function linkHtml(view, l) {
  const days = [...Object.keys(VIEWS[view].pins), ...Object.keys(VIEWS[view].edges || {})].flatMap(daysAt).sort((a, b) => a - b);
  const solvedN = days.filter((d) => state.solved[d]).length;
  const open = days.filter((d) => dayStatus(d) === 'open')
    .map((d) => `<span class="badge open" data-day="${d}">${d}</span>`).join('');
  return `<div class="maplink ${l.west ? 'west' : ''}" style="left:${pct(l.pos[0])};top:${pct(l.pos[1])}" data-view="${view}" role="button" tabindex="0" title="Åbn kortet over ${VIEWS[view].title}">
    <div class="ml-dot"></div>
    <div class="ml-body"><div class="ml-name">${l.west ? '◀ ' : ''}${l.label} <span class="ml-arrow">›</span></div>
    <div class="ml-meta">${l.sub ? l.sub + ' · ' : ''}${days.length} kapitler · ${solvedN} løst</div></div>
    ${open ? `<div class="badges">${open}</div>` : ''}</div>`;
}

// Where a location sits on a given map (fractions of the map box), for the red string
function posIn(view, loc) {
  const v = VIEWS[view];
  if (v.pins[loc]) return v.proj(...v.pins[loc]);
  if (v.edges?.[loc]) return v.edges[loc].pos;
  const sub = viewOf(loc);
  return v.links?.[sub]?.pos || null;
}

export function mapScreen({ onStart, inGame = false, view = 'sj' }) {
  const n = unlockedDays();
  const d = currentDay();
  const started = !!state.name;
  const solvedCount = Object.keys(state.solved).length;
  const nx = nextUnlock();
  let current = view;

  const o = document.createElement('div');
  o.className = 'mapscreen';
  o.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.code === 'Escape' && current !== 'sj') showView('sj', true);
  });

  let status, button = '';
  if (n === 0) {
    status = `<div class="ms-label">Sagen åbner mandag d. 1. december kl. 19:00</div><div class="ms-count" id="cd"></div>`;
  } else if (d > 24) {
    status = '<div class="ms-label">Sagen er opklaret. Tak for din indsats, kriminalassistent.</div>';
    button = '<button class="btn" id="go">Besøg sidste sted</button>';
  } else if (d <= n) {
    status = `<div class="ms-label">I aften</div><div class="ms-today">Dag ${d} · ${DAYS[d].title}</div><div class="ms-where">${LOC_NAMES[DAYS[d].loc]}</div>`;
    button = `<button class="btn" id="go">${started && solvedCount ? 'Fortsæt efterforskningen' : 'Start efterforskningen'}</button>`;
  } else {
    status = `<div class="ms-label">Dagens kapitel er løst</div><div class="ms-label">Næste kapitel åbner om</div><div class="ms-count" id="cd"></div>`;
    button = '<button class="btn ghost" id="go">Besøg sidste sted</button>';
  }

  o.innerHTML = `
    <div class="ms-side">
      <div class="t1">RIGSPOLITIET PRÆSENTERER</div>
      <div class="ms-title">SAGEN</div>
      <div class="ms-sub">KOLDE SPOR</div>
      <div class="ms-tag">En kriminalgåde i 24 kapitler. Et nyt kapitel åbner hver aften kl. 19:00.</div>
      <div class="ms-status">${status}</div>
      ${!started && n > 0 ? '<input id="nm" placeholder="Dit fornavn" maxlength="20">' : ''}
      <div class="ms-btns">${button}${inGame ? '<button class="btn ghost" id="close">Tilbage [M]</button>' : ''}</div>
      <div class="ms-progress"><div class="ms-bar"><i style="width:${(solvedCount / 24) * 100}%"></i></div>${solvedCount} af 24 kapitler løst</div>
      <div class="ms-legend"><span class="badge open">!</span> i aften <span class="badge solved">✓</span> løst <span class="badge locked">#</span> låst</div>
      ${PREVIEW ? '<div class="ms-small">TESTVERSION · dag 1 er åben · <a href="#" id="rst">nulstil fremskridt</a></div>' : ''}
    </div>
    <div class="ms-mapwrap"></div>`;
  document.getElementById('ui').append(o);
  const wrap = o.querySelector('.ms-mapwrap');

  function showView(name, animate) {
    current = name;
    const v = VIEWS[name];
    wrap.innerHTML = `
      <div class="ms-map ${animate ? 'zoom-in' : ''}" style="aspect-ratio:${v.w}/${v.MH}">
        <div class="ms-canvas"></div>
        <svg class="ms-string" viewBox="0 0 1000 1000" preserveAspectRatio="none"></svg>
        ${v.labels.map(([t, lo, la, cls]) => { const [x, y] = v.proj(lo, la); return `<div class="ms-sea ${cls || ''}" style="left:${pct(x)};top:${pct(y)}">${t}</div>`; }).join('')}
        ${name === 'sj'
          ? '<div class="ms-hint">Klik på København eller Snejbjerg for at se kortet</div>'
          : `<button class="btn small ghost ms-back">◀ Sjælland</button><div class="ms-viewtitle">${v.title}</div>`}
        <div class="ms-pins"></div>
        <div class="ms-tip hidden"></div>
      </div>`;
    const mc = drawView(v); mc.className = 'pix'; wrap.querySelector('.ms-canvas').append(mc);

    const pins = Object.entries(v.pins).map(([loc, ll]) => pinHtml(loc, ...v.proj(...ll)));
    for (const [loc, e] of Object.entries(v.edges || {})) pins.push(pinHtml(loc, e.pos[0], e.pos[1], `edge ${e.dir}`, e.label));
    for (const [sub, l] of Object.entries(v.links || {})) pins.push(linkHtml(sub, l));
    wrap.querySelector('.ms-pins').innerHTML = pins.join('');

    // red string through the solved days (on this map), in order
    const pts = [];
    Object.keys(state.solved).map(Number).sort((a, b) => a - b).forEach((s) => {
      const p = posIn(name, DAYS[s].loc); if (!p) return;
      const str = `${(p[0] * 1000).toFixed(1)},${(p[1] * 1000).toFixed(1)}`;
      if (pts[pts.length - 1] !== str) pts.push(str);
    });
    if (pts.length > 1) wrap.querySelector('.ms-string').innerHTML = `<polyline points="${pts.join(' ')}" />`;

    // switching maps
    wrap.querySelectorAll('.maplink').forEach((el) => {
      const go = () => showView(el.dataset.view, true);
      el.addEventListener('click', go);
      el.addEventListener('keydown', (e) => { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); go(); } });
    });
    const back = wrap.querySelector('.ms-back');
    if (back) back.onclick = () => showView('sj', true);

    // tooltips + clicking today's badge
    const tip = wrap.querySelector('.ms-tip'), map = wrap.querySelector('.ms-map');
    wrap.querySelectorAll('.badge[data-day]').forEach((b) => {
      const day = +b.dataset.day, st = dayStatus(day);
      const where = LOC_NAMES[DAYS[day].loc];
      const text = st === 'solved' ? `Dag ${day} · ${DAYS[day].title} · løst ✓`
        : st === 'open' ? `Dag ${day} · ${DAYS[day].title} · åben nu – klik for at starte`
        : st === 'waiting' ? `Dag ${day} · løs de tidligere kapitler først`
        : `Dag ${day} · ${where} · åbner ${fmtDay(day)} kl. 19:00`;
      b.addEventListener('mouseenter', () => {
        tip.textContent = text; tip.classList.remove('hidden');
        const r = b.getBoundingClientRect(), m = map.getBoundingClientRect();
        tip.style.left = `${r.left - m.left + r.width / 2}px`; tip.style.top = `${r.top - m.top}px`;
      });
      b.addEventListener('mouseleave', () => tip.classList.add('hidden'));
      b.addEventListener('click', (e) => { e.stopPropagation(); if (st === 'open' || (st === 'solved' && n > 0)) start(); });
    });
  }
  showView(current, false);

  // countdown
  const cd = o.querySelector('#cd');
  if (cd) {
    const target = n === 0 ? unlockTime(1) : nx?.at;
    const tick = () => {
      if (!o.isConnected) return;
      const ms = target - Date.now();
      if (ms <= 0) { window.removeEventListener('keydown', keyM); o.remove(); mapScreen({ onStart, inGame, view: current }); return; }
      cd.textContent = formatCountdown(ms); setTimeout(tick, 1000);
    };
    tick();
  }

  const nm = o.querySelector('#nm'), go = o.querySelector('#go'), close = o.querySelector('#close');
  const rst = o.querySelector('#rst'); if (rst) rst.onclick = (e) => { e.preventDefault(); resetAll(); };
  if (nm) nm.focus(); else if (go) go.focus();

  function finish(cb) { window.removeEventListener('keydown', keyM); o.remove(); cb(); }
  function start() {
    if (n === 0) return;
    if (!state.name) {
      if (!nm) return;
      const v = (nm.value || '').trim();
      if (!v) { nm.focus(); nm.classList.add('bad'); return; }
      state.name = v.charAt(0).toUpperCase() + v.slice(1); save();
    }
    finish(() => onStart(d <= n && d <= 24 ? DAYS[d].loc : null));
  }
  if (go) go.onclick = start;
  if (nm) nm.addEventListener('keydown', (e) => { if (e.code === 'Enter') start(); });
  if (close) close.onclick = () => finish(() => onStart(undefined));
  const keyM = (e) => {
    // Escape on a city map goes back to Sjælland first
    if (e.code === 'Escape' && current !== 'sj') { showView('sj', true); return; }
    if (inGame && (e.code === 'KeyM' || e.code === 'Escape')) finish(() => onStart(undefined));
  };
  window.addEventListener('keydown', keyM);
  return o;
}
