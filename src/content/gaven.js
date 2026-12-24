// ✏️ THE BONUS CASE: "DEN SIDSTE GAVE" (asked for by William, 25 Dec)
// At home, once Christmas Eve has been played. Three small gifts are hidden in the REAL flat; together they hint at a day out.
//   1. She plays as Fluffy and sniffs out a spot in the flat in the game  2. she finds the gift in the same spot in real life and types what it is
//   3. she matches the three gifts to the right markers on a map of København  4. petanque against William (the loser buys the first drink)
//   5. the gavebevis with the plan for the day. Afterwards everything can be opened again from the presents under the tree.
// Saved after every step (flags gave_*), so she can close the page at any time.
// homeextras.js calls setup / interact / hudText.
import Phaser from 'phaser';
import { ui } from '../ui.js';
import { state, save } from '../state.js';
import { sfx, note, muffle } from '../audio.js';
import { TS } from '../art.js';
import mapUrl from '../assets/gave-map.png';

const N = () => state.name || 'Zille';
const D = () => state.dog?.name || 'Fluffy';
const Ds = () => (/[sxz]$/i.test(D()) ? `${D()}'` : `${D()}s`);
const ME = 'William', WH = 'william_home';
const px = (t) => t * TS + 8;
const f = (k) => state.flags[`gave_${k}`];
const set = (k, v = true) => { state.flags[`gave_${k}`] = v; save(); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ================= ✏️ THE GIFTS (in the order of the day) =================
// spot  = where it is hidden: the id of a thing in the flat (places.js → hjem → objects). Change it here if you hide it somewhere else.
// match = what she may type when she has found it
const GIFTS = [
  {
    id: 'clogs', what: 'Clogs', spot: 'toilet', where: 'Toilettet', mode: 'trail', match: /tr(æ|ae)\s?sko|clog|klog|tøf|sko/,
    tease: `Den første er let. Den lugter af træ. Følg sporet, før det bliver koldt.`,
    look: 'Gå ud på <b>det rigtige toilet</b> hjemme hos jer, og led dér.',
    help: ['Kig hele vejen rundt om toilettet. Også dér, hvor man ikke kigger.', 'Bag, under, ved siden af. Den er for stor til at gemme sig ret godt.', 'Spørg William. Han står sikkert allerede og smiler.'],
    clue: 'Gode på et vådt gulv. Først bliver det meget varmt. Så bliver det meget koldt.',
    place: 0, title: 'Saunagus og vinterbadning', name: 'Inipi', addr: 'Amager Strand', bring: 'Badetøj, håndklæde og clogs',
  },
  {
    id: 'olives', what: 'Oliven', spot: 'espresso', where: 'Espressomaskinen', mode: 'three', match: /oliv/,
    tease: 'Den næste er salt og lugter af ferie. Men pas på. Der er flere spor i lejligheden end mit.',
    look: 'Gå hen til <b>den rigtige espressomaskine</b> i jeres køkken, og led dér.',
    help: ['Kig ved siden af maskinen. Og bag den.', 'Flyt kopperne. Og kaffebønnerne.', 'Spørg William. Lav eventuelt en kop kaffe til ham først.'],
    clue: 'Hører til på en pind i et glas med lang stilk. Men man bliver siddende og spiser bagefter.',
    place: 2, title: 'Middag', name: 'Martini House', addr: 'Brigadevej 49, 2300 København', bring: 'Appetit',
  },
  {
    id: 'marbles', what: 'Glaskuglerne', spot: 'bed', where: 'Sengen, under lagnet', mode: 'listen', match: /kugle|marmor|marble/,
    tease: `Den sidste lugter ikke af noget. Slet ikke. Så her får ${D()} brug for ørerne i stedet for næsen.`,
    look: 'Gå ind til <b>jeres rigtige seng</b>, og kig <b>under lagnet</b>.',
    help: ['Lad hånden glide hen over lagnet. Prinsessen på ærten ville have mærket det.', 'Løft lagnet helt op. Begge sider af sengen.', 'Spørg William, hvilken side han har redt.'],
    clue: 'De her er små. De rigtige er af stål, og man kaster dem efter en endnu mindre kugle af træ.',
    place: 4, title: 'Petanque', name: 'Boulebar', addr: 'Allegade 8, 2000 Frederiksberg', bring: 'Kastearmen',
  },
];
const DATE = 'aftales med William'; // ✏️ write a date here once you have picked one

// ================= ✏️ THE MAP: nine markers, three of them right =================
const FRAME = { lon0: 12.520, lon1: 12.656, lat0: 55.6405, lat1: 55.6965 }; // the same as tools/make_gave_map.py
const PLACES9 = [
  { at: [55.6505, 12.6458], say: 'Folk kommer ud derfra røde som hummere. Og så går de direkte ned i vandet. Frivilligt!', who: 'Mand med hund, ved vandet', real: 'Amager Strand' },
  { at: [55.6680, 12.5753], say: 'Man springer i havnen med et kæmpe plask. Det er mest om sommeren, der er kø.', who: 'Cyklist på kajen', real: 'Havnebadet på Islands Brygge' },
  { at: [55.6618, 12.5978], say: 'Der dufter af god mad helt ud på gaden. Og bag baren er der én, der ryster noget med is i.', who: 'Nabo på en sidegade', real: 'Brigadevej' },
  { at: [55.6839, 12.5697], say: 'Man kan købe næsten alt spiseligt i de to glashuse. Jeg tager det altid med hjem i en pose.', who: 'Kvinde med indkøbsnet', real: 'Torvehallerne' },
  { at: [55.6777, 12.5330], say: 'Først er der helt stille. Så siger det KLONK. Så jubler nogen på fransk. Tror jeg, det er.', who: 'Forbipasserende, Frederiksberg', real: 'Allegade' },
  { at: [55.6814, 12.5757], say: 'Tabte man en kugle på toppen, ville den trille hele vejen ned. Rundt og rundt og rundt.', who: 'Skoleelev på tur', real: 'Rundetårn' },
  { at: [55.6915, 12.5916], say: 'En gammel mølle på en grøn vold. Mølleren gik sikkert med noget af træ på fødderne. Men det er længe siden.', who: 'Løber med pulsur', real: 'Kastelsmøllen' },
  { at: [55.6868, 12.5745], say: 'Inde i det store glashus er her varmt og fugtigt hele året. Men man skal beholde tøjet på.', who: 'Gartner på pause', real: 'Botanisk Have' },
  { at: [55.6737, 12.5681], say: 'Kugler på træerne og sug i maven. Men man kaster altså ikke med noget. Det er de ret klare omkring.', who: 'Barn med candyfloss', real: 'Tivoli' },
];
const mapXY = ([lat, lon]) => [((lon - FRAME.lon0) / (FRAME.lon1 - FRAME.lon0)) * 100, ((FRAME.lat1 - lat) / (FRAME.lat1 - FRAME.lat0)) * 100];
// what she hears when a gift is on a wrong marker (only from the third try)
const NUDGE = {
  clogs: 'Dine clogs hører til et sted med både <b>brændende varme</b> og <b>iskoldt vand</b>. Det skal være to ting på én gang.',
  olives: 'Oliven hører til et sted, hvor nogen <b>ryster</b> noget med is i. Og hvor man <b>sætter sig ned</b> og spiser.',
  marbles: 'Kuglerne hører til et sted, hvor man <b>kaster</b>. Og hvor det siger <b>klonk</b>.',
};

// ================= little pixel pictures of the gifts =================
const ART = {
  clogs: (r) => { // two clogs from the side: red leather on a wooden sole, toes to the right
    const clog = (x, y, c, l) => {
      r(x + 1, y + 1, 2, 5, '#c98a4a'); r(x, y + 5, 17, 2, '#d9a05c'); r(x, y + 7, 6, 2, '#a86c34'); r(x + 9, y + 7, 7, 1, '#a86c34'); // heel edge, sole, heel
      r(x + 6, y, 5, 1, c); r(x + 5, y + 1, 8, 1, c); r(x + 5, y + 2, 10, 1, c); r(x + 5, y + 3, 12, 2, c); r(x + 7, y + 1, 4, 1, l); r(x + 11, y + 2, 2, 1, l); // the leather
      r(x + 3, y + 4, 2, 1, '#5a3416'); r(x + 5, y + 1, 1, 4, '#5e1417'); for (let k = 0; k < 6; k++) r(x + 6 + k * 2, y + 4, 1, 1, '#f2c76b'); // the opening, brass nails
    };
    clog(4, 2, '#8e2226', '#b8484a'); clog(0, 11, '#c0302a', '#ec7a70');
  },
  olives: (r) => {
    r(5, 2, 12, 3, '#d8b25a'); r(5, 4, 12, 1, '#a8823a'); r(4, 5, 14, 15, '#cfe6d8'); r(5, 6, 12, 13, '#9cc7a4');
    for (const [x, y] of [[5, 7], [10, 6], [13, 9], [7, 11], [11, 12], [5, 15], [9, 16], [13, 15]]) { r(x, y, 4, 4, '#6f8f2f'); r(x + 1, y, 2, 1, '#a5c455'); r(x + 2, y + 2, 1, 1, '#c0302a'); }
    r(6, 10, 10, 1, '#ffffff55'); r(4, 5, 1, 15, '#eaf6ee');
  },
  marbles: (r) => {
    const ball = (cx, cy, R, c, l, s) => { for (let y = -R; y <= R; y++) { const w = Math.round(Math.sqrt(R * R - y * y + R * 0.8) - 0.3); r(cx - w, cy + y, w * 2 + 1, 1, y > R / 3 ? c : l); } r(cx - 1, cy - 1, 3, 1, s); r(cx, cy, 2, 1, s); r(cx - R + 2, cy - R + 2, 2, 1, '#ffffff'); };
    ball(7, 14, 5, '#2f5aa8', '#5fa3e0', '#f2c76b'); ball(16, 15, 4, '#2f7a4a', '#6fcf8a', '#f4f1ea'); ball(12, 6, 4, '#a83a5a', '#f08ab0', '#f4f1ea');
  },
};
function paint(id, scale = 4) {
  const c = document.createElement('canvas'); c.width = c.height = 22 * scale;
  const g = c.getContext('2d'); ART[id]((x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x * scale, y * scale, w * scale, h * scale); });
  return c;
}
const pic = (id, s = 4) => `<img class="gv-pic" alt="" src="${paint(id, s).toDataURL()}">`;

