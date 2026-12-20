// DAY 23 · Rigspolitiet · "Sommerhuset" (Act IV)
// The prosecutor has signed. Henrik is "by the fjord" – and Maja is wherever he is. Two threads tonight, in any order:
//   A · WHO TOLD HENRIK?
//   stab     Hassan in Stabsrummet (3rd floor, the stair by Krogh's office): "Jeg har aldrig talt med ham." (d23_hassan)
//   kaelder  PUZZLE 1 · Kasper's computer: if Henrik reads along, he has a login. Build it: initials + badge → HBA4471,
//            never closed in 2016. The access log starts 17/12 23:58 – the night Krogh stopped telling him things (d23_log)
//   stab     PUZZLE 2 · eight of Henrik's messages against Hassan's statement, Krogh's notebook and the log:
//            Krogh told him (13, 14, 16) · he read it in the system (18, 19) · he was there himself (2, 3, 7) (d23_kilder)
//            → leave the login open, and write what we want him to read (d23_lokke)
//   B · THE SUMMER HOUSE
//   kaelder  PUZZLE 3 · Tingbogen: five women called Birthe Holst – the one born 12/3-1951 owns matr. 14ø, Lyndby By (d23_ting)
//            PUZZLE 4 · the cadastral map: find 14ø among the plots by the fjord, and match it to the 1989 photo (d23_matr)
//   stab     PUZZLE 5 · Hassan's drone over 14ø, thermal camera: the stove is lit, a man sits by the window,
//            someone lies still in the annex behind a padlock, the car is cold. "Hun lever." (d23_varme)
//   (after one thread) an sms from Henrik: answer as if nothing has happened (d23_sms, d23_svar)
//   inside   PUZZLE 6 · Krogh's plan for the morning: when, which way, who goes first, what about his phone (d23_plan) → solved
// Side missions (4): Ole's star from the Rundgården tree (dog digs) · a stamp from Dorte for Kasper's card to his mum ·
//   a high five for Hassan's daughter (photo) · Gitte's three 4471 cards back in the right drawer. Three of them → a nissehue for the dog.
// Day 24 (Kirke Hyllinge, Christmas Eve) has the arrest and Maja. Nothing here may happen at the house.
// Other evenings: Rigspolitiet is run by day 22's script (and day 18's), except Stabsrummet.
import { ui } from '../ui.js';
import { state, flag, setFlag, currentDay, save } from '../state.js';
import { sfx } from '../audio.js';
import { refreshDog } from '../art.js';
import * as d9 from './day9.js';
import * as d22 from './day22.js';
import { SUMMERHOUSE } from './day21.js';

const T = 16;
const N = () => state.name || 'kriminalassistent';
const D = () => state.dog?.name || 'Hunden';
const DOG = () => `${D()} 🐾`;
const KASPER = 'Kasper', OLE = 'Ole (vagtmester)', BOSS = 'Birgitte Krogh', GITTE = 'Gitte (arkivar)', DORTE = 'Dorte (reception)', HASSAN = 'Hassan', HB = 'Henrik Bach';
const solved = () => !!state.solved[23];
const f = (k) => solved() || flag(`d23_${k}`);
const sq = (k) => flag(`d23_${k}`);
const set = (k) => setFlag(`d23_${k}`);
const today = () => currentDay() === 23 && !solved();
const sayT = (...a) => ui.say(...a).then(() => true);
const px = (t) => t * T + 8;
const pick = (l) => l[Math.floor(Math.random() * l.length)];
const ini = () => (N()[0] || 'Z').toUpperCase();

const MAIN = ['ankomst', 'brief', 'kasp', 'hassan', 'log', 'kilder', 'lokke', 'ting', 'matr', 'varme', 'sms', 'svar', 'plan', 'end'];
const SIDE_FLAGS = ['star_ask', 'stargot', 'star', 'stamp_ask', 'stampgot', 'stamp', 'foto_ask', 'fotot', 'foto', 'kort_ask', 'kort', 'dognisse'];
export const ALL_FLAGS = [...MAIN, ...SIDE_FLAGS].map((k) => `d23_${k}`);
const SIDE = ['star', 'stamp', 'foto', 'kort'];
const sideDone = () => SIDE.filter((k) => sq(k)).length;
const threadA = () => f('kilder');
const threadB = () => f('varme');
const MINE = ['stab'];
const old = () => !today() && !MINE.includes(A);

export const music = null;
export function onPlace(placeId) { d22.onPlace?.(placeId); }
export const NPCS = {
  get outside() { return today() ? [] : d22.NPCS.outside; },
  gaard: [{ id: 'ole', name: OLE, x: 10, y: 12, dir: 'right' }],
  kaelder: [{ id: 'kasper', name: KASPER, x: 3, y: 5, dir: 'down' }],
  arkiv: [{ key: 'gitte', id: 'gitte', name: GITTE, x: 16, y: 9, dir: 'down' }],
  inside: [
    { id: 'dorte', name: 'Dorte (reception)', x: 4, y: 10, dir: 'down' },
    { id: 'birgitte', name: 'Vicepolitiinspektør Krogh', x: 17, y: 3, dir: 'left' },
  ],
  get stab() { return today() ? [{ key: 'hassan', id: 'hassan', name: HASSAN, x: 11, y: 5, dir: 'left' }] : []; },
  get skov() { return d22.NPCS.skov; },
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
  if (!today()) return old() ? d22.hudText?.() ?? null : null;
  let s;
  if (!f('brief')) s = 'Krogh venter på sit kontor';
  else if (threadA() && threadB()) s = 'Gå til Krogh: planen for i morgen';
  else {
    const a = !f('hassan') ? 'Hassan i Stabsrummet (trappen ved Kroghs kontor)' : !f('log') ? 'Kaspers computer: læser Henrik med?' : 'Stabsrummet: mødebordet – hvem fortalte ham det?';
    const b = !f('ting') ? 'Kaspers computer: tingbogen' : !f('matr') ? 'Kaspers whiteboard: matrikelkortet' : 'Stabsrummet: Hassans drone';
    s = !threadA() && !threadB() ? (A === 'kaelder' ? b : a) : !threadA() ? a : b;
  }
  const prog = f('brief') ? ` · <span class="d22-hudwall"><i class="${threadA() ? 'on' : ''}">🔑 kilden</i><i class="${threadB() ? 'on' : ''}">🏠 huset</i></span>` : '';
  const side = f('brief') && sideDone() < 4 ? ` · sidemissioner ${sideDone()}/4` : '';
  return `<span class="tag">Dag 23</span> · Sommerhuset &nbsp;<span class="hud-where">➜ ${s}${prog}${side}</span>`;
}
export function areaName() { return null; }

// ================= arriving =================
export function onEnter(area, scene) {
  A = area; SC = scene;
  if (old()) { B = {}; return d22.onEnter(area, scene); }
  if (today() && ['gaard', 'kaelder', 'arkiv'].includes(area)) d9.onEnter(`pg23_${area}`, scene, () => setup(area, scene));
  else B = {};
  texs(scene);
  if (area === 'inside' && today() && !f('ankomst')) whenFree(scene, 1200, async () => {
    set('ankomst');
    await ui.talk([
      [null, 'Rigspolitiet, den 23. december. Lille juleaftensdag. Afdelingen er pyntet til en fest, ingen har tid til.'],
      [null, 'Dorte har sat en skål med pebernødder på disken og et skilt: "TAG. DET ER JUL." Ingen har taget nogen.'],
      [null, 'Krogh står i døren til sit kontor. Hun har den samme trøje på som i går.'],
    ]);
  });
  if (area === 'stab' && today() && !f('hassan')) whenFree(scene, 800, async () => {
    await ui.talk([
      [null, 'Stabsrummet. En lang mødebordsplade, en væg af skærme og en udsigt over Polititorvets juletræ. Det lugter af ny kaffe.'],
      [null, 'Hassan står ved vinduet med armene over kors. Han vender sig ikke om med det samme.'],
    ]);
  });
  if (area === 'kaelder' && today() && f('brief') && !sq('kasp')) whenFree(scene, 700, async () => {
    setFlag('d23_kasp');
    await ui.talk([
      [null, 'Kasper har hængt en papirjulestjerne op over sine skærme. Den hænger skævt. Han har ikke opdaget det.'],
      [KASPER, `${N()}. Krogh har givet mig to opgaver og sagt "så hurtigt som muligt" to gange. Tingbogen og matrikelkortet er klar. Og så sagde hun noget om et login.`, 'kasper'],
    ]);
  });
  if (today() && f('brief') && (threadA() || threadB()) && !f('sms')) whenFree(scene, 2500, henrikSms);
  if (today() && sideDone() >= 3 && !sq('dognisse')) whenFree(scene, 1500, giveHue);
}

