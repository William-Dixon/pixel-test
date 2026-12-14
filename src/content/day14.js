// DAY 14 · H.C. Andersens Boulevard, Sofie's flat on 5. sal · "Indbakken"
// Who is "han", the one who has to pay Sofie (day 6)? Krogh has a search warrant for Sofie's flat. Sofie is home and says nothing.
//   1. OUTSIDE: Kasper texts (d14_ksms: "tre dage"). The street door → the intercom, Sofie buzzes you up (d14_door).
//   2. THE FLAT: Sofie by the sofa (d14_hi). Her laptop is locked. MAIN PUZZLE: guess her password from her flat.
//      Lock-screen tip: "mit første kæledyr + den sang, jeg aldrig har hørt live + året, Kolde Spor startede".
//      Small tasks: the fridge photos (flip them: d14_ph1–ph4; Bamse 2003 is hers and first, Fido is mormor's),
//      the frame of ticket stubs (d14_frame) with one stub missing → the dog crawls under the sofa (d14_stub: "aldrig 'Kolde hænder'"),
//      the shelf (d14_sh1–sh4: the old microphone, "afsnit 1 … marts 2021"). Password: Bamse + Kolde hænder + 2021 (d14_lock).
//      Mikkel calls Sofie's phone while you look (d14_phone).
//   3. HER INBOX: three key mails (d14_m1 the buyer Mikkel Friis, Byens Avis · d14_m2 "◯ S. 14" = 21/11 kl. 14, Maja said no ·
//      d14_m3 the hiding place: "i mit køkken, hvor ingen kigger … aldrig bagt"). The oven → Maja's laptop (d14_oven).
//   4. Sofie confesses and opens Maja's laptop (d14_conf, code 0303). Three finds (d14_j1 the draft "backuppen et sikkert sted",
//      d14_j2 the list of all 48 episodes (episodes.js, for day 16), d14_j3 the train ticket to Herning 14/11 (day 19)) → solved.
// Fixed facts: Mikkel offered 250.000 kr. (18/11), Maja said no (21/11), 500.000 for the laptop on 1/12 22:39 (the call during
// "Nordlys"), Sofie took it with her spare key and hid it in her oven. She was on the roof at 23:40 on 30/11: not the culprit.
import { ui } from '../ui.js';
import { state, flag, setFlag, currentDay } from '../state.js';
import { sfx } from '../audio.js';
import { normalize } from '../codes.js';
import { EPISODES } from './episodes.js';

const T = 16;
const N = () => state.name || 'kriminalassistent';
const D = () => state.dog?.name || 'Hunden';
const SO = 'Sofie Dam', HB = 'Henrik Bach', KA = 'Kasper';
const solved = () => !!state.solved[14];
const f = (k) => solved() || flag(`d14_${k}`);
const set = (k) => setFlag(`d14_${k}`);
const today = () => currentDay() === 14 && !solved();
const sayT = (...a) => ui.say(...a).then(() => true);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const music = null;
export const NPCS = {
  sofie: [{ id: 'sofie', name: SO, x: 8, y: 5, dir: 'left' }],
};
export const ALL_FLAGS = ['ksms', 'door', 'hi', 'ph1', 'ph2', 'ph3', 'ph4', 'frame', 'stub', 'sh1', 'sh2', 'sh3', 'sh4', 'tried', 'lock', 'phone',
  'm1', 'm2', 'm3', 'oven', 'conf', 'j1', 'j2', 'j3'].map((k) => `d14_${k}`);

let A = null, SC = null;
const clues = () => ['ph2', 'stub', 'sh3'].filter(f).length; // the three parts of the password, found
const mails = () => ['m1', 'm2', 'm3'].filter(f).length;
const finds = () => ['j1', 'j2', 'j3'].filter(f).length;

// ---------- the line at the top ----------
export function hudText() {
  if (!today()) return null;
  let s;
  if (A !== 'sofie') s = f('door') ? 'Gå op til Sofies lejlighed (døren midt på facaden)' : 'Ring på hos Sofie: døren midt på facaden';
  else if (!f('hi')) s = 'Tal med Sofie';
  else if (!f('lock')) s = `Gæt koden til Sofies laptop · spor ${clues()}/3${f('frame') && !f('stub') ? ` · noget under sofaen? Spørg ${D()}` : ''}`;
  else if (mails() < 3) s = `Læs Sofies mails på laptoppen · vigtige mails ${mails()}/3`;
  else if (!f('oven')) s = 'Find Majas laptop i Sofies køkken';
  else if (!f('conf')) s = 'Tal med Sofie';
  else s = `Gennemgå Majas laptop på spisebordet · fund ${finds()}/3`;
  return `<span class="tag">Dag 14</span> · Indbakken &nbsp;<span class="hud-where">➜ ${s}</span>`;
}
export function areaName() { return null; }

// ---------- arriving ----------
export function onEnter(area, scene) {
  A = area; SC = scene;
  if (area === 'outside') {
    if (today() && !f('ksms')) scene.time.delayedCall(1700, async () => {
      if (SC !== scene || ui.busy) return;
      set('ksms');
      await ui.talk([
        [null, '📱 En sms fra Kasper:'],
        [KA, '"Sofies laptop? Hvis du tager den med, kan jeg knække koden. Giv mig tre dage. Måske fire. 🤓"', 'kasper'],
        [N(), 'Tre dage. Maja har været væk i fjorten.'],
      ]);
      ui.toast('Sofies opgang er døren midt på facaden.', 4500);
    });
    return;
  }
  if (area !== 'sofie') return;
  const lamp = scene.addGlow(1.5 * T, 4 * T, 0.7, 0.35, 0x9fc0ff); // the laptop's glow on the desk
  scene.tweens.add({ targets: lamp, alpha: 0.18, yoyo: true, repeat: -1, duration: 2200 });
  scene.addGlow(7.5 * T + 8, 2.2 * T, 0.9, 0.25, 0x9fd0ff); // the silent TV
  scene.addGlow(18 * T + 8, 2.5 * T, 0.6, 0.3, 0xffd27a);
  if (today() && !f('hi')) scene.time.delayedCall(700, () => { if (SC === scene && !ui.busy) ui.toast('Sofie står ved sofaen. Hun ser ikke glad ud.', 4000); });
}

