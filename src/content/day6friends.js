// Day 6 · her family in the foyer at Royal Arena, at Blå Time's extra concert – and she's here on duty.
// Ea = her mum · Tommy = her stepdad · Anton = her little brother · Pia = her mormor (Ea's mum)
// Nanni = her moster (Ea's sister) · Alberte = her cousin (Nanni's daughter)
// Side quest: Tommy's music quiz (three questions about real songs). The others just chat.
// Colours of their sprites: PEOPLE in art.js (✏️ change hair/clothes to match the real people).
import { ui } from '../ui.js';
import { state, flag, setFlag } from '../state.js';
const N = () => state.name || 'skat';
import { sfx } from '../audio.js';

export const FLAGS = ['d6f_quiz'];

// ✏️ where they stand in the foyer (tiles)
export const NPCS = [
  { id: 'tommy', name: 'Tommy', x: 16, y: 4, dir: 'down' },
  { id: 'pia', name: 'Pia', x: 17, y: 4, dir: 'left' },
  { id: 'ea', name: 'Ea', x: 15, y: 6, dir: 'right' },
  { id: 'nanni', name: 'Nanni', x: 16, y: 6, dir: 'left' },
  { id: 'anton', name: 'Anton', x: 12, y: 7, dir: 'up' },
  { id: 'alberte', name: 'Alberte', x: 6, y: 6, dir: 'right' },
];
const KIDS = ['anton', 'alberte'];

// ✏️ what they say (one line per press of E, in turn)
const LINES = {
  ea: [
    () => `${N()}! Hvad laver du her? … Nå, du er på arbejde. Selvfølgelig er du det.`,
    () => 'Vi skulle have været her tirsdag, men vi fik ikke billetter. Så nu er vi her alle sammen til ekstrakoncerten!',
    () => 'Pas nu på dig selv derinde. Og spis noget, før du går hjem. Jeg mener det.',
  ],
  anton: [
    () => 'Er du her for at anholde nogen? Må jeg se dit skilt? … Du er altså verdens sejeste storesøster.',
    () => 'Jeg er ved at bygge Hogwarts i LEGO. Det har over 6.000 klodser. Jeg mangler kun tårnene!',
    () => 'Hvis du var troldmand, ville du helt sikkert komme i Ravenclaw, fordi du er så klog.',
    () => 'Når du har fanget skurken, så kan du bygge LEGO med mig, ikke? Jeg har gemt en politistation til dig.',
  ],
  pia: [
    () => `Der er hun jo, min skat. Har du fået noget at spise i dag?`,
    () => 'Jeg har altid sagt, at du ville blive til noget stort. Det har jeg sagt til alle.',
    () => 'Jeg har ørepropper med, hvis du skal låne. Mormor har altid ørepropper med.',
  ],
  nanni: [
    () => 'Nej, se hvem der er her! Kom og giv din moster et kram.',
    () => 'Alberte har ikke snakket om andet end den her koncert i tre uger.',
    () => 'Er det farligt, det du laver? Lov mig, at du passer på.',
  ],
  alberte: [
    () => 'Jeg skal sidde på skuldrene af Tommy, når de spiller "Hjem igen"!',
    () => 'Kan du lave fingerhjerter? Asta laver altid fingerhjerter til publikum.',
    () => 'Er du ude og fange skurke? Må jeg hjælpe? Jeg er god til at gemme mig.',
  ],
};
const said = {};

export function onEnter(area, scene) {
  if (area !== 'inside' || !scene) return;
  for (const id of KIDS) scene.npc(id)?.setScale(0.82); // the kids are a bit smaller
  // they move around the foyer while they wait (✏️ how far each can wander from their spot, in tiles)
  const RANGE = { tommy: 1, pia: 1, ea: 1, nanni: 2, anton: 2, alberte: 2 };
  for (const [id, r] of Object.entries(RANGE)) scene.npcWander(id, r);
}

export async function interact(id, api) {
  if (id === 'tommy') return tommy();
  if (!LINES[id]) return false;
  const k = said[id] = ((said[id] ?? -1) + 1) % LINES[id].length;
  await ui.say(NPCS.find((n) => n.id === id).name, LINES[id][k](), id);
  return true;
}

// ---------- Tommy's music quiz ----------
// ✏️ real songs – swap in Tommy's own favourites if you like (q = question, a = options, right = index of the right one)
const QUIZ = [
  { q: 'Første spørgsmål: Hvad hed bandet, Kim Larsen spillede i, før han gik solo?', a: ['Shu-bi-dua', 'Gasolin\'', 'Gnags'], right: 1 },
  { q: 'Hvem vandt Melodi Grand Prix for Danmark i år 2000 med "Fly on the Wings of Love"?', a: ['Brødrene Olsen', 'Rollo & King', 'Emmelie de Forest'], right: 0 },
  { q: 'Og den svære: Hvilken dansk sangerinde synger på Major Lazer og DJ Snakes verdenshit "Lean On" fra 2015?', a: ['Medina', 'Aura Dione', 'MØ'], right: 2 },
];
async function tommy() {
  const T = 'Tommy';
  if (flag('d6f_quiz')) {
    await ui.say(T, ['Tre ud af tre. Det har du fra mig. Det siger jeg bare.', 'Gå du bare ud og fang din skurk. Vi holder en plads til dig, hvis du når det.'][Math.floor(Math.random() * 2)], 'tommy');
    return true;
  }
  await ui.talk([
    [T, `Nå, der er hun jo, politikvinden! Har du tid til en lille musikquiz med din gamle papfar, mens vi venter?`, 'tommy'],
    [T, 'Tre spørgsmål. Klarer du dem alle, er du officielt bedre end din mor.', 'tommy'],
    ['Ea', 'Det hørte jeg godt!', 'ea'],
  ]);
  const c = await ui.choose(T, 'Er du klar?', ['Kør på', 'Senere – jeg er på arbejde'], 'tommy');
  if (c !== 0) { await ui.say(T, 'Arbejde, arbejde. Quizzen venter på dig.', 'tommy'); return true; }
  for (const item of QUIZ) {
    const pick = await ui.choose(T, item.q, item.a, 'tommy');
    if (pick !== item.right) {
      sfx('wrong');
      await ui.talk([
        [T, `${item.a[pick]}? Næh! Det var ${item.a[item.right]}.`, 'tommy'],
        [T, 'Prøv igen, når du har tid. Jeg står her hele aftenen.', 'tommy'],
      ]);
      return true;
    }
    sfx('click');
  }
  await ui.talk([
    [T, 'Tre rigtige! Du er hermed officielt bedre end din mor.', 'tommy'],
    ['Ea', 'Det er hun altså ikke.', 'ea'],
    [null, '📍 Tommy sætter en lille nål på din jakke: "MUSIKQUIZ-MESTER".'],
  ]);
  setFlag('d6f_quiz');
  sfx('clue');
  return true;
}
