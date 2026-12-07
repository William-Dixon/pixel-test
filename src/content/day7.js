// DAY 7 · Lærkevej NV · "Kælderen" (Act II begins) – detective version (6 Dec)
// Maja's secret studio is a basement on the player's OWN street (Lærkevej 9; she lives at no. 10).
//   1. Jørn (caretaker) + Hassan on the street → open the rusty padlock with the "K" key from day 2 (d7_lock)
//   2. The basement is pitch dark: torch → fuse box in the recording room, rotate-the-wires puzzle (d7_power)
//      From then on the room is dim, and two work lamps on stands light up Maja's wall (dimLight).
//   3. The break-in: 3 close-ups (window, footprints, desk) → explain it to Hassan (d7_breakin)
//   4. Find 6 torn-down cards (d7_c0–5) → research wall: drag red string between 6 pairs (d7_p0–5, d7_wall).
//      Each string plays one of Maja's voice notes; the last one reveals a hidden tape.
//   5. Play the tape on the desk: turn two dials until the noise clears → the coded note (solved on day 16).
// Nothing here may point at Henrik: the wool only links the burglar to day 2's threat note.
import { ui } from '../ui.js';
import { state, flag, setFlag, currentDay } from '../state.js';
import { CARD_ART } from './day7cards.js';
import { sfx, voice, tapeNoise, music as playMusic } from '../audio.js';

const T = 16;
const N = () => state.name || 'kriminalassistent';
const D = () => state.dog?.name || 'Hunden';
const JOERN = 'Jørn (vicevært)';
const HASSAN = 'Betjent Hassan';
const solved = () => !!state.solved[7];
const litUp = () => solved() || flag('d7_power');

export const NPCS = {
  get outside() {
    const l = [{ id: 'joern', name: JOERN, x: 22, y: 5, dir: 'left' }];
    if (!litUp()) l.push({ id: 'betjent', name: HASSAN, x: 24, y: 6, dir: 'left' }); // he comes down when the light is on
    return l;
  },
  get inside() { return litUp() ? [{ id: 'betjent', name: HASSAN, x: 9, y: 6, dir: 'left' }] : []; },
};

// ✏️ The coded note. Day 16 decodes it with Maja's podcast episode titles: each pair is
// "episode number · letter number" → SØNDRE CAMPUS, then the room and shelf.
export const CODE = '14·1  3·5  27·2  9·1  33·4  21·3 &nbsp;/&nbsp; 6·1  40·2  18·6  2·3  45·1  11·4 &nbsp;/&nbsp; 22·0·11 &nbsp;/&nbsp; 7';

// The six pairs on the wall. Each pair shares one detail. say = Maja's voice note, hint = after a few wrong tries.
const PAIRS = [
  { a: ['Skolefoto', 'En pige med en rød cykelhjelm under armen. Bagpå: "L.K., 3.g, 2006".'],
    b: ['Vidneudsagn, 2006', '"Hun cyklede hjem fra festen ved ét-tiden. Jeg kunne se hendes røde hjelm i lygteskæret."'],
    say: 'Lotte tog altid hjelm på. Altid. Man spænder ikke sin hjelm, hvis man vil stikke af. Hun var på vej hjem.', hint: 'To af kortene nævner noget rødt, man har på hovedet.' },
  { a: ['Udklip, Sjællandske', '"Sommerfest på Sandby Strand lørdag d. 15. juli – musik til langt ud på natten."'],
    b: ['Kalenderside, juli 2006', 'Med en 11-årigs skrift: "15/7 – Lotte skal til fest 🙁 ingen babysitter i aften"'],
    say: 'Jeg var elleve. Jeg faldt i søvn i vindueskarmen, fordi hun havde lovet at fortælle mig om festen næste dag.', hint: 'To af kortene handler om den samme dato i juli.' },
  { a: ['Kort over Sandby', 'En tyk rød ring om en gammel lade nord for landevejen.'],
    b: ['Majas note', '"Hundepatruljen søgte langs vandet. Aldrig nord for vejen. HVORFOR?"'],
    say: 'De ledte, hvor det var nemt at lede. Ingen gik over vejen. Ikke én eneste.', hint: 'To af kortene nævner samme verdenshjørne.' },
  { a: ['Udklip, juli 2006', '"Eftersøgningen af 17-årige Lotte Kjær indstillet efter tre døgn."'],
    b: ['Arkivhenvisning', '"Næstved Politi, j.nr. 0718/2006. Hvem gav ordren til at stoppe? → Bestil sagen i arkivet!"'],
    say: 'Tre døgn. Vores nabo ledte længere efter sin kat. Svaret ligger i et arkiv i Næstved – hvis nogen gider hente det.', hint: 'To af kortene handler om, at nogen stoppede med at lede.' },
  { a: ['Torben Kjær, stedfar', 'Majas note: "Fredag 27/11. Han vil kun mødes, hvor ingen kan se os sammen. I mørke."'],
    b: ['P-billet', 'Sandby Strand, P-pladsen. Fredag 27/11 kl. 20:52–22:40.'],
    say: 'Alle siger, jeg skal holde mig fra Torben. Men han kom. Og han var mere bange, end jeg var.', hint: 'To af kortene har samme fredag i november.' },
  { a: ['Tomt etui', 'Et etui til et lydbånd: "INTERVIEW – L. (ORIGINAL)". Det er tomt.'],
    b: ['Majas note', '"Optagelsen ER beviset. Lav en sikkerhedskopi – og gem den IKKE her."'],
    say: 'Når først folk hører den optagelse, kan ingen lukke sagen igen. Derfor må der aldrig kun være én.', hint: 'To af kortene handler om en lydoptagelse.' },
];
const esc = (x) => x.replace(/"/g, '&quot;');
const card = (p, s) => PAIRS[p][s ? 'b' : 'a'];
// where each card hangs on the wall: [pair, side]
const LAYOUT = [[0, 0], [3, 1], [1, 0], [5, 1], [2, 1], [4, 0], [0, 1], [3, 0], [5, 0], [1, 1], [4, 1], [2, 0]];

// ✏️ The six torn-down cards: on the floor (xy) or inside an object (obj)
const LOST = [
  { p: 0, s: 1, xy: [9, 2], how: 'Et kort på gulvet, med et skoaftryk hen over.' },
  { p: 1, s: 1, obj: 'boxes', how: 'Du roder kassen "SANDBY 1" igennem. Nederst: en side revet ud af en børnekalender.' },
  { p: 2, s: 1, xy: [4, 6], how: 'En krøllet note ligger på betonen. Du glatter den ud.' },
  { p: 3, s: 1, obj: 'booth', how: 'En af skumpladerne sidder løst. Bag den har Maja gemt et kort.' },
  { p: 4, s: 1, obj: 'sofa', how: 'Du stikker hånden ned mellem hynderne. Tre mønter, en hårelastik – og en parkeringsbillet.' },
  { p: 5, s: 0, xy: [17, 3], how: 'Et lille plastiketui er sparket ind ved siden af skrivebordet.' },
];
const TRACES = ['d7_e_window', 'd7_e_prints', 'd7_e_desk'];
const traces = () => TRACES.filter(flag).length;
const found = () => LOST.filter((_, i) => flag('d7_c' + i)).length;
const strings = () => PAIRS.map((_, i) => i).filter((i) => flag('d7_p' + i));
const wallReady = () => flag('d7_breakin') && found() === LOST.length;

export const ALL_FLAGS = ['d7_joern', 'd7_lock', 'd7_power', 'd7_started', ...TRACES, 'd7_wool', 'd7_breakin', ...LOST.map((_, i) => 'd7_c' + i),
  ...PAIRS.map((_, i) => 'd7_p' + i), 'd7_wall', 'd7_code', 'd7_henrik', 'd7_william'];

// the line at the top of the screen: the next step
export function hudText() {
  if (solved() || currentDay() !== 7) return null;
  const step = !flag('d7_joern') ? 'Tal med viceværten Jørn ved kældertrappen'
    : !flag('d7_lock') ? ui.held?.key === 'coats' ? 'Gå hen til kælderdøren, og tryk E' : 'Lås kælderdøren op – har du noget på tavlen [T], der passer?'
      : !flag('d7_power') ? 'Find sikringsskabet i mørket'
        : flag('d7_wall') ? ui.held?.key === 'tape' ? 'Sæt båndet i båndoptageren i optagerummet' : 'Gå til båndoptageren i optagerummet, og tag båndet frem fra tavlen [T]'
          : wallReady() ? `Hæng Majas snore op på væggen (${strings().length}/6)`
            : [flag('d7_breakin') ? null : traces() < 3 ? `Indbruddet: ${traces()}/3 spor` : flag('d7_wool') ? ui.held?.key === 'night' ? 'Vis Hassan trusselsbrevet' : 'Vis Hassan et bevis med uld fra tavlen [T]' : 'Fortæl Hassan om indbruddet', found() < 6 ? `Nedrevne kort: ${found()}/6` : null].filter(Boolean).join(' · ');
  return `<span class="tag">Dag 7</span> · Kælderen &nbsp;<span class="hud-where">➜ ${step}</span>`;
}

// ---------- the padlocked door (Place.js asks before letting her through) ----------
export const gated = (door) => door.to === 'inside' && !solved() && !flag('d7_lock');
export async function gate() {
  if (!flag('d7_joern')) { await ui.say(null, 'En jerndør med en tung hængelås. Viceværten står lige dér – hør ham først.'); return false; }
  if (ui.held?.key === 'coats') { // she's holding the key "K"
    if (!await padlock()) return false;
    setFlag('d7_lock'); ui.hold(null);
    await ui.say(null, 'Døren knirker op. Det lugter af fugt, papir og kold kaffe. Du trykker på kontakten. Intet sker.');
    return true;
  }
  if (ui.held) { sfx('wrong'); await ui.say(null, 'Det får ikke låsen op. Du skal bruge en nøgle.'); }
  else await ui.say(null, 'En tung, rusten hængelås. Du mangler en nøgle. Måske har du allerede fundet den?');
  ui.toast('Åbn din tavle [T], og tag et bevis frem', 5500);
  return false;
}

// ---------- E on something while holding a find (taken out from the board) ----------
// The padlock is in gate() above.
export async function useEvidence(key, target, { area, startLevel }) {
  if (solved() || area !== 'inside' || !litUp()) return false;
  if (target === 'desk' && flag('d7_wall')) { // the tape recorder ← Maja's tape
    if (key === 'tape') await startLevel();
    else { sfx('wrong'); await ui.say(null, 'Det kan båndoptageren ikke afspille.'); }
    return true;
  }
  if (target === 'betjent' && flag('d7_wool') && !flag('d7_breakin')) { // Hassan's wool question ← the threat note
    if (key === 'night') await explainWool();
    else { sfx('wrong'); await ui.say(HASSAN, 'Hmm, der er ikke noget uld på den. Hvad var det, du kiggede på under luppen i Majas lejlighed?', 'betjent'); }
    return true;
  }
  return false;
}

// ---------- props ----------
let pics = {}, dark = null;
function tex(scene, key, draw) {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, T, T), g = t.getContext();
  draw((x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }); t.refresh();
}
// a picture on a tile that can be examined (it replaces whatever could be examined there)
function prop(scene, id, x, y, key, label) {
  scene.interactables = scene.interactables.filter((it) => it.npc || it.dog || it.x !== x * T + 8 || it.y !== y * T + 8);
  pics[id] = scene.add.image(x * T + 8, y * T + 8, key).setDepth(3);
  scene.addObject(id, x, y, label);
}
function unprop(scene, id) {
  scene.interactables = scene.interactables.filter((it) => it.id !== id);
  pics[id]?.destroy(); delete pics[id];
}

