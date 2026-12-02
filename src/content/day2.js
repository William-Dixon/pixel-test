// DAY 2 · Mågevej NV · "Lejligheden"
// Searching Maja's flat: 8 things that don't belong are hidden in the furniture.
// When all 8 are found, a short report (the level) sums up what they mean.
import { ui } from '../ui.js';
import { state, flag, setFlag } from '../state.js';
import { MINI } from './day2mini.js';

const N = () => state.name || 'kriminalassistent';
const COP = 'Betjent Hassan';
const NABO = 'Fru Holm (nabo)';

export const NPCS = {
  outside: [
    { id: 'nabo', name: NABO, x: 16, y: 5, dir: 'left' },
  ],
  inside: [
    { id: 'betjent', name: COP, x: 8, y: 9, dir: 'left' },
  ],
};

// The 8 hidden things. key = object id in places.js (maagevej → inside)
export const ITEMS = {
  calendar: {
    title: 'Kalenderen',
    text: 'Kattekalenderen i køkkenet. Under mandag d. 30. nov: "Release-fest hos Sofie 🎉". Fredag d. 27. nov har Maja skrevet med kuglepen og sat en tyk ring om: <b>"T. – Sandby 21:00"</b>. Og under tirsdag d. 1. dec, med små bogstaver: <b>"Snak med E. 😞"</b>',
  },
  desk: {
    title: 'En tom plads',
    text: 'Opladeren til en laptop sidder stadig i stikkontakten. Kablet ligger hen over bordet – til ingenting. <b>Majas laptop er væk.</b> Den var ikke i hendes taske på festen, siger rapporten. Der er ingen tegn på indbrud.<br><br>Ved døren hænger et lille nøglebræt med to kroge, mærket "M" og <b>"S"</b>. <b>S-krogen er tom.</b> Hvem har den nøgle?',
  },
  coats: {
    title: 'Et ukendt nøglebundt',
    text: 'I lommen på en gammel vinterjakke: et lille nøglebundt med en messingnøgle og et mærke, hvor der står <b>"K"</b>. Den passer ikke til hoveddøren – den er gammel og grov, <b>som til en gammel hængelås</b>. Hvad låser den op?',
  },
  shelf: {
    title: 'Et gammelt avisudklip',
    text: 'Gemt inde bag bøgerne: et gulnet udklip fra Sjællandske, juli 2006. <b>"Eftersøgningen af 17-årige Lotte Kjær indstillet efter tre døgn."</b> Nogen har tegnet en tyk ring om "tre døgn". Inde i udklippet ligger et falmet foto af en teenagepige med en lille pige på skuldrene: <i>"Lotte & Maja, Næstved 2005"</i>.',
  },
  night: {
    title: 'En anonym trussel',
    text: 'I skuffen i natbordet: en håndskrevet seddel uden afsender. <b>"Lad de døde hvile. Stop afsnit 48. Sidste advarsel."</b> Håndskriften er pæn og gammeldags – sådan skriver ingen længere. Den ligner hverken Majas, Emils eller Torbens skrift.',
  },
  table: {
    title: 'Et visitkort',
    text: 'Mellem posten på spisebordet: et visitkort. <b>"Torben Kjær · Kjær Ejendomme · Næstved"</b>. På bagsiden, med Majas skrift: <i>"Sandby Strand, fre. kl. 21 – kom alene"</i>.',
  },
  dresser: {
    title: 'Et knust fotografi',
    text: 'Under trøjerne i kommoden: et indrammet foto af Maja og Emil på en strand. Glasset er knust, som om nogen har smidt det på gulvet. Bag rammen sidder en krøllet seddel med Majas skrift: <b>"E. – vi bliver nødt til at snakke. Du lover og lover. Jeg kan ikke blive ved sådan her."</b>',
  },
  sofa: {
    title: 'Et manuskript',
    text: 'Stukket ned mellem sofapuderne: manuskriptet til <b>afsnit 48, "Sandheden om Sandby"</b>. Det er 11 sider. Sidste side er revet af – kun en flænge er tilbage. På papbagsiden står aftrykket af den: <i>"...hvem gav ordren om at stoppe eftersøgningen efter tre døgn? Han ved mere, end han si–"</i>',
  },
};
// Small pixel-style pictures of each find (shown under the description)
const pic = (body) => `<svg class="find-img" viewBox="0 0 80 50" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><rect width="80" height="50" fill="#141a26"/>${body}</svg>`;
const T = (x, y, size, fill, text, extra = '') => `<text x="${x}" y="${y}" font-family="VT323, monospace" font-size="${size}" fill="${fill}" ${extra}>${text}</text>`;
export const PICS = {
  calendar: pic(`
    <rect x="14" y="3" width="52" height="44" fill="#f1ead2"/><rect x="14" y="3" width="52" height="8" fill="#c0453f"/>
    ${T(25, 10, 7, '#f1ead2', 'NOV · DEC')}
    ${[0, 1, 2, 3, 4, 5, 6].map((c) => [0, 1, 2].map((r) => `<rect x="${17 + c * 7}" y="${14 + r * 6}" width="5" height="4" fill="#d9d1b8"/>`).join('')).join('')}
    <rect x="45" y="14" width="5" height="4" fill="#9fc0ea"/><ellipse cx="47.5" cy="16" rx="5" ry="4" fill="none" stroke="#2a5fd1" stroke-width="1"/>
    ${T(18, 38, 7, '#2a5fd1', 'T. – Sandby 21', 'font-style="italic"')}${T(18, 45, 6, '#555', 'Snak med E. :(', 'font-style="italic"')}`),
  desk: pic(`
    <rect x="0" y="18" width="80" height="32" fill="#3a2a1e"/><rect x="0" y="18" width="80" height="2" fill="#4f3a29"/>
    <rect x="12" y="24" width="30" height="18" fill="none" stroke="#ffffff55" stroke-dasharray="2 2"/>
    ${T(16, 35, 7, '#ffffff66', 'laptop?')}
    <rect x="62" y="4" width="8" height="10" fill="#c9cdd3"/><rect x="64" y="7" width="1" height="3" fill="#333"/><rect x="67" y="7" width="1" height="3" fill="#333"/>
    <rect x="58" y="22" width="9" height="6" fill="#1b1d24"/><rect x="62" y="14" width="2" height="8" fill="#111"/>
    <path d="M58 25 C 50 25, 50 36, 44 34" fill="none" stroke="#111" stroke-width="1.5"/>
    <rect x="4" y="2" width="26" height="13" fill="#6b4a2e"/>
    ${T(8, 8, 6, '#f1ead2', 'M')}${T(21, 8, 6, '#f1ead2', 'S')}
    <rect x="9" y="9" width="1" height="2" fill="#c9cdd3"/><rect x="22" y="9" width="1" height="2" fill="#c9cdd3"/>
    <rect x="8" y="11" width="3" height="3" fill="#d9b44a"/>`),
  coats: pic(`
    <circle cx="26" cy="24" r="8" fill="none" stroke="#c9cdd3" stroke-width="2"/>
    <rect x="32" y="22" width="22" height="4" fill="#d9b44a"/><rect x="31" y="20" width="6" height="8" fill="#d9b44a"/>
    <rect x="46" y="26" width="2" height="4" fill="#d9b44a"/><rect x="50" y="26" width="2" height="3" fill="#d9b44a"/><rect x="34" y="23" width="1" height="2" fill="#8a6a20"/>
    <rect x="12" y="30" width="12" height="9" fill="#e9e3d0"/><line x1="18" y1="30" x2="21" y2="25" stroke="#c9cdd3"/>
    ${T(15, 38, 10, '#1b1d24', 'K')}`),
  shelf: pic(`
    <g transform="rotate(-6 40 25)"><rect x="12" y="5" width="56" height="40" fill="#e3d6a6"/>
    ${T(15, 12, 7, '#2a2a2a', 'SJÆLLANDSKE · 2006')}
    <rect x="15" y="14" width="50" height="1" fill="#555"/>
    ${T(15, 22, 8, '#111', 'LOTTE (17):')}${T(15, 29, 8, '#111', 'eftersøgning')}${T(15, 36, 8, '#111', 'indstillet')}
    ${T(16, 43, 6, '#444', 'efter 3 døgn')}<ellipse cx="34" cy="41" rx="10" ry="4" fill="none" stroke="#c0302a" stroke-width="1"/></g>`),
  night: pic(`
    <rect x="8" y="4" width="64" height="42" fill="#f6f2e6"/>
    ${[12, 20, 28, 36].map((y) => `<rect x="11" y="${y + 1}" width="58" height="0.5" fill="#c9d4e6"/>`).join('')}
    ${T(12, 13, 7, '#1b1d24', 'Lad de døde hvile.', 'font-style="italic"')}
    ${T(12, 21, 7, '#1b1d24', 'Stop afsnit 48.', 'font-style="italic"')}
    ${T(12, 29, 7, '#8a2020', 'Sidste advarsel.', 'font-style="italic"')}`),
  table: pic(`
    <rect x="4" y="6" width="44" height="24" fill="#f6f2e6"/>
    ${T(7, 15, 7, '#1b1d24', 'TORBEN KJÆR')}${T(7, 22, 4.5, '#555', 'Kjær Ejendomme')}${T(7, 27, 4.5, '#555', 'Næstved')}
    <g transform="rotate(6 52 34)"><rect x="28" y="24" width="48" height="20" fill="#ece6d6"/>
    ${T(31, 33, 6, '#2a5fd1', 'Sandby, fre. kl. 21', 'font-style="italic"')}${T(31, 40, 6, '#2a5fd1', '– kom alene', 'font-style="italic"')}</g>`),
  dresser: pic(`
    <g transform="rotate(-5 30 25)"><rect x="8" y="5" width="40" height="34" fill="#6b4a2e"/><rect x="11" y="8" width="34" height="28" fill="#8fb4d0"/>
    <rect x="11" y="28" width="34" height="8" fill="#e3cf9a"/>
    <rect x="20" y="18" width="5" height="10" fill="#c75a5a"/><rect x="21" y="14" width="4" height="4" fill="#e9c09b"/><rect x="21" y="13" width="4" height="2" fill="#d9a441"/>
    <rect x="30" y="17" width="5" height="11" fill="#3f5f8a"/><rect x="31" y="13" width="4" height="4" fill="#e3b48f"/><rect x="31" y="12" width="4" height="2" fill="#4a3424"/>
    <path d="M14 10 L24 22 L19 34 M24 22 L40 12 M24 22 L42 30" fill="none" stroke="#ffffffcc" stroke-width="0.8"/></g>
    <g transform="rotate(7 62 32)"><rect x="48" y="20" width="28" height="24" fill="#f6f2e6"/>
    ${T(50, 28, 5.5, '#1b1d24', 'E. – vi skal', 'font-style="italic"')}${T(50, 34, 5.5, '#1b1d24', 'snakke. Du', 'font-style="italic"')}${T(50, 40, 5.5, '#1b1d24', 'lover og lover', 'font-style="italic"')}</g>`),
  sofa: pic(`
    <rect x="22" y="8" width="38" height="38" fill="#d9d4c4"/><rect x="19" y="5" width="38" height="38" fill="#ece6d6"/>
    <path d="M16 2 h38 v34 l-3 3 l-3 -3 l-3 3 l-3 -3 l-3 3 l-3 -3 l-3 3 l-3 -3 l-3 3 l-3 -3 l-3 3 l-3 -3 z" fill="#f6f2e6"/>
    ${T(19, 11, 7, '#1b1d24', 'AFSNIT 48')}${T(19, 18, 6, '#444', 'Sandheden om')}${T(19, 24, 6, '#444', 'Sandby')}
    ${[28, 31].map((y) => `<rect x="19" y="${y}" width="30" height="1" fill="#bbb"/>`).join('')}
    ${T(58, 30, 5, '#c0453f', 's. 11')}${T(58, 36, 5, '#c0453f', 'mangler')}`),
};

