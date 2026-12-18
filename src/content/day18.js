// DAY 18 · Rigspolitiet → Næstved · "Stemmen" (Act III)
// Krogh said: straight down to Kasper in the basement, not past her office. She plays as herself and her dog
// again (day 9's controls: Q = switch, F = snusesyn, R = whistle / "bliv").
//   outside   Kasper's sms (d18_sms): the gate to Rundgården, not the front door
//   gaard     Rundgården: Ole, the vagtmester (d18_ole) → the basement door
//   kaelder   Kasper's lab (d18_kasper) → the USB stick [T] at his computer (d18_usb)
//             → the password: Maja's margin note, page 7 (d18_key) → put the six clips in order (d18_order)
//             → the whole recording: "Jeg hedder Lotte. Jeg lever." – the name of the man is lost in noise (d18_lotte)
//             → filter the loudspeaker in the background (d18_eq) → Maja's train ticket [T]: Herning, Sat 14/11 (d18_billet)
//             → Maja's tape from day 7 [T] at the reel-to-reel: the "click" is a bad splice. Flip and align (d18_tape)
//             → "… så stol ikke på – Rask." (d18_rask) → Krogh: the warrant is signed, tonight (d18_kendelse)
//   outside   Hassan drives her to Næstved (d18_drive)
//   skov      Skovbrynet 7, lights on: Poul Rask on crutches (d18_ankomst, d18_raskmeet)
//             → the dog finds what lives under the tarp: a marten (d18_maar) → the car up close (d18_bil):
//               a blue Saab, another plate, flat tyres, an engine heater (why the snow melted on day 15)
//             → his discharge letter (d18_papir): hip operation, in hospital 28/11–3/12 → could he have? (d18_tjek)
//             → "In July 2006 I was on Bornholm. I never saw that order." (d18_ferie) → Krogh (d18_end) → solved
// Side missions (4): Ole's kravlenisser (5 around Rundgården) · the mouse in Kasper's servers ·
//   Else's dachshund Bølle in the hedge · Rask's reading glasses in the snow. Three of them → a nissehue for her.
// Rules: Henrik is never pointed at. "Who told Henrik?" is not asked. The man's name is never heard.
import { ui } from '../ui.js';
import { state, flag, setFlag, currentDay, save } from '../state.js';
import { sfx, tapeNoise } from '../audio.js';
import { applyPlayerLook, refreshPlayer } from '../art.js';
import * as d9 from './day9.js';

const T = 16;
const N = () => state.name || 'kriminalassistent';
const D = () => state.dog?.name || 'Hunden';
const DOG = () => `${D()} 🐾`;
const KASPER = 'Kasper', OLE = 'Ole (vagtmester)', BOSS = 'Birgitte Krogh', HASSAN = 'Betjent Hassan', RASK = 'Poul Rask', ELSE = 'Else (nabo)', HB = 'Henrik Bach';
const MAJA = 'Maja (optagelse)', LOTTE = 'Lotte (optagelse)';
const solved = () => !!state.solved[18];
const f = (k) => solved() || flag(`d18_${k}`);
const sq = (k) => flag(`d18_${k}`);
const set = (k) => setFlag(`d18_${k}`);
const today = () => currentDay() === 18 && !solved();
const sayT = (...a) => ui.say(...a).then(() => true);
const px = (t) => t * T + 8;

const MAIN = ['sms', 'ole', 'kasper', 'usb', 'key', 'order', 'lotte', 'eq', 'billet', 'tape', 'rask', 'kendelse', 'drive', 'ankomst', 'raskmeet', 'maar', 'bil', 'papir', 'tjek', 'ferie', 'end'];
const SIDE_FLAGS = ['nis_ask', 'n0', 'n1', 'n2', 'n3', 'n4', 'nis', 'mus_ask', 'sm_mus', 'mus', 'bolle_ask', 'sm_bolle', 'bolle', 'bril_ask', 'brilgot', 'bril', 'nisse', 'sm_tarp'];
export const ALL_FLAGS = [...MAIN, ...SIDE_FLAGS].map((k) => `d18_${k}`);
const SIDE = ['nis', 'mus', 'bolle', 'bril'];
const sideDone = () => SIDE.filter((k) => sq(k)).length;
// ✏️ day 18 also happens in Næstved (Skovbrynet): Place.dayAt picks this script there tonight
export const ALSO = ['naestved'];

export const music = null;
export const NPCS = {
  get outside() { return PLACE === 'naestved' ? [] : f('kendelse') && !f('drive') && !solved() ? [{ id: 'betjent', name: HASSAN, x: 21, y: 8, dir: 'left' }] : []; },
  gaard: [{ id: 'ole', name: OLE, x: 10, y: 12, dir: 'right' }],
  kaelder: [{ id: 'kasper', name: KASPER, x: 3, y: 5, dir: 'down' }],
  inside: [
    { id: 'dorte', name: 'Dorte (reception)', x: 4, y: 10, dir: 'down' },
    { id: 'birgitte', name: 'Vicepolitiinspektør Krogh', x: 17, y: 3, dir: 'left' },
  ],
  get skov() {
    const l = [{ id: 'else', name: ELSE, x: 8, y: 5, dir: 'right' }];
    if (f('drive')) l.push({ id: 'rask', name: RASK, x: 15, y: 4, dir: 'down' }, { id: 'betjent', name: HASSAN, x: 3, y: 5, dir: 'right' });
    return l;
  },
};
let PLACE = null; // set by Place before NPCS are read (see onPlace below)
export function onPlace(placeId) { PLACE = placeId; }

let A = null, SC = null, B = null;
function whenFree(scene, delay, fn) {
  scene.time.delayedCall(delay, function tryIt() {
    if (SC !== scene) return;
    if (ui.busy) { scene.time.delayedCall(400, tryIt); return; }
    fn();
  });
}

// ================= the line at the top =================
export function hudText() {
  if (!today()) return null;
  const nv = SC?.placeId === 'naestved', h = ui.held?.key;
  let s;
  if (!f('kendelse')) {
    if (A === 'inside') s = 'Krogh sagde: ikke forbi kontoret. Gå ud, og brug porten til Rundgården';
    else if (A === 'outside') s = 'Porten til Rundgården er til højre for hovedindgangen';
    else if (A === 'gaard' && !f('ole')) s = 'Tal med vagtmesteren ved juletræet';
    else if (A === 'gaard' && !f('kasper')) s = 'Kælderdøren er i søjlegangen oppe til venstre (den med lampen)';
    else if (A === 'gaard') s = 'Gå ned i kælderen til Kasper';
    else if (!f('kasper')) s = 'Tal med Kasper';
    else if (!f('usb')) s = h === 'usb' ? 'Gå hen til Kaspers computer, og tryk E' : 'Tag USB-stikket frem fra tavlen [T], og gå hen til Kaspers computer';
    else if (!f('key')) s = 'Find kodeordet: "s. 7 · anden halvdel" (Kaspers computer)';
    else if (!f('order')) s = 'Sæt de seks lydfiler i rækkefølge ved lydbordet';
    else if (!f('lotte')) s = 'Afspil hele optagelsen ved lydbordet';
    else if (!f('eq')) s = 'Rens højttaleren i baggrunden ved lydbordet';
    else if (!f('billet')) s = h === 'herning' ? 'Vis togbilletten til Kasper (E ved lydbordet)' : 'Hvor kører toget fra? Tag det rigtige frem fra tavlen [T]';
    else if (!f('tape')) s = h === 'tape' ? 'Gå hen til båndoptageren, og tryk E' : 'Tag Majas bånd fra kælderen frem fra tavlen [T], og gå hen til båndoptageren';
    else s = 'Tal med Kasper';
  } else if (!f('drive')) s = A === 'outside' ? 'Hassan venter ved politibilen' : 'Hassan venter på Polititorvet. Gå op og ud';
  else if (!nv) s = 'Hassan venter i Næstved';
  else if (!f('raskmeet')) s = 'Tal med Poul Rask ved døren';
  else if (!f('maar')) s = sq('sm_tarp') ? `Skift til ${D()} [Q], tænd snusesynet [F], og følg sporet ind under bilen` : `Noget lever under presenningen. Lad ${D()} snuse til den (gå hen til ${D()}, og tryk E)`;
  else if (!f('bil')) s = 'Løft presenningen, og undersøg bilen';
  else if (!f('papir')) s = 'Tal med Rask igen';
  else if (!f('tjek')) s = 'Kunne Rask have gjort det? Tal med Rask';
  else if (!f('ferie')) s = 'Spørg Rask om ordren fra 2006';
  else s = 'Ring til Krogh (tal med Hassan)';
  return `<span class="tag">Dag 18</span> · Stemmen &nbsp;<span class="hud-where">➜ ${s}</span>`;
}
export function areaName() { return null; }

// ================= arriving =================
export function onEnter(area, scene) {
  A = area; SC = scene; PLACE = scene.placeId;
  // the dog controls: in Rundgården and the lab always, on Polititorvet and at Rask's only tonight (other evenings start there too)
  const key = scene.placeId === 'naestved' ? (area === 'skov' && today() ? 'nv_skov' : null) : ['gaard', 'kaelder'].includes(area) || (area === 'outside' && today()) ? `pg_${area}` : null;
  if (key) d9.onEnter(key, scene, () => setup(area, scene));
  else B = {};
  if (scene.placeId === 'rigspolitiet') arriveHq(area, scene);
  else if (area === 'skov') arriveSkov(scene);
}

function arriveHq(area, scene) {
  if (area === 'outside' && today() && !f('sms')) whenFree(scene, 1500, async () => {
    set('sms'); sfx('beep');
    await ui.talk([
      [null, '📱 En sms fra Kasper:'],
      [KASPER, '"Ikke hovedindgangen. Porten til Rundgården, til højre. Kælderdøren i søjlegangen, den med lampen. Ole lukker dig ind. Krogh siger: ikke forbi hendes kontor. – K"', 'kasper'],
      [N(), `USB-stikket har ligget i min inderlomme hele natten. ${D()} har sovet med hovedet på min fod. Nu skal vi høre, hvad der er på det.`],
    ]);
    ui.toast(`Du kan stadig styre ${D()} med <b>Q</b> og bruge snusesynet med <b>F</b>.`, 5500);
  });
  if (area === 'gaard' && today() && !f('ole')) whenFree(scene, 900, async () => {
    await ui.talk([
      [null, 'Rundgården. Fireogfyrre par søjler i en perfekt cirkel, og over dem kontorer med lys i vinduerne. Det føles som at stå inde i et ur.'],
      [null, 'Sneen lægger sig blødt på kalkstensfliserne. Midt i det hele står et juletræ, og under det en mand med en stige.'],
      [OLE, 'Nå! Du må være hende fra Kaspers sms. Herover, så jeg kan se dig.', 'ole'],
    ]);
  });
  if (area === 'kaelder' && today() && !f('kasper')) whenFree(scene, 700, async () => {
    await ui.talk([
      [null, 'Kælderen. Rør under loftet, en summen fra serverne og en lugt af varm elektronik og meget gammel kaffe.'],
      [null, 'Ingen vinduer. På væggen hænger en plakat med en lydbølge og et lille juletræ med USB-lyskæde.'],
      [KASPER, `${N()}! Endelig. Kom. Luk døren. Nej, vent – der er ingen dør. Bare kom.`, 'kasper'],
    ]);
  });
  if (area === 'inside' && today() && !f('kendelse')) whenFree(scene, 600, () => ui.toast('Krogh sagde: direkte ned til Kasper. Ikke forbi kontoret.', 4500));
}

function arriveSkov(scene) {
  if (!scene.textures.exists('d15_crutch')) {
    const t = scene.textures.createCanvas('d15_crutch', 10, 15), g = t.getContext(), r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    r(2, 0, 2, 15, '#8b8f99'); r(6, 1, 2, 14, '#8b8f99'); r(1, 0, 4, 2, '#3a3f4a'); r(5, 1, 4, 2, '#3a3f4a'); r(1, 6, 3, 2, '#3a3f4a'); r(5, 7, 3, 2, '#3a3f4a'); r(2, 0, 2, 1, '#eef3fa'); r(6, 1, 2, 1, '#eef3fa');
    t.refresh();
  }
  if (!f('drive')) { scene.add.image(14 * T + 10, 3 * T + 9, 'd15_crutch').setDepth(6); return; }
  // Rask is home tonight: lights in the windows, the crutches in his hands, Hassan's car in the street
  for (const x of [13, 16]) scene.addGlow(x * T + 8, 3 * T + 6, 0.7, 0.55, 0xffd27a);
  scene.addGlow(15 * T + 8, 3 * T + 10, 0.8, 0.45, 0xffe0a0);
  const rk = scene.npc('rask');
  if (rk) {
    const c = scene.add.image(rk.x + 6, rk.y + 2, 'd15_crutch').setDepth(rk.depth + 0.0002).setScale(0.8);
    const follow = () => { if (c.scene) c.setPosition(rk.x + 6, rk.y + 2).setDepth(rk.depth + 0.0002); };
    scene.events.on('postupdate', follow); scene.events.once('shutdown', () => scene.events.off('postupdate', follow));
  }
  texs(scene);
  scene.add.image(px(2) + 8, px(6) + 2, 'd18_pcar').setDepth(10 + px(6) / 1000);
  scene.addGlow(px(2), px(6) - 6, 0.5, 0.5, 0x6aa8ff);
  if (today() && !f('ankomst')) whenFree(scene, 1000, async () => {
    set('ankomst');
    await ui.talk([
      [null, 'Skovbrynet igen. Samme villaer, samme væltede oppustelige nisse. Men i aften er der lys i nummer 7.'],
      [null, 'Døren går op, før I når flisegangen. En høj, gråhåret mand står i døråbningen. Han hænger på et par albuestokke.'],
      [HASSAN, 'Det er ham. Poul Rask. Politichef i Næstved i 2006. Jeg har kendelsen her.', 'betjent'],
    ]);
  });
}

