// ✏️ DAY 17 · Søndre Campus, drawn after the real place:
// - Building 22 and its neighbours: six-storey blocks clad in pale travertine, tall window slots and bands of
//   perforated bronze metal panels, a glass ground floor, and a glass bridge between two buildings.
// - Building 21 (KUA2) has a big LED "media mesh" screen on its facade that shows art at night (animated here).
// - Karen Blixens Plads (COBE, 2019): a carpet of hand-laid tiles over soft hills. The "bicycle hills" are hollow,
//   with arched caves full of bikes that glow like lanterns at night, and steps cut into their sides.
//   Planted beds, long benches, the green hills of Amager Fælled at the edge, and the rambla to the metro.
// Everything big is drawn here as pictures laid over the map (places.js marks the tiles underneath as solid).
import { drawText, textWidth } from '../art.js';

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
const pick = (r, a) => a[Math.floor(r() * a.length)];
function tex(scene, key, w, h, draw) {
  if (!scene.textures.exists(key)) { const t = scene.textures.createCanvas(key, w, h); draw(t.getContext(), w, h); t.refresh(); }
  return key;
}

// ✏️ where things are on the outside map (tiles) – keep in step with places.js
export const HILLS = [
  { x: 1, y: 8, w: 8, h: 3, caves: [2.5, 5.6], steps: 'right', seed: 31 },
  { x: 28, y: 8, w: 6, h: 3, caves: [2.2, 4.4], steps: 'left', seed: 47 },
];
const MESH = { x: 456, y: 6, w: 176, h: 40 };

export function campusDecor(scene, area) {
  if (area === 'outside') outside(scene);
  else if (area === 'foyer') foyer(scene);
  else if (area === 'bibliotek') library(scene);
}

// ================= outside =================
function outside(scene) {
  scene.add.image(0, 0, tex(scene, 'ku_facade', 640, 80, drawFacade)).setOrigin(0).setDepth(1);
  // the media mesh on building 21: LEDs, so it glows above the night
  const t = scene.textures.exists('ku_mesh') ? scene.textures.get('ku_mesh') : scene.textures.createCanvas('ku_mesh', MESH.w, MESH.h);
  scene.add.image(MESH.x, MESH.y, 'ku_mesh').setOrigin(0).setDepth(20.5).setAlpha(0.92);
  let frame = 0;
  const show = () => { drawMesh(t.getContext(), frame++); t.refresh(); };
  show(); scene.time.addEvent({ delay: 3200, loop: true, callback: show });
  scene.addGlow(MESH.x + MESH.w / 2, MESH.y + MESH.h / 2, 2.6, 0.18, 0x8fb8ff);
  // the bicycle hills, sorted with the people walking around them
  for (const h of HILLS) {
    const key = tex(scene, `ku_hill_${h.seed}`, h.w * TS, (h.h + 1) * TS, (g, w, hh) => drawHill(g, w, hh, h));
    scene.add.image(h.x * TS, (h.y - 1) * TS, key).setOrigin(0).setDepth(10 + ((h.y + h.h) * TS) / 1000);
    for (const cx of h.caves) {
      scene.addGlow((h.x + cx) * TS, (h.y + h.h) * TS - 7, 0.55, 0.6, 0xffc870); // the caves glow like lanterns
      scene.addGlow((h.x + cx) * TS, (h.y + h.h) * TS + 4, 0.9, 0.22, 0xffb860); // light spilling onto the snow
    }
  }
  // light from the glass ground floor and the entrance
  for (const x of [3, 7, 16, 18, 20, 22, 24]) scene.addGlow(x * TS + 8, 4 * TS + 12, 0.55, 0.28, 0xffe0a0);
  scene.addGlow(13 * TS, 4 * TS + 10, 0.9, 0.45, 0xfff0c8);
  scene.addGlow(27 * TS, 1.5 * TS, 0.8, 0.25, 0xcfe6ff); // the glass bridge
}

