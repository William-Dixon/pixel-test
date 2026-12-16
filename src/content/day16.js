// DAY 16 · Lærkevej NV · "Koden" (Act III)
// Back in Maja's basement (day 7) with the list of all 48 episodes from her laptop (day 14).
//   1. THE STREET: Jørn has kept his promise – new pane, new padlock. He lets her in (d16_joern).
//   2. THE NOTE (d16_note): still on the wall with four pins. Zille notices the first number never goes over 48.
//   3. MAJA'S PRACTICE SLIP (d16_slip): something has rolled under the sofa, too far in – the dog fetches it.
//      Maja tried her own cipher: "16·1 3·2 24·1 = HEJ ✓ – husk: mellemrum tæller IKKE!" (the rule, and the trap).
//   4. MAIN PUZZLE (d16_decode): take the episode list out from the board [T] and press E at the note.
//      Twelve slots; click an episode → its letters as tiles → click the right one (or type it). → SØNDRE CAMPUS.
//   5. MAJA'S STUDY BOX (d16_box): "SANDBY – IKKE ÅBN" isn't the one – the box marked "KU" holds her old student card
//      and a timetable: "Studiebiblioteket · lokale 22.0.11". Two questions: what is 22·0·11, and what is 7 (d16_read).
//   6. Krogh (d16_end): Søndre Campus, building 22, ground floor, room 11, shelf 7. Tomorrow. → solved.
//      Krogh also says the warrant for Rask's carport is still with the judge (keeps Rask in the frame until day 18).
// Fixed facts: Maja studied at KU Søndre Campus ("der, hvor jeg lærte at stille spørgsmål"). Henrik stays modest.
// Nothing here may say where Maja is or point at Henrik. Rask stays the main suspicion.
import { ui } from '../ui.js';
import { state, flag, setFlag, currentDay } from '../state.js';
import { sfx } from '../audio.js';
import * as d7 from './day7.js';
import { EPISODES, codeLetter } from './episodes.js';

const T = 16;
const N = () => state.name || 'kriminalassistent';
const D = () => state.dog?.name || 'Hunden';
const JOERN = 'Jørn (vicevært)', BOSS = 'Birgitte Krogh', HB = 'Henrik Bach', KA = 'Kasper';
const solved = () => !!state.solved[16];
const f = (k) => solved() || flag(`d16_${k}`);
const set = (k) => setFlag(`d16_${k}`);
const today = () => currentDay() === 16 && !solved();
const sayT = (...a) => ui.say(...a).then(() => true);

// ✏️ The coded note (same as day 7): episode · letter
const PAIRS = [[14, 1], [3, 5], [27, 2], [9, 1], [33, 4], [21, 3], [6, 1], [40, 2], [18, 6], [2, 3], [45, 1], [11, 4]];
const WORD1 = 6; // SØNDRE = the first six, CAMPUS = the last six
const ANSWER = PAIRS.map(([e, n]) => codeLetter(e, n)).join(''); // "SØNDRECAMPUS"

export const music = null;
export const NPCS = {
  get outside() { return [{ id: 'joern', name: JOERN, x: 22, y: 5, dir: 'left' }]; },
  inside: [],
};
export const ALL_FLAGS = ['ksms', 'joern', 'in', 'note', 'slip', 'decode', 'box', 'read', 'end'].map((k) => `d16_${k}`);

let A = null, SC = null;
function whenFree(scene, delay, fn) {
  scene.time.delayedCall(delay, function tryIt() {
    if (SC !== scene) return;
    if (ui.busy) { scene.time.delayedCall(400, tryIt); return; }
    fn();
  });
}

// ---------- the line at the top ----------
export function hudText() {
  if (!today()) return null;
  let s;
  if (!f('joern')) s = 'Jørn står ved kældertrappen på Lærkevej 9';
  else if (A !== 'inside') s = 'Gå ned i Majas kælder';
  else if (!f('note')) s = 'Kig på Majas kodede seddel på væggen';
  else if (!f('slip')) s = `Noget er rullet ind under sofaen. Måske kan ${D()} nå det (gå hen til ${D()}, og tryk E)`;
  else if (!f('decode')) s = ui.held?.key === 'episodes' ? 'Gå hen til sedlen på væggen, og tryk E' : 'Tag afsnitslisten frem fra tavlen [T], og gå hen til sedlen';
  else if (!f('box')) s = 'SØNDRE CAMPUS. Hvorfor dér? Kig i Majas flyttekasser';
  else if (!f('read')) s = 'Hvad betyder 22·0·11 og 7? Kig på skemaet igen (flyttekasserne)';
  else s = 'Ring til Krogh';
  return `<span class="tag">Dag 16</span> · Koden &nbsp;<span class="hud-where">➜ ${s}</span>`;
}
export function areaName() { return null; }