// what each area holds (called by day 9's onEnter, once the dog has a body of its own)
function setup(area, scene) {
  const { obj, img } = d9.duo, S = d9.duo.S;
  texs(scene);
  B = { carry: null };
  const zOnly = (ids) => { for (const it of scene.interactables) if (ids.includes(it.id)) { it.who = 'z'; S.objs.push(it); } };
  B.mouth = scene.add.image(0, 0, 'd18_nisse').setDepth(40).setVisible(false);

  if (area === 'outside' && scene.placeId === 'rigspolitiet') {
    zOnly(['policecar', 'bikes', 'bench', 'metro', 'xmastree', 'sign', 'pg_gate']);
    B.n0 = img('d18_nisse', px(8) + 4, px(9) - 6, 12).setVisible(sq('nis_ask') && !sq('n0'));
  }
  if (area === 'gaard') {
    zOnly(['pg_kdoor', 'pg_tree', 'pg_face', 'pg_snow']);
    // a kravlenisse between two columns (only the dog fits), one buried in the snow, one up in the tree
    S.gaps.add('6,13');
    B.n2 = img('d18_nisse', px(6) + 1, px(13) + 6, 10 + (px(13) + 21) / 1000).setVisible(sq('nis_ask') && !sq('n2'));
    obj('d18_n2', 6, 13, 'En lille nisse', { who: 'dog', when: () => sq('nis_ask') && !sq('n2') });
    S.bones.push({ x: 8, y: 13, f: 'd18_n3' });
    obj('d18_n3', 8, 13, 'Noget, der dufter', { who: 'dog', when: () => S.sniff && sq('nis_ask') && !sq('n3') });
    B.n1 = img('d18_nisse', 13 * T + 9, 11 * T - 40, 20).setVisible(sq('nis_ask') && !sq('n1'));
  }
  if (area === 'kaelder') {
    zOnly(['lab_pc', 'lab_mix', 'lab_reel', 'lab_board', 'lab_clock', 'lab_poster', 'lab_rack', 'lab_locker', 'lab_coffee', 'lab_tree', 'lab_sofa', 'lab_table', 'lab_boxes']);
    // behind the servers: a dog-sized gap, and the mouse's nest at the far end
    S.gaps.add('20,1'); S.gaps.add('20,2');
    obj('d18_nest', 20, 1, 'En rede', { who: 'dog', when: () => sq('sm_mus') && !sq('mus') });
    B.mouse = img('d18_eyes', px(20), px(1) + 3, 12).setVisible(!sq('mus'));
    if (!sq('mus')) scene.tweens.add({ targets: B.mouse, alpha: { from: 1, to: 0 }, duration: 150, yoyo: true, repeat: -1, repeatDelay: 3200 });
  }
  if (area === 'skov') {
    zOnly(['s_door', 's_mail', 's_crutch', 's_nabodoor', 's_cport']);
    for (const it of scene.interactables) if (it.id === 's_tarp') { it.who = 'z'; S.objs.push(it); }
    // under the car: only the dog fits (the marten lives there)
    S.gaps.add('19,3'); S.gaps.add('20,3');
    obj('d18_maar', 20, 3, 'Under bilen', { who: 'dog', when: () => f('raskmeet') && sq('sm_tarp') && !f('maar') });
    // Bølle in the neighbour's hedge
    S.gaps.add('5,4');
    obj('d18_bolle', 5, 4, 'Noget i hækken', { who: 'dog', when: () => sq('sm_bolle') && !sq('bolle') });
    B.bolle = img('d18_bolle', px(5), px(4) + 2, 10 + px(4) / 1000 + 0.003).setVisible(!sq('bolle')).setAlpha(0.0);
    B.tail = img('d18_tail', px(5) + 6, px(4) + 6, 10 + px(5) / 1000).setVisible(!sq('bolle') && sq('bolle_ask'));
    scene.tweens.add({ targets: B.tail, angle: { from: -25, to: 25 }, duration: 160, yoyo: true, repeat: -1 });
    if (sq('bolle')) B.home = img('d18_bolle', px(9), px(5) + 3, 10 + px(5) / 1000);
    // Rask's reading glasses, somewhere in the snow on the pavement
    S.bones.push({ x: 12, y: 5, f: 'd18_brilgot' });
    obj('d18_bril', 12, 5, 'Noget, der dufter', { who: 'dog', when: () => S.sniff && sq('bril_ask') && !sq('brilgot') });
  }

  S.ribbons = () => {
    const r = [];
    if (A === 'kaelder' && sq('sm_mus') && !sq('mus')) r.push({ col: 0xffa040, pts: [[13, 3.2], [16, 3.4], [19, 3.2], [20, 3], [20, 2], [20, 1]] });
    if (A === 'skov' && sq('sm_tarp') && !f('maar')) r.push({ col: 0xc08a4a, pts: [[17, 5.2], [18.5, 4.6], [19, 4.2], [19.5, 3.4], [20, 3]] });
    if (A === 'skov' && sq('sm_bolle') && !sq('bolle')) r.push({ col: 0xff7ab0, pts: [[8, 5.6], [7, 5.4], [6, 5.2], [5, 5], [5, 4]] });
    return r;
  };
  S.tick = () => {
    const d = S.d; if (!d) return;
    if (B.carry) B.mouth.setTexture(`d18_${B.carry}`).setPosition(d.x + (d.dir === 'left' ? -5 : 5), d.y + 3).setDepth(d.depth + 0.001).setVisible(d.visible);
    else B.mouth.setVisible(false);
    if (B.bolle && A === 'skov' && !sq('bolle')) B.bolle.setAlpha(S.sniff ? 0.9 : 0);
  };
}

function texs(scene) {
  const make = (key, w, h, list) => { if (scene.textures.exists(key)) return; const t = scene.textures.createCanvas(key, w, h), g = t.getContext(); for (const [x, y, ww, hh, c] of list) { g.fillStyle = c; g.fillRect(x, y, ww, hh); } t.refresh(); };
  // a kravlenisse: red hat, white beard, little paper legs
  make('d18_nisse', 7, 10, [[2, 0, 2, 1, '#c4232b'], [1, 1, 4, 2, '#c4232b'], [1, 3, 5, 1, '#f4f1ea'], [2, 4, 3, 2, '#f0c6a0'], [1, 5, 5, 2, '#f4f1ea'], [1, 7, 5, 1, '#c4232b'], [1, 8, 1, 2, '#2c2c33'], [5, 8, 1, 2, '#2c2c33'], [0, 6, 1, 2, '#c4232b'], [6, 6, 1, 2, '#c4232b']]);
  make('d18_eyes', 5, 2, [[0, 0, 1, 1, '#ffe04a'], [3, 0, 1, 1, '#ffe04a']]);
  make('d18_mouse', 8, 5, [[1, 1, 5, 3, '#8c8f97'], [5, 0, 2, 2, '#8c8f97'], [6, 1, 1, 1, '#16171c'], [0, 3, 1, 1, '#e8a0a8'], [2, 4, 1, 1, '#e8a0a8'], [5, 4, 1, 1, '#e8a0a8'], [5, 0, 1, 1, '#e8a0a8']]);
  make('d18_maarsp', 16, 8, [[2, 2, 9, 4, '#6b4a2e'], [10, 1, 4, 4, '#6b4a2e'], [13, 3, 2, 1, '#16171c'], [11, 2, 1, 1, '#16171c'], [10, 4, 3, 2, '#f1e0b0'], [0, 3, 3, 2, '#5a3e26'], [3, 6, 1, 2, '#4a3220'], [9, 6, 1, 2, '#4a3220']]);
  make('d18_bolle', 14, 9, [[1, 3, 10, 4, '#8a4a22'], [10, 1, 4, 4, '#8a4a22'], [12, 3, 2, 1, '#16171c'], [11, 2, 1, 1, '#16171c'], [9, 2, 2, 4, '#5e3215'], [2, 7, 1, 2, '#5e3215'], [9, 7, 1, 2, '#5e3215'], [0, 2, 2, 1, '#8a4a22'], [3, 4, 6, 1, '#c0302a']]);
  make('d18_tail', 5, 2, [[0, 0, 5, 2, '#8a4a22']]);
  make('d18_bril', 9, 4, [[0, 0, 4, 3, '#2c2c33'], [5, 0, 4, 3, '#2c2c33'], [1, 1, 2, 1, '#cfe3f2'], [6, 1, 2, 1, '#cfe3f2'], [4, 1, 1, 1, '#2c2c33']]);
  make('d18_pcar', 32, 15, [[1, 12, 30, 3, '#00000055'], [1, 5, 30, 8, '#f4f6f8'], [6, 1, 18, 5, '#f4f6f8'], [8, 2, 6, 3, '#22345a'], [15, 2, 7, 3, '#22345a'], [1, 8, 30, 2, '#1f4fa0'], [1, 10, 30, 1, '#f2d13a'], [12, 0, 6, 1, '#3b82f6'], [14, 0, 2, 1, '#ef4444'], [4, 11, 5, 4, '#16171c'], [22, 11, 5, 4, '#16171c'], [5, 12, 3, 2, '#8b8f99'], [23, 12, 3, 2, '#8b8f99']]);
}

// ================= doors =================
export function gated(door) {
  if (SC?.placeId === 'rigspolitiet' && A === 'outside' && door.to === 'inside') return today() && !f('kendelse');
  if (SC?.placeId === 'naestved' && A === 'skov' && door.to === 'outside') return today() && f('drive');
  return false;
}
export async function gate(scene, target) {
  if (target.area === 'inside') {
    await ui.say(N(), 'Krogh var meget tydelig: direkte ned til Kasper, ikke forbi hendes kontor. Porten til Rundgården er lige til højre.');
    return false;
  }
  await ui.say(HASSAN, f('end') ? 'Toget? Glem det. Jeg kører dig hjem. Sig til, når du er klar.' : 'Hey, ikke så hurtigt. Vi er ikke færdige her. Og jeg kører, ikke toget.', 'betjent');
  return false;
}

// ================= interaction =================
export async function interact(id, ctx) {
  const dog = d9.duo.isDog?.() && d9.duo.S?.scene === ctx.scene;
  if (id === 'd9_zille') return d9.interact(id, ctx);
  if (await side(id, dog, ctx)) return true;
  if (dog) return dogLine(id);
  switch (id) {
    case 'ole': return ole();
    case 'kasper': return kasper(ctx);
    case 'lab_pc': return labPc(ctx);
    case 'lab_mix': return labMix(ctx);
    case 'lab_reel': return labReel(ctx);
    case 'lab_board': return sayT(null, f('rask') ? 'Kasper har skrevet "RASK??" på tavlen og streget det ud igen. Så skrevet det igen. Med to spørgsmålstegn mere.' : 'Kaspers whiteboard: "Interview – L. · 6 filer · AES · HINT: s. 7?" og en tegning af en kat med en hovedtelefon på.');
    case 'lab_clock': return sayT(null, 'Uret over døren går fire minutter for sent. Det har det gjort, siden Kasper kom. Han siger, det er "kælder-tid".');
    case 'lab_poster': return sayT(null, 'En plakat: "LYD ER ET BEVIS · Teknisk Efterforskning". Nogen har tegnet et lille hjerte i lydbølgen.');
    case 'lab_rack': return sayT(null, sq('mus') ? 'Serverne summer roligt. Ingen genstarter. Ingen gnaver.' : 'Serverne. En af dem blinker rødt med jævne mellemrum, som om den har hikke.');
    case 'lab_gap': return sayT(null, sq('mus') ? 'Sprækken bag serverne. Kablerne er hele igen. Næsten.' : 'En smal sprække bag serverne. Langt inde: to små, blanke prikker. Alt for smalt til dig.');
    case 'lab_locker': return sayT(null, 'Bevisskabe. "Beslag 2026" står der på et af dem, og under det, med kuglepen: "IKKE kaffe".');
    case 'lab_coffee': return sayT(null, 'Kaspers kaffemaskine. Den laver én slags kaffe: "kælder". Den smager, som den lyder.');
    case 'lab_tree': return sayT(null, 'Et lille juletræ med en USB-lyskæde. Den er sat i en af serverne. "Den bruger næsten ingen strøm," siger Kasper. "Og den gør mig glad."');
    case 'lab_sofa': return sayT(null, 'En slidt sofa med en rød pude. Kasper har tydeligvis sovet her mere end én nat.');
    case 'lab_table': return sayT(null, 'Arbejdsbordet: en loddekolbe, en skruetrækker, en klippeblok til lydbånd og en halv pebernød.');
    case 'lab_boxes': if (await nisseBox()) return true; return sayT(null, 'Kasser med "BESLAG 2026" og "JULEPYNT – IKKE BESLAG". Den ene står åben.');
    case 'pg_kdoor': return sayT(null, 'En grøn kælderdør med en lampe over: "TEKNISK EFTERFORSKNING". Under det, med tusch på et stykke tape: "Kasper. Bank ikke. Kom bare ind."');
    case 'pg_tree': if (await nisseTree()) return true; return sayT(null, 'Juletræet midt i Rundgården. Det er mindst seks meter højt og fuldt af lys.');
    case 'pg_face': return sayT(null, 'Kontorerne hviler på søjlerne. Oppe på anden sal er der stadig lys hos Krogh. Du kigger hurtigt væk.');
    case 'pg_ring': return sayT(null, 'Søjlerne står i par: 44 par, 88 søjler i alt. Gården er 44 meter på tværs – næsten lige så stor som Pantheon i Rom.');
    case 'pg_snow': return sayT(null, 'En snebunke, som Ole har skovlet sammen. Den dufter svagt af … pebernødder?');
    case 'pg_gate': return sayT(null, 'Porten til Rundgården. En høj jernport med en lanterne. Herfra går en trappe op i gården.');
    case 'xmastree': if (await nisseTorv()) return true; return false;
    case 'dorte': return sayT('Dorte', today() ? 'Krogh har sagt, at jeg ikke har set dig i aften. Så det har jeg ikke. Kælderen er til venstre ud ad gården.' : ['Pebernødder? De er fra Ole. Han bager dem selv. Han siger, det er "for moralens skyld".', 'Husk julefrokosten. Ingen undskyldninger. Heller ikke en forsvundet podcaster.'][Math.floor(Math.random() * 2)], 'dorte');
    case 'birgitte': return today() ? sayT(BOSS, `${N()}. Hvad laver du her? Kælderen. Kasper. Nu.`, 'birgitte') : false;
    case 'betjent': return hassan(ctx);
    case 'rask': return rask(ctx);
    case 'else': return elseTalk();
    case 's_tarp': return tarp(ctx);
    case 's_door': return sayT(null, f('drive') ? 'Rasks hoveddør står på klem. Der dufter af kaffe og linimentsalve.' : 'Rasks hoveddør. Mørkt bag ruden.');
    case 's_crutch': return sayT(null, f('drive') ? 'Det er ikke længere albuestokkene, der står ved døren. Det er Rask, der står på dem.' : 'Et par albuestokke ved døren.');
    case 's_mail': return sayT(null, 'Postkassen: "P. RASK". Den er fuld af reklamer og et brev fra Næstved Sygehus.');
  }
  return false;
}

