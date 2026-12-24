// All pixel art is generated in code at startup: tiles, characters, markers, effects.
export const TS = 16;

function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const R = (ctx, x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
function speckle(ctx, colors, n, seed) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) R(ctx, Math.floor(r() * 16), Math.floor(r() * 16), 1, 1, colors[Math.floor(r() * colors.length)]);
}

// ---------- tile definitions ----------
const WALLS = {
  brick: { base: '#5b3a33', line: '#462b26', hi: '#6a463e' },
  blue: { base: '#2c4566', line: '#223752', hi: '#38557b' },
  grey: { base: '#5d626d', line: '#4b4f59', hi: '#6c717d' },
  stone: { base: '#9a8c6c', line: '#86795c', hi: '#ab9d7c' }, // Politigården's pale facade
};
const WALL_KEYS = Object.keys(WALLS);

function wall(ctx, w) {
  R(ctx, 0, 0, 16, 16, w.base);
  for (let y = 3; y < 16; y += 4) R(ctx, 0, y, 16, 1, w.line);
  for (let y = 0; y < 16; y += 4) {
    const off = (y / 4) % 2 ? 4 : 0;
    for (let x = off; x < 16; x += 8) R(ctx, x, y, 1, 3, w.line);
  }
  R(ctx, 0, 0, 16, 1, w.hi);
}
function windowOn(ctx, lit) {
  R(ctx, 3, 3, 10, 10, '#1b1d24');
  R(ctx, 4, 4, 8, 8, lit ? '#f2c76b' : '#25324a');
  if (lit) { R(ctx, 4, 4, 8, 2, '#ffe4a1'); }
  else { R(ctx, 5, 5, 2, 1, '#3a4b6a'); }
  R(ctx, 7, 4, 1, 8, '#1b1d24'); R(ctx, 4, 8, 8, 1, '#1b1d24');
  R(ctx, 2, 13, 12, 1, '#8a8f99');
}
function door(ctx) {
  R(ctx, 3, 2, 10, 14, '#1b1d24');
  R(ctx, 4, 3, 8, 13, '#4a2f22');
  R(ctx, 5, 4, 6, 5, '#e8b85a'); R(ctx, 7, 4, 1, 5, '#4a2f22');
  R(ctx, 10, 10, 1, 1, '#d9c27a');
  R(ctx, 2, 0, 12, 2, '#2a2c33');
}


// ---------- outdoor details for the destination maps ----------
function cobble(c) {
  R(c, 0, 0, 16, 16, '#4d4a46');
  const r = rng(31);
  for (let y = 0; y < 16; y += 4) for (let x = (y / 4) % 2 ? -2 : 0; x < 16; x += 4) {
    R(c, x, y, 3, 3, ['#5a5751', '#55524c', '#615d56'][Math.floor(r() * 3)]);
  }
}
const GLYPHS = { P: ['111', '101', '111', '100', '100'], O: ['111', '101', '101', '101', '111'], L: ['100', '100', '100', '100', '111'], I: ['1', '1', '1', '1', '1'], T: ['111', '010', '010', '010', '010'] };
// a 32px wide blue plaque reading POLITI; ox = 0 for the left tile, -16 for the right
function sign(c, ox) {
  wall(c, WALLS.stone);
  R(c, ox + 2, 3, 28, 10, '#1b1d24'); R(c, ox + 3, 4, 26, 8, '#1f3f7a');
  let x = ox + 7;
  for (const ch of 'POLITI') {
    const g = GLYPHS[ch];
    g.forEach((row, yy) => [...row].forEach((b, xx) => { if (b === '1') R(c, x + xx, 5 + yy + 1, 1, 1, '#f1ead2'); }));
    x += g[0].length + 1;
  }
}
// 32x16 car seen from the side/top; ox = 0 or -16
function woodBg(c) { R(c, 0, 0, 16, 16, '#6a4a33'); for (let y = 0; y < 16; y += 4) R(c, 0, y, 16, 1, '#5a3e2a'); R(c, 5, 0, 1, 4, '#5a3e2a'); R(c, 12, 4, 1, 4, '#5a3e2a'); R(c, 3, 8, 1, 4, '#5a3e2a'); R(c, 10, 12, 1, 4, '#5a3e2a'); }
function car(c, ox, police, color = null, onRoad = !police) {
  if (!onRoad) cobble(c); else { R(c, 0, 0, 16, 16, '#2a2e38'); speckle(c, ['#30343f', '#252832', '#3b4558'], 18, 2); }
  const body = police ? '#e9ecef' : color || '#20232b';
  R(c, ox + 2, 13, 28, 2, '#00000055');
  R(c, ox + 2, 6, 28, 7, body); R(c, ox + 7, 2, 17, 5, body);
  R(c, ox + 9, 3, 6, 3, '#1b2a3e'); R(c, ox + 16, 3, 6, 3, '#1b2a3e');
  if (police) {
    for (let i = 0; i < 7; i++) R(c, ox + 3 + i * 4, 8, 2, 2, i % 2 ? '#2a5fd1' : '#d8f032');
    for (let i = 0; i < 7; i++) R(c, ox + 5 + i * 4, 8, 2, 2, i % 2 ? '#d8f032' : '#2a5fd1');
    R(c, ox + 13, 1, 6, 1, '#3d7bff'); R(c, ox + 15, 1, 2, 1, '#ff4040');
  } else if (!color) {
    R(c, ox + 13, 0, 6, 2, '#f2c76b'); R(c, ox + 4, 9, 24, 1, '#f2c76b');
  } else {
    R(c, ox + 2, 6, 28, 1, '#ffffff22');
  }
  R(c, ox + 29, 7, 1, 2, '#ffe7a0'); R(c, ox + 2, 7, 1, 2, '#c0453f');
  R(c, ox + 5, 12, 5, 3, '#111216'); R(c, ox + 22, 12, 5, 3, '#111216');
  R(c, ox + 7, 13, 1, 1, '#777'); R(c, ox + 24, 13, 1, 1, '#777');
}


// ---------- transit + Christmas helpers ----------
// Outdoor Christmas tree, 16x32 drawn over two tiles (oy = 0 top, -16 bottom)
// ✏️ the flat's tree: bare (the ornaments are added one per solved day in content/intro.js)
function xtreeBare(c, oy) {
  const P = (x, y, w, h, col) => R(c, x, y + oy, w, h, col);
  P(3, 30, 10, 2, '#00000055');
  P(7, 26, 2, 5, '#3b2a1e'); P(5, 28, 6, 3, '#8a3340'); P(5, 28, 6, 1, '#a8424f');
  for (let i = 0; i < 6; i++) { const w = 4 + i * 2; P(8 - w / 2, 3 + i * 4, w, 4, i % 2 ? '#1d4a35' : '#16352a'); P(8 - w / 2, 3 + i * 4, w, 1, '#24573f'); }
  P(7, 1, 2, 2, '#16352a');
}
function xtree(c, oy) {
  const P = (x, y, w, h, col) => R(c, x, y + oy, w, h, col);
  P(3, 30, 10, 2, '#00000055');
  P(7, 26, 2, 5, '#3b2a1e'); P(5, 29, 6, 2, '#5a3e2a');
  for (let i = 0; i < 6; i++) { const w = 4 + i * 2; P(8 - w / 2, 3 + i * 4, w, 4, i % 2 ? '#1d4a35' : '#16352a'); P(8 - w / 2, 3 + i * 4, w, 1, '#24573f'); }
  P(7, 0, 2, 3, '#ffd84a'); P(6, 1, 4, 1, '#ffd84a');
  [[6, 6, '#f2c76b'], [10, 9, '#c0453f'], [4, 13, '#5fa3c9'], [11, 15, '#f2c76b'], [7, 17, '#c0453f'], [3, 21, '#f2c76b'], [12, 22, '#5fa3c9'], [8, 23, '#f2c76b'], [6, 11, '#e9e3d0']]
    .forEach(([x, y, col]) => P(x, y, 1, 1, col));
}

// Station wall styles (each metro/train stop picks one, so they look different)
const MWALLS = {
  g: { base: '#3d4048', line: '#33363e', hi: '#4b4f59', stripe: '#c0302a', speck: ['#454952', '#363940'] }, // granite (Cityringen)
  w: { base: '#c9cdd3', line: '#aeb3bb', hi: '#dfe2e6', stripe: '#2a5fd1', speck: ['#bfc4ca'] }, // white tiles
  b: { base: '#2b4f7a', line: '#22416a', hi: '#386292', stripe: '#f2c76b', speck: ['#30588a'] }, // blue tiles
  c: { base: '#6c717d', line: '#5d626d', hi: '#7d838e', stripe: '#c0302a', speck: ['#646975', '#767b86'] }, // raw concrete
  r: { base: '#6a3430', line: '#55282a', hi: '#7a423c', stripe: '#e9e3d0', speck: ['#723a35'] }, // red tiles
  k: { base: '#26303a', line: '#1d252d', hi: '#33404c', stripe: '#7ad17a', speck: ['#2c3844'] }, // dark glass (Ørestad)
};
function mwall(c, s) {
  const w = MWALLS[s];
  R(c, 0, 0, 16, 16, w.base);
  if (s === 'w' || s === 'b' || s === 'r') { for (let y = 0; y < 13; y += 4) R(c, 0, y, 16, 1, w.line); for (let x = 0; x < 16; x += 4) R(c, x, 0, 1, 13, w.line); }
  else if (s === 'c') { R(c, 0, 6, 16, 1, w.line); [[3, 3], [11, 3], [3, 9], [11, 9]].forEach(([x, y]) => R(c, x, y, 1, 1, '#4b4f59')); }
  else if (s === 'k') { R(c, 0, 0, 16, 12, '#1d2a36'); for (let x = 0; x < 16; x += 8) R(c, x, 0, 1, 12, '#3a4b5a'); R(c, 2, 2, 3, 6, '#9fc0ea22'); }
  else { speckle(c, w.speck, 14, 61); R(c, 0, 7, 16, 1, w.line); }
  R(c, 0, 0, 16, 1, w.hi);
  R(c, 0, 10, 16, 1, w.stripe);
  R(c, 0, 13, 16, 3, '#2a2c33'); R(c, 0, 13, 16, 1, '#3a3d46');
}
const MFLOORS = { g: ['#7d828c', '#747983', '#868b95'], d: ['#4b4f59', '#454952', '#53575f'] };
function mfloor(c, f) { const t = MFLOORS[f]; R(c, 0, 0, 16, 16, t[0]); R(c, 0, 0, 16, 1, t[1]); R(c, 0, 0, 1, 16, t[1]); speckle(c, [t[1], t[2]], 12, 62); }
// a framed poster on a station wall: kind = map | podcast | tivoli | concert | savnet | dsb
function poster(c, kind, half = 0) {
  const ox = half ? -16 : 0;
  const P = (x, y, w, h, col) => R(c, ox + x, y, w, h, col);
  if (kind === 'map') {
    P(1, 1, 30, 11, '#1b1d24'); P(2, 2, 28, 9, '#e9e3d0');
    P(4, 6, 24, 1, '#c0302a'); P(16, 3, 1, 7, '#e05a50'); P(7, 3, 1, 3, '#c0302a'); P(7, 3, 9, 1, '#c0302a'); P(22, 6, 1, 4, '#ff8a7a'); P(10, 8, 12, 1, '#a02020');
    [[4, 6], [16, 6], [28, 6], [7, 3], [16, 3], [22, 9], [10, 8]].forEach(([x, y]) => { P(x, y, 1, 1, '#fff'); });
    P(3, 3, 2, 2, '#c0302a');
  } else {
    P(3, 1, 10, 11, '#1b1d24');
    if (kind === 'podcast') { P(4, 2, 8, 9, '#14202e'); P(7, 3, 2, 4, '#c9cdd3'); P(6, 7, 4, 1, '#c9cdd3'); P(7, 8, 2, 1, '#c9cdd3'); P(5, 9, 6, 1, '#f2c76b'); }
    else if (kind === 'tivoli') { P(4, 2, 8, 9, '#1d4a35'); P(5, 3, 6, 1, '#c0453f'); for (let x = 5; x < 11; x += 2) P(x, 5, 1, 1, '#f2c76b'); P(6, 7, 4, 3, '#c0453f'); P(7, 6, 2, 1, '#e9e3d0'); }
    else if (kind === 'concert') { P(4, 2, 8, 9, '#2b3d5c'); P(6, 3, 4, 4, '#5fa3c9'); P(7, 4, 2, 2, '#2b3d5c'); P(5, 8, 6, 1, '#e9e3d0'); P(5, 10, 4, 1, '#f2c76b'); }
    else if (kind === 'savnet') { P(4, 2, 8, 9, '#f1ede2'); P(5, 3, 6, 1, '#c0302a'); P(6, 5, 4, 4, '#8a7a6a'); P(7, 5, 2, 2, '#f0c6a0'); P(6, 5, 4, 1, '#4a2a18'); P(5, 10, 6, 1, '#555'); }
    else if (kind === 'dsb') { P(4, 2, 8, 9, '#c0302a'); P(5, 4, 6, 2, '#fff'); P(5, 7, 6, 1, '#fff'); P(5, 9, 3, 1, '#fff'); }
  }
}
function track(c) { R(c, 0, 0, 16, 16, '#16171c'); for (let x = 1; x < 16; x += 4) R(c, x, 2, 2, 12, '#2a2622'); R(c, 0, 4, 16, 1, '#8c919c'); R(c, 0, 11, 16, 1, '#8c919c'); R(c, 0, 5, 16, 1, '#3a3d46'); R(c, 0, 12, 16, 1, '#3a3d46'); }
function gravel(c) { R(c, 0, 0, 16, 16, '#3a3530'); speckle(c, ['#4a443d', '#2e2a26', '#57504a'], 30, 63); for (let x = 1; x < 16; x += 4) R(c, x, 2, 2, 12, '#4a3a2a'); R(c, 0, 4, 16, 1, '#9aa0aa'); R(c, 0, 11, 16, 1, '#9aa0aa'); }
function platform(c) { R(c, 0, 0, 16, 16, '#5a5e66'); speckle(c, ['#62666e', '#52565e', '#6a6e76'], 16, 64); R(c, 0, 0, 16, 1, '#4e5259'); }
function hallFloor(c) { R(c, 0, 0, 16, 16, '#8d8475'); R(c, 0, 0, 8, 8, '#7d7466'); R(c, 8, 8, 8, 8, '#7d7466'); R(c, 0, 0, 16, 1, '#6e6659'); }

function transitTiles() {
  const out = [];
  for (const s of Object.keys(MWALLS)) {
    out.push([`MW_${s}`, (c) => mwall(c, s)]);
    out.push([`MMAPL_${s}`, (c) => { mwall(c, s); poster(c, 'map', 0); }]);
    out.push([`MMAPR_${s}`, (c) => { mwall(c, s); poster(c, 'map', 1); }]);
    for (const k of ['podcast', 'tivoli', 'concert', 'savnet']) out.push([`MAD_${k}_${s}`, (c) => { mwall(c, s); poster(c, k); }]);
    // exit tunnel up to the street, with a green UDGANG sign
    out.push([`MOPEN_${s}`, (c) => { mwall(c, s); R(c, 1, 2, 14, 14, '#0b0c10'); R(c, 2, 3, 12, 13, '#14161c'); R(c, 1, 2, 14, 1, '#9aa0aa');
      R(c, 4, 4, 8, 3, '#2f7a4a'); R(c, 5, 5, 6, 1, '#d8f0d8'); for (let y = 8; y < 16; y += 2) R(c, 3, y, 10, 1, '#2a2d36'); }]);
    out.push([`MSIGN_${s}`, (c) => { mwall(c, s); R(c, 0, 3, 16, 9, '#1b1d24'); R(c, 0, 4, 16, 7, '#2a2c33'); }]); // blank plate, the name is drawn over it
  }
  for (const f of Object.keys(MFLOORS)) {
    out.push([`MF_${f}`, (c) => mfloor(c, f)]);
    out.push([`MEDGE_${f}`, (c) => { mfloor(c, f); R(c, 0, 9, 16, 5, '#d9b23a'); for (let x = 1; x < 16; x += 3) { R(c, x, 10, 1, 1, '#a8852a'); R(c, x + 1, 12, 1, 1, '#a8852a'); } }]);
    out.push([`MPIL_${f}`, (c) => { mfloor(c, f); R(c, 3, 13, 11, 2, '#00000055'); R(c, 4, 2, 8, 12, '#5d626d'); R(c, 3, 4, 10, 8, '#5d626d'); R(c, 5, 2, 3, 12, '#7d838e'); R(c, 4, 4, 1, 8, '#7d838e'); R(c, 11, 4, 1, 8, '#454952'); }]);
    out.push([`MBENCH_${f}`, (c) => { mfloor(c, f); R(c, 1, 12, 14, 2, '#00000044'); R(c, 1, 6, 14, 5, '#8d6542'); R(c, 1, 6, 14, 1, '#a07650'); for (let x = 3; x < 15; x += 3) R(c, x, 7, 1, 4, '#7a5536'); R(c, 2, 11, 2, 3, '#33363e'); R(c, 12, 11, 2, 3, '#33363e'); }]);
    out.push([`MCHK_${f}`, (c) => { mfloor(c, f); R(c, 5, 13, 6, 2, '#00000055'); R(c, 6, 3, 4, 11, '#33363e'); R(c, 6, 3, 4, 2, '#2a5fd1'); R(c, 7, 6, 2, 2, '#7ad17a'); R(c, 7, 9, 2, 1, '#9aa0aa'); }]);
    out.push([`MBIN_${f}`, (c) => { mfloor(c, f); R(c, 5, 13, 6, 2, '#00000055'); R(c, 5, 5, 6, 9, '#7d838e'); R(c, 5, 5, 6, 1, '#9aa0aa'); R(c, 6, 7, 4, 1, '#454952'); }]);
    out.push([`MESC_${f}`, (c) => { mfloor(c, f); R(c, 1, 0, 14, 16, '#2c2f38'); R(c, 1, 0, 1, 16, '#9aa0aa'); R(c, 14, 0, 1, 16, '#9aa0aa');
      for (let y = 1; y < 16; y += 3) R(c, 3, y, 10, 1, '#4b4f59'); R(c, 7, 4, 2, 1, '#e9e3d0'); R(c, 6, 5, 4, 1, '#e9e3d0'); R(c, 7, 10, 2, 1, '#e9e3d0'); R(c, 6, 11, 4, 1, '#e9e3d0'); }]);
  }
  // platform screen doors (solid glass between the platform and the track)
  out.push(['MGLASS', (c) => { track(c); R(c, 0, 0, 16, 4, '#5a5e66'); R(c, 0, 4, 16, 5, '#9fc0ea44'); R(c, 0, 4, 16, 1, '#c9cdd3'); R(c, 0, 8, 16, 1, '#7d838e'); R(c, 0, 4, 1, 5, '#9aa0aa'); R(c, 3, 5, 3, 1, '#ffffff55'); }]);
  out.push(['MGLASS_D', (c) => { track(c); R(c, 0, 0, 16, 4, '#5a5e66'); R(c, 0, 4, 16, 5, '#9fc0ea55'); R(c, 0, 4, 16, 1, '#c9cdd3'); R(c, 0, 8, 16, 1, '#7d838e'); R(c, 7, 4, 2, 5, '#c0302a'); R(c, 2, 5, 3, 1, '#ffffff55'); }]);
  out.push(['MTRACK', (c) => track(c)]);
  out.push(['MCEIL', (c) => { R(c, 0, 0, 16, 16, '#15171c'); R(c, 0, 15, 16, 1, '#2c2f38'); R(c, 0, 6, 16, 2, '#e9e3d033'); R(c, 0, 6, 16, 1, '#e9e3d055'); }]);
  // street entrance down to the metro (walkable – walking onto it takes you down)
  const down = (c) => { R(c, 1, 0, 14, 16, '#1b1d24'); for (let y = 1; y < 16; y += 3) { R(c, 2, y, 12, 2, '#4b4f59'); R(c, 2, y + 2, 12, 1, '#2a2c33'); } R(c, 0, 0, 2, 16, '#9aa0aa'); R(c, 14, 0, 2, 16, '#9aa0aa'); R(c, 1, 0, 14, 1, '#c9cdd3'); };
  out.push(['MDOWN', (c) => { R(c, 0, 0, 16, 16, '#545a68'); down(c); }]);
  out.push(['MDOWN_C', (c) => { cobble(c); down(c); }]);
  out.push(['MDOWN_H', (c) => { hallFloor(c); down(c); }]);
  // a street signpost pointing left (walking routes from the stations)
  out.push(['SIGNPOST_L', (c) => { R(c, 0, 0, 16, 16, '#545a68'); R(c, 0, 0, 16, 1, '#474c58'); R(c, 0, 8, 16, 1, '#474c58'); R(c, 7, 5, 2, 10, '#1e2128'); R(c, 6, 14, 4, 2, '#1e2128');
    R(c, 3, 1, 11, 4, '#e9e3d0'); R(c, 2, 2, 1, 2, '#e9e3d0'); R(c, 4, 2, 8, 2, '#2a5fd1'); R(c, 3, 3, 1, 1, '#2a5fd1'); R(c, 3, 6, 11, 3, '#e9e3d0'); R(c, 4, 7, 8, 1, '#2a5fd1'); R(c, 2, 7, 1, 1, '#e9e3d0'); }]);
  // train stations
  out.push(['TPLAT', (c) => platform(c)]);
  out.push(['TEDGE', (c) => { platform(c); R(c, 0, 11, 16, 2, '#e9e3d0'); R(c, 0, 13, 16, 3, '#3a3d46'); }]);
  out.push(['TRAIL', (c) => gravel(c)]);
  out.push(['TBOARD', (c) => { platform(c); R(c, 4, 14, 8, 2, '#00000055'); R(c, 7, 9, 2, 6, '#33363e'); R(c, 1, 1, 14, 9, '#1b1d24'); R(c, 2, 2, 12, 7, '#0b1220');
    R(c, 3, 3, 4, 1, '#f2c76b'); R(c, 8, 3, 5, 1, '#f2c76b'); R(c, 3, 5, 3, 1, '#f2c76b'); R(c, 8, 5, 4, 1, '#f2c76b'); R(c, 3, 7, 5, 1, '#f2c76b'); R(c, 9, 7, 3, 1, '#c0453f'); }]);
  out.push(['TSHELTER', (c) => { platform(c); R(c, 0, 13, 16, 2, '#00000044'); R(c, 0, 0, 16, 3, '#2a2c33'); R(c, 0, 3, 16, 9, '#9fc0ea33'); R(c, 0, 3, 1, 9, '#7d838e'); R(c, 15, 3, 1, 9, '#7d838e'); R(c, 2, 8, 12, 3, '#7a5536'); }]);
  out.push(['TBENCH', (c) => { platform(c); R(c, 1, 12, 14, 2, '#00000044'); R(c, 1, 6, 14, 5, '#2a5fd1'); R(c, 1, 6, 14, 1, '#4a7ad9'); R(c, 2, 11, 2, 3, '#33363e'); R(c, 12, 11, 2, 3, '#33363e'); }]);
  out.push(['TLAMP', (c) => { platform(c); R(c, 7, 4, 2, 11, '#1e2128'); R(c, 6, 14, 4, 2, '#1e2128'); R(c, 5, 1, 6, 3, '#1e2128'); R(c, 6, 2, 4, 2, '#ffe7a0'); }]);
  out.push(['TPOSTER', (c) => { platform(c); R(c, 7, 12, 2, 4, '#1e2128'); poster(c, 'dsb'); }]);
  out.push(['TSAVNET', (c) => { platform(c); R(c, 7, 12, 2, 4, '#1e2128'); poster(c, 'savnet'); }]);
  // Hovedbanegården hall
  out.push(['HALLF', (c) => hallFloor(c)]);
  out.push(['HALLW', (c) => { R(c, 0, 0, 16, 16, '#7a4a33'); for (let y = 3; y < 13; y += 4) R(c, 0, y, 16, 1, '#5e3826'); R(c, 0, 0, 16, 2, '#5a3e2a'); R(c, 0, 13, 16, 3, '#3a2a1e'); R(c, 4, 4, 8, 8, '#2a2c33'); R(c, 5, 5, 6, 6, '#3a4b6a'); R(c, 7, 4, 2, 8, '#2a2c33'); R(c, 5, 4, 6, 1, '#8d6542'); }]);
  out.push(['HALLW2', (c) => { R(c, 0, 0, 16, 16, '#7a4a33'); for (let y = 3; y < 13; y += 4) R(c, 0, y, 16, 1, '#5e3826'); R(c, 0, 0, 16, 2, '#5a3e2a'); R(c, 0, 13, 16, 3, '#3a2a1e'); }]);
  for (const [k, ox] of [['L', 0], ['M', -16], ['R', -32]]) out.push([`BIGBOARD_${k}`, (c) => {
    R(c, 0, 0, 16, 16, '#7a4a33'); R(c, 0, 13, 16, 3, '#3a2a1e');
    const P = (x, y, w, h, col) => R(c, ox + x, y, w, h, col);
    P(1, 1, 46, 12, '#1b1d24'); P(2, 2, 44, 10, '#0b1220');
    P(3, 3, 10, 1, '#e9e3d0'); P(30, 3, 12, 1, '#e9e3d0');
    for (let y = 5; y < 12; y += 2) { P(3, y, 4, 1, '#f2c76b'); P(9, y, 14 + ((y * 7) % 9), 1, '#f2c76b'); P(36, y, 3, 1, '#f2c76b'); P(41, y, 3, 1, y === 7 ? '#c0453f' : '#7ad17a'); }
  }]);
  out.push(['HBENCH', (c) => { hallFloor(c); R(c, 1, 12, 14, 2, '#00000044'); R(c, 1, 5, 14, 2, '#5a3e2a'); R(c, 1, 8, 14, 3, '#7a5536'); R(c, 1, 8, 14, 1, '#8d6542'); R(c, 2, 11, 1, 3, '#2b2e36'); R(c, 13, 11, 1, 3, '#2b2e36'); }]);
  out.push(['HXT', (c) => { hallFloor(c); xtree(c, 0); }]);
  out.push(['HXB', (c) => { hallFloor(c); xtree(c, -16); }]);
  out.push(['H7_L', (c) => { R(c, 0, 0, 16, 16, '#e9e3d0'); R(c, 0, 0, 16, 4, '#2f7a4a'); R(c, 0, 4, 16, 2, '#c0302a'); R(c, 0, 6, 16, 1, '#e08a2a'); R(c, 2, 8, 12, 6, '#ffe7a0'); R(c, 3, 9, 3, 4, '#c0453f'); R(c, 8, 10, 4, 3, '#5fa3c9'); R(c, 0, 14, 16, 2, '#00000044'); }]);
  out.push(['H7_R', (c) => { R(c, 0, 0, 16, 16, '#e9e3d0'); R(c, 0, 0, 16, 4, '#2f7a4a'); R(c, 0, 4, 16, 2, '#c0302a'); R(c, 0, 6, 16, 1, '#e08a2a'); R(c, 2, 8, 6, 8, '#3a2a1e'); R(c, 3, 9, 4, 4, '#ffe7a066'); R(c, 10, 8, 4, 5, '#7ad17a'); R(c, 0, 14, 16, 2, '#00000044'); }]);
  return out;
}

// Names of the transit tiles you can't walk through
export const TRANSIT_SOLID = [
  ...Object.keys(MWALLS).flatMap((s) => [`MW_${s}`, `MMAPL_${s}`, `MMAPR_${s}`, `MOPEN_${s}`, `MSIGN_${s}`, ...['podcast', 'tivoli', 'concert', 'savnet'].map((k) => `MAD_${k}_${s}`)]),
  ...Object.keys(MFLOORS).flatMap((f) => [`MPIL_${f}`, `MBENCH_${f}`, `MCHK_${f}`, `MBIN_${f}`]),
  'MGLASS', 'MGLASS_D', 'MTRACK', 'MCEIL', 'SIGNPOST_L', 'TRAIL', 'TBOARD', 'TSHELTER', 'TBENCH', 'TLAMP', 'TPOSTER', 'TSAVNET',
  'HALLW', 'HALLW2', 'BIGBOARD_L', 'BIGBOARD_M', 'BIGBOARD_R', 'HBENCH', 'HXT', 'HXB', 'H7_L', 'H7_R',
  'XTREE_T', 'XTREE_B', 'XTREE_IN', 'CASEBOARD', 'ADVENT',
];

// ---------- a tiny pixel font for station signs (caps, Danish letters) ----------
const FONT = {
  A: ['010', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], C: ['011', '100', '100', '100', '011'], D: ['110', '101', '101', '101', '110'],
  E: ['111', '100', '110', '100', '111'], F: ['111', '100', '110', '100', '100'], G: ['011', '100', '101', '101', '011'], H: ['101', '101', '111', '101', '101'],
  I: ['111', '010', '010', '010', '111'], J: ['001', '001', '001', '101', '010'], K: ['101', '101', '110', '101', '101'], L: ['100', '100', '100', '100', '111'],
  M: ['10001', '11011', '10101', '10001', '10001'], N: ['1001', '1101', '1011', '1001', '1001'], O: ['010', '101', '101', '101', '010'], P: ['110', '101', '110', '100', '100'],
  Q: ['010', '101', '101', '110', '011'], R: ['110', '101', '110', '101', '101'], S: ['011', '100', '010', '001', '110'], T: ['111', '010', '010', '010', '010'],
  U: ['101', '101', '101', '101', '111'], V: ['101', '101', '101', '101', '010'], W: ['10001', '10001', '10101', '11011', '10001'], X: ['101', '101', '010', '101', '101'],
  Y: ['101', '101', '010', '010', '010'], Z: ['111', '001', '010', '100', '111'], Æ: ['01111', '10100', '11110', '10100', '10111'], Ø: ['0111', '1011', '1101', '1101', '1110'],
  Å: ['010', '000', '010', '101', '111', '101', '101'], '.': ['0', '0', '0', '0', '1'], ' ': ['00', '00', '00', '00', '00'], '-': ['000', '000', '111', '000', '000'],
  // digits (day 17: the plaque on building 22)
  0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['110', '001', '010', '100', '111'], 3: ['110', '001', '010', '001', '110'],
  4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '110', '001', '110'], 6: ['011', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'],
  8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '110'],
};
export function textWidth(t) { return [...t].reduce((w, ch) => w + (FONT[ch] || FONT[' '])[0].length + 1, -1); }
export function drawText(ctx, t, x, y, col) {
  for (const ch of t) {
    const g = FONT[ch] || FONT[' '], dy = g.length > 5 ? -2 : 0;
    g.forEach((row, yy) => [...row].forEach((b, xx) => { if (b === '1') R(ctx, x + xx, y + yy + dy, 1, 1, col); }));
    x += g[0].length + 1;
  }
}
// A station name plate (texture), e.g. "NØRREBRO". kind: metro | train
export function signTexture(scene, text, kind = 'metro') {
  const key = `sign:${kind}:${text}`;
  if (scene.textures.exists(key)) return key;
  const tw = textWidth(text), logo = 10, w = tw + logo + 8, h = 11;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  R(g, 0, 0, w, h, '#0b0c10'); R(g, 1, 1, w - 2, h - 2, kind === 'metro' ? '#1d1f26' : '#16305a');
  if (kind === 'metro') { // the red metro "M"
    R(g, 2, 2, 7, 7, '#c0302a'); drawText(g, 'M', 3, 3, '#fff');
  } else { // a red/white train logo
    R(g, 2, 2, 7, 7, '#c0302a'); R(g, 3, 4, 5, 2, '#fff'); R(g, 4, 7, 1, 1, '#fff'); R(g, 6, 7, 1, 1, '#fff');
  }
  drawText(g, text, logo + 3, 3, '#f1ead2');
  scene.textures.addCanvas(key, c);
  return key;
}
// Trains that roll past on the tracks
export function trainTextures(scene) {
  const mk = (key, w, h, fn) => { if (scene.textures.exists(key)) return; const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); scene.textures.addCanvas(key, c); };
  mk('train_metro', 96, 12, (g) => { // Copenhagen metro: three silver cars, red stripe, big windows
    for (let i = 0; i < 3; i++) { const x = i * 32; R(g, x + 1, 1, 30, 10, '#b9bec6'); R(g, x + 1, 1, 30, 1, '#dfe2e6'); R(g, x + 3, 3, 26, 4, '#1b2a3e'); for (let k = 0; k < 4; k++) R(g, x + 9 + k * 6, 3, 1, 4, '#9aa0aa'); R(g, x + 1, 8, 30, 1, '#c0302a'); R(g, x + 1, 10, 30, 1, '#5d626d'); }
    R(g, 0, 2, 2, 8, '#dfe2e6'); R(g, 94, 2, 2, 8, '#dfe2e6'); R(g, 0, 4, 1, 2, '#ffe7a0'); R(g, 95, 4, 1, 2, '#c0453f');
  });
  mk('train_dsb', 128, 14, (g) => { // a red/white Danish regional train (IC3-ish)
    for (let i = 0; i < 2; i++) { const x = i * 64; R(g, x + 2, 1, 60, 12, '#e9ecef'); R(g, x + 2, 1, 60, 1, '#ffffff'); R(g, x + 2, 8, 60, 4, '#c0302a'); R(g, x + 6, 3, 52, 4, '#1b2a3e'); for (let k = 0; k < 7; k++) R(g, x + 12 + k * 7, 3, 1, 4, '#9aa0aa'); R(g, x + 2, 12, 60, 1, '#33363e'); }
    R(g, 0, 3, 3, 9, '#1b1d24'); R(g, 125, 3, 3, 9, '#1b1d24'); R(g, 0, 9, 1, 2, '#ffe7a0'); R(g, 127, 9, 1, 2, '#c0453f');
  });
}

