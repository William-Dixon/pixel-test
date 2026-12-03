// DAY 3 · H.C. Andersens Boulevard · "Festen på taget"
// The guests from Monday's party are back on Sofie's roof. Nobody gives you anything for free:
// each of them wants something first (a small side quest), then gives a statement (udsagn).
// The roof itself holds evidence (beviser): Maja's glass, wet footprints, the empty coat hook – and
// the quests give more (Aksel's playlist log, Ida's texts, Bent's receipt, the door log).
// One guest lies: Laura says she stood next to Maja and heard "Emil" over the loud music –
// but the playlist log shows the music was paused for Sofie's speech. Show her the log and she owns up.
// The level, at Sofie's high table: put the evening's events on a timeline (23:30–23:45) using the
// times in the evidence, and throw out the one that isn't true. Then Sofie asks four questions,
// and you answer each with a conclusion + the statement or evidence that proves it.
// The answer: Maja expected the call (hidden number), went of her own free will to Nørrebro St.,
// and the man in the grey car in the bus lane was the one who called – he drove off the same minute.
import { ui } from '../ui.js';
import { state, flag, setFlag, save } from '../state.js';
import { sfx } from '../audio.js';
import { TS } from '../art.js';

const N = () => state.name || 'kriminalassistent';
const SOFIE = 'Sofie Dam';
const BENT = 'Bent (pølsemand)';

// ✏️ The five guests. Their looks are in art.js → PEOPLE (jasmina, laura, lea, aksel, ida).
export const GUESTS = {
  jasmina: { name: 'Jasmina' },
  laura: { name: 'Laura' },
  lea: { name: 'Lea' },
  aksel: { name: 'Aksel' },
  ida: { name: 'Ida' },
};
const J = 'Jasmina', LA = 'Laura', LE = 'Lea', AK = 'Aksel', ID = 'Ida';

// ✏️ THE STATEMENTS (udsagn) – what each person tells you. `flag` = what unlocks it,
// `lock` = what the notebook says while it's still missing. Laura's first one is a lie (see d3_lie).
export const CLUES = [
  { id: 'sofie', who: SOFIE, flag: 'd3_started', text: 'Jeg slog på glasset for at holde tale for Maja. Jeg nåede kun til "Kære Maja …" – så ringede hendes telefon henne ved rækværket.' },
  { id: 'lea', who: LE, flag: 'd3_c_lea', lock: 'Lea fryser alt for meget til at tænke.', text: 'Jeg var den første, der gik efter Maja. Nede på gaden så jeg hende i en grøn regnfrakke ved fodgængerfeltet. Hun kiggede sig over skulderen – og løb ned i metroen ved Rådhuspladsen. Alene.' },
  { id: 'laura', who: LA, flag: 'd3_c_laura', lock: 'Laura vil ikke snakke, før hun har sine AirPods igen.', text: 'Jeg stod lige ved siden af Maja ved rækværket. Musikken var så høj, at jeg kun fangede ét ord, da hun talte i telefonen: "Emil".' },
  { id: 'aksel', who: AK, flag: 'd3_c_aksel', lock: 'Aksel kan ikke huske noget uden sin playliste – og laptoppen er låst.', text: 'Jeg satte musikken på pause til Sofies tale. Der var helt stille på taget, da Majas telefon ringede. Og lige da hun løb, dyttede en bus nede på gaden.' },
  { id: 'ida', who: ID, flag: 'd3_c_ida', lock: 'Idas telefon er død. Hun skrev noget til sit fling, men kan ikke huske hvad.', text: 'Fra kagebordet kan man se ned i busbanen. Der holdt en grå bil, og manden bag rattet havde telefonen for øret. Han lagde den fra sig og kørte – i samme øjeblik som Maja lagde på.' },
  { id: 'jasmina', who: J, flag: 'd3_c_jasmina', lock: 'Jasmina vil interviewes ordentligt – ved rækværket og med de rigtige spørgsmål.', text: 'Skærmen viste "Skjult nummer". Men Maja så ikke overrasket ud. Hun tog den med det samme: "Nu? … Okay. Nørrebro St. Om et kvarter." Som om hun havde ventet på det.' },
  { id: 'bent', who: BENT, flag: 'd3_c_bent', lock: 'Bent snakker bedst, mens han laver en hotdog.', text: 'En grå stationcar holdt i busbanen fra halv tolv. En ældre fyr bag rattet, med telefonen for øret. Han kørte, lige da jeg slog en hotdog ind – bussen dyttede ad ham. Lige bagefter kom en pige i grøn regnfrakke løbende ud ad døren.' },
];
// Laura's corrected statement, once she's been caught out
const LAURA_TRUE = 'Okay. Jeg stod i baren og hældte champagne op til skålen. Jeg så ingenting. "Emil" er noget, folk sagde bagefter. Jeg ville bare så gerne hjælpe.';

// ✏️ THE EVIDENCE (beviser). The first three are found on the roof; the rest come from the side quests.
export const EVIDENCE = [
  { id: 'glass', flag: 'd3_e_glass', title: 'Majas glas', where: 'Noget står efterladt ved rækværket.', text: 'Et champagneglas på rækværket – halvt fuldt, med Majas læbestift. Ved siden af er der et tørt rektangel i regnvandet, på størrelse med en telefon. Hun havde lagt telefonen frem, med skærmen opad, mens Sofie holdt tale.' },
  { id: 'prints', flag: 'd3_e_prints', title: 'Våde fodspor', where: 'Kig efter spor på dækket mellem rækværket og døren.', text: 'Våde fodspor fra rækværket lige hen til døren. Lange skridt, ét par sko. Ingen gik ved siden af hende, og ingen trak hende med. Hun løb selv.' },
  { id: 'coat', flag: 'd3_e_coat', title: 'Den tomme knage', where: 'Knagerækken ved trappehuset.', text: 'På knagerækken ved døren hænger to jakker. Den tredje knage er tom – over den står der "SOFIE". Sofies grønne regnfrakke er væk. Maja tog den, da hun løb.' },
  { id: 'playlist', flag: 'd3_laptop', title: 'Aksels playliste-log', where: 'Aksels laptop i DJ-pulten.', text: '"MAJA 48 🎉" · 23:12 ▶ start · 23:39 ⏸ pause (tale) · 23:44 ▶ fortsæt · 00:15 ⏹ stop' },
  { id: 'sms', flag: 'd3_c_ida', title: 'Idas sms til Mads', where: 'Ida har en død telefon.', text: '23:31 · "Står IKKE ved baren, køen er vanvittig 🙄"<br>23:43 · "Maja løb lige fra festen?? Midt i det hele"' },
  { id: 'receipt', flag: 'd3_c_bent', title: 'Bents kvittering', where: 'Pølsevognen nede på gaden.', text: '"1 × fransk hotdog m. det hele · 38 kr · man. 30/11 kl. 23:41"' },
  { id: 'doorlog', flag: 'd3_c_door', title: 'Dørloggen', where: 'Dørtelefonen nede ved hoveddøren.', text: 'Hoveddøren åbnet indefra: 23:41 (Maja) · 23:45 · 00:15 · 00:30 · 00:50 · 01:30 (gæsterne).' },
];

const sHave = () => CLUES.filter((c) => flag(c.flag));
const eHave = () => EVIDENCE.filter((e) => flag(e.flag));
const ready = () => sHave().length === CLUES.length && eHave().length === EVIDENCE.length;
const QUESTS = ['d3_c_lea', 'd3_c_laura', 'd3_c_aksel', 'd3_c_ida', 'd3_c_jasmina', 'd3_c_bent', 'd3_c_door'];
const doneQ = () => QUESTS.filter((f) => flag(f)).length;
const stText = (c) => (c.id === 'laura' && flag('d3_lie') ? LAURA_TRUE : c.text);