async function dogLine(id) {
  const L = {
    ole: 'Han lugter af pebernødder, granlugt og lidt af stige. Han er god.',
    kasper: 'Han lugter af kaffe og nervøsitet og ost. Mest ost.',
    lab_rack: 'Det summer. Og bag summen: en lille, lille lyd. Pip. PIP.',
    lab_coffee: 'Det lugter brændt. Selv jeg ville ikke drikke det.',
    lab_tree: 'Et lille træ. Det blinker. Jeg kan lide det.',
    lab_sofa: 'Puden er varm. Jeg kunne sove her. Senere.',
    pg_tree: 'Et kæmpe træ inde i en cirkel. Mennesker er mærkelige.',
    rask: 'Han lugter af gammel mand, salve og hospital. Og af en anden hund, for længe siden.',
    else: 'Hun lugter af kanel og en gravhund. Hvor er gravhunden?',
    betjent: 'Hassan. Han har kiks i lommen. Det ved jeg. Han ved, at jeg ved det.',
    s_tarp: 'Noget lever derinde. Det lugter af vildt og gammel olie. Nakkehårene rejser sig.',
  };
  return sayT(DOG(), L[id] || 'Interessant. Men der er vigtigere ting at snuse til.');
}

// ================= Ole, the vagtmester (and his kravlenisser) =================
async function ole() {
  const say = (t) => ui.say(OLE, t, 'ole');
  if (!f('ole')) {
    await ui.talk([
      [OLE, 'Ole. Vagtmester her i huset i toogtyve år. Kasper sagde, du ville komme med hunden. Han sagde også: "Hun har ikke været her." Så det har du ikke.', 'ole'],
      [OLE, 'Kælderdøren er derovre i søjlegangen, den med lampen. Han har siddet dernede siden fire i morges. Tag noget pebernødder med til ham.', 'ole'],
      [null, 'Ole rækker dig en papirpose. Den er stadig lun.'],
    ]);
    set('ole');
    await ui.talk([
      [OLE, 'Og … hvis du alligevel går rundt med den næse dér: Hvert år hænger vi kravlenisser op i Rundgården. Fem stykker. I år har nogen fra færdselsafdelingen gemt dem. Igen.', 'ole'],
      [OLE, 'De dufter af lim og pebernødder. Én er i træet, det ved jeg. Resten … rundt omkring. Hvis du finder dem, får du noget af mig.', 'ole'],
    ]);
    set('nis_ask'); showNisser();
    ui.toast('Sidemission: Find Oles fem kravlenisser (Rundgården, Polititorvet – og måske kælderen).', 6000);
    return true;
  }
  const got = [0, 1, 2, 3, 4].filter((i) => sq(`n${i}`)).length;
  if (!sq('nis') && got === 5) {
    set('nis'); sfx('clue');
    await ui.talk([
      [null, `Du lægger fem små kravlenisser i Oles hænder. En af dem er lidt våd i hjørnet (${D()}).`],
      [OLE, 'Alle fem! Det er første gang siden 2019. Færdselsafdelingen kommer til at græde.', 'ole'],
      [null, 'Ole klatrer op på stigen og hænger dem op igen: på søjlerne, i træet og én over kælderdøren.'],
    ]);
    sideToast('Oles kravlenisser hænger, hvor de skal.');
    return true;
  }
  if (sq('nis')) return sayT(OLE, solved() ? 'Fandt Kasper ud af noget? … Nej, du skal ikke fortælle mig det. Jeg er bare vagtmester. Jeg ser kun det hele.' : ['Fem nisser på plads. Nu mangler jeg bare at finde ud af, hvem der tog dem.', `Klap lige ${D()} fra mig. Bedste kollega, huset har haft i år.`][Math.floor(Math.random() * 2)], 'ole');
  return say(got ? `${got} af 5. Du er bedre til det end hele færdselsafdelingen.` : 'Én er i træet. Resten … tænk som en betjent fra færdselsafdelingen. Eller som en hund.').then(() => true);
}
function showNisser() {
  B?.n0?.setVisible(!sq('n0')); B?.n1?.setVisible(!sq('n1')); B?.n2?.setVisible(!sq('n2'));
}
async function nisseFound(i, where) {
  set(`n${i}`); sfx('paper'); B?.[`n${i}`]?.setVisible(false);
  const got = [0, 1, 2, 3, 4].filter((k) => sq(`n${k}`)).length;
  await ui.say(null, `${where} <b>Kravlenisse ${got} af 5.</b>`);
  if (got === 5) ui.toast('Alle fem kravlenisser! Giv dem til Ole i Rundgården.', 4500);
}
async function nisseTree() {
  if (!sq('nis_ask') || sq('n1')) return false;
  await nisseFound(1, 'Du rækker op mellem de nederste grene. Bag en rød kugle hænger en lille papirnisse med benene ud over grenen.');
  return true;
}
async function nisseTorv() {
  if (!sq('nis_ask') || sq('n0')) return false;
  await nisseFound(0, 'Juletræet på Polititorvet. Ved siden af den lille politihue i toppen sidder en kravlenisse og dingler med benene. Du kan lige nå den.');
  return true;
}
async function nisseBox() {
  if (!sq('nis_ask') || sq('n4')) return false;
  await nisseFound(4, 'I kassen mærket "JULEPYNT – IKKE BESLAG" ligger en kravlenisse oven på en bunke lyskæder. Nogen har sat et lille stykke tape på den: "BESLAG". Færdselsafdelingen har humor.');
  return true;
}

// ================= Kasper =================
async function kasper(ctx) {
  const say = (t) => ui.say(KASPER, t, 'kasper');
  if (!today()) return sayT(KASPER, solved() ? ['Jeg har lyttet til den hundrede gange nu. "Jeg hedder Lotte. Jeg lever." Det bliver ved med at give mig gåsehud.', 'Jeg prøver stadig at rense navnet ud af støjen. Det er væk. Filen er simpelthen ødelagt.', 'Ni år. Stadig intet vindue. Men i går hjalp jeg med at finde en levende person. Det er et godt bytte.'][Math.floor(Math.random() * 3)] : 'Hej! Kælderen er åben, men der er ikke noget nyt i aften.', 'kasper');
  if (!f('kasper')) {
    await ui.talk([
      [KASPER, 'Okay. Okay. Krogh sagde, at du har noget med til mig. Og at jeg ikke må sige det til nogen. Jeg har ikke engang sagt det til min kat.', 'kasper'],
      [N(), 'Et USB-stik fra Majas gamle studiebibliotek. Seks lydfiler, krypteret. "Interview – L."'],
      [KASPER, '… L. Som i Lotte? Nej. Lad være med at svare. Jeg vil ikke gætte. Jeg vil høre det.', 'kasper'],
      [KASPER, 'Sæt det i min computer. Den til venstre. Den med de tre skærme. Den, der ikke lugter af kaffe.', 'kasper'],
    ]);
    set('kasper');
    ui.toast('Tag USB-stikket frem fra tavlen [T], og tryk E ved Kaspers computer.', 5500);
    return true;
  }
  if (ui.held && await useEvidence(ui.held.key, 'kasper', ctx)) return true;
  if (!f('usb')) return say('Stikket. Fra tavlen. I computeren. Jeg tør ikke selv røre det – det er dit bevis.').then(() => true);
  if (!f('key')) return say('Kodeordet. "s. 7, anden halvdel." Det er et sidetal. Fandt du en bog i går?').then(() => true);
  if (!f('order')) return say('Seks filer i forkert rækkefølge. Hun har blandet dem med vilje. Lydbordet – sæt dem sammen igen.').then(() => true);
  if (!f('lotte')) return say('De står rigtigt nu. Tryk afspil. Jeg … tror, jeg skal sidde ned.').then(() => true);
  if (!f('eq')) return say('Højttaleren i baggrunden. Hvis vi skruer de rigtige frekvenser frem, kan vi måske høre, hvor de sad.').then(() => true);
  if (!f('billet')) return say('En togstation, spor 2, toget mod Skjern. Har du noget på tavlen, der passer?').then(() => true);
  if (!f('tape')) return say('Dit bånd fra kælderen på Lærkevej. Det klik til sidst. Tag det frem, og læg det i båndoptageren.').then(() => true);
  if (!f('kendelse')) return kendelse(ctx);
  return say(f('drive') ? 'Hils Rask. Eller lad være. Jeg ved ikke, hvad man gør.' : 'Hassan venter på Polititorvet. Gå nu. Jeg holder på stikket. Ingen rører det.').then(() => true);
}

// ================= PUZZLE 1 · the USB stick and the password =================
export async function useEvidence(key, target, ctx) {
  const lab = A === 'kaelder';
  if (lab && ['lab_pc', 'kasper'].includes(target) && key === 'usb') {
    if (!today() || f('usb')) return sayT(KASPER, 'Den er allerede åbnet. Den ligger trygt herinde nu.', 'kasper');
    ui.hold(null); set('usb'); sfx('beep');
    await ui.talk([
      [null, 'Kasper sætter stikket i. Tre skærme lyser op. Seks filnavne, seks hængelåse.'],
      [KASPER, 'AES-256. Uden kodeordet tager det et par hundrede år. Jeg har kaffe til tre dage.', 'kasper'],
      [KASPER, 'Men vent … hun har lagt et hint i filhovedet. Se: "HINT: s. 7 · anden halvdel."', 'kasper'],
      [N(), 'Side 7. Bogen bag reol 7. "Ét spørgsmål mere." Maja havde skrevet noget i margenen på side 7.'],
    ]);
    return password();
  }
  if (lab && ['lab_mix', 'kasper', 'lab_pc'].includes(target) && key === 'herning') {
    if (!f('eq')) return sayT(KASPER, 'En togbillet? Fin. Men hvad skal jeg med den lige nu?', 'kasper');
    if (f('billet')) return sayT(KASPER, 'Herning. Lørdag den 14. Ja. Det har vi.', 'kasper');
    ui.hold(null); set('billet'); sfx('clue');
    await ui.talk([
      [null, 'Du lægger Majas togbillet på lydbordet: København H 07:34 → Herning St. 10:41. Retur 17:19.'],
      [KASPER, 'Lørdag den 14. november. Samme dag som optagelsen. Og en højttaler, der siger "Herning Station".', 'kasper'],
      [N(), 'Hun tog toget til Herning og satte sig på en café ved stationen. Og dér sad Lotte. Hun har boet i Jylland i tyve år.'],
      [KASPER, `Lotte Kjær lever. I Herning. Eller tæt på. ${N()} … det er hende, hele sagen handler om.`, 'kasper'],
      [KASPER, 'Og nu, hvor vi er i gang. Dit bånd. Det fra kælderen på Lærkevej. Må jeg høre det igen?', 'kasper'],
    ]);
    ui.toast('Tag Majas bånd frem fra tavlen [T], og tryk E ved båndoptageren.', 5500);
    return true;
  }
  if (lab && ['lab_reel', 'kasper'].includes(target) && key === 'tape') {
    if (!f('billet')) return sayT(KASPER, 'Båndet fra kælderen? Gem det et øjeblik. Én ting ad gangen, ellers går jeg i stykker.', 'kasper');
    if (f('tape')) return sayT(KASPER, 'Det er splejset nu. "Stol ikke på Rask." Jeg vil ikke høre det igen.', 'kasper');
    ui.hold(null);
    return splice(ctx);
  }
  if (lab && target === 'lab_pc' && key === 'kucard') return sayT(KASPER, 'Majas studiekort. Søde billede. Men stikket, ikke kortet.', 'kasper');
  if (A === 'skov' && ['rask', 's_tarp'].includes(target)) {
    if (key === 'tape') return sayT(N(), 'Nej. Det bånd spiller jeg ikke for ham. Ikke endnu.');
    if (key === 'carbon') return sayT(RASK, 'Den ordre. Jeg har hørt om den. Jeg har aldrig set den. Læg den væk, jeg kan alligevel ikke læse uden briller.', 'rask');
    return sayT(RASK, 'Hvad skal jeg med det? Jeg står på to pinde og har en ny hofte. Sig, hvad du vil.', 'rask');
  }
  return false;
}