function setup(area, scene) {
  const { obj, img } = d9.duo, S = d9.duo.S;
  texs(scene);
  B = { carry: null };
  const zOnly = (ids) => { for (const it of scene.interactables) if (ids.includes(it.id)) { it.who = 'z'; S.objs.push(it); } };
  B.mouth = scene.add.image(0, 0, 'd23_star').setDepth(40).setVisible(false);
  if (area === 'gaard') {
    zOnly(['pg_kdoor', 'pg_adoor', 'pg_tree', 'pg_face', 'pg_snow']);
    S.bones.push({ x: 8, y: 15, f: 'd23_stargot' });
    obj('d23_star', 8, 15, 'Noget, der glimter', { who: 'dog', when: () => S.sniff && sq('star_ask') && !sq('stargot') });
    if (sq('star')) B.top = img('d23_star', 13 * T + 8, 11 * T - 92, 30);
  }
  if (area === 'kaelder') zOnly(['lab_pc', 'lab_mix', 'lab_reel', 'lab_board', 'lab_clock', 'lab_poster', 'lab_rack', 'lab_locker', 'lab_coffee', 'lab_tree', 'lab_sofa', 'lab_table', 'lab_boxes']);
  if (area === 'arkiv') zOnly(['ar_kartotek', 'ar_shelf', 'ar_desk', 'ar_lamp', 'ar_coffee', 'ar_tree', 'ar_plant']);
  S.ribbons = () => [];
  S.tick = () => {
    const d = S.d; if (!d) return;
    if (B.carry) B.mouth.setTexture(`d23_${B.carry}`).setPosition(d.x + (d.dir === 'left' ? -5 : 5), d.y + 3).setDepth(d.depth + 0.001).setVisible(d.visible);
    else B.mouth.setVisible(false);
  };
}
function texs(scene) {
  const make = (key, w, h, list) => { if (scene.textures.exists(key)) return; const t = scene.textures.createCanvas(key, w, h), g = t.getContext(); for (const [x, y, ww, hh, c] of list) { g.fillStyle = c; g.fillRect(x, y, ww, hh); } t.refresh(); };
  make('d23_star', 9, 9, [[4, 0, 1, 9, '#f2c94e'], [0, 4, 9, 1, '#f2c94e'], [3, 2, 3, 5, '#f2c94e'], [2, 3, 5, 3, '#f2c94e'], [4, 3, 1, 3, '#fff3b0'], [1, 1, 1, 1, '#f2c94e'], [7, 1, 1, 1, '#f2c94e'], [1, 7, 1, 1, '#f2c94e'], [7, 7, 1, 1, '#f2c94e']]);
}

export function gated(door) { return old() ? !!d22.gated?.(door) : false; }
export async function gate(scene, target) { return old() ? d22.gate(scene, target) : true; }

// ================= interaction =================
export async function interact(id, ctx) {
  START = ctx.startLevel;
  if (old()) {
    if (solved() && id === 'kasper') return sayT(KASPER, pick(['HBA4471 er lukket nu. Jeg lukkede den selv. Det var det bedste klik i mit liv.', 'Jeg har printet varmebilledet ud. Den lille, varme plet i annekset. Jeg kan ikke lade være med at kigge på den.', `Sig til ${D()}, at den har en fan i kælderen.`]), 'kasper');
    if (solved() && id === 'gitte') return sayT(GITTE, pick(['De tre kort med 4471 ligger i den rigtige skuffe igen. Alfabetisk efter år. Som de skal.', 'Fyrre år, og så skulle der en hund til at få mig til at grine hernede.']), 'gitte');
    return d22.interact(id, ctx);
  }
  const dog = d9.duo.isDog?.() && d9.duo.S?.scene === ctx.scene;
  if (id === 'd9_zille') return d9.interact(id, ctx);
  if (await side(id, dog, ctx)) return true;
  if (dog) return sayT(DOG(), pick(['Snus. Det lugter af jul og nervøse mennesker.', 'Interessant. Men i morgen skal jeg finde én bestemt lugt. Lavendel og te.', 'Jeg gemmer mine kræfter til i morgen.']));
  if (!today()) return stabRevisit(id);
  switch (id) {
    case 'birgitte': return krogh(ctx);
    case 'hassan': return hassan(ctx);
    case 'kasper': return kasper();
    case 'ole': return ole();
    case 'gitte': return gitte();
    case 'dorte': return dorte();
    case 'lab_pc': return labPc();
    case 'lab_board': return labBoard();
    case 'st_table': return stabTable();
    case 'st_screens': return screens();
    case 'st_cab': return sayT(null, 'Et skab med "BEREDSKAB" på døren. Indeni: skudsikre veste, lommelygter og en kasse med juleknas, som nogen har gemt her.');
    case 'st_pc': return sayT(null, f('lokke') ? 'Computeren. I sagssystemet står en ny notits: "Sagen i bero til 27/12. Efterforskeren holder juleferie." Den er løgn fra ende til anden.' : 'Computeren. Sagssystemet er åbent: "Sag 4417/26 · Maja Lund · savnet".');
    case 'st_coffee': return sayT(null, 'Kaffemaskinen i Stabsrummet er ny. Den har en skærm. Den spørger, om du vil have "en oplevelse". Du vil have kaffe.');
    case 'st_desk': return sayT(null, 'Et skrivebord med et kort over Isefjorden og Roskilde Fjord, sat fast med tape i hjørnerne.');
    case 'st_win': return sayT(null, 'Udsigt over Polititorvet. Juletræet blinker. Et sted mod vest, bag sneen, ligger en fjord med is på.');
    case 'st_plant': return sayT(null, 'En julestjerne i en potte med et lille skilt: "HASSANS. RØR IKKE." Han har passet den siden 1. december.');
    case 'desk': return sayT(null, 'Dit skrivebord. Kaktussen har fået en lille nissehue på. Det var ikke dig.');
    case 'board': return sayT(null, 'Opslagstavlen. Henriks julekort er væk. Der hvor det hang, sidder en tom tegnestift.');
    case 'coffee': return sayT(null, 'Kaffeautomaten. Den har været meget brugt i nat.');
    case 'xmastree': return sayT(null, 'Afdelingens juletræ. Under det: tre pakker med "PAKKELEG" på. De er fundet. De ligger der bare, fordi det ser hyggeligt ud.');
    case 'window': return sayT(null, 'Sneen er holdt op. Himlen over København er helt klar. Det bliver koldt i nat. Isen bliver tykkere.');
    case 'lab_table': return sayT(null, 'Arbejdsbordet. Pennen, handskerne og julekortet ligger i plasticlommer. Kasper har lagt dem på række, som om de var familiebilleder.');
    case 'lab_mix': return sayT(null, 'Lydbordet. "LOTTE LEVER". Filen har ikke flyttet sig.');
    case 'lab_reel': return sayT(null, 'Båndoptageren står stille.');
    case 'lab_clock': return sayT(null, 'Fire minutter i kælder-tid. I morgen er det juleaften.');
    case 'lab_poster': return sayT(null, '"LYD ER ET BEVIS". "DNA OGSÅ (sagde Krogh)". Og nu, med en tredje skrift: "OG VARME (sagde Hassan)".');
    case 'lab_rack': return sayT(null, 'Serverne. Én af dem viser en log, der bliver ved med at rulle.');
    case 'lab_gap': return sayT(null, 'Sprækken bag serverne. Tom.');
    case 'lab_locker': return sayT(null, 'Bevisskabene: "BACH, H." fylder nu to hylder.');
    case 'lab_coffee': return sayT(null, 'Kaspers kaffemaskine er stadig død. Der står en kop fra automaten ved siden af den.');
    case 'lab_tree': return sayT(null, 'Det lille juletræ. Den grønne LED til Lotte lyser.');
    case 'lab_sofa': return sayT(null, 'Sofaen. Kaspers sovepose og et tæppe, der lugter af hund.');
    case 'lab_boxes': return sayT(null, 'Kasserne. "BESLAG 2026" og "JULEPYNT – IKKE BESLAG". Begge står åbne.');
    case 'ar_kartotek': return sayT(null, 'Kartoteket. Skuffen 4400–4499 har en rød prik.');
    case 'ar_desk': return sayT(null, 'Gittes skrivebord. Ferielisten fra 2006 ligger i sin plasticlomme.');
    case 'pg_adoor': return sayT(null, 'Personalearkivets dør. Lampen over den lyser gult.');
    case 'pg_kdoor': return sayT(null, 'Kaspers kælderdør.');
    case 'pg_tree': return sayT(null, sq('star') ? 'Juletræet i Rundgården – med en guldstjerne i toppen igen.' : 'Juletræet i Rundgården. Toppen er tom. Noget mangler.');
    case 'pg_face': return sayT(null, 'Vinduerne over søjlerne. Der er lys i Stabsrummet på tredje sal.');
    case 'pg_snow': return sayT(null, 'En snebunke. Den er frosset hård i nat.');
  }
  return false;
}
async function stabRevisit(id) {
  switch (id) {
    case 'st_screens': return sayT(null, f('varme') ? 'Skærmvæggen er slukket. På den midterste hænger et udprint af varmebilledet: en lille, varm plet i annekset.' : 'Skærmvæggen er slukket.');
    case 'st_table': return sayT(null, 'Mødebordet. Kroghs notesbog ligger stadig der, lukket.');
    case 'st_pc': return sayT(null, 'Computeren. Sagssystemet.');
    case 'st_cab': return sayT(null, 'Beredskabsskabet. To veste mangler.');
    case 'st_coffee': return sayT(null, 'Den nye kaffemaskine. Den vil stadig give dig "en oplevelse".');
    case 'st_desk': return sayT(null, 'Kortet over fjorden. En rød cirkel nord for Kirke Hyllinge.');
    case 'st_win': return sayT(null, 'Udsigt over Polititorvet.');
    case 'st_plant': return sayT(null, 'Hassans julestjerne.');
  }
  return false;
}