// ================= hooks =================
let run = null; // the scene + token of the case in progress
const ready = () => !!state.solved[24] && !!state.flags.xmasEve;

export function setup(scene) {
  if (!ready() || f('done')) return;
  const token = {}; scene.gaveToken = token;
  scene.events.once('shutdown', () => { if (scene.gaveToken === token) scene.gaveToken = null; });
  const go = () => {
    if (scene.gaveToken !== token || run) return;
    if (ui.busy || !scene.playing) { scene.time.delayedCall(700, go); return; }
    offer(scene);
  };
  scene.time.delayedCall(6500, go); // the dog has just curled up in its basket
}

export async function interact(id, scene) {
  if (scene.gaveHunt) { await scene.gaveHunt.check(id); return true; } // she is the dog right now
  if (id !== 'presents' || !ready()) return false;
  if (!f('done')) { await offer(scene); return true; }
  const c = await ui.choose(null, 'Gaverne under træet. Oven på dem ligger dit gavebevis.', ['📜 Se gavebeviset', '🎯 Spil petanque mod William', '🗺️ Se kortet igen', 'Lad det ligge']);
  if (c === 0) await bevis();
  if (c === 1) { const w = await petanque(); if (w) await drink(w); }
  if (c === 2) await mapPuzzle(true);
  return true;
}
export function hudText(scene) {
  if (!scene.gaveHunt) return null;
  return `<span class="tag">Den sidste gave</span> · ${scene.gaveHunt.hud}`;
}

