// Royal Arena: tonight's sold-out concert (every evening, whatever the day).
// Outside: a long queue behind red ropes and two bouncers at the door. Show your police ID and they let you skip it.
// Inside the hall: thousands of fans dancing on the beat, the band BLÅ TIME (singer Asta) on stage – tonight is their
// sold-out extra concert, the same band (and crew) as on Tuesday 1 Dec when Maja's laptop vanished –
// light beams, a giant LED screen, confetti. The camera zooms out in the hall (places.js: zoom).
// The stands on both sides: seated fans, stairs up from the floor and a walkway along the top.
// Side quest (any evening): Freja has lost her friend Nanna in the crowd – find her among the look-alikes.
// Reward: a red wristband → the pit guard opens the gate → front row, and Asta from Blå Time makes a heart at you.
// (Day 6's own quest with the pit guard – the water and his memory of Sofie – lives in content/day6.js.)
// Place.js calls setup() when an area is built and interact() for anything the day's script doesn't handle.
import Phaser from 'phaser';
import { TS, TILE, crowdTextures, ledTextures, makeFan, PEOPLE, FAN_COUNT } from './art.js';
import { ui } from './ui.js';
import { state, flag, setFlag } from './state.js';
import { sfx } from './audio.js';
import { idCardHtml } from './menu.js';

// ✏️ the band and its singer. Songs (from Tuesday's setlist in day6.js): "Nordlys", "Kolde hænder", "Vinterbyen", "Hjem igen"
export const BAND = 'Blå Time';
export const STAR = 'Asta fra Blå Time';
const BEAT = 500; // ms – the concert track in audio.js runs at 120 bpm
const COLORS = [0xff4fa3, 0xffb347, 0x4fd9ff, 0xb36bff, 0xffffff, 0x7dff9a];
const N = () => state.name || 'kriminalassistent';
const DOR = 'Dørmand';
const DOR2 = 'Dørmand (den anden)';

// ---------- what people say (✏️ edit freely) ----------
const QUEUE_LINES = [
  'Jeg har stået her siden kl. 15. Jeg kan ikke mærke mine tæer længere.',
  'Hvis de åbner med "Nordlys", så græder jeg. Det siger jeg bare.',
  'Min kæreste sagde, det var dumt at komme fire timer før. Han står bagerst nu.',
  'Jeg var her også tirsdag. Og nu ekstrakoncerten. Ja, jeg ved det godt.',
  'Har du en ekstra billet? Nej? Okay. Jeg spørger bare alle.',
  'Jeg har lavet mit eget skilt. Der står "BLÅ TIME ❤ KBH". Glimmeret drysser af i regnen.',
  'Man siger, hun har lært at sige "tak" på dansk. Jeg dør, hvis hun siger det.',
  'Det er min mors billet. Min mor er 61. Hun står derhenne og hopper.',
  'Køen har ikke rykket sig i et kvarter. Jeg tror, jeg er blevet ældre.',
  'Jeg skal bare lige … nej, jeg holder pladsen. Jeg tisser senere.',
  'Har du set merchen? En hættetrøje til 650 kr. Jeg købte to.',
  'Tirsdag aflyste de "Kolde hænder", fordi de løb tør for tid. Asta har lovet, at de spiller den i aften.',
  'Jeg har en powerbank, en regnfrakke og tre müslibarer. Jeg er klar til alt.',
  'Shh! Kan du høre lydprøven? Det er "Vinterbyen"!',
];
const SKIPPED_LINES = [
  'Hey! Hun sprang over! … Nå, politi. Undskyld. God koncert.',
  'Jeg har altså også et skilt. Fra spejderne. Det virker ikke.',
  'Er der sket noget derinde? Bliver koncerten aflyst? Sig, den ikke bliver aflyst!',
];
const FAN_LINES = [
  '(råber) DET HER ER DET BEDSTE ØJEBLIK I MIT LIV!',
  '(råber) Hun kiggede på mig! Hun kiggede direkte på mig! … tror jeg.',
  '(hopper) Kan du ikke danse? Du står helt stille! Kom nu!',
  '(råber) Jeg har mistet min veninde. Hun har en lyserød paryk. Alle har lyserød paryk.',
  '(synger) "…OG VI GÅR HJEM IGEN, GENNEM VINTERBYEEEN!"',
  '(råber) Bassen! Mærk bassen! Jeg kan mærke den i knæene!',
  '(råber) Jeg har filmet hele koncerten. Min telefon er på 3 %.',
  '(til dig) Er du fra politiet? Skal du anholde nogen? Tag mig! Jeg har danset for vildt!',
  '(råber) De spillede "Kolde hænder"! Den, de aflyste tirsdag! Jeg har ventet hele ugen!',
  '(råber) Jeg har billet til i morgen også! … Nej, vent. Det er sidste aften. NEJ!',
  '(griner) Jeg sneg mig ind fra tribunen. Sig det ikke til nogen.',
  '(råber) Hvem står bag lydpulten? Han er en gud.',
];