const TOTAL = Object.keys(ITEMS).length;
// every flag day 2 can set (used by the 'all solved' test build)
export const ALL_FLAGS = ['d2_started', 'd2_nabo', 'd2_greycar', 'd2_sms', ...Object.keys(ITEMS).map((k) => 'd2_' + k)];
const found = () => Object.keys(ITEMS).filter((k) => flag('d2_' + k));

// a small counter in the corner while searching
function counter() {
  let el = document.getElementById('d2-counter');
  const n = found().length;
  if (!flag('d2_started') || state.solved[2]) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'd2-counter'; el.className = 'search-counter'; document.getElementById('ui').append(el); }
  el.innerHTML = `🔍 Ting der ikke hører til: <b>${n} / ${TOTAL}</b>`;
}

// called by the scene when an area of Mågevej is entered
export function onEnter() { counter(); }

export async function interact(id, api) {
  const solved = !!state.solved[2];
  counter();

  if (id === 'nabo') {
    if (solved) {
      await ui.say(NABO, 'Find hende nu, ikke? Hun bar altid mine indkøbsposer op. Selv når hun havde travlt.', 'nabo');
    } else if (!flag('d2_nabo')) {
      await ui.talk([
        [NABO, 'Er De fra politiet? Endelig. Jeg hedder Inger Holm, jeg bor i stuen. Jeg har boet her siden 1971.', 'nabo'],
        [NABO, 'Maja gik ud mandag aften ved syvtiden. Pæn i tøjet. Hun kom aldrig hjem – min hund gør altid, når nogen går på trappen, og den var stille hele natten.', 'nabo'],
      ]);
      const c = await ui.choose(NABO, 'Var der andet, De ville vide?', ['Har De set noget usædvanligt den sidste tid?', 'Tak, fru Holm. Det var alt.'], 'nabo');
      if (c === 0) setFlag('d2_greycar');
      if (c === 0) await ui.talk([
        [NABO, 'Tja... i sidste uge holdt der en bil herude flere aftener. En grå en. Der sad en ældre mand og kiggede op mod hendes vinduer.', 'nabo'],
        [NABO, 'Jeg tænkte, det var en af hendes lyttere. De er nogle sære nogle, de lyttere. Nummerpladen? Nej, De, jeg har ikke briller på om aftenen.', 'nabo'],
      ]);
      setFlag('d2_nabo');
    } else {
      await ui.say(NABO, 'Lejligheden er på anden sal til venstre. Pas på det løse trappetrin.', 'nabo');
    }
    return true;
  }

  if (id === 'betjent') {
    if (solved) {
      await ui.say(COP, `God ransagning, ${N()}. Jeg låser af og sætter segl på døren.`, 'betjent');
    } else if (!flag('d2_started')) {
      await ui.talk([
        [COP, `Du må være ${N()}. Hassan, Station Nørrebro. Velkommen til Majas lejlighed.`, 'betjent'],
        [COP, 'Teknikerne har været igennem for fingeraftryk. Nu er det din tur: Kig efter alt, der ikke hører til – noget der er gemt, mangler eller ikke giver mening.', 'betjent'],
        [COP, 'Jeg har talt, hvad jeg selv faldt over. Der burde være otte ting.', 'betjent'],
        [COP, 'Og husk: Pressen ved ikke noget om festen på taget endnu. Det skal blive ved med at være sådan.', 'betjent'],
      ]);
      setFlag('d2_started');
      counter();
      ui.toast('Nyt mål: Find 8 ting, der ikke hører til – undersøg møblerne med E');
    } else if (found().length < TOTAL) {
      const n = found().length;
      const hint = n < 3 ? 'Start med de steder, hvor man gemmer noget: lommer, skuffer, bag bøger.'
        : n < 6 ? 'Har du kigget i soveværelset? Og under posten i køkkenet?'
        : 'Du er tæt på. Tænk på, hvor man stikker noget ned i en fart – en sofa, måske?';
      await ui.say(COP, `${n} af ${TOTAL}. ${hint}`, 'betjent');
    } else {
      await ui.say(COP, 'Alle otte! Lad os samle det i en rapport.', 'betjent');
      await api.startLevel();
    }
    return true;
  }

  const item = ITEMS[id];
  if (!item) return false; // ordinary furniture: the place's default text
  if (solved || flag('d2_' + id)) {
    await ui.say(null, `${item.title}: allerede noteret.`);
    return true;
  }
  if (!flag('d2_started')) {
    await ui.say(null, 'Du bør tale med betjenten i entréen, før du begynder at rode i tingene.');
    return true;
  }
  // a short hands-on task first; the find is only noted when it's done
  if (MINI[id]) await MINI[id]();
  setFlag('d2_' + id);
  const n = found().length;
  counter();
  await ui.message(`Fund ${n} / ${TOTAL} · ${item.title}`, item.text + (PICS[id] || ''), 'Noter det');

  if (n === 4 && !flag('d2_sms')) {
    setFlag('d2_sms');
    await ui.talk([
      [null, '📱 Din telefon summer. En sms fra Henrik Bach:'],
      ['Henrik Bach', '"Hej. Hørte du er ude i lejligheden. Et råd fra en gammel rotte: Det er næsten altid én, hun kendte. Start med kæresten. Og tjek kattekalenderen i køkkenet – Maja skrev alt ned. – H."', 'henrik'],
    ]);
  }
  if (n === TOTAL) {
    await ui.say(null, 'Det var den sidste. Gå tilbage til betjenten i entréen.');
    ui.toast('Nyt mål: Aflever dine fund til betjent Hassan');
  }
  return true;
}

