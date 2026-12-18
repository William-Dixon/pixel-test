// ✏️ DAY 19 · Snejbjerg, drawn as pictures laid over the map (places.js / snejbjerg.js marks the tiles underneath):
// - the street: Brugsen with its sign, the white church (Danish village church: whitewashed walls, red tiles,
//   a west tower with stepped gables), Snejbjerg Rideskole (a long red stable), the paddock with two horses
//   in winter blankets, the village Christmas tree, fairy lights, a signpost to Engvej.
// - Brugsen inside: a garland, the till, notes on the notice board.
// - the stable: horses in their boxes with name plates, saddles, lanterns, Mis' basket, hay bales.
// - Engvej: a small red wooden house with a candle in the window (Engvej 3).
const TS = 16;
const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
function tex(scene, key, w, h, draw) {
  if (!scene.textures.exists(key)) { const t = scene.textures.createCanvas(key, w, h); draw(t.getContext('2d'), w, h); t.refresh(); }
  return key;
}
const sorted = (scene, key, x, y, oy = 1) => scene.add.image(x, y, key).setOrigin(0.5, oy).setDepth(10 + y / 1000);

// little pixel letters (3×5) for signs
const FONT = {
  A: ['111', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], D: ['110', '101', '101', '101', '110'], E: ['111', '100', '110', '100', '111'],
  G: ['111', '100', '101', '101', '111'], I: ['111', '010', '010', '010', '111'], J: ['001', '001', '001', '101', '111'], K: ['101', '101', '110', '101', '101'],
  L: ['100', '100', '100', '100', '111'], N: ['101', '111', '111', '111', '101'], O: ['111', '101', '101', '101', '111'], P: ['111', '101', '111', '100', '100'],
  R: ['110', '101', '110', '101', '101'], S: ['111', '100', '111', '001', '111'], U: ['101', '101', '101', '101', '111'], V: ['101', '101', '101', '101', '010'],
  W: ['101', '101', '111', '111', '101'], F: ['111', '100', '110', '100', '100'], T: ['111', '010', '010', '010', '010'], Ø: ['111', '111', '101', '111', '111'],
  Å: ['010', '111', '101', '111', '101'], C: ['111', '100', '100', '100', '111'], H: ['101', '101', '111', '101', '101'], M: ['101', '111', '111', '101', '101'],
  0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '111', '001', '111'],
  7: ['111', '001', '010', '010', '010'], '→': ['000', '010', '111', '010', '000'], '-': ['000', '000', '111', '000', '000'], ' ': ['000', '000', '000', '000', '000'],
};
function txt(g, s, x, y, col) {
  for (const ch of s) { const f = FONT[ch] || FONT[' ']; f.forEach((row, yy) => [...row].forEach((b, xx) => { if (b === '1') R(g, x + xx, y + yy, 1, 1, col); })); x += 4; }
}
const txtW = (s) => s.length * 4 - 1;

export function snejDecor(scene, area) {
  if (area === 'outside') street(scene);
  else if (area === 'brugsen') shop(scene);
  else if (area === 'stald') stable(scene);
  else if (area === 'engvej') engvej(scene);
}

