// DAY 8 · Næstved · "Arkivet"
// Lotte's case 0718/2006 has vanished from the police archive in Næstved. The archivist is Gerda.
//   1. Show Gerda the clipping from day 2 (taken out from the board) → she opens the gate (d8_open)
//   2. The trail, three times: look a card up in the kartotek (d8_k1–3) → reach that shelf (d8_s1–3).
//      The shelves are a pitch-dark maze with lights on a timer (see LIGHT). At the suitcase: footsteps …
//   3. In a brown suitcase: a sheet of carbon paper and the evidence ledger. Take the sheet out from the
//      board and hold it to the lamp: the stop order (d8_carbon): P. Rask, "e.f.", badge 4471.
//   4. Take the ledger out, use it at Gerda's adding machine → 400.000 kr missing → solved.
// 4471 is really Henrik (day 22), signing on Rask's behalf ("e.f."). Never explain "e.f." here.
import { ui } from '../ui.js';
import { state, flag, setFlag, currentDay } from '../state.js';
import { drawText } from '../art.js';
import { sfx, music as playMusic } from '../audio.js';
import { PLACES } from './places.js';

const T = 16;
const N = () => state.name || 'kriminalassistent';
const D = () => state.dog?.name || 'Hunden';
const GERDA = 'Gerda (arkivar)', EGON = 'Egon (juletræer)', KASPER = 'Kasper', HENRIK = 'Henrik Bach';
const solved = () => !!state.solved[8];
const opened = () => solved() || flag('d8_open');
const found = () => flag('d8_s3');

export const NPCS = {
  outside: [{ id: 'egon', name: EGON, x: 19, y: 7, dir: 'left' }],
  inside: [{ id: 'gerda', name: GERDA, x: 6, y: 25, dir: 'down' }],
};

export const ALL_FLAGS = ['d8_egon', 'd8_gerda', 'd8_open', 'd8_k1', 'd8_s1', 'd8_k2', 'd8_s2', 'd8_k3', 'd8_s3', 'd8_carbon', 'd8_henrik'];

// the trail: which shelf, which section (fag, counted from 1)
const TRAIL = [{ bank: 'A', fag: 4 }, { bank: 'B', fag: 5 }, { bank: 'C', fag: 4 }];
// the step she's on: 0–2, or 3 when the suitcase is found
const step = () => (!flag('d8_s1') ? 0 : !flag('d8_s2') ? 1 : !flag('d8_s3') ? 2 : 3);

export function hudText() {
  if (solved() || currentDay() !== 8) return null;
  const k = step(), t = TRAIL[k], h = ui.held?.key;
  const s = !flag('d8_gerda') ? 'Find arkivaren Gerda på politistationen'
    : !flag('d8_open') ? h === 'shelf' ? 'Vis Gerda udklippet' : 'Vis Gerda et bevis på, at sagen findes – se på tavlen [T]'
      : k < 3 ? flag(`d8_k${k + 1}`) ? `Find reol ${t.bank}, fag ${t.fag}` : ['Slå sag 0718/2006 op i kartoteket', 'Find flyttekortets cykel i kartoteket', 'Find flyttekortets hittegods i kartoteket'][k]
        : !flag('d8_carbon') ? h === 'carbon' ? 'Hold karbonpapiret op foran lampen' : 'Gå til arkitektlampen, og tag karbonpapiret frem fra tavlen [T]'
          : h === 'ledger' ? 'Brug protokollen ved Gerdas regnemaskine' : 'Gå til Gerdas regnemaskine, og tag protokollen frem fra tavlen [T]';
  return `<span class="tag">Dag 8</span> · Arkivet &nbsp;<span class="hud-where">➜ ${s}</span>`;
}

// ---------- the dark shelves: a maze with lights on a timer ----------
// The maze itself is drawn in places.js. The archive is pitch dark: a switch (orange dot) turns the light on for
// a little while, and shelves can only be searched while it's on. Nothing is ever lost when it goes out.
// ✏️ seconds of light in round 1, 2 and 3
const LIGHT = [14, 11, 9];
const HALL = 22; // the rows above this one are the dark hall
const DESK = [10, 25], GERDA_AT = [6, 25];
const SWITCHES = [[10, 19], [19, 16], [19, 7]];
// where each section is (the left one of two shelf tiles)
const FAGS = {
  A1: [4, 19], A2: [7, 16], A3: [10, 16], A4: [16, 16], A5: [19, 19],
  B1: [4, 13], B2: [7, 10], B3: [10, 10], B4: [19, 13], B5: [22, 10],
  C1: [1, 7], C2: [10, 1], C3: [13, 7], C4: [22, 1], C5: [16, 4],
};
let left = 0, total = 1, dark = null, bar = null, gatePics = [], dots = [], lastTick = 0, outs = 0;
const always = () => solved() || (found() && !dark?.scare); // Gerda has jammed the switch with a brunkage
const lit = () => always() || left > 0;

function tex(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, w, h), g = t.getContext();
  draw((x, y, ww, hh, c) => { g.fillStyle = c; g.fillRect(x, y, ww, hh); }, g); t.refresh();
}
const DIGIT = [['010', '110', '010', '010', '111'], ['110', '001', '010', '100', '111'], ['110', '001', '010', '001', '110'], ['101', '101', '111', '001', '001'], ['111', '100', '110', '001', '110']];