function travertine(g, x0, y0, w, h, r) {
  const tones = ['#d9ceb5', '#d3c7ac', '#ddd3bc', '#cfc3a6', '#d6cbb0'];
  for (let y = y0; y < y0 + h; y += 7) for (let x = x0 - ((y / 7) % 2) * 6; x < x0 + w; x += 12) {
    const xx = Math.max(x, x0), ww = Math.min(x + 12, x0 + w) - xx, hh = Math.min(7, y0 + h - y);
    if (ww <= 0) continue;
    R(g, xx, y, ww, hh, pick(r, tones));
    R(g, xx, y, ww, 1, '#e4dbc6'); // light top edge of each stone
    for (let k = 0; k < 3; k++) R(g, xx + Math.floor(r() * ww), y + 1 + Math.floor(r() * (hh - 1)), 1, 1, '#b9ab8c'); // travertine pits
    if (r() < 0.5) R(g, xx + 1, y + 3 + Math.floor(r() * 3), Math.max(1, ww - 3), 1, '#cbbfa2'); // the grain
  }
}
function perforated(g, x, y, w, h) {
  R(g, x, y, w, h, '#7d6b4c');
  for (let yy = y; yy < y + h; yy++) for (let xx = x + (yy % 2); xx < x + w; xx += 2) R(g, xx, yy, 1, 1, '#5f5038');
  R(g, x, y, w, 1, '#9c8762'); R(g, x, y + h - 1, w, 1, '#4f4230');
}
function windowSlot(g, x, y, w, h, lit, r) {
  R(g, x - 1, y - 1, w + 2, h + 2, '#8c8f96');
  R(g, x, y, w, h, lit ? '#e9c27a' : '#1d2a3c');
  if (lit) {
    R(g, x, y, w, 2, '#ffe4a6');
    if (r() < 0.5) R(g, x, y + h - 4, w, 1, '#8a5f3a'); // a desk
    if (r() < 0.25) { R(g, x + 1, y + h - 7, 2, 3, '#3a2a22'); R(g, x + 1, y + h - 9, 2, 2, '#c99872'); } // someone still working
  } else {
    R(g, x, y + 1, 1, 3, '#3a4f6c'); if (w > 4) R(g, x + w - 2, y + 4, 1, 3, '#2f405a');
  }
  R(g, x - 1, y + h + 1, w + 2, 1, '#eef3fa'); // snow on the sill
}

