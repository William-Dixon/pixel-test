// DAY 19 · Snejbjerg · "Et nyt navn" (Act IV)
// Krogh: Maja's rejsekort shows that on Sat 14/11 she took the lokaltog from Herning to Snejbjerg (11:52) and back (15:12).
// Lotte lives there, under another name. No uniform, no blue lights. She plays as herself and her dog again
// (day 9's controls: Q = switch, F = snusesyn, R = whistle / "bliv").
//   outside   arriving on the lokaltog (d19_ankomst), an sms from Henrik (d19_hsms)
//   brugsen   Jytte behind the counter: how do you ask in a village that looks after its own? (d19_jytte)
//             → Maja bought two coffees here on 14/11 and waited by the paddock. "Ask Kirsten at the riding school."
//   stald     Kirsten, who runs Snejbjerg Rideskole: no names. But the stable board – eight women help her (d19_kirsten, d19_tavle)
//             → ELIMINATION on the board: cross out seven of the eight, each with the statement that rules her out (d19_x_*)
//               · Lotte is 37 · she came to Jutland in July 2006 (from the board, from the start)
//               · Jytte's schedule for the julemarked 14/11 (Brugsen's notice board): who worked while Lotte was with Maja? (d19_vagt)
//               · Kirsten's photo album: the mounted police visited in May 2019 – who's in the picture, and who isn't? (d19_album)
//             → Lene (d19_elim) → Kirsten opens the tack room (d19_tackopen) → the mark on Lene's saddle rack is in Lotte's own
//               code from day 11: B-E-L-L-A (d19_bella) → Kirsten: Engvej 3 (d19_adresse)
//   engvej    Engvej 3, a red house behind the paddock. She knocks – the curtain moves (d19_knock).
//             → what do you write to someone who has been afraid for twenty years? Her own diary line, in her own code (d19_note)
//             → the door opens a crack: Lotte (d19_door) → Krogh (d19_end) → solved
// Side missions (4): Pjevs the pony is out (the dog leads him home) · Mis' kitten in the hay (Stine) ·
//   Jytte's car key in the snow · carrots for Sigurd, Freja and Nova. Three of them → a rosette for the dog.
// Rules: Henrik is never pointed at. "Who told Henrik?" is not asked. Lotte's story is for day 20.
import { ui } from '../ui.js';
import { state, flag, setFlag, currentDay } from '../state.js';
import { sfx } from '../audio.js';
import { personDataURL, PEOPLE, refreshDog } from '../art.js';
import { glyph, pieceSVG } from './cipher.js';
import { drawHorse, drawHead } from './snejart.js';
import * as d9 from './day9.js';

const T = 16;
const N = () => state.name || 'kriminalassistent';
const D = () => state.dog?.name || 'Hunden';
const DOG = () => `${D()} 🐾`;
const JYTTE = 'Jytte (Brugsen)', KIRSTEN = 'Kirsten (rideskolen)', STINE = 'Stine', BOSS = 'Birgitte Krogh', HB = 'Henrik Bach', LENE = 'Kvinden i døren', LOTTE = 'Lotte';
const solved = () => !!state.solved[19];
const f = (k) => solved() || flag(`d19_${k}`);
const sq = (k) => flag(`d19_${k}`);
const set = (k) => setFlag(`d19_${k}`);
const today = () => currentDay() === 19 && !solved();
const sayT = (...a) => ui.say(...a).then(() => true);
const px = (t) => t * T + 8;
const pick = (l) => l[Math.floor(Math.random() * l.length)];

// ✏️ the eight women on the stable board (Kirsten's "staldpiger"). Lene is Lotte.
const PAL = {
  stine: { skin: '#f6d2b4', hair: '#e0c070', top: '#e78ab0', topDark: '#c96f94', bottom: '#3a4f7a', long: true },
  grete: { skin: '#f0d0b4', hair: '#d8d8de', top: '#3f5f8a', topDark: '#304a6c', bottom: '#4a4038', glasses: true },
  mette: { skin: '#e9c09b', hair: '#2a1a10', top: '#7a4a6a', topDark: '#5f3a52', bottom: '#2c2c33', long: true },
  tina: { skin: '#f0c6a0', hair: '#c4782e', top: '#3f8a4a', topDark: '#30703a', bottom: '#2a2a35' },
  hanne: { skin: '#f6d2b4', hair: '#a8462a', top: '#c99a3a', topDark: '#a57e2e', bottom: '#2a2a35', long: true },
  rikke: { skin: '#c99872', hair: '#141414', top: '#2b5c7a', topDark: '#22495f', bottom: '#16171c' },
  line: { skin: '#f8e0cc', hair: '#e8d08a', top: '#8a3340', topDark: '#6d2832', bottom: '#2a2a35', glasses: true },
  lene: { skin: '#f0c6a0', hair: '#6b4a2e', top: '#3f5a3a', topDark: '#30462c', bottom: '#3a3a48', long: true },
  kirsten: { skin: '#e9c09b', hair: '#c9c9cf', top: '#5a3a28', topDark: '#46301f', bottom: '#3a4f3a', accent: '#c9a25a' },
};
const CANDS = [
  { id: 'stine', name: 'Stine', cap: 'Stine, 16 – vores yngste! ♥ Pjevs', since: 'siden 2019' },
  { id: 'grete', name: 'Grete', cap: 'Grete, 69 – vores ældste! · Sigurd', since: 'siden 1986' },
  { id: 'mette', name: 'Mette', cap: 'Mette · Freja · født og opvokset i Snejbjerg', since: 'siden 1998' },
  { id: 'hanne', name: 'Hanne', cap: 'Hanne · Freja', since: 'siden sommeren 2006' },
  { id: 'lene', name: 'Lene', cap: 'Lene · Nova', since: 'siden sommeren 2006' },
  { id: 'tina', name: 'Tina', cap: 'Tina · Sigurd', since: 'siden 2011' },
  { id: 'rikke', name: 'Rikke', cap: 'Rikke · Sigurd', since: 'siden sommeren 2006' },
  { id: 'line', name: 'Line', cap: 'Line · træner Pjevs', since: 'siden sommeren 2006' },
];
// the statements she can cross out with, and who each one rules out
const STATEMENTS = [
  { id: 'u1', t: 'Lotte er 37 år – født i 1989.', have: () => true, hits: ['stine', 'grete'] },
  { id: 'u2', t: 'Hun kom til Jylland i juli 2006, med det første tog.', have: () => true, hits: ['stine', 'grete', 'mette', 'tina'] },
  { id: 'u3', t: 'Lørdag 14/11 kl. 10:44–15:12 var hun sammen med Maja – ikke på julemarkedet.', have: () => f('vagt'), hits: ['stine', 'grete', 'hanne', 'rikke'] },
  { id: 'u4', t: 'Hun går en stor bue uden om uniformer. På billedet med politiet 11/5-2019: Kirsten, Hanne, Line, Rikke og Stine.', have: () => f('album'), hits: ['stine', 'hanne', 'line', 'rikke'] },
];
const crossed = (id) => f(`x_${id}`);
const leftCount = () => CANDS.filter((c) => !crossed(c.id)).length;
const haveCount = () => STATEMENTS.filter((s) => s.have()).length;

const MAIN = ['ankomst', 'hsms', 'jytte', 'kirsten', 'tavle', 'vagtask', 'vagt', 'album', 'elim', 'tackopen', 'bella', 'adresse', 'engvej', 'knock', 'note', 'door', 'end'];
const SIDE_FLAGS = ['pj_ask', 'pjevs', 'kat_ask', 'sm_kat', 'katgot', 'kat', 'key_ask', 'keygot', 'key', 'gul_ask', 'gul_buy', 'g1', 'g2', 'g3', 'gul', 'roset', 'pjtip'];
export const ALL_FLAGS = [...MAIN, ...SIDE_FLAGS, ...CANDS.filter((c) => c.id !== 'lene').map((c) => `x_${c.id}`)].map((k) => `d19_${k}`);
const SIDE = ['pjevs', 'kat', 'key', 'gul'];
const sideDone = () => SIDE.filter((k) => sq(k)).length;

export const music = 'snejbjerg';
export const NPCS = {
  brugsen: [{ id: 'jytte', name: JYTTE, x: 12, y: 2, dir: 'down' }],
  stald: [{ id: 'kirsten', name: KIRSTEN, x: 17, y: 8, dir: 'left' }, { id: 'stine', name: STINE, x: 2, y: 6, dir: 'down' }],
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
  if (!f('jytte')) s = A === 'brugsen' ? 'Tal med Jytte bag disken' : 'Find nogen, der kender byen. Der er lys i Brugsen';
  else if (!f('kirsten')) s = A === 'stald' ? 'Tal med Kirsten' : 'Gå over til Snejbjerg Rideskole (den røde stald)';
  else if (!f('elim')) {
    const why = !f('vagt') ? (f('vagtask') || A === 'brugsen' ? 'vagtplanen på Brugsens opslagstavle' : 'spørg Jytte om 14/11') : !f('album') ? 'Kirstens fotoalbum' : 'kryds ud på staldtavlen';
    s = `Hvem er Lotte? ${leftCount()} tilbage · udsagn ${haveCount()}/4 · ${why}`;
  } else if (!f('tackopen')) s = 'Fortæl Kirsten, hvem det er';
  else if (!f('bella')) s = 'Læs mærket på Lenes sadelholder (sadelrummet)';
  else if (!f('adresse')) s = 'Tal med Kirsten';
  else if (!f('knock')) s = A === 'engvej' ? 'Engvej 3: det røde hus. Bank på' : 'Engvej 3 – gå østpå, forbi folden';
  else if (!f('note')) s = 'Skriv en besked, kun Lotte kan læse (E ved døren)';
  else s = 'Vent ved døren';
  return `<span class="tag">Dag 19</span> · Et nyt navn &nbsp;<span class="hud-where">➜ ${s}</span>`;
}
export function areaName() { return null; }

