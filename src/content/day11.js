// DAY 11 · Næstved · "Dagbogen"
// Lotte's diary (from beach hut 15, day 10) is written in her own secret code: a pigpen cipher (content/cipher.js).
// Her mother Susanne Kjær (Maja's aunt) still lives by the square, and Lotte's room is untouched since 2006.
//   1. The green door by the square → Susanne (d11_hi). Lotte cut the key into five pieces and hid them in her room.
//   2. The five pieces (d11_k1–k5):
//      k1 behind the Blå Time poster · k2 under the bed (only Fluffy can get there: E on the dog)
//      k3 in the CD tower (Lotte's mix CD) · k4 in the desk drawer, letter lock BELLA (her horse)
//      k5 Susanne's old postcard: show her the diary (taken out from the board)
//   3. Take the diary out from the board, E at Lotte's desk → decode three pages (d11_p1–p3)
//      p1 needs pieces 1–3 · p2 and p3 need all five
//   4. Tell Susanne (d11_end): Torben was in Hjemmeværnet, uniform every Saturday – 8 July 2006 was a Saturday → solved
// Clue: a man in uniform buried a bag at the barn on 8/7-2006 (= Henrik, day 20; for now it points at Torben and Rask).
import { ui } from '../ui.js';
import { state, flag, setFlag, currentDay } from '../state.js';
import { sfx } from '../audio.js';
import * as d8 from './day8.js';
import { openDiary, pieceSVG, pieceName, piecesFor, letterLock } from './cipher.js';

const T = 16;
const N = () => state.name || 'kriminalassistent';
const D = () => state.dog?.name || 'Hunden';
const SUS = 'Susanne Kjær', BOSS = 'Birgitte Krogh';
const solved = () => !!state.solved[11];
const have = (n) => solved() || flag(`d11_k${n}`);
const pieces = () => [1, 2, 3, 4, 5].filter(have).length;
const pages = () => [1, 2, 3].filter((n) => solved() || flag(`d11_p${n}`)).length;
const HOUSE = ['stue', 'vaerelse'];

export const NPCS = {
  ...d8.NPCS,
  stue: [{ id: 'susanne', name: SUS, x: 9, y: 5, dir: 'left' }],
};
export const ALL_FLAGS = ['hi', 'room', 'k1', 'k2', 'k3', 'k4', 'k5', 'p1', 'p2', 'p3', 'end', 'cd1', 'cd2', 'cd3', 'ask', 'cal'].map((k) => `d11_${k}`);

let A = null, SC = null;

export function hudText() {
  if (solved() || currentDay() !== 11) return null;
  const s = !flag('d11_hi') ? (A === 'stue' ? 'Tal med Susanne' : 'Find Susanne Kjærs hus: den grønne dør ved torvet')
    : pages() === 3 ? (A === 'stue' ? 'Fortæl Susanne, hvad Lotte skrev' : 'Gå ned til Susanne')
      : `Find Lottes kodenøgle, og afkod dagbogen ved skrivebordet · nøgle ${pieces()}/5 · side ${pages()}/3`;
  return `<span class="tag">Dag 11</span> · Dagbogen &nbsp;<span class="hud-where">➜ ${s}</span>`;
}
export function areaName() { return null; }

