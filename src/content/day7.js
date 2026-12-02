// DAY 7 · Lærkevej NV · "Kælderen" (Act II begins)
// The "K" key from Maja's coat fits the padlock on a rented basement: her secret studio.
// Someone got in through the window first: the red strings on her research wall are torn down
// and the original interview recording is gone (Henrik – revealed much later).
// Level: reconnect the wall – match 6 pairs of cards that share a detail. A coded note stays (solved on day 16).
import { ui } from '../ui.js';
import { state, flag, setFlag } from '../state.js';

const N = () => state.name || 'kriminalassistent';
const JOERN = 'Jørn (vicevært)';
const HASSAN = 'Betjent Hassan';

export const NPCS = {
  outside: [{ id: 'joern', name: JOERN, x: 22, y: 5, dir: 'left' }],
  inside: [{ id: 'betjent', name: HASSAN, x: 9, y: 6, dir: 'left' }],
};

// ✏️ The coded note. Day 16 decodes it with Maja's podcast episode titles: each pair is
// "episode number · letter number" → SØNDRE CAMPUS, then the room and shelf.
export const CODE = '14·1  3·5  27·2  9·1  33·4  21·3 &nbsp;/&nbsp; 6·1  40·2  18·6  2·3  45·1  11·4 &nbsp;/&nbsp; 22·0·11 &nbsp;/&nbsp; 7';

// The six pairs on the wall. Each pair shares one detail.
const PAIRS = [
  [{ t: 'Skolefoto', d: 'En pige med en rød cykelhjelm under armen. Bagpå: "L.K., 3.g, 2006".' },
    { t: 'Vidneudsagn, 2006', d: '"Hun cyklede hjem fra festen ved ét-tiden. Jeg kunne se hendes røde hjelm i lygteskæret."' }],
  [{ t: 'Udklip, Sjællandske', d: '"Sommerfest på Sandby Strand lørdag d. 15. juli – musik til langt ud på natten."' },
    { t: 'Kalenderside, juli 2006', d: 'Med en 11-årigs skrift: "15/7 – Lotte skal til fest 🙁 ingen babysitter i aften"' }],
  [{ t: 'Kort over Sandby', d: 'En tyk rød ring om en gammel lade nord for landevejen.' },
    { t: 'Majas note', d: '"Hundepatruljen søgte langs vandet. Aldrig nord for vejen. HVORFOR?"' }],
  [{ t: 'Udklip, juli 2006', d: '"Eftersøgningen af 17-årige Lotte Kjær indstillet efter tre døgn."' },
    { t: 'Arkivhenvisning', d: '"Næstved Politi, j.nr. 0718/2006. Hvem gav ordren til at stoppe? → Bestil sagen i arkivet!"' }],
  [{ t: 'Torben Kjær, stedfar', d: 'Majas note: "Han vil kun mødes, hvor ingen kan se os sammen. I mørke."' },
    { t: 'P-billet', d: 'Sandby Strand, P-pladsen. Fredag 27/11 kl. 20:52–22:40. Fundet i Majas jakkelomme.' }],
  [{ t: 'Tomt etui', d: 'Et etui til en lydoptager: "INTERVIEW – L. (ORIGINAL)". Det er tomt.' },
    { t: 'Majas note', d: '"Optagelsen ER beviset. Lav en sikkerhedskopi – og gem den IKKE her."' }],
];
// where each card hangs on the wall: [pair, side]
const LAYOUT = [[0, 0], [3, 1], [1, 0], [5, 1], [2, 1], [4, 0], [0, 1], [3, 0], [5, 0], [1, 1], [4, 1], [2, 0]];

export const ALL_FLAGS = ['d7_joern', 'd7_started', 'd7_code', 'd7_henrik', ...PAIRS.map((_, i) => 'd7_p' + i)];

