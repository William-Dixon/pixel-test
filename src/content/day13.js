// DAY 13 · Frederiksberg Centret · "Ringen"
// Emil lied about his night shift (day 5): he left Rigshospitalet at 22:18. Where did he go?
//   1. OUTSIDE (Falkoner Allé): Emil's brother Jonas hands over the key (d13_hi). Scrape the frost off (d13_frost).
//      Search the car: the torn receipt in the door pocket (d13_pocket), the guest pass for the goods yard (d13_pass),
//      the sat-nav (d13_nav: 30/11 Frederiksberg Centret, and 27/11 Sandby Strand – Maja's trip). Under the seat only
//      the dog can reach: an empty ring box (d13_box). Then the receipt jigsaw (d13_jig): Bodil Guldsmed, 22:40, order 2611.
//   2. INSIDE the centre at Christmas: the directory board → the right shop (d13_dir). The shop is shut: "Er lige ude i
//      centret" (d13_closed). Three people each remember one thing about Bodil:
//      the gift-wrapping stand (d13_wrap: red Christmas hat) · the lost boy, found by the dog (d13_boy: a bookshop bag) ·
//      the barista, after collecting cups (d13_c1–c4, d13_cups: cocoa, by the tree). Spot her in the crowd (d13_bodil).
//      Optional: the photo booth (d13_booth → the phone's album).
//   3. THE WORKSHOP behind the service door (d13_ws): four proofs – ring size 54 (d13_size), the engraving machine's log
//      23:41–23:52 (d13_engr), the corridor camera 22:38 / 23:12 / 00:05 (d13_cam), the night guard's log 22:31–00:12
//      (d13_gate). The timeline next to Maja's 23:40 and 23:54 (d13_time). Emil arrives; the ring from the safe (d13_emil) → solved.
// Fixed facts (agreed 13 Dec, see the project doc 15-day13-ringen-plan): staff door 22:15, car out 22:18 (day 5) → goods yard 22:31 →
// corridor 22:38 → ring bought 22:40 → Maja's sms "Tager snart hjem 💤" 23:12 (day 1) → engraving "Jeg lover. – E" 23:41–23:52 →
// out of the workshop 00:05 → out of the goods yard 00:12 → back at Rigshospitalet 00:24/00:30 (day 5).
import { ui } from '../ui.js';
import { state, flag, setFlag, currentDay } from '../state.js';
import { sfx } from '../audio.js';
import { drawPhoto } from './photos.js';

const T = 16;
const N = () => state.name || 'kriminalassistent';
const D = () => state.dog?.name || 'Hunden';
const BOSS = 'Birgitte Krogh', HB = 'Henrik Bach', EM = 'Emil Holt', JO = 'Jonas Holt', BO = 'Bodil', PE = 'Pernille', BA = 'Ali', VA = 'Mustafa', OS = 'Oskar', ME = 'Mette';
const solved = () => !!state.solved[13];
const f = (k) => solved() || flag(`d13_${k}`);
const set = (k) => setFlag(`d13_${k}`);
const carFinds = () => ['pocket', 'pass', 'nav', 'box'].filter(f).length;
const hints = () => ['wrap', 'boy', 'cups'].filter(f).length;
const proofs = () => ['size', 'engr', 'cam', 'gate'].filter(f).length;
const cups = () => [1, 2, 3, 4].filter((n) => f(`c${n}`)).length;
const today = () => currentDay() === 13 && !solved();
const sayT = (...a) => ui.say(...a).then(() => true);

export const music = null; // the areas pick their own (inside: 'centret')
export const NPCS = {
  outside: [{ id: 'jonas', name: JO, x: 3, y: 4, dir: 'down' }],
  inside: [
    { id: 'pernille', name: PE, x: 6, y: 8, dir: 'down' },
    { id: 'barista', name: BA, x: 25, y: 3, dir: 'down' },
    { id: 'oskar', name: OS, x: 13, y: 8, dir: 'down' },
    { id: 'shopA', key: 'shop1', name: 'Julekunde', x: 9, y: 6, dir: 'down' },
    { id: 'shopB', key: 'shop2', name: 'Julekunde', x: 20, y: 5, dir: 'left' },
    { id: 'shopC', key: 'shop3', name: 'Julekunde', x: 4, y: 12, dir: 'right' },
    { id: 'shopD', key: 'shop4', name: 'Julekunde', x: 22, y: 10, dir: 'up' },
    { id: 'shopE', key: 'shop5', name: 'Julekunde', x: 18, y: 12, dir: 'left' },
  ],
  vaerksted: [
    { id: 'bodil', name: BO, x: 11, y: 3, dir: 'down' },
    { id: 'natvagt', name: VA, x: 2, y: 2, dir: 'down' },
  ],
};
export const ALL_FLAGS = ['hi', 'hsms', 'frost', 'pocket', 'pass', 'nav', 'box', 'jig', 'dir', 'closed', 'wrap', 'boy', 'c1', 'c2', 'c3', 'c4', 'cups',
  'bodil', 'booth', 'ws', 'size', 'engr', 'cam', 'gate', 'time', 'emil'].map((k) => `d13_${k}`);

let A = null, SC = null;
let talkedOskar = false, cupQuest = false;
const cupsOn = () => cupQuest || cups() > 0;

// ---------- the line at the top ----------
export function hudText() {
  if (!today()) return null;
  let s;
  if (!f('jig')) s = !f('hi') ? 'Find Emils bil på Falkoner Allé. Hans bror står ved opgangen'
    : !f('frost') ? 'Skrab frosten af Emils bil'
      : `Ransag Emils bil · fund ${carFinds()}/4${f('box') || !f('pocket') ? '' : ` · noget under sædet? Spørg ${D()}`}`;
  else if (!f('dir')) s = A === 'inside' ? 'Find butikken fra kvitteringen på oversigtstavlen ved indgangen' : 'Gå ind i Frederiksberg Centret';
  else if (!f('closed')) s = 'Gå hen til Bodil Guldsmed';
  else if (!f('bodil')) s = hints() < 3 ? `Spørg folk i centret om Bodil · spor ${hints()}/3${cupsOn() && !f('cups') ? ` · kopper ${cups()}/4` : ''}` : 'Find Bodil i mængden ved juletræet';
  else if (!f('ws')) s = 'Gå med Bodil ind ad døren "Kun personale" (til højre)';
  else if (proofs() < 4) s = `Bevis Emils alibi i værkstedet · beviser ${proofs()}/4`;
  else if (!f('time')) s = 'Læg tidslinjen sammen med Bodil';
  else s = 'Tal med Emil';
  return `<span class="tag">Dag 13</span> · Ringen &nbsp;<span class="hud-where">➜ ${s}</span>`;
}
export function areaName() { return null; }

// ---------- drawing (sprites on top of the solid "Z" tiles) ----------
function tex(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, w, h), g = t.getContext();
  draw((x, y, ww, hh, c) => { g.fillStyle = c; g.fillRect(x, y, ww, hh); }, g); t.refresh();
}
function drawThings(scene) {
  tex(scene, 'd13_tree', 40, 46, (r) => { // the big Christmas tree in the middle of the centre
    r(17, 38, 6, 8, '#5a3a28'); r(12, 42, 16, 4, '#c0302a'); r(12, 42, 16, 1, '#ffd84a');
    const rows = [[18, 4, 4], [15, 8, 10], [12, 14, 16], [9, 20, 22], [6, 26, 28], [3, 32, 34]];
    rows.forEach(([x, y, w], i) => { r(x, y, w, 7, i % 2 ? '#1d4a35' : '#16352a'); r(x + 2, y, w - 4, 2, '#2b6249'); });
    r(18, 0, 4, 4, '#ffd84a'); r(19, -1, 2, 6, '#ffd84a');
    for (const [x, y, c] of [[16, 10, '#c0302a'], [23, 13, '#ffd84a'], [13, 17, '#6fb6ff'], [26, 19, '#c0302a'], [10, 24, '#ffd84a'], [20, 23, '#f1ead2'], [29, 27, '#6fb6ff'], [7, 30, '#c0302a'], [17, 31, '#ffd84a'], [33, 34, '#c0302a'], [24, 35, '#6fb6ff'], [12, 36, '#f1ead2']]) r(x, y, 2, 2, c);
    r(4, 40, 7, 6, '#3f6bd8'); r(4, 42, 7, 1, '#ffd84a'); r(30, 40, 8, 6, '#4a8f5a'); r(33, 40, 1, 6, '#c0302a'); // presents under the tree
  });
  tex(scene, 'd13_ctable', 16, 18, (r) => { r(2, 4, 12, 7, '#e9e3d0'); r(2, 4, 12, 2, '#f8f4ea'); r(7, 11, 2, 6, '#3a3f4c'); r(4, 16, 8, 2, '#3a3f4c'); r(4, 5, 3, 2, '#c99a5a'); r(10, 5, 2, 2, '#f1ead2'); });
  tex(scene, 'd13_wrap', 48, 26, (r) => { // the gift-wrapping stand
    r(0, 10, 48, 12, '#7a5536'); r(0, 10, 48, 2, '#c0302a'); r(0, 21, 48, 2, '#4f3622');
    r(2, 2, 44, 8, '#f1ead2'); r(2, 2, 44, 1, '#c0302a'); r(2, 9, 44, 1, '#c0302a');
    for (const [x, c, d] of [[4, '#c0302a', '#ffd84a'], [12, '#2e5a3a', '#f1ead2'], [36, '#3f6bd8', '#ffd84a']]) { r(x, 11, 7, 6, c); r(x + 3, 11, 1, 6, d); r(x, 13, 7, 1, d); }
    r(22, 12, 10, 3, '#e9e3d0'); r(22, 15, 10, 3, '#d8c79a');
  });
  tex(scene, 'd13_booth', 32, 34, (r) => { // the photo booth
    r(0, 0, 32, 34, '#2a2f3a'); r(1, 1, 30, 6, '#ffd84a'); r(3, 3, 26, 2, '#c0302a');
    r(2, 8, 16, 24, '#8a1f24'); for (let x = 3; x < 18; x += 3) r(x, 8, 1, 24, '#a8323a');
    r(20, 9, 10, 8, '#3a3f4c'); r(22, 11, 6, 4, '#9fc0ea'); r(20, 20, 10, 10, '#1b1d24'); r(21, 21, 8, 2, '#f1ead2'); r(21, 24, 8, 2, '#f1ead2'); r(21, 27, 8, 2, '#f1ead2');
  });
  tex(scene, 'd13_esc', 48, 48, (r) => { // the escalator to the first floor
    r(0, 0, 48, 48, '#3a3f4c'); r(4, 0, 40, 48, '#8b8f99'); for (let y = 2; y < 48; y += 4) r(6, y, 36, 2, '#5d626d');
    r(0, 0, 4, 48, '#c9cdd3'); r(44, 0, 4, 48, '#c9cdd3'); r(23, 0, 2, 48, '#c9cdd3');
  });
  tex(scene, 'd13_dir', 32, 20, (r) => { // the directory board
    r(14, 14, 4, 6, '#3a3f4c'); r(0, 0, 32, 15, '#1b2a4a'); r(1, 1, 30, 13, '#2b4a8a'); r(2, 2, 28, 2, '#f2c76b');
    for (let y = 5; y < 13; y += 2) { r(3, y, 10, 1, '#cfe6ff'); r(17, y, 10, 1, '#cfe6ff'); }
  });
  tex(scene, 'd13_cup', 6, 6, (r) => { r(0, 1, 5, 5, '#f1ead2'); r(0, 1, 5, 1, '#5a3a28'); r(1, 3, 3, 1, '#c0302a'); r(5, 2, 1, 2, '#f1ead2'); });
  tex(scene, 'd13_bench', 32, 18, (r) => { r(0, 4, 32, 6, '#7a5536'); r(0, 4, 32, 1, '#a07048'); r(0, 1, 32, 2, '#7a5536'); r(2, 10, 2, 6, '#3a3f4c'); r(28, 10, 2, 6, '#3a3f4c'); });
  // the workshop
  tex(scene, 'd13_wbench', 32, 20, (r) => { r(0, 4, 32, 10, '#7a5536'); r(0, 4, 32, 2, '#a07048'); r(1, 14, 3, 6, '#4f3622'); r(28, 14, 3, 6, '#4f3622'); r(4, 1, 4, 4, '#c9cdd3'); r(5, 0, 2, 2, '#fff2a8'); r(14, 5, 8, 3, '#2a2f3a'); r(15, 5, 2, 1, '#f2c76b'); r(25, 5, 4, 2, '#c0302a'); });
  tex(scene, 'd13_engraver', 32, 22, (r) => { r(0, 8, 32, 12, '#5d626d'); r(0, 8, 32, 2, '#8b8f99'); r(4, 0, 12, 10, '#3a3f4c'); r(6, 2, 8, 5, '#7ad17a'); r(7, 3, 6, 1, '#1b2a1b'); r(7, 5, 4, 1, '#1b2a1b'); r(20, 2, 3, 8, '#c9cdd3'); r(20, 10, 3, 2, '#f2c76b'); r(26, 12, 4, 4, '#22252b'); r(27, 13, 2, 2, '#c0302a'); });
  tex(scene, 'd13_safe', 16, 20, (r) => { r(1, 2, 14, 17, '#2a2f3a'); r(2, 3, 12, 15, '#3a3f4c'); r(6, 7, 5, 5, '#8b8f99'); r(8, 9, 1, 1, '#22252b'); r(12, 9, 1, 4, '#c9cdd3'); r(1, 19, 14, 1, '#14181f'); });
  tex(scene, 'd13_rings', 48, 18, (r) => { r(0, 4, 48, 10, '#1b2a3a'); r(0, 4, 48, 2, '#cfe6ff66'); r(1, 14, 46, 4, '#3a2418'); for (let x = 4; x < 46; x += 6) { r(x, 7, 3, 3, '#f2c76b'); r(x + 1, 8, 1, 1, '#1b2a3a'); } r(36, 0, 2, 7, '#c9cdd3'); r(35, 0, 4, 1, '#c9cdd3'); });
}

