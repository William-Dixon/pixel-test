// DAY 17 · Søndre Campus · "Reol 7" (Act III)
// Maja's note said SØNDRE CAMPUS / 22·0·11 / 7: the study library in building 22, "bag reol 7, ved vinduet".
// She plays as herself and her dog again (day 9's controls: Q = switch, F = snusesyn, R = whistle / "bliv").
//   outside    Krogh's sms (d17_sms) → Mo, the night guard, lets her in (d17_mo)
//   bibliotek  Niels Ploug, the librarian (d17_niels) → the returns trolley: learn DK5 (d17_sort)
//              → Maja was here on Wed 25/11 and put an overdue 2017 book back herself (d17_maja)
//              → Maja's student card [T] at the catalogue PC: "07.4 Bro · Ét spørgsmål mere" (d17_pc)
//              → it isn't on 00–09 (d17_hul) → Niels's old 2017 plan (d17_gammel)
//              → the evacuation plan by the door is drawn upside down: where did reol 7 stand? (d17_plan)
//              → the window shelf (90–99) is pushed against the radiator: no room for a person (d17_sill);
//                Niels brings the mitten Maja forgot that night (d17_vante)
//              → the dog sniffs it (d17_sm_maja), follows the green trail behind the shelf, pushes the book out (d17_bag)
//              → the book (d17_bog): Maja's note and a USB stick in the loan pocket (d17_usb)
//              → the files are locked (d17_files) → Krogh (d17_end) → solved
// Side quests (4): Signe's four thesis pages (blue trail, dog-only gaps) → a studenterhue for the dog ·
//   Mo's keys in the snow (snusesyn sparkle, dig) → a dog biscuit · Søren, the library cat (violet trail) ·
//   the book that smells of home (snusesyn sparkle on 80–89) → a note from William.
// Rules: Rask stays the main suspicion (the warrant is still with the judge). Henrik is modest and never pointed at.
// Nothing here may say where Maja is or what is on the recording (day 18 opens it).
import { ui } from '../ui.js';
import { state, flag, setFlag, currentDay } from '../state.js';
import { sfx } from '../audio.js';
import * as d9 from './day9.js';

const T = 16;
const N = () => state.name || 'kriminalassistent';
const D = () => state.dog?.name || 'Hunden';
const DOG = () => `${D()} 🐾`;
const MO = 'Mo (vagt)', NIELS = 'Niels Ploug (bibliotekar)', SIGNE = 'Signe (studerende)', BOSS = 'Birgitte Krogh', HB = 'Henrik Bach';
const solved = () => !!state.solved[17];
const f = (k) => solved() || flag(`d17_${k}`); // the main path (all true once the day is solved)
const sq = (k) => flag(`d17_${k}`); // side quests: only what she really did
const set = (k) => setFlag(`d17_${k}`);
const today = () => currentDay() === 17 && !solved();
const sayT = (...a) => ui.say(...a).then(() => true);
const px = (t) => t * T + 8;

const MAIN = ['sms', 'mo', 'niels', 'sort', 'maja', 'pc', 'hul', 'gammel', 'plan', 'sill', 'vante', 'sm_maja', 'bag', 'bog', 'usb', 'files', 'end'];
const SIDE_FLAGS = ['sig_ask', 'sm_sig', 'p0', 'p1', 'p2', 'p3', 'sig', 'hue', 'keys_ask', 'keysgot', 'keys', 'kat_ask', 'sm_kat', 'kat', 'kat_thanks', 'hjem'];
export const ALL_FLAGS = [...MAIN, ...SIDE_FLAGS].map((k) => `d17_${k}`);
const SIDE = ['sig', 'keys', 'kat', 'hjem'];
const sideDone = () => SIDE.filter((k) => sq(k)).length;

export const music = null; // the library has its own track (places.js)
export const NPCS = {
  outside: [{ id: 'mo', name: MO, x: 14, y: 5, dir: 'down' }, { id: 'signe', name: SIGNE, x: 9, y: 9, dir: 'left' }], // Signe sits on the steps of the big bicycle hill
  bibliotek: [{ id: 'niels', name: NIELS, x: 4, y: 11, dir: 'down' }],
};

// ✏️ the shelves today (DK5). Same places as SHELF_TILES in places.js: [x, y, width]
const SHELVES = {
  sh0: ['00–09', 'Bøger · Medier · Journalistik', [2, 4, 4]],
  sh1: ['10–19', 'Filosofi · Psykologi', [7, 4, 4]],
  sh2: ['20–29', 'Religion', [2, 7, 4]],
  sh3: ['30–39', 'Samfund · Jura · Politi', [7, 7, 4]],
  sh4: ['40–49', 'Geografi · Rejser', [2, 10, 4]],
  sh5: ['50–59', 'Natur · Dyr', [7, 10, 4]],
  sh6: ['60–69', 'Teknik · Medicin · Mad', [20, 6, 4]],
  sh7: ['70–79', 'Kunst · Musik · Film · Sport', [25, 6, 4]],
  sh8: ['80–89', 'Litteratur · Sprog', [20, 9, 4]],
  sh9: ['90–99', 'Historie · Biografier', [20, 3, 6]],
};
const SH = Object.keys(SHELVES);

let A = null, SC = null, B = null; // the area, the scene, this area's own things
function whenFree(scene, delay, fn) {
  scene.time.delayedCall(delay, function tryIt() {
    if (SC !== scene) return;
    if (ui.busy) { scene.time.delayedCall(400, tryIt); return; }
    fn();
  });
}

// ---------- the line at the top ----------
export function hudText() {
  if (!today()) return null;
  let s;
  if (!f('mo')) s = 'Vagten venter ved glasdøren til bygning 22';
  else if (!f('niels')) s = A === 'bibliotek' ? 'Tal med bibliotekaren ved skranken' : 'Gå ind i studiebiblioteket, lokale 22.0.11';
  else if (A !== 'bibliotek') s = 'Gå tilbage til studiebiblioteket';
  else if (!f('sort')) s = 'Sæt bøgerne fra bogvognen på de rigtige reoler';
  else if (!f('maja')) s = 'Tal med Niels igen';
  else if (!f('pc')) s = ui.held?.key === 'kucard' ? 'Gå hen til katalog-pc\'en ved skranken, og tryk E' : 'Tag Majas studiekort frem fra tavlen [T], og gå hen til katalog-pc\'en';
  else if (!f('hul')) s = 'Find "07.4 Bro" på reolen 00–09';
  else if (!f('gammel')) s = '"Jeg ved præcis, hvor den hører til." Tal med Niels om reol 7';
  else if (!f('plan')) s = 'Sammenlign den gamle plan med flugtvejsplanen ved døren';
  else if (!f('sill')) s = 'Gå hen til reolen ved vinduet (90–99)';
  else if (!f('sm_maja')) s = `Lad ${D()} snuse til Majas vante (gå hen til ${D()}, og tryk E)`;
  else if (!f('bag')) s = `Skift til ${D()} [Q], tænd snusesynet [F], og følg det grønne spor`;
  else if (!f('bog')) s = `${D()} har skubbet noget ud ved enden af reolen. Saml det op`;
  else if (!f('usb')) s = 'Kig i bogen';
  else if (!f('files')) s = 'Sæt USB-stikket i katalog-pc\'en';
  else s = 'Ring til Krogh';
  return `<span class="tag">Dag 17</span> · Reol 7 &nbsp;<span class="hud-where">➜ ${s}</span>`;
}
export function areaName() { return null; }

// ================= arriving =================
export function onEnter(area, scene) {
  A = area; SC = scene;
  d9.onEnter(`ku_${area}`, scene, () => setup(area, scene)); // the two-player controls (Q, F, R)
  if (area === 'outside' && today() && !f('sms')) whenFree(scene, 1500, async () => {
    set('sms');
    await ui.talk([
      [null, '📱 En sms fra Krogh:'],
      [BOSS, '"Vagten hedder Mo. Han venter ved bygning 22. Bibliotekaren, Niels Ploug, bliver for din skyld. Sig ikke til nogen, hvad du leder efter. – BK"', 'birgitte'],
      [N(), 'Søndre Campus. "Der, hvor jeg lærte at stille spørgsmål." Okay, Maja. Jeg er her.'],
    ]);
    ui.toast(`Du kan stadig styre ${D()} med <b>Q</b> og bruge snusesynet med <b>F</b>.`, 5500);
  });
  if (area === 'foyer' && today() && !f('niels')) whenFree(scene, 700, () => ui.toast('Studiebiblioteket er døren med kortlæseren: 22.0.11.', 4500));
  if (area === 'bibliotek' && today() && !f('niels')) whenFree(scene, 800, async () => {
    await ui.talk([
      [null, 'Studiebiblioteket. Det dufter af gammelt papir, radiatorvarme og kaffe, der har stået for længe.'],
      [null, 'Reoler af egetræ i lange rækker. Grønne lamper på læsebordene. Gennem de høje vinduer kan du se cykelbakkerne lyse ude på pladsen. Og her er helt stille.'],
      [NIELS, 'Hallo! Ja, De. De med hunden. Herover til skranken, tak.', 'niels'],
    ]);
  });
}

