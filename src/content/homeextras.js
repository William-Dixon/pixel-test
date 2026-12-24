// ✏️ LITTLE THINGS TO DO OUTSIDE THE LEVELS (asked for by William, 18 Dec)
//   At home (Lærkevej 10): play Øen (a settlers board game) at the coffee table · throw the ball from
//   Fluffy's toy box down the hall · Christmas Eve at home once day 24 is solved (decorations, the sofa, credits).
//   On Lærkevej: build a snowman by the hedge – it stays there for the rest of December.
// Place.js calls setup(scene) for every area and interact(id, scene) before the day's own script.
import { ui } from '../ui.js';
import { state, save } from '../state.js';
import { sfx } from '../audio.js';
import { TS } from '../art.js';
import { openOeen } from './oeen.js';
import * as gaven from './gaven.js'; // the bonus case after Christmas Eve: "Den sidste gave"

const N = () => state.name || 'Zille';
const D = () => state.dog?.name || 'Hunden';
const ME = 'William';
const home = () => !!state.flags.prolog;
const px = (t) => t * TS + 8;

export function setup(scene) {
  scene.gaveHunt = null;
  if (scene.placeId === 'hjem' && home()) { setupHome(scene); gaven.setup(scene); }
  if (scene.placeId === 'laerkevej' && scene.areaId === 'outside') setupStreet(scene);
}

export const hudText = (scene) => gaven.hudText(scene);

export async function interact(id, scene) {
  if (scene.placeId === 'hjem' && home() && await gaven.interact(id, scene)) return true;
  if (scene.placeId === 'hjem' && home()) {
    if (id === 'coffeetable') { await openOeen(); return true; }
    if (id === 'toybox') { await toyBox(scene); return true; }
    if (id === 'presents') { await presents(); return true; }
    if (id === 'sofa' && state.solved[24] && state.flags.xmasEve) {
      const c = await ui.choose(null, 'Sofaen. Juleaften. Alt er, som det skal være.', ['Se rulleteksterne igen', 'Sæt dig bare']);
      if (c === 0) { await credits(); return true; }
      return false; // the normal sofa (content/intro.js)
    }
  }
  if (scene.placeId === 'laerkevej' && id === 'snowman') { await snowman(scene); return true; }
  return false;
}

function solid(scene, x, y) {
  const t = scene.layer.getTileAt(x, y);
  if (t) { t.setCollision(true, true, true, true); }
}
const tex = (scene, key, w, h, draw) => {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const t = scene.textures.createCanvas(key, w, h); draw(t.getContext()); t.refresh(); return key;
};
const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

// ================= HOME =================
const TOYBOX = [12, 6];
function setupHome(scene) {
  // Fluffy's toy box, next to the basket
  tex(scene, 'hx_toybox', 14, 14, (g) => {
    R(g, 1, 12, 12, 2, '#00000044'); R(g, 1, 5, 12, 8, '#8a5a32'); R(g, 1, 5, 12, 1, '#a8763e'); R(g, 1, 9, 12, 1, '#6b4426');
    R(g, 3, 2, 4, 4, '#e0c040'); R(g, 3, 2, 4, 1, '#f4e070'); R(g, 7, 3, 4, 3, '#c0302a'); R(g, 8, 1, 2, 3, '#5fa3c9'); R(g, 5, 7, 4, 2, '#f4f1ea'); R(g, 6, 7, 2, 1, '#c0302a');
  });
  scene.add.image(px(TOYBOX[0]), px(TOYBOX[1]) + 1, 'hx_toybox').setDepth(10 + px(TOYBOX[1]) / 1000);
  solid(scene, ...TOYBOX);
  scene.addObject('toybox', TOYBOX[0], TOYBOX[1], `${D()}s legetøjskasse`);
  const ct = scene.interactables.find((it) => it.id === 'coffeetable'); if (ct) ct.label = 'Sofabord · spil Øen';
  if (state.solved[24]) christmasEve(scene);
}