function drawTextures(scene) {
  tex(scene, 'd8_switch', 8, 10, (r) => { r(0, 0, 8, 10, '#22252b'); r(1, 1, 6, 8, '#d8d2c2'); r(3, 3, 2, 4, '#ff9a3a'); });
  tex(scene, 'd8_gate', 32, 32, (r) => { r(0, 0, 32, 2, '#8a8f98'); r(0, 29, 32, 2, '#8a8f98'); for (let x = 1; x < 32; x += 4) r(x, 0, 2, 31, '#6c717d'); r(13, 13, 6, 7, '#c9a25a'); r(15, 15, 2, 3, '#22252b'); });
  // Gerda's adding machine, standing on the desk
  tex(scene, 'd8_calc', 12, 11, (r) => { r(2, 0, 8, 3, '#f7f1de'); r(0, 3, 12, 8, '#3f5a4a'); r(1, 4, 10, 2, '#a9c9a0'); [[2, 7], [5, 7], [8, 7], [2, 9], [5, 9], [8, 9]].forEach(([x, y]) => r(x, y, 2, 1, '#f1ead2')); });
  tex(scene, 'd8_plan', 14, 11, (r) => { r(0, 0, 14, 11, '#3a2a1e'); r(1, 1, 12, 9, '#f1ead2'); [[2, 2, 4, 1], [2, 4, 1, 4], [5, 4, 5, 1], [8, 2, 1, 2], [4, 7, 6, 1], [11, 3, 1, 5]].forEach(([x, y, w, h]) => r(x, y, w, h, '#4f6fa0')); r(6, 9, 2, 1, '#c0302a'); });
  for (const k of Object.keys(FAGS)) tex(scene, `d8_fag_${k}`, 13, 9, (r, g) => { r(0, 0, 13, 9, '#22252b'); r(1, 1, 11, 7, '#f1ead2'); drawText(g, k[0], 2, 2, '#22252b'); DIGIT[+k[1] - 1].forEach((row, yy) => [...row].forEach((b, xx) => { if (b === '1') r(7 + xx, 2 + yy, 1, 1, '#a02a22'); })); });
  tex(scene, 'd8_torch', 96, 96, (r, g) => { const gr = g.createRadialGradient(48, 48, 0, 48, 48, 48); gr.addColorStop(0, '#fff'); gr.addColorStop(0.5, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 96, 96); });
}

// shelves can't be searched in the dark
function labels(scene) {
  for (const it of scene.interactables) if (it.id.startsWith('d8_fag_')) it.label = `Reol ${it.id[7]} · fag ${it.id[8]}${lit() ? '' : ' · for mørkt'}`;
}
function lightOn(scene) {
  if (always()) return;
  total = left = LIGHT[Math.min(step(), 2)]; lastTick = Math.ceil(left);
  sfx('relay'); labels(scene);
}
function lightOut(scene) {
  left = 0; sfx('relay'); labels(scene); bar?.classList.add('hidden');
}
// runs every frame: the timer, the darkness and the little bar at the top
function tickLight(scene, delta) {
  if (!dark || !scene.player) return;
  if (left > 0 && !ui.busy && scene.playing) { // the timer waits while she reads or talks
    left -= delta / 1000;
    const s = Math.ceil(left);
    if (s !== lastTick) { lastTick = s; if (s > 0 && (s <= 5 || s % 2 === 0)) sfx('tick'); }
    if (left <= 0) {
      lightOut(scene);
      ui.toast(['Klik. Bælgmørke. De orange prikker er lyskontakter.', `Klik. Mørkt igen. ${D()} trykker sig ind mod dit ben.`, 'Klik. Find den nærmeste orange prik.'][Math.min(outs++, 2)], 4000);
    }
  }
  dots.forEach((d) => d.setVisible(!lit()));
  const on = lit(), low = left > 0 && left < 4;
  const want = always() ? 0 : !on ? 0.97 : low && Math.sin(scene.time.now / 70) > 0.35 ? 0.6 : low ? 0.25 : 0;
  dark.a += (want - dark.a) * 0.3;
  dark.rt.clear();
  if (dark.a > 0.01) {
    dark.rt.fill(0x020308, dark.a);
    dark.near.setScale(0.62).setAlpha(1); dark.rt.erase(dark.near, scene.player.x, scene.player.y);
    if (dark.lantern) { dark.near.setScale(0.8); dark.rt.erase(dark.near, dark.lantern.x, dark.lantern.y); }
  }
  if (bar) {
    bar.classList.toggle('hidden', !(left > 0) || always());
    bar.classList.toggle('low', low);
    bar.firstChild.style.width = `${Math.max(0, left / total) * 100}%`;
  }
}

const wait = (scene, ms) => new Promise((r) => scene.time.delayedCall(ms, r));
function dogHeel(scene) {
  if (!scene.dog) return;
  scene.dog.setPosition(scene.player.x, scene.player.y - 1); scene.trail = [];
}
// Gerda leads her back to the desk
function backToDesk(scene) {
  return new Promise((res) => {
    scene.playing = false; ui.busy = true;
    scene.cameras.main.fadeOut(400, 0, 0, 0);
    scene.cameras.main.once('camerafadeoutcomplete', () => {
      scene.player.body.reset(DESK[0] * T + 8, DESK[1] * T + 8); scene.player.dir = 'down'; dogHeel(scene);
      scene.npcPlace('gerda', ...GERDA_AT, 'down');
      if (dark) dark.lantern = null;
      left = 0; labels(scene);
      scene.cameras.main.fadeIn(400, 0, 0, 0);
      ui.busy = false; scene.playing = true; res();
    });
  });
}
// the suitcase is found: the light goes out, and someone is coming …
async function footsteps(scene) {
  const hold = () => { scene.playing = false; ui.busy = true; scene.player.setVelocity(0); scene.player.anims.stop(); };
  hold(); if (dark) dark.scare = true;
  lightOut(scene); playMusic('none');
  await wait(scene, 1500);
  await ui.say(null, 'Lyset går. Du rører ikke kontakten. Du rører ingenting.'); hold();
  for (let i = 0; i < 3; i++) { sfx('step'); await wait(scene, 750); }
  await ui.say(null, 'Skridt. Langsomme skridt. Det er ikke dine.'); hold();
  playMusic('suspense');
  // a lantern comes up the aisle below the shelf
  const L = dark ? (dark.lantern = { x: 23 * T, y: 11 * T }) : { x: 0, y: 0 };
  const g = scene.addGlow(L.x, L.y, 0.9, 0.5, 0xffb45a).setDepth(23);
  for (let i = 0; i < 4; i++) {
    sfx('step');
    await new Promise((r) => scene.tweens.add({ targets: [L, g], y: `-=${1.25 * T}`, duration: 700, onComplete: r }));
    await wait(scene, 250);
  }
  const c = await ui.choose(null, `De stopper lige bag dig. ${D()} gør ikke. ${D()} … logrer?`, ['Stå helt stille', 'Råb: "POLITI! STÅ STILLE!"']); hold();
  scene.npcPlace('gerda', 22, 5, 'up');
  await ui.talk(c === 1 ? [
    [GERDA, 'AAAAAH!', 'gerda'],
    [null, 'En kaffekande rammer gulvet. En brunkage triller forbi din fod. Fluffy-fart: den er væk, før den ligger stille.'.replace('Fluffy', D())],
    [GERDA, 'Det er mig! Det er Gerda! Jeg ville bare høre, om du tager mælk i!', 'gerda'],
  ] : [
    [null, 'En varm ånde i nakken. En hånd på din skulder.'],
    [GERDA, 'Tager du mælk i kaffen?', 'gerda'],
    [null, `Du taber næsten kufferten. ${D()} er allerede i gang med den første brunkage.`],
  ]);
  hold();
  await ui.say(GERDA, 'Nej, nej, det lys er håbløst. Nu sætter jeg en brunkage i klemme i kontakten. Så bliver det tændt. Kom, vi går ud.', 'gerda');
  g.destroy();
  if (!scene.sys.isActive()) return;
  if (dark) dark.scare = false;
  sfx('relay'); playMusic('inside');
  await backToDesk(scene);
}