// ---------- arriving ----------
export function onEnter(area, scene) {
  A = area; SC = scene;
  d7.onEnter(area, scene); // the basement: dim tubes, work lamps, the break-in marks
  if (area === 'outside' && today() && !f('ksms')) whenFree(scene, 1500, async () => {
    set('ksms');
    await ui.talk([
      [null, '📱 En sms fra Kasper:'],
      [KA, '"Har lagt listen over alle 48 afsnit fra Majas laptop på din tavle. Krogh siger, du skal bruge den i aften. Held og lykke med volapykken 🤓"', 'kasper'],
      [N(), 'Lærkevej. Min egen gade. Tilbage til kælderen.'],
    ]);
    ui.toast('Jørn står ved kældertrappen.', 4000);
  });
  if (area === 'inside' && today() && !f('in')) whenFree(scene, 700, async () => {
    set('in');
    await ui.talk([
      [null, 'Kælderen er koldere end sidst. Teknikerne har taget ulden og glasskårene med og fotograferet fodsporene. Væggen har de ladet hænge.'],
      [null, 'Midt på væggen, under arbejdslamperne: sedlen med de fire nåle. Den eneste, tyven lod være.'],
      [N(), '"Hvis du kan læse det her, ved du, hvor jeg gemmer det." … Okay, Maja. Lad os se.'],
    ]);
    ui.toast('Gå hen til sedlen midt på væggen.', 4000);
  });
}

// ---------- the basement door: Jørn has a new padlock ----------
export function gated(door) { return door.to === 'inside' && today() && !f('joern'); }
export async function gate() {
  await ui.say(null, 'Kælderdøren har fået en ny, blank hængelås. Din gamle nøgle "K" passer ikke længere. Jørn står lige dér.');
  return false;
}

// ================= interaction =================
export async function interact(id, ctx) {
  switch (id) {
    case 'joern': return joern(ctx);
    case 'policecar': return sayT(null, 'Hassans patruljevogn. Han sidder i den med en pølse og vinker med ketchup på fingeren. Han har natteholdet på Lærkevej igen.');
    case 'steps':
      if (today() && !f('joern')) return sayT(null, 'Kældertrappen ned til nummer 9. Døren har fået en ny hængelås. Jørn står lige ved siden af.');
      return false;
  }
  if (ctx.area !== 'inside') return d7.interact(id, ctx);
  switch (id) {
    case 'code': return note();
    case 'sofa': return sofa();
    case 'boxes': return boxes(ctx);
    case 'wall': return sayT(null, f('decode') ? 'Majas væg. Seks røde snore – og i midten sedlen, som du nu kan læse.' : 'Majas væg. Seks røde snore, som du selv hængte op. Sedlen hænger midt på.');
    case 'desk': return sayT(null, 'Båndoptageren. Båndet er hos teknikerne. Det sidste, du hørte, var: "… så stol ikke på –" Klik.');
    case 'booth': return sayT(null, 'Optagerummet. Her har hun siddet og talt til tusindvis af mennesker – helt alene.');
  }
  if (!solved()) {
    if (id === 'd7_window') return sayT(null, 'Jørn har sat en ny rude i. Der er stadig lidt glasstøv i vindueskarmen.');
    if (id === 'd7_prints') return sayT(null, 'Fodsporene fra indbruddet. Teknikerne har taget billeder af dem og sat små gule nummerskilte ved hvert eneste.');
    if (id === 'd7_fuse') return sayT(null, 'Sikringsskabet. Det summer stadig.');
  }
  return d7.interact(id, ctx);
}