function placeSprites(scene) {
  drawThings(scene);
  const add = (k, x, y, d = 9) => scene.add.image(x, y, k).setDepth(d);
  if (A === 'inside') {
    add('d13_tree', 16 * T, 6 * T + 8, 10 + (8 * T) / 1000); // in front of her when she's behind it
    const lights = scene.addGlow(16 * T, 7 * T, 1.4, 0.3, 0xffd27a);
    scene.tweens.add({ targets: lights, alpha: 0.18, yoyo: true, repeat: -1, duration: 1600 });
    add('d13_ctable', 24 * T + 8, 6 * T + 6); add('d13_ctable', 27 * T + 8, 6 * T + 6);
    add('d13_wrap', 6 * T + 8, 9 * T + 6);
    add('d13_booth', 30 * T, 3 * T - 2, 9.2);
    add('d13_esc', 28 * T + 8, 11 * T + 8, 8);
    add('d13_dir', 11 * T, 12 * T + 6);
    // the shop signs over the windows
    const sign = (x, y, txt, col = '#f1ead2', bg = '#3a3f4c') => scene.add.text(x, y, txt, { fontFamily: 'VT323', fontSize: '7px', color: col, backgroundColor: bg, padding: { x: 2, y: 0 } }).setOrigin(0.5).setResolution(4).setDepth(6);
    sign(2.5 * T + 8, T + 10, 'BOGHANDLEN'); sign(7.5 * T + 8, T + 10, 'MODE'); sign(13.5 * T + 8, T + 10, '◆ BODIL GULDSMED', '#f2c76b', '#1b2a3a');
    sign(19.5 * T + 8, T + 10, 'LEGETØJ'); sign(25 * T + 8, T + 10, 'KAFFEBAREN', '#f1ead2', '#5a3a28'); sign(30 * T, T + 10, 'FOTO', '#22252b', '#ffd84a');
    sign(31 * T - 2, 10 * T + 10, 'KUN PERSONALE', '#22252b', '#f2d13a').setAngle(-90).setDepth(12);
    sign(6 * T + 8, 9 * T + 15, 'JULEINDPAKNING · 20 KR', '#f1ead2', '#c0302a').setDepth(9.5);
    // the cups people left around (the barista's quest)
    CUPS.forEach(([x, y], i) => {
      if (f(`c${i + 1}`) || f('cups')) return;
      const img = add('d13_cup', x * T + 8, y * T + 10, 9.5);
      const it = { id: `cup${i + 1}`, x: x * T + 8, y: y * T + 8, label: 'En kop', off: !cupsOn(), img };
      scene.interactables.push(it); cupIts[i] = it;
    });
  }
  if (A === 'vaerksted') {
    add('d13_wbench', 10 * T, 2 * T + 8); add('d13_engraver', 14 * T, 2 * T + 6); add('d13_safe', 17 * T + 8, 2 * T + 6); add('d13_rings', 11 * T + 8, 5 * T + 6);
    const lamp = scene.addGlow(9 * T + 4, 2 * T + 4, 0.7, 0.4, 0xfff2a8);
    scene.tweens.add({ targets: lamp, alpha: 0.3, yoyo: true, repeat: -1, duration: 2000 });
    scene.addGlow(14 * T - 6, 2 * T + 4, 0.35, 0.4, 0x7ad17a); // the engraver's little green screen
  }
}
const CUPS = [[9, 4], [20, 8], [3, 11], [24, 13]];
let cupIts = [];

// ---------- arriving ----------
export function onEnter(area, scene) {
  A = area; SC = scene; cupIts = [];
  placeSprites(scene);
  for (const id of ['shopA', 'shopB', 'shopC', 'shopD', 'shopE']) scene.npcWander(id, 2);
  if (area === 'inside') {
    if (f('boy')) { const o = scene.npc('oskar'); if (o) hideNpc(scene, 'oskar'); }
    if (today() && f('bodil') && !f('ws')) { // Bodil waits by the service door
      scene.addNpc('bodil', 29, 11, 'left', 'bodil_m', BO);
    }
  }
  if (area === 'vaerksted') {
    if (solved() || f('emil')) { scene.addNpc('emil', 13, 4, 'left', 'emil', EM); }
  }
  if (area === 'outside') {
    scene.add.text(15 * T, T * 0.55, 'FREDERIKSBERG CENTRET', { fontFamily: 'VT323', fontSize: '9px', color: '#f2c76b', backgroundColor: '#1b1d24', padding: { x: 3, y: 0 } }).setOrigin(0.5).setResolution(4).setDepth(6);
    scene.add.text(26.5 * T, 2 * T + 6, 'VARELEVERING', { fontFamily: 'VT323', fontSize: '6px', color: '#22252b', backgroundColor: '#f2d13a', padding: { x: 2, y: 0 } }).setOrigin(0.5).setResolution(4).setDepth(6);
    if (today() && !f('jig')) { // a marker over Emil's car until it's searched
      const mk = scene.add.image(4 * T, 6 * T - 6, 'mark').setDepth(30);
      scene.tweens.add({ targets: mk, y: mk.y - 4, yoyo: true, repeat: -1, duration: 500 });
    }
    if (today() && !f('hsms')) scene.time.delayedCall(1800, async () => {
      if (SC !== scene || ui.busy) return;
      set('hsms');
      await ui.talk([
        [null, '📱 En sms fra Henrik:'],
        [HB, '"Krogh siger, du kigger på kæresten igen. Godt. Man skal lukke alle døre, før man kan se, hvilken der står åben. – H."', 'henrik'],
      ]);
      ui.toast(`Emils bil er den blå til venstre. Hans bror står ved opgangen.`, 5000);
    });
  }
  if (area === 'inside' && today() && f('jig') && !f('dir')) scene.time.delayedCall(900, () => { if (SC === scene && !ui.busy) ui.toast('Oversigtstavlen står lige til venstre for indgangen.', 4500); });
  if (area === 'vaerksted' && today() && !f('ws')) scene.time.delayedCall(700, () => { if (SC === scene && !ui.busy) workshopIntro(); });
}
function hideNpc(scene, id) {
  const n = scene.npc(id); if (!n) return;
  n.body.enable = false; const i = scene.interactables.indexOf(n.it); if (i >= 0) scene.interactables.splice(i, 1); n.setVisible(false); n.mode = null;
}

// ---------- doors ----------
export const gated = (door) => today() && ((A === 'outside' && door.to === 'inside') || (A === 'inside' && door.to === 'vaerksted'));
export async function gate(scene, target) {
  if (target.area === 'inside' && A === 'outside') {
    if (f('jig')) return true;
    await ui.say(null, f('hi') ? 'Bilen først. Den står lige her, og den er det eneste spor, du har.' : `Bilen først. Emils bror står ved opgangen til venstre, ${N()}.`);
    return false;
  }
  if (target.area === 'vaerksted') {
    if (f('bodil')) return true;
    await ui.say(null, 'En grå dør med et gult skilt: KUN PERSONALE. Den er låst. Bag den summer et ventilationsanlæg.');
    return false;
  }
  return true;
}

// ---------- the dog's jobs ----------
export function dogAction(scene) {
  if (!today()) return null;
  if (A === 'outside' && f('frost') && !f('box')) return { label: `${D()}, snus under sædet! 👃`, run: () => dogUnderSeat(scene) };
  if (A === 'inside' && f('closed') && talkedOskar && !f('boy')) return { label: `${D()}, snus til handsken! 👃`, run: () => dogFindMum(scene) };
  return null;
}

// ================= OUTSIDE: the car =================
export async function interact(id, ctx) {
  if (A === 'outside') return interactOutside(id, ctx);
  if (A === 'inside') return interactInside(id, ctx);
  if (A === 'vaerksted') return interactWorkshop(id, ctx);
  return false;
}

async function interactOutside(id) {
  if (id === 'jonas') return jonas();
  if (id === 'car') return car();
  return false;
}

async function jonas() {
  if (!today()) return sayT(JO, solved() ? 'Han ringede i går aftes. Han lød … glad. For første gang i to uger.' : 'Hej. Jeg venter bare på en pakke.', 'jonas');
  if (!f('hi')) {
    await ui.talk([
      [JO, 'Du er fra politiet, ikke? Krogh ringede. Jeg er Jonas. Emils bror.', 'jonas'],
      [JO, 'Han sover på min sofa, siden … ja. Han er på arbejde nu. Det er hans bil, den blå.', 'jonas'],
      [N(), 'Han kørte fra Rigshospitalet kl. 22:18 mandag aften. Han vil ikke sige hvorhen.'],
      [JO, 'Nej. Det vil han heller ikke sige til mig.', 'jonas'],
      [JO, '… Hør. Han har ikke gjort noget forkert. Ikke på den måde.', 'jonas'],
      [null, 'Jonas fisker en bilnøgle op af lommen og tøver et øjeblik, før han rækker den til dig.'],
      [JO, 'Ruderne er frosset til. Der er en skraber i handskerummet. Inde i bilen, selvfølgelig.', 'jonas'],
    ]);
    set('hi'); sfx('unlock');
    ui.toast('Du har bilnøglen. Gå hen til den blå bil, og tryk E.', 4500);
    return true;
  }
  return sayT(JO, f('jig') ? 'Fandt du noget? … Nej, du skal ikke sige det. Det er nok bedst, jeg ikke ved det.' : 'Tag dig god tid. Han kommer først hjem efter midnat.', 'jonas');
}

async function car() {
  if (!today()) { await ui.say(null, solved() ? 'Emils blå bil. Ruderne er frosset til igen.' : 'En blå bil. Nummerpladen: DK 33 019. Ruderne er frosset til.'); return true; }
  if (!f('hi')) { await ui.say(null, 'En blå bil. Nummerpladen: DK 33 019. Emils bil. Den er låst, og ruderne er frosset helt til.'); return true; }
  if (!f('frost')) { if (!(await frostGame())) return true; set('frost'); await ui.say(N(), 'Sådan. Nu kan jeg se ind. Lad os se, hvad du har i bilen, Emil.'); }
  if (!f('jig')) {
    if (carFinds() < 4) await carSearch();
    if (carFinds() === 4 && !f('jig')) {
      await ui.say(null, 'Du sætter dig ind på passagersædet og lægger stykkerne fra dørlommen på instrumentbrættet.');
      if (await jigsaw()) {
        set('jig');
        await ui.talk([
          [N(), 'Bodil Guldsmed. Frederiksberg Centret. Kl. 22:40. En ring i størrelse 54 med gravering.'],
          [N(), 'Og et gæstekort til vareleveringen kl. 22:31. Han parkerede lige her bag centret.'],
          [N(), 'Han købte en ring. Mandag aften. Mens Maja var til fest på taget.'],
        ]);
        ui.toast('Gå ind i Frederiksberg Centret, og find butikken. Kvitteringen ligger på tavlen [T].', 5500);
      }
    }
    return true;
  }
  await ui.say(null, 'Emils bil. Du har allerede været hele vejen rundt i den.');
  return true;
}