// ---------- the toy box: throw the ball down the hall ----------
// ✏️ what the dog sometimes brings back instead of the ball
const SILLY = [
  ['en af Williams sokker', 'Den er stadig lun. Det er bedst ikke at spørge.'],
  ['fjernbetjeningen', 'Den har været væk i tre dage. Den er lidt våd nu.'],
  ['en kravlenisse', 'Fra Rundgården? Hvordan kom den med hjem?!'],
  ['Williams hjemmesko', 'Kun den venstre. Den højre er ude på eventyr.'],
  ['en julesmåkage', 'Den er halvt spist. Det er ikke dig, der har spist den.'],
  ['et stykke gavebånd', 'Det er det fra din gave. Den ligger stadig gemt. Tror du.'],
];
async function toyBox(scene) {
  const c = await ui.choose(null, `${D()}s legetøjskasse: en tennisbold, et reb med knuder, en gummikylling og en lille hjemmestrikket nisse.`, ['🎾 Kast bolden ned ad gangen', '🐔 Pib med gummikyllingen', 'Lad den være']);
  if (c === 1) { sfx('squeak'); const d = scene.dog; if (d) { const h = scene.add.text(d.x, d.y - 12, '!?', { fontFamily: 'VT323', fontSize: '12px', color: '#fff' }).setOrigin(0.5).setDepth(45).setResolution(3); scene.tweens.add({ targets: h, y: h.y - 10, alpha: 0, duration: 1000, onComplete: () => h.destroy() }); } ui.toast(`Piiiib! ${D()} spærrer øjnene op og vipper med hovedet. Én gang til venstre. Én gang til højre.`, 4000); return; }
  if (c !== 0) return;
  const d = scene.dog; if (!d) return;
  state.flags.homeFetch = (state.flags.homeFetch || 0) + 1; save();
  const silly = state.flags.homeFetch % 3 === 0 ? SILLY[Math.floor(state.flags.homeFetch / 3 - 1) % SILLY.length] : null;
  // the ball rolls out of the living room and down the long hall
  if (!scene.textures.exists('hx_ball')) tex(scene, 'hx_ball', 4, 4, (g) => { R(g, 1, 0, 2, 4, '#d8e24a'); R(g, 0, 1, 4, 2, '#d8e24a'); R(g, 1, 1, 1, 1, '#f4f8c0'); });
  const p = scene.player, ball = scene.add.image(p.x, p.y - 4, 'hx_ball').setDepth(40);
  sfx('whoosh');
  await new Promise((r) => scene.tweens.add({ targets: ball, x: px(11), y: px(5), duration: 380, ease: 'Quad.out', onComplete: r }));
  scene.tweens.add({ targets: ball, x: px(8), y: px(5), duration: 420, onComplete: () => { if (ball.active) scene.tweens.add({ targets: ball, x: px(8), y: px(9) + 2, duration: 650, ease: 'Quad.out' }); } });
  ball.setDepth(10 + px(9) / 1000);
  ui.toast(`Bolden triller ned ad gangen. ${D()} er ude af kurven, før den rammer gulvet.`, 3000);
  await new Promise((r) => scene.dogGoTo([[13, 5], [8, 5], [8, 9]], r));
  ball.destroy(); sfx('wuf');
  await new Promise((r) => scene.time.delayedCall(350, r));
  await new Promise((r) => scene.dogGoTo([[8, 5], [12, 5]], r));
  d.dir = 'up'; d.setFrame(9);
  if (silly) await ui.say(null, `${D()} kommer tilbage med logrende hale og lægger noget for dine fødder. Det er ikke bolden. Det er <b>${silly[0]}</b>. ${silly[1]}`);
  else await ui.say(null, [`${D()} lægger bolden for dine fødder. Våd. Stolt. Klar igen.`, `${D()} kommer galoperende tilbage, glider det sidste stykke på parketten og lægger bolden i din hånd.`, `${D()} slipper bolden. Så tager ${D()} den igen. Så slipper ${D()} den. Det er en leg nu.`][state.flags.homeFetch % 3]);
  sfx('heart');
  scene.time.delayedCall(600, () => scene.dogGoTo([[13, 5], [13, 6]]));
}

