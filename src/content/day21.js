// DAY 21 · Glostrup · "Alibiet brister" (Act IV)
// Lotte pointed at Henrik Bach. His alibi for the night Maja disappeared: "Jeg var hjemme i Glostrup hele natten –
// spørg bare naboen." Tonight: a quiet search of his house on Fasanvænget 9 while he sits "by the fjord". He mustn't know.
// She plays as herself and her dog (day 9's controls: Q switch, F snusesyn, R whistle).
//   outside  Kasper and Hassan in a civil car (d21_bil). Gunhild, the neighbour, is his alibi (d21_gunhild) –
//            and she wants to ring him. PUZZLE 1 · what do you say so she doesn't? (d21_tavs)
//            At the door an sms from Henrik. PUZZLE 2 · answer it as if nothing has happened (d21_svar) → Hassan opens (d21_aaben)
//   hus      PUZZLE 3 · the lamp and the radio: the timer on the night table – 16:30 to 02:30, every day (d21_timer)
//            PUZZLE 4 · the study: five things (d21_k_*) → d21_kontor
//              · the calendar: 30/11 torn out – a pencil rubbing of the page under it: "23:40 ring M. · Nbro St. 23:55 · foto R. med"
//              · the desk drawer: the plastic frame from a prepaid SIM card – the hidden number from 23:40 is HIS
//              · Birthe's photo: behind it an older one: "Birthe Holst, sommerhuset 1989"
//              · the key board: BIL and SOMMERHUS are empty · the bookcase: 40 years of service, Næstved 2006
//   garage   the car is gone. The dog finds a receipt in the recycling bin from the day before: blankets, soup, candles, a padlock (d21_kvit)
//   outside  PUZZLE 5 · Kasper's laptop: the mast circles for the hidden number, 23:40 → 01:30 (d21_master)
//            H.C. Andersens Blvd → Nørrebro St. (with Maja's phone) → Rødovre (hers goes off) → Roskilde → the fjord north of
//            Kirke Hyllinge, where it stays till morning. The Glostrup mast never saw it.
//   → Krogh (d21_end) → solved
// Side missions (4): Gunhild's cat Mortensen under the car (dog) · the snowman's eyes and nose (dog digs) ·
//   bird seed for the empty feeder · warm Kasper's feet (dog). Three of them → a police cap for the dog (from Hassan).
// Rules: "Who told Henrik?" is never asked. Day 22 has the car, badge 4471 and the handwriting; day 23 the land register.
import { ui } from '../ui.js';
import { state, flag, setFlag, currentDay } from '../state.js';
import { sfx } from '../audio.js';
import { refreshDog } from '../art.js';
import * as d9 from './day9.js';
import sjMap from '../assets/sjaelland-map.png'; // the OpenStreetMap picture of Sjælland (tools/make_sjaelland_map.py)

const T = 16;
const N = () => state.name || 'kriminalassistent';
const D = () => state.dog?.name || 'Hunden';
const DOG = () => `${D()} 🐾`;
const HASSAN = 'Hassan', KASPER = 'Kasper (IT)', GUN = 'Gunhild (nr. 11)', BOSS = 'Birgitte Krogh', HB = 'Henrik Bach';
const solved = () => !!state.solved[21];
const f = (k) => solved() || flag(`d21_${k}`);
const sq = (k) => flag(`d21_${k}`);
const set = (k) => setFlag(`d21_${k}`);
const today = () => currentDay() === 21 && !solved();
const sayT = (...a) => ui.say(...a).then(() => true);
const px = (t) => t * T + 8;
const pick = (l) => l[Math.floor(Math.random() * l.length)];

const STUDY = ['gnid', 'sim', 'foto', 'noegler', 'reol'];
const MAIN = ['ankomst', 'bil', 'gunhild', 'tavs', 'svar', 'aaben', 'inde', 'timer', ...STUDY.map((k) => `k_${k}`), 'kontor', 'garage', 'kvit', 'master', 'end'];
const SIDE_FLAGS = ['kat_ask', 'sm_kat', 'kat', 'sne_ask', 'c1', 'c2', 'c3', 'sne', 'fro_ask', 'fro', 'varm_ask', 'varm', 'kasket', 'aviser', 'maelk', 'hassan'];
export const ALL_FLAGS = [...MAIN, ...SIDE_FLAGS].map((k) => `d21_${k}`);
const SIDE = ['kat', 'sne', 'fro', 'varm'];
const sideDone = () => SIDE.filter((k) => sq(k)).length;
const studyDone = () => STUDY.filter((k) => f(`k_${k}`)).length;
const insideDone = () => f('timer') && f('kontor') && f('kvit');

export const music = 'glostrup';
export const NPCS = {
  outside: [
    { key: 'hassan', id: 'hassan', name: HASSAN, x: 9, y: 9, dir: 'right' },
    { id: 'kasper', name: KASPER, x: 12, y: 9, dir: 'left' },
    { key: 'gunhild', id: 'gunhild', name: GUN, x: 28, y: 5, dir: 'down' },
  ],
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
  if (!f('bil')) s = 'Kasper og Hassan venter i en civil bil på Fasanvænget';
  else if (!f('tavs')) s = 'Gunhild i nr. 11 holder øje. Tal med hende';
  else if (!f('aaben')) s = 'Gå hen til Henriks hoveddør (nr. 9) med Hassan';
  else if (!insideDone()) {
    const todo = [!f('timer') && 'lampen i stuen', !f('kontor') && `kontoret (${studyDone()}/5)`, !f('kvit') && `garagen – ${D()}s næse`].filter(Boolean);
    s = A === 'outside' && f('k_sim') && !f('master') ? 'Kasper har masterne klar (bilen)' : `Hjemme hos Henrik: ${todo.join(' · ')}`;
  } else if (!f('master')) s = f('k_sim') ? 'Kaspers computer i bilen: masterne' : 'Find ud af, om det skjulte nummer er hans';
  else s = 'Ring til Krogh';
  if (insideDone() && !f('master') && A !== 'outside') s = 'Gå ud til Kasper i bilen: masterne';
  const side = sideDone() < 4 && f('bil') ? ` · sidemissioner ${sideDone()}/4` : '';
  return `<span class="tag">Dag 21</span> · Alibiet brister &nbsp;<span class="hud-where">➜ ${s}${side}</span>`;
}
export function areaName() { return null; }

// ================= arriving =================
export function onEnter(area, scene) {
  A = area; SC = scene;
  if (today()) d9.onEnter(`gl_${area}`, scene, () => setup(area, scene));
  else B = {};
  if (area === 'outside' && today() && !f('ankomst')) whenFree(scene, 1500, arrive);
  if (area === 'hus' && today() && !f('inde')) whenFree(scene, 700, async () => {
    set('inde');
    await ui.talk([
      [null, 'Henrik Bachs hus. Det lugter af støv og kold kaffe. Alt står lige: tæppet, fjernbetjeningen, bøgerne.'],
      [null, 'I stuen brænder en standerlampe. En radio spiller sagte – P1, en mand, der taler om vejret ved Isefjorden.'],
      [HASSAN, 'Handsker på. Rør ikke mere end nødvendigt. Kasper sidder i bilen med masterne. Jeg holder øje med Gunhild.', 'hassan'],
      [N(), `Tre ting, ${D()}: lampen, kontoret, garagen.`],
    ]);
    ui.toast(`Kig på lampen i stuen, kontoret til højre og garagen (døren nederst til højre). <span style="color:#c9c3b2">${D()}s næse [Q] [F] kan få brug for at hjælpe.</span>`, 7000);
  });
  if (area === 'garage' && today() && !f('garage')) whenFree(scene, 700, async () => {
    set('garage');
    await ui.talk([
      [null, 'Garagen. Tom. En stor, mørk oliepøl midt på betonen og tørre saltrander fra hjul, der har stået her længe.'],
      [N(), 'Her stod bilen. Den grå Volvo – eller hvad han nu kører. Den er her ikke.'],
      [null, `${D()} går en runde med snuden helt nede ved gulvet og stopper ved genbrugsspanden.`],
    ]);
  });
}

async function arrive() {
  set('ankomst');
  await ui.talk([
    [null, 'Glostrup. Villaveje, hække med sne på og lyskæder i hver anden have. Fasanvænget ligger fem minutter fra stationen.'],
    [null, 'Nr. 9 er et gult murstenshus med garage. Alle vinduer er mørke – undtagen ét. I stuen brænder der lys.'],
    [N(), `Han er hjemme. … Nej. Krogh sagde, han er ved fjorden. ${D()}, bliv tæt ved mig.`],
  ]);
  ui.toast('Kasper og Hassan venter i bilen ved fortovet.', 5000);
}

