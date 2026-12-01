// DAY 1 · Rigspolitiet · "Første arbejdsdag"
import { ui } from '../ui.js';
import { state, flag, setFlag } from '../state.js';

// People at Rigspolitiet on day 1. The map itself is in content/places.js.
export const NPCS = {
  outside: [
    { id: 'journalist', name: 'Journalist', x: 18, y: 6, dir: 'left' },
  ],
  inside: [
    { id: 'dorte', name: 'Dorte (reception)', x: 4, y: 10, dir: 'down' },
    { id: 'kasper', name: 'Kasper', x: 4, y: 4, dir: 'right' },
    { id: 'birgitte', name: 'Vicepolitiinspektør Krogh', x: 17, y: 3, dir: 'left' },
  ],
};

// every flag day 1 can set (used by the 'all solved' test build)
export const ALL_FLAGS = ['d1_boss', 'd1_coffee', 'd1_dorte', 'd1_henrik', 'd1_kasper', 'd1_press'];

const N = () => state.name || 'kriminalassistent';
const BOSS = 'Vicepolitiinspektør Krogh';

// Returns false for anything day 1 has no special text for (the place's default text is used).
export async function interact(id, api) {
  const solved = !!state.solved[1];
  switch (id) {
    case 'journalist':
      if (solved) {
        await ui.say('Journalist', 'Efterlysningen er ude. Så hun ER forsvundet! Tak for ingenting, hva\'?', 'journalist');
      } else if (!flag('d1_press')) {
        await ui.say('Journalist', 'Undskyld! Mikkel Friis, Byens Avis. Er det her, sagen om Maja Lund bliver efterforsket?', 'journalist');
        const c = await ui.choose('Journalist', 'Bare en lille kommentar til morgendagens forside?', ['Ingen kommentarer.', 'Hvem siger, hun er forsvundet?'], 'journalist');
        if (c === 1) await ui.say('Journalist', 'Hele internettet siger det. Hendes lyttere er gået amok. Nå, men jeg venter her – jeg har en termokande og al tid i verden.', 'journalist');
        else await ui.say('Journalist', 'Det siger de alle sammen. Jeg står her stadig, når du kommer ud.', 'journalist');
        setFlag('d1_press');
      } else {
        await ui.say('Journalist', 'Stadig ingen kommentarer? Jeg giver ikke op.', 'journalist');
      }
      break;

    case 'dorte':
      if (!flag('d1_dorte')) {
        await ui.talk([
          ['Dorte', `Nå, der er du! Du må være den nye kriminalassistent. ${N()}, ikke?`, 'dorte'],
          ['Dorte', 'Velkommen til Rigspolitiet. Jeg hedder Dorte. Jeg ved alt, der sker i det her hus – også det, folk tror, jeg ikke ved.', 'dorte'],
          ['Dorte', 'Chefen venter på dig. Vicepolitiinspektør Krogh. Hendes kontor er oppe til højre.', 'dorte'],
          ['Dorte', 'Og et godt råd: Lad være med at drikke kaffen.', 'dorte'],
        ]);
        setFlag('d1_dorte');
      } else if (solved) {
        await ui.say('Dorte', 'Første dag overstået! Gå hjem og få noget søvn. I morgen bliver travl – det kan jeg mærke på mine knæ.', 'dorte');
      } else {
        await ui.say('Dorte', 'Chefens kontor er oppe til højre, skat. Hun bider ikke. Ret tit.', 'dorte');
      }
      break;

    case 'kasper': {
      if (!flag('d1_kasper')) {
        await ui.say('Kasper', 'Hej! Kasper. Jeg har siddet her i ni år og har stadig ikke fået en plads ved vinduet. Og du får sagen om podcasteren på din første dag? Typisk.', 'kasper');
        setFlag('d1_kasper');
      }
      const c = await ui.choose('Kasper', 'Nå, hvad vil du vide?', ['Hvad ved du om chefen?', 'Hvad ved du om Maja Lund?', 'Ikke noget. Tak.'], 'kasper');
      if (c === 0) await ui.talk([
        ['Kasper', 'Krogh? Skarp som en kniv. Hun har opklaret flere sager end resten af afdelingen tilsammen.', 'kasper'],
        ['Kasper', 'Hun kan ikke lide gætterier. Fakta, fakta, fakta. Læs dokumenterne grundigt, så er du på den sikre side.', 'kasper'],
      ]);
      else if (c === 1) await ui.talk([
        ['Kasper', 'Hende fra "Kolde Spor"? Min søster hører den hver uge. Maja graver i gamle, uopklarede sager.', 'kasper'],
        ['Kasper', 'Hun har lovet, at næste afsnit afslører sandheden om en eller anden forsvinding fra 2006. Og nu er hun selv forsvundet. Det er da lidt uhyggeligt, hva\'?', 'kasper'],
      ]);
      break;
    }

    case 'birgitte':
      if (!flag('d1_boss')) {
        await ui.talk([
          [BOSS, `${N()}. Godt, du kunne komme så hurtigt. Sæt dig ikke ned, vi har ikke tid.`, 'birgitte'],
          [BOSS, 'Som jeg sagde i telefonen: Maja Lund. 31 år. Vært på den populære true crime-podcast "Kolde Spor".', 'birgitte'],
          [BOSS, 'Hendes kæreste anmeldte hende savnet i morges. Hun var til fest i går aftes og kom aldrig hjem.', 'birgitte'],
          [BOSS, 'Pressen har allerede fået nys om det. Hun skulle angiveligt løse en gammel sag i sit næste afsnit – Sandby-sagen fra 2006. Det gør det her til en sag, alle kommer til at følge.', 'birgitte'],
          [BOSS, 'Sagsmappen ligger på dit skrivebord. Gennemgå dokumenterne og udfyld efterlysningen. Den skal ud i aften.', 'birgitte'],
          [BOSS, 'Og vær præcis. En efterlysning med forkerte oplysninger er værre end ingen efterlysning.', 'birgitte'],
        ]);
        setFlag('d1_boss');
        ui.toast('Nyt mål: Gå til dit skrivebord');
      } else if (!solved) {
        await ui.say(BOSS, 'Efterlysningen, ' + N() + '. Dit skrivebord er nede til venstre – det med kaktussen.', 'birgitte');
      } else {
        await ui.talk([
          [BOSS, 'Efterlysningen er sendt ud. Godt arbejde.', 'birgitte'],
          [BOSS, 'I morgen tager du ud i Majas lejlighed på Mågevej. Se dig omkring. Folk efterlader altid spor derhjemme.', 'birgitte'],
        ]);
      }
      break;

    case 'desk':
      if (!flag('d1_boss')) {
        await ui.say(null, 'Dit nye skrivebord. Tomt, bortset fra en lille kaktus. Du bør nok melde dig hos chefen først.');
      } else if (!flag('d1_henrik')) {
        await henrikCall();
        await api.startLevel();
      } else if (!solved) {
        await api.startLevel();
      } else {
        await ui.say(null, 'Sagsmappen er lukket. Efterlysningen af Maja Lund er sendt ud til alle politikredse.');
      }
      break;

    case 'coffee':
      await ui.say(null, flag('d1_coffee')
        ? 'Du prøver igen. Maskinen giver dig præcis den samme skuffelse som sidst.'
        : 'Du trykker på "Cappuccino". Maskinen hoster og giver dig noget, der minder om varmt vand med dårlig samvittighed.');
      setFlag('d1_coffee');
      break;

    case 'board':
      await ui.say(null, 'Opslagstavlen: "Julefrokost 12/12 – tilmelding hos Dorte." "HVEM har taget min yoghurt?? – K." "Husk: Ingen nisser i afhøringslokalerne."');
      break;

    case 'window':
      await ui.say(null, 'Regnen siler ned over København. Et sted derude er Maja Lund.');
      break;

    case 'cabinet':
      await ui.say(null, 'Arkivskabe fulde af gamle sager. Nogle af mapperne er ældre end dig.');
      break;

    default:
      return false;
  }
  return true;
}