export const NPCS = {
  outside: [{ id: 'poelse', name: BENT, x: 22, y: 5, dir: 'left' }],
  inside: [
    { id: 'sofie', name: SOFIE, x: 12, y: 9, dir: 'left' },
    { id: 'jasmina', name: J, x: 5, y: 9, dir: 'right' },
    { id: 'laura', name: LA, x: 6, y: 8, dir: 'down' },
    { id: 'lea', name: LE, x: 13, y: 8, dir: 'down' },
    { id: 'aksel', name: AK, x: 14, y: 9, dir: 'left' },
    { id: 'ida', name: ID, x: 15, y: 7, dir: 'left' },
  ],
};

// every flag day 3 can set (used by the 'all solved' test build)
export const ALL_FLAGS = ['d3_started', 'd3_sms', 'd3_greycar', ...QUESTS,
  'd3_ask_lea', 'd3_gas', 'd3_heater', 'd3_ask_laura', 'd3_pods_case', 'd3_pods_left', 'd3_ask_aksel', 'd3_laptop', 'd3_charger', 'd3_ask_ida', 'd3_ask_jasmina', 'd3_view', 'd3_ask_door', 'd3_ida_follow',
  'd3_e_glass', 'd3_e_prints', 'd3_e_coat', 'd3_lie', 'd3_timeline'];

// ---------- people on the roof move: stroll around, or follow you when they need to come along ----------
let S = null; // the Place scene (null on the test page)
function movers() {
  if (!S?.npcWander) return;
  const solved = !!state.solved[3];
  for (const id of ['laura', 'aksel']) S.npcWander(id, 1);
  if (flag('d3_heater')) { S.npcPlace('lea', 8, 8, 'up'); S.npcWander('lea', 0); } else S.npcWander('lea', 1);
  if (!solved && flag('d3_ask_jasmina') && !flag('d3_view')) S.npcFollow('jasmina');
  else if (flag('d3_view')) { S.npcPlace('jasmina', 6, 3, 'up'); S.npcWander('jasmina', 1); } else S.npcWander('jasmina', 1);
  if (!solved && flag('d3_ida_follow') && !flag('d3_c_ida')) S.npcFollow('ida');
  else if (flag('d3_c_ida')) { S.npcPlace('ida', 16, 6, 'up'); S.npcWander('ida', 0); } else S.npcWander('ida', 1);
}

// ✏️ the evidence on the roof, drawn on top of the map: Maja's glass, the wet footprints, the coat rack
const GLASS = [7, 3];                                   // the glass stands on the railing just above this tile
const PRINTS = [[7, 4], [7, 5], [8, 6], [9, 7], [9, 8]]; // from the railing to the door (the heater is at 8,7)
const COATS = [11, 10];                                  // the coat rack on the stair-house wall, right of the door
function drawEvidence(scene) {
  if (!scene?.add) return;
  const D = 6; // above the floor, below people
  // the glass: a little champagne flute on the parapet, half full
  const gx = GLASS[0] * TS + 9, gy = GLASS[1] * TS - 2;
  scene.add.rectangle(gx, gy, 3, 5, 0xe8eef2, 0.55).setDepth(D);
  scene.add.rectangle(gx, gy + 1, 3, 3, 0xf2c76b, 0.9).setDepth(D);
  scene.add.rectangle(gx, gy + 4, 1, 3, 0xe8eef2, 0.7).setDepth(D);
  scene.add.rectangle(gx + 4, gy + 3, 4, 7, 0x2a3140, 0.5).setDepth(D); // the dry phone-shaped patch
  // footprints: little dark ovals, left/right
  PRINTS.forEach(([tx, ty], i) => {
    for (const k of [0, 1]) {
      const x = tx * TS + 5 + k * 6, y = ty * TS + 4 + k * 7;
      scene.add.ellipse(x, y, 3, 5, 0x10131c, 0.4).setDepth(D);
    }
    if (i < PRINTS.length - 1) scene.add.ellipse(tx * TS + 8, ty * TS + 13, 3, 5, 0x10131c, 0.3).setDepth(D);
  });
  // the coat rack: a rail with three hooks – two coats, one empty hook ("SOFIE")
  const cx = COATS[0] * TS, cy = COATS[1] * TS;
  scene.add.rectangle(cx + 12, cy + 3, 22, 2, 0x6b4a2a).setDepth(D);
  [4, 12, 20].forEach((dx) => scene.add.rectangle(cx + dx + 1, cy + 5, 1, 2, 0xb8b0a0).setDepth(D));
  scene.add.rectangle(cx + 5, cy + 10, 6, 10, 0x2b2f3a).setDepth(D);
  scene.add.rectangle(cx + 13, cy + 10, 6, 10, 0x8a3a4a).setDepth(D);
}

// a small notebook button in the corner: statements + evidence
function counter() {
  let el = document.getElementById('d3-counter');
  if (!flag('d3_started') || state.solved[3]) { if (el) el.remove(); return; }
  if (!el) {
    el = document.createElement('div'); el.id = 'd3-counter'; el.className = 'search-counter nb3-btn';
    el.onclick = () => { if (!ui.busy) notebook(); };
    document.getElementById('ui').append(el);
  }
  el.innerHTML = `📓 Notesbog · udsagn <b>${sHave().length}/${CLUES.length}</b> · beviser <b>${eHave().length}/${EVIDENCE.length}</b>`;
}
export function onEnter(area, scene) { S = scene || null; counter(); if (area === 'inside') { movers(); drawEvidence(scene); } }

// the notebook: everything you've got so far (and what's still missing)
function notesHtml() {
  const st = CLUES.map((c) => !flag(c.flag) ? `<div class="d3-st locked">🔒 ${c.lock || ''}</div>`
    : c.id === 'laura' && flag('d3_lie')
      ? `<div class="d3-st"><b>${c.who}:</b> <s>"${c.text}"</s><br><b>${c.who} (rettet):</b> "${LAURA_TRUE}"</div>`
      : `<div class="d3-st"><b>${c.who}:</b> "${c.text}"</div>`).join('');
  const ev = EVIDENCE.map((e) => flag(e.flag) ? `<div class="d3-st nb3-ev"><b>🔎 ${e.title}:</b> ${e.text}</div>` : `<div class="d3-st locked">🔒 ${e.where}</div>`).join('');
  return `<div class="nb3-h">Udsagn</div>${st}<div class="nb3-h">Beviser</div>${ev}`;
}
function notebook() {
  return ui.message('📓 Notesbog · Festen på taget', `<div class="nb3">${notesHtml()}</div>`, 'Luk', 'logic');
}

// a statement or a piece of evidence was unlocked; Henrik texts after the third side quest
async function unlock(f, toastText) {
  if (flag(f)) return;
  setFlag(f); counter(); sfx('clue');
  ui.toast(toastText || `Nyt i notesbogen (📓 ${sHave().length + eHave().length} / ${CLUES.length + EVIDENCE.length})`);
  if (doneQ() === 3 && !flag('d3_sms')) {
    setFlag('d3_sms');
    await ui.talk([
      [null, '📱 Din telefon summer. En sms fra Henrik Bach:'],
      ['Henrik Bach', '"Hvordan går det på taget? Spørg gæsterne, om de så en ældre mand med gråt hår nede på gaden. Torben Kjær har gråt hår. Bare en tanke. – H."', 'henrik'],
    ]);
  }
  if (ready()) ui.toast(flag('d3_lie') ? 'Notesbogen er fuld. Gå til Sofie ved højbordet.' : 'Notesbogen er fuld. Men passer alle forklaringerne med beviserne?', 5500);
}