// ================= arriving =================
export function onEnter(area, scene) {
  A = area; SC = scene;
  const key = today() || (!solved() && currentDay() === 19) ? `sj_${area}` : null;
  if (key) d9.onEnter(key, scene, () => setup(area, scene));
  else B = {};
  if (area === 'outside' && today() && !f('ankomst')) whenFree(scene, 1400, arrive);
  if (area === 'brugsen' && today() && !f('jytte')) whenFree(scene, 700, () => ui.talk([
    [null, 'Brugsen. Det dufter af kaffe, appelsiner og gran. En radio spiller "Last Christmas" for, hvad der må være tiende gang i dag.'],
    [JYTTE, 'Vi lukker om tyve minutter, skat. Hvad skal det være?', 'jytte'],
  ]));
  if (area === 'stald' && today() && !f('kirsten')) whenFree(scene, 700, () => ui.talk([
    [null, 'Stalden. Varm luft, hø, hestepust og en radio, der spiller sagte. Tre hestehoveder vender sig mod dig på én gang.'],
    [null, 'En grå kvinde i gummistøvler og en stor brun cardigan muger ud for enden af gangen. Hun ser ikke op.'],
  ]));
  if (area === 'engvej' && today() && !f('engvej')) whenFree(scene, 900, async () => {
    set('engvej');
    await ui.talk([
      [null, 'Engvej. Marker på begge sider, hvide og stille. For enden ligger et lille rødt træhus bag en klippet hæk.'],
      [null, 'Ét lys i ét vindue: et stearinlys. Resten af huset er mørkt.'],
      [N(), `Fodspor i sneen. Én person. Fra døren til skuret og tilbage. Mange gange. Hun går ikke langt, ${D()}.`],
    ]);
  });
}

async function arrive() {
  set('ankomst');
  await ui.talk([
    [null, 'Lokaltoget kører videre mod Skjern, og så er der stille. Sne, et trinbræt og en landsbygade med juletræ.'],
    [N(), 'Snejbjerg. 2.500 mennesker, en kirke, en brugs og en rideskole. Et sted, hvor alle kender alle.'],
    [N(), 'Og et sted, hvor en pige fra Sandby har levet i tyve år under et andet navn.'],
    [N(), `Folk skifter navn, ${D()}. Men de skifter ikke det, de elsker.`],
  ]);
  set('hsms'); sfx('beep');
  await ui.talk([
    [null, '📱 En sms fra Henrik Bach:'],
    [HB, '"Hassan siger, du er taget til Jylland i aften? Pas på glatføret derovre. Og på dig selv. – H."', 'henrik'],
    [null, 'Du lader telefonen glide ned i lommen.'],
  ]);
  ui.toast(`Du kan stadig styre ${D()} med <b>Q</b> og bruge snusesynet med <b>F</b>.`, 5500);
}

// what each area holds (called by day 9's onEnter, once the dog has a body of its own)
function setup(area, scene) {
  const { obj, img } = d9.duo, S = d9.duo.S;
  texs(scene);
  B = { carry: null };
  const zOnly = (ids) => { for (const it of scene.interactables) if (ids.includes(it.id)) { it.who = 'z'; S.objs.push(it); } };
  B.mouth = scene.add.image(0, 0, 'd19_kitten').setDepth(40).setVisible(false);

  if (area === 'outside') {
    zOnly(['sj_church', 'sj_church_side', 'sj_house', 'sj_shopwin', 'sj_stablewin', 'sj_bin', 'sj_mail', 'sj_bench', 'sj_sign']);
    // Pjevs, the Shetland pony, out on his own by the Christmas tree (until the dog leads him home)
    if (!sq('pjevs')) {
      B.pj = img('d19_pony', px(29), px(11), 10 + px(11) / 1000);
      B.pj.home = { x: px(29), y: px(11) };
      B.pjIt = obj('d19_pjevs', 29, 11, 'Pjevs', { who: 'dog', when: () => sq('pj_ask') && !B.pjFollow });
    } else img('d19_pony', px(9), px(11), 10 + px(11) / 1000);
    // Jytte's car key, somewhere in the snow she shovelled in front of Brugsen
    S.bones.push({ x: 8, y: 4, f: 'd19_keygot' });
    obj('d19_keydig', 8, 4, 'Noget, der dufter', { who: 'dog', when: () => S.sniff && sq('key_ask') && !sq('keygot') });
  }
  if (area === 'brugsen') zOnly(['sj_notice', 'sj_shelf', 'sj_shelf2', 'sj_shelf3', 'sj_shelf4', 'sj_counter', 'sj_coffee', 'sj_tree', 'sj_freezer', 'sj_plant']);
  if (area === 'stald') {
    zOnly(['sj_board', 'sj_desk', 'sj_box0', 'sj_box1', 'sj_box2', 'sj_box3', 'sj_tackdoor', 'sj_racks', 'sj_window']);
    // hay bales in the corner – the kitten is behind them (only the dog fits through the gap)
    for (const [x, y] of [[1, 8], [2, 8], [2, 9]]) { d9.duo.at('d19_bale', x, y); d9.duo.solid(x, y, true); }
    S.gaps.add('2,9');
    if (!sq('katgot')) { B.kit = img('d19_kitten', px(1), px(9) + 3, 10 + px(9) / 1000 - 0.002); }
    obj('d19_kit', 1, 9, 'Noget, der piber', { who: 'dog', when: () => sq('sm_kat') && !sq('katgot') });
    // Mis and her basket by the far wall
    img('d19_basket', px(23), px(8) + 3, 10 + px(8) / 1000);
    B.mis = img('d19_cat', px(23), px(8) - 1, 10 + px(8) / 1000 + 0.001);
    if (sq('kat')) img('d19_kitten', px(23) + 5, px(8) + 1, 10 + px(8) / 1000 + 0.002);
    obj('sj_mis', 23, 8, 'Mis i kurven');
    obj('d19_basket', 22, 8, 'Mis\' kurv', { who: 'dog', when: () => B.carry === 'kitten' });
    // the tack room door: locked until Kirsten opens it
    B.tack = img(f('tackopen') ? 'd19_tack_o' : 'd19_tack', px(21), px(5), 10 + px(5) / 1000);
    if (f('tackopen')) d9.duo.solid(21, 5, false);
    // Pjevs' box: empty until he's home
    if (sq('pjevs')) img('d19_ponyhead', 1.5 * T + 8, 4 * T - 6, 10 + (4 * T + 6) / 1000).setScale(0.85);
  }
  if (area === 'engvej') {
    zOnly(['sj_ldoor', 'sj_lwin', 'sj_lmail', 'sj_lhedge']);
    B.curtain = img('d19_curtain', 12 * T + 8, 3 * T + 8, 3);
  }

  S.ribbons = () => {
    const r = [];
    if (A === 'stald' && sq('sm_kat') && !sq('katgot')) r.push({ col: 0xc0c8ff, pts: [[23, 8.4], [20, 9.2], [15, 9.3], [10, 9.2], [5, 9.3], [3, 9.4], [2, 9], [1, 9]] });
    return r;
  };
  S.tick = () => {
    const d = S.d; if (!d) return;
    if (B.carry) B.mouth.setTexture(`d19_${B.carry}`).setPosition(d.x + (d.dir === 'left' ? -5 : 5), d.y + 2).setDepth(d.depth + 0.001).setVisible(d.visible);
    else B.mouth.setVisible(false);
    if (A === 'outside' && B.pj && !sq('pjevs')) ponyTick(S);
  };
}

function ponyTick(S) {
  const p = B.pj, d = S.d, z = S.z, t = S.scene.time.now;
  if (B.pjFollow) {
    const dist = Math.hypot(d.x - p.x, d.y - p.y);
    if (dist > 16) { p.x += (d.x - p.x) * 0.045; p.y += (d.y - p.y) * 0.045; p.setFlipX(d.x < p.x); }
    p.setDepth(10 + p.y / 1000);
    if (Math.hypot(p.x - px(11), p.y - px(10)) < 12) pjevsHome();
    return;
  }
  // nibbling around the tree; trots off if she comes too close
  if (!B.pjT || t > B.pjT) {
    B.pjT = t + 2200 + Math.random() * 2500;
    const nx = Phaser.Math.Clamp(p.home.x + (Math.random() - 0.5) * 50, px(27), px(32)), ny = Phaser.Math.Clamp(p.home.y + (Math.random() - 0.5) * 18, px(10), px(11));
    p.setFlipX(nx < p.x);
    S.scene.tweens.add({ targets: p, x: nx, y: ny, duration: 900, ease: 'Sine.inOut', onUpdate: () => p.setDepth(10 + p.y / 1000) });
  }
  if (S.who === 'z' && Math.hypot(z.x - p.x, z.y - p.y) < 22 && (!B.flee || t > B.flee)) {
    B.flee = t + 1500; B.pjT = t + 1200; sfx('neigh');
    d9.duo.pop(p.x, p.y, '!', '#ff8a5a');
    const nx = Phaser.Math.Clamp(p.x + (p.x - z.x) * 1.4, px(27), px(32));
    S.scene.tweens.add({ targets: p, x: nx, duration: 500, ease: 'Quad.out' });
    if (sq('pj_ask') && !sq('pjtip')) { set('pjtip'); ui.toast(`Pjevs stikker af fra dig. Men måske ikke fra en anden firbenet … Skift til ${D()} med <b>Q</b>.`, 6000); }
  }
  if (B.pjIt) { B.pjIt.x = p.x; B.pjIt.y = p.y; }
}