// what each area holds (called by day 9's onEnter, once the dog has a body of its own)
function setup(area, scene) {
  const { obj, img, px: P } = d9.duo, S = d9.duo.S;
  texs(scene);
  B = { carry: null, pages: 0, digs: 0, gag: false };
  // the map's own objects that the dog shouldn't see (it has its own things to do there)
  const zOnly = (ids) => { for (const it of scene.interactables) if (ids.includes(it.id)) { it.who = 'z'; S.objs.push(it); } };
  B.mouth = scene.add.image(0, 0, 'd17_page').setDepth(40).setVisible(false);

  if (area === 'outside') {
    zOnly(['bikes', 'bed', 'bench', 'snowpile', 'hill', 'cave']);
    for (const [i, [x, y]] of PAGES.entries()) {
      S.gaps.add(`${x},${y}`);
      B[`pg${i}`] = img('d17_page', P(x), P(y) + 2, 4).setAngle([-14, 9, -4, 18][i]).setVisible(sq('sig_ask') && !sq(`p${i}`) && !sq('sig'));
      obj(`d17_p${i}`, x, y, 'Et stykke papir', { who: 'dog', when: () => sq('sm_sig') && !sq(`p${i}`) && !sq('sig') });
    }
    // Mo's keys under the snow: only the nose can find them
    S.bones.push({ x: KEYS[0], y: KEYS[1], f: 'd17_keysgot' });
    obj('d17_keys', KEYS[0], KEYS[1], 'Noget, der dufter', { who: 'dog', when: () => S.sniff && !sq('keysgot') });
  }

  if (area === 'bibliotek') {
    zOnly(['sh8', 'sh9']);
    // the DK5 signs on the shelves
    for (const [label, , [x, y, w]] of Object.values(SHELVES)) {
      scene.add.text((x + w / 2) * T, y * T - 1, label, { fontFamily: 'VT323', fontSize: '8px', color: '#f4f1ea', stroke: '#22252b', strokeThickness: 2 }).setOrigin(0.5).setResolution(4).setDepth(6);
    }
    // green bankers' lamps
    for (const [x, y] of [[13, 4], [17, 4], [13, 6], [17, 6]]) scene.addGlow(P(x) - 3, P(y) - 6, 0.55, 0.32, 0xd8ffb0);
    scene.addGlow(P(6), P(12) - 6, 0.6, 0.3, 0x9fd0ff); // the PC screen
    // behind the window shelf: the sill and the radiator (only the dog fits), and the gap behind the copier
    for (let x = 19; x <= 25; x++) S.gaps.add(`${x},2`);
    S.gaps.add(`${CAT[0]},${CAT[1]}`);
    obj('d17_book', BOOK[0], BOOK[1], 'Noget bag reolen', { who: 'dog', when: () => f('sm_maja') && !f('bag') });
    B.book = img('d17_book', P(19), P(3) + 2, 4).setVisible(f('bag') && !f('bog'));
    obj('d17_bookz', 19, 3, 'En bog på gulvet', { who: 'z', when: () => f('bag') && !f('bog') });
    // the home book on 80–89 (sparkles in snusesyn)
    S.bones.push({ x: 21, y: 9, f: 'd17_hjem' });
    obj('d17_hjem', 21, 9, 'En bog, der dufter', { who: 'dog', when: () => S.sniff && !sq('hjem') });
    // Søren, the library cat: two eyes in the dark behind the copier – or curled up in his basket
    B.cat = img(sq('kat') ? 'd17_cat' : 'd17_eyes', sq('kat') ? P(1) : P(CAT[0]), sq('kat') ? P(12) - 4 : P(CAT[1]), 12);
    if (!sq('kat')) scene.tweens.add({ targets: B.cat, alpha: { from: 1, to: 0.15 }, duration: 160, yoyo: true, repeat: -1, repeatDelay: 2600 });
  }

  // the trails (pts in tiles)
  S.ribbons = () => {
    const r = [];
    if (A === 'outside' && sq('sm_sig') && !sq('sig')) PAGES.forEach(([x, y], i) => { if (!sq(`p${i}`)) r.push({ col: 0x5ac8ff, pts: [[9.5, 9], ...PAGE_PATHS[i], [x, y]] }); });
    if (A === 'bibliotek' && f('sm_maja') && !f('bag')) r.push({ col: 0x8ad16a, pts: [[14, 13], [14, 11], [12, 9], [12, 5.5], [13, 5], [15, 3.4], [18, 3.2], [19, 3], [19, 2], [22, 2.2], BOOK] });
    if (A === 'bibliotek' && sq('sm_kat') && !sq('kat')) r.push({ col: 0xb07aff, pts: [[1, 11], [6, 11.3], [11, 8.4], [19, 8.2], [24, 11], [28, 11], CAT] });
    return r;
  };

  // every frame: what the dog carries, and the motion sensor in the library
  S.tick = () => {
    const d = S.d; if (!d) return;
    const what = B.carry || (B.pages ? 'page' : null);
    if (what) B.mouth.setTexture(`d17_${what}`).setPosition(d.x + (d.dir === 'left' ? -5 : 5), d.y + 3).setDepth(d.depth + 0.001).setVisible(d.visible);
    else B.mouth.setVisible(false);
    if (A === 'bibliotek' && !B.gag && d9.duo.isDog() && d.y < 3 * T && f('sm_maja') && !f('bag')) lightsOut(scene);
  };
}

const PAGES = [[3, 10], [16, 8], [11, 10], [23, 10]]; // into a cave of the bicycle hill, into a planted bed, under a bench, behind a snow pile
const PAGE_PATHS = [[[9, 11.2], [5, 11.6], [3, 11.2]], [[11, 8.4], [14, 9.2], [16, 9]], [[10, 10.8], [11, 11.2]], [[13, 9.6], [19, 10.4], [22, 11.2], [23, 11]]];
const KEYS = [25, 11];
const BOOK = [24, 2], CAT = [28, 12];

// the library's lights are on a motion sensor – and only one person (and a dog behind a shelf) is moving
function lightsOut(scene) {
  B.gag = true;
  const dark = scene.add.rectangle(0, 0, scene.mapW * T, scene.mapH * T, 0x02030a, 0).setOrigin(0).setDepth(52);
  scene.time.delayedCall(500, () => {
    sfx('relay');
    dark.setAlpha(0.72);
    d9.duo.pop(d9.duo.S.z.x, d9.duo.S.z.y, '?!', '#f4f1ea');
    scene.time.delayedCall(1300, () => { sfx('tubes'); dark.setAlpha(0.35); scene.time.delayedCall(120, () => dark.setAlpha(0.6)); scene.time.delayedCall(260, () => { dark.destroy(); ui.toast(`Bevægelsessensoren. Lyset troede, I var gået hjem. ${D()} er der stadig – bag reolen.`, 4500); }); });
  });
}

function texs(scene) {
  const make = (key, w, h, list) => { if (scene.textures.exists(key)) return; const t = scene.textures.createCanvas(key, w, h), g = t.getContext(); for (const [x, y, ww, hh, c] of list) { g.fillStyle = c; g.fillRect(x, y, ww, hh); } t.refresh(); };
  make('d17_page', 8, 9, [[0, 0, 8, 9, '#f6f2e6'], [1, 2, 6, 1, '#8a7a5a'], [1, 4, 5, 1, '#8a7a5a'], [1, 6, 6, 1, '#8a7a5a'], [6, 0, 2, 2, '#c9c2ad']]);
  make('d17_keys', 9, 8, [[1, 0, 4, 4, '#c9cdd3'], [2, 1, 2, 2, '#22252b'], [4, 3, 5, 1, '#e0b83f'], [7, 4, 1, 2, '#e0b83f'], [3, 4, 1, 4, '#8c919c'], [3, 7, 3, 1, '#8c919c'], [0, 3, 2, 2, '#c0302a']]);
  make('d17_book', 9, 7, [[0, 0, 9, 7, '#2f4f7a'], [0, 0, 2, 7, '#22395a'], [3, 2, 5, 2, '#e9e3d0'], [7, 5, 2, 2, '#f1ead2']]);
  make('d17_eyes', 7, 3, [[0, 0, 2, 2, '#ffe04a'], [5, 0, 2, 2, '#ffe04a'], [0, 0, 1, 1, '#fff6c0'], [5, 0, 1, 1, '#fff6c0']]);
  make('d17_cat', 12, 10, [[1, 8, 10, 2, '#00000033'], [1, 4, 8, 5, '#7d8088'], [7, 1, 5, 5, '#7d8088'], [7, 0, 1, 2, '#7d8088'], [11, 0, 1, 2, '#7d8088'], [8, 3, 1, 1, '#ffe04a'], [10, 3, 1, 1, '#ffe04a'], [0, 5, 2, 4, '#6a6d75'], [2, 6, 5, 1, '#6a6d75'], [9, 5, 2, 1, '#e9e3d0']]);
}