// ---------- LEVEL 2: Ransagningsrapporten ----------
const QUESTIONS = [
  { q: 'Hvad mangler i lejligheden?', options: ['Hendes telefon', 'Hendes laptop', 'Hendes nøgler', 'Hendes pas'], answer: 1 },
  { q: 'Hvem skulle Maja mødes med i Sandby fredag d. 27. nov, ifølge kalenderen?', options: ['Emil', 'Sofie', '"T."', 'Fru Holm'], answer: 2 },
  { q: 'Der er ingen tegn på indbrud. Hvem kan have taget laptoppen?', options: ['En tilfældig tyv', 'Fru Holm', 'Én med nøgle – fx "S." eller Emil', 'Ingen – Maja havde den med til festen'], answer: 2 },
  { q: 'Hvad passer nøglen fra jakkelommen til?', options: ['Hoveddøren', 'Sofies lejlighed', 'En lås, vi ikke kender endnu', 'Hendes cykel'], answer: 2 },
  { q: 'Hvad har den anonyme trussel og manuskriptet til fælles?', options: ['De handler begge om afsnit 48', 'De er skrevet af Maja', 'De er fra Torben', 'De er fra 2006'], answer: 0 },
];

export function level() {
  return new Promise((resolve) => {
    const m = ui.modal(`
      <h2>Ransagningsrapport · Mågevej 17, 2. tv.</h2>
      <div class="sub">Udfyld rapporten ud fra dine 8 fund. Hassan sender den direkte til Krogh.</div>
      <div class="d2-finds">${Object.values(ITEMS).map((it, i) => `<div class="d2-find"><b>${i + 1}. ${it.title}</b></div>`).join('')}</div>
      <div class="cf-form d2-form">
        ${QUESTIONS.map((q, i) => `<label>${q.q}</label><select data-i="${i}"><option value="">– Vælg –</option>${q.options.map((o, j) => `<option value="${j}">${o}</option>`).join('')}</select>`).join('')}
        <div class="cf-feedback"></div>
        <div class="row"><button class="btn ghost reread">Læs fundene igen</button><button class="btn send">Send rapport</button></div>
      </div>`, 'casefile');
    const box = m.box;
    box.addEventListener('keydown', (e) => e.stopPropagation());
    box.querySelector('.reread').onclick = async () => {
      box.parentElement.style.display = 'none';
      for (const [k, it] of Object.entries(ITEMS)) await ui.message(it.title, it.text + (PICS[k] || ''), 'Næste');
      box.parentElement.style.display = ''; ui.busy = true;
    };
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
      fb.innerHTML = `Hassan læser med over skulderen: "${right} af ${QUESTIONS.length} er rigtige.${tries >= 2 ? ' Jeg har markeret dem, der er forkerte.' : ' Kig på dine fund igen.'}"`;
    };
  });
}

