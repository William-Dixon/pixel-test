// ✏️ DAY 24 · pictures laid over the map in Lyndby (lyndby.js): the church, the ice, the summer house's lights and wreath,
// the carport, the flagpole, the jetty; the annex; Birthe's living room (table laid for two); the bunker; the wedding.
import { state } from '../state.js';
const TS = 16;
const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
function tex(scene, key, w, h, draw) {
  if (!scene.textures.exists(key)) { const t = scene.textures.createCanvas(key, w, h); draw(t.getContext('2d'), w, h); t.refresh(); }
  return key;
}
const pic = (scene, key, x, y, w, h, draw, d = 2) => scene.add.image(x * TS, y * TS, tex(scene, key, w, h, draw)).setOrigin(0).setDepth(d);
const sorted = (scene, key, x, y, w, h, draw) => scene.add.image(x, y, tex(scene, key, w, h, draw)).setOrigin(0.5, 1).setDepth(10 + y / 1000);
const F = (k) => !!(state.solved[24] || state.flags[`d24_${k}`]);
const flick = (scene, o, to = 0.6, ms = 260) => scene.tweens.add({ targets: o, alpha: to, duration: ms, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
const rnd = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

export function lyndDecor(scene, area) { ({ outside: church, vejen: road, grunden: plot, anneks: annex, hus: house, bunker, bryllup: wedding })[area]?.(scene); }

// Kirke Hyllinge Kirke: whitewashed, red tiles, the big west tower from 1763 with stepped gables and twin sound holes
function drawChurch(g, summer) {
  const wh = '#e9e6dc', sh = '#c9c6bd', red = '#a8472f', rd = '#8a3824', sn = '#e9f0f8';
  const gr = summer ? ['#5f8f4a', '#6d9f56', '#527f3f'] : ['#c3cede', '#cdd7e5', '#b7c3d6'], q = rnd(9); R(g, 0, 0, 272, 80, gr[0]); for (let i = 0; i < 900; i++) R(g, Math.floor(q() * 271), Math.floor(q() * 80), 2, 1, gr[1 + (i % 2)]);
  // nave + chancel roof
  R(g, 74, 18, 122, 34, red); for (let y = 21; y < 52; y += 4) R(g, 74, y, 122, 1, rd); R(g, 74, 16, 122, 3, '#7a3020');
  R(g, 196, 28, 66, 26, red); for (let y = 31; y < 54; y += 4) R(g, 196, y, 66, 1, rd);
  R(g, 74, 52, 122, 28, wh); R(g, 74, 76, 122, 4, sh); R(g, 196, 54, 66, 26, wh); R(g, 196, 76, 66, 4, sh); R(g, 194, 40, 3, 40, sh);
  for (const x of [82, 154, 176, 212, 238]) { R(g, x - 1, 57, 10, 15, sh); R(g, x, 58, 8, 14, summer ? '#5a7a92' : '#ffcf7a'); R(g, x + 3, 58, 1, 14, '#6a5a4a'); R(g, x, 64, 8, 1, '#6a5a4a'); R(g, x + 1, 56, 6, 1, sh); }
  // porch (våbenhus) with the door
  R(g, 106, 38, 36, 42, wh); for (let i = 0; i < 5; i++) R(g, 106 + i * 4, 38 - i * 4, 36 - i * 8, 5, wh); R(g, 140, 40, 2, 40, sh);
  R(g, 113, 54, 22, 26, '#7a5a3e'); R(g, 115, 52, 18, 3, '#7a5a3e'); R(g, 123, 54, 2, 26, '#4a3626'); R(g, 121, 66, 2, 3, '#d9b45e'); R(g, 126, 66, 2, 3, '#d9b45e'); R(g, 122, 28, 4, 8, '#3a3a44');
  // the tower
  R(g, 6, 14, 68, 66, wh); R(g, 70, 14, 4, 66, sh); R(g, 6, 76, 68, 4, sh);
  for (let i = 0; i < 6; i++) R(g, 6 + i * 5, 14 - (i + 1) * 2, 68 - i * 10, 3, wh);
  for (const x of [26, 44]) { R(g, x, 26, 9, 14, '#2a2e3a'); R(g, x + 1, 25, 7, 1, '#2a2e3a'); R(g, x + 4, 26, 1, 14, sh); }
  R(g, 33, 48, 14, 14, '#2a3040'); R(g, 35, 50, 10, 10, '#f4f1ea'); R(g, 40, 51, 1, 5, '#22252b'); R(g, 40, 55, 3, 1, '#22252b');
  R(g, 39, 0, 1, 4, '#d9b45e'); R(g, 36, 1, 7, 1, '#d9b45e');
  if (!summer) { R(g, 74, 16, 122, 9, sn); R(g, 196, 27, 66, 7, sn); for (let i = 0; i < 26; i++) R(g, 74 + ((i * 37) % 186), 26 + ((i * 11) % 9) + (i % 3) * 4, 6 + (i % 5) * 2, 2, sn); for (let i = 0; i < 6; i++) { R(g, 6 + i * 5, 12 - i * 2, 5, 2, sn); R(g, 69 - i * 5, 12 - i * 2, 5, 2, sn); } for (let i = 0; i < 5; i++) R(g, 106 + i * 4, 37 - i * 4, 36 - i * 8, 2, sn); }
}
function church(scene) {
  pic(scene, 'ly_church', 8, 1, 17 * TS, 5 * TS, (g) => drawChurch(g, false));
  for (const x of [87, 159, 181, 217, 243]) flick(scene, scene.addGlow(8 * TS + x, TS + 66, 0.5, 0.45), 0.25, 1700);
  for (const [x, y] of [[4, 5], [6, 7], [27, 4], [29, 7], [26, 7], [3, 8]]) sorted(scene, 'ly_grav', x * TS + 8, y * TS + 14, 12, 14, (g) => { R(g, 1, 3, 10, 11, '#6b7078'); R(g, 2, 1, 8, 3, '#7d828a'); R(g, 1, 0, 10, 3, '#e9f0f8'); R(g, 3, 6, 6, 1, '#4a4f58'); R(g, 3, 8, 6, 1, '#4a4f58'); });
  for (const x of [15 * TS - 3, 17 * TS + 3]) { sorted(scene, 'ly_lant', x, 8 * TS, 8, 12, (g) => { R(g, 1, 2, 6, 9, '#22252b'); R(g, 2, 4, 4, 5, '#ffd884'); R(g, 2, 0, 4, 2, '#22252b'); }); flick(scene, scene.addGlow(x, 8 * TS - 6, 0.6, 0.6), 0.35); }
  scene.addGlow(27 * TS, 13 * TS + 6, 0.5, 0.18, 0xffe0b0); // someone is sitting in Krogh's car
}
function road(scene) { // a lit star in one empty house (a timer), snow-covered garden things
  for (const [x, y] of [[50, 21], [84, 25], [30, 23], [15, 23]]) sorted(scene, 'ly_sled', x * TS, y * TS, 16, 9, (g) => { R(g, 2, 2, 12, 3, '#a53a2a'); R(g, 2, 1, 12, 2, '#e9f0f8'); R(g, 1, 7, 14, 1, '#8c919c'); R(g, 3, 5, 1, 2, '#8c919c'); R(g, 12, 5, 1, 2, '#8c919c'); });
  // the road sign at the first side road
  sorted(scene, 'ly_sign', 77 * TS - 4, 9 * TS + 2, 40, 22, (g) => { R(g, 19, 9, 2, 13, '#8c919c'); R(g, 0, 0, 40, 10, '#f4f4f0'); R(g, 0, 0, 40, 1, '#c4232b'); R(g, 0, 9, 40, 1, '#c4232b'); for (let i = 0; i < 13; i++) R(g, 2 + i * 3, 3 + (i % 3 === 0 ? 0 : 1), 2, i % 4 === 1 ? 5 : 4, '#c4232b'); });
}
function ice(g, w, h) {
  const r = rnd(4711); R(g, 0, 0, w, h, '#8fabc2');
  for (let i = 0; i < w * h / 26; i++) R(g, Math.floor(r() * w), Math.floor(r() * h), 2, 1, ['#9db7cc', '#7f9cb6', '#b5cadb'][i % 3]);
  for (let i = 0; i < 26; i++) { let x = r() * w, y = r() * h; for (let k = 0; k < 24; k++) { R(g, Math.floor(x), Math.floor(y), 2, 1, '#dbe8f2'); x += r() * 4 - 1.5; y += r() * 3 - 1; } }
  for (let i = 0; i < 20; i++) R(g, Math.floor(r() * w), Math.floor(r() * h), 8 + Math.floor(r() * 22), 2, '#e4ecf5');
}
function plot(scene) {
  const rows = scene.area.rows, H = rows.length;
  // the fjord, frozen: tile by tile so the shoreline follows the map
  scene.add.image(0, 0, tex(scene, 'ly_ice', 13 * TS, H * TS, (g, w, h) => { ice(g, w, h); rows.forEach((row, y) => { for (let x = 0; x < 13; x++) if (row[x] !== '~') g.clearRect(x * TS, y * TS, TS, TS); }); })).setOrigin(0).setDepth(1);
  // the summer house: white window frames, white door, a wreath, snow on the eaves, chimney smoke
  pic(scene, F('storm') ? 'ly_front_dark' : 'ly_front', 28, 19, 12 * TS, 2 * TS, (g) => {
    R(g, 0, 0, 192, 3, '#e9f0f8'); R(g, 0, 3, 192, 1, '#3a1a18');
    const lit = !F('storm'); for (const x of [1, 3, 7, 9]) { R(g, x * 16, 13, 16, 14, '#f4f1ea'); R(g, x * 16 + 2, 15, 12, 10, lit && x < 4 ? '#ffcf7a' : '#2a3448'); R(g, x * 16 + 7, 15, 2, 10, '#f4f1ea'); R(g, x * 16 + 2, 19, 12, 1, '#f4f1ea'); }
    R(g, 79, 8, 18, 24, '#f4f1ea'); R(g, 81, 10, 14, 22, '#3f6b8a'); R(g, 92, 21, 2, 2, '#d9b45e'); R(g, 84, 12, 8, 8, '#2e6a3a'); R(g, 86, 14, 4, 4, '#3f6b8a'); R(g, 87, 19, 2, 3, '#c4232b');
    R(g, 100, 6, 24, 5, '#f4f1ea'); R(g, 102, 8, 20, 1, '#8a7a5a');
  });
  pic(scene, 'ly_chim', 37, 14, 14, 18, (g) => { R(g, 2, 3, 10, 14, '#8a4a3a'); R(g, 2, 7, 10, 1, '#6a3424'); R(g, 2, 11, 10, 1, '#6a3424'); R(g, 1, 0, 12, 4, '#e9f0f8'); }, 3);
  if (!F('anklag')) scene.time.addEvent({ delay: 700, loop: true, callback: () => { const s = scene.add.circle(37 * TS + 7, 14 * TS, 2, 0xb8c2d0, 0.5).setDepth(31); scene.tweens.add({ targets: s, y: s.y - 46, x: s.x + 14, scale: 3, alpha: 0, duration: 3600, onComplete: () => s.destroy() }); } });
  if (!F('storm')) for (const x of [29.5, 31.5]) flick(scene, scene.addGlow(x * TS, 20.6 * TS, 0.9, 0.5), 0.35, 900);
  // the annex: padlock on the door
  pic(scene, 'ly_annex', 33, 26, 5 * TS, TS, (g) => { R(g, 0, 0, 80, 2, '#e9f0f8'); R(g, 32, 2, 16, 14, '#6d4a34'); R(g, 33, 3, 14, 13, '#8a6544'); R(g, 39, 3, 1, 13, '#5a3e29'); R(g, 49, 4, 13, 9, '#f4f1ea'); R(g, 51, 6, 9, 5, '#1c2436'); });
  if (!F('laas')) scene.lyLock = pic(scene, 'ly_lock', 35 + 0.6, 26.5, 6, 7, (g) => { R(g, 1, 0, 4, 3, '#8c919c'); R(g, 2, 1, 2, 2, '#22252b'); R(g, 0, 3, 6, 4, '#d9b45e'); R(g, 3, 4, 1, 2, '#3a2a10'); }, 3);
  // the flagpole, the bird feeder, the boat under a tarp, the mail box
  sorted(scene, 'ly_flag', 26 * TS + 8, 19 * TS, 26, 70, (g) => { R(g, 6, 2, 2, 66, '#f4f1ea'); R(g, 5, 0, 4, 3, '#d9b45e'); R(g, 4, 66, 6, 4, '#e9f0f8'); R(g, 8, 8, 1, 50, '#a8b0bc'); });
  sorted(scene, 'ly_feed', 24 * TS + 8, 21 * TS - 2, 12, 22, (g) => { R(g, 5, 8, 2, 14, '#5a3e29'); R(g, 1, 2, 10, 2, '#7d5a3e'); R(g, 2, 4, 8, 5, '#c9a878'); R(g, 0, 0, 12, 2, '#e9f0f8'); });
  sorted(scene, 'ly_boat', 17 * TS, 30 * TS, 40, 18, (g) => { R(g, 4, 6, 32, 10, '#3f6b8a'); R(g, 1, 6, 5, 5, '#3f6b8a'); R(g, 4, 3, 32, 6, '#5a7a5a'); R(g, 8, 1, 24, 4, '#e9f0f8'); R(g, 4, 15, 32, 2, '#2c4e66'); });
  // the footprints from the door to the jetty (he walked them himself, backwards)
  if (F('hus') || F('storm')) for (let x = 14; x < 33; x += 0.75) scene.add.image(x * TS, 22 * TS + 6 + (Math.round(x / 0.75) % 2) * 5, tex(scene, 'ly_print', 6, 4, (g) => { R(g, 0, 1, 4, 3, '#7d8aa0'); R(g, 4, 1, 2, 2, '#5f6c84'); })).setDepth(1.6);
  if (F('is')) iceHole(scene);
}
export function iceHole(scene) { // where he went through
  pic(scene, 'ly_hole', 1, 19, 40, 26, (g) => { R(g, 6, 4, 26, 17, '#16283e'); R(g, 2, 8, 34, 9, '#16283e'); R(g, 10, 2, 14, 3, '#16283e'); for (const [x, y] of [[3, 5], [30, 3], [33, 18], [8, 21], [20, 22]]) R(g, x, y, 6, 3, '#dbe8f2'); }, 1.5);
}
function annex(scene) {
  pic(scene, 'an_wall', 2, 1, 48, 16, (g) => { for (let k = 0; k < 24; k++) { const x = 2 + (k % 12) * 3 + Math.floor((k % 12) / 5) * 3, y = k < 12 ? 3 : 9; if (k % 5 === 4) { for (let i = 0; i < 4; i++) R(g, x - 10 + i * 3, y + 3 - (i >> 1), 3, 1, '#4a3a2a'); } else R(g, x, y, 1, 4, '#4a3a2a'); } }, 3);
  sorted(scene, 'an_radio', 7 * TS + 8, 3 * TS - 3, 16, 11, (g) => { R(g, 0, 2, 16, 9, '#5a3e29'); R(g, 1, 3, 5, 7, '#c9b79d'); R(g, 7, 3, 8, 3, '#22252b'); R(g, 7, 7, 2, 2, '#e9e3d0'); R(g, 10, 7, 2, 2, '#e9e3d0'); R(g, 13, 0, 1, 3, '#8c919c'); });
  sorted(scene, 'an_cup', 6 * TS + 8, 3 * TS - 5, 8, 7, (g) => { R(g, 1, 2, 5, 5, '#f4f1ea'); R(g, 6, 3, 2, 2, '#f4f1ea'); R(g, 2, 2, 3, 1, '#a8763e'); });
  for (const y of [4, 5]) sorted(scene, `an_cans${y}`, 8 * TS + 8, (y + 1) * TS - 2, 14, 12, (g) => { for (let i = 0; i < 3; i++) { R(g, i * 5, 2 + (i % 2), 4, 8, ['#c4232b', '#d9a441', '#c4232b'][i]); R(g, i * 5, 4 + (i % 2), 4, 2, '#f4f1ea'); } });
  scene.addGlow(6.5 * TS, 1.6 * TS, 0.9, 0.2, 0xa8c0e8);
}
function house(scene) {
  // the stove, the table laid for two, candles, the letter, wall clock, wedding photo, embroidery
  sorted(scene, 'hu_stove', 9 * TS + 8, 3 * TS - 1, 18, 34, (g) => { R(g, 7, 0, 4, 12, '#2a2a30'); R(g, 1, 12, 16, 20, '#2a2a30'); R(g, 1, 11, 16, 2, '#4a4a52'); R(g, 4, 17, 10, 9, '#ff9a3a'); R(g, 6, 20, 6, 6, '#ffd84a'); R(g, 4, 21, 10, 1, '#2a2a30'); });
  scene.huFire = []; // (day24.js puts them all out when the lights go)
  if (!F('slam')) { const fire = scene.addGlow(9.4 * TS, 2.6 * TS, 1.5, 0.55, 0xff9a4a); flick(scene, fire, 0.4, 420); scene.huFire.push(fire); for (const x of [4.5, 5.6]) { const c = scene.addGlow(x * TS, 4.2 * TS, 0.55, 0.65, 0xffd27a); flick(scene, c, 0.35, 300); scene.huFire.push(c); } }
  const table = (lit) => (g) => { R(g, 0, 5, 32, 15, '#f4f1ea'); R(g, 0, 18, 32, 2, '#c9c2b0'); R(g, 0, 11, 32, 2, '#c4232b'); for (const x of [2, 20]) { R(g, x, 7, 10, 8, '#d8dee8'); R(g, x + 1, 8, 8, 6, '#ffffff'); } for (const x of [13, 17]) { R(g, x, 3, 2, 7, '#c4232b'); if (lit) R(g, x, 1, 1, 2, '#ffd84a'); } R(g, 22, 9, 6, 4, '#efe6cc'); };
  tex(scene, 'hu_table_off', 32, 22, table(false)); // the candles are out
  scene.huTable = sorted(scene, F('slam') ? 'hu_table_off' : 'hu_table', 5 * TS, 5 * TS + 1, 32, 22, table(true));
  pic(scene, 'hu_clock', 8, 0.6, 12, 26, (g) => { R(g, 1, 0, 10, 10, '#5a3a24'); R(g, 2, 1, 8, 8, '#f4f1ea'); R(g, 5, 2, 1, 4, '#22252b'); R(g, 5, 5, 3, 1, '#22252b'); R(g, 2, 10, 8, 15, '#6a4a2e'); R(g, 5, 12, 2, 9, '#d9b45e'); }, 3);
  pic(scene, 'hu_wed', 4.4, 1.1, 18, 12, (g) => { R(g, 0, 0, 18, 12, '#c9a25a'); R(g, 1, 1, 16, 10, '#d8c8a8'); R(g, 5, 3, 3, 3, '#e6b892'); R(g, 4, 6, 5, 5, '#22252b'); R(g, 10, 3, 3, 3, '#f0c6a0'); R(g, 10, 2, 3, 1, '#b8582e'); R(g, 9, 6, 6, 5, '#ffffff'); }, 3);
  pic(scene, 'hu_emb', 12, 7.1, 26, 13, (g) => { R(g, 0, 0, 26, 13, '#7a5a3e'); R(g, 1, 1, 24, 11, '#efe6cc'); R(g, 11, 6, 4, 4, '#e8742a'); R(g, 12, 4, 2, 3, '#ffd84a'); R(g, 9, 10, 8, 1, '#5a3e29'); R(g, 4, 5, 2, 5, '#2f5fa0'); R(g, 20, 5, 2, 5, '#c4232b'); R(g, 3, 2, 20, 1, '#5f8a63'); }, 3);
  sorted(scene, 'hu_box', 18 * TS + 8, 2 * TS + 7, 12, 8, (g) => { R(g, 0, 1, 12, 7, '#3f6b45'); R(g, 0, 0, 12, 2, '#5a8a62'); R(g, 4, 4, 4, 2, '#f4f1ea'); });
  if (F('lem')) pic(scene, 'hu_hatch', 4.6, 7.2, 28, 24, (g) => { R(g, 0, 0, 28, 24, '#3a271c'); R(g, 2, 2, 24, 20, '#06070b'); R(g, 8, 2, 2, 20, '#8a6544'); R(g, 18, 2, 2, 20, '#8a6544'); for (let y = 5; y < 22; y += 5) R(g, 8, y, 12, 1, '#a98058'); }, 3);
}
// the listening post from 1943: whitewashed concrete, cast in boards, grey-green dado, stencilled signs, lamps in cages, pipes and cable
function bunker(scene) {
  const rows = scene.area.rows, W = 28 * TS, H = 13 * TS;
  scene.add.image(0, 0, tex(scene, 'bu_base', W, H, (g) => {
    const r = rnd(1943); R(g, 0, 0, W, H, '#14161b');
    rows.forEach((row, y) => [...row].forEach((c, x) => {
      const X = x * TS, Y = y * TS;
      if (c === '#') { R(g, X, Y, 16, 16, '#23262d'); for (let i = 0; i < 5; i++) R(g, X + Math.floor(r() * 14), Y + Math.floor(r() * 15), 2, 1, i % 2 ? '#2b2f37' : '#1b1e24'); if (rows[y + 1]?.[x] !== '#' && rows[y + 1]?.[x] !== undefined) R(g, X, Y + 14, 16, 2, '#3a3f49'); return; }
      if (c === 'W') { R(g, X, Y, 16, 16, '#8b8f8a'); R(g, X, Y, 16, 1, '#a9ada6'); R(g, X, Y + 4, 16, 1, '#7c807b'); R(g, X, Y + 9, 16, 7, '#5f7065'); R(g, X, Y + 9, 16, 1, '#3f4d45'); R(g, X, Y + 14, 16, 2, '#3a443d'); for (let i = 0; i < 4; i++) R(g, X + Math.floor(r() * 14), Y + 1 + Math.floor(r() * 7), 2, 1, i % 2 ? '#969a94' : '#7d817c'); if (r() > 0.75) { const a = X + Math.floor(r() * 13); R(g, a, Y + 2, 1, 6 + Math.floor(r() * 6), '#6f6a5c'); } return; }
      R(g, X, Y, 16, 16, '#6a6c69'); for (let i = 0; i < 12; i++) R(g, X + Math.floor(r() * 15), Y + Math.floor(r() * 15), 2, 1, ['#747672', '#5f615e', '#7b7d78'][i % 3]); if (x % 3 === 0) R(g, X, Y, 1, 16, '#5a5c59'); if (y % 3 === 1) R(g, X, Y, 16, 1, '#5a5c59');
      if (rows[y - 1]?.[x] === 'W' || rows[y - 1]?.[x] === '#') { R(g, X, Y, 16, 3, '#4c4e4c'); R(g, X, Y + 3, 16, 1, '#5a5c5a'); }
      if (rows[y]?.[x - 1] === '#') R(g, X, Y, 2, 16, '#525452');
    }));
    // damp patches, a worn path where people have walked for eighty years, a rail of pipes and a black cable along the walls
    for (const [x, y, w, h] of [[34, 78, 24, 7], [250, 90, 30, 6], [330, 170, 26, 7], [130, 172, 20, 5]]) { R(g, x, y, w, h, '#4d5350'); R(g, x + 3, y - 2, w - 8, h + 4, '#4d5350'); R(g, x + 5, y + 1, w - 14, 1, '#7d8a88'); }
    for (let x = 6 * TS; x < 27 * TS; x += 5) R(g, x, 10 * TS + 6 + ((x * 7) % 5), 3, 1, '#7f817c');
    for (const [x0, x1, y] of [[1, 7, 1], [8, 20, 1], [21, 27, 1], [1, 23, 8], [25, 27, 8]]) { R(g, x0 * TS, y * TS + 2, (x1 - x0) * TS, 2, '#4a4e55'); R(g, x0 * TS, y * TS + 2, (x1 - x0) * TS, 1, '#6d727a'); R(g, x0 * TS, y * TS + 6, (x1 - x0) * TS, 1, '#22252b'); for (let x = x0 * TS + 10; x < x1 * TS; x += 34) R(g, x, y * TS + 1, 2, 4, '#30343b'); }
    for (const [x, y] of [[7, 3], [20, 3]]) { R(g, x * TS, y * TS, 16, 16, '#23262d'); R(g, x * TS, y * TS + 12, 16, 4, '#8b8f8a'); } // the doorways
    for (const x of [7, 20]) { R(g, x * TS, 4 * TS, 2, 32, '#3a3f49'); R(g, x * TS + 14, 4 * TS, 2, 32, '#3a3f49'); for (let i = 0; i < 4; i++) R(g, x * TS + 2 + i * 3, 4 * TS, 2, 2, i % 2 ? '#22252b' : '#d9b83a'); }
  })).setOrigin(0).setDepth(1);
  for (const [x, y, t] of [[2.05, 1.05, '1·LAGER'], [15.25, 1.05, '2·FUNK'], [25.05, 1.05, '3·RUHE'], [12, 8.05, 'RUHE BEWAHREN'], [17.6, 8.05, '← 4']]) scene.add.text(x * TS, y * TS + 6, t, { fontFamily: 'VT323', fontSize: '8px', color: '#2a2d2c' }).setResolution(4).setDepth(2).setAlpha(0.85);
  // lamps in wire cages, one of them flickers
  for (const [x, y, fl] of [[4, 1], [13.5, 1], [23.5, 1], [20, 8, 1], [9.5, 8]]) { pic(scene, 'bu_lamp', x - 0.3, y + 0.35, 10, 9, (g) => { R(g, 1, 0, 8, 2, '#30343b'); R(g, 2, 2, 6, 5, '#ffe6a8'); for (const i of [2, 4, 7]) R(g, i, 2, 1, 6, '#30343b'); R(g, 1, 7, 8, 1, '#30343b'); }, 3); if (fl) { const s = scene.addGlow(x * TS, y * TS + 14, 1.1, 0.35, 0xff9a5a); scene.time.addEvent({ delay: 130, loop: true, callback: () => s.setAlpha(Math.random() < 0.12 ? 0.04 : 0.35) }); } }
  const prop = (k, x, y, w, h, d) => sorted(scene, k, x * TS, y * TS, w, h, d);
  // 1 the store: shelf with Birthe's jam, potato crates, the ladder with light from above
  prop('bu_shelf', 5.5, 3, 46, 26, (g) => { R(g, 0, 0, 46, 24, '#4a3222'); for (const y of [2, 13]) { R(g, 1, y, 44, 9, '#2a1c12'); R(g, 0, y + 9, 46, 2, '#7a5636'); for (let i = 0; i < 7; i++) { const c = ['#8a2a3a', '#c96a2a', '#5a2a4a', '#8a2a3a', '#d9a441', '#5a7a3a', '#8a2a3a'][(i + y) % 7]; if (i === 4 && y > 5) continue; R(g, 3 + i * 6, y + 3, 4, 6, c); R(g, 3 + i * 6, y + 1, 4, 2, i % 2 ? '#e9e3d0' : '#c4232b'); R(g, 4 + i * 6, y + 5, 2, 2, '#f4f1ea'); } } });
  prop('bu_crates', 2, 7, 30, 20, (g) => { for (const x of [0, 15]) { R(g, x, 5, 14, 13, '#7a5636'); R(g, x, 8, 14, 1, '#4a3222'); R(g, x, 12, 14, 1, '#4a3222'); R(g, x + 1, 2, 12, 4, '#a08458'); for (let i = 0; i < 4; i++) R(g, x + 1 + i * 3, 1 + (i % 2), 3, 3, i % 2 ? '#b8955a' : '#8f7448'); R(g, x, 18, 14, 2, '#00000055'); } });
  pic(scene, 'bu_ladder', 1, 1, 16, 32, (g) => { R(g, 1, 0, 14, 6, '#ffe9b8'); R(g, 3, 0, 2, 31, '#8c919c'); R(g, 11, 0, 2, 31, '#8c919c'); for (let y = 3; y < 30; y += 5) { R(g, 3, y, 10, 2, '#a8adb6'); R(g, 3, y + 2, 10, 1, '#4a4e55'); } }, 4);
  // 2 the listening room: radio sets with glowing dials, headphones, a chart of the fjord, the big horn, a long table with cups
  prop('bu_radio', 11, 3, 62, 30, (g) => { R(g, 0, 16, 62, 4, '#7a5636'); R(g, 0, 20, 62, 8, '#4a3222'); for (const x of [2, 20, 42]) { R(g, x, 2, 16, 14, '#3f4a44'); R(g, x, 2, 16, 1, '#5f6c64'); R(g, x + 2, 5, 5, 5, '#ffcf6a'); R(g, x + 9, 5, 5, 5, x === 20 ? '#8ad16a' : '#2a302c'); for (let i = 0; i < 4; i++) R(g, x + 2 + i * 3, 12, 2, 2, '#c9c2ae'); } R(g, 38, 12, 3, 4, '#22252b'); R(g, 36, 10, 7, 2, '#22252b'); R(g, 59, 6, 1, 10, '#8c919c'); });
  for (const x of [9.3, 10.4]) flick(scene, scene.addGlow(x * TS, 2.2 * TS, 0.25, 0.6, 0xffc85a), 0.3, 700);
  prop('bu_chair', 12.5, 4.05, 12, 15, (g) => { R(g, 1, 0, 10, 7, '#5a3e29'); R(g, 1, 7, 10, 3, '#7a5636'); R(g, 1, 10, 2, 5, '#4a3222'); R(g, 9, 10, 2, 5, '#4a3222'); });
  prop('bu_chart', 14.1, 3, 34, 30, (g) => { R(g, 0, 0, 34, 20, '#d9cfa8'); R(g, 0, 0, 34, 1, '#7a5636'); R(g, 0, 19, 34, 1, '#7a5636'); R(g, 1, 1, 13, 18, '#8fb0c0'); R(g, 12, 4, 4, 9, '#8fb0c0'); for (let y = 4; y < 18; y += 5) R(g, 1, y, 32, 1, '#b8ab80'); R(g, 15, 9, 3, 3, '#c4232b'); R(g, 17, 10, 11, 1, '#c4232b'); R(g, 2, 20, 30, 8, '#4a3222'); R(g, 2, 20, 30, 2, '#7a5636'); R(g, 6, 18, 8, 2, '#f4f1ea'); });
  prop('bu_horn', 18, 4, 36, 40, (g) => { for (let i = 0; i < 15; i++) R(g, 17 - i, 15 - i, 2 + i * 2, 1, i % 4 ? '#6d7a70' : '#8fa094'); for (let i = 0; i < 9; i++) R(g, 9 + i, 16 + i, 18 - i * 2, 1, '#55625a'); R(g, 3, 0, 30, 2, '#a9b8ac'); R(g, 6, 2, 24, 3, '#14181a'); R(g, 16, 24, 4, 9, '#3a3f46'); R(g, 7, 33, 22, 3, '#3a3f46'); R(g, 6, 36, 24, 2, '#00000055'); R(g, 28, 20, 5, 3, '#d9b45e'); });
  prop('bu_table', 11.5, 7, 48, 20, (g) => { R(g, 0, 3, 48, 8, '#7a5636'); R(g, 0, 3, 48, 1, '#98704a'); R(g, 0, 11, 48, 3, '#4a3222'); for (const x of [2, 43]) R(g, x, 14, 3, 5, '#4a3222'); R(g, 6, 1, 4, 5, '#d8dee8'); R(g, 18, 4, 11, 5, '#e9e3d0'); R(g, 19, 5, 7, 1, '#8a7a5a'); R(g, 19, 7, 8, 1, '#8a7a5a'); R(g, 35, 0, 3, 7, '#e9e3d0'); R(g, 36, 0, 1, 1, '#ffd84a'); });
  // 3 the bunks: two steel bunk beds with grey blankets, lockers, a little stove
  for (const x of [21.5, 26.5]) prop('bu_bunk', x, 4, 16, 34, (g) => { R(g, 0, 0, 2, 33, '#4a4e55'); R(g, 14, 0, 2, 33, '#4a4e55'); for (const y of [4, 19]) { R(g, 1, y, 14, 10, '#7d8a80'); R(g, 1, y, 14, 4, '#d8d4c4'); R(g, 1, y + 7, 14, 1, '#5f6c62'); R(g, 0, y + 10, 16, 2, '#4a4e55'); } });
  prop('bu_lock', 23.5, 3, 44, 30, (g) => { for (let i = 0; i < 3; i++) { R(g, i * 15, 0, 14, 28, '#5a6a72'); R(g, i * 15, 0, 14, 1, '#7f909a'); R(g, i * 15 + 3, 4, 8, 1, '#3a464c'); R(g, i * 15 + 3, 6, 8, 1, '#3a464c'); R(g, i * 15 + 11, 14, 1, 3, '#c9cdd3'); } R(g, 18, 9, 9, 6, '#d9cfa8'); });
  prop('bu_stove', 21.9, 7, 24, 24, (g) => { R(g, 4, 0, 3, 10, '#2a2a30'); R(g, 1, 9, 12, 12, '#33363d'); R(g, 1, 9, 12, 1, '#5a5e66'); R(g, 4, 13, 6, 4, '#14161b'); R(g, 15, 13, 8, 8, '#5a3e29'); R(g, 16, 11, 6, 3, '#8a6544'); });
  // 4 the corridor: generator, barrels, a bench with folded blankets; behind the iron door the little room where Maja has shut herself in
  prop('bu_gen', 18, 12, 36, 22, (g) => { R(g, 1, 5, 24, 13, '#4f6a58'); R(g, 1, 5, 24, 1, '#7a9684'); for (let i = 0; i < 5; i++) R(g, 4 + i * 4, 8, 2, 7, '#33463a'); R(g, 25, 8, 9, 9, '#3a3f46'); R(g, 28, 11, 3, 3, '#c4232b'); R(g, 6, 1, 3, 5, '#30343b'); R(g, 0, 18, 35, 3, '#22252b'); });
  prop('bu_barrel', 11, 12, 30, 22, (g) => { for (const x of [0, 15]) { R(g, x, 3, 14, 17, '#6a4a30'); R(g, x, 3, 14, 2, '#8a6544'); R(g, x, 7, 14, 1, '#8c919c'); R(g, x, 15, 14, 1, '#8c919c'); R(g, x, 20, 14, 2, '#00000055'); } });
  prop('bu_bench', 7, 10, 30, 16, (g) => { R(g, 0, 7, 30, 3, '#7a5636'); R(g, 2, 10, 2, 6, '#4a3222'); R(g, 26, 10, 2, 6, '#4a3222'); R(g, 4, 3, 13, 4, '#8a3340'); R(g, 4, 5, 13, 1, '#a85a5a'); R(g, 5, 0, 11, 3, '#7a8a9a'); });
  prop('bu_ext', 14.5, 10, 10, 18, (g) => { R(g, 2, 3, 6, 13, '#a8302a'); R(g, 3, 1, 4, 2, '#22252b'); R(g, 3, 7, 4, 4, '#e9e3d0'); }); prop('bu_box', 23.5, 10, 15, 14, (g) => { R(g, 0, 2, 15, 11, '#6d6a4a'); R(g, 0, 2, 15, 2, '#8a865f'); R(g, 3, 7, 9, 2, '#2a2d24'); }); prop('bu_box2', 26.5, 12, 15, 20, (g) => { R(g, 0, 8, 15, 11, '#6d6a4a'); R(g, 0, 8, 15, 2, '#8a865f'); R(g, 2, 1, 11, 7, '#7a5636'); R(g, 2, 1, 11, 1, '#98704a'); });
  // Maja's room: a mattress, a candle in a jar, what she piled up against the door
  prop('bu_matt', 2, 12, 34, 14, (g) => { R(g, 0, 3, 32, 9, '#b8b0a0'); R(g, 0, 3, 9, 8, '#e9e3d0'); R(g, 10, 2, 22, 9, '#4f6a88'); R(g, 10, 6, 22, 1, '#6a86a4'); }); prop('bu_cand', 1.5, 11, 10, 12, (g) => { R(g, 2, 5, 6, 7, '#5a7a88'); R(g, 4, 2, 2, 4, '#ffd84a'); R(g, 4, 1, 1, 1, '#ff9a4a'); });
  const cg = scene.addGlow(1.5 * TS, 10.2 * TS, 0.9, 0.6, 0xffc060); flick(scene, cg, 0.4, 260);
  const solid = !F('hvem');
  scene.buPile = scene.add.image(4.45 * TS, 11 * TS - 2, tex(scene, 'bu_pile', 14, 26, (g) => { R(g, 0, 12, 13, 13, '#7a5636'); R(g, 0, 16, 13, 1, '#4a3222'); R(g, 1, 3, 11, 9, '#6d6a4a'); R(g, 1, 3, 11, 1, '#8a865f'); R(g, 5, 0, 3, 24, '#8c919c'); })).setOrigin(0.5, 1).setDepth(10.17).setVisible(solid);
  scene.buDoor = scene.add.image(5 * TS, 9 * TS + 8, tex(scene, 'bu_iron', 16, 28, (g) => { R(g, 0, 0, 16, 28, '#30343b'); R(g, 2, 2, 12, 25, '#6a4a3e'); for (let i = 0; i < 12; i++) R(g, 2 + ((i * 7) % 10), 3 + i * 2, 3, 1, i % 2 ? '#8a5a3e' : '#553a32'); R(g, 2, 9, 12, 1, '#3a2a26'); R(g, 2, 19, 12, 1, '#3a2a26'); for (const [x, y] of [[3, 4], [12, 4], [3, 24], [12, 24]]) R(g, x, y, 1, 1, '#b8a090'); R(g, 11, 12, 2, 5, '#a8adb6'); R(g, 8, 13, 4, 1, '#a8adb6'); })).setOrigin(0).setDepth(10.168);
  scene.buCover = scene.add.rectangle(TS, 8 * TS, 4 * TS, 4 * TS, 0x07080b, 1).setOrigin(0).setDepth(40).setVisible(solid);
  if (!solid) openIron(scene, true);
  hidden(scene);
}
// the wall in the bunk room that is not a wall
function hidden(scene) {
  if (F('pas') || F('bank')) return; const t = [23, 24].map((x) => scene.layer.getTileAt(x, 7)); t.forEach((q) => q.setCollision(true));
  scene.buPas = scene.add.image(23 * TS, 7 * TS, tex(scene, 'bu_pas', 32, 32, (g) => { R(g, 0, 0, 32, 32, '#23262d'); for (let i = 0; i < 16; i++) R(g, (i * 11) % 30, (i * 7) % 30, 2, 1, i % 2 ? '#2b2f37' : '#1b1e24'); R(g, 0, 0, 32, 2, '#3a3f49'); R(g, 1, 2, 1, 14, '#14161b'); R(g, 30, 2, 1, 14, '#14161b'); R(g, 0, 16, 32, 16, '#8b8f8a'); R(g, 0, 25, 32, 7, '#5f7065'); R(g, 0, 18, 32, 2, '#4a4e55'); })).setOrigin(0).setDepth(9);
}
export function openWall(scene) {
  [23, 24].forEach((x) => scene.layer.getTileAt(x, 7)?.setCollision(false)); if (scene.buPas) scene.tweens.add({ targets: scene.buPas, x: scene.buPas.x + 32, scaleX: 0.05, duration: 1500, ease: 'Sine.easeInOut', onComplete: () => scene.buPas.destroy() });
}
export function openIron(scene, now) { // the barricade comes down, the door swings in
  scene.layer.getTileAt(5, 10)?.setCollision(false); const d = scene.buDoor, p = scene.buPile, c = scene.buCover; if (!d) return;
  if (now) { d.setScale(0.25, 1); p.setVisible(false); c.setVisible(false); return; }
  scene.tweens.add({ targets: c, alpha: 0, duration: 1300 }); scene.tweens.add({ targets: p, x: p.x - 22, duration: 1100, ease: 'Sine.easeInOut' }); scene.tweens.add({ targets: d, scaleX: 0.25, duration: 1000, delay: 900, ease: 'Sine.easeInOut' });
}
function wedding(scene) {
  const W = scene.mapW * TS, H = scene.mapH * TS;
  // summer grass, laid under everything (same speckle as the other ground tiles)
  scene.add.image(0, 0, tex(scene, 'we_grass', W, H, (g) => { const r = rnd(77); scene.area.rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === '.' ) { R(g, x * TS, y * TS, 16, 16, '#5f8f4a'); for (let i = 0; i < 16; i++) R(g, x * TS + Math.floor(r() * 15), y * TS + Math.floor(r() * 15), 2, 1, ['#6d9f56', '#527f3f', '#7bae62'][i % 3]); if (r() > 0.72) { const a = x * TS + Math.floor(r() * 12), b = y * TS + Math.floor(r() * 12); R(g, a, b, 2, 2, ['#f4f1ea', '#f2c94e', '#e78ab0'][Math.floor(r() * 3)]); } } if (c === 'p') { R(g, x * TS, y * TS, 16, 16, '#c9b893'); for (let i = 0; i < 14; i++) R(g, x * TS + Math.floor(r() * 15), y * TS + Math.floor(r() * 15), 2, 1, ['#d8c9a6', '#b8a680'][i % 2]); } if (c === 'T') { R(g, x * TS, y * TS, 16, 16, '#3f7a3c'); for (let i = 0; i < 12; i++) R(g, x * TS + Math.floor(r() * 13), y * TS + Math.floor(r() * 13), 3, 2, ['#4f8f49', '#326631', '#62a55a'][i % 3]); } })); })).setOrigin(0).setDepth(1);
  // the same fence as in December, without the snow
  scene.area.rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === 'f') pic(scene, 'we_fence', x, y, 16, 16, (g) => { R(g, 0, 0, 16, 16, '#5f8f4a'); const r = rnd(9); for (let i = 0; i < 16; i++) R(g, Math.floor(r() * 15), Math.floor(r() * 15), 2, 1, ['#6d9f56', '#527f3f', '#7bae62'][i % 3]); R(g, 0, 5, 16, 2, '#8a6544'); R(g, 0, 5, 16, 1, '#a57c56'); R(g, 0, 10, 16, 2, '#8a6544'); for (const p of [3, 11]) { R(g, p, 1, 3, 14, '#9a7350'); R(g, p, 1, 3, 1, '#b8906a'); R(g, p, 15, 3, 1, '#3f6a30'); } }, 2); }));
  pic(scene, 'we_church', 8, 1, 17 * TS, 5 * TS, (g) => drawChurch(g, true));
  // a flower arch at the church door, bunting between the trees, tables
  sorted(scene, 'we_arch', 16 * TS, 6 * TS + 6, 44, 40, (g) => { const r = rnd(5); for (let a = 0; a <= 34; a++) { const t = Math.PI * a / 34, x = 22 - Math.cos(t) * 18, y = 20 - Math.sin(t) * 16; R(g, x - 2, y - 2, 5, 5, '#3f7a3c'); } R(g, 2, 20, 5, 20, '#3f7a3c'); R(g, 38, 20, 5, 20, '#3f7a3c'); for (let i = 0; i < 46; i++) { const s = i % 3, t = r() * Math.PI, x = s ? 22 - Math.cos(t) * 18 : r() > 0.5 ? 4 : 40, y = s ? 20 - Math.sin(t) * 16 : 20 + r() * 18; R(g, x - 1 + r() * 3 - 1, y + r() * 3 - 1, 2, 2, ['#f4f1ea', '#e78ab0', '#f2c94e', '#d05a6a'][i % 4]); } });
  const cols = [0xc4232b, 0xf4f1ea, 0x5fa3c9, 0xf2c94e, 0xe78ab0];
  for (let i = 0; i < 60; i++) { const x = TS + i * ((W - 2 * TS) / 60), y = 8.6 * TS + Math.sin((i / 10) * Math.PI) ** 2 * 7; scene.add.triangle(x, y, 0, 0, 5, 0, 2.5, 5, cols[i % 5]).setOrigin(0).setDepth(30); }
  sorted(scene, 'we_cake', 27 * TS, 14 * TS, 40, 30, (g) => { R(g, 0, 14, 40, 14, '#f4f1ea'); R(g, 0, 26, 40, 2, '#d8d2c2'); R(g, 13, 7, 14, 8, '#fff6ea'); R(g, 15, 3, 10, 5, '#ffffff'); R(g, 13, 10, 14, 1, '#e78ab0'); R(g, 15, 5, 10, 1, '#e78ab0'); R(g, 18, 0, 2, 3, '#22252b'); R(g, 21, 0, 2, 3, '#ffffff'); R(g, 3, 11, 6, 3, '#c98a3e'); R(g, 31, 11, 6, 3, '#d05a6a'); });
  sorted(scene, 'we_dj', 5 * TS, 14 * TS, 34, 26, (g) => { R(g, 0, 8, 34, 18, '#2b3d5c'); R(g, 2, 5, 12, 4, '#22252b'); R(g, 20, 5, 12, 4, '#22252b'); R(g, 5, 6, 6, 2, '#8c919c'); R(g, 23, 6, 6, 2, '#8c919c'); R(g, 7, 14, 20, 6, '#f2c94e'); });
  sorted(scene, 'we_book', 22 * TS + 8, 14 * TS, 18, 18, (g) => { R(g, 1, 7, 16, 10, '#8a6544'); R(g, 3, 3, 12, 5, '#f4f1ea'); R(g, 9, 3, 1, 5, '#8a7a5a'); });
}