// ================= doors =================
export function gated(door) {
  if (door.to === 'foyer' && A === 'outside') return today() && !f('mo');
  if (door.to === 'bibliotek') return !B?.beeped; // the card reader (just a beep)
  return false;
}
export async function gate(scene, target) {
  if (target.area === 'bibliotek') {
    B.beeped = true; sfx('beep');
    if (!f('mo')) return true;
    ui.toast(f('niels') ? 'Bip.' : 'Bip. Lampen på kortlæseren bliver grøn. Gæstekortet virker.', 2500);
    return true;
  }
  await ui.say(null, 'Glasdøren er låst. Ved siden af står en vagt i mørkeblå jakke og stamper i sneen. Han kigger på dig, som om han har ventet.');
  return false;
}

// ================= interaction =================
export async function interact(id, ctx) {
  const dog = d9.duo.isDog?.() && d9.duo.S?.scene === ctx.scene;
  if (id === 'd9_zille') return d9.interact(id, ctx);
  if (await side(id, dog, ctx)) return true;
  if (dog) return dogLine(id);
  switch (id) {
    case 'mo': return mo();
    case 'signe': return signe();
    case 'niels': return niels(ctx);
    case 'b_trolley': return trolley();
    case 'b_pc': return pc(ctx);
    case 'b_plan': return plan();
    case 'b_desk': return sayT(null, f('maja') ? 'Skranken. Hittegodskassen står under den: tre vanter, en paraply og en flaske hostesaft.' : 'Skranken. En stempelpude, en kop med "VER-SILENCE" og en bunke afleveringssedler.');
    case 'b_basket': return sayT(null, sq('kat') ? 'Søren ligger i kurven og spinder som en lille dieselmotor.' : 'En tom kattekurv med et tæppe i. Der står "SØREN" på en lille messingplade.');
    case 'b_gap': return sayT(null, sq('kat') ? 'Sprækken bag kopimaskinen. Tom nu.' : 'En smal sprække mellem kopimaskinen og væggen. Langt inde blinker to gule øjne. Alt for smalt til dig.');
    case 'b_copy': return sayT(null, 'Kopimaskinen. Den siger "PAPIRSTOP I BAKKE 3". Det har den sikkert sagt siden 2014.');
    case 'b_sill': return false;
    case 'd17_bookz': return pickBook();
    case 'libdoor': return sayT(null, 'STUDIEBIBLIOTEKET · 22.0.11. Under skiltet: "Stilhed er også en form for tale."');
  }
  if (SHELVES[id]) return shelf(id, ctx);
  return false;
}

// the dog's view of things
async function dogLine(id) {
  const L = {
    mo: 'Han lugter af kaffe og sne og en lille smule af pølsevogn. Jeg stoler på ham.',
    signe: 'Hun lugter af mandarin og nervøsitet.',
    niels: 'Han lugter af gamle bøger og pebermynter. Han kigger strengt på mine poter. Jeg tørrer dem i hans tæppe.',
    bust: 'Et menneske af sten. Han lugter af ingenting. Mistænkeligt.',
    vend: 'Der er kiks derinde. Jeg kan lugte dem gennem glasset.',
    b_trolley: 'Hjul! Bøger! Hvis jeg skubber, kører det. Det må jeg sikkert ikke.',
    b_basket: 'Kat. Kat. KAT.',
    b_globe: 'En kugle. Den vil ikke rulle. Jeg har prøvet.',
    b_xtree: 'Et træ indenfor. Jeg ved, hvad man gør ved træer. Men jeg lader være.',
    b_pc: 'Den summer. Den lugter af støv og varm plastik.',
    b_plan: 'Papir bag glas. Kan ikke spises.',
  };
  if (SHELVES[id]) return sayT(DOG(), id === 'sh5' ? 'En hel reol med billeder af hunde. Endelig noget litteratur.' : 'Bøger. De lugter af støv, kaffe og hundredvis af fremmede fingre.');
  return sayT(DOG(), L[id] || 'Interessant. Men der er vigtigere ting at snuse til.');
}

// ---------- Mo, the night guard ----------
async function mo() {
  if (!f('mo')) {
    await ui.talk([
      [MO, `Du må være fra politiet. ${N()}, ikke? Krogh ringede i morges. Hun lød … meget bestemt.`, 'mo'],
      [MO, 'Mo. Jeg er nattevagt her på Søndre. Jeg har låst bygning 22 op for dig. Bibliotekaren, Niels, venter derinde. Han har vist været der siden 1989.', 'mo'],
      [null, `Mo kigger ned på ${D()}. ${D()} kigger op på Mo.`],
    ]);
    const c = await ui.choose(MO, 'Og den dér?', ['Det er en politihund.', 'Det er min makker.', `Det er ${D()}. ${D()} bider kun skurke.`], 'mo');
    await ui.talk([
      [MO, ['… Okay. Respekt.', 'Fair nok. Jeg har også en makker. Han hedder Kaffe.', 'Så er jeg tryg.'][c], 'mo'],
      [MO, 'Men den må ikke tisse på Kierkegaard. Han står i foyeren. Det er sket før.', 'mo'],
      [null, 'Mo rækker dig et hvidt plastikkort: "GÆST · BYGNING 22".'],
      [MO, 'Bip ved døren ind til biblioteket. Og hvis du finder et nøglebundt i sneen … jeg tabte mine på aftenrunden ude ved cykelbakkerne. Depotet står pivåbent, og jeg tør ikke sige det til min chef.', 'mo'],
    ]);
    set('mo'); set('keys_ask'); sfx('beep');
    ui.toast('Gå ind ad glasdøren.', 3500);
    return true;
  }
  if (sq('keys')) return sayT(MO, solved() ? 'Fandt du det, du ledte efter? … Du behøver ikke svare. Jeg er bare vagt.' : ['Depotet er låst. Min chef ved ingenting. Det er sådan, det skal være.', 'Hvis du skal have kaffe, er automaten tom. Den er altid tom.', `Hils ${D()}. Bedste kollega, jeg har haft.`][Math.floor(Math.random() * 3)], 'mo');
  return sayT(MO, today() ? 'Biblioteket er derinde, til venstre for trapperne. Og hvis du ser mine nøgler … De har en lille rød pingvin på.' : 'Kold aften. Nøglerne er stadig væk. Hvis din hund har en god næse …', 'mo');
}

// ---------- Signe, who has lost four pages of her thesis ----------
async function signe() {
  if (sq('hue')) return sayT(SIGNE, ['Fire sider. Alle sammen. Jeg afleverer i morgen kl. 12, og så sover jeg i en uge.', `Klæder huen ikke ${D()}? Den er bedre brugt på et hoved, der faktisk finder ting.`, 'Hvis du nogensinde mangler en kilde om vindens påvirkning af papir, så har jeg en.'][Math.floor(Math.random() * 3)], 'signe');
  if (!sq('sig_ask')) {
    await ui.talk([
      [SIGNE, 'Undskyld … er du politi? Med en hund? Okay. Det her er lidt pinligt.', 'signe'],
      [SIGNE, 'Jeg sad her på trappen på cykelbakken og læste korrektur på mit speciale. Så kom der et vindstød og tog fire sider. FIRE. Jeg afleverer i morgen kl. 12.', 'signe'],
      [SIGNE, 'Jeg har ledt i en time. De er væk. Men den sidste side har jeg stadig – den har ligget i min lomme hele dagen. Den lugter nok af mig og en mandarin.', 'signe'],
    ]);
    set('sig_ask'); sfx('paper');
    PAGES.forEach((_, i) => B?.[`pg${i}`]?.setVisible(!sq(`p${i}`)));
    ui.toast(`Sidemission: Gå hen til ${D()}, tryk <b>E</b>, og lad ${D()} snuse til Signes side.`, 6000);
    return true;
  }
  const got = PAGES.filter((_, i) => sq(`p${i}`)).length;
  return sayT(SIGNE, got ? `${got} af 4 sider fundet. Din hund er et geni. Bare tag dem med herhen.` : `Prøv at lade ${D()} snuse til siden. Jeg har set det på Animal Planet.`, 'signe');
}