export function onEnter(area, scene) {
  pics = {}; dark = null;
  if (area !== 'inside') return;
  tex(scene, 'd7_fuse', (r) => { r(3, 2, 10, 12, '#4a4f58'); r(4, 3, 8, 10, '#8a8f98'); [5, 7, 9].forEach((x) => r(x, 5, 1, 4, '#22252b')); r(7, 10, 2, 2, '#f2d13a'); });
  tex(scene, 'd7_win', (r) => { r(1, 2, 14, 10, '#2a2d35'); r(2, 3, 12, 8, '#9cc3d6'); r(4, 3, 8, 8, '#0c1422'); r(3, 5, 3, 3, '#0c1422'); r(10, 4, 3, 5, '#0c1422'); r(6, 3, 1, 2, '#9cc3d6'); r(9, 9, 2, 2, '#9cc3d6'); r(12, 8, 1, 2, '#8b8f98'); });
  tex(scene, 'd7_glass', (r) => { [[3, 4], [7, 2], [10, 6], [5, 9], [12, 3], [9, 11]].forEach(([x, y], i) => { r(x, y, 2 + (i % 2), 1, '#cfe6f2'); r(x, y + 1, 1, 1, '#9cc3d6'); }); });
  tex(scene, 'd7_print', (r) => { [[3, 3], [9, 9]].forEach(([x, y]) => { r(x, y, 3, 3, '#33363e'); r(x + 4, y, 2, 3, '#33363e'); }); });
  tex(scene, 'd7_card', (r) => { r(4, 5, 9, 7, '#00000055'); r(3, 4, 9, 7, '#f1ead2'); r(4, 6, 6, 1, '#8a7a5a'); r(4, 8, 5, 1, '#8a7a5a'); r(7, 3, 2, 2, '#c0302a'); });
  tex(scene, 'd7_note', (r) => { r(4, 5, 8, 8, '#00000055'); r(3, 4, 8, 8, '#f7df68'); r(4, 6, 6, 1, '#22293f'); r(4, 8, 4, 1, '#22293f'); r(4, 10, 6, 1, '#c22a22'); });
  tex(scene, 'd7_case', (r) => { r(4, 5, 9, 7, '#00000055'); r(3, 4, 10, 7, '#20242c'); r(4, 5, 8, 2, '#f1ead2'); r(5, 8, 2, 2, '#6c717d'); r(9, 8, 2, 2, '#6c717d'); });
  prop(scene, 'd7_window', 2, 1, 'd7_win', 'Smadret vindue');
  scene.add.image(2 * T + 8, 2 * T + 6, 'd7_glass').setDepth(2);
  [[4, 3], [6, 3], [8, 3], [10, 4], [13, 4]].forEach(([x, y]) => prop(scene, 'd7_prints', x, y, 'd7_print', 'Fodspor'));
  prop(scene, 'd7_fuse', 17, 1, 'd7_fuse', 'Sikringsskab');
  if (!solved()) LOST.forEach((c, i) => { if (c.xy && !flag('d7_c' + i)) prop(scene, 'd7_c' + i, ...c.xy, c.p === 5 ? 'd7_case' : c.p === 2 ? 'd7_note' : 'd7_card', c.p === 5 ? 'Et etui' : c.p === 2 ? 'En gul seddel' : 'Et nedrevet kort'); });
  addLamps(scene);
  if (!litUp()) goDark(scene); else dimLight(scene);
}

