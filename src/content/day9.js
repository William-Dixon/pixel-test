// DAY 9 · Sandby · "Laden"
// She plays as both herself and her dog. Q = switch, F = the dog's nose ("snusesyn"), R = whistle / stay.
// Zille can move heavy things, open locks and read. The dog fits through gaps, digs and follows scents:
// the world goes grey and the smells get colour. A smell only lights up once Zille has let the dog sniff a sample.
//   outside  the goose at the gate (d9_gate) → Inger's feather (d9_feather, d9_sm_hen) → the trail to the barn (d9_trail) → in, SLAM (d9_in)
//   stald    boost the dog → hook (d9_hook) → let it out (d9_box), the door (d9_door1) → find and herd five hens (d9_hens)
//   maskin   taking turns (d9_m1, d9_m2) → the seesaw, the ladder (d9_m3) → the tractor: rag (d9_rag, d9_sm_oil), parts (d9_t0–2), start (d9_tractor)
//   gange    the rat tunnels: Zille moves hatches, the dog runs (d9_bolt)
//   kaelder  the leather strap (d9_strap, d9_sm_lea), three obstacles (d9_b0–2), dig (d9_dig, d9_stone) → d9_helmet
//   outside  as the dog: lift the latch (d9_out) → follow the footprints → solved
// The man with the money is Henrik. NEVER hint at him here, and never say who left the footprints.
import Phaser from 'phaser';
import { ui } from '../ui.js';
import { state, flag, setFlag, currentDay } from '../state.js';
import { sfx, note, pianoNote, muffle, music as playMusic } from '../audio.js';
import { TILE } from '../art.js';
import { MAZE } from './sandby.js';

const T = 16;
const N = () => state.name || 'kriminalassistent';
const D = () => state.dog?.name || 'Hunden';
const INGER = 'Inger (nabo)', BOSS = 'Birgitte Krogh', KASPER = 'Kasper';
const solved = () => !!state.solved[9];
const ok = (k) => solved() || flag(`d9_${k}`);
const set = (k) => { setFlag(`d9_${k}`); paws(); if (TEAM.includes(k)) setTimeout(() => happy(), 350); };

export const NPCS = { outside: [{ id: 'inger', name: INGER, x: 26, y: 8, dir: 'down' }] };
// the collaboration meter: one paw for each thing they did together
const TEAM = ['gate', 'hook', 'box', 'hens', 'm1', 'm2', 'm3', 'tractor', 'bolt', 'out'];
export const ALL_FLAGS = [...TEAM, 'hi', 'feather', 'sm_hen', 'trail', 'in', 'door1', 'c0', 'c1', 'c2', 'c3', 'rag', 'sm_oil', 't0', 't1', 't2', 'hole', 'strap', 'sm_lea', 'b0', 'b1', 'b2', 'dig', 'stone', 'helmet', 'dance', 'wool', 'inger2'].map((k) => `d9_${k}`);

export function areaName(a) { return a === 'gange' ? `Rottegangene · ${D()} er på egen hånd` : null; }

export function hudText() {
  if (solved() || currentDay() !== 9) return null;
  const a = S?.area;
  const s = a === 'stald' && flag('d9_hens') ? 'Gå ind i maskinhallen til højre'
    : !flag('d9_gate') ? 'Få gåsen væk fra leddet'
      : !flag('d9_feather') ? 'Tal med kvinden på gårdspladsen'
        : !flag('d9_sm_hen') ? `Gå hen til ${D()}, og lad ${D()} snuse til fjeren`
          : !flag('d9_trail') ? `Skift til ${D()} [Q], brug snusesynet [F], og følg det gule spor`
            : !flag('d9_in') ? 'Gå ind i laden'
              : !flag('d9_hook') ? `Få ${D()} ind bag tremmerne efter jernkrogen`
                : !flag('d9_box') ? `Luk ${D()} ud med krogen`
                  : !flag('d9_door1') ? 'Brug krogen på døren til højre'
                    : !flag('d9_hens') ? (S?.hens?.length < 5 ? `Find de gemte høns (${S.hens.length} af 5) med snusesynet [F]` : `Driv hønsene ind i folden (${S?.hens?.filter((h) => h.pen).length || 0} af 5)`)
                      : !flag('d9_m1') ? 'Kom over hullet – sammen'
                        : !flag('d9_m2') ? 'Kom gennem væggen – sammen'
                          : !flag('d9_rag') ? 'Undersøg den gamle traktor'
                            : !flag('d9_sm_oil') ? `Lad ${D()} snuse til olien på kluden`
                              : !partsDone() ? `Find traktorens dele (${parts()} af 3). Den ene ligger på loftet${flag('d9_m3') ? '' : ': prøv vippen'}`
                                : !flag('d9_tractor') ? `Start traktoren – ${D()} på pedalen`
                                  : !flag('d9_bolt') ? (a === 'gange' ? 'Find vej til slåen. [Q] skifter mellem jer' : `Send ${D()} ind i hullet i væggen`)
                                    : a !== 'kaelder' && !flag('d9_helmet') ? 'Gå ned gennem lemmen'
                                      : !flag('d9_strap') ? 'Se dig omkring i kælderen'
                                        : !flag('d9_sm_lea') ? `Lad ${D()} snuse til læderremmen`
                                          : !flag('d9_dig') ? 'Følg det røde spor, så langt det går'
                                            : !flag('d9_helmet') ? 'Grav – sammen'
                                              : !flag('d9_out') ? (a === 'kaelder' ? `Løft ${D()} op til vinduet` : `${D()}: løft klinken på ladedøren [E]`)
                                                : !flag('d9_wool') ? `Følg fodsporene i sneen med ${D()}s næse [Q] [F]`
                                                  : `Følg sporet helt ud til vejen`;
  return `<span class="tag">Dag 9</span> · Laden &nbsp;<span class="hud-where">➜ ${s}</span>`;
}
const parts = () => [0, 1, 2].filter((i) => flag(`d9_t${i}`)).length;
const partsDone = () => parts() === 3;

// ================= playing as two =================
let S = null; // everything about the area she's in right now
const YELLOW = 0xffe04a, ORANGE = 0xff9a3a, BLUE = 0x5ac8ff, RED = 0xff4038, GREEN = 0x8ad16a, VIOLET = 0xb07aff;
const px = (t) => t * T + 8;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const near = (a, tx, ty, r) => Math.hypot(a.x - px(tx), a.y - px(ty)) < r;
const wait = (scene, ms) => new Promise((r) => scene.time.delayedCall(ms, r));
const tween = (scene, cfg) => new Promise((r) => scene.tweens.add({ ...cfg, onComplete: r }));
const isDog = () => S?.who === 'dog';
const solid = (x, y, on) => S.scene.layer.getTileAt(x, y).setCollision(on);
const img = (key, x, y, depth = 3) => S.scene.add.image(x, y, key).setDepth(depth);
const at = (key, tx, ty, depth) => img(key, px(tx), px(ty), depth ?? 10 + px(ty) / 1000 - 0.001);

// something to press E on. who: only for 'z' (Zille) or 'dog'. when: only while this is true
function obj(id, x, y, label, o = {}) {
  S.scene.addObject(id, x, y, label);
  const it = S.scene.interactables[S.scene.interactables.length - 1];
  Object.assign(it, { who: o.who, when: o.when }); S.objs.push(it);
  return it;
}
function pop(x, y, txt, col = '#ffd84a') {
  const s = S.scene.add.text(x, y - 10, txt, { fontFamily: 'VT323', fontSize: '12px', color: col }).setOrigin(0.5).setDepth(60).setResolution(3);
  S.scene.tweens.add({ targets: s, y: s.y - 12, alpha: 0, duration: 1000, onComplete: () => s.destroy() });
}

function switchTo(who, quiet) {
  const { scene, z, d } = S;
  if (!d) return;
  scene.player.setVelocity(0);
  for (const p of [z, d]) { p.anims.stop(); p.setFrame(['down', 'left', 'right', 'up'].indexOf(p.dir) * 3); }
  S.who = who;
  const dog = who === 'dog';
  d.body.enable = dog; z.body.enable = !dog;
  const p = dog ? d : z; p.body.reset(p.x, p.y); p.angle = 0;
  scene.player = p; scene.dogActive = dog; scene.dogRoute = null; scene.dogParked = true; scene.trail = [];
  scene.lastSafe = { x: p.x, y: p.y };
  if (!dog && S.sniff) setSniff(false);
  scene.cameras.main.startFollow(p, true, 0.15, 0.15);
  S.cam2?.startFollow(p, true, 0.15, 0.15);
  scene.focus = null;
  if (!quiet) { sfx(dog ? 'wuf' : 'click'); pop(p.x, p.y, dog ? D() : N()); if (dog && S.area !== 'gange') lap(); }
  hudBox();
}

// can the dog get there by itself? (R: the whistle)
function dogPath(tx, ty) {
  const { scene, d } = S, start = [Math.floor(d.x / T), Math.floor((d.y + 4) / T)], key = (x, y) => `${x},${y}`;
  const free = (x, y) => { const t = scene.layer.getTileAt(x, y); return t && (!t.collides || S.gaps.has(key(x, y))); };
  const from = new Map([[key(...start), null]]), q = [start];
  while (q.length) {
    const [x, y] = q.shift();
    if (x === tx && y === ty) { const out = []; for (let k = key(x, y); k; k = from.get(k)) out.unshift(k.split(',').map(Number)); return out; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(x + dx, y + dy); if (!from.has(k) && free(x + dx, y + dy)) { from.set(k, key(x, y)); q.push([x + dx, y + dy]); } }
  }
  return null;
}
function callDog(tries = 0) {
  const { scene, z, d } = S;
  if (dist(z, d) < 20) { scene.dogParked = false; scene.dogRoute = null; scene.trail = []; return hudBox(); }
  const path = dogPath(Math.floor(z.x / T), Math.floor((z.y + 4) / T));
  if (!path || tries > 8) { sfx('wuf'); pop(d.x, d.y, '?'); ui.toast(`${D()} kan ikke komme hen til dig. Skift med <b>Q</b>.`); return; }
  scene.dogGoTo(path, () => { if (isDog() || S?.scene !== scene) return; if (dist(z, d) < 24) { scene.dogParked = false; scene.trail = []; hudBox(); } else callDog(tries + 1); });
}

// ---------- the dog's nose ----------
function setSniff(on) {
  const { scene } = S, cam = scene.cameras.main;
  if (on === S.sniff) return;
  S.sniff = on; muffle(on);
  if (on) {
    sfx('sniff');
    if (scene.game.renderer.type === Phaser.WEBGL) { S.cm = cam.postFX.addColorMatrix(); S.cm.brightness(0.72); S.cm.grayscale(1, true); }
    const c2 = S.cam2 = scene.cameras.add(0, 0, cam.width, cam.height);
    const b = cam.getBounds(); c2.setZoom(cam.zoom).setRoundPixels(true).setBounds(b.x, b.y, b.width, b.height);
    c2.scrollX = cam.scrollX; c2.scrollY = cam.scrollY; c2.startFollow(scene.player, true, 0.15, 0.15);
  } else {
    cam.postFX?.clear(); S.cm = null;
    if (S.cam2) { scene.cameras.remove(S.cam2); S.cam2 = null; }
    S.ink.clear(); S.gold.setVisible(false);
  }
  hudBox();
}
// the glowing ribbons, drawn every frame: pts in tiles
function drawScents(time) {
  const { scene, ink } = S, cam = scene.cameras.main;
  if (!S.sniff || !S.cam2) return;
  for (const o of scene.children.list) {
    if (o === ink || o === S.gold || o.smell) { if (!(o.cameraFilter & cam.id)) cam.ignore(o); } else if (!(o.cameraFilter & S.cam2.id)) S.cam2.ignore(o);
  }
  ink.clear();
  S.gold.setVisible(S.z.visible).setPosition(S.z.x, S.z.y).setAlpha(0.35 + Math.sin(time / 300) * 0.08);
  for (const r of S.quiet ? [] : S.ribbons()) {
    const lit = !r.need || ok(r.need) || flag(`d9_${r.need}`);
    const col = !lit ? 0xb9c3d6 : r.weird ? Phaser.Display.Color.HSVToRGB((time / 2600) % 1, 0.55, 1).color : r.col;
    for (let i = 0, acc = 0; i < r.pts.length - 1; i++) {
      const [x1, y1] = r.pts[i], [x2, y2] = r.pts[i + 1], len = Math.hypot(x2 - x1, y2 - y1) * T, n = Math.max(1, Math.round(len / 5));
      const nx = -(y2 - y1) * T / (len || 1), ny = (x2 - x1) * T / (len || 1);
      for (let k = 0; k < n; k++) {
        const f = k / n, u = (acc + f * len) / 10, w = Math.sin(u - time / 320) * 3 + Math.sin(u * 0.43 + time / 700) * 2;
        const x = px(x1 + (x2 - x1) * f) + nx * w, y = px(y1 + (y2 - y1) * f) + ny * w;
        const pulse = 0.45 + 0.4 * Math.sin(u * 0.8 - time / 180);
        ink.fillStyle(col, lit ? (0.09 + pulse * 0.07) * (r.faint || 1) : 0.05); ink.fillCircle(x, y, lit ? 3.5 : 4.5);
        if (lit) { ink.fillStyle(col, (0.3 + pulse * 0.25) * (r.faint || 1)); ink.fillCircle(x, y, 1.1); }
      }
      acc += len;
    }
    const [ex, ey] = r.pts[r.pts.length - 1];
    if (lit && !r.noend) { ink.fillStyle(col, 0.13); ink.fillCircle(px(ex), px(ey), 7 + Math.sin(time / 250) * 2); }
  }
  // buried bones sparkle pink, and the goose is a cloud of pure rage
  for (const b of S.quiet ? [] : S.bones) if (!flag(b.f)) { ink.fillStyle(0xff8ad0, 0.35 + 0.25 * Math.sin(time / 150)); for (let i = 0; i < 4; i++) ink.fillCircle(px(b.x) + Math.cos(time / 400 + i * 1.6) * 5, px(b.y) + Math.sin(time / 400 + i * 1.6) * 4, 1.4); }
  if (S.goose) { ink.fillStyle(0xff2a2a, 0.12); for (let i = 0; i < 5; i++) ink.fillCircle(S.goose.x + Math.cos(time / 200 + i * 2) * 7, S.goose.y - 3 + Math.sin(time / 170 + i) * 6, 6); }
}

// ---------- the little box with the keys, and the paw meter ----------
function hudBox() {
  if (!S) return;
  S.box ||= (() => { const b = document.createElement('div'); b.className = 'd9-keys'; document.getElementById('ui').append(b); return b; })();
  const dog = isDog(), n = TEAM.filter((k) => ok(k)).length, maze = S.area === 'gange';
  const key = (k, t, on) => `<span class="${on ? 'on' : ''}"><b>${k}</b>${t}</span>`;
  S.box.innerHTML = `<div class="d9-who">${dog && !S.above ? `🐾 ${D()}` : `🔎 ${N()}`}</div>${maze
    ? key('Q', S.above ? `Bliv til ${D()}` : 'Se ned oppefra') + (S.above ? key('1 2 3', 'Flyt lem') : '')
    : S.dogOnly ? '' : key('Q', dog ? `Bliv til ${N()}` : `Bliv til ${D()}`)}${dog && !S.above ? key('F', 'Snusesyn', S.sniff) : maze ? '' : key('R', S.scene.dogParked ? `Fløjt ad ${D()}` : '"Bliv!"')}
    <div class="d9-paws" ${DAY9_AREAS.includes(S.area) ? '' : 'hidden'} title="Makkerskab">${Array.from({ length: TEAM.length }, (_, i) => `<i class="${i < n ? 'on' : ''}">🐾</i>`).join('')}</div>`;
}
function paws() {
  hudBox();
  if (!solved() && !flag('d9_dance') && TEAM.every((k) => flag(`d9_${k}`))) {
    setFlag('d9_dance'); sfx('solved');
    setTimeout(() => ui.toast(`🐾 Makkerskab: fuldt! Du og ${D()} har lært en <b>sejrsdans</b> – gå hen til ${D()}, og vælg "Lav et trick".`, 7000), 800);
  }
}

function bark() {
  const { d } = S; sfx('wuf'); pop(d.x, d.y, 'VUF!', '#fff');
  S.barkT = S.scene.time.now;
  if (S.goose && dist(S.goose, d) < 110 && S.goose.mode === 'guard') gooseChase();
}

const DAY9_AREAS = ['outside', 'stald', 'maskin', 'gange', 'kaelder'];
// the two-player controls, for another day's script (day 10)
export const duo = { get S() { return S; }, obj, img, at, solid, pop, isDog: () => isDog(), dirt, happy, shakeOff, switchTo, setSniff, px, near, dist, wait, tween, tex };

