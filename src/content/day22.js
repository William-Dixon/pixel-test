// DAY 22 · Rigspolitiet · "Beviserne" (Act IV)
// Lotte pointed at Henrik, his alibi broke in Glostrup. Tonight the evidence must hold, so the prosecutor will sign an arrest.
// Krogh's office is open again: four pillars on "Bevisvæggen", done in any order. Henrik mustn't know.
// She plays as herself and her dog again in Rundgården, the lab and the archive (day 9's controls: Q, F, R).
//   inside   Krogh (d22_brief): the four pillars. The evidence bags from Glostrup on her desk (d22_poser):
//            his fountain pen, grey wool gloves, a hairbrush. Henrik's Christmas card on the notice board (d22_kort).
//   kaelder  BILEN · PUZZLE 1: the motor register. "C? 4? ?18" + what we know → CX 47 318, a grey Volvo V70
//            registered to Birthe Holst, dead 2020. The insurance is paid by Henrik Bach (d22_dmr → d22_bil)
//            BREVET · PUZZLE 2: handwriting – four letters from the threat note against three anonymous samples (d22_skrift)
//            PUZZLE 3: his pen. Write with it: the split nib makes twin lines on the downstrokes. Find them in the note (d22_pen)
//            PUZZLE 4: the microscope – which fibres match the wool in the note's fold? (d22_fiber → d22_brev)
//            HÅRET · PUZZLE 5: the DNA result from Retsgenetisk: mark where Torben and Rask differ (d22_dna)
//   arkiv    ORDREN · PUZZLE 6: Gitte's card index – 4471 has belonged to three people. Who had it on 19/7-2006? (d22_kort4471)
//            PUZZLE 7: the roster for July 2006: Rask on Bornholm, Bach acting chief. "e.f." = efter fuldmagt (d22_vagt → d22_ordre)
//   (after two pillars) an sms from Henrik: answer it like nothing has happened (d22_sms, d22_svar)
//   inside   PUZZLE 8: Bevisvæggen – answer the defence lawyer for each pillar (d22_vaeg) → Krogh (d22_end) → solved
// Side missions (4): Dorte's three pakkeleg packages · Ole's keys in the snow (dog) · coffee for Kasper ·
//   Gitte's chocolate under the shelf (dog – and it must NOT eat it). Three of them → Dorte's rensdyrgevir for her.
// Rules: "Who told Henrik?" is not asked tonight (day 23). The summer house is not found tonight (day 23).
// Other evenings: everything here is handled by day 18's script, except the archive.
import { ui } from '../ui.js';
import { state, flag, setFlag, currentDay, save } from '../state.js';
import { sfx } from '../audio.js';
import { applyPlayerLook, refreshPlayer } from '../art.js';
import * as d9 from './day9.js';
import * as d18 from './day18.js';
import { face, HENRIK_PHOTO } from './faces.js';

const T = 16;
const N = () => state.name || 'kriminalassistent';
const D = () => state.dog?.name || 'Hunden';
const DOG = () => `${D()} 🐾`;
const KASPER = 'Kasper', OLE = 'Ole (vagtmester)', BOSS = 'Birgitte Krogh', GITTE = 'Gitte (arkivar)', DORTE = 'Dorte (reception)', HB = 'Henrik Bach';
const solved = () => !!state.solved[22];
const f = (k) => solved() || flag(`d22_${k}`);
const sq = (k) => flag(`d22_${k}`);
const set = (k) => setFlag(`d22_${k}`);
const today = () => currentDay() === 22 && !solved();
const sayT = (...a) => ui.say(...a).then(() => true);
const px = (t) => t * T + 8;
const pick = (l) => l[Math.floor(Math.random() * l.length)];
const ini = () => (N()[0] || 'Z').toUpperCase();

const PILLARS = ['bil', 'ordre', 'brev', 'dna'];
const MAIN = ['ankomst', 'brief', 'poser', 'kort', 'kasper', 'dmr', 'bil', 'gitte', 'kort4471', 'vagt', 'ordre', 'skrift', 'pen', 'fiber', 'brev', 'dna', 'sms', 'svar', 'vaeg', 'end'];
const SIDE_FLAGS = ['pak_ask', 'p1', 'p2', 'p3', 'pak', 'key_ask', 'keygot', 'keys', 'kaffe_ask', 'kaffegot', 'kaffe', 'choko_ask', 'sm_choko', 'chokogot', 'choko', 'gevir'];
export const ALL_FLAGS = [...MAIN, ...SIDE_FLAGS].map((k) => `d22_${k}`);
const SIDE = ['pak', 'keys', 'kaffe', 'choko'];
const sideDone = () => SIDE.filter((k) => sq(k)).length;
const pillarsDone = () => PILLARS.filter((k) => f(k)).length;
// this script's own area: everything else at Rigspolitiet is day 18's on other evenings
const MINE = ['arkiv'];
const old = () => !today() && !MINE.includes(A);

