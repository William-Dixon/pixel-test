// ✏️ Rigspolitiet as the home base: the investigation board, the advent calendar,
// your desk (tonight's briefing) and Krogh, who sends you out each evening.
// Days that happen at Rigspolitiet (1, 18, 22, 23) handle these themselves while they're open.
import { ui } from '../ui.js';
import { state, currentDay } from '../state.js';
import { DAYS, LOC_NAMES } from './days.js';
import { ROUTE } from './transit.js';
import { unlockedDays, nextUnlock, formatCountdown } from '../time.js';
import { openBoard } from '../boardscreen.js';
import { openOverview } from '../menu.js';

const BOSS = 'Vicepolitiinspektør Krogh';
const N = () => state.name || 'kriminalassistent';

// a line from Krogh per destination (falls back to a general one)
export const ORDERS = {
  maagevej: 'Tag ud i Majas lejlighed på Mågevej. Folk efterlader altid spor derhjemme.',
  taget: 'Festen på taget. Sofie har samlet gæsterne. Find ud af, hvem der stod hvor.',
  norrebro: 'Kasper fra IT tager med dig til Nørrebro St. Han sidder ved sin plads – uden vindue. Overvågningen lyver ikke – men den kan være svær at læse.',
  riget: 'Kæresten, Emil, siger, han var på arbejde. Tjek det på Rigshospitalet.',
  arena: 'Sofie var til koncert i Royal Arena dagen efter. Jeg vil vide, hvorfor hun gik tidligt.',
  laerkevej: 'Hassan har fundet låsen til nøglen "K": et kælderrum på Lærkevej 9. Ja, din egen gade. Tag derud.',
  naestved: 'Næstved. Arkivet fra 2006. Bach siger, det er spild af tid. Jeg siger, du tager derned.',
  sandby: 'Sandby. Ordren sagde: ikke nord for landevejen. Så det er dér, vi leder.',
  frb: 'Emils bil holder på Frederiksberg, foran hans brors opgang. Find ud af, hvor han kørte hen mandag aften.',
  campus: 'Søndre Campus. Studiebiblioteket i bygning 22. Find reol 7.',
  snejbjerg: 'Snejbjerg, vest for Herning. Lotte bor der under et andet navn. Ingen uniform, ingen blink.',
  kirkehyllinge: 'Kirke Hyllinge Kirke, kl. 06:15. Ingen sirener. Ingen lygter.',
  glostrup: 'Glostrup. Fasanvænget 9. Kendelsen er underskrevet – og ingen må vide, at vi kommer.',
};
// a day that goes back to a place it has been before gets its own line (day 14: Sofie's flat, not the party on the roof)
const ORDERS_DAY = {
  14: 'Sofie Dam. Vi har en ransagningskendelse på hendes lejlighed, 5. sal på H.C. Andersens Boulevard. Find ud af, hvem "han" er – ham, der skal betale.',
  15: 'Torben Kjær vil endelig fortælle, hvor han var mandag aften – men kun til dig. Han venter ved bænken på torvet i Næstved. Tjek hans alibi. Hvert minut af det.',
  17: 'Hvad laver du her? Jeg sagde: ikke forbi stationen. Ingen må vide, hvor du skal hen. Metro til Islands Brygge – nu. Mo og Niels venter.',
  18: 'Kasper venter i kælderen med stikket. Brug porten til Rundgården, ikke hovedindgangen. Og gå ikke forbi mit kontor.',
  19: 'Hvad laver du her? Toget til Herning går fra Hovedbanegården – og så lokaltoget til Snejbjerg. Ingen uniform. Hun er bange for os, og hun har ret til at være det.',
  20: 'Hvad laver du her? Lotte venter på dig i Snejbjerg – i sit eget køkken. Toget til Herning, lokaltoget, Engvej 3. Og tag computeren med.',
  21: 'Ikke her. Ikke i dag. S-toget til Glostrup fra Hovedbanegården – Kasper og Hassan venter på Fasanvænget. Gå stille, og sig ikke til nogen, hvor du skal hen.',
  24: 'Hvad laver du her? Det er juleaftensdag, og klokken er lidt over fem. Hassan holder nede på gaden med motoren tændt. Eller tag toget til Kirke Hyllinge. Vi mødes ved kirken.',
  16: 'Majas kode. Kasper har lagt listen over alle 48 afsnit på din tavle. Tag hjem til Lærkevej, ned i kælderen, og knæk den seddel. Jørn har nøglen.',
};

function tonightDay() {
  const d = currentDay(), n = unlockedDays();
  return d <= n && d <= 24 && !state.solved[d] ? d : null;
}

export async function interact(id, { day }) {
  const t = tonightDay();
  const todayHere = t && DAYS[t].loc === 'rigspolitiet';

  if (id === 'caseboard') { openBoard(); return true; }
  if (id === 'calendar') { await openOverview(); return true; }

  // after day 1, your desk and Krogh give tonight's assignment (unless tonight's chapter is here)
  if (!state.solved[1] || todayHere) return false;

  if (id === 'desk') {
    if (t) {
      const loc = DAYS[t].loc;
      await ui.message(`Dagens opgave · Dag ${t}`,
        `<p><b>${DAYS[t].title}</b> · ${DAYS[t].sub}</p>
         <p><span style="color:var(--muted)">Rute:</span> ${ROUTE[loc] || '–'}</p>
         <p style="color:var(--muted)">Metroen er på Polititorvet lige udenfor. Tavlen [T] har alt, hvad du har fundet indtil nu (${state.clues.length} spor).</p>`, 'Afsted');
    } else {
      const nx = nextUnlock();
      await ui.say(null, nx
        ? `Skrivebordet er ryddet. Næste kapitel åbner om ${formatCountdown(nx.at - Date.now())}. Kaktussen klarer nattevagten.`
        : 'Skrivebordet er ryddet. Næste kapitel åbner, når du ringer til Krogh med koden. Kaktussen klarer nattevagten.');
    }
    return true;
  }

  if (id === 'birgitte') {
    if (t) {
      const loc = DAYS[t].loc;
      await ui.talk([
        [BOSS, `${N()}. ${ORDERS_DAY[t] || ORDERS[loc] || `I aften skal du til ${LOC_NAMES[loc]}.`}`, 'birgitte'],
        [BOSS, `${ROUTE[loc] || ''} Metroen går fra Polititorvet.`, 'birgitte'],
      ]);
    } else {
      await ui.say(BOSS, 'Godt arbejde i dag. Gå hjem og hvil dig. Ring til mig, når du har den næste kode.', 'birgitte');
    }
    return true;
  }
  return false;
}