// ================= what each area holds =================
function setup(area, scene) {
  const { obj, img } = d9.duo, S = d9.duo.S;
  texs(scene);
  B = {};
  const zOnly = (ids) => { for (const it of scene.interactables) if (ids.includes(it.id)) { it.who = 'z'; S.objs.push(it); } };
  if (area === 'outside') {
    zOnly(['gl_door', 'gl_garage', 'gl_win', 'gl_dark', 'gl_mail', 'gl_papers', 'gl_n7', 'gl_n7w', 'gl_n11', 'gl_n11w', 'gl_bench', 'gl_bin']);
    // Kasper and Hassan's civil car on the kerb
    img('d21_car', 11 * T, 9 * T + 10, 10 + (9 * T + 10) / 1000);
    for (const x of [10, 11]) d9.duo.solid(x, 9, true);
    obj('d21_car', 10, 9, 'Den civile bil', { who: 'z' }); obj('d21_car', 11, 9, 'Den civile bil', { who: 'z' });
    // the newspapers on Henrik's step
    img('d21_papers', px(16) + 4, px(4) - 2, 10 + px(4) / 1000 - 0.002);
    // Mortensen, Gunhild's cat, under the car (only the dog fits)
    if (!sq('kat')) {
      S.gaps.add('11,9');
      B.cat = img('d21_cat', px(11) + 3, px(9) + 4, 10 + px(9) / 1000 + 0.01);
      obj('d21_cat', 11, 9, 'To øjne under bilen', { who: 'dog', when: () => sq('sm_kat') && !sq('kat') });
    }
    // the bird feeder between nr. 7 and nr. 9
    obj('d21_feeder', 12, 4, 'Foderbrættet');
    // the snowman on the green, and what the crows took (buried in the snow)
    B.snow = img(sq('sne') ? 'd21_snowman2' : 'd21_snowman', px(13), px(11) - 2, 10 + px(11) / 1000);
    d9.duo.solid(13, 11, true);
    obj('d21_snowman', 13, 11, 'Snemanden');
    [[5, 11, 'c1'], [20, 10, 'c2'], [31, 11, 'c3']].forEach(([x, y, k]) => {
      S.bones.push({ x, y, f: `d21_${k}` });
      obj(`d21_${k}`, x, y, 'Noget, der dufter', { who: 'dog', when: () => S.sniff && sq('sne_ask') && !sq(k) });
    });
  }
  if (area === 'hus') zOnly(['gh_timer', 'gh_tv', 'gh_shelfl', 'gh_chair', 'gh_sofa', 'gh_desk', 'gh_books', 'gh_frame', 'gh_keys', 'gh_coats', 'gh_fridge', 'gh_kitchen', 'gh_win']);
  if (area === 'garage') {
    zOnly(['gg_bench', 'gg_boxes', 'gg_spot', 'gg_port', 'gg_bin']); // gg_bin: Zille only, or it hides the dog's find on the same tile
    S.bones.push({ x: 10, y: 5, f: 'd21_kvit' });
    obj('d21_bin', 10, 5, 'Noget, der dufter', { who: 'dog', when: () => S.sniff && !sq('kvit') });
  }
  S.ribbons = () => {
    const r = [];
    if (A === 'outside' && sq('sm_kat') && !sq('kat')) r.push({ col: 0xffa860, pts: [[28, 4.4], [28, 5.4], [24, 5.5], [20, 5.6], [16, 5.4], [14, 6.5], [12.5, 8], [11.4, 8.8], [11, 9]] });
    return r;
  };
  S.tick = () => {};
}

function texs(scene) {
  const make = (key, w, h, list) => { if (scene.textures.exists(key)) return; const t = scene.textures.createCanvas(key, w, h), g = t.getContext(); for (const [x, y, ww, hh, c] of list) { g.fillStyle = c; g.fillRect(x, y, ww, hh); } t.refresh(); };
  make('d21_car', 34, 18, [[2, 16, 30, 2, '#00000044'], [1, 7, 32, 8, '#3a4a3a'], [6, 2, 20, 6, '#3a4a3a'], [8, 3, 7, 4, '#5a7a9a'], [17, 3, 7, 4, '#5a7a9a'], [19, 4, 3, 3, '#d9a888'], [5, 14, 6, 4, '#16171c'], [23, 14, 6, 4, '#16171c'], [31, 9, 2, 2, '#c43a2a'], [1, 9, 2, 2, '#f4f1ea'], [6, 1, 20, 1, '#eef3fa'], [12, 9, 10, 4, '#2a3a2a']]);
  make('d21_papers', 12, 8, [[0, 3, 12, 5, '#d8d4c8'], [1, 1, 11, 4, '#e9e5da'], [2, 0, 10, 3, '#f4f1ea'], [3, 1, 6, 1, '#8a8a8a'], [0, 7, 12, 1, '#00000033']]);
  make('d21_cat', 9, 7, [[1, 3, 6, 3, '#e8a050'], [5, 1, 4, 3, '#e8a050'], [5, 0, 1, 1, '#e8a050'], [8, 0, 1, 1, '#e8a050'], [6, 2, 1, 1, '#4a8a3a'], [8, 2, 1, 1, '#4a8a3a'], [0, 2, 1, 3, '#e8a050'], [2, 4, 3, 1, '#c97a30']]);
  make('d21_snowman', 14, 22, [[2, 11, 10, 10, '#f4f8fd'], [3, 3, 8, 9, '#f4f8fd'], [3, 0, 8, 3, '#3a3a40'], [2, 3, 10, 1, '#3a3a40'], [3, 10, 8, 2, '#c4232b'], [2, 21, 10, 1, '#8d99ab']]);
  make('d21_snowman2', 14, 22, [[2, 11, 10, 10, '#f4f8fd'], [3, 3, 8, 9, '#f4f8fd'], [3, 0, 8, 3, '#3a3a40'], [2, 3, 10, 1, '#3a3a40'], [3, 10, 8, 2, '#c4232b'], [5, 6, 1, 1, '#16171c'], [8, 6, 1, 1, '#16171c'], [6, 8, 4, 1, '#f08a2a'], [2, 21, 10, 1, '#8d99ab'], [6, 13, 1, 1, '#16171c'], [6, 16, 1, 1, '#16171c']]);
}

// ================= interaction =================
export async function interact(id, ctx) {
  START = ctx.startLevel;
  const dog = d9.duo.isDog?.() && d9.duo.S?.scene === ctx.scene;
  if (id === 'd9_zille') return d9.interact(id, ctx);
  if (await side(id, dog, ctx)) return true;
  if (dog) return dogLine(id);
  switch (id) {
    case 'kasper': return kasper(ctx);
    case 'hassan': return hassan(ctx);
    case 'd21_car': return f('k_sim') && !f('master') ? masts() : kasper(ctx);
    case 'gunhild': return gunhild();
    case 'gl_door': return door(ctx);
    case 'gl_garage': return sayT(null, 'Garageporten. Låst indefra. Der er ingen hjulspor i sneen foran den – ikke en eneste.');
    case 'gl_win': return sayT(null, f('timer') ? 'Stuevinduet. Lyset brænder stadig. Kl. 02:30 slukker det. Det har det gjort hver nat i tre uger.' : 'Stuevinduet hos nr. 9. Varmt, gult lys bag gardinet. Men ingen skygge bevæger sig derinde.');
    case 'gl_dark': return sayT(null, 'Et mørkt vindue. Kontoret, måske.');
    case 'gl_mail': return sayT(null, 'Postkassen er så fuld, at klappen ikke kan lukke. Reklamer, et julekort og en regning fra fjernvarmen. Navneskiltet: "H. BACH".');
    case 'gl_papers': return papers();
    case 'gl_n11w': return sayT(null, f('tavs') ? 'Gunhilds gardin er trukket for. Men det bevæger sig.' : 'Gunhilds vindue. Bag gardinet: en kvinde med briller, der kigger direkte på dig.');
    case 'gh_timer': return timerPuzzle();
    case 'gh_desk': case 'gh_books': case 'gh_frame': case 'gh_keys': return study(id);
    case 'gh_fridge': set('maelk'); return sayT(null, 'Køleskabet. En mælk med "bedst før 3/12" – den er tyk. Et stykke ost med grøn kant. Ingen har åbnet den her dør i tre uger.');
    case 'gg_bin': return sayT(null, `Genbrugsspanden: aviser, mælkekartoner, pap. Det lugter af noget, du ikke kan se. Men det kan ${D()}.`);
    case 'gg_bench': return sayT(null, 'Arbejdsbænken. En skruestik, en dåse med søm – og en plade med værktøj, hvor hvert stykke har sin tegnede omrids. Ét omrids er tomt: en spade.');
    case 'gg_boxes': return sayT(null, 'Flyttekasser. "BIRTHES TØJ", "BIRTHE – BØGER", "JUL". Kassen mærket "SOMMERHUS" er tom.');
    case 'gg_spot': return sayT(null, 'Oliepletten, hvor bilen stod. Den er tør i kanten. Bilen har ikke stået her i flere uger.');
  }
  return false;
}

async function dogLine(id) {
  const L = {
    kasper: 'Han lugter af energidrik og bange. Han klapper mig med handsker på. Det er okay.',
    hassan: 'Han lugter af bil og boller. Jeg kan lide ham.',
    gunhild: 'Hun lugter af kat. MEGET kat.',
    gh_chair: 'Den her stol lugter af ham. Af ham og af noget gammelt og sødt. Jeg kan ikke lide det.',
    gh_coats: 'Uld. Gråt uld. Den lugt har jeg mødt før. Ved laden. I sneen. Jeg knurrer. Lidt.',
    gl_door: 'Bag døren: støv, kold kaffe og ingen. Ingen har været her længe.',
  };
  return sayT(DOG(), L[id] || 'Sne, villavej, kat, kat, KAT. Fokus. Fokus.');
}

