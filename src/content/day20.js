// DAY 20 · Snejbjerg · "Ansigtet" (Act IV)
// Lotte opened the door last night. Tonight she tells it all – in her kitchen on Engvej 3, with Hassan in a civil car
// at the end of the road. She plays as herself and her dog again (day 9's controls: Q switch, F snusesyn, R whistle).
//   outside   back in Snejbjerg (d20_ankomst), an sms from Henrik (d20_hsms) – never pointed at
//   engvej    Hassan in the car (side mission: coffee), the shed (firewood), the hen run (Agnete is missing)
//   lotte     Engvej 3 inside (d20_inde)
//             → PUZZLE 1 · "To nætter i juli": put her memories of 8 July and 15–16 July 2006 in order (d20_naetter)
//             → show her the money band from the barn (Tag frem [T] → E on Lotte): it was money (d20_baand)
//             → PUZZLE 2 · the identikit (fantomtegning) on Kasper's program: seven features from her words (d20_fantom)
//             → PUZZLE 3 · twenty years later: what changes in a face, and what never does (d20_aeldet)
//             → she knows the face. Henrik Bach (d20_genkendt). Krogh on the phone in the hall (d20_krogh1)
//             → PUZZLE 4 · a fair line-up: five photos from Næstved Politi 2006 that fit her description (d20_lineup)
//             → Lotte points: "Nummer fire." (d20_pegede) · Rask: never seen him (d20_rask)
//             → Maja's last sms on Lotte's old Nokia, 23:51: "Min kilde fra politiet henter mig nu." (d20_sms)
//             → Krogh: tomorrow Glostrup (d20_end) → solved
// Side missions (4): Agnete the hen (the dog finds her in the hedge and leads her home) · firewood for the kakkelovn ·
//   coffee for Hassan · Lotte's scarf for Nova (the dog carries it to the stable). Three of them → Lotte's knitted hat (strikhue).
// Rules: "Who told Henrik?" is not asked. Kirke Hyllinge is not named (that's day 21/23).
import { ui } from '../ui.js';
import { state, save, flag, setFlag, currentDay } from '../state.js';
import { sfx } from '../audio.js';
import { applyPlayerLook, refreshPlayer, personDataURL, PEOPLE } from '../art.js';
import { face, HENRIK_2006, HENRIK_NOW, LINEUP_POOL, HENRIK_PHOTO } from './faces.js';
import * as d9 from './day9.js';
import * as d19 from './day19.js';

const T = 16;
const N = () => state.name || 'kriminalassistent';
const D = () => state.dog?.name || 'Hunden';
const DOG = () => `${D()} 🐾`;
const LOTTE = 'Lotte', HASSAN = 'Hassan', BOSS = 'Birgitte Krogh', HB = 'Henrik Bach', KIRSTEN = 'Kirsten (rideskolen)', JYTTE = 'Jytte (Brugsen)', STINE = 'Stine', KASPER = 'Kasper (IT)';
const solved = () => !!state.solved[20];
const f = (k) => solved() || flag(`d20_${k}`);
const sq = (k) => flag(`d20_${k}`);
const set = (k) => setFlag(`d20_${k}`);
const today = () => currentDay() === 20 && !solved();
const sayT = (...a) => ui.say(...a).then(() => true);
const px = (t) => t * T + 8;
const pick = (l) => l[Math.floor(Math.random() * l.length)];

const MAIN = ['ankomst', 'hsms', 'engvej', 'inde', 'naetter', 'baand', 'fantom', 'aeldet', 'genkendt', 'krogh1', 'lineup', 'pegede', 'rask', 'sms', 'end'];
const SIDE_FLAGS = ['hen_ask', 'sm_hen', 'hen', 'wood_ask', 'woodgot', 'wood', 'kaffe_ask', 'kaffegot', 'kaffe', 'nova_ask', 'scarfgot', 'nova', 'hue', 'hassan', 'hjelm', 'kirsten', 'jytte'];
export const ALL_FLAGS = [...MAIN, ...SIDE_FLAGS].map((k) => `d20_${k}`);
const SIDE = ['hen', 'wood', 'kaffe', 'nova'];
const sideDone = () => SIDE.filter((k) => sq(k)).length;

export const music = 'snejbjerg';
export const NPCS = {
  brugsen: [{ id: 'jytte', name: JYTTE, x: 12, y: 2, dir: 'down' }],
  stald: [{ id: 'kirsten', name: KIRSTEN, x: 17, y: 8, dir: 'left' }, { id: 'stine', name: STINE, x: 2, y: 6, dir: 'down' }],
  lotte: [{ key: 'lene', id: 'lotte', name: LOTTE, x: 6, y: 5, dir: 'left' }],
};

let A = null, SC = null, B = {}, START = null;
function whenFree(scene, delay, fn) {
  if (!scene) return;
  scene.time.delayedCall(delay, function tryIt() {
    if (SC !== scene) return;
    if (ui.busy) { scene.time.delayedCall(400, tryIt); return; }
    fn();
  });
}

// ================= the line at the top =================
export function hudText() {
  if (!today()) return null;
  let s;
  if (!f('inde')) s = A === 'engvej' ? 'Engvej 3: bank på døren (E)' : 'Engvej 3 – gå østpå, forbi folden';
  else if (!f('naetter')) s = A === 'lotte' ? 'Læg Lottes minder i rækkefølge (E ved køkkenbordet)' : 'Lotte venter i køkkenet';
  else if (!f('baand')) s = 'Vis Lotte noget fra laden: tag det frem fra tavlen [T], og tryk E på hende';
  else if (!f('fantom')) s = 'Byg hans ansigt i Kaspers program (computeren på køkkenbordet)';
  else if (!f('aeldet')) s = 'Tyve år senere: gør ansigtet ældre (computeren)';
  else if (!f('lineup')) s = 'Byg en fotokonfrontation: fem billeder, der ligner (computeren)';
  else s = 'Bliv hos Lotte';
  const side = sideDone() < 4 && f('inde') ? ` · sidemissioner ${sideDone()}/4` : '';
  return `<span class="tag">Dag 20</span> · Ansigtet &nbsp;<span class="hud-where">➜ ${s}${side}</span>`;
}
export function areaName(area) { return area === 'lotte' ? 'Engvej 3 · Lottes køkken' : null; }

// ================= arriving =================
export function onEnter(area, scene) {
  A = area; SC = scene;
  if (today()) d9.onEnter(`s20_${area}`, scene, () => setup(area, scene));
  else B = {};
  if (area === 'outside' && today() && !f('ankomst')) whenFree(scene, 1400, arrive);
  if (area === 'engvej' && today() && !f('engvej')) whenFree(scene, 900, async () => {
    set('engvej');
    await ui.talk([
      [null, 'Engvej igen. Lyset brænder i køkkenet på nummer 3 i aften – ikke bare et stearinlys. Og der er gået sne fra trappen.'],
      [null, 'Ved indkørslen til Engvej holder en mørk bil med motoren slukket. En hånd løfter sig bag forruden. Hassan.'],
    ]);
  });
  if (area === 'lotte' && today()) {
    if (!f('inde')) whenFree(scene, 700, inside);
    else if (sideDone() >= 3 && !sq('hue')) whenFree(scene, 900, giveHue);
  }
}

async function arrive() {
  set('ankomst');
  await ui.talk([
    [null, 'Lokaltoget fra Herning. Det samme trinbræt, det samme juletræ. Men i aften ved du, hvem der venter for enden af Engvej.'],
    [N(), `Hun sagde "i morgen", ${D()}. Nu er det i morgen.`],
  ]);
  set('hsms'); sfx('beep');
  await ui.talk([
    [null, '📱 En sms fra Henrik Bach:'],
    [HB, '"Er du stadig i Jylland? Jeg sidder ved fjorden og ser isen lægge sig. Det er så stille herude, at man kan høre sine egne tanker. Pas på dig selv. – H."', 'henrik'],
    [null, 'Du lader telefonen glide ned i lommen.'],
  ]);
  ui.toast('Engvej 3: gå østpå ad gaden, forbi folden.', 5000);
}