// ================= the dog is alive =================
const dogOk = () => S?.d?.scene && S.d.visible;
// sits, wags, a little heart: after every thing they did together
function happy() {
  if (!dogOk()) return;
  const d = S.d, scene = S.scene; sfx('heart');
  pop(d.x, d.y - 4, '♥', '#ff8aa0');
  scene.tweens.add({ targets: d, angle: { from: -9, to: 9 }, duration: 110, yoyo: true, repeat: 4, onComplete: () => { d.angle = 0; } });
  scene.tweens.add({ targets: d, scaleY: 0.86, duration: 160, yoyo: true, hold: 500 });
}
// earth flying from under the paws
function dirt(n = 10, col = [0x4f3f31, 0x675544, 0x3d2f23]) {
  if (!dogOk()) return;
  const { scene, d } = S;
  for (let i = 0; i < n; i++) {
    const r = scene.add.rectangle(d.x, d.y + 4, 2, 2, col[i % col.length]).setDepth(d.depth + 0.001);
    const vx = (Math.random() - 0.5) * 40, up = 10 + Math.random() * 14;
    scene.tweens.add({ targets: r, x: r.x + vx, duration: 420 + Math.random() * 200 });
    scene.tweens.add({ targets: r, y: r.y - up, duration: 200, ease: 'Quad.out', yoyo: true, onComplete: () => scene.tweens.add({ targets: r, alpha: 0, duration: 300, onComplete: () => r.destroy() }) });
  }
  scene.tweens.add({ targets: d, y: d.y + 1.5, duration: 70, yoyo: true, repeat: 3 });
}
// shakes the snow off
function shakeOff() {
  if (!dogOk()) return;
  const { scene, d } = S;
  scene.tweens.add({ targets: d, angle: { from: -14, to: 14 }, duration: 60, yoyo: true, repeat: 5, onComplete: () => { d.angle = 0; } });
  for (let i = 0; i < 14; i++) {
    const a = Math.random() * 6.3, r = scene.add.rectangle(d.x, d.y, 1.5, 1.5, 0xf4f8fd).setDepth(d.depth + 0.001);
    scene.tweens.add({ targets: r, x: d.x + Math.cos(a) * (10 + Math.random() * 10), y: d.y + Math.sin(a) * (7 + Math.random() * 8), alpha: 0, duration: 500 + Math.random() * 300, onComplete: () => r.destroy() });
  }
}
// the hay tickles
function sneeze() {
  if (!dogOk() || S.scene.dogRoute) return;
  const d = S.d; sfx('sneeze'); pop(d.x, d.y - 2, 'atjuu!', '#e9e3d0');
  if (!isDog()) S.scene.tweens.add({ targets: d, scaleY: 0.85, duration: 90, yoyo: true, delay: 160 }); // (never fights the arrow keys)
}
// runs a happy little lap on the spot when it's the dog's turn
function lap() {
  if (!dogOk()) return;
  const d = S.d;
  S.scene.tweens.add({ targets: d, angle: 360, duration: 380, ease: 'Quad.inOut', onComplete: () => { d.angle = 0; } });
}
// head on one side while Zille is talking
function listen() {
  if (!dogOk()) return;
  const n = document.querySelector('.dialog:not(.hidden) .dialog-name')?.textContent;
  const want = n === N() && !isDog() ? -12 : 0;
  if (S.tilt !== want) { S.tilt = want; S.scene.tweens.add({ targets: S.d, angle: want, duration: 180 }); }
}