// pitch dark: only the torch, which points the way she's looking (and a blinking light on the fuse box)
const DIR = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
function torchTex(scene) {
  if (!scene.textures.exists('d7_torch')) {
    const t = scene.textures.createCanvas('d7_torch', 96, 96), g = t.getContext(), gr = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 96, 96); t.refresh();
  }
}
function goDark(scene) {
  playMusic('suspense');
  torchTex(scene);
  const rt = scene.add.renderTexture(0, 0, scene.mapW * T, scene.mapH * T).setOrigin(0).setDepth(22);
  const beam = scene.make.image({ key: 'd7_torch', add: false });
  const led = scene.addGlow(17 * T + 8, T + 11, 0.4, 0.7, 0xf2d13a).setDepth(23);
  scene.tweens.add({ targets: led, alpha: 0.15, yoyo: true, repeat: -1, duration: 700 });
  let tx = null, ty = null;
  const tick = () => {
    const p = scene.player; if (!p) return;
    const [dx, dy] = DIR[p.dir] || [0, 1], wx = p.x + dx * 30, wy = p.y + dy * 30;
    tx = tx === null ? wx : tx + (wx - tx) * 0.15; ty = ty === null ? wy : ty + (wy - ty) * 0.15;
    rt.clear(); rt.fill(0x020308, 0.97);
    beam.setScale(0.95).setAlpha(1); rt.erase(beam, tx, ty);
    beam.setScale(0.5).setAlpha(0.75); rt.erase(beam, p.x, p.y);
  };
  scene.events.on('update', tick); tick();
  const stop = () => scene.events.off('update', tick);
  scene.events.once('shutdown', () => { stop(); dark = null; });
  dark = { rt, led, stop };
  scene.time.delayedCall(1200, () => { if (dark) ui.toast(`Bælgmørkt. Du tænder lommelygten. ${D()} holder sig helt tæt på dig.`, 4500); });
}
// ---------- the dim ceiling light + the two work lamps on Maja's wall ----------
// ✏️ how dark the room is when the power is on (0 = full light, 1 = black)
const DIM = 0.62;
const LAMPS = [[3, 3], [10, 3]]; // where the work lamps stand
function addLamps(scene) {
  tex(scene, 'd7_lamp', (r) => { // seen from behind: the head points at the wall
    r(3, 14, 11, 2, '#00000055'); r(7, 6, 2, 8, '#8a8f98');
    [[6, 11], [5, 12], [4, 13], [9, 11], [10, 12], [11, 13]].forEach(([x, y]) => r(x, y, 1, 2, '#6c717d'));
    r(3, 0, 10, 7, '#22252b'); r(4, 1, 8, 5, '#e0a52a'); r(5, 2, 6, 1, '#8a5f10'); r(5, 4, 6, 1, '#8a5f10');
  });
  for (const [x, y] of LAMPS) {
    scene.add.image(x * T + 8, y * T + 8, 'd7_lamp').setDepth(10 + (y * T + 10) / 1000); // you can stand behind it
    scene.layer.getTileAt(x, y)?.setCollision(true);
  }
}
// the light on the wall as one picture: two beams and a bright pool (white = lit)
function spotTex(scene) {
  if (scene.textures.exists('d7_spots')) return;
  const t = scene.textures.createCanvas('d7_spots', scene.mapW * T, scene.mapH * T), g = t.getContext();
  const L = 3 * T, R = 10 * T, top = T, foot = 2 * T + 5;
  LAMPS.forEach(([lx, ly], i) => {
    const x = lx * T + 8, y = ly * T + 1, gr = g.createLinearGradient(0, y, 0, top);
    gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,.3)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y);
    if (i) { g.lineTo(R, foot - 4); g.lineTo(R, top); g.lineTo(L + 24, top); } else { g.lineTo(R - 24, top); g.lineTo(L, top); g.lineTo(L, foot - 4); }
    g.closePath(); g.fill();
  });
  g.save(); g.beginPath(); g.rect(0, top, scene.mapW * T, scene.mapH * T); g.clip();
  g.translate((L + R) / 2, top + 9); g.scale(1, 0.4);
  const rad = (R - L) / 2 + 14, pool = g.createRadialGradient(0, 0, 0, 0, 0, rad);
  pool.addColorStop(0, 'rgba(255,255,255,1)'); pool.addColorStop(0.75, 'rgba(255,255,255,.9)'); pool.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = pool; g.fillRect(-rad, -rad, rad * 2, rad * 2); g.restore(); t.refresh();
}
// The tubes only give half their light (steady). The work lamps shine on the wall.
function dimLight(scene) {
  torchTex(scene); spotTex(scene);
  const rt = scene.add.renderTexture(0, 0, scene.mapW * T, scene.mapH * T).setOrigin(0).setDepth(22);
  const near = scene.make.image({ key: 'd7_torch', add: false }).setScale(0.55).setAlpha(0.6); // a little light around her
  const spots = scene.make.image({ key: 'd7_spots', add: false }).setOrigin(0);
  scene.add.image(0, 0, 'd7_spots').setOrigin(0).setDepth(23).setBlendMode('ADD').setTint(0xffc870).setAlpha(0.2);
  const tick = () => {
    rt.clear(); rt.fill(0x020308, DIM);
    rt.erase(spots, 0, 0);
    if (scene.player) rt.erase(near, scene.player.x, scene.player.y);
  };
  scene.events.on('update', tick); tick();
  scene.events.once('shutdown', () => { scene.events.off('update', tick); near.destroy(); spots.destroy(); });
}
async function lightsOn(scene) {
  if (dark) {
    const { rt, led, stop } = dark; dark = null;
    stop(); led.destroy(); sfx('power');
    // the tubes blink three times as they start …
    await new Promise((r) => scene.tweens.add({ targets: rt, alpha: 0.15, duration: 150, yoyo: true, hold: 100, repeat: 2, repeatDelay: 80, onComplete: r }));
    dimLight(scene); // the work lamps come on, and the tubes stay dim
    await new Promise((r) => scene.tweens.add({ targets: rt, alpha: 0, duration: 500, onComplete: () => { rt.destroy(); r(); } }));
  }
  playMusic('inside');
  if (!scene.npc('betjent')) { scene.addNpc('betjent', 6, 7, 'up', 'betjent', HASSAN); scene.npcGoTo('betjent', 9, 6); }
  await ui.talk([
    [null, 'Lysstofrørene blinker, men får kun halv kraft. Så springer to arbejdslamper til og rammer bagvæggen. Og dér ser du det.'],
    [null, 'En hel væg. Billeder, udklip, kort. Midt i det hele, med stor skrift: SANDBY 2006.'],
    [HASSAN, `(på vej ned ad trappen) Jeg så lyset. ${N()} … hvad ER det her?`, 'betjent'],
    [HASSAN, 'Vinduet ud mod gården er smadret. Nogen har været her før os. Find ud af, hvad de var ude efter.', 'betjent'],
    [HASSAN, 'Og væggen … de røde snore er revet ned. Halvdelen af kortene mangler. De må ligge her et sted.', 'betjent'],
  ]);
  setFlag('d7_started');
  ui.toast('Undersøg indbruddet (vindue, fodspor, skrivebord) og find de 6 nedrevne kort', 6000);
}