// arena seating: two rows of heads per tile (colourful jackets), two variants so it doesn't look tiled
function seats(c, v) {
  R(c, 0, 0, 16, 16, '#241c2e'); R(c, 0, 7, 16, 1, '#17121f'); R(c, 0, 15, 16, 1, '#17121f');
  const cols = ['#c0453f', '#5fa3c9', '#f2c76b', '#e9ecef', '#7a4a9a', '#3f8a4a', '#e78ab0', '#2b3d5c'];
  const hair = ['#2a1a10', '#e0c070', '#141414', '#8a5a32', '#a8462a'];
  for (let row = 0; row < 2; row++) for (let i = 0; i < 4; i++) {
    const k = (i * 3 + row * 5 + v * 7) % 8, x = 1 + i * 4 + ((row + v) % 2), y = row * 8;
    R(c, x, y + 4, 3, 3, cols[k]); R(c, x, y + 1, 3, 3, hair[(k + v) % 5]); if ((i + row + v) % 3 === 0) R(c, x + 1, y, 1, 1, '#f0c6a0');
  }
}

const TILE_DEFS = [
  ['GRASS', (c) => { R(c, 0, 0, 16, 16, '#1d3a2d'); speckle(c, ['#244636', '#173126', '#2a5040'], 22, 1); }],
  ['ROAD', (c) => { R(c, 0, 0, 16, 16, '#2a2e38'); speckle(c, ['#30343f', '#252832', '#3b4558'], 18, 2); }],
  ['ROAD_H', (c) => { R(c, 0, 0, 16, 16, '#2a2e38'); speckle(c, ['#30343f', '#3b4558'], 14, 3); R(c, 2, 7, 10, 2, '#8c8247'); }],
  ['ROAD_V', (c) => { R(c, 0, 0, 16, 16, '#2a2e38'); speckle(c, ['#30343f', '#3b4558'], 14, 4); R(c, 7, 2, 2, 10, '#8c8247'); }],
  ['SIDEWALK', (c) => { R(c, 0, 0, 16, 16, '#545a68'); R(c, 0, 0, 16, 1, '#474c58'); R(c, 0, 8, 16, 1, '#474c58'); R(c, 0, 0, 1, 8, '#474c58'); R(c, 8, 8, 1, 8, '#474c58'); speckle(c, ['#5e6574', '#4b6080'], 6, 5); }],
  ['WATER', (c) => { R(c, 0, 0, 16, 16, '#122d47'); R(c, 2, 4, 5, 1, '#1e4a6d'); R(c, 9, 10, 5, 1, '#1e4a6d'); R(c, 11, 3, 3, 1, '#2a5f86'); }],
  ['QUAY', (c) => { R(c, 0, 0, 16, 16, '#6a6e78'); R(c, 0, 15, 16, 1, '#3d4048'); R(c, 0, 7, 16, 1, '#5a5e68'); R(c, 5, 0, 1, 7, '#5a5e68'); R(c, 11, 8, 1, 7, '#5a5e68'); }],
  ['TREE', (c) => {
    R(c, 0, 0, 16, 16, '#1d3a2d'); speckle(c, ['#244636', '#173126'], 14, 6);
    R(c, 7, 11, 2, 4, '#3b2a1e');
    R(c, 3, 3, 10, 8, '#16352a'); R(c, 2, 5, 12, 5, '#16352a'); R(c, 5, 1, 6, 2, '#16352a');
    R(c, 4, 3, 5, 3, '#21503b'); R(c, 5, 2, 3, 1, '#2b6249');
  }],
  ['HEDGE', (c) => { R(c, 0, 0, 16, 16, '#1d3a2d'); R(c, 0, 4, 16, 11, '#173a2b'); R(c, 1, 4, 14, 3, '#225440'); speckle(c, ['#2b6249'], 5, 7); }],
  ['ROOF', (c) => { R(c, 0, 0, 16, 16, '#2a2630'); for (let y = 0; y < 16; y += 4) R(c, 0, y, 16, 1, '#221f28'); for (let y = 0; y < 16; y += 4) for (let x = (y / 4) % 2 ? 3 : 7; x < 16; x += 8) R(c, x, y, 1, 4, '#221f28'); speckle(c, ['#34303b'], 6, 8); }],
  ['ROOF_FLAT', (c) => { R(c, 0, 0, 16, 16, '#3a3d46'); R(c, 0, 0, 16, 1, '#454852'); speckle(c, ['#33363e', '#42454f'], 16, 9); }],
  ['LAMP', (c) => {
    R(c, 0, 0, 16, 16, '#545a68'); R(c, 0, 0, 16, 1, '#474c58'); R(c, 0, 8, 16, 1, '#474c58');
    R(c, 7, 4, 2, 11, '#1e2128'); R(c, 6, 14, 4, 2, '#1e2128'); R(c, 5, 1, 6, 3, '#1e2128'); R(c, 6, 2, 4, 2, '#ffe7a0');
  }],
  ...WALL_KEYS.flatMap((k) => [
    [`WALL_${k}`, (c) => wall(c, WALLS[k])],
    [`WINL_${k}`, (c) => { wall(c, WALLS[k]); windowOn(c, true); }],
    [`WIND_${k}`, (c) => { wall(c, WALLS[k]); windowOn(c, false); }],
    [`DOOR_${k}`, (c) => { wall(c, WALLS[k]); door(c); }],
  ]),
  ['COBBLE', (c) => cobble(c)],
  ['STEPS', (c) => { R(c, 0, 0, 16, 16, '#7d7465'); for (let y = 3; y < 16; y += 5) { R(c, 0, y, 16, 1, '#5e574b'); R(c, 0, y + 1, 16, 1, '#8c8373'); } }],
  ['ENTRANCE_L', (c) => { R(c, 0, 0, 16, 16, '#9a8c6c'); R(c, 3, 0, 13, 16, '#1b1d24'); R(c, 4, 2, 12, 14, '#3a2a1e'); R(c, 6, 3, 10, 5, '#e8b85a'); R(c, 14, 9, 1, 2, '#d9c27a'); R(c, 0, 0, 3, 16, '#ab9d7c'); }],
  ['ENTRANCE_R', (c) => { R(c, 0, 0, 16, 16, '#9a8c6c'); R(c, 0, 0, 13, 16, '#1b1d24'); R(c, 0, 2, 12, 14, '#3a2a1e'); R(c, 0, 3, 10, 5, '#e8b85a'); R(c, 1, 9, 1, 2, '#d9c27a'); R(c, 13, 0, 3, 16, '#ab9d7c'); R(c, 0, 2, 1, 14, '#1b1d24'); }],
  ['SIGN_L', (c) => sign(c, 0)],
  ['SIGN_R', (c) => sign(c, -16)],
  ['BOLLARD', (c) => { cobble(c); R(c, 5, 13, 6, 2, '#00000055'); R(c, 6, 5, 4, 9, '#2b2e36'); R(c, 6, 4, 4, 2, '#8c919c'); R(c, 6, 8, 4, 1, '#d8c45a'); }],
  ['CAR_L', (c) => car(c, 0, true)],
  ['CAR_R', (c) => car(c, -16, true)],
  ['TAXI_L', (c) => car(c, 0, false)],
  ['TAXI_R', (c) => car(c, -16, false)],
  ['BIKERACK', (c) => { cobble(c); R(c, 1, 13, 14, 1, '#2b2e36'); R(c, 2, 7, 1, 7, '#8c919c'); R(c, 13, 7, 1, 7, '#8c919c'); R(c, 2, 7, 12, 1, '#8c919c'); R(c, 3, 10, 4, 4, '#1b1d24'); R(c, 9, 10, 4, 4, '#1b1d24'); R(c, 4, 11, 2, 2, '#4d4a46'); R(c, 10, 11, 2, 2, '#4d4a46'); R(c, 5, 9, 6, 1, '#7a4a6a'); R(c, 8, 7, 2, 2, '#7a4a6a'); }],
  ['BENCH', (c) => { cobble(c); R(c, 1, 13, 14, 2, '#00000044'); R(c, 1, 5, 14, 2, '#6a4a33'); R(c, 1, 8, 14, 3, '#7a5536'); R(c, 1, 8, 14, 1, '#8d6542'); R(c, 2, 11, 1, 3, '#2b2e36'); R(c, 13, 11, 1, 3, '#2b2e36'); }],
  ['LAMP_C', (c) => { cobble(c); R(c, 7, 4, 2, 11, '#1e2128'); R(c, 6, 14, 4, 2, '#1e2128'); R(c, 5, 1, 6, 3, '#1e2128'); R(c, 6, 2, 4, 2, '#ffe7a0'); }],
  ['RAIL', (c) => { R(c, 0, 0, 16, 16, '#545a68'); R(c, 0, 0, 16, 1, '#474c58'); R(c, 0, 5, 16, 2, '#9aa0aa'); R(c, 0, 10, 16, 1, '#7d838e'); R(c, 1, 5, 2, 10, '#7d838e'); R(c, 13, 5, 2, 10, '#7d838e'); R(c, 0, 15, 16, 1, '#2a2e38'); }],
  ['TREE_C', (c) => {
    cobble(c); R(c, 2, 9, 12, 6, '#3a3630'); R(c, 3, 10, 10, 4, '#1d3a2d');
    R(c, 7, 9, 2, 4, '#3b2a1e');
    R(c, 3, 1, 10, 8, '#16352a'); R(c, 2, 3, 12, 5, '#16352a'); R(c, 4, 1, 5, 3, '#21503b'); R(c, 5, 0, 3, 1, '#2b6249');
  }],
  // interior
  ['FLOOR', (c) => { R(c, 0, 0, 16, 16, '#4b5761'); R(c, 0, 0, 8, 8, '#525f6a'); R(c, 8, 8, 8, 8, '#525f6a'); }],
  ['WOOD', (c) => { R(c, 0, 0, 16, 16, '#6a4a33'); for (let y = 0; y < 16; y += 4) R(c, 0, y, 16, 1, '#5a3e2a'); R(c, 5, 0, 1, 4, '#5a3e2a'); R(c, 12, 4, 1, 4, '#5a3e2a'); R(c, 3, 8, 1, 4, '#5a3e2a'); R(c, 10, 12, 1, 4, '#5a3e2a'); }],
  ['CARPET', (c) => { R(c, 0, 0, 16, 16, '#5a2f3a'); speckle(c, ['#663845', '#4f2833'], 20, 10); }],
  ['IWALL_TOP', (c) => { R(c, 0, 0, 16, 16, '#1f2128'); R(c, 0, 15, 16, 1, '#2c2f38'); }],
  ['IWALL', (c) => { R(c, 0, 0, 16, 16, '#8b8f99'); R(c, 0, 0, 16, 2, '#9ea2ad'); R(c, 0, 13, 16, 3, '#5c606a'); }],
  ['IWINDOW', (c) => {
    R(c, 0, 0, 16, 16, '#8b8f99'); R(c, 0, 13, 16, 3, '#5c606a');
    R(c, 2, 2, 12, 10, '#2a2d36'); R(c, 3, 3, 10, 8, '#16233a');
    R(c, 4, 4, 1, 3, '#4b6b94'); R(c, 8, 5, 1, 3, '#4b6b94'); R(c, 11, 3, 1, 3, '#4b6b94'); R(c, 6, 8, 1, 2, '#4b6b94');
    R(c, 3, 11, 10, 1, '#a6abb5');
  }],
  ['BOARD', (c) => {
    R(c, 0, 0, 16, 16, '#8b8f99'); R(c, 0, 13, 16, 3, '#5c606a');
    R(c, 1, 2, 14, 10, '#5e3d24'); R(c, 2, 3, 12, 8, '#b08453');
    R(c, 3, 4, 4, 3, '#f1ead2'); R(c, 8, 5, 4, 4, '#f6e07a'); R(c, 4, 8, 3, 2, '#e6a3a3');
    R(c, 4, 4, 1, 1, '#c03030'); R(c, 9, 5, 1, 1, '#c03030');
  }],
  ['DESK', (c) => { R(c, 0, 0, 16, 16, '#4b5761'); R(c, 0, 2, 16, 11, '#7a5536'); R(c, 0, 2, 16, 2, '#8d6542'); R(c, 0, 13, 16, 2, '#4f3622'); R(c, 3, 5, 5, 4, '#ece6d6'); R(c, 10, 6, 3, 2, '#c7c2b3'); }],
  ['DESK_PC', (c) => { R(c, 0, 0, 16, 16, '#4b5761'); R(c, 0, 2, 16, 11, '#7a5536'); R(c, 0, 2, 16, 2, '#8d6542'); R(c, 0, 13, 16, 2, '#4f3622'); R(c, 4, 3, 8, 6, '#1b1d24'); R(c, 5, 4, 6, 4, '#5fa3c9'); R(c, 7, 9, 2, 1, '#1b1d24'); R(c, 4, 10, 8, 2, '#33363e'); }],
  ['CABINET', (c) => { R(c, 0, 0, 16, 16, '#4b5761'); R(c, 2, 0, 12, 15, '#5b6470'); R(c, 2, 0, 12, 1, '#6c7684'); R(c, 3, 4, 10, 1, '#444b55'); R(c, 3, 9, 10, 1, '#444b55'); R(c, 7, 2, 2, 1, '#aab'); R(c, 7, 6, 2, 1, '#aab'); R(c, 7, 11, 2, 1, '#aab'); }],
  ['PLANT', (c) => { R(c, 0, 0, 16, 16, '#4b5761'); R(c, 5, 10, 6, 5, '#8a4f2f'); R(c, 4, 3, 8, 7, '#2f6b45'); R(c, 6, 1, 4, 3, '#3c8456'); R(c, 3, 6, 2, 3, '#3c8456'); R(c, 11, 5, 2, 3, '#3c8456'); }],
  ['COFFEE', (c) => { R(c, 0, 0, 16, 16, '#4b5761'); R(c, 3, 1, 10, 14, '#2b2d33'); R(c, 4, 2, 8, 4, '#3d4049'); R(c, 5, 3, 3, 2, '#7ad17a'); R(c, 6, 8, 4, 4, '#1b1d24'); R(c, 7, 10, 2, 2, '#f1ead2'); }],
  ['EXIT', (c) => { R(c, 0, 0, 16, 16, '#4b5761'); R(c, 1, 3, 14, 10, '#3b3030'); R(c, 2, 4, 12, 8, '#5a3a3a'); }],
  ['EXIT_W', (c) => { woodBg(c); R(c, 1, 3, 14, 10, '#3b3030'); R(c, 2, 4, 12, 8, '#5a3a3a'); }],
  // ---------- Mågevej (day 2): street ----------
  ['DOORWAY_brick', (c) => { wall(c, WALLS.brick); door(c); R(c, 12, 2, 2, 2, '#f2c76b'); }], // walk-in door, with a house number plate
  ['PCAR_L', (c) => car(c, 0, true, null, true)], ['PCAR_R', (c) => car(c, -16, true, null, true)],
  ['RCAR_L', (c) => car(c, 0, false, '#8a2f35')], ['RCAR_R', (c) => car(c, -16, false, '#8a2f35')],
  ['BCAR_L', (c) => car(c, 0, false, '#2f4f7a')], ['BCAR_R', (c) => car(c, -16, false, '#2f4f7a')],
  ['GCAR_L', (c) => car(c, 0, false, '#7a7f88')], ['GCAR_R', (c) => car(c, -16, false, '#7a7f88')],
  ['TAPE', (c) => { // police tape across the road
    R(c, 0, 0, 16, 16, '#2a2e38'); speckle(c, ['#30343f', '#252832', '#3b4558'], 18, 2);
    R(c, 7, 2, 2, 13, '#c9cdd3'); R(c, 6, 14, 4, 2, '#1b1d24');
    for (let x = 0; x < 16; x += 4) { R(c, x, 5, 2, 2, '#e9ecef'); R(c, x + 2, 5, 2, 2, '#c0302a'); R(c, x, 9, 2, 2, '#c0302a'); R(c, x + 2, 9, 2, 2, '#e9ecef'); }
  }],
  ['TAPE_S', (c) => { // police tape across the pavement
    R(c, 0, 0, 16, 16, '#545a68'); R(c, 0, 0, 16, 1, '#474c58'); R(c, 0, 8, 16, 1, '#474c58');
    R(c, 7, 2, 2, 13, '#c9cdd3'); R(c, 6, 14, 4, 2, '#1b1d24');
    for (let x = 0; x < 16; x += 4) { R(c, x, 5, 2, 2, '#e9ecef'); R(c, x + 2, 5, 2, 2, '#c0302a'); R(c, x, 9, 2, 2, '#c0302a'); R(c, x + 2, 9, 2, 2, '#e9ecef'); }
  }],
  ['BIN', (c) => { R(c, 0, 0, 16, 16, '#545a68'); R(c, 0, 0, 16, 1, '#474c58'); R(c, 3, 13, 10, 2, '#00000055'); R(c, 3, 4, 10, 10, '#2f5a3b'); R(c, 2, 3, 12, 2, '#3a6a45'); R(c, 4, 6, 1, 7, '#24452f'); R(c, 11, 6, 1, 7, '#24452f'); }],

  // ---------- Mågevej (day 2): Maja's flat ----------
  ['F_SOFA', (c) => { woodBg(c); R(c, 0, 13, 16, 2, '#00000044'); R(c, 0, 3, 16, 5, '#3f5f7a'); R(c, 0, 7, 16, 6, '#4b7090'); R(c, 0, 7, 16, 1, '#5a82a4'); R(c, 7, 8, 1, 4, '#3f5f7a'); }],
  ['F_TV', (c) => { woodBg(c); R(c, 1, 9, 14, 5, '#3a2a1e'); R(c, 1, 9, 14, 1, '#4f3a29'); R(c, 2, 1, 12, 8, '#111216'); R(c, 3, 2, 10, 6, '#1d2a3a'); R(c, 4, 3, 3, 1, '#3a4f6a'); }],
  ['F_SHELF', (c) => { R(c, 0, 0, 16, 16, '#8b8f99'); R(c, 0, 13, 16, 3, '#5c606a'); R(c, 1, 1, 14, 12, '#5a3e2a');
    const cols = ['#c0453f', '#3f6fa8', '#d9a441', '#5f8a63', '#e9e3d0', '#7a4a6a'];
    for (let x = 2, i = 0; x < 14; x += 2, i++) { R(c, x, 2, 2, 4, cols[i % 6]); R(c, x, 7, 2, 5, cols[(i + 3) % 6]); }
    R(c, 1, 6, 14, 1, '#3a2a1e'); }],
  ['F_RUG', (c) => { woodBg(c); R(c, 0, 0, 16, 16, '#7a3f3a'); R(c, 1, 1, 14, 14, '#8f4f45'); R(c, 3, 3, 10, 10, '#7a3f3a'); R(c, 5, 5, 6, 6, '#a8683a'); }],
  ['F_BED_T', (c) => { woodBg(c); R(c, 1, 1, 14, 15, '#4f3622'); R(c, 2, 3, 12, 13, '#e9e3d0'); R(c, 3, 4, 10, 5, '#ffffff'); R(c, 3, 4, 10, 1, '#d9d4c4'); }],
  ['F_BED_B', (c) => { woodBg(c); R(c, 1, 0, 14, 14, '#4f3622'); R(c, 2, 0, 12, 12, '#7a4a6a'); R(c, 2, 0, 12, 2, '#8f5a7e'); R(c, 1, 13, 14, 2, '#00000044'); }],
  ['F_WARDROBE', (c) => { woodBg(c); R(c, 1, 0, 14, 15, '#6a4a33'); R(c, 1, 0, 14, 1, '#7a5536'); R(c, 8, 1, 1, 13, '#4f3622'); R(c, 6, 7, 1, 2, '#d9c27a'); R(c, 10, 7, 1, 2, '#d9c27a'); }],
  ['F_NIGHT', (c) => { woodBg(c); R(c, 3, 7, 10, 7, '#6a4a33'); R(c, 3, 7, 10, 1, '#7a5536'); R(c, 7, 10, 2, 1, '#d9c27a'); R(c, 6, 2, 4, 3, '#f2c76b'); R(c, 7, 5, 2, 2, '#3a2a1e'); }],
  ['F_FRIDGE', (c) => { R(c, 0, 0, 16, 16, '#4b5761'); R(c, 2, 0, 12, 15, '#d9dde3'); R(c, 2, 6, 12, 1, '#a9aeb6'); R(c, 11, 2, 1, 3, '#7a7f88'); R(c, 11, 8, 1, 4, '#7a7f88'); R(c, 4, 9, 3, 3, '#f6e07a'); }],
  ['F_STOVE', (c) => { R(c, 0, 0, 16, 16, '#4b5761'); R(c, 0, 0, 16, 15, '#c9cdd3'); R(c, 0, 0, 16, 1, '#e3e6ea'); R(c, 2, 2, 5, 5, '#2b2d33'); R(c, 9, 2, 5, 5, '#2b2d33'); R(c, 3, 3, 3, 3, '#444851'); R(c, 10, 3, 3, 3, '#444851'); R(c, 2, 10, 12, 4, '#9aa0aa'); }],
  ['F_COUNTER', (c) => { R(c, 0, 0, 16, 16, '#4b5761'); R(c, 0, 0, 16, 15, '#9a7a56'); R(c, 0, 0, 16, 2, '#b08f68'); R(c, 1, 8, 6, 6, '#7d6244'); R(c, 9, 8, 6, 6, '#7d6244'); R(c, 4, 3, 5, 3, '#c9cdd3'); R(c, 11, 3, 2, 3, '#e9e3d0'); }],
  ['F_TABLE', (c) => { R(c, 0, 0, 16, 16, '#4b5761'); R(c, 0, 13, 16, 2, '#00000044'); R(c, 0, 3, 16, 9, '#8d6542'); R(c, 0, 3, 16, 1, '#a07650'); R(c, 1, 12, 2, 3, '#5a3e2a'); R(c, 13, 12, 2, 3, '#5a3e2a'); }],
  ['F_CHAIR', (c) => { R(c, 0, 0, 16, 16, '#4b5761'); R(c, 4, 2, 8, 4, '#5a3e2a'); R(c, 4, 6, 8, 5, '#7a5536'); R(c, 4, 11, 1, 4, '#3a2a1e'); R(c, 11, 11, 1, 4, '#3a2a1e'); }],
  ['F_DART', (c) => { R(c, 0, 0, 16, 16, '#8b8f99'); R(c, 0, 0, 16, 2, '#9ea2ad'); R(c, 0, 13, 16, 3, '#5c606a'); R(c, 2, 1, 12, 12, '#3a2418'); R(c, 3, 2, 10, 10, '#16171c'); R(c, 4, 3, 8, 8, '#efe2bd'); R(c, 4, 3, 8, 1, '#c0302a'); R(c, 4, 10, 8, 1, '#2f8a4a'); R(c, 4, 3, 1, 8, '#2f8a4a'); R(c, 11, 3, 1, 8, '#c0302a'); R(c, 6, 5, 4, 4, '#1b1b1b'); R(c, 7, 6, 2, 2, '#2f8a4a'); R(c, 7, 6, 1, 1, '#c0302a'); R(c, 10, 4, 1, 3, '#c0302a'); R(c, 13, 9, 1, 3, '#3f6b8a'); }],
  ['F_CAL', (c) => { R(c, 0, 0, 16, 16, '#8b8f99'); R(c, 0, 0, 16, 2, '#9ea2ad'); R(c, 0, 13, 16, 3, '#5c606a'); R(c, 3, 2, 10, 10, '#f1ead2'); R(c, 3, 2, 10, 3, '#c0453f');
    for (let y = 6; y < 12; y += 2) for (let x = 4; x < 12; x += 2) R(c, x, y, 1, 1, '#8a8a86'); R(c, 9, 9, 2, 2, '#2a5fd1'); }],
  ['F_COATS', (c) => { woodBg(c); R(c, 2, 1, 12, 2, '#3a2a1e'); R(c, 3, 3, 4, 10, '#2c2c33'); R(c, 8, 3, 5, 9, '#8a3340'); R(c, 4, 13, 3, 2, '#1b1d24'); R(c, 9, 13, 3, 2, '#5a3e2a'); }],
  ['F_DESK', (c) => { woodBg(c); R(c, 0, 2, 16, 11, '#3a2a1e'); R(c, 0, 2, 16, 2, '#4f3a29'); R(c, 0, 13, 16, 2, '#00000044'); R(c, 3, 5, 6, 4, '#1b1d24'); R(c, 4, 6, 4, 2, '#2a2d36'); R(c, 11, 5, 3, 3, '#ece6d6'); R(c, 9, 8, 6, 1, '#111216'); }],
  ['F_PLANT', (c) => { woodBg(c); R(c, 5, 10, 6, 5, '#8a4f2f'); R(c, 4, 3, 8, 7, '#2f6b45'); R(c, 6, 1, 4, 3, '#3c8456'); R(c, 3, 6, 2, 3, '#3c8456'); R(c, 11, 5, 2, 3, '#3c8456'); }],
  ['F_DRESSER', (c) => { woodBg(c); R(c, 1, 3, 14, 12, '#6a4a33'); R(c, 1, 3, 14, 1, '#7a5536'); R(c, 2, 7, 12, 1, '#4f3622'); R(c, 2, 11, 12, 1, '#4f3622'); R(c, 7, 5, 2, 1, '#d9c27a'); R(c, 7, 9, 2, 1, '#d9c27a'); R(c, 4, 0, 3, 3, '#e9e3d0'); }],
  // ---------- H.C. Andersens Boulevard (day 3): street ----------
  ['DOORWAY_stone', (c) => { wall(c, WALLS.stone); door(c); R(c, 12, 2, 2, 2, '#f2c76b'); }],
  ['BUSLANE', (c) => { R(c, 0, 0, 16, 16, '#4a2c2e'); speckle(c, ['#55333a', '#3f2427', '#5e3b40'], 18, 41); R(c, 0, 15, 16, 1, '#e9ecef55'); }],
  ['BUSLANE_TXT', (c) => { R(c, 0, 0, 16, 16, '#4a2c2e'); speckle(c, ['#55333a', '#3f2427'], 12, 42);
    // "BUS" painted on the lane
    [[1, 'B'], [6, 'U'], [11, 'S']].forEach(([x, ch]) => { const g = { B: ['110', '101', '110', '101', '110'], U: ['101', '101', '101', '101', '111'], S: ['111', '100', '111', '001', '111'] }[ch]; g.forEach((row, yy) => [...row].forEach((b, xx) => { if (b === '1') R(c, x + xx, 3 + yy * 2, 1, 2, '#e9e3d0aa'); })); }); }],
  ['PV_L', (c) => { R(c, 0, 0, 16, 16, '#545a68'); R(c, 0, 0, 16, 1, '#474c58'); R(c, 0, 14, 16, 2, '#00000055');
    R(c, 2, 1, 14, 4, '#c0302a'); for (let x = 2; x < 16; x += 4) R(c, x, 1, 2, 4, '#e9ecef'); R(c, 2, 5, 14, 9, '#e9ecef'); R(c, 4, 7, 12, 4, '#f6e07a'); R(c, 5, 8, 3, 2, '#c0453f'); R(c, 4, 13, 3, 3, '#1b1d24'); }],
  ['PV_R', (c) => { R(c, 0, 0, 16, 16, '#545a68'); R(c, 0, 0, 16, 1, '#474c58'); R(c, 0, 14, 16, 2, '#00000055');
    R(c, 0, 1, 14, 4, '#c0302a'); for (let x = 2; x < 14; x += 4) R(c, x, 1, 2, 4, '#e9ecef'); R(c, 0, 5, 14, 9, '#e9ecef'); R(c, 0, 7, 11, 4, '#f6e07a'); R(c, 6, 8, 4, 2, '#d9a441'); R(c, 9, 13, 3, 3, '#1b1d24'); R(c, 14, 6, 2, 1, '#9aa0aa'); }],
  ['METRO', (c) => { R(c, 0, 0, 16, 16, '#545a68'); R(c, 0, 0, 16, 1, '#474c58'); R(c, 0, 8, 16, 1, '#474c58');
    R(c, 7, 8, 2, 7, '#1e2128'); R(c, 5, 14, 6, 2, '#1e2128'); R(c, 3, 0, 10, 9, '#c0302a'); R(c, 4, 1, 8, 7, '#d8423a');
    R(c, 5, 2, 1, 5, '#fff'); R(c, 10, 2, 1, 5, '#fff'); R(c, 6, 3, 1, 1, '#fff'); R(c, 9, 3, 1, 1, '#fff'); R(c, 7, 4, 2, 1, '#fff'); }],

  // ---------- the rooftop (day 3) ----------
  ['DECK', (c) => { R(c, 0, 0, 16, 16, '#4d4339'); for (let x = 0; x < 16; x += 4) R(c, x, 0, 1, 16, '#3d352d'); R(c, 2, 5, 1, 1, '#5a4f43'); R(c, 9, 11, 1, 1, '#5a4f43'); R(c, 13, 2, 1, 1, '#5a4f43'); }],
  ['PUDDLE', (c) => { R(c, 0, 0, 16, 16, '#4d4339'); for (let x = 0; x < 16; x += 4) R(c, x, 0, 1, 16, '#3d352d'); R(c, 3, 5, 10, 6, '#2b3f57'); R(c, 2, 7, 12, 3, '#2b3f57'); R(c, 5, 6, 4, 1, '#5a7aa0'); R(c, 9, 9, 2, 1, '#ffe7a066'); }],
  ['PARAPET', (c) => { R(c, 0, 0, 16, 16, '#0d1626'); R(c, 0, 9, 16, 7, '#5d626d'); R(c, 0, 9, 16, 1, '#7d838e'); R(c, 0, 4, 16, 1, '#9aa0aa'); R(c, 1, 4, 1, 5, '#7d838e'); R(c, 9, 4, 1, 5, '#7d838e');
    R(c, 4, 5, 2, 2, '#ffe7a0'); R(c, 12, 5, 2, 2, '#ffd27a'); R(c, 4, 4, 1, 1, '#222'); R(c, 12, 4, 1, 1, '#222'); }],
  ['PARAPET_V', (c) => { R(c, 0, 0, 16, 16, '#4d4339'); R(c, 4, 0, 8, 16, '#5d626d'); R(c, 4, 0, 1, 16, '#7d838e'); R(c, 11, 0, 1, 16, '#454952'); }],
  ['SKYLINE', (c) => { R(c, 0, 0, 16, 16, '#0d1626'); R(c, 0, 6, 6, 10, '#151d2c'); R(c, 6, 3, 5, 13, '#18202f'); R(c, 11, 8, 5, 8, '#141b28');
    R(c, 2, 8, 1, 1, '#ffe4a1'); R(c, 8, 5, 1, 1, '#ffe4a1'); R(c, 8, 9, 1, 1, '#3a4b6a'); R(c, 13, 10, 1, 1, '#ffe4a1'); R(c, 3, 12, 1, 1, '#3a4b6a'); R(c, 13, 1, 1, 1, '#ffffff88'); }],
  ['SKYLINE_T', (c) => { R(c, 0, 0, 16, 16, '#0d1626'); R(c, 0, 10, 16, 6, '#151d2c'); R(c, 3, 2, 1, 1, '#ffffff66');
    // Tivoli: a coloured string of lights
    for (let x = 0; x < 16; x += 3) R(c, x, 9 + (x % 2), 1, 1, ['#f2c76b', '#c0453f', '#5fa3c9', '#7ad17a'][x % 4]); R(c, 6, 12, 1, 1, '#ffe4a1'); }],
  ['TOWER_T', (c) => { R(c, 0, 0, 16, 16, '#0d1626'); R(c, 7, 0, 2, 5, '#3a3f4a'); R(c, 6, 5, 4, 4, '#4a4f5a'); R(c, 5, 9, 6, 7, '#5a4a40'); R(c, 6, 11, 4, 4, '#e8dca8'); R(c, 8, 12, 1, 2, '#1b1d24'); R(c, 7, 13, 1, 1, '#1b1d24'); }],
  ['TOWER_B', (c) => { R(c, 0, 0, 16, 16, '#0d1626'); R(c, 0, 10, 16, 6, '#151d2c'); R(c, 5, 0, 6, 16, '#5a4a40'); R(c, 5, 0, 1, 16, '#6a5a4e'); R(c, 7, 4, 2, 3, '#ffe4a1'); R(c, 7, 10, 2, 3, '#3a4b6a'); }],
  ['BAR_L', (c) => { R(c, 0, 0, 16, 16, '#4d4339'); R(c, 0, 4, 16, 10, '#2c2c33'); R(c, 0, 4, 16, 2, '#6a4a33'); R(c, 0, 14, 16, 2, '#00000044');
    R(c, 3, 0, 2, 5, '#3f8f5a'); R(c, 7, 1, 2, 4, '#c0453f'); R(c, 11, 0, 2, 5, '#e9e3d0'); R(c, 2, 9, 12, 1, '#f2c76b55'); }],
  ['BAR_R', (c) => { R(c, 0, 0, 16, 16, '#4d4339'); R(c, 0, 4, 16, 10, '#2c2c33'); R(c, 0, 4, 16, 2, '#6a4a33'); R(c, 0, 14, 16, 2, '#00000044');
    R(c, 2, 2, 3, 3, '#9fc0ea88'); R(c, 7, 2, 3, 3, '#9fc0ea88'); R(c, 11, 1, 4, 4, '#c9cdd3'); R(c, 12, 2, 2, 1, '#2a2d36'); R(c, 2, 9, 12, 1, '#f2c76b55'); }],
  ['DJ_L', (c) => { R(c, 0, 0, 16, 16, '#4d4339'); R(c, 0, 4, 16, 10, '#1b1d24'); R(c, 0, 4, 16, 1, '#33363e'); R(c, 0, 14, 16, 2, '#00000044');
    R(c, 2, 5, 7, 7, '#2a2d36'); R(c, 3, 6, 5, 5, '#111216'); R(c, 5, 8, 1, 1, '#c0453f'); R(c, 11, 6, 3, 1, '#7ad17a'); R(c, 11, 8, 3, 1, '#5fa3c9'); R(c, 11, 10, 3, 1, '#f2c76b'); }],
  ['DJ_R', (c) => { R(c, 0, 0, 16, 16, '#4d4339'); R(c, 0, 4, 12, 10, '#1b1d24'); R(c, 0, 4, 12, 1, '#33363e'); R(c, 0, 14, 16, 2, '#00000044');
    R(c, 1, 5, 7, 7, '#2a2d36'); R(c, 2, 6, 5, 5, '#111216'); R(c, 4, 8, 1, 1, '#5fa3c9'); R(c, 9, 6, 2, 3, '#c9cdd3');
    R(c, 12, 1, 4, 13, '#16171c'); R(c, 13, 3, 2, 2, '#444851'); R(c, 13, 8, 2, 4, '#444851'); }],
  ['HEATER', (c) => { R(c, 0, 0, 16, 16, '#4d4339'); for (let x = 0; x < 16; x += 4) R(c, x, 0, 1, 16, '#3d352d'); R(c, 4, 14, 8, 2, '#00000055');
    R(c, 3, 0, 10, 2, '#7d838e'); R(c, 4, 2, 8, 2, '#ff9a4a'); R(c, 5, 3, 6, 1, '#ffd27a'); R(c, 7, 4, 2, 10, '#5d626d'); R(c, 5, 13, 6, 2, '#454952'); }],
  ['BISTRO', (c) => { R(c, 0, 0, 16, 16, '#4d4339'); for (let x = 0; x < 16; x += 4) R(c, x, 0, 1, 16, '#3d352d'); R(c, 4, 13, 8, 2, '#00000055');
    R(c, 2, 4, 12, 5, '#c9cdd3'); R(c, 2, 4, 12, 1, '#e3e6ea'); R(c, 7, 9, 2, 5, '#5d626d'); R(c, 4, 1, 2, 4, '#9fc0ea88'); R(c, 10, 2, 2, 3, '#f6e07a88'); }],
  ['BISTRO_CAKE', (c) => { R(c, 0, 0, 16, 16, '#4d4339'); for (let x = 0; x < 16; x += 4) R(c, x, 0, 1, 16, '#3d352d'); R(c, 4, 13, 8, 2, '#00000055');
    R(c, 2, 4, 12, 5, '#c9cdd3'); R(c, 2, 4, 12, 1, '#e3e6ea'); R(c, 7, 9, 2, 5, '#5d626d'); R(c, 4, 2, 8, 4, '#f1ead2'); R(c, 4, 2, 8, 1, '#e6a3a3'); R(c, 7, 0, 1, 2, '#f2c76b'); }],
  ['RCHAIR', (c) => { R(c, 0, 0, 16, 16, '#4d4339'); for (let x = 0; x < 16; x += 4) R(c, x, 0, 1, 16, '#3d352d'); R(c, 4, 3, 8, 3, '#7d838e'); R(c, 4, 6, 8, 4, '#9aa0aa'); R(c, 4, 10, 1, 4, '#454952'); R(c, 11, 10, 1, 4, '#454952'); R(c, 6, 7, 3, 1, '#5fa3c955'); }],
  ['PLANTER', (c) => { R(c, 0, 0, 16, 16, '#4d4339'); R(c, 2, 9, 12, 6, '#6a4a33'); R(c, 2, 9, 12, 1, '#7a5536'); R(c, 3, 3, 10, 7, '#2f6b45'); R(c, 5, 1, 5, 3, '#3c8456'); R(c, 2, 5, 2, 3, '#3c8456'); }],
  ['SHOUSE', (c) => { R(c, 0, 0, 16, 16, '#6c717d'); R(c, 0, 0, 16, 2, '#3a3d46'); R(c, 0, 14, 16, 2, '#4b4f59'); R(c, 3, 6, 1, 1, '#5d626d'); R(c, 11, 9, 1, 1, '#5d626d'); }],
  ['SHOUSE_BANNER', (c) => { R(c, 0, 0, 16, 16, '#6c717d'); R(c, 0, 0, 16, 2, '#3a3d46'); R(c, 0, 14, 16, 2, '#4b4f59'); R(c, 0, 4, 16, 8, '#c0453f'); R(c, 0, 4, 16, 1, '#d8423a');
    // "48" in pixel digits
    const D = { 4: ['101', '101', '111', '001', '001'], 8: ['111', '101', '111', '101', '111'] };
    [[4, 4], [9, 8]].forEach(([x, d]) => D[d].forEach((row, yy) => [...row].forEach((b, xx) => { if (b === '1') R(c, x + xx, 6 + yy, 1, 1, '#f1ead2'); }))); }],
  ['SDOOR', (c) => { R(c, 0, 0, 16, 16, '#6c717d'); R(c, 0, 0, 16, 2, '#3a3d46'); R(c, 2, 2, 12, 14, '#2c2c33'); R(c, 3, 3, 10, 13, '#3a3f4a'); R(c, 4, 4, 8, 4, '#ffe7a066'); R(c, 11, 9, 1, 2, '#d9c27a'); }],
  // ---------- Nørrebro St. (day 4) ----------
  ['BRIDGE', (c) => { R(c, 0, 0, 16, 16, '#1d222c'); R(c, 0, 2, 16, 3, '#3b4558'); R(c, 0, 11, 16, 3, '#3b4558'); R(c, 0, 5, 16, 6, '#2c3442');
    for (let x = 0; x < 16; x += 4) { R(c, x, 5, 1, 6, '#4b5770'); R(c, x + 1, 6, 1, 1, '#4b5770'); R(c, x + 2, 8, 1, 1, '#4b5770'); }
    R(c, 0, 1, 16, 1, '#8a2f35'); R(c, 0, 14, 16, 2, '#00000066'); }],
  ['PILLAR', (c) => { R(c, 0, 0, 16, 16, '#545a68'); R(c, 0, 8, 16, 1, '#474c58'); R(c, 4, 0, 8, 15, '#3b4558'); R(c, 4, 0, 2, 15, '#4b5770'); R(c, 3, 14, 10, 2, '#2c3442'); R(c, 7, 6, 3, 2, '#c0453f88'); }],
  ['STOG', (c) => { R(c, 0, 0, 16, 16, '#545a68'); R(c, 0, 8, 16, 1, '#474c58'); R(c, 7, 9, 2, 6, '#1e2128'); R(c, 5, 14, 6, 2, '#1e2128');
    R(c, 3, 0, 10, 10, '#c0302a'); R(c, 4, 1, 8, 8, '#e9ecef'); R(c, 5, 2, 6, 6, '#c0302a'); R(c, 6, 3, 4, 1, '#fff'); R(c, 6, 3, 1, 2, '#fff'); R(c, 6, 5, 4, 1, '#fff'); R(c, 9, 5, 1, 2, '#fff'); R(c, 6, 7, 4, 1, '#fff'); }],
  ['KIOSK_L', (c) => { R(c, 0, 0, 16, 16, '#2a5f4a'); R(c, 0, 0, 16, 4, '#d9a441'); R(c, 1, 1, 14, 2, '#1b1d24'); R(c, 2, 1, 2, 2, '#f2c76b'); R(c, 5, 1, 2, 2, '#f2c76b'); R(c, 8, 1, 2, 2, '#f2c76b');
    R(c, 1, 6, 14, 8, '#16233a'); R(c, 2, 7, 12, 6, '#ffe7a0'); R(c, 3, 9, 3, 3, '#c0453f'); R(c, 7, 8, 2, 4, '#5fa3c9'); R(c, 10, 10, 3, 2, '#7ad17a'); }],
  ['KIOSK_R', (c) => { R(c, 0, 0, 16, 16, '#2a5f4a'); R(c, 0, 0, 16, 4, '#d9a441'); R(c, 1, 1, 14, 2, '#1b1d24'); R(c, 11, 1, 2, 2, '#f2c76b');
    R(c, 2, 5, 9, 11, '#3a2a1e'); R(c, 3, 6, 7, 5, '#ffe7a066'); R(c, 8, 11, 1, 2, '#d9c27a'); R(c, 12, 6, 3, 6, '#e9e3d0'); }],
  ['BUSSTOP', (c) => { R(c, 0, 0, 16, 16, '#545a68'); R(c, 0, 8, 16, 1, '#474c58'); R(c, 1, 1, 14, 2, '#1e2128'); R(c, 1, 3, 1, 12, '#1e2128'); R(c, 14, 3, 1, 12, '#1e2128');
    R(c, 2, 3, 12, 8, '#9fc0ea33'); R(c, 3, 4, 5, 6, '#e9e3d0cc'); R(c, 4, 5, 3, 1, '#2a5fd1'); R(c, 2, 12, 12, 2, '#7a5536'); }],
  ['MONWALL', (c) => { R(c, 0, 0, 16, 16, '#8b8f99'); R(c, 0, 13, 16, 3, '#5c606a'); R(c, 1, 1, 14, 11, '#111216');
    R(c, 2, 2, 6, 4, '#1f3a2c'); R(c, 9, 2, 5, 4, '#1d2a3a'); R(c, 2, 7, 6, 4, '#1d2a3a'); R(c, 9, 7, 5, 4, '#2a2d36'); R(c, 3, 3, 2, 1, '#7ad17a'); R(c, 10, 4, 3, 1, '#5fa3c9'); R(c, 4, 9, 1, 1, '#c0453f'); }],

  // ---------- Rigshospitalet (day 5) ----------
  ['HSIGN_L', (c) => { wall(c, WALLS.grey); R(c, 0, 4, 16, 8, '#2a5fd1'); R(c, 0, 4, 16, 1, '#4a7ad9'); R(c, 3, 6, 1, 4, '#fff'); R(c, 6, 6, 1, 4, '#fff'); R(c, 4, 8, 2, 1, '#fff'); R(c, 9, 6, 2, 4, '#e9ecef'); R(c, 12, 6, 2, 4, '#e9ecef'); }],
  ['HSIGN_R', (c) => { wall(c, WALLS.grey); R(c, 0, 4, 16, 8, '#2a5fd1'); R(c, 0, 4, 16, 1, '#4a7ad9'); for (let x = 1; x < 14; x += 3) R(c, x, 7, 2, 2, '#e9ecef'); }],
  ['GLASSDOOR', (c) => { wall(c, WALLS.grey); R(c, 1, 2, 14, 14, '#1b1d24'); R(c, 2, 3, 6, 13, '#9fc0ea55'); R(c, 8, 3, 6, 13, '#9fc0ea55'); R(c, 2, 3, 12, 4, '#ffe7a088'); R(c, 7, 3, 2, 13, '#3a3f4a'); }],
  ['AMB_L', (c) => car(c, 0, false, '#f2d13a')], ['AMB_R', (c) => { car(c, -16, false, '#f2d13a'); R(c, 4, 8, 2, 2, '#2a5fd1'); R(c, 8, 8, 2, 2, '#c0302a'); }],
  ['HFLOOR', (c) => { R(c, 0, 0, 16, 16, '#b9c2c8'); R(c, 0, 0, 16, 1, '#a9b2b8'); R(c, 0, 0, 1, 16, '#a9b2b8'); R(c, 6, 9, 1, 1, '#c9d2d8'); R(c, 12, 4, 1, 1, '#c9d2d8'); }],
  ['HWALL', (c) => { R(c, 0, 0, 16, 16, '#d9dde3'); R(c, 0, 0, 16, 2, '#e9ecef'); R(c, 0, 10, 16, 1, '#5fa3c9'); R(c, 0, 13, 16, 3, '#9aa0aa'); }],
  ['HWINDOW', (c) => { R(c, 0, 0, 16, 16, '#d9dde3'); R(c, 0, 13, 16, 3, '#9aa0aa'); R(c, 2, 2, 12, 9, '#2a2d36'); R(c, 3, 3, 10, 7, '#16233a'); R(c, 5, 5, 1, 1, '#ffe4a1'); R(c, 10, 4, 1, 1, '#ffe4a1'); R(c, 0, 10, 2, 1, '#5fa3c9'); R(c, 14, 10, 2, 1, '#5fa3c9'); }],
  ['CARDREADER', (c) => { R(c, 0, 0, 16, 16, '#d9dde3'); R(c, 0, 13, 16, 3, '#9aa0aa'); R(c, 0, 10, 16, 1, '#5fa3c9'); R(c, 5, 3, 6, 8, '#2c2c33'); R(c, 6, 4, 4, 3, '#1d2a3a'); R(c, 7, 8, 2, 2, '#7ad17a'); }],
  ['HBED_T', (c) => { R(c, 0, 0, 16, 16, '#b9c2c8'); R(c, 1, 1, 14, 15, '#9aa0aa'); R(c, 2, 2, 12, 14, '#f1f3f5'); R(c, 3, 3, 10, 4, '#ffffff'); R(c, 1, 1, 14, 1, '#7d838e'); }],
  ['HBED_B', (c) => { R(c, 0, 0, 16, 16, '#b9c2c8'); R(c, 1, 0, 14, 14, '#9aa0aa'); R(c, 2, 0, 12, 12, '#9fc0ea'); R(c, 2, 0, 12, 2, '#b8d2f0'); R(c, 1, 14, 2, 2, '#444'); R(c, 13, 14, 2, 2, '#444'); }],
  ['CURTAIN', (c) => { R(c, 0, 0, 16, 16, '#b9c2c8'); R(c, 0, 0, 16, 1, '#7d838e'); for (let x = 0; x < 16; x += 4) { R(c, x, 1, 3, 14, '#8fb8a8'); R(c, x + 3, 1, 1, 14, '#6f9888'); } }],
  ['VEND', (c) => { R(c, 0, 0, 16, 16, '#b9c2c8'); R(c, 2, 0, 12, 15, '#c0302a'); R(c, 3, 1, 7, 10, '#16233a'); for (let y = 2; y < 10; y += 3) for (let x = 4; x < 10; x += 2) R(c, x, y, 1, 2, ['#f2c76b', '#7ad17a', '#5fa3c9'][(x + y) % 3]); R(c, 11, 2, 2, 4, '#1b1d24'); R(c, 4, 12, 6, 2, '#1b1d24'); }],
  ['HDESK', (c) => { R(c, 0, 0, 16, 16, '#b9c2c8'); R(c, 0, 2, 16, 11, '#e9ecef'); R(c, 0, 2, 16, 2, '#ffffff'); R(c, 0, 13, 16, 2, '#7d838e'); R(c, 3, 4, 6, 5, '#1b1d24'); R(c, 4, 5, 4, 3, '#5fa3c9'); R(c, 11, 6, 3, 2, '#c9cdd3'); }],

  // ---------- Royal Arena (day 6) ----------
  ['ARENA', (c) => { R(c, 0, 0, 16, 16, '#3a2a1e'); for (let x = 0; x < 16; x += 3) { R(c, x, 0, 2, 16, '#8a6a46'); R(c, x, 0, 1, 16, '#a07e56'); } R(c, 0, (16 * 0.3) | 0, 16, 1, '#00000033'); }],
  ['ARENA_LIT', (c) => { R(c, 0, 0, 16, 16, '#ffe7a0'); for (let x = 0; x < 16; x += 3) { R(c, x, 0, 2, 16, '#8a6a46'); R(c, x, 0, 1, 16, '#a07e56'); } }],
  ['ARENA_DOOR', (c) => { R(c, 0, 0, 16, 16, '#1b1d24'); R(c, 1, 1, 14, 15, '#ffe7a0aa'); R(c, 7, 1, 2, 15, '#3a3f4a'); R(c, 1, 1, 14, 1, '#3a3f4a'); }],
  ['POSTER', (c) => { R(c, 0, 0, 16, 16, '#545a68'); R(c, 0, 8, 16, 1, '#474c58'); R(c, 7, 12, 2, 4, '#1e2128'); R(c, 2, 0, 12, 13, '#1b1d24'); R(c, 3, 1, 10, 11, '#2b3d5c');
    R(c, 5, 3, 6, 6, '#f2c76b'); R(c, 6, 4, 4, 4, '#c0453f'); R(c, 4, 10, 8, 1, '#e9e3d0'); }],
  ['GARDEROBE', (c) => { R(c, 0, 0, 16, 16, '#5a2f3a'); R(c, 0, 6, 16, 9, '#3a2a1e'); R(c, 0, 6, 16, 2, '#6a4a33'); R(c, 0, 0, 16, 1, '#2c2c33');
    [[1, '#2c2c33'], [4, '#3f6b45'], [7, '#8a3340'], [10, '#2b3d5c'], [13, '#a8763e']].forEach(([x, col]) => R(c, x, 1, 2, 5, col)); R(c, 6, 10, 4, 2, '#e9e3d0'); }],
  ['MERCH', (c) => { R(c, 0, 0, 16, 16, '#5a2f3a'); R(c, 0, 5, 16, 9, '#1b1d24'); R(c, 0, 5, 16, 1, '#33363e'); R(c, 2, 0, 5, 6, '#e9ecef'); R(c, 3, 2, 3, 2, '#c0453f'); R(c, 9, 0, 5, 6, '#1b1d24'); R(c, 10, 2, 3, 2, '#f2c76b'); R(c, 3, 8, 10, 3, '#2b3d5c'); }],
  ['FOYERWALL', (c) => { R(c, 0, 0, 16, 16, '#3a2a1e'); for (let x = 0; x < 16; x += 3) R(c, x, 0, 2, 13, '#8a6a46'); R(c, 0, 13, 16, 3, '#2c2c33'); }],

  // ---------- Lærkevej (day 7): basement studio ----------
  ['KSTEPS', (c) => { R(c, 0, 0, 16, 16, '#545a68'); R(c, 1, 0, 14, 16, '#2c2f38'); for (let y = 2; y < 16; y += 3) { R(c, 2, y, 12, 2, '#4b4f59'); R(c, 2, y + 2, 12, 1, '#1b1d24'); } R(c, 0, 0, 1, 16, '#7d838e'); R(c, 15, 0, 1, 16, '#7d838e'); }],
  ['CONC', (c) => { R(c, 0, 0, 16, 16, '#4b4f59'); speckle(c, ['#555a64', '#42464f', '#5d626d'], 16, 51); R(c, 0, 15, 16, 1, '#42464f'); }],
  ['CWALL', (c) => { R(c, 0, 0, 16, 16, '#6c717d'); R(c, 0, 0, 16, 2, '#7d838e'); R(c, 0, 13, 16, 3, '#4b4f59'); R(c, 5, 5, 1, 4, '#5d626d'); R(c, 11, 3, 1, 1, '#5d626d'); R(c, 0, 6, 16, 1, '#5d626d'); }],
  ['FOAM', (c) => { R(c, 0, 0, 16, 16, '#2c2c33'); for (let y = 0; y < 13; y += 4) for (let x = 0; x < 16; x += 4) { R(c, x, y, 3, 3, ((x + y) / 4) % 2 ? '#3a3a48' : '#33333f'); R(c, x, y, 3, 1, '#44445a'); } R(c, 0, 13, 16, 3, '#1b1d24'); }],
  ['RWALL', (c) => { R(c, 0, 0, 16, 16, '#6c717d'); R(c, 0, 13, 16, 3, '#4b4f59'); R(c, 0, 1, 16, 11, '#b08453'); R(c, 0, 1, 16, 1, '#5e3d24'); R(c, 0, 11, 16, 1, '#5e3d24');
    R(c, 2, 3, 4, 4, '#f1ead2'); R(c, 9, 2, 5, 3, '#e3d6a6'); R(c, 10, 6, 4, 4, '#9aa0aa'); R(c, 3, 8, 3, 2, '#f6e07a'); R(c, 3, 3, 1, 1, '#c03030'); R(c, 11, 2, 1, 1, '#c03030'); R(c, 11, 6, 1, 1, '#c03030'); }],
  ['RWALL_X', (c) => { R(c, 0, 0, 16, 16, '#6c717d'); R(c, 0, 13, 16, 3, '#4b4f59'); R(c, 0, 1, 16, 11, '#b08453'); R(c, 0, 1, 16, 1, '#5e3d24'); R(c, 0, 11, 16, 1, '#5e3d24');
    R(c, 3, 2, 10, 8, '#f1ead2'); for (let y = 3; y < 9; y += 2) R(c, 4, y, 8, 1, '#1b1d24'); R(c, 7, 2, 1, 1, '#c03030'); R(c, 14, 4, 1, 6, '#c0302a'); }],
  ['BOXES', (c) => { R(c, 0, 0, 16, 16, '#4b4f59'); R(c, 1, 6, 9, 9, '#a07650'); R(c, 1, 6, 9, 1, '#b08f68'); R(c, 4, 6, 3, 9, '#c9a878'); R(c, 7, 1, 8, 8, '#8d6542'); R(c, 7, 1, 8, 1, '#a07650'); R(c, 9, 3, 4, 2, '#e9e3d0'); }],
  ['KDESK', (c) => { R(c, 0, 0, 16, 16, '#4b4f59'); R(c, 0, 2, 16, 11, '#3a2a1e'); R(c, 0, 2, 16, 2, '#4f3a29'); R(c, 0, 13, 16, 2, '#00000044'); R(c, 6, 0, 4, 6, '#2c2c33'); R(c, 7, 1, 2, 3, '#7d838e'); R(c, 2, 7, 4, 3, '#1b1d24'); R(c, 10, 7, 4, 4, '#ece6d6'); R(c, 11, 8, 2, 1, '#888'); }],
  ['KSOFA', (c) => { R(c, 0, 0, 16, 16, '#4b4f59'); R(c, 0, 13, 16, 2, '#00000044'); R(c, 0, 3, 16, 5, '#5a3a4a'); R(c, 0, 7, 16, 6, '#6a4a5a'); R(c, 0, 7, 16, 1, '#7a5a6a'); R(c, 7, 8, 1, 4, '#5a3a4a'); }],
  ['KEXIT', (c) => { R(c, 0, 0, 16, 16, '#4b4f59'); R(c, 1, 3, 14, 10, '#3b3030'); R(c, 2, 4, 12, 8, '#5a3a3a'); R(c, 3, 13, 10, 3, '#2c2f38'); }],

  // ================= Transit: metro stations, train stations, Hovedbanegården =================
  ...transitTiles(),
  // ---------- Royal Arena: the queue outside and the concert hall (concert.js) ----------
  ['ROPE', (c) => { cobble(c); R(c, 0, 6, 16, 2, '#a8232f'); R(c, 0, 8, 16, 1, '#6e1820'); R(c, 1, 4, 3, 11, '#c9a25a'); R(c, 1, 4, 3, 1, '#f2d98c'); R(c, 0, 14, 5, 2, '#8a6a3a'); R(c, 12, 4, 3, 11, '#c9a25a'); R(c, 12, 4, 3, 1, '#f2d98c'); R(c, 11, 14, 5, 2, '#8a6a3a'); }],
  ['POSTER2', (c) => { R(c, 0, 0, 16, 16, '#545a68'); R(c, 0, 8, 16, 1, '#474c58'); R(c, 7, 12, 2, 4, '#1e2128'); R(c, 2, 0, 12, 13, '#1b1d24');
    R(c, 3, 1, 10, 11, '#0a1a4a'); R(c, 3, 7, 10, 5, '#2a6ac9'); R(c, 6, 3, 4, 4, '#5fd0ff'); R(c, 7, 2, 2, 1, '#cfe6ff'); R(c, 4, 9, 8, 1, '#f1ead2'); R(c, 5, 11, 6, 1, '#ffd98a'); }],
  ['HALLDOOR', (c) => { R(c, 0, 0, 16, 16, '#3a2a1e'); R(c, 1, 1, 14, 15, '#120c1c'); R(c, 1, 1, 14, 2, '#7a3a9a'); R(c, 3, 5, 10, 11, '#2a1238'); R(c, 7, 5, 2, 11, '#120c1c'); R(c, 1, 14, 14, 2, '#c0407a55'); }],
  ['HALLFLOOR', (c) => { R(c, 0, 0, 16, 16, '#1d1a26'); speckle(c, ['#24202f', '#17141f', '#2a2436'], 16, 91); }],
  ['HALLWALL', (c) => { R(c, 0, 0, 16, 16, '#13111b'); for (let x = 1; x < 16; x += 5) R(c, x, 0, 3, 16, '#1b1826'); R(c, 0, 15, 16, 1, '#0b0a10'); }],
  ['SEATS_A', (c) => seats(c, 0)],
  ['SEATS_B', (c) => seats(c, 1)],
  ['STAGE', (c) => { R(c, 0, 0, 16, 16, '#101016'); for (let y = 3; y < 16; y += 4) R(c, 0, y, 16, 1, '#17171f'); R(c, 6, 0, 1, 3, '#17171f'); R(c, 12, 4, 1, 3, '#17171f'); R(c, 3, 8, 1, 3, '#17171f'); }],
  ['STAGE_EDGE', (c) => { R(c, 0, 0, 16, 7, '#101016'); R(c, 0, 7, 16, 9, '#07070b'); R(c, 0, 7, 16, 1, '#3a3a48'); for (let x = 1; x < 16; x += 4) R(c, x, 11, 2, 2, ['#ff4fa3', '#ffb347', '#4fd9ff', '#b36bff'][(x >> 2) % 4]); }],
  ['LEDWALL', (c) => { R(c, 0, 0, 16, 16, '#05060a'); for (let y = 1; y < 16; y += 2) for (let x = 1; x < 16; x += 2) R(c, x, y, 1, 1, '#0e1220'); }],
  ['SPEAKER', (c) => { R(c, 0, 0, 16, 16, '#0b0b10'); R(c, 1, 1, 14, 14, '#16161d'); R(c, 4, 3, 8, 8, '#060608'); R(c, 6, 5, 4, 4, '#22222c'); R(c, 7, 6, 2, 2, '#3a3a48'); R(c, 6, 12, 4, 2, '#060608'); }],
  ['PIT', (c) => { R(c, 0, 0, 16, 16, '#141219'); R(c, 0, 0, 16, 1, '#0c0b10'); }],
  ['BARRIER', (c) => { R(c, 0, 0, 16, 16, '#1d1a26'); R(c, 0, 3, 16, 3, '#8c919c'); R(c, 0, 3, 16, 1, '#c9cdd3'); R(c, 0, 9, 16, 1, '#6a6f7a'); for (let x = 2; x < 16; x += 4) R(c, x, 6, 1, 6, '#6a6f7a'); R(c, 0, 12, 16, 2, '#4a4f5a'); R(c, 0, 14, 16, 2, '#00000055'); }],
  ['FOH', (c) => { R(c, 0, 0, 16, 16, '#1d1a26'); R(c, 0, 2, 16, 12, '#2a2a33'); R(c, 0, 2, 16, 1, '#4a4a58'); for (let x = 1; x < 16; x += 2) { R(c, x, 5, 1, 6, '#101016'); R(c, x, 6 + ((x * 5) % 4), 1, 2, '#c9cdd3'); R(c, x, 4, 1, 1, x % 3 ? '#4fd96a' : '#ff4f4f'); } R(c, 0, 14, 16, 2, '#00000055'); }],
  // the stands: tiered seat rows (fans sit on them, concert.js), stairs and the walkway along the top
  ['SEAT_L', (c) => { R(c, 0, 0, 16, 16, '#2a2233'); R(c, 0, 0, 1, 16, '#3a3044'); R(c, 15, 0, 1, 16, '#17121f'); R(c, 2, 2, 3, 12, '#5a2f3a'); R(c, 2, 2, 1, 12, '#7a3f4a'); R(c, 5, 4, 6, 8, '#4a2530'); R(c, 5, 4, 6, 1, '#6a3540'); }],
  ['SEAT_R', (c) => { R(c, 0, 0, 16, 16, '#2a2233'); R(c, 15, 0, 1, 16, '#3a3044'); R(c, 0, 0, 1, 16, '#17121f'); R(c, 11, 2, 3, 12, '#5a2f3a'); R(c, 13, 2, 1, 12, '#7a3f4a'); R(c, 5, 4, 6, 8, '#4a2530'); R(c, 5, 4, 6, 1, '#6a3540'); }],
  ['STAIRS_L', (c) => { R(c, 0, 0, 16, 16, '#3a3546'); for (let x = 0; x < 16; x += 4) { R(c, x, 0, 1, 16, '#4c465a'); R(c, x + 3, 0, 1, 16, '#24202e'); } R(c, 0, 0, 16, 1, '#8c919c'); R(c, 0, 15, 16, 1, '#8c919c'); for (let x = 2; x < 16; x += 4) R(c, x, 7, 1, 2, '#f2d13a88'); }],
  ['STAIRS_R', (c) => { R(c, 0, 0, 16, 16, '#3a3546'); for (let x = 0; x < 16; x += 4) { R(c, x + 3, 0, 1, 16, '#4c465a'); R(c, x, 0, 1, 16, '#24202e'); } R(c, 0, 0, 16, 1, '#8c919c'); R(c, 0, 15, 16, 1, '#8c919c'); for (let x = 1; x < 16; x += 4) R(c, x, 7, 1, 2, '#f2d13a88'); }],
  ['GANGWAY', (c) => { R(c, 0, 0, 16, 16, '#2e2a38'); speckle(c, ['#353042', '#27232f'], 10, 93); R(c, 0, 0, 16, 1, '#24202e'); }],
  ['GATE', (c) => { R(c, 0, 0, 16, 16, '#1d1a26'); R(c, 0, 3, 16, 3, '#c9a82e'); R(c, 0, 3, 16, 1, '#f2d13a'); R(c, 0, 9, 16, 1, '#a88a26'); R(c, 1, 6, 1, 6, '#a88a26'); R(c, 14, 6, 1, 6, '#a88a26'); R(c, 6, 4, 4, 1, '#c0302a'); R(c, 0, 12, 16, 2, '#4a4f5a'); R(c, 0, 14, 16, 2, '#00000055'); }],
  ['GATE_OPEN', (c) => { R(c, 0, 0, 16, 16, '#1d1a26'); R(c, 0, 3, 2, 10, '#c9a82e'); R(c, 0, 3, 2, 1, '#f2d13a'); R(c, 0, 12, 16, 1, '#4a4f5a'); }],
  ['BACKSTAGE', (c) => { R(c, 0, 0, 16, 16, '#0b0a10'); R(c, 1, 0, 14, 16, '#3a1018'); for (let x = 2; x < 15; x += 3) R(c, x, 0, 1, 16, '#2a0a10'); R(c, 3, 2, 10, 4, '#e9e3d0'); R(c, 4, 3, 8, 2, '#c0302a'); }],
  // backstage (behind the curtain at the top of the right walkway)
  ['MIRROR', (c) => { R(c, 0, 0, 16, 16, '#13111b'); R(c, 2, 2, 12, 11, '#f2d98c'); R(c, 3, 3, 10, 9, '#8fa8c0'); R(c, 4, 4, 3, 5, '#b8cce0'); for (const [x, y] of [[2, 2], [7, 2], [13, 2], [2, 7], [13, 7], [2, 12], [7, 12], [13, 12]]) R(c, x, y, 1, 1, '#fffbe0'); R(c, 0, 14, 16, 2, '#2c2c33'); }],
  ['DOCK', (c) => { R(c, 0, 0, 16, 16, '#5a5f6a'); for (let y = 1; y < 15; y += 2) R(c, 1, y, 14, 1, '#6e737e'); R(c, 0, 0, 16, 1, '#f2d13a'); R(c, 0, 15, 16, 1, '#2a2a35'); R(c, 6, 11, 4, 2, '#2a2a35'); }],
  ['CATER', (c) => { R(c, 0, 0, 16, 16, '#4b4f59'); R(c, 0, 3, 16, 10, '#e9e3d0'); R(c, 0, 12, 16, 2, '#00000044'); R(c, 2, 5, 3, 3, '#c0453f'); R(c, 6, 4, 2, 5, '#5fa3c9'); R(c, 9, 4, 2, 5, '#5fa3c9'); R(c, 12, 6, 3, 3, '#7a9a3a'); R(c, 3, 9, 8, 2, '#c99a3a'); }],
  ['RIG', (c) => { R(c, 0, 0, 16, 16, '#0b0a10'); R(c, 0, 9, 16, 1, '#4a4f5a'); R(c, 0, 14, 16, 1, '#4a4f5a'); for (let x = 0; x < 16; x += 4) { R(c, x, 9, 1, 6, '#3a3f4a'); R(c, x + 1, 10, 1, 1, '#3a3f4a'); R(c, x + 2, 12, 1, 1, '#3a3f4a'); } }],
  ['RIG_LAMPS', (c) => { R(c, 0, 0, 16, 16, '#0b0a10'); R(c, 0, 1, 16, 2, '#4a4f5a'); R(c, 0, 1, 16, 1, '#6a6f7a'); for (const x of [2, 9]) { R(c, x + 1, 3, 1, 2, '#3a3f4a'); R(c, x, 5, 4, 4, '#1b1d24'); R(c, x + 1, 9, 2, 1, '#ffe7a0'); } }],
  ['HEXIT', (c) => { R(c, 0, 0, 16, 16, '#1d1a26'); R(c, 1, 3, 14, 10, '#2a1a2a'); R(c, 2, 4, 12, 8, '#4a2a3a'); R(c, 5, 6, 6, 3, '#4fd96a'); }],

  // ---------- the player's flat (prologue) ----------
  ['F_TABLE_PHONE', (c) => { R(c, 0, 0, 16, 16, '#4b5761'); R(c, 0, 13, 16, 2, '#00000044'); R(c, 0, 3, 16, 9, '#8d6542'); R(c, 0, 3, 16, 1, '#a07650'); R(c, 1, 12, 2, 3, '#5a3e2a'); R(c, 13, 12, 2, 3, '#5a3e2a');
    R(c, 5, 4, 5, 7, '#111216'); R(c, 6, 5, 3, 5, '#9fd0ff'); R(c, 6, 5, 3, 1, '#d8f0ff'); R(c, 11, 6, 3, 1, '#e9e3d0'); R(c, 11, 8, 2, 1, '#e9e3d0'); }],
  ['F_BASKET', (c) => { woodBg(c); R(c, 2, 13, 12, 2, '#00000044'); R(c, 1, 5, 14, 9, '#7a4e2a'); R(c, 2, 4, 12, 1, '#8a5a32'); R(c, 2, 6, 12, 7, '#a8763e');
    R(c, 3, 7, 10, 5, '#c94a4a'); R(c, 3, 7, 10, 1, '#d96a6a'); R(c, 10, 9, 2, 2, '#c8d94a'); R(c, 10, 9, 1, 1, '#e9f07a'); }],
  ['F_XTREE_T', (c) => { woodBg(c); xtreeBare(c, 0); }],
  ['F_XTREE_B', (c) => { woodBg(c); xtreeBare(c, -16); }],
  // ✏️ Lærkevej 10: green bed lying sideways (pillow left), closet on the right wall, wide TV, green sofa,
  //    round dining table with four chairs, kitchen counter with an espresso machine
  ['F_BEDH_L', (c) => { woodBg(c); R(c, 1, 2, 15, 13, '#4f3622'); R(c, 2, 3, 14, 11, '#e9e3d0'); R(c, 3, 4, 6, 9, '#ffffff'); R(c, 3, 4, 6, 1, '#d9d4c4'); R(c, 11, 3, 5, 11, '#3f6b45'); R(c, 11, 3, 1, 11, '#4f7f55'); R(c, 1, 14, 15, 2, '#00000044'); }],
  ['F_BEDH_R', (c) => { woodBg(c); R(c, 0, 2, 15, 13, '#4f3622'); R(c, 0, 3, 14, 11, '#3f6b45'); R(c, 0, 3, 14, 2, '#4f7f55'); R(c, 6, 5, 1, 9, '#36603c'); R(c, 0, 14, 15, 2, '#00000044'); }],
  ['F_CLOSET_R', (c) => { woodBg(c); R(c, 5, 0, 11, 16, '#6a4a33'); R(c, 5, 0, 11, 1, '#7a5536'); R(c, 5, 0, 1, 16, '#7a5536'); R(c, 6, 7, 1, 2, '#d9c27a'); R(c, 4, 15, 12, 1, '#00000044'); }],
  ['F_TV_L', (c) => { woodBg(c); R(c, 1, 10, 15, 5, '#3a2a1e'); R(c, 1, 10, 15, 1, '#4f3a29'); R(c, 2, 1, 14, 9, '#111216'); R(c, 3, 2, 13, 7, '#1d2a3a'); R(c, 4, 3, 4, 1, '#3a4f6a'); }],
  ['F_TV_R', (c) => { woodBg(c); R(c, 0, 10, 15, 5, '#3a2a1e'); R(c, 0, 10, 15, 1, '#4f3a29'); R(c, 0, 1, 14, 9, '#111216'); R(c, 0, 2, 13, 7, '#1d2a3a'); R(c, 12, 8, 1, 1, '#c0453f'); }],
  ['F_SOFA_G', (c) => { woodBg(c); R(c, 0, 13, 16, 2, '#00000044'); R(c, 0, 3, 16, 5, '#1f3a28'); R(c, 0, 7, 16, 6, '#284a33'); R(c, 0, 7, 16, 1, '#335c40'); R(c, 7, 8, 1, 4, '#1f3a28'); }],
  ['F_RTABLE', (c) => { woodBg(c); R(c, 4, 14, 8, 1, '#00000044'); R(c, 5, 2, 6, 12, '#8d6542'); R(c, 3, 4, 10, 8, '#8d6542'); R(c, 4, 3, 8, 10, '#8d6542'); R(c, 5, 3, 6, 1, '#a07650'); R(c, 4, 4, 2, 1, '#a07650'); }],
  ['F_RTABLE_PHONE', (c) => { woodBg(c); R(c, 4, 14, 8, 1, '#00000044'); R(c, 5, 2, 6, 12, '#8d6542'); R(c, 3, 4, 10, 8, '#8d6542'); R(c, 4, 3, 8, 10, '#8d6542'); R(c, 5, 3, 6, 1, '#a07650');
    R(c, 6, 5, 4, 6, '#111216'); R(c, 7, 6, 2, 4, '#9fd0ff'); R(c, 7, 6, 2, 1, '#d8f0ff'); }],
  ['F_STABLE_L', (c) => { woodBg(c); R(c, 2, 12, 14, 2, '#00000044'); R(c, 2, 5, 14, 7, '#e9ecef'); R(c, 2, 5, 14, 1, '#ffffff'); R(c, 3, 12, 1, 2, '#b8bec6');
    R(c, 6, 6, 4, 5, '#111216'); R(c, 7, 7, 2, 3, '#9fd0ff'); R(c, 7, 7, 2, 1, '#d8f0ff'); }],
  ['F_STABLE_R', (c) => { woodBg(c); R(c, 0, 12, 14, 2, '#00000044'); R(c, 0, 5, 14, 7, '#e9ecef'); R(c, 0, 5, 14, 1, '#ffffff'); R(c, 12, 12, 1, 2, '#b8bec6');
    R(c, 4, 7, 3, 3, '#c9cdd3'); R(c, 5, 8, 1, 1, '#6a4a33'); }],
  ['F_CHAIR_N', (c) => { woodBg(c); R(c, 4, 4, 8, 3, '#5a3e2a'); R(c, 4, 7, 8, 6, '#7a5536'); R(c, 4, 13, 8, 1, '#00000044'); }],
  ['F_CHAIR_S', (c) => { woodBg(c); R(c, 4, 3, 8, 6, '#7a5536'); R(c, 4, 9, 8, 4, '#5a3e2a'); R(c, 4, 13, 8, 1, '#00000044'); }],
  ['F_CHAIR_W', (c) => { woodBg(c); R(c, 4, 4, 3, 9, '#5a3e2a'); R(c, 7, 6, 6, 6, '#7a5536'); R(c, 4, 13, 9, 1, '#00000044'); }],
  ['F_CHAIR_E', (c) => { woodBg(c); R(c, 9, 4, 3, 9, '#5a3e2a'); R(c, 3, 6, 6, 6, '#7a5536'); R(c, 3, 13, 9, 1, '#00000044'); }],
  ['F_COUNTER_ESP', (c) => { R(c, 0, 0, 16, 16, '#4b5761'); R(c, 0, 0, 16, 15, '#9a7a56'); R(c, 0, 0, 16, 2, '#b08f68'); R(c, 1, 8, 6, 6, '#7d6244'); R(c, 9, 8, 6, 6, '#7d6244');
    R(c, 4, 0, 9, 7, '#2b2d33'); R(c, 4, 0, 9, 1, '#4a4e57'); R(c, 6, 2, 5, 2, '#c9cdd3'); R(c, 11, 1, 1, 1, '#e0403a'); R(c, 7, 5, 3, 2, '#e9e3d0'); R(c, 8, 4, 1, 1, '#6a4a33'); }],
  ['F_BEDD_TL', (c) => { woodBg(c); R(c, 1, 1, 15, 15, '#4f3622'); R(c, 2, 2, 14, 14, '#e9e3d0'); R(c, 3, 3, 6, 11, '#ffffff'); R(c, 3, 3, 6, 1, '#d9d4c4'); R(c, 11, 2, 5, 14, '#3f6b45'); R(c, 11, 2, 1, 14, '#4f7f55'); }],
  ['F_BEDD_BL', (c) => { woodBg(c); R(c, 1, 0, 15, 15, '#4f3622'); R(c, 2, 0, 14, 14, '#e9e3d0'); R(c, 3, 2, 6, 10, '#ffffff'); R(c, 3, 2, 6, 1, '#d9d4c4'); R(c, 11, 0, 5, 14, '#3f6b45'); R(c, 11, 0, 1, 14, '#4f7f55'); R(c, 1, 15, 15, 1, '#00000044'); }],
  ['F_BEDD_TR', (c) => { woodBg(c); R(c, 0, 1, 15, 15, '#4f3622'); R(c, 0, 2, 14, 14, '#3f6b45'); R(c, 0, 2, 14, 2, '#4f7f55'); R(c, 7, 5, 1, 11, '#36603c'); }],
  ['F_BEDD_BR', (c) => { woodBg(c); R(c, 0, 0, 15, 15, '#4f3622'); R(c, 0, 0, 14, 14, '#3f6b45'); R(c, 7, 0, 1, 12, '#36603c'); R(c, 0, 12, 14, 2, '#36603c'); R(c, 0, 15, 15, 1, '#00000044'); }],
  ['F_COUNTER_SINK', (c) => { R(c, 0, 0, 16, 16, '#4b5761'); R(c, 0, 0, 16, 15, '#9a7a56'); R(c, 0, 0, 16, 2, '#b08f68'); R(c, 1, 8, 6, 6, '#7d6244'); R(c, 9, 8, 6, 6, '#7d6244');
    R(c, 3, 2, 10, 5, '#c9cdd3'); R(c, 4, 3, 8, 3, '#8f98a3'); R(c, 7, 0, 2, 3, '#a0a6b0'); R(c, 6, 0, 4, 1, '#c9cdd3'); }],
  ['F_TOILET_R', (c) => { R(c, 0, 0, 16, 16, '#8a9099'); R(c, 0, 0, 8, 8, '#959ba4'); R(c, 8, 8, 8, 8, '#959ba4');
    R(c, 1, 3, 4, 10, '#e9ecef'); R(c, 1, 3, 1, 10, '#ffffff'); R(c, 5, 4, 8, 8, '#e9ecef'); R(c, 6, 5, 6, 6, '#b8c4cc'); R(c, 5, 12, 8, 1, '#00000033'); }],
  ['IWIN_SIDE', (c) => { R(c, 0, 0, 16, 16, '#1f2128'); R(c, 5, 1, 6, 14, '#5c606a'); R(c, 6, 2, 4, 12, '#2a3a52'); R(c, 7, 3, 1, 4, '#5a7aa0'); R(c, 6, 8, 4, 1, '#5c606a'); }],
  // sofa facing up (back against the bottom wall), with a chaise longue on the right
  ['F_SOFA_U', (c) => { woodBg(c); R(c, 0, 3, 16, 7, '#335c40'); R(c, 0, 3, 16, 1, '#3f6d4c'); R(c, 7, 4, 1, 5, '#284a33'); R(c, 0, 10, 16, 5, '#1f3a28'); R(c, 0, 10, 16, 1, '#284a33'); }],
  ['F_CHAISE_T', (c) => { woodBg(c); R(c, 0, 2, 12, 14, '#335c40'); R(c, 0, 2, 12, 1, '#3f6d4c'); R(c, 12, 1, 4, 15, '#1f3a28'); R(c, 12, 1, 4, 1, '#284a33'); R(c, 0, 12, 12, 1, '#284a33'); }],
  ['F_CHAISE_B', (c) => { woodBg(c); R(c, 0, 0, 12, 10, '#335c40'); R(c, 12, 0, 4, 15, '#1f3a28'); R(c, 0, 10, 16, 5, '#1f3a28'); R(c, 0, 10, 12, 1, '#284a33'); }],
  // a 3-wide double closet against the top wall
  ['F_CLOSET3_L', (c) => { woodBg(c); R(c, 1, 0, 15, 15, '#6a4a33'); R(c, 1, 0, 15, 1, '#7a5536'); R(c, 1, 0, 1, 15, '#7a5536'); R(c, 13, 6, 1, 3, '#d9c27a'); R(c, 1, 15, 15, 1, '#00000044'); }],
  ['F_CLOSET3_M', (c) => { woodBg(c); R(c, 0, 0, 16, 15, '#6a4a33'); R(c, 0, 0, 16, 1, '#7a5536'); R(c, 0, 1, 1, 14, '#4f3622'); R(c, 2, 6, 1, 3, '#d9c27a'); R(c, 13, 6, 1, 3, '#d9c27a'); R(c, 8, 1, 1, 14, '#4f3622'); R(c, 0, 15, 16, 1, '#00000044'); }],
  ['F_CLOSET3_R', (c) => { woodBg(c); R(c, 0, 0, 15, 15, '#6a4a33'); R(c, 0, 0, 15, 1, '#7a5536'); R(c, 0, 1, 1, 14, '#4f3622'); R(c, 2, 6, 1, 3, '#d9c27a'); R(c, 14, 0, 1, 15, '#4f3622'); R(c, 0, 15, 15, 1, '#00000044'); }],
  ['F_TOILET', (c) => { R(c, 0, 0, 16, 16, '#8a9099'); R(c, 0, 0, 8, 8, '#959ba4'); R(c, 8, 8, 8, 8, '#959ba4');
    R(c, 4, 1, 8, 4, '#e9ecef'); R(c, 4, 1, 8, 1, '#ffffff'); R(c, 5, 5, 6, 8, '#e9ecef'); R(c, 6, 6, 4, 5, '#b8c4cc'); R(c, 5, 13, 6, 1, '#00000033'); }],
  ['F_SINK', (c) => { R(c, 0, 0, 16, 16, '#8a9099'); R(c, 0, 0, 8, 8, '#959ba4'); R(c, 8, 8, 8, 8, '#959ba4');
    R(c, 2, 3, 12, 7, '#e9ecef'); R(c, 3, 4, 10, 5, '#b8c4cc'); R(c, 7, 1, 2, 3, '#a0a6b0'); R(c, 6, 10, 4, 4, '#d0d4da'); R(c, 4, 0, 8, 1, '#5fa3c9'); }],
  ['F_POSTER', (c) => { R(c, 0, 0, 16, 16, '#8b8f99'); R(c, 0, 0, 16, 2, '#9ea2ad'); R(c, 0, 13, 16, 3, '#5c606a');
    R(c, 2, 1, 12, 12, '#111216'); R(c, 3, 2, 10, 10, '#1d2a3a'); R(c, 6, 3, 4, 5, '#c9cdd3'); R(c, 7, 4, 2, 3, '#2a2d36'); R(c, 7, 8, 2, 1, '#c9cdd3');
    R(c, 4, 9, 8, 1, '#5fa3c9'); R(c, 4, 10, 6, 1, '#e9e3d0'); R(c, 11, 3, 1, 1, '#f2c76b'); }],

  // ---------- Christmas + the office hub ----------
  ['XTREE_T', (c) => { cobble(c); xtree(c, 0); }],
  ['XTREE_B', (c) => { cobble(c); xtree(c, -16); }],
  ['XTREE_IN', (c) => { R(c, 0, 0, 16, 16, '#4b5761'); R(c, 0, 0, 8, 8, '#525f6a'); R(c, 8, 8, 8, 8, '#525f6a');
    R(c, 6, 13, 4, 3, '#8a3340'); R(c, 7, 11, 2, 2, '#3b2a1e');
    R(c, 7, 1, 2, 2, '#16352a'); R(c, 6, 3, 4, 2, '#16352a'); R(c, 5, 5, 6, 2, '#1d4a35'); R(c, 4, 7, 8, 2, '#1d4a35'); R(c, 3, 9, 10, 2, '#16352a');
    R(c, 7, 0, 2, 1, '#ffd84a'); R(c, 6, 4, 1, 1, '#f2c76b'); R(c, 9, 6, 1, 1, '#c0453f'); R(c, 5, 8, 1, 1, '#5fa3c9'); R(c, 10, 9, 1, 1, '#f2c76b'); R(c, 7, 9, 1, 1, '#c0453f'); }],
  ['CASEBOARD', (c) => { R(c, 0, 0, 16, 16, '#8b8f99'); R(c, 0, 0, 16, 2, '#9ea2ad'); R(c, 0, 13, 16, 3, '#5c606a');
    R(c, 0, 2, 16, 10, '#5a3e2a'); R(c, 0, 3, 16, 8, '#b08453');
    R(c, 2, 4, 3, 3, '#f1ead2'); R(c, 7, 5, 3, 3, '#e3d6a6'); R(c, 11, 4, 3, 4, '#f1ead2'); R(c, 4, 8, 4, 2, '#f6e07a');
    R(c, 3, 4, 1, 1, '#c03030'); R(c, 8, 5, 1, 1, '#c03030'); R(c, 12, 4, 1, 1, '#c03030');
    R(c, 4, 6, 4, 1, '#c0302a88'); R(c, 9, 6, 3, 1, '#c0302a88'); }],
  ['ADVENT', (c) => { R(c, 0, 0, 16, 16, '#8b8f99'); R(c, 0, 0, 16, 2, '#9ea2ad'); R(c, 0, 13, 16, 3, '#5c606a');
    R(c, 2, 2, 12, 10, '#7a1f24'); R(c, 2, 2, 12, 1, '#a8323a');
    for (let y = 4; y < 11; y += 3) for (let x = 3; x < 13; x += 3) R(c, x, y, 2, 2, (x + y) % 2 ? '#f2c76b' : '#e9e3d0');
    R(c, 6, 7, 2, 2, '#3e8f5a'); }],

  // ---------- Næstved (day 8): half-timbered houses, the station clock, Gerda's card index and lamp ----------
  ['TIMBER', (c) => timber(c)],
  ['TIMBER_W', (c) => { timber(c); R(c, 4, 4, 8, 8, '#3a2418'); R(c, 5, 5, 6, 6, '#f2c76b'); R(c, 5, 5, 6, 1, '#ffe4a1'); R(c, 7, 5, 1, 6, '#3a2418'); R(c, 5, 8, 6, 1, '#3a2418'); }],
  ['TIMBER_D', (c) => { timber(c); R(c, 4, 2, 8, 14, '#3a2418'); R(c, 5, 3, 6, 13, '#3f6b45'); R(c, 6, 4, 4, 3, '#f2c76b'); R(c, 9, 9, 1, 1, '#d9c27a'); }],
  ['TIMBER_O', (c) => { timber(c); R(c, 4, 2, 8, 14, '#3a2418'); R(c, 5, 3, 6, 13, '#3f6b45'); R(c, 6, 4, 4, 3, '#f2c76b'); R(c, 9, 9, 1, 1, '#d9c27a'); }],  // day 11: Susanne Kjær's front door (the same door, but you can walk into it)
  // day 12: the one-way mirror between the observation room and the interrogation room (seen from the dark side)
  ['GLASSWALL', (c) => { R(c, 0, 0, 16, 16, '#2a2f3a'); R(c, 1, 0, 14, 16, '#1c2a38'); R(c, 2, 0, 12, 16, '#25384a'); R(c, 4, 2, 1, 6, '#4a6a86'); R(c, 6, 1, 1, 3, '#4a6a86'); R(c, 10, 9, 1, 5, '#3a5670'); R(c, 0, 0, 1, 16, '#3a3f4c'); R(c, 15, 0, 1, 16, '#3a3f4c'); }],
  ['ITABLE', (c) => { R(c, 0, 3, 16, 10, '#8a8f99'); R(c, 0, 3, 16, 2, '#a8adb6'); R(c, 1, 13, 2, 3, '#4a4f58'); R(c, 13, 13, 2, 3, '#4a4f58'); }],
  ['SCLOCK', (c) => { wall(c, WALLS.brick); R(c, 3, 2, 10, 11, '#1b1d24'); R(c, 4, 3, 8, 9, '#f1ead2'); R(c, 7, 4, 1, 4, '#1b1d24'); R(c, 7, 7, 3, 1, '#1b1d24'); }],
  ['KARTOTEK', (c) => { R(c, 0, 0, 16, 16, '#4b5761'); R(c, 0, 0, 16, 15, '#6a4426'); R(c, 0, 0, 16, 1, '#8a5f3a'); for (let y = 2; y < 14; y += 4) for (let x = 1; x < 16; x += 5) { R(c, x, y, 4, 3, '#8a5f3a'); R(c, x + 1, y, 2, 1, '#f1ead2'); R(c, x + 1, y + 2, 2, 1, '#d9b45e'); } }],
  ['ARKREOL', (c) => { R(c, 0, 0, 16, 16, '#2f362f'); R(c, 0, 0, 16, 2, '#78857a'); for (let x = 0; x < 16; x += 4) { R(c, x, 3, 3, 5, ['#b89a66', '#a5855a', '#c9b88c', '#8a5a4a'][x / 4]); R(c, x, 10, 3, 5, ['#8f7a56', '#c9b88c', '#a5855a', '#9c8f7a'][x / 4]); } R(c, 0, 8, 16, 1, '#5f6b60'); R(c, 0, 15, 16, 1, '#4b564d'); }],
  ['ARKREOL_T', (c) => { R(c, 0, 0, 16, 16, '#56625a'); R(c, 0, 0, 16, 1, '#667268'); R(c, 0, 0, 1, 16, '#667268'); R(c, 15, 0, 1, 16, '#465048'); R(c, 4, 4, 8, 7, '#8f7a56'); R(c, 4, 4, 8, 2, '#a5855a'); }],
  ['ARKLAMP', (c) => { R(c, 0, 0, 16, 16, '#4b5761'); R(c, 1, 8, 14, 6, '#7a5536'); R(c, 1, 8, 14, 1, '#8d6542'); R(c, 1, 14, 14, 1, '#4f3622'); R(c, 11, 2, 1, 7, '#c9cdd3'); R(c, 6, 1, 6, 1, '#c9cdd3'); R(c, 3, 1, 5, 3, '#3f8a4a'); R(c, 3, 4, 5, 1, '#fff2a8'); R(c, 2, 9, 7, 3, '#ffe9a0'); R(c, 10, 9, 3, 1, '#c9cdd3'); }],
  // ---------- Sandby (day 9): the snowy farm, the barn, the tunnels and the cellar ----------
  ['SNOW', (c) => snow(c)],
  ['SAND', (c) => sand(c)],
  ['SHORE', (c) => { sand(c); R(c, 0, 9, 16, 7, '#8a9aa8'); R(c, 0, 8, 16, 2, '#eef3fa'); R(c, 3, 12, 5, 1, '#dfe7f2'); R(c, 10, 14, 4, 1, '#dfe7f2'); }],
  ['PLINE', (c) => { R(c, 0, 0, 16, 16, '#2a2e38'); speckle(c, ['#30343f', '#3b4558'], 14, 113); R(c, 7, 0, 2, 16, '#c9cdd3'); }],
  ['JETTY', (c) => plank(c)],
  ['KIOSK', (c) => kiosk(c)],
  ['KIOSK_W', (c) => { kiosk(c); R(c, 1, 3, 14, 9, '#4a2a1a'); R(c, 2, 4, 12, 7, '#ffd98a'); R(c, 1, 9, 14, 3, '#c9a25a'); R(c, 1, 1, 14, 2, '#c0302a'); R(c, 3, 1, 2, 2, '#e9e3d0'); R(c, 7, 1, 2, 2, '#e9e3d0'); R(c, 11, 1, 2, 2, '#e9e3d0'); }],
  ['KIOSK_C', (c) => { kiosk(c); R(c, 4, 2, 8, 14, '#3f6b8a'); R(c, 5, 3, 6, 6, '#ffd98a'); R(c, 9, 10, 1, 2, '#e0b83f'); }],
  ['HUT_R', hut('#c0453f', '#9a332f')], ['HUT_B', hut('#3f6b8a', '#2c4e66')], ['HUT_G', hut('#4a8f5a', '#376a43')], ['HUT_Y', hut('#e0b83f', '#b8932c')],
  ['SNOWPATH', (c) => { R(c, 0, 0, 16, 16, '#a9b3c2'); speckle(c, ['#98a2b3', '#b8c2d0', '#8d8577'], 22, 92); }],
  ['STREE', (c) => { snow(c); R(c, 7, 12, 2, 4, '#3b2a1e'); R(c, 5, 1, 6, 3, '#1d4a35'); R(c, 3, 4, 10, 4, '#1d4a35'); R(c, 1, 8, 14, 4, '#16352a'); R(c, 6, 0, 4, 2, '#eef3fa'); R(c, 4, 4, 5, 1, '#eef3fa'); R(c, 2, 8, 6, 1, '#eef3fa'); R(c, 10, 8, 3, 1, '#dfe7f2'); }],
  ['SHEDGE', (c) => { snow(c); R(c, 0, 3, 16, 12, '#173a2b'); speckle(c, ['#225440'], 10, 93); R(c, 0, 1, 16, 4, '#eef3fa'); R(c, 0, 15, 16, 1, '#8d99ab'); }],
  ['FENCE', (c) => { snow(c); R(c, 0, 5, 16, 2, '#6a4a33'); R(c, 0, 10, 16, 2, '#6a4a33'); R(c, 3, 2, 3, 13, '#7d5a3e'); R(c, 11, 2, 3, 13, '#7d5a3e'); R(c, 3, 1, 3, 2, '#f4f8fd'); R(c, 11, 1, 3, 2, '#f4f8fd'); R(c, 0, 4, 16, 1, '#eef3fa'); }],
  ['SROOF', (c) => { R(c, 0, 0, 16, 16, '#d5deea'); speckle(c, ['#e6edf6', '#c4cfde'], 18, 94); R(c, 0, 15, 16, 1, '#aab6c7'); }],
  ['BARN', (c) => barn(c)],
  ['BARN_W', (c) => { barn(c); R(c, 4, 3, 8, 9, '#e9e3d0'); R(c, 5, 4, 6, 7, '#f2c76b'); R(c, 7, 4, 1, 7, '#e9e3d0'); }],
  ['BARN_D', (c) => { R(c, 0, 0, 16, 16, '#4a2a22'); for (let x = 0; x < 16; x += 4) R(c, x, 0, 1, 16, '#351d18'); R(c, 0, 3, 16, 2, '#e9e3d0'); R(c, 0, 12, 16, 2, '#e9e3d0'); R(c, 7, 8, 2, 2, '#1b1d24'); }],
  ['SLAMP', (c) => { snow(c); R(c, 7, 4, 2, 11, '#1e2128'); R(c, 5, 1, 6, 3, '#1e2128'); R(c, 6, 2, 4, 2, '#ffe7a0'); R(c, 5, 0, 6, 1, '#f4f8fd'); }],
  ['BTOP', (c) => { R(c, 0, 0, 16, 16, '#2c1d15'); R(c, 0, 0, 16, 1, '#3a271c'); speckle(c, ['#35231a'], 8, 95); }],
  ['BWALL', (c) => bwall(c)],
  ['BWALL_W', (c) => { bwall(c); R(c, 3, 3, 10, 8, '#2c1d15'); R(c, 4, 4, 8, 6, '#8fb0cc'); R(c, 7, 4, 1, 6, '#2c1d15'); }],
  ['BFLOOR', (c) => bfloor(c)],
  ['STRAW', (c) => { R(c, 0, 0, 16, 16, '#a98a45'); speckle(c, ['#c4a55a', '#8f7236', '#dabf74'], 40, 97); }],
  ['STALL', (c) => { bfloor(c); R(c, 0, 1, 16, 14, '#6b4a30'); R(c, 0, 1, 16, 2, '#8a6544'); R(c, 5, 3, 1, 12, '#523722'); R(c, 11, 3, 1, 12, '#523722'); R(c, 0, 14, 16, 2, '#3a271c'); }],
  ['BBARS', (c) => { bfloor(c); R(c, 0, 1, 16, 2, '#8a6544'); for (let x = 1; x < 16; x += 4) R(c, x, 2, 2, 13, '#8c919c'); R(c, 0, 14, 16, 2, '#523722'); }],
  ['PIT', (c) => { R(c, 0, 0, 16, 16, '#0d0a09'); speckle(c, ['#17110e'], 10, 98); R(c, 0, 0, 2, 3, '#4d3524'); R(c, 13, 8, 3, 2, '#4d3524'); R(c, 6, 13, 3, 3, '#241811'); }],
  ['LOFT', (c) => { R(c, 0, 0, 16, 16, '#8a6a45'); for (let y = 3; y < 16; y += 4) R(c, 0, y, 16, 1, '#745737'); speckle(c, ['#c4a55a', '#dabf74'], 12, 99); }],
  ['LOFTEDGE', (c) => { R(c, 0, 0, 16, 16, '#3f2b1d'); R(c, 0, 0, 16, 4, '#9a7850'); R(c, 0, 4, 16, 1, '#2c1d15'); R(c, 3, 5, 3, 11, '#5a3e29'); R(c, 11, 5, 3, 11, '#5a3e29'); }],
  ['BEXIT', (c) => { bfloor(c); R(c, 1, 3, 14, 10, '#8f7236'); R(c, 2, 4, 12, 8, '#c4a55a'); }],
  ['SWALL', (c) => { R(c, 0, 0, 16, 16, '#4a4d52'); [[0, 0, 7, 4], [8, 0, 8, 4], [0, 5, 4, 5], [5, 5, 7, 5], [13, 5, 3, 5], [0, 11, 8, 4], [9, 11, 7, 4]].forEach(([x, y, w, h], i) => R(c, x, y, w, h, ['#6b6f75', '#62666d', '#757a81'][i % 3])); }],
  ['SWALL_W', (c) => { R(c, 0, 0, 16, 16, '#62666d'); R(c, 2, 2, 12, 9, '#33363b'); R(c, 3, 3, 10, 7, '#b9c9dc'); R(c, 7, 3, 1, 7, '#33363b'); R(c, 0, 14, 16, 2, '#4a4d52'); }],
  ['EARTH', (c) => { R(c, 0, 0, 16, 16, '#4f3f31'); speckle(c, ['#5b4a3a', '#443528', '#675544'], 26, 101); }],
  ['TUNW', (c) => { R(c, 0, 0, 16, 16, '#2b2018'); speckle(c, ['#362920', '#221811', '#4a4038'], 18, 102); }],
  ['TUNF', (c) => { R(c, 0, 0, 16, 16, '#6b543d'); speckle(c, ['#775f46', '#5d4833'], 20, 103); }],
  // ---------- Frederiksberg Centret (day 13): the mall at Christmas, the shop fronts, the goldsmith's workshop ----------
  ['MFLOOR', (c) => mfloorC(c)],
  ['MBLOCK', (c) => mfloorC(c)], // looks like the mall floor but is solid: big things are drawn on top as sprites (content/day13.js)
  ['WBLOCK', (c) => { R(c, 0, 0, 16, 16, '#4b5761'); R(c, 0, 0, 8, 8, '#525f6a'); R(c, 8, 8, 8, 8, '#525f6a'); }], // the same for the workshop floor
  ['MWALL', (c) => { R(c, 0, 0, 16, 16, '#e3dccb'); R(c, 0, 0, 16, 2, '#f1ead2'); R(c, 0, 12, 16, 4, '#3a3f4c'); R(c, 0, 12, 16, 1, '#c9a25a'); for (let x = 1; x < 16; x += 4) R(c, x, 6, 1, 1, ['#ff6f6f', '#ffd84a', '#7ad17a', '#6fb6ff'][(x >> 2) % 4]); R(c, 0, 5, 16, 1, '#2e5a3a'); }],
  ['SHOP_BOOK', (c) => shopWin(c, (r) => { for (let x = 2; x < 14; x += 3) { r(x, 5, 2, 8, ['#c0453f', '#3f6b8a', '#e0b83f', '#4a8f5a'][(x / 3) | 0]); r(x, 5, 2, 1, '#f1ead2'); } })],
  ['SHOP_CLOTH', (c) => shopWin(c, (r) => { r(3, 4, 4, 9, '#8a3340'); r(4, 3, 2, 1, '#f0c6a0'); r(9, 4, 4, 9, '#2b3d5c'); r(10, 3, 2, 1, '#f0c6a0'); r(3, 7, 4, 1, '#f1ead2'); })],
  ['SHOP_TOY', (c) => shopWin(c, (r) => { r(2, 9, 4, 4, '#c0453f'); r(3, 8, 2, 1, '#ffd84a'); r(8, 6, 5, 7, '#a8763e'); r(9, 5, 1, 1, '#a8763e'); r(11, 5, 1, 1, '#a8763e'); r(9, 7, 1, 1, '#22252b'); r(11, 7, 1, 1, '#22252b'); r(6, 11, 2, 2, '#3f6bd8'); })],
  ['SHOP_GOLD', (c) => { shopWin(c, (r) => { r(3, 8, 10, 4, '#1b2a3a'); for (let x = 4; x < 13; x += 3) { r(x, 9, 2, 2, '#f2c76b'); r(x, 9, 1, 1, '#fff2a8'); } }); for (let x = 1; x < 16; x += 3) R(c, x, 2, 1, 13, '#6a6e78aa'); R(c, 0, 8, 16, 1, '#6a6e78aa'); }],
  ['SHOP_GOLDDOOR', (c) => { R(c, 0, 0, 16, 16, '#3a3f4c'); R(c, 1, 1, 14, 15, '#14181f'); for (let x = 2; x < 15; x += 2) R(c, x, 1, 1, 15, '#8b8f99'); for (let y = 3; y < 16; y += 4) R(c, 1, y, 14, 1, '#6a6e78'); R(c, 5, 6, 6, 4, '#f1ead2'); R(c, 6, 7, 4, 1, '#2a241b'); R(c, 6, 8, 3, 1, '#c0302a'); }],
  ['SHOP_DOOR', (c) => { R(c, 0, 0, 16, 16, '#3a3f4c'); R(c, 1, 1, 14, 15, '#fff0c8'); R(c, 1, 1, 14, 3, '#ffe0a0'); R(c, 7, 1, 2, 15, '#d8cba8'); R(c, 2, 12, 12, 4, '#e9dcbc'); }],
  ['CAFE_WALL', (c) => { R(c, 0, 0, 16, 16, '#5a3a28'); R(c, 0, 0, 16, 2, '#6f4a34'); R(c, 1, 3, 14, 4, '#3a2418'); for (let x = 2; x < 14; x += 4) { R(c, x, 4, 2, 2, '#e9e3d0'); } R(c, 2, 9, 5, 6, '#8b8f99'); R(c, 3, 10, 3, 2, '#22252b'); R(c, 9, 9, 5, 6, '#8b8f99'); R(c, 10, 10, 3, 2, '#22252b'); R(c, 4, 13, 1, 1, '#c0302a'); R(c, 11, 13, 1, 1, '#c0302a'); }],
  ['CAFE_COUNTER', (c) => { mfloorC(c); R(c, 0, 2, 16, 12, '#7a5536'); R(c, 0, 2, 16, 2, '#e9e3d0'); R(c, 0, 13, 16, 1, '#4f3622'); for (let x = 2; x < 16; x += 5) R(c, x, 6, 3, 5, '#8d6542'); }],
  ['MEXIT', (c) => { mfloorC(c); R(c, 1, 2, 14, 14, '#1b1d24'); R(c, 2, 3, 6, 13, '#9fc0ea55'); R(c, 8, 3, 6, 13, '#9fc0ea55'); R(c, 7, 3, 2, 13, '#3a3f4a'); R(c, 2, 3, 12, 2, '#cfe6ff66'); }],
  ['SERVICEDOOR', (c) => { R(c, 0, 0, 16, 16, '#e3dccb'); R(c, 2, 1, 12, 15, '#5d626d'); R(c, 3, 2, 10, 14, '#6c717d'); R(c, 10, 9, 2, 1, '#c9cdd3'); R(c, 4, 4, 8, 3, '#f2d13a'); R(c, 5, 5, 6, 1, '#22252b'); }],
  ['FACADE', (c) => { R(c, 0, 0, 16, 16, '#2a2f3a'); R(c, 1, 1, 14, 14, '#ffe0a0'); R(c, 1, 1, 14, 5, '#fff0c8'); R(c, 7, 1, 2, 14, '#2a2f3a'); R(c, 1, 8, 14, 1, '#2a2f3a'); R(c, 3, 10, 3, 5, '#c0453f88'); R(c, 10, 11, 3, 4, '#3f6b8a88'); }],
  ['FACADE_TOP', (c) => { R(c, 0, 0, 16, 16, '#3a3f4c'); R(c, 0, 0, 16, 2, '#4a505e'); R(c, 0, 14, 16, 2, '#2a2f3a'); for (let x = 1; x < 16; x += 3) R(c, x, 12, 1, 1, ['#ff6f6f', '#ffd84a', '#7ad17a', '#6fb6ff'][x % 4]); }],
  ['YARDGATE', (c) => { R(c, 0, 0, 16, 16, '#3a3f4c'); for (let y = 1; y < 16; y += 3) R(c, 0, y, 16, 2, '#6a6e78'); R(c, 0, 0, 16, 1, '#8b8f99'); R(c, 3, 6, 10, 4, '#f2d13a'); R(c, 4, 7, 8, 2, '#22252b'); }],
  // ---------- day 15: Bodega Kronen in Næstved, the yard behind it, and Poul Rask's street ----------
  ['BO_WALL', (c) => boWall(c)],
  ['BO_WIN', (c) => { boWall(c); R(c, 2, 1, 12, 9, '#3a2418'); R(c, 3, 2, 10, 7, '#1d2a44'); R(c, 3, 2, 10, 2, '#2b3d5c'); R(c, 7, 2, 2, 7, '#3a2418'); R(c, 3, 5, 10, 1, '#3a2418'); R(c, 4, 7, 2, 1, '#e9eef6'); R(c, 10, 3, 1, 1, '#e9eef6'); R(c, 2, 9, 12, 1, '#c0302a'); }],
  ['BO_SHELF', (c) => { boWall(c); R(c, 0, 1, 16, 11, '#3a2418'); R(c, 0, 5, 16, 1, '#6a4426'); R(c, 0, 11, 16, 1, '#6a4426'); for (let x = 1; x < 16; x += 3) { R(c, x, 2, 2, 3, ['#3f8f5a', '#c0453f', '#e9e3d0', '#c99a3a', '#5fa3c9'][(x / 3) | 0]); R(c, x + (x % 2), 7, 2, 4, ['#7a4a2a', '#3f6b45', '#d9c27a', '#8a3340', '#e9e3d0'][(x / 3) | 0]); R(c, x, 2, 1, 1, '#ffffff66'); } }],
  ['BO_MIRROR', (c) => { boWall(c); R(c, 1, 1, 14, 11, '#c9a25a'); R(c, 2, 2, 12, 9, '#7d93a8'); R(c, 3, 3, 4, 3, '#a9bdd0'); R(c, 9, 7, 3, 2, '#5f7388'); }],
  ['BO_DART', (c) => { boWall(c); R(c, 3, 1, 10, 10, '#16171c'); R(c, 4, 2, 8, 8, '#e9d9a8'); R(c, 4, 2, 8, 1, '#c0302a'); R(c, 4, 9, 8, 1, '#3f8f5a'); R(c, 4, 2, 1, 8, '#3f8f5a'); R(c, 11, 2, 1, 8, '#c0302a'); R(c, 6, 4, 4, 4, '#16171c'); R(c, 7, 5, 2, 2, '#3f8f5a'); R(c, 7, 5, 1, 1, '#c0302a'); }],
  ['BO_CHALK', (c) => { boWall(c); R(c, 1, 1, 14, 11, '#6a4426'); R(c, 2, 2, 12, 9, '#1f2a24'); R(c, 3, 3, 3, 1, '#e9eef6'); R(c, 8, 3, 4, 1, '#e9eef6'); R(c, 3, 6, 2, 1, '#e9eef6aa'); R(c, 9, 6, 2, 1, '#e9eef6aa'); R(c, 3, 8, 5, 1, '#e9eef688'); }],
  ['BO_TV', (c) => { boWall(c); R(c, 0, 1, 16, 10, '#111216'); R(c, 1, 2, 14, 8, '#1d3a6a'); R(c, 2, 3, 8, 2, '#ffd84a'); R(c, 2, 6, 11, 1, '#e9eef6'); R(c, 2, 8, 7, 1, '#e9eef6'); }],
  ['BO_TVR', (c) => { boWall(c); R(c, 0, 1, 16, 10, '#111216'); R(c, 0, 2, 15, 8, '#1d3a6a'); R(c, 3, 3, 9, 4, '#f2c76b'); R(c, 5, 4, 5, 2, '#c0302a'); R(c, 1, 8, 12, 1, '#e9eef6'); }],
  ['BO_FLOOR', (c) => boFloor(c)],
  ['BO_CHAIR', (c) => { boFloor(c); R(c, 4, 3, 8, 3, '#5a3a22'); R(c, 4, 6, 8, 5, '#7a5536'); R(c, 4, 11, 1, 3, '#3a2418'); R(c, 11, 11, 1, 3, '#3a2418'); }],
  ['BO_TABLE', (c) => { boFloor(c); R(c, 3, 13, 10, 2, '#00000055'); R(c, 1, 3, 14, 9, '#5a3a22'); R(c, 2, 2, 12, 9, '#7a5536'); R(c, 2, 2, 12, 1, '#8d6542'); R(c, 4, 4, 3, 4, '#f2c76b'); R(c, 4, 4, 3, 1, '#ffffff'); R(c, 9, 6, 4, 3, '#f1ead2'); R(c, 10, 7, 2, 1, '#22293f'); R(c, 7, 11, 2, 4, '#3a2418'); }],
  ['BO_TABLE2', (c) => { boFloor(c); R(c, 3, 13, 10, 2, '#00000055'); R(c, 1, 3, 14, 9, '#5a3a22'); R(c, 2, 2, 12, 9, '#7a5536'); R(c, 2, 2, 12, 1, '#8d6542'); R(c, 3, 5, 2, 3, '#c99a3a'); R(c, 7, 4, 3, 4, '#f2c76b'); R(c, 7, 4, 3, 1, '#ffffff'); R(c, 11, 4, 2, 2, '#c0302a'); R(c, 7, 11, 2, 4, '#3a2418'); }],
  ['BO_BAR', (c) => boBar(c)],
  ['BO_TAPS', (c) => { boBar(c); R(c, 3, 0, 2, 6, '#c9cdd3'); R(c, 3, 0, 2, 2, '#c0302a'); R(c, 7, 0, 2, 6, '#c9cdd3'); R(c, 7, 0, 2, 2, '#3f8f5a'); R(c, 11, 0, 2, 6, '#c9cdd3'); R(c, 11, 0, 2, 2, '#f2c76b'); }],
  ['BO_WREATH', (c) => { boBar(c); R(c, 2, 3, 12, 5, '#1d4a35'); R(c, 3, 2, 10, 1, '#2b6249'); R(c, 4, 4, 8, 2, '#16352a'); R(c, 4, 6, 2, 1, '#c0302a'); R(c, 10, 3, 2, 1, '#c0302a'); for (const x of [3, 6, 9, 12]) R(c, x, x === 3 ? 0 : -1 + 2, 1, x === 3 ? 4 : 2, '#f1ead2'); R(c, 3, 0, 1, 1, '#ffd84a'); }],
  ['BO_PODIUM', (c) => { boFloor(c); R(c, 0, 2, 16, 12, '#3a2418'); R(c, 0, 2, 16, 2, '#6a4426'); R(c, 2, 4, 7, 5, '#c9cdd3'); R(c, 3, 5, 5, 3, '#5fa3c9'); R(c, 11, 3, 2, 5, '#22252b'); R(c, 11, 2, 2, 2, '#8b8f99'); R(c, 3, 10, 10, 2, '#c0302a'); }],
  ['BO_JUKE', (c) => { boFloor(c); R(c, 2, 1, 12, 14, '#7a2f3a'); R(c, 3, 2, 10, 5, '#f2c76b'); R(c, 4, 3, 8, 3, '#ffe7a0'); R(c, 3, 8, 10, 4, '#2c2c33'); for (let x = 4; x < 12; x += 2) R(c, x, 9, 1, 2, ['#5fa3c9', '#c0453f', '#7ad17a', '#ffd84a'][(x / 2) % 4]); R(c, 2, 14, 12, 1, '#3a2418'); }],
  ['BO_XTREE', (c) => { boFloor(c); R(c, 6, 13, 4, 3, '#8a3340'); R(c, 7, 11, 2, 2, '#3b2a1e'); R(c, 7, 1, 2, 2, '#16352a'); R(c, 6, 3, 4, 2, '#16352a'); R(c, 5, 5, 6, 2, '#1d4a35'); R(c, 4, 7, 8, 2, '#1d4a35'); R(c, 3, 9, 10, 2, '#16352a'); R(c, 7, 0, 2, 1, '#ffd84a'); R(c, 6, 4, 1, 1, '#f2c76b'); R(c, 9, 6, 1, 1, '#c0453f'); R(c, 5, 8, 1, 1, '#5fa3c9'); R(c, 10, 9, 1, 1, '#f2c76b'); }],
  ['BO_EXIT', (c) => { boFloor(c); R(c, 1, 3, 14, 10, '#3b3030'); R(c, 2, 4, 12, 8, '#5a3a3a'); }],
  ['CRATES', (c) => { cobble(c); R(c, 2, 4, 12, 10, '#3a5a8a'); R(c, 2, 4, 12, 2, '#5a7aaa'); for (let x = 3; x < 14; x += 3) R(c, x, 7, 2, 2, '#c9a25a'); R(c, 2, 10, 12, 1, '#2c4466'); R(c, 2, 13, 12, 2, '#00000055'); }],
  ['PAPERBIN', (c) => { cobble(c); R(c, 3, 13, 10, 2, '#00000055'); R(c, 2, 3, 12, 11, '#2b4a7a'); R(c, 1, 2, 14, 3, '#3a5f96'); R(c, 4, 7, 8, 3, '#e9e3d0'); R(c, 5, 8, 6, 1, '#2b4a7a'); }],
  ['CPORT', (c) => { R(c, 0, 0, 16, 16, '#5d626d'); for (let x = 0; x < 16; x += 4) R(c, x, 0, 1, 16, '#4b4f59'); R(c, 0, 14, 16, 2, '#3a3f4a'); }],
  ['CPOST', (c) => { R(c, 0, 0, 16, 16, '#7d8088'); speckle(c, ['#878a92', '#71747c'], 10, 121); R(c, 6, 0, 4, 15, '#3a3f4a'); R(c, 6, 0, 1, 15, '#5d626d'); }],
  ['CPAD', (c) => { R(c, 0, 0, 16, 16, '#7d8088'); speckle(c, ['#878a92', '#71747c', '#dfe7f2'], 14, 122); R(c, 0, 15, 16, 1, '#6a6e78'); }],
  ['TARP_L', (c) => { R(c, 0, 0, 16, 16, '#7d8088'); R(c, 1, 3, 15, 12, '#3a5a3a'); R(c, 2, 2, 14, 2, '#4a6a48'); R(c, 4, 6, 6, 1, '#2c442c'); R(c, 2, 11, 10, 1, '#2c442c'); R(c, 1, 13, 4, 3, '#1b1d24'); R(c, 2, 14, 2, 1, '#5d626d'); R(c, 6, 4, 1, 1, '#dfe7f2'); R(c, 12, 8, 1, 1, '#dfe7f2'); }],
  ['TARP_R', (c) => { R(c, 0, 0, 16, 16, '#7d8088'); R(c, 0, 3, 15, 12, '#3a5a3a'); R(c, 0, 2, 14, 2, '#4a6a48'); R(c, 6, 7, 6, 1, '#2c442c'); R(c, 3, 11, 9, 1, '#2c442c'); R(c, 10, 13, 4, 3, '#1b1d24'); R(c, 12, 14, 2, 1, '#5d626d'); R(c, 3, 5, 1, 1, '#dfe7f2'); }],
  ['MAILBOX', (c) => { R(c, 0, 0, 16, 16, '#1d3a2d'); speckle(c, ['#244636', '#dfe7f2'], 12, 123); R(c, 7, 8, 2, 7, '#3a3f4a'); R(c, 3, 3, 10, 6, '#c0302a'); R(c, 3, 3, 10, 1, '#e0605a'); R(c, 5, 5, 6, 1, '#3a2418'); R(c, 3, 2, 10, 1, '#eef3fa'); }],
  // ---------- day 17: Søndre Campus, drawn after the real place (the big pictures are in content/campusart.js) ----------
  ['KU_LIBWIN', (c) => { wall(c, WALLS.grey); R(c, 1, 2, 14, 12, '#1b1d24'); R(c, 2, 3, 12, 10, '#f2c76b'); }],
  ['KU_LIBWIN_B', (c) => { wall(c, WALLS.grey); R(c, 1, 2, 14, 12, '#1b1d24'); R(c, 2, 3, 12, 10, '#4a3322'); }],
  ...[0, 1, 2].map((i) => [`KU_SIGN${i + 1}`, (c) => { wall(c, WALLS.grey); const ox = -16 * i; R(c, ox + 2, 3, 44, 11, '#0b0c10'); R(c, ox + 3, 4, 42, 9, '#901a1e'); drawText(c, 'BYGNING 22', ox + 4, 6, '#f4f1ea'); }]),
  ['SNOWPILE', (c) => { kuTile(c); R(c, 1, 8, 14, 7, '#c3cede'); R(c, 1, 7, 14, 7, '#cdd7e4'); R(c, 3, 4, 10, 4, '#dbe4ef'); R(c, 5, 3, 6, 2, '#e8eef6'); R(c, 6, 2, 3, 1, '#f4f8fd'); R(c, 1, 14, 14, 1, '#8d99ab'); R(c, 4, 9, 2, 1, '#f4f8fd'); R(c, 10, 6, 2, 1, '#f4f8fd'); R(c, 11, 11, 3, 2, '#aebbcd'); }],
  // outside: the rambla's big slabs, the plaza's carpet of hand-laid tiles, beds, lamps, benches, the fælled
  ['KU_FACADE', (c) => { R(c, 0, 0, 16, 16, '#d6cbb0'); speckle(c, ['#c9bd9f', '#e0d7c2'], 10, 176); }],
  ['KU_DOORF', (c) => { R(c, 0, 0, 16, 16, '#2b3445'); }],
  ['KU_PAVE', (c) => kuPave(c)],
  ['KU_TILE', (c) => kuTile(c)],
  ['KU_HILLBASE', (c) => kuTile(c)],
  ['KU_BED', (c) => { kuTile(c); R(c, 0, 13, 16, 3, '#00000033'); R(c, 0, 3, 16, 11, '#b9b4a8'); R(c, 0, 3, 16, 1, '#d6d2c8'); R(c, 1, 4, 14, 9, '#5a5046'); R(c, 1, 6, 14, 7, '#dfe7f2'); R(c, 2, 5, 12, 2, '#cfd8e4'); const r = rng(177); for (let i = 0; i < 7; i++) { const x = 2 + Math.floor(r() * 11), y = 6 + Math.floor(r() * 5); R(c, x, y - 3, 1, 3, '#b8a77a'); R(c, x - 1, y - 2, 1, 2, '#a8966a'); R(c, x + 1, y - 2, 1, 2, '#c9b98c'); R(c, x, y - 4, 1, 1, '#f4f8fd'); } R(c, 0, 13, 16, 1, '#8c877b'); }],
  ['KU_LAMP', (c) => { kuPave(c); R(c, 5, 14, 6, 2, '#00000044'); R(c, 7, 3, 2, 12, '#3a3d46'); R(c, 7, 3, 1, 12, '#5d626d'); R(c, 6, 13, 4, 2, '#2a2c33'); R(c, 4, 0, 8, 3, '#2a2c33'); R(c, 5, 2, 6, 1, '#fff6d8'); R(c, 4, 0, 8, 1, '#eef3fa'); }],
  ['KU_BENCH2', (c) => { kuTile(c); R(c, 0, 12, 16, 2, '#00000044'); R(c, 2, 10, 3, 3, '#8c919c'); R(c, 11, 10, 3, 3, '#8c919c'); R(c, 0, 5, 16, 6, '#8a6544'); for (let x = 0; x < 16; x += 4) R(c, x, 5, 1, 6, '#6b4a30'); R(c, 0, 5, 16, 1, '#a98058'); R(c, 0, 4, 16, 2, '#eef3fa'); R(c, 3, 3, 4, 1, '#f4f8fd'); R(c, 10, 3, 3, 1, '#f4f8fd'); }],
  ['KU_FAELLED', (c) => { R(c, 0, 0, 16, 16, '#c9d3e0'); speckle(c, ['#d8e1ec', '#b9c4d4', '#e8eef6'], 22, 178); const r = rng(179); for (let i = 0; i < 6; i++) { const x = Math.floor(r() * 15), y = 4 + Math.floor(r() * 11); R(c, x, y - 2, 1, 3, '#8f8a6a'); R(c, x + 1, y - 1, 1, 2, '#a59f7a'); } }],
  ['KU_BIKES', (c) => { kuTile(c); const bike = (x, y, col) => { R(c, x, y + 3, 4, 1, '#22252b'); R(c, x + 6, y + 3, 4, 1, '#22252b'); R(c, x - 1, y + 4, 1, 2, '#22252b'); R(c, x + 4, y + 4, 1, 2, '#22252b'); R(c, x + 5, y + 4, 1, 2, '#22252b'); R(c, x + 10, y + 4, 1, 2, '#22252b'); R(c, x, y + 6, 4, 1, '#22252b'); R(c, x + 6, y + 6, 4, 1, '#22252b'); R(c, x + 2, y + 2, 6, 1, col); R(c, x + 7, y, 1, 3, col); R(c, x + 6, y - 1, 3, 1, '#3a3d46'); R(c, x + 2, y, 3, 1, '#2a2c33'); R(c, x + 2, y - 1, 3, 1, '#eef3fa'); }; bike(3, 3, '#4a8f7a'); bike(2, 9, '#c0453f'); }],
  // the foyer of building 22: polished concrete, white walls with oak slats, steel lockers
  ['KU_XTREE_T', (c) => { kuTile(c); xtree(c, 0); }],
  ['KU_XTREE_B', (c) => { kuTile(c); xtree(c, -16); R(c, 2, 12, 12, 2, '#dfe7f2'); }],
  ['KU_TREE', (c) => { kuTile(c); R(c, 3, 12, 10, 3, '#00000044'); R(c, 4, 11, 8, 3, '#7d786e'); R(c, 5, 11, 6, 2, '#dfe7f2'); R(c, 7, 6, 2, 7, '#4a3a2e'); R(c, 7, 6, 1, 7, '#5f4c3c'); for (const [x, y, w] of [[3, 2, 10], [2, 4, 12], [4, 0, 8], [5, 6, 6]]) R(c, x, y, w, 2, '#3a2e26'); for (const [x, y] of [[3, 1], [6, 0], [10, 1], [2, 3], [12, 3], [5, 5], [9, 4], [7, 2]]) R(c, x, y, 2, 1, '#eef3fa'); }],
  ['KU_FSIDE', (c) => { R(c, 0, 0, 16, 16, '#e6e3dc'); R(c, 0, 0, 2, 16, '#f2f0eb'); R(c, 13, 0, 3, 16, '#a8804e'); R(c, 14, 0, 1, 16, '#8f6a3e'); }],
  ['KU_LSIDE', (c) => { R(c, 0, 0, 16, 16, '#d6cdb8'); R(c, 0, 0, 2, 16, '#e4dccb'); R(c, 12, 0, 4, 16, '#a87a48'); R(c, 13, 0, 1, 16, '#c9a06a'); R(c, 15, 0, 1, 16, '#5a3e29'); }],
  ['KU_PLANT', (c) => { kuFloor(c); R(c, 4, 14, 8, 2, '#00000044'); R(c, 5, 10, 6, 5, '#e6e2d8'); R(c, 5, 10, 6, 1, '#f6f3ec'); for (const [x, y, w, h, col] of [[4, 3, 8, 7, '#2f6b45'], [6, 1, 4, 3, '#3c8456'], [3, 6, 2, 3, '#3c8456'], [11, 5, 2, 3, '#3c8456'], [7, 4, 2, 2, '#5aa36a']]) R(c, x, y, w, h, col); }],
  ['KU_VEND', (c) => { kuFloor(c); R(c, 2, 14, 12, 2, '#00000044'); R(c, 2, 0, 12, 15, '#2a2c33'); R(c, 3, 1, 7, 10, '#16233a'); for (let y = 2; y < 10; y += 3) for (let x = 4; x < 10; x += 2) R(c, x, y, 1, 2, ['#f2c76b', '#7ad17a', '#5fa3c9', '#e0605a'][(x + y) % 4]); R(c, 11, 2, 2, 4, '#7ad1ff'); R(c, 11, 7, 2, 2, '#c9cdd3'); R(c, 4, 12, 6, 2, '#0b0c10'); R(c, 2, 0, 12, 1, '#901a1e'); }],
  ['KU_FFLOOR', (c) => kuFloor(c)],
  ['KU_FWALL', (c) => kuFWall(c)],
  ['KU_LOCKER', (c) => { kuFWall(c); R(c, 1, 0, 14, 15, '#4b5058'); R(c, 1, 0, 14, 1, '#6c717d'); R(c, 8, 0, 1, 15, '#2f333a'); R(c, 1, 7, 14, 1, '#2f333a'); for (const [x, y] of [[2, 1], [9, 1], [2, 8], [9, 8]]) { for (let k = 0; k < 3; k++) R(c, x + 1, y + 1 + k * 2, 4, 1, '#3a3e45'); R(c, x + 5, y + 3, 1, 2, '#c9cdd3'); R(c, x + 1, y, 3, 1, '#e9e3d0'); } R(c, 10, 11, 4, 3, '#901a1e'); R(c, 1, 15, 14, 1, '#2f333a'); }],
  ['KU_LIBDOOR', (c) => { kuFWall(c); R(c, 1, 0, 14, 16, '#8a6544'); R(c, 2, 1, 12, 15, '#1b1d24'); R(c, 3, 2, 10, 14, '#d9b77a'); R(c, 3, 2, 10, 3, '#fff0c8'); for (let x = 4; x < 12; x += 2) R(c, x, 7, 1, 5, ['#8a3340', '#2f4f7a', '#3f6b45', '#c99a3a'][(x / 2) % 4]); R(c, 3, 12, 10, 1, '#5a3e29'); R(c, 7, 2, 2, 14, '#8a6544'); R(c, 3, 2, 10, 14, '#9fc0ea33'); R(c, 13, 6, 2, 3, '#16171c'); R(c, 13, 7, 1, 1, '#7ad17a'); }],
  ['KU_STAIRS', (c) => { kuFloor(c); for (let y = 0; y < 16; y += 3) { R(c, 0, y, 16, 2, '#b08a5a'); R(c, 0, y, 16, 1, '#c9a576'); R(c, 0, y + 2, 16, 1, '#6b5038'); } R(c, 0, 0, 1, 16, '#c9cdd3'); R(c, 15, 0, 1, 16, '#c9cdd3'); R(c, 1, 0, 1, 16, '#9fc0ea55'); R(c, 0, 8, 16, 1, '#c0302a'); R(c, 6, 6, 4, 5, '#f2d13a'); R(c, 7, 7, 2, 1, '#1b1d24'); R(c, 7, 9, 2, 1, '#1b1d24'); }],
  ['KU_BUST', (c) => { kuFloor(c); R(c, 3, 14, 10, 2, '#00000044'); R(c, 4, 9, 8, 6, '#e6e2d8'); R(c, 4, 9, 8, 1, '#f6f3ec'); R(c, 11, 9, 1, 6, '#c9c4b8'); R(c, 5, 11, 6, 1, '#b8b2a4'); R(c, 4, 6, 8, 3, '#c9c4b8'); R(c, 5, 5, 6, 2, '#d6d1c5'); R(c, 6, 1, 4, 5, '#e0dbd0'); R(c, 6, 0, 4, 2, '#b8b2a4'); R(c, 5, 1, 1, 3, '#b8b2a4'); R(c, 10, 1, 1, 3, '#b8b2a4'); R(c, 7, 3, 1, 1, '#8c867a'); R(c, 9, 3, 1, 1, '#8c867a'); R(c, 7, 5, 2, 1, '#a8a294'); }],
  ['KU_NOTICE', (c) => { kuFWall(c); R(c, 0, 1, 16, 11, '#8a6544'); R(c, 1, 2, 14, 9, '#b98a55'); speckle(c, ['#a87a48'], 6, 180); R(c, 2, 3, 5, 4, '#f1ead2'); R(c, 3, 4, 3, 1, '#8a7a5a'); R(c, 3, 5, 2, 1, '#8a7a5a'); for (let x = 2; x < 7; x++) if (x % 2) R(c, x, 7, 1, 1, '#f1ead2'); R(c, 8, 2, 6, 5, '#f6e07a'); R(c, 9, 3, 4, 1, '#8a6a2a'); R(c, 9, 5, 3, 1, '#8a6a2a'); R(c, 3, 8, 4, 2, '#9fd0e8'); R(c, 9, 8, 4, 2, '#e6a3a3'); R(c, 4, 3, 1, 1, '#c03030'); R(c, 10, 2, 1, 1, '#3060c0'); R(c, 10, 8, 1, 1, '#c03030'); }],
  ['KU_FEXIT', (c) => { kuFloor(c); R(c, 0, 1, 16, 15, '#2a2c33'); R(c, 1, 2, 6, 14, '#9fb6d6'); R(c, 9, 2, 6, 14, '#9fb6d6'); R(c, 1, 11, 6, 5, '#dfe7f2'); R(c, 9, 11, 6, 5, '#dfe7f2'); R(c, 1, 2, 14, 2, '#cfe6ff'); R(c, 7, 2, 2, 14, '#3a3f4a'); R(c, 6, 8, 1, 3, '#c9cdd3'); R(c, 9, 8, 1, 3, '#c9cdd3'); }],
  ['KU_IBENCH', (c) => { kuFloor(c); R(c, 1, 13, 14, 2, '#00000044'); R(c, 1, 6, 14, 5, '#b08a5a'); for (let x = 1; x < 15; x += 3) R(c, x, 6, 1, 5, '#8a6a42'); R(c, 1, 6, 14, 1, '#c9a576'); R(c, 2, 11, 1, 3, '#5d626d'); R(c, 13, 11, 1, 3, '#5d626d'); R(c, 4, 7, 3, 2, '#2f4f7a'); }],
  // the study library 22.0.11: blue-grey carpet tiles, oak panelling, oak shelves, green bankers' lamps
  ['KU_LFLOOR', (c) => libFloor(c)],
  ['KU_LWALL', (c) => libWall(c)],
  ['KU_LWIN', (c) => { libWall(c); R(c, 1, 1, 14, 11, '#8a6544'); R(c, 2, 2, 12, 9, '#16233a'); }],
  ['KU_SHELF', (c) => shelfFront(c, 173)],
  ['KU_SHELF2', (c) => shelfFront(c, 174)],
  ['KU_SHELF3', (c) => shelfFront(c, 175)],
  ['KU_SHELFB', (c) => { libFloor(c); R(c, 0, 1, 16, 14, '#4a3322'); R(c, 0, 1, 16, 1, '#6a4a33'); for (let x = 1; x < 16; x += 3) R(c, x, 2, 1, 12, '#3a271c'); R(c, 0, 14, 16, 1, '#00000055'); }],
  ['KU_SILL', (c) => { libFloor(c); R(c, 0, 0, 16, 3, '#e4dccb'); R(c, 0, 3, 16, 1, '#b8ae98'); R(c, 0, 4, 16, 1, '#00000044'); R(c, 1, 5, 14, 8, '#eeeae2'); for (let x = 2; x < 15; x += 2) { R(c, x, 5, 1, 8, '#cfc9bd'); R(c, x + 1, 5, 1, 1, '#ffffff'); } R(c, 13, 13, 2, 2, '#c9cdd3'); R(c, 0, 13, 16, 3, '#2c3646'); R(c, 4, 1, 3, 1, '#b8ae98'); }],
  ['KU_PILLAR', (c) => { libFloor(c); R(c, 1, 14, 14, 2, '#00000055'); R(c, 2, 0, 12, 15, '#a7adb8'); R(c, 2, 0, 4, 15, '#c9cdd3'); R(c, 3, 0, 1, 15, '#dfe2e6'); R(c, 10, 0, 4, 15, '#8c919c'); R(c, 13, 0, 1, 15, '#6c717d'); speckle(c, ['#9aa0aa'], 4, 181); }],
  ['KU_TABLE', (c) => { libFloor(c); R(c, 0, 13, 16, 2, '#00000055'); R(c, 0, 4, 16, 9, '#a87a48'); R(c, 0, 4, 16, 1, '#c9a06a'); R(c, 0, 12, 16, 1, '#7a5530'); for (let x = 2; x < 16; x += 5) R(c, x, 6, 3, 1, '#b8895a'); R(c, 3, 8, 3, 3, '#8a6a2a'); R(c, 4, 2, 1, 7, '#c9a25a'); R(c, 1, 0, 7, 3, '#1f5a32'); R(c, 1, 0, 7, 1, '#2e7a45'); R(c, 2, 3, 5, 1, '#fff2a8'); R(c, 9, 6, 6, 5, '#f6f2e6'); R(c, 12, 6, 1, 5, '#cfc6b0'); for (const y of [7, 9]) { R(c, 10, y, 2, 1, '#8a7a5a'); R(c, 13, y, 1, 1, '#8a7a5a'); } }],
  ['KU_TABLE2', (c) => { libFloor(c); R(c, 0, 13, 16, 2, '#00000055'); R(c, 0, 4, 16, 9, '#a87a48'); R(c, 0, 4, 16, 1, '#c9a06a'); R(c, 0, 12, 16, 1, '#7a5530'); R(c, 1, 5, 8, 6, '#3a3d46'); R(c, 2, 6, 6, 4, '#5f8fc9'); R(c, 3, 7, 3, 1, '#e9eef6'); R(c, 1, 11, 8, 1, '#2a2c33'); R(c, 10, 6, 4, 3, '#f1ead2'); R(c, 11, 9, 4, 3, '#f6f2e6'); R(c, 13, 5, 2, 2, '#e9e3d0'); R(c, 13, 5, 2, 1, '#6a3a1e'); }],
  ['KU_CHAIR', (c) => { libFloor(c); R(c, 4, 13, 8, 2, '#00000044'); R(c, 4, 2, 8, 3, '#8a6544'); R(c, 4, 2, 8, 1, '#a98058'); R(c, 4, 5, 8, 6, '#7a5536'); R(c, 5, 6, 6, 4, '#8a3340'); R(c, 5, 6, 6, 1, '#a8424f'); R(c, 4, 11, 1, 3, '#4f3622'); R(c, 11, 11, 1, 3, '#4f3622'); }],
  ['KU_DESK', (c) => { libFloor(c); R(c, 0, 13, 16, 2, '#00000055'); R(c, 0, 2, 16, 11, '#c9a06a'); R(c, 0, 2, 16, 2, '#e0bc84'); R(c, 0, 12, 16, 1, '#8a6544'); for (let x = 0; x < 16; x += 4) R(c, x, 4, 1, 8, '#b08a5a'); R(c, 2, 5, 5, 3, '#2f4f7a'); R(c, 2, 4, 5, 1, '#8a3340'); R(c, 3, 3, 4, 1, '#3f6b45'); R(c, 10, 6, 3, 2, '#3a271c'); R(c, 11, 5, 1, 1, '#c0302a'); R(c, 13, 8, 2, 2, '#e0b83f'); }],
  ['KU_DESKPC', (c) => { libFloor(c); R(c, 0, 13, 16, 2, '#00000055'); R(c, 0, 2, 16, 11, '#c9a06a'); R(c, 0, 2, 16, 2, '#e0bc84'); R(c, 0, 12, 16, 1, '#8a6544'); R(c, 2, 0, 12, 9, '#16171c'); R(c, 3, 1, 10, 7, '#1c4a6a'); R(c, 3, 1, 10, 1, '#901a1e'); R(c, 4, 3, 6, 1, '#e9eef6'); R(c, 4, 5, 8, 1, '#7ac8f0'); R(c, 4, 6, 5, 1, '#7ac8f0'); R(c, 7, 9, 2, 1, '#16171c'); R(c, 3, 10, 10, 2, '#3a3d46'); for (let x = 4; x < 12; x += 2) R(c, x, 10, 1, 1, '#6c717d'); }],
  ['KU_TROLLEY', (c) => { libFloor(c); R(c, 1, 13, 14, 2, '#00000044'); R(c, 1, 5, 14, 2, '#a7adb8'); R(c, 1, 10, 14, 2, '#a7adb8'); R(c, 1, 1, 1, 12, '#6c717d'); R(c, 14, 1, 1, 12, '#6c717d'); const cols = ['#8a3340', '#2f4f7a', '#3f6b45', '#c99a3a', '#e9e3d0', '#5a3a6a', '#a8563a']; for (let x = 2; x < 14; x += 2) { R(c, x, 1, 2, 4, cols[(x / 2) % 7]); R(c, x, 1, 2, 1, '#ffffff33'); R(c, x, 6 + (x % 3 ? 1 : 0), 2, 4 - (x % 3 ? 1 : 0), cols[(x / 2 + 3) % 7]); } R(c, 2, 13, 2, 2, '#1b1d24'); R(c, 12, 13, 2, 2, '#1b1d24'); }],
  ['KU_COPY', (c) => { libFloor(c); R(c, 1, 14, 14, 2, '#00000055'); R(c, 1, 2, 14, 12, '#dfe2e6'); R(c, 1, 2, 14, 3, '#f1f3f5'); R(c, 2, 5, 12, 1, '#9aa0aa'); R(c, 2, 7, 12, 2, '#5c6066'); R(c, 9, 10, 4, 2, '#2a2c33'); R(c, 10, 10, 1, 1, '#ff8a3a'); R(c, 3, 10, 4, 3, '#c9cdd3'); R(c, 3, 12, 4, 1, '#f6f2e6'); }],

  // ✏️ DAY 18 · Politigården. The gate to Rundgården in the facade on Polititorvet (an arch with an iron grille and a lantern)
  ['PG_GATE_L', (c) => { R(c, 0, 0, 16, 16, '#9a8c6c'); R(c, 0, 0, 16, 1, '#ab9d7c'); R(c, 4, 3, 12, 13, '#14161c'); R(c, 6, 2, 10, 1, '#14161c'); R(c, 8, 1, 8, 1, '#14161c'); R(c, 3, 3, 1, 13, '#7d7258'); R(c, 5, 2, 1, 1, '#7d7258'); R(c, 7, 1, 1, 1, '#7d7258'); for (let x = 6; x < 16; x += 3) R(c, x, 3, 1, 13, '#3a3d46'); R(c, 4, 9, 12, 1, '#3a3d46'); R(c, 6, 6, 10, 3, '#e8b85a33'); R(c, 1, 5, 2, 3, '#e8b85a'); R(c, 1, 4, 2, 1, '#2c2c33'); }],
  ['PG_GATE_R', (c) => { R(c, 0, 0, 16, 16, '#9a8c6c'); R(c, 0, 0, 16, 1, '#ab9d7c'); R(c, 0, 3, 12, 13, '#14161c'); R(c, 0, 2, 10, 1, '#14161c'); R(c, 0, 1, 8, 1, '#14161c'); R(c, 12, 3, 1, 13, '#7d7258'); R(c, 10, 2, 1, 1, '#7d7258'); R(c, 8, 1, 1, 1, '#7d7258'); for (let x = 1; x < 12; x += 3) R(c, x, 3, 1, 13, '#3a3d46'); R(c, 0, 9, 12, 1, '#3a3d46'); R(c, 0, 6, 10, 3, '#e8b85a33'); R(c, 13, 5, 2, 3, '#e8b85a'); R(c, 13, 4, 2, 1, '#2c2c33'); }],
  // Rundgården (the overlay in content/pgart.js draws the floor and the 44 pairs of columns; these lie underneath)
  ['PG_FLOOR', (c) => pgFloor(c, 0)],
  ['PG_ARC', (c) => pgFloor(c, 1)],
  ['PG_RING', (c) => pgFloor(c, 1)],
  ['PG_ROOF', (c) => { R(c, 0, 0, 16, 16, '#3a3f4a'); R(c, 0, 0, 16, 7, '#dfe6ef'); R(c, 0, 7, 16, 1, '#b9c4d2'); speckle(c, ['#cfd8e4', '#eef3f8'], 10, 381); R(c, 0, 12, 16, 1, '#2c3039'); }],
  ['PG_FACE', (c) => pgFace(c, false)],
  ['PG_KDOOR', (c) => { pgFace(c, true); R(c, 3, 4, 10, 12, '#1a1c22'); R(c, 4, 5, 8, 11, '#4a3828'); R(c, 4, 10, 8, 1, '#3a2a1e'); R(c, 10, 9, 1, 2, '#d9c27a'); R(c, 3, 2, 10, 2, '#e9e3d0'); R(c, 4, 2, 8, 1, '#2c2c33'); }],
  ['PG_EXIT', (c) => { R(c, 0, 0, 16, 16, '#14161c'); R(c, 0, 0, 16, 3, '#2a2d36'); for (let y = 4; y < 16; y += 3) R(c, 1, y, 14, 1, '#3a3d46'); }],
  ['PG_TREE', (c) => pgFloor(c, 0)],
  // Kasper's lab in the basement: "Teknisk Efterforskning · Lyd og billede" (no window – nine years and counting)
  ['LAB_WALL', (c) => labWall(c)],
  ['LAB_FLOOR', (c) => labFloor(c)],
  ['LAB_STAIRS', (c) => { R(c, 0, 0, 16, 16, '#1b1d24'); for (let y = 2; y < 16; y += 3) { R(c, 1, y, 14, 2, '#6b7280'); R(c, 1, y, 14, 1, '#8b93a1'); } R(c, 0, 0, 1, 16, '#c9d3c0'); R(c, 15, 0, 1, 16, '#c9d3c0'); R(c, 2, 0, 1, 16, '#d0a020'); }],
  ['LAB_BOARD', (c) => { labWall(c); R(c, 0, 2, 16, 10, '#f4f6f8'); R(c, 0, 2, 16, 1, '#9aa3ad'); R(c, 0, 11, 16, 1, '#9aa3ad'); R(c, 1, 4, 6, 1, '#2f4f9a'); R(c, 1, 6, 9, 1, '#2f4f9a'); R(c, 9, 4, 5, 4, '#ffe680'); R(c, 10, 5, 3, 1, '#8a7a3a'); R(c, 2, 8, 4, 2, '#c0302a'); R(c, 3, 8, 2, 1, '#f4f6f8'); R(c, 0, 12, 16, 1, '#5c6066'); R(c, 4, 12, 3, 1, '#c0302a'); }],
  ['LAB_CLOCK', (c) => { labWall(c); R(c, 4, 2, 8, 8, '#2c2c33'); R(c, 5, 3, 6, 6, '#f4f1ea'); R(c, 7, 4, 1, 3, '#16171c'); R(c, 8, 6, 2, 1, '#16171c'); R(c, 7, 6, 1, 1, '#c0302a'); }],
  ['LAB_POSTER', (c) => { labWall(c); R(c, 2, 1, 12, 11, '#16213a'); R(c, 3, 2, 10, 9, '#22345a'); for (let x = 4; x < 12; x++) R(c, x, 6 - Math.round(Math.sin(x * 1.3) * 2), 1, 1 + Math.abs(Math.round(Math.cos(x) * 3)), '#7ac8f0'); R(c, 4, 9, 8, 1, '#e9eef6'); }],
  ['LAB_RACK_T', (c) => { labWall(c); R(c, 1, 1, 14, 15, '#1b1d24'); R(c, 2, 2, 12, 14, '#26282f'); for (let y = 3; y < 16; y += 3) { R(c, 3, y, 10, 2, '#33363f'); R(c, 4, y, 1, 1, '#4ade80'); R(c, 6, y, 1, 1, y % 2 ? '#fbbf24' : '#4ade80'); R(c, 9, y + 1, 3, 1, '#14161c'); } }],
  ['LAB_RACK', (c) => { labFloor(c); R(c, 1, 0, 14, 14, '#1b1d24'); R(c, 2, 0, 12, 13, '#26282f'); for (let y = 0; y < 12; y += 3) { R(c, 3, y, 10, 2, '#33363f'); R(c, 4, y, 1, 1, '#4ade80'); R(c, 8, y, 1, 1, '#60a5fa'); R(c, 9, y + 1, 3, 1, '#14161c'); } R(c, 1, 14, 14, 2, '#00000066'); R(c, 3, 12, 2, 2, '#f97316'); R(c, 11, 12, 2, 2, '#3b82f6'); }],
  ['LAB_GAP', (c) => { R(c, 0, 0, 16, 16, '#0d0e12'); R(c, 0, 0, 3, 16, '#1b1d24'); R(c, 6, 4, 1, 12, '#f97316'); R(c, 9, 2, 1, 14, '#3b82f6'); R(c, 12, 6, 1, 10, '#facc15'); }],
  ['LAB_DESK', (c) => { labFloor(c); R(c, 0, 13, 16, 2, '#00000055'); R(c, 0, 4, 16, 9, '#6b7280'); R(c, 0, 4, 16, 2, '#9ca3af'); R(c, 0, 12, 16, 1, '#4b5563'); R(c, 1, 0, 6, 6, '#16171c'); R(c, 2, 1, 4, 4, '#14532d'); R(c, 2, 2, 3, 1, '#4ade80'); R(c, 2, 4, 2, 1, '#4ade80'); R(c, 9, 7, 5, 3, '#2c2c33'); R(c, 10, 8, 1, 1, '#9ca3af'); R(c, 12, 8, 1, 1, '#9ca3af'); R(c, 3, 8, 4, 2, '#f4f1ea'); R(c, 3, 8, 4, 1, '#8b5a2b'); }],
  ['LAB_PC', (c) => { labFloor(c); R(c, 0, 13, 16, 2, '#00000055'); R(c, 0, 4, 16, 9, '#6b7280'); R(c, 0, 4, 16, 2, '#9ca3af'); R(c, 0, 12, 16, 1, '#4b5563'); R(c, 0, 0, 16, 7, '#16171c'); R(c, 1, 1, 6, 5, '#0f2742'); R(c, 9, 1, 6, 5, '#0f2742'); for (let x = 1; x < 7; x++) R(c, x, 3 + Math.round(Math.sin(x) * 1.5), 1, 1, '#7ac8f0'); R(c, 10, 2, 4, 1, '#4ade80'); R(c, 10, 4, 3, 1, '#4ade80'); R(c, 4, 9, 8, 2, '#2c2c33'); for (let x = 5; x < 11; x += 2) R(c, x, 9, 1, 1, '#6c717d'); R(c, 13, 9, 2, 2, '#c0302a'); }],
  ['LAB_MIX', (c) => { labFloor(c); R(c, 0, 13, 16, 2, '#00000055'); R(c, 0, 2, 16, 11, '#2c2f38'); R(c, 0, 2, 16, 1, '#4b5060'); for (let x = 1; x < 16; x += 3) { R(c, x, 4, 1, 6, '#14161c'); R(c, x, 5 + (x % 4), 2, 1, '#d1d5db'); R(c, x + 1, 3, 1, 1, ['#4ade80', '#fbbf24', '#ef4444'][x % 3]); } R(c, 0, 11, 16, 1, '#4b5060'); }],
  ['LAB_REEL', (c) => { labFloor(c); R(c, 0, 13, 16, 2, '#00000055'); R(c, 1, 0, 14, 13, '#c9cdd3'); R(c, 1, 0, 14, 1, '#e5e7eb'); for (const x of [2, 9]) { R(c, x, 1, 5, 5, '#2c2c33'); R(c, x + 1, 2, 3, 3, '#6b7280'); R(c, x + 2, 3, 1, 1, '#c9cdd3'); } R(c, 6, 4, 4, 1, '#3a2a1e'); R(c, 3, 8, 10, 2, '#16171c'); R(c, 4, 8, 2, 1, '#ef4444'); R(c, 7, 8, 2, 1, '#4ade80'); R(c, 2, 11, 12, 1, '#9ca3af'); }],
  ['LAB_LOCKER', (c) => { labFloor(c); R(c, 0, 14, 16, 2, '#00000055'); R(c, 1, 0, 14, 14, '#4b6a5a'); R(c, 1, 0, 14, 1, '#6b8a7a'); R(c, 7, 0, 2, 14, '#3a5446'); for (const x of [3, 11]) { R(c, x, 2, 2, 1, '#2c3a33'); R(c, x, 4, 2, 1, '#2c3a33'); R(c, x, 8, 1, 2, '#c9cdd3'); } R(c, 2, 10, 4, 2, '#f4f1ea'); R(c, 10, 10, 4, 2, '#f4f1ea'); }],
  ['LAB_COFFEE', (c) => { labFloor(c); R(c, 0, 14, 16, 2, '#00000055'); R(c, 3, 0, 10, 14, '#2c2c33'); R(c, 3, 0, 10, 1, '#4b5060'); R(c, 5, 2, 6, 3, '#c0302a'); R(c, 6, 3, 4, 1, '#f4f1ea'); R(c, 6, 7, 4, 4, '#14161c'); R(c, 7, 9, 2, 2, '#f4f1ea'); R(c, 7, 9, 2, 1, '#6b4a2e'); R(c, 11, 6, 1, 1, '#4ade80'); }],
  ['LAB_TREE', (c) => { labFloor(c); R(c, 4, 14, 8, 2, '#00000055'); R(c, 6, 11, 4, 4, '#7a4a2a'); R(c, 7, 1, 2, 2, '#2f6b3f'); R(c, 5, 3, 6, 3, '#2f6b3f'); R(c, 4, 6, 8, 3, '#2a5e37'); R(c, 3, 9, 10, 2, '#24532f'); R(c, 7, 0, 2, 1, '#facc15'); for (const [x, y, col] of [[5, 4, '#60a5fa'], [9, 5, '#f472b6'], [6, 7, '#4ade80'], [10, 8, '#60a5fa'], [4, 9, '#facc15'], [8, 9, '#f472b6']]) R(c, x, y, 1, 1, col); R(c, 11, 10, 3, 2, '#9ca3af'); }],
  ['LAB_SOFA', (c) => { labFloor(c); R(c, 0, 14, 16, 2, '#00000055'); R(c, 0, 3, 16, 11, '#7a5a3a'); R(c, 0, 3, 16, 4, '#8a6a4a'); R(c, 0, 7, 16, 1, '#5a3e29'); R(c, 4, 8, 6, 4, '#c0302a'); R(c, 5, 9, 4, 1, '#f4f1ea'); R(c, 11, 4, 3, 2, '#a3a3a3'); }],
  ['LAB_TABLE', (c) => { labFloor(c); R(c, 0, 13, 16, 2, '#00000055'); R(c, 0, 2, 16, 11, '#b8a07a'); R(c, 0, 2, 16, 1, '#d1bd98'); R(c, 0, 12, 16, 1, '#8a7656'); R(c, 2, 4, 5, 3, '#16171c'); R(c, 3, 5, 3, 1, '#7ac8f0'); R(c, 9, 4, 4, 4, '#c9cdd3'); R(c, 10, 5, 2, 2, '#3a2a1e'); R(c, 3, 9, 9, 1, '#ef4444'); R(c, 4, 10, 6, 1, '#3b82f6'); }],
  ['LAB_BOXES', (c) => { labFloor(c); R(c, 0, 14, 16, 2, '#00000055'); R(c, 0, 4, 9, 10, '#b98a52'); R(c, 0, 4, 9, 1, '#d4a76a'); R(c, 7, 1, 9, 13, '#a87a48'); R(c, 7, 1, 9, 1, '#c99a5f'); R(c, 9, 5, 5, 3, '#f4f1ea'); R(c, 10, 6, 3, 1, '#c0302a'); R(c, 2, 8, 5, 1, '#6b4a2e'); }],
  ['KU_GAP', (c) => { libFloor(c); R(c, 0, 0, 16, 16, '#090a0e'); R(c, 0, 0, 3, 16, '#dfe2e6'); R(c, 13, 0, 3, 16, '#b08a5a'); R(c, 3, 13, 10, 3, '#16181e'); R(c, 6, 14, 3, 1, '#2a2c33'); }],
  ['KU_PLAN', (c) => { libFloor(c); R(c, 3, 10, 1, 5, '#3a3f4a'); R(c, 12, 10, 1, 5, '#3a3f4a'); R(c, 2, 14, 12, 1, '#00000044'); R(c, 1, 0, 14, 11, '#1b1d24'); R(c, 2, 1, 12, 9, '#f3f7ef'); R(c, 2, 1, 12, 2, '#3f8a4a'); R(c, 3, 1, 3, 1, '#ffffff'); R(c, 3, 4, 3, 1, '#8a5f3a'); R(c, 3, 6, 3, 1, '#8a5f3a'); R(c, 9, 4, 3, 1, '#8a5f3a'); R(c, 9, 6, 3, 1, '#8a5f3a'); R(c, 3, 9, 10, 1, '#8fc6ea'); R(c, 7, 3, 1, 1, '#c0302a'); }],
  ['KU_LEXIT', (c) => { libFloor(c); R(c, 0, 1, 16, 15, '#8a6544'); R(c, 1, 2, 14, 14, '#1b1d24'); R(c, 2, 3, 5, 13, '#c9a06a'); R(c, 9, 3, 5, 13, '#c9a06a'); R(c, 2, 3, 12, 13, '#9fc0ea33'); R(c, 7, 3, 2, 13, '#5a3e29'); R(c, 5, 0, 6, 2, '#2e8a4a'); R(c, 6, 0, 2, 1, '#ffffff'); R(c, 6, 9, 1, 2, '#c9cdd3'); R(c, 9, 9, 1, 2, '#c9cdd3'); }],
  ['KU_BASKET', (c) => { libFloor(c); R(c, 1, 14, 14, 2, '#00000044'); R(c, 1, 6, 14, 8, '#a8763e'); R(c, 1, 6, 14, 2, '#c99a5a'); for (let x = 2; x < 15; x += 2) R(c, x, 8, 1, 6, '#8a5f3a'); R(c, 3, 7, 10, 4, '#8a3340'); R(c, 4, 8, 3, 1, '#a8424f'); R(c, 9, 9, 3, 1, '#a8424f'); R(c, 5, 3, 6, 2, '#c9a25a'); }],
  ['KU_GLOBE', (c) => { libFloor(c); R(c, 4, 14, 8, 2, '#00000044'); R(c, 7, 11, 2, 3, '#5a3e29'); R(c, 5, 13, 6, 1, '#3a271c'); R(c, 5, 1, 6, 10, '#2f5f8a'); R(c, 4, 2, 8, 8, '#2f5f8a'); R(c, 3, 3, 10, 6, '#2f5f8a'); R(c, 5, 3, 3, 3, '#6a8a4a'); R(c, 9, 5, 2, 3, '#6a8a4a'); R(c, 6, 8, 2, 1, '#8aa86a'); R(c, 4, 3, 2, 1, '#5f8fb9'); R(c, 2, 4, 1, 5, '#c9a25a'); R(c, 13, 3, 1, 5, '#c9a25a'); R(c, 7, 0, 2, 1, '#c9a25a'); }],
  ['KU_XTREE', (c) => { libFloor(c); R(c, 4, 14, 8, 2, '#00000044'); R(c, 6, 13, 4, 3, '#901a1e'); R(c, 7, 11, 2, 2, '#3b2a1e'); R(c, 7, 1, 2, 2, '#16352a'); R(c, 6, 3, 4, 2, '#16352a'); R(c, 5, 5, 6, 2, '#1d4a35'); R(c, 4, 7, 8, 2, '#1d4a35'); R(c, 3, 9, 10, 2, '#16352a'); R(c, 7, 0, 2, 1, '#ffd84a'); R(c, 6, 4, 1, 1, '#f1ead2'); R(c, 9, 6, 1, 1, '#f1ead2'); R(c, 5, 8, 1, 1, '#f1ead2'); R(c, 10, 9, 1, 1, '#f1ead2'); R(c, 7, 7, 1, 1, '#c0302a'); R(c, 4, 10, 1, 1, '#c0302a'); }],
];
// day 17: Søndre Campus
function kuFloor(c) { R(c, 0, 0, 16, 16, '#a9a7a1'); speckle(c, ['#b3b1ab', '#9f9d97', '#bcbab4', '#94928c'], 26, 170); R(c, 0, 15, 16, 1, '#97958f'); R(c, 15, 0, 1, 16, '#9c9a94'); R(c, 3, 3, 5, 1, '#c6c4be'); }
function kuFWall(c) { R(c, 0, 0, 16, 16, '#e6e3dc'); R(c, 0, 0, 16, 2, '#f2f0eb'); R(c, 0, 7, 16, 8, '#a8804e'); for (let x = 0; x < 16; x += 2) { R(c, x, 7, 1, 8, '#8f6a3e'); R(c, x + 1, 7, 1, 1, '#bd9560'); } R(c, 0, 6, 16, 1, '#c9c4b8'); R(c, 0, 15, 16, 1, '#5d4630'); }
function kuPave(c) { R(c, 0, 0, 16, 16, '#8e8c86'); R(c, 0, 0, 8, 8, '#95938d'); R(c, 8, 8, 8, 8, '#95938d'); R(c, 0, 7, 16, 1, '#77756f'); R(c, 7, 0, 1, 16, '#77756f'); R(c, 0, 15, 16, 1, '#77756f'); R(c, 15, 0, 1, 16, '#77756f'); speckle(c, ['#dfe7f2', '#a3a19b', '#e8eef6'], 9, 182); }
function kuTile(c) { const r = rng(183); R(c, 0, 0, 16, 16, '#7f7a70'); for (let y = 0; y < 16; y += 3) for (let x = (y / 3) % 2 ? -2 : 0; x < 16; x += 4) { const xx = Math.max(0, x), w = Math.min(x + 3, 16) - xx; if (w > 0) R(c, xx, y, w, 2, ['#9b958a', '#a39d92', '#948e83', '#a8a296'][Math.floor(r() * 4)]); } speckle(c, ['#dfe7f2', '#e8eef6', '#cfd8e4'], 12, 184); }
function libFloor(c) { R(c, 0, 0, 16, 16, '#3c4a5e'); R(c, 0, 0, 8, 8, '#405069'); R(c, 8, 8, 8, 8, '#405069'); speckle(c, ['#46566e', '#36435a', '#4a5b74'], 24, 171); R(c, 0, 0, 16, 1, '#34405a'); R(c, 0, 0, 1, 16, '#34405a'); }
function libWall(c) { R(c, 0, 0, 16, 16, '#d6cdb8'); R(c, 0, 0, 16, 2, '#e4dccb'); R(c, 0, 9, 16, 7, '#a87a48'); for (let x = 0; x < 16; x += 8) { R(c, x, 9, 1, 6, '#8a6038'); R(c, x + 1, 10, 6, 1, '#b8895a'); } R(c, 0, 9, 16, 1, '#c9a06a'); R(c, 0, 15, 16, 1, '#5a3e29'); }