// ================= the side quests (true when handled) =================
async function side(id, dog, ctx) {
  const say = (t) => ui.say(dog ? DOG() : null, t);
  // --- Signe's pages
  const pm = id.match(/^d17_p(\d)$/);
  if (pm && dog) {
    const i = +pm[1]; set(`p${i}`); B.pages++; B[`pg${i}`]?.setVisible(false); sfx('paper');
    const got = PAGES.filter((_, k) => sq(`p${k}`)).length;
    d9.duo.pop(d9.duo.S.d.x, d9.duo.S.d.y, `${got}/4`);
    await say(['Inde i cykelhulen! Mellem hjulene, hvor det er varmt. Det lugter af mandarin. Jeg tager det.', 'Nede i bedet, mellem de stive græsser. Det kradser. Men det er MIN side nu. Nej. Hendes.', 'Under bænken. Lidt vådt. Lidt savl. Det tæller stadig.', 'Bag snebunken! Ingen andre kunne have fundet den her. Kun mig.'][i]);
    if (got === 4) ui.toast(`Alle fire sider! Tag dem med hen til Signe (som ${D()}).`, 4500);
    return true;
  }
  if (id === 'signe' && B?.pages) {
    const n = B.pages; B.pages = 0;
    const got = PAGES.filter((_, k) => sq(`p${k}`)).length;
    if (got < 4) { sfx('paper'); await ui.talk([[null, `${D()} lægger ${n === 1 ? 'en side' : `${n} sider`} for Signes fødder. Lidt våde i hjørnet.`], [SIGNE, `${got} af 4! Du er fantastisk. Der mangler ${4 - got}.`, 'signe']]); return true; }
    set('sig'); set('hue'); sfx('clue');
    await ui.talk([
      [null, `${D()} lægger de sidste sider i Signes skød og sætter sig pænt. Halen fejer sneen væk.`],
      [SIGNE, 'Alle fire! Side 31, 32, 58 og … litteraturlisten. Den var faktisk den vigtigste.', 'signe'],
      [SIGNE, 'Vent. Jeg har noget. Min gamle studenterhue fra 2019. Jeg har haft den i tasken som lykkehue hele specialet.', 'signe'],
      [SIGNE, `Men den har gjort sit. Den passer bedre til ${D()}.`, 'signe'],
      [null, `Signe sætter huen på ${D()}s hoved. Den sidder skævt. Det er perfekt.`],
    ]);
    sideToast(`${D()} har fået en <b>studenterhue</b>. Den er med overalt nu.`);
    return true;
  }
  // --- Mo's keys
  if (id === 'd17_keys' && dog) {
    sfx('dig'); d9.duo.dirt(10, [0xf4f8fd, 0xcdd7e4, 0xb9c3d6]);
    if (++B.digs < 2) return true;
    set('keysgot'); B.carry = 'keys'; sfx('clue');
    await say('Metal! Under sneen! Med en lille rød pingvin på. Den lugter af kaffe og sne. Den lugter af MO.');
    return true;
  }
  if (id === 'mo' && B?.carry === 'keys') {
    B.carry = null; set('keys'); scene().registry.set('treat', true); sfx('coin');
    await ui.talk([
      [null, dog ? `${D()} lægger nøglebundtet i Mos hånd. Den lille røde pingvin er lidt savlet.` : `${D()} kommer løbende med nøglebundtet i munden og lægger det for Mos fødder.`],
      [MO, 'Mine nøgler! Med Pingo! Jeg troede, han var væk for altid.', 'mo'],
      [MO, `Her. Jeg har altid en hundekiks i lommen til hundene på campus. ${D()} har fortjent den mest.`, 'mo'],
    ]);
    sideToast(`Mo fik sine nøgler. Du har fået en <b>hundekiks</b> i lommen – giv den til ${D()} (gå hen til ${D()}, tryk E).`);
    return true;
  }
  // --- Søren, the library cat
  if (id === 'b_gap' && dog) {
    if (sq('kat')) { await say('Tom. Den lugter stadig af kat. Jeg vandt.'); return true; }
    if (!sq('sm_kat')) { await say('To gule øjne derinde. Et hvæs. Jeg kender ikke den her lugt endnu … Er det en ven?'); return true; }
    await catOut(ctx.scene);
    return true;
  }
  if (id === 'niels' && sq('kat') && !sq('kat_thanks') && !dog) {
    setFlag('d17_kat_thanks');
    await ui.talk([
      [NIELS, `Søren! Han ligger i sin kurv. Han har aldrig set så fornærmet ud. Det er godt.`, 'niels'],
      [NIELS, 'Tak. Han var her, før ombygningen. Før computerne. Maja sad altid med ham på skødet, når hun læste. Han gik ikke til andre.', 'niels'],
      [null, 'Niels tager et lånerkort frem og skriver med fyldepen: <b>"ÆRESLÅNER · NR. 1"</b>. Han rækker dig det uden et ord.'],
    ]);
    return true;
  }
  // --- the main path: the book behind the window shelf
  if (id === 'd17_book' && dog) { await dogBook(); return true; }
  // --- the book that smells of home
  if (id === 'd17_hjem' && dog) {
    set('hjem'); sfx('paper');
    await ui.talk([
      [DOG(), 'Den her bog lugter ikke af støv. Den lugter af sofaen. Af tæppet. Af … HAM. Hjem!'],
      [null, `${D()} trækker forsigtigt en bog ud fra den nederste hylde. "Kærlighedens Gerninger", Søren Kierkegaard. Der stikker en seddel op.`],
      [null, 'Skrevet med en hånd, du kender rigtig godt:'],
      ...HOME_NOTE.map((l) => [null, `<i>${l}</i>`]),
    ]);
    sideToast('Du fandt en bog, der dufter af hjem.');
    return true;
  }
  return false;
}
// ✏️ WILLIAM: the note in the book that smells of home (80–89, bottom shelf). Write what you like.
const HOME_NOTE = [
  'Til min yndlingsefterforsker.',
  'Hvis du læser det her, har Fluffy snuset sig frem til den. Eller også var du bare nysgerrig igen. Det elsker jeg dig for.',
  'Kom hjem, når sagen er løst. Jeg sætter te over. – Wille ♥',
];
function sideToast(t) { sfx('clue'); d9.duo.happy(); ui.toast(`${t}<br>Sidemission klaret (${sideDone()} af 4)`, 6500); }
const scene = () => SC;

async function catOut(sc) {
  set('kat'); sfx('meow');
  sc.tweens.killTweensOf(B.cat); B.cat.setAlpha(1);
  await ui.talk([
    [DOG(), 'Vuf. VUF! Jeg ved, du er derinde. Du lugter af tæppe og arrogance.'],
    [null, 'Et lille hvæs. En pause. Så spadserer en lang, grå kat ud bag kopimaskinen – langsomt, med halen i vejret, som om det hele var hans egen idé.'],
  ]);
  B.cat.setTexture('d17_cat');
  await new Promise((r) => sc.tweens.add({ targets: B.cat, x: px(1), y: px(12) - 4, duration: 2200, ease: 'Sine.inOut', onComplete: r }));
  sfx('meow');
  sideToast(`${D()} fandt Søren, bibliotekets kat. Han er tilbage i sin kurv. <span style="color:#c9c3b2">(Fortæl det til Niels)</span>`);
}

// the dog menu: a sample to sniff
export function dogAction() {
  if (!d9.duo.S) return null;
  const sample = (key, what, col, colName, extra = '') => ({ label: `Lad ${D()} snuse til ${what} 👃`, run: async () => {
    sfx('sniff'); set(key);
    await ui.say(null, `${D()} stikker snuden helt ind i ${what}. Snus. Snus-snus. Ørerne rejser sig. Nu kender ${D()} lugten.${extra}`);
    ui.toast(`Tryk <b>Q</b> for at blive til ${D()}, og <b>F</b> for snusesyn. Følg det <b style="color:${col}">${colName}</b> spor.`, 7000);
  } });
  if (A === 'bibliotek' && f('vante') && !f('sm_maja')) return sample('sm_maja', 'Majas vante', '#8ad16a', 'grønne', ' Lavendel. Te. Og lidt nervøsitet.');
  if (A === 'bibliotek' && sq('kat_ask') && !sq('sm_kat') && !sq('kat')) return sample('sm_kat', 'tæppet fra kattekurven', '#b07aff', 'violette');
  if (A === 'outside' && sq('sig_ask') && !sq('sm_sig') && !sq('sig')) return sample('sm_sig', 'Signes side', '#5ac8ff', 'blå');
  return { label: 'Giv high five ✋', run: async () => { sfx('heart'); d9.duo.pop(d9.duo.S.d.x, d9.duo.S.d.y, '✋'); await ui.say(null, `Klask! ${D()}s pote mod din hånd. I stille biblioteker gør man det lydløst. Næsten.`); } };
}

