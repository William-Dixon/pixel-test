// ✏️ DAY 18 · Politigården, drawn after the real building (Hack Kampmann and Aage Rafn, 1918–24):
// - Rundgården, the round courtyard: 44 m across, 44 pairs of columns (88 columns) carrying the offices above,
//   the floor laid in Danish Faxe limestone. Reached from Polititorvet by a stair.
// - Kasper's lab in the basement (made up): servers, an audio desk, an old reel-to-reel and no window.
// Everything big is drawn here as pictures laid over the map (places.js marks the tiles underneath).
const TS = 16;
const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function tex(scene, key, w, h, draw) {
  if (!scene.textures.exists(key)) { const t = scene.textures.createCanvas(key, w, h); draw(t.getContext(), w, h); t.refresh(); }
  return key;
}

// ✏️ the courtyard's geometry, in pixels (keep in step with the 'gaard' map in places.js)
export const RUND = { cx: 13 * TS, cy: 10.5 * TS, ring: 7.45 * TS, wall: 9.65 * TS, pairs: 44 };
export const TREE = { x: 13 * TS, y: 11 * TS }; // the foot of the Christmas tree in the middle

export function pgDecor(scene, area) {
  if (area === 'gaard') gaard(scene);
  else if (area === 'kaelder') kaelder(scene);
  else if (area === 'outside') outside(scene);
}

// ================= Polititorvet: the gate =================
function outside(scene) {
  scene.addGlow(23 * TS, 4 * TS + 6, 0.6, 0.5, 0xffd27a); // the lantern by the gate
  scene.addGlow(23 * TS, 5 * TS + 8, 0.9, 0.18, 0xffd27a);
}