// ---------- doors: on day 14 the street door leads to Sofie's flat ----------
export const gated = (door) => A === 'outside' && door.to === 'inside' && (today() || solved());
export async function gate(scene, target) {
  if (!today()) { // revisits: the flat or the roof
    const c = await ui.choose(null, 'Opgangen til nr. 5. Hvor skal du hen?', ['5. sal: Sofies lejlighed', 'Op på taget', 'Ingen steder']);
    if (c === 2) return false;
    if (c === 0) { target.area = 'sofie'; target.at = 'door'; }
    return true;
  }
  if (!f('door')) {
    sfx('ring');
    await ui.talk([
      [null, 'Du trykker på "5. sal – S. Dam". Det summer længe. Så knitrer det.'],
      [SO, '… Hvad?', 'sofie'],
      [N(), `Politi. ${N()}. Vi har en ransagningskendelse.`],
      [SO, '… Min advokat sagde, I ville komme.', 'sofie'],
      [SO, 'Femte sal. Elevatoren virker ikke. Det gør den aldrig.', 'sofie'],
    ]);
    sfx('door');
    set('door');
  }
  target.area = 'sofie'; target.at = 'door';
  return true;
}

// ---------- the dog's job: under the sofa ----------
export function dogAction(scene) {
  if (!today() || A !== 'sofie' || !f('frame') || f('stub')) return null;
  return { label: `${D()}, kravl ind under sofaen! 👃`, run: () => dogUnderSofa(scene) };
}
function dogUnderSofa(scene) {
  return new Promise((res) => {
    ui.toast(`${D()} trisser hen til sofaen …`, 2500);
    scene.dogGoTo([[8, 7], [6, 7]], () => {
      ui.busy = true;
      const d = scene.dog; d.setFrame(9); sfx('sniff');
      scene.tweens.add({ targets: d, y: d.y - 9, alpha: 0.35, duration: 600, yoyo: true, hold: 1200, onComplete: async () => {
        sfx('wuf'); scene.dogParked = false; scene.trail = [];
        ui.busy = false;
        await ui.say(null, `${D()} mases ind under sofaen. Der lyder et nys, så et lille "vuf". ${D()} kommer baglæns ud med støv på næsen og et stykke stift papir i munden.`);
        set('stub'); sfx('clue');
        await ui.message('Under sofaen', `${stubSVG(true)}<p>Den fjerde billet. Bagpå har Sofie skrevet med kuglepen:</p>
          <p class="d14-hand">"Koncert nr. 21. Jeg har hørt dem spille ALT – undtagen <b>Kolde hænder</b>. I aften sker det. 🤞"</p>`);
        await ui.talk([
          [N(), `Godt fundet, ${D()}.`],
          [SO, '… Den har jeg ledt efter i to uger.', 'sofie'],
          [SO, 'De spillede den ikke. Selvfølgelig spillede de den ikke. Jeg var der heller ikke til ekstranummeret.', 'sofie'],
        ]);
        await phoneRings();
        res();
      } });
    });
  });
}

// ================= interaction =================
export async function interact(id, ctx) {
  if (A !== 'sofie') return false;
  switch (id) {
    case 'sofie': return sofie(ctx);
    case 'fridge14': await fridge(); await phoneRings(); return true;
    case 'frame14': await frame(); await phoneRings(); return true;
    case 'shelf14': await shelf(); await phoneRings(); return true;
    case 'laptop14': return laptop();
    case 'sofa14': return sofa();
    case 'oven14': return oven();
    case 'dining14': if (f('conf')) { await majaLaptop(ctx.startLevel); return true; } return false;
    default: return false;
  }
}

async function sofie({ startLevel }) {
  if (solved()) return sayT(SO, 'Jeg ved godt, hvad jeg gjorde. Du behøver ikke sige det.', 'sofie');
  if (!f('hi')) {
    await ui.talk([
      [null, 'Sofie står med armene over kors. Hun har en stor hættetrøje på og har ikke sovet. Sofabordet flyder med kaffekopper.'],
      [SO, 'Kendelsen siger, at I må kigge. Den siger ikke, at jeg skal hjælpe.', 'sofie'],
      [N(), 'Søndag i Royal Arena sagde du: "Ikke før han har betalt." Hvem er han?'],
      [SO, 'Ingen kommentarer. Det sagde min advokat, jeg skulle sige.', 'sofie'],
      [N(), 'Og din laptop?'],
      [SO, 'Er låst. Og den bliver ved med at være låst.', 'sofie'],
    ]);
    set('hi');
    ui.toast('Folk vælger koder, de kan huske. Og det, de husker, står tit fremme derhjemme. Kig dig omkring.', 6000);
    return true;
  }
  if (!f('lock')) {
    const lines = [
      f('ph2') && 'Lad Bamse være. Han var en god hamster.',
      f('sh3') && 'Den mikrofon kostede 300 kr. i Fona. Vi optog i hendes klædeskab, fordi det var det eneste sted uden ekko.',
      f('stub') && 'Enogtyve koncerter. Og så går jeg før ekstranummeret. For at hente … Ingen kommentarer.',
      f('tried') && 'Tre dage, sagde din IT-mand, ikke? Jeg har god tid.',
      'Ingen kommentarer.',
    ].filter(Boolean);
    return sayT(SO, lines[Math.floor(Math.random() * lines.length)], 'sofie');
  }
  if (!f('oven')) return sayT(SO, mails() ? 'Det er mine mails. Har I også en kendelse til dem? … Nå. Det har I.' : '… Hvordan fandt du koden?', 'sofie');
  if (!f('conf')) return confession(startLevel);
  if (finds() < 3) return sayT(SO, 'Kladderne. Hun gemte altid det vigtigste i kladderne.', 'sofie');
  return sayT(SO, 'Hvad sker der nu?', 'sofie');
}

async function sofa() {
  if (today() && f('frame') && !f('stub')) return sayT(null, `Under sofaen ligger der noget hvidt og fladt, helt inde ved væggen. Der er for lavt til dig. Men måske ikke for ${D()}.`);
  return sayT(null, 'Sofaen. Der er en dyb fordybning i den ene ende og en dyne sammenkrøllet i den anden. Sofie har sovet her i flere dage.');
}