export const music = null;
export function onPlace(placeId) { d18.onPlace?.(placeId); }
export const NPCS = {
  get outside() { return today() ? [] : d18.NPCS.outside; },
  gaard: [{ id: 'ole', name: OLE, x: 10, y: 12, dir: 'right' }],
  kaelder: [{ id: 'kasper', name: KASPER, x: 3, y: 5, dir: 'down' }],
  arkiv: [{ key: 'gitte', id: 'gitte', name: GITTE, x: 16, y: 9, dir: 'down' }],
  inside: [
    { id: 'dorte', name: 'Dorte (reception)', x: 4, y: 10, dir: 'down' },
    { id: 'birgitte', name: 'Vicepolitiinspektør Krogh', x: 17, y: 3, dir: 'left' },
  ],
  get skov() { return d18.NPCS.skov; },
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
const ICON = { bil: '🚗', ordre: '4471', brev: '✒️', dna: '🧬' };
export function hudText() {
  if (!today()) return d18.hudText?.() ?? null;
  const h = ui.held?.key;
  let s;
  if (!f('brief')) s = A === 'inside' ? 'Krogh venter på sit kontor (øverst til højre)' : 'Gå ind på Krogh\'s kontor';
  else if (!f('poser')) s = 'Bevisposerne fra Glostrup står på dit skrivebord';
  else if (pillarsDone() === 4 && !f('vaeg')) s = 'Alle fire søjler står. Gå op til Krogh';
  else {
    const next = [];
    if (!f('bil')) next.push(A === 'kaelder' ? 'bilen: Kaspers computer' : 'bilen (Kaspers kælder)');
    if (!f('ordre')) next.push(A === 'arkiv' ? (f('kort4471') ? 'ordren: Gittes skrivebord' : f('gitte') ? 'ordren: kartoteket' : 'ordren: tal med Gitte') : 'ordren 4471 (arkivet, Rundgården)');
    if (!f('brev')) next.push(!f('kort') ? 'brevet: find en prøve på hans håndskrift' : !f('skrift') && h !== 'julekort' ? 'brevet: tag julekortet frem [T] → Kaspers arbejdsbord' : 'brevet: Kaspers arbejdsbord');
    if (!f('dna')) next.push(A === 'kaelder' ? 'håret: Kaspers whiteboard' : 'håret (Kaspers kælder)');
    s = next[0] || 'Krogh';
  }
  const wall = f('brief') ? ` · <span class="d22-hudwall">${PILLARS.map((k) => `<i class="${f(k) ? 'on' : ''}">${ICON[k]}</i>`).join('')}</span>` : '';
  const side = f('brief') && sideDone() < 4 ? ` · sidemissioner ${sideDone()}/4` : '';
  return `<span class="tag">Dag 22</span> · Beviserne &nbsp;<span class="hud-where">➜ ${s}${wall}${side}</span>`;
}
export function areaName() { return null; }

// ================= arriving =================
export function onEnter(area, scene) {
  A = area; SC = scene;
  if (old()) { B = {}; return d18.onEnter(area, scene); }
  const duo = today() ? ['gaard', 'kaelder', 'arkiv'] : ['arkiv'];
  if (duo.includes(area)) d9.onEnter(`pg22_${area}`, scene, () => setup(area, scene));
  else B = {};
  texs(scene);
  if (area === 'inside') arriveInside(scene);
  if (area === 'kaelder' && today() && f('brief') && !f('kasper')) whenFree(scene, 700, kasperHello);
  if (area === 'arkiv' && today() && !f('gitte')) whenFree(scene, 700, async () => {
    await ui.talk([
      [null, 'Personalearkivet. Lavt til loftet, lysstofrør og en lugt af gammelt papir og kamfer. Reol efter reol med grå æsker.'],
      [null, 'Ved et skrivebord for enden sidder en kvinde med læsebriller i en kæde om halsen. Hun kigger op, som om du har afbrudt noget meget vigtigt.'],
      [GITTE, 'Du må være hende, Krogh ringede om. Kom herhen. Og lad være med at røre noget.', 'gitte'],
    ]);
  });
  if (today() && f('brief') && pillarsDone() >= 2 && !f('sms')) whenFree(scene, 2500, henrikSms);
  // three side missions done, but she left the room before the reward came: give it now
  if (today() && sideDone() >= 3 && !sq('gevir')) whenFree(scene, 1500, giveGevir);
}

function arriveInside(scene) {
  // the evidence bags on her desk
  if (today() && !f('poser')) B.bags = scene.add.image(6 * T + 14, 5 * T + 2, 'd22_bags').setDepth(10 + (5 * T + 10) / 1000);
  if (!today() || f('ankomst')) return;
  whenFree(scene, 1200, async () => {
    set('ankomst');
    await ui.talk([
      [null, 'Rigspolitiet, kl. 19. Kontorlandskabet er næsten tomt. Nogen har glemt en rød nissehue på en skærm, og fra receptionen lyder "Last Christmas" ud af en lille radio.'],
      [null, 'Dorte har et rensdyrgevir på hovedet. Hun vinker ad dig og peger op mod hjørnekontoret.'],
      [DORTE, 'Hun venter på dig. Hun har ventet siden fire. Hun har drukket syv kopper kaffe. Jeg tæller.', 'dorte'],
    ]);
    ui.toast('Krogh venter på sit kontor – øverst til højre.', 5000);
  });
}

async function kasperHello() {
  set('kasper');
  await ui.talk([
    [null, 'Kælderen. Serverne summer. Kasper sidder med benene oppe på bordet og en tom energidrik i hver hånd.'],
    [KASPER, `${N()}! Og ${D()}! Krogh sagde, at I kom. Hun sagde også "fire søjler", og så lagde hun på. Hun lyder som en, der ikke har sovet.`, 'kasper'],
    [KASPER, 'Jeg har tre ting til dig hernede. Motorregistret på min computer. Retsgenetisk har sendt svaret på håret – det hænger på whiteboardet. Og arbejdsbordet er ryddet til pennen og handskerne.', 'kasper'],
    [KASPER, 'Og nej, jeg har ikke kigget på DNA-svaret. Jeg tør ikke. Det er dit.', 'kasper'],
  ]);
  ui.toast('Kaspers computer: bilen · whiteboardet: håret · arbejdsbordet: brevet', 6000);
}

// ================= what each area holds (once the dog has a body of its own) =================
function setup(area, scene) {
  const { obj, img } = d9.duo, S = d9.duo.S;
  texs(scene);
  B = { carry: null };
  const zOnly = (ids) => { for (const it of scene.interactables) if (ids.includes(it.id)) { it.who = 'z'; S.objs.push(it); } };
  B.mouth = scene.add.image(0, 0, 'd22_keys').setDepth(40).setVisible(false);
  if (area === 'gaard') {
    zOnly(['pg_kdoor', 'pg_adoor', 'pg_tree', 'pg_face', 'pg_snow']);
    // Dorte's package between two columns (only the dog fits)
    S.gaps.add('20,13');
    B.p2 = img('d22_pak', px(20) - 1, px(13) + 5, 10 + (px(13) + 21) / 1000).setVisible(sq('pak_ask') && !sq('p2'));
    obj('d22_p2', 20, 13, 'En lille pakke', { who: 'dog', when: () => sq('pak_ask') && !sq('p2') });
    // Ole's keys, somewhere in the snow
    S.bones.push({ x: 16, y: 15, f: 'd22_keygot' });
    obj('d22_key', 16, 15, 'Noget, der dufter', { who: 'dog', when: () => S.sniff && sq('key_ask') && !sq('keygot') });
  }
  if (area === 'kaelder') {
    zOnly(['lab_pc', 'lab_mix', 'lab_reel', 'lab_board', 'lab_clock', 'lab_poster', 'lab_rack', 'lab_locker', 'lab_coffee', 'lab_tree', 'lab_sofa', 'lab_table', 'lab_boxes']);
  }
  if (area === 'arkiv') {
    zOnly(['ar_kartotek', 'ar_shelf', 'ar_desk', 'ar_lamp', 'ar_coffee', 'ar_tree', 'ar_plant']);
    // the chocolate from door 22 of Gitte's calendar, rolled in under the end of a shelf
    S.gaps.add('15,8');
    obj('d22_choko', 15, 8, 'Under reolen', { who: 'dog', when: () => sq('sm_choko') && !sq('chokogot') });
    B.choko = img('d22_choko', px(15), px(8) + 4, 10 + px(8) / 1000 + 0.004).setVisible(!sq('chokogot')).setAlpha(0.0);
  }
  S.ribbons = () => {
    const r = [];
    if (A === 'arkiv' && sq('sm_choko') && !sq('chokogot')) r.push({ col: 0xc8823a, pts: [[16, 9.2], [16.6, 9.4], [17, 9], [17, 8.6], [16.4, 8.4], [15.6, 8.4], [15, 8]] });
    return r;
  };
  S.tick = () => {
    const d = S.d; if (!d) return;
    if (B.carry) B.mouth.setTexture(`d22_${B.carry}`).setPosition(d.x + (d.dir === 'left' ? -5 : 5), d.y + 3).setDepth(d.depth + 0.001).setVisible(d.visible);
    else B.mouth.setVisible(false);
    if (B.choko && A === 'arkiv' && !sq('chokogot')) B.choko.setAlpha(S.sniff ? 0.95 : 0);
  };
}

function texs(scene) {
  const make = (key, w, h, list) => { if (scene.textures.exists(key)) return; const t = scene.textures.createCanvas(key, w, h), g = t.getContext(); for (const [x, y, ww, hh, c] of list) { g.fillStyle = c; g.fillRect(x, y, ww, hh); } t.refresh(); };
  make('d22_pak', 8, 8, [[0, 2, 8, 6, '#2f6ab0'], [0, 2, 8, 1, '#5a8ad0'], [3, 2, 2, 6, '#f2c94e'], [0, 4, 8, 1, '#f2c94e'], [2, 0, 2, 2, '#f2c94e'], [4, 0, 2, 2, '#f2c94e']]);
  make('d22_keys', 8, 5, [[0, 0, 3, 3, '#c9cdd3'], [1, 1, 1, 1, '#16171c'], [3, 1, 5, 1, '#d9c27a'], [6, 2, 1, 2, '#d9c27a'], [4, 2, 1, 1, '#d9c27a'], [2, 3, 3, 2, '#c4232b']]);
  make('d22_choko', 6, 6, [[0, 0, 6, 6, '#6a3a1e'], [1, 1, 4, 4, '#8a5030'], [2, 2, 2, 2, '#c8823a'], [0, 0, 6, 1, '#d9c27a']]);
  make('d22_kaffe', 5, 6, [[0, 1, 4, 5, '#f4f1ea'], [1, 2, 2, 1, '#6a3a1e'], [4, 2, 1, 2, '#f4f1ea'], [0, 0, 4, 1, '#c9cdd3']]);
  make('d22_bags', 16, 9, [[0, 2, 5, 7, '#e9eef4aa'], [1, 3, 3, 5, '#1d2a4a'], [0, 2, 5, 1, '#c4232b'], [5, 1, 5, 8, '#e9eef4aa'], [6, 3, 3, 4, '#8f9199'], [5, 1, 5, 1, '#c4232b'], [10, 3, 6, 6, '#e9eef4aa'], [11, 4, 4, 2, '#6a4a2e'], [11, 6, 4, 2, '#b4b4ba'], [10, 3, 6, 1, '#c4232b']]);
}

// ================= doors =================
export function gated(door) { return old() ? !!d18.gated?.(door) : false; }
export async function gate(scene, target) { return old() ? d18.gate(scene, target) : true; }

// ================= interaction =================
export async function interact(id, ctx) {
  START = ctx.startLevel;
  if (old()) return revisit(id, ctx);
  const dog = d9.duo.isDog?.() && d9.duo.S?.scene === ctx.scene;
  if (id === 'd9_zille') return d9.interact(id, ctx);
  if (await side(id, dog, ctx)) return true;
  if (dog) return dogLine(id);
  if (!today()) return revisitMine(id);
  switch (id) {
    case 'birgitte': return krogh(ctx);
    case 'desk': return desk();
    case 'board': return noticeBoard();
    case 'dorte': return dorte();
    case 'kasper': return kasper(ctx);
    case 'ole': return ole();
    case 'gitte': return gitte();
    case 'lab_pc': return labPc();
    case 'lab_board': return labBoard();
    case 'lab_table': return labTable();
    case 'ar_kartotek': return kartotek();
    case 'ar_desk': return arDesk();
    case 'ar_shelf': return sayT(null, 'Grå æsker, år efter år. "Personalesager 1970–79". "Lønsedler 1986". "Tjenestenumre – udgåede". Der står ingen ting om juli.');
    case 'ar_lamp': return sayT(null, 'En arkitektlampe med en blyant tapet fast på armen. "Rør ikke lampen" står der på en seddel. Gitte har tydeligvis sine principper.');
    case 'ar_coffee': return sayT(null, 'En kaffeautomat fra før euroen. Et skilt: "VIRKER. SPØRG IKKE HVORDAN."');
    case 'ar_tree': return sayT(null, 'Et lille plastikjuletræ pyntet med gamle politiskilte og én enkelt chokoladejulekalender, der står op ad stammen.');
    case 'ar_plant': return sayT(null, 'En gummiplante. Den har sikkert set flere chefer komme og gå end nogen anden i huset.');
    case 'pg_adoor': return sayT(null, 'Kælderdøren til personalearkivet. Lampen over den lyser varmt gult. "Adgang kun efter aftale." Krogh har aftalt det.');
    case 'pg_kdoor': return sayT(null, 'Kaspers kælderdør. "Kasper. Bank ikke. Kom bare ind."');
    case 'pg_tree': return sayT(null, 'Juletræet i Rundgården. Oles kravlenisser hænger der stadig, hvor de skal.');
    case 'pg_face': return sayT(null, 'Kontorvinduerne over søjlerne. Der er lys hos Krogh på anden sal. I aften behøver du ikke kigge væk.');
    case 'pg_snow': return sayT(null, 'En snebunke. Ole har skovlet hele gården i dag. "Det er julefred," sagde han. "Det er ikke frivilligt."');
    case 'xmastree': return sayT(null, 'Afdelingens juletræ. Pynten er gamle politiskilte og én enkelt nisse i håndjern.');
    case 'coffee': return coffee();
    case 'window': return sayT(null, 'Sneen falder over Polititorvet. Et sted derude, ved en fjord, sidder en mand og ser isen lægge sig.');
    case 'cabinet': return sayT(null, 'Arkivskabe fulde af gamle sager. I aften er den eneste, der betyder noget, den på Kroghs bord.');
    case 'lab_mix': return sayT(null, 'Lydbordet. Optagelsen af Lotte ligger stadig øverst på skærmen. Kasper har omdøbt filen til "LOTTE LEVER".');
    case 'lab_reel': return sayT(null, 'Båndoptageren. Majas bånd ligger i en bevispose ved siden af. "Stol ikke på Rask." Hun tog fejl, men hun var så tæt på.');
    case 'lab_clock': return sayT(null, 'Uret over døren går stadig fire minutter for sent. Kælder-tid.');
    case 'lab_poster': return sayT(null, '"LYD ER ET BEVIS · Teknisk Efterforskning". Under det har Kasper skrevet: "DNA OGSÅ (sagde Krogh)".');
    case 'lab_rack': return sayT(null, 'Serverne summer roligt. Ingen mus. Ingen hikke.');
    case 'lab_gap': return sayT(null, 'Sprækken bag serverne. Tom. Musen er flyttet ud i Rundgården hos Ole.');
    case 'lab_locker': return sayT(null, 'Bevisskabene. Øverste hylde, ny etiket: "BACH, H. · GLOSTRUP · 21/12".');
    case 'lab_coffee': return sayT(null, sq('kaffe') ? 'Kaspers kaffemaskine er stadig død. Men kaffen fra automaten står dampende på bordet.' : 'Kaspers kaffemaskine. Den blinker rødt: "AFKALK". Det har den gjort siden 2023.');
    case 'lab_tree': return sayT(null, 'Det lille juletræ med USB-lyskæden. En af pærerne er blevet udskiftet med en lille, grøn LED. "Til Lotte," siger Kasper.');
    case 'lab_sofa': return sayT(null, 'Sofaen. Kaspers sovepose ligger rullet sammen på puden.');
    case 'lab_boxes': return labBoxes();
  }
  return false;
}

// other evenings in the archive (and the people from tonight)
async function revisitMine(id) {
  switch (id) {
    case 'gitte': return sayT(GITTE, pick(['Kortet med 4471 ligger i min skuffe nu. Låst. Jeg har aldrig låst noget før.', 'Fyrre år i det her arkiv. Det er første gang, nogen har brugt det til noget, der betød noget.', `Kom ned igen, når du har brug for et navn. Og tag ${D()} med. Jeg har gemt en kiks.`]), 'gitte');
    case 'ar_kartotek': return sayT(null, 'Kartoteket. Skuffen "4400–4499" har fået en lille rød prik. Gitte har sat den.');
    case 'ar_desk': return sayT(null, 'Gittes skrivebord. Ferielisten fra juli 2006 ligger i en plasticlomme med en gul seddel: "BEVIS · RØR IKKE".');
    case 'ar_shelf': return sayT(null, 'Grå æsker, år efter år.');
    case 'ar_lamp': return sayT(null, 'Arkitektlampen. "Rør ikke lampen."');
    case 'ar_coffee': return sayT(null, '"VIRKER. SPØRG IKKE HVORDAN."');
    case 'ar_tree': return sayT(null, 'Det lille plastikjuletræ med Gittes chokoladekalender.');
    case 'ar_plant': return sayT(null, 'Gummiplanten. Den holder.');
  }
  return false;
}

// other evenings: day 18 runs Rigspolitiet, with fresher lines from the people who were here tonight
async function revisit(id, ctx) {
  if (solved() && id === 'kasper') return sayT(KASPER, pick(['CX 47 318. Jeg har skrevet den på indersiden af min hånd. Bare for en sikkerheds skyld.', 'Fire søjler. Krogh har printet dem ud og hængt dem op over sin dør. Det har hun aldrig gjort med noget.', `Hvis ${D()} nogensinde vil skifte job, har jeg en server, der savner en musejæger.`]), 'kasper');
  return d18.interact(id, ctx);
}

async function dogLine(id) {
  const L = {
    kasper: 'Han lugter af energidrik og nervøsitet. Og af den mus. Han har klappet den.',
    ole: 'Pebernødder, gran og koldt jern. Han har tabt noget. Han lugter som en, der har tabt noget.',
    gitte: 'Papir. Støv. Kamfer. Og chokolade! Hvor er chokoladen?',
    lab_table: 'Uld. Gråt uld. Den lugt har jeg mødt i kælderen, ved laden og i hans hus. Jeg knurrer.',
    lab_board: 'Papir med streger på. Det lugter af printer. Kedeligt.',
    ar_kartotek: 'Tusinder af små kort. Hvert eneste lugter af en anden hånd.',
    pg_tree: 'Træet er stadig kæmpe stort. Og stadig inde i en cirkel.',
    ar_tree: 'Chokolade! … Nej. Ikke til hunde. Det ved jeg godt. Jeg kigger bare.',
  };
  return sayT(DOG(), L[id] || 'Interessant. Men der er vigtigere ting at snuse til i aften.');
}

// ================= Krogh: the four pillars, and the end =================
async function krogh(ctx) {
  if (!f('brief')) return brief();
  if (pillarsDone() === 4 && !f('vaeg')) return wall(ctx);
  if (f('vaeg')) return finish(ctx);
  const left = PILLARS.filter((k) => !f(k)).map((k) => ({ bil: 'bilen', ordre: 'ordren', brev: 'brevet', dna: 'håret' })[k]);
  return sayT(BOSS, pick([
    `${pillarsDone()} af fire. Mangler: ${left.join(', ')}. Jeg går ingen steder.`,
    'Han har ringet igen. Femte gang. Jeg har lagt telefonen i skuffen.',
    `Bilen i kælderen, ordren i arkivet, brevet og håret hos Kasper. ${D()} kan blive her hos mig, hvis den vil.`,
  ]), 'birgitte');
}

async function brief() {
  await ui.talk([
    [null, 'Kroghs kontor. Sagsmapper i stakke på gulvet, en kold kaffe, og på væggen bag hende en tom whiteboard med fire felter, tegnet med lineal.'],
    [BOSS, `${N()}. Sæt dig. Nej – bliv stående. Vi har ikke tid.`, 'birgitte'],
    [BOSS, 'Lotte har peget på ham. Alibiet er et tænd/sluk-ur. Det skjulte nummer er hans. Det er meget. Men det er ikke nok til en anklager, der skal stå over for en forsvarer, der har læst alt.', 'birgitte'],
    [BOSS, 'Fire ting skal stå fast, før hun skriver under på en anholdelse. Fire søjler.', 'birgitte'],
    [null, 'Hun skriver med tusch i felterne: <b>BILEN · ORDREN · BREVET · HÅRET</b>.'],
    [BOSS, 'Bilen: den grå Volvo, "C? 4? ?18". Hvis den er hans, hvorfor fandt Kasper den ikke? Ordren fra 2006: 4471. Hvem er 4471? Brevet: truslen i Majas natbord. Er det hans hånd, hans pen, hans handsker? Og håret i folden: Retsgenetisk har svaret.', 'birgitte'],
    [N(), 'Og Henrik?'],
    [BOSS, 'Henrik tror, at du er kørt fast i Jylland. Han har ringet til mig fire gange. Jeg har ikke taget den. Det må han ikke ane noget om.', 'birgitte'],
    [BOSS, 'Bevisposerne fra Glostrup står på dit skrivebord. Kasper er i kælderen. Gitte i personalearkivet – den anden kælderdør i Rundgården. Gå.', 'birgitte'],
  ]);
  set('brief'); sfx('clue');
  ui.toast('Bevisvæggen: 🚗 bilen · 4471 ordren · ✒️ brevet · 🧬 håret – i den rækkefølge, du vil. Start med bevisposerne på dit skrivebord.', 7500);
  return true;
}

async function desk() {
  if (!f('brief')) return sayT(null, 'Dit skrivebord. Tre plastikposer med røde forseglinger står i en lige række. Krogh vil tale med dig først.');
  if (f('poser')) return sayT(null, 'Dit skrivebord. Kaktussen holder vagt over en tom plads, hvor bevisposerne stod.');
  await ui.talk([
    [null, 'Tre bevisposer med røde forseglinger. "BACH, H. · FASANVÆNGET 9 · 21/12 · HASSAN".'],
    [null, 'En sort fyldepen i et slidt etui. Et par grå, strikkede uldhandsker. En hårbørste med grå hår i.'],
    [N(), 'Pennen og handskerne til Kasper. Hårbørsten blev kørt til Retsgenetisk i nat. Svaret er der.'],
  ]);
  set('poser'); sfx('paper'); B.bags?.destroy();
  ui.toast('Bevisposerne er hængt på tavlen [T]. Kasper har brug for en prøve på Henriks håndskrift – kig dig omkring.', 6000);
  return true;
}

async function noticeBoard() {
  if (!f('brief') || f('kort')) return sayT(null, f('kort') ? 'Opslagstavlen. En tom tegnestift, hvor Henriks julekort hang.' : 'Opslagstavlen: "Julefrokost 12/12 – tilmelding hos Dorte." Og et par julekort fra pensionerede kolleger.');
  await ui.talk([
    [null, 'Opslagstavlen ved kaffeautomaten. En seddel om julefrokosten, en vagtplan – og en række julekort fra folk, der er gået på pension.'],
    [null, 'Ét af dem er skrevet med fyldepen i en pæn, gammeldags skråskrift. <i>"Kære alle på 3. sal …"</i> Underskrevet: <b>Henrik</b>.'],
    [N(), 'Han skriver julekort til afdelingen. Selvfølgelig gør han det.'],
  ]);
  set('kort'); sfx('paper');
  ui.toast('Henriks julekort er på tavlen [T]. Tag det frem, og vis det til Kasper ved arbejdsbordet.', 6000);
  return true;
}

async function coffee() {
  if (sq('kaffe_ask') && !sq('kaffegot') && !sq('kaffe')) {
    set('kaffegot'); sfx('pour');
    return sayT(null, 'Automaten brummer, hoster og spytter en kop sort kaffe ud. Den dufter faktisk af kaffe. Du tager den med til Kasper.');
  }
  return sayT(null, 'Kaffeautomaten brummer truende. I aften brummer den lidt mindre.');
}

async function dorte() {
  if (!f('brief')) return sayT(DORTE, 'Hun venter. Hjørnekontoret. Gå nu, før hun kommer ud efter dig.', 'dorte');
  if (!sq('pak_ask')) {
    await ui.talk([
      [DORTE, 'Psst. Før du forsvinder ned i kælderen igen.', 'dorte'],
      [DORTE, 'Pakkelegen fra julefrokosten. Tre pakker blev aldrig fundet, fordi færdselsafdelingen gemte dem, mens vi andre sang. Én er herinde. Én er i Rundgården. Og én er hos Kasper.', 'dorte'],
      [DORTE, 'Den, der finder alle tre, får … noget. Fra mig. Det er en tradition. Jeg har lige fundet på den.', 'dorte'],
    ]);
    set('pak_ask'); B.p2?.setVisible(!sq('p2'));
    ui.toast(`Sidemission: Find Dortes tre pakker (her, Rundgården – måske kun for ${D()} – og Kaspers kælder).`, 6500);
    return true;
  }
  const got = ['p1', 'p2', 'p3'].filter((k) => sq(k)).length;
  if (!sq('pak') && got === 3) {
    set('pak'); sfx('clue');
    await ui.talk([
      [null, `Du lægger tre små pakker på Dortes disk. Den ene er lidt våd i hjørnet (${D()}).`],
      [DORTE, 'Alle tre! Så er julefrokosten officielt slut. … Det er en hulahopring, en æggedeler og en dvd med "Olsen-banden ser rødt". Bare så du ved det.', 'dorte'],
    ]);
    sideToast('Dortes pakkeleg er slut.');
    return true;
  }
  if (sq('pak')) return sayT(DORTE, pick(['Æggedeleren er min nu. Den har jeg altid ønsket mig.', 'Krogh smilede lige. Jeg har ikke set hende smile siden 2019.', 'Hvis du skal noget i aften, så sig til. Jeg er her til ti. Mindst.']), 'dorte');
  return sayT(DORTE, got ? `${got} af 3. Færdselsafdelingen er bedre til at gemme end til at finde. Det siger alt.` : 'Én pakke er herinde. Kig, hvor man lægger pakker. Juletræet, for eksempel. Hint, hint.', 'dorte');
}

async function labBoxes() {
  if (sq('pak_ask') && !sq('p3')) {
    set('p3'); sfx('paper');
    await ui.say(null, `I kassen "JULEPYNT – IKKE BESLAG" ligger en blå pakke med guldbånd. Mærkesedlen: "PAKKELEG". <b>Pakke ${['p1', 'p2', 'p3'].filter((k) => sq(k)).length} af 3.</b>`);
    return true;
  }
  return sayT(null, 'Kasser med "BESLAG 2026" og "JULEPYNT – IKKE BESLAG".');
}

// ================= Kasper =================
async function kasper(ctx) {
  if (!f('brief')) return sayT(KASPER, 'Krogh vil se dig først. Hun sagde det med et tonefald, der gjorde mig bange på dine vegne.', 'kasper');
  if (!f('kasper')) return kasperHello().then(() => true);
  if (ui.held && await useEvidence(ui.held.key, 'kasper', ctx)) return true;
  if (!f('bil')) return sayT(KASPER, 'Motorregistret er åbent på min computer. "C? 4? ?18". Skriv det, du ved – og kun det.', 'kasper');
  if (!f('dna')) return sayT(KASPER, 'DNA-svaret hænger på whiteboardet. Jeg har lagt et viskestykke over det. Det er dit.', 'kasper');
  if (!f('brev')) return sayT(KASPER, f('kort') ? 'Julekortet! Tag det frem, og læg det på arbejdsbordet ved siden af trusselsbrevet.' : 'Jeg har brug for noget, han selv har skrevet. Med hånden. Et brev, et kort … noget.', 'kasper');
  return sayT(KASPER, pick(['Tre søjler fra min kælder. Jeg kommer til at fortælle det til mine børnebørn. Hvis jeg får nogen.', 'Gå op til Krogh, når du er klar. Jeg bliver hernede. Det er mere sikkert.', `${D()} har sovet i min sovepose. Det er fint. Det er bedre end fint.`]), 'kasper');
}

export async function useEvidence(key, target, ctx) {
  if (old()) return d18.useEvidence?.(key, target, ctx) ?? false;
  if (!today()) return false;
  if (A === 'kaelder' && ['lab_table', 'kasper'].includes(target) && key === 'julekort') {
    if (f('skrift')) return sayT(KASPER, 'Kortet har gjort sit. Det ligger i en plasticlomme nu. Med fire røde ringe.', 'kasper');
    ui.hold(null);
    return handwriting();
  }
  if (A === 'arkiv' && target === 'gitte' && key === 'carbon') return sayT(GITTE, '"e.f." og 4471. Ja. Det er derfor, Krogh har sendt dig. Kom, kartoteket.', 'gitte');
  return false;
}

// ================= PUZZLE 1 · the motor register =================
const CARS = (() => {
  const L = [
    ['CA41518', 'Volvo', 'V70', 'stationcar', 'grå', 2003, { status: 'Afmeldt 12.08.2021 · ophugget hos Autogenbrug Køge' }],
    ['CX47318', 'Volvo', 'V70', 'stationcar', 'grå', 2004, { owner: 'Birthe Holst', cpr: '120351-xxxx', addr: 'Fasanvænget 9, 2600 Glostrup', status: 'Indregistreret', right: true }],
    ['CE46918', 'Volvo', 'V70', 'stationcar', 'grå', 2006, { owner: 'LeasePlan Danmark A/S', addr: 'Lejet ud til: Aarhus Vand', status: 'Indregistreret · flådetracker: man 30/11 kl. 23:54 holdt bilen i Aarhus C' }],
    ['CB44218', 'Volvo', 'V70', 'stationcar', 'sølv', 2005, { owner: 'Karin Mørk', addr: 'Odense' }],
    ['CD49718', 'Volvo', 'S60', 'sedan', 'grå', 2008, { owner: 'Per Ladefoged', addr: 'Hillerød' }],
    ['CH40118', 'Volvo', 'XC90', 'SUV', 'grå', 2011, { owner: 'Lone Brask', addr: 'Holte' }],
    ['CK43818', 'Saab', '9-5', 'stationcar', 'grå', 2004, { owner: 'Jens Moos', addr: 'Ringsted' }],
    ['CL48018', 'Toyota', 'Corolla', 'stationcar', 'grå', 2007, { owner: 'Anja Dyhr', addr: 'Køge' }],
    ['CF42618', 'Volvo', 'V70', 'stationcar', 'sort', 2002, { owner: 'Mads Krogh (ingen familie)', addr: 'Vejle' }],
    ['CM45418', 'Volvo', 'V50', 'stationcar', 'grå', 2009, { owner: 'Signe Holt', addr: 'Roskilde' }],
  ];
  const makes = [['Toyota', 'Yaris', 'hatchback'], ['VW', 'Golf', 'hatchback'], ['VW', 'Passat', 'stationcar'], ['Skoda', 'Octavia', 'stationcar'], ['Ford', 'Focus', 'hatchback'], ['Peugeot', '308', 'hatchback'], ['Opel', 'Astra', 'stationcar'], ['Citroën', 'C3', 'hatchback'], ['Saab', '9-3', 'sedan'], ['Mazda', '6', 'sedan'], ['Kia', 'Ceed', 'stationcar'], ['Renault', 'Clio', 'hatchback']];
  const cols = ['grå', 'sølv', 'sort', 'hvid', 'blå', 'rød'];
  const names = ['Lise Thorup', 'Ahmad Rahimi', 'Bo Fenger', 'Mette Lund', 'Søren Bak', 'Pia Westh', 'Ole Riis', 'Nanna Kjær', 'Tobias Holm', 'Hanne Due', 'Rasmus Elm', 'Yvonne Sø', 'Kim Lassen', 'Camilla Krag', 'Erik Brun', 'Line Mose', 'Jonas Fisker', 'Ida Wulff', 'Malik Aziz', 'Tove Hald', 'Frej Nyborg', 'Birgit Sand', 'Anders Lyng', 'Maria Sten', 'Henning Juul', 'Rikke Dahl', 'Asger Vind'];
  const L2 = 'ABDEFGHJKLMNOPRSTUVXYZ';
  for (let i = 0; i < 27; i++) {
    const [mk, md, body] = makes[(i * 5) % makes.length];
    const plate = `C${L2[(i * 7 + 3) % L2.length]}4${(i * 3) % 10}${(i * 7 + 1) % 10}18`;
    if (L.some((c) => c[0] === plate)) continue;
    L.push([plate, mk, md, body, cols[(i * 5 + 1) % cols.length], 1999 + ((i * 7) % 24), { owner: names[i], addr: ['Ballerup', 'Næstved', 'Slagelse', 'Aalborg', 'Herning', 'Svendborg', 'Esbjerg', 'Holbæk', 'Nykøbing F'][i % 9] }]);
  }
  return L.map(([plate, make, model, body, col, year, x]) => ({ plate, make, model, body, col, year, ...x }));
})();
const fmtPlate = (p) => `${p.slice(0, 2)} ${p.slice(2, 4)} ${p.slice(4)}`;

function dmr() {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>DMR · Køretøjsopslag</h2>
      <div class="sub">Det Centrale Motorregister (politiadgang). Fra Nørrebro St. ved du: <b>C? 4? ?18</b> – en grå Volvo stationcar med høje, lodrette baglygter. Skriv det, du ved. Lad resten stå tomt.</div>
      <div class="d22-dmr">
        <div class="d22-q">
          <div class="d22-plate"><span class="d22-dk">DK</span>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<input maxlength="1" data-p="${i}" class="${i === 2 || i === 4 ? 'gap' : ''}">`).join('')}</div>
          <label>Mærke <select class="mk"><option value="">alle</option>${[...new Set(CARS.map((c) => c.make))].sort().map((x) => `<option>${x}</option>`).join('')}</select></label>
          <label>Karrosseri <select class="bd"><option value="">alle</option>${['stationcar', 'sedan', 'hatchback', 'SUV'].map((x) => `<option>${x}</option>`).join('')}</select></label>
          <label>Farve <select class="cl"><option value="">alle</option>${['grå', 'sølv', 'sort', 'hvid', 'blå', 'rød'].map((x) => `<option>${x}</option>`).join('')}</select></label>
          <button class="btn small go">Søg</button>
        </div>
        <div class="d22-res"><p class="d22-hint">Ingen søgning endnu.</p></div>
        <div class="d22-detail"></div>
      </div>
      <div class="cf-feedback d22-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button></div>`, 'd22-modal d22-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    const ins = [...box.querySelectorAll('[data-p]')];
    ins.forEach((inp, i) => {
      inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Backspace' && !inp.value && i > 0) ins[i - 1].focus(); if (e.key === 'Enter') search(); });
      inp.addEventListener('input', () => { inp.value = inp.value.toUpperCase().replace(/[^A-Z0-9?]/g, ''); if (inp.value && i < 6) ins[i + 1].focus(); });
    });
    box.addEventListener('keydown', (e) => e.stopPropagation());
    let tries = 0;
    const search = () => {
      sfx('tick');
      const pat = ins.map((x) => (x.value && x.value !== '?' ? x.value : '.')).join('');
      const known = pat.replace(/\./g, '').length;
      $('.d22-detail').innerHTML = '';
      if (known < 3) { $('.d22-res').innerHTML = '<p class="d22-hint">⚠ Over 10.000 køretøjer. Skriv flere af de tegn, du kender.</p>'; return; }
      const re = new RegExp(`^${pat}$`);
      let hits = CARS.filter((c) => re.test(c.plate));
      const wrongKnown = !re.test('CX47318');
      if (wrongKnown) hits = [];
      const mk = $('.mk').value, bd = $('.bd').value, cl = $('.cl').value;
      if (mk) hits = hits.filter((c) => c.make === mk);
      if (bd) hits = hits.filter((c) => c.body === bd);
      if (cl) hits = hits.filter((c) => c.col === cl);
      if (!hits.length) { $('.d22-res').innerHTML = `<p class="d22-hint">0 køretøjer. ${wrongKnown ? 'Tjek tegnene: fra kameraet ved du "C? 4? ?18".' : 'Måske er en af dine filtre for stram?'}</p>`; return; }
      const show = hits.slice(0, 12);
      $('.d22-res').innerHTML = `<div class="d22-count">${hits.length} køretøj${hits.length === 1 ? '' : 'er'}${hits.length > 12 ? ' · viser de første 12 – brug filtrene' : ''}</div>
        <table><tr><th>Plade</th><th>Mærke</th><th>Model</th><th>Karrosseri</th><th>Farve</th><th>År</th></tr>${show.map((c) => `<tr data-c="${c.plate}"><td><b>${fmtPlate(c.plate)}</b></td><td>${c.make}</td><td>${c.model}</td><td>${c.body}</td><td>${c.col}</td><td>${c.year}</td></tr>`).join('')}</table>`;
      box.querySelectorAll('[data-c]').forEach((r) => r.onclick = () => detail(CARS.find((c) => c.plate === r.dataset.c)));
      if (hits.length <= 3 && hits.length > 1) $('.d22-fb').innerHTML = 'Kasper: "Tre grå Volvo V70\'ere. Klik på dem én ad gangen. Hvilken kan have holdt under banen på Nørrebro kl. 23:54?"';
    };
    const detail = (c) => {
      sfx('click');
      const pr = c.make === 'Volvo' && c.model === 'V70' && c.col === 'grå';
      $('.d22-detail').innerHTML = `<div class="d22-card"><div class="d22-cardh">${fmtPlate(c.plate)} · ${c.make} ${c.model} · ${c.body} · ${c.col} · ${c.year}</div>
        ${c.owner ? `<p><span>Ejer:</span> ${c.owner}${c.cpr ? ` · CPR ${c.cpr}` : ''}</p>` : ''}${c.addr ? `<p><span>Adresse:</span> ${c.addr}</p>` : ''}
        <p><span>Status:</span> ${c.status || 'Indregistreret'}</p>
        ${pr ? '<button class="btn small pickc">Det er den bil</button>' : ''}</div>`;
      const b = $('.pickc');
      if (b) b.onclick = () => choose(c);
    };
    const choose = (c) => {
      if (!c.right) {
        tries++; sfx('wrong');
        $('.d22-fb').innerHTML = c.status?.startsWith('Afmeldt') ? '❌ Den bil blev hugget op i 2021. Den kørte ikke på Nørrebro i år.' : '❌ Flådetrackeren siger, at den holdt i Aarhus kl. 23:54. Den kan ikke have været under banen på Nørrebro.';
        return;
      }
      sfx('solved');
      $('.d22-detail').innerHTML = `<div class="d22-card ok"><div class="d22-cardh">CX 47 318 · Volvo V70 · grå · 2004</div>
        <p><span>Ejer:</span> Birthe Holst · CPR 120351-xxxx</p><p><span>Adresse:</span> Fasanvænget 9, 2600 Glostrup</p>
        <p><span>CPR-registret:</span> <b>Død 03.04.2020.</b> Gift 1978 med <b>Henrik Bach</b> (f. 1955). Ejerskifte aldrig anmeldt.</p>
        <p><span>Forsikring (Tryg):</span> betales hver måned fra en konto, der tilhører <b>Henrik Bach</b>.</p></div>`;
      $('.d22-fb').innerHTML = '<b>Bilen er fundet.</b> C? 4? ?18 = CX 47 318.';
      const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
    };
    $('.go').onclick = search;
    const key = (e) => { if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = (ok) => { window.removeEventListener('keydown', key, true); m.close(); resolve(ok); };
    $('.close').onclick = () => end(false);
    setTimeout(() => ins[0].focus(), 50);
  });
}
async function labPc() {
  if (!f('brief')) return sayT(null, 'Kaspers tre skærme. Pause-skærmen: en kat i en rumdragt.');
  if (f('bil')) return sayT(null, 'Motorregistret står stadig åbent: CX 47 318 · Birthe Holst · død 2020. Kasper har sat en gul post-it på skærmen: "UNDSKYLD (dag 8)".');
  if (!await dmr()) return true;
  set('dmr'); set('bil');
  await ui.talk([
    [KASPER, 'Birthe Holst. … Hans kone. Hun døde i 2020, og han har bare aldrig meldt ejerskiftet. Bilen kører stadig i en død kvindes navn.', 'kasper'],
    [KASPER, 'Det er derfor, jeg ikke fandt den på dag 8. Jeg søgte på mændene i Majas liv. Ikke på deres koner. Undskyld.', 'kasper'],
    [N(), 'Han betaler forsikringen hver måned. Han har nøglen. Den mangler på hans nøglebræt i Glostrup. Og garagen er tom.'],
    [KASPER, 'Søjle ét. Bilen.', 'kasper'],
  ]);
  pillarToast('🚗 Bilen står: CX 47 318 er registreret på Birthe Holst – Henriks afdøde kone.');
  return true;
}