// ✏️ DAY 18 helpers: Rundgården's Faxe limestone (pale, with snow), the inner facade of Politigården, the basement lab
function pgFloor(c, kind) {
  R(c, 0, 0, 16, 16, kind ? '#8f8a7c' : '#d9d2c0');
  R(c, 0, 0, 16, 1, kind ? '#7c776a' : '#c4bca8'); R(c, 0, 8, 16, 1, kind ? '#7c776a' : '#c4bca8'); R(c, 0, 0, 1, 8, kind ? '#7c776a' : '#c4bca8'); R(c, 8, 8, 1, 8, kind ? '#7c776a' : '#c4bca8');
  speckle(c, kind ? ['#9b968a', '#857f71'] : ['#e8e2d2', '#cbc3ae', '#f2eee6'], 14, kind ? 391 : 392);
}
function pgFace(c, door) {
  R(c, 0, 0, 16, 16, '#c9bfa5'); R(c, 0, 0, 16, 1, '#ddd4bd'); R(c, 0, 15, 16, 1, '#8c8268'); R(c, 0, 7, 16, 1, '#b5ab90');
  if (!door) { R(c, 4, 2, 8, 4, '#2a2620'); R(c, 5, 3, 6, 3, '#f2c66a'); R(c, 7, 3, 1, 3, '#2a2620'); R(c, 4, 9, 8, 5, '#2a2620'); R(c, 5, 10, 6, 4, '#3a3d46'); R(c, 7, 10, 1, 4, '#2a2620'); }
}
function labWall(c) { R(c, 0, 0, 16, 16, '#c9d3c0'); R(c, 0, 0, 16, 2, '#dfe6d6'); R(c, 0, 10, 16, 6, '#7d8f7a'); R(c, 0, 10, 16, 1, '#93a58f'); R(c, 0, 15, 16, 1, '#4b5a49'); R(c, 0, 1, 16, 1, '#8b93a1'); R(c, 0, 3, 16, 1, '#a3abb8'); }
function labFloor(c) { R(c, 0, 0, 16, 16, '#5c6066'); R(c, 0, 0, 8, 8, '#62666d'); R(c, 8, 8, 8, 8, '#62666d'); speckle(c, ['#6c7078', '#53575d'], 16, 393); R(c, 0, 0, 16, 1, '#52565c'); R(c, 0, 0, 1, 16, '#52565c'); }
// an oak bookshelf seen from the front: three rows of spines, title bands, a leaning book, shelf labels
function shelfFront(c, seed) {
  libFloor(c); R(c, 0, 0, 16, 15, '#2c1d15'); R(c, 0, 0, 16, 1, '#c9a06a'); R(c, 0, 0, 1, 15, '#a87a48'); R(c, 15, 0, 1, 15, '#8a6038');
  const r = rng(seed), cols = ['#8a3340', '#2f4f7a', '#3f6b45', '#c99a3a', '#e9e3d0', '#5a3a6a', '#a8563a', '#2c2c33', '#7a8a9a', '#1f5a5a', '#b8b0a0'];
  for (const y of [1, 6, 11]) {
    let x = 1;
    while (x < 15) {
      const w = 1 + Math.floor(r() * 2), h = 3 + Math.floor(r() * 2), ww = Math.min(w, 15 - x), col = cols[Math.floor(r() * cols.length)];
      if (r() < 0.06 && x < 13) { R(c, x, y + 3, 3, 1, col); x += 3; continue; } // a book lying flat
      R(c, x, y + 4 - h, ww, h, col);
      if (h > 3 && r() < 0.6) R(c, x, y + 1, ww, 1, r() < 0.5 ? '#e0b83f' : '#f1ead2'); // a title band
      x += ww + (r() < 0.1 ? 1 : 0);
    }
    R(c, 0, y + 4, 16, 1, '#a87a48'); R(c, 0, y + 4, 16, 1, '#b8895a');
    if (y === 6) R(c, 6, y + 4, 4, 1, '#f1ead2'); // the shelf label
  }
  R(c, 0, 15, 16, 1, '#00000066');
}
// day 15: Bodega Kronen
function boWall(c) { R(c, 0, 0, 16, 16, '#24402f'); for (let x = 2; x < 16; x += 4) R(c, x, 0, 1, 12, '#1d3426'); R(c, 0, 12, 16, 4, '#5a3a22'); R(c, 0, 12, 16, 1, '#8d6542'); R(c, 0, 15, 16, 1, '#3a2418'); }
function boFloor(c) { R(c, 0, 0, 16, 16, '#4f3424'); for (let y = 0; y < 16; y += 4) R(c, 0, y, 16, 1, '#432b1e'); R(c, 4, 0, 1, 4, '#432b1e'); R(c, 11, 4, 1, 4, '#432b1e'); R(c, 2, 8, 1, 4, '#432b1e'); R(c, 9, 12, 1, 4, '#432b1e'); speckle(c, ['#5a3c2a'], 6, 120); }
function boBar(c) { R(c, 0, 0, 16, 16, '#4f3424'); R(c, 0, 4, 16, 10, '#6a4426'); R(c, 0, 4, 16, 2, '#9a7046'); R(c, 0, 6, 16, 1, '#3a2418'); for (let x = 1; x < 16; x += 5) R(c, x, 8, 3, 5, '#5a3a22'); R(c, 0, 14, 16, 2, '#00000055'); }
// day 13: Frederiksberg Centret
function mfloorC(c) { R(c, 0, 0, 16, 16, '#cfc6b2'); R(c, 0, 0, 8, 8, '#d9d1be'); R(c, 8, 8, 8, 8, '#d9d1be'); R(c, 0, 0, 16, 1, '#c2b9a4'); R(c, 0, 0, 1, 16, '#c2b9a4'); R(c, 4, 4, 1, 1, '#ece6d6'); }
function shopWin(c, goods) { R(c, 0, 0, 16, 16, '#3a3f4c'); R(c, 1, 1, 14, 15, '#fff0c8'); R(c, 1, 1, 14, 2, '#ffe0a0'); goods((x, y, w, h, col) => R(c, x, y, w, h, col)); R(c, 1, 14, 14, 2, '#2a2f3a'); }
// day 10: the beach
function sand(c) { R(c, 0, 0, 16, 16, '#c9c0ae'); speckle(c, ['#d8d0c0', '#b8ae9a', '#e8eef6', '#eef3fa'], 24, 111); }
function plank(c) { R(c, 0, 0, 16, 16, '#6b4a30'); for (let x = 0; x < 16; x += 4) R(c, x, 0, 1, 16, '#4d3524'); R(c, 0, 0, 16, 1, '#8a6544'); speckle(c, ['#eef3fa'], 6, 112); }
function kiosk(c) { R(c, 0, 0, 16, 16, '#e9e3d0'); for (let y = 0; y < 16; y += 4) R(c, 0, y, 16, 1, '#c9c2ad'); R(c, 0, 13, 16, 3, '#3f6b8a'); }
function hut(col, dark) { return (c) => { R(c, 0, 0, 16, 16, col); for (let x = 0; x < 16; x += 3) R(c, x, 0, 1, 16, dark); R(c, 4, 4, 8, 12, dark); R(c, 5, 5, 6, 11, col); R(c, 9, 10, 1, 2, '#22252b'); }; }
function snow(c) { R(c, 0, 0, 16, 16, '#cdd7e4'); speckle(c, ['#dbe4ef', '#bfcbdb', '#e8eef6'], 20, 91); }
function barn(c) { R(c, 0, 0, 16, 16, '#7a2f2a'); for (let x = 0; x < 16; x += 4) R(c, x, 0, 1, 16, '#5f2320'); R(c, 0, 0, 16, 1, '#8f3d36'); }
function bwall(c) { R(c, 0, 0, 16, 16, '#5a3f2b'); for (let x = 0; x < 16; x += 4) R(c, x, 0, 1, 16, '#452f20'); R(c, 0, 0, 16, 2, '#6f5038'); R(c, 0, 13, 16, 3, '#3a271c'); }
function bfloor(c) { R(c, 0, 0, 16, 16, '#6f5640'); for (let y = 3; y < 16; y += 4) R(c, 0, y, 16, 1, '#5f4834'); speckle(c, ['#a98a45', '#b89a55', '#7b614a'], 10, 96); }
function timber(c) { R(c, 0, 0, 16, 16, '#d8b878'); speckle(c, ['#c9a868', '#e3c68a'], 14, 81); R(c, 0, 0, 16, 2, '#4a2e1e'); R(c, 0, 14, 16, 2, '#4a2e1e'); R(c, 0, 0, 2, 16, '#4a2e1e'); R(c, 14, 0, 2, 16, '#4a2e1e'); }