// ================= Niels Ploug, the librarian =================
async function niels(ctx) {
  const say = (t) => ui.say(NIELS, t, 'niels');
  if (!today()) return sayT(NIELS, f('end') ? 'Jeg har ikke set noget i aften. Jeg ser aldrig noget. Det er det, bibliotekarer gør. Godnat, kriminalassistent.' : 'Biblioteket lukker kl. 22. Det har det gjort siden 1989.', 'niels');
  if (!f('niels')) {
    await ui.talk([
      [NIELS, 'Nå. De er politiet. Og De har en hund med. I MIT bibliotek.', 'niels'],
      [null, `${D()} sætter sig pænt og løfter den ene pote. Niels kigger på poten. Poten kigger på Niels.`],
      [NIELS, 'Hm. Den har manerer. Det er mere, end jeg kan sige om de fleste studerende.', 'niels'],
      [NIELS, 'Niels Ploug. Bibliotekar. Jeg har stået bag den her skranke siden 1989. Universitetet ringede og bad mig blive i aften. "Samarbejde med politiet." Jeg har aldrig samarbejdet med nogen.', 'niels'],
      [N(), 'Jeg leder efter reol 7.'],
      [null, 'Niels tager brillerne af. Pudser dem. Tager dem på igen.'],
      [NIELS, 'Reol 7. Der findes ingen reol 7, unge dame. Ikke længere. Siden ombygningen i 2019 står bøgerne efter DK5 – decimalklassedelingen. Ingen numre på reolerne. Kun på bøgerne.', 'niels'],
      [NIELS, 'Og jeg kan se på Dem, at De ikke kender systemet. Så her er en aftale: Bogvognen dér er fuld af afleverede bøger. Sæt dem på plads – rigtigt – så taler vi om Deres reol 7.', 'niels'],
      [NIELS, 'Og hvis den dér hund ser en grå kat, så hedder han Søren. Han har ikke vist sig, siden De kom ind ad døren. Han har nerver.', 'niels'],
    ]);
    set('niels'); set('kat_ask');
    ui.toast('Gå hen til bogvognen (til højre), og tryk E.', 4500);
    return true;
  }
  if (!f('sort')) return sayT(NIELS, 'Bogvognen, unge dame. Tallet på ryggen fortæller, hvilken reol. De to første cifre. Har en bog intet tal, må De tænke selv.', 'niels');
  if (!f('maja')) return majaStory();
  if (!f('pc')) return sayT(NIELS, 'Katalog-pc\'en står for enden af skranken. Uden studienummer ingen lånehistorik. Det er loven. Eller i hvert fald min lov.', 'niels');
  if (!f('hul')) return sayT(NIELS, '07.4 står på reolen 00–09, oppe ved læsebordene til venstre. Hvis den står der. Det gør den ikke, vel?', 'niels');
  if (!f('gammel')) return oldPlan();
  if (!f('plan')) return sayT(NIELS, 'Flugtvejsplanen står på foden ved døren. Husk: den er tegnet, så den passer, når man står foran den og kigger ned på den. Ikke når man er en fugl.', 'niels');
  if (!f('sill')) return sayT(NIELS, 'Reolen ved vinduet? Den skubbede håndværkerne helt ind til radiatoren i 2019. Jeg klagede. Ingen lyttede. Ingen lytter til bibliotekarer.', 'niels');
  if (!f('bog')) return sayT(NIELS, `Jeg holder øje med skranken. Og med Deres hund. Mest med Deres hund.`, 'niels');
  if (!f('files')) return sayT(NIELS, 'Hvis De skal bruge en computer, så står katalog-pc\'en dér. Jeg kigger den anden vej.', 'niels');
  return say('Ring til hvem De skal ringe til. Jeg har ikke hørt noget. Det er det, bibliotekarer er gode til.').then(() => true);
}

// after the trolley: Maja was here three weeks ago
async function majaStory() {
  await ui.talk([
    [NIELS, 'Hm. Alle otte på plads. Ikke dårligt. De har vist et ordentligt hoved under den hue.', 'niels'],
    [N(), 'Jeg leder efter en, der har læst her. Maja Sander Lund. Hun studerede journalistik i 2017.'],
    [null, 'Niels stivner med en bog halvvejs på vej ind på hylden.'],
    [NIELS, 'Pigen ved vinduet. Hun sad her hver onsdag med te i en termokop og høretelefoner. Hun spurgte mig engang, hvorfor bibliotekarer altid hvisker. Jeg sagde: "Fordi vi ved, hvor alting er."', 'niels'],
    [NIELS, 'Hun var her igen. For tre uger siden. Onsdag den 25. november, tyve minutter før lukketid.', 'niels'],
    [NIELS, 'Hun havde en bog med, som hun havde lånt i 2017. Ni år for sent! Jeg ville skrive en bøde ud. Men hun smilede bare og sagde:', 'niels'],
    [NIELS, '"Jeg sætter den selv på plads, Niels. Jeg ved præcis, hvor den hører til."', 'niels'],
    [NIELS, 'Så gik hun ind mellem reolerne. Hun kom ud fem minutter senere. Uden bogen. Og uden at betale bøden.', 'niels'],
    [N(), 'Hvilken bog?'],
    [NIELS, 'Det husker jeg ikke. Noget med spørgsmål. Men systemet husker alt. Har De hendes studienummer, kan De se hendes lån på katalog-pc\'en.', 'niels'],
    [N(), 'Hendes studiekort. Det fandt jeg i hendes kælder i går.'],
  ]);
  set('maja');
  ui.toast('Tag Majas studiekort frem fra tavlen [T], og gå hen til katalog-pc\'en ved skranken.', 6000);
  return true;
}

// after the shelf: "bag reol 7" – Niels's old plan from 2017
async function oldPlan() {
  await ui.talk([
    [N(), 'Den står der ikke. Niels … hun skrev engang, at hendes plads var "bag reol 7, ved vinduet". Det var i 2017.'],
    [NIELS, 'Reol 7. Før ombygningen. Vent.', 'niels'],
    [null, 'Niels forsvinder ned bag skranken. Skuffer går op og i. Noget falder. Han kommer op igen med et gulnet ark i plastiklomme.'],
    [NIELS, '"Pladsoversigt, Studiebiblioteket, 2017." Jeg gemmer alting. Det er det, bibliotekarer gør.', 'niels'],
    [NIELS, 'Men alt blev flyttet rundt i 2019. Nye reoler, nye skilte. Hvis De vil vide, hvor reol 7 stod, må De sammenligne med flugtvejsplanen ved døren. Den er den eneste tegning af rummet, som det ser ud i dag.', 'niels'],
    [NIELS, 'Pas på. Flugtvejsplaner er tegnet, så de passer, når man står foran dem. Ikke når man sidder ved et skrivebord.', 'niels'],
  ]);
  set('gammel'); sfx('paper');
  ui.toast('Gå hen til flugtvejsplanen ved døren, og tryk E.', 5000);
  return true;
}

// ================= PUZZLE 1 · the returns trolley (DK5) =================
// g = index into SH. Three books have lost their spine label: think about the subject.
const BOOKS = [
  { t: 'Hundens sprog – forstå din firbenede makker', n: '59.7 Ras', g: 5, dog: true },
  { t: 'Retspsykologi for begyndere', n: '15.3 Ped', g: 1 },
  { t: 'Kogebog for travle studerende', n: '64.1 Jen', g: 6 },
  { t: 'Sherlock Holmes – samlede noveller', n: null, g: 8 },
  { t: 'Den danske avis 1749–2000', n: '07.2 Søn', g: 0 },
  { t: 'Til fods gennem Island', n: null, g: 4 },
  { t: 'Jul i Danmark gennem 500 år', n: '96.2 Kri', g: 9 },
  { t: 'Vinterbadning – koldt vand, varmt hjerte', n: null, g: 7 },
];
const WRONG = {
  noNum: 'Ingen rygmærke. Hvad handler bogen om? Kig på emnerne under reolernes skilte.',
  num: (b) => `Se på rygmærket: <b>${b.n}</b>. De to første cifre fortæller, hvilken reol.`,
};
const sorted = new Set(); // remembered while the game is open (a reload starts the trolley over)
function trolley() {
  if (!today() || f('sort')) return sayT(null, f('sort') ? 'Bogvognen er tom. Niels nikker til dig, hver gang du går forbi. Det er nok det tætteste, han kommer på et kram.' : 'En bogvogn med afleverede bøger.');
  if (!f('niels')) return sayT(null, 'En bogvogn fuld af afleverede bøger. Bibliotekaren kigger på dig over brillerne. Måske skulle du hilse først.');
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>Bogvognen</h2>
      <div class="sub">Klik på en bog, og så på den reol, den hører til. Rygmærket (fx <b>59.7 Ras</b>) siger det hele: de to første cifre er reolen. Tre bøger har mistet deres rygmærke.</div>
      <div class="d17-sort"><div class="d17-books"></div><div class="d17-shelves">${SH.map((id, i) => `<button class="d17-shb" data-i="${i}"><b>${SHELVES[id][0]}</b><span>${SHELVES[id][1]}</span></button>`).join('')}</div></div>
      <div class="cf-feedback d17-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button></div>`, 'd17-modal');
    const box = m.box, books = box.querySelector('.d17-books'), fb = box.querySelector('.d17-fb');
    let sel = -1, misses = 0;
    const draw = () => {
      books.innerHTML = BOOKS.map((b, i) => `<button class="d17-bk${sel === i ? ' sel' : ''}${sorted.has(i) ? ' done' : ''}" data-i="${i}" ${sorted.has(i) ? 'disabled' : ''}><span class="d17-spine">${b.n || '<i>?</i>'}</span><span>${b.t}</span></button>`).join('');
      books.querySelectorAll('.d17-bk').forEach((el) => { el.onclick = () => { sel = +el.dataset.i; sfx('paper'); fb.textContent = ''; draw(); }; });
    };
    box.querySelectorAll('.d17-shb').forEach((el) => {
      el.onclick = () => {
        if (sel < 0) { fb.textContent = 'Klik først på en bog på vognen.'; return; }
        const b = BOOKS[sel], g = +el.dataset.i;
        if (g === b.g) {
          sorted.add(sel); sfx('click'); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 400);
          fb.innerHTML = b.dog ? `✓ ${SHELVES[SH[g]][0]}. ${D()} logrer. Det er tydeligvis en vigtig bog.` : `✓ "${b.t}" står nu på ${SHELVES[SH[g]][0]}.`;
          sel = -1;
          if (sorted.size === BOOKS.length) {
            sfx('solved'); draw();
            fb.innerHTML = '<b>Bogvognen er tom.</b> Niels nikker. Én gang. Langsomt.';
            const row = box.querySelector('.row'); row.innerHTML = '<button class="btn">Tal med Niels</button>';
            row.firstChild.onclick = () => { end(true); }; row.firstChild.focus();
            return;
          }
        } else {
          sfx('wrong'); misses++;
          fb.innerHTML = `${['Niels rømmer sig.', 'Niels hoster.', 'Niels lukker øjnene et øjeblik.'][misses % 3]} ${b.n ? WRONG.num(b) : WRONG.noNum}`;
        }
        draw();
      };
    });
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = async (done) => {
      window.removeEventListener('keydown', key, true); m.close();
      if (done) { set('sort'); await majaStory(); }
      resolve(true);
    };
    box.querySelector('.close').onclick = () => end(false);
    draw();
  });
}