const WORDS = ['Spørg', 'ikke', 'om', 'det', 'du', 'vil', 'vide', 'de', 'sige', 'aldrig', 'hvem', 'sandheden', 'om', 'det'];
const KEY = ['Spørg', 'om', 'det', 'de', 'ikke', 'vil', 'sige'];
function password() {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>Kodeord</h2>
      <div class="sub">Filhovedet siger: <b>HINT: s. 7 · anden halvdel</b>. Byg Majas sætning af ordene (klik på et ord for at tage det tilbage).</div>
      <div class="d18-term"><div class="d18-term-h">interview_L.aes · krypteret · 6 filer</div><div class="d18-pw"><span class="d18-pwlbl">kodeord:</span><div class="d18-built"></div></div></div>
      <div class="d18-words"></div>
      <div class="cf-feedback d18-fb"></div>
      <div class="row"><button class="btn ghost niels hidden">📞 Ring til Niels Ploug</button><button class="btn ghost clear">Ryd</button><button class="btn ghost close">Luk</button><button class="btn ok">Lås op</button></div>`, 'd18-modal');
    const box = m.box, $ = (q) => box.querySelector(q);
    const built = [], used = new Set();
    let tries = 0;
    const draw = () => {
      $('.d18-built').innerHTML = built.map((w, i) => `<button class="d18-w on" data-b="${i}">${WORDS[w]}</button>`).join('') || '<span class="d18-cursor">_</span>';
      $('.d18-words').innerHTML = WORDS.map((w, i) => `<button class="d18-w" data-i="${i}" ${used.has(i) ? 'disabled' : ''}>${w}</button>`).join('');
      box.querySelectorAll('[data-i]').forEach((b) => b.onclick = () => { const i = +b.dataset.i; used.add(i); built.push(i); sfx('tick'); draw(); });
      box.querySelectorAll('[data-b]').forEach((b) => b.onclick = () => { const i = +b.dataset.b; used.delete(built[i]); built.splice(i, 1); sfx('click'); draw(); });
    };
    $('.clear').onclick = () => { built.length = 0; used.clear(); draw(); };
    $('.ok').onclick = async () => {
      const phrase = built.map((i) => WORDS[i]);
      if (phrase.join(' ') === KEY.join(' ')) {
        sfx('unlock');
        $('.d18-fb').innerHTML = '<b>🔓 Låst op.</b> Seks filer. Men navnene er blandet sammen.';
        const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>';
        row.firstChild.onclick = () => end(true); row.firstChild.focus();
        return;
      }
      tries++; sfx('wrong');
      const first = phrase.join(' ') === ['Spørg', 'ikke', 'om', 'det', 'du', 'vil', 'vide'].join(' ');
      $('.d18-fb').innerHTML = first ? '❌ Det er den <b>første</b> halvdel af sætningen. Hintet siger: anden halvdel.' : `❌ Forkert kodeord. ${tries >= 2 ? 'Kasper: "Bibliotekaren! Han har bogen. Ring til ham."' : 'Kasper: "Hun skrev i margenen på side 7. Kan du huske det?"'}`;
      if (tries >= 2) $('.niels').classList.remove('hidden');
    };
    $('.niels').onclick = () => {
      sfx('ring');
      $('.d18-fb').innerHTML = '📞 <b>Niels Ploug:</b> "Det er efter lukketid. … Side 7. Ja. Her står med kuglepen, hvilket er hærværk: <i>Spørg ikke om det, du vil vide. Spørg om det, de ikke vil sige.</i> Godnat."';
    };
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = async (ok) => {
      window.removeEventListener('keydown', key, true); m.close();
      if (ok) {
        set('key');
        await ui.talk([
          [KASPER, '"Spørg om det, de ikke vil sige." … Hun var god, hva\'?', 'kasper'],
          [KASPER, 'Men se filnavnene: del1 til del6. De står ikke i rækkefølge. Del 1 starter midt i en sætning. Hun har blandet dem.', 'kasper'],
          [N(), 'Så den, der stjal ét stik, ikke ville få historien. Kan vi sætte dem sammen?'],
          [KASPER, 'Lydbordet. Lyt til hver fil. Hendes optager lavede to sekunders overlap mellem filerne – slutningen af én er starten på den næste.', 'kasper'],
        ]);
        ui.toast('Gå hen til lydbordet, og sæt filerne i rækkefølge.', 5000);
      }
      resolve(true);
    };
    $('.close').onclick = () => end(false);
    draw();
  });
}
async function labPc(ctx) {
  if (!today()) return sayT(null, 'Kaspers tre skærme. På den midterste: en pause-skærm med en kat i en rumdragt.');
  if (!f('kasper')) return sayT(null, 'Tre skærme og et tastatur fuldt af krummer. Tal med Kasper først.');
  if (!f('usb')) return sayT(KASPER, 'Stikket! Fra tavlen [T]. Tag det frem, og hold det i hånden.', 'kasper');
  if (!f('key')) return password();
  return sayT(null, 'Seks filer, låst op. Kasper har lavet en mappe, der hedder "LOTTE?". Spørgsmålstegnet er nyt.');
}

// ================= PUZZLE 2 · the six clips in the right order =================
// Chronological order; `file` is the name she sees (the files are shuffled). The first line of each clip
// repeats the end of the one before (Maja's recorder overlapped two seconds).
const CLIPS = [
  { file: 3, len: '03:05', lines: [['', '[klik · en kop sættes ned · snak og kaffemaskiner i baggrunden]'], ['M', 'Optagelse. Lørdag den 14. november. Jeg har lovet ikke at sige, hvor vi sidder.'], ['', '[en højttaler i baggrunden, utydelig]'], ['M', 'Du bestemmer, hvornår vi stopper. Du må gerne lade være med at svare.'], ['M', 'Bare start med dit navn.']] },
  { file: 6, len: '05:19', lines: [['M', '… start med dit navn.'], ['L', 'Jeg hedder Lotte.'], ['', '[pause · fem sekunder]'], ['L', 'Jeg lever.'], ['M', 'Du er min kusine. Hele familien har troet, du var død i tyve år. Jeg troede det også.'], ['L', 'Jeg ved det. Undskyld. Jeg har heddet noget andet og boet et andet sted. Men jeg hedder Lotte.'], ['M', 'Hvorfor tog du af sted?'], ['L', 'Det startede den sommer. Lørdag den 8. juli.']] },
  { file: 1, len: '04:12', lines: [['L', '… Lørdag den 8. juli.'], ['L', 'Jeg cyklede forbi laden nord for landevejen. Der holdt en bil uden lys. Og en mand med en skovl.'], ['L', 'Han havde uniform på. Politiuniform. Han gravede noget ned ved laden.'], ['M', 'Så han dig?'], ['L', 'Ikke den dag. Men en uge senere gjorde han.']] },
  { file: 4, len: '07:51', lines: [['L', '… en uge senere gjorde han.'], ['L', 'Den 15. juli. Det var nat. Han var der igen – og nu gravede han det op.'], ['', '[et tog bremser i baggrunden]'], ['L', 'Han tog fat i min cykel. Han sagde: "Hvis du siger ét ord, så ved jeg, hvor din mor bor."'], ['L', 'Jeg cyklede hjem, tog mine sparepenge og det første tog. Samme nat. Jeg har aldrig været i Sandby siden.'], ['M', 'Ved du, hvem han var?'], ['L', 'Nej. Jeg har aldrig set hans navn.']] },
  { file: 2, len: '06:38', lines: [['L', '… aldrig set hans navn.'], ['L', 'Kun hans ansigt. Hvis jeg så ham igen, ville jeg vide det. Med det samme.'], ['M', 'Så skaffer jeg et billede. En gammel kilde fra politiet har lovet at finde et foto fra 2006.'], ['L', 'Og hvis det er ham?'], ['M', 'Så er afsnit 48 ikke en podcast længere. Så er det en anmeldelse.'], ['', '[stole skraber · skridt · en dør]']] },
  { file: 5, len: '02:44', lines: [['', '[skridt · en dør]'], ['', '[vind · Maja er alene]'], ['M', 'Note til mig selv. Hun gik for et kvarter siden. Hun rystede, da hun gik.'], ['M', 'Jeg tror, jeg ved, hvem manden er. Han var chef dengang. Han hed —'], ['', '[STØJ · filen er beskadiget fra 02:31 og frem]']] },
];
const byFile = [1, 2, 3, 4, 5, 6].map((n) => CLIPS.findIndex((c) => c.file === n));
const who = (s) => (s === 'M' ? 'Maja' : s === 'L' ? 'L.' : '');
const clipHtml = (c) => c.lines.map(([s, t]) => (s ? `<p><b>${who(s)}:</b> ${t}</p>` : `<p class="d18-sfx">${t}</p>`)).join('');
const firstLine = (c) => c.lines[0][1], lastLine = (c) => c.lines[c.lines.length - 1][1];

async function labMix(ctx) {
  if (!today()) return sayT(null, f('lotte') || solved() ? 'Lydbordet. På skærmen står de seks filer i den rigtige rækkefølge. Den sidste ender i et gråt felt: STØJ.' : 'Lydbordet. Fadere, knapper og en lille lampe, der lyser rødt, når noget optager.');
  if (!f('key')) return sayT(null, f('kasper') ? 'Lydbordet. Det er tomt, indtil filerne er låst op.' : 'Kaspers lydbord. Rør ikke noget uden Kasper.');
  if (!f('order')) return orderClips(ctx);
  if (!f('lotte')) return playAll(ctx);
  if (!f('eq')) return equalizer(ctx);
  if (!f('billet')) return sayT(KASPER, '"Velkommen til Herning Station." Har du noget på tavlen fra Herning?', 'kasper');
  return sayT(null, 'Lydbordet. Kasper har lagt en hovedtelefon over den sidste fil, som om den skulle holdes varm.');
}

function orderClips(ctx) {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>Lydbordet · seks filer</h2>
      <div class="sub">Lyt til hver fil (▶). Træk dem så i rækkefølge: klik på en fil, og derefter på en plads på tidslinjen. Slutningen af én fil er starten på den næste.</div>
      <div class="d18-mix">
        <div class="d18-clips"></div>
        <div class="d18-player"><div class="d18-wave"><canvas width="520" height="54"></canvas></div><div class="d18-trans"><p class="d18-sfx">Vælg en fil, og tryk ▶.</p></div></div>
        <div class="d18-line"></div>
      </div>
      <div class="cf-feedback d18-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button><button class="btn ok">Afspil i rækkefølge</button></div>`, 'd18-modal d18-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    const slots = [null, null, null, null, null, null], heard = new Set();
    let sel = null, tries = 0, wrongMarks = new Set(), anim = null;
    const cv = $('canvas'), g = cv.getContext('2d');
    const wave = (seed, live) => {
      g.clearRect(0, 0, 520, 54);
      for (let x = 0; x < 520; x += 3) {
        const a = Math.abs(Math.sin(x * 0.031 + seed) * Math.sin(x * 0.007 + seed * 2) + (live ? (Math.random() - 0.5) * 0.4 : 0));
        const h = 4 + a * 22;
        g.fillStyle = live ? '#7ac8f0' : '#3a5a7a'; g.fillRect(x, 27 - h, 2, h * 2);
      }
    };
    const play = (ci) => {
      cancelAnimationFrame(anim); heard.add(ci); sfx('click');
      const c = CLIPS[ci], tr = $('.d18-trans');
      tr.innerHTML = `<div class="d18-now">▶ interview_L_del${c.file}.m4a · ${c.len}</div>`;
      let k = 0, last = 0;
      tapeNoise(0.25); ctx.scene.labPlay?.(true);
      const step = (t) => {
        wave(c.file, true);
        if (t - last > 900 && k < c.lines.length) { last = t; const [s, txt] = c.lines[k++]; tr.insertAdjacentHTML('beforeend', s ? `<p><b>${who(s)}:</b> ${txt}</p>` : `<p class="d18-sfx">${txt}</p>`); tr.scrollTop = 1e4; sfx(s ? 'tick' : 'paper'); }
        if (k < c.lines.length || t - last < 900) anim = requestAnimationFrame(step);
        else { tapeNoise(0); ctx.scene.labPlay?.(false); wave(c.file, false); drawClips(); }
      };
      anim = requestAnimationFrame(step);
    };
    const drawClips = () => {
      $('.d18-clips').innerHTML = [1, 2, 3, 4, 5, 6].map((n) => {
        const ci = byFile[n - 1], placed = slots.includes(ci), c = CLIPS[ci];
        return `<div class="d18-clip${sel === ci ? ' sel' : ''}${placed ? ' placed' : ''}" data-c="${ci}"><button class="d18-play" data-p="${ci}">▶</button><div><b>del${n}</b> <span>${c.len}</span>${heard.has(ci) ? `<small>starter: "${firstLine(c).slice(0, 34)}…"<br>slutter: "…${lastLine(c).slice(-34)}"</small>` : '<small>ikke hørt endnu</small>'}</div></div>`;
      }).join('');
      $('.d18-line').innerHTML = slots.map((ci, i) => `<button class="d18-slot${ci == null ? '' : ' full'}${wrongMarks.has(i) ? ' bad' : ''}" data-s="${i}"><i>${i + 1}</i>${ci == null ? '–' : `del${CLIPS[ci].file}`}</button>`).join('');
      box.querySelectorAll('[data-p]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); play(+b.dataset.p); });
      box.querySelectorAll('[data-c]').forEach((b) => b.onclick = () => { sel = +b.dataset.c; sfx('click'); drawClips(); });
      box.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => {
        const i = +b.dataset.s;
        if (sel == null) { if (slots[i] != null) { slots[i] = null; wrongMarks.delete(i); sfx('click'); drawClips(); } return; }
        const old = slots.indexOf(sel); if (old >= 0) slots[old] = null;
        slots[i] = sel; wrongMarks.delete(i); sel = null; sfx('tick'); drawClips();
      });
    };
    $('.ok').onclick = () => {
      if (slots.some((s) => s == null)) { $('.d18-fb').textContent = 'Alle seks pladser skal have en fil.'; sfx('wrong'); return; }
      if (slots.every((ci, i) => ci === i)) {
        cancelAnimationFrame(anim); tapeNoise(0); sfx('solved');
        $('.d18-fb').innerHTML = '<b>Overlappene passer.</b> Seks filer, én optagelse: 29 minutter og 49 sekunder.';
        const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
        return;
      }
      tries++; sfx('wrong');
      wrongMarks = new Set(slots.map((ci, i) => (ci === i ? -1 : i)).filter((i) => i >= 0));
      $('.d18-fb').innerHTML = tries >= 2 ? `${wrongMarks.size} filer står forkert (markeret med rødt). Lyt efter de sidste ord i én fil, og find den, der starter med dem.` : 'Kasper: "Det lyder som en podcast klippet af en kat. Prøv igen."';
      if (tries < 2) wrongMarks.clear();
      drawClips();
    };
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = (ok) => {
      window.removeEventListener('keydown', key, true); cancelAnimationFrame(anim); tapeNoise(0); ctx.scene.labPlay?.(false); m.close();
      if (ok) { set('order'); ui.toast('Afspil hele optagelsen ved lydbordet.', 4000); }
      resolve(true);
    };
    $('.close').onclick = () => end(false);
    drawClips(); wave(0, false);
  });
}