export const TILE = {};
TILE_DEFS.forEach(([name], i) => { TILE[name] = i; });

export const SOLID = [
  'WATER', 'TREE', 'HEDGE', 'ROOF', 'ROOF_FLAT', 'LAMP',
  ...WALL_KEYS.flatMap((k) => [`WALL_${k}`, `WINL_${k}`, `WIND_${k}`, `DOOR_${k}`]),
  'SIGN_L', 'SIGN_R', 'BOLLARD', 'CAR_L', 'CAR_R', 'TAXI_L', 'TAXI_R', 'BIKERACK', 'BENCH', 'LAMP_C', 'RAIL', 'TREE_C',
  'IWALL_TOP', 'IWALL', 'IWINDOW', 'BOARD', 'DESK', 'DESK_PC', 'CABINET', 'PLANT', 'COFFEE', 'GLASSWALL', 'ITABLE',
  'PCAR_L', 'PCAR_R', 'RCAR_L', 'RCAR_R', 'BCAR_L', 'BCAR_R', 'GCAR_L', 'GCAR_R', 'TAPE', 'TAPE_S', 'BIN',
  'F_SOFA', 'F_TV', 'F_SHELF', 'F_BED_T', 'F_BED_B', 'F_WARDROBE', 'F_NIGHT', 'F_FRIDGE', 'F_STOVE', 'F_COUNTER',
  'F_TABLE', 'F_CHAIR', 'F_CAL', 'F_DART', 'F_COATS', 'F_DESK', 'F_PLANT', 'F_DRESSER',
  'PV_L', 'PV_R', 'METRO', 'PARAPET', 'PARAPET_V', 'SKYLINE', 'SKYLINE_T', 'TOWER_T', 'TOWER_B',
  'BAR_L', 'BAR_R', 'DJ_L', 'DJ_R', 'HEATER', 'BISTRO', 'BISTRO_CAKE', 'RCHAIR', 'PLANTER', 'SHOUSE', 'SHOUSE_BANNER',
  'BRIDGE', 'PILLAR', 'STOG', 'KIOSK_L', 'KIOSK_R', 'BUSSTOP', 'MONWALL',
  'HSIGN_L', 'HSIGN_R', 'AMB_L', 'AMB_R', 'HWALL', 'HWINDOW', 'CARDREADER', 'HBED_T', 'HBED_B', 'CURTAIN', 'VEND', 'HDESK',
  'ARENA', 'ARENA_LIT', 'POSTER', 'GARDEROBE', 'MERCH', 'FOYERWALL',
  'ROPE', 'POSTER2', 'HALLWALL', 'SEATS_A', 'SEATS_B', 'STAGE', 'STAGE_EDGE', 'LEDWALL', 'SPEAKER', 'BARRIER', 'FOH', 'RIG', 'RIG_LAMPS', 'SEAT_L', 'SEAT_R', 'GATE', 'MIRROR', 'DOCK', 'CATER',
  'CWALL', 'FOAM', 'RWALL', 'RWALL_X', 'BOXES', 'KDESK', 'KSOFA',
  'KIOSK', 'KIOSK_W', 'KIOSK_C', 'HUT_R', 'HUT_B', 'HUT_G', 'HUT_Y',
  'STREE', 'SHEDGE', 'FENCE', 'SROOF', 'BARN', 'BARN_W', 'SLAMP', 'BTOP', 'BWALL', 'BWALL_W', 'STALL', 'BBARS', 'PIT', 'LOFTEDGE', 'SWALL', 'SWALL_W', 'TUNW',
  'MBLOCK', 'WBLOCK', 'MWALL', 'SHOP_BOOK', 'SHOP_CLOTH', 'SHOP_TOY', 'SHOP_GOLD', 'SHOP_GOLDDOOR', 'SHOP_DOOR', 'CAFE_WALL', 'CAFE_COUNTER', 'FACADE', 'FACADE_TOP', 'YARDGATE',
  'TIMBER', 'TIMBER_W', 'TIMBER_D', 'SCLOCK', 'KARTOTEK', 'ARKLAMP', 'ARKREOL', 'ARKREOL_T',
  'PG_RING', 'PG_ROOF', 'PG_FACE', 'PG_TREE', 'LAB_WALL', 'LAB_BOARD', 'LAB_CLOCK', 'LAB_POSTER', 'LAB_RACK_T', 'LAB_RACK', 'LAB_GAP', 'LAB_DESK', 'LAB_PC', 'LAB_MIX', 'LAB_REEL', 'LAB_LOCKER', 'LAB_COFFEE', 'LAB_TREE', 'LAB_SOFA', 'LAB_TABLE', 'LAB_BOXES',
  'KU_XTREE_T', 'KU_XTREE_B', 'KU_TREE', 'KU_FSIDE', 'KU_LSIDE', 'KU_PLANT', 'KU_VEND', 'KU_FACADE', 'KU_HILLBASE', 'KU_BED', 'KU_LAMP', 'KU_BENCH2', 'KU_BIKES', 'KU_LIBWIN', 'KU_LIBWIN_B', 'KU_SIGN1', 'KU_SIGN2', 'KU_SIGN3', 'SNOWPILE', 'KU_FWALL', 'KU_LOCKER', 'KU_STAIRS', 'KU_BUST', 'KU_NOTICE', 'KU_IBENCH', 'KU_LWALL', 'KU_LWIN', 'KU_SHELF', 'KU_SHELF2', 'KU_SHELF3', 'KU_SHELFB', 'KU_SILL', 'KU_PILLAR', 'KU_TABLE', 'KU_TABLE2', 'KU_DESK', 'KU_DESKPC', 'KU_TROLLEY', 'KU_COPY', 'KU_GAP', 'KU_PLAN', 'KU_BASKET', 'KU_GLOBE', 'KU_XTREE',
  'BO_WALL', 'BO_WIN', 'BO_SHELF', 'BO_MIRROR', 'BO_DART', 'BO_CHALK', 'BO_TV', 'BO_TVR', 'BO_TABLE', 'BO_TABLE2', 'BO_BAR', 'BO_TAPS', 'BO_WREATH', 'BO_PODIUM', 'BO_JUKE', 'BO_XTREE', 'CRATES', 'PAPERBIN', 'CPORT', 'CPOST', 'TARP_L', 'TARP_R', 'MAILBOX',
  'F_TABLE_PHONE', 'F_BASKET', 'F_POSTER', 'F_XTREE_T', 'F_XTREE_B', 'F_TOILET', 'F_SINK', 'F_BEDH_L', 'F_BEDH_R', 'F_CLOSET_R', 'F_TV_L', 'F_TV_R', 'F_SOFA_G', 'F_RTABLE', 'F_RTABLE_PHONE', 'F_CHAIR_N', 'F_CHAIR_S', 'F_CHAIR_W', 'F_CHAIR_E', 'F_COUNTER_ESP', 'F_STABLE_L', 'F_STABLE_R', 'F_BEDD_TL', 'F_BEDD_BL', 'F_BEDD_TR', 'F_BEDD_BR', 'F_COUNTER_SINK', 'F_TOILET_R', 'IWIN_SIDE', 'F_SOFA_U', 'F_CHAISE_T', 'F_CHAISE_B', 'F_CLOSET3_L', 'F_CLOSET3_M', 'F_CLOSET3_R',
  ...TRANSIT_SOLID,
].map((n) => TILE[n]);