// ================= Kasper and Hassan =================
async function kasper(ctx) {
  const say = (t) => ui.say(KASPER, t, 'kasper');
  if (!today()) return sayT(KASPER, solved() ? 'Jeg har printet masterne ud i A3. Krogh har hængt dem op. Hun har aldrig hængt noget op, jeg har lavet.' : 'Hej.', 'kasper');
  if (!f('bil')) {
    set('bil');
    await ui.talk([
      [null, 'Kasper sidder på kantstenen ved en mørkegrøn Skoda med computeren på knæene. Hassan står og tramper i sneen ved siden af.'],
      [KASPER, `${N()}! Endelig. Mine fingre er faldet af. Okay. Status:`, 'kasper'],
      [KASPER, 'Det skjulte nummer, der ringede til Maja kl. 23:40: +45 26 81 39 47. Et taletidskort. Købt kontant. Ikke registreret på nogen. Men det var tændt hele natten – og masterne har set det.', 'kasper'],
      [KASPER, 'Jeg har masterne klar. Men det er bare et nummer. Vi ved ikke, om det er hans – før vi finder noget i huset.', 'kasper'],
      [HASSAN, 'Kendelsen er i lommen. Men der er et problem.', 'hassan'],
      [null, 'Hassan nikker diskret mod nr. 11. Bag gardinet står en ældre kvinde med briller. Hun kigger direkte på jer.'],
      [HASSAN, 'Gunhild. Naboen. Henriks alibi. Hun har set os tre gange. Hvis hun ringer til ham, før vi er inde …', 'hassan'],
      [N(), 'Så taler jeg med hende.'],
    ]);
    set('varm_ask');
    ui.toast(`Tal med Gunhild ved nr. 11. <span style="color:#c9c3b2">Sidemission: Kasper fryser – måske kan ${D()} hjælpe.</span>`, 6500);
    return true;
  }
  if (f('k_sim') && !f('master')) return masts();
  if (!f('aaben')) return say(f('tavs') ? 'Hassan har dirken klar. Gå hen til døren med ham.' : 'Gunhild står stadig ved vinduet. Jeg tør ikke kigge.').then(() => true);
  if (!f('k_sim')) return say('Jeg kan tegne masterne – men vi skal vide, at nummeret er hans. Find noget med et telefonnummer. En regning. Et kort. Hvad som helst.').then(() => true);
  return say(pick(['Masterne lyver ikke. Det gør folk.', 'Jeg har aldrig været så glad for at sidde i en kold bil.', `${D()} varmer bedre end sædevarmen.`])).then(() => true);
}
async function hassan(ctx) {
  if (!today()) return sayT(HASSAN, solved() ? 'Vi har låst efter os. Gunhild har lovet ikke at sige noget. Hun har lovet det fire gange.' : 'Hej.', 'hassan');
  if (!f('bil')) return kasper(ctx);
  if (!f('tavs')) return sayT(HASSAN, 'Hun står der stadig. Snak med hende, før hun finder telefonen.', 'hassan');
  if (!f('aaben')) return sayT(HASSAN, 'Kom. Hoveddøren. Jeg dirker, du holder vagt.', 'hassan');
  return sayT(HASSAN, pick(['Jeg holder øje med vejen.', 'Hvis en grå Volvo drejer ind, er vi væk på ti sekunder.', 'Gunhild har vinket til mig to gange. Jeg vinkede tilbage. Var det forkert?']), 'hassan');
}

// ================= Gunhild =================
const HUSH = [
  { t: '"Ja, ring endelig til ham."', bad: 'Du stopper dig selv midt i sætningen. Hvis Henrik får at vide, at politiet står i hans indkørsel …' },
  { t: '"Vi er fra kommunen. Fjernvarmen. Vi skal bare læse hans måler af."', bad: 'Gunhild kigger på Hassans læderjakke og på hunden. "Med en schæfer og en mand i læderjakke? Skat, jeg er 78, ikke dum." Hun tager telefonen op af lommen.' },
  { t: '"Det er en overraskelse – til hans jubilæum. Sig ikke noget!"', bad: '"Henrik HADER overraskelser. Det ved hele vejen." Hun ser mistænksom ud. Det var ikke bedre.' },
  { t: '"Det er politiarbejde, og det er vigtigt. Jeg kan ikke sige mere. Men du må ikke ringe til ham – eller til nogen. Kan jeg stole på dig?"', bad: null },
];
async function gunhild() {
  const say = (t) => ui.say(GUN, t, 'gunhild');
  if (!today()) return sayT(GUN, solved() ? 'Jeg har ikke sagt noget til nogen. Heller ikke til min søster, og hun ringer HVER dag.' : 'Goddag.', 'gunhild');
  if (!f('bil')) return say('I har holdt der i en time. Er I fra kommunen?').then(() => true);
  if (!f('gunhild')) {
    await ui.talk([
      [null, 'Gunhild står på sin trappe med en snerydder og en kattegodbid i hånden. Hun har ventet på dig.'],
      [GUN, 'Endelig. I har holdt der i en time med motoren slukket. Hvem er I?', 'gunhild'],
      [N(), `${N()}, Rigspolitiet. Det handler om natten til den 1. december.`],
      [GUN, 'Så er det om Henrik! Han sagde, I ville komme. "Gunhild," sagde han, "politiet ringer rundt til alle Majas kilder. Hvis de spørger, så sig bare, hvad du så." Så det gør jeg.', 'gunhild'],
      [N(), 'Og hvad så du?'],
      [GUN, 'Han var hjemme. Hele natten. Der var lys i stuen til halv tre, og radioen spillede. Det er der altid. Henrik er et B-menneske.', 'gunhild'],
      [N(), 'Så du ham? Selve Henrik?'],
      [GUN, '… Nej. Men lyset. Og radioen. Hvem skulle det ellers være?', 'gunhild'],
      [GUN, 'Han er ude ved fjorden nu. Lyset brænder stadig hver aften – han er så glemsom, efter Birthe døde. Skal jeg ringe til ham og sige, at I er her? Han bliver så glad for besøg.', 'gunhild'],
    ]);
    set('gunhild'); sfx('clue');
  }
  if (!f('tavs')) {
    for (;;) {
      const c = await ui.choose(N(), 'Hun har allerede telefonen i hånden. Hvad siger du?', [...HUSH.map((h) => h.t), 'Vent lidt']);
      if (c === HUSH.length || c == null) return true;
      if (HUSH[c].bad) { sfx('wrong'); await ui.say(null, HUSH[c].bad); continue; }
      break;
    }
    await ui.talk([
      [null, 'Gunhild kigger længe på dig. Så på Hassan. Så på nr. 9 med det tændte vindue.'],
      [GUN, 'Det er noget slemt, ikke?', 'gunhild'],
      [N(), 'Jeg kan ikke sige det. Ikke endnu.'],
      [null, 'Hun putter telefonen tilbage i lommen.'],
      [GUN, 'Jeg har ikke set jer. Jeg har ikke set nogen. … Men så må I også hjælpe mig. Mortensen er væk. Min kat. Han har været ude siden frokost, og det fryser tyve grader.', 'gunhild'],
    ]);
    set('tavs'); set('kat_ask'); sfx('clue');
    ui.toast(`Gå hen til Henriks hoveddør med Hassan. <span style="color:#c9c3b2">Sidemission: Mortensen – lad ${D()} snuse til Gunhilds trappe.</span>`, 7000);
    return true;
  }
  if (sq('kat') && !sq('sne_ask')) {
    set('sne_ask'); set('fro_ask');
    await ui.talk([
      [GUN, 'Og nu I er her … Min snemand på grønningen. Til børnebørnene. Kragerne har stjålet øjnene og næsen og smidt dem et sted i sneen.', 'gunhild'],
      [GUN, 'Og Henriks foderbræt har været tomt siden november. Fuglene sidder og venter. Her – en pose solsikkekerner. Birthe fodrede dem altid.', 'gunhild'],
    ]);
    ui.toast(`Sidemissioner: snemandens øjne og næse (${D()}s snusesyn) · fyld foderbrættet.`, 6500);
    return true;
  }
  return say(pick(['Jeg står her bare og fejer. Jeg fejer meget i aften.', 'Mortensen ligger på radiatoren og lader, som om intet er sket.', 'Birthe var den søde af de to. Det har jeg altid syntes. Det må man ikke sige.'])).then(() => true);
}

async function papers() {
  set('aviser');
  return sayT(null, 'En stak aviser på trappen, fuget sammen af sne. Den øverste er fra i dag, 21. december. Den nederste er fra tirsdag den 1. december. Ingen har taget dem ind i tre uger.');
}

// ================= the front door, and an sms from Henrik =================
const REPLY = () => [
  { t: '"Vi ved, hvad du har gjort."', bad: 'Din tommelfinger stopper over "Send". Hvis han læser det, ved ingen, hvad han gør med Maja. Du sletter det, bogstav for bogstav.' },
  { t: '"JA! Vi fandt Lotte! Hun lever!"', bad: 'Nej. Så ved han, hvor hun er. Hassan er her – ikke i Snejbjerg. Slet det.' },
  { t: '"Hvor er du lige nu? Kan vi mødes i morgen? Det er vigtigt."', bad: 'For ivrigt. Du har aldrig bedt om at mødes før. En gammel efterforsker lugter den slags på lang afstand.' },
  { t: `"Hej Henrik. Lang dag. Jylland var en blindgyde – hun var flyttet for længst. Starter forfra i morgen. Nyd isen. – ${N()[0]}"`, bad: null },
];
async function door(ctx) {
  if (!today()) return solved() ? enter(ctx) : sayT(null, 'En brun hoveddør med et messingskilt: "H. & B. BACH".');
  if (f('aaben')) return enter(ctx);
  if (!f('bil')) return sayT(null, 'Fasanvænget 9. Et messingskilt: "H. & B. BACH". Der er lys i stuen.');
  if (!f('tavs')) return sayT(HASSAN, 'Ikke endnu. Gunhild står ved vinduet med telefonen. Snak med hende først.', 'hassan');
  if (!f('svar')) {
    await ui.talk([
      [null, 'Hassan knæler ved låsen med en lille læderetui. Du stiller dig, så ingen fra vejen kan se, hvad han laver.'],
      [null, 'Så summer din telefon.'],
    ]);
    sfx('beep');
    await ui.talk([
      [null, '📱 En sms fra Henrik Bach:'],
      [HB, '"Hej. Du har været stille i to dage. Er du kommet godt hjem fra Jylland? Fandt du noget derovre? – H."', 'henrik'],
      [HASSAN, '… Er det ham? Svar. Som du plejer. Hvis du tier en dag mere, ved han, at der er noget galt.', 'hassan'],
    ]);
    for (;;) {
      const R = REPLY();
      const c = await ui.choose(N(), 'Hvad skriver du til Henrik?', [...R.map((r) => r.t), 'Vent lidt']);
      if (c === R.length || c == null) return true;
      if (R[c].bad) { sfx('wrong'); await ui.say(null, R[c].bad); continue; }
      break;
    }
    sfx('click');
    await ui.say(null, 'Du trykker "Send". Tre prikker. De forsvinder. Kommer igen.');
    sfx('beep');
    await ui.talk([
      [HB, '"Ærgerligt. Sådan er det med kolde spor – de bliver ved med at være kolde. Jeg bliver herude et par dage endnu. Isen er smuk i år. Ring, hvis du får brug for en gammel rotte. – H."', 'henrik'],
      [N(), '"Isen er smuk i år."'],
    ]);
    set('svar');
  }
  sfx('unlock');
  await ui.talk([
    [null, 'Klik. Hassan rejser sig og børster sneen af knæene.'],
    [HASSAN, 'Ingen alarm. Han har aldrig troet, nogen ville komme. Ind med jer.', 'hassan'],
  ]);
  set('aaben');
  return enter(ctx);
}
function enter(ctx) { sfx('door'); ctx.scene.go({ place: 'glostrup', area: 'hus', at: 'front' }); return true; }