// ---------- drawing the things in Lotte's room ----------
function tex(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, w, h), g = t.getContext();
  draw((x, y, ww, hh, c) => { g.fillStyle = c; g.fillRect(x, y, ww, hh); }, g); t.refresh();
}
function drawRoom(scene) {
  // the Blå Time tour poster (k1 is behind it: the corner comes loose once it's found)
  tex(scene, 'd11_band', 12, 14, (r) => { r(0, 0, 12, 14, '#1b2a4a'); r(1, 1, 10, 12, '#2b4a8a'); r(3, 3, 6, 5, '#5fa3c9'); r(4, 4, 4, 3, '#f0c6a0'); r(4, 3, 4, 1, '#5fa3c9'); r(2, 9, 8, 1, '#e9ecef'); r(3, 11, 6, 1, '#cfe6ff'); });
  tex(scene, 'd11_bandloose', 12, 14, (r) => { r(0, 0, 12, 14, '#1b2a4a'); r(1, 1, 10, 12, '#2b4a8a'); r(3, 3, 6, 5, '#5fa3c9'); r(4, 4, 4, 3, '#f0c6a0'); r(2, 9, 8, 1, '#e9ecef'); r(8, 10, 4, 4, '#d8d2c2'); r(9, 11, 3, 3, '#8b8f99'); });
  // the horse poster
  tex(scene, 'd11_horse', 12, 12, (r) => { r(0, 0, 12, 12, '#e9e3d0'); r(1, 1, 10, 10, '#9ac07a'); r(3, 4, 6, 3, '#7a4a2a'); r(8, 2, 2, 4, '#7a4a2a'); r(3, 7, 1, 3, '#5a3a22'); r(7, 7, 1, 3, '#5a3a22'); r(1, 1, 10, 1, '#ff8fc8'); });
  // the cork board: rosette, photos, a ticket
  tex(scene, 'd11_cork', 28, 13, (r) => {
    r(0, 0, 28, 13, '#4a2e1a'); r(1, 1, 26, 11, '#c49a62'); r(3, 2, 1, 1, '#b08550'); r(14, 9, 1, 1, '#b08550'); r(22, 3, 1, 1, '#b08550');
    r(2, 2, 4, 4, '#3f6bd8'); r(3, 3, 2, 2, '#f2c76b'); r(3, 6, 1, 3, '#3f6bd8'); r(4, 6, 1, 3, '#2b4a8a'); // rosette
    r(7, 2, 5, 6, '#f1ead2'); r(8, 3, 3, 3, '#8ec5e8'); r(8, 5, 3, 1, '#e8d29a'); r(9, 1, 1, 1, '#d03a2a'); // beach photo
    r(13, 2, 6, 7, '#f2d24a'); r(14, 3, 4, 1, '#c75a2a'); r(14, 5, 4, 1, '#7a4a2a'); r(14, 7, 3, 1, '#7a4a2a'); r(15, 1, 1, 1, '#3f8a4a'); // flyer
    r(20, 2, 6, 6, '#f8f6ee'); r(20, 2, 6, 1, '#c75a5a'); r(21, 4, 1, 1, '#8b8f99'); r(23, 4, 1, 1, '#8b8f99'); r(21, 6, 1, 1, '#d03a2a'); r(23, 6, 1, 1, '#d03a2a'); r(22, 1, 1, 1, '#3f6bd8'); // calendar
    r(7, 9, 5, 2, '#5fa3c9'); r(20, 9, 5, 2, '#ff8fc8'); // ticket, note
  });
  // an old CRT computer on the desk, a lava lamp, CDs, a phone on the night table, a teddy on the bed
  tex(scene, 'd11_crt', 14, 12, (r) => { r(1, 0, 12, 9, '#d8d2c2'); r(2, 1, 10, 7, '#20304a'); r(3, 2, 5, 1, '#5fa3c9'); r(3, 4, 7, 1, '#3f6b8a'); r(3, 6, 4, 1, '#3f6b8a'); r(5, 9, 4, 1, '#b8b2a2'); r(2, 10, 10, 2, '#e9e3d0'); });
  tex(scene, 'd11_lava', 6, 12, (r) => { r(1, 10, 4, 2, '#8b8f99'); r(1, 1, 4, 9, '#5a2a6a'); r(2, 2, 2, 2, '#ff6f3a'); r(2, 6, 2, 3, '#ff8a4a'); r(2, 0, 2, 1, '#8b8f99'); });
  tex(scene, 'd11_cds', 8, 14, (r) => { r(0, 0, 8, 14, '#2a2a35'); for (let y = 1; y < 13; y += 2) r(1, y, 6, 1, ['#c75a5a', '#5fa3c9', '#f2c76b', '#e9ecef', '#3f8a4a', '#ff8fc8'][(y >> 1) % 6]); });
  tex(scene, 'd11_nokia', 4, 7, (r) => { r(0, 0, 4, 7, '#2b3d5c'); r(1, 1, 2, 2, '#a9c9a0'); r(1, 4, 2, 2, '#8b8f99'); });
  tex(scene, 'd11_teddy', 7, 7, (r) => { r(0, 0, 2, 2, '#a8763e'); r(5, 0, 2, 2, '#a8763e'); r(1, 1, 5, 4, '#c99a5a'); r(2, 2, 1, 1, '#22252b'); r(4, 2, 1, 1, '#22252b'); r(1, 5, 5, 2, '#c99a5a'); });
  tex(scene, 'd11_paper', 6, 5, (r) => { r(0, 0, 6, 5, '#f1ead2'); r(1, 1, 4, 1, '#22293f'); r(1, 3, 3, 1, '#22293f'); });
}
let bandImg = null;
function setupRoom(scene) {
  drawRoom(scene);
  bandImg = scene.add.image(3 * T + 8, T + 8, have(1) ? 'd11_bandloose' : 'd11_band').setDepth(3);
  scene.add.image(8 * T + 8, T + 7, 'd11_horse').setDepth(3);
  scene.add.image(7 * T, T + 7, 'd11_cork').setDepth(3);
  scene.add.image(2 * T + 8, 6 * T + 4, 'd11_crt').setDepth(12);
  scene.add.image(10 * T + 8, 6 * T + 2, 'd11_lava').setDepth(12);
  const g = scene.addGlow(10 * T + 8, 6 * T + 2, 0.8, 0.45, 0xff7a4a);
  scene.tweens.add({ targets: g, alpha: 0.25, yoyo: true, repeat: -1, duration: 2200 });
  scene.add.image(10 * T + 8, 5 * T + 7, 'd11_cds').setDepth(12);
  scene.add.image(2 * T + 8, 2 * T + 6, 'd11_nokia').setDepth(12);
  scene.add.image(T + 6, 2 * T + 9, 'd11_teddy').setDepth(12);
  for (const [id, x, y, label] of [
    ['d11_poster', 3, 1, 'Plakat'], ['d11_horse', 8, 1, 'Hesteplakat'], ['d11_cork', 6, 1, 'Opslagstavle'], ['d11_cork', 7, 1, 'Opslagstavle'],
    ['d11_window', 5, 1, 'Vindue'], ['d11_bed', 1, 2, 'Lottes seng'], ['d11_bed', 1, 3, 'Lottes seng'], ['d11_night', 2, 2, 'Natbord'],
    ['d11_wardrobe', 9, 2, 'Klædeskab'], ['d11_wardrobe', 10, 2, 'Klædeskab'], ['d11_cds', 10, 5, 'Cd-tårn'], ['d11_lamp', 10, 6, 'Kommode'],
    ['d11_drawer', 1, 6, 'Skrivebordsskuffe'], ['d11_desk', 2, 6, 'Lottes skrivebord'], ['d11_plant', 10, 7, 'Plante'],
  ]) scene.addObject(id, x, y, label);
}