async function henrikCall() {
  await ui.say(null, '📞 Telefonen på dit skrivebord ringer.');
  await ui.talk([
    ['Ukendt nummer', 'Hallo? Er det den nye på Lund-sagen?', 'henrik'],
    ['Henrik Bach', 'Henrik Bach. Pensioneret politimand. Jeg ledte efterforskningen af Sandby-sagen tilbage i 2006.', 'henrik'],
    ['Henrik Bach', 'Maja interviewede mig flere gange til sin podcast. Dygtig pige. Stædig. Jeg er virkelig ked af at høre det her.', 'henrik'],
  ]);
  const c = await ui.choose('Henrik Bach', 'Jeg har ikke meget andet at lave end at drikke kaffe i Glostrup. Hvis du har brug for en gammel rotte, så ring.', ['Tak, Henrik. Det vil jeg gøre.', 'Hvordan har du fået mit nummer?'], 'henrik');
  if (c === 1) await ui.say('Henrik Bach', 'Haha. Man har stadig et par gamle venner i huset. Rygter løber hurtigt.', 'henrik');
  else await ui.say('Henrik Bach', 'Godt. Vi to skal nok finde hende.', 'henrik');
  setFlag('d1_henrik');
  await ui.say(null, 'Han lægger på. Foran dig ligger en tyk, grå mappe: "SAG 2026-1201 · LUND, MAJA".');
}

