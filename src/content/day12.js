// DAY 12 · Næstved Politistation · "Forhøret"
// Krogh has brought Torben in. Zille interrogates him; Henrik watches from behind the one-way mirror and
// talks in her earpiece. The game itself is in content/interrogation.js (a pressure meter, three rounds).
//   1. The police station door on the square → upstairs (forhoer). Krogh's briefing (d12_hi) → pick up to
//      three pieces of evidence for the folder. Henrik's theory (d12_hen, optional).
//   2. E on Torben → rounds 1–3 (d12_r1–r3): the diary · Lotte's helmet · the threat note.
//   3. Torben refuses to say where he was on Monday 30/11 → led away (d12_end) → solved.
//   4. Henrik calls (plants for day 23): never been in Maja's flat ("vi mødtes altid på café");
//      he's driving out to Birthe's old summer house by the fjord.
import { ui } from '../ui.js';
import { state, flag, setFlag, currentDay } from '../state.js';
import { sfx } from '../audio.js';
import * as d11 from './day11.js';
import { BOARD_PEOPLE } from './board.js';
import { playRound, ROUNDS } from './interrogation.js';

const N = () => state.name || 'kriminalassistent';
const D = () => state.dog?.name || 'Hunden';
const BOSS = 'Birgitte Krogh', HB = 'Henrik Bach', TB = 'Torben Kjær';
const solved = () => !!state.solved[12];
const rounds = () => [1, 2, 3].filter((n) => solved() || flag(`d12_r${n}`)).length;

export const NPCS = {
  ...d11.NPCS,
  forhoer: [
    { id: 'krogh12', key: 'birgitte', name: BOSS, x: 2, y: 6, dir: 'right' },
    { id: 'henrik', name: HB, x: 6, y: 4, dir: 'right' },
    { id: 'torben', name: TB, x: 11, y: 2, dir: 'down' },
  ],
};
export const ALL_FLAGS = ['hi', 'hen', 'r1', 'r2', 'r3', 'end', 'hk', 'blow', 'mirror'].map((k) => `d12_${k}`);

let A = null, SC = null;
let folder = []; // the evidence she brings into the room (keys), kept while the game is open

export function hudText() {
  if (solved() || currentDay() !== 12) return null;
  const s = A !== 'forhoer' ? 'Gå ind på politistationen ved torvet: forhørslokalet er på 1. sal'
    : !flag('d12_hi') ? 'Tal med Krogh'
      : `Forhør Torben i lokalet til højre · runde ${Math.min(3, rounds() + 1)} af 3 · mappe: ${folder.length}/3 beviser`;
  return `<span class="tag">Dag 12</span> · Forhøret &nbsp;<span class="hud-where">➜ ${s}</span>`;
}
export function areaName() { return null; }

// the station door on the square: on day 12 it leads upstairs
export const gated = (door) => door.to === 'inside' && currentDay() === 12 && !solved();
export async function gate(scene, target) {
  const c = await ui.choose(null, 'Næstved Politistation. Hvor skal du hen?', ['1. sal: forhørslokalet', 'Kælderen: arkivet', 'Ingen steder']);
  if (c === 2) return false;
  if (c === 0) { target.area = 'forhoer'; target.at = 'door'; }
  return true;
}

export function onEnter(area, scene) {
  A = area; SC = scene;
  if (area !== 'forhoer') return d11.onEnter(area, scene);
  // after the interrogation Torben is gone
  if (solved() || flag('d12_end')) { const n = scene.npc('torben'); if (n) { n.body.enable = false; scene.interactables.splice(scene.interactables.indexOf(n.it), 1); n.setVisible(false); } }
  // the interrogation room is lit, the observation room is dim
  const g = scene.addGlow(11 * 16 + 8, 3 * 16 + 8, 1.1, 0.25, 0xfff2c0);
  scene.tweens.add({ targets: g, alpha: 0.18, yoyo: true, repeat: -1, duration: 1800 });
  if (!flag('d12_hi') && !solved()) scene.time.delayedCall(700, () => { if (SC === scene && !ui.busy) ui.toast('Krogh venter på dig i observationsrummet.', 4000); });
}
export const dogAction = (scene) => (A === 'forhoer' ? null : d11.dogAction?.(scene) ?? null);

