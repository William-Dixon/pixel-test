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
  { b: '12.03.1951', p: 'Sommerhusgrund · matr. nr. 14ø, Lyndby By, Lyndby · 1.240 m² · ved Isefjorden', y: '1987', note: 'Ejer død 03.04.2020 · dødsboet aldrig skiftet', right: true },
  { b: '30.06.1949', p: 'Parcelhus · Rolighedsvej 12, 4700 Næstved', y: '1981' },
  { b: '12.03.1971', p: 'Sommerhus · Strandstien 3, 4040 Jyllinge (Roskilde Fjord)', y: '2012' },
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
        $('.d23-fb').innerHTML = x.b === '12.03.1971' ? '❌ Samme dag, forkert år. Og Jyllinge ligger ved Roskilde Fjord – masten var ved Isefjorden.' : x.b === '21.03.1951' ? '❌ Tæt på – men dag og måned er byttet om.' : `❌ Forkert fødselsdato. ${tries >= 2 ? 'CPR-nummeret fra motorregistret: 120351-xxxx = 12. marts 1951.' : 'Hvad stod der i hendes CPR-nummer?'}`;
        return;
      }
      sfx('solved');
      $('.d23-ting').outerHTML = `<div class="d22-card ok"><div class="d22-cardh">Tingbogen · matr. nr. 14ø, Lyndby By, Lyndby</div><p><span>Ejer:</span> Birthe Holst, f. 12.03.1951 (CPR 120351-xxxx)</p><p><span>Type:</span> Sommerhusgrund, 1.240 m², bebygget 1962 · anneks 1974</p><p><span>Købt:</span> 1987 · <span>Status:</span> ${x.note}</p><p><span>Ingen adresse i registret</span> – kun et matrikelnummer.</p></div>`;
      $('.d23-fb').innerHTML = '<b>Fundet.</b> Et sommerhus ved Isefjorden, ved Lyndby. Inden for mastens fire kilometer.';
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
// The cadastral map, in its own units (1656 × 647), traced from the real Smedegårdsvej in Lyndby: roads, built-up area,
// every building, and the plot division William drew (23 Dec). Plots touch each other and stop at the roads.
// Isefjorden is right at the west end. 14ø is the corner plot at the very end of Smedegårdsvej, nearest the fjord.
// PLOTS: l = label, d = outline, x/y/s = label position and size, ok = the right one.
const PLOTS = [
  {"l":"13b","d":"M234 369L232 421L279 418L282 424L286 424L287 413L279 405L281 369Z","x":256,"y":399,"s":21},
  {"l":"14ab","d":"M279 419L233 422L235 467L242 473L290 473L286 461L286 426Z","x":260,"y":455,"s":24},
  {"l":"14ai","d":"M240 318L235 368L282 368L285 321Z","x":260,"y":348,"s":21},
  {"l":"14ø","d":"M313 193L285 196L258 208L258 233L252 260L289 260L297 210Z","x":276,"y":225,"s":16,"ok":1},
  {"l":"14ö","d":"M252 261L241 317L285 320L289 261Z","x":266,"y":302,"s":19},
  {"l":"14r","d":"M289 467L298 471L340 460L393 404L386 401L297 401L295 410L288 414Z","x":319,"y":441,"s":24},
  {"l":"41ø","d":"M399 207L392 200L338 204L320 211L312 223L308 286L315 290L401 292L405 286L405 270L401 266Z","x":356,"y":254,"s":24},
  {"l":"14æ","d":"M406 271L406 286L401 293L404 308L415 300L476 300L474 265L411 265Z","x":423,"y":287,"s":16},
  {"l":"14u","d":"M404 310L404 351L413 362L413 384L423 377L481 378L476 301L415 301Z","x":441,"y":345,"s":24},
  {"l":"1ø","d":"M502 372L499 372L497 383L490 387L481 379L440 380L465 449L498 448L515 442L502 425Z","x":477,"y":416,"s":23},
  {"l":"14h","d":"M592 182L487 191L490 246L587 246L592 241Z","x":557,"y":223,"s":24},
  {"l":"14n","d":"M491 249L496 318L585 318L596 294L601 292L601 253L588 247Z","x":528,"y":290,"s":24},
  {"l":"14c","d":"M495 320L499 371L592 371L595 349L589 323L585 319Z","x":523,"y":353,"s":24},
  {"l":"14v","d":"M592 372L504 373L504 427L519 441L589 414Z","x":533,"y":411,"s":24},
  {"l":"14x","d":"M587 316L596 351L606 340L616 340L625 353L647 353L685 343L681 302L649 302L620 293L598 293Z","x":640,"y":335,"s":24},
  {"l":"14e","d":"M671 175L593 182L593 241L589 247L677 247Z","x":638,"y":220,"s":24},
  {"l":"14ae","d":"M626 354L639 406L671 425L699 423L699 358L690 357L686 345L647 354Z","x":666,"y":391,"s":24},
  {"l":"14d","d":"M797 170L792 165L690 173L694 232L803 230L803 224L797 217Z","x":765,"y":207,"s":24},
  {"l":"14ah","d":"M804 232L694 233L699 290L795 291L805 278Z","x":726,"y":270,"s":24},
  {"l":"15c","d":"M794 292L701 293L702 357L799 357Z","x":734,"y":333,"s":24},
  {"l":"14f","d":"M700 359L700 423L798 416L804 408L800 358Z","x":731,"y":397,"s":24},
  {"l":"13a","d":"M881 157L794 164L798 170L799 219L805 222L809 218L886 218Z","x":845,"y":197,"s":24},
  {"l":"14l","d":"M833 284L856 345L901 339L905 335L897 326L893 284Z","x":870,"y":316,"s":23},
  {"l":"14g","d":"M804 224L806 276L825 274L831 283L893 283L887 219L809 219Z","x":849,"y":259,"s":24},
  {"l":"14p","d":"M909 335L901 340L885 340L858 347L879 404L914 402L934 396L919 378L913 340Z","x":891,"y":372,"s":23},
  {"l":"14af","d":"M904 209L909 266L1011 264L1004 213L996 209Z","x":935,"y":245,"s":24},
  {"l":"14aa","d":"M1013 146L899 155L904 208L996 208L1007 204Z","x":980,"y":186,"s":24},
  {"l":"12e","d":"M914 317L915 325L910 335L914 340L920 378L936 395L1003 376L1010 369L1017 341L1017 317Z","x":952,"y":361,"s":24},
  {"l":"14b","d":"M1019 267L1016 263L912 266L914 315L1017 316Z","x":960,"y":297,"s":23},
  {"l":"14m","d":"M998 207L1005 213L1009 257L1013 262L1035 255L1062 257L1116 249L1112 204L1014 200L1010 190L1009 203Z","x":1035,"y":236,"s":24},
  {"l":"14ak","d":"M1107 148L1097 138L1016 145L1011 154L1014 199L1112 203Z","x":1078,"y":179,"s":24},
  {"l":"14s","d":"M1219 128L1124 136L1132 232L1136 239L1215 238L1216 223L1221 214L1217 207Z","x":1172,"y":185,"s":24},
  {"l":"13c","d":"M1134 242L1139 305L1131 313L1133 317L1143 314L1221 314L1226 309L1227 289L1214 240Z","x":1174,"y":285,"s":24},
  {"l":"14t","d":"M1139 317L1146 327L1146 359L1159 369L1227 359L1237 351L1235 323L1228 322L1221 315Z","x":1172,"y":349,"s":24},
  {"l":"15a","d":"M1279 271L1284 357L1299 413L1401 409L1377 326L1366 271Z","x":1334,"y":361,"s":24},
  {"l":"14ac","d":"M1402 410L1300 414L1325 513L1325 536L1332 541L1344 592L1349 600L1409 598L1459 583Z","x":1388,"y":553,"s":24},
  {"l":"14ad","d":"M1336 33L1364 174L1391 170L1475 170L1478 167L1476 120L1468 125L1459 125L1434 107L1410 28L1354 28Z","x":1397,"y":136,"s":24},
  {"l":"14oe","d":"M1482 172L1479 169L1369 172L1365 179L1374 223L1384 217L1482 212Z","x":1396,"y":201,"s":21},
  {"l":"14o","d":"M1484 213L1384 218L1376 226L1383 267L1489 264L1485 258Z","x":1453,"y":247,"s":24},
  {"l":"15b","d":"M1542 333L1403 348L1449 499L1480 499L1489 446L1497 436L1520 436L1525 431L1525 364Z","x":1469,"y":400,"s":24},
  {"l":"16b","d":"M1530 264L1386 267L1384 272L1397 330L1541 315L1530 297Z","x":1421,"y":305,"s":24},
  {"l":"16a","d":"M1580 85L1486 92L1477 116L1477 161L1483 158L1576 158L1577 149L1582 144Z","x":1541,"y":131,"s":24},
  {"l":"14i","d":"M469 193L394 199L400 207L400 245L405 269L411 264L473 264Z","x":434,"y":238,"s":24},
  {"l":"14øa","d":"M305 291L301 358L393 358L403 351L403 308L399 293Z","x":336,"y":332,"s":24},
  {"l":"14k","d":"M412 362L405 353L393 359L300 359L298 400L386 400L396 404L413 387Z","x":390,"y":386,"s":19},
  {"l":"14ag","d":"M600 249L602 292L620 292L649 301L682 301L677 248Z","x":652,"y":282,"s":24},
  {"l":"14y","d":"M1116 250L1062 258L1082 326L1123 326L1131 318L1121 306Z","x":1094,"y":286,"s":22},
  {"l":"14z","d":"M1137 318L1132 318L1123 327L1083 327L1100 374L1156 369L1145 359L1145 327Z","x":1117,"y":357,"s":21},
  {"l":"14q","d":"M1335 119L1221 127L1218 134L1218 207L1223 210L1233 203L1263 201L1272 211L1351 209Z","x":1294,"y":174,"s":24},
  {"l":"12f","d":"M1353 210L1275 212L1278 269L1365 270Z","x":1306,"y":249,"s":24},
  {"l":"4ø","d":"M1479 163L1483 172L1483 209L1572 208L1580 201L1577 159L1483 159Z","x":1508,"y":191,"s":23},
  {"l":"14a","d":"M1581 203L1572 209L1483 210L1486 258L1491 263L1532 263L1535 256L1546 248L1584 247Z","x":1512,"y":244,"s":24},
  {"l":"16c","d":"M1655 80L1586 85L1587 136L1595 157L1602 236L1636 211L1655 211Z","x":1629,"y":151,"s":20}
];
const MAP_BG = '<rect width="1656" height="647" fill="#e6eed8"/><path d="M0 0H226C218 110 214 200 220 300S206 470 214 560S204 620 208 647H0Z" fill="#9ec4dc" stroke="#6a9ab8" stroke-width="3"/><path d="M226 0C218 110 214 200 220 300S206 470 214 560S204 620 208 647" stroke="#e8dcb8" stroke-width="8" fill="none" transform="translate(6 0)"/><path d="M1655 80L1486 92L1477 117L1468 125L1459 125L1434 107L1402 0L1226 0L1245 70L1245 88L1237 104L1221 110L380 184L286 196L258 208L258 231L236 339L232 413L235 467L242 473L285 474L340 460L423 377L439 380L465 449L497 448L571 423L590 413L593 357L606 340L616 340L625 351L638 405L671 425L798 416L804 408L794 294L798 283L812 273L825 274L834 287L879 404L913 402L1005 375L1010 369L1021 323L1020 274L1025 262L1035 255L1059 256L1066 264L1075 308L1100 374L1133 373L1231 358L1237 351L1237 333L1215 240L1216 224L1223 209L1233 203L1263 201L1275 214L1284 356L1325 514L1325 536L1331 538L1345 594L1349 600L1408 598L1454 583L1472 583L1471 554L1488 448L1497 436L1520 436L1525 431L1525 364L1543 334L1551 333L1551 319L1544 318L1530 297L1530 267L1536 255L1546 248L1602 246L1602 238L1636 211L1655 211Z" fill="#f7f2e4" stroke="#cfc6ae" stroke-width="2"/><path d="M288 405L300 235Q306 200 338 195L1340 108 M478 194L490 378 M680 176L695 350 M890 158L906 325 M1115 139L1130 305 M1320 0L1340 100L1385 320L1420 440L1460 560Q1480 610 1545 647 M1392 340L1656 312 M1585 152L1600 318" stroke="#d6c8a4" stroke-width="13" fill="none" stroke-linejoin="round" stroke-linecap="round"/>';
const MAP_TOP = '<g pointer-events="none"><path d="M1414 534L1407 535L1398 544L1393 544L1383 536L1379 536L1375 540L1366 537L1368 556L1360 559L1347 559L1350 591L1370 590L1368 559L1389 555L1397 557L1400 577L1399 586L1404 588L1416 587L1417 571L1415 568ZM1403 488L1399 484L1378 488L1373 487L1370 491L1371 502L1375 506L1403 502ZM271 446L268 462L282 464L282 447ZM237 428L238 462L258 462L257 430ZM1514 415L1511 418L1512 426L1520 426L1520 417ZM337 415L317 417L318 423L314 427L314 437L310 439L312 454L335 453L334 425L339 423ZM485 406L463 408L465 414L464 425L466 428L465 439L494 438L494 423L492 417L486 416ZM585 390L569 390L568 397L567 392L564 391L553 393L555 409L564 410L570 408L568 403L572 398L577 408L587 406ZM483 389L476 388L473 390L464 389L463 392L458 391L458 395L455 396L456 404L484 401ZM798 387L767 388L767 406L799 406L800 394ZM709 386L706 395L713 398L713 389ZM640 386L640 395L671 394L672 413L674 416L688 414L685 397L686 390L684 387L685 381ZM255 378L255 401L248 401L248 408L266 407L266 378ZM1485 365L1461 371L1458 370L1459 386L1488 382L1488 373ZM782 367L781 374L794 373L795 366L785 365ZM877 365L876 373L878 376L879 394L889 394L893 390L894 393L910 391L910 382L903 384L893 384L891 382L891 364L882 363ZM376 358L362 359L362 366L355 369L336 369L338 385L343 386L344 389L379 386ZM1449 356L1445 351L1436 352L1435 356L1433 353L1423 355L1422 362L1426 367L1435 366L1437 363L1438 365L1449 364ZM1004 350L982 351L981 363L983 367L1005 365ZM1100 350L1102 365L1135 362L1134 347L1126 347L1124 352L1122 348L1117 347L1101 348ZM305 342L306 357L320 357L320 342ZM886 331L868 332L868 339L874 341L886 340ZM1106 330L1099 331L1099 342L1107 341ZM564 330L564 352L583 352L584 331ZM474 327L464 329L465 336L470 337L470 339L459 339L455 341L456 345L453 352L444 352L446 376L479 373ZM955 326L957 335L962 333L968 334L968 325ZM1204 325L1204 348L1217 349L1223 347L1224 343L1225 347L1234 347L1233 339L1222 336L1223 328L1221 324L1213 326ZM255 321L255 348L273 349L273 321ZM242 322L243 335L251 335L252 322ZM1287 318L1286 328L1288 331L1287 342L1289 347L1307 347L1306 318ZM951 317L938 318L937 328L939 331L953 329ZM674 315L652 317L653 336L659 335L661 338L662 359L676 358L677 355ZM273 311L273 318L280 319L281 312ZM473 311L457 311L457 324L473 324L473 319L475 318ZM785 309L768 311L770 322L762 323L764 332L770 334L773 354L779 352L788 353L789 342ZM271 301L273 308L280 307L279 301ZM321 300L321 315L346 315L349 318L347 326L348 341L368 341L368 300ZM574 299L575 307L584 306L582 298ZM989 299L991 316L1008 314L1008 298L995 297ZM1357 337L1354 296L1328 299L1317 298L1312 300L1302 299L1301 310L1303 315L1316 316L1337 313L1339 317L1339 338ZM1450 294L1441 296L1441 306L1452 305ZM885 291L860 293L862 309L871 309L873 322L888 320ZM1504 286L1483 289L1483 303L1485 305L1494 305L1506 302ZM725 282L711 283L709 291L725 289ZM1449 279L1436 279L1433 287L1438 289L1450 287ZM1079 277L1078 294L1080 301L1095 301L1097 306L1101 306L1101 308L1097 309L1099 326L1106 326L1105 314L1106 308L1109 307L1108 299L1104 299L1104 276ZM441 273L442 292L463 290L462 272ZM1190 273L1192 291L1219 289L1219 275L1217 271ZM564 264L547 266L550 283L549 289L567 287ZM626 265L628 279L625 286L625 294L642 294L640 287L651 285L649 272L642 272L642 264L631 263ZM572 263L571 274L580 274L581 263ZM280 262L274 264L273 271L272 266L256 267L255 276L259 298L276 298L274 277L281 274L282 266ZM870 255L869 273L877 274L878 255ZM865 258L860 255L834 257L834 272L851 278L858 278L864 271ZM1073 258L1096 257L1097 251L1073 252ZM651 251L651 263L659 262L658 252ZM663 247L662 252L669 255L670 247ZM774 243L762 244L760 248L756 249L752 248L752 264L755 265L757 263L760 266L759 272L762 275L774 274L778 271ZM1467 238L1469 248L1481 245L1479 237ZM864 227L865 242L883 239L880 226ZM969 226L962 225L943 228L944 248L957 247L959 239L969 238ZM1243 224L1242 234L1251 233L1250 224ZM661 225L662 238L679 238L678 225ZM371 224L354 227L359 256L374 253L375 246ZM776 222L776 230L783 228L781 222ZM1392 218L1385 217L1381 219L1382 232L1392 229ZM1085 219L1086 241L1105 240L1102 217L1089 217ZM419 219L421 235L433 233L436 235L436 251L451 250L449 218ZM267 217L264 222L263 234L276 235L275 244L277 245L285 244L292 246L295 219L284 229L279 229ZM853 217L854 223L873 222L872 216L869 215ZM1461 215L1453 214L1450 216L1437 216L1435 218L1430 217L1431 238L1462 235ZM1297 212L1283 214L1285 240L1298 238L1299 223ZM1345 209L1343 212L1345 229L1348 233L1352 233L1354 229L1351 216L1352 211ZM1506 200L1490 203L1494 232L1510 230ZM580 201L566 202L568 220L582 217ZM459 200L440 202L440 214L456 215L461 213ZM561 199L533 201L533 219L539 219L541 225L558 224L557 215L562 215ZM1019 196L1013 198L1013 205L1019 204ZM644 197L609 198L610 217L643 216L645 213ZM1456 189L1451 189L1449 191L1443 190L1433 195L1427 194L1427 199L1431 202L1442 201L1443 199L1457 199ZM749 189L750 210L768 210L767 189ZM871 184L858 187L859 208L873 208ZM1248 182L1233 183L1233 193L1247 192ZM1422 173L1408 173L1407 184L1401 186L1392 185L1392 198L1398 199L1401 197L1408 198L1424 195ZM993 168L968 170L969 183L994 182L995 174ZM1105 167L1082 168L1085 192L1107 189ZM1619 162L1617 170L1612 171L1612 181L1620 183L1623 186L1622 189L1634 188L1633 163L1629 161ZM1506 160L1504 158L1496 158L1484 161L1487 173L1486 178L1507 174ZM1283 145L1287 172L1296 173L1302 171L1299 153L1300 144L1289 143ZM1631 140L1631 156L1640 156L1640 140ZM1440 125L1440 136L1448 136L1448 126ZM1410 117L1405 132L1425 137L1430 122ZM1654 101L1647 102L1647 114L1655 112ZM1503 98L1493 99L1488 103L1490 119L1492 121L1491 125L1495 130L1511 128L1508 101Z" fill="#d9cfb6" stroke="#8a7a5a" stroke-width="2"/><text x="1160" y="112" font-size="24" fill="#5a4a2a" text-anchor="middle" transform="rotate(-4.9 1160 112)" paint-order="stroke" stroke="#f7f2e4" stroke-width="5">Smedegårdsvej</text><text x="420" y="170" font-size="24" fill="#5a4a2a" text-anchor="middle" transform="rotate(-4.9 420 170)" paint-order="stroke" stroke="#f7f2e4" stroke-width="5">Smedegårdsvej</text><text x="698" y="262" font-size="20" fill="#5a4a2a" text-anchor="middle" transform="rotate(86 698 262)" paint-order="stroke" stroke="#f7f2e4" stroke-width="5">Smedegårdsvej</text><text x="1140" y="222" font-size="20" fill="#5a4a2a" text-anchor="middle" transform="rotate(86 1140 222)" paint-order="stroke" stroke="#f7f2e4" stroke-width="5">Smedegårdsvej</text><text x="1395" y="232" font-size="24" fill="#5a4a2a" text-anchor="middle" transform="rotate(78 1395 232)" paint-order="stroke" stroke="#f7f2e4" stroke-width="5">Nordmarksvej</text><text x="1470" y="500" font-size="24" fill="#5a4a2a" text-anchor="middle" transform="rotate(70 1470 500)" paint-order="stroke" stroke="#f7f2e4" stroke-width="5">Nordmarksvej</text><text x="1500" y="322" font-size="24" fill="#5a4a2a" text-anchor="middle" transform="rotate(-6 1500 322)" paint-order="stroke" stroke="#f7f2e4" stroke-width="5">Odinsvej</text><text x="1622" y="236" font-size="24" fill="#5a4a2a" text-anchor="middle" transform="rotate(86 1622 236)" paint-order="stroke" stroke="#f7f2e4" stroke-width="5">Thorsvej</text><text x="110" y="330" font-size="34" fill="#2f5f7d" text-anchor="middle" letter-spacing="6" transform="rotate(-88 110 330)">ISEFJORDEN</text></g>';
function matrMap() {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>Matrikelkortet · Lyndby By</h2>
      <div class="sub">Smedegårdsvej og sidevejene hedder alle det samme, og husene har ingen numre. Find matrikel <b>14ø</b> – og pas på bogstaverne.</div>
      <div class="d23-matr" style="grid-template-columns:1fr"><svg viewBox="0 40 1656 580" class="d23-map">${MAP_BG}
        <style>.d23-plot:hover path{fill:#fff6cc}.d23-plot.ok path{fill:#ffe0d8;stroke:#c4232b;stroke-width:5}</style>
        ${PLOTS.map((p, i) => `<g class="d23-plot" data-p="${i}"><path d="${p.d}" fill="#f7f2e4" stroke="#8a7a5a" stroke-width="2.5" stroke-linejoin="round"/></g>`).join('')}
        ${MAP_TOP}<g pointer-events="none">${PLOTS.map((p) => `<text x="${p.x}" y="${p.y + (p.s < 21 ? 3 : 0)}" font-size="${Math.max(21, p.s)}" font-weight="bold" text-anchor="middle" fill="#3a3020" paint-order="stroke" stroke="#f7f2e4" stroke-width="5">${p.l}</text>`).join('')}</g>
      </svg><div class="d23-side"><p class="d22-hint">Klik på grunden.</p></div></div>
      <div class="cf-feedback d23-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button></div>`, 'd22-modal d22-wide');
    const box = m.box, $ = (q) => box.querySelector(q);
    let found = false, tries = 0;
    box.querySelectorAll('.d23-plot').forEach((g) => g.onclick = () => {
      if (found) return;
      const { l, ok: kind } = PLOTS[+g.dataset.p];
      if (!kind) {
        tries++; sfx('wrong');
        $('.d23-fb').innerHTML = `❌ Det er <b>${l}</b>. ${l === '14ö' ? 'Det er et svensk ö, ikke et dansk ø. (Ja, de har prøvet alt derude.)' : l === '41ø' || l === '4ø' || l === '1ø' ? 'Kig på tallet.' : l.startsWith('14o') || l === '14æ' || l === '14ae' ? 'Tæt på – men det er ikke et ø.' : 'Kig efter et ø, helt alene efter 14.'}`;
        return;
      }
      found = true; sfx('tick'); g.classList.add('ok');
      $('.d23-side').innerHTML = `<div class="d23-pics" style="max-width:560px"><div class="d23-aerial"><svg viewBox="0 0 160 120"><rect width="160" height="120" fill="#e9eef0"/><path d="M42 0C30 40 48 80 34 120H0V0Z" fill="#9ec4dc"/><path d="M60 14H160M60 14V120" stroke="#d6c8a4" stroke-width="5" fill="none"/><rect x="76" y="44" width="34" height="22" fill="#a8382c"/><rect x="76" y="44" width="34" height="4" fill="#7a261e"/><rect x="124" y="78" width="16" height="12" fill="#8a8f99"/><path d="M118 40V24" stroke="#5a5a5a" stroke-width="1.5"/><path d="M76 58H20" stroke="#7a5a3a" stroke-width="4"/><rect x="78" y="90" width="22" height="12" fill="#cfd8e0"/><text x="89" y="99" font-size="7" text-anchor="middle" fill="#5a6a7a">bil?</text></svg><div class="d22-small">Luftfoto · vinter 2025</div></div>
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
            $('.d23-fb').innerHTML = '<b>Det er huset.</b> Helt for enden af Smedegårdsvej, der hvor grusvejen drejer ned mod fjorden. Et rødt træhus med flagstang og bådebro – det samme som i 1989. Annekset bagved er nyt siden fotoet.';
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
        <rect width="400" height="240" fill="#0a0f3a"/><path d="M0 0H52C40 70 64 150 46 240H0Z" fill="#06092a"/>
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
  text: 'Hassan har aldrig talt med Henrik. Krogh fortalte ham ting 13.–16/12; da hun stoppede, loggede han ind i sagssystemet med sit gamle login HBA4471, som aldrig blev lukket. Og de første gange var han der selv: i Majas lejlighed (kattekalenderen – "hjemme hos hende? Aldrig"), i den grå bil på gaden, ved kælderen og ved stranden. Tingbogen: Birthe Holst (f. 12/3-1951) ejer matr. 14ø, Lyndby By – et rødt sommerhus med flagstang og bådebro ved Isefjorden, for enden af Smedegårdsvej i Lyndby. Dronens varmekamera: brændeovnen er tændt, en mand sidder ved vinduet – og et menneske ligger stille i annekset bag en hængelås. Maja lever. I morgen kl. 06:45.',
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
  return '<p>🔑 Hassan talte aldrig med ham · Krogh fortalte ham ting 13.–16/12 · derefter læste han med i sagssystemet (login HBA4471) · de første gange var han der selv · 🏠 matr. 14ø, Lyndby By – Birthe Holsts sommerhus ved Isefjorden, for enden af Smedegårdsvej · varmekameraet: hun lever.</p>';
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
