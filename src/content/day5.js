// DAY 5 · Rigshospitalet · "Nattevagten"
// Emil says he was on shift all night. The head nurse hands over three logs (key cards,
// the patient journal and the parking barrier). Level: find the gap and the faked journal note.
// Truth (revealed on day 13): Emil drove to Frederiksberg to pick up an engagement ring.
import { ui } from '../ui.js';
import { state, flag, setFlag, currentDay } from '../state.js';
import { sfx } from '../audio.js';

const N = () => state.name || 'kriminalassistent';
const EMIL = 'Emil Holt';
const HANNE = 'Hanne Lind (afdelingssygeplejerske)';

const JENS = 'Jens Lund (portør)';
const ASM = 'Hr. Asmussen';
const REDDER = 'Ali (redder)';
const ALMA = 'Alma (7 år)';
const D = () => state.dog?.name || 'hunden';

// ✏️ who stands where (depends on how far she has come)
export const NPCS = {
  get outside() {
    const list = [
      flag('d5_badge') && flag('d5_dogsit') ? { id: 'jens', key: 'portoer', name: JENS, x: 14, y: 4, dir: 'left' } : { id: 'jens', key: 'portoer', name: JENS, x: 12, y: 4, dir: 'down' },
      { id: 'redder', key: 'redder', name: REDDER, x: 24, y: 4, dir: 'down' },
    ];
    if (!flag('d5_found')) list.push({ id: 'asmussen', key: 'asmussen', name: ASM, x: 23, y: 7, dir: 'left' });
    return list;
  },
  get inside() {
    const list = [{ id: 'hanne', name: HANNE, x: 15, y: 7, dir: 'down' }, { id: 'alma', key: 'alma', name: ALMA, x: 11, y: 4, dir: 'down' }];
    if (flag('d5_fed') || state.solved[5]) list.push({ id: 'emil', name: EMIL, x: 4, y: 3, dir: 'down' });
    return list;
  },
  get gange() { // the corridors: Emil sits alone in Stue 29 until he has eaten
    return flag('d5_fed') || state.solved[5] ? [] : [{ id: 'emil', name: EMIL, x: 21, y: 11, dir: 'up' }];
  },
};
export const ALL_FLAGS = ['d5_emil', 'd5_hanne', 'd5_henrik',
  'd5_jens', 'd5_found', 'd5_badge', 'd5_dogsit', 'd5_dogin', 'd5_alma', 'd5_drawing', 'd5_hallask', 'd5_foundemil',
  'd5_hungry', 'd5_bought', 'd5_stick', 'd5_snack', 'd5_fed', 'd5_jourask', 'd5_jour', 'd5_jam', 'd5_print', 'd5_parkask', 'd5_park'];

// ---------- the logs ----------
const CARD = [
  ['20:52', 'Personaleindgang Nord', 'E. Holt', 'IND'],
  ['21:03', 'Afsnit 4131', 'E. Holt', ''],
  ['21:47', 'Medicinrum', 'H. Lind', ''],
  ['22:04', 'Afsnit 4131', 'E. Holt', ''],
  ['22:15', 'Personaleindgang Nord', 'E. Holt', 'UD'],
  ['22:31', 'Medicinrum', 'H. Lind', ''],
  ['23:05', 'Medicinrum', 'H. Lind', ''],
  ['23:38', 'Afsnit 4131', 'H. Lind', ''],
  ['00:12', 'Personaleindgang Syd', 'J. Lund (portør)', 'IND'],
  ['00:30', 'Personaleindgang Nord', 'E. Holt', 'IND'],
  ['00:33', 'Afsnit 4131', 'E. Holt', ''],
  ['02:15', 'Medicinrum', 'E. Holt', ''],
];
const EPJ = [
  ['21:10', 'Stue 3', 'Indlæggelse – notat', ''],
  ['21:44', 'Stue 5', 'Ordination', ''],
  ['22:09', 'Stue 7', 'Notat', ''],
  ['00:41', 'Stue 7', 'Notat', 'tidspunkt angivet: 23:10'],
  ['00:52', 'Stue 2', 'Ordination', ''],
  ['01:30', 'Stue 3', 'Notat', ''],
];
const PARK = [
  ['20:44', 'IND', 'DK 33 019', 'E. Holt'],
  ['21:15', 'UD', 'AB 81 204', 'A. Brix'],
  ['22:18', 'UD', 'DK 33 019', 'E. Holt'],
  ['00:24', 'IND', 'DK 33 019', 'E. Holt'],
  ['06:58', 'IND', 'AB 81 204', 'A. Brix'],
];