// pick something from the notebook (evidence, or statements too): resolves with 'e:id' / 's:id' or null
function pickFrom(title, sub, { statements = false } = {}) {
  return new Promise((resolve) => {
    const items = [
      ...(statements ? sHave().map((c) => ({ k: `s:${c.id}`, t: `💬 ${c.who}`, d: stText(c) })) : []),
      ...eHave().map((e) => ({ k: `e:${e.id}`, t: `🔎 ${e.title}`, d: e.text })),
    ];
    const m = ui.modal(`<h2>${title}</h2><div class="sub">${sub}</div>
      <div class="pk3">${items.map((it) => `<button class="pk3-i" data-k="${it.k}"><b>${it.t}</b><span>${it.d}</span></button>`).join('')}</div>
      <div class="row"><button class="btn ghost pk3-x">Tilbage</button></div>`, 'q3 pk3-m');
    m.box.addEventListener('keydown', (e) => e.stopPropagation());
    const done = (v) => { m.close(); resolve(v); };
    m.box.querySelector('.pk3-x').onclick = () => done(null);
    m.box.querySelectorAll('.pk3-i').forEach((b) => { b.onclick = () => done(b.dataset.k); });
  });
}

// ---------- small side-quest windows ----------
function mini(title, html, setup) {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>${title}</h2>${html}<div class="cf-feedback q3-fb"></div><div class="row q3-row"><button class="btn ghost q3-close">Luk</button></div>`, 'q3');
    const box = m.box, fb = box.querySelector('.q3-fb');
    box.addEventListener('keydown', (e) => e.stopPropagation());
    const say = (t, bad) => { fb.innerHTML = t; fb.classList.toggle('bad', !!bad); };
    const end = (ok) => { m.close(); resolve(ok); };
    box.querySelector('.q3-close').onclick = () => end(false);
    setup(box, { say, end });
  });
}
// light the heater: open the valve the right amount and press the igniter
function heaterMini() {
  return mini('Terrassevarmeren', `<div class="sub">Gasflasken er sat på. Åbn ventilen og tryk på tænderen. For lidt gas, og den tænder ikke – for meget, og den blusser op og slukker.</div>
    <div class="q3-heater"><div class="q3-flame"></div><svg viewBox="0 0 80 120"><rect x="36" y="20" width="8" height="90" fill="#777"/><path d="M14 20 L66 20 L58 8 L22 8 Z" fill="#888"/><rect x="26" y="104" width="28" height="12" fill="#555"/><rect x="50" y="70" width="18" height="36" rx="5" fill="#c0453f"/></svg></div>
    <label class="q3-lbl">Ventil: <b class="q3-val">0</b> %<input type="range" class="q3-valve" min="0" max="100" value="0"></label>
    <div class="row"><button class="btn q3-ign">🔥 Tænd</button></div>`, (box, { say, end }) => {
    const v = box.querySelector('.q3-valve'), flame = box.querySelector('.q3-flame');
    v.oninput = () => { box.querySelector('.q3-val').textContent = v.value; };
    let clicks = 0;
    box.querySelector('.q3-ign').onclick = () => {
      const a = +v.value; clicks++;
      if (a < 30) return say(clicks > 1 ? 'Klik… klik… Der kommer ikke nok gas igennem.' : 'Klik. Ingenting.', true);
      if (a > 65) { flame.className = 'q3-flame big'; setTimeout(() => { flame.className = 'q3-flame'; }, 600); return say('WUSH! Den blusser op – og slukker igen. For meget gas.', true); }
      flame.className = 'q3-flame on'; sfx('click');
      say('Den tænder med et blødt pust og begynder at gløde.');
      box.querySelector('.q3-ign').disabled = true;
      setTimeout(() => end(true), 1200);
    };
  });
}
// Aksel's laptop: a four-digit code
function pinMini() {
  return mini('Aksels laptop', `<div class="sub">"MAJA 48 🎉" står på låseskærmen. Fire cifre.</div>
    <div class="q3-pin"><div class="q3-dots">····</div><div class="q3-keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, 'OK'].map((k) => `<button class="btn ghost q3-k">${k}</button>`).join('')}</div></div>`, (box, { say, end }) => {
    let code = '';
    const dots = box.querySelector('.q3-dots');
    const show = () => { dots.textContent = code.padEnd(4, '·').replace(/\d/g, '•'); };
    box.querySelectorAll('.q3-k').forEach((b) => b.onclick = () => {
      const k = b.textContent; sfx('click');
      if (k === '⌫') code = code.slice(0, -1);
      else if (k === 'OK') {
        if (code === '4848') { dots.textContent = '✓'; say('Låst op. Playlisten "MAJA 48 🎉" har en log over, hvornår der blev trykket på pause.'); setTimeout(() => end(true), 1300); return; }
        say('Forkert kode. Hvad sagde Aksel om koden?', true); code = '';
      } else if (code.length < 4) code += k;
      show();
    });
    show();
  });
}
// Ida's phone, now charged: her texts from the party
function smsMini() {
  return mini('Idas telefon', `<div class="sub">Telefonen vågner. Beskeder til "Mads 🔥":</div>
    <div class="q3-sms">
      <div class="q3-b">22:58 · Festen er i gang! Maja ligner en rockstjerne 🎉</div>
      <div class="q3-b">23:31 · Står IKKE ved baren, køen er vanvittig 🙄</div>
      <div class="q3-b">23:43 · Maja løb lige fra festen?? Midt i det hele</div>
      <div class="q3-b">00:21 · Tager snart hjem. Jasmina bliver til de lukker 😂</div>
      <div class="q3-b me">00:22 · Mads: Kig forbi på vejen? 😏</div>
    </div>`, (box, { end }) => {
    box.querySelector('.q3-row').insertAdjacentHTML('beforeend', '<button class="btn q3-ok">Notér</button>');
    box.querySelector('.q3-ok').onclick = () => end(true);
  });
}
// the door log at the street door: pick out the guests
function doorMini() {
  const LOG = [['23:41', 'Hoveddør åbnet indefra', true, 'Maja'], ['23:45', 'Hoveddør åbnet indefra', true], ['00:02', 'Dørtelefon: "Wolt – madlevering til 2. sal"', false], ['00:05', 'Hoveddør åbnet indefra (2. sal, budet går)', false], ['00:15', 'Hoveddør åbnet indefra', true], ['00:30', 'Hoveddør åbnet indefra', true], ['00:44', 'Hoveddør åbnet udefra – nøglebrik "1. th"', false], ['00:50', 'Hoveddør åbnet indefra', true], ['01:05', 'Hoveddør åbnet indefra – nøglebrik "3. tv" (hundeluftning)', false], ['01:30', 'Hoveddør åbnet indefra', true]];
  return mini('Dørloggen', `<div class="sub">Dørtelefonens log mandag nat. Sofie: "Gæsterne havde ingen nøglebrik – de gik bare ud." Marker de linjer, der er gæster fra festen (ikke Maja).</div>
    <div class="q3-log">${LOG.map(([t, d], i) => `<label class="q3-li"><input type="checkbox" data-i="${i}"> <b>${t}</b> ${d}</label>`).join('')}</div>`, (box, { say, end }) => {
    box.querySelector('.q3-row').insertAdjacentHTML('beforeend', '<button class="btn q3-ok">Tjek</button>');
    box.querySelector('.q3-ok').onclick = () => {
      const pick = [...box.querySelectorAll('.q3-log input')].map((c) => c.checked);
      const right = LOG.every(([, , guest, maja], i) => pick[i] === (guest && !maja));
      if (right) { say('Fem gæster: 23:45, 00:15, 00:30, 00:50 og 01:30.'); setTimeout(() => end(true), 1200); }
      else say('Ikke helt. Maja tæller ikke med, og naboer har nøglebrik. Madbuddet er heller ikke gæst.', true);
    };
  });
}

