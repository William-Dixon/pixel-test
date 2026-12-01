// Start screen: pixel-art maps. Sjælland is the front page. Clicking "København"
// opens a map of Copenhagen, clicking "Snejbjerg" opens a map of Herning.
import { state, save, currentDay, resetAll } from './state.js';
import { ui } from './ui.js';
import { DAYS, LOC_NAMES, BUILT } from './content/days.js';
import { unlockedDays, nextUnlock, formatCountdown, unlockTime, PREVIEW } from './time.js';
import kbhMap from './assets/kbh-map.png';
import herningMap from './assets/herning-map.png';
import dkMap from './assets/denmark-map.png';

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

// ---------- the maps ----------
// København is the front page. Hovedbanegården opens the Denmark map (train trips),
// and Snejbjerg on the Denmark map opens the Herning map.
const ROOT_VIEW = 'kbh';
const VIEWS = {
  kbh: {
    title: 'København',
    // Pixel map generated from OpenStreetMap data by tools/make_kbh_map.py
    image: kbhMap,
    credit: '© OpenStreetMap',
    w: 330,
    box: [12.500, 12.615, 55.650, 55.715],
    pins: {
      rigspolitiet: [12.5715, 55.6715], taget: [12.5680, 55.6770], riget: [12.5660, 55.6955],
      norrebro: [12.5375, 55.7006], frb: [12.5315, 55.6795], maagevej: [12.5230, 55.7035], laerkevej: [12.5100, 55.7030],
      campus: [12.5885, 55.6585],
    },
    // places just outside the map, shown as arrows at the edge
    edges: {
      arena: { pos: [0.66, 0.955], dir: 'south', label: 'Royal Arena (metro)' },
      glostrup: { pos: [0.01, 0.80], dir: 'west', label: 'Glostrup (S-tog)' },
    },
    // Hovedbanegården: take the train to the rest of the country
    links: {
      dk: { lonlat: [12.5650, 55.6725], label: 'Hovedbanegården', sub: 'Tog til resten af landet', flip: true },
    },
    labels: [
      ['INDRE BY', 12.5800, 55.6812, 'district'], ['VESTERBRO', 12.5380, 55.6655, 'district'], ['FREDERIKSBERG', 12.5170, 55.6778, 'district'],
      ['NØRREBRO', 12.5520, 55.6945, 'district'], ['ØSTERBRO', 12.5900, 55.7040, 'district'], ['NORDVEST', 12.5200, 55.6982, 'district'],
      ['AMAGERBRO', 12.6030, 55.6600, 'district'],
      ['Søerne', 12.5578, 55.6832, 'place'], ['Fælledparken', 12.5735, 55.7038, 'place'],
      ['Kastellet', 12.5945, 55.6935, 'place'], ['Amager Fælled', 12.5765, 55.6575, 'place'],
    ],
  },

  dk: {
    title: 'Danmark',
    parent: 'kbh',
    // Pixel map generated from OpenStreetMap data by tools/make_denmark_map.py
    image: dkMap,
    credit: '© OpenStreetMap',
    w: 400,
    box: [7.5, 13.35, 54.55, 57.8],
    pins: {
      naestved: [11.76, 55.23], sandby: [11.58, 55.29], kirkehyllinge: [11.93, 55.72], drivein: [12.278, 55.840],
    },
    pinStyle: { sandby: 'left', kirkehyllinge: 'left' }, // label to the left of the dot so neighbours don't collide
    links: {
      kbh: { lonlat: [12.57, 55.68], label: 'København', sub: 'tilbage til byen', down: true, back: true },
      herning: { lonlat: [8.8965, 56.1322], label: 'Snejbjerg', sub: 'ved Herning' },
    },
    labels: [
      ['Skagerrak', 9.3, 57.62, 'small'], ['Nordsøen', 7.95, 56.4, 'small'], ['Kattegat', 11.4, 56.95, 'small'], ['Østersøen', 12.6, 54.72, 'small'],
      ['JYLLAND', 9.25, 56.35], ['FYN', 10.25, 55.32, 'small'], ['SJÆLLAND', 11.40, 55.43, 'small'], ['Sverige', 13.0, 57.45, 'small'], ['Tyskland', 9.0, 54.62, 'small'],
    ],
  },

  herning: {
    title: 'Herning',
    parent: 'dk',
    // Pixel map generated from OpenStreetMap data by tools/make_herning_map.py
    image: herningMap,
    credit: '© OpenStreetMap',
    w: 330,
    box: [8.8673, 9.0438, 56.0839, 56.1823],
    pins: { snejbjerg: [8.8965, 56.1322] },
    labels: [
      ['HERNING', 8.975, 56.1505, 'district'],
      ['Tjørring', 8.928, 56.1735, 'place'], ['Gullestrup', 8.947, 56.1215, 'place'], ['Lind', 8.983, 56.1015, 'place'],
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
const chainOf = (view) => { const c = [view]; while (VIEWS[c[c.length - 1]].parent) c.push(VIEWS[c[c.length - 1]].parent); return c; };
function locsIn(view) {
  const v = VIEWS[view];
  const sub = Object.keys(VIEWS).filter((k) => VIEWS[k].parent === view);
  return [...Object.keys(v.pins), ...Object.keys(v.edges || {}), ...sub.flatMap(locsIn)];
}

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
  if (PREVIEW && BUILT.has(d)) return 'open'; // test build: every built day can be played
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

// A place that opens another map (e.g. Hovedbanegården → Danmark)
function linkHtml(view, l) {
  const days = (l.back ? [] : locsIn(view)).flatMap(daysAt).sort((a, b) => a - b);
  const solvedN = days.filter((d) => state.solved[d]).length;
  const open = days.filter((d) => dayStatus(d) === 'open')
    .map((d) => `<span class="badge open" data-day="${d}">${d}</span>`).join('');
  const cls = ['west', 'up', 'down', 'flip'].filter((k) => l[k]).join(' ');
  const meta = l.back ? l.sub : `${l.sub ? l.sub + ' · ' : ''}${days.length} kapitler · ${solvedN} løst`;
  return `<div class="maplink ${cls}" style="left:${pct(l.pos[0])};top:${pct(l.pos[1])}" data-view="${view}" role="button" tabindex="0" title="Åbn kortet over ${VIEWS[view].title}">
    <div class="ml-dot"></div>
    <div class="ml-body"><div class="ml-name">${l.west ? '◀ ' : ''}${l.label} <span class="ml-arrow">›</span></div>
    <div class="ml-meta">${meta}</div></div>
    ${open ? `<div class="badges">${open}</div>` : ''}</div>`;
}

// Where a location sits on a given map (fractions of the map box), for the red string
function posIn(view, loc) {
  const v = VIEWS[view];
  if (v.pins[loc]) return v.proj(...v.pins[loc]);
  if (v.edges?.[loc]) return v.edges[loc].pos;
  // a place inside a sub-map: point at the link that opens that sub-map
  const chain = chainOf(viewOf(loc)), i = chain.indexOf(view);
  if (i > 0) return v.links?.[chain[i - 1]]?.pos || null;
  return null;
}

export function mapScreen({ onStart, inGame = false, view = ROOT_VIEW }) {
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
    if (e.code === 'Escape' && VIEWS[current].parent) showView(VIEWS[current].parent, true);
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
  } else if (!nx) { // test build: nothing more is scheduled
    status = `<div class="ms-label">Alle byggede kapitler er løst.</div><div class="ms-label">TEST: klik på en dags nummer på kortet for at spille den igen.</div>`;
    button = '<button class="btn ghost" id="go">Besøg sidste sted</button>';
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
      ${PREVIEW ? '<div class="ms-small">TESTVERSION · alle byggede dage er åbne – klik på en dags nummer på kortet for at spille den · <a href="#" id="rst">nulstil fremskridt</a></div>' : ''}
    </div>
    <div class="ms-mapwrap"></div>`;
  document.getElementById('ui').append(o);
  const wrap = o.querySelector('.ms-mapwrap');

  function showView(name, animate) {
    current = name;
    const v = VIEWS[name];
    wrap.innerHTML = `
      <div class="ms-map ${animate ? 'zoom-in' : ''}" data-view="${name}" style="aspect-ratio:${v.w}/${v.MH}">
        <div class="ms-canvas"></div>
        <svg class="ms-string" viewBox="0 0 1000 1000" preserveAspectRatio="none"></svg>
        ${v.labels.map(([t, lo, la, cls]) => { const [x, y] = v.proj(lo, la); return `<div class="ms-sea ${cls || ''}" style="left:${pct(x)};top:${pct(y)}">${t}</div>`; }).join('')}
        ${v.parent
          ? `<button class="btn small ghost ms-back">◀ ${VIEWS[v.parent].title}</button><div class="ms-viewtitle">${v.title}</div>`
          : `<div class="ms-viewtitle">${v.title}</div><div class="ms-hint">Klik på Hovedbanegården for at tage toget ud af byen</div>`}
        ${v.credit ? `<div class="ms-credit">${v.credit}</div>` : ''}
        <div class="ms-pins"></div>
        <div class="ms-tip hidden"></div>
      </div>`;
    let mc;
    if (v.image) { mc = new Image(); mc.src = v.image; mc.alt = ''; } else mc = drawView(v);
    mc.className = 'pix'; wrap.querySelector('.ms-canvas').append(mc);

    const pins = Object.entries(v.pins).map(([loc, ll]) => pinHtml(loc, ...v.proj(...ll), v.pinStyle?.[loc] || ''));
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
    if (back) back.onclick = () => showView(v.parent, true);

    // tooltips + clicking today's badge
    const tip = wrap.querySelector('.ms-tip'), map = wrap.querySelector('.ms-map');
    wrap.querySelectorAll('.badge[data-day]').forEach((b) => {
      const day = +b.dataset.day, st = dayStatus(day);
      const where = LOC_NAMES[DAYS[day].loc];
      const text = st === 'solved' ? `Dag ${day} · ${DAYS[day].title} · løst ✓`
        : PREVIEW && BUILT.has(day) ? `Dag ${day} · ${DAYS[day].title} · TEST: klik for at spille dagen`
        : st === 'open' ? `Dag ${day} · ${DAYS[day].title} · åben nu – klik for at starte`
        : st === 'waiting' ? `Dag ${day} · løs de tidligere kapitler først`
        : `Dag ${day} · ${where} · åbner ${fmtDay(day)} kl. 19:00`;
      b.addEventListener('mouseenter', () => {
        tip.textContent = text; tip.classList.remove('hidden');
        const r = b.getBoundingClientRect(), m = map.getBoundingClientRect();
        tip.style.left = `${r.left - m.left + r.width / 2}px`; tip.style.top = `${r.top - m.top}px`;
      });
      b.addEventListener('mouseleave', () => tip.classList.add('hidden'));
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        if (st === 'solved') { solvedClick(day); return; }
        if (PREVIEW && BUILT.has(day)) { state.testDay = day; save(); start(); return; } // test: play it, keep progress
        if (st === 'open') start();
      });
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

  // Test build only: play a built day from scratch (forgets that day's progress)
  function testPlay(day) {
    delete state.solved[day];
    Object.keys(state.flags).filter((k) => k.startsWith(`d${day}_`)).forEach((k) => delete state.flags[k]);
    state.clues = state.clues.filter((c) => c.day !== day);
    if (state.seenIntro) delete state.seenIntro[day];
    state.testDay = day;
    if (!state.name) state.name = 'Tester';
    save();
    start();
  }
  function finish(cb) { window.removeEventListener('keydown', keyM); o.remove(); cb(); }
  // A solved day: go back to that place (progress kept). The test build can also replay it from scratch.
  function solvedClick(day) {
    if (!PREVIEW) { visit(day); return; }
    const m = ui.modal(`<h2>Dag ${day} · ${DAYS[day].title}</h2>
      <div class="msg">Denne dag er løst. Vil du besøge stedet igen, eller spille dagen forfra?</div>
      <div class="row"><button class="btn ghost replay">Spil forfra (kun test)</button><button class="btn visit">Besøg igen</button></div>`);
    const done = () => { m.close(); if (inGame) ui.busy = true; };
    m.box.querySelector('.visit').onclick = () => { done(); visit(day); };
    m.box.querySelector('.replay').onclick = () => { done(); testPlay(day); };
    m.back.onclick = (e) => { if (e.target === m.back) done(); };
  }
  function visit(day) {
    if (!state.name) state.name = PREVIEW ? 'Tester' : state.name;
    if (!state.name) return start();
    finish(() => onStart(DAYS[day].loc));
  }
  function start() {
    if (n === 0) return;
    if (!state.name) {
      if (!nm) return;
      const v = (nm.value || '').trim();
      if (!v) { nm.focus(); nm.classList.add('bad'); return; }
      state.name = v.charAt(0).toUpperCase() + v.slice(1); save();
    }
    const day = currentDay();
    finish(() => onStart(day <= n && day <= 24 ? DAYS[day].loc : null));
  }
  if (go) go.onclick = start;
  if (nm) nm.addEventListener('keydown', (e) => { if (e.code === 'Enter') start(); });
  if (close) close.onclick = () => finish(() => onStart(undefined));
  const keyM = (e) => {
    // Escape on a city map goes back to Sjælland first
    if (e.code === 'Escape' && VIEWS[current].parent) { showView(VIEWS[current].parent, true); return; }
    if (inGame && (e.code === 'KeyM' || e.code === 'Escape')) finish(() => onStart(undefined));
  };
  window.addEventListener('keydown', keyM);
  return o;
}