// ================= pictures =================
function tex(key, w, h, list) {
  const tx = S.scene.textures;
  if (tx.exists(key)) return;
  const t = tx.createCanvas(key, w, h), g = t.getContext();
  for (const [x, y, ww, hh, c] of list) { g.fillStyle = c; g.fillRect(x, y, ww, hh); }
  t.refresh();
}
function drawTextures() {
  tex('d9_goose', 16, 16, [[3, 14, 10, 2, '#00000033'], [3, 7, 9, 6, '#f4f6fa'], [2, 8, 2, 3, '#dfe4ec'], [4, 9, 6, 3, '#d5dbe5'], [10, 2, 3, 7, '#f4f6fa'], [13, 4, 3, 1, '#f08a2a'], [13, 5, 2, 1, '#c96a1a'], [11, 3, 1, 1, '#111'], [5, 13, 1, 2, '#f08a2a'], [9, 13, 1, 2, '#f08a2a']]);
  tex('d9_goosehat', 16, 16, [[3, 14, 10, 2, '#00000033'], [3, 7, 9, 6, '#f4f6fa'], [2, 8, 2, 3, '#dfe4ec'], [4, 9, 6, 3, '#d5dbe5'], [10, 2, 3, 7, '#f4f6fa'], [13, 4, 3, 1, '#f08a2a'], [13, 5, 2, 1, '#c96a1a'], [11, 3, 1, 1, '#111'], [9, 1, 5, 2, '#8a3340'], [10, 0, 3, 1, '#e9e3d0'], [5, 13, 1, 2, '#f08a2a'], [9, 13, 1, 2, '#f08a2a']]);
  ['#b8743a', '#efe6d4', '#5a3a2a'].forEach((c, i) => tex(`d9_hen${i}`, 12, 12, [[2, 10, 8, 2, '#00000033'], [2, 5, 7, 5, c], [1, 3, 2, 4, c], [7, 2, 3, 4, c], [8, 0, 2, 2, '#d8322c'], [10, 3, 2, 1, '#f0b03a'], [9, 3, 1, 1, '#111'], [4, 6, 4, 2, '#00000022'], [4, 10, 1, 1, '#f0b03a'], [7, 10, 1, 1, '#f0b03a']]));
  tex('d9_cat', 14, 12, [[2, 10, 10, 2, '#00000033'], [2, 5, 8, 5, '#3a3d45'], [8, 2, 5, 5, '#3a3d45'], [8, 1, 1, 2, '#3a3d45'], [12, 1, 1, 2, '#3a3d45'], [9, 4, 1, 1, '#9fe04a'], [11, 4, 1, 1, '#9fe04a'], [0, 2, 2, 6, '#3a3d45']]);
  tex('d9_crate', 16, 16, [[1, 14, 14, 2, '#00000044'], [1, 2, 14, 13, '#8a6544'], [1, 2, 14, 2, '#a98058'], [1, 8, 14, 1, '#5f4029'], [4, 4, 2, 11, '#745234'], [10, 4, 2, 11, '#745234']]);
  tex('d9_junk', 16, 16, [[0, 13, 16, 3, '#00000044'], [1, 7, 8, 7, '#6b4a30'], [7, 4, 7, 9, '#7d8288'], [8, 5, 5, 3, '#5c6066'], [3, 3, 3, 6, '#a0522d'], [10, 10, 5, 4, '#8f7236'], [1, 6, 8, 1, '#8a6544']]);
  tex('d9_chest', 16, 16, [[1, 4, 14, 10, '#6a4426'], [1, 4, 14, 3, '#8a5f3a'], [7, 7, 2, 3, '#d9b45e'], [1, 14, 14, 2, '#00000044']]);
  tex('d9_tractor', 48, 34, [[2, 31, 44, 3, '#00000044'], [6, 14, 26, 10, '#b5302c'], [6, 14, 26, 2, '#d8453f'], [30, 4, 14, 18, '#b5302c'], [32, 1, 12, 3, '#8f2320'], [33, 6, 9, 7, '#8fb0cc'], [10, 5, 3, 9, '#3a3d45'], [26, 14, 20, 18, '#1b1d22'], [31, 18, 10, 10, '#e0b83f'], [34, 21, 4, 4, '#1b1d22'], [4, 20, 12, 12, '#1b1d22'], [7, 23, 6, 6, '#e0b83f'], [4, 16, 3, 3, '#ffe7a0']]);
  tex('d9_beam', 52, 11, [[0, 2, 52, 8, '#5a3e29'], [0, 2, 52, 2, '#7d5a3e'], [8, 4, 3, 5, '#452f20'], [36, 5, 6, 3, '#452f20'], [0, 10, 52, 1, '#00000055']]);
  tex('d9_hatch', 16, 16, [[0, 1, 16, 14, '#3a271c'], [1, 2, 14, 12, '#7d5a3e'], [5, 2, 1, 12, '#5a3e29'], [10, 2, 1, 12, '#5a3e29'], [6, 10, 4, 2, '#8c919c']]);
  tex('d9_hatch_o', 16, 16, [[0, 1, 16, 14, '#3a271c'], [1, 2, 14, 12, '#0d0a09'], [3, 4, 2, 10, '#8a6544'], [11, 4, 2, 10, '#8a6544'], [3, 6, 10, 1, '#8a6544'], [3, 10, 10, 1, '#8a6544']]);
  tex('d9_plate', 16, 16, [[2, 3, 12, 10, '#4d3524'], [3, 4, 10, 8, '#c9a25a'], [6, 6, 1, 1, '#4d3524'], [9, 6, 1, 1, '#4d3524'], [6, 8, 4, 3, '#4d3524']]);
  tex('d9_lever', 10, 14, [[2, 9, 6, 5, '#3a3d45'], [4, 1, 2, 9, '#8c919c'], [3, 0, 4, 3, '#d8322c']]);
  tex('d9_rope', 8, 16, [[3, 0, 2, 12, '#c9a878'], [2, 11, 4, 4, '#b08f60'], [3, 3, 1, 1, '#8f7246'], [4, 7, 1, 1, '#8f7246']]);
  tex('d9_bridge', 32, 32, [[0, 1, 32, 30, '#4d3524'], ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i * 4, 2, 3, 28, '#8a6544'])]);
  tex('d9_door', 16, 32, [[4, 0, 8, 32, '#3a271c'], [5, 1, 6, 30, '#7d5a3e'], [5, 6, 6, 2, '#5a3e29'], [5, 22, 6, 2, '#5a3e29'], [6, 14, 3, 4, '#d9b45e']]);
  tex('d9_flap', 16, 16, [[3, 0, 10, 16, '#3a271c'], [5, 5, 6, 8, '#a98058'], [5, 5, 6, 1, '#c9a878']]);
  tex('d9_flap_o', 16, 16, [[3, 0, 10, 16, '#3a271c'], [4, 4, 8, 10, '#0d0a09']]);
  tex('d9_gate', 32, 14, [[0, 2, 32, 2, '#c9a878'], [0, 9, 32, 2, '#c9a878'], [0, 0, 3, 14, '#7d5a3e'], [29, 0, 3, 14, '#7d5a3e'], [8, 2, 2, 9, '#b08f60'], [22, 2, 2, 9, '#b08f60'], [5, 5, 22, 3, '#6a4a33']]);
  tex('d9_pengate', 10, 32, [[3, 0, 4, 32, '#8a6544'], [2, 0, 6, 3, '#c9a878'], [2, 14, 6, 3, '#c9a878'], [2, 29, 6, 3, '#c9a878']]);
  tex('d9_post', 8, 16, [[1, 14, 6, 2, '#00000044'], [2, 2, 4, 13, '#7d5a3e'], [2, 1, 4, 2, '#c9a878']]);
  tex('d9_bucket', 10, 11, [[1, 2, 8, 8, '#a7adb8'], [1, 2, 8, 2, '#c9cdd3'], [2, 3, 6, 1, '#3a3d45'], [2, 10, 6, 1, '#00000055']]);
  tex('d9_hole', 16, 16, [[2, 5, 12, 11, '#1b120d'], [4, 3, 8, 3, '#1b120d'], [5, 7, 6, 8, '#050303']]);
  tex('d9_high', 14, 10, [[0, 0, 14, 10, '#2c1d15'], [2, 2, 10, 7, '#0d0a09']]);
  tex('d9_hook', 10, 10, [[1, 1, 2, 8, '#8c919c'], [3, 1, 4, 2, '#8c919c'], [6, 2, 2, 4, '#8c919c'], [1, 8, 4, 1, '#5c6066']]);
  tex('d9_seesaw', 48, 12, [[20, 6, 8, 6, '#3a271c'], [0, 4, 48, 3, '#a98058'], [0, 4, 48, 1, '#c9a878'], [3, 2, 8, 2, '#d8322c']]);
  tex('d9_bale', 16, 14, [[1, 1, 14, 12, '#c4a55a'], [1, 1, 14, 2, '#dabf74'], [4, 1, 1, 12, '#8f7236'], [11, 1, 1, 12, '#8f7236'], [1, 12, 14, 2, '#00000044']]);
  tex('d9_ladder', 16, 16, [[3, 0, 2, 16, '#c9a878'], [11, 0, 2, 16, '#c9a878'], ...[2, 6, 10, 14].map((y) => [3, y, 10, 1, '#a98058'])]);
  tex('d9_strap', 8, 14, [[2, 0, 4, 12, '#5a2f1a'], [3, 1, 1, 10, '#7a4426'], [1, 9, 6, 4, '#b59a4a'], [3, 10, 2, 2, '#5a2f1a']]);
  tex('d9_barrel', 16, 16, [[2, 14, 12, 2, '#00000055'], [2, 1, 12, 14, '#6a4426'], [2, 4, 12, 1, '#8c919c'], [2, 11, 12, 1, '#8c919c'], [5, 1, 1, 13, '#54341c'], [10, 1, 1, 13, '#54341c'], [2, 1, 12, 2, '#8a5f3a']]);
  tex('d9_shelf', 16, 16, [[1, 0, 14, 16, '#5a3e29'], [2, 2, 12, 5, '#2c1d15'], [2, 9, 12, 5, '#2c1d15'], [3, 3, 3, 4, '#8fb06a'], [8, 3, 3, 4, '#c0504a'], [4, 10, 3, 4, '#c9a25a'], [10, 10, 3, 4, '#8fb06a']]);
  tex('d9_tarp', 16, 16, [[1, 2, 14, 13, '#4a6a5a'], [2, 1, 10, 3, '#5f8270'], [4, 5, 2, 9, '#3d5a4c'], [10, 4, 2, 10, '#3d5a4c'], [1, 14, 14, 2, '#00000055']]);
  tex('d9_dirt', 18, 14, [[1, 3, 16, 9, '#3d2f23'], [3, 2, 10, 2, '#6b5541'], [0, 7, 4, 4, '#6b5541'], [13, 8, 5, 4, '#6b5541'], [5, 5, 8, 6, '#1f1711']]);
  tex('d9_stone', 14, 11, [[1, 2, 12, 8, '#7d8288'], [3, 0, 8, 3, '#969ba2'], [2, 8, 10, 2, '#5c6066']]);
  tex('d9_helmet', 16, 12, [[4, 0, 8, 2, '#e0403a'], [2, 2, 12, 3, '#d8322c'], [1, 5, 14, 4, '#c0282a'], [4, 3, 2, 4, '#5a1214'], [7, 2, 2, 5, '#5a1214'], [10, 3, 2, 4, '#5a1214'], [3, 9, 1, 3, '#222'], [12, 9, 1, 3, '#222']]);
  tex('d9_print', 6, 9, [[0, 0, 2, 4, '#7d8aa0'], [0, 5, 2, 2, '#7d8aa0'], [4, 2, 2, 4, '#7d8aa0'], [4, 7, 2, 2, '#7d8aa0']]);
  tex('d9_tyre', 32, 10, [...Array.from({ length: 8 }, (_, i) => [i * 4, 0, 2, 2, '#6f7c92']), ...Array.from({ length: 8 }, (_, i) => [i * 4, 8, 2, 2, '#6f7c92'])]);
  tex('d9_lem', 16, 16, [[0, 0, 16, 16, '#8a6544'], [0, 0, 16, 2, '#c9a878'], [0, 7, 16, 1, '#5a3e29'], [0, 14, 16, 2, '#5a3e29'], [2, 4, 2, 2, '#8c919c'], [12, 10, 2, 2, '#8c919c']]);
  // --- details on the maps
  tex('d9_pitchfork', 8, 16, [[3, 4, 2, 12, '#8a6544'], [1, 0, 1, 5, '#8c919c'], [3, 0, 1, 5, '#8c919c'], [5, 0, 1, 5, '#8c919c'], [1, 4, 5, 1, '#8c919c']]);
  tex('d9_rake', 8, 16, [[3, 3, 2, 13, '#7d5a3e'], [0, 1, 8, 2, '#5c6066'], [0, 3, 1, 2, '#5c6066'], [3, 3, 1, 2, '#5c6066'], [7, 3, 1, 2, '#5c6066']]);
  tex('d9_shovel', 8, 16, [[3, 0, 2, 9, '#8a6544'], [2, 0, 4, 1, '#5a3e29'], [1, 9, 6, 6, '#7d8288'], [2, 15, 4, 1, '#5c6066']]);
  tex('d9_harness', 12, 12, [[2, 1, 8, 2, '#4a2a1a'], [1, 2, 2, 8, '#4a2a1a'], [9, 2, 2, 8, '#4a2a1a'], [2, 9, 8, 2, '#4a2a1a'], [5, 3, 2, 2, '#d9b45e'], [5, 8, 2, 2, '#d9b45e']]);
  tex('d9_horseshoe', 8, 8, [[1, 1, 2, 6, '#8c919c'], [5, 1, 2, 6, '#8c919c'], [1, 6, 6, 2, '#8c919c'], [2, 2, 1, 1, '#3a3d45'], [5, 2, 1, 1, '#3a3d45']]);
  tex('d9_saddle', 14, 10, [[1, 3, 12, 5, '#6a3a1e'], [3, 1, 8, 3, '#7d4a2a'], [6, 8, 2, 2, '#8c919c'], [1, 7, 12, 1, '#4a2a1a']]);
  tex('d9_coil', 12, 12, [[3, 0, 6, 2, '#c9a878'], [1, 2, 2, 8, '#c9a878'], [9, 2, 2, 8, '#c9a878'], [3, 10, 6, 2, '#c9a878'], [3, 3, 6, 1, '#b08f60'], [3, 8, 6, 1, '#b08f60'], [5, 0, 2, 1, '#5a3e29']]);
  tex('d9_lantern', 8, 12, [[3, 0, 2, 2, '#3a3d45'], [1, 2, 6, 2, '#3a3d45'], [2, 4, 4, 5, '#ffd884'], [1, 4, 1, 5, '#3a3d45'], [6, 4, 1, 5, '#3a3d45'], [1, 9, 6, 2, '#3a3d45']]);
  tex('d9_web', 12, 12, [[0, 0, 12, 1, '#c9cdd388'], [0, 0, 1, 12, '#c9cdd388'], [1, 1, 1, 1, '#e8eaee99'], [2, 2, 1, 1, '#e8eaee99'], [3, 3, 1, 1, '#e8eaee99'], [4, 4, 1, 1, '#e8eaee99'], [5, 5, 1, 1, '#e8eaee99'], [6, 1, 1, 6, '#c9cdd366'], [1, 6, 6, 1, '#c9cdd366'], [3, 1, 1, 3, '#c9cdd355'], [1, 3, 3, 1, '#c9cdd355']]);
  tex('d9_wheelbarrow', 16, 14, [[1, 3, 11, 6, '#3f6b8a'], [2, 2, 9, 2, '#5585a8'], [10, 8, 5, 2, '#5c6066'], [3, 9, 1, 4, '#5c6066'], [12, 9, 4, 4, '#1b1d22'], [13, 10, 2, 2, '#8c919c'], [1, 13, 14, 1, '#00000044']]);
  tex('d9_trough', 16, 12, [[1, 3, 14, 7, '#6b4a30'], [2, 4, 12, 3, '#3f6b8a'], [2, 4, 12, 1, '#7fb0d0'], [1, 10, 14, 2, '#00000044']]);
  tex('d9_sack', 14, 14, [[2, 3, 10, 10, '#c8b48a'], [4, 1, 6, 3, '#b8a47a'], [5, 0, 4, 2, '#8a7650'], [3, 7, 8, 1, '#a8946a'], [5, 9, 4, 2, '#8a7650'], [2, 13, 10, 1, '#00000044']]);
  tex('d9_potato', 14, 14, [[2, 3, 10, 10, '#a08458'], [4, 1, 6, 3, '#907448'], [4, 0, 3, 2, '#b8955a'], [8, 0, 2, 2, '#c9a56a'], [2, 13, 10, 1, '#00000044']]);
  tex('d9_bench', 16, 16, [[0, 4, 16, 3, '#8a6544'], [0, 4, 16, 1, '#a98058'], [1, 7, 2, 9, '#5a3e29'], [0, 11, 16, 1, '#5a3e29'], [4, 1, 5, 3, '#8c919c'], [10, 2, 4, 2, '#d8322c'], [3, 8, 10, 3, '#3a271c']]);
  tex('d9_bench2', 16, 16, [[0, 4, 16, 3, '#8a6544'], [0, 4, 16, 1, '#a98058'], [13, 7, 2, 9, '#5a3e29'], [0, 11, 16, 1, '#5a3e29'], [2, 0, 3, 4, '#5c6066'], [1, 0, 5, 1, '#3a3d45'], [8, 2, 6, 2, '#c9a25a'], [3, 8, 10, 3, '#3a271c']]);
  tex('d9_drum', 12, 16, [[1, 1, 10, 14, '#3f6b8a'], [1, 1, 10, 2, '#5585a8'], [1, 6, 10, 1, '#2c4e66'], [1, 11, 10, 1, '#2c4e66'], [7, 2, 2, 1, '#22262e'], [1, 15, 10, 1, '#00000055']]);
  tex('d9_drum2', 12, 16, [[1, 1, 10, 14, '#a53a2a'], [1, 1, 10, 2, '#c4503a'], [1, 6, 10, 1, '#7a2a1e'], [1, 11, 10, 1, '#7a2a1e'], [3, 7, 6, 3, '#e0b83f'], [1, 15, 10, 1, '#00000055']]);
  tex('d9_tyres', 16, 16, [[1, 2, 14, 4, '#1b1d22'], [1, 6, 14, 4, '#22252b'], [1, 10, 14, 4, '#1b1d22'], [5, 3, 6, 2, '#3a3d45'], [1, 14, 14, 2, '#00000055']]);
  tex('d9_jerry', 12, 14, [[2, 2, 8, 11, '#3e7a3e'], [2, 2, 8, 1, '#5a9a5a'], [3, 0, 3, 2, '#2c5a2c'], [7, 0, 2, 2, '#e0b83f'], [3, 5, 6, 1, '#2c5a2c'], [2, 13, 8, 1, '#00000055']]);
  tex('d9_bike', 16, 14, [[0, 7, 6, 6, '#22252b'], [10, 7, 6, 6, '#22252b'], [1, 8, 4, 4, '#8a6544'], [11, 8, 4, 4, '#8a6544'], [3, 6, 10, 1, '#4a8f7a'], [5, 3, 1, 4, '#4a8f7a'], [4, 2, 3, 1, '#22252b'], [12, 3, 1, 4, '#4a8f7a'], [11, 2, 3, 1, '#8c919c']]);
  tex('d9_calendar', 10, 13, [[0, 0, 10, 13, '#efe8d4'], [0, 0, 10, 3, '#c0302a'], [1, 4, 8, 3, '#8fb06a'], [1, 8, 1, 1, '#555'], [3, 8, 1, 1, '#555'], [5, 8, 1, 1, '#555'], [7, 8, 1, 1, '#555'], [1, 10, 1, 1, '#555'], [3, 10, 1, 1, '#555'], [5, 10, 1, 1, '#555']]);
  tex('d9_tools', 16, 14, [[0, 0, 16, 14, '#6f5038'], [1, 1, 14, 12, '#5a3f2b'], [2, 2, 2, 9, '#8c919c'], [2, 2, 3, 2, '#8c919c'], [6, 2, 1, 9, '#8c919c'], [5, 2, 3, 2, '#5c6066'], [9, 3, 2, 8, '#d8322c'], [9, 2, 2, 2, '#8c919c'], [12, 2, 2, 8, '#8c919c'], [11, 9, 4, 2, '#8c919c']]);
  tex('d9_chain', 6, 16, [[2, 0, 2, 3, '#8c919c'], [1, 3, 1, 3, '#8c919c'], [4, 3, 1, 3, '#8c919c'], [2, 6, 2, 3, '#8c919c'], [1, 9, 1, 3, '#8c919c'], [4, 9, 1, 3, '#8c919c'], [1, 12, 4, 3, '#5c6066']]);
  tex('d9_bwin', 14, 12, [[0, 0, 14, 12, '#2c1d15'], [1, 1, 12, 10, '#7f9ab8'], [6, 1, 1, 10, '#2c1d15'], [1, 5, 12, 1, '#2c1d15'], [1, 1, 5, 2, '#e8eef6'], [7, 1, 6, 2, '#e8eef6']]);
  tex('d9_jars', 16, 16, [[1, 0, 14, 16, '#5a3e29'], [2, 2, 12, 5, '#2c1d15'], [2, 9, 12, 5, '#2c1d15'], [3, 3, 2, 4, '#c0504a'], [6, 4, 2, 3, '#d9a83a'], [9, 3, 2, 4, '#8fb06a'], [12, 4, 1, 3, '#c0504a'], [3, 10, 3, 4, '#a07ad0'], [7, 11, 2, 3, '#d9a83a'], [10, 10, 3, 4, '#8fb06a'], [1, 15, 14, 1, '#00000055']]);
  tex('d9_roots', 10, 12, [[4, 0, 2, 5, '#6b5541'], [2, 4, 2, 4, '#6b5541'], [6, 4, 1, 6, '#5b4a3a'], [1, 8, 1, 3, '#5b4a3a'], [7, 9, 1, 3, '#6b5541']]);
  tex('d9_bottles', 14, 10, [[1, 2, 3, 7, '#2e5a3a'], [2, 0, 1, 2, '#2e5a3a'], [5, 3, 3, 6, '#5a3a2a'], [6, 1, 1, 2, '#5a3a2a'], [9, 7, 5, 2, '#2e5a3a'], [13, 7, 1, 1, '#4a8a5a']]);
  tex('d9_candle', 6, 10, [[1, 4, 4, 6, '#e9e3d0'], [2, 2, 2, 2, '#ffd84a'], [2, 1, 1, 1, '#ff8a3a'], [0, 9, 6, 1, '#8c919c']]);
  tex('d9_bulb', 4, 6, [[1, 0, 2, 1, '#3a3d45'], [0, 1, 4, 4, '#fff1c4'], [1, 5, 2, 1, '#ffd884']]);
  tex('d9_snowbale', 16, 14, [[1, 3, 14, 10, '#c4a55a'], [4, 3, 1, 10, '#8f7236'], [11, 3, 1, 10, '#8f7236'], [0, 0, 16, 5, '#eef3fa'], [1, 13, 14, 1, '#8d99ab']]);
  tex('d9_snowman', 16, 22, [[3, 12, 10, 9, '#f4f8fd'], [4, 4, 8, 8, '#f4f8fd'], [5, 0, 6, 2, '#22252b'], [4, 2, 8, 2, '#22252b'], [6, 6, 1, 1, '#22252b'], [9, 6, 1, 1, '#22252b'], [7, 8, 3, 1, '#f08a2a'], [4, 10, 8, 2, '#c0302a'], [10, 11, 2, 5, '#c0302a'], [7, 14, 1, 1, '#22252b'], [7, 17, 1, 1, '#22252b'], [0, 9, 4, 1, '#5a3e29'], [12, 8, 4, 1, '#5a3e29'], [3, 21, 10, 1, '#8d99ab']]);
  tex('d9_woodpile', 16, 14, [[1, 4, 14, 9, '#5a3e29'], ...[[2, 5], [7, 5], [12, 5], [4, 9], [9, 9]].map(([x, y]) => [x, y, 3, 3, '#c9a878']), [0, 2, 16, 3, '#eef3fa'], [1, 13, 14, 1, '#8d99ab']]);
  tex('d9_mailbox', 10, 16, [[4, 7, 2, 9, '#5a3e29'], [0, 2, 10, 6, '#c0302a'], [0, 1, 10, 2, '#eef3fa'], [8, 3, 2, 3, '#e0b83f']]);
  tex('d9_sled', 16, 9, [[2, 2, 12, 3, '#a53a2a'], [2, 2, 12, 1, '#c4503a'], [1, 6, 14, 1, '#8c919c'], [3, 5, 1, 1, '#8c919c'], [12, 5, 1, 1, '#8c919c'], [0, 5, 1, 1, '#8c919c']]);
  tex('d9_wreath', 12, 12, [[3, 0, 6, 2, '#2e6a3a'], [1, 2, 2, 8, '#2e6a3a'], [9, 2, 2, 8, '#2e6a3a'], [3, 10, 6, 2, '#2e6a3a'], [2, 2, 1, 1, '#d8322c'], [9, 8, 1, 1, '#d8322c'], [5, 9, 2, 3, '#d8322c']]);
  tex('d9_birdhouse', 10, 16, [[4, 8, 2, 8, '#5a3e29'], [1, 3, 8, 6, '#8a6544'], [0, 1, 10, 3, '#eef3fa'], [4, 5, 2, 2, '#22252b']]);
  tex('d9_cart', 16, 14, [[1, 2, 14, 7, '#7d5a3e'], [1, 1, 14, 2, '#eef3fa'], [2, 8, 5, 5, '#3a271c'], [9, 8, 5, 5, '#3a271c'], [3, 9, 3, 3, '#8a6544'], [10, 9, 3, 3, '#8a6544']]);
  tex('d9_straw', 8, 5, [[0, 2, 3, 1, '#c4a55a'], [2, 1, 4, 1, '#dabf74'], [4, 3, 4, 1, '#b89a55'], [1, 4, 3, 1, '#a98a45']]);
  tex('d9_feather', 6, 4, [[0, 1, 5, 1, '#f2ede2'], [1, 0, 3, 1, '#ffffff'], [1, 2, 3, 1, '#d8d2c4'], [5, 1, 1, 1, '#8a7650']]);
  tex('d9_oil', 12, 7, [[2, 1, 7, 5, '#2a2018aa'], [1, 2, 9, 3, '#2a2018aa'], [8, 0, 3, 2, '#2a201888'], [3, 2, 2, 1, '#5a5a7a88']]);
  tex('d9_bolt', 4, 3, [[0, 0, 4, 2, '#8c919c'], [1, 2, 2, 1, '#5c6066']]);
  tex('d9_plank', 14, 4, [[0, 0, 14, 3, '#8a6544'], [0, 0, 14, 1, '#a98058'], [3, 1, 1, 1, '#3a271c'], [10, 1, 1, 1, '#3a271c'], [0, 3, 14, 1, '#00000044']]);
  tex('d9_puddle', 12, 6, [[2, 1, 8, 4, '#2b3f52'], [1, 2, 10, 2, '#2b3f52'], [3, 1, 4, 1, '#5a7a94']]);
  tex('d9_pebbles', 9, 5, [[0, 2, 2, 2, '#7d8288'], [4, 0, 2, 2, '#62666d'], [6, 3, 3, 2, '#757a81']]);
  tex('d9_root', 10, 4, [[0, 1, 4, 1, '#6b5541'], [3, 2, 4, 1, '#6b5541'], [6, 1, 4, 1, '#5b4a3a']]);
  tex('d9_birdprint', 9, 6, [[1, 1, 1, 2, '#9aa6b8'], [0, 0, 1, 1, '#9aa6b8'], [2, 0, 1, 1, '#9aa6b8'], [6, 3, 1, 2, '#9aa6b8'], [5, 2, 1, 1, '#9aa6b8'], [7, 2, 1, 1, '#9aa6b8']]);
  tex('d9_stick', 10, 4, [[0, 2, 8, 1, '#5a3e29'], [5, 1, 3, 1, '#5a3e29'], [8, 0, 1, 1, '#5a3e29']]);
  if (!S.scene.textures.exists('d9_spot')) { const t = S.scene.textures.createCanvas('d9_spot', 128, 128), g = t.getContext(), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0.35, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); t.refresh(); }
}