// ---------- the folder ----------
function myEvidence() {
  const out = [], seen = new Set();
  for (const p of BOARD_PEOPLE) for (const it of p.items || []) {
    if (!it.hold || seen.has(it.key)) continue;
    try { if (it.when(state)) { seen.add(it.key); out.push({ key: it.key, title: it.title }); } } catch { /* not yet */ }
  }
  return out;
}
function pickFolder() {
  return new Promise((resolve) => {
    const all = myEvidence(), sel = new Set(folder.filter((k) => all.some((a) => a.key === k)));
    const m = ui.modal(`<h2>Mappen</h2><div class="sub">Vælg op til <b>tre</b> beviser fra tavlen, som du vil tage med ind til Torben.</div>
      <div class="ih-folder">${all.map((a) => `<button class="ih-fi" data-k="${a.key}">${a.title}</button>`).join('')}</div>
      <div class="cf-feedback"></div><div class="row"><button class="btn ok">Tag mappen med</button></div>`, 'ih-pick');
    const b = m.box;
    const draw = () => { b.querySelectorAll('.ih-fi').forEach((x) => x.classList.toggle('on', sel.has(x.dataset.k))); b.querySelector('.cf-feedback').textContent = `${sel.size}/3 valgt`; };
    b.querySelectorAll('.ih-fi').forEach((x) => { x.onclick = () => { const k = x.dataset.k; if (sel.has(k)) sel.delete(k); else if (sel.size < 3) sel.add(k); else { b.querySelector('.cf-feedback').textContent = 'Der er kun plads til tre. Tag et af de andre ud først.'; return; } sfx('click'); draw(); }; });
    b.querySelector('.ok').onclick = () => { folder = [...sel]; m.close(); resolve(); };
    draw();
  });
}

// ---------- talking ----------
export async function interact(id, ctx) {
  if (ctx.area !== 'forhoer') return d11.interact(id, ctx);
  switch (id) {
    case 'krogh12': return krogh();
    case 'henrik': return henrik();
    case 'torben': case 'f_table': return interrogate(ctx);
    case 'f_mirror':
      if (!solved() && !flag('d12_end')) { setFlag('d12_mirror'); await ui.say(null, 'Gennem spejlet: Torben sidder med armene over kors og stirrer lige på glasset. Det føles, som om han kigger direkte på dig. Det gør han ikke. Han kan ikke se noget.'); return true; }
      return false;
  }
  return false;
}

async function krogh() {
  const say = (t) => ui.say(BOSS, t, 'birgitte');
  if (solved()) return say(`Godt arbejde i dag, ${N()}. Gå hjem og sov.`);
  if (flag('d12_end')) return say('Han har intet alibi. Men han kører en Toyota, og skriften er ikke hans. Find ud af, hvor han var.');
  if (!flag('d12_hi')) {
    await ui.talk([
      [BOSS, `Godmorgen, ${N()}. Han har siddet derinde i en time og stirret på spejlet.`, 'birgitte'],
      [BOSS, 'Han er ikke sigtet, kun indkaldt. Han er sur, han er bange, og han har sagt "ingen kommentarer" til politiet i tyve år.', 'birgitte'],
      [BOSS, 'Er du for blød, lukker han sig. Er du for hård, eksploderer han og vil have en advokat. Hold ham midt imellem. Der taler folk.', 'birgitte'],
      [BOSS, 'Du må tage tre beviser med ind. Tænk over, hvad du vil spørge om: dagbogen, natten i juli 2006 og truslen mod Maja.', 'birgitte'],
    ]);
    setFlag('d12_hi');
    await pickFolder();
    ui.toast('Gå ind til Torben gennem døren nederst i væggen. Henrik vil også gerne sige noget først.', 5500);
    return true;
  }
  const c = await ui.choose(BOSS, 'Vil du skifte beviserne i mappen?', ['Ja, vis mig mappen', 'Nej, jeg er klar'], 'birgitte');
  if (c === 0) await pickFolder();
  return true;
}

async function henrik() {
  const say = (t) => ui.say(HB, t, 'henrik');
  if (solved()) return say('Godt arbejde.');
  if (flag('d12_end')) return say('Det er ham. Det har jeg sagt fra starten.');
  if (!flag('d12_hen')) {
    await ui.talk([
      [HB, 'Der er hun jo. Krogh siger, det er dig, der tager ham. Godt.', 'henrik'],
      [HB, 'Jeg sad på den anden side af det bord i 2006. Han sagde ingenting dengang heller.', 'henrik'],
      [HB, 'En uniform, intet alibi og et temperament som en tikkende bombe. Det er ham. Det har det altid været.', 'henrik'],
      [HB, 'Jeg sidder herude med øresneglen. Kører du fast, så hjælper jeg dig.', 'henrik'],
      [N(), 'Tak. Men jeg gør det på min måde.'],
      [HB, 'Selvfølgelig. Selvfølgelig.', 'henrik'],
    ]);
    setFlag('d12_hen');
    return true;
  }
  return say(['Pres ham. Han er vant til at slippe.', 'Han kan godt lide at spille offer. Lad være med at falde for det.', 'Kaffen herude er elendig. Den var også elendig i 2006.'][rounds() % 3]);
}

