// DAY 3 · H.C. Andersens Boulevard · "Festen på taget"
// The guests from Monday's party are back on Sofie's roof. Nobody remembers much,
// but each of them (plus the hot-dog man down on the street) remembers ONE thing.
// The level is a classic logic grid: who stood where at 23:40, and when did they go home?
// The answer tells you who stood next to Maja (and heard the call) and who left right after her.
import { ui } from '../ui.js';
import { state, flag, setFlag, save } from '../state.js';

const N = () => state.name || 'kriminalassistent';
const SOFIE = 'Sofie Dam';
const BENT = 'Bent (pølsemand)';

// ✏️ The four guests. Changing a name here changes it everywhere (dialogue, statements, grid).
// Their looks are in art.js → PEOPLE (jasmina, laura, lea, william).
export const GUESTS = {
  jasmina: { name: 'Jasmina' },
  laura: { name: 'Laura' },
  lea: { name: 'Lea' },
  william: { name: 'William' },
};
const J = GUESTS.jasmina.name, LA = GUESTS.laura.name, LE = GUESTS.lea.name, W = GUESTS.william.name;
const ORDER = ['jasmina', 'laura', 'lea', 'william'];

export const SPOTS = ['Baren', 'DJ-pulten', 'Varmelampen', 'Rækværket'];
export const TIMES = ['23:45', '00:15', '00:50', '01:30'];
// [spot, time] per guest. (Checked: these six statements give exactly one solution, and every one is needed.)
const SOLUTION = { jasmina: [3, 2], laura: [0, 3], lea: [2, 0], william: [1, 1] };

// What everyone knows from the start (shown above the statements in the grid)
const FACTS = [
  'Kl. 23:40 stod Maja ved <b>rækværket</b>, da telefonen ringede. Kl. 23:41 gik hun ud ad hoveddøren.',
  'Hoveddøren logger, når den åbnes indefra. Efter Maja: <b>23:45, 00:15, 00:50 og 01:30</b> – én gæst hver gang.',
  'Kl. 23:40 stod hver gæst ét af fire steder: baren, DJ-pulten, varmelampen eller rækværket. Aldrig to samme sted.',
];

// The six statements (key = who said it). Each is collected by talking to that person.
export const STATEMENTS = {
  sofie: { who: SOFIE, text: 'Den, der stod ved varmelampen, gik hjem før alle de andre gæster – få minutter efter Maja. Hvem det var? Alle havde hætten oppe.' },
  jasmina: { who: J, text: `Den, der stod ved DJ-pulten, tog hjem kl. 00:15 – musikken stoppede lige da. Og det var ikke mig, der stod der.` },
  laura: { who: LA, text: 'Jeg var den sidste, der gik. Nogen skulle jo hjælpe Sofie med at bære flaskerne ned.' },
  lea: { who: LE, text: 'Kl. 23:40 stod jeg hverken ved baren eller ved DJ-pulten. Det er jeg helt sikker på.' },
  william: { who: W, text: `Jeg tog hjem før ${J}. ${J} var stadig heroppe, da jeg sagde farvel.` },
  poelse: { who: BENT, text: 'En af gæsterne stod ved rækværket og råbte ned efter to hotdogs. Kom selv ned og hentede dem på vej hjem. Der var stadig folk deroppe bagefter – jeg kunne høre dem grine.' },
};
const TOTAL = Object.keys(STATEMENTS).length;
const got = () => Object.keys(STATEMENTS).filter((k) => flag('d3_st_' + k));

export const NPCS = {
  outside: [
    { id: 'poelse', name: BENT, x: 22, y: 5, dir: 'left' },
  ],
  inside: [
    { id: 'sofie', name: SOFIE, x: 12, y: 9, dir: 'left' },
    { id: 'jasmina', name: J, x: 5, y: 9, dir: 'right' },
    { id: 'laura', name: LA, x: 6, y: 8, dir: 'down' },
    { id: 'lea', name: LE, x: 13, y: 8, dir: 'down' },
    { id: 'william', name: W, x: 14, y: 9, dir: 'left' },
  ],
};