function texs(scene) {
  const make = (key, w, h, list) => { if (scene.textures.exists(key)) return; const t = scene.textures.createCanvas(key, w, h), g = t.getContext(); for (const [x, y, ww, hh, c] of list) { g.fillStyle = c; g.fillRect(x, y, ww, hh); } t.refresh(); };
  // Pjevs: a small round Shetland pony with a big blond fringe
  make('d19_pony', 20, 16, [[2, 14, 16, 2, '#00000033'], [4, 6, 11, 6, '#8a5a32'], [13, 3, 4, 6, '#8a5a32'], [14, 1, 4, 3, '#8a5a32'], [16, 4, 2, 2, '#6a4224'], [15, 2, 1, 1, '#16171c'], [12, 1, 3, 6, '#f0dca0'], [17, 1, 2, 3, '#f0dca0'], [2, 6, 3, 6, '#f0dca0'], [5, 12, 2, 3, '#8a5a32'], [12, 12, 2, 3, '#8a5a32'], [8, 12, 2, 3, '#6a4224'], [5, 14, 2, 1, '#22252b'], [12, 14, 2, 1, '#22252b'], [5, 7, 9, 3, '#c4232b'], [5, 7, 9, 1, '#f4f1ea']]);
  if (!scene.textures.exists('d19_ponyhead')) { const t = scene.textures.createCanvas('d19_ponyhead', 18, 24); drawHead(t.getContext(), '#8a5a32', '#f0dca0', false); t.refresh(); }
  make('d19_kitten', 8, 6, [[1, 2, 5, 3, '#e8a050'], [5, 1, 3, 3, '#e8a050'], [5, 0, 1, 1, '#e8a050'], [7, 0, 1, 1, '#e8a050'], [6, 2, 1, 1, '#16171c'], [0, 1, 1, 2, '#e8a050'], [2, 3, 1, 1, '#f4f1ea']]);
  make('d19_cat', 14, 10, [[2, 4, 9, 5, '#e8a050'], [9, 1, 5, 5, '#e8a050'], [9, 0, 1, 2, '#e8a050'], [13, 0, 1, 2, '#e8a050'], [10, 3, 1, 1, '#4a8a3a'], [12, 3, 1, 1, '#4a8a3a'], [0, 3, 3, 2, '#e8a050'], [4, 5, 5, 1, '#c97a30'], [3, 8, 8, 1, '#f4f1ea']]);
  make('d19_basket', 18, 10, [[1, 3, 16, 6, '#8a6544'], [1, 3, 16, 1, '#a98058'], [3, 5, 12, 2, '#c0302a'], [1, 9, 16, 1, '#00000044'], [4, 4, 1, 4, '#6a4a33'], [9, 4, 1, 4, '#6a4a33'], [13, 4, 1, 4, '#6a4a33']]);
  make('d19_bale', 16, 14, [[1, 1, 14, 12, '#c4a55a'], [1, 1, 14, 2, '#dabf74'], [4, 1, 1, 12, '#8f7236'], [11, 1, 1, 12, '#8f7236'], [1, 12, 14, 2, '#00000044']]);
  make('d19_tack', 16, 16, [[1, 0, 14, 16, '#5a3e29'], [2, 1, 12, 14, '#7d5a3e'], [2, 7, 12, 1, '#5a3e29'], [11, 7, 2, 3, '#c9cdd3'], [6, 3, 4, 2, '#e9e3d0'], [7, 4, 2, 1, '#3a271c']]);
  make('d19_tack_o', 16, 16, [[1, 0, 14, 16, '#2c1d15'], [1, 0, 3, 16, '#7d5a3e'], [2, 1, 1, 14, '#5a3e29']]);
  make('d19_key', 9, 5, [[0, 0, 4, 4, '#c9cdd3'], [1, 1, 2, 2, '#5c6066'], [4, 1, 5, 2, '#c9cdd3'], [6, 3, 1, 2, '#c9cdd3'], [8, 3, 1, 2, '#c9cdd3'], [0, 0, 2, 1, '#c4232b']]);
  make('d19_curtain', 10, 12, [[0, 0, 5, 12, '#6a5a8a'], [5, 0, 5, 12, '#6a5a8a'], [4, 0, 2, 12, '#554870']]);
  make('d19_note', 8, 6, [[0, 0, 8, 6, '#f7f1de'], [1, 1, 2, 1, '#1c2f7a'], [4, 1, 3, 1, '#1c2f7a'], [1, 3, 3, 1, '#1c2f7a'], [5, 3, 2, 1, '#1c2f7a']]);
}

// ================= doors =================
export function gated(door) {
  if (SC?.placeId === 'snejbjerg' && A === 'outside' && door.to === 'engvej') return today() && !f('adresse');
  return false;
}
export async function gate() {
  await ui.say(null, 'Engvej fører ud mellem markerne. Et par huse med lys i vinduerne, mørke marker og ingen grund til at gå derud. Endnu.');
  return false;
}

// ================= interaction =================
export async function interact(id, ctx) {
  START = ctx.startLevel;
  const dog = d9.duo.isDog?.() && d9.duo.S?.scene === ctx.scene;
  if (id === 'd9_zille') return d9.interact(id, ctx);
  if (await side(id, dog, ctx)) return true;
  if (dog) return dogLine(id);
  switch (id) {
    case 'jytte': return jytte();
    case 'kirsten': return kirsten();
    case 'stine': return stine();
    case 'sj_notice': return notice();
    case 'sj_counter': return sayT(null, 'Disken. Et kasseapparat, en skål klementiner og et laminerede skilt: "Vi kender dig. Du kan godt betale i morgen."');
    case 'sj_board': return board();
    case 'sj_desk': return album();
    case 'sj_tackdoor': return tackDoor();
    case 'sj_racks': return racks();
    case 'sj_box0': return sayT(null, sq('pjevs') ? 'Pjevs står tilbage i sin boks og spiser hø, som om han aldrig har været væk. Han har sne i pandehåret.' : 'Pjevs\' boks. Tom. Døren står på klem, og der er små hovaftryk i halmen, der går lige ud ad stalddøren.');
    case 'sj_box1': return box(1, 'Sigurd', 'En stor, brun vallak med et hvidt bliss. Han puster dig i håret.');
    case 'sj_box2': return box(2, 'Freja', 'En fuchsfarvet hoppe med lyst hår. Hun lægger ørerne lidt tilbage. Så lidt frem igen. Hun har bestemt sig for, at du er i orden.');
    case 'sj_box3': return box(3, 'Nova', 'En mørk hoppe med en hvid stjerne i panden. Hun kigger forbi dig, mod døren, som om hun venter på nogen.');
    case 'sj_church': return sayT(null, 'Snejbjerg Kirke. Hvidkalkede mure, røde tegl og et tårn med trappegavle. Inde fra kirken lyder et orgel: nogen øver "Dejlig er jorden" til søndag. Lidt for langsomt.');
    case 'sj_church_side': return sayT(null, 'Kirkens hvide mur. Der er tændt lys i vinduerne, og på kirkegården står der små gravlys i sneen.');
    case 'sj_shopwin': return sayT(null, 'Brugsens vindue: et juletræ af flaskeøl og et skilt: "Æbleskiver og gløgg – lør. i hallen. Overskuddet går til rideskolens nye tag."');
    case 'sj_stablewin': return sayT(null, 'Gennem staldvinduet: lys, hø og et hestehoved, der kigger lige tilbage på dig.');
    case 'sj_paddock': return sayT(null, sq('pjevs') ? 'Folden. To heste i vinterdækken – og nu også en lille, tyk pony, der står lige ved lågen og ser uskyldig ud.' : 'Folden. To heste i vinterdækken går og pulser i sneen. Lågen står åben.');
    case 'sj_gate': return sayT(null, sq('pjevs') ? 'Lågen er lukket med en knude, Kirsten har slået to gange. "Pjevs-sikret," siger hun.' : 'Lågen til folden står åben. Krogen er bøjet. Nogen – en meget lille nogen med hove – har skubbet den op med mulen.');
    case 'sj_xtree': return sayT(null, sq('pjevs') ? 'Byens juletræ. De nederste grene er blevet lidt kortere i aften. Ingen vil sige noget om hvorfor.' : 'Byens juletræ. Nogen har ædt af de nederste grene. Der er små hovaftryk hele vejen rundt om det.');
    case 'sj_sign': return sayT(null, 'Et skilt: "Engvej →". Vejen fører ud mellem markerne, forbi folden.');
    case 'sj_ldoor': return lotteDoor(ctx);
    case 'sj_lwin': return sayT(null, f('door') ? 'Vinduet. Stearinlyset brænder stadig. Nu er der også tændt i køkkenet.' : 'Et vindue med et stearinlys. Gardinet i det andet vindue er trukket for. Det bevæger sig, hvis man kigger længe nok.');
    case 'sj_lmail': return sayT(null, 'Postkassen. Navnet er skrevet med tusch: "L. HESTBECH". Under navnet en lille klistermærke-hest.');
  }
  return false;
}

async function dogLine(id) {
  const L = {
    jytte: 'Hun lugter af æbleskiver og kaffe og lidt af hund. Hun har en hund derhjemme. Jeg kan lide hende.',
    kirsten: 'Hun lugter af hest. Meget hest. Og af noget, der ligner omsorg.',
    stine: 'Hun lugter af tyggegummi og pony. Hun er ung. Hun vil gerne kramme mig. Okay.',
    sj_box1: 'En kæmpe hund. Nej. En hest. Den lugter af hø og venlighed.',
    sj_box2: 'Hun lugter af æble. Jeg kunne godt tænke mig et æble.',
    sj_box3: 'Hun lugter af … nogen, der ikke har været her længe. Hun savner nogen.',
    sj_ldoor: 'Bag døren: kaffe, hest, stearin og angst. Meget angst. Jeg sætter mig pænt ned.',
    sj_racks: 'Læder. Hundrede slags læder. Det er himlen.',
  };
  return sayT(DOG(), L[id] || 'Sne, hest, sne, kat, sne. Jeg elsker det her sted.');
}

