// DAY 4 · Nørrebro St. · "Overvågningen"
// Kasper from Rigspolitiet has pulled the CCTV from the night of 30 Nov. Two clips play fine,
// but the key frame from the street camera is corrupted: its 16 blocks are scrambled.
// Level: watch the clips → put the frame back together (4×4 sliding puzzle) → write the report.
// The car is Henrik's: a grey Volvo estate, plate CX 47 318 (only "C? 4? ?18" can be read here; day 22 completes it).
import { ui } from '../ui.js';
import { state, flag, setFlag, save, currentDay } from '../state.js';
import { unlockedDays } from '../time.js';

const N = () => state.name || 'kriminalassistent';
const KASPER = 'Kasper';
const VAGT = 'Rasmus (metrovagt)';

export const NPCS = {
  outside: [{ id: 'vagt', name: VAGT, x: 15, y: 3, dir: 'left' }],
  // Kasper sits in the control room – unless he's walking in with you right now (see companion() below)
  get inside() { return flag('d4_follow') && !flag('d4_here') ? [] : [{ id: 'kasper', name: KASPER, x: 5, y: 4, dir: 'down' }]; },
};
export const ALL_FLAGS = ['d4_kasper', 'd4_vagt', 'd4_code', 'd4_henrik', 'd4_follow', 'd4_here'];

// ---------- ✏️ KASPER COMES ALONG ----------
// On day 4 Kasper (at his desk at Rigspolitiet, the one from day 1) Talk to him and he follows you
// (out of the building, down into the metro, on the train, out at Nørrebro St.) until you
// reach the control room, where he walks over to his screens. Place.js calls companion()
// every time a place/area opens. Flags: d4_follow (he's coming), d4_here (he's arrived).
const kasperNight = () => !state.solved[4] && !!state.solved[3] && currentDay() >= 4 && unlockedDays() >= 4;
const DESK_SPOT = [4, 4]; // his desk at Rigspolitiet (day 1 puts him there too)
const ON_THE_WAY = [
  'Nørrebro St. Metroen fra Polititorvet, mod Vanløse. Syv minutter.',
  'Jeg har aldrig været med ude i marken før. Er det altid så vådt?',
  'Jeg har tre harddiske, to laptops og en loddekolbe med. Man ved aldrig.',
  'Krogh sagde, jeg skulle "holde mig i baggrunden". Jeg er rigtig god til baggrunden.',
];
let wayI = 0;
export function companion(scene) {
  if (!kasperNight() || flag('d4_here') || scene.placeId === 'hjem') return;
  const p = scene.player;
  if (!flag('d4_follow')) { // waiting at your desk
    if (scene.placeId !== 'rigspolitiet' || scene.areaId !== 'inside') return;
    if (!scene.npc('kasper')) scene.addNpc('kasper', DESK_SPOT[0], DESK_SPOT[1], 'right', 'kasper', KASPER);
    scene.companion = { id: 'kasper', talk: async () => {
      await ui.talk([
        [KASPER, `${N()}! Der er du. Krogh siger, jeg skal med dig ud i marken. Mig! Ud i marken!`, 'kasper'],
        [KASPER, 'Nørrebro St. Metroselskabet har givet os overvågningen fra mandag nat – men den ligger i deres kontrolrum.', 'kasper'],
        [KASPER, 'Jeg har laptoppen og alle kablerne. Gå du bare forrest – jeg følger efter.', 'kasper'],
      ]);
      setFlag('d4_follow'); scene.npcFollow('kasper');
      scene.companion.talk = onTheWay;
      ui.toast('Kasper følger med dig. Tag metroen fra Polititorvet til Nørrebro St.', 5000);
    } };
    return;
  }
  // following: he turns up right behind you
  const back = { up: [0, 1], down: [0, -1], left: [1, 0], right: [-1, 0] }[p.dir] || [0, 1];
  scene.addNpc('kasper', Math.floor(p.x / 16) + back[0], Math.floor(p.y / 16) + back[1], p.dir, 'kasper', KASPER);
  const k = scene.npc('kasper'); if (k) k.setPosition(p.x + back[0] * 14, p.y + back[1] * 14);
  if (scene.placeId === 'norrebro' && scene.areaId === 'inside') { // the control room: he goes to his screens
    setFlag('d4_here');
    scene.npcGoTo('kasper', 5, 4, 0, () => { const n = scene.npc('kasper'); if (n) { n.dir = 'down'; scene.npcStand(n); } });
    return; // from here on day 4's own script talks for him
  }
  scene.npcFollow('kasper');
  scene.companion = { id: 'kasper', talk: onTheWay };
}
async function onTheWay() {
  await ui.say(KASPER, ON_THE_WAY[wayI++ % ON_THE_WAY.length], 'kasper');
}

