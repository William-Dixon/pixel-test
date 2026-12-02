// DAY 6 · Royal Arena · "Koncerten"
// Tuesday 1 Dec (the evening after Maja vanished) Sofie says she was at a concert here all night.
// That was the evening Maja's laptop disappeared from Mågevej. The player collects five pieces of
// evidence, then cross-examines Sofie (Ace Attorney style): present the evidence that contradicts a statement.
// Truth (revealed on day 14): Sofie left at 22:48, used her spare key and took the laptop to sell the story.
import { ui } from '../ui.js';
import { state, flag, setFlag } from '../state.js';
import { portraitDataURL } from '../art.js';

const N = () => state.name || 'kriminalassistent';
const SOFIE = 'Sofie Dam';
const CAMILLA = 'Camilla (billetkontoret)';
const HASSAN = 'Betjent Hassan';

export const NPCS = {
  outside: [],
  inside: [
    { id: 'sofie', name: SOFIE, x: 10, y: 5, dir: 'down' },
    { id: 'billet', name: CAMILLA, x: 2, y: 3, dir: 'down' },
  ],
};

// The five pieces of evidence (key → flag d6_ev_<key>)
export const EVIDENCE = {
  holm: { icon: '🐕', title: 'Fru Holms opkald', text: 'Tirsdag 1. dec kl. 23:20 gøede fru Holms hund: nogen gik op ad trappen til Majas lejlighed på Mågevej. Emil sov hos sin bror. Laptoppen stod der endnu tirsdag eftermiddag.' },
  ticket: { icon: '🎫', title: 'Billetscanning', text: 'Sofie Dam · indgang C · tirsdag 1/12 kl. 19:31.' },
  coat: { icon: '🧥', title: 'Garderobe-log', text: 'Garderobe nr. 418 (Sofie Dam): afleveret kl. 19:36 – hentet kl. 22:48.' },
  setlist: { icon: '🎵', title: 'Sætlisten', text: 'Blå Time, 1/12: … 22:41 "Nordlys" · <s>"Kolde hænder"</s> (aflyst pga. tidsplan) · 22:52 "Vinterbyen" · 23:04 ekstranummer: "Hjem igen". Slut 23:12.' },
  rejsekort: { icon: '💳', title: 'Sofies rejsekort', text: 'Tirsdag 1/12: check ind Ørestad St. kl. 22:57 · check ud Bispebjerg St. kl. 23:14. Fra Bispebjerg St. er der 6 minutters gang til Mågevej.' },
};
const have = () => Object.keys(EVIDENCE).filter((k) => flag('d6_ev_' + k));
export const ALL_FLAGS = ['d6_sofie', 'd6_billet', 'd6_henrik', ...Object.keys(EVIDENCE).map((k) => 'd6_ev_' + k)];

function counter() {
  let el = document.getElementById('d6-counter');
  if (!flag('d6_sofie') || state.solved[6]) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'd6-counter'; el.className = 'search-counter'; document.getElementById('ui').append(el); }
  el.innerHTML = `🗂 Beviser: <b>${have().length} / 5</b>`;
}

async function gain(key) {
  if (flag('d6_ev_' + key)) return;
  setFlag('d6_ev_' + key);
  counter();
  const e = EVIDENCE[key];
  await ui.message(`Nyt bevis · ${e.icon} ${e.title}`, e.text, 'Gem');
  // Kasper sends the travel card once the player has started digging
  if (key !== 'rejsekort' && flag('d6_sofie') && have().length >= 3 && !flag('d6_ev_rejsekort')) {
    await ui.talk([
      [null, '📱 En sms fra Kasper:'],
      ['Kasper', '"Jeg fik lov at trække Sofies rejsekort for tirsdag. Det er interessant. Sender det nu."', 'kasper'],
    ]);
    await gain('rejsekort');
  }
  if (have().length === 5) ui.toast('Alle fem beviser. Tag en snak med Sofie.', 5000);
}