// ================= PUZZLE 3 · the timer =================
const ON_FROM = 66, ON_TO = 10; // 16:30 → 02:30 (in quarters of an hour)
const isOn = (q) => (q >= ON_FROM || q < ON_TO);
const hhmm = (q) => `${String(Math.floor(q / 4)).padStart(2, '0')}:${String((q % 4) * 15).padStart(2, '0')}`;
function timerPuzzle() {
  if (!today() || f('timer')) return sayT(null, f('timer') || solved() ? 'Standerlampen og radioen, begge i et hvidt tænd/sluk-ur. Tænder 16:30. Slukker 02:30. Hver dag.' : 'En standerlampe og en gammel radio på et natbord.');
  return new Promise((resolve) => {
    const C = 150, R0 = 118;
    let pins = '';
    for (let q = 0; q < 96; q++) {
      const a = (q / 96) * Math.PI * 2 - Math.PI / 2, on = isOn(q);
      const r1 = on ? R0 - 14 : R0 - 6, r2 = on ? R0 - 2 : R0 + 6;
      pins += `<line x1="${C + Math.cos(a) * r1}" y1="${C + Math.sin(a) * r1}" x2="${C + Math.cos(a) * r2}" y2="${C + Math.sin(a) * r2}" stroke="${on ? '#e8742a' : '#9aa0aa'}" stroke-width="3.2" stroke-linecap="round"/>`;
    }
    let labels = '';
    for (let h = 0; h < 24; h++) {
      const a = (h / 24) * Math.PI * 2 - Math.PI / 2, r = R0 - (h % 3 ? 26 : 32);
      labels += h % 3 ? `<circle cx="${C + Math.cos(a) * (R0 - 24)}" cy="${C + Math.sin(a) * (R0 - 24)}" r="1.6" fill="#5a5e66"/>` : `<text x="${C + Math.cos(a) * r}" y="${C + Math.sin(a) * r + 6}" text-anchor="middle" font-size="17" fill="#2a2a30" font-family="VT323, monospace">${h}</text>`;
    }
    const now = (19 * 4 + 3) / 96 * Math.PI * 2 - Math.PI / 2;
    const dial = `<svg viewBox="0 0 300 300" class="d21-dial"><circle cx="${C}" cy="${C}" r="${R0 + 18}" fill="#f4f4f0" stroke="#c9cdd3" stroke-width="3"/>${pins}${labels}
      <circle cx="${C}" cy="${C}" r="40" fill="#e9e9e4" stroke="#c9cdd3"/><text x="${C}" y="${C - 6}" text-anchor="middle" font-size="15" fill="#5a5e66" font-family="VT323, monospace">TIMER 24H</text><text x="${C}" y="${C + 12}" text-anchor="middle" font-size="13" fill="#8a8e96" font-family="VT323, monospace">◀ nu</text>
      <path d="M${C + Math.cos(now) * (R0 + 18)} ${C + Math.sin(now) * (R0 + 18)} L ${C + Math.cos(now) * (R0 + 34)} ${C + Math.sin(now) * (R0 + 34)}" stroke="#c0302a" stroke-width="5"/></svg>`;
    const opts = Array.from({ length: 48 }, (_, i) => `<option value="${i * 2}">${hhmm(i * 2)}</option>`).join('');
    const m = ui.modal(`<h2>Lampen og radioen</h2>
      <div class="sub">Både standerlampen og radioen sidder i et hvidt tænd/sluk-ur. Hver lille tap er et kvarter. Tappene, der er trykket ind (orange), er "tændt". Den røde pil er tiden lige nu.</div>
      <div class="d21-timer">${dial}
        <div class="d21-tside">
          <p class="d21-quote">Gunhild: "Der var lys i stuen til halv tre, og radioen spillede. Det er der altid."</p>
          <label>Uret tænder kl. <select class="on"><option value="">–</option>${opts}</select></label>
          <label>Uret slukker kl. <select class="off"><option value="">–</option>${opts}</select></label>
          <div class="d21-q hidden"><b>Hvad så Gunhild den nat?</b>
            <button class="btn small ghost" data-a="0">Henrik, der sad og hørte radio til halv tre.</button>
            <button class="btn small ghost" data-a="1">Et tænd/sluk-ur, der tænder og slukker af sig selv – hver dag.</button>
            <button class="btn small ghost" data-a="2">Ingenting. Hun lyver for at dække over ham.</button>
          </div>
        </div>
      </div>
      <div class="cf-feedback d21-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button><button class="btn ok">Tjek tiderne</button></div>`, 'd18-modal d18-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    let tries = 0;
    $('.ok').onclick = () => {
      const a = $('.on').value, b = $('.off').value;
      if (a === '' || b === '') { $('.d21-fb').textContent = 'Vælg både hvornår uret tænder, og hvornår det slukker.'; sfx('wrong'); return; }
      if (+a === ON_FROM && +b === ON_TO) {
        sfx('clue'); $('.ok').classList.add('hidden'); box.querySelectorAll('select').forEach((s) => { s.disabled = true; });
        $('.d21-fb').innerHTML = '<b>16:30 til 02:30.</b> Hver dag. Også i dag, også den 30. november.';
        $('.d21-q').classList.remove('hidden');
        return;
      }
      tries++; sfx('wrong');
      $('.d21-fb').textContent = tries >= 2 ? 'Find den første orange tap efter de grå (om eftermiddagen), og den sidste orange før de grå igen (om natten). Hver tap er 15 minutter.' : 'Ikke helt. Tæl tappene fra nærmeste hele time.';
    };
    box.querySelectorAll('[data-a]').forEach((b) => b.onclick = () => {
      if (b.dataset.a === '1') {
        sfx('solved');
        $('.d21-fb').innerHTML = '<b>Gunhild lyver ikke. Hun så et ur.</b> Lyset og radioen ville have tændt og slukket præcis ens, om Henrik var hjemme eller ej.';
        const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
        return;
      }
      sfx('wrong');
      $('.d21-fb').textContent = b.dataset.a === '0' ? 'Men uret havde tændt og slukket på præcis samme tid, hvis han ikke var der.' : 'Gunhild sagde selv, at hun ikke så ham – kun lyset og radioen. Hun fortæller sandheden. Det er lyset, der lyver.';
    });
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = async (ok) => {
      window.removeEventListener('keydown', key, true); m.close();
      if (ok && !f('timer')) {
        set('timer');
        await ui.talk([
          [N(), `"Hjemme i Glostrup hele natten. Spørg bare naboen." Han vidste præcis, hvad hun ville se, ${D()}. Han satte uret op og bad hende fortælle det.`],
          ...(sq('aviser') || sq('maelk') ? [[N(), `${sq('aviser') ? 'Aviserne fra 1. december ligger stadig på trappen. ' : ''}${sq('maelk') ? 'Mælken i køleskabet var bedst før 3/12. ' : ''}Han har ikke været hjemme siden den nat.`]] : []),
          [N(), 'Og den sms, han sendte på dag fire: "Jeg sidder her i Glostrup …" Han sad ikke i Glostrup.'],
        ]);
        await maybeFinish();
      }
      resolve(true);
    };
    $('.close').onclick = () => end(false);
  });
}

// ================= PUZZLE 4 · the study: five things =================
const SPOTS = [
  { k: 'gnid', x: 58, y: 150, w: 96, h: 50, name: 'Bordkalenderen' },
  { k: 'sim', x: 170, y: 214, w: 110, h: 40, name: 'Skuffen' },
  { k: 'foto', x: 446, y: 128, w: 64, h: 76, name: 'Billedet på kommoden' },
  { k: 'noegler', x: 548, y: 98, w: 70, h: 92, name: 'Nøglebrættet' },
  { k: 'reol', x: 330, y: 22, w: 100, h: 120, name: 'Bogreolen' },
];
const STUDY_PIC = `<svg viewBox="0 0 640 320" class="d21-study">
  <rect width="640" height="320" fill="#2a2620"/><rect y="250" width="640" height="70" fill="#3a2a1e"/>
  <rect x="0" y="0" width="640" height="250" fill="#4a4436"/><path d="M0 250H640" stroke="#2a2016" stroke-width="4"/>
  <!-- desk -->
  <rect x="30" y="196" width="280" height="16" fill="#5a3e29"/><rect x="40" y="212" width="20" height="60" fill="#46301f"/><rect x="164" y="212" width="122" height="46" fill="#4a3322"/><rect x="214" y="230" width="24" height="5" fill="#c9a25a"/>
  <rect x="72" y="160" width="70" height="38" fill="#f4f1ea"/><rect x="72" y="160" width="70" height="9" fill="#c0302a"/><text x="107" y="190" text-anchor="middle" font-size="16" fill="#2a2a30" font-family="VT323, monospace">1 DEC</text>
  <rect x="200" y="186" width="54" height="10" fill="#22252b"/><rect x="252" y="182" width="4" height="14" fill="#c9a25a"/>
  <!-- bookcase -->
  <rect x="330" y="20" width="100" height="230" fill="#5a3e29"/>${[40, 86, 132, 178].map((y) => `<rect x="336" y="${y}" width="88" height="40" fill="#3a2a1e"/>`).join('')}
  ${Array.from({ length: 22 }, (_, i) => `<rect x="${338 + (i % 11) * 8}" y="${46 + Math.floor(i / 11) * 46}" width="6" height="34" fill="${['#7a2a24', '#2a4a6a', '#3a5a3a', '#8a6a2a'][i % 4]}"/>`).join('')}
  <rect x="340" y="140" width="80" height="34" fill="#c9a25a"/><rect x="344" y="144" width="72" height="26" fill="#f4f1ea"/><rect x="350" y="150" width="60" height="3" fill="#8a7a5a"/><rect x="350" y="158" width="44" height="3" fill="#8a7a5a"/>
  <!-- dresser with a framed photo -->
  <rect x="430" y="200" width="110" height="50" fill="#5a3e29"/><rect x="436" y="210" width="98" height="14" fill="#46301f"/>
  <rect x="452" y="134" width="52" height="64" fill="#c9a25a"/><rect x="458" y="140" width="40" height="52" fill="#d8c8a8"/><rect x="468" y="150" width="20" height="18" fill="#e9c09b"/><rect x="466" y="146" width="24" height="8" fill="#b8582e"/><rect x="462" y="170" width="32" height="20" fill="#3f6b8a"/>
  <!-- key board -->
  <rect x="552" y="102" width="62" height="84" fill="#7d5a3e"/><rect x="556" y="106" width="54" height="76" fill="#a07650"/>
  ${[0, 1, 2].map((i) => `<rect x="${566 + i * 16}" y="126" width="3" height="10" fill="#c9cdd3"/>`).join('')}<rect x="564" y="136" width="6" height="16" fill="#c9cdd3"/>
  <!-- window: dark -->
  <rect x="50" y="30" width="110" height="90" fill="#1a2436"/><rect x="50" y="30" width="110" height="90" fill="none" stroke="#e9e3d0" stroke-width="5"/><path d="M105 30V120M50 75H160" stroke="#e9e3d0" stroke-width="3"/>
</svg>`;
function study(from) {
  if (!today()) return sayT(null, f('kontor') || solved() ? 'Kontoret. Kalenderen, skuffen, billedet af Birthe, nøglebrættet og bogreolen. Du har set det hele.' : 'Et kontor.');
  if (f('kontor')) return sayT(null, 'Kontoret. Du har set det, du skulle. Bilnøglen og sommerhusnøglen mangler stadig på brættet.');
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>Henriks kontor</h2>
      <div class="sub">Et ordentligt kontor. For ordentligt. Klik på det, du vil undersøge. Fem ting er værd at se nærmere på.</div>
      <div class="d21-office"><div class="d21-pic">${STUDY_PIC}${SPOTS.map((s) => `<button class="d21-spot${f(`k_${s.k}`) ? ' found' : ''}" data-s="${s.k}" style="left:${s.x / 6.4}%;top:${s.y / 3.2}%;width:${s.w / 6.4}%;height:${s.h / 3.2}%" title="${s.name}"></button>`).join('')}</div>
        <div class="d21-detail"><p class="d21-hint">Vælg et sted på billedet.</p></div></div>
      <div class="d21-found"></div>
      <div class="cf-feedback d21-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button></div>`, 'd18-modal d18-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    const tally = () => {
      $('.d21-found').innerHTML = `Fundet: ${studyDone()}/5 · ${SPOTS.map((s) => `<span class="${f(`k_${s.k}`) ? 'on' : ''}">${f(`k_${s.k}`) ? '✓' : '·'} ${s.name}</span>`).join(' ')}`;
      box.querySelectorAll('.d21-spot').forEach((b) => b.classList.toggle('found', f(`k_${b.dataset.s}`)));
      if (studyDone() === 5) { const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); }
    };
    const got = (k, html) => { if (!f(`k_${k}`)) { set(`k_${k}`); sfx('clue'); } $('.d21-fb').innerHTML = html; tally(); };
    const det = (html) => { $('.d21-detail').innerHTML = html; };
    const open = (k) => {
      sfx('click'); $('.d21-fb').textContent = '';
      if (k === 'gnid') {
        det(`<b>Bordkalenderen</b><p>Ét blad pr. dag. Siden for mandag 30. november er revet af. Men han skriver med fyldepen – og han trykker hårdt.</p>
          <div class="d21-rub"><canvas width="300" height="130"></canvas></div><p class="d21-small">Gnid hen over bladet med musen (eller fingeren) – som med en blyant.</p>
          <button class="btn small ghost rubAll">✏️ Gnid hele bladet</button>`);
        rubbing($('.d21-rub canvas'), () => got('gnid', '<b>Aftrykket af 30/11:</b> "23:40 ring M. · Nbro St. 23:55 · foto R. med". Han havde aftalt det hele. Også billedet af Rask, han lovede hende.'), $('.rubAll'));
      } else if (k === 'sim') {
        det(`<b>Skuffen</b><p>Elastikker, frimærker, en fyldepen i et etui – og en lille plastikramme, sådan en som et SIM-kort sidder i, når man køber det. Kortet er trykket ud.</p>
          <div class="d21-sim"><div class="d21-simcard"><b>LEBARA</b><span>Taletidskort</span><i>+45 26 81 39 47</i><em class="hole"></em></div><div class="d21-note">Kaspers seddel: <b>skjult nr. 30/11 kl. 23:40</b><br>+45 26 81 39 47</div></div>
          <button class="btn small cmp">Sammenlign numrene</button>`);
        $('.cmp').onclick = () => got('sim', '<b>Det er det samme nummer.</b> Taletidskortet, der ringede til Maja kl. 23:40 fra en bil på H.C. Andersens Boulevard, blev købt af Henrik Bach. Rammen ligger i hans skuffe.');
      } else if (k === 'foto') {
        det(`<b>Billedet på kommoden</b><p>En kvinde med rødt hår og et stort smil, i en forgyldt ramme. "Birthe · 2015" er skrevet på kanten.</p><div class="d21-frame"><div class="front"></div></div><button class="btn small ghost flip">Vend rammen</button>`);
        $('.flip').onclick = () => {
          sfx('paper');
          det(`<b>Bag på rammen</b><p>Bagklappen sidder løst. Bag billedet af Birthe ligger et ældre foto, krøllet i hjørnerne.</p>${SUMMERHOUSE}`);
          got('foto', '<b>"Birthe Holst, sommerhuset 1989"</b> – et lille rødt træhus ved vandet, en flagstang og en bådebro. Holst. Det må være Birthes pigenavn. Men hvor ligger det?');
        };
      } else if (k === 'noegler') {
        det(`<b>Nøglebrættet</b><div class="d21-keys"><div><i>HUS</i><span class="k">🔑</span></div><div><i>GARAGE</i><span class="k">🔑</span></div><div><i>BIL</i><span class="e">–</span></div><div><i>SOMMERHUS</i><span class="e">–</span></div></div><p>To kroge er tomme: bilen og sommerhuset.</p>`);
        got('noegler', '<b>Bil og sommerhus.</b> Han tog bilen og sommerhusnøglen – og lod lampen brænde.');
      } else if (k === 'reol') {
        det(`<b>Bogreolen</b><div class="d21-diploma"><b>RIGSPOLITIET</b><span>Kriminalkommissær Henrik Bach</span><span>for 40 års tro tjeneste</span><span>1978 – 2018</span></div><p>Ved siden af: et indrammet gruppebillede, <i>"Næstved Politi · julefrokost 2006"</i>. Henrik står forrest i midten. Han er den eneste, der ikke smiler.</p>`);
        got('reol', '<b>Næstved Politi, 2006.</b> Henrik ledede efterforskningen af Lotte – og var den, der stoppede den.');
      }
    };
    box.querySelectorAll('.d21-spot').forEach((b) => b.onclick = () => open(b.dataset.s));
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = async (ok) => {
      window.removeEventListener('keydown', key, true); m.close();
      if (ok && !f('kontor')) {
        set('kontor'); sfx('solved');
        await ui.talk([
          [N(), 'Nummeret er hans. Aftalen står i kalenderen. Bilnøglen og sommerhusnøglen er væk.'],
          [N(), 'Og et billede af et lille rødt hus ved en fjord. "Birthe Holst, sommerhuset 1989".'],
        ]);
        sfx('beep');
        if (!f('master')) await ui.say(KASPER, '"Hassan sagde noget om et SIM-kort? Hvis det er hans nummer, så kom ud til bilen. Masterne er klar. – K"', 'kasper');
        await maybeFinish();
      }
      resolve(true);
    };
    $('.close').onclick = () => end(false);
    tally();
    const first = { gh_desk: 'gnid', gh_books: 'reol', gh_frame: 'foto', gh_keys: 'noegler' }[from];
    if (first) open(first);
  });
}
export const SUMMERHOUSE = `<div class="d21-photo"><svg viewBox="0 0 240 170"><rect width="240" height="170" fill="#e9dcc0"/><rect x="10" y="10" width="220" height="130" fill="#9ec4dc"/>
  <rect x="10" y="96" width="220" height="44" fill="#5a8aa8"/><path d="M10 100h220" stroke="#d8e8f0" stroke-width="2"/>
  <path d="M10 96 Q 60 88 120 94 T 230 92 V 108 H 10 Z" fill="#7a9a5a"/>
  <rect x="58" y="62" width="62" height="38" fill="#a8382c"/><path d="M52 64 L89 40 L126 64 Z" fill="#3a3a40"/><rect x="66" y="72" width="12" height="12" fill="#f4f1ea"/><rect x="98" y="72" width="12" height="12" fill="#f4f1ea"/><rect x="84" y="78" width="10" height="22" fill="#f4f1ea"/>
  <rect x="146" y="30" width="2" height="70" fill="#f4f1ea"/><path d="M148 32 h22 v12 h-22 z" fill="#c4232b"/><path d="M148 37 h22 M155 32 v12" stroke="#f4f1ea" stroke-width="2.5"/>
  <path d="M150 112 h70" stroke="#8a6544" stroke-width="4"/>${[154, 168, 182, 196, 210].map((x) => `<rect x="${x}" y="112" width="2" height="10" fill="#6a4a33"/>`).join('')}
  <rect x="96" y="100" width="10" height="20" fill="#3f6b8a"/><rect x="97" y="92" width="8" height="8" fill="#e9c09b"/><rect x="96" y="88" width="10" height="5" fill="#b8582e"/>
  <text x="120" y="160" text-anchor="middle" font-size="15" fill="#2a3a6a" font-family="'Patrick Hand', cursive">Birthe Holst, sommerhuset 1989</text></svg></div>`;