export async function interact(id, api) {
  const solved = !!state.solved[7];

  if (id === 'joern') {
    if (solved) { await ui.say(JOERN, 'Jeg sætter en ny rude i i morgen. Og en ordentlig lås. Det skulle jeg have gjort for længe siden.', 'joern'); return true; }
    if (!flag('d7_joern')) {
      await ui.talk([
        [JOERN, 'Jørn. Jeg er vicevært her på Lærkevej. Politiet? Det er om kælderen, ikke?', 'joern'],
        [JOERN, 'Kælderrum K – det gamle kulrum. K for kul. Det har stået tomt i årevis, indtil en ung kvinde lejede det i foråret.', 'joern'],
        [JOERN, 'Hun skrev sig som "M. Sander" og betalte kontant. Satte sin egen hængelås på. Hun sagde, hun lavede musik.', 'joern'],
        [JOERN, 'Og så lige én ting: Lørdag nat hørte jeg glas, der gik i stykker ude i gården. Jeg troede, det var rotter. Meget store rotter.', 'joern'],
      ]);
      setFlag('d7_joern');
    } else {
      await ui.say(JOERN, 'Trappen ned er lige dér. Pas på hovedet.', 'joern');
    }
    return true;
  }

  if (id === 'betjent') {
    if (solved) { await ui.say(HASSAN, 'Teknikerne kommer i morgen tidlig. Jeg bliver her i nat. Ingen andre skal herind.', 'betjent'); return true; }
    if (!flag('d7_started')) {
      await ui.talk([
        [HASSAN, `${N()}. Nøglen fra Majas jakke passede. Hængelåsen var urørt.`, 'betjent'],
        [HASSAN, 'Men vinduet ud mod gården er smadret. Nogen har været her før os – og de har ledt efter noget.', 'betjent'],
        [HASSAN, 'Se væggen. Maja havde forbundet det hele med røde snore. Nu er de revet ned.', 'betjent'],
        [HASSAN, 'Kan du sætte det sammen igen? Hvis vi forstår hendes væg, forstår vi, hvad hun vidste.', 'betjent'],
      ]);
      setFlag('d7_started');
      ui.toast('Nyt mål: Undersøg researchvæggen og forbind sporene', 5000);
    } else {
      await ui.say(HASSAN, 'Væggen, ' + N() + '. Svaret er derinde et sted.', 'betjent');
    }
    return true;
  }

  if (id === 'wall' || id === 'code') {
    if (solved) {
      if (id === 'code') await ui.message('Den kodede seddel', `<p>Den eneste seddel, der ikke var revet ned:</p><p class="code-note">${CODE}</p><p style="color:var(--muted)">Hvad betyder den? Det må vente.</p>`);
      else await ui.say(null, 'Majas væg. Alle seks snore hænger igen.');
      return true;
    }
    if (!flag('d7_started')) { await ui.say(null, 'Betjent Hassan står derovre. Tal med ham, før du rører noget.'); return true; }
    await api.startLevel();
    return true;
  }

  if (id === 'policecar') {
    await ui.say(null, solved ? 'Hassans patruljevogn. Han bliver her i nat.' : 'Hassans patruljevogn. Han er allerede her.');
    return true;
  }

  if (id === 'desk' && !solved && flag('d7_started')) {
    await ui.say(null, 'En mikrofon, en lydoptager uden hukommelseskort og en tom holder til en harddisk. Det, der var her, er væk.');
    return true;
  }
  return false;
}