// ================= the case, step by step =================
export async function offer(scene) {
  if (run) return;
  run = scene; // no second start while he's talking
  const end = () => { if (run === scene) run = null; };
  scene.events.once('shutdown', end);
  try {
    if (!f('start')) {
      await ui.talk([
        [ME, 'Du? Der er faktisk en gave, der ikke ligger under træet.', WH],
        [ME, `Den ligger tre steder. Her i lejligheden. Den <b>rigtige</b> lejlighed. Og ${D()} må gerne hjælpe.`, WH],
      ]);
      const c = await ui.choose(ME, 'Spørg mig lige, den rigtige William, om jeg er klar. … Er jeg det?', ['Ja, han er klar!', 'Ikke endnu'], WH);
      if (c !== 0) { ui.toast('Når I er klar: gå hen til <b>gaverne under træet</b>, og tryk E.', 6000); return; }
      set('start');
      await ui.dayCard('+1', 'Bonussag', 'Den sidste gave', 'Tre spor. Én dag.');
    } else {
      const c = await ui.choose(ME, `Skal vi fortsætte med den sidste gave?${GIFTS.some((_, i) => f(`fund${i}`)) ? ` Du har fundet ${GIFTS.filter((_, i) => f(`fund${i}`)).length} af 3.` : ''}`, ['Ja, kom!', 'Senere'], WH);
      if (c !== 0) { ui.toast('Den venter ved <b>gaverne under træet</b>.', 4500); return; }
    }
    for (let i = 0; i < 3; i++) {
      if (f(`fund${i}`)) continue;
      if (!f(`snus${i}`)) { await hunt(scene, i); set(`snus${i}`); }
      await findReal(i); set(`fund${i}`);
      await ui.talk([
        [null, `${GIFTS[i].what} får bevispose og nummer. ${['Hvorfor i alverden ligger de på toilettet?', `${D()} må ikke få nogen. ${D()} er uenig.`, 'Det forklarer lyden. Og hvorfor William redte seng i dag.'][i]}`],
      ]);
    }
    if (!f('kort')) {
      await ui.talk([
        [N(), 'Clogs. Oliven. Glaskugler. Det giver ingen mening.'],
        [ME, 'Ikke hver for sig. Men hver ting peger på et <b>sted</b>. Og de tre steder bliver til én dag.', WH],
        [ME, 'Jeg har ni vidner og et kort. Seks af dem taler om noget helt andet.', WH],
      ]);
      await mapPuzzle(); set('kort');
      await ui.talk([
        [ME, 'Der er hun. Hundrede procent. Igen.', WH],
        [N(), 'Saunagus, middag og petanque? På én dag?'],
        [ME, 'På én dag. Og apropos petanque … Taberen her giver den første drink på Boulebar. Den rigtige drink. På det rigtige Boulebar.', WH],
      ]);
    }
    if (!f('drink')) {
      const w = await petanque(); set('drink', w || 'åben');
      await drink(w);
    }
    await ui.talk([
      [ME, `Så er der kun papirarbejdet tilbage. ${D()} har allerede skrevet under.`, WH],
    ]);
    set('done');
    await bevis();
    await ui.say(ME, 'Glædelig jul, skat. Nu skal vi bare finde en dag.', WH);
    ui.toast('📜 Gavebeviset ligger ved <b>gaverne under træet</b>, hvis du vil se det igen.', 6000);
  } finally { scene.events.off('shutdown', end); end(); }
}
async function drink(w) {
  if (!w) return;
  set('drink', w);
  await ui.say(ME, w === 'zille' ? 'Okay. OKAY. Du vandt. Første drink på Boulebar er på mig. Jeg vil gerne have det ført til referat, at solen skinnede mig i øjnene.' : 'Jeg vandt! Første drink på Boulebar er på dig. Jeg tager noget med en lille paraply i.', WH);
}

// ================= 1 · SHE PLAYS AS THE DOG =================
function freeTile(scene, x, y) { const t = scene.layer.getTileAt(x, y); return !!t && !t.collides; }
function path(scene, from, id) { // the shortest way to a tile right next to the thing
  const goal = scene.interactables.filter((it) => it.id === id).map((it) => [Math.floor(it.x / TS), Math.floor(it.y / TS)]);
  const key = (x, y) => `${x},${y}`, prev = new Map([[key(...from), null]]), q = [from];
  const doors = scene.area.doors.some.bind(scene.area.doors);
  while (q.length) {
    const [x, y] = q.shift(), g = goal.find(([a, b]) => Math.abs(a - x) + Math.abs(b - y) === 1);
    if (g) { const out = [g]; for (let k = key(x, y); k; k = prev.get(k)) out.unshift(k.split(',').map(Number)); return out; }
    for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const a = x + dx, b = y + dy, k = key(a, b);
      if (!prev.has(k) && freeTile(scene, a, b) && !doors((d) => !d.beforeProlog && a >= d.x && a < d.x + d.w && b >= d.y && b < d.y + d.h)) { prev.set(k, key(x, y)); q.push([a, b]); }
    }
  }
  return null;
}

// what the three trails smell of (olives); the words float up from the trail
const TRAILS = [
  { spot: null, col: 0x8fd14a, words: ['salt', 'sol', 'syrligt', 'ferie', 'grønt'] },
  { spot: 'fridge', col: 0xf0a050, words: ['fedt', 'lever', 'mums', 'pålæg', 'MUMS'], found: () => `Køleskabet! Leverpostej! ${Ds()} livs kærlighed. … Men det er ikke det, I leder efter.` },
  { spot: 'wardrobe', col: 0xc08af0, words: ['uld', 'tå', 'ældre tå', 'fødder', 'hmm'], found: () => 'En af Williams sokker, helt inde bagest i klædeskabet. Den har været der længe. Det er en sag for sig.' },
];
const WRONG = [
  () => `${D()} snuser grundigt. Støv. En krumme. Ikke det, I leder efter.`,
  () => `${D()} nyser. Det er et nej.`,
  () => `${D()} kigger op på dig med et blik, der siger: "Seriøst? Her?"`,
  () => 'Intet. Men nu ved I det.',
];