async function findCard(i, scene) {
  const c = LOST[i], [t, d] = card(c.p, c.s);
  setFlag('d7_c' + i); sfx('clue');
  if (c.xy) unprop(scene, 'd7_c' + i);
  await ui.message(`Kort ${found()} af 6`, `<p>${c.how}</p><div class="d7-one" role="img" aria-label="${esc(t + ': ' + d)}">${CARD_ART[c.p][c.s].svg}</div>`, found() === 6 ? 'Det var det sidste' : 'Tag det');
  if (wallReady()) ui.toast('Alle kort er fundet. Gå hen til Majas væg.', 4500);
}

// ---------- talking and examining ----------
export async function interact(id, api) {
  const { scene } = api;

  if (id === 'steps') {
    if (solved() || flag('d7_lock')) return false;
    if (await gate()) scene.go({ place: 'laerkevej', area: 'inside', at: 'door' });
    return true;
  }
  if (id === 'joern') {
    if (solved()) { await ui.say(JOERN, 'Jeg sætter en ny rude i i morgen. Og en ordentlig lås. Det skulle jeg have gjort for længe siden.', 'joern'); return true; }
    if (!flag('d7_joern')) {
      await ui.talk([
        [JOERN, `Nå da. Er det ikke hende fra nummer 10? Med ${D()}? Jeg anede ikke, at du var ved politiet.`, 'joern'],
        [JOERN, 'Det er Kælderrum K – det gamle kulrum. K for kul. Det stod tomt i årevis, indtil en ung kvinde lejede det i foråret.', 'joern'],
        [JOERN, 'Hun skrev sig som "M. Sander" og betalte kontant. Satte sin egen hængelås på. Hun sagde, hun lavede musik.', 'joern'],
        [null, 'Maja Sander Lund. I et halvt år har hun siddet tyve skridt fra din egen hoveddør. Du må have gået forbi hende hundrede gange.'],
        [JOERN, 'Og så lige én ting: Lørdag nat hørte jeg glas, der gik i stykker ude i gården. Jeg troede, det var rotter. Meget store rotter.', 'joern'],
      ]);
      setFlag('d7_joern');
      ui.toast('Gå hen til kælderdøren', 5000);
    } else await ui.say(JOERN, flag('d7_lock') ? 'Pas på hovedet dernede.' : 'Trappen ned er lige dér. Låsen er rusten, så du skal nok lirke lidt.', 'joern');
    return true;
  }
  if (id === 'policecar') {
    await ui.say(null, solved() ? 'Hassans patruljevogn. Han bliver her i nat.' : 'Hassans patruljevogn. Den holder næsten foran din egen dør. Naboerne kigger allerede ud bag gardinerne.');
    return true;
  }
  if (id === 'betjent') { await hassan(); return true; }
  if (api.area !== 'inside') return false;

  if (id === 'd7_fuse') {
    if (litUp()) { await ui.say(null, 'Sikringsskabet. Det summer, som om det er stolt af sig selv.'); return true; }
    if (await fuseBox()) { setFlag('d7_power'); await lightsOn(scene); }
    return true;
  }
  if (!litUp()) { // too dark for anything else
    await ui.say(null, {
      wall: 'Lyskeglen glider hen over papir. Ansigter. Overskrifter. Du er nødt til at have rigtigt lys.',
      code: 'En seddel med tal. Du kan ikke læse den ordentligt i det her lys.',
      booth: 'Skumplader på væggene. Her er så stille, at du kan høre dit eget hjerte.',
      d7_window: 'Et iskoldt pust. Vinduet er smadret. Du er nødt til at have lys for at undersøge det.',
    }[id] || 'For mørkt til at se noget ordentligt. Der må være et sikringsskab et sted.');
    return true;
  }
  if (solved()) {
    if (id === 'code') await ui.message('Den kodede seddel', `<p>Den eneste seddel, der ikke var revet ned:</p><p class="code-note">${CODE}</p><p style="color:var(--muted)">Hvad betyder den? Det må vente.</p>`);
    else if (id === 'wall') await ui.say(null, 'Majas væg. Alle seks snore hænger igen.');
    else if (id === 'd7_window') await ui.say(null, 'Ruden er smadret udefra. Teknikerne har taget uldfibrene med.');
    else if (id === 'd7_prints') await ui.say(null, 'Fodsporene: lige fra vinduet til skrivebordet, forbi væggen og ud igen.');
    else if (id === 'desk') await ui.say(null, 'Båndoptageren. Du hører det stadig: "… så stol ikke på –" Klik.');
    else return false;
    return true;
  }

  const li = id.startsWith('d7_c') ? +id.slice(4) : LOST.findIndex((c) => c.obj === id);
  if (li >= 0 && !flag('d7_c' + li)) { await findCard(li, scene); return true; }

  const look = { d7_window: 'window', d7_prints: 'prints', desk: 'desk' }[id];
  if (look && !flag('d7_e_' + look)) {
    if (await closeup(look)) { setFlag('d7_e_' + look); if (traces() === 3) ui.toast('Du har set nok. Fortæl Hassan, hvad der skete.', 4500); }
    return true;
  }
  if (id === 'd7_window') { await ui.say(null, 'Smadret udefra. Grå uldfibre på kanten af glasset.'); return true; }
  if (id === 'd7_prints') { await ui.say(null, 'Lige til skrivebordet, forbi væggen og ud igen. Ingen omveje.'); return true; }
  if (id === 'desk') {
    if (flag('d7_wall')) { await ui.say(null, 'Den gamle båndoptager. Klar til et bånd.'); ui.toast('Åbn din tavle [T], og tag båndet frem', 5500); return true; }
    await ui.say(null, 'Mikrofonen, en gammel båndoptager – og et rent rektangel i støvet, hvor noget har ligget.');
    return true;
  }
  if (id === 'code') { await ui.say(null, 'En seddel med tal, sat fast med fire nåle. Den eneste, tyven lod hænge. Måske fordi den ligner volapyk.'); return true; }
  if (id === 'wall') {
    if (flag('d7_wall')) { await ui.say(null, 'Alle seks snore hænger igen. Båndet, der faldt ud, hænger på din tavle. Båndoptageren står i optagerummet.'); return true; }
    if (!wallReady()) {
      const miss = [found() < 6 && `${6 - found()} kort mangler stadig`, !flag('d7_breakin') && 'du har ikke opklaret indbruddet endnu'].filter(Boolean).join(', og ');
      await ui.say(null, `Majas væg. Tomme nåle og løse ender af rød snor. Men ${miss}.`);
      return true;
    }
    if (await wall()) {
      setFlag('d7_wall'); sfx('clue');
      await ui.talk([
        [null, 'Da du strammer den sidste snor, vipper korkpladen en centimeter ud fra væggen. Noget falder ned bag den.'],
        [null, 'Et kassettebånd. På etiketten, med Majas skrift: "TIL DIG, DER FIK VÆGGEN TIL AT HÆNGE SAMMEN."'],
        [HASSAN, 'Det fandt tyven ikke. Der står en båndoptager inde på skrivebordet.', 'betjent'],
      ]);
    }
    return true;
  }
  return false;
}