// ================= Krogh =================
async function krogh(ctx) {
  if (!f('brief')) {
    await ui.talk([
      [BOSS, `${N()}. Kom ind. Luk døren.`, 'birgitte'],
      [BOSS, 'Anklageren har skrevet under. Henrik Bach er sigtet. Det er det, vi har arbejdet for i tre uger. Og jeg kan ikke glæde mig, fordi vi ikke ved, hvor han er. Eller hvor hun er.', 'birgitte'],
      [BOSS, 'To ting i aften. Den første er huset: "Birthe Holst, sommerhuset 1989". Hvis det står i hendes navn, står det i tingbogen. Kasper har den åben.', 'birgitte'],
      [BOSS, 'Den anden … plager mig. Hver gang du var et sted, vidste han det. "Hassan siger." "Krogh siger." Nogle af de gange var det mig. Jeg vil vide, hvilke der ikke var.', 'birgitte'],
      [BOSS, 'Hassan venter oppe i Stabsrummet. Trappen er her i hjørnet. Spørg ham. Og vær ikke blid.', 'birgitte'],
    ]);
    set('brief'); sfx('clue');
    ui.toast('To spor i aften: 🔑 hvem fortalte Henrik det? (Hassan i Stabsrummet) · 🏠 sommerhuset (Kaspers kælder). Trappen til Stabsrummet er nederst til højre.', 7500);
    return true;
  }
  if (!threadA() || !threadB()) return sayT(BOSS, pick([`${threadA() ? 'Huset' : threadB() ? 'Kilden' : 'Huset og kilden'}. Jeg sidder her. Jeg har ikke tænkt mig at gå hjem.`, 'Henrik har ikke ringet i dag. Det er værre end når han ringer.', 'Lotte har ringet til Hassan to gange. Hun spørger, om vi har fundet hende. Jeg har sagt: snart.']), 'birgitte');
  if (!f('plan')) return plan(ctx);
  return finish(ctx);
}

// ================= Hassan =================
async function hassan(ctx) {
  if (!f('brief')) return sayT(HASSAN, 'Krogh vil tale med dig først. Hun har siddet derinde siden seks.', 'hassan');
  if (!f('hassan')) {
    await ui.talk([
      [N(), 'Hassan. Henrik har skrevet til mig flere gange: "Hassan siger, I har fundet noget på Lærkevej." "Hassan siger, du er taget til Jylland."'],
      [null, 'Hassan vender sig om. Han ser ikke vred ud. Han ser træt ud.'],
      [HASSAN, 'Jeg har aldrig talt med ham.', 'hassan'],
      [HASSAN, 'Ikke i telefon. Ikke på sms. Ikke på en bænk. Jeg har mødt Henrik Bach én gang, til en reception i 2015. Han gav mig hånden og sagde: "Nå, du er ham den nye." Det er det.', 'hassan'],
      [HASSAN, 'Han har brugt mit navn. Fordi det lød troværdigt. Fordi du ville tro på det.', 'hassan'],
      [N(), 'Så hvor vidste han det fra?'],
      [HASSAN, 'Krogh har lagt sin notesbog på bordet. Alt, hvad hun har fortalt ham. Og Kasper siger, han vil tjekke noget i systemet. Han lød bange.', 'hassan'],
    ]);
    set('hassan'); sfx('clue');
    ui.toast('Kroghs notesbog ligger på mødebordet. Kasper vil tjekke noget i sagssystemet (Kaspers computer).', 6000);
    return true;
  }
  if (f('varme')) return sayT(HASSAN, pick(['Dronen er landet. Batteriet er tomt. Jeg er ikke.', 'Jeg kører dig i morgen. Kl. 05:30. Jeg har vinterdæk og termokande.', `Hun lever, ${N()}. Det er det eneste, der tæller.`]), 'hassan');
  if (f('matr')) return screens();
  return sayT(HASSAN, pick(['Dronen står klar ved Lyndby. Piloten venter bare på et matrikelnummer.', 'Find huset. Så flyver vi over det. Højt, og uden lys.', 'Jeg har aldrig været så glad for at blive brugt som undskyldning. Det er løgn.']), 'hassan');
}

// ================= Kasper =================
async function kasper() {
  if (!f('brief')) return sayT(KASPER, 'Krogh først. Hun sagde "før ALT andet".', 'kasper');
  if (f('hassan') && !f('log')) return sayT(KASPER, 'Hvis han har læst med, så har han et login. Min computer. Kom.', 'kasper');
  if (!f('ting')) return sayT(KASPER, 'Tingbogen er åben på min computer. Birthe Holst. Hun kan have ejet et hus i fyrre år uden at nogen har kigget.', 'kasper');
  if (!f('matr')) return sayT(KASPER, 'Matrikelkortet hænger på whiteboardet. Find 14ø. Og pas på – de har brugt alle bogstaver i alfabetet derude. Også de mærkelige.', 'kasper');
  return sayT(KASPER, pick(['14ø. Jeg kommer til at drømme om det tal.', 'Hvis I skal derud i morgen, så tag mig med. … Nej. Lad være. Jeg bliver her og holder øje med hans login.', `Den lille varme plet. ${N()}, den lille varme plet.`]), 'kasper');
}

// ================= PUZZLE 1 · his login =================
function loginModal() {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>POLSAG · brugeropslag</h2>
      <div class="sub">Kasper: "Alle i politiet har et login til sagssystemet: <b>tre bogstaver for navnet + tjenestenummer</b>. Når man går på pension, bliver det lukket. Det burde det i hvert fald."</div>
      <div class="d23-users"><div>KAA2291 <span>Kasper Aagaard</span></div><div>BKR1104 <span>Birgitte Krogh</span></div><div>HHA6702 <span>Hassan Haddad</span></div><div>PRA2207 <span>Poul Rask (lukket 2019)</span></div></div>
      <div class="d23-login"><span>Brugernavn:</span><input class="u" maxlength="10" autocomplete="off" spellcheck="false"><button class="btn small go">Slå op</button></div>
      <div class="d23-logout"></div>
      <div class="cf-feedback d23-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button></div>`, 'd22-modal d22-wide');
    const box = m.box, $ = (q) => box.querySelector(q), inp = $('.u');
    box.addEventListener('keydown', (e) => e.stopPropagation());
    let tries = 0;
    const go = () => {
      const v = inp.value.trim().toUpperCase().replace(/\s/g, '');
      sfx('tick');
      if (v === 'HBA4471') {
        sfx('solved');
        $('.d23-logout').innerHTML = `<div class="d23-user"><b>HBA4471 · Bach, Henrik</b> · Vestegnens Politi · <span class="hot">STATUS: AKTIV</span> <small>(skulle være lukket ved pension 31.05.2016)</small></div>
          <table class="d23-log"><tr><th>Dato</th><th>Kl.</th><th>Hvad han åbnede</th><th>Fra</th></tr>
          <tr><td>17/12</td><td>23:58</td><td>Første login siden 2016 · Sag 4417/26 Maja Lund · forside, døgnrapporter</td><td>mobilnet, Lyndby</td></tr>
          <tr><td>18/12</td><td>22:41</td><td>Kendelse: carport, Skovbrynet 7 (P. Rask) · bilag: udskrivningsbrev, hofteoperation</td><td>mobilnet, Lyndby</td></tr>
          <tr><td>19/12</td><td>16:58</td><td>Rejseanmodning: København H → Herning, 19/12</td><td>mobilnet, Lyndby</td></tr>
          <tr><td>20/12</td><td>21:12</td><td>Sag 4417/26 · forside (ingen nye notater)</td><td>mobilnet, Lyndby</td></tr>
          <tr><td>21/12</td><td>22:30</td><td>Sag 4417/26 · forside (ingen nye notater)</td><td>mobilnet, Lyndby</td></tr></table>`;
        $('.d23-fb').innerHTML = '<b>Han har læst med.</b> Med sit gamle login, der aldrig blev lukket.';
        const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
        return;
      }
      tries++; sfx('wrong');
      $('.d23-fb').innerHTML = v.includes('4471') ? '❌ Ingen bruger med det navn. Nummeret er rigtigt – men hvilke tre bogstaver?' : /^[A-ZÆØÅ]{3}\d{4}$/.test(v) ? '❌ Ingen bruger med det navn.' : `❌ Formatet er tre bogstaver og fire tal.${tries >= 2 ? ' Hans tjenestenummer fandt du i arkivet i går.' : ''}`;
      if (tries >= 3) $('.d23-fb').innerHTML += ' Kasper: "Kig på de andre: Kasper AAgaard = KAA. Birgitte KRogh = BKR."';
    };
    $('.go').onclick = go;
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    const key = (e) => { if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = (ok) => { window.removeEventListener('keydown', key, true); m.close(); resolve(ok); };
    $('.close').onclick = () => end(false);
    setTimeout(() => inp.focus(), 50);
  });
}