export function onEnter(area, scene) {
  A = area; SC = scene;
  if (!HOUSE.includes(area)) {
    d8.onEnter(area, scene);
    // a little sign over Susanne's door, and a marker while it's tonight's case
    if (area === 'outside') {
      scene.add.text(23 * T + 8, 2 * T + 13, 'KJÆR', { fontFamily: 'VT323', fontSize: '7px', color: '#f1ead2', backgroundColor: '#3a2418', padding: { x: 1, y: 0 } }).setOrigin(0.5).setResolution(4).setDepth(6);
      if (currentDay() === 11 && !solved() && !flag('d11_hi') && scene.textures.exists('mark')) {
        const mk = scene.add.image(23 * T + 8, 2 * T - 2, 'mark').setDepth(30);
        scene.tweens.add({ targets: mk, y: mk.y - 4, yoyo: true, repeat: -1, duration: 500 });
      }
    }
    return;
  }
  if (area === 'vaerelse') {
    setupRoom(scene);
    if (!flag('d11_room') && !solved()) scene.time.delayedCall(900, async () => {
      if (SC !== scene || ui.busy) return;
      setFlag('d11_room');
      await ui.talk([
        [null, 'Lottes værelse. Hestedyne, glimmerpenne og en lavalampe, der stadig virker. Som om tiden stoppede den 15. juli 2006.'],
        [null, 'Kalenderen over skrivebordet står stadig på juli. Ingen har vendt den.'],
        [N(), 'Fem stykker papir. Hvor ville jeg have gemt noget, da jeg var sytten?'],
      ]);
      ui.toast(`Kig rundt med <b>E</b>. ${D()} kan også hjælpe: gå hen til ${D()}, og tryk E.`, 6000);
    });
  }
}

// ---------- Fluffy under the bed ----------
export function dogAction(scene) {
  if (scene.areaId !== 'vaerelse' || !flag('d11_hi') || have(2)) return null;
  return { label: `${D()}, kig under sengen! 👃`, run: () => new Promise((res) => {
    ui.busy = true;
    scene.dogGoTo([[2, 4], [2, 3]], () => {
      const d = scene.dog; d.setFrame(3); // looking left, at the bed
      sfx('sniff');
      scene.tweens.add({ targets: d, x: d.x - 7, alpha: 0.5, duration: 500, yoyo: true, hold: 900, onComplete: async () => {
        sfx('wuf'); scene.dogParked = false; scene.trail = [];
        for (let i = 0; i < 6; i++) { // a puff of dust
          const p = scene.add.rectangle(d.x - 6 + Math.random() * 6, d.y + Math.random() * 4, 2, 2, 0xb8b2a2).setDepth(30);
          scene.tweens.add({ targets: p, x: p.x - 6 + Math.random() * 12, y: p.y - 6 - Math.random() * 6, alpha: 0, duration: 700, onComplete: () => p.destroy() });
        }
        ui.busy = false;
        await ui.say(null, `${D()} kravler ind under sengen. Der lyder en masse støvet rumsteren. Så kommer ${D()} baglæns ud med en gammel skoæske i munden, dækket af nullermænd.`);
        await found(2, 'I skoæsken ligger en brændt cd fra 2005, tre armbånd af perler … og et sammenfoldet papir med Lottes skrift: <b>"STYKKE 2 · HVIS DU HAR FUNDET DET HER, MOR, SÅ ER DU MEGET STØVET NU."</b>');
        res();
      } });
    });
  }) };
}

// a piece of the key is found: show it
async function found(n, html) {
  setFlag(`d11_k${n}`); sfx('clue');
  await ui.message(`Et stykke af nøglen · ${pieces()}/5`, `<p>${html}</p><div class="d11-found">${pieceSVG(n)}<b>${pieceName(n)}</b></div>`, 'Gem det');
  if (pieces() === 5) ui.toast('Hele nøglen! Tag dagbogen frem fra tavlen [T], og brug den ved skrivebordet.', 6000);
  else if (pieces() === 1 && !flag('d11_p1')) ui.toast('Tag dagbogen frem fra tavlen [T], og brug den ved Lottes skrivebord. Du kan begynde, før du har alle stykker.', 6500);
}