// The phone call from Hassan when arriving (gives the first piece of evidence)
export function onEnter(area) {
  counter();
  if (area !== 'outside' || state.solved[6] || flag('d6_ev_holm')) return;
  setTimeout(async () => {
    if (ui.busy || flag('d6_ev_holm')) return;
    await ui.talk([
      [null, '📱 Din telefon ringer. Betjent Hassan.'],
      [HASSAN, `${N()}? Hassan. Fru Holm fra Mågevej ringede lige. Hun har tænkt over noget.`, 'betjent'],
      [HASSAN, 'Tirsdag aften kl. 23:20 gøede hendes hund. Nogen gik op ad trappen til Majas lejlighed. Hun troede, det var Emil.', 'betjent'],
      [HASSAN, 'Men Emil sov hos sin bror den nat. Og han siger, at laptoppen stod på skrivebordet, da han hentede tøj tirsdag eftermiddag.', 'betjent'],
      [HASSAN, 'Så nogen hentede den tirsdag aften. Og hvem var til koncert tirsdag aften? Sofie Dam.', 'betjent'],
    ]);
    await gain('holm');
  }, 2600);
}

export async function interact(id, api) {
  const solved = !!state.solved[6];
  counter();

  if (id === 'sofie') {
    if (solved) { await ui.say(SOFIE, 'Jeg har ikke mere at sige. Tal med min advokat.', 'sofie'); return true; }
    if (!flag('d6_sofie')) {
      await ui.talk([
        [SOFIE, `${N()}. Jeg tænkte nok, du ville komme. Hassan har fortalt mig om laptoppen.`, 'sofie'],
        [SOFIE, 'Jeg var her til koncert tirsdag. Blå Time. Billetten var købt for flere måneder siden – jeg havde brug for at tænke på noget andet.', 'sofie'],
        [SOFIE, 'Jeg var her hele aftenen. Det kan alle bekræfte. Spørg bare.', 'sofie'],
      ]);
      setFlag('d6_sofie');
      counter();
      ui.toast('Nyt mål: Find beviser, der kan tjekke Sofies forklaring', 5000);
      if (have().length >= 3 && !flag('d6_ev_rejsekort')) await gain('rejsekort');
      return true;
    }
    if (have().length < 5) {
      await ui.say(SOFIE, 'Er du færdig med at snuse rundt? Billetkontoret er derovre, hvis du ikke tror mig.', 'sofie');
      return true;
    }
    await ui.say(SOFIE, 'Fint. Spørg løs. Jeg har intet at skjule.', 'sofie');
    await api.startLevel();
    return true;
  }

  if (id === 'billet') {
    if (solved) { await ui.say(CAMILLA, 'Held og lykke. Og husk: billetten gælder kun én gang.', 'billet'); return true; }
    if (!flag('d6_billet')) {
      await ui.talk([
        [CAMILLA, 'Camilla, billetkontoret. Politiet? Spændende! Normalt er det mest folk, der har glemt deres hue.', 'billet'],
        [CAMILLA, 'Alle billetter bliver scannet ved indgangen. Og garderoben registrerer, når man afleverer og henter sin frakke. Så kan vi finde glemte ting.', 'billet'],
        [CAMILLA, 'Sofie Dam, tirsdag? Et øjeblik...', 'billet'],
      ]);
      setFlag('d6_billet');
      await gain('ticket');
      await gain('coat');
    } else {
      await ui.say(CAMILLA, 'Sætlisten? Den hænger ved merch-boden. Bandet signerede den bagefter.', 'billet');
    }
    return true;
  }

  if (id === 'merch') {
    if (!flag('d6_ev_setlist') && !solved) {
      await ui.say(null, 'Ved siden af T-shirtsene hænger den signerede sætliste fra tirsdagens koncert. En af sangene er streget over.');
      await gain('setlist');
      return true;
    }
    return false;
  }
  return false;
}

