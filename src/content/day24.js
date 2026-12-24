// DAY 24 · Lyndby, matr. 14ø · "Juleaften" (Act IV, the finale). Seven chapters; every chapter saves, so she can stop and carry on (resume()).
//   1 Grusvejen   the church 06:15 (d24_moede) → Smedegårdsvej: past Henrik's torch, bells on wires (cp1, cp2, sms)
//   2 Annekset    the padlock (laas) → EMPTY. Maja's scratches (r0–r6, soeg) → RADIOEN (kode) → his confession on tape (baand).
//                 The last clip: he knew. "Krogh har sendt os alle på juleferie" (day 23's sms) – she has never given anyone a holiday.
//   3 Huset       stormed, empty (storm), the letter (brev), footprints walked backwards (spor), lights out (slam),
//                 Birthe's recipe box (opskrift) + embroidery (broderi) → 23/6 → the hatch (lem)
//   4 Bunkeren    a German listening post under the house. The hatch slams (klap). Maja has barricaded herself in: knocking (bank), four questions (hvem)
//   5 Anklagen    Henrik at the end of the tunnel, the radio open, six lies – and Lotte live on the radio (anklag)
//   6 Isen        the dog chases him (jagt), he goes through the ice (is), the rope (reb), arrested 07:58 (anholdt)
//   7 Solopgang   everyone arrives; small missions (vante, ring, fugle, kaffe → medal); afsnit 48 (afsnit); the sunrise (sol)
//                 → half a year later: Maja and Emil's wedding, everyone who helped (bryllup, vielse, buket, foto) → solved → home for Christmas Eve
import { ui } from '../ui.js';
import { state, flag, setFlag, save, currentDay } from '../state.js';
import { sfx, note, music as playMusic } from '../audio.js';
import { refreshDog } from '../art.js';
import * as G from './day24games.js';
import { V, vx, vy } from './lyndby.js';
import { roadY } from './lyndbygeo.js';
import { iceHole, openIron, openWall } from './lyndart.js';
import { cast } from './actors.js';

const T = 16, px = (t) => t * T + 8;
const N = () => state.name || 'kriminalassistent';
const D = () => state.dog?.name || 'Hunden';
const KASPER = 'Kasper', BOSS = 'Birgitte Krogh', HASSAN = 'Hassan', HB = 'Henrik Bach', MAJA = 'Maja', EMIL = 'Emil', LOTTE = 'Lotte', SOFIE = 'Sofie', TORBEN = 'Torben', SUS = 'Susanne', RADIO = '📻 Radioen';
const solved = () => !!state.solved[24];
const sq = (k) => flag(`d24_${k}`);
const f = (k) => solved() || sq(k);
const set = (k) => setFlag(`d24_${k}`);
const today = () => currentDay() === 24 && !solved();
const sayT = (...a) => ui.say(...a).then(() => true);
const pick = (l) => l[Math.floor(Math.random() * l.length)];

const MAIN = ['moede', 'cp1', 'cp2', 'sms', 'inde', 'laas', 'tom', 'r0', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'soeg', 'kode', 'baand', 'storm', 'hus', 'brev', 'spor', 'slam', 'opskrift', 'broderi', 'lem', 'klap', 'bank', 'hvem', 'anklag', 'jagt', 'is', 'reb', 'anholdt', 'afsnit', 'sol', 'bryllup', 'vielse', 'buket', 'foto', 'end'];
const SIDE = ['vante', 'ring', 'fugle', 'kaffe'];
export const ALL_FLAGS = [...MAIN, 'vante_h', 'ring_h', 'ring_ask', 'froe', 'kop', ...SIDE, 'medalje', 'vindue', 'birthe', 'horn', 'pas', 'hund', 'torben', 'liste', 'sms2'].map((k) => `d24_${k}`);
const sideDone = () => SIDE.filter(sq).length;
export const music = null;

let A = null, SC = null, START = null, B = {}, C = null; // C: the people in this area, walking about (actors.js)
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function whenFree(scene, delay, fn) {
  scene.time.delayedCall(delay, function tryIt() { if (SC !== scene || scene.leaving) return; if (ui.busy) { scene.time.delayedCall(300, tryIt); return; } fn(); });
}
const goTo = (area, at) => SC.go({ place: 'kirkehyllinge', area, at });
// a black screen with a line on it (between scenes)
async function black(title, sub = '', ms = 2600) {
  ui.busy = true; ui.showPrompt(null);
  const e = document.createElement('div'); e.className = 'd24-black'; e.innerHTML = `<h1>${title}</h1><p>${sub}</p>`; document.getElementById('ui').append(e);
  requestAnimationFrame(() => e.classList.add('in')); await wait(ms); return async () => { e.classList.remove('in'); await wait(600); e.remove(); ui.busy = false; };
}

// where a reload puts her
export function resume() {
  if (!today()) return null;
  const at = (area, a) => ({ place: 'kirkehyllinge', area, at: a });
  if (sq('sol')) return at('bryllup', 'start');
  if (sq('anholdt')) return at('grunden', 'hus');
  if (sq('anklag')) return at('grunden', 'hus');
  if (sq('lem')) return at('bunker', sq('bank') ? 'doer' : 'stige');
  if (sq('slam')) return at('hus', 'door');
  if (sq('storm')) return at('grunden', 'hus');
  if (sq('laas')) return at('anneks', 'door');
  if (sq('inde')) return at('grunden', 'start');
  if (sq('moede')) return at('vejen', sq('cp2') ? 'cp2' : sq('cp1') ? 'cp1' : 'start');
  return null; // (from Rigspolitiet or by train; the call at home drives her straight to the church)
}

// ================= who is where =================
const P = (key, name, x, y, dir) => ({ key, id: key, name, x, y, dir });
const OUT = { maja: 'maja_graa', birgitte: 'birgitte_ude' }; // what they look like out in the snow
const KROGH = (x, y, dir) => ({ ...P('birgitte', BOSS, x, y, dir), key: 'birgitte_ude' });
const JETTY = [['lotte', LOTTE], ['susanne', SUS], ['torben', TORBEN], ['maja', MAJA], ['emil', EMIL], ['birgitte', BOSS], ['hassan', HASSAN], ['sofie', SOFIE], ['kasper', KASPER]]; // the row on the jetty at sunrise
const COP = (i, x, y, dir) => ({ key: 'betjent', id: `cop${i}`, name: 'Aktionsstyrken', x, y, dir });
export const NPCS = {
  get outside() { return today() && !sq('storm') ? [KROGH(15, 11, 'down'), ...(sq('moede') ? [] : [P('kasper', KASPER, 20, 12, 'down')]), P('hassan', HASSAN, 9, 12, 'right'), COP(1, 22, 11, 'right'), COP(2, 23, 12, 'up'), COP(3, 24, 11, 'left'), COP(4, 13, 11, 'right')] : []; },
  get grunden() {
    if (!today()) return [];
    if (sq('anholdt') && sq('afsnit')) return JETTY.map(([k, n], i) => ({ ...P(k, n, 6 + i, 23, 'right'), key: OUT[k] || k }));
    if (sq('anholdt')) return [KROGH(31, 23, 'down'), P('kasper', KASPER, 41, 27, 'left'), P('hassan', HASSAN, 20, 23, 'up'), ...(sideDone() || sq('vante_h') ? [({ ...P('maja', MAJA, 20, 22, 'right'), key: 'maja_graa' }), P('emil', EMIL, 21, 22, 'left')] : [({ ...P('maja', MAJA, 18, 21, 'left'), key: 'maja_graa' }), P('emil', EMIL, 42, 17, 'down')]), P('lotte', LOTTE, 17, 24, 'left'), P('susanne', SUS, 16, 24, 'right'), P('torben', TORBEN, 16, 25, 'up'), P('sofie', SOFIE, 36, 22, 'left')];
    if (sq('storm') && !sq('spor')) return [P('hassan', HASSAN, 21, 21, 'down'), COP(1, 14, 21, 'left'), COP(2, 13, 24, 'left'), COP(3, 30, 22, 'up')];
    return [];
  },
  get hus() { return today() && sq('storm') && !sq('brev') ? [sq('hus') ? P('birgitte', BOSS, 7, 5, 'left') : P('birgitte', BOSS, 6, 8, 'up'), COP(4, 13, 4, 'left')] : []; },
  get bunker() { return today() && sq('hvem') && !sq('anklag') ? [({ ...P('maja', MAJA, 6, 10, 'right'), key: 'maja_graa' })] : []; },
  get bryllup() { return GUESTS.map((g) => ({ key: g[0], id: `w_${g[0]}`, name: g[1], x: g[2], y: g[3], dir: g[4] })); },
};

// ================= the line at the top =================
export function hudText() {
  if (!today()) return null;
  let c, s;
  if (A === 'bryllup') { c = 'Et halvt år senere'; s = !sq('vielse') ? 'Hils på gæsterne. Når du er klar: Maja og Emil ved kirkedøren' : !sq('buket') ? 'Maja har en buket' : !sq('foto') ? 'Bryllupsbilledet: Maja og Emil' : 'Tal med Krogh, når du vil hjem'; }
  else if (!sq('moede')) { c = '1 · Grusvejen'; s = 'Krogh venter foran kirken'; }
  else if (!sq('inde')) { c = '1 · Grusvejen'; s = A === 'vejen' ? (sq('sms') ? 'Hen til svinget ved fjorden' : 'Mod vest. Hold dig ude af hans lys') : 'Vejen mod Lyndby (til højre)'; }
  else if (!sq('laas')) { c = '2 · Annekset'; s = 'Annekset syd for huset. Hængelåsen'; }
  else if (!sq('baand')) { c = '2 · Annekset'; s = !sq('soeg') ? 'Lys rundt i annekset' : !sq('kode') ? 'Majas ridser: hvad skrev hun?' : 'Radioen'; }
  else if (!sq('brev')) { c = '3 · Huset'; s = 'Ind i sommerhuset til Krogh'; }
  else if (!sq('spor')) { c = '3 · Huset'; s = 'Fodsporene mod broen. Tal med Hassan'; }
  else if (!sq('lem')) { c = '3 · Huset'; s = !sq('slam') ? 'Tilbage til huset' : sq('opskrift') && sq('broderi') && !sq('birthe') ? `${D()} kradser på Birthes skrivebord` : sq('opskrift') && sq('broderi') ? 'Lemmen under gulvtæppet' : 'Find koden til lemmen i huset'; }
  else if (!sq('bank')) { c = '4 · Under huset'; s = !sq('horn') ? 'Hvor kommer lyden fra? Lyttetragten i radiorummet' : !sq('pas') ? 'Væggen i køjerummet, mod syd' : 'Følg lyden, ned ad gangen'; }
  else if (!sq('hvem')) { c = '4 · Under huset'; s = 'Jerndøren'; }
  else if (!sq('anholdt')) { c = sq('anklag') ? '6 · Isen' : '5 · Anklagen'; s = sq('anklag') ? 'Efter ham!' : 'Maja'; }
  else { c = '7 · Solopgang'; s = !sq('afsnit') ? 'Alle er kommet. Når du er klar: Sofie og laptoppen' : 'Broen. Solen er på vej op'; if (!sq('afsnit') && sideDone() < 4) s += ` · små ting ${sideDone()}/4`; }
  return `<span class="tag">Dag 24</span> · ${c} &nbsp;<span class="hud-where">➜ ${s}</span>`;
}
export const areaName = () => null;

// ================= doors =================
export function gated(door) {
  if (!today()) return false;
  if (A === 'grunden' && (door.to === 'hus' || door.to === 'anneks')) return true;
  if (door.to === 'vejen' || (A === 'vejen' && door.to === 'outside') || (A === 'hus' && sq('slam')) || (A === 'bunker')) return true;
  return false;
}
export async function gate(scene, target) {
  if (A === 'outside') { if (sq('moede')) return true; await ui.say(BOSS, `${N()}. Herover først.`, 'birgitte'); return false; }
  if (A === 'vejen') { await ui.say(null, 'Bag dig ligger kirken og de andre. Foran dig ligger Maja. Du vender dig om igen.'); return false; }
  if (A === 'bunker') { await ui.say(null, sq('klap') ? 'Lemmen er lukket. Nogen har lagt noget tungt ovenpå. Du skubber med skulderen. Den rører sig ikke.' : 'Ikke nu. Der er nogen hernede.'); return false; }
  if (A === 'hus') { await ui.say(null, 'Udenfor er der kun mørke og stemmer langt ude på isen. Han er her. Det, du leder efter, er herinde.'); return false; }
  if (target.area === 'vejen') { await ui.say(null, sq('anholdt') ? 'Du skal ingen steder. Ikke endnu.' : 'Tilbage ad vejen? Nej.'); return false; }
  if (target.area === 'anneks') {
    if (sq('laas')) return true;
    if (!sq('inde')) return false;
    await annexDoor(); return sq('laas');
  }
  if (target.area === 'hus') {
    if (sq('anholdt')) { await ui.say(null, 'Teknikerne fra Station Roskilde har sat bånd for døren. På bordet derinde står der stadig to tallerkener.'); return false; }
    if (!sq('storm')) { await ui.say(null, `Der er lys bag gardinet. En skygge går forbi. Du trækker ${D()} ned bag trappen. Ikke her. <b>Annekset først.</b>`); return false; }
    return true;
  }
  return true;
}

// ================= arriving =================
export function onEnter(area, scene) {
  A = area; SC = scene; B = {};
  if (!today()) return;
  C = cast(scene); scene.dogShy = true; // the dog never takes E from what she is standing at
  if (sq('baand') && !sq('storm')) whenFree(scene, 900, afterTape);
  if (area === 'outside' || area === 'vejen' || area === 'grunden') breath(scene);
  if (area === 'grunden' && sq('anholdt')) dawnLight(scene);
  if (area === 'outside') churchyard();
  if (area === 'outside' && !sq('moede') && !B.hi) whenFree(scene, 1500, () => ui.talk([
    [null, 'Juleaftensdag. Hassan slukkede forlygterne ved byskiltet og trillede det sidste stykke. Ud af sneen vokser en hvid kirke.'],
    [null, `Minus fjorten grader. ${D()}s ånde står som en lille sky. Ingen siger noget. Man kan høre sneen lægge sig.`],
  ]));
  if (area === 'vejen') stealth(scene);
  if (area === 'grunden') grunden(scene);
  if (area === 'anneks') whenFree(scene, 700, anneksIn);
  if (area === 'hus') hus(scene);
  if (area === 'bunker') bunker(scene);
  if (area === 'bryllup') bryllup(scene);
}

// ================= 1 · the church =================
function churchyard() { // before the briefing everybody has something to do; afterwards they stand ready
  C.loop('hassan', [['wait', 2, 4], ['go', 7, 12], ['face', 'down'], ['wait', 3, 6], ['go', 9, 12], ['face', 'birgitte'], ['wait', 2, 5]]);
  C.loop('cop4', [['go', 13, 12], ['wait', 2, 4], ['go', 27, 11], ['face', 'right'], ['wait', 3, 6], ['go', 20, 10], ['wait', 1, 3]]);
  C.chat(['cop1', 'cop2', 'cop3']);
  if (!sq('moede')) C.loop('kasper', [['face', 'down'], ['wait', 3, 6], ['go', 17, 12], ['face', 'birgitte'], ['wait', 2, 4], ['go', 20, 12]]);
}
async function briefing() {
  // Krogh says it once: they all come over
  C.face('birgitte', 'player');
  await C.scene(() => C.all([C.walk('kasper', [17, 11], { face: 'birgitte' }), C.walk('hassan', [13, 11], { face: 'birgitte' }), C.walk('cop1', [18, 12], { face: 'birgitte' }), C.walk('cop2', [19, 11], { face: 'birgitte' }), C.walk('cop3', [20, 12], { face: 'birgitte' }), C.walk('cop4', [12, 12], { face: 'birgitte' })], 5));
  await ui.talk([
    [BOSS, `Godmorgen, ${N()}. Det er en underlig ting at sige i dag.`, 'birgitte'],
    [BOSS, 'Seks mand fra aktionsstyrken. De tager huset. Du og hunden tager annekset. Ikke omvendt. Vanten.', 'birgitte'],
    [null, `Krogh rækker dig en lille plasticpose. Majas grønne vante. ${D()} stikker snuden helt ned i den. Lavendel og te. Halen går i stå. Så begynder den at logre.`],
    [KASPER, 'Jeg sidder i varevognen med radioen. Kanal 4. Der er bare ét problem: Dronebatteriet frøs klokken halv fem. Og på det allersidste billede, lige før det døde, så jeg noget.', 'kasper'],
    [KASPER, 'Et lys. Udenfor. Nogen gik på vejen med en lygte.', 'kasper'],
    [N(), 'Han er vågen.'],
    [BOSS, 'Han har været politimand i fyrre år. Han går morgenrunde. Så I to går først, og I går stille. Når I er ved annekset, siger du til i radioen. Så kommer vi.', 'birgitte'],
    [HASSAN, 'Kasper fandt noget andet i snedækket på vejen. Tråde. Fiskeline med bjælder på. Sådan nogle små fra et juletræ.', 'hassan'],
    [N(), 'En alarm.'],
    [HASSAN, `En billig én. Men i den her stilhed kan han høre den i Holbæk. ${D()} kan mærke dem. Hold øje med hunden.`, 'hassan'],
  ]);
  const c = await ui.choose(N(), 'Der sidder nogen på bagsædet i Kroghs bil. Ruden er dugget til.', ['Hvem sidder i din bil?', '(sig ingenting)']);
  await ui.talk([
    [BOSS, c === 0 ? 'En, der ikke kunne sove. Spørg ikke nu.' : 'Du kigger på bilen. Spørg ikke. Ikke nu.', 'birgitte'],
    [BOSS, 'Hvis det hele går galt, og han holder op med at tale … så får vi måske brug for en stemme. Det er alt, hvad jeg siger.', 'birgitte'],
    [BOSS, 'Klokken er 06:24. Gå. Og glædelig jul, for fanden.', 'birgitte'],
  ]);
  set('moede'); sfx('clue');
  C.leave('kasper', [20, 12], { brisk: true }); // into the van, to his radio
  C.walk('hassan', [9, 12], { face: 'right' }).then(() => C.face('hassan', 'birgitte')); ['cop1', 'cop2', 'cop3', 'cop4'].forEach((c, i) => C.walk(c, [24 + i, 11 + (i % 2)], { brisk: true, face: 'right' }));
  ui.toast('Kapitel 1 · <b>Grusvejen</b>. Følg vejen mod Lyndby (til højre).', 6000);
  return true;
}