// ---------- talking and looking ----------
export async function interact(id, ctx) {
  if (!HOUSE.includes(ctx.area)) return d8.interact(id, ctx);
  const { scene } = ctx;
  switch (id) {
    case 'susanne': return susanne(ctx);
    case 'd11_poster': return poster();
    case 'd11_horse': await ui.say(null, 'En plakat med en brun hest på en mark. Over hovedet har nogen skrevet med lyserød glimmerpen: <b>"BELLA ♥♥♥"</b>.'); return true;
    case 'd11_cork': await corkBoard(); return true;
    case 'd11_window': await ui.say(null, 'Udsigt over Næstveds skæve tage. Det sner. Nede på torvet sælger Egon juletræer til ingen.'); return true;
    case 'd11_bed':
      if (!have(2) && flag('d11_hi')) await ui.say(null, `Lottes seng med hestedyne. Helt inde under sengen, ved væggen, står der noget. Du kan ikke nå det. Men ${D()} er lavere end dig.`);
      else await ui.say(null, 'Lottes seng. Hestedynen er strøget. Susanne har redt den hver uge i tyve år.');
      return true;
    case 'd11_night': await ui.say(null, 'En gammel Nokia på natbordet. Batteriet er dødt. På coveret står der med tusch: "LOTTE – RØR IKKE!"'); return true;
    case 'd11_wardrobe': await ui.say(null, state.solved[9] ? 'Ridebukser, en fleecetrøje fra Sandby Rideklub og en tom krog med et lille skilt: "HJELM". Du ved, hvor hjelmen er. Den lå under laden.' : 'Ridebukser, en fleecetrøje fra Sandby Rideklub og en tom krog med et lille skilt: "HJELM".'); return true;
    case 'd11_cds': return cds();
    case 'd11_lamp': await ui.say(null, 'Lavalampen bobler stadig. Ved siden af den: en bøtte glimmerpenne og en dåse læbepomade, der dufter af jordbær og 2006.'); return true;
    case 'd11_drawer': return drawer();
    case 'd11_desk':
      if (pages() === 3 && !solved()) await ui.say(null, 'Dagbogen er knækket. Gå ned og fortæl Susanne det.');
      else if (!solved()) { await ui.say(null, 'Lottes skrivebord. Den gamle computer er slukket, men på skærmen sidder en post-it: "MSN: lotte_bella_xx". Her kan du sidde og læse.'); ui.toast('Tag dagbogen frem fra tavlen [T], og brug den her', 5000); }
      else await ui.say(null, 'Lottes skrivebord. Du har lagt dagbogen tilbage, hvor den hører hjemme. Næsten.');
      return true;
    case 'd11_plant': await ui.say(null, 'En plastikplante med en lille sløjfe. "Til Lotte. God bedring. 7.B." Hun havde vist skoldkopper engang.'); return true;
  }
  return false;
}

// ---------- Lotte's cork board (a close-up you can click around in) ----------
// Everything on it is from summer 2006 and fits the story: the rosette and photo point at BELLA (the drawer),
// the calendar shows why she was out by the barn on Sat 8 July (a late ride) and that nothing was planned after the 15th,
// the flyer is the beach party she never came home from.
const PIN = (c, x, y) => `<i class="pin" style="background:${c};left:${x}%;top:${y}%"></i>`;
const px = (w, h, rects) => `<svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${rects.map(([x, y, ww, hh, c]) => `<rect x="${x}" y="${y}" width="${ww}" height="${hh}" fill="${c}"/>`).join('')}</svg>`;
const PHOTO_BEACH = px(40, 30, [[0, 0, 40, 12, '#8ec5e8'], [0, 12, 40, 6, '#3f7fb8'], [0, 18, 40, 12, '#e8d29a'], [31, 2, 5, 5, '#ffe28a'],
  // Lotte (17): long brown hair, red top
  [11, 8, 6, 3, '#6b4325'], [11, 11, 6, 4, '#f0c6a0'], [10, 11, 1, 6, '#6b4325'], [17, 11, 1, 6, '#6b4325'], [12, 12, 1, 1, '#22252b'], [15, 12, 1, 1, '#22252b'], [13, 14, 2, 1, '#c75a5a'], [11, 15, 6, 7, '#d03a2a'], [11, 22, 2, 6, '#2b4a8a'], [15, 22, 2, 6, '#2b4a8a'], [17, 16, 2, 2, '#f0c6a0'],
  // Maja (little): braids, yellow dress, an ice cream on her face
  [21, 15, 5, 2, '#a8763e'], [21, 17, 5, 3, '#f0c6a0'], [20, 17, 1, 4, '#a8763e'], [26, 17, 1, 4, '#a8763e'], [22, 18, 1, 1, '#22252b'], [24, 18, 1, 1, '#22252b'], [23, 19, 2, 1, '#ff8fc8'], [21, 20, 5, 5, '#f2d24a'], [21, 25, 2, 3, '#f0c6a0'], [24, 25, 2, 3, '#f0c6a0'],
  [19, 16, 2, 2, '#ffd0e0'], [19, 18, 1, 3, '#d8a050'], [27, 19, 2, 2, '#c08a5a']]);
const PHOTO_BELLA = px(40, 30, [[0, 0, 40, 14, '#a9d4f0'], [0, 14, 40, 16, '#7ab05a'], [0, 13, 40, 1, '#5a8a4a'], [3, 4, 8, 3, '#ffffff'],
  [8, 14, 20, 7, '#7a4a2a'], [26, 8, 5, 8, '#7a4a2a'], [29, 6, 5, 4, '#7a4a2a'], [32, 8, 2, 1, '#22252b'], [27, 6, 2, 4, '#3a2418'], [6, 14, 2, 8, '#3a2418'],
  [9, 21, 2, 7, '#5a3a22'], [13, 21, 2, 7, '#5a3a22'], [21, 21, 2, 7, '#5a3a22'], [25, 21, 2, 7, '#5a3a22'], [9, 27, 2, 1, '#22252b'], [25, 27, 2, 1, '#22252b'],
  // Lotte in the saddle, with her red helmet
  [15, 3, 5, 3, '#d03a2a'], [15, 6, 5, 3, '#f0c6a0'], [14, 6, 1, 5, '#6b4325'], [15, 9, 5, 5, '#f1ead2'], [16, 14, 3, 4, '#2b4a8a'], [20, 10, 4, 1, '#f0c6a0']]);