// Jasmina's cognitive interview: four rounds, pick the good open question each time
const INTERVIEW = [
  { q: ['Luk øjnene. Hvad kunne du se fra, hvor du stod?', 'Stod du ved rækværket sammen med Maja?', 'Hvor meget havde du egentlig drukket?'],
    a: ['Lys. Tivolis julelys på den anden side af boulevarden. Og regnen, der blæste ind i ansigtet.', 'Nu ved jeg ikke, om jeg husker det, eller om du lige har sat det i hovedet på mig. Det er et ledende spørgsmål.', 'To drinks! Og nu har jeg ikke lyst til at sige mere.'] },
  { q: ['Hvad kunne du høre omkring dig?', 'Hørte du Maja sige noget om en station?', 'Var musikken god?'],
    a: ['Bas fra Aksels højttalere. Nogen, der råbte noget nede fra gaden. Og Majas telefon, der ringede lige ved siden af mig.', 'Hov – nu fodrer du mig med svaret. Det må man ikke i et interview.', 'Musikken? Den var… fin. Men det hjælper os ikke.'] },
  { q: ['Fortæl alt – også det, der virker ligegyldigt.', 'Så du en grå bil?', 'Hvorfor gik du ikke efter hende?'],
    a: ['Okay… Kagen var våd af regn. Nogen ved kagebordet pegede ned på gaden og sagde noget om en bil. Maja havde telefonen for øret.', 'En grå bil? Måske? Nu er jeg i tvivl – det er præcis sådan, falske minder opstår.', 'Det… det ved jeg ikke. Tak, nu får jeg dårlig samvittighed i stedet for at huske.'] },
  { q: ['Prøv at fortælle det baglæns – fra Maja løb og tilbage.', 'Det var Torben Kjær, der ringede, ikke?', 'Er du helt sikker på det, du har sagt?'],
    a: ['Hun løb. Før det lagde hun på. Før det sagde hun "om et kvarter"… og jeg kiggede væk, over på Tivoli – ikke ned på gaden.', 'Hvem? Det navn har jeg aldrig hørt. Lad være med at lede mig.', 'Nu bliver jeg usikker på det hele. Pres virker ikke.'] },
];
function interviewMini() {
  return mini('Det kognitive interview', `<div class="sub">Jasmina studerer psykologi: "Åbne spørgsmål, genskab stemningen, intet ledende." Vælg det bedste spørgsmål i hver runde.</div>
    <div class="q3-iv"><div class="q3-round"></div><div class="q3-qs"></div><div class="q3-log2"></div></div>`, (box, { say, end }) => {
    let r = 0;
    const log = box.querySelector('.q3-log2');
    const show = () => {
      box.querySelector('.q3-round').textContent = `Runde ${r + 1} af ${INTERVIEW.length}`;
      const order = [0, 1, 2].sort(() => Math.random() - 0.5);
      box.querySelector('.q3-qs').innerHTML = order.map((i) => `<button class="btn ghost q3-q" data-i="${i}">"${INTERVIEW[r].q[i]}"</button>`).join('');
      box.querySelectorAll('.q3-q').forEach((b) => b.onclick = () => {
        const i = +b.dataset.i, ans = INTERVIEW[r].a[i];
        if (i === 0) {
          sfx('click'); log.insertAdjacentHTML('beforeend', `<div class="q3-ans"><b>Du:</b> ${INTERVIEW[r].q[0]}<br><b>Jasmina:</b> ${ans}</div>`);
          say(''); r++;
          if (r === INTERVIEW.length) {
            box.querySelector('.q3-qs').innerHTML = ''; box.querySelector('.q3-round').textContent = 'Interviewet er færdigt.';
            log.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            box.querySelector('.q3-row').insertAdjacentHTML('beforeend', '<button class="btn q3-ok">Videre</button>');
            box.querySelector('.q3-ok').onclick = () => end(true);
          }
          else show();
        } else say(`Jasmina: "${ans}"`, true);
      });
    };
    show();
  });
}

// ---------- dialogue ----------
const INTRO = {
  jasmina: [[J, `Hej. ${J} – jeg har kendt Maja siden gymnasiet. Jeg læser psykologi nu, så jeg burde vide, hvordan hukommelse virker. Men lige nu er der bare tåge.`]],
  laura: [[LA, `${LA}. Jeg mixer lyden på "Kolde Spor". Maja kalder mig "ørerne".`]],
  lea: [[LE, `${LE}. Jeg bor på fjerde sal. Sofie inviterede mig, så jeg ikke ville klage over larmen.`]],
  aksel: [[AK, `${AK}. Jeg var DJ til festen – Sofie hyrede mig. Maja stod og ønskede sange hele aftenen, og hun har elendig musiksmag.`]],
  ida: [[ID, `${ID}. Maja og jeg har været veninder, siden vi læste sammen. Jeg er her for hendes skyld.`]],
};

// Ida plugs her phone in at the DJ booth and reads her texts
async function idaCharges() {
  S?.npcGoTo?.('ida', 16, 6, 0);
  await ui.talk([[ID, 'Sådan. Kom nu, kom nu…', 'ida'], [null, 'Telefonen lader op i DJ-pulten. Efter et par minutter vågner den.']]);
  const ok = await smsMini();
  if (!ok) return;
  await ui.talk([
    [ID, 'Ja okay, jeg skriver lidt for meget med Mads. Men nu er det jo godt for noget.', 'ida'],
    [ID, 'Og nu kan jeg huske det. Jeg stod ved kagebordet, fordi køen i baren var vanvittig.', 'ida'],
    [ID, `"${CLUES[4].text}"`, 'ida'],
  ]);
  await unlock('d3_c_ida', 'Nyt udsagn + nyt bevis: Idas sms\'er');
}