// ================= PUZZLE 2 · the handwriting =================
// four letters from the threat note; each row offers three anonymous samples (shuffled). The one that matches is from the card.
const INK = '#1d2a4a';
const G = {
  S_loop: '<path d="M40 16c-2-6-10-5-9 0c1 4 7 3 6-1M38 13C24 6 14 18 24 26C36 34 40 44 28 50C20 54 14 50 14 46"/>',
  S_block: '<path d="M42 12H18V30H40V50H16"/>',
  S_plain: '<path d="M40 14C28 6 16 14 22 24C30 34 42 40 30 50C22 56 14 50 14 46"/>',
  k_loop: '<path d="M22 8L18 50M20 34C34 18 46 30 28 36C24 37 21 36 20 34M27 36L40 50"/>',
  k_block: '<path d="M20 10V50M42 10L20 32L42 50"/>',
  k_open: '<path d="M22 8V50M40 22L23 36L42 50"/>',
  i_tick: '<path d="M30 28V50"/><path d="M27 20L35 13"/>',
  i_dot: '<path d="M30 28V50"/><circle cx="30" cy="18" r="2.8" fill="#1d2a4a" stroke="none"/>',
  i_ring: '<path d="M30 28V50"/><circle cx="30" cy="17" r="4.5"/>',
};
const slant = (sk, w = 'døde') => `<text x="30" y="40" text-anchor="middle" font-size="26" font-family="Georgia, serif" font-style="italic" fill="${INK}" stroke="none" transform="skewX(${sk}) translate(${-sk * 0.6} 0)">${w}</text>`;
const ROWS = [
  { name: 'Det store S', from: '"<u>S</u>top afsnit 48"', note: G.S_loop, opts: [['card', G.S_loop], ['torben', G.S_block], ['rask', G.S_plain]], why: { torben: 'Blokbogstaver med lige streger. Notens S er rundt og starter med en lille løkke.', rask: 'Rundt, ja – men uden løkken øverst. Se på starten af stregen.' } },
  { name: 'Lille k', from: '"vær <u>k</u>log"', note: G.k_loop, opts: [['card', G.k_loop], ['torben', G.k_block], ['rask', G.k_open]], why: { torben: 'Et blok-K. I noten er k skrevet i ét stræk med en lukket løkke.', rask: 'To løse streger. Notens k har en lukket løkke.' } },
  { name: 'Hældning', from: '"de <u>døde</u> hvile"', note: slant(-22), opts: [['card', slant(-22)], ['torben', slant(0)], ['rask', slant(14)]], why: { torben: 'Den står helt lodret. Noten læner sig fremad.', rask: 'Den læner sig bagud. Noten læner sig fremad.' } },
  { name: 'Prikken over i', from: '"S<u>i</u>dste advarsel"', note: G.i_tick, opts: [['card', G.i_tick], ['torben', G.i_dot], ['rask', G.i_ring]], why: { torben: 'En rund prik. I noten er "prikken" en lille skrå streg.', rask: 'En lille cirkel. I noten er "prikken" en lille skrå streg.' } },
];
const glyph = (body, cls = '') => `<svg class="d22-glyph ${cls}" viewBox="0 0 60 60"><rect width="60" height="60" fill="#f6f2e6"/><g fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;

function handwriting() {
  return new Promise((resolve) => {
    const order = ROWS.map(() => [0, 1, 2].sort(() => Math.random() - 0.5));
    const done = new Set();
    const m = ui.modal(`<h2>Skriftsammenligning</h2>
      <div class="sub">Til venstre: fire steder fra trusselsbrevet, under lup. Til højre: tre anonyme prøver – julekortet, Torbens skrift (dag 12) og en side skrevet af Poul Rask. Kasper har blandet dem. Klik på den prøve, der er skrevet med samme hånd.</div>
      <div class="d22-hw">${ROWS.map((r, i) => `<div class="d22-hwrow" data-r="${i}"><div class="d22-hwn"><b>${r.name}</b><small>${r.from}</small>${glyph(r.note, 'note')}</div><div class="d22-hwo">${order[i].map((k, j) => `<button class="d22-hwb" data-r="${i}" data-o="${k}"><i>${'ABC'[j]}</i>${glyph(r.opts[k][1])}</button>`).join('')}</div></div>`).join('')}</div>
      <div class="cf-feedback d22-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button></div>`, 'd22-modal d22-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    box.querySelectorAll('.d22-hwb').forEach((b) => b.onclick = () => {
      const r = +b.dataset.r, o = +b.dataset.o, [who] = ROWS[r].opts[o];
      if (done.has(r)) return;
      if (who === 'card') {
        done.add(r); sfx('tick'); b.classList.add('ok');
        box.querySelectorAll(`.d22-hwb[data-r="${r}"]`).forEach((x) => { if (x !== b) x.classList.add('dim'); });
        $('.d22-fb').innerHTML = `✓ ${ROWS[r].name}: samme hånd.`;
        if (done.size === ROWS.length) {
          sfx('solved');
          $('.d22-fb').innerHTML = '<b>Fire af fire.</b> Kasper vender de fire prøver, der passede. På bagsiden af dem alle: <b>"Henriks julekort, dec. 2025".</b>';
          const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
        }
      } else { sfx('wrong'); b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 600); $('.d22-fb').innerHTML = `❌ ${ROWS[r].why[who]}`; }
    });
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = (ok) => { window.removeEventListener('keydown', key, true); m.close(); resolve(ok ? afterHand() : true); };
    $('.close').onclick = () => end(false);
  });
}
async function afterHand() {
  set('skrift');
  await ui.talk([
    [KASPER, 'S-løkken. Det lukkede k. Hældningen. Den lille skrå streg i stedet for en prik. Det er samme hånd. Det er ikke engang tæt på at være en anden.', 'kasper'],
    [KASPER, 'Men en forsvarer siger: "Gammeldags skråskrift? Det lærte alle i 1960\'erne." Så vi skal have pennen med. Tag den op af posen.', 'kasper'],
  ]);
  ui.toast('Arbejdsbordet: Henriks fyldepen.', 4000);
  return true;
}

