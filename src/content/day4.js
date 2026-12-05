// DAY 4 · Nørrebro St. · "Overvågningen"
// Kasper from Rigspolitiet has pulled the CCTV from the night of 30 Nov. Two clips play fine,
// but the key frame from the street camera is corrupted: its 16 blocks are scrambled.
// Level: watch the clips → put the frame back together (4×4 sliding puzzle) → write the report.
// The car is Henrik's: a grey Volvo estate, plate CX 47 318 (only "C? 4? ?18" can be read here; day 22 completes it).
import Phaser from 'phaser';
import { ui } from '../ui.js';
import { state, flag, setFlag, save, currentDay } from '../state.js';
import { unlockedDays } from '../time.js';
import { sfx } from '../audio.js';

const N = () => state.name || 'kriminalassistent';
const KASPER = 'Kasper';
const VAGT = 'Rasmus (metrovagt)';

export const NPCS = {
  outside: [{ id: 'vagt', name: VAGT, x: 15, y: 3, dir: 'left' }, { id: 'jonas', key: 'student', name: 'Jonas (studerende)', x: 26, y: 4, dir: 'right' }],
  // Kasper sits in the control room – unless he's walking in with you right now (see companion() below)
  get inside() {
    const bo = flag('d4_cleaner') ? { id: 'bo', key: 'rengoring', name: 'Bo (rengøring)', x: 16, y: 6, dir: 'down' } : { id: 'bo', key: 'rengoring', name: 'Bo (rengøring)', x: 11, y: 5, dir: 'left' };
    return flag('d4_follow') && !flag('d4_here') ? [bo] : [{ id: 'kasper', name: KASPER, x: 5, y: 4, dir: 'down' }, bo];
  },
};
export const ALL_FLAGS = ['d4_kasper', 'd4_vagt', 'd4_code', 'd4_henrik', 'd4_follow', 'd4_here',
  'd4_keysask', 'd4_keys', 'd4_cleaner', 'd4_power', 'd4_adapterask', 'd4_bus', 'd4_adapter', 'd4_adaptergiven', 'd4_wall', 'd4_codeask',
  'd4_lighterask', 'd4_lighter', 'd4_lightergiven', 'd4_coffeeask', 'd4_coffee', 'd4_coffeegiven', 'd4_pw',
  'd4_b1', 'd4_b2', 'd4_b3', 'd4_b4', 'd4_b5', 'd4_p1', 'd4_p2', 'd4_p3', 'd4_p4', 'd4_p5'];

// ---------- ✏️ KASPER COMES ALONG ----------
// On day 4 Kasper (at his desk at Rigspolitiet, the one from day 1) Talk to him and he follows you
// (out of the building, down into the metro, on the train, out at Nørrebro St.) until you
// reach the control room, where he walks over to his screens. Place.js calls companion()
// every time a place/area opens. Flags: d4_follow (he's coming), d4_here (he's arrived).
const kasperNight = () => !state.solved[4] && !!state.solved[3] && currentDay() >= 4 && unlockedDays() >= 4;
const DESK_SPOT = [4, 4]; // his desk at Rigspolitiet (day 1 puts him there too)
const ON_THE_WAY = [
  'Nørrebro St. Metroen fra Polititorvet, mod Vanløse. Syv minutter.',
  'Jeg har aldrig været med ude i marken før. Er det altid så vådt?',
  'Jeg har tre harddiske, to laptops og en loddekolbe med. Man ved aldrig.',
  'Krogh sagde, jeg skulle "holde mig i baggrunden". Jeg er rigtig god til baggrunden.',
];
let wayI = 0;
export function companion(scene) {
  if (!kasperNight() || flag('d4_here') || scene.placeId === 'hjem') return;
  const p = scene.player;
  if (!flag('d4_follow')) { // waiting at your desk
    if (scene.placeId !== 'rigspolitiet' || scene.areaId !== 'inside') return;
    if (!scene.npc('kasper')) scene.addNpc('kasper', DESK_SPOT[0], DESK_SPOT[1], 'right', 'kasper', KASPER);
    scene.companion = { id: 'kasper', talk: async () => {
      await ui.talk([
        [KASPER, `${N()}! Der er du. Krogh siger, jeg skal med dig ud i marken. Mig! Ud i marken!`, 'kasper'],
        [KASPER, 'Nørrebro St. Metroselskabet har givet os overvågningen fra mandag nat – men den ligger i deres kontrolrum.', 'kasper'],
        [KASPER, 'Jeg har laptoppen og alle kablerne. Gå du bare forrest – jeg følger efter.', 'kasper'],
      ]);
      setFlag('d4_follow'); scene.npcFollow('kasper');
      scene.companion.talk = onTheWay;
      ui.toast('Kasper følger med dig. Tag metroen fra Polititorvet til Nørrebro St. og gå ind i kontrolrummet under banen.', 6000);
    } };
    return;
  }
  // following: he turns up right behind you
  const back = { up: [0, 1], down: [0, -1], left: [1, 0], right: [-1, 0] }[p.dir] || [0, 1];
  scene.addNpc('kasper', Math.floor(p.x / 16) + back[0], Math.floor(p.y / 16) + back[1], p.dir, 'kasper', KASPER);
  const k = scene.npc('kasper'); if (k) k.setPosition(p.x + back[0] * 14, p.y + back[1] * 14);
  if (scene.placeId === 'norrebro' && scene.areaId === 'inside') { // the control room: he goes to his screens
    setFlag('d4_here');
    scene.npcGoTo('kasper', 5, 4, 0, () => { const n = scene.npc('kasper'); if (n) { n.dir = 'down'; scene.npcStand(n); } });
    ui.toast('Tal med Kasper ved skærmene', 5000);
    return; // from here on day 4's own script talks for him
  }
  scene.npcFollow('kasper');
  scene.companion = { id: 'kasper', talk: onTheWay };
}
async function onTheWay() {
  await ui.say(KASPER, ON_THE_WAY[wayI++ % ON_THE_WAY.length], 'kasper');
}

// ---------- CCTV pictures (inline SVG; T() writes pixel-font text) ----------
const T = (x, y, size, fill, text, extra = '') => `<text x="${x}" y="${y}" font-family="VT323, monospace" font-size="${size}" fill="${fill}" ${extra}>${text}</text>`;
const cam = (label, time, body) => `<svg class="cctv-img" viewBox="0 0 160 120" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
  <rect width="160" height="120" fill="#0d1218"/>${body}
  ${Array.from({ length: 30 }, (_, i) => `<rect x="${(i * 53) % 160}" y="${(i * 37) % 120}" width="1" height="4" fill="#9fb6d633"/>`).join('')}
  <rect x="0" y="0" width="160" height="10" fill="#00000088"/>${T(3, 8, 8, '#e9ecef', label)}${T(132, 8, 8, '#c0302a', '● REC')}
  <rect x="0" y="111" width="160" height="9" fill="#00000088"/>${T(3, 118, 8, '#e9ecef', `30-11-2026  ${time}`)}
  <rect width="160" height="120" fill="#7ad17a" opacity="0.06"/></svg>`;