// ================= PUZZLE 2 · the loans on the catalogue PC =================
const LOANS = [
  ['01.6 Han', 'Kildernes verden', '06.02.2017', 'Afleveret 01.03.2017'],
  ['30.17 Lar', 'Kriminologi – en grundbog', '06.02.2017', 'Afleveret 20.04.2017'],
  ['07.4 Bro', 'Ét spørgsmål mere – interviewets håndværk', '08.02.2017', '<b>Afleveret 25.11.2026 kl. 19:52</b> · 3.521 dage for sent · Status: <b>PÅ HYLDEN</b>'],
  ['99.4 Sander', 'Mormor fortæller – en slægtsbog', '15.03.2017', 'Afleveret 12.05.2017'],
];
async function pc(ctx) {
  if (!today()) return sayT(null, f('files') ? 'Katalog-pc\'en. Skærmen er gået i dvale: et billede af en bogorm med briller.' : 'Katalog-pc\'en. "Log ind med studienummer".');
  if (f('usb') && !f('files')) return files(ctx);
  if (f('files')) return sayT(null, 'USB-stikket ligger i din inderlomme. Låst og sikkert. Ring til Krogh.');
  if (f('pc')) { await ui.message('Lånehistorik · Maja Sander Lund', loansHtml(), 'Luk'); return true; }
  if (!f('maja')) return sayT(null, 'Katalog-pc\'en: "Søg i bibliotekets samling – eller log ind med studienummer for at se dine lån." Du ved ikke, hvad du skal søge efter endnu.');
  await ui.say(null, 'Pc\'en vil have et studienummer. Majas studiekort ligger på din tavle.');
  ui.toast('Åbn tavlen [T], og tag "Majas studiekort" frem (under Maja). Tryk så E ved pc\'en.', 6000);
  return true;
}
export async function useEvidence(key, target, ctx) {
  if (ctx.area !== 'bibliotek' || target !== 'b_pc' || !today() || f('pc')) return false;
  if (!f('maja')) return false;
  if (key !== 'kucard') { sfx('wrong'); await ui.say(N(), 'Det her er ikke et studiekort. Pc\'en vil have Majas studienummer.'); return true; }
  ui.hold(null);
  await loginAnim();
  await ui.message('Lånehistorik · Maja Sander Lund', loansHtml(), 'Hvor står den?');
  for (;;) {
    const c = await ui.choose(null, '"Ét spørgsmål mere", 07.4 Bro. Status: PÅ HYLDEN. Hvilken reol burde den stå på?', ['00–09 · Bøger · Medier · Journalistik', '70–79 · Kunst · Musik · Film', '40–49 · Geografi · Rejser']);
    if (c === 0) break;
    sfx('wrong'); await ui.say(N(), 'Nej … rygmærket er 07.4. De to første cifre: nul-syv. Det er reolen med 00–09.');
  }
  set('pc'); sfx('clue');
  await ui.say(N(), '07.4. Journalistik. Reolen med 00–09, oppe ved læsebordene. Den bog har hun lånt, da hun gik på "Kildekritik og interviewteknik".');
  ui.toast('Find "07.4 Bro" på reolen 00–09.', 5000);
  return true;
}
const loansHtml = () => `<div class="d17-term"><div class="d17-term-h">KU BIBLIOTEK · LÅNERSTATUS</div>
  <div class="d17-term-who">Maja Sander Lund · studienr. <b>kxm417</b> · Humaniora</div>
  <table>${LOANS.map(([n, t, d, s], i) => `<tr class="${i === 2 ? 'hot' : ''}"><td>${n}</td><td>${t}</td><td>Lånt ${d}</td><td>${s}</td></tr>`).join('')}</table>
  <div class="d17-term-n">Bøde: 3.521 kr. · <i>eftergivet af N.P. ("julegave")</i></div></div>`;
function loginAnim() {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>Katalog-pc</h2><div class="d17-term"><div class="d17-term-h">KU BIBLIOTEK · LOG IND</div><div class="d17-login">Studienummer: <span class="d17-typed"></span><span class="d17-caret">▌</span></div></div>`, 'd17-modal');
    const el = m.box.querySelector('.d17-typed'), txt = 'kxm417';
    let i = 0;
    const step = () => {
      if (i < txt.length) { el.textContent += txt[i++]; sfx('tick'); setTimeout(step, 140); return; }
      sfx('beep'); setTimeout(() => { m.close(); resolve(); }, 500);
    };
    setTimeout(step, 400);
  });
}

// ================= PUZZLE 3 · the shelf 00–09: where should 07.4 stand? =================
const SPINES = ['00.1 Ols', '01.6 Han', '02.1 Lar', '03.4 Pet', '04.6 And', '05.1 Jen', '06.8 Kri', '07.1 Mor', '07.2 Bec', '07.3 Pou', '07.5 Wiv', '07.8 Thy', '08.6 Øst', '09.2 Dal'];
const GAP = 10; // between 07.3 and 07.5
const SPINE_COL = ['#8a3340', '#2f4f7a', '#3f6b45', '#c99a3a', '#5a3a6a', '#a8563a', '#2c2c33', '#2f4f7a', '#8a3340', '#3f6b45', '#c99a3a', '#7a8a9a', '#5a3a6a', '#a8563a'];
async function shelf(id, ctx) {
  const [label, subj] = SHELVES[id];
  if (id === 'sh0' && today() && f('pc') && !f('hul')) return gapPuzzle();
  if (id === 'sh9') return windowShelf(ctx);
  if (id === 'sh0' && f('hul')) return sayT(null, 'Reolen 00–09. Mellem 07.3 og 07.5 er der ingen bog. Der har aldrig været en.');
  const extra = { sh5: ` En hel hylde om hunde. ${D()} kigger interesseret.`, sh3: ' Kriminologi, jura, politihistorie. Du kender halvdelen af forfatterne fra pensum.', sh8: ' Romaner, digte og en hel hylde Kierkegaard. Det er Søndre Campus.', sh7: ' Kunst, film, musik – og nederst: "Darts for begyndere". Torben ville have elsket den.', sh1: ' Filosofi og psykologi. "Retspsykologi for begyndere" står nu, hvor den skal.' }[id] || '';
  return sayT(null, `Reolen <b>${label}</b> · ${subj}.${extra}`);
}
function gapPuzzle() {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>Reolen 00–09</h2>
      <div class="sub">Bøgerne står i rækkefølge efter rygmærket. Klik der, hvor <b>07.4 Bro</b> skulle stå.</div>
      <div class="d17-row">${SPINES.map((s, i) => `<button class="d17-slot" data-i="${i}"></button><div class="d17-sp" style="background:${SPINE_COL[i]};height:${150 + ((i * 37) % 4) * 14}px"><span>${s}</span></div>`).join('')}<button class="d17-slot" data-i="${SPINES.length}"></button></div>
      <div class="cf-feedback d17-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button></div>`, 'd17-modal');
    const fb = m.box.querySelector('.d17-fb');
    let tries = 0;
    m.box.querySelectorAll('.d17-slot').forEach((el) => {
      el.onclick = async () => {
        const i = +el.dataset.i;
        if (i !== GAP) {
          sfx('wrong'); tries++;
          const left = SPINES[i - 1] || 'starten', right = SPINES[i] || 'slutningen';
          fb.innerHTML = `Mellem <b>${left}</b> og <b>${right}</b>? 07.4 skal stå efter det, der er mindre, og før det, der er større.${tries >= 2 ? ' Tallene først: 07.3 … 07.4 … 07.5.' : ''}`;
          return;
        }
        sfx('click'); el.classList.add('ok');
        fb.innerHTML = '<b>Her.</b> Mellem 07.3 og 07.5. Men der står ingen bog. Bøgerne står tæt, som om der aldrig har stået en.';
        const row = m.box.querySelector('.row'); row.innerHTML = '<button class="btn">Hun satte den ikke her …</button>';
        row.firstChild.onclick = async () => {
          window.removeEventListener('keydown', key, true); m.close(); set('hul');
          await ui.talk([
            [N(), '"Jeg sætter den selv på plads. Jeg ved præcis, hvor den hører til."'],
            [N(), 'Ikke hvor den hører til i systemet. Hvor den hører til for hende. Hendes plads. "Bag reol 7, ved vinduet."'],
            [N(), 'Men Niels siger, der ikke er nogen reol 7 længere.'],
          ]);
          ui.toast('Tal med Niels om reol 7.', 4000);
          resolve(true);
        };
        row.firstChild.focus();
      };
    });
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') { window.removeEventListener('keydown', key, true); m.close(); resolve(true); } };
    window.addEventListener('keydown', key, true);
    m.box.querySelector('.close').onclick = () => { window.removeEventListener('keydown', key, true); m.close(); resolve(true); };
  });
}