// the floor plan by the gate: look at it, remember the way
function plan() {
  const rows = PLACES.naestved.areas.inside.rows.slice(0, HALL + 1), q = 16;
  const walls = rows.map((r, y) => [...r].map((ch, x) => (ch === ':' ? '' : `<rect x="${x * q}" y="${y * q}" width="${q}" height="${q}"/>`)).join('')).join('');
  return ui.message('Plantegning', `<svg class="d8-plan" viewBox="0 0 ${25 * q} ${24.5 * q}"><rect width="100%" height="100%" fill="#f1ead2"/><g fill="#4f6fa0" shape-rendering="crispEdges">${walls}</g>
    ${Object.entries(FAGS).map(([k, [x, y]]) => `<g transform="translate(${(x + 1) * q} ${(y + 1.95) * q})"><rect x="-13" y="-11" width="26" height="19" fill="#fff" stroke="#22252b"/><text y="5" text-anchor="middle" font-size="18" fill="#a02a22">${k}</text></g>`).join('')}
    ${SWITCHES.map(([x, y]) => `<circle cx="${(x + 0.5) * q}" cy="${(y + 0.5) * q}" r="7" fill="#ff9a3a" stroke="#22252b" stroke-width="2"/>`).join('')}
    <text x="${11 * q}" y="${24.1 * q}" text-anchor="middle" font-size="19" fill="#a02a22">▲ LÅGE</text></svg>
    <p class="d8-legend"><span></span> lyskontakt · Du må ikke tage den med. Den er skruet fast. Med seks skruer.</p>`, 'Jeg kan huske vejen', 'd8-planbox');
}

function drawGate(scene, shut) {
  gatePics.forEach((p) => p.destroy()); gatePics = [];
  scene.interactables = scene.interactables.filter((it) => it.id !== 'd8_gate');
  for (const x of [10, 11]) for (const y of [22, 23]) scene.layer.getTileAt(x, y).setCollision(shut);
  if (!shut) return;
  gatePics.push(scene.add.image(10 * T, 22 * T, 'd8_gate').setOrigin(0).setDepth(3));
  for (const x of [10, 11]) scene.addObject('d8_gate', x, 23, 'Gitterlåge');
}

export function onEnter(area, scene) {
  if (area !== 'inside') return;
  left = 0; gatePics = []; dots = [];
  drawTextures(scene);
  for (const [k, [x, y]] of Object.entries(FAGS)) {
    scene.add.image((x + 1) * T, y * T + 9, `d8_fag_${k}`).setDepth(3);
    for (const xx of [x, x + 1]) scene.addObject(`d8_fag_${k}`, xx, y, 'En hylde');
  }
  for (const [x, y] of SWITCHES) {
    scene.add.image(x * T + 8, y * T + 8, 'd8_switch').setDepth(4);
    scene.addObject('d8_switch', x, y, 'Tænd lyset');
    if (!always()) { // the orange dot can be seen through the dark
      dots.push(scene.add.rectangle(x * T + 8, y * T + 8, 2, 4, 0xff9a3a).setDepth(23));
      const g = scene.addGlow(x * T + 8, y * T + 8, 0.35, 0.8, 0xff9a3a).setDepth(23);
      dots.push(g);
      scene.tweens.add({ targets: g, alpha: 0.35, yoyo: true, repeat: -1, duration: 900 });
    }
  }
  scene.add.image(13 * T, 23 * T + 7, 'd8_plan').setDepth(3);
  for (const x of [12, 13]) scene.addObject('d8_plan', x, 23, 'Plantegning');
  scene.add.image(7 * T + 8, 26 * T + 5, 'd8_calc').setDepth(4);
  scene.addGlow(18 * T + 8, 24 * T + 6, 0.9, 0.5);
  drawGate(scene, !opened());
  labels(scene);
  if (always()) { dark = null; return; }
  const rt = scene.add.renderTexture(0, 0, scene.mapW * T, HALL * T).setOrigin(0).setDepth(22);
  dark = { rt, near: scene.make.image({ key: 'd8_torch', add: false }), a: 0.97, lantern: null, scare: false };
  bar = document.createElement('div'); bar.className = 'd8-bar hidden'; bar.innerHTML = '<i></i><span>💡</span>';
  document.getElementById('ui').append(bar);
  const tick = (_t, delta) => tickLight(scene, Math.min(100, delta));
  scene.events.on('update', tick);
  scene.events.once('shutdown', () => { scene.events.off('update', tick); dark?.near.destroy(); dark = null; bar?.remove(); bar = null; left = 0; });
}

// ✏️ what's on the other shelves
const JUNK = [
  'En mappe: "Klager over kirkeklokker, 1974–1991". Samme afsender på dem alle sammen.',
  'En kasse mærket "Havenisser, stjålne". Den næste hedder "Havenisser, fundne". De er ikke lige store.',
  '"Nabostrid om hæk, bind 1 af 9." Du sætter den forsigtigt tilbage.',
  'Et bundt parkeringsbøder fra 1988. Den øverste er betalt med en tegning.',
  '"Ikke-opklaret: Hvem spiste vagtholdets julefrokost, 1996?" Sagen er stadig åben.',
  '"UFO-observationer, Sydsjælland." På indersiden: "Det var fyrtårnet. Det er ALTID fyrtårnet."',
];