// ================= Engvej: the door, Hassan, the shed and the hens =================
function setup(area, scene) {
  const { obj, img } = d9.duo, S = d9.duo.S;
  texs(scene);
  B = { carry: sq('scarfgot') && !sq('nova') ? 'scarf' : null };
  B.mouth = scene.add.image(0, 0, 'd20_scarf').setDepth(40).setVisible(false);
  const zOnly = (ids) => { for (const it of scene.interactables) if (ids.includes(it.id)) { it.who = 'z'; S.objs.push(it); } };

  if (area === 'engvej') {
    zOnly(['sj_ldoor', 'sj_lwin', 'sj_lmail', 'sj_lhedge']);
    // the shed (firewood) – the red one snejart.js draws in the corner – and the hen run by the bike
    for (const x of [18, 19]) d9.duo.solid(x, 8, true);
    obj('d20_shed', 18, 8, 'Skuret', { who: 'z' }); obj('d20_shed', 19, 8, 'Skuret', { who: 'z' });
    img('d20_run', 19 * T, 6 * T, 10 + (5 * T) / 1000).setOrigin(0.5, 1);
    B.hens = [[18.3, 5.2], [19.4, 5.5], [20.1, 5.0]].map(([x, y], i) => { const h = img('d20_hen', x * T, y * T, 10 + (y * T) / 1000); h.home = { x: x * T, y: y * T }; h.i = i; return h; });
    obj('d20_hens', 19, 5, 'Hønsegården');
    // Agnete, hiding in the hedge west of the gate (only the dog fits in there)
    if (!sq('hen')) {
      B.ag = img('d20_hen', px(4), px(4) + 2, 10 + px(4) / 1000 + 0.01).setTint(0xd8c8a8);
      S.gaps.add('4,4');
      B.agIt = obj('d20_ag', 4, 4, 'Noget, der klukker', { who: 'dog', when: () => sq('sm_hen') && !B.agFollow });
    } else img('d20_hen', 19 * T, 5.7 * T, 10 + 5.7 * T / 1000).setTint(0xd8c8a8);
    // Hassan's car (civil), parked where Engvej comes in from the village
    img('d20_car', 3 * T, 8 * T + 10, 10 + (8 * T + 10) / 1000);
    for (const x of [2, 3]) d9.duo.solid(x, 8, true);
    obj('d20_hassan', 2, 8, 'Hassans bil', { who: 'z' }); obj('d20_hassan', 3, 8, 'Hassans bil', { who: 'z' });
    scene.addGlow(2 * T, 8 * T + 6, 0.5, 0.25, 0xfff0c0);
  }
  if (area === 'lotte') zOnly(['lo_table', 'lo_stove', 'lo_shelf', 'lo_kitchen', 'lo_fridge', 'lo_window', 'lo_sofa', 'lo_plant', 'lo_rug']);
  if (area === 'outside') zOnly(['sj_church', 'sj_church_side', 'sj_house', 'sj_shopwin', 'sj_stablewin', 'sj_bin', 'sj_mail', 'sj_bench', 'sj_sign']);
  if (area === 'brugsen') zOnly(['sj_notice', 'sj_shelf', 'sj_shelf2', 'sj_shelf3', 'sj_shelf4', 'sj_counter', 'sj_coffee', 'sj_tree', 'sj_freezer', 'sj_plant']);
  if (area === 'stald') zOnly(['sj_board', 'sj_desk', 'sj_tackdoor', 'sj_racks', 'sj_window']);

  S.ribbons = () => {
    const r = [];
    if (A === 'engvej' && sq('sm_hen') && !sq('hen') && !B.agFollow) r.push({ col: 0xffd27a, pts: [[19, 5.4], [17, 5.8], [14, 5.6], [11.5, 5.6], [9, 5.4], [6, 5.2], [4.5, 4.8], [4, 4]] });
    if (A === 'stald' && B.carry === 'scarf') r.push({ col: 0x9ad18a, pts: [[5, 9], [8, 8], [10.5, 6], [10.5, 5]], noend: false });
    return r;
  };
  S.tick = () => {
    const d = S.d; if (!d) return;
    if (B.carry) B.mouth.setPosition(d.x + (d.dir === 'left' ? -5 : 5), d.y + 2).setDepth(d.depth + 0.001).setVisible(d.visible);
    else B.mouth.setVisible(false);
    if (A === 'engvej') { henTick(S); hensPeck(S); }
  };
}

function hensPeck(S) {
  const t = S.scene.time.now;
  for (const h of B.hens || []) {
    if (!h.next || t > h.next) {
      h.next = t + 1200 + Math.random() * 2200;
      const nx = h.home.x + (Math.random() - 0.5) * 16, ny = h.home.y + (Math.random() - 0.5) * 8;
      h.setFlipX(nx < h.x);
      S.scene.tweens.add({ targets: h, x: nx, y: ny, duration: 500, ease: 'Sine.inOut' });
      if (Math.random() < 0.3) sfx('cluck');
    }
  }
}
function henTick(S) {
  const a = B.ag; if (!a || sq('hen')) return;
  const d = S.d;
  if (B.agFollow && d) {
    const dist = Math.hypot(d.x - a.x, d.y - a.y);
    if (dist > 14) { a.x += (d.x - a.x) * 0.06; a.y += (d.y - a.y) * 0.06; a.setFlipX(d.x < a.x); }
    a.setDepth(10 + a.y / 1000);
    if (Math.hypot(a.x - px(19), a.y - px(5)) < 18) henHome();
  }
  if (B.agIt) { B.agIt.x = a.x; B.agIt.y = a.y; }
}
async function henHome() {
  if (sq('hen')) return;
  set('hen'); B.agFollow = false; sfx('cluck');
  SC.tweens.add({ targets: B.ag, x: 19 * T, y: 5.7 * T, duration: 700 });
  await ui.talk([
    [null, 'Agnete spankulerer ind i hønsegården, som om hun bare har været ude at handle. De to andre høns kagler ad hende.'],
    [N(), `Hun gemte sig for ræven, ${D()}. Og du fandt hende. Det er vist din aften.`],
  ]);
  sideToast('Agnete er tilbage i hønsegården.');
}

function texs(scene) {
  const make = (key, w, h, list) => { if (scene.textures.exists(key)) return; const t = scene.textures.createCanvas(key, w, h), g = t.getContext(); for (const [x, y, ww, hh, c] of list) { g.fillStyle = c; g.fillRect(x, y, ww, hh); } t.refresh(); };
  make('d20_shed', 32, 34, [[0, 4, 32, 6, '#eef3fa'], [2, 8, 28, 3, '#5a2a24'], [2, 11, 28, 22, '#8a3a2e'], [2, 11, 28, 1, '#a84a3a'], [12, 16, 9, 17, '#5a2a24'], [13, 17, 7, 16, '#6e342a'], [18, 24, 1, 2, '#c9cdd3'], [4, 15, 6, 5, '#1f2a3a'], [5, 16, 4, 3, '#3a4a5a'], [23, 26, 7, 6, '#8a6544'], [23, 26, 7, 1, '#a98058'], [24, 28, 2, 2, '#6a4a33'], [27, 28, 2, 2, '#6a4a33'], [0, 33, 32, 1, '#00000044']]);
  make('d20_run', 46, 22, [[0, 4, 46, 1, '#c9cdd3'], [0, 12, 46, 1, '#c9cdd3'], ...Array.from({ length: 8 }, (_, i) => [i * 6.4, 2, 1, 20, '#7d5a3e']), [0, 20, 46, 2, '#00000033'], [36, 6, 8, 8, '#8a3a2e'], [36, 5, 8, 2, '#eef3fa'], [39, 10, 3, 4, '#2c1d15']]);
  make('d20_hen', 9, 8, [[1, 3, 6, 4, '#a8562a'], [5, 1, 3, 3, '#a8562a'], [6, 0, 1, 1, '#c4232b'], [8, 2, 1, 1, '#f2c76b'], [7, 2, 1, 1, '#16171c'], [0, 2, 2, 3, '#6a3a1e'], [3, 7, 1, 1, '#f2c76b'], [5, 7, 1, 1, '#f2c76b']]);
  make('d20_car', 34, 18, [[2, 16, 30, 2, '#00000044'], [1, 7, 32, 8, '#2a2f3a'], [6, 2, 20, 6, '#2a2f3a'], [8, 3, 7, 4, '#5a7a9a'], [17, 3, 7, 4, '#5a7a9a'], [9, 4, 3, 3, '#e9c09b'], [5, 14, 6, 4, '#16171c'], [23, 14, 6, 4, '#16171c'], [31, 9, 2, 2, '#c43a2a'], [1, 9, 2, 2, '#f4f1ea'], [6, 1, 20, 1, '#eef3fa']]);
  make('d20_scarf', 10, 6, [[0, 1, 10, 3, '#3f6b45'], [2, 1, 1, 3, '#e9e3d0'], [6, 1, 1, 3, '#e9e3d0'], [7, 3, 2, 3, '#3f6b45'], [7, 5, 2, 1, '#e9e3d0']]);
  make('d20_logs', 10, 7, [[0, 1, 10, 3, '#8a6544'], [0, 4, 10, 3, '#a98058'], [0, 1, 2, 3, '#e3c896'], [0, 4, 2, 3, '#c9a878']]);
}