// ================= CHRISTMAS EVE (once day 24 is solved) =================
function christmasEve(scene) {
  // garlands of lights along the walls, candles on the table, presents under the tree
  const cols = [0xe0403a, 0xf2c76b, 0x5fa3c9, 0x7ad17a];
  [[1, 8.9, 1.6], [10, 18.9, 1.6]].forEach(([a, b, y]) => {
    for (let x = a * TS; x < b * TS; x += 6) {
      const c = cols[(x / 6) % 4 | 0], yy = y * TS + Math.sin(x / 9) * 2;
      const bulb = scene.add.rectangle(x, yy, 2, 2, c).setDepth(4);
      scene.tweens.add({ targets: bulb, alpha: 0.35, yoyo: true, repeat: -1, duration: 600 + ((x * 37) % 700) });
    }
  });
  for (const [x, y] of [[10.6, 2.9], [11.4, 2.9]]) { scene.add.rectangle(x * TS, y * TS, 2, 4, 0xf4f1ea).setDepth(5); const fl = scene.addGlow(x * TS, y * TS - 3, 0.35, 0.7, 0xffc860); scene.tweens.add({ targets: fl, alpha: 0.4, yoyo: true, repeat: -1, duration: 230 }); }
  tex(scene, 'hx_gifts', 20, 12, (g) => {
    R(g, 0, 11, 20, 1, '#00000044');
    R(g, 0, 4, 8, 7, '#c0302a'); R(g, 3, 4, 2, 7, '#f2c76b'); R(g, 0, 6, 8, 1, '#f2c76b');
    R(g, 9, 6, 6, 5, '#2f6b3f'); R(g, 11, 6, 2, 5, '#f4f1ea');
    R(g, 14, 2, 6, 9, '#5fa3c9'); R(g, 16, 2, 2, 9, '#f4f1ea'); R(g, 15, 0, 4, 2, '#f4f1ea');
  });
  scene.add.image(px(17) + 4, px(4) - 2, 'hx_gifts').setDepth(10 + px(4) / 1000);
  scene.addObject('presents', 17, 4, 'Gaver under træet');
  scene.addGlow(px(15), px(4), 2.6, 0.22, 0xffc870);
  if (!state.flags.xmasEve) scene.time.delayedCall(2600, () => eveScene(scene));
}
async function presents() {
  await ui.say(null, `Tre gaver under træet. Et rødt med guldbånd, et grønt og et blåt, der tydeligvis er pakket ind af ${D()}. Der står "Til ${N()}" på dem alle.`);
}
// ✏️ the evening after the last case: William should write these lines himself
async function eveScene(scene) {
  if (ui.busy) { scene.time.delayedCall(800, () => eveScene(scene)); return; }
  state.flags.xmasEve = true; save();
  const p = scene.player;
  await ui.talk([
    [null, 'Juleaften. Lejligheden dufter af and, gran og noget, der næsten er brændt.'],
    [null, `Alle 24 stykker pynt hænger på træet, og stjernen lyser i toppen. ${D()} har fået en rød sløjfe om halsen og er meget stolt af den.`],
    [ME, `Der er hun. Kriminalassistent ${N()}. Opklaringsprocent: hundrede.`, 'william_home'],
    [ME, 'Kom og sæt dig. Sagen er lukket. Nu holder vi fri.', 'william_home'],
  ]);
  // she sits down next to him on the sofa
  p.setVelocity(0); p.body.enable = false;
  p.setPosition(14 * TS + 8, 6 * TS + 5); p.dir = 'up'; p.anims.stop(); p.setFrame(9); p.setDepth(10 + p.y / 1000);
  scene.cameras.main.stopFollow(); scene.cameras.main.pan(15 * TS, 5 * TS, 1200, 'Sine.easeInOut');
  sfx('heart');
  await new Promise((r) => scene.time.delayedCall(1400, r));
  await ui.talk([
    [null, 'William rækker over og skruer op for radioen. En kort stilhed. Så en stemme, du ville kende hvor som helst.'],
    ['📻 Radioen', '"Hej. Det er Maja. Det her er Kolde Spor, afsnit 48. Undskyld ventetiden."'],
    ['📻 Radioen', `"Det er til Lotte. Og det er til en kriminalassistent og en hund, der hedder ${D()}, som blev ved med at stille ét spørgsmål mere."`],
    [ME, 'Det er jer, hun taler om. … Hele landet sidder og hører om jer lige nu.', 'william_home'],
    [null, `${D()} hører sit navn og løfter ét øre.`],
    ['📻 Radioen', '"Jeg hedder Lotte. Jeg lever. Og jeg skal holde jul med min mor."'],
    [ME, 'Tak, fordi du spillede med. Hver aften. Også de aftener, hvor du var træt.', 'william_home'],
    [ME, 'Glædelig jul, skat. Jeg elsker dig.', 'william_home'],
    [ME, 'Og så er der én gave tilbage. Den under træet.', 'william_home'],
    [null, `${D()} hopper op i sofaen og lægger sig hen over jer begge to. Ingen af jer flytter jer resten af aftenen.`],
  ]);
  await credits();
  p.body.enable = true; p.body.reset(14 * TS + 8, 5 * TS + 8); p.dir = 'down';
  scene.cameras.main.startFollow(p, true, 0.15, 0.15);
  ui.toast('Juleaften. Sæt dig i sofaen igen for at se rulleteksterne igen.', 5000);
  gaven.setup(scene); // … and a little later William has one more thing to say
}
// ✏️ the credits: change anything you like
const CREDITS = [
  ['SAGEN: KOLDE SPOR', null],
  ['en julekalender i 24 kapitler', null],
  ['', null],
  ['Kriminalassistent', () => N()],
  ['Makkeren', () => `${D()} (som sig selv)`],
  ['Kæresten på sofaen', () => 'William'],
  ['', null],
  ['Vicepolitiinspektør', () => 'Birgitte Krogh'],
  ['IT · uden vindue', () => 'Kasper'],
  ['Betjent og chauffør', () => 'Hassan'],
  ['Podcasteren', () => 'Maja Lund'],
  ['Pigen fra Sandby', () => 'Lotte Kjær'],
  ['Vennerne fra taget og familien', () => 'som sig selv'],
  ['', null],
  ['Skrevet, tegnet og kodet af', () => 'William'],
  ['Særlig tak til', () => 'Claude'],
  ['Til', () => N()],
  ['', null],
  ['Glædelig jul ♥', null],
];
function credits() {
  return new Promise((resolve) => {
    sfx('card');
    const m = ui.modal(`<div class="hx-credits"><div class="hx-roll">${CREDITS.map(([a, b]) => (b ? `<p><span>${a}</span><b>${b()}</b></p>` : `<h2>${a || '&nbsp;'}</h2>`)).join('')}</div></div><div class="row"><button class="btn">Glædelig jul</button></div>`, 'hx-modal hx-cred');
    const done = () => { window.removeEventListener('keydown', key, true); m.close(); resolve(); };
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape' || e.key === 'Enter') done(); };
    window.addEventListener('keydown', key, true);
    m.box.querySelector('.row .btn').onclick = done;
  });
}