// ---------- Jørn ----------
async function joern(ctx) {
  if (!today()) return sayT(JOERN, f('end') ? 'Nu har jeg låst igen. Og jeg holder øje. Kælderrum K er det bedst bevogtede kulrum i hele NV.' : 'God aften. Kælderen er låst. Sig til, hvis du skal ned.', 'joern');
  if (f('joern')) return sayT(JOERN, ['Pas på hovedet. Det har jeg sagt før.', 'Den nye lås har tre stifter mere. Det sagde manden i byggemarkedet i hvert fald.', `Er ${D()} sulten? Jeg har leverpostej i lommen. Det har jeg altid.`][Math.floor(Math.random() * 3)], 'joern');
  await ui.talk([
    [JOERN, 'Nå, der er du. Jeg holdt, hvad jeg lovede: ny rude og en ordentlig hængelås. Den gamle kunne man åbne med en neglefil.', 'joern'],
    [JOERN, 'Teknikerne var her hele mandagen. De pakkede alt glasset i små poser og tog billeder af hvert eneste fodspor.', 'joern'],
    [JOERN, 'Men den seddel med tallene lod de hænge. "Den er bare tal," sagde de. Så den hænger der stadig.', 'joern'],
    [N(), 'Bare tal. Det tror jeg ikke.'],
    [null, 'Jørn fisker en ny, blank nøgle op af lommen. Der hænger en lille gummiand i nøgleringen.'],
    [JOERN, 'Her. Og læg den under måtten, når du går. Det gør alle i den her opgang alligevel.', 'joern'],
  ]);
  set('joern'); sfx('clue');
  ui.toast('Gå ned ad kældertrappen.', 4000);
  return true;
}

// ---------- the coded note ----------
const noteHtml = (letters) => `<div class="d16-note">${PAIRS.map(([e, n], i) => `${i === WORD1 ? '<span class="d16-slash">/</span>' : ''}<span class="d16-pair"><small>${e}·${n}</small><b>${letters ? letters[i] : '&nbsp;'}</b></span>`).join('')}<span class="d16-slash">/</span><span class="d16-pair d16-num"><small>22·0·11</small></span><span class="d16-slash">/</span><span class="d16-pair d16-num"><small>7</small></span></div>`;

async function note() {
  if (f('decode')) {
    await ui.message('Majas seddel', `${noteHtml(ANSWER)}<p><b>SØNDRE CAMPUS</b>${f('read') ? ' · bygning 22, stuen, lokale 11 · reol 7' : ' · 22·0·11 · 7'}</p>`, 'Luk');
    return true;
  }
  if (!f('note')) {
    await ui.message('Majas seddel', `<p>Sat fast med fire nåle, midt på væggen:</p>${noteHtml(null)}<p>Under den, med Majas skrift: <i>"Hvis du kan læse det her, ved du, hvor jeg gemmer det."</i></p>`, 'Kig nærmere');
    await ui.talk([
      [N(), 'Tolv par tal. Så tre tal med prikker imellem. Og et ottetal … nej, et syvtal.'],
      [N(), 'Det første tal i hvert par: 14, 3, 27, 9, 33 … 40, 45. Det kommer aldrig over 48.'],
      [N(), 'Otteogfyrre. "Kolde Spor" har 48 afsnit.'],
      [N(), 'Og det andet tal er lille. 1, 5, 2, 1, 4 … Som en plads i noget. Et bogstav?'],
    ]);
    set('note');
    ui.toast(`Hvordan brugte Maja sine afsnit? Kig dig omkring. ${D()} har allerede næsen nede ved sofaen.`, 5500);
    return true;
  }
  if (!f('slip')) return sayT(N(), `Afsnit og bogstaver … men hvordan tæller hun? Der ligger noget inde under sofaen. Måske kan ${D()} nå det.`);
  if (ui.held?.key === 'episodes') return useEvidence('episodes', 'code', { area: 'inside' });
  await ui.say(N(), 'Jeg skal bruge titlerne på alle 48 afsnit. Kasper har lagt listen på min tavle.');
  ui.toast('Åbn din tavle [T], og tag afsnitslisten frem (under Maja)', 5500);
  return true;
}