// ================= interaction =================
export async function interact(id, ctx) {
  START = ctx.startLevel;
  const dog = d9.duo.isDog?.() && d9.duo.S?.scene === ctx.scene;
  if (id === 'd9_zille') return d9.interact(id, ctx);
  if (await side(id, dog, ctx)) return true;
  if (dog) return dogLine(id, ctx);
  switch (id) {
    case 'sj_ldoor': return frontDoor(ctx);
    case 'lotte': return lotte(ctx);
    case 'lo_table': return table(ctx);
    case 'lo_stove': return sayT(null, f('wood') ? 'Kakkelovnen knitrer. Varmen breder sig ud i køkkenet, og Lotte har taget sokkerne af.' : 'En gammel kakkelovn med hvide og grønne kakler og en messinglåge. Der er kun gløder tilbage.');
    case 'lo_shelf': return sayT(null, 'Rosetter fra tyve år med heste: blå, røde, grønne. "Snejbjerg Rideskole · 1. plads · Lene & Nova". Ingen af dem har et efternavn. Ingen af dem er fra før 2007.');
    case 'lo_kitchen': return kitchen();
    case 'jytte': return jytte();
    case 'kirsten': return kirsten();
    case 'stine': return sayT(STINE, today() ? 'Er det rigtigt, at Lene ikke er syg? Kirsten siger, hun har "besøg". Hun siger det med sådan en stemme.' : 'Lene kom forbi stalden! Hun gav Nova et kram, der varede fem minutter. Jeg tog tid.', 'stine');
  }
  return d19.interact(id, ctx); // (the rest of Snejbjerg: day 19's lines)
}

async function dogLine(id, ctx) {
  const L = {
    lotte: 'Hun lugter af kaffe, hest og at have grædt. Jeg lægger hovedet på hendes knæ. Det hjælper. Det hjælper altid.',
    lo_stove: 'Varmt. Jeg kunne godt ligge her resten af livet. Eller i hvert fald til aftensmaden.',
    lo_basket: 'En kurv! Med et tæppe! Den lugter af en hund, der var her for længe siden. En god hund.',
    d20_hens: 'Høns. Tre. De ser på mig, som om jeg er ræven. Jeg er IKKE ræven.',
  };
  if (L[id]) return sayT(DOG(), L[id]);
  return d19.interact(id, ctx);
}

async function frontDoor(ctx) {
  if (!today() && !solved()) return d19.interact('sj_ldoor', ctx);
  if (!f('inde')) { sfx('knock'); await ui.say(null, 'Du banker på. Tre gange, ikke for hårdt. Kæden glider af med det samme. Hun har stået og ventet.'); }
  else sfx('door');
  ctx.scene.go({ place: 'snejbjerg', area: 'lotte', at: 'door' });
  return true;
}

// ================= inside: the first talk =================
async function inside() {
  set('inde');
  await ui.talk([
    [null, 'Køkkenet. Kakkelovnen, rosetterne, to kaffekopper, der ikke passer sammen. Lotte har dækket bord til to – og stillet en skål vand frem til hunden.'],
    [null, 'Midt på bordet står en gammel skoæske med et rødt bånd om.'],
    [LOTTE, 'Du kom. Jeg troede ikke … Nej. Jeg troede faktisk godt, du ville komme. Det er det, der er det mærkelige.', 'lene'],
    [LOTTE, 'Jeg har ikke sovet. Jeg har siddet her og prøvet at huske det hele i den rigtige rækkefølge. Det kan jeg ikke. Det er billeder. Små stykker.', 'lene'],
    [LOTTE, 'I tyve år har jeg prøvet at glemme. Nu skal jeg huske. Det er sværere, end man skulle tro.', 'lene'],
    [N(), 'Så gør vi det sammen. Jeg har din dagbog og Majas optagelse. Du har resten.'],
    [null, 'Lotte løfter låget af skoæsken: en togbillet, en avisside, en tørret kornblomst og en lille nøgle i fem stykker pap.'],
  ]);
  set('hen_ask');
  await ui.talk([
    [LOTTE, 'Og … undskyld, det er så dumt. Agnete er væk. Min høne. Ræven var her i nat, og nu er der kun to i hønsegården.', 'lene'],
    [LOTTE, 'Hun gemmer sig, når hun er bange. Ligesom en anden, jeg kender.', 'lene'],
  ]);
  ui.toast(`Læg Lottes minder i rækkefølge: E ved køkkenbordet. <span style="color:#c9c3b2">Sidemission: Agnete – lad ${D()} snuse ved hønsegården i haven.</span>`, 7500);
}

// ================= talking to Lotte =================
async function lotte(ctx) {
  const say = (t) => ui.say(LOTTE, t, 'lene');
  if (!today()) return sayT(LOTTE, solved() ? pick(['Hassan siger, jeg skal pakke en taske. Jeg har pakket en taske i tyve år. Den står ved døren.', `Han var så venlig i telefonen, sagde du. Det var han også i 2006. Lige indtil han ikke var. Pas på dig selv, ${N()}.`, `Kom tilbage med Maja. Og med ${D()}.`]) : 'Hej.', 'lene');
  if (sq('nova_ask') && !sq('scarfgot')) return giveScarf();
  if (!f('naetter')) return say('Kassen er på bordet. Læg det i rækkefølge med mig – jeg kan ikke selv.').then(() => true);
  if (!f('baand')) return say('Tasken. Jeg har aldrig vidst, om det var penge. Det var mørkt. Har du noget fra laden, du kan vise mig?').then(() => { ui.toast('Tag noget frem fra tavlen [T] – og tryk E på Lotte.', 5000); return true; });
  if (!f('fantom')) return say('Hans ansigt … Jeg kan se det, når jeg lukker øjnene. Men jeg kan ikke tegne. Har du det program?').then(() => true);
  if (!f('aeldet')) return say('Det er ham. Sådan så han ud. Men han ser ikke sådan ud mere, vel? Tyve år …').then(() => true);
  if (!f('lineup')) return say('Du er bleg. Hvad er der? … Nej, sig det ikke. Vis mig billederne. Jeg vil vide det selv.').then(() => true);
  if (sq('wood_ask') && !sq('wood')) return say('Brændet er i det røde skur nede i hjørnet af haven. Bare tag en favnfuld.').then(() => true);
  return say('Jeg har det bedre end i går. Mærkeligt nok.').then(() => true);
}

export async function useEvidence(key, target) {
  if (target !== 'lotte' || !today()) return false;
  if (!f('naetter')) { await ui.say(LOTTE, 'Vent. Ét ad gangen. Lad os starte med den 8. juli.', 'lene'); return true; }
  if (key === 'band' && !f('baand')) {
    sfx('paper');
    await ui.talk([
      [null, 'Du lægger pengebåndet på bordet. Papiret er gulnet, de blå striber er falmet.'],
      [null, 'Lotte rører det ikke. Hun stirrer på det.'],
      [LOTTE, 'Det … det var sådan et. Om hvert bundt. Hvidt med blå striber. Han tog dem op af tasken og talte dem i lyset fra bilen. Bundt efter bundt.', 'lene'],
      [LOTTE, 'Jeg har altid sagt til mig selv, at det måske var noget andet. Papirer. Narko. Hvad som helst. Det var penge.', 'lene'],
      [N(), 'Fire hundrede tusind kroner. Stjålet fra politiets eget pengeskab i Næstved i juli 2006. Det her lå i hullet under laden.'],
      [LOTTE, 'Politiets egne penge. Og en politimand, der gravede dem ned. Så var det derfor, ingen ledte ved laden.', 'lene'],
    ]);
    set('baand'); sfx('clue');
    await ui.talk([
      [LOTTE, 'Så er der kun én ting tilbage, ikke? Hans ansigt.', 'lene'],
      [N(), 'Kasper har lagt et program på min computer. En fantomtegning. Du fortæller – jeg bygger.'],
    ]);
    if (!sq('wood_ask')) {
      set('wood_ask');
      await ui.say(LOTTE, 'Men først … kakkelovnen er ved at gå ud. Jeg kan ikke tænke, når jeg fryser. Brændet er i det røde skur nede i hjørnet af haven.', 'lene');
      ui.toast('Computeren står på køkkenbordet. <span style="color:#c9c3b2">Sidemission: brænde fra skuret til kakkelovnen.</span>', 6000);
    }
    return true;
  }
  if (key === 'helmet' && !sq('hjelm')) {
    set('hjelm'); sfx('heart');
    await ui.talk([
      [null, 'Du lægger den røde cykelhjelm på bordet.'],
      [LOTTE, '… Min hjelm. Torben købte den til mig. Han sagde, jeg lignede en tomat. Jeg hadede den.', 'lene'],
      [LOTTE, 'Den faldt af, da han rev mig af cyklen. Jeg havde ikke tid til at samle den op.', 'lene'],
      [null, 'Hun lægger hånden på hjelmen. Lidt for længe.'],
    ]);
    return true;
  }
  if (key === 'diary') { await ui.say(LOTTE, 'Min dagbog. Jeg skrev den, så ingen kunne læse den. Og nu sidder du her, fordi nogen kunne. Det er godt. Det er rigtig godt.', 'lene'); return true; }
  if (key === 'optag') { await ui.say(LOTTE, 'Jeg kan ikke høre den. Ikke i aften. Jeg ved godt, hvad jeg sagde.', 'lene'); return true; }
  await ui.say(LOTTE, 'Lotte kigger på det og ryster på hovedet. "Det siger mig ingenting."', 'lene');
  return true;
}