async function guest(id) {
  const name = GUESTS[id].name;
  const solved = !!state.solved[3];
  if (!flag('d3_started')) return ui.say(name, 'Har du talt med Sofie? Det er hendes tag – hun har styr på det her.', id);
  const clue = CLUES.find((c) => c.id === id);

  if (id === 'lea') {
    if (flag('d3_c_lea') || solved) return ui.say(LE, 'Endelig varme. Jeg er tilbage i Australien – næsten.', 'lea');
    if (flag('d3_heater')) {
      await ui.talk([[LE, 'Åh… varme. Tak. Nu kan jeg tænke igen.', 'lea'], [LE, `"${clue.text}"`, 'lea']]);
      return unlock('d3_c_lea');
    }
    if (!flag('d3_ask_lea')) {
      await ui.talk([...INTRO.lea.map((l) => [...l, 'lea']),
        [LE, 'Undskyld, jeg kan slet ikke tænke. Jeg er lige kommet hjem fra fem måneder i Australien. 35 grader hver dag. Og nu det her.', 'lea'],
        [LE, 'Varmelampen er gået ud. Gasflasken er tom – men Sofie har en ny et sted heroppe. Hvis du kan få den tændt, så skal jeg nok prøve at huske.', 'lea']]);
      setFlag('d3_ask_lea'); return;
    }
    return ui.say(LE, flag('d3_gas') ? 'Du har gasflasken! Sæt den på varmelampen.' : 'Gasflasken… Sofie gemmer altid ting bag plantekasserne.', 'lea');
  }

  if (id === 'laura') {
    if (solved) return ui.say(LA, 'Hvis du skal bruge lydfilerne fra podcasten, så sig til. Jeg har det hele. Og … undskyld igen.', 'laura');
    if (flag('d3_lie')) return ui.say(LA, 'Jeg stod i baren. Champagne til skålen. Det er sandheden, jeg lover.', 'laura');
    if (flag('d3_c_laura')) {
      // ✏️ THE LIE: she sticks to her story until she's shown the playlist log
      await ui.say(LA, 'Jeg har sagt det, jeg ved. Ved rækværket, høj musik, "Emil". Mere er der ikke.', 'laura');
      if (!eHave().length) return;
      const c = await ui.choose(LA, 'Var der andet?', ['Din forklaring passer ikke …', 'Nej, det var det'], 'laura');
      if (c !== 0) return;
      const k = await pickFrom('Hvad passer ikke?', 'Laura siger, at hun stod ved rækværket, og at musikken var så høj, at hun kun hørte ét ord. Hvilket bevis viser, at det ikke kan passe?');
      if (!k) return;
      if (k !== 'e:playlist') {
        sfx('wrong');
        return ui.say(LA, k === 'e:glass' || k === 'e:prints' ? 'Ja, Maja stod ved rækværket. Det har jeg da også sagt. Og?' : 'Og hvad har det med mig at gøre?', 'laura');
      }
      sfx('clue');
      await ui.talk([
        [N(), 'Aksels log: musikken blev sat på pause kl. 23:39 – til Sofies tale. Der var helt stille, da telefonen ringede. Så hvordan kunne musikken overdøve Maja?'],
        [LA, '…', 'laura'],
        [LA, 'Okay. Okay! Jeg stod ikke ved rækværket.', 'laura'],
        [LA, `"${LAURA_TRUE}"`, 'laura'],
        [LA, 'Alle snakkede om Emil bagefter, og jeg tænkte … hvis jeg sagde det, så ville det hjælpe med at finde hende. Det var dumt.', 'laura'],
      ]);
      setFlag('d3_lie'); counter();
      ui.toast('🔎 Løgnen er afsløret. Laura har rettet sin forklaring i notesbogen.', 5000);
      if (ready()) ui.toast('Notesbogen er fuld. Gå til Sofie ved højbordet.', 5000);
      return;
    }
    if (flag('d3_pods_case') && flag('d3_pods_left')) {
      await ui.talk([[LA, 'Mine AirPods! Begge to! Okay, jeg er din. Spørg løs.', 'laura'], [LA, `"${clue.text}"`, 'laura']]);
      return unlock('d3_c_laura');
    }
    if (!flag('d3_ask_laura')) {
      await ui.talk([...INTRO.laura.map((l) => [...l, 'laura']),
        [LA, 'Og "ørerne" har mistet sine AirPods. Et sted heroppe i går aftes. De kostede en formue.', 'laura'],
        [LA, 'Find dem, så snakker jeg. Indtil da er jeg i sorg.', 'laura']]);
      setFlag('d3_ask_laura'); return;
    }
    if (flag('d3_pods_case')) return ui.say(LA, 'Etuiet! Men den venstre mangler stadig. Den kan være trillet hvor som helst – det har regnet hele natten.', 'laura');
    return ui.say(LA, 'Har du kigget under stolene? Jeg sad derovre en del af aftenen.', 'laura');
  }

  if (id === 'aksel') {
    if (flag('d3_c_aksel') || solved) return ui.say(AK, 'Hun ville have hadet, at festen sluttede sådan her. Hun elsker en god slutning.', 'aksel');
    if (flag('d3_laptop')) {
      await ui.talk([[AK, 'Der er den. Playlisten – og loggen. Jeg logger alt, det er en DJ-ting. Okay… nu kan jeg huske det.', 'aksel'], [AK, `"${clue.text}"`, 'aksel'],
        [AK, 'Og hey – du må gerne låne min oplader. Den hænger i pulten. Hvis nogen har en død telefon.', 'aksel']]);
      setFlag('d3_charger');
      return unlock('d3_c_aksel');
    }
    if (!flag('d3_ask_aksel')) {
      await ui.talk([...INTRO.aksel.map((l) => [...l, 'aksel']),
        [AK, 'Hvad jeg lagde mærke til? Uden min playliste aner jeg det ikke. Jeg husker alt i sange.', 'aksel'],
        [AK, 'Laptoppen står i DJ-pulten, men den er låst, og jeg er for tømmermændsramt til at taste. Koden er Majas afsnit. To gange. Det kan jeg aldrig glemme.', 'aksel']]);
      setFlag('d3_ask_aksel'); return;
    }
    return ui.say(AK, 'Laptoppen står i DJ-pulten. Koden er Majas afsnit – to gange.', 'aksel');
  }

  if (id === 'ida') {
    if (flag('d3_c_ida') || solved) return ui.say(ID, 'Mads har skrevet tre gange. Han må vente – jeg bliver, til I finder hende.', 'ida');
    if (!flag('d3_ask_ida')) {
      await ui.talk([...INTRO.ida.map((l) => [...l, 'ida']),
        [ID, 'Jeg skrev med mit fling hele aftenen – også da det skete. Men min telefon døde i nat, og jeg har ingen oplader.', 'ida'],
        [ID, flag('d3_charger') ? 'Vent – har du Aksels oplader?' : 'Måske har Aksel en? DJ\'s har altid kabler. Men han er ikke til at snakke med i dag.', 'ida']]);
      setFlag('d3_ask_ida');
      if (!flag('d3_charger')) return;
    }
    if (flag('d3_charger') && !flag('d3_ida_follow')) {
      await ui.say(ID, 'Aksels oplader? Du er en engel. Den sidder i pulten, ikke? Kom, jeg går med.', 'ida');
      setFlag('d3_ida_follow'); S?.npcFollow?.('ida'); ui.toast('Ida følger med dig. Gå hen til DJ-pulten.', 4500);
      if (!S?.npcFollow) return idaCharges(); // (test page: nobody walks)
      return;
    }
    if (flag('d3_ida_follow')) return ui.say(ID, 'DJ-pulten – der er en stikkontakt under laptoppen.', 'ida');
    return ui.say(ID, 'Spørg Aksel om en oplader. DJ\'s har altid kabler.', 'ida');
  }

  if (id === 'jasmina') {
    if (flag('d3_c_jasmina') || solved) return ui.say(J, 'Det kognitive interview virker altså. Jeg skal huske at fortælle min vejleder det. Find hende.', 'jasmina');
    if (flag('d3_view')) {
      await ui.say(J, 'Okay. Vi gør det ordentligt – som et kognitivt interview. Åbne spørgsmål, ingen ledende. Jeg siger til, hvis du sætter noget i hovedet på mig.', 'jasmina');
      if (!(await interviewMini())) return;
      await ui.talk([[J, 'Der… nu er det der. Regnen, lysene, Maja ved siden af mig.', 'jasmina'], [J, `"${clue.text}"`, 'jasmina']]);
      return unlock('d3_c_jasmina');
    }
    if (!flag('d3_ask_jasmina')) {
      await ui.talk([...INTRO.jasmina.map((l) => [...l, 'jasmina']),
        [J, 'Vi har lige haft om vidnepsykologi. Hukommelse er ikke en video – den bliver genskabt, hver gang man husker. Og den kan forurenes.', 'jasmina'],
        [J, 'Det bedste er et kognitivt interview: man går tilbage til stedet, genskaber stemningen og stiller åbne spørgsmål.', 'jasmina'],
        [J, 'Så tag mig med derhen, hvor jeg stod. Gå hen til rækværket og kig ud – jeg følger efter dig.', 'jasmina']]);
      setFlag('d3_ask_jasmina'); S?.npcFollow?.('jasmina'); ui.toast('Jasmina følger med dig. Gå hen til rækværket.', 4500); return;
    }
    return ui.say(J, 'Rækværket først. Konteksten skal genskabes – det er hele pointen.', 'jasmina');
  }
  return undefined;
}