async function hassan() {
  const say = (t) => ui.say(HASSAN, t, 'betjent');
  if (solved()) return say('Teknikerne kommer i morgen tidlig. Jeg bliver her i nat. Ingen andre skal herind.');
  if (!litUp()) return say(flag('d7_lock') ? 'Er der mørkt? Der må være et sikringsskab. Jeg holder øje heroppe.' : `${N()}! Så fik du arbejdet helt hen til hoveddøren. Jeg har ikke rørt låsen. Nøglen hænger vel på din tavle?`);
  if (flag('d7_wall')) return say('Båndet! Tag det frem fra din tavle. Optageren står inde på skrivebordet.');
  if (flag('d7_breakin')) return say(found() < 6 ? `Vi mangler stadig ${6 - found()} kort. Tjek gulvet, kasserne, sofaen – og skumpladerne derinde.` : 'Væggen. Hvis vi forstår den, forstår vi, hvad hun vidste.');
  if (traces() < 3) return say(`Hvad var tyven ude efter? Kig på vinduet, fodsporene og skrivebordet. (${traces()}/3)`);
  if (flag('d7_wool')) return askWool();
  // explain the break-in
  await say('Okay, du har set det hele. Tag mig igennem det.');
  const Q = [
    ['Hvordan kom tyven ind?', ['Med en nøgle, gennem døren', 'Gennem vinduet, slået ind udefra', 'Maja lukkede vedkommende ind'], 1,
      'Glasset ligger herinde. Så kom slaget udefra. Enig.', 'Men hvor lå glasskårene? Og hængelåsen var jo urørt.'],
    ['Hvad var tyven ude efter?', ['Det dyre udstyr', 'Penge – en tilfældig indbrudstyv', 'Én bestemt ting på skrivebordet'], 2,
      'Lige hen til bordet og ud igen. Tyven vidste præcis, hvad der lå der.', 'Og så lader man en mikrofon til 8.499 kroner stå? Det giver ingen mening.'],
  ];
  for (const [q, o, a, yes, no] of Q) {
    for (;;) { const c = await ui.choose(HASSAN, q, o, 'betjent'); if (c === a) { await say(yes); break; } sfx('wrong'); await say(no); }
  }
  setFlag('d7_wool');
  return askWool();
}
// the third question: she has to show him the threat note (day 2) from her own board
async function askWool() {
  await ui.say(HASSAN, 'Og så ulden på glasset. Jeg synes, vi har set noget lignende før. Har du et bevis, du kan vise mig?', 'betjent');
  if (ui.held?.key === 'night') return explainWool(); // already in her hand
  ui.toast('Åbn din tavle [T], og tag beviset frem', 5500);
}
async function explainWool() {
  const say = (t) => ui.say(HASSAN, t, 'betjent');
  sfx('clue'); ui.hold(null);
  await say('Trusselsbrevet fra Majas natbord! Uldhandsker. "Stop afsnit 48." Så er det måske den samme person.');
  await say('Truslen virkede ikke. Så tyven hentede selv det, Maja ville udgive – og rev snorene ned, så ingen kunne følge hendes tanker.');
  setFlag('d7_breakin');
  ui.toast(found() < 6 ? `Find de sidste kort (${found()}/6)` : 'Gå hen til Majas væg og hæng snorene op', 4500);
}

