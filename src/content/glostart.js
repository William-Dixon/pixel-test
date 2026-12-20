// ✏️ DAY 21 · Glostrup, drawn as pictures laid over the map (glostrup.js):
// - Fasanvænget: the garage door of nr. 9, a warm light in Henrik's living-room window (the timer), Christmas lights
//   and an inflatable reindeer at nr. 7, the station sign, a bird feeder, Gunhild's snowman on the green.
// - Henrik's house: the standing lamp + radio on the timer, picture frames, a wall clock, the dark study.
// - The garage: the oil stain where the Volvo stood, the garage door from inside, shelves.
const TS = 16;
const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
function tex(scene, key, w, h, draw) {
  if (!scene.textures.exists(key)) { const t = scene.textures.createCanvas(key, w, h); draw(t.getContext('2d'), w, h); t.refresh(); }
  return key;
}
const sorted = (scene, key, x, y, oy = 1) => scene.add.image(x, y, key).setOrigin(0.5, oy).setDepth(10 + y / 1000);

export function glostrupDecor(scene, area) {
  if (area === 'outside') street(scene);
  else if (area === 'hus') house(scene);
  else if (area === 'garage') garage(scene);
}

function street(scene) {
  // Henrik's garage door (3 tiles wide), snow on top
  scene.add.image(19 * TS, 3 * TS, tex(scene, 'gl_gport', 48, 16, (g) => {
    R(g, 0, 0, 48, 16, '#8a8e96'); R(g, 1, 1, 46, 15, '#b9bec6');
    for (let y = 4; y < 16; y += 4) R(g, 1, y, 46, 1, '#8a8e96');
    R(g, 22, 11, 4, 2, '#4a4e56'); R(g, 0, 0, 48, 2, '#eef3fa');
  })).setOrigin(0).setDepth(2);
  // the lit living-room window (the timer switched it on at 16:30) – a soft, steady glow
  const g1 = scene.addGlow(14 * TS + 8, 3 * TS + 8, 0.9, 0.5, 0xffd890);
  scene.tweens.add({ targets: g1, alpha: { from: 0.95, to: 0.8 }, duration: 3000, yoyo: true, repeat: -1 });
  // nr. 7: Christmas lights along the gutter, an inflatable reindeer
  const cols = [0xff4a4a, 0xffd84a, 0x5ac8ff, 0x8ad16a, 0xffffff];
  for (let i = 0; i < 22; i++) { const b = scene.add.circle(2 * TS + 3 + i * 5, 3 * TS - 1 + (i % 2), 1, cols[i % 5]).setDepth(9); scene.tweens.add({ targets: b, alpha: 0.25, duration: 500 + (i % 3) * 230, yoyo: true, repeat: -1, delay: i * 70 }); }
  sorted(scene, tex(scene, 'gl_deer', 18, 20, (g) => {
    R(g, 3, 8, 11, 7, '#a8562a'); R(g, 12, 3, 4, 7, '#a8562a'); R(g, 11, 0, 1, 4, '#6a3a1e'); R(g, 16, 0, 1, 4, '#6a3a1e'); R(g, 15, 5, 2, 2, '#e0302a');
    R(g, 4, 15, 2, 4, '#a8562a'); R(g, 11, 15, 2, 4, '#a8562a'); R(g, 2, 9, 2, 3, '#f4f1ea'); R(g, 0, 19, 18, 1, '#00000033');
  }), 8 * TS + 2, 5 * TS - 1);
  // Gunhild's windows: warm and lived-in
  for (const x of [26, 30]) scene.addGlow(x * TS + 8, 3 * TS + 8, 0.7, 0.35, 0xfff0c0);
  // the station sign by the stairs down to the platform
  sorted(scene, tex(scene, 'gl_sign', 22, 28, (g) => {
    R(g, 10, 14, 2, 14, '#3a3f4a'); R(g, 3, 0, 16, 15, '#b8202a'); R(g, 4, 1, 14, 13, '#c4232b');
    // a white S (the S-train sign)
    R(g, 7, 3, 8, 2, '#f4f1ea'); R(g, 7, 3, 2, 5, '#f4f1ea'); R(g, 7, 6, 8, 2, '#f4f1ea'); R(g, 13, 6, 2, 5, '#f4f1ea'); R(g, 7, 9, 8, 2, '#f4f1ea');
    R(g, 3, 0, 16, 1, '#eef3fa');
  }), 2 * TS, 10 * TS + 10);
  // a bird feeder between nr. 7 and nr. 9 (empty since the end of November)
  sorted(scene, tex(scene, 'gl_feeder', 12, 22, (g) => { R(g, 5, 8, 2, 14, '#5a3e29'); R(g, 1, 2, 10, 2, '#7d5a3e'); R(g, 2, 4, 8, 5, '#c9a878'); R(g, 3, 5, 6, 3, '#e9e3d0'); R(g, 0, 0, 12, 2, '#eef3fa'); }), 12 * TS + 8, 5 * TS - 2);
}

