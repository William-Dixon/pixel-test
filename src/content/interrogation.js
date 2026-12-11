// DAY 12 · the interrogation of Torben Kjær, seen in FIRST PERSON: Zille sits at the table, Torben across from her,
// Torben has a PRESSURE meter (0–100):
//   under 30: he's closed – he shrugs things off, evidence doesn't bite
//   30–75:    he talks – the right evidence now breaks the round open
//   over 75:  he's about to blow – evidence just makes him angrier
//   90+:      he blows up and wants a lawyer → a short break, then the round starts over (nothing is lost)
// Each round: ask the KEY question first (marked ❓), get him into the green zone, then show the right evidence
// from the folder. Questions push him up or calm him down; water and the dog calm him; silence pushes a little
// (and in the green zone he fills the silence with a hint). Henrik in the earpiece always pushes too hard.
import { ui } from '../ui.js';
import { state } from '../state.js';
import { sfx } from '../audio.js';
import { PEOPLE, DOG_BREEDS, DEFAULT_LOOK, lookToPalette } from '../art.js';

const D = () => state.dog?.name || 'Hunden';
const T = 'Torben';

// ✏️ THE THREE ROUNDS
export const ROUNDS = [
  { title: 'Dagbogen', goal: 'Hvorfor gemte Torben Lottes dagbog i tyve år?', start: 14, evidence: 'diary',
    intro: [[T, 'Jeg har ikke noget at sige. Jeg har sagt det hele før. I 2006.']],
    qs: [
      { id: 'k', key: true, text: 'Du havde Lottes dagbog i tyve år. Hvorfor gav du den aldrig til politiet?', p: +18, a: 'Hvem siger, jeg havde den så længe?' },
      { id: 'b', text: 'Fortæl mig om Lotte.', p: -10, a: 'Hun var … stædig. Sjov. Hun kaldte mig aldrig far. Men hun lånte gerne min bil.' },
      { id: 'c', text: 'Hvorfor mødtes du med Maja i mørke på en parkeringsplads?', p: +15, a: 'Fordi alle i den by kigger på mig, som om jeg har gjort det. I tyve år.' },
      { id: 'd', text: 'Vi ved godt, du skjuler noget, Torben.', p: +24, a: 'Så bevis det.' },
    ],
    silence: 'Hun skrev i den bog hver eneste aften. Jeg måtte aldrig se den.',
    dog: 'Hans hænder slapper af. Han mumler: "Lotte ville have elsket den hund."',
    henrik: { text: 'Sig, at vi har fundet hans fingeraftryk ude ved laden.', p: +36, a: 'Fingeraftryk?! Det er løgn, og det ved du godt!' },
    low: 'Han kigger kort på dagbogen. "Og? Den har Maja haft. Spørg hende." Han er ikke presset nok til at åbne sig.',
    high: '"Hvad tror du, jeg er? Et monster?!" Han skubber dagbogen væk. Han er alt for ophidset til at høre efter.',
    win: [
      [null, 'Torben ser længe på dagbogen. Så falder hans skuldre.'],
      [T, 'Lotte glemte den i min bil. Dagen før festen. Jeg kunne ikke læse den. Hele bogen var tegn.'],
      [T, 'Vi havde skændtes den uge. Hvis der stod noget om mig … Politiet havde allerede besluttet, at det var mig. Så jeg gemte den.'],
      [T, 'I tyve år. Maja var den første, der troede, at der var sket noget andet. Så hun fik den.'],
    ] },
  { title: 'Lørdag 8. juli 2006', goal: 'Hvor var Torben natten, hvor Lotte så manden i uniform?', start: 55, evidence: 'helmet',
    intro: [[T, 'Kan vi blive færdige? Jeg har en virksomhed at passe.']],
    qs: [
      { id: 'k', key: true, text: 'Hvor var du lørdag den 8. juli 2006 om natten?', p: +14, a: 'Det er tyve år siden. Hvordan skal jeg kunne huske det?' },
      { id: 'b', text: 'Susanne siger, at du kom sent hjem den nat.', p: +20, a: 'Susanne har sagt meget i tyve år.' },
      { id: 'c', text: 'Du var i Hjemmeværnet. Du havde uniform på.', p: +24, a: 'Det havde halvdelen af Næstved.' },
      { id: 'd', text: 'Det må have været hårdt at miste hende.', p: -18, a: '… Ja. Det var det.' },
    ],
    silence: 'Hun havde altid den der røde cykelhjelm på. Også når det var tredive grader varmt.',
    dog: `Han rækker ud og kløer ${'hunden'} bag øret. "Jeg købte en hjelm til hende engang," siger han lavt. "Hun hadede den."`,
    henrik: { text: 'Slå i bordet. Han knækker lige om lidt.', p: +32, a: 'Han farer sammen. "Rolig nu! Jeg sidder jo her!"' },
    low: '"Hvad skal jeg med den?" Han ser ikke engang ordentligt på den.',
    high: 'Han vender ansigtet væk. "Tag den væk. TAG DEN VÆK." Han er for oprevet.',
    win: [
      [null, 'Torben tager hjelmen i begge hænder. Han siger ingenting i lang tid.'],
      [T, 'Den købte jeg til hende. Hun sagde, den fik hende til at ligne en tomat.'],
      [T, 'Den 8. juli … Vi havde natøvelse med Hjemmeværnet. I skoven nord for Sandby.'],
      [T, 'Vi gik forbi den gamle lade ved midnat. Men jeg så ingenting. Jeg sværger på det.'],
      ['ZILLE', 'I skoven nord for Sandby. Lige ved laden. Samme nat.'],
    ] },
  { title: 'Mandag 30. november', goal: 'Hvor var Torben, da Maja forsvandt kl. 23:40?', start: 78, evidence: 'night',
    intro: [[T, 'Skal vi snakke om Maja nu? Tror I, jeg ville gøre hende noget?!']],
    qs: [
      { id: 'k', key: true, text: 'Hvor var du mandag den 30. november kl. 23:40?', p: +8, a: 'Det kommer ikke dig ved.' },
      { id: 'b', text: 'Kører du en grå Volvo?', p: -6, a: 'En Volvo? Jeg kører en rusten Toyota. Tjek det selv.' },
      { id: 'c', text: 'Maja er forsvundet, Torben. Hun er din familie.', p: -15, a: 'Tror du ikke, jeg ved det?!' },
      { id: 'd', text: 'Du truede hende, fordi hun ville afsløre dig.', p: +30, a: 'Truede?! Jeg har aldrig truet nogen!' },
    ],
    silence: 'Jeg har aldrig skrevet et brev i hele mit liv. Ikke engang et julekort. Susanne skriver dem.',
    dog: 'Han sukker dybt. "Okay. Okay." Han sætter sig ned igen.',
    henrik: { text: 'Sig, at Susanne har fortalt os det hele. At hun er færdig med ham.', p: +38, a: 'Han bliver helt hvid. "Det passer ikke. Det ville Susanne aldrig."' },
    low: 'Han skubber sedlen tilbage. "Den har jeg aldrig set før."',
    high: '"Nu er det NOK!" Han slår hånden i bordet. Han er for vred til at læse noget.',
    win: [
      [null, 'Torben læser sedlen to gange. "Stop afsnit 48 …" Så ryster han på hovedet.'],
      [T, 'Det har jeg ikke skrevet. Giv mig en kuglepen.'],
      [null, 'Han skriver på bagsiden af en blok: JEG HAR IKKE GJORT MAJA NOGET. Store, kantede blokbogstaver. Intet som den fine, skrå skrift på truslen.'],
      ['ZILLE', 'Så sig mig, hvor du var mandag aften.'],
      [null, 'Torben lægger kuglepennen. Han ser på dig. Så på spejlet.'],
      [T, '… Det siger jeg ikke.'],
      [T, 'Ikke til jer.'],
    ] },
];
const LOW = 30, HIGH = 75, BLOW = 90;