// E at the note while holding something from the board
export async function useEvidence(key, target, ctx) {
  if (ctx.area !== 'inside' || target !== 'code' || f('decode') || !today()) return d7.useEvidence(key, target, ctx);
  if (!f('note')) return false;
  if (key !== 'episodes') { sfx('wrong'); await ui.say(N(), 'Det har ikke noget med sedlen at gøre. Tal og bogstaver … jeg skal bruge Majas afsnit.'); return true; }
  if (!f('slip')) { await ui.say(N(), `Listen har jeg. Men hvordan tæller Maja? Der ligger noget under sofaen – ${D()} har allerede fået færten.`); return true; }
  if (await decode()) {
    set('decode'); ui.hold(null); sfx('solved');
    await ui.talk([
      [N(), 'S – Ø – N – D – R – E. C – A – M – P – U – S.'],
      [N(), 'Søndre Campus. Københavns Universitet, ude på Amager.'],
      [N(), '"Den ligger, hvor jeg lærte at stille spørgsmål." Maja har læst der. Men hvorfor er jeg så sikker?'],
    ]);
    ui.toast('Kig i Majas flyttekasser. Måske er der noget fra hendes studietid.', 5500);
  }
  return true;
}

// ---------- the dog and the practice slip under the sofa ----------
async function sofa() {
  if (!today() || f('slip')) return sayT(null, f('slip') ? 'Sofaen. Under den er der nu kun støv og en enkelt rosin.' : 'En gammel sofa med et tæppe. Maja har sovet her mere end én gang.');
  if (!f('note')) return sayT(null, 'En gammel sofa med et tæppe. Langt inde under den ligger der noget hvidt.');
  await ui.say(null, 'Du lægger dig på det kolde gulv og kigger ind under sofaen. Langt inde ligger et sammenkrøllet stykke papir. Din arm er alt for kort.');
  ui.toast(`Gå hen til ${D()}, og tryk E`, 4500);
  return true;
}
export function dogAction(scene) {
  if (A === 'inside' && today() && f('note') && !f('slip')) return { label: `${D()}, hent det under sofaen! 👃`, run: () => dogSofa(scene) };
  return null;
}
function dogSofa(scene) {
  return new Promise((res) => {
    const d = scene.dog;
    if (!d) { gotSlip().then(res); return; }
    sfx('sniff');
    const route = (d.x < 12 * T ? [[11, 4], [13, 4]] : []).concat([[14, 5], [15, 5]]);
    scene.dogGoTo(route, () => {
      ui.busy = true;
      d.setFrame(0); sfx('sniff');
      scene.tweens.add({ targets: d, y: d.y + 4, duration: 260, yoyo: true, repeat: 3, onComplete: async () => {
        sfx('wuf'); scene.dogParked = false; scene.trail = [];
        ui.busy = false;
        await ui.say(null, `${D()} maser sig ind under sofaen, til kun halen er tilbage. Lidt rumsteren. En nysen. Så kommer ${D()} baglæns ud med et krøllet papir i munden – og meget stolt.`);
        await gotSlip();
        res();
      } });
    });
  });
}
async function gotSlip() {
  set('slip'); sfx('clue');
  await ui.message('Et krøllet stykke papir', `<div class="d16-slip"><div class="d16-slip-h">PRØVE 🙂</div>
      <div class="d16-slip-row"><span>16·1</span><span>3·2</span><span>24·1</span><b>= H E J</b><i>✓</i></div>
      <div class="d16-slip-n">afsnit · bogstav</div>
      <div class="d16-slip-n red">HUSK: mellemrum tæller IKKE!!</div></div>
      <p>Majas skrift. Hun har prøvet sin egen kode af: <b>første tal er afsnittet, andet tal er bogstavet i titlen</b>.</p>
      <p>Afsnit 16 hedder "Hvem slukkede lyset?" – bogstav 1 er <b>H</b>. Afsnit 3, "Den dødes brev", bogstav 2 er <b>E</b>. Afsnit 24, "Juleaftensgåden", bogstav 1 er <b>J</b>.</p>`, 'Gem den');
  await ui.say(N(), 'Afsnit, bogstav. Og mellemrummene springer man over. Nu mangler jeg bare titlerne.');
  ui.toast('Tag afsnitslisten frem fra tavlen [T], og gå hen til sedlen', 5500);
}