function hunt(scene, i) {
  const g = GIFTS[i], cam = scene.cameras.main;
  return new Promise((resolve) => {
    let over = false, wrong = 0, sniffT = 0, wordT = 0, still = 0, clinkT = 0, cam2 = null, fxOn = false;
    const z = scene.player, old = scene.dog, t0 = scene.time.now;
    // the dog gets a body of its own (like day 9)
    scene.dogRoute = null; scene.dogArrive = null; scene.dogParked = true;
    let sx = Math.floor(old.x / TS), sy = Math.floor((old.y + 4) / TS);
    if (!freeTile(scene, sx, sy)) { [sx, sy] = [[0, 1], [0, -1], [1, 0], [-1, 0], [0, 0]].map(([a, b]) => [sx + a, sy + b]).find(([a, b]) => freeTile(scene, a, b)) || [13, 5]; }
    const d = scene.physics.add.sprite(px(sx), px(sy), 'dog', 0);
    Object.assign(d, { dir: 'down', animKey: 'dog', speed: 88 });
    d.setSize(8, 6).setOffset(4, 10).setCollideWorldBounds(true).setDepth(old.depth);
    const col = scene.physics.add.collider(d, scene.layer);
    old.destroy(); scene.dog = d; scene.dogIt.dog = d; scene.dogIt.off = true;
    z.setVelocity(0); z.anims.stop(); z.body.enable = false;
    scene.player = d; scene.dogActive = true; scene.lastSafe = { x: d.x, y: d.y };
    cam.startFollow(d, true, 0.15, 0.15);

    const ink = scene.add.graphics().setDepth(55).setBlendMode(Phaser.BlendModes.ADD);
    const start = [sx, sy];
    const trails = g.mode === 'trail' ? [{ pts: path(scene, start, g.spot), col: 0x6fc4ff, words: ['træ', 'læder', 'skov', 'nyt', 'hårdt'] }]
      : g.mode === 'three' ? TRAILS.map((t) => ({ ...t, pts: path(scene, start, t.spot || g.spot) })) : [];
    const goalIts = scene.interactables.filter((it) => it.id === g.spot);
    const near = () => Math.min(...goalIts.map((it) => Math.hypot(it.x - d.x, it.y - d.y)));

    // the world goes grey and only the smells have colour: a second camera on top shows nothing but the ink
    if (scene.game.renderer.type === Phaser.WEBGL) { const m = cam.postFX.addColorMatrix(); m.brightness(g.mode === 'listen' ? 0.5 : 0.72); m.grayscale(1, true); fxOn = true; }
    cam2 = scene.cameras.add(0, 0, cam.width, cam.height); const b = cam.getBounds();
    cam2.setZoom(cam.zoom).setRoundPixels(true).setBounds(b.x, b.y, b.width, b.height); cam2.scrollX = cam.scrollX; cam2.scrollY = cam.scrollY; cam2.startFollow(d, true, 0.15, 0.15);
    muffle(true); sfx('wuf'); sfx('sniff');

    const word = (x, y, txt, c) => {
      const t = scene.add.text(x, y - 4, txt, { fontFamily: 'VT323', fontSize: '10px', color: `#${c.toString(16).padStart(6, '0')}` }).setOrigin(0.5).setDepth(56).setResolution(4);
      t.smell = true; scene.tweens.add({ targets: t, y: y - 20, alpha: 0, duration: 1700, onComplete: () => t.destroy() });
    };
    const rings = [];
    const tick = (time, delta) => {
      if (over) return;
      for (const o of scene.children.list) {
        if (o === ink || o.smell) { if (!(o.cameraFilter & cam.id)) cam.ignore(o); } else if (!(o.cameraFilter & cam2.id)) cam2.ignore(o);
      }
      ink.clear();
      const help = wrong >= 3 || time - t0 > 75000; // after a while the smell (or the sound) gets stronger
      const reach = help ? 9 * TS : 3.4 * TS;
      for (const r of trails) if (r.pts) for (let k = 0; k < r.pts.length - 1; k++) {
        const [x1, y1] = r.pts[k], [x2, y2] = r.pts[k + 1], off = trails.indexOf(r) * 4 - (trails.length - 1) * 2;
        for (let s = 0; s < 4; s++) {
          const u = k * 4 + s, w = Math.sin(u * 0.7 - time / 320) * 2.4 + off;
          const x = px(x1 + (x2 - x1) * s / 4) + (y2 !== y1 ? w : 0), y = px(y1 + (y2 - y1) * s / 4) + (x2 !== x1 ? w : 0);
          const a = Math.max(0, 1 - Math.hypot(x - d.x, y - d.y) / reach); if (!a) continue;
          ink.fillStyle(r.col, 0.16 * a); ink.fillCircle(x, y, 4); ink.fillStyle(r.col, 0.75 * a); ink.fillCircle(x, y, 1.3);
          if (!ui.busy && time > wordT && a > 0.45 && Math.random() < 0.03) { wordT = time + 650; word(x, y, r.words[Math.floor(Math.random() * r.words.length)], r.col); }
        }
      }
      if (trails.length && !ui.busy && time - sniffT > 2600) { sniffT = time; sfx('sniff'); }
      if (g.mode === 'listen' && !ui.busy) {
        // hold still to hear it. The closer, the quicker and brighter the clinking; the arc shows roughly where from
        still = d.body.velocity.length() > 1 ? 0 : still + delta;
        const dist = near(), k = Math.max(0, 1 - dist / (15 * TS));
        if (still > 450 && time > clinkT) {
          clinkT = time + 1500 - 1050 * k;
          note(74 + Math.round(k * 14)); setTimeout(() => { if (!over) note(79 + Math.round(k * 14)); }, 90);
          const it = goalIts[0], way = Math.atan2(it.y - d.y, it.x - d.x) + (Math.random() - 0.5) * (help ? 0.2 : 1);
          rings.push({ t: time, way, k });
        }
      }
      for (let n = rings.length - 1; n >= 0; n--) {
        const r = rings[n], age = (time - r.t) / 900; if (age > 1) { rings.splice(n, 1); continue; }
        const c = Phaser.Display.Color.GetColor(150 + 100 * r.k, 200, 255 - 130 * r.k);
        ink.lineStyle(1.5 + r.k * 2, c, (1 - age) * (0.4 + 0.6 * r.k)); ink.beginPath(); ink.arc(d.x, d.y, 34 - age * 20, r.way - 0.5, r.way + 0.5); ink.strokePath();
      }
    };
    scene.events.on('update', tick);

    const stop = (alive) => {
      if (over) return; over = true;
      scene.events.off('update', tick); scene.events.off('shutdown', dead); muffle(false); scene.gaveHunt = null;
      if (!alive) { cam.postFX?.clear(); return; }
      if (fxOn) cam.postFX.clear();
      ink.destroy(); scene.cameras.remove(cam2);
      d.setVelocity(0); d.anims.stop(); d.body.enable = false; col.destroy();
      z.body.enable = true; z.body.reset(z.x, z.y); scene.player = z; scene.dogActive = false; scene.dogIt.off = false; scene.lastSafe = { x: z.x, y: z.y };
      scene.trail = []; scene.dogParked = true; scene.focus = null;
      cam.startFollow(z, true, 0.15, 0.15);
    };
    const dead = () => stop(false); // she left through the menu: the case picks up again next time she's home
    scene.events.once('shutdown', dead);

    scene.gaveHunt = {
      hud: g.mode === 'listen' ? `Du er ${D()} · <b>stå stille</b>, og lyt · [E] undersøg` : g.mode === 'three' ? `Du er ${D()} · find sporet, der er <b>salt og lugter af ferie</b> · [E] undersøg` : `Du er ${D()} · følg duften · [E] undersøg`,
      async check(id) {
        if (id === g.spot) {
          sfx('dig'); await wait(250); sfx('wuf');
          await ui.say(null, [`${D()} stivner. Snuden peger. Halen er helt stille. <b>Her.</b>`, `${D()} sætter sig foran maskinen og nægter at flytte sig. <b>Her.</b> Helt sikkert her.`, `${D()} hopper op på sengen, lægger hovedet på skrå og prikker til lagnet med poten. <i>Klir.</i> <b>Her!</b>`][i]);
          sfx('clue'); stop(true); resolve(); return;
        }
        if (id === WH) { await ui.say(ME, `Nej, nej. Jeg siger ingenting, ${D()}. … Okay, én kløen bag øret. Men så heller ikke mere.`, WH); return; }
        const t = trails.find((r) => r.spot === id);
        if (t) { await ui.say(null, t.found()); return; }
        await ui.say(null, WRONG[wrong % WRONG.length]()); wrong++;
        if (wrong === 3) ui.toast(g.mode === 'listen' ? `${D()} spidser ører. Nu er lyden tydeligere.` : `${D()} tager en dyb indånding. Nu er duften tydeligere.`, 4000);
      },
    };
    const talk = [[ME, g.tease, WH]];
    ui.talk(talk).then(() => ui.toast(g.mode === 'listen' ? `Du er <b>${D()}</b>! Gå rundt med piletasterne. <b>Stå stille</b> for at høre, hvor det klirrer. Tryk <b>E</b> dér, hvor det er.`
      : g.mode === 'three' ? `Tre spor på én gang. Læs, hvad de dufter af, og følg det rigtige. <b>E</b> for at undersøge.`
        : `Du er <b>${D()}</b>! Følg duften med piletasterne, og tryk <b>E</b>, når du har fundet stedet.`, 8000));
  });
}