// ---------- ✏️ SIDE QUESTS (5 Dec) ----------
// Porter Jens guards the door: find hr. Asmussen (a patient who wandered off) → visitor badge; dogs stay
// outside with Ali the paramedic → inside: Emil has vanished from the staff room, follow his coffee cups →
// he hasn't eaten: get a chocolate bar out of the stuck snack machine → his statement → Hanne: the system
// is down, help sort the emergency paper journals → the printer jams → Ali gets the car-park log from Bent →
// the logs. Optional: Alma (7) misses her dog; sneak Fluffy in and she gives you a drawing.
const seenRooms = new Set(); // rooms she has looked into (this visit to the page)
const ROOMS = [ // ✏️ the corridor rooms: [x from, x to, top/bottom row, what you see when you look in]
  [1, 5, 'top', 'Stue 21 · En ældre dame sover med munden åben.'], [7, 11, 'top', 'Stue 22 · En mand snorker, så sengen ryster.'],
  [13, 17, 'top', 'Linnedrummet · Rene lagner og en stak grønne kitler.'], [19, 23, 'top', 'Stue 24 · Tom seng. Nyredt.'],
  [25, 28, 'top', 'Stue 25 · En patient ser fjernsyn uden lyd.'], [1, 5, 'bot', 'Stue 26 · En patient sover. Blomster på bordet.'],
  [7, 11, 'bot', 'Stue 27 · Gardinet er trukket for. Kun en natlampe er tændt.'], [13, 17, 'bot', 'Stue 28 · En ung mand med benet i gips. Han vinker.'],
  [19, 23, 'bot', 'Stue 29 · Ingen seng – et mørkt pauserum.'], [25, 28, 'bot', 'Stue 30 · Tom. Vinduet står på klem.'],
];
const PRINTER = [7, 2];
const DOGSPOT = [25, 4];
const pics = {};
function tex(scene, key, draw) {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, 16, 16); const g = t.getContext();
  draw((x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }); t.refresh();
}
function removeNpc(scene, id) {
  const n = scene.npc(id); if (!n) return;
  scene.interactables = scene.interactables.filter((it) => it !== n.it); n.destroy();
}
function dogOut(scene) { // the dog isn't allowed inside
  if (!scene.dog) return;
  scene.interactables = scene.interactables.filter((it) => it !== scene.dogIt);
  scene.dog.destroy(); scene.dog = null;
}
export function onEnter(area, scene) {
  if (state.solved[5]) return;
  if (area === 'outside') {
    if (flag('d5_dogsit') && !flag('d5_dogin') && scene.dog) { // Fluffy waits with Ali
      scene.dog.setPosition(DOGSPOT[0] * 16 + 8, DOGSPOT[1] * 16 + 8); scene.dogParked = true; scene.dogIt.x = scene.dog.x; scene.dogIt.y = scene.dog.y;
    }
    if (flag('d5_found') && !flag('d5_badge')) { // hr. Asmussen walks with you
      const p = scene.player;
      scene.addNpc('asmussen', Math.floor(p.x / 16) + 1, Math.floor(p.y / 16), 'left', 'asmussen', ASM);
      scene.npcFollow('asmussen');
    }
    return;
  }
  if (flag('d5_dogsit') && !flag('d5_dogin')) dogOut(scene);
  if (area === 'gange') { // the rooms are dark until she walks in; then say what's in there
    let last = null;
    const shades = ROOMS.map((rm, i) => (seenRooms.has(i) ? null : scene.add.rectangle(rm[0] * 16, rm[2] === 'top' ? 16 : 144, (rm[1] - rm[0] + 1) * 16, 64, 0x020308, 1).setOrigin(0).setDepth(22)));
    scene.time.addEvent({ delay: 200, loop: true, callback: () => {
      const p = scene.player; if (!p || ui.busy) return;
      const tx = Math.floor(p.x / 16), ty = Math.floor((p.y + 5) / 16);
      const row = ty >= 2 && ty <= 4 ? 'top' : ty >= 10 && ty <= 12 ? 'bot' : null;
      const room = row && ROOMS.find((r) => r[2] === row && tx >= r[0] && tx <= r[1]);
      if (room && !seenRooms.has(ROOMS.indexOf(room))) { // light it up
        const i = ROOMS.indexOf(room); seenRooms.add(i);
        const sh = shades[i]; if (sh) scene.tweens.add({ targets: sh, alpha: 0, duration: 350, onComplete: () => sh.destroy() });
      }
      if (room && room !== last) {
        const emilHere = room[3].startsWith('Stue 29') && !flag('d5_fed');
        ui.toast(emilHere ? 'Stue 29 · Et mørkt pauserum. Der sidder nogen på en stol i hjørnet.' : room[3], 3500);
      }
      last = room || null;
    } });
    return;
  }
  tex(scene, 'd5_printer', (r) => { r(2, 6, 12, 7, '#cfd3da'); r(3, 4, 10, 3, '#9aa0aa'); r(4, 9, 8, 1, '#2a2e38'); r(11, 7, 2, 1, flag('d5_print') ? '#5fd36a' : '#c0302a'); r(2, 13, 12, 1, '#00000044'); });
  scene.add.image(PRINTER[0] * 16 + 8, PRINTER[1] * 16 + 8, 'd5_printer').setDepth(9);
  scene.addObject('d5_printer', PRINTER[0], PRINTER[1], 'Printer');
}

function goal() {
  if (!flag('d5_badge')) {
    if (!flag('d5_jens')) return 'Gå ind på hospitalet';
    return flag('d5_found') ? 'Følg hr. Asmussen tilbage til Jens' : 'Find hr. Asmussen – blå morgenkåbe og tøfler';
  }
  if (!flag('d5_dogsit')) return `Find nogen, der kan passe ${D()} – redderen ved ambulancen?`;
  if (!flag('d5_foundemil')) return flag('d5_hallask') ? 'Find Emil – kig ind i stuerne ude på gangene' : 'Find Emil på afsnittet';
  if (!flag('d5_fed')) {
    if (flag('d5_snack')) return 'Giv Emil chokoladen – han sidder på stue 29';
    if (!flag('d5_bought')) return 'Køb en chokoladebar i automaten i personalestuen';
    return flag('d5_stick') ? 'Fisk chokoladen ud af automaten med bambuspinden' : 'Find noget langt og tyndt til at fiske chokoladen ud med';
  }
  if (!flag('d5_emil')) return 'Tal med Emil i personalestuen';
  if (!flag('d5_jour')) return flag('d5_jourask') ? 'Hjælp Hanne med nødjournalen' : 'Tal med Hanne om Emils alibi';
  if (!flag('d5_print')) return 'Hent printet ved printeren i personalestuen';
  if (!flag('d5_park')) return flag('d5_parkask') ? 'Spørg redderen om P-kælderens log' : 'Tal med Hanne';
  return 'Tal med Hanne – gennemgå de tre logs';
}
export function hudText() {
  if (state.solved[5] || currentDay() !== 5) return null;
  return `<span class="tag">Dag 5</span> · Nattevagten &nbsp;<span class="hud-where">➜ ${goal()}</span>`;
}