// a pencil rubbing on the page under the torn-out one
function rubbing(cv, done, btn) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height;
  const mask = document.createElement('canvas'); mask.width = W; mask.height = H;
  const mg = mask.getContext('2d');
  mg.fillStyle = '#000'; mg.font = '26px "Patrick Hand", cursive';
  mg.fillText('23:40 ring M.', 18, 42); mg.fillText('Nbro St. 23:55', 34, 78); mg.fillText('foto R. med ✓', 22, 112);
  const graphite = document.createElement('canvas'); graphite.width = W; graphite.height = H;
  const gg = graphite.getContext('2d');
  const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H;
  const tg = tmp.getContext('2d');
  let strokes = 0, finished = false;
  const paint = () => {
    g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, W, H);
    for (let y = 18; y < H; y += 18) { g.fillStyle = '#d8e0ec'; g.fillRect(0, y, W, 1); }
    tg.clearRect(0, 0, W, H); tg.globalCompositeOperation = 'source-over'; tg.drawImage(graphite, 0, 0);
    tg.globalCompositeOperation = 'destination-out'; tg.drawImage(mask, 0, 0);
    g.drawImage(tmp, 0, 0);
    g.fillStyle = '#c0302a'; g.fillRect(0, 0, W, 6);
  };
  const rub = (x, y) => {
    gg.fillStyle = 'rgba(70,72,80,0.35)';
    for (let i = 0; i < 6; i++) gg.fillRect(x - 14 + Math.random() * 28, y - 6 + Math.random() * 12, 10, 3);
    strokes++; paint();
    if (strokes > 140 && !finished) { finished = true; done(); }
  };
  const posOf = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  let down = false;
  cv.addEventListener('pointerdown', (e) => { down = true; rub(...posOf(e)); });
  cv.addEventListener('pointermove', (e) => { if (down) rub(...posOf(e)); });
  window.addEventListener('pointerup', () => { down = false; }, { once: false });
  btn.onclick = () => { for (let y = 8; y < H; y += 8) for (let x = 6; x < W; x += 12) { gg.fillStyle = 'rgba(70,72,80,0.5)'; gg.fillRect(x - 6, y - 4, 14, 6); } sfx('scribble'); paint(); if (!finished) { finished = true; done(); } };
  paint();
}