// ================= PUZZLE 3 · his pen: the split nib =================
// eight downstrokes from the threat note under the loupe: [letter, word, twin?]
const SPOTS = [
  ['L', '"Lad"', true], ['d', '"de"', false], ['ø', '"døde"', false], ['h', '"hvile"', true],
  ['S', '"Stop"', false], ['t', '"Stop"', true], ['f', '"afsnit"', false], ['k', '"kommer"', false],
];
const STROKE = { L: 'M24 10L20 52H42', d: 'M40 8L36 52M36 40C30 28 16 34 20 46C24 54 34 50 36 44', ø: 'M30 26C16 26 16 52 30 52C44 52 44 26 30 26M18 56L42 22', h: 'M22 8L18 52M19 36C26 26 38 28 36 40L34 52', S: 'M40 14C28 6 16 14 22 24C30 34 42 40 30 50C22 56 14 50 14 46', t: 'M30 8L26 52M16 22H40', f: 'M38 10C30 4 26 12 26 18L22 56M14 28H36', k: 'M22 8L18 52M20 34C34 18 46 30 28 36L40 50' };
const loupe = ([c, , twin]) => `<svg viewBox="0 0 60 60" class="d22-loupe"><rect width="60" height="60" fill="#f6f2e6"/><g fill="none" stroke="${INK}" stroke-linecap="round" stroke-linejoin="round">${twin
  ? `<path d="${STROKE[c]}" stroke-width="5"/><path d="${STROKE[c]}" stroke="#f6f2e6" stroke-width="1.4"/>`
  : `<path d="${STROKE[c]}" stroke-width="3.6"/>`}</g></svg>`;