// ================= PUZZLE 3 · Tingbogen =================
const BIRTHES = [
  { b: '04.11.1962', p: 'Ejerlejlighed · Frederiks Allé 41, 8000 Aarhus C', y: '2004' },
  { b: '21.03.1951', p: 'Landbrug · Hjerk, 7860 Spøttrup', y: '1979' },
  { b: '12.03.1951', p: 'Sommerhusgrund · matr. nr. 14ø, Lyndby By, Lyndby · 1.240 m² · ved Roskilde Fjord', y: '1987', note: 'Ejer død 03.04.2020 · dødsboet aldrig skiftet', right: true },
  { b: '30.06.1949', p: 'Parcelhus · Rolighedsvej 12, 4700 Næstved', y: '1981' },
  { b: '12.03.1971', p: 'Sommerhus · Skansehagevej 3, 4581 Rørvig (Isefjorden)', y: '2012' },
];
function tingbog() {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>Tingbogen · søg på ejer</h2>
      <div class="sub">Navn: <b>Birthe Holst</b>. 5 personer ejer eller har ejet fast ejendom. Hvilken er Henriks kone? <span class="d22-small">(Tavlen [T] har det, du fandt i motorregistret i går.)</span></div>
      <table class="d23-ting"><tr><th>Ejer</th><th>Født</th><th>Ejendom</th><th>Købt</th><th></th></tr>${BIRTHES.map((x, i) => `<tr><td>Birthe Holst</td><td>${x.b}</td><td>${x.p}</td><td>${x.y}</td><td><button class="btn small ghost pk" data-i="${i}">Vælg</button></td></tr>`).join('')}</table>
      <div class="cf-feedback d23-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button></div>`, 'd22-modal d22-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    let tries = 0;
    box.querySelectorAll('.pk').forEach((b) => b.onclick = () => {
      const x = BIRTHES[+b.dataset.i];
      if (!x.right) {
        tries++; sfx('wrong');
        $('.d23-fb').innerHTML = x.b === '12.03.1971' ? '❌ Samme dag, forkert år. Og Rørvig ligger ved Isefjorden – masten var ved Roskilde Fjord.' : x.b === '21.03.1951' ? '❌ Tæt på – men dag og måned er byttet om.' : `❌ Forkert fødselsdato. ${tries >= 2 ? 'CPR-nummeret fra motorregistret: 120351-xxxx = 12. marts 1951.' : 'Hvad stod der i hendes CPR-nummer?'}`;
        return;
      }
      sfx('solved');
      $('.d23-ting').outerHTML = `<div class="d22-card ok"><div class="d22-cardh">Tingbogen · matr. nr. 14ø, Lyndby By, Lyndby</div><p><span>Ejer:</span> Birthe Holst, f. 12.03.1951 (CPR 120351-xxxx)</p><p><span>Type:</span> Sommerhusgrund, 1.240 m², bebygget 1962 · anneks 1974</p><p><span>Købt:</span> 1987 · <span>Status:</span> ${x.note}</p><p><span>Ingen adresse i registret</span> – kun et matrikelnummer.</p></div>`;
      $('.d23-fb').innerHTML = '<b>Fundet.</b> Et sommerhus ved Roskilde Fjord – nord for Kirke Hyllinge. Inden for mastens fire kilometer.';
      const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
    });
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = (ok) => { window.removeEventListener('keydown', key, true); m.close(); resolve(ok); };
    $('.close').onclick = () => end(false);
  });
}

async function labPc() {
  if (!f('brief')) return sayT(null, 'Kaspers skærme. Katten i rumdragten har fået en nissehue på.');
  const canLog = f('hassan') && !f('log'), canTing = !f('ting');
  let c = canLog ? 0 : canTing ? 1 : -1;
  if (canLog && canTing) c = await ui.choose(N(), 'Kaspers computer. Hvad vil du slå op?', ['Sagssystemet: har Henrik et login?', 'Tingbogen: Birthe Holst', 'Ingenting lige nu']);
  if (c === 0) {
    await ui.talk([
      [KASPER, 'Okay. Hvis Henrik har læst med i sagen, gør han det ikke gennem Krogh. Han gør det gennem POLSAG. Med et login.', 'kasper'],
      [KASPER, 'Pensionisters logins bliver lukket automatisk. … Medmindre nogen glemte det. Det sker. Det sker meget mere, end nogen tør sige højt.', 'kasper'],
    ]);
    if (!await loginModal()) return true;
    set('log');
    await ui.talk([
      [KASPER, 'HBA4471. Aktiv. I ti år har ingen lukket den. Og den 17. december klokken to minutter i midnat logger han ind for første gang siden 2016.', 'kasper'],
      [N(), 'Den 17. Krogh holdt op med at fortælle ham noget den dag. "Sig det ikke til nogen."'],
      [KASPER, 'Og fra Lyndby. Mobilnettet ved Lyndby. Hver aften.', 'kasper'],
      [KASPER, 'Skal jeg lukke den? … Nej. Sig det ikke. Gå op og vis det til Krogh og Hassan først. Jeg rører ikke ved noget.', 'kasper'],
    ]);
    ui.toast('Adgangsloggen er hængt på tavlen [T]. Stabsrummet: mødebordet – læg det hele ved siden af hinanden.', 6000);
    return true;
  }
  if (c === 1) {
    if (!await tingbog()) return true;
    set('ting');
    await ui.talk([
      [KASPER, '14ø. Lyndby. Den har stået i en død kvindes navn i seks år, og ingen har set på den.', 'kasper'],
      [KASPER, 'Men der er ingen adresse. Bare et matrikelnummer. Derude har de grusveje uden navne og huse uden numre. Jeg har hængt matrikelkortet op på whiteboardet.', 'kasper'],
    ]);
    ui.toast('Kaspers whiteboard: find matrikel 14ø på kortet.', 5000);
    return true;
  }
  if (c === 2) return true;
  return sayT(null, f('ting') && f('log') ? 'Kaspers skærm: HBA4471 · AKTIV. Og i et andet vindue: matr. nr. 14ø, Lyndby By.' : 'Kaspers skærme. Tingbogen står åben: Birthe Holst · matr. 14ø.');
}

// ================= PUZZLE 4 · the cadastral map =================
// plots: [label, x, y, w, h, kind] – 14ø is the one with a jetty, a flagpole and a red roof
const PLOTS = [
  ['14a', 40, 40, 70, 60], ['14ab', 115, 38, 72, 62], ['14æ', 192, 42, 66, 58], ['14o', 262, 40, 66, 60],
  ['41ø', 40, 108, 70, 64], ['14ö', 115, 106, 72, 66], ['14ø', 192, 104, 66, 70, 'right'], ['14oe', 262, 108, 66, 62],
  ['14øa', 40, 180, 70, 60], ['14b', 115, 178, 72, 62], ['14ae', 192, 182, 66, 58], ['4ø', 262, 178, 66, 64],
];
function matrMap() {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>Matrikelkortet · Lyndby By</h2>
      <div class="sub">Grusveje uden navne, huse uden numre. Find matrikel <b>14ø</b> – og pas på bogstaverne.</div>
      <div class="d23-matr"><svg viewBox="0 0 400 260" class="d23-map"><rect width="400" height="260" fill="#efe9d8"/>
        <path d="M340 0C360 60 330 120 352 170S338 240 360 260H400V0Z" fill="#9ec4dc"/><path d="M340 0C360 60 330 120 352 170S338 240 360 260" stroke="#6a9ab8" stroke-width="2" fill="none"/>
        <text x="372" y="130" font-size="11" fill="#3a6a88" transform="rotate(90 372 130)">ROSKILDE FJORD</text>
        <path d="M30 103H336M30 175H336M188 30V250" stroke="#d6c8a4" stroke-width="5"/>
        ${PLOTS.map(([l, x, y, w, h], i) => `<g class="d23-plot" data-p="${i}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f7f2e4" stroke="#8a7a5a" stroke-width="1.2"/><rect x="${x + w / 2 - 9}" y="${y + h / 2 - 8}" width="18" height="12" fill="#d9cfb6"/><text x="${x + w / 2}" y="${y + 14}" font-size="12" text-anchor="middle" fill="#3a3020">${l}</text></g>`).join('')}
      </svg><div class="d23-side"><p class="d22-hint">Klik på grunden.</p></div></div>
      <div class="cf-feedback d23-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button></div>`, 'd22-modal d22-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    let found = false, tries = 0;
    box.querySelectorAll('.d23-plot').forEach((g) => g.onclick = () => {
      if (found) return;
      const [l, , , , , kind] = PLOTS[+g.dataset.p];
      if (!kind) {
        tries++; sfx('wrong');
        $('.d23-fb').innerHTML = `❌ Det er <b>${l}</b>. ${l === '14ö' ? 'Det er et svensk ö, ikke et dansk ø. (Ja, de har prøvet alt derude.)' : l === '41ø' || l === '4ø' ? 'Kig på tallet.' : l.startsWith('14o') || l === '14æ' || l === '14ae' ? 'Tæt på – men det er ikke et ø.' : 'Kig efter et ø, helt alene efter 14.'}`;
        return;
      }
      found = true; sfx('tick'); g.classList.add('ok');
      $('.d23-side').innerHTML = `<div class="d23-pics"><div class="d23-aerial"><svg viewBox="0 0 160 120"><rect width="160" height="120" fill="#e9eef0"/><path d="M118 0C130 40 112 80 126 120H160V0Z" fill="#9ec4dc"/><rect x="40" y="44" width="34" height="22" fill="#a8382c"/><rect x="40" y="44" width="34" height="4" fill="#7a261e"/><rect x="20" y="78" width="16" height="12" fill="#8a8f99"/><path d="M84 40V24" stroke="#5a5a5a" stroke-width="1.5"/><path d="M74 58H124" stroke="#7a5a3a" stroke-width="4"/><rect x="40" y="90" width="22" height="12" fill="#cfd8e0"/><text x="51" y="99" font-size="7" text-anchor="middle" fill="#5a6a7a">bil?</text></svg><div class="d22-small">Luftfoto · vinter 2025</div></div>
        ${SUMMERHOUSE}</div>
        <p>Hvad har luftfotoet og fotoet fra 1989 tilfælles? Vælg <b>tre</b>.</p>
        <div class="d23-feat">${[['roof', 'Rødt hus'], ['pool', 'Swimmingpool'], ['flag', 'Flagstang'], ['mill', 'Vindmølle'], ['jetty', 'Bådebro ud i fjorden'], ['garage', 'Dobbeltgarage']].map(([k, t]) => `<button class="btn small ghost ft" data-k="${k}">${t}</button>`).join('')}</div>`;
      const sel = new Set();
      box.querySelectorAll('.ft').forEach((b) => b.onclick = () => {
        const k = b.dataset.k; if (sel.has(k)) sel.delete(k); else sel.add(k); b.classList.toggle('on', sel.has(k)); sfx('click');
        const right = ['roof', 'flag', 'jetty'];
        if (sel.size === 3) {
          if (right.every((r) => sel.has(r))) {
            sfx('solved');
            $('.d23-fb').innerHTML = '<b>Det er huset.</b> Et rødt træhus med flagstang og bådebro – det samme som i 1989. Annekset bagved er nyt siden fotoet.';
            const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
          } else { sfx('wrong'); $('.d23-fb').innerHTML = '❌ Ikke helt. Kig på begge billeder igen: hvad står der i både 1989 og 2025?'; }
        }
      });
    });
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = (ok) => { window.removeEventListener('keydown', key, true); m.close(); resolve(ok); };
    $('.close').onclick = () => end(false);
  });
}
async function labBoard() {
  if (!f('brief')) return sayT(null, 'Kaspers whiteboard. "HB = 6/6" og en lille krone.');
  if (!f('ting')) return sayT(KASPER, 'Matrikelkortet er klar, men jeg ved ikke, hvilket nummer vi leder efter endnu. Tingbogen først – min computer.', 'kasper');
  if (f('matr')) return sayT(null, 'Matrikelkortet. 14ø har en rød ring. Kasper har tegnet en lille hund ved siden af.');
  if (!await matrMap()) return true;
  set('matr');
  await ui.talk([
    [N(), 'Matrikel 14ø. Det røde hus ved fjorden. Det er der, han er.'],
    [KASPER, 'Hassan har en drone klar ved Lyndby. Med varmekamera. Den kan flyve over i 120 meters højde – han hører den ikke engang.', 'kasper'],
    [KASPER, 'Gå op til Hassan. Jeg sender ham nummeret nu.', 'kasper'],
  ]);
  ui.toast('Stabsrummet: Hassans drone på skærmvæggen.', 5000);
  return true;
}