// ---------- characters ----------
// pal: { skin, hair, top, bottom, long (hair) }
function drawPerson(c, ox, dir, step, p) {
  const P = (x, y, w, h, col) => R(c, ox + x, y, w, h, col);
  const shade = '#00000055';
  P(4, 14, 8, 2, '#00000040'); // shadow
  // legs
  const lA = step === 1 ? 1 : 0, lB = step === 2 ? 1 : 0;
  if (dir === 'left' || dir === 'right') {
    const a = step === 1 ? -1 : step === 2 ? 1 : 0;
    P(6 + a, 12, 2, 3, p.bottom); P(8 - a, 12, 2, 3, p.bottom);
    P(6 + a, 15, 2, 1, '#15161a'); P(8 - a, 15, 2, 1, '#15161a');
  } else {
    P(5, 12, 2, 3 - lA, p.bottom); P(9, 12, 2, 3 - lB, p.bottom);
    P(5, 15 - lA, 2, 1, '#15161a'); P(9, 15 - lB, 2, 1, '#15161a');
  }
  // body
  P(4, 8, 8, 5, p.top); P(4, 12, 8, 1, shade);
  if (dir === 'down' || dir === 'up') { P(3, 8, 1, 4, p.top); P(12, 8, 1, 4, p.top); P(3, 12, 1, 1, p.skin); P(12, 12, 1, 1, p.skin); }
  else if (dir === 'left') { P(7, 9, 2, 3, p.topDark || shade); P(7, 12, 2, 1, p.skin); }
  else { P(7, 9, 2, 3, p.topDark || shade); P(7, 12, 2, 1, p.skin); }
  if (p.accent) P(dir === 'up' ? 4 : 6, 8, dir === 'up' ? 8 : 4, 1, p.accent);
  if (p.blanket) { // day 24: a wool blanket round the shoulders, open at the front
    const b = p.blanket, d = p.blanketDark; if (dir === 'up') { P(3, 8, 10, 5, b); P(3, 10, 10, 1, d); P(3, 12, 10, 1, d); } else if (dir === 'down') { P(3, 8, 3, 5, b); P(10, 8, 3, 5, b); P(3, 10, 3, 1, d); P(10, 10, 3, 1, d); P(3, 12, 3, 1, d); P(10, 12, 3, 1, d); } else { const x = dir === 'left' ? 7 : 3; P(x, 8, 6, 5, b); P(x, 10, 6, 1, d); P(x, 12, 6, 1, d); }
  }
  // head
  P(5, 2, 6, 6, p.skin);
  P(4, 1, 8, 3, p.hair); P(5, 0, 6, 1, p.hair);
  if (dir === 'down') {
    P(4, 3, 1, 3, p.hair); P(11, 3, 1, 3, p.hair);
    if (p.long) { P(4, 4, 1, 5, p.hair); P(11, 4, 1, 5, p.hair); }
    P(6, 5, 1, 1, '#1b1d24'); P(9, 5, 1, 1, '#1b1d24');
    if (p.specs) { // coloured round glasses (Anton): outer sides, inner sides by the nose, top
      const g = p.specs;
      P(4, 5, 1, 1, g.side); P(11, 5, 1, 1, g.side); P(7, 5, 1, 1, g.mid); P(8, 5, 1, 1, g.mid);
      P(5, 4, 2, 1, g.top); P(9, 4, 2, 1, g.top); P(5, 5, 1, 1, '#d6e8f5'); P(10, 5, 1, 1, '#d6e8f5');
    } else if (p.glasses) { P(5, 5, 2, 1, '#cfd3da'); P(9, 5, 2, 1, '#cfd3da'); }
  } else if (dir === 'up') {
    P(4, 1, 8, 6, p.hair); if (p.long) P(4, 6, 8, 3, p.hair);
  } else if (dir === 'left') {
    P(7, 1, 5, 6, p.hair); if (p.long) P(9, 6, 3, 3, p.hair);
    P(5, 5, 1, 1, '#1b1d24');
    if (p.specs) { P(4, 5, 1, 1, p.specs.mid); P(6, 5, 1, 1, p.specs.side); P(5, 4, 1, 1, p.specs.top); }
  } else {
    P(4, 1, 5, 6, p.hair); if (p.long) P(4, 6, 3, 3, p.hair);
    P(10, 5, 1, 1, '#1b1d24');
    if (p.specs) { P(11, 5, 1, 1, p.specs.mid); P(9, 5, 1, 1, p.specs.side); P(10, 4, 1, 1, p.specs.top); }
  }
  if (p.nisse) drawNisse(P, dir);
  else if (p.hue) drawHue(P, dir, p.hue);
  else if (p.gevir) drawGevir(P, dir);
}
// ✏️ day 22: Dorte's rensdyrgevir from the julefrokost (a brown headband with two felt antlers and a little bell)
function drawGevir(P, dir) {
  const b = '#7a4a26', l = '#a8703e', band = '#c4232b';
  const antler = (x) => { P(x, 0, 1, 2, b); P(x - 1, 0, 1, 1, l); P(x + 1, 0, 1, 1, l); };
  P(4, 2, 8, 1, band);
  if (dir === 'left') { antler(8); antler(11); P(10, 3, 1, 1, '#f2c94e'); }
  else if (dir === 'right') { antler(4); antler(7); P(5, 3, 1, 1, '#f2c94e'); }
  else { antler(4); antler(11); if (dir === 'down') P(7, 3, 2, 1, '#f2c94e'); }
}
// ✏️ day 18: the department's nissehue (red, white trim, the tip flopping to one side with a pompom)
function drawNisse(P, dir) {
  const red = '#c4232b', dark = '#8e1a22', white = '#f4f1ea';
  P(5, 0, 6, 1, red); P(4, 1, 8, 1, red); P(4, 2, 8, 1, white); P(5, 1, 2, 1, dark);
  if (dir === 'left') { P(11, 0, 2, 1, red); P(12, 1, 1, 1, red); P(12, 2, 2, 2, white); }
  else if (dir === 'right') { P(3, 0, 2, 1, red); P(3, 1, 1, 1, red); P(2, 2, 2, 2, white); }
  else { P(10, 0, 2, 1, dark); P(11, 1, 2, 1, red); P(12, 2, 1, 1, red); P(12, 3, 2, 2, white); }
}