// ================= PUZZLE 5 · the masts =================
// the mast map: the same OpenStreetMap picture as the Sjælland map, true to scale (1° of latitude = 1/cos(55.7°) × 1° of longitude)
const LON0 = 11.80, LON1 = 12.66, LAT1 = 55.80, LAT0 = LAT1 - (LON1 - LON0) * 360 / 640 * Math.cos(55.68 * Math.PI / 180);
const SJ = [10.904, 12.796, 55.132, 56.142]; // the picture's frame (lon0, lon1, lat0, lat1)
const P = (lon, lat) => [Math.round((lon - LON0) / (LON1 - LON0) * 640), Math.round((LAT1 - lat) / (LAT1 - LAT0) * 360)];
const PXKM = 640 / ((LON1 - LON0) * 62.8);
const TOWNS = [['København', 12.57, 55.676], ['Nørrebro', 12.538, 55.70], ['Rødovre', 12.455, 55.68], ['Glostrup', 12.403, 55.665], ['Ballerup', 12.36, 55.73], ['Taastrup', 12.30, 55.65], ['Hedehusene', 12.20, 55.65], ['Roskilde', 12.088, 55.641], ['Kirke Hyllinge', 11.93, 55.72], ['Lyndby', 11.89, 55.745]];
// each step: where the phone really was, and the three masts that heard it
const STEPS = [
  { t: '23:40', where: 'H.C. Andersens Boulevard', at: P(12.566, 55.675), masts: [P(12.548, 55.685), P(12.590, 55.688), P(12.575, 55.660)], names: ['Vesterbro', 'Indre By', 'Islands Brygge'], maja: true, txt: 'Opkaldet til Maja. 38 sekunder.' },
  { t: '23:54', where: 'Nørrebro St.', at: P(12.538, 55.700), masts: [P(12.515, 55.708), P(12.560, 55.712), P(12.552, 55.686)], names: ['Bispebjerg', 'Nørrebro Øst', 'Frederiksberg'], maja: true, txt: 'Majas telefon er på samme mast.' },
  { t: '00:09', where: 'Motorring 3 ved Rødovre', at: P(12.455, 55.680), masts: [P(12.425, 55.692), P(12.478, 55.698), P(12.468, 55.662)], names: ['Herlev Syd', 'Husum', 'Hvidovre'], maja: 'off', txt: 'Majas telefon sender et sidste signal fra samme mast – og slukkes.' },
  { t: '00:31', where: 'Holbækmotorvejen ved Roskilde', at: P(12.130, 55.662), masts: [P(12.088, 55.641), P(12.170, 55.680), P(12.105, 55.690)], names: ['Roskilde', 'Gadstrup', 'Svogerslev'], txt: 'Mod vest. Væk fra Glostrup.' },
  { t: '00:58', where: 'Ved fjorden nord for Kirke Hyllinge', at: P(11.910, 55.735), masts: [P(11.930, 55.720), P(11.890, 55.755), P(11.952, 55.748)], names: ['Kirke Hyllinge', 'Lyndby', 'Sæby'], txt: 'Ved vandet. Så holder den op med at bevæge sig.' },
];
const KH = P(11.930, 55.720), GLO = P(12.403, 55.665);
function masts() {
  if (!today() || f('master')) return sayT(KASPER, f('master') || solved() ? 'Masterne. Fra H.C. Andersens Boulevard til fjorden ved Kirke Hyllinge. Og ikke et eneste blink i Glostrup.' : 'Hej.', 'kasper');
  if (!f('k_sim')) return kasper();
  return new Promise((resolve) => {
    let step = 0, misses = 0, phase = 'click';
    const m = ui.modal(`<h2>Masterne · +45 26 81 39 47 · natten til 1. december</h2>
      <div class="sub">Kasper: "Hver mast ved, hvor langt væk telefonen var – ikke i hvilken retning. Så hver mast giver en cirkel. Hvor cirklerne mødes, var telefonen. Klik på stedet."</div>
      <div class="d21-masts"><div class="d21-map"><svg viewBox="0 0 640 360"></svg></div>
        <div class="d21-log"></div></div>
      <div class="cf-feedback d21-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button></div>`, 'd18-modal d18-wide');
    const box = m.box, $ = (q) => box.querySelector(q), svg = $('.d21-map svg');
    let vb = [0, 0, 640, 360];
    const T2 = (x, y, t, k, col = '#c9c3b2', size = 14) => `<text x="${x}" y="${y}" font-size="${size * k}" fill="${col}" font-family="VT323, monospace" stroke="#0b0f17" stroke-width="${3 * k}" paint-order="stroke">${t}</text>`;
    const [ix0, iy0] = P(SJ[0], SJ[3]), [ix1, iy1] = P(SJ[1], SJ[2]);
    const base = (k) => `<rect x="-200" y="-200" width="1040" height="760" fill="#0e2238"/>
      <image href="${sjMap}" x="${ix0}" y="${iy0}" width="${ix1 - ix0}" height="${iy1 - iy0}" preserveAspectRatio="none" style="image-rendering:pixelated"/>
      ${[['Isefjord', 11.835, 55.775], ['Roskilde Fjord', 12.03, 55.775], ['Køge Bugt', 12.40, 55.555], ['Øresund', 12.60, 55.745]].map(([n, lo, la]) => T2(...P(lo, la), n, k, '#7fa6c8')).join('')}
      <path d="M${P(12.566, 55.675).join(' ')} L ${P(12.47, 55.685).join(' ')} L ${P(12.40, 55.672).join(' ')} L ${P(12.20, 55.66).join(' ')} L ${P(12.13, 55.662).join(' ')} L ${P(12.00, 55.70).join(' ')} L ${P(11.93, 55.72).join(' ')}" fill="none" stroke="#7a7a5a" stroke-width="${2 * k}" stroke-dasharray="${6 * k} ${4 * k}"/>
      ${TOWNS.map(([n, lo, la]) => { const [x, y] = P(lo, la); return `<circle cx="${x}" cy="${y}" r="${3 * k}" fill="#c9c3b2"/>${T2(x + 5 * k, y - 5 * k, n, k)}`; }).join('')}
      <circle cx="${GLO[0]}" cy="${GLO[1]}" r="${9 * k}" fill="none" stroke="#7a8a9a" stroke-width="${2 * k}" stroke-dasharray="${3 * k} ${3 * k}"/>`;
    const tower = (x, y, n, k) => `<g><path d="M${x} ${y - 10 * k} L ${x - 4 * k} ${y + 2 * k} M${x} ${y - 10 * k} L ${x + 4 * k} ${y + 2 * k} M${x - 3 * k} ${y - 3 * k} H ${x + 3 * k}" stroke="#ffd84a" stroke-width="${1.6 * k}"/><circle cx="${x}" cy="${y - 11 * k}" r="${2 * k}" fill="#ff6a4a"/>${T2(x + 6 * k, y + 12 * k, n, k, '#ffd84a', 13)}</g>`;
    const draw = () => {
      // zoom in on the masts while she's finding a point; show the whole map for the route and the night
      if (phase === 'click' && step < STEPS.length) { const [cx, cy] = STEPS[step].at, w = 230, h = w * 360 / 640; vb = [cx - w / 2, cy - h / 2, w, h]; }
      else vb = [0, 0, 640, 360];
      const k = vb[2] / 640;
      svg.setAttribute('viewBox', vb.join(' '));
      let s = base(k);
      const done = STEPS.slice(0, step);
      if (done.length > 1) s += `<path d="M${done.map((d) => d.at.join(' ')).join(' L ')}" fill="none" stroke="#ff8a5a" stroke-width="${3 * k}"/>`;
      done.forEach((d) => {
        s += `<circle cx="${d.at[0]}" cy="${d.at[1]}" r="${5 * k}" fill="#ff8a5a"/>${T2(d.at[0] + 7 * k, d.at[1] + 16 * k, d.t, k, '#ffd0b0')}`;
        if (d.maja) s += `<circle cx="${d.at[0]}" cy="${d.at[1]}" r="${9 * k}" fill="none" stroke="#7ad1ff" stroke-width="${2 * k}"/>`;
        if (d.maja === 'off') s += T2(d.at[0] - 34 * k, d.at[1] - 13 * k, 'Maja: slukket', k, '#7ad1ff', 13);
      });
      if (phase === 'click' && step < STEPS.length) {
        const st = STEPS[step];
        st.masts.forEach(([x, y], i) => { const r = Math.hypot(x - st.at[0], y - st.at[1]); s += `<circle class="ring" cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#ffd84a" stroke-width="${1.6 * k}" opacity="0.85"/>${tower(x, y, `${st.names[i]} · ${(r / PXKM).toFixed(1).replace('.', ',')} km`, k)}`; });
      }
      if (phase === 'night' || phase === 'q' || phase === 'end') {
        const r = 4 * PXKM;
        s += `<circle cx="${KH[0]}" cy="${KH[1]}" r="${r}" fill="#ff8a5a22" stroke="#ff8a5a" stroke-width="2" stroke-dasharray="5 3"/>${tower(KH[0], KH[1], 'Kirke Hyllinge · 01:30–07:00 · inden for 4 km', 1)}`;
      }
      svg.innerHTML = s;
      $('.d21-log').innerHTML = `<b>Henriks taletidskort</b>${STEPS.map((d, i) => `<div class="${i < step ? 'ok' : i === step && phase === 'click' ? 'cur' : ''}"><i>${d.t}</i> ${i < step ? d.where : i === step && phase === 'click' ? '? – klik, hvor cirklerne mødes' : '…'}${i < step && d.txt ? `<small>${d.txt}</small>` : ''}</div>`).join('')}
        <div class="${phase !== 'click' ? 'cur' : ''}"><i>01:30–07:00</i> ${phase !== 'click' ? 'kun én mast: Kirke Hyllinge' : '…'}</div>
        <div class="glo"><i>Glostrup-masten</i> 22:00–08:00: ${phase === 'q' || phase === 'end' ? '<b>0 registreringer</b>' : '…'}</div>`;
    };
    svg.addEventListener('click', (e) => {
      if (phase !== 'click') return;
      const r = svg.getBoundingClientRect(), x = vb[0] + (e.clientX - r.left) * vb[2] / r.width, y = vb[1] + (e.clientY - r.top) * vb[3] / r.height;
      const st = STEPS[step], k = vb[2] / 640;
      if (Math.hypot(x - st.at[0], y - st.at[1]) < 22 * k) {
        sfx('tick'); misses = 0; step++;
        $('.d21-fb').innerHTML = `<b>${st.t} · ${st.where.replace(/\.$/, '')}.</b> ${st.txt}`;
        if (step === STEPS.length) { phase = 'night'; setTimeout(nightQ, 400); }
        draw();
        return;
      }
      misses++; sfx('wrong');
      $('.d21-fb').textContent = misses >= 3 ? 'Find det ene punkt, hvor alle tre gule cirkler krydser hinanden.' : 'Ikke dér. Alle tre cirkler skal mødes i det samme punkt.';
    });
    const nightQ = () => {
      $('.d21-fb').innerHTML = `<b>Kl. 01:30 holder telefonen op med at bevæge sig.</b> Resten af natten hører kun én mast den: Kirke Hyllinge. Én mast = én cirkel. Ingen krydsning.
        <div class="d21-mc"><span>Hvor var Henrik fra 01:30 til 07:00?</span>
        <button class="btn small ghost" data-q="0">Hjemme i Glostrup</button><button class="btn small ghost" data-q="1">Et sted inden for 4 km fra masten i Kirke Hyllinge – ved fjorden</button><button class="btn small ghost" data-q="2">På vej til Jylland</button></div>`;
      box.querySelectorAll('[data-q]').forEach((b) => b.onclick = () => {
        if (b.dataset.q !== '1') { sfx('wrong'); b.disabled = true; return; }
        sfx('clue'); phase = 'q'; draw();
        $('.d21-fb').innerHTML = `<b>Inden for 4 km fra Kirke Hyllinge-masten.</b> Og Glostrup-masten, 500 meter fra hans hus, har <b>ikke set telefonen én eneste gang</b> fra kl. 22 til kl. 8.
          <div class="d21-mc"><span>Hans alibi: "Hjemme i Glostrup hele natten."</span><button class="btn small" data-z="1">Det holder ikke</button></div>`;
        box.querySelector('[data-z]').onclick = () => { phase = 'end'; sfx('solved'); end(true); };
      });
    };
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = async (ok) => {
      window.removeEventListener('keydown', key, true); m.close();
      if (ok && !f('master')) {
        set('master');
        await ui.talk([
          [KASPER, '23:40 ringer han til Maja fra H.C. Andersens Boulevard. 23:54 er de begge ved Nørrebro St. 00:09 slukkes hendes telefon på motorringen – han kører videre. 00:58 er han ved fjorden. Og der bliver han.', 'kasper'],
          [N(), 'Kirke Hyllinge. "Jeg sidder ved fjorden og ser isen lægge sig."'],
          [KASPER, 'Masten dækker et kæmpe område. Fire kilometer i alle retninger. Det er … sommerhuse. Hundredvis. Langs hele fjorden.', 'kasper'],
          [HASSAN, 'Vi kan ikke banke på seks hundrede døre. Han ville høre os, før vi nåede den tiende.', 'hassan'],
          [null, 'Du tager billedet frem fra kontoret. Det lille røde træhus, flagstangen, bådebroen.'],
          [N(), '"Birthe Holst, sommerhuset 1989." Vi skal finde ud af, hvor det ligger.'],
        ]);
        await maybeFinish();
      }
      resolve(true);
    };
    $('.close').onclick = () => end(false);
    draw();
  });
}