// ================= 2 · SHE FINDS IT FOR REAL =================
function findReal(i) {
  const g = GIFTS[i];
  return new Promise((resolve) => {
    let tries = 0, asked = 0;
    const m = ui.modal(`<h2>${D()} markerer: ${g.where}</h2>
      <div class="msg"><p>Nu er det din tur. ${g.look}</p><p class="gv-mute">Spillet venter. Skriv her, hvad du fandt, når du står med det i hånden.</p></div>
      <div class="gv-find"><label for="gv-in">Bevis ${i + 1} af 3 er …</label><input id="gv-in" autocomplete="off" maxlength="40" spellcheck="false"></div>
      <div class="gv-fb" role="status"></div>
      <div class="row"><button class="btn ghost gv-help">Jeg kan ikke finde det</button><button class="btn ok">Registrér bevis</button></div>`, 'gv-modal');
    const $ = (s) => m.box.querySelector(s), inp = $('input'), fb = $('.gv-fb');
    const good = async () => {
      window.removeEventListener('keydown', key, true); sfx('solved');
      m.box.innerHTML = `<h2>Bevis ${i + 1}: ${g.what}</h2><div class="gv-tag">${pic(g.id, 6)}<div><span>SAG 2026-1225 · BEVIS ${i + 1}/3</span><p>${g.clue}</p></div></div><div class="row"><button class="btn">${i < 2 ? 'Videre til næste spor' : 'Alle tre er fundet!'}</button></div>`;
      const btn = m.box.querySelector('.btn'); btn.focus(); btn.onclick = () => { m.close(); resolve(); };
    };
    const go = () => {
      const v = inp.value.trim().toLowerCase(); if (!v) { fb.textContent = 'Skriv, hvad du har fundet.'; inp.focus(); return; }
      if (g.match.test(v)) { good(); return; }
      tries++; sfx('wrong');
      fb.innerHTML = tries < 3 ? [`"Hmm," siger William. "Det er ikke det, jeg har gemt." Prøv igen.`, 'Prøv med det helt almindelige ord for det.'][tries - 1] : 'Er det alligevel det rigtige? <button class="btn small nod">William nikker 👍</button>';
      const nod = fb.querySelector('.nod'); if (nod) nod.onclick = good;
      inp.select();
    };
    // the keyboard belongs to the text field (the game must not walk around or open menus)
    const key = (e) => { e.stopPropagation(); if (e.key === 'Enter' && e.target === inp) { e.preventDefault(); go(); } };
    window.addEventListener('keydown', key, true);
    $('.ok').onclick = go;
    $('.gv-help').onclick = () => { fb.innerHTML = g.help[Math.min(asked++, g.help.length - 1)]; };
    inp.focus();
  });
}

// ================= 3 · THE MAP =================
function mapPuzzle(solved = false) {
  return new Promise((resolve) => {
    const put = solved ? Object.fromEntries(GIFTS.map((g) => [g.id, g.place])) : {}; // gift id → marker
    let sel = null, checks = 0, bad = new Set(), done = solved;
    const m = ui.modal(`<h2>Kortet over København</h2>
      <div class="gv-map"><div class="gv-mapbox"><img src="${mapUrl}" alt="Kort over København"><svg viewBox="0 0 100 100" preserveAspectRatio="none"></svg>
      <span class="gv-area" style="left:9%;top:25%">Frederiksberg</span><span class="gv-area" style="left:62%;top:73%">Amager</span><span class="gv-area" style="left:90%;top:22%">Øresund</span>
      <span class="gv-osm">© OpenStreetMap-bidragydere</span></div><div class="gv-side"></div></div>`, 'gv-mapmodal');
    const box = m.box.querySelector('.gv-mapbox'), side = m.box.querySelector('.gv-side'), svg = m.box.querySelector('svg');
    const marks = PLACES9.map((p, k) => {
      const b = document.createElement('button'), [x, y] = mapXY(p.at);
      b.className = 'gv-mark'; b.style.left = `${x}%`; b.style.top = `${y}%`; b.onclick = () => { if (done) return; sel = k; sfx('click'); render(); };
      box.append(b); return b;
    });
    const at = (k) => GIFTS.find((g) => put[g.id] === k);
    const render = (msg = '') => {
      marks.forEach((b, k) => {
        const g = at(k); b.innerHTML = g ? pic(g.id, 2) : k + 1; b.setAttribute('aria-label', `Vidne ${k + 1}${g ? `: ${g.what}` : ''}`);
        b.classList.toggle('sel', sel === k && !done); b.classList.toggle('has', !!g); b.classList.toggle('bad', !!g && bad.has(g.id)); b.classList.toggle('off', done && !g);
      });
      if (done) return;
      const p = PLACES9[sel];
      side.innerHTML = `<div class="gv-gifts">${GIFTS.map((g) => `<div class="gv-gift ${put[g.id] != null ? 'put' : ''}">${pic(g.id, 2)}<div><b>${g.what}${put[g.id] != null ? ` · vidne ${put[g.id] + 1}` : ''}</b><span>${g.clue}</span></div></div>`).join('')}</div>
        <div class="gv-wit">${p ? `<b>Vidne ${sel + 1}</b> <i>${p.who}</i><p>"${p.say}"</p><div class="gv-put">Sæt her: ${GIFTS.map((g) => `<button class="gv-pbtn ${put[g.id] === sel ? 'on' : ''}" data-g="${g.id}" title="${g.what}" aria-label="Sæt ${g.what} her">${pic(g.id, 2)}</button>`).join('')}</div>` : '<p>Klik på et tal på kortet for at høre vidnet. Sæt så hver ting dér, hvor den hører til.</p>'}</div>
        <div class="gv-fb" role="status">${msg}</div><button class="btn chk" ${GIFTS.every((g) => put[g.id] != null) ? '' : 'disabled'}>Tjek kortet</button>`;
      side.querySelectorAll('.gv-pbtn').forEach((b) => { b.onclick = () => {
        const id = b.dataset.g, other = at(sel);
        if (put[id] === sel) delete put[id]; else { if (other) { delete put[other.id]; bad.delete(other.id); } put[id] = sel; }
        bad.delete(id); sfx('thunk'); render();
      }; });
      side.querySelector('.chk').onclick = check;
    };
    const check = () => {
      const wrong = GIFTS.filter((g) => put[g.id] !== g.place);
      if (!wrong.length) { finish(); return; }
      checks++; sfx('wrong');
      const ok = 3 - wrong.length;
      if (checks < 3) render(`${ok === 0 ? 'Ingen af dem sidder rigtigt endnu.' : `${ok} af 3 sidder rigtigt. Men hvilke?`} ${D()} lægger hovedet på skrå.`);
      else { bad = new Set(wrong.map((g) => g.id)); render(NUDGE[wrong[0].id]); }
    };
    const finish = async () => {
      done = true; sel = null; bad.clear(); render();
      side.innerHTML = '<div class="gv-route"></div>';
      const list = side.firstChild, P = GIFTS.map((g) => mapXY(PLACES9[g.place].at));
      for (let i = 0; i < 3; i++) {
        if (!solved) await wait(i ? 1100 : 400);
        if (i) svg.innerHTML += `<line x1="${P[i - 1][0]}" y1="${P[i - 1][1]}" x2="${P[i][0]}" y2="${P[i][1]}" vector-effect="non-scaling-stroke"/>`;
        marks[GIFTS[i].place].classList.add('win'); if (!solved) sfx('clue');
        const g = GIFTS[i];
        list.insertAdjacentHTML('beforeend', `<div class="gv-stop"><span>${['Først', 'Så', 'Til sidst'][i]}</span><b>${g.title}</b><i>${g.name}, ${g.addr}</i></div>`);
      }
      if (!solved) { await wait(700); sfx('solved'); }
      side.insertAdjacentHTML('beforeend', `<button class="btn">${solved ? 'Luk' : 'Sikke en dag!'}</button>`);
      const b = side.querySelector('.btn'); b.focus(); b.onclick = () => { m.close(); resolve(); };
    };
    render();
    if (solved) finish();
  });
}