// ---------- LEVEL 6: cross-examination ----------
const TESTIMONY = [
  {
    title: 'Min aften',
    lines: [
      { t: 'Jeg kom til Royal Arena ved halv otte-tiden.', press: 'Billetten blev scannet ved indgang C. Det kan du selv se.' },
      { t: 'Jeg stod helt oppe foran scenen. Jeg havde brug for at tænke på noget andet end Maja.', press: 'Ja, alene. Alle andre var for kede af det til at tage med.' },
      {
        t: 'Det bedste var slutningen. De sluttede med "Kolde hænder" som ekstranummer. Jeg græd som et barn.', press: '"Kolde hænder" er Majas yndlingssang. Det var derfor, jeg græd.',
        lie: 'setlist', caught: [
          [null, 'Du lægger sætlisten på bordet. "Kolde hænder" er streget over. Ekstranummeret var "Hjem igen", kl. 23:04.'],
          [SOFIE, '...Den blev aflyst? Den stod på plakaten.', 'sofie'],
          [SOFIE, 'Fint. Så husker jeg forkert. Det har været en lang uge.', 'sofie'],
        ],
      },
    ],
  },
  {
    title: 'Til det sidste',
    lines: [
      { t: 'Men jeg var her til det sidste. Det er det vigtige.', press: 'Til det allersidste. Lyset blev tændt, og alle gik.' },
      {
        t: 'Da lyset blev tændt, hentede jeg min frakke i garderoben og gik med strømmen ud.', press: 'Der var kø i garderoben. Selvfølgelig var der det.',
        lie: 'coat', caught: [
          [null, 'Garderobe nr. 418: frakken blev hentet kl. 22:48. Koncerten sluttede kl. 23:12.'],
          [SOFIE, '...', 'sofie'],
          [SOFIE, 'Okay. Okay! Jeg gik lidt før.', 'sofie'],
        ],
      },
    ],
  },
  {
    title: 'Hovedpinen',
    lines: [
      { t: 'Jeg havde hovedpine. Lyset, larmen, det hele.', press: 'Jeg havde ikke sovet siden mandag. Det har ingen af os.' },
      {
        t: 'Jeg tog metroen direkte hjem til Rådhuspladsen og gik i seng.', press: 'Direkte hjem. Ti minutter. Jeg sov, før jeg ramte puden.',
        lie: 'rejsekort', caught: [
          [null, 'Hendes rejsekort: check ud Bispebjerg St. kl. 23:14. Ikke Rådhuspladsen.'],
          [SOFIE, 'Har I tjekket mit rejsekort? Er det overhovedet lovligt?', 'sofie'],
        ],
      },
    ],
  },
  {
    title: 'Bispebjerg',
    lines: [
      { t: 'Bispebjerg... Jeg besøgte en veninde. Hun bor derude.', press: 'Hvad hun hedder? Det kommer ikke dig ved.' },
      {
        t: 'Jeg var slet ikke i nærheden af Mågevej. Hvorfor skulle jeg dog det?', press: 'Mågevej er jo helt på den anden side af... nå, nej. Det er det vist ikke.',
        lie: 'holm', caught: [
          [null, 'Kl. 23:20 – seks minutter efter Bispebjerg St. – gøede fru Holms hund. Nogen gik op ad trappen til Majas lejlighed.'],
          [SOFIE, '...', 'sofie'],
        ],
      },
    ],
  },
];