function drawFacade(g) {
  const r = rng(1701);
  // --- the sky edge and the roofs (with snow)
  R(g, 0, 0, 640, 80, '#1b1d24');
  // --- building 22 (x 0–415) and building 21 (x 448–639): travertine
  for (const [x0, w] of [[0, 416], [448, 192]]) {
    travertine(g, x0, 4, w, 46, r);
    R(g, x0, 2, w, 3, '#6f6a62'); R(g, x0, 1, w, 1, '#8c867c'); // parapet
    for (let x = x0; x < x0 + w; x += 1 + Math.floor(r() * 3)) R(g, x, 0, 1 + Math.floor(r() * 3), 1 + Math.floor(r() * 2), '#eef3fa'); // snow on the parapet
    for (const y of [19, 33]) R(g, x0, y, w, 1, '#b9ab8f'); // floor lines
  }
  // window rhythm on building 22: slots, wide windows and bands of perforated bronze panels
  for (let m = 0; m < 26; m++) {
    const x = m * 16, kind = [0, 0, 1, 0, 2, 0, 1, 0, 0, 2][m % 10];
    for (const fy of [6, 20, 34]) {
      if (kind === 2) { perforated(g, x + 2, fy, 12, 12); continue; }
      const lit = r() < (fy === 34 ? 0.45 : 0.3);
      if (kind === 1) windowSlot(g, x + 3, fy + 1, 9, 10, lit, r);
      else { windowSlot(g, x + 3, fy + 1, 3, 10, lit, r); windowSlot(g, x + 9, fy + 1, 3, 10, r() < 0.3, r); }
    }
  }
  // the big building number
  const big = (txt, x, y, s, col) => { const c = document.createElement('canvas'); c.width = textWidth(txt) + 2; c.height = 8; drawText(c.getContext('2d'), txt, 0, 1, col); g.imageSmoothingEnabled = false; g.drawImage(c, x, y, c.width * s, c.height * s); };
  R(g, 222, 7, 26, 22, '#d9ceb5'); big('22', 225, 9, 3, '#2a2c33');
  // --- ground floor: glass between stone pillars
  R(g, 0, 48, 416, 32, '#2b3445');
  for (let x = 0; x < 416; x += 16) {
    const lib = x >= 256 && x < 384, door = x === 192 || x === 208;
    R(g, x + 1, 50, 14, 30, door ? '#3a4658' : lib ? '#c99a5a' : '#c8a46a');
    if (lib) { // the study library: shelves, green lamps
      if (x === 304) { // the window with the back of a shelf pressed against the glass
        R(g, x + 1, 52, 14, 28, '#4a3322'); for (let k = x + 2; k < x + 15; k += 3) R(g, k, 53, 1, 26, '#3a271c'); R(g, x + 1, 52, 14, 1, '#6a4a33');
      } else {
        R(g, x + 1, 50, 14, 3, '#f2d9a0');
        for (const sy of [56, 64, 72]) { R(g, x + 2, sy, 12, 1, '#5a3e29'); for (let k = x + 2; k < x + 14; k += 1 + (k % 3 === 0 ? 1 : 0)) R(g, k, sy - 5, 1, 5, pick(r, ['#8a3340', '#2f4f7a', '#3f6b45', '#e9e3d0', '#c99a3a', '#5a3a6a'])); }
        if (x % 32 === 0) { R(g, x + 9, 74, 5, 1, '#2e6a3a'); R(g, x + 10, 73, 3, 1, '#fff2a8'); }
      }
    } else if (!door) { // the foyer and offices: ceiling lights and a plant or a person
      R(g, x + 1, 50, 14, 2, '#fff0c8'); for (let k = x + 3; k < x + 14; k += 5) R(g, k, 52, 2, 1, '#ffffff');
      if (r() < 0.3) { R(g, x + 5, 70, 5, 8, '#2f6b45'); R(g, x + 6, 66, 3, 4, '#3c8456'); R(g, x + 5, 76, 5, 4, '#8a4f2f'); }
      R(g, x + 1, 78, 14, 2, '#9a8a70');
    }
    R(g, x, 48, 2, 32, '#cfc3a6'); R(g, x, 48, 1, 32, '#e4dbc6'); // stone pillars
    R(g, x + 8, 50, 1, 30, '#3a3f4a'); // mullion
  }
  // the entrance: double glass doors, a dark canopy with the university's name
  R(g, 192, 52, 32, 28, '#1b1d24'); R(g, 194, 54, 13, 26, '#9fc0ea66'); R(g, 209, 54, 13, 26, '#9fc0ea66'); R(g, 194, 54, 28, 4, '#fff0c855');
  R(g, 206, 62, 1, 8, '#c9cdd3'); R(g, 209, 62, 1, 8, '#c9cdd3');
  R(g, 150, 42, 116, 7, '#2a2c33'); R(g, 150, 49, 116, 1, '#0e0f12');
  drawText(g, 'KØBENHAVNS UNIVERSITET', 208 - Math.floor(textWidth('KØBENHAVNS UNIVERSITET') / 2), 43, '#f4f1ea');
  R(g, 150, 41, 116, 1, '#eef3fa');
  // a little red square sign by the door: building 22, ground floor
  R(g, 227, 56, 10, 10, '#901a1e'); drawText(g, '22', 228, 58, '#ffffff');
  // --- the glass bridge between the buildings (x 416–447), and the passage under it
  R(g, 416, 0, 32, 80, '#14161c');
  R(g, 416, 8, 32, 26, '#4a6a8a'); R(g, 416, 8, 32, 2, '#cfe6ff'); R(g, 416, 32, 32, 2, '#6f6a62');
  for (let x = 416; x < 448; x += 6) R(g, x, 10, 1, 22, '#2b3a4e');
  R(g, 420, 22, 3, 6, '#2a2c33'); R(g, 438, 20, 3, 8, '#2a2c33'); // two figures crossing
  R(g, 416, 7, 32, 1, '#eef3fa');
  R(g, 420, 40, 24, 40, '#0b0c10'); R(g, 428, 46, 8, 2, '#ffe7a0'); // the passage, a lamp deep inside
  // --- building 21's ground floor and the frame around the media mesh
  R(g, 448, 48, 192, 32, '#2b3445');
  for (let x = 448; x < 640; x += 16) { R(g, x + 1, 50, 14, 30, '#b89a68'); R(g, x + 1, 50, 14, 2, '#fff0c8'); R(g, x, 48, 2, 32, '#cfc3a6'); R(g, x + 8, 50, 1, 30, '#3a3f4a'); }
  R(g, MESH.x - 2, MESH.y - 2, MESH.w + 4, MESH.h + 4, '#3a3d46');
  R(g, 600, 56, 10, 10, '#901a1e'); drawText(g, '21', 601, 58, '#ffffff');
  // snow drifts along the foot of the buildings
  for (let x = 0; x < 640; x += 2 + Math.floor(r() * 4)) R(g, x, 78 + Math.floor(r() * 2), 2 + Math.floor(r() * 5), 2, '#dfe7f2');
}