// ================= Jytte in Brugsen =================
async function jytte() {
  if (!today()) return sayT(JYTTE, solved() ? pick(['Du har fundet, hvad du ledte efter? Godt. Så siger vi ikke mere om det. Det er sådan, vi gør herude.', 'Hils Kirsten. Og sig, at anden er klar til afhentning.', 'En hund med en roset! Nu har jeg set det hele.']) : 'Vi har lukket, skat.', 'jytte');
  if (!f('jytte')) {
    for (;;) {
      const c = await ui.choose(N(), 'Hvordan spørger man i en landsby, der passer på sine egne?', ['Vis dit politiskilt', 'Vis billedet af Lotte fra 2006', 'Fortæl om Maja (savnet-plakaten)', 'Køb en kaffe og gå igen']);
      if (c === 3 || c == null) { await ui.say(JYTTE, 'Femten kroner. Kom igen, skat.', 'jytte'); return true; }
      if (c === 0) { sfx('wrong'); await ui.talk([[null, 'Du lægger skiltet på disken. Jytte kigger på det. Så på dig. Så går hun i gang med at stille klementiner op.'], [JYTTE, 'Politi. Nå. Så har jeg ikke set nogen. Herude passer vi på hinanden, skat. Også på dem, der ikke vil findes.', 'jytte'], [N(), 'Det var ikke den rigtige vej ind.']]); continue; }
      if (c === 1) { await ui.talk([[null, 'Du viser hende billedet af en 17-årig pige med en rød cykelhjelm. Jytte tager brillerne frem.'], [JYTTE, 'Søde pige. Hende kender jeg ikke. … Tyve år er lang tid, skat. Folk ændrer sig. Det gør vi alle sammen.', 'jytte']]); continue; }
      break;
    }
    await ui.talk([
      [N(), 'Maja Lund. Hun har en podcast. Hun forsvandt i København natten til den 1. december. Jeg leder efter hende.'],
      [null, 'Jytte kigger på savnet-plakaten på din telefon. Hun lægger klementinen fra sig.'],
      [JYTTE, 'Den pige … hun stod her. Lørdag for fem uger siden, lidt over tolv. Hun købte to kaffe ud af huset. To.', 'jytte'],
      [JYTTE, 'Og så gik hun over og stillede sig ved hegnet til rideskolens fold og ventede. Jeg tænkte, at hun var en af dem fra København, der vil købe en pony til datteren.', 'jytte'],
      [N(), 'Hvem ventede hun på?'],
      [JYTTE, 'Det så jeg ikke. Der var julemarked i hallen. Jeg havde æbleskiveboden og løb frem og tilbage hele dagen.', 'jytte'],
      [JYTTE, 'Men hvis du leder efter én, der kom hertil uden noget, så er det Kirsten på rideskolen, du skal tale med. Kirsten har samlet byens forvildede piger op i fyrre år.', 'jytte'],
    ]);
    set('jytte'); sfx('clue');
    await ui.talk([
      [JYTTE, 'Og … nu du er her. Jeg har tabt min bilnøgle et sted i sneen foran butikken, da jeg skovlede i eftermiddags. Den har en rød rem. Jeg kan ikke komme hjem uden den.', 'jytte'],
    ]);
    set('key_ask');
    ui.toast(`Rideskolen: den røde stald over for kirken. <span style="color:#c9c3b2">Sidemission: Jyttes bilnøgle i sneen – ${D()}s snusesyn [F] kan se den.</span>`, 7000);
    return true;
  }
  if (sq('keygot') && !sq('key')) return giveKey();
  if (sq('gul_ask') && !sq('gul_buy')) {
    const c = await ui.choose(JYTTE, 'Gulerødder til hestene? Ti kroner posen. Kirsten har kredit her.', ['Køb en pose gulerødder', 'Ikke nu']);
    if (c === 0) { set('gul_buy'); sfx('paper'); await ui.say(JYTTE, 'Værsgo. Giv dem til Sigurd, Freja og Nova. Pjevs har fået rigeligt af kirkens juletræ.', 'jytte'); ui.toast('Gulerødder i lommen: giv én til Sigurd, Freja og Nova (E ved boksene).', 5000); }
    return true;
  }
  if (f('tavle') && !f('vagt')) {
    if (!f('vagtask')) {
      set('vagtask');
      await ui.talk([
        [N(), 'Jytte. Lørdag den 14. november. Julemarkedet. Hvem havde vagt?'],
        [JYTTE, 'Alle, skat. Halvdelen af byen. Jeg lavede en vagtplan med kuglepen og et lineal. Den hænger stadig på opslagstavlen – jeg har ikke haft hjerte til at tage den ned.', 'jytte'],
        [JYTTE, 'Hvorfor? … Nej. Lad være med at sige det. Det er bedst, jeg ikke ved det.', 'jytte'],
      ]);
      ui.toast('Vagtplanen hænger på opslagstavlen ved døren.', 4500);
      return true;
    }
    return sayT(JYTTE, 'Vagtplanen er på opslagstavlen, skat. Ved døren.', 'jytte');
  }
  return sayT(JYTTE, pick(['Vi lukker snart. Men ikke for dig.', `Er det din hund? Hvad hedder den? … ${D()}! Det er et godt navn.`, 'Kirsten er sød. Hun lader bare som om, hun ikke er.']), 'jytte');
}