// ================= 1 · creeping down Smedegårdsvej =================
const WIRES = [778, 660, 548, 468];
const PATROL = { 1: [645, 800], 2: [430, 590] };
function stealth(scene) {
  if (sq('sms')) { if (!sq('inde')) whenFree(scene, 300, () => ui.toast('Der er mørkt nu. Fortsæt mod vest, til vejen svinger.', 5000)); }
  const g = scene.add.graphics().setDepth(29), sweat = scene.add.text(0, 0, '', { fontFamily: 'VT323', fontSize: '14px', color: '#ffd84a', stroke: '#1a120a', strokeThickness: 3 }).setOrigin(0.5, 1).setResolution(4).setDepth(60);
  const S = B.st = { sec: sq('cp2') ? 3 : sq('cp1') ? 2 : 1, seen: 0, t: 0, caught: 0, fails: 0, free: false, busy: false, wires: [] };
  const L = scene.layer, solid = (tx, ty) => { const t = L.getTileAt(tx, ty); return !t || t.collides; };
  // the wires: from the fence to the hedge, across the whole road
  WIRES.forEach((x, i) => {
    const tx = Math.round(vx(x)); let y0 = Math.round(vy(roadY(x))), y1 = y0; while (y0 > 0 && !solid(tx, y0 - 1)) y0--; while (y1 < V.h - 2 && !solid(tx, y1 + 1) && y1 - y0 < 9) y1++;
    const line = scene.add.rectangle(px(tx), y0 * T, 1, (y1 - y0 + 1) * T, 0xdfe8f5).setOrigin(0.5, 0).setDepth(9).setAlpha(0), bells = [];
    for (let y = y0; y <= y1; y += 2) bells.push(scene.add.circle(px(tx), y * T + 11, 1.5, 0xf2c94e).setDepth(9.1).setAlpha(0));
    const id = `wire${i}`; for (let y = y0; y <= y1; y++) scene.addObject(id, tx, y, 'Bjældetråd · klip den over');
    S.wires.push({ id, tx, y0, y1, line, bells, off: false });
  });
  const hen = B.hen = scene.add.sprite(0, 0, 'henrik', 0).setDepth(10.5).setVisible(false), lamp = scene.addGlow(0, 0, 0.8, 0.5, 0xfff0c0).setVisible(false);
  const place = () => { if (S.sec > 2) { hen.setVisible(false); lamp.setVisible(false); g.clear(); return; } const [a, b] = PATROL[S.sec]; S.x = S.sec === 1 ? a : b - 60; S.dir = S.sec === 1 ? 1 : -1; S.seen = 0; S.turn = 0; if (S.failSec !== S.sec) { S.failSec = S.sec; S.fails = 0; } S.free = S.fails >= 5; hen.setVisible(!S.free); lamp.setVisible(!S.free); if (S.free) g.clear(); };
  place();
  // Henrik walking in the little scenes (map units along the road, u per second)
  B.hen24 = (from, to, v = 11, light = true) => new Promise((done) => {
    let x = from; const dir = to > from ? 1 : -1; hen.setVisible(true).setAlpha(1); lamp.setVisible(light); hen.anims.play(dir > 0 ? 'henrik-right' : 'henrik-left', true);
    const ev = scene.time.addEvent({ delay: 16, loop: true, callback: () => { x += dir * v * Math.min(0.05, scene.game.loop.delta / 1000); const end = (to - x) * dir <= 0; if (end) x = to; const X = px(vx(x)) - 8, Y = vy(roadY(x)) * T; hen.setPosition(X, Y).setDepth(10 + Y / 1000); lamp.setPosition(X + dir * 5, Y + 2); if (end) { ev.remove(); hen.anims.stop(); hen.setFrame(dir > 0 ? 6 : 3); done(); } } });
    scene.events.once('shutdown', done);
  });
  B.hide = () => { // off the road and in behind something, like anybody would
    const p = scene.player, tx = Math.floor(p.x / T), ty = Math.floor(p.y / T); let best = null, bd = 99;
    for (let x = tx - 6; x <= tx + 6; x++) for (let y = ty - 8; y <= ty + 8; y++) { if (solid(x, y) || Math.abs(y - vy(roadY(V.x + x * V.u))) < 3.2) continue; const south = y > vy(roadY(V.x + x * V.u)), cover = solid(x, y + (south ? -1 : 1)) ? 5 : solid(x - 1, y) || solid(x + 1, y) ? 1 : 0; const d = Math.hypot(x - tx, y - ty) - cover; if (d < bd) { bd = d; best = [x, y]; } }
    return best ? C.zille(best, { run: true }) : Promise.resolve();
  };
  const back = async () => {
    S.busy = true; scene.playing = false; scene.player.setVelocity(0); sweat.setText('!'); sfx('slam'); scene.cameras.main.shake(250, 0.004);
    S.caught++; S.fails++; await wait(500);
    await ui.say(null, pick([`Lyset rammer dig midt i ansigtet. "Hallo?" siger en stemme. Du kaster dig baglæns ind i en hæk med ${D()} i favnen, og løber bukket tilbage, til mørket lukker sig.`, 'Lyskeglen stopper. Den bliver stående. Du er allerede på vej tilbage gennem haverne, med hjertet oppe i halsen.', `"Er der nogen?" ${D()} giver et enkelt ræveagtigt bjæf fra sig og løber i en stor bue. "Åh, en ræv," mumler han. God hund. Forfra.`]));
    scene.cameras.main.fadeOut(300); await wait(350);
    const cp = scene.area.spawn[S.sec === 2 ? 'cp1' : 'start']; scene.player.body.reset(px(cp.x), px(cp.y)); if (scene.dog) scene.dog.setPosition(px(cp.x) + 12, px(cp.y)); scene.trail = []; sweat.setText(''); place();
    scene.cameras.main.fadeIn(300); scene.playing = true; S.busy = false;
    if (S.fails === 5) ui.toast('En telefon ringer inde i mørket. Henrik mumler noget og går hjemad ad en sti mellem haverne. <b>Vejen er fri. Gå nu.</b>', 6000);
    else if (S.fails === 3) ui.toast('Hans lygte er næsten død nu. Hold dig i kanten af vejen, så ser han dig ikke.', 5000);
    else if (S.fails === 2) ui.toast('Han går langsommere nu, og hans lygte er ved at løbe tør. Vent bag en hæk eller i en have, til han er gået forbi.', 6000);
  };
  scene.time.addEvent({ delay: 33, loop: true, callback: () => {
    if (SC !== scene || S.busy || scene.leaving) return;
    const p = scene.player, tx = Math.floor(p.x / T), ty = Math.floor((p.y + 5) / T);
    for (const w of S.wires) { // the dog growls close to a wire
      if (w.off) continue; const dx = Math.abs(p.x - px(w.tx)), near = dx < 52 && ty >= w.y0 - 1 && ty <= w.y1 + 1;
      const a = near ? 0.5 + 0.5 * (1 - dx / 52) : 0; w.line.setAlpha(a); w.bells.forEach((b) => b.setAlpha(a));
      if (near && !w.told) { w.told = true; sfx('sniff'); ui.toast(`🐾 ${D()} stivner og knurrer lavt. Der er noget foran jer. Gå helt hen til tråden, og tryk <b>E</b>.`, 4500); }
      if (tx === w.tx && ty >= w.y0 && ty <= w.y1) { sfx('bells'); w.told = false; back(); return; }
    }
    if (ui.busy) return;
    S.t += 0.033;
    if (S.sec === 1 && p.x < px(vx(612))) return checkpoint(scene, S, place, sweat, g);
    if (S.sec === 2 && p.x < px(vx(392))) return smsScene(scene, S, place, sweat, g);
    if (S.sec > 2 || S.free) return;
    const [a, b] = PATROL[S.sec], ease = [0, 0.12, 0.25, 0.5, 0.62][Math.min(4, S.fails)], slow = S.fails > 1 ? 0.7 : 1;
    if (S.turn > 0) S.turn -= 0.033; else { S.x += S.dir * (31 / 16 * V.u) * 0.033 * slow; if (S.x > b || S.x < a) { S.x = Math.max(a, Math.min(b, S.x)); S.dir *= -1; S.turn = 1.3; } }
    const X = px(vx(S.x)) - 8, Y = vy(roadY(S.x)) * T; hen.setPosition(X, Y).setDepth(10 + Y / 1000);
    if (S.turn > 0) { hen.anims.stop(); } else hen.anims.play(S.dir > 0 ? 'henrik-right' : 'henrik-left', true);
    const base = S.dir > 0 ? 0 : Math.PI, ang = base + Math.sin(S.t * 1.15) * 0.55, R = 132 * (1 - ease), half = 0.36; lamp.setPosition(X + S.dir * 5, Y + 2);
    // the beam, ray by ray: trees, hedges and houses stop it
    g.clear(); const pts = [{ x: X, y: Y }];
    for (let k = -8; k <= 8; k++) { const r = ang + (k / 8) * half; let d = 6; for (; d < R; d += 5) if (solid(Math.floor((X + Math.cos(r) * d) / T), Math.floor((Y + Math.sin(r) * d) / T))) break; pts.push({ x: X + Math.cos(r) * d, y: Y + Math.sin(r) * d }); }
    g.fillStyle(0xfff0c0, 0.2); g.fillPoints(pts, true); g.fillStyle(0xfff8e0, 0.12); g.fillPoints([pts[0], ...pts.slice(6, 13)], true);
    const dx = p.x - X, dy = p.y + 3 - Y, dist = Math.hypot(dx, dy); let vis = false;
    if (dist < R) { let da = Math.atan2(dy, dx) - ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) < half || dist < 20) { vis = true; for (let d = 6; d < dist; d += 5) if (solid(Math.floor((X + (dx / dist) * d) / T), Math.floor((Y + (dy / dist) * d) / T))) { vis = false; break; } } }
    const old = S.seen; S.seen = vis ? S.seen + 0.033 * (dist < 60 ? 2 : 1) : Math.max(0, S.seen - 0.03);
    sweat.setPosition(X, Y - 10).setText(S.seen > 0.12 ? '?' : ''); if (old <= 0.12 && S.seen > 0.12) sfx('pulse');
    if (S.seen > [0.5, 0.65, 1, 1.6, 2.4][Math.min(4, S.fails)]) back();
  } });
  if (window.__d24) window.__d24.st = S;
}
async function checkpoint(scene, S, place, sweat, g) {
  S.busy = true; scene.player.setVelocity(0); set('cp1'); sfx('tick'); g.clear(); sweat.setText('');
  await C.scene(() => C.all([B.hide()], 4)); const pass = B.hen24(655, 602, 11);
  await ui.talk([
    [null, 'Du ligger fladt bag en hæk. Knirk. Knirk. Knirk. Henrik går forbi på vejen, tre meter fra dig. Han nynner. "Glade jul."'],
  ]); await C.scene(() => pass); C.face('henrik', 'down');
  await ui.talk([
    [null, 'Så standser han. Lygten hviler på sneen. Han siger noget, helt lavt, til ingen: "Kom nu bare."'],
    [N(), `(hvisker) Hvem taler han til, ${D()}?`],
    [null, 'Han går videre mod vest. Foran dig nu.'],
  ]);
  await C.scene(() => B.hen24(602, 532, 17));
  S.sec = 2; place(); S.busy = false; ui.toast('Kontrolpunkt nået.', 2500);
}
async function smsScene(scene, S, place, sweat, g) {
  S.busy = true; scene.player.setVelocity(0); set('cp2'); g.clear(); sweat.setText(''); sfx('pulse');
  await C.scene(() => C.all([B.hide(), B.hen24(376, 350, 11)], 4)); const phone = scene.addGlow(px(vx(350)) - 8, vy(roadY(350)) * T, 0.35, 0.8, 0x7fb4ff);
  await ui.talk([
    [null, 'Vejen begynder at svinge. Foran dig ligger fjorden som en stor, grå flade. Henrik står i svinget. Hans ansigt bliver pludselig blåt nedefra.'],
    [null, 'Han skriver på sin telefon.'],
  ]);
  sfx('beep');
  await ui.talk([[null, '📱 Din lomme summer. Du trykker den flad mod sneen, før lyset når ud.'], [HB, '"Glædelig jul. Er du vågen? – H."', 'henrik']]);
  for (;;) {
    const c = await ui.choose(N(), 'Han står tredive meter væk og kigger på sin skærm. Hvad gør du?', ['Svar: "Ja, lige stået op. Glædelig jul, Henrik!"', 'Svar: "Nej 😴"', 'Ring til Krogh', 'Svar ikke. Klokken er 06:38, og du har fri.']);
    if (c === 3) break;
    sfx('wrong'); await ui.say(null, ['Hans telefon ville lyse op. Og han ville kigge op. Lige her, i mørket, i den retning, lyset fra din skærm kom fra. Du sletter det.', 'Hvem skriver "nej", når de sover? Du sletter det.', 'Din stemme ville kunne høres helt ud på isen.'][c]);
  }
  await ui.talk([
    [null, 'Du svarer ham ikke. For første gang i tre uger.'],
    [null, 'Han venter. Et minut. Så nikker han, som om det var et svar i sig selv, og slukker lygten.'],
  ]); phone.destroy(); await C.scene(() => B.hen24(350, 324, 11, false)); sfx('creak');
  await ui.talk([
    [null, 'En dør, der går op. En dør, der går i. Bagefter er der ikke andet end vinden.'],
  ]);
  set('sms'); S.sec = 3; place(); S.busy = false; playMusic('lyndby');
  ui.toast('Vejen er fri. Hen til svinget, ned mod fjorden.', 5000);
}

// ================= 14ø, seen from the road =================
function grunden(scene) {
  if (sq('anholdt')) { if (!B.f) flagUp(scene); if (sq('afsnit')) JETTY.forEach(([k]) => { C.face(k, 'right'); }); else if (sideDone() || sq('vante_h')) dawnLife(); if (!sq('afsnit')) whenFree(scene, 900, arrivals); else if (!sq('sol')) whenFree(scene, 700, () => ui.toast('Alle går ud på broen. Gå med. (Enden af bådebroen)', 6000)); return; }
  if (sq('anklag')) return whenFree(scene, 600, theIce);
  if (sq('slam')) return;
  if (sq('storm') && !sq('brev')) { // round the house from both sides, in through the door
    C.put('cop1', [40, 21]); C.put('cop2', [41, 22]); C.put('cop3', [41, 20]); C.enter('birgitte_ude', 'birgitte', BOSS, [42, 22]);
    C.leave('birgitte', [33, 21], { run: true });
    C.walk('cop1', [22, 18], { run: true, face: 'right' }).then(() => C.loop('cop1', [['wait', 2, 5], ['go', 22, 14], ['face', 'right'], ['wait', 2, 4], ['go', 23, 21], ['face', 'up']]));
    C.walk('cop2', [36, 27], { run: true, face: 'up' }).then(() => C.loop('cop2', [['wait', 2, 5], ['go', 33, 27], ['face', 'left'], ['wait', 2, 4], ['go', 38, 23], ['face', 'up'], ['wait', 1, 3], ['go', 36, 27]]));
    C.walk('cop3', [30, 21], { run: true, face: 'up' }).then(() => C.loop('cop3', [['wait', 3, 6], ['go', 36, 21], ['face', 'up'], ['wait', 3, 6], ['go', 30, 21], ['face', 'up']]));
    C.loop('hassan', [['face', 'down'], ['wait', 3, 6], ['go', 18, 21], ['face', 'down'], ['wait', 2, 4], ['go', 21, 21]]);
  }
  if (sq('storm') && sq('brev') && !sq('spor')) { // Krogh sends everybody out on the ice
    C.enter('birgitte_ude', 'birgitte', BOSS, [30, 22]); ['birgitte', 'cop3', 'cop1', 'cop2'].forEach(async (k, i) => { await C.wait(i * 0.5); await C.walk(k, [4, 22], { run: true }); C.leave(k, [1, 20 + i], { run: true, ghost: true }); });
    return;
  }
  if (sq('storm') && !sq('brev')) return whenFree(scene, 700, () => ui.toast('Kapitel 3 · <b>Huset</b>. Krogh er derinde.', 5000));
  if (!sq('vindue')) scene.time.addEvent({ delay: 250, loop: true, callback: () => { const p = scene.player; if (SC === scene && !ui.busy && !scene.leaving && sq('inde') && !sq('vindue') && !B.peek && p.x < px(41) && p.y > px(19)) peek(); } });
  if (!sq('inde')) whenFree(scene, 1200, async () => {
    set('inde');
    await ui.talk([
      [null, 'Matrikel 14ø. Helt for enden af Smedegårdsvej, dér, hvor grusvejen drejer. Et langt, rødt træhus. En flagstang uden flag. En bådebro ud i mørket.'],
      [N(), 'Det er det samme hus. 1989. Bare med sne på.'],
      [null, `${D()} har løftet snuden. Lavendel og te. Den trækker mod det lille anneks syd for huset.`],
      [RADIO, 'Kasper: "Jeg kan høre jer. Han er i huset. Der er lys i to vinduer. Annekset er mørkt. I har måske fem minutter."', 'kasper'],
    ]);
    ui.toast('Kapitel 2 · <b>Annekset</b>. Hold afstand til vinduerne, og gå til annekset med hængelåsen.', 6000);
  });
}
async function peek() { // Henrik lays the table
  if (sq('vindue') || B.peek) return; B.peek = true;
  await C.scene(() => C.all([C.zille([37, 21], { face: 'up' })], 4)); await G.windowScene(SC); set('vindue');
  await ui.talk([[null, `Du sidder helt stille i sneen med ryggen mod muren. ${D()} har lagt sig oven på dine fødder.`], [N(), '(hvisker) To tallerkener. Hvem er den anden til?']]);
}
async function annexDoor() {
  if (sq('laas')) return true;
  if (!sq('vindue')) { await peek(); await C.scene(() => C.all([C.zille([35, 27], { face: 'up' })], 5)); }
  await ui.talk([[null, 'Hængelåsen fra Netto. 49,95 kroner. Den eneste ting, der står mellem dig og 24 dage.'], [N(), 'Jeg har en dirk. Jeg skal bare gøre det, når det blæser.']]);
  if (!await G.lockGame()) return true;
  set('laas'); SC.lyLock?.setVisible(false);
  await ui.talk([[null, `Døren knirker. ${D()} presser sig forbi dine ben, før du når at sige noget.`], [N(), '(hvisker) Maja? Politiet. Det er slut nu. Du skal hj–']]);
  goTo('anneks', 'door'); return true;
}