// ---------- CCTV pictures (inline SVG; T() writes pixel-font text) ----------
const T = (x, y, size, fill, text, extra = '') => `<text x="${x}" y="${y}" font-family="VT323, monospace" font-size="${size}" fill="${fill}" ${extra}>${text}</text>`;
const cam = (label, time, body) => `<svg class="cctv-img" viewBox="0 0 160 120" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
  <rect width="160" height="120" fill="#0d1218"/>${body}
  ${Array.from({ length: 30 }, (_, i) => `<rect x="${(i * 53) % 160}" y="${(i * 37) % 120}" width="1" height="4" fill="#9fb6d633"/>`).join('')}
  <rect x="0" y="0" width="160" height="10" fill="#00000088"/>${T(3, 8, 8, '#e9ecef', label)}${T(132, 8, 8, '#c0302a', '● REC')}
  <rect x="0" y="111" width="160" height="9" fill="#00000088"/>${T(3, 118, 8, '#e9ecef', `30-11-2026  ${time}`)}
  <rect width="160" height="120" fill="#7ad17a" opacity="0.06"/></svg>`;

const CLIP1 = cam('CAM 14 · METRO PERRON', '23:51:40', `
  <rect x="0" y="10" width="160" height="40" fill="#1a2230"/><rect x="0" y="50" width="160" height="6" fill="#f2d13a55"/>
  <rect x="0" y="56" width="160" height="56" fill="#3a3f4a"/>
  <rect x="0" y="16" width="110" height="34" fill="#9aa0aa"/><rect x="0" y="20" width="110" height="10" fill="#1d2a3a"/>
  ${[8, 30, 52, 74, 96].map((x) => `<rect x="${x}" y="21" width="16" height="8" fill="#ffe7a055"/>`).join('')}
  <rect x="60" y="30" width="18" height="20" fill="#2c2f38"/><rect x="61" y="31" width="7" height="19" fill="#ffe7a033"/>
  <rect x="82" y="58" width="9" height="20" fill="#3f8f5a"/><rect x="81" y="52" width="11" height="8" fill="#356f4a"/><rect x="84" y="54" width="5" height="5" fill="#e3b48f"/>
  <rect x="84" y="78" width="2" height="8" fill="#1b1d24"/><rect x="88" y="78" width="2" height="8" fill="#1b1d24"/><rect x="90" y="62" width="3" height="4" fill="#5fa3c9"/>
  ${T(96, 70, 7, '#f2c76b', '← hende?')}`);

const CLIP2 = cam('CAM 9 · RULLETRAPPE OP', '23:52:55', `
  <polygon points="40,112 120,112 100,10 60,10" fill="#2c2f38"/>
  ${Array.from({ length: 12 }, (_, i) => `<rect x="${44 + i * 1.5}" y="${108 - i * 8}" width="${72 - i * 3}" height="2" fill="#4b4f59"/>`).join('')}
  <polygon points="36,112 42,112 62,10 58,10" fill="#9aa0aa"/><polygon points="118,112 124,112 102,10 98,10" fill="#9aa0aa"/>
  <rect x="76" y="44" width="10" height="18" fill="#3f8f5a"/><rect x="75" y="38" width="12" height="8" fill="#356f4a"/>
  <rect x="77" y="62" width="3" height="7" fill="#1b1d24"/><rect x="82" y="62" width="3" height="7" fill="#1b1d24"/>
  ${T(92, 52, 7, '#f2c76b', 'alene')}`);

