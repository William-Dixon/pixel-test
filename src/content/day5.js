// DAY 5 · Rigshospitalet · "Nattevagten"
// Emil says he was on shift all night. The head nurse hands over three logs (key cards,
// the patient journal and the parking barrier). Level: find the gap and the faked journal note.
// Truth (revealed on day 13): Emil drove to Frederiksberg to pick up an engagement ring.
import { ui } from '../ui.js';
import { state, flag, setFlag } from '../state.js';

const N = () => state.name || 'kriminalassistent';
const EMIL = 'Emil Holt';
const HANNE = 'Hanne Lind (afdelingssygeplejerske)';

export const NPCS = {
  outside: [],
  inside: [
    { id: 'emil', name: EMIL, x: 4, y: 3, dir: 'down' },
    { id: 'hanne', name: HANNE, x: 15, y: 7, dir: 'down' },
  ],
};
export const ALL_FLAGS = ['d5_emil', 'd5_hanne', 'd5_henrik'];

// ---------- the logs ----------
const CARD = [
  ['20:52', 'Personaleindgang Nord', 'E. Holt', 'IND'],
  ['21:03', 'Afsnit 4131', 'E. Holt', ''],
  ['21:47', 'Medicinrum', 'H. Lind', ''],
  ['22:04', 'Afsnit 4131', 'E. Holt', ''],
  ['22:15', 'Personaleindgang Nord', 'E. Holt', 'UD'],
  ['22:31', 'Medicinrum', 'H. Lind', ''],
  ['23:05', 'Medicinrum', 'H. Lind', ''],
  ['23:38', 'Afsnit 4131', 'H. Lind', ''],
  ['00:12', 'Personaleindgang Syd', 'J. Lund (portør)', 'IND'],
  ['00:30', 'Personaleindgang Nord', 'E. Holt', 'IND'],
  ['00:33', 'Afsnit 4131', 'E. Holt', ''],
  ['02:15', 'Medicinrum', 'E. Holt', ''],
];
const EPJ = [
  ['21:10', 'Stue 3', 'Indlæggelse – notat', ''],
  ['21:44', 'Stue 5', 'Ordination', ''],
  ['22:09', 'Stue 7', 'Notat', ''],
  ['00:41', 'Stue 7', 'Notat', 'tidspunkt angivet: 23:10'],
  ['00:52', 'Stue 2', 'Ordination', ''],
  ['01:30', 'Stue 3', 'Notat', ''],
];
const PARK = [
  ['20:44', 'IND', 'DK 33 019', 'E. Holt'],
  ['21:15', 'UD', 'AB 81 204', 'A. Brix'],
  ['22:18', 'UD', 'DK 33 019', 'E. Holt'],
  ['00:24', 'IND', 'DK 33 019', 'E. Holt'],
  ['06:58', 'IND', 'AB 81 204', 'A. Brix'],
];

const QUESTIONS = [
  { q: 'Hvornår gik Emil ud ad personaleudgangen?', options: ['kl. 22:04', 'kl. 22:15', 'kl. 22:18', 'kl. 23:12'], answer: 1 },
  { q: 'Hvordan forlod han hospitalet?', options: ['Til fods', 'I sin egen bil', 'I en ambulance', 'I en taxa'], answer: 1 },
  { q: 'Hvornår kom han ind ad døren igen?', options: ['kl. 00:24', 'kl. 00:30', 'kl. 00:33', 'kl. 00:41'], answer: 1 },
  { q: 'Journalnotatet på stue 7 "kl. 23:10" – hvad er der galt med det?', options: ['Det er skrevet af Hanne', 'Det blev skrevet bagefter, kl. 00:41', 'Det er fra en anden nat', 'Der er intet galt'], answer: 1 },
];

export async function interact(id, api) {
  const solved = !!state.solved[5];

  if (id === 'emil') {
    if (solved) { await ui.say(EMIL, 'Jeg har ikke gjort Maja noget. Det må du tro på. Find hende. Bare find hende.', 'emil'); return true; }
    if (!flag('d5_emil')) {
      await ui.talk([
        [EMIL, `Er du ${N()}? Emil. Undskyld, jeg har ikke sovet siden mandag. De har givet mig fri, men jeg kan ikke være derhjemme.`, 'emil'],
        [EMIL, 'Jeg har overnattet hos min bror. Lejligheden er så stille uden hende.', 'emil'],
        [EMIL, 'Mandag havde jeg nattevagt. 21 til 7. Jeg var her hele natten – spørg hvem som helst.', 'emil'],
        [EMIL, 'Da hun skrev "Tager snart hjem" kl. 23:12, var jeg inde hos en patient på stue 7. Jeg læste den først bagefter.', 'emil'],
        [EMIL, 'Hvis jeg bare havde ringet til hende...', 'emil'],
      ]);
      setFlag('d5_emil');
      ui.toast('Nyt mål: Tjek Emils alibi hos afdelingssygeplejersken', 5000);
    } else {
      await ui.say(EMIL, 'Stue 7. Hele tiden. Hanne kan bekræfte det.', 'emil');
    }
    return true;
  }

  if (id === 'hanne') {
    if (solved) { await ui.say(HANNE, 'Emil er en god læge. Jeg håber, der er en forklaring.', 'hanne'); return true; }
    if (!flag('d5_emil')) { await ui.say(HANNE, 'Hvis du leder efter Emil, sidder han i personalestuen. Han burde tage hjem og sove.', 'hanne'); return true; }
    if (!flag('d5_hanne')) {
      await ui.talk([
        [HANNE, 'Hanne Lind. Jeg havde vagten sammen med Emil mandag.', 'hanne'],
        [HANNE, 'Var han her hele natten? Det... tror jeg. Det var en travl nat. Man ser ikke hinanden hele tiden.', 'hanne'],
        [HANNE, 'Men systemerne lyver ikke. Jeg har printet tre logs til dig: nøglekortene, patientjournalen og bommen i P-kælderen.', 'hanne'],
      ]);
      setFlag('d5_hanne');
    }
    await ui.say(HANNE, 'Værsgo. Se selv.', 'hanne');
    await api.startLevel();
    return true;
  }
  return false;
}