// ================= the kitchen table: the shoebox and Kasper's program =================
async function table(ctx) {
  if (!today()) return sayT(null, solved() ? 'Køkkenbordet. Skoæsken er lukket igen, med det røde bånd om. Computeren er klappet sammen.' : 'Et køkkenbord med en voksdug med små heste på.');
  if (!f('naetter')) return nights();
  if (!f('baand')) return sayT(N(), 'Pengene. Hun skal se noget fra laden. Pengebåndet ligger på min tavle [T].');
  if (!f('fantom')) return identikit();
  if (!f('aeldet')) return ageing(ctx);
  if (!f('krogh1')) return recognise(ctx);
  if (!f('lineup')) return lineup(ctx);
  if (!f('end')) return afterLineup(ctx);
  return sayT(null, 'Computeren. Seks billeder på skærmen. Ét af dem har en rød ring om.');
}

// ================= PUZZLE 1 · two nights in July =================
const CARDS = [
  { id: 'a1', n: 8, i: 0, t: 'Sent om aftenen hos Bella i stalden. Hun cykler hjem ad markvejen.' },
  { id: 'a2', n: 8, i: 1, t: 'En bil uden lys holder ved den gamle lade nord for landevejen.' },
  { id: 'a3', n: 8, i: 2, t: 'En mand i politiuniform graver et hul og sænker en sort sportstaske ned i det.' },
  { id: 'a4', n: 8, i: 3, t: 'Hjemme på værelset skriver hun det hele ned – i sin egen kode.' },
  { id: 'b1', n: 15, i: 0, t: 'Strandfesten på Sandby Strand. Hun går ved ét-tiden med den røde hjelm på.' },
  { id: 'b2', n: 15, i: 1, t: 'Hun cykler omvejen forbi laden. Hun vil se, hvad der er i tasken.' },
  { id: 'b3', n: 15, i: 2, t: 'Han er der igen og graver tasken op. Bundter af sedler i lyset fra bilen.' },
  { id: 'b4', n: 15, i: 3, t: 'Han river hende af cyklen: "Jeg ved, hvor din mor bor." Hun løber hjem efter sparepengene.' },
];
const SHUF = ['b3', 'a2', 'b1', 'a4', 'b4', 'a1', 'b2', 'a3'];
function nights() {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>To nætter i juli 2006</h2>
      <div class="sub">Lottes minder ligger på bordet som små stykker. Klik på et minde og så på en plads. Hvilken nat hører det til – og i hvilken rækkefølge?</div>
      <div class="d20-nights">
        <div class="d20-pool"></div>
        <div class="d20-cols">
          <div class="d20-col"><h3>Lørdag 8. juli</h3><div class="d20-slots" data-n="8"></div></div>
          <div class="d20-col"><h3>Lørdag 15. – søndag 16. juli</h3><div class="d20-slots" data-n="15"></div></div>
        </div>
        <div class="d20-src">
          <b>Det, du har med:</b>
          <p>📔 <i>Dagbogen, 8/7:</i> "En mand i uniform gravede et hul ved laden og lagde en taske ned i det."</p>
          <p>📅 <i>Kalenderen på værelset, lør 8/7:</i> "ride sent m. Bella".</p>
          <p>📔 <i>Dagbogen, 14/7:</i> "I morgen efter festen cykler jeg forbi laden og ser efter."</p>
          <p>🎙️ <i>Optagelsen:</i> "Han var der igen – og nu gravede han det op … Jeg cyklede hjem, tog mine sparepenge og det første tog."</p>
          <p>🎫 <i>Fra skoæsken:</i> DSB-billet, Næstved → København H, søn 16/7-2006 kl. 05:12.</p>
        </div>
      </div>
      <div class="cf-feedback d20-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button><button class="btn ok">Fortæl det højt</button></div>`, 'd18-modal d18-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    const slots = { 8: [null, null, null, null], 15: [null, null, null, null] };
    let sel = null, tries = 0, bad = new Set();
    const placed = (id) => slots[8].includes(id) || slots[15].includes(id);
    const card = (id) => CARDS.find((c) => c.id === id);
    const draw = () => {
      $('.d20-pool').innerHTML = SHUF.filter((id) => !placed(id)).map((id) => `<button class="d20-card${sel === id ? ' sel' : ''}" data-c="${id}">${card(id).t}</button>`).join('') || '<div class="d20-empty">Alle minder ligger på deres plads.</div>';
      for (const n of [8, 15]) box.querySelector(`.d20-slots[data-n="${n}"]`).innerHTML = slots[n].map((id, i) => `<button class="d20-slot${id ? ' full' : ''}${bad.has(`${n}:${i}`) ? ' bad' : ''}" data-n="${n}" data-i="${i}"><i>${i + 1}</i>${id ? card(id).t : '–'}</button>`).join('');
      box.querySelectorAll('[data-c]').forEach((b) => b.onclick = () => { sel = sel === b.dataset.c ? null : b.dataset.c; sfx('click'); draw(); });
      box.querySelectorAll('.d20-slot').forEach((b) => b.onclick = () => {
        const n = +b.dataset.n, i = +b.dataset.i;
        if (!sel) { if (slots[n][i]) { sel = slots[n][i]; slots[n][i] = null; bad.delete(`${n}:${i}`); sfx('click'); draw(); } return; }
        for (const k of [8, 15]) slots[k] = slots[k].map((x) => (x === sel ? null : x));
        const old = slots[n][i]; slots[n][i] = sel; sel = old || null; bad.delete(`${n}:${i}`); sfx('tick'); draw();
      });
    };
    $('.ok').onclick = () => {
      if (slots[8].includes(null) || slots[15].includes(null)) { $('.d20-fb').textContent = 'Alle otte minder skal have en plads.'; sfx('wrong'); return; }
      const wrong = [];
      for (const n of [8, 15]) slots[n].forEach((id, i) => { const c = card(id); if (c.n !== n || c.i !== i) wrong.push(`${n}:${i}`); });
      if (!wrong.length) {
        sfx('solved');
        $('.d20-fb').innerHTML = '<b>Sådan skete det.</b> Lotte nikker langsomt ved hvert eneste minde. "Ja. Ja. Sådan var det."';
        const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
        return;
      }
      tries++; sfx('wrong');
      const mixed = slots[8].some((id) => card(id).n !== 8);
      if (tries >= 2) bad = new Set(wrong);
      $('.d20-fb').innerHTML = mixed ? 'Lotte ryster på hovedet: "Nej … tasken blev gravet NED den første nat. Op igen den anden."'
        : tries >= 2 ? `${wrong.length} minder ligger forkert (markeret med rødt).` : '"Ikke helt," siger Lotte. "Først skete det ene, så det andet … Læs dagbogen igen."';
      draw();
    };
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = async (ok) => {
      window.removeEventListener('keydown', key, true); m.close();
      if (ok && !f('naetter')) {
        set('naetter'); sfx('clue');
        await ui.talk([
          [LOTTE, 'Toget kl. 05:12. Jeg sad i den sidste vogn uden hjelm. Den lå tilbage i græsset ved laden.', 'lene'],
          [LOTTE, 'I Herning stod jeg af, fordi toget ikke kørte længere. Og så gik jeg, til jeg så en stald.', 'lene'],
          [null, 'Hun tørrer øjnene med ærmet.'],
          [LOTTE, 'Det, han gravede op … Jeg har aldrig været sikker på, hvad det var. Det var mørkt. Har du noget fra laden?', 'lene'],
        ]);
        ui.toast('Tag noget frem fra tavlen [T] – og vis Lotte det (E på hende).', 6000);
      }
      resolve(true);
    };
    $('.close').onclick = () => end(false);
    draw();
  });
}