function penTest() {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>Fyldepennen</h2>
      <div class="sub">Henriks sorte fyldepen fra skuffen i Glostrup. Skriv lidt på testpapiret (træk med musen eller fingeren) – kig på stregerne, når du trækker <b>nedad</b>.</div>
      <div class="d22-pen">
        <div><canvas class="d22-test" width="300" height="180"></canvas><div class="d22-small">Testpapir</div></div>
        <div class="d22-penr"><p class="d22-penmsg d22-hint">Skriv noget …</p></div>
      </div>
      <div class="d22-note hidden"><div class="d22-small">Trusselsbrevet under lup: otte nedstreger. Find de <b>tre</b>, hvor spidsen har sat en dobbeltstreg.</div>
        <div class="d22-loupes">${SPOTS.map((sp, i) => `<button class="d22-spot" data-s="${i}">${loupe(sp)}<span>${sp[0]} i ${sp[1]}</span></button>`).join('')}</div></div>
      <div class="cf-feedback d22-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button></div>`, 'd22-modal');
    const box = m.box, $ = (q) => box.querySelector(q);
    const cv = $('.d22-test'), g = cv.getContext('2d');
    g.fillStyle = '#f6f2e6'; g.fillRect(0, 0, 300, 180);
    g.strokeStyle = '#d3c9ad'; for (let y = 40; y < 180; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(300, y); g.stroke(); }
    let down = false, last = null, ink = 0, downStroke = 0;
    const pos = (e) => { const r = cv.getBoundingClientRect(), t = e.touches?.[0] || e; return [(t.clientX - r.left) * 300 / r.width, (t.clientY - r.top) * 180 / r.height]; };
    const line = (a, b, off) => { g.beginPath(); g.moveTo(a[0] + off, a[1]); g.lineTo(b[0] + off, b[1]); g.stroke(); };
    const draw = (e) => {
      if (!down) return; e.preventDefault();
      const p = pos(e); if (!last) { last = p; return; }
      const dy = p[1] - last[1], dx = p[0] - last[0];
      g.strokeStyle = INK; g.lineCap = 'round';
      if (dy > Math.abs(dx) * 0.6 && dy > 0.5) { g.lineWidth = 1.2; line(last, p, -1.4); line(last, p, 1.4); downStroke += dy; } // the split nib: two hairlines
      else { g.lineWidth = 2.2; line(last, p, 0); }
      ink += Math.hypot(dx, dy); last = p;
      if (ink > 260 && downStroke > 70 && $('.d22-note').classList.contains('hidden')) {
        $('.d22-penmsg').innerHTML = '<b>Dobbeltstreger.</b> Hver gang du trækker nedad, deler spidsen sig i to tynde streger med en lys stribe imellem. Spidsen er flækket – som en gammel pen, der er tabt på gulvet.<br><br>Kasper: "Det er et fingeraftryk. Ingen anden pen i verden skriver præcis sådan."';
        $('.d22-note').classList.remove('hidden'); sfx('clue');
      }
    };
    cv.addEventListener('pointerdown', (e) => { down = true; last = null; cv.setPointerCapture?.(e.pointerId); draw(e); });
    cv.addEventListener('pointermove', draw);
    window.addEventListener('pointerup', () => { down = false; last = null; });
    const found = new Set(); let miss = 0;
    box.querySelectorAll('.d22-spot').forEach((r) => r.onclick = () => {
      const i = +r.dataset.s, s = SPOTS[i], lbl = `${s[0]} i ${s[1]}`;
      if (found.has(i)) return;
      if (s[2]) {
        found.add(i); r.classList.add('ok'); sfx('tick');
        $('.d22-fb').innerHTML = `✓ ${lbl}: dobbeltstreg. (${found.size}/3)`;
        if (found.size === 3) {
          sfx('solved');
          $('.d22-fb').innerHTML = '<b>Tre dobbeltstreger.</b> Samme flækkede spids. Trusselsbrevet er skrevet med <b>Henriks fyldepen</b>.';
          const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
        }
      } else { miss++; sfx('wrong'); r.classList.add('bad'); setTimeout(() => r.classList.remove('bad'), 600); $('.d22-fb').innerHTML = `❌ ${lbl}: en almindelig, hel streg. ${miss >= 2 ? 'Kig efter en lys stribe midt i stregen – som på dit testpapir.' : ''}`; }
    });
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = (ok) => { window.removeEventListener('keydown', key, true); m.close(); resolve(ok); };
    $('.close').onclick = () => end(false);
  });
}