// ---------- MAIN PUZZLE: decode the note with the episode list ----------
function decode() {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>Majas kode</h2>
      <div class="sub">Klik på et felt. Find afsnittet på listen, og klik på det rigtige bogstav i titlen – eller skriv bogstavet. <b>Mellemrum tæller ikke.</b></div>
      <div class="d16-slots"></div>
      <div class="d16-strip"><span class="d16-strip-h">Klik på et afsnit på listen.</span></div>
      <ol class="d16-list">${EPISODES.map((t, i) => `<li data-e="${i + 1}"><span>${i + 1}</span>${t}</li>`).join('')}</ol>
      <div class="cf-feedback d16-fb"></div>
      <div class="row"><button class="btn ghost close">Luk</button><button class="btn ghost hint">🐾 Hjælp</button><button class="btn check">Tjek</button></div>`, 'd16-modal');
    const box = m.box, fb = box.querySelector('.d16-fb'), slotsEl = box.querySelector('.d16-slots'), strip = box.querySelector('.d16-strip'), list = box.querySelector('.d16-list');
    const got = Array(PAIRS.length).fill('');
    const bad = new Set();
    let cur = 0, checks = 0, over = false;
    const draw = () => {
      slotsEl.innerHTML = PAIRS.map(([e, n], i) => `${i === WORD1 ? '<span class="d16-slash">/</span>' : ''}<button class="d16-slot${i === cur ? ' cur' : ''}${bad.has(i) ? ' bad' : ''}${over ? ' ok' : ''}" data-i="${i}"><small>${e}·${n}</small><b>${got[i] || '&nbsp;'}</b></button>`).join('')
        + '<span class="d16-slash">/</span><span class="d16-slot d16-num"><small>22·0·11</small></span><span class="d16-slash">/</span><span class="d16-slot d16-num"><small>7</small></span>';
      slotsEl.querySelectorAll('button').forEach((b) => { b.onclick = () => { if (over) return; cur = +b.dataset.i; sfx('click'); draw(); }; });
      list.querySelectorAll('li').forEach((li) => li.classList.toggle('want', !over && +li.dataset.e === PAIRS[cur][0]));
    };
    const showEp = (e) => {
      const t = EPISODES[e - 1];
      strip.innerHTML = `<span class="d16-strip-h">Afsnit ${e}:</span>` + [...t].map((ch) => (/\p{L}/u.test(ch) ? `<button class="d16-l">${ch.toUpperCase()}</button>` : ch === ' ' ? '<span class="d16-gap"></span>' : `<span class="d16-p">${ch}</span>`)).join('');
      strip.querySelectorAll('.d16-l').forEach((b) => { b.onclick = () => put(b.textContent); });
      list.querySelectorAll('li').forEach((li) => li.classList.toggle('open', +li.dataset.e === e));
    };
    const put = (ch) => {
      if (over) return;
      got[cur] = ch; bad.delete(cur); sfx('click');
      const next = got.findIndex((x, i) => !x && i > cur);
      const any = got.findIndex((x) => !x);
      cur = next >= 0 ? next : any >= 0 ? any : Math.min(cur + 1, PAIRS.length - 1);
      fb.textContent = '';
      draw();
    };
    list.querySelectorAll('li').forEach((li) => { li.onclick = () => { sfx('paper'); showEp(+li.dataset.e); }; });
    const end = (v) => { window.removeEventListener('keydown', key, true); m.close(); resolve(v); };
    const key = (e) => {
      if (over) return;
      e.stopPropagation();
      if (e.key === 'Escape') { end(false); return; }
      if (e.key === 'ArrowRight') { cur = (cur + 1) % PAIRS.length; draw(); return; }
      if (e.key === 'ArrowLeft') { cur = (cur + PAIRS.length - 1) % PAIRS.length; draw(); return; }
      if (e.key === 'Backspace') { got[cur] = ''; bad.delete(cur); draw(); return; }
      if (e.key.length === 1 && /\p{L}/u.test(e.key)) put(e.key.toUpperCase());
    };
    window.addEventListener('keydown', key, true);
    box.querySelector('.close').onclick = () => end(false);
    box.querySelector('.hint').onclick = () => {
      if (over) return;
      let i = got.findIndex((x, k) => x !== ANSWER[k] && k === cur);
      if (i < 0) i = got.findIndex((x, k) => x !== ANSWER[k]);
      if (i < 0) return;
      const [e, n] = PAIRS[i];
      cur = i; showEp(e); got[i] = ANSWER[i]; bad.delete(i); sfx('wuf');
      fb.innerHTML = `🐾 ${D()} sætter poten på afsnit ${e}. Bogstav nr. ${n}, uden mellemrum: <b>${ANSWER[i]}</b>.`;
      const nx = got.findIndex((x) => !x); if (nx >= 0) cur = nx;
      draw();
    };
    box.querySelector('.check').onclick = () => {
      if (over) return;
      if (got.some((x) => !x)) { sfx('wrong'); fb.textContent = `Der mangler stadig ${got.filter((x) => !x).length} bogstaver.`; return; }
      const right = got.filter((x, i) => x === ANSWER[i]).length;
      if (right === PAIRS.length) {
        over = true; sfx('unlock'); draw();
        fb.innerHTML = '<b>SØNDRE CAMPUS.</b> Det er ikke volapyk. Det er en adresse.';
        const row = box.querySelector('.row'); row.innerHTML = '<button class="btn">Søndre Campus …</button>';
        row.firstChild.onclick = () => end(true); row.firstChild.focus();
        return;
      }
      checks++; sfx('wrong');
      const spaceTrap = got.some((x, i) => x !== ANSWER[i] && countWithSpaces(PAIRS[i]) === x);
      if (checks >= 2) { got.forEach((x, i) => { if (x !== ANSWER[i]) bad.add(i); }); }
      fb.innerHTML = `${right} af 12 er rigtige.${checks >= 2 ? ' De forkerte er markeret med rødt.' : ''}${spaceTrap ? ' <i>Husk Majas prøve: mellemrum tæller ikke.</i>' : ''}${checks >= 3 ? ` Kør fast? Tryk på 🐾 – ${D()} hjælper gerne.` : ''}`;
      const first = got.findIndex((x, i) => x !== ANSWER[i]); if (first >= 0) cur = first;
      draw();
    };
    draw();
  });
}
// what she gets if she counts the spaces too (the trap on Maja's slip)
function countWithSpaces([e, n]) { return EPISODES[e - 1].replace(/[^\p{L} ]/gu, '')[n - 1]?.toUpperCase(); }

// ---------- Maja's study box: why Søndre Campus, and what 22·0·11 and 7 mean ----------
const SCHEDULE = `<div class="d16-card"><div class="d16-ku">KØBENHAVNS UNIVERSITET</div><div class="d16-card-b"><div class="d16-face"></div><div><b>Maja Sander Lund</b><br>Studerende · Det Humanistiske Fakultet<br>Søndre Campus, Amager<br><small>Gyldigt til 31-08-2019</small></div></div></div>
  <div class="d16-skema"><div class="d16-skema-h">Skema · forår 2017</div>
    <div><span>Man</span><span>Kildekritik og interviewteknik</span><span>22.1.47</span></div>
    <div><span>Tir</span><span>Fortælling og fakta</span><span>15.2.08</span></div>
    <div><span>Ons</span><span>Læsedag · studiebiblioteket</span><span>22.0.11 ♥</span></div>
    <div><span>Tor</span><span>Podcast-værksted</span><span>4.2.02</span></div>
    <div class="d16-skema-n">Lokalenumre: bygning . etage . lokale (etage 0 = stuen)</div>
    <div class="d16-skema-p">22.0.11 = Studiebiblioteket. "Min plads: bag reol 7, ved vinduet. Ingen finder mig her 🙂"</div></div>`;

async function boxes(ctx) {
  if (!f('decode')) return sayT(null, 'Flyttekasser mærket "SANDBY 1", "SANDBY 2" og "SANDBY – IKKE ÅBN". Bagest står en mindre kasse med et klistermærke: "KU". Du har ikke brug for den lige nu.');
  if (f('read')) { await ui.message('Majas studiekasse', SCHEDULE, 'Luk'); if (today() && !f('end')) await finish(ctx); return true; }
  if (!f('box')) {
    await ui.talk([
      [null, 'Du skubber Sandby-kasserne til side. Bagest står en lille, støvet kasse med et klistermærke: "KU".'],
      [null, 'Indeni: gamle kompendier med gule overstregninger, en kop med "JOURNALISTIK ER AT STILLE ET SPØRGSMÅL MERE" – og en plastiklomme.'],
    ]);
    sfx('paper');
    await ui.message('Majas studiekasse', `${SCHEDULE}<p>Hendes studiekort fra Københavns Universitet. Og hendes skema fra 2017. <b>"Kildekritik og interviewteknik"</b> – her lærte hun at stille spørgsmål.</p>`, 'Det er dér');
    set('box');
  }
  return read(ctx);
}

// two questions: what is 22·0·11, and what is 7?
async function read(ctx) {
  const Q = [
    ['Sedlen siger: SØNDRE CAMPUS / 22·0·11 / 7. Hvad er 22·0·11?', ['Et telefonnummer', 'En dato: den 22., klokken 0:11', 'Bygning 22, stuen, lokale 11'], 2,
      'Bygning 22, etage 0, lokale 11. Studiebiblioteket. Hendes "læsedag ♥".', 'Kig på skemaet. Hvordan skriver universitetet sine lokaler?'],
    ['Og det sidste tal, 7?', ['Afsnit 7 af podcasten', 'Reol nummer 7 i studiebiblioteket', 'Klokken syv'], 1,
      '"Min plads: bag reol 7, ved vinduet. Ingen finder mig her." Det er dér, hun har gemt kopien.', 'Maja har skrevet noget nederst på skemaet. Om sin faste plads.'],
  ];
  for (const [q, o, a, yes, no] of Q) {
    for (;;) {
      const c = await ui.choose(null, q, o);
      if (c === a) { sfx('clue'); await ui.say(N(), yes); break; }
      sfx('wrong'); await ui.say(N(), no);
      await ui.message('Majas skema', SCHEDULE, 'Tilbage');
    }
  }
  set('read');
  return finish(ctx);
}

// ---------- Krogh: tomorrow, Søndre Campus ----------
async function finish(ctx) {
  if (!today()) return true;
  sfx('ring');
  await ui.talk([
    [null, '📱 Du ringer til Krogh.'],
    [N(), 'Jeg har knækket Majas kode. Søndre Campus. Bygning 22, stuen, lokale 11. Studiebiblioteket. Reol 7.'],
    [BOSS, '… Afsnit og bogstaver. Den pige. Hun burde have været efterforsker.', 'birgitte'],
    [BOSS, 'Biblioteket er lukket nu. Jeg ringer til universitetet i morgen tidlig, så de lukker dig ind i morgen aften. Du fortæller ikke nogen, hvor du skal hen. Heller ikke på stationen.', 'birgitte'],
    [N(), 'Og Rask?'],
    [BOSS, 'Jeg har bedt om en kendelse til hans carport. Dommeren har den stadig. "Et billede af en presenning" er åbenbart ikke nok.', 'birgitte'],
    [BOSS, `Godt arbejde, ${N()}. Gå hjem og sov. Det er jo kun tyve skridt.`, 'birgitte'],
  ]);
  set('end');
  await ctx.startLevel();
  return true;
}
export async function level() { return true; }

export const CLUE = {
  day: 16,
  title: 'Koden',
  text: 'Majas seddel var skrevet med hendes egne afsnit: første tal er afsnittet, andet tal er bogstavet i titlen (uden mellemrum). Den siger SØNDRE CAMPUS / 22·0·11 / 7: Københavns Universitet på Amager, bygning 22, stuen, lokale 11 – studiebiblioteket – reol 7. Maja læste der. "Den ligger, hvor jeg lærte at stille spørgsmål." Kopien af optagelsen må ligge dér.',
};

export async function afterSolve() {
  await ui.talk([
    [null, '📱 En sms fra Henrik Bach:'],
    [HB, '"Krogh siger, du har siddet i Majas kælder hele aftenen. Fik du noget ud af de tal? Hvis du har brug for et par ekstra øjne, så sig til. Vær forsigtig. – H."', 'henrik'],
    [N(), 'Krogh sagde: ikke nogen. Du lægger telefonen væk uden at svare. Det kan vente til i morgen.'],
  ]);
}
export async function afterBag() {
  await ui.say(null, `Du lægger den nye nøgle under måtten, som Jørn sagde. ${D()} er allerede på vej op ad trappen til nummer 10. I morgen: Søndre Campus.`);
}
export function recapHtml() {
  return `${noteHtml(ANSWER)}<p>SØNDRE CAMPUS · bygning 22, stuen, lokale 11 · reol 7</p>`;
}