const CLIP1 = cam('CAM 14 · METRO PERRON', '23:51:40', `
  <rect x="0" y="10" width="160" height="40" fill="#1a2230"/><rect x="0" y="50" width="160" height="6" fill="#f2d13a55"/>
  <rect x="0" y="56" width="160" height="56" fill="#3a3f4a"/>
  <rect x="0" y="16" width="110" height="34" fill="#9aa0aa"/><rect x="0" y="20" width="110" height="10" fill="#1d2a3a"/>
  ${[8, 30, 52, 74, 96].map((x) => `<rect x="${x}" y="21" width="16" height="8" fill="#ffe7a055"/>`).join('')}
  <rect x="60" y="30" width="18" height="20" fill="#2c2f38"/><rect x="61" y="31" width="7" height="19" fill="#ffe7a033"/>
  <rect x="82" y="58" width="9" height="20" fill="#3f8f5a"/><rect x="81" y="52" width="11" height="8" fill="#356f4a"/><rect x="84" y="54" width="5" height="5" fill="#e3b48f"/>
  <rect x="84" y="78" width="2" height="8" fill="#1b1d24"/><rect x="88" y="78" width="2" height="8" fill="#1b1d24"/><rect x="90" y="62" width="3" height="4" fill="#5fa3c9"/>
  ${T(96, 70, 7, '#f2c76b', '← hende?')}`);

const CLIP2 = cam('CAM 9 · RULLETRAPPE OP', '23:52:55', `
  <polygon points="40,112 120,112 100,10 60,10" fill="#2c2f38"/>
  ${Array.from({ length: 12 }, (_, i) => `<rect x="${44 + i * 1.5}" y="${108 - i * 8}" width="${72 - i * 3}" height="2" fill="#4b4f59"/>`).join('')}
  <polygon points="36,112 42,112 62,10 58,10" fill="#9aa0aa"/><polygon points="118,112 124,112 102,10 98,10" fill="#9aa0aa"/>
  <rect x="76" y="44" width="10" height="18" fill="#3f8f5a"/><rect x="75" y="38" width="12" height="8" fill="#356f4a"/>
  <rect x="77" y="62" width="3" height="7" fill="#1b1d24"/><rect x="82" y="62" width="3" height="7" fill="#1b1d24"/>
  ${T(92, 52, 7, '#f2c76b', 'alene')}`);

// The corrupted street frame (also used as the picture in the puzzle)
const FRAME_BODY = `
  <rect x="0" y="10" width="160" height="16" fill="#1d222c"/>${[0, 16, 32, 48, 64, 80, 96, 112, 128, 144].map((x) => `<rect x="${x}" y="12" width="2" height="12" fill="#3b4558"/>`).join('')}
  <rect x="0" y="10" width="160" height="2" fill="#8a2f35"/>
  <rect x="6" y="26" width="12" height="64" fill="#2c3442"/><rect x="6" y="26" width="3" height="64" fill="#3b4558"/>
  <circle cx="146" cy="34" r="20" fill="#ffd27a18"/><rect x="145" y="28" width="2" height="62" fill="#1e2128"/><rect x="141" y="26" width="10" height="4" fill="#ffe7a0"/>
  <rect x="0" y="88" width="160" height="8" fill="#545a68"/><rect x="0" y="96" width="160" height="16" fill="#2a2e38"/>
  <rect x="38" y="38" width="76" height="8" fill="#5d626d"/><rect x="44" y="40" width="64" height="18" fill="#1d2a3a"/>
  <rect x="52" y="43" width="10" height="4" fill="#b8b8c0"/><rect x="52" y="47" width="10" height="9" fill="#5a5a5a"/>
  <rect x="36" y="56" width="80" height="38" fill="#7a7f88"/><rect x="36" y="56" width="80" height="2" fill="#9aa0aa"/>
  <rect x="36" y="58" width="5" height="28" fill="#c0302a"/><rect x="111" y="58" width="5" height="28" fill="#c0302a"/>
  <rect x="37" y="60" width="3" height="10" fill="#ff6a5a"/><rect x="112" y="60" width="3" height="10" fill="#ff6a5a"/>
  ${T(63, 69, 8, '#d9dde3', 'VOLVO')}
  <rect x="58" y="74" width="36" height="10" fill="#e9ecef"/><rect x="58" y="74" width="3" height="10" fill="#2a5fd1"/>
  ${T(62, 82, 9, '#1b1d24', 'C')}<rect x="67" y="76" width="5" height="7" fill="#9aa0aa"/>
  ${T(74, 82, 9, '#1b1d24', '4')}<rect x="79" y="76" width="4" height="7" fill="#9aa0aa"/><rect x="84" y="76" width="2" height="7" fill="#9aa0aa"/>
  ${T(86, 82, 9, '#1b1d24', '18')}
  <rect x="38" y="94" width="14" height="5" fill="#111216"/><rect x="100" y="94" width="14" height="5" fill="#111216"/>
  <rect x="116" y="54" width="10" height="38" fill="#8a8f98"/><rect x="117" y="56" width="8" height="10" fill="#1d2a3a"/>
  <rect x="128" y="58" width="10" height="26" fill="#3f8f5a"/><rect x="127" y="50" width="12" height="10" fill="#356f4a"/><rect x="129" y="53" width="5" height="5" fill="#e3b48f"/>
  <rect x="124" y="64" width="5" height="3" fill="#3f8f5a"/>
  <rect x="129" y="84" width="3" height="8" fill="#1b1d24"/><rect x="134" y="84" width="3" height="8" fill="#1b1d24"/>`;
const FRAME = cam('CAM 3 · NØRREBROGADE', '23:54:12', FRAME_BODY);
const FRAME_URL = `url("data:image/svg+xml;utf8,${encodeURIComponent(FRAME.replace('class="cctv-img" ', ''))}")`;

export const PICS = { clip1: CLIP1, clip2: CLIP2, frame: FRAME };

// ---------- ✏️ SIDE QUESTS (5 Dec) ----------
// Before the video, the evening is a chain of small favours. None of them change the story:
//   Kasper: the power is off → the cleaner Bo blocks the back room (his keys are in the bin by the kiosk)
//   → fuse box (main fuse 16 A) → Kasper forgot his adapter → Jonas at the bus stop has one if you find
//   his way to the airport → the screen wall is mixed up after the power cut → the archive code is with
//   Rasmus: he wants his lighter (Fluffy sniffs it out by the bikes) and a coffee (deposit bottles → kiosk)
//   → the yellow note → the password has expired: 3 security questions (plaque outside, ID card on the
//   desk, the mug by the coffee machine) → the video.
const BO = 'Bo (rengøring)';
const JONAS = 'Jonas (studerende)';
const D = () => state.dog?.name || 'hunden';
const BOTTLES = [[3, 9], [9, 5], [21, 3], [28, 9], [6, 3]]; // ✏️ deposit bottles on the street (tile x, y)
const PANT = 3, COFFEE = 15; // kr per bottle, kr for a coffee
const coins = () => state.d4coins || 0;
const held = () => BOTTLES.filter((_, i) => flag(`d4_b${i + 1}`) && !flag(`d4_p${i + 1}`)).length;