// ================= 2 · the annex =================
async function anneksIn() {
  if (!sq('laas') || sq('tom')) return;
  set('tom');
  await ui.talk([
    [null, 'Sengen er tom.'],
    [null, `${D()} står midt på gulvet og drejer rundt om sig selv. Lugten er overalt. Hun er ingen steder.`],
    [N(), 'Dynen er varm. En varmedunk. En kop te med damp på. Hun var her for en halv time siden.'],
    [RADIO, `Kasper: "${N()}? Har du hende?"`, 'kasper'],
    [N(), '… Nej. Han har flyttet hende. Lige før vi kom.'],
    [RADIO, 'Krogh: "Hvordan kunne han vide, at vi kom?"', 'birgitte'],
    [N(), 'Giv mig to minutter. Hun er podcaster. Hun har siddet her i 24 dage. Hun har efterladt noget.'],
  ]);
  ui.toast('Lys rundt i annekset. Tryk <b>E</b> på væggen, sengen eller bordet.', 6000);
}
async function annexSearch() {
  if (sq('soeg')) return cipher();
  const found = {}; G.PAIRS.forEach((_, i) => { if (sq(`r${i}`)) found[i] = true; });
  if (!await G.searchGame(found, (i) => set(`r${i}`))) return true;
  set('soeg'); return cipher();
}
async function cipher() {
  if (sq('kode')) return radio();
  if (!await G.cipherGame()) return true;
  set('kode'); sfx('clue');
  await ui.talk([[N(), 'Radioen. Hun har gemt det i radioen.'], [null, 'Du vender Birthes gamle transistorradio om. I batterirummet ligger der ingen batterier. Der ligger et kassettebånd. "Julesange 1989 – Birthes."']]);
  ui.toast('Radioen står på det lille bord. Sæt båndet i.', 4500);
  return true;
}
async function radio() {
  if (!sq('kode')) return sayT(null, 'En transistorradio med båndoptager. Lågen til båndet er tom. Knappen med den røde prik – REC – er slidt helt blank.');
  if (sq('baand')) { if (!sq('storm')) return afterTape(); return sayT(null, 'Radioen. Båndet ligger i din inderlomme.'); }
  if (!await G.tapeGame()) return true;
  set('baand'); return afterTape();
}
async function afterTape() { // (also after a reload in the middle of this: see onEnter)
  if (B.after) return true; B.after = true;
  await ui.talk([
    [null, 'Båndet kører videre i stilheden. Klokkespil. Du står helt stille.'],
    [N(), '"Krogh har sendt os alle på juleferie." Det skrev jeg. Det var MIG, der …'],
    [RADIO, 'Krogh: (en lang pause) "Han har ret. Jeg har aldrig givet nogen juleferie."', 'birgitte'],
    [N(), 'Hun optog ham. I 24 dage lavede hun afsnit 48, mens han sad og drak te med hende. Han har tilstået det hele, Krogh. Jeg har det i lommen.'],
    [RADIO, `Krogh: "Så passer du på den lomme. Alle enheder. <b>Nu.</b>"`, 'birgitte'],
  ]);
  set('storm');
  const lift = await black('06:51', 'Aktionsstyrken går ind', 2400); sfx('slam'); setTimeout(() => sfx('slam'), 500);
  await lift(); goTo('grunden', 'anneks'); return true;
}

// ================= 3 · the house =================
function hus(scene) {
  if (sq('slam')) { dark(scene); return; }
  if (sq('storm') && !sq('hus')) whenFree(scene, 700, async () => {
    set('hus'); C.walk('birgitte', [7, 5], { face: 'left' });
    C.loop('cop4', [['go', 15, 5], ['face', 'up'], ['wait', 2, 4], ['go', 14, 9], ['face', 'right'], ['wait', 2, 4], ['go', 13, 4], ['face', 'left'], ['wait', 3, 5]]);
    await ui.talk([
      ['Aktionsstyrken', '"KLART!" … "Klart ovenpå!" "Der er ikke noget ovenpå." "… Klart!"', 'betjent'],
      [null, 'Huset er tomt.'],
      [null, 'Brændeovnen buldrer. To stearinlys brænder på et bord med hvid dug. To tallerkener. To glas. Risalamande i en glasskål, med en ske i.'],
      [BOSS, `${N()}. Der ligger et brev. Det er til dig.`, 'birgitte'],
    ]);
  });
  if (sq('spor') && !sq('slam')) whenFree(scene, 900, async () => {
    set('slam'); sfx('relay'); sfx('power');
    await ui.talk([
      [null, 'Du lukker døren bag dig. Stilhed. Krogh og de andre er tre hundrede meter ude på isen med hver sin lygte.'],
      [null, 'KLIK.'],
    ]);
    dark(scene);
    await ui.talk([
      [null, 'Lyset går. Alt lyset. Også stearinlysene, i ét pust, som om nogen åbnede en dør et sted under dig.'],
      [N(), 'Krogh? Kasper? Han er i huset. Jeg gentager: Han er i huset.'],
      [RADIO, '"… kshh … hører dig ikke … kshhh … ude på …"', 'kasper'],
      [null, `${D()} står på gulvtæppet. Stiv som et bræt. Den skraber med poten. Én gang. To gange.`],
    ]);
    ui.toast(`${D()} har fundet noget under gulvtæppet.`, 5000);
  });
}
function dark(scene) {
  if (B.dark) return; B.dark = true; scene.huTable?.setTexture('hu_table_off'); scene.huFire?.forEach((g) => { scene.tweens.killTweensOf(g); g.setVisible(false); });
  scene.children.list.filter((o) => o.texture?.key === 'glow').forEach((g) => { scene.tweens.killTweensOf(g); g.setVisible(false); }); // every lamp in the house
  // darkness with a hole in it: a small ring round her and a beam the way she looks
  const rt = scene.add.renderTexture(0, 0, scene.mapW * T, scene.mapH * T).setOrigin(0).setDepth(20), hole = scene.make.image({ key: 'glow', add: false }); let ang = null;
  const draw = () => {
    const p = scene.player; if (!p || !rt.scene) return; const goal = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[p.dir] ?? 0;
    ang = ang === null ? goal : ang + Math.atan2(Math.sin(goal - ang), Math.cos(goal - ang)) * 0.22; const fl = 1 + Math.sin(scene.time.now / 90) * 0.02;
    rt.clear(); rt.fill(0x04060e, 0.95);
    for (const [d, s] of [[0, 0.75], [12, 0.8], [26, 1.05], [44, 1.4], [64, 1.75]]) { hole.setScale(s * fl).setAlpha(1); rt.erase(hole, p.x + Math.cos(ang) * d, p.y + Math.sin(ang) * d); }
  };
  draw(); scene.time.addEvent({ delay: 16, loop: true, callback: draw });
}
async function letter() {
  await ui.message('Et ark brevpapir. Sort fyldepen. Dobbeltstreger.', `<div class="d24-letter"><p>Kære ${N()}.</p><p>Den ene tallerken er til dig.</p><p>Birgitte Krogh har ikke givet nogen juleferie siden 1994, og dengang var det, fordi stationen brændte. Det var en god løgn. Den var bare skrevet af en, der er for ny til at vide det.</p><p>Du har svaret mig hver aften i tre uger. Det har jeg sat pris på. Mere end du tror.</p><p>Led ikke efter mig. Isen bærer en mand på 78 kilo, hvis han ved, hvor han skal gå. Jeg ringer, når jeg er i land på den anden side, og siger, hvor hun er. Hun mangler ingenting.</p><p>Spis noget. Mandlen er i skålen.</p><p class="sig">– H.</p></div>`, 'Læg brevet');
  if (sq('brev')) return true;
  set('brev'); sfx('clue');
  await ui.talk([
    [BOSS, 'Han er gået over isen. Der er spor hele vejen ned til broen og ud. Jeg sender alle derud. NU.', 'birgitte'],
    [N(), 'Hvor er Maja så?'],
    [BOSS, 'Det siger han, når vi har ham. Hassan står ved sporene. Kom.', 'birgitte'],
    [null, `Du kigger på bordet. På lysene. De er ikke brændt ret langt ned. ${D()} vil ikke med ud.`],
  ]);
  C.leave('birgitte', [5, 10], { run: true }); C.leave('cop4', [5, 10], { run: true });
  ui.toast('Gå ud til Hassan, og undersøg fodsporene ved stien mod broen.', 5500);
  return true;
}
async function tracks() {
  if (!sq('brev')) return sayT(HASSAN, 'Krogh er i huset. Der ligger et brev til dig. Jeg bliver her og passer på sporene.', 'hassan');
  if (sq('spor')) return sayT(null, 'Sporene fra huset til broen. Alle tåspidser peger mod fjorden. Men de lyver.');
  await ui.talk([
    [HASSAN, 'Ét sæt støvler. Størrelse 44. Fra døren og ud ad broen. Krogh er allerede ude på isen med alle mand.', 'hassan'],
    [N(), 'Vent. Kig på dem, Hassan. Der er noget galt med dem. Gå lige en tur ved siden af.'],
    [HASSAN, 'En tur?', 'hassan'],
    [N(), 'Forlæns. Og så baglæns.'],
  ]);
  await C.scene(async () => { await C.walk('hassan', [16, 21]); await C.wait(0.4); await C.walk('hassan', [21, 21], { slow: true, back: true, face: 'player' }); });
  if (!await G.trackGame()) return true;
  set('spor');
  await ui.talk([
    [HASSAN, 'Han gik baglæns. Han gik ud på broen og bakkede hele vejen hjem i … Åh, for …', 'hassan'],
    [N(), 'Han ville have os alle sammen ud på isen. Og nu er vi det. Alle, undtagen dig og mig.'],
    [HASSAN, 'Radioen er død herude. Jeg løber ud efter Krogh. Fem minutter. Du går IKKE ind alene.', 'hassan'],
  ]);
  C.walk('hassan', [4, 22], { run: true }).then(() => C.leave('hassan', [1, 21], { run: true, ghost: true }));
  await ui.talk([
    [null, `Hassan løber. Bag dig, inde fra huset, lyder et enkelt, dæmpet bump. ${D()} er allerede på vej.`],
    [N(), '… Jeg er heller ikke alene.'],
  ]);
  ui.toast('Tilbage til huset.', 4000); return true;
}
async function rug() {
  if (sq('lem')) { goTo('bunker', 'stige'); return true; }
  if (!sq('slam')) return sayT(null, 'Et rødt, vævet gulvtæppe. Det ligger ikke helt lige. Alt andet i huset ligger helt lige.');
  if (sq('opskrift') && sq('broderi') && !sq('birthe')) return sayT(null, `${D()} går væk fra tæppet, ind i soveværelset, og kradser på den nederste skuffe i Birthes skrivebord. Den vil ikke gå herfra, før du har set efter.`);
  if (!B.rug) { B.rug = true; await ui.say(null, 'Du trækker tæppet væk. En lem af eg, sat ned i gulvet, så glat, at man ville gå hen over den i fyrre år uden at vide det. En messinglås med fire hjul.'); }
  if (!await G.hatchGame(sq('opskrift'))) { if (!sq('opskrift')) ui.toast('Det her er Birthes hus. Hun skrev alt ned. Hvor skriver man ting ned i et sommerhus?', 6000); return true; }
  set('lem'); goTo('bunker', 'stige'); return true;
}

// ================= 4 · under the house =================
function bunker(scene) {
  if (sq('pas') || sq('bank')) scene.interactables.forEach((it) => { if (it.id === 'b_pas') it.off = true; });
  scene.cameras.main.setBounds(0, 0, scene.mapW * T, scene.mapH * T + 70); // so the text box never covers the iron door
  if (sq('anklag')) return;
  if (!sq('klap')) {
    whenFree(scene, 900, () => ui.talk([
      [null, 'En stige af jern. Hvidkalket beton. Rør og ledninger under loftet. Det her er ikke en kælder.'],
      [N(), '"1943." Og noget på tysk. En lyttepost fra krigen. De byggede bare et sommerhus ovenpå.'],
      [null, 'Langt inde i mørket: Bank. Bank. Bank.'],
    ]));
  }
  const hits = [[14, 10, 'ned'], [13, 5, 'trin'], [24, 8, 'lys']]; let last = 0;
  scene.time.addEvent({ delay: 200, loop: true, callback: () => {
    if (SC !== scene || ui.busy || scene.leaving || sq('bank')) return;
    const p = scene.player, tx = Math.floor(p.x / T), ty = Math.floor(p.y / T), now = scene.time.now;
    if (!sq('klap') && (tx > 4 || ty > 4)) { set('klap'); sfx('slam'); scene.cameras.main.shake(400, 0.006); whenFree(scene, 500, () => ui.talk([[null, '<b>BRAG.</b> Over dig falder lemmen i. Noget tungt bliver skubbet hen over den.'], [null, 'Så er der skridt. Langsomme. De går den samme vej som dig. Bare ovenover.'], [N(), `(hvisker) Bliv tæt på mig, ${D()}.`], [null, 'Bank. Bank. Bank. Det kommer fra alle vegne på én gang. Betonen kaster lyden rundt.']])); whenFree(scene, 1500, () => ui.toast('Et sted hernede må man kunne høre, hvor lyden kommer fra. <b>Radiorummet</b>.', 6000)); return; }
    for (const h of hits) if (sq('klap') && !h.done && Math.abs(h[0] - tx) <= 1 && Math.abs(h[1] - ty) <= 2) {
      h.done = true;
      if (h[2] === 'trin') { sfx('step'); setTimeout(() => sfx('step'), 600); ui.toast('Støv drysser ned fra loftet. Han står lige over dig.', 3800); }
      else if (h[2] === 'lys') { sfx('creak'); ui.toast('Et sted bag dig: et knirk af jern. En stige, nogen træder på.', 4200); }
      else { sfx('pulse'); ui.toast(`${D()} trækker. Lavendel. Den er sikker.`, 3500); }
    }
    if (now - last > 7000) { last = now;  sfx('knock'); setTimeout(() => sfx('knock'), 330); setTimeout(() => sfx('knock'), 660); ui.toast(!sq('horn') ? 'Bank. Bank. Bank. <b>Hvorfra?</b>' : ty >= 8 ? (tx < 15 ? 'Bank. Bank. Bank. <b>Lige foran dig.</b>' : 'Bank. Bank. Bank. <b>Tættere på.</b> Fra vest, ned ad gangen.') : tx < 20 ? 'Bank. Bank. Bank. <b>Bag væggen i køjerummet.</b>' : sq('pas') ? 'Bank. Bank. Bank. <b>Nede ad gangen.</b>' : 'Bank. Bank. Bank. <b>Lige bag væggen her.</b>', 2600); }
  } });
}
async function ironDoor() {
  if (sq('hvem')) return true;
  if (!sq('bank')) {
    await ui.talk([
      [null, 'En jerndør med rust som gamle landkort. Der er ingen lås på den her side. Ridserne omkring håndtaget er helt nye. Nogen har prøvet at komme <i>ind</i>.'],
      [null, 'Du lægger øret mod metallet. En lille bevægelse. Så: Bank. Bank. Bank.'],
      [N(), 'Hun har spærret sig inde. Han kan ikke komme ind til hende. <b>Hun</b> har låst <b>ham</b> ude.'],
      [N(), `Hun ved ikke, hvem vi er, ${D()}. Hun tror, det er ham. Vi må svare hende på hendes eget sprog.`],
    ]);
    if (!await G.knockGame()) return true;
    set('bank');
  }
  if (!sq('hund')) {
    await ui.talk([
      [null, 'Ingen svarer. Men der er nogen, der er holdt op med at trække vejret.'],
      [N(), 'Hun hører os. Hun tør bare ikke tro på det.'],
      [null, `Nede ved gulvet sidder en rist. Fyrre centimeter bred. ${D()} har allerede hovedet inde i den.`],
      [null, `Du tager Majas vante frem fra inderlommen. Den grønne, med det lille "M". "Kan du give hende den her?"`],
      [null, `${D()} tager den helt forsigtigt mellem tænderne.`],
    ]);
    await G.ventGame(SC); set('hund'); SC.dog?.setVisible(false); B.inside = true;
    await ui.talk([
      [MAJA, '(bag jernet, næsten uden stemme) … Hvad … Hej? Hvor kommer du fra?', 'maja_graa'],
      [null, 'En lang pause. En lyd, som når nogen begraver ansigtet i en pels.'],
      [MAJA, 'Det er min vante. Den glemte jeg på biblioteket.', 'maja_graa'],
      [N(), 'Niels har passet på den.'],
      [MAJA, 'Han har ikke nogen hund. … Men han kunne have stjålet den. Vanten. Og hunden.', 'maja_graa'],
    ]);
  }
  await ui.talk([
    [MAJA, 'Den rytme, du bankede, kender alle, der har hørt mit program. Det har han også. Hvem er du?', 'maja_graa'],
    [N(), `Jeg hedder ${N()}. Jeg er fra politiet.`],
    [MAJA, 'Det var han også.', 'maja_graa'],
    [null, 'Stilhed.'],
    [MAJA, 'Han ved alt om mig. Men han ved ikke, hvad jeg har gemt. Hvis du virkelig har fulgt mine spor … så ved du det. Fire spørgsmål. Ét forkert svar, og jeg siger ikke mere.', 'maja_graa'],
  ]);
  const Q = [
    ['Der hang en nøgle hjemme hos mig. Hvad stod der på den?', ['S', 'K', 'E', 'L'], 1, 'K. For kælderen. Lærkevej 9.'],
    ['Jeg låste en dagbog inde i et strandhus. Hvad var koden?', ['0807', '2006', '1507', '4471'], 2, '15. juli. Natten, hvor Lotte cyklede hjem.'],
    ['Jeg afleverede en bog ni år for sent. Hvad hedder den?', ['"Sandheden om Sandby"', '"Ét spørgsmål mere"', '"Kunsten at tie"', '"Ingen så noget"'], 1, '"Ét spørgsmål mere". Bag reolen ved vinduet.'],
    ['Og hvem er det, jeg har passet på hele tiden?', ['Dig selv', 'Emil', 'Henrik', 'Lotte. Hun lever. Hun har sagt sit navn højt.'], 3, null],
  ];
  for (const [q, a, ok, r] of Q) for (;;) {
    const c = await ui.choose(MAJA, q, a, 'maja_graa');
    if (c === ok) { sfx('tick'); if (r) await ui.say(N(), r); break; }
    sfx('wrong'); await ui.say(MAJA, pick(['Nej. … Gå væk.', '(ingen lyd) … Prøv igen. Hvis du er den, du siger.', 'Det ville han også have svaret.']), 'maja_graa');
  }
  sfx('slam'); await wait(400); sfx('unlock');
  await ui.talk([
    [null, 'Der bliver helt stille. Så lyder der et skrab. Noget tungt, der bliver flyttet. En jernstang. En kasse. En til.'],
    [null, 'Døren går op.'],
  ]);
  sfx('creak'); C.enter('maja_graa', 'maja', MAJA, [3, 10], { dir: 'right' }); openIron(SC);
  await C.scene(async () => { await C.all([C.zille([8, 10], { face: 'left' })], 3); if (B.inside && SC.dog) { SC.dog.setPosition(px(3), px(10) + 4); SC.dog.setVisible(true); B.inside = false; } await C.wait(1.6); });
  set('hvem'); playMusic('lotte'); await C.scene(() => C.all([C.walk('maja', [6, 10], { slow: true, face: 'right' })], 5)); sfx('heart');
  await ui.talk([
    [null, 'Hun er mindre, end du troede. Emils grå trøje. Et tæppe om skuldrene. Hun kniber øjnene sammen mod dit lys.'],
    [MAJA, 'Er hun … er Lotte okay?', 'maja_graa'],
    [N(), 'Hun er okay. Hun er tættere på, end du tror.'],
    [null, `${D()} går hen til hende, meget langsomt, og lægger sin snude i hendes hånd. Den med vanten på.`],
    [MAJA, '(hun griner, og så græder hun, og så griner hun igen) Hej. Hej, du. Du lugter af sne.', 'maja_graa'],
    [N(), 'Du optog ham.'],
    [MAJA, 'Han ville så gerne snakke. Det vil de alle sammen. Man skal bare stille ét spørgsmål mere. … I morges tog han mig herned. Han skulle hente tæpper. Så jeg smækkede døren i.', 'maja_graa'],
    [MAJA, 'Han fandt ud af det med båndet i nat. Han leder efter det. Han går ingen steder uden det.', 'maja_graa'],
    [N(), 'Det ligger i min inderlomme.'],
    [null, 'Maja ser på dig. Så ser hun forbi dig. Al farven forlader hendes ansigt.'],
  ]);
  playMusic('snigen'); sfx('step');
  return accuse();
}