// every flag day 3 can set (used by the 'all solved' test build)
export const ALL_FLAGS = ['d3_started', 'd3_sms', 'd3_greycar', ...Object.keys(STATEMENTS).map((k) => 'd3_st_' + k)];

// a small counter in the corner while collecting statements
function counter() {
  let el = document.getElementById('d3-counter');
  if (!flag('d3_started') || state.solved[3]) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'd3-counter'; el.className = 'search-counter'; document.getElementById('ui').append(el); }
  el.innerHTML = `📝 Udsagn: <b>${got().length} / ${TOTAL}</b>`;
}
export function onEnter() { counter(); }

// note down a statement; Henrik texts after the third one
async function note(key) {
  if (flag('d3_st_' + key)) return;
  setFlag('d3_st_' + key);
  counter();
  if (flag('d3_started')) ui.toast(`Udsagn noteret (${got().length} / ${TOTAL})`);
  if (got().length === 3 && !flag('d3_sms')) {
    setFlag('d3_sms');
    await ui.talk([
      [null, '📱 Din telefon summer. En sms fra Henrik Bach:'],
      ['Henrik Bach', '"Hvordan går det på taget? Spørg gæsterne, om de så en ældre mand med gråt hår nede på gaden. Torben Kjær har gråt hår. Bare en tanke. – H."', 'henrik'],
    ]);
  }
  if (got().length === TOTAL) ui.toast('Alle udsagn er noteret. Gå tilbage til Sofie.', 5000);
}

// what each guest says the first time (before the statement)
const INTRO = {
  jasmina: [
    [J, `Hej. ${J} – jeg har kendt Maja siden gymnasiet. Hun er den modigste person, jeg kender.`],
    [J, 'Hvor jeg stod kl. 23:40? Ærligt, jeg ved det ikke. Jeg kiggede mest på julelysene i Tivoli. Men én ting husker jeg:'],
  ],
  laura: [
    [LA, `${LA}. Jeg mixer lyden på "Kolde Spor". Maja kalder mig "ørerne".`],
    [LA, 'Jeg havde ikke styr på klokken den aften. Men slutningen husker jeg:'],
  ],
  lea: [
    [LE, `${LE}, jeg bor på fjerde sal. Sofie inviterede mig, så jeg ikke ville klage over larmen. Smart, ikke?`],
    [LE, 'Jeg frøs hele aftenen, og jeg aner ikke, hvornår jeg gik hjem. Men det her ved jeg:'],
  ],
  william: [
    [W, `${W}. Maja og jeg lavede vores første podcast sammen på studiet. Den havde tre lyttere – og den ene var min mor.`],
    [W, 'Jeg var mere optaget af musikken end af klokken. Men jeg ved da det her:'],
  ],
};
const AGAIN = {
  jasmina: 'Jeg håber virkelig, hun har det godt. Find hende.',
  laura: 'Hvis du skal bruge lydfilerne fra podcasten, så sig til. Jeg har det hele.',
  lea: 'Jeg skulle have taget en tykkere jakke på. Igen i dag.',
  william: 'Hun ville have hadet, at festen sluttede sådan her. Hun elsker en god slutning.',
};