// Sofie's phone rings once (after two of the three clues): it's the buyer
async function phoneRings() {
  if (!today() || f('phone') || clues() < 2) return;
  set('phone');
  sfx('ring');
  await ui.talk([
    [null, 'Sofies telefon summer på sofabordet. Skærmen lyser op: <b>MIKKEL (BYENS AVIS) ringer …</b>'],
    [null, 'Sofie griber den, kigger på dig og trykker afvis. Den summer igen. Hun slukker den.'],
    [N(), 'Mikkel fra Byens Avis. Ham fra trappen ved Rigspolitiet. Med termokanden.'],
    [SO, 'Ingen kommentarer.', 'sofie'],
  ]);
}

// ---------- small task 1: the fridge ----------
const PHOTOS = [
  { k: 'ph1', front: 'fido', back: 'Mormors Fido, sommer 2001. Jeg måtte aldrig røre ham. Han bed.' },
  { k: 'ph2', front: 'bamse', back: 'Mig og Bamse 🐹 jul 2003. Han boede i en skotøjsæske i to dage, før vi fik et bur.' },
  { k: 'ph3', front: 'pelle', back: 'Pelle 2006–2014. Verdens mest arrige kanin. ❤' },
  { k: 'ph4', front: 'pris', back: 'Os to til Podcastprisen 2024. Maja græd. Jeg lod som om, jeg ikke gjorde.' },
];
const px = (body, bg = '#8fb0cc') => `<svg viewBox="0 0 64 52" shape-rendering="crispEdges"><rect width="64" height="52" fill="${bg}"/>${body}</svg>`;
const kid = (x, y, hair = '#e8c070') => `<rect x="${x}" y="${y}" width="8" height="7" fill="#f2cfae"/><rect x="${x - 1}" y="${y - 2}" width="10" height="4" fill="${hair}"/><rect x="${x - 1}" y="${y + 2}" width="2" height="9" fill="${hair}"/><rect x="${x - 1}" y="${y + 7}" width="10" height="12" fill="#c0453f"/>`;
const FRONT = {
  fido: px(`<rect y="36" width="64" height="16" fill="#5c8a54"/><rect x="14" y="14" width="10" height="9" fill="#e8bf9c"/><rect x="13" y="11" width="12" height="5" fill="#c9c9cf"/><rect x="12" y="23" width="14" height="16" fill="#6a4a7a"/><rect x="34" y="30" width="16" height="8" fill="#3a2a1e"/><rect x="46" y="25" width="8" height="8" fill="#3a2a1e"/><rect x="51" y="28" width="2" height="2" fill="#fff"/><rect x="36" y="38" width="3" height="5" fill="#3a2a1e"/><rect x="46" y="38" width="3" height="5" fill="#3a2a1e"/><rect x="30" y="29" width="5" height="2" fill="#3a2a1e"/>`),
  bamse: px(`<rect width="64" height="52" fill="#5a3e2a"/><rect x="6" y="6" width="14" height="12" fill="#2e5a3a"/><rect x="9" y="2" width="8" height="5" fill="#2e5a3a"/><rect x="11" y="18" width="4" height="4" fill="#5a3a28"/>${kid(30, 14)}<rect x="31" y="28" width="9" height="6" fill="#d9a35a"/><rect x="38" y="27" width="3" height="3" fill="#d9a35a"/><rect x="39" y="28" width="1" height="1" fill="#000"/><rect x="8" y="10" width="2" height="2" fill="#ffd84a"/><rect x="14" y="13" width="2" height="2" fill="#c0302a"/>`, '#5a3e2a'),
  pelle: px(`<rect y="34" width="64" height="18" fill="#6f9a5a"/><rect x="22" y="26" width="20" height="12" fill="#ece8e0"/><rect x="36" y="20" width="10" height="10" fill="#ece8e0"/><rect x="37" y="10" width="3" height="11" fill="#ece8e0"/><rect x="42" y="10" width="3" height="11" fill="#ece8e0"/><rect x="38" y="12" width="1" height="7" fill="#e8a0a8"/><rect x="43" y="12" width="1" height="7" fill="#e8a0a8"/><rect x="42" y="23" width="2" height="2" fill="#c0302a"/><rect x="20" y="30" width="4" height="4" fill="#fff"/>`),
  pris: px(`<rect width="64" height="52" fill="#1b1d24"/><rect x="0" y="0" width="64" height="6" fill="#f2c76b"/>${kid(16, 16)}${kid(38, 16, '#3a2414')}<rect x="28" y="22" width="6" height="10" fill="#f2c76b"/><rect x="29" y="18" width="4" height="5" fill="#f2c76b"/><rect x="0" y="44" width="64" height="8" fill="#2a2f3a"/>`, '#1b1d24'),
};
function fridge() {
  return new Promise((resolve) => {
    const flips = PHOTOS.map((p) => f(p.k));
    const card = (p, i) => `<button class="d14-photo${flips[i] ? ' flip' : ''}" data-i="${i}" style="--r:${[-5, 3, -2, 4][i]}deg"><span class="d14-ph-front">${FRONT[p.front]}</span><span class="d14-ph-back">${p.back}</span><i class="d14-magnet" style="background:${['#c0302a', '#3f6bd8', '#ffd84a', '#4a8f5a'][i]}"></i></button>`;
    const m = ui.modal(`<h2>Køleskabet</h2><div class="sub">Fotos under magneter. Klik på et foto for at vende det – der står altid noget bagpå.</div>
      <div class="d14-fridge">${PHOTOS.map(card).join('')}<div class="d14-list">INDKØB:<br>kaffe<br>kaffe<br>Kleenex<br><s>gløgg</s></div></div>
      <div class="row"><button class="btn">Luk</button></div>`, 'd14 d14-wide');
    m.box.querySelectorAll('.d14-photo').forEach((b) => { b.onclick = () => { const i = +b.dataset.i; b.classList.toggle('flip'); sfx('paper'); if (!f(PHOTOS[i].k)) set(PHOTOS[i].k); }; });
    m.box.querySelector('.btn').onclick = () => { m.close(); resolve(); };
  });
}