async function playAll(ctx) {
  await ui.say(null, 'Kasper sætter sig på kanten af sofaen. Du trykker afspil. Højttalerne knitrer.');
  ctx.scene.labPlay?.(true); tapeNoise(0.12);
  const seen = new Set();
  const lines = [];
  CLIPS.forEach((c, i) => c.lines.forEach(([s, t], k) => {
    if (i > 0 && k === 0) return; // the overlap
    const key = s + t; if (seen.has(key)) return; seen.add(key);
    lines.push(s === 'M' ? [MAJA, t, 'maja'] : s === 'L' ? [LOTTE, t, 'lotte'] : [null, `<i>${t}</i>`]);
  }));
  await ui.talk(lines);
  tapeNoise(0); ctx.scene.labPlay?.(false); sfx('wrong');
  set('lotte');
  await ui.talk([
    [null, 'Stilhed. Kun serverne summer.'],
    [KASPER, '… "Jeg hedder Lotte. Jeg lever."', 'kasper'],
    [N(), 'Lotte Kjær. Pigen fra Sandby. Majas kusine. Hun forsvandt ikke. Hun flygtede.'],
    [KASPER, 'Og navnet. Han hed — og så støj. Filen er ødelagt lige dér. Ikke klippet. Bare … ødelagt. Det er som om, universet hader os.', 'kasper'],
    [N(), '"Han var chef dengang." Maja troede, hun vidste, hvem det var.'],
    [KASPER, 'Vent. Der er noget andet. Højttaleren i baggrunden i første fil. Hvis jeg filtrerer stemmerne væk … måske kan vi høre, hvor de sad.', 'kasper'],
  ]);
  ui.toast('Rens højttaleren i baggrunden ved lydbordet.', 4500);
  return true;
}

// ================= PUZZLE 3 · the loudspeaker in the background =================
const ANNOUNCE = 'Velkommen til Herning Station. Toget mod Skjern kører fra spor 2.';
function equalizer(ctx) {
  return new Promise((resolve) => {
    const TGT = { lo: 300, hi: 3400, ns: 65 };
    const m = ui.modal(`<h2>Støjfilter</h2>
      <div class="sub">Under stemmerne i første fil er der en højttaler. Skru frekvenserne, til den bliver tydelig. Stemmer ligger lavt, sus ligger højt – højttaleren ligger midt imellem.</div>
      <div class="d18-eq"><canvas width="520" height="90"></canvas>
        <label><span>Lavt filter (Hz)</span><input type="range" class="lo" min="20" max="1000" value="60"><b class="lov"></b></label>
        <label><span>Højt filter (Hz)</span><input type="range" class="hi" min="1000" max="8000" value="7600"><b class="hiv"></b></label>
        <label><span>Støjfjerner (%)</span><input type="range" class="ns" min="0" max="100" value="5"><b class="nsv"></b></label>
        <div class="d18-ann"></div><div class="d18-clar"></div>
      </div>
      <div class="row"><button class="btn ghost close">Luk</button><button class="btn ok" disabled>Det er den</button></div>`, 'd18-modal d18-wide');
    const box = m.box, $ = (q) => box.querySelector(q), cv = $('canvas'), g = cv.getContext('2d');
    const noiseMap = [...ANNOUNCE].map((_, i) => (Math.sin(i * 12.9898) * 43758.5453) % 1).map((v) => Math.abs(v));
    let clar = 0, raf = null;
    const calc = () => {
      const lo = +$('.lo').value, hi = +$('.hi').value, ns = +$('.ns').value;
      $('.lov').textContent = lo; $('.hiv').textContent = hi; $('.nsv').textContent = ns;
      const e1 = Math.min(1, Math.abs(lo - TGT.lo) / 500), e2 = Math.min(1, Math.abs(hi - TGT.hi) / 3500), e3 = Math.min(1, Math.abs(ns - TGT.ns) / 60);
      clar = Math.max(0, 1 - (e1 * 0.36 + e2 * 0.4 + e3 * 0.34) * 1.15);
      const gl = '▒░#%&@?*';
      $('.d18-ann').innerHTML = `🔊 "${[...ANNOUNCE].map((ch, i) => (ch === ' ' ? ' ' : noiseMap[i] < clar * 1.05 - 0.05 ? ch : gl[(i * 7) % gl.length])).join('')}"`;
      $('.d18-clar').innerHTML = `Tydelighed <span style="width:${Math.round(clar * 100)}%"></span>`;
      $('.ok').disabled = clar < 0.9;
      tapeNoise(0.05 + (1 - clar) * 0.3);
    };
    const drawSpec = (t) => {
      const lo = +$('.lo').value, hi = +$('.hi').value;
      g.clearRect(0, 0, 520, 90);
      for (let i = 0; i < 64; i++) {
        const fq = 20 * Math.pow(400, i / 63), inBand = fq >= lo && fq <= hi;
        const voice = Math.exp(-Math.pow(Math.log(fq / 160), 2)) * 0.9, ann = Math.exp(-Math.pow(Math.log(fq / 1200), 2) * 3) * 0.7, hiss = Math.min(1, fq / 6000) * 0.8;
        const v = (voice + ann + hiss * (1 - +$('.ns').value / 120)) * (0.75 + Math.sin(t / 120 + i) * 0.25);
        g.fillStyle = inBand ? (Math.abs(fq - 1200) < 700 ? '#facc15' : '#7ac8f0') : '#2c3442';
        g.fillRect(i * 8 + 2, 88 - v * 60, 6, v * 60);
      }
      g.fillStyle = '#facc1544'; g.fillRect(0, 0, 520, 2);
      raf = requestAnimationFrame(drawSpec);
    };
    box.querySelectorAll('input').forEach((i) => i.oninput = calc);
    $('.ok').onclick = () => {
      sfx('clue'); tapeNoise(0);
      $('.d18-ann').innerHTML = `🔊 "${ANNOUNCE}"`;
      const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
    };
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = async (ok) => {
      window.removeEventListener('keydown', key, true); cancelAnimationFrame(raf); tapeNoise(0); m.close();
      if (ok) {
        set('eq');
        await ui.talk([
          [KASPER, '"Velkommen til Herning Station. Toget mod Skjern kører fra spor 2." Ha! Hun lovede ikke at sige, hvor de sad. Højttaleren gjorde det for hende.', 'kasper'],
          [N(), 'Herning. Hvorfor kender jeg …'],
        ]);
        ui.toast('Har du noget fra Herning på tavlen? Tag det frem [T], og vis det til Kasper.', 5500);
      }
      resolve(true);
    };
    $('.close').onclick = () => end(false);
    calc(); raf = requestAnimationFrame(drawSpec);
  });
}

// ================= PUZZLE 4 · the tape from day 7: the "click" is a bad splice =================
async function labReel(ctx) {
  if (!today() || f('tape')) return sayT(null, f('tape') ? 'Båndoptageren. Majas bånd er splejset med et lille stykke hvid tape. Kasper har skrevet "RØR IKKE" på det.' : 'En gammel spolebåndoptager fra 1970\'erne. Kasper siger, den lyder bedre end alt, der er lavet siden.');
  if (!f('billet')) return sayT(KASPER, 'Den gamle båndoptager? Den skal vi bruge om lidt. Én ting ad gangen.', 'kasper');
  return sayT(KASPER, 'Dit bånd fra kælderen på Lærkevej. Tag det frem fra tavlen [T], så lægger vi det i.', 'kasper');
}
function splice(ctx) {
  return new Promise((resolve) => {
    (async () => {
      await ui.talk([
        [null, 'Kasper lægger Majas bånd i. Det spiller, som det gjorde i kælderen: "Jeg ved ikke, hvem du er. Men hvad du end gør – så stol ikke på –" KLIK.'],
        [KASPER, 'Hør. Det klik. Det er ikke en optager, der slukker. Det er en splejsning. Båndet er knækket og klistret sammen igen – skævt.', 'kasper'],
        [KASPER, 'Der er tre sekunder mere bag tapen. Men det sidste stykke sidder forkert. Vi skal splejse det om.', 'kasper'],
      ]);
      const target = 18 + Math.floor(Math.random() * 60);
      const m = ui.modal(`<h2>Splejsning</h2>
        <div class="sub">Det sidste stykke bånd sidder forkert. Ret det: vend det, hvis det sidder omvendt, og skub det, til lydsporet fortsætter, hvor det første stykke slutter.</div>
        <div class="d18-tape"><canvas width="560" height="120"></canvas>
          <label><span>Skub stykket</span><input type="range" class="sh" min="0" max="100" value="96"></label>
          <div class="d18-tbtns"><button class="btn ghost flip">⇄ Vend stykket</button><span class="d18-meter">Overgang <i><span></span></i></span></div>
          <div class="d18-say"></div>
        </div>
        <div class="row"><button class="btn ghost close">Luk</button><button class="btn ok" disabled>Splejs og afspil</button></div>`, 'd18-modal d18-wide');
      const box = m.box, $ = (q) => box.querySelector(q), cv = $('canvas'), g = cv.getContext('2d');
      let flipped = true, fit = 0;
      const sig = (x) => Math.sin(x * 0.09) * 0.6 + Math.sin(x * 0.23 + 1) * 0.3 + Math.sin(x * 0.041) * 0.4;
      const draw = () => {
        const sh = +$('.sh').value, left = 260 + (sh - target) * 2.2;
        g.fillStyle = '#141a26'; g.fillRect(0, 0, 560, 120);
        // the first piece (fixed): "… så stol ikke på –"
        g.fillStyle = '#3a2a1e'; g.fillRect(0, 40, 260, 40);
        for (let x = 0; x < 260; x += 2) { const v = sig(x + 400) * 16; g.fillStyle = '#e8b85a'; g.fillRect(x, 60 - Math.abs(v), 1, Math.abs(v) * 2); }
        // the loose piece: its own sound, placed where she pushes it (and backwards until she flips it)
        g.fillStyle = '#4a3828'; g.fillRect(Math.max(0, left), 40, 300, 40);
        for (let x = 0; x < 300; x += 2) {
          const sx = left + x; if (sx < 0 || sx > 560) continue;
          const v = sig(660 + (flipped ? 299 - x : x)) * 16;
          g.fillStyle = flipped ? '#c97a5a' : '#e8b85a'; g.fillRect(sx, 60 - Math.abs(v), 1, Math.abs(v) * 2);
        }
        g.fillStyle = '#f4f1ea'; g.fillRect(258, 36, 4, 48); // where the tape broke
        g.fillStyle = '#9aa3ad'; g.font = '14px VT323, monospace'; g.fillText('"… så stol ikke på –"', 8, 26); g.fillText(flipped ? '"… ksaR" (baglæns?)' : '"…"', Math.max(270, left + 10), 26);
        fit = flipped ? 0 : Math.max(0, 1 - Math.abs(sh - target) / 16);
        $('.d18-meter span').style.width = `${Math.round(fit * 100)}%`;
        $('.ok').disabled = fit < 0.87;
      };
      $('.sh').oninput = () => { sfx('tick'); draw(); };
      $('.flip').onclick = () => { flipped = !flipped; sfx('paper'); $('.d18-say').textContent = flipped ? 'Kasper: "Nu sidder den baglæns igen."' : 'Kasper: "Sådan. Nu vender den rigtigt. Skub den på plads."'; draw(); };
      $('.ok').onclick = async () => {
        sfx('unlock');
        $('.d18-say').innerHTML = 'Kasper sætter et lille stykke hvid tape over samlingen og trykker afspil.';
        const row = $('.row'); row.innerHTML = '<button class="btn">Lyt</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
      };
      const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
      window.addEventListener('keydown', key, true);
      const end = async (ok) => {
        window.removeEventListener('keydown', key, true); m.close();
        if (ok) await reveal(ctx);
        resolve(true);
      };
      $('.close').onclick = () => end(false);
      $('.d18-say').textContent = 'Kasper: "Hør, hvordan det lyder baglæns. Det sidste stykke sidder omvendt."';
      draw();
    })();
  });
}
async function reveal(ctx) {
  set('tape');
  ctx.scene.labPlay?.(true); tapeNoise(0.15);
  await ui.talk([
    [MAJA.replace('optagelse', 'bånd'), 'Jeg ved ikke, hvem du er. Men hvad du end gør – så stol ikke på …', 'maja'],
    [null, '<i>[en lille pause · båndet knitrer]</i>'],
    [MAJA.replace('optagelse', 'bånd'), '… Rask.', 'maja'],
  ]);
  tapeNoise(0); ctx.scene.labPlay?.(false);
  set('rask'); sfx('wrong');
  await ui.talk([
    [null, 'Ingen af jer siger noget i lang tid.'],
    [KASPER, '"Stol ikke på Rask." Poul Rask. Manden på ordren. "Han var chef dengang."', 'kasper'],
    [N(), 'Maja vidste det. Eller troede hun vidste det.'],
    [null, '📱 Din telefon ringer. Krogh.'],
  ]);
  return kendelse(ctx);
}