// ---------- setup per area ----------
export function setup(scene) {
  if (scene.placeId !== 'arena') return;
  crowdTextures(scene);
  if (scene.areaId === 'outside') setupQueue(scene);
  if (scene.area.concert) setupHall(scene);
}

// ----- outside: the queue and the bouncers -----
function setupQueue(scene) {
  const front = [];
  for (let x = 14; x <= 27; x++) {
    const i = x - 14;
    const n = scene.addNpc(`fan${(i * 5) % FAN_COUNT}`, x, 3, 'left', `queue_${i}`, 'Koncertgæst');
    front.push(n);
  }
  // now and then someone in the queue looks around, stamps their feet or checks their phone
  scene.time.addEvent({
    delay: 700, loop: true, callback: () => {
      if (ui.busy) return;
      const n = front[Math.floor(Math.random() * front.length)];
      const dir = ['left', 'left', 'down', 'up', 'right'][Math.floor(Math.random() * 5)];
      n.baseDir = dir; n.setFrame(['down', 'left', 'right', 'up'].indexOf(dir) * 3);
    },
  });
  scene.addNpc('dormand', 12, 3, 'down', 'bouncer', DOR);
  scene.addNpc('dormand2', 13, 3, 'down', 'bouncer2', DOR2);
  if (flag('arena_badge')) scene.npcPlace('bouncer', 11, 3, 'right');
}