// ================= details on the maps (only to look at) =================
// [texture, x, y, solid] – placed where no puzzle needs the floor. y = 1 in the barn is the wall: things hang there.
const DECO = {
  outside: [['d9_snowbale', 3, 3, 1], ['d9_snowbale', 4, 3, 1], ['d9_snowbale', 3, 4, 1], ['d9_snowman', 27, 15, 1], ['d9_woodpile', 31, 6, 1], ['d9_woodpile', 32, 6, 1],
    ['d9_mailbox', 32, 16, 1], ['d9_sled', 22, 18], ['d9_wreath', 29, 5], ['d9_birdhouse', 9, 3, 1], ['d9_cart', 18, 9, 1]],
  stald: [['d9_bale', 1, 2, 1], ['d9_bale', 2, 2, 1], ['d9_bale', 1, 3, 1], ['d9_wheelbarrow', 1, 11, 1], ['d9_trough', 1, 9, 1], ['d9_sack', 5, 11, 1], ['d9_sack', 6, 11, 1],
    ['d9_pitchfork', 2, 1], ['d9_rake', 3, 1], ['d9_harness', 5, 1], ['d9_horseshoe', 9, 1], ['d9_saddle', 10, 1], ['d9_pitchfork', 14, 1], ['d9_shovel', 15, 1],
    ['d9_coil', 18, 1], ['d9_horseshoe', 21, 1], ['d9_lantern', 23, 1], ['d9_web', 24, 2], ['d9_web', 13, 2]],
  maskin: [['d9_bench', 4, 2, 1], ['d9_bench2', 5, 2, 1], ['d9_drum', 1, 12, 1], ['d9_drum2', 2, 12, 1], ['d9_tyres', 13, 2, 1], ['d9_jerry', 16, 12, 1], ['d9_sack', 18, 12, 1],
    ['d9_sack', 19, 12, 1], ['d9_bike', 22, 12, 1], ['d9_bale', 24, 2, 1], ['d9_bale', 32, 4, 1], ['d9_bale', 32, 3, 1],
    ['d9_calendar', 3, 1], ['d9_tools', 5, 1], ['d9_tools', 6, 1], ['d9_chain', 10, 1], ['d9_shovel', 18, 1], ['d9_coil', 22, 1], ['d9_pitchfork', 25, 1],
    ['d9_bwin', 29, 1], ['d9_web', 32, 1], ['d9_web', 1, 2]],
  kaelder: [['d9_sack', 1, 2, 1], ['d9_potato', 2, 2, 1], ['d9_jars', 11, 2, 1], ['d9_barrel', 22, 11, 1], ['d9_barrel', 19, 11, 1], ['d9_jars', 22, 2, 1],
    ['d9_roots', 5, 1], ['d9_roots', 10, 1], ['d9_roots', 16, 1], ['d9_web', 1, 1], ['d9_web', 22, 1], ['d9_bottles', 9, 11], ['d9_candle', 14, 9], ['d9_bottles', 20, 4]],
};
const BULBS = { stald: [[4, 2], [17, 4], [10, 8]], maskin: [[5, 4], [13, 9], [20, 7], [28, 7]], kaelder: [[4, 5], [16, 5]] };
// flat things on the floor, scattered: [floor tile, textures, 1 in n tiles]
const SCATTER = { outside: ['SNOW', ['d9_birdprint', 'd9_stick', 'd9_birdprint'], 9], stald: ['BFLOOR', ['d9_straw', 'd9_straw', 'd9_feather', 'd9_straw'], 4],
  maskin: ['BFLOOR', ['d9_oil', 'd9_straw', 'd9_bolt', 'd9_plank', 'd9_straw'], 4], kaelder: ['EARTH', ['d9_puddle', 'd9_pebbles', 'd9_pebbles', 'd9_root'], 5] };
function decorate(area) {
  const { scene } = S;
  const [kind, list, n] = SCATTER[area] || [];
  if (kind) for (let y = 2; y < scene.mapH - 1; y++) for (let x = 1; x < scene.mapW - 1; x++) {
    const t = scene.layer.getTileAt(x, y), h = Math.imul(x * 7919 + 13, y * 104729 + area.length * 31 + 7) >>> 0, hh = (h ^ (h >>> 13)) >>> 0;
    if (!t || t.collides || t.index !== TILE[kind] || hh % n) continue;
    img(list[(hh >> 4) % list.length], px(x) + ((hh >> 8) % 7) - 3, px(y) + ((hh >> 12) % 7) - 3, 1.5).setFlipX(!!(hh & 64));
  }
  for (const [k, x, y, solidIt] of DECO[area] || []) {
    const im = y === 1 && area !== 'outside' ? img(k, px(x), px(1) + 1, 3) : at(k, x, y);
    if (solidIt) solid(x, y, true);
    if (k === 'd9_wreath') im.setPosition(px(29), px(5) - 4).setDepth(4);
  }
  for (const [x, y] of BULBS[area] || []) {
    scene.add.rectangle(px(x), y * T - 6, 1, 10, 0x2a2018).setDepth(30);
    img('d9_bulb', px(x), y * T + 1, 30);
    scene.add.image(px(x), y * T + 2, 'glow').setBlendMode(Phaser.BlendModes.ADD).setTint(0xffc870).setAlpha(0.3).setScale(1.6).setDepth(29);
  }
  if (area === 'stald') [['BELLA', 10], ['PRINS', 3]].forEach(([name, x]) => scene.add.text(px(x), px(7) - 6, name, { fontFamily: 'VT323', fontSize: '7px', color: '#e9e3d0', backgroundColor: '#3a271c', padding: { x: 1, y: 0 } }).setOrigin(0.5).setResolution(4).setDepth(5));
  if (area === 'outside') { // fairy lights along Inger's gutter
    const cols = [0xff4a4a, 0xffd84a, 0x5ac8ff, 0x8ad16a];
    for (let i = 0; i < 24; i++) { const b = scene.add.circle(26 * T + 2 + i * 4, 4 * T - 1 + (i % 2), 1, cols[i % 4]).setDepth(9); scene.tweens.add({ targets: b, alpha: 0.25, duration: 500 + (i % 3) * 200, yoyo: true, repeat: -1, delay: i * 90 }); }
  }
}

// ================= entering an area =================
// six posts to mark (dog), five buried bones (dog + nose)
const POSTS = { outside: [[9, 9], [21, 10], [24, 15]], stald: [[14, 6]], maskin: [[15, 7]], kaelder: [[10, 6]] };
const BONES = { outside: [[30, 9], [20, 14]], stald: [[17, 7]], maskin: [[30, 3]], kaelder: [[16, 6]] };
const order = (tab, area, i) => { let n = 0; for (const [a, l] of Object.entries(tab)) { if (a === area) return n + i; n += l.length; } return 0; };

// setup: another day's own area that also wants the two-player controls (day 10's beach)
export function onEnter(area, scene, setup) {
  if (!setup && !['outside', 'stald', 'maskin', 'gange', 'kaelder'].includes(area)) return; // (day 10's beach has its own script)
  const z = scene.player;
  S = { scene, area, z, d: null, who: 'z', sniff: false, objs: [], gaps: new Set(), hens: null, goose: null, bones: [], ribbons: () => [], zSafe: { x: z.x, y: z.y }, found: new Set() };
  const me = S;
  drawTextures();
  // the dog gets a body of its own, so she can play as it
  const old = scene.dog;
  if (old) {
    const d = S.d = scene.physics.add.sprite(old.x, old.y, 'dog', 0);
    Object.assign(d, { dir: old.dir, animKey: 'dog', speed: 95 });
    d.setSize(8, 6).setOffset(4, 10).setCollideWorldBounds(true).setDepth(old.depth);
    d.body.enable = false;
    scene.physics.add.collider(d, scene.layer, null, (_s, t) => !me.gaps.has(`${t.x},${t.y}`));
    scene.physics.add.collider(d, scene.npcs);
    old.destroy(); scene.dog = d; scene.dogIt.dog = d; S.objs.push(Object.assign(scene.dogIt, { who: 'z' }));
  }
  S.ink = scene.add.graphics().setDepth(55).setBlendMode(Phaser.BlendModes.ADD);
  S.gold = scene.add.image(0, 0, 'glow').setBlendMode(Phaser.BlendModes.ADD).setTint(0xffd24a).setDepth(54).setScale(0.8).setVisible(false);
  (POSTS[area] || []).forEach(([x, y], i) => { at('d9_post', x, y); solid(x, y, true); obj(`d9_post${order(POSTS, area, i)}`, x, y, 'Pæl'); });
  (BONES[area] || []).forEach(([x, y], i) => { const f = `d9_bone${order(BONES, area, i)}`; S.bones.push({ x, y, f }); obj(f, x, y, 'Noget, der dufter', { who: 'dog', when: () => S.sniff && !flag(f) }); });
  decorate(area);
  S.zIt = obj('d9_zille', 0, 0, N(), { who: 'dog', when: () => z.visible });
  (setup || ({ outside, stald, maskin, gange, kaelder })[area])();
  S.keys = scene.input.keyboard.addKeys({ q: 'Q', f: 'F', r: 'R', one: 'ONE', two: 'TWO', three: 'THREE' }, false);
  hudBox();
  const step = (time, delta) => { if (S === me) tick(time, Math.min(60, delta)); };
  scene.events.on('update', step);
  scene.events.once('shutdown', () => {
    scene.events.off('update', step); muffle(false); me.box?.remove(); me.bar?.remove();
    if (S === me) S = null;
  });
}

function tick(time, delta) {
  const { scene, z, d, keys } = S, J = Phaser.Input.Keyboard.JustDown;
  for (const it of S.objs) it.off = !!((it.who && it.who !== S.who) || (it.when && !it.when()));
  S.zIt.x = z.x; S.zIt.y = z.y;
  // inside a dog-sized gap: the walls around it must still be walls (Phaser leaves out faces between two solid tiles)
  for (const g of S.gaps) { const [x, y] = g.split(',').map(Number), L = scene.layer; for (const [dx, dy, f] of [[0, -1, 'faceBottom'], [0, 1, 'faceTop'], [-1, 0, 'faceRight'], [1, 0, 'faceLeft']]) { const t = L.getTileAt(x + dx, y + dy); if (t?.collides) t[f] = true; } }
  if (ui.busy) listen(); else if (S.tilt) { S.tilt = 0; if (dogOk()) S.d.angle = 0; }
  if (ui.busy || !scene.playing) { Object.values(keys).forEach((k) => J(k)); drawScents(time); return; }
  if ((S.area === 'stald' || S.area === 'maskin') && time > (S.sneezeT ??= time + 15000)) { S.sneezeT = time + 25000 + Math.random() * 20000; sneeze(); }
  const q = J(keys.q), f = J(keys.f), r = J(keys.r);
  if (d) {
    if (q && S.onQ) S.onQ(); else if (q && !S.dogOnly) switchTo(isDog() ? 'z' : 'dog');
    else if (q) ui.toast(`Nu er det ${D()}s tur.`);
    if (f && !S.above) { if (isDog()) setSniff(!S.sniff); else ui.toast(`Kun ${D()} har snusesyn. Skift med <b>Q</b>.`); }
    if (r && !isDog()) { if (scene.dogParked) { sfx('whistle'); callDog(); } else { scene.dogParked = true; scene.dogRoute = null; pop(d.x, d.y, 'Bliv!'); } hudBox(); }
    if (isDog() && !S.above && !scene.focus && [scene.keys.e, scene.keys.space].some((k) => J(k))) bark();
  }
  if (S.sniff) {
    if (time - (S.sniffT || 0) > 2300) { S.sniffT = time; sfx('sniff'); }
    if (time - (S.beatT || 0) > 1150) { S.beatT = time; sfx('pulse'); }
  }
  drawScents(time);
  S.tick?.(time, delta);
}

export function gated(door) {
  return door.to === 'stald' && S?.area === 'outside' || door.to === 'outside' && S?.area === 'stald';
}
export async function gate(scene, target) {
  if (target.area === 'outside') {
    if (ok('out')) return true;
    await ui.say(null, flag('d9_helmet') ? `Døren sidder stadig fast udefra. ${D()} må ud gennem kældervinduet.` : 'Du skubber. Du sparker. Døren rører sig ikke. Klinken er faldet i på den anden side.');
    return false;
  }
  if (!ok('trail') && !ok('in')) { await ui.say(null, 'En stor, gammel ladedør. Ikke et eneste fodspor foran. Du må hellere tale med naboen, før du brager ind.'); return false; }
  if (!ok('in')) {
    await ui.say(null, `Døren knirker. Derinde lugter der af hø, olie og tyve års stilhed. Men lyset er tændt: Inger har hængt en pære op til hønsene. Du går ind, og ${D()} går bag dig.`);
    sfx('slam'); scene.cameras.main.shake(350, 0.012);
    await wait(scene, 700);
    set('in');
    scene.time.delayedCall(600, () => S?.scene === scene && shakeOff());
    await ui.talk([[null, '<b>BRAG!</b>'], [null, 'Døren er smækket i. Og klinken er faldet ned på ydersiden.'], [N(), `Det var bare vinden. Ikke, ${D()}? … ${D()}?`]]);
  }
  return true;
}

// the dog menu gets an extra line when there's something to sniff
const SAMPLES = [['feather', 'sm_hen', 'fjeren', YELLOW, '#ffe04a', 'gule'], ['rag', 'sm_oil', 'den olierede klud', ORANGE, '#ff9a3a', 'orange'], ['strap', 'sm_lea', 'læderremmen', RED, '#ff6a60', 'røde']];
export function dogAction() {
  const s = SAMPLES.find(([a, b]) => flag(`d9_${a}`) && !flag(`d9_${b}`));
  if (solved() || !S) return null;
  if (!s) return { label: 'Giv high five ✋', run: async () => { sfx('heart'); pop(S.d.x, S.d.y, '✋'); await ui.say(null, `Klask! ${D()}s pote mod din hånd. Det er jer to mod laden.`); } };
  return { label: `Lad ${D()} snuse til ${s[2]} 👃`, run: async () => {
    sfx('sniff'); set(s[1]);
    await ui.say(null, `${D()} stikker snuden helt ind til ${s[2]}. Snus. Snus-snus. Ørerne rejser sig. Nu kender ${D()} lugten.`);
    ui.toast(`Tryk <b>Q</b> for at blive til ${D()}, og <b>F</b> for snusesyn. Følg det <b style="color:${s[4]}">${s[5]}</b> spor.`, 7000);
  } };
}