// ================= 5 · Henrik in the tunnel =================
async function accuse() {
  if (sq('anklag')) return true;
  await C.scene(async () => { // she turns round, he comes out of the dark with the lamp
    const n = C.has('henrik') ? null : C.enter('henrik', 'henrik', HB, [24, 6], { dir: 'down' });
    if (n) { const s = SC, h = n.n, g = B.lampGlow = s.addGlow(h.x, h.y, 1.2, 0.75, 0xffb050); B.lamp = s.add.rectangle(h.x, h.y, 4, 5, 0xffd27a).setStrokeStyle(1, 0x3a2a1a).setDepth(11); s.time.addEvent({ delay: 16, loop: true, callback: () => { if (B.lampDown || !h.scene) return; const dx = { left: -6, right: 6, up: 5, down: -5 }[h.dir] || 0; g.setPosition(h.x + dx, h.y + 4); B.lamp.setPosition(h.x + dx, h.y + 5).setDepth(h.depth + 0.001); } }); }
    await C.all([C.zille([8, 10], { face: 'right' })], 2); C.face('maja', 'right');
    const come = C.walk('henrik', [13, 10], { face: 'left' }); await C.look(16, 10, 1300); await C.all([come], 8); await C.look(10, 10, 700);
  });
  await ui.talk([
    [HB, `Godmorgen, ${N()}.`, 'henrik'],
    [null, 'Han står for enden af gangen med en petroleumslampe. Grå trøje. Kasket. Han ligner en, der er på vej ud for at hente avisen.'],
    [HB, 'Du svarede ikke på min sms. Det var første gang. Så vidste jeg, at du var tæt på.', 'henrik'],
    [HB, 'Giv mig båndet. Så går jeg. Naboens bil står bag nummer 41. Jeg passer huset for dem om vinteren. Ingen kommer noget til.', 'henrik'],
  ]);
  for (;;) {
    const c = await ui.choose(N(), 'Krogh er ude på isen. Fem minutter. Din hånd er i lommen, på radioen.', ['Giv ham båndet', 'Træk vejret. Tryk sendeknappen ind, og hold den nede', 'Løb']);
    if (c === 1) break;
    sfx('wrong'); await ui.say(null, c === 0 ? 'Maja tager fat i dit ærme. Hun siger ingenting. Hun ryster bare på hovedet. Nej. Ikke efter 24 dage.' : 'Hvorhen? Der er én gang. Og han står i den.');
  }
  sfx('static');
  await ui.talk([
    [null, 'Klik. En lille, rød lampe i din lomme. <b>Nu hører de alt.</b>'],
    [N(), 'Du får det ikke. Men du har skrevet til mig i tre uger. Så nu taler vi. Om det hele.'],
  ]); if (B.lamp) { B.lampDown = true; const q = SC, h = C.get('henrik').n; q.tweens.add({ targets: [B.lamp, B.lampGlow], x: h.x - 9, y: h.y + 6, duration: 450 }); }
  await ui.talk([
    [HB, '(han sætter lampen fra sig på gulvet) Ja. Det skylder jeg dig vel.', 'henrik'],
  ]);
  playMusic('anklage');
  await G.accuseGame();
  playMusic('snigen'); sfx('static');
  await ui.talk([
    [N(), 'Du siger, hun er død.'],
    [null, 'Du tager radioen op af lommen. Den har lyst rødt hele tiden. Du skruer helt op.'],
    [RADIO, '… kshhh …', null],
    [RADIO, '<b>"Jeg hedder Lotte."</b>', 'lotte'],
    [null, 'Henrik holder op med at bevæge sig.'],
    [RADIO, '<b>"Jeg lever."</b>', 'lotte'],
    [RADIO, '"Jeg sidder i en bil ved en kirke. Jeg er 37 år. Jeg har en hest og en høne, der hedder Agnete. Du sagde, at du vidste, hvor min mor boede. Jeg har ikke ringet til hende i tyve år."', 'lotte'],
    [RADIO, '"Hun sidder ved siden af mig nu."', 'lotte'],
    [null, 'Lampen på gulvet blafrer. Han ser gammel ud. Han ser ud, som om nogen har taget noget tungt fra ham, og han ikke ved, hvad han skal gøre af sine hænder.'],
    [HB, 'Den røde hjelm …', 'henrik'],
    [HB, 'Jeg har tænkt på hende hver eneste dag. Jeg troede, at jeg havde … at hun var gået i vandet. På grund af mig. Jeg har siddet ved det vindue og kigget på fjorden i tyve år.', 'henrik'],
    [N(), 'Du kunne have ledt efter hende. I stoppede efter tre dage.'],
    [HB, '… Ja.', 'henrik'],
  ]);
  if (sq('birthe')) {
    await ui.talk([
      [null, 'Du lægger radioen på gulvet. Så tager du den lyseblå konvolut frem.'],
      [N(), 'Den her lå i Birthes skrivebord. Den er til dig. Du har aldrig åbnet den.'],
      [HB, 'Læg den tilbage.', 'henrik'],
      [HB, 'Jeg har vidst, at den lå der, siden hun døde. Jeg har støvet af rundt om den. … Læg den tilbage. Jeg beder dig.', 'henrik'],
      [N(), 'Vil du læse den? Eller skal jeg?'],
      [null, 'Han svarer ikke. Du åbner den. Papiret giver en lille lyd fra sig, som om det har holdt vejret i seks år.'],
    ]);
    sfx('paper');
    await ui.message('"Til Henrik. Åbn den, når du kan."', '<div class="d24-letter blue"><p>Kære Henrik.</p><p>Jeg har betalt regninger i det her hus i toogfyrre år. Jeg kan lægge tal sammen. Jeg ved godt, hvad Heidelberg kostede, og jeg ved, hvad en politimand tjener.</p><p>Du gav mig fjorten år. Dem har jeg holdt af, hver eneste. Men de var ikke vores.</p><p>Du taler i søvne, når det bliver juli. Du siger: "Cykl nu. Cykl nu." Jeg har aldrig turdet spørge, hvem hun er. Det er min skam, ikke kun din.</p><p>Der sidder en mor et sted, som ikke har fået så meget som én dag.</p><p>Find pigen. Eller sig det højt, så andre kan finde hende. Gør det for mig, hvis du ikke kan gøre det for dig selv. Så har jeg været gift med den mand, jeg troede, jeg mødte ved bålet.</p><p class="sig">Din Birthe</p></div>', 'Fold brevet sammen');
    await ui.talk([
      [null, 'Generatoren brummer. Ingen siger noget. Heller ikke radioen.'],
      [HB, 'Hun vidste det.', 'henrik'],
      [HB, 'Fjorten år. Hun sad over for mig hver morgen og spurgte, om jeg havde sovet godt.', 'henrik'],
      [null, 'Hans ansigt falder sammen, stille, som sne fra et tag.'],
      [MAJA, 'Du kan stadig gøre det, hun bad om. Lige nu. Du skal bare blive stående.', 'maja_graa'],
      [HB, '… Nej. Det er for sent for mig at være ham.', 'henrik'],
    ]);
  }
  await ui.talk([
    [RADIO, 'Krogh: "Vi hørte det hele. Hvert ord. Vi løber."', 'birgitte'],
    [null, 'Henrik kigger på radioen. Så på dig. Og så sparker han lampen omkuld.'],
  ]);
  await C.scene(async () => {
    sfx('slam'); if (B.lamp) { SC.tweens.add({ targets: B.lamp, x: B.lamp.x - 34, y: B.lamp.y + 5, angle: 420, duration: 420 }); SC.tweens.add({ targets: B.lampGlow, alpha: 0, duration: 380 }); }
    SC.cameras.main.shake(200, 0.004); C.leave('henrik', [24, 7], { run: true }); await C.wait(1.7);
  });
  set('anklag'); const lift = await black('…', 'Mørke. Skridt op ad jern. En lem, der bliver revet op.', 2600);
  await lift(); goTo('grunden', 'hus'); return true;
}

// ================= 6 · the ice =================
// everyone out on the jetty, with the camera there too
function onJetty(run) { // run: they come running up the beach; otherwise they are there already
  if (B.jetty) return Promise.resolve(); B.jetty = true;
  const p = SC.player; p.body.reset(px(6), px(22)); p.dir = 'left'; p.setFrame(3); SC.trail = []; if (SC.dog) SC.dog.setPosition(px(7), px(22) + 4);
  if (C.has('henrik')) { const h = C.get('henrik').n; h.it.off = true; C.leave('henrik'); }
  const on = [['hassan', HASSAN, 8, 23, 15, 19], ['birgitte', BOSS, 9, 22, 15, 17], ['maja', MAJA, 11, 23, 19, 22]].map(([k, n, x, y, fx, fy]) => { if (C.has(k)) C.put(k, run ? [fx, fy] : [x, y], 'left'); else C.enter(OUT[k] || k, k, n, run ? [fx, fy] : [x, y], { dir: 'left' }); return run ? C.walk(k, [x, y], { run: k !== 'maja', brisk: true, face: 'left' }) : (C.face(k, 'left'), null); });
  iceHole(SC); SC.cameras.main.centerOn(p.x, p.y);
  return C.scene(() => C.all(on, 4));
}
async function theIce() {
  if (sq('anholdt')) return;
  if (sq('jagt')) await onJetty();
  if (!sq('jagt')) {
    playMusic('kiosk'); C.enter('maja_graa', 'maja', MAJA, [34, 22], { dir: 'left' }); C.enter('henrik', 'henrik', HB, [30, 22], { dir: 'left' });
    C.walk('henrik', [13, 22], { run: true });
    await ui.talk([
      [null, 'Ud i kulden. Himlen er blevet mørkeblå. En skikkelse løber ned mod broen med frakken flagrende om sig.'],
      [N(), `${D()}! <b>FANG HAM!</b>`],
    ]);
    await G.chaseGame(SC); set('jagt'); await onJetty(true);
    await ui.talk([
      [null, 'Han løber ud over kanten af broen. Ud på isen. Ti meter. Tyve. Fyrre.'],
      [HASSAN, 'HENRIK! STOP! Den bærer ikke derude!', 'hassan'],
      [null, 'Han vender sig om. Han løfter en hånd, næsten som om han vinker.'],
    ]);
    playMusic(''); sfx('crack'); SC.cameras.main.shake(300, 0.004);
    await C.scene(async () => { await C.wait(2); sfx('breath'); await C.wait(2.3); sfx('wuf'); await C.wait(0.5); sfx('wuf'); await C.wait(0.8); });
    await ui.talk([[null, 'Så er han væk.'], [null, 'Et sort hul i alt det hvide. En kasket, der flyder. To hænder.']]);
  }
  if (!sq('is')) {
    const c = await ui.choose(N(), 'Alle står på broen. Ingen siger noget. Der er fyrre meter tynd is mellem jer.', ['Giv mig rebet.', '(kig på Maja)']);
    if (c === 1) await ui.say(MAJA, '(hun ser længe på hullet i isen) Jeg har ikke siddet derinde i 24 dage, for at han skal slippe så let. Hent ham.', 'maja_graa');
    await ui.talk([
      [BOSS, `${N()}. Du behøver ikke.`, 'birgitte'],
      [N(), 'Jo. Det er forskellen på ham og os.'],
      [HASSAN, `"Isen holder til fugle." Læg dig fladt. Følg ${D()}. Den er let, og den kan høre isen, før den knækker.`, 'hassan'],
    ]);
    playMusic(''); await G.iceGame(SC); set('is'); playMusic('suspense'); // (no music: she has to hear the ice)
  }
  if (!sq('reb')) { await G.ropeGame(); set('reb'); }
  playMusic('lyndby'); C.enter('henrik', 'henrik', HB, [5, 23], { dir: 'right' });
  await ui.talk([
    [null, 'I ligger på broen, alle tre. Nogen lægger et tæppe om dig. Nogen lægger et tæppe om ham. Hassan har lagt sin egen jakke over hunden.'],
    [HB, '(tænderne klaprer) Hvorfor … gjorde du det?', 'henrik'],
    [N(), 'Fordi nogen skulle have ledt efter dig i mere end tre dage.'],
    [null, 'Han lukker øjnene.'],
  ]);
  for (;;) {
    const c = await ui.choose(N(), 'Krogh rækker dig håndjernene. "Det er din sag," siger hun.', ['"Klokken er 07:58. Henrik Bach, du er anholdt for frihedsberøvelse af Maja Lund."', '"Glædelig jul, Henrik. – ' + (N()[0] || 'Z') + '."', '(giv dem tilbage til Krogh)']);
    if (c === 0) break;
    await ui.say(c === 1 ? null : BOSS, c === 1 ? 'Den var tæt på. Du sluger den igen. Det her skal gøres ordentligt.' : 'Nej. Dig.', c === 1 ? undefined : 'birgitte');
  }
  sfx('unlock');
  await ui.talk([
    [N(), 'Du har ret til ikke at udtale dig.'],
    [HB, 'Nej. Nu vil jeg gerne have lov at sige det hele.', 'henrik'],
  ]);
  // up the path between them, one stop on the way
  C.walk('birgitte', [15, 20], { face: 'down' }); C.walk('maja', [16, 25], { face: 'up' });
  await C.scene(async () => { await C.wait(1.2); const a = C.walk('hassan', [22, 23]), b = C.wait(0.7).then(() => C.walk('henrik', [22, 22])); C.look(20, 21, 5200); await C.all([a, b], 11); C.face('hassan', 'henrik'); C.face('henrik', [33, 18]); await C.wait(1.8); });
  await ui.talk([[null, 'Hassan hjælper ham op ad stien. Halvvejs standser Henrik og ser på det røde hus.']]);
  await C.scene(async () => { C.enter('lotte', 'lotte', LOTTE, [38, 22], { dir: 'left', fade: 300 }); const l = C.walk('lotte', [25, 22], { face: 'left' }); await C.look(24, 21, 900); await C.all([l], 7); C.face('henrik', 'right'); C.face('hassan', 'right'); await C.wait(0.8); });
  playMusic('lotte');
  await ui.talk([
    [null, 'En kvinde står midt på stien. Døren til Kroghs bil står åben bag hende. Hun har rød jakke på og ryggen helt ret, som om hun har øvet sig.'],
    [LOTTE, 'Jeg hedder Lotte Kjær.', 'lotte'],
  ]); C.face('henrik', 'down');
  await ui.talk([
    [null, 'Henrik ser ned i sneen.'],
    [LOTTE, 'Du behøver ikke kigge på mig. Jeg har kigget på dig i tyve år. Hver gang jeg lukkede øjnene.', 'lotte'],
    [LOTTE, 'Du er mindre, end jeg huskede.', 'lotte'],
    [HB, 'Lotte. Jeg –', 'henrik'],
    [LOTTE, 'Nej. Det er min tur.', 'lotte'],
    [LOTTE, '<b>Jeg er ikke bange for dig mere.</b> Det var bare det, jeg ville sige.', 'lotte'],
  ]);
  await C.scene(async () => { await C.walk('lotte', [25, 21], { slow: true, face: 'down' }); await C.wait(0.7); });
  await ui.talk([[null, 'Hun træder et skridt til side, så han kan komme forbi. Han går med bøjet hoved. Hun ser efter ham, til han er væk.']]);
  C.leave('hassan', [41, 22]); C.wait(0.6).then(() => C.leave('henrik', [41, 23]));
  await C.scene(async () => { await C.wait(2.5); C.face('lotte', 'right'); await C.wait(1); });
  await ui.talk([
    [null, 'En ambulance uden sirene. En dør, der lukker, stille.'],
  ]);
  set('anholdt');
  const lift = await black('08:14', 'Der er blevet lyst', 2600); await lift(); goTo('grunden', 'hus');
}