// ================= PUZZLE 4 · the old plan vs. the evacuation plan (drawn upside down) =================
// the room is 30 × 15 tiles. 2017: twelve numbered shelves (north up). Today: the DK5 shelves on the evacuation
// plan by the door, drawn the way it looks when you stand in front of it facing the door: south up.
const OLD = { 1: [2, 3, 4], 2: [7, 3, 4], 3: [2, 6, 4], 4: [7, 6, 4], 5: [2, 9, 4], 6: [7, 9, 4], 7: [20, 4, 6], 8: [20, 7, 4], 9: [25, 7, 4], 10: [20, 10, 4], 11: [25, 10, 4], 12: [13, 10, 4] };
const WIN_X = [1, 4, 7, 10, 13, 16, 19, 22, 25]; // each window is two tiles wide
function roomSvg(today2026) {
  const S = 10, W = 30, H = 15;
  const r = (x, y, w, h) => (today2026 ? [W - x - w, H - y - h, w, h] : [x, y, w, h]); // rotate 180°
  const rect = (x, y, w, h, cls, extra = '') => { const [a, b, c, d] = r(x, y, w, h); return `<rect class="${cls}" x="${a * S}" y="${b * S}" width="${c * S}" height="${d * S}" ${extra}/>`; };
  const text = (x, y, w, h, t, cls = '') => { const [a, b, c, d] = r(x, y, w, h); return `<text class="${cls}" x="${(a + c / 2) * S}" y="${(b + d / 2) * S + 3.5}" text-anchor="middle">${t}</text>`; };
  let g = `<rect class="pl-room" x="${S}" y="${S}" width="${(W - 2) * S}" height="${(H - 2) * S}"/>`;
  g += WIN_X.map((x) => rect(x, 0.6, 2, 0.6, 'pl-win')).join('');
  g += rect(26, 2, 1, 2, 'pl-pillar');
  g += rect(14, 13.6, 2, 0.8, 'pl-door') + text(14, 14.1, 2, 0.8, today2026 ? '' : 'INDGANG', 'pl-small');
  g += rect(1, 12, 6, 1, 'pl-desk') + text(1, 12, 6, 1, 'skranke', 'pl-small');
  if (!today2026) {
    g += rect(13, 3, 5, 4, 'pl-table') + text(13, 3, 5, 4, 'læseborde', 'pl-small');
    g += [[20, 2.2], [22.5, 2.2], [24, 2.2]].map(([x, y]) => rect(x, y, 1, 1, 'pl-seat')).join('');
    for (const [n, [x, y, w]] of Object.entries(OLD)) g += rect(x, y, w, 1, `pl-shelf${n === '7' ? ' seven' : ''}`) + text(x, y, w, 1, n, 'pl-num');
    g += `<text class="pl-small" x="${23 * S}" y="${2.1 * S}" text-anchor="middle">læsepladser</text>`;
    g += `<text class="pl-n" x="${15 * S}" y="${H * S + 12}" text-anchor="middle">↑ NORD (vinduerne mod nord)</text>`;
  } else {
    for (const [x, y] of [[13, 4], [16, 4], [13, 6], [16, 6]]) g += rect(x, y, 2, 1, 'pl-table');
    g += rect(25, 9, 2, 1, 'pl-misc') + rect(27, 12, 1, 1, 'pl-misc') + rect(28, 9, 1, 1, 'pl-misc');
    for (const [id, [label, , [x, y, w]]] of Object.entries(SHELVES)) g += `<g class="pl-click" data-id="${id}">${rect(x, y, w, 1, 'pl-shelf')}${text(x, y, w, 1, label, 'pl-num')}</g>`;
    const [hx, hy] = r(16, 13, 1, 1);
    g += `<text class="pl-here" x="${(hx + 0.5) * S}" y="${(hy + 0.5) * S + 4}" text-anchor="middle">✕</text><text class="pl-small here" x="${(hx + 0.5) * S}" y="${(hy - 0.5) * S}" text-anchor="middle">DU ER HER</text>`;
    g += `<text class="pl-n green" x="${15 * S}" y="${H * S + 12}" text-anchor="middle">FLUGTVEJSPLAN · STUDIEBIBLIOTEKET 22.0.11</text>`;
  }
  return `<svg class="d17-plan${today2026 ? ' new' : ''}" viewBox="0 0 ${W * S} ${H * S + 18}">${g}</svg>`;
}
function plan() {
  if (!today() || f('plan')) return sayT(null, f('plan') ? 'Flugtvejsplanen. Med den gamle plan ved siden af er det tydeligt: reolen ved vinduet, lige til venstre for søjlen, står, hvor reol 7 stod.' : 'En flugtvejsplan på en fod ved døren: "DU ER HER ✕". Grønne pile mod udgangen.');
  if (!f('gammel')) return sayT(null, 'En flugtvejsplan på en fod ved døren. Tegningen er lidt mærkelig: vinduerne er i bunden, og døren er øverst. "DU ER HER ✕".');
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>Hvor stod reol 7?</h2>
      <div class="sub">Til venstre: Niels' gamle plan fra 2017. Til højre: flugtvejsplanen, som rummet ser ud i dag. <b>Klik på den reol i dag, der står, hvor reol 7 stod.</b></div>
      <div class="d17-plans"><div><div class="d17-plan-h">Pladsoversigt 2017</div>${roomSvg(false)}</div><div><div class="d17-plan-h">Flugtvejsplan i dag</div>${roomSvg(true)}</div></div>
      <div class="cf-feedback d17-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button></div>`, 'd17-modal d17-wide');
    const fb = m.box.querySelector('.d17-fb');
    let miss = 0;
    const HINTS = [
      'Find noget, der ikke kan flyttes. Vinduer. En søjle. Døren.',
      'På flugtvejsplanen står døren øverst og vinduerne nederst. Den er tegnet på hovedet – sådan som man ser rummet, når man står foran planen ved døren.',
      'Reol 7 stod ved vinduerne, lige til venstre for søjlen. Find søjlen på flugtvejsplanen.',
    ];
    m.box.querySelectorAll('.pl-click').forEach((el) => {
      el.onclick = () => {
        const id = el.dataset.id;
        if (id !== 'sh9') {
          sfx('wrong'); el.classList.add('bad'); setTimeout(() => el.classList.remove('bad'), 600);
          const trap = id === 'sh7' ? '70–79 ligner et 7-tal. Men står den, hvor reol 7 stod? ' : id === 'sh0' ? '00–09 er journalistik – men det er ikke en plads. ' : '';
          fb.innerHTML = trap + HINTS[Math.min(miss++, HINTS.length - 1)];
          if (miss >= 3) m.box.querySelectorAll('.pl-pillar').forEach((p) => p.classList.add('hint'));
          return;
        }
        sfx('unlock'); el.classList.add('ok');
        fb.innerHTML = '<b>90–99 · Historie og biografier.</b> Vinduerne, søjlen, radiatoren: den står præcis, hvor reol 7 stod. Bare tættere på vinduet.';
        const row = m.box.querySelector('.row'); row.innerHTML = '<button class="btn">Reolen ved vinduet</button>';
        row.firstChild.onclick = () => { done(true); }; row.firstChild.focus();
      };
    });
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') done(false); };
    window.addEventListener('keydown', key, true);
    const done = (ok) => {
      window.removeEventListener('keydown', key, true); m.close();
      if (ok) { set('plan'); ui.toast('Gå hen til reolen ved vinduet: 90–99.', 4500); }
      resolve(true);
    };
    m.box.querySelector('.close').onclick = () => done(false);
  });
}

// ================= the window shelf: too tight for a person =================
async function windowShelf(ctx) {
  const [label, subj] = SHELVES.sh9;
  if (!today() || !f('plan')) return sayT(null, `Reolen <b>${label}</b> · ${subj}. Den står helt inde ved vinduet${f('hul') ? '. Står den, hvor reol 7 stod? Det kan du ikke vide uden en plan.' : '.'}`);
  if (f('sill')) return sayT(null, f('bag') ? `Reolen ved vinduet. Bag den, på radiatoren, var hendes gamle plads. ${D()} har været derinde.` : `Sprækken bag reolen er en håndsbredde. ${D()} kan være der. Du kan ikke.`);
  await ui.talk([
    [null, 'Reolen ved vinduet. Den står helt inde ved radiatoren. Mellem reolen og vinduet er der en sprække på en håndsbredde.'],
    [N(), 'Her sad hun. Bag reolen, med ryggen mod radiatoren. "Ingen finder mig her."'],
    [null, 'Du stikker armen ind i sprækken. Kun op til albuen. Fingrene rører ved støv og noget koldt metal. Ikke mere.'],
    [N(), 'Jeg kan ikke komme derind. Men en hund kan.'],
  ]);
  set('sill');
  // Niels comes over from the counter
  sfx('step'); ctx.scene.npcPlace('niels', 18, 4, 'right');
  await ui.say(null, 'Bag dig lyder der langsomme skridt. Niels er kommet over fra skranken med noget i hånden.');
  await ui.talk([
    [NIELS, 'Vent. Hvis De leder efter noget, hun har rørt ved …', 'niels'],
    [NIELS, 'Hun glemte en vante den aften. Den har ligget i hittegodskassen siden. Jeg har ikke haft hjerte til at smide den ud.', 'niels'],
    [null, 'En grøn strikvante med et lille broderet "M". Den dufter svagt af lavendel.'],
  ]);
  set('vante'); sfx('clue');
  ui.toast(`Gå hen til ${D()}, tryk <b>E</b>, og lad ${D()} snuse til vanten.`, 6000);
  return true;
}