// ================= PUZZLE 4 · the microscope: the wool =================
const FIBRES = [
  { id: 'gl', name: 'Henriks grå uldhandsker (Glostrup)', col: '#9a9da4', scales: true, kink: 3, ok: true },
  { id: 'fence', name: 'Uld fra pigtråden ved laden (dag 9)', col: '#9a9da4', scales: true, kink: 3, ok: true },
  { id: 'win', name: 'Fibre fra Majas kældervindue (dag 7)', col: '#9a9da4', scales: true, kink: 3, ok: true },
  { id: 'hjv', name: 'Torbens Hjemmeværnshandsker (dag 11)', col: '#5a6a3a', scales: false, kink: 0, ok: false },
  { id: 'vante', name: 'Majas grønne vante (dag 17)', col: '#4f7a4a', scales: true, kink: 2, ok: false },
  { id: 'fleece', name: 'Kaspers sorte fleecehandsker', col: '#2a2c33', scales: false, kink: 1, ok: false },
];
const fibreSvg = (fb, big) => {
  const k = fb.kink, w = big ? 7 : 5;
  const path = `M8 ${50}C${30} ${50 - 14 * Math.min(1, k)} ${50} ${50 + 14 * Math.min(1, k)} ${72} 50S${116} ${50 - 10 * k / 3} 132 50`;
  const scales = fb.scales ? Array.from({ length: 11 }, (_, i) => `<path d="M${16 + i * 11} ${44}l4 6l-4 6" stroke="#00000055" stroke-width="1" fill="none"/>`).join('') : '';
  return `<svg viewBox="0 0 140 100" class="d22-fsvg"><circle cx="70" cy="50" r="48" fill="#e9eef0"/><clipPath id="c${fb.id}${big ? 'b' : ''}"><circle cx="70" cy="50" r="46"/></clipPath><g clip-path="url(#c${fb.id}${big ? 'b' : ''})"><path d="${path}" stroke="${fb.col}" stroke-width="${w * 2}" fill="none" stroke-linecap="round"/>${scales}<path d="M8 66C40 60 90 74 132 68" stroke="${fb.col}" stroke-width="${w}" fill="none" opacity=".6"/></g><circle cx="70" cy="50" r="48" fill="none" stroke="#2a2f3a" stroke-width="4"/></svg>`;
};
function microscope() {
  return new Promise((resolve) => {
    const note = { id: 'note', col: '#9a9da4', scales: true, kink: 3 };
    const sel = new Set();
    const m = ui.modal(`<h2>Mikroskopet · 400×</h2>
      <div class="sub">Øverst: en fiber fra folden i trusselsbrevet (dag 2). Vælg <b>alle</b> prøver, der passer: samme farve, samme skæl og samme krus.</div>
      <div class="d22-mic"><div class="d22-micref">${fibreSvg(note, true)}<b>Trusselsbrevets fold</b></div>
        <div class="d22-micgrid">${FIBRES.map((fb) => `<button class="d22-micb" data-f="${fb.id}">${fibreSvg(fb)}<span>${fb.name}</span></button>`).join('')}</div></div>
      <div class="cf-feedback d22-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button><button class="btn ok">Sammenlign</button></div>`, 'd22-modal d22-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    box.querySelectorAll('.d22-micb').forEach((b) => b.onclick = () => { const i = b.dataset.f; if (sel.has(i)) sel.delete(i); else sel.add(i); b.classList.toggle('on', sel.has(i)); sfx('click'); });
    let tries = 0;
    $('.ok').onclick = () => {
      const right = FIBRES.filter((x) => x.ok).map((x) => x.id);
      const good = right.every((x) => sel.has(x)) && sel.size === right.length;
      if (good) {
        sfx('solved');
        $('.d22-fb').innerHTML = '<b>Tre ens fibre.</b> Grå uld med skæl og det samme tætte krus: handskerne fra hans gang, uldfnuggene i pigtråden ved laden og fibrene ved Majas kældervindue. <b>Samme handsker.</b>';
        const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
        return;
      }
      tries++; sfx('wrong');
      const wrong = [...sel].filter((x) => !right.includes(x)).length, missing = right.filter((x) => !sel.has(x)).length;
      $('.d22-fb').innerHTML = `❌ ${wrong ? `${wrong} af dem passer ikke. ` : ''}${missing ? `Der mangler ${missing}. ` : ''}${tries >= 2 ? 'Kig på farven, og på de små skæl (de små vinkler på fiberen). Fleece og akryl har ingen skæl.' : ''}`;
    };
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = (ok) => { window.removeEventListener('keydown', key, true); m.close(); resolve(ok); };
    $('.close').onclick = () => end(false);
  });
}

async function labTable() {
  if (!f('brief')) return sayT(null, 'Arbejdsbordet: en loddekolbe, en lup, et mikroskop og en halv pebernød.');
  if (f('brev')) return sayT(null, 'Arbejdsbordet. Trusselsbrevet, julekortet, pennen og handskerne ligger i hver sin plasticlomme. Fire røde ringe på kortet, tre dobbeltstreger på brevet.');
  if (!f('poser')) return sayT(KASPER, 'Bevisposerne! De står på dit skrivebord oppe ved Krogh. Pennen og handskerne skal herned.', 'kasper');
  if (!f('skrift')) return sayT(KASPER, f('kort') ? 'Tag julekortet frem fra tavlen [T], og læg det her ved siden af trusselsbrevet.' : 'Pennen og handskerne er klar. Men først skal vi have noget, han selv har skrevet i hånden. Et brev. Et kort. Kig oppe i afdelingen.', 'kasper');
  if (!f('pen')) {
    if (!await penTest()) return true;
    set('pen');
    await ui.talk([
      [KASPER, 'En flækket spids. Den har han skrevet med i tyve år og aldrig skiftet ud. Det er sådan en mand, han er.', 'kasper'],
      [KASPER, 'Sidste ting: handskerne. Der var uldfibre i folden på brevet. Mikroskopet.', 'kasper'],
    ]);
  }
  if (!await microscope()) return true;
  set('fiber'); set('brev');
  await ui.talk([
    [N(), 'Hans hånd. Hans pen. Hans handsker. Og de samme handsker ved laden og ved Majas kældervindue.'],
    [KASPER, 'Søjle tre. Brevet.', 'kasper'],
  ]);
  pillarToast('✒️ Brevet står: samme hånd, samme flækkede pen, samme grå uldhandsker.');
  return true;
}

// ================= PUZZLE 5 · the DNA result =================
const LOCI = ['D3S1358', 'vWA', 'FGA', 'D8S1179', 'D21S11', 'TH01'];
const HAIR = [[15, 17], [16, 18], [21, 24], [13, 14], [29, 30], [7, 9.3]];
const REFS = [
  { id: 'torben', name: 'Torben Kjær (dag 12)', a: [[14, 17], [16, 16], [20, 24], [13, 13], [28, 30], [6, 9.3]] },
  { id: 'henrik', name: 'Hårbørsten fra Glostrup', a: HAIR.map((x) => [...x]) },
  { id: 'rask', name: 'Poul Rask (frivillig prøve, dag 18)', a: [[15, 16], [17, 18], [21, 24], [12, 14], [29, 31], [7, 9.3]] },
];
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
function peaks() {
  const W = 104;
  return `<svg viewBox="0 0 ${W * 6} 120" class="d22-epg">${LOCI.map((l, i) => {
    const [a, b] = HAIR[i], lo = Math.floor(Math.min(a, b)) - 2, hi = Math.ceil(Math.max(a, b)) + 2;
    const x = (v) => i * W + 8 + (v - lo) / (hi - lo) * (W - 16);
    const ticks = []; for (let v = lo; v <= hi; v++) ticks.push(`<path d="M${x(v)} 96v4" stroke="#7d8798"/><text x="${x(v)}" y="112" font-size="9" text-anchor="middle" fill="#8e98aa">${v}</text>`);
    const pk = (v, h, c) => `<path d="M${x(v) - 6} 96Q${x(v)} ${96 - h * 2.2} ${x(v) + 6} 96" fill="${c}55" stroke="${c}" stroke-width="1.5"/><text x="${x(v)}" y="${90 - h * 1.1}" font-size="11" text-anchor="middle" fill="#e9eef4">${v}</text>`;
    return `<g><rect x="${i * W + 2}" y="4" width="${W - 4}" height="112" fill="#0f1726" stroke="#26324a"/><text x="${i * W + W / 2}" y="18" font-size="11" text-anchor="middle" fill="#7ac8f0">${l}</text><path d="M${i * W + 6} 96H${i * W + W - 6}" stroke="#3a4a66"/>${ticks.join('')}${pk(a, 30 + (i % 3) * 3, '#7ac8f0')}${pk(b, 27 + (i % 2) * 5, '#7ac8f0')}</g>`;
  }).join('')}</svg>`;
}
function dnaPuzzle() {
  return new Promise((resolve) => {
    const marks = new Set();
    const m = ui.modal(`<h2>Retsgenetisk Institut · svar</h2>
      <div class="sub">Øverst: profilen fra det grå hår med rod, fundet i folden på trusselsbrevet. Nedenfor tre sammenligningsprøver. <b>Klik på hvert felt, hvor en prøve afviger fra håret.</b> En prøve er udelukket, så snart ét felt afviger.</div>
      ${peaks()}
      <table class="d22-dna"><tr><th></th>${LOCI.map((l) => `<th>${l}</th>`).join('')}</tr>
        <tr class="hair"><td>Håret fra brevet</td>${HAIR.map((a) => `<td>${a.join(' / ')}</td>`).join('')}</tr>
        ${REFS.map((r) => `<tr><td>${r.name}</td>${r.a.map((a, i) => `<td class="c" data-k="${r.id}:${i}">${a.join(' / ')}</td>`).join('')}</tr>`).join('')}</table>
      <div class="cf-feedback d22-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button><button class="btn ok">Konkludér</button></div>`, 'd22-modal d22-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    box.querySelectorAll('.c').forEach((c) => c.onclick = () => { const k = c.dataset.k; if (marks.has(k)) marks.delete(k); else marks.add(k); c.classList.toggle('x', marks.has(k)); sfx('click'); });
    let tries = 0;
    $('.ok').onclick = () => {
      const truth = new Set(); REFS.forEach((r) => r.a.forEach((a, i) => { if (!same(a, HAIR[i])) truth.add(`${r.id}:${i}`); }));
      const wrong = [...marks].filter((k) => !truth.has(k)), missing = [...truth].filter((k) => !marks.has(k));
      if (!wrong.length && !missing.length) {
        sfx('solved');
        box.querySelectorAll('tr').forEach((tr) => { if (tr.textContent.startsWith('Hårbørsten')) tr.classList.add('match'); });
        $('.d22-fb').innerHTML = '<b>Torben og Rask er udelukket.</b> Hårbørsten fra Glostrup passer i alle seks felter.<br><small>Retsgenetisk: "Sandsynligheden for, at en tilfældig anden person har samme profil, er mindre end 1 til 1 milliard."</small>';
        const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
        return;
      }
      tries++; sfx('wrong');
      $('.d22-fb').innerHTML = `❌ ${wrong.length ? `${wrong.length} af dine krydser er forkerte – de felter er ens med håret. ` : ''}${missing.length ? `Der mangler ${missing.length} kryds. ` : ''}${tries >= 2 ? 'Begge tal skal være ens. 16 / 16 er ikke det samme som 16 / 18.' : ''}`;
    };
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = (ok) => { window.removeEventListener('keydown', key, true); m.close(); resolve(ok); };
    $('.close').onclick = () => end(false);
  });
}
async function labBoard() {
  if (!f('brief')) return sayT(null, 'Kaspers whiteboard. Et viskestykke hænger over et print.');
  if (f('dna')) return sayT(null, 'Whiteboardet: DNA-svaret, og under det med tusch: "HB = 6/6". Kasper har tegnet en lille krone ved siden af.');
  await ui.talk([
    [null, 'Kasper tager viskestykket af. Et print fra Retsgenetisk Institut: kurver med toppe og tal, og en tabel.'],
    [KASPER, 'Håret fra folden i trusselsbrevet havde rod. Så de kunne lave en fuld profil. Torbens prøve har vi fra forhøret, og Rask gav selv en i forgårs – "så I kan blive færdige med mig".', 'kasper'],
  ]);
  if (!await dnaPuzzle()) return true;
  set('dna');
  await ui.talk([
    [N(), 'Det grå hår i Majas natbord er Henriks. Det lå inde i folden på brevet.'],
    [N(), 'Og han sagde selv, at han aldrig havde været hjemme hos hende. "Vi mødtes altid på café."'],
    [KASPER, 'Søjle fire. Håret.', 'kasper'],
  ]);
  pillarToast('🧬 Håret står: håret i trusselsbrevet er Henriks (6 af 6 felter).');
  return true;
}

// ================= PUZZLE 6 + 7 · the archive: 4471 and the roster =================
async function gitte() {
  if (!f('brief')) return sayT(GITTE, 'Krogh har ikke ringet endnu. Så du er her ikke.', 'gitte');
  if (!f('gitte')) {
    await ui.talk([
      [GITTE, 'Gitte. Personalearkivet. Fyrre år hernede. Jeg har set flere chefer komme og gå, end jeg har set solen.', 'gitte'],
      [N(), 'Et tjenestenummer: 4471. Det står på ordren, der stoppede eftersøgningen af Lotte Kjær i juli 2006. Under Poul Rasks navn.'],
      [GITTE, 'Tjenestenumre går i arv, skat. Når nogen går på pension, får den næste nummeret. 4471 kan have været tre forskellige mennesker.', 'gitte'],
      [GITTE, 'Kartoteket står derovre. Skufferne er sorteret efter nummer. Træk den rigtige ud – og vend kortene forsigtigt. De er ældre end dig.', 'gitte'],
    ]);
    set('gitte');
    ui.toast('Kartoteket (oppe til venstre): find nummer 4471.', 5000);
    return true;
  }
  if (!f('kort4471')) return sayT(GITTE, 'Kartoteket. Fire tusinde fire hundrede og noget. Det er ikke raketvidenskab.', 'gitte');
  if (!f('vagt')) return sayT(GITTE, 'Ferielisten fra Næstved, juli 2006, ligger på mit skrivebord. Jeg har fundet den frem. Du må gerne sige tak.', 'gitte');
  return sayT(GITTE, pick(['Konstitueret. Det betyder bare, at man låner chefens stol. Ikke hans samvittighed.', 'Jeg har aldrig været med til at fange nogen før. Det føles lidt som at finde en mappe, alle har ledt efter i tyve år.', `${D()} må gerne komme igen. Uden snavsede poter.`]), 'gitte');
}

const DRAWERS = Array.from({ length: 10 }, (_, i) => `${4000 + i * 100}–${4099 + i * 100}`);
const CARDS4471 = [
  { n: 'JENSEN, Kirsten', b: '1951', rank: 'Politibetjent', where: 'Odense Politi', from: '1979', to: '1997', note: 'Pensioneret 1997' },
  { n: 'BACH, Henrik', b: '1955', rank: 'Kriminalassistent → vicepolitikommissær', where: 'Næstved Politi 1998–2009 · Vestegnens Politi (Glostrup) 2009–2016', from: '1998', to: '2016', note: 'Pensioneret 2016', right: true },
  { n: 'ALI, Sara', b: '1993', rank: 'Politiassistent', where: 'Københavns Politi', from: '2017', to: '–', note: 'I tjeneste' },
];
function kartotekModal() {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>Kartoteket · tjenestenumre</h2>
      <div class="sub">Træk den skuffe ud, hvor nummer <b>4471</b> må ligge.</div>
      <div class="d22-kart"><div class="d22-drawers">${DRAWERS.map((d, i) => `<button class="d22-drawer" data-d="${i}"><i></i>${d}</button>`).join('')}</div><div class="d22-kview"><p class="d22-hint">…</p></div></div>
      <div class="cf-feedback d22-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button></div>`, 'd22-modal d22-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    const view = $('.d22-kview');
    box.querySelectorAll('.d22-drawer').forEach((b) => b.onclick = () => {
      const i = +b.dataset.d; sfx('scrape');
      box.querySelectorAll('.d22-drawer').forEach((x) => x.classList.toggle('on', x === b));
      if (i !== 4) { view.innerHTML = `<p class="d22-hint">Skuffe ${DRAWERS[i]}: hundrede kort, ingen af dem 4471.</p>`; return; }
      view.innerHTML = `<div class="d22-riders">${[4440, 4450, 4460, 4470, 4480, 4490].map((r) => `<button class="d22-rider" data-r="${r}">${r}</button>`).join('')}</div><div class="d22-stack"><p class="d22-hint">Faneblade i skuffen. Vælg et.</p></div>`;
      box.querySelectorAll('.d22-rider').forEach((rb) => rb.onclick = () => {
        sfx('paper');
        const r = +rb.dataset.r;
        box.querySelectorAll('.d22-rider').forEach((x) => x.classList.toggle('on', x === rb));
        const st = $('.d22-stack');
        if (r !== 4470) { st.innerHTML = `<p class="d22-hint">${r}–${r + 9}: ingen 4471 her.</p>`; return; }
        st.innerHTML = `<div class="d22-small">Tre kort med samme nummer, hæftet sammen:</div>${CARDS4471.map((c, k) => `<div class="d22-icard"><div class="d22-icardh">4471 <span>${c.from}–${c.to}</span></div><b>${c.n}</b> · f. ${c.b}<br><small>${c.rank}<br>${c.where}<br>${c.note}</small></div>`).join('')}
          <div class="d22-q2"><p>Ordren er dateret <b>19. juli 2006</b>. Hvem havde nummer 4471 den dag?</p>${CARDS4471.map((c, k) => `<button class="btn small ghost who" data-w="${k}">${c.n}</button>`).join('')}</div>`;
        box.querySelectorAll('.who').forEach((wb) => wb.onclick = () => {
          const c = CARDS4471[+wb.dataset.w];
          if (!c.right) { sfx('wrong'); $('.d22-fb').innerHTML = `❌ ${c.n} havde nummeret ${c.from}–${c.to}. 2006 ligger ikke inden for det.`; return; }
          sfx('solved');
          st.innerHTML = `<div class="d22-pcard"><div class="d22-pcardh">RIGSPOLITIET · PERSONALEKORT · TJENESTENR. 4471</div><div class="d22-pcardb">${face(HENRIK_PHOTO, { w: 110 })}<div><b>BACH, Henrik</b><br>f. 1955 · ansat 1977<br>Næstved Politi 1998–2009<br>Vicepolitikommissær fra 2004<br><span class="d22-sig">H. Bach</span></div></div></div>`;
          $('.d22-fb').innerHTML = '<b>4471 = Henrik Bach.</b> I juli 2006 var det hans nummer. Gitte: "Poul Rask havde 2207. Hele sin karriere."';
          const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
        });
      });
    });
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = (ok) => { window.removeEventListener('keydown', key, true); m.close(); resolve(ok); };
    $('.close').onclick = () => end(false);
  });
}
async function kartotek() {
  if (!f('brief')) return sayT(null, 'Et kartotek med hundredvis af små skuffer.');
  if (!f('gitte')) return sayT(GITTE, 'Hov hov. Det kartotek har jeg passet på i fyrre år. Kom og præsentér dig først.', 'gitte');
  if (f('kort4471')) return sayT(null, 'Skuffen 4400–4499. De tre kort med nummer 4471 ligger øverst.');
  if (!await kartotekModal()) return true;
  set('kort4471');
  await ui.talk([
    [N(), 'Henrik Bach. Det var hans nummer i 2006. Ikke Rasks.'],
    [GITTE, 'Så har vi nummeret. Men hvorfor står Rasks navn så på ordren? Det står i ferielisten. Jeg har fundet den frem til dig – den ligger på mit skrivebord.', 'gitte'],
  ]);
  ui.toast('Gittes skrivebord: ferielisten fra juli 2006.', 4500);
  return true;
}