// ================= air and light =================
function breath(scene) { // minus fourteen degrees: everybody's breath shows, the dog's too
  const next = new Map();
  const puff = (o, small) => {
    const d = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[o.dir] || [0, 1]; if (o.dir === 'up') return; // (seen from behind)
    const side = d[0] || (Math.random() < 0.5 ? -1 : 1), front = !d[0]; // facing us: it drifts off to one side of the face
    for (let i = 0; i < 3; i++) { const c = scene.add.circle(o.x + side * (small ? 8 : front ? 4 : 5), o.y - (small ? 1 : 2), small ? 0.6 : 0.8, 0xffffff, sq('anholdt') ? 0.8 : 0.5).setDepth(22); scene.tweens.add({ targets: c, x: c.x + side * (4 + i * 3), y: c.y - 2 - i * 1.6 - Math.random() * 1.5, scale: 1.9 + i * 0.5, alpha: 0, delay: i * 110, duration: 1000 + i * 220, ease: 'Sine.easeOut', onComplete: () => c.destroy() }); }
  };
  scene.time.addEvent({ delay: 200, loop: true, callback: () => {
    const now = scene.time.now, view = scene.cameras.main.worldView, all = scene.npcs.getChildren().map((n) => [n, false]); if (scene.player) all.push([scene.player, false]); if (scene.dog?.visible) all.push([scene.dog, true]); if (B.hen?.visible) { B.hen.dir = B.st ? (B.st.dir > 0 ? 'right' : 'left') : B.hen.dir; all.push([B.hen, false]); }
    for (const [o, small] of all) { if (!o.visible || !view.contains(o.x, o.y)) continue; const t = next.get(o); if (t === undefined) { next.set(o, now + Math.random() * 2600); continue; } if (now < t) continue; next.set(o, now + (small ? 1500 : 2500) + Math.random() * 900); puff(o, small); }
  } });
}
function dawnLight(scene) { // the snow turns from blue to rose to gold while she talks to everybody
  const W = scene.mapW * T, H = scene.mapH * T, C3 = [[0x3a, 0x3a, 0x78, 0.36], [0xd8, 0x6a, 0x8a, 0.24], [0xff, 0xb8, 0x60, 0.2]];
  const veil = scene.add.rectangle(0, 0, W, H, 0x3a3a78, 0.36).setOrigin(0).setDepth(19.9), sun = [scene.addGlow(W + 20, 19 * T, 9, 0, 0xffa860), scene.addGlow(W - 60, 21 * T, 14, 0, 0xff8a6a)];
  const goal = () => (sq('afsnit') ? 1 : Math.min(0.85, 0.1 + sideDone() * 0.14 + (sq('torben') ? 0.12 : 0) + (sq('vante_h') ? 0.05 : 0) + Math.min(0.2, (scene.time.now - t0) / 900000))); const t0 = scene.time.now; let v = goal();
  const paint = () => { v += (goal() - v) * 0.012; const k = v * 2, a = C3[Math.min(1, Math.floor(k))], b = C3[Math.min(2, Math.floor(k) + 1)], f = Math.min(1, k - Math.min(1, Math.floor(k))), m = a.map((q, i) => q + (b[i] - q) * f); veil.setFillStyle((Math.round(m[0]) << 16) | (Math.round(m[1]) << 8) | Math.round(m[2]), m[3]); sun[0].setAlpha(v * 0.5); sun[1].setAlpha(v * 0.28); B.dawn = v; };
  paint(); scene.time.addEvent({ delay: 50, loop: true, callback: paint });
}

// ================= 7 · everyone arrives =================
function flagUp(scene) { B.f = true; const e = scene.add.rectangle(27 * T + 2, 15 * T + 10, 16, 10, 0xc4232b).setOrigin(0, 0.5).setDepth(31), a = scene.add.rectangle(27 * T + 2, 15 * T + 10, 16, 2, 0xf4f1ea).setOrigin(0, 0.5).setDepth(31.1), b = scene.add.rectangle(27 * T + 7, 15 * T + 10, 2, 10, 0xf4f1ea).setOrigin(0, 0.5).setDepth(31.1); scene.tweens.add({ targets: [e, a, b], scaleX: 0.9, duration: 600, yoyo: true, repeat: -1 }); }
function dawnLife() {
  Promise.all([C.walk('maja', [20, 22]), C.walk('emil', [21, 22])]).then(() => { if (!sq('afsnit') && C.get('maja') && !C.get('maja').way) C.chat(['maja', 'emil']); }); C.chat(['lotte', 'susanne', 'torben']);
  C.loop('birgitte', [['face', 'down'], ['wait', 4, 8], ['go', 28, 22], ['face', 'maja'], ['wait', 3, 6], ['go', 31, 23]]);
  C.loop('hassan', [['wait', 4, 7], ['go', 25, 18], ['face', 'right'], ['wait', 3, 6], ['go', 23, 23], ['face', 'left']]);
  C.loop('kasper', [['face', 'left'], ['wait', 3, 6], ['go', 41, 25, 'slow'], ['face', 'up'], ['wait', 3, 6], ['go', 42, 27, 'slow'], ['face', 'right'], ['wait', 2, 4], ['go', 41, 27, 'slow']]);
  C.loop('sofie', [['face', 'left'], ['wait', 5, 9], ['go', 37, 23], ['face', 'down'], ['wait', 3, 5], ['go', 36, 22]]);
}
async function toJetty() { // one by one, nobody arranged it
  for (let i = 0; i < JETTY.length; i++) { C.walk(JETTY[i][0], [6 + i, 23], { face: 'right' }); await C.wait(0.55); }
}
async function arrivals() {
  if (sq('kommet') || B.arr) return; B.arr = true;
  if (sq('vante_h') || sideDone()) return;
  C.chat(['lotte', 'susanne', 'torben']);
  await ui.talk([
    [null, 'Kasper ringede til Emil kl. 07:41, i samme sekund han hørte Majas stemme i radioen. Emil må have kørt som en gal. Bilen, DK 33 019, står skævt i vejkanten med åben dør.'],
  ]);
  let run; await C.scene(async () => { run = C.walk('emil', [24, 21], { run: true, face: 'left' }); await C.look(30, 21, 900); });
  await ui.talk([[EMIL, 'MAJA!', 'emil']]);
  await C.scene(async () => { C.face('maja', 'right'); C.look(22, 21, 900); await C.all([run], 6); await C.wait(0.5); });
  await ui.talk([
    [null, 'Han løber ikke hen til hende. Han standser to meter væk, som om hun kunne gå i stykker. Så er det hende, der går det sidste stykke.'],
  ]);
  await C.scene(async () => { await C.all([C.walk('maja', [22, 21], { slow: true, face: 'right' })], 5); await C.walk('emil', [23, 21], { slow: true, face: 'left' }); sfx('heart'); await C.wait(1.6); });
  await ui.talk([
    [null, 'Ingen af dem siger noget i meget lang tid. Alle andre får pludselig travlt med at kigge på fjorden.'],
    [null, 'Ovre ved broen holder to kvinder hinanden i hænderne. Den ene er 37. Den anden har ventet i tyve år. Torben står ved siden af med huen i hånden og ved ikke, hvor han skal gøre af sit ansigt.'],
    [null, 'Så ringer der en cykelklokke.'],
  ]);
  note(88); setTimeout(() => note(88), 110); setTimeout(() => note(91), 220); setTimeout(() => note(88), 700); setTimeout(() => note(91), 810);
  const helm = SC.add.rectangle(0, 0, 5, 4, 0xd8322a).setStrokeStyle(1, 0x7a1a16).setDepth(11), ln = C.get('lotte').n; SC.time.addEvent({ delay: 16, loop: true, callback: () => { if (ln.scene && helm.scene) helm.setPosition(ln.x + ({ left: 2, right: -2, up: -5, down: 5 }[ln.dir] || 0), ln.y + 4).setDepth(ln.depth + (ln.dir === 'up' ? -0.001 : 0.001)); } });
  await C.scene(async () => { for (const k of ['hassan', 'birgitte', 'susanne', 'torben']) C.face(k, 'maja'); C.walk('emil', [24, 21], { slow: true, face: 'left' }); C.face('maja', 'left'); await C.all([C.walk('lotte', [20, 21], { face: 'right' })], 6); await C.wait(0.8); });
  await ui.talk([
    [null, 'Alle holder op med at tale. Lotte står på stien med en rød hjelm under armen. Torben har pudset den. I hånden har hun klokken fra den lille cykel, hun lærte Maja at cykle på.'],
    [MAJA, 'Du ringede altid, når du kom. Så jeg kunne nå at gemme mig.', 'maja_graa'],
    [LOTTE, 'Du gemte dig altid under trappen.', 'lotte'],
    [MAJA, 'Jeg har ét spørgsmål mere.', 'maja_graa'],
    [LOTTE, 'Kun ét?', 'lotte'],
    [MAJA, 'I november fik du mig til at love, at jeg aldrig sagde dit navn højt. … Må jeg nu?', 'maja_graa'],
    [null, 'Lotte ser på sin mor. På Torben. Ud over isen. Så nikker hun.'],
    [LOTTE, 'Råb det.', 'lotte'],
    [MAJA, '<b>LOTTE KJÆR!</b>', 'maja_graa'],
  ]);
  sfx('heart'); for (let i = 0; i < 9; i++) { const b = SC.add.rectangle((19 + Math.random() * 8) * T, 17 * T, 3, 1, 0x1c2436).setDepth(45); SC.tweens.add({ targets: b, x: b.x - 120 - Math.random() * 90, y: b.y - 90 - Math.random() * 60, duration: 2600 + Math.random() * 900, onComplete: () => b.destroy() }); SC.tweens.add({ targets: b, scaleX: 0.4, yoyo: true, repeat: 12, duration: 110 }); }
  await C.scene(async () => { await C.all([C.walk('lotte', [21, 21], { slow: true, face: 'right' })], 3); await C.wait(1.8); });
  await ui.talk([
    [null, 'Navnet løber hele vejen ud over fjorden og kommer tilbage igen. En flok fugle letter. Så står de to og holder om hinanden og griner, og ingen af dem giver slip først.'],
  ]);
  C.walk('lotte', [17, 24]).then(() => dawnLife());
  await C.scene(() => C.follow());
  ui.toast('Kapitel 7 · <b>Solopgang</b>. Tal med dem alle. Der er et par små ting, du kan ordne. Når du er klar: Sofie ved huset.', 8000);
}
const TALK = {
  maja: () => ['Jeg har drømt om den her luft. Bare luften.', 'Han læste op for mig nogle aftener. Krimier. Han gættede altid forkert på morderen.', `Du fulgte alle sporene. Også dem, jeg ikke vidste, jeg havde lagt. Tak, ${N()}.`],
  emil: () => ['Jeg sagde "jeg lover" så mange gange, at det holdt op med at betyde noget. Nu lover jeg ikke noget. Jeg bliver bare her.', 'Jeg har ikke sovet i 24 dage. Jeg er læge. Det kan jeg ikke anbefale.'],
  lotte: () => ['Mor siger, jeg ligner mig selv. Jeg har ikke lignet mig selv i tyve år.', 'Jeg var ikke bange. Jeg troede, jeg ville være bange. Men det var ham, der var det.', 'Kirsten passer Nova. Hun får en ekstra gulerod i dag. Agnete får en hel kartoffel.'],
  susanne: () => ['Hendes værelse er ikke rørt. Nu skal det gøres rent. Vi gør det sammen.', 'Krogh ringede kl. fem i morges. Hun sagde: "Sid ned." Jeg stod op.'],
  torben: () => ['Hun kaldte mig "far" før. Ved en fejl, tror jeg. Jeg sagde ikke noget. Jeg skal bare lige … det er vinden.', 'Hun har hjelmen under armen. Hun vil ikke sætte den fra sig. Den ligner stadig en tomat.'],
  hassan: () => ['Yasmin ringede. Hun spurgte, om hunden var med. Jeg sagde ja. Så ville hun ikke høre mere.', 'Han nåede at sige noget i bilen. "Hun har aldrig givet nogen juleferie." Og så grinede han. Og så græd han.'],
  birgitte: () => ['Jeg skal hjem til min søster klokken to. Første gang i ni år, jeg når det.', 'Klokken 07:58. Jeg har skrevet det ned. Det er det bedste klokkeslæt, jeg nogensinde har skrevet.'],
  kasper: () => ['Der er ingen vægge herude. Det er meget voldsomt. Det er meget flot.', 'HBA4471 er lukket. Jeg gjorde det klokken 07:59. Jeg holdt vejret imens.'],
  sofie: () => ['Jeg har taget laptoppen med. Hendes. Den lugter stadig lidt af ovn.'],
};
async function dawnTalk(id) {
  const NM = { maja: MAJA, emil: EMIL, lotte: LOTTE, susanne: SUS, torben: TORBEN, hassan: HASSAN, birgitte: BOSS, kasper: KASPER, sofie: SOFIE };
  if (id === 'torben' && !sq('torben')) {
    const c = await ui.choose(TORBEN, 'Nå. Kriminalassistenten. Sidst sad vi over for hinanden med en lampe imellem os.', ['Undskyld, Torben. Du havde ikke gjort noget.', 'Jeg var nødt til at spørge.'], 'torben'); set('torben');
    await ui.talk([
      ...(c === 1 ? [[N(), 'Men jeg skulle have troet på dig noget før. Undskyld.']] : []),
      [null, 'Torben drejer huen rundt i hænderne. En hel omgang.'],
      [TORBEN, 'I tyve år gik folk over på det andet fortov. Ingen af dem spurgte mig om noget. De havde bare bestemt sig.', 'torben'],
      [TORBEN, 'Du spurgte. Og så gik du ud og fandt ud af, at det passede. Det var der aldrig nogen, der havde gidet før.', 'torben'],
      [null, 'Han rækker hånden frem. Den er stor og kold. Så ombestemmer han sig og giver dig et kram i stedet.'],
    ]); sfx('heart'); return true;
  }
  // her phone: Krogh → Maja (flags are still called vante, from before Fluffy brought her the mitten in the bunker)
  if (id === 'birgitte' && !sq('vante_h')) { set('vante_h'); sfx('paper'); await ui.talk([[BOSS, 'Den lå i handskerummet i Volvoen. Slukket siden Rødovre. Den behøver vi ikke som bevis længere.', 'birgitte'], [null, 'Krogh lægger Majas telefon i din hånd. Hun har ladet den op i bilen.']]); ui.toast('Giv Maja sin telefon tilbage.', 4500); return true; }
  if (id === 'maja' && sq('vante_h') && !sq('vante')) { set('vante'); await ui.talk([[null, 'Maja tænder telefonen. Den vibrerer. Og vibrerer. Og bliver ved i næsten et minut.'], [MAJA, '412 beskeder. … Den første er fra Emil. Klokken 00:14. "Er du hjemme? ❤️"', 'maja_graa'], [null, 'Hun skriver noget kort og trykker send. To meter væk bipper det i Emils lomme.'], [EMIL, '"Snart." ', 'emil'], [null, 'Han læser den to gange, selv om der kun står ét ord.']]); return sideToast('Maja har svaret Emil.'); }
  // Emil's ring: lost in the snow. No proposal today.
  if (id === 'emil' && !sq('ring_ask')) { set('ring_ask'); await ui.talk([[EMIL, `(hvisker) ${N()}. Jeg har tabt … den. Æsken. Da jeg løb. Den er et sted i sneen ved vejen. Maja ved ingenting. Kan hunden …?`, 'emil']]); ui.toast(`Gå hen til ${D()}, tryk <b>E</b>, og bed den finde Emils æske.`, 6000); return true; }
  if (id === 'emil' && sq('ring_h') && !sq('ring')) { set('ring'); await ui.talk([[null, 'Du giver ham æsken bag om ryggen, som to skoledrenge med en smøg. Han vejer den i hånden. Han ser over på Maja, der står og holder ansigtet op mod himlen.'], [EMIL, 'Ikke i dag. I dag skal hun ikke svare på noget. I dag skal hun bare hjem.', 'emil'], [null, 'Han lægger æsken i inderlommen og knapper den til. To gange.']]); return sideToast('Emil har sin æske igen. Den må vente.'); }
  // seed for Birthe's birds
  if (id === 'hassan' && !sq('froe')) { set('froe'); await ui.talk([[HASSAN, 'Gunhild fra nummer 11 stoppede mig i Glostrup forleden. Hun gav mig den her. "Til Birthes fugle. Dem ude ved vandet."', 'hassan'], [null, 'En pose solsikkekerner med en rød sløjfe.']]); ui.toast('Fyld foderbrættet ved flagstangen.', 4500); return true; }
  // coffee for Kasper
  if (id === 'sofie' && !sq('kop')) { set('kop'); await ui.talk([[SOFIE, 'Jeg har kaffe med til alle. Kasper tør ikke komme herhen og hente sin. Han siger, der er "for meget himmel".', 'sofie']]); ui.toast('Giv Kasper en kop kaffe. Han står ude på vejen.', 4500); return true; }
  if (id === 'kasper' && sq('kop') && !sq('kaffe')) { set('kaffe'); await ui.talk([[null, 'Du rækker Kasper koppen. Han tager den med begge hænder.'], [KASPER, 'Ni år i en kælder uden vindue. Og så er det SÅDAN her, det ser ud?', 'kasper'], [BOSS, 'Kasper. Der bliver et kontor ledigt på tredje sal i januar. Det vender mod vest.', 'birgitte'], [KASPER, '… Har det et vindue?', 'kasper'], [BOSS, 'To.', 'birgitte'], [null, 'Kasper drikker af sin kaffe. Han siger ikke noget mere i flere minutter.']]); return sideToast('Kasper får et vindue. To.'); }
  if (id === 'sofie' && !sq('afsnit')) return publish();
  const l = TALK[id](); B.n = (B.n || {}); B.n[id] = ((B.n[id] ?? -1) + 1) % l.length; return sayT(NM[id], l[B.n[id]], id === 'maja' ? 'maja_graa' : id);
}
function sideToast(t) {
  sfx('clue'); ui.toast(`${t}<br>Små ting: ${sideDone()} af 4`, 5500);
  if (sideDone() >= 3 && !sq('medalje')) whenFree(SC, 1800, async () => {
    if (sq('medalje')) return; set('medalje'); const p = SC.player; await C.scene(() => C.all([C.walk('birgitte', [Math.floor(p.x / T) + 1, Math.floor(p.y / T) + 1], { brisk: true, face: 'player' })], 7)); sfx('heart'); if (state.dog) { state.dog.scarf = true; save(); }
    await ui.talk([[BOSS, `${D()}. Kom her. Sit.`, 'birgitte'], [null, 'Krogh går ned på knæ i sneen. Hun tager noget op af lommen. Rødt og hvidt bånd. Guld.'], [BOSS, 'Rigspolitiets fortjenstmedalje. Den er til mennesker, står der i reglementet. Jeg har læst det to gange. Der står ikke, at den IKKE er til hunde.', 'birgitte'], [null, `🏅 ${D()} sidder helt stille, mens hun binder den. Så slikker den vicepolitiinspektøren midt i ansigtet.`]]); if (!sq('afsnit')) dawnLife();
    refreshDog?.(SC); ui.toast(`🏅 ${D()} har fået en medalje.`, 6000);
  });
  return true;
}
async function publish() {
  const c = await ui.choose(SOFIE, 'Hun vil udgive det nu. Hun siger, det ikke kan vente. Skal vi hjælpe hende?', ['Ja. Afsnit 48.', sideDone() < 4 ? 'Lige om lidt. Der er et par ting, jeg skal først' : 'Lige om lidt'], 'sofie');
  if (c !== 0) return true;
  await C.scene(() => C.all([C.walk('maja', [35, 23], { brisk: true, face: 'sofie' }), C.walk('lotte', [37, 23], { brisk: true, face: 'sofie' }), C.walk('emil', [34, 23], { brisk: true, face: 'sofie' }), C.walk('sofie', [36, 22], { face: 'player' })], 8));
  await ui.talk([
    [null, 'Sofie åbner laptoppen på køleren af Kroghs bil. Du lægger kassetten ved siden af. "Julesange 1989."'],
    [SOFIE, 'Byens Avis ringede i går. En halv million. … Jeg sagde, at de kan høre det gratis som alle andre.', 'sofie'],
    [MAJA, `(hun giver Sofies hånd et klem) Lotte? Er du sikker?`, 'maja_graa'],
    [LOTTE, 'Jeg vil gerne sige det selv. Til sidst. Må jeg det?', 'lotte'],
  ]);
  await G.episodeGame(); set('afsnit'); playMusic('solopgang');
  await ui.talk([[null, 'Klik.'], [null, 'Klokken 08:31, juleaftensdag, udkommer afsnit 48 af "Kolde Spor". Med 24 dages forsinkelse.']]);
  await G.airing([
    [['nabo'], 'Mågevej, 2. sal. Fru Holm har sat radioen i vinduet, så hele opgangen kan høre.'],
    [['jasmina', 'laura', 'lea', 'aksel', 'ida'], 'Taget på H.C. Andersens Boulevard. Fem mennesker under ét tæppe. Aksel har sat højttaleren på rækværket. Ingen taler oven i.'],
    [['gerda', 'niels'], 'Arkivet i Næstved. Gerda skriver et nyt kort til sag 0718/2006. Øverst til højre stempler hun det: <b>OPKLARET</b>. Niels Ploug har ringet for at høre, om hun lytter med.'],
    [['inger', 'ruth'], 'Sandby. Inger har slukket for traktoren midt på marken. Ruth har skrevet "LUKKET – LYTTER" på kiosken.'],
    [['rask', 'else'], 'Skovbrynet 7. Poul Rask hører sit eget navn blive sagt rigtigt for første gang i tyve år. Han rækker ud efter sin stok og går ud og sætter flaget op.'],
    [['kirsten', 'jytte', 'stine'], 'Rideskolen i Snejbjerg. Kirsten har stillet telefonen på Novas boks. "Det er Lene," siger Stine. "Nej," siger Kirsten. "Det er Lotte."'],
    [['gunhild'], 'Fasanvænget 11. Gunhild slukker lyset i sit vindue. Så går hun ind i nummer 9 og trækker stikket ud til lampen.'],
    [['lotte'], '<b>"Jeg hedder Lotte. Jeg lever."</b>'],
  ]);
  toJetty();
  ui.toast('Alle går ned mod vandet. Gå ud på <b>bådebroen</b>.', 7000);
  return true;
}
async function sun() {
  if (!sq('afsnit')) return sayT(null, sq('anholdt') ? 'Enden af broen. Der ligger et reb og en kasket. Himlen mod øst er lyserød nederst. Den er på vej.' : 'Enden af bådebroen. Fjorden er stivnet. Meget langt ude bevæger der sig små lys.');
  await G.sunrise(['kasper', 'hassan', 'birgitte_ude', 'torben', 'susanne', 'lotte', 'maja_graa', 'emil', 'player', 'sofie'], [
    'Ingen havde aftalt det. De gik bare derud, én efter én.',
    `${D()} lægger sig hen over dine fødder. Den er varm og tung og lugter af våd hund.`,
    'Kl. 08:38 kommer solen op over marken bag det røde hus.',
    'Lotte står mellem sin mor og sin kusine. Hun holder dem begge to i hånden.',
    'Hassan har hejst flaget. "Det er juleaften," siger han. "Det må man godt."',
    'Isen bliver lyserød. Så bliver den til guld.',
    'Og for første gang i 24 dage er der ikke noget, du skal finde ud af.',
  ], SC);
  set('sol');
  const lift = await black('Et halvt år senere', 'Kirke Hyllinge Kirke · en lørdag i juni', 3800); sfx('church'); await lift(); goTo('bryllup', 'start'); return true;
}