// ================= THE SNOWMAN ON LÆRKEVEJ =================
const SM = [9, 5]; // the tile by the hedge, just right of her front door
const sm = () => state.flags.snowman || { stage: 0 };
function setupStreet(scene) {
  scene.addObject('snowman', SM[0], SM[1], sm().stage >= 6 ? 'Snemanden' : sm().stage ? 'Den halve snemand' : 'En driver sne ved hækken');
  drawSnowman(scene);
}
function drawSnowman(scene) {
  const s = sm();
  scene.snowmanImg?.destroy();
  if (!s.stage) {
    tex(scene, 'hx_drift', 18, 8, (g) => { R(g, 1, 4, 16, 4, '#dfe6ef'); R(g, 3, 2, 11, 3, '#eef3f8'); R(g, 6, 1, 5, 2, '#f4f8fd'); R(g, 1, 7, 16, 1, '#aebbcd'); });
    scene.snowmanImg = scene.add.image(px(SM[0]), px(SM[1]) + 4, 'hx_drift').setDepth(10 + px(SM[1]) / 1000);
    return;
  }
  const key = tex(scene, 'hx_snowman', 26, 38, (g) => paintSnowman(g, s));
  scene.snowmanImg = scene.add.image(px(SM[0]), px(SM[1]) + 7, key).setOrigin(0.5, 1).setDepth(10 + (px(SM[1]) + 7) / 1000);
  solid(scene, ...SM);
}
function paintSnowman(g, s) {
  const ball = (cx, cy, r) => { for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); R(g, cx - w, cy + y, w * 2, 1, y > r / 3 ? '#cdd7e4' : '#f4f8fd'); } };
  R(g, 4, 36, 18, 2, '#00000044');
  if (s.stage >= 1) ball(13, 29, 8);
  if (s.stage >= 2) ball(13, 17, 6);
  if (s.stage >= 3) ball(13, 8, 5);
  if (s.stage >= 4) { // eyes and buttons, and two stick arms
    const c = s.eyes === 'knapper' ? '#c0302a' : '#16171c';
    R(g, 11, 6, 1, 1, c); R(g, 14, 6, 1, 1, c); R(g, 13, 15, 1, 1, c); R(g, 13, 18, 1, 1, c); R(g, 13, 26, 1, 1, c);
    R(g, 3, 14, 5, 1, '#5a3e26'); R(g, 2, 12, 1, 2, '#5a3e26'); R(g, 19, 14, 5, 1, '#5a3e26'); R(g, 24, 12, 1, 2, '#5a3e26');
  }
  if (s.stage >= 5) { // scarf and hat
    const sc = { rød: '#c0302a', grøn: '#2f6b3f', blå: '#2f5aa8' }[s.scarf] || '#c0302a';
    R(g, 8, 12, 10, 2, sc); R(g, 15, 13, 2, 5, sc);
    if (s.hat === 'nissehue') { R(g, 9, 2, 8, 2, '#c4232b'); R(g, 10, 0, 5, 2, '#c4232b'); R(g, 15, 0, 3, 1, '#c4232b'); R(g, 18, 1, 2, 2, '#f4f1ea'); R(g, 9, 4, 8, 1, '#f4f1ea'); }
    else if (s.hat === 'gryde') { R(g, 9, 1, 8, 3, '#8b8f99'); R(g, 9, 1, 8, 1, '#c9cdd3'); R(g, 17, 2, 4, 1, '#3a3d46'); }
    else if (s.hat === 'høj hat') { R(g, 10, 0, 6, 4, '#16171c'); R(g, 8, 4, 10, 1, '#16171c'); R(g, 10, 3, 6, 1, '#c0302a'); }
  }
  if (s.stage >= 6) { R(g, 15, 8, s.bitten ? 2 : 3, 1, '#f08a24'); R(g, 15, 7, 1, 1, '#f08a24'); } // the carrot (with a little bite out of it)
}
async function snowman(scene) {
  const s = { ...sm() };
  if (s.stage >= 6) {
    await ui.say(null, [
      `Snemanden ved hækken. Guleroden har stadig et lille bid i spidsen. ${D()} kigger væk, når du kigger på den.`,
      'Snemanden står pænt ved hækken. Nogen fra opgangen har givet ham en lille kost i hånden.',
      `Din snemand. Han holder vagt over Lærkevej 10, mens du er på arbejde.`,
    ][Math.floor(Math.random() * 3)]);
    return;
  }
  const save2 = () => { state.flags.snowman = { ...s }; save(); drawSnowman(scene); };
  if (!s.stage) {
    const c = await ui.choose(null, 'En stor driver af frisk sne ved hækken. Den perfekte slags: blød, men den holder sammen.', ['⛄ Byg en snemand', 'Lad den være']);
    if (c !== 0) return;
  } else {
    const c = await ui.choose(null, 'Din halve snemand venter ved hækken.', ['⛄ Byg videre', 'Senere']);
    if (c !== 0) return;
  }
  const BALLS = [['den store bundkugle', 18], ['maven', 14], ['hovedet', 10]];
  while (s.stage < 3) {
    const [what, n] = BALLS[s.stage];
    const ok = await roll(what, n);
    if (!ok) { save2(); return; }
    s.stage++; sfx('dig'); save2();
  }
  if (s.stage === 3) {
    const e = await ui.choose(null, 'Hvad skal han have som øjne og knapper?', ['Kul fra grillen', 'Røde knapper fra syskrinet']);
    s.eyes = e === 0 ? 'kul' : 'knapper'; s.stage = 4; save2();
  }
  if (s.stage === 4) {
    const sc = await ui.choose(null, 'Et halstørklæde fra knagerækken:', ['Det røde', 'Det grønne', 'Det blå']);
    s.scarf = ['rød', 'grøn', 'blå'][sc];
    const h = await ui.choose(null, 'Og på hovedet?', ['En nissehue', 'En gammel gryde', 'Williams høje hat']);
    s.hat = ['nissehue', 'gryde', 'høj hat'][h]; s.stage = 5; save2();
  }
  if (s.stage === 5) await carrot(scene, s, save2);
}
// press space (or click) fast to roll a snowball
function roll(what, need) {
  return new Promise((resolve) => {
    let n = 0;
    const m = ui.modal(`<h2>⛄ Rul ${what}</h2><div class="sub">Tryk hurtigt på <b>mellemrum</b> (eller klik på kuglen) for at rulle den gennem sneen.</div>
      <div class="hx-roll2"><div class="hx-ball"></div></div><div class="hx-bar"><span></span></div>
      <div class="row"><button class="btn ghost close">Stop her</button></div>`, 'hx-modal');
    const box = m.box, ball = box.querySelector('.hx-ball'), bar = box.querySelector('.hx-bar span');
    const push = () => {
      n++; sfx('step');
      const k = n / need; ball.style.width = ball.style.height = `${30 + k * 90}px`; ball.style.transform = `rotate(${n * 40}deg)`; bar.style.width = `${Math.min(100, k * 100)}%`;
      if (n >= need) { done(true); }
    };
    ball.onclick = push;
    const key = (e) => { e.stopPropagation(); if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) push(); } if (e.key === 'Escape') done(false); };
    window.addEventListener('keydown', key, true);
    function done(ok) { window.removeEventListener('keydown', key, true); m.close(); if (ok) ui.toast(`${what[0].toUpperCase()}${what.slice(1)} er rullet og sat på plads.`, 2200); resolve(ok); }
    box.querySelector('.close').onclick = () => done(false);
  });
}
// the carrot: the dog has other plans for it
async function carrot(scene, s, save2) {
  await ui.say(null, 'Til sidst: næsen. Du har en gulerod med fra køleskabet. Du holder den op mod snemandens ansigt …');
  const d = scene.dog;
  if (d) {
    sfx('wuf');
    await ui.say(null, `… og ${D()} snupper den ud af hånden på dig og spæner ned ad Lærkevej!`);
    await new Promise((r) => scene.dogGoTo([[12, 6], [20, 6], [26, 6]], r));
    const c = await ui.choose(null, `${D()} står for enden af gaden med guleroden i munden og logrer. Det er tydeligvis en leg.`, [`🗣️ "${D()}! Kom så!"`, '🍪 Ryst lommen med godbidder', '🏃 Løb efter']);
    if (c === 2) { await ui.say(null, `Du løber. ${D()} løber. Det her er ${D()}s yndlingsleg. Til sidst sætter du dig i sneen, og så kommer ${D()} af sig selv og lægger guleroden i dit skød.`); }
    else if (c === 1) await ui.say(null, `Rasle, rasle. ${D()}s ører rejser sig. Guleroden er glemt på et øjeblik.`);
    await new Promise((r) => scene.dogGoTo([[20, 6], [11, 6], [10, 6]], r));
    scene.dogParked = false; scene.trail = [];
    s.bitten = true;
    await ui.say(null, `Guleroden er tilbage. Der mangler et lille stykke af spidsen. ${D()} tygger på noget og ser meget uskyldig ud.`);
  }
  s.stage = 6; save2(); sfx('clue');
  ui.toast('⛄ Snemanden er færdig! Han bliver stående ved hækken resten af december.', 5000);
}