export async function interact(id, api) {
  const solved = !!state.solved[3];
  counter();

  if (id === 'sofie') {
    if (solved) {
      await ui.say(SOFIE, 'Nørrebro St.... Jeg skulle have fulgt hende ned. Find hende, ikke?', 'sofie');
    } else if (!flag('d3_started')) {
      await ui.talk([
        [SOFIE, `Du må være ${N()}. Sofie Dam. Velkommen på taget – eller det, der er tilbage af festen.`, 'sofie'],
        [SOFIE, `Krogh bad mig samle gæsterne igen. ${J}, ${LA}, ${LE} og ${W}. De var her alle sammen mandag aften.`, 'sofie'],
        [SOFIE, 'Problemet er, at ingen kan huske ret meget. Det regnede, vi havde drukket, og alle havde hætten oppe.', 'sofie'],
        [SOFIE, 'Men én ting ved jeg: Maja stod ved rækværket ud mod boulevarden, da telefonen ringede kl. 23:40. Så løb hun.', 'sofie'],
        [SOFIE, 'Hvis vi finder ud af, hvem der stod ved siden af hende – og hvem der gik lige efter hende – så har vi måske et vidne.', 'sofie'],
        [SOFIE, 'Hoveddøren logger, når nogen går ud. 23:41 var Maja. Bagefter: 23:45, 00:15, 00:50 og 01:30. Én gæst hver gang.', 'sofie'],
        [SOFIE, 'Og bare rolig: politiet bad os holde tæt om festen. Ingen af os har sagt et ord til nogen. Heller ikke til pressen.', 'sofie'],
        [SOFIE, 'Det eneste, jeg selv husker, er det her:', 'sofie'],
        [SOFIE, `"${STATEMENTS.sofie.text}"`, 'sofie'],
      ]);
      setFlag('d3_started');
      await note('sofie');
      counter();
      ui.toast('Nyt mål: Tal med de fire gæster og noter, hvad de husker (E)', 5000);
    } else if (got().length < TOTAL) {
      const guestsLeft = ORDER.filter((k) => !flag('d3_st_' + k)).map((k) => GUESTS[k].name);
      const hint = guestsLeft.length
        ? `Du mangler stadig at tale med ${guestsLeft.join(' og ')}.`
        : 'Har du talt med pølsemanden nede på fortovet? Han står der hver aften og kan se lige op på taget.';
      await ui.say(SOFIE, `${got().length} af ${TOTAL} udsagn. ${hint}`, 'sofie');
    } else {
      await ui.say(SOFIE, 'Det var alle seks. Kom, sæt dig ved højbordet, så lægger vi puslespillet.', 'sofie');
      await api.startLevel();
    }
    return true;
  }

  if (GUESTS[id]) {
    const name = GUESTS[id].name;
    if (solved || flag('d3_st_' + id)) { await ui.say(name, AGAIN[id], id); return true; }
    if (!flag('d3_started')) { await ui.say(name, 'Har du talt med Sofie? Hun har styr på det her. Det er jo hendes tag.', id); return true; }
    await ui.talk([...INTRO[id].map(([w, t]) => [w, t, id]), [name, `"${STATEMENTS[id].text}"`, id]]);
    await note(id);
    return true;
  }

  if (id === 'poelse') {
    if (solved) { await ui.say(BENT, 'En fransk hotdog? Nej, du er på arbejde. Held og lykke, betjent.', 'poelse'); return true; }
    if (flag('d3_st_poelse')) { await ui.say(BENT, 'Den grå bil holdt lige dér, i busbanen. Kl. 23:41 var den væk.', 'poelse'); return true; }
    await ui.talk([
      [BENT, 'Hva\' skulle det være? Nå, politi. Bent. Jeg har stået her i 22 år.', 'poelse'],
      [BENT, 'Mandag aften? Der var fest deroppe på taget – man kunne høre det helt herned.', 'poelse'],
      [BENT, `"${STATEMENTS.poelse.text}"`, 'poelse'],
      [BENT, 'Og så en ting mere. Der holdt en grå stationcar i busbanen fra halv tolv. En ældre fyr bag rattet, med telefonen for øret.', 'poelse'],
      [BENT, 'Han kørte kl. 23:41 – bussen dyttede ad ham. Lige bagefter kom en pige i grøn regnfrakke løbende ud ad døren.', 'poelse'],
    ]);
    setFlag('d3_greycar');
    await note('poelse');
    return true;
  }

  if (id === 'railing' && flag('d3_started') && !solved) {
    await ui.say(null, 'Her stod Maja, da telefonen ringede. Man kan se lige ned på busbanen – og på pølsevognen.');
    return true;
  }
  return false; // ordinary objects: the place's default text
}

// ---------- LEVEL 3: the logic grid ----------
// marks: key "sub:row:col" → 1 = ✗, 2 = ✓. Subgrids: gs (guest × spot), gt (guest × time), ts (time × spot).
const HINTS = [
  `${LA} siger selv, at ${LA} gik sidst. Sæt ✓ ved ${LA} / 01:30.`,
  `Den ved DJ-pulten gik 00:15, den ved varmelampen 23:45, og den ved rækværket gik ikke sidst. Hvor kan ${LA} så have stået?`,
  `${W} gik før ${J}, så ${J} kan ikke være gået kl. 23:45. ${J} stod heller ikke ved DJ-pulten. Hvad er der så tilbage?`,
];