// ================= 1 · THE FARMYARD =================
const HOLE = [4, 15];
function outside() {
  const { scene } = S;
  img('d9_hole', px(HOLE[0]), px(HOLE[1]), 3); S.gaps.add(HOLE.join());
  obj('d9_hole', ...HOLE, 'Hul i hækken', { who: 'z' });
  S.gatePic = img('d9_gate', 14 * T, px(12), 4);
  const shut = (on) => { for (const x of [13, 14]) solid(x, 12, on); S.gatePic.setVisible(on); };
  S.shut = shut; shut(!ok('gate'));
  for (const x of [13, 14]) obj('d9_gatebar', x, 12, 'Løft leddets bom', { when: () => !ok('gate') });
  // the goose
  const g = S.goose = scene.add.sprite(px(13), px(14), ok('helmet') ? 'd9_goosehat' : 'd9_goose');
  g.mode = ok('gate') ? 'calm' : 'guard'; g.home = ok('gate') ? { x: px(20), y: px(14) } : { x: px(13) + 8, y: px(14) };
  g.setPosition(g.home.x, g.home.y);
  const gi = obj('d9_goose', 0, 0, 'Gåsen', { when: () => g.mode === 'calm' });
  // the hens' trail
  for (const x of [13, 14]) obj('d9_trailend', x, 5, 'Snus til sprækken', { who: 'dog', when: () => flag('d9_gate') && !ok('trail') });
  for (const x of [13, 14]) obj('d9_latch', x, 5, 'Løft klinken', { who: 'dog', when: () => S.dogOnly });
  // the footprints, after the cellar
  const FP = [[14, 6], [12, 7], [11, 8], [8, 9], [5, 10], [3, 10]], FP2 = [[3, 10], [2, 12], [3, 14], [2, 16], [4, 18]];
  if (ok('helmet')) {
    const all = [...FP, ...FP2.slice(1)].filter(([, y]) => y !== 12 || true);
    for (let i = 0; i < all.length - 1; i++) { const [a, b] = all[i], [c, e] = all[i + 1], n = Math.max(2, Math.round(Math.hypot(c - a, e - b))); for (let k = 0; k < n; k++) { const p = img('d9_print', px(a + (c - a) * k / n), px(b + (e - b) * k / n), 2); p.setRotation(Math.atan2(e - b, c - a) + Math.PI / 2); } }
    img('d9_tyre', px(5), px(18) + 2, 2);
    // where he climbed the fence
    solid(2, 12, false); scene.add.rectangle(px(2), px(12), 16, 16, 0xcdd7e4).setDepth(2); S.gaps.add('2,12');
    for (const x of [4, 5]) obj('d9_prints', x, 18, 'Sporet slutter her', { who: 'dog', when: () => flag('d9_out') && !solved() });
    S.woolPic = scene.add.rectangle(px(3) - 4, px(12) - 2, 4, 3, 0x9a9da4).setDepth(9).setVisible(!flag('d9_wool'));
    for (const [x, y] of [[3, 12], [2, 11], [2, 13]]) obj('d9_wool', x, y, 'Noget i hegnet', { when: () => flag('d9_out') && !flag('d9_wool') && (isDog() ? S.sniff : S.found.has('wool')) });
    obj('d9_fp', 12, 7, 'Fodspor');
  }
  S.ribbons = () => [
    ...(!ok('in') ? [{ col: YELLOW, need: 'sm_hen', pts: [[27, 7], [24, 8], [21, 7], [19, 9], [16, 8], [15, 7], [14, 6]] }] : []),
    ...(flag('d9_out') && !solved() ? [{ weird: true, pts: [...FP, ...FP2.slice(1)] }] : []),
  ];
  if (flag('d9_helmet') && !flag('d9_out') && !solved()) { // only the dog has got out
    S.z.setVisible(false); S.z.body.reset(px(13), px(7)); S.z.body.enable = false;
    S.d.setPosition(px(22), px(5)); S.dogOnly = true; switchTo('dog', true); scene.cameras.main.centerOn(S.d.x, S.d.y);
    scene.time.delayedCall(500, () => S?.scene === scene && shakeOff());
    scene.time.delayedCall(1400, () => ui.toast(`${D()} er ude! Find ladedøren, og løft klinken.`, 5000));
  }
  S.tick = (time, delta) => { goose(time, delta); gi.x = g.x; gi.y = g.y; };
  if (!flag('d9_hi') && !solved() && currentDay() === 9) scene.time.delayedCall(2200, async () => {
    if (S?.scene !== scene || ui.busy) return;
    set('hi');
    await ui.talk([
      [null, `Sandby. Sne på markerne. Bag leddet ligger den gamle lade, Maja havde sat en tyk rød ring om.`],
      [null, `Og foran leddet står en gås. Den kigger på dig, som om du skylder den penge.`],
      [null, `<b>Nu er I to om det.</b> Tryk <b>Q</b> for at skifte mellem dig og ${D()}. Den anden bliver stående, hvor du slap. <b>R</b> fløjter ad ${D()}.`],
      [null, `${D()} har øje på hullet i hækken til venstre. Dér kan en hund være. En gås kan ikke.`],
    ]);
  });
}
function gooseChase() { const g = S.goose; g.mode = 'chase'; sfx('honk'); pop(g.x, g.y, '!', '#ff5a4a'); }
function goose(time, delta) {
  const { scene, z, d } = S, g = S.goose, dt = delta / 1000;
  const go = (p, v) => { const l = dist(g, p); if (l > 1) { const m = Math.min(l, v * dt); g.x += (p.x - g.x) / l * m; g.y += (p.y - g.y) / l * m; g.setFlipX(p.x < g.x); g.angle = Math.sin(time / 60) * 5; } else g.angle = 0; return l; };
  g.setDepth(10 + g.y / 1000);
  const inHole = d && near(d, ...HOLE, 13);
  const bar = (f) => {
    if (f == null) { S.bar?.remove(); S.bar = null; return; }
    if (!S.bar) { S.bar = document.createElement('div'); S.bar.className = 'd8-bar'; S.bar.innerHTML = '<i></i><span>🪿</span>'; document.getElementById('ui').append(S.bar); }
    S.bar.firstChild.style.width = `${f * 100}%`; S.bar.classList.toggle('low', f < 0.3);
  };
  if (g.mode === 'calm') { if (!g.to || dist(g, g.to) < 3) { if (Math.random() < 0.008) g.to = { x: g.home.x + (Math.random() - 0.5) * 70, y: g.home.y + (Math.random() - 0.5) * 30 }; g.angle = 0; } else go(g.to, 24); return; }
  if (g.mode === 'guard') {
    go(g.home, 60);
    if (isDog() && dist(g, d) < 58) return gooseChase();
    if (!isDog() && dist(g, z) < 42 && z.y > px(12)) {
      sfx('honk'); scene.playing = false; z.setVelocity(0);
      ui.toast(['HVÆÆÆS! Gåsen lader dig ikke komme nærmere.', `HVÆÆÆS! Måske kan ${D()} lokke den væk?`, `Lok gåsen med ${D()} [Q], og gem dig i hullet i hækken.`][Math.min(S.hiss = (S.hiss ?? -1) + 1, 2)], 4000);
      scene.tweens.add({ targets: z, x: S.zSafe.x, y: S.zSafe.y, duration: 260, onComplete: () => { z.body.reset(z.x, z.y); scene.playing = true; } });
    }
  } else if (g.mode === 'chase') {
    if (inHole) { g.mode = 'wait'; g.left = 16; sfx('honk'); ui.toast(`Gåsen kan ikke komme ind! Skift til dig selv [Q], og løft bommen, før den keder sig.`, 5000); return; }
    const l = go(d, 58);
    if (time - (g.honk || 0) > 1100) { g.honk = time; sfx('honk'); }
    if (l < 11) { g.mode = 'home'; sfx('wuf'); pop(d.x, d.y, 'AV!'); ui.toast(`Nap! Gåsen fik fat i ${D()}s hale. Prøv igen – løb hen i hullet i hækken.`); if (!isDog()) { scene.dogParked = true; } } else if (l > 170) g.mode = 'home';
  } else if (g.mode === 'wait') {
    const there = go({ x: px(HOLE[0]), y: px(HOLE[1] + 1) + 4 }, 70) < 2;
    if (there || g.there) { g.there = true; g.left -= dt; }
    bar(Math.max(0, g.left / 16));
    if (g.there && time - (g.honk || 0) > 1600) { g.honk = time; sfx('honk'); }
    if (!inHole) { g.there = false; bar(null); g.mode = 'chase'; } else if (g.left <= 0) { g.there = false; bar(null); g.mode = 'home'; ui.toast('Gåsen gav op og går tilbage til leddet.'); }
  } else if (g.mode === 'home') { if (go(g.home, 85) < 3) g.mode = 'guard'; }
  if (dist(g, z) > 60 || !isDog() && g.mode !== 'guard') S.zSafe = { x: z.x, y: z.y };
  if (S.zSafe && Math.hypot(S.zSafe.x - g.home.x, S.zSafe.y - g.home.y) < 50) S.zSafe = { x: g.home.x + 64, y: px(15) };
}

// ================= 2 · THE STABLE =================
const CRATES = [[14, 2, 'hen'], [17, 2, ''], [20, 2, 'hen'], [23, 2, 'cat'], [14, 11, 'hen'], [17, 11, '']];
const CFLAG = ['c0', '', 'c1', 'c2', 'c3', '']; // c2 = the cat
const PEN = (x, y) => x >= 20 * T + 2 && x < 24 * T && y >= 7 * T && y < 11 * T;
const BUCKETS = [60, 62, 64, 65, 67];
function stald() {
  const { scene } = S;
  img('d9_high', px(7), px(3), 4); obj('d9_boost', 7, 3, `Løft ${D()} op i hullet`, { who: 'z', when: () => !ok('hook') });
  obj('d9_boost', 7, 3, 'Hul højt oppe', { when: () => ok('hook') || isDog() });
  obj('d9_bars', 7, 4, 'Tremmer');
  S.hook = at('d9_hook', 10, 5, 4).setVisible(!ok('hook')); obj('d9_hook', 10, 5, 'Jernkrog', { who: 'dog', when: () => !ok('hook') && !S.mouth });
  // the hatch of the box, the door, and the way on
  const floor = (x, y) => scene.layer.putTileAt(TILE.BFLOOR, x, y);
  S.openBox = () => { floor(9, 7); S.boxPic?.destroy(); };
  S.openDoor = () => { for (const y of [9, 10]) solid(12, y, false); S.doorPic?.destroy(); };
  S.openRight = () => { for (const y of [3, 4]) solid(25, y, false); S.rightPic?.destroy(); };
  if (ok('box')) S.openBox(); else { S.boxPic = at('d9_flap', 9, 7, 4); obj('d9_boxdoor', 9, 7, 'Lille dør', { when: () => !ok('box') }); }
  if (ok('door1')) S.openDoor(); else { for (const y of [9, 10]) { solid(12, y, true); obj('d9_door1', 12, y, 'Dør', { when: () => !ok('door1') }); } S.doorPic = img('d9_door', px(12), 10 * T, 4); }
  if (ok('hens')) S.openRight(); else { for (const y of [3, 4]) { solid(25, y, true); obj('d9_rightdoor', 25, y, 'Dør til maskinhallen', { when: () => !ok('hens') }); } S.rightPic = img('d9_door', px(25), 4 * T, 4); }
  // milk buckets: a little instrument (Jingle Bells, 1857)
  BUCKETS.forEach((_, i) => { at('d9_bucket', 2 + i, 6); solid(2 + i, 6, true); obj(`d9_bucket${i}`, 2 + i, 6, 'Mælkespand'); });
  CRATES.forEach(([x, y], i) => { at('d9_crate', x, y); solid(x, y, true); obj(`d9_crate${i}`, x, y, 'Kasse'); });
  // the hens
  S.hens = []; S.hold = false;
  for (const [x, y] of [[16, 6], [21, 4]]) addHen(x, y);
  CRATES.forEach(([x, y, k], i) => { if (k === 'hen' && ok(CFLAG[i])) addHen(x, y === 2 ? 3 : 10); });
  if (ok('hens')) S.hens.forEach((h, i) => { h.s.setPosition(px(20 + i % 4), px(8 + i % 2)); h.pen = true; });
  if (ok('c2')) at('d9_cat', 22, 3);
  S.penPic = img('d9_pengate', px(19), 10 * T, 4);
  for (const y of [9, 10]) { obj('d9_pen', 19, y, 'Lågen til folden'); solid(19, y, true); }
  S.pen = (open) => { for (const y of [9, 10]) solid(19, y, !open); S.penPic.setX(px(19) + (open ? 4 : 0)).setAngle(open ? 90 : 0).setY(open ? 9 * T - 4 : 10 * T); };
  S.ribbons = () => (ok('hens') ? [] : CRATES.map(([x, y, k], i) => ({ col: YELLOW, need: 'sm_hen', k, i, pts: [[13, 9], [16, y === 2 ? 5 : 9], [x, y === 2 ? 4 : 10], [x, y]] })).filter((r) => r.k && !ok(CFLAG[r.i]) && ok('door1')));
  S.tick = (time, delta) => {
    if (S.mouth) S.hook.setPosition(S.d.x + 4, S.d.y + 3).setDepth(S.d.depth + 0.0001);
    if (S.hold && !isDog() && (S.z.body.velocity.x || S.z.body.velocity.y)) letGo();
    hens(time, delta / 1000);
  };
}
function addHen(tx, ty) {
  const s = S.scene.add.image(px(tx), px(ty), `d9_hen${S.hens.length % 3}`);
  const h = { s, vx: 0, vy: 0, pen: false, t: 0 }; S.hens.push(h); return h;
}
function hens(time, dt) {
  const { scene, d } = S;
  for (const h of S.hens) {
    const s = h.s; let vx = h.vx, vy = h.vy;
    const dx = s.x - d.x, dy = s.y - d.y, l = Math.hypot(dx, dy) || 1, scared = l < (time - (S.barkT || -9999) < 700 ? 80 : 40);
    if (time > h.t) { h.t = time + 700 + Math.random() * 1800; const a = Math.random() * 6.3, m = Math.random() < 0.5 ? 0 : 14; h.vx = Math.cos(a) * m; h.vy = Math.sin(a) * m; }
    if (scared && !h.pen) {
      vx = dx / l * 62; vy = dy / l * 62;
      // a little help: close to the open gate, they prefer the corn inside
      const gx = px(20), gy = 10 * T;
      if (S.hold && s.x < 20 * T && Math.hypot(gx - s.x, gy - s.y) < 96) { const gl = Math.hypot(gx - s.x, gy - s.y) || 1; vx = vx * 0.3 + (gx - s.x) / gl * 58; vy = vy * 0.3 + (gy - s.y) / gl * 58; }
      if (Math.random() < 0.02) sfx('cluck');
    }
    const free = (x, y) => { if (x < 13 * T + 6 || y < 2 * T + 4) return false; const t = scene.layer.getTileAtWorldXY(x, y + 3); if (!t || t.collides) return false; return h.pen ? PEN(x, y) : true; };
    const mx = vx * dt, my = vy * dt; let moved = false;
    if (free(s.x + mx + Math.sign(mx) * 4, s.y)) { s.x += mx; moved = Math.abs(mx) > 0.1; } else h.vx = -h.vx;
    if (free(s.x, s.y + my + Math.sign(my) * 4)) { s.y += my; moved ||= Math.abs(my) > 0.1; } else h.vy = -h.vy;
    if (scared && !moved && !h.pen) { // cornered: flutter past the dog
      for (const off of [0, 0.8, -0.8, 1.6, -1.6, 2.4, -2.4, 3.1]) { const a = Math.atan2(dy, dx) + off, nx = s.x + Math.cos(a) * 20, ny = s.y + Math.sin(a) * 20; if (free(nx, ny)) { s.x = nx; s.y = ny; sfx('cluck'); break; } }
    }
    if (Math.abs(vx) > 2) s.setFlipX(vx < 0);
    s.setDepth(10 + s.y / 1000);
    if (!h.pen && PEN(s.x, s.y)) {
      h.pen = true; sfx('cluck'); pop(s.x, s.y, `${S.hens.filter((q) => q.pen).length}/5`);
      if (S.hens.length === 5 && S.hens.every((q) => q.pen)) ui.toast(`Alle fem er inde! Skift til dig selv [Q], og luk lågen.`, 6000);
    }
  }
}
function letGo() {
  S.hold = false; S.pen(false); sfx('wood');
  if (S.hens.length === 5 && S.hens.every((h) => h.pen) && !ok('hens')) hensDone(); else ui.toast('Lågen smækker i. Den skal holdes.');
}
async function hensDone() {
  set('hens'); sfx('clue');
  await ui.talk([
    [null, 'Fem høns. Én fold. Nul værdighed tilbage hos nogen af jer.'],
    [null, 'Den sidste høne rejser sig fornærmet. Hun har ligget på <b>et nøglebundt</b>. Det er varmt.'],
    [null, 'På den ene nøgle står der DØR. På den anden: TRAKTOR.'],
  ]);
  sfx('unlock'); S?.openRight?.();
}

// ================= 3 · THE MACHINE HALL =================
const JUNK = [[2, 3, 0], [6, 11], [15, 11, 1], [11, 11], [25, 12], [32, 6], [31, 2, 2]];
const PART = ['et tændrør', 'en kilerem', 'et håndsving'];
function maskin() {
  const { scene } = S;
  const floor = (x, y) => scene.layer.putTileAt(TILE.BFLOOR, x, y);
  // the pit: the dog holds the plate down, and the bridge comes up
  if (!ok('m1')) at('d9_plate', 4, 10, 2);
  obj('d9_plate', 4, 10, 'Løst bræt', { when: () => !ok('m1') && !isDog() });
  S.bridgePic = img('d9_bridge', 9 * T, 7 * T, 2).setVisible(false); S.bridge = null;
  const bridge = (on) => {
    if (S.bridge === on) return;
    if (!on && [S.z, S.d].some((p) => p.x > 7.6 * T && p.x < 10.4 * T)) return;
    if (S.bridge !== null) sfx('wood');
    S.bridge = on; for (const x of [8, 9]) for (const y of [6, 7]) solid(x, y, !on); S.bridgePic.setVisible(on);
  };
  img('d9_lever', px(12), px(1) + 6, 4).setFlipY(ok('m1')); S.lever = obj('d9_lever', 12, 1, 'Håndtag');
  // the wall: Zille holds the rope, the dog's flap opens
  S.flapPic = at('d9_flap', 17, 4, 4);
  S.flap = (on) => { if (on) S.gaps.add('17,4'); else S.gaps.delete('17,4'); S.flapPic.setTexture(on ? 'd9_flap_o' : 'd9_flap'); };
  S.flap(ok('m2'));
  obj('d9_flap', 17, 4, 'Lille lem', { when: () => !ok('m2') });
  img('d9_rope', px(15), px(1) + 8, 4); obj('d9_rope', 15, 1, 'Reb', { when: () => !ok('m2') });
  img('d9_rope', px(19), px(1) + 8, 4); obj('d9_rope2', 19, 1, 'Reb', { when: () => !ok('m2') });
  S.bigPic = img('d9_door', px(17), 9 * T, 4);
  S.openBig = () => { for (const y of [8, 9]) floor(17, y); S.bigPic.destroy(); };
  if (ok('m2')) S.openBig(); else for (const y of [8, 9]) obj('d9_bigdoor', 17, y, 'Skydedør', { when: () => !ok('m2') });
  // the seesaw and the loft
  S.seesaw = img('d9_seesaw', px(20), px(5), 2); img('d9_bale', px(21) + 4, px(2) - 8, 4);
  obj('d9_seesaw', 20, 5, 'Vippe', { when: () => !ok('m3') });
  obj('d9_pulley', 21, 1, 'Hejs med høballe');
  S.ladder = at('d9_ladder', 28, 5, 4).setVisible(false);
  S.dropLadder = () => { solid(28, 5, false); S.ladder.setVisible(true); };
  if (ok('m3')) S.dropLadder(); else obj('d9_ladder', 28, 5, 'Skub stigen ned', { who: 'dog', when: () => !ok('m3') });
  obj('d9_hayjump', 26, 5, 'Spring i høet', { who: 'z', when: () => S.z.y < 5 * T });
  img('d9_bale', px(26), px(7), 2).setScale(1.3); img('d9_bale', px(26) + 9, px(7) + 4, 2);
  // the tractor and the beam
  S.trac = img('d9_tractor', px(28), px(9) - 9, 10 + px(9) / 1000); S.beam = img('d9_beam', px(31), px(11), 4); S.hatch = at(ok('bolt') ? 'd9_hatch_o' : 'd9_hatch', 31, 11, 2);
  S.place = (dx) => { S.trac.x = px(28) + dx * T; S.beam.x = px(31) + dx * 3 * T; for (let x = 25; x <= 29; x++) for (const y of [8, 9]) solid(x, y, x >= 27 + dx && x <= 29 + dx); for (const x of [30, 31, 32]) solid(x, 11, dx === 0 || x === 31); if (dx) S.beam.y = px(12) + 3; };
  S.place(ok('tractor') ? -1 : 0);
  for (const x of [26, 27, 28, 29]) for (const y of [8, 9]) obj('d9_tractor', x, y, 'Traktor', { when: () => solidAt(x, y) });
  for (const x of [30, 31, 32]) obj('d9_beam', x, 11, 'Væltet bjælke', { when: () => !ok('tractor') });
  obj('d9_hatch', 31, 11, 'Lem i gulvet', { when: () => ok('tractor') });
  img('d9_hole', 33 * T + 4, px(8), 4); obj('d9_rathole', 33, 8, 'Hul i væggen');
  JUNK.forEach(([x, y, p], i) => { at(p === 2 ? 'd9_chest' : 'd9_junk', x, y); solid(x, y, true); obj(`d9_junk${i}`, x, y, p === 2 ? 'Tung kiste' : 'Bunke skrammel'); });
  S.ribbons = () => [
    { p: 0, col: ORANGE, need: 'sm_oil', pts: [[26, 10], [23, 10], [19, 9], [16, 9], [12, 7], [7, 6], [4, 5], [2, 3]] },
    { p: 1, col: ORANGE, need: 'sm_oil', pts: [[26, 10], [23, 11], [19, 9], [16, 8], [13, 9], [15, 11]] },
    { p: 2, col: ORANGE, need: 'sm_oil', pts: [[29, 8], [28, 6], [28, 4], [30, 3], [31, 2]] },
  ].filter((r) => !ok('tractor') && !flag(`d9_t${r.p}`) && flag('d9_rag'));
  S.tick = () => {
    bridge(ok('m1') || near(S.d, 4, 10, 10));
    if (S.hold && !isDog() && (S.z.body.velocity.x || S.z.body.velocity.y)) { S.hold = false; if (!ok('m2')) { S.flap(false); sfx('wood'); ui.toast('Du slipper rebet. Lemmen falder i.'); } }
  };
}
const solidAt = (x, y) => !!S.scene.layer.getTileAt(x, y)?.collides;