// ✏️ day 20: Lotte's knitted hat (strikhue) – dark green, a ribbed edge, a little white horse in front and a pompom
function drawHue(P, dir, col) {
  const own = typeof col === 'string', g = own ? col : '#3f6b45', dark = own ? darken(col) : '#2f5236', wool = '#e9e3d0';
  P(5, 0, 6, 1, g); P(4, 1, 8, 1, g); P(4, 2, 8, 1, dark); P(7, 0, 2, 1, wool);
  if (dir === 'down') P(7, 1, 2, 1, wool);
  else if (dir === 'left') P(5, 1, 1, 1, wool);
  else if (dir === 'right') P(10, 1, 1, 1, wool);
}

// ✏️ what the dog can wear (day 9 straw hat, day 10 red scarf, day 17 studenterhue): [x, y, w, h, colour] in a small picture
export const WEAR = {
  scarf: { w: 10, h: 5, px: [[1, 0, 8, 2, '#c0302a'], [2, 0, 1, 2, '#f4f1ea'], [5, 0, 1, 2, '#f4f1ea'], [6, 2, 2, 3, '#c0302a'], [6, 4, 2, 1, '#f4f1ea']] },
  straw: { w: 10, h: 5, px: [[2, 0, 6, 3, '#e0bf62'], [2, 2, 6, 1, '#c0302a'], [0, 3, 10, 1, '#f0d584'], [1, 4, 8, 1, '#b3923f']] },
  stud: { w: 10, h: 5, px: [[2, 0, 6, 2, '#f4f1ea'], [1, 1, 8, 1, '#ffffff'], [2, 2, 6, 1, '#a8202a'], [4, 1, 2, 1, '#e0b83f'], [2, 3, 7, 1, '#16171c'], [3, 4, 5, 1, '#2c2c33']] },
  // ✏️ day 19: the blue rosette from Snejbjerg Rideskole ("Årets hjælper"), pinned on the head, ribbons hanging down
  // ✏️ day 21: Hassan's little police cap from the dog handlers in Ballerup (dark blue, a reflective band, a peak)
  k9: { w: 10, h: 5, px: [[2, 0, 6, 3, '#1f2f4f'], [2, 1, 6, 1, '#d8f032'], [3, 0, 4, 1, '#2b3d5c'], [0, 3, 8, 1, '#16233b'], [1, 4, 6, 1, '#0f1a2e']] },
  // ✏️ day 23: Ole's little nissehue for the dog (red, white trim, a pompom flopping to the side)
  nisse: { w: 10, h: 6, px: [[3, 0, 3, 1, '#c4232b'], [2, 1, 5, 2, '#c4232b'], [3, 1, 2, 1, '#8e1a22'], [1, 3, 8, 2, '#f4f1ea'], [6, 0, 2, 1, '#c4232b'], [8, 0, 2, 2, '#f4f1ea']] },
  // ✏️ day 24: the medal from Krogh, on a red and white ribbon round the neck (worn instead of the scarf)
  medal: { w: 10, h: 7, px: [[1, 0, 8, 1, '#c4232b'], [2, 1, 6, 1, '#f4f1ea'], [4, 2, 2, 1, '#c4232b'], [3, 3, 4, 3, '#f2c94e'], [4, 4, 2, 1, '#fff3b0'], [4, 6, 2, 1, '#b8892e']] },
  roset: { w: 10, h: 7, px: [[3, 0, 4, 1, '#2f5fc0'], [2, 1, 6, 3, '#2f5fc0'], [3, 1, 4, 1, '#5a8ae0'], [4, 2, 2, 1, '#f2c76b'], [3, 4, 1, 3, '#2f5fc0'], [6, 4, 1, 3, '#2f5fc0'], [4, 4, 1, 2, '#c4232b'], [5, 4, 1, 2, '#f4f1ea']] },
};
export const HAT_OFF = { down: [0, -6], up: [0, -6], left: [-4, -6], right: [4, -6] };
export const SCARF_OFF = { down: [0, -1], up: [0, -1], left: [-3, -1], right: [3, -1] };
// which hat and scarf the dog wears now: what it has earned (flags), minus what she took off in the menu (state.dog.hat / .scarf)
export function dogWear(flags, dog) {
  const has = { straw: !!flags.d9_hat, stud: !!flags.d17_hue, roset: !!flags.d19_roset, k9: !!flags.d21_kasket, nisse: !!flags.d23_dognisse };
  const want = dog?.hat;
  const hat = want === 'none' ? null : want && has[want] ? want : has.nisse ? 'nisse' : has.k9 ? 'k9' : has.roset ? 'roset' : has.stud ? 'stud' : has.straw ? 'straw' : null;
  return { hat, scarf: !!(flags.d10_scarf || flags.d24_medalje) && dog?.scarf !== false, medal: !!flags.d24_medalje, has: { ...has, scarf: !!(flags.d10_scarf || flags.d24_medalje) } };
}