// ================= half a year later =================
// [portrait, name, x, y, direction, line] – everyone who helped
const GUESTS = [
  ['maja_brud', 'Maja', 16, 7, 'left', 'Jeg har prøvet at lægge to minutter ind i talen til hver af jer. Så ville vi være færdige på tirsdag.'],
  ['emil_gom', 'Emil', 15, 7, 'right', 'Hun spurgte mig. I april, i køkkenet, med vådt hår. Jeg havde haft æsken i lommen i fire måneder. Jeg havde øvet mig.'],
  ['lotte', 'Lotte', 18, 8, 'left', 'Jeg har to navneskilte på døren nu. Lene og Lotte. Postbuddet er forvirret. Jeg er ikke.'],
  ['susanne', 'Susanne', 19, 8, 'left', 'Hun kommer hver anden søndag. Hun tager toget. Jeg står på perronen en halv time før.'],
  ['torben', 'Torben', 20, 8, 'left', 'Jeg skal holde tale. Jeg har skrevet den selv. Med store bogstaver.'],
  ['sofie', 'Sofie', 13, 8, 'right', 'Afsnit 48 har fire millioner afspilninger. Jeg har ikke solgt noget. Jeg har kun nævnt det tolv gange.'],
  ['birgitte', 'Birgitte Krogh', 12, 10, 'right', 'Kriminalkommissær fra den første juli. Dig, altså. Jeg ville sige det i dag, så du ikke kan sige nej foran alle de mennesker.'],
  ['kasper', 'Kasper', 11, 11, 'right', 'Begge vinduer kan åbnes. Der er en due. Jeg har kaldt den Rulletrappe1.'],
  ['hassan', 'Hassan', 10, 10, 'right', `Yasmin har tegnet ${D()}. Den hænger på køleskabet. Jeg hænger også på køleskabet. Men mindre.`],
  ['dorte', 'Dorte', 9, 11, 'right', 'Jeg har bagt. Jeg har bagt til to hundrede. Tag. Har Kasper spist?'],
  ['ole', 'Ole', 8, 10, 'right', 'Jeg har slips på. Kig ikke for længe. Det er lånt af porten.'],
  ['gitte', 'Gitte', 7, 11, 'right', 'Jeg er blevet udlånt til offentligheden i seks timer. Jeg skal afleveres kl. 20.'],
  ['rask', 'Poul Rask', 21, 11, 'left', 'Uden stok! Ny hofte, nyt liv. Og en undskyldning fra rigspolitichefen i en ramme. Den hænger på toilettet.'],
  ['else', 'Else', 22, 11, 'left', 'Jeg passede hans potteplanter, mens han lå på sygehuset. Nu danser vi. Pas på tæerne.'],
  ['gerda', 'Gerda', 23, 10, 'left', '0718/2006 står på hylden igen. Den må gerne blive slidt.'],
  ['niels', 'Niels Ploug', 24, 11, 'left', 'Bøden for ni års forsinkelse var 14.280 kroner. Jeg har givet den i bryllupsgave.'],
  ['signe', 'Signe', 25, 10, 'left', 'Jeg fik 12 for de fire sider! Censor spurgte, om hunden var medforfatter.'], ['mo', 'Mo', 26, 11, 'left', 'Hvem låser campus af? … Pyt. Det er juni.'],
  ['inger', 'Inger', 28, 11, 'left', 'Gåsen ville med. Den sidder i bilen. Den er fornærmet.'], ['ruth', 'Ruth', 29, 10, 'left', 'Kiosken har fået et nyt skilt: "HER SAD DE". Folk kommer helt fra Sverige.'],
  ['kirsten', 'Kirsten', 27, 14, 'up', 'Hun er stadig min bedste staldpige. Uanset hvad hun hedder.'], ['stine', 'Stine', 28, 14, 'up', 'Nova er brudepige. Næsten. Hun spiste blomsterne.'],
  ['jytte', 'Jytte fra Brugsen', 25, 14, 'up', 'Jeg solgte Maja de to kaffe! Kvitteringen er i ramme!'], ['bodil', 'Bodil Guldsmed', 14, 9, 'up', 'Størrelse 54. Den passede. Jeg græd over et mikroskop.'],
  ['gunhild', 'Gunhild', 20, 13, 'left', 'Jeg fodrer Birthes fugle nu. Begge steder. Jeg har skrevet til ham. Han har svaret. Det er en pæn skrift, men jeg svarer med maskine.'],
  ['joern', 'Jørn', 21, 14, 'left', 'Kælderrum K er til leje. Der er kommet 340 ansøgninger.'], ['hanne', 'Hanne Lind', 18, 13, 'left', 'Emil har fri i tre uger. Jeg har selv låst ham ude af systemet.'],
  ['vagt', 'Rasmus fra metroen', 9, 14, 'up', 'Jeg er holdt op med at ryge. Så nu ser jeg ingenting. Vent, det kom forkert ud.'], ['jonas', 'Jonas', 12, 14, 'right', 'Emil boede på min sofa i en måned. Den har stadig formen af en læge.'],
  ['bjarne', 'Bjarne', 10, 14, 'up', 'Quizspørgsmål: Hvor mange gæster er der? Vinderen får en øl.'], ['dennis', 'Dennis', 11, 15, 'up', 'Torben har udfordret mig til revanche. Til et bryllup. Den mand har ingen skam.'],
  ['jasmina', 'Jasmina', 4, 11, 'right', 'Jeg er blevet cand.psych.! Du er min yndlingscase. Anonymt, selvfølgelig. Hun hedder "Z."'], ['laura', 'Laura', 5, 11, 'right', 'Jeg har begge mine AirPods. Jeg ville bare sige det.'],
  ['lea', 'Lea', 3, 12, 'right', 'Fireogtyve grader! ENDELIG!'], ['aksel', 'Aksel', 4, 14, 'up', 'Ingen pauser i musikken denne gang. Koden er stadig 4848.'], ['ida', 'Ida', 7, 14, 'up', 'Mads er min plus én. Bare så du ved det. Sagen er opklaret.'],
  // Zille's own people: family (day 6) and Jasmina's (day 10) – ✏️ each line is said in turn
  ['ea', 'Ea', 18, 15, 'right', [() => `${N()}! Kom her. … Jeg har grædt siden kirkeklokkerne, og de er ikke engang begyndt endnu.`, 'Du sad hjemme hos os juleaften med sne i håret og sagde: "Det gik fint på arbejdet." FINT!', 'Har du spist noget? Der er kage. Tag kage.']],
  ['tommy', 'Tommy', 19, 14, 'down', ['Musikquiz: Hvilken sang danser brudeparret til? Du får et hint: Ingen pauser.', 'Jeg har fortalt alle på arbejdet, at det var dig. Også dem, der ikke spurgte.']],
  ['pia', 'Pia', 20, 15, 'left', ['Der er hun jo, min skat. Jeg har altid sagt, at du ville blive til noget stort. Nu siger de andre det også.', 'Jeg har ørepropper med til hele bordet. Mormor har altid ørepropper med.']],
  ['nanni', 'Nanni', 19, 16, 'up', ['Kom og giv din moster et kram. Var det farligt? Nej. Lad være med at svare.', 'Hvis du ser Alberte, så har hun ikke fået lov til den anden is.']],
  ['anton', 'Anton', 12, 16, 'right', ['Det er min søster! DET ER MIN SØSTER! … Jeg har sagt det til alle gæsterne. Også ham med musikken.', 'Jeg har bygget Rigspolitiet i LEGO. Du står på taget. Hunden er lavet af brune klodser.', 'Må jeg prøve skiltet?']],
  ['alberte', 'Alberte', 14, 15, 'right', ['Jeg er blomsterpige! Ingen har sagt det. Men jeg er det.', () => `Må jeg holde ${D()}? Bare i snoren? Bare i tusind timer?`]],
  ['janne', 'Janne', 3, 10, 'right', ['Nej, hvor er du flot! Jasmina talte ikke om andet hele januar. "Min veninde. MIN veninde."', 'Den gløgg, du lavede på stranden, var stadig bedre end den her velkomstdrink. Sig det ikke til nogen.']],
  ['louis', 'Louis', 6, 12, 'left', ['Er der hotdogs? … Der er kage. Det går også.', 'Du lavede min hotdog og fangede en forbryder i samme måned. Det er vildt.']],
  ['william_home', 'William', 17, 12, 'left', null],
];
const W = (k) => `w_${k}`;
const GROUPS = [['lotte', 'susanne', 'torben'], ['birgitte', 'kasper', 'hassan', 'dorte'], ['ole', 'gitte'], ['rask', 'else'], ['gerda', 'niels', 'signe', 'mo'], ['inger', 'ruth'], ['kirsten', 'stine', 'jytte'], ['jasmina', 'laura', 'lea', 'janne', 'louis'], ['ea', 'tommy', 'pia', 'nanni'], ['gunhild', 'joern', 'hanne'], ['vagt', 'bjarne', 'dennis']];
function party(dance) { // small groups talking, a few on their way to the cake and back; after the wedding they dance
  const t = B.party = {};
  GROUPS.forEach(async (g, i) => { await C.wait(0.1 + i * 0.55); if (B.party !== t) return; await Promise.all(g.map((k) => C.home(W(k)))); if (B.party === t) C.chat(g.map(W)); });
  C.home(W('maja_brud')); C.home(W('emil_gom'));
  C.loop(W('ida'), [['go', 25, 12], ['face', 'down'], ['wait', 2, 5], ['go', 7, 14], ['face', 'up'], ['wait', 3, 6]]);
  C.loop(W('jonas'), [['go', 12, 14], ['wait', 3, 6], ['go', 22, 12], ['face', 'down'], ['wait', 2, 4], ['go', 24, 15], ['wait', 2, 4]]);
  C.loop(W('sofie'), [['go', 13, 8], ['face', 'right'], ['wait', 4, 8], ['go', 13, 7], ['wait', 2, 4]]);
  C.loop(W('bodil'), [['go', 14, 8], ['face', 'right'], ['wait', 4, 8], ['go', 15, 12], ['face', 'up'], ['wait', 2, 4]]);
  const run = (a, b) => [['go', ...a, 'run'], ['wait', 0.3, 1.2], ['go', ...b, 'run'], ['face', 'player'], ['wait', 1, 4]]; // the children run about
  C.loop(W('anton'), [...run([12, 16], [22, 15]), ...run([24, 12], [13, 11])]); C.loop(W('alberte'), [...run([13, 15], [21, 16]), ...run([19, 12], [14, 12])]);
  C.loop(W('william_home'), [['go', 17, 12], ['face', 'player'], ['wait', 4, 7], ['go', 18, 11], ['face', 'player'], ['wait', 3, 5]]);
  for (const k of ['rask', 'else', 'jasmina', 'laura', 'lea', 'aksel', 'dennis', 'stine', 'vagt']) { const a = C.get(W(k)); if (a) a.dance = dance || k === 'aksel'; }
}
const undance = () => GUESTS.forEach(([k]) => { const a = C.get(W(k)); if (a) { a.dance = false; a.still = false; } });
function bryllup(scene) {
  for (const k of ['anton', 'alberte']) scene.npc(W(k))?.setScale(0.82);
  party(sq('vielse'));
  if (!sq('bryllup')) whenFree(scene, 1200, async () => {
    set('bryllup');
    await ui.talk([
      [null, 'Den samme hvide kirke. Dengang var der sne på gravstenene. Nu er der margueritter.'],
      ['William', `Der er mange mennesker, der gerne vil sige hej til dig. … Du er lidt af en kendis, kriminalassistent ${N()}.`, 'william_home'],
      [null, `${D()} har fået en meget vigtig opgave. Der er bundet en lille pude på ryggen af den. Den går, som om den bærer kronjuvelerne.`],
    ]);
    ui.toast('Gå rundt, og hils på alle dem, der hjalp dig. <b>Lotte</b> har noget at vise dig. Når du er klar til vielsen: Maja eller Emil ved kirkedøren.', 8000);
  });
}
// "Inden jeg fylder 18" (day 11), finished twenty years late, and a photo of her and Nova on Sandby Strand
const LISTE = `<div class="d24-liste"><div class="ark"><b>INDEN JEG FYLDER <s>18</s> <i>38</i>:</b><ol><li><s>Se Blå Time live</s> ✓</li><li><s>Lære Maja at svømme</s> ✓</li><li><s>Ride <span>Bella</span> <i>Nova</i> på stranden</s> ✓ <i>17/5!!</i></li><li><s>Kørekort!!</s> ✓ <i>(4. forsøg)</i></li><li>Kysse nogen på stranden 🙈</li></ol></div>
  <div class="foto"><svg viewBox="0 0 96 72" shape-rendering="crispEdges">${[[0, 0, 96, 40, '#f6c79a'], [0, 0, 96, 14, '#f2a98a'], [66, 20, 12, 12, '#fff0c0'], [0, 36, 96, 14, '#6f9ec0'], [60, 38, 24, 1, '#ffe6b8'], [54, 42, 30, 1, '#ffe6b8'], [0, 50, 96, 22, '#dcc190'], [0, 50, 96, 2, '#f4f1ea'], [8, 60, 9, 2, '#c4a672'], [70, 64, 12, 2, '#c4a672'],
    [30, 34, 30, 12, '#3a2620'], [28, 36, 4, 14, '#241612'], [56, 24, 8, 16, '#3a2620'], [60, 20, 12, 8, '#3a2620'], [70, 23, 5, 5, '#2a1a16'], [64, 21, 2, 3, '#f4f1ea'], [54, 22, 4, 14, '#241612'], [32, 46, 4, 15, '#2a1a16'], [40, 46, 4, 11, '#3a2620'], [50, 46, 4, 15, '#2a1a16'], [56, 45, 4, 10, '#3a2620'],
    [42, 18, 9, 16, '#4f8a63'], [44, 34, 6, 8, '#33405a'], [50, 22, 8, 3, '#4f8a63'], [43, 9, 8, 9, '#f0c6a0'], [41, 6, 11, 6, '#c4232b'], [40, 10, 2, 10, '#8a5a34'], [38, 16, 3, 6, '#8a5a34'], [49, 13, 1, 1, '#22252b']].map(([x, y, a, b, c]) => `<rect x="${x}" y="${y}" width="${a}" height="${b}" fill="${c}"/>`).join('')}</svg><p>Nova + mig, Sandby Strand. Foto: Mor</p></div></div>`;