// ---------- small shared modal ----------
function game(title, sub, html, setup, cls = 'd2mini') {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>${title}</h2><div class="sub">${sub}</div>${html}<div class="cf-feedback d7-fb"></div><div class="row"><button class="btn ghost close">Luk</button></div>`, cls);
    const box = m.box, fb = box.querySelector('.d7-fb'), clean = [];
    box.addEventListener('keydown', (e) => e.stopPropagation());
    const end = (v) => { clean.forEach((f) => f()); m.close(); resolve(v); };
    box.querySelector('.close').onclick = () => end(false);
    const win = (text, btn = 'Fortsæt') => {
      fb.innerHTML = text;
      const row = box.querySelector('.row'); row.innerHTML = `<button class="btn">${btn}</button>`;
      row.firstChild.onclick = () => end(true); row.firstChild.focus(); row.scrollIntoView({ block: 'nearest' });
    };
    setup(box, { say: (t) => { fb.innerHTML = t; }, win, end, clean });
  });
}

// ---------- (1) the rusty padlock: wiggle the key back and forth ----------
function padlock() {
  return game('Hængelåsen', 'Nøglen "K" fra Majas jakke passer. Men låsen er rustet fast. <b>Lirk nøglen frem og tilbage</b>, til den giver slip.', `
    <svg class="d7-lock" viewBox="0 0 300 220"><rect width="300" height="220" fill="#23272f"/><path d="M0 70H300M0 150H300" stroke="#1a1d24" stroke-width="4"/>
      <path class="sh" d="M105 105V66a45 45 0 0 1 90 0v39" fill="none" stroke="#8a8f98" stroke-width="16"/>
      <rect x="85" y="98" width="130" height="104" rx="10" fill="#9a7434"/><rect x="85" y="98" width="130" height="14" rx="7" fill="#b98f48"/>
      <g fill="#7a4a24">${[[96, 120, 14], [196, 180, 16], [110, 186, 10], [190, 124, 9], [128, 112, 6], [176, 190, 8]].map(([x, y, r]) => `<circle class="rust" cx="${x}" cy="${y}" r="${r}" opacity=".85"/>`).join('')}</g>
      <circle cx="150" cy="150" r="22" fill="#4a3618"/><g class="key"><rect x="145" y="134" width="10" height="32" fill="#d9b45e"/><circle cx="150" cy="150" r="13" fill="#e9c976"/><text x="150" y="156" text-anchor="middle" font-family="VT323, monospace" font-size="19" fill="#4a3618">K</text></g></svg>
    <input class="d7-range" type="range" min="-100" max="100" value="0" aria-label="Drej nøglen">
    <div class="d7-lr"><span>↺ venstre</span><span>højre ↻</span></div>`, (box, { say, win }) => {
    const r = box.querySelector('input'), key = box.querySelector('.key'), rust = [...box.querySelectorAll('.rust')];
    let side = 0, n = 0;
    r.oninput = () => {
      const v = +r.value;
      key.setAttribute('transform', `rotate(${v * (0.1 + n * 0.08)} 150 150)`);
      if (Math.abs(v) < 75 || Math.sign(v) === side || n >= 6) return;
      side = Math.sign(v); rust[n].style.display = 'none'; n++; sfx('hangup');
      say(['Den rykker sig en millimeter.', 'Rusten drysser.', 'Lidt mere …', 'Nu kan du mærke, at den giver efter.', 'Næsten!', ''][n - 1]);
      if (n === 6) {
        r.disabled = true; key.setAttribute('transform', 'rotate(90 150 150)');
        box.querySelector('.sh').setAttribute('transform', 'translate(0 -18)'); sfx('unlock');
        win('<b>KLONK.</b> Hængelåsen springer op.', 'Gå ind');
      }
    };
    r.focus();
  });
}

// ---------- (2) the fuse box: turn the wires until every lamp has power ----------
function fuseBox() {
  const W = 5, H = 4, V = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]]; // dx, dy, my side, their side
  const g = Array(W * H).fill(0), start = W * 1 + 2, inn = new Set([start]), deg = (b) => [1, 2, 4, 8].filter((x) => b & x).length;
  while (inn.size < W * H) { // grow a random tree: every tile is on the circuit exactly once
    const all = [...inn], c = all[Math.floor(Math.random() * all.length)];
    if (deg(g[c]) >= 3) continue;
    const [dx, dy, a, b] = V[Math.floor(Math.random() * 4)], x = c % W + dx, y = Math.floor(c / W) + dy, t = y * W + x;
    if (x < 0 || y < 0 || x >= W || y >= H || inn.has(t)) continue;
    g[c] |= a; g[t] |= b; inn.add(t);
  }
  const rot = (b) => ((b << 1) | (b >> 3)) & 15;
  const leaf = g.map((b, i) => deg(b) === 1 && i !== start);
  const goal = [...g];
  g.forEach((_, i) => { let n = 1 + Math.floor(Math.random() * 3); while (n--) g[i] = rot(g[i]); });
  const live = () => {
    const on = new Set([start]), q = [start];
    while (q.length) { const c = q.pop(); for (const [dx, dy, a, b] of V) { const x = c % W + dx, y = Math.floor(c / W) + dy, t = y * W + x; if (x >= 0 && y >= 0 && x < W && y < H && (g[c] & a) && (g[t] & b) && !on.has(t)) { on.add(t); q.push(t); } } }
    return on;
  };
  return game('Sikringsskabet', 'Nogen har hevet i ledningerne. <b>Klik på felterne for at dreje dem</b>, til strømmen når ud til alle pærerne.', '<svg class="d7-wires" viewBox="0 0 300 240"></svg>', (box, { say, win }) => {
    const svg = box.querySelector('svg'); let over = false, clicks = 0;
    svg.__goal = goal; svg.__g = g; // used by automated tests
    const draw = () => {
      const on = live();
      svg.innerHTML = g.map((b, i) => {
        const x = (i % W) * 60, y = Math.floor(i / W) * 60, col = on.has(i) ? '#f2c76b' : '#59606e', cx = x + 30, cy = y + 30;
        const ends = [[1, 0, -30], [2, 30, 0], [4, 0, 30], [8, -30, 0]].filter(([k]) => b & k).map(([, dx, dy]) => `<line x1="${cx}" y1="${cy}" x2="${cx + dx}" y2="${cy + dy}" stroke="${col}" stroke-width="7" stroke-linecap="round"/>`).join('');
        const mid = i === start ? `<rect x="${cx - 14}" y="${cy - 14}" width="28" height="28" rx="4" fill="#c0453f" stroke="#f6f2e6" stroke-width="2"/><text x="${cx}" y="${cy + 8}" text-anchor="middle" font-size="22">⚡</text>`
          : leaf[i] ? `<circle cx="${cx}" cy="${cy}" r="12" fill="${on.has(i) ? '#ffe9a0' : '#2a303c'}" stroke="${col}" stroke-width="3"/>` : '';
        return `<g data-i="${i}"><rect x="${x + 1}" y="${y + 1}" width="58" height="58" fill="#181f2b" stroke="#2e3d57"/>${ends}${mid}</g>`;
      }).join('');
      return on.size;
    };
    draw();
    svg.onclick = (e) => {
      const t = e.target.closest('[data-i]'); if (!t || over) return;
      const i = +t.dataset.i; g[i] = rot(g[i]); clicks++; sfx('click');
      const n = draw(), lit = live(), L = leaf.map((l, k) => (l ? k : -1)).filter((k) => k >= 0);
      if (n === W * H) { over = true; sfx('power'); win('Alle pærer lyser. Nede i kælderen begynder noget at summe.', 'Slå strømmen til'); }
      else say(`${L.filter((k) => lit.has(k)).length} af ${L.length} pærer lyser.${clicks > 40 ? ' Tip: begynd i hjørnerne og langs kanten – en ledning må aldrig pege ud af skabet.' : ''}`);
    };
  });
}

// ---------- (3) the break-in: search a close-up with the torch ----------
const foot = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})" fill="#23262d"><ellipse rx="7" ry="11" cy="-8"/><rect x="-5" y="6" width="10" height="9" rx="4"/></g>`;
const VIEW = {
  window: {
    title: 'Vinduet mod gården', svg: `<rect width="400" height="240" fill="#6c717d"/><path d="M0 60H400M0 120H400M120 0V60M300 60V120M60 120V190" stroke="#5d626d" stroke-width="2"/><rect y="190" width="400" height="50" fill="#4b4f59"/>
      <rect x="100" y="24" width="200" height="128" fill="#2a2d35"/><rect x="110" y="34" width="180" height="108" fill="#9cc3d6"/><polygon points="130,50 165,40 200,52 240,38 268,62 258,92 275,118 232,132 200,122 168,136 140,118 150,92" fill="#0c1422"/>
      <path d="M130 50L112 36M268 62L288 40M140 118L114 140M275 118L288 138" stroke="#e8f4fa" stroke-width="1.5"/><path d="M256 88q9 -5 11 3t9 1M257 94q7 3 12 -1t7 5M260 84q6 -6 12 -2" stroke="#c9ccd4" stroke-width="3.2" fill="none"/>
      <g fill="#cfe6f2">${[[120, 206, 14], [150, 222, 10], [182, 204, 16], [215, 218, 12], [248, 208, 9], [165, 212, 8], [205, 230, 11]].map(([x, y, s]) => `<polygon points="${x},${y} ${x + s},${y + 4} ${x + s / 3},${y + s * 0.7}"/>`).join('')}</g><path d="M300 34l-34 0M300 34l0 30M300 34l-24 22M280 34q-2 8 20 16" stroke="#d6d9df" stroke-width=".7" fill="none"/>`,
    spots: [[125, 198, 145, 42, 'Glasskårene ligger <b>inde i kælderen</b>. Ruden er slået ind udefra.'], [246, 74, 40, 34, 'På den skarpe kant hænger <b>grå uldfibre</b>. Nogen har grebet fat med handsker på.']],
  },
  prints: {
    title: 'Fodsporene', svg: `<rect width="400" height="240" fill="#565b66"/><path d="M0 80H400M0 160H400M100 0V240M200 0V240M300 0V240" stroke="#4b4f59"/><rect width="400" height="34" fill="#b08453"/><rect y="30" width="400" height="5" fill="#5e3d24"/><text x="14" y="22" font-size="17" font-family="VT323, monospace" fill="#3a2a1e">MAJAS VÆG</text><text x="6" y="130" font-size="16" font-family="VT323, monospace" fill="#cfd4de">vindue</text><text x="330" y="222" font-size="16" font-family="VT323, monospace" fill="#cfd4de">skrivebord</text>
      ${[[60, 150], [105, 172], [150, 158], [195, 182], [240, 168], [285, 192], [330, 180]].map(([x, y]) => foot(x, y, 97)).join('')}${[[315, 130], [268, 92], [220, 62], [180, 74], [132, 88], [84, 106]].map(([x, y], i) => foot(x, y, i < 2 ? -50 : -100)).join('')}
      <path d="M196 34q6 24 18 10t14 20M186 34q-4 18 -12 22" stroke="#c0302a" stroke-width="2.5" fill="none"/>`,
    spots: [[40, 138, 310, 70, 'Sporene går <b>lige fra vinduet til skrivebordet</b>. Ingen omveje, ingen rodede skuffer. Tyven vidste, hvor det lå.'], [160, 28, 85, 60, 'På vej ud er tyven <b>standset foran væggen</b> og har revet de røde snore ned.']],
  },
  desk: {
    title: 'Skrivebordet', svg: `<rect width="400" height="240" fill="#4f3a29"/><rect y="200" width="400" height="40" fill="#3a2a1e"/><rect width="400" height="200" fill="#8d8476" opacity=".55"/>
      <rect x="176" y="96" width="78" height="50" fill="#4f3a29"/><g><rect x="40" y="20" width="92" height="64" rx="5" fill="#2c2f38"/><circle cx="66" cy="48" r="15" fill="#6c717d"/><circle cx="106" cy="48" r="15" fill="#6c717d"/><rect x="50" y="70" width="72" height="7" fill="#c9a25a"/></g>
      <g><rect x="322" y="50" width="26" height="54" rx="13" fill="#20242c"/><path d="M324 62h22M324 72h22M324 82h22" stroke="#7d838e"/><rect x="332" y="104" width="6" height="52" fill="#20242c"/><ellipse cx="335" cy="160" rx="26" ry="8" fill="#20242c"/><g transform="rotate(8 360 140)"><rect x="346" y="132" width="50" height="18" fill="#f6e07a"/><text x="371" y="146" text-anchor="middle" font-size="15" font-family="VT323, monospace" fill="#3a2a1e">8.499,-</text></g></g>
      <path d="M60 150q50 -60 90 0" stroke="#20242c" stroke-width="7" fill="none"/><rect x="50" y="144" width="22" height="34" rx="8" fill="#20242c"/><rect x="138" y="144" width="22" height="34" rx="8" fill="#20242c"/><circle cx="286" cy="176" r="16" fill="#f1ead2"/><circle cx="286" cy="176" r="12" fill="#3b2414"/>`,
    spots: [[168, 88, 94, 66, 'Et <b>rent rektangel i støvet</b>, på størrelse med et kassettebånd. Det er det eneste, der mangler.'], [312, 44, 86, 124, 'Mikrofonen står her stadig – <b>8.499 kr.</b> En almindelig tyv havde taget den.']],
  },
};
function closeup(which) {
  const v = VIEW[which];
  return game(v.title, 'Lys rundt med lygten. <b>Find og klik på 2 vigtige detaljer.</b>', `<svg class="d7-look" viewBox="0 0 400 240"><defs><radialGradient id="d7rg"><stop offset=".55" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient><mask id="d7mk"><rect width="400" height="240" fill="#fff"/><circle class="lamp" cx="200" cy="120" r="66" fill="url(#d7rg)"/></mask></defs>${v.svg}
    ${v.spots.map(([x, y, w, h], i) => `<rect class="spot" data-i="${i}" x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/>`).join('')}<rect width="400" height="240" fill="#04060b" opacity=".86" mask="url(#d7mk)" pointer-events="none"/></svg><div class="d7-notes"></div>`, (box, { say, win }) => {
    const svg = box.querySelector('svg'), lamp = box.querySelector('.lamp'), notes = box.querySelector('.d7-notes'), got = new Set();
    svg.onpointermove = (e) => { const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); lamp.setAttribute('cx', q.x); lamp.setAttribute('cy', q.y); };
    svg.onclick = (e) => {
      const i = e.target.dataset?.i;
      if (i === undefined) { if (got.size < 2) { sfx('wrong'); say('Ikke noget usædvanligt lige dér.'); } return; }
      if (got.has(i)) return;
      got.add(i); sfx('clue'); e.target.classList.add('got'); say('');
      notes.innerHTML += `<p>🔎 ${v.spots[i][4]}</p>`;
      if (got.size === 2) win('', 'Skriv det ned');
    };
  });
}