// The corrupted street frame (also used as the picture in the puzzle)
const FRAME_BODY = `
  <rect x="0" y="10" width="160" height="16" fill="#1d222c"/>${[0, 16, 32, 48, 64, 80, 96, 112, 128, 144].map((x) => `<rect x="${x}" y="12" width="2" height="12" fill="#3b4558"/>`).join('')}
  <rect x="0" y="10" width="160" height="2" fill="#8a2f35"/>
  <rect x="6" y="26" width="12" height="64" fill="#2c3442"/><rect x="6" y="26" width="3" height="64" fill="#3b4558"/>
  <circle cx="146" cy="34" r="20" fill="#ffd27a18"/><rect x="145" y="28" width="2" height="62" fill="#1e2128"/><rect x="141" y="26" width="10" height="4" fill="#ffe7a0"/>
  <rect x="0" y="88" width="160" height="8" fill="#545a68"/><rect x="0" y="96" width="160" height="16" fill="#2a2e38"/>
  <rect x="38" y="38" width="76" height="8" fill="#5d626d"/><rect x="44" y="40" width="64" height="18" fill="#1d2a3a"/>
  <rect x="52" y="43" width="10" height="4" fill="#b8b8c0"/><rect x="52" y="47" width="10" height="9" fill="#5a5a5a"/>
  <rect x="36" y="56" width="80" height="38" fill="#7a7f88"/><rect x="36" y="56" width="80" height="2" fill="#9aa0aa"/>
  <rect x="36" y="58" width="5" height="28" fill="#c0302a"/><rect x="111" y="58" width="5" height="28" fill="#c0302a"/>
  <rect x="37" y="60" width="3" height="10" fill="#ff6a5a"/><rect x="112" y="60" width="3" height="10" fill="#ff6a5a"/>
  ${T(63, 69, 8, '#d9dde3', 'VOLVO')}
  <rect x="58" y="74" width="36" height="10" fill="#e9ecef"/><rect x="58" y="74" width="3" height="10" fill="#2a5fd1"/>
  ${T(62, 82, 9, '#1b1d24', 'C')}<rect x="67" y="76" width="5" height="7" fill="#9aa0aa"/>
  ${T(74, 82, 9, '#1b1d24', '4')}<rect x="79" y="76" width="4" height="7" fill="#9aa0aa"/><rect x="84" y="76" width="2" height="7" fill="#9aa0aa"/>
  ${T(86, 82, 9, '#1b1d24', '18')}
  <rect x="38" y="94" width="14" height="5" fill="#111216"/><rect x="100" y="94" width="14" height="5" fill="#111216"/>
  <rect x="116" y="54" width="10" height="38" fill="#8a8f98"/><rect x="117" y="56" width="8" height="10" fill="#1d2a3a"/>
  <rect x="128" y="58" width="10" height="26" fill="#3f8f5a"/><rect x="127" y="50" width="12" height="10" fill="#356f4a"/><rect x="129" y="53" width="5" height="5" fill="#e3b48f"/>
  <rect x="124" y="64" width="5" height="3" fill="#3f8f5a"/>
  <rect x="129" y="84" width="3" height="8" fill="#1b1d24"/><rect x="134" y="84" width="3" height="8" fill="#1b1d24"/>`;
const FRAME = cam('CAM 3 · NØRREBROGADE', '23:54:12', FRAME_BODY);
const FRAME_URL = `url("data:image/svg+xml;utf8,${encodeURIComponent(FRAME.replace('class="cctv-img" ', ''))}")`;

export const PICS = { clip1: CLIP1, clip2: CLIP2, frame: FRAME };

async function kasperIntro() {
  await ui.talk([
    flag('d4_follow') ? [KASPER, 'Så er vi her. Kontrolrummet. Lad mig lige få det hele koblet til.', 'kasper']
      : [KASPER, `${N()}! Kasper – fra kontoret, du ved, ham uden vinduesplads. Krogh sendte mig herud med de tekniske ting.`, 'kasper'],
    [KASPER, 'Metroselskabet har givet os optagelserne fra mandag nat. Tre kameraer: perronen, rulletrappen og gaden under banen.', 'kasper'],
    [KASPER, 'Problemet: Jeg kan ikke komme ind i arkivet. Vagten har koden, men han er gået ud for at ryge. Kan du hente den?', 'kasper'],
  ]);
  setFlag('d4_kasper');
  ui.toast('Nyt mål: Find koden til videoarkivet', 5000);
}