// the media mesh: an LED grid, 88 × 20 dots, one picture every few seconds
const MESH_COLS = 88, MESH_ROWS = 20;
function drawMesh(g, frame) {
  R(g, 0, 0, MESH.w, MESH.h, '#07080c');
  const px = new Map(); // "x,y" → colour
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < MESH_COLS && y < MESH_ROWS) px.set(`${x},${y}`, c); };
  const text = (t, x, y, c) => { const cv = document.createElement('canvas'); cv.width = 120; cv.height = 8; const cg = cv.getContext('2d'); drawText(cg, t, 0, 1, '#fff'); const d = cg.getImageData(0, 0, 120, 8).data; for (let yy = 0; yy < 8; yy++) for (let xx = 0; xx < 120; xx++) if (d[(yy * 120 + xx) * 4 + 3] > 100) put(x + xx, y + yy - 1, c); };
  const center = (t, y, c) => text(t, Math.floor((MESH_COLS - textWidth(t)) / 2), y, c);
  const r = rng(900 + frame);
  switch (frame % 5) {
    case 0: // falling snow and a Christmas greeting
      for (let i = 0; i < 40; i++) put(Math.floor(r() * MESH_COLS), Math.floor(r() * MESH_ROWS), '#cfe6ff');
      center('GLÆDELIG JUL', 7, '#ffd86a');
      break;
    case 1: { // a Christmas tree and stars
      for (let i = 0; i < 9; i++) for (let x = -i; x <= i; x++) put(44 + x, 3 + i + Math.floor(i / 3), (x + i) % 5 === 0 ? pick(r, ['#ff5a5a', '#ffd86a', '#7ad1ff']) : '#2fa35a');
      put(44, 2, '#ffd86a'); put(43, 2, '#ffd86a'); put(45, 2, '#ffd86a'); put(44, 1, '#ffd86a');
      for (let y = 15; y < 18; y++) put(44, y, '#8a5a32');
      for (let i = 0; i < 14; i++) put(Math.floor(r() * MESH_COLS), Math.floor(r() * 8), '#ffffff');
      break;
    }
    case 2: // the name of the place
      center('SØNDRE', 3, '#ffffff'); center('CAMPUS', 11, '#ff6a6a');
      break;
    case 3: { // a pixel dog, wagging (someone at Kunst- og Kulturvidenskab likes dogs)
      const dog = ['......XX......', '.....XXXX...X.', 'XX..XXXXXXXXX.', 'XXXXXXXXXXXX..', '.XXXXXXXXXX...', '..XX.....XX...', '..XX.....XX...'];
      dog.forEach((row, y) => [...row].forEach((c, x) => { if (c === 'X') put(20 + x, 6 + y, '#e0b070'); }));
      put(26, 7, '#111111'); text('VUF', 46, 8, '#ffd86a');
      break;
    }
    default: // a big heart
      for (let y = -8; y <= 8; y++) for (let x = -10; x <= 10; x++) { const X = x / 9, Y = -y / 8 + 0.15; if ((X * X + Y * Y - 1) ** 3 - X * X * Y * Y * Y < 0) put(44 + x, 10 + y, '#ff4a6a'); }
  }
  for (let y = 0; y < MESH_ROWS; y++) for (let x = 0; x < MESH_COLS; x++) {
    const c = px.get(`${x},${y}`);
    R(g, x * 2, y * 2, 1, 1, c || '#14161d');
  }
}