export function level() {
  return new Promise((resolve) => {
    const marks = state.d3grid || (state.d3grid = {});
    const short = ['Baren', 'DJ-pult', 'Varme', 'Ræk&shy;værk'];
    const cell = (sub, r, c) => `<td class="lg-c" data-k="${sub}:${r}:${c}"></td>`;
    const head = `<tr><th></th>${short.map((s) => `<th class="lg-h"><span>${s}</span></th>`).join('')}${TIMES.map((t) => `<th class="lg-h"><span>${t}</span></th>`).join('')}</tr>`;
    const guestRows = ORDER.map((g, r) => `<tr><th class="lg-r">${GUESTS[g].name}</th>${[0, 1, 2, 3].map((c) => cell('gs', r, c)).join('')}${[0, 1, 2, 3].map((c) => cell('gt', r, c)).join('')}</tr>`).join('');
    const timeRows = TIMES.map((t, r) => `<tr><th class="lg-r">${t}</th>${[0, 1, 2, 3].map((c) => cell('ts', r, c)).join('')}<td colspan="4" class="lg-blank"></td></tr>`).join('');
    const m = ui.modal(`
      <h2>Festen på taget · Hvem stod hvor?</h2>
      <div class="sub">Tryk på et felt: én gang = ✗ (umuligt), to gange = ✓ (sådan var det), tre gange = tomt igen.</div>
      <div class="d3">
        <div class="d3-gridwrap">
          <table class="lg">
            <tr><th></th><th colspan="4" class="lg-cat">Stod kl. 23:40</th><th colspan="4" class="lg-cat">Gik hjem kl.</th></tr>
            ${head}${guestRows}
            <tr class="lg-gap"><td colspan="9"></td></tr>
            ${timeRows}
          </table>
        </div>
        <div class="d3-notes">
          <div class="d3-facts">${FACTS.map((f) => `<p>${f}</p>`).join('')}</div>
          ${Object.values(STATEMENTS).map((s) => `<div class="d3-st"><b>${s.who}:</b> "${s.text}"</div>`).join('')}
        </div>
      </div>
      <div class="cf-feedback"></div>
      <div class="row"><button class="btn ghost close">Luk</button><button class="btn ghost clear">Ryd</button><button class="btn ghost hint">Hint</button><button class="btn send">Aflever</button></div>`, 'logic');
    const box = m.box, fb = box.querySelector('.cf-feedback');
    box.addEventListener('keydown', (e) => e.stopPropagation());

    const render = () => {
      box.querySelectorAll('.lg-c').forEach((td) => {
        const k = td.dataset.k, v = marks[k] || 0;
        const [sub, r, c] = k.split(':');
        // an empty cell shows a faint ✗ when its row or column (in the same block) already has a ✓
        let auto = false;
        if (!v) for (let i = 0; i < 4; i++) if (marks[`${sub}:${r}:${i}`] === 2 || marks[`${sub}:${i}:${c}`] === 2) auto = true;
        td.className = 'lg-c' + (v === 2 ? ' ok' : v === 1 ? ' x' : auto ? ' auto' : '') + (td.dataset.wrong ? ' wrong' : '');
        td.textContent = v === 2 ? '✓' : v === 1 || auto ? '✗' : '';
      });
    };
    box.querySelectorAll('.lg-c').forEach((td) => {
      td.onclick = () => {
        const k = td.dataset.k;
        marks[k] = ((marks[k] || 0) + 1) % 3;
        if (!marks[k]) delete marks[k];
        box.querySelectorAll('[data-wrong]').forEach((e) => delete e.dataset.wrong);
        save(); render();
      };
    });
    render();

    let hintN = 0, tries = 0;
    box.querySelector('.hint').onclick = () => {
      fb.innerHTML = `💡 ${HINTS[Math.min(hintN, HINTS.length - 1)]}${hintN < HINTS.length - 1 ? ' <span style="color:var(--muted)">(tryk igen for et hint mere)</span>' : ''}`;
      hintN++;
    };
    box.querySelector('.clear').onclick = () => {
      if (!box.querySelector('.clear').dataset.sure) { box.querySelector('.clear').dataset.sure = 1; box.querySelector('.clear').textContent = 'Sikker?'; return; }
      for (const k of Object.keys(marks)) delete marks[k];
      box.querySelector('.clear').textContent = 'Ryd'; delete box.querySelector('.clear').dataset.sure;
      save(); render(); fb.textContent = '';
    };
    box.querySelector('.close').onclick = () => { m.close(); resolve(false); };
    box.querySelector('.send').onclick = () => {
      // each guest needs exactly one ✓ for spot and one for time
      const pick = (sub, r) => { const c = [0, 1, 2, 3].filter((i) => marks[`${sub}:${r}:${i}`] === 2); return c.length === 1 ? c[0] : null; };
      const answer = ORDER.map((g, r) => [pick('gs', r), pick('gt', r)]);
      if (answer.some(([s, t]) => s === null || t === null)) {
        fb.innerHTML = 'Sæt præcis ét ✓ for hver gæst – både hvor de stod, og hvornår de gik.';
        return;
      }
      tries++;
      let right = 0;
      ORDER.forEach((g, r) => {
        [0, 1].forEach((i) => {
          const ok = answer[r][i] === SOLUTION[g][i];
          if (ok) right++;
          else if (tries >= 2) box.querySelector(`[data-k="${i ? 'gt' : 'gs'}:${r}:${answer[r][i]}"]`).dataset.wrong = 1;
        });
      });
      if (right === 8) { delete state.d3grid; save(); m.close(); resolve(true); return; }
      render();
      fb.innerHTML = `Sofie kigger med: "${right} af 8 passer.${tries >= 2 ? ' Jeg har markeret dem, der ikke passer.' : ' Læs udsagnene igen – ét ad gangen.'}"`;
    };
  });
}