export const PEOPLE = {
  player: { skin: '#f0c6a0', hair: '#4a2a18', top: '#8a3340', topDark: '#6d2832', bottom: '#2a2a35', long: true, accent: '#c9a25a' },
  birgitte: { skin: '#e8bf9c', hair: '#c4c4cc', top: '#2b3d5c', bottom: '#1e1f26', glasses: true },
  dorte: { skin: '#f2cfae', hair: '#d9a441', top: '#5f8a63', bottom: '#3a3a48', long: true },
  kasper: { skin: '#d9a888', hair: '#2a1a10', top: '#8a6a3a', bottom: '#33384a' },
  walker1: { skin: '#e9c09b', hair: '#6b4a2e', top: '#3f5f7a', bottom: '#2c2c33' },
  walker2: { skin: '#c99872', hair: '#141414', top: '#7a4a6a', bottom: '#2c2c33', long: true },
  journalist: { skin: '#e3b48f', hair: '#9a5a2a', top: '#a8763e', topDark: '#8a602f', bottom: '#2c2c33', accent: '#d9d4c4' },
  henrik: { skin: '#e6b892', hair: '#8f8f96', top: '#4a4a40', bottom: '#26262c' },
  betjent: { skin: '#d9a888', hair: '#3a2a1e', top: '#1f2f4f', topDark: '#17233b', bottom: '#1b1d24', accent: '#d8f032' },
  nabo: { skin: '#f0d0b4', hair: '#e8e8ec', top: '#7a5a8a', bottom: '#3a3a48', long: true },
  // people on the investigation board
  // ✏️ day 24: Maja and Emil at their wedding
  maja_brud: { skin: '#efc4a0', hair: '#2a1a14', top: '#fbf9f4', topDark: '#e4e0d6', bottom: '#fbf9f4', long: true, accent: '#e78ab0' },
  emil_gom: { skin: '#e3b48f', hair: '#5a3a22', top: '#22304a', topDark: '#1a2438', bottom: '#22304a', accent: '#f4f1ea' },
  birgitte_ude: { skin: '#e8bf9c', hair: '#c4c4cc', top: '#2b3d5c', bottom: '#1e1f26', glasses: true, hue: '#b8323a' }, // day 24: Krogh in a red knitted hat, so she doesn't vanish in the snow
  maja_graa: { skin: '#eec6a8', hair: '#2a1a14', top: '#9298a2', topDark: '#747a85', bottom: '#2a2a35', long: true, blanket: '#8a3340', blanketDark: '#c9a878' }, // day 24: Emil's grey sweater, far too big, and a blanket
  maja: { skin: '#efc4a0', hair: '#2a1a14', top: '#4f7a4a', topDark: '#3d6239', bottom: '#2a2a35', long: true, accent: '#d9d4c4' },
  emil: { skin: '#e3b48f', hair: '#5a3a22', top: '#e9ecef', topDark: '#c9cdd3', bottom: '#2c3e5c', accent: '#5fa3c9' },
  sofie: { skin: '#f2cfae', hair: '#e8c070', top: '#1b1d24', topDark: '#111216', bottom: '#2a2a35', long: true, accent: '#c0453f' },
  lotte: { skin: '#f0c6a0', hair: '#6b4a2e', top: '#c75a5a', topDark: '#a84848', bottom: '#3a4f6a', long: true },
  torben: { skin: '#d9a888', hair: '#b8b0a0', top: '#5a4632', topDark: '#463624', bottom: '#26262c', glasses: true },
  // day 3: the party guests (✏️ tweak their looks here) and the hot-dog man
  jasmina: { skin: '#c68a5c', hair: '#141010', top: '#6a4a8a', topDark: '#553a70', bottom: '#2a2a35', long: true, accent: '#c9a25a' },
  laura: { skin: '#f8e0cc', hair: '#e8c96a', top: '#3f6b45', topDark: '#30553a', bottom: '#3a4f7a', long: true },
  lea: { skin: '#f8e0cc', hair: '#f0da8c', top: '#c99a3a', topDark: '#a57e2e', bottom: '#2a2a35', long: true, accent: '#c0302a' },
  aksel: { skin: '#b07a52', hair: '#141010', top: '#2b3d5c', topDark: '#22314a', bottom: '#16171c' },
  ida: { skin: '#f8e0cc', hair: '#6b4325', top: '#8a3a4a', topDark: '#6e2e3b', bottom: '#2a2a35', long: true },
  // ✏️ William at home on Lærkevej 10 (the cameo in content/intro.js) – tweak to look like you
  william_home: { skin: '#f0c6a0', hair: '#5a3a22', top: '#3f6b45', topDark: '#30553a', bottom: '#2c3e5c' },
  vagt: { skin: '#c99872', hair: '#141414', top: '#2c2c33', topDark: '#1b1d24', bottom: '#1b1d24', accent: '#f2d13a' },
  hanne: { skin: '#f0d0b4', hair: '#b8b8c0', top: '#e9ecef', topDark: '#c9cdd3', bottom: '#e9ecef', accent: '#5fa3c9', glasses: true },
  billet: { skin: '#e3b48f', hair: '#a8462a', top: '#8a3340', topDark: '#6d2832', bottom: '#2a2a35', long: true },
  joern: { skin: '#e9c09b', hair: '#6b6b70', top: '#3f5f7a', topDark: '#30495e', bottom: '#4a5a32' },
  poelse: { skin: '#e9c09b', hair: '#e9ecef', top: '#e9ecef', topDark: '#c9cdd3', bottom: '#2c2c33', accent: '#c0302a' },
  // day 4: the cleaner and the student at the bus stop
  rengoring: { skin: '#e3b48f', hair: '#7a7a80', top: '#3a7a8a', topDark: '#2e6170', bottom: '#2a2a35', accent: '#f2d13a' },
  // day 5: the porter, the patient who wandered off, the paramedic and the girl who misses her dog
  portoer: { skin: '#d9a888', hair: '#3a2a1e', top: '#e9ecef', topDark: '#c9cdd3', bottom: '#2c3e5c' },
  asmussen: { skin: '#f0d0b4', hair: '#f2f2f4', top: '#5f8fc9', topDark: '#4a74a8', bottom: '#5f8fc9' },
  redder: { skin: '#b07a52', hair: '#141010', top: '#3f8a4a', topDark: '#30703a', bottom: '#2a2a35', accent: '#f2d13a' },
  alma: { skin: '#f8e0cc', hair: '#e0b050', top: '#e78ab0', topDark: '#c96f94', bottom: '#e9ecef', long: true },
  student: { skin: '#f0d0b4', hair: '#c4782e', top: '#4a6a3a', topDark: '#3a552e', bottom: '#3a4f7a', glasses: true },
  // Royal Arena (concert.js): the bouncers, the sound engineer, the pit guard, the bartender, the band
  // ✏️ Asta, the singer in Blå Time
  dormand: { skin: '#a8714e', hair: '#141414', top: '#16171c', topDark: '#0e0f12', bottom: '#16171c', accent: '#f2d13a' },
  dormand2: { skin: '#f0d0b4', hair: '#c9a070', top: '#16171c', topDark: '#0e0f12', bottom: '#16171c', accent: '#f2d13a' },
  lydmand: { skin: '#e3b48f', hair: '#6b4a2e', top: '#2c2c33', topDark: '#1b1d24', bottom: '#3a4f7a', glasses: true },
  pitvagt: { skin: '#c99872', hair: '#3a2a1e', top: '#f2d13a', topDark: '#c9a82e', bottom: '#16171c' },
  // ✏️ day 6, the group in the foyer (colours are guesses – change hair/clothes to match the real people)
  // ✏️ Anton's round glasses: green on the outer sides, blue on the inner sides (by the nose), red-pink on top
  anton: { skin: '#f6d2b4', hair: '#c9a070', top: '#3f8a4a', topDark: '#326e3b', bottom: '#3a4f7a', accent: '#4fa3ff', specs: { side: '#3fbf5a', mid: '#3f7bd8', top: '#e85a8a' } },
  alberte: { skin: '#f6d2b4', hair: '#e0c070', top: '#e78ab0', topDark: '#c96f94', bottom: '#2a2a35', long: true },
  tommy: { skin: '#e9c09b', hair: '#6b4a2e', top: '#2b3d5c', topDark: '#22314a', bottom: '#2a2a35', specs: { side: '#8a5a32', mid: '#7a4a28', top: '#5a3420' } }, // ✏️ brownish glasses
  ea: { skin: '#f0c6a0', hair: '#8a5a32', top: '#c99a3a', topDark: '#a87e2e', bottom: '#2a2a35', long: true },
  nanni: { skin: '#f6d2b4', hair: '#6b4a2e', top: '#5f8a63', topDark: '#4a6e4d', bottom: '#3a4f7a' }, // short brown hair
  pia: { skin: '#f0c6a0', hair: '#e0c070', top: '#8a3340', topDark: '#6d2832', bottom: '#2a2a35', long: true, accent: '#e9ecef', glasses: true },
  // the lost-friend quest in the crowd: Freja looks for Nanna (pink wig, yellow jacket, white trousers, arms in the air)
  freja: { skin: '#e3b48f', hair: '#2a1a10', top: '#7a4a9a', topDark: '#5f3a78', bottom: '#3a4f7a', long: true, accent: '#ff4fa3' },
  nanna: { skin: '#f6d2b4', hair: '#ff8fc8', top: '#f2c76b', topDark: '#d9a83e', bottom: '#e9ecef', long: true },
  bartender: { skin: '#f8e0cc', hair: '#7a4a9a', top: '#16171c', topDark: '#0e0f12', bottom: '#16171c', long: true, accent: '#c0407a' },
  asta: { skin: '#f0c6a0', hair: '#5fa3c9', top: '#1b2a4a', topDark: '#13203a', bottom: '#e9ecef', long: true, accent: '#cfe6ff' },
  guitar: { skin: '#f0c6a0', hair: '#141414', top: '#8a3340', topDark: '#6d2832', bottom: '#16171c' },
  bass: { skin: '#a8714e', hair: '#e9ecef', top: '#2b3d5c', topDark: '#22314a', bottom: '#16171c', long: true },
  drums: { skin: '#e9c09b', hair: '#c4782e', top: '#16171c', topDark: '#0e0f12', bottom: '#16171c' },
  // day 8: Gerda in the archive, Egon who sells Christmas trees in Næstved
  gerda: { skin: '#f0d0b4', hair: '#b8582e', top: '#7a6a2e', topDark: '#5f5224', bottom: '#4a3a4a', glasses: true, accent: '#c0453f' },
  // day 10: the kiosk at Sandby Strand. ✏️ Janne and Louis (Jasmina's mom and brother): tweak their looks here
  // day 11: Lotte's mother (and Maja's aunt)
  susanne: { skin: '#f0c6a0', hair: '#9a8270', top: '#6a5a8a', topDark: '#554870', bottom: '#3a3a48', long: true, glasses: true, accent: '#d9d4c4' },
  ruth: { skin: '#eec8a8', hair: '#c0453f', top: '#3f6b8a', topDark: '#2c4e66', bottom: '#e9e3d0', accent: '#e9e3d0', long: true },
  bent: { skin: '#e9b896', hair: '#e9ecef', top: '#e9e3d0', topDark: '#c9c2ad', bottom: '#e9e3d0', accent: '#3f6b8a' },
  grethe: { skin: '#f0d0b4', hair: '#c8c8d0', top: '#d87a9a', topDark: '#b8607e', bottom: '#d87a9a', long: true, glasses: true },
  soren: { skin: '#d9a888', hair: '#3a2a1e', top: '#3f5f8a', topDark: '#304a6c', bottom: '#3f5f8a', accent: '#e0b83f' },
  janne: { skin: '#e3b48f', hair: '#6b4325', top: '#3d7a80', topDark: '#2e6066', bottom: '#2a2a35', long: true, accent: '#c9a25a', glasses: true }, // brown hair, lighter skin than Jasmina, glasses
  louis: { skin: '#c68a5c', hair: '#141010', top: '#2b5c3d', topDark: '#22492f', bottom: '#2c3e5c' }, // like Jasmina, short black hair
  inger: { skin: '#eec8a8', hair: '#d8d4cc', top: '#3f5f8a', topDark: '#304a6c', bottom: '#4a4038', accent: '#c0453f' },
  egon: { skin: '#e3b48f', hair: '#9a3a32', top: '#3f5a3a', topDark: '#30462c', bottom: '#4a3a2a', accent: '#e9e3d0' },
  keys: { skin: '#6e4a32', hair: '#141414', top: '#5f8a63', topDark: '#4a6e4d', bottom: '#16171c', long: true },
  // day 13: Frederiksberg Centret. Bodil the goldsmith (red Christmas hat), Emil's brother Jonas, the gift-wrapping
  // volunteer, the barista, the night guard, a lost boy and his mother, and a few Christmas shoppers
  bodil: { skin: '#f0c6a0', hair: '#c9c9cf', top: '#c0302a', topDark: '#9a2622', bottom: '#2a2a35', long: true, glasses: true, accent: '#f2c76b' },
  jonas: { skin: '#e3b48f', hair: '#5a3a22', top: '#4a5a32', topDark: '#3a4826', bottom: '#2a2a35' },
  pernille: { skin: '#f6d2b4', hair: '#e0c070', top: '#3f6b45', topDark: '#30553a', bottom: '#2a2a35', long: true, accent: '#c0302a' },
  barista: { skin: '#a8714e', hair: '#141414', top: '#1b1d24', topDark: '#111216', bottom: '#5a3a28', accent: '#e9e3d0' },
  natvagt: { skin: '#d9a888', hair: '#3a2a1e', top: '#2c2c33', topDark: '#1b1d24', bottom: '#1b1d24', accent: '#f2d13a', glasses: true },
  oskar: { skin: '#f6d2b4', hair: '#e0b050', top: '#3f6bd8', topDark: '#2f52a8', bottom: '#3f6bd8' },
  mette: { skin: '#f0c6a0', hair: '#8a5a32', top: '#7a4a6a', topDark: '#5f3a52', bottom: '#2c2c33', long: true },
  shop1: { skin: '#e9c09b', hair: '#3a2a1e', top: '#5a3a28', topDark: '#46301f', bottom: '#2c2c33', accent: '#c0302a' },
  shop2: { skin: '#f8e0cc', hair: '#e8c96a', top: '#c99a3a', topDark: '#a57e2e', bottom: '#3a4f7a', long: true },
  shop3: { skin: '#c68a5c', hair: '#141010', top: '#2b3d5c', topDark: '#22314a', bottom: '#16171c', accent: '#e9e3d0' },
  shop4: { skin: '#f0d0b4', hair: '#b8b8c0', top: '#6a4a8a', topDark: '#553a70', bottom: '#2a2a35', glasses: true, long: true },
  shop5: { skin: '#d9a07a', hair: '#6b4325', top: '#c0453f', topDark: '#9a332f', bottom: '#2a2a35' },
  // day 15: Bodega Kronen in Næstved. ✏️ Lis behind the bar, Bjarne the quizmaster (Christmas jumper), Dennis at the dartboard,
  // Kaj and Inge (the quiz team "De Tre Vise Mænd" – there are only two of them tonight), and Else, Rask's neighbour
  lis: { skin: '#f0c6a0', hair: '#d9a441', top: '#2c2c33', topDark: '#1b1d24', bottom: '#2a2a35', long: true, accent: '#c0302a' },
  bjarne: { skin: '#e9b896', hair: '#d9d4c4', top: '#a8323a', topDark: '#8a2830', bottom: '#2c3e5c', glasses: true, accent: '#e9e3d0' },
  dennis: { skin: '#e3b48f', hair: '#3a2a1e', top: '#3f6b8a', topDark: '#30536c', bottom: '#2a2a35', accent: '#f2c76b' },
  kaj: { skin: '#e9c09b', hair: '#c9c9cf', top: '#5a4632', topDark: '#463624', bottom: '#3a3a48' },
  inge: { skin: '#f0d0b4', hair: '#b8b8c0', top: '#3f8a4a', topDark: '#30703a', bottom: '#3a3a48', long: true, glasses: true },
  else: { skin: '#f0d0b4', hair: '#e8e8ec', top: '#6a4a8a', topDark: '#553a70', bottom: '#3a3a48', long: true },
  // ✏️ day 17: Søndre Campus. Mo, the night guard · Niels Ploug, the librarian (since 1989, mustard cardigan, red bow tie) · Signe, a student with a deadline
  rask: { skin: '#e8c2a2', hair: '#d6d8dc', top: '#5a4a3a', topDark: '#463a2e', bottom: '#2f3340', glasses: true }, // day 18: Poul Rask (71), cardigan
  ole: { skin: '#e4b892', hair: '#6b6b72', top: '#1f2f4a', topDark: '#17233a', bottom: '#22252e', accent: '#d9c27a' }, // day 18: Ole, vagtmester in Rundgården
  mo: { skin: '#a8714e', hair: '#141414', top: '#22314a', topDark: '#1a263a', bottom: '#1b1d24', accent: '#f2d13a' },
  niels: { skin: '#f0d0b4', hair: '#e2ddd0', top: '#b08a3a', topDark: '#8f6f2c', bottom: '#3a3a48', glasses: true, accent: '#c0302a' },
  signe: { skin: '#f6d2b4', hair: '#c4782e', top: '#2b5c7a', topDark: '#22495f', bottom: '#2a2a35', long: true, accent: '#e9e3d0' },
  // ✏️ day 19: Snejbjerg. Jytte in Brugsen (red apron) · Kirsten who runs the riding school (big brown cardigan) ·
  // Stine (16), who helps in the stable · Lene Hestbech – Lotte, twenty years later (brown hair, a knitted sweater)
  jytte: { skin: '#f0c6a0', hair: '#b8582e', top: '#c0302a', topDark: '#9a2622', bottom: '#2c3e5c', long: true, glasses: true, accent: '#f4f1ea' },
  kirsten: { skin: '#e9c09b', hair: '#c9c9cf', top: '#5a3a28', topDark: '#46301f', bottom: '#3a4f3a', accent: '#c9a25a' },
  stine: { skin: '#f6d2b4', hair: '#e0c070', top: '#e78ab0', topDark: '#c96f94', bottom: '#3a4f7a', long: true },
  lene: { skin: '#f0c6a0', hair: '#6b4a2e', top: '#3f5a3a', topDark: '#30462c', bottom: '#3a3a48', long: true, accent: '#d9d4c4' },
  // ✏️ days 20–21: Hassan out of uniform (dark jacket, a beanie in the car) · Gunhild in nr. 11, Henrik's neighbour in Glostrup (78, a purple coat)
  hassan: { skin: '#b07a52', hair: '#141010', top: '#2c2c33', topDark: '#1b1d24', bottom: '#2a2a35' },
  gunhild: { skin: '#f0d0b4', hair: '#e2ddd0', top: '#6a3a6a', topDark: '#552e55', bottom: '#3a3a48', long: true, glasses: true },
  // ✏️ day 22: Gitte, the archivist in Politiets personalearkiv (cardigan, reading glasses, grey bob)
  gitte: { skin: '#eac6a6', hair: '#9a9aa2', top: '#7a5a8a', topDark: '#5f456c', bottom: '#2f2f3a', long: true, glasses: true },
};