function mini(title, html, setup) {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>${title}</h2>${html}<div class="cf-feedback q3-fb"></div><div class="row q3-row"><button class="btn ghost q3-close">Luk</button></div>`, 'q3 q5');
    const box = m.box, fb = box.querySelector('.q3-fb');
    box.addEventListener('keydown', (e) => e.stopPropagation());
    const say = (t, bad) => { fb.innerHTML = t; fb.classList.toggle('bad', !!bad); };
    const end = (ok) => { m.close(); resolve(ok); };
    const done = (t) => { say(t); const row = box.querySelector('.q3-row'); row.innerHTML = '<button class="btn ok">Godt ›</button>'; row.querySelector('.ok').onclick = () => end(true); };
    box.querySelector('.q3-close').onclick = () => end(false);
    setup(box, { say, end, done });
  });
}

// ✏️ the snack machine (a picture): put in a coin, key the code of the chocolate (the purple one),
// it gets stuck above the flap – poke it loose with a stick pushed in through the flap
const SNACKS = [ // [code, colour, label] – 4 shelves × 3
  ['A1', '#e0b040', 'Chips'], ['A2', '#c0302a', 'Cola'], ['A3', '#5fa3c9', 'Vand'],
  ['B1', '#3f8a4a', 'Mint'], ['B2', '#7a3fa0', 'Chokolade'], ['B3', '#e07a2a', 'Kiks'],
  ['C1', '#c9a25a', 'Nødder'], ['C2', '#d94a7a', 'Vingummi'], ['C3', '#e0b040', 'Chips'],
  ['D1', '#2a6fd1', 'Energibar'], ['D2', '#8a5a2a', 'Müslibar'], ['D3', '#c0302a', 'Lakrids'],
];
const CHOC = 'B2';
const BAR_STUCK = { x: 96, y: 296, w: 44, h: 12 }; // where the chocolate gets stuck (behind the glass, above the flap)
function vendMini() {
  const slotXY = (i) => ({ x: 34 + (i % 3) * 62, y: 34 + Math.floor(i / 3) * 66 });
  return mini('Snackautomaten', `<div class="sub q5-vtip"></div>
    <svg class="q5-vm" viewBox="0 0 360 470" xmlns="http://www.w3.org/2000/svg" font-family="VT323">
      <rect x="10" y="5" width="280" height="410" rx="8" fill="#8a2a35"/><rect x="10" y="5" width="280" height="410" rx="8" fill="none" stroke="#5e1c24" stroke-width="4"/>
      <rect x="24" y="20" width="190" height="292" fill="#141c28"/>
      ${SNACKS.map(([code, c, lbl], i) => { const p = slotXY(i); return `<g class="q5-item" data-code="${code}">
        <rect x="${p.x}" y="${p.y}" width="44" height="40" rx="3" fill="${c}"/><rect x="${p.x + 4}" y="${p.y + 6}" width="36" height="6" fill="#ffffff55"/>
        <text class="q5-lbl" x="${p.x + 22}" y="${p.y + 28}" font-size="11" fill="#fff" text-anchor="middle">${lbl}</text>
        <path d="M${p.x - 2} ${p.y + 46} q6 -6 12 0 t12 0 t12 0 t12 0" stroke="#9aa0aa" stroke-width="2" fill="none"/>
        <text x="${p.x + 22}" y="${p.y + 58}" font-size="13" fill="#f2d13a" text-anchor="middle">${code}</text></g>`; }).join('')}
      <rect x="24" y="20" width="190" height="292" fill="url(#q5glass)"/>
      <defs><linearGradient id="q5glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff22"/><stop offset="0.4" stop-color="#ffffff00"/><stop offset="0.6" stop-color="#ffffff11"/><stop offset="1" stop-color="#ffffff00"/></linearGradient></defs>
      <rect class="q5-bar" x="${slotXY(4).x}" y="${slotXY(4).y}" width="44" height="40" rx="3" fill="#7a3fa0" opacity="0"/>
      <rect x="222" y="20" width="58" height="292" fill="#2a2e38"/>
      <rect x="228" y="28" width="46" height="24" fill="#0b1a0e"/><text class="q5-disp" x="251" y="45" font-size="13" fill="#7ad17a" text-anchor="middle">INDSÆT</text>
      ${['A', 'B', 'C', 'D', '1', '2', '3', 'C·'].map((k, i) => `<g class="q5-key" data-k="${k}" style="cursor:pointer"><rect x="${230 + (i % 2) * 22}" y="${62 + Math.floor(i / 2) * 26}" width="18" height="20" fill="#d8d2c2"/><text x="${239 + (i % 2) * 22}" y="${77 + Math.floor(i / 2) * 26}" font-size="15" fill="#23262d" text-anchor="middle">${k === 'C·' ? '✕' : k}</text></g>`).join('')}
      <g class="q5-coin" style="cursor:pointer"><rect x="236" y="180" width="30" height="40" fill="#1b1d24"/><rect x="249" y="186" width="4" height="22" fill="#000"/><text x="251" y="232" font-size="12" fill="#d8d2c2" text-anchor="middle">10 KR</text></g>
      <rect x="40" y="320" width="160" height="50" rx="4" fill="#05070b"/><text x="120" y="388" font-size="13" fill="#e9c0c4" text-anchor="middle">SKUB LUGEN</text>
      <g class="q5-stick" style="display:none;cursor:grab"><line class="q5-stick-l" x1="320" y1="440" x2="345" y2="610" stroke="#c9a25a" stroke-width="7" stroke-linecap="round"/><line class="q5-stick-h" x1="320" y1="440" x2="345" y2="610" stroke="transparent" stroke-width="30"/></g>
    </svg>`, (box, { say, done, end }) => {
    const svg = box.querySelector('.q5-vm'), tip = box.querySelector('.q5-vtip'), disp = box.querySelector('.q5-disp'), bar = box.querySelector('.q5-bar');
    let coin = false, code = '';
    const hideChoc = () => box.querySelectorAll(`.q5-item[data-code="${CHOC}"] rect, .q5-item[data-code="${CHOC}"] .q5-lbl`).forEach((e) => e.setAttribute('opacity', 0));
    const stuckBar = () => { bar.setAttribute('x', BAR_STUCK.x); bar.setAttribute('y', BAR_STUCK.y); bar.setAttribute('width', BAR_STUCK.w); bar.setAttribute('height', BAR_STUCK.h); bar.setAttribute('transform', `rotate(-8 ${BAR_STUCK.x + 22} ${BAR_STUCK.y + 7})`); bar.setAttribute('opacity', 1); hideChoc(); };
    const stickStage = () => {
      tip.innerHTML = flag('d5_stick') ? 'Chokoladebaren sidder fast lige over lugen. Træk bambuspinden ind gennem lugen, og skub baren løs.' : 'Chokoladebaren sidder fast lige over lugen. Du kan ikke nå den med fingrene – du skal bruge noget langt og tyndt.';
      disp.textContent = 'TAK!';
      if (!flag('d5_stick')) return;
      const g = box.querySelector('.q5-stick'), lines = g.querySelectorAll('line'); g.style.display = '';
      let t = { x: 320, y: 440 }, inside = false, dragging = false, wasHole = false;
      const draw = () => lines.forEach((l) => { l.setAttribute('x1', t.x); l.setAttribute('y1', t.y); l.setAttribute('x2', t.x + 25); l.setAttribute('y2', t.y + 170); });
      const pt = (e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
      const hole = (p) => p.x >= 40 && p.x <= 200 && p.y >= 320 && p.y <= 370;
      const chute = (p) => p.x >= 30 && p.x <= 210 && p.y >= 285 && p.y <= 370;
      g.addEventListener('pointerdown', (e) => { e.preventDefault(); dragging = true; g.setPointerCapture(e.pointerId); g.style.cursor = 'grabbing'; });
      g.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const p = pt(e);
        if (inside) { if (!chute(p)) { if (hole(t) && !(p.x >= 30 && p.x <= 210 && p.y < 320)) inside = false; else return; } }
        else if (wasHole && hole(t) && chute(p) && p.y < 320) inside = true; // pushed in through the flap
        wasHole = hole(p);
        t = { x: p.x, y: p.y }; draw();
        g.style.opacity = inside ? 0.85 : 1;
        if (inside && p.x >= BAR_STUCK.x - 4 && p.x <= BAR_STUCK.x + BAR_STUCK.w + 4 && p.y >= BAR_STUCK.y - 4 && p.y <= BAR_STUCK.y + BAR_STUCK.h + 6) {
          dragging = false; g.style.display = 'none'; sfx('click');
          svg.append(bar); bar.setAttribute('transform', ''); bar.style.transition = 'y 0.4s ease-in'; bar.setAttribute('y', 345);
          setTimeout(() => done('Klonk! Chokoladebaren falder ned i lugen. Du har den.'), 450);
        }
      });
      const up = () => { dragging = false; g.style.cursor = 'grab'; };
      g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
      draw();
    };
    if (flag('d5_bought')) { stuckBar(); stickStage(); return; }
    tip.innerHTML = 'Emil ville have "den i det lilla papir". Du har en tikrone i lommen.';
    box.querySelector('.q5-coin').onclick = () => { if (coin) return; coin = true; sfx('click'); disp.textContent = 'VÆLG'; say(''); };
    box.querySelectorAll('.q5-key').forEach((k) => { k.onclick = () => {
      sfx('click');
      const key = k.dataset.k;
      if (key === 'C·') { code = ''; disp.textContent = coin ? 'VÆLG' : 'INDSÆT'; return; }
      if (!coin) { say('Displayet blinker: INDSÆT 10 KR.', true); return; }
      code = /[A-D]/.test(key) ? key : code.length === 1 ? code + key : '';
      disp.textContent = code || 'VÆLG';
      if (code.length < 2) return;
      if (code !== CHOC) { const name = SNACKS.find((x) => x[0] === code)?.[2] || '?'; say(`${name}? Emil ville have den i det lilla papir. Tryk ✕ og prøv igen – tikronen er stadig i automaten.`, true); code = ''; setTimeout(() => { disp.textContent = 'VÆLG'; }, 600); return; }
      say(''); disp.textContent = '...';
      hideChoc(); bar.setAttribute('opacity', 1);
      bar.style.transition = 'y 0.6s ease-in, x 0.6s'; bar.setAttribute('y', BAR_STUCK.y - 20);
      setTimeout(() => { stuckBar(); setFlag('d5_bought'); stickStage(); if (!flag('d5_stick')) { box.querySelector('.q3-row').innerHTML = '<button class="btn ghost q5-ok">Øv. Find noget at fiske med</button>'; box.querySelector('.q5-ok').onclick = () => end(false); } }, 650);
    }; });
  });
}

// the emergency journal (a laminated procedure – here: cardiac arrest): 6 loose sheets → drag them into the folder in order
const JOURNAL = [ // ✏️ the steps in the RIGHT order (shuffled on the desk)
  'Tal højt til patienten, og ryst forsigtigt i skuldrene. Reagerer patienten ikke?',
  'Tryk på hjertestopalarmen, og råb efter hjælp. Bed en kollega hente hjertestarteren.',
  'Bøj hovedet bagover, og løft hagen. Se, lyt og føl efter normal vejrtrækning i 10 sekunder.',
  'Ingen normal vejrtrækning: Giv 30 hårde, hurtige tryk midt på brystet.',
  'Giv 2 indblæsninger. Fortsæt med 30 tryk og 2 indblæsninger.',
  'Når hjertestarteren kommer: Tænd den, sæt elektroderne på, og følg stemmen. Fortsæt, til hjertestopholdet overtager.',
]
function journalMini() {
  return mini('Nødjournal · Hjertestop', `<div class="sub">Når systemet er nede, følger afdelingen nødjournalerne – de trykte procedurer. Hanne tabte mappen med proceduren for hjertestop, og arkene er ikke nummererede. Træk de 6 ark op i mappen i den rigtige rækkefølge.</div>
    <div class="q5-table"><div class="q5-binder"></div><div class="q5-desk"></div></div>
    <div class="row"><button class="btn q5-check" disabled>Tjek rækkefølgen</button></div>`, (box, { say, done }) => {
    const table = box.querySelector('.q5-table'), binder = box.querySelector('.q5-binder'), desk = box.querySelector('.q5-desk');
    const n = JOURNAL.length, slot = Array(n).fill(null); // slot[i] = sheet index
    let G = null, sel = null, locked = false;
    const geo = () => {
      const W = table.clientWidth, cols = W < 600 ? 2 : 3, gap = 10;
      const w = Math.min(230, (W - gap * (cols + 1)) / cols), h = Math.max(w * 0.6, 104), rows = n / cols;
      const bw = cols * w + (cols + 1) * gap, bx = (W - bw) / 2;
      const bh = rows * h + (rows + 1) * gap, dh = Math.max(1.75 * h, 190);
      binder.style.height = `${bh}px`; binder.style.left = `${bx}px`; binder.style.width = `${bw}px`; desk.style.top = `${bh + 8}px`; desk.style.height = `${dh}px`; table.style.height = `${bh + 8 + dh}px`;
      G = { W, cols, gap, w, h, bh, dh, bx, slotXY: (i) => [bx + gap + (i % cols) * (w + gap), gap + Math.floor(i / cols) * (h + gap)] };
    };
    geo();
    binder.innerHTML = JOURNAL.map((_, i) => { const [x, y] = G.slotXY(i); return `<div class="q5-slot" data-s="${i}" style="left:${x - G.bx}px;top:${y}px;width:${G.w}px;height:${G.h}px"><b>${i + 1}</b></div>`; }).join('');
    // scatter the sheets on the desk (never in the right order)
    const sheets = JOURNAL.map((t, i) => {
      const el = document.createElement('div');
      el.className = `q5-sheet${i === 3 ? ' stain' : ''}`; el.dataset.p = i;
      el.innerHTML = `<small>RIGSHOSPITALET · NØDJOURNAL</small><div>${t}</div>`;
      el.style.width = `${G.w}px`; el.style.height = `${G.h}px`;
      table.append(el); return el;
    });
    const deskPos = sheets.map(() => ({ x: 0, y: 0, r: 0 }));
    const mix = [...sheets.keys()].sort(() => Math.random() - 0.5);
    mix.forEach((p, k) => {
      const col = k % 3, row = Math.floor(k / 3);
      const span = Math.max(0, G.W - G.w - 20) / 2;
      deskPos[p] = { x: 10 + col * span + (Math.random() * 16 - 8), y: G.bh + 8 + 8 + row * Math.max(0, G.dh - G.h - 16) + Math.random() * 6, r: Math.random() * 14 - 7 };
      table.append(sheets[p]); // the lower row lies on top, so every sheet's first lines show
    });
    const where = (p) => slot.indexOf(p);
    const place = (p, animate = true) => {
      const el = sheets[p], s = where(p);
      el.classList.toggle('anim', animate);
      if (s >= 0) { const [x, y] = G.slotXY(s); el.style.transform = `translate(${x}px, ${y}px) rotate(0deg)`; el.classList.add('in'); }
      else { const d = deskPos[p]; el.style.transform = `translate(${d.x}px, ${d.y}px) rotate(${d.r}deg)`; el.classList.remove('in'); }
    };
    sheets.forEach((_, p) => place(p, false));
    const refresh = () => { box.querySelector('.q5-check').disabled = slot.some((v) => v === null); say(''); };
    const putIn = (p, s) => { // drop sheet p in slot s (swap if taken)
      const from = where(p), other = slot[s];
      if (from >= 0) slot[from] = null;
      slot[s] = p;
      if (other !== null && other !== p) { if (from >= 0) slot[from] = other; else deskPos[other] = { ...deskPos[p] }; place(other); }
      place(p); sfx('click'); refresh();
    };
    const select = (p) => { sel = sel === p ? null : p; sheets.forEach((e, k) => e.classList.toggle('sel', k === sel)); };
    // drag with mouse or finger; a tap selects (then tap a numbered space)
    let drag = null;
    sheets.forEach((el, p) => {
      el.addEventListener('pointerdown', (e) => {
        if (locked) return;
        e.preventDefault(); el.setPointerCapture(e.pointerId);
        const r = table.getBoundingClientRect();
        const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
        drag = { p, sx: e.clientX, sy: e.clientY, ox: m.m41, oy: m.m42, moved: false, r };
        el.classList.remove('anim'); el.classList.add('drag');
      });
      el.addEventListener('pointermove', (e) => {
        if (!drag || drag.p !== p) return;
        const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
        if (Math.hypot(dx, dy) > 5) drag.moved = true;
        if (drag.moved) el.style.transform = `translate(${drag.ox + dx}px, ${drag.oy + dy}px) rotate(2deg)`;
      });
      const up = (e) => {
        if (!drag || drag.p !== p) return;
        const d = drag; drag = null; el.classList.remove('drag');
        if (!d.moved) { place(p); select(p); return; }
        const cx = e.clientX - d.r.left, cy = e.clientY - d.r.top;
        const s = slot.findIndex((_, i) => { const [x, y] = G.slotXY(i); return cx >= x && cx <= x + G.w && cy >= y && cy <= y + G.h; });
        if (s >= 0) { select(null); sel = null; putIn(p, s); return; }
        const from = where(p); if (from >= 0) slot[from] = null;
        table.append(el); // a dropped sheet lands on top of the pile
        deskPos[p] = { x: Math.min(Math.max(0, d.ox + e.clientX - d.sx), G.W - G.w), y: Math.min(Math.max(G.bh + 8, d.oy + e.clientY - d.sy), G.bh + 8 + G.dh - G.h), r: Math.random() * 10 - 5 };
        place(p); refresh();
      };
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });
    binder.querySelectorAll('.q5-slot').forEach((sl) => { sl.onclick = () => { if (sel !== null && !locked) { const p = sel; select(p); sel = null; sheets.forEach((e) => e.classList.remove('sel')); putIn(p, +sl.dataset.s); } }; });
    box.querySelector('.q5-check').onclick = () => {
      const right = slot.filter((v, i) => v === i).length;
      if (right < n) return say(`Hanne: "${right} af ${n} ark ligger på den rigtige plads. Hvad skal man vide, før man kan gøre det næste?"`, true);
      locked = true; sheets.forEach((e) => e.classList.add('done'));
      done('Hanne: "Perfekt. Den skal være i orden – den kan redde liv. Så kan jeg endelig printe."');
    };
  });
}

// the jammed printer: open it in the order shown by the little numbers on it
const JAM = [['lid', 'Løft låget'], ['tray', 'Træk papirbakken ud'], ['lever', 'Vip det grønne håndtag'], ['paper', 'Træk det krøllede papir ud']];
function jamMini() {
  const order = ['lever', 'paper', 'lid', 'tray']; // the buttons, mixed up
  return mini('Papirstop', `<div class="sub">"PAPIRSTOP – ÅBN PRINTEREN." Små numre på printeren viser rækkefølgen.</div>
    <svg class="q5-printer" viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg" font-family="VT323" font-size="14">
      <rect x="20" y="30" width="160" height="70" fill="#cfd3da" stroke="#5a606c" stroke-width="2"/><rect x="30" y="18" width="140" height="16" fill="#9aa0aa" stroke="#5a606c"/>
      <rect x="40" y="86" width="120" height="10" fill="#7a808c"/><rect x="150" y="48" width="14" height="22" fill="#4caf50"/><path d="M70 60 q15 -10 30 0 t30 0" stroke="#fff" stroke-width="3" fill="none"/>
      ${[[100, 14, 1], [100, 112, 2], [174, 46, 3], [62, 56, 4]].map(([x, y, n]) => `<circle cx="${x}" cy="${y}" r="8" fill="#c0302a"/><text x="${x}" y="${y + 4}" fill="#fff" text-anchor="middle">${n}</text>`).join('')}
      <text x="112" y="26" fill="#2a2e38">låg</text><text x="112" y="116" fill="#2a2e38">bakke</text><text x="132" y="78" fill="#2a2e38">håndtag</text><text x="74" y="76" fill="#2a2e38">papir</text>
    </svg>
    <div class="q5-vend">${order.map((k) => `<button class="btn ghost" data-k="${k}">${JAM.find((j) => j[0] === k)[1]}</button>`).join('')}</div>`, (box, { say, done }) => {
    let i = 0;
    box.querySelectorAll('.q5-vend button').forEach((b) => { b.onclick = () => {
      if (b.dataset.k === JAM[i][0]) { b.disabled = true; i++; sfx('click'); if (i === JAM.length) done('Printeren brummer og spytter to varme sider ud: nøglekortene og patientjournalen.'); else say(`${i} af ${JAM.length}.`); }
      else { i = 0; box.querySelectorAll('.q5-vend button').forEach((x) => { x.disabled = false; }); say('Det sidder fast. Luk det hele og start forfra – følg numrene.', true); }
    }; });
  });
}

// Asmussen: say the right thing and he comes along
async function talkAsmussen(scene) {
  if (flag('d5_found')) return ui.say(ASM, 'Grethe kommer i morgen. Det sagde du. Det var pænt af dig.', 'asmussen');
  await ui.talk([[ASM, 'God aften. Jeg venter på bussen. Grethe kommer med den.', 'asmussen'], [null, 'Han har morgenkåbe og tøfler på. Han ryster af kulde.']]);
  if (!flag('d5_jens')) return;
  const c = await ui.choose(null, 'Hvad siger du?', ['"Bussen kører ikke mere i aften."', '"Kom nu, hr. Asmussen, De skal ind."', '"Grethe har ringet – hun kommer i morgen tidlig. Skal vi vente inde i varmen?"']);
  if (c !== 2) return ui.say(ASM, c === 0 ? 'Jo, den gør. Grethe kommer altid med den.' : 'Nej, nej. Jeg venter på Grethe.', 'asmussen');
  await ui.say(ASM, 'I morgen tidlig? Nå. Så kan vi lige så godt gå ind. Det er også koldt.', 'asmussen');
  setFlag('d5_found'); scene.npcFollow('asmussen'); ui.toast('Hr. Asmussen følger med dig. Gå tilbage til Jens.', 4500);
}
async function talkJens(scene) {
  if (flag('d5_badge') && flag('d5_dogsit')) return ui.say(JENS, 'God jagt derinde. Og tak igen for hr. Asmussen.', 'portoer');
  if (flag('d5_badge')) return ui.say(JENS, `Kortet virker. Men ${D()} bliver udenfor – hospitalsregler. Spørg Ali ved ambulancen.`, 'portoer');
  if (flag('d5_found')) {
    await ui.talk([
      [JENS, 'Hr. Asmussen! Dér er De jo. Grethe? Ja, hun kommer i morgen. Kom, vi går ind til Deres seng.', 'portoer'],
      [JENS, 'Tak. Virkelig. Her er et gæstekort til afsnittet.', 'portoer'],
      [JENS, `Men ${D()} må ikke komme med ind. Ali ved ambulancen passer gerne dyr – han har selv tre hunde.`, 'portoer'],
    ]);
    removeNpc(scene, 'asmussen');
    setFlag('d5_badge'); ui.toast(`Fik: gæstekort · Find nogen, der kan passe ${D()}`, 4500);
    return;
  }
  await ui.talk([
    [JENS, 'Afsnittet er lukket for besøgende efter kl. 20. Uden gæstekort kommer du ikke ind.', 'portoer'],
    [JENS, 'Og lige nu har jeg et større problem: En af vores patienter, hr. Asmussen, er gået sin vej. Blå morgenkåbe, tøfler.', 'portoer'],
    [JENS, 'Han spørger hele tiden efter Grethe – hans kone. Hvis du finder ham, skal du nok få dit kort.', 'portoer'],
  ]);
  if (!flag('d5_jens')) { setFlag('d5_jens'); ui.toast('Find hr. Asmussen', 3500); }
}
async function talkRedder(scene) {
  if (flag('d5_parkask') && !flag('d5_park')) {
    await ui.talk([
      [REDDER, 'P-kælderens bom? Den har sit eget system. Bent i båsen dernede skylder mig en tjeneste.', 'redder'],
      [null, 'Ali taler i radioen. Et øjeblik efter bipper hans telefon.'],
      [REDDER, 'Værsgo. Bent har sendt loggen for mandag nat. Jeg sender den til Hanne.', 'redder'],
    ]);
    setFlag('d5_park'); ui.toast('Fik: P-kælderens log · Gå tilbage til Hanne', 4500); return;
  }
  if (flag('d5_badge') && !flag('d5_dogsit')) {
    await ui.talk([[REDDER, `Må ${D()} ikke komme med ind? Selvfølgelig passer jeg ${D()}. Jeg har selv tre derhjemme.`, 'redder'], [null, `${D()} lægger sig ved Alis fødder og får en kiks.`]]);
    setFlag('d5_dogsit'); scene.dogGoTo([DOGSPOT]);
    const j = scene.npc('jens'); if (j) scene.npcGoTo('jens', 14, 4, 0);
    ui.toast('Jens har flyttet sig – gå ind på afsnittet', 4000); return;
  }
  if (flag('d5_alma') && flag('d5_dogsit') && !flag('d5_dogin')) {
    await ui.talk([[REDDER, `En lille pige savner sin hund? Tag ${D()} med. Jens kigger den anden vej, hvis jeg beder ham om det.`, 'redder']]);
    setFlag('d5_dogin'); scene.dogParked = false; scene.trail = []; return;
  }
  return ui.say(REDDER, flag('d5_dogsit') && !flag('d5_dogin') ? `${D()} har det fint. Vi kigger på ambulancer.` : 'Lang nat. Men det er de fleste nætter.', 'redder');
}
async function talkAlma(scene) {
  if (flag('d5_drawing')) return ui.say(ALMA, `Hils ${D()}! Og pas godt på min tegning.`, 'alma');
  if (scene.dog && flag('d5_dogin')) {
    await ui.talk([[null, `Almas øjne lyser op. Hun klapper ${D()} længe.`], [ALMA, 'Jeg kunne ikke sove i mandags. Så tegnede jeg det, jeg så ud ad vinduet. Du må få den.', 'alma']]);
    setFlag('d5_drawing'); await drawing(); return;
  }
  await ui.say(ALMA, 'Har du en hund? Jeg savner min hund. Hun hedder Smut. Jeg må ikke have hende med herind.', 'alma');
  if (!flag('d5_alma')) { setFlag('d5_alma'); ui.toast(`Måske kan Ali hjælpe med at få ${D()} med ind?`, 4500); }
}
function drawing() {
  return ui.message('Almas tegning', `<svg class="q5-drawing" viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg" font-family="VT323">
    <rect width="220" height="140" fill="#f6f1e4"/><rect x="10" y="10" width="200" height="90" fill="#1d2a5a"/><circle cx="180" cy="30" r="12" fill="#f2d13a"/>
    <path d="M10 100 h200 v8 h-200z" fill="#555"/><rect x="40" y="70" width="60" height="22" fill="#2a6fd1"/><circle cx="52" cy="94" r="7" fill="#222"/><circle cx="88" cy="94" r="7" fill="#222"/>
    <path d="M100 76 l40 -6 v20 z" fill="#f2d13a" opacity="0.8"/><text x="60" y="66" font-size="12" fill="#fff">DK 33…</text>
    <rect x="150" y="60" width="40" height="40" fill="#888"/><text x="152" y="84" font-size="11" fill="#fff">P-KÆLDER</text>
    <text x="12" y="128" font-size="14" fill="#c0302a">Bilen der kørte væk da jeg ikke kunne sove · Alma</text></svg>
    <p>En blå bil kører ud fra P-kælderen midt om natten. Pladen starter med "DK 33".</p>`, 'Gem tegningen');
}

let SCENE = () => null;
async function sideQuest(id, api) {
  const scene = api.scene;
  if (id === 'jens') { await talkJens(scene); return true; }
  if (id === 'asmussen') { await talkAsmussen(scene); return true; }
  if (id === 'redder') { await talkRedder(scene); return true; }
  if (id === 'alma') { await talkAlma(scene); return true; }
  if (id === 'vend') {
    if (flag('d5_snack') || flag('d5_fed')) { await ui.say(null, 'Snackautomaten. Den skylder stadig Emil en tikrone.'); return true; }
    if (!flag('d5_hungry')) return false;
    if (await vendMini()) { setFlag('d5_snack'); ui.toast('Fik: chokoladebar · Bring den til Emil på stue 29', 4500); }
    return true;
  }
  if (id === 'plant' && api.area === 'inside' && flag('d5_bought') && !flag('d5_stick')) {
    setFlag('d5_stick');
    await ui.say(null, 'Plastikplanten er bundet op ad en lang bambuspind. Du låner pinden. Planten læner sig lidt. Den klarer sig.');
    ui.toast('Fik: bambuspind · Fisk chokoladen ud af automaten', 4000); return true;
  }
  if (id === 'd5_printer') {
    if (flag('d5_print')) { await ui.say(null, 'Printeren. Grøn lampe. Den opfører sig pænt nu.'); return true; }
    if (!flag('d5_jour')) { await ui.say(null, 'En printer med et blinkende rødt lys. Der står "VENTER PÅ JOB".'); return true; }
    if (await jamMini()) { setFlag('d5_print'); ui.toast('Fik: nøglekort-log og journal-log · Gå til Hanne', 4500); }
    return true;
  }
  return false;
}

export async function interact(id, api) {
  SCENE = () => api.scene;
  const solved = !!state.solved[5];

  if (id === 'emil') {
    if (solved) { await ui.say(EMIL, 'Jeg har ikke gjort Maja noget. Det må du tro på. Find hende. Bare find hende.', 'emil'); return true; }
    if (flag('d5_emil')) { await ui.say(EMIL, 'Stue 7. Hele tiden. Hanne kan bekræfte det.', 'emil'); return true; }
    if (!flag('d5_fed')) {
      if (!flag('d5_snack')) {
        if (!flag('d5_foundemil')) {
          await ui.talk([
            [EMIL, `Er du ${N()}? Emil. Undskyld… jeg kunne ikke være derinde mere. Alle kigger på mig.`, 'emil'],
            [EMIL, 'Jeg har ikke sovet siden mandag. Eller spist, faktisk. Jeg kan ikke tænke.', 'emil'],
            [EMIL, 'Automaten i personalestuen har spist min sidste tikrone. Hvis du kunne skaffe mig noget… den i det lilla papir.', 'emil'],
          ]);
          setFlag('d5_foundemil'); setFlag('d5_hungry'); ui.toast('Køb en chokoladebar i automaten i personalestuen', 4500);
        } else await ui.say(EMIL, 'Den i det lilla papir. Automaten i personalestuen. Hvis den ellers vil.', 'emil');
        return true;
      }
      await ui.talk([
        [null, 'Du rækker ham chokoladebaren. Han spiser den på tre bid.'],
        [EMIL, 'Tak. Jeg trængte til det. Kom – lad os gå ind i personalestuen. Så skal jeg svare på alt, hvad du vil.', 'emil'],
      ]);
      setFlag('d5_fed'); ui.toast('Emil går tilbage til personalestuen', 3500);
      const sc = api.scene; // he walks out of the room and down the corridor
      sc.npcGoTo('emil', 21, 7, 0, () => sc.npcGoTo('emil', 1, 7, 0, () => removeNpc(sc, 'emil')));
      return true;
    }
    await ui.talk([
      [EMIL, 'De har givet mig fri, men jeg kan ikke være derhjemme. Jeg har overnattet hos min bror. Lejligheden er så stille uden hende.', 'emil'],
      [EMIL, 'Mandag havde jeg nattevagt. 21 til 7. Jeg var her hele natten – spørg hvem som helst.', 'emil'],
      [EMIL, 'Da hun skrev "Tager snart hjem" kl. 23:12, var jeg inde hos en patient på stue 7. Jeg læste den først bagefter.', 'emil'],
      [EMIL, 'Hvis jeg bare havde ringet til hende…', 'emil'],
    ]);
    setFlag('d5_emil');
    ui.toast('Nyt mål: Tjek Emils alibi hos afdelingssygeplejersken', 5000);
    return true;
  }

  if (id === 'hanne') {
    if (solved) { await ui.say(HANNE, 'Emil er en god læge. Jeg håber, der er en forklaring.', 'hanne'); return true; }
    if (!flag('d5_foundemil')) {
      await ui.say(HANNE, 'Emil? Han sad i personalestuen for lidt siden, men nu er han væk. Han går tit ud på gangene, når han har brug for ro – døren i højre side. Kig ind i stuerne.', 'hanne');
      if (!flag('d5_hallask')) { setFlag('d5_hallask'); ui.toast('Find Emil ude på gangene', 3500); }
      return true;
    }
    if (!flag('d5_emil')) { await ui.say(HANNE, flag('d5_fed') ? 'Emil sidder i personalestuen. Tal med ham først.' : 'Du fandt ham? Få ham ind i personalestuen. Han ser ud, som om han trænger til noget at spise.', 'hanne'); return true; }
    if (!flag('d5_jour')) {
      if (!flag('d5_jourask')) {
        await ui.talk([
          [HANNE, 'Hanne Lind. Jeg havde vagten sammen med Emil mandag.', 'hanne'],
          [HANNE, 'Var han her hele natten? Det… tror jeg. Det var en travl nat. Man ser ikke hinanden hele tiden.', 'hanne'],
          [HANNE, 'Systemerne lyver ikke – men lige nu er de nede. Så følger vi nødjournalerne: de trykte procedurer for alt det vigtige.', 'hanne'],
          [HANNE, 'Og jeg har lige tabt mappen med hjertestop på gulvet. Hjælp mig med at få arkene i den rigtige rækkefølge, så har jeg tid til at printe loggene til dig.', 'hanne'],
        ]);
        setFlag('d5_jourask'); setFlag('d5_hanne');
      }
      if (await journalMini()) { setFlag('d5_jour'); await ui.say(HANNE, 'Så sender jeg nøglekortene og journalen til printeren i personalestuen. Den driller tit – bare så du ved det.', 'hanne'); ui.toast('Hent printet i personalestuen', 3500); }
      return true;
    }
    if (!flag('d5_print')) { await ui.say(HANNE, 'Printeren står i personalestuen. Hvis den siger papirstop, så følg de små numre.', 'hanne'); return true; }
    if (!flag('d5_park')) {
      await ui.say(HANNE, 'Nøglekortene og journalen har du. Bommen i P-kælderen har sit eget system – men redderne kender vagten dernede. Spørg Ali ved ambulancen.', 'hanne');
      if (!flag('d5_parkask')) { setFlag('d5_parkask'); ui.toast('Spørg redderen om P-kælderens log', 3500); }
      return true;
    }
    await ui.say(HANNE, 'Så er alle tre logs her. Værsgo. Se selv.', 'hanne');
    await api.startLevel();
    return true;
  }
  if (solved) return false;
  return sideQuest(id, api);
}

// ---------- LEVEL 5: the three logs side by side, one question at a time ----------
const min = (t) => { const [h, m] = t.split(':').map(Number); return (h < 12 ? h + 24 : h) * 60 + m; }; // after midnight counts as later
const GAP = [min('22:15'), min('00:30')];
const STEPS = [ // ✏️ question, options, right answer, proof rows to light up [log, row]
  { q: 'Hvornår gik Emil ud ad personaleudgangen?', options: ['kl. 22:04', 'kl. 22:15', 'kl. 22:18', 'kl. 23:12'], answer: 1, proof: [['card', 4]], hint: 'Kig efter "UD" i nøglekortene.' },
  { q: 'Hvordan forlod han hospitalet?', options: ['Til fods', 'I sin egen bil', 'I en ambulance', 'I en taxa'], answer: 1, proof: [['park', 2]], hint: 'Hvad skete der i P-kælderen tre minutter efter?' },
  { q: 'Hvornår kom han ind ad døren igen?', options: ['kl. 00:24', 'kl. 00:30', 'kl. 00:33', 'kl. 00:41'], answer: 1, proof: [['card', 9], ['park', 3]], hint: 'Bilen kom før ham. Det er døren, der tæller.' },
  { q: 'Journalnotatet på stue 7 "kl. 23:10" – hvad er der galt med det?', options: ['Det er skrevet af Hanne', 'Det blev skrevet bagefter, kl. 00:41', 'Det er fra en anden nat', 'Der er intet galt'], answer: 1, proof: [['epj', 3]], hint: 'Sammenlign kolonnen Oprettet med det tidspunkt, der står i noten.' },
];
const col = (key, title, head, rows) => `<div class="d5-col"><h3>${title}</h3><table class="log" data-log="${key}"><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r, i) => `<tr data-r="${i}" data-m="${min(r[0])}">${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;

export function level() {
  return new Promise((resolve) => {
    const m = ui.modal(`
      <h2>Rigshospitalet · Logs for natten 30/11 – 1/12</h2>
      <div class="sub">Vagtplan: <b>E. Holt</b> og <b>H. Lind</b>, nattevagt 21:00–07:00. Emils forklaring: "Jeg var her hele natten. Kl. 23:12 var jeg på stue 7." <span class="d5-tip">Klik på en linje for at markere den.</span></div>
      <div class="d5-cols">
        ${col('card', '🔑 Nøglekort', ['Tid', 'Dør', 'Kort', ''], CARD)}
        ${col('epj', '📋 Patientjournal', ['Oprettet', 'Stue', 'Handling', 'Note'], EPJ)}
        ${col('park', '🚗 P-kælder, bom', ['Tid', 'Retning', 'Plade', 'Ejer'], PARK)}
      </div>
      <div class="d5-gap hidden">⚠ Emil var væk fra <b>22:15</b> til <b>00:30</b> – over to timer. Journalnotatet påstår, han var på stue 7 kl. 23:10.</div>
      <div class="d5-q"><div class="d5-step"></div><div class="d5-qtext"></div><div class="d5-opts"></div></div>
      <div class="cf-feedback"></div>
      <div class="row"><button class="btn ghost close">Luk</button></div>`, 'casefile');
    const box = m.box;
    box.addEventListener('keydown', (e) => e.stopPropagation());
    box.querySelectorAll('.log tr[data-r]').forEach((tr) => { tr.onclick = () => tr.classList.toggle('hl'); });
    box.querySelector('.close').onclick = () => { m.close(); resolve(false); };
    const fb = box.querySelector('.cf-feedback');
    let step = 0, wrong = 0;
    const show = () => {
      const s = STEPS[step];
      box.querySelector('.d5-step').textContent = `Spørgsmål ${step + 1} af ${STEPS.length}`;
      box.querySelector('.d5-qtext').textContent = s.q;
      const opts = box.querySelector('.d5-opts');
      opts.innerHTML = s.options.map((o, j) => `<button class="btn ghost" data-j="${j}">${o}</button>`).join('');
      opts.querySelectorAll('button').forEach((b) => { b.onclick = () => pick(+b.dataset.j, b); });
    };
    const pick = (j, b) => {
      const s = STEPS[step];
      if (j !== s.answer) { wrong++; b.classList.add('wrong'); b.disabled = true; fb.innerHTML = `Hanne: "Det passer ikke med loggene.${wrong >= 2 ? ' ' + s.hint : ''}"`; return; }
      sfx('clue'); wrong = 0; fb.innerHTML = '';
      for (const [log, r] of s.proof) box.querySelector(`.log[data-log="${log}"] tr[data-r="${r}"]`)?.classList.add('proof');
      if (step === 2) { // both ends of the gap are known: mark it in all three logs
        box.querySelectorAll('.log tr[data-m]').forEach((tr) => { const t = +tr.dataset.m; if (t > GAP[0] && t < GAP[1]) tr.classList.add('gap'); });
        box.querySelector('.d5-gap').classList.remove('hidden');
      }
      step++;
      if (step < STEPS.length) return show();
      box.querySelector('.d5-q').innerHTML = '<div class="d5-qtext">Det hele hænger sammen. Emil løj.</div>';
      box.querySelector('.row').innerHTML = '<button class="btn send">Konfrontér Emil ›</button>';
      box.querySelector('.send').onclick = () => { m.close(); resolve(true); };
    };
    show();
  });
}

export function recapHtml() {
  return '<p>Nøglekort: UD 22:15, IND 00:30. Bilen DK 33 019: ud 22:18, ind 00:24. Journalnotat "kl. 23:10" oprettet kl. 00:41.</p>';
}

export const CLUE = {
  day: 5,
  title: 'Nattevagten',
  text: 'Emil gik ud ad personaleudgangen kl. 22:15 og kørte væk i sin bil (DK 33 019). Tilbage kl. 00:30. Journalnotatet "kl. 23:10" blev skrevet bagefter, kl. 00:41. Han løj – og vil ikke sige, hvor han var.',
};

export async function afterSolve() {
  await ui.talk([
    [null, 'Du lægger de tre print foran Emil i personalestuen.'],
    [EMIL, '...', 'emil'],
    [EMIL, 'Okay. Jeg var ude. Bare et par timer. Men det har intet med Maja at gøre.', 'emil'],
    [EMIL, 'Notatet? Jeg skrev det bagefter, så ingen ville opdage, at jeg havde været væk. Det er dumt, jeg ved det.', 'emil'],
    [EMIL, 'Hvor jeg var? Det... kan jeg ikke sige. Ikke endnu. Du må stole på mig.', 'emil'],
    [null, 'Han kigger ned i gulvet. Han lyver ikke længere – men han siger heller ikke sandheden.'],
  ]);
}

export async function afterBag() {
  await ui.talk([
    [null, '📱 En sms fra Henrik Bach:'],
    ['Henrik Bach', '"Kæresten løj om sin nattevagt? Så er der noget, han ikke vil have, du ved. Hold øje med ham. – H."', 'henrik'],
    [null, 'Emil løj. Og han er ikke den eneste, der skjuler noget: Majas laptop er stadig væk.'],
    [null, 'I morgen tager du til Royal Arena. Sofie vil mødes dér – hun siger, hun var til koncert, aftenen efter Maja forsvandt.'],
  ]);
  setFlag('d5_henrik');
}