// ================= PUZZLE 1 · the julemarked schedule on Brugsen's notice board =================
const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17];
const STANDS = [
  ['Æbleskiver', [['Jytte', 9, 10], ['Hanne', 10, 12, 'hanne'], ['Jytte', 12, 17]]],
  ['Gløgg & kaffe', [['Grete', 10, 15.5, 'grete'], ['Mette', 15.5, 17, 'mette']]],
  ['Lotteri', [['Poul-Erik', 9, 13], ['Rikke', 13, 15, 'rikke']]],
  ['Juledekoration', [['Tina', 9, 10.5, 'tina'], ['Lene', 11, 13, 'lene', true], ['Bitten', 13, 17]]],
  ['Kagebod', [['Inger-Marie', 9, 14], ['Stine', 14, 16, 'stine']]],
  ['Ponyridning', [['Kirsten', 10, 16], ['Line', 16, 17, 'line']]],
];
const FROM = [['09:44', 9.733], ['10:44', 10.733], ['11:02', 11.033], ['11:52', 11.867]];
const TO = [['11:32', 11.533], ['12:03', 12.05], ['15:12', 15.2], ['17:00', 17]];
const ON_DUTY = ['hanne', 'grete', 'rikke', 'stine'];
async function notice() {
  if (!today() || f('vagt')) return sayT(null, f('vagt') ? 'Opslagstavlen. Jyttes vagtplan fra julemarkedet hænger stadig der. Lenes navn er streget ud med kuglepen: "AFBUD".' : 'Opslagstavlen: "Sælges: hestetrailer", "Strikkeklub tirsdage", "Bortløbet: en grå kat, svarer til Bamse" – og Jyttes vagtplan fra julemarkedet.');
  if (!f('tavle')) return sayT(null, 'Opslagstavlen: "Sælges: hestetrailer", "Strikkeklub tirsdage" og en vagtplan fra julemarkedet med en masse navne. Du ved ikke endnu, hvem du leder efter.');
  return schedule();
}
function schedule() {
  return new Promise((resolve) => {
    const pct = (h) => ((h - 9) / 8) * 100;
    const m = ui.modal(`<h2>Julemarkedet i hallen · lørdag 14/11</h2>
      <div class="sub">Jyttes vagtplan, med kuglepen og lineal. Hvornår var Lotte væk fra Snejbjerg – og hvem af de otte fra staldtavlen havde vagt i det tidsrum?</div>
      <div class="d19-sched">
        <div class="d19-grid">
          <div class="d19-hours">${HOURS.map((h) => `<span style="left:${pct(h)}%">${h}</span>`).join('')}</div>
          ${STANDS.map(([s, l]) => `<div class="d19-row"><b>${s}</b><div class="d19-lane">${l.map(([n, a, b, id, off]) => `<span class="d19-shift${id ? ' cand' : ''}${off ? ' off' : ''}" style="left:${pct(a)}%;width:${pct(b) - pct(a)}%">${n}${off ? ' <i>AFBUD</i>' : ''}</span>`).join('')}<div class="d19-band"></div></div></div>`).join('')}
        </div>
        <div class="d19-facts">
          <p>🎙️ <b>Kasper:</b> optagelsen begyndte lør 14/11 kl. <b>11:02</b> – på en café ved Herning Station.</p>
          <p>🚆 <b>Lokaltoget Snejbjerg → Herning</b> (11 min): 09:44 · 10:44 · 11:44 · 12:44</p>
          <p>💳 <b>Majas rejsekort:</b> Herning 11:52 → Snejbjerg 12:03. Snejbjerg 15:12 → Herning.</p>
          <p class="d19-z">"Maja fulgte hende hjem. Hun blev, til hun tog toget kl. 15:12."</p>
        </div>
      </div>
      <div class="d19-pick"><span>Lotte var væk fra julemarkedet fra</span><select class="from"><option value="">–</option>${FROM.map(([t], i) => `<option value="${i}">${t}</option>`).join('')}</select><span>til</span><select class="to"><option value="">–</option>${TO.map(([t], i) => `<option value="${i}">${t}</option>`).join('')}</select></div>
      <div class="d19-who hidden"><span>Hvem fra staldtavlen havde vagt i det tidsrum?</span>${CANDS.map((c) => `<label><input type="checkbox" value="${c.id}"> ${c.name}</label>`).join('')}</div>
      <div class="cf-feedback d19-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button><button class="btn ok">Tjek tidsrummet</button></div>`, 'd18-modal d18-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    let step = 1, tries = 0;
    const band = () => {
      const a = FROM[+$('.from').value]?.[1], b = TO[+$('.to').value]?.[1];
      box.querySelectorAll('.d19-band').forEach((el) => { el.style.display = a != null && b != null && b > a ? 'block' : 'none'; if (a != null && b != null) { el.style.left = `${pct(a)}%`; el.style.width = `${pct(b) - pct(a)}%`; } });
    };
    $('.from').onchange = band; $('.to').onchange = band;
    $('.ok').onclick = () => {
      if (step === 1) {
        const a = $('.from').value, b = $('.to').value;
        if (a === '' || b === '') { $('.d19-fb').textContent = 'Vælg både et starttidspunkt og et sluttidspunkt.'; sfx('wrong'); return; }
        if (+a === 1 && +b === 2) {
          sfx('clue'); step = 2;
          $('.d19-fb').innerHTML = '<b>10:44–15:12.</b> Toget kl. 10:44 var det sidste, der kunne nå caféen kl. 11:02. Og Maja var hos hende, til hun selv tog toget kl. 15:12.';
          $('.d19-pick').classList.add('done'); box.querySelectorAll('select').forEach((s) => { s.disabled = true; });
          $('.d19-who').classList.remove('hidden'); $('.ok').textContent = 'Tjek navnene';
          return;
        }
        tries++; sfx('wrong');
        $('.d19-fb').innerHTML = +a === 2 ? 'Kl. 11:02 sad hun allerede på caféen i Herning. Hvornår måtte hun tage af sted for at nå det?'
          : +a === 0 ? 'Toget kl. 09:44 er tidligt – men et senere tog kunne også nå caféen kl. 11:02. Hvilket var det sidste?'
            : +a === 3 ? 'Kl. 11:52 tog Maja – og Lotte – lokaltoget fra Herning. Men hvornår tog Lotte af sted hjemmefra?'
              : +b === 0 ? 'Optagelsen sluttede ca. 11:32. Men kom hun hjem til julemarkedet bagefter? Se Majas rejsekort.'
                : +b === 1 ? 'Kl. 12:03 var de i Snejbjerg – men sammen. Hvornår gik Maja?' : 'Kl. 17:00 lukkede markedet. Men hvornår tog Maja toget?';
        return;
      }
      const ticked = [...box.querySelectorAll('.d19-who input:checked')].map((i) => i.value);
      const ok = ticked.length === ON_DUTY.length && ON_DUTY.every((id) => ticked.includes(id));
      if (ok) {
        sfx('solved');
        $('.d19-fb').innerHTML = '<b>Grete, Hanne, Rikke og Stine</b> stod i boderne, mens Lotte var med Maja. Og Lene … meldte afbud.';
        const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
        return;
      }
      tries++; sfx('wrong');
      const wrongLene = ticked.includes('lene');
      $('.d19-fb').innerHTML = wrongLene ? 'Lenes vagt er streget ud: "AFBUD". Hun var der ikke.' : tries >= 3 ? `Tæl de vagter, der rører båndet mellem 10:44 og 15:12. Det er ${ON_DUTY.length} af de otte.` : 'Ikke helt. Hold hver vagt op mod det gule bånd.';
    };
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = async (ok) => {
      window.removeEventListener('keydown', key, true); m.close();
      if (ok) {
        set('vagt');
        await ui.talk([
          [N(), 'Fire af dem stod i boderne, mens Lotte sad på en café i Herning med Maja. De kan ikke være hende.'],
          [N(), 'Og én havde vagt kl. 11–13 ved juledekorationerne. Hun meldte afbud. Lene.'],
        ]);
        ui.toast('Nyt udsagn til staldtavlen. Kryds ud hos Kirsten i stalden.', 5000);
      }
      resolve(true);
    };
    $('.close').onclick = () => end(false);
    band();
  });
}

// ================= Kirsten at the riding school =================
async function kirsten() {
  const say = (t) => ui.say(KIRSTEN, t, 'kirsten');
  if (!today()) return sayT(KIRSTEN, solved() ? pick(['Hun er en god pige. Hun har altid været en god pige. Pas på hende.', 'Pjevs er i sin boks. For nu.', `Den hund dér har mere hestesans end halvdelen af mine elever. ${D()}, kom her.`]) : 'Vi har lukket.', 'kirsten');
  if (!f('jytte')) return say('Stalden er lukket. Med mindre du er dyrlæge. Er du dyrlæge? … Det troede jeg ikke.').then(() => true);
  if (!f('kirsten')) {
    await ui.talk([
      [KIRSTEN, 'Vi har lukket. Med mindre du er dyrlæge. Du er ikke dyrlæge.', 'kirsten'],
      [N(), `Jeg hedder ${N()}. Jeg er fra Rigspolitiet. Jytte sendte mig.`],
      [KIRSTEN, 'Det gør Jytte, når hun vil af med nogen. Hvad vil du?', 'kirsten'],
      [N(), 'Sommeren 2006. Kom der en pige hertil? Sytten år. Alene. Med toget.'],
      [null, 'Kirsten holder op med at muge. Hun stiller greben op ad væggen og tager handskerne af, én finger ad gangen.'],
      [KIRSTEN, 'Sommeren 2006 kom der fire nye piger. Jeg spørger aldrig, hvor folk kommer fra. Det er derfor, de bliver.', 'kirsten'],
      [N(), 'Den pige, jeg leder efter, flygtede fra en mand. For fem uger siden fandt en journalist hende. Nu er journalisten forsvundet.'],
      [null, 'Lang stilhed. En hest tramper i sin boks.'],
      [KIRSTEN, 'Jeg giver dig ikke et navn. Men jeg tager heller ikke staldtavlen ned. Otte kvinder hjælper mig her. Hvis du er så klog, kan du selv finde ud af det.', 'kirsten'],
      [KIRSTEN, 'Og hvis du finder hende, så banker du på som et menneske. Ikke som politi. Er det forstået?', 'kirsten'],
    ]);
    set('kirsten'); set('tavle'); sfx('clue');
    await ui.talk([
      [KIRSTEN, 'Og nu du står der og fylder: Pjevs er stukket af. Vores shetlandspony. Han står og æder af byens juletræ, og han løber fra alle mennesker.', 'kirsten'],
      [KIRSTEN, 'Og de andre tre har ikke fået deres julegulerødder. Jytte har en pose til mig.', 'kirsten'],
    ]);
    set('pj_ask'); set('gul_ask');
    ui.toast(`Staldtavlen hænger på væggen. Find Lotte blandt de otte. <span style="color:#c9c3b2">Sidemissioner: Pjevs ved juletræet · gulerødder fra Brugsen.</span>`, 7500);
    return true;
  }
  if (sq('pjevs') && !sq('pjthanks')) { setFlag('d19_pjthanks'); await say(`Pjevs er hjemme! Med sne i pandehåret og grannåle i munden. Den hund, ${N()}. Den hund.`); return true; }
  if (f('elim') && !f('tackopen')) return tellKirsten();
  if (f('bella') && !f('adresse')) return address();
  if (!f('elim')) return say(pick(['Tavlen hænger, hvor den hænger. Jeg siger ingenting.', 'Fotoalbummet ligger på mit skrivebord. Fyrre år med heste. Kig bare. Jeg har intet at skjule.', 'Tænk dig om, før du peger på nogen. Det her er en lille by.'])).then(() => true);
  if (f('adresse') && !f('door')) return say('Engvej 3. Gå nu. Og husk, hvad jeg sagde.').then(() => true);
  return say('Godnat.').then(() => true);
}
async function tellKirsten() {
  await ui.talk([
    [N(), 'Lene. Hun kom i sommeren 2006. Hun meldte afbud til julemarkedet den 14. november – den dag sad hun med Maja. Og da politiet kom på besøg i 2019, var hun her. Men hun er ikke med på billedet.'],
    [null, 'Kirsten sætter sig på en halmballe. Hun ser pludselig ældre ud.'],
    [KIRSTEN, 'Hun kom med det sidste tog en julinat. En sportstaske og et par ridestøvler, der var for små. Hun spurgte, om hun måtte muge ud for at sove i høloftet.', 'kirsten'],
    [KIRSTEN, 'Hun sov der en hel vinter. Hun var bange for mørke biler og for blå blink. Hun græd, hver gang politiet kørte forbi. Jeg spurgte aldrig.', 'kirsten'],
    [KIRSTEN, 'Men jeg giver dig ikke hendes adresse, fordi du er klog med et skema. Hvis det er hende, så ved du, hvad der står på hendes sadelholder. Det har ingen af os nogensinde kunnet læse.', 'kirsten'],
    [null, 'Kirsten fisker en nøgle frem fra cardiganen og låser sadelrummet op.'],
  ]);
  set('tackopen'); sfx('unlock');
  if (B?.tack) B.tack.setTexture('d19_tack_o');
  if (d9.duo.S?.scene === SC) d9.duo.solid(21, 5, false);
  ui.toast('Sadelrummet er åbent. Find Lenes sadelholder.', 4500);
  return true;
}
async function address() {
  await ui.talk([
    [N(), 'B-E-L-L-A. Bella. Det var Lottes hest i Sandby. Hun har malet den på sin sadelholder i sin egen kode i tyve år.'],
    [KIRSTEN, '… Jeg troede, det var en tegning. Små kasser og prikker. Hun har det på alle sine ting. Hendes termokop, hendes hjelm, hendes julekort.', 'kirsten'],
    [KIRSTEN, 'Engvej 3. Det røde hus bag folden. Hun har ikke været her i fem uger. Ikke siden den københavnske pige stod ved hegnet.', 'kirsten'],
    [KIRSTEN, 'Nova har ikke spist ordentligt siden. Hun savner hende.', 'kirsten'],
    [KIRSTEN, 'Banker på som et menneske, ' + N() + '.', 'kirsten'],
  ]);
  set('adresse'); sfx('clue');
  ui.toast('Engvej 3: gå østpå ad gaden, forbi folden.', 5000);
  return true;
}

// ================= PUZZLE 2 · the stable board: who is Lotte? =================
const card = (c, small = false, top = null) => `<img src="${personDataURL({ ...PAL[c.id], ...(top ? { top, topDark: top } : {}), nisse: !small }, 'down', small ? 4 : 6)}" alt="">`;
function board() {
  if (!today()) return sayT(null, f('elim') || solved() ? 'Staldtavlen. Otte polaroids fra juleopvisningen. Syv af dem har du krydset ud med blyant. Kirsten har viskelæderet klar.' : 'Staldtavlen: vagtplaner, en dyrlægeregning og otte polaroids fra juleopvisningen 2025.');
  if (!f('tavle')) return sayT(null, 'Staldtavlen: vagtplaner, en dyrlægeregning og otte polaroids af kvinder i nissehuer på heste. Tal med Kirsten først.');
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>Staldtavlen · juleopvisningen 2025</h2>
      <div class="sub">Otte kvinder hjælper Kirsten. Én af dem er Lotte. Klik på en polaroid, og vælg det udsagn, der udelukker hende.</div>
      <div class="d19-board"></div>
      <div class="d19-stmts"></div>
      <div class="cf-feedback d19-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button></div>`, 'd18-modal d18-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    let open = null, misses = 0;
    const draw = () => {
      $('.d19-board').innerHTML = CANDS.map((c, i) => `<div class="d19-pol${crossed(c.id) ? ' x' : ''}${open === c.id ? ' sel' : ''}" data-c="${c.id}" style="--r:${[-3, 2, -1, 3, -2, 1, -3, 2][i]}deg">${card(c)}<b>${c.cap}</b><small>${c.since}</small>${crossed(c.id) ? '<i class="d19-cross"></i>' : ''}</div>`).join('');
      const have = STATEMENTS.filter((s) => s.have());
      $('.d19-stmts').innerHTML = `<div class="d19-sh">${open ? `Hvorfor kan <b>${CANDS.find((c) => c.id === open).name}</b> ikke være Lotte?` : 'Dine udsagn om Lotte:'}</div>`
        + have.map((s) => `<button class="d19-st${open ? ' live' : ''}" data-s="${s.id}">${s.t}</button>`).join('')
        + STATEMENTS.filter((s) => !s.have()).map(() => '<div class="d19-st locked">??? – et udsagn, du ikke har fundet endnu</div>').join('');
      box.querySelectorAll('[data-c]').forEach((el) => el.onclick = () => { if (crossed(el.dataset.c)) return; open = open === el.dataset.c ? null : el.dataset.c; sfx('click'); $('.d19-fb').textContent = ''; draw(); });
      box.querySelectorAll('[data-s]').forEach((el) => el.onclick = () => { if (open) tryCross(open, el.dataset.s); });
    };
    const tryCross = (cid, sid) => {
      const s = STATEMENTS.find((x) => x.id === sid), c = CANDS.find((x) => x.id === cid);
      if (s.hits.includes(cid)) {
        sfx('scribble'); setFlag(`d19_x_${cid}`); open = null;
        $('.d19-fb').innerHTML = `✏️ <b>${c.name}</b> er krydset ud.`;
        draw();
        if (leftCount() === 1) {
          sfx('solved');
          $('.d19-fb').innerHTML = '<b>Én polaroid er tilbage: Lene.</b> 37 år, kom i sommeren 2006, meldte afbud til julemarkedet – og var ikke med på billedet med politiet.';
          const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
        }
        return;
      }
      misses++; sfx('wrong');
      $('.d19-fb').innerHTML = cid === 'lene' ? `Det passer på Lotte. Og det passer også på Lene.` : `Det udelukker ikke ${c.name}. ${misses >= 3 ? 'Læs teksten på polaroiden igen – og tænk på, hvad du ved om Lotte.' : ''}`;
    };
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = async (ok) => {
      window.removeEventListener('keydown', key, true); m.close();
      if (ok && !f('elim')) {
        set('elim');
        await ui.talk([
          [N(), 'Lene. Brunt hår. Kom til Snejbjerg i sommeren 2006. Hun rider på Nova.'],
          [N(), `Lene, ${D()}. Lotte. Lene. Hun har beholdt en lyd af sit eget navn.`],
        ]);
        ui.toast('Fortæl Kirsten, hvem det er.', 4500);
      } else if (!ok && leftCount() > 1 && haveCount() < 4) ui.toast(haveCount() < 3 ? 'Mangler du udsagn? Spørg Jytte om julemarkedet 14/11 – og kig i Kirstens fotoalbum.' : 'Kirstens fotoalbum ligger på hendes skrivebord.', 5000);
      resolve(true);
    };
    $('.close').onclick = () => end(false);
    draw();
  });
}