async function wed(id) {
  const g = GUESTS.find((x) => `w_${x[0]}` === id); if (!g) return false;
  if (!today()) { const l = [].concat(g[5] || 'Skal vi danse?')[0]; return sayT(g[1], typeof l === 'function' ? l() : l, g[0]); }
  if (id === 'w_maja_brud' || id === 'w_emil_gom') {
    if (!sq('vielse')) { const c = await ui.choose(g[1], g[5] + ' … Skal vi begynde?', ['Ja. Det er på tide.', 'Lige om lidt. Jeg er ikke færdig med at hilse.'], g[0]); return c === 0 ? ceremony() : true; }
    if (!sq('buket')) return bouquet();
    if (!sq('foto')) return photo();
    return sayT(g[1], id === 'w_maja_brud' ? 'Afsnit 49 bliver kedeligt. Det handler om en fyrpasser. Jeg glæder mig helt vildt.' : 'Hun siger mit navn, når hun kommer hjem. Hver dag. "Emil? Jeg er hjemme."', g[0]);
  }
  if (id === 'w_lotte' && !sq('liste')) {
    set('liste'); sfx('paper');
    await ui.talk([[LOTTE, 'Du så den på mit værelse. Mor havde aldrig taget den ned. Så jeg tænkte, at jeg hellere måtte blive færdig.', 'lotte']]);
    await ui.message('Lottes liste', LISTE, 'Giv den tilbage', 'wide');
    await ui.talk([[N(), 'Der mangler én.'], [LOTTE, 'Ingen kommentarer.', 'lotte'], [null, 'Hun kigger meget kort over mod dansegulvet. Så bliver hun lige så rød som hjelmen.']]); return true;
  }
  if (id === 'w_william_home') return sayT('William', pick(['Du fandt hende. Jeg vidste det godt. Jeg vidste det den første december.', 'Skal vi danse? Jeg er forfærdelig til det. Det er en del af charmen.', `Jeg har talt efter. Ud af alle dem her har ${D()} fået flest kram.`]), 'william_home');
  if (id === 'w_birgitte' && sq('foto')) return wrap();
  if (Array.isArray(g[5])) { B.fam = B.fam || {}; const i = B.fam[id] || 0; B.fam[id] = i + 1; const l = g[5][i % g[5].length]; return sayT(g[1], typeof l === 'function' ? l() : l, g[0]); }
  return sayT(g[1], g[5], g[0]);
}
async function ceremony() {
  sfx('church'); B.party = null; undance();
  // everyone finds a place on either side of the aisle: whoever is nearest takes the seat
  await C.scene(async () => {
    const own = { maja_brud: [16, 7, 'left'], emil_gom: [15, 7, 'right'], sofie: [14, 7, 'right'], lotte: [17, 7, 'left'], susanne: [18, 8, 'left'], torben: [19, 8, 'left'], william_home: [12, 8, 'right'], ea: [11, 8, 'right'], pia: [10, 8, 'right'], tommy: [11, 7, 'right'], nanni: [10, 7, 'right'], anton: [13, 9, 'up'], alberte: [12, 7, 'right'], birgitte: [13, 10, 'up'], kasper: [12, 10, 'up'], hassan: [11, 10, 'up'] };
    const seats = []; for (const y of [10, 11, 12, 13]) for (let i = 0; i < 6; i++) for (const x of [13 - i, 18 + i]) if (!SC.layer.getTileAt(x, y)?.collides && !(y > 12 && x > 20) && !Object.values(own).some((o) => o[0] === x && o[1] === y)) seats.push([x, y]);
    const rest = GUESTS.map((g) => g[0]).filter((k) => !own[k]), go = Object.entries(own).map(([k, [x, y, d]]) => [k, x, y, d]);
    for (const [x, y] of seats) { if (!rest.length) break; let m = 0; rest.forEach((k, i) => { const d = (q) => Math.hypot(C.get(W(q)).n.x - px(x), C.get(W(q)).n.y - px(y)); if (d(k) < d(rest[m])) m = i; }); go.push([rest.splice(m, 1)[0], x, y, 'up']); }
    C.look(15, 9, 1500); await C.all([C.zille([13, 8], { face: 'right' }), ...go.map(([k, x, y, d]) => C.walk(W(k), [x, y], { brisk: true, face: d }))], 10);
    go.forEach(([k, x, y, d]) => { const a = C.get(W(k)); if (Math.hypot(a.n.x - px(x), a.n.y - px(y)) > 3) C.put(W(k), [x, y], d); a.dir = a.rest = d; a.still = true; });
  });
  await ui.talk([
    [null, 'Klokkerne holder op. Fyrre mennesker bliver stille på én gang. Selv Laura.'],
    ['Præsten', '… Og så skal vi bruge ringene. Hvem har ringene?', null],
  ]);
  await new Promise((r) => { let ok = false; const fin = () => { if (!ok) { ok = true; r(); } }; SC.dogGoTo([[15, 12], [15, 8]], fin); setTimeout(fin, 6000); });
  sfx('heart');
  await ui.talk([
    [null, `${D()} går op ad stien. Alene. Alle hoveder drejer. Den standser præcis foran Emil, sætter sig og kigger op.`],
    [EMIL, 'Jeg har sagt "jeg lover" til dig så mange gange, at du bad mig holde op. Så jeg fik det skrevet på indersiden i stedet. Så kan jeg ikke tage det tilbage.', 'emil_gom'],
    [MAJA, '(hun læser indersiden af ringen. Hun griner med hele ansigtet) "Jeg lover. – E." … Nå. Så tror jeg på det.', 'maja_brud'],
    [MAJA, 'Jeg sad i et rum i 24 dage og tænkte på, hvad jeg ville sige, hvis jeg nogensinde så dig igen. Det blev kun til ét spørgsmål.', 'maja_brud'],
    [MAJA, 'Vil du med hjem?', 'maja_brud'],
    [EMIL, 'Ja.', 'emil_gom'],
  ]);
  sfx('kiss'); sfx('cheer'); set('vielse'); for (const k of ['maja_brud', 'emil_gom']) { const n = C.get(W(k)).n; SC.tweens.add({ targets: n, x: n.x + (k === 'emil_gom' ? 2.5 : -2.5), duration: 500, yoyo: true, hold: 900 }); }
  GUESTS.forEach(([k]) => { if (!/_brud|_gom/.test(k)) C.get(W(k)).dance = true; });
  for (let i = 0; i < 60; i++) { const c = [0xf4f1ea, 0xe78ab0, 0xf2c94e, 0xffffff][i % 4], p = SC.add.rectangle(px(15) + 8 + (Math.random() - 0.5) * 90, px(4) - Math.random() * 30, 2, 2, c).setDepth(40); SC.tweens.add({ targets: p, y: px(8) + Math.random() * 40, x: p.x + (Math.random() - 0.5) * 40, angle: 360, duration: 1800 + Math.random() * 1800, delay: Math.random() * 700, onComplete: () => p.destroy() }); }
  await ui.talk([[null, 'Jubel. Ris. Torben pudser næse, så det kan høres i Lyndby. Gåsen svarer nede fra parkeringspladsen.']]);
  SC.dogParked = false; SC.dogRoute = null; SC.trail = []; undance(); await C.scene(() => C.follow()); party(true);
  ui.toast('Maja holder en buket og ser farligt på forsamlingen. Tal med hende.', 6000); return true;
}
async function bouquet() {
  await ui.talk([[MAJA, 'Okay! Alle sammen! Jeg kaster nu! Ingen albuer, Bodil!', 'maja_brud']]);
  B.party = null; await C.scene(() => C.all([['dorte', 15, 9], ['dennis', 14, 9], ['ida', 15, 10], ['bodil', 17, 9], ['laura', 16, 11], ['alberte', 14, 10]].map(([k, x, y]) => C.walk(W(k), [x, y], { run: true, face: 'w_maja_brud' })), 5));
  sfx('whoosh');
  const d = SC.dog, b = SC.add.circle(px(16), px(7) - 6, 4, 0xe78ab0).setDepth(45); if (d) await new Promise((r) => { SC.tweens.add({ targets: b, x: d.x, duration: 1100 }); SC.tweens.add({ targets: b, y: { from: px(7) - 6, to: d.y - 4 }, duration: 1100, ease: 'Back.easeIn', onComplete: r }); });
  b.destroy(); sfx('wuf'); set('buket');
  await ui.talk([
    [null, `Buketten flyver i en perfekt bue hen over Dorte, Dennis og en meget målrettet Ida. ${D()} hopper. Klap.`],
    [null, `Der er helt stille. ${D()} står med hele buketten i munden og logrer.`],
    ['Bjarne', 'Dommeren siger: GODKENDT!', 'bjarne'],
    [null, `${D()} går hen og lægger den foran dig. En anelse savl. En enkelt marguerit mangler.`],
  ]);
  party(true);
  ui.toast('Fotografen råber: "Alle sammen til billedet!" Tal med Maja og Emil.', 6000); return true;
}
async function photo() {
  await ui.talk([[EMIL, 'Alle sammen! Ind i midten! Gitte, du er nødt til at stå i solen!', 'emil_gom'], ['William', 'Kom. Du skal stå forrest. Det var dig.', 'william_home']]);
  const s = SC, p = s.player, front = { hassan: 9, kasper: 10, birgitte: 11, torben: 12, susanne: 13, lotte: 14, emil_gom: 15, maja_brud: 16, /* 17 = Zille */ william_home: 18, anton: 19, ea: 20, alberte: 21 }, behind = { pia: 19, tommy: 20, nanni: 21 };
  B.party = null; undance(); const place = []; let q = 0; for (const [k] of GUESTS) if (front[k]) place.push([k, front[k], 13]); else if (behind[k]) place.push([k, behind[k], 12]); else { while (q >= 10 && q <= 12) q++; place.push([k, 9 + (q % 14), 12 - Math.floor(q / 14)]); q++; }
  await C.scene(async () => {
    C.look(16, 10, 1400); await C.all([C.zille([17, 13], { face: 'down' }), ...place.map(([k, x, y]) => C.walk(W(k), [x, y], { brisk: true, face: 'down' }))], 9);
    for (const [k, x, y] of place) { C.put(W(k), [x, y], 'down'); C.get(W(k)).still = true; } await C.wait(0.2);
  });
  p.body.reset(px(17), px(13)); p.dir = 'down'; p.setFrame(0); s.cameras.main.stopFollow(); s.cameras.main.centerOn(px(16), px(10)); if (s.dog) { s.dog.setPosition(px(16) + 8, px(14)); s.dog.dir = 'down'; s.dog.setFrame(0); s.dog.setDepth(12); } s.trail = [];
  document.querySelector('.toast')?.classList.add('hidden'); await wait(500);
  await G.polaroid(s, `Kirke Hyllinge, juni 2027. ${N()}, ${D()} og alle de andre.`);
  s.cameras.main.startFollow(p, true, 0.15, 0.15); set('foto'); undance(); party(true);
  if (!sq('sms2')) {
    await C.scene(() => C.wait(2.2)); sfx('beep'); set('sms2');
    await ui.talk([[null, 'Din telefon summer. En besked, sendt gennem Kriminalforsorgen. Den er blevet læst og stemplet, før den nåede frem.'], [HB, '"Du stillede de rigtige spørgsmål. Jeg svarede bare for sent. Brevet hænger over min seng. – H."', 'henrik']]);
    const c = await ui.choose(N(), 'Musikken spiller. Nogen råber dit navn fra dansegulvet.', ['Svar: "Tak, fordi du sagde det højt til sidst."', 'Svar: "Lotte red på stranden i maj."', 'Slet den. Læg telefonen væk.']);
    await ui.say(null, ['Du trykker send. Der kommer ikke noget svar. Det gør heller ikke noget.', 'Du trykker send. Lidt efter kommer der ét ord tilbage: "Tak."', 'Beskeden er væk. Du lægger telefonen i lommen og går tilbage til de levende.'][c]);
  }
  ui.toast('Når du vil hjem: Tal med Krogh.', 6000); return true;
}
async function wrap() {
  if (!B.dom) { // what happened to Henrik
    B.dom = true;
    await ui.talk([
      [BOSS, 'Var det ham, der skrev? … Otte år. Han tilstod det hele på én formiddag. Han bad ikke dommeren om at gøre det kortere.', 'birgitte'],
      [N(), 'Er det nok?'],
      [BOSS, 'Det ved jeg ikke. Men Lotte sad på første række, og hun gik derfra med rank ryg. Det er det tætteste, vi kommer.', 'birgitte'],
    ]);
  }
  const c = await ui.choose(BOSS, 'Nå. Du har vel et sted, du skal være?', ['Ja. Jeg skal hjem.', 'Ikke endnu. Musikken er god.'], 'birgitte');
  if (c !== 0) return true;
  await ui.talk([
    [BOSS, 'Du kan tage den her med. Den har ligget i min skuffe siden jul.', 'birgitte'],
    [null, 'Et politiskilt. Dit navn. Og et nummer, der aldrig har været brugt før: <b>2412</b>.'],
    [BOSS, 'Pas godt på det. Der er kun ét af dem.', 'birgitte'],
  ]);
  // her own people have seen it
  B.party = null; const p = SC.player, X = Math.floor(p.x / T), Y = Math.floor(p.y / T);
  await C.scene(() => C.all([['anton', 1, 1], ['ea', -1, 1], ['tommy', -2, 1], ['pia', 2, 1], ['nanni', -2, 2], ['alberte', 0, 2], ['william_home', 1, 2], ['jasmina', 2, 2], ['louis', 3, 2], ['janne', 3, 1]].map(([k, x, y]) => { const a = C.get(W(k)); if (a) a.dance = false; return C.walk(W(k), [X + x, Y + y], { run: k === 'anton' || k === 'alberte', brisk: true, face: 'player' }); }), 6));
  sfx('cheer'); for (const k of ['anton', 'ea', 'tommy', 'pia', 'nanni', 'alberte', 'jasmina', 'louis', 'janne']) { const a = C.get(W(k)); if (a) a.dance = true; }
  await ui.talk([
    ['Anton', 'DET ER MIN SØSTER! HUN HAR ET NUMMER, DER ALDRIG HAR VÆRET BRUGT FØR!', 'anton'],
    ['Ea', 'Må jeg holde det? Bare et øjeblik. … Åh, nej. Nu græder jeg igen.', 'ea'],
    ['Jasmina', '2412. Selvfølgelig er det 2412.', 'jasmina'],
    [null, 'Så bliver du krammet af ti mennesker og en hund på én gang.'],
  ]); sfx('heart');
  const lift = await black('Men alt det er først til sommer', 'I aften er det juleaften', 3800); await lift();
  set('end'); await START?.(); return true;
}