async function shelf(id, scene) {
  if (!lit()) { await ui.say(null, 'Mapper. Pap. Noget blødt, du helst ikke vil vide, hvad er. Du skal have lys for at lede ordentligt.'); return; }
  const bank = id[0], fag = +id[1], k = step(), t = TRAIL[k];
  if (solved() || k > 2 || !flag(`d8_k${k + 1}`) || t.bank !== bank || t.fag !== fag) {
    const done = TRAIL.slice(0, k).some((x) => x.bank === bank && x.fag === fag);
    await ui.say(null, done ? 'Her har du allerede kigget. Hullet på hylden er stadig tomt.' : JUNK[(bank.charCodeAt(0) * 5 + fag) % JUNK.length]);
    return;
  }
  setFlag(`d8_s${k + 1}`); sfx('clue');
  const slip = (from, to) => `<div class="d8-slip"><b>FLYTTEKORT</b><span>Fra:</span><i>${from}</i><span>Til:</span><i>${to}</i><span>Dato:</span><i>20/7-06</i></div>`;
  if (k === 0) await ui.message('Reol A · fag 4', `<p>Kassen <b>0718/2006 · KJÆR, LOTTE</b> står på sin plads. Men den er tom. I bunden ligger et lille kort, udfyldt med fyldepen:</p>${slip('0718/2006', 'CYKEL, RØD, DAME. Meldt stjålet 16/7')}`, 'Tag kortet');
  else if (k === 1) await ui.message('Reol B · fag 5', `<p>En tynd mappe om en stjålet damecykel. Midt i den sidder endnu et flyttekort. Samme blæk:</p>${slip('CYKEL, RØD, DAME', 'HITTEGODS. Indleveret 20/7, aldrig afhentet')}<p>En savnet pige, der er flyttet til en cykelsag. Og derfra til hittegods. På samme dag.</p>`, 'Tag kortet');
  else {
    await ui.message('Reol C · fag 4', '<p>Bag en rulle gulvtæppe står <b>en brun kuffert</b>. Låsene er rustne, men de giver efter.</p><p>Selve sagen om Lotte er væk. Men to ting er blevet glemt i bunden:</p><p>🔹 <b>Et ark karbonpapir</b>, blåsort og tæt beskrevet.<br>🔹 <b>Kosterprotokollen 2006</b>: regnskabet over penge, politiet har beslaglagt.</p>', 'Tag begge dele');
    ui.toast('Begge dele hænger nu på din tavle [T] under "Beviser"', 5500);
  }
  if (k === 2) { await footsteps(scene); labels(scene); } else {
    const c = await ui.choose(null, '"Fandt du noget?" råber Gerda ude fra lågen. "Skal jeg hente dig?"', ['"Ja tak, Gerda!"', '"Nej tak, jeg finder selv ud."']);
    if (c === 0) { await backToDesk(scene); ui.toast('Slå flyttekortet op i kartoteket', 4500); }
  }
  if (k === 2) await ui.talk([
    [GERDA, 'Flyttet tre steder hen på én dag? Det er ikke rod. Rod kender jeg. Det der er nogen, der har gemt noget.', 'gerda'],
    [GERDA, 'Men han kunne ikke slippe for flyttekortene. Uden kort kommer ingen mappe ud ad min låge.', 'gerda'],
    [GERDA, 'Karbonpapir! Det lå mellem to ark i skrivemaskinen, og hvert bogstav slog igennem. Prøv min arkitektlampe.', 'gerda'],
  ]);
}

// ---------- talking and examining ----------
export async function interact(id, api) {
  const { scene } = api;
  if (id === 'egon') return egon();
  if (api.area !== 'inside') return false;
  if (id === 'gerda') { await gerda(scene); return true; }
  if (id === 'd8_gate') { await ui.say(null, 'En gitterlåge med en solid lås. Bag den er der helt sort.'); return true; }
  if (id === 'd8_switch') { if (always()) await ui.say(null, 'En brunkage sidder i klemme i kontakten. Lyset bliver tændt.'); else lightOn(scene); return true; }
  if (id === 'd8_plan') { await plan(); return true; }
  if (id.startsWith('d8_fag_')) { await shelf(id.slice(7), scene); return true; }
  if (id === 'kartotek') {
    const k = step();
    if (!opened()) await ui.say(GERDA, 'Fingrene væk fra mit kartotek! Først skal vi to lige tale sammen.', 'gerda');
    else if (solved() || k > 2) await ui.say(null, 'Kartoteket. Tusindvis af kort, alle skrevet med Gerdas sirlige hånd.');
    else if (flag(`d8_k${k + 1}`)) await ui.say(null, `Du har slået det op: <b>reol ${TRAIL[k].bank}, fag ${TRAIL[k].fag}</b>.`);
    else if (await kartotek(k)) { setFlag(`d8_k${k + 1}`); ui.toast(`Find reol ${TRAIL[k].bank}, fag ${TRAIL[k].fag}. Kig først på plantegningen ved lågen.`, 5500); }
    return true;
  }
  if (id === 'lamp') {
    if (found() && !flag('d8_carbon') && !solved()) { await ui.say(null, 'Gerdas arkitektlampe. Stærk nok til at lyse gennem næsten alt.'); ui.toast('Åbn din tavle [T], og tag karbonpapiret frem', 5500); } else await ui.say(null, 'En arkitektlampe. Pæren er så kraftig, at du kan se knoglerne i din hånd. Næsten.');
    return true;
  }
  if (id === 'desk') {
    if (flag('d8_carbon') && !solved()) { await ui.say(null, 'Gerdas regnemaskine. Den har en papirstrimmel og et temperament.'); ui.toast('Åbn din tavle [T], og tag protokollen frem', 5500); } else await ui.say(null, 'Gerdas skrivebord: en regnemaskine fra 1983, et nissepar og en skål brunkager, man skal fortjene.');
    return true;
  }
  return false;
}

export async function useEvidence(key, target, { area, startLevel }) {
  if (solved() || area !== 'inside') return false;
  if (target === 'gerda' && flag('d8_gerda') && !flag('d8_open')) {
    if (key === 'shelf') await convince();
    else { sfx('wrong'); await ui.say(GERDA, 'Meget interessant. Men det beviser ikke, at sagen findes. Har du ikke noget fra dengang? En avis?', 'gerda'); }
    return true;
  }
  if (target === 'lamp' && found() && !flag('d8_carbon')) {
    if (key === 'carbon') { if (await carbon()) await carbonDone(); } else { sfx('wrong'); await ui.say(null, 'Lampen lyser på det, men du ser ikke noget nyt.'); }
    return true;
  }
  if (target === 'desk' && found()) {
    if (key === 'ledger' && flag('d8_carbon')) await startLevel();
    else if (key === 'ledger') await ui.say(GERDA, 'Én ting ad gangen! Læs først dit karbonpapir henne ved lampen.', 'gerda');
    else { sfx('wrong'); await ui.say(GERDA, 'Regnemaskinen kan kun lide tal.', 'gerda'); }
    return true;
  }
  return false;
}