// ================= PUZZLE 2 · the identikit =================
const FEATS = [
  { k: 'shape', name: 'Ansigtsform', q: 'Langt og smalt. Som en hest, der aldrig smiler.', opts: ['oval', 'long', 'round', 'square'], miss: 'Ansigtet var længere. Smallere. Ikke så … rundt og venligt.' },
  { k: 'hair', name: 'Hår', q: 'Kort, lyst-brunt. Pænt redt til siden med en skilning, som en konfirmand.', opts: ['crew', 'curly', 'side', 'back'], miss: 'Håret havde en skilning. Pænt redt. Som til en konfirmation.' },
  { k: 'brow', name: 'Øjenbryn', q: 'Tunge og helt lige. Som to streger slået med en lineal.', opts: ['arched', 'straight', 'thin', 'angled'], miss: 'Øjenbrynene var lige. Tunge. De bevægede sig ikke, når han talte.' },
  { k: 'eyes', name: 'Øjne', q: 'Lyse, næsten uden farve. Og tæt sammen. Det var det værste.', opts: ['wide', 'big', 'hooded', 'close'], miss: 'Øjnene sad tættere sammen. Meget tættere.' },
  { k: 'nose', name: 'Næse', q: 'Lang og lige, med et lille knæk øverst. Som om den har været brækket engang.', opts: ['short', 'broad', 'long', 'hook'], miss: 'Næsen var lang og lige. Med et lille knæk – ikke en krog.' },
  { k: 'mouth', name: 'Mund', q: 'Tynde læber. Han smilede med munden – aldrig med øjnene.', opts: ['full', 'smile', 'down', 'thin'], miss: 'Munden var tyndere. Næsten bare en streg.' },
  { k: 'mark', name: 'Kendetegn', q: 'Et lille hvidt ar gennem det ene øjenbryn. Hans venstre. Jeg så det i billygten.', opts: ['none', 'mole', 'chin', 'scar'], miss: 'Der var et ar. Gennem øjenbrynet. Ikke på kinden, ikke på hagen.' },
];
const KIT_BASE = { hairCol: '#a8885a', eyeCol: '#9fb4c4', skin: '#e6b892', top: '#5b6470', bg: '#e9e6dc' };
function identikit() {
  return new Promise((resolve) => {
    const cur = { shape: 'oval', hair: 'crew', brow: 'arched', eyes: 'wide', nose: 'short', mouth: 'full', mark: 'none' };
    let tab = 0, tries = 0;
    const m = ui.modal(`<h2>Fantomtegning · "FACES 4.2" (Kasper: "den er fra 2011, men den virker")</h2>
      <div class="sub">Lotte fortæller. Du bygger. Vælg det, der passer bedst til hendes ord – for hver af de syv dele. Tryk så "Vis Lotte".</div>
      <div class="d20-kit">
        <div class="d20-kitface"></div>
        <div class="d20-kitside">
          <div class="d20-tabs"></div>
          <div class="d20-quote"></div>
          <div class="d20-opts"></div>
        </div>
      </div>
      <div class="cf-feedback d20-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button><button class="btn ok">Vis Lotte</button></div>`, 'd18-modal d18-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    const draw = () => {
      $('.d20-kitface').innerHTML = face({ ...KIT_BASE, ...cur }, { w: 260 });
      $('.d20-tabs').innerHTML = FEATS.map((ft, i) => `<button class="d20-tab${i === tab ? ' on' : ''}" data-t="${i}">${ft.name}</button>`).join('');
      const ft = FEATS[tab];
      $('.d20-quote').innerHTML = `<b>Lotte om ${ft.name.toLowerCase()}:</b> "${ft.q}"`;
      $('.d20-opts').innerHTML = ft.opts.map((o, i) => `<button class="d20-opt${cur[ft.k] === o ? ' on' : ''}" data-o="${o}">${face({ ...KIT_BASE, ...cur, [ft.k]: o }, { w: 104 })}<i>${'ABCD'[i]}</i></button>`).join('');
      box.querySelectorAll('[data-t]').forEach((b) => b.onclick = () => { tab = +b.dataset.t; sfx('click'); draw(); });
      box.querySelectorAll('[data-o]').forEach((b) => b.onclick = () => { cur[ft.k] = b.dataset.o; sfx('tick'); if (tab < FEATS.length - 1) tab++; draw(); });
    };
    $('.ok').onclick = () => {
      const wrong = FEATS.filter((ft) => cur[ft.k] !== HENRIK_2006[ft.k]);
      if (!wrong.length) {
        sfx('solved');
        $('.d20-kitface').classList.add('done');
        $('.d20-fb').innerHTML = '<b>Lotte stivner.</b> Hun skubber stolen tilbage. "Det er ham. Sluk den. Nej – lad være. Det er ham. Sådan så han ud."';
        const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
        return;
      }
      tries++; sfx('wrong');
      const w = tries >= 3 ? wrong[0] : pick(wrong);
      $('.d20-fb').innerHTML = `<b>${7 - wrong.length} af 7 passer.</b> Lotte: "${w.miss}"`;
      if (tries >= 3) { tab = FEATS.indexOf(w); draw(); }
    };
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = async (ok) => {
      window.removeEventListener('keydown', key, true); m.close();
      if (ok && !f('fantom')) {
        set('fantom'); sfx('clue');
        await ui.talk([
          [null, 'Lotte har armene om sig selv. Hun kigger ikke på skærmen, men hun kigger heller ikke væk.'],
          [LOTTE, 'Han var så … ordentlig. Det er det, jeg aldrig har forstået. Han lignede en, man spørger om vej.', 'lene'],
          [N(), 'Det her er ham i 2006. Han er tyve år ældre nu. Programmet kan gøre ham ældre – hvis jeg ved, hvad der ændrer sig, og hvad der aldrig gør.'],
        ]);
      }
      resolve(true);
    };
    $('.close').onclick = () => end(false);
    draw();
  });
}

// ================= PUZZLE 3 · twenty years later =================
const TRAITS = [
  { k: 'hair', t: 'Hårfarven', ch: true, why: 'Håret bliver gråt. Det gør det for de fleste mellem 45 og 65.' },
  { k: 'line', t: 'Hårgrænsen ved panden', ch: true, why: 'Hårgrænsen kryber tilbage med årene.' },
  { k: 'wrinkle', t: 'Rynker ved øjne, pande og mund', ch: true, why: 'Huden bliver tyndere. Der kommer rynker.' },
  { k: 'jaw', t: 'Kinder og kæbe bliver blødere', ch: true, why: 'Kinder og kæbe hænger lidt mere med alderen.' },
  { k: 'eyes', t: 'Afstanden mellem øjnene', ch: false, why: 'Øjnene sidder i kraniet. Afstanden mellem dem ændrer sig ikke.' },
  { k: 'scar', t: 'Arret gennem øjenbrynet', ch: false, why: 'Et ar forsvinder ikke. Det kan blive blegere – men det er der.' },
  { k: 'iris', t: 'Øjnenes farve', ch: false, why: 'Øjenfarven er den samme hele livet.' },
  { k: 'bone', t: 'Ansigtets længde og form (knoglerne)', ch: false, why: 'Knoglerne vokser ikke efter 20-årsalderen. Et langt ansigt bliver ikke rundt.' },
];
function ageing() {
  return new Promise((resolve) => {
    const pickd = {}; let tries = 0;
    const m = ui.modal(`<h2>Tyve år senere · FACES 4.2 → "Ældning"</h2>
      <div class="sub">Programmet kan lægge tyve år på ansigtet. Men det skal have at vide, hvad der ændrer sig med alderen – og hvad der ALDRIG gør. Vælg for hver linje.</div>
      <div class="d20-age">
        <div class="d20-agefaces"><div><b>2006</b><div class="a"></div></div><div class="d20-arrow">→</div><div><b>2026</b><div class="b"></div></div></div>
        <div class="d20-traits"></div>
      </div>
      <div class="cf-feedback d20-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button><button class="btn ok">Læg tyve år på</button></div>`, 'd18-modal d18-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    const preview = () => {
      const o = { ...KIT_BASE, ...HENRIK_2006, ageLines: 0, ageHair: 0, ageJaw: 0 };
      if (pickd.hair === true) o.hairCol = '#b4b4ba';
      if (pickd.line === true) o.ageHair = 1;
      if (pickd.wrinkle === true) o.ageLines = 1;
      if (pickd.jaw === true) o.ageJaw = 1;
      if (pickd.eyes === true) o.eyes = 'wide';
      if (pickd.scar === true) o.mark = 'none';
      if (pickd.iris === true) o.eyeCol = '#5a3a2a';
      if (pickd.bone === true) o.shape = 'round';
      return o;
    };
    const draw = () => {
      $('.a').innerHTML = face({ ...KIT_BASE, ...HENRIK_2006 }, { w: 170 });
      $('.b').innerHTML = face(preview(), { w: 170 });
      $('.d20-traits').innerHTML = TRAITS.map((tr) => `<div class="d20-tr"><span>${tr.t}</span><button class="btn small ghost${pickd[tr.k] === true ? ' on' : ''}" data-k="${tr.k}" data-v="1">Ændrer sig</button><button class="btn small ghost${pickd[tr.k] === false ? ' on' : ''}" data-k="${tr.k}" data-v="0">Ændrer sig ikke</button></div>`).join('');
      box.querySelectorAll('[data-k]').forEach((b) => b.onclick = () => { pickd[b.dataset.k] = b.dataset.v === '1'; sfx('tick'); draw(); });
    };
    $('.ok').onclick = () => {
      if (TRAITS.some((tr) => pickd[tr.k] == null)) { $('.d20-fb').textContent = 'Vælg for alle otte linjer.'; sfx('wrong'); return; }
      const wrong = TRAITS.filter((tr) => pickd[tr.k] !== tr.ch);
      if (!wrong.length) {
        sfx('solved');
        $('.d20-fb').innerHTML = '<b>Programmet regner.</b> Håret bliver gråt, panden højere, huden blødere. Øjnene, arret og knoglerne bliver, hvor de er.';
        const row = $('.row'); row.innerHTML = '<button class="btn">Se ansigtet</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
        return;
      }
      tries++; sfx('wrong');
      $('.d20-fb').innerHTML = tries >= 2 ? `${wrong.length} forkert. Fx: <b>${wrong[0].t}</b> – ${wrong[0].why}` : `${wrong.length} af linjerne er forkerte. Kig på billedet til højre: ligner det stadig den samme mand?`;
    };
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = async (ok) => {
      window.removeEventListener('keydown', key, true); m.close();
      if (ok && !f('aeldet')) { set('aeldet'); await reveal(); await recognise(); }
      resolve(true);
    };
    $('.close').onclick = () => end(false);
    draw();
  });
}