// ---------- small task 2: the frame of ticket stubs (and the one under the sofa) ----------
const STUBS = [
  ['STORE VEGA', '12.03.2016', 'Første gang!! "Nordlys" som ekstranummer 😭'],
  ['TIVOLIS KONCERTSAL', '04.10.2019', '"Sne i april" – med Maja ❤'],
  ['SMUKFEST', '05.08.2023', '"Byen sover" i silende regn. Perfekt.'],
];
const stubSVG = (big = false) => `<div class="d14-stub${big ? ' big' : ''}"><b>BLÅ TIME</b><span>ROYAL ARENA</span><span>TIR 01.12.2026 · 20:00</span><small>Ståplads · Gulv</small></div>`;
async function frame() {
  set('frame');
  await ui.message('Billetterne i rammen', `<div class="d14-frame">
      ${STUBS.map(([v, d, n]) => `<div class="d14-slot"><div class="d14-stub"><b>BLÅ TIME</b><span>${v}</span><span>${d}</span></div><i class="d14-hand">${n}</i></div>`).join('')}
      <div class="d14-slot empty"><div class="d14-stub ghost">1.12.2026</div><i class="d14-hand">${f('stub') ? '(billetten fra sofaen)' : '?'}</i></div>
    </div><p>Tre gamle billetter med Sofies håndskrift under hver – de sange, hun fik hørt. Det fjerde felt er tomt. Der står kun "1.12.2026" med blyant.</p>`, 'Luk', 'd14 d14-wide');
  if (!f('stub')) await ui.say(N(), `Billetten fra tirsdag mangler. Hun har haft den i hånden for nylig … ${D()} snuser allerede hen mod sofaen.`);
  else await ui.say(null, 'Bag på billetten fra sofaen: "Jeg har hørt dem spille ALT – undtagen <b>Kolde hænder</b>."');
}