async function launch() {
  const { scene, d } = S;
  if (ok('m3')) { await ui.say(null, 'Høballen hænger og dingler. Den har gjort sit.'); return; }
  const on = near(d, 19, 5, 15);
  scene.playing = false; S.z.setVelocity(0); sfx('wood');
  const b = img('d9_bale', px(21) + 4, px(2), 12);
  await tween(scene, { targets: b, y: px(5) - 6, duration: 320, ease: 'Quad.in' });
  sfx('slam'); scene.cameras.main.shake(180, 0.008);
  scene.tweens.add({ targets: S.seesaw, angle: 12, duration: 120, yoyo: true, hold: 500 });
  if (on) {
    scene.dogParked = true; scene.dogRoute = null; sfx('wuf'); d.setDepth(30);
    scene.tweens.add({ targets: d, angle: 720, duration: 1000 });
    await Promise.all([tween(scene, { targets: d, x: px(25), duration: 1000 }), tween(scene, { targets: d, y: px(0) - 8, duration: 500, ease: 'Quad.out' }).then(() => tween(scene, { targets: d, y: px(3), duration: 500, ease: 'Quad.in' }))]);
    d.angle = 0; d.dir = 'down';
    scene.playing = true; b.destroy();
    await ui.say(null, `<b>WIIIIIIIII!</b> ${D()} flyver. ${D()} lander. ${D()} vil helt klart prøve igen.`);
    switchTo('dog'); ui.toast(`${D()} er på loftet. Find stigen ved kanten.`, 5000);
  } else {
    await wait(scene, 400); b.destroy(); scene.playing = true;
    await ui.say(null, `Høballen rammer vippen, og den tomme ende suser op i luften. Der skulle have siddet nogen. <b>På den røde ende.</b> ${D()} kigger pludselig den anden vej.`);
    ui.toast(`Sæt ${D()} på vippens røde ende (skift med Q), og hejs så igen.`, 5000);
  }
}