// ================= PUZZLE 3 · Kirsten's photo album: the mounted police, May 2019 =================
// May 2019: summer clothes (folk skifter tøj – men sjældent hår)
const FACES = [{ id: 'kirsten', x: 18, y: 54, top: '#3f6b8a' }, { id: 'hanne', x: 34, y: 50, top: '#3f8a4a' }, { id: 'stine', x: 46, y: 64, kid: true, top: '#f2c76b' }, { id: 'rikke', x: 60, y: 52, top: '#e9ecef' }, { id: 'line', x: 76, y: 54, top: '#7a4a9a' }];
const NAMES = ['Kirsten', 'Hanne', 'Line', 'Lene', 'Rikke', 'Stine'];
function album() {
  if (!today() || f('album')) return sayT(null, f('album') || solved() ? 'Kirstens fotoalbum. Siden fra 2019 er slået op: fem smil, to betjente til hest – og en tom plads på vagtlisten.' : 'Kirstens skrivebord: regninger, en kaffekop med "VERDENS BEDSTE MORMOR" og et tykt fotoalbum.');
  if (!f('tavle')) return sayT(null, 'Kirstens skrivebord: regninger, en kaffekop med "VERDENS BEDSTE MORMOR" og et tykt fotoalbum. Det er hendes. Spørg hende først.');
  return new Promise((resolve) => {
    const hz = document.createElement('canvas'); hz.width = 28; hz.height = 22; drawHorse(hz.getContext('2d'), '#2a1a10', '#1f2f4f', false);
    const horse = hz.toDataURL();
    const cop = personDataURL({ ...PEOPLE.betjent, accent: '#d8f032' }, 'down', 4);
    const m = ui.modal(`<h2>Kirstens fotoalbum</h2>
      <div class="sub">"Politiets Ridende Afdeling på besøg · lørdag 11/5-2019 · Hele holdet! ♥" Hvem er hvem? Klik på et ansigt og derefter på et navn.</div>
      <div class="d19-album">
        <div class="d19-photo">
          <div class="d19-sky"></div><div class="d19-ground"></div>
          <div class="d19-coph" style="left:2%"><img src="${horse}" class="hz"><img src="${cop}" class="rider"></div>
          <div class="d19-coph" style="left:86%"><img src="${horse}" class="hz fl"><img src="${cop}" class="rider"></div>
          ${FACES.map((p, i) => `<button class="d19-face${p.kid ? ' kid' : ''}" data-f="${i}" style="left:${p.x}%;top:${p.y}%">${card({ id: p.id }, true, p.top)}<span></span></button>`).join('')}
        </div>
        <div class="d19-list"><b>Vagtlisten, lør 11/5-2019</b><br>(sat fast under billedet med en tegnestift)<ul>${NAMES.map((n) => `<li>${n}${n === 'Stine' ? ' (9 år, "hjælper")' : ''}</li>`).join('')}</ul></div>
      </div>
      <div class="d19-chips">${NAMES.map((n) => `<button class="btn ghost small" data-n="${n}">${n}</button>`).join('')}</div>
      <div class="d19-ref"><span>Staldtavlen til sammenligning:</span>${CANDS.filter((c) => ['hanne', 'line', 'lene', 'rikke', 'stine'].includes(c.id)).map((c) => `<span class="d19-mini">${card(c, true)}<i>${c.name}</i></span>`).join('')}<span class="d19-mini">${card({ id: 'kirsten' }, true)}<i>Kirsten</i></span></div>
      <div class="cf-feedback d19-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button><button class="btn ok">Tjek navnene</button></div>`, 'd18-modal d18-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    const label = FACES.map(() => null);
    let sel = null, tries = 0;
    const draw = () => box.querySelectorAll('.d19-face').forEach((el) => { const i = +el.dataset.f; el.classList.toggle('sel', sel === i); el.querySelector('span').textContent = label[i] || '?'; });
    box.querySelectorAll('.d19-face').forEach((el) => el.onclick = () => { sel = +el.dataset.f; sfx('click'); draw(); });
    box.querySelectorAll('[data-n]').forEach((b) => b.onclick = () => { if (sel == null) { $('.d19-fb').textContent = 'Klik først på et ansigt på billedet.'; return; } label[sel] = b.dataset.n; sfx('tick'); sel = Math.min(FACES.length - 1, sel + 1); draw(); });
    $('.ok').onclick = () => {
      if (label.some((l) => !l)) { $('.d19-fb').textContent = 'Giv alle fem ansigter et navn.'; sfx('wrong'); return; }
      const bad = FACES.filter((p, i) => label[i].toLowerCase() !== p.id).length;
      if (!bad) {
        sfx('solved');
        $('.d19-fb').innerHTML = '<b>Kirsten, Hanne, Stine, Rikke og Line.</b> Seks på vagtlisten – fem på billedet. <b>Lene er ikke med.</b>';
        const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
        return;
      }
      tries++; sfx('wrong');
      $('.d19-fb').textContent = tries >= 2 ? `${bad} står forkert. Kig på hårfarven og brillerne – folk skifter tøj, men sjældent hår.` : `${bad} af navnene passer ikke.`;
    };
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = async (ok) => {
      window.removeEventListener('keydown', key, true); m.close();
      if (ok) {
        set('album');
        await ui.talk([
          [N(), 'Lene havde vagt den dag. Men da to betjente red ind på gårdspladsen, stillede hun sig ikke op til billedet.'],
          [KIRSTEN, 'Hun var ude at muge, sagde hun. Hun mugede i to timer. Der var kun én hest i stalden den dag.', 'kirsten'],
        ]);
        ui.toast('Nyt udsagn til staldtavlen.', 4000);
      }
      resolve(true);
    };
    $('.close').onclick = () => end(false);
    draw();
  });
}

// ================= PUZZLE 4 · the tack room: the mark on Lene's saddle rack =================
const RACKS = [
  ['STINE', '♥ PJEVS ♥'], ['GRETE', '1986'], ['METTE', '★'], ['TINA', '🐴'],
  ['HANNE', 'H.'], ['RIKKE', 'R + S'], ['LINE', '⚡'], ['LENE', null],
];
async function tackDoor() {
  if (f('tackopen')) return sayT(null, 'Sadelrummet. Det dufter af læder og sadelsæbe.');
  return sayT(null, f('elim') ? 'Sadelrummet er låst. Kirsten har nøglen – i cardiganen.' : 'Sadelrummet. Låst. På døren står der: "KUN PERSONALE – OG IKKE PJEVS".');
}
function racks() {
  if (!f('tackopen')) return sayT(null, 'Sadelrummet er låst.');
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>Sadelholderne</h2>
      <div class="sub">Otte sadler, otte holdere – hver med en lille malet plade. Lenes plade har et navn. Og under navnet: fem små tegn.</div>
      <div class="d19-racks">${RACKS.map(([n, mark]) => `<div class="d19-rack${mark ? '' : ' lene'}"><div class="d19-saddle"></div><b>${n}</b><span>${mark || ['B', 'E', 'L', 'L', 'A'].map((L) => glyph(L, 'big')).join('')}</span></div>`).join('')}</div>
      <div class="d19-decode">
        <div class="d19-key"><div class="d19-kh">Lottes nøgle (fra hendes værelse i Næstved)</div><div class="d19-pieces">${[1, 2, 3, 4, 5].map((n) => `<div>${pieceSVG(n)}</div>`).join('')}</div></div>
        <div class="d19-in"><div class="d19-kh">Hvad står der?</div><div class="d19-boxes">${[0, 1, 2, 3, 4].map((i) => `<label>${glyph('BELLA'[i])}<input maxlength="1" data-i="${i}"></label>`).join('')}</div></div>
      </div>
      <div class="cf-feedback d19-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button><button class="btn ok">Læs</button></div>`, 'd18-modal d18-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    const ins = [...box.querySelectorAll('.d19-boxes input')];
    let tries = 0;
    ins.forEach((inp, i) => {
      inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); if (e.key === 'Enter') $('.ok')?.click(); if (e.key === 'Backspace' && !inp.value && i) ins[i - 1].focus(); });
      inp.addEventListener('input', () => { inp.value = inp.value.toUpperCase().slice(-1); if (inp.value && i < 4) ins[i + 1].focus(); });
    });
    $('.ok').onclick = () => {
      const w = ins.map((i) => i.value).join('');
      if (w === 'BELLA') {
        sfx('unlock');
        $('.d19-fb').innerHTML = '<b>B-E-L-L-A.</b> Lottes egne tegn: tre gitre uden prik og to med. Hun har aldrig glemt dem.';
        const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
        return;
      }
      tries++; sfx('wrong');
      if (tries >= 2 && !ins[0].value) ins[0].value = 'B';
      $('.d19-fb').textContent = tries >= 3 ? 'Det første tegn er et gitter uden prik: en kasse åben opad og til højre. Hvad elskede Lotte mest i 2006?' : 'Find hvert tegn i nøglen: et gitter (uden eller med prik), et kryds eller en cirkel.';
    };
    const key = (e) => { if (e.target.tagName === 'INPUT') return; e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = async (ok) => {
      window.removeEventListener('keydown', key, true); m.close();
      if (ok && !f('bella')) {
        set('bella'); sfx('clue');
        await ui.say(N(), `Bella. Låsen på skuffen i Næstved. "Koden er det, jeg elsker mest." … Det er hende, ${D()}.`);
        ui.toast('Fortæl Kirsten det.', 4000);
      }
      resolve(true);
    };
    $('.close').onclick = () => end(false);
    setTimeout(() => ins[0].focus(), 60);
  });
}