const ROSETTE = '<svg viewBox="0 0 60 90"><path d="M22 40L12 88L24 78L30 88L32 44Z" fill="#2b4a8a"/><path d="M38 40L48 88L36 78L30 88L28 44Z" fill="#3f6bd8"/>' +
  [...Array(16)].map((_, i) => `<ellipse cx="30" cy="12" rx="6" ry="12" fill="${i % 2 ? '#2b4a8a' : '#3f6bd8'}" transform="rotate(${i * 22.5} 30 30)"/>`).join('') +
  '<circle cx="30" cy="30" r="15" fill="#f2c76b" stroke="#c9a22a" stroke-width="2"/><text x="30" y="36" text-anchor="middle" font-size="17" font-family="Georgia,serif" fill="#2b4a8a" font-weight="bold">1.</text></svg>';
const JULY = (() => { // July 2006: the 1st was a Saturday. Danish weeks start on Monday.
  const notes = { 1: 'sommer-<br>ferie!!', 8: 'ride sent<br>m. Bella', 9: '', 12: 'Maja<br>sover her', 15: '<b>STRAND-<br>FEST ♥</b>' };
  let h = '<div class="lcal-h">JULI 2006</div><div class="lcal-g">' + ['ma', 'ti', 'on', 'to', 'fr', 'lø', 'sø'].map((d) => `<b>${d}</b>`).join('');
  for (let i = 0; i < 5; i++) h += '<span></span>';
  for (let d = 1; d <= 31; d++) h += `<span class="${d <= 15 ? 'past' : ''} ${notes[d] ? 'n' : ''}"><em>${d}</em>${notes[d] || ''}</span>`;
  return h + '</div>';
})();
const CORK = [
  { id: 'rosette', x: 3, y: 6, w: 11, r: -6, pin: '#d03a2a', html: ROSETTE, title: 'Rosetten',
    text: '"1. PLADS · Lotte &amp; Bella · Sandby Rideklub · Sommerstævne 2005". Båndet er falmet af solen.', zille: 'Lotte og Bella. Det navn står alle vegne herinde.' },
  { id: 'beach', x: 16, y: 5, w: 19, r: 3, pin: '#ffd84a', html: `<div class="polaroid">${PHOTO_BEACH}<span>Mig + Maja ♥ Sandby Strand 03</span></div>`, title: 'Foto: Lotte og Maja',
    text: 'Lotte, 14 år, og en lille pige med fletninger og is i hele hovedet. Maja. Hun griner, så man kan se, at hun mangler en fortand.', zille: 'Maja var syv. Hun har ledt efter Lotte, siden hun var syv.' },
  { id: 'flyer', x: 38, y: 4, w: 21, r: -2, pin: '#3f8a4a', html: '<div class="flyer"><small>SANDBY BEACHCLUB PRÆSENTERER</small><big>STRAND<br>FEST</big><div>LØRDAG 15. JULI · KL. 21–??</div><div>DJ · BÅL · PØLSER</div><em>SKAL MED!!! 🌙</em></div>', title: 'Flyeret',
    text: 'Strandfest på Sandby Strand, lørdag den 15. juli 2006. Lotte har skrevet "SKAL MED!!!" med glimmerpen.', zille: 'Festen, hun aldrig kom hjem fra. Hun har glædet sig.' },
  { id: 'cal', x: 62, y: 3, w: 34, r: 1.5, pin: '#3f6bd8', html: `<div class="lcal">${JULY}</div>`, title: 'Kalenderen for juli 2006',
    text: 'Lottes kalender. Hun har krydset dagene af op til den 15. Lørdag den 8.: "ride sent m. Bella". Efter den 15. står der ingenting.', zille: 'Ride sent den 8. juli. Det var derfor, hun var ude ved laden om natten. Hun red hjem forbi den.', flag: 'd11_cal' },
  { id: 'bella', x: 4, y: 52, w: 18, r: 4, pin: '#ff8fc8', html: `<div class="polaroid">${PHOTO_BELLA}<span>Bella + mig 🏆</span></div>`, title: 'Foto: Lotte på Bella',
    text: 'Lotte på en brun hest på marken ved Sandby. Hun har en rød ridehjelm på.', zille: state.solved[9] ? 'Den røde hjelm. Den lå under laden i tyve år.' : 'En rød ridehjelm. Den samme farve som …' },
  { id: 'ticket', x: 24, y: 64, w: 22, r: -5, pin: '#d03a2a', html: '<div class="ticket"><div><small>NÆSTVED HALLEN · 3/6-2006</small><b>BLÅ TIME</b><small>DANMARKSTURNÉ · STÅPLADS</small></div><span>Nº<br>0418</span></div>', title: 'Koncertbilletten',
    text: 'Blå Time i Næstved Hallen, 3. juni 2006. Revet over i hjørnet. Hun var der.', zille: 'Det samme band, som Sofie så i Royal Arena. Tyve år senere.' },
  { id: 'list', x: 48, y: 56, w: 22, r: -1, pin: '#ffd84a', html: '<div class="list"><b>INDEN JEG FYLDER 18:</b><ol><li><s>Se Blå Time live</s> ✓</li><li><s>Lære Maja at svømme</s> ✓</li><li>Ride Bella på stranden</li><li>Kørekort!!</li><li>Kysse nogen på stranden 🙈</li></ol></div>', title: 'Listen',
    text: '"Inden jeg fylder 18". To ting er streget ud. Resten nåede hun aldrig.', zille: 'Hun fylder 38 i år. Hvis hun lever.' },
  { id: 'mom', x: 72, y: 70, w: 15, r: 6, pin: '#3f8a4a', html: '<div class="note">Lotte!<br>Husk at tømme opvaskeren 😠<br>…og at du er verdens bedste.<br><i>Kys, mor</i></div>', title: 'En seddel fra mor',
    text: 'En gul seddel med Susannes skrift. Lotte har tegnet et hjerte rundt om "verdens bedste".', zille: 'Den har hængt der i tyve år. Susanne har aldrig taget den ned.' },
  { id: 'msn', x: 89, y: 70, w: 10, r: -8, pin: '#d03a2a', html: '<div class="sticky">MSN:<br>lotte_<br>bella_xx</div>', title: 'En post-it', text: 'Lottes MSN-navn. Ingen har været logget ind siden den 15. juli 2006.', zille: '' },
];
async function corkBoard() {
  const m = ui.modal(`<div class="d11-head"><h2>Lottes opslagstavle</h2><button class="btn ghost small close">Luk [Esc]</button></div>
    <div class="cork">${CORK.map((c) => `<div class="ci" data-id="${c.id}" style="left:${c.x}%;top:${c.y}%;width:${c.w}%;transform:rotate(${c.r}deg)">${c.html}${PIN(c.pin, 46, -2)}</div>`).join('')}</div>
    <div class="cork-cap"><b>Klik på tingene på tavlen.</b> Lotte hængte alt op, der betød noget i sommeren 2006.</div>`, 'd11-corkm');
  const b = m.box, cap = b.querySelector('.cork-cap'), seen = new Set();
  b.querySelectorAll('.ci').forEach((el) => {
    el.onclick = () => {
      const c = CORK.find((x) => x.id === el.dataset.id); seen.add(c.id); sfx('click');
      b.querySelectorAll('.ci').forEach((e) => e.classList.toggle('on', e === el));
      if (c.flag) setFlag(c.flag);
      cap.innerHTML = `<b>${c.title}</b> · ${c.text}${c.zille ? `<div class="z">${N()}: "${c.zille}"</div>` : ''}<span class="cnt">${seen.size}/${CORK.length}</span>`;
    };
  });
  await new Promise((res) => {
    const end = () => { window.removeEventListener('keydown', key, true); m.close(); res(); };
    const key = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); end(); } };
    window.addEventListener('keydown', key, true);
    b.querySelector('.close').onclick = end;
  });
}