export async function interact(id, api) {
  if (api?.scene) S = api.scene;
  const solved = !!state.solved[3];
  counter();

  if (id === 'sofie') {
    if (solved) { await ui.say(SOFIE, 'Nørrebro St.... Jeg skulle have fulgt hende ned. Find hende, ikke?', 'sofie'); return true; }
    if (!flag('d3_started')) {
      await ui.talk([
        [SOFIE, `Du må være ${N()}. Sofie Dam. Velkommen på taget – eller det, der er tilbage af festen.`, 'sofie'],
        [SOFIE, `Krogh bad mig samle gæsterne igen. ${J}, ${LA}, ${LE}, ${AK} og ${ID}. De var her alle sammen mandag aften.`, 'sofie'],
        [SOFIE, 'Maja stod ved rækværket ud mod boulevarden, da telefonen ringede kl. 23:40. Et minut efter løb hun.', 'sofie'],
        [SOFIE, 'Hvis vi kan lægge en tidslinje over de minutter – hvem så hvad, og hvornår – så finder vi måske ud af, hvad der skete.', 'sofie'],
        [SOFIE, 'Men jeg advarer dig: de er trætte, tømmermændsramte og sure. Ingen giver dig noget gratis i dag.', 'sofie'],
        [SOFIE, 'Og kig dig omkring heroppe. Ingen har ryddet op siden mandag.', 'sofie'],
        [SOFIE, 'Og bare rolig: politiet bad os holde tæt om festen. Ingen af os har sagt et ord til nogen. Heller ikke til pressen.', 'sofie'],
        [SOFIE, `Jeg kan starte: "${CLUES[0].text}"`, 'sofie'],
      ]);
      setFlag('d3_started'); counter();
      ui.toast('📓 Din notesbog er åben (øverst på skærmen). Saml udsagn fra gæsterne og beviser på taget.', 6000);
      return true;
    }
    if (!flag('d3_c_door') && !flag('d3_ask_door')) {
      await ui.talk([[SOFIE, 'Hoveddøren logger, hver gang den åbnes. Men loggen viser også naboer og madbude.', 'sofie'],
        [SOFIE, 'Den kan læses på dørtelefonen nede på gaden. Hvis du sorterer gæsterne fra, har vi præcise tidspunkter.', 'sofie']]);
      setFlag('d3_ask_door');
    }
    if (!ready()) {
      const ms = CLUES.length - sHave().length, me = EVIDENCE.length - eHave().length;
      const miss = [ms && `${ms} ${ms === 1 ? 'udsagn' : 'udsagn'}`, me && `${me} ${me === 1 ? 'bevis' : 'beviser'}`].filter(Boolean).join(' og ');
      const c = await ui.choose(SOFIE, `Vi mangler stadig ${miss}, før vi kan lægge tidslinjen.`, ['Åbn notesbogen', 'Jeg leder videre'], 'sofie');
      if (c === 0) await notebook();
      return true;
    }
    if (!flag('d3_lie')) {
      await ui.talk([
        [SOFIE, 'Det ser ud til, at vi har det hele. Men inden vi lægger tidslinjen …', 'sofie'],
        [SOFIE, 'Én af forklaringerne skurrer i mine ører. Læg dem ved siden af beviserne. Siger de alle sammen det samme?', 'sofie'],
      ]);
      return true;
    }
    const pick = await ui.choose(SOFIE, flag('d3_timeline') ? 'Tidslinjen ligger klar. Lad os konkludere.' : 'Alt er samlet – og nu taler alle sandt. Lad os lægge tidslinjen.', ['Til højbordet', 'Ikke endnu'], 'sofie');
    if (pick === 0) await api.startLevel();
    return true;
  }

  if (GUESTS[id]) { await guest(id); return true; }

  if (id === 'poelse') {
    if (solved) { await ui.say(BENT, 'En fransk hotdog? Nej, du er på arbejde. Held og lykke, betjent.', 'poelse'); return true; }
    if (flag('d3_c_bent')) { await ui.say(BENT, 'Den grå bil holdt lige dér, i busbanen. Kig på kvitteringen – så ved du, hvornår han kørte.', 'poelse'); return true; }
    await ui.say(BENT, 'Hva\' skulle det være? Jeg snakker bedst, mens jeg laver mad.', 'poelse');
    const o = await ui.choose(BENT, 'Hvad skal det være?', ['Bare en kaffe, tak', 'En fransk hotdog med det hele', 'Ingenting – jeg er fra politiet'], 'poelse');
    if (o === 2) { await ui.say(BENT, 'Politi? Så kan du godt købe en hotdog. Det er mit fortov.', 'poelse'); return true; }
    if (o === 0) { await ui.say(BENT, 'Kaffe? Det her er en pølsevogn. Prøv igen.', 'poelse'); return true; }
    await ui.talk([
      [BENT, 'Sådan! Ristede løg, remo, agurk – det hele. Bent. Jeg har stået her i 22 år.', 'poelse'],
      [BENT, 'Mandag aften? Der var fest deroppe på taget.', 'poelse'],
      [BENT, `"${CLUES[6].text}"`, 'poelse'],
      [BENT, 'Hvornår? Vent … den hotdog lå lige i kassen, da bussen dyttede. Her – jeg gemmer alle kvitteringer. Skattevæsenet, du ved.', 'poelse'],
    ]);
    setFlag('d3_greycar');
    await unlock('d3_c_bent', 'Nyt udsagn + nyt bevis: Bents kvittering');
    return true;
  }

  // the evidence on the roof (can be found any time after talking to Sofie)
  if (!solved && flag('d3_started')) {
    for (const [obj, eid] of [['glass', 'glass'], ['prints', 'prints'], ['coatrack', 'coat']]) {
      if (id !== obj) continue;
      const e = EVIDENCE.find((x) => x.id === eid);
      await ui.say(null, e.text);
      if (!flag(e.flag)) await unlock(e.flag, `🔎 Nyt bevis: ${e.title}`);
      return true;
    }
  }

  // side-quest objects
  if (!solved && flag('d3_started')) {
    if (id === 'planter' && flag('d3_ask_lea') && !flag('d3_gas')) { await ui.say(null, 'Bag plantekassen, under en presenning: en ny gasflaske. Tung, men den kan bæres.'); setFlag('d3_gas'); ui.toast('Fundet: gasflaske'); return true; }
    if (id === 'heater' && flag('d3_gas') && !flag('d3_heater')) {
      await ui.say(null, 'Du skruer gasflasken på varmelampen.');
      if (await heaterMini()) { setFlag('d3_heater'); S?.npcGoTo?.('lea', 8, 8, 0); ui.toast('Varmelampen gløder – og Lea kommer straks hen til varmen.', 4500); }
      return true;
    }
    if (id === 'chair' && flag('d3_ask_laura') && !flag('d3_pods_case')) { await ui.say(null, 'Under en af de våde havestole: et hvidt AirPods-etui. Den højre ligger i. Den venstre mangler.'); setFlag('d3_pods_case'); ui.toast('Fundet: AirPods-etui (1 af 2)'); return true; }
    if (id === 'puddle' && flag('d3_pods_case') && !flag('d3_pods_left')) { await ui.say(null, 'Noget hvidt glimter i vandpytten. Den venstre AirPod! Lidt våd, men den virker vist.'); setFlag('d3_pods_left'); ui.toast('Fundet: den venstre AirPod'); return true; }
    if (id === 'dj' && flag('d3_ida_follow') && !flag('d3_c_ida')) { await idaCharges(); return true; }
    if (id === 'dj' && flag('d3_ask_aksel') && !flag('d3_laptop')) {
      if (await pinMini()) { setFlag('d3_laptop'); counter(); sfx('clue'); ui.toast('🔎 Nyt bevis: Aksels playliste-log. Fortæl det til Aksel.', 4500); }
      return true;
    }
    if ((id === 'railing' || id === 'tivoli') && flag('d3_ask_jasmina') && !flag('d3_view')) {
      await ui.say(null, 'Du læner dig ud over rækværket. Tivolis julelys glimter på den anden side af boulevarden, og regnen blæser lige ind i ansigtet. Nede på busbanen holder ingen biler i dag.');
      setFlag('d3_view'); S?.npcWander?.('jasmina', 0);
      await ui.say(J, 'Okay. Lige her. Vi gør det ordentligt – som et kognitivt interview. Åbne spørgsmål, ingen ledende. Jeg siger til, hvis du sætter noget i hovedet på mig.', 'jasmina');
      if (await interviewMini()) {
        await ui.talk([[J, 'Der… nu er det der. Regnen, lysene, Maja ved siden af mig.', 'jasmina'], [J, `"${CLUES[5].text}"`, 'jasmina']]);
        await unlock('d3_c_jasmina');
      } else ui.toast('Tal med Jasmina, når du er klar til interviewet.');
      return true;
    }
    if (id === 'doorbell' && flag('d3_ask_door') && !flag('d3_c_door')) {
      if (await doorMini()) {
        await ui.say(null, '📱 Sofie skriver: "Fem gæster – godt! Nu har vi præcise tider på, hvornår folk gik."');
        await unlock('d3_c_door', '🔎 Nyt bevis: Dørloggen');
      }
      return true;
    }
  }
  if (id === 'railing' && flag('d3_started') && !solved) {
    await ui.say(null, flag('d3_e_glass') ? 'Her stod Maja, da telefonen ringede. Man kan se lige ned på busbanen – og på pølsevognen.'
      : 'Her stod Maja, da telefonen ringede. Man kan se lige ned på busbanen – og på pølsevognen. Lidt længere henne står der noget efterladt på rækværket.');
    return true;
  }
  if (id === 'coatrack') { await ui.say(null, 'En knagerække ved døren til trappehuset. Tre knager med navneskilte.'); return true; }
  if (id === 'glass' || id === 'prints') return false;
  return false; // ordinary objects: the place's default text
}