// shown when coming back to the roof after the day is solved
export function recapHtml() {
  return `<p>Udsagnene fra festen:</p><ul class="recap-list one">${Object.values(STATEMENTS).map((s) => `<li><b>${s.who}:</b> ${s.text}</li>`).join('')}</ul>`;
}

export const CLUE = {
  day: 3,
  title: 'Festen på taget',
  text: `Kl. 23:40 stod Maja ved rækværket. ${J} hørte hende sige i telefonen: "Nørrebro St. Om et kvarter." ${LE} så hende gå alene ned i metroen ved Rådhuspladsen kl. 23:45. En grå stationcar holdt i busbanen og kørte kl. 23:41.`,
};

export async function afterSolve() {
  counter();
  await ui.talk([
    [null, 'Brikkerne falder på plads.'],
    [null, `${J} stod ved rækværket – lige ved siden af Maja, da telefonen ringede. ${LE} stod ved varmelampen og gik kl. 23:45. Fire minutter efter Maja.`],
    [J, 'Ved rækværket... ja. Nu kan jeg se det for mig. Maja stod lige ved siden af mig med telefonen for øret.', 'jasmina'],
    [J, 'Hun sagde næsten ingenting. Bare: "Nu? ... Okay. Nørrebro St. Om et kvarter." Så lagde hun på og løb.', 'jasmina'],
    [LE, 'Og jeg gik lige efter hende! Hun var allerede over boulevarden og løb ned i metroen ved Rådhuspladsen. Alene, i Sofies grønne regnfrakke.', 'lea'],
    [LE, 'Jeg tænkte bare, at hun skulle nå toget. Cityringen kører jo lige til Nørrebro.', 'lea'],
    [SOFIE, 'Nørrebro St.? Det er dér, hun skifter til S-toget hjem til NV. Men hvem mødes man med på en station ved midnat?', 'sofie'],
  ]);
}

export async function afterBag() {
  await ui.talk([
    [null, 'Du står et øjeblik ved rækværket, hvor Maja stod. Nede på boulevarden er busbanen tom.'],
    [null, '📱 En sms fra Vicepolitiinspektør Krogh:'],
    ['Vicepolitiinspektør Krogh', '"Godt arbejde. Jeg har bestilt overvågningen fra Nørrebro St. Du gennemgår den i morgen."', 'birgitte'],
    [null, 'I morgen tager du til Nørrebro St.'],
  ]);
}