// ================= Krogh: the warrant =================
async function kendelse() {
  if (f('kendelse')) return true;
  sfx('ring');
  await ui.talk([
    [BOSS, `${N()}. Dommeren har underskrevet. Carporten på Skovbrynet 7. Og jeg venter ikke til i morgen.`, 'birgitte'],
    [N(), 'Krogh … vi har hende. Lotte Kjær lever. Hun var i Herning den 14. november. Og Majas bånd siger: "Stol ikke på Rask."'],
    [BOSS, '… Så er der ikke flere grunde til at vente. Hassan holder ude på Polititorvet. Kør med ham. Og tag hunden med.', 'birgitte'],
    [BOSS, 'Kasper bliver hos stikket. Ingen kopier. Ingen mails. Ingen.', 'birgitte'],
  ]);
  set('kendelse');
  ui.toast('Hassan venter ved politibilen på Polititorvet.', 5000);
  return true;
}

// ================= Hassan: the drive to Næstved, the call at the end, the drive home =================
async function hassan(ctx) {
  const nv = ctx.scene.placeId === 'naestved';
  if (!nv) {
    if (!today() || f('drive')) return sayT(HASSAN, 'Vi ses.', 'betjent');
    await ui.talk([
      [HASSAN, `${N()}. Kendelsen ligger i handskerummet. ${D()} får bagsædet. Krogh sagde "hurtigt", så jeg kører hurtigt. Inden for loven. Næsten.`, 'betjent'],
    ]);
    const c = await ui.choose(HASSAN, 'Klar?', ['Kør til Næstved', 'Lige et øjeblik']);
    if (c !== 0) return true;
    await drive(ctx.scene);
    return true;
  }
  if (!today()) {
    if (!solved()) return sayT(HASSAN, 'Kendelsen er i orden. Vi går ikke, før vi har set den bil.', 'betjent');
    const c = await ui.choose(HASSAN, 'Skal jeg køre dig hjem? Det er på vejen. Næsten.', ['Ja tak – kør mig hjem', 'Ikke endnu']);
    if (c === 0) { sfx('door'); ctx.scene.go({ place: 'hjem', area: 'inside', at: 'door' }); }
    return true;
  }
  if (!f('ferie')) return sayT(HASSAN, ['Jeg holder øje med vejen. Og med Else. Mest med Else.', 'Han ser ikke ud som en, der kan løbe fra nogen. Men det er ikke mit job at tro. Det er dit.', `${D()} har sneen helt op til ørerne. Det er den lykkeligste, jeg har set noget væsen i år.`][Math.floor(Math.random() * 3)], 'betjent');
  return finish(ctx);
}

function drive(scene) {
  return new Promise((resolve) => {
    sfx('slam');
    const m = ui.modal(`<div class="d18-drive">
      <svg viewBox="0 0 640 220" class="d18-road"><defs><linearGradient id="d18sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05070f"/><stop offset="1" stop-color="#1a2238"/></linearGradient></defs>
        <rect width="640" height="220" fill="url(#d18sky)"/>
        <g class="d18-stars">${Array.from({ length: 40 }, (_, i) => `<rect x="${(i * 97) % 640}" y="${(i * 37) % 90}" width="1.5" height="1.5" fill="#e8eef6" opacity="${0.3 + (i % 5) / 8}"/>`).join('')}</g>
        <path d="M0 140 Q160 120 320 132 T640 128 V220 H0Z" fill="#0d1220"/>
        <path d="M0 150 Q200 136 640 146 V220 H0Z" fill="#dfe6ef" opacity="0.18"/>
        <polygon points="250,220 390,220 330,146 310,146" fill="#2a2d36"/>
        <g class="d18-dash"><rect x="317" y="200" width="6" height="16" fill="#f4f1ea"/><rect x="318" y="176" width="4" height="10" fill="#f4f1ea"/><rect x="318.5" y="160" width="3" height="6" fill="#f4f1ea"/></g>
        <g class="d18-poles"><rect x="420" y="96" width="3" height="60" fill="#3a3d46"/><circle cx="421" cy="96" r="5" fill="#ffd27a"/><rect x="215" y="110" width="2" height="40" fill="#3a3d46"/><circle cx="216" cy="110" r="3" fill="#ffd27a"/></g>
        <text x="320" y="60" text-anchor="middle" class="d18-sign">E47 · NÆSTVED 68</text>
        <rect x="0" y="186" width="640" height="34" fill="#0a0c12"/><rect x="250" y="190" width="140" height="6" rx="3" fill="#1b1d24"/><circle cx="458" cy="200" r="9" fill="#1f4fa0" class="d18-blink"/>
      </svg>
      <div class="d18-drivetxt"></div></div>
      <div class="row"><button class="btn go" disabled>…</button></div>`, 'd18-modal d18-wide');
    const box = m.box, txt = box.querySelector('.d18-drivetxt'), go = box.querySelector('.go');
    const L = [
      ['🚓', 'Hassan kører ud fra Polititorvet. Blå blink, ingen sirene. Langebro, Amager, motorvejen mod syd.'],
      [HASSAN, 'Rask var min chefs chef, da jeg var kadet. Alle var bange for ham. Han kunne se på én, at man havde glemt at stryge sin skjorte.'],
      [N(), 'Og nu?'],
      [HASSAN, 'Nu har han en kendelse til sin carport. Det er mærkeligt, hvordan tingene går.'],
      ['🐾', `${D()} sover på bagsædet med næsen mod vinduet. Skilte suser forbi: Køge, Herfølge, Rønnede.`],
      ['🚓', 'Halvfjerds minutter senere drejer I ind på Skovbrynet i Næstved.'],
    ];
    let i = 0;
    const next = () => {
      if (i < L.length) { const [w, t] = L[i++]; txt.innerHTML = `<p><b>${w}</b> ${t}</p>`; sfx(i === 1 ? 'motor' : 'tick'); go.disabled = false; go.textContent = i < L.length ? 'Videre' : 'Stig ud'; }
      else end();
    };
    go.onclick = next;
    const key = (e) => { e.stopPropagation(); if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } };
    window.addEventListener('keydown', key, true);
    const end = () => {
      window.removeEventListener('keydown', key, true); m.close();
      set('drive'); sfx('slam');
      scene.go({ place: 'naestved', area: 'skov', at: 'car' });
      resolve();
    };
    next();
  });
}

// ================= Næstved: Poul Rask =================
async function rask(ctx) {
  const say = (t) => ui.say(RASK, t, 'rask');
  if (!today()) return sayT(RASK, solved() ? ['Kom De for at sige undskyld? Det behøver De ikke. De gjorde Deres arbejde. Det var mere, end vi gjorde i 2006.', 'Hoften har det fint. Det er resten af mig, der har det dårligt.', 'Finder De pigen, så sig til hende fra mig … nej. Sig ingenting. Hun har hørt nok fra politifolk.'][Math.floor(Math.random() * 3)] : 'God aften.', 'rask');
  if (!f('raskmeet')) {
    await ui.talk([
      [RASK, 'En kendelse. Til min carport. Klokken halv ni om aftenen. I det mindste ringer I på.', 'rask'],
      [HASSAN, 'Politibetjent Hassan, Københavns Politi. Og kriminalassistent ' + N() + '. Her er rettens kendelse.', 'betjent'],
      [null, 'Rask tager papiret med to fingre, mens han balancerer på albuestokkene. Han læser det langsomt. Han har ikke briller på.'],
      [RASK, 'Fint. Værsgo. Bilen har ikke været rørt i månedsvis. Men jeg vil råde Dem til ikke at stikke hånden ind under presenningen.', 'rask'],
      [N(), 'Hvorfor ikke?'],
      [RASK, 'Fordi der bor en mår under motorhjelmen. Siden oktober. Den har ædt halvdelen af ledningerne og bider alt, der kommer for tæt på. Inklusive mig.', 'rask'],
    ]);
    set('raskmeet');
    await ui.talk([
      [RASK, 'Og mens De er her: Jeg tabte mine læsebriller i går, da jeg gled på flisegangen. De ligger et sted i sneen. Jeg kan ikke bukke mig ned efter dem.', 'rask'],
    ]);
    set('bril_ask');
    ui.toast(`Måren først: lad ${D()} snuse til presenningen (gå hen til ${D()}, og tryk E). <span style="color:#c9c3b2">Sidemission: Rasks briller i sneen.</span>`, 6500);
    return true;
  }
  if (B?.carry === 'bril' && !sq('bril')) return giveGlasses();
  if (!f('bil')) return say(f('maar') ? 'Måren er væk? Så værsgo. Løft bare presenningen. Den bil har ikke kørt siden 2023.' : 'Måren. Under bilen. Den bider. Jeg sagde det.').then(() => true);
  if (!f('papir')) return papers();
  if (!f('tjek')) return check();
  if (!f('ferie')) return ferie();
  return say('Ring til Deres chef. Jeg går ingen steder. Det kan jeg ikke engang.').then(() => true);
}