function house(scene) {
  // the standing lamp and the radio on the night table – both plugged into a white timer
  sorted(scene, tex(scene, 'gh_lamp', 14, 30, (g) => {
    R(g, 2, 0, 10, 7, '#f2e2b8'); R(g, 3, 1, 8, 5, '#fff3cf'); R(g, 6, 7, 2, 18, '#3a3a40');
    R(g, 0, 22, 14, 6, '#5a3e29'); R(g, 1, 23, 6, 3, '#2a2a30'); R(g, 2, 24, 4, 1, '#c0453f'); R(g, 9, 24, 4, 3, '#f4f4f0'); R(g, 10, 25, 2, 1, '#3a3a40');
  }), 8 * TS + 8, 4 * TS - 1);
  const lamp = scene.addGlow(8 * TS + 8, 2 * TS + 10, 1.4, 0.55, 0xffd890);
  scene.tweens.add({ targets: lamp, alpha: { from: 1, to: 0.88 }, duration: 2600, yoyo: true, repeat: -1 });
  // picture frames on the living-room wall (a sailing boat, a couple on a jetty) and a wall clock
  scene.add.image(4 * TS, TS + 2, tex(scene, 'gh_frames', 26, 11, (g) => {
    R(g, 0, 0, 12, 11, '#5a3e29'); R(g, 1, 1, 10, 9, '#8ab0d0'); R(g, 4, 3, 1, 5, '#f4f1ea'); R(g, 5, 4, 3, 3, '#f4f1ea'); R(g, 1, 8, 10, 2, '#3a6a8a');
    R(g, 14, 0, 12, 11, '#c9a25a'); R(g, 15, 1, 10, 9, '#d8c8a8'); R(g, 17, 4, 2, 5, '#4a4a40'); R(g, 21, 4, 2, 5, '#c75a5a'); R(g, 15, 8, 10, 2, '#8a6544');
  })).setOrigin(0).setDepth(3);
  scene.add.image(12 * TS + 4, TS + 2, tex(scene, 'gh_clock', 11, 11, (g) => { R(g, 2, 0, 7, 11, '#3a2a1e'); R(g, 0, 2, 11, 7, '#3a2a1e'); R(g, 1, 1, 9, 9, '#f4f1ea'); R(g, 5, 2, 1, 4, '#22252b'); R(g, 5, 5, 3, 1, '#22252b'); })).setOrigin(0).setDepth(3);
  // a framed photo on the dresser (Birthe) and a key board by the study door
  sorted(scene, tex(scene, 'gh_photo', 10, 9, (g) => { R(g, 0, 0, 10, 9, '#c9a25a'); R(g, 1, 1, 8, 7, '#d8c8a8'); R(g, 3, 2, 4, 3, '#e9c09b'); R(g, 3, 1, 4, 2, '#b8582e'); R(g, 2, 5, 6, 3, '#3f6b8a'); }), 16 * TS + 8, 4 * TS + 2);
  // the study is darker: the desk lamp is off
  scene.add.rectangle(13.5 * TS, 4.5 * TS, 7 * TS, 6 * TS, 0x05070e, 0.25).setDepth(30);
}

function garage(scene) {
  // the oil stain where the car stood
  scene.add.image(5.5 * TS, 3.8 * TS, tex(scene, 'gg_oil', 40, 22, (g) => {
    R(g, 8, 4, 22, 14, '#2a2d34'); R(g, 4, 7, 32, 8, '#2a2d34'); R(g, 12, 2, 12, 2, '#2a2d34'); R(g, 14, 18, 10, 2, '#2a2d34');
    R(g, 12, 7, 10, 5, '#1c1e24'); R(g, 15, 8, 3, 2, '#3a4a6a'); R(g, 0, 0, 2, 22, '#c9cdd3'); R(g, 38, 0, 2, 22, '#c9cdd3');
  })).setDepth(1.6).setAlpha(0.9);
  // the garage door from inside
  scene.add.image(3 * TS, TS, tex(scene, 'gg_port', 96, 16, (g) => { R(g, 0, 0, 96, 16, '#8a8e96'); R(g, 1, 1, 94, 15, '#a4a9b1'); for (let y = 4; y < 16; y += 4) R(g, 1, y, 94, 1, '#7a7e86'); R(g, 44, 9, 8, 3, '#4a4e56'); })).setOrigin(0).setDepth(2);
  // a pegboard with tools over the workbench; one outline is empty (a spade)
  scene.add.image(TS, TS + 2, tex(scene, 'gg_tools', 30, 12, (g) => {
    R(g, 0, 0, 30, 12, '#c9a878'); for (let x = 2; x < 30; x += 4) for (let y = 2; y < 12; y += 4) R(g, x, y, 1, 1, '#8a6544');
    R(g, 3, 2, 2, 8, '#5a5e66'); R(g, 8, 2, 5, 2, '#5a5e66'); R(g, 9, 4, 2, 6, '#7d5a3e');
    R(g, 17, 1, 1, 8, '#3a2a1e'); R(g, 15, 8, 5, 3, '#3a2a1e'); R(g, 16, 9, 3, 1, '#c9a878'); // the empty outline: a spade
    R(g, 24, 2, 3, 3, '#c43a2a'); R(g, 25, 5, 1, 5, '#3a3f4a');
  })).setOrigin(0).setDepth(3);
  scene.addGlow(6 * TS, 2 * TS, 1.6, 0.25, 0xe8f0ff);
}