// ================= Engvej 3: the door =================
const MSGS = [
  ['POLITI · LUK VENLIGST OP', 'Nej. Det er præcis det, hun har været bange for i tyve år.'],
  ['JEG VED, HVAD DU SÅ VED LADEN', 'Det lyder som ham. Som en trussel. Hun ville aldrig åbne.'],
  ['DIN MOR SAVNER DIG', 'Han truede hendes mor. "Jeg ved, hvor din mor bor." Det her ville skræmme hende mere end noget andet.'],
  ['BELLA ER VERDENS BEDSTE HEST', null],
];
async function lotteDoor(ctx) {
  if (!today()) return sayT(null, solved() ? 'Engvej 3. Lyset brænder i køkkenet. Bag døren venter Lotte – og resten af historien.' : 'Et lille rødt træhus med en grøn dør.');
  if (!f('adresse')) return sayT(null, 'Et lille rødt træhus.');
  if (!f('knock')) {
    sfx('knock');
    await ui.talk([
      [null, 'Du banker på. Tre gange. Ikke for hårdt.'],
      [null, 'Ingenting. Så slukkes stearinlyset i vinduet.'],
    ]);
    SC?.tweens.add({ targets: B?.curtain, x: (B?.curtain?.x || 0) + 3, duration: 200, yoyo: true, hold: 1500 });
    await ui.talk([
      [null, 'Gardinet i det andet vindue flytter sig. Bare en centimeter.'],
      [N(), `Hun ser mig. En fremmed kvinde i mørk jakke, sent om aftenen, fem uger efter Maja. Hun lukker ikke op. Det ville jeg heller ikke.`],
      [N(), 'Jeg skal skrive til hende. Noget, kun hun kan forstå. Hun har en brevsprække.'],
    ]);
    set('knock');
  }
  if (!f('note')) return writeNote(ctx);
  return true;
}
async function writeNote(ctx) {
  for (;;) {
    const c = await ui.choose(N(), 'Hvad skriver du til en, der har været bange i tyve år?', [...MSGS.map(([t]) => `"${t}"`), 'Vent lidt']);
    if (c === MSGS.length || c == null) return true;
    if (MSGS[c][1]) { sfx('wrong'); await ui.say(N(), MSGS[c][1]); continue; }
    await ui.say(N(), 'Hendes egne ord. Første side i dagbogen. Og i hendes egen kode, så hun ved, at den, der skriver, har læst den. Det kan kun være Maja – eller nogen, Maja har sendt.');
    break;
  }
  const ok = await encode('BELLA ER VERDENS BEDSTE HEST');
  if (!ok) return true;
  set('note'); sfx('paper');
  const sc = ctx.scene;
  const n = sc.add.image(px(10), px(4) - 6, 'd19_note').setDepth(40);
  sc.tweens.add({ targets: n, y: px(3) + 6, alpha: 0, duration: 700, onComplete: () => n.destroy() });
  await ui.talk([
    [null, 'Du folder sedlen to gange og skubber den ind gennem brevsprækken. Den falder ned på en måtte derinde med et lille "tsk".'],
    [null, `Et minut. To. ${D()} sætter sig ned i sneen, helt af sig selv, og kigger på døren.`],
    [null, 'Så: en lyd af en kæde. En lås. En lås mere.'],
  ]);
  sfx('unlock');
  return opened(ctx);
}
async function opened(ctx) {
  await ui.talk([
    [null, 'Døren går op på en sprække. Kæden er stadig på. En kvinde: brunt hår med en grå stribe, en strikket trøje med hestehår på, og sedlen i hånden. Hun ryster.'],
    [LENE, 'Hvem har lært dig det?', 'lene'],
    [N(), 'Ingen. Din dagbog lærte mig det. Maja havde den – din stedfar gav hende den. Din mor viste mig nøglen. Den lå i fem stykker på dit værelse.'],
    [LENE, '… Mit værelse. Er det der stadig?', 'lene'],
    [N(), 'Hestedynen er strøget. Hun reder sengen hver uge.'],
    [null, 'Lang stilhed. Kvinden lægger hånden for munden.'],
    [LENE, 'Maja. Hun er forsvundet. Jeg så det i nyhederne. Jeg har ikke sovet siden.', 'lene'],
    [N(), `Jeg hedder ${N()}. Jeg er fra politiet – men jeg kommer alene, uden uniform. Jeg tror, manden fra laden har Maja. Og jeg tror, du er den eneste, der kan genkende ham.`],
    [null, `Hun kigger ned på ${D()}. ${D()} logrer – langsomt, forsigtigt.`],
    [LENE, 'Her hedder jeg Lene. Lene Hestbech. Ingen har sagt mit rigtige navn i tyve år.', 'lene'],
    [N(), 'Lotte.'],
    [null, 'Kæden glider af.'],
    [LOTTE, 'Kom ind. Hurtigt. Og hunden også.', 'lene'],
  ]);
  set('door'); sfx('heart');
  return finish(ctx);
}