function tex(scene, key, draw) {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, 16, 16); const g = t.getContext();
  const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  draw(r); t.refresh();
}
const pics = {};
export function onEnter(area, scene) {
  if (scene.placeId !== 'norrebro' || state.solved[4]) return;
  if (area === 'outside') {
    tex(scene, 'd4_bottle', (r) => { r(7, 4, 2, 3, '#2f6b3a'); r(6, 7, 4, 7, '#3f8a4a'); r(7, 8, 1, 4, '#9fdcaa'); r(7, 3, 2, 1, '#c9a25a'); r(6, 14, 4, 1, '#00000055'); });
    tex(scene, 'd4_plaque', (r) => { r(3, 5, 10, 6, '#6e5a2e'); r(4, 6, 8, 4, '#c9a25a'); r(5, 7, 6, 1, '#6e5a2e'); r(5, 9, 4, 1, '#6e5a2e'); });
    BOTTLES.forEach(([x, y], i) => {
      if (flag(`d4_b${i + 1}`)) return;
      pics[`d4_b${i + 1}`] = scene.add.image(x * 16 + 8, y * 16 + 8, 'd4_bottle').setDepth(9);
      scene.addObject(`d4_b${i + 1}`, x, y, 'Tom flaske');
    });
    scene.add.image(12 * 16 + 8, 2 * 16 + 8, 'd4_plaque').setDepth(9);
    scene.addObject('d4_plaque', 12, 2, 'Mindeplade');
  } else {
    tex(scene, 'd4_fuse', (r) => { r(3, 2, 10, 12, '#4a4f58'); r(4, 3, 8, 10, '#8a8f98'); [5, 7, 9].forEach((x) => r(x, 5, 1, 4, '#22252b')); r(7, 10, 2, 2, '#f2d13a'); });
    scene.add.image(12 * 16 + 8, 1 * 16 + 8, 'd4_fuse').setDepth(9);
    scene.addObject('d4_fuse', 12, 1, 'Sikringsskab');
    if (!flag('d4_power')) darkRoom(scene);
  }
}

// ✏️ before the fuse box is fixed the control room is dark: only a little glow around you
let dark = null;
function darkRoom(scene) {
  const W = scene.mapW * 16, H = scene.mapH * 16;
  const shade = scene.add.rectangle(0, 0, W, H, 0x020308, 0.82).setOrigin(0).setDepth(22);
  const torch = scene.add.image(0, 0, 'glow').setBlendMode(Phaser.BlendModes.ADD).setScale(1.6).setAlpha(0.5).setTint(0xcfd8ff).setDepth(23);
  const fuse = scene.add.image(12 * 16 + 8, 1 * 16 + 10, 'glow').setBlendMode(Phaser.BlendModes.ADD).setScale(0.45).setAlpha(0.35).setTint(0xf2d13a).setDepth(23); // a little LED on the fuse box
  scene.tweens.add({ targets: fuse, alpha: 0.12, yoyo: true, repeat: -1, duration: 700 });
  const follow = scene.time.addEvent({ delay: 16, loop: true, callback: () => { const p = scene.player; if (p) torch.setPosition(p.x, p.y); } });
  dark = { scene, shade, torch, fuse, follow };
}
function lightsOn() {
  if (!dark) return;
  const { scene, shade, torch, fuse, follow } = dark; dark = null;
  if (!scene.sys.isActive()) return;
  follow.remove(); fuse.destroy();
  scene.tweens.add({ targets: shade, alpha: 0, duration: 200, yoyo: true, hold: 80, repeat: 1, onComplete: () => { // flicker, then on
    scene.tweens.add({ targets: [shade, torch], alpha: 0, duration: 600, onComplete: () => { shade.destroy(); torch.destroy(); } });
  } });
}
function pickUp(scene, id) {
  scene.interactables = scene.interactables.filter((it) => it.id !== id);
  pics[id]?.destroy(); delete pics[id];
}

// ✏️ Fluffy's extra option in the dog menu (dog.js asks for it): sniff out Rasmus' lighter
export function dogAction(scene) {
  if (scene.placeId !== 'norrebro' || scene.areaId !== 'outside' || !flag('d4_lighterask') || flag('d4_lighter')) return null;
  return { label: 'Snus efter lighteren 👃', run: () => new Promise((res) => {
    ui.busy = true;
    scene.dogGoTo([[8, 5], [6, 5]], () => {
      const d = scene.dog;
      scene.tweens.add({ targets: d, x: d.x + 2, duration: 60, yoyo: true, repeat: 8, onComplete: async () => {
        sfx('wuf');
        scene.dogParked = false; scene.trail = [];
        ui.busy = false;
        await ui.say(null, `${D()} graver mellem cykelhjulene og kommer tilbage med noget i munden: en lille rød lighter med et metroklistermærke.`);
        setFlag('d4_lighter'); ui.toast('Giv lighteren til Rasmus', 4000);
        res();
      } });
    });
  }) };
}

// the HUD line: what to do next
function goal() {
  if (!flag('d4_kasper')) return flag('d4_here') ? 'Tal med Kasper ved skærmene' : flag('d4_follow') ? 'Gå ind i kontrolrummet – døren under banen' : 'Find kontrolrummet – døren under banen';
  if (!flag('d4_power')) {
    if (flag('d4_cleaner')) return 'Få strømmen tilbage: sikringsskabet i baglokalet';
    return flag('d4_keys') ? 'Giv Bo nøglerne' : flag('d4_keysask') ? 'Find Bos nøgler: skraldespanden ved kiosken' : 'Kom ind i baglokalet til sikringsskabet';
  }
  if (!flag('d4_adapterask')) return 'Fortæl Kasper, at strømmen er tilbage';
  if (!flag('d4_adaptergiven')) return flag('d4_adapter') ? 'Giv Kasper adapteren' : flag('d4_bus') ? 'Spørg Jonas om en adapter' : 'Find en USB-C-til-HDMI-adapter';
  if (!flag('d4_wall')) return 'Sæt skærmvæggen rigtigt op';
  if (!flag('d4_codeask')) return 'Tal med Kasper';
  if (!flag('d4_vagt')) {
    if (!flag('d4_lighterask')) return 'Spørg vagten Rasmus om koden';
    if (!flag('d4_lightergiven')) return flag('d4_lighter') ? 'Giv lighteren til Rasmus' : `Find Rasmus' lighter ved cykelstativet – måske kan ${D()} hjælpe`;
    if (flag('d4_coffee')) return 'Giv Rasmus kaffen';
    return coins() + held() * PANT >= COFFEE ? 'Køb en kaffe i kiosken' : `Saml pantflasker og køb en kaffe til Rasmus (${coins()} kr)`;
  }
  if (!flag('d4_code')) return 'Find den gule seddel under tastaturet';
  if (!flag('d4_pw')) return 'Log ind på computeren';
  return 'Tal med Kasper';
}
export function hudText() {
  if (state.solved[4] || currentDay() !== 4) return null;
  return `<span class="tag">Dag 4</span> · Overvågningen &nbsp;<span class="hud-where">➜ ${goal()}</span>`;
}