async function poster() {
  if (have(1)) { await ui.say(null, 'Blå Time · Danmarksturné 2006. Asta ser meget ung ud. Det nederste hjørne hænger løst nu.'); return true; }
  const c = await ui.choose(null, 'En plakat: <b>BLÅ TIME · DANMARKSTURNÉ 2006</b>. Sangeren Asta med blåt hår. Det nederste hjørne står lidt ud fra væggen.', ['Kig bag plakaten', 'Lad den hænge']);
  if (c !== 0) return true;
  bandImg?.setTexture('d11_bandloose');
  await found(1, 'Bag plakaten sidder et stykke papir fast med tyggegummi. Det er gammelt. Det er meget hårdt. Det er heldigvis tørt.');
  return true;
}

async function cds() {
  const opts = ['Blå Time · "Første Time" (2005)', 'Grand Prix-hits 2006', 'Lydbog: "Pas godt på din pony"', 'Brændt cd: "LOTTES MIX 06 ♥"', 'Lad dem stå'];
  const c = await ui.choose(null, 'Et cd-tårn med Lottes cd\'er. Hvilken vil du kigge i?', opts);
  if (c === 0) { setFlag('d11_cd1'); await ui.say(null, 'Coveret er signeret: "Til Lotte – bliv ved med at synge! Asta". Indeni: kun cd\'en.'); }
  else if (c === 1) { setFlag('d11_cd2'); await ui.say(null, 'Spor 4 er ridset helt op. Det har været spillet ret mange gange.'); }
  else if (c === 2) { setFlag('d11_cd3'); await ui.say(null, '"Kapitel 1: Din pony er din ven." Lotte har skrevet "DUH" i margenen.'); }
  else if (c === 3) {
    if (have(3)) await ui.say(null, 'Lottes mix. Spor 1: "Til mor (når hun er sur)". Spor 2: "Til Maja (når hun ikke kan sove)".');
    else await found(3, 'Coveret er hjemmelavet, med klistermærker og glimmer. Inde bag skiven, foldet helt lille sammen: endnu et stykke papir.');
  }
  return true;
}