// ---- the tarp: the dog meets the marten, then she can look at the car ----
async function tarp(ctx) {
  if (!today()) return sayT(null, f('bil') || solved() ? 'En blå Saab under en grøn presenning. Den har ikke kørt i flere år. Måren er flyttet til naboens brændestabel.' : 'En bil under en grøn presenning.');
  if (!f('drive')) return sayT(null, 'En bil under en grøn presenning.');
  if (!f('raskmeet')) return sayT(N(), 'Først Rask. Vi har en kendelse, men vi går ikke bare ind i hans carport uden at hilse.');
  if (!f('maar')) {
    sfx('wuf');
    await ui.say(null, 'Du løfter et hjørne af presenningen. Et HVÆS! To små, blanke øjne i mørket under motorhjelmen. Du slipper presenningen igen.');
    return sayT(N(), `Rask havde ret. ${D()}? Det her er et job for en næse.`);
  }
  if (!f('bil')) return carPuzzle();
  return sayT(null, 'Den blå Saab med de flade dæk. Du lægger presenningen pænt tilbage. Rask holder øje med dig fra døren.');
}
async function marten() {
  set('maar'); sfx('wuf');
  const sc = SC, S = d9.duo.S;
  await ui.talk([
    [DOG(), 'Vuf. VUF! Ud med dig! Jeg ved, du er derinde. Du lugter af olie, vildt og dårlige beslutninger.'],
    [null, 'Et rasende HVÆS. Så skyder en brun, smidig krop ud under kofangeren – en mår, med en lang busket hale – hen over sneen, gennem hækken og væk.'],
  ]);
  const mr = sc.add.image(px(20), px(4), 'd18_maarsp').setDepth(40);
  sc.tweens.add({ targets: mr, x: px(23) + 20, y: px(9), duration: 900, ease: 'Quad.in', onComplete: () => mr.destroy() });
  d9.duo.pop(S.d.x, S.d.y, '!!');
  await ui.talk([
    [RASK, 'Ha! Den har jeg prøvet at få ud i to måneder. Godt gået, hund.', 'rask'],
    [N(), `Så det var den, ${D()} knurrede ad, da jeg var her sidst. Ikke ham.`],
  ]);
  ui.toast('Skift tilbage til dig selv [Q], og løft presenningen.', 5000);
}
const CARSPOTS = {
  plade: { t: 'Nummerpladen', d: '<b>BK 21 906.</b> Volvoen på Nørrebro havde "C? 4? ?18" – her passer ikke ét eneste tegn.' },
  lys: { t: 'Baglygterne', d: 'Sidst du var her, så de høje og smalle ud, fordi presenningen dækkede halvdelen. Men de bøjer ind over bagklappen. Volvoens sidder lodret helt ude i hjørnet.' },
  lak: { t: 'Lakken', d: 'I lommelygtens hvide lys er der ingen tvivl: <b>blå</b>. Saab "Le Bleu" metallic. Ikke grå.' },
  daek: { t: 'Dækkene', d: 'Flade. Der er spindelvæv mellem fælgen og bremsen, og et blad fra sidste efterår sidder fast i mønsteret. <b>Den har ikke kørt i lang tid.</b>' },
  kabel: { t: 'Et orange kabel', d: 'Fra stikkontakten på stolpen ind under motorhjelmen: en <b>motorvarmer</b> på timer, så batteriet ikke dør. Derfor var sneen smeltet på motorhjelmen sidst. Den var varm – men den havde ikke kørt.' },
};
function carPuzzle() {
  return new Promise((resolve) => {
    sfx('paper');
    const m = ui.modal(`<h2>Bilen under presenningen</h2>
      <div class="sub">Du slår presenningen tilbage. Undersøg bilen i lommelygtens lys: find fem ting (klik på bilen).</div>
      <div class="d18-car">${carSvg()}<div class="d18-notes"></div></div>
      <div class="d18-qs hidden"></div>
      <div class="row"><button class="btn ghost close">Luk</button><button class="btn ok hidden">Færdig</button></div>`, 'd18-modal d18-wide');
    const box = m.box, $ = (q) => box.querySelector(q), found = new Set();
    const notes = () => { $('.d18-notes').innerHTML = `<b>${found.size} af 5</b>` + [...found].map((k) => `<div class="d18-note"><b>${CARSPOTS[k].t}</b><br>${CARSPOTS[k].d}</div>`).join(''); };
    box.querySelectorAll('[data-spot]').forEach((el) => el.addEventListener('click', () => {
      const k = el.dataset.spot; if (found.has(k)) return;
      found.add(k); sfx('clue'); el.classList.add('seen'); notes();
      if (found.size === 5) questions();
    }));
    const Q = [
      ['Er det bilen fra Nørrebro St., der hentede Maja?', ['Ja', 'Nej – en anden model og en anden nummerplade', 'Det kan man ikke se'], 1],
      ['Hvorfor var sneen smeltet på motorhjelmen, da du var her sidst?', ['Rask havde lige kørt en tur', 'Motorvarmeren holder motoren varm', 'Måren lå og varmede den'], 1],
      [`Hvad knurrede ${D()} ad, da I var her sidst?`, ['Rask', 'Måren under motorhjelmen', 'Nabokatten'], 1],
    ];
    let qi = 0;
    const questions = () => {
      const qs = $('.d18-qs'); qs.classList.remove('hidden');
      const draw = () => {
        if (qi >= Q.length) { qs.innerHTML = '<p><b>Bilen er ikke Volvoen.</b> Og den har ikke kørt i flere år.</p>'; $('.ok').classList.remove('hidden'); $('.ok').focus(); return; }
        const [q, opts] = Q[qi];
        qs.innerHTML = `<p><b>${qi + 1}/3 · ${q}</b></p>${opts.map((o, i) => `<button class="btn ghost" data-a="${i}">${o}</button>`).join(' ')}<div class="cf-feedback"></div>`;
        qs.querySelectorAll('[data-a]').forEach((b) => b.onclick = () => {
          if (+b.dataset.a === Q[qi][2]) { sfx('click'); qi++; draw(); } else { sfx('wrong'); qs.querySelector('.cf-feedback').textContent = 'Kig på dine noter igen.'; }
        });
      };
      draw();
    };
    $('.ok').onclick = () => end(true);
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = async (ok) => {
      window.removeEventListener('keydown', key, true); m.close();
      if (ok) {
        set('bil');
        await ui.talk([
          [N(), 'En blå Saab. Flade dæk, spindelvæv og en mår. Den bil har ikke hentet nogen på Nørrebro.'],
          [HASSAN, 'Så hvad med ham selv? En mand kan låne en bil.', 'betjent'],
          [RASK, 'Hvis De vil vide, hvor jeg var, så spørg mig. Jeg står lige her. Det er det eneste, jeg kan.', 'rask'],
        ]);
      }
      resolve(true);
    };
    $('.close').onclick = () => end(false);
    notes();
  });
}
function carSvg() {
  return `<svg viewBox="0 0 520 300" class="d18-carsvg">
    <rect width="520" height="300" fill="#0d1018"/>
    <rect x="0" y="236" width="520" height="64" fill="#3b414c"/><rect x="0" y="236" width="520" height="4" fill="#59606c"/>
    <rect x="20" y="20" width="10" height="220" fill="#5c4a3a"/><rect x="490" y="20" width="10" height="220" fill="#5c4a3a"/><rect x="0" y="12" width="520" height="12" fill="#6b7280"/>
    <rect x="470" y="120" width="20" height="16" fill="#e5e7eb" data-spot="kabel" class="d18-hot"/><rect x="476" y="124" width="3" height="6" fill="#374151"/><rect x="482" y="124" width="3" height="6" fill="#374151"/>
    <path d="M478 136 C470 200 430 230 380 236 L360 238" stroke="#f97316" stroke-width="5" fill="none" data-spot="kabel" class="d18-hot"/>
    <path d="M80 214 L92 120 Q110 64 160 56 L360 56 Q410 64 428 120 L440 214 Z" fill="#244a86" data-spot="lak" class="d18-hot"/>
    <path d="M118 120 Q130 80 170 74 L350 74 Q390 80 402 120 Z" fill="#101826"/><path d="M130 116 L150 82" stroke="#3a5a8a" stroke-width="3"/>
    <rect x="80" y="150" width="360" height="62" fill="#1f4078"/><rect x="80" y="150" width="360" height="4" fill="#3a65a8"/>
    <path d="M84 140 L176 140 L176 158 L84 166 Z" fill="#b91c1c" data-spot="lys" class="d18-hot"/><path d="M436 140 L344 140 L344 158 L436 166 Z" fill="#b91c1c" data-spot="lys" class="d18-hot"/>
    <rect x="92" y="146" width="60" height="5" fill="#f8b4b4"/><rect x="368" y="146" width="60" height="5" fill="#f8b4b4"/>
    <text x="260" y="140" text-anchor="middle" fill="#c9cdd3" font-size="13" font-family="sans-serif" letter-spacing="2">SAAB</text>
    <rect x="200" y="172" width="120" height="28" fill="#f4f6f8" stroke="#16171c" stroke-width="2" data-spot="plade" class="d18-hot"/><rect x="200" y="172" width="12" height="28" fill="#1f4fa0"/>
    <text x="266" y="193" text-anchor="middle" font-size="18" font-family="monospace" font-weight="bold" fill="#16171c">BK 21 906</text>
    <rect x="72" y="212" width="376" height="16" fill="#2c2c33"/>
    <ellipse cx="118" cy="238" rx="36" ry="10" fill="#16171c" data-spot="daek" class="d18-hot"/><rect x="88" y="214" width="58" height="26" rx="6" fill="#1b1d24" data-spot="daek" class="d18-hot"/>
    <ellipse cx="402" cy="238" rx="36" ry="10" fill="#16171c" data-spot="daek" class="d18-hot"/><rect x="374" y="214" width="58" height="26" rx="6" fill="#1b1d24" data-spot="daek" class="d18-hot"/>
    <path d="M92 218 L140 236 M100 216 L120 240" stroke="#cbd5e1" stroke-width="0.8" opacity="0.7"/>
    <path d="M60 50 Q120 30 200 46 L120 70 Z" fill="#2f5a3a" opacity="0.9"/><path d="M460 50 Q420 34 380 48 L440 74 Z" fill="#2f5a3a" opacity="0.9"/>
    <circle cx="260" cy="150" r="190" fill="url(#d18torch)" pointer-events="none"/>
    <defs><radialGradient id="d18torch"><stop offset="0" stop-color="#ffffff" stop-opacity="0.12"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
  </svg>`;
}

// ---- the discharge letter ----
async function papers() {
  await ui.talk([
    [N(), 'Hr. Rask. Mandag den 30. november, klokken 23:54. Hvor var De?'],
    [RASK, 'Den 30.? Jeg lå på Næstved Sygehus med en ny hofte og en sygeplejerske, der hed Bente. Hun var den eneste, der var sød ved mig hele ugen.', 'rask'],
    [RASK, 'Papirerne ligger på kommoden i entréen. Hassan, vær så venlig. Jeg kan ikke gå efter dem uden at falde.', 'rask'],
    [null, 'Hassan henter en hvid kuvert. Du åbner den.'],
  ]);
  await ui.message('Næstved Sygehus · udskrivningsbrev', `<div class="d18-letter">
    <div class="d18-lh"><b>NÆSTVED SYGEHUS</b><span>Ortopædkirurgisk Afdeling · Ringstedgade</span></div>
    <p><b>Patient:</b> Poul Rask, 71 år · Skovbrynet 7, 4700 Næstved</p>
    <table><tr><td>Indlagt</td><td><b>lørdag 28.11.2026</b> kl. 14:10</td></tr>
      <tr><td>Operation</td><td>søndag 29.11.2026 · ny hofte (venstre)</td></tr>
      <tr><td>Udskrevet</td><td><b>torsdag 03.12.2026</b> kl. 11:30</td></tr></table>
    <p>Patienten må kun gå med <b>to albuestokke</b> i 6 uger. Må ikke løbe, bære tungt eller køre bil i 6 uger.</p>
    <p class="d18-hand">Natten 30/11–1/12: urolig, smerter, ringet på klokken kl. 23:30 og kl. 01:15. – Bente, nattevagt</p>
  </div>`, 'Læg brevet sammen');
  set('papir'); sfx('clue');
  await ui.say(N(), 'Han ringede på klokken på sin stue kl. 23:30. Fireogtyve minutter før Maja satte sig ind i Volvoen på Nørrebro – over 80 kilometer væk.');
  return true;
}

// ---- could he have? ----
const EVENTS = [
  { t: 'Man 30/11 kl. 23:54 · Volvoen henter Maja under jernbanebroen ved Nørrebro St.', a: 1, why: 0 },
  { t: 'Lør 5/12 om natten · indbruddet i Majas kælder: fodspor i lange skridt, lige hen til skrivebordet', a: 1, why: 1 },
  { t: 'Bilen i hans carport er den grå Volvo, CX 4? ?18', a: 1, why: 2 },
  { t: 'Juli 2006 · ordren om at stoppe eftersøgningen, med hans navn på', a: 2, why: 3 },
];
const VERDICT = ['Muligt', 'Umuligt', 'Ved ikke endnu'];
const WHY = ['Han lå på sygehuset 28/11–3/12', 'Han går med to albuestokke', 'Det er en blå Saab med en anden plade', 'Det ved vi ikke noget om endnu'];
function check() {
  return new Promise((resolve) => {
    (async () => {
      await ui.say(N(), 'Lad mig tænke højt. Hvad kan Poul Rask have gjort – og hvad kan han ikke?');
      const m = ui.modal(`<h2>Kunne Rask have gjort det?</h2>
        <div class="sub">Vælg for hver ting: muligt, umuligt eller "ved ikke endnu" – og hvilket bevis der viser det.</div>
        <div class="d18-chk">${EVENTS.map((e, i) => `<div class="d18-ev" data-e="${i}"><div class="d18-evt">${e.t}</div>
          <div class="d18-evb">${VERDICT.map((v, k) => `<button class="btn ghost small" data-v="${k}">${v}</button>`).join('')}</div>
          <select class="d18-why"><option value="">– fordi … –</option>${WHY.map((w, k) => `<option value="${k}">${w}</option>`).join('')}</select></div>`).join('')}</div>
        <div class="cf-feedback d18-fb"></div>
        <div class="row"><button class="btn ghost close">Luk</button><button class="btn ok">Tjek</button></div>`, 'd18-modal d18-wide');
      const box = m.box, $ = (q) => box.querySelector(q), pick = EVENTS.map(() => null);
      let tries = 0;
      box.querySelectorAll('.d18-ev').forEach((row) => {
        const i = +row.dataset.e;
        row.querySelectorAll('[data-v]').forEach((b) => b.onclick = () => { pick[i] = +b.dataset.v; sfx('click'); row.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('on', x === b)); row.classList.remove('bad'); });
        row.querySelector('select').onchange = () => row.classList.remove('bad');
      });
      $('.ok').onclick = () => {
        let bad = 0;
        box.querySelectorAll('.d18-ev').forEach((row) => {
          const i = +row.dataset.e, why = row.querySelector('select').value;
          const ok = pick[i] === EVENTS[i].a && why !== '' && +why === EVENTS[i].why;
          if (!ok) bad++;
          row.classList.toggle('bad', !ok && tries >= 1);
          row.classList.toggle('good', ok && tries >= 1);
        });
        if (!bad) {
          sfx('solved');
          $('.d18-fb').innerHTML = '<b>Rask kan ikke være manden i Volvoen.</b> Han kan ikke være manden, der brød ind i kælderen. Og bilen er ikke Volvoen.';
          const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
          return;
        }
        tries++; sfx('wrong');
        $('.d18-fb').textContent = tries >= 2 ? `${bad} står forkert (rødt). Tænk på brevet fra sygehuset, albuestokkene og bilen.` : `${bad} passer ikke. Prøv igen.`;
      };
      const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
      window.addEventListener('keydown', key, true);
      const end = async (ok) => {
        window.removeEventListener('keydown', key, true); m.close();
        if (ok) {
          set('tjek');
          await ui.talk([
            [N(), 'Han lå på sygehuset, da Maja forsvandt. Han kan ikke gå uden stokke. Og bilen er ikke Volvoen.'],
            [N(), 'Men hans navn står stadig på ordren fra 2006.'],
          ]);
        }
        resolve(true);
      };
      $('.close').onclick = () => end(false);
    })();
  });
}