async function egon() {
  if (solved()) { await ui.say(EGON, 'Så du kom op igen! Gerda må have kunnet lide dig. Sidste mand sad dernede til fyraften. Det var i 2011.', 'egon'); return true; }
  if (flag('d8_egon')) { await ui.say(EGON, 'Politistationen er den store gule lige dér. Arkivet ligger i kælderen. Hils Gerda!', 'egon'); return true; }
  setFlag('d8_egon');
  await ui.talk([
    [EGON, `Juletræ? Nej? ${D()} snuser ellers meget målrettet til en nordmannsgran. Jeg ville holde øje med det bagben.`, 'egon'],
    [EGON, 'Nå, du skal i arkivet. Om Lotte. Hende taler vi ikke om hernede. Vi tænker bare på hende.', 'egon'],
    [EGON, 'Jeg gik med i eftersøgningen i 2006. På fjerdedagen mødte vi op med støvler og termokander. Så fik vi at vide, at vi skulle gå hjem.', 'egon'],
    [EGON, 'Gerda nede i kælderen gemmer alt. ALT. Hvis noget mangler hos hende, er det, fordi nogen har taget det.', 'egon'],
  ]);
  return true;
}

async function gerda() {
  const say = (t) => ui.say(GERDA, t, 'gerda');
  if (solved()) return say('Kom endelig igen. Jeg har ni bind om en hæk, du slet ikke har set endnu.');
  if (!flag('d8_gerda')) {
    await ui.talk([
      [GERDA, 'Toilettet er ovenpå.', 'gerda'],
      [null, 'Du viser dit politiskilt.'],
      [GERDA, 'Til … til ARKIVET? Med vilje? Ingen er kommet herned frivilligt siden 2011! Sæt dig! Stå op! Vil du have en brunkage?', 'gerda'],
      [GERDA, 'Og en hund! Den må gerne være her. Men den må ikke spise noget fra før 1950.', 'gerda'],
      [null, 'Du giver hende journalnummeret: 0718/2006. Hun taster. Længe. Med én finger.'],
      [GERDA, 'Det var mærkeligt. Computeren siger, at den sag ikke findes. 0717, det er jordbær. 0719, det er en gås. Men ingen 0718.', 'gerda'],
      [GERDA, 'Og findes sagen ikke, må jeg ikke åbne lågen. Reglement er reglement. Medmindre du kan bevise, at den har fundet sted?', 'gerda'],
    ]);
    setFlag('d8_gerda');
    if (ui.held?.key === 'shelf') return convince();
    ui.toast('Åbn din tavle [T], og tag et bevis frem fra 2006', 5500);
    return;
  }
  if (!flag('d8_open')) return say('Et bevis på, at sagen findes, så åbner jeg lågen. Noget fra dengang. En avis, for eksempel. Aviser lyver kun om vejret.');
  if (found()) return say(flag('d8_carbon') ? 'Kosterprotokollen! Kom hen med den til regnemaskinen på mit bord. Tal er mit tredjebedste emne.' : 'Karbonpapiret skal op foran arkitektlampen. Den står derovre til højre.');
  const c = await ui.choose(GERDA, 'Hvad kan jeg hjælpe med, skat?', ['Hvordan virker lyset?', 'Hvad skal jeg lede efter?', 'Ikke noget lige nu'], 'gerda');
  if (c === 0) await ui.talk([
    [GERDA, 'Det slukker af sig selv. Besparelse fra 1983. Find en kontakt med en orange prik, tryk, og så skal du gå til.', 'gerda'],
    [GERDA, 'Der er tre kontakter. Kan du ikke nå det på ét tryk, så skynd dig fra den ene til den næste.', 'gerda'],
    [GERDA, 'Og kig på plantegningen til højre for lågen, før du går ind. Den siger, hvor alting er.', 'gerda'],
  ]);
  if (c === 1) {
    const k = step();
    await say(flag(`d8_k${k + 1}`) ? [
      'Reol A, fag 4. Det er i den forreste del, ovre til højre. Kig på plantegningen ved lågen.',
      'Reol B, fag 5. Det er helt ude ved højre væg. Tryk på kontakten derovre på vejen.',
      'Reol C, fag 4. Det øverste hjørne til højre. Så langt inde har jeg ikke været siden 2011. Brug alle tre kontakter.'][k]
      : ['Begynd med kartoteket til venstre. Skuffen med journaler fra 2006. Mine kort kan ingen slette.', 'Dit flyttekort nævner en cykel. Se i skuffen "Cykler", og sammenlign ALT, hvad der står på kortet.', 'Hittegods har sin egen skuffe. Indleveret 20/7 og aldrig afhentet.'][k]);
  }
}
async function convince() {
  sfx('clue'); ui.hold(null);
  await ui.talk([
    [GERDA, '"Eftersøgningen af 17-årige Lotte Kjær indstillet efter tre døgn." Åh. Lotte. Ja.', 'gerda'],
    [GERDA, 'Jeg husker hende. Hun købte is med sin lille kusine hver lørdag. Den lille fik altid den største.', 'gerda'],
    [null, 'Den lille var Maja. Du siger det ikke højt.'],
    [GERDA, 'Så har nogen slettet sagen i computeren. Men mit kartotek er af pap. Pap kan man ikke slette.', 'gerda'],
    [GERDA, 'Lågen er åben. Slå nummeret op i kartoteket, og find hylden. Men skynd dig: lyset derinde slukker af sig selv.', 'gerda'],
    [null, 'Du tager din lommelygte frem. Den er død. Batterierne sluttede i Majas kælder.'],
  ]);
  setFlag('d8_open'); sfx('unlock');
  const sc = window.__game?.scene.getScene('Place');
  if (sc?.areaId === 'inside' && sc.placeId === 'naestved') drawGate(sc, false);
  ui.toast('Slå sag 0718/2006 op i kartoteket', 4500);
}