// ---------- LEVEL 1: Sagsmappen ----------
const DOCS = [
  {
    tab: 'Anmeldelse',
    html: `<h3>Anmeldelse om savnet person</h3>
      <div class="meta">Modtaget 01.12.2026 kl. 08:12 · Station City</div>
      <p><b>Anmelder:</b> Emil Holt (33), læge, Rigshospitalet</p>
      <p>"Min kæreste Maja kom ikke hjem i nat. Hun var til release-fest for podcasten hos sin producer, Sofie. Jeg havde nattevagt, så jeg så hende sidst, da hun gik hjemmefra kl. 19 i sin sorte frakke.</p>
      <p>Hun skrev til mig kl. 23:12: <i>'Tager snart hjem 💤'</i>. Siden har hendes telefon været slukket. Det ligner slet ikke hende."</p>`,
  },
  {
    tab: 'Vidneforklaring',
    html: `<h3>Vidneforklaring</h3>
      <div class="meta">Afgivet 01.12.2026 kl. 10:40 · Vidne: Sofie Dam (29), producer</div>
      <p>"Festen var på taget af min lejlighed på H.C. Andersens Boulevard. Det begyndte at regne ved 22-tiden, så jeg lånte Maja min grønne regnfrakke. Hendes egen sorte frakke hænger stadig i min entré.</p>
      <p>Ved 23:40 fik hun et opkald fra et skjult nummer. Hun blev helt bleg, sagde 'Jeg bliver nødt til at gå' og løb ned ad trappen.</p>
      <p>Det er det sidste, jeg så til hende."</p>`,
  },
  {
    tab: 'CPR-udtræk',
    html: `<h3>CPR-udtræk</h3>
      <div class="meta">Det Centrale Personregister · udskrevet 01.12.2026</div>
      <p><b>Navn:</b> Maja Sander Lund</p>
      <p><b>Født:</b> 14.03.1995</p>
      <p><b>Adresse:</b> Mågevej 17, 2. tv., 2400 København NV</p>
      <p><b>Civilstand:</b> Ugift</p>
      <p><b>Erhverv:</b> Selvstændig (podcastvært, "Kolde Spor")</p>
      <div class="stamp">FORTROLIGT</div>`,
  },
  {
    tab: 'Pressemeddelelse',
    html: `<h3>"Kolde Spor" – Afsnit 48</h3>
      <div class="meta">Pressemeddelelse · sendt 28.11.2026</div>
      <p><b>SANDHEDEN OM SANDBY</b></p>
      <p>I 2006 forsvandt 17-årige Lotte Kjær sporløst efter en sommerfest i Sandby. Politiet opgav sagen. Hendes familie fik aldrig svar.</p>
      <p>I afsnit 48 afslører Maja Lund, hvad der virkelig skete den nat – og hvem der har tiet i tyve år.</p>
      <p><b>Udkommer tirsdag d. 1. december.</b></p>`,
  },
];

const FIELDS = [
  { key: 'name', label: 'Fulde navn', type: 'text', check: (v) => norm(v) === 'maja sander lund' },
  { key: 'age', label: 'Alder', type: 'text', check: (v) => norm(v).replace(/\s*år$/, '') === '31' },
  { key: 'addr', label: 'Bopæl (vej og husnummer)', type: 'text', check: (v) => /m(å|aa|a)gevej\s*17\b/.test(norm(v)) },
  { key: 'place', label: 'Sidst set – sted', type: 'select', options: ['Mågevej 17', 'Rigshospitalet', 'Taget på H.C. Andersens Boulevard', 'Nørrebro St.'], answer: 2 },
  { key: 'time', label: 'Sidst set – tidspunkt', type: 'select', options: ['kl. 19:00', 'kl. 23:12', 'kl. 23:40', 'kl. 08:12'], answer: 2 },
  { key: 'coat', label: 'Sidst set iført', type: 'select', options: ['Sort frakke', 'Grøn regnfrakke', 'Rød vinterjakke'], answer: 1 },
];
function norm(v) { return String(v || '').toLowerCase().trim().replace(/\s+/g, ' ').replace(/[.,]$/, ''); }