// ================= interaction =================
export async function interact(id, ctx) {
  START = ctx.startLevel; SC = ctx.scene; A = ctx.area;
  if (A === 'bryllup') { const r = await wed(id); if (r) return true; const W = { w_cake: 'En bryllupskage i tre lag. Øverst: en brud, en gom og en lille hund af marcipan.', w_door: 'Kirkedøren. Der hænger en krans af margueritter.', w_dj: 'Aksels pult. På skærmen: "BRYLLUP 4848 – INGEN PAUSER".', w_book: 'Gæstebogen. Femogfyrre navne. Nederst et poteaftryk. Og med en skrå, sirlig skrift på et indstukket kort: <i>"Tillykke. – H."</i> Maja har ladet det ligge.' }; return W[id] ? sayT(null, W[id]) : false; }
  if (!today()) return revisit(id);
  if (id.startsWith('wire')) { const w = B.st?.wires.find((x) => x.id === id); if (!w || w.off) return true; w.off = true; w.line.destroy(); w.bells.forEach((b) => b.destroy()); SC.interactables.forEach((it) => { if (it.id === id) it.off = true; }); sfx('string'); ui.toast('Snip. Du lægger bjælderne i sneen, én for én.', 2600); return true; }
  if (A === 'outside') switch (id) {
    case 'birgitte': return sq('moede') ? sayT(BOSS, 'Gå. Vi er lige bag jer.', 'birgitte') : briefing();
    case 'kasper': return sayT(KASPER, sq('moede') ? 'Kanal 4. Hvis der er knas på linjen, er det isen. Eller mig. Jeg ryster lidt.' : 'Krogh først. Hun har ikke sat sig ned siden midnat.', 'kasper');
    case 'hassan': return sayT(HASSAN, sq('moede') ? 'Hold øje med hunden. Når den stivner, stivner du også.' : 'Der er kaffe i termokanden. Den er fra i går. Den er stærkere nu.', 'hassan');
    case 'k_church': return sayT(null, 'Kirkedøren er låst. En seddel: "Juleaften kl. 13, 14.30 og 16. Alle er velkomne. Også dem, der kun kommer i dag."');
    case 'k_car': return sayT(null, 'Kroghs bil. Ruderne er duggede. Én, måske to skikkelser på bagsædet. En lille hånd tørrer en cirkel i duggen og ser ud på dig. Så er den væk igen.');
    case 'k_van': return sayT(null, 'Kaspers varevogn. "HANSENS VVS" står der på siden. Indeni: fire skærme, en sovepose og et bittesmåt juletræ.');
    default: if (id.startsWith('cop')) return sayT('Aktionsstyrken', pick(['Vi tager huset. I tager annekset. Held og lykke, makker.', '(til hunden) Hej. Ja. Hvem er en god kollega?', 'Min kone tror, jeg henter flæskesteg.']), 'betjent');
  }
  if (A === 'grunden') {
    if (sq('anholdt') && TALK[id]) return dawnTalk(id);
    switch (id) {
      case 'hassan': case 'l_tracks': return sq('storm') ? tracks() : sayT(null, 'Fodspor ned mod broen. Ét sæt. Der er rim i bunden af dem.');
      case 'l_annex': if (!sq('laas') && sq('inde')) return annexDoor(); if (!sq('anholdt')) { goTo('anneks', 'door'); return true; } // falls through
      case 'l_annexw': return sayT(null, sq('laas') ? 'Annekset. Døren står på klem.' : 'Hængelåsen. Ruden er dækket af rim indefra. Nogen har skrevet noget i det med en finger og visket det ud igen.');
      case 'l_house': if (sq('storm') && !sq('anholdt')) { goTo('hus', 'door'); return true; } return sayT(null, 'En blå dør med en krans. "BIRTHE & HENRIK" på et skilt af brændt træ.');
      case 'l_win': if (!sq('storm') && sq('inde')) { await G.windowScene(SC); set('vindue'); return true; } return sayT(null, sq('storm') ? 'Bag ruden: et dækket bord.' : `Du kryber langs væggen og kigger over karmen. Et bord med hvid dug. To tallerkener. Du trækker hovedet til dig igen.`);
      case 'l_car': return sayT(null, 'CX 47 318. Rim på alle ruder. Ti centimeter sne på taget. Den har ikke kørt siden den 1. december. På bagsædet: en grøn regnfrakke, lagt pænt sammen. Sofies.');
      case 'l_flag': return sayT(null, sq('anholdt') ? 'Dannebrog mod en lyserød himmel. Hassan hejste det uden at spørge nogen.' : 'Flagstangen fra billedet. Linen slår mod stangen i vinden. Kling. Kling.');
      case 'l_feeder': if (sq('froe') && !sq('fugle')) { set('fugle'); sfx('paper'); await ui.talk([[null, 'Du fylder foderbrættet. Der går ikke et minut. Først en musvit. Så to. Så en lille rødhals, der ser på dig, som om du er forsinket.'], [null, 'På kanten af brættet er der skåret med en lommekniv: "B.s café".']]); return sideToast('Birthes fugle har fået julemad.'); } return sayT(null, sq('fugle') ? 'Fire musvitter, en rødhals og en solsort, der ikke vil dele.' : 'Et foderbræt. Tomt. Der er skåret "B.s café" i kanten.');
      case 'l_jetty': return sun();
      default: if (id.startsWith('cop')) return sayT('Aktionsstyrken', pick(['Sporene går lige ud. Han har været hurtig.', 'Krogh vil have alle mand ud på isen.']), 'betjent');
    }
  }
  if (A === 'anneks') switch (id) {
    case 'a_radio': return radio();
    case 'a_bed': case 'a_wall': case 'a_win': case 'a_table': case 'a_shelf': case 'a_box':
      if (!sq('baand') && !sq('kode')) return annexSearch();
      return sayT(null, { a_bed: 'Sengen. Varmedunken er ved at blive kold.', a_wall: 'Treogtyve streger. Du ridser den sidste selv. Fireogtyve.', a_win: 'Gennem vinduet kan man lige se fjorden. Hun har haft den hele tiden.', a_table: 'En kop te. Dampen er væk.', a_shelf: 'Tomatsuppe. Syv dåser tilbage.', a_box: 'Birthes krimier med Majas anmeldelser. "Side 14: Det er gartneren. ÆV."' }[id]);
  }
  if (A === 'hus') return house(id);
  if (A === 'bunker') switch (id) {
    case 'b_door': return sq('hvem') ? accuse() : ironDoor();
    case 'maja': return accuse();
    case 'b_ladder': return sayT(null, 'Stigen. Lemmen er lukket.');
    case 'b_horn':
      if (sq('horn')) return sayT(null, 'Tragten peger mod sydøst. Mod væggen i køjerummet.');
      if (!sq('klap')) break;
      await ui.talk([[null, 'En lyttetragt af blik, større end dig. "1943" og en lille messingplade: RICHTUNGSHÖRER. Den kan drejes hele vejen rundt.'], [N(), 'De brugte den til at finde fly i mørke. Den kan vel også finde en podcaster.']]);
      if (!await G.hornGame()) return true;
      set('horn'); ui.toast('Væggen i <b>køjerummet</b>, mod syd.', 5000); return true;
    case 'b_pas':
      if (sq('pas') || sq('bank')) return true;
      if (!sq('horn')) return sayT(null, 'En væg. Betonen er lidt lysere her end resten.');
      set('pas'); await ui.talk([[null, 'Du banker på væggen. Den lyder ikke som en væg. Den lyder som en dør, der er malet.'], [null, 'I hjørnet er der slidt en plet, præcis i højde med en mands hånd. Du trykker.']]);
      sfx('slam'); openWall(SC); SC.interactables.forEach((it) => { if (it.id === 'b_pas') it.off = true; }); SC.cameras.main.shake(300, 0.003);
      await C.scene(() => C.wait(1.6)); ui.toast('En gang mere. Kold luft, rust og … lavendel.', 4500); return true;
    default: if (BUNKTEXT[id]) return sayT(null, BUNKTEXT[id]);
  }
  return false;
}
const BUNKTEXT = {
  b_potato: 'Birthes syltetøj. "Solbær 2019, B." Der er en ren plet i støvet, hvor ét glas mangler. Resten har han ikke nænnet at spise.',
  b_crate: 'Kartofler fra i år. Nederst i kassen: julepynt fra firserne.',
  b_radio: 'Tre radioapparater fra 1943. To af skalaerne lyser. Han har holdt dem i live. Hovedtelefonerne er varme.',
  b_plot: 'Et tysk kort over Roskilde Fjord. En rød nål i svinget ved Lyndby. Nogen har senere skrevet med sort fyldepen: "Her."',
  b_horn: 'En lyttetragt af blik, større end dig. Herfra kunne en ung mand fra Hamburg høre et fly, før det var over Sjælland. Nu kan man høre skridt.',
  b_table: 'Et langt bord. En kop, et stearinlys og en af dine egne døgnrapporter. Der er streg under dit navn.',
  b_bunk: 'Køjesenge af jern. Tæpperne er lagt sammen som på en politiskole.',
  b_locker: 'Tre stålskabe. I det midterste hænger en uniformsjakke fra 1986. Den er lige blevet børstet.',
  b_stove: 'En lille ovn. Kold. Røret går op gennem loftet og ender i brændeovnen i stuen. Derfor trak den så underligt.',
  b_gen: 'En generator. Den brummer, så man mærker det i tænderne. Det var den, der slukkede lyset ovenpå.',
  b_barrel: 'To tønder. "WASSER 1943". Den ene er fyldt med brænde.',
  b_bench: 'En bænk med sammenfoldede tæpper. Det var dem, han skulle hente i morges.',
};
async function house(id) {
  const slam = sq('slam');
  switch (id) {
    case 'birgitte': return sq('brev') ? sayT(BOSS, 'Jeg er på vej ud på isen. Kom!', 'birgitte') : letter();
    case 'h_table': return slam ? sayT(null, 'To tallerkener. Lysene er gået ud. Vægerne ryger stadig.') : letter();
    case 'h_rug': return rug();
    case 'h_recipe':
      if (!slam) return sayT(null, 'En grøn blikæske med "OPSKRIFTER" på låget. Birthes håndskrift. Risalamande ligger øverst.');
      if (!sq('opskrift')) { set('opskrift'); sfx('paper'); }
      return ui.message('Birthes opskriftskasse', '<div class="d24-letter blue"><p>Bagest, bag "Æbleskiver" og "Ålesuppe (H. kan ikke lide)", sidder et kort, der ikke er en opskrift:</p><p><b>Lemmen til kartoflerne.</b></p><p>Koden er dagen, vi mødtes. H. glemmer den hvert år, så jeg har syet den til ham. Den hænger, hvor han ser den, når han vågner.</p><p class="sig">B.</p></div>', 'Læg kortet tilbage').then(() => true);
    case 'h_embroid':
      if (!sq('broderi') && slam) { set('broderi'); sfx('clue'); }
      return ui.message('Broderiet over sengen', `<svg viewBox="0 0 360 200" class="d24-emb"><rect width="360" height="200" fill="#7a5a3e"/><rect x="10" y="10" width="340" height="180" fill="#efe6cc"/>${Array.from({ length: 40 }, (_, i) => `<path d="M${16 + i * 8.4} 18l5 5m0-5l-5 5M${16 + i * 8.4} 177l5 5m0-5l-5 5" stroke="${i % 2 ? '#5f8a63' : '#c4232b'}" stroke-width="1.6"/>`).join('')}<path d="M20 140H340" stroke="#5a8aa8" stroke-width="10"/><path d="M150 138l60-10M150 128l60 10" stroke="#5a3e29" stroke-width="7"/><path d="M180 60Q214 100 196 128H164Q146 100 180 60Z" fill="#e8742a"/><path d="M180 86Q196 108 188 128H172Q164 108 180 86Z" fill="#ffd84a"/><g transform="translate(78 30)"><path d="M196 60l30-14m-6 -2l12 -4" stroke="#4a4a52" stroke-width="3"/><path d="M206 50l8-15 8 9z" fill="#3a3a44"/><circle cx="214" cy="46" r="3.5" fill="#8ab06a"/></g><rect x="100" y="100" width="12" height="28" fill="#2f5fa0"/><circle cx="106" cy="93" r="7" fill="#e6b892"/><path d="M242 128l8-28h8l8 28z" fill="#c4232b"/><circle cx="254" cy="93" r="7" fill="#f0c6a0"/><path d="M247 91q7-11 14 0" fill="#b8582e"/><g font-family="'Patrick Hand',cursive" text-anchor="middle" fill="#7a2a3a"><text x="180" y="44" font-size="19">Vi mødtes ved bålet på stranden</text><text x="180" y="170" font-size="17">H ♥ B · Sankt Hans aften 1976</text></g></svg>`, 'Videre').then(() => true);
    case 'h_photo': return sayT(null, 'Bryllupsbilledet. "12. august 1978." Birthe griner så meget, at sløret er gledet ned. Henrik ser på hende, ikke på fotografen.');
    case 'h_clock': return sayT(null, 'Bornholmeruret går stadig. Det går præcis fire minutter for sent. Ligesom Kaspers.');
    case 'h_stove': return sayT(null, slam ? 'Gløder. Ovnen trækker underligt. Der kommer kold luft op nedefra.' : 'Brændeovnen. Den er lige blevet fyldt op. Man fylder ikke en ovn op, hvis man skal over isen.');
    case 'h_win': return sayT(null, slam ? 'Langt ude på isen: seks små lys, på vej den forkerte vej.' : 'Udsigten over fjorden. Der er slidt en plet i karmen, hvor en albue har hvilet i årevis.');
    case 'h_chair': return sayT(null, 'Lænestolen ved vinduet. Hynden er formet efter én mand. På gulvet ved siden af: en stak af dine døgnrapporter, printet ud. Med understregninger.');
    case 'h_shelf': return sayT(null, 'Krimier, fuglebøger og en kogebog. "Politiskolens lærebog i sporsikring, 1987." Forfatter: H. Bach. Kapitel 9 har et æseløre: <i>"Falske spor."</i>');
    case 'h_coats': return sayT(null, 'Knagerækken. En grøn damefrakke, som ingen har flyttet i seks år. Hans egen mangler ikke. <b>Hans frakke hænger her.</b> Er han gået over isen uden frakke?');
    case 'h_night': return sayT(null, slam ? 'Lampen er død.' : 'En lampe med et tænd/sluk-ur. Selvfølgelig.');
    case 'h_kitchen': return sayT(null, 'Et kogeblus. En gryde med brunede kartofler til to.');
    case 'h_fridge': return sayT(null, 'Fire julemærker og et billede af to kaffekopper på et bord. Bag køleskabet: et postkort fra Maja, aldrig sendt. "Kære Lotte."');
    case 'h_bed': return sayT(null, 'En dobbeltseng. Kun den ene side er brugt.');
    case 'h_ward': return sayT(null, 'Klædeskabet. Hendes kjoler til venstre. Hans skjorter til højre. Lavendelposer mellem dem.');
    case 'h_desk':
      if (slam) {
        if (sq('birthe')) return sayT(null, 'Den nederste skuffe er tom nu. Brevet ligger i din inderlomme, ved siden af båndet.');
        set('birthe'); sfx('paper');
        await ui.talk([
          [null, 'Hospitalsregninger fra 2006, fra en klinik i Heidelberg. 385.000 kroner. Betalt kontant.'],
          [N(), 'Fire hundrede tusind fra kosterlageret. Det var til hende.'],
          [null, `${D()} skubber til den nederste skuffe med snuden. Bagest, under et lag dugeservietter, ligger en lyseblå konvolut. Støvet ligger urørt på den.`],
          [null, '<b>"Til Henrik. Åbn den, når du kan."</b> Rundere bogstaver end hans. 2. marts 2020. En måned før hun døde.'],
          [N(), 'Den er aldrig blevet åbnet.'],
          [null, 'Du åbner den heller ikke. Den er ikke til dig. Du lægger den i inderlommen.'],
        ]);
        ui.toast('✉ Birthes brev', 4000); return true;
      }
      return sayT(null, 'Birthes skrivebord. Hospitalsregninger fra 2006, fra en klinik i Heidelberg. 385.000 kroner. Betalt kontant.');
    default: if (id.startsWith('cop')) return sayT('Aktionsstyrken', 'Køkkenet er klart. Kartoflerne er varme.', 'betjent');
  }
  return false;
}
async function revisit(id) {
  const Q = { l_annexw: 'Rimen på ruden er smeltet.', a_bed: 'En tom seng. Tæpperne er lagt pænt sammen.', a_win: 'Gennem vinduet kan man lige se fjorden.', a_table: 'Et lille bord. En ring efter en tekop.', a_shelf: 'Syv dåser tomatsuppe. Ingen vil have dem.', a_box: 'Birthes krimier. Maja har fået lov at beholde dem.', b_potato: 'Tre glas syltetøj. Solbær 2019.', b_crate: 'Julepynt fra firserne.', b_shelf: 'Gamle høretelefoner på en hylde.', l_annex: 'Annekset. Der hænger en ny seddel på døren: "Må gerne rives ned. – Boet efter B. Holst".', l_house: 'Det røde hus. Gunhild har fået nøglen. Hun vander blomster her. Rigtigt, denne gang.', l_win: 'Bag ruden: et bord uden dug.', l_car: 'Volvoen er væk. Der er en firkant uden sne, hvor den holdt.', l_flag: 'Flagstangen.', l_tracks: 'Sporene er sneet til.', l_feeder: 'B.s café. Fuldt hus.', l_jetty: 'Enden af broen. Isen er tyk nu. Meget langt ude løber der nogen på skøjter.', b_door: 'Jerndøren står åben.', b_ladder: 'Stigen op.', k_church: 'Kirkedøren. "Juleaften kl. 13, 14.30 og 16."', k_car: 'Kroghs bil er kørt. Hun skulle nå sin søster.', k_van: 'En rød bil. Ikke Kaspers.', a_wall: 'Fireogtyve streger.', b_pas: 'Væggen, der ikke var en væg.', a_radio: 'Et tomt bord, hvor der stod en radio.' };
  if (Q[id] || BUNKTEXT[id]) return sayT(null, Q[id] || BUNKTEXT[id]);
  if (id === 'h_rug') { goTo('bunker', 'stige'); return true; }
  return /^[ahlb]_/.test(id) ? house(id) : false;
}
export function dogAction() {
  if (today() && A === 'grunden' && sq('ring_ask') && !sq('ring_h')) return { label: 'Find Emils æske i sneen 🐾', run: async () => { set('ring_h'); sfx('dig'); await ui.say(null, `${D()} snuser sig op ad stien, tager en omvej rundt om en musvit, og stikker hele hovedet i en snedrive. Den kommer op igen med en lille, mørkeblå æske i munden og sne på næsen.`); ui.toast('Giv Emil æsken. Diskret.', 4500); } };
  return { label: 'Læg panden mod dens pande', run: async () => { sfx('heart'); await ui.say(null, `I står sådan lidt. ${D()} trækker vejret langsomt. Det gør du også nu.`); } };
}

export async function level() { return true; }
export const CLUE = {
  day: 24, title: 'Juleaften',
  text: 'Maja Lund er fundet i live under Birthe Holsts sommerhus i Lyndby – bag en jerndør, hun selv havde spærret. I 24 dage optog hun Henrik Bachs tilståelse hen over Birthes gamle julebånd: pengene fra kosterlageret, truslen mod Lotte ved laden, ordren om at stoppe eftersøgningen. Lotte Kjær svarede ham selv over radioen: "Jeg hedder Lotte. Jeg lever." Henrik blev trukket op af isen og anholdt kl. 07:58. Afsnit 48 af "Kolde Spor" udkom kl. 08:31. Sagen er opklaret.',
};
export async function afterSolve() {}
export async function afterBag(scene) {
  await ui.talk([
    [null, 'Hassan kører dig hjem. Ingen af jer siger noget. I radioen spiller de "Glade jul".'],
    [HASSAN, 'Så. Lærkevej 10. … Glædelig jul, makker.', 'hassan'],
    [null, `Der er lys i vinduet på Lærkevej. ${D()} trækker allerede.`],
  ]);
  scene.go({ place: 'hjem', area: 'inside', at: 'door' });
  return 'home';
}
export const recapHtml = () => '<p>🎄 Maja er hjemme · 🎙️ Afsnit 48 er udkommet · 🏅 Sagen er lukket.</p>';