export async function interact(id, api) {
  const solved = !!state.solved[4];

  if (id === 'vagt') {
    if (solved) { await ui.say(VAGT, 'Fandt I noget? Jeg håber, I fanger ham. Det er min station, det her.', 'vagt'); return true; }
    if (!flag('d4_vagt')) {
      await ui.talk([
        [VAGT, 'Rasmus, metrovagt. Jeg har nattevagten her på Nørrebro – også mandag.', 'vagt'],
        [VAGT, 'Det her er en af de travleste stationer i landet. Metro under jorden, S-tog over hovedet. Folk skifter her hele natten.', 'vagt'],
        ...(flag('d4_kasper') ? [[VAGT, 'Koden til arkivet? Den står på en gul seddel under tastaturet. Ja ja, jeg ved det godt. Sig det ikke til min chef.', 'vagt']] : [[VAGT, 'Jeres tekniker venter inde i kontrolrummet. Døren under banen.', 'vagt']]),
      ]);
      if (flag('d4_kasper')) setFlag('d4_vagt');
    } else {
      await ui.say(VAGT, 'Under tastaturet. Gul seddel. Jeg skifter den. I morgen. Måske.', 'vagt');
    }
    return true;
  }

  if (id === 'pcs') {
    if (solved || flag('d4_code')) { await ui.say(null, 'Videoarkivet. 30 dages optagelser fra hvert kamera.'); return true; }
    if (flag('d4_vagt')) {
      setFlag('d4_code');
      await ui.say(null, 'Under tastaturet sidder en gul seddel: "arkiv: Rulletrappe1". Selvfølgelig.');
      ui.toast('Gå tilbage til Kasper med koden');
      return true;
    }
    return false;
  }

  if (id === 'kasper') {
    if (solved) { await ui.say(KASPER, 'Jeg kører pladen igennem registret. "C", "4" og "18" – det er stadig nogle tusinde biler. Men det er en start.', 'kasper'); return true; }
    if (!flag('d4_kasper')) { await kasperIntro(); return true; }
    if (!flag('d4_code')) {
      await ui.say(KASPER, flag('d4_vagt') ? 'Han sagde under tastaturet? Ved computerne lige her.' : 'Vagten står udenfor under banen. Han har koden.', 'kasper');
      return true;
    }
    await ui.say(KASPER, '"Rulletrappe1"? Seriøst? Okay, vi er inde. Lad os se, hvad Maja gjorde, da hun kom hertil.', 'kasper');
    await api.startLevel();
    return true;
  }
  return false;
}

// ---------- LEVEL 4: clips → 4×4 sliding puzzle → report ----------
const QUESTIONS = [
  { q: 'Hvad gør Maja kl. 23:54?', options: ['Bliver trukket ind i en bil', 'Sætter sig selv ind på passagersædet', 'Tager en taxa', 'Går forbi bilen'], answer: 1 },
  { q: 'Hvilken bil er det?', options: ['En rød Toyota', 'En grå Volvo stationcar', 'En sort VW', 'En hvid varevogn'], answer: 1 },
  { q: 'Hvad kan man læse af nummerpladen?', options: ['G? 4? ?18', 'C? 1? ?78', 'C? 4? ?18', 'O? 4? ?16'], answer: 2 },
  { q: 'Hvem sidder bag rattet?', options: ['En ung kvinde', 'En ældre mand med gråt hår', 'Ingen – bilen er tom', 'Det kan ikke ses'], answer: 1 },
];