export function level() {
  return new Promise((resolve) => {
    let ti = 0, li = 0, hearts = 5, pick = null;
    const m = ui.modal('', 'ace');
    const box = m.box;
    box.addEventListener('keydown', (e) => e.stopPropagation());
    const say = (who, text, cls = '') => { const b = box.querySelector('.ace-say'); b.className = 'ace-say ' + cls; b.innerHTML = `${who ? `<b>${who}:</b> ` : ''}${text}`; };

    const render = () => {
      const tm = TESTIMONY[ti], ln = tm.lines[li];
      box.innerHTML = `
        <div class="ace-top"><h2>Afhøring · Sofie Dam</h2><div class="ace-hearts" title="Troværdighed">${'❤'.repeat(hearts)}<span>${'❤'.repeat(5 - hearts)}</span></div></div>
        <div class="sub">Vidneforklaring ${ti + 1}/${TESTIMONY.length}: <b>"${tm.title}"</b> · Udsagn ${li + 1}/${tm.lines.length}. Find udsagnet, der ikke passer – og fremlæg det bevis, der modbeviser det.</div>
        <div class="ace-stage"><img class="ace-portrait" alt=""><div class="ace-statement">"${ln.t}"</div></div>
        <div class="ace-say"></div>
        <div class="ace-ev">${Object.entries(EVIDENCE).map(([k, e]) => `<button class="ace-card${pick === k ? ' sel' : ''}" data-k="${k}"><span class="ace-ic">${e.icon}</span>${e.title}</button>`).join('')}</div>
        <div class="ace-evtext">${pick ? EVIDENCE[pick].text : 'Vælg et bevis for at læse det.'}</div>
        <div class="row">
          <button class="btn ghost close">Luk</button>
          <button class="btn ghost prev" ${li === 0 ? 'disabled' : ''}>◀ Forrige</button>
          <button class="btn ghost nxt">Næste ▶</button>
          <button class="btn ghost press">Pres hende</button>
          <button class="btn present" ${pick ? '' : 'disabled'}>Fremlæg bevis!</button>
        </div>`;
      box.querySelector('.ace-portrait').src = portraitDataURL('sofie');
      box.querySelector('.close').onclick = () => { m.close(); resolve(false); };
      box.querySelector('.prev').onclick = () => { li = Math.max(0, li - 1); render(); };
      box.querySelector('.nxt').onclick = () => {
        if (li < tm.lines.length - 1) { li++; render(); } else { li = 0; render(); say(null, 'Sofie starter forfra på sin forklaring.', 'muted'); }
      };
      box.querySelector('.press').onclick = () => say(SOFIE, ln.press);
      box.querySelectorAll('.ace-card').forEach((b) => { b.onclick = () => { pick = b.dataset.k; render(); }; });
      box.querySelector('.present').onclick = async () => {
        if (ln.lie && ln.lie === pick) {
          box.parentElement.style.display = 'none';
          await ui.talk([[null, '<b style="color:var(--amber);font-size:30px">INDSIGELSE!</b>'], ...ln.caught]);
          box.parentElement.style.display = ''; ui.busy = true;
          pick = null;
          if (ti === TESTIMONY.length - 1) { m.close(); resolve(true); return; }
          ti++; li = 0; render();
          say(null, 'Sofie giver en ny forklaring.', 'muted');
          return;
        }
        hearts--;
        if (hearts <= 0) {
          hearts = 5; li = 0; pick = null; render();
          say(SOFIE, '"Er vi færdige? Nej? Så tager vi det forfra." (Din troværdighed er nulstillet – prøv igen.)', 'bad');
          return;
        }
        render();
        say(SOFIE, ln.lie ? `"Og hvad har det med sagen at gøre?" (Det bevis modbeviser ikke det, hun siger.)` : '"Ja? Og? Det passer jo." (Det udsagn er ikke løgnen. Prøv et andet.)', 'bad');
      };
    };
    render();
  });
}

export function recapHtml() {
  return `<ul class="recap-list one">${Object.values(EVIDENCE).map((e) => `<li>${e.icon} <b>${e.title}:</b> ${e.text}</li>`).join('')}</ul>`;
}

export const CLUE = {
  day: 6,
  title: 'Koncerten',
  text: 'Tirsdag 1/12 forlod Sofie Royal Arena kl. 22:48 – ikke til sidst, som hun påstod. Hun tog S-toget til Bispebjerg (23:14), 6 minutter fra Mågevej. Kl. 23:20 gik nogen op ad trappen til Majas lejlighed. Sofie har en reservenøgle. Laptoppen er væk.',
};

export async function afterSolve() {
  counter();
  await ui.talk([
    [SOFIE, 'Jeg har en reservenøgle. Maja gav mig den for to år siden, da jeg passede hendes kat.', 'sofie'],
    [SOFIE, 'Men det betyder ikke, at jeg har gjort hende noget! Jeg var på taget, da hun forsvandt. Det ved du godt.', 'sofie'],
    [SOFIE, 'Jeg siger ikke mere uden en advokat.', 'sofie'],
    [null, 'Hun rejser sig og går. Hun kigger ikke tilbage.'],
  ]);
}

export async function afterBag() {
  setFlag('d6_henrik');
  await ui.talk([
    [null, '📱 En sms fra Henrik Bach:'],
    ['Henrik Bach', '"Producer med reservenøgle, og hun lyver om en koncert? True crime er store penge. Spørg, hvem der tjener, hvis afsnit 48 alligevel udkommer. – H."', 'henrik'],
    [null, 'Seks dage. Emil løj om sin nattevagt. Sofie løj om koncerten. Men ingen af dem kører en grå Volvo.'],
    [null, '📱 En sms fra Hassan: "Låsesmeden har kigget på nøglen fra Majas jakke. Den passer til en gammel hængelås – typisk til et kælderrum. Viceværten på Lærkevej siger, Maja lejede noget dér."'],
    [null, 'I morgen tager du til Lærkevej.'],
  ]);
}