// ================= 4 · PETANQUE AGAINST WILLIAM =================
// ✏️ difficulty: WIN = points to win; AIM / DIST = how much William misses (bigger = easier for her); SWEEP = seconds for the power bar to go up
const WIN = 5, AIM = 0.05, DIST = 46, SWEEP = 1.5;
const PW = 760, PH = 300, ORG = { x: 44, y: 150 }, BR = 9, JR = 4;
const reach = (p) => 140 + p * 600; // power 0–1 → how far she throws
function petanque() {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>Petanque: ${N()} mod William</h2><div class="sub">Tættest på den lille gule kugle får point. Først til ${WIN}. <b>Taberen giver den første drink på Boulebar.</b></div>
      <div class="gv-score"></div><canvas class="gv-pet" width="${PW}" height="${PH}"></canvas><div class="gv-power"><i></i></div>
      <div class="gv-fb" role="status"></div><div class="row"><button class="btn ghost skip">Spring over</button></div>`, 'gv-petmodal');
    const $ = (s) => m.box.querySelector(s), cv = $('canvas'), g = cv.getContext('2d'), fb = $('.gv-fb'), bar = $('.gv-power i'), row = $('.row');
    const pts = { zille: 0, william: 0 };
    let balls = [], jack = null, left, turn = null, phase = 'wait', aim = 0, hold = null, last = performance.now(), raf = 0, first = 'zille', closed = false, keyAim = 0;
    // the gravel, drawn once
    const bg = document.createElement('canvas'); bg.width = PW; bg.height = PH; { const b = bg.getContext('2d'); b.fillStyle = '#b89a6c'; b.fillRect(0, 0, PW, PH);
      for (let k = 0; k < 2600; k++) { b.fillStyle = ['#a88a5c', '#c8ac80', '#9a7e54', '#d4bc94'][k % 4]; b.fillRect(Math.random() * PW | 0, Math.random() * PH | 0, 2, 2); }
      b.fillStyle = '#5a3a20'; b.fillRect(0, 0, PW, 8); b.fillRect(0, PH - 8, PW, 8); b.fillRect(PW - 8, 0, 8, PH); b.fillStyle = '#7a5230'; b.fillRect(0, 0, PW, 2); b.fillRect(0, PH - 8, PW, 2);
      b.strokeStyle = '#f4f1ea'; b.lineWidth = 2; b.beginPath(); b.arc(ORG.x, ORG.y, 20, 0, 7); b.stroke(); }
    const score = () => { $('.gv-score').innerHTML = `<span class="z">${N()} <b>${pts.zille}</b> <i>${'●'.repeat(left?.zille ?? 0)}</i></span><span class="w"><i>${'●'.repeat(left?.william ?? 0)}</i> <b>${pts.william}</b> William</span>`; };
    const dist = (b) => Math.hypot(b.x - jack.x, b.y - jack.y);
    const best = (who) => Math.min(Infinity, ...balls.filter((b) => b.who === who).map(dist));
    const round = () => {
      balls = []; jack = { x: 440 + Math.random() * 200, y: 80 + Math.random() * 140, vx: 0, vy: 0, r: JR, m: 0.18, jack: true }; left = { zille: 3, william: 3 }; next(first);
    };
    const next = (who) => {
      if (closed) return;
      if (!who) { // whoever is NOT closest throws, until both are out
        const z = best('zille'), w = best('william');
        who = z <= w ? 'william' : 'zille'; if (!left[who]) who = who === 'zille' ? 'william' : 'zille';
      }
      if (!left.zille && !left.william) { settle(); return; }
      turn = who; score();
      if (who === 'zille') { phase = 'aim'; fb.innerHTML = 'Din tur: peg med musen, <b>hold knappen nede</b>, og slip. (Eller ↑ ↓ og mellemrum.)'; } else { phase = 'wait'; fb.textContent = 'William kniber det ene øje i.'; setTimeout(will, 900); }
    };
    const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;
    const will = () => {
      if (closed) return;
      const k = 1 + Math.max(0, pts.william - pts.zille) * 0.2; // he gets a little careless when he leads
      const dx = jack.x - ORG.x, dy = jack.y - ORG.y;
      throwIt('william', Math.atan2(dy, dx) + gauss() * AIM * k, Math.hypot(dx, dy) + gauss() * DIST * k);
    };
    // through the air for the first part (no collisions), then it rolls out on the gravel
    const throwIt = (who, a, len) => {
      left[who]--; phase = 'fly'; score(); sfx('whoosh');
      balls.push({ who, x: ORG.x, y: ORG.y, a, len, air: len * 0.68, gone: 0, vx: 0, vy: 0, r: BR, m: 1 });
    };
    const DRAG = 170;
    const physics = (dt) => {
      const all = [...balls, jack]; let moving = false;
      for (const b of balls) if (b.air > b.gone) {
        moving = true; const s = 430 * dt; b.gone += s; b.x += Math.cos(b.a) * s; b.y += Math.sin(b.a) * s;
        if (b.gone >= b.air) { const v = Math.sqrt(2 * DRAG * Math.max(4, b.len - b.gone)); b.vx = Math.cos(b.a) * v; b.vy = Math.sin(b.a) * v; b.air = 0; sfx('thunk'); }
      }
      for (const b of all) {
        const v = Math.hypot(b.vx, b.vy); if (!v) continue; moving = true;
        const nv = Math.max(0, v - DRAG * dt); b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= nv / v; b.vy *= nv / v;
      }
      for (const b of all) if (!(b.air > b.gone)) { // the wooden edge
        const t = 8 + b.r;
        if (b.y < t) { b.y = t; b.vy = Math.abs(b.vy) * 0.4; } if (b.y > PH - t) { b.y = PH - t; b.vy = -Math.abs(b.vy) * 0.4; } if (b.x > PW - t) { b.x = PW - t; b.vx = -Math.abs(b.vx) * 0.4; } if (b.x < b.r) { b.x = b.r; b.vx = 0; }
      }
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
        const p = all[i], q = all[j]; if (p.air > p.gone || q.air > q.gone) continue;
        let dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy); const min = p.r + q.r; if (d >= min) continue;
        if (!d) { dx = 1; dy = 0; d = 1; } const nx = dx / d, ny = dy / d, M = p.m + q.m, push = min - d;
        p.x -= nx * push * q.m / M; p.y -= ny * push * q.m / M; q.x += nx * push * p.m / M; q.y += ny * push * p.m / M;
        const rel = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny; if (rel <= 0) continue;
        const J = 1.8 * rel / (1 / p.m + 1 / q.m); p.vx -= J * nx / p.m; p.vy -= J * ny / p.m; q.vx += J * nx / q.m; q.vy += J * ny / q.m; if (rel > 14) sfx('click');
      }
      return moving;
    };
    const settle = () => {
      const z = best('zille'), w = best('william'), win = z <= w ? 'zille' : 'william', n = balls.filter((b) => b.who === win && dist(b) < Math.max(z, w)).length;
      pts[win] += n; phase = 'wait'; first = win; score(); sfx(win === 'zille' ? 'clue' : 'wrong');
      fb.innerHTML = win === 'zille' ? `<b>${n} point til dig!</b> ${['William måler efter med en sko.', '"Der var en sten," siger William.', `${D()} logrer.`][Math.random() * 3 | 0]}` : `<b>${n} point til William.</b> ${['Han laver en lille dans. Du lader, som om du ikke ser det.', '"Handled," siger han. "Det sidder i håndledet."', `${D()} kigger skuffet på dig.`][Math.random() * 3 | 0]}`;
      const over = pts.zille >= WIN || pts.william >= WIN;
      if (!over) { row.innerHTML = '<button class="btn">Næste runde</button>'; const b = row.firstChild; b.focus(); b.onclick = () => { row.innerHTML = ''; round(); }; return; }
      const champ = pts.zille >= WIN ? 'zille' : 'william';
      if (champ === 'zille') sfx('cheer');
      fb.innerHTML = champ === 'zille' ? `🏆 <b>${pts.zille}–${pts.william}. Du vandt!</b> William giver den første drink på Boulebar.` : `<b>${pts.william}–${pts.zille} til William.</b> Du giver den første drink på Boulebar. Medmindre …`;
      row.innerHTML = '<button class="btn ghost re">Dobbelt eller kvit</button><button class="btn ok">Det er en aftale 🤝</button>';
      row.querySelector('.re').onclick = () => { pts.zille = pts.william = 0; row.innerHTML = ''; round(); };
      row.querySelector('.ok').onclick = () => finish(champ); row.querySelector('.ok').focus();
    };
    const power = () => { const t = ((performance.now() - hold) / 1000 / SWEEP) % 2; return t < 1 ? t : 2 - t; };
    const draw = () => {
      g.drawImage(bg, 0, 0);
      if (phase === 'aim') { g.strokeStyle = '#ffffff88'; g.lineWidth = 2; g.setLineDash([6, 8]); g.beginPath(); g.moveTo(ORG.x, ORG.y); g.lineTo(ORG.x + Math.cos(aim) * 230, ORG.y + Math.sin(aim) * 230); g.stroke(); g.setLineDash([]); }
      const disc = (x, y, r, c, l) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = l; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.35, r * 0.35, 0, 7); g.fill(); };
      if (jack) { g.fillStyle = '#0003'; g.beginPath(); g.arc(jack.x + 2, jack.y + 3, JR, 0, 7); g.fill(); disc(jack.x, jack.y, JR + 1, '#f2c02b', '#fff6c8'); }
      for (const b of balls) {
        const h = b.air > b.gone ? Math.sin((b.gone / b.air) * Math.PI) : 0;
        g.fillStyle = '#0004'; g.beginPath(); g.arc(b.x + 2 + h * 8, b.y + 3 + h * 26, BR, 0, 7); g.fill();
        disc(b.x, b.y - h * 26, BR * (1 + h * 0.45), b.who === 'zille' ? '#b83a5a' : '#4a6a96', b.who === 'zille' ? '#ffc0d0' : '#c4d8f4');
      }
    };
    const loop = (t) => {
      if (closed) return; raf = requestAnimationFrame(loop);
      let dt = Math.min(0.1, (t - last) / 1000); last = t;
      if (keyAim && phase === 'aim') aim = Math.max(-0.7, Math.min(0.7, aim + keyAim * dt * 0.5));
      if (phase === 'fly') { let mv = true; while (dt > 0 && mv) { mv = physics(Math.min(dt, 0.008)); dt -= 0.008; } if (!mv) { phase = 'wait'; setTimeout(() => { if (!closed) next(); }, 450); } }
      bar.style.width = hold ? `${power() * 100}%` : '0%'; draw();
    };
    const point = (e) => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * PW, y = (e.clientY - r.top) / r.height * PH; if (x > ORG.x + 10) aim = Math.max(-0.7, Math.min(0.7, Math.atan2(y - ORG.y, x - ORG.x))); };
    const down = () => { if (phase === 'aim' && !hold) hold = performance.now(); };
    const up = () => { if (!hold) return; const p = power(); hold = null; if (phase === 'aim') { throwIt('zille', aim, reach(p)); } };
    cv.onpointermove = point; cv.onpointerdown = (e) => { point(e); cv.setPointerCapture(e.pointerId); down(); }; cv.onpointerup = up; cv.onpointercancel = () => { hold = null; };
    const kd = (e) => { e.stopPropagation(); if (e.code === 'ArrowUp') { keyAim = -1; e.preventDefault(); } if (e.code === 'ArrowDown') { keyAim = 1; e.preventDefault(); } if (e.code === 'Space' && phase === 'aim') { e.preventDefault(); if (!e.repeat) down(); } };
    const ku = (e) => { if (e.code === 'ArrowUp' || e.code === 'ArrowDown') keyAim = 0; if (e.code === 'Space' && hold) { e.preventDefault(); up(); } };
    window.addEventListener('keydown', kd, true); window.addEventListener('keyup', ku, true);
    const finish = (r) => { closed = true; cancelAnimationFrame(raf); window.removeEventListener('keydown', kd, true); window.removeEventListener('keyup', ku, true); m.close(); resolve(r); };
    $('.skip').onclick = () => finish(null);
    if (import.meta.env.DEV || import.meta.env.VITE_PREVIEW) window.__pet = { get jack() { return jack; }, get phase() { return phase; }, pts, throwTo: (a, l) => { if (phase === 'aim') throwIt('zille', a, l); }, ORG }; // used by automated tests
    round(); raf = requestAnimationFrame(loop);
  });
}

// ================= 5 · THE GAVEBEVIS =================
async function drawBevis() {
  await document.fonts.load('40px VT323'); // the picture is drawn once, so the font must be there
  const map = new Image(); map.src = mapUrl; await map.decode();
  const W = 1240, H = 1580, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const T = (s, x, y, size, col = '#2a241b', al = 'left') => { g.font = `${size}px VT323, monospace`; g.fillStyle = col; g.textAlign = al; g.fillText(s, x, y); };
  g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#a3262a'; g.lineWidth = 8; g.strokeRect(28, 28, W - 56, H - 56); g.lineWidth = 2; g.strokeRect(44, 44, W - 88, H - 88);
  T('SAG 2026-1225 · DEN SIDSTE GAVE', W / 2, 106, 34, '#7a6a4c', 'center');
  T('GAVEBEVIS', W / 2, 210, 130, '#a3262a', 'center');
  T(`Til ${N()}: én hel dag med William`, W / 2, 272, 50, '#2a241b', 'center');
  GIFTS.forEach((s, i) => {
    const y = 330 + i * 206;
    g.fillStyle = '#fffaf0'; g.fillRect(84, y, W - 168, 186); g.fillStyle = '#a3262a'; g.fillRect(84, y, 10, 186);
    g.imageSmoothingEnabled = false; g.drawImage(paint(s.id, 6), 122, y + 27);
    T(['Først', 'Så', 'Til sidst'][i], 290, y + 46, 34, '#a3262a'); T(s.title, 290, y + 94, 54);
    T(`${s.name}, ${s.addr}`, 290, y + 132, 36, '#4a4030'); T(`Medbring: ${s.bring.toLowerCase()}`, 290, y + 166, 32, '#7a6a4c');
  });
  // the map with the three stops
  const mw = 620, mh = Math.round(mw * map.height / map.width), mx = 84, my = 962;
  g.drawImage(map, mx, my, mw, mh); g.strokeStyle = '#2a241b'; g.lineWidth = 4; g.strokeRect(mx, my, mw, mh);
  const P = GIFTS.map((s) => mapXY(PLACES9[s.place].at)).map(([x, y]) => [mx + x / 100 * mw, my + y / 100 * mh]);
  g.strokeStyle = '#ff5a52'; g.lineWidth = 5; g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
  P.forEach(([x, y], i) => { g.fillStyle = '#f4ecd8'; g.beginPath(); g.arc(x, y, 21, 0, 7); g.fill(); g.strokeStyle = '#a3262a'; g.lineWidth = 4; g.stroke(); T(String(i + 1), x + 1, y + 12, 38, '#a3262a', 'center'); });
  T('© OpenStreetMap-bidragydere', mx, my + mh + 24, 22, '#7a6a4c');
  const x = 744; const dr = f('drink');
  T('Dato', x, 1000, 34, '#a3262a'); T(DATE, x, 1046, 46);
  T('Gælder for', x, 1110, 34, '#a3262a'); T('2 personer', x, 1156, 46);
  T('Første drink på Boulebar', x, 1220, 34, '#a3262a');
  T(dr === 'zille' ? 'gives af William' : dr === 'william' ? `gives af ${N()}` : 'afgøres på banen', x, 1266, 46);
  T(dr === 'zille' || dr === 'william' ? '(afgjort i petanque)' : '', x, 1302, 32, '#7a6a4c');
  // signed
  T('William', x + 6, 1400, 64, '#23408a'); g.fillStyle = '#7a6a4c'; g.fillRect(x, 1412, 200, 2); T('Underskrift', x, 1440, 28, '#7a6a4c');
  const pw = (cx, cy, s) => { g.fillStyle = '#23408a'; g.beginPath(); g.ellipse(cx, cy + 10 * s, 15 * s, 12 * s, 0, 0, 7); g.fill(); [[-17, -4], [-7, -15], [7, -15], [17, -4]].forEach(([a, b]) => { g.beginPath(); g.ellipse(cx + a * s, cy + b * s, 5.5 * s, 7.5 * s, 0, 0, 7); g.fill(); }); };
  pw(x + 310, 1378, 1.3); g.fillStyle = '#7a6a4c'; g.fillRect(x + 230, 1412, 180, 2); T(`${D()}, vidne`, x + 230, 1440, 28, '#7a6a4c');
  T('Glædelig jul ♥', W / 2, 1516, 52, '#a3262a', 'center');
  return c;
}
async function bevis() {
  sfx('bag');
  const c = await drawBevis();
  return new Promise((resolve) => {
    const m = ui.modal('<div class="gv-paper"></div><div class="row"><button class="btn ghost dl">Gem som billede</button><button class="btn ok">Luk</button></div>', 'gv-bevis');
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Gavebevis til ${N()}: ${GIFTS.map((s) => `${s.title}, ${s.name}, ${s.addr}`).join('. ')}. Dato: ${DATE}.`);
    m.box.querySelector('.gv-paper').append(c); sfx('solved');
    m.box.querySelector('.dl').onclick = () => { const a = document.createElement('a'); a.download = 'Gavebevis.png'; a.href = c.toDataURL('image/png'); a.click(); };
    const ok = m.box.querySelector('.ok'); ok.focus({ preventScroll: true }); ok.onclick = () => { m.close(); resolve(); };
  });
}