// ---------- small shared modal ----------
function game(title, sub, html, setup, cls = 'd2mini') {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>${title}</h2><div class="sub">${sub}</div>${html}<div class="cf-feedback d8-fb"></div><div class="row"><button class="btn ghost close">Luk</button></div>`, cls);
    const box = m.box, fb = box.querySelector('.d8-fb');
    box.addEventListener('keydown', (e) => e.stopPropagation());
    const end = (v) => { m.close(); resolve(v); };
    box.querySelector('.close').onclick = () => end(false);
    const win = (text, btn = 'Fortsæt') => {
      fb.innerHTML = text;
      const row = box.querySelector('.row'); row.innerHTML = `<button class="btn">${btn}</button>`;
      row.firstChild.onclick = () => end(true); row.firstChild.focus(); row.scrollIntoView({ block: 'nearest' });
    };
    setup(box, { say: (t) => { fb.innerHTML = t; }, win });
  });
}

// ---------- the card index ----------
// ok: the step this card answers
const DRAWERS = [
  ['Journaler 2006', [
    ['0716/2006', 'Støjklage. Havetraktor kl. 05.10. Klager ønsker traktoren anholdt.', 'Reol A · fag 1'],
    ['0717/2006', 'Ulovlig jordbærbod. Beviserne blev spist.', 'Reol A · fag 2'],
    ['0718/2006', 'KJÆR, Lotte, 17 år. Savnet efter sommerfest, Sandby Strand.', 'Reol A · fag 4', 0],
    ['0719/2006', 'Gås på fri fod. Gåsen blev hørt, men nægtede at udtale sig.', 'Reol A · fag 5'],
  ]],
  ['Cykler', [
    ['Cykel, rød, DAME', 'Meldt stjålet 3/7-2006. Fundet igen ved stationen.', 'Reol B · fag 1'],
    ['Cykel, rød, HERRE', 'Meldt stjålet 16/7-2006. Ejeren havde glemt, at han gik hjem.', 'Reol B · fag 2'],
    ['Cykel, rød, BARN', 'Meldt stjålet 16/7-2006. Med støttehjul og flag.', 'Reol B · fag 3'],
    ['Cykel, blå, DAME', 'Meldt stjålet 16/7-2006. Fundet i Susåen.', 'Reol B · fag 4'],
    ['Cykel, rød, DAME', 'Meldt stjålet 16/7-2006. Aldrig fundet.', 'Reol B · fag 5', 1],
  ]],
  ['Hittegods', [
    ['Paraply, sort', 'Indleveret 20/7-2006. Afhentet samme dag. Det regnede.', 'Reol C · fag 1'],
    ['Violin', 'Indleveret 2/5-2006. Aldrig afhentet. Naboerne er lettede.', 'Reol C · fag 2'],
    ['Gebis, overmund', 'Indleveret 20/7-2006. Afhentet med et smil.', 'Reol C · fag 3'],
    ['Kuffert, brun', 'Indleveret 20/7-2006. Aldrig afhentet.', 'Reol C · fag 4', 2],
    ['Kuffert, sort', 'Indleveret 21/7-2006. Aldrig afhentet.', 'Reol C · fag 5'],
  ]],
];
const SEEK = ['sagen <b>0718/2006</b>', 'flyttekortet: <b>CYKEL, RØD, DAME. Meldt stjålet 16/7</b>', 'flyttekortet: <b>HITTEGODS. Indleveret 20/7, aldrig afhentet</b>'];
function kartotek(k) {
  return game('Gerdas kartotek', `Du leder efter ${SEEK[k]}. Åbn en skuffe, og blad i kortene.`, `
    <div class="d8-kart"><div class="d8-drawers">${DRAWERS.map(([n], i) => `<button data-d="${i}"><span>${n}</span></button>`).join('')}</div>
    <div class="d8-cards"><p class="d8-empty">Vælg en skuffe.</p></div></div>`, (box, { say, win }) => {
    const pane = box.querySelector('.d8-cards'); let d = -1, c = 0, over = false;
    const draw = () => {
      const [t, x, where] = DRAWERS[d][1][c], n = DRAWERS[d][1].length;
      pane.innerHTML = `<div class="d8-card"><small>${DRAWERS[d][0]} · kort ${c + 1} af ${n}</small><b>${t}</b><p>${x}</p><em>${where}</em></div><div class="d8-nav"><button class="btn small ghost prev">◀ Forrige</button><button class="btn small pick">Det er det her</button><button class="btn small ghost next">Næste ▶</button></div>`;
      pane.querySelector('.prev').onclick = () => { c = (c + n - 1) % n; draw(); };
      pane.querySelector('.next').onclick = () => { c = (c + 1) % n; draw(); };
      pane.querySelector('.pick').onclick = () => {
        if (over) return;
        if (DRAWERS[d][1][c][3] === k) { over = true; pane.querySelector('.d8-nav').remove(); sfx('clue'); win(`<b>${where}.</b> Dér skal du hen.`, 'Skriv det ned'); } else { sfx('wrong'); say('Det passer ikke helt. Sammenlign alle oplysningerne.'); }
      };
    };
    box.querySelectorAll('[data-d]').forEach((b) => { b.onclick = () => { if (over) return; d = +b.dataset.d; c = 0; say(''); box.querySelectorAll('[data-d]').forEach((x) => x.classList.toggle('on', x === b)); draw(); }; });
  });
}

// ---------- the carbon paper: turn it the right way and light through it ----------
export const ORDER = [
  [40, 'NÆSTVED POLITI', 22], [70, '19. juli 2006            J.nr. 0718/2006', 17], [100, 'Vedr.: Lotte Kjær, 17 år', 17],
  [136, 'Eftersøgningen indstilles straks.', 19], [160, 'Området nord for landevejen skal', 19], [184, 'IKKE gennemsøges.', 19],
  [226, 'Politikommissær P. Rask', 19],
];
function carbon() {
  return game('Karbonpapiret', '<b>Hold musen over arket for at lyse igennem det.</b> Skriften vender forkert. Brug knapperne, til du kan læse den.', `
    <svg class="d8-carbon" viewBox="0 0 440 280"><defs><radialGradient id="d8g"><stop offset=".35" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="d8m" maskUnits="userSpaceOnUse" x="0" y="0" width="440" height="280"><rect width="440" height="280" fill="#000"/><circle class="lamp" cx="220" cy="140" r="105" fill="url(#d8g)"/></mask></defs>
      <rect width="440" height="280" fill="#0a0c16"/><rect x="8" y="6" width="424" height="268" fill="#141a38"/><path d="M8 92H432M150 6V274M300 6V274" stroke="#1b2348" stroke-width="2"/>
      <g mask="url(#d8m)"><rect x="8" y="6" width="424" height="268" fill="#4964b8"/><g class="txt" font-family="'Courier New', monospace" fill="#eef3ff" font-weight="bold" xml:space="preserve">
        ${ORDER.map(([y, t, s]) => `<text x="26" y="${y}" font-size="${s - 2}" style="white-space:pre">${t}</text>`).join('')}
        <text x="26" y="256" font-size="17">e.f.</text><path d="M72 254q10 -22 16 -4t12 -8t14 8q10 -20 18 -2t30 -6" fill="none" stroke="#eef3ff" stroke-width="2.4"/><text x="200" y="256" font-size="17">tjenestenr. 4471</text></g></g></svg>
    <div class="d8-nav"><button class="btn small ghost rot">↻ Drej på hovedet</button><button class="btn small ghost mir">⇄ Vend arket om</button></div><div class="d8-form" hidden></div>`, (box, { say, win }) => {
    const svg = box.querySelector('svg'), lamp = svg.querySelector('.lamp'), txt = svg.querySelector('.txt'), form = box.querySelector('.d8-form');
    // the sheet starts mirrored and upside down: two flips (top–bottom for "rot" = half a turn)
    let sx = 1, sy = -1, right = false;
    const draw = () => txt.setAttribute('transform', `translate(220 140) scale(${sx} ${sy}) translate(-220 -140)`);
    draw();
    svg.onpointermove = (e) => { const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); lamp.setAttribute('cx', q.x); lamp.setAttribute('cy', q.y); };
    const Q = [
      ['Hvad går ordren ud på?', ['At udvide eftersøgningen', 'At stoppe eftersøgningen', 'At afhøre Torben Kjær'], 1],
      ['Hvor måtte de ikke lede?', ['Langs vandet', 'På Sandby Strand', 'Nord for landevejen'], 2],
      ['Hvis navn står der?', ['H. Bach', 'P. Rask', 'T. Kjær'], 1],
    ];
    const ask = (i) => {
      if (i === Q.length) {
        form.innerHTML = '<p>Hvilket tjenestenummer står der?</p><div class="d8-opts"><input class="d8-num" inputmode="numeric" maxlength="6" aria-label="Tjenestenummer"><button class="btn small">Skriv ned</button></div>';
        const inp = form.querySelector('input'), go = () => {
          if (inp.value.trim() !== '4471') { sfx('wrong'); say('Kig nederst til højre på arket.'); return; }
          sfx('clue'); form.hidden = true; lamp.setAttribute('r', 420); win('<b>Nogen gav ordre til at lade være med at lede det rigtige sted.</b>', 'Læg arket væk');
        };
        form.querySelector('button').onclick = go; inp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } }; inp.focus({ preventScroll: true });
        return;
      }
      const [q, o, a] = Q[i];
      form.innerHTML = `<p>${q}</p><div class="d8-opts">${o.map((x, j) => `<button class="btn small ghost" data-j="${j}">${x}</button>`).join('')}</div>`;
      form.querySelectorAll('[data-j]').forEach((b) => { b.onclick = () => { if (+b.dataset.j === a) { sfx('click'); say(''); ask(i + 1); } else { sfx('wrong'); say('Læs arket en gang til.'); } }; });
    };
    const check = () => {
      draw(); sfx('click');
      if (right || sx !== 1 || sy !== 1) return;
      right = true; box.querySelectorAll('.rot, .mir').forEach((b) => b.remove());
      say('Nu vender det rigtigt. Lys på linjerne, og læs.'); form.hidden = false; ask(0);
    };
    box.querySelector('.rot').onclick = () => { sx = -sx; sy = -sy; check(); };
    box.querySelector('.mir').onclick = () => { sx = -sx; check(); };
  });
}
async function carbonDone() {
  setFlag('d8_carbon'); ui.hold(null); sfx('clue');
  await ui.talk([
    [null, 'Maja spurgte: Hvem gav ordren? Nu står der et navn. Politikommissær P. Rask. Og et tjenestenummer: 4471.'],
    [GERDA, 'Poul Rask. Han var chef her i huset i 2006. Streng mand. Stod altid ret, selv i kantinen.', 'gerda'],
    [GERDA, 'Tjenestenumre kan jeg ikke slå op. Listen røg til København ved politireformen i 2007. Jeg græd i en uge.', 'gerda'],
    [GERDA, 'Men hvorfor gemmer man den sammen med kosterprotokollen? Kom hen til min regnemaskine med den, så kigger vi.', 'gerda'],
  ]);
}

// ---------- LEVEL 8: the ledger ----------
// [date, text, in, out, balance]. Every page adds up by itself. The mistake is BETWEEN two pages:
// page 15 ends on 1.276.250, but page 16 starts with 876.250.
export const LEDGER = [
  { p: 14, rows: [
    ['1/3', 'Overført fra side 13', null, null, 18500],
    ['9/3', 'Hittepung, Axeltorv', 1200, null, 19700],
    ['16/3', 'Hittepung udleveret til ejer', null, 1200, 18500],
    ['4/4', 'Bankrøveri, byttet fundet', 1250000, null, 1268500],
    ['20/4', 'Mulige falske sedler', 3000, null, 1271500],
    ['28/4', 'Sedler sendt til Nationalbanken', null, 3000, 1268500],
  ] },
  { p: 15, rows: [
    ['1/5', 'Overført fra side 14', null, null, 1268500],
    ['8/5', 'Kuvert fundet i bus', 4500, null, 1273000],
    ['15/5', 'Kuvert udleveret til ejer', null, 4500, 1268500],
    ['2/6', 'Tyvekoster, indbrud', 26250, null, 1294750],
    ['14/6', 'Udbetalt til forsikringen', null, 20000, 1274750],
    ['22/6', 'Kontant bøde', 1500, null, 1276250],
  ] },
  { p: 16, rows: [
    ['1/7', 'Overført fra side 15 <small>(optalt: 4471)</small>', null, null, 876250],
    ['4/7', 'Sparegris, tyvekoster', 750, null, 877000],
    ['11/7', 'Sparegris afhentet af ejer, 6 år', null, 750, 876250],
    ['24/7', 'Hælervarer, kontanter', 12000, null, 888250],
    ['2/8', 'Kontanter udleveret', null, 12000, 876250],
    ['31/8', 'Kontant bøde', 500, null, 876750],
  ] },
];
export const kr = (n) => (n == null ? '' : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'));
function ledger() {
  return game('Kosterprotokollen 2006', 'Alle penge, politiet passede på. <b>Ét sted passer tallene ikke. Bladr, og klik på linjen.</b>', '<div class="d8-book"></div><div class="d8-nav"><button class="btn small ghost prev">◀ Bladr</button><button class="btn small ghost next">Bladr ▶</button></div><div class="d8-form" hidden></div>', (box, { say, win }) => {
    const book = box.querySelector('.d8-book'), form = box.querySelector('.d8-form'); let p = 0, wrong = 0, hit = false;
    const draw = () => {
      const pg = LEDGER[p];
      book.innerHTML = `<div class="d8-pg">Side ${pg.p}</div><table><tr><th>Dato</th><th>Tekst</th><th>Ind</th><th>Ud</th><th>I kassen</th></tr>${pg.rows.map((r, i) => `<tr data-i="${i}" class="${hit && p === 2 && !i ? 'bad' : ''}"><td>${r[0]}</td><td>${r[1]}</td><td>${kr(r[2])}</td><td>${kr(r[3])}</td><td>${kr(r[4])}</td></tr>`).join('')}</table>`;
      box.querySelector('.prev').disabled = p === 0; box.querySelector('.next').disabled = p === 2;
      book.querySelectorAll('[data-i]').forEach((tr) => { tr.onclick = () => pick(+tr.dataset.i); });
    };
    const pick = (i) => {
      if (hit) return;
      if (p === 2 && i === 0) {
        hit = true; sfx('clue'); draw(); form.hidden = false;
        say('Side 15 slutter ikke med det tal, side 16 begynder med!');
        form.innerHTML = '<p>Hvor mange kroner er forsvundet mellem de to sider?</p><div class="d8-opts"><input class="d8-num wide" inputmode="numeric" maxlength="12" aria-label="Kroner"><button class="btn small">Regn ud</button></div>';
        const inp = form.querySelector('input'); let miss = 0;
        const go = () => {
          if (inp.value.replace(/\D/g, '') === '400000') { sfx('solved'); form.hidden = true; return win('<b>400.000 kroner.</b> Regnemaskinen spytter strimlen ud. Der bliver helt stille i kælderen.', 'Vis det til Gerda'); }
          sfx('wrong'); miss++; say(miss > 1 ? 'Regn det sådan her: 1.276.250 − 876.250.' : 'Ikke helt. Træk det første tal på side 16 fra det sidste tal på side 15.');
        };
        form.querySelector('button').onclick = go; inp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } }; inp.focus({ preventScroll: true });
        return;
      }
      const r = LEDGER[p].rows[i]; wrong++; sfx('wrong');
      const why = i ? `${kr(LEDGER[p].rows[i - 1][4])} ${r[2] != null ? `+ ${kr(r[2])}` : `− ${kr(r[3])}`} = ${kr(r[4])}. Det passer.` : `Side ${LEDGER[p].p - 1} slutter også med ${kr(r[4])}. Det passer.`;
      say(why + (wrong >= 3 ? ' <b>Tip:</b> Hver side passer for sig selv. Men passer siderne til hinanden?' : ''));
    };
    box.querySelector('.prev').onclick = () => { if (p) { p--; draw(); } };
    box.querySelector('.next').onclick = () => { if (p < 2) { p++; draw(); } };
    draw();
  });
}

export async function level() {
  if (!await ledger()) return false;
  ui.hold(null);
  return true;
}

export const CLUE = {
  day: 8,
  title: 'Arkivet i Næstved',
  text: 'Lottes sag 0718/2006 er slettet og fjernet. Men et karbonpapir har gemt ordren fra 19/7-2006: Eftersøgningen stoppes, og området nord for landevejen må ikke gennemsøges. Navnet er politikommissær P. Rask, underskrevet "e.f." med tjenestenummer 4471. Samme nummer står i kosterprotokollen, hvor 400.000 kr. fra et bankrøveri forsvandt omkring 1. juli 2006.',
};

export async function afterSolve() {
  await ui.talk([
    [GERDA, '400.000 kroner. Fra politiets eget pengeskab. Og nummer 4471 har talt op. Det er jo det samme nummer som på ordren!', 'gerda'],
    [GERDA, 'Jeg har siddet oven på det her i tyve år. Og jeg troede, det værste hernede var fugten.', 'gerda'],
    [null, '📱 Din telefon ringer. Kasper.'],
    [KASPER, `${N()}! Jeg har kørt nummerpladen fra Nørrebro mod alle mænd i Majas liv. Emil, Torben, kolleger, kilder. Alle sammen.`, 'kasper'],
    [KASPER, 'Nul. Ingen af dem har en grå Volvo med den plade. Så enten leder vi efter en fremmed, eller også står bilen i en andens navn.', 'kasper'],
    [null, 'Men Maja satte sig selv ind i den bil. Hun smilede.'],
    [null, 'Der er én, der var med i 2006. Du ringer til Henrik Bach.'],
    [HENRIK, 'Fandt du ordren? … Det havde jeg ikke regnet med. Det skal du have ros for.', 'henrik'],
    [HENRIK, 'Jeg ledede efterforskningen, men ordren kom oppefra. Jeg var imod.', 'henrik'],
    [HENRIK, 'Rask? Han var min chef. Jeg vil ikke hænge en gammel mand ud. Der kan være en forklaring.', 'henrik'],
  ]);
  setFlag('d8_henrik');
}

export async function afterBag() {
  await ui.talk([
    [null, 'Gerda følger dig hele vejen op til døren. Hun har pakket brunkager ind i en kopi af reglementet.'],
    [null, 'En ordre om ikke at lede nord for landevejen. På Majas kort var der en tyk rød ring om noget dér: den gamle lade.'],
    [null, `I morgen tager du til Sandby. ${D()} får den sidste brunkage.`],
  ]);
}