// ----- the frost on the windscreen: drag to scrape -----
function frostGame() {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>Frosten</h2><div class="sub">Forruden er helt hvid. Træk med musen (eller fingeren) for at skrabe den fri.</div>
      <div class="d13-frost"><div class="d13-car">${carViewSVG(false)}</div><canvas width="560" height="250"></canvas></div>
      <div class="d13-bar"><i></i></div><div class="row"><button class="btn ghost later">Senere</button></div>`, 'd13');
    const cv = m.box.querySelector('canvas'), g = cv.getContext('2d'), bar = m.box.querySelector('.d13-bar i');
    // the ice: white with crystals
    g.fillStyle = '#e8f0f8'; g.fillRect(0, 0, 560, 250);
    for (let i = 0; i < 900; i++) { g.fillStyle = ['#ffffff', '#d4e2f0', '#c4d6ea', '#f4f8fc'][i % 4]; g.fillRect((i * 97) % 560, (i * 53) % 250, 2 + (i % 3), 1 + (i % 2)); }
    g.fillStyle = '#9ab0c8'; g.font = '22px VT323'; g.fillText('isskraber ligger i handskerummet …', 140, 130);
    let down = false, last = 0, done = false;
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 560 / r.width, (e.clientY - r.top) * 250 / r.height]; };
    const scrape = (e) => {
      if (!down || done) return;
      const [x, y] = pos(e);
      g.globalCompositeOperation = 'destination-out'; g.fillRect(x - 26, y - 12, 52, 24); g.globalCompositeOperation = 'source-over';
      const t = performance.now(); if (t - last > 90) { sfx('scrape'); last = t; check(); }
    };
    const check = () => {
      const d = g.getImageData(0, 0, 560, 250).data; let clear = 0, n = 0;
      for (let i = 3; i < d.length; i += 4 * 37) { n++; if (d[i] < 40) clear++; }
      const p = clear / n; bar.style.width = `${Math.min(100, Math.round(p / 0.7 * 100))}%`;
      if (p >= 0.7) { done = true; g.clearRect(0, 0, 560, 250); sfx('clue'); setTimeout(() => { m.close(); resolve(true); }, 500); }
    };
    cv.addEventListener('pointerdown', (e) => { down = true; cv.setPointerCapture(e.pointerId); scrape(e); });
    cv.addEventListener('pointermove', scrape);
    cv.addEventListener('pointerup', () => { down = false; });
    m.box.querySelector('.later').onclick = () => { m.close(); resolve(false); };
  });
}

// what you see through the windscreen / inside the car
function carViewSVG(inside) {
  const found = (k) => f(k);
  return `<svg viewBox="0 0 560 250" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
    <rect width="560" height="250" fill="#141a26"/><rect y="0" width="560" height="120" fill="#20304a"/>
    <g fill="#ffd27a" opacity=".7"><rect x="40" y="40" width="10" height="16"/><rect x="70" y="30" width="10" height="16"/><rect x="420" y="36" width="10" height="16"/><rect x="470" y="46" width="10" height="16"/></g>
    <rect x="0" y="120" width="560" height="130" fill="#2a2f3a"/><rect x="0" y="120" width="560" height="10" fill="#3a3f4c"/>
    <circle cx="150" cy="190" r="46" fill="none" stroke="#14181f" stroke-width="12"/><rect x="146" y="150" width="8" height="40" fill="#14181f"/>
    <rect x="250" y="140" width="80" height="44" fill="#0b0f17"/><rect x="254" y="144" width="72" height="36" fill="${inside ? '#1e3a5a' : '#0b0f17'}"/>
    ${inside ? '<text x="290" y="167" text-anchor="middle" font-family="VT323" font-size="16" fill="#9fd0ff">GPS</text>' : ''}
    ${found('pass') ? '' : '<rect x="360" y="126" width="60" height="26" fill="#f1ead2" transform="rotate(-6 390 139)"/><rect x="366" y="132" width="40" height="4" fill="#c0302a" transform="rotate(-6 390 139)"/>'}
    <rect x="430" y="170" width="100" height="40" fill="#22262e"/><rect x="474" y="186" width="12" height="4" fill="#5d626d"/>
    ${inside ? `<rect x="10" y="150" width="60" height="90" fill="#1b1f28"/>${found('pocket') ? '' : '<rect x="22" y="170" width="20" height="14" fill="#f1ead2" transform="rotate(12 32 177)"/>'}` : ''}
  </svg>`;
}

// ----- searching the car: hotspots -----
function carSearch() {
  return new Promise((resolve) => {
    const spots = [
      { k: 'pocket', label: 'Dørlommen', x: 2, y: 58 },
      { k: 'pass', label: 'Instrumentbrættet', x: 64, y: 48 },
      { k: 'nav', label: 'GPS’en', x: 44, y: 58 },
      { k: 'glove', label: 'Handskerummet', x: 80, y: 70 },
      { k: 'seat', label: 'Under sædet', x: 18, y: 88 },
      { k: 'back', label: 'Bagsædet', x: 44, y: 6 },
    ];
    const m = ui.modal(`<h2>Emils bil</h2><div class="sub">Klik på det, du vil undersøge.</div>
      <div class="d13-carin"><div class="d13-car">${carViewSVG(true)}</div>${spots.map((s) => `<button class="d13-spot" data-k="${s.k}" style="left:${s.x}%;top:${s.y}%">${s.label}</button>`).join('')}</div>
      <div class="d13-note"></div><div class="row"><span class="d13-count"></span><button class="btn ghost done">Stig ud</button></div>`, 'd13 wide');
    const b = m.box, note = b.querySelector('.d13-note');
    const draw = () => {
      b.querySelectorAll('.d13-spot').forEach((x) => x.classList.toggle('found', f(x.dataset.k)));
      b.querySelector('.d13-count').textContent = `Fund: ${carFinds()}/4`;
      b.querySelector('.d13-car').innerHTML = carViewSVG(true);
    };
    const TEXT = {
      pocket: () => { set('pocket'); sfx('paper'); return '<b>Dørlommen.</b> Små stykker papir, knuget sammen til en kugle. En kvittering, revet i stykker. Nogen har ikke villet have, at den blev fundet. Du samler stykkerne.'; },
      pass: () => { set('pass'); sfx('clue'); return '<div class="d13-pass"><small>FREDERIKSBERG CENTRET</small><b>GÆSTEKORT · VARELEVERING</b><span>Dato: 30/11 · Ind: 22:31</span><span>Gæst hos: <i>Bodil G.</i></span><span>Udleveret af: <i>M. (nattevagt)</i></span></div>Et gæstekort til vareleveringen bag centret. Han parkerede altså <b>her</b>, mandag aften kl. 22:31.'; },
      nav: () => { set('nav'); sfx('beep'); return `<div class="d13-gps"><b>SENESTE DESTINATIONER</b><span>30/11 22:19 · Frederiksberg Centret, varelevering</span><span>27/11 19:31 · Sandby Strand, parkeringspladsen</span><span>24/11 07:48 · Rigshospitalet, P-hus</span></div>Mandag kl. 22:19, ét minut efter han kørte fra Rigshospitalet: <b>Frederiksberg Centret</b>. Og fredag 27/11: Sandby Strand. Det var Maja, der lånte bilen den aften.`; },
      glove: () => 'Handskerummet: en isskraber (ja, tak, Jonas), plaster, en pose lakrids og et parkeringskort til Rigshospitalet.',
      seat: () => (f('box') ? 'Under sædet er der kun krummer nu.' : `Der ligger noget langt inde under førersædet. Din hånd kan ikke nå det, og det er bælgmørkt. <b>En snude kunne måske.</b> (Luk bilen, og spørg ${D()}.)`),
      back: () => 'Bagsædet. En tom papkop: "Ruths Kiosk · Sandby Strand". Og et langt, mørkt hår på sædet. Maja var her fredag 27/11.',
    };
    b.querySelectorAll('.d13-spot').forEach((x) => { x.onclick = () => { sfx('click'); note.innerHTML = TEXT[x.dataset.k](); draw(); if (carFinds() === 4) note.innerHTML += '<p><b>Det var vist alt. Nu mangler kun kvitteringen at blive samlet.</b></p>'; }; });
    b.querySelector('.done').onclick = () => { m.close(); resolve(); };
    draw();
  });
}

// ----- the dog under the seat -----
function dogUnderSeat(scene) {
  return new Promise((res) => {
    ui.toast(`${D()} trisser hen til bilen …`, 2500);
    scene.dogGoTo([[5, 5], [4, 5]], () => {
      ui.busy = true;
      const d = scene.dog; d.setFrame(0); sfx('sniff');
      scene.tweens.add({ targets: d, y: d.y + 8, alpha: 0.4, duration: 600, yoyo: true, hold: 1100, onComplete: async () => {
        sfx('wuf'); scene.dogParked = false; scene.trail = [];
        ui.busy = false;
        await ui.say(null, `${D()} kravler ind under førersædet. Halen logrer i døråbningen. Så kommer ${D()} baglæns ud med noget lille og blødt i munden.`);
        set('box'); sfx('clue');
        await ui.message('Under sædet', `<div class="d13-box"><svg viewBox="0 0 200 120" shape-rendering="crispEdges"><rect width="200" height="120" fill="#141a26"/><rect x="60" y="54" width="80" height="44" fill="#1b2a5a"/><rect x="60" y="54" width="80" height="6" fill="#2b3d7a"/><rect x="64" y="22" width="72" height="34" fill="#22306a" transform="rotate(-18 64 56)"/><rect x="82" y="66" width="36" height="20" fill="#0f1a3a"/><rect x="97" y="72" width="6" height="6" fill="#141a26"/></svg></div>
          <p>En lille æske af mørkeblåt fløjl. <b>Den er tom.</b> I midten er der et smalt hak i fløjlet, hvor en ring har siddet.</p>`);
        await ui.say(N(), `En ringæske. Godt fundet, ${D()}.`);
        res();
      } });
    });
  });
}

// ----- the receipt jigsaw: 12 pieces, two are lost (coffee) -----
const RECEIPT_LINES = [
  ['◆ BODIL GULDSMED ◆', 'Frederiksberg Centret, st.'],
  ['Tlf. 38 14 20 06', 'CVR 31 55 20 19'],
  ['30.11.2026  kl. 22:40', 'Ordre nr. 2611'],
  ['1 × Ring, 14 kt. guld', 'str. 54 · m. gravering'],
  ['I ALT  DKK  ▒▒▒▒▒▒', 'Betalt: Dankort'],
  ['Afhentes: 30.11 i aften', 'TAK FOR BESØGET ✦'],
];
function receiptSVG(w = 240, h = 360) {
  const lines = RECEIPT_LINES.map(([a, b], i) => `<text x="${w / 2}" y="${i * 60 + 26}" text-anchor="middle" font-size="${i === 0 ? 19 : 17}" ${i === 0 ? 'font-weight="bold"' : ''}>${a}</text><text x="${w / 2}" y="${i * 60 + 48}" text-anchor="middle" font-size="15">${b}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#f8f4ea"/><g font-family="Courier New, monospace" fill="#2a241b">${lines}</g>
    <path d="M0 ${h - 2}${Array.from({ length: 24 }, (_, i) => `L${i * 10 + 5} ${h - 6}L${i * 10 + 10} ${h - 2}`).join('')}" fill="none" stroke="#c9c2ad"/></svg>`;
}
const MISSING = [0, 9]; // piece 0 (the top left: "◆ BODIL G…") and piece 9 (the amount) are lost to Emil's coffee
const STAIN = (x, y) => `<rect x="${x}" y="${y}" width="120" height="60" fill="#141a26"/><ellipse cx="${x + 60}" cy="${y + 30}" rx="50" ry="22" fill="#5a3a22" opacity=".55"/><ellipse cx="${x + 52}" cy="${y + 26}" rx="30" ry="12" fill="#3a2418" opacity=".5"/>`;
// the receipt as she has it: two pieces missing
export function receiptKept() {
  return receiptSVG().replace('</svg>', `${STAIN(0, 0)}${STAIN(120, 240)}</svg>`);
}
function jigsaw() {
  return new Promise((resolve) => {
    const PW = 120, PH = 60, url = `url('data:image/svg+xml,${encodeURIComponent(receiptSVG()).replace(/'/g, '%27')}')`;
    const ids = [...Array(12).keys()].filter((i) => !MISSING.includes(i));
    const order = ids.slice().sort((a, b) => ((a * 7 + 3) % 11) - ((b * 7 + 3) % 11));
    const m = ui.modal(`<h2>Kvitteringen</h2><div class="sub">Træk stykkerne på plads. To af dem er væk – kaffe, ser det ud til.</div>
      <div class="d13-jig"><div class="d13-board">${[...Array(12).keys()].map((i) => `<div class="d13-cell ${MISSING.includes(i) ? 'gone' : ''}" data-i="${i}"></div>`).join('')}</div>
      <div class="d13-tray">${order.map((i) => `<div class="d13-pc" data-i="${i}" style="background-image:${url};background-size:240px 360px;background-position:${-(i % 2) * PW}px ${-Math.floor(i / 2) * PH}px;transform:rotate(${((i * 37) % 13) - 6}deg)"></div>`).join('')}</div></div>
      <div class="cf-feedback"></div><div class="row"><button class="btn ghost later">Senere</button></div>`, 'd13 wide');
    const b = m.box, board = b.querySelector('.d13-board');
    let placed = 0;
    b.querySelectorAll('.d13-pc').forEach((pc) => {
      pc.addEventListener('pointerdown', (e) => {
        if (pc.classList.contains('ok')) return;
        e.preventDefault(); pc.setPointerCapture(e.pointerId);
        const r0 = pc.getBoundingClientRect(), ox = e.clientX - r0.left, oy = e.clientY - r0.top;
        pc.classList.add('drag'); sfx('paper');
        const move = (ev) => { pc.style.left = `${ev.clientX - ox}px`; pc.style.top = `${ev.clientY - oy}px`; };
        move(e);
        const up = (ev) => {
          pc.removeEventListener('pointermove', move); pc.removeEventListener('pointerup', up);
          pc.classList.remove('drag'); pc.style.left = pc.style.top = '';
          const i = +pc.dataset.i, cell = board.querySelector(`[data-i="${i}"]`), cr = cell.getBoundingClientRect();
          const cx = ev.clientX - ox + PW / 2, cy = ev.clientY - oy + PH / 2;
          if (cx > cr.left - 22 && cx < cr.right + 22 && cy > cr.top - 18 && cy < cr.bottom + 18) {
            cell.append(pc); pc.classList.add('ok'); pc.style.transform = 'none'; sfx('click'); placed++;
            if (placed === ids.length) {
              sfx('clue');
              b.querySelector('.cf-feedback').innerHTML = '<b>Kvitteringen er samlet.</b> Beløbet er væk under en kaffeplet, men resten kan læses.';
              b.querySelector('.later').textContent = 'Læg den i lommen';
              b.querySelector('.later').classList.remove('ghost');
              b.querySelector('.later').onclick = () => { m.close(); resolve(true); };
            }
          } else if (cx > board.getBoundingClientRect().left && cx < board.getBoundingClientRect().right) { sfx('wrong'); }
        };
        pc.addEventListener('pointermove', move); pc.addEventListener('pointerup', up);
      });
    });
    b.querySelector('.later').onclick = () => { m.close(); resolve(false); };
  });
}