async function drawer() {
  if (have(4)) { await ui.say(null, 'Skuffen står åben. Der ligger kun et par gamle viskelædere og en hestetegning.'); return true; }
  const ok = await letterLock('BELLA', 'Skuffen · bogstavlås', 'En lille hængelås med fem hjul med bogstaver. På låget har Lotte skrevet: <b>"KODEN ER DET, JEG ELSKER MEST."</b>', [
    'Den rokker sig ikke. Hvad elskede Lotte mest i 2006?',
    'Ikke det. Kig dig omkring på værelset: plakaterne, opslagstavlen …',
    'Fem bogstaver. Det står med lyserød glimmerpen på plakaten over hesten.',
  ]);
  if (!ok) return true;
  await found(4, 'Låsen springer op. I skuffen ligger en hestetegning, tre viskelædere, der dufter af tyggegummi … og et stykke papir: <b>"STYKKE 4. Du gættede den, mor. Selvfølgelig gjorde du."</b>');
  return true;
}

async function susanne(ctx) {
  const say = (t) => ui.say(SUS, t, 'susanne');
  if (solved()) return say('Find den mand, der gjorde det. Og find Maja. Hun er det eneste, jeg har tilbage af Lotte.');
  if (!flag('d11_hi')) {
    await ui.talk([
      [SUS, 'Du må være fra Rigspolitiet. Krogh ringede. Kom indenfor, det er koldt.', 'susanne'],
      [null, 'Susanne Kjær. Lottes mor. Og Majas moster. Hun har dækket op med to kaffekopper.'],
      [SUS, 'Maja sad lige der for to uger siden og spurgte til Lotte. Hun var den eneste, der blev ved med at spørge. Nu er hun også væk.', 'susanne'],
      [SUS, 'Torben er ikke hjemme. Han er aldrig hjemme, når nogen spørger til Lotte.', 'susanne'],
      [N(), 'Torben gav Maja Lottes dagbog. Den er skrevet i kode. Ingen hos os kan læse den.'],
      [SUS, 'Lottes hemmelige kode … Hun opfandt den som tolvårig, så jeg ikke kunne læse hendes dagbog.', 'susanne'],
      [SUS, 'Nøglen klippede hun i fem stykker og gemte dem på sit værelse. "Så finder du dem aldrig alle sammen, mor." Det gjorde jeg heller ikke.', 'susanne'],
      [SUS, 'Værelset er ovenpå. Jeg har ikke rørt noget i tyve år. Gå bare op.', 'susanne'],
    ]);
    setFlag('d11_hi');
    ui.toast('Lottes værelse: trappen oppe til højre. Find de fem stykker af nøglen.', 5500);
    return true;
  }
  if (pages() === 3) return finale(ctx);
  if (!have(5)) {
    await say(flag('d11_ask') ? 'Må jeg se dagbogen? Bare kort. Jeg har ikke set hendes skrift i tyve år.' : 'Har du dagbogen med? Må jeg se den? Bare kort.');
    setFlag('d11_ask');
    ui.toast('Tag dagbogen frem fra tavlen [T], og vis den til Susanne', 5000);
    return true;
  }
  const tips = [
    !have(4) && 'Hun skiftede altid sine koder til noget med heste. Det drev mig til vanvid.',
    !have(2) && 'Hun gemte alting under sengen. Jeg turde aldrig kigge. Støvet, du ved.',
    !have(1) && 'Hun stirrede på den plakat hver aften. Blå Time. Hun ville være sangerinde.',
    !have(3) && 'Hun brændte cd\'er til alle. "Mix" kaldte hun dem. Hendes egen står stadig oppe.',
  ].filter(Boolean);
  await say(tips.length ? tips[0] : 'Tag dig god tid. Jeg sætter mere kaffe over.');
  return true;
}

// ---------- using finds ----------
export async function useEvidence(key, target, ctx) {
  if (!HOUSE.includes(ctx.area)) return d8.useEvidence(key, target, ctx);
  if (target === 'susanne') {
    if (key !== 'diary') { await ui.say(SUS, 'Det ved jeg ikke noget om. Jeg ved kun noget om Lotte.', 'susanne'); return true; }
    if (!flag('d11_hi')) { await susanne(ctx); return true; }
    if (have(5)) { await ui.say(SUS, 'Hendes skrift. Selv når den er i kode, kan jeg se, at det er hendes.', 'susanne'); return true; }
    ui.hold(null);
    await ui.talk([
      [null, 'Susanne tager dagbogen med begge hænder. Hun stryger over forsiden: "PRIVAT!!!"'],
      [SUS, 'De små tegn … Vent.', 'susanne'],
      [null, 'Hun går hen til kommoden og finder et gammelt postkort frem fra en skuffe. Et billede af en hest. "Hilsner fra lejrskole 2003".'],
      [SUS, 'Hun skrev hjem i kode. Jeg kunne jo ikke læse det. Så hun tegnede de tre sidste bogstaver til mig i hjørnet. Æ, Ø og Å. "Resten må du selv finde, mor."', 'susanne'],
    ]);
    await found(5, 'I hjørnet af postkortet har Lotte tegnet tre små cirkler med et bogstav under hver. <b>Det er hendes egne tegn for Æ, Ø og Å.</b>');
    return true;
  }
  if (target === 'd11_desk' && key === 'diary') { await read(ctx); return true; }
  if (key === 'diary') { await ui.say(null, 'Du skal sidde ordentligt for at læse den. Lottes skrivebord står ved vinduet.'); return true; }
  return false;
}