// ================= the end: Krogh =================
// after each of the five big things: what's left? (the end comes when they are all done)
async function maybeFinish() {
  if (!today() || f('end')) return;
  const left = [!f('timer') && 'lampen i stuen', !f('kontor') && 'kontoret', !f('kvit') && `garagen (${D()}s næse)`].filter(Boolean);
  if (!left.length && f('master')) return finish();
  if (!left.length) ui.toast('Huset er gennemgået. Gå ud til Kasper i bilen: masterne.', 5000);
  else ui.toast(`Tilbage i huset: ${left.join(', ')}.`, 5000);
}
async function finish() {
  if (!today() || f('end')) return true;
  if (!f('master')) { ui.toast('Huset er gennemgået. Gå ud til Kasper i bilen: masterne.', 5000); return true; }
  sfx('ring');
  await ui.talk([
    [null, 'Du ringer til Krogh fra bilen, med motoren slukket og vinduerne duggede.'],
    [N(), 'Hans alibi er et tænd/sluk-ur. Det skjulte nummer er hans – rammen fra SIM-kortet lå i hans skuffe. Han har aftalen med Maja stående i sin kalender. Og hans telefon var ved fjorden nord for Kirke Hyllinge hele natten.'],
    [BOSS, '…', 'birgitte'],
    [BOSS, `Godt. Det er godt, ${N()}. Det er meget godt.`, 'birgitte'],
    [BOSS, 'Men vi har ikke Maja. Vi har en mast, en fjord og et billede af et rødt hus. Og en mand, der ikke må ane, at vi kommer.', 'birgitte'],
    [BOSS, 'I morgen sikrer vi beviserne. Alt det, en forsvarer vil prøve at pille fra hinanden. Og så finder vi det hus. Lås efter jer. Lad lampen brænde.', 'birgitte'],
  ]);
  set('end');
  await START?.();
  return true;
}
export async function level() { return true; }