// a hollow bicycle hill: tiled shell, snow on top, steps cut into one side, arched caves full of bikes
function drawHill(g, W, H, h) {
  const r = rng(h.seed);
  const baseY = H - 1, frontH = 15;
  const crest = (x) => { const s = Math.sin(Math.PI * Math.min(1, Math.max(0, (x + 0.5) / W))); return 3 + (1 - Math.pow(s, 0.7)) * (H - frontH - 6); };
  const edge = (x) => Math.min(x, W - 1 - x);
  for (let x = 0; x < W; x++) {
    const top = Math.round(crest(x)), e = edge(x), round = e < 10 ? Math.round((10 - e) * 1.1) : 0;
    const faceTop = Math.max(top + 2, baseY - frontH + round), y0 = Math.min(faceTop, top + round);
    for (let y = y0; y <= baseY; y++) {
      const onFace = y >= faceTop;
      const tile = ((Math.floor(x / 4) + Math.floor(y / 3)) % 2) === 0;
      let c = onFace ? (tile ? '#a59d8e' : '#9a9283') : (tile ? '#c3bcae' : '#bbb4a5');
      if (onFace && (x % 4 === 0 || (y - faceTop) % 3 === 0)) c = '#8c8476';
      if (!onFace && (x % 4 === 0)) c = '#b0a999';
      if (e < 3) c = '#857e71';
      R(g, x, y, 1, 1, c);
    }
    // snow lying on the top
    for (let y = y0; y < faceTop - 1; y++) if (r() < 0.55 - (y - y0) * 0.03) R(g, x, y, 1, 1, r() < 0.7 ? '#eef3fa' : '#dfe7f2');
    R(g, x, y0, 1, 1, '#f6f9fd');
    R(g, x, baseY, 1, 1, '#6f685c');
  }
  // steps cut into the side (an outdoor auditorium)
  const sx0 = h.steps === 'right' ? Math.floor(W * 0.58) : 4, sx1 = h.steps === 'right' ? W - 6 : Math.floor(W * 0.42);
  for (let x = sx0; x < sx1; x++) {
    const top = Math.round(crest(x)) + 2, bot = baseY - frontH;
    for (let y = top; y < bot; y += 3) { R(g, x, y, 1, 1, '#d6d0c3'); R(g, x, y + 1, 1, 1, '#8c8476'); if (r() < 0.6) R(g, x, y, 1, 1, '#f6f9fd'); }
  }
  // the caves: arched openings, warm light, bikes inside
  for (const cx0 of h.caves) {
    const cx = Math.round(cx0 * TS), cw = 20, ch = 13, top = baseY - ch;
    for (let y = 0; y < ch; y++) {
      const half = y < 6 ? Math.round(Math.sqrt(Math.max(0, 36 - (6 - y) ** 2)) / 6 * (cw / 2)) : cw / 2;
      for (let x = -half; x < half; x++) {
        const d = Math.abs(x) / (cw / 2) + (ch - y) / ch * 0.3;
        R(g, cx + x, top + y, 1, 1, d < 0.5 ? '#ffe7a8' : d < 0.8 ? '#f2c070' : '#c98a3a');
      }
      R(g, cx - half - 1, top + y, 1, 1, '#5f584c'); R(g, cx + half, top + y, 1, 1, '#5f584c');
    }
    R(g, cx - 4, top - 1, 8, 1, '#5f584c');
    // bikes: wheels and frames in silhouette
    for (const bx of [-7, 1]) {
      const by = baseY - 3;
      for (const wx of [bx, bx + 5]) { R(g, cx + wx, by - 1, 3, 1, '#3a2a1a'); R(g, cx + wx, by + 1, 3, 1, '#3a2a1a'); R(g, cx + wx - 1, by, 1, 1, '#3a2a1a'); R(g, cx + wx + 3, by, 1, 1, '#3a2a1a'); }
      R(g, cx + bx + 1, by - 2, 5, 1, '#3a2a1a'); R(g, cx + bx + 5, by - 4, 1, 3, '#3a2a1a'); R(g, cx + bx + 4, by - 4, 3, 1, '#3a2a1a');
    }
    R(g, cx - cw / 2, baseY, cw, 1, '#d8b070');
  }
  // a planted crown with frosty grasses on the top of the biggest hill
  if (W >= 128) for (let i = 0; i < 26; i++) { const x = Math.floor(W * 0.25 + r() * W * 0.35), y = Math.round(crest(x)) + 2 + Math.floor(r() * 5); R(g, x, y - 2, 1, 3, pick(r, ['#b8a77a', '#a8966a', '#c9b98c'])); R(g, x, y - 3, 1, 1, '#eef3fa'); }
}