// ---------- LEVEL 7: the research wall ----------
export function level() {
  return new Promise((resolve) => {
    const m = ui.modal(`
      <h2>Majas researchvæg · Sandby-sagen</h2>
      <div class="sub">Klik på to kort, der hører sammen – de deler én detalje. Så hænger du snoren op igen. 6 snore i alt.</div>
      <div class="rw">
        <div class="rw-cork"><svg class="rw-lines"></svg>${LAYOUT.map(([p, s], i) => `<div class="rw-card" data-i="${i}" style="--r:${((i * 37) % 7) - 3}deg"><div class="pin"></div><b>${PAIRS[p][s].t}</b><p>${PAIRS[p][s].d}</p></div>`).join('')}</div>
      </div>
      <div class="cf-feedback"></div>
      <div class="row"><button class="btn ghost close">Luk</button></div>`, 'wall');
    const box = m.box, fb = box.querySelector('.cf-feedback');
    box.addEventListener('keydown', (e) => e.stopPropagation());
    box.querySelector('.close').onclick = () => { m.close(); resolve(false); };
    const done = () => PAIRS.map((_, i) => i).filter((i) => flag('d7_p' + i));
    let first = null;

    const lines = () => {
      const svg = box.querySelector('.rw-lines'), cork = box.querySelector('.rw-cork').getBoundingClientRect();
      const c = (i) => { const r = box.querySelector(`[data-i="${i}"]`).getBoundingClientRect(); return [r.left - cork.left + r.width / 2, r.top - cork.top + 8]; };
      svg.innerHTML = done().map((p) => {
        const [a, b] = [0, 1].map((s) => LAYOUT.findIndex(([pp, ss]) => pp === p && ss === s));
        const [x1, y1] = c(a), [x2, y2] = c(b);
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#c0302a" stroke-width="3"/>`;
      }).join('');
      box.querySelectorAll('.rw-card').forEach((el) => el.classList.toggle('linked', done().includes(LAYOUT[+el.dataset.i][0])));
    };
    requestAnimationFrame(lines);
    window.addEventListener('resize', lines);

    box.querySelectorAll('.rw-card').forEach((el) => {
      el.onclick = async () => {
        const i = +el.dataset.i, [p] = LAYOUT[i];
        if (done().includes(p)) return;
        if (first === null) { first = i; el.classList.add('sel'); return; }
        if (first === i) { first = null; el.classList.remove('sel'); return; }
        const a = box.querySelector(`[data-i="${first}"]`);
        a.classList.remove('sel');
        if (LAYOUT[first][0] === p) {
          setFlag('d7_p' + p);
          first = null; lines();
          fb.innerHTML = `Snor ${done().length} af ${PAIRS.length} hænger igen.`;
          if (done().length === PAIRS.length) {
            window.removeEventListener('resize', lines);
            fb.innerHTML = 'Alle seks snore hænger igen. Og nu kan du se det, Maja så.';
            const row = box.querySelector('.row');
            row.innerHTML = '<button class="btn send">Se den sidste seddel ›</button>';
            row.querySelector('.send').onclick = async () => {
              m.close();
              await ui.message('Den sidste seddel', `<p>Midt på væggen, sat fast med fire nåle, hænger den eneste seddel, ingen har revet ned. Majas skrift:</p><p class="code-note">${CODE}</p><p>Under den står der: <i>"Hvis du kan læse det her, ved du, hvor jeg gemmer det."</i></p><p style="color:var(--muted)">Du tager et billede af den. Den må vente – lige nu giver den ingen mening.</p>`, 'Gem billedet');
              setFlag('d7_code');
              resolve(true);
            };
          }
        } else {
          [a, el].forEach((x) => { x.classList.add('nope'); setTimeout(() => x.classList.remove('nope'), 500); });
          first = null;
          fb.innerHTML = 'De to hænger ikke sammen. Kig efter én detalje, som begge kort deler.';
        }
      };
    });
  });
}

export function recapHtml() {
  return `<p>Den kodede seddel:</p><p class="code-note">${CODE}</p>`;
}

export const CLUE = {
  day: 7,
  title: 'Kælderen på Lærkevej',
  text: 'Majas hemmelige studie. Lotte cyklede hjem fra festen 15/7-2006 og forsvandt. Eftersøgningen blev stoppet efter tre døgn – og ingen søgte ved laden nord for vejen. Maja ville vide, hvem der gav ordren (Næstved Politi, j.nr. 0718/2006). Originaloptagelsen "INTERVIEW – L." er stjålet. En kodet seddel blev hængende.',
};

export async function afterSolve() {
  await ui.talk([
    [HASSAN, '"Interview – L." L for Lotte? Men Lotte forsvandt for 20 år siden. Hvem interviewer man om hende?', 'betjent'],
    [HASSAN, 'Og hvem brød ind for at stjæle den? Det var ikke Sofie. Hun havde en nøgle til lejligheden – ikke til den her kælder.', 'betjent'],
    [null, '📱 Din telefon ringer. Henrik Bach.'],
    ['Henrik Bach', `${N()}. Hassan siger, I har fundet noget på Lærkevej. Godt arbejde.`, 'henrik'],
    ['Henrik Bach', 'Næstved-arkivet? Det kan du da prøve. Men jeg ledede selv sagen i 2006, og vi vendte hver en sten. Jeg tror ikke, du finder meget.', 'henrik'],
    ['Henrik Bach', 'Torben Kjær mødtes med hende ved Sandby Strand. I mørke. Hvis jeg var dig, ville jeg starte dér.', 'henrik'],
  ]);
  setFlag('d7_henrik');
}

export async function afterBag() {
  await ui.talk([
    [null, 'Du står længe foran væggen. Maja har brugt et halvt år hernede.'],
    [null, 'Henrik tror ikke, arkivet giver noget. Du bestiller sagen alligevel.'],
    [null, 'I morgen tager du toget til Næstved. Journalnummer 0718/2006.'],
  ]);
}