// ----- inside the hall -----
function setupHall(scene) {
  const W = scene.mapW * TS, H = scene.mapH * TS;
  scene.gateOpen = flag('arena_wristband'); scene.starHold = false; scene.nannaIt = null; // (the scene object is reused between areas)
  const glowAt = (tx, ty, s, a, tint) => scene.addGlow(tx * TS, ty * TS, s, a, tint);

  // the LED screen behind the stage (above the darkness, so it shines)
  const lw = 22 * TS, lh = 2 * TS, frames = ledTextures(scene, lw, lh);
  const led = scene.add.image(11 * TS, 3 * TS, 'led0').setOrigin(0).setDepth(22);
  glowAt(22, 4.2, 6, 0.25, 0xff4fa3);

  // the band and the singer (above the darkness: the stage is lit)
  const perf = (key, tx, ty, frame = 0) => scene.add.sprite(tx * TS, ty * TS, key, frame).setDepth(20.5);
  const drummer = perf('drums', 22, 5.25);
  scene.add.image(22 * TS, 6.55 * TS, 'drumkit').setDepth(20.6);
  const keysP = perf('keys', 27, 5.9);
  scene.add.image(27 * TS, 6.55 * TS, 'keyboard').setDepth(20.6);
  const guitar = perf('guitar', 13.5, 7.6);
  const bass = perf('bass', 30.5, 7.6);
  scene.add.image(22 * TS, 9.1 * TS, 'mic').setDepth(20.4);
  const star = perf('asta', 22, 8.5).setDepth(20.7).setScale(1.3); // the star of the show: a little bigger
  const spots = [guitar, bass, drummer, keysP].map((p) => scene.addGlow(p.x, p.y + 6, 0.8, 0.18, 0xfff0d0));
  const starSpot = scene.addGlow(star.x, star.y + 8, 1.3, 0.28, 0xffe0f0);

  scene.tweens.add({ targets: guitar, y: guitar.y - 2, duration: BEAT / 2, yoyo: true, repeat: -1, ease: 'Quad.out' });
  scene.tweens.add({ targets: bass, angle: { from: -6, to: 6 }, duration: BEAT, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  scene.tweens.add({ targets: drummer, angle: { from: -5, to: 5 }, duration: BEAT / 4, yoyo: true, repeat: -1 });
  scene.tweens.add({ targets: keysP, y: keysP.y - 1, duration: BEAT / 2, yoyo: true, repeat: -1 });
  scene.tweens.add({ targets: star, angle: { from: -5, to: 5 }, duration: BEAT, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

  // the singer walks around the stage
  const moveStar = () => {
    const tx = 12 + Math.random() * 20, ty = 7.6 + Math.random() * 1.6;
    const dir = tx * TS < star.x ? 'left' : 'right';
    star.anims.play(`asta-${dir}`, true);
    scene.tweens.add({
      targets: star, x: tx * TS, y: ty * TS, duration: 1400, ease: 'Sine.inOut',
      onComplete: () => { star.anims.stop(); star.setFrame(0); },
    });
  };

  // light beams from the rig above the stage
  const beams = [12, 16, 20, 24, 28, 32].map((tx, i) => {
    const b = scene.add.image(tx * TS, 5 * TS - 4, 'beam').setOrigin(0.5, 0).setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.3).setDepth(21).setTint(COLORS[i % COLORS.length]);
    b.rotation = i % 2 ? 0.45 : -0.45;
    scene.tweens.add({ targets: b, rotation: i % 2 ? -0.45 : 0.45, duration: 2000 + i * 330, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    return b;
  });
  // haze drifting over the front rows
  for (let i = 0; i < 5; i++) {
    const s = glowAt(12 + i * 5, 11.5, 3.2, 0.12, 0xb36bff);
    scene.tweens.add({ targets: s, x: s.x + 30, alpha: 0.2, duration: 3000 + i * 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  // ---- the stands: a fan on (almost) every seat, as big as the people on the floor ----
  const dancers = [];
  scene.area.rows.forEach((row, ty) => [...row].forEach((ch, tx) => {
    if (ch !== 'Z' || Math.random() < 0.12) return;
    const left = tx < 22;
    const s = scene.add.sprite(tx * TS + 8, ty * TS + 7, `fan${Math.floor(Math.random() * FAN_COUNT)}`, 9);
    s.setDepth(10 + s.y / 1000);
    const r = Math.random();
    if (r < 0.45) { s.kind = 'chat'; s.setFrame(left ? 6 : 3); } // watching from the side
    else if (r < 0.75) { s.kind = 'arms'; s.setFrame(12); } // standing up, arms in the air
    else s.kind = 'jump'; // facing the stage
    if (s.kind !== 'chat' || Math.random() < 0.4) scene.tweens.add({ targets: s, y: s.y - (s.kind === 'chat' ? 1 : 2), duration: BEAT / 2, yoyo: true, repeat: -1, ease: 'Quad.out', delay: Math.random() * 80 });
    dancers.push(s);
    // some hold their phone up: a little light above them
    if (Math.random() < 0.18) {
      const p = scene.add.image(s.x + (left ? 4 : -4), s.y - 8, 'pixel').setDepth(22).setAlpha(0.2).setTint(0xffffff).setScale(1.5);
      scene.tweens.add({ targets: p, alpha: 0.95, duration: 300 + Math.random() * 700, yoyo: true, repeat: -1, repeatDelay: Math.random() * 3000 });
    }
  }));

  // ---- the crowd: dancers everywhere on the floor ----
  const free = (x, y) => {
    if (x >= 19 && x <= 24 && y >= 18 && y <= 22) return false; // the sound desk and its engineer
    if (x >= 33 && y <= 14) return false; // the pit guard by the gate
    if (x >= 19 && x <= 24 && y >= 23) return false; // a path in from the doors
    if (x <= 11 && y >= 22) return false; // Freja (and Nanna, once found) by the back
    if (taken.has(`${x},${y}`)) return false; // Nanna and the look-alikes
    return true;
  };
  const rand = (a, b) => a + Math.random() * (b - a);
  const taken = new Set();
  // keep the floor clear around anyone standing there (e.g. Sofie on day 6)
  for (const n of scene.npcs.getChildren()) { const nx = Math.floor(n.x / TS), ny = Math.floor(n.y / TS); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) taken.add(`${nx + dx},${ny + dy}`); }
  const lost = setupLostFriend(scene, dancers, taken);
  for (let y = 13; y <= 24; y++) {
    const density = 0.78 - (y - 13) * 0.045;
    for (let x = 7; x <= 36; x++) {
      if (!free(x, y) || Math.random() > density) continue;
      const key = `fan${Math.floor(Math.random() * FAN_COUNT)}`;
      const s = scene.add.sprite(x * TS + 8 + rand(-3, 3), y * TS + 8 + rand(-3, 3), key, 9);
      s.setDepth(10 + s.y / 1000);
      const kind = ['jump', 'jump', 'arms', 'shake', 'sway', 'chat'][Math.floor(Math.random() * 6)];
      s.kind = kind;
      const delay = Math.random() * 80;
      if (kind === 'jump') scene.tweens.add({ targets: s, y: s.y - rand(2, 4), duration: BEAT / 2, yoyo: true, repeat: -1, ease: 'Quad.out', delay });
      if (kind === 'arms') { s.setFrame(12); scene.tweens.add({ targets: s, y: s.y - 2, duration: BEAT / 2, yoyo: true, repeat: -1, ease: 'Quad.out', delay }); }
      if (kind === 'shake') scene.tweens.add({ targets: s, angle: { from: -9, to: 9 }, duration: BEAT / 2, yoyo: true, repeat: -1, delay });
      if (kind === 'sway') scene.tweens.add({ targets: s, x: s.x + 2, angle: { from: -4, to: 4 }, duration: BEAT, yoyo: true, repeat: -1, ease: 'Sine.inOut', delay });
      if (kind === 'chat') { s.setFrame(Math.random() < 0.5 ? 3 : 6); scene.tweens.add({ targets: s, y: s.y - 1, duration: BEAT, yoyo: true, repeat: -1, delay }); }
      dancers.push(s);
    }
  }
  dancers.push(...lost);
  scene.dancers = dancers; // day 6: hiding in the crowd while you tail Sofie
  // a handful of them you can talk to
  const talkers = Phaser.Utils.Array.Shuffle(dancers.filter((d) => d.y > 15 * TS)).slice(0, 12);
  talkers.forEach((d, i) => scene.interactables.push({ id: `fan_${i}`, x: d.x, y: d.y, label: 'Koncertgæst' }));

  // the gate into the pit opens for a red wristband
  if (flag('arena_wristband')) openGate(scene);

  // the people who work here
  scene.addNpc('lydmand', 22, 21, 'up', 'lydmand', 'Rune (lydmand)');
  scene.addNpc('pitvagt', 35, 12, 'left', 'pitvagt', 'Vagt ved graven');
  scene.addNpc('bartender', 5, 25, 'down', 'bartender', 'Bartender');

  // ---- strobe + confetti for the big moments ----
  const strobe = scene.add.rectangle(0, 0, W, H, 0xffffff, 0).setOrigin(0).setDepth(23);
  const confetti = scene.add.particles(0, 0, 'pixel', {
    emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(9 * TS, 4 * TS, 26 * TS, 10) },
    speedX: { min: -40, max: 40 }, speedY: { min: 30, max: 110 }, gravityY: 18, lifespan: { min: 4000, max: 7000 },
    scale: { min: 1.5, max: 2.5 }, rotate: { min: 0, max: 360 }, alpha: { start: 1, end: 0.6 },
    tint: COLORS, emitting: false,
  }).setDepth(22);
  const drop = () => {
    sfx('cheer');
    confetti.explode(220);
    scene.tweens.add({ targets: strobe, alpha: 0.22, duration: 60, yoyo: true, repeat: 5 });
    for (const d of dancers) if (d.kind !== 'chat') d.setFrame(Math.random() < 0.7 ? 12 : 13);
    scene.time.delayedCall(BEAT * 6, () => { for (const d of dancers) if (d.kind !== 'arms' && d.kind !== 'chat') d.setFrame(9); });
  };

  // ---- everything moves on the beat ----
  let beat = 0;
  scene.time.addEvent({
    delay: BEAT, loop: true, callback: () => {
      beat++;
      // arms go up and down
      for (const d of dancers) if (d.kind === 'arms') d.setFrame(beat % 2 ? 12 : 13);
      if (beat % 2 === 0) beams.forEach((b, i) => b.setTint(COLORS[(i + beat / 2) % COLORS.length]));
      if (beat % 4 === 0) { led.setTexture(`led${(beat / 4) % frames}`); scene.tweens.add({ targets: led, alpha: { from: 0.4, to: 1 }, duration: 200 }); }
      if (beat % 6 === 3 && !scene.starHold) moveStar();
      if (beat % 32 === 16) drop();
    },
  });
  scene.time.delayedCall(2200, drop); // a cheer as she walks in

  // in the pit (with a red wristband): Asta comes over and makes a heart with her hands
  let pitDone = false;
  const pitMoment = () => {
    pitDone = true; scene.starHold = true;
    scene.tweens.killTweensOf(star); star.angle = 0;
    star.anims.play(scene.player.x < star.x ? 'asta-left' : 'asta-right', true);
    scene.tweens.add({
      targets: star, x: scene.player.x, y: 9.3 * TS, duration: 1300, ease: 'Sine.inOut',
      onComplete: () => {
        star.anims.stop(); star.setFrame(0); sfx('cheer'); sfx('heart');
        led.setTexture('led3');
        for (let i = 0; i < 6; i++) {
          const h = scene.add.image(star.x + rand(-8, 8), star.y - 10, 'heart').setDepth(24).setScale(1.5);
          scene.tweens.add({ targets: h, y: h.y - 30 - i * 4, alpha: 0, duration: 1600, delay: i * 180, onComplete: () => h.destroy() });
        }
        ui.toast(`💖 ${STAR} kigger direkte på dig, smiler og laver et hjerte med hænderne!`, 5500);
        scene.time.delayedCall(4000, () => { scene.starHold = false; scene.tweens.add({ targets: star, angle: { from: -5, to: 5 }, duration: BEAT, yoyo: true, repeat: -1, ease: 'Sine.inOut' }); });
      },
    });
  };

  // the spotlights follow the performers
  const follow = () => {
    if (!pitDone && scene.player && !ui.busy && Math.floor((scene.player.y + 5) / TS) === 11 && scene.player.x < 32 * TS) pitMoment(); // a few steps into the pit
    starSpot.setPosition(star.x, star.y + 8);
    spots.forEach((s, i) => { const p = [guitar, bass, drummer, keysP][i]; s.setPosition(p.x, p.y + 6); });
  };
  scene.events.on('update', follow);
  scene.events.once('shutdown', () => scene.events.off('update', follow));

  hallCamera(scene);
}

// ---------- the hall camera ----------
// You walk in fully zoomed out (the whole hall). As soon as you move, it zooms in to normal.
// Standing still, press Z (or the button) to zoom out again; moving zooms back in.
const ZOOM_IN = 3; // ✏️ normal zoom, like everywhere else
function hallCamera(scene) {
  const cam = scene.cameras.main, OUT = scene.area.zoom || 1.15;
  const W = scene.mapW * TS, H = scene.mapH * TS;
  // keep the hall centred when it's smaller than the screen, and inside the walls when it's bigger
  const fit = () => {
    const z = cam.zoom, vw = cam.width / z, vh = cam.height / z;
    cam.setBounds(Math.min(0, (W - vw) / 2), Math.min(0, (H - vh) / 2), Math.max(W, vw), Math.max(H, vh));
  };
  let zoomedOut = true;
  cam.setZoom(OUT); fit();
  const go = (z) => cam.zoomTo(z, 650, 'Sine.easeInOut', true, () => fit());
  const zoomOut = () => { if (zoomedOut || ui.busy) return; zoomedOut = true; go(OUT); btn.classList.add('on'); };
  const zoomIn = () => { if (!zoomedOut) return; zoomedOut = false; go(ZOOM_IN); btn.classList.remove('on'); };

  const btn = document.createElement('button');
  btn.className = 'zoom-btn on'; btn.innerHTML = '🔍 Overblik <b>[Z]</b>'; btn.title = 'Se hele salen (når du står stille)';
  btn.onclick = (e) => { e.currentTarget.blur(); if (!moving()) zoomOut(); };
  document.getElementById('ui').append(btn);
  const keyZ = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z, false);
  const moving = () => scene.player && scene.player.body.velocity.lengthSq() > 4;
  const tick = () => {
    if (!scene.player) return;
    if (moving()) zoomIn();
    else if (Phaser.Input.Keyboard.JustDown(keyZ)) zoomOut();
  };
  scene.events.on('update', tick);
  scene.events.once('shutdown', () => { scene.events.off('update', tick); btn.remove(); });
}

// ---------- the lost friend: Freja is looking for Nanna ----------
// ✏️ Nanna: pink wig, yellow jacket, white trousers, and always arms in the air. Each look-alike gets ONE thing wrong.
const NANNA_PAL = { ...PEOPLE.nanna };
const DECOYS = [
  { name: 'Mathilde', pal: { ...PEOPLE.nanna, bottom: '#2a2a35' }, kind: 'arms', wrong: 'Hun har mørke bukser på. Nanna har hvide.' },
  { name: 'Sara', pal: { ...PEOPLE.nanna }, kind: 'jump', wrong: 'Hun hopper med armene nede. Nanna har dem altid i vejret.' },
  { name: 'Ella', pal: { ...PEOPLE.nanna, top: '#5fa3c9', topDark: '#4a84a8' }, kind: 'arms', wrong: 'Hun har en blå jakke. Nanna har en gul.' },
  { name: 'Ronja', pal: { ...PEOPLE.nanna, hair: '#f0da8c' }, kind: 'arms', wrong: 'Hendes paryk er gul, ikke lyserød.' },
];
// spots in the crowd where Nanna and the look-alikes can stand (a new mix every visit)
const SPOTS = [[9, 14], [14, 15], [30, 14], [35, 16], [11, 18], [17, 17], [27, 18], [33, 19], [8, 20], [15, 21], [26, 21], [34, 22], [12, 16], [29, 16]];

function setupLostFriend(scene, dancers, taken) {
  makeFan(scene, 'nanna_fan', NANNA_PAL);
  DECOYS.forEach((d, i) => makeFan(scene, `decoy${i}`, d.pal));
  const out = [];
  scene.addNpc('freja', 9, 24, 'up', 'freja', 'Freja');
  if (flag('arena_nanna')) scene.addNpc('nanna', 10, 24, 'left', 'nanna', 'Nanna'); // found: she stays with Freja
  const spots = Phaser.Utils.Array.Shuffle(SPOTS.slice());
  const put = (key, kind, id, label) => {
    const [tx, ty] = spots.pop();
    taken.add(`${tx},${ty}`);
    const sp = scene.add.sprite(tx * TS + 8, ty * TS + 8, key, kind === 'arms' ? 12 : 9);
    sp.kind = kind; sp.setDepth(10 + sp.y / 1000);
    scene.tweens.add({ targets: sp, y: sp.y - 3, duration: BEAT / 2, yoyo: true, repeat: -1, ease: 'Quad.out' });
    const it = { id, x: sp.x, y: sp.y, label, sprite: sp };
    scene.interactables.push(it);
    out.push(sp);
    return it;
  };
  if (!flag('arena_nanna')) scene.nannaIt = put('nanna_fan', 'arms', 'nanna_crowd', 'Koncertgæst');
  DECOYS.forEach((d, i) => put(`decoy${i}`, d.kind, `decoy_${i}`, 'Koncertgæst'));
  return out;
}

// the gate in the barrier (into the pit in front of the stage)
function openGate(scene) {
  const t = scene.layer.putTileAt(TILE.GATE_OPEN, 34, 12);
  t.setCollision(false, false, false, false);
}

// ---------- talking ----------
let qi = 0, fi = 0;
export async function interact(id, scene) {
  if (scene.placeId !== 'arena') return false;

  if (id === 'bouncer' || id === 'bouncer2') {
    if (flag('arena_badge')) {
      await ui.say(id === 'bouncer' ? DOR : DOR2, ['God fornøjelse derinde, betjent.', 'Sig til, hvis nogen laver ballade.', 'Hun går på om lidt. Eller nu. Hør!'][Math.floor(Math.random() * 3)], id === 'bouncer' ? 'dormand' : 'dormand2');
      return true;
    }
    await ui.talk([
      [DOR, 'Hov hov hov. Køen starter derhenne, ved lygtepælen.', 'dormand'],
      [DOR2, 'Og den slutter et sted nede ved metroen. Regn med 40 minutter.', 'dormand2'],
    ]);
    const c = await ui.choose(DOR, 'Billet?', ['Vis dit politiskilt', 'Stil dig bagerst i køen'], 'dormand');
    if (c === 1) {
      await ui.say(null, 'Du kigger ned ad køen. Den er lang. Rigtig lang. Og du har en sag at opklare.');
      return true;
    }
    await ui.message('Du viser dit politiskilt', `<div class="badge-show">${idCardHtml()}</div>`, 'Hold det op');
    await ui.talk([
      [DOR, `…Kriminalassistent ${N()}. Okay.`, 'dormand'],
      [DOR, 'Undskyld. Det kunne jeg jo ikke vide. Gå bare ind.', 'dormand'],
      [DOR2, '(hvisker) Er der sket noget? Skal vi gøre noget?', 'dormand2'],
      [DOR, '(hvisker) Bare lad hende gå.', 'dormand'],
    ]);
    setFlag('arena_badge');
    scene.npcGoTo('bouncer', 11, 3, 0, () => scene.npcPlace('bouncer', 11, 3, 'right'));
    ui.toast('Køen kan du springe over. Gå bare ind.', 3500);
    scene.time.delayedCall(900, () => { if (!ui.busy) ui.toast(`🗣 Fra køen: "${SKIPPED_LINES[Math.floor(Math.random() * SKIPPED_LINES.length)]}"`, 4500); });
    return true;
  }

  if (id.startsWith('queue_')) {
    const lines = flag('arena_badge') && Math.random() < 0.35 ? SKIPPED_LINES : QUEUE_LINES;
    await ui.say('Koncertgæst', lines[qi++ % lines.length]);
    return true;
  }

  if (id.startsWith('fan_')) {
    await ui.say('Koncertgæst', FAN_LINES[fi++ % FAN_LINES.length]);
    return true;
  }

  if (id === 'lydmand') {
    await ui.talk([
      ['Rune (lydmand)', '(råber over musikken) Det er MIN aften. 18.000 mennesker, og hvis bassen forsvinder, er det mig, de kigger på.', 'lydmand'],
      ['Rune (lydmand)', 'Jeg stod her også tirsdag. Samme band, samme pult. Jeg logger alt: hvert nummer, hvert minut.', 'lydmand'],
    ]);
    return true;
  }
  if (id === 'pitvagt' || id === 'gate') {
    const G = 'Vagt ved graven';
    if (!flag('arena_wristband')) {
      await ui.say(G, 'Ingen adgang til graven uden et rødt armbånd. Heller ikke for politiet. … Okay, måske for politiet. Men ikke i aften.', 'pitvagt');
    } else if (!scene.gateOpen) {
      await ui.talk([
        [null, 'Du holder håndleddet op. Det røde armbånd lyser i scenelyset.'],
        [G, 'Rødt armbånd! Så er du VIP. Værsgo – helt op foran.', 'pitvagt'],
      ]);
      openGate(scene); scene.gateOpen = true; sfx('door');
      ui.toast('Lågen til graven er åben. Gå helt op foran scenen!', 4000);
    } else {
      await ui.say(G, 'Nyd det. Og pas på – hun plejer at kaste ting ud til publikum.', 'pitvagt');
    }
    return true;
  }

  // ----- the lost friend -----
  if (id === 'freja') {
    const F = 'Freja';
    if (flag('arena_wristband')) {
      await ui.say(F, ['Nanna har lovet aldrig at gå væk igen. Hun har allerede glemt det.', 'Tak igen! Er du helt oppe foran? Hun har kigget på os to gange!'][Math.floor(Math.random() * 2)], 'freja');
    } else if (flag('arena_nanna')) {
      await ui.talk([
        ['Nanna', 'Jeg stod bare og dansede! Jeg troede, DU var væk!', 'nanna'],
        [F, 'Du har mine armbånd i lommen, Nanna!', 'freja'],
        [F, `Tak! Du er en rigtig detektiv, ${N()}. Vi købte tre røde armbånd til graven, men Mads blev syg. Tag det sidste.`, 'freja'],
        [null, '🎟 Du får et rødt armbånd. Det giver adgang til graven helt foran scenen.'],
      ]);
      setFlag('arena_wristband'); sfx('clue');
      ui.toast('Nyt: rødt armbånd 🎟 Vis det til vagten ved lågen til højre for scenen.', 5500);
    } else if (!flag('arena_freja')) {
      await ui.talk([
        [F, 'Undskyld! Har du set min veninde? Hun hedder Nanna. Hun forsvandt under det sidste nummer!', 'freja'],
        [F, 'Hun har en lyserød paryk, en gul jakke og hvide bukser. Og hun står ALTID med armene i vejret.', 'freja'],
        [F, 'Problemet er, at halvdelen af salen har lyserøde parykker i aften…', 'freja'],
      ]);
      setFlag('arena_freja');
      ui.toast('Find Nanna i mængden: lyserød paryk · gul jakke · hvide bukser · armene i vejret', 6500);
    } else {
      await ui.say(F, 'Lyserød paryk, gul jakke, hvide bukser, armene i vejret. Hun er her et sted!', 'freja');
    }
    return true;
  }
  if (id === 'nanna') {
    await ui.say('Nanna', 'Freja siger, jeg skal holde hende i hånden resten af aftenen. Det bliver svært at danse sådan.', 'nanna');
    return true;
  }
  if (id === 'nanna_crowd') {
    if (!flag('arena_freja')) { await ui.say('Koncertgæst', '(råber) WOOO! Kan du se mine arme? De er i vejret! Hele aftenen!'); return true; }
    await ui.talk([
      [null, 'Lyserød paryk. Gul jakke. Hvide bukser. Armene i vejret. Det må være hende.'],
      ['Nanna', '(råber) Hva? Freja leder efter mig? Ved udgangen? Åh nej, hun har min telefon. Og jeg har hendes armbånd!', 'nanna'],
      ['Nanna', 'Jeg går derhen nu. Tak!', 'nanna'],
    ]);
    setFlag('arena_nanna');
    const it = scene.nannaIt, sp = it.sprite;
    scene.interactables.splice(scene.interactables.indexOf(it), 1);
    scene.tweens.killTweensOf(sp); sp.setFrame(9);
    scene.tweens.add({ targets: sp, x: 10 * TS + 8, y: 24 * TS + 8, duration: 2600, ease: 'Sine.inOut', onUpdate: () => sp.setDepth(10 + sp.y / 1000), onComplete: () => { sp.setFrame(3); scene.interactables.push({ id: 'nanna', x: sp.x, y: sp.y, label: 'Nanna' }); } });
    ui.toast('Nanna går hen til Freja ved udgangen.', 3500);
    return true;
  }
  if (id.startsWith('decoy_')) {
    const d = DECOYS[+id.slice(6)];
    if (!flag('arena_freja') || flag('arena_nanna')) { await ui.say('Koncertgæst', FAN_LINES[fi++ % FAN_LINES.length]); return true; }
    await ui.talk([
      ['Koncertgæst', `(råber) Nanna? Nej, jeg hedder ${d.name}! Men fed paryk, ikke?`],
      [null, d.wrong],
    ]);
    return true;
  }
  if (id === 'bartender') {
    await ui.say('Bartender', ['Øl? 85 kr. Vand? 45 kr. Et smil? Gratis, men kun i dag.', 'Jeg har skænket 3.000 fadøl i aften. Mine arme er færdige.', `Er du her for ${BAND}? Alle er her for ${BAND}.`][Math.floor(Math.random() * 3)], 'bartender');
    return true;
  }
  return false;
}