// three hits in the green: crank it while the dog holds the pedal
function crank() {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>Start traktoren</h2><div class="sub">${D()} står på pedalen. Drej håndsvinget, når nålen er i det grønne: tryk <b>E</b> eller klik.</div><div class="d9-crank"><u></u><i></i></div><div class="cf-feedback"></div><div class="row"><button class="btn">Drej! [E]</button><button class="btn ghost close">Luk</button></div>`, 'd2mini');
    const n = m.box.querySelector('i'), u = m.box.querySelector('u'), fb = m.box.querySelector('.cf-feedback'); let hits = 0, p = 0, t0 = performance.now(), raf, c = 50, lock = false;
    const W = () => 26 - hits * 4, zone = () => { c = 22 + Math.random() * 56; u.style.left = `${c - W() / 2}%`; u.style.width = `${W()}%`; };
    const loop = (t) => { p = 50 + 50 * Math.sin((t - t0) / (520 - hits * 60)); n.style.left = `${p}%`; raf = requestAnimationFrame(loop); };
    const end = (v) => { cancelAnimationFrame(raf); window.removeEventListener('keydown', key, true); m.close(); resolve(v); };
    const hit = () => {
      if (lock) return;
      if (Math.abs(p - c) <= W() / 2 + 1.5) {
        hits++; sfx('wood'); fb.innerHTML = ['', 'Host …', 'Host-host-HOST …', `<b>BRØØØØØM!</b>`][hits];
        if (hits === 3) { lock = true; cancelAnimationFrame(raf); sfx('motor'); setTimeout(() => end(true), 1300); } else zone();
      } else { sfx('wrong'); fb.innerHTML = `Pfft. ${D()} nyser.`; }
    };
    const key = (e) => { if (['KeyE', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) hit(); } else if (e.code === 'Escape') end(false); };
    setTimeout(() => window.addEventListener('keydown', key, true), 250);
    const [go, no] = m.box.querySelectorAll('.btn'); go.onclick = () => { go.blur(); hit(); }; no.onclick = () => end(false);
    zone(); raf = requestAnimationFrame(loop);
  });
}
async function tractor() {
  const { scene } = S;
  if (ok('tractor')) return ui.say(null, 'Traktoren spinder som en meget stor, meget rusten kat.');
  if (!flag('d9_rag')) {
    set('rag');
    return ui.talk([[null, 'En gammel, rød traktor. Den holder bundet til en væltet bjælke med en kæde. Og under bjælken er der <b>en lem i gulvet</b>.'], [null, 'Nøglen passer. Men motoren mangler tre dele. Det må være hønsene. Eller rotterne. Eller begge.'], [null, `Du tørrer en klat <b>olie</b> af motoren med en klud. Delene må lugte af det samme. Gå hen til ${D()}, og lad ${D()} snuse.`]]);
  }
  if (!partsDone()) return ui.say(null, `Motoren mangler stadig ${3 - parts()} ${parts() === 2 ? 'del' : 'dele'}. ${D()}s næse kan finde olien.`);
  if (!S.pedal) return ui.say(null, `Alle tre dele sidder, hvor de skal. Men mens du drejer håndsvinget, skal nogen holde pedalen nede. <b>Skift til ${D()} [Q], og hop op på traktoren.</b>`);
  if (!await crank()) return;
  set('tractor'); scene.playing = false; sfx('motor');
  scene.cameras.main.shake(1800, 0.004);
  await tween(scene, { targets: S.trac, x: S.trac.x - T, duration: 2000 });
  S.place(-1); S.pedal = false; S.d.setPosition(px(28), px(10)); scene.playing = true; sfx('wood');
  await ui.talk([[null, 'Kæden strammes. Bjælken skriger hen over gulvet. <b>Lemmen er fri!</b>'], [null, `${D()} sidder bag rattet og ser ud, som om ${D()} altid har kørt traktor.`], [null, 'Du hiver i lemmen. Den rokker sig ikke. Den er låst med en slå – <b>indefra</b>. Men henne i væggen til højre er der et lille hul …']]);
}

// ================= 4 · THE TUNNELS =================
const cellOf = (ch) => { for (let y = 0; y < MAZE.length; y++) { const x = MAZE[y].indexOf(ch); if (x >= 0) return [x, y]; } return null; };
function gange() {
  const { scene, z, d } = S;
  z.setVisible(false); z.body.enable = false;
  for (let y = 0; y < MAZE.length; y++) for (let x = 0; x < MAZE[0].length; x++) if (MAZE[y][x] !== '#') scene.layer.putTileAt(TILE.TUNF, x, y);
  const L = ['a', 'b', 'c'], spot = L.map((l) => [cellOf(l), cellOf(l.toUpperCase())]), st = [0, 0, 0];
  const pics = L.map(() => at('d9_lem', 0, 0, 4));
  // where each hatch can slide to (only seen from above)
  const marks = spot.flatMap((s, i) => s.map(([x, y]) => scene.add.text(px(x), px(y), `${i + 1}`, { fontFamily: 'VT323', fontSize: '16px', color: ['#ffe04a', '#8ad1ff', '#ff9ad0'][i], stroke: '#1b120d', strokeThickness: 3 }).setOrigin(0.5).setResolution(3).setDepth(45).setVisible(false)));
  const apply = () => L.forEach((_, i) => { const [x, y] = spot[i][st[i]], [ox, oy] = spot[i][1 - st[i]]; solid(x, y, true); solid(ox, oy, false); pics[i].setPosition(px(x), px(y)); });
  apply();
  const flip = (i) => {
    const [x, y] = spot[i][1 - st[i]];
    if (Math.floor(d.x / T) === x && Math.floor((d.y + 5) / T) === y) { ui.toast(`${D()} står i vejen for lem ${i + 1}!`); sfx('wuf'); return; }
    st[i] = 1 - st[i]; apply(); sfx('wood');
  };
  pics.forEach((p, i) => p.setInteractive().on('pointerdown', () => { if (S?.above && !ui.busy) flip(i); }));
  const [ex, ey] = cellOf('X'); at('d9_lever', ex, ey, 4).setAngle(90); obj('d9_bolt', ex, ey, 'Skub slåen', { who: 'dog' });
  d.setPosition(px(1), px(1)); switchTo('dog', true);
  const dark = scene.add.renderTexture(0, 0, scene.mapW * T, scene.mapH * T).setOrigin(0).setDepth(40), spotImg = scene.make.image({ key: 'd9_spot', add: false });
  scene.events.once('shutdown', () => spotImg.destroy());
  const goal = scene.add.text(px(ex), px(ey) - 12, 'SLÅ', { fontFamily: 'VT323', fontSize: '14px', color: '#ffd84a', stroke: '#1b120d', strokeThickness: 3 }).setOrigin(0.5).setResolution(3).setDepth(45).setVisible(false);
  const cam = scene.cameras.main, zoom = cam.zoom, B = cam.getBounds(), bb = [B.x, B.y, B.width, B.height];
  S.onQ = () => {
    if (S.sniff) setSniff(false);
    S.above = !S.above; sfx('click');
    marks.forEach((m) => m.setVisible(S.above)); goal.setVisible(S.above);
    if (S.above) { cam.stopFollow(); cam.removeBounds(); cam.setZoom(2.3); cam.centerOn(scene.mapW * T / 2, scene.mapH * T / 2 - 4); } else { cam.setZoom(zoom); cam.setBounds(...bb); cam.startFollow(d, true, 0.15, 0.15); }
    d.speed = S.above ? 0.001 : 95;
    hudBox();
  };
  // the draught: fresh blue air flows from the cellar as far as the hatches allow
  S.ribbons = () => {
    const key = (x, y) => `${x},${y}`, from = new Map([[key(ex, ey), null]]), q = [[ex, ey]], dx0 = Math.floor(d.x / T), dy0 = Math.floor((d.y + 4) / T);
    while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(x + dx, y + dy), t = scene.layer.getTileAt(x + dx, y + dy); if (t && !t.collides && !from.has(k)) { from.set(k, [x, y]); q.push([x + dx, y + dy]); } } }
    if (!from.has(key(dx0, dy0))) { // the air is blocked: show the way only up to the nearest hatch in its path
      return [{ col: BLUE, faint: 0.6, pts: toHatch(dx0, dy0, ex, ey) }];
    }
    const pts = [[dx0, dy0]]; for (let c = from.get(key(dx0, dy0)); c; c = from.get(key(...c))) pts.push(c);
    return [{ col: BLUE, pts }];
  };
  const toHatch = (sx, sy) => {
    const key = (x, y) => `${x},${y}`, from = new Map([[key(ex, ey), null]]), q = [[ex, ey]];
    while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(x + dx, y + dy); if (MAZE[y + dy]?.[x + dx] && MAZE[y + dy][x + dx] !== '#' && !from.has(k)) { from.set(k, [x, y]); q.push([x + dx, y + dy]); } } }
    const pts = [[sx, sy]]; for (let c = from.get(key(sx, sy)); c; c = from.get(key(...c))) { if (solidAt(...c)) break; pts.push(c); }
    if (pts.length === 1) pts.push([sx + 0.01, sy]);
    return pts;
  };
  S.tick = () => {
    // corner help: while she steers, the dog slides to the middle of the tunnel across its path
    const k = scene.keys, h = (k.left.isDown || k.a.isDown || k.right.isDown || k.d.isDown), v = (k.up.isDown || k.w.isDown || k.down.isDown || k.s.isDown);
    if (!S.above && !ui.busy && (h || v)) {
      const cx = Math.floor(d.x / T) * T + 8, cy = Math.floor((d.y + 5) / T) * T + 3;
      const nx = v && !h ? d.x + Phaser.Math.Clamp(cx - d.x, -1.5, 1.5) : d.x, ny = h && !v ? d.y + Phaser.Math.Clamp(cy - d.y, -1.5, 1.5) : d.y;
      if (nx !== d.x || ny !== d.y) d.body.reset(nx, ny);
    }
    dark.clear();
    const { one, two, three } = S.keys, J = Phaser.Input.Keyboard.JustDown;
    [one, two, three].forEach((k, i) => { if (J(k)) { if (S.above) flip(i); else ui.toast(`Kun ${N()} kan nå lemmene. Skift med <b>Q</b>.`); } });
    if (S.above) return;
    dark.fill(0x060302, 0.985); dark.erase(spotImg, d.x, d.y);
  };
  if (!flag('d9_hole')) scene.time.delayedCall(500, async () => {
    set('hole');
    await ui.talk([
      [null, `${D()} kryber ind. Det er bælgmørkt og lugter af rotte. Men ovenfra, gennem sprækkerne i gulvet, kan <b>du</b> se det hele.`],
      [null, `<b>Q</b> skifter: Oppefra ser du hele labyrinten og kan flytte <b>tre lemme</b> med <b>1, 2 og 3</b>. Hver lem kan spærre ét af to steder. Nede løber ${D()}.`],
      [null, `Snusesynet <b>F</b> viser den friske luft fra kælderen. Stopper den blå strøm, er der en lem i vejen.`],
    ]);
  });
  if (!isDog()) switchTo('dog', true);
}

// ================= 5 · THE CELLAR =================
const BLOCKS = [[7, 9, 'd9_barrel', 'Tung tønde'], [13, 3, 'd9_shelf', 'Væltet reol'], [18, 9, 'd9_tarp', 'Stenbunke under presenning']];
const DIG = [21, 6];
const REDWAY = [[[4, 4], [4, 7], [6, 9], [7, 9]], [[8, 9], [10, 9], [11, 6], [12, 3], [13, 3]], [[14, 3], [16, 4], [15, 7], [17, 9], [18, 9]], [[19, 9], [21, 9], [20, 7], DIG]];
function kaelder() {
  at('d9_hatch_o', 1, 11, 2); obj('d9_up', 1, 11, 'Stige op'); solid(1, 11, true);
  img('d9_strap', px(3), px(1) + 6, 4); obj('d9_strap', 3, 1, 'Læderrem på et søm');
  S.blocks = BLOCKS.map(([x, y, k, label], i) => { const p = at(k, x, y); if (ok(`b${i}`)) p.destroy(); else { solid(x, y, true); obj(`d9_block${i}`, x, y, label, { when: () => !ok(`b${i}`) }); } return p; });
  obj('d9_fox', 12, 11, 'Rævegrav'); img('d9_hole', px(12), px(11), 2);
  at('d9_crate', 16, 2); solid(16, 2, true); obj('d9_kittens', 16, 2, 'Kasse med halm');
  at('d9_cat', 15, 2);
  S.dirt = img('d9_dirt', px(DIG[0]), px(DIG[1]), 2).setVisible(ok('dig')); S.stone = img('d9_stone', px(DIG[0]), px(DIG[1]) - 2, 3).setVisible(flag('d9_dig') && !ok('stone'));
  obj('d9_digspot', ...DIG, 'Grav her', { who: 'dog', when: () => ok('b2') && !ok('helmet') }); obj('d9_stone', ...DIG, 'Tung sten', { who: 'z', when: () => ok('dig') && !ok('helmet') });
  obj('d9_window', 21, 1, 'Kældervindue');
  S.ribbons = () => {
    if (ok('helmet')) return [];
    const k = !ok('b0') ? 0 : !ok('b1') ? 1 : !ok('b2') ? 2 : 3;
    return [
      { col: RED, need: 'sm_lea', faint: 0.85, pts: REDWAY.slice(0, k + 1).flat() },
      ...(ok('b0') ? [{ col: GREEN, faint: 0.7, pts: [[9, 3], [10, 6], [9, 9], [11, 10], [12, 11]] }] : []),
      ...(ok('b1') ? [{ col: VIOLET, faint: 0.7, pts: [[16, 11], [14, 8], [17, 5], [16, 2]] }] : []),
    ];
  };
  if (flag('d9_helmet') && !ok('out')) S.hel = img('d9_helmet', px(DIG[0]), px(DIG[1]), 4);
}
async function helmet() {
  const { scene, d, z } = S;
  // the dog digs; Zille comes over; everything goes grey except the red
  if (!S.sniff) setSniff(true);
  playMusic('none'); scene.playing = false; d.setVelocity(0); sfx('dig'); dirt(12);
  const beat = scene.time.addEvent({ delay: 1050, loop: true, callback: () => sfx('pulse') }), wind = scene.time.addEvent({ delay: 5000, loop: true, startAt: 4600, callback: () => sfx('wind') });
  await wait(scene, 900);
  await ui.talk([[null, `${D()} stopper. Der stikker et stykke papir op af jorden. Et papirbånd, som man sætter om pengesedler.`], [null, '<b>"NÆSTVED POLITI · KOSTERLAGER · 50.000 KR."</b>'], [N(), 'De 400.000 kroner. De har ligget her.'], [null, `Men ${D()} bliver ved med at grave. Langsomt nu.`]]);
  scene.playing = false; sfx('dig'); dirt(8); await wait(scene, 700); sfx('dig'); dirt(6); await wait(scene, 900);
  S.quiet = true; // only the helmet keeps its colour
  const h = S.hel = img('d9_helmet', px(DIG[0]), px(DIG[1]) + 3, 12); h.smell = true; h.setAlpha(0);
  await tween(scene, { targets: h, alpha: 1, y: px(DIG[1]), duration: 2600 });
  await wait(scene, 1200);
  await ui.talk([[null, 'Rødt.'], [null, 'En cykelhjelm. På størrelse med en pige på sytten. Indeni sidder et navnebånd, syet på i hånden: <b>LOTTE K.</b>']]);
  scene.playing = false;
  setFlag('d9_band'); setFlag('d9_helmet'); paws();
  beat.remove(); wind.remove();
  await wait(scene, 700);
  // the colours come back, slowly, with one note
  pianoNote(64);
  if (S.cm) { const c = { v: 1 }; await tween(scene, { targets: c, v: 0, duration: 2600, onUpdate: () => { if (!S.cm) return; S.cm.reset(); S.cm.brightness(1 - 0.28 * c.v); S.cm.grayscale(c.v, true); } }); } else await wait(scene, 1500);
  switchTo('z', true); S.quiet = false;
  h.cameraFilter = 0;
  if (dist(z, d) > 30) z.body.reset(px(DIG[0]) - 14, px(DIG[1]) + 8);
  d.setPosition(z.x + 12, z.y + 4); z.dir = 'right'; z.setFrame(6);
  await wait(scene, 900);
  await ui.talk([
    [null, 'Du sætter dig på jordgulvet. Du har ikke noget at sige.'],
    [null, `${D()} lægger sig ned og lægger hovedet i dit skød.`],
    [null, 'Hun cyklede hjem fra stranden. Hun kom aldrig længere end hertil. Og de ledte aldrig, for nogen skrev: <i>IKKE nord for landevejen.</i>'],
    [null, 'Men der ligger kun en hjelm. Kun en hjelm. Du holder fast i den tanke.'],
    [N(), `Kom, ${D()}. Vi skal ud herfra. Hun har ventet længe nok.`],
  ]);
  happy();
  ui.toast('To nye beviser hænger på din tavle [T]', 5000); playMusic('inside');
  scene.playing = true;
}

// ================= E: talking, examining, sniffing =================
// [what Zille thinks, what the dog thinks]
const TXT = {
  d9_hole: ['Et hul i hækken. Alt for lille til dig. Og til en gås med så stort et ego.', ''],
  d9_goose: ['', 'FJENDEN.'],
  d9_fp: ['Fodspor. De går fra ladedøren, ned over marken og ud til vejen. Friske.', 'Store fødder. Lugter forkert.'],
  d9_boost: ['Et hul højt oppe. Krogen har I allerede.', 'Højt. Meget højt. Nogen burde løfte mig.'],
  d9_rightdoor: ['Låst. Nøglehullet er fyldt med halm og, af en eller anden grund, en fjer.', 'Bag døren: olie, rust og EVENTYR.'],
  d9_lever: ['Håndtaget er slået ned.', 'En pind. I væggen. Den sidder fast. Trist.'],
  d9_plate: ['Et løst bræt med et poteaftryk malet på. Du træder på det. Det giver ikke efter: du holder vist balancen for pænt.', ''],
  d9_rope2: ['Et kort reb. Det hænger helt nede i bidehøjde.', ''],
  d9_bigdoor: ['En tung skydedør. Den bliver trukket op fra den anden side.', 'Døren siger ikke vuf tilbage.'],
  d9_flap: ['En lille lem, lige til en hund. Den er lukket. Et reb går op i loftet og hen til væggen.', 'En dør i MIN størrelse. Endelig.'],
  d9_seesaw: ['En planke over en klods. En vippe! Den ene ende er rød.', 'Jeg kender det her. Det er sådan, man bliver en fugl.'],
  d9_beam: ['En kæmpe bjælke. Den er bundet til traktoren med en kæde. Under den: en lem.', 'VERDENS STØRSTE PIND.'],
  d9_rathole: ['Et hul i væggen. Der trækker koldt fra det.', ''],
  d9_strap: ['Læderremmen. Blank af slid og stadig fedtet af olie.', 'Gammel. Ked af det. Læder.'],
  d9_window: ['Et lille kældervindue. Ud mod sneen.', 'UDENFOR er derinde!'],
  d9_fox: ['En rævegrav. Dybt inde ligger der fire venstresko. Inger har talt om dem.', 'Ræven siger, at skoene er "til låns".'],
  d9_kittens: ['Seks killinger i halmen. Moderen kigger på dig: ikke et ord til nogen.', 'Bittesmå katte. Seks styk. Jeg er nu … bange.'],
  housedoor: ['Ingers dør. Der er en måtte, hvor der står "VELKOMMEN (ikke gåsen)".', 'Derinde er der frikadeller. Jeg VED det.'],
};
const CRATE_Z = ['', 'Tre støvler og et fuglebur.', '', '', '', 'Tolv numre af "Svin & Avl" fra 1987.'];

export async function interact(id, { scene, startLevel }) {
  if (!S) return false;
  if (!S || S.scene !== scene) return false;
  const dog = isDog();
  const say = (t) => ui.say(dog ? `${D()} 🐾` : null, t);
  const text = async () => { const t = TXT[id]?.[dog ? 1 : 0]; if (!t) return false; await say(t); return true; };
  let m;
  if (id === 'd9_zille') { sfx('heart'); pop(S.z.x, S.z.y, '♥', '#ff8aa0'); await say(['Mit menneske. Det bedste.', 'Hun lugter af hjem og kaffe. Guld.', 'Jeg passer på hende. Det er mit job.'][Math.floor(Math.random() * 3)]); return true; }
  if ((m = id.match(/^d9_post(\d)/))) return post(+m[1], dog, say);
  if (id.startsWith('d9_bone')) return bone(id);
  if ((m = id.match(/^d9_bucket(\d)/))) return bucket(+m[1], dog, say);
  if ((m = id.match(/^d9_crate(\d)/))) return crate(+m[1], dog, say);
  if ((m = id.match(/^d9_junk(\d)/))) return junk(+m[1], dog, say);
  if ((m = id.match(/^d9_block(\d)/))) return block(+m[1], dog, say);
  switch (id) {
    case 'inger': await inger(dog, say); return true;
    case 'd9_goose': await say(dog ? TXT.d9_goose[1] : ok('helmet') ? 'Gåsen har din hue på. Den klæder den. Den kigger på dig: "Hvad vil du gøre ved det?" Ingenting. Du gør ingenting.' : 'Gåsen ignorerer dig nu. Det føles næsten værre.'); return true;
    case 'd9_gatebar':
      if (dog) { await say('Bommen er for tung til min mund. Jeg har prøvet. Tre gange.'); return true; }
      set('gate'); sfx('wood'); S.shut(false); S.bar?.remove(); S.bar = null;
      Object.assign(S.goose, { mode: 'calm', home: { x: px(20), y: px(14) }, to: { x: px(20), y: px(14) } });
      await ui.say(null, `Du løfter bommen. Gåsen vender sig om og opdager, at den er blevet snydt af en hund. Det kommer den aldrig over. <b>Godt makkerskab!</b>`);
      ui.toast(`Fløjt ad ${D()} med <b>R</b>`, 4500); return true;
    case 'd9_trailend':
      if (!S.sniff || !flag('d9_sm_hen')) { await say('Der er NOGET ved den dør. Jeg må bruge næsen (F).'); return true; }
      set('trail'); sfx('clue'); await say('HØNS! Derinde! Mindst fem! Og støv. Og gammel, gammel lugt.'); ui.toast('Skift tilbage [Q], og gå ind i laden sammen.', 5000); return true;
    case 'd9_latch': return latch(scene);
    case 'd9_wool':
      if (dog) { S.found.add('wool'); sfx('wuf'); pop(S.d.x, S.d.y, '!'); await say('Her! I hegnet! Det lugter af farven uden navn. Menneske, se!'); ui.toast(`Skift til ${N()} [Q], og se på hegnet.`, 4500); return true; }
      setFlag('d9_wool'); S.woolPic.setVisible(false); sfx('clue');
      await ui.talk([[null, 'En lille dusk <b>grå uld</b> sidder fast i pigtråden, dér hvor fodsporene går over hegnet.'], [N(), 'Grå uld. Ligesom fibrene på trusselsbrevet. Og ved vinduet i Majas kælder.'], [null, 'Du lægger den i en bevispose. Den der stod herude, havde uldhandsker på.']]);
      ui.toast(`Følg sporet videre med ${D()}s næse [Q] [F].`, 5000); return true;
    case 'd9_prints':
      if (!S.sniff) { await say('Her slutter sporet. Jeg må bruge næsen (F).'); return true; }
      if (!flag('d9_wool')) { await say('Sporet går forbi hegnet. Der hænger noget fast dér. Vi må tilbage og se.'); return true; }
      await ui.talk([[`${D()} 🐾`, 'En lugt, jeg ikke kender. Den har en farve uden navn.'], [`${D()} 🐾`, 'Den går hertil. Og så … ingenting. Kun benzin.']]);
      setSniff(false); switchTo('z', true); S.z.body.reset(px(6), px(17)); S.z.dir = 'left';
      await startLevel(); return true;
    // --- the stable
    case 'd9_boost':
      if (dog || ok('hook')) return text();
      if (dist(S.z, S.d) > 44) { await say(`Et hul højt oppe. ${D()} kunne lige være der. Fløjt ad ${D()} med <b>R</b>.`); return true; }
      scene.dogParked = true; scene.dogRoute = null; sfx('wood'); scene.playing = false;
      await tween(scene, { targets: S.d, x: px(7), y: px(2) - 4, duration: 450 }); await tween(scene, { targets: S.d, x: px(8), y: px(3), duration: 350 });
      scene.playing = true; sfx('wuf'); switchTo('dog'); ui.toast(`Find krogen, og skub den ud til ${N()} gennem tremmerne.`, 5000); return true;
    case 'd9_hook': S.mouth = true; sfx('click'); await say('Jeg har en krog i munden. Hvem er en god hund? Det er jeg.'); return true;
    case 'd9_bars':
      if (dog && S.mouth) {
        if (dist(S.z, { x: px(6), y: px(4) }) > 40) { await say('Mit menneske er for langt væk. Hun skal stå ved tremmerne.'); return true; }
        S.mouth = false; S.hook.setVisible(false); set('hook'); sfx('clue'); await ui.say(null, `${D()} skubber krogen ud mellem tremmerne. Du griber den. <b>Jernkrogen er din!</b> Den passer til de gamle låse.`); switchTo('z'); return true;
      }
      await say(dog ? 'Tremmer. Min krop kan ikke. Min SNUDE kan.' : ok('hook') ? 'Tremmer. Nok til en snude.' : 'Tremmer. Inde bag dem ligger en jernkrog på gulvet. For langt væk for din arm.'); return true;
    case 'd9_boxdoor':
      if (dog || !flag('d9_hook')) { await say(dog ? 'Den åbner udefra. Jeg sætter mig pænt og venter. Højlydt.' : 'En lille dør til båsen. Den er hægtet fast med en rusten lås. Der skal en krog til.'); return true; }
      set('box'); sfx('unlock'); S.openBox(); await ui.say(null, `Krogen bider i låsen. Døren springer op, og ${D()} kommer ud som en raket.`); callDog(); return true;
    case 'd9_door1':
      if (dog) { await say('Jeg kan høre høns. Åbn. Åbn. Åbn.'); return true; }
      if (!flag('d9_hook')) { await say('Låst. En gammel lås, der skal åbnes med en krog.'); return true; }
      if (!flag('d9_box')) { await say(`Ikke uden ${D()}. Luk ${D()} ud af båsen først.`); return true; }
      set('door1'); sfx('unlock'); S.openDoor(); await ui.say(null, 'Døren går op. Fjer i luften. To høns stirrer på jer. De tre andre må have gemt sig – <b>brug snusesynet</b>.'); return true;
    case 'd9_pen':
      if (ok('hens')) { await say(dog ? 'Alle mine høns. Jeg er nu leder.' : 'Fem høns. Alle meget stolte.'); return true; }
      if (dog) { await say('Lågen skal holdes af én med hænder.'); return true; }
      if (S.hold) { letGo(); return true; }
      S.hold = true; S.pen(true); sfx('wood'); ui.toast(`Du holder lågen åben. Skift til ${D()} [Q], og driv hønsene herind. Gø med <b>E</b>!`, 6000); return true;
    // --- the machine hall
    case 'd9_lever':
      if (dog || ok('m1')) return text();
      set('m1'); sfx('unlock'); await ui.say(null, `Klonk. Broen låser sig fast, så ${D()} også kan komme over.`); callDog(); return true;
    case 'd9_rope':
      if (dog) { await say('Rebet hænger for højt. Urimeligt.'); return true; }
      if (!flag('d9_m1')) { await say(`Du må hellere få ${D()} med over først.`); return true; }
      S.hold = true; S.flap(true); sfx('wood'); ui.toast(`Du holder rebet, og den lille lem åbner sig. Send ${D()} igennem [Q]!`, 5500); return true;
    case 'd9_rope2':
      if (!dog) return text();
      set('m2'); sfx('wood'); S.flap(true); S.openBig(); await ui.say(null, `${D()} bider sig fast i rebet og trækker af alle kræfter. Skydedøren ruller op! <b>Kom ind, menneske.</b>`); return true;
    case 'd9_pulley':
      if (dog) { await say('En høballe i snor. Den ser tung ud. Og vred.'); return true; }
      await launch(); return true;
    case 'd9_ladder': set('m3'); sfx('wood'); S.dropLadder(); await ui.say(null, `${D()} giver stigen et puf med numsen. Den falder på plads. <b>Nu kan du også komme op på loftet.</b>`); return true;
    case 'd9_hayjump':
      scene.playing = false; scene.playing = false; S.z.setDepth(40); sfx('cluck');
      await tween(scene, { targets: S.z, x: px(26), y: px(3) - 10, duration: 250, ease: 'Quad.out' }); await tween(scene, { targets: S.z, y: px(7) + 10, angle: 360, duration: 600, ease: 'Quad.in' });
      S.z.angle = 0; S.z.body.reset(px(26), px(7) + 10); sfx('wood'); scene.playing = true;
      await ui.say(null, `FLUMP! Dommerhønsene inde ved siden af giver: <b>${[7, 8, 9, 10][Math.floor(Math.random() * 4)]}</b>, <b>${[6, 9, 10][Math.floor(Math.random() * 3)]}</b> og <b>bok</b>.`); return true;
    case 'd9_tractor':
      if (dog) {
        if (ok('tractor') || !partsDone()) { await say('En kæmpe, rød hund, der sover. Jeg respekterer den.'); return true; }
        S.pedal = true; S.d.body.reset(S.trac.x + 10, S.trac.y - 8); sfx('wuf'); await say('Jeg står på pedalen. Jeg er CHAUFFØR.'); switchTo('z'); S.d.setDepth(12); ui.toast('Gå hen til traktoren, og drej håndsvinget.', 4500); return true;
      }
      await tractor(); return true;
    case 'd9_hatch':
      if (dog) { await say('Der er huller under gulvet. Jeg kan høre luften synge.'); return true; }
      if (!ok('bolt')) { await say('Lemmen er låst indefra med en slå. Nogen skal ind nedefra. Nogen lille.'); return true; }
      scene.go({ place: 'sandby', area: 'kaelder', at: 'ladder' }); return true;
    case 'd9_rathole':
      if (!dog) { await say(ok('tractor') ? `Et hul i væggen. Det trækker koldt. ${D()} kan lige være der. Skift med <b>Q</b>.` : TXT[id][0]); return true; }
      if (!ok('tractor')) { await say('Rotter. Jeg kan ikke lade dem vinde. Men ikke nu.'); return true; }
      if (ok('bolt')) { await say('Jeg har været derinde. Jeg er nu konge af rotterne.'); return true; }
      scene.go({ place: 'sandby', area: 'gange', at: 'start' }); return true;
    case 'd9_bolt':
      set('bolt'); sfx('unlock'); await ui.say(null, `${D()} sætter snuden mod slåen og skubber. <b>KLONK!</b> Oppe over dig giver lemmen sig. Du har aldrig været så stolt af nogen.`);
      scene.go({ place: 'sandby', area: 'maskin', at: 'hatch' }); return true;
    // --- the cellar
    case 'd9_up': if (dog) await say('Stiger er ikke bygget til poter.'); else scene.go({ place: 'sandby', area: 'maskin', at: 'hatch' }); return true;
    case 'd9_strap':
      if (dog || flag('d9_strap')) return text();
      set('strap'); await ui.talk([[null, 'En gammel læderrem på et søm. Den ser ud til at komme fra en skuldertaske. Den er stadig mør af olie, som om nogen passede godt på den.'], [null, `Nogen har gået hernede med en taske. Gad vide hvorhen? Lad ${D()} snuse.`]]); return true;
    case 'd9_digspot': return digging(say);
    case 'd9_stone': if (ok('stone')) { await say(`${D()} må grave resten.`); return true; } set('stone'); S.stone.setVisible(false); sfx('wood'); await ui.say(null, `Du vælter stenen væk. Jorden under den er løs. Nogen har gravet her før. <b>${D()}, det er din tur igen.</b>`); return true;
    case 'd9_window':
      if (dog || !ok('helmet') || ok('out')) return text();
      if (dist(S.z, S.d) > 44) { await say(`Vinduet er lige stort nok til ${D()}. Fløjt med <b>R</b>.`); return true; }
      await ui.say(null, `Du løfter ${D()} op. Vinduet knager. Et sidste blik tilbage – og så er ${D()} ude i sneen.`);
      scene.go({ place: 'sandby', area: 'outside', at: 'window' }); return true;
  }
  return text();
}
export async function useEvidence(key, target) { // a find in her hand doesn't get in the way here
  return false;
}

async function inger(dog, say) {
  if (dog) return say('Hun lugter af frikadeller og høns. Jeg kan lide hende.');
  const s = (t) => ui.say(INGER, t, 'inger');
  if (flag('d9_helmet') && !flag('d9_inger2')) {
    setFlag('d9_inger2');
    return ui.talk([
      [null, 'Du viser Inger hjelmen. Hun tager brillerne af. Så på igen.'],
      [INGER, 'Lotte. Hun cyklede forbi her hver sommer. Altid for stærkt, og altid med den røde hjelm.', 'inger'],
      [INGER, 'Hun ringede med klokken ad gåsen. Hver gang. Den har aldrig tilgivet hende.', 'inger'],
      [INGER, 'Den sidste sommer sagde hun noget mærkeligt. At der kom en bil til laden om natten. Jeg troede, det var kærestefolk.', 'inger'],
      [INGER, 'Jeg skulle have sagt det til nogen. Men der kom jo aldrig nogen at sige det til.', 'inger'],
    ]);
  }
  if (solved()) return s('Så fik den lille pige endelig nogen, der ledte. Hils hende, hvis du finder hende. Du finder hende, ikke?');
  if (flag('d9_in') && !flag('d9_helmet')) return s('Fik du set hønsene? De er de eneste, der tør være derinde.');
  if (flag('d9_inger2')) return s('Pas nu på dig selv derude. Og på hunden.');
  if (flag('d9_feather')) return s(`Laden er ikke låst. Men døren binder. Og hold øje med klinken: den falder i. Lad nu ${D()} snuse til fjeren.`);
  await ui.talk([
    [INGER, 'Kom du forbi GÅSEN? Postbuddet har ikke været her siden august!', 'inger'],
    [null, 'Du viser dit politiskilt og spørger til laden.'],
    [INGER, 'Politiet? Nu? Jeg ventede på jer i 2006. Jeg havde lavet kaffe til hele holdet. Men I kom aldrig nord for vejen.', 'inger'],
    [INGER, 'Så stod jeg der med fyrre kopper. Det glemmer man ikke.', 'inger'],
    [INGER, 'Kig du bare derinde. Men mine fem høns er stukket af igen. Finder du dem, så jag dem ind i folden. Her er en fjer, hvis hunden skal have færten.', 'inger'],
  ]);
  set('feather'); sfx('clue');
  ui.toast(`Du fik en fjer. Gå hen til ${D()}, tryk <b>E</b>, og lad ${D()} snuse til den.`, 6000);
}

async function crate(i, dog, say) {
  const k = CRATES[i][2], f = CFLAG[i];
  if (!ok('door1')) return true;
  if (f && ok(f)) { await say(dog ? 'Tom. Den lugter af sejr.' : 'Kassen er tom.'); return true; }
  if (dog) {
    if (!S.sniff) { await say('En kasse. Er der nogen hjemme? Næsen må svare (F).'); return true; }
    if (!k) { await say('Ingenting. Kun støv og skuffelse.'); return true; }
    S.found.add(i); sfx('wuf'); pop(px(CRATES[i][0]), px(CRATES[i][1]), '!'); await say('HØNE! Herunder! Menneske, løft!'); return true;
  }
  if (!S.found.has(i)) { await say(!k ? `${CRATE_Z[i]} Ingen høne.` : `Kassen er tung, og du ved ikke, hvad der er under den. Lad ${D()} snuse først.`); return true; }
  set(f); sfx('wood');
  if (k === 'cat') { at('d9_cat', 22, 3); await ui.talk([[null, 'Du løfter kassen. Det er ikke en høne. Det er <b>en kat</b>. Den er dybt fornærmet og har en fjer i mundvigen.'], [`${D()} 🐾`, 'Det … var en anden slags høne.']]); } else { addHen(CRATES[i][0], CRATES[i][1] === 2 ? 3 : 10); sfx('cluck'); await ui.say(null, 'BOOOOK! Ud vælter en høne, der troede, den var usynlig.'); }
  return true;
}

async function junk(i, dog, say) {
  const p = JUNK[i][2];
  const name = p === 2 ? 'kisten' : 'bunken';
  if (p == null || flag(`d9_t${p}`) || ok('tractor')) { await say(dog ? 'Kedelig rust. Ikke den gode slags.' : ['', 'En cykel uden hjul. Og et hjul uden cykel.', '', 'Reservedele til noget, der ikke findes mere.', 'Fjorten tomme malerbøtter. Alle grønne.', 'En rusten plæneklipper. Den knurrer, når man rører den.'][i] || `Der er ikke mere i ${name}.`); return true; }
  if (dog) {
    if (!flag('d9_sm_oil') || !S.sniff) { await say(`En ${p === 2 ? 'kiste' : 'bunke'}. Jeg må bruge næsen (F) for at vide mere.`); return true; }
    S.found.add(`j${i}`); sfx('wuf'); pop(px(JUNK[i][0]), px(JUNK[i][1]), '!'); await say('OLIE! Samme olie! Herinde! Men den er for tung til mine poter.'); return true;
  }
  if (!S.found.has(`j${i}`)) { await say(p === 2 ? `En tung kiste, låst af rust. Du bryder den kun op, hvis ${D()} siger, det er umagen værd.` : `En kæmpe bunke skrammel. Du gider ikke rode i dem alle. ${D()} kan snuse sig frem.`); return true; }
  set(`t${p}`); sfx('clue'); await ui.say(null, `Du ${p === 2 ? 'bryder kisten op' : 'graver dig ned'} og finder <b>${PART[p]}</b>! (${parts()} af 3)`);
  if (partsDone()) ui.toast('Alle tre dele er fundet. Gå tilbage til traktoren.', 4500);
  return true;
}

async function block(i, dog, say) {
  if (dog) {
    if (!flag('d9_sm_lea') || !S.sniff) { await say('Noget stort i vejen. Jeg må bruge næsen (F).'); return true; }
    S.found.add(`b${i}`); sfx('wuf'); await say(['Sporet går LIGE igennem her. Menneske! Flyt tønden!', 'Her igen! Bag reolen! Skub!', 'Læderet går under presenningen. Tættere nu.'][i]); return true;
  }
  if (!S.found.has(`b${i}`)) { await say(`${BLOCKS[i][3]}. Du kan flytte det, men er det den rigtige vej? ${D()}s næse ved det.`); return true; }
  set(`b${i}`); sfx('slam'); S.blocks[i].destroy(); solid(BLOCKS[i][0], BLOCKS[i][1], false);
  await ui.say(null, ['Du vælter tønden til side. Den ruller ud i mørket og rammer noget, der siger "miav".', 'Du sætter skulderen mod reolen. Syltetøj fra 1998 smadrer mod gulvet. Den grønne slags, der engang var rød.', 'Sten for sten. Det sveder du over. Men bag den er der et rum, ingen har været i længe.'][i]); return true;
}

async function digging(say) {
  if (!S.sniff || !flag('d9_sm_lea')) { await say('Jorden er blød her. Jeg må bruge næsen (F).'); return true; }
  if (!ok('dig')) {
    sfx('dig'); dirt(12); pop(S.d.x, S.d.y, 'grav!');
    if ((S.digs = (S.digs || 0) + 1) < 3) return true;
    set('dig'); S.dirt.setVisible(true); S.stone.setVisible(true);
    await say('Grav, grav, grav … AV. En sten. For stor. Menneske?'); ui.toast(`Skift til ${N()} [Q], og løft stenen.`, 4500); return true;
  }
  if (!ok('stone')) { await say('Stenen er for tung. Menneske!'); return true; }
  await helmet(); return true;
}

async function latch(scene) {
  sfx('unlock'); S.dogOnly = false; setFlag('d9_out');
  S.z.setVisible(true); switchTo('z', true); S.z.body.reset(px(14), px(6) + 4); S.z.dir = 'down'; S.d.setPosition(px(13), px(7)); scene.dogParked = false;
  sfx('heart');
  await ui.talk([
    [null, `${D()} stiller sig på bagbenene og puffer klinken op med snuden. Døren glider op. Du vælter ud i sneen, og ${D()} vælter ind i dig.`],
    [N(), 'Dygtig hund. Dygtig, dygtig, DYGTIG hund.'],
    [null, 'Så ser du klinken. Den er tung, og den kan godt falde i af sig selv. Hvis det blæser.'],
    [null, 'Men det blæser ikke. Og der er <b>fodspor</b> i sneen foran døren. De var her ikke, da du gik ind.'],
    [null, 'Ovre ved sit hus står Inger i døren og kigger på jer. Hun har set hjelmen i din hånd.'],
  ]);
  paws();
  ui.toast(`Skift til ${D()} [Q], brug snusesynet [F], og følg fodsporene.`, 6000);
  return true;
}

async function post(i, dog, say) {
  const k = `d9_post${i}`;
  if (!dog) { await ui.say(null, flag(k) ? `En pæl. Den tilhører nu ${D()}. Juridisk set.` : 'En pæl. Bare en pæl. For dig.'); return true; }
  if (flag(k)) { await say('Min.'); return true; }
  setFlag(k); const n = [0, 1, 2, 3, 4, 5].filter((x) => flag(`d9_post${x}`)).length; sfx('click');
  pop(S.d.x, S.d.y, `${n}/6`);
  await say(n === 6 ? 'Seks ud af seks. Hele gården er min. Gåsen må betale husleje.' : ['Min.', 'Også min.', 'Denne her? Min.', 'Min min min.', 'Næsten alt er mit nu.'][n - 1]); return true;
}
async function bone(id) {
  setFlag(id); sfx('dig'); dirt(8, S.area === 'outside' ? [0xf4f8fd, 0xcdd7e4, 0x8d8577] : undefined); const n = [0, 1, 2, 3, 4].filter((x) => flag(`d9_bone${x}`)).length;
  pop(S.d.x, S.d.y, `🦴 ${n}/5`); sfx('heart');
  if (n < 5) { await ui.say(`${D()} 🐾`, ['ET KØDBEN. Den bedste dag i mit liv.', 'ENDNU et kødben. Den NYE bedste dag i mit liv.', 'Tre! Hvem graver dog så mange gode ting ned?', 'Fire. Jeg græder ikke. Det er sneen.'][n - 1]); return true; }
  setFlag('d9_hat'); sfx('solved');
  await ui.say(null, `Alle fem kødben! Under det sidste ligger <b>en lillebitte stråhat</b>. Den passer perfekt. ${D()} tager den aldrig af igen.`); return true;
}
const TUNE = [2, 2, 2, 2, 2, 2, 2, 4, 0, 1, 2]; // E E E, E E E, E G C D E
async function bucket(i, dog, say) {
  if (dog) { await say(i === 0 ? 'HATTEN! Jeg vil have hatten på.' : 'Endnu en hat. Til en anden dag.'); return true; }
  note(BUCKETS[i] + 12); pop(px(2 + i), px(6), '♪');
  S.tune = [...(S.tune || []), i].slice(-TUNE.length);
  if (S.tune.join() === TUNE.join() && !flag('d9_tune')) { setFlag('d9_tune'); sfx('cheer'); await ui.say(null, `Jingle Bells på mælkespande! ${D()} hyler andenstemmen. Et sted klapper en høne.`); } else if (!S.tuneHint) { S.tuneHint = true; ui.toast('Fem spande, fem toner … mon man kan spille en julesang?', 4500); }
  return true;
}

// ================= solved =================
export async function level() { return true; }

export const CLUE = {
  day: 9,
  title: 'Laden i Sandby',
  text: 'Under den gamle lade nord for landevejen lå Lottes røde cykelhjelm, gravet ned sammen med et pengebånd fra Næstved Politis kosterlager. De forsvundne 400.000 kr. har ligget her – dér, hvor ordren i 2006 sagde, at ingen måtte lede. Da vi kom ud, var der friske fodspor i sneen og grå uld i hegnet, som fibrene fra trusselsbrevet. Sporet endte ved hjulspor på vejen.',
};

export async function afterSolve() {
  await ui.talk([
    [null, 'Ved landevejen ender fodsporene. Her har en bil holdt. Længe: sneen er smeltet under den.'],
    [null, 'Nogen stod herude, mens du var derinde. Og kørte, før du kom ud.'],
    [null, '📱 Du ringer til Krogh.'],
    [BOSS, 'En hjelm. Og et pengebånd fra politiets eget kosterlager. … Giv mig et øjeblik.', 'birgitte'],
    [BOSS, `Hør her, ${N()}. Kun én slags mennesker kunne tage de penge. Folk med nøgle til politiets pengeskab.`, 'birgitte'],
    [N(), 'Rask?'],
    [BOSS, 'Det er hans navn på ordren. Men jeg vil have beviser, før jeg vækker en pensioneret politichef. Teknikerne kører ned til laden nu.', 'birgitte'],
    [N(), 'Og der sad grå uld i hegnet. Som på trusselsbrevet.'],
    [BOSS, 'Så var det den samme person. Ulden kommer til teknikerne. Og fodsporene? Det siger du ikke til nogen. Ikke til NOGEN. Er ' + D() + ' okay?', 'birgitte'],
    [null, `${D()} sidder og stirrer ud ad vejen. ${D()} knurrer ikke. ${D()} husker.`],
  ]);
}

export async function afterBag() {
  await ui.talk([
    [null, 'Inger kommer ud med to kopper kaffe. Den ene har stået klar siden 2006, siger hun. Den anden er varm.'],
    [null, 'Dernede bag markerne kan du høre havet. Sandby Strand. P-pladsen, hvor Maja mødtes med Torben i mørket.'],
    [null, `I morgen. I aften skal en vis hund have alle godbidderne i køleskabet.`],
  ]);
}