export function level() {
  return new Promise((resolve) => {
    const formHtml = FIELDS.map((f) => {
      const input = f.type === 'select'
        ? `<select data-k="${f.key}"><option value="">– Vælg –</option>${f.options.map((o, i) => `<option value="${i}">${o}</option>`).join('')}</select>`
        : `<input data-k="${f.key}" type="text" autocomplete="off" spellcheck="false">`;
      return `<label>${f.label}</label>${input}`;
    }).join('');
    const m = ui.modal(`
      <h2>Sagsmappe · SAG 2026-1201</h2>
      <div class="sub">Læs dokumenterne og udfyld efterlysningen. Vær præcis – chefen tjekker hvert felt.</div>
      <div class="cf-grid">
        <div>
          <div class="cf-tabs">${DOCS.map((d, i) => `<button class="cf-tab${i === 0 ? ' on' : ''}" data-i="${i}">${d.tab}</button>`).join('')}</div>
          <div class="cf-doc">${DOCS[0].html}</div>
        </div>
        <div class="cf-form">
          <h3>EFTERLYSNING</h3>
          <div class="hint">Rigspolitiet efterlyser:</div>
          ${formHtml}
          <div class="cf-feedback"></div>
          <div class="row"><button class="btn send">Send efterlysning</button></div>
        </div>
      </div>`, 'casefile');
    const box = m.box;
    const doc = box.querySelector('.cf-doc');
    box.querySelectorAll('.cf-tab').forEach((t) => t.onclick = () => {
      box.querySelectorAll('.cf-tab').forEach((x) => x.classList.remove('on'));
      t.classList.add('on'); doc.innerHTML = DOCS[+t.dataset.i].html;
    });
    // keep game keys from firing while typing
    box.addEventListener('keydown', (e) => e.stopPropagation());
    let tries = 0;
    const fb = box.querySelector('.cf-feedback');
    box.querySelector('.send').onclick = () => {
      tries++;
      let right = 0;
      FIELDS.forEach((f) => {
        const inp = box.querySelector(`[data-k="${f.key}"]`);
        const ok = f.type === 'select' ? inp.value !== '' && +inp.value === f.answer : f.check(inp.value);
        if (ok) right++;
        inp.classList.toggle('wrong', !ok && tries >= 3);
      });
      if (right === FIELDS.length) { m.close(); resolve(true); return; }
      fb.innerHTML = tries >= 3
        ? `Krogh har sat røde streger ved de forkerte felter. ${right} af ${FIELDS.length} er rigtige.`
        : `Krogh kigger formularen igennem: "${right} af ${FIELDS.length} felter er rigtige. Læs dokumenterne igen."`;
    };
  });
}

export const CLUE = {
  day: 1,
  title: 'Maja Lund (31)',
  text: 'Sidst set kl. 23:40 på taget, H.C. Andersens Blvd. Gik efter et opkald fra et skjult nummer. Bar Sofies grønne regnfrakke.',
};

export async function afterSolve() {
  await ui.talk([
    [null, 'Krogh læser efterlysningen igennem. Hun nikker kort.'],
    [BOSS, `Grøn regnfrakke, ikke sort. Godt fanget, ${N()}. Det kunne have kostet os dage.`, 'birgitte'],
    [BOSS, 'Efterlysningen går ud til alle politikredse nu.', 'birgitte'],
  ]);
}

export async function afterBag() {
  await ui.talk([
    [BOSS, 'I morgen tager du ud i hendes lejlighed på Mågevej. Gå hjem og sov.', 'birgitte'],
    [null, '📱 En sms fra et ukendt nummer: "Godt arbejde i dag. Mvh. Henrik"'],
    [null, 'Du har ikke givet ham dit mobilnummer.'],
  ]);
}