// ================= INSIDE the centre =================
async function interactInside(id) {
  switch (id) {
    case 'directory': return directory();
    case 'golddoor': case 'gold': return goldDoor(id);
    case 'pernille': case 'wrap': return pernille();
    case 'barista': return barista();
    case 'oskar': return oskar();
    case 'mette': return mette();
    case 'tree': return tree();
    case 'booth': return booth();
    case 'bodil_m': return sayT(BO, 'Kom. Døren lige her. Kun personale – men i aften er du personale.', 'bodil');
    case 'service': return sayT(null, f('bodil') ? 'Døren til gangen bag butikkerne. Bodil har låst den op.' : 'En grå dør: KUN PERSONALE. Den er låst.');
    case 'shopA': return shopper('shop1', ['Jeg leder efter en gave til min svigermor. Hun har alt. Hun har to af alt.', 'Har du set, hvad en kogebog koster i år?']);
    case 'shopB': return shopper('shop2', ['Undskyld, ved du, hvor toilettet er? … Nej, vel?', 'Jeg har gået rundt herinde i tre timer. Jeg har købt én sok.']);
    case 'shopC': return shopper('shop3', ['Min kæreste siger, hun ikke vil have noget i år. Det er en fælde, ikke?', 'Nissen ved indgangen gav mig fem pebernødder. Jeg tror, han kan lide mig.']);
    case 'shopD': return shopper('shop4', ['Rulletrappen kører den forkerte vej. Igen.', 'Guldsmeden? Hun har så flotte ting. Og priser derefter.']);
    case 'shopE': return shopper('shop5', ['Er du fra politiet? Du har den der … politimine.', `Sikke en sød hund. Hvad hedder den? ${D()}? Selvfølgelig gør den det.`]);
  }
  if (id.startsWith('cup')) return pickCup(+id.slice(3));
  return false;
}
async function shopper(key, lines) { await ui.say('Julekunde', lines[Math.floor(Math.random() * lines.length)], key); return true; }

// ----- the directory board -----
const SHOPS = [
  ['Boghandlen', '📚', '38 14 11 20', 'st.'], ['Guldsmeden Holm', '◇', '38 14 26 00', '1. sal'], ['Mode & Mere', '👗', '38 14 30 41', 'st.'],
  ['Bodil Guldsmed', '◆', '38 14 20 06', 'st.'], ['Legetøjsbutikken', '🧸', '38 14 17 70', 'st.'], ['Hansen Ure & Smykker', '◆', '38 41 20 06', '1. sal'],
  ['Kaffebaren', '☕', '38 14 09 09', 'st.'], ['Apoteket', '✚', '38 14 50 50', '1. sal'], ['Skomageren', '👞', '38 14 02 20', 'kælder'],
  ['Fotoautomaten', '📸', '—', 'st.'],
];
async function directory() {
  if (!today() || f('dir') || !f('jig')) {
    await ui.say(null, f('dir') && today() ? 'Oversigtstavlen. BODIL GULDSMED ◆ · stueetagen, ved juletræet.' : 'Oversigtstavlen over centrets butikker. Fire etager, 92 butikker og ét toilet.');
    return true;
  }
  const ok = await new Promise((resolve) => {
    const m = ui.modal(`<h2>Oversigtstavlen</h2><div class="sub">Hvilken butik er kvitteringen fra? Sammenlign med stykkerne: et logo, et telefonnummer.</div>
      <div class="d13-split"><div class="d13-dir">${SHOPS.map((s, i) => `<button class="d13-shop" data-i="${i}"><span>${s[1]}</span><b>${s[0]}</b><small>tlf. ${s[2]} · ${s[3]}</small></button>`).join('')}</div>
      <div class="d13-mini">${receiptKept()}</div></div>
      <div class="cf-feedback"></div><div class="row"><button class="btn ghost later">Luk</button></div>`, 'd13 wide');
    const b = m.box, fb = b.querySelector('.cf-feedback');
    b.querySelectorAll('.d13-shop').forEach((x) => { x.onclick = () => {
      const s = SHOPS[+x.dataset.i];
      if (s[0] === 'Bodil Guldsmed') { sfx('clue'); x.classList.add('ok'); fb.innerHTML = '<b>◆ Bodil Guldsmed · tlf. 38 14 20 06 · stueetagen.</b> Samme logo, samme nummer.'; setTimeout(() => { m.close(); resolve(true); }, 1300); return; }
      sfx('wrong'); x.classList.add('no');
      fb.innerHTML = s[1] === '◆' ? 'Samme logo – men se telefonnummeret en gang til.' : s[0].includes('Guld') ? 'Logoet passer ikke. På kvitteringen er ruden fyldt ud.' : 'Det passer ikke med kvitteringen.';
    }; });
    b.querySelector('.later').onclick = () => { m.close(); resolve(false); };
  });
  if (ok) { set('dir'); ui.toast('Bodil Guldsmed ligger i stueetagen, lige bag juletræet.', 4500); }
  return true;
}

// ----- the closed shop -----
async function goldDoor(id) {
  if (!today()) { await ui.say(null, solved() ? 'Bodil Guldsmed. Gitteret er nede. Bag det skinner en enkelt lampe ude fra værkstedet.' : 'Et smykkevindue. Ringe på mørkeblå fløjl.'); return true; }
  if (!f('dir')) { await ui.say(null, id === 'gold' ? 'Et smykkevindue med ringe på mørkeblå fløjl. Gitteret er rullet ned.' : 'Et gitter er rullet ned foran døren. Der hænger et lille skilt på det.'); return true; }
  if (f('closed')) {
    await ui.say(null, f('bodil') ? 'Gitteret er stadig nede. Bodil venter ved døren til personalegangen.' : `Skiltet: "Er lige ude i centret!" Hun er herinde et sted. ${hints() < 3 ? 'Spørg folk.' : 'Ved juletræet, med en kakao.'}`);
    return true;
  }
  await ui.message('Skiltet på gitteret', `<div class="d13-sign"><b>LUKKET</b><span>– privat aftale –</span><i>Er lige ude i centret!<br>Ring, hvis det haster:<br>38 14 20 06 · Bodil ✦</i></div>`);
  await ui.talk([
    [null, '📱 Du ringer op. Det går igennem.'],
    [null, 'Et sted ude i menneskemængden ringer en telefon. En gammeldags ringetone, der drukner i julemusik. Ingen tager den.'],
    [N(), 'Hun er herinde. Men hvordan ser hun ud? Jeg må spørge nogen.'],
  ]);
  sfx('ring');
  set('closed');
  ui.toast('Spørg folk i centret om Bodil: ved gaveindpakningen, ved kaffebaren – og den lille dreng ved juletræet ser ud til at have brug for hjælp.', 6500);
  return true;
}

// ----- quest 1: the gift-wrapping stand -----
async function pernille() {
  const say = (t) => sayT(PE, t, 'pernille');
  if (!today()) return say('Glædelig jul! Alle pengene går til Børnenes Kontor.');
  if (!f('closed')) return say('Gaveindpakning, 20 kroner! Alle pengene går til Børnenes Kontor. … Nej? Glædelig jul alligevel!');
  if (f('wrap')) return say('Rød nissehue. Hver eneste december. Hun er den sødeste kunde, jeg har.');
  await ui.talk([
    [PE, 'Bodil? Guldsmeden? Hende kender alle herinde. Hun var her lige for lidt siden!', 'pernille'],
    [PE, '… Undskyld, jeg kan ikke tænke lige nu. Se køen! Jeg er alene, og min kollega er gået hjem med feber.', 'pernille'],
    [PE, 'Hvis du pakker tre gaver for mig, så kan jeg trække vejret og fortælle dig alt om Bodil.', 'pernille'],
  ]);
  const c = await ui.choose(PE, 'Pakker du med?', ['Giv mig en saks', 'Ikke lige nu'], 'pernille');
  if (c !== 0) return true;
  if (!(await wrapGame())) { await say('Det er svært, ikke? Prøv igen, når du har lyst.'); return true; }
  set('wrap');
  await ui.talk([
    [PE, 'Du er en engel. Nu kan jeg tænke.', 'pernille'],
    [PE, 'Bodil fik pakket en lille æske her for et kvarter siden. Hun havde sin røde nissehue på. Den med den store, hvide kvast.', 'pernille'],
    [PE, 'Hun har den på hver eneste dag i december. Siger, at så kan kunderne altid finde hende.', 'pernille'],
  ]);
  ui.toast('Spor: Bodil har en <b>rød nissehue med hvid kvast</b> på.', 5000);
  return true;
}