// ---------- the first-person view ----------
// A 240×135 pixel picture (SVG): the one-way mirror behind Torben, the lamp, the table with the folder, the water,
// her notepad (the pressure gauge) and the dog peeking out from under the table. Things on the table can be clicked.
const W = 240, H = 135;
function sceneSVG(p) {
  const tb = PEOPLE.torben || { skin: '#d9a888', hair: '#b8b0a0', top: '#5a4632', topDark: '#463624' };
  const me = lookToPalette(state.look || DEFAULT_LOOK);
  const dog = state.dog || { breed: 'golden', coat: 0 };
  const [, coat, light] = (DOG_BREEDS[dog.breed] || DOG_BREEDS.golden).coats[dog.coat || 0] || ['', '#c98a3e', '#e0a85a'];
  const angry = p >= HIGH, closed = p < LOW, nervous = p >= 55;
  const skin = p >= BLOW - 5 ? '#e8907a' : angry ? '#e2a084' : tb.skin;
  const R = []; const r = (x, y, w, h, c, extra = '') => R.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${extra}/>`);
  // the room
  r(0, 0, W, H, '#4a5058'); r(0, 0, W, 6, '#3a3f47'); r(0, 84, W, 14, '#3f454d');
  // the one-way mirror behind him: dark glass, streaks of light, a faint reflection of the lamp and of Zille
  r(52, 10, 136, 70, '#2a2f3a'); r(55, 13, 130, 64, '#16202c');
  R.push('<polygon points="70,13 92,13 62,77 55,77 55,40" fill="#ffffff" opacity="0.05"/><polygon points="150,13 160,13 128,77 118,77" fill="#ffffff" opacity="0.04"/>');
  r(117, 15, 6, 3, '#fff2c0', 'opacity="0.35"');
  R.push(`<g opacity="0.22"><rect x="108" y="58" width="24" height="19" fill="${me.top}"/><rect x="111" y="44" width="18" height="15" fill="${me.hair}"/></g>`);
  // REC light and a clock
  r(206, 12, 9, 7, '#20242c'); R.push('<circle class="fp-rec" cx="210.5" cy="15.5" r="2.2" fill="#ff3a3a"/>');
  R.push('<circle cx="28" cy="26" r="11" fill="#e9ecef" stroke="#22252b" stroke-width="2"/><path d="M28 26V18M28 26L33 29" stroke="#22252b" stroke-width="1.5"/>');
  // the lamp and its cone of light
  r(110, 0, 20, 4, '#22252b'); R.push('<polygon class="fp-cone" points="112,4 128,4 196,135 44,135" fill="#fff2c0" opacity="0.07"/>');
  // TORBEN (breathes; blinks)
  R.push('<g class="fp-breathe">');
  r(86, 60, 68, 40, tb.top); r(86, 60, 6, 40, tb.topDark); r(148, 60, 6, 40, tb.topDark); r(110, 60, 20, 6, '#e9e3d0'); r(116, 56, 8, 6, skin);
  r(104, 22, 32, 36, skin); r(101, 34, 3, 10, skin); r(136, 34, 3, 10, skin);
  r(102, 17, 36, 8, tb.hair); r(102, 22, 4, 12, tb.hair); r(134, 22, 4, 12, tb.hair); r(108, 25, 10, 3, tb.hair);
  r(108, 48, 24, 9, '#b8a898', 'opacity="0.55"'); // stubble
  const f = '#2a2a35'; // glasses
  for (const ex of [107, 122]) { r(ex, 33, 11, 2, f); r(ex, 41, 11, 2, f); r(ex, 33, 2, 10, f); r(ex + 9, 33, 2, 10, f); }
  r(118, 36, 4, 2, f);
  if (angry) { R.push(`<polygon points="107,29 117,31 117,33 107,31" fill="#5a5048"/><polygon points="123,31 133,29 133,31 123,33" fill="#5a5048"/>`); }
  else if (closed) { r(108, 30, 9, 2, '#8a8070'); r(123, 30, 9, 2, '#8a8070'); }
  else { R.push(`<polygon points="108,29 117,28 117,30 108,31" fill="#8a8070"/><polygon points="123,28 132,29 132,31 123,30" fill="#8a8070"/>`); }
  R.push(`<g class="fp-eo"><rect x="111" y="36" width="4" height="4" fill="#22252b"/><rect x="126" y="36" width="4" height="4" fill="#22252b"/><rect x="112" y="36" width="1" height="1" fill="#ffffff"/><rect x="127" y="36" width="1" height="1" fill="#ffffff"/></g>`);
  R.push('<g class="fp-ec"><rect x="110" y="38" width="6" height="1" fill="#22252b"/><rect x="125" y="38" width="6" height="1" fill="#22252b"/></g>');
  r(118, 40, 4, 6, '#c99070'); // nose
  if (angry) { r(112, 51, 16, 3, '#6a2a2a'); r(113, 51, 14, 1, '#e9e3d0'); }
  else if (closed) r(113, 52, 14, 2, '#7a5a4a');
  else { r(113, 51, 14, 2, '#7a5a4a'); r(115, 53, 10, 1, '#7a5a4a'); }
  if (nervous) { R.push('<g class="fp-sweat"><rect x="137" y="27" width="2" height="4" fill="#9fd0ff"/><rect x="101" y="31" width="2" height="3" fill="#9fd0ff"/></g>'); }
  if (closed) { r(88, 80, 64, 12, tb.topDark); r(90, 78, 14, 6, skin); r(136, 78, 14, 6, skin); }
  R.push('</g>');
  // the table
  R.push('<polygon points="0,96 240,96 240,135 0,135" fill="#8a8f99"/>'); r(0, 96, W, 3, '#a8adb6'); r(0, 99, W, 2, '#6a6f78');
  if (!closed) { r(78, 96, 22, 8, tb.top); r(140, 96, 22, 8, tb.top); r(74, 98, 10, 7, skin); r(156, 98, 10, 7, skin); }
  // things on the table
  r(14, 106, 54, 24, '#c9b47a'); r(14, 104, 18, 4, '#c9b47a'); r(16, 108, 50, 20, '#d8c48a'); R.push('<text x="41" y="121" text-anchor="middle" font-size="6" font-family="VT323,monospace" fill="#5a4632">SAG 0718</text>');
  r(114, 100, 12, 5, '#22252b'); r(119, 92, 2, 8, '#22252b'); r(117, 90, 6, 3, '#3a3f47'); // microphone
  r(156, 112, 12, 16, '#cfe6ff', 'opacity="0.75"'); r(156, 112, 12, 2, '#ffffff'); r(158, 118, 8, 9, '#9fd0ff', 'opacity="0.6"'); // water
  r(176, 104, 46, 28, '#f4eed9'); r(176, 104, 46, 3, '#c75a5a'); for (let y = 111; y < 130; y += 5) r(179, y, 40, 1, '#c9d6ef');
  R.push(`<text x="179" y="113" font-size="5" font-family="VT323,monospace" fill="#22293f">Torben:</text>`);
  r(179, 119, 12, 4, '#7a8aa8'); r(191, 119, 18, 4, '#5aa86a'); r(209, 119, 10, 4, '#c75a5a');
  const gx = 179 + Math.max(0, Math.min(100, p)) * 0.4;
  R.push(`<polygon class="fp-mark" points="${gx - 2},116 ${gx + 2},116 ${gx},119" fill="#22293f"/>`);
  R.push(`<text x="179" y="128" font-size="3.4" font-family="VT323,monospace" fill="#22293f">lukket   taler   vred</text>`);
  // her hands on the table
  r(84, 124, 18, 11, me.top); r(88, 120, 12, 7, me.skin); r(138, 124, 18, 11, me.top); r(140, 120, 12, 7, me.skin);
  // the dog peeking out from under the table, bottom left
  R.push(`<g class="fp-dog"><rect x="2" y="118" width="7" height="14" fill="${coat}"/><rect x="25" y="118" width="7" height="14" fill="${coat}"/><rect x="7" y="114" width="20" height="21" fill="${light}"/><rect x="11" y="125" width="12" height="10" fill="#f6e8cc"/><rect x="11" y="120" width="3" height="3" fill="#22252b"/><rect x="20" y="120" width="3" height="3" fill="#22252b"/><rect x="15" y="125" width="4" height="3" fill="#22252b"/></g>`);
  return `<svg class="fp-svg" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges" preserveAspectRatio="xMidYMid meet">${R.join('')}</svg>`;
}
// clickable things (percent of the picture)
const HOTSPOTS = [
  { a: 'folder', x: 5, y: 76, w: 24, h: 21, tip: '📁 Mappen: vis ham et bevis' },
  { a: 'water', x: 64, y: 81, w: 7, h: 14, tip: '💧 Skub vandglasset over til ham' },
  { a: 'notes', x: 73, y: 76, w: 20, h: 22, tip: '📝 Dine noter: hvordan har han det?' },
  { a: 'dog', x: 0, y: 84, w: 14, h: 16, tip: '🐾 Hunden under bordet' },
  { a: 'mirror', x: 22, y: 7, w: 56, h: 52, tip: '🪞 Spejlet' },
];
const MOOD = (p) => (p >= BLOW - 5 ? 'Han er lige ved at eksplodere.' : p >= HIGH ? 'Han er vred. Han hører ikke efter.' : p >= 55 ? 'Han er presset, men han taler.' : p >= LOW ? 'Han taler. Nu er det nu.' : p >= 15 ? 'Han er lukket.' : 'Han er helt lukket. Armene over kors.');