// ================= the street =================
function street(scene) {
  // --- the church: 7 × 4 tiles, the tower on the west end
  scene.add.image(12 * TS, 0, tex(scene, 'sj_church', 7 * TS, 4 * TS, drawChurch)).setOrigin(0).setDepth(2);
  const win = scene.add.image(12 * TS, 0, tex(scene, 'sj_church_l', 7 * TS, 4 * TS, drawChurchLight)).setOrigin(0).setDepth(2.1);
  scene.tweens.add({ targets: win, alpha: { from: 1, to: 0.7 }, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  for (const x of [15.5, 17.5]) scene.addGlow(12 * TS + x * 8, 2.4 * TS, 0.55, 0.4, 0xffd27a);
  // --- Brugsen: sign, lit shop windows, an "ÅBEN" sign
  scene.add.image(3 * TS, 2 * TS, tex(scene, 'sj_shopfront', 8 * TS, 2 * TS, drawShopFront)).setOrigin(0).setDepth(2);
  scene.addGlow(4.5 * TS, 3 * TS + 6, 0.9, 0.35, 0xfff0c0); scene.addGlow(8.5 * TS, 3 * TS + 6, 0.9, 0.35, 0xfff0c0);
  // --- the riding school: name board, wreath on the stable door, two lanterns
  scene.add.image(20 * TS, 2 * TS, tex(scene, 'sj_stablefront', 12 * TS, 2 * TS, drawStableFront)).setOrigin(0).setDepth(2);
  scene.addGlow(24.6 * TS, 3 * TS + 2, 0.5, 0.55, 0xffc870); scene.addGlow(27.4 * TS, 3 * TS + 2, 0.5, 0.55, 0xffc870);
  // --- fairy lights along the gutters (Brugsen, the stable, the yellow house)
  const cols = [0xff4a4a, 0xffd84a, 0x5ac8ff, 0x8ad16a, 0xffffff];
  const string = (x0, x1, y, n) => { for (let i = 0; i < n; i++) { const b = scene.add.circle(x0 + (x1 - x0) * i / (n - 1), y + (i % 2), 1, cols[i % cols.length]).setDepth(9); scene.tweens.add({ targets: b, alpha: 0.25, duration: 500 + (i % 3) * 230, yoyo: true, repeat: -1, delay: i * 70 }); } };
  string(3 * TS + 2, 11 * TS - 2, 2 * TS - 1, 26); string(20 * TS + 2, 32 * TS - 2, 2 * TS - 1, 36); string(33 * TS + 2, 39 * TS - 2, 2 * TS - 1, 18);
  // --- the village Christmas tree: lights and a star
  const tl = scene.add.image(26 * TS + 8, 11 * TS, tex(scene, 'sj_treel', 18, 30, drawTreeLights)).setOrigin(0.5, 1).setDepth(10 + 11 * TS / 1000 + 0.001);
  scene.tweens.add({ targets: tl, alpha: { from: 1, to: 0.4 }, duration: 700, yoyo: true, repeat: -1 });
  scene.addGlow(26 * TS + 8, 9 * TS + 2, 0.9, 0.35, 0xffd27a);
  // --- snow on the paddock fence and the horses in winter blankets (two stay out; Pjevs is out on his own – day19.js)
  for (let y = 9; y <= 13; y++) for (let x = 2; x <= 22; x++) {
    const ch = scene.area.rows[y][x]; if (ch !== 'f') continue;
    scene.add.rectangle(x * TS + 8, y * TS + 5, 16, 2, 0xf4f8fd).setDepth(10 + (y * TS + 6) / 1000 + 0.0005);
  }
  const h1 = sorted(scene, tex(scene, 'sj_horse_b', 28, 22, (g) => drawHorse(g, '#6b4226', '#2a3f7a', false)), 7 * TS, 11 * TS + 12);
  const h2 = sorted(scene, tex(scene, 'sj_horse_w', 28, 22, (g) => drawHorse(g, '#d8d2c4', '#8a2a2a', true)), 17 * TS, 10 * TS + 14).setFlipX(true);
  for (const [h, d] of [[h1, 0], [h2, 900]]) {
    scene.tweens.add({ targets: h, x: h.x + (h === h1 ? 18 : -14), duration: 5200, yoyo: true, repeat: -1, delay: d, ease: 'Sine.inOut', onYoyo: () => h.toggleFlipX(), onRepeat: () => h.toggleFlipX() });
    scene.time.addEvent({ delay: 3400 + d, loop: true, callback: () => { if (Math.random() < 0.5) puff(scene, h.x + (h.flipX ? -12 : 12), h.y - 15); } });
  }
  sorted(scene, tex(scene, 'sj_hayrack', 18, 16, (g) => { R(g, 1, 3, 16, 10, '#5a3e29'); for (let x = 2; x < 16; x += 3) R(g, x, 4, 1, 8, '#3a271c'); R(g, 2, 2, 14, 4, '#c4a55a'); R(g, 0, 0, 18, 3, '#eef3fa'); R(g, 2, 13, 2, 3, '#3a271c'); R(g, 14, 13, 2, 3, '#3a271c'); }), 13 * TS, 12 * TS + 14);
  // the paddock gate (open – it's how Pjevs got out)
  sorted(scene, tex(scene, 'sj_gate', 16, 12, (g) => { R(g, 0, 0, 3, 12, '#7d5a3e'); R(g, 13, 2, 12, 2, '#c9a878'); R(g, 13, 7, 12, 2, '#c9a878'); R(g, 0, 0, 3, 1, '#eef3fa'); }), 11 * TS + 8, 9 * TS + 13);
  // signpost: Engvej →
  sorted(scene, tex(scene, 'sj_post', 34, 20, (g) => { R(g, 3, 4, 2, 16, '#5a3e29'); R(g, 0, 2, 33, 8, '#f4f1ea'); R(g, 1, 3, 31, 6, '#1f4f8a'); txt(g, 'ENGVEJ →', 2, 4, '#f4f1ea'); R(g, 0, 0, 33, 2, '#eef3fa'); }), 34 * TS + 4, 9 * TS + 14);
  // Pjevs' hoof prints in a ring in front of the church
  const hoof = tex(scene, 'sj_hoof', 4, 4, (g) => { R(g, 0, 1, 1, 2, '#8d99ab'); R(g, 3, 1, 1, 2, '#8d99ab'); R(g, 1, 3, 2, 1, '#8d99ab'); });
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; scene.add.image(29.5 * TS + Math.cos(a) * 26, 11 * TS + Math.sin(a) * 10, hoof).setDepth(1.6).setAlpha(0.8); }
  // a snowman someone built by the bus stop
  sorted(scene, tex(scene, 'sj_snowman', 14, 20, (g) => { R(g, 2, 10, 10, 9, '#f4f8fd'); R(g, 3, 3, 8, 8, '#f4f8fd'); R(g, 4, 0, 6, 3, '#c4232b'); R(g, 3, 2, 8, 1, '#f4f1ea'); R(g, 5, 5, 1, 1, '#22252b'); R(g, 8, 5, 1, 1, '#22252b'); R(g, 6, 7, 3, 1, '#f08a2a'); R(g, 3, 9, 8, 2, '#3f6b45'); R(g, 2, 19, 10, 1, '#8d99ab'); }), 31 * TS + 8, 12 * TS + 14);
}
function puff(scene, x, y) {
  const p = scene.add.circle(x, y, 1.5, 0xffffff, 0.5).setDepth(40);
  scene.tweens.add({ targets: p, x: x + (Math.random() - 0.3) * 8, y: y - 8, alpha: 0, scale: 2.5, duration: 1400, onComplete: () => p.destroy() });
}
function drawChurch(g, W, H) {
  // churchyard wall at the bottom with snow
  R(g, 0, H - 9, W, 9, '#d9d6cc'); R(g, 0, H - 10, W, 2, '#f4f8fd'); for (let x = 0; x < W; x += 6) R(g, x, H - 7, 1, 7, '#bdb8aa');
  // the nave (east, right): white walls, red tile roof
  const nx = 34, ny = 20;
  R(g, nx, ny, W - nx, H - ny - 8, '#ecebe4'); R(g, nx, ny, W - nx, 2, '#c9c6bb');
  for (let y = 4; y < 22; y += 3) R(g, nx - 2 + (y % 2), y, W - nx + 2, 3, y % 6 ? '#a8382c' : '#943126');
  R(g, nx - 2, 3, W - nx + 2, 2, '#f4f8fd'); R(g, nx - 2, 20, W - nx + 2, 1, '#6e241c');
  // three round-arched windows
  for (const x of [nx + 14, nx + 36, nx + 58]) { R(g, x, ny + 8, 6, 12, '#2a2418'); R(g, x + 1, ny + 7, 4, 1, '#2a2418'); }
  // the tower (west, left): whitewashed, stepped gables, a slit window and the clock
  const tx = 4, tw = 30;
  R(g, tx, 6, tw, H - 14, '#f2f1ea'); R(g, tx + tw - 2, 6, 2, H - 14, '#d4d2c8');
  for (let i = 0; i < 4; i++) R(g, tx + i * 4, 6 - i * 2, tw - i * 8, 2, '#f2f1ea'); // stepped gable
  R(g, tx + 12, -2, 6, 2, '#f2f1ea');
  R(g, tx + 6, 0, tw - 12, 2, '#f4f8fd');
  R(g, tx + 13, 10, 4, 7, '#2a2418'); R(g, tx + 14, 9, 2, 1, '#2a2418');
  // the clock face
  R(g, tx + 10, 20, 10, 10, '#1b2130'); R(g, tx + 11, 21, 8, 8, '#e9e3d0'); R(g, tx + 15, 22, 1, 4, '#1b2130'); R(g, tx + 15, 25, 3, 1, '#1b2130');
  // the door in the tower with a wreath
  R(g, tx + 10, H - 26, 10, 18, '#5a2f1a'); R(g, tx + 11, H - 27, 8, 1, '#5a2f1a'); R(g, tx + 14, H - 26, 1, 18, '#3a1e10');
  R(g, tx + 12, H - 22, 6, 6, '#2e6a3a'); R(g, tx + 14, H - 20, 2, 2, '#5a2f1a'); R(g, tx + 14, H - 17, 2, 3, '#c4232b');
  // a cross on the gable and a weathervane
  R(g, tx + 14, -6, 2, 6, '#3a3d45');
  // snow on the window sills and the ground
  for (const x of [nx + 14, nx + 36, nx + 58]) R(g, x - 1, ny + 20, 8, 1, '#f4f8fd');
}
function drawChurchLight(g) {
  const nx = 34, ny = 20;
  for (const x of [nx + 14, nx + 36, nx + 58]) { R(g, x + 1, ny + 9, 4, 10, '#ffd27a'); R(g, x + 2, ny + 8, 2, 1, '#ffd27a'); R(g, x + 3, ny + 9, 1, 10, '#c9963a'); R(g, x + 1, ny + 13, 4, 1, '#c9963a'); }
}
function drawShopFront(g, W) {
  // the sign board over the door
  R(g, 22, 2, 52, 9, '#e8e2d2'); R(g, 23, 3, 50, 7, '#0f5a8a');
  txt(g, 'BRUGSEN', 48 - txtW('BRUGSEN') / 2, 4, '#f4f1ea');
  // window displays (warm light, a Christmas tree in one, apples and a poster in the other)
  for (const x of [17, 81]) { R(g, x, 18, 14, 11, '#fff0c0'); R(g, x, 18, 14, 1, '#c9a25a'); }
  R(g, 21, 21, 6, 7, '#2e6a3a'); R(g, 23, 19, 2, 2, '#2e6a3a'); R(g, 22, 23, 1, 1, '#c4232b'); R(g, 25, 25, 1, 1, '#ffd84a');
  R(g, 83, 24, 10, 4, '#a8382c'); R(g, 84, 23, 2, 1, '#c4232b'); R(g, 88, 23, 2, 1, '#c4232b'); R(g, 84, 19, 9, 4, '#f4f1ea'); R(g, 85, 20, 7, 1, '#c4232b');
  // "ÅBEN" sign in the door
  R(g, 51, 18, 10, 5, '#c4232b'); txt(g, 'ÅBEN', 52 - 4, 18, '#f4f1ea');
}
function drawStableFront(g, W) {
  R(g, 46, 1, 100, 11, '#e9e3d0'); R(g, 47, 2, 98, 9, '#3a271c');
  const s = 'SNEJBJERG RIDESKOLE';
  txt(g, s, 96 - txtW(s) / 2, 4, '#e9e3d0');
  // horseshoes either side
  for (const x of [38, 150]) { R(g, x, 4, 2, 6, '#c9cdd3'); R(g, x + 5, 4, 2, 6, '#c9cdd3'); R(g, x, 9, 7, 2, '#c9cdd3'); }
  // the wreath on the big stable door
  R(g, 90, 18, 12, 12, '#2e6a3a'); R(g, 93, 21, 6, 6, '#5a3e29'); R(g, 95, 27, 2, 4, '#c4232b'); R(g, 91, 19, 1, 1, '#c4232b'); R(g, 100, 25, 1, 1, '#c4232b');
  // two lanterns
  for (const x of [72, 116]) { R(g, x, 15, 4, 1, '#22252b'); R(g, x, 16, 4, 5, '#ffd884'); R(g, x - 1, 21, 6, 1, '#22252b'); }
}
function drawTreeLights(g) {
  const c = ['#ff4a4a', '#ffd84a', '#5ac8ff', '#ffffff'];
  for (let i = 0; i < 18; i++) R(g, 3 + ((i * 7) % 12), 6 + ((i * 11) % 22), 1, 1, c[i % 4]);
  R(g, 8, 0, 2, 4, '#ffd84a'); R(g, 7, 1, 4, 2, '#ffd84a');
}
// a horse seen from the side, in a winter blanket (28 × 22)
export function drawHorse(g, coat, blanket, light) {
  const mane = light ? '#b8b0a0' : '#2a1a10';
  R(g, 3, 20, 22, 2, '#00000033');
  R(g, 6, 7, 15, 8, coat); // body
  R(g, 6, 7, 15, 6, blanket); R(g, 6, 12, 15, 1, '#f4f1ea'); R(g, 6, 7, 15, 1, '#00000022');
  R(g, 20, 3, 3, 7, coat); R(g, 21, 1, 5, 4, coat); R(g, 25, 3, 2, 2, coat); // neck + head
  R(g, 20, 2, 2, 6, mane); R(g, 21, 0, 1, 2, coat); R(g, 23, 2, 1, 1, '#16171c'); R(g, 26, 4, 1, 1, '#16171c');
  R(g, 4, 8, 2, 7, mane); // tail
  for (const x of [7, 10, 17, 19]) { R(g, x, 15, 2, 5, coat); R(g, x, 19, 2, 1, '#22252b'); }
}

// ================= Brugsen =================
function shop(scene) {
  // a garland with red bows along the top wall
  scene.add.image(TS, TS - 2, tex(scene, 'sj_garland', 14 * TS, 8, (g, w) => { for (let x = 0; x < w; x += 2) R(g, x, 2 + Math.round(Math.sin(x / 6) * 2), 2, 3, '#2e6a3a'); for (let x = 10; x < w; x += 24) { R(g, x, 3, 4, 3, '#c4232b'); R(g, x + 1, 6, 2, 2, '#c4232b'); } })).setOrigin(0).setDepth(4);
  // the till and a bowl of klementiner on the counter
  sorted(scene, tex(scene, 'sj_till', 14, 12, (g) => { R(g, 1, 4, 12, 7, '#3a3d45'); R(g, 2, 1, 8, 4, '#1b2130'); R(g, 3, 2, 6, 2, '#7ac8f0'); R(g, 2, 6, 8, 1, '#c9cdd3'); })).setPosition(12 * TS + 4, 3 * TS + 6).setDepth(10.06);
  sorted(scene, tex(scene, 'sj_klem', 10, 6, (g) => { R(g, 0, 3, 10, 3, '#c9cdd3'); R(g, 1, 1, 3, 3, '#f08a2a'); R(g, 4, 0, 3, 3, '#f5a03a'); R(g, 6, 2, 3, 2, '#f08a2a'); })).setPosition(13 * TS + 10, 3 * TS + 6).setDepth(10.06);
  // the notes on the notice board
  scene.add.image(3 * TS + 8, TS + 8, tex(scene, 'sj_notes', 16, 16, (g) => { const c = ['#ffd84a', '#f4f1ea', '#ff8fc8', '#8ad16a', '#7ac8f0']; [[1, 2, 5, 5], [7, 1, 6, 4], [2, 8, 4, 5], [8, 7, 6, 6], [11, 2, 4, 3]].forEach(([x, y, w, h], i) => { R(g, x, y, w, h, c[i]); R(g, x + 2, y, 1, 1, '#c4232b'); }); })).setDepth(4);
}

// ================= the stable =================
const BOXES = [['PJEVS', 1.5], ['SIGURD', 4.5], ['FREJA', 7.5], ['NOVA', 10.5]];
function stable(scene) {
  // name plates on the wall above each box
  for (const [n, x] of BOXES) scene.add.text(x * TS + 8, TS + 10, n, { fontFamily: 'VT323', fontSize: '7px', color: '#e9e3d0', backgroundColor: '#3a271c', padding: { x: 1, y: 0 } }).setOrigin(0.5).setResolution(4).setDepth(12);
  // the horses in their boxes, heads out over the bars (Pjevs' box is empty – day19.js puts him back)
  const heads = [[4.5, '#6b4226', '#2a1a10', true], [7.5, '#a8764a', '#efe2c0', false], [10.5, '#3a2a22', '#16171c', true]];
  for (const [x, coat, mane, blaze] of heads) {
    const k = `sj_head_${coat}`;
    const h = scene.add.image(x * TS + 8, 4 * TS + 6, tex(scene, k, 18, 24, (g) => drawHead(g, coat, mane, blaze))).setOrigin(0.5, 1).setDepth(10 + (4 * TS + 6) / 1000);
    scene.tweens.add({ targets: h, y: h.y + 1.5, angle: { from: -2, to: 2 }, duration: 1400 + x * 90, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }
  // saddles and bridles on the wall, lanterns, a horseshoe for luck
  const saddle = tex(scene, 'sj_saddle', 14, 10, (g) => { R(g, 1, 3, 12, 5, '#6a3a1e'); R(g, 3, 1, 8, 3, '#7d4a2a'); R(g, 6, 8, 2, 2, '#8c919c'); R(g, 1, 7, 12, 1, '#4a2a1a'); });
  const bridle = tex(scene, 'sj_bridle', 12, 12, (g) => { R(g, 2, 1, 8, 2, '#4a2a1a'); R(g, 1, 2, 2, 8, '#4a2a1a'); R(g, 9, 2, 2, 8, '#4a2a1a'); R(g, 2, 9, 8, 2, '#4a2a1a'); R(g, 5, 3, 2, 2, '#d9b45e'); });
  for (const x of [14, 16]) scene.add.image(x * TS + 8, TS + 9, x === 14 ? bridle : saddle).setDepth(4);
  const lamp = tex(scene, 'sj_bulb', 4, 6, (g) => { R(g, 1, 0, 2, 1, '#3a3d45'); R(g, 0, 1, 4, 4, '#fff1c4'); R(g, 1, 5, 2, 1, '#ffd884'); });
  for (const [x, y] of [[5, 6], [15, 5], [21, 7], [9, 8]]) { scene.add.rectangle(x * TS + 8, y * TS - 6, 1, 10, 0x2a2018).setDepth(30); scene.add.image(x * TS + 8, y * TS + 1, lamp).setDepth(30); scene.addGlow(x * TS + 8, y * TS + 2, 1.6, 0.28, 0xffc870); }
  // straw on the floor
  const straw = tex(scene, 'sj_straw', 8, 5, (g) => { R(g, 0, 2, 3, 1, '#c4a55a'); R(g, 2, 1, 4, 1, '#dabf74'); R(g, 4, 3, 4, 1, '#b89a55'); });
  for (let i = 0; i < 40; i++) { const x = 1 + ((i * 37) % 23), y = 5 + ((i * 53) % 5); const t = scene.layer.getTileAt(x, y); if (!t || t.collides) continue; scene.add.image(x * TS + 4 + (i * 5) % 9, y * TS + 4 + (i * 3) % 9, straw).setDepth(1.5).setFlipX(i % 2 === 0); }
  // the tack room: the saddle racks along the back wall (with labels – day19.js reads them)
  scene.add.image(19 * TS, TS, tex(scene, 'sj_racks', 6 * TS, 2 * TS, drawRacks)).setOrigin(0).setDepth(4);
  // a sign on Kirsten's desk
  scene.add.text(15.5 * TS + 8, 7 * TS - 3, 'KONTOR', { fontFamily: 'VT323', fontSize: '7px', color: '#3a271c', backgroundColor: '#e9e3d0', padding: { x: 1, y: 0 } }).setOrigin(0.5).setResolution(4).setDepth(11);
}
// a horse's head seen from the front, over the box door (18 × 24)
export function drawHead(g, coat, mane, blaze) {
  R(g, 2, 0, 3, 5, coat); R(g, 13, 0, 3, 5, coat); R(g, 3, 1, 1, 3, '#2a1a10'); R(g, 14, 1, 1, 3, '#2a1a10'); // ears
  R(g, 3, 4, 12, 9, coat); R(g, 4, 13, 10, 7, coat); R(g, 5, 19, 8, 4, '#4a3a30'); R(g, 6, 20, 2, 1, '#22252b'); R(g, 10, 20, 2, 1, '#22252b');
  R(g, 6, 2, 6, 5, mane); R(g, 7, 7, 4, 1, mane); // forelock
  R(g, 4, 8, 2, 2, '#16171c'); R(g, 12, 8, 2, 2, '#16171c'); R(g, 4, 8, 1, 1, '#f4f1ea'); R(g, 12, 8, 1, 1, '#f4f1ea');
  if (blaze) { R(g, 8, 8, 2, 10, '#f4f1ea'); R(g, 7, 9, 4, 2, '#f4f1ea'); }
  R(g, 3, 12, 1, 6, '#00000022'); R(g, 14, 12, 1, 6, '#00000022');
  R(g, 4, 15, 10, 1, '#6a3a1e'); R(g, 8, 14, 2, 3, '#d9b45e'); // halter
}
function drawRacks(g) {
  // eight wooden racks with a saddle each, and a little label (the marks are shown big in day19.js)
  const labels = ['#e9e3d0', '#f2c76b', '#ff8fc8', '#7ac8f0', '#8ad16a', '#f4f1ea', '#c9cdd3', '#e9e3d0'];
  for (let i = 0; i < 8; i++) {
    const x = 2 + i * 12;
    R(g, x + 4, 6, 2, 12, '#5a3e29'); R(g, x, 10, 10, 6, '#6a3a1e'); R(g, x + 2, 8, 6, 3, '#7d4a2a'); R(g, x + 1, 16, 8, 1, '#4a2a1a');
    R(g, x + 1, 20, 8, 5, labels[i]); R(g, x + 2, 22, 6, 1, '#3a271c');
  }
}

// ================= Engvej 3 =================
function engvej(scene) {
  // the house: red wooden boards, white corners and window frames, a wreath, a horseshoe over the door
  scene.add.image(7 * TS, TS, tex(scene, 'sj_lhouse', 7 * TS, 3 * TS, drawLHouse)).setOrigin(0).setDepth(2);
  const candle = scene.addGlow(8 * TS + 8, 3 * TS + 6, 0.5, 0.6, 0xffb860);
  scene.tweens.add({ targets: candle, alpha: { from: 0.6, to: 0.35 }, duration: 260, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  // footprints in the snow: one person, to the shed and back, many times (she doesn't go far)
  const step = tex(scene, 'sj_step', 3, 5, (g) => { R(g, 0, 0, 3, 3, '#8d99ab'); R(g, 1, 3, 1, 2, '#8d99ab'); });
  for (let i = 0; i < 12; i++) scene.add.image(10 * TS + 4 + (i % 2) * 6, 4 * TS + 6 + i * 6, step).setDepth(1.6).setAlpha(0.7);
  // a bike under the snow by the hedge, a birdhouse, the shed
  sorted(scene, tex(scene, 'sj_bike', 16, 14, (g) => { R(g, 0, 7, 6, 6, '#22252b'); R(g, 10, 7, 6, 6, '#22252b'); R(g, 3, 6, 10, 1, '#c4232b'); R(g, 5, 3, 1, 4, '#c4232b'); R(g, 4, 2, 3, 1, '#22252b'); R(g, 12, 3, 1, 4, '#c4232b'); R(g, 0, 5, 16, 2, '#f4f8fd'); }), 15 * TS + 8, 5 * TS + 2);
  sorted(scene, tex(scene, 'sj_bird', 10, 18, (g) => { R(g, 4, 8, 2, 10, '#5a3e29'); R(g, 1, 3, 8, 6, '#8a2a2a'); R(g, 0, 1, 10, 3, '#eef3fa'); R(g, 4, 5, 2, 2, '#22252b'); }), 4 * TS + 8, 6 * TS + 10);
  sorted(scene, tex(scene, 'sj_shed', 32, 28, (g) => { R(g, 2, 8, 28, 18, '#8a2a2a'); for (let x = 2; x < 30; x += 4) R(g, x, 8, 1, 18, '#6e2020'); R(g, 0, 2, 32, 8, '#3a3d45'); R(g, 0, 0, 32, 4, '#eef3fa'); R(g, 12, 14, 8, 12, '#5a1a1a'); R(g, 2, 26, 28, 2, '#00000033'); }), 18 * TS + 8, 9 * TS + 12);
}
function drawLHouse(g, W, H) {
  // roof (black tar paper with snow), red boards, white trim
  R(g, 0, 0, W, 18, '#2c2c33'); for (let x = 0; x < W; x += 8) R(g, x, 0, 1, 18, '#22252b'); R(g, 0, 0, W, 9, '#eef3fa'); R(g, 0, 9, W, 2, '#dfe6ef');
  R(g, 0, 18, W, H - 18, '#9a2a24'); for (let x = 0; x < W; x += 3) R(g, x, 18, 1, H - 18, '#7e221d');
  R(g, 0, 18, 2, H - 18, '#f4f1ea'); R(g, W - 2, 18, 2, H - 18, '#f4f1ea');
  // windows (16 and 64 px in): the left one has a candle (lit), the right one is dark with the curtain drawn
  for (const x of [17, 65]) { R(g, x - 1, 22, 14, 14, '#f4f1ea'); R(g, x, 23, 12, 12, '#1b2130'); R(g, x + 5, 23, 2, 12, '#f4f1ea'); R(g, x, 28, 12, 2, '#f4f1ea'); }
  R(g, 20, 30, 2, 4, '#f4f1ea'); R(g, 20, 28, 2, 2, '#ffb860'); R(g, 66, 23, 4, 12, '#6a5a8a'); R(g, 72, 23, 4, 12, '#6a5a8a');
  // the door (green), a wreath, and a horseshoe over it
  R(g, 49, 22, 14, 26, '#f4f1ea'); R(g, 50, 23, 12, 25, '#2e5a3a'); R(g, 59, 34, 2, 2, '#d9b45e'); R(g, 52, 40, 8, 1, '#c9cdd3');
  R(g, 52, 26, 8, 8, '#3a7a4a'); R(g, 54, 28, 4, 4, '#2e5a3a'); R(g, 55, 33, 2, 3, '#c4232b');
  R(g, 53, 19, 2, 3, '#c9cdd3'); R(g, 57, 19, 2, 3, '#c9cdd3'); R(g, 53, 21, 6, 1, '#c9cdd3');
  // the house number
  R(g, 39, 26, 7, 9, '#f4f1ea'); txt(g, '3', 41, 28, '#22252b');
}