// the face, twenty years later – and a face she knows
async function reveal() {
  await ui.message('FACES 4.2 · +20 år', `<div class="d20-reveal">${face({ ...KIT_BASE, ...HENRIK_NOW }, { w: 230 })}</div><p class="d20-cap">Fantomtegning efter Lottes beskrivelse · ældet til 2026</p>`, 'Kig på ham');
  sfx('heart');
  await ui.talk([
    [null, 'Gråt hår, redt til siden. Et langt, smalt ansigt. Lyse øjne, tæt sammen. Et lille hvidt ar gennem venstre øjenbryn.'],
    [null, 'Du har set det ansigt. Ikke på tavlen – i virkeligheden. Han har siddet over for dig. Han har sendt dig sms\'er hver eneste aften.'],
  ]);
  await ui.message('Kolde Spor · afsnit 12 · "Efterforskeren"', `<div class="d20-pair"><div>${face({ ...KIT_BASE, ...HENRIK_NOW }, { w: 210 })}<b>Fantomtegningen, ældet</b></div><div>${face({ ...HENRIK_NOW, top: '#4a4a40', bg: '#c9b48a' }, { w: 210 })}<b>Pressefoto fra Majas hjemmeside</b></div></div>
    <p class="d20-cap">"I dette afsnit møder vi manden, der ledte efterforskningen i 2006: pensioneret kriminalkommissær <b>Henrik Bach</b>."</p>`, '…');
  set('genkendt');
  await ui.talk([
    [N(), '…'],
    [N(), 'Henrik.'],
    [null, 'Det rykker i noget i brystet. "Start med kæresten." "Torben har gråt hår." "Ordren kom oppefra." Hver eneste besked. Hver eneste aften.'],
    [LOTTE, 'Hvad er der? Du er helt hvid i hovedet.', 'lene'],
    [N(), 'Ikke noget. Jeg … skal lige ringe. Bliv her. Rør ikke computeren.'],
  ]);
}

async function recognise(ctx) {
  // she steps out into the little hall and calls Krogh – quietly, so Lotte doesn't hear the name
  sfx('ring');
  await ui.talk([
    [null, 'Du går ud i den lille entré og lukker døren. Gennem ruden i hoveddøren kan du se Hassans bil for enden af vejen.'],
    [BOSS, 'Krogh.', 'birgitte'],
    [N(), 'Det er Henrik. Henrik Bach. Fantomtegningen – det er ham.'],
    [null, 'Lang stilhed i røret. Du kan høre Krogh trække vejret.'],
    [BOSS, 'Har du sagt navnet til hende? Har du vist hende et billede af ham?', 'birgitte'],
    [N(), 'Nej.'],
    [BOSS, 'Godt. Så gør vi det ordentligt. Hvis vi viser hende ét billede, smider enhver forsvarer i landet det ud: "Selvfølgelig pegede hun på ham. Det var jo den eneste."', 'birgitte'],
    [BOSS, 'En fotokonfrontation. Hans billede fra 2006 og fem andre mænd, der passer på hendes beskrivelse – så hun ikke kan gætte. Kasper sender dig personalefotos fra Næstved Politi 2006. Du vælger de fem.', 'birgitte'],
    [BOSS, `Og ${N()}: ingen må vide det her. Ikke Hassan, ikke kantinen, ikke nogen. Hvis Henrik får den mindste mistanke, ved vi ikke, hvad han gør med Maja.`, 'birgitte'],
    [N(), 'Han skrev til mig i aften. "Jeg sidder ved fjorden."'],
    [BOSS, 'Så lad ham sidde der. Svar ikke. Ikke endnu.', 'birgitte'],
  ]);
  set('krogh1'); sfx('hangup');
  sfx('beep');
  await ui.say(KASPER, '"Mappen ligger på din computer: \'Næstved Politi · personalefotos 2006\'. Jeg lægger hans billede ind selv. Du vælger fem andre. Ingen skæg, ingen kvinder, ingen teenagere, ok? Det skal være fair. – K"', 'kasper');
  ui.toast('Byg fotokonfrontationen på computeren (køkkenbordet).', 5000);
  return true;
}

// ================= PUZZLE 4 · a fair line-up =================
const ORDER = ['kim', 'soren', 'jens', 'HENRIK', 'lars', 'frank']; // the order Kasper shuffles them into (Henrik is no. 4)
function lineup() {
  return new Promise((resolve) => {
    const chosen = new Set(); let tries = 0;
    const m = ui.modal(`<h2>Fotokonfrontation · Næstved Politi · personalefotos 2006</h2>
      <div class="sub">Henriks billede fra 2006 kommer med. Vælg <b>fem</b> andre, der passer så godt på Lottes beskrivelse, at ingen af dem stikker ud. Ellers er konfrontationen værdiløs.</div>
      <div class="d20-desc"><b>Lottes beskrivelse:</b> mand · midt i fyrrerne · kort hår, redt til siden · glatbarberet · ingen briller</div>
      <div class="d20-lu">
        <div class="d20-sus">${face(HENRIK_PHOTO, { w: 120 })}<b>Mistænkt</b><small>(lægges ind af Kasper)</small></div>
        <div class="d20-pool2"></div>
      </div>
      <div class="cf-feedback d20-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button><button class="btn ok">Send til Kasper (0/5)</button></div>`, 'd18-modal d18-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    const draw = () => {
      $('.d20-pool2').innerHTML = LINEUP_POOL.map((p) => `<button class="d20-ph${chosen.has(p.id) ? ' on' : ''}" data-p="${p.id}">${face(p.o, { w: 96 })}<small>${p.name}</small></button>`).join('');
      box.querySelectorAll('[data-p]').forEach((b) => b.onclick = () => {
        const id = b.dataset.p;
        if (chosen.has(id)) chosen.delete(id); else if (chosen.size < 5) chosen.add(id); else { $('.d20-fb').textContent = 'Fem er nok. Klik på et valgt billede for at fjerne det.'; return; }
        sfx('click'); $('.ok').textContent = `Send til Kasper (${chosen.size}/5)`; draw();
      });
    };
    $('.ok').onclick = () => {
      if (chosen.size < 5) { $('.d20-fb').textContent = 'Vælg fem billeder.'; sfx('wrong'); return; }
      const bad = LINEUP_POOL.filter((p) => chosen.has(p.id) && !p.fits);
      if (!bad.length) {
        sfx('solved');
        $('.d20-fb').innerHTML = '<b>Seks mænd i fyrrerne med kort, sideskilt hår.</b> Kasper: "Fair. Selv jeg kan ikke se, hvem der er hvem. Jeg blander dem og sender dem."';
        const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
        return;
      }
      tries++; sfx('wrong');
      $('.d20-fb').innerHTML = `<b>${bad[0].name}:</b> ${bad[0].why}${bad.length > 1 ? ` <span style="color:var(--muted)">(og ${bad.length - 1} mere, der stikker ud)</span>` : ''}`;
    };
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = async (ok) => {
      window.removeEventListener('keydown', key, true); m.close();
      if (ok && !f('lineup')) { set('lineup'); await confront(); await afterLineup(); }
      resolve(true);
    };
    $('.close').onclick = () => end(false);
    draw();
  });
}