// one round. folder: the evidence she brought ({key, title}). Resolves 'won' | 'pause'.
// on(event): 'henrik' when she follows Henrik's advice, 'blow' when Torben blows up.
export function playRound(n, folder, me, on = () => {}) {
  const R = ROUNDS[n];
  return new Promise((resolve) => {
    let p = R.start, asked = new Set(), water = 0, dogUsed = false, steps = 0, keyAsked = false, won = false, henrikOn = false, henrikDone = false;
    const m = ui.modal(`<div class="fp-stage">
        <div class="fp-pic"></div>
        ${HOTSPOTS.map((h) => `<button class="fp-hs" data-a="${h.a}" style="left:${h.x}%;top:${h.y}%;width:${h.w}%;height:${h.h}%"><span>${h.tip}</span></button>`).join('')}
        <div class="fp-top"><span class="fp-round">${n + 1}/3 · ${R.title}</span><span class="fp-goal">🎯 ${R.goal}</span><button class="fp-exit">Rejs dig [Esc]</button></div>
        <div class="fp-henrik hidden"></div>
        <div class="fp-bottom"><div class="fp-sub"></div><div class="fp-choices"></div></div>
      </div>`, 'fp-modal');
    const b = m.box, pic = b.querySelector('.fp-pic'), sub = b.querySelector('.fp-sub'), ch = b.querySelector('.fp-choices'), hen = b.querySelector('.fp-henrik');
    const draw = () => { pic.innerHTML = sceneSVG(p); b.dataset.p = p; };
    // ---- lines, typed out one by one; choices come back when the queue is empty ----
    const queue = []; let typing = null, skip = false;
    const say = (who, text) => { queue.push([who, text]); if (!typing) pump(); };
    const pump = () => {
      if (!queue.length) { typing = null; if (!won) choices(); return; }
      ch.innerHTML = '';
      const [who, text] = queue.shift();
      const name = who === 'ZILLE' ? me : who;
      sub.className = `fp-sub ${who === T ? 't' : who ? 'z' : 'n'}`;
      sub.innerHTML = `${name ? `<b>${name}</b>` : ''}<span></span>`;
      const span = sub.querySelector('span'), plain = text.replace(/<[^>]+>/g, '');
      let i = 0; skip = false;
      typing = setInterval(() => {
        i = skip ? plain.length : i + 2;
        span.textContent = plain.slice(0, i);
        if (i >= plain.length) { clearInterval(typing); span.innerHTML = text; typing = 'wait'; setTimeout(pump, Math.min(2600, 700 + plain.length * 22)); }
      }, 22);
    };
    sub.onclick = () => { skip = true; };
    // ---- pressure ----
    const bump = (d) => {
      p = Math.max(0, Math.min(100, p + d)); draw();
      if (p >= BLOW) blow();
    };
    const blow = () => {
      sfx('slam'); on('blow');
      b.classList.add('fp-shake'); setTimeout(() => b.classList.remove('fp-shake'), 500);
      say(null, 'Torben rejser sig, så stolen vælter. "Jeg vil have en advokat! NU!"');
      say(null, 'Krogh banker på spejlet. "Pause. Fem minutter." Da du kommer ind igen, sidder han ned. Men det er som at starte forfra.');
      p = R.start; asked = new Set(); keyAsked = false; water = 0; dogUsed = false; steps = 0; henrikOn = false;
      setTimeout(draw, 2500);
    };
    const step = () => { steps++; if (steps >= 2 && !henrikDone && !henrikOn) { henrikOn = true; hen.innerHTML = `🎧 <b>Henrik:</b> "${R.henrik.text}"`; hen.classList.remove('hidden'); sfx('click'); } };
    // ---- what she can say ----
    const choices = () => {
      const q = R.qs.filter((x) => !asked.has(x.id));
      ch.innerHTML = q.map((x) => `<button class="fp-c" data-q="${x.id}">${x.key ? '❓ ' : '“'}${x.text}${x.key ? '' : '”'}</button>`).join('') +
        '<button class="fp-c sil">… <i>sig ingenting</i></button>' +
        (henrikOn ? `<button class="fp-c hen">🎧 <i>Gør som Henrik siger</i></button>` : '');
      ch.querySelectorAll('[data-q]').forEach((el) => { el.onclick = () => ask(R.qs.find((x) => x.id === el.dataset.q)); });
      ch.querySelector('.sil').onclick = silence;
      const h = ch.querySelector('.hen'); if (h) h.onclick = followHenrik;
    };
    const ready = () => !typing && !won;
    const ask = (q) => { if (!ready()) return; asked.add(q.id); if (q.key) keyAsked = true; sfx('click'); say('ZILLE', q.text); bump(q.p); if (p < BLOW) say(T, q.a); step(); };
    const silence = () => {
      if (!ready()) return; sfx('click'); say(null, 'Du siger ingenting. Du venter.'); bump(+7);
      if (p >= LOW && p < HIGH) say(T, R.silence); else if (p < LOW) say(null, 'Torben kigger ud i luften. Han venter også.');
      step();
    };
    const followHenrik = () => { if (!ready()) return; henrikOn = false; henrikDone = true; hen.classList.add('hidden'); on('henrik'); say('ZILLE', R.henrik.text); bump(R.henrik.p); if (p < BLOW) say(T, R.henrik.a); step(); };
    // ---- the things on the table ----
    const act = (a) => {
      if (!ready()) return;
      if (a === 'water') {
        if (water >= 2) { say(null, 'Glasset er tomt.'); return; }
        water++; sfx('pour'); say(null, 'Du skubber vandglasset over til ham. Han drikker.'); bump(-15); step();
      } else if (a === 'dog') {
        if (dogUsed) { say(null, `${D()} ligger med hovedet på Torbens sko. Det må være nok.`); return; }
        dogUsed = true; sfx('wuf'); say(null, `${D()} kravler hen under bordet og lægger hovedet på Torbens knæ.`); say(null, R.dog.replace('hunden', D())); bump(-20); step();
      } else if (a === 'notes') {
        say(null, `Dine noter: ${MOOD(p)}${!keyAsked ? ' Du har ikke stillet det vigtige spørgsmål endnu (❓).' : ''}`);
      } else if (a === 'mirror') {
        say(null, 'Bag Torben er der kun spejlet. Du ser dig selv og lampen. Et sted bag glasset sidder Henrik og Krogh.');
      } else if (a === 'folder') openFolder();
    };
    b.querySelectorAll('.fp-hs').forEach((el) => { el.onclick = () => act(el.dataset.a); });
    const openFolder = () => {
      if (!folder.length) { say(null, 'Mappen er tom. Rejs dig, og få Krogh til at hjælpe dig med at vælge beviser.'); return; }
      sfx('click');
      ch.innerHTML = folder.map((f) => `<button class="fp-c ev" data-k="${f.key}">📄 Læg <b>${f.title.toLowerCase()}</b> på bordet</button>`).join('') + '<button class="fp-c back">← Luk mappen</button>';
      ch.querySelectorAll('.ev').forEach((el) => { el.onclick = () => show(folder.find((f) => f.key === el.dataset.k)); });
      ch.querySelector('.back').onclick = choices;
    };
    const show = (f) => {
      if (!ready()) return;
      // the evidence slides across the table
      const card = document.createElement('div'); card.className = 'fp-card'; card.textContent = f.title; b.querySelector('.fp-stage').append(card);
      requestAnimationFrame(() => card.classList.add('go'));
      setTimeout(() => card.remove(), f.key === R.evidence && keyAsked && p >= LOW && p < HIGH ? 9000 : 2600);
      sfx('wood');
      say('ZILLE', `(lægger ${f.title.toLowerCase()} på bordet)`);
      if (f.key !== R.evidence) { say(T, 'Hvad skal det forestille? Det har intet med det her at gøre.'); bump(+8); step(); return; }
      if (!keyAsked) { say(null, 'Torben kigger forvirret på det. "Hvad vil du med det?" Stil ham det vigtige spørgsmål først (❓).'); step(); return; }
      if (p < LOW) { say(null, R.low); bump(+6); step(); return; }
      if (p >= HIGH) { say(null, R.high); bump(+10); step(); return; }
      won = true; sfx('clue'); b.classList.add('won'); hen.classList.add('hidden');
      for (const [w, t] of R.win) say(w, t);
      const wait = setInterval(() => { if (!typing && !queue.length) { clearInterval(wait); ch.innerHTML = '<button class="fp-c ok">Videre ▶</button>'; ch.querySelector('.ok').onclick = () => end('won'); } }, 200);
    };
    const end = (r) => { window.removeEventListener('keydown', key, true); if (typing && typing !== 'wait') clearInterval(typing); m.close(); resolve(r); };
    const key = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); if (!won) end('pause'); }
      else if ((e.key === ' ' || e.key === 'Enter') && typing && typing !== 'wait') { e.preventDefault(); skip = true; }
    };
    window.addEventListener('keydown', key, true);
    b.querySelector('.fp-exit').onclick = () => { if (!won) end('pause'); };
    draw();
    for (const [w, t] of R.intro) say(w, t);
  });
}