// ================= the foyer =================
function foyer(scene) {
  // wayfinding sign above the library door, in the university's dark grey and red
  const key = tex(scene, 'ku_wayfind', 64, 14, (g) => {
    R(g, 0, 0, 64, 14, '#2a2c33'); R(g, 0, 0, 3, 14, '#901a1e');
    drawText(g, 'STUDIEBIBLIOTEK', 5, 1, '#f4f1ea'); drawText(g, '22.0.11', 5, 8, '#c9cdd3');
  });
  scene.add.image(12 * TS + 8, 1 * TS - 1, key).setDepth(3);
  const k2 = tex(scene, 'ku_wayfind2', 40, 14, (g) => { R(g, 0, 0, 40, 14, '#2a2c33'); R(g, 0, 0, 3, 14, '#901a1e'); drawText(g, '1. SAL', 5, 1, '#f4f1ea'); drawText(g, 'LUKKET', 5, 8, '#ff8a8a'); });
  scene.add.image(17 * TS, 1 * TS - 1, k2).setDepth(3);
  // ceiling lights along the corridor
  for (let x = 2; x < 19; x += 3) scene.addGlow(x * TS + 8, 3 * TS, 0.9, 0.16, 0xfff4dc);
}

// ================= the study library =================
function library(scene) {
  // tall windows across the top wall, looking out on Karen Blixens Plads at night
  scene.add.image(0, 0, tex(scene, 'ku_libwin', 30 * TS, 2 * TS, drawLibWindows)).setOrigin(0).setDepth(1);
  for (const x of [2, 5, 8, 11, 14, 17, 20, 23, 26]) scene.addGlow(x * TS, 1 * TS, 0.6, 0.12, 0xcfe0ff);
}
function drawLibWindows(g, W, H) {
  const r = rng(2211);
  R(g, 0, 0, W, H, '#c9bfa8');
  R(g, 0, 0, W, 3, '#ddd4bf');
  for (let w = 0; w < 9; w++) {
    const x = w * 48 + 14, y = 4, ww = 34, hh = 24;
    R(g, x - 2, y - 2, ww + 4, hh + 5, '#8a6544'); // oak frame
    // the night outside: sky, the plaza with snow, a glowing bicycle hill now and then, the building opposite
    R(g, x, y, ww, hh, '#101a2c');
    R(g, x, y, ww, 6, '#0c1424');
    for (let i = 0; i < 6; i++) R(g, x + Math.floor(r() * ww), y + Math.floor(r() * 10), 1, 1, '#e8eef6');
    R(g, x, y + 11, ww, 4, '#2b3445'); for (let k = x + 1; k < x + ww; k += 4) R(g, k, y + 12, 2, 2, r() < 0.4 ? '#e9c27a' : '#1d2a3c'); // the building across the plaza
    R(g, x, y + 15, ww, hh - 15, '#9aa6b8'); for (let i = 0; i < 18; i++) R(g, x + Math.floor(r() * ww), y + 15 + Math.floor(r() * (hh - 15)), 1, 1, '#dfe7f2');
    if (w % 3 === 1) { // a hill with a lit cave
      for (let k = 0; k < 18; k++) { const hgt = Math.round(Math.sin(Math.PI * k / 18) * 6); R(g, x + 8 + k, y + 21 - hgt, 1, hgt + 1, '#c3bcae'); R(g, x + 8 + k, y + 21 - hgt, 1, 1, '#eef3fa'); }
      R(g, x + 14, y + 18, 6, 4, '#f2c070'); R(g, x + 15, y + 18, 4, 1, '#ffe7a8');
    }
    if (w === 6) { R(g, x + 20, y + 9, 12, 6, '#1a1d26'); for (let k = 0; k < 10; k++) R(g, x + 21 + k, y + 10 + (k % 4), 1, 1, '#ff4a6a'); } // the media mesh far away
    R(g, x + ww / 2 - 1, y, 2, hh, '#8a6544'); // mullion
    R(g, x, y + hh - 2, ww, 2, '#eef3fa'); // snow on the outside sill
    R(g, x - 3, y + hh + 2, ww + 6, 2, '#ddd4bf'); // the inside sill
  }
}