// ================= Rundgården =================
function gaard(scene) {
  const W = scene.mapW * TS, H = scene.mapH * TS;
  scene.add.image(0, 0, tex(scene, 'pg_floor', W, H, drawCourt)).setOrigin(0).setDepth(1);
  // the columns: one picture per pair, sorted with the people walking among them
  const pair = tex(scene, 'pg_pair', 14, 34, drawPair);
  for (let k = 0; k < RUND.pairs; k++) {
    const a = (k / RUND.pairs) * Math.PI * 2;
    // the four ways in (north, south, east, west): the pair standing in the opening is left out of the picture
    if (k % 11 === 0) continue;
    const x = RUND.cx + Math.cos(a) * RUND.ring, y = RUND.cy + Math.sin(a) * RUND.ring;
    scene.add.image(Math.round(x), Math.round(y) + 3, pair).setOrigin(0.5, 1).setDepth(10 + (y + 3) / 1000);
  }
  // Ole's snow piles (the map's 's' tiles lie under the floor picture, so they are drawn here)
  const pile = tex(scene, 'pg_pile', 18, 12, (g) => { R(g, 1, 10, 16, 2, '#00000033'); R(g, 1, 6, 16, 5, '#cdd7e4'); R(g, 2, 4, 14, 4, '#dfe6ef'); R(g, 4, 2, 10, 3, '#eef3f8'); R(g, 6, 1, 6, 2, '#f4f8fd'); R(g, 11, 7, 4, 2, '#aebbcd'); R(g, 3, 5, 2, 1, '#ffffff'); });
  for (let y = 0; y < scene.mapH; y++) for (let x = 0; x < scene.mapW; x++) {
    const t = scene.layer.getTileAt(x, y);
    if (t && t.index === scene.layer.getTileAt(x, y).index && scene.area?.rows?.[y]?.[x] === 's') scene.add.image(x * TS + 8, y * TS + 12, pile).setOrigin(0.5, 1).setDepth(10 + (y * TS + 12) / 1000);
  }
  // the Christmas tree in the middle (the staff put it up every year – made up, but it would look like this)
  const tree = scene.add.image(TREE.x, TREE.y + 2, tex(scene, 'pg_tree', 44, 70, drawTree)).setOrigin(0.5, 1).setDepth(10 + (TREE.y + 2) / 1000);
  const lights = scene.add.image(TREE.x, TREE.y + 2, tex(scene, 'pg_tree_l', 44, 70, drawTreeLights)).setOrigin(0.5, 1).setDepth(tree.depth + 0.0001);
  scene.tweens.add({ targets: lights, alpha: { from: 1, to: 0.45 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  scene.addGlow(TREE.x, TREE.y - 30, 1.6, 0.35, 0xffd27a);
  scene.addGlow(TREE.x, TREE.y - 62, 0.45, 0.8, 0xfff2b0); // the star
  // lanterns hanging in the colonnade, and the windows of the offices above
  for (let k = 0; k < 12; k++) {
    const a = ((k + 0.5) / 12) * Math.PI * 2, r = (RUND.ring + RUND.wall) / 2;
    scene.addGlow(RUND.cx + Math.cos(a) * r, RUND.cy + Math.sin(a) * r, 0.55, 0.42, 0xffcf80);
  }
  for (let k = 0; k < 9; k++) {
    const a = Math.PI + ((k + 0.5) / 9) * Math.PI;
    scene.addGlow(RUND.cx + Math.cos(a) * (RUND.wall + 6), RUND.cy + Math.sin(a) * (RUND.wall + 6) - 12, 0.5, 0.3, 0xffd890);
  }
  scene.addGlow(7 * TS + 8, 2 * TS + 4, 0.6, 0.5, 0xbfe0ff); // the lamp over the basement door
  scene.addGlow(18 * TS + 8, 2 * TS + 4, 0.5, 0.42, 0xffe0a8); // ✏️ day 22: the lamp over the archive door
}

function drawCourt(g, W, H) {
  const { cx, cy, ring, wall } = RUND, r = rng(1801);
  // 1. the building around it: roofs under snow
  R(g, 0, 0, W, H, '#3a3f4a');
  for (let i = 0; i < 900; i++) R(g, Math.floor(r() * W), Math.floor(r() * H), 2, 1, r() < 0.5 ? '#dfe6ef' : '#c3cede');
  for (let y = 0; y < H; y += 12) R(g, 0, y, W, 1, '#2c3039');
  // 2. the colonnade: dark limestone in the shadow of the offices above (no snow gets in here)
  circle(g, cx, cy, wall, '#7d786b');
  for (let k = 0; k < 88; k++) { const a = (k / 88) * Math.PI * 2; line(g, cx + Math.cos(a) * ring, cy + Math.sin(a) * ring, cx + Math.cos(a) * wall, cy + Math.sin(a) * wall, '#6c675b'); }
  for (let rr = ring + 9; rr < wall; rr += 9) ringLine(g, cx, cy, rr, '#6c675b');
  // 3. the courtyard: Faxe limestone in rings, with a light snow on top
  circle(g, cx, cy, ring + 2, '#d9d2c0');
  const tones = ['#d9d2c0', '#d2cab6', '#ded8c8', '#cfc6b0'];
  for (let rr = ring; rr > 8; rr -= 10) { circle(g, cx, cy, rr, tones[Math.floor(rr / 10) % 4]); ringLine(g, cx, cy, rr, '#b9b09a'); }
  for (let rr = 18; rr <= ring; rr += 10) {
    const n = Math.max(8, Math.floor((rr * Math.PI * 2) / 22));
    for (let k = 0; k < n; k++) { const a = (k + (Math.floor(rr / 10) % 2) * 0.5) / n * Math.PI * 2; line(g, cx + Math.cos(a) * (rr - 10), cy + Math.sin(a) * (rr - 10), cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, '#bfb7a1'); }
  }
  circle(g, cx, cy, 10, '#c9c0aa'); ringLine(g, cx, cy, 10, '#a89f88'); // the round stone in the very middle
  // snow: thin in the middle (where people walk), thicker along the columns
  for (let i = 0; i < 2600; i++) {
    const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * ring, edge = rr / ring;
    if (r() < 0.25 + edge * 0.7) R(g, Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr), 2, 1, r() < 0.6 ? '#eef3f8' : '#dfe6ef');
  }
  for (let k = 0; k < 120; k++) { const a = r() * Math.PI * 2, rr = ring - 6 - r() * 8; R(g, Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr), 4, 2, '#f4f8fd'); }
  // footprints in the snow: someone walked from the stair to the basement door tonight (Kasper)
  for (let i = 0; i < 16; i++) { const t = i / 15, x = cx + (7.5 * TS - cx) * t + (i % 2 ? 2 : -2), y = (18 * TS) + (3.6 * TS - 18 * TS) * t; R(g, Math.round(x), Math.round(y), 2, 3, '#b9c4d2'); }
  // 4. the inner facade on the far side (north half): pale render, tall windows, warm light in some of them
  for (let x = 0; x < W; x++) {
    const dx = x - cx; if (Math.abs(dx) > wall) continue;
    const yb = cy - Math.sqrt(wall * wall - dx * dx); // the foot of the facade
    for (let y = Math.round(yb) - 26; y < Math.round(yb); y++) if (y >= 0) R(g, x, y, 1, 1, '#c9bfa5');
    R(g, x, Math.round(yb) - 27, 1, 1, '#ddd4bd'); R(g, x, Math.round(yb) - 1, 1, 1, '#8c8268');
    const arc = Math.round((Math.atan2(yb - cy, dx) + Math.PI) * wall); // where along the curve we are
    if (arc % 15 < 6) { // a window, two floors
      const lit = (Math.floor(arc / 15) * 7) % 5 < 2;
      for (const [y0, h] of [[22, 8], [11, 8]]) for (let y = Math.round(yb) - y0; y < Math.round(yb) - y0 + h; y++) if (y >= 0) R(g, x, y, 1, 1, arc % 15 === 0 || arc % 15 === 5 ? '#2a2620' : lit && y0 === 22 ? '#f2c66a' : '#2f3440');
    }
  }
}
function circle(g, cx, cy, rr, col) { g.fillStyle = col; g.beginPath(); g.arc(cx, cy, rr, 0, Math.PI * 2); g.fill(); }
function ringLine(g, cx, cy, rr, col) { g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, rr, 0, Math.PI * 2); g.stroke(); }
function line(g, x0, y0, x1, y1, col) { g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }

// one pair of Doric columns: plinth, fluted shafts, capital, a little snow on top
function drawPair(g, w, h) {
  R(g, 1, h - 3, 12, 3, '#00000044');
  for (const x0 of [1, 8]) {
    R(g, x0 - 1, h - 5, 7, 3, '#b8ae96'); R(g, x0 - 1, h - 5, 7, 1, '#d7ceb8'); // plinth
    R(g, x0, 6, 5, h - 11, '#e6dfcc'); R(g, x0, 6, 1, h - 11, '#f4efe2'); R(g, x0 + 4, 6, 1, h - 11, '#bdb39b'); // shaft, lit from the left
    R(g, x0 + 2, 7, 1, h - 13, '#d2c9b3'); // a flute
    R(g, x0 - 1, 3, 7, 3, '#d7ceb8'); R(g, x0 - 1, 5, 7, 1, '#b8ae96'); // capital
  }
  R(g, 0, 1, 14, 2, '#cfc6b0'); R(g, 0, 0, 14, 1, '#f4f8fd'); R(g, 2, 1, 4, 1, '#eef3f8'); R(g, 9, 1, 3, 1, '#eef3f8');
}

function drawTree(g, w, h) {
  R(g, 8, h - 4, 28, 4, '#00000055');
  R(g, 19, h - 12, 6, 9, '#6b4a2e'); R(g, 15, h - 6, 14, 4, '#8a3340'); R(g, 15, h - 6, 14, 1, '#a8434f'); // trunk in a red pot
  const tiers = [[22, 6, 6], [22, 11, 12], [22, 18, 18], [22, 26, 24], [22, 35, 30], [22, 45, 36], [22, 55, 42]];
  tiers.forEach(([x, y, ww], i) => {
    for (let k = 0; k < 9; k++) R(g, x - ww / 2 + k * (ww / 18), y + k, ww - k * (ww / 9), 1, ['#2a5e37', '#2f6b3f', '#24532f'][(i + k) % 3]);
    R(g, x - ww / 2, y + 8, ww, 1, '#1d4427');
    for (let k = 0; k < ww / 3; k++) R(g, Math.round(x - ww / 2 + 1 + k * 3), y + 8, 2, 1, '#eef3f8'); // snow on the branches
  });
  R(g, 21, 1, 2, 4, '#facc15'); R(g, 19, 2, 6, 2, '#facc15'); R(g, 21, 0, 2, 1, '#fff6c0'); // the star
}
function drawTreeLights(g) {
  const r = rng(1802);
  for (let i = 0; i < 38; i++) {
    const y = 8 + r() * 54, half = 3 + (y / 62) * 18, x = 22 + (r() * 2 - 1) * half;
    R(g, Math.round(x), Math.round(y), 1, 1, ['#ffe680', '#fff6c0', '#ffd27a', '#f8b4b4'][i % 4]);
  }
}