// ---------- small windows ----------
function mini(title, html, setup) {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>${title}</h2>${html}<div class="cf-feedback q3-fb"></div><div class="row q3-row"><button class="btn ghost q3-close">Luk</button></div>`, 'q3 q4');
    const box = m.box, fb = box.querySelector('.q3-fb');
    box.addEventListener('keydown', (e) => e.stopPropagation());
    const say = (t, bad) => { fb.innerHTML = t; fb.classList.toggle('bad', !!bad); };
    const end = (ok) => { m.close(); resolve(ok); };
    box.querySelector('.q3-close').onclick = () => end(false);
    setup(box, { say, end });
  });
}

// (5) the fuse box: switch on screens, archive and lights without tripping the 16 A main fuse
const CIRCUITS = [ // ✏️ switch 1–5 → circuit (the labels have worn off)
  { name: 'Varmeblæser', a: 8, want: false }, { name: 'Skærmvæg', a: 6, want: true }, { name: 'Kaffeautomat', a: 10, want: false },
  { name: 'Videoarkiv', a: 4, want: true }, { name: 'Lys', a: 2, want: true },
];
function fuseMini() {
  return mini('Sikringsskabet', `<div class="sub">Etiketterne er slidt af kontakterne. Skærmvæg, videoarkiv og lys skal være tændt – men hovedsikringen kan kun klare <b>16 A</b>. Over det springer den.</div>
    <div class="q4-fuse">
      <div class="q4-sw">${CIRCUITS.map((_, i) => `<button class="q4-k" data-i="${i}"><span class="q4-lever"></span><b>${i + 1}</b></button>`).join('')}</div>
      <div class="q4-lamps">${CIRCUITS.map((c, i) => `<div class="q4-l" data-i="${i}"><i></i>${c.name}</div>`).join('')}</div>
      <div class="q4-amp">Belastning: <b>0</b> / 16 A</div>
    </div>`, (box, { say, end }) => {
    const on = CIRCUITS.map(() => false);
    const draw = () => {
      box.querySelectorAll('.q4-k').forEach((b, i) => b.classList.toggle('on', on[i]));
      box.querySelectorAll('.q4-l').forEach((l, i) => l.classList.toggle('on', on[i]));
      box.querySelector('.q4-amp b').textContent = on.reduce((s, v, i) => s + (v ? CIRCUITS[i].a : 0), 0);
    };
    box.querySelectorAll('.q4-k').forEach((b) => { b.onclick = () => {
      const i = +b.dataset.i; on[i] = !on[i]; sfx('click');
      const load = on.reduce((s, v, k) => s + (v ? CIRCUITS[k].a : 0), 0);
      if (load > 16) { on.fill(false); draw(); say(`KLIK! ${load} A er for meget – hovedsikringen sprang, og alt gik ud igen.`, true); return; }
      draw();
      if (on.every((v, k) => v === CIRCUITS[k].want)) {
        say('Skærmene summer. Lyset blinker og bliver tændt. Videoarkivet starter op.');
        box.querySelectorAll('.q4-k').forEach((x) => { x.disabled = true; });
        const row = box.querySelector('.q3-row'); row.innerHTML = '<button class="btn ok">Godt ›</button>'; row.querySelector('.ok').onclick = () => end(true);
      } else say('');
    }; });
    draw();
  });
}

// (6) Jonas' way to the airport: his 5C is cancelled
const BOARD = [ // ✏️ [line, towards, when]
  ['5C', 'Lufthavnen', 'AFLYST – vejarbejde'], ['5C', 'Husum', '3 min'], ['350S', 'Ballerup St.', '6 min'],
  ['M3', 'Cityringen → Kongens Nytorv', '2 min'], ['F', 'S-tog → Hellerup', '4 min'],
];
const BOARD_RIGHT = 3;
const LINE_COLORS = { // ✏️ badge colour per line
  '5C': 'background:#5fc3f0;color:#0b0f17', '350S': 'background:#2a6fd1;color:#fff', F: 'background:#f2d13a;color:#0b0f17', M3: 'background:#c0302a;color:#fff',
};
function busMini() {
  return mini('Afgange · Nørrebro St.', `<div class="sub">Jonas: "Jeg skal til Lufthavnen – flyet går kl. 06. Min 5C er aflyst. Hvad gør jeg?" Lufthavnen ligger på metrolinje M2. M2 og M3 mødes på Kongens Nytorv.</div>
    <div class="q4-board">${BOARD.map(([l, t, w], i) => `<button class="q4-dep" data-i="${i}"><b style="${LINE_COLORS[l] || ''}">${l}</b><span>${t}</span><em>${w}</em></button>`).join('')}</div>`, (box, { say, end }) => {
    box.querySelectorAll('.q4-dep').forEach((b) => { b.onclick = () => {
      const i = +b.dataset.i;
      if (i === BOARD_RIGHT) { say('Jonas: "M3 til Kongens Nytorv og skift til M2. Selvfølgelig! Tak!"'); const row = box.querySelector('.q3-row'); row.innerHTML = '<button class="btn ok">Godt ›</button>'; row.querySelector('.ok').onclick = () => end(true); }
      else if (i === 0) say('Jonas: "Den er jo aflyst…"', true);
      else say(`Jonas: "${BOARD[i][1]}? Det er den forkerte vej."`, true);
    }; });
  });
}

// (7) the screen wall: put every monitor back on the right camera
const FEEDS = [ // ✏️ [what the monitor shows, the right camera]
  ['Trin, der glider opad. Et skilt: "Udgang ↑".', 2],
  ['Lange rækker af cykler under en lygtepæl.', 5],
  ['Spor, en perronkant og glasvægge med døre.', 1],
  ['En betonsøjle, en vejbane og jernbanebroens underside.', 3],
  ['Et stoppestedsskilt. En bus kører forbi.', 6],
  ['En glasdør set oppefra – og en mand i gul vest, der ryger.', 4],
];
const CAMS = ['Metroperronen', 'Rulletrappen', 'Gaden under banen', 'Indgangen til kontrolrummet', 'Cykelstativet', 'Busstoppestedet'];
const MAP = `<svg class="q4-map" viewBox="0 0 300 150" xmlns="http://www.w3.org/2000/svg" font-family="VT323" font-size="12">
  <rect width="300" height="150" fill="#0b0f17"/><rect x="0" y="34" width="300" height="16" fill="#3b4558"/><text x="6" y="46" fill="#cfd6e4">S-TOGSBANEN (bro)</text>
  <rect x="0" y="70" width="300" height="22" fill="#2a2e38"/><text x="6" y="85" fill="#8a93a6">Nørrebrogade</text>
  <rect x="150" y="104" width="120" height="36" fill="#1d2a3a" stroke="#4a6a8a"/><text x="156" y="128" fill="#9fc0e0">Metro (under jorden)</text>
  ${[[252, 122, 1], [178, 96, 2], [110, 60, 3], [128, 22, 4], [42, 22, 5], [262, 60, 6]].map(([x, y, n]) => `<circle cx="${x}" cy="${y}" r="8" fill="#c0302a"/><text x="${x}" y="${y + 4}" fill="#fff" text-anchor="middle">${n}</text>`).join('')}
  <text x="56" y="18" fill="#cfd6e4">cykler</text><text x="140" y="18" fill="#cfd6e4">kontrolrum</text><text x="210" y="70" fill="#cfd6e4">bus</text>
</svg>`;
function wallMini() {
  return mini('Skærmvæggen', `<div class="sub">Efter strømsvigtet viser skærmene kameraerne i tilfældig rækkefølge. Kortet ved siden af viser, hvor kamera 1–6 hænger. Sæt hver skærm på det kamera, der kan se det, skærmen viser.</div>
    ${MAP}
    <div class="q4-feeds">${FEEDS.map(([t], i) => `<label class="q4-feed"><span class="q4-mon">${t}</span><select data-i="${i}"><option value="">CAM ?</option>${CAMS.map((_, k) => `<option value="${k + 1}">CAM ${k + 1}</option>`).join('')}</select></label>`).join('')}</div>
    <div class="row"><button class="btn q4-check">Tjek</button></div>`, (box, { say, end }) => {
    box.querySelector('.q4-check').onclick = () => {
      const sel = [...box.querySelectorAll('.q4-feed select')];
      if (sel.some((s) => !s.value)) return say('Der er stadig skærme uden kamera.', true);
      const right = sel.filter((s) => +s.value === FEEDS[+s.dataset.i][1]).length;
      if (right < FEEDS.length) return say(`Kasper: "${right} af ${FEEDS.length} passer. Kig på kortet igen."`, true);
      say('Kasper: "Perfekt. Nu kan jeg se hele stationen."');
      const row = box.querySelector('.q3-row'); row.innerHTML = '<button class="btn ok">Godt ›</button>'; row.querySelector('.ok').onclick = () => end(true);
    };
  });
}

// (8) the expired password: three security questions
const SECURITY = [ // ✏️ [question, accepted answers]
  ['Hvilket år åbnede Nørrebro Station?', ['1930']],
  ['Brugerens medarbejdernummer?', ['2417']],
  ['Navnet på dit første kæledyr?', ['ludvig']],
];
function pwMini() {
  return mini('Metro Service · Log ind', `<div class="sub">Bruger: <b>rholm</b> · Adgangskode: ●●●●●●●●●●●●<br><span style="color:#ff9a8f">Adgangskoden er udløbet.</span> Besvar sikkerhedsspørgsmålene for at fortsætte.</div>
    <div class="q4-pw">${SECURITY.map(([q], i) => `<label>${q}<input data-i="${i}" autocomplete="off"></label>`).join('')}</div>
    <div class="row"><button class="btn q4-check">Log ind</button></div>`, (box, { say, end }) => {
    const go = () => {
      const ins = [...box.querySelectorAll('.q4-pw input')];
      const right = ins.filter((x) => SECURITY[+x.dataset.i][1].includes(x.value.trim().toLowerCase())).length;
      if (right < SECURITY.length) return say(`${right} af ${SECURITY.length} svar er rigtige. Svarene findes et sted på stationen.`, true);
      say('Adgangskoden er nulstillet. Velkommen, Rasmus.');
      const row = box.querySelector('.q3-row'); row.innerHTML = '<button class="btn ok">Godt ›</button>'; row.querySelector('.ok').onclick = () => end(true);
    };
    box.querySelector('.q4-check').onclick = go;
    box.querySelectorAll('.q4-pw input').forEach((x) => { x.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') go(); }; });
  });
}

// the kiosk: deposit bottles, coffee, (no) adapter
async function kiosk() {
  const opts = [], acts = [];
  if (held()) { opts.push(`Pant ${held()} ${held() === 1 ? 'flaske' : 'flasker'}`); acts.push('pant'); }
  opts.push(`Køb en kaffe (${COFFEE} kr)`); acts.push('coffee');
  if (flag('d4_adapterask') && !flag('d4_adapter')) { opts.push('Spørg efter en USB-C-til-HDMI-adapter'); acts.push('adapter'); }
  opts.push('Gå'); acts.push('go');
  const c = await ui.choose('Kiosken', `Nattekiosken under banen. Ved kassen: "Efter midnat: KUN KONTANTER." Du har ${coins()} kr.`, opts);
  const a = acts[c];
  if (a === 'pant') {
    const n = held();
    BOTTLES.forEach((_, i) => { if (flag(`d4_b${i + 1}`)) setFlag(`d4_p${i + 1}`); });
    state.d4coins = coins() + n * PANT; save();
    await ui.say(null, `Pantautomaten klirrer. +${n * PANT} kr. Du har nu ${coins()} kr.`);
  } else if (a === 'coffee') {
    if (flag('d4_coffee')) return ui.say(null, 'Du har allerede en kaffe. Den bliver kold.');
    if (coins() < COFFEE) return ui.say(null, `Kaffen koster ${COFFEE} kr. Du har ${coins()} kr. Kortet virker ikke efter midnat.${held() ? ' Du kunne pante flaskerne.' : ' Der ligger altid tomme flasker rundt omkring.'}`);
    state.d4coins = coins() - COFFEE; setFlag('d4_coffee');
    await ui.say(null, 'Én stor sort kaffe i et papkrus. Den er brandvarm.');
    if (flag('d4_coffeeask')) ui.toast('Giv kaffen til Rasmus', 4000);
  } else if (a === 'adapter') {
    await ui.say(null, 'Ekspedienten finder en adapter: 179 kr. Kun kontanter. Han nikker mod busstoppestedet: "Ham med den kæmpe rygsæk har sikkert en. Han har ledninger til alt."');
  }
}

async function kasperIntro() {
  await ui.talk([
    flag('d4_follow') ? [KASPER, 'Så er vi her. Kontrolrummet. Lad mig lige få det hele koblet til.', 'kasper']
      : [KASPER, `${N()}! Kasper – fra kontoret, du ved, ham uden vinduesplads. Krogh sendte mig herud med de tekniske ting.`, 'kasper'],
    [KASPER, 'Metroselskabet har givet os optagelserne fra mandag nat. Perronen, rulletrappen og gaden under banen.', 'kasper'],
    [KASPER, '…Øh. Skærmene er sorte. Strømmen er gået herinde. Sikringsskabet sidder i baglokalet derovre.', 'kasper'],
  ]);
  setFlag('d4_kasper');
  ui.toast('Nyt mål: Få strømmen tilbage – sikringsskabet i baglokalet', 5000);
}

async function talkKasper(api) {
  if (!flag('d4_kasper')) return kasperIntro();
  if (!flag('d4_power')) return ui.say(KASPER, flag('d4_cleaner') ? 'Sikringsskabet sidder på væggen i baglokalet. Jeg rører ikke ved strøm. Jeg har set, hvad der sker.' : 'Rengøringsmanden holder døren til baglokalet. Kan du få ham til at flytte sig?', 'kasper');
  if (!flag('d4_adapterask')) {
    await ui.talk([
      [KASPER, 'Strøm! Du er en helt. Så kobler jeg laptoppen på skærmvæggen…', 'kasper'],
      [KASPER, '…hvor er den? Jeg har tre harddiske og en loddekolbe med. Men ikke en USB-C-til-HDMI-adapter.', 'kasper'],
      [KASPER, 'Kiosken udenfor sælger måske en?', 'kasper'],
    ]);
    setFlag('d4_adapterask'); ui.toast('Nyt mål: Find en USB-C-til-HDMI-adapter', 4500);
    return;
  }
  if (!flag('d4_adaptergiven')) {
    if (!flag('d4_adapter')) return ui.say(KASPER, 'Uden adapter er jeg bare en mand med en meget dyr laptop.', 'kasper');
    await ui.talk([
      [KASPER, 'En adapter! Hvor fandt du den? Nej, sig det ikke.', 'kasper'],
      [KASPER, 'Sådan. Øh… skærmene viser kameraerne i tilfældig rækkefølge efter strømsvigtet. Gå hen til skærmvæggen og sæt dem rigtigt. Kortet over kameraerne hænger lige ved siden af.', 'kasper'],
    ]);
    setFlag('d4_adaptergiven'); ui.toast('Nyt mål: Sæt skærmvæggen rigtigt op', 4500);
    return;
  }
  if (!flag('d4_wall')) return ui.say(KASPER, 'Skærmvæggen – derovre. Sæt hver skærm på det rigtige kamera.', 'kasper');
  if (!flag('d4_codeask')) {
    await ui.talk([
      [KASPER, 'Fint. Nu skal jeg bare ind i videoarkivet…', 'kasper'],
      [KASPER, 'Det er kodebeskyttet. Vagten har koden – Rasmus. Han står udenfor under banen.', 'kasper'],
    ]);
    setFlag('d4_codeask'); ui.toast('Nyt mål: Spørg vagten Rasmus om koden', 4500);
    return;
  }
  if (!flag('d4_code')) return ui.say(KASPER, flag('d4_vagt') ? 'Han sagde under tastaturet? Ved computerne lige her.' : 'Rasmus står udenfor under banen. Han har koden.', 'kasper');
  if (!flag('d4_pw')) return ui.say(KASPER, 'Tast koden ind på computeren. Jeg tør ikke selv – sidst jeg prøvede, låste jeg hele Rigspolitiets printer.', 'kasper');
  await ui.say(KASPER, 'Vi er inde. Lad os se, hvad Maja gjorde, da hun kom hertil.', 'kasper');
  await api.startLevel();
}

async function talkVagt() {
  if (!flag('d4_codeask')) {
    return ui.talk([
      [VAGT, 'Rasmus, metrovagt. Jeg har nattevagten her på Nørrebro – også mandag.', 'vagt'],
      [VAGT, 'Det her er en af de travleste stationer i landet. Metro under jorden, S-tog over hovedet.', 'vagt'],
      flag('d4_here') ? [VAGT, 'Kontrolrummet er døren under banen. Tal med jeres tekniker derinde.', 'vagt']
        : [VAGT, 'Skal I ind til optagelserne? Kontrolrummet er døren under banen. Gå ind med jeres tekniker og tal med ham derinde.', 'vagt'],
    ]);
  }
  if (!flag('d4_lightergiven')) {
    if (flag('d4_lighter')) {
      await ui.talk([[VAGT, 'Min lighter! Hvor var den? …Hunden fandt den? Den hund skal have en medalje.', 'vagt'], [null, 'Rasmus tænder en smøg og puster ud.']]);
      setFlag('d4_lightergiven');
    } else {
      await ui.talk([
        [VAGT, 'Koden til arkivet? Ja ja. Men først en smøg. Jeg har stået her i fire timer.', 'vagt'],
        [VAGT, 'Problemet er, at min lighter er væk. Jeg tabte den på runden – et sted ved cykelstativet. Der er en million cykler.', 'vagt'],
      ]);
      if (!flag('d4_lighterask')) { setFlag('d4_lighterask'); ui.toast(`Måske kan ${D()} snuse lighteren op? Tryk [E] ved ${D()}.`, 6000); }
      return;
    }
  }
  if (!flag('d4_coffeegiven')) {
    if (flag('d4_coffee')) {
      await ui.talk([
        [VAGT, 'Kaffe? Til mig? Du er den første betjent, der nogensinde har haft kaffe med.', 'vagt'],
        [VAGT, 'Koden til arkivet står på en gul seddel under tastaturet. Ja ja, jeg ved det godt. Sig det ikke til min chef.', 'vagt'],
      ]);
      setFlag('d4_coffeegiven'); setFlag('d4_vagt'); ui.toast('Find den gule seddel under tastaturet', 4500);
    } else {
      await ui.talk([
        [VAGT, 'Ahh. Det var tiltrængt. Nu mangler jeg bare en kaffe, så kan jeg tænke igen.', 'vagt'],
        [VAGT, 'Kiosken under banen. Men den tager kun kontanter om natten. Folk efterlader altid tomme flasker rundt omkring – pant dem.', 'vagt'],
      ]);
      setFlag('d4_coffeeask');
    }
    return;
  }
  return ui.say(VAGT, 'Under tastaturet. Gul seddel. Jeg skifter den. I morgen. Måske.', 'vagt');
}

async function talkBo() {
  if (flag('d4_cleaner')) return ui.say(BO, 'Pas på, det er stadig vådt derinde. Og tak for nøglerne – andebasse og det hele.', 'rengoring');
  if (flag('d4_keys')) {
    await ui.talk([[BO, 'Mine nøgler! Med gummianden og det hele! Tusind tak.', 'rengoring'], [BO, 'Så flytter jeg vognen. Gå bare ind, men pas på – det er vådt.', 'rengoring']]);
    setFlag('d4_cleaner');
    const s = SCENE(); s?.npcGoTo('bo', 16, 6, 0);
    return;
  }
  await ui.talk([
    [BO, 'Vådt gulv! Du kan ikke komme forbi.', 'rengoring'],
    [BO, 'Og jeg kan ikke flytte vognen – den er låst fast, og jeg har tabt mine nøgler.', 'rengoring'],
    [BO, 'Jeg tømte skraldespanden ude ved kiosken for ti minutter siden. De må være røget med. Der hænger en gul gummiand i dem.', 'rengoring'],
  ]);
  if (!flag('d4_keysask')) { setFlag('d4_keysask'); ui.toast('Find Bos nøgler i skraldespanden ved kiosken', 4500); }
}

async function talkJonas() {
  if (!flag('d4_bus')) {
    await ui.talk([[JONAS, 'Undskyld – ved du, hvordan jeg kommer til Lufthavnen? Min bus er aflyst, og jeg skal med et fly kl. 06.', 'student'], [null, 'Han peger på afgangstavlen ved stoppestedet.']]);
    if (!(await busMini())) return;
    setFlag('d4_bus');
    await ui.say(JONAS, 'Du har reddet min juleferie. Hvis du mangler noget – jeg har ledninger til alt i den her rygsæk.', 'student');
  }
  if (flag('d4_adapter')) return ui.say(JONAS, 'God tur med efterforskningen! Jeg skal nå metroen.', 'student');
  if (flag('d4_adapterask')) {
    await ui.say(JONAS, 'USB-C til HDMI? Selvfølgelig. Tag den – jeg har tre.', 'student');
    setFlag('d4_adapter'); ui.toast('Giv adapteren til Kasper', 4500);
  }
}

let SCENE = () => null;
export async function interact(id, api) {
  SCENE = () => api.scene;
  const solved = !!state.solved[4];
  if (id === 'vagt') {
    if (solved) { await ui.say(VAGT, 'Fandt I noget? Jeg håber, I fanger ham. Det er min station, det her.', 'vagt'); return true; }
    await talkVagt(); return true;
  }
  if (id === 'kasper') {
    if (solved) { await ui.say(KASPER, 'Jeg kører pladen igennem registret. "C", "4" og "18" – det er stadig nogle tusinde biler. Men det er en start.', 'kasper'); return true; }
    await talkKasper(api); return true;
  }
  if (id === 'bo') { await talkBo(); return true; }
  if (id === 'jonas') { await talkJonas(); return true; }
  if (solved) return false;
  if (id.startsWith('d4_b')) {
    setFlag(id); pickUp(api.scene, id); sfx('click');
    ui.toast(`Tom flaske (+${PANT} kr i pant) · ${held()} i lommen`, 2500); return true;
  }
  if (id === 'd4_plaque') { await ui.say(null, 'En messingplade: "NØRREBRO STATION · Åbnet 1930 · Cityringens station åbnet 2019".'); return true; }
  if (id === 'kiosk' && api.area === 'outside') { await kiosk(); return true; }
  if (id === 'bin' && flag('d4_keysask') && !flag('d4_keys')) {
    await ui.say(null, 'Du roder mellem kaffebægre og pizzabakker… Dér! Et nøgleknippe med en lille gul gummiand.');
    setFlag('d4_keys'); ui.toast('Giv nøglerne til Bo', 4000); return true;
  }
  if (id === 'd4_fuse') {
    if (flag('d4_power')) { await ui.say(null, 'Sikringsskabet. Skærmvæg, arkiv og lys: tændt. Varmeblæseren og kaffeautomaten må vente.'); return true; }
    if (await fuseMini()) { setFlag('d4_power'); lightsOn(); ui.toast(flag('d4_kasper') ? 'Strømmen er tilbage. Gå tilbage til Kasper.' : 'Strømmen er tilbage. Tal med Kasper.', 4500); }
    return true;
  }
  if (id === 'monitors') {
    if (!flag('d4_power')) { await ui.say(null, 'Skærmvæggen er sort. Ingen strøm.'); return true; }
    if (!flag('d4_adaptergiven')) { await ui.say(null, 'Skærmene viser bare "INGEN SIGNAL".'); return true; }
    if (flag('d4_wall')) { await ui.say(null, 'Seks kameraer, alle på deres rette plads. På kamera 4 står Rasmus stadig og ryger.'); return true; }
    if (await wallMini()) { setFlag('d4_wall'); ui.toast('Tal med Kasper', 3500); }
    return true;
  }
  if (id === 'desk') { await ui.say(null, 'Vagtens skrivebord. En madpakke, et halvt løst krydsord og et ID-kort: "Rasmus Holm · Metro Service · medarbejder nr. 2417".'); return true; }
  if (id === 'coffee') { await ui.say(null, flag('d4_power') ? 'Kaffeautomaten er slukket – den sprænger sikringen. Ved siden af står et krus med en sort labrador: "Ludvig – min første hund ❤".' : 'En kaffeautomat. Ved siden af står et krus med en sort labrador: "Ludvig – min første hund ❤".'); return true; }
  if (id === 'pcs') {
    if (flag('d4_pw')) { await ui.say(null, 'Videoarkivet. 30 dages optagelser fra hvert kamera.'); return true; }
    if (!flag('d4_power')) { await ui.say(null, 'Computeren er død. Ingen strøm.'); return true; }
    if (flag('d4_code')) {
      await ui.say(null, 'Du taster "Rulletrappe1"…');
      if (await pwMini()) { setFlag('d4_pw'); ui.toast('Du er inde. Tal med Kasper.', 4000); }
      return true;
    }
    if (flag('d4_vagt')) {
      setFlag('d4_code');
      await ui.say(null, 'Under tastaturet sidder en gul seddel: "arkiv: Rulletrappe1". Selvfølgelig.');
      await ui.say(null, 'Du taster koden ind…');
      if (await pwMini()) { setFlag('d4_pw'); ui.toast('Du er inde. Tal med Kasper.', 4000); }
      return true;
    }
    await ui.say(null, 'Videoarkivet beder om en adgangskode.'); return true;
  }
  return false;
}

// ---------- LEVEL 4: clips → 4×4 sliding puzzle → report ----------
const QUESTIONS = [
  { q: 'Hvad gør Maja kl. 23:54?', options: ['Bliver trukket ind i en bil', 'Sætter sig selv ind på passagersædet', 'Tager en taxa', 'Går forbi bilen'], answer: 1 },
  { q: 'Hvilken bil er det?', options: ['En rød Toyota', 'En grå Volvo stationcar', 'En sort VW', 'En hvid varevogn'], answer: 1 },
  { q: 'Hvad kan man læse af nummerpladen?', options: ['G? 4? ?18', 'C? 1? ?78', 'C? 4? ?18', 'O? 4? ?16'], answer: 2 },
  { q: 'Hvem sidder bag rattet?', options: ['En ung kvinde', 'En ældre mand med gråt hår', 'Ingen – bilen er tom', 'Det kan ikke ses'], answer: 1 },
];

// The 16 blocks are shuffled; she swaps two at a time. Blocks on the right spot lock (green).
function newTiles() {
  const t = [...Array(16).keys()];
  for (let i = 15; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
  return t.filter((v, i) => v === i).length > 2 ? newTiles() : t;
}

export function level() {
  return new Promise((resolve) => {
    const m = ui.modal('', 'cctv');
    const box = m.box;
    box.addEventListener('keydown', (e) => e.stopPropagation());
    const close = (ok) => { m.close(); resolve(ok); };

    // stage 1: the two clips that work
    const clips = () => {
      box.innerHTML = `<h2>Overvågning · Nørrebro St. · 30. november</h2>
        <div class="sub">Kasper spoler frem til kl. 23:50. Rådhuspladsen → Nørrebro er syv minutter med metroen.</div>
        <div class="cctv-row">
          <figure>${CLIP1}<figcaption>Perronen, 23:51. En kvinde i grøn regnfrakke stiger af metroen og kigger på sin telefon.</figcaption></figure>
          <figure>${CLIP2}<figcaption>Rulletrappen op til gaden, 23:52. Hun er alene. Hun skal ikke over til S-toget – hun går ud på gaden.</figcaption></figure>
        </div>
        <div class="row"><button class="btn ghost close">Luk</button><button class="btn next">Kamera 3: gaden ›</button></div>`;
      box.querySelector('.close').onclick = () => close(false);
      box.querySelector('.next').onclick = puzzle;
    };

    // stage 2: the corrupted frame
    const puzzle = () => {
      let tiles = Array.isArray(state.d4tiles) && state.d4tiles.length === 16 ? state.d4tiles : (state.d4tiles = newTiles());
      save();
      let moves = state.d4moves || 0, nums = false, sel = -1;
      box.innerHTML = `<h2>Kamera 3 · Nørrebrogade · 23:54</h2>
        <div class="sub">Filen er beskadiget: billedet er hakket i 16 blokke, der er blandet sammen. Kasper: "Klik på to blokke for at bytte om på dem. Når en blok sidder rigtigt, lyser den grønt og låses fast."</div>
        <div class="slide-wrap">
          <div class="slide" style="--img:${FRAME_URL.replace(/"/g, '&quot;')}"></div>
          <div class="slide-side">
            <div class="slide-thumb" style="background-image:${FRAME_URL.replace(/"/g, '&quot;')}"></div>
            <div class="slide-cap">Sådan ser det ud i lav opløsning. Brug det som skabelon – men nummerpladen kan ikke læses.</div>
            <div class="slide-moves">Byt: <b>0</b></div>
            <div class="slide-left"></div>
          </div>
        </div>
        <div class="cf-feedback"></div>
        <div class="row"><button class="btn ghost close">Luk</button><button class="btn ghost back">‹ Klippene</button><button class="btn ghost nums">Vis numre</button></div>`;
      const grid = box.querySelector('.slide'), mv = box.querySelector('.slide-moves b');
      const draw = () => {
        grid.innerHTML = tiles.map((t, i) => `<div class="slide-t${t === i ? ' ok' : ''}${i === sel ? ' sel' : ''}" data-i="${i}" style="background-position:${(t % 4) * 100 / 3}% ${Math.floor(t / 4) * 100 / 3}%">${nums ? `<span>${t + 1}</span>` : ''}</div>`).join('');
        mv.textContent = moves;
        const left = tiles.filter((v, k) => v !== k).length;
        box.querySelector('.slide-left').textContent = left ? `${16 - left} af 16 blokke sidder rigtigt` : '';
      };
      grid.onclick = (e) => {
        const el = e.target.closest('.slide-t'); if (!el) return;
        const i = +el.dataset.i;
        if (tiles[i] === i) return; // locked: already on the right spot
        if (sel < 0 || sel === i) { sel = sel === i ? -1 : i; draw(); return; }
        [tiles[i], tiles[sel]] = [tiles[sel], tiles[i]]; sel = -1;
        moves++; state.d4moves = moves; save(); draw();
        if (tiles.every((v, k) => v === k)) {
          delete state.d4tiles; delete state.d4moves; save();
          grid.classList.add('done');
          grid.innerHTML = `<div class="slide-full">${FRAME}</div>`;
          box.querySelector('.cf-feedback').innerHTML = `Kasper: "Dér! Billedet er helt. Kig godt på det." <span style="color:var(--muted)">(${moves} byt)</span>`;
          const row = box.querySelector('.row');
          row.innerHTML = '<button class="btn send">Skriv rapporten ›</button>';
          row.querySelector('.send').onclick = report;
        }
      };
      box.querySelector('.close').onclick = () => close(false);
      box.querySelector('.back').onclick = clips;
      box.querySelector('.nums').onclick = () => { nums = !nums; box.querySelector('.nums').textContent = nums ? 'Skjul numre' : 'Vis numre'; draw(); };
      draw();
    };

    // stage 3: what does the frame show?
    const report = () => {
      box.innerHTML = `<h2>Rapport · Kamera 3, Nørrebrogade</h2>
        <div class="sub">Udfyld rapporten ud fra billedet. Kasper sender den til Krogh.</div>
        <div class="cctv-report">
          <div>${FRAME}</div>
          <div class="cf-form">
            ${QUESTIONS.map((q, i) => `<label>${q.q}</label><select data-i="${i}"><option value="">– Vælg –</option>${q.options.map((o, j) => `<option value="${j}">${o}</option>`).join('')}</select>`).join('')}
            <div class="cf-feedback"></div>
            <div class="row"><button class="btn send">Send rapport</button></div>
          </div>
        </div>`;
      let tries = 0;
      const fb = box.querySelector('.cf-feedback');
      box.querySelector('.send').onclick = () => {
        tries++;
        let right = 0;
        QUESTIONS.forEach((q, i) => {
          const sel = box.querySelector(`[data-i="${i}"]`);
          const ok = sel.value !== '' && +sel.value === q.answer;
          if (ok) right++;
          sel.classList.toggle('wrong', !ok && tries >= 2);
        });
        if (right === QUESTIONS.length) { close(true); return; }
        fb.innerHTML = `Kasper: "${right} af ${QUESTIONS.length} er rigtige.${tries >= 2 ? ' Jeg har markeret resten.' : ' Zoom ind på detaljerne – baglygterne, pladen, forruden.'}"`;
      };
    };

    clips();
  });
}

export function recapHtml() {
  return `<div class="cctv-recap">${FRAME}</div>`;
}

export const CLUE = {
  day: 4,
  title: 'Overvågningen',
  text: 'Kl. 23:54 sætter Maja sig selv ind på passagersædet i en grå Volvo stationcar under banen på Nørrebrogade. Bag rattet: en ældre mand med gråt hår. Nummerplade: C? 4? ?18.',
};

export async function afterSolve() {
  await ui.talk([
    [KASPER, 'Hun blev ikke tvunget. Hun åbnede selv døren. Hun kendte ham – eller troede, hun kunne stole på ham.', 'kasper'],
    [KASPER, 'Og se baglygterne. Høje og lodrette. Det er en Volvo stationcar, helt sikkert. Min onkel har en magen til.', 'kasper'],
    [null, '📱 Din telefon ringer. Henrik Bach.'],
    ['Henrik Bach', `${N()}. Hvordan går det? Jeg sidder her i Glostrup og kan ikke lade være med at tænke på sagen.`, 'henrik'],
    [null, 'Du fortæller ham kort om optagelsen: Maja satte sig selv ind i en grå Volvo.'],
    ['Henrik Bach', 'Selv? Så kendte hun føreren. Lav en liste over alle mænd i hendes liv, der kører en grå bil. Dér finder du ham.', 'henrik'],
  ]);
  setFlag('d4_henrik');
}

export async function afterBag() {
  await ui.talk([
    [KASPER, 'Jeg kører pladen igennem registret i nat. "C", "4" og "18". Det kan tage et stykke tid.', 'kasper'],
    [null, 'Maja kendte manden i bilen. Emil sagde, han havde nattevagt. Hvor var han egentlig kl. 23:54?'],
    [null, 'I morgen tager du til Rigshospitalet.'],
  ]);
}