function newTiles() {
  const t = [...Array(16).keys()];
  let blank = 15, prev = -1;
  const nb = (i) => [i - 4, i + 4, i % 4 ? i - 1 : -1, i % 4 < 3 ? i + 1 : -1].filter((j) => j >= 0 && j < 16);
  for (let k = 0; k < 400; k++) {
    const opts = nb(blank).filter((j) => j !== prev);
    const j = opts[Math.floor(Math.random() * opts.length)];
    [t[blank], t[j]] = [t[j], t[blank]]; prev = blank; blank = j;
  }
  return t.every((v, i) => v === i) ? newTiles() : t;
}

export function level() {
  return new Promise((resolve) => {
    const m = ui.modal('', 'cctv');
    const box = m.box;
    box.addEventListener('keydown', (e) => e.stopPropagation());
    const close = (ok) => { m.close(); resolve(ok); };

    // stage 1: the two clips that work
    const clips = () => {
      box.innerHTML = `<h2>Overvågning · Nørrebro St. · 30. november</h2>
        <div class="sub">Kasper spoler frem til kl. 23:50. Rådhuspladsen → Nørrebro er syv minutter med metroen.</div>
        <div class="cctv-row">
          <figure>${CLIP1}<figcaption>Perronen, 23:51. En kvinde i grøn regnfrakke stiger af metroen og kigger på sin telefon.</figcaption></figure>
          <figure>${CLIP2}<figcaption>Rulletrappen op til gaden, 23:52. Hun er alene. Hun skal ikke over til S-toget – hun går ud på gaden.</figcaption></figure>
        </div>
        <div class="row"><button class="btn ghost close">Luk</button><button class="btn next">Kamera 3: gaden ›</button></div>`;
      box.querySelector('.close').onclick = () => close(false);
      box.querySelector('.next').onclick = puzzle;
    };

    // stage 2: the corrupted frame
    const puzzle = () => {
      let tiles = Array.isArray(state.d4tiles) && state.d4tiles.length === 16 ? state.d4tiles : (state.d4tiles = newTiles());
      save();
      let moves = state.d4moves || 0, nums = false;
      box.innerHTML = `<h2>Kamera 3 · Nørrebrogade · 23:54</h2>
        <div class="sub">Filen er beskadiget: billedet er hakket i 16 blokke, der er blandet sammen. Kasper: "Jeg kan flytte blokkene, men kun ind på den tomme plads. Sæt billedet sammen igen."</div>
        <div class="slide-wrap">
          <div class="slide" style="--img:${FRAME_URL.replace(/"/g, '&quot;')}"></div>
          <div class="slide-side">
            <div class="slide-thumb" style="background-image:${FRAME_URL.replace(/"/g, '&quot;')}"></div>
            <div class="slide-cap">Sådan ser det ud i lav opløsning. Nummerpladen kan ikke læses.</div>
            <div class="slide-moves">Træk: <b>0</b></div>
          </div>
        </div>
        <div class="cf-feedback"></div>
        <div class="row"><button class="btn ghost close">Luk</button><button class="btn ghost back">‹ Klippene</button><button class="btn ghost nums">Vis numre</button></div>`;
      const grid = box.querySelector('.slide'), mv = box.querySelector('.slide-moves b');
      const draw = () => {
        grid.innerHTML = tiles.map((t, i) => t === 15
          ? `<div class="slide-t blank" data-i="${i}"></div>`
          : `<div class="slide-t" data-i="${i}" style="background-position:${(t % 4) * 100 / 3}% ${Math.floor(t / 4) * 100 / 3}%">${nums ? `<span>${t + 1}</span>` : ''}</div>`).join('');
        mv.textContent = moves;
      };
      grid.onclick = (e) => {
        const el = e.target.closest('.slide-t'); if (!el) return;
        const i = +el.dataset.i, b = tiles.indexOf(15);
        const adj = (Math.abs(i - b) === 4) || (Math.abs(i - b) === 1 && Math.floor(i / 4) === Math.floor(b / 4));
        if (!adj) return;
        [tiles[i], tiles[b]] = [tiles[b], tiles[i]];
        moves++; state.d4moves = moves; save(); draw();
        if (tiles.every((v, k) => v === k)) {
          delete state.d4tiles; delete state.d4moves; save();
          grid.classList.add('done');
          grid.innerHTML = `<div class="slide-full">${FRAME}</div>`;
          box.querySelector('.cf-feedback').innerHTML = `Kasper: "Dér! Billedet er helt. Kig godt på det." <span style="color:var(--muted)">(${moves} træk)</span>`;
          const row = box.querySelector('.row');
          row.innerHTML = '<button class="btn send">Skriv rapporten ›</button>';
          row.querySelector('.send').onclick = report;
        }
      };
      box.querySelector('.close').onclick = () => close(false);
      box.querySelector('.back').onclick = clips;
      box.querySelector('.nums').onclick = () => { nums = !nums; box.querySelector('.nums').textContent = nums ? 'Skjul numre' : 'Vis numre'; draw(); };
      draw();
    };

    // stage 3: what does the frame show?
    const report = () => {
      box.innerHTML = `<h2>Rapport · Kamera 3, Nørrebrogade</h2>
        <div class="sub">Udfyld rapporten ud fra billedet. Kasper sender den til Krogh.</div>
        <div class="cctv-report">
          <div>${FRAME}</div>
          <div class="cf-form">
            ${QUESTIONS.map((q, i) => `<label>${q.q}</label><select data-i="${i}"><option value="">– Vælg –</option>${q.options.map((o, j) => `<option value="${j}">${o}</option>`).join('')}</select>`).join('')}
            <div class="cf-feedback"></div>
            <div class="row"><button class="btn send">Send rapport</button></div>
          </div>
        </div>`;
      let tries = 0;
      const fb = box.querySelector('.cf-feedback');
      box.querySelector('.send').onclick = () => {
        tries++;
        let right = 0;
        QUESTIONS.forEach((q, i) => {
          const sel = box.querySelector(`[data-i="${i}"]`);
          const ok = sel.value !== '' && +sel.value === q.answer;
          if (ok) right++;
          sel.classList.toggle('wrong', !ok && tries >= 2);
        });
        if (right === QUESTIONS.length) { close(true); return; }
        fb.innerHTML = `Kasper: "${right} af ${QUESTIONS.length} er rigtige.${tries >= 2 ? ' Jeg har markeret resten.' : ' Zoom ind på detaljerne – baglygterne, pladen, forruden.'}"`;
      };
    };

    clips();
  });
}