const DIRS = ['down', 'left', 'right', 'up'];

// ---------- the player's look (chosen in the character creator) ----------
export const LOOK_OPTIONS = {
  hair: [['Mørkebrun', '#4a2a18'], ['Sort', '#141414'], ['Lysebrun', '#8a5a32'], ['Blond', '#e0c070'], ['Rød', '#a8462a'], ['Grå', '#b8b8c0'], ['Lilla', '#7a4a9a']],
  style: [['Langt', 'long'], ['Kort', 'short']],
  skin: [['Lys', '#f6d2b4'], ['Lys-medium', '#f0c6a0'], ['Medium', '#d9a07a'], ['Mørk-medium', '#a8714e'], ['Mørk', '#6e4a32']],
  top: [['Vinrød', '#8a3340'], ['Navy', '#2b3d5c'], ['Skovgrøn', '#3f6b45'], ['Sennep', '#c99a3a'], ['Sort', '#1f2128'], ['Hvid', '#e3e6ea'], ['Lyseblå', '#6a9ac9'], ['Lilla', '#6a4a8a']],
  bottom: [['Mørkegrå', '#2a2a35'], ['Jeans', '#3a4f7a'], ['Sort', '#16171c'], ['Beige', '#a89878'], ['Brun', '#5a3e2a'], ['Olivengrøn', '#4a5a32']],
  glasses: [['Ingen', false], ['Briller', true]],
  accent: [['Intet', ''], ['Guldkæde', '#c9a25a'], ['Rødt tørklæde', '#c0302a'], ['Blåt tørklæde', '#4a7ac9']],
};
// the original character (also used by the "all solved" test build)
export const DEFAULT_LOOK = { hair: '#4a2a18', style: 'long', skin: '#f0c6a0', top: '#8a3340', bottom: '#2a2a35', glasses: false, accent: '#c9a25a' };

const darken = (hex, f = 0.78) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
export function lookToPalette(l) {
  return { skin: l.skin, hair: l.hair, top: l.top, topDark: darken(l.top), bottom: l.bottom, long: l.style === 'long', glasses: !!l.glasses, accent: l.accent || undefined, nisse: !!l.nisse, hue: !!l.hue, gevir: !!l.gevir };
}
export function applyPlayerLook(look) { PEOPLE.player = lookToPalette(look || DEFAULT_LOOK); }

// a picture of a person (for the character creator preview)
export function personDataURL(pal, dir = 'down', scale = 8) {
  const c = document.createElement('canvas'); c.width = TS; c.height = TS;
  drawPerson(c.getContext('2d'), 0, dir, 0, pal);
  const big = document.createElement('canvas'); big.width = TS * scale; big.height = TS * scale;
  const b = big.getContext('2d'); b.imageSmoothingEnabled = false; b.drawImage(c, 0, 0, TS * scale, TS * scale);
  return big.toDataURL();
}

function personTexture(scene, key, pal) {
  const cc = document.createElement('canvas');
  cc.width = TS * 12; cc.height = TS;
  const ctx = cc.getContext('2d');
  DIRS.forEach((dir, di) => [0, 1, 2].forEach((st) => drawPerson(ctx, (di * 3 + st) * TS, dir, st, pal)));
  const tex = scene.textures.addCanvas(key, cc);
  for (let i = 0; i < 12; i++) tex.add(i, 0, i * TS, 0, TS, TS);
  DIRS.forEach((dir, di) => {
    if (!scene.anims.exists(`${key}-${dir}`)) scene.anims.create({ key: `${key}-${dir}`, frames: [1, 0, 2, 0].map((f) => ({ key, frame: di * 3 + f })), frameRate: 8, repeat: -1 });
  });
}
// rebuild the player's sprite after the look changes
export function refreshPlayer(scene) {
  const tex = scene.textures.get('player');
  if (!tex || !tex.context) { personTexture(scene, 'player', PEOPLE.player); return; }
  const ctx = tex.context; ctx.clearRect(0, 0, TS * 12, TS); // redraw in place, so sprites on screen just update
  DIRS.forEach((dir, di) => [0, 1, 2].forEach((st) => drawPerson(ctx, (di * 3 + st) * TS, dir, st, PEOPLE.player)));
  tex.refresh();
}

// ---------- the concert crowd (concert.js) ----------
// one dancing fan: 14 frames (see crowdTextures). Also used for named people in the crowd (concert.js: Nanna and the look-alikes)
export function makeFan(scene, key, pal) {
  if (scene.textures.exists(key)) return;
  const cc = document.createElement('canvas'); cc.width = TS * 14; cc.height = TS;
  const ctx = cc.getContext('2d');
  DIRS.forEach((dir, di) => [0, 1, 2].forEach((st) => drawPerson(ctx, (di * 3 + st) * TS, dir, st, pal)));
  for (const [f, both] of [[12, true], [13, false]]) {
    const ox = f * TS;
    drawPerson(ctx, ox, 'up', 0, pal);
    ctx.clearRect(ox + 3, 8, 1, 5); if (both) ctx.clearRect(ox + 12, 8, 1, 5);
    R(ctx, ox + 3, 3, 1, 5, pal.top); R(ctx, ox + 3, 1, 1, 2, pal.skin);
    if (both) { R(ctx, ox + 12, 3, 1, 5, pal.top); R(ctx, ox + 12, 1, 1, 2, pal.skin); }
  }
  const tex = scene.textures.addCanvas(key, cc);
  for (let k = 0; k < 14; k++) tex.add(k, 0, k * TS, 0, TS, TS);
  DIRS.forEach((dir, di) => {
    if (!scene.anims.exists(`${key}-${dir}`)) scene.anims.create({ key: `${key}-${dir}`, frames: [1, 0, 2, 0].map((f) => ({ key, frame: di * 3 + f })), frameRate: 8, repeat: -1 });
  });
}


// FAN_COUNT palettes, 14 frames each: the usual 12, plus 12 = from behind with both arms up, 13 = one arm up
export const FAN_COUNT = 14;
export function crowdTextures(scene) {
  if (scene.textures.exists('fan0')) return;
  const rand = rng(4711), pick = (a) => a[Math.floor(rand() * a.length)];
  const skins = ['#f6d2b4', '#f0c6a0', '#d9a07a', '#a8714e', '#6e4a32', '#f8e0cc', '#e3b48f'];
  const hairs = ['#2a1a10', '#141414', '#8a5a32', '#e0c070', '#a8462a', '#b8b8c0', '#ff8fc8', '#7a4a9a', '#4fd9ff', '#e9ecef'];
  const tops = ['#c0453f', '#5fa3c9', '#f2c76b', '#e9ecef', '#7a4a9a', '#3f8a4a', '#e78ab0', '#16171c', '#ff4fa3', '#4fd9ff', '#c99a3a', '#2b3d5c'];
  const bottoms = ['#2a2a35', '#3a4f7a', '#16171c', '#a89878', '#e9ecef'];
  for (let i = 0; i < FAN_COUNT; i++) {
    let top = pick(tops);
    const hair0 = pick(hairs);
    if (hair0 === '#ff8fc8' && top === '#f2c76b') top = '#5fa3c9'; // pink hair + yellow top is Nanna's look (concert.js)
    const pal = { skin: pick(skins), hair: hair0, top, topDark: darken(top), bottom: pick(bottoms), long: rand() < 0.55, glasses: rand() < 0.15, accent: rand() < 0.3 ? pick(['#ff4fa3', '#f2d13a', '#4fd9ff', '#ffffff']) : undefined };
    makeFan(scene, `fan${i}`, pal);
  }
  // stage props
  const small = (key, w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); scene.textures.addCanvas(key, c); };
  small('drumkit', 30, 18, (c) => {
    R(c, 0, 12, 30, 6, '#0b0b10'); R(c, 1, 11, 28, 1, '#3a3a48');
    R(c, 10, 6, 10, 10, '#c9cdd3'); R(c, 11, 7, 8, 8, '#8a3340'); R(c, 13, 9, 4, 4, '#f1ead2'); // bass drum
    R(c, 3, 8, 6, 4, '#c9cdd3'); R(c, 4, 9, 4, 2, '#8a3340'); R(c, 21, 8, 6, 4, '#c9cdd3'); R(c, 22, 9, 4, 2, '#8a3340'); // toms
    R(c, 0, 2, 8, 1, '#f2c76b'); R(c, 3, 3, 1, 9, '#6a6f7a'); R(c, 22, 1, 8, 1, '#f2c76b'); R(c, 26, 2, 1, 10, '#6a6f7a'); // cymbals
  });
  small('keyboard', 20, 10, (c) => { R(c, 1, 3, 18, 4, '#16161d'); R(c, 2, 4, 16, 2, '#e9ecef'); for (let x = 3; x < 18; x += 2) R(c, x, 4, 1, 1, '#16161d'); R(c, 3, 7, 1, 3, '#6a6f7a'); R(c, 16, 7, 1, 3, '#6a6f7a'); R(c, 15, 3, 2, 1, '#ff4f4f'); });
  small('mic', 3, 12, (c) => { R(c, 0, 0, 3, 3, '#c9cdd3'); R(c, 1, 3, 1, 9, '#6a6f7a'); });
  small('beam', 40, 240, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 240); g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(0.5, 'rgba(255,255,255,0.28)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(18, 0); c.lineTo(22, 0); c.lineTo(40, 240); c.lineTo(0, 240); c.closePath(); c.fill();
  });
}

// the big LED screen behind the stage: a few pictures it cycles through (w x h in pixels)
export function ledTextures(scene, w, h) {
  if (scene.textures.exists('led0')) return 4;
  const big = (ctx, text, cx, y, scale, col) => {
    const tw = textWidth(text), t = document.createElement('canvas'); t.width = tw; t.height = 7;
    drawText(t.getContext('2d'), text, 0, 2, col);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(t, Math.round(cx - (tw * scale) / 2), y - 2 * scale, tw * scale, 7 * scale);
  };
  const grid = (ctx) => { for (let y = 0; y < h; y += 2) R(ctx, 0, y, w, 1, '#00000044'); for (let x = 0; x < w; x += 2) R(ctx, x, 0, 1, h, '#00000033'); };
  const frames = [
    (c) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#0a1a4a'); g.addColorStop(0.5, '#2a6ac9'); g.addColorStop(1, '#5fd0ff'); c.fillStyle = g; c.fillRect(0, 0, w, h); big(c, 'BLÅ TIME', w / 2, 6, 4, '#ffffff'); },
    (c) => { R(c, 0, 0, w, h, '#1a0a2a'); for (let y = 0; y < h; y += 3) R(c, 0, y, w, 2, y < h / 2 ? '#ff7a3a' : '#c0407a'); c.fillStyle = '#ffd24a'; c.beginPath(); c.arc(w / 2, h * 0.7, h * 0.55, 0, Math.PI * 2); c.fill(); for (let y = Math.round(h * 0.6); y < h; y += 4) R(c, 0, y, w, 1, '#1a0a2a'); },
    (c) => { R(c, 0, 0, w, h, '#05101a'); for (let x = 2; x < w; x += 6) { const bh = 4 + Math.round(Math.abs(Math.sin(x * 0.11) * Math.cos(x * 0.037)) * (h - 6)); R(c, x, h - bh, 4, bh, x % 12 ? '#4fd9ff' : '#b36bff'); } },
    (c) => { R(c, 0, 0, w, h, '#2a0614'); for (let x = 6; x < w; x += 22) { R(c, x, 8, 3, 2, '#ff4f6f'); R(c, x + 4, 8, 3, 2, '#ff4f6f'); R(c, x - 1, 10, 9, 3, '#ff4f6f'); R(c, x + 1, 13, 5, 2, '#ff4f6f'); R(c, x + 3, 15, 1, 1, '#ff4f6f'); } big(c, 'KØBENHAVN', w / 2, h - 9, 2, '#ffe7f0'); },
  ];
  frames.forEach((fn, i) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const ctx = c.getContext('2d'); fn(ctx); grid(ctx); scene.textures.addCanvas(`led${i}`, c); });
  return frames.length;
}

// ---------- the player's dog (chosen in the character creator) ----------
// size: S small, M medium, L large, LONG (dachshund). ear: flop/up. tail: long/plume/curl.
// pattern: where the second colour (mark) goes. Each coat: [name, main colour, mark colour].
export const DOG_BREEDS = {
  labrador: { name: 'Labrador', size: 'M', ear: 'flop', tail: 'long', pattern: 'solid',
    coats: [['Gul', '#d9b36a', '#e9cf94'], ['Sort', '#2a2a30', '#3a3a42'], ['Chokolade', '#6a4026', '#7f5234']] },
  golden: { name: 'Golden retriever', size: 'M', ear: 'flop', tail: 'plume', pattern: 'solid',
    coats: [['Gylden', '#c98a3e', '#e0a85a'], ['Lys', '#e3c48a', '#f0dcb0'], ['Rød', '#a8582e', '#c0703e']] },
  collie: { name: 'Border collie', size: 'M', ear: 'up', tail: 'plume', pattern: 'chest',
    coats: [['Sort/hvid', '#1f1f24', '#eeeeea'], ['Brun/hvid', '#6a4026', '#eeeeea'], ['Blå merle', '#7a8290', '#eeeeea']] },
  schaefer: { name: 'Schæfer', size: 'L', ear: 'up', tail: 'plume', pattern: 'saddle',
    coats: [['Klassisk', '#b8783a', '#1f1f24'], ['Sort', '#1f1f24', '#2c2c33'], ['Hvid', '#e9e4d6', '#d4cdbb']] },
  gravhund: { name: 'Gravhund', size: 'LONG', ear: 'flop', tail: 'long', pattern: 'points',
    coats: [['Rødbrun', '#a8582e', '#a8582e'], ['Sort/tan', '#222226', '#b0703a'], ['Chokolade', '#5a3420', '#b0703a']] },
  mops: { name: 'Mops', size: 'S', ear: 'flop', tail: 'curl', pattern: 'mask',
    coats: [['Fawn', '#d9b886', '#2a2420'], ['Sort', '#222226', '#18181c']] },
  puddel: { name: 'Puddel', size: 'S', ear: 'flop', tail: 'curl', pattern: 'solid', fluffy: true,
    coats: [['Hvid', '#ece8e0', '#ffffff'], ['Abrikos', '#d99a6a', '#ecb98a'], ['Sort', '#26262c', '#3a3a42'], ['Grå', '#9aa0aa', '#b8bcc4']] },
  beagle: { name: 'Beagle', size: 'S', ear: 'flop', tail: 'long', pattern: 'chest', tricolor: true,
    coats: [['Trefarvet', '#a8662e', '#eeeeea'], ['Citron', '#d9b36a', '#eeeeea']] },
};
export const DEFAULT_DOG = { breed: 'labrador', coat: 0, name: 'Bonnie' };
const DOG_SIZES = {
  S: { len: 7, bodyH: 3, legH: 2, sn: 1, chestH: 2 },
  M: { len: 9, bodyH: 4, legH: 3, sn: 2, chestH: 3 },
  L: { len: 9, bodyH: 4, legH: 4, sn: 2, chestH: 3 },
  LONG: { len: 10, bodyH: 3, legH: 2, sn: 1, chestH: 2 },
};
const EYE = '#141418';

export function dogPalette(dog) {
  const d = dog || DEFAULT_DOG;
  const b = DOG_BREEDS[d.breed] || DOG_BREEDS.labrador;
  const [, main, mark] = b.coats[d.coat] || b.coats[0];
  const shade = darken(main, 0.72), light = '#' + [1, 3, 5].map((i) => { const v = parseInt(main.slice(i, i + 2), 16); return Math.round(v + (255 - v) * 0.3).toString(16).padStart(2, '0'); }).join('');
  const p = { ...b, ...DOG_SIZES[b.size], main, mark, shade, light, ear: b.ear, earCol: shade, muzzle: main, feet: main, belly: shade };
  if (b.pattern === 'chest') { p.muzzle = mark; p.feet = mark; p.belly = mark; }
  if (b.pattern === 'points') { p.muzzle = mark; p.feet = mark; p.earCol = main; }
  if (b.pattern === 'mask') { p.muzzle = mark; p.earCol = mark; }
  if (b.pattern === 'saddle') { p.muzzle = d.coat === 0 ? mark : main; p.earCol = d.coat === 0 ? mark : shade; }
  if (b.tricolor) p.saddle = '#26262c';
  return p;
}

// One 16x16 frame. Side views are drawn facing right and mirrored for left.
function drawDog(c, ox, dir, step, p) {
  const flip = dir === 'left';
  const P = (x, y, w, h, col) => R(c, ox + (flip ? 16 - x - w : x), y, w, h, col);
  const { len, bodyH, legH, sn, chestH } = p;
  if (dir === 'left' || dir === 'right') {
    const total = 2 + len + 3 + sn;
    const x0 = Math.floor((16 - total) / 2) + 2, x1 = x0 + len - 1;
    const bodyBot = 13 - legH, bodyTop = bodyBot - bodyH + 1, hx = x1 - 1, hy = bodyTop - 3;
    const a = step === 1 ? 1 : step === 2 ? -1 : 0;
    P(x0 - 1, 14, len + 3, 2, '#00000040');
    // far legs, then body, then near legs
    P(x0 + 1 - a, bodyBot + 1, 1, legH, p.shade); P(x1 + a, bodyBot + 1, 1, legH, p.shade);
    P(x0, bodyTop, len, bodyH, p.main);
    P(x0, bodyBot, len, 1, p.belly);
    if (p.pattern === 'saddle' && p.mark !== p.main) P(x0, bodyTop, len - 2, 2, p.mark);
    if (p.saddle) P(x0 + 1, bodyTop, len - 3, 2, p.saddle);
    if (p.pattern === 'chest') P(x1, bodyTop + 1, 1, bodyH - 1, p.mark);
    P(x0 + a, bodyBot + 1, 1, legH, p.main); P(x1 - 1 - a, bodyBot + 1, 1, legH, p.main);
    P(x0 + a, 13, 1, 1, p.feet); P(x1 - 1 - a, 13, 1, 1, p.feet);
    // tail (wags while walking)
    const w = step === 1 ? -1 : 0;
    if (p.tail === 'curl') { P(x0, bodyTop - 1, 2, 1, p.main); P(x0, bodyTop - 2, 1, 1, p.fluffy ? p.light : p.main); if (p.fluffy) P(x0 - 1, bodyTop - 2, 2, 2, p.light); }
    else if (p.tail === 'plume') { P(x0 - 1, bodyTop, 1, 2, p.main); P(x0 - 2, bodyTop + 1 + w, 1, 2, p.main); P(x0 - 2, bodyTop + 2 + w, 1, 1, p.pattern === 'chest' ? p.mark : p.shade); }
    else { P(x0 - 1, bodyTop, 1, 1, p.main); P(x0 - 2, bodyTop - 1 - w, 1, 1, p.main); if (p.tricolor) P(x0 - 2, bodyTop - 1 - w, 1, 1, p.mark); }
    // head
    P(hx, hy, 4, 4, p.main);
    if (p.fluffy) P(hx, hy - 1, 3, 1, p.light);
    if (sn) P(hx + 4, hy + 2, sn, 2, p.muzzle);
    if (p.pattern === 'mask') P(hx + 3, hy + 1, 1, 3, p.mark);
    if (p.pattern === 'chest') P(hx + 3, hy + 2, 1, 2, p.mark);
    P(hx + 3 + sn, hy + 2, 1, 1, EYE); // nose
    P(hx + 2, hy + 1, 1, 1, EYE); // eye
    if (p.pattern === 'points' && p.mark !== p.main) P(hx + 2, hy, 1, 1, p.mark);
    if (p.ear === 'up') { P(hx + 1, hy - 2, 1, 2, p.earCol); P(hx, hy - 1, 1, 1, p.earCol); }
    else { P(hx, hy, 2, 1, p.earCol); P(hx, hy + 1, 2, 2, p.earCol); }
    if (p.fluffy) for (let y = bodyTop; y < bodyBot; y++) for (let x = x0; x <= x1; x++) if ((x + y) % 3 === 0) P(x, y, 1, 1, p.light);
    return;
  }
  // front (down) and back (up)
  const legTop = 14 - legH, chestTop = legTop - chestH, hy = chestTop - 5;
  const lA = step === 1 ? 1 : 0, lB = step === 2 ? 1 : 0;
  P(4, 14, 8, 2, '#00000040');
  P(6, legTop, 1, legH - lA, p.main); P(9, legTop, 1, legH - lB, p.main);
  P(6, 13 - lA, 1, 1, p.feet); P(9, 13 - lB, 1, 1, p.feet);
  P(6, chestTop, 4, chestH, p.main);
  if (dir === 'down') {
    if (p.pattern === 'chest' || (p.pattern === 'points' && p.mark !== p.main)) P(7, chestTop, 2, chestH, p.mark);
    P(5, hy, 6, 5, p.main);
    if (p.fluffy) P(6, hy - 1, 4, 1, p.light);
    if (p.pattern === 'chest') P(7, hy, 2, 3, p.mark);
    if (p.pattern === 'mask') P(6, hy + 3, 4, 2, p.mark);
    P(7, hy + 3, 2, 2, p.muzzle);
    P(6, hy + 2, 1, 1, EYE); P(9, hy + 2, 1, 1, EYE);
    P(7, hy + 3, 2, 1, EYE); // nose
    if (p.pattern === 'points' && p.mark !== p.main) { P(6, hy + 1, 1, 1, p.mark); P(9, hy + 1, 1, 1, p.mark); }
    if (step) P(step === 1 ? 11 : 4, chestTop, 1, 1, p.main); // tail wagging behind
  } else {
    if (p.pattern === 'saddle' && p.mark !== p.main) P(6, chestTop, 4, chestH, p.mark);
    if (p.saddle) P(6, chestTop, 4, chestH, p.saddle);
    P(5, hy, 6, 5, p.main);
    if (p.fluffy) P(6, hy - 1, 4, 1, p.light);
    const w = step === 1 ? -1 : step === 2 ? 1 : 0;
    const tc = p.fluffy ? p.light : p.main;
    if (p.tail === 'curl') P(7, chestTop, 2, 2, tc);
    else { P(8, chestTop + 1, 1, 2, tc); P(8 + w, chestTop, 1, 1, p.tricolor || p.pattern === 'chest' ? p.mark : tc); }
  }
  if (p.ear === 'up') { P(5, hy - 2, 1, 2, p.earCol); P(6, hy - 1, 1, 1, p.earCol); P(10, hy - 2, 1, 2, p.earCol); P(9, hy - 1, 1, 1, p.earCol); }
  else { P(4, hy, 1, 4, p.earCol); P(11, hy, 1, 4, p.earCol); P(5, hy, 1, 1, p.earCol); P(10, hy, 1, 1, p.earCol); }
}

let DOG = null; // the palette of the player's dog (null = no dog yet)
export function applyDog(dog) { DOG = dog ? dogPalette(dog) : null; }

export function dogDataURL(dog, dir = 'right', scale = 8, wear = null) {
  const c = document.createElement('canvas'); c.width = TS; c.height = TS;
  drawDog(c.getContext('2d'), 0, dir, 0, dogPalette(dog));
  if (wear) { // the creator's preview: the scarf and the hat on top (same offsets as WorldScene.updateHat)
    const g = c.getContext('2d');
    const put = (w, [ox, oy], flip) => { for (const [x, y, ww, h, col] of w.px) { g.fillStyle = col; g.fillRect(flip ? 8 + ox + Math.ceil(w.w / 2) - x - ww : 8 + ox - Math.ceil(w.w / 2) + x, 8 + oy - Math.ceil(w.h / 2) + y, ww, h); } };
    if (wear.scarf) put(wear.medal ? WEAR.medal : WEAR.scarf, SCARF_OFF[dir], dir === 'left');
    if (wear.hat) put(WEAR[wear.hat], HAT_OFF[dir], false);
  }
  const big = document.createElement('canvas'); big.width = TS * scale; big.height = TS * scale;
  const b = big.getContext('2d'); b.imageSmoothingEnabled = false; b.drawImage(c, 0, 0, TS * scale, TS * scale);
  return big.toDataURL();
}

function drawDogFrames(ctx) { DIRS.forEach((dir, di) => [0, 1, 2].forEach((st) => drawDog(ctx, (di * 3 + st) * TS, dir, st, DOG))); }
// create or redraw the 'dog' texture (after the dog is chosen or changed)
export function refreshDog(scene) {
  if (!DOG || !scene) return;
  if (scene.textures.exists('dog')) {
    const tex = scene.textures.get('dog'); tex.context.clearRect(0, 0, TS * 12, TS); drawDogFrames(tex.context); tex.refresh(); return;
  }
  const cc = document.createElement('canvas'); cc.width = TS * 12; cc.height = TS;
  drawDogFrames(cc.getContext('2d'));
  const tex = scene.textures.addCanvas('dog', cc);
  for (let i = 0; i < 12; i++) tex.add(i, 0, i * TS, 0, TS, TS);
  DIRS.forEach((dir, di) => {
    if (!scene.anims.exists(`dog-${dir}`)) scene.anims.create({ key: `dog-${dir}`, frames: [1, 0, 2, 0].map((f) => ({ key: 'dog', frame: di * 3 + f })), frameRate: 10, repeat: -1 });
  });
}

// ---------- build all textures ----------
export function buildTextures(scene) {
  // tileset
  const tc = document.createElement('canvas');
  tc.width = TS * TILE_DEFS.length; tc.height = TS;
  const tctx = tc.getContext('2d');
  TILE_DEFS.forEach(([, fn], i) => { tctx.save(); tctx.translate(i * TS, 0); fn(tctx); tctx.restore(); });
  scene.textures.addCanvas('tiles', tc);

  // characters: 12 frames each (down,left,right,up x idle,step1,step2)
  for (const [key, pal] of Object.entries(PEOPLE)) personTexture(scene, key, pal);
  refreshDog(scene);

  const small = (key, w, h, fn) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); scene.textures.addCanvas(key, c);
  };
  small('mark', 7, 11, (c) => { R(c, 0, 0, 7, 11, '#1b1d24'); R(c, 1, 1, 5, 6, '#ffd84a'); R(c, 1, 8, 5, 2, '#ffd84a'); R(c, 2, 1, 3, 1, '#fff2a8'); });
  small('done', 9, 9, (c) => { R(c, 0, 0, 9, 9, '#1b1d24'); R(c, 1, 1, 7, 7, '#3e8f5a'); R(c, 2, 4, 1, 2, '#fff'); R(c, 3, 5, 1, 1, '#fff'); R(c, 4, 4, 1, 1, '#fff'); R(c, 5, 3, 1, 1, '#fff'); R(c, 6, 2, 1, 1, '#fff'); });
  small('lock', 7, 9, (c) => { R(c, 1, 0, 5, 1, '#1b1d24'); R(c, 1, 0, 1, 4, '#1b1d24'); R(c, 5, 0, 1, 4, '#1b1d24'); R(c, 2, 1, 3, 1, '#9aa0aa'); R(c, 0, 4, 7, 5, '#1b1d24'); R(c, 1, 5, 5, 3, '#9aa0aa'); R(c, 3, 6, 1, 1, '#1b1d24'); });
  small('rain', 1, 5, (c) => { R(c, 0, 0, 1, 5, '#9fb6d6'); });
  small('heart', 7, 6, (c) => { R(c, 1, 0, 2, 1, '#e0405a'); R(c, 4, 0, 2, 1, '#e0405a'); R(c, 0, 1, 7, 2, '#e0405a'); R(c, 1, 3, 5, 1, '#e0405a'); R(c, 2, 4, 3, 1, '#e0405a'); R(c, 3, 5, 1, 1, '#e0405a'); R(c, 1, 1, 1, 1, '#ff9aaa'); });
  small('pixel', 1, 1, (c) => { R(c, 0, 0, 1, 1, '#ffffff'); });
  small('glow', 64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,220,140,0.9)'); g.addColorStop(0.4, 'rgba(255,200,110,0.35)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  });
}

// Portrait for dialogue boxes: head + shoulders of a character, scaled up.
export function portraitDataURL(key) {
  const pal = PEOPLE[key];
  if (!pal) return null;
  const c = document.createElement('canvas'); c.width = TS; c.height = TS;
  drawPerson(c.getContext('2d'), 0, 'down', 0, pal);
  const big = document.createElement('canvas'); big.width = 96; big.height = 96;
  const b = big.getContext('2d'); b.imageSmoothingEnabled = false;
  b.fillStyle = '#16202e'; b.fillRect(0, 0, 96, 96);
  b.drawImage(c, 2, 0, 12, 12, 0, 6, 96, 96);
  return big.toDataURL();
}