// ---------- small task 3: the shelf ----------
const SHELF = [
  { k: 'sh1', icon: '🏆', name: 'Podcastprisen', text: '"Årets true crime-podcast 2024 · Kolde Spor · Maja Lund &amp; Sofie Dam".' },
  { k: 'sh2', icon: '📀', name: 'En guldplade', text: '"1.000.000 afspilninger · Kolde Spor · 2023". Nogen har klistret en lille kat på den.' },
  { k: 'sh3', icon: '🎙️', name: 'En gammel mikrofon', text: 'En billig USB-mikrofon med tape om ledningen. Under foden sidder en mærkat: <i class="d14-hand">"Afsnit 1 blev optaget med den her. I Majas klædeskab, 3. marts 2021. Starten på det hele. ❤ M."</i>' },
  { k: 'sh4', icon: '🖼️', name: 'Et foto', text: 'To piger med studiekort om halsen foran Journalisthøjskolen. Bagpå: <i class="d14-hand">"Første dag på DMJX, 2019. Hun spurgte, om hun måtte låne min lader. Det var det."</i>' },
];
function shelf() {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>Reolen</h2><div class="sub">Sofie og Majas fem år med "Kolde Spor", stillet op på to hylder. Klik på tingene.</div>
      <div class="d14-shelf">${SHELF.map((s, i) => `<button class="d14-thing${f(s.k) ? ' seen' : ''}" data-i="${i}"><span>${s.icon}</span>${s.name}</button>`).join('')}</div>
      <div class="d13-note d14-shelfnote">${SHELF.filter((s) => f(s.k)).slice(-1).map((s) => s.text).join('') || '&nbsp;'}</div>
      <div class="row"><button class="btn">Luk</button></div>`, 'd14');
    const note = m.box.querySelector('.d14-shelfnote');
    m.box.querySelectorAll('.d14-thing').forEach((b) => { b.onclick = () => { const s = SHELF[+b.dataset.i]; note.innerHTML = s.text; b.classList.add('seen'); sfx('click'); if (!f(s.k)) set(s.k); }; });
    m.box.querySelector('.btn').onclick = () => { m.close(); resolve(); };
  });
}

// ================= MAIN PUZZLE: the password =================
const PASSWORD = 'bamsekoldehænder2021';
const norm = (s) => normalize(s).replace(/ae/g, 'æ').replace(/oe/g, 'ø').replace(/aa/g, 'å');
// what she has written down so far (only what she's actually looked at)
function notesHtml() {
  const out = [];
  const ph = PHOTOS.filter((p) => f(p.k));
  if (ph.length) out.push(`<b>Køleskabet:</b> ${ph.map((p) => ({ ph1: 'Fido (mormors hund, 2001)', ph2: 'Bamse (hamster, jul 2003)', ph3: 'Pelle (kanin, 2006–14)', ph4: 'Podcastprisen 2024' }[p.k])).join(' · ')}`);
  if (f('frame')) out.push(`<b>Billetterne:</b> hørt live: "Nordlys" (2016) · "Sne i april" (2019) · "Byen sover" (2023)${f('stub') ? ' · <i>aldrig: "Kolde hænder"</i>' : ' · tirsdagens billet mangler'}`);
  const sh = SHELF.filter((s) => f(s.k));
  if (sh.length) out.push(`<b>Reolen:</b> ${sh.map((s) => ({ sh1: 'Podcastprisen 2024', sh2: 'guldplade 2023', sh3: 'mikrofonen: afsnit 1, marts 2021', sh4: 'DMJX 2019' }[s.k])).join(' · ')}`);
  return out.length ? out.map((x) => `<li>${x}</li>`).join('') : '<li class="muted">Ingenting endnu. Kig dig omkring i lejligheden.</li>';
}
// a nudge from her own head, about the first part that's wrong (after two wrong tries)
function nudge(v) {
  if (!v.startsWith('bamse')) {
    if (v.startsWith('fido')) return 'Fido var mormors hund. "Mit første kæledyr" – det må være et, der var hendes eget.';
    if (v.startsWith('pelle')) return 'Pelle kom i 2006. Var der et dyr før ham?';
    return 'Mit første kæledyr … Køleskabet var fuldt af dyr. Hvilket var hendes eget – og først?';
  }
  if (!v.includes('koldehænder')) {
    if (/nordlys|sneiapril|byensover/.test(v)) return 'Den sang har hun hørt live. Det står jo under billetten i rammen.';
    return f('stub') ? 'Sangen … Det stod bag på billetten fra sofaen.' : `Sangen, hun aldrig har hørt live … Tirsdagens billet mangler i rammen. ${D()} kunne måske finde den.`;
  }
  if (!v.endsWith('2021')) {
    if (v.endsWith('2019')) return '2019 mødte hun Maja. Podcasten kom senere.';
    if (/202[2-5]$/.test(v)) return 'Det er en pris eller en plade. Det var ikke dér, Kolde Spor startede.';
    return 'Året, Kolde Spor startede … Hvornår blev afsnit 1 optaget? Reolen.';
  }
  return 'Delene ser rigtige ud. Står de i den rigtige rækkefølge – og uden mellemrum?';
}
let wrong = 0, lockUntil = 0;
async function laptop() {
  if (f('lock')) { await inbox(); return true; }
  if (!f('hi')) await ui.say(null, 'Sofie kigger på dig, da du går hen mod skrivebordet. Hun siger ingenting. Endnu.');
  const ok = await lockScreen();
  if (!ok) return true;
  set('lock'); sfx('unlock');
  await ui.talk([
    [null, 'Skærmen skifter fra sort til blå. "Velkommen, Sofie."'],
    [SO, '… Hvordan?', 'sofie'],
    [N(), 'Bamse. Kolde hænder. 2021. Du hænger din kode op på væggen, Sofie.'],
    [SO, '…', 'sofie'],
  ]);
  await inbox();
  return true;
}
function lockScreen() {
  return new Promise((resolve) => {
    const m = ui.modal(`<div class="d14-lock">
        <div class="d14-clock">${new Date().toLocaleTimeString('da-DK', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Copenhagen' })}</div>
        <div class="d14-user"><span class="d14-avatar">S</span>Sofie Dam</div>
        <input class="d14-pw" type="password" autocomplete="off" spellcheck="false" placeholder="Adgangskode">
        <div class="d14-tip">💡 Adgangskodetip: <i>mit første kæledyr + den sang, jeg aldrig har hørt live + året, Kolde Spor startede</i></div>
        <div class="d14-msg"></div>
      </div>
      <div class="d14-notes"><b>📓 Dine noter</b><ul>${notesHtml()}</ul></div>
      <div class="row"><button class="btn ghost no">Luk låget</button><button class="btn ok">Log ind</button></div>`, 'd14 d14-wide');
    const inp = m.box.querySelector('.d14-pw'), msg = m.box.querySelector('.d14-msg'), okb = m.box.querySelector('.ok');
    setTimeout(() => inp.focus(), 50);
    const done = (v) => { window.removeEventListener('keydown', key); clearInterval(timer); m.close(); resolve(v); };
    let timer = null;
    const cooldown = () => {
      const left = Math.ceil((lockUntil - Date.now()) / 1000);
      if (left > 0) { inp.disabled = okb.disabled = true; msg.innerHTML = `🔒 For mange forsøg. Prøv igen om ${left} sek.`; return true; }
      inp.disabled = okb.disabled = false; return false;
    };
    timer = setInterval(() => { if (!cooldown() && msg.textContent.startsWith('🔒')) { msg.innerHTML = ''; inp.focus(); } }, 250);
    cooldown();
    const tryIt = () => {
      if (cooldown()) return;
      const v = norm(inp.value);
      if (!v) { inp.focus(); return; }
      if (v === PASSWORD) { sfx('clue'); msg.innerHTML = '<span class="ok">✓</span>'; setTimeout(() => done(true), 500); return; }
      sfx('wrong'); wrong++; set('tried');
      m.box.querySelector('.d14-lock').classList.remove('shake'); void m.box.offsetWidth; m.box.querySelector('.d14-lock').classList.add('shake');
      inp.value = '';
      if (wrong % 4 === 0) { lockUntil = Date.now() + 10000; cooldown(); return; }
      msg.innerHTML = `Forkert adgangskode.${wrong >= 2 ? `<br><span class="d14-think">💭 ${nudge(v)}</span>` : ''}`;
      inp.focus();
    };
    const key = (e) => { if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); tryIt(); } else if (e.code === 'Escape') done(false); };
    window.addEventListener('keydown', key);
    okb.onclick = tryIt;
    m.box.querySelector('.no').onclick = () => done(false);
  });
}

// ================= Sofie's inbox =================
const MAIL = {
  inbox: [
    { id: 'i1', from: 'Mikkel Friis', addr: 'mikkel.friis@byensavis.dk', date: 'lør 12/12 09:14', subj: 'Sidste chance', body: 'Sofie.<br><br>Min redaktør spørger hver morgen. Hvis jeg ikke har laptoppen inden jul, er handlen død – og så skriver vi historien alligevel. Med dit navn i.<br><br>/M' },
    { id: 'i2', from: 'Mikkel Friis', addr: 'mikkel.friis@byensavis.dk', date: 'ons 9/12 22:03', subj: 'Hvor er den?', body: 'Pengene står klar. Men jeg betaler ikke for noget, jeg ikke har set.<br><br>Hvor er den? Hjemme hos dig? Jeg kan komme forbi i aften.<br><br>/M' },
    { id: 'i3', from: 'Blå Time', addr: 'nyhedsbrev@blaatime.dk', date: 'man 7/12 10:00', subj: 'Tak for i aftes! ❤ Ekstrakoncerten', body: 'Kære fan,<br><br>Tusind tak for en magisk aften i Royal Arena. Vi ses i 2027!<br><br>PS: Nej, vi spillede heller ikke "Kolde hænder" i aftes. Vi gemmer den til noget særligt. 😉' },
    { id: 'i4', from: 'Mikkel Friis', addr: 'mikkel.friis@byensavis.dk', date: 'ons 2/12 08:12', subj: 'Har du den?', body: 'Har du den? Ring til mig.<br><br>/M' },
    { id: 'i5', from: 'Mikkel Friis', addr: 'mikkel.friis@byensavis.dk', date: 'tir 1/12 22:39', subj: 'I aften', key: 'm1', body: 'Hun er væk, Sofie. Det er årets største historie, og den bliver kun større.<br><br>Jeg fordobler: <b>500.000 kr., hvis du skaffer Majas laptop.</b> I aften – før politiet tager den.<br><br>Jeg ringer til dig nu.<br><br>Mikkel Friis<br>Journalist, Byens Avis' },
    { id: 'i6', from: 'Maja Lund', addr: 'maja@koldespor.dk', date: 'lør 21/11 21:12', subj: 'Re: Lørdag kl. 14? ◯', key: 'm2', body: 'Nej, Sofie.<br><br>Jeg ved godt, det er mange penge. Jeg ved også, at du har betalt huslejen med dit dankort i tre måneder. Men det er ikke min historie at sælge. Og slet ikke din. <b>Det er hendes.</b><br><br>Afsnit 48 kommer ud den 1. december. Gratis, som alle de andre.<br><br>Kram, M.<br><br><span class="d14-quote">&gt; Café Dyrehaven lørdag kl. 14? Bare os to. ◯</span>' },
    { id: 'i7', from: 'Mikkel Friis', addr: 'mikkel.friis@byensavis.dk', date: 'ons 18/11 16:40', subj: 'Sandby-historien', key: 'm1', body: 'Hej Sofie.<br><br>Som aftalt i telefonen: Byens Avis giver <b>250.000 kr. for eneret</b> på Sandby-historien – med optagelsen af kilden. Vi trykker samme morgen, som afsnit 48 udkommer.<br><br>Kan du få Maja med?<br><br>Mikkel Friis<br>Journalist, Byens Avis' },
    { id: 'i8', from: 'Netto', addr: 'tilbud@netto.dk', date: 'man 16/11 06:00', subj: 'Ugens tilbud: 3 for 2 på gløgg 🎄', body: 'Gløgg, æbleskiver og risengrød. Ugens tilbud gælder til og med søndag.' },
  ],
  sent: [
    { id: 's4', to: 'Mikkel Friis', date: 'ons 9/12 23:50', subj: 'Re: Hvor er den?', key: 'm3', body: 'Du kommer ikke forbi.<br><br>Den ligger et sikkert sted. <b>Et sted i mit køkken, hvor ingen nogensinde kigger – jeg har ikke bagt så meget som en bolle, siden jeg flyttede ind.</b><br><br>Ikke før du har betalt. Og ikke før vi ved, hvad der er sket med hende.' },
    { id: 's3', to: 'Mikkel Friis', date: 'ons 2/12 11:30', subj: 'Re: Har du den?', body: 'Ja. Ikke før du har betalt.' },
    { id: 's2', to: 'Mikkel Friis', date: 'søn 22/11 10:05', subj: 'Re: Sandby-historien', body: 'Hun siger nej. Glem det.' },
    { id: 's1', to: 'Maja Lund', date: 'fre 20/11 23:31', subj: 'Lørdag kl. 14? ◯', key: 'm2', body: 'Café Dyrehaven lørdag kl. 14? Bare os to. ◯<br><br>Jeg har en idé, du skal høre, før du siger nej.' },
  ],
  drafts: [
    { id: 'k1', to: 'tip@politi.dk', date: 'tor 10/12 03:12', subj: '(intet emne)', body: 'Til Rigspolitiet.<br><br>Jeg har noget, der tilhører Maja Lund. Jeg tog det, fordi' },
  ],
};
const KEYNOTE = {
  m1: '"Han" = <b>Mikkel Friis, Byens Avis</b>. 250.000 kr. for historien (18/11) – 500.000, hvis Sofie skaffede Majas laptop (1/12 kl. 22:39).',
  m2: '"◯ S. 14" = <b>lørdag 21/11 kl. 14</b>, Café Dyrehaven. Sofie ville have Maja til at sælge. Maja sagde nej: "Det er hendes."',
  m3: 'Majas laptop er gemt i Sofies <b>køkken</b>, "hvor ingen kigger" – hun bager aldrig.',
};
function inbox() {
  return new Promise((resolve) => {
    let folder = 'inbox', open = null;
    const read = new Set();
    const m = ui.modal(`<div class="d14-mail"><div class="d14-mtop">✉️ Mail · sofie.dam@koldespor.dk</div>
        <div class="d14-mbody"><div class="d14-folders"></div><div class="d14-list2"></div><div class="d14-read"></div></div></div>
        <div class="d14-notes"><b>📓 Noter fra mailene</b><ul class="d14-keys"></ul></div>
        <div class="row"><span class="d14-count"></span><button class="btn">Luk laptoppen</button></div>`, 'd14 d14-wide d14-mailbox');
    const $ = (s) => m.box.querySelector(s);
    const render = () => {
      $('.d14-folders').innerHTML = [['inbox', '📥 Indbakke'], ['sent', '📤 Sendt'], ['drafts', '📝 Kladder']].map(([k, n]) => `<button data-f="${k}" class="${k === folder ? 'on' : ''}">${n}</button>`).join('');
      $('.d14-list2').innerHTML = MAIL[folder].map((x) => `<button data-id="${x.id}" class="${x.id === open?.id ? 'on' : ''} ${read.has(x.id) ? '' : 'unread'}"><b>${x.from || `Til: ${x.to}`}</b><span>${x.subj}</span><small>${x.date}</small></button>`).join('');
      $('.d14-read').innerHTML = open ? `<div class="d14-rhead"><b>${open.subj}</b><span>${open.from ? `Fra: ${open.from} &lt;${open.addr}&gt;` : `Til: ${open.to}`}</span><span>${open.date}</span></div><div class="d14-rtext">${open.body}</div>` : '<div class="d14-empty">Vælg en mail.</div>';
      $('.d14-keys').innerHTML = ['m1', 'm2', 'm3'].filter(f).map((k) => `<li>${KEYNOTE[k]}</li>`).join('') || '<li class="muted">Hvem er "han"? Hvad skete der lørdag kl. 14? Og hvor er Majas laptop?</li>';
      $('.d14-count').textContent = `Vigtige mails: ${mails()}/3`;
      m.box.querySelectorAll('[data-f]').forEach((b) => { b.onclick = () => { folder = b.dataset.f; open = null; sfx('click'); render(); }; });
      m.box.querySelectorAll('[data-id]').forEach((b) => { b.onclick = () => {
        open = MAIL[folder].find((x) => x.id === b.dataset.id); read.add(open.id); sfx('click');
        if (open.key && !f(open.key)) { set(open.key); sfx('clue'); }
        render();
      }; });
    };
    render();
    $('.btn').onclick = async () => {
      m.close();
      if (today() && mails() === 3 && !f('oven')) await ui.say(N(), 'Et sted i køkkenet, hvor ingen kigger. Og hun bager aldrig …');
      resolve();
    };
  });
}

// ---------- the oven ----------
async function oven() {
  if (!today() || !f('m3')) {
    if (f('oven')) return sayT(null, 'Ovnen. Nu er den tom igen. Den har aldrig været tændt.');
    return sayT(null, 'Komfuret er skinnende rent. Der sidder stadig en plastikfilm på knapperne. Ovnens låge er lukket.');
  }
  sfx('door');
  await ui.message('Ovnen', `<div class="d14-oven"><svg viewBox="0 0 300 200" shape-rendering="crispEdges"><rect width="300" height="200" fill="#c9cdd3"/><rect x="20" y="20" width="260" height="160" fill="#22252b"/><rect x="30" y="30" width="240" height="140" fill="#14161b"/><path d="M40 120h220M40 80h220" stroke="#3a3f4c" stroke-width="3"/><g transform="rotate(-3 150 110)"><rect x="70" y="86" width="160" height="30" fill="#e9e3d0"/><path d="M70 92h160M70 110h160" stroke="#c0302a" stroke-width="3"/><rect x="86" y="96" width="128" height="16" fill="#5d626d"/><rect x="90" y="100" width="40" height="3" fill="#3a3f4c"/><rect x="190" y="100" width="12" height="8" fill="#f2c76b"/></g></svg></div>
    <p>Du åbner ovnlågen. Den er kold. På bagepladen ligger et ternet viskestykke – og inde i det <b>en sølvgrå laptop</b> med et lille klistermærke på låget: en mikrofon og ordene "KOLDE SPOR".</p>`, 'Tag den ud');
  set('oven'); sfx('clue');
  await ui.say(N(), 'Majas laptop. Den har ligget i en ovn i tretten dage.');
  await confession();
  return true;
}
async function confession() {
  if (f('conf')) return true;
  await ui.talk([
    [null, 'Sofie har rejst sig. Hun ser på laptoppen i dine hænder, og så sætter hun sig ned på armlænet af sofaen, som om benene ikke kan mere.'],
    [SO, 'Han ringede midt i "Nordlys". "I aften, Sofie. Før politiet tager den."', 'sofie'],
    [SO, 'Og jeg … tog metroen. Jeg havde jo nøglen. Jeg sagde til mig selv, at jeg bare passede på den.', 'sofie'],
    [N(), 'Og lørdag den 21. kl. 14? Café Dyrehaven?'],
    [SO, 'Jeg ville have hende til at sælge. Vi havde ingen penge. Hun sagde nej. "Det er hendes historie." Hun mente Lotte.', 'sofie'],
    [SO, 'Jeg har ikke solgt den. Jeg kunne ikke. Hver gang jeg skulle trykke "send", så jeg hendes ansigt.', 'sofie'],
    [SO, 'Jeg var på taget, da hun forsvandt. Det ved du. Jeg har ikke gjort hende noget. Jeg har bare … været et dårligt menneske i to uger.', 'sofie'],
  ]);
  const c = await ui.choose(SO, 'Hvad sker der nu?', ['"Det må Krogh afgøre. Først skal jeg se, hvad der er på den."', '"Du kunne have hjulpet os for to uger siden."']);
  await ui.talk(c === 0 ? [
    [SO, '… Okay.', 'sofie'],
  ] : [
    [SO, 'Jeg ved det. Tror du ikke, jeg ved det?', 'sofie'],
  ]);
  await ui.talk([
    [SO, 'Koden er 0303. Datoen for afsnit 1. Det har den altid været.', 'sofie'],
    [SO, 'Og … jeg har kigget. Jeg er ikke stolt af det. Der er en kladde. Til mig. Hun sendte den aldrig.', 'sofie'],
    [null, 'Du lægger Majas laptop på spisebordet, oven på manuskripterne med hendes røde streger.'],
  ]);
  set('conf');
  ui.toast('Majas laptop ligger på spisebordet i køkkenet.', 4500);
  return true;
}

// ================= Maja's laptop =================
const MMAIL = [
  { id: 'a1', from: 'DSB', date: 'tor 12/11 21:48', subj: 'Din billet: København H → Herning St.', key: 'j3', body: `<div class="d14-ticket"><b>DSB · Orange</b><div><span>Lør 14. november 2026</span></div><div><span>København H</span><b>07:34</b></div><div><span>Herning St.</span><b>10:41</b></div><hr><div><span>Retur: Herning St.</span><b>17:19</b></div><div><span>København H</span><b>20:26</b></div><small>1 voksen · Maja Lund · billetnr. 2261-0918</small></div>` },
  { id: 'a2', from: 'Laura', date: 'fre 27/11 15:02', subj: 'Lyd til 48 er klar 🎧', body: 'Hej M! Lyden til afsnit 48 er mixet. Kildens stemme er så stille, at jeg har skruet op tre gange. Den giver mig kuldegysninger. Ses på taget mandag! 🥂 /L' },
  { id: 'a3', from: 'Mor', date: 'ons 25/11 19:40', subj: 'Moster Susanne', body: 'Har du husket at ringe til moster Susanne? Hun spørger altid til dig. Kram mor' },
  { id: 'a4', from: 'En lytter', date: 'man 23/11 23:58', subj: 'Afsnit 47', body: 'Jeg har hørt afsnit 47 fire gange. Jeg boede i Sandby i 2006. Jeg har altid syntes, det var mærkeligt, at de aldrig ledte nord for vejen. Bare så du ved det.' },
  { id: 'a5', from: 'Emil', date: 'lør 21/11 18:20', subj: 'I aften', body: 'Kommer sent. Undskyld. Jeg skal nok gøre det godt igen. Jeg lover. ❤ E' },
];
const DRAFT = { subj: 'Hvis der sker mig noget', to: 'Sofie Dam', date: 'søn 29/11 01:12', body: `Sofie.<br><br>Undskyld for lørdag. Jeg ved godt, du mente det godt. På din måde.<br><br>Jeg har det mærkeligt. Der har holdt en bil nede på gaden de sidste aftener, med lygterne slukket. Måske er jeg bare træt. Måske har jeg lavet true crime for længe.<br><br>Men <b>hvis der sker mig noget, ligger backuppen et sikkert sted. Der, hvor jeg lærte at stille spørgsmål.</b> Du behøver ikke lede efter den. Bare vid, at den findes.<br><br>Og afsnit 48 skal ud. Gratis.<br><br>Kram, M.` };
function majaLaptop(startLevel) {
  return new Promise((resolve) => {
    let view = 'desk';
    const m = ui.modal(`<div class="d14-maja"><div class="d14-mtop">💻 Majas laptop</div><div class="d14-screen"></div></div>
      <div class="row"><span class="d14-count"></span><button class="btn">Luk låget</button></div>`, 'd14 d14-wide d14-mailbox');
    const $ = (s) => m.box.querySelector(s);
    const render = () => {
      let h = '';
      if (view === 'desk') {
        h = `<div class="d14-desk"><button data-v="mail"><span>✉️</span>Mail</button><button data-v="drafts"><span>📝</span>Kladder</button><button data-v="docs"><span>📁</span>Dokumenter</button><button data-v="trash"><span>🗑️</span>Papirkurv</button></div>
          <div class="d14-wall">Baggrundsbillede: Maja og en lyshåret pige på en badebro, ca. 2005. Begge griner.</div>`;
      } else if (view === 'mail') {
        h = `<div class="d14-mlist">${MMAIL.map((x) => `<button data-m="${x.id}"><b>${x.from}</b><span>${x.subj}</span><small>${x.date}</small></button>`).join('')}</div>`;
      } else if (view.startsWith('m:')) {
        const x = MMAIL.find((y) => y.id === view.slice(2));
        h = `<div class="d14-rhead"><b>${x.subj}</b><span>Fra: ${x.from}</span><span>${x.date}</span></div><div class="d14-rtext">${x.body}</div>`;
      } else if (view === 'drafts') {
        h = `<div class="d14-mlist"><button data-v="draft"><b>Til: ${DRAFT.to}</b><span>${DRAFT.subj}</span><small>${DRAFT.date} · ikke sendt</small></button></div>`;
      } else if (view === 'draft') {
        h = `<div class="d14-rhead"><b>${DRAFT.subj}</b><span>Til: ${DRAFT.to} · <i>kladde, aldrig sendt</i></span><span>${DRAFT.date}</span></div><div class="d14-rtext">${DRAFT.body}</div>`;
      } else if (view === 'docs') {
        h = `<div class="d14-mlist"><button data-v="eps"><b>📄 Kolde Spor – alle afsnit.txt</b><span>Titlerne på alle 48 afsnit</span></button><button data-v="manus"><b>📄 afs48_manus_v7.docx</b><span>Manuskript til afsnit 48</span></button></div>`;
      } else if (view === 'eps') {
        h = `<div class="d14-rhead"><b>Kolde Spor – alle afsnit.txt</b></div><ol class="d14-eps">${EPISODES.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`;
      } else if (view === 'manus') {
        h = '<div class="d14-rhead"><b>afs48_manus_v7.docx</b></div><div class="d14-rtext">"Sandheden om Sandby." Det er det samme manuskript, som du så aftrykket af på Mågevej. Det slutter midt i en sætning: <i>"…og hendes stemme er det vigtigste, jeg nogensinde har optaget. Men den ligger ikke her."</i></div>';
      } else if (view === 'trash') {
        h = '<div class="d14-empty">Papirkurven er tom. Maja tømte den hver fredag.</div>';
      }
      if (view !== 'desk') h = `<button class="d14-back" data-v="${view.startsWith('m:') ? 'mail' : view === 'draft' ? 'drafts' : ['eps', 'manus'].includes(view) ? 'docs' : 'desk'}">◀ Tilbage</button>${h}`;
      $('.d14-screen').innerHTML = h;
      $('.d14-count').textContent = `Fund: ${finds()}/3`;
      m.box.querySelectorAll('[data-v]').forEach((b) => { b.onclick = () => { view = b.dataset.v; sfx('click'); hit(); render(); }; });
      m.box.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => { view = `m:${b.dataset.m}`; sfx('click'); hit(); render(); }; });
    };
    const hit = () => {
      const k = view === 'draft' ? 'j1' : view === 'eps' ? 'j2' : view === 'm:a1' ? 'j3' : null;
      if (k && !f(k)) { set(k); sfx('clue'); ui.toast({ j1: '📌 Kladden til Sofie: backuppen findes.', j2: '📌 Listen over alle 48 afsnit – hængt op på tavlen.', j3: '📌 En togbillet til Herning, lørdag 14/11 – hængt op på tavlen.' }[k], 4000); }
    };
    render();
    $('.btn').onclick = async () => {
      m.close();
      if (today() && finds() === 3) await finale(startLevel);
      resolve();
    };
  });
}
async function finale(startLevel) {
  await ui.talk([
    [N(), '"Der, hvor jeg lærte at stille spørgsmål." Det samme sagde hun på båndet i kælderen.'],
    [SO, 'Hun skrev den natten til søndag. Dagen efter vi skændtes. Og så sendte hun den aldrig.', 'sofie'],
    [SO, 'Hvis jeg ikke havde været så optaget af de penge … Måske havde hun sendt den.', 'sofie'],
    [N(), 'Herning, lørdag den 14. Ved du, hvad hun lavede i Herning?'],
    [SO, 'Hun sagde, hun skulle "møde en, der ikke findes". Jeg troede, det var en joke.', 'sofie'],
    [null, 'Du pakker Majas laptop ned i en bevispose. Sofie ser på den hele vejen ud ad døren.'],
  ]);
  await startLevel();
}

export async function useEvidence() { return false; }
export async function level() { return true; }

export const CLUE = {
  day: 14,
  title: 'Indbakken',
  text: '"Han" er journalisten Mikkel Friis fra Byens Avis: 250.000 kr. for Sandby-historien, 500.000 for Majas laptop. "◯ S. 14" var lørdag 21/11 kl. 14, hvor Maja sagde nej: "Det er hendes historie." Tirsdag nat tog Sofie laptoppen med sin reservenøgle og gemte den i sin ovn. Hun har ikke solgt den. På laptoppen: en kladde til Sofie fra 29/11 – "Hvis der sker mig noget, ligger backuppen et sikkert sted. Der, hvor jeg lærte at stille spørgsmål." – en liste over alle 48 afsnit og en togbillet til Herning, lørdag 14/11.',
};

export async function afterSolve() {
  await ui.talk([
    [null, '📱 En sms fra Henrik Bach:'],
    [HB, '"Krogh siger, at I har fundet Majas laptop. Godt arbejde. Står der noget om 2006? Om Rask? – H."', 'henrik'],
    [null, 'Du lægger telefonen i lommen. Det må vente, til Kasper har kigget på den.'],
  ]);
}
export async function afterBag() {
  await ui.say(null, `Nede på boulevarden lyser Tivolis julelys. ${D()} går helt tæt på dig. "Der, hvor jeg lærte at stille spørgsmål." Maja har lagt et spor. Nu skal du bare finde ud af at læse det.`);
}
export function recapHtml() {
  return '<p style="color:var(--muted)">Afsnitslisten og togbilletten ligger på tavlen under Maja.</p>';
}