// ---------- the interrogation ----------
let running = false; // one interrogation at a time
async function interrogate(ctx) {
  if (running) return true;
  running = true;
  try { return await interrogateNow(ctx); } finally { running = false; }
}
async function interrogateNow({ startLevel }) {
  if (solved() || flag('d12_end')) return false;
  if (!flag('d12_hi')) { await ui.say(null, 'Krogh vil gerne tale med dig, før du går ind.'); return true; }
  if (!folder.length) { await ui.say(null, 'Du har ingen beviser med i mappen. Spørg Krogh i observationsrummet.'); return true; }
  const items = myEvidence(), f = folder.map((k) => items.find((i) => i.key === k)).filter(Boolean);
  if (rounds() === 0) await ui.talk([[null, 'Du sætter dig over for Torben. Mappen lægger du på bordet. Den røde lampe lyser: REC.'], [null, `${D()} lægger sig under bordet.`]]);
  for (;;) {
    const n = rounds(); if (n >= 3) break;
    const r = await playRound(n, f, N(), (ev) => { if (ev === 'henrik') setFlag('d12_hk'); if (ev === 'blow') setFlag('d12_blow'); });
    if (r !== 'won') {
      const need = ROUNDS[n].evidence;
      if (!folder.includes(need)) ui.toast('Måske har du ikke det rigtige bevis med i mappen. Krogh kan hjælpe dig med at skifte.', 5000);
      return true;
    }
    setFlag(`d12_r${n + 1}`);
    if (n === 0) await ui.talk([[null, '🎧 Henrik i øresneglen:'], [HB, 'Han gemte bevismateriale i tyve år. Hvad har jeg sagt?', 'henrik']]);
    if (n === 1) await ui.talk([[null, '🎧 Henrik i øresneglen:'], [HB, 'Natøvelse ved laden. Samme nat. Det er ham, ' + N() + '.', 'henrik']]);
    if (n < 2) { const c = await ui.choose(null, 'Forhøret fortsætter.', ['Fortsæt', 'Hold en pause']); if (c !== 0) return true; }
  }
  await finale(startLevel);
  return true;
}

async function finale(startLevel) {
  await ui.talk([
    [null, 'Krogh banker på døren. To betjente kommer ind.'],
    [BOSS, 'Torben Kjær, du bliver her i 24 timer, indtil vi ved, hvor du var mandag aften.', 'birgitte'],
    [null, 'I døren vender Torben sig om.'],
    [TB, 'Jeg har ikke gjort Maja noget! Hører du? Find hende i stedet for at spilde tiden på mig!', 'torben'],
  ]);
  const n = SC.npc('torben');
  if (n) { n.body.enable = false; SC.interactables.splice(SC.interactables.indexOf(n.it), 1); SC.tweens.add({ targets: n, alpha: 0, y: n.y + 40, duration: 1800, onComplete: () => n.setVisible(false) }); }
  await ui.talk([
    [HB, 'Det er ham. Det har jeg sagt hele tiden.', 'henrik'],
    [BOSS, 'Han har intet alibi. Men han kører en rusten Toyota, ikke en grå Volvo. Og skriften på truslen er ikke hans.', 'birgitte'],
    ...(flag('d12_hk') ? [[BOSS, 'Og du, ' + N() + '? Du lyttede lidt for meget til øresneglen derinde.', 'birgitte'], [HB, 'Jeg prøvede bare at hjælpe.', 'henrik']] : [[BOSS, 'Flot klaret. Du lod dig ikke presse.', 'birgitte']]),
    [N(), 'Han skjuler noget. Men måske ikke det, vi tror.'],
  ]);
  setFlag('d12_end');
  await startLevel();
}

export async function useEvidence(key, target, ctx) {
  if (ctx.area !== 'forhoer') return d11.useEvidence(key, target, ctx);
  if (target === 'torben') { await ui.say(null, 'Læg det i mappen og vis det under forhøret. Krogh kan hjælpe dig med mappen.'); return true; }
  if (target === 'henrik') { await ui.say(HB, 'Godt fundet. Brug det på ham derinde.', 'henrik'); return true; }
  if (target === 'krogh12') { ui.hold(null); await pickFolder(); return true; }
  return false;
}

export async function level() { return true; }

export const CLUE = {
  day: 12,
  title: 'Forhøret',
  text: 'Torben gemte Lottes dagbog i 20 år: hun glemte den i hans bil, og han var bange for, hvad der stod. Natten til 9/7-2006 havde han natøvelse med Hjemmeværnet i skoven nord for Sandby, tæt på laden. Han kører en Toyota, ikke en Volvo, og hans skrift ligner ikke truslen. Men han nægter at sige, hvor han var mandag 30/11 kl. 23:40. Han har intet alibi.',
};

export async function afterSolve() {
  await ui.talk([
    [null, '📱 Henrik ringer, mens du går ned ad trappen.'],
    [HB, 'Godt arbejde derinde. Du har et talent for det.', 'henrik'],
    [N(), 'Du var hurtig til at sige, at det var ham.'],
    [HB, 'Fyrre år i faget. Man får en næse for den slags.', 'henrik'],
    [N(), 'Kendte du Maja godt? Var du nogensinde hjemme hos hende?'],
    [HB, 'Hjemme hos hende? Nej, nej. Aldrig. Vi mødtes altid på café. Hun var meget privat med sin lejlighed.', 'henrik'],
    [HB, 'Nu kører jeg ud i sommerhuset et par dage. Birthes gamle sted ved fjorden. Der er så stille derude om vinteren.', 'henrik'],
    [HB, `Ring, hvis der sker noget. Og sov lidt, ${N()}.`, 'henrik'],
  ]);
}
export async function afterBag() {
  await ui.say(null, `På vej over torvet går I forbi bænken med messingpladen: "Til Lotte. Vi venter stadig." ${D()} stopper og snuser til den.`);
}