// three presents: pick the paper that fits, fold the four sides in the order shown, pick the ribbon the tag asks for
const GIFTS = [
  { name: 'En lille æske', w: 2, tag: 'Til mormor · guldbånd', ribbon: 'guld' },
  { name: 'En bog', w: 3, tag: 'Til Oskar · rødt bånd', ribbon: 'rød' },
  { name: 'Et stort brætspil', w: 4, tag: 'Til familien · grønt bånd', ribbon: 'grøn' },
];
function wrapGame() {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>Gaveindpakning</h2><div class="sub">Tre gaver på 90 sekunder. Vælg papir, der lige passer, fold siderne i den viste rækkefølge (piletaster eller knapper), og sæt det rigtige bånd på.</div>
      <div class="d13-wrap"><div class="d13-gift"></div><div class="d13-step"></div></div>
      <div class="d13-bar t"><i></i></div><div class="cf-feedback"></div><div class="row"><span class="d13-count"></span><button class="btn ghost later">Giv op</button></div>`, 'd13');
    const b = m.box, giftEl = b.querySelector('.d13-gift'), step = b.querySelector('.d13-step'), fb = b.querySelector('.cf-feedback'), bar = b.querySelector('.d13-bar i');
    let gi = 0, phase = 'paper', seq = [], si = 0, left = 90, over = false;
    const ARROWS = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓' };
    const drawGift = (paper) => {
      const g = GIFTS[gi], s = 26 + g.w * 16;
      giftEl.innerHTML = `<div class="d13-tag">${g.tag}</div><svg viewBox="0 0 140 110" width="210"><rect x="${70 - s / 2}" y="${60 - s / 3}" width="${s}" height="${s * 0.66}" fill="${paper || '#a8763e'}"/>${paper ? `<rect x="${70 - 3}" y="${60 - s / 3}" width="6" height="${s * 0.66}" fill="#f1ead2" opacity=".5"/>` : '<rect x="0" y="0" width="0" height="0"/>'}${phase === 'done' ? `<rect x="${70 - 3}" y="${60 - s / 3}" width="6" height="${s * 0.66}" fill="${{ guld: '#f2c76b', rød: '#c0302a', grøn: '#3f8a4a' }[g.ribbon]}"/><rect x="${70 - s / 2}" y="${57}" width="${s}" height="6" fill="${{ guld: '#f2c76b', rød: '#c0302a', grøn: '#3f8a4a' }[g.ribbon]}"/>` : ''}</svg><b>${g.name}</b>`;
      b.querySelector('.d13-count').textContent = `Gave ${Math.min(gi + 1, 3)} af 3`;
    };
    const paperStep = () => {
      phase = 'paper'; drawGift();
      step.innerHTML = '<p>Hvilket stykke papir?</p>' + [1, 2, 3, 4, 5].map((n) => `<button class="btn small ghost d13-paper" data-n="${n}" style="width:${40 + n * 22}px">${['XS', 'S', 'M', 'L', 'XL'][n - 1]}</button>`).join(' ');
      step.querySelectorAll('.d13-paper').forEach((x) => { x.onclick = () => {
        const n = +x.dataset.n, need = GIFTS[gi].w + 1;
        if (n === need) { sfx('paper'); foldStep(); }
        else { sfx('wrong'); fb.textContent = n < need ? 'For lille – det kan ikke nå rundt.' : 'For stort – det bliver en klump.'; }
      }; });
    };
    const foldStep = () => {
      phase = 'fold'; drawGift('#c0302a'); fb.textContent = '';
      seq = Array.from({ length: 4 }, (_, i) => ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'][(gi * 3 + i * 5 + Math.floor(Math.random() * 4)) % 4]); si = 0;
      const show = () => { step.innerHTML = `<p>Fold!</p><div class="d13-seq">${seq.map((k, i) => `<span class="${i < si ? 'ok' : i === si ? 'now' : ''}">${ARROWS[k]}</span>`).join('')}</div><div class="d13-pad">${Object.entries(ARROWS).map(([k, a]) => `<button class="btn small" data-k="${k}">${a}</button>`).join('')}</div>`; step.querySelectorAll('[data-k]').forEach((x) => { x.onclick = () => press(x.dataset.k); }); };
      const press = (k) => {
        if (phase !== 'fold') return;
        if (k === seq[si]) { si++; sfx('paper'); if (si === 4) return ribbonStep(); show(); }
        else { sfx('wrong'); fb.textContent = 'Rrrrisk! Papiret flængede. Start forfra med foldningen.'; si = 0; show(); }
      };
      keyFold = (e) => { if (ARROWS[e.code] && phase === 'fold') { e.preventDefault(); press(e.code); } };
      show();
    };
    let keyFold = null;
    const ribbonStep = () => {
      phase = 'ribbon'; fb.textContent = 'Sådan! Og nu båndet.';
      step.innerHTML = '<p>Hvilket bånd? Læs mærkesedlen.</p>' + ['guld', 'rød', 'grøn', 'blå'].map((c) => `<button class="btn small ghost d13-rib" data-c="${c}"><span style="color:${{ guld: '#f2c76b', rød: '#e0504a', grøn: '#5fbf6a', blå: '#6fb6ff' }[c]}">■</span> ${c}</button>`).join(' ');
      step.querySelectorAll('.d13-rib').forEach((x) => { x.onclick = () => {
        if (x.dataset.c !== GIFTS[gi].ribbon) { sfx('wrong'); fb.textContent = 'Det står der ikke på mærkesedlen.'; return; }
        phase = 'done'; drawGift('#c0302a'); sfx('coin'); gi++;
        if (gi === 3) return finish(true);
        setTimeout(paperStep, 600);
      }; });
    };
    const onKey = (e) => keyFold?.(e);
    window.addEventListener('keydown', onKey, true);
    const timer = setInterval(() => { if (over) return; left -= 0.25; bar.style.width = `${(left / 90) * 100}%`; if (left <= 0) finish(false); }, 250);
    const finish = (ok) => {
      if (over) return; over = true; clearInterval(timer); window.removeEventListener('keydown', onKey, true);
      if (ok) { sfx('clue'); fb.innerHTML = '<b>Tre fine gaver!</b> Pernille klapper.'; setTimeout(() => { m.close(); resolve(true); }, 1100); }
      else { sfx('wrong'); fb.innerHTML = 'Tiden løb ud. Køen bliver længere …'; step.innerHTML = '<button class="btn again">Prøv igen</button>'; step.querySelector('.again').onclick = () => { m.close(); resolve(wrapGame()); }; }
    };
    b.querySelector('.later').onclick = () => { over = true; clearInterval(timer); window.removeEventListener('keydown', onKey, true); m.close(); resolve(false); };
    paperStep();
  });
}

// ----- quest 2: the lost boy and his mother (the dog follows the glove) -----
async function oskar() {
  if (!today() || f('boy')) return sayT(OS, 'Hej!', 'oskar');
  if (!f('closed')) { await ui.say(null, 'En lille dreng i blå flyverdragt står ved juletræet og kigger på kuglerne. Han holder en voksenhandske i hånden.'); return true; }
  await ui.talk([
    [OS, '… snøft.', 'oskar'],
    [N(), 'Hej. Er du faret vild?'],
    [OS, 'Mor sagde, jeg skulle holde hendes handske, mens hun betalte. Og så var hun væk.', 'oskar'],
    [OS, 'Jeg må ikke gå med fremmede. Men jeg må gerne snakke med hunde.', 'oskar'],
  ]);
  talkedOskar = true;
  ui.toast(`Gå hen til ${D()}, og tryk E. ${D()} kan følge duften fra handsken.`, 5500);
  return true;
}
function dogFindMum(scene) {
  return new Promise((res) => {
    ui.busy = true;
    const d = scene.dog; sfx('sniff');
    scene.tweens.add({ targets: d, y: d.y - 3, duration: 200, yoyo: true, repeat: 2, onComplete: () => {
      ui.busy = false;
      ui.toast(`${D()} har fået færten! Følg efter.`, 3000);
      sfx('wuf');
      // a faint trail of paw prints, then the dog trots off towards the bookshop
      scene.dogGoTo([[12, 8], [12, 5], [8, 5], [4, 5], [3, 4]], () => {
        sfx('wuf'); sfx('wuf');
        if (!scene.npc('mette')) { const n = scene.addNpc('mette', 3, 3, 'down', 'mette', ME); n.setAlpha(0); scene.tweens.add({ targets: n, alpha: 1, duration: 600 }); }
        ui.toast(`${D()} sidder og logrer foran en kvinde ved boghandlen.`, 4000);
        res();
      });
    } });
  });
}
async function mette() {
  if (f('boy')) return sayT(ME, 'Tak. Igen. Jeg skal aldrig nogensinde slippe ham.', 'mette');
  await ui.talk([
    [ME, 'Har du set en lille dreng? Blå flyverdragt, så høj – han var lige her, og så –', 'mette'],
    [N(), 'Han står ved juletræet. Han har din handske. Han har passet godt på den.'],
    [ME, 'Åh, gudskelov. OSKAR!', 'mette'],
  ]);
  const o = SC.npc('oskar');
  if (o) { SC.npcGoTo('oskar', 4, 3, 0); }
  await ui.talk([
    [null, 'Oskar kommer løbende og kaster sig om halsen på sin mor. Hun holder ham så tæt, at han klager.'],
    [ME, 'Tusind tak. Hvordan kan jeg nogensinde …', 'mette'],
    [N(), 'Du kan hjælpe mig. Kender du Bodil, guldsmeden?'],
    [ME, 'Bodil? Ja da! Hun stod lige bag mig i køen i boghandlen. Hun købte en stor kogebog – "Jul i Provence", tror jeg.', 'mette'],
    [ME, 'Hun gik ud med en af de store poser fra boghandlen. De der med bøger tegnet på.', 'mette'],
  ]);
  set('boy');
  ui.toast('Spor: Bodil bærer en <b>stor pose fra boghandlen</b>.', 5000);
  return true;
}

// ----- quest 3: the barista and the cups -----
async function barista() {
  const say = (t) => sayT(BA, t, 'barista');
  if (!today()) return say('Kaffe? Kakao? Det hele er lavet med kærlighed. Og en mælkeskummer, der lyder som et fly.');
  if (!f('closed')) return say('Kø, kø, kø. Hvad skulle det være? … Nå, bare kigger. Det er også gratis.');
  if (f('cups')) return say('Ekstra flødeskum. Ved juletræet. Hun kigger på folk, siger hun. Jeg tror, hun kigger på kagerne.');
  if (!cupsOn()) {
    await ui.talk([
      [BA, 'Bodil? Hun er min bedste kunde. Men lige nu har jeg et andet problem: Vi er løbet tør for kopper!', 'barista'],
      [BA, 'Folk tager dem med rundt i centret og sætter dem fra sig alle mulige steder. Fire af dem er derude et sted.', 'barista'],
      [BA, 'Find dem for mig, så fortæller jeg dig alt, hvad jeg ved om Bodil. Og du får en kakao.', 'barista'],
    ]);
    cupQuest = true;
    cupIts.forEach((it) => { if (it) it.off = false; });
    ui.toast('Find fire kaffekopper rundt omkring i centret.', 4500);
    return true;
  }
  if (cups() < 4) return say(`${cups()} af fire. Bliv ved! Kig på gulvet, ved bænke, ved rulletrappen …`);
  await ui.talk([
    [BA, 'Alle fire! Du er ansat.', 'barista'],
    [BA, 'Bodil får altid en kakao med ekstra flødeskum, når hun har lukket. Hun hentede en for fem minutter siden.', 'barista'],
    [BA, 'Hun står altid ved det store juletræ og drikker den. Hun siger, hun kigger på folk. Jeg tror, hun kigger på kagerne.', 'barista'],
    [null, `${BA} sætter en kakao foran dig. Den er varm og sød. ${D()} får lov at slikke lidt flødeskum af skeen.`],
  ]);
  set('cups');
  ui.toast('Spor: Bodil har en <b>kakao med flødeskum</b> og står <b>ved juletræet</b>.', 5000);
  return true;
}
async function pickCup(n) {
  if (!cupsOn() || f(`c${n}`)) return true;
  const it = cupIts[n - 1]; if (it) { it.off = true; it.img?.destroy(); }
  set(`c${n}`); sfx('click');
  ui.toast(`En kop: ${cups()}/4${cups() === 4 ? '. Tilbage til kaffebaren!' : ''}`, 2500);
  return true;
}

// ----- spot Bodil in the crowd -----
async function tree() {
  if (!today() || f('bodil')) { await ui.say(null, 'Det store juletræ. Øverst sidder en stjerne af guldpapir, og under det ligger tomme pakker, som ingen må åbne.'); return true; }
  if (!f('closed')) { await ui.say(null, 'Det store juletræ midt i centret. Der står mange mennesker rundt om det.'); return true; }
  if (hints() < 3) { await ui.say(null, `Der står snesevis af mennesker rundt om juletræet. Du ved ikke nok om, hvordan Bodil ser ud endnu (${hints()}/3 spor).`); return true; }
  const ok = await crowd();
  if (!ok) return true;
  set('bodil');
  const n = SC.addNpc('bodil', 14, 9, 'up', 'bodil_m', BO);
  await ui.talk([
    [null, 'Du går hen til kvinden med den røde nissehue. Hun har en kakao i den ene hånd og en tung pose fra boghandlen i den anden.'],
    [N(), 'Bodil? Jeg er fra politiet. Det handler om Emil Holt.'],
    [BO, 'Emil? Er der sket ham noget?', 'bodil'],
    [N(), 'Nej. Det handler om hans kæreste. Maja. Hun har været forsvundet siden mandag aften.'],
    [BO, '… Maja? Den Maja? Åh nej. Åh, den stakkels dreng.', 'bodil'],
    [BO, 'Kom med. Ikke herude. Mit værksted ligger bag butikkerne. Døren til højre, hvor der står "Kun personale".', 'bodil'],
  ]);
  const sc = SC;
  sc.npcGoTo('bodil_m', 26, 9, 0, () => sc.npcGoTo('bodil_m', 30, 9, 0, () => sc.npcGoTo('bodil_m', 29, 11, 0)));
  ui.toast('Følg Bodil ind ad døren "Kun personale" til højre.', 4500);
  return true;
}
function crowd() {
  return new Promise((resolve) => {
    // 16 people around the tree: hat · bag · cup. Only one has all three: a red Christmas hat with a white bobble,
    // a bookshop bag and cocoa with whipped cream.
    const H = { nisse: 'rød nissehue', beanie: 'rød hue uden kvast', blue: 'blå hue', none: 'ingen hue' };
    const B = { book: 'pose fra boghandlen', toy: 'pose fra legetøjsbutikken', cloth: 'pose fra tøjbutikken', none: 'ingen pose' };
    const C = { cocoa: 'kakao med flødeskum', coffee: 'sort kaffe', none: 'ingenting at drikke' };
    const P = [
      ['nisse', 'book', 'coffee'], ['beanie', 'book', 'cocoa'], ['none', 'toy', 'none'], ['nisse', 'cloth', 'cocoa'], ['blue', 'book', 'cocoa'], ['none', 'none', 'coffee'],
      ['nisse', 'none', 'none'], ['blue', 'cloth', 'none'], ['nisse', 'book', 'cocoa'], ['none', 'book', 'none'], ['beanie', 'toy', 'coffee'], ['nisse', 'toy', 'cocoa'],
      ['none', 'cloth', 'cocoa'], ['blue', 'none', 'coffee'], ['beanie', 'cloth', 'none'], ['none', 'toy', 'cocoa'],
    ];
    const ANS = 8;
    const hair = ['#c9c9cf', '#3a2a1e', '#e0c070', '#6b4325', '#141414', '#b8b8c0', '#8a5a32', '#a8462a'];
    const tops = ['#3f6b8a', '#5a3a28', '#2b3d5c', '#7a4a6a', '#3f6b45', '#8a3340', '#4a4a40', '#c99a3a'];
    const person = (i, [h, b, c], x, y) => {
      const hc = i === ANS ? '#c9c9cf' : hair[i % 8], tc = i === ANS ? '#5d626d' : tops[(i * 3) % 8];
      let s = `<g class="d13-who" data-i="${i}" transform="translate(${x} ${y})"><rect x="-14" y="18" width="28" height="44" fill="${tc}"/><rect x="-9" y="0" width="18" height="20" fill="#f0c6a0"/><rect x="-10" y="-2" width="20" height="6" fill="${hc}"/><rect x="-5" y="8" width="3" height="3" fill="#22252b"/><rect x="2" y="8" width="3" height="3" fill="#22252b"/>`;
      if (h === 'nisse') s += '<path d="M-11 0L12 0L16 -18Z" fill="#c0302a"/><rect x="-12" y="-2" width="24" height="5" fill="#f1ead2"/><circle cx="17" cy="-19" r="4" fill="#f1ead2"/>';
      if (h === 'beanie') s += '<rect x="-11" y="-9" width="22" height="10" fill="#c0302a"/><rect x="-11" y="-2" width="22" height="3" fill="#9a2622"/>';
      if (h === 'blue') s += '<rect x="-11" y="-9" width="22" height="10" fill="#3f6bd8"/><circle cx="0" cy="-10" r="3" fill="#cfe6ff"/>';
      if (b === 'book') s += '<rect x="12" y="34" width="20" height="24" fill="#f1ead2"/><rect x="15" y="38" width="5" height="9" fill="#c0453f"/><rect x="21" y="40" width="5" height="7" fill="#3f6b8a"/><text x="22" y="55" font-size="5" text-anchor="middle" fill="#2a241b" font-family="VT323">BOG</text><path d="M16 34q6-8 12 0" stroke="#2a241b" fill="none"/>';
      if (b === 'toy') s += '<rect x="12" y="34" width="20" height="24" fill="#ffd84a"/><circle cx="22" cy="44" r="5" fill="#a8763e"/><path d="M16 34q6-8 12 0" stroke="#2a241b" fill="none"/>';
      if (b === 'cloth') s += '<rect x="12" y="34" width="20" height="24" fill="#22252b"/><text x="22" y="48" font-size="6" text-anchor="middle" fill="#f1ead2" font-family="VT323">MODE</text><path d="M16 34q6-8 12 0" stroke="#8b8f99" fill="none"/>';
      if (c === 'cocoa') s += '<rect x="-30" y="30" width="12" height="14" fill="#f1ead2"/><rect x="-30" y="30" width="12" height="3" fill="#7a4a2a"/><path d="M-31 30q7-9 14 0Z" fill="#ffffff"/>';
      if (c === 'coffee') s += '<rect x="-30" y="30" width="12" height="14" fill="#f1ead2"/><rect x="-30" y="30" width="12" height="3" fill="#22252b"/>';
      if (i === ANS) s += '<rect x="-8" y="7" width="7" height="5" fill="none" stroke="#2a2a35"/><rect x="1" y="7" width="7" height="5" fill="none" stroke="#2a2a35"/>';
      return s + '</g>';
    };
    const pos = (i) => [50 + (i % 8) * 72 + ((i >> 3) % 2) * 30, 84 + (i >> 3) * 110];
    const svg = `<svg viewBox="0 0 640 300" class="d13-crowd" xmlns="http://www.w3.org/2000/svg"><rect width="640" height="300" fill="#d9d1be"/><rect width="640" height="60" fill="#e3dccb"/>
      <path d="M320 10L280 160H360Z" fill="#1d4a35"/><rect x="314" y="2" width="12" height="12" fill="#ffd84a"/>${Array.from({ length: 16 }, (_, i) => person(i, P[i], ...pos(i))).join('')}</svg>`;
    const m = ui.modal(`<h2>Juletræet</h2><div class="sub">Dine spor: <b>rød nissehue med kvast</b> · <b>pose fra boghandlen</b> · <b>kakao med flødeskum</b>. Klik på Bodil.</div>${svg}<div class="cf-feedback"></div><div class="row"><button class="btn ghost later">Senere</button></div>`, 'd13 wide');
    const b = m.box, fb = b.querySelector('.cf-feedback');
    b.querySelectorAll('.d13-who').forEach((g) => { g.onclick = () => {
      const i = +g.dataset.i, [h, bg, c] = P[i];
      if (i === ANS) { sfx('clue'); g.classList.add('ok'); fb.innerHTML = '<b>Der er hun.</b> Grå hår, briller, rød nissehue, en tung pose og en kakao med en bjerg af flødeskum.'; setTimeout(() => { m.close(); resolve(true); }, 1300); return; }
      sfx('wrong'); g.classList.add('no');
      const miss = [h !== 'nisse' && H[h], bg !== 'book' && B[bg], c !== 'cocoa' && C[c]].filter(Boolean);
      fb.innerHTML = `Nej – hun har ${miss.join(' og ')}.`;
    }; });
    b.querySelector('.later').onclick = () => { m.close(); resolve(false); };
  });
}

// ----- the photo booth (optional) -----
async function booth() {
  if (f('booth') && !today()) { await ui.say(null, 'Fotoautomaten. "4 BILLEDER · 40 KR." Billedet af dig og ' + D() + ' ligger i din telefon under Billeder.'); return true; }
  const c = await ui.choose(null, `En fotoautomat med rødt forhæng. "4 BILLEDER · 40 KR." På en krog hænger to nissehuer – en stor og en lille.${f('booth') ? ' (I har allerede taget et billede.)' : ''}`, [`Tag et billede med ${D()} 📸`, 'Ikke nu']);
  if (c !== 0) return true;
  await new Promise((resolve) => {
    const p = { bg: 'booth', stamp: '13.12.26 19:47', people: [['player', { hat: '#d03a2a', grin: true }]], dog: true, doghat: true };
    const m = ui.modal(`<h2>Fotoautomaten</h2><div class="sub">Sid stille! Kig ind i kameraet!</div><div class="d13-strip"><div class="d13-flash"></div><div class="d13-count3">3</div></div><div class="row"><button class="btn hidden ok">Tag billedstrimlen</button></div>`, 'd13');
    const strip = m.box.querySelector('.d13-strip'), cnt = m.box.querySelector('.d13-count3'), flash = m.box.querySelector('.d13-flash');
    let n = 3;
    const tick = setInterval(() => {
      n--; if (n > 0) { cnt.textContent = n; sfx('beep'); return; }
      clearInterval(tick); cnt.remove(); sfx('shutter'); flash.classList.add('on');
      strip.innerHTML += [p, { ...p, people: [['player', { hat: '#d03a2a' }]] }, { ...p, doghat: false }, p].map((x) => `<div class="d13-frame">${drawPhoto(x)}</div>`).join('');
      m.box.querySelector('.ok').classList.remove('hidden');
    }, 700);
    m.box.querySelector('.ok').onclick = () => { m.close(); resolve(); };
  });
  if (!f('booth')) { set('booth'); ui.toast('Billedet er gemt i din telefon under 🖼️ Billeder.', 4000); }
  await ui.say(null, `${D()} har stadig nissehuen på. Du får den af igen. Næsten.`);
  return true;
}

// ================= THE WORKSHOP =================
async function workshopIntro() {
  if (f('ws') || !today()) return;
  await ui.talk([
    [null, 'En smal gang med grå vægge og et kamera i loftet. For enden: et lille værksted, varmt og fuldt af lys. Det dufter af metal og kaffe.'],
    [null, 'Ved skranken i gangen sidder centrets nattevagt med en termokande og et krydsogtværs.'],
    [BO, 'Sæt dig, hvis du kan finde en stol. Nu skal du høre.', 'bodil'],
    [BO, 'Emil kom første gang i oktober. Han ville have en ring. Men han havde kun tid om aftenen – vagter, vagter, vagter.', 'bodil'],
    [BO, 'Så jeg sagde: Mandag den 30. efter lukketid. Jeg låser dig ind ad vareleveringen.', 'bodil'],
    [BO, 'Han kom kl. halv elleve. Og så kunne han ikke bestemme sig. Guld. Hvidguld. Guld igen. Smal. Bred. Smal igen.', 'bodil'],
    [BO, 'Og graveringen! Han skrev den om fire gange. Klokken var over midnat, før han gik. Jeg var ved at smide ham ud.', 'bodil'],
    [N(), 'Det er vigtigt, Bodil. Maja satte sig ind i en bil ved Nørrebro St. kl. 23:54. Hvis Emil var her, kan han ikke have været dér.'],
    [BO, 'Han var her. Men du skal ikke tage en gammel dames hukommelse for gode varer.', 'bodil'],
    [BO, 'Tjek det selv. Ringmålene. Graveringsmaskinen husker alt. Kameraet på gangen. Og spørg Mustafa ved skranken – han skriver alle biler ind.', 'bodil'],
  ]);
  set('ws');
  ui.toast('Fire beviser: ringmålene, graveringsmaskinen, kameraet (skærmen på væggen) og vagtens bog.', 6000);
}

async function interactWorkshop(id, { startLevel }) {
  switch (id) {
    case 'bodil': return bodil(startLevel);
    case 'emil': return sayT(EM, solved() ? 'Jeg kører hjem nu. Til Jonas’ sofa. Find hende.' : 'Tak.', 'emil');
    case 'natvagt': case 'guarddesk': return guard();
    case 'ringtable': return sizing();
    case 'engraver': return engraver();
    case 'cctv': return cctv();
    case 'bench': return sayT(null, 'Bodils arbejdsbord. Små tænger, en lup på en arm, og en kop kaffe, der er blevet kold for længe siden.');
    case 'safe': return sayT(null, f('emil') ? 'Pengeskabet. Tomt for én ring.' : 'Et tungt, gammelt pengeskab. Bodil står med ryggen til det, når hun taler.');
  }
  return false;
}
const needWs = async () => { if (!f('ws')) { await workshopIntro(); return false; } return true; };

let finale = false;
async function bodil(startLevel) {
  if (finale) return true;
  const say = (t) => sayT(BO, t, 'bodil');
  if (solved()) return say('Når I finder hende, så sig til hende, at hun har en god mand. Og at han er elendig til at bestemme sig.');
  if (!(await needWs())) return true;
  if (proofs() < 4) return say(['Ringmålene ligger i montren. Mustafa sidder ved skranken. Skærmen til kameraet hænger på væggen.', 'Graveringsmaskinen husker alt. Bedre end jeg.', 'Har du fået kaffe? Nej. Jeg har heller ikke selv fået noget.'][proofs() % 3]);
  if (!f('time')) {
    await say('Så. Nu har du det hele. Læg det ud på bordet, så vi kan se det sammen.');
    if (!(await timeline())) return true;
    set('time');
    await ui.talk([
      [N(), 'Han var her. Fra 22:38 til 00:05. Graveringen sluttede 23:52. To minutter før Maja satte sig ind i Volvoen.'],
      [N(), 'Han kan ikke have været ved Nørrebro St. Emil er renset.'],
      [BO, 'Jeg ringede til ham, mens du var ved kameraet. Han er på vej. Han ville ikke have, at du hørte det fra mig.', 'bodil'],
    ]);
  }
  if (!f('emil')) { finale = true; try { await emilArrives(startLevel); } finally { finale = false; } }
  return true;
}

// ----- proof 1: the ring size -----
async function sizing() {
  if (!(await needWs())) return true;
  if (f('size')) { await ui.say(null, 'Ringmålene. Str. 54 ligger stadig øverst.'); return true; }
  const ok = await new Promise((resolve) => {
    const mm = { 50: 15.9, 52: 16.6, 54: 17.2, 56: 17.8, 58: 18.5 }, S = 9;
    const trace = 54;
    const m = ui.modal(`<h2>Ringmålene</h2><div class="sub">Emil havde en af Majas ringe med, og Bodil tegnede omridset op. Find den ringstørrelse, der passer præcis.</div>
      <div class="d13-split"><svg viewBox="0 0 300 220" class="d13-size"><rect width="300" height="220" fill="#f1ead2"/><text x="150" y="24" text-anchor="middle" font-size="18" class="pen" fill="#2a241b">Majas ring – E.H. 12/10</text>
        <circle cx="150" cy="120" r="${mm[trace] * S / 2}" fill="none" stroke="#5a5a62" stroke-width="2"/><circle class="ov" cx="150" cy="120" r="0" fill="none" stroke="#c9a25a" stroke-width="3" opacity=".9"/></svg>
      <div class="d13-sticks">${Object.keys(mm).map((s) => `<button class="btn small ghost" data-s="${s}">str. ${s}</button>`).join('')}<button class="btn small fit" disabled>Den passer ✓</button></div></div>
      <div class="cf-feedback"></div><div class="row"><button class="btn ghost later">Luk</button></div>`, 'd13 wide');
    const b = m.box, ov = b.querySelector('.ov'), fb = b.querySelector('.cf-feedback'), fit = b.querySelector('.fit');
    let pick = null;
    b.querySelectorAll('[data-s]').forEach((x) => { x.onclick = () => { pick = +x.dataset.s; ov.setAttribute('r', mm[pick] * S / 2); sfx('click'); fit.disabled = false; b.querySelectorAll('[data-s]').forEach((y) => y.classList.toggle('on', y === x)); fb.textContent = ''; }; });
    fit.onclick = () => {
      if (pick === trace) { sfx('clue'); fb.innerHTML = '<b>Str. 54.</b> Samme størrelse som på kvitteringen. Ringen er lavet til Majas finger.'; setTimeout(() => { m.close(); resolve(true); }, 1400); }
      else { sfx('wrong'); fb.textContent = pick < trace ? 'Den er for lille – guldringen ligger inden for stregen.' : 'Den er for stor – der er luft mellem ringen og stregen.'; }
    };
    b.querySelector('.later').onclick = () => { m.close(); resolve(false); };
  });
  if (ok) { set('size'); await ui.say(BO, 'Fireoghalvtreds. Hun har smalle fingre, din Maja. Han havde lånt ringen fra hendes smykkeskrin og var rædselsslagen for, at hun ville opdage det.', 'bodil'); }
  return true;
}

// ----- proof 2: the engraving machine's log -----
const JOBS = [
  ['28.11 14:02–14:09', '2598', '"A + K 2016"'],
  ['29.11 11:40–11:44', '2604', '"TIL MOR"'],
  ['30.11 16:15–16:21', '2607', '"LAUST 60 ÅR"'],
  ['30.11 23:41–23:52', '2611', '"JEG LOVER. – E"'],
  ['01.12 10:05–10:07', '2613', '"S."'],
  ['02.12 13:30–13:38', '2616', '"FOR ALTID"'],
];
async function engraver() {
  if (!(await needWs())) return true;
  if (f('engr')) { await ui.say(null, 'Graveringsmaskinen. På skærmen: ORDRE 2611 · 30.11 23:41–23:52 · "JEG LOVER. – E".'); return true; }
  const ok = await new Promise((resolve) => {
    let i = 0;
    const m = ui.modal(`<h2>Graveringsmaskinen</h2><div class="sub">Maskinen gemmer hvert job med ordrenummer og tid. Find Emils. Hvilket ordrenummer stod der på kvitteringen?</div>
      <div class="d13-lcd"><div class="scr"></div><div class="keys"><button class="btn small" data-d="-1">▲</button><button class="btn small" data-d="1">▼</button><button class="btn small ok">OK</button></div></div>
      <details class="d13-peek"><summary>Se kvitteringen</summary><div class="d13-mini">${receiptKept()}</div></details>
      <div class="cf-feedback"></div><div class="row"><button class="btn ghost later">Luk</button></div>`, 'd13');
    const b = m.box, scr = b.querySelector('.scr'), fb = b.querySelector('.cf-feedback');
    const draw = () => { scr.innerHTML = `<div>LOG · JOB ${i + 1}/${JOBS.length}</div>${JOBS.map((j, k) => `<div class="${k === i ? 'sel' : ''}">${k === i ? '▶' : '&nbsp;'} ${j[0]} · ORDRE ${j[1]}</div>`).join('')}<div class="txt">TEKST: ${JOBS[i][2]}</div>`; };
    b.querySelectorAll('[data-d]').forEach((x) => { x.onclick = () => { i = (i + +x.dataset.d + JOBS.length) % JOBS.length; sfx('beep'); draw(); }; });
    b.querySelector('.ok').onclick = () => {
      if (JOBS[i][1] === '2611') { sfx('clue'); fb.innerHTML = '<b>Ordre 2611 · 30.11 kl. 23:41–23:52.</b> Graveringen tog elleve minutter, og der skal én stå ved maskinen hele tiden og godkende teksten.'; setTimeout(() => { m.close(); resolve(true); }, 1800); }
      else { sfx('wrong'); fb.textContent = `Ordre ${JOBS[i][1]} passer ikke med kvitteringen.`; }
    };
    b.querySelector('.later').onclick = () => { m.close(); resolve(false); };
    draw();
  });
  if (ok) {
    set('engr');
    await ui.talk([
      [N(), '"Jeg lover. – E." Er det det, han fik indgraveret?'],
      [BO, 'Efter fire forsøg. Først stod der en hel sætning. Så hendes navn. Så en dato. Til sidst strøg han det hele og skrev det der.', 'bodil'],
      [BO, 'Han stod og kiggede på maskinen hele vejen. Han trak næsten ikke vejret.', 'bodil'],
    ]);
  }
  return true;
}

// ----- proof 3: the corridor camera (scrub and save three frames) -----
const T0 = 22 * 60 + 30, T1 = 24 * 60 + 15; // 22:30 → 00:15
const camWin = { in: [22 * 60 + 38, 22 * 60 + 39], phone: [23 * 60 + 12, 23 * 60 + 16], out: [24 * 60 + 5, 24 * 60 + 6] };
const hhmm = (t) => `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
function camFrame(t) {
  const inWin = (k) => t >= camWin[k][0] && t <= camWin[k][1];
  const man = (x, phone, bag) => `<g transform="translate(${x} 70)"><rect x="-12" y="20" width="24" height="46" fill="#e9ecef"/><rect x="-12" y="20" width="24" height="46" fill="#2c3e5c" opacity=".6"/><rect x="-8" y="0" width="16" height="20" fill="#cbb69a"/><rect x="-9" y="-2" width="18" height="6" fill="#5a3a22"/>${phone ? '<rect x="8" y="6" width="5" height="10" fill="#22252b"/><rect x="8" y="16" width="5" height="10" fill="#cbb69a"/>' : ''}${bag ? '<rect x="14" y="44" width="10" height="10" fill="#1b2a5a"/>' : ''}<rect x="-10" y="66" width="8" height="20" fill="#2c3e5c"/><rect x="2" y="66" width="8" height="20" fill="#2c3e5c"/></g>`;
  let who = '';
  if (inWin('in')) who = man(80, false, false) + '<g transform="translate(40 70)"><rect x="-12" y="20" width="24" height="46" fill="#c0302a"/><rect x="-8" y="0" width="16" height="20" fill="#cbb69a"/><rect x="-9" y="-2" width="18" height="6" fill="#c9c9cf"/><rect x="-10" y="66" width="20" height="20" fill="#2a2a35"/></g>';
  else if (inWin('phone')) who = man(190, true, false);
  else if (inWin('out')) who = man(120, false, true);
  else if (t >= 23 * 60 + 29 && t <= 23 * 60 + 31) who = '<g transform="translate(150 70)"><rect x="-12" y="20" width="24" height="46" fill="#2c2c33"/><rect x="-8" y="0" width="16" height="20" fill="#cbb69a"/><rect x="-9" y="-2" width="18" height="6" fill="#3a2a1e"/><rect x="-12" y="24" width="24" height="4" fill="#f2d13a"/><rect x="-10" y="66" width="20" height="20" fill="#1b1d24"/></g>'; // the guard's round
  else if (t >= 22 * 60 + 50 && t <= 22 * 60 + 53) who = '<g transform="translate(220 70)"><rect x="-12" y="20" width="24" height="46" fill="#3a7a8a"/><rect x="-8" y="0" width="16" height="20" fill="#cbb69a"/><rect x="-9" y="-2" width="18" height="6" fill="#7a7a80"/><rect x="14" y="50" width="16" height="30" fill="#5d626d"/><rect x="-10" y="66" width="20" height="20" fill="#2a2a35"/></g>'; // a cleaner
  const noise = Array.from({ length: 30 }, (_, i) => `<rect x="${(i * 53 + t * 7) % 300}" y="${(i * 31 + t * 3) % 160}" width="2" height="1" fill="#ffffff" opacity=".25"/>`).join('');
  return `<svg viewBox="0 0 300 160" class="d13-cam" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="160" fill="#4a5058"/><rect y="0" width="300" height="40" fill="#5d626d"/><rect x="0" y="140" width="300" height="20" fill="#3a3f46"/>
    <rect x="20" y="40" width="40" height="100" fill="#3a3f46"/><rect x="24" y="44" width="32" height="96" fill="#6c717d"/><text x="40" y="60" text-anchor="middle" font-size="7" fill="#f2d13a" font-family="VT323">VARE</text>
    <rect x="250" y="40" width="34" height="100" fill="#3a3f46"/><text x="267" y="58" text-anchor="middle" font-size="7" fill="#f1ead2" font-family="VT323">VÆRKSTED</text>
    ${who}${noise}<rect width="300" height="160" fill="#1b2a1b" opacity=".25"/>
    <text x="6" y="12" font-size="11" fill="#e9ecef" font-family="VT323">CAM 3 · GANG BAG BUTIKKER</text><text x="294" y="12" text-anchor="end" font-size="11" fill="#e9ecef" font-family="VT323">${t >= 24 * 60 ? '01' : '30'}.${t >= 24 * 60 ? '12' : '11'} ${hhmm(t)}</text><circle cx="290" cy="150" r="3" fill="#c0302a"/></svg>`;
}
async function cctv() {
  if (!(await needWs())) return true;
  if (f('cam')) { await ui.say(null, 'Skærmen til gangkameraet. Tre billeder er gemt: 22:38, 23:12 og 00:05.'); return true; }
  const ok = await new Promise((resolve) => {
    const saved = {};
    const m = ui.modal(`<h2>Kameraet på gangen</h2><div class="sub">Optagelsen fra mandag aften, 22:30–00:15. Spol med skyderen, og gem de billeder, der viser, hvornår Emil <b>kom</b>, hvad han lavede <b>undervejs</b>, og hvornår han <b>gik</b>.</div>
      <div class="d13-camwrap"><div class="frame"></div><input type="range" min="${T0}" max="${T1}" value="${T0}"><div class="d13-camrow"><span class="tm"></span><button class="btn small snap">📸 Gem billede</button></div></div>
      <div class="d13-saved"></div><div class="cf-feedback"></div><div class="row"><button class="btn ghost later">Luk</button></div>`, 'd13 wide');
    const b = m.box, fr = b.querySelector('.frame'), sl = b.querySelector('input'), tm = b.querySelector('.tm'), fb = b.querySelector('.cf-feedback'), sv = b.querySelector('.d13-saved');
    const draw = () => { const t = +sl.value; fr.innerHTML = camFrame(t); tm.textContent = hhmm(t); };
    sl.oninput = () => { draw(); if ((+sl.value) % 3 === 0) sfx('tick'); };
    const LABEL = { in: 'Emil kommer ind ad vareleveringen – Bodil holder døren', phone: 'Emil står på gangen med telefonen', out: 'Emil går med en lille pose' };
    b.querySelector('.snap').onclick = () => {
      const t = +sl.value, k = Object.keys(camWin).find((x) => t >= camWin[x][0] && t <= camWin[x][1]);
      sfx('shutter');
      if (!k) { fb.textContent = t >= 23 * 60 + 29 && t <= 23 * 60 + 31 ? 'Det er nattevagten på runde. Ikke Emil.' : t >= 22 * 60 + 50 && t <= 22 * 60 + 53 ? 'En rengøringsassistent. Ikke Emil.' : 'Der er ingen Emil på det billede.'; return; }
      if (saved[k]) { fb.textContent = 'Det billede har du allerede.'; return; }
      saved[k] = t; fb.textContent = '';
      sv.innerHTML = Object.entries(saved).sort((a, c) => a[1] - c[1]).map(([kk, tt]) => `<div><b>${hhmm(tt)}</b> ${LABEL[kk]}</div>`).join('');
      if (Object.keys(saved).length === 3) { sfx('clue'); fb.innerHTML = '<b>Ind 22:38 · på gangen 23:12 · ud 00:05.</b> Han var her hele tiden – og han kom ikke ud ad nogen anden dør.'; setTimeout(() => { m.close(); resolve(true); }, 2000); }
    };
    b.querySelector('.later').onclick = () => { m.close(); resolve(false); };
    draw();
  });
  if (ok) {
    set('cam');
    await ui.talk([
      [N(), '23:12. Han står på gangen og kigger på telefonen. Det var dér, Maja skrev "Tager snart hjem 💤".'],
      [N(), 'Han prøvede at ringe tilbage. Hun tog den ikke. Hun var til fest på taget.'],
      [BO, 'Han kom ind igen og sagde: "Hun sover snart. Godt. Så når jeg det."', 'bodil'],
    ]);
  }
  return true;
}

// ----- proof 4: the night guard's log -----
const GATE = [
  ['21:05', '21:40', 'KR 11 402', 'Varevogn · Irma'],
  ['21:48', '22:02', 'BC 70 119', 'Bager Hansen'],
  ['22:31', '00:12', 'DK 33 019', 'Gæst hos Bodil G. · gæstekort udl.'],
  ['22:45', '23:05', 'AF 12 773', 'Rengøring'],
  ['23:20', '23:55', 'DK 38 109', 'Vagtbil, Securitas'],
  ['23:58', '00:30', 'CX 51 208', 'Varevogn · Føtex'],
];
async function guard() {
  const say = (t) => sayT(VA, t, 'natvagt');
  if (solved()) return say('Elleve bogstaver, "Lys i mørket" … Nej. Det er for kort.');
  if (!(await needWs())) return true;
  if (f('gate')) return say('Alle biler bliver skrevet ind. Det er min regel. Og min mors regel.');
  await ui.talk([
    [VA, 'Mustafa. Nattevagt. Ja, jeg kan godt huske ham. Nervøs fyr. Han sagde "tak" tre gange, da jeg løftede bommen.', 'natvagt'],
    [VA, 'Men jeg skriver det hele ned. Værsgo. Det er mandag den 30.', 'natvagt'],
  ]);
  const ok = await new Promise((resolve) => {
    const m = ui.modal(`<h2>Vagtbogen · mandag 30/11</h2><div class="sub">Find Emils bil (DK 33 019 – fra dag 5). Hvornår kørte den ind, og hvornår kørte den ud?</div>
      <table class="d13-log"><tr><th>Ind</th><th>Ud</th><th>Nummerplade</th><th>Bemærkning</th></tr>${GATE.map((g, i) => `<tr data-i="${i}"><td>${g[0]}</td><td>${g[1]}</td><td>${g[2]}</td><td>${g[3]}</td></tr>`).join('')}</table>
      <div class="cf-feedback"></div><div class="row"><button class="btn ghost later">Luk</button></div>`, 'd13 wide');
    const b = m.box, fb = b.querySelector('.cf-feedback');
    b.querySelectorAll('tr[data-i]').forEach((tr) => { tr.onclick = () => {
      const g = GATE[+tr.dataset.i];
      if (g[2] === 'DK 33 019') { sfx('clue'); tr.classList.add('ok'); fb.innerHTML = '<b>Ind kl. 22:31 · ud kl. 00:12.</b> Bilen holdt i vareleveringen hele tiden.'; setTimeout(() => { m.close(); resolve(true); }, 1500); }
      else { sfx('wrong'); tr.classList.add('no'); fb.textContent = g[2] === 'DK 38 109' ? 'Næsten – men se tallene en gang til.' : 'Det er ikke Emils bil.'; }
    }; });
    b.querySelector('.later').onclick = () => { m.close(); resolve(false); };
  });
  if (ok) { set('gate'); await say('Og bommen er den eneste vej ud for en bil. Han kunne ikke have kørt nogen steder uden at komme forbi mig.'); }
  return true;
}

// ----- the timeline: click the cards in the right order, then the question -----
const CARDS = [
  ['22:18', 'Emils bil kører fra Rigshospitalet', 'dag 5'],
  ['22:31', 'Emils bil kører ind i vareleveringen', 'vagtbogen'],
  ['22:38', 'Emil kommer ind ad bagdøren', 'kameraet'],
  ['22:40', 'Ringen bliver købt', 'kvitteringen'],
  ['23:12', 'Emil står på gangen med telefonen – Maja skriver "Tager snart hjem"', 'kameraet'],
  ['23:40', 'Maja får opkaldet på taget', 'dag 3'],
  ['23:52', 'Graveringen "Jeg lover. – E" er færdig', 'maskinen'],
  ['23:54', 'Maja sætter sig ind i Volvoen ved Nørrebro St.', 'dag 4'],
  ['00:05', 'Emil går ud ad bagdøren', 'kameraet'],
  ['00:12', 'Emils bil kører ud af vareleveringen', 'vagtbogen'],
];
function timeline() {
  return new Promise((resolve) => {
    const shuffled = CARDS.map((c, i) => i).sort((a, b) => ((a * 7 + 5) % 10) - ((b * 7 + 5) % 10));
    let next = 0;
    const m = ui.modal(`<h2>Tidslinjen</h2><div class="sub">Klik på kortene i rækkefølge, fra det tidligste til det seneste.</div>
      <div class="d13-tl"><div class="line"></div><div class="cards">${shuffled.map((i) => `<button class="d13-card ${CARDS[i][1].startsWith('Maja') ? 'maja' : ''}" data-i="${i}"><b>${CARDS[i][0]}</b><span>${CARDS[i][1]}</span><small>${CARDS[i][2]}</small></button>`).join('')}</div></div>
      <div class="d13-q"></div><div class="cf-feedback"></div><div class="row"><button class="btn ghost later">Senere</button></div>`, 'd13 wide');
    const b = m.box, line = b.querySelector('.line'), fb = b.querySelector('.cf-feedback'), q = b.querySelector('.d13-q');
    b.querySelectorAll('.d13-card').forEach((c) => { c.onclick = () => {
      const i = +c.dataset.i;
      if (c.classList.contains('ok')) return;
      if (i !== next) { sfx('wrong'); c.classList.add('shake'); setTimeout(() => c.classList.remove('shake'), 400); fb.textContent = 'Ikke endnu – der skete noget før det.'; return; }
      sfx('click'); c.classList.add('ok'); line.append(c); next++; fb.textContent = '';
      if (next === CARDS.length) ask();
    }; });
    const ask = () => {
      sfx('clue');
      q.innerHTML = `<p><b>Kan Emil have været ved Nørrebro St. kl. 23:54?</b></p>${[
        ['no', 'Nej. Han var i værkstedet fra 22:38 til 00:05 – graveringen sluttede 23:52, og bilen stod bag bommen.'],
        ['gap', 'Ja – han kan have kørt derhen mellem 23:12 og 23:41.'],
        ['after', 'Ja – lige efter han gik kl. 00:05.'],
      ].map(([k, t]) => `<button class="btn small ghost d13-ans" data-k="${k}">${t}</button>`).join('')}`;
      q.querySelectorAll('.d13-ans').forEach((x) => { x.onclick = () => {
        if (x.dataset.k === 'no') { sfx('solved'); m.close(); resolve(true); return; }
        sfx('wrong'); fb.textContent = x.dataset.k === 'gap' ? 'Bilen holdt bag bommen fra 22:31 til 00:12. Og han stod ved maskinen 23:41–23:52.' : '00:05 er efter 23:54. Maja var allerede kørt.';
      }; });
    };
    b.querySelector('.later').onclick = () => { m.close(); resolve(false); };
  });
}

// ----- Emil arrives -----
async function emilArrives(startLevel) {
  const sc = SC;
  let n = sc.npc('emil');
  if (!n) { n = sc.addNpc('emil', 2, 6, 'up', 'emil', EM); }
  await new Promise((r) => { sc.npcGoTo('emil', 3, 4, 0, () => sc.npcGoTo('emil', 12, 4, 0, r)); });
  n.setFrame(0);
  const gaveBox = f('box');
  await ui.talk([
    [null, 'Døren for enden af gangen går op. Mustafa løfter hånden til hilsen. Emil kommer ind, stadig i hospitalstøj under jakken.'],
    [EM, 'Bodil ringede. Hun sagde, at politiet sad i hendes værksted.', 'emil'],
    [N(), 'Du kunne bare have sagt det, Emil. På Rigshospitalet.'],
    [EM, 'Og sagt hvad? At jeg løj om min vagt og købte en forlovelsesring, samme aften som hun forsvandt?', 'emil'],
    [EM, 'Hvordan tror du, det havde lydt? I havde sat mig i en celle.', 'emil'],
    [EM, '… Og hun skulle være den første, der fik det at vide. Ikke en politiassistent. Ikke Jonas. Hende.', 'emil'],
    [N(), 'Billedet af jer to i kommoden. Det var revet over.'],
    [EM, 'Det var hende. En søndag i november. Jeg sagde "snart" for hundrede gang. Hun rev det over og gik ind i soveværelset.', 'emil'],
    [EM, 'Og så skrev hun, at vi skulle snakke på tirsdag. Jeg vidste godt, hvad sådan en samtale betyder. Jeg ville nå det før.', 'emil'],
    [null, 'Bodil drejer på hjulet på pengeskabet. Klik. Klik. Klak. Hun tager en lille ring frem og lægger den i Emils hånd.'],
    ...(gaveBox ? [[null, `Du tager den tomme fløjlsæske frem, som ${D()} fandt under sædet, og rækker ham den. Han ser på den. Så griner han, for første gang.`]] : []),
    [EM, 'Hun skrev, at jeg lover og lover. Jeg ville vise hende, at jeg mente det.', 'emil'],
    [null, 'Indeni ringen står der med små, skrå bogstaver: <i>Jeg lover. – E</i>'],
    [EM, 'Jeg tager den med nu. Til I finder hende.', 'emil'],
  ]);
  const c = await ui.choose(EM, 'I finder hende, ikke?', ['"Vi finder hende."', '"Jeg gør alt, hvad jeg kan."'], 'emil');
  await ui.talk([
    [EM, c === 0 ? 'Okay. … Okay.' : 'Det er nok. Det er nok.', 'emil'],
    [BO, 'Og nu lukker jeg. For anden gang i aften. Ud med jer, alle sammen.', 'bodil'],
  ]);
  set('emil');
  await startLevel();
}

export async function useEvidence(key, target, ctx) {
  if (key === 'receipt' && ['directory', 'golddoor', 'gold'].includes(target)) { ui.hold(null); return interact(target, ctx); }
  if (key === 'receipt' && target === 'engraver') { ui.hold(null); return engraver(); }
  return false;
}

export async function level() { return true; }

export const CLUE = {
  day: 13,
  title: 'Ringen',
  text: 'Emil løj om nattevagten, fordi han købte en forlovelsesring til Maja hos Bodil Guldsmed i Frederiksberg Centret. Han var i værkstedet fra 22:38 til 00:05, og bilen holdt bag bommen fra 22:31 til 00:12: kameraet, graveringen (23:41–23:52, "Jeg lover. – E") og vagtbogen bekræfter det. Han kan ikke have været ved Nørrebro St. kl. 23:54. Emil er renset.',
};

export async function afterSolve() {
  await ui.talk([
    [null, '📱 Henrik ringer, mens I går ud gennem centret.'],
    [HB, 'Nå. Krogh siger, at kæresten er renvasket.', 'henrik'],
    [N(), 'En ring. Han stod og fik graveret en forlovelsesring, mens hun satte sig ind i Volvoen.'],
    [HB, 'Så tog jeg fejl med ham. Det sker for de bedste.', 'henrik'],
    [HB, 'Så er der én mindre på listen. Godt arbejde.', 'henrik'],
    [HB, 'Her ude ved fjorden er der så stille, at man kan høre isen knage. Ring, hvis der sker noget.', 'henrik'],
  ]);
}
export async function afterBag() {
  await ui.say(null, `Udenfor er det begyndt at sne igen. Emil står ved sin blå bil med den lille æske i hånden og kigger på den. Han løfter hånden, da I går forbi. ${D()} logrer hele vejen ned til metroen.`);
}
export function recapHtml() {
  return '<p style="color:var(--muted)">Kvitteringen ligger på tavlen under Emil.</p>';
}