export const CLUE = {
  day: 21,
  title: 'Alibiet brister',
  text: 'Henriks alibi var et tænd/sluk-ur: lampen og radioen tænder 16:30 og slukker 02:30 hver dag. Gunhild så lyset – ikke ham. Det skjulte nummer, der ringede til Maja kl. 23:40, er et taletidskort; rammen lå i hans skuffe. I kalenderen (aftryk af 30/11): "23:40 ring M. · Nbro St. 23:55 · foto R. med". Masterne: H.C. Andersens Blvd 23:40 → Nørrebro St. 23:54 (sammen med Majas telefon) → Rødovre 00:09 (hendes slukkes) → ved fjorden nord for Kirke Hyllinge fra 00:58 og hele natten. Glostrup-masten så ham aldrig. Bilnøglen og sommerhusnøglen mangler. Et foto: "Birthe Holst, sommerhuset 1989".',
};

export async function afterSolve() {
  await ui.talk([
    [null, 'Hassan låser hoveddøren. Bag jer brænder lampen i stuen videre, præcis som den skal. Kl. 02:30 slukker den.'],
    [null, 'Gunhild står i sit vindue med Mortensen på armen. Hun vinker ikke. Hun nikker.'],
  ]);
}
export async function afterBag() {
  sfx('beep');
  await ui.talk([
    [null, 'På vej mod stationen summer telefonen.'],
    [HB, `"God nat, ${N()}. Sov godt. – H."`, 'henrik'],
    [N(), `Han har aldrig skrevet "god nat" før, ${D()}.`],
  ]);
}
export function recapHtml() {
  return '<p>Alibi = tænd/sluk-ur (16:30–02:30) · det skjulte nummer er hans taletidskort · kalenderaftryk 30/11: "23:40 ring M. · Nbro St. 23:55 · foto R. med" · masterne: H.C. Andersens Blvd → Nørrebro St. → Rødovre (Majas telefon slukkes) → fjorden ved Kirke Hyllinge hele natten · foto: "Birthe Holst, sommerhuset 1989".</p>';
}

// ================= side missions (true when handled) =================
async function side(id, dog, ctx) {
  const say = (t) => ui.say(dog ? DOG() : null, t);
  // --- the receipt in the garage bin (main path, but it's the dog's job)
  if (id === 'd21_bin' && dog && !sq('kvit')) return receipt();
  // --- Mortensen under the car
  if (id === 'd21_cat' && dog && !sq('kat')) {
    set('kat'); sfx('meow');
    await say('Under bilen: to grønne øjne og en hale, der er tre gange så tyk som normalt. Jeg siger "vuf". Meget blødt. Han siger "HSSS". Og så løber han.');
    if (B.cat) SC.tweens.add({ targets: B.cat, x: px(28), y: px(4), duration: 900, ease: 'Quad.in', onComplete: () => B.cat?.destroy() });
    await ui.say(GUN, 'MORTENSEN! Hvor har du været, din fjols? Under en politibil? … Ja, jeg ved godt, at det er en politibil. Alle på vejen ved det.', 'gunhild');
    sideToast('Mortensen er hjemme igen.');
    return true;
  }
  // --- the snowman: two pieces of coal and a carrot in the snow
  const SN = { d21_c1: ['c1', 'et stykke kul'], d21_c2: ['c2', 'en gulerod med bidemærker'], d21_c3: ['c3', 'et stykke kul mere'] };
  if (SN[id] && dog && !sq(SN[id][0])) {
    set(SN[id][0]); d9.duo.dirt(8, [0xdfe6ef, 0xc3cede, 0xf4f8fd]); sfx('dig');
    const n = ['c1', 'c2', 'c3'].filter((k) => sq(k)).length;
    await say(`Grav, grav. I sneen: ${SN[id][1]}. Det lugter af krage. ${n < 3 ? `(${n} af 3)` : 'Det var den sidste. Snemanden!'}`);
    return true;
  }
  if (id === 'd21_snowman') {
    if (sq('sne')) return sayT(null, 'Gunhilds snemand. To kulsorte øjne, en gulerodsnæse med bidemærker og et rødt halstørklæde. Han ser tilfreds ud.');
    if (['c1', 'c2', 'c3'].every((k) => sq(k))) {
      set('sne'); sfx('heart');
      B.snow?.setTexture('d21_snowman2');
      await ui.say(null, `Du sætter øjnene i og stikker guleroden fast. Lidt skæv. ${D()} sætter sig ved siden af snemanden, som om de har kendt hinanden altid.`);
      sideToast('Snemanden har fået øjne og næse.');
      return true;
    }
    return sayT(null, sq('sne_ask') ? `Gunhilds snemand. Ingen øjne, ingen næse. Kragerne har smidt dem et sted i sneen – ${D()}s snusesyn [F] kan finde dem.` : 'En snemand på grønningen. Han mangler øjne og næse. Han ser lidt trist ud.');
  }
  // --- the bird feeder
  if (id === 'd21_feeder' && !dog) {
    if (sq('fro')) return sayT(null, 'Foderbrættet. Fyldt med solsikkekerner. En musvit og to gråspurve har allerede fundet det.');
    if (sq('fro_ask')) {
      set('fro'); sfx('pour');
      await ui.say(null, 'Du hælder solsikkekerner i foderbrættet. Før du har taget hånden til dig, sidder der en musvit på kanten. Så en til. Så en hel flok gråspurve, der skændes.');
      sideToast('Fuglene har fået mad.');
      return true;
    }
    return sayT(null, 'Et foderbræt. Tomt. Der er små fuglefodspor i sneen omkring det, som om nogen har ventet længe.');
  }
  // --- warm Kasper's feet
  if (id === 'kasper' && dog && sq('varm_ask') && !sq('varm')) {
    set('varm'); sfx('heart');
    await ui.talk([
      [DOG(), 'Han sidder på kantstenen og ryster. Jeg lægger mig oven på hans fødder. Hele mig. Jeg er en tæppe nu.'],
      [KASPER, `Åh. Åååh. Det er … ${D()}, du er det bedste, der er sket for IT-afdelingen nogensinde.`, 'kasper'],
    ]);
    sideToast('Kasper kan mærke sine tæer igen.');
    return true;
  }
  return false;
}
export const RECEIPT_HTML = `<div class="d21-receipt"><b>NETTO · GLOSTRUP</b><span>Søn 29.11.2026 · 16:12</span><hr>
    <div><span>FLEECETÆPPE 2 STK</span><b>98,00</b></div><div><span>SUPPE, DÅSE 10 STK</span><b>129,50</b></div><div><span>STEARINLYS 24 STK</span><b>35,00</b></div>
    <div><span>BATTERIER AA 8 STK</span><b>49,95</b></div><div><span>HÆNGELÅS M. NØGLE</span><b>79,00</b></div><div><span>KAFFE 500 G</span><b>45,00</b></div><div><span>KNÆKBRØD</span><b>18,95</b></div>
    <hr><div><span>I ALT</span><b>455,40</b></div><span>KONTANT</span></div>`;
async function receipt() {
  set('kvit'); d9.duo.dirt(6, [0x8a8a8a, 0xc9c3b2, 0x5a5e66]); sfx('paper');
  await ui.say(DOG(), 'Snus. Snus-snus. Under avisen i spanden: et lille stykke papir, der lugter af ham og af supermarked. Jeg tager det forsigtigt i munden.');
  await ui.message('Kvittering · Netto, Glostrup', RECEIPT_HTML, 'Læg den i en pose');
  await ui.talk([
    [N(), 'Søndag den 29. november. Dagen før.'],
    [N(), 'Tæpper, suppe til ti dage, stearinlys og en hængelås. Han købte ind til et sted uden strøm. Til to.'],
    [N(), `Han planlagde det, ${D()}. Han vidste allerede om søndagen, at hun ville sætte sig ind i hans bil om mandagen.`],
  ]);
  sfx('clue');
  await maybeFinish();
  return true;
}

export function dogAction() {
  if (!d9.duo.S) return null;
  if (A === 'outside' && sq('kat_ask') && !sq('sm_kat') && !sq('kat')) return { label: `Lad ${D()} snuse til Gunhilds trappe 👃`, run: async () => {
    sfx('sniff'); set('sm_kat');
    await ui.say(null, `${D()} snuser grundigt til Gunhilds dørmåtte. "VELKOMMEN – OGSÅ TIL KATTE." Nu kender ${D()} lugten: tun, radiator og stolthed.`);
    ui.toast(`Tryk <b>Q</b> for at blive til ${D()}, og <b>F</b> for snusesyn. Følg det <b style="color:#ffa860">orange</b> spor.`, 7000);
  } };
  return { label: 'Giv high five ✋', run: async () => { sfx('heart'); d9.duo.pop(d9.duo.S.d.x, d9.duo.S.d.y, '✋'); await ui.say(null, `Klask! ${D()}s pote mod din hånd. I er et hold.`); } };
}

// ================= side mission counter, and the police cap =================
function sideToast(t) {
  sfx('clue'); d9.duo.happy?.();
  ui.toast(`${t}<br>Sidemission klaret (${sideDone()} af 4)`, 6500);
  if (sideDone() >= 3 && !sq('kasket')) whenFree(SC, 1800, giveCap);
}
async function giveCap() {
  if (sq('kasket')) return;
  set('kasket'); sfx('heart');
  await ui.talk([
    [HASSAN, `${D()}. Kom her. Jeg har haft den her liggende i handskerummet i to år. Fra hundeførerne i Ballerup.`, 'hassan'],
    [null, `🧢 ${D()} får en lille mørkeblå kasket med et reflekterende "POLITI" foran. Den sidder perfekt mellem ørerne.`],
    [HASSAN, 'Nu er du officielt med på holdet. Sig det ikke til Krogh.', 'hassan'],
  ]);
  refreshDog(SC);
  SC?.updateHat?.(SC.dog);
  ui.toast('🧢 Kasketten kan du tage af og på under <b>Skift udseende</b> i menuen.', 7000);
}