// ================= Kasper's lab =================
function kaelder(scene) {
  // pipes and a cable tray under the ceiling, a fluorescent tube, a sign on the door
  scene.add.image(0, 0, tex(scene, 'lab_pipes', scene.mapW * TS, 20, (g, w) => {
    R(g, 0, 3, w, 3, '#8b93a1'); R(g, 0, 3, w, 1, '#a3abb8'); R(g, 0, 9, w, 2, '#c0302a'); R(g, 0, 9, w, 1, '#d9534f');
    for (let x = 8; x < w; x += 40) { R(g, x, 2, 3, 5, '#6b7280'); R(g, x + 1, 8, 1, 4, '#6b7280'); }
    R(g, 3 * TS, 13, w - 3 * TS, 2, '#3a3d46'); for (let x = 3 * TS; x < w; x += 6) R(g, x, 12, 1, 4, '#4b5060'); // the cable tray
    R(g, 40, 15, 44, 3, '#eef6ff'); R(g, 200, 15, 44, 3, '#eef6ff'); // two tubes
  })).setOrigin(0, 0).setPosition(0, 14).setDepth(3);
  scene.addGlow(62, 32, 1.2, 0.2, 0xeef6ff); scene.addGlow(222, 32, 1.2, 0.2, 0xeef6ff);
  // blinking lights on the servers
  const leds = [];
  for (let x = 15; x <= 19; x++) for (let k = 0; k < 7; k++) {
    const led = scene.add.rectangle(x * TS + 4 + (k % 2) * 4, TS + 4 + k * 3 + (k > 3 ? 6 : 0), 1, 1, [0x4ade80, 0x60a5fa, 0xfbbf24][(x + k) % 3]).setOrigin(0).setDepth(4);
    leds.push(led);
  }
  scene.time.addEvent({ delay: 180, loop: true, callback: () => { for (const l of leds) if (Math.random() < 0.3) l.setVisible(!l.visible); } });
  // the VU meters on the audio desk and the reels: still, until something plays (day18.js calls scene.labPlay(true))
  const vu = [0, 1, 2, 3].map((i) => scene.add.rectangle(6 * TS + 3 + i * 10, 4 * TS + 12, 3, 2, i === 3 ? 0xef4444 : 0x4ade80).setOrigin(0, 1).setDepth(6));
  const reels = [2, 9].map((x) => scene.add.image(9 * TS + x + 2.5, 4 * TS + 3.5, tex(scene, 'lab_spoke', 5, 5, (g) => { R(g, 2, 0, 1, 5, '#c9cdd3'); R(g, 0, 2, 5, 1, '#c9cdd3'); })).setDepth(6));
  let playing = false;
  scene.labPlay = (on) => { playing = on; };
  scene.time.addEvent({ delay: 70, loop: true, callback: () => {
    vu.forEach((v, i) => { v.height = playing ? 2 + Math.random() * (i === 3 ? 4 : 9) : 2; });
    if (playing) reels.forEach((r, i) => { r.angle += i ? 30 : 22; });
  } });
}