// ---------- LEVEL 5: the logs ----------
const table = (head, rows, mark) => `<table class="log"><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r, i) => `<tr data-r="${i}" class="${mark(r) ? 'hl-able' : ''}">${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

export function level() {
  return new Promise((resolve) => {
    const m = ui.modal(`
      <h2>Rigshospitalet · Logs for natten 30/11 – 1/12</h2>
      <div class="sub">Vagtplan: <b>E. Holt</b> og <b>H. Lind</b>, nattevagt 21:00–07:00. Emils forklaring: "Jeg var her hele natten. Kl. 23:12 var jeg på stue 7."<br>Tip: Klik på en linje for at markere den med gul overstregningstusch.</div>
      <div class="logs">
        <div class="log-tabs"><button class="cf-tab on" data-t="0">Nøglekort</button><button class="cf-tab" data-t="1">Patientjournal (EHO)</button><button class="cf-tab" data-t="2">P-kælder, bom</button></div>
        <div class="log-doc" data-t="0">${table(['Tid', 'Dør', 'Kort', ''], CARD, () => true)}</div>
        <div class="log-doc hidden" data-t="1">${table(['Oprettet', 'Stue', 'Handling', 'Note'], EPJ, () => true)}</div>
        <div class="log-doc hidden" data-t="2">${table(['Tid', 'Retning', 'Nummerplade', 'Ejer'], PARK, () => true)}</div>
      </div>
      <div class="cf-form d5-form">
        ${QUESTIONS.map((q, i) => `<label>${q.q}</label><select data-i="${i}"><option value="">– Vælg –</option>${q.options.map((o, j) => `<option value="${j}">${o}</option>`).join('')}</select>`).join('')}
        <div class="cf-feedback"></div>
        <div class="row"><button class="btn ghost close">Luk</button><button class="btn send">Konfrontér Emil</button></div>
      </div>`, 'casefile');
    const box = m.box;
    box.addEventListener('keydown', (e) => e.stopPropagation());
    box.querySelectorAll('.log-tabs .cf-tab').forEach((b) => {
      b.onclick = () => {
        box.querySelectorAll('.log-tabs .cf-tab').forEach((x) => x.classList.toggle('on', x === b));
        box.querySelectorAll('.log-doc').forEach((d) => d.classList.toggle('hidden', d.dataset.t !== b.dataset.t));
      };
    });
    box.querySelectorAll('.log tr[data-r]').forEach((tr) => { tr.onclick = () => tr.classList.toggle('hl'); });
    box.querySelector('.close').onclick = () => { m.close(); resolve(false); };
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
      if (right === QUESTIONS.length) { m.close(); resolve(true); return; }
      fb.innerHTML = `Hanne kigger med: "${right} af ${QUESTIONS.length} passer.${tries >= 2 ? ' Jeg har markeret dem, der ikke gør.' : ' Sammenlign tiderne på tværs af de tre logs.'}"`;
    };
  });
}

export function recapHtml() {
  return '<p>Nøglekort: UD 22:15, IND 00:30. Bilen DK 33 019: ud 22:18, ind 00:24. Journalnotat "kl. 23:10" oprettet kl. 00:41.</p>';
}

export const CLUE = {
  day: 5,
  title: 'Nattevagten',
  text: 'Emil gik ud ad personaleudgangen kl. 22:15 og kørte væk i sin bil (DK 33 019). Tilbage kl. 00:30. Journalnotatet "kl. 23:10" blev skrevet bagefter, kl. 00:41. Han løj – og vil ikke sige, hvor han var.',
};

export async function afterSolve() {
  await ui.talk([
    [null, 'Du lægger de tre print foran Emil i personalestuen.'],
    [EMIL, '...', 'emil'],
    [EMIL, 'Okay. Jeg var ude. Bare et par timer. Men det har intet med Maja at gøre.', 'emil'],
    [EMIL, 'Notatet? Jeg skrev det bagefter, så ingen ville opdage, at jeg havde været væk. Det er dumt, jeg ved det.', 'emil'],
    [EMIL, 'Hvor jeg var? Det... kan jeg ikke sige. Ikke endnu. Du må stole på mig.', 'emil'],
    [null, 'Han kigger ned i gulvet. Han lyver ikke længere – men han siger heller ikke sandheden.'],
  ]);
}

export async function afterBag() {
  await ui.talk([
    [null, '📱 En sms fra Henrik Bach:'],
    ['Henrik Bach', '"Kæresten løj om sin nattevagt? Så er der noget, han ikke vil have, du ved. Hold øje med ham. – H."', 'henrik'],
    [null, 'Emil løj. Og han er ikke den eneste, der skjuler noget: Majas laptop er stadig væk.'],
    [null, 'I morgen tager du til Royal Arena. Sofie vil mødes dér – hun siger, hun var til koncert, aftenen efter Maja forsvandt.'],
  ]);
  setFlag('d5_henrik');
}