// the dog behind the shelf: pushes the book out at the end of the shelf
async function dogBook() {
  const S = d9.duo.S;
  set('bag'); sfx('wood'); d9.duo.happy();
  await ui.talk([
    [DOG(), 'Støv. Et viskelæder. En gammel tepose. Og … DEN HER. Den lugter af hende. Af vanten.'],
    [null, `Bag reolen, på radiatoren, ligger en blå bog med bagsiden opad. ${D()} skubber den med snuden hele vejen hen til enden af reolen. Bonk. Den glider ud på gulvet.`],
  ]);
  B.book.setVisible(true).setScale(1.6);
  S.scene.tweens.add({ targets: B.book, scale: 1, duration: 300, ease: 'Back.out' });
  ui.toast(`Skift til ${N()} med <b>Q</b>, og saml bogen op ved enden af reolen.`, 5500);
}

// ================= PUZZLE 5 · the book =================
async function pickBook() {
  if (f('bog')) return true;
  set('bog'); B.book?.setVisible(false); sfx('paper');
  return openBook();
}
function openBook() {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>"Ét spørgsmål mere"</h2>
      <div class="sub">Interviewets håndværk · K. Broby · rygmærke 07.4 Bro. Undersøg bogen.</div>
      <div class="d17-book">
        <div class="d17-cover"><div class="d17-ct">ÉT SPØRGSMÅL MERE</div><div class="d17-cs">interviewets håndværk</div><div class="d17-ca">K. BROBY</div><div class="d17-lbl">07.4<br>Bro</div><div class="d17-stamp">KU · SØNDRE</div></div>
        <div class="d17-spots">
          <button class="btn ghost" data-s="front">📖 Indersiden af forsiden</button>
          <button class="btn ghost" data-s="pages">📄 Bladr igennem</button>
          <button class="btn ghost" data-s="pocket">✉️ Lånelommen bagi</button>
        </div>
      </div>
      <div class="d17-bookout"></div>
      <div class="row"><button class="btn ghost close" disabled>Luk</button></div>`, 'd17-modal');
    const out = m.box.querySelector('.d17-bookout'), close = m.box.querySelector('.close');
    const seen = new Set();
    const PARTS = {
      front: '<div class="d17-maja">Hvis du har fundet den her, så har du stillet de rigtige spørgsmål.<br><br>Kopien er herinde. Den er låst – det er meningen. Giv den kun til nogen, du stoler på.<br><br>Og sig til Niels, at jeg er ked af det med bøden. – M.</div>',
      pages: '<p>Gule overstregninger på hver side. På side 7 har Maja skrevet i margenen: <i>"Spørg ikke om det, du vil vide. Spørg om det, de ikke vil sige."</i> Ellers ingenting.</p>',
      pocket: '<div class="d17-card"><div>FORFALDSDATO</div><span>08 MAR 2017</span><span>05 APR 2017</span><span class="hand">25.11.2026 – endelig 🙂</span></div><p>Bag forfaldskortet, tapet fast i bunden af lånelommen: <b>et lille sort USB-stik</b>. Der står ikke noget på det. Kun et stykke tape med et "L".</p>',
    };
    m.box.querySelectorAll('[data-s]').forEach((b) => {
      b.onclick = () => {
        const s = b.dataset.s; seen.add(s); b.classList.add('seen'); out.innerHTML = PARTS[s];
        sfx(s === 'pocket' ? 'clue' : 'paper');
        if (s === 'pocket' && !f('usb')) { set('usb'); }
        if (seen.has('pocket') && seen.has('front')) { close.disabled = false; close.textContent = 'Læg USB-stikket i lommen'; close.classList.remove('ghost'); }
        else if (seen.has('pocket')) out.innerHTML += '<p class="d17-more">Der stikker noget op inde bag forsiden.</p>';
      };
    });
    close.onclick = async () => {
      m.close();
      await ui.talk([
        [N(), '"Der findes en kopi. Den ligger, hvor jeg lærte at stille spørgsmål." … Hun lagde den i en bog om at stille spørgsmål. Selvfølgelig gjorde hun det.'],
        [N(), 'Et "L". Interview – L. Ligesom båndet i kælderen.'],
      ]);
      ui.toast('Sæt USB-stikket i katalog-pc\'en.', 5000);
      resolve(true);
    };
  });
}

// ================= the files: locked =================
async function files(ctx) {
  sfx('beep');
  await ui.message('USB-stik (E:)', `<div class="d17-term"><div class="d17-term-h">USB-STIK (E:) · 1 mappe</div>
    <div class="d17-files"><div>📁 <b>KOLDE_SPOR_KOPI</b></div>
      ${[1, 2, 3, 4, 5, 6].map((i) => `<div>🔒 interview_L_del${i}.m4a.enc <span>${['04:12', '06:38', '03:05', '07:51', '02:44', '05:19'][i - 1]}</span></div>`).join('')}
      <div>📄 LÆS_MIG.txt</div></div>
    <div class="d17-readme">"Optagelsen er krypteret og delt i seks. Hvis du er fra politiet: jeres IT-folk kan åbne den. Hvis du ikke er: læg den tilbage, hvor du fandt den. – M."</div></div>`, 'Tag stikket ud');
  set('files');
  await ui.talk([
    [N(), 'Seks lydfiler. Låst. "Interview – L." Det er kopien af det, de stjal fra kælderen.'],
    [NIELS, 'Jeg har ikke set noget. Jeg ser aldrig noget. Det er det, bibliotekarer er gode til.', 'niels'],
  ]);
  return finish(ctx);
}

// ================= Krogh =================
async function finish(ctx) {
  if (!today()) return true;
  sfx('ring');
  await ui.talk([
    [null, '📱 Du ringer til Krogh.'],
    [N(), 'Jeg har den. En kopi af Majas optagelse, "Interview – L.", på et USB-stik. Krypteret, seks dele. Hun gemte den bag reolen ved vinduet, i en bog hun lånte i 2017.'],
    [BOSS, '… Bag en reol. I en bog. I ni år for sent.', 'birgitte'],
    [BOSS, 'Hør godt efter. Ingen rører det stik. Du tager det med hjem i nat. I morgen tidlig går du direkte ned til Kasper i kælderen. Ikke forbi mit kontor. Ikke forbi nogen. Han åbner det sammen med dig.', 'birgitte'],
    [N(), 'Og Rask?'],
    [BOSS, 'Dommeren svarer på kendelsen i morgen. Hvis Rask har noget i den carport, finder vi det.', 'birgitte'],
    [BOSS, `Hun stillede de rigtige spørgsmål, ${N()}. Det gjorde du også. Gå hjem.`, 'birgitte'],
  ]);
  set('end');
  await ctx.startLevel();
  return true;
}
export async function level() { return true; }

export const CLUE = {
  day: 17,
  title: 'Reol 7',
  text: 'Onsdag 25/11 afleverede Maja en bog, hun havde lånt i 2017 – "Ét spørgsmål mere" (07.4 Bro) – og satte den selv på plads: bag reolen ved vinduet i studiebiblioteket, hvor reol 7 stod før ombygningen. I lånelommen lå et USB-stik mærket "L": en krypteret kopi af hendes optagelse "Interview – L.", delt i seks lydfiler. Kun Kasper må åbne det.',
};

export async function afterSolve() {
  await ui.talk([
    [null, '📱 En sms fra Henrik Bach:'],
    [HB, '"Har ikke hørt fra dig i et par dage. Alt vel? Hvis du sidder fast i noget, så ring. Jeg har været i det her længere end de fleste. – H."', 'henrik'],
    [N(), 'Krogh sagde: ikke nogen. Du lægger telefonen med skærmen nedad på læsebordet.'],
  ]);
}
export async function afterBag() {
  await ui.say(null, `Du siger godnat til Niels${sq('kat') ? ' og Søren' : ''} og Mo. Hele vejen hjem i metroen ligger USB-stikket i din inderlomme, og ${D()} sover med hovedet på din fod. I morgen: Kasper.`);
}
export function recapHtml() {
  return '<p>"Ét spørgsmål mere" · 07.4 Bro · bag reolen ved vinduet (90–99), hvor reol 7 stod · USB-stik "L": interview_L_del1–6, krypteret.</p>';
}