const WEEKS = [
  ['Uge 27', '3/7–9/7', 'P. Rask (2207)', 'H. Bach (4471)', '–'],
  ['Uge 28', '10/7–16/7', 'konst. H. Bach (4471)', 'J. Lindholm (3815)', 'P. Rask · Bornholm'],
  ['Uge 29', '17/7–23/7', 'konst. H. Bach (4471)', 'J. Lindholm (3815)', 'P. Rask · Bornholm'],
  ['Uge 30', '24/7–30/7', 'konst. H. Bach (4471)', 'B. Mogensen (5120)', 'P. Rask · Bornholm · J. Lindholm'],
  ['Uge 31', '31/7–6/8', 'P. Rask (2207) fra 2/8', 'H. Bach (4471)', '–'],
];
const QUIZ = [
  { q: 'Ordren er dateret <b>19. juli 2006</b>. Hvem sad i chefstolen den dag?', a: ['Poul Rask', 'Henrik Bach (konstitueret)', 'J. Lindholm', 'B. Mogensen'], ok: 1, why: ['Rask var på Bornholm fra 10/7 til 2/8.', '', 'Lindholm var stedfortræder for stedfortræderen.', 'Mogensen kom først på listen i uge 30.'] },
  { q: 'Hvad betyder <b>"e.f."</b> foran en underskrift?', a: ['En fejl', 'Efter fuldmagt – én skriver under på en andens vegne', 'Eftersøgning færdig', 'Egen forvaring'], ok: 1, why: ['Nej – det er et fast udtryk.', '', 'Det lyder godt, men nej.', 'Nej.'] },
  { q: 'Hvorfor står <b>Rasks</b> navn så øverst på ordren?', a: ['Fordi Rask selv skrev den', 'Fordi ordrer skrives i chefens navn – stedfortræderen underskriver "e.f." med sit eget nummer', 'Fordi Lotte bad om det', 'Fordi det var en fejl i computeren'], ok: 1, why: ['Rask var på Bornholm. Han så den aldrig.', '', 'Nej.', 'Ordren blev skrevet på maskine, på karbonpapir.'] },
];
function roster() {
  return new Promise((resolve) => {
    let k = 0;
    const m = ui.modal(`<h2>Næstved Politi · Konstitutioner og ferie · juli 2006</h2>
      <div class="sub">Gittes plasticlomme. En gulnet liste, skrevet på maskine. Rettelser med kuglepen.</div>
      <table class="d22-rost"><tr><th>Uge</th><th>Datoer</th><th>Stationsleder</th><th>Stedfortræder</th><th>Ferie</th></tr>${WEEKS.map((w) => `<tr>${w.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>
      <div class="d22-quiz"></div>
      <div class="cf-feedback d22-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button></div>`, 'd22-modal d22-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    const ask = () => {
      const Q = QUIZ[k];
      $('.d22-quiz').innerHTML = `<p>${k + 1}/3 · ${Q.q}</p>${Q.a.map((a, i) => `<button class="btn small ghost qa" data-i="${i}">${a}</button>`).join('')}`;
      box.querySelectorAll('.qa').forEach((b) => b.onclick = () => {
        const i = +b.dataset.i;
        if (i !== Q.ok) { sfx('wrong'); $('.d22-fb').innerHTML = `❌ ${Q.why[i]}`; return; }
        sfx('tick'); $('.d22-fb').innerHTML = '✓'; k++;
        if (k < QUIZ.length) return ask();
        sfx('solved');
        $('.d22-quiz').innerHTML = '';
        $('.d22-fb').innerHTML = '<b>Henrik Bach var konstitueret chef</b>, mens Rask var på Bornholm. Han skrev ordren i Rasks navn og satte "e.f." og sit eget nummer under: <b>4471</b>.';
        const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
      });
    };
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = (ok) => { window.removeEventListener('keydown', key, true); m.close(); resolve(ok); };
    $('.close').onclick = () => end(false);
    ask();
  });
}
async function arDesk() {
  if (!f('brief')) return sayT(null, 'Gittes skrivebord. Alt står i lige linjer.');
  if (!f('kort4471')) return sayT(GITTE, 'Mit skrivebord. Kartoteket først. Vi tager tingene i rækkefølge hernede.', 'gitte');
  if (f('ordre')) return sayT(null, 'Gittes skrivebord. Ferielisten ligger i en plasticlomme med en gul seddel: "BEVIS · RØR IKKE".');
  if (!await roster()) return true;
  set('vagt'); set('ordre');
  await ui.talk([
    [GITTE, 'Efter fuldmagt. Det er bare to bogstaver. Folk læser altid henover dem.', 'gitte'],
    [N(), 'Henrik sagde det selv på dag 8: "Ordren kom oppefra. Jeg var imod." Han var "oppefra". Han sad i stolen.'],
    [GITTE, 'Så skulle Krogh nok have ringet til mig for tyve år siden. Men hun var vel ikke født.', 'gitte'],
  ]);
  pillarToast('4471 · Ordren står: Henrik var konstitueret chef og underskrev "e.f." med sit eget nummer.');
  return true;
}

// ================= Ole =================
async function ole() {
  if (!sq('key_ask') && f('brief')) {
    await ui.talk([
      [OLE, 'Nå, der er du igen. Med næsen. Godt.', 'ole'],
      [OLE, 'Jeg har tabt mine nøgler. Hele bundtet, med den røde rem. Et sted i sneen, mens jeg skovlede. Uden dem kan jeg ikke låse porten i aften. Så sover vi alle sammen her.', 'ole'],
    ]);
    set('key_ask');
    ui.toast(`Sidemission: Skift til ${D()} [Q], tænd snusesynet [F], og find Oles nøgler i sneen.`, 6500);
    return true;
  }
  if (sq('keys')) return sayT(OLE, pick(['Porten er låst, nøglerne er i lommen, og lommen har en lynlås nu.', 'Krogh har lys på kontoret igen i aften. Der foregår noget. Jeg spørger ikke. Jeg ser bare.']), 'ole');
  return sayT(OLE, sq('key_ask') ? 'Nøglerne. En rød rem. Et sted i sneen ude på den sydlige side, tror jeg.' : 'God aften. Du har vist travlt.', 'ole');
}

// ================= Gitte's chocolate (side) and the side missions =================
async function side(id, dog, ctx) {
  const say = (t) => ui.say(dog ? DOG() : null, t);
  // --- Dorte's packages
  if (id === 'xmastree' && !dog && today() && sq('pak_ask') && !sq('p1')) {
    set('p1'); sfx('paper');
    await say(`Under afdelingens juletræ, bag en kasse med ekstra lyskæder: en lille pakke med guldbånd. "PAKKELEG". <b>Pakke ${['p1', 'p2', 'p3'].filter((k) => sq(k)).length} af 3.</b>`);
    return true;
  }
  if (id === 'd22_p2' && dog) {
    set('p2'); sfx('paper'); B.p2?.setVisible(false);
    await say(`Ind mellem to søjler, hvor kun en hund kan komme: en lille blå pakke. Den lugter af færdselsafdelingen. Jeg tager den forsigtigt i munden. <b>Pakke ${['p1', 'p2', 'p3'].filter((k) => sq(k)).length} af 3.</b>`);
    return true;
  }
  // --- Ole's keys
  if (id === 'd22_key' && dog) {
    set('keygot'); B.carry = 'keys'; d9.duo.dirt(10, [0xdfe6ef, 0xc3cede, 0xf4f8fd]); sfx('dig');
    await say('Grav, grav, grav! Under sneen: noget koldt og klirrende med en rød rem. Det lugter af Ole og af hundrede døre. Jeg bærer dem forsigtigt.');
    ui.toast(`Bring nøglerne til Ole (som ${D()}).`, 4500);
    return true;
  }
  if (id === 'ole' && dog && B?.carry === 'keys') {
    set('keys'); B.carry = null; sfx('heart');
    await ui.talk([
      [null, `${D()} sætter sig foran Ole og lægger nøglebundtet ved hans støvler.`],
      [OLE, 'Mine nøgler! Du er en guldklump. Du er Rundgårdens bedste vagthund. Sig det ikke til de andre vagthunde.', 'ole'],
    ]);
    sideToast('Ole har fået sine nøgler igen.');
    return true;
  }
  // --- coffee for Kasper
  if (id === 'lab_coffee' && !dog && today() && f('kasper') && !sq('kaffe_ask')) {
    set('kaffe_ask');
    await ui.talk([
      [null, 'Kaspers kaffemaskine blinker rødt. Den laver en lyd som en støvsuger, der er ked af det. Så ingenting.'],
      [KASPER, 'Den er død. Min eneste ven. … Ud over dig. Og hunden. Og Krogh, på en god dag.', 'kasper'],
      [KASPER, 'Automaten oppe i afdelingen virker, siger de. Jeg tør ikke gå derop. Krogh er derop.', 'kasper'],
    ]);
    ui.toast('Sidemission: Hent en kop kaffe fra automaten oppe i afdelingen til Kasper.', 6000);
    return true;
  }
  if (id === 'kasper' && !dog && today() && sq('kaffegot') && !sq('kaffe')) {
    set('kaffe'); sfx('heart');
    await ui.talk([
      [null, 'Du stiller kaffen foran Kasper. Den damper stadig, efter turen gennem Rundgården.'],
      [KASPER, 'Det her … er det pæneste, nogen har gjort for mig i den her bygning. Ni år. Ingen vindue. Men kaffe.', 'kasper'],
    ]);
    sideToast('Kasper har fået sin kaffe.');
    return true;
  }
  // --- Gitte's chocolate
  if (id === 'gitte' && !dog && today() && f('gitte') && !sq('choko_ask')) {
    set('choko_ask');
    await ui.talk([
      [GITTE, 'Og så en lille ting. Min julekalender. Låge 22. Jeg åbnede den i morges, og chokoladen hoppede ud og trillede ind under reolen. Jeg er 66. Jeg kravler ikke.', 'gitte'],
      [GITTE, `Måske kan ${D()} … nej, vent. Hunde må ikke spise chokolade. Det ved jeg. Alle ved det.`, 'gitte'],
      [N(), `${D()} spiser den ikke. ${D()} henter den bare.`],
    ]);
    ui.toast(`Sidemission: Gå hen til ${D()}, tryk <b>E</b>, og lad ${D()} snuse til julekalenderen.`, 6500);
    return true;
  }
  if (id === 'd22_choko' && dog) {
    set('chokogot'); B.carry = 'choko'; B.choko?.destroy(); sfx('scrape');
    await say('Helt inde under reolen: en lille stjerne af chokolade i guldpapir. Den dufter af … jul. Og af noget, der er forbudt. Jeg tager den i munden. Jeg tygger ikke. Jeg TYGGER IKKE.');
    ui.toast(`Bring chokoladen til Gitte (som ${D()}) – uden at spise den.`, 4500);
    return true;
  }
  if (id === 'gitte' && dog && B?.carry === 'choko') {
    set('choko'); B.carry = null; sfx('heart');
    await ui.talk([
      [null, `${D()} lægger chokoladestjernen i Gittes hånd. Lidt fugtig. Helt hel.`],
      [GITTE, 'Den har ikke spist den. Ikke en bid. Det er mere selvbeherskelse, end jeg har set i hele politiet.', 'gitte'],
      [null, `Gitte finder en hundekiks i sin skuffe (hvorfor har hun det?) og giver den til ${D()} i stedet.`],
    ]);
    sideToast('Gitte har fået sin chokolade – og den er ikke spist.');
    return true;
  }
  return false;
}

export function dogAction() {
  if (old()) return d18.dogAction?.() ?? null;
  if (!d9.duo.S) return null;
  if (A === 'arkiv' && today() && sq('choko_ask') && !sq('sm_choko') && !sq('choko')) return { label: `Lad ${D()} snuse til Gittes julekalender 👃`, run: async () => {
    sfx('sniff'); set('sm_choko');
    await ui.say(null, `${D()} stikker snuden ind i låge 22. Snus. Snus-snus. Chokolade, pap og en lille smule panik.`);
    ui.toast(`Tryk <b>Q</b> for at blive til ${D()}, og <b>F</b> for snusesyn. Følg det <b style="color:#c8823a">brune</b> spor.`, 7000);
  } };
  return { label: 'Giv high five ✋', run: async () => { sfx('heart'); d9.duo.pop(d9.duo.S.d.x, d9.duo.S.d.y, '✋'); await ui.say(null, `Klask! ${D()}s pote mod din hånd.`); } };
}

function pillarToast(t) {
  sfx('clue'); d9.duo.happy?.();
  const n = pillarsDone();
  ui.toast(`${t}<br><b>Bevisvæggen: ${n} af 4</b>${n === 4 ? ' – gå op til Krogh.' : ''}`, 7000);
  if (n >= 2 && !f('sms')) whenFree(SC, 2600, henrikSms);
}
function sideToast(t) {
  sfx('clue'); d9.duo.happy?.();
  ui.toast(`${t}<br>Sidemission klaret (${sideDone()} af 4)`, 6500);
  if (sideDone() >= 3 && !sq('gevir')) whenFree(SC, 1800, giveGevir);
}
async function giveGevir() {
  if (sq('gevir')) return;
  const lines = A === 'inside'
    ? [[DORTE, 'Tre gode gerninger på én aften. Og alle sammen på en aften, hvor du har travlt. Det fortjener et gevir. Mit ekstra gevir. Fra julefrokosten.', 'dorte']]
    : A === 'arkiv'
      ? [[GITTE, 'Dorte fra receptionen ringede ned. Hun sagde: "Hvis hun har klaret tre, så giv hende den her." Og så sendte hun den med rørposten. Ja, vi har stadig rørpost.', 'gitte']]
      : [[null, `📱 En sms fra Dorte: "Hørte, at du har klaret tre ting for os andre i aften. Kig i din jakkelomme. – D 🦌"`]];
  set('gevir'); sfx('heart');
  await ui.talk([...lines, [null, '🦌 Du får et rensdyrgevir af filt på en rød bøjle, med en lille bjælde. Det klinger, når du går.']]);
  state.look = { ...(state.look || {}), gevir: true, nisse: false, hue: false }; save();
  applyPlayerLook(state.look); refreshPlayer(SC);
  ui.toast('🦌 Rensdyrgevir! Du kan tage det af og på under <b>Skift udseende</b> i menuen.', 8000);
}

// ================= an sms from Henrik (after two pillars) =================
const REPLY = () => [
  { t: '"Hvorfor spørger du?"', bad: 'Du sletter det igen. Det lyder, som om du har noget at skjule. Det har du.' },
  { t: '"Vi har dig, Henrik."', bad: 'Din tommelfinger stopper over "Send". Han har Maja. Hvis han ved, at vi ved det … Du sletter det.' },
  { t: '"Krogh har fundet noget nyt! Ring til mig i morgen, så fortæller jeg det hele."', bad: 'Nej. Så venter han ikke til i morgen. Så ringer han i aften – og lytter efter alt det, du ikke siger.' },
  { t: `"Hej Henrik. Krogh er vist syg – hun har ikke været her i dag. Her er stille, alle tænker på gaver. God jul, hvis vi ikke ses. – ${ini()}"`, bad: null },
];
async function henrikSms() {
  if (!today() || f('sms')) return;
  set('sms'); sfx('beep');
  await ui.talk([
    [null, '📱 Din telefon summer. Du ved, hvem det er, før du kigger.'],
    [HB, '"Hej. Birgitte tager ikke telefonen. Det har hun aldrig gjort før. Er der sket noget? Jeg har en dårlig fornemmelse. – H."', 'henrik'],
  ]);
  for (;;) {
    const opts = REPLY();
    const c = await ui.choose(N(), 'Hvad skriver du tilbage?', opts.map((o) => o.t));
    if (opts[c].bad) { sfx('wrong'); await ui.say(null, opts[c].bad); continue; }
    break;
  }
  set('svar'); sfx('click');
  await ui.talk([
    [null, 'Sendt. Tre prikker. De forsvinder. Kommer igen.'],
    [HB, '"Nå. Så er det bare mig, der er en gammel, bekymret rotte. God bedring til hende. Isen ligger tyk herude nu. – H."', 'henrik'],
    [N(), `"Isen ligger tyk." … ${D()}, han sidder stadig ved fjorden.`],
  ]);
}

// ================= PUZZLE 8 · Bevisvæggen: the defence lawyer =================
const DEFENCE = [
  { p: 'bil', icon: '🚗', obj: '"Bilen står i hans afdøde kones navn. Hvem som helst kan have lånt den."', a: ['Han betaler forsikringen hver måned, og bilnøglen mangler på hans nøglebræt.', 'Bilen er grå, og han kan lide grå biler.', 'Kasper fandt den ikke på dag 8.'], ok: 0 },
  { p: 'ordre', icon: '4471', obj: '"Der står Poul Rasks navn på ordren. 4471 er bare et nummer."', a: ['Rask har en ny hofte.', 'Rask var på Bornholm. Bach var konstitueret chef og underskrev "e.f." – 4471 var hans nummer i 2006.', 'Gitte kan ikke lide Rask.'], ok: 1 },
  { p: 'brev', icon: '✒️', obj: '"Alle gamle mænd skriver skråskrift med fyldepen."', a: ['Det gør de ikke alle sammen.', 'Pennens flækkede spids sætter dobbeltstreger – de samme som i brevet. Og hans uldhandsker sidder i folden, ved laden og ved Majas kælder.', 'Han skrev et pænt julekort til afdelingen.'], ok: 1 },
  { p: 'dna', icon: '🧬', obj: '"Et gråt hår? Det kan være kommet hvor som helst fra. Han har mødt Maja mange gange."', a: ['Håret lå inde i folden på et brev i hendes natbord – i en lejlighed, han selv siger, han aldrig har været i.', 'Det var et meget gråt hår.', 'Torbens hår passede ikke.'], ok: 0 },
];
function wallPuzzle() {
  return new Promise((resolve) => {
    const ok = new Set();
    const m = ui.modal(`<h2>Bevisvæggen</h2>
      <div class="sub">Krogh sætter sig på kanten af bordet. "Jeg er hans forsvarer nu. Overbevis mig." For hver søjle: vælg det svar, der holder i en retssal.</div>
      <div class="d22-wall">${DEFENCE.map((d, i) => `<div class="d22-pil" data-p="${i}"><div class="d22-pilh"><i>${d.icon}</i> ${d.obj}</div>${d.a.map((a, j) => `<button class="d22-pila" data-p="${i}" data-a="${j}">${a}</button>`).join('')}</div>`).join('')}</div>
      <div class="cf-feedback d22-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button></div>`, 'd22-modal d22-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    box.querySelectorAll('.d22-pila').forEach((b) => b.onclick = () => {
      const i = +b.dataset.p, j = +b.dataset.a;
      if (ok.has(i)) return;
      if (j !== DEFENCE[i].ok) { sfx('wrong'); b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 700); $('.d22-fb').innerHTML = `Krogh: "${pick(['Det ville en dommer grine af.', 'Prøv igen. Jeg er en dyr forsvarer.', 'Og hvad så? Det beviser ingenting.'])}"`; return; }
      ok.add(i); sfx('tick'); b.classList.add('ok');
      box.querySelector(`.d22-pil[data-p="${i}"]`).classList.add('done');
      $('.d22-fb').innerHTML = `Krogh: "${['…Det holder.', 'Hm. Det holder.', 'Det holder. Desværre for ham.', 'Det holder.'][ok.size - 1]}"`;
      if (ok.size === DEFENCE.length) {
        sfx('solved');
        $('.d22-fb').innerHTML = '<b>Fire søjler. De står alle fire.</b>';
        const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
      }
    });
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = (r) => { window.removeEventListener('keydown', key, true); m.close(); resolve(r); };
    $('.close').onclick = () => end(false);
  });
}
async function wall(ctx) {
  await ui.talk([
    [null, 'Krogh har tegnet en streg gennem alle fire felter på whiteboardet. Hun vender sig mod dig.'],
    [BOSS, 'Fire søjler. Godt. Nu skal de holde, når nogen skubber til dem. Og der vil blive skubbet.', 'birgitte'],
  ]);
  if (!await wallPuzzle()) return true;
  set('vaeg');
  return finish(ctx);
}
async function finish(ctx) {
  if (!today() || f('end')) return true;
  if (!f('svar')) { await henrikSms(); }
  sfx('ring');
  await ui.talk([
    [null, 'Krogh tager telefonen og ringer til anklageren. Hun står med ryggen til vinduet, mens hun taler. Det tager fire minutter.'],
    [BOSS, 'Bilen. Ordren. Brevet. Håret. … Ja. … Ja. Tak.', 'birgitte'],
    [null, 'Hun lægger på. Hun bliver stående lidt.'],
    [BOSS, `Hun skriver under i nat. Henrik Bach bliver sigtet for frihedsberøvelse af Maja Lund. Og for det i Sandby, når vi når så langt.`, 'birgitte'],
    [N(), 'Men han er ikke i Glostrup.'],
    [BOSS, '"Ved fjorden." Fire kilometer kyst og flere hundrede sommerhuse. Et rødt hus, en flagstang og en bådebro – i 1989.', 'birgitte'],
    [BOSS, `I morgen finder vi det hus, ${N()}. Gå hjem og sov. Det er en ordre. Den eneste i dag, der ikke er underskrevet "e.f."`, 'birgitte'],
  ]);
  set('end');
  await (ctx?.startLevel || START)?.();
  return true;
}
export async function level() { return true; }