// ---------- (4) the research wall: drag red string between cards that belong together ----------
let playing = 0;
function playNote(el, text, small) { // Maja's voice, letter by letter
  const me = ++playing; let i = 0;
  const step = () => {
    if (me !== playing || !el.isConnected) return;
    i++; el.innerHTML = `▶ <b>${small}</b> "${text.slice(0, i)}${i >= text.length ? '"' : ''}`;
    if (i % 3 === 0 && /\S/.test(text[i - 1])) voice('maja');
    if (i < text.length) setTimeout(step, /[.,–]/.test(text[i - 1]) ? 150 : 22);
  };
  step();
}
function wall() {
  return game('Majas væg · Sandby 2006', '<b>Træk en rød snor</b> mellem to kort, der deler én detalje. 6 snore i alt. Klik på 🔍 for at se nærmere.', `
    <div class="rw"><div class="rw-cork d7-cork"><svg class="rw-lines"></svg>${LAYOUT.map(([p, s], i) => `<div class="rw-card d7-art" data-i="${i}" style="--r:${CARD_ART[p][s].r}deg" aria-label="${esc(card(p, s).join(': '))}"><div class="pin"></div>${CARD_ART[p][s].svg}<button class="d7-mag" tabindex="-1" title="Se nærmere">🔍</button></div>`).join('')}</div></div>
    <div class="d7-voice"></div>`, (box, { say, win, clean }) => {
    const cork = box.querySelector('.d7-cork'), svg = box.querySelector('.rw-lines'), vbox = box.querySelector('.d7-voice');
    const el = (i) => box.querySelector(`[data-i="${i}"]`);
    let from = null, ptr = null, down = null, wrong = 0, over = false;
    const at = (i) => { const c = cork.getBoundingClientRect(), r = el(i).getBoundingClientRect(); return [r.left - c.left - 6 + r.width / 2, r.top - c.top - 6 + 6]; };
    const line = (x1, y1, x2, y2, cls = '') => `<path class="${cls}" d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 16} ${x2} ${y2}" fill="none" stroke="#c0302a" stroke-width="3.5"/>`;
    const draw = () => {
      svg.innerHTML = strings().map((p) => line(...at(LAYOUT.findIndex(([pp, ss]) => pp === p && !ss)), ...at(LAYOUT.findIndex(([pp, ss]) => pp === p && ss)))).join('')
        + (from !== null && ptr ? line(...at(from), ...ptr, 'loose') : '');
      box.querySelectorAll('.rw-card').forEach((c) => { c.classList.toggle('linked', strings().includes(LAYOUT[+c.dataset.i][0])); c.classList.toggle('sel', +c.dataset.i === from); });
    };
    const finish = () => { over = true; win('<b>Alle seks snore hænger igen.</b> Og nu kan du se det, Maja så.', 'Stram den sidste snor'); };
    const join = (a, b) => {
      from = null; ptr = null;
      const p = LAYOUT[a][0];
      if (LAYOUT[b][0] === p) {
        setFlag('d7_p' + p); sfx('string'); wrong = 0;
        say(`Snor ${strings().length} af 6 hænger igen.`); playNote(vbox, PAIRS[p].say, 'Majas talememo:');
        if (strings().length === 6) finish();
      } else {
        wrong++; sfx('wrong');
        [el(a), el(b)].forEach((x) => { x.classList.add('nope'); setTimeout(() => x.classList.remove('nope'), 500); });
        const left = PAIRS.findIndex((_, i) => !flag('d7_p' + i));
        say(wrong >= 3 ? `Tip: ${PAIRS[left].hint}` : 'De to hænger ikke sammen. Kig efter én detalje, som begge kort deler.');
      }
      draw();
    };
    const hit = (e) => { const c = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.d7-cork .rw-card'); return c && !c.classList.contains('linked') ? +c.dataset.i : null; };
    const pos = (e) => { const c = cork.getBoundingClientRect(); return [e.clientX - c.left - 6, e.clientY - c.top - 6]; };
    cork.onpointerdown = (e) => {
      const mag = e.target.closest('.d7-mag');
      if (mag) { // look closer
        e.preventDefault(); from = null; draw();
        const z = document.createElement('div'); z.className = 'd7-zoom'; z.innerHTML = `<div>${mag.parentNode.querySelector('svg').outerHTML}</div><span>Klik for at lukke</span>`;
        z.onclick = () => z.remove(); box.parentNode.append(z); sfx('click');
        clean.push(() => z.remove());
        return;
      }
      const i = hit(e); if (i === null || over) return;
      e.preventDefault();
      if (from !== null && from !== i) return join(from, i); // click one card, then the other, works too
      if (from === i) { from = null; return draw(); }
      from = i; down = pos(e); ptr = null; sfx('click'); draw();
    };
    const move = (e) => { if (from === null || !down) return; ptr = pos(e); draw(); };
    const up = (e) => {
      if (from === null || !down) return;
      const dragged = ptr && Math.hypot(ptr[0] - down[0], ptr[1] - down[1]) > 12; down = null;
      if (dragged) { const i = hit(e); if (i !== null && i !== from) return join(from, i); from = null; }
      ptr = null; draw();
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('resize', draw);
    clean.push(() => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('resize', draw); playing++; });
    requestAnimationFrame(draw);
    if (strings().length === 6) finish();
  }, 'wall');
}

// ---------- (5) LEVEL 7: Maja's last tape ----------
// two dials; each piece of the tape has its own clear spot. Hold it there for a moment to hear it.
const TAPE = [
  { t: [72, 31], text: 'Det er Maja. Hvis du hører det her, så er jeg ikke nået hjem.' },
  { t: [24, 66], text: 'Originalen er nok væk nu. Men der findes en kopi. Den ligger, hvor jeg lærte at stille spørgsmål.' },
  { t: [57, 85], text: 'Jeg ved ikke, hvem du er. Men hvad du end gør – så stol ikke på –' },
];
function tape() {
  return game('Majas bånd', 'Båndet er slidt, og lyden drukner i støj. <b>Drej på begge knapper</b>, til stemmen går klart igennem – og hold den dér.', `
    <div class="d7-deck"><div class="reels"><i></i><span class="lbl">TIL DIG, DER FIK VÆGGEN<br>TIL AT HÆNGE SAMMEN</span><i></i></div><div class="d7-scope"><svg viewBox="0 0 400 60" preserveAspectRatio="none"><path fill="none" stroke="#f2c76b" stroke-width="2"/></svg></div>
      <div class="d7-sig"><span>SIGNAL</span><div><b></b></div></div><div class="d7-text"></div>
      <label>HASTIGHED<input class="d7-range" type="range" min="0" max="100" value="5"></label><label>TONE<input class="d7-range" type="range" min="0" max="100" value="5"></label></div>`, (box, { say, win, clean }) => {
    const [a, b] = box.querySelectorAll('input'), txt = box.querySelector('.d7-text'), path = box.querySelector('.d7-scope path'), bar = box.querySelector('.d7-sig b');
    const JUNK = '░▒▓#%~·-*/'; let k = 0, hold = 0, pause = 0, over = false, last = '';
    const seed = TAPE.map((p) => [...p.text].map(() => Math.random()));
    playMusic('none');
    const near = (v, t) => Math.max(0, 1 - Math.abs(v - t) / 45);
    const tick = () => {
      if (over) return;
      if (pause > 0) { pause--; return; }
      const p = TAPE[k], c = Math.min(1, ((near(+a.value, p.t[0]) + near(+b.value, p.t[1])) / 2) * 1.06);
      tapeNoise(1 - c); bar.style.width = `${c * 100}%`; bar.classList.toggle('hot', c >= 0.96);
      path.setAttribute('d', 'M' + Array.from({ length: 81 }, (_, i) => `${i * 5} ${30 + Math.sin(i / 3 + performance.now() / 160) * 16 * c * Math.sin(i / 9) + (Math.random() - 0.5) * 54 * (1 - c)}`).join('L'));
      const s = [...p.text].map((ch, i) => (ch === ' ' || seed[k][i] < (c - 0.55) / 0.4 ? ch : JUNK[Math.floor(Math.random() * JUNK.length)])).join('');
      if (s !== last) { txt.textContent = s; last = s; }
      hold = c >= 0.96 ? hold + 1 : 0;
      if (hold && hold % 2) voice('maja');
      if (hold < 16) return;
      hold = 0;
      const row = document.createElement('p'); row.textContent = `"${p.text}"`; box.querySelector('.d7-heard').append(row);
      txt.textContent = ''; k++; sfx('click');
      if (k < TAPE.length) { say(`${k} af 3. Båndet skrider – find signalet igen.`); pause = 8; return; }
      over = true; tapeNoise(0); sfx('unlock'); box.querySelector('.reels').classList.add('stop'); path.setAttribute('d', 'M0 30L400 30'); bar.style.width = '0';
      a.disabled = b.disabled = true;
      win('<b>KLIK.</b> Båndet er knækket. Der kommer ikke mere.', 'Stol ikke på hvem?');
    };
    const heard = document.createElement('div'); heard.className = 'd7-heard'; txt.after(heard);
    const iv = setInterval(tick, 100);
    clean.push(() => { clearInterval(iv); tapeNoise(0); playMusic('inside'); });
    a.focus();
  });
}

export async function level() {
  if (!await tape()) return false;
  ui.hold(null);
  await ui.message('Den sidste seddel', `<p>Du vender båndetuiet om. På bagsiden: <i>"Den eneste seddel, jeg har sat fast med fire nåle."</i></p><p>Den hænger midt på væggen. Den eneste, tyven lod være:</p><p class="code-note">${CODE}</p><p>Under den står der: <i>"Hvis du kan læse det her, ved du, hvor jeg gemmer det."</i></p><p style="color:var(--muted)">Du tager et billede af den. Den må vente – lige nu giver den ingen mening.</p>`, 'Gem billedet');
  setFlag('d7_code');
  return true;
}

export function recapHtml() {
  return `<p>Den kodede seddel:</p><p class="code-note">${CODE}</p>`;
}

export const CLUE = {
  day: 7,
  title: 'Kælderen på Lærkevej',
  text: 'Majas hemmelige studie. Lotte cyklede hjem fra festen 15/7-2006 og forsvandt. Eftersøgningen blev stoppet efter tre døgn – og ingen søgte ved laden nord for vejen. Maja ville vide, hvem der gav ordren (Næstved Politi, j.nr. 0718/2006). Originaloptagelsen "INTERVIEW – L." blev stjålet lørdag nat af en, der bar uldhandsker som trusselsbrevets afsender. Majas bånd: "Der findes en kopi … stol ikke på –". En kodet seddel blev hængende.',
};

export async function afterSolve() {
  await ui.talk([
    [HASSAN, '"Stol ikke på –" hvem? Emil? Sofie? Torben? Hun kunne godt have begyndt med navnet.', 'betjent'],
    [HASSAN, 'Og "Interview – L."? L for Lotte? Men Lotte forsvandt for 20 år siden. Hvem interviewer man om hende?', 'betjent'],
    [null, '📱 Din telefon ringer. Henrik Bach.'],
    ['Henrik Bach', `${N()}. Hassan siger, I har fundet noget på Lærkevej. Godt arbejde.`, 'henrik'],
    ['Henrik Bach', 'Næstved-arkivet? Det kan du da prøve. Men jeg ledede selv sagen i 2006, og vi vendte hver en sten. Jeg tror ikke, du finder meget.', 'henrik'],
    ['Henrik Bach', 'Torben Kjær mødtes med hende ved Sandby Strand. I mørke. Hvis jeg var dig, ville jeg starte dér.', 'henrik'],
  ]);
  setFlag('d7_henrik');
}

export async function afterBag() {
  await ui.talk([
    [null, 'Du står længe foran væggen. Maja har brugt et halvt år hernede – tyve skridt fra din egen seng.'],
    [null, 'Henrik tror ikke, arkivet giver noget. Du bestiller sagen alligevel.'],
    [null, `I morgen tager du toget til Næstved. Journalnummer 0718/2006. Men først: hjem. Det er lige dér. ${D()} er allerede halvvejs oppe ad trappen.`],
  ]);
}