// Lotte looks at the six photos, one by one
function confront() {
  return new Promise((resolve) => {
    const photos = ORDER.map((id) => (id === 'HENRIK' ? HENRIK_PHOTO : LINEUP_POOL.find((p) => p.id === id).o));
    const m = ui.modal(`<h2>Seks billeder</h2>
      <div class="sub">"Kig på dem alle sammen. Manden er måske med – måske ikke. Du må gerne sige, at du ikke ved det."</div>
      <div class="d20-six">${photos.map((o, i) => `<div class="d20-six1" data-i="${i}">${face(o, { w: 130 })}<b>${i + 1}</b></div>`).join('')}</div>
      <div class="d20-say"></div>
      <div class="row"></div>`, 'd18-modal d18-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    const lines = ['Nej.', 'Nej …', 'Nej.', null];
    let i = 0;
    const step = () => {
      box.querySelectorAll('.d20-six1').forEach((el) => el.classList.toggle('look', +el.dataset.i === i));
      if (i < 3) { $('.d20-say').innerHTML = `<i>Lotte kigger på nummer ${i + 1}.</i> ${lines[i]}`; sfx('tick'); i++; setTimeout(step, 1300); return; }
      sfx('heart');
      box.querySelectorAll('.d20-six1')[3].classList.add('hit');
      $('.d20-say').innerHTML = '<i>Lotte kigger på nummer 4. Hun holder op med at trække vejret.</i> <b>"Nummer fire."</b>';
      const row = $('.row'); row.innerHTML = '<button class="btn">…</button>'; row.firstChild.onclick = () => { m.close(); resolve(); }; row.firstChild.focus();
    };
    setTimeout(step, 900);
  });
}

async function afterLineup() {
  if (!f('pegede')) {
    set('pegede');
    await ui.talk([
      [LOTTE, 'Nummer fire. Det er ham. Jeg behøver ikke kigge på de sidste to.', 'lene'],
      [N(), 'Hvor sikker er du? Fra et til ti.'],
      [LOTTE, 'Ti. Elleve. Jeg har set det ansigt hver nat i tyve år. Arret. Øjnene. Han kiggede på mig sådan der, da han sagde det om min mor.', 'lene'],
      [LOTTE, 'Hvem er han?', 'lene'],
      [N(), 'Han hedder Henrik Bach. I 2006 ledede han efterforskningen af din forsvinden.'],
      [null, 'Lotte griner. Det er ikke en glad lyd.'],
      [LOTTE, 'Selvfølgelig. Selvfølgelig gjorde han det. Det var ham, der ledte efter mig. Og ham, der sørgede for, at ingen fandt mig.', 'lene'],
      [LOTTE, 'Og Maja … Maja sagde, at hendes kilde i politiet ville skaffe et billede. Et billede af manden.', 'lene'],
    ]);
    sfx('clue');
  }
  if (!f('rask')) {
    set('rask');
    await ui.talk([
      [N(), 'Én ting til. Den her mand – har du nogensinde set ham?'],
      [null, 'Du viser hende Poul Rasks billede fra 2006: briller, gråt hår, et venligt, firkantet ansigt.'],
      [LOTTE, 'Aldrig. Hvem er det?', 'lene'],
      [N(), 'Manden, Maja troede, det var. Hans navn stod på ordren, der stoppede eftersøgningen. Men nogen havde skrevet under for ham.'],
    ]);
  }
  if (!f('sms')) {
    set('sms'); sfx('beep');
    await ui.talk([
      [null, 'Lotte rejser sig og henter noget i skuffen under telefonbogen: en gammel Nokia med revnet skærm.'],
      [LOTTE, 'Maja gav mig den. Et taletidskort, kun ét nummer: hendes. Så ingen kunne finde mig.', 'lene'],
      [LOTTE, 'Jeg svarede aldrig. Jeg turde ikke. Men jeg læste dem. Den sidste kom natten til den 1. december.', 'lene'],
    ]);
    await ui.message('📱 1 besked · M · man 30/11 kl. 23:51', '<div class="d20-sms"><p>Min kilde fra politiet henter mig nu. Han har billedet med. Snart er det slut, L. Så kan du komme hjem ❤</p><span>M · 23:51</span></div>', 'Læg telefonen');
    await ui.talk([
      [N(), 'Kl. 23:51. Overvågningen på Nørrebro St.: Maja kigger på sin telefon kl. 23:51. Tre minutter senere sætter hun sig ind i en grå Volvo.'],
      [N(), '"Min kilde fra politiet." Hun troede, han kom med et billede af Rask. Han kom for at hente hende.'],
      [LOTTE, 'Det er min skyld. Hvis jeg ikke havde …', 'lene'],
      [N(), 'Nej. Det er hans. Og nu ved vi, hvem han er.'],
    ]);
  }
  return finish();
}

// ================= the end: Krogh =================
async function finish() {
  if (!today() || f('end')) return true;
  sfx('beep');
  await ui.talk([
    [null, '📱 En sms fra Krogh:'],
    [BOSS, '"Kasper har set billederne. Nummer fire. Det er nok til en kendelse. I morgen tager vi hans hus i Glostrup – i al stilhed. Hassan bliver hos Lotte i nat. Du sover. Det er en ordre. – K"', 'birgitte'],
  ]);
  set('end');
  await START?.();
  return true;
}
export async function level() { return true; }

export const CLUE = {
  day: 20,
  title: 'Ansigtet',
  text: 'Lottes fantomtegning – ældet tyve år – er Henrik Bach. I en fair fotokonfrontation pegede hun uden tøven på hans billede fra 2006: nummer fire. Natten til 16/7-2006 så hun ham grave tasken op ved laden: bundter af sedler med politiets papirbånd. Poul Rask har hun aldrig set. Majas sidste sms til Lotte, 30/11 kl. 23:51: "Min kilde fra politiet henter mig nu. Han har billedet med."',
};

export async function afterSolve() {
  await ui.talk([
    [null, 'Kakkelovnen knitrer. Lotte sidder med begge hænder om koppen og kigger ud ad vinduet mod Hassans bil.'],
    [LOTTE, 'I tyve år har jeg været bange for et ansigt uden navn. Nu har det et navn. Det er mærkeligt – det er lidt mindre farligt nu.', 'lene'],
    [LOTTE, `Find hende, ${N()}. Find Maja.`, 'lene'],
  ]);
}
export async function afterBag() {
  sfx('beep');
  await ui.talk([
    [null, 'I toget hjem, kl. 23:12, lyser telefonen op:'],
    [HB, '"Sover du? Jeg kan ikke sove. Den her sag holder mig vågen. Sig til, hvis jeg kan hjælpe med noget som helst. – H."', 'henrik'],
    [null, 'Du lægger telefonen med skærmen nedad på sædet ved siden af dig. Du svarer ikke.'],
  ]);
}
export function recapHtml() {
  return '<p>Fantomtegning + ældning → Henrik Bach · fotokonfrontation: Lotte pegede på nr. 4 (Henrik, 2006) · pengene i tasken = politiets papirbånd · Rask: aldrig set · Majas sms til Lotte 30/11 23:51: "Min kilde fra politiet henter mig nu."</p>';
}

// ================= side missions (true when handled) =================
async function side(id, dog, ctx) {
  const say = (t) => ui.say(dog ? DOG() : null, t);
  // --- Agnete the hen
  if (id === 'd20_ag' && dog && !sq('hen')) {
    B.agFollow = true; sfx('cluck');
    d9.duo.pop(B.ag.x, B.ag.y, '♥', '#ffd27a');
    await say('Inde i hækken: en høne med fjer på sne. Hun ryster. Jeg lægger mig ned, så jeg er lille. Kom. Kom med mig. Jeg er ikke ræven.');
    ui.toast('Agnete følger efter dig. Før hende hjem til hønsegården.', 5000);
    return true;
  }
  if (id === 'd20_hens' && !dog) return sayT(null, sq('hen') ? 'Tre høns i hønsegården. Agnete sidder øverst på pinden og ser fornærmet ud.' : 'Hønsegården. To høns. Der er rævespor i sneen langs hegnet – og en tredje rede, der er tom.');
  // --- firewood
  if (id === 'd20_shed' && !dog) {
    if (!sq('wood_ask') || sq('wood')) return sayT(null, 'Skuret. Brænde stablet helt op til taget, en trillebør og en kost. Alt står lige.');
    if (sq('woodgot')) return sayT(null, 'Du har allerede favnen fuld af brænde.');
    set('woodgot'); sfx('wood');
    await ui.say(null, 'Du fylder favnen med birkebrænde. Det er koldt og lugter af skov.');
    ui.toast('Bær brændet ind til kakkelovnen.', 4000);
    return true;
  }
  if (id === 'lo_stove' && !dog && sq('woodgot') && !sq('wood')) {
    set('wood'); sfx('wood');
    SC?.lotteFire?.(true);
    await ui.talk([
      [null, 'Du lægger to stykker brænde ind på gløderne og puster. Først røg. Så en flamme. Så knitren.'],
      [LOTTE, 'Sådan. Nu kan jeg tænke. Tak.', 'lene'],
    ]);
    sideToast('Kakkelovnen brænder igen.');
    return true;
  }
  // --- coffee for Hassan
  if (id === 'd20_hassan' && !dog) return hassan();
  // --- Lotte's scarf for Nova
  if (id === 'sj_box3' && dog && B.carry === 'scarf' && !sq('nova')) {
    set('nova'); B.carry = null; sfx('neigh');
    await ui.talk([
      [DOG(), 'Jeg rejser mig på bagbenene ved Novas låge og lader tørklædet falde ned i hendes krybbe. Hun snuser. Hun snuser igen. Så puster hun helt ned i det.'],
      [null, 'Nova tager en mundfuld hø. Og en til.'],
      [KIRSTEN, `Hun spiser. Fem uger … og så skulle der en hund og et tørklæde til. ${D()}, du er et geni.`, 'kirsten'],
    ]);
    sideToast('Nova spiser igen.');
    return true;
  }
  return false;
}
async function kitchen() {
  if (today() && sq('kaffe_ask') && !sq('kaffegot')) {
    set('kaffegot'); sfx('pour');
    await ui.talk([[null, 'Lotte fylder en termokande med kaffe og stikker to hjemmebagte boller i en pose.'], [LOTTE, 'Til ham i bilen. Han har siddet der hele natten for min skyld.', 'lene']]);
    ui.toast('Giv kaffen til Hassan i bilen ved indkørslen til Engvej.', 4500);
    return true;
  }
  return sayT(null, 'Køkkenet: en gammel komfur, en vask med en karklud foldet på midten og en hylde med syltetøj. Alle glassene har etiketter med samme pæne håndskrift.');
}
async function hassan() {
  if (!today()) return sayT(HASSAN, solved() ? 'Jeg holder øje. Gå hjem og sov, Krogh siger det.' : 'Hej.', 'hassan');
  if (!sq('hassan')) {
    set('hassan');
    await ui.talk([
      [null, 'Hassan ruller vinduet ned. Han har en hue trukket helt ned over ørerne.'],
      [HASSAN, 'Hej. Jeg har siddet her siden i går aftes. Ingen biler, ingen mennesker. To rådyr og en meget nysgerrig kat.', 'hassan'],
      [HASSAN, `Hun er okay? … Godt. Gå ind til hende. Jeg er her.`, 'hassan'],
    ]);
    set('kaffe_ask');
    await ui.say(HASSAN, 'Og … hvis hun har noget varmt at drikke. Jeg siger det bare. Jeg kan ikke mærke mine tæer.', 'hassan');
    ui.toast('Sidemission: kaffe til Hassan – fra Lottes køkken.', 4500);
    return true;
  }
  if (sq('kaffegot') && !sq('kaffe')) {
    set('kaffe'); sfx('pour');
    await ui.talk([
      [null, 'Du rækker termokanden og posen ind gennem vinduet.'],
      [HASSAN, 'Hjemmebagte boller? … Sig til hende, at hvis hun nogensinde vil have et job i kantinen på Rigspolitiet, så ringer jeg selv til personalechefen.', 'hassan'],
    ]);
    sideToast('Hassan har fået kaffe.');
    return true;
  }
  return sayT(HASSAN, pick(['Jeg holder øje. Gå ind til hende.', 'Ingen biler. Bare sne.', `Er det ${D()}? Hej, ven. Nej, du må ikke komme ind i bilen.`]), 'hassan');
}
async function kirsten() {
  const say = (t) => ui.say(KIRSTEN, t, 'kirsten');
  if (!today()) return sayT(KIRSTEN, solved() ? 'Hun kom forbi stalden i morges. Med Hassan på slæb. Nova vrinskede, så hele Snejbjerg kunne høre det.' : 'Vi har lukket.', 'kirsten');
  if (!sq('nova_ask')) {
    set('kirsten'); set('nova_ask');
    await ui.talk([
      [KIRSTEN, 'Dig igen. Hvordan har hun det?', 'kirsten'],
      [N(), 'Hun fortæller det hele. Det er hårdt. Men hun gør det.'],
      [KIRSTEN, 'Godt. … Nova har ikke rørt sit foder i fem uger. Ikke siden Lene holdt op med at komme. Dyrlægen siger, der ikke fejler hende noget. Det gør der heller ikke. Hun savner.', 'kirsten'],
      [KIRSTEN, 'Hvis jeg havde noget, der lugtede af Lene. Et tørklæde. Noget.', 'kirsten'],
    ]);
    ui.toast('Sidemission: spørg Lotte om noget, der lugter af hende – til Nova.', 5000);
    return true;
  }
  if (sq('scarfgot') && !sq('nova')) return say(`Giv det til Nova. Eller lad ${D()} gøre det. Hun stoler mere på hunde end på mennesker. Ligesom en anden, jeg kender.`).then(() => true);
  return say(sq('nova') ? 'Nova spiser. Jeg har stået og kigget på hende i et kvarter. Det er ikke noget, jeg fortæller nogen.' : 'Gå hjem til hende.').then(() => true);
}
async function jytte() {
  if (!sq('jytte') && today()) {
    set('jytte');
    return sayT(JYTTE, 'Dig! Der holder en mørk bil for enden af Engvej. Hele byen har set den. Ingen siger noget. Det er sådan, vi gør herude, skat.', 'jytte');
  }
  return sayT(JYTTE, pick(['Æbleskiver? De er fra i går, men de er gode nok til politiet.', 'Kirsten har været helt blød i hele dag. Det er uhyggeligt.', `Hils ${D()}!`]), 'jytte');
}
async function giveScarf() {
  set('scarfgot'); sfx('paper');
  await ui.talk([
    [N(), 'Kirsten siger, Nova ikke har spist i fem uger. Hun savner dig.'],
    [LOTTE, '… Min Nova.', 'lene'],
    [null, 'Lotte tager det grønne tørklæde af halsen og holder det mod ansigtet et øjeblik. Så bøjer hun sig ned.'],
    [LOTTE, `Her, ${D()}. Giv hende det. Sig, at jeg kommer snart.`, 'lene'],
  ]);
  B.carry = 'scarf';
  ui.toast(`${D()} har tørklædet i munden. Gå til stalden, skift til ${D()} [Q], og giv det til Nova (sidste boks).`, 7000);
  return true;
}

export function dogAction() {
  if (!d9.duo.S) return null;
  if (A === 'engvej' && sq('hen_ask') && !sq('sm_hen') && !sq('hen')) return { label: `Lad ${D()} snuse til hønsegården 👃`, run: async () => {
    sfx('sniff'); set('sm_hen');
    await ui.say(null, `${D()} stikker snuden ind gennem hønsenettet. De to høns protesterer højlydt. Nu kender ${D()} lugten: fjer, korn og en meget bange høne.`);
    ui.toast(`Tryk <b>Q</b> for at blive til ${D()}, og <b>F</b> for snusesyn. Følg det <b style="color:#ffd27a">gyldne</b> spor.`, 7000);
  } };
  return { label: 'Giv high five ✋', run: async () => { sfx('heart'); d9.duo.pop(d9.duo.S.d.x, d9.duo.S.d.y, '✋'); await ui.say(null, `Klask! ${D()}s pote mod din hånd. Den er varm fra kakkelovnen.`); } };
}

// ================= side mission counter, and the knitted hat =================
function sideToast(t) {
  sfx('clue'); d9.duo.happy?.();
  ui.toast(`${t}<br>Sidemission klaret (${sideDone()} af 4)`, 6500);
  if (sideDone() >= 3 && !sq('hue')) {
    if (A === 'lotte') whenFree(SC, 1800, giveHue);
    else ui.toast('Lotte har vist noget til dig. Gå ind til hende.', 5000);
  }
}
async function giveHue() {
  if (sq('hue') || A !== 'lotte') return;
  set('hue'); sfx('heart');
  await ui.talk([
    [LOTTE, 'Vent. Jeg har noget til dig.', 'lene'],
    [null, 'Hun fisker en hue op af strikkekurven ved sofaen: mørkegrøn, med en lille hvid hest strikket ind over panden og en kvast på toppen.'],
    [LOTTE, `Jeg strikker, når jeg ikke kan sove. Det vil sige hver nat i tyve år. Jeg har en hel kommode fuld. Den her passer til dig, ${N()}.`, 'lene'],
    [null, '🧶 Du tager Lottes strikhue på. Den er varm og lugter svagt af kakkelovn.'],
  ]);
  state.look = { ...(state.look || {}), hue: true, nisse: false }; save();
  applyPlayerLook(state.look); refreshPlayer(SC);
  ui.toast('🧶 Strikhuen kan du tage af og på under <b>Skift udseende</b> i menuen.', 7000);
}