// ---------- LEVEL 3: the timeline, then Sofie's four questions ----------
// ✏️ The timeline: each card belongs at one time (or in the bin, if it isn't true).
const SLOTS = ['23:30', '23:39', '23:40', '23:41', '23:43', '23:44', '23:45', 'X'];
const CARDS = [
  { id: 'carpark', at: '23:30', text: 'En grå stationcar parkerer i busbanen' },
  { id: 'toast', at: '23:39', text: 'Sofie slår på glasset til tale. Aksel sætter musikken på pause.' },
  { id: 'call', at: '23:40', text: 'Majas telefon ringer ved rækværket: skjult nummer' },
  { id: 'run', at: '23:41', text: 'Maja lægger på, tager Sofies regnfrakke og løber ud ad hoveddøren' },
  { id: 'carleave', at: '23:41', text: 'Den grå bil kører ud af busbanen. En bus dytter.' },
  { id: 'sms', at: '23:43', text: 'Ida skriver til Mads: "Maja løb lige fra festen??"' },
  { id: 'music', at: '23:44', text: 'Musikken starter igen' },
  { id: 'lea', at: '23:45', text: 'Lea går – og ser Maja løbe ned i metroen ved Rådhuspladsen' },
  { id: 'lie', at: 'X', text: 'Laura står ved rækværket og hører Maja sige "Emil" over den høje musik' },
];
const SHUFFLE = ['lea', 'call', 'lie', 'music', 'carpark', 'run', 'sms', 'toast', 'carleave'];

function timeline() {
  return new Promise((resolve) => {
    const pos = state.d3tl || (state.d3tl = {}); // card → slot
    let sel = null, tries = 0;
    const m = ui.modal(`
      <h2>Tidslinjen · mandag aften på taget</h2>
      <div class="sub">Tryk på et kort og derefter på et tidspunkt. Tiderne står i beviserne. Ét kort passer ikke – læg det i "Passer ikke".</div>
      <div class="d3 tl3">
        <div class="tl3-main">
          <div class="tl3-pool"></div>
          <div class="tl3-slots">${SLOTS.map((s) => `<div class="tl3-slot${s === 'X' ? ' bin' : ''}" data-s="${s}"><div class="tl3-t">${s === 'X' ? '🗑 Passer ikke' : s}</div><div class="tl3-cs"></div></div>`).join('')}</div>
        </div>
        <div class="d3-notes tl3-notes">${notesHtml()}</div>
      </div>
      <div class="cf-feedback"></div>
      <div class="row"><button class="btn ghost close">Luk</button><button class="btn ghost clear">Ryd</button><button class="btn send">Aflever</button></div>`, 'logic');
    const box = m.box, fb = box.querySelector('.cf-feedback');
    box.addEventListener('keydown', (e) => e.stopPropagation());
    const card = (c) => `<button class="tl3-c${sel === c.id ? ' sel' : ''}" data-c="${c.id}">${c.text}</button>`;
    const render = () => {
      box.querySelector('.tl3-pool').innerHTML = SHUFFLE.filter((id) => !pos[id]).map((id) => card(CARDS.find((c) => c.id === id))).join('') || '<span class="tl3-empty">Alle kort er lagt.</span>';
      box.querySelectorAll('.tl3-slot').forEach((el) => {
        el.querySelector('.tl3-cs').innerHTML = SHUFFLE.filter((id) => pos[id] === el.dataset.s).map((id) => card(CARDS.find((c) => c.id === id))).join('');
      });
      box.querySelectorAll('.tl3-c').forEach((b) => {
        b.onclick = (e) => { e.stopPropagation(); sel = sel === b.dataset.c ? null : b.dataset.c; render(); };
      });
      box.classList.toggle('tl3-picking', !!sel);
    };
    box.querySelectorAll('.tl3-slot').forEach((el) => {
      el.onclick = () => { if (!sel) return; pos[sel] = el.dataset.s; sel = null; sfx('click'); fb.textContent = ''; save(); render(); };
    });
    box.querySelector('.tl3-pool').onclick = () => { if (!sel) return; delete pos[sel]; sel = null; save(); render(); };
    render();
    const clr = box.querySelector('.clear');
    clr.onclick = () => {
      if (!clr.dataset.sure) { clr.dataset.sure = 1; clr.textContent = 'Sikker?'; return; }
      for (const k of Object.keys(pos)) delete pos[k];
      clr.textContent = 'Ryd'; delete clr.dataset.sure; sel = null; save(); render(); fb.textContent = '';
    };
    box.querySelector('.close').onclick = () => { m.close(); resolve(false); };
    box.querySelector('.send').onclick = () => {
      if (CARDS.some((c) => !pos[c.id])) { fb.innerHTML = 'Læg alle kortene først.'; return; }
      tries++;
      const wrong = CARDS.filter((c) => pos[c.id] !== c.at);
      if (!wrong.length) { sfx('clue'); m.close(); resolve(true); return; }
      sfx('wrong');
      if (tries >= 2) box.querySelectorAll('.tl3-c').forEach((b) => b.classList.toggle('bad', wrong.some((w) => w.id === b.dataset.c)));
      const binWrong = pos.lie !== 'X';
      fb.innerHTML = `Sofie kigger med: "${CARDS.length - wrong.length} af ${CARDS.length} kort ligger rigtigt.${binWrong ? ' Og ét af kortene er ikke sket – det er en forklaring, der ikke holdt.' : ''}${tries >= 2 ? ' Jeg har markeret dem, der ligger forkert.' : ' Tjek tiderne i beviserne igen.'}"`;
    };
  });
}