// ================= PUZZLE 5 · the drone: thermal =================
const HOT = [
  { id: 'chim', x: 150, y: 70, r: 12, ans: 'ovn' },
  { id: 'win', x: 120, y: 112, r: 11, ans: 'sidder' },
  { id: 'anneks', x: 250, y: 150, r: 10, ans: 'ligger' },
  { id: 'car', x: 92, y: 190, r: 16, ans: 'bil' },
  { id: 'nabo', x: 330, y: 60, r: 14, ans: 'tom' },
];
const LABELS = { ovn: 'Brændeovnen er tændt', sidder: 'Et menneske, der sidder op', ligger: 'Et menneske, der ligger stille', bil: 'Bilen – kold, har holdt længe', tom: 'Et tomt sommerhus' };
function thermal() {
  return new Promise((resolve) => {
    const got = {};
    const m = ui.modal(`<h2>Drone · varmekamera · 120 m</h2>
      <div class="sub">Direkte fra Lyndby. Hvidt og gult er varmt, blåt er koldt. Klik på hver plet, og sig, hvad det er.</div>
      <div class="d23-therm"><svg viewBox="0 0 400 240" class="d23-thsvg"><defs><radialGradient id="hg"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23a"/><stop offset=".7" stop-color="#e8402a"/><stop offset="1" stop-color="#6a1a6a" stop-opacity="0"/></radialGradient><radialGradient id="wg"><stop offset="0" stop-color="#ff9a3a"/><stop offset=".6" stop-color="#9a2a6a"/><stop offset="1" stop-color="#2a1a5a" stop-opacity="0"/></radialGradient></defs>
        <rect width="400" height="240" fill="#0a0f3a"/><path d="M300 0C320 70 290 150 312 240H400V0Z" fill="#06092a"/>
        <rect x="90" y="80" width="90" height="60" fill="#2a1f6a" stroke="#4a3a9a"/><rect x="230" y="135" width="44" height="32" fill="#1f1a5a" stroke="#3a3a8a"/><rect x="66" y="176" width="54" height="30" fill="#12164a" stroke="#2a2a6a"/>
        <rect x="310" y="40" width="50" height="40" fill="#10154a" stroke="#22286a"/><path d="M180 112H300" stroke="#141a4a" stroke-width="5"/>
        <circle cx="150" cy="70" r="20" fill="url(#hg)"/><circle cx="120" cy="112" r="14" fill="url(#hg)" opacity=".9"/><ellipse cx="252" cy="151" rx="14" ry="7" fill="url(#wg)"/><rect x="236" y="150" width="4" height="5" fill="#3a5aff"/>
        <ellipse cx="92" cy="190" rx="18" ry="9" fill="#1a2a8a" opacity=".8"/>
        ${HOT.map((h) => `<circle class="d23-hot" data-h="${h.id}" cx="${h.x}" cy="${h.y}" r="${h.r + 6}"/>`).join('')}
        <text x="8" y="232" font-size="10" fill="#7a8ac8">-14 °C · 23.12 · 21:47 · 14ø Lyndby By</text></svg>
        <div class="d23-thlist"><p class="d22-hint">Klik på en plet i billedet.</p></div></div>
      <div class="cf-feedback d23-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button></div>`, 'd22-modal d22-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    const list = () => `${HOT.map((h, i) => `<div class="${got[h.id] ? 'on' : ''}">${i + 1}. ${got[h.id] ? LABELS[got[h.id]] : '?'}</div>`).join('')}`;
    box.querySelectorAll('.d23-hot').forEach((c) => c.onclick = () => {
      const h = HOT.find((x) => x.id === c.dataset.h); if (got[h.id]) return;
      sfx('click');
      box.querySelectorAll('.d23-hot').forEach((x) => x.classList.toggle('sel', x === c));
      $('.d23-thlist').innerHTML = `<p>Hvad er det?</p>${Object.entries(LABELS).map(([k, t]) => `<button class="btn small ghost lb" data-k="${k}">${t}</button>`).join('')}<div class="d23-done">${list()}</div>`;
      box.querySelectorAll('.lb').forEach((b) => b.onclick = () => {
        if (b.dataset.k !== h.ans) {
          sfx('wrong');
          const hint = { chim: 'Det er den varmeste plet – og den sidder på taget.', win: 'Varmt, oprejst og lige inden for vinduet.', anneks: 'Lille, aflangt og lavt. I annekset. Og den lille, kolde, blå firkant ved døren?', car: 'Koldt. Formen af en bil, med sne på taget.', nabo: 'Helt mørkt. Ingen har fyret i det hus i ugevis.' }[h.id];
          $('.d23-fb').innerHTML = `❌ ${hint}`; return;
        }
        got[h.id] = h.ans; sfx('tick'); c.classList.add('ok');
        $('.d23-fb').innerHTML = `✓ ${LABELS[h.ans]}.`;
        $('.d23-thlist').innerHTML = `<p class="d22-hint">Klik på næste plet.</p><div class="d23-done">${list()}</div>`;
        if (Object.keys(got).length === HOT.length) {
          sfx('solved');
          $('.d23-fb').innerHTML = '<b>To mennesker.</b> Én sidder ved vinduet i huset. Én ligger stille i annekset, bag en kold hængelås. Hun bevæger sig. Langsomt. Men hun bevæger sig.';
          const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
        }
      });
    });
    const key = (e) => { e.stopPropagation(); if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = (ok) => { window.removeEventListener('keydown', key, true); m.close(); resolve(ok); };
    $('.close').onclick = () => end(false);
  });
}
async function screens() {
  if (!f('brief')) return sayT(null, 'Skærmvæggen. Et kort over Sjælland og en masse små, grønne prikker.');
  if (f('varme')) return sayT(null, 'Skærmvæggen. Dronen er landet. Det sidste billede står stille: den lille, varme plet i annekset.');
  if (!f('matr')) return sayT(HASSAN, 'Dronen står klar ved Lyndby. Men piloten skal have et matrikelnummer, ellers flyver vi over hundrede tomme sommerhuse.', 'hassan');
  await ui.talk([
    [null, 'Hassan tænder skærmvæggen. Et sort-blåt billede: sne, træer, fjorden som en mørk flade. Og så, langsomt, et hus.'],
    [HASSAN, 'Fjorden er frosset fire meter ud. Alle husene omkring er kolde – ingen bor derude om vinteren. Undtagen ét.', 'hassan'],
  ]);
  if (!await thermal()) return true;
  set('varme');
  await ui.talk([
    [null, 'Ingen siger noget. Hassan rører ved skærmen med en finger, lige dér, hvor den lille plet ligger.'],
    [N(), 'Hun lever.'],
    [HASSAN, 'Hun lever.', 'hassan'],
    [N(), 'Hængelåsen fra Netto. Tæpperne. Suppe til ti dage. Han har haft hende i annekset i over tre uger.'],
    [HASSAN, 'Og han sidder ved vinduet og kigger ud over isen. Hver aften. Han venter på noget.', 'hassan'],
  ]);
  sfx('clue');
  ui.toast(threadA() ? '🏠 Huset er fundet. Gå ned til Krogh: planen for i morgen.' : '🏠 Huset er fundet. Mangler: 🔑 hvem fortalte Henrik det?', 6500);
  return true;
}

// ================= PUZZLE 2 · who told Henrik? =================
const SRC = { krogh: 'Krogh fortalte ham det', hassan: 'Hassan fortalte ham det', system: 'Han læste det i sagssystemet', selv: 'Han var der selv' };
const MSGS = [
  { d: 2, date: '2/12', t: '"… tjek kattekalenderen i køkkenet – Maja skrev alt ned."', a: 'selv', why: 'Kroghs notesbog: før 13/12 sagde hun kun "vi arbejder på det". Loggen starter 17/12. Han kendte køkkenet. Han lagde selv trusselsbrevet i hendes natbord.' },
  { d: 3, date: '3/12', t: '"Spørg gæsterne, om de så en ældre mand med gråt hår nede på gaden."', a: 'selv', why: 'Ingen havde nævnt manden på gaden endnu. Han var manden i den grå bil i busbanen kl. 23:41.' },
  { d: 7, date: '7/12', t: '"Hassan siger, I har fundet noget på Lærkevej … Torben mødtes med hende ved Sandby Strand. I mørke."', a: 'selv', why: 'Hassan har aldrig talt med ham. Han slog selv ruden ind i Majas kælder lørdag nat – og han sad i den mørke bil på P-pladsen ved stranden.' },
  { d: 13, date: '13/12', t: '"Krogh siger, du kigger på kæresten igen."', a: 'krogh', why: 'Kroghs notesbog 13/12: "Fortalt H.B.: Emil undersøges igen."' },
  { d: 14, date: '14/12', t: '"Krogh siger, at I har fundet Majas laptop."', a: 'krogh', why: 'Kroghs notesbog 14/12: "Fortalt H.B.: laptoppen fundet hos Sofie."' },
  { d: 16, date: '16/12', t: '"Krogh siger, du har siddet i Majas kælder hele aftenen."', a: 'krogh', why: 'Kroghs notesbog 16/12: "Fortalt H.B.: koden i kælderen på Lærkevej."' },
  { d: 18, date: '18/12', t: '"Hørte, at I var ude hos Poul Rask i aften. Hoften, ikke?"', a: 'system', why: 'Krogh sagde intet efter 17/12. Loggen 18/12 22:41: kendelsen og udskrivningsbrevet.' },
  { d: 19, date: '19/12', t: '"Hassan siger, du er taget til Jylland i aften?"', a: 'system', why: 'Loggen 19/12 16:58: din rejseanmodning til Herning. Han skrev "Jylland" for at lyde vag.' },
];
const DOCS = {
  hassan: '<b>Hassans forklaring, 23/12</b><p>"Jeg har aldrig talt med Henrik Bach. Ikke i telefon, ikke på sms. Jeg har mødt ham én gang, til en reception i 2015."</p>',
  krogh: '<b>Kroghs notesbog</b><p class="d23-hand">2/12 H.B. ringer, tilbyder hjælp. Siger kun: vi arbejder på det.<br>… (samme hver dag)<br>13/12 Fortalt H.B.: Emil undersøges igen.<br>14/12 Fortalt H.B.: laptoppen fundet hos Sofie.<br>15/12 Fortalt H.B.: Torben renset.<br>16/12 Fortalt H.B.: koden i kælderen på Lærkevej.<br><b>17/12 STOP. Siger intet mere til nogen.</b></p>',
  log: '<b>Kaspers adgangslog · HBA4471</b><p>17/12 23:58 · første login siden 2016 · sagens forside, døgnrapporter<br>18/12 22:41 · kendelse: carport, Skovbrynet 7 · bilag: udskrivningsbrev (hofte)<br>19/12 16:58 · rejseanmodning: København H → Herning<br>20/12, 21/12 · forside, ingen nye notater</p>',
};
function sources() {
  return new Promise((resolve) => {
    const ans = {};
    const m = ui.modal(`<h2>Hvem fortalte Henrik det?</h2>
      <div class="sub">Otte af Henriks beskeder. Tre papirer ligger ved siden af. Vælg for hver besked, hvordan han kunne vide det.</div>
      <div class="d23-src"><div class="d23-docs"><div class="d23-tabs">${Object.keys(DOCS).map((k, i) => `<button class="d23-tab${i ? '' : ' on'}" data-t="${k}">${{ hassan: 'Hassan', krogh: 'Kroghs notesbog', log: 'Adgangsloggen' }[k]}</button>`).join('')}</div><div class="d23-doc">${DOCS.hassan}</div></div>
        <div class="d23-msgs">${MSGS.map((x, i) => `<div class="d23-msg" data-i="${i}"><div><span class="d23-date">${x.date}</span> ${x.t}</div><select data-i="${i}"><option value="">– vælg –</option>${Object.entries(SRC).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select><div class="d23-why"></div></div>`).join('')}</div></div>
      <div class="cf-feedback d23-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button><button class="btn ok">Tjek</button></div>`, 'd22-modal d22-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    box.addEventListener('keydown', (e) => e.stopPropagation());
    box.querySelectorAll('.d23-tab').forEach((b) => b.onclick = () => { box.querySelectorAll('.d23-tab').forEach((x) => x.classList.toggle('on', x === b)); $('.d23-doc').innerHTML = DOCS[b.dataset.t]; sfx('paper'); });
    box.querySelectorAll('select').forEach((s) => s.onchange = () => { ans[+s.dataset.i] = s.value; s.closest('.d23-msg').classList.remove('bad', 'ok'); sfx('click'); });
    let tries = 0;
    $('.ok').onclick = () => {
      let wrong = 0, blank = 0;
      MSGS.forEach((x, i) => {
        const row = box.querySelector(`.d23-msg[data-i="${i}"]`);
        if (!ans[i]) { blank++; return; }
        const ok = ans[i] === x.a; if (!ok) wrong++;
        row.classList.toggle('ok', ok); row.classList.toggle('bad', !ok);
        row.querySelector('.d23-why').innerHTML = ok ? x.why : '';
      });
      if (blank) { sfx('wrong'); $('.d23-fb').innerHTML = `Der mangler svar på ${blank} besked${blank > 1 ? 'er' : ''}.`; return; }
      if (wrong) {
        tries++; sfx('wrong');
        const h = Object.values(ans).includes('hassan') ? ' Husk Hassans forklaring.' : '';
        $('.d23-fb').innerHTML = `❌ ${wrong} er forkert (røde).${h}${tries >= 2 ? ' Sammenlign datoerne: Krogh fortalte ham ting 13.–16/12. Loggen starter først 17/12. Og før 13/12?' : ''}`;
        return;
      }
      sfx('solved');
      $('.d23-fb').innerHTML = '<b>Tre kilder – og ingen af dem var Hassan.</b> Krogh fortalte ham noget i fire dage. Da hun stoppede, loggede han ind. Og de første gange … var han der selv. I lejligheden. På gaden. Ved kælderen. Ved stranden.<br><small>Dag 12 sagde han: "Hjemme hos hende? Nej, nej. Aldrig." Kattekalenderen hang i køkkenet.</small>';
      const row = $('.row'); row.innerHTML = '<button class="btn">Videre</button>'; row.firstChild.onclick = () => end(true); row.firstChild.focus();
    };
    const key = (e) => { if (e.key === 'Escape') end(false); };
    window.addEventListener('keydown', key, true);
    const end = (ok) => { window.removeEventListener('keydown', key, true); m.close(); resolve(ok); };
    $('.close').onclick = () => end(false);
  });
}
async function stabTable() {
  if (!f('brief')) return sayT(null, 'Mødebordet. Tomt, bortset fra en notesbog med et elastikbånd om.');
  if (!f('hassan')) return sayT(null, 'Kroghs notesbog ligger på bordet, lukket med et elastikbånd. Tal med Hassan først.');
  if (f('kilder')) return sayT(null, 'Mødebordet. Notesbogen, Hassans forklaring og Kaspers log ligger side om side. Tre papirer, og én mand, der har løjet i tre uger.');
  if (!f('log')) return sayT(HASSAN, 'Krogh har skrevet ned, hvad hun fortalte ham. Men det forklarer ikke det hele. Kasper ville tjekke noget i systemet. Gå ned til ham først.', 'hassan');
  if (!await sources()) return true;
  set('kilder');
  await ui.talk([
    [HASSAN, 'Han har været i hendes lejlighed. Han har siddet i bilen ude på gaden. Han har været i kælderen. Og han har læst din døgnrapport hver aften fra et sommerhus ved fjorden.', 'hassan'],
    [N(), 'Og nu læser han stadig med. Hver aften kl. halv elleve.'],
    [HASSAN, 'Så skal Kasper lukke hans login. Nu.', 'hassan'],
  ]);
  const c = await ui.choose(N(), 'Skal Kasper lukke Henriks login?', ['Ja – luk det med det samme.', 'Nej. Lad det stå åbent – og skriv det, vi vil have ham til at læse.']);
  if (c === 0) await ui.talk([
    [N(), 'Luk det.'],
    [HASSAN, '… Vent. Hvis det lukker i aften, ved han, at vi har fundet ud af det. Så ved han, at vi kommer. Hvad gør han så med hende?', 'hassan'],
    [N(), 'Du har ret. Det skal stå åbent.'],
  ]);
  await ui.talk([
    [HASSAN, 'Vi skriver en notits i sagen. Kedelig. Troværdig. "Sagen sat i bero til 27/12. Efterforskeren holder juleferie."', 'hassan'],
    [N(), 'Og i aften klokken halv elleve læser han det. Og så sover han godt.'],
  ]);
  set('lokke'); sfx('clue');
  ui.toast(threadB() ? '🔑 Kilden er fundet. Gå ned til Krogh: planen for i morgen.' : '🔑 Kilden er fundet. Mangler: 🏠 sommerhuset (Kaspers kælder).', 6500);
  return true;
}

// ================= an sms from Henrik (after the first thread) =================
const REPLY = () => [
  { t: '"Hvorfor vil du vide det?"', bad: 'For skarpt. Du har aldrig været skarp over for ham før.' },
  { t: '"Vi ved, hvor du er."', bad: 'Nej. Ikke ét ord om det. Hun ligger i et anneks bag en hængelås. Du sletter det.' },
  { t: `"Hjemme i sofaen med ${D()} og en dårlig julefilm. Krogh har sendt os alle på juleferie til den 27. Jeg skal bare sove. Glædelig jul, Henrik. – ${ini()}"`, bad: null },
  { t: '"På arbejde. Vi har fået et nyt spor ved en fjord."', bad: 'Din tommelfinger fryser over tastaturet. Hvad laver du?! Du sletter det, bogstav for bogstav.' },
];
async function henrikSms() {
  if (!today() || f('sms')) return;
  set('sms'); sfx('beep');
  await ui.talk([
    [null, '📱 Din telefon summer. Det er lidt over ni.'],
    [HB, '"Lille juleaften. Hvad laver du i aften? Jeg håber, de giver dig fri. Du har fortjent det. – H."', 'henrik'],
  ]);
  for (;;) {
    const o = REPLY();
    const c = await ui.choose(N(), 'Hvad skriver du tilbage?', o.map((x) => x.t));
    if (o[c].bad) { sfx('wrong'); await ui.say(null, o[c].bad); continue; }
    break;
  }
  set('svar'); sfx('click');
  await ui.talk([
    [null, 'Sendt. Tre prikker. Lang tid.'],
    [HB, '"Godt. Det glæder mig. Jeg har dækket op til to i morgen. Gammel vane. Glædelig jul. – H."', 'henrik'],
    [N(), `"Dækket op til to." … ${D()}. Han har dækket op til hende.`],
  ]);
}

// ================= PUZZLE 6 · the plan for the morning =================
const PLAN = [
  { q: 'Hvornår?', a: ['Nu i nat – med blå blink, før han når at gøre noget', 'I morgen tidlig kl. 06:45, mens det er mørkt, og han sover', 'Juleaften kl. 18, når han sidder og spiser'], ok: 1, why: ['Blå blink ses på fem kilometers afstand over isen. Hvis han går i panik, er hun alene med ham.', '', 'Han har "dækket op til to". Vi venter ikke til han sætter sig til bords med hende.'] },
  { q: 'Hvilken vej?', a: ['Over isen fra fjordsiden', 'Ad grusvejen, uden lys – til fods de sidste 300 meter', 'Med helikopter'], ok: 1, why: ['Hassan: "Isen holder til fugle, ikke til betjente."', '', 'En helikopter kan høres fra Holbæk.'] },
  { q: 'Hvem går først til annekset?', a: ['Aktionsstyrken med skjold og rambuk', `Dig og ${D()} – ${D()} kender Majas lugt fra vanten`, 'Krogh alene'], ok: 1, why: ['De skal tage Henrik i huset. Annekset er noget andet: hun har været alene i tre uger. Hun skal mødes af nogen, hun ikke er bange for.', '', 'Krogh skal lede det hele, ikke stå ved en dør.'] },
  { q: 'Og Henriks sms\'er i nat?', a: ['Ring og sig, at det er slut', 'Sluk telefonen', 'Svar som altid – han må ikke ane noget'], ok: 2, why: ['Så har han en hel nat.', 'Du har svaret ham hver eneste aften i tre uger. Hvis du pludselig er væk, ved han det.', ''] },
];
function planModal() {
  return new Promise((resolve) => {
    let k = 0;
    const m = ui.modal(`<h2>I morgen · Lyndby, matr. 14ø</h2>
      <div class="sub">Krogh har kortet foran sig. "Fire beslutninger. Jeg vil høre dig sige dem."</div>
      <div class="d23-plan"></div>
      <div class="cf-feedback d23-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button></div>`, 'd22-modal');
    const box = m.box, $ = (q) => box.querySelector(q);
    const ask = () => {
      const P = PLAN[k];
      $('.d23-plan').innerHTML = `<p><b>${k + 1}/4 · ${P.q}</b></p>${P.a.map((a, i) => `<button class="btn small ghost pa" data-i="${i}">${a}</button>`).join('')}`;
      box.querySelectorAll('.pa').forEach((b) => b.onclick = () => {
        const i = +b.dataset.i;
        if (i !== P.ok) { sfx('wrong'); $('.d23-fb').innerHTML = `Krogh: "${P.why[i]}"`; return; }
        sfx('tick'); $('.d23-fb').innerHTML = 'Krogh nikker.'; k++;
        if (k < PLAN.length) return ask();
        sfx('solved');
        $('.d23-plan').innerHTML = `<div class="d23-planok"><p>🕕 06:45, mens det er mørkt</p><p>🚶 Grusvejen uden lys – de sidste 300 meter til fods</p><p>🐾 ${N()} og ${D()} til annekset. Aktionsstyrken til huset.</p><p>📱 Svar på hans sms'er, som du plejer</p></div>`;
        $('.d23-fb').innerHTML = '<b>Planen står.</b>';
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
async function plan(ctx) {
  await ui.talk([
    [N(), 'Matrikel 14ø ved Lyndby. Hun er i annekset. Han sidder ved vinduet. Og han har læst med i sagen med sit gamle login.'],
    [null, 'Krogh lukker øjnene et øjeblik.'],
    [BOSS, 'Det var mig, der fortalte ham om Emil. Om laptoppen. Om kælderen. Jeg troede, han var en gammel kollega, der ville hjælpe.', 'birgitte'],
    [BOSS, 'Det skal jeg leve med. Men ikke i aften. I aften skal vi planlægge.', 'birgitte'],
  ]);
  if (!await planModal()) return true;
  set('plan');
  if (!f('svar')) await henrikSms();
  return finish(ctx);
}
async function finish(ctx) {
  if (!today() || f('end')) return true;
  await ui.talk([
    [BOSS, 'Hassan henter dig kl. 05:30. Aktionsstyrken mødes ved Kirke Hyllinge Kirke kl. 06:15. Ingen sirener, ingen lygter, ingen radiosnak.', 'birgitte'],
    [BOSS, `Og ${N()} … hun har siddet derude i tre uger og lyttet til isen. I morgen er det dig, hun hører. Sørg for, at det er en stemme, hun ikke er bange for.`, 'birgitte'],
    [N(), 'Det er juleaften i morgen.'],
    [BOSS, 'Ja. Vi henter hende hjem til jul.', 'birgitte'],
  ]);
  set('end');
  await (ctx?.startLevel || START)?.();
  return true;
}
export async function level() { return true; }

export const CLUE = {
  day: 23,
  title: 'Sommerhuset',
  text: 'Hassan har aldrig talt med Henrik. Krogh fortalte ham ting 13.–16/12; da hun stoppede, loggede han ind i sagssystemet med sit gamle login HBA4471, som aldrig blev lukket. Og de første gange var han der selv: i Majas lejlighed (kattekalenderen – "hjemme hos hende? Aldrig"), i den grå bil på gaden, ved kælderen og ved stranden. Tingbogen: Birthe Holst (f. 12/3-1951) ejer matr. 14ø, Lyndby By – et rødt sommerhus med flagstang og bådebro ved Roskilde Fjord, nord for Kirke Hyllinge. Dronens varmekamera: brændeovnen er tændt, en mand sidder ved vinduet – og et menneske ligger stille i annekset bag en hængelås. Maja lever. I morgen kl. 06:45.',
};

export async function afterSolve() {
  await ui.talk([
    [null, 'Kasper skriver notitsen i sagssystemet med to fingre og sin mest kedelige stemme i hovedet: "Sagen sat i bero til 27/12."'],
    [KASPER, 'Gemt. Klokken halv elleve læser han det. Jeg sidder her og ser ham gøre det.', 'kasper'],
    [null, 'Hassan stiller sin julestjerne i vindueskarmen, så den kan se ud over torvet. "Den skal passe sig selv i morgen," siger han.'],
  ]);
}
export async function afterBag() {
  await ui.talk([
    [null, `Kl. 22:31 sender Kasper en sms: "Han har læst den. Logget af 22:33." ${D()} sover allerede, med snuden på din fod.`],
    [null, 'Du lægger telefonen på natbordet med skærmen opad. Du sover ikke meget. I morgen er det juleaften.'],
  ]);
}
export function recapHtml() {
  return '<p>🔑 Hassan talte aldrig med ham · Krogh fortalte ham ting 13.–16/12 · derefter læste han med i sagssystemet (login HBA4471) · de første gange var han der selv · 🏠 matr. 14ø, Lyndby By – Birthe Holsts sommerhus ved Roskilde Fjord · varmekameraet: hun lever.</p>';
}

// ================= side missions =================
async function side(id, dog, ctx) {
  const say = (t) => ui.say(dog ? DOG() : null, t);
  if (!today()) return false;
  // --- Ole's star
  if (id === 'ole' && !dog && f('brief') && !sq('star_ask')) {
    await ui.talk([
      [OLE, 'Du igen. Godt. Jeg har et problem, og det er et stjerneproblem.', 'ole'],
      [OLE, 'Stjernen i toppen af træet. Blæsten tog den i nat. Den ligger et sted i sneen. Jeg har ledt i en time. Min ryg har ledt i to.', 'ole'],
    ]);
    set('star_ask');
    ui.toast(`Sidemission: Skift til ${D()} [Q], tænd snusesynet [F], og find Oles stjerne i sneen.`, 6500);
    return true;
  }
  if (id === 'd23_star' && dog) {
    set('stargot'); B.carry = 'star'; d9.duo.dirt(10, [0xdfe6ef, 0xc3cede, 0xf4f8fd]); sfx('dig');
    await say('Grav, grav! Under sneen: noget hårdt og spidst med glimmer på. Det lugter af gran og loftsrum. Jeg bærer den forsigtigt, uden at bide spidserne af.');
    ui.toast(`Bring stjernen til Ole (som ${D()}).`, 4500);
    return true;
  }
  if (id === 'ole' && dog && B?.carry === 'star') {
    set('star'); B.carry = null; sfx('heart');
    await ui.talk([
      [null, `${D()} lægger stjernen ved Oles støvler og sætter sig.`],
      [OLE, 'Stjernen! … Du er en engel med fire ben. Op på stigen med mig.', 'ole'],
      [null, 'Ole klatrer op og sætter stjernen i toppen af træet. Den glimter i lyset fra kontorerne.'],
    ]);
    B.top = SC.add.image(13 * T + 8, 11 * T - 92, 'd23_star').setDepth(30);
    sideToast('Stjernen er tilbage i toppen af træet.');
    return true;
  }
  // --- Kasper's stamp
  if (id === 'kasper' && !dog && f('brief') && sq('kasp') && !sq('stamp_ask')) {
    await ui.talk([
      [KASPER, 'Øh. Inden du går. Jeg har skrevet et julekort til min mor. Det første i fire år. Men jeg har ikke noget frimærke. Hvem har frimærker i 2026?', 'kasper'],
      [KASPER, 'Dorte har. Dorte har alt. Men jeg tør ikke gå op til Dorte. Hun spørger altid, om jeg har spist.', 'kasper'],
    ]);
    set('stamp_ask');
    ui.toast('Sidemission: Hent et frimærke hos Dorte i receptionen til Kaspers julekort.', 6000);
    return true;
  }
  if (id === 'dorte' && !dog && sq('stamp_ask') && !sq('stampgot')) {
    set('stampgot'); sfx('paper');
    await ui.talk([
      [DORTE, 'Et frimærke? Til Kasper? Til hans MOR? … Jeg skal lige tage mig sammen.', 'dorte'],
      [null, 'Dorte finder et julemærke-frimærke i sin skuffe – og lægger en pebernød ved siden af. "Den er til ham. Han har ikke spist."'],
    ]);
    return true;
  }
  if (id === 'kasper' && !dog && sq('stampgot') && !sq('stamp')) {
    set('stamp'); sfx('heart');
    await ui.talk([
      [null, 'Du giver Kasper frimærket og pebernødden. Han kigger længe på dem.'],
      [KASPER, 'Hun spurgte, om jeg havde spist, ikke? … Ja. Det gjorde hun.', 'kasper'],
      [null, 'Han slikker på frimærket og trykker det fast med tommelfingeren, meget omhyggeligt.'],
    ]);
    sideToast('Kaspers julekort til sin mor er klar til posten.');
    return true;
  }
  // --- Hassan's photo
  if (id === 'hassan' && !dog && f('hassan') && !sq('foto_ask')) {
    await ui.talk([
      [HASSAN, 'Én ting til. Privat. Min datter, Yasmin, er seks. Hun har hørt om din hund. Hun tror, den er en rigtig politihund.', 'hassan'],
      [HASSAN, `Hvis ${D()} kunne give high five til kameraet … så kunne jeg vise hende det i morgen. Når jeg kommer hjem.`, 'hassan'],
    ]);
    set('foto_ask');
    ui.toast(`Sidemission: Gå hen til ${D()} herinde, tryk <b>E</b>, og vælg "High five til Hassans kamera".`, 6500);
    return true;
  }
  if (id === 'hassan' && !dog && sq('fotot') && !sq('foto')) {
    set('foto'); sfx('heart');
    await ui.talk([
      [null, 'Hassan kigger på billedet på sin telefon. Han siger ingenting. Så smiler han, for første gang i aften.'],
      [HASSAN, 'Hun kommer til at sove med det her under hovedpuden. Tak.', 'hassan'],
    ]);
    sideToast('Hassan har et billede til Yasmin.');
    return true;
  }
  // --- Gitte's cards
  if (id === 'gitte' && !dog && f('brief') && !sq('kort_ask')) {
    await ui.talk([
      [GITTE, 'Godt, du kom. Jeg har et problem. De tre kort med 4471 – I lånte dem i går. Nu skal de tilbage. Men jeg har sorteret hele skuffen om i nat, fordi jeg ikke kunne sove.', 'gitte'],
      [GITTE, 'Sæt dem tilbage, hvor de hører til. Kartoteket. Du ved, hvordan det virker.', 'gitte'],
    ]);
    set('kort_ask');
    ui.toast('Sidemission: Sæt de tre kort med nummer 4471 tilbage i kartoteket.', 6000);
    return true;
  }
  if (id === 'ar_kartotek' && !dog && sq('kort_ask') && !sq('kort')) {
    for (;;) {
      const c = await ui.choose(null, 'Kartoteket. Gitte har sorteret skufferne om: de har nye etiketter. Hvor skal kortene med <b>4471</b> hen?', ['Skuffe "4000–4499 · udgåede"', 'Skuffe "4400–4499 · alle"', 'Skuffe "44–47 · gamle numre (før 1979)"', 'Lad være']);
      if (c === 3) return true;
      if (c !== 1) { sfx('wrong'); await ui.say(GITTE, c === 0 ? 'Udgåede? 4471 er ikke udgået. Sara Ali har det nummer i dag.' : 'Før 1979? Kirsten fik det i 1979. Nej.', 'gitte'); continue; }
      break;
    }
    set('kort'); sfx('paper');
    await ui.talk([
      [null, 'Du sætter de tre kort tilbage i skuffen 4400–4499, i rækkefølge efter år: Jensen, Bach, Ali.'],
      [GITTE, 'Perfekt. Du kunne blive arkivar. Det er det pæneste, jeg nogensinde har sagt til nogen.', 'gitte'],
    ]);
    sideToast('Kortene med 4471 er tilbage, hvor de hører til.');
    return true;
  }
  return false;
}

export function dogAction() {
  if (old()) return d22.dogAction?.() ?? null;
  if (A === 'stab' && today() && sq('foto_ask') && !sq('fotot')) return { label: 'High five til Hassans kamera 📸', run: async () => {
    sfx('shutter'); set('fotot');
    await ui.say(null, `${D()} rejser sig på bagbenene og klasker poten mod din hånd, præcis da Hassan trykker. Klik. ${D()} ser meget professionel ud.`);
    ui.toast('Vis billedet til Hassan.', 4000);
  } };
  if (!d9.duo.S) return null;
  return { label: 'Giv high five ✋', run: async () => { sfx('heart'); d9.duo.pop(d9.duo.S.d.x, d9.duo.S.d.y, '✋'); await ui.say(null, `Klask! ${D()}s pote mod din hånd. I morgen er det jer to.`); } };
}

function sideToast(t) {
  sfx('clue'); d9.duo.happy?.();
  ui.toast(`${t}<br>Sidemission klaret (${sideDone()} af 4)`, 6500);
  if (sideDone() >= 3 && !sq('dognisse')) whenFree(SC, 1800, giveHue);
}
async function giveHue() {
  if (sq('dognisse')) return;
  const lines = A === 'gaard'
    ? [[OLE, 'Tre gode gerninger på lille juleaften. Huset har en regel om det. Men ingen regel om hunde. Så nu har jeg lavet én.', 'ole']]
    : [[null, `📱 En sms fra Ole: "Til hunden. Den er syet af en gammel nissehue fra 1998. Kasper har den. – O"`], [KASPER, 'Ole sendte den her ned med rørposten. Han sagde, den var til hunden. Han sagde det med en stemme, som om han græd lidt.', 'kasper']];
  set('dognisse'); sfx('heart');
  await ui.talk([...lines, [null, `🎅 ${D()} får en lille rød nissehue med en hvid kvast. Den sidder skævt. Det er perfekt.`]]);
  if (state.dog) { state.dog.hat = 'nisse'; save(); }
  refreshDog?.(SC);
  ui.toast(`🎅 Nissehue til ${D()}! Du kan skifte ${D()}s hat under <b>Skift udseende</b> i menuen.`, 8000);
}