// ---- writing in her code: click the letters in the key (or type them) ----
function encode(text) {
  return new Promise((resolve) => {
    const letters = [...text];
    const m = ui.modal(`<h2>En seddel i Lottes kode</h2>
      <div class="sub">Skriv <b>"${text}"</b> med Lottes tegn: klik på bogstavet i nøglen (eller skriv det). Mellemrum kommer af sig selv.</div>
      <div class="d19-note"></div>
      <div class="d19-key wide"><div class="d19-pieces">${[1, 2, 3, 4, 5].map((n) => `<div>${pieceSVG(n, true)}</div>`).join('')}</div></div>
      <div class="cf-feedback d19-fb"></div>
      <div class="row"><button class="btn ghost close">Læg sedlen væk</button><button class="btn ghost undo">⌫ Visk ud</button></div>`, 'd18-modal d18-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    let i = 0;
    const skip = () => { while (i < letters.length && letters[i] === ' ') i++; };
    const draw = () => {
      $('.d19-note').innerHTML = letters.map((L, k) => (L === ' ' ? '<span class="sp"></span>' : `<span class="g${k < i ? ' on' : k === i ? ' cur' : ''}">${k < i ? glyph(L) : `<em>${L}</em>`}</span>`)).join('');
    };
    const put = (L) => {
      skip(); if (i >= letters.length) return;
      if (L === letters[i]) {
        sfx('scribble'); i++; skip(); draw();
        if (i >= letters.length) {
          sfx('solved'); $('.d19-fb').innerHTML = '<b>Færdig.</b> Fire ord, i tegn, som kun to mennesker i verden kan læse: Lotte – og nu dig.';
          const row = $('.row'); row.innerHTML = '<button class="btn">Skub sedlen ind gennem brevsprækken</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
        } else $('.d19-fb').textContent = '';
      } else { sfx('wrong'); $('.d19-fb').textContent = `Det er et ${L}. Der skal stå et ${letters[i]}.`; }
    };
    box.querySelectorAll('.k.pick').forEach((g) => g.addEventListener('click', () => put(g.dataset.l)));
    $('.undo').onclick = () => { if (i > 0) { i--; while (i > 0 && letters[i] === ' ') i--; sfx('click'); draw(); } };
    const key = (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') return end(false);
      const L = e.key.length === 1 ? e.key.toUpperCase() : null;
      if (L && /[A-ZÆØÅ]/.test(L)) put(L);
      if (e.key === 'Backspace') $('.undo')?.click();
    };
    window.addEventListener('keydown', key, true);
    const end = (ok) => { window.removeEventListener('keydown', key, true); m.close(); resolve(ok); };
    $('.close').onclick = () => end(false);
    skip(); draw();
  });
}

// ================= the end: Krogh =================
async function finish(ctx) {
  if (!today() || f('end')) return true;
  sfx('beep');
  await ui.talk([
    [null, 'På dørtrinnet, før du går ind, skriver du en sms. Fem ord.'],
    [N(), '"Fundet. Engvej 3, Snejbjerg. Hun lukkede op."'],
    [null, '📱 Svaret kommer med det samme:'],
    [BOSS, '"Bliv hos hende. Ingen uniformer, ingen blink. Hassan kører derover i en civil bil og holder vagt for enden af vejen. I morgen vil jeg høre det hele. – K"', 'birgitte'],
  ]);
  set('end');
  await (ctx?.startLevel || START)?.();
  return true;
}
export async function level() { return true; }

export const CLUE = {
  day: 19,
  title: 'Et nyt navn',
  text: 'Lotte Kjær lever i Snejbjerg under navnet Lene Hestbech, Engvej 3. Hun kom med toget en julinat i 2006, og Kirsten på Snejbjerg Rideskole tog hende ind. Lørdag 14/11 meldte hun afbud til julemarkedet – hun var med Maja i Herning og hjemme i Snejbjerg til kl. 15:12. Hun går uden om uniformer. På sin sadelholder har hun malet BELLA i sin egen kode. I aften lukkede hun døren op.',
};

export async function afterSolve() {
  await ui.talk([
    [null, 'Et lille køkken. Rosetter på væggen, en kakkelovn og to kaffekopper, der ikke passer sammen. Lotte sætter kaffe over. Hendes hænder ryster.'],
    [null, `${D()} lægger sig over hendes fødder under bordet. Hun lader den ligge.`],
    [LOTTE, 'I morgen. Jeg fortæller dig det hele i morgen. Hans ansigt. Alt. I aften vil jeg bare … vide, at der sidder nogen i mit køkken.', 'lene'],
  ]);
}
export async function afterBag() {
  await ui.talk([
    [null, `I køkkenet hos Lotte tikker et ur, og ${D()} sover over hendes fødder. Ingen af jer siger meget. Det behøver I ikke.`],
    [null, 'Ved halv ti-tiden rejser hun sig og tager kopperne.'],
    [LOTTE, 'Du må gerne gå nu. Det er ikke fordi … Jeg skal bare sove én nat og vide, at døren er låst, og at jeg selv låste den. Kom tilbage i morgen. Med hunden.', 'lene'],
    [null, `For enden af Engvej holder Hassan i en civil bil med motoren slukket. Han blinker én gang med lygterne: han bliver her hele natten. Du og ${D()} når det sidste tog fra Herning kl. 22:19.`],
  ]);
}
export function recapHtml() {
  return '<p>Lotte = Lene Hestbech, Engvej 3, Snejbjerg · kom juli 2006 (Kirsten, rideskolen) · afbud til julemarkedet 14/11 · ikke med på billedet med politiet 2019 · "BELLA" i hendes kode på sadelholderen.</p>';
}

// ================= the side missions (true when handled) =================
async function side(id, dog, ctx) {
  const say = (t) => ui.say(dog ? DOG() : null, t);
  // --- Pjevs, the pony
  if (id === 'd19_pjevs' && dog && !sq('pjevs')) {
    B.pjFollow = true; sfx('wuf');
    d9.duo.pop(B.pj.x, B.pj.y, '♥', '#ff8aa0');
    await say('Vuf. Hej, lille hest. Du lugter af grannåle og dårlig samvittighed. Kom. Vi går hjem.');
    ui.toast('Pjevs følger efter dig! Før ham hjem gennem lågen til folden.', 5500);
    return true;
  }
  // --- Mis' kitten in the hay
  if (id === 'd19_kit' && dog && !sq('katgot')) {
    set('katgot'); B.carry = 'kitten'; B.kit?.destroy(); sfx('meow');
    await say('Bag halmballerne: en lille orange kugle med kæmpe øjne. Den piber. Jeg tager den forsigtigt i nakkeskindet, som mor gjorde med mig. Ikke bide. IKKE bide.');
    ui.toast('Bær killingen hjem til Mis\' kurv.', 4500);
    return true;
  }
  if (id === 'd19_basket' && dog && B.carry === 'kitten') {
    set('kat'); B.carry = null; sfx('meow');
    d9.duo.img('d19_kitten', px(23) + 5, px(8) + 1, 10 + px(8) / 1000 + 0.002);
    await ui.talk([
      [DOG(), 'Jeg lægger den i kurven. Mis slikker den. Så slikker Mis … mig. Det er mærkeligt. Det er dejligt.'],
      [STINE, `Neeej! ${D()} fandt den! Du er verdens bedste hund. Undskyld, Mis. Næstbedste.`, 'stine'],
    ]);
    sideToast('Killingen er tilbage hos Mis.');
    return true;
  }
  if (id === 'sj_mis' && !dog) return sayT(null, sq('kat') ? 'Mis ligger i kurven med sin killing. Hun spinder så højt, at man kan høre det fra den anden ende af stalden.' : 'Mis, stalkatten. Hun ligger i sin kurv og kigger uroligt mod halmballerne. Én killing mangler.');
  // --- Jytte's car key
  if (id === 'd19_keydig' && dog && !sq('keygot')) {
    set('keygot'); d9.duo.dirt(8, [0xdfe6ef, 0xc3cede, 0xf4f8fd]); sfx('dig');
    await say('Grav, grav. Under sneen ved butiksdøren: noget koldt og raslende med en rød rem. Det lugter af æbleskiver og bil.');
    ui.toast('Du har Jyttes bilnøgle. Giv den til hende i Brugsen.', 4500);
    return true;
  }
  if (id === 'jytte' && !dog && sq('keygot') && !sq('key')) return giveKey();
  // --- carrots
  if (/^sj_box[123]$/.test(id) && !dog && sq('gul_buy') && !sq(`g${id.slice(-1)}`)) return false; // (box() handles it)
  return false;
}
async function giveKey() {
  set('key'); sfx('coin');
  await ui.talk([
    [null, 'Du lægger nøglen med den røde rem på disken.'],
    [JYTTE, 'Min nøgle! Hvor … i sneen? Ved døren? Jeg har gået forbi den hundrede gange.', 'jytte'],
    [JYTTE, `Det var hunden, ikke? Det var hunden. ${D()}! Her. En æbleskive. Den er fra i lørdags, men den er god nok til en helt.`, 'jytte'],
  ]);
  sideToast('Jytte har sin bilnøgle igen.');
  return true;
}
async function box(n, name, look) {
  if (today() && sq('gul_buy') && !sq(`g${n}`)) {
    set(`g${n}`); sfx('neigh');
    const extra = n === 3 ? ' På boksdøren hænger en lille træplade. Nogen har malet fem tegn på den: kasser og prikker. Det samme som …' : '';
    await ui.say(null, `Du rækker en gulerod frem. ${name} tager den med bløde læber og knaser den, mens hun kigger på dig.${extra}`.replace('hun kigger', n === 1 ? 'han kigger' : 'hun kigger'));
    if ([1, 2, 3].every((k) => sq(`g${k}`))) { set('gul'); sideToast('Sigurd, Freja og Nova har fået deres julegulerødder.'); }
    return true;
  }
  return sayT(null, `${name}. ${look}`);
}
async function stine() {
  if (!today()) return sayT(STINE, solved() ? 'Lene kommer snart tilbage, ikke? Nova savner hende. Og jeg gør også.' : 'Hej!', 'stine');
  if (!f('kirsten')) return sayT(STINE, 'Hej! Kirsten er derovre. Hun er sur. Hun er altid sur, men hun er ikke sur-sur.', 'stine');
  if (!sq('kat_ask')) {
    await ui.talk([
      [STINE, 'Hej! Er det din hund? Den er SÅ sød. … Undskyld. Jeg har en krise.', 'stine'],
      [STINE, 'Mis har fået killinger, og én af dem er væk. Jeg kan høre den pibe et sted, men jeg kan ikke finde den. Mis bliver bare liggende i kurven og kigger.', 'stine'],
      [STINE, `Måske kan ${D()} lugte sig frem? Lad den snuse til Mis' kurv derovre.`, 'stine'],
    ]);
    set('kat_ask');
    ui.toast(`Sidemission: Gå hen til ${D()}, tryk <b>E</b>, og lad ${D()} snuse til Mis' kurv.`, 6000);
    return true;
  }
  if (f('elim') && !f('door')) return sayT(STINE, 'Hvorfor kigger du sådan på Lenes polaroid? … Lene er sød. Hun lærte mig at ride. Hun synger for hestene, når hun tror, ingen hører det.', 'stine');
  return sayT(STINE, sq('kat') ? `Mis har lagt killingen helt ind under sig. Tak, ${D()}!` : 'Kurven er derovre ved væggen. Snus, snus!', 'stine');
}

export function dogAction() {
  if (!d9.duo.S) return null;
  if (A === 'stald' && sq('kat_ask') && !sq('sm_kat') && !sq('katgot')) return { label: `Lad ${D()} snuse til Mis' kurv 👃`, run: async () => {
    sfx('sniff'); set('sm_kat');
    await ui.say(null, `${D()} stikker snuden ned i kurven. Mis hvæser. Så lader hun den snuse. Ørerne rejser sig. Nu kender ${D()} lugten: mælk, halm og en meget lille kat.`);
    ui.toast(`Tryk <b>Q</b> for at blive til ${D()}, og <b>F</b> for snusesyn. Følg det <b style="color:#c0c8ff">lyseblå</b> spor.`, 7000);
  } };
  return { label: 'Giv high five ✋', run: async () => { sfx('heart'); d9.duo.pop(d9.duo.S.d.x, d9.duo.S.d.y, '✋'); await ui.say(null, `Klask! ${D()}s pote mod din hånd. Den er kold af sne.`); } };
}

async function pjevsHome() {
  if (sq('pjevs')) return;
  set('pjevs'); B.pjFollow = false; sfx('neigh');
  const p = B.pj, sc = SC;
  sc.tweens.add({ targets: p, x: px(9), y: px(11), duration: 1100, onUpdate: () => p.setDepth(10 + p.y / 1000) });
  B.pjIt && (B.pjIt.off = true);
  await ui.talk([
    [null, 'Pjevs trisser ind gennem lågen, som om det hele var hans egen idé. Han ryster sneen af pandehåret og begynder at spise hø.'],
    [N(), `Godt gået, ${D()}. Han løb fra alle mennesker – men ikke fra dig.`],
  ]);
  sideToast('Pjevs er tilbage i folden.');
}

// ================= side mission counter, and the rosette =================
function sideToast(t) {
  sfx('clue'); d9.duo.happy?.();
  ui.toast(`${t}<br>Sidemission klaret (${sideDone()} af 4)`, 6500);
  if (sideDone() >= 3 && !sq('roset')) whenFree(SC, 1800, giveRoset);
}
async function giveRoset() {
  if (sq('roset')) return;
  const lines = A === 'stald'
    ? [[KIRSTEN, `Tre gode gerninger i min stald på én aften. Det er mere, end de fleste af mine elever når på et år. ${D()}. Kom her.`, 'kirsten']]
    : A === 'brugsen'
      ? [[JYTTE, `Kirsten ringede. Hun siger, ${D()} skal have den her. Hun siger det aldrig om nogen. Heller ikke om mennesker.`, 'jytte']]
      : [[STINE, `Vent! Kirsten siger, ${D()} skal have den her! Hun gav den sidst til en hest i 2017!`, 'stine']];
  set('roset'); sfx('heart');
  await ui.talk([...lines, [null, `🏅 ${D()} får en blå roset med lange bånd: "SNEJBJERG RIDESKOLE · ÅRETS HJÆLPER". Den sidder på hovedet, lidt skævt. Det klæder den.`]]);
  refreshDog(SC);
  SC?.updateHat?.(SC.dog);
  ui.toast(`🏅 Rosetten kan du tage af og på under <b>Skift udseende</b> i menuen.`, 7000);
}