// ---- July 2006 ----
async function ferie() {
  await ui.talk([
    [N(), 'Hr. Rask. Juli 2006. Ordren om at stoppe eftersøgningen af Lotte Kjær. Den bærer Deres navn.'],
    [null, 'Rask står længe og kigger ud på sneen. Albuestokkene knirker.'],
    [RASK, 'Juli 2006 var jeg på Bornholm. Tre uger, med min kone. Det var hendes sidste sommer. Hun var syg.', 'rask'],
    [RASK, 'Da jeg kom hjem den 2. august, var sagen lukket. Pigen var "løbet hjemmefra". Sådan stod det i rapporten. Jeg skrev under på rapporten. Det har jeg tænkt på hver dag i tyve år.', 'rask'],
    [N(), 'Og ordren? Har De set den?'],
    [RASK, 'Aldrig. Hvis mit navn står på den, så har nogen brugt det.', 'rask'],
    [RASK, 'Jeg var chef. Så det er mit ansvar alligevel. Men jeg har aldrig gravet noget ned ved en lade. Og jeg har aldrig truet en pige på en cykel.', 'rask'],
  ]);
  set('ferie');
  return finish({ scene: SC, startLevel: null });
}

// ================= the end: Krogh =================
let START = null;
async function finish(ctx) {
  if (!today() || f('end')) return true;
  sfx('ring');
  await ui.talk([
    [null, '📱 Du ringer til Krogh. Hassan og Rask står og kigger på hinanden i sneen. Ingen af dem siger noget.'],
    [N(), 'Det er ikke ham. Rask lå på Næstved Sygehus, da Maja forsvandt. Han kan ikke gå uden stokke. Bilen er en blå Saab, der ikke har kørt i tre år.'],
    [BOSS, '… Så tog Maja fejl.', 'birgitte'],
    [N(), '"Stol ikke på Rask." Hun var så sikker. Hun troede, hun vidste, hvem manden var.'],
    [BOSS, 'Og den mand er stadig derude. En mand i uniform, som Lotte har set i ansigtet. Uden et navn.', 'birgitte'],
    [BOSS, `Men nu ved vi, hvor vi skal lede efter hende, der kan genkende ham. Herning. I morgen, ${N()}. Tag hjem og sov.`, 'birgitte'],
  ]);
  set('end');
  await (ctx.startLevel || START)?.();
  return true;
}
export async function level() { return true; }

export const CLUE = {
  day: 18,
  title: 'Stemmen',
  text: 'Optagelsen fra USB-stikket: "Jeg hedder Lotte. Jeg lever." Lotte Kjær flygtede natten til 16. juli 2006, efter at en mand i politiuniform havde truet hende ved laden i Sandby. Hun kender kun hans ansigt. Maja optog hende lørdag 14/11 – i baggrunden: "Herning Station". Majas bånd siger "stol ikke på Rask" – men Poul Rask lå på Næstved Sygehus 28/11–3/12, går med albuestokke og var på Bornholm i juli 2006. Bilen i carporten er en blå Saab. Maja tog fejl. Manden har stadig intet navn.',
};

export async function afterSolve() {
  await ui.talk([
    [null, '📱 En sms fra Henrik Bach:'],
    [HB, '"Hørte, at I var ude hos Poul Rask i aften. Hoften, ikke? Stakkels mand. Hvis I mangler et par ekstra øjne nu, så ring. – H."', 'henrik'],
    [N(), 'Hassan holder døren til politibilen. Du putter telefonen i lommen uden at svare.'],
  ]);
}
export async function afterBag() {
  await ui.say(null, `Hassan kører dig hjem. ${D()} sover på bagsædet med hovedet på din jakke. Ude over markerne ligger sneen blå i månelyset. I morgen: Herning.`);
}
export function recapHtml() {
  return '<p>"Jeg hedder Lotte. Jeg lever." · Herning Station, lør 14/11 · Majas bånd: "stol ikke på Rask" · Rask: indlagt 28/11–3/12, albuestokke, blå Saab BK 21 906, Bornholm i juli 2006.</p>';
}

// ================= the side missions (true when handled) =================
async function side(id, dog, ctx) {
  START = ctx.startLevel;
  const say = (t) => ui.say(dog ? DOG() : null, t);
  // --- the marten under Rask's car (main path, but only the dog can do it)
  if (id === 'd18_maar' && dog) { await marten(); return true; }
  // --- the kravlenisser
  if (id === 'd18_n2' && dog) { await nisseFound(2, 'Mellem to søjler, hvor kun en hund kan komme ind: en kravlenisse, der er faldet ned og ligger på ryggen i sneen. Du tager den forsigtigt i munden.'); return true; }
  if (id === 'd18_n3' && dog) { d9.duo.dirt(10, [0xdfe6ef, 0xc3cede, 0xf4f8fd]); sfx('dig'); await nisseFound(3, 'Grav, grav, grav! Inde i snebunken: en kravlenisse, der dufter af lim og pebernødder. Den har ligget her længe. Den ser lettet ud.'); return true; }
  // --- the mouse in the servers
  if (id === 'd18_nest' && dog) {
    set('mus'); sfx('squeak');
    B.mouse?.destroy();
    await ui.talk([
      [DOG(), 'Inde bag kasserne, mellem kablerne: en rede af strimlet papir. Og midt i den: en lille, grå mus med et stykke kabel i munden.'],
      [null, 'Musen kigger på dig. Du kigger på musen. Så piler den ud mellem dine forben, hen over gulvet – lige mellem Kaspers fødder.'],
      [KASPER, 'AAAH! – Nej. Nej, det er fint. Det er bare en mus. Jeg skreg ikke. Det var serveren.', 'kasper'],
    ]);
    const sc = ctx.scene, ms = sc.add.image(px(20), px(3), 'd18_mouse').setDepth(40);
    sc.tweens.add({ targets: ms, x: px(1), y: px(1), duration: 1400, onComplete: () => ms.destroy() });
    await ui.say(KASPER, 'Ole kan tage den med op i gården. Den har gnavet i mine kabler i tre uger. Tak, hund. Du har reddet en server.', 'kasper');
    sideToast('Musen i serverne er ude. Kaspers server holder op med at genstarte.');
    return true;
  }
  if (id === 'lab_rack' && !dog && !sq('mus_ask') && f('kasper')) {
    await ui.talk([
      [null, 'En af serverne blinker rødt. Så går den ud. Så tænder den igen, med en lille summen.'],
      [KASPER, 'Den genstarter hvert tiende minut. Nogen har gnavet i kablerne bag den. Jeg tror, det er en mus. Jeg håber, det er en mus. Hvis det er en rotte, flytter jeg.', 'kasper'],
      [KASPER, `Der er et gnavet kabel her. Måske kan ${D()} lugte sig frem til den?`, 'kasper'],
    ]);
    set('mus_ask');
    ui.toast(`Sidemission: Gå hen til ${D()}, tryk <b>E</b>, og lad ${D()} snuse til det gnavede kabel.`, 6000);
    return true;
  }
  // --- Bølle, Else's dachshund
  if (id === 'else' && !dog && !sq('bolle') && f('drive')) {
    if (!sq('bolle_ask')) {
      await ui.talk([
        [ELSE, 'Nå. Er De her igen. Og med en kendelse denne gang. Det må jeg sige.', 'else'],
        [ELSE, 'Men nu De er her … Bølle er stukket af. Min gravhund. Han smuttede ud, da De kom kørende med blinket. Han er bange for blå lys.', 'else'],
        [ELSE, 'Han er et sted i hækken. Jeg kan høre ham, men jeg kan ikke se ham. Her er hans tæppe.', 'else'],
      ]);
      set('bolle_ask'); B.tail?.setVisible(true);
      ui.toast(`Sidemission: Gå hen til ${D()}, tryk <b>E</b>, og lad ${D()} snuse til Bølles tæppe.`, 6000);
      return true;
    }
    return sayT(ELSE, 'Bølle! BØLLE! … Han kommer aldrig, når man kalder. Han er gravhund.', 'else');
  }
  if (id === 'd18_bolle' && dog) {
    set('bolle'); sfx('wuf');
    await ui.talk([
      [DOG(), 'Inde i hækken, helt nede ved jorden: en lille, rystende pølse med ører. Han lugter af kanel og panik.'],
      [DOG(), 'Vuf. Rolig. Jeg er politi. Næsten. Kom med.'],
      [null, 'Bølle kigger på dig. Så kravler han ud af hækken og tripper efter dig hen til Else, så tæt på, at han rører din hale.'],
    ]);
    B.tail?.destroy(); B.bolle?.setAlpha(1);
    const sc = ctx.scene; sc.tweens.add({ targets: B.bolle, x: px(9), y: px(5) + 3, duration: 1100 });
    await ui.say(ELSE, 'BØLLE! Din lille tosse. … Tak. Det skal De have tak for. Og Deres hund. Det var pænt gjort.', 'else');
    sideToast('Bølle er tilbage hos Else.');
    return true;
  }
  // --- Rask's glasses
  if (id === 'd18_bril' && dog) {
    set('brilgot'); B.carry = 'bril'; d9.duo.dirt(8, [0xdfe6ef, 0xc3cede, 0xf4f8fd]); sfx('dig');
    await say('Grav, grav. Under sneen ved postkassen: noget koldt og glat, der lugter af gammel mand og salve. Jeg tager det forsigtigt i munden. Ikke bide. IKKE bide.');
    ui.toast('Bring brillerne til Rask (som ' + D() + ').', 4500);
    return true;
  }
  if (id === 'rask' && dog && B?.carry === 'bril') return giveGlasses();
  return false;
}
async function giveGlasses() {
  set('bril'); B.carry = null; sfx('heart');
  await ui.talk([
    [null, `${D()} lægger brillerne for Rasks fødder. Lidt våde. Helt hele.`],
    [RASK, 'Mine briller. … Hund, du er bedre politi end halvdelen af dem, jeg har haft ansat.', 'rask'],
    [null, 'Han tørrer dem af i sin cardigan og sætter dem på. For første gang i aften ser han dig rigtigt.'],
    [RASK, 'Jeg havde selv en hund engang. En schæfer. Kvik. Hun fandt en dreng i Suså i 1988, som alle andre havde opgivet.', 'rask'],
  ]);
  sideToast('Rask har fået sine briller igen.');
  return true;
}

export function dogAction() {
  if (!d9.duo.S) return null;
  const sample = (key, what, col, colName, extra = '') => ({ label: `Lad ${D()} snuse til ${what} 👃`, run: async () => {
    sfx('sniff'); set(key);
    await ui.say(null, `${D()} stikker snuden helt ind i ${what}. Snus. Snus-snus. Ørerne rejser sig. Nu kender ${D()} lugten.${extra}`);
    ui.toast(`Tryk <b>Q</b> for at blive til ${D()}, og <b>F</b> for snusesyn. Følg det <b style="color:${col}">${colName}</b> spor.`, 7000);
  } });
  if (A === 'skov' && f('raskmeet') && !f('maar') && !sq('sm_tarp')) return sample('sm_tarp', 'kanten af presenningen', '#c08a4a', 'brune', ' Vildt. Olie. Noget, der bider.');
  if (A === 'skov' && sq('bolle_ask') && !sq('sm_bolle') && !sq('bolle')) return sample('sm_bolle', 'Bølles tæppe', '#ff7ab0', 'lyserøde', ' Kanel. Gravhund. Panik.');
  if (A === 'kaelder' && sq('mus_ask') && !sq('sm_mus') && !sq('mus')) return sample('sm_mus', 'det gnavede kabel', '#ffa040', 'orange');
  return { label: 'Giv high five ✋', run: async () => { sfx('heart'); d9.duo.pop(d9.duo.S.d.x, d9.duo.S.d.y, '✋'); await ui.say(null, `Klask! ${D()}s pote mod din hånd.`); } };
}
async function elseTalk() {
  if (sq('bolle')) return sayT(ELSE, ['Bølle sover nu. På min seng. Det må han ikke. Men i aften må han.', 'Rask og jeg har boet ved siden af hinanden i fyrre år. I aften sagde han "tak" til mig. Jeg ved ikke, hvad der sker med verden.'][Math.floor(Math.random() * 2)], 'else');
  return sayT(ELSE, 'Jeg holder øje med Dem. Og med Rask. Jeg holder øje med alle.', 'else');
}

// ================= side mission counter, and the nissehue =================
function sideToast(t) {
  sfx('clue'); d9.duo.happy?.();
  ui.toast(`${t}<br>Sidemission klaret (${sideDone()} af 4)`, 6500);
  if (sideDone() >= 3 && !sq('nisse')) whenFree(SC, 1800, giveNisse);
}
async function giveNisse() {
  if (sq('nisse')) return;
  const nv = SC?.placeId === 'naestved';
  const lines = nv
    ? [[HASSAN, `${N()}? Ole fra Rundgården stak mig den her, før vi kørte. Han sagde: "Til hende med hunden. Når hun har klaret tre." Det har du vist.`, 'betjent']]
    : A === 'gaard'
      ? [[OLE, 'Tre gode gerninger på én aften. Det er husets regel – så får man afdelingens nissehue. Den har ligget i skabet siden 2019.', 'ole']]
      : [[KASPER, `Ole sendte den her ned til dig. Han siger, det er husets regel: tre gode gerninger på én aften, så får man nissehuen. Jeg har aldrig fået den.`, 'kasper']];
  set('nisse'); sfx('heart');
  await ui.talk([...lines, [null, '🎅 Du får en rød nissehue med hvid kant og en kvast, der dingler. Den passer perfekt.']]);
  state.look = { ...(state.look || {}), nisse: true }; save();
  applyPlayerLook(state.look); refreshPlayer(SC);
  ui.toast(`🎅 Nissehue! Du kan tage den af og på under <b>Skift udseende</b> i menuen – og ${D()}s pynt kan du også tage af dér.`, 8000);
}