// ✏️ SOFIE'S QUESTIONS: pick the conclusion, then the statement/evidence that proves it.
// proof = the notebook entries that count as proof ('s:id' = statement, 'e:id' = evidence)
const QUESTIONS = [
  { q: 'Gik Maja frivilligt – eller tvang nogen hende med?',
    a: ['Frivilligt. Hun gik selv, alene og i fuld fart.', 'Nogen fra festen tvang hende med.', 'Det kan man ikke vide.'],
    no: ['', 'Hvem? Alle gæsterne er stadig heroppe, og ingen gik før 23:45.', 'Jo – vi har faktisk spor efter, hvordan hun gik.'],
    proof: ['e:prints', 'e:doorlog'], ok: 'Ét par fodspor, lige hen til døren. Hun løb selv.' },
  { q: 'Var opkaldet en overraskelse for hende?',
    a: ['Nej. Hun ventede på det.', 'Ja. Hun blev forskrækket.', 'Hun tog den ved en fejl.'],
    no: ['', 'Hun virkede ikke forskrækket – tværtimod.', 'Ved en fejl? Hun svarede jo og aftalte noget.'],
    proof: ['s:jasmina', 'e:glass'], ok: 'Telefonen lå fremme under min tale. Og hun spurgte "Nu?" – hun vidste, hvem det var.' },
  { q: 'Hvor skulle hun hen?',
    a: ['Til Nørrebro St. – inden for et kvarter.', 'Hjem til Emil.', 'Ned til den grå bil i busbanen.'],
    no: ['', 'Det var Lauras historie. Og den holdt ikke.', 'Bilen kørte i samme minut, som hun løb. Hun nåede den aldrig.'],
    proof: ['s:jasmina', 's:lea'], ok: 'Hun sagde selv "Nørrebro St. Om et kvarter." Og Lea så hende løbe ned i metroen.' },
  { q: 'Hvem ringede til hende?',
    a: ['Manden i den grå bil.', 'Emil.', 'En af gæsterne her på taget.'],
    no: ['', 'Der er intet, der peger på Emil – kun en løgn.', 'Vi stod alle sammen og hørte min tale. Ingen havde en telefon for øret.'],
    proof: ['s:ida', 's:bent', 'e:receipt'], ok: 'Han havde telefonen for øret, lagde den fra sig – og kørte. I samme minut, som hun lagde på.' },
];
function conclusion() {
  return new Promise((resolve) => {
    let qi = 0, step = 'a';
    const m = ui.modal(`<h2>Sofie spørger</h2><div class="sub">Vælg din konklusion – og vis hende, hvad der beviser den.</div>
      <div class="cc3"><div class="cc3-log"></div><div class="cc3-now"></div></div>
      <div class="cf-feedback"></div><div class="row"><button class="btn ghost close">Luk</button></div>`, 'q3 cc3-m');
    const box = m.box, fb = box.querySelector('.cf-feedback'), now = box.querySelector('.cc3-now'), log = box.querySelector('.cc3-log');
    box.addEventListener('keydown', (e) => e.stopPropagation());
    box.querySelector('.close').onclick = () => { m.close(); resolve(false); };
    const show = () => {
      const Q = QUESTIONS[qi];
      if (step === 'a') {
        now.innerHTML = `<div class="cc3-q">Spørgsmål ${qi + 1} af ${QUESTIONS.length}: <b>"${Q.q}"</b></div>${Q.a.map((t, i) => `<button class="btn ghost cc3-a" data-i="${i}">${t}</button>`).join('')}`;
        now.querySelectorAll('.cc3-a').forEach((b) => {
          b.onclick = () => {
            const i = +b.dataset.i;
            if (i !== 0) { sfx('wrong'); fb.innerHTML = `Sofie: "${Q.no[i]}"`; fb.classList.add('bad'); return; }
            fb.textContent = ''; step = 'p'; show();
          };
        });
      } else {
        now.innerHTML = `<div class="cc3-q">"${Q.a[0]}" – <b>hvad beviser det?</b></div><button class="btn cc3-p">📓 Vælg fra notesbogen</button>`;
        now.querySelector('.cc3-p').onclick = async () => {
          const k = await pickFrom('Hvad beviser det?', `"${Q.a[0]}"`, { statements: true });
          if (!k) return;
          if (!Q.proof.includes(k)) { sfx('wrong'); fb.innerHTML = 'Sofie: "Det passer måske – men det beviser det ikke."'; fb.classList.add('bad'); return; }
          sfx('click'); fb.textContent = ''; fb.classList.remove('bad');
          log.insertAdjacentHTML('beforeend', `<div class="cc3-done">✓ <b>${Q.q}</b><br>${Q.a[0]} <i>– Sofie: "${Q.ok}"</i></div>`);
          qi++; step = 'a';
          if (qi === QUESTIONS.length) {
            now.innerHTML = '<div class="cc3-q"><b>Sagen fra taget hænger sammen.</b></div>';
            box.querySelector('.row').insertAdjacentHTML('beforeend', '<button class="btn cc3-end">Videre</button>');
            box.querySelector('.cc3-end').onclick = () => { m.close(); resolve(true); };
          } else show();
        };
      }
    };
    show();
  });
}

export async function level() {
  if (!flag('d3_timeline')) {
    if (!(await timeline())) return false;
    setFlag('d3_timeline');
    await ui.talk([
      [null, 'Tidslinjen ligger på højbordet. Ni kort – otte, der skete, og én forklaring, der ikke holdt.'],
      [SOFIE, '23:40 ringer telefonen. 23:41 løber hun – og i samme minut kører bilen. Det kan ikke være en tilfældighed.', 'sofie'],
    ]);
  }
  if (!(await conclusion())) return false;
  delete state.d3tl; save();
  return true;
}

// shown when coming back to the roof after the day is solved
export function recapHtml() {
  return `<p>Fra festen på taget:</p><ul class="recap-list one">${CARDS.filter((c) => c.at !== 'X').map((c) => `<li><b>${c.at}</b> ${c.text}</li>`).join('')}</ul>`;
}

export const CLUE = {
  day: 3,
  title: 'Festen på taget',
  text: 'Kl. 23:40 ringede et skjult nummer til Maja – og hun ventede på opkaldet: "Nu? … Okay. Nørrebro St. Om et kvarter." Kl. 23:41 løb hun selv, i Sofies grønne regnfrakke. Samme minut kørte en grå stationcar ud af busbanen; manden bag rattet havde telefonen for øret. Kl. 23:45 løb hun ned i metroen ved Rådhuspladsen.',
};

export async function afterSolve() {
  counter();
  await ui.talk([
    [null, 'Brikkerne falder på plads.'],
    [SOFIE, 'Så hun fik et opkald fra skjult nummer … fra en mand, der holdt lige nedenfor, mens jeg holdt tale.', 'sofie'],
    [SOFIE, 'Han lagde på og kørte. Og hun løb ned i metroen for at møde ham på Nørrebro St. Helt frivilligt.', 'sofie'],
    [J, 'Hun lød ikke bange i telefonen. Hun lød … spændt. Som når hun har fundet en ny kilde.', 'jasmina'],
    [LA, 'Og undskyld det med Emil. Jeg skulle bare have sagt, at jeg stod i baren.', 'laura'],
    [SOFIE, 'Nørrebro St. … Hvis der er kameraer dér, så kan du se, hvem hun mødte.', 'sofie'],
  ]);
}

export async function afterBag() {
  // ✏️ the guests become her friends: after this she can call them from the phone at home (content/intro.js)
  await ui.talk([
    [null, 'Gæsterne samler sig om dig ved højbordet. Lea har stadig tæppet om skuldrene.'],
    [LA, `Du må altså ikke bare forsvinde nu, ${N()}. Vi skal ses igen – uden en forsvundet podcaster.`, 'laura'],
    [AK, 'Giv mig dit nummer. Jeg laver en gruppechat.', 'aksel'],
    [null, '📱 Aksel har tilføjet dig til gruppen <b>"Taget 🌃"</b>.'],
    [J, 'Og du skylder mig stadig en rigtig samtale. Ikke et kognitivt interview. En samtale.', 'jasmina'],
    [ID, 'Og hvis du nogensinde mangler en oplader, så ved du, hvem du ikke skal ringe til.', 'ida'],
    [LE, 'Inviter os over til dig en dag. Bare du har varme på radiatorerne.', 'lea'],
  ]);
  sfx('heart');
  ui.toast('👥 Nye venner: Jasmina, Laura, Lea, Aksel og Ida. Ring til dem fra telefonen derhjemme og inviter dem over.', 7000);
  await ui.talk([
    [null, 'Du står et øjeblik ved rækværket, hvor Maja stod. Nede på boulevarden er busbanen tom.'],
    [null, '📱 En sms fra Vicepolitiinspektør Krogh:'],
    ['Vicepolitiinspektør Krogh', '"Godt arbejde. Jeg har bestilt overvågningen fra Nørrebro St. Du gennemgår den i morgen."', 'birgitte'],
    [null, 'I morgen tager du til Nørrebro St.'],
  ]);
}
