// ✏️ DAY 20 · Engvej 3, inside (Lotte's house), drawn as pictures laid over the map (snejbjerg.js, area 'lotte'):
// the tiled stove (kakkelovn) – it glows when it has wood (flag d20_wood) – Lene's rosettes over the shelves,
// a horse photo, a kitchen clock, candles in the window, a knitting basket and the shoebox on the table.
import { state } from '../state.js';

const TS = 16;
const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
function tex(scene, key, w, h, draw) {
  if (!scene.textures.exists(key)) { const t = scene.textures.createCanvas(key, w, h); draw(t.getContext('2d'), w, h); t.refresh(); }
  return key;
}

export function lotteDecor(scene, area) {
  if (area !== 'lotte') return;
  const lit = !!(state.flags.d20_wood || state.solved[20]);
  // --- the kakkelovn: white-green tiles, a brass door, a pipe into the wall (stands on the K tile at 7,2)
  scene.add.image(7 * TS + 8, 3 * TS - 1, tex(scene, 'lo_kakkel', 18, 40, (g) => {
    R(g, 3, 0, 4, 8, '#3a3a40'); R(g, 3, 0, 4, 1, '#55555c'); // the pipe
    R(g, 1, 8, 16, 30, '#dfe6dc'); R(g, 1, 8, 16, 2, '#f4f8f2');
    for (let y = 12; y < 36; y += 6) R(g, 1, y, 16, 1, '#9fb4a0');
    for (let y = 8; y < 38; y += 6) for (let x = (y / 6) % 2 ? 5 : 1; x < 17; x += 8) R(g, x, y, 1, 6, '#9fb4a0');
    R(g, 0, 8, 18, 2, '#7a8a7a'); R(g, 0, 36, 18, 2, '#5a6a5a');
    R(g, 5, 22, 8, 8, '#8a6a2a'); R(g, 6, 23, 6, 6, '#c9a25a'); R(g, 7, 25, 4, 1, '#5a4a2a');
  })).setOrigin(0.5, 1).setDepth(10 + (3 * TS) / 1000);
  const fire = scene.add.image(7 * TS + 8, 3 * TS - 12, tex(scene, 'lo_fire', 6, 6, (g) => { R(g, 0, 0, 6, 6, '#ff9a3a'); R(g, 1, 1, 4, 4, '#ffd84a'); })).setDepth(10.06).setVisible(lit);
  scene.lotteFire = (on) => {
    fire.setVisible(on);
    if (on && !scene.lotteGlow) { scene.lotteGlow = scene.addGlow(7 * TS + 8, 3 * TS - 10, 1.3, 0.45, 0xff9a4a); scene.tweens.add({ targets: [fire, scene.lotteGlow], alpha: { from: 1, to: 0.7 }, duration: 260, yoyo: true, repeat: -1 }); }
  };
  if (lit) scene.lotteFire(true);
  // --- Lene's rosettes over the shelves, and a photo of a dark mare with a white star (Nova)
  scene.add.image(10 * TS, TS, tex(scene, 'lo_roset', 34, 16, (g) => {
    const ros = (x, y, c, c2) => { R(g, x + 1, y, 4, 1, c); R(g, x, y + 1, 6, 4, c); R(g, x + 2, y + 2, 2, 2, c2); R(g, x + 1, y + 5, 1, 4, c); R(g, x + 4, y + 5, 1, 4, c); };
    ros(0, 1, '#2f5fc0', '#f2c76b'); ros(7, 3, '#c4232b', '#f4f1ea'); ros(14, 0, '#3f8a4a', '#f2c76b'); ros(21, 2, '#f2c76b', '#c4232b');
    R(g, 28, 2, 6, 8, '#5a3e29'); R(g, 29, 3, 4, 6, '#1f2a3a'); R(g, 30, 5, 2, 3, '#2a1a10'); R(g, 30, 5, 1, 1, '#f4f1ea');
  })).setOrigin(0).setDepth(3);
  // --- a round kitchen clock and a calendar from Snejbjerg Rideskole
  scene.add.image(5 * TS, TS + 2, tex(scene, 'lo_clock', 12, 12, (g) => { R(g, 2, 0, 8, 12, '#e9e3d0'); R(g, 0, 2, 12, 8, '#e9e3d0'); R(g, 1, 1, 10, 10, '#f8f4ea'); R(g, 5, 2, 1, 4, '#22252b'); R(g, 5, 5, 4, 1, '#22252b'); })).setOrigin(0).setDepth(3);
  scene.add.image(8 * TS + 6, TS + 1, tex(scene, 'lo_cal', 10, 13, (g) => { R(g, 0, 0, 10, 13, '#f8f4ea'); R(g, 0, 0, 10, 4, '#c4232b'); R(g, 3, 6, 4, 4, '#6b4226'); })).setOrigin(0).setDepth(3);
  // --- candles in the windows
  for (const x of [3, 11]) {
    scene.add.image(x * TS + 8, TS + 12, tex(scene, 'lo_candle', 4, 7, (g) => { R(g, 1, 0, 2, 2, '#ffd84a'); R(g, 1, 2, 2, 5, '#f4f1ea'); })).setDepth(3.2);
    scene.addGlow(x * TS + 8, TS + 10, 0.55, 0.4, 0xffd27a);
  }
  // --- the shoebox on the kitchen table, and a knitting basket by the sofa
  scene.add.image(3 * TS + 10, 5 * TS + 4, tex(scene, 'lo_box', 12, 8, (g) => { R(g, 0, 1, 12, 7, '#c9a878'); R(g, 0, 1, 12, 2, '#e3c896'); R(g, 4, 3, 4, 2, '#8a3a2a'); })).setDepth(10 + (5 * TS + 8) / 1000 + 0.002);
  scene.add.image(4 * TS + 6, 5 * TS + 4, tex(scene, 'lo_cups', 10, 6, (g) => { R(g, 0, 1, 4, 5, '#2f5fc0'); R(g, 6, 1, 4, 5, '#e9e3d0'); R(g, 6, 3, 4, 1, '#c4232b'); })).setDepth(10 + (5 * TS + 8) / 1000 + 0.003);
  scene.add.image(14 * TS + 8, 7 * TS + 10, tex(scene, 'lo_knit', 12, 9, (g) => { R(g, 0, 3, 12, 6, '#8a6544'); R(g, 1, 4, 10, 1, '#a98058'); R(g, 3, 0, 4, 4, '#3f6b45'); R(g, 7, 1, 3, 3, '#e9e3d0'); R(g, 9, 0, 1, 5, '#c9cdd3'); })).setDepth(10 + (7 * TS + 14) / 1000);
}