export const CLUE = {
  day: 22,
  title: 'Beviserne',
  text: 'Fire søjler holder. Bilen: CX 47 318, en grå Volvo V70, er registreret på Birthe Holst – Henriks kone, død 2020; han betaler forsikringen. Ordren: tjenestenummer 4471 var Henrik Bachs i 2006. Han var konstitueret chef i Næstved, mens Rask var på Bornholm, og underskrev "e.f." (efter fuldmagt). Brevet: trusselsbrevet er hans hånd, skrevet med hans fyldepen (flækket spids – dobbeltstreger), og hans grå uldhandsker sidder i folden, ved laden og ved Majas kælder. Håret: det grå hår i folden er hans (6 af 6). Anklageren skriver under på en sigtelse. Men han er "ved fjorden".',
};

export async function afterSolve() {
  await ui.talk([
    [null, 'Krogh sidder tilbage ved sit skrivebord, da du går. Hun kigger på telefonen i skuffen.'],
    [BOSS, `${N()}. Han ringede hver dag i starten. Jeg fortalte ham ting. Om Emil, om laptoppen, om Torben. Han var en gammel kollega, der ville hjælpe.`, 'birgitte'],
    [BOSS, 'I morgen vil jeg vide, hvad han ellers vidste. Og hvordan. God nat.', 'birgitte'],
  ]);
}
export async function afterBag() {
  sfx('beep');
  await ui.talk([
    [null, 'Ude på Polititorvet falder sneen tæt. Telefonen summer en sidste gang.'],
    [HB, '"Ser du sneen? Den lægger sig over alt. Om et par dage kan man ikke se, hvor nogen har gået. – H."', 'henrik'],
    [N(), `${D()} knurrer lavt. Du putter telefonen i lommen.`],
  ]);
}
export function recapHtml() {
  return '<p>🚗 CX 47 318 = Birthe Holst (død 2020), forsikring betalt af Henrik · 4471 = Henrik Bach, konstitueret chef juli 2006, "e.f." = efter fuldmagt · ✒️ samme hånd, samme flækkede pen, samme grå uldhandsker · 🧬 håret i brevet er hans.</p>';
}