// ---------- reading the diary at the desk ----------
async function read(ctx) {
  if (solved()) { await ui.say(null, 'Du bladrer i dagbogen. Du kan læse hvert ord nu. Det gør det ikke lettere.'); return; }
  if (!pieces()) { await ui.say(null, 'Du stirrer på tegnene. Firkanter, vinkler, prikker. Uden nøglen er det umuligt. Den må være her på værelset et sted.'); return; }
  for (;;) {
    const p = pages(); if (p >= 3) break;
    const need = piecesFor(p).filter((n) => !have(n));
    const r = await openDiary(p, have);
    if (r !== 'solved') {
      if (need.length) ui.toast(`Der mangler stadig ${need.length === 1 ? 'et stykke' : `${need.length} stykker`} af nøglen til den her side`, 4500);
      return;
    }
    setFlag(`d11_p${p + 1}`);
    await AFTER[p]();
    if (p < 2) {
      const c = await ui.choose(null, 'Vil du læse videre?', ['Næste side', 'Læg bogen fra dig']);
      if (c !== 0) return;
    }
  }
  ui.hold(null);
  ui.toast('Gå ned til Susanne, og fortæl hende, hvad Lotte skrev', 5500);
}
const AFTER = [
  () => ui.talk([
    [null, 'Lottes skrift, endelig læselig. En pige, der er glad for sin sommerferie.'],
    [N(), state.solved[9] ? 'Bella. Der stod BELLA på en bås i laden i Sandby. Det var dér, hun red. Hver dag.' : 'Bella. Hun red hver dag. Et sted i nærheden af Sandby.'],
  ]),
  () => ui.talk([
    [null, 'Du læser siden to gange. Så en tredje gang.'],
    [N(), 'Den 8. juli. En uge før hun forsvandt. En mand i uniform, der graver en taske ned ved laden. Om natten.'],
    ...(flag('d11_cal') ? [[N(), 'Kalenderen på opslagstavlen: "ride sent m. Bella". Hun red hjem forbi laden og så det.']] : []),
    [N(), state.solved[9] ? 'Pengebåndet lå under laden. Det var pengene, han gravede ned.' : 'Hvad var der i tasken?'],
  ]),
  () => ui.talk([
    [null, 'Det er den sidste side. Resten af dagbogen er tom.'],
    [N(), 'Hun cyklede derhen efter festen for at se efter. Og så kom hun aldrig hjem.'],
    [null, `${D()} lægger hovedet på dit knæ.`],
  ]),
];

async function finale({ startLevel }) {
  await ui.talk([
    [N(), 'Lotte så en mand i uniform grave en taske ned ved laden i Sandby. Om natten den 8. juli 2006.'],
    [null, 'Susanne siger ingenting i lang tid. Kaffen er blevet kold.'],
    [SUS, 'Den 8. juli. Det var en lørdag.', 'susanne'],
    [SUS, 'Torben var i Hjemmeværnet dengang. Han havde uniform på hver eneste lørdag hele den sommer.', 'susanne'],
    [SUS, 'Han kom sent hjem den nat. Det har jeg aldrig tænkt over. Ikke før nu.', 'susanne'],
    [null, 'Den grønne jakke på knagerækken. Hjemmeværnets mærke på ærmet.'],
    [N(), 'Torben havde en uniform. Men det havde politiet også. Og ordren om ikke at lede ved laden kom fra politiet.'],
    [SUS, 'Find ud af, hvem det var. For Lottes skyld. Og for Majas.', 'susanne'],
    [null, 'Du tænker på Majas kodede seddel fra kælderen på Lærkevej. Kan Lottes nøgle læse den?'],
    [N(), 'Nej. Majas seddel er tal, ikke tegn. Hun har lavet sin egen kode. Den må vente.'],
  ]);
  setFlag('d11_end');
  await startLevel();
  return true;
}

export async function level() { return true; }

export const CLUE = {
  day: 11,
  title: 'Dagbogen',
  text: 'Lottes dagbog, 8/7-2006 (en lørdag): Om natten så hun en mand i uniform grave et hul ved laden i Sandby og lægge en taske ned i det. 14/7: Hun var bange for ham og ville cykle forbi laden efter strandfesten for at se, hvad der var i tasken. Torben var i Hjemmeværnet og gik i uniform hver lørdag den sommer. Men politiet bar også uniform.',
};

export async function afterSolve() {
  await ui.talk([
    [null, '📱 Du ringer til Krogh.'],
    [BOSS, 'En mand i uniform. Ved laden. En uge før.', 'birgitte'],
    [BOSS, 'Torben har en uniform, ingen alibi og et meget dårligt temperament, når man spørger til Lotte. Jeg henter ham ind i morgen. Du tager forhøret.', 'birgitte'],
    [BOSS, `Og ${N()}? Hils Susanne. Sig, at vi ikke giver op denne gang.`, 'birgitte'],
  ]);
}
export async function afterBag() {
  await ui.talk([
    [null, 'Susanne følger dig til døren. Hun giver dig et knus, der varer lidt for længe. Det er okay.'],
    [SUS, 'Kom igen. Med eller uden kode.', 'susanne'],
  ]);
}

// the recap when she comes back later
export function recapHtml() {
  return '<p>Lottes tegn: et gitter, et kryds og tre cirkler. Nøglen lå i fem stykker på hendes værelse.</p>';
}