// shown when coming back to Mågevej after the day is solved
export function recapHtml() {
  return `<p>Dine fund:</p><ul class="recap-list">${Object.values(ITEMS).map((it) => `<li>${it.title}</li>`).join('')}</ul>`;
}

export const CLUE = {
  day: 2,
  title: 'Lejligheden på Mågevej',
  text: 'Laptoppen er væk – ingen tegn på indbrud, og krogen "S" på nøglebrættet er tom. Kalender: "T. – Sandby 21:00" (fre. 27/11) og "Snak med E. 😞" (1/12). Knust foto af Maja og Emil. Ukendt nøgle mærket "K". Anonym trussel: "Stop afsnit 48". Visitkort fra Torben Kjær: "Sandby Strand, fre. kl. 21".',
};

export async function afterSolve() {
  counter();
  await ui.talk([
    [COP, 'Rapporten er sendt. Krogh skriver tilbage med det samme: "Godt. Tre spor: Hvem er T.? Hvad skulle Maja og Emil snakke om? Og hvem har nøglen fra S-krogen?"', 'betjent'],
    [COP, 'Og den nøgle... den er gammel. Sådan en sidder på et kælderrum eller et skur. Ikke på en lejlighed.', 'betjent'],
  ]);
}

export async function afterBag() {
  await ui.talk([
    [null, 'Du står et øjeblik i Majas stue. Lagkagen i køleskabet. Mikrofonen på skrivebordet. Hun skulle have fejret noget.'],
    [null, '📱 Du kigger på Henriks sms igen: "Det er næsten altid én, hun kendte."'],
    [null, 'Emil. Sofie. Torben Kjær. Mindst én af dem ved mere, end de har sagt.'],
    [null, 'I morgen tager du ud til festen på H.C. Andersens Boulevard.'],
  ]);
}