export function recapHtml() {
  return `<div class="cctv-recap">${FRAME}</div>`;
}

export const CLUE = {
  day: 4,
  title: 'Overvågningen',
  text: 'Kl. 23:54 sætter Maja sig selv ind på passagersædet i en grå Volvo stationcar under banen på Nørrebrogade. Bag rattet: en ældre mand med gråt hår. Nummerplade: C? 4? ?18.',
};

export async function afterSolve() {
  await ui.talk([
    [KASPER, 'Hun blev ikke tvunget. Hun åbnede selv døren. Hun kendte ham – eller troede, hun kunne stole på ham.', 'kasper'],
    [KASPER, 'Og se baglygterne. Høje og lodrette. Det er en Volvo stationcar, helt sikkert. Min onkel har en magen til.', 'kasper'],
    [null, '📱 Din telefon ringer. Henrik Bach.'],
    ['Henrik Bach', `${N()}. Hvordan går det? Jeg sidder her i Glostrup og kan ikke lade være med at tænke på sagen.`, 'henrik'],
    [null, 'Du fortæller ham kort om optagelsen: Maja satte sig selv ind i en grå Volvo.'],
    ['Henrik Bach', 'Selv? Så kendte hun føreren. Lav en liste over alle mænd i hendes liv, der kører en grå bil. Dér finder du ham.', 'henrik'],
  ]);
  setFlag('d4_henrik');
}

export async function afterBag() {
  await ui.talk([
    [KASPER, 'Jeg kører pladen igennem registret i nat. "C", "4" og "18". Det kan tage et stykke tid.', 'kasper'],
    [null, 'Maja kendte manden i bilen. Emil sagde, han havde nattevagt. Hvor var han egentlig kl. 23:54?'],
    [null, 'I morgen tager du til Rigshospitalet.'],
  ]);
}
